import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { UNITS } from "./data";

/* The house as a small live model. One unit is about a metre. North, the sea,
   is -z. Nothing is loaded: every wall, palm and wave is made here. */

const H = 3.2; // storey height
const NORTH = Math.PI; // camera azimuths
const HOME = { az: NORTH - 0.4, el: 0.17, r: 76, ty: 3, tx: 0, tz: 0 };
const NORMAL = { N: [0, -1], S: [0, 1], E: [1, 0], W: [-1, 0] };

// where each room sits: x range, z range, floor, and the walls it has windows in
const ROOMS = {
  101: { x: [-19, -10.5], z: [-8, -3], f: 0, faces: "NW" },
  102: { x: [-10.5, -2], z: [-8, -3], f: 0, faces: "N" },
  103: { x: [-2, 7], z: [-8, -3], f: 0, faces: "N" },
  104: { x: [8.6, 14.5], z: [-3, 1], f: 0, faces: "S" },
  105: { x: [14.5, 20.4], z: [-3, 1], f: 0, faces: "SE" },
  106: { x: [8.6, 20.4], z: [-8, -3], f: 0, faces: "NE" },
  201: { x: [-19, -10.5], z: [-8, 1], f: 1, faces: "NSW" },
  202: { x: [-10.5, -2], z: [-8, 1], f: 1, faces: "NS" },
  203: { x: [-2, 7], z: [-8, 1], f: 1, faces: "NS" },
  204: { x: [8.6, 20.4], z: [-8, 1], f: 1, faces: "NSE" },
  C1: { x: [-19, -11], z: [11, 17], f: 0, faces: "NSEW", cottage: true },
  C2: { x: [11, 19], z: [11, 17], f: 0, faces: "NSEW", cottage: true },
};

// light through the day: [hour, zenith, horizon, sun colour, sun, ambient, deep sea, shallow sea]
const DAY = [
  [6, "#7d9cbd", "#f8cdb0", "#ffc79c", 1.6, 1.3, "#2b5f6d", "#79aeb0"],
  [9, "#5ea9d6", "#dcf0f1", "#fff0d6", 2.6, 1.7, "#15708a", "#54c2bd"],
  [13, "#3d94cc", "#cdeaf0", "#ffffff", 2.9, 1.9, "#0f6f90", "#4cc9c4"],
  [16.5, "#6ba6c8", "#f7dcb2", "#ffd693", 2.6, 1.6, "#1f6677", "#5bb5ac"],
  [18.4, "#6f78a8", "#f8a78f", "#ff9d72", 1.8, 1.5, "#4f5c74", "#b98a8c"],
  [19.3, "#2f4c78", "#ee9f8a", "#c9b4d8", 1.0, 1.4, "#2c4760", "#7c7f8c"],
  [20.2, "#0d2742", "#356580", "#a9cdf0", 1.05, 0.95, "#0c3444", "#2a737a"],
  [24, "#061424", "#173c4d", "#a9cdf0", 0.95, 0.8, "#082733", "#1c5560"],
];
const COLS = DAY.map((k) => k.map((v) => (typeof v === "string" ? new THREE.Color(v) : v)));

const rand = (() => { let s = 7; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
const ease = (k) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
const turn = (a, b) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)); // b, by the short way round

function windowTexture() {
  const c = document.createElement("canvas");
  c.width = 96; c.height = 144;
  const g = c.getContext("2d");
  const w = g.createLinearGradient(0, 0, 0, 144);
  w.addColorStop(0, "#d98a35"); w.addColorStop(0.55, "#ffbf62"); w.addColorStop(1, "#e08b3a");
  g.fillStyle = w; g.fillRect(0, 0, 96, 144);
  const lamp = g.createRadialGradient(58, 96, 2, 58, 96, 44);
  lamp.addColorStop(0, "#fff6d8"); lamp.addColorStop(1, "rgba(255,220,150,0)");
  g.fillStyle = lamp; g.fillRect(0, 0, 96, 144);
  g.fillStyle = "rgba(140,66,20,.45)"; g.fillRect(0, 0, 16, 144); g.fillRect(80, 0, 16, 144);
  g.fillStyle = "#f6f2e8";
  g.fillRect(30, 0, 4, 144); g.fillRect(62, 0, 4, 144);
  for (const y of [35, 105]) g.fillRect(0, y, 96, 3);
  g.fillRect(0, 69, 96, 6);
  g.lineWidth = 8; g.strokeStyle = "#f6f2e8"; g.strokeRect(0, 0, 96, 144);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}
function glowTexture() {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const g = c.getContext("2d");
  const r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  r.addColorStop(0, "rgba(255,190,100,1)"); r.addColorStop(0.35, "rgba(255,160,70,.35)"); r.addColorStop(1, "rgba(255,140,50,0)");
  g.fillStyle = r; g.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
}

/* Collects plain geometry per colour, then merges it so the model stays at a
   couple of dozen draw calls. */
