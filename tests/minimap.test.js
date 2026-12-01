const test = require('node:test');
const assert = require('node:assert');
const WH = require('../game/js/minimap.js');

// Stands in for the 2D canvas and checks that only real numbers are drawn.
function fakeCanvas() {
  const calls = [];
  const context = new Proxy({}, {
    get: (target, name) => (name in target ? target[name] : (...values) => {
      calls.push([name, values]);
      for (const v of values) if (typeof v === 'number') assert.ok(Number.isFinite(v), name);
    })
  });
  return { clientWidth: 150, clientHeight: 210, width: 0, height: 0, getContext: () => context, calls };
}

test('the map puts the rider in the middle and the way ahead above', () => {
  const config = WH.levelConfig(0);
  const course = WH.createCourse(config.seed, config);
  const view = WH.mapView(course, 300, 150, 210);
  assert.ok(Math.abs(view.x(course.center(300)) - (150 - 14) / 2) < 1e-9);
  assert.ok(view.y(400) < view.y(300) && view.y(300) < 210);
  assert.ok(view.y(view.to) > -1e-9 && view.y(view.from) < 210 + 1e-9);
});

test('the map draws every part of a mountain, with one or two riders', () => {
  const config = WH.levelConfig(2);
  const you = WH.createSimulation({ config });
  const rival = WH.createSimulation({ config, world: you.world });
  const canvas = fakeCanvas();
  const map = WH.createMinimap(canvas);
  const split = you.world.course.islands[0];
  for (const d of [0, split.from, config.courseLength]) {
    you.state.d = d;
    map.draw({ world: you.world, config, you: you.state, rival: rival.state });
    map.draw({ world: you.world, config, you: null, rival: rival.state });
  }
  rival.state.d = config.courseLength;       // far off the map
  you.state.d = 100;
  map.draw({ world: you.world, config, you: you.state, rival: rival.state });
  assert.ok(canvas.calls.some(([name]) => name === 'fillText'), 'the distance to the AI is written');
  assert.ok(canvas.calls.filter(([name]) => name === 'arc').length > 50);
});
