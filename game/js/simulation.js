// Game rules and physics. No drawing and no keyboard code here, so the same
// rules are used to play the game and to train the AI rider without a screen.
(function (root) {
  const WH = root.WH || (root.WH = {});
  if (typeof require !== 'undefined') require('./world.js');

  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

  // Shortest distance from point (px, py) to the line segment a-b.
  function distanceToSegment(px, py, ax, ay, bx, by) {
    const dx = bx - ax;
    const dy = by - ay;
    const lengthSq = dx * dx + dy * dy;
    const t = lengthSq ? clamp(((px - ax) * dx + (py - ay) * dy) / lengthSq, 0, 1) : 0;
    return Math.hypot(px - ax - t * dx, py - ay - t * dy);
  }

  // Index of the first item (sorted by distance) at or after "d".
  WH.firstFrom = function (list, d) {
    let low = 0;
    let high = list.length;
    while (low < high) {
      const middle = (low + high) >> 1;
      if (list[middle].d < d) low = middle + 1;
      else high = middle;
    }
    return low;
  };

  // Height of a ramp surface under the point (x, d); 0 away from ramps.
  WH.rampHeightAt = function (world, config, x, d) {
    for (const r of world.ramps) {
      const along = d - (r.d - config.rampLength);
      if (along >= 0 && along <= config.rampLength &&
          Math.abs(x - r.x) <= config.rampHalfWidth) {
        return config.rampHeight * along / config.rampLength;
      }
    }
    return 0;
  };

  WH.createSimulation = function (options) {
    const c = (options && options.config) || WH.CONFIG;
    const seed = options && options.seed !== undefined ? options.seed : c.seed;
    const world = (options && options.world) || WH.createWorld(seed, c);
    const course = world.course || (world.course = WH.createCourse(seed, c));
    let state;

    function reset() {
      state = {
        status: 'riding',   // 'riding', 'finished' or 'crashed' (no lives left)
        x: 0, d: 0, heading: 0, speed: c.startSpeed,
        y: 0, vy: 0, airborne: false, spin: 0, offRamp: false,
        time: 0, lives: c.lives, collisions: 0, badLandings: 0,
        downTimer: 0, safeTimer: 0,
        scraping: false,    // touching the edge of the trail
        hit: new Set(), taken: new Set(),
        stars: 0, jumps: 0, trickPoints: 0,
        event: null,        // last thing worth announcing: { id, text }
        score: 0, finishBonus: 0, timeBonus: 0
      };
      return state;
    }

    function announce(text) {
      state.event = { id: (state.event ? state.event.id : 0) + 1, text };
    }

    function updateScore() {
      state.score = Math.max(0, Math.floor(state.d) + state.stars * c.starPoints +
        state.trickPoints + state.finishBonus + state.timeBonus -
        (state.collisions + state.badLandings) * c.crashPenalty);
    }

    function fall() {
      state.lives--;
      state.speed = 0;
      state.heading = 0;
      state.airborne = false;
      state.y = 0;
      state.vy = 0;
      state.spin = 0;
      if (state.lives <= 0) state.status = 'crashed';
      else state.downTimer = c.crashStopTime;
    }

    function land() {
      const halfTurns = Math.round(state.spin / Math.PI);
      const crooked = Math.abs(state.spin - halfTurns * Math.PI);
      if (crooked > c.landingTolerance) {
        state.badLandings++;
        announce('Crooked landing!');
        fall();
        return;
      }
      let points = state.offRamp ? c.rampPoints : 0;
      const turns = Math.abs(halfTurns);
      points += turns * c.halfTurnPoints;
      if (points > 0) {
        state.trickPoints += points;
        announce(`${turns ? `${turns * 180} spin` : 'Ramp jump'} +${points}`);
      }
      state.airborne = false;
      state.y = 0;
      state.vy = 0;
      state.spin = 0;
    }

    // action: { steer: -1 | 0 | 1, tuck: boolean, brake: boolean, jump: boolean }
    function step(action) {
      if (state.status !== 'riding') return state;
      const dt = c.timeStep;
      state.time += dt;

      if (state.downTimer > 0) {
        state.downTimer -= dt;
        if (state.downTimer <= 0) {
          state.speed = c.startSpeed;
          state.safeTimer = c.safeTime;
        }
        return state;
      }
      state.safeTimer = Math.max(0, state.safeTimer - dt);

      const a = action || {};
      const steer = clamp(a.steer || 0, -1, 1);

      if (!state.airborne && a.jump) {
        state.airborne = true;
        state.offRamp = false;
        state.vy = c.jumpSpeed;
        state.jumps++;
      }

      if (state.airborne) {
        // in the air, steering spins the board; the flight path does not change
        state.spin += steer * c.spinRate * dt;
        state.speed = Math.max(c.minSpeed, state.speed - c.drag * state.speed * state.speed * dt);
      } else {
        if (steer !== 0) {
          state.heading += steer * c.turnRate * dt;
        } else {
          const back = Math.min(Math.abs(state.heading), c.centerRate * dt);
          state.heading -= Math.sign(state.heading) * back;
        }
        state.heading = clamp(state.heading, -c.maxHeading, c.maxHeading);

        const tuck = Boolean(a.tuck && !a.brake);
        const drag = tuck ? c.tuckDrag : c.drag;
        let acceleration = c.gravity * Math.sin(c.slope) * Math.cos(state.heading) -
          c.friction - drag * state.speed * state.speed;
        if (a.brake) acceleration -= c.brakeForce;
        state.speed = Math.max(c.minSpeed, state.speed + acceleration * dt);
      }

      const oldX = state.x;
      const oldD = state.d;
      state.x += Math.sin(state.heading) * state.speed * dt;
      state.d += Math.cos(state.heading) * state.speed * dt;

      // Soft walls at the edges of the trail and around forest in the middle of it.
      const open = course.channel(state.d, state.x);
      const wall = state.x < open.lo ? 'lo' : state.x > open.hi ? 'hi' : null;
      if (wall) {
        state.x = open[wall];
        // turn the board along the edge, and slow down (most on first contact)
        const next = course.channel(state.d + 1, state.x)[wall];
        state.heading = clamp(Math.atan(next - open[wall]), -c.maxHeading, c.maxHeading);
        const kept = state.scraping ? c.scrape : 0.97;
        state.speed = Math.max(c.minSpeed, state.speed * kept);
      }
      state.scraping = Boolean(wall);

      if (!state.airborne) {
        for (const r of world.ramps) {       // reaching the lip of a ramp
          if (oldD < r.d && state.d >= r.d && Math.abs(state.x - r.x) <= c.rampHalfWidth) {
            state.airborne = true;
            state.offRamp = true;
            state.jumps++;
            state.y = c.rampHeight;
            state.vy = c.rampLift + c.rampSpeedLift * state.speed;
          }
        }
      } else {
        state.vy -= c.gravity * dt;
        state.y += state.vy * dt;
        if (state.y <= 0 && state.vy < 0) {
          land();
          if (state.status !== 'riding' || state.downTimer > 0) {
            updateScore();
            return state;
          }
        }
      }

      for (let i = WH.firstFrom(world.stars, oldD - 2); i < world.stars.length; i++) {
        const s = world.stars[i];
        if (s.d > state.d + 2) break;
        if (state.taken.has(s) || Math.abs(state.y - s.y) > 1.3) continue;
        if (distanceToSegment(s.x, s.d, oldX, oldD, state.x, state.d) < 1.3) {
          state.taken.add(s);
          state.stars++;
        }
      }

      if (state.safeTimer === 0) {
        for (let i = WH.firstFrom(world.obstacles, oldD - 3); i < world.obstacles.length; i++) {
          const o = world.obstacles[i];
          if (o.d > state.d + 3) break;
          // jumping clears an obstacle when high enough (their tops are narrow)
          if (state.hit.has(o) || state.y > o.height * 0.75) continue;
          if (distanceToSegment(o.x, o.d, oldX, oldD, state.x, state.d) <
              o.radius + c.riderRadius) {
            state.hit.add(o);
            state.collisions++;
            fall();
            break;
          }
        }
      }

      if (state.status === 'riding' && state.d >= c.courseLength) {
        state.d = c.courseLength;
        state.status = 'finished';
        state.airborne = false;
        state.y = 0;
        state.spin = 0;
        state.finishBonus = c.finishBonus;
        state.timeBonus = Math.max(0,
          Math.round((c.parTime - state.time) * c.timeBonusPerSecond));
      }
      updateScore();
      return state;
    }

    reset();
    return {
      config: c,
      world,
      step,
      reset,
      get state() { return state; }
    };
  };

  if (typeof module !== 'undefined') module.exports = WH;
})(typeof globalThis !== 'undefined' ? globalThis : this);
