/* =========================================================================
   Part 2: materials, world building, sections, props, hazards, items
   ========================================================================= */

const world = new THREE.Group();
scene.add(world);

const TPAIR = {
  planks: pairTex(drawPlanks, 512, 2, 2),
  cardboard: pairTex(drawCardboard, 256, 1, 1),
  brick: pairTex(drawBrick, 512, 1, 1),
  beam: pairTex(drawBeam, 512, 1, 1),
  insul: pairTex(drawInsulation, 256, 2, 2),
  drywall: pairTex(drawDrywall, 256, 1, 1),
  paper: pairTex(drawPaper, 256, 1, 1),
  pajama: pairTex(drawPajama, 256, 2, 2),
  robe: pairTex(drawFabric('#5d2b30', true), 128, 1, 1),
  fur: pairTex(drawFabric('#3b2a24', true), 128, 1, 1),
  coat1: pairTex(drawFabric('#2d2a33', true), 128, 1, 1),
  coat2: pairTex(drawFabric('#4a3a2c', true), 128, 1, 1),
  coat3: pairTex(drawFabric('#33383f', true), 128, 1, 1),
  endGrain: pairTex(drawEndGrain, 256, 1, 1)
};
const T = {
  planks: TPAIR.planks.col, bPlanks: TPAIR.planks.bump,
  cardboard: TPAIR.cardboard.col, bCardboard: TPAIR.cardboard.bump,
  brick: TPAIR.brick.col, bBrick: TPAIR.brick.bump,
  beam: TPAIR.beam.col, bBeam: TPAIR.beam.bump,
  insul: TPAIR.insul.col, bInsul: TPAIR.insul.bump,
  drywall: TPAIR.drywall.col, bDrywall: TPAIR.drywall.bump,
  paper: TPAIR.paper.col,
  pajama: TPAIR.pajama.col, bPajama: TPAIR.pajama.bump,
  robe: TPAIR.robe.col, bRobe: TPAIR.robe.bump,
  fur: TPAIR.fur.col, bFur: TPAIR.fur.bump,
  coat1: TPAIR.coat1.col, coat2: TPAIR.coat2.col, coat3: TPAIR.coat3.col,
  endGrain: TPAIR.endGrain.col, bEndGrain: TPAIR.endGrain.bump,
  shadow: texShadow(),
  sky: texSky(),
  burst: texBurst(),
  cobweb: texCobweb(),
  dust: texSprite('rgba(255,246,225,1)', 'rgba(255,236,200,0.35)', 0.4),
  glowWarm: texSprite('rgba(255,226,170,1)', 'rgba(255,160,70,0.30)', 0.35),
  glowCold: texSprite('rgba(190,215,255,1)', 'rgba(120,160,220,0.25)', 0.35)
};

function stdMat(o) {
  return new THREE.MeshStandardMaterial(Object.assign({ roughness: 0.95, metalness: 0.0 }, o));
}
const MAT = {
  plank: stdMat({ map: T.planks, bumpMap: T.bPlanks, bumpScale: 0.02, color: 0xa8937a }),
  joist: stdMat({ map: T.beam, bumpMap: T.bBeam, bumpScale: 0.02, color: 0x7d6a52 }),
  beam: stdMat({ map: T.beam, bumpMap: T.bBeam, bumpScale: 0.025, color: 0xa08a68 }),
  wall: stdMat({ map: T.planks, bumpMap: T.bPlanks, bumpScale: 0.02, color: 0x7d6c56 }),
  cardboard: stdMat({ map: T.cardboard, bumpMap: T.bCardboard, bumpScale: 0.012, color: 0xd8b98c }),
  brick: stdMat({ map: T.brick, bumpMap: T.bBrick, bumpScale: 0.04, color: 0xc9a89a }),
  insul: stdMat({ map: T.insul, bumpMap: T.bInsul, bumpScale: 0.02, color: 0xd8b0b8, roughness: 1 }),
  insulY: stdMat({ map: T.insul, bumpMap: T.bInsul, bumpScale: 0.02, color: 0xe8d79a, roughness: 1 }),
  sheath: stdMat({ map: T.beam, bumpMap: T.bBeam, bumpScale: 0.02, color: 0x8d8578, roughness: 1 }),
  beamEnd: stdMat({ map: T.endGrain, bumpMap: T.bEndGrain, bumpScale: 0.025, color: 0x8a765c }),
  sky: new THREE.MeshBasicMaterial({ map: T.sky, side: THREE.DoubleSide }),
  contact: new THREE.MeshBasicMaterial({ map: T.shadow, transparent: true, opacity: 0.88, depthWrite: false, color: 0x000000 }),
  slit: new THREE.MeshBasicMaterial({ color: 0x9fc4f0, side: THREE.DoubleSide }),
  louver: stdMat({ color: 0xd2cdbf, roughness: 0.9 }),
  casing: stdMat({ color: 0x2b2622, roughness: 0.95 }),
  basketA: stdMat({ color: 0xb08a4a, roughness: 1 }),
  basketB: stdMat({ color: 0x8a3a5a, roughness: 1 }),
  knit: stdMat({ color: 0x7a3a8a, roughness: 1 }),
  bedFrame: stdMat({ color: 0x8fa2b0, roughness: 0.8 }),
  drumFace: stdMat({ color: 0xd8cdb4, roughness: 0.85 }),
  drumRim: stdMat({ color: 0x2a2c33, roughness: 0.8 }),
  doll: stdMat({ color: 0xd8c8b8, roughness: 0.9 }),
  drywall: stdMat({ map: T.drywall, bumpMap: T.bDrywall, bumpScale: 0.02, color: 0xd6d0c0 }),
  metal: stdMat({ color: 0x5a5f66, roughness: 0.55, metalness: 0.55 }),
  darkMetal: stdMat({ color: 0x2e3238, roughness: 0.6, metalness: 0.5 }),
  brass: stdMat({ color: 0xb08a3e, roughness: 0.34, metalness: 0.85 }),
  wood: stdMat({ color: 0x6b5334, roughness: 0.9 }),
  darkWood: stdMat({ color: 0x3d2f20, roughness: 0.95 }),
  leather: stdMat({ color: 0x4a2f22, roughness: 0.85 }),
  fur: stdMat({ map: T.fur, bumpMap: T.bFur, bumpScale: 0.03, color: 0x8d7364, roughness: 1 }),
  coat1: stdMat({ map: T.coat1, color: 0x6a7078, roughness: 1 }),
  coat2: stdMat({ map: T.coat2, color: 0x7a6450, roughness: 1 }),
  coat3: stdMat({ map: T.coat3, color: 0x666c74, roughness: 1 }),
  paper: stdMat({ map: T.paper, color: 0xd8b0a0 }),
  ribbon: stdMat({ color: 0xd8c07a, roughness: 0.6, metalness: 0.2 }),
  treeGreen: stdMat({ color: 0x24402c, roughness: 1 }),
  treeTrunk: stdMat({ color: 0x3a2c1e, roughness: 1 }),
  porcelain: stdMat({ color: 0xc8c0b0, roughness: 0.7 }),
  cloth: stdMat({ color: 0x8e8471, roughness: 1 }),
  glassCold: stdMat({ color: 0x8fb4d8, roughness: 0.35, metalness: 0.1, transparent: true, opacity: 0.55, emissive: 0x27415e, emissiveIntensity: 0.5 }),
  bulbGlass: stdMat({ color: 0xffe6b0, emissive: 0xffb857, emissiveIntensity: 2.2, roughness: 0.3 }),
  candle: stdMat({ color: 0xd8cdb4, roughness: 0.85 }),
  flame: new THREE.MeshBasicMaterial({ color: 0xffc070 }),
  pajama: stdMat({ map: T.pajama, bumpMap: T.bPajama, bumpScale: 0.01, color: 0xf6f2e6 }),
  robe: stdMat({ map: T.robe, bumpMap: T.bRobe, bumpScale: 0.02, color: 0x8e3b44, roughness: 1 }),
  skin: stdMat({ color: 0xc99a78, roughness: 0.85 }),
  hair: stdMat({ color: 0x3a2a1e, roughness: 0.9 }),
  slipper: stdMat({ color: 0x6e4a3a, roughness: 1 }),
  slipperSole: stdMat({ color: 0x2b2320, roughness: 1 }),
  reelMetal: stdMat({ color: 0x7d8288, roughness: 0.4, metalness: 0.7 }),
  reelDark: stdMat({ color: 0x2a2c30, roughness: 0.6, metalness: 0.4 }),
  projectorBody: stdMat({ color: 0x3a3f45, roughness: 0.55, metalness: 0.5 }),
  giftA: stdMat({ color: 0x8c3a3a, roughness: 0.85 }),
  giftB: stdMat({ color: 0x2f4a5c, roughness: 0.85 }),
  giftC: stdMat({ color: 0x4a5a34, roughness: 0.85 }),
  eggnog: stdMat({ color: 0xe8dcc0, roughness: 0.4 }),
  keyMat: stdMat({ color: 0xc8a44a, roughness: 0.3, metalness: 0.9, emissive: 0x4a3400, emissiveIntensity: 0.35 }),
  slotDark: new THREE.MeshBasicMaterial({ color: 0x03050a }),
  crackLine: new THREE.MeshBasicMaterial({ color: 0x1b1611, transparent: true, opacity: 0.8 }),
  ornRed: new THREE.MeshStandardMaterial({ color: 0x8e2b2b, roughness: 0.35, metalness: 0.45 }),
  // torn plaster lip around a broken drywall patch
  holeEdge: stdMat({ map: T.drywall, bumpMap: T.bDrywall, bumpScale: 0.025, color: 0xd9d0ba, emissive: 0x1c1914, emissiveIntensity: 1 }),
  // loose floorboards are warmed a little so they still read as wood when flipped up
  plankLoose: stdMat({ map: T.plank, bumpMap: T.bPlanks, bumpScale: 0.02, color: 0xc9a878, emissive: 0x261a0e, emissiveIntensity: 1 }),
  furCritter: stdMat({ color: 0x6a5647, roughness: 1 }),
  batSkin: stdMat({ color: 0x352a30, roughness: 0.9 }),
  mouse: stdMat({ color: 0x8a8078, roughness: 1 }),
  spider: stdMat({ color: 0x241d20, roughness: 1 }),
  raccoon: stdMat({ color: 0x6b6461, roughness: 1 }),
  raccoonDark: stdMat({ color: 0x2a2724, roughness: 1 })
};
const BEAM_MATS = [MAT.beamEnd, MAT.beamEnd, MAT.beam, MAT.beam, MAT.beam, MAT.beam];



