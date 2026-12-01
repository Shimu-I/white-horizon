// What the player sees during tricks and landings.
const test = require('node:test');
const assert = require('node:assert');
const WH = require('../game/js/rider.js');
require('../game/js/simulation.js');
require('../game/js/effects.js');

const config = WH.CONFIG;
const dt = 1 / 60;
const riding = { status: 'riding', downTimer: 0, speed: 15, x: 0, d: 0, heading: 0,
  airborne: false, spin: 0, flip: 0, flipTarget: 0, y: 0, landing: null };
const flying = (more) => ({ ...riding, airborne: true, y: 2, ...more });
const landed = (quality, strength = 1, id = 1) => ({ ...riding, landing: { id, quality, strength } });

function play(animator, state, seconds) {
  for (let i = 0; i < seconds * 60; i++) animator.update(state, {}, dt);
  return animator.pose;
}

test('the picture of the rider turns with the flip and the spin', () => {
  const animator = WH.createAnimator();
  const pose = animator.update(flying({ flip: -3, spin: 1.5, flipTarget: -2 * Math.PI }), {}, dt);
  assert.strictEqual(pose.pitch, -3);
  assert.strictEqual(pose.turn, 1.5);
});

test('after landing backwards the rider swings round without jumping', () => {
  const animator = WH.createAnimator();
  animator.update(flying({ spin: 3 * Math.PI, flip: -2 * Math.PI }), {}, dt);
  const first = { ...animator.update(landed('clean'), {}, dt) };
  assert.ok(Math.abs(first.turn) > 2, 'still almost backwards on the first picture');
  assert.ok(Math.abs(first.pitch) < 0.01, 'a whole flip leaves nothing to undo');
  assert.ok(Math.abs(play(animator, landed('clean'), 1).turn) < 0.01);
});

test('a landing bends the knees, harder after more air, then the rider stands up', () => {
  const crouch = (strength) => {
    const animator = WH.createAnimator();
    play(animator, flying({}), 0.5);
    let deepest = 0;
    for (let i = 0; i < 20; i++) {
      deepest = Math.max(deepest, animator.update(landed('clean', strength), {}, dt).crouch);
    }
    assert.ok(play(animator, landed('clean', strength), 2).crouch < 0.4);
    return deepest;
  };
  assert.ok(crouch(1) > 0.95);
  assert.ok(crouch(0.1) < crouch(1));
});

test('only a sketchy landing wobbles', () => {
  for (const quality of ['perfect', 'clean', 'sketchy']) {
    const pose = WH.createAnimator().update(landed(quality), {}, dt);
    assert.strictEqual(pose.wobble > 0.5, quality === 'sketchy', quality);
  }
});

test('limbs stay whole in the deepest landing', () => {
  const animator = WH.createAnimator();
  play(animator, flying({ flipTarget: 7 }), 1);
  for (let i = 0; i < 30; i++) {
    const k = WH.riderSkeleton(animator.update(landed('sketchy'), {}, dt));
    for (const leg of k.legs) {
      assert.ok(Math.abs(Math.hypot(...leg.hip.map((v, j) => v - leg.knee[j])) - 0.46) < 0.01);
      assert.ok(Math.abs(leg.ankle[1] - 0.17) < 0.03);
    }
  }
});

test('a bigger landing throws more snow', () => {
  const snow = (strength) => {
    const effects = WH.createEffects(config);
    const pose = WH.createAnimator().pose;
    effects.update({ ...flying({}), speed: 15 }, pose, dt);
    effects.update(landed('clean', strength), pose, dt);
    return effects.spray.length;
  };
  assert.ok(snow(1) > snow(0.4) + 100);
});

test('the camera pulls back in the air, shakes on landing and settles', () => {
  const feel = WH.createCameraFeel();
  let view;
  for (let i = 0; i < 60; i++) view = feel.update(flying({}), dt);
  assert.ok(view.back > WH.CAMERA_BACK + 2 && view.y === 0);
  let shake = 0;
  for (let i = 0; i < 10; i++) shake = Math.max(shake, Math.abs(feel.update(landed('clean'), dt).y));
  assert.ok(shake > 0.1);
  for (let i = 0; i < 180; i++) view = feel.update(landed('clean'), dt);
  assert.ok(Math.abs(view.back - WH.CAMERA_BACK) < 0.05 && Math.abs(view.y) < 0.001);
  const paused = feel.update(flying({}), 0);
  assert.strictEqual(paused.back, view.back);
});

test('drawing between two steps is smooth and never half-undoes a landing', () => {
  const half = WH.blend({ d: 10, x: 0, y: 1, heading: 0, spin: 1, flip: 1 },
    { d: 11, x: 0.2, y: 1.2, heading: 0.1, spin: 1.1, flip: 1.1, lives: 3 }, 0.5);
  assert.strictEqual(half.d, 10.5);
  assert.ok(Math.abs(half.flip - 1.05) < 1e-9 && half.lives === 3);
  const reset = WH.blend({ d: 10, x: 0, y: 0.1, heading: 0, spin: 6.28, flip: -6.28 },
    { d: 10.3, x: 0, y: 0, heading: 0, spin: 0, flip: 0 }, 0.5);
  assert.strictEqual(reset.spin, 0);
  assert.strictEqual(reset.flip, 0);
});

test('the air display says when it is safe to land', () => {
  assert.strictEqual(WH.airStatus(riding, config), null);
  assert.strictEqual(WH.airStatus(flying({}), config).tone, 'hint');
  assert.strictEqual(WH.airStatus(flying({ flip: -2, flipTarget: -2 * Math.PI }), config).text,
    'Flipping…');
  assert.strictEqual(WH.airStatus(flying({ spin: 1.5 }), config).text, 'Board sideways');
  const done = flying({ flip: -6.2, flipTarget: -2 * Math.PI, spin: 3.1 });
  assert.strictEqual(WH.airStatus(done, config).tone, 'ready');
  const between = flying({ flip: -6.2, flipTarget: -4 * Math.PI });
  assert.strictEqual(WH.airStatus(between, config).tone, 'wait');
});
