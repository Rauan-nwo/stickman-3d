// L007 film/chars_L7.js — герои лонга «Джей Гулд и золото, 1869» (облик «Gilded 1869»; по образцу production/L006/film/chars_L6.js).
// Карикатурные стикмены со своими силуэтами, НЕ портреты (direction.md § 2):
//   gould — Джей Гулд: МАЛЕНЬКИЙ (tallK .84), густая чёрная борода по контуру лица, чёрные волосы с пробором, чёрный сюртук; сидит, камера неподвижна
//   fisk  — Джим Фиск: ТОЛСТЫЙ (body.rx ×1.42), рыжеватые кудри, усы-стрелы (нафабренные кончики вверх), жилет в клетку, БРИЛЛИАНТ в галстуке; стоит, кричит
//   grant — Улисс Грант: только СО СПИНЫ (view: 'back'), тёмно-синий мундир-сюртук, каштановый затылок; сигара — held-предмет cigar()
//   broker(i) — брокеры Gold Room: силуэты со спины/в тени (crowdFig) — без лиц
// Свет облика: gildedShade(dir, { warm }) — тёплая тень-серп (газ), cold: true — холодный утренний (кабинет Гранта).
import { HATS, ell, beanPath, elbowIK } from 'engine';
import { make as make0, hairHat as H, both, dress, beard } from './chars_L2.js';
import { person } from './chars_L2.js';
import { toS } from './staging/common.js';

const RX = 104, TAU = Math.PI * 2;
const VIEWS = { threeQuarter: .3, side: .5, back: 0 };
const offOf = (VW, p) => (VW && VIEWS[VW.view] != null ? VW.facing * VIEWS[VW.view] * 126 : 0) + ((p && p.turn) || 0) * 126;
const isBack = VW => !!VW && VW.view === 'back';
const poly = (x, pts, fill, stroke, lw) => { x.beginPath(); x.moveTo(pts[0][0], pts[0][1]); for (const p of pts.slice(1)) p.length === 4 ? x.quadraticCurveTo(p[0], p[1], p[2], p[3]) : x.lineTo(p[0], p[1]); x.closePath(); if (fill) { x.fillStyle = fill; x.fill(); } if (stroke) { x.lineWidth = lw; x.strokeStyle = stroke; x.lineJoin = 'round'; x.stroke(); } };
const path = (x, pts, w, col) => { x.beginPath(); x.moveTo(pts[0][0], pts[0][1]); for (const p of pts.slice(1)) p.length === 4 ? x.quadraticCurveTo(p[0], p[1], p[2], p[3]) : x.lineTo(p[0], p[1]); x.lineWidth = w; x.lineCap = 'round'; x.lineJoin = 'round'; x.strokeStyle = col; x.stroke(); };
export const INK = '#1a1210';

// =====================================================================================================
// ---------- СЛОИ РИГА (аудит 2026-12-01, ошибки A–E). Сигнатуры fatArms / fatLegs / walkLegs и вызовы постановки не менялись. ----------
// Постановка собирает героя так: person(only 'base') → fatArms → fatLegs. Всё, что рисуется после person(), ложилось ПОВЕРХ корпуса:
// таз брюк — тёмной «заплатой» на животе (C), руки героя, стоящего спиной, — на спине (D). Чтобы порядок слоёв был верным без правки постановки,
// герой запоминает свой корпус и голову в момент рисования (одежда cloth() и причёска HATS получают контекст с трансформом фигуры),
// а брюки и рукава обрезаются этим контуром: «под корпусом» = рисуется только снаружи контура корпуса.
//   BODY_REC / HEAD_REC — контур корпуса (bean движка) и головы в координатах канвы на момент рисования;
//   outsideBody / outsideHead — clip «всё, кроме корпуса / головы»; nearBody — корпус, под которым стоят ступни F (для fatLegs/walkLegs — им герой не передаётся).
const BODY_REC = new WeakMap(), HEAD_REC = new WeakMap(), RECENT = []; let SEQ = 0;   // SEQ — счётчик вызовов рига: брюки ищут только корпус, нарисованный только что (не из прошлого плана)
function recBody(x, B, S, VW) { const b = S.body, shift = VW && !b.views && VW.view !== 'back' ? VW.facing * B.rx * (VW.view === 'side' ? .34 : .16) : 0;   // движок сдвигает рисунок одежды в 3/4 и в профиль — контур корпуса на месте
  const r = { m: x.getTransform(), cx: B.cx - shift, cy: B.cy, rx: B.rx, ry: B.ry, n: b.n, topK: b.topK, lw: S.lw || 7, S, seq: ++SEQ }; BODY_REC.set(S, r); const i = RECENT.findIndex(q => q.S === S); if (i >= 0) RECENT.splice(i, 1); RECENT.push(r); if (RECENT.length > 24) RECENT.shift(); }
const bodyPath = (ctx, r, grow = 0) => { ctx.save(); ctx.setTransform(r.m); beanPath(ctx, r.cx, r.cy, r.rx + grow, r.ry + grow, r.n, r.topK, true); ctx.restore(); };
const devRect = ctx => { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.rect(-10, -10, ctx.canvas.width + 20, ctx.canvas.height + 20); ctx.restore(); };
const outsideBody = (ctx, r) => { ctx.beginPath(); devRect(ctx); bodyPath(ctx, r, r.lw * .5); ctx.clip('evenodd'); };   // контур корпуса (половина толщины линии снаружи) остаётся целым
const outsideHead = (ctx, h) => { ctx.beginPath(); devRect(ctx); ctx.save(); ctx.setTransform(h.m); ctx.moveTo(h.rx + 3, 0); ctx.ellipse(0, 0, h.rx + 3, h.ry + 3, 0, 0, TAU); ctx.restore(); ctx.clip('evenodd'); };
const devPt = (ctx, P) => { const m = ctx.getTransform(); return [m.a * P[0] + m.c * P[1] + m.e, m.b * P[0] + m.d * P[1] + m.f]; };
// «перед телом» = в средней части корпуса (62 % ширины): рука, висящая вдоль бока широкого сюртука, остаётся поверх
const inBody = (ctx, r, pts) => { ctx.beginPath(); ctx.save(); ctx.setTransform(r.m); beanPath(ctx, r.cx, r.cy, r.rx * .62, r.ry, r.n, r.topK, true); ctx.restore(); let n = 0; for (const P of pts) { const d = devPt(ctx, P); if (ctx.isPointInPath(d[0], d[1])) n++; } ctx.beginPath(); return n; };
function nearBody(ctx, F, s) { const f = devPt(ctx, F), m0 = ctx.getTransform(), k = Math.hypot(m0.a, m0.b) * s, now = ++SEQ;
  for (let i = RECENT.length - 1; i >= 0; i--) { const r = RECENT[i]; if (now - r.seq > 16) continue; const sc = Math.hypot(r.m.a, r.m.b), bx = r.m.a * r.cx + r.m.c * r.cy + r.m.e, by = r.m.b * r.cx + r.m.d * r.cy + r.m.f;
    if (Math.abs(bx - f[0]) < r.rx * sc * 1.6 && f[1] > by && f[1] - by < 900 * k && sc > k * .4 && sc < k * 2.5) return r; } return null; }
const cloth = fn => (x, B, S, VW) => { recBody(x, B, S, VW); x.save(); x.translate(B.cx, B.cy); x.scale(B.rx / RX, 1); fn(x, S, VW); x.restore(); };
// make(): все герои L007 — без тонких «литых» рукавов L004 (их рисовал person() целиком поверх рукавов; рукава L007 — только fatArms), ноги рига — трубки нормальной толщины
const make = (...a) => { const c = make0(...a); c.spec.litArms = false; c.spec.limbW = 26; return c; };

// ---------- свет облика «Gilded 1869» ----------
export const GILDED_LIGHT = { shade: '#6e4430', warm: '#ffc878', coldShade: '#4e5a6e', cold: '#d8e6f2' };
const shadeC = new Map();
export function gildedShade(dir, o = {}) {
  const sh = o.shade || (o.cold ? GILDED_LIGHT.coldShade : GILDED_LIGHT.shade), wm = o.warm || (o.cold ? GILDED_LIGHT.cold : GILDED_LIGHT.warm);
  const key = dir.join(',') + sh + wm + (o.k ?? '');
  if (!shadeC.has(key)) shadeC.set(key, { dir, body: { k: 0 }, head: { k: o.k ?? .42, color: sh, shiftU: 52, after: true, glow: { color: wm, k: .32 } } });
  return shadeC.get(key);
}

// ---------- лица и причёски ----------
// Гулд: волосы — отдельная шапка сверху с пробором (тёмно-каштановые, 2 тона, без блика); виски и уши открыты;
// борода — отдельная форма от ушей вниз вокруг рта (окно рта пустое: рот рисует движок — закрыт/говорит/крик), усы узкой полосой над окном
const GH = { lt: '#4a3226', dk: '#24160e' };
HATS.L7_gould = (x, Hd, S, VW, p) => { const h = S.head, rx = h.rx, ry = h.ry, of = offOf(VW, p) * (h.ry / 126), o = of * .55, om = of * 1.1;   // of — сдвиг лица движка; борода/волосы едут вместе с ним, окно рта — точно под ртом
  if (isBack(VW)) return gouldBack(x, S);
  for (const sd of [-1, 1]) { if (sd * of > 25) continue; x.beginPath(); x.ellipse(sd * (rx - 4), 8, 16, 26, 0, 0, TAU); x.fillStyle = '#e2bc9e'; x.fill(); x.lineWidth = S.lw * .6; x.strokeStyle = INK; x.stroke(); }   // уши
  // борода: внешний контур от ушей вниз; окно рта (evenodd) — рот движка виден целиком
  x.beginPath(); x.moveTo(-rx + 10, 10); x.quadraticCurveTo(-rx + 2, ry * .8, -rx * .45 + o, ry + 6); x.quadraticCurveTo(o, ry + 24, rx * .45 + o, ry + 6); x.quadraticCurveTo(rx - 2, ry * .8, rx - 10, 10);
  x.quadraticCurveTo(rx - 34, 34, om + 50, 34); x.lineTo(om - 50, 34); x.quadraticCurveTo(-rx + 34, 34, -rx + 10, 10); x.closePath();
  const outer = new Path2D(); { const q = x; } x.lineWidth = S.lw * .7; x.strokeStyle = INK; x.lineJoin = 'round'; x.stroke();   // контур только внешний
  x.ellipse(om, 56, 46, 26, 0, 0, TAU);
  const bg = x.createLinearGradient(0, 20, 0, ry + 40); bg.addColorStop(0, GH.lt); bg.addColorStop(1, GH.dk); x.fillStyle = bg; x.fill('evenodd');
  x.beginPath(); x.ellipse(om, 56, 46, 26, 0, 0, TAU); x.lineWidth = 2.5; x.strokeStyle = 'rgba(20,12,8,.35)'; x.stroke();   // мягкий край окна рта (не обводка «таблетки»)
  for (let i = 0; i < 6; i++) path(x, [[-62 + i * 25 + o, ry - 4], [-64 + i * 25 + o, ry + 16]], 2.5, 'rgba(255,230,200,.14)');
  poly(x, [[om - 46, 30], [om - 20, 20, om, 26], [om + 20, 20, om + 46, 30], [om + 20, 36, om, 32], [om - 20, 36, om - 46, 30]], GH.dk, INK, 2.5);   // усы над окном рта   // усы — над окном рта, не закрывают его
  // волосы: шапка сверху, край у висков на уровне бровей, пробор слева
  const hg = x.createLinearGradient(-rx, -ry, rx, -40); hg.addColorStop(0, GH.lt); hg.addColorStop(1, GH.dk);
  poly(x, [[-rx + 2, -30], [-rx - 6, -ry * .75, -rx * .4, -ry - 6], [0, -ry - 14, rx * .4, -ry - 6], [rx + 6, -ry * .75, rx - 2, -30], [rx - 18, -46], [om + 60, -78, om - 26, -84], [om - 34, -100], [om - 50, -82], [-rx + 18, -46]], hg, INK, S.lw * .8);
  path(x, [[om - 34, -100], [om - 40, -128]], 3, 'rgba(0,0,0,.4)');
};

// Фиск: кудри рыжеватые + усы-стрелы (кончики нафабрены и загнуты вверх, выходят за контур щёк)
function arrowStache(x, S, VW, p) { if (isBack(VW)) return; const o = offOf(VW, p), col = '#b0602c';
  for (const sd of [-1, 1]) poly(x, [[o, 30], [o + sd * 34, 22, o + sd * 70, 32], [o + sd * 104, 30, o + sd * 122, 6], [o + sd * 118, 30, o + sd * 80, 44], [o + sd * 34, 46, o, 40]], col, INK, 3);   // под носом, над ртом (рот движка ~y 50)
  path(x, [[o - 50, 30], [o - 16, 26]], 2.5, 'rgba(255,230,180,.45)');
}
const fiskFront = H({ style: 'curly', light: '#d88a4a', mid: '#a85a28', dark: '#5a2a10', gloss: .3 }, arrowStache);
HATS.L7_fisk = (x, Hd, S, VW, p) => isBack(VW) ? fiskBack(x, S) : fiskFront(x, Hd, S, VW, p);
// Грант со спины: затылок телесный, короткая стрижка до линии затылка (кромка над шеей), маленькие уши телесного цвета
const grantFront = H({ style: 'part', light: '#7a5a3c', mid: '#4a3220', dark: '#20140c', gloss: .15 });
const SKIN = '#c49a78', SKIN_LO = '#8a6448';
HATS.L7_grant = (x, Hd, S, VW, p) => { if (!isBack(VW)) return grantFront(x, Hd, S, VW, p);
  const h = S.head, rx = h.rx, ry = h.ry;
  for (const sd of [-1, 1]) { x.beginPath(); x.ellipse(sd * (rx - 2), 4, 13, 24, sd * .15, 0, TAU); x.fillStyle = SKIN; x.fill(); x.lineWidth = S.lw * .6; x.strokeStyle = INK; x.stroke(); }
  x.save(); x.beginPath(); x.ellipse(0, 0, rx - 1, ry - 1, 0, 0, TAU); x.clip();
  const sk = x.createLinearGradient(0, 0, 0, ry); sk.addColorStop(0, SKIN); sk.addColorStop(1, SKIN_LO); x.fillStyle = sk; x.fillRect(-rx, -ry, rx * 2, ry * 2);   // шея/затылок кожей, не белым
  const g = x.createLinearGradient(-130, -160, 120, 60); g.addColorStop(0, '#8a6a48'); g.addColorStop(.5, '#5a3c26'); g.addColorStop(1, '#2a1a10');
  poly(x, [[-rx - 10, 80], [-rx - 10, -ry - 10], [rx + 10, -ry - 10], [rx + 10, 80], [rx - 20, 96], [80, 100], [56, 92], [40, 106], [20, 96], [0, 104], [-20, 96], [-40, 106], [-56, 92], [-80, 100], [-rx + 20, 96]], g, null);   // линия роста волос неровная, прядями
  for (let i = 0; i < 16; i++) { const a = -110 + i * 14; path(x, [[a, -110 + (i % 3) * 14], [a + 6, -20 + (i % 2) * 14], [a + 2, 50 + (i % 3) * 8]], 3, 'rgba(0,0,0,.28)'); }
  path(x, [[-26, 100], [-24, 126]], 3, 'rgba(0,0,0,.25)'); path(x, [[26, 100], [24, 126]], 3, 'rgba(0,0,0,.25)');   // шея (две жилы)
  path(x, [[-70, -100], [-20, -122, 40, -112]], 6, 'rgba(255,255,255,.18)');
  x.restore();
  x.beginPath(); x.ellipse(0, 0, rx - 1, ry - 1, 0, 0, TAU); x.lineWidth = S.lw; x.strokeStyle = INK; x.stroke();
};
// Гулд и Фиск со спины — тем же способом, что Грант: уши и затылок кожей, волосы до неровной линии роста, пряди, шея; контур головы поверх.
// cols — 3 тона волос (свет сверху-слева); part — пробор по центру затылка (пряди расходятся от него); beard — цвет бороды: её край виден по бокам челюсти;
// curly — кудри: завитки внутри, фестоны по контуру макушки и по линии роста
const backHair = ({ cols, part, beard, curly }) => (x, S) => { const h = S.head, rx = h.rx, ry = h.ry, kx = rx / 136, ky = ry / 126;
  const g = x.createLinearGradient(-130 * kx, -160 * ky, 120 * kx, 60 * ky); g.addColorStop(0, cols[0]); g.addColorStop(.5, cols[1]); g.addColorStop(1, cols[2]);
  if (beard) for (const sd of [-1, 1]) poly(x, [[sd * (rx - 8), 24 * ky], [sd * (rx + 24), 62 * ky, sd * rx * .62, ry * .86], [sd * rx * .7, 40 * ky, sd * (rx - 8), 24 * ky]], beard, INK, S.lw * .6);   // край бороды за челюстью
  for (const sd of [-1, 1]) { x.beginPath(); x.ellipse(sd * (rx - 2), 4, 13, 24, sd * .15, 0, TAU); x.fillStyle = SKIN; x.fill(); x.lineWidth = S.lw * .6; x.strokeStyle = INK; x.stroke(); }
  if (curly) for (let i = 0; i < 10; i++) { const a = -Math.PI + .2 + i * (Math.PI - .4) / 9; x.beginPath(); x.arc(Math.cos(a) * rx * .95, Math.sin(a) * ry * .95, 25 * kx, 0, TAU); x.fillStyle = g; x.fill(); x.lineWidth = S.lw * .8; x.strokeStyle = INK; x.stroke(); }   // кудри выходят за контур макушки
  x.save(); x.beginPath(); x.ellipse(0, 0, rx - 1, ry - 1, 0, 0, TAU); x.clip();
  const sk = x.createLinearGradient(0, 0, 0, ry); sk.addColorStop(0, SKIN); sk.addColorStop(1, SKIN_LO); x.fillStyle = sk; x.fillRect(-rx, -ry, rx * 2, ry * 2);
  if (curly) { const pts = [[-rx - 10, 70 * ky], [-rx - 10, -ry - 10], [rx + 10, -ry - 10], [rx + 10, 70 * ky]]; for (let k = 0; k < 8; k++) { const x1 = rx - (k + 1) * rx / 4; pts.push([x1 + rx / 8, (112 + (k % 2) * 10) * ky, x1, 84 * ky]); } poly(x, pts, g, null);
    for (let r = 0; r < 6; r++) for (let c = 0; c < 8; c++) { const cx = (-126 + c * 36 + (r % 2) * 18) * kx, cy = (-104 + r * 34) * ky, a0 = (r * 2.3 + c * 1.7) % TAU;
      x.beginPath(); x.arc(cx, cy, 15 * kx, a0, a0 + 4.2); x.lineWidth = 3; x.lineCap = 'round'; x.strokeStyle = 'rgba(40,14,4,.34)'; x.stroke();
      x.beginPath(); x.arc(cx + 2, cy + 2, 9 * kx, a0 + 3.4, a0 + 5); x.lineWidth = 2.5; x.strokeStyle = 'rgba(255,214,160,.26)'; x.stroke(); } }
  else { poly(x, [[-rx - 10, 76 * ky], [-rx - 10, -ry - 10], [rx + 10, -ry - 10], [rx + 10, 76 * ky], [rx - 18, 94 * ky], [84 * kx, 88 * ky], [62 * kx, 102 * ky], [44 * kx, 92 * ky], [24 * kx, 106 * ky], [8 * kx, 96 * ky], [0, 102 * ky], [-10 * kx, 94 * ky], [-28 * kx, 106 * ky], [-46 * kx, 94 * ky], [-60 * kx, 102 * ky], [-86 * kx, 90 * ky], [-rx + 18, 94 * ky]], g, null);
    if (part) { for (let i = -7; i <= 7; i++) { if (!i) continue; const a = i * 17 * kx, e = (60 + (Math.abs(i) % 3) * 12) * ky; path(x, [[a * .35, (-112 + Math.abs(i) * 3) * ky], [a * 1.2, -40 * ky, a * 1.05, e]], 3, 'rgba(0,0,0,.3)'); }   // пряди расходятся от пробора
      path(x, [[-2, -ry], [3, -50 * ky, 0, 44 * ky]], 5, 'rgba(0,0,0,.5)'); path(x, [[3, -ry + 8], [8, -50 * ky, 5, 36 * ky]], 2.5, 'rgba(255,220,180,.3)'); }
    else for (let i = 0; i < 16; i++) { const a = (-110 + i * 14) * kx; path(x, [[a, (-110 + (i % 3) * 14) * ky], [a + 6, (-20 + (i % 2) * 14) * ky], [a + 2, (50 + (i % 3) * 8) * ky]], 3, 'rgba(0,0,0,.28)'); } }
  path(x, [[-26 * kx, 104 * ky], [-24 * kx, ry]], 3, 'rgba(0,0,0,.25)'); path(x, [[26 * kx, 104 * ky], [24 * kx, ry]], 3, 'rgba(0,0,0,.25)');   // шея (две жилы)
  path(x, [[-70 * kx, -100 * ky], [-20 * kx, -122 * ky, 40 * kx, -112 * ky]], 6, 'rgba(255,255,255,.16)');
  x.restore();
  x.beginPath(); if (curly) x.ellipse(0, 0, rx - 1, ry - 1, 0, -.12, Math.PI + .12); else x.ellipse(0, 0, rx - 1, ry - 1, 0, 0, TAU); x.lineWidth = S.lw; x.strokeStyle = INK; x.stroke(); };
