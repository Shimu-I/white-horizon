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
    uniform vec2 fogRange;
    varying vec3 vColor;
    varying vec3 vWorld;
    varying vec3 vNormal;
    varying float vFog;
    void main() {
      vec4 world = model * vec4(position, 1.0);
      vColor = color;
      vWorld = world.xyz;
      vNormal = mat3(model) * normal;
      vFog = clamp((distance(world.xyz, eye) - fogRange.x) / fogRange.y, 0.0, 1.0);
      gl_Position = viewProjection * world;
    }`;

  // surface = 1 draws snow ground (grain and sparkles); 0 draws objects;
  // -1 draws glowing objects (stars). With PLAIN_SNOW the fine snow detail is left
  // out, which is much less work for a slow graphics chip.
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
        #ifndef PLAIN_SNOW
        float near = 1.0 - clamp((distance(vWorld, eye) - 8.0) / 40.0, 0.0, 1.0);
        result += (noise(vWorld.xz * 0.35) - 0.5) * vec3(0.075, 0.065, 0.045);
        if (near > 0.0) {   // fine detail only close to the camera, to stay fast
          result += (noise(vWorld.xz * 2.3) - 0.5) * 0.028 * near;
          vec2 cell = vWorld.xz * 38.0;   // tiny ice crystals
          float spark = hash(floor(cell));
          float glint = 1.0 - smoothstep(0.15, 0.45, length(fract(cell) - 0.5));
          float twinkle = fract(spark * 57.0 + eye.z * 0.35 + eye.x * 0.5);
          result += step(0.996, spark) * step(0.75, twinkle) * glint * 0.2 * near * near;
        }
        #endif
      } else if (surface < -0.5) {
        result = vColor * (0.95 + 0.2 * facing) + vec3(0.06, 0.04, 0.0);
      } else {
        result = vColor * (0.64 + 0.44 * facing);
        // a little cool light from the sky on shaded sides
        result += vec3(0.0, 0.015, 0.045) * (1.0 - facing);
      }
      gl_FragColor = vec4(mix(result, sky, vFog), alpha);
    }`;

  // Snow in the air, drawn as points that shrink with distance. Each one gets a
  // ragged edge from noise, so powder looks like clumps and not like round balls.
  const FLAKE_VERTEX = `
    attribute vec3 position;
    attribute float size;
    attribute float opacity;
    attribute float seed;
    uniform mat4 viewProjection;
    uniform float pixels;
    varying float vOpacity;
    varying float vSeed;
    void main() {
      gl_Position = viewProjection * vec4(position, 1.0);
      gl_PointSize = min(size * pixels / gl_Position.w, 140.0);
      vOpacity = opacity;
      vSeed = seed;
    }`;
  const FLAKE_FRAGMENT = `
    precision mediump float;
    varying float vOpacity;
    varying float vSeed;
    float hash(vec2 p) {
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
      vec2 p = gl_PointCoord * 2.0 - 1.0;
      float r = length(p);
      if (r > 1.0) discard;
      vec2 at = p * 2.6 + vSeed * 37.0;
      float clump = noise(at) * 0.65 + noise(at * 2.7) * 0.35;
      float body = (1.0 - smoothstep(0.15, 1.0, r)) * smoothstep(0.15, 0.75, clump + (1.0 - r) * 0.35);
      // mostly white, a little blue below, so powder shows against white snow
      vec3 color = mix(vec3(1.0), vec3(0.74, 0.83, 0.96),
        clamp(p.y * 0.45 + 0.25 + (0.5 - clump) * 0.7, 0.0, 1.0));
      gl_FragColor = vec4(color, min(1.0, vOpacity * body * 1.5));
    }`;
  // Flat see-through colours for the groove in the snow.
  const GROOVE_VERTEX = `
    attribute vec3 position;
    attribute vec4 color;
    uniform mat4 viewProjection;
    uniform vec3 eye;
    uniform vec2 fogRange;
    varying vec4 vColor;
    void main() {
      gl_Position = viewProjection * vec4(position, 1.0);
      float fog = clamp((distance(position, eye) - fogRange.x) / fogRange.y, 0.0, 1.0);
      vColor = vec4(color.rgb, color.a * (1.0 - fog));
    }`;
  const GROOVE_FRAGMENT = `
    precision mediump float;
    varying vec4 vColor;
    void main() { gl_FragColor = vColor; }`;

  // options.antialias: smooth edges (off on phones, where it costs too much)
  WH.createRenderer = function (canvas, options) {
    const gl = canvas.getContext('webgl',
      { antialias: !options || options.antialias !== false });
    if (!gl) return null;
    const m = WH.math;

    function compile(type, source) {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        throw new Error(gl.getShaderInfoLog(shader));
      }
      return shader;
    }
    // A program plus the places of its inputs. attributes = [[name, how many numbers]]
    function createProgram(vertexSource, fragmentSource, attributes, uniforms) {
      const handle = gl.createProgram();
      gl.attachShader(handle, compile(gl.VERTEX_SHADER, vertexSource));
      gl.attachShader(handle, compile(gl.FRAGMENT_SHADER, fragmentSource));
      gl.linkProgram(handle);
      if (!gl.getProgramParameter(handle, gl.LINK_STATUS)) {
        throw new Error(gl.getProgramInfoLog(handle));
      }
      const uniform = {};
      for (const name of uniforms) uniform[name] = gl.getUniformLocation(handle, name);
      return {
        handle, uniform,
        stride: attributes.reduce((sum, [, n]) => sum + n, 0),
        attributes: attributes.map(([name, n]) => [gl.getAttribLocation(handle, name), n])
      };
    }
    const solidProgram = (extra) => createProgram(VERTEX, extra + FRAGMENT,
      [['position', 3], ['normal', 3], ['color', 3]],
      ['viewProjection', 'model', 'eye', 'sky', 'surface', 'alpha', 'fogRange']);
    const fineSnow = solidProgram('');
    const plainSnow = solidProgram('#define PLAIN_SNOW\n');
    let solid = fineSnow;
    const flakes = createProgram(FLAKE_VERTEX, FLAKE_FRAGMENT,
      [['position', 3], ['size', 1], ['opacity', 1], ['seed', 1]], ['viewProjection', 'pixels']);
    const grooves = createProgram(GROOVE_VERTEX, GROOVE_FRAGMENT,
      [['position', 3], ['color', 4]], ['viewProjection', 'eye', 'fogRange']);

    let current = null;
    let enabled = 0;
    function use(program) {
      current = program;
      gl.useProgram(program.handle);
      for (let i = 0; i < enabled; i++) gl.disableVertexAttribArray(i);
      enabled = 0;
      for (const [location] of program.attributes) {
        gl.enableVertexAttribArray(location);
        enabled = Math.max(enabled, location + 1);
      }
    }
    function bind(mesh) {
      gl.bindBuffer(gl.ARRAY_BUFFER, mesh.buffer);
      let offset = 0;
      for (const [location, n] of current.attributes) {
        gl.vertexAttribPointer(location, n, gl.FLOAT, false, current.stride * 4, offset * 4);
        offset += n;
      }
    }

    function upload(vertices) {
      const buffer = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(vertices), gl.STATIC_DRAW);
      return { buffer, count: vertices.length / 9 };
    }
    const dynamic = () => ({ buffer: gl.createBuffer(), count: 0 });
    function refill(mesh, vertices, stride) {
      gl.bindBuffer(gl.ARRAY_BUFFER, mesh.buffer);
      gl.bufferData(gl.ARRAY_BUFFER, vertices instanceof Float32Array
        ? vertices : new Float32Array(vertices), gl.DYNAMIC_DRAW);
      mesh.count = vertices.length / stride;
    }
    const variants = (count, shape) =>
      Array.from({ length: count }, (_, i) => upload(shape(i)));
    const shared = {
      trees: variants(WH.TREE_VARIANTS, WH.treeShape),
      rocks: variants(WH.ROCK_VARIANTS, WH.rockShape),
      snowman: upload(WH.snowmanShape()),
      yeti: upload(WH.yetiShape()),
      shadow: upload(WH.shadowShape()),
      star: upload(WH.starShape()),
      heart: upload(WH.heartShape())
    };
    const body = dynamic();
    const bodyShape = new Float32Array(WH.BODY_ROOM);
    const boards = { player: upload(WH.buildBoard('player')), robot: upload(WH.buildBoard('robot')) };
    const powder = dynamic();
    const furrow = dynamic();
    let quality = WH.QUALITY.high;
    let snowfall = WH.createSnowfall(quality.flakes);

    function setQuality(next) {
      if (next === quality) return;
      quality = next;
      snowfall = WH.createSnowfall(quality.flakes);
    }

    // ---------- the mountain currently shown ----------
    const PIECE = 40;
    const KEEP = 2;         // spare pieces kept before and after the visible ones
    let world = null;
    let config = null;
    let drop = 0;
    let level = null;       // meshes that belong to this mountain
    let actors = [];        // movement and snow effects for each rider

    function free(mesh) { gl.deleteBuffer(mesh.buffer); }
    function freePiece(p) { [p.snow, p.forest, ...(p.shade || [])].filter(Boolean).forEach(free); }

    function setWorld(newWorld, newConfig) {
      if (level) {
        [level.markers, level.ramp].forEach(free);
        for (const old of level.pieces.values()) freePiece(old);
      }
      world = newWorld;
      config = newConfig;
      drop = Math.tan(config.slope);
      level = {
        markers: upload(WH.markerShape(config, world.course)),
        ramp: upload(WH.rampShape(config)),
        trees: WH.createForest(world.seed, config, world.course),
        pieces: new Map()
      };
      actors = [];
    }

    // The ground is cut into pieces that are built shortly before they are seen.
    // Builds the next missing part of a piece; returns true if there was one.
    function buildPart(index) {
      let p = level.pieces.get(index);
      if (!p) level.pieces.set(index, p = {});
      const from = index * PIECE;
      if (!p.snow) {
        p.snow = upload(WH.groundShape(from, from + PIECE, config, world.course));
      } else if (!p.forest) {
        const forest = WH.forestShape(level.trees, from, from + PIECE, config, world.course);
        p.forest = upload(forest.solid);
        p.shade = forest.shade.map(upload);
      } else {
        return false;
      }
      return true;
    }

    function draw(mesh, matrix, surface, alpha) {
      if (!mesh.count) return;
      bind(mesh);
      gl.uniformMatrix4fv(solid.uniform.model, false, matrix);
      gl.uniform1f(solid.uniform.surface, surface || 0);
      gl.uniform1f(solid.uniform.alpha, alpha === undefined ? 1 : alpha);
      gl.drawArrays(gl.TRIANGLES, 0, mesh.count);
    }

    // Shadows and snow are see-through and must not hide anything drawn after them.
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
    function drawShadow(x, d, up, across, along, turn, strength) {
      const base = m.chain(m.translate(x, -d * drop + up, -d), m.rotateX(-config.slope),
        m.rotateY(turn));
      seeThrough(true);
      for (const [size, dark] of quality.shadows > 1 ? SHADOWS : [[0.9, 0.24]]) {
        const stretch = new Float32Array([
          across * size, 0, 0, 0, 0, 1, 0, 0, 0, 0, along * size, 0, 0, 0, 0, 1]);
        draw(shared.shadow, m.multiply(base, stretch), 0, dark * (strength || 1));
      }
      seeThrough(false);
    }

    const feel = WH.createCameraFeel();
    let followedRun = null;

    function actorFor(index, state) {
      let actor = actors[index];
      if (!actor) {
        actor = actors[index] = {
          animator: WH.createAnimator(config), effects: WH.createEffects(config), state: null
        };
      }
      actor.effects.amount = quality.spray;
      if (actor.state !== state) {      // a new run started
        actor.state = state;
        actor.animator.reset();
        actor.effects.reset();
      }
      return actor;
    }

    function drawRider(state, pose, style) {
      // A rider on a ramp follows its surface; a fallen one lies slightly back.
      const lifted = state.airborne ? state.y
        : WH.rampHeightAt(world, config, state.x, state.d);
      const groundY = -state.d * drop;
      const onSlope = m.chain(m.translate(state.x, groundY + lifted, -state.d),
        m.rotateX(-config.slope), m.translate(0, 0, pose.fall * 0.9));
      const turned = pose.brake * 1.25 - pose.turn;
      const yaw = turned - state.heading;
      const blink = state.safeTimer > 0 && Math.floor(state.safeTimer * 10) % 2 === 0;
      if (blink) return;
      const high = 1 / (1 + lifted * 0.35);       // the shadow shrinks as the rider rises
      drawShadow(state.x + 0.12, state.d - pose.fall * 0.9, 0.04,
        0.55 * high, 1.1 * high, yaw, high);
      const standing = 1 - pose.fall;
      const roll = -pose.lean * 0.5 * standing + pose.fall * 1.38 +
        Math.sin(pose.time * 17) * 0.32 * pose.wobble;
      const lift = Math.abs(Math.sin(roll)) * 0.18 + pose.fall * 0.2;
      // a flip turns the rider head over heels around the middle of the body
      const place = m.chain(onSlope, m.translate(0, lift, 0), m.rotateY(-state.heading),
        m.translate(0, 0.8, 0), m.rotateX(-pose.pitch), m.translate(0, -0.8, 0),
        m.rotateY(turned + pose.fall * 0.9), m.rotateZ(roll));
      draw(boards[style === 'robot' ? 'robot' : 'player'], place);
      refill(body, WH.buildBody(pose, style, quality.detail, bodyShape), 9);
      draw(body, place);
    }

    // view: { riders: [{ state, action, style }], dt, time }; the camera follows riders[0]
    function render(view) {
      const dt = view.dt || 0;
      const riders = view.riders.map((rider, i) => {
        const actor = actorFor(i, rider.run || rider.state);
        const pose = actor.animator.update(rider.state, rider.action, dt);
        actor.effects.update(rider.state, pose, dt);
        return { state: rider.state, style: rider.style, pose, effects: actor.effects };
      });
      const state = riders[0].state;

      // phones have very dense screens: drawing fewer pixels keeps the game smooth
      const ratio = Math.min(window.devicePixelRatio || 1, quality.pixels);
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
      const up = state.airborne ? state.y : 0;
      // The camera follows the bends of the trail and, a little less, the rider.
      const run = view.riders[0].run || state;
      if (run !== followedRun) { followedRun = run; feel.reset(); }
      const motion = feel.update(state, dt);
      const mid = world.course.center;
      const aside = state.x - mid(state.d);
      let across = mid(state.d - motion.back) + aside * 0.85;
      // never let the camera sit among the trees of a split
      const forest = world.course.island(state.d - motion.back);
      if (forest) {
        const clear = forest.half + Math.min(2, forest.half);
        across = state.x < forest.x ? Math.min(across, forest.x - clear)
          : Math.max(across, forest.x + clear);
      }
      const pulled = motion.back - WH.CAMERA_BACK;
      const eye = [across + motion.x, groundY + 5.2 + up * 0.5 + pulled * 0.35 + motion.y,
        -state.d + motion.back];
      const target = [mid(state.d + 11) + aside * 0.93 + motion.x,
        groundY - 11 * drop + 0.5 + up * 0.6 + motion.y * 0.5, -state.d - 11];
      const aspect = width / Math.max(height, 1);
      const fov = aspect < 1 ? 1.25 : 0.95;
      const viewProjection = m.multiply(
        m.perspective(fov, aspect, 0.5, 400), m.lookAt(eye, target));

      solid = quality.plainSnow ? plainSnow : fineSnow;
      use(solid);
      gl.uniformMatrix4fv(solid.uniform.viewProjection, false, viewProjection);
      gl.uniform2fv(solid.uniform.fogRange, quality.fog);
      gl.uniform3fv(solid.uniform.eye, eye);
      gl.uniform3fv(solid.uniform.sky, SKY);

      const still = m.model(0, 0, 0);
      const first = Math.floor((state.d - 30) / PIECE);
      const last = Math.floor((state.d + quality.view) / PIECE);
      const near = [];
      let built = false;
      for (let i = first; i <= last; i++) {
        while (buildPart(i)) built = true;
        near.push(level.pieces.get(i));
      }
      // Prepare the next piece a part at a time, to avoid a stutter later.
      if (!built) buildPart(last + 1);
      for (const [index, old] of level.pieces) {     // free what was left behind
        if (index < first - KEEP || index > last + KEEP) {
          freePiece(old);
          level.pieces.delete(index);
        }
      }
      for (const p of near) draw(p.snow, still, 1);
      draw(level.markers, still);

      const seen = (list, ahead) => {
        const out = [];
        for (let i = WH.firstFrom(list, state.d - 15); i < list.length; i++) {
          if (list[i].d > state.d + ahead) break;
          out.push(list[i]);
        }
        return out;
      };
      const obstacles = seen(world.obstacles, quality.objects);

      // shadows first, falling away from the sun
      seeThrough(true);
      for (const p of near) {
        p.shade.slice(0, quality.shadows).forEach(
          (mesh, layer) => draw(mesh, still, 0, SHADOWS[layer][1]));
      }
      seeThrough(false);
      for (const o of obstacles) {
        const wide = ({ tree: 1.25, snowman: 0.8, yeti: 1.5 }[o.type] || 1.2) * o.size;
        drawShadow(o.x + 0.35 * o.size, o.d + 0.25 * o.size, 0.03, wide, wide * 0.8, 0);
      }

      for (const p of near) draw(p.forest, still);
      for (const o of obstacles) {
        const pick = Math.floor(o.d * 7);
        if (o.type === 'tree') {
          draw(shared.trees[pick % 3], m.model(o.x, -o.d * drop, -o.d, o.d, o.size));
        } else if (o.type === 'snowman' || o.type === 'yeti') {
          // they face the rider, look about a little and sway
          const t = (view.time || 0) + o.d;
          const yeti = o.type === 'yeti';
          const sway = Math.sin(t * (yeti ? 1.3 : 1.8)) * (yeti ? 0.03 : 0.045);
          const look = Math.sin(o.d * 3.1) * 0.35 + Math.sin(t * 0.7) * 0.12;
          draw(shared[o.type], m.chain(m.translate(o.x, -o.d * drop, -o.d), m.rotateZ(sway),
            m.model(0, 0, 0, look, o.size * (1 + (yeti ? 0.015 : 0) * Math.sin(t * 2.4)))));
        } else {   // rocks lie flat on the slope
          draw(shared.rocks[pick % shared.rocks.length], m.chain(
            m.translate(o.x, -o.d * drop, -o.d), m.rotateX(-config.slope),
            m.model(0, 0, 0, o.d, o.size)));
        }
      }
      for (const r of seen(world.ramps, quality.objects)) {
        draw(level.ramp, m.chain(m.translate(r.x, -r.d * drop, -r.d), m.rotateX(-config.slope)));
      }
      const time = view.time || 0;
      for (const s of seen(world.stars, quality.stars)) {
        if (state.taken.has(s)) continue;
        const bob = 0.8 + s.y + Math.sin(time * 3 + s.d) * 0.08;
        draw(shared.star, m.model(s.x, -s.d * drop + bob, -s.d, time * 2.5 + s.d, 1), -1);
      }
      for (const h of seen(world.hearts, quality.stars)) {
        if (state.taken.has(h)) continue;
        const beat = 1 + 0.12 * Math.max(0, Math.sin(time * 5 + h.d));      // a heartbeat
        draw(shared.heart, m.model(h.x, -h.d * drop + 1.1 + Math.sin(time * 2 + h.d) * 0.1, -h.d,
          Math.sin(time * 1.5 + h.d) * 0.6, 1.2 * beat), -1);
      }

      // The groove lies on the snow, under the riders.
      use(grooves);
      gl.uniformMatrix4fv(grooves.uniform.viewProjection, false, viewProjection);
      gl.uniform3fv(grooves.uniform.eye, eye);
      gl.uniform2fv(grooves.uniform.fogRange, quality.fog);
      const lines = [];
      for (const r of riders) r.effects.groove(r.state, lines);
      refill(furrow, lines, 7);
      if (furrow.count) {
        seeThrough(true);
        bind(furrow);
        gl.drawArrays(gl.TRIANGLES, 0, furrow.count);
        seeThrough(false);
      }

      use(solid);
      for (const r of riders) drawRider(r.state, r.pose, r.style);

      // Powder and falling snow come last, so they can be seen through.
      use(flakes);
      gl.uniformMatrix4fv(flakes.uniform.viewProjection, false, viewProjection);
      gl.uniform1f(flakes.uniform.pixels, height / (2 * Math.tan(fov / 2)));
      const dots = snowfall(state, time, config);
      for (const r of riders) r.effects.particles(dots);
      refill(powder, dots, 6);
      seeThrough(true);
      bind(powder);
      gl.drawArrays(gl.POINTS, 0, powder.count);
      seeThrough(false);
    }

    return { render, setWorld, setQuality };
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
