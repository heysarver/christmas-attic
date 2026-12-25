/* =========================================================================
   CHRISTMAS ATTIC  —  Part 1: core, textures, renderer, post pipeline
   Full-resolution render, bloom, depth-aware tilt-shift, ordered dither
   ========================================================================= */
(function () {
'use strict';

const V3 = THREE.Vector3;
const TAU = Math.PI * 2;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const lerp = (a, b, t) => a + (b - a) * t;
const rand = (a, b) => a + Math.random() * (b - a);
const randi = (a, b) => Math.floor(a + Math.random() * (b - a + 1));
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const damp = (a, b, lambda, dt) => lerp(a, b, 1 - Math.exp(-lambda * dt));

function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* ---------------------------- texture helpers ---------------------------- */
function mkCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  return c;
}
function mkTex(canvas, rx, ry, srgb) {
  const t = new THREE.CanvasTexture(canvas);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(rx === undefined ? 1 : rx, ry === undefined ? 1 : ry);
  t.anisotropy = 4;
  if (srgb !== false) t.encoding = THREE.sRGBEncoding;
  return t;
}
/* draw a colour pass and a matching bump pass from the same seeded layout */
function pairTex(draw, size, rx, ry) {
  const c = mkCanvas(size, size), g = c.getContext('2d');
  const b = mkCanvas(size, size), gb = b.getContext('2d');
  draw(g, size, false);
  draw(gb, size, true);
  const col = mkTex(c, rx, ry, true);
  const bmp = mkTex(b, rx, ry, false);
  bmp.encoding = THREE.LinearEncoding;
  return { col: col, bump: bmp };
}
function gray(v) { const n = Math.max(0, Math.min(255, Math.round(v * 255))); return 'rgb(' + n + ',' + n + ',' + n + ')'; }

/* ---------------------------- procedural textures ---------------------------- */
function drawPlanks(g, S, bump) {
  const rng = mulberry32(4242);
  const rows = 6, rh = S / rows;
  g.fillStyle = bump ? gray(0.08) : '#241c14';
  g.fillRect(0, 0, S, S);
  for (let r = 0; r < rows; r++) {
    const h0 = 26 + rng() * 16, s0 = 14 + rng() * 12;
    g.fillStyle = bump ? gray(0.55 + rng() * 0.16) : 'hsl(' + (26 + rng() * 8) + ',' + s0 + '%,' + h0 + '%)';
    g.fillRect(0, r * rh + 1.4, S, rh - 2.8);
    for (let i = 0; i < 46; i++) {
      g.strokeStyle = bump ? gray(0.35 - rng() * 0.14) : 'rgba(16,11,6,' + (0.05 + rng() * 0.16) + ')';
      g.lineWidth = 0.5 + rng() * 1.4;
      const y = r * rh + 2 + rng() * (rh - 4);
      g.beginPath(); g.moveTo(0, y);
      for (let x = 0; x <= S; x += 10) g.lineTo(x, y + Math.sin(x * 0.045 + i) * 1.7);
      g.stroke();
    }
    for (let k = 0; k < 2; k++) {
      const kx = rng() * S, ky = r * rh + rh * 0.25 + rng() * rh * 0.5;
      const kr = 7 + rng() * 6;
      const kg = g.createRadialGradient(kx, ky, 0, kx, ky, kr);
      if (bump) { kg.addColorStop(0, gray(0.25)); kg.addColorStop(0.6, gray(0.5)); kg.addColorStop(1, gray(0.62)); }
      else { kg.addColorStop(0, 'rgba(12,8,4,0.72)'); kg.addColorStop(0.55, 'rgba(26,17,10,0.4)'); kg.addColorStop(1, 'rgba(0,0,0,0)'); }
      g.fillStyle = kg; g.beginPath(); g.arc(kx, ky, kr, 0, TAU); g.fill();
    }
    g.fillStyle = bump ? gray(0.78) : 'rgba(196,170,132,0.12)'; g.fillRect(0, r * rh + 2.4, S, 1.5);
    g.fillStyle = bump ? gray(0.02) : 'rgba(6,4,3,0.92)'; g.fillRect(0, r * rh, S, 2.2);
    g.fillStyle = bump ? gray(0.12) : 'rgba(0,0,0,0.45)'; g.fillRect(0, r * rh + rh - 1.2, S, 1.4);
    g.fillStyle = bump ? gray(0.9) : 'rgba(10,8,6,0.7)';
    g.beginPath(); g.arc(14 + rng() * 10, r * rh + rh * 0.5, 1.8, 0, TAU); g.fill();
    g.beginPath(); g.arc(S - 14 - rng() * 10, r * rh + rh * 0.5, 1.8, 0, TAU); g.fill();
  }
  for (let i = 0; i < 16; i++) {
    const x = rng() * S, y = rng() * S, rr = 14 + rng() * 36;
    const dg = g.createRadialGradient(x, y, 0, x, y, rr);
    dg.addColorStop(0, bump ? gray(0.62) : 'rgba(150,138,112,0.10)');
    dg.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = dg; g.beginPath(); g.arc(x, y, rr, 0, TAU); g.fill();
  }
}
function drawBrick(g, S, bump) {
  const rng = mulberry32(1212);
  g.fillStyle = bump ? gray(0.12) : '#3a2e28'; g.fillRect(0, 0, S, S);
  const bw = S / 4, bh = S / 8;
  for (let y = 0; y < S / bh; y++) {
    for (let x = -1; x < S / bw + 1; x++) {
      const off = (y % 2) * bw * 0.5;
      const l = 17 + rng() * 12;
      g.fillStyle = bump ? gray(0.55 + rng() * 0.3) : 'hsl(' + (14 + rng() * 8) + ',' + (26 + rng() * 16) + '%,' + l + '%)';
      g.fillRect(x * bw + off + 2, y * bh + 2, bw - 4, bh - 4);
      if (!bump) { g.fillStyle = 'rgba(30,20,16,0.25)'; g.fillRect(x * bw + off + 2, y * bh + bh - 6, bw - 4, 4); }
    }
  }
  for (let i = 0; i < 12; i++) {
    const x = rng() * S, y = rng() * S, rr = 24 + rng() * 60;
    const dg = g.createRadialGradient(x, y, 0, x, y, rr);
    dg.addColorStop(0, bump ? gray(0.35) : 'rgba(10,8,8,0.38)');
    dg.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = dg; g.beginPath(); g.arc(x, y, rr, 0, TAU); g.fill();
  }
}
function drawEndGrain(g, S, bump) {
  const rng = mulberry32(9191);
  g.fillStyle = bump ? gray(0.5) : '#4a3620'; g.fillRect(0, 0, S, S);
  const cx = S * 0.5, cy = S * 0.5;
  for (let r = 5; r < S * 0.62; r += 4 + rng() * 5) {
    g.strokeStyle = bump ? gray((r % 8 < 4) ? 0.34 : 0.62) : 'rgba(22,14,7,' + (0.25 + rng() * 0.3) + ')';
    g.lineWidth = 1 + rng() * 2;
    g.beginPath();
    for (let a = 0; a <= Math.PI * 2 + 0.1; a += 0.2) {
      const rr = r * (1 + Math.sin(a * 3 + r * 0.1) * 0.05);
      const x = cx + Math.cos(a) * rr, y = cy + Math.sin(a) * rr;
      if (a === 0) g.moveTo(x, y); else g.lineTo(x, y);
    }
    g.stroke();
  }
  for (let i = 0; i < 6; i++) {
    const a = rng() * TAU;
    g.strokeStyle = bump ? gray(0.05) : 'rgba(8,5,2,0.62)';
    g.lineWidth = 1.2;
    g.beginPath(); g.moveTo(cx, cy);
    g.lineTo(cx + Math.cos(a) * S * 0.6, cy + Math.sin(a) * S * 0.6); g.stroke();
  }
}
function drawCardboard(g, S, bump) {
  const rng = mulberry32(777);
  g.fillStyle = bump ? gray(0.5) : '#7a5c38'; g.fillRect(0, 0, S, S);
  for (let i = 0; i < 2600; i++) {
    if (bump) g.fillStyle = gray(0.42 + rng() * 0.18);
    else g.fillStyle = 'rgba(' + (90 + rng() * 60 | 0) + ',' + (68 + rng() * 40 | 0) + ',' + (38 + rng() * 30 | 0) + ',0.22)';
    g.fillRect(rng() * S, rng() * S, 2, 1);
  }
  for (let i = 0; i < S; i += 4) {
    g.fillStyle = bump ? gray(0.42 + (i % 8 === 0 ? 0.14 : 0)) : 'rgba(0,0,0,0.05)';
    g.fillRect(0, i, S, 1);
  }
  g.fillStyle = bump ? gray(0.25) : 'rgba(40,28,16,0.5)';
  g.fillRect(0, 0, S, 3); g.fillRect(0, S - 3, S, 3);
  g.fillStyle = bump ? gray(0.72) : 'rgba(200,190,160,0.30)';
  g.fillRect(S * 0.44, 0, S * 0.12, S);
  if (!bump) {
    g.fillStyle = 'rgba(30,22,14,0.32)';
    for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(rng() * S, rng() * S, 5 + rng() * 16, 0, TAU); g.fill(); }
  }
}
function drawBeam(g, S, bump) {
  const rng = mulberry32(3131);
  g.fillStyle = bump ? gray(0.5) : '#3a2b1c'; g.fillRect(0, 0, S, S);
  for (let i = 0; i < 70; i++) {
    const y = rng() * S;
    g.strokeStyle = bump ? gray(0.3 + rng() * 0.35) : 'rgba(20,13,7,' + (0.08 + rng() * 0.24) + ')';
    g.lineWidth = 0.6 + rng() * 2.2;
    g.beginPath(); g.moveTo(0, y);
    for (let x = 0; x <= S; x += 12) g.lineTo(x, y + Math.sin(x * 0.03 + i) * 2.4);
    g.stroke();
  }
  for (let i = 0; i < 10; i++) {
    const y = rng() * S, x0 = rng() * S, len = 60 + rng() * 170;
    g.strokeStyle = bump ? gray(0.05) : 'rgba(6,4,2,0.72)';
    g.lineWidth = 1.5 + rng() * 2;
    g.beginPath(); g.moveTo(x0, y); g.lineTo(x0 + len, y + (rng() - 0.5) * 6); g.stroke();
  }
  for (let i = 0; i < 26; i++) {
    const x = rng() * S, y = rng() * S;
    g.strokeStyle = bump ? gray(0.3) : 'rgba(14,10,6,0.32)';
    g.lineWidth = 1;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + 22, y + 3); g.stroke();
  }
}
function drawInsulation(g, S, bump) {
  const rng = mulberry32(88);
  g.fillStyle = bump ? gray(0.6) : '#b8657a'; g.fillRect(0, 0, S, S);
  for (let i = 0; i < 1400; i++) {
    const r = 2 + rng() * 10;
    if (bump) g.fillStyle = gray(0.3 + rng() * 0.5);
    else g.fillStyle = 'hsla(' + (345 + rng() * 18) + ',' + (28 + rng() * 30) + '%,' + (38 + rng() * 30) + '%,0.45)';
    g.beginPath(); g.arc(rng() * S, rng() * S, r, 0, TAU); g.fill();
  }
}
function drawDrywall(g, S, bump) {
  const rng = mulberry32(55);
  g.fillStyle = bump ? gray(0.6) : '#9a9384'; g.fillRect(0, 0, S, S);
  for (let i = 0; i < 1800; i++) {
    g.fillStyle = bump ? gray(0.5 + rng() * 0.2) : 'rgba(120,114,102,' + rng() * 0.22 + ')';
    g.fillRect(rng() * S, rng() * S, 2, 2);
  }
  g.strokeStyle = bump ? gray(0.05) : 'rgba(50,44,38,0.55)'; g.lineWidth = 1.4;
  for (let i = 0; i < 9; i++) {
    g.beginPath(); let x = rng() * S, y = rng() * S; g.moveTo(x, y);
    for (let k = 0; k < 6; k++) { x += (rng() - 0.5) * 34; y += (rng() - 0.5) * 34; g.lineTo(x, y); }
    g.stroke();
  }
}
function drawFabric(base, rough) {
  return function (g, S, bump) {
    const rng = mulberry32(606);
    g.fillStyle = bump ? gray(0.55) : base; g.fillRect(0, 0, S, S);
    for (let i = 0; i < 2400; i++) {
      if (bump) g.fillStyle = gray(0.35 + rng() * 0.35);
      else g.fillStyle = 'rgba(255,255,255,' + rng() * 0.05 + ')';
      g.fillRect(rng() * S, rng() * S, 1, 1);
      g.fillStyle = bump ? gray(0.3 + rng() * 0.25) : 'rgba(0,0,0,' + rng() * 0.12 + ')';
      g.fillRect(rng() * S, rng() * S, 1, 1);
    }
    if (rough) for (let i = 0; i < 500; i++) {
      g.strokeStyle = bump ? gray(0.75) : 'rgba(255,255,255,' + rng() * 0.07 + ')';
      g.lineWidth = 1;
      const x = rng() * S, y = rng() * S;
      g.beginPath(); g.moveTo(x, y); g.lineTo(x + (rng() - 0.5) * 14, y + (rng() - 0.5) * 14); g.stroke();
    }
  };
}
function drawPajama(g, S, bump) {
  const rng = mulberry32(303);
  g.fillStyle = bump ? gray(0.6) : '#ece5d3'; g.fillRect(0, 0, S, S);
  const cols = ['#4a6a9a', '#9a4a4a', '#5a7a4a', '#b08a3a'];
  for (let i = 0; i < 220; i++) {
    const x = rng() * S, y = rng() * S;
    if (bump) g.fillStyle = gray(0.45);
    else g.fillStyle = cols[Math.floor(rng() * cols.length)];
    if (rng() < 0.5) g.fillRect(x, y, 4, 3);
    else { g.beginPath(); g.arc(x, y, 2.2, 0, TAU); g.fill(); }
  }
  for (let i = 0; i < 700; i++) {
    g.fillStyle = bump ? gray(0.55 + rng() * 0.2) : 'rgba(120,105,80,' + rng() * 0.10 + ')';
    g.fillRect(rng() * S, rng() * S, 1, 1);
  }
}
function drawPaper(g, S, bump) {
  const rng = mulberry32(404);
  g.fillStyle = bump ? gray(0.55) : '#8e2f2f'; g.fillRect(0, 0, S, S);
  for (let i = 0; i < 900; i++) {
    g.fillStyle = bump ? gray(0.5 + rng() * 0.2) : 'rgba(255,220,180,' + rng() * 0.12 + ')';
    g.fillRect(rng() * S, rng() * S, 2, 1);
  }
  g.strokeStyle = bump ? gray(0.78) : 'rgba(230,210,160,0.75)'; g.lineWidth = 3;
  g.beginPath(); g.moveTo(0, S * 0.5); g.lineTo(S, S * 0.5); g.stroke();
  g.beginPath(); g.moveTo(S * 0.5, 0); g.lineTo(S * 0.5, S); g.stroke();
}
function texSprite(inner, outer, pow) {
  const s = 64, c = mkCanvas(s, s), g = c.getContext('2d');
  const gr = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
  gr.addColorStop(0, inner);
  gr.addColorStop(pow || 0.45, outer);
  gr.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = gr; g.fillRect(0, 0, s, s);
  const t = new THREE.CanvasTexture(c);
  t.encoding = THREE.sRGBEncoding;
  return t;
}
/* sharp impact starburst for the board hit */
function texBurst() {
  const S = 128, c = mkCanvas(S, S), g = c.getContext('2d');
  g.clearRect(0, 0, S, S);
  g.translate(S / 2, S / 2);
  const rays = 9;
  for (let r = 0; r < rays; r++) {
    const a = (r / rays) * TAU + (r % 2) * 0.18;
    const len = S * (0.30 + (r % 3) * 0.085);
    const w = 0.055 + (r % 2) * 0.03;
    g.save();
    g.rotate(a);
    const grd = g.createLinearGradient(0, 0, len, 0);
    grd.addColorStop(0, 'rgba(255,244,214,1)');
    grd.addColorStop(0.55, 'rgba(255,196,110,0.75)');
    grd.addColorStop(1, 'rgba(255,150,50,0)');
    g.fillStyle = grd;
    g.beginPath();
    g.moveTo(0, -S * w * 0.5);
    g.lineTo(len, 0);
    g.lineTo(0, S * w * 0.5);
    g.closePath();
    g.fill();
    g.restore();
  }
  const core = g.createRadialGradient(0, 0, 0, 0, 0, S * 0.16);
  core.addColorStop(0, 'rgba(255,250,236,1)');
  core.addColorStop(1, 'rgba(255,220,150,0)');
  g.fillStyle = core;
  g.beginPath(); g.arc(0, 0, S * 0.16, 0, TAU); g.fill();
  const t = new THREE.CanvasTexture(c);
  t.encoding = THREE.sRGBEncoding;
  return t;
}
function texSky() {
  const S = 128, c = mkCanvas(S, S), g = c.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 0, S);
  gr.addColorStop(0, '#0b1b33');
  gr.addColorStop(0.45, '#33587f');
  gr.addColorStop(0.8, '#93bde3');
  gr.addColorStop(1, '#cfe2f5');
  g.fillStyle = gr; g.fillRect(0, 0, S, S);
  // a few stars high up
  for (let i = 0; i < 40; i++) {
    g.fillStyle = 'rgba(230,240,255,' + (0.2 + Math.random() * 0.6) + ')';
    const x = Math.random() * S, y = Math.random() * S * 0.45;
    g.fillRect(x, y, 1, 1);
  }
  const t = new THREE.CanvasTexture(c);
  t.encoding = THREE.sRGBEncoding;
  return t;
}
function texShadow() {
  const s2 = 128, c = mkCanvas(s2, s2), g = c.getContext('2d');
  const gr = g.createRadialGradient(s2 / 2, s2 / 2, 0, s2 / 2, s2 / 2, s2 / 2);
  gr.addColorStop(0, 'rgba(0,0,0,0.85)');
  gr.addColorStop(0.45, 'rgba(0,0,0,0.45)');
  gr.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = gr; g.fillRect(0, 0, s2, s2);
  return new THREE.CanvasTexture(c);
}
function texCobweb() {
  const S = 256, c = mkCanvas(S, S), g = c.getContext('2d');
  g.clearRect(0, 0, S, S);
  const cx = S * 0.5, cy = S * 0.5;
  g.strokeStyle = 'rgba(214,226,236,0.9)';
  const spokes = 11;
  for (let i = 0; i < spokes; i++) {
    const a = (i / spokes) * TAU + 0.2;
    g.lineWidth = 1.3;
    g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a) * S * 0.48, cy + Math.sin(a) * S * 0.48); g.stroke();
  }
  for (let ring = 1; ring <= 6; ring++) {
    const rr = (ring / 6.6) * S * 0.48;
    g.lineWidth = ring % 2 ? 1.1 : 0.8;
    g.beginPath();
    for (let i = 0; i <= spokes; i++) {
      const a = (i / spokes) * TAU + 0.2;
      const wob = rr * (1 + Math.sin(i * 2.3 + ring) * 0.06);
      const x = cx + Math.cos(a) * wob, y = cy + Math.sin(a) * wob;
      if (i === 0) g.moveTo(x, y); else g.lineTo(x, y);
    }
    g.stroke();
  }
  const grd = g.createRadialGradient(cx, cy, S * 0.08, cx, cy, S * 0.5);
  grd.addColorStop(0, 'rgba(0,0,0,0)');
  grd.addColorStop(1, 'rgba(0,0,0,0.85)');
  g.globalCompositeOperation = 'destination-out';
  g.fillStyle = grd; g.fillRect(0, 0, S, S);
  g.globalCompositeOperation = 'source-over';
  const t = new THREE.CanvasTexture(c);
  t.encoding = THREE.sRGBEncoding;
  return t;
}

