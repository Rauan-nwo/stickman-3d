// film/shots/lib59c.js — копия L004 shots/lib46b.js (штамп в своём буфере, телефон, табло, ярлык, вспышка, силуэты …) для гл. 5–9 L005.
// Координаты: P — точка экрана, w — размер в px экрана (масштаб кадра уже учтён вызывающим: w·v.k).
import { clamp, lerp, E } from 'engine';
import { toS, glowSpot, plate as plateImg, W, H } from '../staging/kit.js';
import { txt, INK, LABEL } from './lib59b.js';
import { hash01 } from './common.js';
import * as SL from './lib59a.js';
import * as A from '../act.js';

const TAU = Math.PI * 2;
const rr = (c, x, y, w, h, r) => { c.beginPath(); c.roundRect(x, y, w, h, r); };
export const u01 = (t, t0, d) => clamp((t - t0) / d);

// кусок плейта по полигону (точки плейта) поверх героев: самодельная маска переднего плана (стойка президиума, стол)
export function fgPoly(c, L, v, poly) { const a = L.A(); if (!a) return; c.save(); c.beginPath(); poly.forEach((p, i) => { const q = toS(v, p); if (i) c.lineTo(q[0], q[1]); else c.moveTo(q[0], q[1]); });
  c.closePath(); c.clip(); plateImg(c, a.plate, v); c.restore(); }
// затемнение кадра (ночь, пустой цех): a 0..1, цвет — rgb
export function dim(c, a, rgb = '6,8,20') { if (a <= 0) return; c.save(); c.fillStyle = `rgba(${rgb},${a.toFixed(3)})`; c.fillRect(-4000, -4000, 12000, 12000); c.restore(); }

// ---------- штамп (сквозной мотив): оттиск красной резиновой печати на плоскости; u — с момента удара (с) ----------
// сквозной штамп — общий рисунок ведущего (shots/lib.js stampMark): u — секунды с момента удара
// зерно резины в SL.stampMark — destination-out: прямо по кадру оно пробивает плейт до чёрного; поэтому оттиск рисуется в своём буфере и кладётся поверх
let STB = null;
export function stampMark(c, P, w, text, u, o = {}) { if (u < 0) return; if (!STB) { STB = document.createElement('canvas'); STB.width = W; STB.height = H; } const q = STB.getContext('2d');
  q.setTransform(1, 0, 0, 1, 0, 0); q.clearRect(0, 0, W, H); q.setTransform(c.getTransform()); SL.stampMark(q, P, w, text, clamp(u / .12), o.a ?? -.12, o.col);
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(STB, 0, 0); c.restore(); }
// резиновая печать в руке (вид крупно): P — низ резины, w — ширина
export function stampTool(c, P, w, a = 0) { c.save(); c.translate(P[0], P[1]); c.rotate(a); c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = Math.max(2, w * .03);
  c.fillStyle = '#c8202a'; c.fillRect(-w / 2, -w * .08, w, w * .08); c.fillStyle = '#2a2a30'; rr(c, -w / 2, -w * .3, w, w * .24, w * .03); c.fill(); c.stroke();
  c.fillStyle = '#8a5a30'; c.beginPath(); c.moveTo(-w * .12, -w * .3); c.lineTo(-w * .1, -w * .7); c.lineTo(w * .1, -w * .7); c.lineTo(w * .12, -w * .3); c.closePath(); c.fill(); c.stroke();
  c.beginPath(); c.ellipse(0, -w * .78, w * .2, w * .14, 0, 0, TAU); c.fill(); c.stroke(); c.restore(); }

// ---------- вывески ----------
// вывеска на цепях: P — центр, w — ширина; on 0..1 — буквы загораются по очереди; flip 0..1 — переворот на вторую надпись (text2)
export function sign(c, P, w, text, o = {}) { const h = w * (o.h ?? .2), on = o.on ?? 1, fl = o.flip ?? 0, sw = o.swing ?? 0;
  c.save(); c.translate(P[0], P[1] - (o.hang ?? h * 1.6)); c.rotate(sw);
  c.strokeStyle = '#3a3a40'; c.lineWidth = Math.max(2, w * .006); c.beginPath(); c.moveTo(-w * .38, 0); c.lineTo(-w * .38, o.hang ?? h * 1.6); c.moveTo(w * .38, 0); c.lineTo(w * .38, o.hang ?? h * 1.6); c.stroke();
  c.translate(0, o.hang ?? h * 1.6); const sy = Math.cos(fl * Math.PI); c.scale(1, Math.max(.03, Math.abs(sy)));
  const second = fl > .5, s = second ? (o.text2 || text) : text, col = second ? (o.col2 || '#ff4a3a') : (o.col || '#ffd36a');
  c.fillStyle = '#16141a'; c.strokeStyle = INK; c.lineWidth = Math.max(2, w * .012); rr(c, -w / 2, -h / 2, w, h, h * .12); c.fill(); c.stroke();
  c.strokeStyle = '#4a4650'; c.lineWidth = Math.max(1, w * .006); rr(c, -w / 2 + h * .1, -h / 2 + h * .1, w - h * .2, h - h * .2, h * .08); c.stroke();
  const n = s.length, lit = second ? 1 : on;
  c.font = `900 ${Math.round(h * .58)}px ${LABEL}`; c.textAlign = 'left'; c.textBaseline = 'middle'; const tw = Math.min(c.measureText(s).width, w * .86), sc = tw / Math.max(1, c.measureText(s).width);
  c.save(); c.translate(-tw / 2, h * .03); c.scale(sc, 1); let x = 0;
  for (let i = 0; i < n; i++) { const ch = s[i], cw = c.measureText(ch).width, li = clamp(lit * n - i);
    c.shadowColor = li > .5 ? col : 'transparent'; c.shadowBlur = li > .5 ? h * .35 : 0; c.fillStyle = li > .5 ? col : (o.unlit || '#19171d'); c.fillText(ch, x, 0); x += cw; }
  c.restore(); c.restore();
  if (lit > .05) glowSpot(c, P[0], P[1], w * .7, second ? '255,80,60' : '255,210,110', .3 * lit * (o.glow ?? 1)); }
