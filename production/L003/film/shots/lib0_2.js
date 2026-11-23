// film/shots/lib0_2.js — помощники постановки гл. 0–2 L003 (только для ch00/ch01/ch02; владелец — исполнитель гл. 0–2).
// Герои — person() L002 (регистрируется в staging/kit.js: setPerson), реквизит — act.js / props*.js, надписи — кодом на плоскостях плейта.
import { clamp, lerp, E } from 'engine';
import { W, H, toS, camView, lerpView, glowSpot, plate, setPerson } from '../staging/kit.js';
import { polyMask, masked, soft } from '../../../L002/film/staging/common.js';
import { person } from '../chars_L2.js';
import * as L3 from '../chars_L3.js';
import * as A from '../act.js';
import { whipU } from './common.js';

setPerson(person);   // локации L003 (kit.scene) рисуют героев функцией фильма — без неё герои не рисуются

export const INK = '#141014', RED = '#c22a24', NV = '#76b900';
export const FONT = "Bahnschrift, 'Arial Black', sans-serif", SERIF = "'Bodoni Moda', Georgia, serif", MONO = "'Courier New', monospace";
// всё нарисованное постановкой — без табличек ядра (подписи нижней трети ядро рисует само: 'lower:' не глушим)
export const NOSKIP = /^(?!lower:)/;

// Дженсен 2026 без кожанки (СВЕТЛО-серая футболка — ревью 1: видно, что кожанку сняли): кожанка — отдельная вещь (снимает, держит, висит на кресле)
export const jensenTee = () => { const c = L3.jensenB(); c.spec.name = 'jensenTee'; const b = c.spec.body;
  b.fillRadial = { ...b.fillRadial, stops: [[0, '#b4b2b8'], [.4, '#8e8c94'], [1, '#6a6870']] };
  b.inside = [(x) => { x.save(); x.strokeStyle = '#4a4850'; x.lineWidth = 5; x.beginPath(); x.moveTo(-34, -142); x.quadraticCurveTo(-2, -118, 30, -142); x.stroke(); x.restore(); }];
  return c; };

// вип-пан внутри плейта (как L002 ch02): кадр A -> кадр B по той же кривой, что смаз ядра
export const whipV = (x, va, vb, tw) => lerpView(camView(va, { ...x.cam, dx: 0 }, .2, .4), camView(vb, { ...x.cam, dx: 0 }, .2, .4), clamp(whipU(x.t, tw)));
export const at = (P, dx = 0, dy = 0) => [P[0] + dx, P[1] + dy];
// голова/грудь/пояс стоящего (плейт): ступни P, масштаб fs (рост 860 ед.; голова — 712 ед. над ступнями)
export const headP = (P, fs, dx = 0) => [P[0] + dx * fs, P[1] - 712 * fs];
export const chestP = (P, fs, dx = 0) => [P[0] + dx * fs, P[1] - 520 * fs];
export const waistP = (P, fs, dx = 0) => [P[0] + dx * fs, P[1] - 400 * fs];

// маска переднего плана, которой нет в разметке локации: полигоны плейта -> вырезка из плейта; item для kit.scene (рисуется после тех, кто глубже y)
const MASKS = new Map();
export function fgItem(L, key, polys, y, v, blur = 0) {
  const a = L.A(); if (!a) return null;
  const k = L.meta.name + ':' + key + ':' + blur;
  if (!MASKS.has(k)) MASKS.set(k, masked(blur >= 6 ? a.b6 : blur ? a.b3 : a.plate, polyMask(polys)));
  return { y, draw: c => plate(c, MASKS.get(k), v) };
}

// текст по центру
export function txt(x, s, cx, cy, size, col = INK, o = {}) {
  x.save(); x.font = `${o.wt || 900} ${Math.round(size)}px ${o.font || FONT}`; x.textAlign = o.align || 'center'; x.textBaseline = 'middle'; x.fillStyle = col;
  if (o.ls) x.letterSpacing = `${o.ls}px`; x.fillText(s, cx, cy, o.max || 1e5); x.restore();
}
// штамп-оттиск: центр P, ширина w, k — удар (0..1: 1.8 -> 1)
export function stamp(ctx, P, w, text, k, a = -.12, col = RED) { if (k <= 0) return; const sc = lerp(1.8, 1, E.inCubic(clamp(k))), h = w * .3;
  ctx.save(); ctx.translate(P[0], P[1]); ctx.rotate(a); ctx.scale(sc, sc); ctx.globalAlpha = clamp(k * 3) * .92; ctx.strokeStyle = col; ctx.lineWidth = w * .022; ctx.strokeRect(-w / 2, -h / 2, w, h);
  ctx.lineWidth = w * .01; ctx.strokeRect(-w / 2 + w * .035, -h / 2 + w * .035, w - w * .07, h - w * .07);
  txt(ctx, text, 0, h * .04, h * .5, col, { max: w * .86 }); ctx.restore(); }
