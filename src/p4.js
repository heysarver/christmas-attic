/* =========================================================================
   Part 4: navigation, AI, input, audio, HUD, main loop
   ========================================================================= */

/* ---------------------------- nav grid ---------------------------- */
const CELL = 0.5;
const navFree = new Set();
let navNeedsRebuild = true;
function nkey(cx, cz) { return cx + ',' + cz; }
function markSectionNav() { navNeedsRebuild = true; }
function clearSectionNav() { navNeedsRebuild = true; }

function walkRects(s) {
  return [
    { x0: -ROOM_X + 0.42, x1: ROOM_X - 0.42, z0: secFloorZ(s.index) + 0.1, z1: secTopZ(s.index) - 0.1 },
    { x0: -COR_X + 0.42, x1: COR_X - 0.42, z0: secFloorZ(s.index) - COR_L - 0.35, z1: secFloorZ(s.index) + 0.1 }
  ];
}
function rebuildNav() {
  navFree.clear();
  const PR = 0.30;
  for (const s of sections.values()) {
    const rects = walkRects(s);
    const minX = Math.min(rects[0].x0, rects[1].x0), maxX = Math.max(rects[0].x1, rects[1].x1);
    const minZ = Math.min(rects[0].z0, rects[1].z0), maxZ = Math.max(rects[0].z1, rects[1].z1);
    const c0x = Math.floor(minX / CELL) - 1, c1x = Math.ceil(maxX / CELL) + 1;
    const c0z = Math.floor(minZ / CELL) - 1, c1z = Math.ceil(maxZ / CELL) + 1;
    for (let cx = c0x; cx <= c1x; cx++) {
      for (let cz = c0z; cz <= c1z; cz++) {
        const x = cx * CELL + CELL * 0.5, z = cz * CELL + CELL * 0.5;
        let inside = false;
        for (const r of rects) {
          if (x > r.x0 && x < r.x1 && z > r.z0 && z < r.z1) { inside = true; break; }
        }
        if (!inside) continue;
        let blocked = false;
        for (const c of allColliders) {
          if (c.disabled) continue;
          if (x > c.x0 - PR && x < c.x1 + PR && z > c.z0 - PR && z < c.z1 + PR) { blocked = true; break; }
        }
        if (!blocked) navFree.add(nkey(cx, cz));
      }
    }
  }
  navNeedsRebuild = false;
}
function cellFree(cx, cz) { return navFree.has(nkey(cx, cz)); }
function worldFree(x, z) { return cellFree(Math.floor(x / CELL), Math.floor(z / CELL)); }
function nearestFreeCell(cx, cz, maxR) {
  if (cellFree(cx, cz)) return [cx, cz];
  for (let r = 1; r <= (maxR || 6); r++) {
    for (let dx = -r; dx <= r; dx++) {
      for (let dz = -r; dz <= r; dz++) {
        if (Math.abs(dx) !== r && Math.abs(dz) !== r) continue;
        if (cellFree(cx + dx, cz + dz)) return [cx + dx, cz + dz];
      }
    }
  }
  return null;
}
function lineOfSight(x0, z0, x1, z1) {
  const dx = x1 - x0, dz = z1 - z0;
  const d = Math.hypot(dx, dz);
  const n = Math.max(2, Math.ceil(d / 0.28));
  for (let i = 1; i < n; i++) {
    const t = i / n;
    if (!worldFree(x0 + dx * t, z0 + dz * t)) return false;
  }
  return true;
}
function findPath(sx, sz, tx, tz) {
  let c0 = [Math.floor(sx / CELL), Math.floor(sz / CELL)];
  let c1 = [Math.floor(tx / CELL), Math.floor(tz / CELL)];
  if (!cellFree(c0[0], c0[1])) { const n = nearestFreeCell(c0[0], c0[1], 5); if (!n) return null; c0 = n; }
  if (!cellFree(c1[0], c1[1])) { const n = nearestFreeCell(c1[0], c1[1], 7); if (!n) return null; c1 = n; }
  if (c0[0] === c1[0] && c0[1] === c1[1]) return [{ x: c1[0] * CELL + 0.25, z: c1[1] * CELL + 0.25 }];

  const open = [];
  const gScore = new Map();
  const came = new Map();
  const startK = nkey(c0[0], c0[1]);
  const goalK = nkey(c1[0], c1[1]);
  gScore.set(startK, 0);
  open.push({ cx: c0[0], cz: c0[1], f: 0 });
  const H = (ax, az) => Math.hypot(ax - c1[0], az - c1[1]);
  let guard = 0;
  while (open.length && guard++ < 12000) {
    let bi = 0;
    for (let i = 1; i < open.length; i++) if (open[i].f < open[bi].f) bi = i;
    const cur = open.splice(bi, 1)[0];
    const curK = nkey(cur.cx, cur.cz);
    if (curK === goalK) {
      const out = [];
      let k = curK, cx = cur.cx, cz = cur.cz;
      while (k !== startK) {
        out.push({ x: cx * CELL + 0.25, z: cz * CELL + 0.25 });
        const p = came.get(k);
        if (!p) break;
        cx = p[0]; cz = p[1]; k = nkey(cx, cz);
      }
      out.reverse();
      // smooth
      const sm = [];
      let i0 = -1, px = sx, pz = sz;
      for (let i = 0; i < out.length; i++) {
        if (lineOfSight(px, pz, out[i].x, out[i].z)) { i0 = i; }
        else { if (i0 >= 0) { sm.push(out[i0]); px = out[i0].x; pz = out[i0].z; } i0 = i; }
      }
      if (i0 >= 0) sm.push(out[i0]);
      return sm.length ? sm : out;
    }
    const cg = gScore.get(curK) || 0;
    for (let dx = -1; dx <= 1; dx++) {
      for (let dz = -1; dz <= 1; dz++) {
        if (!dx && !dz) continue;
        const nx = cur.cx + dx, nz = cur.cz + dz;
        if (!cellFree(nx, nz)) continue;
        if (dx && dz && (!cellFree(cur.cx + dx, cur.cz) || !cellFree(cur.cx, cur.cz + dz))) continue;
        const nk = nkey(nx, nz);
        const cost = cg + (dx && dz ? 1.414 : 1);
        if (gScore.has(nk) && gScore.get(nk) <= cost) continue;
        gScore.set(nk, cost);
        came.set(nk, [cur.cx, cur.cz]);
        open.push({ cx: nx, cz: nz, f: cost + H(nx, nz) * 1.1 });
      }
    }
  }
  return null;
}

