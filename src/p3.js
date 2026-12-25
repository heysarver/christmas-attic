/* =========================================================================
   Part 3: particles, Clark, critters
   ========================================================================= */

/* ---------------------------- particles ---------------------------- */
const PART_MAX = 900;
const partPos = new Float32Array(PART_MAX * 3);
const partCol = new Float32Array(PART_MAX * 3);
const partSize = new Float32Array(PART_MAX);
const partAlpha = new Float32Array(PART_MAX);
const partVel = new Float32Array(PART_MAX * 3);
const partLife = new Float32Array(PART_MAX);
const partMax = new Float32Array(PART_MAX);
const partGrav = new Float32Array(PART_MAX);
let partHead = 0;

const partGeo = new THREE.BufferGeometry();
partGeo.setAttribute('position', new THREE.BufferAttribute(partPos, 3));
partGeo.setAttribute('aColor', new THREE.BufferAttribute(partCol, 3));
partGeo.setAttribute('aSize', new THREE.BufferAttribute(partSize, 1));
partGeo.setAttribute('aAlpha', new THREE.BufferAttribute(partAlpha, 1));
partGeo.setDrawRange(0, PART_MAX);

const partMat = new THREE.ShaderMaterial({
  uniforms: { uMap: { value: T.dust }, uPPU: { value: 40 } },
  vertexShader: `
    attribute float aSize; attribute float aAlpha; attribute vec3 aColor;
    varying vec3 vC; varying float vA;
    uniform float uPPU;
    void main(){
      vC = aColor; vA = aAlpha;
      vec4 mv = modelViewMatrix * vec4(position, 1.0);
      gl_PointSize = aSize * uPPU;
      gl_Position = projectionMatrix * mv;
    }`,
  fragmentShader: `
    uniform sampler2D uMap;
    varying vec3 vC; varying float vA;
    void main(){
      vec4 t = texture2D(uMap, gl_PointCoord);
      if (t.a * vA < 0.01) discard;
      gl_FragColor = vec4(vC, t.a * vA);
    }`,
  transparent: true,
  depthWrite: false
});
const partPoints = new THREE.Points(partGeo, partMat);
partPoints.frustumCulled = false;
scene.add(partPoints);

function emit(x, y, z, n, opts) {
  const o = opts || {};
  for (let i = 0; i < n; i++) {
    const k = partHead;
    partHead = (partHead + 1) % PART_MAX;
    partPos[k * 3] = x + (Math.random() - 0.5) * (o.spread || 0.3);
    partPos[k * 3 + 1] = y + (Math.random() - 0.5) * (o.spread || 0.3);
    partPos[k * 3 + 2] = z + (Math.random() - 0.5) * (o.spread || 0.3);
    const sp = o.speed || 1.2;
    partVel[k * 3] = (Math.random() - 0.5) * sp;
    partVel[k * 3 + 1] = (Math.random() - 0.2) * sp * (o.up || 1);
    partVel[k * 3 + 2] = (Math.random() - 0.5) * sp;
    const c = o.color || [0.8, 0.75, 0.65];
    partCol[k * 3] = c[0] * (0.8 + Math.random() * 0.4);
    partCol[k * 3 + 1] = c[1] * (0.8 + Math.random() * 0.4);
    partCol[k * 3 + 2] = c[2] * (0.8 + Math.random() * 0.4);
    partSize[k] = (o.size || 0.10) * (0.6 + Math.random() * 0.9);
    partMax[k] = o.life || 0.9;
    partLife[k] = partMax[k];
    partGrav[k] = o.grav === undefined ? -1.2 : o.grav;
    partAlpha[k] = o.alpha === undefined ? 0.85 : o.alpha;
  }
}
function updateParticles(dt) {
  for (let k = 0; k < PART_MAX; k++) {
    if (partLife[k] <= 0) { if (partAlpha[k] !== 0) partAlpha[k] = 0; continue; }
    partLife[k] -= dt;
    if (partLife[k] <= 0) { partAlpha[k] = 0; partSize[k] = 0; continue; }
    partVel[k * 3 + 1] += partGrav[k] * dt;
    partVel[k * 3] *= 0.965;
    partVel[k * 3 + 2] *= 0.965;
    partPos[k * 3] += partVel[k * 3] * dt;
    partPos[k * 3 + 1] += partVel[k * 3 + 1] * dt;
    partPos[k * 3 + 2] += partVel[k * 3 + 2] * dt;
    if (partPos[k * 3 + 1] < 0.02) { partPos[k * 3 + 1] = 0.02; partVel[k * 3 + 1] *= -0.25; }
    const t = partLife[k] / partMax[k];
    partAlpha[k] = t * t * 0.9;
  }
  partGeo.attributes.position.needsUpdate = true;
  partGeo.attributes.aAlpha.needsUpdate = true;
  partGeo.attributes.aSize.needsUpdate = true;
  partGeo.attributes.aColor.needsUpdate = true;
}

