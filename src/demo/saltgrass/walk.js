// The walk-in. Each scene is one photograph pushed into relief by its depth
// map, so the camera can really move through it. A doorway in one photo opens
// onto the next: the aperture is cut out and the following scene drawn behind.
//
// walk-<scene>-map.webp is an atlas of greyscale maps, two across, three down:
//   depth (1 = near)    | aperture (where the next scene shows)
//   open water          | palm fronds that sway
//   depth of the layer behind the foreground | its wider aperture
// walk-<scene>-back.webp is that layer: the photo with its foreground painted
// out. It shows wherever the camera sees past an edge.
const BASE = "/demo/saltgrass/walk-";

const VERT = `#version 300 es
precision highp float;
in vec2 uv;
uniform sampler2D map;
uniform vec2 plane, fit, look;   // photo half-size, viewport fit, lens shift
uniform vec3 eye;
uniform float far, back;
out vec2 v; out float vz;
void main(){
  v = uv;
  float d = textureLod(map, clamp(uv, .003, .997)*vec2(.5,1./3.) + vec2(0., back*2./3.), 0.).r;
  float z = 1./mix(1./far, 1., d);
  vec2 p = (uv*2.-1.)*vec2(1.,-1.)*plane;
  vec3 w = vec3(p*z, z) - eye;
  vz = w.z;
  gl_Position = vec4((w.xy + look*w.z)*fit, w.z*1.0002 - .02, w.z);
}`;

const FRAG = `#version 300 es
precision highp float;
in vec2 v; in float vz; out vec4 o;
uniform sampler2D photo, map;
uniform float t, open, alpha, light, far, back;
uniform vec3 tint, eye;
uniform vec2 plane;
const vec2 A = vec2(.5, 1./3.);
float zAt(vec2 u){ return 1./mix(1./far, 1., texture(map, clamp(u, .003, .997)*A).r); }
void main(){
  vec2 uv = v;
  vec2 q = clamp(uv, .003, .997)*A;
  float sway = texture(map, q + A).r;
  uv.x += sway*smoothstep(.62,.1,uv.y)*(sin(t*.6+uv.y*3.)*.0024 + sin(t*1.35+uv.x*24.)*.0007);
  float wet = texture(map, q + vec2(0.,A.y)).r;
  float k = clamp((uv.y-.62)/.38, 0., 1.);
  float f = mix(260., 70., sqrt(k));
  vec2 rip = vec2(sin(uv.y*f - t*1.5 + sin(uv.x*14.+t*.4)*1.8), .35*sin(uv.x*30.+uv.y*f*.6+t*1.1))*mix(.0006,.003,k);
  uv += rip*wet*texture(map, clamp(uv+rip,.003,.997)*A + vec2(0.,A.y)).r;
  vec3 c = texture(photo, uv).rgb;
  float cut = texture(map, q + vec2(.5, back*2./3.)).r*open;
  float a = (1.-cut)*alpha*smoothstep(.02,.2,vz);
  if (back < .5) {
    // where the relief is pulled like rubber across an edge, let the layer behind show
    vec2 e = vec2(1./420., 1./290.);
    vec2 g = vec2(zAt(v+vec2(e.x,0.))-zAt(v-vec2(e.x,0.)), -(zAt(v+vec2(0.,e.y))-zAt(v-vec2(0.,e.y))))/(4.*e*plane);
    vec2 p = (v*2.-1.)*vec2(1.,-1.)*plane;
    float pull = dot(eye.xy - p*eye.z, g)/(zAt(v)*max(vz,.05));
    a *= 1.-smoothstep(1.3, 2.6, abs(pull));
  }
  if (a < .004) discard;
  o = vec4(mix(tint, c, light)*a, a);
}`;

const ease = (x) => x * x * (3 - 2 * x);
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ramp = (x, a, b) => clamp((x - a) / (b - a));

