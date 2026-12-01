// Trains the Q-learning rider, measures it and saves everything.
//   node training/train.js              full run (a few minutes)
//   node training/train.js --check      repeat the run for seed 1 and compare with the saved model
// The same code, settings and seed give the same model.
const fs = require('node:fs');
const path = require('node:path');
const { WH, SETTINGS, train, evaluate, pilots } = require('./qlearning.js');

const root = path.join(__dirname, '..');
const results = path.join(__dirname, 'results');
const SEEDS = [1, 2, 3];                 // three separate training runs
const SNAPSHOTS = [500, 5000];             // saved moments that can be watched in the game
const TEST_RUNS = 200;
const testSeeds = Array.from({ length: TEST_RUNS }, (_, i) => SETTINGS.testSeedFrom + i);

function measure(makePilot) {
  return WH.LEVELS.map((level, index) => ({
    level: level.name,
    // new random mountains of this difficulty, never used for training
    unseen: evaluate(makePilot(), { level: index, seeds: testSeeds, length: SETTINGS.courseLength }),
    // the full mountain that is in the game (also never used for training)
    gameMountain: evaluate(makePilot(), { level: index, seeds: [WH.levelConfig(index).seed] })
  }));
}

function chart(curves) {
  const W = 760; const H = 360; const left = 60; const bottom = 46; const top = 34;
  const all = curves.flatMap((c) => c.points.map((p) => p.reward));
  const low = Math.floor(Math.min(...all) / 20) * 20;
  const high = Math.ceil(Math.max(...all) / 20) * 20;
  const x = (e) => left + (e / SETTINGS.episodes) * (W - left - 20);
  const y = (r) => top + (1 - (r - low) / (high - low)) * (H - top - bottom);
  const colors = ['#1565c0', '#ef6c00', '#00897b'];
  let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" font-family="sans-serif" font-size="12" fill="#12263a">` +
    `<rect width="${W}" height="${H}" fill="#fff"/><text x="${left}" y="20" font-size="15" font-weight="bold">Q-learning: average reward per training episode</text>`;
  for (let r = low; r <= high; r += 20) {
    s += `<line x1="${left}" x2="${W - 20}" y1="${y(r)}" y2="${y(r)}" stroke="#dde5ee"/><text x="${left - 8}" y="${y(r) + 4}" text-anchor="end">${r}</text>`;
  }
  for (let i = 0; i <= 5; i++) {
    const e = (SETTINGS.episodes * i) / 5;
    s += `<text x="${x(e)}" y="${H - bottom + 18}" text-anchor="middle">${e}</text>`;
  }
  s += `<text x="${(left + W) / 2}" y="${H - 8}" text-anchor="middle">Training episodes</text>`;
  curves.forEach((c, i) => {
    s += `<polyline fill="none" stroke="${colors[i]}" stroke-width="1.8" points="${c.points.map((p) => `${x(p.episode).toFixed(1)},${y(p.reward).toFixed(1)}`).join(' ')}"/>`;
    s += `<rect x="${W - 190}" y="${H - bottom - 70 + i * 18}" width="14" height="4" fill="${colors[i]}"/><text x="${W - 170}" y="${H - bottom - 64 + i * 18}">training seed ${c.seed}</text>`;
  });
  return `${s}</svg>\n`;
}

const modelFile = path.join(root, 'game', 'js', 'ai-model.js');

if (process.argv.includes('--check')) {
  require(modelFile);
  const again = train({ seed: SEEDS[0] });
  const same = again.policy === WH.AI_MODEL.stages.at(-1).policy;
  console.log(same ? 'Reproduced: the new model equals the saved model.'
    : 'DIFFERENT: the new model does not equal the saved model.');
  process.exit(same ? 0 : 1);
}

fs.mkdirSync(results, { recursive: true });
const runs = SEEDS.map((seed) => {
  const started = Date.now();
  const run = train({ seed, snapshots: SNAPSHOTS });
  run.seconds = +((Date.now() - started) / 1000).toFixed(1);
  console.log(`seed ${seed}: trained ${SETTINGS.episodes} episodes in ${run.seconds} s`);
  return run;
});

const report = {
  algorithm: 'Tabular Q-learning with mirrored experience',
  nodeVersion: process.version,
  settings: Object.assign({}, SETTINGS, { seed: undefined }),
  states: WH.ai.STATES,
  actions: ['left', 'straight', 'right', 'brake'],
  testRunsPerLevel: TEST_RUNS,
  baselines: {
    straight: measure(() => pilots.straight()),
    followTrail: measure(() => pilots.trail()),
    random: measure(() => pilots.random(7))
  },
  runs: runs.map((run) => ({
    trainingSeed: run.settings.seed,
    trainingSeconds: run.seconds,
    statesPractised: run.visits.filter((v) => v > 0).length,
    evaluation: measure(() => pilots.policy(run.policy)),
    stages: SNAPSHOTS.map((n) => ({
      episodes: n, evaluation: measure(() => pilots.policy(run.snapshots[n]))
    })),
    curve: run.curve
  }))
};
fs.writeFileSync(path.join(results, 'qlearning.json'), JSON.stringify(report, null, 1) + '\n');

// The learned values of the model used in the game (practised states only).
const main = runs[0];
const table = {};
for (let s = 0; s < WH.ai.STATES; s++) {
  if (main.visits[s]) table[s] = Array.from(main.q.slice(s * 4, s * 4 + 4), (v) => +v.toFixed(3));
}
fs.writeFileSync(path.join(results, `q-table-seed${SEEDS[0]}.json`), JSON.stringify(table) + '\n');

// The model for the game always comes from the first seed, not from the best-looking run.
const summary = report.runs[0].evaluation;
const model = {
  stages: [
    ...SNAPSHOTS.map((n, i) => ({ name: i === 0 ? 'Beginner' : 'Improving', episodes: n,
      policy: main.snapshots[n], results: report.runs[0].stages[i].evaluation })),
    { name: 'Trained', episodes: SETTINGS.episodes, policy: main.policy, results: summary }
  ].map((s) => ({ name: s.name, episodes: s.episodes,
    finishShare: s.results.map((r) => r.unseen.completionRate), policy: s.policy }))
};
fs.writeFileSync(modelFile, `// Generated by training/train.js. Do not edit.
(function (root) {
  const WH = root.WH || (root.WH = {});
  WH.AI_MODEL = ${JSON.stringify(model)};
  if (typeof module !== 'undefined') module.exports = WH;
})(typeof globalThis !== 'undefined' ? globalThis : this);
`);

fs.mkdirSync(path.join(root, 'docs', 'images'), { recursive: true });
fs.writeFileSync(path.join(root, 'docs', 'images', 'qlearning-reward.svg'),
  chart(runs.map((r) => ({ seed: r.settings.seed, points: r.curve }))));

const row = (name, list) => list.forEach((r) => console.log(
  `${name.padEnd(12)} ${r.level.padEnd(13)} unseen: finish ${(r.unseen.completionRate * 100).toFixed(1)}% ` +
  `falls/km ${r.unseen.fallsPerKm} dist ${r.unseen.averageDistance} reward ${r.unseen.averageReward} | ` +
  `game: ${(r.gameMountain.averageDistanceShare * 100).toFixed(0)}% falls/km ${r.gameMountain.fallsPerKm}`));
row('straight', report.baselines.straight);
row('trail', report.baselines.followTrail);
row('random', report.baselines.random);
report.runs.forEach((r) => {
  r.stages.forEach((s) => row(`s${r.trainingSeed} @${s.episodes}`, s.evaluation));
  row(`seed ${r.trainingSeed} final`, r.evaluation);
});