/* ---------------------------- renderer ---------------------------- */
const canvas = document.getElementById('view');
const renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: false, powerPreference: 'high-performance', stencil: false });
renderer.setPixelRatio(1);
renderer.outputEncoding = THREE.LinearEncoding;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.34;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.setClearColor(0x05070c, 1);

const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x0b1119, 0.0115);

/* ---------------------------- camera ---------------------------- */
const CAM_DIR = new THREE.Vector3(1, 0.86, 1).normalize();
const CAM_DIST = 46;
const camera = new THREE.OrthographicCamera(-10, 10, 10, -10, 0.5, 120);
const camFocus = new THREE.Vector3(0, 1, 0);
const camShake = new THREE.Vector3();

let viewH = 10.2;
function resize() {
  const w = Math.max(2, window.innerWidth), h = Math.max(2, window.innerHeight);
  renderer.setSize(w, h, false);
  canvas.style.width = w + 'px';
  canvas.style.height = h + 'px';
  const aspect = w / h;
  const vh = Math.max(viewH, viewH / Math.max(0.62, aspect * 0.62));
  camera.top = vh / 2; camera.bottom = -vh / 2;
  camera.left = -vh * 0.5 * aspect; camera.right = vh * 0.5 * aspect;
  camera.updateProjectionMatrix();
  buildTargets(w, h);
}

