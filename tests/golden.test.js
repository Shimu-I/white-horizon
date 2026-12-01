// The rules must keep giving the same rides as the saved recordings.
// If you changed the rules on purpose, run: node tools/record-rides.js
const test = require('node:test');
const assert = require('node:assert');
const WH = require('../game/js/simulation.js');
const { replay, mountain } = require('../tools/rides.js');
const saved = require('./golden/rides.json');

// Compares nested lists; numbers may differ only by rounding noise.
function same(actual, expected, where) {
  if (typeof expected === 'number') {
    assert.ok(Math.abs(actual - expected) <= 2e-6, `${where}: ${actual} instead of ${expected}`);
  } else if (expected !== null && typeof expected === 'object') {
    assert.deepStrictEqual(Object.keys(actual), Object.keys(expected), where);
    for (const key of Object.keys(expected)) same(actual[key], expected[key], `${where}.${key}`);
  } else {
    assert.strictEqual(actual, expected, where);
  }
}

test('the three mountains are unchanged', () => {
  saved.mountains.forEach((m, level) => same(mountain(WH, level), m, `mountain ${level}`));
  assert.strictEqual(saved.mountains.length, WH.LEVELS.length);
});

test('recorded rides give the same results', () => {
  for (const ride of saved.rides) {
    same(replay(WH, ride.level, ride.runs), ride.checkpoints, `${ride.style} on level ${ride.level}`);
  }
});

test('the recordings cover finishing, crashing, jumps, spins and stars', () => {
  const ends = saved.rides.map((r) => r.checkpoints.at(-1));
  assert.ok(ends.some((e) => e[13] === 'finished'));
  assert.ok(ends.some((e) => e[13] === 'crashed'));
  assert.ok(saved.rides.some((r) => r.checkpoints.some((p) => p[14] !== 0)), 'no ride has flips');
  for (const [index, name] of [[7, 'stars'], [8, 'jumps'], [9, 'trick points'], [10, 'collisions'], [11, 'crooked landings']]) {
    assert.ok(ends.some((e) => e[index] > 0), `no ride has ${name}`);
  }
});