/* ---------------------------- dust motes ---------------------------- */
const DUST_N = 420;
const dustGeo = new THREE.BufferGeometry();
const dustPos = new Float32Array(DUST_N * 3);
const dustSeed = new Float32Array(DUST_N * 3);
for (let i = 0; i < DUST_N; i++) {
  dustPos[i * 3] = rand(-12, 12);
  dustPos[i * 3 + 1] = rand(0.1, 2.6);
  dustPos[i * 3 + 2] = rand(-12, 12);
  dustSeed[i * 3] = rand(0, TAU);
  dustSeed[i * 3 + 1] = rand(0.2, 1.0);
  dustSeed[i * 3 + 2] = rand(0.4, 1.4);
}
dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
const dustMat = new THREE.PointsMaterial({
  size: 0.30, map: T.dust, color: 0xffe8c8, transparent: true,
  opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true
});
const dustPoints = new THREE.Points(dustGeo, dustMat);
dustPoints.frustumCulled = false;
scene.add(dustPoints);
let dustT = 0;
function updateDust(dt, cx, cz) {
  dustT += dt;
  const arr = dustGeo.attributes.position.array;
  for (let i = 0; i < DUST_N; i++) {
    const s = dustSeed[i * 3];
    arr[i * 3] += Math.sin(dustT * 0.3 + s) * 0.12 * dt;
    arr[i * 3 + 1] += (0.06 + dustSeed[i * 3 + 2] * 0.05) * dt;
    arr[i * 3 + 2] += Math.cos(dustT * 0.24 + s * 1.3) * 0.1 * dt;
    if (arr[i * 3 + 1] > 2.8) arr[i * 3 + 1] = 0.1;
    // wrap around player
    if (arr[i * 3] - cx > 12) arr[i * 3] -= 24;
    if (arr[i * 3] - cx < -12) arr[i * 3] += 24;
    if (arr[i * 3 + 2] - cz > 12) arr[i * 3 + 2] -= 24;
    if (arr[i * 3 + 2] - cz < -12) arr[i * 3 + 2] += 24;
  }
  dustGeo.attributes.position.needsUpdate = true;
}

/* ---------------------------- Clark ---------------------------- */
const player = {
  pos: new V3(0, 0, -3.0),
  yaw: Math.PI,
  hp: 5, maxHp: 5,
  speed: 2.5,
  state: 'walk',
  phase: 0,
  attackT: 0, attackCd: 0, hitT: 0, invuln: 0,
  animT: 0, moveAmt: 0,
  gifts: 0, critters: 0, keys: 0, eggnog: 0, reels: 0, cloth: 0,
  fall: 0, peek: 0, stumble: 0, gapT: 0, gapMax: 0.85, fallPlaced: false, fallThud: false,
  kx: 0, kz: 0, knockT: 0, knockDur: 0.32,
  rig: null
};

const outlineMat = new THREE.MeshBasicMaterial({ color: 0x090b0f, side: THREE.BackSide });
function shell(m, k) {
  const s = new THREE.Mesh(m.geometry, outlineMat);
  s.scale.setScalar(k || 1.13);
  s.castShadow = false;
  s.receiveShadow = false;
  m.add(s);
  return s;
}

