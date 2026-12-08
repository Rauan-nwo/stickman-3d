// comex/hall.js — торговый зал серебра COMEX, 27.03.1980 (плейт staging/plates/bg_comex_floor.png — эталон вида): геометрия и свет.
// Метры; пол y = 0; табло — на дальней стене z = −30, вход — z = +26. Всё рисованное — набор noirInteriors (cel-заливка 3 тона,
// контур-оболочка, линии рёбер), повторяющееся — InstancedMesh с контуром.
//   ринги  — восьмиугольные ямы: стенка .9 м с латунным поручнем на стойках (шары-навершия), внутри две ступени вниз (.6 и .3)
//            и дно; с ближней стороны три ступени наверх и разрыв поручня. RING1 (большой, по оси зала), RING2 (дальний справа).
//   кабинки — вдоль боковых стен: деревянная стойка 1.1 м с телефонами (кнопочные 70-х, бежевые и чёрные), шкаф с ячейками,
//            козырёк с тёплой подсветкой; колонны с круглыми часами; зелёные ЭЛТ-котировки на столбах (Quotron-эпоха, не ЖК).
//   табло  — во всю стену, янтарные «точечные» знаки: крупно SILVER и цена (меняется), ниже — строка сообщения; остальные строки
//            табло — нечитаемые блоки (как на плейте; чужих цен не выдумываем). Над табло — пять янтарных ламп.
//   потолок — балки и ряды люминесцентных панелей (светятся; свет «запечён», точечных источников мало — без мерцания).
//   пол    — бирюзово-серый; тикеты (бумажки) и скомканные шарики — InstancedMesh, гуще у рингов и кабинок.
// Состояние на кадр: hall.setLights({ panels, booths, crt, board, onlyPanel }) и hall.board.set({ price, on, msg, msgK }).
import { THREE, V, clamp } from 'engine';
import { paint, emit, inkHull, hullGeo, inked, rbox, rcyl, glow, setRes, canvasT, rnd, wisp, PI } from '../kit5.js';

export const HX = 24, Z_BOARD = -30, Z_BACK = 26, CEIL = 7.2;
export const RING1 = { c: V(0, 0, 3), R: 6.2 }, RING2 = { c: V(-11.5, 0, -9), R: 4.4 };
// уровни внутри ринга: [y, радиус-окружность для людей]
export const ringLevels = R => [{ y: .6, r: (R - .98) * .924 }, { y: .3, r: (R - 2.02) * .924 }, { y: 0, r: Math.max(.6, (R - 3.4) * .924) }];
export const BOOTH = { x: 21.1, front: 20.6, back: 21.6, h: 1.1, z0: -26, z1: 20, clerkX: 22.15 };   // по модулю x (левая — со знаком −)

const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), S3 = new THREE.Vector3(), P3 = new THREE.Vector3(), E3 = new THREE.Euler();
const mat4 = (x, y, z, ry = 0, sx = 1, sy = 1, sz = 1, rx = 0, rz = 0) => { E3.set(rx, ry, rz, 'YXZ'); Q.setFromEuler(E3); return new THREE.Matrix4().compose(P3.set(x, y, z), Q, S3.set(sx, sy, sz)); };
// InstancedMesh + контур той же формы
export function instInk(parent, geo, mat, mats, { px = 2.6, ink = true } = {}) {
  const m = new THREE.InstancedMesh(geo, mat, mats.length); mats.forEach((M, i) => m.setMatrixAt(i, M)); m.instanceMatrix.needsUpdate = true; m.frustumCulled = false; parent.add(m);
  if (ink) { const h = new THREE.InstancedMesh(hullGeo(geo), inkHull(px), mats.length); mats.forEach((M, i) => h.setMatrixAt(i, M)); h.instanceMatrix.needsUpdate = true; h.frustumCulled = false; parent.add(h); m.userData.hull = h; }
  return m;
}
const octPts = (r, n = 8) => Array.from({ length: n }, (_, i) => { const a = PI / 8 + i * PI / 4; return [r * Math.cos(a), r * Math.sin(a)]; });
function annulus(rO, rI) {
  const s = new THREE.Shape(); octPts(rO).forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y))); s.closePath();
  if (rI > 0) { const h = new THREE.Path(); octPts(rI).slice().reverse().forEach(([x, y], i) => (i ? h.lineTo(x, y) : h.moveTo(x, y))); h.closePath(); s.holes.push(h); }
  return s;
}
function slab(shape, h) { const g = new THREE.ExtrudeGeometry(shape, { depth: h, bevelEnabled: false, curveSegments: 1 }); g.rotateX(-PI / 2); g.computeVertexNormals(); return g; }

