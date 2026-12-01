// Replays fixed rides and describes what happened. The recordings in
// tests/golden/rides.json let new code (the TypeScript port) prove that it
// follows exactly the same rules. After an intended rule change run:
//   node tools/record-rides.js
const EVERY = 60;     // steps between two saved checkpoints (1 second)

const round = (n) => Math.round(n * 1e6) / 1e6;

// An action is stored as one number: steering (0, 1, 2) plus tuck, brake and jump.
function encode({ steer, tuck, brake, jump }) {
  return steer + 1 + (tuck ? 3 : 0) + (brake ? 6 : 0) + (jump ? 12 : 0);
}
function decode(code) {
  return { steer: (code % 3) - 1, tuck: code % 6 >= 3, brake: code % 12 >= 6, jump: code >= 12 };
}

function checkpoint(sim) {
  const s = sim.state;
  return [round(s.d), round(s.x), round(s.y), round(s.speed), round(s.heading), round(s.spin),
    s.lives, s.stars, s.jumps, s.trickPoints, s.collisions, s.badLandings, s.score, s.status,
    round(s.flip)];
}

// runs is a list of [action code, number of steps].
function replay(WH, level, runs) {
  const sim = WH.createSimulation({ config: WH.levelConfig(level) });
  const checkpoints = [];
  let step = 0;
  for (const [code, count] of runs) {
    for (let i = 0; i < count; i++) {
      sim.step(decode(code));
      if (++step % EVERY === 0) checkpoints.push(checkpoint(sim));
    }
  }
  checkpoints.push(checkpoint(sim));
  return checkpoints;
}

function mountain(WH, level) {
  const config = WH.levelConfig(level);
  const w = WH.createWorld(config.seed, config);
  const trail = [];              // the shape of the trail every 10 m
  for (let d = 0; d <= config.courseLength; d += 10) {
    const split = w.course.island(d);
    trail.push([round(w.course.center(d)), round(w.course.half(d)),
      split ? round(split.x) : 0, split ? round(split.half) : 0]);
  }
  return {
    trail,
    obstacles: w.obstacles.map((o) => [o.type, round(o.x), round(o.d), round(o.radius), round(o.height)]),
    ramps: w.ramps.map((r) => [round(r.x), round(r.d)]),
    stars: w.stars.map((t) => [round(t.x), round(t.d), round(t.y)])
  };
}

module.exports = { encode, decode, replay, mountain };