/* ---------------------------- post pipeline ---------------------------- */
let rt = null, depthTex = null, rtBloom = null;
const MAX_RENDER_W = 1600;
const postScene = new THREE.Scene();
const postCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
const postUniforms = {
  tDiffuse: { value: null },
  tDepth: { value: null },
  tBloom: { value: null },
  uRes: { value: new THREE.Vector2(1, 1) },
  uTime: { value: 0 },
  uFocus: { value: 40 },
  uNear: { value: 0.5 },
  uFar: { value: 120 },
  uBandY: { value: 0.46 },
  uBlurMax: { value: 3.2 },
  uOrtho: { value: 1.0 },
  uGrain: { value: 0.012 },
  uVig: { value: 0.5 },
  uExposure: { value: 1.1 },
  uBloom: { value: 0.55 }
};

const bloomScene = new THREE.Scene();
const bloomCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
const bloomUniforms = {
  tDiffuse: { value: null },
  uTexel: { value: new THREE.Vector2(1, 1) },
  uThreshold: { value: 0.72 }
};
const bloomMat = new THREE.ShaderMaterial({
  uniforms: bloomUniforms,
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
  fragmentShader: `
precision highp float;
varying vec2 vUv;
uniform sampler2D tDiffuse;
uniform vec2 uTexel;
uniform float uThreshold;
void main(){
  vec3 sum = vec3(0.0);
  float wsum = 0.0;
  for (int i = -1; i <= 1; i++) {
    for (int j = -1; j <= 1; j++) {
      vec2 o = vec2(float(i), float(j)) * uTexel * 2.4;
      vec3 s = texture2D(tDiffuse, vUv + o).rgb;
      float l = max(max(s.r, s.g), s.b);
      float k = smoothstep(uThreshold, uThreshold + 0.28, l);
      float w = (i == 0 && j == 0) ? 2.0 : 1.0;
      sum += s * k * w;
      wsum += w;
    }
  }
  gl_FragColor = vec4(sum / wsum * 1.6, 1.0);
}`,
  depthTest: false, depthWrite: false
});
bloomScene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), bloomMat));

