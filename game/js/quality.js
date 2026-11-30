// Graphics settings for fast and slow devices. In "auto" the game watches how
// long each picture takes and turns the settings down if the device struggles.
(function (root) {
  const WH = root.WH || (root.WH = {});

  // pixels: most screen pixels drawn per CSS pixel. view/objects/stars: how far
  // ahead things are drawn (m). fog: [start, length] (m). flakes: falling snow.
  // spray: share of flying snow. detail: roundness of the rider. shadows: layers.
  WH.QUALITY = Object.freeze({
    high: Object.freeze({ id: 'high', pixels: 2, view: 185, objects: 170, stars: 140,
      fog: [45, 140], flakes: 320, spray: 1, detail: 1, plainSnow: false, shadows: 2 }),
    medium: Object.freeze({ id: 'medium', pixels: 1.25, view: 150, objects: 135, stars: 120,
      fog: [35, 115], flakes: 150, spray: 0.65, detail: 0.7, plainSnow: false, shadows: 1 }),
    low: Object.freeze({ id: 'low', pixels: 1, view: 115, objects: 100, stars: 100,
      fog: [25, 90], flakes: 60, spray: 0.4, detail: 0.55, plainSnow: true, shadows: 1 })
  });

  WH.QUALITY_CHOICES = Object.freeze(['auto', 'smooth', 'sharp']);

  const SLOWEST = 1 / 36;    // auto turns down below about 36 pictures per second
  const WINDOW = 2;          // seconds measured before deciding
  const SETTLE = 1;          // seconds ignored after a start or a change

  // choice: 'auto', 'smooth' or 'sharp'. touch: true for phones and tablets.
  WH.createQuality = function (choice, touch) {
    let wanted;
    let level;
    let time = 0;
    let frames = 0;
    let wait = SETTLE;
    let fps = 0;

    function restart() {
      time = 0;
      frames = 0;
      wait = SETTLE;
    }

    function choose(next) {
      wanted = WH.QUALITY_CHOICES.includes(next) ? next : 'auto';
      level = wanted === 'smooth' ? 'low' : wanted === 'sharp' ? 'high'
        : touch ? 'medium' : 'high';
      fps = 0;
      restart();
    }

    // Call once for every picture drawn while riding, with the time since the last
    // one in seconds. Returns true when the settings changed.
    function frame(seconds) {
      if (!(seconds > 0) || seconds > 0.5) return false;   // a pause, not slowness
      if (wait > 0) {
        wait -= seconds;
        return false;
      }
      time += seconds;
      frames++;
      if (time < WINDOW) return false;
      const average = time / frames;
      fps = Math.round(1 / average);
      time = 0;
      frames = 0;
      if (wanted !== 'auto' || average <= SLOWEST || level === 'low') return false;
      level = level === 'high' ? 'medium' : 'low';
      wait = SETTLE;
      return true;
    }

    choose(choice);
    return {
      choose, frame, restart,
      get choice() { return wanted; },
      get settings() { return WH.QUALITY[level]; },
      get fps() { return fps; }      // 0 until it has been measured
    };
  };

  if (typeof module !== 'undefined') module.exports = WH;
})(typeof globalThis !== 'undefined' ? globalThis : this);