/* soft contact shadow so props sit on the boards instead of floating */
let SHADOW_GEO = null;
function groundShadow(parent, x, z, w, d) {
  if (!SHADOW_GEO) SHADOW_GEO = new THREE.PlaneGeometry(1, 1);
  const m = new THREE.Mesh(SHADOW_GEO, MAT.contact);
  m.scale.set(w, d, 1);
  m.rotation.x = -Math.PI / 2;
  m.position.set(x, 0.022, z);
  m.renderOrder = 2;
  parent.add(m);
  return m;
}

/* ---------------------------- geometry helpers ---------------------------- */
const geoCache = {};
function boxGeo(w, h, d) {
  const k = w.toFixed(2) + '_' + h.toFixed(2) + '_' + d.toFixed(2);
  if (!geoCache[k]) { geoCache[k] = new THREE.BoxGeometry(w, h, d); geoCache[k].userData.shared = true; }
  return geoCache[k];
}
/* world-scaled UV box: keeps texel density constant on long timbers */
const uvCache = {};
function boxGeoUV(w, h, d, tile) {
  const t = tile || 2.4;
  const k = 'uv' + w.toFixed(2) + '_' + h.toFixed(2) + '_' + d.toFixed(2) + '@' + t;
  if (uvCache[k]) return uvCache[k];
  const g = new THREE.BoxGeometry(w, h, d);
  const pos = g.attributes.position, nor = g.attributes.normal, uv = g.attributes.uv;
  for (let i = 0; i < pos.count; i++) {
    const nx = Math.abs(nor.getX(i)), ny = Math.abs(nor.getY(i)), nz = Math.abs(nor.getZ(i));
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
    let u, v;
    if (nx > ny && nx > nz) { u = z / t; v = y / t; }
    else if (ny > nz) { u = x / t; v = z / t; }
    else { u = x / t; v = y / t; }
    uv.setXY(i, u, v);
  }
  uv.needsUpdate = true;
  g.userData.shared = true;
  uvCache[k] = g;
  return g;
}

function addBox(parent, w, h, d, mat, x, y, z, ry) {
  const m = new THREE.Mesh(boxGeo(w, h, d), mat);
  m.position.set(x, y, z);
  if (ry) m.rotation.y = ry;
  m.castShadow = true;
  m.receiveShadow = true;
  parent.add(m);
  return m;
}
function addCyl(parent, rt, rb, h, seg, mat, x, y, z) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg || 8), mat);
  m.position.set(x, y, z);
  m.castShadow = true; m.receiveShadow = true;
  parent.add(m);
  return m;
}
function addPlane(parent, w, h, mat, x, y, z, rx, ry, rz) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
  m.position.set(x, y, z);
  m.rotation.set(rx || 0, ry || 0, rz || 0);
  m.receiveShadow = true;
  parent.add(m);
  return m;
}

/* ---------------------------- world state ---------------------------- */
const SEC_L = 15;        // room depth (z)
const COR_L = 5;         // corridor depth
const SEC_P = SEC_L + COR_L;
const ROOM_X = 10.5;     // half width
const COR_X = 2.15;
const CEIL = 2.62;

const sections = new Map();
const allColliders = [];
let curSection = 0;
let nextZ = 0;

function secTopZ(i) { return -i * SEC_P; }
function secFloorZ(i) { return -i * SEC_P - SEC_L; }

function addCollider(sec, x0, x1, z0, z1, tag) {
  const c = { x0: Math.min(x0, x1), x1: Math.max(x0, x1), z0: Math.min(z0, z1), z1: Math.max(z0, z1), tag: tag || 'solid', sec: sec ? sec.index : -1 };
  allColliders.push(c);
  if (sec) sec.colliders.push(c);
  return c;
}

/* ---------------------------- string lights ---------------------------- */
function addBulbHalos(parent, pts, cols) {
  const geo = new THREE.BufferGeometry();
  const pos = new Float32Array(pts.length * 3);
  const col = new Float32Array(pts.length * 3);
  const c = new THREE.Color();
  for (let i = 0; i < pts.length; i++) {
    pos[i * 3] = pts[i].x; pos[i * 3 + 1] = pts[i].y; pos[i * 3 + 2] = pts[i].z;
    c.setHex(cols[i]);
    col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
  }
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const m = new THREE.PointsMaterial({
    size: 4.2, map: T.glowWarm, transparent: true, opacity: 0.62,
    depthWrite: false, blending: THREE.AdditiveBlending, vertexColors: true, sizeAttenuation: true
  });
  const p = new THREE.Points(geo, m);
  p.frustumCulled = false;
  parent.add(p);
  return p;
}

function stringLights(parent, a, b, sag, n, hueSet) {
  const pts = [];
  const haloPts = [], haloC = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const p = new V3().lerpVectors(a, b, t);
    p.y -= Math.sin(t * Math.PI) * sag;
    pts.push(p);
    if (i > 0 && i < n) {
      const col = pick(hueSet);
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.045, 6, 5),
        new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 2.6, roughness: 0.4 }));
      bulb.position.copy(p);
      parent.add(bulb);
      haloPts.push(p.clone());
      haloC.push(col);
      bulb.userData.twRate = Math.random() < 0.24 ? rand(1.2, 4.5) : 0;
      TWINKLES.push(bulb);
    }
  }
  const g = new THREE.BufferGeometry().setFromPoints(pts);
  const line = new THREE.Line(g, new THREE.LineBasicMaterial({ color: 0x1d1a18 }));
  parent.add(line);
  if (haloPts.length) addBulbHalos(parent, haloPts, haloC);
}
const TWINKLES = [];
const HUES = [0xffb050, 0xff6a4a, 0xffd070, 0x62c88a, 0x5a8fd8, 0xd06a9a, 0xffe0a0];

