// Snow spray and the track left behind the board. Visual only: no effect on the rules.
(function (root) {
  const WH = root.WH || (root.WH = {});
  if (typeof require !== 'undefined') require('./random.js');

  WH.createEffects = function (config) {
    const c = config || WH.CONFIG;
    const drop = Math.tan(c.slope);
    const random = WH.createRandom(99);
    const spray = [];   // flying snow
    const track = [];   // points of the groove in the snow
    let owed = 0;

    function reset() { spray.length = 0; track.length = 0; owed = 0; }

    function update(state, pose, dt) {
      if (dt <= 0) return;
      const moving = state.status === 'riding' && state.downTimer <= 0;
      const forwardX = Math.sin(state.heading);
      const forwardD = Math.cos(state.heading);

      const last = track[track.length - 1];
      if (moving && (!last || Math.hypot(state.x - last.x, state.d - last.d) > 0.5)) {
        track.push({ x: state.x, d: state.d,
          width: 0.12 + 0.18 * Math.abs(pose.lean) + 0.7 * pose.brake });
        if (track.length > 60) track.shift();
      }

      const strength = moving ? Math.max(0, Math.abs(pose.lean) - 0.15) + pose.brake : 0;
      owed += strength * (30 + state.speed * 9) * dt;
      // Snow flies away from the edge that is digging in.
      const away = pose.lean > 0 ? -1 : 1;
      while (owed >= 1 && spray.length < 260) {
        owed -= 1;
        const along = (random() - 0.5) * 1.3;
        const push = away * (1.2 + random() * 3);
        const flake = {
          x: state.x + forwardX * along + away * 0.2,
          d: state.d + forwardD * along - 0.3,
          y: 0.05,
          vx: push * forwardD + forwardX * state.speed * 0.45,
          vd: -push * forwardX + forwardD * state.speed * (0.4 + random() * 0.3),
          vy: 1 + random() * 2.6,
          life: 0.3 + random() * 0.4,
          size: 0.025 + random() * 0.055
        };
        if (pose.brake > 0.5) {   // board across the slope: snow is pushed downhill
          flake.x = state.x + along * 1.2;
          flake.d = state.d + 0.35;
          flake.vx = (random() - 0.5) * 3;
          flake.vd = state.speed * 0.6 + 1.5 + random() * 3;
        }
        spray.push(flake);
      }
      owed = Math.min(owed, 5);

      for (let i = spray.length - 1; i >= 0; i--) {
        const p = spray[i];
        p.life -= dt;
        p.vy -= 9.81 * dt;
        p.x += p.vx * dt;
        p.d += p.vd * dt;
        p.y += p.vy * dt;
        if (p.life <= 0 || p.y < 0) spray.splice(i, 1);
      }
    }

    // World coordinates: X = across, Y = up, Z = -distance.
    function build(state) {
      const list = [];
      const point = (x, d, up) => [x, -d * drop + up, -d];
      const push = (p, n, color) => list.push(...p, ...n, ...color);

      const points = track.concat([{ x: state.x, d: state.d,
        width: track.length ? track[track.length - 1].width : 0.12 }]);
      for (let i = 1; i < points.length; i++) {
        const a = points[i - 1];
        const b = points[i];
        const span = Math.hypot(b.x - a.x, b.d - a.d);
        if (span < 0.001 || span > 2) continue;
        const sx = (b.d - a.d) / span / 2;
        const sd = -(b.x - a.x) / span / 2;
        const color = [0.77, 0.85, 0.97];
        const corners = [
          point(a.x - sx * a.width, a.d - sd * a.width, 0.012),
          point(a.x + sx * a.width, a.d + sd * a.width, 0.012),
          point(b.x + sx * b.width, b.d + sd * b.width, 0.012),
          point(b.x - sx * b.width, b.d - sd * b.width, 0.012)];
        for (const j of [0, 1, 2, 0, 2, 3]) push(corners[j], [0, 1, 0.27], color);
      }

      for (const p of spray) {
        const r = p.size * Math.min(1, p.life * 4);
        // two tones, so the flakes stay visible against white snow
        const tone = p.size > 0.05 ? [0.68, 0.79, 0.97] : [0.90, 0.95, 1.0];
        const o = point(p.x, p.d, p.y);
        const tips = [[r, 0, 0], [0, 0, r], [-r, 0, 0], [0, 0, -r]];
        for (let i = 0; i < 4; i++) {
          for (const up of [r, -r]) {
            for (const t of [tips[i], tips[(i + 1) % 4], [0, up, 0]]) {
              push([o[0] + t[0], o[1] + t[1], o[2] + t[2]], [-0.3, 0.9, 0.4], tone);
            }
          }
        }
      }
      return list;
    }

    return { update, build, reset, spray, track };
  };

  if (typeof module !== 'undefined') module.exports = WH;
})(typeof globalThis !== 'undefined' ? globalThis : this);
