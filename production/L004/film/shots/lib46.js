// film/shots/lib46.js — помощники постановки гл. 4–6 L004 (исполнитель B; другие главы не импортируют). Основа — L003 shots/lib58.js.
// Кадр: stage(x, LOC, view, o) — плейт локации + герои (person L003) + маски + предметы по глубине (staging/kit.js scene).
// Реквизит рисуется кодом в координатах экрана (P — точка экрана, w — ширина в px): кожанка на спинке кресла, ценник, таблички, коробки,
// телефон с постом, яблоко, монеты, касса, ключи, папка, бинокль, объявление, флюгер, пластина, часы, афиша, портреты, калькулятор.
import { clamp, lerp, E, NOIR_FONT } from 'engine';
import { W, H, toS, camView, lerpView, glowSpot, contact, setPerson } from '../staging/kit.js';
import { person } from '../chars_L2.js';
import * as A from '../act.js';
import { shake } from './common.js';

setPerson(person);                                   // герои L004 рисуются функцией person() (сигнатура L002)
export const INK = '#141014', TYPE = NOIR_FONT.type, LABEL = NOIR_FONT.label;
export const V = (x, b, drift = .3, zk = .5) => camView(b, x.cam, drift, zk);
// кадр локации: ctx.save + толчок камеры ядра + L.draw; возвращает результаты героев (hl, hr, head …) по порядку cast
export function stage(x, L, v, o = {}) { const { ctx, t, T, cam, solo } = x; ctx.save(); shake(ctx, cam); const r = L.draw(ctx, v, t, T, { solo, ...o }); ctx.restore(); return r; }
export const S = (v, P) => toS(v, P);
export const ease = E.inOutCubic, oBack = E.outBack;
export const u01 = (t, t0, d) => clamp((t - t0) / d);
// посадка за стол: сиденье плейта, без своего кресла (кресло на плейте)
export const sit = (L, seat, o = {}) => ({ ...L.seat(seat), stance: (o.facing ?? 1) > 0 ? 'sitR' : 'sitL', view: 'threeQuarter', facing: 1, ...o });

// ---------- текст ----------
export function txt(c, s, x, y, size, o = {}) { c.save(); c.font = `${o.w || 900} ${Math.round(size)}px ${o.font || LABEL}`; c.textAlign = o.align || 'center'; c.textBaseline = 'middle';
  if (o.ls) c.letterSpacing = `${Math.round(o.ls * size)}px`; if (o.glow) { c.shadowColor = o.glow; c.shadowBlur = size * .5; }
  c.fillStyle = o.col || INK; c.fillText(s, x, y, o.max || 1e5); c.restore(); }
const rr = (c, x, y, w, h, r) => { c.beginPath(); c.roundRect(x, y, w, h, r); };