// лист бумаги w×h (своими координатами): заголовок, строки-полоски
export function paperFace(x, w, h, title, o = {}) {
  x.fillStyle = o.bg || '#f4f0e4'; x.fillRect(0, 0, w, h); x.lineWidth = Math.max(1, w * .012); x.strokeStyle = INK; x.strokeRect(0, 0, w, h);
  if (title) txt(x, title, w / 2, h * (o.ty ?? .16), (o.size || w * .11), o.col || INK, { max: w * .88 });
  x.fillStyle = 'rgba(40,40,50,.32)'; const n = o.lines ?? 6; for (let i = 0; i < n; i++) x.fillRect(w * .1, h * (.34 + i * .09), w * (i % 3 === 2 ? .5 : .8), Math.max(1, h * .018));
}

// ---------- кожанка Дженсена (вещь): координаты — ед. фигуры, начало — середина воротника ----------
// ревью 1 (#9/#11): кожанка должна читаться как кожаная куртка — коричнево-чёрная кожа с бликами, воротник, рукава с манжетами, молния
const LEA = '#2b1d16', LEA2 = '#3c2a20', LEAD = '#1a110d';
const leather = (x, x0, y0, x1, y1) => { const g = x.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, '#4e3526'); g.addColorStop(.45, LEA); g.addColorStop(1, LEAD); return g; };
// mode: 'hang' (висит за воротник: на спинке кресла, на крючке), 'fold' (свёрнута, держат у груди: центр — середина свёртка),
//       'floor' (лежит на полу комом: центр), 'shoulders' (накинута на плечи: начало — середина плеч, рукава висят)
export function jacket(x, mode = 'hang', o = {}) {
  x.save(); x.lineJoin = 'round'; x.lineCap = 'round'; x.strokeStyle = INK; x.lineWidth = 6;
  const sheen = (pts, a = .55, w = 7) => { x.save(); x.strokeStyle = `rgba(255,236,214,${a})`; x.lineWidth = w; x.beginPath(); pts.forEach((p, i) => (i ? x.lineTo(...p) : x.moveTo(...p))); x.stroke(); x.restore(); };
  const poly = (pts, fill) => { x.beginPath(); pts.forEach((p, i) => (i ? x.lineTo(...p) : x.moveTo(...p))); x.closePath(); x.fillStyle = fill; x.fill(); x.stroke(); };
  const zip = (x0, y0, x1, y1) => { x.save(); x.strokeStyle = '#d8dce4'; x.lineWidth = 5; x.beginPath(); x.moveTo(x0, y0); x.lineTo(x1, y1); x.stroke(); x.fillStyle = '#e8ecf2'; x.fillRect(x0 - 6, y0 + 4, 12, 18); x.restore(); };
  if (mode === 'hang' || mode === 'shoulders') {
    const sw = o.sway || 0, sl = mode === 'shoulders' ? 1 : .92;
    x.rotate(sw * .4);
    poly([[-150, 30], [-178, 70 + sw * 20], [-176, 300 * sl], [-128, 306 * sl], [-118, 96]], leather(x, -180, 0, -110, 300));   // рукав левый
    poly([[150, 30], [178, 70 - sw * 20], [176, 300 * sl], [128, 306 * sl], [118, 96]], leather(x, 110, 0, 180, 300));
    poly([[-176, 282 * sl], [-128, 288 * sl], [-128, 306 * sl], [-176, 300 * sl]], LEAD); poly([[176, 282 * sl], [128, 288 * sl], [128, 306 * sl], [176, 300 * sl]], LEAD);   // манжеты
    poly([[-42, 0], [-150, 26], [-130, 336 * sl], [130, 336 * sl], [150, 26], [42, 0]], leather(x, -150, 0, 150, 330));          // корпус
    poly([[-130, 312 * sl], [130, 312 * sl], [130, 336 * sl], [-130, 336 * sl]], LEAD);                                          // пояс
    poly([[-42, 0], [-62, -26], [-20, -18], [0, 30]], LEA2); poly([[42, 0], [62, -26], [20, -18], [0, 30]], LEA2);               // стойка воротника
    poly([[-42, 0], [-96, 70], [-30, 140], [-4, 40]], LEA2); poly([[42, 0], [96, 70], [30, 140], [4, 40]], LEA2);                 // лацканы
    zip(4, 44, 8, 312 * sl);
    sheen([[-112, 70], [-100, 140], [-96, 250]]); sheen([[78, 120], [96, 200]], .4, 6); sheen([[-164, 110], [-160, 240]], .45, 5); sheen([[166, 110], [162, 200]], .35, 5);
    sheen([[-70, 40], [-40, 90]], .5, 5);
  } else if (mode === 'fold') {
    poly([[-130, -64], [116, -78], [138, 54], [-120, 70]], leather(x, -130, -70, 130, 70));
    poly([[-130, -64], [-164, -10], [-150, 64], [-120, 70]], LEA2); poly([[-162, 40], [-150, 64], [-120, 70], [-124, 44]], LEAD);   // рукав + манжета
    poly([[10, -76], [70, -56], [40, -14], [-4, -44]], LEA2); poly([[10, -76], [30, -96], [70, -84], [70, -56]], LEA2);             // воротник
    zip(-56, -52, -50, 60);
    sheen([[-100, -36], [80, -48]]); sheen([[-90, 30], [60, 22]], .35, 6);
  } else {   // floor: ком на полу (плоско, перспектива пола)
    x.scale(1, .42); poly([[-160, -40], [-60, -90], [90, -70], [170, -10], [120, 60], [-20, 80], [-150, 50]], leather(x, -160, -90, 170, 80));
    poly([[90, -70], [210, -110], [230, -80], [120, -30]], LEA2); poly([[-150, 50], [-240, 90], [-230, 120], [-120, 80]], LEA2);
    poly([[-60, -90], [-20, -130], [40, -120], [20, -80]], LEA2);
    sheen([[-100, -30], [60, -40]], .55, 9); x.save(); x.strokeStyle = '#d8dce4'; x.lineWidth = 6; x.beginPath(); x.moveTo(-20, -60); x.lineTo(30, 60); x.stroke(); x.restore();
  }
  x.restore();
}
// кожанка в кисти (свёрток у груди): A.held
export const jacketHeld = (o = {}) => A.held(q => { q.translate(o.dx ?? 40, o.dy ?? 0); jacket(q, 'fold'); }, { abs: o.abs ?? 0, id: 'jacket' });
// кожанка висит из кисти (за воротник)
export const jacketHang = (o = {}) => A.held(q => { q.translate(0, -6); jacket(q, 'hang', o); }, { abs: 0, id: 'jacket' });

