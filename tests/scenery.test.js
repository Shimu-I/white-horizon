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
  assert.ok(valid(WH.rampShape(c)) && valid(WH.starShape()) && valid(WH.heartShape()));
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

test('snow creatures are valid shapes, with surfaces that face outwards and the right size', () => {
  for (const [name, make, height, width] of [['snowman', WH.snowmanShape, 1.9, 0.6], ['yeti', WH.yetiShape, 2.8, 1.1]]) {
    const v = make();
    assert.ok(valid(v), name);
    assert.ok(v.length / 27 < 3000, `${name} is not too heavy`);
    let top = -9; let low = 9; let wide = 0;
    let out = 0; let total = 0;
    for (let i = 0; i < v.length; i += 27) {
      let cx = 0; let cy = 0; let cz = 0;
      for (let k = 0; k < 3; k++) { cx += v[i + k * 9] / 3; cy += v[i + k * 9 + 1] / 3; cz += v[i + k * 9 + 2] / 3; }
      for (let k = 0; k < 3; k++) {
        top = Math.max(top, v[i + k * 9 + 1]); low = Math.min(low, v[i + k * 9 + 1]);
        wide = Math.max(wide, Math.hypot(v[i + k * 9], v[i + k * 9 + 2]));
      }
      // do the sides face away from the vertical line through the middle?
      const n = [v[i + 3], v[i + 4], v[i + 5]];
      if (Math.abs(n[1]) > 0.8 || Math.hypot(cx, cz) < 0.05) continue;      // flat tops and bottoms
      total++;
      if (n[0] * cx + n[2] * cz > -0.01) out++;
    }
    assert.ok(out / total > 0.7, `${name}: ${out} of ${total} surfaces face outwards`);
    assert.ok(Math.abs(top - height) < 0.4 && low > -0.2, `${name} height ${top.toFixed(2)}`);
    assert.ok(wide < width + 0.55 && wide > width * 0.6, `${name} width ${wide.toFixed(2)}`);
  }
});
