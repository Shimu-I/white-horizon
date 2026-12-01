// Flying powder snow, the groove carved by the board, and falling snow.
// Visual only: nothing here changes the rules.
//
// Particles are lists of [x, y, z, size, opacity, seed]; the groove is a list of
// triangles [x, y, z, red, green, blue, opacity]. Z = -distance down the mountain.
(function (root) {
  const WH = root.WH || (root.WH = {});
  if (typeof require !== 'undefined') require('./random.js');

  const LIMIT = 1400;       // most particles from one rider
  const TRACK = 150;        // groove points that are kept

  WH.createEffects = function (config) {
    const c = config || WH.CONFIG;
    const drop = Math.tan(c.slope);
    const random = WH.createRandom(99);
    const spray = [];
    const track = [];
    let owed = 0;
    let wasAirborne = false;
    let wasDown = false;

    function reset() {
      spray.length = 0;
      track.length = 0;
      owed = 0;
      wasAirborne = false;
      wasDown = false;
    }

    // Two kinds: "grain" = small heavy snow, "puff" = soft cloud of powder.
    function add(puff, x, d, y, vx, vd, vy) {
      if (spray.length >= LIMIT) spray.shift();
      const life = puff ? 0.5 + random() * 0.6 : 0.35 + random() * 0.45;
      spray.push({
        puff, x, d, y, vx, vd, vy, life, total: life, seed: random(),
        size: puff ? 0.22 + random() * 0.32 : 0.04 + random() * random() * 0.13
      });
    }

    // carry: how much of the rider's speed the snow takes with it
    function burst(state, count, spread, carry = 0.4) {
      for (let i = 0; i < count * api.amount; i++) {
        const angle = random() * Math.PI * 2;
        const power = random() * spread;
        add(i % 3 === 0, state.x + Math.cos(angle) * 0.3, state.d + Math.sin(angle) * 0.3, 0.1,
          Math.cos(angle) * power, Math.sin(angle) * power + state.speed * carry,
          0.5 + random() * 2.5);
      }
    }

    function update(state, pose, dt) {
      if (!(dt > 0)) return;
      const down = state.downTimer > 0 || state.status === 'crashed';
      const moving = state.status === 'riding' && !down;
      const grounded = moving && !state.airborne;
      const forwardX = Math.sin(state.heading);
      const forwardD = Math.cos(state.heading);

      if (wasAirborne && grounded) {                         // landing: more air, more snow
        const strength = state.landing ? state.landing.strength : 0.5;
        burst(state, 60 + 320 * strength * strength, 3.5 + 4 * strength, 0.8);
      }
      if (down && !wasDown) burst(state, 130, 4.5);          // falling
      wasAirborne = Boolean(state.airborne);
      wasDown = down;

      const last = track[track.length - 1];
      if (grounded) {
        if (!last || last.gap || Math.hypot(state.x - last.x, state.d - last.d) > 0.45) {
          track.push({ x: state.x, d: state.d,
            width: 0.2 + 0.22 * Math.abs(pose.lean) + 0.85 * pose.brake });
        }
      } else if (last && !last.gap) {
        track.push({ x: state.x, d: state.d, width: 0, gap: true });  // no groove in the air
      }
      while (track.length > TRACK) track.shift();

      // How hard the edge digs in decides how much snow flies.
      const edge = grounded ? Math.max(0, Math.abs(pose.lean) - 0.12) + pose.brake * 1.3 : 0;
      const fast = Math.min(1, state.speed / 25);
      owed += (grounded ? 22 * fast + edge * (110 + state.speed * 24) : 0) * api.amount * dt;
      const away = pose.lean > 0 ? -1 : 1;      // snow leaves from the digging edge
      while (owed >= 1) {
        owed -= 1;
        const puff = random() < 0.28;
        const along = (random() - 0.5) * 1.3;
        const carve = edge > 0.05;
        const push = carve ? away * (0.8 + random() * 3.6) : (random() - 0.5) * 1.2;
        const x = state.x + forwardX * along + (carve ? away * 0.18 : 0);
        const d = state.d + forwardD * along - (carve ? 0.3 : 0.9);
        if (pose.brake > 0.5) {   // board across the slope: snow is pushed downhill
          add(puff, state.x + along * 1.3, state.d + 0.3, 0.06, (random() - 0.5) * 3,
            state.speed * 0.6 + 1 + random() * 3.5, 0.6 + random() * 2.4);
        } else {
          add(puff, x, d, 0.06,
            push * forwardD + forwardX * state.speed * 0.5,
            -push * forwardX + forwardD * state.speed * (0.45 + random() * 0.35),
            (carve ? 0.8 : 0.3) + random() * (carve ? 2.8 : 0.9));
        }
      }

      for (let i = spray.length - 1; i >= 0; i--) {
        const p = spray[i];
        p.life -= dt;
        const air = Math.exp(-(p.puff ? 3.2 : 0.8) * dt);   // powder is slowed by the air
        p.vx *= air;
        p.vd *= air;
        p.vy = p.vy * air - (p.puff ? 1.4 : 9.81) * dt;
        p.x += p.vx * dt;
        p.d += p.vd * dt;
        p.y += p.vy * dt;
        if (p.puff) p.size += 1.1 * dt;
        if (p.y < 0.02) { p.y = 0.02; p.vy = 0; }
        if (p.life <= 0) spray.splice(i, 1);
      }
    }

    function particles(list) {
      const out = list || [];
      for (const p of spray) {
        const age = p.life / p.total;       // 1 = new, 0 = gone
        const opacity = p.puff ? 0.5 * age : Math.min(0.95, age * 1.8);
        out.push(p.x, -p.d * drop + p.y, -p.d, p.size, opacity, p.seed);
      }
      return out;
    }

    // The groove: a shaded trough with soft edges and a bright ridge on one side.
    const SECTION = [          // [position across, colour, opacity]
      [-0.75, [0.70, 0.80, 0.96], 0.0],
      [-0.45, [0.60, 0.72, 0.93], 0.62],
      [0.05, [0.72, 0.82, 0.97], 0.45],
      [0.48, [1.0, 1.0, 1.0], 0.85],
      [0.80, [1.0, 1.0, 1.0], 0.0]
    ];

    function groove(state, list) {
      const out = list || [];
      const points = track.slice();
      if (state.status === 'riding' && !state.airborne && state.downTimer <= 0 && points.length) {
        points.push({ x: state.x, d: state.d, width: points[points.length - 1].width });
      }
      let before = null;
      for (let i = 0; i < points.length; i++) {
        const p = points[i];
        if (p.gap) { before = null; continue; }
        const a = points[i - 1] && !points[i - 1].gap ? points[i - 1] : p;
        const b = points[i + 1] && !points[i + 1].gap ? points[i + 1] : p;
        const span = Math.hypot(b.x - a.x, b.d - a.d) || 1;
        const sx = (b.d - a.d) / span;
        const sd = -(b.x - a.x) / span;
        const fade = Math.min(1, i / 40);   // the oldest part disappears softly
        const row = SECTION.map(([across, color, opacity]) => {
          const x = p.x + sx * across * p.width;
          const d = p.d + sd * across * p.width;
          return [x, -d * drop + 0.015, -d, color[0], color[1], color[2], opacity * fade];
        });
        if (before) {
          for (let k = 0; k + 1 < row.length; k++) {
            out.push(...before[k], ...before[k + 1], ...row[k + 1],
              ...before[k], ...row[k + 1], ...row[k]);
          }
        }
        before = row;
      }
      return out;
    }

    // amount: how much snow flies (1 = all of it; less on slow devices)
    const api = { amount: 1, update, particles, groove, reset, spray, track };
    return api;
  };

  // How the camera reacts: it pulls back while the rider is in the air and
  // shakes when a landing hits.
  WH.CAMERA_BACK = 7.6;
  WH.createCameraFeel = function () {
    let back;
    let shake;
    let seen;
    let time;
    function reset() {
      back = WH.CAMERA_BACK;
      shake = 0;
      seen = 0;
      time = 0;
    }
    function update(state, dt) {
      if (dt > 0) {
        const landing = state.landing;
        if (landing && landing.id !== seen) {
          seen = landing.id;
          shake = landing.quality === 'crash' ? 1 : 0.15 + 0.85 * landing.strength ** 2;
        }
        const high = state.airborne ? Math.min(1, state.y / 2) : 0;
        back += (WH.CAMERA_BACK + 2.4 * high - back) * (1 - Math.exp(-4 * dt));
        shake *= Math.exp(-6 * dt);
        time += dt;
      }
      return { back, x: Math.cos(time * 47) * 0.07 * shake, y: Math.sin(time * 61) * 0.24 * shake };
    }
    reset();
    return { update, reset };
  };

  // The rules move in fixed steps, but screens refresh at their own pace. Drawing a
  // point between the last two steps keeps movement even, also in slow motion.
  // Big jumps (a restart, a landing that resets a turn) are not blended.
  WH.blend = function (before, state, share) {
    const shown = Object.assign({}, state);
    if (before) {
      for (const [key, limit] of [['d', 2], ['x', 2], ['y', 1], ['heading', 1],
        ['spin', 1], ['flip', 1]]) {
        const change = state[key] - before[key];
        if (Math.abs(change) < limit) shown[key] = before[key] + change * share;
      }
    }
    return shown;
  };

  // What the little air display says: how it would go if the rider landed now.
  WH.airStatus = function (state, config) {
    if (!state.airborne || state.status !== 'riding') return null;
    const turned = Math.abs(state.spin) > 0.3 || Math.abs(state.flip) > 0.3 ||
      state.flipTarget !== 0;
    if (!turned) return { tone: 'hint' };
    const { spinOff, flipOff } = WH.landingCheck(state);
    if (Math.abs(state.flipTarget - state.flip) > config.landingTolerance ||
        flipOff > config.landingTolerance) return { tone: 'wait', text: 'Flipping\u2026' };
    if (spinOff > config.landingTolerance) return { tone: 'wait', text: 'Board sideways' };
    return { tone: 'ready', text: 'Ready to land' };
  };

  // Snow falling around the rider. "time" in seconds; the same inputs give the same picture.
  WH.createSnowfall = function (count) {
    const random = WH.createRandom(321);
    const flakes = Array.from({ length: count }, () => ({
      x: random() * 44, d: random() * 48, y: random() * 14,
      fall: 0.7 + random() * 1.0, sway: random() * 6.28, size: 0.025 + random() * 0.05
    }));
    const wrap = (v, length) => ((v % length) + length) % length;

    return function (state, time, config, list) {
      const out = list || [];
      const drop = Math.tan(config.slope);
      for (const f of flakes) {
        const x = state.x - 22 + wrap(f.x + Math.sin(time * 0.8 + f.sway) * 0.8 - state.x, 44);
        const d = state.d - 6 + wrap(f.d - state.d, 48);
        const y = wrap(f.y - time * f.fall, 14);
        out.push(x, -d * drop + y, -d, f.size, 0.85, f.sway / 6.28);
      }
      return out;
    };
  };

  if (typeof module !== 'undefined') module.exports = WH;
})(typeof globalThis !== 'undefined' ? globalThis : this);