// ---------- кожанка, висящая на спинке кресла: P — середина воротника (экран), w — ширина в плечах (px) ----------
export function jacket(c, P, w, o = {}) {
  const h = w * 1.05, k = o.fall || 0, a = o.a || 0; c.save(); c.translate(P[0], P[1]); c.rotate(a); c.lineJoin = 'round'; c.lineWidth = Math.max(2, w * .022); c.strokeStyle = INK;
  if (k > 0) c.globalAlpha = 1 - k;
  const body = () => { c.beginPath(); c.moveTo(-w * .5, w * .05); c.quadraticCurveTo(-w * .5, -w * .05, -w * .28, -w * .07); c.lineTo(w * .28, -w * .07); c.quadraticCurveTo(w * .5, -w * .05, w * .5, w * .05);
    c.lineTo(w * .46, h); c.lineTo(-w * .46, h); c.closePath(); };
  // рукава свисают по бокам спинки
  for (const sd of [-1, 1]) { c.beginPath(); c.moveTo(sd * w * .44, w * .02); c.quadraticCurveTo(sd * w * .66, h * .45, sd * w * .58, h * .95); c.lineTo(sd * w * .44, h * .97); c.quadraticCurveTo(sd * w * .48, h * .5, sd * w * .3, h * .2); c.closePath();
    c.fillStyle = '#2c2528'; c.fill(); c.stroke(); c.fillStyle = '#0c0a0c'; c.fillRect(sd * w * .58 - (sd > 0 ? w * .14 : 0), h * .88, w * .14, h * .07); }
  body(); const g = c.createLinearGradient(-w / 2, 0, w / 2, 0); g.addColorStop(0, '#120f11'); g.addColorStop(.38, '#5a4c52'); g.addColorStop(.55, '#2e2830'); g.addColorStop(1, '#0e0c0e'); c.fillStyle = g; c.fill(); c.stroke();
  // воротник-стойка и лацканы, молния с бликом
  c.fillStyle = '#0d0b0d'; c.beginPath(); c.moveTo(-w * .26, -w * .07); c.lineTo(-w * .06, h * .32); c.lineTo(0, h * .2); c.lineTo(w * .06, h * .32); c.lineTo(w * .26, -w * .07); c.lineTo(w * .13, -w * .12); c.lineTo(0, -w * .02); c.lineTo(-w * .13, -w * .12); c.closePath(); c.fill(); c.stroke();
  c.strokeStyle = 'rgba(230,220,210,.65)'; c.lineWidth = Math.max(1.5, w * .014); c.beginPath(); c.moveTo(w * .03, h * .3); c.lineTo(w * .05, h * .98); c.stroke();
  c.strokeStyle = 'rgba(255,235,210,.28)'; c.lineWidth = w * .05; c.lineCap = 'round'; c.beginPath(); c.moveTo(-w * .2, h * .15); c.quadraticCurveTo(-w * .26, h * .55, -w * .2, h * .85); c.stroke();
  c.strokeStyle = INK; c.lineWidth = Math.max(2, w * .016); c.beginPath(); c.moveTo(-w * .4, h * .82); c.lineTo(w * .4, h * .82); c.stroke();   // пояс
  // ревью 2 #246–247: объём кожи — складки (тень + блик рядом), блеск на плечах, кант воротника, тёплый контровой свет сверху
  c.save(); body(); c.clip(); c.lineCap = 'round';
  for (const [x0, y0, x1, y1, bx] of [[-.36, .3, -.3, .78, -.44], [-.14, .42, -.18, .8, -.06], [.16, .4, .2, .78, .3], [.36, .28, .32, .74, .44]]) {
    c.strokeStyle = 'rgba(0,0,0,.45)'; c.lineWidth = w * .022; c.beginPath(); c.moveTo(x0 * w, y0 * h); c.quadraticCurveTo(bx * w, (y0 + y1) / 2 * h, x1 * w, y1 * h); c.stroke();
    c.strokeStyle = 'rgba(255,236,214,.16)'; c.lineWidth = w * .012; c.beginPath(); c.moveTo(x0 * w + w * .025, y0 * h); c.quadraticCurveTo(bx * w + w * .025, (y0 + y1) / 2 * h, x1 * w + w * .025, y1 * h); c.stroke(); }
  for (const sd of [-1, 1]) { const g2 = c.createRadialGradient(sd * w * .3, -w * .02, 0, sd * w * .3, -w * .02, w * .26); g2.addColorStop(0, 'rgba(255,232,200,.42)'); g2.addColorStop(1, 'rgba(255,232,200,0)'); c.fillStyle = g2; c.fillRect(-w, -w, w * 2, w * 2); }
  c.strokeStyle = 'rgba(255,214,150,.55)'; c.lineWidth = w * .02; c.beginPath(); c.moveTo(-w * .48, w * .03); c.quadraticCurveTo(-w * .46, -w * .05, -w * .28, -w * .06); c.moveTo(w * .28, -w * .06); c.quadraticCurveTo(w * .46, -w * .05, w * .48, w * .03); c.stroke();
  c.restore();
  c.strokeStyle = 'rgba(190,180,176,.75)'; c.lineWidth = Math.max(1.5, w * .012); c.beginPath(); c.moveTo(-w * .24, -w * .065); c.lineTo(-w * .07, h * .29); c.moveTo(w * .24, -w * .065); c.lineTo(w * .07, h * .29);
  c.moveTo(-w * .13, -w * .11); c.lineTo(0, -w * .035); c.lineTo(w * .13, -w * .11); c.stroke();
  for (const sd of [-1, 1]) { c.strokeStyle = 'rgba(0,0,0,.5)'; c.lineWidth = w * .014; c.beginPath(); c.moveTo(sd * w * .55, h * .4); c.quadraticCurveTo(sd * w * .5, h * .46, sd * w * .56, h * .52); c.moveTo(sd * w * .57, h * .64); c.quadraticCurveTo(sd * w * .52, h * .7, sd * w * .58, h * .76); c.stroke(); }
  c.restore(); }
