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

test('a full spin scores and a crooked landing costs a life', () => {
  const ride = (spinFor) => {
    const sim = emptyWorld({ ramps: [{ x: 0, d: 60 }] });
    let air = 0;
    run(sim, (s) => {
      if (s.state.airborne) air++;
      return { steer: s.state.airborne && air <= spinFor ? 1 : 0 };
    });
    return sim.state;
  };
  const full = Math.round(2 * Math.PI / c.spinRate / c.timeStep);   // frames for 360
  const clean = ride(full);
  assert.strictEqual(clean.badLandings, 0);
  assert.strictEqual(clean.trickPoints, c.rampPoints + 2 * c.halfTurnPoints);
  const crooked = ride(Math.round(full / 4));
  assert.strictEqual(crooked.badLandings, 1);
  assert.strictEqual(crooked.lives, c.lives - 1);
  assert.strictEqual(crooked.trickPoints, 0);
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