const POST_FRAG = `
precision highp float;
varying vec2 vUv;
uniform sampler2D tDiffuse;
uniform sampler2D tDepth;
uniform sampler2D tBloom;
uniform vec2 uRes;
uniform float uTime, uFocus, uNear, uFar, uBandY, uBlurMax, uGrain, uVig, uExposure, uOrtho, uBloom;

float bayer4(vec2 p){
  int x = int(mod(p.x, 4.0));
  int y = int(mod(p.y, 4.0));
  float m[16];
  m[0]=0.0; m[1]=8.0; m[2]=2.0; m[3]=10.0;
  m[4]=12.0; m[5]=4.0; m[6]=14.0; m[7]=6.0;
  m[8]=3.0; m[9]=11.0; m[10]=1.0; m[11]=9.0;
  m[12]=15.0; m[13]=7.0; m[14]=13.0; m[15]=5.0;
  int idx = y*4 + x;
  float v = 0.0;
  for (int i=0;i<16;i++){ if (i==idx) v = m[i]; }
  return v/16.0;
}
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float linDepth(vec2 uv){
  float d = texture2D(tDepth, uv).x;
  if (uOrtho > 0.5) return uNear + d * (uFar - uNear);
  float z = d * 2.0 - 1.0;
  return (2.0 * uNear * uFar) / (uFar + uNear - z * (uFar - uNear));
}

void main(){
  vec2 uv = vUv;
  vec2 px = 1.0 / uRes;

  float dHere = linDepth(uv);
  float depthAmt = clamp(abs(dHere - uFocus) / 26.0, 0.0, 1.0);
  float bandAmt = smoothstep(0.28, 0.70, abs(uv.y - uBandY));
  float amt = clamp(max(bandAmt, depthAmt * 0.55), 0.0, 1.0);
  amt = pow(amt, 1.3);
  float radius = amt * uBlurMax;

  vec3 col;
  if (radius < 0.25) {
    col = texture2D(tDiffuse, uv).rgb;
  } else {
    vec3 sum = vec3(0.0);
    float wsum = 0.0;
    float rot = hash(uv * uRes + uTime * 3.0) * 6.2831;
    for (int i = 0; i < 10; i++) {
      float fi = float(i);
      float a = fi * 2.39996 + rot;
      float r = sqrt((fi + 0.5) / 10.0);
      vec2 off = vec2(cos(a), sin(a)) * r * radius * px;
      float w = 1.0 - r * 0.55;
      sum += texture2D(tDiffuse, uv + off).rgb * w;
      wsum += w;
    }
    col = sum / wsum;
  }

  col += texture2D(tBloom, uv).rgb * uBloom;

  col *= uExposure;
  float luma = dot(col, vec3(0.2126, 0.7152, 0.0722));
  vec3 cool = vec3(0.78, 0.88, 1.08);
  vec3 warm = vec3(1.10, 0.99, 0.87);
  col *= mix(cool, warm, smoothstep(0.015, 0.5, luma));
  col = mix(vec3(luma), col, 0.95);
  col = max(col, vec3(0.0));

  col = vec3(1.0) - exp(-col * 1.45);
  col = pow(max(col, 0.0), vec3(1.0 / 2.2));

  col = col * 0.955 + vec3(0.010, 0.013, 0.020);

  vec2 q = (uv - 0.5) * vec2(1.06, 1.0);
  float vig = 1.0 - uVig * 0.62 * pow(clamp(length(q) * 1.36, 0.0, 1.0), 2.2);
  col *= vig;

  float th = bayer4(gl_FragCoord.xy) - 0.5;
  float levels = 64.0;
  col = floor(col * levels + 0.5 + th * 0.5) / levels;

  float g = hash(uv * uRes + fract(uTime) * 91.7) - 0.5;
  col += g * uGrain;

  gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}
`;

