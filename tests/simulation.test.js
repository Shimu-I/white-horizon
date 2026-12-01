// Run with: node --test tests/*.test.js
const test = require('node:test');
const assert = require('node:assert');
const WH = require('../game/js/simulation.js');

const idle = { steer: 0, tuck: false, brake: false };
const c = WH.CONFIG;

// A very simple automatic rider that follows the free route.
function followRoute(sim) {
  const s = sim.state;
  const targetX = sim.world.safeX(s.d + 4);
  const wanted = Math.atan2(targetX - s.x, 4);
  const error = wanted - s.heading;
  return { steer: Math.abs(error) < 0.03 ? 0 : Math.sign(error), tuck: false, brake: s.speed > 12 };
}

function run(sim, policy, maxSteps = 60 * 600) {
  for (let i = 0; i < maxSteps && sim.state.status === 'riding'; i++) sim.step(policy(sim));
  return sim.state;
}

// A mountain with only the given things on it.
function emptyWorld({ obstacles = [], ramps = [], stars = [] } = {}) {
  const sim = WH.createSimulation();
  for (const [key, list] of Object.entries({ obstacles, ramps, stars })) {
    sim.world[key].length = 0;
    sim.world[key].push(...list);
  }
  return sim;
}

const rock = (d, x = 0) => ({ type: 'rock', x, d, radius: 0.8, size: 1, height: 0.85 });
const tree = (d, x = 0) => ({ type: 'tree', x, d, radius: 0.6, size: 1, height: 3.5 });

test('the same seed builds the same mountain', () => {
  const data = (seed) => {
    const w = WH.createWorld(seed);
    return [w.obstacles, w.ramps, w.stars];
  };
  assert.deepStrictEqual(data(7), data(7));
  assert.notDeepStrictEqual(data(7), data(8));
});

test('every level leaves the free route open and keeps things on the track', () => {
  for (let level = 0; level < WH.LEVELS.length; level++) {
    const config = WH.levelConfig(level);
    for (let seed = 1; seed <= 60; seed++) {
      const world = WH.createWorld(seed, config);
      assert.ok(world.obstacles.length > 60, `level ${level} seed ${seed}`);
      assert.ok(world.ramps.length >= 4 && world.stars.length > 20);
      for (const o of world.obstacles) {
        assert.ok(Math.abs(o.x - world.safeX(o.d)) >= config.clearHalfWidth + o.radius);
        const open = world.course.channel(o.d, o.x);
        assert.ok(o.x >= open.lo && o.x <= open.hi, `obstacle off the snow, seed ${seed}`);
      }
      for (const r of world.ramps) {
        const open = world.course.channel(r.d, r.x);
        assert.ok(r.x - open.lo >= config.rampHalfWidth && open.hi - r.x >= config.rampHalfWidth,
          `ramp over the edge, level ${level} seed ${seed} at ${r.d}`);
        assert.ok(Math.abs(r.x - world.safeX(r.d)) > config.rampHalfWidth + 1);
      }
    }
  }
});

test('the free route is continuous, rideable and away from the edges', () => {
  for (let level = 0; level < WH.LEVELS.length; level++) {
    const config = WH.levelConfig(level);
    for (let seed = 1; seed <= 40; seed++) {
      const world = WH.createWorld(seed, config);
      for (let d = 0; d < config.courseLength; d += 0.25) {
        const x = world.safeX(d);
        assert.ok(Math.abs(world.safeX(d + 0.25) - x) < 0.25, `jump at ${d}, seed ${seed}`);
        const open = world.course.channel(d, x);
        assert.ok(x - open.lo > 3 && open.hi - x > 3, `edge at ${d}, seed ${seed}`);
      }
    }
  }
});