const gouldBack = backHair({ cols: ['#583c2c', '#30201a', '#160c08'], part: true, beard: GH.lt });
const fiskBack = backHair({ cols: ['#e29a58', '#b0602c', '#5e2c12'], curly: true });
// лысый затылок с венчиком (Бутвелл, Корбин): купол кожи, полоса волос от уха до уха, блик
const baldBack = (fr) => (x, S) => { const h = S.head, rx = h.rx, ry = h.ry;   // ревью S6: затылок читается головой (кожа, венчик прядями, уши с завитком, складки шеи), не «шлем»
  for (const sd of [-1, 1]) { x.beginPath(); x.ellipse(sd * (rx + 2), 6, 15, 27, sd * .15, 0, TAU); x.fillStyle = '#dcae8c'; x.fill(); x.lineWidth = S.lw * .6; x.strokeStyle = INK; x.stroke();
    path(x, [[sd * (rx + 3), -10], [sd * (rx + 12), 4, sd * (rx + 4), 22]], 2.5, 'rgba(120,70,50,.55)'); }
  x.save(); x.beginPath(); x.ellipse(0, 0, rx - 1, ry - 1, 0, 0, TAU); x.clip(); const sk = x.createRadialGradient(-rx * .3, -ry * .45, 10, 0, 0, rx * 1.2); sk.addColorStop(0, '#f6dcc0'); sk.addColorStop(.6, '#d9a886'); sk.addColorStop(1, '#a8745a'); x.fillStyle = sk; x.fillRect(-rx, -ry, rx * 2, ry * 2);
  const fy = k => -6 + Math.sin(k * 9) * 7;   // неровный верхний край венчика
  const pts = [[-rx - 10, -24]]; for (let k = 0; k <= 12; k++) { const xx = -rx + k * rx / 6; pts.push([xx, fy(k) + (Math.abs(xx) / rx) * -18]); } pts.push([rx + 10, -24], [rx + 10, 74], [rx * .4, 94], [-rx * .4, 94], [-rx - 10, 74]);
  const fg = x.createLinearGradient(0, -20, 0, 94); fg.addColorStop(0, fr); fg.addColorStop(1, 'rgba(60,44,34,.95)'); poly(x, pts, fg, null);
  for (let i = 0; i < 14; i++) { const a = -rx + 10 + i * (rx * 2 - 20) / 13; path(x, [[a, fy(i) - 2 - (Math.abs(a) / rx) * 16], [a + 4, 40, a - 2, 84]], 2.5, 'rgba(30,20,14,.3)'); path(x, [[a + 5, fy(i) + 6 - (Math.abs(a) / rx) * 16], [a + 8, 34]], 2, 'rgba(255,245,230,.28)'); }
  path(x, [[-34, ry - 20], [0, ry - 12, 34, ry - 20]], 3, 'rgba(110,60,40,.5)'); path(x, [[-26, ry - 8], [0, ry - 2, 26, ry - 8]], 2.5, 'rgba(110,60,40,.4)');   // складки шеи
  path(x, [[-60, -80], [-10, -104, 40, -96]], 10, 'rgba(255,250,240,.45)'); x.restore();
  x.beginPath(); x.ellipse(0, 0, rx - 1, ry - 1, 0, 0, TAU); x.lineWidth = S.lw; x.strokeStyle = INK; x.stroke(); };
// ---------- ОДНА ГОЛОВА, ОДНА ШЛЯПА (ошибка A) ----------
// Причёска движка H() в виде со спины рисует «шлем» шире и ниже головы — вторая голова поверх головы; под шляпой шапка волос H() торчала контуром из-за тульи — «вторая шляпа».
// H7(st, extra, cut): со спины — затылок внутри контура головы (backHair / baldBack), как у принятого Гранта; cut(S) — линия полей шляпы:
// волосы рисуются только НИЖЕ неё (под полями), всё выше закрывает тулья. Шляпы не сдвигаются относительно головы (ошибка B): ни поворотом лица, ни эмоцией.
const underBrim = (x, cut, S, fn) => { if (!cut) return fn(); x.save(); x.beginPath(); x.rect(-900, cut(S), 1800, 1400); x.clip(); fn(); x.restore(); };
const H7 = (st, extra, cut) => { const bf = (...a) => sideFringe({ lt: st.light, dk: st.dark, top: st.style === 'bald' ? -40 : -66, bot: 24, w: st.style === 'bald' ? 26 : 36 })(...a), front = (st.style === 'fringeBald' || st.style === 'bald') ? (x, Hd, S, VW, p) => { bf(x, S, VW, p); earsF(x, S, VW, p); } : H(st), bald = st.style === 'fringeBald' || st.style === 'bald', back = bald ? baldBack(st.mid) : backHair({ cols: [st.light, st.mid, st.dark], curly: st.style === 'curly' });
  return (x, Hd, S, VW, p) => { underBrim(x, cut, S, () => { if (!isBack(VW)) return front(x, Hd, S, VW, p); back(x, S);
      if (st.style === 'bun') { const h = S.head; x.beginPath(); x.ellipse(0, -h.ry * .86, 54, 44, 0, 0, TAU); x.fillStyle = st.mid; x.fill(); x.lineWidth = S.lw * .8; x.strokeStyle = INK; x.stroke(); path(x, [[-30, -h.ry * .86 - 14], [0, -h.ry * .86 - 26, 30, -h.ry * .86 - 14]], 3, 'rgba(255,255,255,.2)'); } });
    if (extra) extra(x, S, VW, p); }; };
// ---------- одежда 1869 ----------
// сюртук: широкие лацканы, жилет (vest), галстук-бант/шарф (cravat), булавка (pin: { col } — бриллиант с бликом), цепочка часов (chain)
const frock = ({ lapel, vest, check, cravat, shirt = '#f2ebdc', pin, chain, bow }) => cloth((x, S, VW) => {
  const ink = S.colors.ink;
  for (const sd of [-1, 1]) poly(x, [[sd * 40, -158], [sd * 118, -142], [sd * 128, -100], [sd * 96, -96]], S.body.fillRadial ? S.body.fillRadial.stops[1][1] : lapel, ink, 5);   // плечи сюртука шире корпуса
  if (isBack(VW)) { poly(x, [[-44, -168], [44, -168], [40, -138], [-40, -138]], '#f2ebdc', ink, 3); poly(x, [[-52, -150], [52, -150], [48, -118], [-48, -118]], lapel, ink, 3.5); for (const sd of [-1, 1]) path(x, [[sd * 52, -136], [sd * 96, -110, sd * 100, -60]], 3, 'rgba(0,0,0,.4)'); path(x, [[0, -118], [0, 160]], 3, 'rgba(0,0,0,.45)'); path(x, [[-60, 70], [0, 84, 60, 70]], 3, 'rgba(0,0,0,.3)'); for (const sd of [-1, 1]) ell(x, sd * 22, 78, 6, 6, '#c8a050', ink, 2); return; }
  poly(x, [[-40, -150], [40, -150], [34, 160], [-34, 160]], vest, null);
  x.save(); x.beginPath(); x.ellipse(0, 0, 104, (S.body && S.body.ry) || 230, 0, 0, TAU); x.clip(); poly(x, [[0, 168], [-64, 330], [64, 330]], '#1c181a', ink, 3); path(x, [[-104, 150], [0, 166, 104, 150]], 5, 'rgba(0,0,0,.4)'); x.restore();   // ревью v2 №4: пояс и распах пол сюртука — брюки начинаются от пояса
  if (check) { x.save(); x.beginPath(); x.rect(-40, -120, 80, 280); x.clip(); for (let k = -40; k <= 40; k += 20) path(x, [[k, -120], [k, 160]], 3, check); for (let k = -120; k <= 160; k += 22) path(x, [[-40, k], [40, k]], 3, check); x.restore(); }
  for (const py of [-40, 0, 40, 80]) ell(x, 0, py, 5, 5, '#c8a050', ink, 1.8);
  poly(x, [[-28, -152], [28, -152], [0, -104]], shirt, null);
  poly(x, [[-32, -150], [-4, -136], [-32, -118]], shirt, ink, 2.5); poly(x, [[32, -150], [4, -136], [32, -118]], shirt, ink, 2.5);   // стоячий воротник
  if (bow) { poly(x, [[-30, -160], [30, -160], [26, -136], [-26, -136]], shirt, ink, 3); poly(x, [[0, -134], [-34, -148], [-34, -118]], cravat, ink, 3); poly(x, [[0, -134], [34, -148], [34, -118]], cravat, ink, 3); ell(x, 0, -134, 8, 8, cravat, ink, 2.5); }   // стоячий воротничок + бант
  else poly(x, [[-30, -132], [30, -132], [22, -100], [0, -90], [-22, -100]], cravat, ink, 3);                                              // широкий галстук-шарф
  if (pin) { const g = x.createRadialGradient(-4, -116, 2, 0, -112, 16); g.addColorStop(0, '#ffffff'); g.addColorStop(.5, '#cfeefc'); g.addColorStop(1, '#7ab4d0');
    poly(x, [[0, -132], [14, -114], [0, -96], [-14, -114]], g, ink, 2.5); path(x, [[-6, -122], [2, -116]], 2.5, '#fff');
    for (const [a, b] of [[-26, -134], [26, -134], [0, -142]]) path(x, [[a * .7, b + 18], [a, b]], 2, 'rgba(255,255,255,.7)'); }   // искры бриллианта
  if (chain) path(x, [[-34, 20], [0, 46, 34, 20]], 3.5, '#d8b25a');
  poly(x, [[-40, -150], [-92, -136], [-66, -80], [-40, 30], [-28, -100]], lapel, ink, 4);
  poly(x, [[40, -150], [92, -136], [66, -80], [40, 30], [28, -100]], lapel, ink, 4);
  path(x, [[-84, -126], [-56, -40]], 3, 'rgba(255,220,170,.22)');
  path(x, [[-90, -60], [-100, 0, -90, 60]], 10, 'rgba(255,220,170,.1)');
});

export const gould = () => { const c = make('gould', 'L7_gould', { hair: '#141012', brow: '#141012', eye: 'dot', mouth: 'flat', body: ['#3e3638', '#1e1a1c', '#0a0809'],
  inside: frock({ lapel: '#141012', vest: '#2a2224', cravat: '#0c0a0b', chain: true, bow: true }), shoe: '#0a0809' }); c.spec.tallK = .84; c.spec.body.rx *= 1.3;
  const sh = c.spec.rig.sh; c.spec.rig = { ...c.spec.rig, sh: [[-112, sh[0][1] + 8], [112, sh[1][1] + 8]] };   // плечи рига — на плечах сюртука (шире бороды), рукав выходит из видимого плеча
  return c; };
export const fisk = () => { const c = make('fisk', 'L7_fisk', { hair: '#a85a28', brow: '#7a3a18', eye: 'dot', mouth: 'open', body: ['#8a6a8e', '#5e4064', '#2c1c30'],
  inside: frock({ lapel: '#4a2e50', vest: '#d8b86a', check: 'rgba(120,60,30,.45)', cravat: '#8a1c24', pin: true, chain: true }), shoe: '#1a1012' }); c.spec.body.rx *= 1.42; c.spec.tallK = 1.04; return c; };
export const grant = () => { const c = make('grant', 'L7_grant', { hair: '#4a3220', eye: 'dot', mouth: 'flat', body: ['#4a5a7a', '#2c3a58', '#141c2e'],
  inside: frock({ lapel: '#22304c', vest: '#22304c', cravat: '#101420' }), shoe: '#0c0e14' }); c.spec.body.rx *= 1.32; return c; };   // плечи сюртука шире головы

// жена Гранта за столом в кабинете (пишет под диктовку): гладкая причёска с пучком, тёмно-зелёное платье; маленькая, не портрет
HATS.L7_julia = H7({ style: 'bun', light: '#6a4a34', mid: '#3a2618', dark: '#1a0e08', gloss: .3 });
const gown = cloth((x, S, VW) => { const ink = S.colors.ink; if (isBack(VW)) return;
  for (const sd of [-1, 1]) poly(x, [[sd * 30, -160], [sd * 112, -146], [sd * 124, -100], [sd * 90, -96]], '#2c4a3e', ink, 4);   // плечи
  poly(x, [[-26, -172], [26, -172], [24, -144], [-24, -144]], '#f4efe4', ink, 3); path(x, [[-20, -160], [20, -160]], 2, 'rgba(0,0,0,.2)');   // воротник-стойка
  poly(x, [[-40, -144], [40, -144], [24, 40], [-24, 40]], '#335446', ink, 3);   // лиф
  for (const py of [-120, -84, -48, -12, 24]) ell(x, 0, py, 4, 4, '#c8a050', ink, 1.5);
  path(x, [[-88, -60], [-98, 0, -88, 60]], 9, 'rgba(255,255,255,.12)'); });
export const julia = () => { const c = make('julia', 'L7_julia', { hair: '#3a2618', eye: 'dot', mouth: 'flat', body: ['#4a6a5c', '#2c4a3e', '#16281f'], inside: gown, shoe: '#1a1012' }); return c; };

// ---------- рукава и брюки (общие для L007; риг движка не меняется) ----------
// fatArms(col, o)(ctx, r) — ЕДИНСТВЕННЫЕ руки героев L007, стоящих и сидящих: рукав цвета сюртука строго по суставам рига плечо → локоть → кисть
// (r — результат person(..., { only: 'base' }): родные тонкие руки рига не рисуются), манжета, светлая кисть. Своих плечевых точек и форм нет.
// o.w — толщина (28–30), o.held — индекс руки с предметом, o.heldDraw(ctx, кисть, s) — предмет поверх кисти.
// Светлый рукав (рубаха клерка, телеграфиста, фермера — аудит: выходил тонкой белой палкой): на 30 % толще (только штатные толщины ≤ 40), контур жирнее,
// полоса собственной тени по нижней/правой стороне (свет сверху-слева), складки у локтя, манжета с пуговицей. Тёмные рукава — без изменений.
const hexLum7 = c => { const m = /^#([0-9a-f]{6})$/i.exec(c || ''); if (!m) return 0; const n = parseInt(m[1], 16); return (.299 * (n >> 16) + .587 * ((n >> 8) & 255) + .114 * (n & 255)) / 255; };
const darker = (c, k) => { const n = parseInt(c.slice(1), 16); return `rgb(${Math.round((n >> 16) * k)},${Math.round(((n >> 8) & 255) * k * .96)},${Math.round((n & 255) * k * .9)})`; };
// ПОРЯДОК СЛОЁВ РУК (ошибка D) — правило рига, постановка его не задаёт:
//   вид со спины: рука, работающая ПЕРЕД телом (кисть или предплечье проецируются на корпус), рисуется «под корпусом» — видны только части за контуром (локоть сбоку, кисть над плечом);
//                 рука вдоль тела / в сторону / назад — поверх, как раньше;
//   профиль: дальняя от камеры рука — под корпусом (кроме руки с предметом), ближняя — поверх;
//   анфас и 3/4 — поверх. Герой известен по r.S (результат person()); «руки-вставки» без героя (handIn постановки) рисуются как раньше.
const armLayers = (ctx, r, o) => { const S = r.S, rec = S && BODY_REC.get(S), view = r.p && r.p.view, out = [null, null]; if (!rec) return out;
  for (const [i, e, h] of [[0, r.el, r.hl], [1, r.er, r.hr]]) { if (!e || !h) continue;
    if (view === 'side') { if (((r.p.facing ?? 1) > 0 ? 1 : 0) === i && o.held !== i) out[i] = { rec }; }
    else if (view === 'back') { const pts = [.3, .55, .8, 1].map(k => [e[0] + (h[0] - e[0]) * k, e[1] + (h[1] - e[1]) * k]), n = inBody(ctx, rec, pts), hIn = inBody(ctx, rec, [h]);
      if (hIn || n >= 2) out[i] = { rec, head: HEAD_REC.get(S) }; } }
  return out; };
export const fatArms = (col, o = {}) => (ctx, r) => { const L = armLayers(ctx, r, o);
  for (const i of [0, 1]) { if (o.skip === i) continue; ctx.save(); if (L[i]) { outsideBody(ctx, L[i].rec); if (L[i].head) outsideHead(ctx, L[i].head); } fatArm1(col, { ...o, skip: 1 - i }, ctx, r); ctx.restore(); } };
const fatArm1 = (col, o, ctx, r) => { const s = r.s, light = hexLum7(col) > .5, w0 = Math.max(o.w ?? 28, 38),   /* ревью v2 №2: штатная толщина рукава не тоньше 38 — без рук-палок */ w = (light && w0 <= 40 ? w0 * 1.3 : w0) * s;
  if (light) { const sh = darker(col, .74);
    for (const [i, e, h] of [[0, r.el, r.hl], [1, r.er, r.hr]]) { if (o.skip === i) continue; const a = r.sh[i];
      const L = Math.hypot(h[0] - e[0], h[1] - e[1]) || 1, ux = (h[0] - e[0]) / L, uy = (h[1] - e[1]) / L, cw = [h[0] - ux * 16 * s, h[1] - uy * 16 * s];
      ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(e[0], e[1]); ctx.lineTo(cw[0], cw[1]); ctx.strokeStyle = INK; ctx.lineWidth = w + 9 * s; ctx.stroke(); ctx.strokeStyle = col; ctx.lineWidth = w; ctx.stroke();
      ctx.lineCap = 'butt';
      for (const [p0, p1] of [[a, e], [e, cw]]) { const l = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]) || 1; let nx = -(p1[1] - p0[1]) / l, ny = (p1[0] - p0[0]) / l; if (nx + ny * .8 < 0) { nx = -nx; ny = -ny; }
        ctx.strokeStyle = sh; ctx.lineWidth = w * .34; ctx.beginPath(); ctx.moveTo(p0[0] + nx * w * .31, p0[1] + ny * w * .31); ctx.lineTo(p1[0] + nx * w * .31, p1[1] + ny * w * .31); ctx.stroke();
        ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = w * .12; ctx.beginPath(); ctx.moveTo(p0[0] - nx * w * .28, p0[1] - ny * w * .28); ctx.lineTo(p1[0] - nx * w * .28, p1[1] - ny * w * .28); ctx.stroke(); }
      { const l = Math.hypot(e[0] - a[0], e[1] - a[1]) || 1, dx = (e[0] - a[0]) / l, dy = (e[1] - a[1]) / l; ctx.lineCap = 'round'; ctx.strokeStyle = 'rgba(60,40,28,.4)'; ctx.lineWidth = 2.5 * s;   // складки у локтя
        for (const k of [.82, .93]) { const m = [a[0] + (e[0] - a[0]) * k, a[1] + (e[1] - a[1]) * k]; ctx.beginPath(); ctx.moveTo(m[0] - dy * w * .42, m[1] + dx * w * .42); ctx.lineTo(m[0] + dy * w * .1 + dx * 4 * s, m[1] - dx * w * .1 + dy * 4 * s); ctx.stroke(); } }
      ctx.lineCap = 'butt'; ctx.strokeStyle = INK; ctx.lineWidth = w * .9 + 6 * s; ctx.beginPath(); ctx.moveTo(cw[0] - ux * 5 * s, cw[1] - uy * 5 * s); ctx.lineTo(cw[0] + ux * 10 * s, cw[1] + uy * 10 * s); ctx.stroke();
      ctx.strokeStyle = '#fbf8f0'; ctx.lineWidth = w * .9; ctx.beginPath(); ctx.moveTo(cw[0] - ux * 2 * s, cw[1] - uy * 2 * s); ctx.lineTo(cw[0] + ux * 7 * s, cw[1] + uy * 7 * s); ctx.stroke();
      ctx.beginPath(); ctx.arc(cw[0] + ux * 2 * s, cw[1] + uy * 2 * s, 2.6 * s, 0, TAU); ctx.fillStyle = '#8a7a5a'; ctx.fill();
      ctx.beginPath(); ctx.arc(h[0], h[1], 16 * s * (w0 > 40 ? 1 : 1.12), 0, TAU); ctx.fillStyle = o.skin || '#f2e6d8'; ctx.fill(); ctx.lineWidth = 4.5 * s; ctx.strokeStyle = INK; ctx.stroke();
      if (o.held === i && o.heldDraw) o.heldDraw(ctx, h, s);
      ctx.restore(); } return; }
  for (const [i, e, h] of [[0, r.el, r.hl], [1, r.er, r.hr]]) { if (o.skip === i) continue; const a = r.sh[i];
    const L = Math.hypot(h[0] - e[0], h[1] - e[1]) || 1, ux = (h[0] - e[0]) / L, uy = (h[1] - e[1]) / L, cw = [h[0] - ux * 16 * s, h[1] - uy * 16 * s];
    ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(e[0], e[1]); ctx.lineTo(cw[0], cw[1]); ctx.strokeStyle = INK; ctx.lineWidth = w + 6 * s; ctx.stroke(); ctx.strokeStyle = col; ctx.lineWidth = w; ctx.stroke();
    ctx.strokeStyle = 'rgba(255,230,190,.18)'; ctx.lineWidth = w * .25; ctx.beginPath(); ctx.moveTo(a[0] - 4 * s, a[1]); ctx.lineTo(e[0] - 4 * s, e[1]); ctx.stroke();
    ctx.lineCap = 'butt'; ctx.strokeStyle = INK; ctx.lineWidth = w * .82 + 5 * s; ctx.beginPath(); ctx.moveTo(cw[0] - ux * 2 * s, cw[1] - uy * 2 * s); ctx.lineTo(cw[0] + ux * 9 * s, cw[1] + uy * 9 * s); ctx.stroke();
    ctx.strokeStyle = '#f4efe4'; ctx.lineWidth = w * .82; ctx.beginPath(); ctx.moveTo(cw[0], cw[1]); ctx.lineTo(cw[0] + ux * 7 * s, cw[1] + uy * 7 * s); ctx.stroke();
    ctx.beginPath(); ctx.arc(h[0], h[1], 19 * s, 0, TAU); ctx.fillStyle = o.skin || '#f2e6d8'; ctx.fill(); ctx.lineWidth = 4.5 * s; ctx.strokeStyle = INK; ctx.stroke();
    if (o.held === i && o.heldDraw) o.heldDraw(ctx, h, s);
    ctx.restore(); } };