/* ---------------------------- props ---------------------------- */
function makeBoxStack(sec, x, z, w, d, n) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  let y = 0;
  for (let i = 0; i < n; i++) {
    const bw = w * rand(0.78, 1.0), bd = d * rand(0.8, 1.0), bh = rand(0.34, 0.52);
    const m = addBox(g, bw, bh, bd, MAT.cardboard, rand(-0.07, 0.07), y + bh / 2, rand(-0.07, 0.07), rand(-0.4, 0.4));
    m.material = MAT.cardboard;
    // tape
    addBox(g, bw * 0.14, 0.012, bd, MAT.cloth, m.position.x, y + bh + 0.004, m.position.z, m.rotation.y);
    y += bh;
    if (Math.random() < 0.25) break;
  }
  world.add(g);
  groundShadow(world, x, z, w * 1.9, d * 1.9);
  addCollider(sec, x - w / 2, x + w / 2, z - d / 2, z + d / 2, 'boxes');
  sec.props.push(g);
  return g;
}
function makeTrunk(sec, x, z, ry) {
  const g = new THREE.Group();
  g.position.set(x, 0, z); g.rotation.y = ry || 0;
  addBox(g, 1.15, 0.55, 0.7, MAT.leather, 0, 0.28, 0);
  const lid = addBox(g, 1.17, 0.16, 0.72, MAT.darkWood, 0, 0.63, 0);
  addBox(g, 0.12, 0.62, 0.72, MAT.brass, -0.5, 0.31, 0);
  addBox(g, 0.12, 0.62, 0.72, MAT.brass, 0.5, 0.31, 0);
  addBox(g, 0.1, 0.1, 0.04, MAT.brass, 0, 0.5, 0.37);
  world.add(g);
  groundShadow(world, x, z, 1.9, 1.4);
  addCollider(sec, x - 0.62, x + 0.62, z - 0.4, z + 0.4, 'trunk');
  sec.props.push(g);
  sec.trunks.push({ group: g, lid: lid, open: false });
  return g;
}
function makeSuitcase(sec, x, z, ry) {
  const g = new THREE.Group();
  g.position.set(x, 0, z); g.rotation.y = ry || 0;
  addBox(g, 0.7, 0.24, 0.46, MAT.leather, 0, 0.12, 0);
  addBox(g, 0.72, 0.05, 0.48, MAT.brass, 0, 0.25, 0);
  addBox(g, 0.14, 0.06, 0.04, MAT.brass, 0, 0.3, 0);
  world.add(g);
  addCollider(sec, x - 0.36, x + 0.36, z - 0.26, z + 0.26, 'case');
  sec.props.push(g);
  return g;
}
function makeDummy(sec, x, z) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  addCyl(g, 0.05, 0.05, 1.0, 6, MAT.darkWood, 0, 0.5, 0);
  addCyl(g, 0.3, 0.32, 0.04, 10, MAT.darkWood, 0, 0.03, 0);
  const torso = addCyl(g, 0.16, 0.24, 0.55, 10, MAT.cloth, 0, 1.15, 0);
  addCyl(g, 0.09, 0.14, 0.14, 8, MAT.cloth, 0, 1.5, 0);
  addBox(g, 0.3, 0.03, 0.06, MAT.darkWood, 0, 0.75, 0);
  world.add(g);
  addCollider(sec, x - 0.32, x + 0.32, z - 0.32, z + 0.32, 'dummy');
  sec.props.push(g);
  return g;
}
function makeCoatRail(sec, x, z, len) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  addBox(g, len, 0.06, 0.06, MAT.wood, 0, 2.05, 0);
  addBox(g, 0.08, 2.05, 0.08, MAT.wood, -len / 2, 1.02, 0);
  addBox(g, 0.08, 2.05, 0.08, MAT.wood, len / 2, 1.02, 0);
  const mats = [MAT.coat1, MAT.coat2, MAT.coat3, MAT.fur];
  const n = Math.max(3, Math.floor(len / 0.55));
  for (let i = 0; i < n; i++) {
    const cx = -len / 2 + (i + 0.5) * (len / n);
    const h = rand(0.85, 1.25), w = rand(0.34, 0.5);
    const c = addBox(g, w, h, 0.22, pick(mats), cx, 2.0 - h / 2, 0, rand(-0.16, 0.16));
    c.rotation.z = rand(-0.05, 0.05);
    c.userData.sway = rand(0.4, 1.2);
    sec.swayers.push({ obj: c, base: c.rotation.x, ph: rand(0, TAU) });
  }
  world.add(g);
  addCollider(sec, x - len / 2, x + len / 2, z - 0.2, z + 0.2, 'rail');
  sec.props.push(g);
  return g;
}
function makeTree(sec, x, z) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  addCyl(g, 0.07, 0.1, 0.5, 6, MAT.treeTrunk, 0, 0.25, 0);
  addCyl(g, 0.24, 0.26, 0.12, 8, MAT.darkWood, 0, 0.06, 0);
  for (let i = 0; i < 4; i++) {
    const r = 0.62 - i * 0.13;
    const c = new THREE.Mesh(new THREE.ConeGeometry(r, 0.72, 9), MAT.treeGreen);
    c.position.set(0, 0.55 + i * 0.46, 0);
    c.castShadow = true; c.receiveShadow = true;
    c.rotation.y = rand(0, TAU);
    g.add(c);
  }
  for (let i = 0; i < 9; i++) {
    const a = rand(0, TAU), r = rand(0.15, 0.55), y = rand(0.5, 2.0);
    const col = pick(HUES);
    const o = new THREE.Mesh(new THREE.SphereGeometry(rand(0.045, 0.075), 6, 5),
      new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 0.6, roughness: 0.35, metalness: 0.3 }));
    o.position.set(Math.cos(a) * r, y, Math.sin(a) * r);
    g.add(o);
  }
  world.add(g);
  groundShadow(world, x, z, 1.7, 1.7);
  addCollider(sec, x - 0.5, x + 0.5, z - 0.5, z + 0.5, 'tree');
  sec.props.push(g);
  return g;
}
function makeWreath(parent, x, y, z) {
  const g = new THREE.Group();
  const t = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.09, 6, 14), MAT.treeGreen);
  t.castShadow = true;
  g.add(t);
  for (let i = 0; i < 6; i++) {
    const a = rand(0, TAU);
    const col = pick(HUES);
    const o = new THREE.Mesh(new THREE.SphereGeometry(0.05, 5, 4),
      new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 1.4 }));
    o.position.set(Math.cos(a) * 0.34, Math.sin(a) * 0.34, 0);
    g.add(o);
  }
  g.position.set(x, y, z);
  parent.add(g);
  return g;
}
function makeCobweb(parent, x, y, z, size, ry) {
  const mat = new THREE.MeshBasicMaterial({
    map: T.cobweb, transparent: true, opacity: 0.42, depthWrite: false,
    side: THREE.DoubleSide, color: 0xc8d6e2
  });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(size * 2, size * 2), mat);
  m.position.set(x, y, z);
  m.rotation.set(rand(-0.5, 0.5), ry || 0, rand(-0.4, 0.4));
  m.renderOrder = 1;
  parent.add(m);
  return m;
}

function makeWaspNest(parent, x, y, z) {
  const g = new THREE.Group();
  for (let i = 0; i < 5; i++) {
    const s = new THREE.Mesh(new THREE.SphereGeometry(rand(0.1, 0.2), 7, 6),
      new THREE.MeshStandardMaterial({ color: 0x8a7d63, roughness: 1 }));
    s.position.set(rand(-0.14, 0.14), rand(-0.1, 0.1), rand(-0.14, 0.14));
    s.castShadow = true;
    g.add(s);
  }
  g.position.set(x, y, z);
  parent.add(g);
  return g;
}
function makePresents(parent, x, z, n) {
  const out = [];
  for (let i = 0; i < n; i++) {
    const w = rand(0.28, 0.46), h = rand(0.22, 0.36), d = rand(0.26, 0.4);
    const m = addBox(parent, w, h, d, pick([MAT.giftA, MAT.giftB, MAT.giftC]), x + rand(-0.5, 0.5), h / 2 + 0.01, z + rand(-0.4, 0.4), rand(0, TAU));
    addBox(parent, w * 0.16, h + 0.01, d + 0.01, MAT.ribbon, m.position.x, m.position.y, m.position.z, m.rotation.y);
    out.push(m);
  }
  return out;
}
function makeProjector(sec, x, z) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  // crate base
  addBox(g, 0.9, 0.55, 0.7, MAT.cardboard, 0, 0.28, 0);
  const body = addBox(g, 0.72, 0.3, 0.5, MAT.projectorBody, 0, 0.71, 0);
  addCyl(g, 0.11, 0.11, 0.22, 10, MAT.reelDark, -0.18, 0.95, 0);
  addCyl(g, 0.13, 0.13, 0.24, 10, MAT.reelDark, 0.16, 0.97, 0);
  addBox(g, 0.14, 0.12, 0.16, MAT.darkMetal, 0.3, 0.72, 0.18);
  const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.075, 0.12, 10),
    new THREE.MeshStandardMaterial({ color: 0xffe0a0, emissive: 0xffb050, emissiveIntensity: 3.0 }));
  lens.rotation.x = Math.PI / 2;
  lens.position.set(0.3, 0.72, 0.3);
  g.add(lens);
  // film reels stack
  for (let i = 0; i < 3; i++) {
    const r = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.045, 12), MAT.reelMetal);
    r.position.set(-0.62, 0.03 + i * 0.05, 0.1 + i * 0.02);
    r.rotation.z = Math.PI / 2;
    r.castShadow = true;
    g.add(r);
  }
  world.add(g);
  addCollider(sec, x - 0.5, x + 0.5, z - 0.4, z + 0.4, 'projector');

  // shirt screen
  const shirt = addBox(g, 0.9, 1.0, 0.04, MAT.cloth, 0.05, 1.75, 1.9);
  shirt.rotation.y = rand(-0.2, 0.2);
  addBox(g, 0.06, 0.5, 0.06, MAT.wood, 0, 2.3, 1.9);

  const screenMat = new THREE.MeshStandardMaterial({ color: 0x2a2622, emissive: 0xffcf88, emissiveIntensity: 1.5, roughness: 1 });
  const scr = addPlane(g, 0.62, 0.44, screenMat, 0.05, 1.78, 1.87, 0, Math.PI, 0);
  const light = new THREE.PointLight(0xffb266, 1.5, 6.5, 2);
  light.position.set(x + 0.2, 1.4, z + 1.4);
  world.add(light);
  sec.lights.push(light);
  sec.projector = { screen: screenMat, light: light, t: 0 };
  sec.props.push(g);
  return g;
}