function buildClark() {
  const root = new THREE.Group();
  const body = new THREE.Group();
  root.add(body);

  const hipY = 0.78;
  // legs
  function leg(side) {
    const g = new THREE.Group();
    g.position.set(0.115 * side, hipY, 0);
    const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(0.088, 0.21, 4, 8), MAT.pajama);
    thigh.position.y = -0.19; thigh.castShadow = true; g.add(thigh); shell(thigh, 1.13);
    const knee = new THREE.Group();
    knee.position.y = -0.38; g.add(knee);
    const shin = new THREE.Mesh(new THREE.CapsuleGeometry(0.074, 0.2, 4, 8), MAT.pajama);
    shin.position.y = -0.17; shin.castShadow = true; knee.add(shin); shell(shin, 1.15);
    const slipper = new THREE.Mesh(boxGeo(0.19, 0.1, 0.34), MAT.slipper);
    slipper.position.set(0, -0.36, 0.07); slipper.castShadow = true; knee.add(slipper);
    const sole = new THREE.Mesh(boxGeo(0.2, 0.04, 0.35), MAT.slipperSole);
    sole.position.set(0, -0.42, 0.07); knee.add(sole);
    body.add(g);
    return { root: g, knee: knee };
  }
  const legL = leg(-1), legR = leg(1);

  // torso + robe
  const torso = new THREE.Mesh(boxGeo(0.44, 0.5, 0.26), MAT.pajama);
  torso.position.y = hipY + 0.25; torso.castShadow = true; body.add(torso); shell(torso, 1.12);
  const robeBack = new THREE.Mesh(boxGeo(0.50, 0.74, 0.24), MAT.robe);
  robeBack.position.set(0, hipY + 0.2, -0.09); robeBack.castShadow = true; body.add(robeBack); shell(robeBack, 1.1);
  const robeL = new THREE.Mesh(boxGeo(0.12, 0.74, 0.30), MAT.robe);
  robeL.position.set(-0.24, hipY + 0.2, 0.01); robeL.castShadow = true; body.add(robeL);
  const robeR = new THREE.Mesh(boxGeo(0.12, 0.74, 0.30), MAT.robe);
  robeR.position.set(0.24, hipY + 0.2, 0.01); robeR.castShadow = true; body.add(robeR);
  const skirt = new THREE.Mesh(boxGeo(0.54, 0.44, 0.40), MAT.robe);
  skirt.position.set(0, hipY - 0.18, -0.02); skirt.castShadow = true; body.add(skirt); shell(skirt, 1.09);
  const belt = new THREE.Mesh(boxGeo(0.53, 0.06, 0.38), MAT.robe);
  belt.position.set(0, hipY + 0.05, -0.02); body.add(belt);

  // head
  const neck = new THREE.Mesh(boxGeo(0.12, 0.08, 0.12), MAT.skin);
  neck.position.y = hipY + 0.53; body.add(neck);
  const head = new THREE.Group();
  head.position.y = hipY + 0.68; body.add(head);
  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.148, 12, 10), MAT.skin);
  skull.scale.set(0.94, 1.06, 0.96);
  skull.castShadow = true; head.add(skull); shell(skull, 1.1);
  const hair = new THREE.Mesh(new THREE.SphereGeometry(0.156, 12, 8, 0, TAU, 0, Math.PI * 0.58), MAT.hair);
  hair.position.set(0, 0.012, -0.012);
  hair.rotation.x = -0.22;
  hair.castShadow = true;
  head.add(hair);
  // glasses
  const lensMat = new THREE.MeshStandardMaterial({ color: 0x8fa6b8, roughness: 0.25, metalness: 0.3 });
  [-0.062, 0.062].forEach((x) => {
    const l = new THREE.Mesh(boxGeo(0.095, 0.075, 0.012), lensMat);
    l.position.set(x, 0.02, 0.125); head.add(l);
  });
  const bridge = new THREE.Mesh(boxGeo(0.05, 0.012, 0.012), MAT.hair);
  bridge.position.set(0, 0.02, 0.128); head.add(bridge);
  const nose = new THREE.Mesh(boxGeo(0.045, 0.06, 0.05), MAT.skin);
  nose.position.set(0, -0.03, 0.135); head.add(nose);
  const mouth = new THREE.Mesh(boxGeo(0.08, 0.018, 0.02), new THREE.MeshStandardMaterial({ color: 0x8a5f52, roughness: 1 }));
  mouth.position.set(0, -0.085, 0.122); head.add(mouth);

  // arms
  function arm(side) {
    const shoulder = new THREE.Group();
    shoulder.position.set(0.28 * side, hipY + 0.44, 0);
    const upper = new THREE.Mesh(new THREE.CapsuleGeometry(0.075, 0.19, 4, 8), MAT.robe);
    upper.position.y = -0.15; upper.castShadow = true; shoulder.add(upper); shell(upper, 1.16);
    const elbow = new THREE.Group();
    elbow.position.y = -0.3; shoulder.add(elbow);
    const fore = new THREE.Mesh(new THREE.CapsuleGeometry(0.06, 0.17, 4, 8), MAT.pajama);
    fore.position.y = -0.14; fore.castShadow = true; elbow.add(fore); shell(fore, 1.18);
    const hand = new THREE.Group();
    hand.position.y = -0.3; elbow.add(hand);
    const palm = new THREE.Mesh(boxGeo(0.1, 0.11, 0.11), MAT.skin);
    palm.castShadow = true; hand.add(palm);
    body.add(shoulder);
    return { shoulder: shoulder, elbow: elbow, hand: hand };
  }
  const armR = arm(1);   // flashlight
  const armL = arm(-1);  // candlestick

  // flashlight
  const torch = new THREE.Group();
  const tBody = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, 0.3, 10), MAT.darkMetal);
  tBody.rotation.x = Math.PI / 2; tBody.castShadow = true; torch.add(tBody);
  const tHead = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.05, 0.1, 10), MAT.metal);
  tHead.rotation.x = Math.PI / 2; tHead.position.z = 0.19; torch.add(tHead);
  const tLens = new THREE.Mesh(new THREE.CircleGeometry(0.072, 12),
    new THREE.MeshStandardMaterial({ color: 0xfff0c8, emissive: 0xffd89a, emissiveIntensity: 3.2 }));
  tLens.position.z = 0.242; torch.add(tLens);
  const tGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: T.glowWarm, color: 0xffd08a, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0.42 }));
  tGlow.scale.setScalar(0.46); tGlow.position.z = 0.3; torch.add(tGlow);
  torch.rotation.x = Math.PI / 2;
  torch.position.set(0, 0, 0.02);
  armR.hand.add(torch);
  // candlestick
  const candle = new THREE.Group();
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.09, 0.035, 10), MAT.brass);
  candle.add(base);
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.03, 0.3, 8), MAT.brass);
  stem.position.y = 0.16; stem.castShadow = true; candle.add(stem);
  const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.03, 0.05, 8), MAT.brass);
  cup.position.y = 0.32; candle.add(cup);
  const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.16, 8), MAT.candle);
  stick.position.y = 0.42; candle.add(stick);
  const flame = new THREE.Mesh(new THREE.SphereGeometry(0.03, 6, 5), MAT.flame);
  flame.position.y = 0.52; flame.scale.y = 1.9; candle.add(flame);
  candle.rotation.x = 0.06;
  candle.position.set(0, -0.02, 0.07);
  armL.hand.add(candle);
  candle.scale.setScalar(0.9);

  // flashlight light
  const spot = new THREE.SpotLight(0xffcf92, 3.0, 22, 0.74, 0.72, 1.05);
  spot.castShadow = true;
  spot.shadow.mapSize.width = 1024;
  spot.shadow.mapSize.height = 1024;
  spot.shadow.camera.near = 0.4;
  spot.shadow.camera.far = 17;
  spot.shadow.bias = -0.0016;
  spot.shadow.normalBias = 0.022;
  const spotTarget = new THREE.Object3D();
  scene.add(spotTarget);
  spot.target = spotTarget;
  scene.add(spot);

  // small warm fill that travels with him (keeps him readable)
  const fill = new THREE.PointLight(0xffb877, 0.42, 4.4, 2);
  scene.add(fill);
  // cold rim light so the silhouette always reads against the boards
  const rim = new THREE.PointLight(0x86a8dc, 1.05, 3.4, 2);
  scene.add(rim);
  // key light from the camera side keeps Clark legible in the dark
  const key = new THREE.PointLight(0xffd7b0, 1.5, 6.0, 2);
  scene.add(key);

  root.scale.setScalar(1.06);
  scene.add(root);
  // soft blob under him so he is planted on the boards
  const blobMat = MAT.contact.clone();
  blobMat.opacity = 0.55;
  const blob = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.5), blobMat);
  blob.rotation.x = -Math.PI / 2;
  blob.renderOrder = 3;
  scene.add(blob);
  return { root, body, head, legL, legR, armL, armR, torch, candle, flame, spot, spotTarget, fill, rim, key, tGlow, blob };
}