// бирка на нитке (картон): A — точка подвеса (экран), w, lines [[текст, кегль-доля, цвет]]; k 0..1 — опускается; sw — качание (рад)
export function hangTag(c, A0, w, lines, o = {}) { const k = o.k ?? 1; if (k <= 0) return; const h = w * (o.h ?? .5), len = (o.len ?? w * .5) * E.outBack(clamp(k)), sw = o.sw ?? 0;
  c.save(); c.translate(A0[0], A0[1]); c.rotate(sw); c.strokeStyle = o.cord || '#e8dcc0'; c.lineWidth = Math.max(1.5, w * .012); c.beginPath(); c.moveTo(0, 0); c.lineTo(-w * .3, len); c.moveTo(0, 0); c.lineTo(w * .3, len); c.stroke();
  c.translate(0, len); c.fillStyle = 'rgba(0,0,0,.3)'; c.fillRect(-w / 2 + w * .03, w * .03, w, h); c.fillStyle = o.paper || '#f2e6c4'; c.fillRect(-w / 2, 0, w, h); c.strokeStyle = INK; c.lineWidth = Math.max(2, w * .014); c.strokeRect(-w / 2, 0, w, h);
  for (const sd of [-1, 1]) { c.fillStyle = INK; c.beginPath(); c.arc(sd * w * .3, h * .1, w * .016, 0, TAU); c.fill(); }
  lines.forEach(([s, sz, col], i) => txt(c, s, 0, h * (o.ys ? o.ys[i] : (i + 1) / (lines.length + 1)), w * sz, { col: col || INK, max: w * .88 }));
  c.restore(); }
// ярлык-плашка (бирка без нитки, «вещь в кадре»): P — центр, падает сверху на место; u — с момента появления
export function label(c, P, w, text, u, o = {}) { if (u < 0) return; const k = E.outBack(clamp(u / .25)), h = w * (o.h ?? .22);
  c.save(); c.translate(P[0], P[1] - (1 - k) * h * 1.2); c.rotate(o.a ?? -.03); c.globalAlpha = clamp(u / .08);
  c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(-w / 2 + w * .02, -h / 2 + w * .02, w, h); c.fillStyle = o.paper || '#f2d24a'; c.fillRect(-w / 2, -h / 2, w, h);
  c.strokeStyle = INK; c.lineWidth = Math.max(2, w * .014); c.strokeRect(-w / 2, -h / 2, w, h); txt(c, text, 0, h * .04, h * (o.fz ?? .55), { col: o.ink || INK, max: w * .9 }); c.restore(); }

// ---------- табло (биржа): P — центр, w, h; text, col; on 0..1; blink — мигание ----------
export function ticker(c, P, w, h, text, o = {}) { const on = o.on ?? 1, col = o.col || '#ffbf3a', glow = o.glow || 'rgba(255,150,30,.9)';
  c.save(); c.strokeStyle = '#2a2e38'; c.lineWidth = Math.max(2, w * .006); c.beginPath(); c.moveTo(P[0] - w * .3, P[1] - h / 2); c.lineTo(P[0] - w * .3, P[1] - h * 2.2); c.moveTo(P[0] + w * .3, P[1] - h / 2); c.lineTo(P[0] + w * .3, P[1] - h * 2.2); c.stroke();
  c.fillStyle = '#0a0c10'; c.strokeStyle = INK; c.lineWidth = Math.max(3, w * .01); c.fillRect(P[0] - w / 2, P[1] - h / 2, w, h); c.strokeRect(P[0] - w / 2, P[1] - h / 2, w, h);
  c.fillStyle = 'rgba(255,190,60,.05)'; for (let i = 0; i < 30; i++) for (let j = 0; j < 6; j++) c.fillRect(P[0] - w * .47 + i * w * .032, P[1] - h * .4 + j * h * .14, w * .02, h * .07);
  if (on > 0 && text) txt(c, text, P[0], P[1] + h * .04, h * .56, { col, glow, font: "'Courier New', monospace", w: 900, max: w * .92 });
  if (o.dim) { c.fillStyle = `rgba(0,0,0,${o.dim})`; c.fillRect(P[0] - w / 2, P[1] - h / 2, w, h); }
  c.restore(); if (on > 0) glowSpot(c, P[0], P[1], w * .55, o.rgb || '255,180,60', .2 * on); }

