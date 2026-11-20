// colossus/hall.js — машинный зал Colossus (Мемфис) для L002: длинный проход стоек в стиле утверждённого плейта
// production/L002/assets/bg_colossus_interior.png — тёмно-синие стойки с рядами зелёных огоньков, тёплые бра на пилонах между
// группами стоек, тёплые светящиеся цоколи пилонов, потолочные лампы над проходами, лотки с зелёно-бирюзовыми кабелями,
// глянцевый пол с размытыми отражениями (Reflector), бирюзовая дымка вдали. Тип B: рисованный плейт — в самой глубине зала.
// Всё рисованное — набором engine/sets/noirInteriors.js (cel-заливка, контур-оболочка), повторяющееся — InstancedMesh.
// Свет «запечён»: бра и лампы — светящиеся материалы + bloom, на пилонах — тёплый градиент текстуры; настоящих точечных
// источников нет (не мерцают и не «прыгают» при движении камеры). Состояние света задаётся каждый кадр функциями от t:
//   hall.setLines(fn)  fn(lineIdx, k, j) -> 0..1 — огоньки стойки (линия, модуль, место в модуле)
//   hall.setLamps(fn)  fn(lineIdx, k)    -> 0..1 — бра и цоколь пилона модуля k на линии; потолочные лампы — среднее двух линий прохода
//   hall.signs         таблички на стойках главного прохода (флип, тексты, «CLAUDE»), hall.dayBoard — табло DAY, hall.meter — счётчик
import { THREE, V, clamp } from 'engine';
import { paint, inkHull, hullGeo, rbox, glow, tex, setRes } from 'engine/sets/noirInteriors.js';
import { Reflector } from 'three/addons/objects/Reflector.js';
import { rng } from 'engine/core/rng.js';
import { softTex } from 'engine/core/textures.js';
import { NOIR_FONT } from 'engine';

const PI = Math.PI;
// ---------- размеры зала (метры) ----------
export const AISLES = [-9.2, -4.6, 0, 4.6, 9.2];   // оси проходов; главный — x = 0
export const MAIN = 2;                              // индекс главного прохода
export const HALF = 1.2;                            // полуширина прохода (до лица стоек)
export const RD = 1.1, RH = 2.25, RW = .62;         // стойка: глубина, высота, шаг вдоль ряда
export const PW = .6;                               // пилон между группами (вдоль ряда)
export const PER = 4;                               // стоек в группе между пилонами
export const ML = PW + PER * RW;                    // длина модуля (пилон + 4 стойки) = 3.08
export const NM = 28;                               // модулей вдоль зала (~86 м)
export const Z0 = 1;                                // зал начинается с z = -1 (камера у входа — z > 0)
export const CEIL = 5.2, LAMPY = 4.25, TRAYY = 3.05;
export const LEN = NM * ML;
// линии стоек: { a — ось прохода, s — сторона (-1 левая, +1 правая), x — лицо стойки, ai — индекс прохода }
export const LINES = AISLES.flatMap((a, ai) => [-1, 1].map(s => ({ a, ai, s, x: a + s * HALF })));
export const lineOf = (ai, s) => ai * 2 + (s > 0 ? 1 : 0);
export const rackZ = (k, j) => -(Z0 + k * ML + PW + RW / 2 + j * RW);
export const pillarZ = k => -(Z0 + k * ML + PW / 2);
export const moduleMidZ = k => -(Z0 + k * ML + PW + PER * RW / 2);