/* ---------------------------- critters ---------------------------- */
const CRITTER_DEFS = {
  squirrel: { hp: 2, speed: 1.55, r: 0.28, size: 0.52, dmg: 0.5, name: 'squirrel' },
  bat: { hp: 1, speed: 2.25, r: 0.26, size: 0.44, dmg: 0.5, name: 'bat', fly: true },
  mouse: { hp: 2, speed: 1.25, r: 0.26, size: 0.5, dmg: 0.5, name: 'mouse' },
  spider: { hp: 2, speed: 1.05, r: 0.28, size: 0.56, dmg: 0.5, name: 'spider' },
  bigsquirrel: { hp: 6, speed: 1.35, r: 0.46, size: 1.0, dmg: 1.0, name: 'crazed squirrel', boss: true },
  raccoon: { hp: 7, speed: 1.3, r: 0.48, size: 1.05, dmg: 1.0, name: 'raccoon', boss: true }
};

function buildCritterMesh(kind) {
  const g = new THREE.Group();
  const S = CRITTER_DEFS[kind].size;
  const parts = {};
  if (kind === 'spider') {
    const bodyM = new THREE.Mesh(new THREE.SphereGeometry(0.15 * S * 2, 8, 6), MAT.spider);
    bodyM.position.y = 0.12; bodyM.scale.set(1.2, 0.85, 1.5); bodyM.castShadow = true;
    g.add(bodyM);
    const eyeM = new THREE.MeshStandardMaterial({ color: 0x1a1010, emissive: 0x552211, emissiveIntensity: 1.2 });
    for (let i = 0; i < 4; i++) {
      const e = new THREE.Mesh(new THREE.SphereGeometry(0.018, 5, 4), eyeM);
      e.position.set((i < 2 ? -0.04 : 0.04), 0.2, 0.16);
      g.add(e);
    }
    parts.legs = [];
    for (let i = 0; i < 8; i++) {
      const side = i < 4 ? -1 : 1;
      const idx = i % 4;
      const leg = new THREE.Mesh(boxGeo(0.02, 0.02, 0.26), MAT.spider);
      leg.position.set(side * 0.11, 0.13, -0.1 + idx * 0.09);
      leg.rotation.z = side * 0.9;
      leg.rotation.y = side * (0.5 - idx * 0.33);
      g.add(leg);
      parts.legs.push(leg);
    }
  } else if (kind === 'bat') {
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.11 * S * 2, 8, 6), MAT.batSkin);
    b.scale.set(1, 0.85, 1.25); b.castShadow = true;
    g.add(b);
    const headM = new THREE.Mesh(new THREE.SphereGeometry(0.07 * S * 2, 7, 6), MAT.batSkin);
    headM.position.set(0, 0.06, 0.11); g.add(headM);
    [-0.035, 0.035].forEach((x) => {
      const ear = new THREE.Mesh(new THREE.ConeGeometry(0.025, 0.07, 5), MAT.batSkin);
      ear.position.set(x, 0.14, 0.11); g.add(ear);
    });
    const wingMat = new THREE.MeshStandardMaterial({ color: 0x2b2228, roughness: 0.95, side: THREE.DoubleSide });
    parts.wings = [];
    [-1, 1].forEach((side) => {
      const w = new THREE.Group();
      const wm = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.26), wingMat);
      wm.position.x = side * 0.2;
      w.add(wm);
      w.position.set(side * 0.08, 0, 0);
      g.add(w);
      parts.wings.push(w);
    });
  } else {
    const fur = kind === 'raccoon' ? MAT.raccoon : (kind === 'mouse' ? MAT.mouse : MAT.furCritter);
    const bodyM = new THREE.Mesh(new THREE.SphereGeometry(0.17 * S * 2, 9, 7), fur);
    bodyM.scale.set(1, 0.9, 1.35);
    bodyM.position.y = 0.17 * S * 2 * 0.9 + 0.04;
    bodyM.castShadow = true;
    g.add(bodyM);
    parts.body = bodyM;
    const headM = new THREE.Mesh(new THREE.SphereGeometry(0.115 * S * 2, 8, 6), fur);
    headM.position.set(0, bodyM.position.y + 0.1 * S * 2, 0.14 * S * 2);
    headM.castShadow = true;
    g.add(headM);
    parts.head = headM;
    const snout = new THREE.Mesh(new THREE.SphereGeometry(0.05 * S * 2, 6, 5), kind === 'raccoon' ? MAT.raccoonDark : MAT.mouse);
    snout.position.set(0, headM.position.y - 0.02, headM.position.z + 0.09 * S * 2);
    g.add(snout);
    [-0.06, 0.06].forEach((x) => {
      const ear = new THREE.Mesh(new THREE.SphereGeometry(0.04 * S * 2, 6, 5), fur);
      ear.position.set(x * S * 2, headM.position.y + 0.09 * S * 2, headM.position.z - 0.02);
      g.add(ear);
    });
    const eyeM = new THREE.MeshStandardMaterial({ color: 0x120c0a, emissive: 0xff5522, emissiveIntensity: kind === 'raccoon' || kind === 'bigsquirrel' ? 1.6 : 0.7 });
    [-0.05, 0.05].forEach((x) => {
      const e = new THREE.Mesh(new THREE.SphereGeometry(0.018 * S * 2, 5, 4), eyeM);
      e.position.set(x * S * 2, headM.position.y + 0.02, headM.position.z + 0.09 * S * 2);
      g.add(e);
    });
    if (kind === 'raccoon') {
      const mask = new THREE.Mesh(boxGeo(0.19 * S * 2, 0.05 * S * 2, 0.06 * S * 2), MAT.raccoonDark);
      mask.position.set(0, headM.position.y + 0.03, headM.position.z + 0.07 * S * 2);
      g.add(mask);
    }
    // tail
    const tail = new THREE.Group();
    tail.position.set(0, bodyM.position.y + 0.02, -0.2 * S * 2);
    const segs = kind === 'mouse' ? 3 : 4;
    for (let i = 0; i < segs; i++) {
      const t = new THREE.Mesh(new THREE.SphereGeometry((0.09 - i * 0.012) * S * 2, 7, 6), kind === 'raccoon' && i % 2 ? MAT.raccoonDark : fur);
      t.position.set(0, i * 0.06 * S * 2 + (kind === 'mouse' ? 0 : 0.02), -i * 0.06 * S * 2);
      t.castShadow = true;
      tail.add(t);
    }
    tail.rotation.x = -0.9;
    g.add(tail);
    parts.tail = tail;
    // legs
    parts.legs = [];
    for (let i = 0; i < 4; i++) {
      const side = i % 2 ? 1 : -1;
      const front = i < 2 ? 1 : -1;
      const l = new THREE.Mesh(boxGeo(0.05 * S * 2, 0.12 * S * 2, 0.05 * S * 2), fur);
      l.position.set(side * 0.08 * S * 2, 0.07 * S * 2, front * 0.09 * S * 2);
      g.add(l);
      parts.legs.push(l);
    }
  }
  return { group: g, parts: parts };
}