// ---------- фабрика ----------
// паутина в углу: P — угол, r — радиус, k 0..1 — разрастается; dir — [sx, sy] куда растёт
export function cobweb(c, P, r, k, dir = [1, 1]) { if (k <= 0) return; c.save(); c.translate(P[0], P[1]); c.scale(dir[0], dir[1]); c.strokeStyle = `rgba(235,235,240,${.75 * clamp(k * 1.5)})`; c.lineWidth = Math.max(1, r * .012);
  const R = r * E.outCubic(k), n = 7; for (let i = 0; i < n; i++) { const a = i / (n - 1) * Math.PI / 2; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a) * R, Math.sin(a) * R); c.stroke(); }
  for (let j = 1; j <= 5; j++) { const q = R * j / 5.4; c.beginPath(); for (let i = 0; i < n; i++) { const a = i / (n - 1) * Math.PI / 2, s = q * (i % 2 ? .9 : 1); i ? c.lineTo(Math.cos(a) * s, Math.sin(a) * s) : c.moveTo(Math.cos(a) * s, Math.sin(a) * s); } c.stroke(); }
  c.restore(); }
// настенные часы: P — центр, r; spin — сколько оборотов прошло (стрелки бегут); label — табличка под часами
export function wallClock(c, P, r, spin, lbl) { c.save(); c.translate(P[0], P[1]); c.fillStyle = '#2a2a30'; c.strokeStyle = INK; c.lineWidth = Math.max(2, r * .08); c.beginPath(); c.arc(0, 0, r * 1.1, 0, TAU); c.fill(); c.stroke();
  c.fillStyle = '#f2ead6'; c.beginPath(); c.arc(0, 0, r * .92, 0, TAU); c.fill(); c.fillStyle = INK; for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; c.fillRect(Math.cos(a) * r * .76 - r * .03, Math.sin(a) * r * .76 - r * .03, r * .06, r * .06); }
  c.lineCap = 'round'; c.strokeStyle = INK; c.lineWidth = r * .09; const am = spin * TAU - Math.PI / 2, ah = spin / 12 * TAU - Math.PI / 2;
  c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(ah) * r * .45, Math.sin(ah) * r * .45); c.stroke(); c.lineWidth = r * .06; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(am) * r * .72, Math.sin(am) * r * .72); c.stroke();
  c.fillStyle = '#c8202a'; c.beginPath(); c.arc(0, 0, r * .08, 0, TAU); c.fill();
  if (lbl) { c.fillStyle = '#c8202a'; rr(c, -r * 1.1, r * 1.25, r * 2.2, r * .62, r * .1); c.fill(); c.lineWidth = r * .05; c.strokeStyle = INK; c.stroke(); txt(c, lbl, 0, r * 1.57, r * .42, { col: '#fff', max: r * 2 }); }
  c.restore(); }
// кружка (крупно): P — низ по центру, w; lbl — надпись; steam 0..1
export function mug(c, P, w, lbl, o = {}) { const h = w * 1.15; c.save(); c.translate(P[0], P[1]); c.rotate(o.a || 0); c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = Math.max(2, w * .05);
  c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.ellipse(0, 0, w * .6, w * .12, 0, 0, TAU); c.fill();
  c.beginPath(); c.arc(w * .5, -h * .5, w * .22, -Math.PI / 2, Math.PI / 2); c.lineWidth = w * .1; c.stroke(); c.lineWidth = Math.max(2, w * .05);
  c.fillStyle = o.col || '#efe8da'; rr(c, -w / 2, -h, w, h, w * .1); c.fill(); c.stroke();
  c.fillStyle = o.empty ? '#5a4030' : '#2a1608'; c.beginPath(); c.ellipse(0, -h, w * .46, w * .1, 0, 0, TAU); c.fill(); c.stroke();
  if (lbl) { const L = lbl.split('|'); L.forEach((q, i) => txt(c, q, 0, -h * (.5 - (i - (L.length - 1) / 2) * .26), w * (L.length > 1 ? .24 : .2), { col: o.ink || '#0068b5', max: w * .86 })); }
  if (o.steam > 0) { c.strokeStyle = `rgba(255,255,255,${.5 * o.steam})`; c.lineWidth = w * .05; for (const dx of [-.15, .15]) { c.beginPath(); c.moveTo(dx * w, -h - w * .1); c.bezierCurveTo(dx * w + w * .15, -h - w * .4, dx * w - w * .15, -h - w * .6, dx * w, -h - w * .9); c.stroke(); } }
  c.restore(); }
// стеклянная банка с жуком: P — низ по центру, w; t — время (жук шевелится); lbl — ярлык на банке (u — с момента наклейки)
export function jar(c, P, w, t, lbl, u = -1) { const h = w * 1.25; c.save(); c.translate(P[0], P[1]); c.lineJoin = 'round';
  c.fillStyle = 'rgba(190,220,235,.28)'; c.strokeStyle = INK; c.lineWidth = Math.max(2, w * .035); rr(c, -w / 2, -h, w, h, w * .14); c.fill(); c.stroke();
  c.fillStyle = '#8a8a92'; rr(c, -w * .44, -h - w * .16, w * .88, w * .18, w * .04); c.fill(); c.stroke();
  // жук: панцирь, лапки шевелятся
  const bx = Math.sin(t * 3) * w * .08, by = -h * .4; c.save(); c.translate(bx, by); c.rotate(Math.sin(t * 2.3) * .3);
  c.strokeStyle = INK; c.lineWidth = w * .025; for (let i = -1; i <= 1; i++) for (const sd of [-1, 1]) { const wig = Math.sin(t * 18 + i * 2 + sd) * w * .03; c.beginPath(); c.moveTo(sd * w * .06, i * w * .07); c.lineTo(sd * w * .17, i * w * .09 + wig); c.stroke(); }
  c.fillStyle = '#2a3a1a'; c.beginPath(); c.ellipse(0, 0, w * .11, w * .15, 0, 0, TAU); c.fill(); c.stroke(); c.fillStyle = '#4a6a2a'; c.beginPath(); c.ellipse(0, -w * .02, w * .04, w * .1, 0, 0, TAU); c.fill();
  c.fillStyle = '#1a1a14'; c.beginPath(); c.arc(0, -w * .17, w * .06, 0, TAU); c.fill(); c.restore();
  c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = w * .04; c.beginPath(); c.moveTo(-w * .32, -h * .85); c.lineTo(-w * .32, -h * .3); c.stroke();
  if (lbl && u >= 0) { const k = E.outBack(clamp(u / .18)); c.save(); c.translate(0, -h * .2); c.rotate(-.05); c.scale(k, k); c.fillStyle = '#f4f0e4'; c.fillRect(-w * .42, -w * .14, w * .84, w * .28); c.lineWidth = w * .02; c.strokeRect(-w * .42, -w * .14, w * .84, w * .28);
    txt(c, lbl, 0, 0, w * .16, { col: '#c8202a', max: w * .78 }); c.restore(); }
  c.restore(); }