function builder(scene) {
  const bins = new Map();
  const put = (color, geo, x = 0, y = 0, z = 0, ry = 0) => {
    const g = geo.index ? geo.toNonIndexed() : geo;
    for (const k of Object.keys(g.attributes)) if (k !== "position" && k !== "normal") g.deleteAttribute(k);
    if (ry) g.rotateY(ry);
    g.translate(x, y, z);
    if (!bins.has(color)) bins.set(color, []);
    bins.get(color).push(g);
  };
  const box = (color, x0, x1, y0, y1, z0, z1) =>
    put(color, new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
  const flush = () => {
    for (const [color, list] of bins) {
      const m = new THREE.Mesh(mergeGeometries(list), new THREE.MeshLambertMaterial({ color, side: THREE.DoubleSide }));
      m.castShadow = m.receiveShadow = true;
      scene.add(m);
    }
  };
  return { put, box, flush };
}

function hipRoof(x0, x1, z0, z1, y, h) {
  const d = (z1 - z0) / 2, zc = (z0 + z1) / 2, a = [x0 + d, y + h, zc], b = [x1 - d, y + h, zc];
  const p = [[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]];
  const tris = [p[0], a, b, p[0], b, p[1], p[2], b, a, p[2], a, p[3], p[3], a, p[0], p[1], b, p[2], p[0], p[1], p[2], p[0], p[2], p[3]];
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(tris.flat(), 3));
  g.computeVertexNormals();
  return g;
}

function palm(put, x, z, h, lean, dir) {
  const top = new THREE.Vector3(Math.cos(dir) * lean, h, Math.sin(dir) * lean);
  const curve = new THREE.QuadraticBezierCurve3(new THREE.Vector3(), new THREE.Vector3(top.x * 0.15, h * 0.6, top.z * 0.15), top);
  put("#6f5a45", new THREE.TubeGeometry(curve, 8, 0.15, 5), x, 0, z);
  const fronds = 11;
  for (let i = 0; i < fronds; i++) {
    const a = (i / fronds) * Math.PI * 2 + rand() * 0.4, len = 2.9 + rand() * 0.8, up = 0.5 + rand() * 0.7, seg = 6, v = [];
    const at = (k, side) => {
      const w = Math.sin(Math.PI * Math.min(1, k * 0.94 + 0.06)) * 0.42 * side;
      const r = len * k, y = up * Math.sin(k * 2.2) - 2.3 * k * k;
      return [Math.cos(a) * r - Math.sin(a) * w, y - Math.abs(w) * 0.55, Math.sin(a) * r + Math.cos(a) * w];
    };
    for (let s = 0; s < seg; s++) for (const side of [-1, 1]) {
      const p0 = at(s / seg, 0), p1 = at((s + 1) / seg, 0), q0 = at(s / seg, side), q1 = at((s + 1) / seg, side);
      v.push(...p0, ...q0, ...p1, ...p1, ...q0, ...q1);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(v, 3));
    g.computeVertexNormals();
    put(i % 3 ? "#3d7347" : "#4f8a4f", g, x + top.x, top.y, z + top.z);
  }
}

function tree(put, x, z, r, color) {
  const h = r * 1.5;
  put("#5b4836", new THREE.CylinderGeometry(0.14, 0.24, h, 6), x, h / 2, z);
  for (let i = 0; i < 6; i++) {
    const a = i * 1.05 + rand(), d = i ? r * 0.62 : 0, s = r * (0.55 + rand() * 0.25);
    put(color, new THREE.IcosahedronGeometry(s, 2).scale(1, 0.78, 1), x + Math.cos(a) * d, h + (i ? rand() * r * 0.35 : r * 0.4), z + Math.sin(a) * d);
  }
}

const SKY_FRAG = `
varying vec3 d; uniform vec3 top, hor, glow, sun; uniform float stars, disc;
float hash(vec3 p){ p = fract(p*vec3(.1031,.103,.0973)); p += dot(p,p.yxz+33.33); return fract((p.x+p.y)*p.z); }
void main(){
  vec3 n = normalize(d);
  vec3 c = mix(hor, top, pow(clamp(n.y*1.7,0.,1.),.62));
  float s = max(dot(n,sun),0.);
  c += glow*(pow(s,6.)*.18 + pow(s,60.)*.25) ;
  c = mix(c, vec3(1.,.97,.88), smoothstep(disc,disc+.0002,s)*.95);
  vec3 g = n*130.; vec3 id = floor(g); float r = hash(id);
  c += stars*step(.9935,r)*smoothstep(.42,.05,length(fract(g)-.5))*smoothstep(.02,.35,n.y)*vec3(.9,.95,1.);
  gl_FragColor = vec4(c,1.);
  #include <colorspace_fragment>
}`;

