const test = require('node:test');
const assert = require('node:assert');
const WH = require('../game/js/scenery.js');
require('../game/js/config.js');

require('../game/js/course.js');

const c = WH.CONFIG;
const straight = WH.createCourse(1, c);
const bendy = WH.levelConfig(2);
const trail = WH.createCourse(bendy.seed, bendy);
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

test('the open snow is flat; it rises outside the trail and under split forest', () => {
  for (const [config, course] of [[c, straight], [bendy, trail]]) {
    for (let d = 0; d < config.courseLength; d += 3) {
      const mid = course.center(d);
      const half = course.half(d);
      for (let x = mid - half; x <= mid + half; x += 1.5) {
        const open = course.channel(d, x);
        if (x >= open.lo && x <= open.hi) {
          assert.strictEqual(WH.snowHeight(x, d, config, course), 0);
        }
      }
      assert.ok(WH.snowHeight(mid + half + 3, d, config, course) > 0);
      assert.ok(WH.snowHeight(mid - half - 3, d, config, course) > 0);
    }
  }
  for (const split of trail.islands) {
    const d = (split.from + split.to) / 2;
    assert.ok(WH.snowHeight(trail.island(d).x, d, bendy, trail) > 0.2);
  }
});

test('the joined forest is valid and contains each tree exactly once', () => {
  const forest = WH.createForest(1, c, straight);
  const trees = forest.filter((t) => t.d >= 0 && t.d < 80);
  const whole = WH.forestShape(forest, 0, 80, c, straight);
  const halves = [WH.forestShape(forest, 0, 40, c, straight),
    WH.forestShape(forest, 40, 80, c, straight)];
  assert.ok(trees.length > 10);
  assert.ok(valid(whole.solid) && whole.shade.every(valid));
  assert.strictEqual(whole.solid.length, halves[0].solid.length + halves[1].solid.length);
  assert.ok(WH.treeShape(0, true).length < WH.treeShape(0).length);
});

test('ground, markers and shadow are valid', () => {
  assert.ok(valid(WH.groundShape(0, 40, c, straight)));
  assert.ok(valid(WH.markerShape(c, straight)));
  const split = trail.islands[0];
  assert.ok(valid(WH.groundShape(split.from - 20, split.from + 20, bendy, trail)));
  assert.ok(valid(WH.markerShape(bendy, trail)));
  assert.ok(valid(WH.shadowShape()));
  assert.ok(valid(WH.rampShape(c)) && valid(WH.starShape()));
});

test('the forest repeats with the same seed and never stands on open snow', () => {
  const forest = WH.createForest(1, bendy, trail);
  assert.deepStrictEqual(forest, WH.createForest(1, bendy, trail));
  let inside = 0;
  for (const t of forest) {
    const reach = 1.2 * t.size;
    const split = trail.island(t.d);
    if (split && Math.abs(t.x - split.x) < split.half) {
      inside++;
      assert.ok(Math.abs(t.x - split.x) + reach <= split.half, `split tree at ${t.d}`);
    } else {
      assert.ok(Math.abs(t.x - trail.center(t.d)) - reach > trail.half(t.d), `tree at ${t.d}`);
    }
  }
  assert.ok(inside > 40, 'the splits have forest');
});
