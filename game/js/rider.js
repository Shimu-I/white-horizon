// The snowboarder: how it moves (animator) and what it looks like (shapes).
// No WebGL here, so it can be tested without a screen.
//
// Rider's own coordinates, in metres:
//   -Z = nose of the board (direction of travel), +Y = up,
//   +X = the side the rider faces (toe edge), -X = heel edge.
(function (root) {
  const WH = root.WH || (root.WH = {});

  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const mix = (a, b, t) => a + (b - a) * t;

  // ---------- small vector helpers ----------
  const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const mul = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cross = (a, b) => [
    a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const length = (a) => Math.hypot(a[0], a[1], a[2]);
  const unit = (a) => mul(a, 1 / (length(a) || 1));
  const lerp = (a, b, t) => add(a, mul(sub(b, a), t));

  // ---------- animator ----------
  // Turns the game state and the pressed keys into smooth movement values.
  WH.createAnimator = function (config) {
    const c = config || WH.CONFIG;
    let pose;
    function reset() {
      pose = {
        lean: 0,       // -1 heel edge (left turn) ... +1 toe edge (right turn)
        crouch: 0.3,   // 0 tall ... 1 deep tuck
        brake: 0,      // 0 riding ... 1 board across the slope
        fall: 0,       // 0 standing ... 1 lying on the snow
        cheer: 0,      // 0 ... 1 arms up after finishing
        time: 0,
        speed: 0
      };
    }
    reset();

    function update(state, action, dt) {
      if (!(dt > 0)) return pose;        // paused
      const a = action || {};
      const riding = state.status === 'riding';
      const down = state.status === 'crashed' || state.downTimer > 0;
      const moving = riding && !down;
      const braking = moving && Boolean(a.brake);
      const steer = moving ? clamp(a.steer || 0, -1, 1) : 0;
      const speed = clamp((state.speed - c.minSpeed) / 22, 0, 1);

      const approach = (key, target, rate) => {
        pose[key] += (target - pose[key]) * (1 - Math.exp(-rate * dt));
      };
      approach('lean', braking ? -0.75 : steer * mix(0.6, 1, speed), 7);
      approach('brake', braking ? 1 : (state.status === 'finished' ? 0.8 : 0), 6);
      let crouch = 0.3;
      if (moving && a.tuck && !a.brake) crouch = 1;
      else if (braking) crouch = 0.6;
      else if (steer !== 0) crouch = 0.5;
      else if (state.status === 'finished') crouch = 0.05;
      approach('crouch', crouch, 6);
      approach('fall', down ? 1 : 0, down ? 9 : 5);
      approach('cheer', state.status === 'finished' ? 1 : 0, 4);
      pose.time += dt;
      pose.speed = moving ? speed : 0;
      return pose;
    }

    return { update, reset, get pose() { return pose; } };
  };

  // ---------- skeleton ----------
  // Finds the middle joint (knee or elbow) so both limb parts keep their length.
  function bendJoint(start, end, first, second, towards) {
    let delta = sub(end, start);
    let distance = length(delta);
    const direction = unit(delta);
    distance = clamp(distance, Math.abs(first - second) + 0.001, first + second - 0.001);
    const along = (first * first - second * second + distance * distance) / (2 * distance);
    const out = Math.sqrt(Math.max(0, first * first - along * along));
    const side = unit(sub(towards, mul(direction, dot(towards, direction))));
    const joint = add(add(start, mul(direction, along)), mul(side, out));
    return { joint, end: add(start, mul(direction, distance)) };
  }

  WH.riderSkeleton = function (pose) {
    const { lean, crouch, brake, cheer, time, speed } = pose;
    const toe = Math.max(lean, 0);
    const heel = Math.max(-lean, 0);
    const bounce = Math.sin(time * 11) * 0.012 * speed + Math.sin(time * 2.2) * 0.008;

    const hipHeight = 0.98 - 0.36 * crouch - 0.06 * heel + bounce;
    const hipX = -0.07 - 0.13 * heel + 0.08 * toe - 0.04 * crouch;
    const pelvis = [hipX, hipHeight, 0];

    const bend = clamp(0.2 + 0.65 * crouch + 0.2 * heel - 0.08 * toe - 0.15 * cheer, 0, 1.15);
    const spine = unit([Math.sin(bend), Math.cos(bend), -0.12 * crouch + 0.03 * Math.sin(time * 3) * speed]);
    const chest = add(pelvis, mul(spine, 0.46));

    // Shoulders turn towards the downhill direction; when braking they square up.
    const twist = mix(0.62, 0.1, brake);
    const facing = [Math.cos(twist), 0, -Math.sin(twist)];
    const across = [-Math.sin(twist), 0, -Math.cos(twist)];   // towards the front shoulder

    const neck = add(chest, mul(spine, 0.15));
    const head = add(neck, [0.02 + 0.03 * crouch, 0.17, -0.02]);
    const look = unit(lerp([0.3, -0.05, -1], [1, -0.05, 0], brake));

    const joints = { pelvis, chest, neck, head, look, facing, across, spine, arms: [], legs: [] };

    for (const front of [true, false]) {
      const s = front ? 1 : -1;
      const ankle = [0, 0.17, -0.34 * s];
      const hip = add(pelvis, [0, -0.02, -0.12 * s]);
      const leg = bendJoint(hip, ankle, 0.46, 0.46, [1, 0.1, -0.2 * s]);
      joints.legs.push({ hip, knee: leg.joint, ankle: leg.end });

      const shoulder = add(add(chest, mul(across, 0.23 * s)), mul(spine, 0.03));
      // Balance position: arms out along the board.
      const spread = 0.4 + 0.08 * brake + 0.06 * Math.abs(lean);
      let hand = add(shoulder, add(mul(across, spread * s),
        add(mul(facing, (front ? 0.17 : -0.16 * (1 - brake)) + 0.12 * heel), [0, -0.27 + 0.1 * brake +
          (front ? 0.08 * heel : 0.08 * toe) + 0.025 * Math.sin(time * 5 + s) * speed, 0])));
      // Tuck position: hands together in front of the knees.
      const tuck = clamp((crouch - 0.6) / 0.4, 0, 1);
      hand = lerp(hand, add(chest, [0.34, -0.2, -0.16 - 0.07 * s]), tuck);
      // Celebration: hands in the air.
      const wave = Math.sin(time * 8) * 0.07;
      hand = lerp(hand, add(shoulder, add(mul(across, 0.22 * s), [0.05, 0.5 + wave * s, 0])), cheer);
      const arm = bendJoint(shoulder, hand, 0.31, 0.3, [-0.35, -1, 0.25 * s]);
      joints.arms.push({ shoulder, elbow: arm.joint, hand: arm.end });
    }
    return joints;
  };

  // ---------- shapes (smooth shading: position, normal, colour per corner) ----------
  function vertex(list, p, n, color) {
    list.push(p[0], p[1], p[2], n[0], n[1], n[2], color[0], color[1], color[2]);
  }

  // A rounded blob. axes = three directions with their half sizes already applied.
  function blob(list, center, ax, ay, az, color, sides = 12, rings = 8, from = 0) {
    const at = (ring, side) => {
      const v = from + (1 - from) * (ring / rings);
      const phi = (v - 0.5) * Math.PI;
      const theta = (side / sides) * Math.PI * 2;
      const u = [Math.cos(phi) * Math.cos(theta), Math.sin(phi), Math.cos(phi) * Math.sin(theta)];
      const p = add(center, add(mul(ax, u[0]), add(mul(ay, u[1]), mul(az, u[2]))));
      const n = unit(add(mul(ax, u[0] / dot(ax, ax)),
        add(mul(ay, u[1] / dot(ay, ay)), mul(az, u[2] / dot(az, az)))));
      return [p, n];
    };
    for (let r = 0; r < rings; r++) {
      for (let s = 0; s < sides; s++) {
        const a = at(r, s);
        const b = at(r, s + 1);
        const d = at(r + 1, s);
        const e = at(r + 1, s + 1);
        for (const [p, n] of [a, d, b, b, d, e]) vertex(list, p, n, color);
      }
    }
  }

  const ball = (list, center, r, color) =>
    blob(list, center, [r, 0, 0], [0, r, 0], [0, 0, r], color, 10, 7);

  // A rounded limb from a to b, with a different thickness at each end.
  function limb(list, a, b, ra, rb, color, sides = 10) {
    const axis = unit(sub(b, a));
    const helper = Math.abs(axis[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0];
    const u = unit(cross(axis, helper));
    const v = cross(axis, u);
    for (let i = 0; i < sides; i++) {
      const corners = [i, i + 1].map((k) => {
        const t = (k / sides) * Math.PI * 2;
        const n = add(mul(u, Math.cos(t)), mul(v, Math.sin(t)));
        return { n, low: add(a, mul(n, ra)), high: add(b, mul(n, rb)) };
      });
      const [p, q] = corners;
      vertex(list, p.low, p.n, color); vertex(list, q.low, q.n, color); vertex(list, p.high, p.n, color);
      vertex(list, p.high, p.n, color); vertex(list, q.low, q.n, color); vertex(list, q.high, q.n, color);
    }
    ball(list, a, ra, color);
    ball(list, b, rb, color);
  }

  // A snowboard with a narrow waist, round ends and lifted nose and tail.
  function board(list) {
    const half = 0.9;
    const steps = 30;
    const section = (i) => {
      const z = -half + (2 * half * i) / steps;
      const edge = Math.abs(z) / half;
      const round = edge > 0.78 ? Math.sqrt(Math.max(0, 1 - ((edge - 0.78) / 0.22) ** 2)) : 1;
      const width = (0.15 + 0.04 * Math.min(1, edge / 0.78) ** 2) * Math.max(round, 0.12);
      const lift = edge > 0.72 ? ((edge - 0.72) / 0.28) ** 2 * (z < 0 ? 0.15 : 0.12) : 0;
      return { z, width, y: 0.05 + lift };
    };
    const face = (a, b, c, d, color) => {
      const n = unit(cross(sub(b, a), sub(c, a)));
      for (const p of [a, b, c, a, c, d]) vertex(list, p, n, color);
    };
    const yellow = [1.0, 0.76, 0.07];
    const teal = [0.05, 0.62, 0.66];
    const dark = [0.08, 0.09, 0.14];
    for (let i = 0; i < steps; i++) {
      const a = section(i);
      const b = section(i + 1);
      const mid = (i + 0.5) / steps;
      const stripe = Math.abs(mid - 0.2) < 0.05 || Math.abs(mid - 0.8) < 0.05;
      const top = (s, x) => [x, s.y, s.z];
      const low = (s, x) => [x, s.y - 0.035, s.z];
      face(top(a, -a.width), top(b, -b.width), top(b, b.width), top(a, a.width),
        stripe ? teal : yellow);
      face(low(a, a.width), low(b, b.width), low(b, -b.width), low(a, -a.width), dark);
      face(top(a, a.width), top(b, b.width), low(b, b.width), low(a, a.width), dark);
      face(low(a, -a.width), low(b, -b.width), top(b, -b.width), top(a, -a.width), dark);
    }
  }

  const COLORS = {
    jacket: [0.92, 0.22, 0.14], jacketDark: [0.62, 0.10, 0.10], trim: [0.97, 0.97, 0.95],
    pants: [0.13, 0.19, 0.33], boot: [0.09, 0.09, 0.12], binding: [0.22, 0.24, 0.30],
    glove: [0.12, 0.12, 0.16], skin: [0.96, 0.76, 0.60], helmet: [0.10, 0.13, 0.22],
    lens: [1.0, 0.55, 0.05], scarf: [0.05, 0.66, 0.70], pack: [0.16, 0.18, 0.24]
  };

  WH.buildRider = function (pose) {
    const list = [];
    const k = WH.riderSkeleton(pose);
    const C = COLORS;
    board(list);

    k.legs.forEach((leg) => {
      const a = leg.ankle;
      // binding, boot and high back
      blob(list, [0, 0.075, a[2]], [0.16, 0, 0], [0, 0.035, 0], [0, 0, 0.1], C.binding);
      blob(list, [0.035, 0.13, a[2]], [0.17, 0, 0], [0, 0.085, 0], [0, 0, 0.095], C.boot);
      limb(list, [-0.03, 0.14, a[2]], [-0.07, 0.3, a[2]], 0.055, 0.045, C.binding, 8);
      // baggy snow trousers
      limb(list, leg.hip, leg.knee, 0.13, 0.1, C.pants);
      limb(list, leg.knee, lerp(leg.knee, a, 0.88), 0.1, 0.092, C.pants);
      limb(list, lerp(leg.knee, a, 0.72), a, 0.075, 0.075, C.boot, 8);
    });

    // hips, jacket body and hem
    blob(list, k.pelvis, mul(k.facing, 0.15), [0, 0.13, 0], mul(k.across, 0.19), C.pants);
    const waist = add(k.pelvis, mul(k.spine, 0.1));
    limb(list, waist, k.chest, 0.165, 0.2, C.jacket, 14);
    blob(list, waist, mul(k.facing, 0.19), mul(k.spine, 0.055), mul(k.across, 0.2), C.jacketDark);
    const yoke = add(k.chest, mul(k.spine, 0.02));
    blob(list, yoke, mul(k.facing, 0.19), mul(k.spine, 0.14), mul(k.across, 0.3), C.jacket);
    blob(list, add(k.chest, mul(k.spine, -0.09)),
      mul(k.facing, 0.208), mul(k.spine, 0.028), mul(k.across, 0.215), C.trim);
    // zip and backpack
    limb(list, add(waist, mul(k.facing, 0.165)), add(k.chest, mul(k.facing, 0.2)),
      0.012, 0.012, C.trim, 6);
    blob(list, add(lerp(k.pelvis, k.chest, 0.78), mul(k.facing, -0.2)),
      mul(k.facing, 0.1), mul(k.spine, 0.2), mul(k.across, 0.15), C.pack);

    k.arms.forEach((arm) => {
      limb(list, arm.shoulder, arm.elbow, 0.1, 0.075, C.jacket);
      limb(list, arm.elbow, lerp(arm.elbow, arm.hand, 0.9), 0.078, 0.062, C.jacket);
      limb(list, lerp(arm.elbow, arm.hand, 0.72), lerp(arm.elbow, arm.hand, 0.8),
        0.074, 0.072, C.trim, 8);
      ball(list, arm.hand, 0.075, C.glove);
    });

    // neck, scarf with a flapping end, head, helmet and goggles
    limb(list, k.neck, k.head, 0.065, 0.06, C.skin, 8);
    blob(list, add(k.neck, [0, 0.015, 0]), [0.12, 0, 0], [0, 0.05, 0], [0, 0, 0.12], C.scarf);
    const flap = Math.sin(pose.time * 14) * 0.06 * (0.3 + pose.speed);
    const tail = add(k.neck, [-0.1, 0, 0.07]);
    const tailEnd = add(tail, [-0.08 + flap, -0.12 + 0.14 * pose.speed, 0.16 + 0.2 * pose.speed]);
    limb(list, tail, tailEnd, 0.045, 0.025, C.scarf, 8);

    const ahead = k.look;
    const sideways = unit(cross(ahead, [0, 1, 0]));
    ball(list, k.head, 0.135, C.skin);
    blob(list, add(k.head, add([0, 0.025, 0], mul(ahead, -0.012))),
      mul(ahead, 0.16), [0, 0.155, 0], mul(sideways, 0.16), C.helmet, 14, 8, 0.48);
    blob(list, add(k.head, add([0, -0.02, 0], mul(ahead, -0.045))),
      mul(ahead, 0.125), [0, 0.12, 0], mul(sideways, 0.15), C.helmet);
    blob(list, add(k.head, add([0, 0.02, 0], mul(ahead, 0.115))),
      mul(ahead, 0.045), [0, 0.048, 0], mul(sideways, 0.115), C.lens);
    for (const s of [-1, 1]) {
      ball(list, add(k.head, add(mul(sideways, 0.148 * s), [0, -0.01, 0])), 0.04, C.jacketDark);
    }
    ball(list, add(k.head, [0, 0.19, 0]), 0.028, C.trim);
    return list;
  };

  if (typeof module !== 'undefined') module.exports = WH;
})(typeof globalThis !== 'undefined' ? globalThis : this);
