// All game settings in one place. Units: metres, seconds, radians.
(function (root) {
  const WH = root.WH || (root.WH = {});

  WH.CONFIG = Object.freeze({
    seed: 1,               // same seed = same mountain
    timeStep: 1 / 60,

    courseLength: 600,
    halfWidth: 20,         // the track goes from x = -20 to x = +20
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

    riderRadius: 0.5,
    lives: 3,
    crashStopTime: 1.0,    // seconds the rider is down after a crash
    safeTime: 1.5,         // seconds without collisions after getting up

    firstRow: 35,          // distance of the first obstacle row
    rowSpacing: 9,
    clearHalfWidth: 3,     // a route at least this wide on each side stays free

    finishBonus: 500,
    crashPenalty: 50,
    parTime: 60,           // finishing faster than this earns a time bonus
    timeBonusPerSecond: 10
  });

  if (typeof module !== 'undefined') module.exports = WH;
})(typeof globalThis !== 'undefined' ? globalThis : this);
