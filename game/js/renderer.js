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
    varying vec3 vWorld;
    varying vec3 vNormal;
    varying float vFog;
    void main() {
      vec4 world = model * vec4(position, 1.0);
      vColor = color;
      vWorld = world.xyz;
      vNormal = mat3(model) * normal;
      vFog = clamp((distance(world.xyz, eye) - 45.0) / 140.0, 0.0, 1.0);
      gl_Position = viewProjection * world;
    }`;

  // surface = 1 draws snow ground (grain, groomed lines, sparkles); 0 draws objects.
  const FRAGMENT = `
    #ifdef GL_FRAGMENT_PRECISION_HIGH
    precision highp float;
    #else
    precision mediump float;
    #endif
    uniform vec3 sky;
    uniform vec3 eye;
    uniform float surface;
    uniform float alpha;
    uniform float trackHalf;
    varying vec3 vColor;
    varying vec3 vWorld;
    varying vec3 vNormal;
    varying float vFog;

    float hash(vec2 p) {
      p = mod(p, 289.0);
      return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453);
    }
    float noise(vec2 p) {
      vec2 i = floor(p);
      vec2 f = fract(p);
      f = f * f * (3.0 - 2.0 * f);
      return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
        mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
    }

    void main() {
      vec3 n = normalize(vNormal);
      float facing = max(dot(n, normalize(vec3(-0.4, 0.8, 0.45))), 0.0);
      vec3 result;
      if (surface > 0.5) {
        // blue in the shade, warm white in the sun
        float sun = smoothstep(0.30, 0.80, facing);
        result = mix(vec3(0.68, 0.79, 0.95), vec3(0.955, 0.965, 0.985), sun) * vColor;
        float near = 1.0 - clamp((distance(vWorld, eye) - 8.0) / 40.0, 0.0, 1.0);
        result += (noise(vWorld.xz * 0.35) - 0.5) * vec3(0.075, 0.065, 0.045);
        if (near > 0.0) {   // fine detail only close to the camera, to stay fast
          result += (noise(vWorld.xz * 2.3) - 0.5) * 0.028 * near;
          if (abs(vWorld.x) < trackHalf) {   // faint lines left by the snow groomer
            result += sin(vWorld.x * 9.0) * 0.006 * near * near;
          }
          vec2 cell = vWorld.xz * 14.0;
          float spark = hash(floor(cell));
          float glint = 1.0 - smoothstep(0.15, 0.45, length(fract(cell) - 0.5));
          float twinkle = fract(spark * 57.0 + eye.z * 0.35 + eye.x * 0.5);
          result += step(0.992, spark) * step(0.6, twinkle) * glint * 0.3 * near;
        }
      } else {
        result = vColor * (0.64 + 0.44 * facing);
        // a little cool light from the sky on shaded sides
        result += vec3(0.0, 0.015, 0.045) * (1.0 - facing);
      }
      gl_FragColor = vec4(mix(result, sky, vFog), alpha);
    }`;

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
    for (const name of ['viewProjection', 'model', 'eye', 'sky', 'surface', 'alpha', 'trackHalf']) {
      uniform[name] = gl.getUniformLocation(program, name);
    }

    function upload(vertices) {
      const buffer = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(vertices), gl.STATIC_DRAW);
      return { buffer, count: vertices.length / 9 };
    }
    const variants = (count, shape) =>
      Array.from({ length: count }, (_, i) => upload(shape(i)));
    const meshes = {
      markers: upload(WH.markerShape(config)),
      trees: variants(WH.TREE_VARIANTS, WH.treeShape),
      rocks: variants(WH.ROCK_VARIANTS, WH.rockShape),
      shadow: upload(WH.shadowShape())
    };
    // The ground is cut into pieces so that only the visible ones are drawn.
    const PIECE = 40;
    const ground = [];
    const trees = WH.createForest(world.seed, config);
    for (let d = -60; d < config.courseLength + 220; d += PIECE) {
      const forest = WH.forestShape(trees, d, d + PIECE, config);
      ground.push({
        from: d,
        snow: upload(WH.groundShape(d, d + PIECE, config)),
        forest: upload(forest.solid),
        shade: forest.shade.map(upload)
      });
    }

    // These two change every frame.
    const rider = { buffer: gl.createBuffer(), count: 0 };
    const snow = { buffer: gl.createBuffer(), count: 0 };
    function refill(mesh, vertices) {
      gl.bindBuffer(gl.ARRAY_BUFFER, mesh.buffer);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(vertices), gl.DYNAMIC_DRAW);
      mesh.count = vertices.length / 9;
    }
    const animator = WH.createAnimator(config);
    const effects = WH.createEffects(config);
    let shownState = null;

    function draw(mesh, matrix, surface, alpha) {
      gl.bindBuffer(gl.ARRAY_BUFFER, mesh.buffer);
      attributes.forEach((location, i) => {
        gl.enableVertexAttribArray(location);
        gl.vertexAttribPointer(location, 3, gl.FLOAT, false, 36, i * 12);
      });
      gl.uniformMatrix4fv(uniform.model, false, matrix);
      gl.uniform1f(uniform.surface, surface || 0);
      gl.uniform1f(uniform.alpha, alpha === undefined ? 1 : alpha);
      gl.drawArrays(gl.TRIANGLES, 0, mesh.count);
    }

    // Shadows are see-through and must not hide anything drawn after them.
    const SHADOWS = [[1, 0.14], [0.65, 0.18]];   // size and strength of each layer
    function seeThrough(on) {
      if (on) {
        gl.enable(gl.BLEND);
        // Mix the colours but keep the screen solid; otherwise the page shines through.
        gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ZERO, gl.ONE);
      } else {
        gl.disable(gl.BLEND);
      }
      gl.depthMask(!on);
    }

    // An oval shadow lying on the slope.
    function drawShadow(x, d, up, across, along, turn) {
      const base = m.chain(m.translate(x, -d * drop + up, -d), m.rotateX(-config.slope),
        m.rotateY(turn));
      seeThrough(true);
      for (const [size, strength] of SHADOWS) {
        const stretch = new Float32Array([
          across * size, 0, 0, 0, 0, 1, 0, 0, 0, 0, along * size, 0, 0, 0, 0, 1]);
        draw(meshes.shadow, m.multiply(base, stretch), 0, strength);
      }
      seeThrough(false);
    }

    function render(state, action, dt) {
      if (state !== shownState) {      // a new run started
        shownState = state;
        animator.reset();
        effects.reset();
      }
      const pose = animator.update(state, action, dt || 0);
      effects.update(state, pose, dt || 0);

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
      const eye = [state.x * 0.85, groundY + 5.2, -state.d + 7.6];
      const target = [state.x * 0.93, groundY - 11 * drop + 0.5, -state.d - 11];
      const aspect = width / Math.max(height, 1);
      const fov = aspect < 1 ? 1.25 : 0.95;
      const viewProjection = m.multiply(
        m.perspective(fov, aspect, 0.5, 400), m.lookAt(eye, target));
      gl.uniformMatrix4fv(uniform.viewProjection, false, viewProjection);
      gl.uniform3fv(uniform.eye, eye);
      gl.uniform3fv(uniform.sky, SKY);

      gl.uniform1f(uniform.trackHalf, config.halfWidth + 0.6);

      const still = m.model(0, 0, 0);
      const near = ground.filter(
        (piece) => piece.from + PIECE > state.d - 25 && piece.from < state.d + 185);
      for (const piece of near) draw(piece.snow, still, 1);
      draw(meshes.markers, still);

      const obstacles = world.obstacles.filter(
        (o) => o.d > state.d - 15 && o.d < state.d + 170);

      // shadows first, falling away from the sun
      seeThrough(true);
      for (const piece of near) {
        piece.shade.forEach((mesh, layer) => draw(mesh, still, 0, SHADOWS[layer][1]));
      }
      seeThrough(false);
      for (const o of obstacles) {
        const wide = (o.type === 'tree' ? 1.25 : 1.2) * o.size;
        drawShadow(o.x + 0.35 * o.size, o.d + 0.25 * o.size, 0.03, wide, wide * 0.8, 0);
      }

      // The track and flying snow lie on top of the shadows.
      refill(snow, effects.build(state));
      draw(snow, still);

      for (const piece of near) draw(piece.forest, still);
      for (const o of obstacles) {
        const pick = Math.floor(o.d * 7);
        if (o.type === 'tree') {
          draw(meshes.trees[pick % 3],
            m.model(o.x, -o.d * drop, -o.d, o.d, o.size));
        } else {   // rocks lie flat on the slope
          draw(meshes.rocks[pick % meshes.rocks.length], m.chain(
            m.translate(o.x, -o.d * drop, -o.d), m.rotateX(-config.slope),
            m.model(0, 0, 0, o.d, o.size)));
        }
      }

      // The rider stands on the slope, turns with the heading and leans on an edge.
      // A fallen rider is drawn slightly back so the body does not sink into the obstacle.
      const onSlope = m.chain(m.translate(state.x, groundY, -state.d),
        m.rotateX(-config.slope), m.translate(0, 0, pose.fall * 0.9));
      const yaw = -state.heading + pose.brake * 1.25;
      const blink = state.safeTimer > 0 && Math.floor(state.safeTimer * 10) % 2 === 0;
      if (!blink) {
        drawShadow(state.x + 0.12, state.d - pose.fall * 0.9, 0.03, 0.55, 1.05, yaw);
        const standing = 1 - pose.fall;
        const roll = -pose.lean * 0.5 * standing + pose.fall * 1.38;
        const lift = Math.abs(Math.sin(roll)) * 0.17 + pose.fall * 0.2;
        refill(rider, WH.buildRider(pose));
        draw(rider, m.chain(onSlope, m.translate(0, lift, 0),
          m.rotateY(yaw + pose.fall * 0.9), m.rotateZ(roll)));
      }
    }

    return { render };
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
