// GENERATED from src/rules/agent.ts by tools/compile-rules.js. Edit the .ts file, not this one.
"use strict";
// The AI rider: what it "sees" and how it chooses an action from a learned table.
// The same file is used for training (in Node) and for playing (in the browser).
(function (root) {
    const WH = root.WH || (root.WH = {});
    if (typeof require !== 'undefined')
        require('./simulation.js');
    const ACTIONS = Object.freeze([
        Object.freeze({ steer: -1 }), // turn left
        Object.freeze({ steer: 0 }), // straight
        Object.freeze({ steer: 1 }), // turn right
        Object.freeze({ brake: true }) // slow down
    ]);
    const MIRROR_ACTION = [2, 1, 0, 3];
    // Five lanes in front of the rider, in metres left (-) and right (+).
    const LANES = [[-5.5, -2.5], [-2.5, -0.85], [-0.85, 0.85], [0.85, 2.5], [2.5, 5.5]];
    const NEAR = 10;
    const FAR = 24;
    const DECIDE_EVERY = 6; // game steps between two decisions (10 decisions per second)
    const AHEAD = 14; // how far down the trail the rider looks for its direction
    const WALL = 4; // "near the edge" starts this close to it
    // Parts of what the rider sees: 5 lanes (3 values each), direction (5), edge (3), speed (2).
    const STATES = 3 ** 5 * 5 * 3 * 2;
    // Which lanes ahead hold an obstacle: 0 = near, 1 = further away, 2 = free.
    function seeLanes(sim) {
        const s = sim.state;
        const c = sim.config;
        const lanes = [2, 2, 2, 2, 2]; // 0 = obstacle near, 1 = further away, 2 = free
        const obstacles = sim.world.obstacles;
        for (let i = WH.firstFrom(obstacles, s.d - 0.5); i < obstacles.length; i++) {
            const o = obstacles[i];
            const ahead = o.d - s.d;
            if (ahead > FAR)
                break;
            if (s.hit.has(o))
                continue;
            // where the obstacle is compared with the path the board is pointing along
            const side = o.x - s.x - Math.tan(s.heading) * Math.max(0, ahead) * 0.5;
            const reach = o.radius + c.riderRadius;
            const value = ahead < NEAR ? 0 : 1;
            for (let lane = 0; lane < 5; lane++) {
                if (side + reach > LANES[lane][0] && side - reach < LANES[lane][1]) {
                    lanes[lane] = Math.min(lanes[lane], value);
                }
            }
        }
        return lanes;
    }
    // Where the open trail leads, seen from the board: negative = to the left (radians).
    // Where the trail is split, this follows the side the rider is on.
    function bearing(sim) {
        const s = sim.state;
        const course = sim.world.course;
        const middle = (d) => {
            const open = course.channel(d, s.x + Math.tan(s.heading) * (d - s.d) * 0.5);
            return (open.lo + open.hi) / 2;
        };
        return Math.atan((middle(s.d + AHEAD) - middle(s.d)) / AHEAD) - s.heading;
    }
    // 0 = the left edge is close just ahead, 2 = the right edge, 1 = neither.
    function nearEdge(sim) {
        const s = sim.state;
        const open = sim.world.course.channel(s.d + 8, s.x);
        const left = s.x - open.lo;
        const right = open.hi - s.x;
        if (left < WALL && left <= right)
            return 0;
        return right < WALL ? 2 : 1;
    }
    function observe(sim) {
        const lanes = seeLanes(sim);
        const b = bearing(sim);
        const direction = b < -0.45 ? 0 : b < -0.12 ? 1 : b <= 0.12 ? 2 : b <= 0.45 ? 3 : 4;
        const fast = sim.state.speed < 13 ? 0 : 1;
        return encode(lanes, direction, nearEdge(sim), fast);
    }
    function encode(lanes, direction, edge, fast) {
        let id = 0;
        for (const value of lanes)
            id = id * 3 + value;
        return ((id * 5 + direction) * 3 + edge) * 2 + fast;
    }
    // The same situation seen in a mirror: left and right swap places.
    function mirror(id) {
        const fast = id % 2;
        let rest = (id - fast) / 2;
        const edge = rest % 3;
        rest = (rest - edge) / 3;
        const direction = rest % 5;
        rest = (rest - direction) / 5;
        const lanes = [];
        for (let i = 0; i < 5; i++) {
            lanes.unshift(rest % 3);
            rest = Math.floor(rest / 3);
        }
        return encode(lanes.reverse(), 4 - direction, 2 - edge, fast);
    }
    // policy: one character per state: the action number, or "." if never practised.
    function createPilot(policy) {
        let wait = 0;
        let choice = 1;
        let seen = null;
        function pilot(sim) {
            if (seen !== sim.state) {
                seen = sim.state;
                wait = 0;
            }
            if (wait <= 0) {
                const letter = policy[observe(sim)];
                choice = letter === undefined || letter === '.' ? 1 : Number(letter);
                wait = DECIDE_EVERY;
            }
            wait--;
            pilot.choice = sim.state.airborne ? 1 : choice;
            // The AI does not do tricks: it keeps the board straight while in the air.
            return ACTIONS[pilot.choice];
        }
        pilot.choice = 1;
        return pilot;
    }
    WH.ai = { ACTIONS, MIRROR_ACTION, STATES, DECIDE_EVERY, observe, seeLanes, bearing, nearEdge,
        mirror, createPilot };
    if (typeof module !== 'undefined')
        module.exports = WH;
})(typeof globalThis !== 'undefined' ? globalThis : this);
