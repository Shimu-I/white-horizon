// The game rules are written in TypeScript (src/rules/*.ts) and compiled into game/js/*.js.
// This fails if someone edited one side only. Fix: node tools/compile-rules.js
// It needs the TypeScript compiler (tsc). Without it the test is skipped, and the
// recorded rides (golden.test.js) still check the compiled rules.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const { compile } = require('../tools/compile-rules.js');

const result = compile();

test('game/js rules match the TypeScript in src/rules (run: node tools/compile-rules.js)',
  { skip: result ? false : 'tsc is not installed' }, () => {
    assert.deepStrictEqual(Object.keys(result.files).sort(),
      ['agent.js', 'config.js', 'course.js', 'random.js', 'simulation.js', 'world.js']);
    for (const [name, text] of Object.entries(result.files)) {
      const now = fs.readFileSync(path.join(__dirname, '..', 'game', 'js', name), 'utf8');
      assert.strictEqual(now, text, `game/js/${name} is out of date`);
    }
  });

test('no rules file is edited by hand: each starts with the generated banner', () => {
  for (const name of ['agent', 'config', 'course', 'random', 'simulation', 'world']) {
    const first = fs.readFileSync(path.join(__dirname, '..', 'game', 'js', `${name}.js`), 'utf8').split('\n')[0];
    assert.match(first, /^\/\/ GENERATED from src\/rules\/\w+\.ts/, name);
  }
});