// ---------- armIn — ОДНА общая «рука в кадре» без героя (ревью full_v1, S1) ----------
// Короткое предплечье в рукаве + манжета + кисть, ОДИН сгиб (локоть), плечо за краем кадра; рука входит с ближнего края (снизу/сбоку) на ~25–35 % кадра.
// armIn(ctx, sleeve, P, o): P — кисть (координаты кадра 1920×1080); o.from — точка плеча (задаёт край входа), o.side 'bottom'|'left'|'right'|'top' — край явно;
// o.bend ±1 — куда смотрит локоть; o.w — толщина рукава, px (по умолчанию 46); o.heldDraw(ctx, P, s) — предмет в кисти (s = o.s ?? 1.45); o.garter — нарукавник;
// o.skin — цвет кисти; o.shadow false — без тени. Возвращает r = { s, sh, el, hl, er, hr, armIn: true } (совместим с after-колбэками постановки).
export function armIn(ctx, sleeve, P, o = {}) { const FW = 1920, FH = 1080, w = Math.max(o.w ?? 66, 60),   /* ревью v2: вставки — не длинные тонкие трубы */ s = o.s ?? 1.45, bend = o.bend ?? 1;
  const exitT = (d) => { let t = 1e9; if (d[0] > 1e-6) t = Math.min(t, (FW - P[0]) / d[0]); if (d[0] < -1e-6) t = Math.min(t, -P[0] / d[0]); if (d[1] > 1e-6) t = Math.min(t, (FH - P[1]) / d[1]); if (d[1] < -1e-6) t = Math.min(t, -P[1] / d[1]); return Math.max(0, t); };
  const nrm = (a, b) => { const l = Math.hypot(a, b) || 1; return [a / l, b / l]; };
  let u;
  if (o.side) u = { bottom: [0, 1], top: [0, -1], left: [-1, 0], right: [1, 0] }[o.side];
  else { const S = o.from || [P[0] + (P[0] > FW / 2 ? 600 : -600), FH + 500]; u = nrm(S[0] - P[0], S[1] - P[1]);
    if (exitT(u) > FH * .38) { const sx = Math.sign(S[0] - P[0]) || 1, cands = [u, [0, 1], [sx, 0], nrm(sx, 1)]; let best = u, bt = exitT(u); for (const c of cands) { const tt = exitT(c); if (tt < bt - 1) { bt = tt; best = c; } } u = best; } }
  const D = exitT(u), Lf = Math.min(250, Math.max(150, D * .45)), rot = (v, a) => [v[0] * Math.cos(a) - v[1] * Math.sin(a), v[0] * Math.sin(a) + v[1] * Math.cos(a)];
  const fu = rot(u, bend * .42), E = [P[0] + fu[0] * Lf, P[1] + fu[1] * Lf], uu = rot(u, -bend * .18), Sh = [E[0] + uu[0] * 1400, E[1] + uu[1] * 1400];
  const r = { s, sh: [Sh, Sh], el: E, hl: P, er: E, hr: P, armIn: true };
  const dx = P[0] - E[0], dy = P[1] - E[1], L = Math.hypot(dx, dy) || 1, ax = dx / L, ay = dy / L, cuff = [P[0] - ax * w * .62, P[1] - ay * w * .62];
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  if (o.shadow !== false) { ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.filter = 'blur(12px)'; ctx.strokeStyle = 'rgba(40,20,10,.32)'; ctx.lineWidth = w * 1.05; ctx.beginPath(); ctx.moveTo(Sh[0] + 26, Sh[1] + 34); ctx.lineTo(E[0] + 26, E[1] + 34); ctx.lineTo(P[0] + 26, P[1] + 34); ctx.stroke(); ctx.restore(); }
  const seg = (W2, col, off = 0, sideK = 1) => { ctx.beginPath(); const pts = [Sh, E, cuff]; for (let i = 0; i < 3; i++) { let nx = 0, ny = 0; if (off) { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(2, i + (i === 0 ? 1 : 0))], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; nx = -(b[1] - a[1]) / l; ny = (b[0] - a[0]) / l; if (nx + ny * .8 < 0) { nx = -nx; ny = -ny; } nx *= off * sideK; ny *= off * sideK; }
      i ? ctx.lineTo(pts[i][0] + nx, pts[i][1] + ny) : ctx.moveTo(pts[i][0] + nx, pts[i][1] + ny); } ctx.lineWidth = W2; ctx.strokeStyle = col; ctx.stroke(); };
  seg(w + 8, INK); seg(w, sleeve);
  const light = hexLum7(sleeve) > .5; seg(w * .3, light ? darker(sleeve, .74) : 'rgba(0,0,0,.28)', w * .3); seg(w * .12, light ? 'rgba(255,255,255,.4)' : 'rgba(255,230,190,.2)', w * .28, -1);
  { const k = .22, m = [E[0] + (cuff[0] - E[0]) * k, E[1] + (cuff[1] - E[1]) * k]; ctx.strokeStyle = light ? 'rgba(60,40,28,.45)' : 'rgba(0,0,0,.45)'; ctx.lineWidth = 3; for (const q of [-.25, .15]) { ctx.beginPath(); ctx.moveTo(m[0] - ay * w * .45 + ax * q * w, m[1] + ax * w * .45 + ay * q * w); ctx.lineTo(m[0] + ax * (q + .2) * w, m[1] + ay * (q + .2) * w); ctx.stroke(); } }   // складки у локтя
  if (o.garter) { const m = [E[0] + (cuff[0] - E[0]) * .35, E[1] + (cuff[1] - E[1]) * .35]; ctx.lineCap = 'butt'; ctx.strokeStyle = '#141012'; ctx.lineWidth = w * .3; ctx.beginPath(); ctx.moveTo(m[0] - ay * w * .56, m[1] + ax * w * .56); ctx.lineTo(m[0] + ay * w * .56, m[1] - ax * w * .56); ctx.stroke(); }
  // манжета
  ctx.lineCap = 'butt'; ctx.strokeStyle = INK; ctx.lineWidth = w * .9 + 6; ctx.beginPath(); ctx.moveTo(cuff[0] - ax * 4, cuff[1] - ay * 4); ctx.lineTo(cuff[0] + ax * w * .3, cuff[1] + ay * w * .3); ctx.stroke();
  ctx.strokeStyle = '#f4efe4'; ctx.lineWidth = w * .9; ctx.beginPath(); ctx.moveTo(cuff[0] - ax * 1, cuff[1] - ay * 1); ctx.lineTo(cuff[0] + ax * w * .26, cuff[1] + ay * w * .26); ctx.stroke();
  // кисть: ладонь по направлению предплечья + большой палец со стороны локтя + намёк пальцев
  const skin = o.skin || '#f0dcc6', ang = Math.atan2(ay, ax); ctx.save(); ctx.translate(P[0], P[1]); ctx.rotate(ang); const hw = w * .5;
  ctx.beginPath(); ctx.ellipse(-hw * .1, -bend * hw * .62, hw * .48, hw * .26, -bend * .7, 0, TAU); ctx.fillStyle = skin; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke();   // большой палец
  ctx.beginPath(); ctx.moveTo(-hw * .55, -hw * .78); ctx.quadraticCurveTo(hw * .95, -hw * .95, hw * 1.05, 0); ctx.quadraticCurveTo(hw * .95, hw * .9, -hw * .55, hw * .78); ctx.closePath(); ctx.fillStyle = skin; ctx.fill(); ctx.lineWidth = 4.5; ctx.stroke();
  ctx.strokeStyle = 'rgba(120,80,60,.45)'; ctx.lineWidth = 2.2; for (const q of [-.3, .05, .38]) { ctx.beginPath(); ctx.moveTo(hw * .45, q * hw * 1.4); ctx.lineTo(hw * .9, q * hw * 1.2); ctx.stroke(); }
  ctx.restore(); ctx.restore();
  if (o.heldDraw) o.heldDraw(ctx, P, s);
  return r; }

// fatLegs(ctx, F, s, o) — брюки стоящего: F — экранная точка ступней (pin 'feet'), s — пикс. экрана на ед. фигуры (fs·tallK·k);
// две штанины от подола (y −330) до ботинок, ботинки носками по o.facing. Рисовать ПОСЛЕ person() — штанины ложатся поверх палок-ног рига.
// ПОРЯДОК СЛОЁВ (ошибка C): таз и верх штанин рисуются ПОД корпусом — обрезаются контуром корпуса героя, под которым стоят ступни F (nearBody). Раньше блок таза ложился на живот тёмной «заплатой».
export function fatLegs(ctx, F, s, o = {}) { const { col = '#2a2228', shoe = '#141012', facing = 1, gap = 34, top = -330, w = 40, back = false } = o;
  ctx.save(); { const rec = o.body === false ? null : nearBody(ctx, F, s); if (rec) outsideBody(ctx, rec); } ctx.translate(F[0], F[1]); ctx.scale(s, s); ctx.lineJoin = 'round';   // o.body: false — ноги без героя (план под столом)
  poly(ctx, [[-gap - w / 2 - 6, top - 40], [gap + w / 2 + 6, top - 40], [gap + w / 2 + 4, top + 30], [0, top + 44], [-gap - w / 2 - 4, top + 30]], col, INK, 6);   // таз
  for (const sd of [-1, 1]) { const x0 = sd * gap;
    path(ctx, [[x0 - 14, (top - 20) / 2], [x0 + 12, (top - 20) / 2 + 6]], 3, 'rgba(0,0,0,.3)');   // складка колена
    poly(ctx, [[x0 - w / 2 - 2, top], [x0 + w / 2 + 2, top], [x0 + w / 2, -20], [x0 - w / 2, -20]], col, INK, 6);
    path(ctx, [[x0 - sd * 6, top + 20], [x0 - sd * 6, -40]], 3, 'rgba(255,255,255,.12)');
    const toe = back ? 0 : facing * 26; poly(ctx, [[x0 - w / 2 - 4 + Math.min(0, toe), -24], [x0 + w / 2 + 4 + Math.max(0, toe), -24], [x0 + w / 2 + 14 + Math.max(0, toe), 4], [x0 - w / 2 - 14 + Math.min(0, toe), 4]], shoe, INK, 5);
    path(ctx, [[x0 - 10, -18], [x0 + 6, -18]], 3, 'rgba(255,255,255,.25)'); }
  ctx.restore(); }

// ---------- реквизит ----------
// сигара в кисти (held): f — куда смотрит кончик; дымок — тонкая лента вверх (t — время)
export const cigar = (f = 1, t = 0) => (ctx, P, s) => { ctx.save(); ctx.translate(P[0], P[1]); ctx.scale(s * f, s); ctx.lineJoin = 'round';
  ctx.save(); ctx.rotate(-.35); ctx.beginPath(); ctx.roundRect(-6, -9, 82, 18, 8); ctx.fillStyle = '#7a4a26'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke();
  ctx.fillStyle = '#c8a050'; ctx.fillRect(14, -9, 10, 18); ctx.beginPath(); ctx.arc(76, 0, 8, -1.4, 1.4); ctx.fillStyle = '#ff8a3a'; ctx.fill();
  ctx.strokeStyle = 'rgba(220,222,228,.45)'; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(80, -4);
  for (let i = 1; i <= 8; i++) ctx.lineTo(80 + Math.sin(t * 1.3 + i * .9) * 12 + i * 4, -4 - i * 22); ctx.stroke(); ctx.restore(); ctx.restore(); };
// перо в кисти (held): пишет — кончик на бумаге
export const quill = (f = 1) => (ctx, P, s) => { ctx.save(); ctx.translate(P[0], P[1]); ctx.scale(s * f, s); ctx.lineJoin = 'round';
  poly(ctx, [[0, 18], [30, -60, 74, -150], [60, -70, 10, 10]], '#f2ebdc', INK, 3.5); path(ctx, [[2, 16], [64, -132]], 2.5, 'rgba(60,40,30,.5)'); path(ctx, [[0, 18], [-6, 34]], 4, INK); ctx.restore(); };

// ---------- толпа брокеров (силуэты, без лиц) ----------
// crowdFig(ctx, x, y, s, o): (x, y) — точка под ногами, s — масштаб (1 = рост ~430 px).
// o.hat 'top'|'bowler'|'none'; o.hk / o.wk — рост и полнота; o.prof 0 — со спины, ±1 — в профиль (нос, борода/бакенбарды по o.beard, без глаз);
// o.arm 0..1 — рука вверх с бумагой (o.armSide ±1), o.haze 0..1 — дальний план светлее в дымке; o.lean — покачивание
const HAZE = [112, 80, 62], BASE = [40, 28, 26], SKINC = [214, 176, 140];
export function crowdFig(ctx, x, y, s, o = {}) {
  const { hat = 'top', arm = 0, rim = 'rgba(255,214,150,.55)', lean = 0, side = 1, hk = 1, wk = 1, prof = 0, haze = 0, beard = false, armSide = 1 } = o;
  const mix = (k) => `rgb(${BASE.map((b, i) => Math.round(b + (HAZE[i] - b) * k)).join(',')})`, col = o.col || mix(haze), hatC = mix(haze * .8), ink = mix(Math.max(0, haze - .25)).replace('rgb', 'rgb');
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(lean); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  ctx.fillStyle = `rgba(30,14,8,${.35 * (1 - haze)})`; ctx.beginPath(); ctx.ellipse(0, 0, 70 * wk, 10, 0, 0, TAU); ctx.fill();
  ctx.scale(1, hk); const W2 = 62 * wk, lw = 6 / s;
  poly(ctx, [[-30, 0], [-28, -150], [-W2 + 4, -168], [-W2, -296], [-36, -322], [36, -322], [W2, -296], [W2 - 4, -168], [28, -150], [30, 0], [9, 0], [0, -128], [-9, 0]], col, ink, 6);   // сюртук с фалдами, ноги
  { const cg = ctx.createLinearGradient(-W2, -322, W2, -100); cg.addColorStop(0, 'rgba(255,214,160,.22)'); cg.addColorStop(.45, 'rgba(255,214,160,0)'); cg.addColorStop(1, 'rgba(0,0,0,.18)');   // ревью S4: объём костюма, кайма света слева, лацканы
    poly(ctx, [[-30, 0], [-28, -150], [-W2 + 4, -168], [-W2, -296], [-36, -322], [36, -322], [W2, -296], [W2 - 4, -168], [28, -150], [30, 0], [9, 0], [0, -128], [-9, 0]], cg, null);
    path(ctx, [[-W2 + 3, -292], [-W2 + 7, -172], [-26, -150], [-26, -8]], 4, rim);
    if (prof !== 0) { poly(ctx, [[-30, -322], [0, -230], [30, -322]], 'rgb(' + [228, 220, 204].map((b, i) => Math.round(b + (HAZE[i] + 40 - b) * haze)).join(',') + ')', ink, 3); poly(ctx, [[-36, -322], [-6, -232], [-30, -196], [-50, -290]], 'rgba(0,0,0,.25)', ink, 3); poly(ctx, [[36, -322], [6, -232], [30, -196], [50, -290]], 'rgba(0,0,0,.25)', ink, 3); }
    else path(ctx, [[0, -310], [0, -160]], 3, 'rgba(0,0,0,.35)'); }
  // лица в стиле главных героев: светлый круг, глаза-точки, короткая черта рта; профиль — глаз и маленький круглый нос, затылок волосами
  const hx = prof === 2 ? 0 : prof * 6, face = 'rgb(' + [242, 230, 216].map((b, i) => Math.round(b + (HAZE[i] + 60 - b) * haze * .8)).join(',') + ')';
  const skinS = 'rgb(' + [196, 150, 118].map((b, i) => Math.round(b + (HAZE[i] + 50 - b) * haze * .8)).join(',') + ')';   // ревью S4: кожа в тени (не белая, не серая)
  if (!prof) for (const sd of [-1, 1]) ell(ctx, sd * 38, -360, 8, 13, skinS, ink, 3);   // уши со спины
  ctx.beginPath(); ctx.ellipse(hx, -362, 38, 42, 0, 0, TAU); ctx.fillStyle = prof ? skinS : col; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = ink; ctx.stroke();
  if (!prof) { ctx.save(); ctx.beginPath(); ctx.ellipse(hx, -362, 37, 41, 0, 0, TAU); ctx.clip(); ctx.fillStyle = skinS; ctx.fillRect(-40, -334, 80, 20); ctx.restore(); ctx.beginPath(); ctx.ellipse(hx, -362, 38, 42, 0, 0, TAU); ctx.stroke(); }   // полоска шеи под затылком
  if (prof && hat !== 'none') { ctx.save(); ctx.beginPath(); ctx.ellipse(hx, -362, 37, 41, 0, 0, TAU); ctx.clip(); const hg = ctx.createLinearGradient(0, -404, 0, -350); hg.addColorStop(0, 'rgba(30,16,10,.55)'); hg.addColorStop(1, 'rgba(30,16,10,0)'); ctx.fillStyle = hg; ctx.fillRect(-40, -404, 80, 54); ctx.restore(); }   // тень полей на лице
  if (prof === 2) { ell(ctx, -12, -368, 4, 5, ink, null); ell(ctx, 12, -368, 4, 5, ink, null);
    if (o.open) ell(ctx, 0, -342, 8, 10, '#5b1e28', ink, 3); else path(ctx, [[-9, -344], [9, -344]], 4, ink); }
  else if (prof) { ctx.save(); ctx.beginPath(); ctx.ellipse(hx, -362, 37, 41, 0, 0, TAU); ctx.clip(); ctx.fillStyle = col; ctx.fillRect(hx - prof * 60 - 30, -410, 60 + prof * 0, 100); ctx.restore();
    ctx.beginPath(); ctx.ellipse(hx, -362, 38, 42, 0, 0, TAU); ctx.lineWidth = 6; ctx.strokeStyle = ink; ctx.stroke();
    ell(ctx, hx + prof * 20, -368, 4, 5, ink, null); ell(ctx, hx + prof * 38, -356, 7, 7, skinS, ink, 3);
    if (o.shout > 0) ell(ctx, hx + prof * 24, -338, 7 + 3 * o.shout, 6 + 9 * o.shout, '#5b1e28', ink, 3); else path(ctx, [[hx + prof * 14, -342], [hx + prof * 26, -342]], 3.5, ink); }   // o.shout 0..1 — крик в профиль (рот открыт)
  if (hat === 'top') { poly(ctx, [[-28, -392], [-26, -462], [26, -462], [28, -392]], hatC, ink, 5); poly(ctx, [[-48, -392], [48, -392], [44, -381], [-44, -381]], hatC, ink, 5); }
  else if (hat === 'bowler') { ctx.beginPath(); ctx.ellipse(0, -396, 36, 30, 0, Math.PI, TAU); ctx.fillStyle = hatC; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = ink; ctx.stroke(); poly(ctx, [[-50, -396], [50, -396], [44, -386], [-44, -386]], hatC, ink, 5); }

  { const b = -armSide; path(ctx, [[b * (W2 - 14), -296], [b * (W2 + 6), -230], [b * (W2 - 4), -160]], 30, ink); path(ctx, [[b * (W2 - 14), -296], [b * (W2 + 6), -230], [b * (W2 - 4), -160]], 19, col); ell(ctx, b * (W2 - 4), -158, 13, 13, skinS, ink, 4); }   // вторая рука опущена
  // рука: опущена или вскинута с листком (на стороне armSide)
  const a = armSide, hxx = a * (64 + arm * 14), hy = -170 - arm * 290, ex = a * 82, ey = -240 - arm * 70;
  path(ctx, [[a * (W2 - 14), -296], [ex, ey], [hxx, hy]], 30, ink); path(ctx, [[a * (W2 - 14), -296], [ex, ey], [hxx, hy]], 19, col);
  if (arm > .35) { ctx.save(); ctx.translate(hxx, hy - 12); ctx.rotate(a * (.25 + Math.sin(arm * 7 + x) * .15)); ctx.fillStyle = haze > .4 ? '#d8c8a8' : '#efe4c8'; ctx.fillRect(-15, -42, 34, 44); ctx.lineWidth = 3; ctx.strokeStyle = ink; ctx.strokeRect(-15, -42, 34, 44);
    ctx.fillStyle = 'rgba(60,40,20,.4)'; ctx.fillRect(-9, -34, 20, 3); ctx.fillRect(-9, -26, 16, 3); ctx.restore(); }
  ell(ctx, hxx, hy, 13, 13, skinS, ink, 4);
  ctx.restore();
}