const R = rng(41);
// ---------- текстуры ----------
// лицо стойки: рама, дверь, 10 серверов-юнитов с прорезями, ручка, решётка внизу (огоньки — отдельным слоем)
const UNITS = 10, UY0 = 56, UH = 74, UG = 6;
const rackFaceTex = () => tex(256, 1024, (x, w, h) => {
  x.fillStyle = '#27384f'; x.fillRect(0, 0, w, h);
  const g = x.createLinearGradient(0, 0, w, 0); g.addColorStop(0, 'rgba(120,160,210,.16)'); g.addColorStop(.25, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.18)');
  x.fillStyle = g; x.fillRect(0, 0, w, h);
  x.fillStyle = '#142235'; x.fillRect(20, 22, w - 40, h - 44);                                           // дверь
  x.strokeStyle = '#0b0d17'; x.lineWidth = 6; x.strokeRect(20, 22, w - 40, h - 44);
  for (let i = 0; i < UNITS; i++) {                                                                   // юниты
    const y = UY0 + i * (UH + UG);
    x.fillStyle = '#1c2d43'; x.fillRect(34, y, w - 68, UH); x.fillStyle = '#2d4260'; x.fillRect(34, y, w - 68, 5);
    x.strokeStyle = '#0b0d17'; x.lineWidth = 3; x.strokeRect(34, y, w - 68, UH);
    x.fillStyle = '#101b2a'; x.fillRect(42, y + 18, 120, 36);                                           // прорезь под огоньки
  }
  const vy = UY0 + UNITS * (UH + UG) + 14;                                                            // решётка
  for (let y = vy; y < h - 44; y += 13) { x.fillStyle = '#0d1624'; x.fillRect(40, y, w - 80, 6); }
  x.fillStyle = '#3e5674'; x.beginPath(); x.roundRect(w - 40, 420, 12, 170, 5); x.fill(); x.strokeStyle = '#0b0d17'; x.lineWidth = 3; x.stroke();   // ручка
  x.fillStyle = 'rgba(160,200,240,.08)'; x.fillRect(24, 26, 10, h - 52);                               // блик по краю двери
  x.strokeStyle = '#0b0d17'; x.lineWidth = 8; x.strokeRect(3, 3, w - 6, h - 6);
});
// огоньки: на чёрном (слой складывается аддитивно): 2–3 точки и черта на юнит, как на плейте
const ledTex = seed => tex(256, 1024, (x, w, h) => {
  const r = rng(seed); x.fillStyle = '#000'; x.fillRect(0, 0, w, h);
  for (let i = 0; i < UNITS; i++) {
    const y = UY0 + i * (UH + UG) + 36, n = 2 + (r() < .5 ? 1 : 0), dim = r() < .25;
    x.shadowColor = 'rgba(90,255,120,.9)'; x.shadowBlur = 8;
    for (let k = 0; k < n; k++) { x.fillStyle = (k === 1 && dim) ? '#2f9e4a' : '#7dff8e'; x.beginPath(); x.arc(56 + k * 24, y, 6, 0, 7); x.fill(); }
    const L = 34 + r() * 26, X0 = 150 + r() * 8; x.fillStyle = r() < .2 ? '#3fc45e' : '#9bff9e';
    x.beginPath(); x.roundRect(X0, y - 6, L, 12, 6); x.fill();
  }
  x.shadowBlur = 0;
});
// пилон высотой H м: тёплый коричневый пояс у бра (2.15 м) и у цоколя, выше — холодный тёмный
const pillarTex = H => tex(128, 1024, (x, w, h) => {
  const g = x.createLinearGradient(0, h, 0, 0), f = m => clamp(m / H);
  [[0, '#7a4e38'], [f(.25), '#4a3434'], [f(1.3), '#3e2e34'], [f(1.85), '#7a5040'], [f(2.15), '#8e5e44'], [f(2.6), '#5a3e3a'], [f(3.2), '#2e2834'], [1, '#1c1f2c']].forEach(([o, c]) => g.addColorStop(o, c));
  x.fillStyle = g; x.fillRect(0, 0, w, h);
  x.fillStyle = 'rgba(255,190,130,.16)'; x.fillRect(0, 0, 10, h); x.fillStyle = 'rgba(0,0,0,.25)'; x.fillRect(w - 12, 0, 12, h);
});
// пол: плитка 0.6 м, сланцево-бирюзовая, шов темнее; текстура = 2×2 плитки
const tileTex = () => {
  const t = tex(512, 512, (x, w, h) => {
    x.fillStyle = '#213a4a'; x.fillRect(0, 0, w, h); const r = rng(9);
    for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { x.fillStyle = `rgba(${r() < .5 ? '60,95,110' : '25,45,60'},${(.25 + r() * .2).toFixed(2)})`; x.fillRect(i * 256 + 4, j * 256 + 4, 248, 248); }
    x.strokeStyle = '#18293a'; x.lineWidth = 7; for (const p of [0, 256, 512]) { x.beginPath(); x.moveTo(p, 0); x.lineTo(p, h); x.stroke(); x.beginPath(); x.moveTo(0, p); x.lineTo(w, p); x.stroke(); }
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t;
};

// ---------- глянцевый пол: Reflector + своя шейдерная смесь (плитка + размытое вертикальными мазками отражение + туман) ----------
const FloorShader = {
  name: 'ColossusFloor',
  uniforms: { color: { value: null }, tDiffuse: { value: null }, textureMatrix: { value: null }, uTile: { value: null }, uRefl: { value: .62 }, uBlur: { value: .006 }, uBase: { value: 1 },
    ...THREE.UniformsLib.fog },
  vertexShader: `
    uniform mat4 textureMatrix; varying vec4 vUvR; varying vec3 vW;
    #include <fog_pars_vertex>
    void main() { vUvR = textureMatrix * vec4(position, 1.0); vW = (modelMatrix * vec4(position, 1.0)).xyz;
      vec4 mvPosition = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mvPosition;
      #include <fog_vertex>
    }`,
  fragmentShader: `
    uniform sampler2D tDiffuse, uTile; uniform float uRefl, uBlur, uBase; varying vec4 vUvR; varying vec3 vW;
    #include <fog_pars_fragment>
    void main() {
      vec3 base = texture2D(uTile, vW.xz / 1.2).rgb * uBase;
      // отражение «мазками»: выборки вдоль экранной вертикали (как размытые блики на плейте), слегка дрожит по плитке
      vec3 r = vec3(0.); float ws = 0.;
      float wob = (fract(sin(dot(floor(vW.xz / .6), vec2(12.9898, 78.233))) * 43758.5) - .5) * .002;
      for (int i = -4; i <= 8; i++) { float fi = float(i), w = exp(-fi * fi / 26.); vec4 uv = vUvR; uv.y += fi * uBlur * uv.w; uv.x += wob * uv.w; r += texture2DProj(tDiffuse, uv).rgb * w; ws += w; }
      r /= ws;
      // шов плитки отражает меньше
      vec2 q = abs(fract(vW.xz / .6) - .5); float seam = smoothstep(.47, .5, max(q.x, q.y));
      gl_FragColor = vec4(base + r * uRefl * (1. - .6 * seam), 1.);
      #include <fog_fragment>
    }`,
};

export function buildHall(stage, o = {}) {
  setRes(stage.W, stage.H);
  const G = new THREE.Group(); stage.add(G);
  const hemi = new THREE.HemisphereLight(0x6f9cc0, 0x0e1622, 1.5); G.add(hemi);
  const key = new THREE.DirectionalLight(0xffc796, .9); key.position.set(3, 8, 6); G.add(key); G.add(key.target);
  const W = AISLES[AISLES.length - 1] + 3.2;           // полуширина зала до стен

  // ---------- пол ----------
  const floorGeo = new THREE.PlaneGeometry(2 * W, LEN + 12);
  const floor = new Reflector(floorGeo, { textureWidth: Math.round(stage.W * .55), textureHeight: Math.round(stage.H * .55), clipBias: .003, shader: FloorShader, color: 0xffffff });
  floor.rotation.x = -PI / 2; floor.position.set(0, 0, -LEN / 2 + 2); floor.material.fog = true; floor.material.uniforms.uTile.value = tileTex();
  G.add(floor);
  // ---------- потолок, стены ----------
  const dark = paint(0x182235, { amp: .14, freq: .6 }), beamM = paint(0x1f2b40, { amp: .12 }), wallM = paint(0x1a2638, { amp: .18, freq: .5, vert: [0, 3, .3] });
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(2 * W, LEN + 12), dark); ceil.rotation.x = PI / 2; ceil.position.set(0, CEIL, -LEN / 2 + 2); G.add(ceil);
  for (const sx of [-1, 1]) { const w = new THREE.Mesh(new THREE.PlaneGeometry(LEN + 12, CEIL), wallM); w.rotation.y = -sx * PI / 2; w.position.set(sx * W, CEIL / 2, -LEN / 2 + 2); G.add(w); }
  const endW = new THREE.Mesh(new THREE.PlaneGeometry(2 * W, CEIL), wallM); endW.position.set(0, CEIL / 2, -(Z0 + LEN + 3)); G.add(endW);
  const entW = new THREE.Mesh(new THREE.PlaneGeometry(2 * W, CEIL), wallM); entW.rotation.y = PI; entW.position.set(0, CEIL / 2, 4); G.add(entW);

  // ---------- инстансы ----------
  const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), S1 = V(1, 1, 1), P = V(0, 0, 0), E = new THREE.Euler();
  const mat = (x, y, z, ry = 0, sx = 1, sy = 1, sz = 1) => { E.set(0, ry, 0); Q.setFromEuler(E); return M4.compose(P.set(x, y, z), Q, S1.set(sx, sy, sz)).clone(); };
  function inst(geo, material, list, { hull = 0, order = 0 } = {}) {
    const m = new THREE.InstancedMesh(geo, material, list.length); list.forEach((M, i) => m.setMatrixAt(i, M)); m.instanceMatrix.needsUpdate = true; m.renderOrder = order;
    m.frustumCulled = false; G.add(m);
    if (hull) { const h = new THREE.InstancedMesh(hullGeo(geo), inkHull(hull, { wob: .3 }), list.length); list.forEach((M, i) => h.setMatrixAt(i, M)); h.frustumCulled = false; G.add(h); m.userData.hull = h; }
    return m;
  }
  // стойки: корпус (рисованная заливка + контур), лицо (текстура, тон по свету), огоньки (3 варианта, аддитивно)
  const racks = [];                                    // { li, k, j, x, z, s, face(i), led(v, i) }
  for (let li = 0; li < LINES.length; li++) for (let k = 0; k < NM; k++) for (let j = 0; j < PER; j++) racks.push({ li, k, j, s: LINES[li].s, x: LINES[li].x, z: rackZ(k, j), v: (k * 7 + j * 3 + li * 5) % 3 });
  // o.rackFilter(r) -> false: стойки нет (пустой цех #82: стоит только первый ряд); по умолчанию — все
  if (o.rackFilter) racks.splice(0, racks.length, ...racks.filter(o.rackFilter));
  const bodyGeo = new THREE.BoxGeometry(RD, RH, RW - .03);
  inst(bodyGeo, paint(0x1d2a3e, { amp: .16, freq: 1.3 }), racks.map(r => mat(r.x + r.s * RD / 2, RH / 2, r.z)), { hull: 2.6 });
  // верх стойки: светлая кромка (на плейте корпус читается по светлым рёбрам)
  inst(new THREE.BoxGeometry(RD - .04, .05, RW - .07), paint(0x34486a, { amp: .1 }), racks.map(r => mat(r.x + r.s * RD / 2, RH + .02, r.z)));
  const faceGeo = new THREE.PlaneGeometry(RW - .07, RH - .08);
  const faceM = new THREE.MeshBasicMaterial({ map: rackFaceTex(), fog: true });
  const faces = inst(faceGeo, faceM, racks.map(r => mat(r.x - r.s * .006, RH / 2, r.z, -r.s * PI / 2)));
  racks.forEach((r, i) => { r.fi = i; faces.setColorAt(i, new THREE.Color(1, 1, 1)); });
  const ledM = [11, 12, 13].map(sd => new THREE.MeshBasicMaterial({ map: ledTex(sd), fog: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
  const leds = [0, 1, 2].map(v => { const L = racks.filter(r => r.v === v); const m = inst(faceGeo, ledM[v], L.map(r => mat(r.x - r.s * .01, RH / 2, r.z, -r.s * PI / 2)), { order: 2 });
    L.forEach((r, i) => { r.vi = i; m.setColorAt(i, new THREE.Color(0, 0, 0)); }); return m; });

  // пилоны: тёплая текстура; бра и цоколь — светятся (тон по свету модуля)
  const pillars = []; for (let li = 0; li < LINES.length; li++) for (let k = 0; k <= NM; k++) pillars.push({ li, k, s: LINES[li].s, x: LINES[li].x + LINES[li].s * .02, z: pillarZ(k) });
  // у главного прохода пилоны до потолка (как на плейте), у остальных — торцевые стойки чуть выше шкафов: над стойками виден потолок
  const pilD = .4, PH = RH + .05, pilGeo = [new THREE.BoxGeometry(pilD, CEIL, .44), new THREE.BoxGeometry(pilD, PH, .44)];
  const pilMs = [new THREE.MeshBasicMaterial({ map: pillarTex(CEIL), fog: true }), new THREE.MeshBasicMaterial({ map: pillarTex(PH), fog: true })];
  pillars.forEach(p => { p.tall = LINES[p.li].ai === MAIN ? 0 : 1; });
  const pilsG = [0, 1].map(tl => { const L = pillars.filter(p => p.tall === tl); L.forEach((p, i) => { p.pi = i; });
    const m = inst(pilGeo[tl], pilMs[tl], L.map(p => mat(p.x + p.s * (pilD / 2 - .1), (tl ? PH : CEIL) / 2, p.z)), { hull: 3 }); L.forEach((p, i) => m.setColorAt(i, new THREE.Color(1, 1, 1))); return m; });
  const sconceGeo = new THREE.CylinderGeometry(.06, .06, .3, 14);   // бра-«капсула», как на плейте
  const glowM = () => new THREE.MeshBasicMaterial({ color: 0xffffff, fog: true });
  const sconces = inst(sconceGeo, glowM(), pillars.map(p => mat(p.x - p.s * .16, 2.15, p.z)), { hull: 2.2 });
  const plinths = inst(new THREE.BoxGeometry(.06, .12, .4), glowM(), pillars.map(p => mat(p.x - p.s * .13, .075, p.z)));
  pillars.forEach((p, i) => { sconces.setColorAt(i, new THREE.Color(1, 1, 1)); plinths.setColorAt(i, new THREE.Color(1, 1, 1)); });   // цвет инстансов — до первой компиляции шейдера
  // o.hideSconce(p) -> true: бра этого пилона нет (у камеры внутри зала бра первого пилона влезало в угол кадра «болванкой»)
  if (o.hideSconce) { const Z = new THREE.Matrix4().makeScale(0, 0, 0); pillars.forEach((p, i) => { if (o.hideSconce(p)) { sconces.setMatrixAt(i, Z); sconces.userData.hull?.setMatrixAt(i, Z); } });
    sconces.instanceMatrix.needsUpdate = true; if (sconces.userData.hull) sconces.userData.hull.instanceMatrix.needsUpdate = true; }
  // потолочные лампы: корпус + светящийся низ, подвесы
  const lamps = []; for (let ai = 0; ai < AISLES.length; ai++) for (let k = 0; k < NM; k++) lamps.push({ ai, k, x: AISLES[ai], z: moduleMidZ(k) });
  inst(new THREE.BoxGeometry(1.15, .14, .36), paint(0x232c3c, { amp: .1 }), lamps.map(l => mat(l.x, LAMPY + .07, l.z)), { hull: 2.2 });
  const lampPanel = inst(new THREE.BoxGeometry(1.03, .03, .26), glowM(), lamps.map(l => mat(l.x, LAMPY - .005, l.z)));
  lamps.forEach((l, i) => lampPanel.setColorAt(i, new THREE.Color(1, 1, 1)));
  inst(new THREE.BoxGeometry(.025, CEIL - LAMPY - .1, .025), paint(0x111722), lamps.flatMap(l => [-.42, .42].map(dx => mat(l.x + dx, (CEIL + LAMPY) / 2 + .05, l.z))));
  // балки потолка поперёк зала у каждого пилона и вдоль над линиями
  inst(new THREE.BoxGeometry(2 * W / 6, .34, .3), beamM, Array.from({ length: NM + 1 }, (_, k) => [0, 1, 2, 3, 4, 5].map(i => mat(-W + (i + .5) * 2 * W / 6, CEIL - .17, pillarZ(k)))).flat(), { hull: 2 });
  // длинные детали — кусками по модулю: у контура-оболочки вершины за камерой давали «шипы»
  const SEGZ = Array.from({ length: NM + 1 }, (_, k) => -(Z0 + k * ML) + ML / 2 - .3);
  inst(new THREE.BoxGeometry(.3, .3, ML), beamM, LINES.flatMap(L => SEGZ.map(z => mat(L.x + L.s * RD / 2, CEIL - .5, z))), { hull: 2 });
  // лотки и кабели над линиями стоек (зелёно-бирюзовые трубы, как на плейте) + спуски кабелей в стойки у каждого пилона
  const trayM = paint(0x24324a, { amp: .12 }), pipeM = paint(0x3a9a7e, { amp: .12, freq: 2 }), pipe2 = paint(0x2c7c78, { amp: .12, freq: 2 });
  inst(new THREE.BoxGeometry(.56, .07, ML), trayM, LINES.flatMap(L => SEGZ.map(z => mat(L.x + L.s * RD / 2, TRAYY, z))), { hull: 2 });
  const pipeGeo = new THREE.CylinderGeometry(.045, .045, ML, 10); pipeGeo.rotateX(PI / 2);
  inst(pipeGeo, pipeM, LINES.flatMap(L => [-.17, .02].flatMap(dx => SEGZ.map(z => mat(L.x + L.s * RD / 2 + dx, TRAYY + .09, z)))), { hull: 2 });
  inst(pipeGeo, pipe2, LINES.flatMap(L => [-.07, .14].flatMap(dx => SEGZ.map(z => mat(L.x + L.s * RD / 2 + dx, TRAYY + .09, z)))), { hull: 2 });
  const dropGeo = new THREE.CylinderGeometry(.04, .04, TRAYY - RH, 8);
  inst(dropGeo, pipeM, pillars.filter(p => p.k < NM).map(p => mat(p.x + p.s * .5, (TRAYY + RH) / 2, p.z - PW / 2 - .2)), { hull: 1.8 });
  // ряды-подвесы лотков
  inst(new THREE.BoxGeometry(.03, CEIL - TRAYY - .3, .03), paint(0x111722), pillars.filter(p => p.k % 2 === 0).map(p => mat(p.x + p.s * RD / 2, (CEIL + TRAYY) / 2 - .1, p.z)));

  // ---------- свечения (спрайты) у главного прохода: бра, лампы. Яркость гасится туманом вручную (спрайты без тумана) ----------
  const sprites = [];
  const spr = (pos, size, color, kind, ref) => { const sp = glow(G, pos, { size, color, opacity: 0 }); sprites.push({ sp, base: sp.material.opacity, kind, ref, size }); return sp; };
  for (const p of pillars) if (Math.abs(LINES[p.li].a) < 4.7 && p.k <= NM && !(o.hideSconce && o.hideSconce(p))) spr(V(p.x - p.s * .24, 2.15, p.z), .7, 0xffa850, 'sconce', p);
  for (const l of lamps) if (Math.abs(l.x) < 4.7) spr(V(l.x, LAMPY - .08, l.z), 1.1, 0xffd08a, 'lamp', l);
  // дымка между планами (слабая, аддитивная)
  const hazeM = new THREE.MeshBasicMaterial({ map: softTex(), color: 0x2a6a72, transparent: true, opacity: .07, blending: THREE.AdditiveBlending, depthWrite: false, fog: false });
  for (const z of [-14, -28, -44, -62]) { const h = new THREE.Mesh(new THREE.PlaneGeometry(2 * W, 4), hazeM); h.position.set(0, 1.6, z); G.add(h); }

  // ---------- плейт в глубине (тип B): центр утверждённого плейта — уходящий в дымку проход — на торцевой стене главного прохода ----------
  let plateMesh = null;                                // плейт в глубине: setPlate(k) — его яркость (ряды в глубине гаснут/загораются вместе с ним)
  if (o.plate) {
    const img = new Image(); img.src = o.plate; img.style.display = 'none'; document.body.appendChild(img);
    const t = new THREE.Texture(); img.onload = () => { const c = document.createElement('canvas'); c.width = 640; c.height = 480; const x = c.getContext('2d');
      x.drawImage(img, 0, 0, 640, 480); const gr = x.createRadialGradient(320, 260, 60, 320, 260, 330);   // мягкий край — сливается с дымкой
      gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,1)'); x.globalCompositeOperation = 'destination-out'; x.fillStyle = gr; x.fillRect(0, 0, 640, 480);
      t.image = c; t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; };
    const pm = new THREE.Mesh(new THREE.PlaneGeometry(14, 10.5), new THREE.MeshBasicMaterial({ map: t, transparent: true, opacity: .55, fog: false, depthWrite: false }));
    pm.position.set(0, 2.2, -(Z0 + LEN + 2.9)); pm.renderOrder = -1; G.add(pm); plateMesh = pm;
  }

  // ---------- состояние света ----------
  const cOn = new THREE.Color(), tmp = new THREE.Color();
  const SCON = new THREE.Color(1.18, .74, .34), SOFF = new THREE.Color(.035, .027, .028), LON = new THREE.Color(1.55, 1.22, .82), LOFF = new THREE.Color(.03, .032, .04);
  let lineFn = () => 1, lampFn = () => 1, faceAmb = .42;
  const lampK = new Float32Array(LINES.length * (NM + 1)).fill(1);
  function apply(f) {
    const cam = f && f.cam;
    for (let li = 0; li < LINES.length; li++) for (let k = 0; k <= NM; k++) lampK[li * (NM + 1) + k] = clamp(lampFn(li, Math.min(k, NM - 1)));
    for (const r of racks) {
      const v = clamp(lineFn(r.li, r.k, r.j)), lk = Math.max(lampK[r.li * (NM + 1) + r.k], lampK[r.li * (NM + 1) + r.k + 1]);
      leds[r.v].setColorAt(r.vi, tmp.setScalar(1.3 * v));
      faces.setColorAt(r.fi, tmp.setScalar(faceAmb + (1 - faceAmb) * Math.max(lk * .85, v * .6)));
    }
    leds.forEach(m => { m.instanceColor.needsUpdate = true; }); faces.instanceColor.needsUpdate = true;
    pillars.forEach((p, i) => { const k = lampK[p.li * (NM + 1) + p.k];
      pilsG[p.tall].setColorAt(p.pi, tmp.setScalar(.34 + .66 * k)); sconces.setColorAt(i, cOn.copy(SOFF).lerp(SCON, k)); plinths.setColorAt(i, cOn.copy(SOFF).lerp(SCON, k)); });
    pilsG[0].instanceColor.needsUpdate = pilsG[1].instanceColor.needsUpdate = sconces.instanceColor.needsUpdate = plinths.instanceColor.needsUpdate = true;
    // лампа у самой камеры (камера проходит под ней) приглушена: иначе, входя в кадр сверху, она даёт скачок яркости всего кадра
    const cp0 = cam ? V(...cam.pos) : null;
    lamps.forEach((l, i) => { const k = .5 * (lampK[lineOf(l.ai, -1) * (NM + 1) + l.k] + lampK[lineOf(l.ai, 1) * (NM + 1) + l.k]);
      const dn = cp0 ? Math.hypot(l.x - cp0.x, LAMPY - cp0.y, l.z - cp0.z) : 99, nk = .35 + .65 * clamp((dn - 1.2) / 3);
      lampPanel.setColorAt(i, cOn.copy(LOFF).lerp(LON, k).multiplyScalar(nk)); l.on = k; });
    lampPanel.instanceColor.needsUpdate = true;
    // спрайты: свет модуля × затухание туманом (как у материалов: exp2) × мягкое приближение к камере
    const cp = cam ? V(...cam.pos) : V(0, 1.6, 4), dens = (f && f.look ? f.look : look).fogDensity;
    for (const s of sprites) {
      const k = s.kind === 'lamp' ? s.ref.on : lampK[s.ref.li * (NM + 1) + s.ref.k], d = s.sp.position.distanceTo(cp);
      const fogK = Math.exp(-(dens * d) * (dens * d)), near = clamp((d - 2.2) / 4.5);
      s.sp.material.opacity = (s.kind === 'lamp' ? .3 : .42) * k * fogK * near; s.sp.visible = s.sp.material.opacity > .003;
    }
  }
  const look = { bg: 0x163e46, fogColor: 0x163e46, fogDensity: .03, exposure: 1, bloom: .5, bloomRadius: .45, bloomThreshold: .85, dof: false, vignette: 1, near: .03, far: 160,
    grade: { sat: 1.0, tint: [.95, 1.0, 1.03], lift: [.012, .02, .03], contrast: 1.04 } };
  return {
    group: G, look, floor, hemi, key, racks, pillars, lamps, LINES,
    setLines(fn) { lineFn = fn; }, setLamps(fn) { lampFn = fn; }, setAmbient(a) { faceAmb = a; },
    setPlate(k) { if (plateMesh) { plateMesh.material.opacity = .55 * clamp(k); plateMesh.visible = k > .003; } },
    apply,                                           // вызывать в update(t, f) после setLines/setLamps
  };
}

// ---------- таблички на стойках главного прохода: «флажок» на кронштейне у верхнего угла двери, торчит в проход и смотрит
// вдоль прохода (к входу, +z) — читается из прохода. Две стороны (A спереди, B сзади); флип — поворот вокруг своей вертикали.
// kind 'card' — бумажная карточка (тексты A/B), 'display' — тёмное табло, текст светится (CLAUDE).
export function signTex(text, { kind = 'card', ink = '#1b1a22', col = '#eadfc4', red = false, sub = null } = {}) {
  return tex(512, 240, (x, w, h) => {
    if (kind === 'display') {
      x.fillStyle = '#000'; x.fillRect(0, 0, w, h);
      x.font = `bold 118px ${NOIR_FONT.type}`; x.textAlign = 'center'; x.textBaseline = 'middle';
      x.shadowColor = 'rgba(255,214,150,1)'; x.shadowBlur = 18; x.fillStyle = '#ffe7c0'; x.fillText(text, w / 2, h / 2 + 4); x.shadowBlur = 0; x.fillText(text, w / 2, h / 2 + 4);
      return;
    }
    x.fillStyle = col; x.fillRect(0, 0, w, h);
    const r = rng(text.length * 7 + 3); for (let i = 0; i < 260; i++) { x.fillStyle = `rgba(120,100,70,${(.03 + r() * .06).toFixed(3)})`; x.fillRect(r() * w, r() * h, 2 + r() * 6, 2 + r() * 6); }
    x.strokeStyle = red ? '#a8231e' : ink; x.lineWidth = 12; x.strokeRect(14, 14, w - 28, h - 28);
    x.textAlign = 'center'; x.textBaseline = 'middle';
    if (text) {
      let fs = 118; x.font = `bold ${fs}px ${NOIR_FONT.type}`; while (x.measureText(text).width > w - 70 && fs > 40) { fs -= 4; x.font = `bold ${fs}px ${NOIR_FONT.type}`; }
      x.fillStyle = red ? '#b3261f' : ink; x.fillText(text, w / 2, h / 2 + (sub ? -14 : 4));
    }
    if (sub) { x.font = `bold 34px ${NOIR_FONT.type}`; x.fillStyle = 'rgba(27,26,34,.7)'; x.fillText(sub, w / 2, h - 56); }
    if (!text) {                                                                                       // пустая сторона: штрихкод и номер места
      for (let i = 0; i < 46; i++) { const q = r(); x.fillStyle = '#26232c'; x.fillRect(120 + i * 6, 70, q > .5 ? 4 : 2, 70); }
      x.font = `bold 34px ${NOIR_FONT.type}`; x.fillStyle = 'rgba(27,26,34,.75)'; x.fillText(sub || '', w / 2, 178);
    }
  });
}
// flat: true — табличка/табло ЛЕЖИТ на двери стойки (в её плоскости, верх двери), без кронштейна: в перспективе стойки, без пересечений
//   соседних табличек; смена надписи — в самой текстуре (front — CanvasTexture, «перекидное табло»), angleFn не нужен
export function buildSigns(hall, { front, back, display = false, filter = r => LINES[r.li].ai === MAIN, flat = false, yaw = 0 } = {}) {
  if (flat) return flatSigns(hall, { front, display, filter, yaw });
  const G = hall.group, list = hall.racks.filter(filter);
  const SW = .27, SH = .125, Y = RH - .13;
  // центр таблички: от лица стойки в проход на SW/2 + .04, у ближнего к входу края стойки
  list.forEach(r => { r.sx = r.x - r.s * (SW / 2 + .05); r.sz = r.z + RW / 2 - .1; });
  const frameGeo = new THREE.BoxGeometry(SW + .025, SH + .025, .02), faceGeo = new THREE.PlaneGeometry(SW, SH);
  const mk = (geo, m, order = 0) => { const im = new THREE.InstancedMesh(geo, m, list.length); im.frustumCulled = false; im.renderOrder = order; G.add(im); return im; };
  const frame = mk(frameGeo, paint(display ? 0x111824 : 0x2a2e38, { amp: .08 })), hull = mk(hullGeo(frameGeo), inkHull(1.8, { wob: .2 }));
  const fA = mk(faceGeo, new THREE.MeshBasicMaterial({ map: front, fog: true }), 1);
  const fB = back ? mk(faceGeo, new THREE.MeshBasicMaterial({ map: back, fog: true }), 1) : null;
  const glowL = display ? mk(faceGeo, new THREE.MeshBasicMaterial({ map: display, fog: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }), 2) : null;
  // кронштейн: короткая планка от стойки к табличке
  const arm = mk(new THREE.BoxGeometry(.06, .025, .025), paint(0x3a4252));
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), Qy = new THREE.Quaternion(), P = V(0, 0, 0), S = V(1, 1, 1), off = V(0, 0, 0), up = V(0, 1, 0);
  function set(angleFn, glowFn) {
    list.forEach((r, i) => {
      const a = angleFn ? angleFn(r) : 0; Q.setFromAxisAngle(up, a);
      M.compose(P.set(r.sx, Y, r.sz), Q, S); frame.setMatrixAt(i, M); hull.setMatrixAt(i, M);
      off.set(0, 0, .0105).applyQuaternion(Q); M.compose(P.set(r.sx + off.x, Y, r.sz + off.z), Q, S); fA.setMatrixAt(i, M); if (glowL) glowL.setMatrixAt(i, M.clone().multiply(new THREE.Matrix4().makeTranslation(0, 0, .002)));
      if (fB) { Qy.setFromAxisAngle(up, a + PI); off.set(0, 0, .0105).applyQuaternion(Qy); M.compose(P.set(r.sx + off.x, Y, r.sz + off.z), Qy, S); fB.setMatrixAt(i, M); }
      M.compose(P.set(r.x - r.s * .03, Y, r.sz), Q.identity(), S); arm.setMatrixAt(i, M);
      if (glowL) glowL.setColorAt(i, new THREE.Color().setScalar(glowFn ? 1.12 * clamp(glowFn(r)) : 0));
    });
    for (const m of [frame, hull, fA, fB, glowL, arm]) if (m) m.instanceMatrix.needsUpdate = true;
    if (glowL && glowL.instanceColor) glowL.instanceColor.needsUpdate = true;
  }
  set(null, null);
  return { list, set, faceA: fA, faceB: fB };
}

// yaw — табло на двери развёрнуто к входу на угол yaw (крепится ближним к двери краем): читается из прохода, а не «в торец»
function flatSigns(hall, { front, display, filter, yaw = 0 }) {
  const G = hall.group, list = hall.racks.filter(filter);
  const SW = .5, SH = .2, Y = RH - .3;
  const frameGeo = new THREE.BoxGeometry(SW + .03, SH + .03, .018), faceGeo = new THREE.PlaneGeometry(SW, SH);
  const mk = (geo, m, order = 0) => { const im = new THREE.InstancedMesh(geo, m, list.length); im.frustumCulled = false; im.renderOrder = order; G.add(im); return im; };
  const frame = mk(frameGeo, paint(display ? 0x0d121c : 0x2a2e38, { amp: .08 })), hull = mk(hullGeo(frameGeo), inkHull(1.6, { wob: .2 }));
  const fA = mk(faceGeo, new THREE.MeshBasicMaterial({ map: front, fog: true }), 1);
  const glowL = display ? mk(faceGeo, new THREE.MeshBasicMaterial({ map: display, fog: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }), 2) : null;
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), P = V(0, 0, 0), S = V(1, 1, 1), up = V(0, 1, 0);
  list.forEach((r, i) => {
    Q.setFromAxisAngle(up, -r.s * (PI / 2 - yaw));                          // как лицо стойки: смотрит в проход (yaw — доворот к входу)
    const ox = -r.s * (SW / 2) * Math.sin(yaw), n = V(-r.s * Math.cos(yaw), 0, Math.sin(yaw));   // центр сдвинут: ближний край на двери; n — нормаль лица
    const pt = d => P.set(r.x + ox + n.x * d, Y, r.z + n.z * d);
    M.compose(pt(.02), Q, S); frame.setMatrixAt(i, M); hull.setMatrixAt(i, M);
    M.compose(pt(.031), Q, S); fA.setMatrixAt(i, M);
    if (glowL) { M.compose(pt(.034), Q, S); glowL.setMatrixAt(i, M); glowL.setColorAt(i, new THREE.Color(0, 0, 0)); }
  });
  for (const m of [frame, hull, fA, glowL]) if (m) m.instanceMatrix.needsUpdate = true;
  function set(_angleFn, glowFn) {
    if (!glowL || !glowFn) return;
    list.forEach((r, i) => glowL.setColorAt(i, new THREE.Color().setScalar(1.12 * clamp(glowFn(r)))));
    glowL.instanceColor.needsUpdate = true;
  }
  return { list, set, faceA: fA, faceB: null };
}
// перекидное табло для flat-табличек (одна текстура на все таблички — переворачиваются разом): set(p) — 0 старая надпись, 1 новая;
// верхняя половина старой падает вниз (сжатие по вертикали), затем раскрывается нижняя половина новой — как сплит-флап
export function flapTex(oldText, newText, { oldRed = true } = {}) {
  const w = 512, h = 205, c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d');
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  const card = (text, red) => { const q = document.createElement('canvas'); q.width = w; q.height = h; const y = q.getContext('2d');
    y.fillStyle = '#eadfc4'; y.fillRect(0, 0, w, h); y.strokeStyle = red ? '#a8231e' : '#1b1a22'; y.lineWidth = 12; y.strokeRect(12, 12, w - 24, h - 24);
    let fs = 110; y.font = `bold ${fs}px ${NOIR_FONT.type}`; while (y.measureText(text).width > w - 60 && fs > 40) { fs -= 4; y.font = `bold ${fs}px ${NOIR_FONT.type}`; }
    y.textAlign = 'center'; y.textBaseline = 'middle'; y.fillStyle = red ? '#b3261f' : '#1b1a22'; y.fillText(text, w / 2, h / 2 + 4); return q; };
  const A = card(oldText, oldRed), B = card(newText, false); let last = -1;
  const half = (src, top, k) => { const hh = h / 2, sy = top ? 0 : hh, dh = hh * Math.max(0, k);
    x.drawImage(src, 0, sy, w, hh, 0, top ? hh - dh : hh, w, dh); };
  return { tex: t, set(p) {
    const q = Math.round(clamp(p) * 60) / 60; if (q === last) return; last = q;
    x.clearRect(0, 0, w, h);
    if (q <= 0) x.drawImage(A, 0, 0); else if (q >= 1) x.drawImage(B, 0, 0);
    else { half(B, true, 1); half(A, false, 1);                                  // сзади: верх новой, низ старой
      if (q < .5) { const k = Math.cos(q * PI); half(A, true, k); x.fillStyle = `rgba(0,0,0,${(.35 * (1 - k)).toFixed(3)})`; x.fillRect(0, h / 2 - h / 2 * k, w, h / 2 * k); }
      else { const k = -Math.cos(q * PI); half(B, false, k); x.fillStyle = `rgba(0,0,0,${(.35 * (1 - k)).toFixed(3)})`; x.fillRect(0, h / 2, w, h / 2 * k); }
      x.fillStyle = '#111'; x.fillRect(0, h / 2 - 2, w, 4); }
    t.needsUpdate = true; } };
}

