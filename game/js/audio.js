// Sound effects, made from simple tones with the browser's audio. No sound files are needed,
// so the game still opens from the single file play.html. Visual rules never depend on it.
//
// Each sound is a list of notes: { at: seconds from now, freq: Hz, to: Hz at the end (optional),
// dur: seconds, wave: 'sine' | 'triangle' | 'square' | 'sawtooth', gain: 0...1 }.
(function (root) {
  const WH = root.WH || (root.WH = {});

  // Semitones above a base note: a rising streak of stars sounds like a climbing scale.
  const SCALE = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24];
  const pitch = (base, step) => base * Math.pow(2, SCALE[Math.min(step, SCALE.length - 1)] / 12);

  WH.SOUNDS = {
    // streak: how many stars were collected one after another (0 = the first)
    star(streak = 0) {
      const f = pitch(880, streak);
      return [
        { at: 0, freq: f, dur: 0.09, wave: 'triangle', gain: 0.32 },
        { at: 0.07, freq: f * 1.5, dur: 0.22, wave: 'sine', gain: 0.3 }
      ];
    },
    heart() {                          // a happy rising arpeggio
      return [523.25, 659.25, 783.99, 1046.5, 1318.5].map((freq, i) => (
        { at: i * 0.075, freq, dur: i === 4 ? 0.45 : 0.14, wave: 'triangle', gain: 0.32 }));
    },
    land(strength = 0.5) {             // a soft thump; harder for a long jump
      return [
        { at: 0, freq: 150, to: 45, dur: 0.18 + 0.2 * strength, wave: 'sine', gain: 0.35 + 0.5 * strength },
        { at: 0, freq: 900, to: 200, dur: 0.1, wave: 'triangle', gain: 0.08 + 0.12 * strength }
      ];
    },
    perfect() {                        // a bright chime on top of the thump
      return [1046.5, 1318.5, 1568, 2093].map((freq, i) => (
        { at: 0.05 + i * 0.06, freq, dur: 0.3, wave: 'sine', gain: 0.22 }));
    },
    sketchy() {
      return [{ at: 0, freq: 330, to: 250, dur: 0.25, wave: 'triangle', gain: 0.25 }];
    },
    flip() {                           // a quick whoosh going up
      return [{ at: 0, freq: 260, to: 700, dur: 0.22, wave: 'sine', gain: 0.12 }];
    },
    crash() {                          // a low thud and a falling buzz
      return [
        { at: 0, freq: 120, to: 35, dur: 0.4, wave: 'sine', gain: 0.8 },
        { at: 0, freq: 300, to: 70, dur: 0.35, wave: 'sawtooth', gain: 0.2 }
      ];
    },
    creature() {                       // a silly squeak, then the thud
      return [
        { at: 0, freq: 500, to: 1000, dur: 0.1, wave: 'square', gain: 0.14 },
        { at: 0.1, freq: 1000, to: 420, dur: 0.14, wave: 'square', gain: 0.14 },
        { at: 0.05, freq: 110, to: 40, dur: 0.35, wave: 'sine', gain: 0.7 }
      ];
    },
    finish() {
      return [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5, 1318.5].map((freq, i) => (
        { at: i * 0.11, freq, dur: i > 5 ? 0.6 : 0.16, wave: 'triangle', gain: 0.3 }));
    }
  };

  // makeContext: a function that returns an audio context (the browser's AudioContext, or a
  // stand-in made by the tests). The context is made only once a sound is first needed,
  // because browsers allow sound only after a click or key press.
  WH.createAudio = function (makeContext, startMuted) {
    let context = null;
    let muted = Boolean(startMuted);
    let master = null;
    let failed = false;
    const played = [];                 // the last sounds, for the tests

    function open() {
      if (context || failed) return context;
      try {
        context = makeContext();
        if (!context) { failed = true; return null; }
        master = context.createGain();
        master.gain.value = 0.7;
        master.connect(context.destination);
      } catch (error) {
        failed = true;
        context = null;
      }
      return context;
    }

    function resume() {                // call from a click or a key press
      const ctx = open();
      if (ctx && ctx.state === 'suspended' && ctx.resume) ctx.resume();
    }

    function play(name, option) {
      played.push(name);
      if (played.length > 40) played.shift();
      if (muted || !WH.SOUNDS[name]) return;
      const ctx = open();
      if (!ctx || ctx.state === 'suspended') return;
      const now = ctx.currentTime;
      for (const note of WH.SOUNDS[name](option)) {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const start = now + note.at;
        const end = start + note.dur;
        osc.type = note.wave;
        osc.frequency.setValueAtTime(note.freq, start);
        if (note.to) osc.frequency.exponentialRampToValueAtTime(note.to, end);
        // a quick fade in and a smooth fade out avoid clicks
        gain.gain.setValueAtTime(0.0001, start);
        gain.gain.exponentialRampToValueAtTime(note.gain, start + 0.01);
        gain.gain.exponentialRampToValueAtTime(0.0001, end);
        osc.connect(gain);
        gain.connect(master);
        osc.start(start);
        osc.stop(end + 0.02);
      }
    }

    return {
      play, resume,
      get muted() { return muted; },
      set muted(value) { muted = Boolean(value); },
      get played() { return played; },
      get working() { return Boolean(context); }
    };
  };

  if (typeof module !== 'undefined') module.exports = WH;
})(typeof globalThis !== 'undefined' ? globalThis : this);