test('every mountain bends, changes width and splits around forest', () => {
  for (let level = 0; level < WH.LEVELS.length; level++) {
    const config = WH.levelConfig(level);
    for (let seed = 1; seed <= 20; seed++) {
      const { course } = WH.createWorld(seed, config);
      const mids = [];
      const halves = [];
      for (let d = 0; d < config.courseLength; d += 5) {
        mids.push(course.center(d));
        halves.push(course.half(d));
        assert.ok(Math.abs(course.center(d + 1) - course.center(d)) < config.bend * 1.01);
        assert.ok(Math.abs(course.half(d + 1) - course.half(d)) < 0.5);
      }
      assert.ok(Math.max(...mids) - Math.min(...mids) > 10, 'bends');
      assert.ok(Math.max(...halves) - Math.min(...halves) > 3, 'width');
      assert.ok(course.islands.length >= 1);
      for (const split of course.islands) {
        const d = (split.from + split.to) / 2;
        const forest = course.island(d);
        const left = course.channel(d, forest.x - forest.half - 1);
        const right = course.channel(d, forest.x + forest.half + 1);
        assert.ok(left.hi - left.lo >= 10 && right.hi - right.lo >= 10, 'both sides wide enough');
        assert.ok(split.from > 80 && split.to < config.courseLength - 40);
      }
    }
  }
  assert.strictEqual(WH.createCourse(3, c).center(300), 0, 'the plain settings stay straight');
});

test('both sides of a split can be ridden, and one has more stars', () => {
  const config = WH.levelConfig(0);
  const world = WH.createWorld(config.seed, config);
  const split = world.course.islands[0];
  const count = (side) => world.stars.filter((s) => s.d > split.from && s.d < split.to &&
    (s.x - world.course.center(s.d) - split.offset) * side > 0).length;
  assert.ok(count(split.rich) >= 6 && count(-split.rich) === 0);
  for (const side of [-1, 1]) {
    const sim = WH.createSimulation({ config, world: { ...world, obstacles: [] } });
    sim.state.d = split.from - 1;
    sim.state.x = world.course.center(split.from - 1) + side * 6;
    while (sim.state.d < split.to) sim.step(idle);
    const forest = world.course.island(split.to - 40);
    assert.ok(sim.state.d >= split.to && forest !== null);
  }
});

test('the edges follow the bends and push the rider back, also around split forest', () => {
  const config = WH.levelConfig(2);
  const world = { ...WH.createWorld(config.seed, config), obstacles: [], ramps: [] };
  for (const steer of [-1, 0, 1]) {
    const sim = WH.createSimulation({ config, world });
    let scraped = false;
    while (sim.state.status === 'riding') {
      const s = sim.step({ steer });
      const open = world.course.channel(s.d, s.x);
      const forest = world.course.island(s.d);
      assert.ok(s.x >= open.lo - 0.01 && s.x <= open.hi + 0.01, `off the snow at ${s.d}`);
      assert.ok(!forest || Math.abs(s.x - forest.x) >= forest.half - 0.01);
      scraped = scraped || s.scraping;
    }
    assert.ok(scraped);
    assert.strictEqual(sim.state.status, 'finished');
  }
});

test('scraping the edge costs speed', () => {
  const ride = (steer) => {
    const sim = emptyWorld();
    for (let i = 0; i < 600; i++) sim.step({ steer });
    return sim.state.speed;
  };
  assert.ok(ride(1) < ride(0) * 0.9);
});

test('the levels get longer and harder', () => {
  const [a, b, d] = [0, 1, 2].map(WH.levelConfig);
  assert.ok(a.courseLength < b.courseLength && b.courseLength < d.courseLength);
  const perMetre = (config) =>
    WH.createWorld(config.seed, config).obstacles.length / config.courseLength;
  assert.ok(perMetre(a) < perMetre(b) && perMetre(b) < perMetre(d));
});

test('a rider following the free route finishes every level without falling', () => {
  for (let level = 0; level < WH.LEVELS.length; level++) {
    const config = WH.levelConfig(level);
    for (let seed = 1; seed <= 25; seed++) {
      const state = run(WH.createSimulation({ config, seed }), followRoute);
      assert.strictEqual(state.status, 'finished', `level ${level} seed ${seed}`);
      assert.strictEqual(state.collisions, 0, `level ${level} seed ${seed}`);
    }
  }
});