// ---------- техника ----------
// ноутбук: P — передний край основания по центру, w; open 0..1 (0 — закрыт), back — вид сзади на крышку (логотип, стикер); scr(q, w, h) — экран
export function laptop(c, P, w, o = {}) { const open = o.open ?? 1, d = w * .55, sw = w * (o.flat ?? .22); c.save(); c.translate(P[0], P[1]); c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = Math.max(2, w * .012);
  c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.ellipse(0, 0, w * .56, w * .06, 0, 0, TAU); c.fill();
  c.fillStyle = '#b8bcc6'; c.beginPath(); c.moveTo(-w / 2, 0); c.lineTo(w / 2, 0); c.lineTo(w * .44, -sw); c.lineTo(-w * .44, -sw); c.closePath(); c.fill(); c.stroke();
  if (!o.back) { c.fillStyle = '#6a6e78'; for (let i = 0; i < 4; i++) c.fillRect(-w * .36, -sw * (.2 + i * .18), w * .72, sw * .1); }
  const lh = d * open; if (lh > 1) { c.fillStyle = o.back ? '#c4c8d2' : '#24262e'; c.beginPath(); c.moveTo(-w * .44, -sw); c.lineTo(w * .44, -sw); c.lineTo(w * .44, -sw - lh); c.lineTo(-w * .44, -sw - lh); c.closePath(); c.fill(); c.stroke();
    if (o.back) { c.fillStyle = '#e8ecf2'; c.beginPath(); c.arc(0, -sw - lh * .5, Math.min(lh, w) * .1, 0, TAU); c.fill(); c.lineWidth = Math.max(1, w * .006); c.stroke(); }
    else if (o.scr) { c.save(); c.beginPath(); c.rect(-w * .41, -sw - lh + w * .03, w * .82, lh - w * .05); c.clip(); c.translate(-w * .41, -sw - lh + w * .03); o.scr(c, w * .82, lh - w * .05); c.restore(); }
    if (o.sticker) o.sticker(c, w, sw, lh); }
  c.restore(); }
// стикер «INTEL INSIDE» (кружок с овалом): P — центр, r; peel 0..1 — угол отклеивается, a — поворот
// стикер «INTEL INSIDE» — общий рисунок ведущего (shots/lib.js insideSticker): r — половина ширины; peel, a, sx (переворот при падении)
export function intelSticker(c, P, r, o = {}) { c.save(); c.translate(P[0], P[1]); c.scale(o.sx ?? 1, 1); SL.insideSticker(c, [0, 0], r * 2, 1, o.a || 0, o.peel || 0); c.restore(); }
// чип: P — центр, w; lbl — надпись (n — сколько букв проступило), a — поворот, sy — наклон (вид сверху под углом)
export function cpu(c, P, w, lbl = '', o = {}) { c.save(); c.translate(P[0], P[1]); c.scale(1, o.sy ?? 1); c.rotate(o.a || 0); c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = Math.max(2, w * .02);
  c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(-w / 2 + w * .04, -w / 2 + w * .05, w, w);
  c.fillStyle = '#c8b070'; for (let i = 0; i < 10; i++) for (const sd of [-1, 1]) { const q = -w * .4 + i * w * .089; c.fillRect(q, sd > 0 ? w * .5 : -w * .56, w * .04, w * .06); c.fillRect(sd > 0 ? w * .5 : -w * .56, q, w * .06, w * .04); }
  c.fillStyle = o.col || '#2a2a30'; rr(c, -w / 2, -w / 2, w, w, w * .04); c.fill(); c.stroke();
  c.fillStyle = o.core || '#8a8070'; rr(c, -w * .3, -w * .3, w * .6, w * .6, w * .03); c.fill(); c.lineWidth = Math.max(1, w * .008); c.stroke();
  c.fillStyle = '#d8c890'; c.beginPath(); c.arc(-w * .4, -w * .4, w * .025, 0, TAU); c.fill();
  if (lbl) { const n = o.n ?? lbl.length, s = lbl.slice(0, Math.ceil(n)); if (o.glow) { c.shadowColor = o.glow; c.shadowBlur = w * .08; } txt(c, s, 0, 0, w * (o.fz ?? .13), { col: o.ink || '#f4ecd8', max: w * .56 }); }
  c.restore(); }