function spawnCritter(sec, kind, x, z) {
  const def = CRITTER_DEFS[kind] || CRITTER_DEFS.squirrel;
  const built = buildCritterMesh(kind);
  built.group.position.set(x, def.fly ? 1.1 : 0, z);
  world.add(built.group);
  const c = {
    kind: kind, def: def,
    mesh: built.group, parts: built.parts,
    pos: new V3(x, def.fly ? 1.15 : 0, z),
    home: new V3(x, 0, z),
    vel: new V3(),
    hp: def.hp, maxHp: def.hp,
    state: 'idle', t: rand(0, 2), cd: rand(0.4, 2.2),
    flash: 0, dead: false, ph: rand(0, TAU),
    wander: new V3(x, 0, z), wanderT: 0,
    lunge: 0, sec: sec.index
  };
  built.group.userData.critter = c;
  sec.critters.push(c);
  return c;
}

function critterDeath(c) {
  c.dead = true;
  const p = c.pos;
  emit(p.x, p.y + 0.3, p.z, 22, { color: [0.55, 0.45, 0.36], size: 0.13, speed: 2.6, life: 0.9, spread: 0.4 });
  emit(p.x, p.y + 0.3, p.z, 14, { color: [0.75, 0.7, 0.62], size: 0.18, speed: 1.4, life: 1.3, spread: 0.5, grav: -0.3 });
  if (c.mesh.parent) c.mesh.parent.remove(c.mesh);
  player.critters++;
  sfx('pop');
  hudDirty = true;
}