// ---------------------------------------------------------------- табло
// холст 3200×400 (30 × 3.75 м): слева SILVER + цена + изменение + строка сообщения, справа — нечитаемые строки
// холст 3200×534 (30 × 5 м): в центре — панель SILVER (13 м): «SILVER $/OZ», цена + изменение, строка сообщения; по бокам — нечитаемые строки.
// Размеры букв (м): SILVER 1.25, цена 2.45, изменение 1.25, сообщение 1.05 — с финальной точки пролёта (22 м) ≈ 65 / 125 / 65 / 55 px.
function priceBoard(G, { z = Z_BOARD + .12, y = 4.4, w = 30, h = 5 } = {}) {
  const CW = 3200, CH = 534, c = document.createElement('canvas'); c.width = CW; c.height = CH; const x = c.getContext('2d');
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  const housing = new THREE.Group(); housing.position.set(0, y, z); G.add(housing);
  rbox(housing, w + .5, h + .4, .3, paint(0x2a2018, { amp: .06 }), 0, 0, -.2, { r: .04, px: 3 });
  const mat = new THREE.MeshBasicMaterial({ map: t, toneMapped: false, fog: true }), face = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); face.position.z = -.03; housing.add(face);
  // янтарные лампы над табло (как на плейте) — на верхней кромке корпуса, под потолком
  const lamps = [];
  for (let i = 0; i < 5; i++) { const lx = -12 + i * 6; const m = new THREE.Mesh(new THREE.BoxGeometry(1.4, .16, .25), emit(0xffb050, 1.5)); m.position.set(lx, h / 2 + .1, .12); housing.add(m);
    lamps.push(m, glow(housing, V(lx, h / 2 + .1, .35), { size: 2.0, color: 0xffa040, opacity: .3 })); }
  // нечитаемые строки по бокам: раз и навсегда (статичны — без мерцания)
  const r = rnd(9), junk = [], P0 = 900, P1 = 2300;
  for (const [a0, a1] of [[40, P0 - 40], [P1 + 40, CW - 40]]) for (let row = 0; row < 7; row++) for (let col = 0; col < 3; col++) {
    const x0 = a0 + col * (a1 - a0) / 3, y0 = 40 + row * 68, segs = [];
    let xx = x0; const n = 3 + (r() * 4 | 0); for (let k = 0; k < n; k++) { const ww = 18 + r() * 46; segs.push([xx, ww]); xx += ww + 10 + r() * 14; if (xx > x0 + (a1 - a0) / 3 - 40) break; }
    junk.push({ y0, segs, a: .5 + r() * .45 }); }
  let last = '';
  const st = { price: '21.62', ch: '', on: 1, msg: '', msgK: 0, k: 1, junkK: 1 };
  // режимы панели SILVER (вставки табло): chart — линия цены (pts [[u, v]] 0..1, prog — доля дорисовки, подписи l0 у начала и lbl у конца),
  //   text — строки [[текст, кегль, цвет, k]], bars — столбики LIMIT / HUNTS (limit, hunts — высоты 0..1)
  function panelMode(x, F, glowText, cx) {
    const hdr = st.hdr ?? 'SILVER  $ / OZ';
    if (st.mode === 'text') { const L = st.lines || [], n = L.length; L.forEach(([tx, sz, col, k], i) => glowText(tx, cx, 120 + (i + .5) * (400 / Math.max(1, n)) + sz * .32, sz, col || '#ffbe55', k ?? 1, 'center')); return; }
    glowText(hdr, cx, 118, 96, '#ffb347', .3 + .7 * st.on, 'center');
    const ax0 = P0 + 90, ax1 = P1 - 90, ay0 = 160, ay1 = 500;
    x.strokeStyle = 'rgba(255,176,70,.22)'; x.lineWidth = 4; for (let k = 0; k <= 4; k++) { const yy = ay0 + (ay1 - ay0) * k / 4; x.beginPath(); x.moveTo(ax0, yy); x.lineTo(ax1, yy); x.stroke(); }
    if (st.mode === 'bars') {
      const bw = 230, xl = cx - 260, xh = cx + 30, ly = ay1 - (ay1 - ay0) * (st.limit ?? .2), hy = ay1 - (ay1 - ay0) * Math.max(0, st.hunts ?? 0);
      x.fillStyle = 'rgba(255,190,90,.8)'; x.fillRect(xl, ly, bw, ay1 - ly); x.fillStyle = '#ff6a3a'; x.fillRect(xh, hy, bw, ay1 - hy);
      x.setLineDash([26, 18]); x.strokeStyle = '#ffd890'; x.lineWidth = 8; x.beginPath(); x.moveTo(ax0, ly); x.lineTo(ax1, ly); x.stroke(); x.setLineDash([]);
      glowText('LIMIT', xl + bw / 2, ly - 22, 66, '#ffd890', 1, 'center'); glowText('HUNTS', xh + bw + 34, Math.max(hy + 70, 230), 80, '#ff8a5a', st.lblK ?? 1, 'left'); return; }
    const P = (st.pts || []).map(([u, v]) => [ax0 + (ax1 - ax0) * u, ay1 - (ay1 - ay0) * v]);
    if (P.length < 2) return;
    const seg = [], tot = P.slice(1).reduce((a, q, i) => { const l = Math.hypot(q[0] - P[i][0], q[1] - P[i][1]); seg.push(l); return a + l; }, 0);
    let rem = tot * Math.max(0, Math.min(1, st.prog ?? 1)); const D = [P[0]];
    for (let i = 1; i < P.length && rem > 0; i++) { const l = seg[i - 1]; if (rem >= l) { D.push(P[i]); rem -= l; } else { const f = rem / l; D.push([P[i - 1][0] + (P[i][0] - P[i - 1][0]) * f, P[i - 1][1] + (P[i][1] - P[i - 1][1]) * f]); rem = 0; } }
    const col = st.lineCol || '#ffbe55';
    x.save(); x.lineJoin = 'round'; x.lineCap = 'round'; x.shadowColor = col; x.shadowBlur = 24; x.strokeStyle = col; x.lineWidth = 16; x.beginPath(); D.forEach((q, i) => (i ? x.lineTo(q[0], q[1]) : x.moveTo(q[0], q[1]))); x.stroke();
    const hd = D[D.length - 1]; x.beginPath(); x.arc(hd[0], hd[1], 20, 0, 7); x.fillStyle = '#fff0c8'; x.fill(); x.restore();
    if (st.l0) glowText(st.l0, P[0][0] + 10, P[0][1] - 34, 84, '#ffd890', st.l0K ?? 1, 'left');
    if (st.lbl) { const right = hd[0] > cx + 200, high = hd[1] < 330; glowText(st.lbl, right ? hd[0] - 40 : hd[0] + 40, high ? hd[1] + 120 : hd[1] - 46, 88, st.lblCol || '#ffe8b0', st.lblK ?? 1, right ? 'right' : 'left'); }   // подпись под линией, если конец высоко
  }
  function redraw() {
    x.fillStyle = '#0d0905'; x.fillRect(0, 0, CW, CH);
    x.fillStyle = '#1a120a'; x.fillRect(P0 - 10, 0, 10, CH); x.fillRect(P1, 0, 10, CH);         // рамка панели SILVER
    const F = s => `700 ${s}px Bahnschrift, 'Segoe UI', Arial, sans-serif`;
    const glowText = (s, px, py, size, col, a, align = 'left') => { if (a <= .003 || !s) return; x.font = F(size); x.textAlign = align; x.textBaseline = 'alphabetic';
      x.globalAlpha = Math.min(1, a); x.shadowColor = col; x.shadowBlur = size * .22; x.fillStyle = col; x.fillText(s, px, py); x.shadowBlur = 0; x.globalAlpha = 1; };
    const cx = (P0 + P1) / 2;
    if (st.mode && st.mode !== 'price') { panelMode(x, F, glowText, cx); }
    else {
    x.font = F(134); const w1 = x.measureText('SILVER').width; x.font = F(80); const w2 = x.measureText('$ / OZ').width, g = 50, l1 = cx - (w1 + g + w2) / 2;
    glowText('SILVER', l1, 150, 134, '#ffb347', .22 + .78 * st.on);
    glowText('$ / OZ', l1 + w1 + g, 150, 80, '#ffb347', .18 + .7 * st.on);
    x.font = F(262); const pw = x.measureText(st.price).width; x.font = F(134); const cw = st.ch ? x.measureText(st.ch).width + 60 : 0, l2 = cx - (pw + cw) / 2;
    glowText(st.price, l2, 395, 262, '#ffbe55', st.k);
    if (st.ch) glowText(st.ch, l2 + pw + 60, 390, 134, '#ff6a3a', st.k);
    glowText(st.msg, cx, 512, 112, '#ff5a32', st.msgK, 'center');
    }
    if (st.red > .003) { x.globalAlpha = Math.min(1, st.red) * .55; x.fillStyle = '#ff2a10'; x.fillRect(P0, 0, P1 - P0, CH); x.globalAlpha = 1; }   // табло «мигает красным» (событие, 2–3 кадра)
    x.globalAlpha = 1;
    for (const j of junk) for (const [sx, sw] of j.segs) { x.fillStyle = `rgba(255,176,70,${(j.a * st.junkK).toFixed(3)})`; x.fillRect(sx, j.y0, sw, 34); }
    // точечная матрица: тёмная сетка (как ламповое табло)
    x.fillStyle = 'rgba(8,5,2,.55)'; for (let i = 0; i < CW; i += 6) x.fillRect(i, 0, 2, CH); for (let j = 0; j < CH; j += 6) x.fillRect(0, j, CW, 2);
    t.needsUpdate = true;
  }
  return {
    group: housing, lamps,
    set(o) { Object.assign(st, o); const key = JSON.stringify(st); if (key !== last) { last = key; redraw(); } },
    setK(k) { mat.color.setScalar(k); for (const m of lamps) { if (m.isSprite) m.material.opacity = .3 * k; else m.material.color.setRGB(1.5 * k, 1.5 * .69 * k, 1.5 * .31 * k); } },
  };
}