/* ---------------------------- audio ---------------------------- */
let AC = null, masterGain = null, noiseBuf = null, droneGain = null, carolTimer = 0;
let audioReady = false;
function makeNoise() {
  const len = AC.sampleRate * 1.2;
  noiseBuf = AC.createBuffer(1, len, AC.sampleRate);
  const d = noiseBuf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
}
function initAudio() {
  if (AC) { if (AC.state === 'suspended') AC.resume(); return; }
  try {
    AC = new (window.AudioContext || window.webkitAudioContext)();
  } catch (e) { return; }
  masterGain = AC.createGain();
  masterGain.gain.value = 0.5;
  masterGain.connect(AC.destination);
  makeNoise();
  startDrone();
  audioReady = true;
  const el = document.getElementById('sound');
  if (el) el.style.display = 'none';
}
function noiseSrc() {
  const s = AC.createBufferSource();
  s.buffer = noiseBuf;
  s.loop = true;
  return s;
}
function startDrone() {
  const g = AC.createGain();
  g.gain.value = 0.0;
  g.connect(masterGain);
  droneGain = g;
  const lp = AC.createBiquadFilter();
  lp.type = 'lowpass'; lp.frequency.value = 190; lp.Q.value = 0.6;
  lp.connect(g);
  [55, 82.4, 41.2].forEach((f, i) => {
    const o = AC.createOscillator();
    o.type = i === 2 ? 'sine' : 'triangle';
    o.frequency.value = f;
    const og = AC.createGain();
    og.gain.value = i === 2 ? 0.5 : 0.28;
    o.connect(og); og.connect(lp); o.start();
    const lfo = AC.createOscillator();
    lfo.frequency.value = 0.05 + i * 0.031;
    const lg = AC.createGain(); lg.gain.value = 0.12;
    lfo.connect(lg); lg.connect(og.gain); lfo.start();
  });
  const wind = noiseSrc();
  const bp = AC.createBiquadFilter();
  bp.type = 'bandpass'; bp.frequency.value = 420; bp.Q.value = 0.5;
  const wg = AC.createGain(); wg.gain.value = 0.05;
  wind.connect(bp); bp.connect(wg); wg.connect(g); wind.start();
  g.gain.linearRampToValueAtTime(0.5, AC.currentTime + 6);
}
function playTone(freq, dur, type, vol, slideTo, delay) {
  if (!AC) return;
  const t0 = AC.currentTime + (delay || 0);
  const o = AC.createOscillator();
  o.type = type || 'sine';
  o.frequency.setValueAtTime(freq, t0);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t0 + dur);
  const g = AC.createGain();
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(vol || 0.2, t0 + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g); g.connect(masterGain);
  o.start(t0); o.stop(t0 + dur + 0.05);
}
function playNoise(dur, freq, q, vol, type, delay) {
  if (!AC) return;
  const t0 = AC.currentTime + (delay || 0);
  const s = noiseSrc();
  const f = AC.createBiquadFilter();
  f.type = type || 'bandpass';
  f.frequency.value = freq;
  f.Q.value = q || 1;
  const g = AC.createGain();
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(vol || 0.2, t0 + 0.008);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  s.connect(f); f.connect(g); g.connect(masterGain);
  s.start(t0); s.stop(t0 + dur + 0.05);
}
function sfx(name, a) {
  if (!AC || !audioReady) return;
  switch (name) {
    case 'step':
      playNoise(0.11, 260 + Math.random() * 180, 1.6, 0.11);
      if (Math.random() < 0.35) playTone(120 + Math.random() * 90, 0.18, 'triangle', 0.05, 70);
      break;
    case 'click':
      playNoise(0.05, 2400, 3, 0.16, 'bandpass');
      playTone(1500, 0.05, 'square', 0.05, 900);
      break;
    case 'hum':
      playTone(120, 0.5, 'sawtooth', 0.035, 118);
      break;
    case 'swing':
      playNoise(0.2, 900, 0.8, 0.13, 'bandpass');
      break;
    case 'hit':
      playTone(150, 0.18, 'square', 0.16, 60);
      playNoise(0.12, 500, 1.2, 0.16);
      break;
    case 'squeal':
      playTone(700 + Math.random() * 400, 0.22, 'sawtooth', 0.08, 1500);
      break;
    case 'skitter':
      for (let i = 0; i < 5; i++) playNoise(0.03, 3200, 4, 0.05, 'bandpass', i * 0.045);
      break;
    case 'pickup':
      playTone(880, 0.09, 'triangle', 0.13);
      playTone(1320, 0.12, 'triangle', 0.10, null, 0.07);
      break;
    case 'chime':
      playTone(1046, 0.5, 'sine', 0.10);
      playTone(1568, 0.6, 'sine', 0.06, null, 0.05);
      break;
    case 'unlock':
      playNoise(0.06, 1800, 5, 0.14);
      playTone(300, 0.16, 'square', 0.08, 180, 0.05);
      playNoise(0.2, 700, 2, 0.1, 'bandpass', 0.12);
      break;
    case 'thud':
      playTone(90, 0.4, 'sine', 0.22, 45);
      playNoise(0.3, 260, 1, 0.12, 'lowpass');
      break;
    case 'crash':
      playNoise(0.6, 900, 0.7, 0.2, 'lowpass');
      playTone(70, 0.6, 'sine', 0.18, 40);
      break;
    case 'pop':
      playNoise(0.12, 700, 1.4, 0.14);
      playTone(420, 0.1, 'triangle', 0.06, 180);
      break;
    case 'hurt':
      playTone(320, 0.24, 'sawtooth', 0.13, 120);
      break;
    case 'eggnog':
      playTone(520, 0.14, 'sine', 0.1, 780);
      playTone(780, 0.2, 'sine', 0.07, 1040, 0.1);
      break;
    case 'door':
      playNoise(0.8, 220, 0.7, 0.16, 'lowpass');
      playTone(60, 0.9, 'sine', 0.14, 38);
      break;
  }
}
const CAROL = [0, 0, 0, 0, 3, 5, 3, 2, 0, 0, 0, 0, -2, 0, 2, 3];
function updateAudio(dt) {
  if (!AC) return;
  carolTimer -= dt;
  if (carolTimer <= 0) {
    carolTimer = rand(5, 12);
    const base = 293.66;
    let t = 0;
    const len = 4 + Math.floor(Math.random() * 5);
    const start = Math.floor(Math.random() * (CAROL.length - len));
    for (let i = 0; i < len; i++) {
      const semi = CAROL[start + i];
      const f = base * Math.pow(2, semi / 12);
      const o = AC.createOscillator();
      o.type = 'sine';
      o.frequency.value = f;
      const g = AC.createGain();
      const t0 = AC.currentTime + t;
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(0.035, t0 + 0.25);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + 1.6);
      o.connect(g);
      const dl = AC.createDelay(0.5);
      dl.delayTime.value = 0.28;
      const fb = AC.createGain(); fb.gain.value = 0.32;
      g.connect(dl); dl.connect(fb); fb.connect(dl);
      g.connect(masterGain); dl.connect(masterGain);
      o.start(t0); o.stop(t0 + 1.8);
      t += 0.62;
    }
  }
}

/* ---------------------------- HUD ---------------------------- */
let hudDirty = true;
const elHearts = document.getElementById('hearts');
const elStats = document.getElementById('stats');
function updateHUD() {
  if (!hudDirty) return;
  hudDirty = false;
  const hp = Math.max(0, Math.ceil(player.hp));
  let h = '';
  for (let i = 0; i < player.maxHp; i++) h += '<span class="hrt ' + (i < hp ? 'on' : 'off') + '"></span>';
  elHearts.innerHTML = h;
  elStats.innerHTML =
    '<span class="tag">GIFTS</span> ' + String(player.gifts).padStart(2, '0') +
    ' <span class="sep">|</span> <span class="tag">SECTION</span> ' + String(curSection + 1).padStart(2, '0') +
    ' <span class="sep">|</span> <span class="tag">CRITTERS</span> ' + String(player.critters).padStart(2, '0') +
    ' <span class="sep">|</span> <span class="tag">REELS</span> ' + String(player.reels).padStart(2, '0') +
    (player.keys > 0 ? ' <span class="sep">|</span> <span class="tag">KEY</span> <span class="key">&#9670;</span>' : '');
}

/* ---------------------------- input ---------------------------- */
const keys = Object.create(null);
let lastManualInput = -999;
let manual = false;
window.addEventListener('keydown', (e) => {
  if (e.repeat) return;
  keys[e.code] = true;
  if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space', 'KeyW', 'KeyA', 'KeyS', 'KeyD'].indexOf(e.code) >= 0) {
    lastManualInput = performance.now();
    manual = true;
    if (e.code === 'Space') { e.preventDefault(); tryAttack(); }
    if (e.code.indexOf('Arrow') === 0) e.preventDefault();
  }
});
window.addEventListener('keyup', (e) => { keys[e.code] = false; });
window.addEventListener('blur', () => { for (const k in keys) keys[k] = false; });
canvas.addEventListener('pointerdown', () => { initAudio(); });

const gp = { ax: 0, ay: 0, a: false };
function pollGamepad() {
  if (!navigator.getGamepads) return;
  const pads = navigator.getGamepads();
  let any = false;
  for (let i = 0; i < pads.length; i++) {
    const p = pads[i];
    if (!p) continue;
    const ax = p.axes[0] || 0, ay = p.axes[1] || 0;
    if (Math.abs(ax) > 0.22 || Math.abs(ay) > 0.22) { gp.ax = ax; gp.ay = ay; any = true; }
    else { gp.ax = 0; gp.ay = 0; }
    const btn = p.buttons[0] && p.buttons[0].pressed;
    if (btn && !gp.a) tryAttack();
    gp.a = btn;
    if (any || btn) { lastManualInput = performance.now(); manual = true; }
  }
}