test('on the game mountains the free route works and doing nothing does not', () => {
  for (let level = 0; level < WH.LEVELS.length; level++) {
    const config = WH.levelConfig(level);
    const guided = run(WH.createSimulation({ config }), followRoute);
    assert.strictEqual(guided.status, 'finished', config.name);
    assert.strictEqual(guided.collisions, 0, config.name);
    assert.strictEqual(run(WH.createSimulation({ config }), () => idle).status, 'crashed', config.name);
  }
});

test('the same actions give the same result', () => {
  const a = run(WH.createSimulation({ seed: 3 }), followRoute);
  const b = run(WH.createSimulation({ seed: 3 }), followRoute);
  assert.deepStrictEqual(a, b);
});

test('steering moves left and right', () => {
  for (const steer of [-1, 1]) {
    const sim = emptyWorld();
    for (let i = 0; i < 60; i++) sim.step({ steer });
    assert.strictEqual(Math.sign(sim.state.x), steer);
  }
});

test('tuck is faster than riding normally, and brake is slower', () => {
  const speedAfter = (action) => {
    const sim = emptyWorld();
    for (let i = 0; i < 240; i++) sim.step(action);
    return sim.state.speed;
  };
  assert.ok(speedAfter({ tuck: true }) > speedAfter(idle));
  assert.ok(speedAfter({ brake: true }) < speedAfter(idle));
  assert.strictEqual(speedAfter({ brake: true }), c.minSpeed);
});

test('the rider cannot leave the track', () => {
  const sim = emptyWorld();
  run(sim, () => ({ steer: 1 }));
  assert.ok(Math.abs(sim.state.x) <= c.halfWidth);
  assert.strictEqual(sim.state.status, 'finished');
});

test('a collision costs one life only once', () => {
  const sim = emptyWorld({ obstacles: [rock(10)] });
  run(sim, () => idle);
  assert.strictEqual(sim.state.collisions, 1);
  assert.strictEqual(sim.state.lives, c.lives - 1);
  assert.strictEqual(sim.state.status, 'finished');
});

test('losing every life ends the run', () => {
  const sim = emptyWorld({ obstacles: [rock(10), rock(60), rock(110), rock(160)] });
  run(sim, () => idle);
  assert.strictEqual(sim.state.status, 'crashed');
  assert.strictEqual(sim.state.lives, 0);
  assert.strictEqual(sim.state.finishBonus, 0);
  const frozen = sim.state.d;
  sim.step(idle);
  assert.strictEqual(sim.state.d, frozen);
});

test('a hop clears a rock but not a tree', () => {
  const ride = (thing) => {
    const sim = emptyWorld({ obstacles: [thing] });
    run(sim, (s) => ({ jump: s.state.d > thing.d - 7 && s.state.d < thing.d - 6 }));
    return sim.state.collisions;
  };
  assert.strictEqual(ride(rock(60)), 0);
  assert.strictEqual(ride(tree(60)), 1);
});

test('a ramp launches the rider higher than a hop and gives points', () => {
  const sim = emptyWorld({ ramps: [{ x: 0, d: 60 }] });
  let top = 0;
  run(sim, (s) => { top = Math.max(top, s.state.y); return idle; });
  assert.ok(top > 2);
  assert.strictEqual(sim.state.jumps, 1);
  assert.strictEqual(sim.state.trickPoints, c.rampPoints);
});

