// Swipe controls for touch screens. No drawing and no page code here, so it can
// be tested without a screen. Positions are in CSS pixels, times in seconds.
//
//   slide left or right   steer; the further you slide, the sharper the turn
//   tap                   jump (a second finger touching also jumps)
//   slide up / down       tuck / brake
//   in the air            flick up or down to flip, slide sideways to spin;
//                         holding still does neither
(function (root) {
  const WH = root.WH || (root.WH = {});

  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

  WH.SWIPE = Object.freeze({
    dead: 8,        // sliding less than this means "straight"
    reach: 85,      // sliding this far turns as sharply as possible
    drag: 105,      // further than this, the starting point follows the finger
    upDown: 55,     // sliding this far up or down tucks or brakes
    spin: 60,       // in the air: sliding this far spins at full speed
    flip: 38,       // in the air: sliding this far up or down starts a flip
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
    let flick = 0;            // a flip asked for since the last step: 1 front, -1 back

    function down(id, x, y, time) {
      if (finger) {           // any other finger: jump at once
        jump = true;
        return;
      }
      finger = { id, x, y, startX: x, startY: y, atX: x, atY: y, airX: x, airY: y, time, moved: 0,
        flicked: false };
    }

    function move(id, x, y) {
      if (!finger || finger.id !== id) return;
      finger.atX = x;
      finger.atY = y;
      finger.moved = Math.max(finger.moved, Math.hypot(x - finger.startX, y - finger.startY));
      // drag the starting point along, so turning back never needs a long slide
      finger.x = clamp(finger.x, x - S.drag, x + S.drag);
      finger.y = clamp(finger.y, y - S.drag, y + S.drag);
      if (airborne) {         // remember a quick flick, even if the finger leaves at once
        const rise = finger.airY - y;
        const upright = Math.abs(rise) > Math.abs(x - finger.airX);
        if (Math.abs(rise) >= S.flip && upright && !finger.flicked) {
          finger.flicked = true;
          flick = Math.sign(rise);
        } else if (Math.abs(rise) < S.flip / 2) {
          finger.flicked = false;
        }
      }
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
      flick = 0;
    }

    // The action for one step of the game. Call it for every step.
    function action(state, config) {
      const out = { steer: 0, lean: 0, tuck: flick > 0, brake: flick < 0, jump };
      jump = false;
      flick = 0;
      const flying = Boolean(state.airborne);
      if (finger && flying !== airborne) {
        if (flying) {         // spins and flips are measured from the take-off
          finger.airX = finger.atX;
          finger.airY = finger.atY;
          finger.flicked = false;
        } else {              // after landing keep the current direction, without tucking
          finger.y = finger.atY;
          const turned = clamp(state.heading / config.maxHeading, -1, 1);
          const offset = turned ? Math.sign(turned) * (S.dead + Math.abs(turned) * (S.reach - S.dead)) : 0;
          finger.x = finger.atX - offset;
        }
      }
      airborne = flying;
      if (!finger) return out;
      if (flying) {
        const across = finger.atX - finger.airX;
        const rise = finger.airY - finger.atY;
        const upright = Math.abs(rise) > Math.abs(across);    // sideways slides never flip
        out.tuck = out.tuck || (upright && rise >= S.flip);
        out.brake = out.brake || (upright && rise <= -S.flip);
        // a mostly upward or downward slide is a flip and does not spin
        if (Math.abs(across) > Math.abs(rise) * 0.6) out.steer = share(across, S.spin);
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