/* ---------------------------- player actions ---------------------------- */
const swingTrail = new THREE.Mesh(
  new THREE.TorusGeometry(0.95, 0.05, 4, 12, 2.0),
  new THREE.MeshBasicMaterial({ color: 0xffd9a0, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false })
);
swingTrail.visible = false;
scene.add(swingTrail);

function tryAttack() {
  if (player.attackCd > 0 || player.state === 'fall') return;
  player.attackCd = 0.52;
  player.attackT = 0.0001;
  player.state = 'attack';
  sfx('swing');
}

const tmpFwd = new V3();
function facingVec() { return tmpFwd.set(Math.sin(player.yaw), 0, Math.cos(player.yaw)); }

function applyAttackHit() {
  const f = facingVec().clone();
  let hitAny = false;
  for (const s of sections.values()) {
    for (const c of s.critters) {
      if (c.dead) continue;
      const dx = c.pos.x - player.pos.x, dz = c.pos.z - player.pos.z;
      const d = Math.hypot(dx, dz);
      if (d > 1.85) continue;
      const dot = (dx / (d || 1)) * f.x + (dz / (d || 1)) * f.z;
      if (dot < 0.28) continue;
      c.hp -= 1;
      c.flash = 0.22;
      c.state = 'hurt';
      c.t = 0.32;
      c.vel.set(dx / (d || 1) * 4.2, 0, dz / (d || 1) * 4.2);
      hitAny = true;
      emit(c.pos.x, c.pos.y + 0.3, c.pos.z, 8, { color: [0.85, 0.7, 0.5], size: 0.1, speed: 2.2, life: 0.5, spread: 0.2 });
      sfx('hit');
      camShake.set(rand(-0.06, 0.06), rand(-0.03, 0.03), rand(-0.06, 0.06));
      if (c.hp <= 0) critterDeath(c);
      else sfx('squeal');
    }
  }
  if (hitAny) hudDirty = true;
}

function damagePlayer(amount, cause) {
  if (player.invuln > 0 || player.state === 'fall') return;
  player.hp -= amount;
  player.invuln = 0.85;
  player.hitT = 0.45;
  hudDirty = true;
  sfx('hurt');
  camShake.set(rand(-0.16, 0.16), rand(-0.1, 0.1), rand(-0.16, 0.16));
  emit(player.pos.x, 1.1, player.pos.z, 8, { color: [0.9, 0.5, 0.4], size: 0.1, speed: 2, life: 0.5 });
  if (player.hp <= 0) beginCollapse();
}

let collapseT = 0;
function beginCollapse() {
  player.state = 'fall';
  player.fall = 0;
  collapseT = 2.4;
  player.hp = 0;
  hudDirty = true;
  sfx('thud');
  camShake.set(0.2, 0.1, 0.2);
}

/* ---------------------------- hazards ---------------------------- */
function triggerHazard(h) {
  if (h.cd > 0 || player.invuln > 0 || player.state === 'fall') return;
  h.anim = 0.0001;
  h.hitDone = false;
  const sx = h.x, sz = h.z;

  if (h.type === 'board') {
    h.cd = 6.0;
    sfx('step');
    emit(sx, 0.12, sz, 6, { color: [0.62, 0.52, 0.38], size: 0.08, speed: 1.4, life: 0.5, grav: -2 });
  } else if (h.type === 'drywall') {
    h.cd = 9999;
    h.used = true;
    h.patch.visible = false;
    h.hole.visible = true;
    for (let i = 0; i < h.frags.length; i++) {
      const f = h.frags[i];
      f.visible = true;
      f.position.set((Math.random() - 0.5) * 0.8, 0.05, (Math.random() - 0.5) * 0.8);
      f.userData.vx = (Math.random() - 0.5) * 1.7;
      f.userData.vz = (Math.random() - 0.5) * 1.7;
      f.userData.vy = 0.5 + Math.random() * 0.9;
      f.userData.rx = (Math.random() - 0.5) * 8;
      f.userData.rz = (Math.random() - 0.5) * 8;
    }
    sfx('crash');
    emit(sx, 0.15, sz, 34, { color: [0.82, 0.78, 0.68], size: 0.17, speed: 3.2, life: 1.3, spread: 0.7, grav: -2.4 });
    player.state = 'fall';
    player.fall = 0;
    player.fallThud = false;
    player.fallPlaced = false;
    player.hp -= 1;
    hudDirty = true;
    sfx('hurt');
    camShake.set(0.34, 0.24, 0.34);
  } else if (h.type === 'vent') {
    h.cd = 9.0;
    sfx('thud');
    emit(h.x, 1.6, h.z, 14, { color: [0.7, 0.75, 0.85], size: 0.1, speed: 2, life: 0.7 });
    damagePlayer(1, 'vent');
    player.stumble = 0.8;
    player.hitT = 0.6;
  } else if (h.type === 'gap') {
    h.cd = 6.5;
    sfx('thud');
    emit(sx, 0.1, sz, 14, { color: [0.6, 0.5, 0.35], size: 0.1, speed: 1.8, life: 0.6, grav: -2.5 });
    damagePlayer(0.5, 'gap');
    player.gapT = player.gapMax = 0.85;
    camShake.set(0.2, 0.1, 0.2);
  } else if (h.type === 'trip') {
    h.cd = 6.5;
    const ang = Math.atan2(h.x - player.pos.x, h.z - player.pos.z) + rand(-0.5, 0.5);
    h.vx = Math.sin(ang) * 3.6; h.vz = Math.cos(ang) * 3.6;
    sfx('pop');
    emit(sx, 0.2, sz, 8, { color: [0.8, 0.3, 0.3], size: 0.07, speed: 1.6, life: 0.5 });
    damagePlayer(0.5, 'trip');
    player.stumble = 0.8;
    player.hitT = 0.5;
  }
}
function updateHazards(dt) {
  for (const s of sections.values()) {
    for (const h of s.hazards) {
      if (h.cd > 0) h.cd -= dt;
      if (h.flashT > 0) {
        h.flashT -= dt;
        const fk = Math.max(0, h.flashT / 0.22);
        h.flash.material.opacity = fk * 0.95;
        h.flash.scale.setScalar(0.75 + (1 - fk) * 0.75);
        if (h.flashT <= 0) h.flash.visible = false;
      }
      if (h.anim > 0) {
        h.anim += dt;
        const t = h.anim;
        if (h.type === 'board') {
          const H = h.hinge;
          let ang;
          if (t < 0.11) ang = -0.98 * Math.pow(t / 0.11, 0.6);
          else if (t < 0.24) ang = -0.98 + Math.sin((t - 0.11) * 62) * 0.05;
          else if (t < 0.86) { const k = (t - 0.24) / 0.62; ang = lerp(-0.98, -0.05, k * k * (3 - 2 * k)); }
          else { ang = -0.05; h.anim = 0; }
          H.rotation.x = ang;
          if (!h.hitDone && ang < -0.66) {
            h.hitDone = true;
            sfx('thud');
            damagePlayer(1, 'board');
            player.stumble = 1.05;
            player.hitT = 0.8;
            const hx = h.group.position.x, hz = h.group.position.z + 1.1;
            h.flash.position.set((player.pos.x + hx) * 0.5, 1.05, (player.pos.z + hz) * 0.5);
            h.flash.visible = true; h.flashT = 0.16;
            h.flash.scale.setScalar(0.75); h.flash.material.opacity = 0.95;
            const kdx = player.pos.x - hx, kdz = player.pos.z - hz, kdd = Math.hypot(kdx, kdz) || 1;
            player.kx = kdx / kdd; player.kz = kdz / kdd; player.knockT = player.knockDur;
            emit(player.pos.x, 1.02, player.pos.z, 24, { color: [1.0, 0.94, 0.82], size: 0.13, speed: 3.2, life: 0.45 });
            emit(player.pos.x, 0.95, player.pos.z, 14, { color: [0.58, 0.44, 0.27], size: 0.13, speed: 2.4, life: 0.75, grav: -3.4 });
            camShake.set(0.28, 0.2, 0.28);
          }
        } else if (h.type === 'vent') {
          const k = t < 0.2 ? t / 0.2 : Math.max(0, 1 - (t - 0.2) / 0.62);
          h.top.rotation.x = -k * 1.15;
          h.top.position.x = -k * 0.2;
          if (t > 0.86) { h.anim = 0; h.top.rotation.x = 0; h.top.position.x = 0; }
        } else if (h.type === 'drywall') {
          for (let i = 0; i < h.frags.length; i++) {
            const f = h.frags[i];
            if (!f.visible) continue;
            const u = f.userData;
            u.vy -= 9.5 * dt;
            f.position.x += u.vx * dt;
            f.position.y += u.vy * dt;
            f.position.z += u.vz * dt;
            f.rotation.x += u.rx * dt;
            f.rotation.z += u.rz * dt;
            if (f.position.y < -2.8) f.visible = false;
          }
          if (t > 1.9) h.anim = 0;
        } else if (h.type === 'trip') {
          const sp = Math.hypot(h.vx, h.vz);
          if (sp > 0.08) {
            let nx = h.bauble.position.x + h.vx * dt, nz = h.bauble.position.z + h.vz * dt;
            nx = clamp(nx, -3.2, 3.2); nz = clamp(nz, -3.2, 3.2);
            h.bauble.position.x = nx; h.bauble.position.z = nz;
            h.bauble.rotation.x += sp * dt * 4.5;
            h.bauble.rotation.z -= h.vx * dt * 4.5;
            const fr = Math.exp(-2.4 * dt);
            h.vx *= fr; h.vz *= fr;
          } else { h.vx = 0; h.vz = 0; }
          if (t > 1.1) h.anim = 0;
        }
      }
      if (player.state !== 'fall' && h.cd <= 0) {
        const d = Math.hypot(player.pos.x - h.x, player.pos.z - h.z);
        if (d < h.r) triggerHazard(h);
      }
    }
  }
}