// ---------------------------------------------------------------- зал
export function buildHall(stage, { seed = 5 } = {}) {
  setRes(stage.W, stage.H);
  const G = new THREE.Group(); stage.add(G);
  const R = rnd(seed);
  // ---- пол, стены, потолок ----
  const floorM = paint(0x4a6563, { amp: .07, freq: .35, cool: [.92, 1, 1.04], coolAmt: .3 });
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(HX * 2 + 4, Z_BACK - Z_BOARD + 6), floorM); floor.rotation.x = -PI / 2; floor.position.set(0, 0, (Z_BACK + Z_BOARD) / 2); G.add(floor);
  // мягкие отражения ламп на полу (как на плейте): тёплые и бирюзовые пятна, очень слабо
  const refl = new THREE.MeshBasicMaterial({ map: canvasT(64, 64, (x, w, h) => { const g = x.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, w, h); }), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: 0x406a62, fog: true });
  const reflM = []; for (let z = Z_BOARD + 3; z < Z_BACK - 2; z += 4) for (const xx of [-14.2, -4.7, 4.7, 14.2]) reflM.push(mat4(xx, .01, z, 0, 5.2, 1.6, 1, -PI / 2));
  { const m = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), refl, reflM.length); reflM.forEach((M, i) => m.setMatrixAt(i, M)); m.frustumCulled = false; m.renderOrder = 1; G.add(m); }
  const wallLow = paint(0x5a3220, { amp: .08 }), wallHi = paint(0x24403f, { amp: .08, freq: .4 });
  for (const s of [-1, 1]) {
    rbox(G, .4, 3.2, Z_BACK - Z_BOARD, wallLow, s * (HX + .2), 1.6, (Z_BACK + Z_BOARD) / 2, { r: .02, edge: 0, ink: false });
    rbox(G, .4, CEIL - 3.2, Z_BACK - Z_BOARD, wallHi, s * (HX + .2), 3.2 + (CEIL - 3.2) / 2, (Z_BACK + Z_BOARD) / 2, { r: .02, edge: 0, ink: false });
  }
  rbox(G, HX * 2 + 1, CEIL, .4, wallHi, 0, CEIL / 2, Z_BOARD - .2, { r: .02, edge: 0, ink: false });
  rbox(G, HX * 2 + 1, CEIL, .4, wallHi, 0, CEIL / 2, Z_BACK + .2, { r: .02, edge: 0, ink: false });
  rbox(G, HX * 2 + 1, 1.6, .3, wallLow, 0, .8, Z_BOARD + .1, { r: .02 });                              // панель под табло
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(HX * 2 + 2, Z_BACK - Z_BOARD + 2), paint(0x16292b, { amp: .05 })); ceil.rotation.x = PI / 2; ceil.position.set(0, CEIL, (Z_BACK + Z_BOARD) / 2); G.add(ceil);
  // балки: продольные и поперечные
  const beamM = paint(0x1f3638, { amp: .06 });
  const beamMats = [];
  // балки кусками по 8 м: длинная балка с контуром через весь зал давала у камеры чёрный клин (вершины контура за объективом)
  for (const bx of [-19, -9.4, 0, 9.4, 19]) for (let z = Z_BOARD + 2; z < Z_BACK; z += 8) beamMats.push(mat4(bx, CEIL - .3, z + 4, 0, .45, .6, 7.96));
  for (let z = Z_BOARD + 2; z < Z_BACK; z += 8) for (let x = -HX; x < HX; x += 9.6) beamMats.push(mat4(x + 4.8, CEIL - .25, z, 0, 9.56, .5, .4));
  instInk(G, new THREE.BoxGeometry(1, 1, 1), beamM, beamMats, { px: 2.2 });
  // люминесцентные панели
  const panelMats = [], panelPos = [];
  for (let z = Z_BOARD + 3; z < Z_BACK - 1; z += 4) for (const xx of [-14.2, -4.7, 4.7, 14.2]) { panelMats.push(mat4(xx, CEIL - .1, z, 0, 6.2, .12, .55)); panelPos.push(V(xx, CEIL - .1, z)); }
  const panelMat = new THREE.MeshBasicMaterial({ color: 0xffffff, fog: true }), panels = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), panelMat, panelMats.length);
  panelMats.forEach((M, i) => panels.setMatrixAt(i, M)); panels.frustumCulled = false; G.add(panels);
  const panelOff = new THREE.Color(0x24342f);
  // ---- табло ----
  const board = priceBoard(G);
  // ---- кабинки вдоль стен ----
  const wood = paint(0x7a4428, { amp: .08 }), woodTop = paint(0xa0643a, { amp: .06 }), woodDark = paint(0x4a2a1a, { amp: .08 });
  const phoneBeige = paint(0xe4d2a6, { amp: .04 }), phoneBlack = paint(0x23232a, { amp: .04 });
  const pb = [], pk = [], hb = [], hk = [], cubby = [];
  const boothLights = [];
  for (const s of [-1, 1]) {
    for (let z0 = BOOTH.z0; z0 < BOOTH.z1; z0 += 5.2) {
      const len = 4.4, zc = z0 + len / 2;
      rbox(G, BOOTH.back - BOOTH.front, BOOTH.h, len, wood, s * BOOTH.x, BOOTH.h / 2, zc, { r: .03, px: 3.2 });
      rbox(G, BOOTH.back - BOOTH.front + .16, .07, len + .1, woodTop, s * BOOTH.x, BOOTH.h + .035, zc, { r: .02, px: 2.4 });
      // шкаф с ячейками у стены + козырёк с подсветкой
      rbox(G, .8, 2.7, len, woodDark, s * (HX - .45), 1.35, zc, { r: .02, px: 2.6 });
      cubby.push([s, zc, len]);
      rbox(G, 2.6, .16, len, woodTop, s * (HX - 1.35), 3.0, zc, { r: .03, px: 2.6 });
      const strip = new THREE.Mesh(new THREE.BoxGeometry(.08, .05, len - .3), emit(0xffc070, 1.8)); strip.position.set(s * (HX - 2.45), 2.9, zc); G.add(strip); boothLights.push(strip);
      boothLights.push(glow(G, V(s * (HX - 2.5), 2.8, zc), { size: 3.2, color: 0xffa850, opacity: .16 }));
      // телефоны: по стойке через ~1.1 м
      for (let k = 0; k < 4; k++) { const z = z0 + .55 + k * 1.1, bl = R() < .4, px = s * (BOOTH.x - .1), ry = s > 0 ? -PI / 2 : PI / 2;
        (bl ? pk : pb).push(mat4(px, BOOTH.h + .12, z, ry + (R() - .5) * .3, .24, .09, .22));
        (bl ? hk : hb).push(mat4(px - s * .02, BOOTH.h + .2, z, ry + (R() - .5) * .2, .07, .06, .24)); }
    }
  }
  const box1 = new THREE.BoxGeometry(1, 1, 1);
  const phoneMs = [[instInk(G, box1, phoneBeige, pb, { px: 2 }), pb], [instInk(G, box1, phoneBlack, pk, { px: 2 }), pk]];
  const hgeo = new THREE.CapsuleGeometry(.5, 1.2, 3, 8); hgeo.rotateX(PI / 2); hgeo.scale(1, 1, .45);
  phoneMs.push([instInk(G, hgeo, phoneBeige, hb, { px: 1.8 }), hb], [instInk(G, hgeo, phoneBlack, hk, { px: 1.8 }), hk]);
  // ячейки шкафов — текстура на лицевой стороне
  const cubT = canvasT(256, 256, (x, w, h) => { x.fillStyle = '#3a2214'; x.fillRect(0, 0, w, h); for (let i = 0; i < 4; i++) for (let j = 0; j < 5; j++) { x.fillStyle = '#1a0e08'; x.fillRect(10 + i * 62, 8 + j * 50, 52, 40); x.fillStyle = 'rgba(230,210,170,.5)'; if ((i * 7 + j * 3) % 4 === 0) x.fillRect(16 + i * 62, 30 + j * 50, 38, 16); } });
  cubT.wrapS = THREE.RepeatWrapping;
  for (const [s, zc, len] of cubby) { const m = new THREE.Mesh(new THREE.PlaneGeometry(len, 2.4), new THREE.MeshLambertMaterial({ map: cubT.clone(), fog: true })); m.material.map.repeat.set(len / 2.2, 1); m.material.map.needsUpdate = true;
    m.position.set(s * (HX - .86), 1.45, zc); m.rotation.y = -s * PI / 2; G.add(m); }
  // ---- колонны с часами ----
  const colM = paint(0x2c4644, { amp: .06 });
  const clockT = canvasT(256, 256, (x, w, h) => { x.fillStyle = '#efe6cf'; x.beginPath(); x.arc(128, 128, 120, 0, 7); x.fill(); x.lineWidth = 12; x.strokeStyle = '#2a2018'; x.stroke();
    x.fillStyle = '#2a2018'; for (let i = 0; i < 12; i++) { const a = i * PI / 6; x.fillRect(128 + Math.cos(a) * 92 - 4, 128 + Math.sin(a) * 92 - 4, 8, 8); }
    x.lineCap = 'round'; x.lineWidth = 10; x.beginPath(); x.moveTo(128, 128); x.lineTo(128 + 55 * Math.cos(-PI / 2 + 1.3 * PI / 6), 128 + 55 * Math.sin(-PI / 2 + 1.3 * PI / 6)); x.stroke();   // ~1:25 дня
    x.lineWidth = 6; x.beginPath(); x.moveTo(128, 128); x.lineTo(128 + 85 * Math.cos(-PI / 2 + 25 / 60 * 2 * PI), 128 + 85 * Math.sin(-PI / 2 + 25 / 60 * 2 * PI)); x.stroke(); });
  const clockM = new THREE.MeshLambertMaterial({ map: clockT, fog: true });
  const pillars = [];
  for (const s of [-1, 1]) for (const z of [-21.5, -8.5, 4.5, 17.5]) {
    rbox(G, .9, CEIL, .9, colM, s * 19.6, CEIL / 2, z, { r: .04, px: 3 }); pillars.push(V(s * 19.6, 0, z));
    const ck = new THREE.Mesh(new THREE.CircleGeometry(.55, 40), clockM); ck.position.set(s * 19.6 - s * .46, 4.6, z); ck.rotation.y = -s * PI / 2; G.add(ck);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(.56, .05, 8, 40), paint(0x3a2a1a)); rim.position.copy(ck.position); rim.rotation.y = -s * PI / 2; G.add(rim);
  }
  // ---- ЭЛТ-котировки на столбах (зелёный экран) ----
  const crtT = canvasT(256, 192, (x, w, h) => { x.fillStyle = '#0c2a18'; x.fillRect(0, 0, w, h); x.strokeStyle = '#7cff9a'; x.lineWidth = 6; x.shadowColor = '#7cff9a'; x.shadowBlur = 10;
    for (const yy of [70, 120]) { x.beginPath(); for (let i = 0; i <= 40; i++) { const px = 24 + i * 5.2, py = yy + 14 * Math.sin(i * .42 + yy); i ? x.lineTo(px, py) : x.moveTo(px, py); } x.stroke(); }
    x.shadowBlur = 0; x.fillStyle = 'rgba(124,255,154,.55)'; for (let i = 0; i < 5; i++) x.fillRect(24, 150 + (i % 2) * 14, 40 + i * 22, 6);
    x.fillStyle = 'rgba(0,0,0,.25)'; for (let j = 0; j < h; j += 4) x.fillRect(0, j, w, 1.5); });
  const crtMat = new THREE.MeshBasicMaterial({ map: crtT, toneMapped: false, fog: true });
  const crtPos = [[-16.6, 15], [-16.6, 1], [-16.6, -13], [16.6, 15], [16.6, 1], [16.6, -13], [-9.5, 6], [9.5, 6], [-6.5, -10.5], [7.5, -10]];   // + столбы у ринга и у трассы пролёта
  const crts = [];
  for (const [cx, cz] of crtPos) {
    const g = new THREE.Group(); g.position.set(cx, 0, cz); g.rotation.y = Math.atan2(RING1.c.x - cx, RING1.c.z + 6 - cz); G.add(g);
    rcyl(g, .08, .1, 4.15, paint(0x202a2c), 0, 2.07, 0, { px: 2.4 });
    rbox(g, .95, .78, .75, paint(0x34363a, { amp: .05 }), 0, 4.5, 0, { r: .08, px: 3 });
    const sc = new THREE.Mesh(new THREE.PlaneGeometry(.72, .54), crtMat); sc.position.set(0, 4.52, .38); g.add(sc);
    crts.push(glow(g, V(0, 4.52, .55), { size: 1.4, color: 0x60ff90, opacity: .18 }));
  }
  // ---- ринги ----
  const ringWood = paint(0x9a5430, { amp: .08 }), ringTop = paint(0xc27a44, { amp: .06 }), tierM = paint(0x6e3c24, { amp: .08 }), brass = paint(0xf2c050, { amp: .05, emissive: 0x3a2404 });
  const posts = [], rails = [], knobs = [];
  for (const { c, R: RR } of [RING1, RING2]) {
    const g = new THREE.Group(); g.position.copy(c); G.add(g);
    inked(g, slab(annulus(RR, RR - .45), .9), ringWood, { px: 3.4, edge: 1.6, thr: 30 });
    const cap = inked(g, slab(annulus(RR + .06, RR - .5), .07), ringTop, { px: 2.4, edge: 1.2 }); cap.position.y = .9;
    inked(g, slab(annulus(RR - .45, RR - 1.5), .6), tierM, { px: 2.6, edge: 1.4 });
    inked(g, slab(annulus(RR - 1.5, RR - 2.55), .3), tierM, { px: 2.4, edge: 1.4 });
    const pit = new THREE.Mesh(new THREE.CircleGeometry(RR - 2.5, 8), paint(0x2e3a38, { amp: .06 })); pit.rotation.x = -PI / 2; pit.rotation.z = PI / 8; pit.position.y = .006; g.add(pit);
    // поручень: стойки на вершинах и серединах сторон, разрыв на ближней (+z) стороне — там ступени
    const pr = RR - .22, pts = []; for (let i = 0; i < 16; i++) { const a = i * PI / 8 + PI / 8; const rr = i % 2 ? pr * Math.cos(PI / 8) : pr; pts.push([Math.cos(a) * rr, Math.sin(a) * rr, a]); }
    const gapA = PI / 2, inGap = a => Math.abs(((a - gapA + 3 * PI) % (2 * PI)) - PI) < .25;
    for (const [px, pz, a] of pts) if (!inGap(a)) { posts.push(mat4(c.x + px, c.y + 1.36, c.z + pz, 0, .05, .92, .05)); knobs.push(mat4(c.x + px, c.y + 1.86, c.z + pz, 0, .09, .09, .09)); }
    for (let i = 0; i < 16; i++) { const [ax, az, aa] = pts[i], [bx, bz, ba] = pts[(i + 1) % 16]; if (inGap(aa) || inGap(ba)) continue;
      const L = Math.hypot(bx - ax, bz - az), ry = Math.atan2(bx - ax, bz - az);
      for (const yy of [1.82, 1.35]) rails.push(mat4(c.x + (ax + bx) / 2, c.y + yy, c.z + (az + bz) / 2, ry, .045, .045, L, PI / 2 * 0)); }
    // ступени наверх с ближней стороны
    const ap = RR * Math.cos(PI / 8);
    for (let k = 0; k < 3; k++) rbox(g, 2.4, .3 * (k + 1), .38, k === 2 ? ringTop : ringWood, 0, .15 * (k + 1), ap + .38 * (3 - k) - .19 + .02, { r: .02, px: 2.6 });
  }
  const cylG = new THREE.CylinderGeometry(1, 1, 1, 10), railG = new THREE.CylinderGeometry(1, 1, 1, 10); railG.rotateX(PI / 2);
  instInk(G, cylG, brass, posts, { px: 1.6 }); instInk(G, railG, brass, rails, { px: 1.6 }); instInk(G, new THREE.SphereGeometry(1, 12, 8), brass, knobs, { px: 1.4 });
  // ---- телефоны на кромке рингов (трейдеры звонят прямо из ямы) и тикеты на ступенях входа ----
  { const rpb = [], rpk = [], rhb = [], rhk = [];
    for (const { c, R: RR } of [RING1, RING2]) { const n = Math.round(RR * 2.2);
      for (let i = 0; i < n; i++) { const a = (i + .5) / n * 2 * PI + .11; if (Math.abs(((a - PI / 2 + 3 * PI) % (2 * PI)) - PI) < .45) continue;   // не на входе
        const rr = (RR - .2) * .95, px = c.x + Math.cos(a) * rr, pz = c.z + Math.sin(a) * rr, ry = -a + PI / 2, bl = R() < .45;
        (bl ? rpk : rpb).push(mat4(px, .985 + .045, pz, ry, .22, .09, .2)); (bl ? rhk : rhb).push(mat4(px, 1.1, pz, ry + PI / 2, .065, .055, .22)); } }
    instInk(G, box1, phoneBeige, rpb, { px: 1.8 }); instInk(G, box1, phoneBlack, rpk, { px: 1.8 });
    instInk(G, hgeo, phoneBeige, rhb, { px: 1.6 }); instInk(G, hgeo, phoneBlack, rhk, { px: 1.6 }); }
  // ---- тёплые лампы над стойками кабинок (практические источники плейта) + тёплые пятна на полу перед кабинками ----
  const boothLamps = [];
  { const shadeG = new THREE.ConeGeometry(.28, .26, 18, 1, true), shadeM = paint(0x2a4a34, { amp: .04, side: THREE.DoubleSide });
    const pool = new THREE.MeshBasicMaterial({ map: canvasT(64, 64, (x, w, h) => { const g = x.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); g.addColorStop(0, 'rgba(255,190,110,.55)'); g.addColorStop(1, 'rgba(255,170,90,0)'); x.fillStyle = g; x.fillRect(0, 0, w, h); }), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: true });
    for (const sd of [-1, 1]) for (let z0 = BOOTH.z0; z0 < BOOTH.z1; z0 += 5.2) for (const dz of [1.2, 3.2]) {
      const px = sd * (BOOTH.x - .1), pz = z0 + dz;
      const sh = new THREE.Mesh(shadeG, shadeM); sh.position.set(px, 2.42, pz); G.add(sh); sh.add(new THREE.Mesh(hullGeo(shadeG), inkHull(2)));
      const rod = new THREE.Mesh(new THREE.CylinderGeometry(.012, .012, .5, 6), paint(0x1a1a1a)); rod.position.set(px, 2.8, pz); G.add(rod);
      const b = new THREE.Mesh(new THREE.SphereGeometry(.07, 10, 8), emit(0xffc070, 1.6)); b.position.set(px, 2.33, pz); G.add(b);
      const gl = glow(G, V(px, 2.3, pz), { size: 1.3, color: 0xffa850, opacity: .4 });
      const pl = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), pool); pl.rotation.x = -PI / 2; pl.scale.set(3.2, 2.2, 1); pl.position.set(sd * (BOOTH.front - 1.3), .012, pz); pl.renderOrder = 2; G.add(pl);
      boothLamps.push({ b, gl, pl }); } }
  // ---- тикеты и скомканные шарики на полу ----
  const inRing = (x, z, ring, pad = .1) => Math.hypot(x - ring.c.x, z - ring.c.z) < ring.R + pad;
  const onFloor = (x, z) => Math.abs(x) < BOOTH.front - .3 && z > Z_BOARD + 1.2 && z < Z_BACK - 1 && !inRing(x, z, RING1, .25) && !inRing(x, z, RING2, .25);
  const tix = [], balls = [];
  for (let i = 0; i < 9000 && tix.length < 1250; i++) {
    let x, z; const m = R();
    if (m < .35) { const ring = R() < .65 ? RING1 : RING2, a = R() * 2 * PI, rr = ring.R + .3 + Math.pow(R(), 1.6) * 5; x = ring.c.x + Math.cos(a) * rr; z = ring.c.z + Math.sin(a) * rr; }
    else if (m < .55) { const s = R() < .5 ? -1 : 1; x = s * (BOOTH.front - .4 - Math.pow(R(), 1.5) * 4); z = BOOTH.z0 + R() * (BOOTH.z1 - BOOTH.z0); }
    else { x = (R() - .5) * 2 * (BOOTH.front - .4); z = Z_BOARD + 1.5 + R() * (Z_BACK - Z_BOARD - 3); }
    if (!onFloor(x, z)) continue;
    tix.push(mat4(x, .004 + R() * .006, z, R() * 2 * PI, .27, 1, .18, (R() - .5) * .08, (R() - .5) * .08));
    if (R() < .09) balls.push(mat4(x + (R() - .5) * .6, .035, z + (R() - .5) * .6, R() * 6, .05 + R() * .02, .04, .05 + R() * .02, R() * 3));
  }
  // и на ступенях рингов — немного
  for (const ring of [RING1, RING2]) for (const lv of ringLevels(ring.R).slice(0, 2)) for (let i = 0; i < 30; i++) { const a = R() * 2 * PI, rr = lv.r + (R() - .5) * .5;
    tix.push(mat4(ring.c.x + Math.cos(a) * rr, lv.y + .006, ring.c.z + Math.sin(a) * rr, R() * 6, .27, 1, .18)); }
  const tixGeo = new THREE.PlaneGeometry(1, 1); tixGeo.rotateX(-PI / 2);
  const tixMat = paint(0xeee4c6, { amp: .05, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  const tickets = instInk(G, tixGeo, tixMat, tix, { ink: false });
  instInk(G, new THREE.IcosahedronGeometry(1, 0), paint(0xf4efe0, { amp: .04 }), balls, { px: 1.2 });
  // ---- летящие бумаги (событие «бумаги взлетают над ямой») ----
  const flyN = 160, flyGeo = new THREE.PlaneGeometry(.17, .115), fly = new THREE.InstancedMesh(flyGeo, paint(0xf2ead2, { amp: .04, side: THREE.DoubleSide, emissive: 0x4a4436 }), flyN); fly.frustumCulled = false; G.add(fly);
  const flyP = Array.from({ length: flyN }, () => ({ a: R() * 2 * PI, r: R() * 3.2, v: 4.2 + R() * 3.4, h: .9 + R() * 1.4, spin: (R() - .5) * 14, sx: (R() - .5) * 2.4, sz: (R() - .5) * 2.4, d: R() * .35, drift: .6 + R() * .8, ph: R() * 6 }));
  function setPapers(t, t0, ring = RING1, cam = null) {
    for (let i = 0; i < flyN; i++) { const p = flyP[i], q = t - t0 - p.d;
      if (q <= 0 || t0 == null) { fly.setMatrixAt(i, M4.makeScale(0, 0, 0)); continue; }
      const up = p.v * q - 4.9 * q * q, tTop = p.v / 9.8, yTop = p.h + p.v * tTop - 4.9 * tTop * tTop;
      const y = q < tTop ? p.h + up : Math.max(.02, yTop - .55 * (q - tTop)) ;    // вверх — броском, вниз — планирует медленно
      const x = ring.c.x + Math.cos(p.a) * p.r + p.sx * q + .35 * Math.sin(q * 2.4 + p.ph) * p.drift, z = ring.c.z + Math.sin(p.a) * p.r + p.sz * q;
      const sc = cam ? clamp((Math.hypot(x - cam[0], y - cam[1], z - cam[2]) - 1.6) / 1.4) : 1;   // у объектива лист тает (не закрывает кадр)
      E3.set(q * p.spin * .7, q * p.spin * .4 + p.ph, q * p.spin * .5); Q.setFromEuler(E3); fly.setMatrixAt(i, M4.compose(P3.set(x, y, z), Q, S3.set(sc, sc, sc))); }
    fly.instanceMatrix.needsUpdate = true;
  }
  setPapers(0, null);
  // ---- дым под потолком (как на плейте) — спрайты, медленный дрейф ----
  const wisps = []; for (let i = 0; i < 34; i++) wisps.push({ s: wisp(G, V((R() - .5) * 40, 4.5 + R() * 2.1, Z_BOARD + 3 + R() * 46), { size: 5 + R() * 5, opacity: .07 + R() * .06, rot: R() * 6 }), x0: 0, ph: R() * 6 });   // дымка/дым под потолком гуще (глубина, как на плейте)
  for (const w of wisps) w.x0 = w.s.position.x;
  // ---- свет ----
  const hemi = new THREE.HemisphereLight(0xcdeee2, 0x3a3028, 1.15); G.add(hemi);
  const key = new THREE.DirectionalLight(0xe4fff2, .85); key.position.set(-4, 10, 6); G.add(key); G.add(key.target);
  const warm = []; for (const s of [-1, 1]) for (let z = BOOTH.z0 + 2.2; z < BOOTH.z1; z += 5.2) { const L = new THREE.PointLight(0xffb060, 7, 8, 1.5); L.position.set(s * 21.4, 2.6, z); G.add(L); warm.push(L); }
  for (const ring of [RING1, RING2]) for (const dx of [-1, 1]) { const L = new THREE.PointLight(0xffc27a, 6, 9, 1.4); L.position.set(ring.c.x + dx * ring.R * .5, 3.2, ring.c.z + ring.R * .4); G.add(L); warm.push(L); }
  const spot = new THREE.PointLight(0xf0f4e0, 0, 16, 1.3); spot.position.set(RING1.c.x, CEIL - .5, RING1.c.z); G.add(spot);   // «одна лампа» пустого зала
  const look = { bg: 0x10201f, fogColor: 0x1c3534, fogDensity: .015, exposure: 1, bloom: .3, bloomRadius: .4, bloomThreshold: .9, dof: false, vignette: 1, near: .05, far: 160,
    grade: { sat: .95, tint: [.96, 1.02, 1.03], lift: [.008, .016, .02], contrast: 1.08 } };
  const LS = { panels: 1, booths: 1, crt: 1, board: 1, onlyPanel: -1, ambient: 1 };
  function setLights(o) {
    Object.assign(LS, o);
    for (let i = 0; i < panelPos.length; i++) { const on = LS.onlyPanel >= 0 ? (i === LS.onlyPanel ? 1 : 0) : LS.panels; panels.setColorAt(i, on > .01 ? new THREE.Color(0xbcecd8).multiplyScalar(.76 * on) : panelOff); }
    panels.instanceColor.needsUpdate = true;
    for (const m of boothLights) { if (m.isSprite) m.material.opacity = .16 * LS.booths; else m.material.color.setRGB(1.8 * LS.booths, 1.8 * .75 * LS.booths, 1.8 * .44 * LS.booths); }
    for (const L of warm) L.intensity = 7 * LS.booths;
    for (const q of boothLamps) { q.b.material.color.setRGB(1.6 * LS.booths, 1.6 * .75 * LS.booths, 1.6 * .44 * LS.booths); q.gl.material.opacity = .4 * LS.booths; q.pl.visible = LS.booths > .05; q.pl.material.opacity = Math.min(1, LS.booths); }
    crtMat.color.setScalar(.12 + .88 * LS.crt); for (const s of crts) s.material.opacity = .18 * LS.crt;
    board.setK(LS.board);
    hemi.intensity = 1.15 * LS.ambient; key.intensity = .85 * LS.ambient;
    spot.intensity = LS.onlyPanel >= 0 ? 16 : 0;
  }
  setLights({});
  // ближайшая к точке панель (для «одной лампы»)
  const panelNear = p => { let b = 0, bd = 1e9; panelPos.forEach((q, i) => { const d = Math.hypot(q.x - p.x, q.z - p.z); if (d < bd) { bd = d; b = i; } }); spot.position.set(panelPos[b].x, CEIL - .6, panelPos[b].z); return b; };
  return {
    group: G, look, board, setLights, panelNear, setPapers, pillars, crtPos, hemi,
    // планы-вставки: убрать телефоны стойки вокруг точки (их место займут «живые» телефоны плана); бумаги — с надписью (IOU)
    hidePhones(p, r) { const Z = new THREE.Matrix4().makeScale(0, 0, 0), P = new THREE.Vector3();
      for (const [m, mats] of phoneMs) { mats.forEach((M, i) => { P.setFromMatrixPosition(M); if (Math.hypot(P.x - p.x, P.z - p.z) < r) { m.setMatrixAt(i, Z); m.userData.hull && m.userData.hull.setMatrixAt(i, Z); } });
        m.instanceMatrix.needsUpdate = true; if (m.userData.hull) m.userData.hull.instanceMatrix.needsUpdate = true; } },
    setPaperText(txt) { fly.material = paint(0xffffff, { amp: .03, side: THREE.DoubleSide, emissive: 0x3a3428, map: canvasT(128, 86, (x, w, h) => { x.fillStyle = '#f4eedc'; x.fillRect(0, 0, w, h);
      x.strokeStyle = '#7a6a50'; x.lineWidth = 3; x.strokeRect(2, 2, w - 4, h - 4); x.font = '700 40px Bahnschrift, Arial'; x.textAlign = 'center'; x.fillStyle = '#9a2a1a'; x.fillText(txt, w / 2, h / 2 + 14); }) }); },
    tick(t) { for (const w of wisps) w.s.position.x = w.x0 + .25 * t; },
  };
}
