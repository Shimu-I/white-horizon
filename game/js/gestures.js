// Swipe controls for touch screens. No drawing and no page code here, so it can
// be tested without a screen. Positions are in CSS pixels, times in seconds.
//
//   slide left or right   steer; the further you slide, the sharper the turn
//   tap                   jump (a second finger touching also jumps)
//   slide up / down       tuck / brake
//   in the air            sliding spins the board; holding still does not
(function (root) {
  const WH = root.WH || (root.WH = {});

  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

  WH.SWIPE = Object.freeze({
    dead: 8,        // sliding less than this means "straight"
    reach: 85,      // sliding this far turns as sharply as possible
    drag: 105,      // further than this, the starting point follows the finger
    upDown: 55,     // sliding this far up or down tucks or brakes
    spin: 60,       // in the air: sliding this far spins at full speed
    tapTime: 0.28,  // a tap is shorter than this ...
    tapMove: 14     // ... and moves less than this
  });
  const S = WH.SWIPE;

  // How far past the dead zone, from -1 to 1.
  const share = (distance, full) => Math.sign(distance) *
    clamp((Math.abs(distance) - S.dead) / (full - S.dead), 0, 1);

  WH.createGestures = function () {
    let finger = null;        // the finger that steers
    let jump = false;
    let airborne = false;

    function down(id, x, y, time) {
      if (finger) {           // any other finger: jump at once
        jump = true;
        return;
      }
      finger = { id, x, y, startX: x, startY: y, atX: x, atY: y, airX: x, time, moved: 0 };
    }

    function move(id, x, y) {
      if (!finger || finger.id !== id) return;
      finger.atX = x;
      finger.atY = y;
      finger.moved = Math.max(finger.moved, Math.hypot(x - finger.startX, y - finger.startY));
      // drag the starting point along, so turning back never needs a long slide
      finger.x = clamp(finger.x, x - S.drag, x + S.drag);
      finger.y = clamp(finger.y, y - S.drag, y + S.drag);
    }

    function up(id, time, cancelled) {
      if (!finger || finger.id !== id) return;
      if (!cancelled && time - finger.time <= S.tapTime && finger.moved <= S.tapMove) jump = true;
      finger = null;
    }

    function reset() {
      finger = null;
      jump = false;
      airborne = false;
    }

    // The action for one step of the game. Call it for every step.
    function action(state, config) {
      const out = { steer: 0, lean: 0, tuck: false, brake: false, jump };
      jump = false;
      const flying = Boolean(state.airborne);
      if (finger && flying !== airborne) {
        if (flying) finger.airX = finger.atX;       // spin is measured from the take-off
        else {                                      // after landing keep the current direction
          const turned = clamp(state.heading / config.maxHeading, -1, 1);
          const offset = turned ? Math.sign(turned) * (S.dead + Math.abs(turned) * (S.reach - S.dead)) : 0;
          finger.x = finger.atX - offset;
        }
      }
      airborne = flying;
      if (!finger) return out;
      if (flying) {
        out.steer = share(finger.atX - finger.airX, S.spin);
        return out;
      }
      const wanted = share(finger.atX - finger.x, S.reach);
      // turn towards the direction the finger asks for, then hold it
      const turn = clamp((wanted * config.maxHeading - state.heading) * 8, -1, 1);
      // exactly 0 would let the board straighten by itself while the finger is held
      out.steer = turn || 1e-9;
      out.lean = wanted;
      if (out.jump) out.steer = 0;      // the step that leaves the snow must not spin
      const lift = finger.atY - finger.y;
      out.tuck = lift < -S.upDown;
      out.brake = lift > S.upDown;
      return out;
    }

    return {
      down, move, up, reset, action,
      // where to draw the ring and the knob, or null
      get stick() {
        return finger ? { x: finger.x, y: finger.y, atX: finger.atX, atY: finger.atY } : null;
      }
    };
  };

  if (typeof module !== 'undefined') module.exports = WH;
})(typeof globalThis !== 'undefined' ? globalThis : this);
