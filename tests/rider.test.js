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

test('the body fits its reserved room, and fewer triangles can be asked for', () => {
  const into = new Float32Array(WH.BODY_ROOM);
  for (const pose of Object.values(poses)) {
    const full = WH.buildBody(pose, 'player');
    assert.ok(full.length < WH.BODY_ROOM);
    assert.deepStrictEqual(WH.buildBody(pose, 'player', 1, into).slice(), full);
    assert.ok(WH.buildBody(pose, 'player', 0.55).length < full.length / 2);
    assert.ok(WH.buildBody(pose, 'player', 0.55).every(Number.isFinite));
  }
});

test('touch steering leans the rider by "lean", not by the small steering corrections', () => {
  assert.ok(settle(riding, { steer: 0.01, lean: 1 }).lean > 0.5);
  assert.ok(Math.abs(settle(riding, { steer: 1, lean: 0 }).lean) < 0.01);
});

test('the rider model contains only valid numbers', () => {
  for (const pose of Object.values(poses)) {
    const vertices = WH.buildRider(pose);
    assert.strictEqual(vertices.length % 27, 0);
    assert.ok(vertices.every(Number.isFinite));
  }
});

const rideFor = (action, seconds = 1, extra = {}) => {
  const effects = WH.createEffects();
  const animator = WH.createAnimator();
  const state = { ...riding, ...extra };
  for (let i = 0; i < seconds * 60; i++) {
    state.d += 0.25;
    effects.update(state, animator.update(state, action, 1 / 60), 1 / 60);
  }
  return { effects, state };
};

test('turning and braking throw up much more snow than riding straight', () => {
  const straight = rideFor({}).effects.spray.length;
  assert.ok(rideFor({ steer: 1 }).effects.spray.length > straight * 4);
  assert.ok(rideFor({ brake: true }).effects.spray.length > straight * 4);
});

test('the groove and powder are valid, and reset clears them', () => {
  const { effects, state } = rideFor({ steer: 1 });
  assert.ok(effects.track.length > 5);
  const groove = effects.groove(state);
  const powder = effects.particles();
  assert.ok(groove.length > 0 && groove.length % 21 === 0 && groove.every(Number.isFinite));
  assert.ok(powder.length > 0 && powder.length % 6 === 0 && powder.every(Number.isFinite));
  effects.reset();
  assert.strictEqual(effects.spray.length + effects.track.length, 0);
});

test('no groove is drawn in the air, and landing throws snow', () => {
  const { effects } = rideFor({}, 1, { airborne: true });
  assert.strictEqual(effects.track.length, 0);
  const animator = WH.createAnimator();
  const state = { ...riding, airborne: true };
  effects.update(state, animator.update(state, {}, 1 / 60), 1 / 60);
  const before = effects.spray.length;
  state.airborne = false;
  effects.update(state, animator.update(state, {}, 1 / 60), 1 / 60);
  assert.ok(effects.spray.length > before + 50);
});

test('falling snow repeats exactly and stays near the rider', () => {
  const snow = WH.createSnowfall(50);
  const a = snow(riding, 3.2, WH.CONFIG);
  assert.deepStrictEqual(a, snow(riding, 3.2, WH.CONFIG));
  assert.strictEqual(a.length, 300);
  for (let i = 0; i < a.length; i += 6) assert.ok(Math.abs(a[i]) <= 22 && -a[i + 2] <= 42);
});

test('the jump pose and the AI rider model are valid', () => {
  const air = settle({ ...riding, airborne: true }, {});
  assert.ok(air.air > 0.95);
  const player = WH.buildRider(air);
  const robot = WH.buildRider(air, 'robot');
  assert.ok(robot.every(Number.isFinite));
  assert.strictEqual(robot.length, player.length);
  assert.notDeepStrictEqual(robot, player);
});
