// Run with: node --test tests/*.test.js
const test = require('node:test');
const assert = require('node:assert');
const WH = require('../game/js/simulation.js');

const idle = { steer: 0, tuck: false, brake: false };

// A very simple automatic rider that follows the free route.
function followRoute(sim) {
  const s = sim.state;
  const targetX = sim.world.safeX(s.d + 4);
  const wanted = Math.atan2(targetX - s.x, 4);
  const error = wanted - s.heading;
  return { steer: Math.abs(error) < 0.03 ? 0 : Math.sign(error), tuck: false, brake: s.speed > 12 };
}

function run(sim, policy, maxSteps = 60 * 300) {
  for (let i = 0; i < maxSteps && sim.state.status === 'riding'; i++) sim.step(policy(sim));
  return sim.state;
}

function withObstacles(list) {
  const sim = WH.createSimulation();
  sim.world.obstacles.length = 0;
  sim.world.obstacles.push(...list);
  return sim;
}

const rock = (d, x = 0) => ({ type: 'rock', x, d, radius: 0.8, size: 1 });

test('the same seed builds the same mountain', () => {
  assert.deepStrictEqual(WH.createWorld(7).obstacles, WH.createWorld(7).obstacles);
  assert.notDeepStrictEqual(WH.createWorld(7).obstacles, WH.createWorld(8).obstacles);
});

test('mountains have obstacles and leave the free route open', () => {
  for (let seed = 1; seed <= 200; seed++) {
    const world = WH.createWorld(seed);
    assert.ok(world.obstacles.length > 100, `seed ${seed}`);
    for (const o of world.obstacles) {
      assert.ok(Math.abs(o.x - world.safeX(o.d)) >= WH.CONFIG.clearHalfWidth + o.radius);
      assert.ok(Math.abs(o.x) <= WH.CONFIG.halfWidth);
    }
  }
});

test('a rider following the free route finishes without collisions', () => {
  for (let seed = 1; seed <= 100; seed++) {
    const state = run(WH.createSimulation({ seed }), followRoute);
    assert.strictEqual(state.status, 'finished', `seed ${seed}`);
    assert.strictEqual(state.collisions, 0, `seed ${seed}`);
  }
});

test('the same actions give the same result', () => {
  const a = run(WH.createSimulation({ seed: 3 }), followRoute);
  const b = run(WH.createSimulation({ seed: 3 }), followRoute);
  assert.deepStrictEqual(a, b);
});

test('steering moves left and right', () => {
  for (const steer of [-1, 1]) {
    const sim = withObstacles([]);
    for (let i = 0; i < 60; i++) sim.step({ steer });
    assert.strictEqual(Math.sign(sim.state.x), steer);
  }
});

test('tuck is faster than riding normally, and brake is slower', () => {
  const speedAfter = (action) => {
    const sim = withObstacles([]);
    for (let i = 0; i < 240; i++) sim.step(action);
    return sim.state.speed;
  };
  assert.ok(speedAfter({ tuck: true }) > speedAfter(idle));
  assert.ok(speedAfter({ brake: true }) < speedAfter(idle));
  assert.strictEqual(speedAfter({ brake: true }), WH.CONFIG.minSpeed);
});

test('the rider cannot leave the track', () => {
  const sim = withObstacles([]);
  run(sim, () => ({ steer: 1 }));
  assert.ok(Math.abs(sim.state.x) <= WH.CONFIG.halfWidth);
  assert.strictEqual(sim.state.status, 'finished');
});

test('a collision costs one life only once', () => {
  const sim = withObstacles([rock(10)]);
  run(sim, () => idle);
  assert.strictEqual(sim.state.collisions, 1);
  assert.strictEqual(sim.state.lives, WH.CONFIG.lives - 1);
  assert.strictEqual(sim.state.status, 'finished');
});

test('losing every life ends the run', () => {
  const sim = withObstacles([rock(10), rock(60), rock(110), rock(160)]);
  run(sim, () => idle);
  assert.strictEqual(sim.state.status, 'crashed');
  assert.strictEqual(sim.state.lives, 0);
  assert.strictEqual(sim.state.finishBonus, 0);
  const frozen = sim.state.d;
  sim.step(idle);
  assert.strictEqual(sim.state.d, frozen);
});

test('score includes distance, bonuses and penalties', () => {
  const sim = withObstacles([rock(10)]);
  const s = run(sim, () => ({ tuck: true }));
  assert.strictEqual(s.score, WH.CONFIG.courseLength + s.finishBonus + s.timeBonus -
    WH.CONFIG.crashPenalty);
});

test('restart returns to the beginning on the same mountain', () => {
  const sim = WH.createSimulation();
  const obstacles = sim.world.obstacles;
  run(sim, () => idle);
  sim.reset();
  assert.strictEqual(sim.state.d, 0);
  assert.strictEqual(sim.state.lives, WH.CONFIG.lives);
  assert.strictEqual(sim.state.score, 0);
  assert.strictEqual(sim.state.hit.size, 0);
  assert.strictEqual(sim.world.obstacles, obstacles);
});
