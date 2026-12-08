// vault/film.js — L005 3D: хранилище серебра (плейт staging/plates/bg_vault.png — эталон вида; склад биржи и швейцарское — один зал, гл. 0, 3, 4, 5, 8, 14).
// Мир (метры, пол y = 0, проходы вдоль −z, ворота в торце z = −50):
//   стеллажи — синие стальные стойки с отверстиями, балки 4 ярусов, на каждом ярусе по два деревянных поддона, на поддоне — пирамида
//              слитков 10 + 8 + 6 (InstancedMesh, лёгкий разброс сдвига/поворота/тона); 7 проходов × 15 пролётов (обзор с крана — масштаб);
//   пол     — серо-синий бетон, две жёлтые линии вдоль каждого прохода; потолок с балками, лампы в клетке над проходами (свечение);
//   ворота  — круглая стальная дверь хранилища в торце главного прохода, открыта, внутри тёплый свет (лампа, слитки), свет на пол;
//   счётчик — табло над воротами (табличка в сцене): число унций c0 → c1 за tc0 → tc1, подпись OUNCES (по умолч. 195 000 000).
// Герои: Банкер (bunker) и Херберт (herbert, калькулятор) идут по главному проходу к камере, встают; Банкер похлопывает стопку (tPat).
// --set shot=… (секунды от начала клипа; --set key='гл|начало текста' — dur и события из animatic/timing.json):
//   aisle   — проезд по главному проходу на уровне глаз → стоп (tStop) → рывок (snap); герои идут (tWalk0 → tWalk1), хлопок (tPat).
//   crane   — кран вверх над стеллажами: от уровня глаз у героев до 8 м, взгляд вниз вдоль зала — масштаб (7 проходов серебра).
//   counter — наезд к воротам на табло-счётчик (досчёт c0 → c1 на tc1).
// Прочие: --set heroes=0 (пустой проход), c0=… c1=… label='OUNCES', lights=1 (0..1), camT=…
import { THREE, V, clamp, lerp, E } from 'engine';
import { flickOn, times, num, camPath, figures, shadowPool, gaitPose, handOut, rnd, paint, emit, rbox, rcyl, glow, setRes, canvasT, inkHull, hullGeo, lightBoard, sstep, edgeCut, PI } from '../kit5.js';
import { bunker, herbert } from '../../film/chars_L5.js';
import { calculator } from '../../film/props_L5.js';

const AISLE_W = 3.2, RACK_D = 1.15, PITCH = 6.4, NA = 7, BAY = 2.8, NBAY = 10, Z0 = -2, Z_END = -34, CEIL = 9.6;
const LEVELS = [.12, 1.55, 2.98, 4.41], RACK_H = 5.75;
const AISLES = Array.from({ length: NA }, (_, i) => (i - (NA - 1) / 2) * PITCH);
let K_CAL = null;
const SHOTS = {
  aisle: { dur: 6, ev: { tWalk0: 0, tWalk1: 4.3, tStop: 4.6, tPat: 4.9, tc0: -1, tc1: -1 }, snap: 5.15 },
  crane: { dur: 6, ev: { tWalk0: -9, tWalk1: -8, tStop: 5.4, tPat: -1, tc0: -1, tc1: -1 }, snap: null },
  counter: { dur: 5, ev: { tStop: 3.4, tc0: .3, tc1: 3.2, tWalk0: -9, tWalk1: -8, tPat: -1 }, snap: 3.5 },
  // L005 3D-агент (ревью 1, «→3D» на плейтах): #139 стопка удваивается, #153/#155 листок календаря на гвоздь у стеллажа
  stack: { dur: 1.2, ev: { tStop: .1, tWalk0: -9, tWalk1: -8, tPat: -1, tc0: -1, tc1: -1 }, snap: .1 },
  calendar: { dur: 1.8, ev: { tStop: .4, tWalk0: -9, tWalk1: -8, tPat: -1, tc0: -1, tc1: -1 }, snap: .4 },
};
const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), S3 = new THREE.Vector3(), P3 = new THREE.Vector3(), E3 = new THREE.Euler();
const mat4 = (x, y, z, ry = 0, sx = 1, sy = 1, sz = 1, rx = 0, rz = 0) => { E3.set(rx, ry, rz, 'YXZ'); Q.setFromEuler(E3); return new THREE.Matrix4().compose(P3.set(x, y, z), Q, S3.set(sx, sy, sz)); };
function inst(parent, geo, mat, mats, { px = 2.4, ink = true, colors = null } = {}) {
  const m = new THREE.InstancedMesh(geo, mat, mats.length); mats.forEach((M, i) => m.setMatrixAt(i, M)); m.frustumCulled = false; parent.add(m);
  if (colors) { colors.forEach((c, i) => m.setColorAt(i, c)); m.instanceColor.needsUpdate = true; }
  if (ink) { const h = new THREE.InstancedMesh(hullGeo(geo), inkHull(px), mats.length); mats.forEach((M, i) => h.setMatrixAt(i, M)); h.frustumCulled = false; parent.add(h); m.userData.hull = h; }   // L005 гл. 10–14: hull — прятать вместе (empty=1)
  return m;
}
// слиток: усечённая призма (низ 0.56 × 0.26, верх ~0.48 × 0.19, высота 0.16) — крупно, как на плейте
function ingotGeo() {
  const g = new THREE.BoxGeometry(.26, .16, .56, 1, 1, 1), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) if (p.getY(i) > 0) { p.setX(i, p.getX(i) * .72); p.setZ(i, p.getZ(i) * .86); }
  g.computeVertexNormals(); return g;
}
const fmt = n => Math.round(n).toLocaleString('en-US');