/* ---------------------------- items ---------------------------- */
function updateItems(dt, t) {
  for (const s of sections.values()) {
    for (const it of s.items) {
      if (!it.alive) continue;
      it.ph += dt;
      it.group.position.y = Math.sin(it.ph * 1.6) * 0.045;
      it.group.rotation.y += dt * 0.7;
      it.halo.material.opacity = 0.35 + Math.sin(it.ph * 2.2) * 0.12;
      const d = Math.hypot(player.pos.x - it.x, player.pos.z - it.z);
      if (d < 0.85) {
        it.alive = false;
        world.remove(it.group);
        if (it.type === 'gift') { player.gifts++; sfx('chime'); }
        else if (it.type === 'reel') { player.reels++; sfx('pickup'); }
        else if (it.type === 'cloth') { player.cloth++; sfx('pickup'); }
        else if (it.type === 'eggnog') { player.eggnog++; sfx('pickup'); }
        else if (it.type === 'key') { player.keys++; sfx('unlock'); }
        emit(it.x, 0.5, it.z, 10, { color: [1, 0.9, 0.6], size: 0.08, speed: 1.6, life: 0.6, grav: -0.4 });
        hudDirty = true;
      }
    }
  }
}

/* ---------------------------- critters update ---------------------------- */
function updateCritters(dt, t) {
  for (const s of sections.values()) {
    // respawn to keep the attic lively
    s.spawnT -= dt;
    const alive = s.critters.filter((c) => !c.dead).length;
    if (s.spawnT <= 0) {
      s.spawnT = rand(9, 16);
      const near = Math.abs(player.pos.z - secTopZ(s.index)) < 30;
      if (near && alive < (s.bossKind ? 4 : 3) && s.spawnPoints) {
        const p = pick(s.spawnPoints);
        if (Math.hypot(p[0] - player.pos.x, p[1] - player.pos.z) > 3.5) {
          const kinds = s.bossKind && Math.random() < 0.12 ? [s.bossKind] : ['squirrel', 'bat', 'mouse', 'spider'];
          spawnCritter(s, pick(kinds), p[0], p[1]);
        }
      }
    }
    for (const c of s.critters) {
      if (c.dead) continue;
      c.t += dt;
      if (c.flash > 0) c.flash -= dt;
      const dx = player.pos.x - c.pos.x, dz = player.pos.z - c.pos.z;
      const d = Math.hypot(dx, dz);
      const far = Math.abs(player.pos.z - secTopZ(s.index)) > 34;
      if (far) { c.state = 'idle'; }

      if (c.state === 'hurt') {
        c.pos.x += c.vel.x * dt; c.pos.z += c.vel.z * dt;
        c.vel.multiplyScalar(1 - Math.min(1, 6 * dt));
        if (c.t > 0.34) { c.state = 'chase'; c.t = 0; }
      } else if (c.state === 'attack') {
        c.lunge += dt;
        if (c.lunge < 0.22) {
          c.pos.x += c.vel.x * dt; c.pos.z += c.vel.z * dt;
        }
        if (c.t > 0.42) { c.state = 'chase'; c.t = 0; c.cd = rand(0.9, 1.7); }
      } else {
        if (d < 9.5) {
          c.state = 'chase';
          const sp = c.def.speed;
          if (d > (c.def.boss ? 1.15 : 0.92)) {
            c.pos.x += (dx / d) * sp * dt;
            c.pos.z += (dz / d) * sp * dt;
          } else if (c.cd <= 0) {
            c.state = 'attack'; c.t = 0; c.lunge = 0;
            c.vel.set((dx / (d || 1)) * 3.4, 0, (dz / (d || 1)) * 3.4);
            sfx('squeal');
            damagePlayer(c.def.dmg, 'critter');
            c.cd = rand(1.1, 2.0);
          }
        } else {
          c.state = 'idle';
          if (c.t > c.wanderT) {
            c.wanderT = rand(1.4, 3.4);
            c.t = 0;
            const a = rand(0, TAU), r = rand(0.4, 1.8);
            c.wander.set(c.home.x + Math.cos(a) * r, 0, c.home.z + Math.sin(a) * r);
          }
          const wx = c.wander.x - c.pos.x, wz = c.wander.z - c.pos.z;
          const wd = Math.hypot(wx, wz);
          if (wd > 0.2) { c.pos.x += (wx / wd) * c.def.speed * 0.35 * dt; c.pos.z += (wz / wd) * c.def.speed * 0.35 * dt; }
        }
      }
      if (c.cd > 0) c.cd -= dt;

      // keep inside the floor
      resolveColliderPush(c.pos, c.def.r);
      // face movement / player
      const fx = d > 0.01 ? dx / d : 0, fz = d > 0.01 ? dz / d : 1;
      c.mesh.rotation.y = Math.atan2(fx, fz);
      // vertical + anim
      if (c.def.fly) {
        c.pos.y = 1.05 + Math.sin(t * 3.1 + c.ph) * 0.22;
      } else {
        c.pos.y = 0;
      }
      c.mesh.position.copy(c.pos);
      const p = c.parts;
      const run = c.state === 'chase' || c.state === 'attack';
      if (p.wings) {
        const flap = Math.sin(t * 18 + c.ph) * 0.9;
        p.wings[0].rotation.z = flap;
        p.wings[1].rotation.z = -flap;
      }
      if (p.legs && p.legs.length === 4) {
        const sp = run ? 12 : 5;
        for (let i = 0; i < 4; i++) {
          p.legs[i].rotation.x = Math.sin(t * sp + i * Math.PI * 0.5 + c.ph) * (run ? 0.7 : 0.25);
        }
      }
      if (p.legs && p.legs.length === 8) {
        for (let i = 0; i < 8; i++) p.legs[i].rotation.x = Math.sin(t * 9 + i) * 0.2;
      }
      if (p.tail) p.tail.rotation.x = -0.9 + Math.sin(t * 6 + c.ph) * 0.22;
      if (p.body) p.body.position.y = (c.def.size * 2 * 0.17 * 0.9 + 0.04) + (run ? Math.abs(Math.sin(t * 9)) * 0.04 : 0);
      if (c.flash > 0) {
        c.mesh.scale.setScalar(1 + c.flash * 0.9);
      } else {
        c.mesh.scale.setScalar(1);
      }
    }
    // prune dead
    s.critters = s.critters.filter((c) => !c.dead);
  }
}