// ценник на нитке: P — точка крепления, w — ширина бирки
export function tag(c, P, w, text, o = {}) { const a = o.a ?? .18, k = o.k ?? 1; if (k <= 0) return; c.save(); c.translate(P[0], P[1]); c.rotate(a + (1 - k) * -.8); c.globalAlpha = clamp(k * 2);
  c.strokeStyle = '#e8dcc0'; c.lineWidth = Math.max(1.5, w * .025); c.beginPath(); c.moveTo(0, 0); c.lineTo(0, w * .35); c.stroke();
  const h = w * .62, y = w * .35; c.beginPath(); c.moveTo(-w / 2, y + h * .25); c.lineTo(-w * .2, y); c.lineTo(w * .2, y); c.lineTo(w / 2, y + h * .25); c.lineTo(w / 2, y + h); c.lineTo(-w / 2, y + h); c.closePath();
  c.fillStyle = o.col || '#f2e6c4'; c.fill(); c.lineWidth = Math.max(2, w * .03); c.strokeStyle = INK; c.stroke(); c.fillStyle = INK; c.beginPath(); c.arc(0, y + h * .2, w * .05, 0, 7); c.fill();
  if (o.rip) { c.strokeStyle = '#3a2a1a'; c.lineWidth = w * .02; c.beginPath(); c.moveTo(0, y); for (let i = 1; i <= 6; i++) c.lineTo((i % 2 ? 1 : -1) * w * .05, y + h * i / 6); c.stroke(); }
  txt(c, text, 0, y + h * .62, h * (text.length > 3 ? .38 : .55), { col: o.ink || '#b0202a', max: w * .9 }); c.restore(); }
// табличка-домик на столе: P — низ по центру, w — ширина
export function plaque(c, P, w, text, o = {}) { const h = w * (o.h ?? .26), k = o.k ?? 1; if (k <= 0) return; c.save(); c.translate(P[0], P[1] - (1 - k) * h * .8); c.globalAlpha = clamp(k * 3);
  c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.ellipse(0, 0, w * .55, h * .14, 0, 0, 7); c.fill();
  c.beginPath(); c.moveTo(-w / 2, 0); c.lineTo(-w / 2 + h * .12, -h); c.lineTo(w / 2 - h * .12, -h); c.lineTo(w / 2, 0); c.closePath(); c.fillStyle = o.col || '#efe6cf'; c.fill(); c.lineWidth = Math.max(2, w * .012); c.strokeStyle = INK; c.stroke();
  c.fillStyle = o.band || '#b88a3a'; c.fillRect(-w / 2 + h * .1, -h * .14, w - h * .2, h * .08);
  txt(c, text, 0, -h * .56, h * .5, { col: o.ink || INK, max: w * .88, font: o.font }); c.restore(); }
// коробка с надписью: P — низ по центру, w×h
export function box(c, P, w, h, label, o = {}) { c.save(); c.translate(P[0], P[1]); c.rotate(o.a || 0); c.lineJoin = 'round'; c.lineWidth = Math.max(2, w * .014); c.strokeStyle = INK;
  const d = h * .16; c.fillStyle = o.top || '#d8b27a'; c.beginPath(); c.moveTo(-w / 2, -h); c.lineTo(-w / 2 + d, -h - d); c.lineTo(w / 2 + d, -h - d); c.lineTo(w / 2, -h); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = o.side || '#9a7444'; c.beginPath(); c.moveTo(w / 2, -h); c.lineTo(w / 2 + d, -h - d); c.lineTo(w / 2 + d, -d); c.lineTo(w / 2, 0); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = o.col || '#c09058'; c.fillRect(-w / 2, -h, w, h); c.strokeRect(-w / 2, -h, w, h);
  c.fillStyle = 'rgba(80,50,20,.35)'; c.fillRect(-w * .06, -h, w * .12, h);                                  // скотч
  if (label) { c.fillStyle = '#f4ecd8'; const lw = w * .84, lh = h * .38; c.fillRect(-lw / 2, -h * .7, lw, lh); c.lineWidth = Math.max(1.5, w * .008); c.strokeRect(-lw / 2, -h * .7, lw, lh);
    txt(c, label, 0, -h * .7 + lh / 2, lh * .62, { col: o.ink || '#1c1a22', max: lw * .92 }); }
  c.restore(); }