// =====================================================================================================
// ---------- сцена 1: новые герои (scene1/assets; README там же). Руки — только fatArms по суставам рига. ----------
//   broker()     — брокер Гулда: котелок, серо-коричневый сюртук, бакенбарды; спиной (view 'back') и в профиль (view 'side'), наклон к столу — lean
//   boyGould()   — мальчик Гулд на ферме (1840-е): маленький (tallK .6), тёмные волосы, простая рубаха с подтяжками; ведро — heldDraw pail()
//   thug(...)    — громила-силуэт в котелке, руки скрещены (рисуется целиком функцией thug(): риг → рукава → брюки → тонировка в силуэт)
//   farmer(), farmWife() — двое взрослых на ферме, только спиной: фетровая шляпа + подтяжки; чепец + шаль + длинная юбка (farmSkirt)
// ---------- аудит героев крупно (2026-12-01): общие детали лица. Всё едет вместе с лицом (fOff) и обрезается контуром головы; рот — только рот движка ----------
const fOff = (S, VW, p) => offOf(VW, p) * (S.head.ry / 126);
const inHead = (x, S, fn, grow = 0) => { x.save(); x.beginPath(); x.ellipse(0, 0, S.head.rx - 1 + grow, S.head.ry - 1 + grow * .6, 0, 0, TAU); x.clip(); fn(); x.restore(); };
const lg = (x, x0, y0, x1, y1, a, b) => { const g = x.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, a); g.addColorStop(1, b); return g; };
// уши: дальнее прячется при повороте (как у Гулда)
function earsF(x, S, VW, p) { if (isBack(VW)) return; const of = fOff(S, VW, p), rx = S.head.rx;
  for (const sd of [-1, 1]) { if (sd * of > 25) continue; x.beginPath(); x.ellipse(sd * (rx + 2), 10, 10, 18, sd * .12, 0, TAU); x.fillStyle = '#dcb294'; x.fill(); x.lineWidth = S.lw * .5; x.strokeStyle = INK; x.stroke();   // ревью S2: маленькое телесное ухо (не белый диск)
    path(x, [[sd * (rx + 1), 2], [sd * (rx + 6), 10, sd * (rx + 1), 20]], 2, 'rgba(120,70,50,.5)'); } }
// бакенбарды-котлеты по щеке: от уха вниз к углу рта; внутренний край едет с лицом — ближняя к повороту сужается и прячется, дальняя раскрывается
const chops = ({ lt, dk, w = 50, len = 90, top = -24 }) => (x, S, VW, p) => { if (isBack(VW)) return; const of = fOff(S, VW, p), rx = S.head.rx, q = of * .55;
  inHead(x, S, () => { for (const sd of [-1, 1]) { const inner = sd * (rx - w) + q; if (sd * inner > rx - 12) continue;
    poly(x, [[sd * (rx + 12), top], [sd * (rx + 14), len * .6, sd * (rx - 26) + q * .5, len], [inner + sd * 2, len - 20, inner, len - 34], [inner + sd * 12, (top + len) / 2 - 10, sd * (rx - 22) + q * .3, top]], lg(x, 0, top, 0, len, lt, dk), INK, 3);
    for (let i = 0; i < 3; i++) { const k = (i + 1) / 4, ax = sd * (rx - 6) + (inner - sd * (rx - 6)) * k; path(x, [[ax, top + 16 + i * 4], [ax - sd * 2, len - 34 - (2 - i) * 8]], 2, 'rgba(40,30,24,.28)'); } } }); };
// венчик волос вокруг лысины: полосы над ушами, чуть выступают за контур головы; внутренний край едет с лицом
// венчик волос вокруг лысины (ревью v2 №1): мягкий серп прядей, прилегает к контуру головы над ушами — без выступа за контур и без «плашки»;
// толщина сходит на нет к концам, внутренний край — фестоны прядей; дальняя от поворота сторона тоньше; уши (earsF) рисуются после — под венчиком
const sideFringe = ({ lt, dk, top = -70, bot = 30, w = 40 }) => (x, S, VW, p) => { if (isBack(VW)) return; const of = fOff(S, VW, p), rx = S.head.rx, ry = S.head.ry;
  const a0 = Math.asin(Math.max(-.98, (top - 10) / ry)), a1 = Math.asin(Math.min(.98, (bot + 6) / ry)), N = 24;
  for (const sd of [-1, 1]) { const th0 = w * .62 * Math.max(.35, Math.min(1.3, 1 + sd * of / (rx * 1.2))); const O = [], I = [];
    for (let i = 0; i <= N; i++) { const u = i / N, a = a0 + (a1 - a0) * u, taper = Math.pow(Math.sin(Math.PI * u), .6), sc = .78 + .22 * Math.abs(Math.sin(u * Math.PI * 4.5)), t = th0 * taper * sc;
      O.push([sd * (rx + 3) * Math.cos(a), (ry + 2) * Math.sin(a)]); I.push([sd * (rx * Math.cos(a) - t), ry * Math.sin(a) * (1 - t / ry * .3)]); }
    inHead(x, S, () => { x.beginPath(); x.moveTo(...O[0]); for (const q of O.slice(1)) x.lineTo(...q); for (const q of I.slice().reverse()) x.lineTo(...q); x.closePath();
      x.fillStyle = lg(x, 0, top, 0, bot, lt, dk); x.fill();
      x.beginPath(); x.moveTo(...I[0]); for (const q of I.slice(1)) x.lineTo(...q); x.lineWidth = S.lw * .45; x.strokeStyle = INK; x.lineJoin = 'round'; x.stroke();
      for (let k = 1; k <= 3; k++) { x.beginPath(); for (let i = 3; i <= N - 3; i++) { const m = [O[i][0] + (I[i][0] - O[i][0]) * k / 4, O[i][1] + (I[i][1] - O[i][1]) * k / 4]; i === 3 ? x.moveTo(...m) : x.lineTo(...m); } x.lineWidth = 2; x.strokeStyle = 'rgba(40,30,24,.22)'; x.stroke(); } }, 2);
    x.beginPath(); x.moveTo(...O[0]); for (const q of O.slice(1)) x.lineTo(...q); x.lineWidth = S.lw * .7; x.strokeStyle = INK; x.lineCap = 'round'; x.stroke(); }
  path(x, [[-60, -112], [-20, -122, 30, -118]], 7, 'rgba(255,255,255,.35)'); };
// эспаньолка: усы + клин бороды одной формой вокруг рта (окно рта — рот движка виден целиком), клин ниже подбородка; едет точно с ртом
const goatee = ({ lt, dk, drop = 34 }) => (x, S, VW, p) => { if (isBack(VW)) return; const of = fOff(S, VW, p), om = of * 1.1, rx = S.head.rx, ry = S.head.ry, cl = (v, m) => Math.max(-m, Math.min(m, v)), tx = cl(om * .7, 46), yb = ry - 28, xl = cl(om - 36, 76), xr = cl(om + 36, 76);
  x.save(); x.beginPath(); x.ellipse(0, 0, rx - 1, ry - 1, 0, 0, TAU); x.rect(-rx, yb, rx * 2, 200); x.clip();   // выше подбородка — только внутри контура головы, клин свисает от подбородка
  x.beginPath(); x.moveTo(om - 64, 32); x.quadraticCurveTo(om - 30, 10, om, 22); x.quadraticCurveTo(om + 30, 10, om + 64, 32);
  x.quadraticCurveTo(om + 66, 80, xr, yb); x.quadraticCurveTo(tx + 16, ry + drop * .6, tx, ry + drop); x.quadraticCurveTo(tx - 16, ry + drop * .6, xl, yb); x.quadraticCurveTo(om - 66, 80, om - 64, 32); x.closePath();
  x.lineWidth = 3.5; x.strokeStyle = INK; x.lineJoin = 'round'; x.stroke(); x.moveTo(om + 44, 57); x.ellipse(om, 57, 44, 24, 0, 0, TAU); x.fillStyle = lg(x, 0, 16, 0, ry + drop, lt, dk); x.fill('evenodd');
  x.beginPath(); x.ellipse(om, 57, 44, 24, 0, 0, TAU); x.lineWidth = 2.5; x.strokeStyle = 'rgba(20,12,8,.35)'; x.stroke();
  path(x, [[om, 20], [om, 31]], 2.5, 'rgba(20,12,8,.45)'); path(x, [[om - 50, 30], [om - 24, 20, om - 6, 25]], 2.5, 'rgba(255,236,210,.3)');
  for (let i = -2; i <= 2; i++) path(x, [[(xl + xr) / 2 + i * 13, 92], [tx + i * 5, ry + drop - 14 - Math.abs(i) * 8]], 2, 'rgba(255,236,210,.2)'); x.restore(); };
// котелок поверх волос: тулья полуэллипсом, лента, поля с загибом; едет вместе с лицом при повороте
function bowlerHat(x, S, VW, p, col = '#2a2220') { const h = S.head, rx = h.rx, ry = h.ry, o = 0, y0 = -ry * .5;   // аудит B: котелок не ездит по голове при повороте лица; тулья шире головы на линии полей (A)
  x.beginPath(); x.ellipse(o, y0, rx * .92, ry * .74, 0, Math.PI, TAU); x.closePath(); const g = x.createLinearGradient(-rx, y0 - ry, rx, y0); g.addColorStop(0, '#5a4a40'); g.addColorStop(.45, col); g.addColorStop(1, '#100c0a'); x.fillStyle = g; x.fill(); x.lineWidth = S.lw * .8; x.strokeStyle = INK; x.stroke();
  poly(x, [[o - rx * .91, y0 - 4], [o + rx * .91, y0 - 4], [o + rx * .88, y0 - 26], [o - rx * .88, y0 - 26]], '#120e0c', null);   // лента
  poly(x, [[o - rx * 1.14, y0 + 4], [o - rx * 1.2, y0 - 16, o - rx * .9, y0 - 6], [o + rx * .9, y0 - 6], [o + rx * 1.2, y0 - 16, o + rx * 1.14, y0 + 4], [o, y0 + 18, o - rx * 1.14, y0 + 4]], col, INK, S.lw * .7);   // поля с загибом
  path(x, [[o - rx * .5, y0 - ry * .55], [o - rx * .1, y0 - ry * .7]], 6, 'rgba(255,230,190,.25)'); }
const sideburns = col => chops({ lt: col, dk: col, w: 40, len: 72, top: -30 });   // аудит: были плоские накладки у края головы, не ехали с лицом и пропадали в профиль
const BRK = { light: '#7a5a3e', mid: '#4e3624', dark: '#24160c', gloss: .1 };
const backHead = (x, Hd, S, VW, p) => HATS.L7_grant(x, Hd, S, VW, p);   // со спины — затылок кожей и короткая стрижка (как Грант), шляпа сверху
const brokerHair = H7({ style: 'buzz', ...BRK });
HATS.L7_broker = (x, Hd, S, VW, p) => { underBrim(x, S => -S.head.ry * .5 - 2, S, () => (isBack(VW) ? backHead : brokerHair)(x, Hd, S, VW, p)); chops({ lt: BRK.light, dk: BRK.dark, w: 22, len: 58, top: -18 })(x, S, VW, p); earsF(x, S, VW, p); bowlerHat(x, S, VW, p, '#2e2622'); };   // аудит: бакенбарды по щеке, едут с лицом; уши
export const broker = () => { const c = make('broker', 'L7_broker', { hair: '#4e3624', brow: '#3a2618', eye: 'dot', mouth: 'flat', body: ['#7a6c5e', '#4e443a', '#221c18'],
  inside: frock({ lapel: '#3a322a', vest: '#6a5a44', cravat: '#2a1c18', chain: true }), shoe: '#1a1210' }); c.spec.body.rx *= 1.1; return c; };
export const BROKER_SLEEVE = '#5a4e42';

// мальчик Гулд: короткие тёмные волосы чуть взъерошены; рубаха без воротника, подтяжки, заплата
const boyFront = H7({ style: 'messy', light: '#4a3226', mid: '#2a1a12', dark: '#120a06', gloss: .15 }), boyBack = backHair({ cols: ['#583c2c', '#30201a', '#160c08'] });
HATS.L7_boy = (x, Hd, S, VW, p) => isBack(VW) ? boyBack(x, S) : (boyFront(x, Hd, S, VW, p), earsF(x, S, VW, p));   // аудит: со спины был чёрный «шлем» движка
const farmShirt = cloth((x, S, VW) => { const ink = S.colors.ink;
  if (isBack(VW)) { for (const sd of [-1, 1]) path(x, [[sd * 40, -160], [sd * 14, 0], [sd * 40, 150]], 12, '#5a3a22'); path(x, [[-30, -20], [30, -20]], 12, '#5a3a22'); return; }
  poly(x, [[-34, -160], [0, -120], [34, -160], [30, -170], [-30, -170]], '#d8c6a0', ink, 3);   // открытый ворот
  for (const sd of [-1, 1]) path(x, [[sd * 46, -160], [sd * 40, 160]], 12, '#5a3a22');            // подтяжки
  for (const py of [-100, -60, -20]) ell(x, 0, py, 4, 4, '#8a7a5a', ink, 1.5);
  poly(x, [[30 - 60, 70], [10, 66], [12, 104], [-28, 106]], '#b8a27a', 'rgba(40,24,12,.6)', 2);   // заплата
  path(x, [[-84, -60], [-94, 0, -84, 60]], 9, 'rgba(255,255,255,.15)'); });
export const boyGould = () => { const c = make('boyGould', 'L7_boy', { hair: '#2a1a12', brow: '#1a0e08', eye: 'dot', mouth: 'flat', body: ['#efe2c4', '#d4c09a', '#8a7656'], inside: farmShirt, shoe: '#2a1a10' });
  c.spec.tallK = .62; c.spec.body.rx *= .86; c.spec.head.ry *= .96;
  // детские пропорции (постановка сцены 1): голова крупнее (×1.2), ноги короче — корпус опущен на CHILD_DY (pose.dy), штанины короче (top = −330 + CHILD_DY), ноги рига скрыты (pose.legs [])
  c.spec.head.rx *= 1.2; c.spec.head.ry *= 1.2; c.spec.childDy = CHILD_DY; return c; };
export const CHILD_DY = 90;
export const BOY_SLEEVE = '#d8c6a0';
// деревянное ведро на дужке: кисть держит дужку, ведро висит ниже кисти
export const pail = (milk = 0) => (ctx, P, s) => { ctx.save(); ctx.translate(P[0], P[1]); ctx.scale(s, s); ctx.lineJoin = 'round';
  path(ctx, [[-44, 52], [-40, -6, 0, -8], [40, -6, 44, 52]], 5, '#3a2a1c');
  poly(ctx, [[-50, 50], [50, 50], [42, 140], [-42, 140]], '#9a6a3c', INK, 5);
  for (const k of [-24, 0, 24]) path(ctx, [[k, 54], [k * .85, 136]], 2.5, 'rgba(40,20,8,.4)');
  for (const y of [66, 122]) path(ctx, [[-49 + (y - 50) * .09, y], [49 - (y - 50) * .09, y]], 6, '#4a4440');
  ctx.beginPath(); ctx.ellipse(0, 50, 50, 10, 0, 0, TAU); ctx.fillStyle = milk ? '#f4f0e4' : '#3a2414'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke();
  path(ctx, [[-30, 76], [-28, 126]], 5, 'rgba(255,230,190,.25)'); ctx.restore(); };

// громила: крупный, котелок, тёмное пальто; руки скрещены на груди (цели кистей в координатах фигуры)
const thugHair = H7({ style: 'buzz', light: '#3a2a20', mid: '#20140c', dark: '#0c0806' });
HATS.L7_thug = (x, Hd, S, VW, p) => { underBrim(x, S => -S.head.ry * .5 - 2, S, () => (isBack(VW) ? backHead : thugHair)(x, Hd, S, VW, p)); bowlerHat(x, S, VW, p, '#1e1816'); };
export const thugC = () => { const c = make('thug', 'L7_thug', { hair: '#20140c', eye: 'dot', mouth: 'flat', body: ['#4a3e38', '#2a221e', '#0e0a08'], inside: frock({ lapel: '#1e1816', vest: '#2a221e', cravat: '#0c0a0a' }), shoe: '#0a0808' });
  c.spec.body.rx *= 1.36; c.spec.tallK = 1.1; return c; };
// thug(ctx, v, t, o): целиком — риг (only 'base') → fatArms (скрещены) → fatLegs → силуэт: всё тонируется в тёмный с тёплой каймой газа сверху-слева.
// o = { C, at (ступни, плейт), fs, view, facing, seed, sil 0..1 (1 — чистый силуэт, .7 — читаются котелок и лацканы), clean — руки в тон, stepShadow — тень на ступенях }
// ревью v2: тонировка силуэта не делает лицо серым — тёплый телесный тон поверх лица (source-atop, только по пикселям фигуры)
function warmFace(x, r, a = .5, m) { if (!r || !r.head) return; const k = m ? Math.hypot(m.a, m.b) : 1, hd = m ? [m.a * r.head[0] + m.c * r.head[1] + m.e, m.b * r.head[0] + m.d * r.head[1] + m.f] : r.head, R = 132 * r.s * k, g = x.createRadialGradient(hd[0], hd[1] + 30 * r.s * k, R * .2, hd[0], hd[1] + 30 * r.s * k, R);
  g.addColorStop(0, `rgba(222,176,140,${a})`); g.addColorStop(.75, `rgba(222,176,140,${a * .8})`); g.addColorStop(1, 'rgba(222,176,140,0)'); x.fillStyle = g; x.fillRect(hd[0] - R, hd[1] - R, R * 2, R * 2); }
