const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const build = require('../tools/build.js');

const play = fs.readFileSync(path.join(__dirname, '..', 'play.html'), 'utf8');

test('play.html matches the files in game/ (run: node tools/build.js)', () => {
  assert.strictEqual(play, build());
});

test('play.html needs no other file', () => {
  assert.doesNotMatch(play, /<script[^>]+src=/);
  assert.doesNotMatch(play, /<link[^>]+href="(?!data:)/);   // a data: icon is inside the file
});