function makeHangingBasket(parent, x, y, z) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.18, 0.36, 10, 1, true), MAT.basketA);
  body.castShadow = true;
  g.add(body);
  for (let i = 0; i < 3; i++) {
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.2 + i * 0.025, 0.022, 4, 12), i % 2 ? MAT.knit : MAT.basketB);
    band.rotation.x = Math.PI / 2;
    band.position.y = -0.12 + i * 0.11;
    g.add(band);
  }
  addBox(g, 0.012, 0.5, 0.012, MAT.cloth, -0.1, 0.42, 0);
  addBox(g, 0.012, 0.5, 0.012, MAT.cloth, 0.1, 0.42, 0);
  parent.add(g);
  return g;
}
function makeBedFrame(sec, x, z, ry) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  g.rotation.y = ry || 0;
  addBox(g, 0.08, 1.15, 0.08, MAT.bedFrame, -0.55, 0.57, 0);
  addBox(g, 0.08, 1.15, 0.08, MAT.bedFrame, 0.55, 0.57, 0);
  addBox(g, 1.2, 0.09, 0.09, MAT.bedFrame, 0, 1.13, 0);
  addBox(g, 1.2, 0.07, 0.07, MAT.bedFrame, 0, 0.78, 0);
  for (let i = 0; i < 5; i++) addBox(g, 0.045, 1.0, 0.045, MAT.bedFrame, -0.45 + i * 0.225, 0.62, 0);
  // folded bedding on the floor beside it
  addBox(g, 0.6, 0.18, 0.45, MAT.cloth, 1.0, 0.09, 0.35);
  world.add(g);
  groundShadow(world, x, z, 2.2, 1.1);
  addCollider(sec, x - 0.7, x + 0.7, z - 0.3, z + 0.3, 'bed');
  sec.props.push(g);
  return g;
}
function makeDrum(sec, x, z) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.34, 14), MAT.drumRim);
  rim.position.y = 0.17; rim.castShadow = true; rim.rotation.z = Math.PI / 2;
  g.add(rim);
  const face = new THREE.Mesh(new THREE.CylinderGeometry(0.37, 0.37, 0.02, 14), MAT.drumFace);
  face.position.set(0.18, 0.17, 0); face.rotation.z = Math.PI / 2;
  g.add(face);
  world.add(g);
  groundShadow(world, x, z, 1.2, 1.2);
  addCollider(sec, x - 0.3, x + 0.3, z - 0.45, z + 0.45, 'drum');
  sec.props.push(g);
  return g;
}
function makeDoll(sec, x, z) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  addBox(g, 0.3, 0.46, 0.2, MAT.coat1, 0, 0.23, 0);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.13, 8, 6), MAT.doll);
  head.position.y = 0.55; head.castShadow = true;
  g.add(head);
  addBox(g, 0.34, 0.1, 0.06, MAT.doll, 0.2, 0.3, 0);
  world.add(g);
  sec.props.push(g);
  return g;
}

/* ---------------------------- hazards ---------------------------- */
/* loose board: hinged at the far joist edge, so stepping on the near end whips it up */
function makeLooseBoard(sec, x, z) {
  const L = 2.2, W = 0.66, T = 0.06;
  const g = new THREE.Group();
  g.position.set(x, 0.0, z - L / 2);
  g.rotation.y = (Math.random() - 0.5) * 0.10;
  // dark gap under the plank, exactly its footprint
  const slot = new THREE.Mesh(new THREE.PlaneGeometry(W * 1.04, L * 0.98), MAT.slotDark);
  slot.rotation.x = -Math.PI / 2;
  slot.position.set(0, 0.004, L / 2);
  g.add(slot);
  // joist top visible in the gap once the board comes up
  const joistTop = new THREE.Mesh(boxGeo(W * 1.02, 0.05, 0.12), MAT.joist);
  joistTop.position.set(0, 0.012, L * 0.5);
  g.add(joistTop);
  const hinge = new THREE.Group();
  hinge.position.set(0, 0.032, 0);
  g.add(hinge);
  const b = new THREE.Mesh(boxGeoUV(W, T, L, 2.0), MAT.plankLoose);
  b.position.set(0, 0, L / 2);
  b.castShadow = true; b.receiveShadow = true;
  hinge.add(b);
  // hinge plates + bent nails
  for (const sx of [-0.22, 0.22]) {
    const plate = new THREE.Mesh(boxGeo(0.14, 0.012, 0.1), MAT.darkMetal);
    plate.position.set(sx, 0.04, 0.04);
    hinge.add(plate);
    const nail = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.013, 0.10, 5), MAT.darkMetal);
    nail.position.set(sx, 0.05, 0.02);
    nail.rotation.x = 0.5;
    hinge.add(nail);
  }
  // splinters on the underside
  for (let k = 0; k < 6; k++) {
    const sp = new THREE.Mesh(new THREE.ConeGeometry(0.028, 0.16, 4), MAT.plank);
    sp.position.set((Math.random() - 0.5) * 0.46, -0.04, 0.4 + Math.random() * 1.5);
    sp.rotation.x = Math.PI / 2 + (Math.random() - 0.5) * 0.5;
    hinge.add(sp);
  }
  // impact flash sprite (hidden until the board lands)
  const flash = new THREE.Sprite(new THREE.SpriteMaterial({ map: T.burst, color: 0xffffff, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }));
  flash.visible = false;
  world.add(flash);
  world.add(g);
  const h = { type: 'board', group: g, hinge: hinge, plank: b, flash: flash, flashT: 0, x: x, z: z, r: 0.85, cd: 0, anim: 0, used: false, known: false, sec: sec.index, hitDone: false, rest: false };
  sec.hazards.push(h);
  return h;
}

/* thin drywall patch: cracks, then gives way into a real hole */
function makeDrywallPatch(sec, x, z) {
  const g = new THREE.Group();
  g.position.set(x, 0.0, z);
  const patch = new THREE.Group();
  patch.position.y = 0.028;
  const p = new THREE.Mesh(new THREE.PlaneGeometry(1.42, 1.42), MAT.drywall);
  p.rotation.x = -Math.PI / 2;
  p.receiveShadow = true;
  patch.add(p);
  // crack lines across the plaster
  for (let i = 0; i < 4; i++) {
    const c = new THREE.Mesh(new THREE.PlaneGeometry(0.3 + Math.random() * 0.9, 0.024), MAT.crackLine);
    c.rotation.x = -Math.PI / 2;
    c.rotation.z = (Math.random() - 0.5) * 2.6;
    c.position.set((Math.random() - 0.5) * 0.3, 0.003 + i * 0.0012, (Math.random() - 0.5) * 0.3);
    patch.add(c);
  }
  g.add(patch);

  // the hole underneath, hidden until it breaks
  const hole = new THREE.Group();
  hole.visible = false;
  // one jagged outline, used twice: torn plaster lip (outer) and black opening (inner)
  const N = 18;
  const jag = [];
  for (let i = 0; i < N; i++) {
    const a = (i / N) * TAU;
    jag.push([a, 0.80 + Math.random() * 0.20]);
  }
  function jagShape(scale) {
    const sh = new THREE.Shape();
    for (let i = 0; i < N; i++) {
      const px = Math.cos(jag[i][0]) * jag[i][1] * scale, pz = Math.sin(jag[i][0]) * jag[i][1] * scale;
      if (i === 0) sh.moveTo(px, pz); else sh.lineTo(px, pz);
    }
    sh.closePath();
    return sh;
  }
  // torn plaster lip around the opening
  const lip = new THREE.Mesh(new THREE.ShapeGeometry(jagShape(1.14)), MAT.holeEdge);
  lip.rotation.x = -Math.PI / 2;
  lip.position.y = 0.018;
  hole.add(lip);
  // the black opening itself
  const voidTop = new THREE.Mesh(new THREE.ShapeGeometry(jagShape(1.0)), MAT.slotDark);
  voidTop.rotation.x = -Math.PI / 2;
  voidTop.position.y = 0.024;
  hole.add(voidTop);
  // exposed joists across the opening
  for (const jz of [-0.30, 0.30]) {
    const jj = new THREE.Mesh(boxGeo(2.05, 0.10, 0.15), MAT.beam);
    jj.position.set(0, 0.035, jz);
    jj.castShadow = true;
    hole.add(jj);
  }
  // splintered rim: broken board ends and plaster shards around the jagged edge
  for (let i = 0; i < N; i++) {
    const a = jag[i][0];
    const rr = jag[i][1] * 1.05;
    const ex = Math.cos(a) * rr, ez = Math.sin(a) * rr;
    const rb = new THREE.Mesh(boxGeo(0.2 + Math.random() * 0.14, 0.05, 0.08), MAT.plank);
    rb.position.set(ex, 0.04, ez);
    rb.rotation.y = -a + Math.PI / 2 + (Math.random() - 0.5) * 0.8;
    rb.rotation.x = (Math.random() - 0.5) * 0.4;
    rb.castShadow = true;
    hole.add(rb);
    if (i % 3 === 0) {
      const shard = new THREE.Mesh(new THREE.PlaneGeometry(0.14 + Math.random() * 0.14, 0.1 + Math.random() * 0.1), MAT.drywall);
      shard.rotation.x = -Math.PI / 2 + 0.35 + Math.random() * 0.55;
      shard.rotation.z = Math.random() * 3;
      shard.position.set(Math.cos(a) * (rr + 0.16), 0.055, Math.sin(a) * (rr + 0.16));
      hole.add(shard);
    }
  }
  g.add(hole);

  // plaster fragments that fall away
  const frags = [];
  for (let i = 0; i < 9; i++) {
    const f = new THREE.Mesh(new THREE.PlaneGeometry(0.18 + Math.random() * 0.2, 0.15 + Math.random() * 0.18), MAT.drywall);
    f.rotation.x = -Math.PI / 2 + (Math.random() - 0.5) * 0.6;
    f.visible = false;
    g.add(f);
    frags.push(f);
  }
  world.add(g);
  const h = { type: 'drywall', group: g, patch: patch, hole: hole, frags: frags, x: x, z: z, r: 0.84, cd: 0, anim: 0, used: false, known: false, sec: sec.index };
  sec.hazards.push(h);
  return h;
}