let THUG_CV = null;
export function thug(ctx, v, t, o) { const W0 = ctx.canvas.width, H0 = ctx.canvas.height;
  if (!THUG_CV || THUG_CV.width !== W0) { THUG_CV = new OffscreenCanvas(W0, H0); } const x = THUG_CV.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, W0, H0); x.setTransform(ctx.getTransform());
  const S = o.C.spec, shy = S.rig.sh[0][1], breathe = Math.sin(t * 1.3 + (o.seed || 0)) * 4;
  // o.stepShadow: тень на ступенях — контактное пятно под ступнями + падающая тень вниз по лестнице (свет газа сверху-сзади), рисуется под фигурой
  if (o.stepShadow) { const F = toS(v, o.at), k = o.fs * (S.tallK || 1) * v.k; ctx.save(); ctx.globalCompositeOperation = 'multiply';
    ctx.fillStyle = 'rgba(40,10,8,.75)'; ctx.beginPath(); ctx.ellipse(F[0], F[1] + 4 * k, 120 * k, 22 * k, 0, 0, Math.PI * 2); ctx.fill();
    const g = ctx.createLinearGradient(0, F[1], 0, F[1] + 260 * k); g.addColorStop(0, 'rgba(40,10,8,.6)'); g.addColorStop(1, 'rgba(40,10,8,0)'); ctx.fillStyle = g;
    ctx.beginPath(); ctx.moveTo(F[0] - 100 * k, F[1]); ctx.lineTo(F[0] + 100 * k, F[1]); ctx.lineTo(F[0] + 150 * k, F[1] + 260 * k); ctx.lineTo(F[0] - 150 * k, F[1] + 260 * k); ctx.closePath(); ctx.fill(); ctx.restore(); }
  const r = person(x, v, t, t, { pin: 'feet', view: 'threeQuarter', facing: 1, sp: '', shadow: false, keys: [[0, 'neutral']], mouth: 'flat', blinkOff: true, ...o, only: 'base',
    L: { k: 1, fig: [104, shy + 124 + breathe] }, R: { k: 1, fig: [-104, shy + 104 + breathe] } });
  fatLegs(x, toS(v, o.at), o.fs * (S.tallK || 1) * v.k, { col: '#1a1412', shoe: '#0a0808', facing: o.facing ?? 1, w: 46 });
  x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-atop'; const sil = Math.min(o.sil ?? .85, .5);   // ревью S4: громила — тёмный объёмный костюм с контуром, лицо телесное в тени полей
  x.fillStyle = `rgba(20,12,10,${sil})`; x.fillRect(0, 0, W0, H0);
  const hd = r.head, g = x.createLinearGradient(hd[0] - 200 * r.s, hd[1] - 200 * r.s, hd[0] + 120 * r.s, hd[1] + 200 * r.s); g.addColorStop(0, 'rgba(255,200,120,.35)'); g.addColorStop(.4, 'rgba(255,200,120,0)'); x.fillStyle = g; x.fillRect(0, 0, W0, H0); warmFace(x, r, .75); x.restore();
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(THUG_CV, 0, 0); ctx.restore();
  // второй проход: скрещённые руки поверх корпуса, тонированы слабее корпуса — читаются на силуэте
  x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, W0, H0); x.setTransform(ctx.getTransform()); fatArms('#3a2e28', { w: 34, skin: '#8a6a56' })(x, r);
  x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-atop'; x.fillStyle = `rgba(48,28,18,${o.clean ? sil : sil * .62})`; x.fillRect(0, 0, W0, H0); x.restore();   // o.clean — руки в тон корпуса (чистый силуэт)
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(THUG_CV, 0, 0); ctx.restore(); return r; }

// взрослые на ферме, спиной: отец — фетровая шляпа с широкими полями, подтяжки; мать — чепец, шаль, длинная юбка до земли
const farmerHair = H7({ style: 'part', light: '#6a5038', mid: '#3e2c1c', dark: '#1e140a' });
HATS.L7_farmer = (x, Hd, S, VW, p) => { const h = S.head, rx = h.rx, ry = h.ry; underBrim(x, S => -S.head.ry * .5 - 4, S, () => (isBack(VW) ? backHead : farmerHair)(x, Hd, S, VW, p)); earsF(x, S, VW, p);
  // аудит A: тулья была уже головы — над полями по бокам торчал контур головы и шапка волос («вторая шляпа»). Тулья охватывает макушку целиком
  poly(x, [[-rx * .98, -ry * .5], [-rx * 1.0, -ry * 1.32, 0, -ry * 1.32], [rx * 1.0, -ry * 1.32, rx * .98, -ry * .5]], lg(x, -rx, 0, rx, 0, '#5e4a34', '#3a2c1e'), INK, S.lw * .8);
  poly(x, [[-rx * .97, -ry * .5 - 40], [rx * .97, -ry * .5 - 40], [rx * .98, -ry * .5 - 18], [-rx * .98, -ry * .5 - 18]], '#2a1e14', null);
  x.beginPath(); x.ellipse(0, -ry * .5, rx * 1.45, 24, 0, 0, TAU); x.fillStyle = '#3e3022'; x.fill(); x.lineWidth = S.lw * .7; x.strokeStyle = INK; x.stroke(); };
HATS.L7_farmwife = (x, Hd, S, VW, p) => { const h = S.head, rx = h.rx, ry = h.ry;
  if (!isBack(VW)) { underBrim(x, S => -40, S, () => H({ style: 'part', light: '#6a4a34', mid: '#3a2618', dark: '#1a0e08' })(x, Hd, S, VW, p)); poly(x, [[-rx - 14, 30], [-rx - 20, -ry * .9, 0, -ry - 16], [rx + 20, -ry * .9, rx + 14, 30], [rx * .6, -40], [0, -60], [-rx * .6, -40]], '#e8dcc4', INK, S.lw * .8); return; }
  // со спины: чепец закрывает весь затылок, внизу оборка, ленты завязок свисают на шею
  const g = x.createLinearGradient(-rx, -ry, rx, ry); g.addColorStop(0, '#f2e8d4'); g.addColorStop(1, '#bfae90');
  poly(x, [[-rx - 10, 40], [-rx - 18, -ry * .95, 0, -ry - 14], [rx + 18, -ry * .95, rx + 10, 40], [rx * .5, ry * .62, 0, ry * .66], [-rx * .5, ry * .62, -rx - 10, 40]], g, INK, S.lw * .8);
  for (let i = -4; i <= 4; i++) path(x, [[i * 22, -ry * .9 + Math.abs(i) * 8], [i * 26, ry * .5]], 2.5, 'rgba(120,90,60,.28)');   // складки сборки
  for (let i = 0; i < 9; i++) { const a = -rx * .9 + i * rx * .225; x.beginPath(); x.arc(a, ry * .6 - Math.abs(a) * .12, 14, 0, Math.PI); x.fillStyle = '#f2e8d4'; x.fill(); x.lineWidth = 2.5; x.strokeStyle = INK; x.stroke(); }   // оборка
  for (const sd of [-1, 1]) path(x, [[sd * rx * .7, ry * .5], [sd * rx * .55, ry * 1.05]], 7, '#d8c8a8'); };
const farmBack = cloth((x, S, VW) => { if (!isBack(VW)) return; for (const sd of [-1, 1]) path(x, [[sd * 44, -160], [sd * 18, 0], [sd * 40, 160]], 12, '#4a3020'); path(x, [[-30, -10], [30, -10]], 12, '#4a3020'); });
const shawl = cloth((x, S, VW) => { if (!isBack(VW)) return; poly(x, [[-120, -150], [120, -150], [100, -40], [0, 60], [-100, -40]], '#7a4a3a', INK, 4);
  for (let i = -3; i <= 3; i++) path(x, [[i * 24, -140], [i * 12, 30 - Math.abs(i) * 20]], 2.5, 'rgba(255,220,180,.18)'); });
export const farmer = () => { const c = make('farmer', 'L7_farmer', { hair: '#3e2c1c', eye: 'dot', mouth: 'flat', body: ['#c8b48a', '#a08a62', '#5e4e36'], inside: farmBack, shoe: '#2a1a10' }); c.spec.body.rx *= 1.12; return c; };
export const farmWife = () => { const c = make('farmWife', 'L7_farmwife', { hair: '#3a2618', eye: 'dot', mouth: 'flat', body: ['#6a7a8a', '#4a5868', '#262e38'], inside: shawl, shoe: '#1a1210' }); return c; };
export const FARMER_SLEEVE = '#b8a47a', FARMWIFE_SLEEVE = '#4a5868';
// длинная юбка до земли поверх ног рига: F — экранная точка ступней, s — пикс. на ед. фигуры (fs·tallK·k)
export function farmSkirt(ctx, F, s, o = {}) { const { col = '#3e4a58', top = -330 } = o; ctx.save(); ctx.translate(F[0], F[1]); ctx.scale(s, s); ctx.lineJoin = 'round';
  poly(ctx, [[-78, top - 30], [78, top - 30], [118, -6], [0, 8], [-118, -6]], col, INK, 6);
  for (const k of [-60, -20, 20, 60]) path(ctx, [[k * .6, top], [k, -10]], 3, 'rgba(0,0,0,.25)');
  poly(ctx, [[-80, top - 30], [80, top - 30], [82, top - 4], [-82, top - 4]], '#e4d8c0', INK, 4);   // пояс фартука, завязки бантом сзади
  path(ctx, [[-6, top - 16], [-30, top + 70]], 6, '#e4d8c0'); path(ctx, [[6, top - 16], [32, top + 66]], 6, '#e4d8c0');
  ctx.restore(); }

// ---------- сцена 1: второстепенные «через плечо» (различимы между собой и с брокером Гулда) ----------
// clerk() — банковский клерк: без шляпы, короткая стрижка, жилет поверх белой рубахи; рукава рубахи (CLERK_SLEEVE) с чёрными нарукавниками — clerkGarter(ctx, r)
// telegrapher() — телеграфист: зелёный козырёк-«eyeshade» на ремешке вокруг головы, серый жилет; рукав TELEG_SLEEVE
HATS.L7_clerk = (x, Hd, S, VW, p) => { (isBack(VW) ? backHead : H7({ style: 'part', light: '#8a6a48', mid: '#5a3c26', dark: '#2a1a10' }))(x, Hd, S, VW, p);
  if (!isBack(VW)) { earsF(x, S, VW, p); specs(x, S, VW, p, '#2a2420'); return; }   // аудит: спереди — уши и очки (со спины видны их дужки)
  const h = S.head; for (const sd of [-1, 1]) path(x, [[sd * (h.rx - 4), -6], [sd * (h.rx + 26), -16]], 4, '#2a2420'); };   // дужки очков за ушами
// козырёк телеграфиста: ремешок по лбу дугой + зелёный полупрозрачный козырёк над бровями, вынесен в сторону взгляда; со спины — ремешок и края козырька
HATS.L7_teleg = (x, Hd, S, VW, p) => { backHead(x, Hd, S, VW, p); const h = S.head, rx = h.rx, ry = h.ry, yb = -ry * .6, back = isBack(VW), of = back ? 0 : fOff(S, VW, p), o = of * .6;
  if (!back) earsF(x, S, VW, p);
  inHead(x, S, () => { path(x, [[-rx - 4, yb - 10], [0, yb + 22, rx + 4, yb - 10]], 20, INK); path(x, [[-rx - 4, yb - 10], [0, yb + 22, rx + 4, yb - 10]], 13, '#1e3a26'); }, 2);
  if (back) return;
  const g = x.createLinearGradient(0, yb - 4, 0, yb + 44); g.addColorStop(0, 'rgba(46,120,66,.95)'); g.addColorStop(1, 'rgba(90,170,104,.62)');
  poly(x, [[o - rx * .86, yb - 2], [o, yb + 20, o + rx * .86, yb - 2], [o + rx * 1.04 + of * .25, yb + 16], [o + of * .2, yb + 52, o - rx * 1.04 + of * .25, yb + 16]], g, INK, 3.5);
  path(x, [[o - rx * .7, yb + 12], [o, yb + 34, o + rx * .7, yb + 12]], 3, 'rgba(220,255,220,.35)'); };
// жилет поверх рубахи: со спины — спинка с хлястиком; спереди (аудит: раньше спереди был голый корпус) — стоячий воротничок, галстук-шнурок, две полы жилета с пуговицами
const vestBack = (col, tie = '#1a1412') => cloth((x, S, VW) => { if (isBack(VW)) { poly(x, [[-96, -150], [96, -150], [90, 120], [-90, 120]], col, INK, 4); path(x, [[-60, -40], [60, -40]], 4, 'rgba(0,0,0,.35)'); ell(x, 0, -40, 6, 6, '#c8a050', INK, 2); return; }
  const ink = S.colors.ink; poly(x, [[-30, -170], [30, -170], [26, -142], [-26, -142]], '#f6f1e6', ink, 3); poly(x, [[-30, -150], [-4, -138], [-30, -120]], '#f6f1e6', ink, 2.5); poly(x, [[30, -150], [4, -138], [30, -120]], '#f6f1e6', ink, 2.5);
  poly(x, [[-8, -140], [8, -140], [12, -60], [0, -44], [-12, -60]], tie, ink, 2.5);
  poly(x, [[-92, -146], [-34, -150], [-10, -40], [-14, 150], [-96, 140]], col, ink, 3.5); poly(x, [[92, -146], [34, -150], [10, -40], [14, 150], [96, 140]], col, ink, 3.5);
  for (const py of [-10, 40, 90]) ell(x, -22, py, 5, 5, '#c8a050', ink, 1.8); path(x, [[40, 30], [78, 26]], 3, 'rgba(0,0,0,.4)');
  path(x, [[-80, -120], [-60, -30]], 3, 'rgba(255,230,190,.18)'); });
export const clerk = () => { const c = make('clerk', 'L7_clerk', { hair: '#5a3c26', eye: 'dot', mouth: 'flat', body: ['#f2ebdc', '#d8ccb4', '#8a7a62'], inside: vestBack('#3e2a20'), shoe: '#1a1210' }); return c; };
export const CLERK_SLEEVE = '#efe6d2';
export const clerkGarter = (ctx, r) => { if (r.armIn) { const E = r.el, P = r.hl, L = Math.hypot(P[0] - E[0], P[1] - E[1]) || 1, ax = (P[0] - E[0]) / L, ay = (P[1] - E[1]) / L, m = [E[0] + (P[0] - E[0]) * .33, E[1] + (P[1] - E[1]) * .33]; ctx.save(); ctx.strokeStyle = '#141012'; ctx.lineWidth = 13; ctx.beginPath(); ctx.moveTo(m[0] - ay * 26, m[1] + ax * 26); ctx.lineTo(m[0] + ay * 26, m[1] - ax * 26); ctx.stroke(); ctx.restore(); return; } for (const [a, e] of [[r.sh[0], r.el], [r.sh[1], r.er]]) { const m = [a[0] + (e[0] - a[0]) * .62, a[1] + (e[1] - a[1]) * .62], L = Math.hypot(e[0] - a[0], e[1] - a[1]) || 1, nx = -(e[1] - a[1]) / L, ny = (e[0] - a[0]) / L, w = 17 * r.s;
  ctx.save(); ctx.beginPath(); ctx.moveTo(m[0] - nx * w, m[1] - ny * w); ctx.lineTo(m[0] + nx * w, m[1] + ny * w); ctx.lineWidth = 9 * r.s; ctx.strokeStyle = '#141012'; ctx.lineCap = 'butt'; ctx.stroke(); ctx.restore(); } };   // нарукавники поверх рукава
export const telegrapher = () => { const c = make('telegrapher', 'L7_teleg', { hair: '#3a2a1c', eye: 'dot', mouth: 'flat', body: ['#8a8a86', '#5e5e5a', '#2a2a28'], inside: vestBack('#4a4a46'), shoe: '#1a1210' }); return c; };
export const TELEG_SLEEVE = '#d8d4c8';



// =====================================================================================================
// ---------- фильм (биты 2–13): новые герои, варианты костюма, статисты (film/assets; README там же) ----------
// Руки — только fatArms по суставам рига: person(..., { only: 'base' }) → fatArms(SLEEVE[name]) → fatLegs / walkLegs. Рот — только рот движка;
// усы/бороды/очки/шляпы сдвигаются вместе с лицом (offOf). Реальные люди — риг + 2–3 приметы из раскадровки, без портрета.
//   corbin()      Корбин: венчик седых волос, седые бакенбарды, круглые очки, серо-сиреневый сюртук; сутулость — tallK .92 + lean в постановке; платок — heldDraw hanky()
//   butterfield() Баттерфилд: тёмный пробор, усы + имперьял (клинышек ниже рта), тёмно-синий двубортный сюртук, все пуговицы застёгнуты
//   boutwell()    Бутвелл: лысина (со спины — купол кожи с венчиком), бородка клином (ниже рта), худой (rx ×.82); папка — heldDraw folder() из props_L7
//   porter()      Портер: ровный пробор, мундир с погонами и золотым аксельбантом
//   speyers()     Спейерс: цилиндр набекрень, всклокоченные волосы, распущенный галстук, капли пота
//   garfield()    Гарфилд: высокий лоб, окладистая каштановая борода (внутренний край ниже рта — рот в чистой коже), усы над ртом; бумага — heldDraw paperHeld()
//   farmer69()    фермер 1869, лицом в 3/4: шляпа, щетина (точки по челюсти, вдали от рта), подтяжки; мешок на плече — heldDraw sack()
//   gouldYoung() / gouldOld()  варианты Гулда (1856 — борода короче; поздний — седина в бороде и на висках). Тело и плечи рига — как у gould()
//   fiskColonel() Фиск БЕЗ мундира (ресёрч, факт 2.2: «Colonel» — номинальный командир полка НГ, дата для 1869 не подтверждена):
//                 его обычный сюртук + розетка-кокарда с двумя лентами на левом лацкане
//   extra(kind)   статисты (EXTRA_KINDS): worker, tanner, partner, bailiff, legislator, speaker, lady, monocle, fiskClerk, sentry, porterman, messenger,
//                 boyMessenger, grainBuyer, sweeper, doctor, mourner, mournerLady (у lady/mournerLady — юбка farmSkirt, SKIRT_KINDS)
//   walkLegs(ctx, F, s, o) / walkHands(C, ph, side)  — ходьба: person({ pose: { legs: [] }, ...walkHands }) → fatArms → walkLegs({ ph })
//   silhouette(ctx, draw, o) — тонировка любой фигуры в силуэт с каймой (Лёпп, статисты в контровом); leuppC() + cane()
//   chalkFigure(ctx, kind, x, y, s, o) — мел на доске: 'vanderbilt' | 'josie' | 'stokes' | 'man' | 'lady' (o.top — цилиндр)
//   stokesShadow, jennieHand, cameo (o.who 'grant'|'jennie'|'josie'|'man'), ladyDoor, judgeHand, watchmakerHand, smithSil — см. шапки функций
export const SLEEVE = { corbin: '#7e7088', butterfield: '#1e2a48', boutwell: '#3a3430', porter: '#26324e', speyers: '#4a3e36', garfield: '#3e3a36', farmer69: '#e4d4b0',
  gould: '#2a2426', fisk: '#5e4064', grant: '#2c3a58', leupp: '#2a2628', worker: '#e4d8c0', tanner: '#e4d4b0', partner: '#3a3230', bailiff: '#2e3448', legislator: '#3a3036', speaker: '#2a2228',
  lady: '#6a3a4a', monocle: '#4a4448', fiskClerk: '#efe6d2', sentry: '#2e3a5a', porterman: '#e8dcc4', messenger: '#5a4a3a', boyMessenger: '#4a5a6a', grainBuyer: '#6a5a40',
  sweeper: '#e4d8c0', doctor: '#2a2628', mourner: '#1a1618', mournerLady: '#1e1a1c' };

// очки: линзы по глазам движка (то же сжатие, что у лица), обрезаны контуром головы — в профиль не вылезают за лицо
const specs = (x, S, VW, p, rim = '#8a7a5a') => { if (isBack(VW)) return; const o = fOff(S, VW, p), comp = VW ? (VW.view === 'side' ? .6 : .86) : 1, R = VW && VW.view === 'side' ? 24 : 28;
  const ecx = (S.face.eyes[0].x + S.face.eyes[1].x) / 2, tw = (p && p.turn) || 0, E2 = S.face.eyes.map((e, i) => [(e.x - ecx) * comp + ecx + o - (i ? tw * S.head.ry * .2 : 0), e.y + 2]);
  inHead(x, S, () => { for (const [ex, ey] of E2) { x.beginPath(); x.arc(ex, ey, R, 0, TAU); x.fillStyle = 'rgba(225,235,240,.18)'; x.fill(); x.lineWidth = 5; x.strokeStyle = rim; x.stroke(); x.lineWidth = 2; x.strokeStyle = INK; x.stroke(); }
    path(x, [[E2[0][0] + R, E2[0][1] - 4], [(E2[0][0] + E2[1][0]) / 2, E2[0][1] - 12, E2[1][0] - R, E2[1][1] - 4]], 4, rim);
    for (const sd of [-1, 1]) { const e = E2[sd < 0 ? 0 : 1]; if (sd * o < 20) path(x, [[e[0] + sd * R, e[1] - 2], [sd * (S.head.rx - 2), e[1] - 8]], 3.5, rim); } }); };
const glassesC = (x, S, VW, p) => specs(x, S, VW, p);
// Корбин
// аудит: был венчик-«крылья» движка и плоские бакенбарды, приклеенные к краю головы. Теперь венчик над ушами + котлеты по щеке одной массой, едут с лицом; уши; очки внутри лица
const corbinFront = both(sideFringe({ lt: '#f4f2ee', dk: '#a09e9a', top: -76, bot: -8, w: 36 }), chops({ lt: '#e6e4e0', dk: '#8e8a84', w: 54, len: 98, top: -22 }), earsF, glassesC), corbinBack = baldBack('#b4b2ae');
HATS.L7_corbin = (x, Hd, S, VW, p) => isBack(VW) ? corbinBack(x, S) : corbinFront(x, S, VW, p);
export const corbin = () => { const c = make('corbin', 'L7_corbin', { hair: '#c8c6c2', brow: '#a8a6a2', eye: 'dot', mouth: 'flat', body: ['#a49aac', '#7e7088', '#40384a'],
  inside: frock({ lapel: '#625670', vest: '#8a8090', cravat: '#2a2430', chain: true, bow: true }), shoe: '#1a1416' }); c.spec.tallK = .92; return c; };
