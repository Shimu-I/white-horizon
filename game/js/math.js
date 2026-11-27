// The few 4x4 matrix operations the renderer needs (column-major, as WebGL expects).
(function (root) {
  const WH = root.WH || (root.WH = {});

  function multiply(a, b) {
    const out = new Float32Array(16);
    for (let col = 0; col < 4; col++) {
      for (let row = 0; row < 4; row++) {
        let sum = 0;
        for (let k = 0; k < 4; k++) sum += a[k * 4 + row] * b[col * 4 + k];
        out[col * 4 + row] = sum;
      }
    }
    return out;
  }

  function perspective(fovY, aspect, near, far) {
    const f = 1 / Math.tan(fovY / 2);
    return new Float32Array([
      f / aspect, 0, 0, 0,
      0, f, 0, 0,
      0, 0, (far + near) / (near - far), -1,
      0, 0, (2 * far * near) / (near - far), 0
    ]);
  }

  function lookAt(eye, target) {
    const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
    const cross = (a, b) => [
      a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
    const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    const unit = (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return a.map((v) => v / l); };
    const z = unit(sub(eye, target));
    const x = unit(cross([0, 1, 0], z));
    const y = cross(z, x);
    return new Float32Array([
      x[0], y[0], z[0], 0,
      x[1], y[1], z[1], 0,
      x[2], y[2], z[2], 0,
      -dot(x, eye), -dot(y, eye), -dot(z, eye), 1
    ]);
  }

  // Move to (x, y, z), turn around the vertical axis, then scale evenly.
  function model(x, y, z, turn, scale) {
    const s = scale === undefined ? 1 : scale;
    const cos = Math.cos(turn || 0) * s;
    const sin = Math.sin(turn || 0) * s;
    return new Float32Array([
      cos, 0, -sin, 0,
      0, s, 0, 0,
      sin, 0, cos, 0,
      x, y, z, 1
    ]);
  }

  function translate(x, y, z) {
    return model(x, y, z);
  }

  function rotateX(angle) {
    const c = Math.cos(angle);
    const s = Math.sin(angle);
    return new Float32Array([1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1]);
  }

  function rotateY(angle) {
    return model(0, 0, 0, angle);
  }

  function rotateZ(angle) {
    const c = Math.cos(angle);
    const s = Math.sin(angle);
    return new Float32Array([c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
  }

  // Applies the matrices from right to left, like writing A x B x C.
  const chain = (...matrices) => matrices.reduce(multiply);

  WH.math = { multiply, chain, perspective, lookAt, model, translate, rotateX, rotateY, rotateZ };

  if (typeof module !== 'undefined') module.exports = WH;
})(typeof globalThis !== 'undefined' ? globalThis : this);