function buildVault(stage) {
  setRes(stage.W, stage.H);
  const G = new THREE.Group(); stage.add(G); const R = rnd(17);
  const XW = AISLES[NA - 1] + PITCH / 2 + 1;
  // ---- пол, линии, стены, потолок ----
  const floorT = canvasT(512, 512, (x, w, h) => { x.fillStyle = '#56657c'; x.fillRect(0, 0, w, h); const r = rnd(3);
    for (let i = 0; i < 900; i++) { x.fillStyle = `rgba(${r() < .5 ? '30,40,60' : '120,135,160'},${.04 + r() * .05})`; x.beginPath(); x.ellipse(r() * w, r() * h, 4 + r() * 26, 3 + r() * 12, r() * 3, 0, 7); x.fill(); }
    x.strokeStyle = 'rgba(20,28,44,.35)'; x.lineWidth = 3; x.strokeRect(0, 0, w, h); });
  floorT.wrapS = floorT.wrapT = THREE.RepeatWrapping; floorT.repeat.set((2 * XW) / 4, 60 / 4);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(2 * XW, 60), paint(0xffffff, { map: floorT, amp: .04 })); floor.rotation.x = -PI / 2; floor.position.set(0, 0, -22); G.add(floor);
  const lineM = new THREE.MeshLambertMaterial({ color: 0xe8b23a, emissive: 0x3a2804, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  for (const a of AISLES) for (const s of [-1, 1]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(.13, Z0 - Z_END + 4), lineM); m.rotation.x = -PI / 2; m.position.set(a + s * .95, .004, (Z0 + Z_END) / 2 + 1); G.add(m); }
  const wallM = paint(0x2c3a56, { amp: .08, freq: .3 });
  { const sh = new THREE.Shape(); sh.moveTo(-XW - .6, 0); sh.lineTo(XW + .6, 0); sh.lineTo(XW + .6, CEIL); sh.lineTo(-XW - .6, CEIL); sh.closePath();   // торец с круглым проёмом ворот
    const ho = new THREE.Path(); ho.absarc(0, 2.5, 2.1, 0, Math.PI * 2, true); sh.holes.push(ho);
    const g = new THREE.ExtrudeGeometry(sh, { depth: .6, bevelEnabled: false, curveSegments: 48 }); const m = new THREE.Mesh(g, wallM); m.position.set(0, 0, Z_END - .6); G.add(m); }
  rbox(G, 2 * XW, CEIL, .6, wallM, 0, CEIL / 2, 8.3, { r: .02, edge: 0, ink: false });
  for (const s of [-1, 1]) rbox(G, .6, CEIL, 60, wallM, s * (XW + .3), CEIL / 2, -21, { r: .02, edge: 0, ink: false });
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(2 * XW, 60), paint(0x1a2440, { amp: .05 })); ceil.rotation.x = PI / 2; ceil.position.set(0, CEIL, -21); G.add(ceil);
  const beamMats = []; for (let z = 6; z > Z_END; z -= 6) for (const a of AISLES) beamMats.push(mat4(a, CEIL - .35, z, 0, PITCH - .04, .5, .45));
  for (const a of AISLES) for (let z = 6; z > Z_END; z -= 6) beamMats.push(mat4(a + PITCH / 2, CEIL - .3, z - 3, 0, .4, .45, 5.6));
  inst(G, new THREE.BoxGeometry(1, 1, 1), paint(0x24304e, { amp: .05 }), beamMats, { px: 2 });
  // ---- стеллажи ----
  const holeT = canvasT(64, 512, (x, w, h) => { x.fillStyle = '#4a5f86'; x.fillRect(0, 0, w, h); x.fillStyle = 'rgba(160,190,235,.35)'; x.fillRect(0, 0, 10, h);
    for (let y = 18; y < h; y += 38) { x.fillStyle = '#18213a'; x.beginPath(); x.arc(w / 2 + 4, y, 9, 0, 7); x.fill(); x.fillStyle = 'rgba(190,210,240,.5)'; x.beginPath(); x.arc(w / 2 + 2, y - 2, 3, 0, 7); x.fill(); } });
  holeT.wrapT = THREE.RepeatWrapping; holeT.repeat.set(1, 3);
  const upM = paint(0xffffff, { map: holeT, amp: .04 }), beamM = paint(0x3e5480, { amp: .05 }), deckM = paint(0x3e5074, { amp: .05, emissive: 0x18223c });
  const ups = [], beams = [], decks = [], pallets = [], bars = [], barCol = [], stackTop = [];
  const ingot = ingotGeo();
  for (const a of AISLES) for (const side of [-1, 1]) {
    const xf = a + side * AISLE_W / 2, xc = xf + side * RACK_D / 2;                                // лицо стеллажа, центр
    for (let b = 0; b <= NBAY; b++) { const z = Z0 - b * BAY; for (const dx of [0, RACK_D - .14]) ups.push(mat4(xf + side * (dx + .07), RACK_H / 2, z, 0, .14, RACK_H, .14)); }
    // балки и настилы — по пролётам (длинная балка через весь зал давала у камеры чёрный клин контура: вершины за объективом)
    for (let b = 0; b < NBAY; b++) { const zb = Z0 - (b + .5) * BAY;
      for (const y of [...LEVELS.slice(1), RACK_H - .1]) for (const dx of [.05, RACK_D - .05]) beams.push(mat4(xf + side * dx, y - .05, zb, 0, .1, .16, BAY - .16));
      for (const y of LEVELS.slice(1)) decks.push(mat4(xc, y - .1, zb, 0, RACK_D - .1, .025, BAY - .16)); }
    for (let b = 0; b < NBAY; b++) for (let li = 0; li < LEVELS.length; li++) for (const pz of [0]) {
      const zc = Z0 - (b + .5) * BAY + pz, y0 = LEVELS[li];
      if (R() < .03) continue;                                                                      // редкий пустой поддон
      pallets.push(mat4(xc, y0 + .07, zc, 0, 1.0, .14, 1.22));
      const jy = (R() - .5) * .05, layers = [[3, 2], [2, 2], [1, 2]], sh = .9 + R() * .14;
      layers.forEach(([nx, nz], L) => { for (let i = 0; i < nx; i++) for (let k = 0; k < nz; k++) {
        const bx = xc + (i - (nx - 1) / 2) * .275 + (R() - .5) * .014, bz = zc + (k - (nz - 1) / 2) * .58 + (R() - .5) * .02;
        bars.push(mat4(bx, y0 + .14 + .08 + L * .162, bz, jy + (R() - .5) * .03)); const c = sh + (R() - .5) * .08; barCol.push(new THREE.Color(c, c, c * 1.02)); } });
      if (Math.abs(a) < .1 && li === 1) stackTop.push({ side, p: V(xc - side * .3, y0 + .14 + 3 * .162 + .02, zc) });
    }
  }
  inst(G, new THREE.BoxGeometry(1, 1, 1), upM, ups, { px: 2.2 });
  inst(G, new THREE.BoxGeometry(1, 1, 1), beamM, beams, { px: 2 });
  inst(G, new THREE.BoxGeometry(1, 1, 1), deckM, decks, { ink: false });
  const palT = canvasT(128, 64, (x, w, h) => { x.fillStyle = '#c87a3a'; x.fillRect(0, 0, w, h); x.fillStyle = '#6a3a18'; for (const yy of [0, 28, 56]) x.fillRect(0, yy, w, 8); x.fillStyle = '#3a200e'; x.fillRect(6, 10, 22, 16); x.fillRect(w / 2 - 11, 10, 22, 16); x.fillRect(w - 28, 10, 22, 16); });
  inst(G, new THREE.BoxGeometry(1, 1, 1), paint(0xffffff, { map: palT, amp: .05 }), pallets, { px: 2 });
  const silver = paint(0xc8cedb, { amp: .03, emissive: 0x0c1220 });
  const barsMesh = inst(G, ingot, silver, bars, { px: 1.6, colors: barCol });
  // ---- лампы в клетке над проходами ----
  const lampPos = []; for (const a of AISLES) for (let z = -3.5; z > Z_END + 2; z -= 6) lampPos.push(V(a, 9.0, z));
  const bulbM = emit(0xe8f4ff, 1.05), cageM = paint(0x1a2236), shadeM = paint(0x2a3654, { amp: .04 });
  const rods = [], shades = [], bulbs = [], cages = [];
  for (const p of lampPos) { rods.push(mat4(p.x, (CEIL + p.y + .3) / 2, p.z, 0, .03, CEIL - p.y - .3, .03)); shades.push(mat4(p.x, p.y + .28, p.z, 0, 1, 1, 1)); bulbs.push(mat4(p.x, p.y, p.z, 0, .2, .26, .2));
    for (let k = 0; k < 6; k++) { const a = k * PI / 3; cages.push(mat4(p.x + Math.cos(a) * .22, p.y, p.z + Math.sin(a) * .22, 0, .018, .5, .018)); } }
  inst(G, new THREE.BoxGeometry(1, 1, 1), cageM, rods, { ink: false });
  inst(G, new THREE.ConeGeometry(.34, .22, 16, 1, true), shadeM, shades, { px: 1.6 });
  const bulbMesh = inst(G, new THREE.SphereGeometry(1, 14, 10), bulbM, bulbs, { ink: false });
  inst(G, new THREE.BoxGeometry(1, 1, 1), cageM, cages, { ink: false });
  const ringMats = []; for (const p of lampPos) for (const dy of [-.18, .12]) ringMats.push(mat4(p.x, p.y + dy, p.z, 0, 1, 1, 1, PI / 2));
  inst(G, new THREE.TorusGeometry(.22, .014, 6, 18), cageM, ringMats, { ink: false });
  const glows = lampPos.map(p => glow(G, p, { size: 1.1, color: 0xcfe6ff, opacity: .28 }));
  // ---- ворота хранилища в торце главного прохода ----
  const D = new THREE.Group(); D.position.set(0, 0, Z_END + .05); G.add(D);
  const steel = paint(0x6c7890, { amp: .06 }), steelDk = paint(0x3c465c, { amp: .05 });
  const frame = new THREE.Mesh(new THREE.TorusGeometry(2.25, .32, 14, 48), steel); frame.position.set(0, 2.5, .25); D.add(frame);
  const fh = new THREE.Mesh(hullGeo(frame.geometry), inkHull(3)); frame.add(fh);
  // проём: тёплая комната за дверью (короткий туннель с полками и слитками)
  const room = new THREE.Group(); room.position.set(0, 0, -.65); D.add(room);
  const warmWall = paint(0x8a5a30, { amp: .08 });
  rbox(room, 4.6, 5, .3, warmWall, 0, 2.5, -4.2, { r: .02, edge: 0, ink: false }); for (const s of [-1, 1]) rbox(room, .3, 5, 4.2, warmWall, s * 2.2, 2.5, -2.1, { r: .02, edge: 0, ink: false });
  rbox(room, 4.6, .3, 4.2, paint(0x6a4424), 0, 4.95, -2.1, { r: .02, edge: 0, ink: false });
  const rf = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 4.2), paint(0xb08048, { amp: .05 })); rf.rotation.x = -PI / 2; rf.position.set(0, .01, -2.1); room.add(rf);
  const inBars = []; for (const yy of [.6, 1.6, 2.6]) { rbox(room, 3.6, .08, .9, paint(0x6a3a1c), 0, yy, -3.6, { r: .01, px: 2 }); for (let i = 0; i < 6; i++) for (let L = 0; L < 2; L++) if (L === 0 || i % 2) inBars.push(mat4(-1.3 + i * .52, yy + .1 + L * .12, -3.6, PI / 2)); }
  inst(room, ingot, paint(0xf4e0b8, { amp: .03, emissive: 0x3a2a10 }), inBars, { px: 1.4 });
  const inLamp = new THREE.Mesh(new THREE.SphereGeometry(.16, 12, 8), emit(0xffd080, 2)); inLamp.position.set(0, 4.3, -2.2); room.add(inLamp); glow(room, V(0, 4.3, -2.2), { size: 2.4, color: 0xffb860, opacity: .6 });
  const warmL = new THREE.PointLight(0xffb060, 14, 9, 1.4); warmL.position.set(0, 3.2, -1.2); room.add(warmL);
  // круглая дверь — открыта на петлях справа, повёрнута к проходу
  const door = new THREE.Group(); door.position.set(2.35, 2.5, .4); door.rotation.y = 1.2; D.add(door);
  const disk = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 2.1, .7, 48), steel); disk.rotation.x = PI / 2; disk.position.set(-2.1, 0, 0); door.add(disk); disk.add(new THREE.Mesh(hullGeo(disk.geometry), inkHull(3.2)));
  for (let k = 0; k < 12; k++) { const a = k * PI / 6, b = new THREE.Mesh(new THREE.CylinderGeometry(.13, .13, .5, 12), steelDk); b.rotation.z = PI / 2; b.position.set(-2.1 + Math.cos(a) * 2.18, Math.sin(a) * 2.18, 0); if (Math.cos(a) < .3) door.add(b); }
  const wheel = new THREE.Group(); wheel.position.set(-2.1, 0, .42); door.add(wheel);
  const wr = new THREE.Mesh(new THREE.TorusGeometry(.75, .07, 10, 32), steelDk); wheel.add(wr); wr.add(new THREE.Mesh(hullGeo(wr.geometry), inkHull(2.4)));
  for (let k = 0; k < 4; k++) { const sp = new THREE.Mesh(new THREE.BoxGeometry(1.5, .07, .07), steelDk); sp.rotation.z = k * PI / 4; wheel.add(sp); }
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(.18, .18, .2, 16), steel); hub.rotation.x = PI / 2; wheel.add(hub);
  // тёплый свет из проёма на полу
  const spill = new THREE.Mesh(new THREE.PlaneGeometry(4.5, 7), new THREE.MeshBasicMaterial({ map: canvasT(64, 128, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(255,190,110,.55)'); g.addColorStop(1, 'rgba(255,190,110,0)'); x.fillStyle = g; x.beginPath(); x.moveTo(w * .2, 0); x.lineTo(w * .8, 0); x.lineTo(w, h); x.lineTo(0, h); x.fill(); }), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: true }));
  spill.rotation.x = -PI / 2; spill.position.set(0, .012, Z_END + 3.6); G.add(spill);
  // ---- счётчик над воротами ----
  const counter = lightBoard(G, V(0, 6.05, Z_END + .25), { w: 6.4, h: 1.5, col: '255,196,110', cw: 1600 });
  // ---- свет ----
  const hemi = new THREE.HemisphereLight(0xb8cff0, 0x2a3048, 1.25); G.add(hemi);
  const key = new THREE.DirectionalLight(0xd8e8ff, .9); key.position.set(2, 10, 6); G.add(key);
  const pls = []; for (const p of lampPos) if (Math.abs(p.x) < .1) { const L = new THREE.PointLight(0xd8ecff, 6, 8, 1.5); L.position.copy(p).add(V(0, -.3, 0)); G.add(L); pls.push(L); }
  const look = { bg: 0x0c1426, fogColor: 0x1a2844, fogDensity: .022, exposure: 1, bloom: .32, bloomRadius: .4, bloomThreshold: .9, dof: false, vignette: 1, near: .05, far: 160,
    grade: { sat: .95, tint: [.97, 1, 1.05], lift: [.008, .012, .026], contrast: 1.07 } };
  // L005 гл. 10–14 (добавлено): пустые стеллажи (слитков нет, поддоны на месте) и лампы по одной (ks — массив 0..1 на lampPos)
  const bulbOn = new THREE.Color(), dimL = (i, k) => { bulbMesh.setColorAt(i, bulbOn.setRGB(1.05 * .91 * k + .05, 1.05 * .96 * k + .05, 1.05 * k + .07)); glows[i].material.opacity = .28 * k; };
  return { group: G, look, counter, stackTop, lampPos, barsMesh, bulbMesh, glows, pls,
    darkRows(q) { if (!barsMesh.userData.base) { const P = new THREE.Vector3(), M = new THREE.Matrix4(), base = [], zs = []; for (let i = 0; i < barsMesh.count; i++) { barsMesh.getMatrixAt(i, M); P.setFromMatrixPosition(M); zs.push(P.z); const c = new THREE.Color(); barsMesh.getColorAt(i, c); base.push(c); } barsMesh.userData.base = base; barsMesh.userData.zs = zs; }
      const { base, zs } = barsMesh.userData, c = new THREE.Color();
      for (let i = 0; i < base.length; i++) { const r = Math.floor((zs[i] - Z_END) / BAY), k = 1 - .9 * clamp((q - r * .07) / .12); barsMesh.setColorAt(i, c.copy(base[i]).multiplyScalar(k)); }
      barsMesh.instanceColor.needsUpdate = true; },
    setEmpty(on) { barsMesh.visible = !on; if (barsMesh.userData.hull) barsMesh.userData.hull.visible = !on; },
    setLamps(ks, amb = 1) { ks.forEach((k, i) => dimL(i, k)); if (bulbMesh.instanceColor) bulbMesh.instanceColor.needsUpdate = true; pls.forEach(L => { const i = lampPos.findIndex(p => Math.abs(p.x - L.position.x) < .5 && Math.abs(p.z - L.position.z) < .5); L.intensity = 6 * (i >= 0 ? ks[i] : amb); }); hemi.intensity = .45 + .8 * amb; },
    setLights(k) { bulbMesh.material.color.setRGB(1.05 * .91 * k, 1.05 * .96 * k, 1.05 * k); for (const g of glows) g.material.opacity = .28 * k; for (const L of pls) L.intensity = 6 * k; hemi.intensity = .45 + .8 * k; } };
}

export default {
  fps: 30, size: [1920, 1080],
  options: { lookUp: '', tSign: '', tJolt: '', tDouble: '', tLeaf: '', leaf: '', side: '', sign: '', shot: 'aisle', dur: '', key: '', camT: '', heroes: '1', c0: '', c1: '', label: 'OUNCES', who: '', hum: '', empty: '', dark: '' },   // L005 гл. 5–9 (добавлено): who=bunker — только Банкер; hum=<с> — лампы «гудят»: один плавный провал света .35 с
  setup(stage, o) {
    const shot = SHOTS[o.shot] ? o.shot : 'aisle', SP = SHOTS[shot], T = times(o, SP), DUR = T.dur;
    stage.renderer.toneMapping = THREE.NoToneMapping;
    stage.setVignette({ alpha: .5, color: '4,8,18', inner: .42, outer: 1.05, cy: .5 });
    const VA = buildVault(stage), look = { ...VA.look };
    stage.__solo = o.solo || ''; if (o.solo) look.vignette = 0;   // QA: непрозрачность героев
    const LIGHTS = num(o, 'lights', 1), HUM = num(o, 'hum', -1); VA.setLights(LIGHTS);
    if (o.empty === '1') VA.setEmpty(true);   // L005 гл. 10–14: пустые стеллажи
    // L005 3D-агент: --set tSign=<с> sign=SWITZERLAND — на табло над воротами загорается табличка (#116); tJolt=<с> — счётчик вздрагивает (#152);
    //   tDouble=<с> (shot=stack) — на поддоне вырастает второй такой же блок слитков (#139); tLeaf=<с> leaf='JULY 1979' side=-1|1 (shot=calendar) — листок на гвоздь (#153/#155)
    const tSign = num(o, 'tSign', -1), tJolt = num(o, 'tJolt', -1), tDouble = num(o, 'tDouble', -1), tLeaf = num(o, 'tLeaf', -1), sign = o.sign || 'SWITZERLAND';
    const extraUpd = [];
    if (shot === 'stack') {   // поддон с блоком слитков на полу прохода (только что привезли): 3 яруса 3×2, на «doubled» сверху ложатся ещё 3 яруса
      const PZ = -13.6, PX = -.95, G = VA.group, ig = new THREE.BoxGeometry(.26, .16, .56), pp = ig.attributes.position;
      for (let i = 0; i < pp.count; i++) if (pp.getY(i) > 0) { pp.setX(i, pp.getX(i) * .72); pp.setZ(i, pp.getZ(i) * .86); } ig.computeVertexNormals();
      const pal = new THREE.Mesh(new THREE.BoxGeometry(1.0, .14, 1.22), paint(0xc87a3a, { amp: .05 })); pal.position.set(PX, .07, PZ); G.add(pal); pal.add(new THREE.Mesh(hullGeo(pal.geometry), inkHull(2)));
      const sm = paint(0xc8cedb, { amp: .03, emissive: 0x0c1220 }), N = 36, m = new THREE.InstancedMesh(ig, sm, N), h = new THREE.InstancedMesh(hullGeo(ig), inkHull(1.6), N); m.frustumCulled = h.frustumCulled = false; G.add(m, h);
      const R = rnd(7), slots = []; for (let L = 0; L < 6; L++) for (let i = 0; i < 3; i++) for (let k = 0; k < 2; k++) slots.push({ L, x: PX + (i - 1) * .275 + (R() - .5) * .012, z: PZ + (k - .5) * .58, ry: (R() - .5) * .03 });
      extraUpd.push(t => { slots.forEach((q, j) => { let y = .14 + .08 + q.L * .162, sc = 1;
        if (q.L >= 3) { const d = t - tDouble - (q.L - 3) * .07; /* ярус ложится целиком */ if (tDouble < 0 || d < 0) sc = 0; else { const f = clamp(d / .16); y += (1 - E.outCubic(f)) * .9; /* без отскока: отскок давал «пилу» яркости */ } }
        E3.set(0, q.ry, 0); Q.setFromEuler(E3); M4.compose(P3.set(q.x, y, q.z), Q, S3.setScalar(sc)); m.setMatrixAt(j, M4); h.setMatrixAt(j, M4); }); m.instanceMatrix.needsUpdate = h.instanceMatrix.needsUpdate = true; });
    }
    let leafG = null;
    if (shot === 'calendar') {   // гвоздь на стойке стеллажа у прохода, листок календаря падает и повисает на нём
      const side = +(o.side || -1) >= 0 ? 1 : -1, xf = side * (AISLE_W / 2 - .02), zU = Z0 - 6 * BAY, G = VA.group;
      const nail = new THREE.Mesh(new THREE.CylinderGeometry(.008, .008, .06, 8), paint(0x8a8a90)); nail.rotation.z = PI / 2; nail.position.set(xf - side * .03, 1.92, zU); G.add(nail);
      const lt = canvasT(256, 340, (x, w, hh) => { x.fillStyle = '#f2ecd8'; x.fillRect(0, 0, w, hh); x.fillStyle = '#b8322a'; x.fillRect(0, 0, w, 70); x.strokeStyle = '#3a2a1a'; x.lineWidth = 6; x.strokeRect(3, 3, w - 6, hh - 6);
        x.fillStyle = '#2a1a10'; x.beginPath(); x.arc(w / 2, 26, 9, 0, 7); x.fill(); const L = (o.leaf || 'JULY 1979').split(/ (?=\d{4}$)/); x.textAlign = 'center'; x.fillStyle = '#1a1a24';
        x.font = '700 64px Bahnschrift, Arial'; x.fillText(L[0], w / 2, 170); if (L[1]) { x.font = '700 88px Bahnschrift, Arial'; x.fillText(L[1], w / 2, 278); } });
      leafG = new THREE.Group(); G.add(leafG); const lf = new THREE.Mesh(new THREE.PlaneGeometry(.36, .48), new THREE.MeshLambertMaterial({ map: lt, side: THREE.DoubleSide, fog: true })); lf.position.y = -.215; leafG.add(lf);
      lf.add(new THREE.Mesh(hullGeo(new THREE.BoxGeometry(.36, .48, .004)), inkHull(2)));
      const rest = V(xf - side * .012, 1.935, zU);
      extraUpd.push(t => { const d = tLeaf < 0 ? 9 : t - tLeaf; if (d < 0) { leafG.visible = false; return; } leafG.visible = true; const f = clamp(d / .3);
        leafG.position.set(rest.x - side * .25 * (1 - f), rest.y + .9 * (1 - E.outCubic(f)), rest.z + .15 * Math.sin((1 - f) * 3));
        leafG.rotation.set(0, -side * PI / 2, (1 - f) * .8 * Math.sin(d * 12) + (f >= 1 ? .14 * Math.sin((d - .3) * 11) * Math.exp(-(d - .3) * 4) : 0)); });
      K_CAL = [{ p: [-side * .35, 1.75, zU + 1.9], at: [xf, 1.72, zU], fov: 36 }, { p: [-side * .2, 1.74, zU + 1.6], at: [xf, 1.72, zU], fov: 35.5 }];
    }
    const DARK = num(o, 'dark', -1), lampOrder = VA.lampPos.map((p, i) => [i, p.z]).sort((a, b) => a[1] - b[1]).map(q => q[0]), rankOf = []; lampOrder.forEach((i, r) => { rankOf[i] = Math.floor(r / NA); });   // dark=<с>: ряд ламп поперёк зала гаснет по одному, дальний первым
    const c0 = num(o, 'c0', shot === 'counter' ? 20000000 : 195000000), c1 = num(o, 'c1', 195000000);
    const countAt = t => (T.tc1 == null || T.tc1 < 0 ? c1 : t <= T.tc0 ? c0 : t >= T.tc1 ? c1 : lerp(c0, c1, E.inOutCubic((t - T.tc0) / (T.tc1 - T.tc0))));
    const label = o.label || 'OUNCES';

    // ---------------- камера ----------------
    const HZ = -16.4;                                     // где встают герои (главный проход)
    const K = {
      aisle: [{ p: [.35, 1.62, 3.2], at: [-.05, 1.55, -30], fov: 44 }, { p: [.25, 1.6, -3.5], at: [-.1, 1.5, -30], fov: 43 }, { p: [.1, 1.58, -10.6], at: [-.15, 1.35, -30], fov: 42 }],
      crane: [{ p: [.25, 1.65, -9.0], at: [0, 1.45, -34], fov: 46 }, { p: [.25, 3.9, -8.2], at: [.1, 1.0, -30], fov: 47 }, { p: [.2, 5.9, -7.2], at: [.1, .7, -28], fov: 49 }, { p: [.15, 7.0, -6.5], at: [.1, .5, -26.5], fov: 50 }],   // вверх над стеллажами по оси прохода, между лампами (лампы выше верхнего края кадра)
      counter: [{ p: [.45, 3.0, -15.5], at: [0, 3.5, -34], fov: 46 }, { p: [.3, 3.4, -21.5], at: [0, 3.6, -34], fov: 47 }, { p: [.15, 3.6, -25.4], at: [0, 3.65, -34], fov: 48 }],
      stack: [{ p: [.75, 1.25, -11.3], at: [-.95, .45, -13.6], fov: 40 }, { p: [.6, 1.2, -11.7], at: [-.95, .48, -13.6], fov: 39.5 }],
      calendar: K_CAL,
    }[shot];
    // L005 3D-агент: --set lookUp=1 (aisle) — взгляд выше: табло над воротами в кадре целиком (#116 SWITZERLAND); tJolt — вставка счётчика: короткий подъезд
    // короткий проезд (tStop < 3 с): путь укорочен — ~1.5 м/с; полный проход за полсекунды давал «пилу» яркости (стойки мелькают у объектива)
    if (shot === 'aisle' && T.tStop < 3) { const e = K[K.length - 1], z0 = e.p[2] + 1.5 * Math.max(.4, T.tStop); K.splice(0, K.length, { p: [e.p[0] + .1, e.p[1] + .02, z0], at: e.at, fov: e.fov + .5 }, e); }
    if (o.lookUp === '1' && shot === 'aisle') K.forEach(k => { k.at = [k.at[0], k.at[1] + 1.9, k.at[2]]; k.p = [k.p[0], k.p[1] + .35, k.p[2]]; });
    if (tJolt >= 0 && shot === 'counter') K.splice(0, 1);
    const cam0 = camPath(K, { dur: DUR, tStop: T.tStop, snaps: [T.snap], zoom: .08, accel: shot === 'crane' ? .3 : .2, decel: .45, creep: shot === 'crane' ? .006 : .012 });
    const camera = t => cam0(o.camT !== '' ? +o.camT : t);

    // ---------------- герои ----------------
    const heroes = o.heroes !== '0' && shot !== 'stack' && shot !== 'calendar';
    const B = bunker(), Hb = herbert();
    const walkFrom = HZ - 6.2;
    const zAt = t => { const u = clamp((t - T.tWalk0) / Math.max(.1, T.tWalk1 - T.tWalk0)); return lerp(walkFrom, HZ, E.inOutSine(u)); };
    const distAt = t => zAt(t) - walkFrom;
    const xB = -.62, xH = .58;
    // стопка, которую хлопает Банкер (левый стеллаж, второй ярус, ближайшая к месту остановки)
    const pat = VA.stackTop.filter(s => s.side < 0).sort((a, b) => Math.abs(a.p.z - (HZ - .2)) - Math.abs(b.p.z - (HZ - .2)))[0];
    const SH = shadowPool(VA.group, 2, { size: [1.0, .55], opacity: .55 });
    const figs = figures(stage, { fog: { color: [26, 40, 68], density: look.fogDensity, max: .7 }, light: [.15, -1], warm: '#ffd6a0' });
    const tmpV = new THREE.Vector3();
    const cast = t => {
      if (!heroes) return [];
      const z = zAt(t), w = clamp(Math.min((t - T.tWalk0) / .25, (T.tWalk1 - t) / .25)), moving = t > T.tWalk0 && t < T.tWalk1;
      const gB = gaitPose(B, 'walk', distAt(t), { view: 'threeQuarter', facing: 1, w: moving ? w : 0, stride: 170 });
      const gH = gaitPose(Hb, 'walk', distAt(t) + .2, { view: 'threeQuarter', facing: -1, w: moving ? w : 0, stride: 160 });
      const pB = V(xB, 0, z), pH = V(xH, 0, z + .35);
      // хлопок: рука к стопке (экранная точка верха стопки) за 0.35 с до tPat, два хлопка, назад
      let L;
      if (T.tPat != null && T.tPat >= 0 && t > T.tPat - .45) {
        const [sx, sy] = stage.project(tmpV.copy(pat.p)), k = sstep(t, T.tPat - .45, .35) * (1 - sstep(t, T.tPat + .75, .3)), tap = Math.max(0, Math.sin((t - T.tPat) * 2 * PI * 2.6)) * (t > T.tPat && t < T.tPat + .75 ? 1 : 0);
        L = { k, to: [sx, sy - 14 * tap * stage.pxs() / Math.max(1, stage.camera.position.distanceTo(pat.p)) * .02] };
      }
      const faceB = T.tPat >= 0 && t > T.tPat - .1 ? 'delight' : 'smug';
      return [
        ...(o.who === 'herbert' ? [] : [{ C: B, pos: pB, o: { view: 'threeQuarter', facing: 1, keys: [[0, faceB]], pose: gB.pose, swing: gB.swing, L, mouth: undefined }, seed: 4 }]),
        ...(o.who === 'bunker' ? [] : [{ C: Hb, pos: pH, o: { view: 'threeQuarter', facing: -1, keys: [[0, 'calm']], pose: gH.pose, swing: gH.swing ? [gH.swing[0], undefined] : null, R: handOut(Hb.spec, 1, 1, 70, -60 + 70 * sstep(t, T.tWalk1 + .2, .45)), look: t > T.tWalk1 + .2 ? [.35, .45] : [0, 0], heldR: (c, P, s) => calculator(c, P, s) }, seed: 6 }]),   // встал — поднимает калькулятор и смотрит в него
      ];
    };
    let cache = { t: -1, v: [] }; const castC = t => (cache.t === t ? cache.v : (cache = { t, v: cast(t) }).v);
    const title = o.title || '';
    return {
      duration: DUR,
      scenes: [{
        id: 'vault:' + shot, from: 0, to: DUR, set: VA, camera, look,
        update(t) {
          if (HUM >= 0) { const q = clamp((t - HUM) / .35); VA.setLights(LIGHTS * (1 - .28 * Math.sin(Math.PI * q))); }
          if (DARK >= 0) VA.darkRows(t - DARK);   // L005 3D-агент: ряды стеллажей (слитки) гаснут от ворот к камере вместе с лампами
          if (DARK >= 0) { const ks = VA.lampPos.map((p, i) => 1 - E.inOutSine(clamp((t - DARK - rankOf[i] * .09) / .18))), done = ks.reduce((a, b) => a + b, 0) / ks.length; VA.setLamps(ks.map(k => LIGHTS * k), LIGHTS * (.25 + .75 * done)); }
          const n = countAt(t);
          for (const f of extraUpd) f(t);
          if (tSign >= 0) VA.counter.set([{ text: sign, k: clamp(flickOn(t, tSign)), size: .4 }]);   // табличка на воротах (до слова табло тёмное)
          else { const q = tJolt >= 0 ? t - tJolt : -1, jo = q > 0 ? Math.exp(-q * 5) : 0;
            VA.counter.set([{ text: fmt(n), k: 1, size: .5 }, { text: label, k: .85 + .5 * jo, size: .26 }]);
            VA.counter.group.position.x = .07 * Math.sin(q * 55) * jo; VA.counter.group.position.y = 6.05 + .03 * Math.sin(q * 41) * jo; }
          SH.hideAll(); castC(t).forEach((it, i) => SH.set(i, it.pos, it.C === B ? [1.25, .62] : [.85, .5], .55));
        },
        chars(t) { figs.draw(castC(t), t); },
      }],
      transitions: [],
    };
  },
};