// Баттерфилд: усы-щёточка над ртом + имперьял ниже рта (рот движка y ≈ 50; клинышек с y 92)
const imperial = (x, S, VW, p) => { if (isBack(VW)) return; const o = offOf(VW, p), col = '#2a1e18';
  poly(x, [[o - 52, 34], [o - 26, 20, o, 26], [o + 26, 20, o + 52, 34], [o + 30, 42, o, 36], [o - 30, 42, o - 52, 34]], col, INK, 2.5);
  poly(x, [[o - 13, 84], [o, 80, o + 13, 84], [o + 3, 120], [o - 3, 120]], col, INK, 2.5); earsF(x, S, VW, p); };   // аудит: клинышек на подбородке внутри лица (висел под головой); уши
HATS.L7_butter = H7({ style: 'part', light: '#4a3a2c', mid: '#2a1e18', dark: '#100a06', gloss: .3 }, imperial);
const frockBut = ({ col, ink2 = '#0e1424', btn = '#d8b860' }) => cloth((x, S, VW) => { const ink = S.colors.ink;
  for (const sd of [-1, 1]) poly(x, [[sd * 40, -158], [sd * 118, -142], [sd * 128, -100], [sd * 96, -96]], col, ink, 5);
  if (isBack(VW)) { path(x, [[0, -140], [0, 160]], 3, 'rgba(0,0,0,.45)'); for (const sd of [-1, 1]) ell(x, sd * 22, 78, 6, 6, btn, ink, 2); return; }
  poly(x, [[-30, -168], [30, -168], [26, -140], [-26, -140]], '#f2ebdc', ink, 3);   // стоячий воротник рубашки
  poly(x, [[-60, -146], [60, -146], [54, 160], [-54, 160]], col, ink, 3.5);
  path(x, [[-34, -146], [0, -126], [34, -146]], 4, ink2);
  for (const py of [-110, -64, -18, 28, 74]) for (const sd of [-1, 1]) ell(x, sd * 28, py, 6, 6, btn, ink, 2);   // двубортный, все пуговицы
  path(x, [[-84, -126], [-56, -40]], 3, 'rgba(220,230,255,.18)'); });
export const butterfield = () => { const c = make('butterfield', 'L7_butter', { hair: '#2a1e18', eye: 'dot', mouth: 'flat', body: ['#3a4a6e', '#1e2a48', '#0c1224'], inside: frockBut({ col: '#1e2a48' }), shoe: '#0a0a10' }); c.spec.tallK = 1.04; return c; };
// Бутвелл: лысина, бородка клином (только подбородок, ниже рта)
// аудит: был «белый шар с точками» — боковые пряди движка узкие, клин бороды висел отдельно под головой. Теперь: венчик над ушами, уши, усы + эспаньолка одной формой вокруг рта
const boutFront = both(sideFringe({ lt: '#a8988a', dk: '#4a3c30', top: -62, bot: 30, w: 38 }), earsF, goatee({ lt: '#8a7a68', dk: '#4a3c30', drop: 36 })), boutBack = baldBack('#7a6a5a');
HATS.L7_boutwell = (x, Hd, S, VW, p) => isBack(VW) ? boutBack(x, S) : boutFront(x, S, VW, p);
export const boutwell = () => { const c = make('boutwell', 'L7_boutwell', { hair: '#6a5a4a', brow: '#4a3a2c', eye: 'dot', mouth: 'flat', body: ['#5a524c', '#3a3430', '#1a1614'],
  inside: frock({ lapel: '#2a2420', vest: '#3a3430', cravat: '#0e0c0c', bow: true }), shoe: '#141010' }); c.spec.body.rx *= .82; c.spec.tallK = 1.02; return c; };
// Портер: мундир с погонами и аксельбантом (золотые шнуры с плеча к груди)
const porterFront = H7({ style: 'part', light: '#6a5038', mid: '#3a2a1c', dark: '#1a120a', gloss: .35 });
const porterSide = both(chops({ lt: '#5a4430', dk: '#2a1c10', w: 30, len: 46, top: -30 }), earsF);
HATS.L7_porter = (x, Hd, S, VW, p) => { (isBack(VW) ? backHead : porterFront)(x, Hd, S, VW, p); porterSide(x, S, VW, p); };   // аудит: уши и короткие бакенбарды (едут с лицом)   // со спины — затылок кожей и короткая стрижка (как Грант)
const uniform = cloth((x, S, VW) => { const ink = S.colors.ink, col = '#26324e';
  for (const sd of [-1, 1]) { poly(x, [[sd * 40, -158], [sd * 118, -142], [sd * 128, -100], [sd * 96, -96]], col, ink, 5); poly(x, [[sd * 70, -160], [sd * 120, -150], [sd * 118, -132], [sd * 70, -142]], '#c8a050', ink, 3); }   // погоны
  const aig = sd => { for (let k = 0; k < 3; k++) path(x, [[sd * 100, -146], [sd * (96 - k * 6), -40 + k * 16, sd * 24, -100 + k * 12]], 5, k % 2 ? '#f0d488' : '#c8a050'); ell(x, sd * 24, -100, 7, 7, '#f0d488', ink, 2); };
  if (isBack(VW)) { path(x, [[0, -140], [0, 160]], 3, 'rgba(0,0,0,.45)'); for (let k = 0; k < 2; k++) path(x, [[-100, -146], [-112 + k * 6, -60 + k * 14]], 5, '#c8a050'); return; }   // со спины видна петля аксельбанта на плече
  poly(x, [[-30, -172], [30, -172], [26, -142], [-26, -142]], col, ink, 3);
  for (const py of [-120, -80, -40, 0, 40, 80]) ell(x, 0, py, 6, 6, '#d8b860', ink, 2);
  aig(1); });
export const porter = () => { const c = make('porter', 'L7_porter', { hair: '#3a2a1c', eye: 'dot', mouth: 'flat', body: ['#3a4a6e', '#26324e', '#10162a'], inside: uniform, shoe: '#0a0a10' }); return c; };
// Спейерс: цилиндр набекрень, взъерошенные волосы, пот
const askewTop = (x, S, VW, p) => { const h = S.head, rx = h.rx, ry = h.ry, o = 0; x.save(); x.translate(o + 30, -ry * .72); x.rotate(.28);
  poly(x, [[-rx * .62, 0], [-rx * .58, -ry * 1.1], [rx * .58, -ry * 1.1], [rx * .62, 0]], '#1e1a1c', INK, S.lw * .8); poly(x, [[-rx * .61, -34], [rx * .61, -34], [rx * .62, -8], [-rx * .62, -8]], '#3a2a2a', null);
  x.beginPath(); x.ellipse(0, 4, rx * 1.0, 18, 0, 0, TAU); x.fillStyle = '#141012'; x.fill(); x.lineWidth = S.lw * .7; x.strokeStyle = INK; x.stroke(); path(x, [[-rx * .4, -ry], [-rx * .3, -40]], 7, 'rgba(255,255,255,.18)'); x.restore();
  if (isBack(VW)) return; const oo = fOff(S, VW, p); earsF(x, S, VW, p);
  // аудит: капли едут с лицом и стоят СНАРУЖИ от глаз (±106 от центра лица); те, что уходят за контур головы, не рисуются — раньше капля ложилась на глаз в 3/4 и в профиль
  for (const [dx, dy, k] of [[-98, -38, 1], [100, -44, .8], [-92, 30, .7]]) { const px = oo + dx; if (Math.abs(px) > Math.sqrt(Math.max(0, 1 - (dy / ry) ** 2)) * rx - 16) continue;
    x.beginPath(); x.moveTo(px, dy - 18 * k); x.quadraticCurveTo(px + 11 * k, dy, px, dy + 9 * k); x.quadraticCurveTo(px - 11 * k, dy, px, dy - 18 * k); x.fillStyle = 'rgba(200,230,250,.95)'; x.fill(); x.lineWidth = 2.5; x.strokeStyle = INK; x.stroke(); } };   // капли пота у висков
// цилиндр набекрень: волосы видны только ниже линии полей (линия наклонена вместе с цилиндром) — из-за тульи шапка волос не торчит
const speyHair = H7({ style: 'messy', light: '#8a6a4a', mid: '#5a4030', dark: '#2a1a10', gloss: .1 });
HATS.L7_speyers = (x, Hd, S, VW, p) => { const ry = S.head.ry; x.save(); x.translate(30, -ry * .72); x.rotate(.28); x.beginPath(); x.rect(-900, 0, 1800, 1400); x.rotate(-.28); x.translate(-30, ry * .72); x.clip(); speyHair(x, Hd, S, VW, p); x.restore(); askewTop(x, S, VW, p); };
const looseTie = cloth((x, S, VW) => { const ink = S.colors.ink; for (const sd of [-1, 1]) poly(x, [[sd * 40, -158], [sd * 118, -142], [sd * 128, -100], [sd * 96, -96]], '#3a3028', ink, 5);
  if (isBack(VW)) { path(x, [[0, -140], [0, 160]], 3, 'rgba(0,0,0,.45)'); return; }
  poly(x, [[-40, -150], [40, -150], [34, 160], [-34, 160]], '#6a5a44', null); poly(x, [[-34, -152], [-4, -150], [-2, -110], [-30, -124]], '#f2ebdc', ink, 3); poly(x, [[34, -152], [10, -140], [20, -116], [38, -130]], '#f2ebdc', ink, 3);   // ворот нараспашку, кончик отогнут
  poly(x, [[-6, -140], [14, -134], [30, -70], [10, -40], [0, -80]], '#7a1a20', ink, 3);   // галстук съехал набок
  poly(x, [[-40, -150], [-92, -136], [-66, -80], [-40, 30], [-28, -100]], '#3a3028', ink, 4); poly(x, [[40, -150], [92, -136], [66, -80], [40, 30], [28, -100]], '#3a3028', ink, 4); });
export const speyers = () => { const c = make('speyers', 'L7_speyers', { hair: '#5a4030', eye: 'dot', mouth: 'flat', body: ['#6a5e54', '#4a3e36', '#221c18'], inside: looseTie, shoe: '#141010' }); return c; };
// Гарфилд: высокий лоб, окладистая борода вдоль челюсти и ниже подбородка; внутренний край бороды ниже рта — рот движка в коже
// аудит: борода висела клином ниже лица, лицо — белый ромб. Теперь конструкция принятого Гулда: борода от ушей по контуру головы с окном рта (рот движка), усы над окном,
// уши, высокий лоб (линия волос у макушки, М-образная); отличия от Гулда — каштан, залысины, борода шире и круглее, рост и полнота
const GF = { lt: '#a06a3a', dk: '#4a2a12' };
const garfBack = backHair({ cols: ['#a06a3a', '#6a3e1e', '#3a200c'], part: true, beard: '#7a4a26' });
HATS.L7_garfield = (x, Hd, S, VW, p) => { const h = S.head, rx = h.rx, ry = h.ry, of = fOff(S, VW, p), o = of * .55, om = of * 1.1;
  if (isBack(VW)) return garfBack(x, S);
  for (const sd of [-1, 1]) { if (sd * of > 25) continue; x.beginPath(); x.ellipse(sd * (rx - 4), 4, 16, 26, 0, 0, TAU); x.fillStyle = '#e2bc9e'; x.fill(); x.lineWidth = S.lw * .6; x.strokeStyle = INK; x.stroke(); }
  x.beginPath(); x.moveTo(-rx + 8, 8); x.quadraticCurveTo(-rx - 4, ry * .84, -rx * .5 + o, ry + 10); x.quadraticCurveTo(o, ry + 36, rx * .5 + o, ry + 10); x.quadraticCurveTo(rx + 4, ry * .84, rx - 8, 8);
  x.quadraticCurveTo(rx - 30, 42, Math.min(om + 56, rx - 40), 38); x.lineTo(Math.max(om - 56, -rx + 40), 38); x.quadraticCurveTo(-rx + 30, 42, -rx + 8, 8); x.closePath(); x.lineWidth = S.lw * .7; x.strokeStyle = INK; x.lineJoin = 'round'; x.stroke();
  x.moveTo(om + 47, 60); x.ellipse(om, 60, 47, 24, 0, 0, TAU); x.fillStyle = lg(x, 0, 20, 0, ry + 40, GF.lt, GF.dk); x.fill('evenodd');
  x.beginPath(); x.ellipse(om, 60, 47, 24, 0, 0, TAU); x.lineWidth = 2.5; x.strokeStyle = 'rgba(20,12,8,.35)'; x.stroke();
  for (let i = 0; i < 7; i++) path(x, [[-72 + i * 24 + o, ry - 8 + (i % 2) * 6], [-74 + i * 24 + o, ry + 14]], 2.5, 'rgba(255,220,180,.2)');
  poly(x, [[om - 60, 36], [om - 24, 14, om, 26], [om + 24, 14, om + 60, 36], [om + 26, 46, om, 37], [om - 26, 46, om - 60, 36]], '#7a4a26', INK, 2.5); path(x, [[om - 44, 32], [om - 22, 24, om - 6, 28]], 2.5, 'rgba(255,230,190,.3)');   // усы над окном рта
  poly(x, [[-rx + 2, -14], [-rx - 6, -ry * .78, -rx * .4, -ry - 6], [0, -ry - 14, rx * .4, -ry - 6], [rx + 6, -ry * .78, rx - 2, -14], [rx - 20, -40], [rx - 24, -90, o * 1.2 + 42, -104], [o * 1.2, -92], [o * 1.2 - 42, -104], [-rx + 24, -90, -rx + 20, -40]], lg(x, -rx, -ry, rx, -40, GF.lt, GF.dk), INK, S.lw * .8);
  path(x, [[-50, -ry + 2], [-10, -ry - 6, 36, -ry]], 5, 'rgba(255,255,255,.22)'); };
export const garfield = () => { const c = make('garfield', 'L7_garfield', { hair: '#5a3a1e', brow: '#4a2e16', eye: 'dot', mouth: 'flat', body: ['#5e5852', '#3e3a36', '#1a1816'],
  inside: frock({ lapel: '#2e2a26', vest: '#4a443e', cravat: '#141012', bow: true }), shoe: '#141010' }); c.spec.body.rx *= 1.12; c.spec.tallK = 1.06; return c; };
// фермер 1869: шляпа, щетина по челюсти (точки вдали от рта), подтяжки
// аудит: шляпа сидела на взъерошенной шапке волос («цветная капуста» над тульёй), поля лежали на глазах, щетина — квадратные пиксели, не ехала с лицом.
// Теперь: короткие волосы под шляпой, тулья закрывает макушку, поля выше бровей; щетина — мягкая тень по челюсти + точки, едет с лицом; уши; со спины — затылок как у Гранта
const stubble = (x, S, VW, p) => { if (isBack(VW)) return; const of = fOff(S, VW, p), rx = S.head.rx, ry = S.head.ry;
  inHead(x, S, () => { x.save(); x.beginPath(); x.ellipse(0, 0, rx, ry, 0, 0, TAU); x.moveTo(of * .9 + rx - 30, -16); x.ellipse(of * .9, -16, rx - 30, ry - 6, 0, 0, TAU); { const g = x.createLinearGradient(0, 0, 0, 70); g.addColorStop(0, 'rgba(90,66,48,0)'); g.addColorStop(1, 'rgba(90,66,48,.3)'); x.fillStyle = g; } x.fill('evenodd');
    for (let i = 0; i < 46; i++) { const a = Math.PI * (.08 + (i % 23) * .0365), r = 1 - 0.07 - Math.floor(i / 23) * .08 - ((i * 7) % 5) * .008, px = of * .5 + Math.cos(a) * rx * r, py = Math.sin(a) * ry * r; if (py < 30) continue; x.beginPath(); x.arc(px, py, 2.2, 0, TAU); x.fillStyle = 'rgba(50,34,24,.5)'; x.fill(); } x.restore(); }); };
const f69Front = H7({ style: 'buzz', light: '#8a7050', mid: '#5a4430', dark: '#2a1e12' });
HATS.L7_farmer69 = (x, Hd, S, VW, p) => { underBrim(x, S => -S.head.ry * .7, S, () => (isBack(VW) ? backHead : f69Front)(x, Hd, S, VW, p)); stubble(x, S, VW, p); earsF(x, S, VW, p); const h = S.head, rx = h.rx, ry = h.ry, o = 0, y0 = -ry * .7;
  poly(x, [[o - rx * .82, y0], [o - rx * .8, -ry * 1.42, o, -ry * 1.46], [o + rx * .8, -ry * 1.42, o + rx * .82, y0]], lg(x, -rx, 0, rx, 0, '#7e6440', '#4a3820'), INK, S.lw * .8);
  poly(x, [[o - rx * .82, y0 - 26], [o + rx * .82, y0 - 26], [o + rx * .82, y0 - 4], [o - rx * .82, y0 - 4]], '#3a2a18', null);
  path(x, [[o - rx * .3, -ry * 1.36], [o - rx * .05, -ry * 1.2, o + rx * .2, -ry * 1.36]], 4, 'rgba(0,0,0,.25)');   // залом тульи
  x.beginPath(); x.ellipse(o, y0, rx * 1.42, 22, 0, 0, TAU); x.fillStyle = lg(x, -rx, 0, rx, 0, '#6a5230', '#3e2e18'); x.fill(); x.lineWidth = S.lw * .7; x.strokeStyle = INK; x.stroke(); path(x, [[o - rx * 1.1, y0 - 6], [o, y0 - 16, o + rx * .6, y0 - 12]], 3, 'rgba(255,230,180,.25)'); };
const farmFront = cloth((x, S, VW) => { const ink = S.colors.ink;
  if (isBack(VW)) { for (const sd of [-1, 1]) path(x, [[sd * 44, -160], [sd * 18, 0], [sd * 40, 160]], 12, '#4a3020'); return; }
  poly(x, [[-34, -160], [0, -124], [34, -160], [30, -170], [-30, -170]], '#e4d4b0', ink, 3); for (const sd of [-1, 1]) path(x, [[sd * 46, -160], [sd * 40, 160]], 13, '#4a3020');
  for (const py of [-100, -60, -20]) ell(x, 0, py, 4, 4, '#8a7a5a', ink, 1.5); path(x, [[-84, -60], [-94, 0, -84, 60]], 9, 'rgba(255,255,255,.15)'); });
export const farmer69 = () => { const c = make('farmer69', 'L7_farmer69', { hair: '#5a4430', brow: '#3a2a1a', eye: 'dot', mouth: 'flat', body: ['#d8c8a0', '#b8a47a', '#6a5a3e'], inside: farmFront, shoe: '#2a1a10' }); c.spec.body.rx *= 1.08; return c; };