// ---------- табло «DAY N» (подвес над проходом): тёмная доска, тёплые цифры; текст перерисовывается только при смене числа ----------
export function dayBoard(G, pos, { w = 1.5, h = .5, ry = 0, rod = 1.2 } = {}) {   // rod — длина подвесов (до потолка: CEIL - pos.y - h/2)
  const c = document.createElement('canvas'); c.width = 768; c.height = 256; const x = c.getContext('2d');
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  const grp = new THREE.Group(); grp.position.copy(pos); grp.rotation.y = ry; G.add(grp);
  rbox(grp, w + .08, h + .08, .08, paint(0x161c28, { amp: .1 }), 0, 0, -.045, { r: .02, px: 2.6 });
  const face = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, fog: true })); grp.add(face);
  for (const dx of [-w * .35, w * .35]) rbox(grp, .025, rod, .025, paint(0x111722), dx, h / 2 + rod / 2, -.045, { r: .005, px: 1.5 });
  let last = null;
  return {
    group: grp,
    set(n, k = 1) {                                                                // k — 0..1 яркость цифр (табло включается)
      const key = n + ':' + k.toFixed(2); if (key === last) return; last = key;
      x.fillStyle = '#0c1018'; x.fillRect(0, 0, 768, 256);
      x.strokeStyle = '#2a3140'; x.lineWidth = 10; x.strokeRect(10, 10, 748, 236);
      // ячейки «перекидного» табло
      const txt = `DAY ${String(n).padStart(3, ' ')}`, cw = 84, x0 = (768 - cw * txt.length) / 2;
      for (let i = 0; i < txt.length; i++) { const cx = x0 + i * cw; x.fillStyle = '#151b26'; x.fillRect(cx + 4, 40, cw - 8, 176); x.fillStyle = '#0a0d14'; x.fillRect(cx + 4, 126, cw - 8, 4); }
      x.font = `bold 150px ${NOIR_FONT.type}`; x.textAlign = 'center'; x.textBaseline = 'middle';
      x.shadowColor = `rgba(255,190,110,${(.9 * k).toFixed(2)})`; x.shadowBlur = 22;
      x.fillStyle = `rgba(255,214,150,${(.15 + .85 * k).toFixed(3)})`;
      for (let i = 0; i < txt.length; i++) x.fillText(txt[i], x0 + i * cw + cw / 2, 134);
      x.shadowBlur = 0; t.needsUpdate = true;
    },
  };
}

