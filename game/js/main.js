// Connects the game rules, the keyboard, the screen text and the renderer.
(function () {
  const WH = window.WH;
  const byId = (id) => document.getElementById(id);
  const canvas = byId('view');
  const panel = byId('panel');
  const hud = byId('hud');
  const button = byId('panel-button');

  const simulation = WH.createSimulation();
  const config = simulation.config;
  let screen = 'start';       // 'start', 'playing', 'paused', 'over', 'error'
  const keys = new Set();

  function showPanel(title, text, buttonText, showControls) {
    byId('panel-title').textContent = title;
    byId('panel-text').textContent = text;
    byId('panel-controls').hidden = !showControls;
    button.textContent = buttonText;
    button.hidden = !buttonText;
    panel.hidden = false;
    if (buttonText) button.focus();
  }

  function fail(message) {
    screen = 'error';
    hud.hidden = true;
    showPanel('White Horizon', message, '', false);
  }

  let renderer;
  try {
    renderer = WH.createRenderer(canvas, simulation.world, config);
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

  function startPlaying() {
    keys.clear();
    screen = 'playing';
    panel.hidden = true;
    hud.hidden = false;
    button.blur();
  }

  function restart() {
    simulation.reset();
    startPlaying();
  }

  function pause() {
    if (screen !== 'playing') return;
    screen = 'paused';
    keys.clear();
    showPanel('Paused', 'Press P, Esc or the button to continue. Press R to restart.',
      'Continue', true);
  }

  function showResult(state) {
    screen = 'over';
    const finished = state.status === 'finished';
    const lines = [
      `Distance: ${Math.floor(state.d)} m of ${config.courseLength} m`,
      `Time: ${state.time.toFixed(1)} s`,
      `Collisions: ${state.collisions}`
    ];
    if (finished) {
      lines.push(`Finish bonus: ${state.finishBonus}`, `Time bonus: ${state.timeBonus}`);
    }
    lines.push(`Score: ${state.score}`);
    showPanel(finished ? 'You reached the finish!' : 'No lives left',
      lines.join('\n'), 'Ride again', false);
  }

  button.addEventListener('click', () => {
    if (screen === 'over') restart();
    else if (screen === 'start' || screen === 'paused') startPlaying();
  });

  const GAME_KEYS = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown',
    'KeyA', 'KeyD', 'KeyW', 'KeyS'];

  window.addEventListener('keydown', (event) => {
    if (screen === 'error' || event.ctrlKey || event.metaKey || event.altKey) return;
    if (GAME_KEYS.includes(event.code)) {
      event.preventDefault();
      keys.add(event.code);
    } else if (event.code === 'KeyP' || event.code === 'Escape') {
      if (screen === 'playing') pause();
      else if (screen === 'paused') startPlaying();
    } else if (event.code === 'KeyR' && screen !== 'start' && !event.repeat) {
      restart();
    }
  });
  window.addEventListener('keyup', (event) => keys.delete(event.code));
  window.addEventListener('blur', pause);
  document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });

  const pressed = (...codes) => codes.some((code) => keys.has(code));

  function readAction() {
    return {
      steer: (pressed('ArrowRight', 'KeyD') ? 1 : 0) - (pressed('ArrowLeft', 'KeyA') ? 1 : 0),
      tuck: pressed('ArrowUp', 'KeyW'),
      brake: pressed('ArrowDown', 'KeyS')
    };
  }

  function updateHud(state) {
    byId('hud-distance').textContent = `${Math.floor(state.d)} m`;
    byId('hud-speed').textContent = `${Math.round(state.speed * 3.6)} km/h`;
    byId('hud-time').textContent = `${state.time.toFixed(1)} s`;
    byId('hud-lives').textContent = state.lives;
    byId('hud-score').textContent = state.score;
  }

  // The rules always advance in fixed steps, whatever the screen refresh rate is.
  let previous = null;
  let waiting = 0;
  function frame(now) {
    if (screen === 'error') return;
    const elapsed = previous === null ? 0 : Math.min((now - previous) / 1000, 0.1);
    previous = now;
    const action = screen === 'playing' ? readAction() : null;
    if (screen === 'playing') {
      waiting += elapsed;
      while (waiting >= config.timeStep) {
        simulation.step(action);
        waiting -= config.timeStep;
      }
      updateHud(simulation.state);
      if (simulation.state.status !== 'riding') showResult(simulation.state);
    } else {
      waiting = 0;
    }
    // The rider keeps moving on screen except while paused.
    renderer.render(simulation.state, action, screen === 'paused' ? 0 : elapsed);
    requestAnimationFrame(frame);
  }

  WH.app = { simulation, get screen() { return screen; } };  // used by automated checks
  requestAnimationFrame(frame);
})();