// Гулд — варианты: тот же рисунок, что HATS.L7_gould, с длиной бороды (len) и сединой (grey 0..1)
const mixC = (a, b, k) => '#' + [0, 2, 4].map(i => Math.round(parseInt(a.substr(1 + i, 2), 16) * (1 - k) + parseInt(b.substr(1 + i, 2), 16) * k).toString(16).padStart(2, '0')).join('');
const gouldVar = ({ len = 1, grey = 0 }) => (x, Hd, S, VW, p) => { const h = S.head, rx = h.rx, ry = h.ry, of = offOf(VW, p) * (h.ry / 126), o = of * .55, om = of * 1.1;
  const LT = mixC(GH.lt, '#b0aca8', grey * .75), DK = mixC(GH.dk, '#6a6662', grey * .6);
  if (isBack(VW)) return backHair({ cols: [mixC('#583c2c', '#b8b4b0', grey * .7), mixC('#30201a', '#8a8682', grey * .65), mixC('#160c08', '#5a5652', grey * .6)], part: true, beard: LT })(x, S);
  for (const sd of [-1, 1]) { if (sd * of > 25) continue; x.beginPath(); x.ellipse(sd * (rx - 4), 8, 16, 26, 0, 0, TAU); x.fillStyle = '#e2bc9e'; x.fill(); x.lineWidth = S.lw * .6; x.strokeStyle = INK; x.stroke(); }
  const by = ry * (.93 + .07 * len), bl = 4 + 20 * len;   // аудит: низ бороды всегда по контуру головы (при len .3 под бородой торчал белый серп подбородка); длина — только свес ниже контура
  x.beginPath(); x.moveTo(-rx + 10, 10); x.quadraticCurveTo(-rx + 2, by * .8, -rx * .45 + o, by + 6); x.quadraticCurveTo(o, by + bl, rx * .45 + o, by + 6); x.quadraticCurveTo(rx - 2, by * .8, rx - 10, 10);
  x.quadraticCurveTo(rx - 34, 34, om + 50, 34); x.lineTo(om - 50, 34); x.quadraticCurveTo(-rx + 34, 34, -rx + 10, 10); x.closePath(); x.lineWidth = S.lw * .7; x.strokeStyle = INK; x.lineJoin = 'round'; x.stroke();
  const wy = 26 * Math.min(1, .72 + .28 * len); x.ellipse(om, 56, 46, wy, 0, 0, TAU);
  const bg = x.createLinearGradient(0, 20, 0, by + 40); bg.addColorStop(0, LT); bg.addColorStop(1, DK); x.fillStyle = bg; x.fill('evenodd');
  if (grey) for (let i = 0; i < 9; i++) path(x, [[-80 + i * 20 + o, by - 26 + (i % 3) * 8], [-82 + i * 20 + o, by - 2]], 3, 'rgba(235,232,228,.55)');   // седые пряди
  x.beginPath(); x.ellipse(om, 56, 46, wy, 0, 0, TAU); x.lineWidth = 2.5; x.strokeStyle = 'rgba(20,12,8,.35)'; x.stroke();
  poly(x, [[om - 46, 30], [om - 20, 20, om, 26], [om + 20, 20, om + 46, 30], [om + 20, 36, om, 32], [om - 20, 36, om - 46, 30]], DK, INK, 2.5);
  const hg = x.createLinearGradient(-rx, -ry, rx, -40); hg.addColorStop(0, LT); hg.addColorStop(1, DK);
  poly(x, [[-rx + 2, -30], [-rx - 6, -ry * .75, -rx * .4, -ry - 6], [0, -ry - 14, rx * .4, -ry - 6], [rx + 6, -ry * .75, rx - 2, -30], [rx - 18, -46], [om + 60, -78, om - 26, -84], [om - 34, -100], [om - 50, -82], [-rx + 18, -46]], hg, INK, S.lw * .8);
  if (grey) for (const sd of [-1, 1]) path(x, [[sd * (rx - 8), -36], [sd * (rx - 14), -64]], 7, 'rgba(235,232,228,.75)');   // седые виски
  path(x, [[om - 34, -100], [om - 40, -128]], 3, 'rgba(0,0,0,.4)'); };
HATS.L7_gouldY = gouldVar({ len: .3 }); HATS.L7_gouldO = gouldVar({ len: 1, grey: 1 });
const gouldLike = (hat) => { const c = make('gould', hat, { hair: '#141012', brow: '#141012', eye: 'dot', mouth: 'flat', body: ['#3e3638', '#1e1a1c', '#0a0809'],
  inside: frock({ lapel: '#141012', vest: '#2a2224', cravat: '#0c0a0b', chain: true, bow: true }), shoe: '#0a0809' }); c.spec.tallK = .84; c.spec.body.rx *= 1.3;
  const sh = c.spec.rig.sh; c.spec.rig = { ...c.spec.rig, sh: [[-112, sh[0][1] + 8], [112, sh[1][1] + 8]] }; return c; };
export const gouldYoung = () => gouldLike('L7_gouldY');
export const gouldOld = () => gouldLike('L7_gouldO');
// Фиск «Colonel»: его сюртук + розетка-кокарда (сине-бело-красные лепестки, латунная пуговица, две ленты) на левом лацкане
const cockade = cloth((x, S, VW) => { if (isBack(VW)) return; const ink = S.colors.ink;
  poly(x, [[52, -60], [40, 30], [56, 14], [68, 34], [66, -56]], '#2a3a6a', ink, 2.5); poly(x, [[66, -60], [74, 26], [86, 10], [98, 28], [82, -56]], '#8a1c24', ink, 2.5);
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; ell(x, 66 + Math.cos(a) * 22, -76 + Math.sin(a) * 22, 11, 11, ['#2a3a6a', '#f2ebdc', '#8a1c24'][i % 3], ink, 1.5); }
  ell(x, 66, -76, 14, 14, '#c8a050', ink, 2.5); ell(x, 62, -80, 4, 4, '#f0d488', null); });
const fiskFrock = frock({ lapel: '#4a2e50', vest: '#d8b86a', check: 'rgba(120,60,30,.45)', cravat: '#8a1c24', pin: true, chain: true });
export const fiskColonel = () => { const c = make('fisk', 'L7_fisk', { hair: '#a85a28', brow: '#7a3a18', eye: 'dot', mouth: 'open', body: ['#8a6a8e', '#5e4064', '#2c1c30'],
  inside: (x, B, S, VW) => { fiskFrock(x, B, S, VW); cockade(x, B, S, VW); }, shoe: '#1a1012' }); c.spec.body.rx *= 1.42; c.spec.tallK = 1.04; return c; };

// ---------- статисты ----------
const capHat = (col, peak = '#141010', kepi = false) => (x, S, VW, p) => { const h = S.head, rx = h.rx, ry = h.ry, o = 0, f = VW ? VW.facing : 1;
  if (kepi) { poly(x, [[o - rx * .93, -ry * .45], [o - rx * .84, -ry * 1.14], [o + rx * .7, -ry * 1.22], [o + rx * .93, -ry * .45]], col, INK, S.lw * .8); path(x, [[o - rx * .8, -ry * .55], [o + rx * .8, -ry * .55]], 6, '#c8a050'); }
  else { x.beginPath(); x.ellipse(o, -ry * .5, rx * .98, ry * .56, 0, Math.PI, TAU); x.closePath(); x.fillStyle = col; x.fill(); x.lineWidth = S.lw * .8; x.strokeStyle = INK; x.stroke(); ell(x, o, -ry * 1.04, 10, 8, peak, INK, 2); }
  if (!isBack(VW)) poly(x, [[o - rx * .7, -ry * .5], [o + rx * .7 + f * 30, -ry * .5], [o + rx * .5 + f * 40, -ry * .34], [o - rx * .5, -ry * .4]], peak, INK, S.lw * .6); };
const topHat = (col = '#1a1618', tall = 1) => (x, S, VW, p) => { const h = S.head, rx = h.rx, ry = h.ry, o = 0;
  poly(x, [[o - rx * .7, -ry * .66], [o - rx * .64, -ry * (.66 + .9 * tall)], [o + rx * .64, -ry * (.66 + .9 * tall)], [o + rx * .7, -ry * .66]], col, INK, S.lw * .8);
  poly(x, [[o - rx * .68, -ry * .9], [o + rx * .68, -ry * .9], [o + rx * .69, -ry * .74], [o - rx * .69, -ry * .74]], '#0c0a0a', null);
  x.beginPath(); x.ellipse(o, -ry * .66, rx * .98, 18, 0, 0, TAU); x.fillStyle = col; x.fill(); x.lineWidth = S.lw * .7; x.strokeStyle = INK; x.stroke(); path(x, [[o - rx * .36, -ry * (.7 + .8 * tall)], [o - rx * .3, -ry * .8]], 7, 'rgba(255,255,255,.16)'); };
const monocle = (x, S, VW, p) => { if (isBack(VW)) return; const o = offOf(VW, p), e = S.face.eyes[1]; x.beginPath(); x.arc(e.x * .88 + o, e.y + 2, 30, 0, TAU); x.fillStyle = 'rgba(225,235,240,.22)'; x.fill(); x.lineWidth = 5; x.strokeStyle = '#c8a050'; x.stroke(); path(x, [[e.x * .88 + o + 22, e.y + 24], [e.x * .88 + o + 44, e.y + 150]], 2.5, '#c8a050'); };
const veil = (x, S, VW, p) => { const h = S.head, rx = h.rx, ry = h.ry, o = 0; poly(x, [[o - rx - 20, 60], [o - rx - 10, -ry * .9, o, -ry - 30], [o + rx + 10, -ry * .9, o + rx + 20, 60], [o + rx * .7, -60, o, -ry * .8], [o - rx * .7, -60, o - rx - 20, 60]], 'rgba(16,12,14,.92)', INK, 3); };
const bowlerX = (x, S, VW, p) => bowlerHat(x, S, VW, p, '#3a3026');
HATS.L7_x_worker = H7({ style: 'messy', light: '#7a5a3e', mid: '#4e3624', dark: '#24160c' }, capHat('#4a4038'), S => -S.head.ry * .5);
HATS.L7_x_tanner = H7({ style: 'buzz', light: '#8a6a48', mid: '#5a3c26', dark: '#2a1a10' });
HATS.L7_x_partner = H7({ style: 'part', light: '#5a4a3a', mid: '#3a2a1e', dark: '#140c08' }, both(sideburns('#3a2a1e'), topHat()), S => -S.head.ry * .66);
HATS.L7_x_bailiff = H7({ style: 'buzz', light: '#5a4a3a', mid: '#3a2a1e', dark: '#140c08' }, capHat('#22283a', '#0c0e14', true), S => -S.head.ry * .45);
HATS.L7_x_legis = H7({ style: 'fringeBald', light: '#c8c0b4', mid: '#9a9084', dark: '#5a5248' }, beard);
HATS.L7_x_speaker = H7({ style: 'part', light: '#e8e4dc', mid: '#b8b2a8', dark: '#7a746a' }, sideburns('#b8b2a8'));
HATS.L7_x_lady = H7({ style: 'bun', light: '#8a5a3a', mid: '#5a3420', dark: '#2a160a', gloss: .3 });
HATS.L7_x_monocle = H7({ style: 'part', light: '#a89a8a', mid: '#7a6c5e', dark: '#3e342a', gloss: .3 }, both(monocle, topHat('#2a2424', .8)), S => -S.head.ry * .66);
HATS.L7_x_fclerk = H7({ style: 'part', light: '#c89a5a', mid: '#9a6a30', dark: '#4a3010' });
HATS.L7_x_sentry = H7({ style: 'buzz', light: '#5a4a3a', mid: '#3a2a1e', dark: '#140c08' }, capHat('#26324e', '#0c0e14', true), S => -S.head.ry * .45);
HATS.L7_x_porterman = H7({ style: 'messy', light: '#9a8a7a', mid: '#6a5a4a', dark: '#3a2e24' }, capHat('#3a3a48'), S => -S.head.ry * .5);
HATS.L7_x_messenger = H7({ style: 'messy', light: '#6a4a34', mid: '#3a2618', dark: '#1a0e08' }, bowlerX, S => -S.head.ry * .5 - 2);
HATS.L7_x_boymsg = H7({ style: 'messy', light: '#c89a5a', mid: '#9a6a30', dark: '#4a3010' }, capHat('#2e3a4a'), S => -S.head.ry * .5);
HATS.L7_x_grain = H7({ style: 'part', light: '#8a7050', mid: '#5a4430', dark: '#2a1e12' }, both(sideburns('#5a4430'), (x, S, VW, p) => { const h = S.head, o = 0; x.beginPath(); x.ellipse(o, -h.ry * .5, h.rx * .92, h.ry * .66, 0, Math.PI, TAU); x.closePath(); x.fillStyle = '#3a3026'; x.fill(); x.lineWidth = S.lw * .8; x.strokeStyle = INK; x.stroke(); x.beginPath(); x.ellipse(o, -h.ry * .5, h.rx * 1.3, 18, 0, 0, TAU); x.fill(); x.stroke(); }), S => -S.head.ry * .5);
HATS.L7_x_sweeper = H7({ style: 'fringeBald', light: '#9a9a96', mid: '#6a6a66', dark: '#3a3a36' });
HATS.L7_x_doctor = H7({ style: 'part', light: '#9a9a96', mid: '#6a6a66', dark: '#3a3a36', gloss: .3 }, glassesC);
HATS.L7_x_mourner = H7({ style: 'part', light: '#4a3a2e', mid: '#2a1e16', dark: '#0e0a08' }, topHat('#121012'), S => -S.head.ry * .66);
HATS.L7_x_mlady = H7({ style: 'bun', light: '#3a2e26', mid: '#1e1612', dark: '#0a0606' }, veil);
const apronC = cloth((x, S, VW) => { const ink = S.colors.ink; if (isBack(VW)) { path(x, [[-80, -20], [80, -20]], 10, '#5a3a22'); return; }
  poly(x, [[-34, -160], [0, -124], [34, -160], [30, -170], [-30, -170]], '#e4d4b0', ink, 3); poly(x, [[-70, -110], [70, -110], [86, 160], [-86, 160]], '#7a5232', ink, 4); path(x, [[-70, -110], [-40, -170]], 6, '#5a3a22'); path(x, [[70, -110], [40, -170]], 6, '#5a3a22'); });
const shirtVest = (vest, shirt = '#e4d8c0') => cloth((x, S, VW) => { const ink = S.colors.ink; if (isBack(VW)) { poly(x, [[-96, -150], [96, -150], [90, 120], [-90, 120]], vest, ink, 4); return; }
  poly(x, [[-34, -160], [0, -124], [34, -160], [30, -170], [-30, -170]], shirt, ink, 3); poly(x, [[-80, -140], [-20, -110], [-20, 140], [-84, 130]], vest, ink, 3.5); poly(x, [[80, -140], [20, -110], [20, 140], [84, 130]], vest, ink, 3.5);
  for (const py of [-60, -10, 40, 90]) ell(x, 22, py, 4.5, 4.5, '#c8a050', ink, 1.5); });
const dressG = (col, lace = '#f2ebdc') => cloth((x, S, VW) => { const ink = S.colors.ink; for (const sd of [-1, 1]) poly(x, [[sd * 30, -160], [sd * 112, -146], [sd * 124, -100], [sd * 90, -96]], col, ink, 4);
  if (isBack(VW)) return; poly(x, [[-26, -172], [26, -172], [24, -144], [-24, -144]], lace, ink, 3); poly(x, [[-40, -144], [40, -144], [24, 40], [-24, 40]], col, ink, 3); for (const py of [-120, -84, -48, -12]) ell(x, 0, py, 4, 4, '#c8a050', ink, 1.5); });
const XS = { worker: ['L7_x_worker', ['#efe4cc', '#d8ccb0', '#8a7a62'], shirtVest('#4a3e2e')], tanner: ['L7_x_tanner', ['#efe4cc', '#d8ccb0', '#8a7a62'], apronC],
  partner: ['L7_x_partner', ['#5a524c', '#3a3230', '#1a1614'], frock({ lapel: '#2a2220', vest: '#5a4a3a', cravat: '#141010', chain: true })],
  bailiff: ['L7_x_bailiff', ['#4a5068', '#2e3448', '#141824'], frockBut({ col: '#2e3448' })],
  legislator: ['L7_x_legis', ['#5a5054', '#3a3036', '#1a1618'], frock({ lapel: '#2a2226', vest: '#4a3e42', cravat: '#141012', bow: true })],
  speaker: ['L7_x_speaker', ['#4a4248', '#2a2228', '#0e0c0e'], frock({ lapel: '#1a1418', vest: '#2a2228', cravat: '#f2ebdc', bow: true })],
  lady: ['L7_x_lady', ['#8a5a6a', '#6a3a4a', '#341a24'], dressG('#6a3a4a')], monocle: ['L7_x_monocle', ['#6a6468', '#4a4448', '#221e22'], frock({ lapel: '#2e2a2e', vest: '#8a7a5a', cravat: '#2a1a2a', chain: true })],
  fiskClerk: ['L7_x_fclerk', ['#f2ebdc', '#d8ccb4', '#8a7a62'], shirtVest('#5a2a2a', '#f2ebdc')], sentry: ['L7_x_sentry', ['#4a5a7a', '#2e3a5a', '#141c30'], frockBut({ col: '#2e3a5a' })],
  porterman: ['L7_x_porterman', ['#f2ebdc', '#d8ccb4', '#8a7a62'], shirtVest('#3a3a48')], messenger: ['L7_x_messenger', ['#7a6a5a', '#5a4a3a', '#2a2018'], shirtVest('#3a2e24')],
  boyMessenger: ['L7_x_boymsg', ['#6a7a8a', '#4a5a6a', '#242e38'], frockBut({ col: '#4a5a6a', btn: '#c8a050' })], grainBuyer: ['L7_x_grain', ['#8a7a5a', '#6a5a40', '#3a3020'], frock({ lapel: '#4a3e2a', vest: '#7a6a4a', cravat: '#2a1a10', chain: true })],
  sweeper: ['L7_x_sweeper', ['#efe4cc', '#d8ccb0', '#8a7a62'], shirtVest('#4a3e30')], doctor: ['L7_x_doctor', ['#4a4448', '#2a2628', '#0e0c0e'], frock({ lapel: '#141214', vest: '#2a2628', cravat: '#0e0c0e', chain: true, bow: true })],
  mourner: ['L7_x_mourner', ['#2e2a2c', '#1a1618', '#08060a'], frock({ lapel: '#0e0c0e', vest: '#1a1618', cravat: '#08060a' })], mournerLady: ['L7_x_mlady', ['#2e2a2c', '#1e1a1c', '#08060a'], dressG('#1e1a1c', '#2a2628')] };
export const extra = (kind) => { const [hat, body, inside] = XS[kind]; const c = make('x_' + kind, hat, { hair: '#3a2a1e', eye: 'dot', mouth: 'flat', body, inside, shoe: '#141010' });
  if (kind === 'boyMessenger') { c.spec.tallK = .72; c.spec.head.rx *= 1.12; c.spec.head.ry *= 1.12; } if (kind === 'lady' || kind === 'mournerLady') c.spec.tallK = .92; if (kind === 'legislator') c.spec.body.rx *= 1.18; return c; };
export const EXTRA_KINDS = Object.keys(XS);
export const SKIRT_KINDS = new Set(['lady', 'mournerLady']);

// ---------- ходьба: брюки по фазе шага (ноги рига скрыты: person({ pose: { legs: [] } })) ----------
// F — экранная точка ступней, s — пикс. на ед. фигуры (fs·tallK·k), o.ph — фаза шага 0..1, o.side — в профиль (ноги ножницами), иначе спиной/лицом (шаг читается по подъёму ботинок)
export function walkLegs(ctx, F, s, o = {}) { const { col = '#2a2228', shoe = '#141012', facing = 1, ph = 0, top = -330, w = 40, back = false, side = false } = o, a = Math.sin(ph * TAU) * .34;
  ctx.save(); { const rec = nearBody(ctx, F, s); if (rec) outsideBody(ctx, rec); } ctx.translate(F[0], F[1] - Math.abs(Math.cos(ph * TAU)) * 6 * s); ctx.scale(s, s); ctx.lineJoin = 'round';   // таз и бёдра — под корпусом (ошибка C)
  const legs = side ? [[-1, a], [1, -a]] : [[-1, 0, Math.max(0, Math.sin(ph * TAU)) * 40], [1, 0, Math.max(0, -Math.sin(ph * TAU)) * 40]];
  for (const [sd, ang, lift = 0] of legs) { ctx.save(); ctx.translate(side ? 0 : sd * 34, top); ctx.rotate(side ? ang * facing : 0); const L = -top - 20 - lift;
    poly(ctx, [[-w / 2 - 2, 0], [w / 2 + 2, 0], [w / 2, L], [-w / 2, L]], col, INK, 6); path(ctx, [[-sd * 6, 20], [-sd * 6, L - 20]], 3, 'rgba(255,255,255,.12)');
    const toe = back ? 0 : facing * (side ? 34 : 22); poly(ctx, [[-w / 2 - 4 + Math.min(0, toe), L - 4], [w / 2 + 4 + Math.max(0, toe), L - 4], [w / 2 + 14 + Math.max(0, toe), L + 24], [-w / 2 - 14 + Math.min(0, toe), L + 24]], shoe, INK, 5); ctx.restore(); }
  poly(ctx, [[-w - 16, top - 40], [w + 16, top - 40], [w + 14, top + 30], [0, top + 44], [-w - 14, top + 30]], col, INK, 6);
  ctx.restore(); }
export const walkHands = (C, ph, side = false) => { const y = C.spec.rig.sh[0][1] + 300, a = Math.sin(ph * TAU) * (side ? 90 : 26);
  return side ? { L: { k: 1, fig: [-a, y - Math.abs(a) * .15] }, R: { k: 1, fig: [a, y - Math.abs(a) * .15] } } : { L: { k: 1, fig: [-120, y + a] }, R: { k: 1, fig: [120, y - a] } }; };