// ---------- механический счётчик у входа (ставка аренды крутится): коробка с колёсиками цифр ----------
export function meter(G, pos, { ry = 0, w = .44, h = .2 } = {}) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 232; const x = c.getContext('2d');
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  const grp = new THREE.Group(); grp.position.copy(pos); grp.rotation.y = ry; G.add(grp);
  rbox(grp, w + .06, h + .07, .1, paint(0x5a5f68, { amp: .12 }), 0, 0, -.052, { r: .015, px: 2.4 });
  grp.add(new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, fog: true })));
  let last = null;
  return {
    group: grp,
    // v — показание (дробная часть последнего колёсика = прокрутка между цифрами)
    set(v) {
      const key = v.toFixed(3); if (key === last) return; last = key;
      x.fillStyle = '#d8d0bc'; x.fillRect(0, 0, 512, 232); x.strokeStyle = '#1b1a22'; x.lineWidth = 8; x.strokeRect(6, 6, 500, 220);
      const N = 6, cw = 66, x0 = (512 - cw * N) / 2, y0 = 50, ch = 128;
      x.font = `bold 92px ${NOIR_FONT.type}`; x.textAlign = 'center'; x.textBaseline = 'middle';
      let carry = v % 1;                                                       // колёсико крутится только в момент переноса
      for (let i = N - 1; i >= 0; i--) {
        const p = Math.pow(10, N - 1 - i), d = Math.floor(v / p) % 10, frac = i === N - 1 ? v % 1 : (Math.floor(v) % p === p - 1 ? carry : 0);
        const cx = x0 + i * cw; x.save(); x.beginPath(); x.rect(cx + 3, y0, cw - 6, ch); x.clip();
        x.fillStyle = i === N - 1 ? '#7a1712' : '#141218'; x.fillRect(cx + 3, y0, cw - 6, ch);
        x.fillStyle = '#efe6d2'; x.fillText(String(d), cx + cw / 2, y0 + ch / 2 + 4 - frac * ch); x.fillText(String((d + 1) % 10), cx + cw / 2, y0 + ch * 1.5 + 4 - frac * ch);
        const g = x.createLinearGradient(0, y0, 0, y0 + ch); g.addColorStop(0, 'rgba(0,0,0,.55)'); g.addColorStop(.3, 'rgba(0,0,0,0)'); g.addColorStop(.7, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.55)');
        x.fillStyle = g; x.fillRect(cx + 3, y0, cw - 6, ch); x.restore();
        x.strokeStyle = '#1b1a22'; x.lineWidth = 4; x.strokeRect(cx + 3, y0, cw - 6, ch);
      }
      t.needsUpdate = true;
    },
  };
}
