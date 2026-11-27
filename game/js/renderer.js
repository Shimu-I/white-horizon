// Draws the game with WebGL (built into the browser). It only reads the game state.
(function (root) {
  const WH = root.WH || (root.WH = {});

  const SKY = [0.66, 0.80, 0.91];

  const VERTEX = `
    attribute vec3 position;
    attribute vec3 normal;
    attribute vec3 color;
    uniform mat4 viewProjection;
    uniform mat4 model;
    uniform vec3 eye;
    varying vec3 vColor;
    varying float vFog;
    void main() {
      vec4 world = model * vec4(position, 1.0);
      vec3 n = normalize(mat3(model) * normal);
      float light = 0.62 + 0.42 * max(dot(n, normalize(vec3(-0.4, 0.8, 0.45))), 0.0);
      vColor = color * light;
      vFog = clamp((distance(world.xyz, eye) - 50.0) / 140.0, 0.0, 1.0);
      gl_Position = viewProjection * world;
    }`;

  const FRAGMENT = `
    precision mediump float;
    uniform vec3 sky;
    varying vec3 vColor;
    varying float vFog;
    void main() { gl_FragColor = vec4(mix(vColor, sky, vFog), 1.0); }`;

  // ---- shape builders: each adds flat-shaded triangles to a list ----
  function triangle(list, a, b, c, color) {
    const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
    const v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
    const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
    const length = Math.hypot(n[0], n[1], n[2]) || 1;
    for (const p of [a, b, c]) {
      list.push(p[0], p[1], p[2], n[0] / length, n[1] / length, n[2] / length,
        color[0], color[1], color[2]);
    }
  }

  function quad(list, a, b, c, d, color) {
    triangle(list, a, b, c, color);
    triangle(list, a, c, d, color);
  }

  function box(list, cx, cy, cz, w, h, d, color) {
    const p = (sx, sy, sz) => [cx + sx * w / 2, cy + sy * h / 2, cz + sz * d / 2];
    quad(list, p(-1, -1, 1), p(1, -1, 1), p(1, 1, 1), p(-1, 1, 1), color);
    quad(list, p(1, -1, -1), p(-1, -1, -1), p(-1, 1, -1), p(1, 1, -1), color);
    quad(list, p(1, -1, 1), p(1, -1, -1), p(1, 1, -1), p(1, 1, 1), color);
    quad(list, p(-1, -1, -1), p(-1, -1, 1), p(-1, 1, 1), p(-1, 1, -1), color);
    quad(list, p(-1, 1, 1), p(1, 1, 1), p(1, 1, -1), p(-1, 1, -1), color);
    quad(list, p(-1, -1, -1), p(1, -1, -1), p(1, -1, 1), p(-1, -1, 1), color);
  }

  function cone(list, y, radius, height, color, sides) {
    for (let i = 0; i < sides; i++) {
      const a = (i / sides) * Math.PI * 2;
      const b = ((i + 1) / sides) * Math.PI * 2;
      triangle(list, [Math.sin(a) * radius, y, Math.cos(a) * radius],
        [Math.sin(b) * radius, y, Math.cos(b) * radius], [0, y + height, 0], color);
    }
  }

  function treeShape() {
    const v = [];
    box(v, 0, 0.5, 0, 0.35, 1.2, 0.35, [0.38, 0.26, 0.16]);
    cone(v, 0.7, 1.15, 1.6, [0.09, 0.36, 0.24], 8);
    cone(v, 1.6, 0.9, 1.4, [0.11, 0.42, 0.27], 8);
    cone(v, 2.4, 0.6, 1.1, [0.80, 0.90, 0.88], 8);
    return v;
  }

  function rockShape() {
    const v = [];
    const ring = [[0.9, 0.1], [0.45, 0.8], [-0.5, 0.7], [-0.9, -0.1], [-0.35, -0.8], [0.55, -0.7]];
    const top = [0.1, 0.95, 0.05];
    for (let i = 0; i < ring.length; i++) {
      const a = ring[i];
      const b = ring[(i + 1) % ring.length];
      const shade = 0.34 + (i % 3) * 0.05;
      triangle(v, [b[0], -0.1, b[1]], [a[0], -0.1, a[1]], top, [shade, shade + 0.02, shade + 0.06]);
    }
    return v;
  }

  function riderShape() {
    const v = [];
    const jacket = [0.88, 0.24, 0.17];
    const dark = [0.10, 0.14, 0.24];
    box(v, 0, 0.08, 0, 0.45, 0.08, 1.7, [0.98, 0.72, 0.05]);       // board
    box(v, 0, 0.45, 0.30, 0.22, 0.65, 0.24, dark);                 // legs
    box(v, 0, 0.45, -0.30, 0.22, 0.65, 0.24, dark);
    box(v, 0, 1.08, 0, 0.55, 0.65, 0.55, jacket);                  // body
    box(v, 0, 1.18, 0.48, 0.16, 0.16, 0.55, jacket);               // arms
    box(v, 0, 1.18, -0.48, 0.16, 0.16, 0.55, jacket);
    box(v, 0, 1.62, 0, 0.36, 0.36, 0.36, [0.93, 0.74, 0.60]);      // head
    box(v, 0, 1.84, 0, 0.42, 0.18, 0.42, dark);                    // helmet
    return v;
  }

  // Ground, edge poles, scenery forest and finish gate never move: build them once.
  function sceneryShape(world, config) {
    const v = [];
    const drop = Math.tan(config.slope);
    const at = (x, d, up) => [x, -d * drop + (up || 0), -d];
    const end = config.courseLength + 200;
    const half = config.halfWidth + 1;

    for (let d = -60; d < end; d += 6) {
      const shade = (Math.floor(d / 6) % 2 === 0) ? 0.0 : 0.025;
      const snow = [0.91 - shade, 0.94 - shade, 0.98 - shade * 0.5];
      const off = [0.80 - shade, 0.86 - shade, 0.93 - shade * 0.5];
      quad(v, at(-half, d), at(half, d), at(half, d + 6), at(-half, d + 6), snow);
      quad(v, at(-110, d), at(-half, d), at(-half, d + 6), at(-110, d + 6), off);
      quad(v, at(half, d), at(110, d), at(110, d + 6), at(half, d + 6), off);
    }

    for (let d = 0; d <= config.courseLength; d += 12) {
      for (const side of [-1, 1]) {
        const p = at(side * half, d);
        box(v, p[0], p[1] + 0.7, p[2], 0.16, 1.4, 0.16,
          side < 0 ? [0.85, 0.20, 0.20] : [0.12, 0.40, 0.80]);
      }
    }

    const random = WH.createRandom(world.seed + 1000);
    const tree = treeShape();
    for (let d = -30; d < end; d += 5) {
      for (const side of [-1, 1]) {
        const x = side * (half + 4 + random() * 30);
        const base = at(x, d + random() * 4);
        const s = 1 + random() * 1.4;
        for (let i = 0; i < tree.length; i += 9) {
          v.push(tree[i] * s + base[0], tree[i + 1] * s + base[1], tree[i + 2] * s + base[2],
            tree[i + 3], tree[i + 4], tree[i + 5], tree[i + 6], tree[i + 7], tree[i + 8]);
        }
      }
    }

    const L = config.courseLength;
    for (const side of [-1, 1]) {
      const p = at(side * half, L);
      box(v, p[0], p[1] + 2.5, p[2], 0.6, 5, 0.6, [0.12, 0.16, 0.28]);
    }
    const squares = 28;
    const width = (half * 2) / squares;
    for (let i = 0; i < squares; i++) {
      for (let row = 0; row < 2; row++) {
        const color = (i + row) % 2 ? [0.08, 0.08, 0.10] : [0.98, 0.98, 0.98];
        const p = at(-half + width * (i + 0.5), L);
        box(v, p[0], p[1] + 4.3 + row * 0.6, p[2], width, 0.6, 0.2, color);
        const x0 = -half + width * i;
        quad(v, at(x0, L + row, 0.03), at(x0 + width, L + row, 0.03),
          at(x0 + width, L + row + 1, 0.03), at(x0, L + row + 1, 0.03), color);
      }
    }
    return v;
  }

  WH.createRenderer = function (canvas, world, config) {
    const gl = canvas.getContext('webgl', { antialias: true });
    if (!gl) return null;
    const m = WH.math;
    const drop = Math.tan(config.slope);

    function compile(type, source) {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        throw new Error(gl.getShaderInfoLog(shader));
      }
      return shader;
    }
    const program = gl.createProgram();
    gl.attachShader(program, compile(gl.VERTEX_SHADER, VERTEX));
    gl.attachShader(program, compile(gl.FRAGMENT_SHADER, FRAGMENT));
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      throw new Error(gl.getProgramInfoLog(program));
    }
    gl.useProgram(program);

    const attributes = ['position', 'normal', 'color'].map((n) => gl.getAttribLocation(program, n));
    const uniform = {};
    for (const name of ['viewProjection', 'model', 'eye', 'sky']) {
      uniform[name] = gl.getUniformLocation(program, name);
    }

    function upload(vertices) {
      const buffer = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(vertices), gl.STATIC_DRAW);
      return { buffer, count: vertices.length / 9 };
    }
    const meshes = {
      scenery: upload(sceneryShape(world, config)),
      tree: upload(treeShape()),
      rock: upload(rockShape()),
      rider: upload(riderShape())
    };

    function draw(mesh, matrix) {
      gl.bindBuffer(gl.ARRAY_BUFFER, mesh.buffer);
      attributes.forEach((location, i) => {
        gl.enableVertexAttribArray(location);
        gl.vertexAttribPointer(location, 3, gl.FLOAT, false, 36, i * 12);
      });
      gl.uniformMatrix4fv(uniform.model, false, matrix);
      gl.drawArrays(gl.TRIANGLES, 0, mesh.count);
    }

    function render(state) {
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      const width = Math.round(canvas.clientWidth * ratio);
      const height = Math.round(canvas.clientHeight * ratio);
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }
      gl.viewport(0, 0, width, height);
      gl.clearColor(SKY[0], SKY[1], SKY[2], 1);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.enable(gl.DEPTH_TEST);

      const groundY = -state.d * drop;
      const eye = [state.x * 0.8, groundY + 6.5, -state.d + 10];
      const target = [state.x * 0.9, groundY - 12 * drop + 0.5, -state.d - 12];
      const aspect = width / Math.max(height, 1);
      const fov = aspect < 1 ? 1.25 : 0.95;
      const viewProjection = m.multiply(
        m.perspective(fov, aspect, 0.5, 400), m.lookAt(eye, target));
      gl.uniformMatrix4fv(uniform.viewProjection, false, viewProjection);
      gl.uniform3fv(uniform.eye, eye);
      gl.uniform3fv(uniform.sky, SKY);

      draw(meshes.scenery, m.model(0, 0, 0));
      for (const o of world.obstacles) {
        if (o.d < state.d - 15 || o.d > state.d + 200) continue;
        draw(meshes[o.type], m.model(o.x, -o.d * drop, -o.d, o.d, o.size));
      }

      const down = state.downTimer > 0 || state.status === 'crashed';
      const blink = state.safeTimer > 0 && Math.floor(state.safeTimer * 10) % 2 === 0;
      if (!blink) {
        // The board points the way the rider is moving; a fallen rider turns sideways.
        const turn = down ? Math.PI / 2 : -state.heading;
        draw(meshes.rider, m.model(state.x, groundY - (down ? 0.5 : 0), -state.d, turn));
      }
    }

    return { render };
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
