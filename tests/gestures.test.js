const test = require('node:test');
const assert = require('node:assert');
const WH = require('../game/js/gestures.js');
require('../game/js/simulation.js');

const config = WH.CONFIG;
const fresh = () => WH.createSimulation({ config, world: { obstacles: [], ramps: [], stars: [], safeX: [] } });

// Holds the finger where it is for some steps of the real game.
function ride(sim, gestures, steps) {
  let last;
  for (let i = 0; i < steps; i++) sim.step(last = gestures.action(sim.state, config));
  return last;
}

test('sliding right turns right and the board holds that direction', () => {
  const sim = fresh();
  const g = WH.createGestures();
  g.down(1, 300, 200, 0);
  g.move(1, 345, 200);        // about half of the full distance
  ride(sim, g, 90);
  const half = sim.state.heading;
  assert.ok(half > 0.35 && half < 0.65, `heading ${half}`);
  ride(sim, g, 90);
  assert.ok(Math.abs(sim.state.heading - half) < 0.02, 'it should stay, not drift');
});

test('a longer slide turns more, and sliding back turns the other way at once', () => {
  const sim = fresh();
  const g = WH.createGestures();
  g.down(1, 300, 200, 0);
  g.move(1, 600, 200);        // far past the end: the start point follows
  ride(sim, g, 60);
  assert.ok(sim.state.heading > 0.9);
  assert.strictEqual(g.stick.x, 600 - WH.SWIPE.drag);
  g.move(1, 600 - WH.SWIPE.drag - 60, 200);
  ride(sim, g, 90);
  assert.ok(sim.state.heading < -0.4);
});

test('a finger held still rides straight; lifting it releases', () => {
  const sim = fresh();
  const g = WH.createGestures();
  sim.state.heading = 0.6;
  g.down(1, 300, 200, 0);
  ride(sim, g, 60);
  assert.ok(Math.abs(sim.state.heading) < 0.02);
  g.up(1, 2, false);
  assert.deepStrictEqual(ride(sim, g, 1), { steer: 0, lean: 0, tuck: false, brake: false, jump: false });
  assert.strictEqual(g.stick, null);
});

test('a tap jumps once; a slow press or a slide does not', () => {
  const sim = fresh();
  const g = WH.createGestures();
  g.down(1, 300, 200, 0);
  g.up(1, 0.1, false);
  assert.strictEqual(g.action(sim.state, config).jump, true);
  assert.strictEqual(g.action(sim.state, config).jump, false);
  g.down(2, 300, 200, 1);
  g.up(2, 2, false);                       // held too long
  g.down(3, 300, 200, 3);
  g.move(3, 360, 200);
  g.up(3, 3.1, false);                     // it moved
  g.down(4, 300, 200, 4);
  g.up(4, 4.1, true);                      // taken away by the phone
  assert.strictEqual(g.action(sim.state, config).jump, false);
});

test('a second finger jumps at once while the first keeps steering', () => {
  const sim = fresh();
  const g = WH.createGestures();
  g.down(1, 300, 200, 0);
  g.move(1, 360, 200);
  g.down(2, 700, 200, 0.5);
  const action = g.action(sim.state, config);
  assert.ok(action.jump && action.steer === 0, 'the jumping step does not spin');
  g.up(2, 0.6, false);
  assert.ok(g.action(sim.state, config).steer > 0);
});

test('sliding up tucks and sliding down brakes', () => {
  const sim = fresh();
  const g = WH.createGestures();
  g.down(1, 300, 200, 0);
  g.move(1, 300, 120);
  assert.ok(g.action(sim.state, config).tuck);
  g.move(1, 300, 290);
  const action = g.action(sim.state, config);
  assert.ok(action.brake && !action.tuck);
});

test('in the air a still finger does not spin the board, a slide does', () => {
  const sim = fresh();
  const g = WH.createGestures();
  g.down(1, 300, 200, 0);
  g.move(1, 370, 200);                     // steering hard when the jump starts
  ride(sim, g, 30);
  g.down(2, 700, 200, 0.5);
  ride(sim, g, 10);
  assert.ok(sim.state.airborne);
  assert.strictEqual(sim.state.spin, 0);
  g.move(1, 300, 200);
  ride(sim, g, 10);
  assert.ok(sim.state.spin < -0.5);
});

test('after landing the finger keeps the direction the rider already has', () => {
  const sim = fresh();
  const g = WH.createGestures();
  g.down(1, 300, 200, 0);
  g.move(1, 345, 200);
  ride(sim, g, 90);
  const before = sim.state.heading;
  g.down(2, 700, 200, 2);
  ride(sim, g, 5);
  g.move(1, 420, 200);                     // spin ...
  ride(sim, g, 10);
  g.move(1, 345, 200);                     // ... and back before landing
  ride(sim, g, 10);
  while (sim.state.airborne) ride(sim, g, 1);
  if (sim.state.downTimer > 0) return;     // a crooked landing resets the direction
  ride(sim, g, 30);
  assert.ok(Math.abs(sim.state.heading - before) < 0.05);
});

test('in the air a flick up or down asks for one flip, even if the finger leaves at once', () => {
  const sim = fresh();
  const g = WH.createGestures();
  g.down(1, 300, 200, 0);
  g.up(1, 0.1, false);
  ride(sim, g, 5);
  assert.ok(sim.state.airborne);
  g.down(2, 400, 250, 0.3);
  g.move(2, 404, 300);                     // a quick flick down: backflip
  g.up(2, 0.4, false);
  const action = g.action(sim.state, config);
  assert.ok(action.brake && !action.tuck);
  assert.ok(!g.action(sim.state, config).brake);
  g.down(3, 400, 250, 0.5);
  g.move(3, 405, 200);                     // flick up and keep holding: front flip
  assert.ok(g.action(sim.state, config).tuck);
  assert.strictEqual(g.action(sim.state, config).steer, 0, 'straight up does not spin');
});

test('a finger that was tucking at take-off does not flip, and stops tucking after landing', () => {
  const sim = fresh();
  const g = WH.createGestures();
  g.down(1, 300, 300, 0);
  g.move(1, 300, 220);
  assert.ok(ride(sim, g, 3).tuck);
  g.down(2, 600, 300, 1);                  // jump
  ride(sim, g, 5);
  assert.ok(sim.state.airborne);
  assert.ok(!g.action(sim.state, config).tuck);
  while (sim.state.airborne) ride(sim, g, 1);
  assert.strictEqual(sim.state.flip, 0);
  assert.ok(!ride(sim, g, 2).tuck);
});

test('a sideways slide in the air spins without flipping, even if it drifts', () => {
  const sim = fresh();
  const g = WH.createGestures();
  g.down(1, 300, 200, 0);
  g.up(1, 0.1, false);
  ride(sim, g, 5);
  g.down(2, 300, 250, 0.3);
  g.move(2, 380, 295);
  const action = g.action(sim.state, config);
  assert.ok(action.steer > 0.9 && !action.tuck && !action.brake);
});