// Rides over a ramp (or hops) and chooses the keys by the time spent in the air.
function jumpRide(inAir, { hop = false, before = {} } = {}) {
  const sim = emptyWorld({ ramps: hop ? [] : [{ x: 0, d: 60 }] });
  let frames = 0;
  let jumped = false;
  for (let i = 0; i < 60 * 60 && !(jumped && !sim.state.airborne); i++) {
    const s = sim.state;
    if (s.airborne) { jumped = true; frames++; }
    sim.step(s.airborne ? inAir(frames) : { ...before, jump: hop && !jumped && s.d > 60 });
    if (s.airborne) jumped = true;
  }
  return { state: sim.state, frames };
}
const frames = (seconds) => Math.round(seconds / c.timeStep);
const air = jumpRide(() => ({})).frames;
const press = (kind, ...at) => (f) => ({ [kind]: at.some((start) => f >= start && f < start + 4) });
const fullTurn = frames(2 * Math.PI / c.spinRate);

test('a full spin scores a perfect landing', () => {
  const { state } = jumpRide((f) => ({ steer: f > 2 && f <= 2 + fullTurn ? 1 : 0 }));
  assert.strictEqual(state.badLandings, 0);
  assert.strictEqual(state.landing.quality, 'perfect');
  assert.strictEqual(state.trickPoints, c.rampPoints + 2 * c.halfTurnPoints + c.perfectPoints);
  assert.match(state.event.text, /Perfect! 360 spin/);
});

test('letting go in time always lands safely, however long the arrow was held', () => {
  for (const hop of [false, true]) {
    const total = jumpRide(() => ({}), { hop }).frames;
    for (let held = 0; held <= total - frames(0.4); held++) {
      const { state } = jumpRide((f) => ({ steer: f > 2 && f <= 2 + held ? 1 : 0 }), { hop });
      assert.strictEqual(state.badLandings, 0, `held ${held} frames, hop ${hop}`);
      assert.ok(['clean', 'perfect'].includes(state.landing.quality), `held ${held}`);
    }
  }
});

test('still holding the arrow with the board sideways at touchdown is a crooked landing', () => {
  const quarter = frames(Math.PI / 2 / c.spinRate);
  const { state } = jumpRide((f) => ({ steer: f > air - quarter ? 1 : 0 }));
  assert.strictEqual(state.badLandings, 1);
  assert.strictEqual(state.lives, c.lives - 1);
  assert.strictEqual(state.trickPoints, 0);
  assert.strictEqual(state.event.text, 'Crooked landing!');
});

test('an arrow already held at take-off does not spin until it is pressed again', () => {
  const sim = emptyWorld();
  for (let i = 0; i < 30; i++) sim.step({ steer: 1 });
  sim.step({ steer: 1, jump: true });
  for (let i = 0; i < 20; i++) sim.step({ steer: 1 });
  assert.ok(sim.state.airborne && sim.state.spin === 0);
  sim.step({});
  for (let i = 0; i < 10; i++) sim.step({ steer: 1 });
  assert.ok(sim.state.spin > 0.5);
});

test('one press makes one whole flip, forwards or backwards', () => {
  for (const [key, name, sign] of [['brake', 'Backflip', -1], ['tuck', 'Frontflip', 1]]) {
    let lowest = 0;
    const held = jumpRide((f) => { return { [key]: f > 3 }; });   // held all the way down
    const { state } = jumpRide(press(key, 4));
    for (const s of [state, held.state]) {
      assert.strictEqual(s.badLandings, 0, name);
      assert.strictEqual(s.trickPoints, c.rampPoints + c.flipPoints + c.perfectPoints, name);
      assert.match(s.event.text, new RegExp(name));
    }
    const sim = emptyWorld();
    sim.step({ jump: true });
    for (let i = 0; i < 30; i++) { sim.step({ [key]: i === 0 }); lowest = Math.min(lowest, sim.state.flip * sign); }
    assert.ok(lowest >= 0 && Math.abs(sim.state.flip) > 3, 'turns the expected way');
  }
});

test('keys already held at take-off do not flip', () => {
  const sim = emptyWorld({ ramps: [{ x: 0, d: 60 }] });
  run(sim, () => ({ tuck: true }));
  assert.strictEqual(sim.state.trickPoints, c.rampPoints);
  assert.strictEqual(sim.state.badLandings, 0);
});