/* ---------------------------- collisions ---------------------------- */
function resolveColliderPush(pos, r) {
  for (let i = 0; i < allColliders.length; i++) {
    const c = allColliders[i];
    if (c.disabled) continue;
    const cx = clamp(pos.x, c.x0, c.x1);
    const cz = clamp(pos.z, c.z0, c.z1);
    let dx = pos.x - cx, dz = pos.z - cz;
    let d2 = dx * dx + dz * dz;
    if (d2 > r * r) continue;
    if (d2 < 1e-6) {
      // inside: push out along smallest axis
      const toL = pos.x - c.x0, toR = c.x1 - pos.x, toB = pos.z - c.z0, toT = c.z1 - pos.z;
      const m = Math.min(toL, toR, toB, toT);
      if (m === toL) pos.x = c.x0 - r;
      else if (m === toR) pos.x = c.x1 + r;
      else if (m === toB) pos.z = c.z0 - r;
      else pos.z = c.z1 + r;
    } else {
      const d = Math.sqrt(d2);
      pos.x = cx + (dx / d) * r;
      pos.z = cz + (dz / d) * r;
    }
  }
}
function insideFloor(x, z) {
  for (const s of sections.values()) {
    for (const r of walkRects(s)) {
      if (x > r.x0 - 0.05 && x < r.x1 + 0.05 && z > r.z0 - 0.05 && z < r.z1 + 0.05) return true;
    }
  }
  return false;
}

/* ---------------------------- AI ---------------------------- */
const ai = {
  path: [], pi: 0, repath: 0, goal: null, goalKey: '',
  mode: 'wander', stuckT: 0, lastX: 0, lastZ: 0, peekCd: rand(6, 14),
  wanderT: 0, stuckN: 0, detourT: 0, skipCritT: 0, skipCrit: null
};

function sectionOfZ(z) {
  let best = 0;
  for (const s of sections.values()) {
    if (z <= secTopZ(s.index) + 0.5 && z >= secFloorZ(s.index) - COR_L - 0.5) return s.index;
  }
  for (const s of sections.values()) {
    if (z <= secTopZ(s.index) && z >= secFloorZ(s.index) - COR_L) return s.index;
  }
  return Math.max(0, Math.floor((-z) / SEC_P));
}
function nearestCritter() {
  let best = null, bd = 1e9;
  for (const s of sections.values()) {
    for (const c of s.critters) {
      if (c.dead) continue;
      const d = Math.hypot(c.pos.x - player.pos.x, c.pos.z - player.pos.z);
      if (d < bd) { bd = d; best = c; }
    }
  }
  return { c: best, d: bd };
}
function nearestItem(filter) {
  let best = null, bd = 1e9;
  for (const s of sections.values()) {
    for (const it of s.items) {
      if (!it.alive) continue;
      if (filter && !filter(it)) continue;
      let d = Math.hypot(it.x - player.pos.x, it.z - player.pos.z);
      if (it.sec !== curSection) d += 14;
      if (d < bd) { bd = d; best = it; }
    }
  }
  return { it: best, d: bd };
}
function currentSec() { return sections.get(curSection); }

function setGoal(x, z, key) {
  if (ai.goalKey === key && ai.path.length && ai.pi < ai.path.length) return true;
  const p = findPath(player.pos.x, player.pos.z, x, z);
  if (!p || !p.length) { ai.goalKey = ''; ai.path = []; ai.repath = 0.4; return false; }
  // reject goals the nav grid cannot actually reach (e.g. a critter inside a prop)
  const last = p[p.length - 1];
  if (Math.hypot(last.x - x, last.z - z) > 2.4) { ai.goalKey = ''; ai.path = []; ai.repath = 0.3; return false; }
  ai.goalKey = key;
  ai.path = p; ai.pi = 0;
  return true;
}

function aiDecide() {
  const sec = currentSec();
  if (!sec) return;
  const crit = nearestCritter();
  // an active detour keeps walking unless something is in reach
  if (ai.detourT > 0 && !(crit.c && crit.d < 2.0)) return;
  // 1. fight anything close (skip critters the grid cannot reach)
  if (crit.c && crit.d < 7.5 && crit.c !== ai.skipCrit) {
    if (setGoal(crit.c.pos.x, crit.c.pos.z, 'crit' + crit.c.pos.x.toFixed(1) + crit.c.pos.z.toFixed(1))) return;
    ai.skipCrit = crit.c; ai.skipCritT = 5.0;
  }
  // 2. drink eggnog when hurt
  if (player.hp <= player.maxHp - 1 && player.eggnog > 0) {
    player.eggnog--;
    player.hp = Math.min(player.maxHp, player.hp + 1);
    hudDirty = true;
    sfx('eggnog');
    emit(player.pos.x, 1.0, player.pos.z, 8, { color: [1, 0.95, 0.8], size: 0.08, speed: 1.2, life: 0.5 });
  }
  // 3. movie beat: peek out the vent window
  const vent = sec.hazards.find((h) => h.type === 'vent');
  if (vent && !vent.peeked && ai.peekCd <= 0 && player.hp > 2 && Math.random() < 0.5) {
    vent.peeked = true;
    setGoal(vent.x, vent.z, 'vent');
    return;
  }
  // 4. gate
  const gate = sec.gate;
  if (gate && !gate.open) {
    if (player.keys > 0 && setGoal(gate.x, gate.z + 1.0, 'gate')) return;
    const k = nearestItem((it) => it.type === 'key');
    if (k.it && setGoal(k.it.x, k.it.z, 'key')) return;
  }
  // 5. collect stuff
  const it = nearestItem(null);
  if (it.it && setGoal(it.it.x, it.it.z, 'item' + it.it.x.toFixed(1) + it.it.z.toFixed(1))) return;
  // 6. wander deeper
  if (ai.wanderT <= 0 || !ai.path.length) {
    ai.wanderT = rand(3, 6);
    const tz = secFloorZ(sec.index) + rand(1.5, 5.5);
    const tx = rand(-ROOM_X + 2, ROOM_X - 2);
    setGoal(tx, tz, 'wander' + Math.random().toFixed(3));
  }
}

