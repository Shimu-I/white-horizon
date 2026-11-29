// Builds a mountain: obstacles, ramps, stars and a route that is guaranteed to be free.
(function (root) {
  const WH = root.WH || (root.WH = {});
  if (typeof require !== 'undefined') { require('./config.js'); require('./random.js'); }

  WH.createWorld = function (seed, config) {
    const c = config || WH.CONFIG;
    const random = WH.createRandom(seed);
    const between = (lo, hi) => lo + random() * (hi - lo);
    const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
    const edge = c.halfWidth - 4;

    // Safe route: points that drift left and right as the mountain goes down.
    const route = [{ d: 0, x: 0 }];
    for (let d = c.firstRow; d < c.courseLength + c.rowSpacing; d += c.rowSpacing) {
      const x = clamp(route[route.length - 1].x + between(-3, 3), -edge, edge);
      route.push({ d, x });
    }

    function safeX(d) {
      if (d <= 0) return route[0].x;
      // points after the first are evenly spaced, so the right pair is found directly
      let i = d <= c.firstRow ? 1 : 2 + Math.floor((d - c.firstRow) / c.rowSpacing);
      if (i >= route.length) return route[route.length - 1].x;
      if (d <= route[i - 1].d) i--;
      const a = route[i - 1];
      const b = route[i];
      return a.x + (b.x - a.x) * (d - a.d) / (b.d - a.d);
    }

    // Ramps stand beside the free route, so jumping is a choice.
    const ramps = [];
    for (let d = c.firstRow + 45; d < c.courseLength - 60; d += c.rampSpacing + between(-20, 20)) {
      const route0 = safeX(d);
      let side = random() < 0.5 ? -1 : 1;
      const gap = between(5.5, 8);
      if (Math.abs(route0 + side * gap) > c.halfWidth - 3) side = -side;
      ramps.push({ x: route0 + side * gap, d });
    }
    // Obstacles stay away from the run-up and the landing of every ramp.
    const onRamp = (x, d, radius) => ramps.some(
      (r) => d > r.d - 12 && d < r.d + 24 && Math.abs(x - r.x) < c.rampHalfWidth + radius + 1.5);

    const obstacles = [];
    for (let rowD = c.firstRow; rowD < c.courseLength - 25; rowD += c.rowSpacing) {
      // rows get a little busier in the last third of the mountain
      const extra = rowD > c.courseLength * 0.66 && random() < 0.5 ? 1 : 0;
      const wanted = c.minPerRow + extra +
        Math.floor(random() * (c.maxPerRow - c.minPerRow + 1));
      let placed = 0;
      for (let attempt = 0; attempt < 30 && placed < wanted; attempt++) {
        const type = random() < c.rockShare ? 'rock' : 'tree';
        const size = between(0.8, 1.3);
        const radius = (type === 'tree' ? 0.6 : 0.8) * size;
        const x = between(-c.halfWidth + 1, c.halfWidth - 1);
        const d = rowD + between(-2, 2);
        const blocksRoute = Math.abs(x - safeX(d)) < c.clearHalfWidth + radius;
        const overlaps = obstacles.some(
          (o) => Math.abs(o.d - d) < 5 && Math.hypot(o.x - x, o.d - d) < o.radius + radius + 0.5);
        if (!blocksRoute && !overlaps && !onRamp(x, d, radius)) {
          const height = (type === 'tree' ? 3.5 : 0.85) * size;
          obstacles.push({ type, x, d, radius, size, height });
          placed++;
        }
      }
    }
    obstacles.sort((a, b) => a.d - b.d);

    // Stars: short lines along the route, and one high above the landing of each ramp.
    const stars = [];
    for (let d = c.firstRow + 15; d < c.courseLength - 40; d += c.starSpacing + between(-15, 15)) {
      for (let i = 0; i < 4; i++) {
        stars.push({ x: safeX(d + i * 4), d: d + i * 4, y: 0 });
      }
    }
    for (const r of ramps) stars.push({ x: r.x, d: r.d + 8, y: 2.0 });
    stars.sort((a, b) => a.d - b.d);

    return { seed, obstacles, ramps, stars, safeX };
  };

  if (typeof module !== 'undefined') module.exports = WH;
})(typeof globalThis !== 'undefined' ? globalThis : this);