// ---------- лист в кисти / на столе ----------
export const sheetHeld = (title, o = {}) => A.held(q => { const w = o.w || 120, h = w * 1.3; q.save(); q.translate(o.dx ?? -w / 2, o.dy ?? -12); paperFace(q, w, h, title, { size: w * .12, ...(o.face || {}) }); q.restore(); }, { abs: o.abs ?? 0, id: o.id || 'sheet' });

// подпись-табличка (вывеска, неон): прямоугольник с текстом по 4 точкам плейта
export function signOn(ctx, v, Q, text, o = {}) {
  const w = 400, h = Math.max(40, w * (Q[3][1] - Q[0][1]) / Math.max(1, Q[1][0] - Q[0][0]));
  A.quad(ctx, v, Q, w, h, (x) => { if (o.bg !== null) { x.fillStyle = o.bg || '#1a1418'; x.fillRect(0, 0, w, h); }
    if (o.frame) { x.lineWidth = h * .06; x.strokeStyle = o.frame; x.strokeRect(h * .05, h * .05, w - h * .1, h - h * .1); }
    if (o.neon) { x.shadowColor = o.neon; x.shadowBlur = h * .35 * (o.on ?? 1); }
    txt(x, text, w / 2, h * .54, h * (o.size || .62), o.col || '#f4ecd8', { max: w * .9, font: o.font || FONT, ls: o.ls }); }, { glow: o.glow, glowA: o.glowA });
}
// неон загорается: мигнуть 2 раза за 0.25 с и гореть (k 0..1)
export const neonK = (t, t0) => (t < t0 ? 0 : t < t0 + .05 ? 1 : t < t0 + .1 ? .2 : t < t0 + .16 ? 1 : t < t0 + .2 ? .45 : 1);