function updateAI(dt) {
  ai.repath -= dt;
  ai.wanderT -= dt;
  ai.peekCd -= dt;
  ai.detourT -= dt;
  ai.skipCritT -= dt;
  if (ai.skipCritT <= 0) ai.skipCrit = null;

  // manual override window
  const sinceInput = (performance.now() - lastManualInput) / 1000;
  manual = sinceInput < 4.0;

  if (player.knockT > 0) {
    player.knockT -= dt;
    const kk = Math.max(0, player.knockT / player.knockDur);
    const st = 3.0 * kk * dt;
    const ox = player.pos.x, oz = player.pos.z;
    player.pos.x += player.kx * st; player.pos.z += player.kz * st;
    resolveColliderPush(player.pos, 0.32);
    if (!insideFloor(player.pos.x, player.pos.z)) { player.pos.x = ox; player.pos.z = oz; }
    player.moveAmt = damp(player.moveAmt, 0.5, 10, dt);
    return;
  }

  if (manual) {
    // keyboard / gamepad steering
    let ix = 0, iz = 0;
    if (keys['KeyA'] || keys['ArrowLeft']) ix -= 1;
    if (keys['KeyD'] || keys['ArrowRight']) ix += 1;
    if (keys['KeyW'] || keys['ArrowUp']) iz -= 1;
    if (keys['KeyS'] || keys['ArrowDown']) iz += 1;
    ix += gp.ax; iz += gp.ay;
    const m = Math.hypot(ix, iz);
    if (m > 0.15) {
      ix /= Math.max(1, m); iz /= Math.max(1, m);
      const sp = player.speed * 1.05;
      const nx = player.pos.x + ix * sp * dt;
      const nz = player.pos.z + iz * sp * dt;
      player.yaw = Math.atan2(ix, iz);
      const oldX = player.pos.x, oldZ = player.pos.z;
      player.pos.x = nx; player.pos.z = nz;
      resolveColliderPush(player.pos, 0.32);
      if (!insideFloor(player.pos.x, player.pos.z)) { player.pos.x = oldX; player.pos.z = oldZ; }
      player.moveAmt = damp(player.moveAmt, 1, 12, dt);
      ai.path = [];
    } else {
      player.moveAmt = damp(player.moveAmt, 0, 10, dt);
    }
    // auto-attack nearby critters even in manual mode
    const crit = nearestCritter();
    if (crit.c && crit.d < 1.7 && player.attackCd <= 0) {
      player.yaw = Math.atan2(crit.c.pos.x - player.pos.x, crit.c.pos.z - player.pos.z);
      tryAttack();
    }
    return;
  }

  if (ai.repath <= 0) { ai.repath = rand(0.45, 0.75); aiDecide(); }

  // always turn toward and strike a critter in reach, whatever the path state is
  const nearCrit = nearestCritter();
  if (nearCrit.c && nearCrit.d < 2.1) {
    const ang = Math.atan2(nearCrit.c.pos.x - player.pos.x, nearCrit.c.pos.z - player.pos.z);
    let dy = ang - player.yaw;
    while (dy > Math.PI) dy -= TAU;
    while (dy < -Math.PI) dy += TAU;
    if (Math.abs(dy) > 0.04) player.yaw += clamp(dy, -9 * dt, 9 * dt);
    if (nearCrit.d < 1.95 && Math.abs(dy) < 1.15 && player.attackCd <= 0) tryAttack();
  }

  // follow path
  if (player.gapT > 0) {
    player.moveAmt = damp(player.moveAmt, 0, 14, dt);
  } else if (ai.path.length && ai.pi < ai.path.length) {
    const wp = ai.path[ai.pi];
    const dx = wp.x - player.pos.x, dz = wp.z - player.pos.z;
    const d = Math.hypot(dx, dz);
    if (d < 0.30) {
      ai.pi++;
    } else {
      const sp = player.speed;
      const targetYaw = Math.atan2(dx, dz);
      let dy = targetYaw - player.yaw;
      while (dy > Math.PI) dy -= TAU;
      while (dy < -Math.PI) dy += TAU;
      player.yaw += clamp(dy, -6 * dt, 6 * dt);
      const oldX = player.pos.x, oldZ = player.pos.z;
      player.pos.x += (dx / d) * sp * dt;
      player.pos.z += (dz / d) * sp * dt;
      resolveColliderPush(player.pos, 0.32);
      if (!insideFloor(player.pos.x, player.pos.z)) { player.pos.x = oldX; player.pos.z = oldZ; }
      player.moveAmt = damp(player.moveAmt, 1, 10, dt);
    }
  } else {
    player.moveAmt = damp(player.moveAmt, 0, 10, dt);
    ai.path = []; ai.pi = 0;
    ai.repath = Math.min(ai.repath, 0.12);
  }

  // attack the nearest critter when in reach
  const crit = nearestCritter();
  if (crit.c && crit.d < 1.9 && player.attackCd <= 0) {
    const ang = Math.atan2(crit.c.pos.x - player.pos.x, crit.c.pos.z - player.pos.z);
    let dy = ang - player.yaw;
    while (dy > Math.PI) dy -= TAU;
    while (dy < -Math.PI) dy += TAU;
    if (Math.abs(dy) < 1.0) tryAttack();
  }

  // stuck detection: retry the goal once, then walk a random free cell before resuming
  if (player.moveAmt > 0.5) {
    const moved = Math.hypot(player.pos.x - ai.lastX, player.pos.z - ai.lastZ);
    ai.stuckT += dt;
    if (ai.stuckT > 0.7) {
      if (moved < 0.14) {
        ai.stuckN++;
        ai.path = []; ai.pi = 0; ai.goalKey = ''; ai.repath = 0; ai.wanderT = 0;
        if (ai.stuckN >= 2) {
          ai.stuckN = 0;
          const sec = currentSec();
          const tx = rand(-ROOM_X + 2, ROOM_X - 2);
          const tz = secFloorZ(sec ? sec.index : 0) + rand(1.5, 5.5);
          const p = findPath(player.pos.x, player.pos.z, tx, tz);
          if (p && p.length) {
            ai.path = p; ai.pi = 0; ai.goalKey = 'detour' + Math.random().toFixed(3);
            ai.detourT = 2.6; ai.repath = 0.3;
          }
        }
      } else { ai.stuckN = 0; }
      ai.stuckT = 0; ai.lastX = player.pos.x; ai.lastZ = player.pos.z;
    }
  } else { ai.stuckT = 0; ai.lastX = player.pos.x; ai.lastZ = player.pos.z; ai.stuckN = 0; }
}

/* ---------------------------- gate / sections ---------------------------- */
function updateGate(dt) {
  for (const s of sections.values()) {
    const g = s.gate;
    if (!g) continue;
    if (!g.open && player.keys > 0) {
      const d = Math.hypot(player.pos.x - g.x, player.pos.z - (g.z + 0.6));
      if (d < 1.7) {
        g.open = true;
        player.keys--;
        hudDirty = true;
        sfx('unlock');
        sfx('door');
        if (s.gateCollider) { s.gateCollider.disabled = true; navNeedsRebuild = true; }
        emit(g.x, 1.0, g.z, 14, { color: [1, 0.9, 0.6], size: 0.09, speed: 1.6, life: 0.7 });
      }
    }
    if (g.open && g.t < 1) {
      g.t = Math.min(1, g.t + dt * 0.9);
      g.group.position.y = g.t * 2.1;
      g.group.rotation.x = g.t * 0.35;
    }
  }
  // section change
  const z = player.pos.z;
  const idx = Math.floor((-z) / SEC_P);
  if (idx !== curSection && idx >= 0) {
    curSection = idx;
    hudDirty = true;
    const s = sections.get(idx);
    if (s && !s.entered) {
      s.entered = true;
      s.spawnT = 2;
      sfx('chime');
    }
  }
}

/* ---------------------------- Clark animation ---------------------------- */
const tmpQ1 = new THREE.Quaternion(), tmpQ2 = new THREE.Quaternion();
const beamDir = new V3(), handPos = new V3(), fwdV = new V3();

