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
    let landed = 0;      // the last landing that was shown
    function reset() {
      landed = 0;
      pose = {
        lean: 0,       // -1 heel edge (left turn) ... +1 toe edge (right turn)
        crouch: 0.3,   // 0 tall ... 1 deep tuck
        brake: 0,      // 0 riding ... 1 board across the slope
        fall: 0,       // 0 standing ... 1 lying on the snow
        cheer: 0,      // 0 ... 1 arms up after finishing
        air: 0,        // 0 ... 1 knees pulled up, hand reaching for the board
        turn: 0,       // spin of the board, radians
        pitch: 0,      // flip, radians (positive = forwards)
        impact: 0,     // 1 ... 0 knees taking a landing
        wobble: 0,     // 1 ... 0 fighting for balance after a sketchy landing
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
      const flying = moving && Boolean(state.airborne);
      // "lean" lets touch steering show how hard the player is turning.
      const wanted = a.lean !== undefined ? a.lean : a.steer || 0;
      const steer = moving && !flying ? clamp(wanted, -1, 1) : 0;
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
      if (flying) crouch = Math.abs((state.flipTarget || 0) - (state.flip || 0)) > 0.3 ? 1 : 0.85;

      const landing = state.landing;
      if (landing && landing.id !== landed) {
        landed = landing.id;
        if (landing.quality !== 'crash') {
          pose.impact = 0.35 + 0.65 * landing.strength;
          if (landing.quality === 'sketchy') pose.wobble = 1;
        }
      }
      if (!moving || flying) pose.impact = pose.wobble = 0;
      crouch = Math.max(crouch, Math.min(1, pose.impact * 1.25));
      approach('crouch', crouch, pose.impact > 0.25 ? 22 : 6);   // knees give way quickly
      pose.impact *= Math.exp(-4.5 * dt);
      pose.wobble *= Math.exp(-2.2 * dt);

      // In the air the picture turns with the rules. After landing, what is left of a
      // turn (a backwards or crooked landing) swings back to straight.
      if (flying) {
        pose.turn = state.spin || 0;
        pose.pitch = state.flip || 0;
      } else {
        for (const key of ['turn', 'pitch']) {
          const full = Math.PI * 2;
          pose[key] = (pose[key] - Math.round(pose[key] / full) * full) * Math.exp(-11 * dt);
        }
      }
      approach('air', flying ? 1 : 0, flying ? 9 : 14);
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
    const { lean, crouch, brake, cheer, time, speed, air = 0 } = pose;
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
      // In the air: the back hand grabs the toe edge, the front arm reaches out.
      const grab = front
        ? add(shoulder, add(mul(across, 0.45), [0.05, 0.22, 0]))
        : [0.2, 0.32, 0.02];
      hand = lerp(hand, grab, air);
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

  // How finely round shapes are cut: 1 = full, less for slow devices.
  let fine = 1;
  const parts = (n, least) => Math.max(least, Math.round(n * fine));

  // The body is rebuilt every frame, so it is written straight into a reused
  // block of numbers. Creating many small lists here was too slow for phones.
  const ROOM = 27 * 20000;                  // room for 20000 triangles
  const scratch = new Float32Array(ROOM);

  function put(out, x, y, z, nx, ny, nz, color) {
    const i = out.used;
    const data = out.data;
    data[i] = x; data[i + 1] = y; data[i + 2] = z;
    data[i + 3] = nx; data[i + 4] = ny; data[i + 5] = nz;
    data[i + 6] = color[0]; data[i + 7] = color[1]; data[i + 8] = color[2];
    out.used = i + 9;
  }

  // Directions on a ball, worked out once for each fineness.
  const balls = new Map();
  function directions(sides, rings, from) {
    const key = `${sides} ${rings} ${from}`;
    let table = balls.get(key);
    if (!table) {
      table = [];
      for (let r = 0; r <= rings; r++) {
        const phi = (from + (1 - from) * (r / rings) - 0.5) * Math.PI;
        for (let s = 0; s <= sides; s++) {
          const theta = (s / sides) * Math.PI * 2;
          table.push(Math.cos(phi) * Math.cos(theta), Math.sin(phi), Math.cos(phi) * Math.sin(theta));
        }
      }
      balls.set(key, table);
    }
    return table;
  }
  const grid = new Float32Array(6 * 600);   // the corners of one blob

  // A rounded blob. axes = three directions with their half sizes already applied.
  function blob(out, center, ax, ay, az, color, wantedSides = 12, wantedRings = 8, from = 0) {
    const sides = parts(wantedSides, 6);
    const rings = parts(wantedRings, 3);
    const table = directions(sides, rings, from);
    const a = 1 / dot(ax, ax);
    const b = 1 / dot(ay, ay);
    const c = 1 / dot(az, az);
    for (let k = 0; k < table.length / 3; k++) {
      const u = table[k * 3];
      const v = table[k * 3 + 1];
      const w = table[k * 3 + 2];
      const nx = ax[0] * u * a + ay[0] * v * b + az[0] * w * c;
      const ny = ax[1] * u * a + ay[1] * v * b + az[1] * w * c;
      const nz = ax[2] * u * a + ay[2] * v * b + az[2] * w * c;
      const size = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
      grid[k * 6] = center[0] + ax[0] * u + ay[0] * v + az[0] * w;
      grid[k * 6 + 1] = center[1] + ax[1] * u + ay[1] * v + az[1] * w;
      grid[k * 6 + 2] = center[2] + ax[2] * u + ay[2] * v + az[2] * w;
      grid[k * 6 + 3] = nx / size;
      grid[k * 6 + 4] = ny / size;
      grid[k * 6 + 5] = nz / size;
    }
    const corner = (k) => {
      const i = k * 6;
      put(out, grid[i], grid[i + 1], grid[i + 2], grid[i + 3], grid[i + 4], grid[i + 5], color);
    };
    const row = sides + 1;
    for (let r = 0; r < rings; r++) {
      for (let s = 0; s < sides; s++) {
        const low = r * row + s;
        const high = low + row;
        corner(low); corner(high); corner(low + 1);
        corner(low + 1); corner(high); corner(high + 1);
      }
    }
  }

  const ball = (out, center, r, color) =>
    blob(out, center, [r, 0, 0], [0, r, 0], [0, 0, r], color, 10, 7);

  // A rounded limb from a to b, with a different thickness at each end.
  function limb(out, a, b, ra, rb, color, wantedSides = 10) {
    const sides = parts(wantedSides, 5);
    const axis = unit(sub(b, a));
    const helper = Math.abs(axis[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0];
    const u = unit(cross(axis, helper));
    const v = cross(axis, u);
    const around = (k) => {
      const t = (k / sides) * Math.PI * 2;
      const cos = Math.cos(t);
      const sin = Math.sin(t);
      return [u[0] * cos + v[0] * sin, u[1] * cos + v[1] * sin, u[2] * cos + v[2] * sin];
    };
    const corner = (end, r, n) =>
      put(out, end[0] + n[0] * r, end[1] + n[1] * r, end[2] + n[2] * r, n[0], n[1], n[2], color);
    let p = around(0);
    for (let i = 1; i <= sides; i++) {
      const q = around(i);
      corner(a, ra, p); corner(a, ra, q); corner(b, rb, p);
      corner(b, rb, p); corner(a, ra, q); corner(b, rb, q);
      p = q;
    }
    ball(out, a, ra, color);
    ball(out, b, rb, color);
  }

  // ---------- snowboard ----------
  const BOARD = {
    rim: [0.82, 0.85, 0.90], base: [0.05, 0.06, 0.12], navy: [0.05, 0.09, 0.26],
    teal: [0.03, 0.58, 0.66], orange: [1.0, 0.47, 0.08], gold: [1.0, 0.80, 0.16],
    white: [0.97, 0.98, 1.0]
  };

  // The picture on top: a sunrise behind a white mountain ("white horizon").
  // u = across (-1 heel ... +1 toe), v = along (0 nose ... 1 tail)
  function artwork(u, v) {
    const peak = 0.30 + 0.13 * Math.max(0, 1 - Math.abs(u + 0.15) / 0.75) +
      0.07 * Math.max(0, 1 - Math.abs(u - 0.5) / 0.45);
    if (v < 0.07) return BOARD.teal;
    if (v < 0.24) return v < 0.155 ? BOARD.gold : BOARD.orange;       // sky
    if (v < 0.50) return v > 0.50 - (peak - 0.20) ? BOARD.white : BOARD.orange;
    if (v < 0.53) return BOARD.white;                                  // snow line
    const stripe = (v - 0.53) * 18 + u * 0.9;
    if (v > 0.70 && v < 0.88 && Math.floor(stripe) % 2 === 0) return BOARD.teal;
    return v > 0.92 ? BOARD.gold : BOARD.navy;
  }

  function board(list, colors) {
    const half = 0.98;
    const along = 64;
    const across = 12;
    const section = (i) => {
      const v = i / along;                       // 0 at the nose (-Z)
      const z = -half + 2 * half * v;
      const edge = Math.abs(z) / half;
      const nose = z < 0;
      const start = nose ? 0.70 : 0.76;          // where the rounded end begins
      const t = Math.max(0, (edge - start) / (1 - start));
      const round = Math.max(Math.sqrt(Math.max(0, 1 - Math.pow(t, nose ? 1.7 : 2.4))), 0.06);
      const width = (0.172 + 0.048 * Math.min(1, edge / start) ** 2) * round;
      const y = 0.055 + t * t * (nose ? 0.23 : 0.15);
      return { v, z, width, y };
    };
    const face = (a, b, c, d, color) => {
      const n = unit(cross(sub(b, a), sub(c, a)));
      for (const p of [a, b, c, a, c, d]) {
        list.push(p[0], p[1], p[2], n[0], n[1], n[2], color[0], color[1], color[2]);
      }
    };
    for (let i = 0; i < along; i++) {
      const a = section(i);
      const b = section(i + 1);
      // the top bulges a little in the middle, which catches the light
      const top = (s, u) => [u * s.width, s.y + 0.014 * (1 - u * u), s.z];
      const low = (s, u) => [u * s.width, s.y - 0.03, s.z];
      for (let k = 0; k < across; k++) {
        const u0 = -1 + (2 * k) / across;
        const u1 = -1 + (2 * (k + 1)) / across;
        const rim = k === 0 || k === across - 1;
        const v = (a.v + b.v) / 2;
        const color = rim ? colors.rim : colors.art((u0 + u1) / 2, v);
        face(top(a, u0), top(b, u0), top(b, u1), top(a, u1), color);
      }
      face(low(a, 1), low(b, 1), low(b, -1), low(a, -1), BOARD.base);
      face(top(a, 1), top(b, 1), low(b, 1), low(a, 1), colors.rim);
      face(low(a, -1), low(b, -1), top(b, -1), top(a, -1), colors.rim);
    }
  }

  const COLORS = {
    jacket: [0.92, 0.22, 0.14], jacketDark: [0.62, 0.10, 0.10], trim: [0.97, 0.97, 0.95],
    pants: [0.13, 0.19, 0.33], boot: [0.09, 0.09, 0.12], binding: [0.22, 0.24, 0.30],
    glove: [0.12, 0.12, 0.16], skin: [0.96, 0.76, 0.60], helmet: [0.10, 0.13, 0.22],
    lens: [1.0, 0.55, 0.05], scarf: [0.05, 0.66, 0.70], pack: [0.16, 0.18, 0.24],
    strap: [0.95, 0.52, 0.08]
  };
  const ROBOT = {
    jacket: [0.10, 0.34, 0.86], jacketDark: [0.05, 0.18, 0.52], pants: [0.28, 0.30, 0.36],
    helmet: [0.92, 0.72, 0.12], lens: [0.20, 0.95, 0.95], scarf: [0.95, 0.75, 0.10],
    skin: [0.74, 0.79, 0.86], strap: [0.20, 0.85, 0.90]
  };
  const robotArt = (u, v) => (Math.floor(v * 12 + Math.abs(u) * 2) % 2 === 0
    ? [0.10, 0.30, 0.75] : [0.93, 0.74, 0.14]);

  // Shapes use smooth shading: position, normal and colour for every corner.
  // The board never changes shape, so it can be built once and kept.
  WH.buildBoard = function (style) {
    const list = [];
    board(list, { rim: BOARD.rim, art: style === 'robot' ? robotArt : artwork });
    return list;
  };

  // The whole rider. style: 'player' (red) or 'robot' (the AI rider, blue and gold)
  WH.buildRider = function (pose, style) {
    const deck = WH.buildBoard(style);
    const body = WH.buildBody(pose, style);
    const all = new Float32Array(deck.length + body.length);
    all.set(deck);
    all.set(body, deck.length);
    return all;
  };

  // Everything above the board. detail: 1 = full, 0.5 = fewer triangles.
  // "into" (a Float32Array of WH.BODY_ROOM numbers) avoids making a new copy.
  WH.BODY_ROOM = ROOM;
  WH.buildBody = function (pose, style, detail, into) {
    const list = { data: into || scratch, used: 0 };
    fine = detail || 1;
    const k = WH.riderSkeleton(pose);
    const robot = style === 'robot';
    const C = robot ? Object.assign({}, COLORS, ROBOT) : COLORS;

    k.legs.forEach((leg) => {
      const a = leg.ankle;
      // binding plate, boot, high back and two straps
      blob(list, [0, 0.082, a[2]], [0.17, 0, 0], [0, 0.028, 0], [0, 0, 0.115], C.binding);
      blob(list, [0.03, 0.14, a[2]], [0.165, 0, 0], [0, 0.085, 0], [0, 0, 0.095], C.boot);
      blob(list, [-0.12, 0.25, a[2]], [0.025, 0.008, 0], [-0.04, 0.13, 0], [0, 0, 0.085], C.binding);
      for (const [x, y] of [[0.11, 0.17], [-0.02, 0.215]]) {
        limb(list, [x, 0.09, a[2] - 0.1], [x, y, a[2] - 0.055], 0.018, 0.018, C.strap, 6);
        limb(list, [x, y, a[2] - 0.055], [x, y, a[2] + 0.055], 0.02, 0.02, C.strap, 6);
        limb(list, [x, y, a[2] + 0.055], [x, 0.09, a[2] + 0.1], 0.018, 0.018, C.strap, 6);
      }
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
    const written = list.data.subarray(0, list.used);
    return into ? written : written.slice();
  };

  if (typeof module !== 'undefined') module.exports = WH;
})(typeof globalThis !== 'undefined' ? globalThis : this);
