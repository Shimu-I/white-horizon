// Shapes of the mountain: snow ground, trees, rocks, shadows and the finish gate.
// No WebGL here, so it can be tested without a screen.
// World coordinates: X = across, Y = up, Z = -distance down the mountain.
(function (root) {
  const WH = root.WH || (root.WH = {});
  if (typeof require !== 'undefined') require('./random.js');

  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const smooth = (v) => { const t = clamp(v, 0, 1); return t * t * (3 - 2 * t); };

  // ---------- flat-shaded triangles: position, normal, colour per corner ----------
  function triangle(list, a, b, c, color) {
    const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
    const v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
    const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
    const length = Math.hypot(n[0], n[1], n[2]) || 1;
    for (const p of [a, b, c]) {
      list.push(p[0], p[1], p[2], n[0] / length, n[1] / length, n[2] / length,
        color[0], color[1], color[2]);
    }
  }

  function quad(list, a, b, c, d, color) {
    triangle(list, a, b, c, color);
    triangle(list, a, c, d, color);
  }

  function box(list, cx, cy, cz, w, h, d, color) {
    const p = (sx, sy, sz) => [cx + sx * w / 2, cy + sy * h / 2, cz + sz * d / 2];
    quad(list, p(-1, -1, 1), p(1, -1, 1), p(1, 1, 1), p(-1, 1, 1), color);
    quad(list, p(1, -1, -1), p(-1, -1, -1), p(-1, 1, -1), p(1, 1, -1), color);
    quad(list, p(1, -1, 1), p(1, -1, -1), p(1, 1, -1), p(1, 1, 1), color);
    quad(list, p(-1, -1, -1), p(-1, -1, 1), p(-1, 1, 1), p(-1, 1, -1), color);
    quad(list, p(-1, 1, 1), p(1, 1, 1), p(1, 1, -1), p(-1, 1, -1), color);
    quad(list, p(-1, -1, -1), p(1, -1, -1), p(1, -1, 1), p(-1, -1, 1), color);
  }

  // A ring of points around the vertical axis.
  function ring(count, y, radius, turn) {
    const points = [];
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2 + (turn || 0);
      const r = typeof radius === 'function' ? radius(i) : radius;
      const h = typeof y === 'function' ? y(i) : y;
      points.push([Math.sin(a) * r, h, Math.cos(a) * r]);
    }
    return points;
  }

  // Joins two rings that have the same number of points (lower ring first).
  function band(list, low, high, color) {
    for (let i = 0; i < low.length; i++) {
      const j = (i + 1) % low.length;
      quad(list, low[i], low[j], high[j], high[i], color);
    }
  }

  function fan(list, rim, tip, color) {
    for (let i = 0; i < rim.length; i++) {
      triangle(list, rim[i], rim[(i + 1) % rim.length], tip, color);
    }
  }

  const SNOW = [0.95, 0.97, 1.0];
  const SNOW_SHADE = [0.80, 0.87, 0.97];

  // ---------- trees ----------
  // tiers = layers of branches, radius = widest layer, height = total, snow = how much is covered
  const TREES = [
    { tiers: 5, radius: 1.12, height: 3.9, snow: 0.50, green: [0.07, 0.31, 0.23] },  // fir
    { tiers: 6, radius: 0.90, height: 4.5, snow: 0.42, green: [0.05, 0.25, 0.22] },  // tall
    { tiers: 4, radius: 1.15, height: 3.3, snow: 0.70, green: [0.10, 0.35, 0.27] },  // snowy
    { tiers: 3, radius: 0.75, height: 2.2, snow: 0.55, green: [0.12, 0.38, 0.25] }   // young
  ];
  WH.TREE_VARIANTS = TREES.length;

  // "simple" trees use fewer triangles; they are for the forest beside the track.
  WH.treeShape = function (variant, simple) {
    const t = TREES[variant];
    const random = WH.createRandom(500 + variant);
    const v = [];
    const bark = [0.33, 0.22, 0.15];

    // trunk and the mound of snow around it
    band(v, ring(7, -0.2, 0.2), ring(7, t.height * 0.55, 0.08), bark);
    const edge = ring(10, -0.22, () => 0.62 + random() * 0.14);
    const top = ring(10, () => 0.08 + random() * 0.07, 0.3);
    band(v, edge, top, SNOW_SHADE);
    fan(v, top, [0, 0.15, 0], SNOW);

    const first = 0.55;
    const step = (t.height - first - 0.75) / (t.tiers - 1);
    const points = simple ? 10 : 14;
    for (let i = 0; i < t.tiers; i++) {
      const up = i / (t.tiers - 1);
      const radius = t.radius * (1 - 0.66 * up);
      const base = first + step * i;
      const tall = i === t.tiers - 1 ? t.height - base : step * 1.75;
      const turn = random() * 6.28;
      // jagged rim: long branch tips hang lower than the gaps between them
      const reach = [];
      for (let k = 0; k < points; k++) {
        reach.push((k % 2 === 0 ? 1.0 : 0.70) * (0.9 + random() * 0.1));
      }
      const rim = ring(points, (k) => base + (k % 2 === 0 ? -0.1 : 0.07) + random() * 0.05,
        (k) => radius * reach[k], turn);
      // where the snow ends differs for every branch
      const cover = reach.map(() => clamp(t.snow + (random() - 0.5) * 0.4, 0.15, 0.85));
      const tip = [0, base + tall, 0];
      const line = rim.map((p, k) => {
        const f = 1 - cover[k];            // 0 at the rim, 1 at the tip
        return [p[0] + (tip[0] - p[0]) * f, p[1] + (tip[1] - p[1]) * f + 0.05,
          p[2] + (tip[2] - p[2]) * f];
      });
      const shade = 1 + 0.35 * up;
      const green = t.green.map((c) => c * shade);
      band(v, rim, line, green);
      fan(v, line, tip, SNOW);
      // dark underside
      const under = [0, base + 0.22, 0];
      for (let k = 0; k < points; k++) {
        triangle(v, rim[(k + 1) % points], rim[k], under, t.green.map((c) => c * 0.55));
      }
    }
    return v;
  };

  // ---------- rocks ----------
  WH.ROCK_VARIANTS = 3;

  WH.rockShape = function (variant) {
    const random = WH.createRandom(900 + variant);
    const v = [];
    const count = 9;
    const jitter = (r) => () => r * (0.82 + random() * 0.28);
    const stone = () => { const s = 0.30 + random() * 0.12; return [s, s + 0.025, s + 0.07]; };
    const low = ring(count, -0.2, jitter(0.92));
    const mid = ring(count, () => 0.3 + random() * 0.18, jitter(0.80), 0.2);
    const high = ring(count, () => 0.62 + random() * 0.16, jitter(0.48), 0.1);
    const tip = [(random() - 0.5) * 0.2, 0.92 + random() * 0.1, (random() - 0.5) * 0.2];
    for (let i = 0; i < count; i++) {
      const j = (i + 1) % count;
      triangle(v, low[i], low[j], mid[j], stone());
      triangle(v, low[i], mid[j], mid[i], stone());
      triangle(v, mid[i], mid[j], high[j], stone());
      triangle(v, mid[i], high[j], high[i], stone());
    }
    // snow cap, slightly above the stone
    const cap = high.map((p) => [p[0] * 1.07, p[1] + 0.02 - random() * 0.09, p[2] * 1.07]);
    fan(v, cap, [tip[0], tip[1] + 0.08, tip[2]], SNOW);
    // snow gathered around the foot
    const foot = ring(count, -0.22, jitter(1.12), 0.4);
    const lip = ring(count, () => 0.02 + random() * 0.1, jitter(0.84), 0.4);
    band(v, foot, lip, SNOW_SHADE);
    return v;
  };

  // ---------- soft shadow: a flat circle of radius 1 ----------
  WH.shadowShape = function () {
    const v = [];
    const rim = ring(20, 0, 1);
    for (let i = 0; i < rim.length; i++) {
      triangle(v, [0, 0, 0], rim[i], rim[(i + 1) % rim.length], [0.30, 0.45, 0.72]);
    }
    return v;
  };

  // ---------- ground ----------
  // Smooth repeatable noise between 0 and 1.
  function noise(x, y) {
    const hash = (i, j) => {
      const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453;
      return s - Math.floor(s);
    };
    const i = Math.floor(x);
    const j = Math.floor(y);
    const fx = smooth(x - i);
    const fy = smooth(y - j);
    const a = hash(i, j) + (hash(i + 1, j) - hash(i, j)) * fx;
    const b = hash(i, j + 1) + (hash(i + 1, j + 1) - hash(i, j + 1)) * fx;
    return a + (b - a) * fy;
  }

  // Height of the snow above the slope. The trail is flat; banks and drifts lie
  // outside it, and a low mound lies under the forest where the trail splits.
  WH.snowHeight = function (x, d, config, course) {
    const mid = course.center(d);
    const outside = Math.abs(x - mid) - (course.half(d) + 0.6);
    if (outside <= 0) {
      const forest = course.island(d);
      if (!forest) return 0;
      const inside = forest.half - 0.4 - Math.abs(x - forest.x);
      return inside > 0 ? smooth(inside / 2.5) * (0.5 + 0.5 * noise(d * 0.14, x * 0.2)) : 0;
    }
    const across = x - mid;
    const bank = Math.sin(clamp(outside / 3.5, 0, 1) * Math.PI) *
      (0.35 + 0.45 * noise(d * 0.12, across > 0 ? 7.3 : 2.1));
    const drifts = noise(x * 0.11, d * 0.07) * 2.2 + noise(x * 0.33, d * 0.21) * 0.6;
    return bank + drifts * smooth((outside - 1) / 8);
  };

  // Columns of ground across the mountain: x = middle + u * (half width) + e.
  const COLUMNS = (() => {
    const list = [];
    for (let e = 96; e > 14; e -= 7) list.push({ u: -1, e: -e });
    for (let e = 14; e > 0.4; e -= 0.9) list.push({ u: -1, e: -e });
    for (let i = 0; i <= 24; i++) list.push({ u: i / 12 - 1, e: 0 });
    for (let e = 0.9; e < 14.5; e += 0.9) list.push({ u: 1, e });
    for (let e = 21; e <= 98; e += 7) list.push({ u: 1, e });
    return list;
  })();

  // One piece of ground from distance "from" to "to".
  WH.groundShape = function (from, to, config, course) {
    const drop = Math.tan(config.slope);
    // The trail's shape is asked for many times at the same distance, so remember it.
    const known = new Map();
    const at = (d) => {
      let found = known.get(d);
      if (!found) {
        known.set(d, found = { mid: course.center(d), half: course.half(d), forest: course.island(d) });
      }
      return found;
    };
    const shape = {
      center: (d) => at(d).mid, half: (d) => at(d).half, island: (d) => at(d).forest
    };
    const height = (x, d) => WH.snowHeight(x, d, config, shape);

    const corner = (x, d, tint, open) => {
      if (open) {          // flat snow in the middle of the trail: nothing to work out
        const l = Math.hypot(1, drop);
        return [x, -d * drop, -d, 0, 1 / l, -drop / l, tint, tint, tint];
      }
      const e = 0.4;
      const dx = (height(x + e, d) - height(x - e, d)) / (2 * e);
      const dd = (height(x, d + e) - height(x, d - e)) / (2 * e);
      const n = [-dx, 1, -(drop - dd)];
      const l = Math.hypot(n[0], n[1], n[2]);
      return [x, -d * drop + height(x, d), -d, n[0] / l, n[1] / l, n[2] / l, tint, tint, tint];
    };
    const rowAt = (d) => {
      const { mid, half } = at(d);
      const wide = half + 0.6;
      const forest = [d - 0.4, d, d + 0.4].some((v) => at(v).forest);
      return COLUMNS.map((c) => corner(mid + c.u * wide + c.e, d, c.e === 0 ? 1 : 0.975,
        !forest && c.e === 0 && Math.abs(c.u) < 0.9));
    };

    const stepD = 2;
    const strips = Math.ceil((to - from) / stepD);
    const v = new Float32Array(strips * (COLUMNS.length - 1) * 6 * 9);
    let used = 0;
    const add = (p) => { for (let k = 0; k < 9; k++) v[used++] = p[k]; };
    // Each row of corners is shared by the strip before it and the strip after it.
    let row = rowAt(from);
    for (let d = from; d < to; d += stepD) {
      const after = rowAt(Math.min(d + stepD, to));
      for (let i = 1; i < COLUMNS.length; i++) {
        const a = row[i - 1];
        const b = after[i - 1];
        const c = row[i];
        const e = after[i];
        add(a); add(c); add(e); add(a); add(e); add(b);
      }
      row = after;
    }
    return v;
  };

  // Trees beside the trail and in the forest where it splits. The rider cannot
  // reach them, so they are decoration only.
  WH.createForest = function (seed, config, course) {
    const random = WH.createRandom(seed + 1000);
    const trees = [];
    const plant = (x, d, size) => trees.push({
      x, d, size, variant: Math.floor(random() * TREES.length), turn: random() * 6.28
    });
    for (let at = -30; at < course.end; at += 3.6) {
      for (const side of [-1, 1]) {
        const out = 4.5 + Math.pow(random(), 1.4) * 32;
        const d = at + random() * 3;
        plant(course.center(d) + side * (course.half(d) + out), d, 0.9 + random() * 1.3);
      }
    }
    for (const split of course.islands) {
      for (let at = split.from + 14; at < split.to - 6; at += 2.4) {
        for (let k = 0; k < 2; k++) {
          const d = at + random() * 1.5;
          const forest = course.island(d);
          const size = 0.6 + random() * 0.6;
          const room = forest ? forest.half - 1.2 * size - 0.2 : 0;
          const x = (random() * 2 - 1) * room;
          if (room > 0) plant(forest.x + x, d, size);
        }
      }
    }
    return trees;
  };

  // Joins all forest trees between "from" and "to" into one shape, with their shadows.
  // Drawing a few big shapes is much faster than drawing every tree separately.
  let simpleShapes = null;      // made once, then copied for every tree
  WH.forestShape = function (trees, from, to, config, course) {
    const drop = Math.tan(config.slope);
    if (!simpleShapes) simpleShapes = TREES.map((_, i) => WH.treeShape(i, true));
    const circle = WH.shadowShape();
    const here = trees.filter((t) => t.d >= from && t.d < to);
    const solid = new Float32Array(
      here.reduce((sum, t) => sum + simpleShapes[t.variant].length, 0));
    let used = 0;
    const shade = [[], []];     // wide faint shadow, small darker middle
    for (const t of here) {
      const y = -t.d * drop + WH.snowHeight(t.x, t.d, config, course);
      const cos = Math.cos(t.turn);
      const sin = Math.sin(t.turn);
      const shape = simpleShapes[t.variant];
      for (let i = 0; i < shape.length; i += 9) {
        const px = shape[i];
        const py = shape[i + 1];
        const pz = shape[i + 2];
        const nx = shape[i + 3];
        const ny = shape[i + 4];
        const nz = shape[i + 5];
        solid[used] = t.x + (px * cos + pz * sin) * t.size;
        solid[used + 1] = y + py * t.size;
        solid[used + 2] = -t.d + (pz * cos - px * sin) * t.size;
        solid[used + 3] = nx * cos + nz * sin;
        solid[used + 4] = ny;
        solid[used + 5] = nz * cos - nx * sin;
        solid[used + 6] = shape[i + 6];
        solid[used + 7] = shape[i + 7];
        solid[used + 8] = shape[i + 8];
        used += 9;
      }
      [1, 0.65].forEach((part, layer) => {
        for (let i = 0; i < circle.length; i += 9) {
          const x = t.x + 0.45 * t.size + circle[i] * 1.25 * t.size * part;
          const d = t.d + 0.3 * t.size - circle[i + 2] * 0.95 * t.size * part;
          shade[layer].push(x, -d * drop + WH.snowHeight(x, d, config, course) + 0.08, -d,
            0, 1, 0, circle[i + 6], circle[i + 7], circle[i + 8]);
        }
      });
    }
    return { solid, shade };
  };

  // A snow ramp rising towards its lip. Local coordinates: lip at z = 0, uphill is +Z.
  WH.rampShape = function (config) {
    const v = [];
    const w = config.rampHalfWidth;
    const L = config.rampLength;
    const h = config.rampHeight;
    const flare = 0.55;                    // how far the sides spread at the bottom
    const SIDE = [0.52, 0.66, 0.92];
    const parts = 6;
    for (let i = 0; i < parts; i++) {
      const z0 = L - (L * i) / parts;
      const z1 = L - (L * (i + 1)) / parts;
      const y0 = (h * i) / parts;
      const y1 = (h * (i + 1)) / parts;
      const color = i % 2 ? [0.68, 0.80, 0.98] : [0.82, 0.90, 1.0];
      quad(v, [-w, y0 + 0.02, z0], [w, y0 + 0.02, z0], [w, y1 + 0.02, z1], [-w, y1 + 0.02, z1], color);
    }
    // orange arrows painted on the slope, pointing up to the lip
    const on = (x, t) => [x, h * t + 0.04, L * (1 - t)];
    for (const t of [0.16, 0.44, 0.72]) {
      for (const side of [-1, 1]) {
        const outer = side * w * 0.55;
        const corners = [on(outer, t), on(0, t + 0.13), on(0, t + 0.22), on(outer, t + 0.09)];
        if (side > 0) corners.reverse();
        quad(v, ...corners, [1.0, 0.50, 0.08]);
      }
    }
    // front face, sloping sides and a bright orange lip
    quad(v, [w, 0, 0], [-w, 0, 0], [-w, h, 0], [w, h, 0], SNOW_SHADE);
    for (const side of [-1, 1]) {
      const foot = [side * w, 0.02, L];
      const top = [side * w, h, 0];
      const base = [side * (w + flare), 0, 0];
      if (side < 0) triangle(v, foot, top, base, SIDE);
      else triangle(v, foot, base, top, SIDE);
      triangle(v, [side * w, 0, 0], side < 0 ? base : top, side < 0 ? top : base, SNOW_SHADE);
    }
    box(v, 0, h + 0.05, 0.1, w * 2, 0.12, 0.24, [1.0, 0.45, 0.05]);
    for (const side of [-1, 1]) {
      const x = side * (w + flare + 0.1);
      box(v, x, 0.8, 0.1, 0.12, 1.6, 0.12, [0.15, 0.2, 0.35]);
      box(v, x - side * 0.28, 1.45, 0.1, 0.5, 0.3, 0.06, [1.0, 0.45, 0.05]);
    }
    return v;
  };

  // A golden six-sided star crystal, centred on the origin.
  WH.starShape = function () {
    const v = [];
    const rim = ring(12, 0, (i) => (i % 2 ? 0.17 : 0.42));
    const upright = rim.map((p) => [p[0], p[2], 0]);
    for (let i = 0; i < upright.length; i++) {
      const a = upright[i];
      const b = upright[(i + 1) % upright.length];
      triangle(v, a, b, [0, 0, 0.13], [1.0, i % 2 ? 0.72 : 0.84, 0.10]);
      triangle(v, b, a, [0, 0, -0.13], [1.0, i % 2 ? 0.80 : 0.66, 0.06]);
    }
    return v;
  };

  // Edge poles, signs where the trail splits, and the finish gate.
  WH.markerShape = function (config, course) {
    const v = [];
    const drop = Math.tan(config.slope);
    const at = (x, d, up) => [x, -d * drop + (up || 0), -d];
    const pole = (x, d, color) => {
      const p = at(x, d, WH.snowHeight(x, d, config, course));
      box(v, p[0], p[1] + 0.7, p[2], 0.14, 1.5, 0.14, color);
      box(v, p[0], p[1] + 1.5, p[2], 0.2, 0.16, 0.2, [1.0, 0.75, 0.1]);
    };
    for (let d = 0; d <= config.courseLength; d += 9) {
      const mid = course.center(d);
      const half = course.half(d) + 1;
      pole(mid - half, d, [0.88, 0.18, 0.16]);
      pole(mid + half, d, [0.10, 0.40, 0.85]);
    }

    const ORANGE = [1.0, 0.50, 0.08];
    for (const split of course.islands) {
      for (let d = split.from + 8; d < split.to - 6; d += 7) {
        const forest = course.island(d);
        for (const side of [-1, 1]) pole(forest.x + side * (forest.half - 0.15), d, ORANGE);
      }
      // a board at the tip: the arrow and the star point to the richer side
      const d = split.from + 11;
      const x = course.island(d).x;
      const p = at(x, d, WH.snowHeight(x, d, config, course));
      const s = split.rich;
      for (const post of [-1.5, 1.5]) box(v, x + post, p[1] + 1.2, p[2], 0.18, 2.6, 0.18, [0.33, 0.22, 0.15]);
      box(v, x, p[1] + 2.7, p[2], 3.8, 1.5, 0.12, [0.07, 0.13, 0.30]);
      const front = p[2] + 0.09;
      const y = p[1] + 2.7;
      const flat = (a, b, c, color) => {      // a triangle facing the rider
        const turn = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
        const corners = turn > 0 ? [a, b, c] : [a, c, b];
        triangle(v, ...corners.map(([cx, cy]) => [cx, cy, front]), color);
      };
      flat([x + s * 1.65, y], [x + s * 0.8, y + 0.55], [x + s * 0.8, y - 0.55], ORANGE);
      flat([x + s * 0.2, y - 0.17], [x + s * 0.9, y - 0.17], [x + s * 0.9, y + 0.17], ORANGE);
      flat([x + s * 0.2, y - 0.17], [x + s * 0.9, y + 0.17], [x + s * 0.2, y + 0.17], ORANGE);
      const star = [x - s * 0.9, y];
      const rim = Array.from({ length: 10 }, (_, i) => {
        const angle = (i / 10) * Math.PI * 2 + Math.PI / 2;
        const r = i % 2 ? 0.24 : 0.56;
        return [star[0] + Math.cos(angle) * r, star[1] + Math.sin(angle) * r];
      });
      rim.forEach((corner, i) => flat(star, corner, rim[(i + 1) % 10], [1.0, 0.80, 0.12]));
    }

    const L = config.courseLength;
    const mid = course.center(L);
    const half = course.half(L) + 1;
    for (const side of [-1, 1]) {
      const p = at(mid + side * half, L);
      box(v, p[0], p[1] + 3.9, p[2], 0.6, 8.4, 0.6, [0.12, 0.16, 0.28]);
    }
    const squares = 28;
    const width = (half * 2) / squares;
    for (let i = 0; i < squares; i++) {
      for (let row = 0; row < 2; row++) {
        const color = (i + row) % 2 ? [0.08, 0.08, 0.10] : [0.98, 0.98, 0.98];
        const x0 = mid - half + width * i;
        const p = at(x0 + width / 2, L);
        // high above the camera, so the banner never fills the screen
        box(v, p[0], p[1] + 7.0 + row * 0.6, p[2], width, 0.6, 0.2, color);
        quad(v, at(x0, L + row, 0.03), at(x0 + width, L + row, 0.03),
          at(x0 + width, L + row + 1, 0.03), at(x0, L + row + 1, 0.03), color);
      }
    }
    return v;
  };

  if (typeof module !== 'undefined') module.exports = WH;
})(typeof globalThis !== 'undefined' ? globalThis : this);
