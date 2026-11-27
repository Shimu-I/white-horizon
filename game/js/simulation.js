// Game rules and physics. No drawing and no keyboard code here, so the same
// rules can later be used to train an AI rider without a screen.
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

  WH.createSimulation = function (options) {
    const c = (options && options.config) || WH.CONFIG;
    const seed = options && options.seed !== undefined ? options.seed : c.seed;
    const world = WH.createWorld(seed, c);
    let state;

    function reset() {
      state = {
        status: 'riding',   // 'riding', 'finished' or 'crashed' (no lives left)
        x: 0, d: 0, heading: 0, speed: c.startSpeed,
        time: 0, lives: c.lives, collisions: 0,
        downTimer: 0, safeTimer: 0,
        hit: new Set(),
        score: 0, finishBonus: 0, timeBonus: 0
      };
      return state;
    }

    function updateScore() {
      state.score = Math.max(0, Math.floor(state.d) + state.finishBonus +
        state.timeBonus - state.collisions * c.crashPenalty);
    }

    // action: { steer: -1 | 0 | 1, tuck: boolean, brake: boolean }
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

      const steer = clamp((action && action.steer) || 0, -1, 1);
      if (steer !== 0) {
        state.heading += steer * c.turnRate * dt;
      } else {
        const back = Math.min(Math.abs(state.heading), c.centerRate * dt);
        state.heading -= Math.sign(state.heading) * back;
      }
      state.heading = clamp(state.heading, -c.maxHeading, c.maxHeading);

      const tuck = Boolean(action && action.tuck && !action.brake);
      const drag = tuck ? c.tuckDrag : c.drag;
      let acceleration = c.gravity * Math.sin(c.slope) * Math.cos(state.heading) -
        c.friction - drag * state.speed * state.speed;
      if (action && action.brake) acceleration -= c.brakeForce;
      state.speed = Math.max(c.minSpeed, state.speed + acceleration * dt);

      const oldX = state.x;
      const oldD = state.d;
      state.x += Math.sin(state.heading) * state.speed * dt;
      state.d += Math.cos(state.heading) * state.speed * dt;

      if (Math.abs(state.x) > c.halfWidth) {   // soft wall at the track edge
        state.x = Math.sign(state.x) * c.halfWidth;
        state.heading = 0;
        state.speed = Math.max(c.minSpeed, state.speed * 0.97);
      }

      if (state.safeTimer === 0) {
        for (const o of world.obstacles) {
          if (o.d < oldD - 3) continue;
          if (o.d > state.d + 3) break;        // obstacles are sorted by distance
          if (state.hit.has(o)) continue;
          if (distanceToSegment(o.x, o.d, oldX, oldD, state.x, state.d) <
              o.radius + c.riderRadius) {
            state.hit.add(o);
            state.collisions++;
            state.lives--;
            state.speed = 0;
            state.heading = 0;
            if (state.lives <= 0) state.status = 'crashed';
            else state.downTimer = c.crashStopTime;
            break;
          }
        }
      }

      if (state.status === 'riding' && state.d >= c.courseLength) {
        state.d = c.courseLength;
        state.status = 'finished';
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