function updateClark(dt, t) {
  const r = player.rig;
  if (!r) return;
  const moving = player.moveAmt;
  player.phase += dt * (7.4 * (0.35 + 0.65 * moving));

  // state timers
  if (player.attackCd > 0) player.attackCd -= dt;
  if (player.attackT > 0) {
    player.attackT += dt;
    if (player.attackT > 0.15 && !player.attackHit) { player.attackHit = true; applyAttackHit(); }
    if (player.attackT > 0.46) { player.attackT = 0; player.attackHit = false; player.state = 'walk'; }
  }
  if (player.hitT > 0) player.hitT -= dt;
  if (player.invuln > 0) player.invuln -= dt;
  if (player.stumble > 0) player.stumble -= dt;

  const sw = Math.sin(player.phase), cw = Math.cos(player.phase);
  const bob = Math.abs(Math.sin(player.phase)) * 0.035 * moving;

  r.root.position.set(player.pos.x, player.pos.y, player.pos.z);
  r.root.rotation.y = player.yaw;
  r.blob.position.set(player.pos.x, 0.03, player.pos.z);
  r.blob.visible = player.state !== 'fall';

  // ---- fall / collapse
  if (player.state === 'fall') {
    player.fall += dt;
    const f = player.fall;
    if (f < 0.80) {
      // dropping through the hole, limbs flailing
      const k = f / 0.80;
      r.root.position.y = -Math.pow(k, 1.6) * 3.6;
      r.body.rotation.x = Math.min(1.25, k * 1.7);
      r.body.rotation.z = Math.sin(f * 17) * 0.28 * k;
      r.root.rotation.y = player.yaw + k * 0.55;
      r.armL.shoulder.rotation.x = -2.2 - Math.sin(f * 21) * 0.55;
      r.armR.shoulder.rotation.x = -2.0 + Math.sin(f * 18) * 0.55;
      r.legL.root.rotation.x = -0.4 - Math.sin(f * 19) * 0.7;
      r.legR.root.rotation.x = 0.35 + Math.sin(f * 22) * 0.7;
      camDip = damp(camDip, 1.2 * k, 7, dt);
    } else if (f < 2.25) {
      r.root.position.y = -3.6;
      camDip = damp(camDip, 1.2, 4, dt);
      if (!player.fallThud) {
        player.fallThud = true;
        sfx('crash');
        camShake.set(0.12, 0.14, 0.12);
      }
    } else if (f < 2.85) {
      // climb back up at the section entrance
      if (!player.fallPlaced) {
        player.fallPlaced = true;
        const s2 = sections.get(curSection);
        if (s2) player.pos.set(0, 0, secTopZ(s2.index) - 2.2);
        ai.path = []; ai.pi = 0; ai.repath = 0;
      }
      const k = (f - 2.25) / 0.6;
      const e = k * k * (3 - 2 * k);
      r.root.position.y = lerp(-1.6, 0, e);
      r.body.rotation.x = lerp(0.9, 0, e);
      r.body.rotation.z = 0;
      r.root.rotation.y = player.yaw;
      camDip = damp(camDip, 0.4 * (1 - e), 5, dt);
    } else {
      r.root.position.y = 0;
      r.body.rotation.x = 0; r.body.rotation.z = 0;
      player.fall = 0;
      player.fallPlaced = false; player.fallThud = false;
      player.state = 'walk';
      if (player.hp <= 0) { player.hp = player.maxHp; hudDirty = true; }
      emit(player.pos.x, 0.3, player.pos.z, 10, { color: [0.75, 0.72, 0.65], size: 0.12, speed: 1.6, life: 0.9, grav: -1.5 });
    }
    return;
  }

  // ---- stepping into a missing floorboard
  if (player.gapT > 0) {
    player.gapT -= dt;
    const k = 1 - Math.max(0, player.gapT) / player.gapMax;
    const dip = Math.sin(Math.min(1, k * 1.3) * Math.PI);
    r.root.position.set(player.pos.x, -0.62 * dip, player.pos.z);
    r.root.rotation.y = player.yaw;
    r.body.rotation.x = -0.3 * dip;
    r.legL.root.rotation.x = -0.9 * dip;
    r.legL.knee.rotation.x = 0.5 * dip;
    r.legR.root.rotation.x = 0.2 * dip;
    r.armL.shoulder.rotation.x = -0.4 - 0.9 * dip;
    r.armR.shoulder.rotation.x = -1.05 - 0.5 * dip;
    r.blob.position.set(player.pos.x, 0.03, player.pos.z);
    r.blob.scale.setScalar(0.9 + 0.3 * dip);
    player.moveAmt = damp(player.moveAmt, 0, 14, dt);
    return;
  }

  r.root.position.y = bob;
  r.body.rotation.x = 0;

  // ---- legs
  const legAmp = 0.62 * moving;
  r.legL.root.rotation.x = sw * legAmp;
  r.legR.root.rotation.x = -sw * legAmp;
  r.legL.knee.rotation.x = Math.max(0, -sw) * 0.85 * moving;
  r.legR.knee.rotation.x = Math.max(0, sw) * 0.85 * moving;

  // ---- arms
  const hitK = clamp(player.hitT / 0.45, 0, 1);
  const stumble = clamp(player.stumble, 0, 1);

  // flashlight arm: raised high, sways with each step
  r.armR.shoulder.rotation.x = -1.05 + Math.sin(player.phase * 2 + 0.6) * 0.09 * moving - hitK * 0.4;
  r.armR.shoulder.rotation.z = 0.22 + Math.sin(player.phase) * 0.05 * moving;
  r.armR.elbow.rotation.x = -0.55;

  // candlestick arm
  let aX = -0.25 + Math.sin(player.phase + Math.PI) * 0.35 * moving;
  let aY = 0, aZ = -0.12;
  if (player.attackT > 0) {
    const p = clamp(player.attackT / 0.46, 0, 1);
    if (p < 0.3) {
      const k = p / 0.3;
      aX = lerp(-0.3, -1.5, k);
      aY = lerp(0, -1.15, k);
      aZ = lerp(-0.12, -0.5, k);
    } else if (p < 0.62) {
      const k = (p - 0.3) / 0.32;
      const e = k * k * (3 - 2 * k);
      aX = lerp(-1.5, -1.15, e);
      aY = lerp(-1.15, 1.15, e);
      aZ = lerp(-0.5, 0.35, e);
      if (k > 0.15 && k < 0.75) {
        swingTrail.visible = true;
        swingTrail.material.opacity = 0.55 * (1 - Math.abs(k - 0.45) / 0.35);
      }
    } else {
      const k = (p - 0.62) / 0.38;
      aX = lerp(-1.15, -0.25, k);
      aY = lerp(1.15, 0, k);
      aZ = lerp(0.35, -0.12, k);
    }
    r.armL.elbow.rotation.x = -0.35;
  } else {
    r.armL.elbow.rotation.x = -0.45;
    swingTrail.visible = false;
  }
  r.armL.shoulder.rotation.x = aX;
  r.armL.shoulder.rotation.y = aY;
  r.armL.shoulder.rotation.z = aZ;

  // hit flinch / stumble
  if (hitK > 0 || stumble > 0) {
    const k = Math.max(hitK, stumble * 0.8);
    r.body.rotation.x = -k * 0.38;
    r.body.rotation.z = Math.sin(t * 34) * 0.05 * k;
    r.head.rotation.x = k * 0.4;
  } else {
    r.body.rotation.z = sw * 0.025 * moving;
    r.head.rotation.x = 0;
  }
  if (player.state === 'attack') r.body.rotation.y = 0;

  // ---- flashlight world transform
  const fwd = fwdV.set(Math.sin(player.yaw), 0, Math.cos(player.yaw));
  r.armR.hand.updateWorldMatrix(true, false);
  r.armR.hand.getWorldPosition(handPos);
  beamDir.copy(fwd).multiplyScalar(1).add(new V3(0, -0.30 + Math.sin(player.phase * 2) * 0.03 * moving, 0)).normalize();
  r.torch.parent.updateWorldMatrix(true, false);
  r.torch.parent.getWorldQuaternion(tmpQ1);
  tmpQ2.setFromUnitVectors(new V3(0, 0, 1), beamDir);
  r.torch.quaternion.copy(tmpQ1.invert().multiply(tmpQ2));

  r.spot.position.copy(handPos).addScaledVector(fwd, 0.12);
  r.spotTarget.position.copy(handPos).addScaledVector(beamDir, 6.5);
  r.spot.intensity = 2.95 + Math.sin(t * 21) * 0.08 + Math.sin(t * 7.3) * 0.05;
  r.fill.position.set(player.pos.x, 1.3, player.pos.z);
  r.fill.intensity = 0.5;

  // candle flame flicker
  r.flame.scale.set(1, 1.9 + Math.sin(t * 13) * 0.25, 1);

  // swing trail placement
  if (swingTrail.visible) {
    swingTrail.position.set(player.pos.x, 1.05, player.pos.z);
    swingTrail.rotation.set(Math.PI / 2, player.yaw - Math.PI / 2, 0);
    swingTrail.rotation.z = 0;
  }
}