// настольный телефон с экранчиком (звонит: ring 0..1 — трубка подпрыгивает): P — центр основания, w; lcd — строка экрана
export function deskPhone(c, P, w, t, o = {}) { const ring = o.ring || 0, jig = ring ? Math.abs(Math.sin(t * 38)) * w * .03 * ring : 0; c.save(); c.translate(P[0], P[1]); c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = Math.max(2, w * .015);
  c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.ellipse(0, w * .02, w * .58, w * .08, 0, 0, TAU); c.fill();
  c.fillStyle = '#2a2622'; c.beginPath(); c.moveTo(-w * .5, 0); c.lineTo(w * .5, 0); c.lineTo(w * .4, -w * .42); c.lineTo(-w * .4, -w * .42); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = '#9ab89a'; rr(c, -w * .05, -w * .38, w * .4, w * .14, w * .02); c.fill(); c.stroke();
  if (o.lcd) txt(c, o.lcd, w * .15, -w * .31, w * .055, { col: '#122012', font: "'Courier New', monospace", max: w * .36 });
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { c.fillStyle = '#d8d0c0'; rr(c, -w * .02 + i * w * .13, -w * .2 + j * w * .065, w * .1, w * .045, w * .01); c.fill(); }
  c.save(); c.translate(-w * .26, -w * .3 - jig); c.rotate(ring ? Math.sin(t * 40) * .05 * ring : 0); c.fillStyle = '#1c1a18'; c.beginPath(); c.moveTo(-w * .2, -w * .06); c.quadraticCurveTo(0, -w * .16, w * .2, -w * .06);
  c.lineTo(w * .2, w * .12); c.quadraticCurveTo(w * .12, w * .04, 0, w * .04); c.quadraticCurveTo(-w * .12, w * .04, -w * .2, w * .12); c.closePath(); c.fill(); c.stroke(); c.restore();
  if (ring > 0) { c.strokeStyle = `rgba(255,214,140,${.8 * ring})`; c.lineWidth = w * .02; for (let i = 0; i < 3; i++) { const ph = (t * 3 + i / 3) % 1; c.globalAlpha = 1 - ph; c.beginPath(); c.arc(-w * .26, -w * .4, w * (.28 + ph * .35), -2.4, -.7); c.stroke(); } }
  c.restore(); }

// ---------- EUV и рис ----------
// пинцет: P — кончики, w — длина, a — угол (от кончиков к ручке), gap — раскрытие
export function tweezers(c, P, w, a = -2.2, gap = .02) { c.save(); c.translate(P[0], P[1]); c.rotate(a); c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = Math.max(2, w * .012);
  for (const sd of [-1, 1]) { c.fillStyle = sd < 0 ? '#c8ccd4' : '#a8acb6'; c.beginPath(); c.moveTo(0, sd * w * gap); c.lineTo(w, sd * w * .07); c.lineTo(w, sd * w * .02); c.lineTo(w * .05, sd * w * gap * .3); c.closePath(); c.fill(); c.stroke(); }
  c.restore(); }
// рисовое зерно: P — центр, w (длина); n — сколько букв надписи проступило; tip — где сейчас кончик луча (экран) или null
export function riceGrain(c, P, w, text, n, o = {}) { c.save(); c.translate(P[0], P[1]); c.rotate(o.a ?? -.08); const h = w * .42;
  const g = c.createRadialGradient(-w * .15, -h * .25, w * .05, 0, 0, w * .6); g.addColorStop(0, '#fffdf6'); g.addColorStop(.6, '#efe6d0'); g.addColorStop(1, '#cbbd9c'); c.fillStyle = g;
  c.beginPath(); c.ellipse(0, 0, w / 2, h / 2, 0, 0, TAU); c.fill(); c.strokeStyle = INK; c.lineWidth = Math.max(2, w * .012); c.stroke();
  c.strokeStyle = 'rgba(160,140,100,.35)'; c.lineWidth = w * .006; c.beginPath(); c.moveTo(-w * .42, -h * .05); c.quadraticCurveTo(0, -h * .2, w * .42, -h * .02); c.stroke();
  if (text && n > 0) { const s = text.slice(0, Math.floor(n)); c.font = `900 ${Math.round(h * .32)}px ${LABEL}`; c.textAlign = 'left'; c.textBaseline = 'middle'; const full = c.measureText(text).width, x0 = -full / 2;
    c.fillStyle = '#3a2a6a'; c.shadowColor = 'rgba(190,120,255,.9)'; c.shadowBlur = h * .12; c.fillText(s, x0, h * .04); c.shadowBlur = 0;
    const tipX = x0 + c.measureText(s).width; c.restore(); return [P[0] + tipX * Math.cos(o.a ?? -.08), P[1] + tipX * Math.sin(o.a ?? -.08)]; }
  c.restore(); return null; }
// луч EUV сверху в точку: top — источник (экран), P — точка, w — толщина, k — яркость
export function euvBeam(c, top, P, w, k) { if (k <= 0) return; c.save(); c.globalCompositeOperation = 'screen'; const g = c.createLinearGradient(top[0], top[1], P[0], P[1]);
  g.addColorStop(0, `rgba(200,120,255,${.15 * k})`); g.addColorStop(1, `rgba(240,160,255,${.85 * k})`); c.fillStyle = g;
  c.beginPath(); c.moveTo(top[0] - w * 2.5, top[1]); c.lineTo(top[0] + w * 2.5, top[1]); c.lineTo(P[0] + w * .3, P[1]); c.lineTo(P[0] - w * .3, P[1]); c.closePath(); c.fill(); c.restore();
  glowSpot(c, P[0], P[1], w * 6, '230,150,255', .8 * k); }