// ---------- силуэты (тонировка через offscreen, как thug) ----------
// silhouette(ctx, draw, o): draw(x) рисует фигуру в offscreen (тем же transform), затем всё тонируется: o.k — плотность, o.col — цвет,
// o.vest { x, y, rx, ry, col } — светлая зона (жилет Лёппа), o.rim — цвет каймы, o.light [dx, dy] — откуда свет, o.cx/o.cy — центр фигуры (экран)
let SIL_CV = null;
export function silhouette(ctx, draw, o = {}) { const W0 = ctx.canvas.width, H0 = ctx.canvas.height; if (!SIL_CV || SIL_CV.width !== W0 || SIL_CV.height !== H0) SIL_CV = new OffscreenCanvas(W0, H0);
  const x = SIL_CV.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, W0, H0); x.setTransform(ctx.getTransform()); const r = draw(x);
  x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-atop'; x.fillStyle = `rgba(48,28,18,${Math.min(o.k ?? .5, .5)})`; x.fillRect(0, 0, W0, H0);   // ревью S4: не плоский вырез — фигура в тени (лицо телесное, костюм тёмный с контуром), непрозрачная
  if (o.face !== false) warmFace(x, r, .75);
  if (o.vest) { x.fillStyle = o.vest.col || 'rgba(214,196,160,.85)'; x.beginPath(); x.ellipse(o.vest.x, o.vest.y, o.vest.rx, o.vest.ry, 0, 0, TAU); x.fill(); }
  if (o.rim !== false && o.cx != null) { const [lx, ly] = o.light || [-1, -.6], R = o.R || 300, g = x.createLinearGradient(o.cx + lx * R, o.cy + ly * R, o.cx, o.cy); g.addColorStop(0, o.rim || 'rgba(255,200,120,.75)'); g.addColorStop(.55, 'rgba(255,200,120,0)'); x.fillStyle = g; x.fillRect(0, 0, W0, H0); }
  x.restore(); ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(SIL_CV, 0, 0); ctx.restore(); return r; }
// Лёпп: силуэт с каймой — высокий цилиндр, трость, светлый жилет; без лица
HATS.L7_leupp = H7({ style: 'part', light: '#5a4a3a', mid: '#3a2a1e', dark: '#140c08' }, topHat('#1a1618', 1.25), S => -S.head.ry * .66);
export const leuppC = () => { const c = make('leupp', 'L7_leupp', { hair: '#3a2a1e', eye: 'dot', mouth: 'flat', body: ['#4a4448', '#2a2628', '#0e0c0e'], inside: frock({ lapel: '#141214', vest: '#d8ccb0', cravat: '#0e0c0e', chain: true }), shoe: '#0a0808' }); c.spec.tallK = 1.08; return c; };
// трость в кисти (heldDraw): P — кисть, ручка-крюк латунью, наконечник вниз
export const cane = (f = 1) => (ctx, P, s) => { ctx.save(); ctx.translate(P[0], P[1]); ctx.scale(s * f, s); path(ctx, [[0, -10], [10, 400]], 16, INK); path(ctx, [[0, -10], [10, 400]], 9, '#3a2a1e'); ctx.beginPath(); ctx.arc(-16, -12, 18, Math.PI * 1.05, TAU * .99); ctx.lineWidth = 13; ctx.strokeStyle = '#c8a050'; ctx.stroke(); ctx.restore(); };

// мел на доске: силуэт кодом (обводка мелом + полупрозрачная заливка), без лица. (x, y) — точка под ногами, рост ≈ 470·s
const chalkStroke = (ctx, w, a = .9) => { ctx.lineWidth = w; ctx.strokeStyle = `rgba(244,230,192,${a})`; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.stroke(); };
export function chalkFigure(ctx, kind, x, y, s = 1, o = {}) { ctx.save(); ctx.translate(x, y); ctx.scale(s * (o.facing || 1), s); ctx.globalAlpha = o.a ?? 1;
  const fillC = 'rgba(244,230,192,.16)', head = (hx, hy, r) => { ctx.beginPath(); ctx.arc(hx, hy, r, 0, TAU); ctx.fillStyle = fillC; ctx.fill(); chalkStroke(ctx, 7); };
  const body = (pts) => { ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); for (const q of pts.slice(1)) q.length === 4 ? ctx.quadraticCurveTo(...q) : ctx.lineTo(...q); ctx.closePath(); ctx.fillStyle = fillC; ctx.fill(); chalkStroke(ctx, 7); };
  if (kind === 'lady' || kind === 'josie') {   // высокая причёска, турнюр, веер
    if (kind === 'josie') { ctx.beginPath(); ctx.ellipse(-4, -384, 30, 36, 0, 0, TAU); ctx.fillStyle = fillC; ctx.fill(); chalkStroke(ctx, 6); ctx.beginPath(); ctx.arc(8, -424, 18, 0, TAU); ctx.fill(); chalkStroke(ctx, 5); }
    head(0, -330, 34); body([[-14, -296], [-40, -250], [-30, -170], [-60, -60], [-70, 0], [96, 0], [96, -60, 64, -112], [40, -150], [30, -250], [14, -296]]);
    ctx.beginPath(); ctx.moveTo(52, -140); ctx.quadraticCurveTo(110, -120, 100, -40); chalkStroke(ctx, 5, .7);   // турнюр
    if (kind === 'josie') { ctx.beginPath(); ctx.moveTo(-36, -236); ctx.lineTo(-104, -262); chalkStroke(ctx, 7); ctx.beginPath(); ctx.moveTo(-104, -262); ctx.arc(-104, -262, 64, -2.5, -1.1); ctx.closePath(); ctx.fillStyle = fillC; ctx.fill(); chalkStroke(ctx, 5);
      for (let i = 0; i < 6; i++) { const an = -2.5 + i * .28; ctx.beginPath(); ctx.moveTo(-104, -262); ctx.lineTo(-104 + Math.cos(an) * 64, -262 + Math.sin(an) * 64); chalkStroke(ctx, 2.5, .6); } } }
  else { head(0, -330, 34); body([[-20, -296], [-56, -270], [-56, -160], [-44, -150], [-30, 0], [-6, 0], [0, -110], [6, 0], [30, 0], [44, -150], [56, -160], [56, -270], [20, -296]]);
    if (kind === 'vanderbilt' || kind === 'stokes' || o.top) { ctx.beginPath(); ctx.rect(-26, -440, 52, 84); ctx.fillStyle = fillC; ctx.fill(); chalkStroke(ctx, 6); ctx.beginPath(); ctx.moveTo(-46, -356); ctx.lineTo(46, -356); chalkStroke(ctx, 7); }
    if (kind === 'vanderbilt') { for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sd * 30, -342); ctx.quadraticCurveTo(sd * 48, -300, sd * 22, -286); chalkStroke(ctx, 10); }   // бакенбарды
      ctx.beginPath(); ctx.moveTo(56, -176); ctx.lineTo(96, -170); ctx.lineTo(102, 0); chalkStroke(ctx, 6); ctx.beginPath(); ctx.arc(84, -180, 13, Math.PI, TAU); chalkStroke(ctx, 6); }   // трость
    if (kind === 'stokes') { body([[-56, -280], [-100, -150], [-60, -138], [56, -150], [100, -150], [56, -280]]);   // пелерина
      ctx.beginPath(); ctx.moveTo(50, -250); ctx.lineTo(200, -262); chalkStroke(ctx, 14); } }   // вытянутая рука
  ctx.restore(); }
// тень Стоукса на стене: цилиндр, пелерина, вытянутая рука; o.skew — наклон по стене, o.blur, o.a
export function stokesShadow(ctx, x, y, s = 1, o = {}) { ctx.save(); ctx.translate(x, y); ctx.scale(s * (o.facing || 1), s); ctx.transform(1, 0, o.skew ?? -.2, 1, 0, 0); ctx.globalAlpha = o.a ?? .72; ctx.filter = `blur(${(o.blur ?? 3)}px)`; ctx.fillStyle = o.col || '#1a100e';
  ctx.beginPath(); ctx.arc(0, -330, 36, 0, TAU); ctx.fill(); ctx.fillRect(-28, -450, 56, 100); ctx.fillRect(-54, -364, 108, 14);
  ctx.beginPath(); ctx.moveTo(-24, -296); ctx.lineTo(-104, -150); ctx.lineTo(-56, -140); ctx.lineTo(-40, 0); ctx.lineTo(40, 0); ctx.lineTo(56, -140); ctx.lineTo(104, -150); ctx.lineTo(60, -280); ctx.lineTo(230, -278); ctx.lineTo(300, -286); ctx.lineTo(302, -264); ctx.lineTo(230, -256); ctx.lineTo(56, -246); ctx.lineTo(24, -296); ctx.closePath(); ctx.fill();
  ctx.restore(); }
// рука Дженни крупно: кружевная манжета, кольцо с камнем; (x, y) — запястье, o.rot, o.sleeve
export function jennieHand(ctx, x, y, s = 1, o = {}) { ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot || 0); ctx.scale(s, s); ctx.lineJoin = 'round';
  poly(ctx, [[-420, -54], [-60, -46], [-60, 46], [-420, 54]], o.sleeve || '#3e2a44', INK, 6); path(ctx, [[-400, -22], [-80, -18]], 6, 'rgba(255,230,200,.15)');
  poly(ctx, [[-44, -36], [40, -40, 70, -20], [120, -16, 150, 4], [116, 12, 70, 14], [60, 40, -44, 38]], '#f2e6d8', INK, 5);   // кисть, пальцы вместе
  for (const yy of [-10, 2, 12]) path(ctx, [[70, yy], [124, yy * .3 + 2]], 2, 'rgba(120,80,60,.35)');
  ctx.beginPath(); ctx.ellipse(80, -12, 8, 14, .3, 0, TAU); ctx.lineWidth = 7; ctx.strokeStyle = '#d8b25a'; ctx.stroke(); ell(ctx, 78, -28, 8, 8, '#cfeefc', INK, 2);   // кольцо
  for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.arc(-52, -50 + i * 12.5, 14, -Math.PI / 2, Math.PI / 2); ctx.fillStyle = '#f4efe4'; ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = INK; ctx.stroke(); ell(ctx, -46, -50 + i * 12.5, 3, 3, 'rgba(120,100,80,.5)', null); }   // кружево поверх запястья
  ctx.restore(); }
// камея-силуэт в овальной латунной раме: o.who 'grant' (борода) | 'jennie' / 'josie' (узел волос) | 'man'; профиль смотрит вправо
export function cameo(ctx, x, y, s = 1, o = {}) { const who = o.who || 'jennie'; ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineJoin = 'round';
  const g = ctx.createLinearGradient(-110, -140, 110, 140); g.addColorStop(0, '#f0d488'); g.addColorStop(.5, '#c8a050'); g.addColorStop(1, '#7a5a26');
  ctx.beginPath(); ctx.ellipse(0, 0, 110, 140, 0, 0, TAU); ctx.fillStyle = g; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
  ctx.beginPath(); ctx.ellipse(0, 0, 90, 118, 0, 0, TAU); ctx.fillStyle = o.ground || '#efe2c2'; ctx.fill(); ctx.lineWidth = 4; ctx.stroke(); ctx.save(); ctx.clip();
  ctx.fillStyle = o.ink || '#2a1a14'; ctx.beginPath();
  ctx.moveTo(-40, 130); ctx.quadraticCurveTo(-40, 70, -30, 50); ctx.quadraticCurveTo(-60, 20, -56, -30); ctx.quadraticCurveTo(-50, -86, 0, -90); ctx.quadraticCurveTo(40, -88, 46, -50);
  ctx.lineTo(44, -26); ctx.lineTo(60, -6); ctx.lineTo(46, 0); ctx.lineTo(48, 12); ctx.quadraticCurveTo(44, 24, 34, 30);
  if (who === 'grant') { ctx.quadraticCurveTo(44, 56, 22, 68); ctx.quadraticCurveTo(0, 74, -10, 60); } else ctx.quadraticCurveTo(30, 46, 12, 48);
  ctx.lineTo(6, 60); ctx.quadraticCurveTo(20, 100, 60, 130); ctx.closePath(); ctx.fill();
  if (who === 'jennie' || who === 'josie') { ctx.beginPath(); ctx.ellipse(-50, -52, 30, 26, 0, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.moveTo(-60, 20); ctx.quadraticCurveTo(-90, 60, -70, 100); ctx.lineWidth = 8; ctx.strokeStyle = o.ink || '#2a1a14'; ctx.stroke(); }
  ctx.restore(); ctx.restore(); }
// Дженни в дверях: силуэт дамы (узел волос, турнюр), без лица; o.a, o.col, o.rim — кайма света из комнаты. (x, y) — под ногами, рост ≈ 380·s
export function ladyDoor(ctx, x, y, s = 1, o = {}) { ctx.save(); ctx.translate(x, y); ctx.scale(s * (o.facing || 1), s); ctx.globalAlpha = o.a ?? 1; ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.arc(0, -330, 36, 0, TAU); ctx.moveTo(-6, -350); ctx.ellipse(-30, -350, 26, 22, 0, 0, TAU);
  ctx.moveTo(-14, -296); ctx.lineTo(-44, -250); ctx.lineTo(-34, -170); ctx.lineTo(-70, -60); ctx.lineTo(-80, 0); ctx.lineTo(100, 0); ctx.quadraticCurveTo(96, -70, 70, -116); ctx.lineTo(44, -150); ctx.lineTo(34, -250); ctx.lineTo(14, -296); ctx.closePath();
  ctx.fillStyle = o.col || '#1e1418'; ctx.fill('nonzero'); ctx.lineWidth = 5; ctx.strokeStyle = o.rim || 'rgba(255,200,130,.6)'; ctx.stroke(); ctx.restore(); }
// рука судьи в чёрной мантии с молотком: (x, y) — кисть, o.up 0..1 — замах
export function judgeHand(ctx, x, y, s = 1, o = {}) { const up = o.up ?? 0; ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(-.5 * up); ctx.lineJoin = 'round';
  poly(ctx, [[-540, -130], [-120, -90], [-60, -70], [-60, 70], [-120, 90], [-540, 130]], '#141014', INK, 6); path(ctx, [[-500, -60], [-140, -50]], 8, 'rgba(255,255,255,.08)');
  poly(ctx, [[-70, -50], [-40, -54], [-40, 54], [-70, 50]], '#f4efe4', INK, 4);
  ctx.save(); ctx.translate(30, 0); ctx.rotate(-.1); poly(ctx, [[-10, -14], [220, -10], [220, 10], [-10, 14]], '#6a2a1c', INK, 4); poly(ctx, [[210, -64], [290, -64], [290, 64], [210, 64]], '#6a2a1c', INK, 5); path(ctx, [[220, -52], [280, -52]], 5, 'rgba(255,220,180,.3)'); ctx.restore();
  poly(ctx, [[-42, -40], [40, -44, 70, -10], [70, 30, 40, 44], [-42, 40]], '#f2e6d8', INK, 5); path(ctx, [[20, -14], [60, -6]], 2, 'rgba(120,80,60,.35)'); path(ctx, [[20, 10], [60, 12]], 2, 'rgba(120,80,60,.35)');
  ctx.restore(); }
// рука часовщика с пинцетом над механизмом (механизм рисуется отдельно — props clockwork)
export function watchmakerHand(ctx, x, y, s = 1, o = {}) { ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot || 0); ctx.scale(s, s); ctx.lineJoin = 'round';
  poly(ctx, [[-500, 30], [-100, 0], [-90, 100], [-500, 150]], '#3e3a36', INK, 6); poly(ctx, [[-110, -6], [-80, -8], [-76, 104], [-104, 104]], '#f4efe4', INK, 4);
  poly(ctx, [[-80, 0], [0, -10, 30, 20], [30, 80, 0, 100], [-80, 100]], '#f2e6d8', INK, 5);
  path(ctx, [[10, 30], [190, 110]], 7, '#9a9aa2'); path(ctx, [[10, 46], [190, 116]], 7, '#7a7a82'); path(ctx, [[10, 30], [190, 110]], 2, INK); ctx.restore(); }
// силуэт кузнеца у горна: o.hit 0..1 — фаза удара (молот вверху → на наковальне); (x, y) — под ногами
export function smithSil(ctx, x, y, s = 1, o = {}) { const hit = o.hit ?? 0, a = -2.3 + hit * 2.1; ctx.save(); ctx.translate(x, y); ctx.scale(s * (o.facing || 1), s); ctx.fillStyle = o.col || '#140c0a'; ctx.strokeStyle = o.col || '#140c0a'; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(0, -340, 40, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-36, -300); ctx.lineTo(-78, -270); ctx.lineTo(-74, -160); ctx.lineTo(-52, -150); ctx.lineTo(-44, 0); ctx.lineTo(-6, 0); ctx.lineTo(0, -120); ctx.lineTo(8, 0); ctx.lineTo(46, 0); ctx.lineTo(54, -150); ctx.lineTo(78, -160); ctx.lineTo(78, -270); ctx.lineTo(36, -300); ctx.closePath(); ctx.fill();
  const sx = 62, sy = -272, ex = sx + Math.cos(a + .7) * 120, ey = sy + Math.sin(a + .7) * 120, hx = ex + Math.cos(a) * 110, hy = ey + Math.sin(a) * 110;
  ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(ex, ey); ctx.lineTo(hx, hy); ctx.lineWidth = 32; ctx.stroke();
  ctx.save(); ctx.translate(hx, hy); ctx.rotate(a); ctx.fillRect(-10, -8, 180, 16); ctx.fillRect(150, -40, 44, 80); ctx.restore();   // рукоять + головка молота
  ctx.beginPath(); ctx.moveTo(-62, -262); ctx.lineTo(-130, -190); ctx.lineTo(-150, -130); ctx.lineWidth = 30; ctx.stroke();   // вторая рука с клещами
  ctx.beginPath(); ctx.moveTo(-150, -130); ctx.lineTo(-230, -96); ctx.lineWidth = 10; ctx.stroke();
  ctx.restore(); }

// =====================================================================================================
// ---------- ПРИВЯЗКА ШЛЯП И ВОЛОС К ГОЛОВЕ (ошибка B) + РУКАВА В ПОЛНОМ person() (ошибка E) ----------
// B. Движок двигает «шляпу» отдельно от головы: эмоция shock подбрасывает её (hatDy −38), take / wink — запаздывание и наклон (hatLag, hatTip). У героев L007 «шляпа» движка —
//    это волосы, борода, уши и головной убор: от испуга у героя отлетала причёска, а под ней оставалась лысая голова («вторая голова»). Все HATS.L7_* отменяют этот сдвиг:
//    причёска и шляпа жёстко в системе координат головы (наклон, поворот, кивок, bob, ходьба — вместе с головой).
// E. person() без { only: 'base' } рисует руки рига тонкими линиями (11 ед.). Для героев L007 эти линии отключаются, а на их месте (слой 'front' фигуры, в её же трансформе)
//    рисуются те же рукава fatArms по суставам рига, цвет — по корпусу героя (spec.sleeve7 — свой цвет), с тем же правилом слоёв для вида со спины и профиля.
const autoSleeve = S => { if (S.sleeve7) return S.sleeve7; const st = S.body && S.body.fillRadial && S.body.fillRadial.stops; if (!st) return '#3a3230'; return hexLum7(st[1][1]) > .45 ? st[0][1] : st[1][1]; };
function l7Pose(S, p) { if (!p || !p.arms || p.__l7) return; p.__l7 = 1; const arms = p.arms; p.arms = [null, null];
  p.held = [...(p.held || []), { layer: 'front', draw: (c) => { const J = arms.map((A, i) => A && A.to ? elbowIK(A.from || S.rig.sh[i], A.to, A.L ?? S.rig.armL, i ? 1 : -1) : null); if (!J[0] && !J[1]) return;
    const q = i => J[i] || { e: S.rig.sh[i], b: S.rig.sh[i] }, r = { s: 1, S, p, sh: S.rig.sh, el: q(0).e, hl: q(0).b, er: q(1).e, hr: q(1).b };
    fatArms(autoSleeve(S), { w: 28, skip: !J[0] ? 0 : !J[1] ? 1 : undefined })(c, r); } }]; }
for (const k of Object.keys(HATS)) if (k.startsWith('L7_')) { const fn = HATS[k];
  HATS[k] = (x, Hd, S, VW, p) => { const fs = (S.face && S.face.fs) ?? 1, hd = p ? (p.hatDy || 0) * fs + (p.hatLag || 0) * -10 * fs : 0, hr = p ? (p.hatLag || 0) * .06 - (p.hatTip || 0) * .16 + (p.hatRot || 0) : 0, hx = p ? (p.hatDx || 0) * fs : 0;
    x.save(); if (hd || hr || hx) { x.rotate(-hr); x.translate(-hx, -hd); }
    if (p && !p.__l7h) { p.__l7h = 1; HEAD_REC.set(S, { m: x.getTransform(), rx: S.head.rx, ry: S.head.ry }); }
    l7Pose(S, p); fn(x, Hd, S, VW, p); x.restore(); }; }