const SEA_FRAG = `
varying vec3 w; uniform vec3 deep, shallow, hor, glow, sun; uniform float t, night;
void main(){
  vec3 v = normalize(cameraPosition-w); float dist = length(cameraPosition-w);
  float calm = 1./(1.+dist*.02);
  vec2 p = w.xz;
  float sx = cos(p.x*.55+t*.9+sin(p.y*.35))*.5 + cos(p.x*1.3-p.y*.9+t*1.4)*.35 + cos(p.x*3.1+p.y*2.3+t*2.)*.22;
  float sz = cos(p.y*.8+t*1.1+sin(p.x*.3))*.6 + cos(p.y*1.9+p.x*.7+t*1.7)*.35 + cos(p.y*3.7-p.x*2.1+t*2.3)*.22;
  vec3 n = normalize(vec3(sx*.13*calm,1.,sz*.13*calm));
  float shore = smoothstep(-46.,-15.,p.y+sin(p.x*.13)*3.);
  float reef = exp(-pow((p.y+52.+sin(p.x*.07)*5.)/7.,2.));
  vec3 c = mix(deep, shallow, clamp(shore*.85+reef*.75,0.,1.));
  float fres = pow(1.-max(dot(n,v),0.),4.);
  c = mix(c, hor, fres*.75);
  float spec = pow(max(dot(reflect(-sun,n),v),0.),mix(220.,90.,night));
  c += glow*spec*mix(1.1,.75,night);
  float surf = smoothstep(.72,1.,sin((p.y+14.)*1.1+t*.8+sin(p.x*.5)*1.2))*smoothstep(-19.,-14.,p.y)*step(p.y,-13.);
  float brk = reef*smoothstep(.86,1.,sin(p.y*.8+t*.6+sin(p.x*.22)*2.)*.6+sin(p.x*.9+t*.3)*.4);
  c = mix(c, mix(vec3(1.),hor*1.6+.12,night), clamp(surf*.55+brk*.6,0.,1.)*mix(.9,.45,night));
  c = mix(c, hor, smoothstep(90.,300.,dist));
  gl_FragColor = vec4(c,1.);
  #include <colorspace_fragment>
}`;