// ---------- красный плащ (падает на кресло и ложится по спинке): P — верх спинки (экран), w; k 0..1 — падение ----------
export function cape(c, P, w, k, t = 0) { if (k <= 0) return; const f = E.outBounce ? E.outBounce(clamp(k)) : E.outCubic(clamp(k)), y0 = P[1] - (1 - f) * w * 2.2, fl = (1 - clamp(k)) * .5 + Math.sin(t * 6) * .02;
  c.save(); c.translate(P[0], y0); c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = Math.max(2, w * .02);
  const h = w * 1.15, g = c.createLinearGradient(-w / 2, 0, w / 2, 0); g.addColorStop(0, '#7a0c12'); g.addColorStop(.45, '#d8202a'); g.addColorStop(.7, '#a8141c'); g.addColorStop(1, '#5a080c'); c.fillStyle = g;
  c.beginPath(); c.moveTo(-w * .32, 0); c.quadraticCurveTo(0, -w * .06, w * .32, 0); c.quadraticCurveTo(w * (.55 + fl), h * .5, w * (.5 + fl * .5), h); for (let i = 0; i <= 6; i++) c.lineTo(w * (.5 - i / 6) + Math.sin(t * 4 + i * 1.3) * w * .03, h + (i % 2 ? -w * .05 : w * .02) + Math.sin(t * 5 + i) * w * .045); c.quadraticCurveTo(-w * (.55 + fl), h * .5, -w * .32, 0); c.closePath(); c.fill(); c.stroke();
  c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = w * .02; for (const x of [-.22, 0, .22]) { c.beginPath(); c.moveTo(x * w, w * .05); c.quadraticCurveTo(x * w * 1.3, h * .5, x * w * 1.5, h * .95); c.stroke(); }
  // ревью 1 #176: воротник-стойка (читается как плащ героя, а не чехол)
  c.fillStyle = '#9a1018'; c.beginPath(); c.moveTo(-w * .32, 0); c.quadraticCurveTo(-w * .42, -w * .14, -w * .36, -w * .24); c.quadraticCurveTo(0, -w * .14, w * .36, -w * .24); c.quadraticCurveTo(w * .42, -w * .14, w * .32, 0); c.quadraticCurveTo(0, -w * .06, -w * .32, 0); c.closePath(); c.fill(); c.lineWidth = Math.max(2, w * .02); c.stroke();
  c.fillStyle = '#e8b840'; c.beginPath(); c.arc(0, w * .02, w * .05, 0, TAU); c.fill(); c.lineWidth = Math.max(1.5, w * .01); c.strokeStyle = INK; c.stroke();
  c.restore(); }
// лампа «ON AIR»: P — центр, w; on 0..1
export function onAir(c, P, w, on) { const h = w * .32; c.save(); c.translate(P[0], P[1]); c.fillStyle = '#1a1416'; c.strokeStyle = INK; c.lineWidth = Math.max(2, w * .02); rr(c, -w / 2, -h / 2, w, h, h * .2); c.fill(); c.stroke();
  c.fillStyle = on > .5 ? '#ff3a2a' : '#4a1c1c'; rr(c, -w * .44, -h * .36, w * .88, h * .72, h * .14); c.fill();
  txt(c, 'ON AIR', 0, h * .03, h * .5, { col: on > .5 ? '#fff4ec' : '#7a4a44', glow: on > .5 ? 'rgba(255,60,40,1)' : null }); c.restore(); if (on > .5) glowSpot(c, P[0], P[1], w * 1.1, '255,60,40', .45); }
// папка, лежащая на столе (вид сверху-спереди): P — центр, w; lbl; a — поворот
export function folderFlat(c, P, w, lbl, o = {}) { const h = w * .72, sy = o.sy ?? .45; c.save(); c.translate(P[0], P[1]); c.scale(1, sy); c.rotate(o.a || 0); c.lineJoin = 'round';
  c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(-w / 2 + w * .03, -h / 2 + w * .04, w, h); c.fillStyle = o.col || '#c8302a'; c.strokeStyle = INK; c.lineWidth = Math.max(2, w * .012) / sy; rr(c, -w / 2, -h / 2, w, h, w * .03); c.fill(); c.stroke();
  c.fillStyle = 'rgba(255,255,255,.12)'; c.fillRect(-w / 2, -h / 2, w * .12, h); if (lbl) { const L = lbl.split('|'), ly = o.ly || 1; c.fillStyle = '#f4ecd8'; const lh = Math.min(h * .8, h * .36 * (L.length > 1 ? 1.5 : 1) * ly); c.fillRect(-w * .38, -lh / 2, w * .76, lh);   // ly — надпись меньше сжата перспективой (ревью 1 #202)
    c.save(); c.scale(1, ly); L.forEach((q, i) => txt(c, q, 0, (i - (L.length - 1) / 2) * h * .25, h * (L.length > 1 ? .22 : .18), { col: '#c8202a', max: w * .68 })); c.restore(); }
  c.restore(); }
