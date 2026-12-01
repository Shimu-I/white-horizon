// Records the rides used by tests/golden.test.js. Run only after an intended
// change of the rules, mountains or scoring:  node tools/record-rides.js
const fs = require('node:fs');
const path = require('node:path');
const WH = require('../game/js/simulation.js');
const { encode, decode, replay, mountain } = require('./rides.js');

// A scripted rider that makes varied rides: it follows the free route, heads for
// ramps, jumps, spins and sometimes does random things.
function scriptedRide(level, seed, style) {
  const sim = WH.createSimulation({ config: WH.levelConfig(level) });
  const random = WH.createRandom(seed);
  const runs = [];
  let hold = null;
  let holdFor = 0;
  while (sim.state.status === 'riding') {
    const s = sim.state;
    const ramp = sim.world.ramps.find((r) => r.d > s.d && r.d - s.d < 22);
    const targetX = style.ramps && ramp ? ramp.x : sim.world.safeX(s.d + 4);
    const error = Math.atan2(targetX - s.x, 4) - s.heading;
    let action = {
      steer: Math.abs(error) < 0.03 ? 0 : Math.sign(error),
      tuck: false, brake: s.speed > 12, jump: random() < style.hops
    };
    if (s.airborne) {
      // let go at take-off, then spin and flip as this style likes to
      const settled = s.airTime > 0.05;
      action.brake = settled && s.offRamp && style.flips > 0 &&
        s.airTime < style.flips && s.airTime % 0.2 < 0.1;
      action.steer = settled && s.offRamp && s.spin < style.spin ? 1 : 0;
    }
    if (holdFor > 0) { action = hold; holdFor--; }
    else if (random() < style.chaos) {
      hold = decode(Math.floor(random() * 12));
      holdFor = 5 + Math.floor(random() * 30);
    }
    const code = encode(action);
    const last = runs[runs.length - 1];
    if (last && last[0] === code) last[1]++;
    else runs.push([code, 1]);
    sim.step(decode(code));
  }
  return runs;
}

const STYLES = {
  careful: { ramps: false, hops: 0, spin: 0, flips: 0, chaos: 0 },
  jumper: { ramps: true, hops: 0.004, spin: 6.2, flips: 0, chaos: 0 },
  flipper: { ramps: true, hops: 0, spin: 0, flips: 0.15, chaos: 0 },
  sloppy: { ramps: true, hops: 0.01, spin: 99, flips: 1.3, chaos: 0.004 },
  wild: { ramps: false, hops: 0.02, spin: 3, flips: 0.6, chaos: 0.03 }
};

const rides = [];
for (let level = 0; level < WH.LEVELS.length; level++) {
  Object.entries(STYLES).forEach(([style, settings], i) => {
    const runs = scriptedRide(level, 100 * level + i + 1, settings);
    rides.push({ level, style, runs, checkpoints: replay(WH, level, runs) });
  });
}
const mountains = WH.LEVELS.map((_, level) => mountain(WH, level));
const file = path.join(__dirname, '..', 'tests', 'golden', 'rides.json');
// one ride or mountain per line keeps differences readable
const lines = (list) => list.map((item) => `    ${JSON.stringify(item)}`).join(',\n');
fs.writeFileSync(file, `{\n  "mountains": [\n${lines(mountains)}\n  ],\n  "rides": [\n${lines(rides)}\n  ]\n}\n`);
for (const r of rides) {
  const [d, , , , , , lives, stars, jumps, tricks, collisions, bad, score, status] = r.checkpoints.at(-1);
  console.log(WH.LEVELS[r.level].id, r.style, status, Math.round(d), 'm', { lives, stars, jumps, tricks, collisions, bad, score });
}