export function createHouse(canvas, { calm, onHover, onPick, onView }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog("#fff", 100, 420);
  const camera = new THREE.PerspectiveCamera(32, 1, 0.2, 900);

  /* ---- light, sky, sea ---- */
  const sun = new THREE.DirectionalLight("#fff", 2);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -34, right: 34, top: 30, bottom: -26, near: 10, far: 180 });
  sun.shadow.bias = -0.0008;
  sun.shadow.normalBias = 0.06;
  const amb = new THREE.HemisphereLight("#fff", "#8d8a78", 1);
  scene.add(sun, sun.target, amb);

  const uni = {
    top: { value: new THREE.Color() }, hor: { value: new THREE.Color() }, glow: { value: new THREE.Color() },
    deep: { value: new THREE.Color() }, shallow: { value: new THREE.Color() }, sun: { value: new THREE.Vector3(0, 1, 0) },
    stars: { value: 0 }, disc: { value: 0.9995 }, night: { value: 0 }, t: { value: 0 },
  };
  const sky = new THREE.Mesh(
    new THREE.SphereGeometry(600, 32, 20),
    new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: uni, fragmentShader: SKY_FRAG, vertexShader: "varying vec3 d; void main(){ d = position; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }" })
  );
  const sea = new THREE.Mesh(
    new THREE.PlaneGeometry(1100, 1100).rotateX(-Math.PI / 2),
    new THREE.ShaderMaterial({ uniforms: uni, fragmentShader: SEA_FRAG, vertexShader: "varying vec3 w; void main(){ vec4 p = modelMatrix*vec4(position,1.); w = p.xyz; gl_Position = projectionMatrix*viewMatrix*p; }" })
  );
  sea.position.y = -2.1;
  scene.add(sky, sea);

  /* ---- the site ---- */
  const { put, box, flush } = builder(scene);
  const WALL = "#f3efe6", TRIM = "#ffffff", GREEN = "#17483c", ROOF = "#7d7467", STONE = "#d6cab4", WALLSTONE = "#a99c86", GRASS = "#5f8a52", TEAL = "#8fc4b7";

  // the land: a straight sea wall in front of the house, rough coast either side
  const coast = new THREE.Shape();
  coast.moveTo(-420, 60);
  [[-300, 34], [-210, 46], [-150, 22], [-100, 30], [-64, 9], [-44, 15], [-34, 7], [-29, 14], [29, 14], [36, 6], [50, 13], [76, 4], [120, 16], [190, 2], [300, 20], [420, 10]].forEach(([x, y]) => coast.lineTo(x, y));
  coast.lineTo(420, -320); coast.lineTo(-420, -320);
  put(GRASS, new THREE.ExtrudeGeometry(coast, { depth: 6, bevelEnabled: false }).rotateX(-Math.PI / 2), 0, -6.05, 0);
  box(STONE, -29, 29, -6, 0.02, -14.2, -8);
  box(WALLSTONE, -29.2, 29.2, -6, 0.75, -14.7, -14);
  box(STONE, -29.3, 29.3, 0.75, 0.9, -14.85, -13.85);
  for (let i = 0; i < 46; i++) {
    const s = 0.5 + rand() * 1.1;
    put("#7d7566", new THREE.DodecahedronGeometry(s, 0), -33 + rand() * 66, -2.1 + rand() * 0.3, -15.2 - rand() * 2.2, rand() * 3);
  }
  [[-190, -190, 110, 24], [-70, -250, 130, 30], [70, -230, 120, 21], [200, -210, 110, 27], [-320, -170, 100, 20], [330, -190, 110, 22]].forEach(([x, z, r, h]) =>
    put("#4e7a55", new THREE.SphereGeometry(1, 28, 14).scale(r, h, r * 0.7), x, -3, -z));

  // main house, garden wing, cottages
  box(WALL, -19.4, 7.4, 0, H * 2, -8, 1);
  box(WALL, 8.4, 20.6, 0, H * 2 - 0.3, -8, 1);
  box(WALL, 7.4, 8.4, 0, H * 1.2, -6, -1);
  box(TRIM, -19.6, 7.6, H - 0.1, H + 0.12, -8.15, 1.15);
  box(TRIM, 8.25, 20.75, H - 0.1, H + 0.1, -8.15, 1.15);
  put(ROOF, hipRoof(-20.5, 8.3, -10.9, 1.9, H * 2, 3.1));
  put(ROOF, hipRoof(7.7, 21.4, -8.8, 1.8, H * 2 - 0.3, 2.5));
  box(TRIM, -20.4, 8.2, H * 2 - 0.22, H * 2, -10.8, 1.8);
  box(TRIM, 7.8, 21.3, H * 2 - 0.5, H * 2 - 0.3, -8.7, 1.7);
  // upper veranda with its crossed rail
  box(TRIM, -19.6, 7.6, H - 0.2, H + 0.05, -10.6, -8);
  for (let i = 0; i <= 6; i++) {
    const x = -19.4 + i * 4.466;
    put(TRIM, new THREE.CylinderGeometry(0.17, 0.2, H * 2 - 0.2, 10), x, H - 0.1, -10.4);
    if (i === 6) break;
    box(TRIM, x, x + 4.466, H + 0.95, H + 1.05, -10.46, -10.34);
    box(TRIM, x, x + 4.466, H + 0.2, H + 0.28, -10.44, -10.36);
    for (let k = 0; k < 2; k++) for (const s of [-1, 1]) {
      put(TRIM, new THREE.BoxGeometry(2.36, 0.06, 0.05).rotateZ(s * 0.33), x + 1.12 + k * 2.23, H + 0.62, -10.4);
    }
  }
  for (const [x0, x1] of [[-19, -11], [11, 19]]) {
    box(TEAL, x0, x1, 0.3, 3.1, 11, 17);
    box(STONE, x0 - 0.4, x1 + 0.4, 0, 0.3, 8.8, 17.4);
    put("#c9c6bb", hipRoof(x0 - 0.7, x1 + 0.7, 8.4, 17.7, 3.1, 2.1));
    box(TRIM, x0 - 0.6, x1 + 0.6, 2.92, 3.1, 8.5, 17.6);
    for (let i = 0; i <= 3; i++) box(TRIM, x0 - 0.2 + i * 2.75, x0 - 0.02 + i * 2.75, 0.3, 3, 8.95, 9.1);
    box(TRIM, x0 - 0.2, x0 + 2.7, 1.1, 1.2, 8.98, 9.06);
    box(TRIM, x1 - 2.7, x1 + 0.2, 1.1, 1.2, 8.98, 9.06);
  }

  // pool and garden
  box(STONE, -6, 10, -0.2, 0.06, 2.6, 8.2);
  const pool = new THREE.Mesh(new THREE.PlaneGeometry(13, 3.4).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: "#4fc3bd" }));
  pool.position.set(2, 0.09, 5.4);
  scene.add(pool);
  box(STONE, -1, 1.2, -0.2, 0.05, 8, 40);
  box(STONE, -15.5, 15.5, -0.2, 0.04, 9.2, 10.2);
  box("#3f6f45", 8.6, 21, 0, 1.1, -10.4, -9.8);
  [[-25, 3, 2.2], [-27, 21, 2.2], [31, 4, 2.4], [27.5, 14, 2.1], [6.5, 14, 2.3], [-6, 13, 2.5], [-8, 20, 2.6], [9, 21, 2.8], [-22, 22, 3], [23, 23, 3], [-33, 1, 2.4], [34, 1, 2.6], [-44, 22, 3], [39, 12, 3.1], [30, 30, 3.4], [-31, 31, 3.3]]
    .forEach(([x, z, r], i) => tree(put, x, z, r, i % 2 ? "#4c7f48" : "#3c6b42"));
  [[-23.5, -11.4, 8.2, 2.6, 2.6], [-26, -8.5, 6.8, 1.6, 3.6], [23.6, -11, 8.8, 2.4, 0.4], [27, -7.5, 7, 1.8, -0.4], [-10.5, 7, 7.4, 1.4, 2], [12.4, 8, 8, 1.6, 1], [-34, -5, 8, 2, 3.4], [36, -3, 7.8, 2, 0], [-45, -6, 7.5, 2.4, 4], [52, -5, 8.4, 2.4, -1], [4, 19, 8, 1.6, 2], [-28, 18, 8.6, 1.8, 3]]
    .forEach((a) => palm(put, ...a));
  // breakfast tables on the wall
  const bulbs = [];
  for (let i = 0; i < 6; i++) {
    const x = -17 + i * 4.6;
    put(TRIM, new THREE.CylinderGeometry(0.62, 0.66, 0.74, 14), x, 0.38, -12.5);
    for (const s of [-1, 1]) put("#9b7a55", new THREE.BoxGeometry(0.5, 0.85, 0.5), x + s * 1.05, 0.42, -12.5);
    bulbs.push([x, 0.95, -12.5, 1.5]);
  }
  flush();

  /* ---- lamps: strings over the wall, the town along the bay ---- */
  for (let s = 0; s < 6; s++) for (let i = 0; i < 9; i++) {
    const k = i / 8, x = -19.4 + (s + k) * 4.466;
    bulbs.push([x, 3.35 - Math.sin(k * Math.PI) * 0.5, -13.6, 0.55]);
  }
  for (let i = 0; i < 130; i++) {
    const west = i < 95, x = west ? -64 - rand() * 150 : 80 + rand() * 170;
    bulbs.push([x, 0.5 + Math.pow(rand(), 2) * 14, (west ? 4 : 12) + rand() * 60, 0.7 + rand() * 0.6]);
  }
  bulbs.push([-34, -0.6, -66, 2.2], [48, -0.6, -84, 2.4]); // two boats on the reef
  const glow = glowTexture();
  const lampGeo = new THREE.BufferGeometry();
  lampGeo.setAttribute("position", new THREE.Float32BufferAttribute(bulbs.flatMap((b) => b.slice(0, 3)), 3));
  lampGeo.setAttribute("size", new THREE.Float32BufferAttribute(bulbs.map((b) => b[3]), 1));
  const lampUni = { map: { value: glow }, k: { value: 1 }, px: { value: 1 } };
  scene.add(new THREE.Points(lampGeo, new THREE.ShaderMaterial({
    uniforms: lampUni, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: "attribute float size; uniform float px; void main(){ vec4 p = modelViewMatrix*vec4(position,1.); gl_Position = projectionMatrix*p; gl_PointSize = max(size*px/-p.z,2.); }",
    fragmentShader: "uniform sampler2D map; uniform float k; void main(){ vec4 c = texture2D(map,gl_PointCoord); gl_FragColor = vec4(vec3(1.,.74,.42)*c.a*k*1.7,1.); }",
  })));
  for (const [x, z] of [[-34, -66], [48, -84]]) {
    const hull = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 6, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2).scale(2.6, 0.9, 0.8), new THREE.MeshLambertMaterial({ color: "#d8e3dd", side: THREE.DoubleSide }));
    hull.position.set(x, -1.45, z);
    scene.add(hull);
  }
  const porch = [[-10, 2.4, -11.8], [2, 2.4, -11.8], [2, 2.2, 6]].map(([x, y, z]) => {
    const l = new THREE.PointLight("#ffb765", 0, 16, 1.6);
    l.position.set(x, y, z);
    scene.add(l);
    return l;
  });

  /* ---- rooms: windows that light when free ---- */
  const winTex = windowTexture();
  const winGeo = new THREE.PlaneGeometry(1.15, 1.75);
  const shutter = new THREE.BoxGeometry(0.52, 1.8, 0.07);
  const shutterMat = new THREE.MeshLambertMaterial({ color: GREEN });
  const frameMat = new THREE.MeshBasicMaterial({ color: "#ffc46c" });
  const hits = [], rooms = {};
  const dark = new THREE.Color("#20393c"), lit = new THREE.Color("#ffffff");

  for (const [id, r] of Object.entries(ROOMS)) {
    const y0 = r.f * H + (r.cottage ? 0.3 : 0);
    const mat = new THREE.MeshBasicMaterial({ map: winTex, fog: false });
    const halo = new THREE.MeshBasicMaterial({ map: glow, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 });
    const room = rooms[id] = { id, mat, halo, lit: 0, want: 0, delay: 0, dim: 1, frames: [], faces: [] };
    for (const f of r.faces) {
      const [nx, nz] = NORMAL[f], ns = nz !== 0;
      const [a, b] = ns ? r.x : r.z;
      const wall = f === "N" ? r.z[0] : f === "S" ? r.z[1] : f === "E" ? r.x[1] + (r.cottage ? 0 : 0.2) : r.x[0] - (r.cottage ? 0 : 0.4);
      const n = Math.max(1, Math.round((b - a) / 3.3)), ry = Math.atan2(nx, nz);
      const place = (o, along, out, y) => {
        o.position.set(ns ? along : wall + nx * out, y, ns ? wall + nz * out : along);
        o.rotation.y = ry;
        scene.add(o);
      };
      for (let i = 0; i < n; i++) {
        const u = a + ((i + 0.5) / n) * (b - a), y = y0 + 1.45;
        place(new THREE.Mesh(winGeo, mat), u, 0.06, y);
        const h = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 4.6), halo);
        h.renderOrder = 2;
        place(h, u, 0.14, y);
        for (const s of [-1, 1]) {
          const m = new THREE.Mesh(shutter, shutterMat);
          m.castShadow = true;
          place(m, u + s * 0.88, 0.05, y);
        }
      }
      // a lamp-coloured frame drawn round the room's wall on hover and pick
      const g = new THREE.Group(), w = b - a - 0.25, hh = H - 0.5;
      [[w, 0.1, 0, hh / 2], [w, 0.1, 0, -hh / 2], [0.1, hh, w / 2, 0], [0.1, hh, -w / 2, 0]].forEach(([fw, fh, fx, fy]) => {
        const m = new THREE.Mesh(new THREE.BoxGeometry(fw, fh, 0.1), frameMat);
        m.position.set(fx, fy, 0);
        g.add(m);
      });
      g.visible = false;
      place(g, (a + b) / 2, 0.2, y0 + H / 2 - 0.05);
      room.frames.push(g);
      room.faces.push({ f, p: new THREE.Vector3(ns ? (a + b) / 2 : wall, y0 + 1.5, ns ? wall : (a + b) / 2), n: new THREE.Vector3(nx, 0, nz) });
    }
    const hit = new THREE.Mesh(new THREE.BoxGeometry(r.x[1] - r.x[0] + 0.5, H - 0.1, r.z[1] - r.z[0] + 0.5), new THREE.MeshBasicMaterial({ visible: false }));
    hit.position.set((r.x[0] + r.x[1]) / 2, y0 + H / 2, (r.z[0] + r.z[1]) / 2);
    hit.userData.id = id;
    scene.add(hit);
    hits.push(hit);
  }

  // kitchen and lobby doors onto the garden: never lit, they are not for sale
  const plain = new THREE.MeshBasicMaterial({ map: winTex, color: "#5d5a4e" });
  for (const x of [-16.5, -12.7, -8.9, -5.1, -1.3, 2.5, 5.4]) {
    const d = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 2.4), plain);
    d.position.set(x, 1.25, 1.06);
    scene.add(d);
    for (const k of [-1, 1]) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(0.62, 2.45, 0.07), shutterMat);
      m.position.set(x + k * 1.05, 1.25, 1.05);
      scene.add(m);
    }
  }

  /* ---- time of day ---- */
  let hour = 20;
  const mix = new THREE.Color();
  const applyHour = (h) => {
    hour = h;
    let i = 0;
    while (i < COLS.length - 2 && h > COLS[i + 1][0]) i++;
    const a = COLS[i], b = COLS[i + 1], k = THREE.MathUtils.clamp((h - a[0]) / (b[0] - a[0]), 0, 1);
    const c = (n) => mix.copy(a[n]).lerp(b[n], k);
    const v = (n) => a[n] + (b[n] - a[n]) * k;
    uni.top.value.copy(c(1)); uni.hor.value.copy(c(2)); uni.glow.value.copy(c(3));
    uni.deep.value.copy(c(6)); uni.shallow.value.copy(c(7));
    scene.fog.color.copy(uni.hor.value);
    sun.color.copy(uni.glow.value); sun.intensity = v(4);
    amb.color.copy(uni.top.value).lerp(lit, 0.45); amb.intensity = v(5);
    const night = THREE.MathUtils.smoothstep(h, 18.4, 20.4);
    // the sun crosses the sea side from east to west; the moon takes over after dusk
    const s = h < 19.2 ? ((h - 5.4) / 13.8) * Math.PI : ((h - 18.4) / 9) * Math.PI;
    if (h < 19.2) uni.sun.value.set(Math.cos(s) * 0.95, Math.max(0.05, Math.sin(s) * 0.95), -0.62).normalize();
    else uni.sun.value.set(Math.cos(s) * 0.55, 0.12 + Math.sin(s) * 0.5, -0.85).normalize();
    uni.disc.value = h < 19.2 ? 0.9993 : 0.99965;
    uni.night.value = night;
    uni.stars.value = THREE.MathUtils.smoothstep(h, 19.3, 21);
    sun.position.copy(uni.sun.value).multiplyScalar(90);
    lampUni.k.value = Math.max(night, 1 - THREE.MathUtils.smoothstep(h, 6, 7.2)) * 1;
    porch.forEach((l) => { l.intensity = night * 13; });
    pool.material.color.set("#4fc3bd").lerp(mix.set("#2f9a95"), night);
    renderer.shadowMap.needsUpdate = true;
  };

  /* ---- camera ---- */
  const cam = { ...HOME }, goal = { ...HOME };
  let mode = "orbit", tween = null, shift = null, look = { yaw: 0, pitch: 0 }, base = null, wide = 1, touched = false;
  const pos = new THREE.Vector3(), aim = new THREE.Vector3();
  const orbitPose = (c) => {
    const r = c.r * wide;
    pos.set(c.tx + Math.sin(c.az) * Math.cos(c.el) * r, c.ty + Math.sin(c.el) * r, Math.cos(c.az) * Math.cos(c.el) * r - 3 + c.tz);
    aim.set(c.tx, c.ty + 0.5, -2 + c.tz);
  };
  const viewPose = () => {
    pos.copy(base.pos);
    const y = base.yaw + look.yaw;
    aim.set(pos.x + Math.sin(y), pos.y + Math.sin(look.pitch) - 0.1, pos.z + Math.cos(y));
  };
  const go = (ms = 2200) => {
    tween = { t0: performance.now(), ms: calm ? 1 : ms, from: camera.position.clone(), q: camera.quaternion.clone(), fov: camera.fov };
  };
  const probe = new THREE.PerspectiveCamera();

  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  const pickAt = (e) => {
    const b = canvas.getBoundingClientRect();
    ndc.set(((e.clientX - b.left) / b.width) * 2 - 1, -((e.clientY - b.top) / b.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    return ray.intersectObjects(hits)[0]?.object.userData.id ?? null;
  };

  let drag = null, hover = null, selected = null;
  const down = (e) => { drag = { x: e.clientX, y: e.clientY, moved: false, id: e.pointerId }; };
  const move = (e) => {
    if (drag && drag.id === e.pointerId) {
      const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      if (!drag.moved && Math.hypot(dx, dy) < 6) return;
      if (!drag.moved) canvas.setPointerCapture?.(e.pointerId);
      drag.moved = touched = true;
      drag.x = e.clientX; drag.y = e.clientY;
      if (mode === "view") {
        look.yaw = THREE.MathUtils.clamp(look.yaw + dx * 0.0032, -1.15, 1.15);
        look.pitch = THREE.MathUtils.clamp(look.pitch + dy * 0.0024, -0.4, 0.5);
      } else {
        goal.az -= dx * 0.0065;
        if (e.pointerType === "mouse") goal.el = THREE.MathUtils.clamp(goal.el + dy * 0.004, 0.1, 0.95);
      }
      wake();
    } else if (e.pointerType === "mouse" && mode === "orbit") {
      const id = pickAt(e);
      if (id !== hover) onHover(id);
      canvas.style.cursor = id ? "pointer" : "grab";
    }
  };
  const up = (e) => {
    if (drag && !drag.moved && mode === "orbit") { const id = pickAt(e); if (id) onPick(id); }
    drag = null;
  };
  const cancel = () => { drag = null; };
  const leave = () => { if (hover) onHover(null); };
  canvas.addEventListener("pointerdown", down);
  canvas.addEventListener("pointermove", move);
  canvas.addEventListener("pointerup", up);
  canvas.addEventListener("pointercancel", cancel);
  canvas.addEventListener("pointerleave", leave);

  /* ---- frame ---- */
  const labels = new Map(), tmp = new THREE.Vector3();
  let raf = 0, visible = false, last = 0, width = 1, height = 1, dead = false;

  // is anything of the house between the camera and this window?
  const clear = (p, id) => {
    const to = new THREE.Vector3().copy(p).sub(camera.position), far = to.length();
    ray.set(camera.position, to.normalize());
    const first = ray.intersectObjects(hits)[0];
    return !first || first.object.userData.id === id || first.distance > far;
  };
  const placeLabels = () => {
    for (const [id, el] of labels) {
      if (!el) continue;
      let best = null, score = 0.12;
      for (const face of rooms[id].faces) {
        const s = tmp.copy(camera.position).sub(face.p).normalize().dot(face.n);
        if (s > score && clear(face.p, id)) { score = s; best = face; }
      }
      const show = best && mode === "orbit" && !tween;
      el.style.opacity = show ? 1 : 0;
      el.style.visibility = show ? "visible" : "hidden";
      if (!show) continue;
      tmp.copy(best.p).setY(best.p.y + 1.35).project(camera);
      const x = ((tmp.x + 1) / 2) * width, y = ((1 - tmp.y) / 2) * height;
      if (width >= 900 && x < 480 && y < 500) el.style.visibility = "hidden"; // the heading is there
      el.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%)`;
    }
  };

  const frame = (now) => {
    raf = 0;
    if (dead || !visible) return;
    const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
    last = now;
    if (!calm) uni.t.value += dt;
    let busy = !calm;

    const k = calm ? 1 : 1 - Math.exp(-dt * 6);
    if (!touched && !calm && !selected && mode === "orbit") goal.az = HOME.az + Math.sin(now / 9000) * 0.16;
    for (const key of ["az", "el", "r", "ty", "tx", "tz"]) cam[key] += (goal[key] - cam[key]) * k;
    if (mode === "view") viewPose(); else orbitPose(cam);
    let fov = mode === "view" ? 62 : 32;
    if (tween) {
      const q = Math.min(1, (now - tween.t0) / tween.ms), e = ease(q);
      probe.position.copy(pos); probe.up.set(0, 1, 0); probe.lookAt(aim);
      camera.position.lerpVectors(tween.from, pos, e);
      // rise over the sea wall on the way instead of cutting through it
      camera.position.y += Math.sin(q * Math.PI) * 1.6;
      camera.quaternion.slerpQuaternions(tween.q, probe.quaternion, e);
      fov = tween.fov + (fov - tween.fov) * e;
      if (q >= 1) tween = null; else busy = true;
    } else {
      camera.position.copy(pos);
      camera.lookAt(aim);
    }
    // keep the house clear of the heading on its left and the card on its right
    const small = width < 900;
    const want = mode === "view" ? [0, 0] : [small ? 0 : selected ? -0.04 : 0.11, small ? (selected ? -0.12 : 0.1) : 0.06];
    shift = shift && !calm ? shift.map((v, i) => v + (want[i] - v) * k) : want;
    camera.fov = fov;
    camera.setViewOffset(width, height, -shift[0] * width, -shift[1] * height, width, height);
    lampUni.px.value = (height * renderer.getPixelRatio()) / (2 * Math.tan((camera.fov * Math.PI) / 360));

    for (const r of Object.values(rooms)) {
      if (r.delay > 0) { r.delay -= dt; busy = true; } else if (Math.abs(r.lit - r.want) > 0.005) {
        r.lit = calm ? r.want : r.lit + (r.want - r.lit) * Math.min(1, dt * 7);
        busy = true;
      }
      r.mat.color.copy(dark).lerp(lit, r.lit).multiplyScalar(1 - (1 - r.dim) * 0.6);
      r.halo.opacity = r.lit * r.dim * (0.05 + 0.2 * uni.night.value);
      const on = mode === "orbit" && (r.id === selected || r.id === hover);
      r.frames.forEach((f) => { f.visible = on; });
    }
    if (mode === "view") Object.values(rooms).forEach((r) => { r.halo.opacity *= 0.25; });
    renderer.render(scene, camera);
    camera.updateMatrixWorld();
    placeLabels();
    if (busy) wake();
  };
  const wake = () => { if (!raf && visible && !dead) raf = requestAnimationFrame(frame); };

  const resize = () => {
    width = canvas.clientWidth || 1; height = canvas.clientHeight || 1;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, width < 720 ? 1.75 : 2));
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    // narrow screens step back until the whole house fits
    wide = Math.max(1, 1.02 / camera.aspect);
    scene.fog.near = 34 + HOME.r * wide;
    scene.fog.far = 354 + HOME.r * wide;
    wake();
  };
  const ro = new ResizeObserver(resize);
  ro.observe(canvas);
  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; last = performance.now(); wake(); }, { rootMargin: "80px" });
  io.observe(canvas);
  applyHour(hour);

  return {
    labels,
    setRooms(state) {
      let i = 0;
      for (const u of UNITS) {
        const r = rooms[u.id], s = state[u.id], want = s.free ? 1 : 0;
        if (want !== r.want) { r.want = want; r.delay = calm ? 0 : 0.12 + i++ * 0.09; }
        r.dim = s.fits ? 1 : 0.25;
      }
      wake();
    },
    setHover(id) { hover = id; wake(); },
    setSelected(id) {
      selected = id;
      // lean in on the chosen room, step back when it is let go
      goal.tx = id ? rooms[id].faces[0].p.x * 0.7 : 0;
      goal.tz = { C1: 14, C2: 5 }[id] ?? 0; // keep the cottage clear of the room card
      goal.r = id ? 56 : HOME.r;
      // garden rooms sit behind trees, so look down on them from higher up
      goal.el = id && rooms[id].faces[0].n.z > 0 ? 0.5 : id && ROOMS[id].cottage ? 0.3 : HOME.el;
      if (id && mode === "orbit") {
        // bring the room's best wall round, unless it is already in sight
        const seen = rooms[id].faces.some((f) => tmp.copy(camera.position).sub(f.p).normalize().dot(f.n) > 0.45);
        if (ROOMS[id].cottage) {
          // round to the garden end, where the porch and the pool are both in view
          goal.az = turn(goal.az, (rooms[id].faces[0].p.x < 0 ? -1 : 1) * (Math.PI / 2 + 0.4));
        } else if (!seen) {
          const n = rooms[id].faces[0].n;
          goal.az = turn(goal.az, Math.atan2(n.x, n.z) + (rooms[id].faces[0].p.x > 0 ? 0.3 : -0.3) * (n.z < 0 ? -1 : 1));
        }
        touched = true;
      }
      wake();
    },
    setHour(h) { applyHour(h); wake(); },
    enterView(id) {
      const f = rooms[id].faces[0];
      base = { pos: f.p.clone().addScaledVector(f.n, 0.5), yaw: Math.atan2(f.n.x, f.n.z) };
      if (f.n.z > 0) base.yaw = Math.atan2(2 - f.p.x, 9 - f.p.z); // garden rooms and
      if (ROOMS[id].cottage) base.yaw = Math.atan2(2 - f.p.x, 3 - f.p.z); // cottages look across the pool
      // on the upper veranda, stand between two columns rather than behind one
      if (ROOMS[id].f && f.n.z < 0 && f.p.x < 8) base.pos.x = -17.17 + Math.round((f.p.x + 17.17) / 4.466) * 4.466;
      base.pos.y += 0.25;
      look = { yaw: 0, pitch: 0 };
      mode = "view";
      go();
      onView(id);
      wake();
    },
    exitView() {
      if (mode !== "view") return;
      mode = "orbit";
      go(1700);
      onView(null);
      wake();
    },
    turnBy(a) { touched = true; goal.az += a; wake(); },
    dispose() {
      dead = true;
      cancelAnimationFrame(raf);
      ro.disconnect(); io.disconnect();
      scene.traverse((o) => { o.geometry?.dispose(); [].concat(o.material ?? []).forEach((m) => m.dispose()); });
      winTex.dispose(); glow.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
}