// папка в кисти (для held): тот же рисунок стоймя в единицах фигуры (кисть держит нижний край)
export const folderProp = (lbl, col = '#c8302a', w = 190, h = 150) => (x) => { x.save(); x.rotate(Math.PI / 2); x.translate(-w / 2, -14); x.lineJoin = 'round';
  x.fillStyle = 'rgba(0,0,0,.25)'; x.fillRect(5, 6, w, h); rr(x, 0, 0, w, h, 6); x.fillStyle = col; x.fill(); x.lineWidth = 3; x.strokeStyle = INK; x.stroke();
  if (lbl) { x.fillStyle = '#f4ecd8'; x.fillRect(w * .12, h * .32, w * .76, h * .36); x.fillStyle = '#c8202a'; x.font = `900 ${Math.round(h * .16)}px ${LABEL}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(lbl, w / 2, h * .5, w * .7); } x.restore(); };
// кружка в кисти (held), единицы фигуры: дно у кисти снизу
export const mugProp = (lbl = '', col = '#efe8da') => (x) => { x.save(); x.rotate(Math.PI / 2); x.translate(10, -40); rr(x, -24, -2, 48, 58, 6); x.fillStyle = col; x.fill(); x.lineWidth = 3; x.strokeStyle = INK; x.stroke();
  x.beginPath(); x.arc(26, 24, 12, -Math.PI / 2, Math.PI / 2); x.lineWidth = 6; x.stroke(); if (lbl) { x.fillStyle = '#0068b5'; x.font = `900 11px ${LABEL}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(lbl, 0, 28, 44); } x.restore(); };
// банка в кисти (held)
export const jarProp = (t, lbl = null, u = -1, w = 100) => (x) => { x.save(); x.rotate(Math.PI / 2); x.translate(0, -w * .2); jar(x, [0, w * .9], w, t, lbl, u); x.restore(); };
// чип в кисти (held): квадрат w ед.
export const chipProp = (lbl = '', w = 56) => (x) => { x.save(); x.rotate(Math.PI / 2); cpu(x, [0, -w * .3], w, lbl, { col: '#1c1c22', core: '#3a3a44', fz: .3 }); x.restore(); };
// наклейка в кисти (held)
export const stickerProp = (r = 26) => (x) => { x.save(); x.rotate(Math.PI / 2); intelSticker(x, [0, -r * .9], r); x.restore(); };
// ноутбук в кисти (held): раскрыт, экраном к зрителю
export const laptopProp = (scr, w = 170) => (x) => { x.save(); x.rotate(Math.PI / 2); laptop(x, [0, w * .12], w, { open: 1, scr, flat: .12 }); x.restore(); };
// бинокль в двух руках: рисует бинокль между кистями (экран)
export function binocSide(c, P, s, f = -1) { const w = 120 * s; c.save(); c.translate(P[0], P[1]); c.scale(f, 1); c.fillStyle = '#1c1c22'; c.strokeStyle = INK; c.lineWidth = Math.max(2, w * .04);
  rr(c, -w * .05, -w * .17, w * .62, w * .34, w * .08); c.fill(); c.stroke(); rr(c, w * .5, -w * .21, w * .16, w * .42, w * .05); c.fill(); c.stroke(); c.fillStyle = '#6a8ab0'; c.fillRect(w * .64, -w * .15, w * .03, w * .3); c.restore(); }
export function binoc(c, hl, hr, s) { const P = [(hl[0] + hr[0]) / 2, (hl[1] + hr[1]) / 2 - 10 * s], w = 120 * s; c.save(); c.translate(P[0], P[1]); c.fillStyle = '#1c1c22'; c.strokeStyle = INK; c.lineWidth = Math.max(2, w * .04);
  for (const sd of [-1, 1]) { rr(c, sd * w * .28 - w * .2, -w * .22, w * .4, w * .44, w * .1); c.fill(); c.stroke(); } c.fillRect(-w * .1, -w * .08, w * .2, w * .12); c.restore(); }
// толпа хлопает (кисти у груди сходятся-расходятся) — опции рук для person: at (плейт), fs
export const clap = (at, fs, t, k = 1, ph = 0) => { const sep = (22 + 40 * Math.abs(Math.sin(t * 9 + ph))) * fs * 1.6, cx = at[0], cy = at[1] - 520 * fs; return { L: { k, to: [cx - sep, cy] }, R: { k, to: [cx + sep, cy] } }; };
// вспышка фотоаппарата в точке (экран): k 0..1
export function flashAt(c, P, r, k) { if (k <= 0) return; glowSpot(c, P[0], P[1], r, '255,255,255', .9 * k); c.save(); c.globalCompositeOperation = 'screen'; c.strokeStyle = `rgba(255,255,255,${k})`; c.lineWidth = 3;
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 4; c.beginPath(); c.moveTo(P[0] - Math.cos(a) * r * .5, P[1] - Math.sin(a) * r * .5); c.lineTo(P[0] + Math.cos(a) * r * .5, P[1] + Math.sin(a) * r * .5); c.stroke(); } c.restore(); }

// силуэты (зал, толпа): draw(q) рисует героев в буфер с тем же преобразованием, буфер заливается тёмным и кладётся поверх кадра
let SB = null;
export function silhouetteLayer(c, draw, col = '#0b0912', a = 1) { if (!SB) { SB = document.createElement('canvas'); SB.width = W; SB.height = H; } const q = SB.getContext('2d');
  q.setTransform(1, 0, 0, 1, 0, 0); q.globalCompositeOperation = 'source-over'; q.clearRect(0, 0, W, H); q.setTransform(c.getTransform()); draw(q);
  q.setTransform(1, 0, 0, 1, 0, 0); q.globalCompositeOperation = 'source-in'; q.fillStyle = col; q.fillRect(0, 0, W, H); q.globalCompositeOperation = 'source-over';
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = a; c.drawImage(SB, 0, 0); c.drawImage(SB, 0, 0); c.restore(); }   // дважды: полупрозрачные края тел -> сплошной силуэт (ревью 1 #162)

