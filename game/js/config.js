// All game settings in one place. Units: metres, seconds, radians.
(function (root) {
  const WH = root.WH || (root.WH = {});

  const BASE = {
    seed: 14,              // same seed = same mountain
    timeStep: 1 / 60,

    courseLength: 900,
    halfWidth: 20,         // half the usual width of the trail
    bend: 0,               // how sharply the trail turns (0 = straight)
    bendEvery: 90,         // metres from one bend to the next
    widths: null,          // [narrowest, widest] half width; null = halfWidth everywhere
    forkEvery: 0,          // metres of trail for each split around forest (0 = none)
    scrape: 0.996,         // speed kept in every step spent against the edge
    slope: 0.27,           // slope angle (about 15 degrees)

    startSpeed: 6,
    minSpeed: 4,
    gravity: 9.81,
    friction: 0.5,         // snow friction, m/s^2
    drag: 0.004,           // air drag while riding normally
    tuckDrag: 0.0022,      // less drag while tucking
    brakeForce: 7,
    turnRate: 1.8,         // rad/s
    centerRate: 0.9,       // how fast the board straightens with no input
    maxHeading: 1.0,

    jumpSpeed: 5.0,        // upward speed of a hop (Space)
    rampLift: 4.0,         // upward speed from a ramp ...
    rampSpeedLift: 0.15,   // ... plus this much of the riding speed
    rampHeight: 0.85,
    rampLength: 3.2,
    rampHalfWidth: 1.8,
    spinRate: 7.0,         // rad/s while steering in the air
    flipRate: 9.5,         // rad/s while flipping
    airDeadZone: 0.15,     // steering less than this in the air counts as letting go
    alignRate: 5.0,        // how fast the board straightens in the air when let go
    perfectTolerance: 0.15,// a trick landed this straight is "perfect"
    landingTolerance: 0.75,// up to this crooked is a clean landing,
    crashTolerance: 1.25,  // up to this is a sketchy one, and beyond it a fall
    sketchySpeed: 0.7,     // speed kept after a sketchy landing

    riderRadius: 0.5,
    lives: 3,
    crashStopTime: 1.0,    // seconds the rider is down after a fall
    safeTime: 1.5,         // seconds without collisions after getting up

    firstRow: 35,          // distance of the first obstacle row
    rowSpacing: 11,
    minPerRow: 1,
    maxPerRow: 3,
    rockShare: 0.35,
    clearHalfWidth: 3,     // a route at least this wide on each side stays free
    rampSpacing: 110,
    starSpacing: 70,

    starPoints: 25,
    halfTurnPoints: 150,
    flipPoints: 400,
    comboFactor: 1.5,      // spinning and flipping in one jump
    perfectPoints: 100,
    rampPoints: 50,
    finishBonus: 500,
    crashPenalty: 50,
    parTime: 60,           // finishing faster than this earns a time bonus
    timeBonusPerSecond: 10
  };

  WH.CONFIG = Object.freeze(BASE);

  // Each mountain changes some of the settings above.
  WH.LEVELS = Object.freeze([
    { id: 'pine', name: 'Pine Valley', difficulty: 'Easy',
      bend: 0.3, bendEvery: 95, widths: [15, 20], forkEvery: 500 },
    { id: 'ridge', name: 'Rock Ridge', difficulty: 'Medium', seed: 22, courseLength: 1400,
      bend: 0.4, bendEvery: 85, widths: [13, 19], forkEvery: 480,
      rowSpacing: 9.5, minPerRow: 2, maxPerRow: 4, rockShare: 0.55, parTime: 85 },
    { id: 'peak', name: 'Horizon Peak', difficulty: 'Hard', seed: 33, courseLength: 2000,
      bend: 0.48, bendEvery: 75, widths: [12, 18], forkEvery: 560,
      rowSpacing: 8.5, minPerRow: 3, maxPerRow: 5, clearHalfWidth: 2.7, parTime: 115 }
  ].map(Object.freeze));

  WH.levelConfig = (index) => Object.freeze(Object.assign({}, BASE, WH.LEVELS[index]));

  if (typeof module !== 'undefined') module.exports = WH;
})(typeof globalThis !== 'undefined' ? globalThis : this);
