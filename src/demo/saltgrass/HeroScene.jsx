import { useEffect, useRef, useState } from "react";
import { calm } from "./parts";

// The hero photograph, alive: water moves, palms sway, and night falls with
// scroll. hero-mask.webp marks what is what in the photo:
//   red = open sky and water, green = lit windows, blue = light they spill.
const BASE = "/demo/saltgrass/";
const SRCSET = `${BASE}hero-dusk-1600.webp 1600w, ${BASE}hero-dusk-2560.webp 2560w`;
const ASPECT = 2560 / 1434;
const HORIZON = 0.625;

const VERT = `#version 300 es
in vec2 p; out vec2 st;
void main(){ st = vec2(p.x*.5+.5, .5-p.y*.5); gl_Position = vec4(p,0.,1.); }`;

const FRAG = `#version 300 es
precision highp float;
in vec2 st; out vec4 o;
uniform sampler2D photo, mask;
uniform vec2 cover, shift;
uniform float t, night;
float hash(vec2 p){ p = fract(p*vec2(123.34,456.21)); p += dot(p,p+45.32); return fract(p.x*p.y); }
void main(){
  vec2 uv = st*cover + shift;
  float h = ${HORIZON.toFixed(3)};
  // palms lean on the breeze; the sky behind is smooth enough to move with them
  float lean = smoothstep(.55,.05,uv.y)*smoothstep(.53,.43,uv.x);
  uv.x += lean*(sin(t*.55+uv.y*3.)*.0022 + sin(t*1.3+uv.x*22.)*.0007);
  // water: long swell far out, shorter ripples close in
  vec3 m = texture(mask, uv).rgb;
  float depth = clamp((uv.y-h)/(1.-h),0.,1.);
  float wet = m.r*step(h+.004,uv.y);
  float f = mix(260.,70.,sqrt(depth));
  vec2 d = vec2(sin(uv.y*f - t*1.5 + sin(uv.x*14.+t*.4)*1.8), sin(uv.x*30.+uv.y*f*.6+t*1.1)*.35);
  vec2 wuv = uv + d*mix(.0007,.0034,depth)*wet;
  float still = texture(mask, wuv).r;
  uv = mix(uv, wuv, wet*smoothstep(.2,.9,still));
  vec3 c = texture(photo, uv).rgb;
  vec3 k = texture(mask, uv).rgb;
  // night: cool the light down, keep the windows burning
  float l = dot(c, vec3(.3,.59,.11));
  vec3 n = (l*.62 + c*.38)*vec3(.168,.358,.414);
  float flick = 1.+.035*sin(t*7.+uv.x*40.)*sin(t*3.1);
  n += c*vec3(1.,.62,.3)*k.b*.7*flick;
  n = mix(n, min(c*vec3(1.2,1.06,.86),1.)*flick, k.g);
  float sky = k.r*step(uv.y,h);
  vec2 g = uv*vec2(${ASPECT.toFixed(3)},1.)*95.;
  vec2 id = floor(g); float r = hash(id);
  float star = smoothstep(.09,.0,length(fract(g)-.5-.3*vec2(hash(id+3.)-.5,hash(id+7.)-.5)));
  n += sky*star*step(.955,r)*(.35+.65*abs(sin(t*.7+r*90.)))*vec3(.85,.93,1.)*smoothstep(h,.25,uv.y);
  // moonlight catching the chop
  float glint = pow(max(0.,sin(uv.y*f*1.4-t*1.5+sin(uv.x*50.+t)*2.)*sin(uv.x*95.+t*.8)),9.);
  n += wet*glint*vec3(.5,.66,.7)*.3*(1.-depth*.6);
  o = vec4(mix(c, n, night), 1.);
}`;

function start(canvas, img, maskImg, wrap, still) {
  const gl = canvas.getContext("webgl2", { antialias: false, alpha: false, powerPreference: "low-power" });
  if (!gl) return null;
  const prog = gl.createProgram();
  for (const [type, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]]) {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    gl.attachShader(prog, s);
  }
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(gl.getAttribLocation(prog, "p"));
  gl.vertexAttribPointer(gl.getAttribLocation(prog, "p"), 2, gl.FLOAT, false, 0, 0);
  [img, maskImg].forEach((im, i) => {
    gl.activeTexture(gl.TEXTURE0 + i);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  });
  const u = (n) => gl.getUniformLocation(prog, n);
  const uCover = u("cover"), uShift = u("shift"), uT = u("t"), uNight = u("night");
  gl.uniform1i(u("photo"), 0);
  gl.uniform1i(u("mask"), 1);

  let raf = 0, visible = true, dead = false;
  const size = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
    canvas.width = Math.round(canvas.clientWidth * dpr);
    canvas.height = Math.round(canvas.clientHeight * dpr);
    gl.viewport(0, 0, canvas.width, canvas.height);
  };
  const draw = (now) => {
    const night = Number(wrap.style.getPropertyValue("--n") || 0);
    const c = canvas.width / canvas.height;
    const zoom = 1 - night * 0.06;
    const sx = Math.min(1, c / ASPECT) * zoom, sy = Math.min(1, ASPECT / c) * zoom;
    const fx = canvas.clientWidth < 720 ? 0.7 : 0.5;
    gl.uniform2f(uCover, sx, sy);
    gl.uniform2f(uShift, (1 - sx) * fx, (1 - sy) * 0.5);
    gl.uniform1f(uT, still ? 0 : now / 1000);
    gl.uniform1f(uNight, night);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  const loop = (now) => {
    if (dead || !visible) return;
    draw(now);
    if (!still) raf = requestAnimationFrame(loop);
  };
  const ro = new ResizeObserver(() => { size(); draw(performance.now()); });
  ro.observe(canvas);
  const io = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    cancelAnimationFrame(raf);
    if (visible) raf = requestAnimationFrame(loop);
  });
  io.observe(canvas);
  size();
  return () => {
    dead = true;
    cancelAnimationFrame(raf);
    ro.disconnect();
    io.disconnect();
    gl.getExtension("WEBGL_lose_context")?.loseContext();
  };
}

export default function HeroScene({ wrap }) {
  const img = useRef(null);
  const host = useRef(null);
  const [live, setLive] = useState(false);

  useEffect(() => {
    let stop, gone = false;
    // a fresh canvas per mount: a released context cannot be reused
    const canvas = document.createElement("canvas");
    canvas.setAttribute("aria-hidden", "true");
    host.current.appendChild(canvas);
    const mask = new Image();
    mask.src = `${BASE}hero-mask.webp`;
    Promise.all([img.current.decode(), mask.decode()])
      .then(() => {
        if (gone) return;
        stop = start(canvas, img.current, mask, wrap.current, calm());
        if (stop) setLive(true);
      })
      .catch(() => { /* the photograph alone is a complete hero */ });
    return () => { gone = true; stop?.(); canvas.remove(); };
  }, [wrap]);

  return (
    <div ref={host} className={"sg-hero-scene" + (live ? " is-live" : "")}>
      <img
        ref={img}
        src={`${BASE}hero-dusk-1600.webp`}
        srcSet={SRCSET}
        sizes="max(100vw, 179svh)"
        width="2560" height="1434"
        fetchPriority="high"
        alt="Saltgrass House at dusk: a white two-storey house with green shutters beside a long pool on the sea wall"
      />
    </div>
  );
}