// экран телефона с постом (Truth Social — только текст поста, читает рассказчик): n — сколько символов набрано
export const postScreen = (text, o = {}) => (q, w, h) => { q.fillStyle = '#f4f2ee'; q.fillRect(0, 0, w, h); q.fillStyle = '#2a3e78'; q.fillRect(0, 0, w, h * .12);
  txt(q, o.head || 'NEW POST', w / 2, h * .06, h * .05, { col: '#fff' }); q.fillStyle = '#c8c8d0'; q.beginPath(); q.arc(w * .16, h * .2, w * .08, 0, 7); q.fill();
  q.fillStyle = '#20202a'; q.fillRect(w * .3, h * .18, w * .4, h * .03);
  const n = o.n ?? text.length, s = text.slice(0, Math.floor(n)), words = s.split(' '); let ln = '', y = h * .32; const fs = w * .1; q.font = `800 ${Math.round(fs)}px ${LABEL}`; q.textAlign = 'left'; q.textBaseline = 'middle';
  const lines = []; for (const wd of words) { const tt = ln ? ln + ' ' + wd : wd; if (q.measureText(tt).width > w * .84 && ln) { lines.push(ln); ln = wd; } else ln = tt; } if (ln) lines.push(ln);
  for (const l of lines) { q.fillStyle = '#16161c'; q.fillText(l, w * .08, y); y += fs * 1.3; }
  if (o.btn != null) { q.fillStyle = o.btn > 0 ? '#5a8af0' : '#2a5ad0'; rr(q, w * .5, h * .86, w * .42, h * .08, h * .04); q.fill(); txt(q, o.btnText || 'POST', w * .71, h * .9, h * .04, { col: '#fff' }); } };
// яблоко: P — центр, r; rot 0..1 — гниёт (чернеет, морщится); gold 0..1 — наливается золотом
export function apple(c, P, r, o = {}) { const rot = o.rot || 0, gold = o.gold || 0; c.save(); c.translate(P[0], P[1]); c.scale(1 - .12 * rot, 1 - .2 * rot);
  const col = gold > 0 ? `rgb(${Math.round(lerp(200, 236, gold))},${Math.round(lerp(40, 184, gold))},${Math.round(lerp(40, 60, gold))})` : `rgb(${Math.round(lerp(196, 40, rot))},${Math.round(lerp(42, 30, rot))},${Math.round(lerp(40, 26, rot))})`;
  c.beginPath(); c.moveTo(0, -r * .7); c.bezierCurveTo(r * .9, -r * 1.25, r * 1.35, r * .1, r * .55, r * .95); c.quadraticCurveTo(0, r * 1.15 - rot * r * .2, -r * .55, r * .95); c.bezierCurveTo(-r * 1.35, r * .1, -r * .9, -r * 1.25, 0, -r * .7); c.closePath();
  c.fillStyle = col; c.fill(); c.lineWidth = Math.max(2, r * .07); c.strokeStyle = INK; c.stroke();
  if (rot > .2) { c.strokeStyle = `rgba(10,6,4,${rot})`; c.lineWidth = r * .04; for (const k of [-.4, 0, .35]) { c.beginPath(); c.moveTo(k * r, -r * .3); c.quadraticCurveTo(k * r + r * .15, r * .2, k * r - r * .05, r * .7); c.stroke(); } }
  c.fillStyle = `rgba(255,255,255,${.35 * (1 - rot) + .3 * gold})`; c.beginPath(); c.ellipse(-r * .4, -r * .2, r * .14, r * .3, -.4, 0, 7); c.fill();
  c.strokeStyle = '#3a2414'; c.lineWidth = r * .1; c.beginPath(); c.moveTo(0, -r * .7); c.quadraticCurveTo(r * .05, -r * 1.05, r * .15 - rot * r * .3, -r * 1.15); c.stroke();
  c.fillStyle = rot > .5 ? '#3a3a20' : '#4a8a30'; c.beginPath(); c.ellipse(r * .32, -r * 1.0, r * .28 * (1 - rot * .5), r * .12, -.5 - rot, 0, 7); c.fill(); c.lineWidth = r * .04; c.stroke();
  if (gold > .5) glowSpot(c, 0, 0, r * 2.2, '255,214,110', .35 * gold);
  c.restore(); }
export function coin(c, P, r, o = {}) { c.save(); c.translate(P[0], P[1]); c.rotate(o.a || 0); c.scale(1, o.sy ?? 1); c.fillStyle = '#e8b840'; c.strokeStyle = INK; c.lineWidth = Math.max(1.5, r * .12);
  c.beginPath(); c.arc(0, 0, r, 0, 7); c.fill(); c.stroke(); c.strokeStyle = '#b8862a'; c.lineWidth = r * .1; c.beginPath(); c.arc(0, 0, r * .68, 0, 7); c.stroke(); txt(c, '$', 0, r * .05, r * 1.05, { col: '#9a6a18' }); c.restore(); }
// фишка казино (вид сбоку стопкой) — ряд эллипсов
export function chip(c, P, r, col = '#2a7a3a', o = {}) { c.save(); c.translate(P[0], P[1]); c.scale(1, o.sy ?? .42); c.fillStyle = col; c.strokeStyle = INK; c.lineWidth = Math.max(1.5, r * .1);
  c.beginPath(); c.arc(0, 0, r, 0, 7); c.fill(); c.stroke(); c.strokeStyle = '#f4ecd8'; c.setLineDash([r * .35, r * .35]); c.lineWidth = r * .2; c.beginPath(); c.arc(0, 0, r * .84, 0, 7); c.stroke(); c.restore(); }
