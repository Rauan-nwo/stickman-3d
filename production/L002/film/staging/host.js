// ГОТОВО: L03 кабинет ведущего (гл. 1, 8) — плейт, стойка, свет, сейф, распечатка, связка ключей, базовые кадры.
// staging/host.js — L03 кабинет ведущего. Основа — production/L001/film/staging/office.js (тот же плейт style-test/assets/plate_office.png,
// тот же ведущий moneyman и свет look v4), без реквизита L001 (коробка Nvidia, ценник, снимок на столе). Сейф — как в финале L001
// (shots/ch10.js): закрыт, на дверце снимок «Дженсен + Алиса», внутри латунный ключ L001.
// Ведущий стоит перед столом (ступни на досках у основания стола, контактная тень + тень от лампы вперёд-вправо; лампа сзади-слева).
// Точки (пиксели плейта): стол — столешница y 505–550 (передняя кромка 550), x 515–1450; лампа — абажур 650–815 × 385–420, основание 690–770;
// часы 825–945; ручка 1000–1105; конверт 1125–1305; пробковая доска 665–1300 × 60–390; сейф — дверца 1440–1632 × 160–555 (на плейте открыта).
import { moneyman, act, blinkAt, shoulder, restHand, arcHand, ell, clamp, lerp, E, elbowIK } from 'engine';
import * as ACT from '../act.js';
import { brassKey, polaroid, dinnerPic, printout, keyring, pushPin } from '../props.js';
import { mouth } from '../words.js';
import { W, H, toS, plate, img, blurred, lazy, fig, toPlate, contact, glowSpot } from './common.js';
import officePlate from '../../../longform/style-test/assets/plate_office.png';

export const CFG = {
  feet: [1040, 800], fs: .55,                 // ступни у основания стола (левее, чем в L001: кисть достаёт до распечатки под лампой)
  lamp: [735, 410],                           // абажур лампы (вспышка включения, свет насквозь через лист)
  sheet: [868, 549, 112],                     // распечатка на столе под лампой: центр, ширина
  keys: [1212, 551, .36],                     // связка ключей на столе (у передней кромки, перед конвертом): кольцо, масштаб
  pin: [1150, 335, 90],                       // распечатка, приколотая к доске (низ доски справа от головы ведущего): центр, ширина
  safe: { door: [1440, 160, 192, 395], to: 260, handle: [1535, 410], photo: [1652, 300] },
  shade: { dir: [-1, -.55], body: { k: 0 }, head: { k: .42, color: '#4f4a72', shiftU: 52, after: true, glow: { color: '#f3d488', k: .28 } } },
  views: { wide: { cx: 960, cy: 540, k: 1.02 }, mid: { cx: 1000, cy: 470, k: 1.85 }, cu: { cx: 1030, cy: 420, k: 2.7 }, lampCu: { cx: 905, cy: 420, k: 2.35 },
    board: { cx: 1110, cy: 380, k: 2.3 }, sheet: { cx: 870, cy: 540, k: 5.2 }, keys: { cx: 1250, cy: 540, k: 4.4 }, safeMid: { cx: 1440, cy: 450, k: 1.75 }, safeWide: { cx: 1150, cy: 520, k: 1.25 } },
};
const I = { plate: img(officePlate) };
export const A = lazy([I.plate], () => ({ plate: I.plate, plateB3: blurred(I.plate, 3) }));
const M = moneyman(); M.spec.shade = CFG.shade; M.spec.rig = { ...M.spec.rig, armL: 270, armLayer: 'front' };
export const CAST = { M };
export const views = CFG.views;
const TALKKEYS = [[0, 'neutral']];

// точка плейта -> координаты фигуры ведущего (pin feet) для ступней F
const figPt = (P, F = CFG.feet) => { const q = M.spec.pins.feet; return [(P[0] - F[0]) / CFG.fs + q[0], (P[1] - F[1]) / CFG.fs + q[1]]; };