test('two presses off a ramp make a double flip, and a hop has room for one', () => {
  const double = jumpRide(press('brake', 3, 14)).state;
  assert.strictEqual(double.trickPoints, c.rampPoints + 2 * c.flipPoints + c.perfectPoints);
  assert.match(double.event.text, /Double backflip/);
  const hop = jumpRide(press('brake', 4), { hop: true }).state;
  assert.strictEqual(hop.trickPoints, c.flipPoints + c.perfectPoints);
});

test('a flip started too late is a fall', () => {
  const { state } = jumpRide(press('brake', air - frames(0.3)));
  assert.strictEqual(state.badLandings, 1);
  assert.strictEqual(state.event.text, 'Flip not finished!');
});

test('a nearly finished flip is a sketchy landing: half points, slower, no life lost', () => {
  const late = frames((2 * Math.PI - 1.0) / c.flipRate);
  const { state } = jumpRide(press('brake', air - late));
  assert.strictEqual(state.landing.quality, 'sketchy');
  assert.strictEqual(state.lives, c.lives);
  assert.strictEqual(state.trickPoints, Math.round((c.rampPoints + c.flipPoints) / 2));
  assert.ok(state.speed < jumpRide(press('brake', 4)).state.speed * 0.8);
});

test('spinning and flipping in one jump scores more than both apart', () => {
  const { state } = jumpRide((f) => ({ brake: f > 3 && f < 8, steer: f > 3 && f <= 3 + fullTurn ? 1 : 0 }));
  assert.strictEqual(state.badLandings, 0);
  assert.strictEqual(state.trickPoints, c.rampPoints + c.perfectPoints +
    Math.round((c.flipPoints + 2 * c.halfTurnPoints) * c.comboFactor));
  assert.match(state.event.text, /Backflip \+ 360 spin/);
});

test('riders land clear of obstacles after a ramp', () => {
  let landed = 0;
  let hit = 0;
  for (let level = 0; level < WH.LEVELS.length; level++) {
    const config = WH.levelConfig(level);
    for (let seed = 1; seed <= 30; seed++) {
      const world = WH.createWorld(seed, config);
      for (const ramp of world.ramps) {
        const sim = WH.createSimulation({ config, world });
        Object.assign(sim.state, { d: ramp.d - 0.5, x: ramp.x, speed: 18 });
        for (let i = 0; i < 100; i++) sim.step({});
        landed++;
        if (sim.state.collisions) hit++;
      }
    }
  }
  assert.ok(hit / landed < 0.04, `${hit} of ${landed} hit something`);
});

test('stars are collected once, and high stars need a jump', () => {
  const ground = emptyWorld({ stars: [{ x: 0, d: 30, y: 0 }, { x: 0, d: 68, y: 2 }] });
  run(ground, () => idle);
  assert.strictEqual(ground.state.stars, 1);
  const jumping = emptyWorld({ ramps: [{ x: 0, d: 60 }], stars: [{ x: 0, d: 68, y: 2 }] });
  run(jumping, () => idle);
  assert.strictEqual(jumping.state.stars, 1);
});

test('score includes distance, stars, tricks, bonuses and penalties', () => {
  const sim = emptyWorld({ obstacles: [rock(10)], stars: [{ x: 0, d: 200, y: 0 }],
    ramps: [{ x: 0, d: 300 }] });
  const s = run(sim, () => ({ tuck: true }));
  assert.strictEqual(s.score, c.courseLength + c.starPoints + c.rampPoints +
    s.finishBonus + s.timeBonus - c.crashPenalty);
});

test('restart returns to the beginning on the same mountain', () => {
  const sim = WH.createSimulation();
  const obstacles = sim.world.obstacles;
  run(sim, () => idle);
  sim.reset();
  assert.strictEqual(sim.state.d, 0);
  assert.strictEqual(sim.state.lives, c.lives);
  assert.strictEqual(sim.state.score, 0);
  assert.strictEqual(sim.state.hit.size + sim.state.taken.size, 0);
  assert.strictEqual(sim.world.obstacles, obstacles);
});