/* ---------------------------- world tick ---------------------------- */
let flickT = 0;
function updateWorld(dt, t) {
  flickT += dt;
  // light budget: only the nearest few section lights stay on
  const lit = [];
  for (const s of sections.values()) {
    for (const l of s.lights) {
      if (!l) continue;
      const dx = l.position.x - player.pos.x, dz = l.position.z - player.pos.z;
      const d2 = dx * dx + dz * dz;
      lit.push([d2, l]);
    }
  }
  lit.sort((a, b) => a[0] - b[0]);
  for (let i = 0; i < lit.length; i++) lit[i][1].visible = i < 7 && lit[i][0] < 900;
  for (const s of sections.values()) {
    if (s.bulb) {
      const f = 0.82 + Math.sin(t * 9.1 + s.bulb.ph) * 0.06 + Math.sin(t * 31) * 0.03;
      s.bulb.light.intensity = 2.0 * f;
      s.bulb.sprite.material.opacity = 0.65 * f;
    }
    if (s.candle) {
      const f = 0.75 + Math.sin(t * 11 + s.candle.ph) * 0.14 + Math.sin(t * 27.3) * 0.08;
      s.candle.light.intensity = 0.95 * f;
    }
    if (s.projector) {
      const p = s.projector;
      const f = 0.75 + Math.random() * 0.35;
      p.light.intensity = 1.3 * f;
      p.screen.emissiveIntensity = 1.2 * f + 0.35;
    }
    for (const sw of s.swayers) {
      sw.obj.rotation.x = sw.base + Math.sin(t * 1.1 + sw.ph) * 0.04;
    }
    // twinkling bulbs
    for (let i = 0; i < TWINKLES.length; i++) {
      const o = TWINKLES[i];
      if (!o.userData.twRate) continue;
      o.material.emissiveIntensity = 1.5 + Math.sin(t * o.userData.twRate + o.id) * 1.15;
    }
  }
}

/* ---------------------------- camera ---------------------------- */
let camDip = 0;
function updateCamera(dt) {
  if (player.state !== 'fall') camDip = damp(camDip, 0, 5, dt);
  const look = new V3(player.pos.x, player.pos.y + 0.95 - camDip, player.pos.z);
  const fwd = facingVec();
  look.addScaledVector(fwd, 0.7);
  camFocus.x = damp(camFocus.x, look.x, 4.2, dt);
  camFocus.y = damp(camFocus.y, look.y, 4.2, dt);
  camFocus.z = damp(camFocus.z, look.z, 4.2, dt);
  camShake.multiplyScalar(Math.max(0, 1 - 6 * dt));
  camera.position.copy(camFocus).addScaledVector(CAM_DIR, CAM_DIST).add(camShake);
  camera.lookAt(camFocus.x + camShake.x * 0.4, camFocus.y + camShake.y * 0.4, camFocus.z + camShake.z * 0.4);
  camera.updateMatrixWorld();
  const camSpace = new V3().copy(player.pos).applyMatrix4(camera.matrixWorldInverse);
  postUniforms.uFocus.value = -camSpace.z;
}

/* ---------------------------- main loop ---------------------------- */
let lastT = performance.now();
let elapsed = 0;
let frameCount = 0, fpsT = 0, fps = 60;

function frame(now) {
  requestAnimationFrame(frame);
  let dt = (now - lastT) / 1000;
  lastT = now;
  if (dt > 0.1) dt = 0.1;
  if (dt <= 0) dt = 0.016;
  elapsed += dt;
  frameCount++;
  fpsT += dt;
  if (fpsT > 0.5) { fps = frameCount / fpsT; frameCount = 0; fpsT = 0; }

  pollGamepad();
  if (!window.__freeze) {
  updateClark(dt, elapsed);
  updateAI(dt);
  if (navNeedsRebuild) rebuildNav();
  ensureSections(player.pos.z);
  updateWorld(dt, elapsed);
  updateCritters(dt, elapsed);
  updateItems(dt, elapsed);
  updateHazards(dt);
  updateGate(dt);
  updateParticles(dt);
  updateDust(dt, player.pos.x, player.pos.z);
  updateCamera(dt);
  updateHUD();
  updateAudio(dt);
  }

  partMat.uniforms.uPPU.value = window.innerHeight / (camera.top - camera.bottom);

  postUniforms.uTime.value = elapsed;
  postUniforms.uBandY.value = 0.455;
  renderer.setRenderTarget(rt);
  renderer.clear();
  renderer.render(scene, camera);
  renderer.setRenderTarget(rtBloom);
  renderer.clear();
  renderer.render(bloomScene, bloomCam);
  renderer.setRenderTarget(null);
  renderer.render(postScene, postCam);
}

/* ---------------------------- boot ---------------------------- */
function boot() {
  resize();
  window.addEventListener('resize', resize);
  const soundEl = document.getElementById('sound');
  if (soundEl) soundEl.addEventListener('click', initAudio);

  player.rig = buildClark();
  player.rig.root.position.copy(player.pos);
  ensureSections(player.pos.z);
  rebuildNav();
  buildAmbient();
  updateHUD();
  requestAnimationFrame(frame);
}

function buildAmbient() {
  const amb = new THREE.AmbientLight(0x2b3a4e, 0.72);
  scene.add(amb);
  const hemi = new THREE.HemisphereLight(0x41608a, 0x241d15, 0.6);
  scene.add(hemi);
  const cold = new THREE.DirectionalLight(0x6f95c8, 0.55);
  cold.position.set(-8, 12, -6);
  scene.add(cold);
}

boot();

window.__G = {
  player: player, camera: camera, scene: scene, sections: sections, post: postUniforms,
  renderer: renderer, rt: function () { return rt; }, lights: function () {
    let n = 0; scene.traverse(function (o) { if (o.isLight && o.visible) n++; }); return n;
  },
  setView: function (h) { viewH = h; resize(); },
  info: function () { return { fps: fps, hp: player.hp, gifts: player.gifts, crit: player.critters, sec: curSection, x: player.pos.x.toFixed(2), z: player.pos.z.toFixed(2), state: player.state, keys: player.keys, reels: player.reels }; },
  dbg: function () {
    const near = [];
    for (const c of allColliders) {
      if (c.disabled) continue;
      const cx = clamp(player.pos.x, c.x0, c.x1), cz = clamp(player.pos.z, c.z0, c.z1);
      const d = Math.hypot(player.pos.x - cx, player.pos.z - cz);
      if (d < 1.3) near.push([+c.x0.toFixed(2), +c.x1.toFixed(2), +c.z0.toFixed(2), +c.z1.toFixed(2), +d.toFixed(2)]);
    }
    const sec0 = sections.get(curSection);
    const keyIt = [];
    for (const s2 of sections.values()) for (const it of s2.items) if (it.type === 'key') keyIt.push({ sec: s2.index, x: +it.x.toFixed(2), z: +it.z.toFixed(2), alive: it.alive });
    const gates = [];
    for (const s2 of sections.values()) if (s2.gate) gates.push({ sec: s2.index, open: s2.gate.open, x: +s2.gate.x.toFixed(2), z: +s2.gate.z.toFixed(2) });
    const egn = [];
    for (const it of (sec0 ? sec0.items : [])) if (it.type === 'eggnog') egn.push({ x: +it.x.toFixed(2), z: +it.z.toFixed(2), alive: it.alive });
    return { x: +player.pos.x.toFixed(2), z: +player.pos.z.toFixed(2), yaw: +player.yaw.toFixed(2), sec: curSection, state: player.state,
      keys: player.keys, egg: player.eggnog, hp: player.hp, keyIt: keyIt, gates: gates, egn: egn, allSec: Array.from(sections.keys()),
      path: ai.path.map(function (p) { return [+p.x.toFixed(2), +p.z.toFixed(2)]; }), pi: ai.pi,
      goalKey: ai.goalKey, repath: +ai.repath.toFixed(2), stuckT: +ai.stuckT.toFixed(2), near: near };
  },
  step: function (dt, n) {
    for (let i = 0; i < n; i++) {
      elapsed += dt;
      updateClark(dt, elapsed);
      updateAI(dt);
      if (navNeedsRebuild) rebuildNav();
      ensureSections(player.pos.z);
      updateWorld(dt, elapsed);
      updateCritters(dt, elapsed);
      updateItems(dt, elapsed);
      updateHazards(dt);
      updateGate(dt);
      updateParticles(dt);
      updateCamera(dt);
      updateHUD();
    }
    return true;
  }
};

})();
