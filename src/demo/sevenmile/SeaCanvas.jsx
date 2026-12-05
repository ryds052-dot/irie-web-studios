import { useEffect, useRef } from "react";

// Full-screen water shader: caustic light on a turquoise-to-deep gradient,
// god rays from the surface, and a soft light that follows the pointer.
const frag = /* glsl */ `
precision highp float;
uniform float uTime;
uniform vec2 uRes;
uniform vec2 uMouse;
varying vec2 vUv;

float caustic(vec2 p, float t) {
  vec2 i = p;
  float c = 1.0;
  float inten = 0.005;
  for (int n = 0; n < 5; n++) {
    float tt = t * (1.0 - (3.5 / float(n + 1)));
    i = p + vec2(cos(tt - i.x) + sin(tt + i.y), sin(tt - i.y) + cos(tt + i.x));
    c += 1.0 / length(vec2(p.x / (sin(i.x + tt) / inten), p.y / (cos(i.y + tt) / inten)));
  }
  c /= 5.0;
  c = 1.17 - pow(c, 1.4);
  return pow(abs(c), 8.0);
}

void main() {
  vec2 uv = vUv;
  float aspect = uRes.x / uRes.y;
  vec2 p = vec2(uv.x * aspect, uv.y);

  // depth gradient: lagoon turquoise at the top, Negril blue below
  vec3 top = vec3(0.24, 0.80, 0.78);
  vec3 mid = vec3(0.04, 0.45, 0.55);
  vec3 deep = vec3(0.01, 0.10, 0.15);
  vec3 col = mix(deep, mid, smoothstep(0.0, 0.65, uv.y));
  col = mix(col, top, smoothstep(0.55, 1.0, uv.y));

  // caustics, strongest near the surface
  float t = uTime * 0.35;
  float c = caustic(mod(p * 5.5, 6.2831) - 250.0, t);
  col += vec3(0.55, 0.95, 0.9) * c * (0.12 + 0.35 * smoothstep(0.2, 1.0, uv.y));

  // god rays from the surface
  float rays = 0.0;
  float x = (uv.x - 0.5) * aspect;
  rays += sin(x * 9.0 + uTime * 0.25 + sin(x * 3.0) * 1.5) * 0.5 + 0.5;
  rays *= sin(x * 23.0 - uTime * 0.4) * 0.5 + 0.5;
  col += vec3(0.6, 1.0, 0.95) * pow(rays, 3.0) * 0.18 * smoothstep(0.15, 1.0, uv.y);

  // pointer light
  vec2 m = vec2(uMouse.x * aspect, uMouse.y);
  float d = distance(p, m);
  col += vec3(0.35, 0.9, 0.85) * 0.22 * exp(-d * d * 9.0);

  // vignette
  col *= 0.75 + 0.25 * smoothstep(1.2, 0.2, distance(uv, vec2(0.5, 0.6)));
  gl_FragColor = vec4(col, 1.0);
}
`;

const vert = /* glsl */ `
attribute vec2 position;
varying vec2 vUv;
void main() { vUv = position * 0.5 + 0.5; gl_Position = vec4(position, 0.0, 1.0); }
`;

// Raw WebGL, no library: one full-screen triangle pair and a fragment shader.
export default function SeaCanvas({ className = "" }) {
  const host = useRef(null);

  useEffect(() => {
    const el = host.current;
    const canvas = document.createElement("canvas");
    const gl = canvas.getContext("webgl", { antialias: false, alpha: false, powerPreference: "high-performance" });
    if (!gl) return; // no WebGL: the CSS gradient behind stays

    const compile = (type, src) => {
      const sh = gl.createShader(type);
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      return gl.getShaderParameter(sh, gl.COMPILE_STATUS) ? sh : null;
    };
    const vs = compile(gl.VERTEX_SHADER, vert);
    const fs = compile(gl.FRAGMENT_SHADER, frag);
    if (!vs || !fs) return;
    const prog = gl.createProgram();
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, "position");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const uTime = gl.getUniformLocation(prog, "uTime");
    const uRes = gl.getUniformLocation(prog, "uRes");
    const uMouse = gl.getUniformLocation(prog, "uMouse");

    el.appendChild(canvas);
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const size = () => {
      const w = el.clientWidth, h = el.clientHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(uRes, w, h);
    };
    size();
    const ro = new ResizeObserver(size);
    ro.observe(el);

    const mouse = { x: 0.65, y: 0.7, tx: 0.65, ty: 0.7 };
    const move = (e) => {
      const r = el.getBoundingClientRect();
      mouse.tx = (e.clientX - r.left) / r.width;
      mouse.ty = 1 - (e.clientY - r.top) / r.height;
    };
    window.addEventListener("pointermove", move, { passive: true });

    let visible = true;
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; });
    io.observe(el);

    const draw = (t) => {
      mouse.x += (mouse.tx - mouse.x) * 0.05;
      mouse.y += (mouse.ty - mouse.y) * 0.05;
      gl.uniform1f(uTime, t);
      gl.uniform2f(uMouse, mouse.x, mouse.y);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
    };

    let raf;
    const start = performance.now();
    const frame = (now) => {
      raf = requestAnimationFrame(frame);
      if (!visible || document.hidden) return;
      draw(8 + (now - start) / 1000);
    };
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) draw(8);
    else raf = requestAnimationFrame(frame);
    el.classList.add("is-live");

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", move);
      ro.disconnect();
      io.disconnect();
      gl.deleteBuffer(buf);
      gl.deleteProgram(prog);
      gl.getExtension("WEBGL_lose_context")?.loseContext();
      canvas.remove();
    };
  }, []);

  return <div ref={host} className={`sm-sea ${className}`} aria-hidden="true" />;
}
