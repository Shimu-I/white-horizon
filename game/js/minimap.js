// The corner map: the trail ahead with its bends and splits, what is on it, both
// riders, and a thin line showing how far down the mountain they are.
(function (root) {
  const WH = root.WH || (root.WH = {});
  if (typeof require !== 'undefined') require('./simulation.js');

  const BEHIND = 35;       // metres shown behind the rider ...
  const AHEAD = 230;       // ... and ahead
  const ACROSS = 96;       // metres shown from side to side
  const BAR = 14;          // pixels kept on the right for the progress line

  // Where a point of the mountain appears on a map of the given size.
  WH.mapView = function (course, d, width, height) {
    const middle = course.center(d);
    const across = (width - BAR) / ACROSS;
    const down = height / (BEHIND + AHEAD);
    return {
      from: d - BEHIND, to: d + AHEAD, across, down,
      x: (x) => (width - BAR) / 2 + (x - middle) * across,
      y: (at) => height - (at - d + BEHIND) * down
    };
  };

  WH.createMinimap = function (canvas) {
    const g = canvas.getContext('2d');

    function dot(x, y, r, color) {
      g.fillStyle = color;
      g.beginPath();
      g.arc(x, y, r, 0, Math.PI * 2);
      g.fill();
    }

    // The area between two lines running down the mountain.
    function ribbon(view, from, to, left, right, color) {
      if (to <= from) return;
      const steps = Math.ceil((to - from) / 4);
      const at = (i) => from + ((to - from) * i) / steps;
      g.fillStyle = color;
      g.beginPath();
      for (let i = 0; i <= steps; i++) g.lineTo(view.x(left(at(i))), view.y(at(i)));
      for (let i = steps; i >= 0; i--) g.lineTo(view.x(right(at(i))), view.y(at(i)));
      g.closePath();
      g.fill();
    }

    // An arrow head showing a rider and the way the board points.
    function arrow(x, y, angle, color) {
      g.save();
      g.translate(x, y);
      g.rotate(angle);
      g.beginPath();
      g.moveTo(0, -7);
      g.lineTo(5, 5);
      g.lineTo(0, 2);
      g.lineTo(-5, 5);
      g.closePath();
      g.fillStyle = color;
      g.strokeStyle = '#fff';
      g.lineWidth = 2;
      g.stroke();
      g.fill();
      g.restore();
    }

    // view: { world, config, you, rival }: you and rival are rider states or null
    function draw({ world, config, you, rival }) {
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      if (!width || !height) return;
      const ratio = Math.min(root.devicePixelRatio || 1, 2);
      if (canvas.width !== Math.round(width * ratio)) {
        canvas.width = Math.round(width * ratio);
        canvas.height = Math.round(height * ratio);
      }
      g.setTransform(ratio, 0, 0, ratio, 0, 0);
      g.clearRect(0, 0, width, height);

      const main = you || rival;
      const course = world.course;
      const view = WH.mapView(course, main.d, width, height);
      const seen = (list) => {
        const out = [];
        for (let i = WH.firstFrom(list, view.from); i < list.length && list[i].d <= view.to; i++) {
          out.push(list[i]);
        }
        return out;
      };

      const bottom = Math.max(0, view.from);
      const top = Math.min(view.to, config.courseLength);
      ribbon(view, bottom, top, (d) => course.center(d) - course.half(d),
        (d) => course.center(d) + course.half(d), '#f2f7ff');
      for (const split of course.islands) {
        const forest = (side) => (d) => {
          const f = course.island(d);
          return f ? f.x + side * f.half : course.center(d) + split.offset;
        };
        ribbon(view, Math.max(split.from, view.from), Math.min(split.to, view.to),
          forest(-1), forest(1), '#2f6b4f');
      }
      if (config.courseLength <= view.to) {          // the finish line
        const L = config.courseLength;
        const left = view.x(course.center(L) - course.half(L));
        const right = view.x(course.center(L) + course.half(L));
        for (let i = 0; i < 10; i++) {
          g.fillStyle = i % 2 ? '#fff' : '#111';
          g.fillRect(left + ((right - left) * i) / 10, view.y(L) - 5, (right - left) / 10, 5);
        }
      }
      for (const r of seen(world.ramps)) {
        g.fillStyle = '#ff7a14';
        g.fillRect(view.x(r.x) - 4, view.y(r.d) - 1, 8, 3);
      }
      for (const o of seen(world.obstacles)) {
        const look = { tree: '#1d5a40', rock: '#6d7787', snowman: '#35c2ee', yeti: '#9a6bff' }[o.type];
        dot(view.x(o.x), view.y(o.d), o.type === 'yeti' ? 2.4 : 1.7, look || '#6d7787');
      }
      const taken = main.taken;
      for (const h of seen(world.hearts)) {
        if (!taken.has(h)) dot(view.x(h.x), view.y(h.d), 3.1, '#ff3d5a');
      }
      for (const s of seen(world.stars)) {
        if (!taken.has(s)) dot(view.x(s.x), view.y(s.d), 1.9, '#f2a900');
      }

      const heading = (s) => Math.atan2(Math.sin(s.heading) * view.across,
        Math.cos(s.heading) * view.down);
      if (you && rival) {
        // a rider outside the map is shown at its edge, with the distance between
        const y = view.y(rival.d);
        if (y > 6 && y < height - 6) arrow(view.x(rival.x), y, heading(rival), '#1d5bd8');
        else {
          const above = y <= 6;
          const x = Math.max(24, Math.min(width - BAR - 24, view.x(rival.x)));
          dot(x, above ? 9 : height - 9, 4, '#4f8cff');
          g.fillStyle = '#8fb6ff';
          g.font = '600 10px system-ui, sans-serif';
          g.textAlign = 'left';
          g.fillText(`${Math.round(Math.abs(rival.d - you.d))} m`, x + 7, above ? 13 : height - 6);
        }
      }
      arrow(view.x(main.x), view.y(main.d), heading(main), you ? '#e5391f' : '#1d5bd8');

      // how far down the mountain
      const x = width - BAR / 2 - 1;
      g.fillStyle = 'rgba(255, 255, 255, 0.35)';
      g.fillRect(x - 2, 8, 4, height - 16);
      const place = (s) => height - 8 - (height - 16) * Math.min(1, s.d / config.courseLength);
      g.fillStyle = '#8fd3a8';
      for (const split of course.islands) {
        const from = place({ d: split.to });
        g.fillRect(x - 3, from, 6, place({ d: split.from }) - from);
      }
      if (rival) dot(x, place(rival), 4, '#4f8cff');
      if (you) dot(x, place(you), 4, '#ff5a3d');
    }

    return { draw };
  };

  if (typeof module !== 'undefined') module.exports = WH;
})(typeof globalThis !== 'undefined' ? globalThis : this);
