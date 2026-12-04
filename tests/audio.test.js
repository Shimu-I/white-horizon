const test = require('node:test');
const assert = require('node:assert');
const WH = require('../game/js/audio.js');

// A stand-in for the browser's audio, which records what was asked.
function fakeContext(state = 'running') {
  const log = { oscillators: 0, started: 0 };
  const param = () => ({ value: 0, setValueAtTime() {}, exponentialRampToValueAtTime() {} });
  return {
    log, state, currentTime: 1, destination: {},
    resume() { this.state = 'running'; },
    createGain() { return { gain: param(), connect() {} }; },
    createOscillator() {
      log.oscillators++;
      return { frequency: param(), connect() {}, start() { log.started++; }, stop() {} };
    }
  };
}

test('every sound is a list of sensible notes', () => {
  for (const [name, make] of Object.entries(WH.SOUNDS)) {
    const notes = make(1);
    assert.ok(notes.length > 0, name);
    for (const n of notes) {
      assert.ok(n.freq > 20 && n.freq < 6000 && n.dur > 0.05 && n.dur < 1 && n.at >= 0, name);
      assert.ok(n.gain > 0 && n.gain <= 1, name);
      assert.ok(['sine', 'triangle', 'square', 'sawtooth'].includes(n.wave), name);
    }
  }
});

test('a streak of stars climbs in pitch, up to a limit', () => {
  const first = (n) => WH.SOUNDS.star(n)[0].freq;
  assert.ok(first(1) > first(0) && first(4) > first(1));
  assert.strictEqual(first(10), first(50));
});

test('a bigger landing is louder and longer', () => {
  assert.ok(WH.SOUNDS.land(1)[0].gain > WH.SOUNDS.land(0.1)[0].gain);
  assert.ok(WH.SOUNDS.land(1)[0].dur > WH.SOUNDS.land(0.1)[0].dur);
});

test('sound plays only when allowed: not muted, and after the browser has been woken up', () => {
  const context = fakeContext('suspended');
  const audio = WH.createAudio(() => context);
  audio.play('star');
  assert.strictEqual(context.log.started, 0, 'browsers keep audio asleep until a click');
  audio.resume();
  audio.play('star');
  assert.strictEqual(context.log.started, WH.SOUNDS.star().length);
  audio.muted = true;
  audio.play('heart');
  assert.strictEqual(context.log.started, WH.SOUNDS.star().length, 'muted means silent');
  assert.strictEqual(audio.played.at(-1), 'heart', 'the game still knows what happened');
});

test('missing or broken audio never stops the game', () => {
  assert.doesNotThrow(() => WH.createAudio(() => null).play('star'));
  assert.doesNotThrow(() => WH.createAudio(() => { throw new Error('no audio'); }).play('star'));
  assert.doesNotThrow(() => WH.createAudio(() => fakeContext()).play('no such sound'));
});