// ---------- ревью 1 (гл. 4–6) ----------
// банка на ладони (held): кисть под донышком снаружи банки, банка стоит на ней; by — от центра кисти до дна (ед.), dx — сдвиг банки по экрану (ед.)
export const jarOnPalm = (t, lbl = null, u = -1, w = 110, by = 9, dx = 0) => (x) => { x.save(); x.rotate(Math.PI / 2); jar(x, [dx, -by], w, t, lbl, u); x.restore(); };
// резиновая печать крупно (тот же рисунок, что lib.js stampTool, масштаб sc): рабочий конец под кистью на 36·sc ед. (A.press tip [0, 36·sc])
export const bigStamp = (sc = 1.5) => A.held((x) => { x.lineJoin = 'round'; const g = x.createLinearGradient(-12, 0, 12, 0); g.addColorStop(0, '#9a6a3a'); g.addColorStop(1, '#5a3a1e');
  x.beginPath(); x.ellipse(0, -6, 13, 11, 0, 0, TAU); x.fillStyle = g; x.fill(); x.lineWidth = 2.2; x.strokeStyle = INK; x.stroke();
  x.fillStyle = '#4a3020'; x.fillRect(-4, 2, 8, 20); x.strokeRect(-4, 2, 8, 20);
  x.beginPath(); x.roundRect(-24, 22, 48, 10, 2); x.fillStyle = '#2a2a30'; x.fill(); x.stroke(); x.fillStyle = '#c8202a'; x.fillRect(-22, 32, 44, 4); }, { abs: 0, id: 'stamp', scale: sc });
// открытая коробка (клапаны откинуты): P — низ по центру (экран), w×h, d — глубина верха; part 'back' — задние клапаны, бок, тёмный проём (рисовать ДО того, что в неё кладут),
//   'front' — передняя стенка с ярлыком (ПОСЛЕ: закрывает то, что опустили внутрь)
export function openBox(c, P, w, h, part, label = '', o = {}) { const d = o.d ?? h * .34; c.save(); c.translate(P[0], P[1]); c.lineJoin = 'round'; c.lineWidth = Math.max(2, w * .014); c.strokeStyle = INK;
  const top = o.top || '#d8b27a', side = o.side || '#9a7444', col = o.col || '#c09058';
  if (part === 'back') {
    c.fillStyle = top; c.beginPath(); c.moveTo(-w / 2 + d, -h - d); c.lineTo(w / 2 + d, -h - d); c.lineTo(w / 2 + d - w * .05, -h - d - h * .5); c.lineTo(-w / 2 + d + w * .05, -h - d - h * .5); c.closePath(); c.fill(); c.stroke();
    c.beginPath(); c.moveTo(-w / 2, -h); c.lineTo(-w / 2 + d, -h - d); c.lineTo(-w / 2 + d - w * .2, -h - d - h * .3); c.lineTo(-w / 2 - w * .2, -h - h * .22); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = side; c.beginPath(); c.moveTo(w / 2, -h); c.lineTo(w / 2 + d, -h - d); c.lineTo(w / 2 + d, -d); c.lineTo(w / 2, 0); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = top; c.beginPath(); c.moveTo(w / 2, -h); c.lineTo(w / 2 + d, -h - d); c.lineTo(w / 2 + d + w * .2, -h - d - h * .26); c.lineTo(w / 2 + w * .2, -h - h * .2); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#3a2a1a'; c.beginPath(); c.moveTo(-w / 2, -h); c.lineTo(-w / 2 + d, -h - d); c.lineTo(w / 2 + d, -h - d); c.lineTo(w / 2, -h); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.moveTo(-w / 2 + d, -h - d); c.lineTo(w / 2 + d, -h - d); c.lineTo(w / 2 + d * .4, -h - d * .55); c.lineTo(-w / 2 + d * 1.2, -h - d * .55); c.closePath(); c.fill();
  } else {
    c.fillStyle = col; c.fillRect(-w / 2, -h, w, h); c.strokeRect(-w / 2, -h, w, h); c.fillStyle = 'rgba(80,50,20,.3)'; c.fillRect(-w * .06, -h, w * .12, h);
    if (label) { c.fillStyle = '#f4ecd8'; const lw = w * .84, lh = h * .38; c.fillRect(-lw / 2, -h * .62, lw, lh); c.lineWidth = Math.max(1.5, w * .008); c.strokeRect(-lw / 2, -h * .62, lw, lh);
      txt(c, label, 0, -h * .62 + lh / 2, lh * .62, { col: o.ink || '#1c1a22', max: lw * .92 }); }
  }
  c.restore(); }
// кусок плейта по полигону (точки плейта), сдвинутый на (dx, dy) px экрана: трубка телефона подпрыгивает, когда он звонит
export function platePatch(c, L, v, poly, dx = 0, dy = 0) { const a = L.A(); if (!a) return; c.save(); c.translate(dx, dy); c.beginPath(); poly.forEach((p, i) => { const q = toS(v, p); if (i) c.lineTo(q[0], q[1]); else c.moveTo(q[0], q[1]); });
  c.closePath(); c.clip(); plateImg(c, a.plate, v); c.restore(); }
