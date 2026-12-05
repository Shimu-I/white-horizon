// GENERATED from src/rules/world.ts by tools/compile-rules.js. Edit the .ts file, not this one.
"use strict";
// Builds a mountain: its trail, obstacles, ramps, stars and a route that is
// guaranteed to be free.
(function (root) {
    const WH = root.WH || (root.WH = {});
    if (typeof require !== 'undefined') {
        require('./config.js');
        require('./random.js');
        require('./course.js');
    }
    // Size of each kind of obstacle for collisions. A hop (about 1.3 m) clears only a rock.
    WH.OBSTACLES = Object.freeze({
        tree: { radius: 0.6, height: 3.5 },
        rock: { radius: 0.8, height: 0.85 },
        snowman: { radius: 0.55, height: 1.9 },
        yeti: { radius: 0.95, height: 2.8 }
    });
    WH.createWorld = function (seed, config) {
        const c = config || WH.CONFIG;
        const random = WH.createRandom(seed);
        const between = (lo, hi) => lo + random() * (hi - lo);
        const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
        const mix = (a, b, t) => a + (b - a) * t;
        const course = WH.createCourse(seed, c);
        const splitAt = (d, before, after) => course.islands.find((f) => d > f.from - before && d < f.to + after);
        // Safe route: points that drift left and right as the mountain goes down,
        // measured from the middle of the trail. Where the trail splits, the route
        // takes the quieter side, moving over well before the split.
        const APPROACH = 90;
        const route = [{ d: 0, off: 0 }];
        for (let d = c.firstRow; d < c.courseLength + c.rowSpacing; d += c.rowSpacing) {
            const edge = course.half(d) - 4;
            let low = -edge;
            let high = edge;
            const split = splitAt(d, APPROACH, 0);
            if (split) {
                const calm = -split.rich;
                const forest = course.island(d);
                const width = forest ? forest.half : 0;
                // how far towards the calm side the route must be here
                const near = d < split.from
                    ? mix(-edge, 5, (d - split.from + APPROACH) / APPROACH)
                    : width + 4;
                const limit = split.offset * calm + near;
                if (calm > 0)
                    low = Math.max(low, Math.min(limit, high));
                else
                    high = Math.min(high, Math.max(-limit, low));
            }
            const off = clamp(route[route.length - 1].off + between(-3, 3), low, high);
            route.push({ d, off });
        }
        function safeX(d) {
            if (d <= 0)
                return course.center(0) + route[0].off;
            // points after the first are evenly spaced, so the right pair is found directly
            let i = d <= c.firstRow ? 1 : 2 + Math.floor((d - c.firstRow) / c.rowSpacing);
            if (i >= route.length)
                return course.center(d) + route[route.length - 1].off;
            if (d <= route[i - 1].d)
                i--;
            const a = route[i - 1];
            const b = route[i];
            return course.center(d) + mix(a.off, b.off, (d - a.d) / (b.d - a.d));
        }
        // The middle of one side of a split.
        function branchMiddle(split, d, side) {
            const forest = course.island(d);
            const outer = course.center(d) + side * course.half(d);
            const inner = forest ? forest.x + side * forest.half : course.center(d) + split.offset;
            return (outer + inner) / 2;
        }
        // Ramps stand beside the free route, so jumping is a choice.
        const ramps = [];
        for (let d = c.firstRow + 45; d < c.courseLength - 60; d += c.rampSpacing + between(-20, 20)) {
            const route0 = safeX(d) - course.center(d);
            let side = random() < 0.5 ? -1 : 1;
            const gap = between(5.5, 8);
            const room = course.half(d) - 3;
            if (Math.abs(route0 + side * gap) > room)
                side = -side;
            const off = clamp(route0 + side * gap, -room, room);
            if (!splitAt(d, 45, 25))
                ramps.push({ x: course.center(d) + off, d });
        }
        // Each split has a ramp on its richer side.
        for (const split of course.islands) {
            const d = mix(split.from, split.to, 0.6);
            ramps.push({ x: branchMiddle(split, d, split.rich), d });
        }
        ramps.sort((a, b) => a.d - b.d);
        // Obstacles stay away from the run-up and the landing of every ramp.
        const onRamp = (x, d, radius) => ramps.some((r) => d > r.d - 12 && d < r.d + 42 && Math.abs(x - r.x) < c.rampHalfWidth + radius + 1.5);
        const obstacles = [];
        for (let rowD = c.firstRow; rowD < c.courseLength - 25; rowD += c.rowSpacing) {
            // rows get a little busier in the last third of the mountain
            const extra = rowD > c.courseLength * 0.66 && random() < 0.5 ? 1 : 0;
            const most = c.minPerRow + extra +
                Math.floor(random() * (c.maxPerRow - c.minPerRow + 1));
            // a narrow trail gets fewer, so there is always room to turn
            const wanted = Math.max(1, Math.round(most * clamp(course.half(rowD) / 20, 0.7, 1.1)));
            let placed = 0;
            for (let attempt = 0; attempt < 30 && placed < wanted; attempt++) {
                let type = random() < c.rockShare ? 'rock' : 'tree';
                if (type === 'tree' && random() < c.creatureShare) {
                    type = random() < c.yetiShare ? 'yeti' : 'snowman';
                }
                const size = between(0.8, 1.3);
                const radius = WH.OBSTACLES[type].radius * size;
                const d = rowD + between(-2, 2);
                const room = course.half(d) - 1;
                const x = course.center(d) + between(-room, room);
                const forest = course.island(d);
                const inForest = forest && Math.abs(x - forest.x) < forest.half + radius + 0.3;
                // the calm side of a split has fewer obstacles
                const split = splitAt(d, 0, 0);
                const quiet = split && (x - course.center(d) - split.offset) * split.rich < 0 &&
                    random() < 0.6;
                const blocksRoute = Math.abs(x - safeX(d)) < c.clearHalfWidth + radius;
                const overlaps = obstacles.some((o) => Math.abs(o.d - d) < 5 && Math.hypot(o.x - x, o.d - d) < o.radius + radius + 0.5);
                if (!blocksRoute && !overlaps && !inForest && !onRamp(x, d, radius)) {
                    if (!quiet) {
                        const height = WH.OBSTACLES[type].height * size;
                        obstacles.push({ type, x, d, radius, size, height });
                    }
                    placed++;
                }
            }
        }
        obstacles.sort((a, b) => a.d - b.d);
        // Stars: short lines along the route, a long line on the richer side of each
        // split, and one high above the landing of each ramp.
        const stars = [];
        for (let d = c.firstRow + 15; d < c.courseLength - 40; d += c.starSpacing + between(-15, 15)) {
            for (let i = 0; i < 4; i++) {
                if (!splitAt(d + i * 4, 10, 10))
                    stars.push({ x: safeX(d + i * 4), d: d + i * 4, y: 0 });
            }
        }
        for (const split of course.islands) {
            for (let i = 0; i < 6; i++) {
                const d = split.from + 24 + i * 4.5;
                stars.push({ x: branchMiddle(split, d, split.rich), d, y: 0 });
            }
        }
        for (const r of ramps)
            stars.push({ x: r.x, d: r.d + 8, y: 2.0 });
        stars.sort((a, b) => a.d - b.d);
        // Hearts give an extra life. One waits on the richer side of every split, and a few lie a
        // little off the free route in the open, so reaching them is a choice.
        const hearts = [];
        const clearSpot = (x, d) => {
            const forest = course.island(d);
            return !obstacles.some((o) => Math.abs(o.d - d) < 5 && Math.hypot(o.x - x, o.d - d) < o.radius + 2.4) &&
                !onRamp(x, d, 1.5) && !(forest && Math.abs(x - forest.x) < forest.half + 2) &&
                !stars.some((s) => Math.abs(s.d - d) < 3 && Math.abs(s.x - x) < 2.5) &&
                Math.abs(x - course.center(d)) < course.half(d) - 2;
        };
        for (const split of course.islands) {
            // just before the line of stars and the ramp
            let found = false;
            for (const [share, sideways] of [[0.2, 0], [0.15, 0], [0.25, 3], [0.25, -3], [0.1, 0], [0.3, 3], [0.3, -3]]) {
                const d = mix(split.from, split.to, share);
                const x = branchMiddle(split, d, split.rich) + sideways;
                if (!found && clearSpot(x, d)) {
                    hearts.push({ x, d, y: 0 });
                    found = true;
                }
            }
        }
        for (let i = 1; i <= c.hearts; i++) {
            for (let attempt = 0; attempt < 80; attempt++) {
                const d = between(c.firstRow + 60, c.courseLength - 70);
                // not in or near a split, and not close to another heart
                if (splitAt(d, 70, 30) || hearts.some((h) => Math.abs(h.d - d) < c.courseLength / 14))
                    continue;
                const x = safeX(d) + (random() < 0.5 ? -1 : 1) * between(4, 7);
                if (clearSpot(x, d)) {
                    hearts.push({ x, d, y: 0 });
                    break;
                }
            }
        }
        hearts.sort((a, b) => a.d - b.d);
        return { seed, course, obstacles, ramps, stars, hearts, safeX };
    };
    if (typeof module !== 'undefined')
        module.exports = WH;
})(typeof globalThis !== 'undefined' ? globalThis : this);