/* scenes: { key, ratio, focus: [x, y] kept in frame when cropped, focusM,
     far, door: [x, y, depth], reach, travel } */
export function createWalk(canvas, scenes, { small, first }) {
  const gl = canvas.getContext("webgl2", { alpha: false, antialias: true, powerPreference: "high-performance" });
  if (!gl) return null;
  const prog = gl.createProgram();
  for (const [type, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]]) {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { console.error(gl.getShaderInfoLog(s)); return null; }
    gl.attachShader(prog, s);
  }
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
  gl.useProgram(prog);
  const U = {};
  for (const n of ["map", "photo", "plane", "fit", "look", "eye", "far", "t", "open", "alpha", "light", "tint", "back"]) U[n] = gl.getUniformLocation(prog, n);
  gl.uniform1i(U.photo, 0);
  gl.uniform1i(U.map, 1);

  // one grid, shared by every scene
  const nx = small ? 300 : 560, ny = small ? 200 : 380;
  const pts = new Float32Array((nx + 1) * (ny + 1) * 2);
  for (let y = 0, i = 0; y <= ny; y++) for (let x = 0; x <= nx; x++) { pts[i++] = x / nx; pts[i++] = y / ny; }
  const idx = new Uint32Array(nx * ny * 6);
  for (let y = 0, i = 0; y < ny; y++) for (let x = 0; x < nx; x++) {
    const a = y * (nx + 1) + x, b = a + 1, c = a + nx + 1, d = c + 1;
    idx.set([a, c, b, b, c, d], i); i += 6;
  }
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, pts, gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, "uv");
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, idx, gl.STATIC_DRAW);
  gl.enable(gl.DEPTH_TEST);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

  const texture = (img, mips) => {
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
    if (mips) gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mips ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return tex;
  };
  const get = (src) => { const im = new Image(); im.src = src; return im.decode().then(() => im); };
  const store = scenes.map(() => ({ state: 0 }));
  let dead = false;
  const load = (i) => {
    const s = store[i];
    if (!s || s.state) return s?.wait;
    s.state = 1;
    s.wait = Promise.all([get((i === 0 && first) || BASE + scenes[i].key + (small ? "-m" : "") + ".webp"), get(BASE + scenes[i].key + "-map.webp"), get(BASE + scenes[i].key + "-back.webp")])
      .then(([p, m, b]) => {
        if (dead) return;
        gl.activeTexture(gl.TEXTURE0);
        s.photo = texture(p, true);
        s.map = texture(m, false);
        s.back = texture(b, false);
        s.state = 2;
      });
    return s.wait;
  };

  let W = 1, H = 1, pos = 0, goal = 0, mx = 0, my = 0, gx = 0, gy = 0, raf = 0, seen = true, then = 0;
  const size = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, small ? 2 : 1.6);
    W = canvas.clientWidth; H = canvas.clientHeight;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    gl.viewport(0, 0, canvas.width, canvas.height);
  };

  // k: 0 = the photograph as shot, 1 = standing in its doorway
  const draw = (i, k, open, alpha, light, now) => {
    const s = scenes[i], st = store[i];
    if (st.state !== 2) return false;
    const view = W / H, px = s.ratio, cover = Math.max(view / px, 1) * 1.05;
    // half-extent of the viewport measured on the photo plane (height 1)
    const hy = 1 / cover, hx = hy * view;
    const [fx, fy] = (view < 0.9 && s.focusM) || s.focus;
    const cx = clamp((fx * 2 - 1) * px, -(px - hx), px - hx), cy = clamp((1 - fy * 2), -(1 - hy), 1 - hy);
    const z = 1 / (1 / s.far + (1 - 1 / s.far) * s.door[2]);
    const ax = (s.door[0] * 2 - 1) * px, ay = 1 - s.door[1] * 2;
    const go = k * s.reach;
    const turn = ease(clamp(k * 1.35));
    gl.uniform2f(U.plane, px, 1);
    gl.uniform2f(U.fit, 1 / hx, 1 / hy);
    // centre the doorway only as fast as the far edges of the photo allow
    const zf = s.far - z * go;
    const hold = (want, a, e, h) => clamp(want, (-e * s.far - a * z * go) / zf + h, (e * s.far - a * z * go) / zf - h);
    gl.uniform2f(U.look, -hold(cx + (ax - cx) * turn, ax, px, hx), -hold(cy + (ay - cy) * turn, ay, 1, hy));
    gl.uniform3f(U.eye, ax * z * go + mx * 0.035 * (1 - k), ay * z * go - my * 0.025 * (1 - k), z * go);
    gl.uniform1f(U.far, s.far);
    gl.uniform1f(U.t, now / 1000);
    gl.uniform1f(U.open, open);
    gl.uniform1f(U.alpha, alpha);
    gl.uniform1f(U.light, light);
    gl.uniform3fv(U.tint, s.tint || [0.03, 0.08, 0.1]);
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, st.map);
    gl.activeTexture(gl.TEXTURE0);
    for (const layer of k > 0.002 ? [1, 0] : [0]) {
      gl.bindTexture(gl.TEXTURE_2D, layer ? st.back : st.photo);
      gl.uniform1f(U.back, layer);
      gl.clear(gl.DEPTH_BUFFER_BIT);
      gl.drawElements(gl.TRIANGLES, idx.length, gl.UNSIGNED_INT, 0);
    }
    return true;
  };

  const frame = (now) => {
    // the camera trails the scroll by the same time on any frame rate
    const dt = Math.min(0.25, Math.max(0, now - then) / 1000);
    then = now;
    const f = 1 - Math.exp(-dt * 8), g = 1 - Math.exp(-dt * 3);
    pos += (goal - pos) * f;
    mx += (gx - mx) * g; my += (gy - my) * g;
    const last = scenes.length - 1;
    const i = clamp(Math.floor(pos), 0, last), t = clamp(pos - i);
    const s = scenes[i];
    load(i); if (i < last && t > 0.05) load(i + 1);
    const settle = (n) => 0.13 * n;
    const walk = ramp(t, s.hold, 1);
    const k = settle(clamp(t / s.hold)) + (1 - settle(1)) * (1 - Math.pow(1 - Math.pow(walk, 1.5), 1.7));
    gl.clearColor(0.03, 0.08, 0.1, 1);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    if (s.night) {
      // no door: lights down, then up again somewhere else
      const dim = ramp(t, 0.72, 0.9);
      if (t > 0.9 && i < last) draw(i + 1, 0, 0, 1, ease(ramp(t, 0.9, 1)), now);
      else draw(i, k, 0, 1, 1 - ease(dim), now);
      return;
    }
    const through = i < last && store[i + 1].state === 2 && walk > 0;
    if (through) draw(i + 1, 0, 0, 1, 1, now);
    draw(i, k, through ? ease(ramp(walk, 0.02, 0.3)) : 0, through ? 1 - ease(ramp(walk, 0.76, 0.94)) : 1, 1, now);
  };
  const loop = (now) => {
    if (dead || !seen) return;
    frame(now);
    raf = requestAnimationFrame(loop);
  };
  const ro = new ResizeObserver(() => { size(); frame(performance.now()); });
  const io = new IntersectionObserver(([e]) => {
    seen = e.isIntersecting;
    cancelAnimationFrame(raf);
    if (seen) raf = requestAnimationFrame(loop);
  });
  size();

  return {
    ready: load(0)?.then(() => { if (!dead) { ro.observe(canvas); io.observe(canvas); } }),
    go(p, jump) { goal = p; if (jump || Math.abs(goal - pos) > 1.5) pos = goal; },
    aim(x, y) { gx = x; gy = y; },
    dispose() {
      dead = true;
      cancelAnimationFrame(raf);
      ro.disconnect(); io.disconnect();
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    },
  };
}