/* missing floorboard: a slot he steps into up to the hip */
function makeJoistGap(sec, x, z) {
  const g = new THREE.Group();
  g.position.set(x, 0.0, z);
  g.rotation.y = (Math.random() - 0.5) * 0.09;
  const slot = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 1.7), MAT.slotDark);
  slot.rotation.x = -Math.PI / 2;
  slot.position.y = 0.024;
  g.add(slot);
  for (const sx of [-0.32, 0.32]) {
    const jj = new THREE.Mesh(boxGeo(0.11, 0.05, 1.74), MAT.joist);
    jj.position.set(sx, 0.02, 0);
    jj.castShadow = true;
    g.add(jj);
  }
  for (const sz of [-0.89, 0.89]) {
    const e = new THREE.Mesh(boxGeo(0.5, 0.05, 0.17), MAT.plank);
    e.position.set(0, 0.028, sz);
    e.rotation.y = (Math.random() - 0.5) * 0.15;
    e.castShadow = true;
    g.add(e);
  }
  world.add(g);
  const h = { type: 'gap', group: g, x: x, z: z, r: 0.6, cd: 0, anim: 0, used: false, known: false, sec: sec.index };
  sec.hazards.push(h);
  return h;
}

/* rolling bauble: he steps on it and goes over, the ornament shoots away */
function makeTripToy(sec, x, z) {
  const g = new THREE.Group();
  g.position.set(x, 0.0, z);
  const bauble = new THREE.Group();
  const ball = new THREE.Mesh(new THREE.SphereGeometry(0.17, 12, 9), MAT.ornRed);
  ball.position.y = 0.17; ball.castShadow = true;
  bauble.add(ball);
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.05, 8), MAT.brass);
  cap.position.y = 0.35; bauble.add(cap);
  const loop = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.012, 4, 8), MAT.brass);
  loop.position.y = 0.40; loop.rotation.y = 0.4; bauble.add(loop);
  g.add(bauble);
  // a toy block beside it
  const toy = addBox(g, 0.26, 0.12, 0.16, MAT.wood, -0.26, 0.07, 0.14);
  world.add(g);
  const h = { type: 'trip', group: g, bauble: bauble, toy: toy, x: x, z: z, r: 0.55, cd: 0, anim: 0, used: false, known: false, sec: sec.index, vx: 0, vz: 0 };
  sec.hazards.push(h);
  return h;
}

function makeVentWindow(sec, x, z, wallX) {
  const g = new THREE.Group();
  g.position.set(wallX + 0.02, 1.62, z);
  // heavy dark casing
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.66, 0.085, 6, 20), MAT.casing);
  ring.rotation.y = Math.PI / 2;
  g.add(ring);
  const back = new THREE.Mesh(new THREE.CircleGeometry(0.6, 20), MAT.casing);
  back.rotation.y = Math.PI / 2;
  back.position.x = -0.05;
  g.add(back);
  // daylight behind the louvres, visible when the panel tilts
  const sky = new THREE.Mesh(new THREE.CircleGeometry(0.56, 20), MAT.slit);
  sky.rotation.y = Math.PI / 2;
  sky.position.x = -0.03;
  g.add(sky);
  // the louvered panel: horizontal pale slats, tilts as one unit
  const panel = new THREE.Group();
  for (let i = -5; i <= 5; i++) {
    const y = i * 0.105;
    const half = Math.sqrt(Math.max(0.001, 0.56 * 0.56 - y * y));
    const slat = new THREE.Mesh(boxGeo(0.04, 0.05, half * 2), MAT.louver);
    slat.position.set(0.02, y, 0);
    slat.rotation.x = 0.42;
    slat.castShadow = true;
    panel.add(slat);
  }
  panel.rotation.x = 0;
  g.add(panel);
  // twinkle lights ring the vent (dead, faintly glowing)
  const bulbCols = [0xff5a4a, 0x62c88a, 0xffb050, 0x5a8fd8];
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * TAU;
    const col = bulbCols[i % 4];
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.042, 5, 4),
      new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 0.35, roughness: 0.5 }));
    b.position.set(0.04, Math.sin(a) * 0.8, Math.cos(a) * 0.8);
    g.add(b);
  }
  world.add(g);
  // cold daylight spilling through the louvres
  const moon = new THREE.SpotLight(0x9fc0f0, 1.5, 12, 0.55, 0.85, 1.2);
  moon.position.set(wallX - 0.6, 1.9, z);
  moon.target.position.set(wallX + 4.2, 0.2, z + 1.2);
  world.add(moon); world.add(moon.target);
  sec.lights.push(moon);
  const shaft = new THREE.Mesh(new THREE.ConeGeometry(0.8, 6.4, 12, 1, true),
    new THREE.MeshBasicMaterial({ color: 0x8fb4e8, transparent: true, opacity: 0.05, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
  shaft.position.set(wallX + 2.9, 1.35, z + 0.5);
  shaft.rotation.z = Math.PI / 2;
  shaft.rotation.y = -0.35;
  world.add(shaft);

  const h = { type: 'vent', group: g, top: panel, panel: panel, x: wallX + 1.25, z: z, r: 1.15, cd: 0, anim: 0, used: false, known: false, sec: sec.index, lit: false };
  sec.hazards.push(h);
  return h;
}

function makeRoofGrate(sec, x, z) {
  const g = new THREE.Group();
  g.position.set(x, CEIL + 0.05, z);
  for (let i = 0; i < 6; i++) addBox(g, 1.0, 0.05, 0.05, MAT.darkMetal, 0, 0, -0.4 + i * 0.16);
  addBox(g, 1.02, 0.06, 1.0, MAT.darkMetal, 0, 0.05, 0);
  world.add(g);
  const s = new THREE.SpotLight(0xa8c8ff, 1.9, 11, 0.4, 0.9, 1.4);
  s.position.set(x, CEIL + 1.4, z);
  s.target.position.set(x + 0.5, 0, z + 0.6);
  world.add(s); world.add(s.target);
  sec.lights.push(s);
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 1.15, 3.6, 12, 1, true),
    new THREE.MeshBasicMaterial({ color: 0x9fc0f0, transparent: true, opacity: 0.05, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
  shaft.position.set(x + 0.25, CEIL - 1.6, z + 0.3);
  world.add(shaft);
  return g;
}
function makeHangingBulb(sec, x, z) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  addBox(g, 0.012, 1.1, 0.012, MAT.darkMetal, 0, CEIL - 0.55, 0);
  const shade = new THREE.Mesh(new THREE.ConeGeometry(0.17, 0.16, 10, 1, true), MAT.darkMetal);
  shade.position.y = CEIL - 1.12;
  g.add(shade);
  const b = new THREE.Mesh(new THREE.SphereGeometry(0.075, 8, 6), MAT.bulbGlass);
  b.position.y = CEIL - 1.2;
  g.add(b);
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: T.glowWarm, color: 0xffc078, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0.85 }));
  halo.scale.setScalar(1.35);
  halo.position.y = CEIL - 1.2;
  g.add(halo);
  world.add(g);
  const l = new THREE.PointLight(0xffb066, 2.1, 8.5, 1.8);
  l.position.set(x, CEIL - 1.25, z);
  world.add(l);
  sec.lights.push(l);
  sec.bulb = { light: l, sprite: halo, mesh: b, ph: rand(0, TAU) };
  return g;
}
function makeCandles(sec, x, z) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  const heights = [0.26, 0.18, 0.12];
  for (let i = 0; i < 3; i++) {
    const h = heights[i];
    addCyl(g, 0.045, 0.05, h, 8, MAT.candle, (i - 1) * 0.16, h / 2 + 0.02, (i % 2) * 0.08);
    const f = new THREE.Mesh(new THREE.SphereGeometry(0.028, 5, 4), MAT.flame);
    f.position.set((i - 1) * 0.16, h + 0.05, (i % 2) * 0.08);
    f.scale.y = 1.7;
    g.add(f);
  }
  world.add(g);
  const l = new THREE.PointLight(0xffa050, 0.9, 3.6, 2);
  l.position.set(x, 0.45, z);
  world.add(l);
  sec.lights.push(l);
  sec.candle = { light: l, ph: rand(0, TAU) };
  return g;
}

