const test = require('node:test');
const assert = require('node:assert');
const WH = require('../game/js/quality.js');

function run(quality, seconds, frame) {
  let changes = 0;
  for (let t = 0; t < seconds; t += frame) if (quality.frame(frame)) changes++;
  return changes;
}

test('auto starts lower on a touch screen', () => {
  assert.strictEqual(WH.createQuality('auto', true).settings.id, 'medium');
  assert.strictEqual(WH.createQuality(null, false).settings.id, 'high');
});

test('auto turns down step by step on a slow device and then stops', () => {
  const quality = WH.createQuality('auto', false);
  assert.strictEqual(run(quality, 30, 0.05), 2);       // 20 pictures per second
  assert.strictEqual(quality.settings.id, 'low');
  assert.strictEqual(quality.fps, 20);
});

test('auto changes nothing on a fast device', () => {
  const quality = WH.createQuality('auto', true);
  assert.strictEqual(run(quality, 20, 1 / 60), 0);
  assert.strictEqual(quality.settings.id, 'medium');
  assert.strictEqual(quality.fps, 60);
});

test('a fixed choice never changes, and a long gap is not counted as slowness', () => {
  const sharp = WH.createQuality('sharp', true);
  assert.strictEqual(run(sharp, 20, 0.05), 0);
  assert.strictEqual(sharp.settings.id, 'high');
  assert.strictEqual(WH.createQuality('smooth', false).settings.id, 'low');
  const quality = WH.createQuality('auto', false);
  for (let i = 0; i < 50; i++) quality.frame(3);
  assert.strictEqual(quality.settings.id, 'high');
});

test('lower settings really ask for less work', () => {
  const { high, medium, low } = WH.QUALITY;
  for (const key of ['pixels', 'view', 'objects', 'stars', 'flakes', 'spray', 'detail', 'shadows']) {
    assert.ok(high[key] >= medium[key] && medium[key] >= low[key], key);
  }
  for (const q of [high, medium, low]) {     // fog hides the end of what is drawn
    assert.ok(q.fog[0] + q.fog[1] <= q.view);
    assert.ok(q.objects <= q.view && q.stars <= q.objects);
  }
});