// кадр кабинета. o = { blur, lamp (0..1 горит), solo, safe: { turn, open 0..1 (на общем — дверца на плейте), photo }, sheet: {...printout, at, a} — лист на столе,
//   keys: { at, a, flip, lie, s } — связка на столе, pinned: {...printout} — лист на доске, sway: 0..1 — качание света лампы, wall: (ctx) => {} — тень на стене,
//   host: { keys, lean, tilt, look, feet, view, facing, R/L: {k, to: [x,y] плейта}, heldR/heldL: (ctx, P, s) — предмет в кисти, finger: 'L'|'R' — поднятый палец } }
// новое (ревью раунда 1, гл. 1 и 8): deskSheet {...printout, x, y, a} — распечатка ЛЕЖИТ на столешнице (DESK, см), deskKeys { x, y, a, flip } — связка лежит,
//   lampOn 0..1 — горит сама лампа (гаснет абажур и его пятно, окно и бра без изменений), shadeA — наклон абажура (качается), pinAt — где приколот лист,
//   safe: { open 0..1 — дверца на петлях, turn — штурвал, sheet 0..1 — лист в сейфе } — один векторный сейф во всех планах (safe(); старый safeClosed — в архиве)
export function office(ctx, v, t, T, o = {}) {
  const a = A(); if (!a) return {};
  const F0 = (o.host && o.host.feet) || CFG.feet;
  if (!o.solo) {
    plate(ctx, o.blur ? a.plateB3 : a.plate, v);
    if (o.shadeA) lampShade(ctx, v, o.shadeA);
    if (o.safe !== false) safe(ctx, v, o.safe || {});
    if (o.pinned) { const [x, y, w] = o.pinAt || CFG.pin, P = toS(v, [x, y]); printout(ctx, P[0], P[1], w * v.k, .03, o.pinned); pushPin(ctx, P[0] - 2 * v.k, P[1] - w * .58 * v.k, 4 * v.k); }
    if (o.sheet) { const s = o.sheet, [x0, y0, w] = CFG.sheet, at = s.at || [x0, y0], P = toS(v, at); printout(ctx, P[0], P[1], w * v.k, s.a ?? -.08, { flat: 1, ...s }); }
    if (o.deskSheet) { const s = o.deskSheet; DESK.item(ctx, v, { id: 'sheet', x: s.x ?? SHEET_ON_DESK[0], y: s.y ?? SHEET_ON_DESK[1], w: 21, h: 29.7, a: s.a ?? SHEET_ON_DESK[2], state: 'lying' },
      (q, w, h) => printout(q, w / 2, h / 2, w, 0, s), { res: Math.max(1, 6 * v.k) }); }
    if (o.deskKeys) { const k = o.deskKeys; DESK.item(ctx, v, { id: 'keys', x: k.x ?? KEYS_ON_DESK[0], y: k.y ?? KEYS_ON_DESK[1], w: 50, h: 50, a: k.a ?? KEYS_ON_DESK[2], state: 'lying' },
      (q, w, h) => keyring(q, w / 2, h / 2, .1, 0, { lie: 0, flip: k.flip || 0 }), { res: Math.max(1, 8 * v.k) }); }
    if (o.keys) { const k = o.keys, at = k.at || CFG.keys, P = toS(v, at); keyring(ctx, P[0], P[1], (k.s || CFG.keys[2]) * v.k, k.a ?? .25, { lie: k.lie ?? 1, flip: k.flip || 0, swing: k.swing || 0 }); }
    // тени: контакт под ступнями и тень от лампы вперёд-вправо
    const F = toS(v, F0), s = CFG.fs * v.k;
    contact(ctx, F[0], F[1] + 2 * s, 150 * s, 22 * s, .6);
    ctx.save(); ctx.translate(F[0], F[1] + 4 * s); ctx.rotate(.32); ctx.filter = `blur(${(10 * v.k).toFixed(1)}px)`; ctx.fillStyle = 'rgba(8,3,4,.42)';
    ctx.beginPath(); ctx.ellipse(380 * s, 30 * s, 420 * s, 60 * s, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
  }
  if (!o.solo && o.wall) o.wall(ctx);                                  // на стене за ведущим (тени), до самого ведущего
  let res = {};
  if (o.host !== false) res = host(ctx, v, t, T, o.host || {});
  if (!o.solo && o.sway > .001) { const P = toS(v, [CFG.lamp[0] + 120 * Math.sin(t * 2.6), CFG.lamp[1] + 140]); glowSpot(ctx, P[0], P[1], 260 * v.k, '255,214,140', .22 * o.sway); }   // лампа качается: пятно света ходит у стола, яркость кадра та же
  if (!o.solo && o.lampOn != null) lampFx(ctx, v, o.lampOn);
  else if (!o.solo) lampState(ctx, v, o.lamp ?? 1);
  return res;
}
// ---------- столешница (плоскость по 4 точкам плейта, см: 180 × 70; x — вправо, y — к нам) ----------
export const DESK = ACT.plane([[522, 507], [1440, 507], [1452, 546], [510, 546]], 180, 70);
export const SHEET_ON_DESK = [86, 44, -.12];    // распечатка лежит справа от лампы, у передней кромки (см столешницы, поворот)
export const KEYS_ON_DESK = [133, 26, .5];      // связка лежит перед конвертом (центр кольца)
export const deskPt = (x, y) => DESK.pt(x, y);   // см столешницы -> плейт
// ---------- лампа: горит/гаснет сама (абажур, лампочка, пятно на столе и стене); окно и бра — без изменений ----------
const SHADE = [[662, 404], [815, 404], [816, 419], [661, 419]];   // светящийся низ абажура (плейт)
export function lampFx(ctx, v, on) {
  const d = 1 - clamp(on); if (d < .004) return;
  ctx.save(); ctx.globalCompositeOperation = 'multiply';
  const P = toS(v, [735, 470]), R = 560 * v.k, g = ctx.createRadialGradient(P[0], P[1], 0, P[0], P[1], R);
  const c = (k) => `rgb(${Math.round(255 - 185 * k * d)},${Math.round(255 - 190 * k * d)},${Math.round(255 - 160 * k * d)})`;
  g.addColorStop(0, c(1)); g.addColorStop(.35, c(.8)); g.addColorStop(.7, c(.35)); g.addColorStop(1, c(0)); ctx.fillStyle = g; ctx.fillRect(P[0] - R, P[1] - R, R * 2, R * 2);
  ctx.fillStyle = c(.22); ctx.fillRect(0, 0, W, H); ctx.restore();                               // комната чуть темнее (бра и окно остаются)
  ctx.save(); ctx.beginPath(); SHADE.forEach((q, i) => { const S = toS(v, q); i ? ctx.lineTo(S[0], S[1]) : ctx.moveTo(S[0], S[1]); }); ctx.closePath();
  ctx.fillStyle = `rgba(28,40,22,${(.94 * d).toFixed(3)})`; ctx.fill(); ctx.restore();             // абажур снизу не светится
}
// абажур качается: тот же абажур с плейта, повёрнутый вокруг крепления на стойке (ang — рад); пятно света идёт за ним
export function lampShade(ctx, v, ang) {
  const a = A(); if (!a || Math.abs(ang) < 1e-4) return; const piv = [740, 400], P = toS(v, piv), box = [648, 344, 176, 82];
  ctx.save(); ctx.translate(P[0], P[1]); ctx.rotate(ang); ctx.scale(1.05, 1.05); ctx.translate(-P[0], -P[1]);
  const Q0 = toS(v, [box[0], box[1]]), Q1 = toS(v, [box[0] + box[2], box[1] + box[3]]); ctx.drawImage(a.plate, box[0], box[1], box[2], box[3], Q0[0], Q0[1], Q1[0] - Q0[0], Q1[1] - Q0[1]); ctx.restore();
  const L = toS(v, [740 + 260 * Math.sin(ang * 3.2), 525]); ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.translate(L[0], L[1]); ctx.scale(1, .3);
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 260 * v.k); g.addColorStop(0, 'rgba(255,214,140,.2)'); g.addColorStop(1, 'rgba(255,200,120,0)'); ctx.fillStyle = g; ctx.fillRect(-260 * v.k, -260 * v.k, 520 * v.k, 520 * v.k); ctx.restore();
}
// ---------- СЕЙФ (один во всех планах гл. 1 и 8): корпус и проём плейта, дверца на петлях слева (векторная, как на плейте: латунный лимб
// сверху, крестовина-штурвал по центру), внутри — полки, золото справа, латунный ключ и снимок; open 0..1 -> угол 0..OPEN (за 90°: видна
// внутренняя сторона дверцы); turn — поворот крестовины (1 = 90°). Точки плейта.
export const SAFE = { hingeX: 1447, x1: 1705, y0: 163, y1: 548, OPEN: 1.5, depth: 18, shelves: [300, 410], key: [1538, 532], sheet: [1594, 494], photo: [1560, 280] };
const DOOR_W = SAFE.x1 - SAFE.hingeX, DOOR_H = SAFE.y1 - SAFE.y0;
// дверца: 4 угла лица (плейт) при угле th (0 — закрыта); у свободного края — рост по вертикали (ближе к нам)
export function doorQuad(open) {
  const th = clamp(open) * SAFE.OPEN, c = Math.cos(th), sn = Math.sin(th), gx = DOOR_W * .11 * sn, gy = DOOR_H * .06 * sn, X = SAFE.hingeX + DOOR_W * c;
  return { th, Q: [[SAFE.hingeX, SAFE.y0], [X, SAFE.y0 - gy], [X, SAFE.y1 + gy], [SAFE.hingeX, SAFE.y1]], edge: X, gx, sn, c };
}
// точка на лице дверцы (u, v 0..1) при открытии -> плейт: штурвал (.5, .66), край (.96, .66)
export const doorPt = (open, u, w) => ACT.homography(doorQuad(open).Q)(u, w);
function doorFace(x, w, h, turn) {
  const g = x.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#45434a'); g.addColorStop(.5, '#302e34'); g.addColorStop(1, '#232126'); x.fillStyle = g; x.fillRect(0, 0, w, h);
  const L = x.createRadialGradient(0, 0, 0, 0, 0, w * 1.3); L.addColorStop(0, 'rgba(255,190,110,.16)'); L.addColorStop(1, 'rgba(255,190,110,0)'); x.fillStyle = L; x.fillRect(0, 0, w, h);   // тёплый свет бра слева
  x.lineWidth = 5; x.strokeStyle = '#0e0f12'; x.strokeRect(2.5, 2.5, w - 5, h - 5);
  x.lineWidth = 3.5; x.strokeStyle = '#b8863a'; x.strokeRect(16, 16, w - 32, h - 32); x.strokeStyle = 'rgba(0,0,0,.6)'; x.strokeRect(24, 24, w - 48, h - 48);
  for (let i = 0; i < 4; i++) for (const yy of [12, h - 12]) ell(x, 22 + i * (w - 44) / 3, yy, 4.5, 4.5, '#b88a40', '#141014', 1.5);
  for (let i = 1; i < 6; i++) for (const xx of [12, w - 12]) ell(x, xx, i * h / 6, 4.5, 4.5, '#b88a40', '#141014', 1.5);
  const dx = w * .5, dy = h * .43;                                                         // латунный лимб
  ell(x, dx, dy, 34, 34, '#5a4420', '#141014', 3); ell(x, dx, dy, 28, 28, '#c9a04a', '#141014', 2.5);
  x.strokeStyle = '#3a2a10'; x.lineWidth = 2; for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8; x.beginPath(); x.moveTo(dx + Math.cos(a) * 21, dy + Math.sin(a) * 21); x.lineTo(dx + Math.cos(a) * 27, dy + Math.sin(a) * 27); x.stroke(); }
  ell(x, dx, dy, 14, 14, '#e2bc62', '#141014', 2.5);
  const hx = w * .5, hy = h * .64;                                                         // крестовина-штурвал (4 спицы с шарами)
  x.save(); x.translate(hx, hy); x.rotate(Math.PI / 4 + turn * Math.PI / 2); x.lineCap = 'round';
  for (const [col, lw] of [['#141014', 12], ['#c9a04a', 7]]) { x.strokeStyle = col; x.lineWidth = lw; for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; x.beginPath(); x.moveTo(0, 0); x.lineTo(Math.cos(a) * 46, Math.sin(a) * 46); x.stroke(); } }
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; ell(x, Math.cos(a) * 48, Math.sin(a) * 48, 7, 7, '#e2bc62', '#141014', 2); }
  ell(x, 0, 0, 16, 16, '#c9a04a', '#141014', 3); ell(x, 0, 0, 7, 7, '#e8c870', null); x.restore();
}
function doorBack(x, w, h) {                                                               // внутренняя сторона дверцы: гладкая сталь, ригели
  const g = x.createLinearGradient(0, 0, w, 0); g.addColorStop(0, '#2c3038'); g.addColorStop(1, '#1a1c22'); x.fillStyle = g; x.fillRect(0, 0, w, h);
  x.lineWidth = 5; x.strokeStyle = '#0e0f12'; x.strokeRect(2.5, 2.5, w - 5, h - 5); x.fillStyle = '#4a4e58'; for (const yy of [h * .3, h * .7]) { x.fillRect(w * .2, yy - 9, w * .7, 18); x.strokeStyle = '#0e0f12'; x.lineWidth = 2; x.strokeRect(w * .2, yy - 9, w * .7, 18); }
  x.fillStyle = '#9aa0aa'; for (const yy of [h * .3, h * .7]) x.fillRect(w * .86, yy - 6, w * .14, 12);
}
// внутренность: задняя стенка, боковины, две полки и дно; золото справа на каждой полке; ключ и снимок слева; sheet — сложенный лист у ключа
// сложенный лист PAID в сейфе (гл. 8): прислонён к задней стенке, низ — на дне, контактная тень. P — центр линии сгиба (экран), k — масштаб плейта
export const SAFE_SHEET_W = 68;
export function sheetInSafe(ctx, P, k) {
  ctx.save(); ctx.fillStyle = 'rgba(0,0,0,.45)'; ctx.beginPath(); ctx.ellipse(P[0], P[1] + 44 * k, 38 * k, 4 * k, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
  printout(ctx, P[0], P[1], SAFE_SHEET_W * k, .03, { circle: 1, paid: 1, fold: 1, foldBack: true }); }
// o.keyAt / o.sheetAt / o.photoAt — свои точки (гл. 8: дверца открыта на .85, ключ и лист правее, чтобы дверца их не закрывала); иначе SAFE
function safeInterior(ctx, v, o = {}) {
  const S = (x, y) => toS(v, [x, y]), k = v.k, { hingeX: x0, x1, y0, y1 } = SAFE, inset = 22;
  const poly = (pts, fill) => { ctx.beginPath(); pts.forEach((q, i) => { const P = S(q[0], q[1]); i ? ctx.lineTo(P[0], P[1]) : ctx.moveTo(P[0], P[1]); }); ctx.closePath(); ctx.fillStyle = fill; ctx.fill(); };
  poly([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], '#121317');
  poly([[x0 + inset, y0 + inset], [x1 - inset, y0 + inset], [x1 - inset, y1 - inset * .6], [x0 + inset, y1 - inset * .6]], '#24272e');                 // задняя стенка
  poly([[x0, y0], [x0 + inset, y0 + inset], [x0 + inset, y1 - inset * .6], [x0, y1]], '#30343c');                                                     // левая боковина (светлее — лампа слева)
  poly([[x1, y0], [x1 - inset, y0 + inset], [x1 - inset, y1 - inset * .6], [x1, y1]], '#1a1c21');
  poly([[x0, y0], [x1, y0], [x1 - inset, y0 + inset], [x0 + inset, y0 + inset]], '#0e0f12');
  const floors = [...SAFE.shelves, y1];
  for (const fy of floors) { poly([[x0 + inset, fy - 8], [x1 - inset, fy - 8], [x1, fy], [x0, fy]], '#3e434d'); if (fy !== y1) poly([[x0, fy], [x1, fy], [x1, fy + 7], [x0, fy + 7]], '#1c1e24'); }
  const bar = (cx, by, s) => { const P = S(cx, by), w = 30 * s * k, h = 11 * s * k; ctx.beginPath(); ctx.moveTo(P[0] - w / 2, P[1]); ctx.lineTo(P[0] + w / 2, P[1]); ctx.lineTo(P[0] + w * .36, P[1] - h); ctx.lineTo(P[0] - w * .36, P[1] - h); ctx.closePath();
    ctx.fillStyle = '#e8b830'; ctx.fill(); ctx.lineWidth = 1.6 * k; ctx.strokeStyle = '#6a4a10'; ctx.stroke(); ctx.fillStyle = 'rgba(255,240,180,.55)'; ctx.fillRect(P[0] - w * .3, P[1] - h * .9, w * .5, h * .22); };
  for (const fy of SAFE.shelves) { const b = fy - 6; for (const [dx, dy] of [[-17, 0], [17, 0], [0, -11]]) bar(1640 + dx, b + dy, 1); }   // золото — на двух полках (дно — ключ и лист)
  for (const fy of floors) { const L = S((x0 + x1) / 2, fy - 70); ctx.save(); ctx.globalCompositeOperation = 'screen'; const g = ctx.createRadialGradient(L[0], L[1], 0, L[0], L[1], 150 * k); g.addColorStop(0, 'rgba(255,200,110,.22)'); g.addColorStop(1, 'rgba(255,190,100,0)'); ctx.fillStyle = g; ctx.fillRect(L[0] - 150 * k, L[1] - 150 * k, 300 * k, 300 * k); ctx.restore(); }   // тёплый отсвет внутри (как на плейте)
  if (o.photo !== false) { const P = S(...(o.photoAt || SAFE.photo)); polaroid(ctx, P[0], P[1], 44 * k, -.06, dinnerPic, 1); }                          // снимок у задней стенки, верхняя полка
  const K = S(...(o.keyAt || SAFE.key)); ctx.save(); ctx.translate(K[0], K[1]); ctx.scale(1, .5); brassKey(ctx, 0, 0, .1 * k, -.08, o.glint || 0); ctx.restore();    // ключ лежит на дне
  if (o.sheet > 0) { const P = S(...(o.sheetAt || SAFE.sheet)); sheetInSafe(ctx, P, k); }   // сложенный лист прислонён к задней стенке рядом с ключом, PAID к нам
  ctx.save(); ctx.globalCompositeOperation = 'screen'; const L = S(x0 + 40, y0 + 60), g = ctx.createRadialGradient(L[0], L[1], 0, L[0], L[1], 330 * k); g.addColorStop(0, 'rgba(255,214,140,.18)'); g.addColorStop(1, 'rgba(255,200,120,0)');
  ctx.fillStyle = g; ctx.fillRect(L[0] - 330 * k, L[1] - 330 * k, 660 * k, 660 * k); ctx.restore();
}
export function safe(ctx, v, o = {}) {
  const k = v.k, S = (x, y) => toS(v, [x, y]);
  const B0 = S(1433, 140), B1 = S(1719, 572); ctx.fillStyle = '#1e2026'; ctx.fillRect(B0[0], B0[1], B1[0] - B0[0], B1[1] - B0[1]);                       // корпус (закрывает дверцу плейта)
  ctx.lineWidth = 4 * k; ctx.strokeStyle = '#0c0d10'; ctx.strokeRect(B0[0], B0[1], B1[0] - B0[0], B1[1] - B0[1]); ctx.strokeStyle = 'rgba(160,120,60,.45)'; ctx.lineWidth = 2 * k; ctx.strokeRect(B0[0] + 5 * k, B0[1] + 5 * k, B1[0] - B0[0] - 10 * k, B1[1] - B0[1] - 10 * k);
  const open = clamp(o.open || 0);
  if (open > .001) safeInterior(ctx, v, o);
  for (const yy of [262, 452]) { const P = S(1436, yy); ctx.fillStyle = '#b88a40'; ctx.strokeStyle = '#141014'; ctx.lineWidth = 2 * k; ctx.beginPath(); ctx.roundRect(P[0], P[1] - 20 * k, 12 * k, 40 * k, 3 * k); ctx.fill(); ctx.stroke(); }   // петли слева
  const D = doorQuad(open), Q = D.Q, back = D.c < 0;
  if (D.sn > .02) { const E1 = [[D.edge, Q[1][1]], [D.edge + SAFE.depth * D.sn * (back ? -1 : 1), Q[1][1] + 4], [D.edge + SAFE.depth * D.sn * (back ? -1 : 1), Q[2][1] - 4], [D.edge, Q[2][1]]];   // торец дверцы
    ctx.beginPath(); E1.forEach((q, i) => { const P = S(q[0], q[1]); i ? ctx.lineTo(P[0], P[1]) : ctx.moveTo(P[0], P[1]); }); ctx.closePath(); ctx.fillStyle = '#4a4e58'; ctx.fill(); ctx.lineWidth = 2.5 * k; ctx.strokeStyle = '#0c0d10'; ctx.stroke(); }
  ACT.quad(ctx, v, Q, DOOR_W, DOOR_H, (x, w, h) => (back ? doorBack(x, w, h) : doorFace(x, w, h, o.turn || 0)), { res: Math.max(1, 1.6 * k) });
  if (ACT.tlOn()) ACT.track(ctx, 'safeDoor', S((Q[0][0] + Q[1][0]) / 2, (Q[0][1] + Q[2][1]) / 2), 'placed');
}
// ведущий. h = { keys, look, lean, tilt, feet, view, facing, turn (доворот лица), pose (ноги/качание шага act.walk), swing (кисти маха act.walk),
//   R/L: { k, to } — кисть к точке плейта (не дальше длины руки), heldR/heldL(ctx, P, s, info) — предмет в кисти (act.held: info.a — угол предплечья),
//   grip: { L|R: 'fist'|'point'|'pinch'|'open' } — форма кисти (пальцы), finger: 'L'|'R' (старый поднятый палец), hatTip, noL/noR }
function host(ctx, v, t, T, h) {
  const S = M.spec, p = act(t, h.keys || TALKKEYS), F = h.feet || CFG.feet;
  p.bob = (p.bob || 0) * .4; p.sq = (p.sq || 0) * .4; p.lean = (p.lean || 0) * .5 + (h.lean || 0); p.tilt = (p.tilt || 0) * .7 + (h.tilt || 0);
  p.blink = blinkAt(t, 3); p.look = h.look || p.look || [0, 0];
  if (h.view) { p.view = h.view; p.facing = h.facing ?? 1; }
  if (h.turn) p.turn = h.turn;
  if (h.legs) p.legs = h.legs;                                       // шаг (gait 'walk'): ноги из походки движка
  if (h.pose) Object.assign(p, h.pose);                               // act.walk: ноги, качание корпуса
  p.mouth = mouth('HOST', T, h.rest || 'smile', 5);
  const shR = shoulder(S, 1), shL = shoulder(S, -1), AL = S.rig.armL * .985, req = {};
  const reach = (sh, q) => { const d = Math.hypot(q[0] - sh[0], q[1] - sh[1]); return d > AL ? [sh[0] + (q[0] - sh[0]) * AL / d, sh[1] + (q[1] - sh[1]) * AL / d] : q; };
  const sw = h.swing || [null, null];
  const aim = (side, m, sh) => { const rest = sw[side < 0 ? 0 : 1] || restHand(S, side); if (!(m && m.k > .001)) return rest; const r = arcHand(sh, rest, figPt(m.to, F), m.k); req[side] = r; return reach(sh, r); };
  const R = aim(1, h.R, shR), L = aim(-1, h.L, shL);
  p.arms = [h.noL ? null : { to: L, w: 11 }, h.noR ? null : { to: R, w: 11 }];
  p.hatTip = h.hatTip || 0;
  fig(ctx, M, p, v, F, CFG.fs, 'feet');
  const handS = q => toS(v, toPlate(S, F, CFG.fs, bodyPt(S, p, q), 'feet'));
  const hr = handS(R), hl = handS(L), s = CFG.fs * v.k;
  const er = handS(elbowIK(shR, R, S.rig.armL, 1).e), el = handS(elbowIK(shL, L, S.rig.armL, -1).e);
  const aR = Math.atan2(hr[1] - er[1], hr[0] - er[0]), aL = Math.atan2(hl[1] - el[1], hl[0] - el[0]);
  const ok = side => !req[side] || Math.hypot(req[side][0] - (side < 0 ? L : R)[0], req[side][1] - (side < 0 ? L : R)[1]) < 2;
  const gr = h.grip || {};
  if (h.heldL && !h.noL) h.heldL(ctx, hl, s, { a: aL, e: el, side: -1, s, reach: ok(-1) });
  if (h.heldR && !h.noR) h.heldR(ctx, hr, s, { a: aR, e: er, side: 1, s, reach: ok(1) });
  for (const [q, a, g, no] of [[hl, aL, gr.L, h.noL], [hr, aR, gr.R, h.noR]]) { if (no) continue;
    if (g) ACT.handShape(ctx, q, 12 * s, a, g, S.colors.ink); else ell(ctx, q[0], q[1], 12 * s, 12 * s, S.colors.ink, null); }
  if (h.finger) { const q = h.finger === 'L' ? hl : hr; finger(ctx, q, s, h.fingerK ?? 1); }
  for (const q of [h.noR ? null : hr, h.noL ? null : hl]) if (q) handRim(ctx, q, s);
  const head = handS([S.head.x || 0, S.head.y]);
  if (ACT.tlOn()) { const Fs = toS(v, F); ACT.tl({ k: 'p', name: 'host', sp: 'HOST', view: p.view || 'front', facing: p.facing || 1, head: ACT.scr(ctx, head), r: 134 * s, feet: ACT.scr(ctx, Fs),
    hl: ACT.scr(ctx, hl), hr: ACT.scr(ctx, hr), reqL: req[-1] ? ACT.scr(ctx, handS(req[-1])) : null, reqR: req[1] ? ACT.scr(ctx, handS(req[1])) : null, heldL: !!h.heldL, heldR: !!h.heldR, pin: 'feet', walk: !!h.swing }); }
  return { p, hr, hl, er, el, aR, aL, sr: handS(shR), sl: handS(shL), s, head };
}
// поднятый указательный палец над кистью-точкой (жест «внимание»)
export function finger(ctx, q, s, k = 1) { if (k <= 0) return; ctx.save(); ctx.lineCap = 'round'; ctx.strokeStyle = M.spec.colors.ink; ctx.lineWidth = 8 * s; ctx.beginPath(); ctx.moveTo(q[0], q[1] - 6 * s); ctx.lineTo(q[0] + 2 * s, q[1] - (6 + 26 * k) * s); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,214,150,.55)'; ctx.lineWidth = 2.5 * s; ctx.beginPath(); ctx.moveTo(q[0] - 3 * s, q[1] - 8 * s); ctx.lineTo(q[0] - 1.5 * s, q[1] - (6 + 24 * k) * s); ctx.stroke(); ctx.restore(); }
// кисть-точка на тёмном столе почти не видна: мягкая светлая линия по стороне лампы (как на трубке руки)
function handRim(ctx, q, s) { ctx.save(); ctx.lineCap = 'round'; ctx.strokeStyle = 'rgba(255,214,150,.6)'; ctx.lineWidth = 3.2 * s; ctx.beginPath(); ctx.arc(q[0], q[1], 9 * s, Math.PI * 1.05, Math.PI * 1.75); ctx.stroke(); ctx.restore(); }
function bodyPt(S, p, q) { let [x, y] = q; const hy = S.rig.hipY, lean = p.lean || 0, hipDy = (p.bob || 0) + (p.sq || 0) * 60 * (S.u ?? 1); y -= hy; x *= 1 + (p.sq || 0) * .6; y *= 1 - (p.sq || 0); const c = Math.cos(lean), s = Math.sin(lean); return [x * c - y * s, x * s + y * c + hy + hipDy]; }
// лампа: до включения кабинет в полутьме (одно затемнение за всё время, без пилы)
function lampState(ctx, v, k) {
  if (k >= 1) return; const d = 1 - k;
  ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = `rgba(${Math.round(255 - 170 * d)},${Math.round(255 - 165 * d)},${Math.round(255 - 140 * d)},1)`; ctx.fillRect(0, 0, W, H); ctx.restore();
}
export function lampFlare(ctx, v, k) { if (k <= .01) return; const P = toS(v, CFG.lamp); ctx.save(); ctx.globalCompositeOperation = 'screen'; const r = 420 * v.k, g = ctx.createRadialGradient(P[0], P[1] + 40 * v.k, 0, P[0], P[1] + 40 * v.k, r);
  g.addColorStop(0, `rgba(255,240,170,${.6 * k})`); g.addColorStop(.4, `rgba(220,255,170,${.22 * k})`); g.addColorStop(1, 'rgba(200,255,160,0)'); ctx.fillStyle = g; ctx.fillRect(P[0] - r, P[1] - r, r * 2, r * 2); ctx.restore(); }
// чистая вставка «рука входит в кадр»: зелёный рукав (жилет-костюм ведущего) с белой манжетой от края кадра, кисть-точка (из L001).
// to — точка кисти (плейт), from — откуда входит рукав (экран, за краем кадра), k — масштаб кисти как у фигуры (CFG.fs·v.k)
export function insertHand(ctx, v, to, from, k = CFG.fs * v.k, held) {
  const P = toS(v, to), r = 12 * k, dx = P[0] - from[0], dy = P[1] - from[1], l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l, nx = -uy, ny = ux;
  const C = [P[0] - ux * r * 1.05, P[1] - uy * r * 1.05], w0 = 17 * k, w1 = 13.5 * k, ink = M.spec.colors.ink;
  ctx.save(); ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(from[0] + nx * w0, from[1] + ny * w0); ctx.lineTo(C[0] + nx * w1, C[1] + ny * w1); ctx.lineTo(C[0] - nx * w1, C[1] - ny * w1); ctx.lineTo(from[0] - nx * w0, from[1] - ny * w0); ctx.closePath();
  const g = ctx.createLinearGradient(C[0] + nx * w1, C[1] + ny * w1, C[0] - nx * w1, C[1] - ny * w1); g.addColorStop(0, '#4FA274'); g.addColorStop(.45, '#2C6E4A'); g.addColorStop(1, '#143A26');
  ctx.fillStyle = g; ctx.fill(); ctx.lineWidth = 3.5 * k; ctx.strokeStyle = ink; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(from[0] + nx * w0 * .45 + ux * 40 * k, from[1] + ny * w0 * .45 + uy * 40 * k); ctx.lineTo(C[0] + nx * w1 * .45 - ux * 8 * k, C[1] + ny * w1 * .45 - uy * 8 * k); ctx.lineWidth = 2.5 * k; ctx.strokeStyle = 'rgba(20,58,38,.8)'; ctx.stroke();
  const c0 = [C[0] - ux * 9 * k, C[1] - uy * 9 * k], cw = w1 * .92;
  ctx.beginPath(); ctx.moveTo(c0[0] + nx * cw, c0[1] + ny * cw); ctx.lineTo(C[0] + ux * 4 * k + nx * cw * .9, C[1] + uy * 4 * k + ny * cw * .9); ctx.lineTo(C[0] + ux * 4 * k - nx * cw * .9, C[1] + uy * 4 * k - ny * cw * .9); ctx.lineTo(c0[0] - nx * cw, c0[1] - ny * cw); ctx.closePath();
  ctx.fillStyle = '#FBF8F2'; ctx.fill(); ctx.lineWidth = 3 * k; ctx.strokeStyle = ink; ctx.stroke();
  if (held) held(ctx, P, k);
  ell(ctx, P[0], P[1], r, r, ink, null); handRim(ctx, P, k);
  ctx.restore(); return P;
}
// ВСТАВКА «стол сверху под углом» (та же столешница, что на общем: тёплое дерево, свет лампы слева сверху, передняя кромка и пол внизу).
// o = { Q — 4 угла столешницы на экране (по часовой с лев. верх.), w, h — её размер (см), edgeH — высота кромки (px), base — латунное основание лампы
//   [x, y, r] (экран) | null, watch — карманные часы [x, y, r] | null } -> plane (act.plane в экранных координатах: item(ctx, null, …))
export function deskInsert(ctx, o) {
  const Q = o.Q, pl = ACT.plane(Q, o.w, o.h), eh = o.edgeH ?? 70;
  ctx.fillStyle = '#140a08'; ctx.fillRect(0, 0, W, H);
  const fl = ctx.createLinearGradient(0, Math.max(Q[2][1], Q[3][1]), 0, H); fl.addColorStop(0, '#24120a'); fl.addColorStop(1, '#0c0605'); ctx.fillStyle = fl; ctx.fillRect(0, Math.max(Q[2][1], Q[3][1]), W, H);
  ctx.beginPath(); ctx.moveTo(...Q[3]); ctx.lineTo(...Q[2]); ctx.lineTo(Q[2][0], Q[2][1] + eh); ctx.lineTo(Q[3][0], Q[3][1] + eh); ctx.closePath();
  const eg = ctx.createLinearGradient(0, Q[3][1], 0, Q[3][1] + eh); eg.addColorStop(0, '#c86a2c'); eg.addColorStop(.12, '#7a3a1a'); eg.addColorStop(1, '#3a1a0c'); ctx.fillStyle = eg; ctx.fill();
  pl.draw(ctx, null, (x, w, h) => { const g = x.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#8a4a22'); g.addColorStop(1, '#4a2410'); x.fillStyle = g; x.fillRect(0, 0, w, h);
    x.strokeStyle = 'rgba(40,16,6,.35)'; x.lineWidth = .18; for (let i = 0; i < 26; i++) { const y = (i + .5) * h / 26; x.beginPath(); x.moveTo(0, y); for (let q = 0; q <= 40; q++) x.lineTo(q * w / 40, y + Math.sin(q * .7 + i * 1.9) * .35 + Math.sin(q * .21 + i) * .5); x.stroke(); }
    const L = x.createRadialGradient(w * .12, h * .1, 0, w * .12, h * .1, w * .9); L.addColorStop(0, 'rgba(255,190,90,.55)'); L.addColorStop(.5, 'rgba(255,160,70,.18)'); L.addColorStop(1, 'rgba(255,150,60,0)'); x.fillStyle = L; x.fillRect(0, 0, w, h); }, { res: Math.max(.5, 1920 / o.w) });
  ctx.strokeStyle = 'rgba(255,190,110,.6)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(...Q[3]); ctx.lineTo(...Q[2]); ctx.stroke();
  if (o.base) { const [x, y, r] = o.base; ctx.save(); ctx.translate(x, y); ctx.scale(1, .42); const g = ctx.createRadialGradient(-r * .3, -r * .3, 0, 0, 0, r); g.addColorStop(0, '#ffe39a'); g.addColorStop(1, '#a8741c'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = '#141014'; ctx.stroke(); ctx.restore(); }
  if (o.watch) { const [x, y, r] = o.watch; ctx.save(); ctx.translate(x, y); ctx.scale(1, .5); ell(ctx, 0, 0, r, r, '#e8c04a', '#141014', 5); ell(ctx, 0, 0, r * .78, r * .78, '#fffbea', '#141014', 3); ctx.strokeStyle = '#141014'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -r * .55); ctx.moveTo(0, 0); ctx.lineTo(r * .4, r * .1); ctx.stroke(); ctx.restore(); }
  return pl;
}
// рука ведущего во вставке: та же рука-линия тушью и кисть (с пальцами), что на общем плане (act.insertArm с рисунком ведущего)
export const hostArm = (ctx, o) => ACT.insertArm(ctx, { C: M, ...o });
// блик-звёздочка (отсвет латуни / лампы): центр P (экран), радиус R, k 0..1
export function sparkle(ctx, P, R, k) { if (k <= .01) return; ctx.save(); ctx.globalCompositeOperation = 'screen'; const g = ctx.createRadialGradient(P[0], P[1], 0, P[0], P[1], R);
  g.addColorStop(0, `rgba(255,246,210,${.9 * k})`); g.addColorStop(.3, `rgba(255,214,130,${.4 * k})`); g.addColorStop(1, 'rgba(255,200,110,0)'); ctx.fillStyle = g; ctx.fillRect(P[0] - R, P[1] - R, R * 2, R * 2);
  ctx.fillStyle = `rgba(255,252,235,${k})`; for (let i = 0; i < 4; i++) { ctx.save(); ctx.translate(P[0], P[1]); ctx.rotate(i * Math.PI / 2 + .35); ctx.beginPath(); ctx.moveTo(0, -R * .8 * k); ctx.lineTo(R * .05, 0); ctx.lineTo(-R * .05, 0); ctx.closePath(); ctx.fill(); ctx.restore(); }
  ctx.restore(); }
export const holdK = (t, t0, t1, rise = .3, fall = .3) => t < t0 ? 0 : t < t0 + rise ? E.outBack(clamp((t - t0) / rise)) : t < t1 ? 1 : t < t1 + fall ? 1 - E.inOutCubic(clamp((t - t1) / fall)) : 0;

// ---------- сейф (как в финале L001, shots/ch10.js) ----------
// закрытый сейф на общем/среднем: полотно дверцы плейта растянуто до правого края проёма, штурвал поверх (turn), снимок на дверце.
// open 0..1 — дверца открывается (полотно сужается обратно к нарисованной на плейте открытой дверце; 1 — как на плейте)
export function safeClosed(ctx, v, o = {}) {
  const a = A(); if (!a) return; const { door: [x0, y0, w0, h0], to, handle, photo } = CFG.safe, open = clamp(o.open || 0);
  if (open >= .999) return;
  const wNow = lerp(to, w0, E.inOutCubic(open)), P0 = toS(v, [x0, y0]), P1 = toS(v, [x0 + wNow, y0 + h0]);
  if (open > 0) { const Q0 = toS(v, [x0 + w0, y0]), Q1 = toS(v, [x0 + to, y0 + h0]); ctx.fillStyle = '#0c0a0c'; ctx.fillRect(Q0[0], Q0[1], Q1[0] - Q0[0], Q1[1] - Q0[1]); ctx.drawImage(a.plate, x0 + w0, y0, to - w0, h0, Q0[0], Q0[1], Q1[0] - Q0[0], Q1[1] - Q0[1]); }
  ctx.drawImage(a.plate, x0, y0, w0, h0, P0[0], P0[1], P1[0] - P0[0], P1[1] - P0[1]);
  const hx = x0 + (handle[0] - x0) * wNow / w0, C = toS(v, [hx, handle[1]]), r = 50 * v.k * (wNow / to);
  ctx.save(); ctx.translate(C[0], C[1]); ctx.scale(wNow / to, 1); ctx.fillStyle = '#2a3038'; ctx.strokeStyle = '#141014'; ctx.lineWidth = 4 * v.k; ctx.beginPath(); ctx.arc(0, 0, 50 * v.k, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.rotate((o.turn || 0) * 1.3); ctx.strokeStyle = '#c9a54a'; ctx.lineWidth = 9 * v.k; ctx.lineCap = 'round'; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(i * 2.09) * 47 * v.k, Math.sin(i * 2.09) * 47 * v.k); ctx.stroke(); }
  ell(ctx, 0, 0, 12 * v.k, 12 * v.k, '#c9a54a', '#141014', 3 * v.k); ctx.restore();
  if (o.photo !== false && open < .3) { const px = x0 + (photo[0] - x0) * wNow / to, P = toS(v, [px, photo[1]]); polaroid(ctx, P[0], P[1], 92 * v.k * (wNow / to), .08, dinnerPic, 1); }
}
// вставка: внутренность сейфа — стальные стенки, полка, золото справа, снимок «Дженсен + Алиса» у стенки, латунный ключ L001 на полу сейфа.
// key: { at:[x,y] экрана, a, glint } | false; sheet — лист рядом с ключом ({...printout, at, a, w})
export const SAFE_KEY = [1010, 700, .55, -.12];   // где лежит ключ (финал L001 — тот же кадр)
export function safeInside(ctx, t, o = {}) {
  const g = ctx.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#3a4048'); g.addColorStop(1, '#16191e'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#22262c'; ctx.beginPath(); ctx.moveTo(240, 160); ctx.lineTo(1680, 160); ctx.lineTo(1480, 300); ctx.lineTo(440, 300); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#2c3138'; ctx.fillRect(440, 300, 1040, 460); ctx.strokeStyle = '#0c0d10'; ctx.lineWidth = 6; ctx.strokeRect(440, 300, 1040, 460);
  ctx.fillStyle = '#4a4f58'; ctx.beginPath(); ctx.moveTo(240, 900); ctx.lineTo(1680, 900); ctx.lineTo(1480, 760); ctx.lineTo(440, 760); ctx.closePath(); ctx.fill(); ctx.stroke();
  for (let i = 0; i < 3; i++) { ctx.save(); ctx.translate(1250 + i * 70, 720 - i * 18); ctx.fillStyle = '#e8b830'; ctx.strokeStyle = '#6a4a10'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-60, 30); ctx.lineTo(60, 30); ctx.lineTo(44, -14); ctx.lineTo(-44, -14); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore(); }
  polaroid(ctx, 700, 520, 400, -.06, dinnerPic, 1);
  if (o.key !== false) { const k = o.key || {}; brassKey(ctx, SAFE_KEY[0], SAFE_KEY[1], SAFE_KEY[2], SAFE_KEY[3], k.glint || 0); }
  if (o.sheet) { const s = o.sheet; printout(ctx, s.at[0], s.at[1], s.w || 300, s.a ?? .06, s); }
  ctx.save(); ctx.globalCompositeOperation = 'screen'; const L = ctx.createRadialGradient(300, 200, 0, 300, 200, 1300); L.addColorStop(0, 'rgba(255,214,140,.28)'); L.addColorStop(1, 'rgba(255,200,120,0)'); ctx.fillStyle = L; ctx.fillRect(0, 0, W, H); ctx.restore();
}
// дверца сейфа во весь кадр (вставка): cl 0..1 — доля закрытия (0 — открыта, уехала влево; 1 — закрыта); turn — штурвал
export function safeDoor(ctx, cl, turn = 0) {
  if (cl <= 0) return; const w = W * cl; ctx.save(); ctx.beginPath(); ctx.rect(0, 0, w, H); ctx.clip(); ctx.translate(w - W, 0);
  const g = ctx.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#4a525c'); g.addColorStop(1, '#22272e'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = '#0c0d10'; ctx.lineWidth = 14; ctx.strokeRect(60, 60, W - 120, H - 120); ctx.strokeStyle = 'rgba(255,255,255,.12)'; ctx.lineWidth = 6; ctx.strokeRect(80, 80, W - 160, H - 160);
  ctx.fillStyle = '#7a828c'; ctx.strokeStyle = '#0c0d10'; ctx.lineWidth = 3; for (let i = 0; i < 14; i++) for (const yy of [110, H - 110]) { ctx.beginPath(); ctx.arc(140 + i * (W - 280) / 13, yy, 11, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); }
  for (const yy of [H * .25, H * .75]) { ctx.fillStyle = '#5a626c'; ctx.beginPath(); ctx.roundRect(W - 70, yy - 70, 90, 140, 12); ctx.fill(); ctx.stroke(); }
  const cx = W * .42, cy = H * .5; ctx.lineCap = 'round';
  for (const [col, lw, r] of [['#141014', 34, 190], ['#c9a54a', 22, 185]]) { ctx.strokeStyle = col; ctx.lineWidth = lw; for (let i = 0; i < 3; i++) { const a = -Math.PI / 2 + i * 2.094 + turn * 1.3; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); ctx.stroke(); if (col !== '#141014') ell(ctx, cx + Math.cos(a) * 190, cy + Math.sin(a) * 190, 26, 26, '#d9b24a', '#141014', 5); } }
  ell(ctx, cx, cy, 52, 52, '#d9b24a', '#141014', 6);
  const dx = W * .7, dy = H * .5; ell(ctx, dx, dy, 110, 110, '#2a3038', '#141014', 8); ell(ctx, dx, dy, 84, 84, '#c9c4b8', '#141014', 5);
  ctx.strokeStyle = '#141014'; ctx.lineWidth = 4; for (let i = 0; i < 24; i++) { const a = i * Math.PI / 12; ctx.beginPath(); ctx.moveTo(dx + Math.cos(a) * 70, dy + Math.sin(a) * 70); ctx.lineTo(dx + Math.cos(a) * 82, dy + Math.sin(a) * 82); ctx.stroke(); }
  ell(ctx, dx, dy, 26, 26, '#3a4048', '#141014', 4);
  ctx.restore();
}
// ключ в кисти (правило хвата L001: ключ ≈ 2 диаметра кисти, кисть перед нижним краем кольца)
const KEY_LEN = 334;
export function keyGrip(ctx, h, s, a, glint = 0) {
  const r = 12 * s, ks = 2 * 2 * r / KEY_LEN;
  brassKey(ctx, h[0] + Math.cos(a) * r * 1.15, h[1] + Math.sin(a) * r * 1.15, ks, a, glint);
  ell(ctx, h[0], h[1], r, r, M.spec.colors.ink, null); handRim(ctx, h, s);
}
