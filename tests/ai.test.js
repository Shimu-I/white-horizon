const test = require('node:test');
const assert = require('node:assert');
const { WH, train, evaluate, pilots } = require('../training/qlearning.js');
require('../game/js/ai-model.js');
const report = require('../training/results/qlearning.json');

const { ai, AI_MODEL } = WH;
const trained = AI_MODEL.stages.at(-1);

test('what the AI sees is always a valid state, and mirroring twice changes nothing', () => {
  const sim = WH.createSimulation();
  for (let i = 0; i < 2000 && sim.state.status === 'riding'; i++) {
    sim.step({ steer: i % 200 < 100 ? 1 : -1 });
    const state = ai.observe(sim);
    assert.ok(Number.isInteger(state) && state >= 0 && state < ai.STATES);
    assert.strictEqual(ai.mirror(ai.mirror(state)), state);
  }
});

test('mirroring swaps left and right', () => {
  const see = (side) => {
    const sim = WH.createSimulation();
    sim.world.obstacles.length = 0;
    sim.world.obstacles.push({ type: 'tree', x: side * 1.7, d: 8, radius: 0.5, size: 1, height: 3.5 });
    return [ai.observe(sim), ai.seeLanes(sim)];
  };
  assert.strictEqual(ai.mirror(see(-1)[0]), see(1)[0]);
  assert.deepStrictEqual(see(-1)[1], see(1)[1].reverse());
});

test('the AI keeps the board straight in the air', () => {
  const pilot = ai.createPilot('0'.repeat(ai.STATES));
  const sim = WH.createSimulation();
  assert.strictEqual(pilot(sim).steer, -1);
  sim.state.airborne = true;
  assert.strictEqual(pilot(sim).steer, 0);
});

test('training with the same seed gives the same model', () => {
  const a = train({ episodes: 60, seed: 5 });
  const b = train({ episodes: 60, seed: 5 });
  assert.strictEqual(a.policy, b.policy);
  assert.deepStrictEqual(a.curve, b.curve);
  assert.notStrictEqual(a.policy, train({ episodes: 60, seed: 6 }).policy);
});

test('every saved stage has one entry per state', () => {
  assert.strictEqual(AI_MODEL.stages.length, 3);
  for (const stage of AI_MODEL.stages) {
    assert.strictEqual(stage.policy.length, ai.STATES);
    assert.match(stage.policy, /^[0-3.]+$/);
  }
});

test('the saved results match the saved model', () => {
  const seeds = Array.from({ length: report.testRunsPerLevel },
    (_, i) => report.settings.testSeedFrom + i);
  const measured = evaluate(pilots.policy(trained.policy),
    { level: 1, seeds, length: report.settings.courseLength });
  assert.deepStrictEqual(measured, report.runs[0].evaluation[1].unseen);
});

test('the trained AI is far better than riding straight on unseen mountains', () => {
  WH.LEVELS.forEach((level, i) => {
    const learned = report.runs[0].evaluation[i].unseen;
    const straight = report.baselines.straight[i].unseen;
    assert.ok(learned.completionRate > 0.7, level.name);
    assert.ok(learned.fallsPerKm * 3 < straight.fallsPerKm, level.name);
  });
});

test('the AI used in the game can ride the full game mountains', () => {
  WH.LEVELS.forEach((level, i) => {
    const config = WH.levelConfig(i);
    const sim = WH.createSimulation({ config });
    const pilot = ai.createPilot(trained.policy);
    while (sim.state.status === 'riding') sim.step(pilot(sim));
    console.log(`${level.name}: ${sim.state.status} at ${Math.round(sim.state.d)} m, ` +
      `${sim.state.collisions} collisions, ${sim.state.time.toFixed(1)} s`);
    // One run on a long mountain is only a smoke check; the measured results are on many unseen
    // mountains (training/results). The easy mountain must be finished, the others partly.
    if (i === 0) assert.strictEqual(sim.state.status, 'finished', level.name);
    assert.ok(sim.state.d > config.courseLength * 0.25, level.name);
  });
});
