// GENERATED from src/rules/course.ts by tools/compile-rules.js. Edit the .ts file, not this one.
"use strict";
// The shape of a mountain trail: how it bends, how wide it is and where it splits
// around a patch of forest. No drawing here.
//
// d = distance down the mountain, x = across. All values change smoothly with d.
(function (root) {
    const WH = root.WH || (root.WH = {});
    if (typeof require !== 'undefined')
        require('./random.js');
    const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
    const smooth = (v) => { const t = clamp(v, 0, 1); return t * t * (3 - 2 * t); };
    const START = 40; // straight metres at the top ...
    const FINISH = 50; // ... and before the finish line
    const BEYOND = 220; // the trail goes on past the finish, for the view
    const FORK_HALF = 23; // half width of the trail where it splits
    const ISLAND_HALF = 8; // half width of the forest in the middle of a split
    const TIP = 28; // metres over which that forest grows from nothing
    // Smooth line through [distance, value] points.
    function through(points) {
        let i = 1;
        return (d) => {
            if (d <= points[0][0])
                return points[0][1];
            while (i > 1 && d < points[i - 1][0])
                i--;
            while (i < points.length && d > points[i][0])
                i++;
            if (i >= points.length) {
                i = points.length - 1;
                return points[i][1];
            }
            const [d0, v0] = points[i - 1];
            const [d1, v1] = points[i];
            return v0 + (v1 - v0) * smooth((d - d0) / (d1 - d0));
        };
    }
    // config.bend: how sharply the trail turns (0 = straight). config.widths: [narrowest,
    // widest] half width. config.forkEvery: metres of trail for each split (0 = none).
    WH.createCourse = function (seed, config) {
        const c = config || WH.CONFIG;
        const random = WH.createRandom(seed + 500);
        const between = (lo, hi) => lo + random() * (hi - lo);
        const end = c.courseLength - FINISH;
        // ---------- bends ----------
        const middle = [[0, 0], [START, 0]];
        let side = random() < 0.5 ? -1 : 1;
        let d = START;
        while (c.bend && end - d > 35) {
            let step = c.bendEvery * between(0.75, 1.25);
            if (end - d - step < 35)
                step = end - d; // no very short last bend
            const x = middle[middle.length - 1][1];
            // mostly left and right in turn, and back when the trail has wandered far
            if (Math.abs(x) > 22)
                side = -Math.sign(x);
            else if (random() < 0.85)
                side = -side;
            // a smooth step is at its steepest 1.5 times its average steepness
            d += step;
            middle.push([d, x + side * step * c.bend / 1.5 * between(0.65, 1)]);
        }
        // ---------- splits ----------
        const islands = [];
        let richSide = random() < 0.5 ? -1 : 1;
        const room = c.courseLength - 100 - FINISH;
        const count = c.forkEvery && room > 150
            ? Math.max(1, Math.floor(room / c.forkEvery)) : 0;
        for (let i = 0; i < count; i++) {
            const slot = room / count;
            const length = between(100, 125);
            const from = 100 + slot * i + between(0.2, 0.8) * Math.max(0, slot - length - 40);
            islands.push(Object.freeze({
                from, to: from + length,
                offset: between(-2, 2), // where its middle lies, from the trail's middle
                rich: richSide // the side with more stars and a ramp
            }));
            richSide = -richSide;
        }
        // ---------- width ----------
        const widths = c.widths || [c.halfWidth, c.halfWidth];
        const wide = [[0, widths[1]], [START, widths[1]]];
        for (let at = START + between(60, 110); at < end - 30; at += between(60, 110)) {
            wide.push([at, between(widths[0], widths[1])]);
        }
        wide.push([end, widths[1]]);
        const center = through(middle);
        const base = through(wide);
        // The nearest split around distance d, and how strongly the trail opens for it.
        function opening(d) {
            for (const f of islands) {
                if (d > f.from - 40 && d < f.to + 40) {
                    return smooth((d - f.from + 40) / 40) * smooth((f.to + 40 - d) / 40);
                }
            }
            return 0;
        }
        function half(d) {
            const normal = base(d);
            return normal + (Math.max(normal, FORK_HALF) - normal) * opening(d);
        }
        // The forest in the middle of a split at distance d, or null.
        function island(d) {
            for (const f of islands) {
                if (d > f.from && d < f.to) {
                    return {
                        x: center(d) + f.offset,
                        half: ISLAND_HALF * smooth((d - f.from) / TIP) * smooth((f.to - d) / TIP)
                    };
                }
            }
            return null;
        }
        // The open snow at distance d on the side where x is: from "lo" to "hi".
        function channel(d, x) {
            const mid = center(d);
            const w = half(d);
            let lo = mid - w;
            let hi = mid + w;
            const forest = island(d);
            if (forest) {
                if (x < forest.x)
                    hi = forest.x - forest.half;
                else
                    lo = forest.x + forest.half;
            }
            return { lo, hi };
        }
        return Object.freeze({
            center, half, island, channel, islands: Object.freeze(islands),
            length: c.courseLength, end: c.courseLength + BEYOND
        });
    };
    if (typeof module !== 'undefined')
        module.exports = WH;
})(typeof globalThis !== 'undefined' ? globalThis : this);