// бинокль (кисть держит у глаз): P — центр, w
export function binoculars(c, P, w, a = 0) { c.save(); c.translate(P[0], P[1]); c.rotate(a); c.fillStyle = '#1c1c22'; c.strokeStyle = INK; c.lineWidth = Math.max(2, w * .04);
  for (const sd of [-1, 1]) { rr(c, sd * w * .28 - w * .2, -w * .22, w * .4, w * .44, w * .1); c.fill(); c.stroke(); c.fillStyle = '#6a8ab0'; c.beginPath(); c.arc(sd * w * .28, w * .02, w * .13, 0, 7); c.fill(); c.fillStyle = '#1c1c22'; }
  c.fillRect(-w * .1, -w * .08, w * .2, w * .12); c.restore(); }
// объявление на стене (бумага, кнопки): P — центр
export function poster(c, P, w, h, lines, o = {}) { const k = o.k ?? 1; if (k <= 0) return; c.save(); c.translate(P[0], P[1]); const sc = lerp(1.25, 1, E.outCubic(clamp(k))); c.scale(sc, sc); c.rotate(o.a ?? -.03);
  c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(-w / 2 + w * .03, -h / 2 + w * .03, w, h); c.fillStyle = o.paper || '#f2e8cc'; c.fillRect(-w / 2, -h / 2, w, h); c.strokeStyle = INK; c.lineWidth = Math.max(2, w * .01); c.strokeRect(-w / 2, -h / 2, w, h);
  lines.forEach(([s, sz, col], i) => txt(c, s, 0, -h / 2 + h * (o.ys ? o.ys[i] : (i + 1) / (lines.length + 1)), w * sz, { col: col || INK, max: w * .88 }));
  for (const sx of [-1, 1]) { c.fillStyle = '#c8312b'; c.beginPath(); c.arc(sx * w * .42, -h * .44, w * .025, 0, 7); c.fill(); }
  c.restore(); }
// флюгер-петушок на подставке (на столе): P — низ стойки, h; ang — поворот стрелки (рад, вид сбоку -> сжатие)
export function vane(c, P, h, ang) { c.save(); c.translate(P[0], P[1]); c.strokeStyle = '#8a6a2a'; c.lineWidth = Math.max(2, h * .04); c.fillStyle = '#c8a040';
  c.beginPath(); c.ellipse(0, 0, h * .22, h * .06, 0, 0, 7); c.fill(); c.strokeStyle = INK; c.stroke(); c.strokeStyle = '#8a6a2a'; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -h); c.stroke();
  const sx = Math.cos(ang); c.save(); c.translate(0, -h * .8); c.scale(sx, 1); c.fillStyle = '#c8a040'; c.strokeStyle = INK; c.lineWidth = Math.max(1.5, h * .025);
  c.beginPath(); c.moveTo(-h * .45, 0); c.lineTo(h * .3, 0); c.lineTo(h * .3, -h * .08); c.lineTo(h * .48, 0); c.lineTo(h * .3, h * .08); c.lineTo(h * .3, 0); c.stroke(); c.fill();
  c.beginPath(); c.moveTo(-h * .45, 0); c.lineTo(-h * .55, -h * .12); c.lineTo(-h * .3, -h * .02); c.lineTo(-h * .55, h * .1); c.closePath(); c.fill(); c.stroke();
  c.beginPath(); c.moveTo(-h * .1, 0); c.quadraticCurveTo(-h * .05, -h * .3, h * .1, -h * .22); c.lineTo(h * .02, -h * .12); c.lineTo(h * .12, -h * .02); c.closePath(); c.fill(); c.stroke(); c.restore();
  c.restore(); }
// кремниевая пластина с кристаллами: P — центр, r; lit 0..1 — кристаллы NVIDIA вспыхивают зелёным
export function wafer(c, P, r, lit = 0, sy = .5) { c.save(); c.translate(P[0], P[1]); c.scale(1, sy);
  const g = c.createRadialGradient(-r * .3, -r * .3, r * .1, 0, 0, r); g.addColorStop(0, '#d8dce8'); g.addColorStop(.6, '#8a90a8'); g.addColorStop(1, '#5a6078'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, r, 0, 7); c.fill();
  c.lineWidth = Math.max(2, r * .03); c.strokeStyle = INK; c.stroke(); c.save(); c.beginPath(); c.arc(0, 0, r * .94, 0, 7); c.clip(); const n = 9, s = r * 2 / n;
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const x = -r + i * s, y = -r + j * s, on = lit > 0 && ((i * 7 + j * 3) % 4 !== 0) && (i + j) / (2 * n) < lit * 1.2;
    c.fillStyle = on ? 'rgba(118,185,0,.95)' : 'rgba(180,186,210,.55)'; c.fillRect(x + s * .08, y + s * .08, s * .84, s * .84); }
  c.restore(); c.restore();
  if (lit > 0) { glowSpot(c, P[0], P[1], r * 1.4, '118,220,40', .35 * lit); txt(c, 'NVIDIA', P[0], P[1] + r * sy * .02, r * .3, { col: '#f4fff0', glow: 'rgba(40,120,0,.9)', ls: .12 }); } }