/* ---------------------------- items ---------------------------- */
const ITEM_DEFS = {
  gift: { r: 0.55, color: 0xffd08a },
  reel: { r: 0.5, color: 0xc8d8e8 },
  cloth: { r: 0.5, color: 0xa8c8e8 },
  eggnog: { r: 0.5, color: 0xffe8b0 },
  key: { r: 0.6, color: 0xffe08a }
};
function makeItem(sec, type, x, z) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  let m;
  if (type === 'gift') {
    const w = rand(0.3, 0.4), h = rand(0.26, 0.34);
    m = addBox(g, w, h, w * 0.9, pick([MAT.giftA, MAT.giftB, MAT.giftC]), 0, 0.16, 0);
    addBox(g, w * 0.18, h + 0.02, w * 0.92, MAT.ribbon, 0, 0.16, 0);
    addBox(g, w, h + 0.02, w * 0.18, MAT.ribbon, 0, 0.16, 0);
  } else if (type === 'reel') {
    m = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.055, 12), MAT.reelMetal);
    m.rotation.z = Math.PI / 2;
    m.position.y = 0.2;
    m.castShadow = true;
    g.add(m);
  } else if (type === 'cloth') {
    m = addBox(g, 0.36, 0.16, 0.3, pick([MAT.coat1, MAT.coat2, MAT.fur]), 0, 0.14, 0, rand(0, 1));
  } else if (type === 'eggnog') {
    m = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.1, 0.24, 10), MAT.eggnog);
    m.position.y = 0.16; m.castShadow = true;
    g.add(m);
    addCyl(g, 0.05, 0.05, 0.05, 8, MAT.eggnog, 0, 0.3, 0);
  } else {
    m = new THREE.Group();
    const shaft = addCyl(m, 0.018, 0.018, 0.26, 6, MAT.keyMat, 0, 0, 0);
    shaft.rotation.z = Math.PI / 2;
    const bow = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.017, 5, 10), MAT.keyMat);
    bow.position.x = -0.16; bow.rotation.y = Math.PI / 2;
    m.add(bow);
    addBox(m, 0.05, 0.05, 0.02, MAT.keyMat, 0.12, -0.03, 0);
    m.position.y = 0.28;
    m.rotation.z = 0.3;
    g.add(m);
  }
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({
    map: T.glowWarm, color: ITEM_DEFS[type].color, transparent: true,
    blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0.5
  }));
  halo.scale.setScalar(0.85);
  halo.position.y = 0.25;
  g.add(halo);
  world.add(g);
  const it = { type: type, group: g, x: x, z: z, r: ITEM_DEFS[type].r, halo: halo, ph: rand(0, TAU), alive: true, sec: sec.index, baseY: 0 };
  sec.items.push(it);
  return it;
}


/* small lived-in clutter: tilted boxes, books, jars, frames along the edges */
function scatterClutter(sec, n, rng) {
  const R = (a, b) => a + rng() * (b - a);
  for (let i = 0; i < n; i++) {
    const side = rng() < 0.5 ? -1 : 1;
    const x = side < 0 ? R(-ROOM_X + 0.7, -ROOM_X + 2.6) : R(ROOM_X - 3.2, ROOM_X - 1.2);
    const z = R(secTopZ(sec.index) - 1.2, secFloorZ(sec.index) + 1.2);
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    g.rotation.y = R(0, TAU);
    const kind = rng();
    if (kind < 0.35) {
      // little cardboard box, ajar
      addBox(g, R(0.3, 0.5), R(0.2, 0.34), R(0.3, 0.45), MAT.cardboard, 0, 0.14, 0);
      const flap = addBox(g, 0.34, 0.02, 0.3, MAT.cardboard, 0.1, 0.34, 0.14);
      flap.rotation.x = -0.7;
    } else if (kind < 0.6) {
      // stack of books / records
      for (let k = 0; k < 3 + Math.floor(rng() * 3); k++) {
        addBox(g, R(0.26, 0.34), 0.055, R(0.2, 0.28), pick([MAT.leather, MAT.giftB, MAT.cloth]), R(-0.04, 0.04), 0.03 + k * 0.058, R(-0.04, 0.04), R(-0.3, 0.3));
      }
    } else if (kind < 0.8) {
      // leaning picture frame
      const f = addBox(g, 0.34, 0.42, 0.04, MAT.darkWood, 0, 0.2, 0);
      f.rotation.z = R(-0.4, 0.4);
      addBox(g, 0.24, 0.32, 0.05, MAT.cloth, 0, 0.2, 0);
    } else {
      // jars / tins
      addCyl(g, 0.08, 0.09, 0.2, 8, MAT.metal, 0, 0.1, 0);
      addCyl(g, 0.07, 0.07, 0.16, 8, MAT.brass, 0.18, 0.08, 0.06);
    }
    world.add(g);
    sec.props.push(g);
  }
}

/* ---------------------------- section builder ---------------------------- */
let secSeed = 1337;

