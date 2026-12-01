// Q-learning: the training and the measuring. Used by train.js and by the tests.
const WH = require('../game/js/agent.js');
const { ACTIONS, MIRROR_ACTION, STATES, DECIDE_EVERY, observe, mirror } = WH.ai;

const SETTINGS = Object.freeze({
  seed: 1,
  episodes: 100000,
  courseLength: 600,
  gamma: 0.97,                 // how much future reward counts
  alphaStart: 0.25,            // learning rate, shrinking during training
  alphaEnd: 0.02,
  epsilonStart: 1.0,           // share of random actions, shrinking during training
  epsilonEnd: 0.02,
  epsilonFraction: 0.6,        // part of the training over which it shrinks
  reward: Object.freeze({
    perMetre: 0.1, fall: -30, edge: -0.5, turn: -0.03, finish: 10
  }),
  trainingSeedFrom: 1000,      // training mountains use seeds from here ...
  testSeedFrom: 900000         // ... testing uses mountains never trained on
});

const trainingConfig = (level, length) =>
  Object.freeze(Object.assign({}, WH.levelConfig(level), { courseLength: length }));

// Makes the game advance by one decision and returns the reward for it.
function decide(sim, action, reward) {
  const s = sim.state;
  const before = s.d;
  const falls = s.collisions + s.badLandings;
  for (let i = 0; i < DECIDE_EVERY && s.status === 'riding'; i++) {
    sim.step(s.airborne ? ACTIONS[1] : ACTIONS[action]);
    if (s.downTimer > 0) break;
  }
  const fell = s.collisions + s.badLandings > falls;
  let value = (s.d - before) * reward.perMetre;
  if (fell) value += reward.fall;
  const open = sim.world.course.channel(s.d, s.x);
  if (Math.min(s.x - open.lo, open.hi - s.x) < 1) value += reward.edge;
  if (action === 0 || action === 2) value += reward.turn;
  if (s.status === 'finished') value += reward.finish;
  // wait while the rider is on the ground after a fall
  while (s.status === 'riding' && (s.downTimer > 0 || s.airborne)) sim.step(ACTIONS[1]);
  return { value, fell };
}

function best(q, state) {
  let action = 1;                       // straight wins ties
  for (let a = 0; a < ACTIONS.length; a++) {
    if (q[state * 4 + a] > q[state * 4 + action]) action = a;
  }
  return action;
}

function policyOf(q, visits) {
  let text = '';
  for (let s = 0; s < STATES; s++) text += visits[s] ? best(q, s) : '.';
  return text;
}

// snapshots: episode numbers after which the policy is saved
function train(options = {}) {
  const set = Object.assign({}, SETTINGS, options);
  const random = WH.createRandom(set.seed);
  const q = new Float64Array(STATES * ACTIONS.length);
  const visits = new Uint32Array(STATES);
  const snapshots = {};
  const curve = [];
  let total = 0;
  let metres = 0;
  const window = Math.max(1, Math.floor(set.episodes / 100));

  for (let episode = 0; episode < set.episodes; episode++) {
    const progress = episode / set.episodes;
    const alpha = set.alphaStart + (set.alphaEnd - set.alphaStart) * progress;
    const epsilon = Math.max(set.epsilonEnd, set.epsilonStart +
      (set.epsilonEnd - set.epsilonStart) * progress / set.epsilonFraction);
    const config = trainingConfig(Math.floor(random() * 3), set.courseLength);
    const seed = set.trainingSeedFrom + Math.floor(random() * 100000);
    const sim = WH.createSimulation({ config, seed });
    let state = observe(sim);
    let reward = 0;

    while (sim.state.status === 'riding') {
      const action = random() < epsilon ? Math.floor(random() * ACTIONS.length) : best(q, state);
      const result = decide(sim, action, set.reward);
      const next = observe(sim);
      reward += result.value;
      // after a fall the old situation has ended, so nothing is added from the next one
      const done = result.fell || sim.state.status !== 'riding';
      const target = result.value + (done ? 0 : set.gamma * q[next * 4 + best(q, next)]);
      // learn the situation and its mirror image
      for (const [s, a] of [[state, action], [mirror(state), MIRROR_ACTION[action]]]) {
        q[s * 4 + a] += alpha * (target - q[s * 4 + a]);
        visits[s]++;
      }
      state = next;
    }

    total += reward;
    metres += sim.state.d;
    if ((episode + 1) % window === 0) {
      curve.push({ episode: episode + 1, reward: +(total / window).toFixed(2),
        distance: +(metres / window).toFixed(1) });
      total = 0;
      metres = 0;
    }
    if (set.snapshots && set.snapshots.includes(episode + 1)) {
      snapshots[episode + 1] = policyOf(q, visits);
    }
  }
  return { settings: set, q, visits, policy: policyOf(q, visits), snapshots, curve };
}

// Rides test mountains and measures the results. "choose" returns an action number.
function evaluate(choose, { level, seeds, length, reward = SETTINGS.reward }) {
  const config = length ? trainingConfig(level, length) : WH.levelConfig(level);
  let finished = 0;
  let falls = 0;
  let metres = 0;
  let share = 0;
  let total = 0;
  for (const seed of seeds) {
    const sim = WH.createSimulation({ config, seed });
    while (sim.state.status === 'riding') total += decide(sim, choose(sim), reward).value;
    const s = sim.state;
    if (s.status === 'finished') finished++;
    falls += s.collisions + s.badLandings;
    metres += s.d;
    share += s.d / config.courseLength;
  }
  const round = (v) => +v.toFixed(3);
  return {
    runs: seeds.length,
    completionRate: round(finished / seeds.length),
    averageDistanceShare: round(share / seeds.length),
    averageDistance: round(metres / seeds.length),
    fallsPerKm: round(falls / (metres / 1000)),
    averageReward: round(total / seeds.length)
  };
}

const pilots = {
  policy: (text) => (sim) => {
    const letter = text[observe(sim)];
    return letter === '.' ? 1 : Number(letter);
  },
  straight: () => () => 1,
  // follows the trail and keeps off its edges, but does not look for obstacles
  trail: () => (sim) => {
    const edge = WH.ai.nearEdge(sim);
    if (edge !== 1) return edge === 0 ? 2 : 0;
    const b = WH.ai.bearing(sim);
    return b < -0.12 ? 0 : b > 0.12 ? 2 : 1;
  },
  random: (seed) => {
    const random = WH.createRandom(seed);
    return () => Math.floor(random() * ACTIONS.length);
  }
};

module.exports = { WH, SETTINGS, train, evaluate, pilots, decide };