// настольные часы с табличкой: P — низ по центру, r
export function deskClock(c, P, r, label) { c.save(); c.translate(P[0], P[1] - r); c.fillStyle = '#3a2a1a'; c.strokeStyle = INK; c.lineWidth = Math.max(2, r * .08); rr(c, -r * 1.15, -r * 1.15, r * 2.3, r * 2.5, r * .3); c.fill(); c.stroke();
  c.fillStyle = '#f2ead6'; c.beginPath(); c.arc(0, 0, r * .9, 0, 7); c.fill(); c.stroke(); c.lineWidth = r * .09; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -r * .62); c.moveTo(0, 0); c.lineTo(r * .4, r * .1); c.stroke();
  if (label) { c.fillStyle = '#b0202a'; rr(c, -r * .9, r * 1.05, r * 1.8, r * .5, r * .1); c.fill(); txt(c, label, 0, r * 1.3, r * .36, { col: '#fff' }); } c.restore(); }
// калькулятор: P — центр, w; disp — строка табло
export function calc(c, P, w, disp, a = 0) { const h = w * 1.4; c.save(); c.translate(P[0], P[1]); c.rotate(a); c.fillStyle = '#2a2a30'; c.strokeStyle = INK; c.lineWidth = Math.max(2, w * .03); rr(c, -w / 2, -h / 2, w, h, w * .08); c.fill(); c.stroke();
  c.fillStyle = '#9ab89a'; c.fillRect(-w * .4, -h * .42, w * .8, h * .2); txt(c, disp, w * .32, -h * .32, h * .16, { col: '#1a2a1a', align: 'right', font: "'Courier New', monospace" });
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { c.fillStyle = j === 3 ? '#c86a2a' : '#5a5a62'; rr(c, -w * .4 + i * w * .21, -h * .14 + j * h * .15, w * .17, h * .11, w * .03); c.fill(); }
  c.restore(); }
// маркер (крупно): P — центр корпуса, w — длина; cap 0..1 — колпачок надевается
export function bigMarker(c, P, w, cap, a = 0) { c.save(); c.translate(P[0], P[1]); c.rotate(a); const h = w * .16; c.lineWidth = Math.max(2, h * .1); c.strokeStyle = INK;
  rr(c, -w / 2, -h / 2, w * .8, h, h * .3); c.fillStyle = '#efeae0'; c.fill(); c.stroke(); c.fillStyle = '#1c7a3a'; c.fillRect(-w * .42, -h / 2, w * .08, h);
  c.fillStyle = '#1c7a3a'; c.beginPath(); c.moveTo(w * .3, -h * .3); c.lineTo(w * .42, -h * .08); c.lineTo(w * .42, h * .08); c.lineTo(w * .3, h * .3); c.closePath(); c.fill(); c.stroke();
  const cx = lerp(w * .62, w * .3, E.inCubic(clamp(cap))); rr(c, cx - w * .02, -h * .62, w * .24, h * 1.24, h * .3); c.fillStyle = '#1c7a3a'; c.fill(); c.stroke(); c.fillStyle = '#145a2a'; c.fillRect(cx + w * .02, -h * .9, w * .14, h * .3);
  c.restore(); }
