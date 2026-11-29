const test = require('node:test');
const assert = require('node:assert');
const WH = require('../game/js/scenery.js');
require('../game/js/config.js');

const c = WH.CONFIG;
const valid = (v) => v.length > 0 && v.length % 27 === 0 && v.every(Number.isFinite);

function widest(vertices) {
  let r = 0;
  for (let i = 0; i < vertices.length; i += 9) r = Math.max(r, Math.hypot(vertices[i], vertices[i + 2]));
  return r;
}

test('every tree and rock shape is valid and close to its collision size', () => {
  for (let i = 0; i < WH.TREE_VARIANTS; i++) {
    const v = WH.treeShape(i);
    assert.ok(valid(v));
    assert.ok(widest(v) <= 1.2, `tree ${i} is too wide`);
  }
  for (let i = 0; i < WH.ROCK_VARIANTS; i++) {
    const v = WH.rockShape(i);
    assert.ok(valid(v));
    assert.ok(widest(v) <= 1.25, `rock ${i} is too wide`);
  }
});

test('the track is flat and the snow rises only outside it', () => {
  for (let d = 0; d < 600; d += 7) {
    for (let x = -c.halfWidth; x <= c.halfWidth; x += 2) {
      assert.strictEqual(WH.snowHeight(x, d, c), 0);
    }
    assert.ok(WH.snowHeight(c.halfWidth + 3, d, c) > 0);
  }
});

test('the joined forest is valid and contains each tree exactly once', () => {
  const forest = WH.createForest(1, c);
  const trees = forest.filter((t) => t.d >= 0 && t.d < 80);
  const whole = WH.forestShape(forest, 0, 80, c);
  const halves = [WH.forestShape(forest, 0, 40, c), WH.forestShape(forest, 40, 80, c)];
  assert.ok(trees.length > 10);
  assert.ok(valid(whole.solid) && whole.shade.every(valid));
  assert.strictEqual(whole.solid.length, halves[0].solid.length + halves[1].solid.length);
  assert.ok(WH.treeShape(0, true).length < WH.treeShape(0).length);
});

test('ground, markers and shadow are valid', () => {
  assert.ok(valid(WH.groundShape(0, 40, c)));
  assert.ok(valid(WH.markerShape(c)));
  assert.ok(valid(WH.shadowShape()));
  assert.ok(valid(WH.rampShape(c)) && valid(WH.starShape()));
});

test('the forest repeats with the same seed and stays off the track', () => {
  const forest = WH.createForest(1, c);
  assert.deepStrictEqual(forest, WH.createForest(1, c));
  for (const t of forest) {
    assert.ok(Math.abs(t.x) - 1.2 * t.size > c.halfWidth);
  }
});
