// Builds a mountain: obstacle positions plus a route that is guaranteed to be free.
(function (root) {
  const WH = root.WH || (root.WH = {});
  if (typeof require !== 'undefined') { require('./config.js'); require('./random.js'); }

  WH.createWorld = function (seed, config) {
    const c = config || WH.CONFIG;
    const random = WH.createRandom(seed);
    const between = (lo, hi) => lo + random() * (hi - lo);
    const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

    // Safe route: points that drift left and right as the mountain goes down.
    const route = [{ d: 0, x: 0 }];
    for (let d = c.firstRow; d < c.courseLength + c.rowSpacing; d += c.rowSpacing) {
      const last = route[route.length - 1];
      const x = clamp(last.x + between(-3, 3), -c.halfWidth + 4, c.halfWidth - 4);
      route.push({ d, x });
    }

    function safeX(d) {
      if (d <= 0) return route[0].x;
      for (let i = 1; i < route.length; i++) {
        if (d <= route[i].d) {
          const a = route[i - 1];
          const b = route[i];
          return a.x + (b.x - a.x) * (d - a.d) / (b.d - a.d);
        }
      }
      return route[route.length - 1].x;
    }

    const obstacles = [];
    for (let rowD = c.firstRow; rowD < c.courseLength - 20; rowD += c.rowSpacing) {
      const wanted = 2 + Math.floor(random() * 3); // 2 to 4 per row
      let placed = 0;
      for (let attempt = 0; attempt < 20 && placed < wanted; attempt++) {
        const type = random() < 0.65 ? 'tree' : 'rock';
        const size = between(0.8, 1.3);
        const radius = (type === 'tree' ? 0.6 : 0.8) * size;
        const x = between(-c.halfWidth + 1, c.halfWidth - 1);
        const d = rowD + between(-2, 2);
        const blocksRoute = Math.abs(x - safeX(d)) < c.clearHalfWidth + radius;
        const overlaps = obstacles.some(
          (o) => Math.hypot(o.x - x, o.d - d) < o.radius + radius + 0.5);
        if (!blocksRoute && !overlaps) {
          obstacles.push({ type, x, d, radius, size });
          placed++;
        }
      }
    }
    obstacles.sort((a, b) => a.d - b.d);

    return { seed, obstacles, safeX };
  };

  if (typeof module !== 'undefined') module.exports = WH;
})(typeof globalThis !== 'undefined' ? globalThis : this);
