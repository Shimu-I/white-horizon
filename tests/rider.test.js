const test = require('node:test');
const assert = require('node:assert');
const WH = require('../game/js/rider.js');
require('../game/js/simulation.js');
require('../game/js/effects.js');

const riding = { status: 'riding', downTimer: 0, speed: 15, x: 0, d: 0, heading: 0 };
const length = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

function settle(state, action, seconds = 2) {
  const animator = WH.createAnimator();
  for (let i = 0; i < seconds * 60; i++) animator.update(state, action, 1 / 60);
  return animator.pose;
}

const poses = {
  normal: settle(riding, {}),
  right: settle(riding, { steer: 1 }),
  left: settle(riding, { steer: -1 }),
  tuck: settle(riding, { tuck: true }),
  brake: settle(riding, { brake: true }),
  down: settle({ ...riding, downTimer: 1 }, {}),
  finish: settle({ ...riding, status: 'finished' }, {})
};

test('keys change the movement the expected way', () => {
  assert.ok(poses.right.lean > 0.5);
  assert.ok(poses.left.lean < -0.5);
  assert.ok(poses.tuck.crouch > 0.95 && poses.normal.crouch < 0.4);
  assert.ok(poses.brake.brake > 0.95);
  assert.ok(poses.down.fall > 0.95);
  assert.ok(poses.finish.cheer > 0.95);
});

test('the rider gets up again after a fall', () => {
  const animator = WH.createAnimator();
  for (let i = 0; i < 60; i++) animator.update({ ...riding, downTimer: 1 }, {}, 1 / 60);
  for (let i = 0; i < 90; i++) animator.update(riding, {}, 1 / 60);
  assert.ok(animator.pose.fall < 0.01);
});

test('movement is frozen when no time passes (pause)', () => {
  const animator = WH.createAnimator();
  const before = { ...animator.pose };
  animator.update(riding, { steer: 1, tuck: true }, 0);
  assert.deepStrictEqual(animator.pose, before);
});

test('limbs keep their length and feet stay on the board in every pose', () => {
  for (const [name, pose] of Object.entries(poses)) {
    const k = WH.riderSkeleton(pose);
    for (const leg of k.legs) {
      assert.ok(Math.abs(length(leg.hip, leg.knee) - 0.46) < 0.01, name);
      assert.ok(Math.abs(length(leg.knee, leg.ankle) - 0.46) < 0.01, name);
      assert.ok(Math.abs(leg.ankle[1] - 0.17) < 0.03 && Math.abs(leg.ankle[0]) < 0.03, name);
    }
    for (const arm of k.arms) {
      assert.ok(Math.abs(length(arm.shoulder, arm.elbow) - 0.31) < 0.01, name);
      assert.ok(Math.abs(length(arm.elbow, arm.hand) - 0.3) < 0.01, name);
    }
  }
});

test('the rider model contains only valid numbers', () => {
  for (const pose of Object.values(poses)) {
    const vertices = WH.buildRider(pose);
    assert.strictEqual(vertices.length % 27, 0);
    assert.ok(vertices.every(Number.isFinite));
  }
});

test('turning throws up snow, riding straight does not, and reset clears it', () => {
  const sprayFor = (action) => {
    const effects = WH.createEffects();
    const animator = WH.createAnimator();
    const state = { ...riding };
    for (let i = 0; i < 60; i++) {
      state.d += 0.25;
      effects.update(state, animator.update(state, action, 1 / 60), 1 / 60);
    }
    return effects;
  };
  assert.strictEqual(sprayFor({}).spray.length, 0);
  const turning = sprayFor({ steer: 1 });
  assert.ok(turning.spray.length > 10);
  assert.ok(turning.track.length > 5);
  assert.ok(turning.build(riding).every(Number.isFinite));
  turning.reset();
  assert.strictEqual(turning.spray.length + turning.track.length, 0);
});