// портрет в рамке (лицо героя): P — центр, w×h, C — рисунок героя
export function framed(c, P, w, h, C, o = {}) { c.save(); if (o.sc) { c.translate(P[0], P[1]); c.scale(o.sc, o.sc); c.translate(-P[0], -P[1]); } c.translate(P[0] - w / 2, P[1] - h / 2); c.rotate(o.a || 0); c.fillStyle = o.frame || '#8a6a2a'; c.strokeStyle = INK; c.lineWidth = Math.max(2, w * .02);
  c.fillRect(-w * .07, -w * .07, w * 1.14, h + w * .14); c.strokeRect(-w * .07, -w * .07, w * 1.14, h + w * .14); c.fillStyle = o.bg || '#3a3446'; c.fillRect(0, 0, w, h);
  if (C) A.portrait(c, w, h, (q, at, fs) => person(q, A.V1, 0, 0, { C, at, fs, view: 'front', mouth: 'flat', keys: [[0, 'neutral']], blinkOff: true, sp: '' }), { head: .3 });
  if (o.draw) o.draw(c, w, h);
  if (o.label) { c.fillStyle = '#efe6cf'; c.fillRect(w * .1, h * .84, w * .8, h * .12); txt(c, o.label, w / 2, h * .9, h * .08); }
  if (o.crack > 0) { c.strokeStyle = 'rgba(240,240,250,.9)'; c.lineWidth = w * .012; const k = o.crack; c.beginPath(); c.moveTo(w * .62, 0); c.lineTo(w * .55, h * .3 * k); c.lineTo(w * .68, h * .55 * k); c.lineTo(w * .5, h * .9 * k);
    c.moveTo(w * .55, h * .3 * k); c.lineTo(w * .3, h * .42 * k); c.stroke(); }
  c.restore(); }
// нить между двумя точками (провисает, натягивается k 0..1)
export function string(c, P0, P1, k, col = '#c8312b') { if (k <= 0) return; const m = [(P0[0] + P1[0]) / 2, (P0[1] + P1[1]) / 2 + 120 * (1 - k)]; const e = [lerp(P0[0], P1[0], clamp(k * 1.5)), lerp(P0[1], P1[1], clamp(k * 1.5))];
  c.save(); c.strokeStyle = col; c.lineWidth = 4; c.beginPath(); c.moveTo(...P0); c.quadraticCurveTo(m[0], m[1], e[0], e[1]); c.stroke(); c.restore(); }
// бант-лента с биркой (на подарок)
export function bow(c, P, w, k, label) { if (k <= 0) return; c.save(); c.translate(P[0], P[1]); const s = E.outBack(clamp(k)); c.scale(s, s); c.fillStyle = '#c8202a'; c.strokeStyle = INK; c.lineWidth = Math.max(2, w * .02);
  for (const sd of [-1, 1]) { c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(sd * w * .5, -w * .4, sd * w * .6, w * .2, 0, 0); c.fill(); c.stroke(); c.beginPath(); c.moveTo(0, 0); c.lineTo(sd * w * .25, w * .6); c.lineTo(sd * w * .12, w * .62); c.closePath(); c.fill(); c.stroke(); }
  c.beginPath(); c.arc(0, 0, w * .09, 0, 7); c.fill(); c.stroke(); if (label) tag(c, [w * .1, w * .05], w * .9, label, { a: -.25, ink: '#1c1a22' }); c.restore(); }
