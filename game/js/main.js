// Connects the game rules, the AI rider, the keyboard, the menus and the renderer.
(function () {
  const WH = window.WH;
  const byId = (id) => document.getElementById(id);
  const canvas = byId('view');
  const panel = byId('panel');
  const hud = byId('hud');
  const button = byId('panel-button');
  const menuButton = byId('menu-button');

  const MODES = [
    { id: 'ride', name: 'Ride', label: 'Ride on your own', icons: ['i-rider'] },
    { id: 'race', name: 'Race AI', label: 'Race the AI: you against it', icons: ['i-versus'] },
    { id: 'watch', name: 'Watch AI', label: 'Watch the AI ride', icons: ['i-eye'] }
  ];
  const stages = WH.AI_MODEL.stages;
  const choice = { level: 0, mode: 'ride', stage: stages.length - 1 };

  let screen = 'start';       // 'start', 'playing', 'paused', 'over', 'error'
  let player = null;          // the simulation you steer (not used when watching)
  let rival = null;           // the simulation the AI steers
  let pilot = null;
  let clock = 0;
  const keys = new Set();     // keyboard keys being held
  const fingers = new Map();  // touch: finger -> the key it is holding
  let jumpWanted = false;
  const tapped = new Set();   // up / down presses not yet seen by the game (quick taps)
  // Show the phone controls on touch screens (also as soon as a screen is touched).
  let touchScreen = window.matchMedia('(pointer: coarse)').matches;

  // ---------- settings, remembered by this browser only ----------
  function read(key) {
    try { return localStorage.getItem(key); } catch (error) { return null; }
  }
  function save(key, value) {
    try { localStorage.setItem(key, value); } catch (error) { /* not saved */ }
  }
  const audio = WH.createAudio(() => {
    const Context = window.AudioContext || window.webkitAudioContext;
    return Context ? new Context() : null;
  }, read('white-horizon-sound') === 'off');
  const gestures = WH.createGestures();
  let controls = read('white-horizon-controls') === 'buttons' ? 'buttons' : 'swipe';
  const quality = WH.createQuality(read('white-horizon-graphics'), touchScreen);
  const swiping = () => controls === 'swipe';
  // Optional online features (leaderboard and anonymous ride stats). The game works without them.
  const online = WH.online.createOnline(Object.assign({}, WH.ONLINE_CONFIG, {
    fetch: typeof window.fetch === 'function' ? (...args) => window.fetch(...args) : null
  }));
  let sharing = read('white-horizon-share') !== 'off';

  let panelParts = {};
  let settingsOpen = false;
  let boardOpen = false;

  function showPanel(title, text, buttonText, parts = {}) {
    panelParts = parts;
    settingsOpen = false;
    boardOpen = false;
    byId('panel-title').textContent = title;
    byId('panel-text').textContent = text;
    byId('result').hidden = !parts.result;
    button.textContent = buttonText;
    button.hidden = !buttonText;
    menuButton.hidden = !parts.back;
    arrangePanel();
    panel.hidden = false;
    byId('touch').hidden = true;
    byId('pause-button').hidden = true;
    byId('sound-button').hidden = true;
    byId('popup').hidden = true;
    byId('air').hidden = true;
    releaseTouch();
    if (buttonText) button.focus({ preventScroll: true });
    panel.scrollTop = 0;
  }

  // The settings page takes the place of the menu and the control help.
  function arrangePanel() {
    byId('settings').hidden = !settingsOpen;
    byId('board').hidden = !boardOpen;
    byId('menu').hidden = !panelParts.menu || settingsOpen || boardOpen;
    byId('panel-text').hidden = settingsOpen || boardOpen || Boolean(panelParts.menu) || !byId('panel-text').textContent;
    byId('logo').toggleAttribute('hidden', settingsOpen || boardOpen || !panelParts.menu);
    byId('settings-button').hidden = !panelParts.settings || boardOpen;
    byId('settings-button').textContent = settingsOpen ? 'Back' : 'Settings';
    byId('board-button').hidden = !(panelParts.menu && online.enabled) || settingsOpen;
    byId('board-button').querySelector('span').textContent = boardOpen ? 'Back' : 'Top scores';
    showControls(panelParts.controls && !settingsOpen && !boardOpen);
    const speed = byId('panel-speed');
    speed.hidden = !(panelParts.speed && quality.fps && !settingsOpen && !boardOpen);
    speed.textContent = `Drawing speed: ${quality.fps} pictures per second ` +
      `(graphics: ${quality.settings.id})`;
  }

  // Keyboard help or touch help, whichever fits the device.
  function showControls(wanted) {
    byId('panel-controls').hidden = !wanted || touchScreen;
    byId('panel-swipe').hidden = !wanted || !touchScreen || !swiping();
    byId('panel-touch').hidden = !wanted || !touchScreen || swiping();
  }

  function showTouchButtons() {
    const playing = screen === 'playing';
    byId('touch').hidden = !playing || !touchScreen || swiping() || watching();
    byId('pause-button').hidden = !playing || !touchScreen;
    byId('sound-button').hidden = !playing;
    document.body.classList.toggle('touch', touchScreen);
    document.body.classList.toggle('swipe', swiping());
  }

  function fail(message) {
    screen = 'error';
    hud.hidden = true;
    showPanel('White Horizon', message, '');
  }

  let renderer;
  try {
    renderer = WH.createRenderer(canvas, { antialias: !touchScreen });
  } catch (error) {
    console.error(error);
  }
  if (!renderer) {
    fail('3D graphics (WebGL) could not start in this browser.\n' +
      'Try updating the browser or enabling hardware acceleration.');
    return;
  }
  canvas.addEventListener('webglcontextlost', () =>
    fail('The 3D graphics stopped. Reload the page to continue.'));

  // ---------- best scores, remembered by this browser only ----------
  const bestKey = () => `white-horizon-best-${WH.LEVELS[choice.level].id}`;
  const readBest = () => Number(read(bestKey())) || 0;
  const saveBest = (score) => save(bestKey(), String(score));

  // ---------- setting up a run ----------
  const watching = () => choice.mode === 'watch';
  const followed = () => (watching() ? rival : player);

  let world = null;
  function loadLevel() {
    const config = WH.levelConfig(choice.level);
    world = WH.createWorld(config.seed, config);
    renderer.setWorld(world, config);
    newRun();
  }

  function newRun() {
    const config = WH.levelConfig(choice.level);
    player = watching() ? null : WH.createSimulation({ config, world });
    rival = choice.mode === 'ride' ? null : WH.createSimulation({ config, world });
    pilot = rival ? WH.ai.createPilot(stages[choice.stage].policy) : null;
    if (rival && player) rival.state.x = 2.5;       // start side by side
  }

  // ---------- menu ----------
  function iconEl(id) {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('class', 'icon');
    const use = document.createElementNS('http://www.w3.org/2000/svg', 'use');
    use.setAttribute('href', `#${id}`);
    svg.append(use);
    return svg;
  }

  function choices(container, items, selected, onPick) {
    container.textContent = '';
    items.forEach((item, index) => {
      const b = document.createElement('button');
      b.type = 'button';
      if (item.icons) {
        const row = document.createElement('span');
        row.className = 'ic';
        for (const id of item.icons) row.append(iconEl(id));
        b.append(row);
      }
      const name = document.createElement('span');
      name.className = 'nm';
      name.textContent = item.name;
      b.append(name);
      if (item.note) {
        const small = document.createElement('small');
        small.textContent = item.note;
        b.append(small);
      }
      if (item.label) b.setAttribute('aria-label', item.label);
      b.setAttribute('aria-pressed', String(index === selected));
      b.addEventListener('click', () => {
        onPick(index);
        if (container.closest('#menu')) drawMenu();
        container.children[index].focus({ preventScroll: true });
      });
      container.append(b);
    });
  }

  function drawMenu() {
    choices(byId('menu-levels'), WH.LEVELS.map((l, i) => ({
      name: l.name, note: `${WH.levelConfig(i).courseLength} m`,
      icons: Array(i + 1).fill('i-peak'),
      label: `${l.name}, ${l.difficulty.toLowerCase()}, ${WH.levelConfig(i).courseLength} metres`
    })), choice.level, (i) => { if (i !== choice.level) { choice.level = i; loadLevel(); } });
    choices(byId('menu-modes'), MODES, MODES.findIndex((m) => m.id === choice.mode),
      (i) => { choice.mode = MODES[i].id; newRun(); });
    byId('menu-ai-box').hidden = choice.mode === 'ride';
    choices(byId('menu-ai'), stages.map((s) => ({
      name: s.name, note: `${s.episodes.toLocaleString('en')} runs`,
      icons: Array(stages.indexOf(s) + 1).fill('i-bolt'),
      label: `${s.name}: ${s.episodes.toLocaleString('en')} practice runs`
    })), choice.stage, (i) => { choice.stage = i; newRun(); });
    const note = byId('menu-note');
    note.textContent = '';
    if (choice.mode === 'ride') {
      const best = readBest();
      note.append(iconEl('i-trophy'), best ? String(best) : '\u2013');
      note.title = 'Your best score on this mountain';
    } else {
      const share = stages[choice.stage].finishShare[choice.level];
      note.append(iconEl('i-flag'), `${Math.round(share * 100)}%`);
      note.title = `In tests, this AI finished ${Math.round(share * 100)}% of new ` +
        `${WH.LEVELS[choice.level].difficulty.toLowerCase()} 600 m mountains.`;
    }
    panelParts.controls = !watching();
    arrangePanel();
  }

  function drawSettings() {
    byId('settings-controls-box').hidden = !touchScreen;
    const kinds = [{ id: 'swipe', name: 'Swipe', note: 'slide and tap' },
      { id: 'buttons', name: 'Buttons', note: 'hold and press' }];
    choices(byId('settings-controls'), kinds, kinds.findIndex((k) => k.id === controls), (i) => {
      controls = kinds[i].id;
      save('white-horizon-controls', controls);
      releaseTouch();
      drawSettings();
    });
    byId('settings-share-box').hidden = !online.enabled;
    const shares = [{ id: 'on', name: 'On', icons: ['i-sound-on'] }, { id: 'off', name: 'Off', icons: ['i-sound-off'] }];
    choices(byId('settings-share'), shares, sharing ? 0 : 1, (i) => {
      sharing = shares[i].id === 'on';
      save('white-horizon-share', sharing ? 'on' : 'off');
      drawSettings();
    });
    const looks = [{ id: 'auto', name: 'Auto', note: 'adjusts itself' },
      { id: 'smooth', name: 'Smooth', note: 'for slower devices' },
      { id: 'sharp', name: 'Sharp', note: 'most detail' }];
    choices(byId('settings-graphics'), looks, looks.findIndex((l) => l.id === quality.choice), (i) => {
      quality.choose(looks[i].id);
      save('white-horizon-graphics', quality.choice);
      renderer.setQuality(quality.settings);
      drawSettings();
    });
  }

  function mainMenu() {
    screen = 'start';
    newRun();
    for (const id of ['hud', 'map', 'brain', 'popup', 'air']) byId(id).hidden = true;
    showPanel('White Horizon',
      'Follow the winding trail. Where it splits, one side hides more stars.', 'Start',
      { menu: true, controls: !watching(), settings: true });
    drawMenu();
  }

  // What changed since the last picture decides which sounds play.
  const heard = { pickup: 0, landing: 0, collisions: 0, lives: 0, status: '', streakAt: -9, streak: 0,
    flipping: false };
  function listen(sim) {
    const s = sim.state;
    if (s.pickup && s.pickup.id !== heard.pickup) {
      heard.pickup = s.pickup.id;
      if (s.pickup.kind === 'heart') {
        audio.play('heart');
      } else {
        heard.streak = s.time - heard.streakAt < 1.6 ? heard.streak + 1 : 0;
        heard.streakAt = s.time;
        audio.play('star', heard.streak);
      }
    }
    if (s.landing && s.landing.id !== heard.landing) {
      heard.landing = s.landing.id;
      const q = s.landing.quality;
      if (q === 'crash') audio.play('crash');
      else {
        audio.play('land', s.landing.strength);
        if (q === 'perfect') audio.play('perfect');
        else if (q === 'sketchy') audio.play('sketchy');
      }
    }
    if (s.collisions > heard.collisions) {
      audio.play(s.lastHit === 'creature' ? 'creature' : 'crash');
    }
    heard.collisions = s.collisions;
    const flipping = s.airborne && s.flipTarget !== 0;
    if (flipping && !heard.flipping) audio.play('flip');
    heard.flipping = Boolean(flipping);
    if (s.status === 'finished' && heard.status !== 'finished') audio.play('finish');
    heard.status = s.status;
  }

  function startPlaying() {
    audio.resume();
    shownScore = followed().state.score;
    shownPickup = followed().state.pickup ? followed().state.pickup.id : 0;
    shownTricks = followed().state.trickPoints;
    shownLives = -1;
    Object.assign(heard, { pickup: 0, landing: 0, collisions: 0, status: '', streak: 0, streakAt: -9,
      flipping: false });
    keys.clear();
    releaseTouch();
    jumpWanted = false;
    tapped.clear();
    screen = 'playing';
    panel.hidden = true;
    hud.hidden = false;
    byId('map').hidden = false;
    mapWait = 0;
    byId('brain').hidden = !watching();
    showTouchButtons();
    quality.restart();
    document.activeElement.blur();
  }

  function restart() {
    newRun();
    shownEvent = 0;
    popupLeft = 0;
    popupKind('');
    toldSplit = null;
    startPlaying();
    if (touchScreen && swiping() && !watching()) {
      popupLeft = 2.5;
      byId('popup').textContent = 'Slide to steer, tap to jump';
    }
  }

  function pause() {
    if (screen !== 'playing') return;
    screen = 'paused';
    keys.clear();
    showPanel('Paused', touchScreen ? 'Tap Continue to ride on.'
      : 'Press P, Esc or the button to continue. Press R to restart.',
    'Continue', { controls: !watching(), back: true, settings: true, speed: true });
  }

  function describe(sim) {
    const s = sim.state;
    return s.status === 'finished' ? `finished in ${s.time.toFixed(1)} s`
      : `reached ${Math.floor(s.d)} m of ${sim.config.courseLength} m`;
  }

  // The result is a big score and a few icons, not a list of sentences.
  function chip(kind, icon, value) {
    return `<span class="rchip ${kind}"><svg class="icon"><use href="#i-${icon}"/></svg>${value}</span>`;
  }

  function showResult() {
    screen = 'over';
    const main = followed();
    const s = main.state;
    let title = s.status === 'finished' ? 'You reached the finish!' : 'No lives left';
    let versus = '';
    if (watching()) {
      title = s.status === 'finished' ? 'The AI reached the finish' : 'The AI ran out of lives';
      versus = describe(main);
    } else if (rival) {
      while (rival.state.status === 'riding') rival.step(pilot(rival));   // let the AI finish
      const a = rival.state;
      const done = s.status === 'finished';
      const aiDone = a.status === 'finished';
      const won = done !== aiDone ? done : done ? s.time < a.time : s.d > a.d;
      title = won ? 'You beat the AI!' : 'The AI wins';
      versus = `You ${describe(player)}. The AI ${describe(rival)}.`;
    }
    let best = false;
    if (!watching() && s.score > readBest()) {
      saveBest(s.score);
      best = true;
    }
    const chips = [chip('clock', 'clock', `${s.time.toFixed(1)}`), chip('skull', 'skull', s.collisions + s.badLandings)];
    if (!watching()) chips.unshift(chip('star', 'star', s.stars), chip('heart', 'heart', s.lives));
    byId('result').innerHTML = `<div class="big"><svg class="icon"><use href="#i-trophy"/></svg>${s.score.toLocaleString('en')}</div>` +
      `<div class="row">${chips.join('')}</div>` + (best ? '<div class="badge">New best!</div>' : '') +
      (versus ? `<div class="versus">${versus}</div>` : '');
    byId('popup').hidden = true;
    showPanel(title, '', 'Ride again', { back: true, speed: true, result: true });
    shareRide(s);
  }

  // After a ride: send anonymous numbers (if sharing is on) and offer to post a finished score.
  function shareRide(s) {
    if (watching() || !online.enabled) return;
    const level = WH.LEVELS[choice.level].id;
    if (sharing) {
      online.logRide(WH.online.rideRow(level, choice.mode, s, {
        controls: touchScreen ? controls : 'keys', graphics: quality.settings.id,
        version: WH.ONLINE_CONFIG.version
      }));
    }
    if (choice.mode !== 'ride' || !WH.online.scoreRow(level, 'x', s, '')) return;
    const box = document.createElement('div');
    box.id = 'submit';
    const input = document.createElement('input');
    input.id = 'nick';
    input.maxLength = 16;
    input.placeholder = 'Name';
    input.autocomplete = 'off';
    input.setAttribute('aria-label', 'Your name for the top scores');
    input.value = read('white-horizon-name') || '';
    const send = document.createElement('button');
    send.type = 'button';
    send.id = 'submit-button';
    send.append(iconEl('i-trophy'), document.createTextNode('Post'));
    const note = document.createElement('span');
    note.id = 'submit-note';
    note.setAttribute('role', 'status');
    box.append(input, send, note);
    byId('result').append(box);
    send.addEventListener('click', async () => {
      const row = WH.online.scoreRow(level, input.value, s, WH.ONLINE_CONFIG.version);
      if (!row) { note.textContent = 'Type a name'; input.focus(); return; }
      send.disabled = true;
      note.textContent = '\u2026';
      const result = await online.submitScore(row);
      if (result.ok) {
        save('white-horizon-name', row.nickname);
        input.disabled = true;
        note.textContent = result.rank ? `#${result.rank}` : 'Posted!';
        note.className = 'good';
      } else {
        send.disabled = false;
        note.textContent = 'No connection. Try again';
      }
    });
  }

  // ---------- leaderboard ----------
  let boardLevel = 0;
  let boardAsked = 0;

  function drawBoard() {
    const asked = ++boardAsked;
    choices(byId('board-levels'), WH.LEVELS.map((l, i) => ({
      name: l.name, icons: Array(i + 1).fill('i-peak'), label: l.name
    })), boardLevel, (i) => { boardLevel = i; drawBoard(); });
    const list = byId('board-list');
    const note = byId('board-note');
    list.textContent = '';
    note.textContent = 'Loading\u2026';
    online.topScores(WH.LEVELS[boardLevel].id).then((result) => {
      if (asked !== boardAsked || !boardOpen) return;       // a newer request or another page is showing
      note.textContent = result.ok ? (result.rows.length ? '' : 'No scores yet. Be the first!')
        : 'Can\u2019t reach the leaderboard. You can still play.';
      result.rows.forEach((row, i) => {
        const item = document.createElement('li');
        const who = document.createElement('span');
        who.className = 'who';
        who.textContent = row.nickname;                      // text, never markup
        const points = document.createElement('b');
        points.append(iconEl('i-trophy'), row.score.toLocaleString('en'));
        item.append(who, points);
        item.dataset.rank = String(i + 1);
        list.append(item);
      });
    });
  }

  byId('board-button').addEventListener('click', () => {
    boardOpen = !boardOpen;
    if (boardOpen) drawBoard();
    arrangePanel();
    panel.scrollTop = 0;
  });

  byId('settings-button').addEventListener('click', () => {
    settingsOpen = !settingsOpen;
    if (settingsOpen) drawSettings();
    arrangePanel();
    panel.scrollTop = 0;
  });
  button.addEventListener('click', () => {
    if (screen === 'over') restart();
    else if (screen === 'start') restart();
    else if (screen === 'paused') startPlaying();
  });
  menuButton.addEventListener('click', mainMenu);

  const GAME_KEYS = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown',
    'KeyA', 'KeyD', 'KeyW', 'KeyS', 'Space'];

  window.addEventListener('keydown', (event) => {
    if (screen === 'error' || event.ctrlKey || event.metaKey || event.altKey) return;
    if (event.target && event.target.tagName === 'INPUT') return;      // typing a name
    if (screen === 'playing' && GAME_KEYS.includes(event.code)) {
      event.preventDefault();
      keys.add(event.code);
      if (!event.repeat) {
        if (event.code === 'Space') jumpWanted = true;
        else tapped.add(event.code);
      }
    } else if (event.code === 'KeyP' || event.code === 'Escape') {
      if (screen === 'playing') pause();
      else if (screen === 'paused') startPlaying();
    } else if (event.code === 'KeyR' && screen !== 'start' && !event.repeat) {
      restart();
    } else if (event.code === 'KeyM' && !event.repeat) {
      toggleSound();
    }
  });
  window.addEventListener('keyup', (event) => keys.delete(event.code));
  window.addEventListener('blur', pause);
  document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });

  // ---------- touch buttons ----------
  const touchBox = byId('touch');
  const touchButtons = Array.from(touchBox.querySelectorAll('button'));

  function lightButtons() {
    const held = new Set(fingers.values());
    for (const b of touchButtons) b.classList.toggle('held', held.has(b.dataset.key));
  }
  function releaseTouch() {
    fingers.clear();
    gestures.reset();
    lightButtons();
    drawStick();
  }
  // A finger may slide from one button to another, so the button under it is looked up.
  function moveFinger(event) {
    const under = document.elementFromPoint(event.clientX, event.clientY);
    const key = under && touchBox.contains(under) ? under.dataset.key || null : null;
    if (key === fingers.get(event.pointerId)) return;
    fingers.set(event.pointerId, key);
    if (key === 'Space') jumpWanted = true;
    else if (key) tapped.add(key);
    lightButtons();
  }
  touchBox.addEventListener('pointerdown', (event) => {
    event.preventDefault();
    moveFinger(event);
  });
  window.addEventListener('pointermove', (event) => {
    if (fingers.has(event.pointerId)) moveFinger(event);
  });
  for (const type of ['pointerup', 'pointercancel']) {
    window.addEventListener(type, (event) => {
      if (fingers.delete(event.pointerId)) lightButtons();
    });
  }
  touchBox.addEventListener('contextmenu', (event) => event.preventDefault());
  byId('pause-button').addEventListener('click', pause);
  function toggleSound() {
    audio.muted = !audio.muted;
    save('white-horizon-sound', audio.muted ? 'off' : 'on');
    drawSoundButton();
    audio.resume();
  }
  function drawSoundButton() {
    const b = byId('sound-button');
    b.dataset.muted = String(audio.muted);
    byId('sound-use').setAttribute('href', audio.muted ? '#i-sound-off' : '#i-sound-on');
    b.setAttribute('aria-pressed', String(!audio.muted));
  }
  byId('sound-button').addEventListener('click', toggleSound);
  drawSoundButton();
  window.addEventListener('pointerdown', (event) => {
    if (event.pointerType !== 'touch' || touchScreen) return;
    touchScreen = true;
    showTouchButtons();
  }, true);

  // ---------- swipe controls: anywhere on the mountain ----------
  const ring = byId('stick');
  function drawStick() {
    const s = gestures.stick;
    ring.hidden = !s;
    if (!s) return;
    ring.style.transform = `translate(${s.x}px, ${s.y}px)`;
    ring.firstElementChild.style.transform = `translate(${s.atX - s.x}px, ${s.atY - s.y}px)`;
  }
  canvas.addEventListener('pointerdown', (event) => {
    if (screen !== 'playing' || !swiping() || watching() || event.pointerType === 'mouse') return;
    event.preventDefault();
    gestures.down(event.pointerId, event.clientX, event.clientY, event.timeStamp / 1000);
    drawStick();
  });
  window.addEventListener('pointermove', (event) => {
    if (!gestures.stick) return;
    gestures.move(event.pointerId, event.clientX, event.clientY);
    drawStick();
  });
  for (const type of ['pointerup', 'pointercancel']) {
    window.addEventListener(type, (event) => {
      gestures.up(event.pointerId, event.timeStamp / 1000, type === 'pointercancel');
      drawStick();
    });
  }
  canvas.addEventListener('contextmenu', (event) => event.preventDefault());

  const pressed = (...codes) => {
    const held = Array.from(fingers.values());
    return codes.some((code) => keys.has(code) || held.includes(code));
  };

  // Keys and buttons, joined with swiping. Keys win when both are used.
  function readAction() {
    const swipe = gestures.action(player.state, player.config);
    const keyed = (pressed('ArrowRight', 'KeyD') ? 1 : 0) - (pressed('ArrowLeft', 'KeyA') ? 1 : 0);
    return {
      steer: keyed || swipe.steer,
      lean: keyed || (player.state.airborne ? 0 : swipe.lean),
      tuck: pressed('ArrowUp', 'KeyW') || tapped.has('ArrowUp') || tapped.has('KeyW') || swipe.tuck,
      brake: pressed('ArrowDown', 'KeyS') || tapped.has('ArrowDown') || tapped.has('KeyS') ||
        swipe.brake,
      jump: jumpWanted || swipe.jump
    };
  }

  // ---------- on-screen information ----------
  const minimap = WH.createMinimap(byId('map'));
  let mapWait = 0;
  let toldSplit = null;
  let shownEvent = 0;
  let popupLeft = 0;
  const ACTION_NAMES = ['turning left', 'straight', 'turning right', 'braking'];

  // Changing text makes the browser lay the page out again, so only real changes are written.
  function put(id, value) {
    const element = byId(id);
    const text = String(value);
    if (element.textContent !== text) element.textContent = text;
  }

  // A new popup bounces in; "great" is for tricks worth celebrating.
  function popupKind(kind) {
    const popup = byId('popup');
    popup.className = kind;
    void popup.offsetWidth;          // lets the animation start again
    popup.classList.add('pop');
  }

  const AIR_HINTS = {
    keys: 'Flip: \u2191 \u2193   Spin: \u2190 \u2192',
    swipe: 'Swipe \u2191 \u2193 to flip, \u2190 \u2192 to spin',
    buttons: 'Flip buttons to flip, arrows to spin'
  };

  // While you are in the air: the trick keys, then whether it is safe to land.
  function showAir() {
    const flying = !watching() && player.state.airborne;
    const status = flying && player.state.airTime > 0.08 &&
      WH.airStatus(player.state, player.config);
    byId('air').hidden = !status;
    if (status) {
      const hint = AIR_HINTS[!touchScreen ? 'keys' : swiping() ? 'swipe' : 'buttons'];
      put('air', status.text || hint);
      byId('air').dataset.tone = status.tone;
    }
    put('button-up', flying ? 'Front flip' : 'Tuck');
    put('button-down', flying ? 'Back flip' : 'Brake');
  }

  let shownScore = 0;
  let shownPickup = 0;
  let shownTricks = 0;
  let shownLives = -1;
  function bump() {
    const box = byId('score-box');
    box.classList.remove('bump');
    void box.offsetWidth;
    box.classList.add('bump');
  }

  // Hearts: one for each life, and grey ones for the room that is left.
  function showLives(s, room) {
    const box = byId('hud-lives');
    const most = Math.max(room, s.lives);
    if (box.children.length !== most) {
      box.textContent = '';
      for (let i = 0; i < most; i++) {
        const heart = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        heart.setAttribute('class', 'icon');
        const use = document.createElementNS('http://www.w3.org/2000/svg', 'use');
        use.setAttribute('href', '#i-heart');
        heart.append(use);
        box.append(heart);
      }
      shownLives = -1;
    }
    if (s.lives === shownLives) return;
    Array.from(box.children).forEach((heart, i) => {
      const full = i < s.lives;
      heart.setAttribute('class', `icon${full ? '' : ' empty'}${shownLives >= 0 && full && i >= shownLives ? ' gain' : ''}` +
        `${shownLives >= 0 && !full && i < shownLives ? ' lose' : ''}`);
    });
    box.classList.toggle('last', s.lives === 1);
    box.setAttribute('aria-label', `${s.lives} lives`);
    shownLives = s.lives;
  }

  function updateHud(dt) {
    const sim = followed();
    const s = sim.state;
    const length = sim.config.courseLength;
    shownScore = Math.abs(s.score - shownScore) < 1 ? s.score
      : s.score < shownScore ? s.score : shownScore + Math.max(1, (s.score - shownScore) * 0.25);
    put('hud-score', Math.round(shownScore).toLocaleString('en'));
    put('hud-stars', s.stars);
    put('hud-time', s.time.toFixed(1));
    put('hud-distance', Math.floor(s.d));
    put('hud-speed', Math.round(s.speed * 3.6));
    const speedLook = byId('speed-fill');
    const ratio = Math.min(1, s.speed / 26);
    speedLook.style.width = `${((1 - ratio) * 100).toFixed(1)}%`;
    byId('trail-fill').style.width = `${(Math.min(1, s.d / length) * 100).toFixed(1)}%`;
    const move = actions[0] || {};
    byId('speedo').className = s.status === 'riding' && !s.airborne
      ? (move.brake ? 'brake' : move.tuck ? 'tuck' : '') : '';
    showLives(s, sim.config.maxLives);
    if (s.pickup && s.pickup.id !== shownPickup) {      // a pop above the score, and a bump
      shownPickup = s.pickup.id;
      const gain = byId('hud-gain');
      gain.textContent = s.pickup.kind === 'heart' ? (s.pickup.points ? `+${s.pickup.points}` : '+1 \u2665')
        : `+${s.pickup.points}`;
      gain.className = '';
      void gain.offsetWidth;
      gain.className = `show ${s.pickup.kind === 'heart' ? 'heart' : ''}`;
      bump();
    }
    if (s.trickPoints !== shownTricks) {
      if (s.trickPoints > shownTricks) bump();
      shownTricks = s.trickPoints;
    }
    mapWait -= dt;
    if (mapWait <= 0) {          // 20 times a second is enough for a map
      mapWait = 0.05;
      minimap.draw({
        world: sim.world, config: sim.config,
        you: player && player.state, rival: rival && rival.state
      });
    }

    // warn shortly before the trail splits
    const split = sim.world.course.islands.find((f) => f.from - s.d > 0 && f.from - s.d < 70);
    if (split && split !== toldSplit) {
      toldSplit = split;
      popupLeft = 2.2;
      popupKind('');
      byId('popup').textContent = `Split ahead: stars ${split.rich < 0 ? 'left' : 'right'}`;
    }

    if (s.event && s.event.id !== shownEvent) {
      shownEvent = s.event.id;
      popupLeft = 1.8;
      byId('popup').textContent = s.event.text;
      popupKind(/^Perfect|flip/.test(s.event.text) && !/Sketchy|not finished/.test(s.event.text)
        ? 'great' : /Crooked|not finished|Crash/i.test(s.event.text) ? 'bad' : '');
    }
    popupLeft -= dt;
    byId('popup').hidden = popupLeft <= 0;
    showAir();

    if (watching()) {
      const lanes = byId('brain-lanes').children;
      WH.ai.seeLanes(rival).forEach((value, i) => { lanes[i].dataset.value = value; });
      put('brain-action', `Action: ${ACTION_NAMES[pilot.choice]}`);
    }
  }

  // The rules always advance in fixed steps, whatever the screen refresh rate is.
  let previous = null;
  let waiting = 0;
  let actions = [null, null];      // [yours, the AI's], used to animate the riders
  let before = [null, null];       // where they were one step ago
  let pace = 1;                    // below 1 = slow motion
  const SLOW = 0.65;
  const snapshot = (s) => ({ d: s.d, x: s.x, y: s.y, heading: s.heading, spin: s.spin, flip: s.flip });

  // A moment of slow motion while you are in the middle of a trick.
  function wantedPace() {
    const s = player && player.state;
    const trick = s && s.airborne && (s.flipTarget !== 0 || Math.abs(s.spin) > 0.8);
    return trick ? SLOW : 1;
  }

  function frame(now) {
    if (screen === 'error') return;
    const passed = previous === null ? 0 : (now - previous) / 1000;
    const elapsed = Math.min(passed, 0.1);
    previous = now;
    if (screen === 'playing') {
      if (quality.frame(passed)) renderer.setQuality(quality.settings);
      pace += (wantedPace() - pace) * (1 - Math.exp(-12 * elapsed));
      waiting += elapsed * pace;
      while (waiting >= WH.CONFIG.timeStep) {
        if (player) {
          before[0] = snapshot(player.state);
          actions[0] = readAction();
          player.step(actions[0]);
          jumpWanted = false;
          tapped.clear();
        }
        if (rival) {
          before[1] = snapshot(rival.state);
          actions[1] = pilot(rival);
          rival.step(actions[1]);
        }
        waiting -= WH.CONFIG.timeStep;
      }
      updateHud(elapsed);
      if (!watching()) listen(player);
      if (followed().state.status !== 'riding') showResult();
    } else {
      waiting = 0;
      pace = 1;
      actions = [null, null];
      before = [null, null];
    }
    const dt = screen === 'paused' ? 0 : elapsed * pace;
    clock += dt;
    const share = waiting / WH.CONFIG.timeStep;
    const riders = [];
    const add = (sim, index, style) => riders.push({
      state: WH.blend(before[index], sim.state, share), run: sim.state,
      action: actions[index], style
    });
    if (player) add(player, 0, 'player');
    if (rival) add(rival, 1, 'robot');
    renderer.render({ riders, dt, time: clock });
    requestAnimationFrame(frame);
  }

  WH.app = {                       // used by automated checks
    get simulation() { return followed(); },
    get rival() { return rival; },
    get screen() { return screen; },
    get graphics() { return quality.settings.id; }
  };
  renderer.setQuality(quality.settings);
  loadLevel();
  mainMenu();
  requestAnimationFrame(frame);
})();