// затемнение «ночь» поверх плейта (кадр не мигает: плавно)
export function night(ctx, k, rgb = '6,10,28') { if (k <= 0) return; ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = `rgba(${rgb},${(.72 * k).toFixed(3)})`; ctx.fillRect(0, 0, W, H); ctx.restore(); }

// монета / купюра
export function coinAt(ctx, P, r, rot = 0) { ctx.save(); ctx.translate(P[0], P[1]); ctx.scale(Math.abs(Math.cos(rot)) * .85 + .15, 1); ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fillStyle = '#e8c04a'; ctx.fill(); ctx.lineWidth = Math.max(1, r * .14); ctx.strokeStyle = '#7a5a14'; ctx.stroke(); ctx.fillStyle = '#b08a24'; ctx.font = `900 ${Math.round(r * 1.1)}px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('$', 0, r * .08); ctx.restore(); }
export function billAt(ctx, P, w, a = 0) { const h = w * .45; ctx.save(); ctx.translate(P[0], P[1]); ctx.rotate(a); ctx.fillStyle = '#9cc48a'; ctx.fillRect(-w / 2, -h / 2, w, h); ctx.lineWidth = Math.max(1, w * .03); ctx.strokeStyle = '#2e5a2a'; ctx.strokeRect(-w / 2, -h / 2, w, h);
  ctx.beginPath(); ctx.ellipse(0, 0, h * .32, h * .32, 0, 0, Math.PI * 2); ctx.stroke(); ctx.fillStyle = '#2e5a2a'; ctx.font = `900 ${Math.round(h * .4)}px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('$', 0, 1); ctx.restore(); }

export { clamp, lerp, E, W, H, toS, camView, lerpView, glowSpot, plate, soft, person, L3, A };

// ---------- L01 совет: члены совета СИДЯТ в креслах плейта лицом к столу, кисти на столешнице (ревью 1, S6) ----------
// сиденья кресел плейта bg_boardroom (подушка): левый ряд от камеры вглубь, правый — зеркально (x' = 1928 - x); H — кресло во главе
export const BRS = { L: [[530, 645], [600, 597], [652, 566], [697, 546], [730, 530]], H: [962, 494] };
export const brSeat = (side, i = 0) => (side === 'H' ? BRS.H : side === 'L' ? BRS.L[i] : [1928 - BRS.L[i][0], BRS.L[i][1]]);
export const brFs = y => (y - 408) * .00148 * 1.35;
// точка на ближнем крае столешницы перед сидящим (кисть лежит на столе); hand 0 — левая, 1 — правая
const brEdge = (side, y) => (side === 'L' ? 555 + (650 - y) * 1.69 : 1370 - (650 - y) * 1.79);
export const brTable = (side, i = 0, dx = 0, hand = 0) => { const P = brSeat(side, i), fs = brFs(P[1]);
  if (side === 'H') return [P[0] + (hand ? 45 : -45) * fs, P[1] + 5 * fs];
  const f = side === 'L' ? 1 : -1, far = side === 'L' ? !hand : hand, y = P[1] - (far ? 14 : 34) * fs / .37; return [brEdge(side, y) + f * (far ? 2 : -6 + dx), y]; };
// член совета: C, сторона 'L'|'R'|'H', номер кресла; o — поверх (keys, look, L/R, held…). y: рисуется после маски стола (кисти на столешнице)
export function member(C, side, i = 0, o = {}) { const P = brSeat(side, i), fs = brFs(P[1]), f = side === 'R' ? -1 : 1;
  const r = A.seated({ C, seat: P, fs, view: side === 'H' ? 'front' : 'side', facing: f, chair: false });
  return { ...r, pose: { legs: [] }, sp: '', y: 820 + (5 - i), keys: [[0, 'stone']], look: [side === 'H' ? 0 : f * .6, .15], light: [0, -1],
    L: { k: 1, to: brTable(side, i, 0, 0) }, R: { k: 1, to: brTable(side, i, 0, 1) }, ...(side === 'L' ? { hideArm: 'L', L: { k: 0 } } : side === 'R' ? { hideArm: 'R', R: { k: 0 } } : {}), ...o }; }
// у стороны совета ближняя к столу рука — правая у левого ряда (L) и левая у правого (R): её и двигать в постановке
export const brNear = side => (side === 'L' ? 'R' : 'L');