// ---------- свои шаблоны (ревью 1: в авто-данных conf.js у #176/#212 пустое правое окно, у #242 — обвал вместо дороги) ----------
// сплит на n окон в стиле ядра (стена под лампой, лист бумаги, подсветка окна со своего слова); panes[i] = { lit, draw(c, cx, y, w, h) }
export function splitScene(c, t, panes) { const n = panes.length, pw = W / n;
  panes.forEach((p, i) => { const cx = i * pw + pw / 2; c.save(); c.beginPath(); c.rect(i * pw + 4, 0, pw - 8, H); c.clip(); c.translate(i * pw + pw / 2 - W / 2, 0);
    c.fillStyle = '#0c1020'; c.fillRect(0, 0, W, H); const g = c.createRadialGradient(W * .5, H * .2, 0, W * .5, H * .2, H); g.addColorStop(0, 'rgba(255,212,138,.22)'); g.addColorStop(1, 'rgba(255,212,138,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    c.fillStyle = '#170d09'; c.fillRect(0, H * .78, W, H * .22); c.fillStyle = '#0b0910'; c.fillRect(0, H * .78, W, 8); c.restore();
    const w = pw * .78, h = H * .56, y = H * .2; c.save(); c.beginPath(); c.rect(i * pw + 4, 0, pw - 8, H); c.clip();
    c.fillStyle = 'rgba(2,3,8,.5)'; c.fillRect(cx - w / 2 + 14, y + 18, w, h); c.fillStyle = '#e8dbbb'; c.fillRect(cx - w / 2, y, w, h); c.strokeStyle = '#0b0910'; c.lineWidth = 5; c.strokeRect(cx - w / 2, y, w, h);
    p.draw(c, cx, y, w, h); c.restore();
    if (p.lit != null && t >= p.lit) { const k = clamp((t - p.lit) / .3); c.save(); c.globalCompositeOperation = 'screen'; c.fillStyle = `rgba(255,214,140,${(.28 * k).toFixed(3)})`; c.fillRect(i * pw, 0, pw, H); c.restore(); } });
  c.fillStyle = '#000'; for (let i = 1; i < n; i++) c.fillRect(i * pw - 4, 0, 8, H); }
// мешок денег: P — низ по центру, r — радиус, label
export function moneyBag(c, P, r, label) { c.save(); c.translate(P[0], P[1]); c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = Math.max(3, r * .05);
  c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.ellipse(0, 0, r * 1.05, r * .16, 0, 0, 7); c.fill();
  c.fillStyle = '#b8935a'; c.beginPath(); c.moveTo(-r * .3, -r * 1.55); c.quadraticCurveTo(-r * 1.15, -r * 1.1, -r * 1.02, -r * .45); c.quadraticCurveTo(-r * .95, 0, 0, 0); c.quadraticCurveTo(r * .95, 0, r * 1.02, -r * .45);
  c.quadraticCurveTo(r * 1.15, -r * 1.1, r * .3, -r * 1.55); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = '#9a7444'; c.beginPath(); c.moveTo(-r * .32, -r * 1.55); c.lineTo(-r * .45, -r * 1.85); c.lineTo(0, -r * 1.7); c.lineTo(r * .45, -r * 1.85); c.lineTo(r * .32, -r * 1.55); c.closePath(); c.fill(); c.stroke();
  c.strokeStyle = '#5a3a1a'; c.lineWidth = r * .08; c.beginPath(); c.moveTo(-r * .36, -r * 1.56); c.lineTo(r * .36, -r * 1.56); c.stroke();
  txt(c, '$', 0, -r * .78, r * .9, { col: '#3a5a1a' }); if (label) txt(c, label, 0, -r * .2, r * .3, { col: INK, max: r * 1.7 }); c.restore(); }
// корона: P — центр низа, w
export function crown(c, P, w, a = 0) { c.save(); c.translate(P[0], P[1]); c.rotate(a); c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = Math.max(3, w * .03); const h = w * .62;
  c.fillStyle = '#e0b040'; c.beginPath(); c.moveTo(-w / 2, 0); c.lineTo(-w / 2, -h * .55); c.lineTo(-w * .3, -h * .2); c.lineTo(-w * .15, -h); c.lineTo(0, -h * .3); c.lineTo(w * .15, -h); c.lineTo(w * .3, -h * .2); c.lineTo(w / 2, -h * .55); c.lineTo(w / 2, 0); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = '#b8862a'; c.fillRect(-w / 2, -h * .2, w, h * .2); c.strokeRect(-w / 2, -h * .2, w, h * .2);
  for (const [x, col] of [[-.28, '#c8202a'], [0, '#2a5ad0'], [.28, '#2a8a3a']]) { c.fillStyle = col; c.beginPath(); c.arc(x * w, -h * .1, w * .045, 0, 7); c.fill(); c.stroke(); } c.restore(); }
// рукопожатие (значок на фото): две руки-рукава сходятся к центру; k 0..1 — сошлись
export function handshakeIcon(c, P, w, k = 1) { c.save(); c.translate(P[0], P[1]); c.lineJoin = 'round'; c.lineCap = 'round'; c.strokeStyle = INK; c.lineWidth = Math.max(3, w * .025);
  const g = (1 - k) * w * .25;
  for (const sd of [-1, 1]) { c.save(); c.translate(sd * g, 0); c.fillStyle = sd < 0 ? '#2a2a34' : '#1a1a20'; c.beginPath(); c.moveTo(sd * w * .55, -w * .12); c.lineTo(sd * w * .14, -w * .1); c.lineTo(sd * w * .14, w * .1); c.lineTo(sd * w * .55, w * .14); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#f4f4f0'; c.fillRect(sd > 0 ? w * .12 : -w * .18, -w * .11, w * .06, w * .22); c.strokeRect(sd > 0 ? w * .12 : -w * .18, -w * .11, w * .06, w * .22); c.restore(); }
  c.fillStyle = '#e8c4a0'; c.beginPath(); c.ellipse(0, 0, w * .14, w * .1, 0, 0, 7); c.fill(); c.stroke();
  c.beginPath(); for (let i = -1; i <= 1; i++) { c.moveTo(-w * .06 + i * w * .04, -w * .09); c.lineTo(-w * .02 + i * w * .04, w * .08); } c.stroke(); c.restore(); }
// вспышка фотоаппарата (2–3 кадра): локальное свечение
export const flashK = (t, t0) => (t >= t0 && t < t0 + .1 ? 1 - (t - t0) / .1 : 0);
export { clamp, lerp, E, W, H, toS, camView, lerpView, glowSpot, contact, A, person };
export * from "./lib46b.js";