function buildSection(index) {
  const s = {
    index: index,
    props: [], items: [], critters: [], hazards: [], lights: [], colliders: [],
    trunks: [], swayers: [], spawnT: 0, entered: false, cleared: false,
    group: new THREE.Group()
  };
  const rng = mulberry32(secSeed + index * 7919);
  const R = (a, b) => a + rng() * (b - a);
  const topZ = secTopZ(index);
  const botZ = secFloorZ(index);
  const corEnd = botZ - COR_L;
  const g = s.group;
  world.add(g);

  /* ---- floor: joists + planks ---- */
  const joistGeo = boxGeoUV(ROOM_X * 2, 0.22, 0.16, 2.4);
  for (let z = topZ - 0.6; z > botZ; z -= 1.55) {
    const j = new THREE.Mesh(joistGeo, MAT.joist);
    j.position.set(0, -0.14, z);
    j.castShadow = true; j.receiveShadow = true;
    g.add(j);
  }
  // planks running along x, with gaps
  for (let z = topZ; z > botZ; z -= 0.94) {
    const skip = rng() < 0.13;
    const pw = ROOM_X * 2 - R(0, 0.5);
    if (!skip) {
      const p = new THREE.Mesh(boxGeoUV(pw, 0.09, 0.86, 2.2), MAT.plank);
      p.position.set(R(-0.2, 0.2), -0.045 + R(-0.007, 0.007), z - 0.43);
      p.rotation.x = R(-0.008, 0.008);
      p.receiveShadow = true; p.castShadow = false;
      g.add(p);
    } else {
      // missing board: pink or yellow insulation packed between the joists
      const mat = rng() < 0.6 ? MAT.insul : MAT.insulY;
      const ins = new THREE.Mesh(boxGeo(COR_X * 0.2 + R(0.5, 3.0), 0.16, 0.8), mat);
      ins.position.set(R(-ROOM_X + 1.5, ROOM_X - 1.5), -0.12, z - 0.43);
      ins.receiveShadow = true;
      g.add(ins);
    }
  }
  // corridor floor
  for (let z = botZ; z > corEnd; z -= 0.94) {
    const p = new THREE.Mesh(boxGeoUV(COR_X * 2, 0.09, 0.86, 2.2), MAT.plank);
    p.position.set(0, -0.045, z - 0.43);
    p.receiveShadow = true;
    g.add(p);
  }

  /* ---- walls ---- */
  // -X knee wall (full)
  const sideWall = addBox(g, 0.24, CEIL + 0.5, SEC_L, MAT.wall, -ROOM_X, (CEIL + 0.5) / 2 - 0.1, (topZ + botZ) / 2);
  // far wall (low) with doorway
  addBox(g, ROOM_X - 2.1, 1.1, 0.22, MAT.wall, -(2.1 + (ROOM_X - 2.1) / 2), 0.55, botZ);
  addBox(g, ROOM_X - 2.1, 1.1, 0.22, MAT.wall, (2.1 + (ROOM_X - 2.1) / 2), 0.55, botZ);
  addBox(g, 0.3, 1.35, 0.3, MAT.beam, -2.1, 0.67, botZ);
  addBox(g, 0.3, 1.35, 0.3, MAT.beam, 2.1, 0.67, botZ);
  // near edge: low threshold (visual only, not blocking)
  addBox(g, ROOM_X * 2, 0.1, 0.2, MAT.beam, 0, 0.02, topZ);

  // roof slope: dark sheathing boards with daylight slits between them
  const roofW = 6.2;
  const roofG = new THREE.Group();
  roofG.position.set(-ROOM_X + roofW / 2, CEIL + 0.42, (topZ + corEnd) / 2);
  roofG.rotation.z = 0.17;
  g.add(roofG);
  const roofLen = SEC_L + COR_L;
  let slitSpot = null;
  for (let i = 0; i < roofLen / 0.82; i++) {
    const bz = -roofLen / 2 + 0.41 + i * 0.82;
    const gap = rng() < 0.22;
    if (gap) {
      // recessed sky box: a bright plane sitting above the opening, with board lips
      const sky = new THREE.Mesh(new THREE.PlaneGeometry(roofW * 0.80, 0.52), MAT.sky);
      sky.rotation.x = -Math.PI / 2;
      sky.position.set(0, 0.40, bz);
      roofG.add(sky);
      // thickness of the sheathing either side of the gap
      const lipA = new THREE.Mesh(boxGeo(roofW * 0.80, 0.16, 0.055), MAT.sheath);
      lipA.position.set(0, 0.05, bz - 0.13);
      roofG.add(lipA);
      const lipB = new THREE.Mesh(boxGeo(roofW * 0.80, 0.16, 0.055), MAT.sheath);
      lipB.position.set(0, 0.05, bz + 0.13);
      roofG.add(lipB);
      // the slit itself: bright core just above the gap
      const slit = new THREE.Mesh(new THREE.PlaneGeometry(roofW * 0.78, 0.22), MAT.sky);
      slit.rotation.x = -Math.PI / 2;
      slit.position.set(0, 0.15, bz);
      roofG.add(slit);
      if (!slitSpot) slitSpot = { z: bz, w: roofW * 0.6 };
      continue;
    }
    const bw = roofW * (0.94 + rng() * 0.06);
    const b = new THREE.Mesh(boxGeoUV(bw, 0.1, 0.72, 2.4), MAT.sheath);
    b.position.set(0, R(-0.02, 0.02), bz);
    b.rotation.x = R(-0.02, 0.02);
    b.castShadow = true; b.receiveShadow = true;
    roofG.add(b);
  }
  if (slitSpot) {
    const day = new THREE.SpotLight(0xd8e8ff, 2.2, 12, 0.46, 0.9, 1.3);
    day.position.set(-ROOM_X + roofW * 0.5, CEIL + 1.5, (topZ + corEnd) / 2 + slitSpot.z);
    day.target.position.set(-ROOM_X + roofW * 0.5 + 2.4, 0, (topZ + corEnd) / 2 + slitSpot.z + 0.4);
    world.add(day); world.add(day.target);
    s.lights.push(day);
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.9, 4.0, 10, 1, true),
      new THREE.MeshBasicMaterial({ color: 0xcfe2ff, transparent: true, opacity: 0.05, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
    shaft.position.set(-ROOM_X + roofW * 0.5 + 1.2, CEIL - 0.4, (topZ + corEnd) / 2 + slitSpot.z + 0.2);
    shaft.rotation.z = -0.5;
    world.add(shaft);
  }

  // rafters spanning the room
  for (let z = topZ - 0.8; z > corEnd; z -= 2.35) {
    const rw = 0.11 + rng() * 0.07;
    const r = new THREE.Mesh(boxGeoUV(ROOM_X * 2 + 0.4, 0.17, rw, 2.4), BEAM_MATS);
    r.position.set(0, CEIL + 0.3 - rng() * 0.04, z);
    r.rotation.z = (rng() - 0.5) * 0.02;
    r.rotation.y = (rng() - 0.5) * 0.01;
    r.castShadow = true;
    g.add(r);
  }
  // a couple of collar ties
  for (let z = topZ - 3.0; z > botZ; z -= 4.7) {
    addBox(g, 0.12, 0.12, 2.4, MAT.beam, -ROOM_X + 2.4, CEIL - 0.55, z);
  }

  // corridor walls (box tunnel)
  addBox(g, 0.18, 2.1, COR_L, MAT.wall, -COR_X, 1.05, (botZ + corEnd) / 2);
  addBox(g, 0.18, 2.1, COR_L, MAT.wall, COR_X, 1.05, (botZ + corEnd) / 2);
  addCollider(s, -COR_X - 0.1, -COR_X + 0.1, corEnd, botZ, 'wall');
  addCollider(s, COR_X - 0.1, COR_X + 0.1, corEnd, botZ, 'wall');
  // corridor ceiling beams
  for (let z = botZ - 0.8; z > corEnd; z -= 1.1) {
    addBox(g, COR_X * 2 + 0.3, 0.12, 0.12, MAT.beam, 0, 2.06, z);
  }
  // box tunnel clutter along corridor
  for (let i = 0; i < 4; i++) {
    const zz = botZ - 0.7 - i * 1.05;
    makeBoxStack(s, -COR_X + 0.45, zz, 0.8, 0.8, 2 + (i % 2));
    makeBoxStack(s, COR_X - 0.45, zz, 0.8, 0.8, 2 + ((i + 1) % 2));
  }

  /* ---- diorama base + cut edges (kills the floating look) ---- */
  const baseMat = stdMat({ map: T.planks, bumpMap: T.bPlanks, bumpScale: 0.025, color: 0x8a6a44, roughness: 1, emissive: 0x150d06, emissiveIntensity: 1 });
  const baseRoom = new THREE.Mesh(boxGeoUV(ROOM_X * 2 + 1.0, 1.7, SEC_L + 0.5, 2.4), baseMat);
  baseRoom.position.set(0, -0.95, (topZ + botZ) / 2);
  baseRoom.receiveShadow = true;
  g.add(baseRoom);
  const baseCor = new THREE.Mesh(boxGeoUV(COR_X * 2 + 0.8, 1.7, COR_L + 0.2, 2.4), baseMat);
  baseCor.position.set(0, -0.95, (botZ + corEnd) / 2);
  baseCor.receiveShadow = true;
  g.add(baseCor);
  // chamfer bars along the two exposed top edges so the slab reads as cut timber
  const chamEdge = stdMat({ map: T.beam, bumpMap: T.bBeam, bumpScale: 0.02, color: 0x9a7a52, roughness: 1, emissive: 0x150d06, emissiveIntensity: 1 });
  const chamX = new THREE.Mesh(boxGeoUV(0.30, 0.30, SEC_L + 0.52, 2.4), chamEdge);
  chamX.position.set(ROOM_X + 0.36, -0.16, (topZ + botZ) / 2);
  chamX.rotation.z = Math.PI / 4;
  chamX.receiveShadow = true;
  g.add(chamX);
  const chamZ = new THREE.Mesh(boxGeoUV(ROOM_X * 2 + 1.02, 0.30, 0.30, 2.4), chamEdge);
  chamZ.position.set(0, -0.16, topZ + 0.13);
  chamZ.rotation.x = Math.PI / 4;
  chamZ.receiveShadow = true;
  g.add(chamZ);
  // cut edge along +X and +Z (the "sliced" side of the diorama)
  addBox(g, 0.16, 0.30, SEC_L, MAT.darkWood, ROOM_X + 0.06, 0.10, (topZ + botZ) / 2);
  addBox(g, ROOM_X * 2 + 0.3, 0.30, 0.16, MAT.darkWood, 0, 0.10, topZ + 0.06);

  /* ---- colliders for main walls ---- */
  addCollider(s, -ROOM_X - 0.2, -ROOM_X + 0.14, botZ, topZ, 'wall');
  addCollider(s, -ROOM_X, -2.1, botZ - 0.12, botZ + 0.12, 'wall');
  addCollider(s, 2.1, ROOM_X, botZ - 0.12, botZ + 0.12, 'wall');

  /* ---- chimney ---- */
  const chX = R(-5.2, -3.2), chZ = (topZ + botZ) / 2 + R(-2, 2);
  const chimney = addBox(g, 1.7, CEIL + 0.7, 1.7, MAT.brick, chX, (CEIL + 0.7) / 2 - 0.1, chZ);
  groundShadow(g, chX, chZ, 3.2, 3.2);
  addBox(g, 2.0, 0.16, 2.0, MAT.darkWood, chX, 0.06, chZ);
  addCollider(s, chX - 0.88, chX + 0.88, chZ - 0.88, chZ + 0.88, 'chimney');
  s.chimney = { x: chX, z: chZ };

  /* ---- eave clutter along +X (cut-away side) ---- */
  for (let i = 0; i < 4; i++) {
    const zz = topZ - 1.6 - i * 3.4;
    makeBoxStack(s, R(ROOM_X - 2.6, ROOM_X - 1.2), zz, R(1.0, 1.5), R(0.9, 1.3), randi(2, 3));
  }
  addCollider(s, ROOM_X - 0.5, ROOM_X + 1, botZ, topZ, 'edge');

  /* ---- fixed hero props ---- */
  makeTrunk(s, R(-7.5, -6), topZ - R(2.5, 4));
  makeTrunk(s, R(3, 5.5), topZ - R(7, 9));
  makeSuitcase(s, R(1, 6), topZ - R(1.5, 3));
  makeSuitcase(s, R(-4, -1), topZ - R(9, 11));
  if (index % 2 === 0) makeDummy(s, R(-7.8, -6.6), botZ + R(3, 5));
  makeCoatRail(s, R(5.6, 7.4), topZ - R(3.5, 6), 3.0);
  makeTree(s, R(-7.6, -5.4), botZ + R(1.2, 2.6));
  makeProjector(s, R(4.5, 6.2), botZ + R(3.5, 5.5));
  makeHangingBulb(s, R(-2, 2), (topZ + botZ) / 2 + R(-2.5, 2.5));
  makeCandles(s, R(-6.5, -4.5), botZ + R(4, 6));
  makeHangingBasket(s.group, R(-8.6, -6.4), CEIL - 0.9, topZ - R(4, 7));
  makeBedFrame(s, R(-8.6, -7.4), botZ + R(6.2, 8.0), R(-0.4, 0.4));
  if (index % 2 === 0) makeDrum(s, R(6.0, 7.6), topZ - R(8, 10));
  makeDoll(s, R(-3, 3), topZ - R(9.5, 11.5));
  makeVentWindow(s, 0, chZ + R(-1.2, 1.2), -ROOM_X);
  makeRoofGrate(s, R(-8.5, -6.5), topZ - R(5, 8));

  /* ---- hazards: several per room, plus one in the corridor ---- */
  const hazSpots = [];
  function hazardSpot(r) {
    for (let i = 0; i < 70; i++) {
      const x = R(-ROOM_X + 1.7, ROOM_X - 2.3);
      const z = R(botZ + 1.7, topZ - 3.2);
      let ok = true;
      for (const c of s.colliders) if (x > c.x0 - r && x < c.x1 + r && z > c.z0 - r && z < c.z1 + r) { ok = false; break; }
      if (ok) for (const h of s.hazards) if (Math.hypot(x - h.x, z - h.z) < 2.35) { ok = false; break; }
      if (ok) for (const hp of hazSpots) if (Math.hypot(x - hp[0], z - hp[1]) < 2.35) { ok = false; break; }
      if (ok) { hazSpots.push([x, z]); return [x, z]; }
    }
    return null;
  }
  const nBoard = 2 + (index % 2);
  for (let i = 0; i < nBoard; i++) { const hp = hazardSpot(1.25); if (hp) makeLooseBoard(s, hp[0], hp[1]); }
  for (let i = 0; i < 2; i++) { const hp = hazardSpot(1.05); if (hp) makeDrywallPatch(s, hp[0], hp[1]); }
  for (let i = 0; i < 2; i++) { const hp = hazardSpot(0.9); if (hp) makeJoistGap(s, hp[0], hp[1]); }
  for (let i = 0; i < 2; i++) { const hp = hazardSpot(0.75); if (hp) makeTripToy(s, hp[0], hp[1]); }
  // corridor: one hazard half way down the passage
  {
    const cz = botZ - COR_L * 0.5 - R(0.1, 0.5);
    if (index % 2 === 0) makeLooseBoard(s, R(-0.5, 0.5), cz);
    else makeJoistGap(s, R(-0.5, 0.5), cz);
  }

  // wreaths on wall
  makeWreath(g, -ROOM_X + 0.2, 1.95, topZ - R(2, 4));
  makeWreath(g, chX + 1.05, 1.3, chZ - 0.9);
  // cobwebs
  for (let i = 0; i < 4; i++) makeCobweb(g, R(-9, 9), R(1.9, 2.5), R(botZ + 1, topZ - 1), R(0.35, 0.7), rand(-0.6, 0.6));
  makeCobweb(g, -COR_X + 0.12, 1.9, botZ - 1.2, 0.5, Math.PI / 2);
  makeCobweb(g, COR_X - 0.12, 1.9, botZ - 2.4, 0.45, -Math.PI / 2);
  // wasp nest
  makeWaspNest(g, R(-9.2, -8.4), 2.1, topZ - R(6, 9));
  // presents wedged behind chimney + under eaves
  makePresents(g, chX + 1.5, chZ + 1.2, 2);
  makePresents(g, R(-9.4, -8.6), botZ + R(2, 4), 2);
  // string lights
  stringLights(g, new V3(-ROOM_X + 0.4, CEIL - 0.25, topZ - 1), new V3(ROOM_X - 3, CEIL - 0.7, botZ + 2), 0.55, 16, HUES);
  stringLights(g, new V3(chX + 1.0, 1.9, chZ - 1.0), new V3(ROOM_X - 2, 1.6, chZ + 2.2), 0.4, 10, HUES);

  // fold-down attic stairs (section 0 only)
  if (index === 0) {
    const sg = new THREE.Group();
    sg.position.set(7.6, 0, topZ - 0.5);
    sg.rotation.y = -0.15;
    addBox(sg, 1.0, 0.1, 2.6, MAT.wood, 0, 1.55, 0.9);
    for (let i = 0; i < 5; i++) addBox(sg, 0.9, 0.07, 0.26, MAT.wood, 0, 0.45 + i * 0.42, 0.15 + i * 0.3);
    addBox(sg, 0.1, 1.5, 0.1, MAT.wood, -0.45, 0.75, 0.2);
    addBox(sg, 0.1, 1.5, 0.1, MAT.wood, 0.45, 0.75, 0.2);
    g.add(sg);
    addCollider(s, 7.0, 8.2, topZ - 2.2, topZ - 0.2, 'stairs');
  }

  /* ---- gate / latch at doorway ---- */
  const gate = new THREE.Group();
  gate.position.set(0, 0, botZ - 0.05);
  const gb = addBox(gate, 4.0, 1.9, 0.1, MAT.darkWood, 0, 0.95, 0);
  for (let i = 0; i < 5; i++) addBox(gate, 0.12, 1.9, 0.14, MAT.wood, -1.8 + i * 0.9, 0.95, 0.02);
  const latch = addBox(gate, 0.22, 0.28, 0.12, MAT.brass, 0.9, 1.0, 0.12);
  g.add(gate);
  s.gate = { group: gate, open: false, x: 0, z: botZ - 0.05, latchMesh: latch, t: 0 };
  s.gateCollider = addCollider(s, -2.0, 2.0, botZ - 0.12, botZ + 0.02, 'gate');

  /* ---- items ---- */
  const spots = [];
  const tries = 46;
  function freeSpot(minR) {
    for (let i = 0; i < tries; i++) {
      const x = R(-ROOM_X + 1.4, ROOM_X - 2.2);
      const z = R(botZ + 1.4, topZ - 1.4);
      let ok = true;
      for (const c of s.colliders) {
        if (x > c.x0 - minR && x < c.x1 + minR && z > c.z0 - minR && z < c.z1 + minR) { ok = false; break; }
      }
      if (ok) for (const h of s.hazards) if (Math.hypot(x - h.x, z - h.z) < 1.8) { ok = false; break; }
      if (ok) for (const p of spots) if (Math.hypot(x - p[0], z - p[1]) < 1.5) { ok = false; break; }
      if (ok) { spots.push([x, z]); return [x, z]; }
    }
    return [R(-2, 2), topZ - R(3, 6)];
  }
  const nGifts = 3 + (index % 2);
  for (let i = 0; i < nGifts; i++) { const p = freeSpot(0.7); makeItem(s, 'gift', p[0], p[1]); }
  for (let i = 0; i < 2; i++) { const p = freeSpot(0.7); makeItem(s, 'reel', p[0], p[1]); }
  for (let i = 0; i < 2; i++) { const p = freeSpot(0.7); makeItem(s, 'cloth', p[0], p[1]); }
  for (let i = 0; i < 2; i++) { const p = freeSpot(0.7); makeItem(s, 'eggnog', p[0], p[1]); }
  // key: behind the chimney when that spot is clear, otherwise a guaranteed free spot
  function keySpotOk(x, z) {
    if (x < -ROOM_X + 1.0 || x > ROOM_X - 1.0 || z < botZ + 1.0 || z > topZ - 1.0) return false;
    for (const c of s.colliders) if (x > c.x0 - 0.85 && x < c.x1 + 0.85 && z > c.z0 - 0.85 && z < c.z1 + 0.85) return false;
    for (const h of s.hazards) if (Math.hypot(x - h.x, z - h.z) < 1.6) return false;
    return true;
  }
  let kp = null;
  const kcands = [[chX + 1.3, chZ - 1.3], [chX - 1.3, chZ + 1.3], [R(ROOM_X - 3, ROOM_X - 2), botZ + R(1.5, 3)]];
  for (let i = 0; i < kcands.length && !kp; i++) if (keySpotOk(kcands[i][0], kcands[i][1])) kp = kcands[i];
  if (!kp) kp = freeSpot(0.9);
  makeItem(s, 'key', kp[0], kp[1]);

  scatterClutter(s, 7 + (index % 3), rng);

  /* ---- critter spawn points ---- */
  s.spawnPoints = [];
  for (let i = 0; i < 6; i++) {
    const p = freeSpot(0.9);
    s.spawnPoints.push(p);
  }
  const kind = index % 3 === 2 ? 'boss' : pick(['squirrel', 'squirrel', 'bat', 'mouse', 'spider']);
  s.bossKind = kind === 'boss' ? (rng() < 0.5 ? 'raccoon' : 'bigsquirrel') : null;
  const nC = index % 3 === 2 ? 4 : 3 + (index % 2);
  for (let i = 0; i < nC; i++) {
    const p = s.spawnPoints[i % s.spawnPoints.length];
    spawnCritter(s, i === 0 && s.bossKind ? s.bossKind : pick(['squirrel', 'bat', 'mouse', 'spider', 'squirrel']), p[0], p[1]);
  }

  sections.set(index, s);
  markSectionNav(s);
  return s;
}

/* ---------------------------- section lifecycle ---------------------------- */
function ensureSections(pz) {
  const idx = Math.floor((-pz) / SEC_P);
  for (let i = Math.max(0, idx - 1); i <= idx + 1; i++) {
    if (!sections.has(i)) buildSection(i);
  }
  // dispose sections far behind
  for (const [i, s] of Array.from(sections.entries())) {
    if (i < idx - 2 || i > idx + 2) disposeSection(s);
  }
}
function disposeSection(s) {
  world.remove(s.group);
  s.group.traverse((o) => {
    if (o.geometry && !o.geometry.userData.shared) o.geometry.dispose();
  });
  for (let i = TWINKLES.length - 1; i >= 0; i--) if (!TWINKLES[i].parent) TWINKLES.splice(i, 1);
  for (const c of s.colliders) {
    const i = allColliders.indexOf(c);
    if (i >= 0) allColliders.splice(i, 1);
  }
  for (const l of s.lights) { if (l.parent) l.parent.remove(l); if (l.target && l.target.parent) l.target.parent.remove(l.target); }
  for (const cr of s.critters) if (cr.mesh && cr.mesh.parent) cr.mesh.parent.remove(cr.mesh);
  for (const it of s.items) if (it.group.parent) it.group.parent.remove(it.group);
  clearSectionNav(s);
  sections.delete(s.index);
}