const postMat = new THREE.ShaderMaterial({
  uniforms: postUniforms,
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
  fragmentShader: POST_FRAG,
  depthTest: false, depthWrite: false
});
postScene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), postMat));

function buildTargets(w, h) {
  const scale = Math.min(1, MAX_RENDER_W / w);
  const rw = Math.max(2, Math.floor(w * scale));
  const rh = Math.max(2, Math.floor(h * scale));
  if (rt) { rt.dispose(); if (depthTex) depthTex.dispose(); }
  if (rtBloom) rtBloom.dispose();
  depthTex = new THREE.DepthTexture(rw, rh);
  depthTex.type = THREE.UnsignedShortType;
  depthTex.minFilter = THREE.NearestFilter;
  depthTex.magFilter = THREE.NearestFilter;
  rt = new THREE.WebGLRenderTarget(rw, rh, {
    minFilter: THREE.LinearFilter,
    magFilter: THREE.LinearFilter,
    format: THREE.RGBAFormat,
    type: THREE.UnsignedByteType,
    depthBuffer: true,
    depthTexture: depthTex,
    stencilBuffer: false
  });
  rt.texture.encoding = THREE.LinearEncoding;
  const bw = Math.max(2, Math.floor(rw / 4)), bh = Math.max(2, Math.floor(rh / 4));
  rtBloom = new THREE.WebGLRenderTarget(bw, bh, {
    minFilter: THREE.LinearFilter,
    magFilter: THREE.LinearFilter,
    format: THREE.RGBAFormat,
    type: THREE.UnsignedByteType,
    depthBuffer: false,
    stencilBuffer: false
  });
  rtBloom.texture.encoding = THREE.LinearEncoding;
  postUniforms.tDiffuse.value = rt.texture;
  postUniforms.tDepth.value = depthTex;
  postUniforms.tBloom.value = rtBloom.texture;
  postUniforms.uRes.value.set(rw, rh);
  postUniforms.uNear.value = camera.near;
  postUniforms.uFar.value = camera.far;
  bloomUniforms.tDiffuse.value = rt.texture;
  bloomUniforms.uTexel.value.set(1 / rw, 1 / rh);
}
