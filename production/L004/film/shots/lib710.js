// film/shots/lib710.js — помощники постановки гл. 7–10 L004 (исполнитель C; другие главы не импортируют).
// Кадр: stage(x, LOC.L, view, o) — плейт локации + герои (person) + маски + предметы по глубине (staging/kit.js scene).
// Реквизит рисуется кодом в координатах ЭКРАНА (P — точка экрана, w — ширина в px): штамп «NO, THANKS» и его оттиск, ярлык, ценник, копилка,
// купюра, торт, чемодан, чек, папка, калькулятор, телефон с постом, табличка на нитях, маячок, луч прожектора, иней, зелёный свет двери.
import { clamp, lerp, E, NOIR_FONT } from 'engine';
import { W, H, toS, camView, lerpView, glowSpot, contact, setPerson } from '../staging/kit.js';
import { person } from '../chars_L2.js';
import * as CL2 from '../chars_L2.js';
import * as A from '../act.js';
import { shake } from './common.js';
import * as ERN from '../staging/earnings_call.js';
import { mouth as mouthOf } from '../words.js';

setPerson(person);
export const INK = '#141014', LABEL = NOIR_FONT.label, TYPE = NOIR_FONT.type;
export const V = (x, b, drift = .3, zk = .5) => camView(b, x.cam, drift, zk);
// кадр локации: толчок камеры ядра + L.draw; возвращает результаты героев по порядку cast
export function stage(x, L, v, o = {}) { const { ctx, t, T, cam, solo } = x; ctx.save(); shake(ctx, cam); const r = L.draw(ctx, v, t, T, { solo, ...o }); ctx.restore(); return r; }
export const S = (v, P) => toS(v, P);
export const ease = E.inOutCubic, oBack = E.outBack, oCub = E.outCubic;
export const u01 = (t, t0, d) => clamp((t - t0) / d);
export const legsOff = { legs: [] };
// вспышка фотоаппарата (3 кадра)
export const flashK = (t, t0) => (t >= t0 && t < t0 + .1 ? 1 - (t - t0) / .1 : 0);
const rr = (c, x, y, w, h, r) => { c.beginPath(); c.roundRect(x, y, w, h, r); };

// ---------- текст ----------
export function txt(c, s, x, y, size, o = {}) { c.save(); c.font = `${o.w || 900} ${Math.round(size)}px ${o.font || LABEL}`; c.textAlign = o.align || 'center'; c.textBaseline = 'middle';
  if (o.ls) c.letterSpacing = `${Math.round(o.ls * size)}px`; if (o.glow) { c.shadowColor = o.glow; c.shadowBlur = size * .5; }
  if (o.stroke) { c.lineWidth = size * .14; c.strokeStyle = o.stroke; c.lineJoin = 'round'; c.strokeText(s, x, y, o.max || 1e5); }
  c.fillStyle = o.col || INK; c.fillText(s, x, y, o.max || 1e5); c.restore(); }

// ---------- ярлык (тёмная плашка с янтарной кромкой): P — центр, size — кегль; k 0..1 — появление (выскакивает) ----------
export function label(c, P, text, size, k = 1, o = {}) { if (k <= 0) return; c.save(); c.translate(P[0], P[1]); const s = lerp(.6, 1, oBack(clamp(k))); c.scale(s, s); c.rotate(o.a || 0); c.globalAlpha = clamp(k * 3);
  c.font = `900 ${Math.round(size)}px ${LABEL}`; c.letterSpacing = `${Math.round(size * .06)}px`; const w = Math.min(c.measureText(text).width, o.max || 1e5) + size * 1.1, h = size * 1.5;
  c.fillStyle = 'rgba(0,0,0,.35)'; rr(c, -w / 2 + 8, -h / 2 + 10, w, h, size * .2); c.fill();
  c.fillStyle = o.bg || '#16121a'; rr(c, -w / 2, -h / 2, w, h, size * .2); c.fill(); c.lineWidth = Math.max(3, size * .08); c.strokeStyle = o.edge || '#e8a84a'; c.stroke();
  c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = o.col || '#f4e8cc'; c.fillText(text, 0, size * .05, o.max || 1e5); c.restore(); }

// ---------- СКВОЗНОЙ ШТАМП «NO, THANKS» и график INTC — общие рисунки ведущего (shots/lib.js), один на весь ролик ----------
export { stampMark, noThanks, stampStrike, stampAt, stampTool, intc, INTC } from './lib.js';

// ---------- ценник на нитке: P — точка крепления, w — ширина бирки ----------
export function tag(c, P, w, text, o = {}) { const a = o.a ?? .18, k = o.k ?? 1; if (k <= 0) return; c.save(); c.translate(P[0], P[1]); c.rotate(a + (1 - k) * -.8); c.globalAlpha = clamp(k * 2);
  c.strokeStyle = '#e8dcc0'; c.lineWidth = Math.max(1.5, w * .025); c.beginPath(); c.moveTo(0, 0); c.lineTo(0, w * .35); c.stroke();
  const h = w * .62, y = w * .35; c.beginPath(); c.moveTo(-w / 2, y + h * .25); c.lineTo(-w * .2, y); c.lineTo(w * .2, y); c.lineTo(w / 2, y + h * .25); c.lineTo(w / 2, y + h); c.lineTo(-w / 2, y + h); c.closePath();
  c.fillStyle = o.col || '#f2e6c4'; c.fill(); c.lineWidth = Math.max(2, w * .03); c.strokeStyle = INK; c.stroke(); c.fillStyle = INK; c.beginPath(); c.arc(0, y + h * .2, w * .05, 0, 7); c.fill();
  txt(c, text, 0, y + h * .62, h * (text.length > 4 ? .32 : .5), { col: o.ink || '#b0202a', max: w * .9 });
  if (o.cross > 0) { c.strokeStyle = '#b0202a'; c.lineWidth = w * .05; c.lineCap = 'round'; const q = clamp(o.cross); c.beginPath(); c.moveTo(-w * .42, y + h * .85); c.lineTo(lerp(-w * .42, w * .42, q), lerp(y + h * .85, y + h * .35, q)); c.stroke(); }
  c.restore(); }

// ---------- табличка на двух нитях (сверху): P — точка подвеса (центр), w×h; k — опустилась (0 — за верхом), качание sw ----------
export function hangSign(c, P, w, h, text, o = {}) { const k = o.k ?? 1; if (k <= 0) return; const drop = (1 - oBack(clamp(k), 1.4)) * (o.from ?? 600), sw = o.sw || 0;
  c.save(); c.translate(P[0], P[1] - drop); c.rotate(sw); const L = o.len ?? h * .6;
  c.strokeStyle = o.rope || '#c8c0b0'; c.lineWidth = Math.max(2, w * .01); c.beginPath(); c.moveTo(-w * .32, -L - 2000); c.lineTo(-w * .32, 0); c.moveTo(w * .32, -L - 2000); c.lineTo(w * .32, 0); c.stroke();
  c.fillStyle = 'rgba(0,0,0,.3)'; rr(c, -w / 2 + w * .02, w * .025, w, h, w * .03); c.fill();
  c.fillStyle = o.bg || '#f2e8cc'; rr(c, -w / 2, 0, w, h, w * .03); c.fill(); c.lineWidth = Math.max(3, w * .014); c.strokeStyle = INK; c.stroke();
  if (o.band) { c.fillStyle = o.band; c.fillRect(-w / 2 + w * .03, h * .08, w * .94, h * .1); }
  txt(c, text, 0, h * .55, h * (o.size ?? .42), { col: o.ink || '#b0202a', max: w * .88 });
  if (o.glow > 0) { c.globalCompositeOperation = 'screen'; glowSpot(c, 0, h / 2, w * .8, o.glowRgb || '255,220,150', .5 * o.glow); }
  c.restore(); }

// ---------- банкнота: P — центр, w; a — поворот; sy — сплющивание (лежит) ----------
export function bill(c, P, w, o = {}) { const h = w * .45; c.save(); c.translate(P[0], P[1]); c.rotate(o.a || 0); c.scale(1, o.sy ?? 1); c.globalAlpha = o.alpha ?? 1;
  c.fillStyle = '#9cc490'; c.strokeStyle = '#2a4a22'; c.lineWidth = Math.max(1.5, w * .02); rr(c, -w / 2, -h / 2, w, h, w * .03); c.fill(); c.stroke();
  c.strokeStyle = 'rgba(30,70,30,.6)'; rr(c, -w * .44, -h * .38, w * .88, h * .76, w * .02); c.stroke(); c.fillStyle = '#c8e0b8'; c.beginPath(); c.ellipse(0, 0, w * .16, h * .32, 0, 0, 7); c.fill(); c.stroke();
  txt(c, o.text || '$', 0, h * .03, h * (o.text ? .3 : .5), { col: '#1c4a1c', max: w * .3 }); txt(c, o.corner || '$', -w * .36, -h * .24, h * .2, { col: '#1c4a1c' }); txt(c, o.corner || '$', w * .36, h * .24, h * .2, { col: '#1c4a1c' }); c.restore(); }

// ---------- копилка-свинья (вид 3/4 сбоку, рыло вправо): P — низ ног по центру, r — радиус тела; inflate — раздута (1 — норма); label — на боку ----------
export function piggy(c, P, r, o = {}) { const k = o.inflate ?? 1, f = o.facing ?? 1, sq = o.sq ?? 1; c.save(); c.translate(P[0], P[1]); c.scale(f, 1); c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = Math.max(2.5, r * .045);
  const bw = r * 1.25 * k, bh = r * .95 * k * sq, cy = -r * .32 - bh;
  c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.ellipse(0, 0, bw * .95, r * .14, 0, 0, 7); c.fill();
  const col = o.col || '#f0a0b0', dk = o.dark || '#c86a82';
  for (const [x, l] of [[-.55, 1], [-.2, .9], [.25, .9], [.58, 1]]) { c.fillStyle = l < 1 ? dk : col; rr(c, x * bw - r * .12, cy + bh * .5, r * .24, -cy - bh * .5, r * .06); c.fill(); c.stroke(); }
  const g = c.createRadialGradient(-bw * .3, cy - bh * .4, r * .1, 0, cy, bw * 1.1); g.addColorStop(0, '#ffd6de'); g.addColorStop(.55, col); g.addColorStop(1, dk);
  c.fillStyle = g; c.beginPath(); c.ellipse(0, cy, bw, bh, 0, 0, 7); c.fill(); c.stroke();
  c.fillStyle = col; c.beginPath(); c.ellipse(bw * .95, cy + bh * .05, r * .22, r * .28 * Math.min(1.2, k), 0, 0, 7); c.fill(); c.stroke();     // рыло
  c.fillStyle = dk; for (const dy of [-.09, .09]) { c.beginPath(); c.ellipse(bw * 1.0, cy + bh * .05 + dy * r, r * .04, r * .06, 0, 0, 7); c.fill(); }
  c.fillStyle = INK; c.beginPath(); c.arc(bw * .62, cy - bh * .32, r * .07, 0, 7); c.fill();                                                    // глаз
  if (o.sad > 0) { c.lineWidth = r * .04; c.beginPath(); c.moveTo(bw * .5, cy - bh * .5); c.lineTo(bw * .72, cy - bh * .42 - o.sad * r * .06); c.stroke(); }
  c.lineWidth = Math.max(2.5, r * .045); c.fillStyle = dk; c.beginPath(); c.moveTo(bw * .42, cy - bh * .78); c.lineTo(bw * .62, cy - bh * 1.15); c.lineTo(bw * .74, cy - bh * .72); c.closePath(); c.fill(); c.stroke();   // ухо
  c.strokeStyle = INK; c.beginPath(); c.moveTo(-bw, cy); c.bezierCurveTo(-bw - r * .3, cy - r * .3, -bw - r * .05, cy - r * .4, -bw - r * .2, cy - r * .15); c.stroke();   // хвостик
  c.fillStyle = '#3a1a22'; rr(c, -r * .3, cy - bh - r * .02, r * .6, r * .08, r * .04); c.fill();                                              // прорезь
  c.restore();
  if (o.label) { c.save(); c.translate(P[0] - f * r * .1, P[1] - r * .32 - bh); txt(c, o.label, 0, 0, r * .42 * Math.min(1.25, k), { col: '#7a1a32', stroke: 'rgba(255,240,240,.7)' }); c.restore(); }
  return { slot: [P[0], P[1] - r * .32 - bh * 2], top: P[1] - r * .32 - bh * 2, body: [P[0], P[1] - r * .32 - bh], bw, bh }; }

// ---------- торт «INTEL» (вид спереди-сверху): P — низ по центру, w; cut 0..1 — кусок вынут (смещён на slice); bow — бант на верху (0 — улетел) ----------
export function cake(c, P, w, o = {}) { const h = w * .42, e = w * .16; c.save(); c.translate(P[0], P[1]); c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = Math.max(2, w * .012);
  c.fillStyle = '#e8e0cc'; c.beginPath(); c.ellipse(0, 0, w * .62, e * 1.2, 0, 0, 7); c.fill(); c.stroke();                                   // блюдо
  const body = () => { c.beginPath(); c.moveTo(-w / 2, -h); c.lineTo(-w / 2, 0); c.ellipse(0, 0, w / 2, e, 0, Math.PI, 0, true); c.lineTo(w / 2, -h); c.closePath(); };
  body(); const g = c.createLinearGradient(-w / 2, 0, w / 2, 0); g.addColorStop(0, '#f6eedc'); g.addColorStop(.6, '#efe2c6'); g.addColorStop(1, '#c8b494'); c.fillStyle = g; c.fill(); c.stroke();
  c.fillStyle = '#3a6ac8'; c.fillRect(-w / 2, -h * .45, w, h * .12); c.strokeRect(-w / 2, -h * .45, w, h * .12);
  c.fillStyle = '#fbf6ea'; c.beginPath(); c.ellipse(0, -h, w / 2, e, 0, 0, 7); c.fill(); c.stroke();                                          // верх
  for (let i = 0; i < 9; i++) { const a = Math.PI * (i / 8), x = Math.cos(a) * w * .48, y = -h + Math.sin(a) * e * .95; c.fillStyle = '#fbf6ea'; c.beginPath(); c.arc(x, y + 6, w * .03, 0, Math.PI); c.fill(); }
  const cut = o.cut || 0;
  txt(c, 'INTEL', cut > 0 ? -w * .2 : 0, -h * .72, h * .26, { col: '#1f62c8', ls: .1 });
  if (cut > 0) {   // ревью 1: вырез клином спереди-справа — видно срез бисквита (светлый, со слоем крема), а не тёмная плитка поперёк торта
    const fx = w * .22, fy = e * .78;
    c.save(); c.beginPath(); c.rect(fx, 0, w * .32, e * 1.3); c.clip(); c.fillStyle = '#e8e0cc'; c.beginPath(); c.ellipse(0, 0, w * .62, e * 1.2, 0, 0, 7); c.fill(); c.restore();    // блюдо в вырезе
    const face = () => { c.beginPath(); c.moveTo(0, -h); c.lineTo(w / 2 + 1, -h); c.lineTo(w / 2 + 1, 0); c.lineTo(fx, 0); c.lineTo(fx, -h + fy); c.closePath(); };   // дальний срез (ось -> правый край), виден в вырезе
    face(); c.fillStyle = '#e2c68c'; c.fill(); c.save(); face(); c.clip(); c.fillStyle = '#2f5aa8'; c.fillRect(0, -h * .45, w / 2 + 2, h * .12); c.fillStyle = 'rgba(0,0,0,.12)'; c.fillRect(fx, -h, w, h); c.restore();
    face(); c.stroke(); c.beginPath(); c.moveTo(fx, -h + fy); c.lineTo(fx, fy); c.stroke();
    c.strokeStyle = '#fbf6ea'; c.lineWidth = Math.max(3, h * .05); c.beginPath(); c.moveTo(0, -h); c.lineTo(w / 2, -h); c.moveTo(0, -h); c.lineTo(fx, -h + fy); c.stroke(); }
  c.restore();
  const bw = o.bow ?? 1; if (bw > 0) bow(c, [P[0] + (o.bowDx || 0), P[1] - h - e * .2 + (o.bowDy || 0)], w * .5, 1, { a: o.bowA || 0 });
  return { top: [P[0], P[1] - h], sliceAt: [P[0] + w * .15, P[1] - h * .5], h, e }; }
export function cakeSlice(c, P, w, a = 0) { const h = w * .42, e = w * .16; c.save(); c.translate(P[0], P[1]); c.rotate(a); c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = Math.max(2, w * .012);
  c.fillStyle = '#f2e6cc'; c.beginPath(); c.moveTo(-w * .15, -h * .5); c.lineTo(w * .15, -h * .5 + e * .78); c.lineTo(w * .15, h * .5 + e * .78); c.lineTo(-w * .15, h * .5); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = '#3a6ac8'; c.fillRect(-w * .15, h * .05, w * .3, h * .1); c.restore(); }
export function bow(c, P, w, k = 1, o = {}) { if (k <= 0) return; c.save(); c.translate(P[0], P[1]); c.rotate(o.a || 0); const s = E.outBack(clamp(k)); c.scale(s, s); c.fillStyle = '#c8202a'; c.strokeStyle = INK; c.lineWidth = Math.max(2, w * .03);
  for (const sd of [-1, 1]) { c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(sd * w * .5, -w * .4, sd * w * .6, w * .2, 0, 0); c.fill(); c.stroke(); c.beginPath(); c.moveTo(0, 0); c.lineTo(sd * w * .25, w * .5); c.lineTo(sd * w * .12, w * .52); c.closePath(); c.fill(); c.stroke(); }
  c.beginPath(); c.arc(0, 0, w * .09, 0, 7); c.fill(); c.stroke(); c.restore(); }
// нож (в кисти act.held): лезвие по +x
export const knife = () => x => { x.lineJoin = 'round'; x.fillStyle = '#2a1a12'; x.strokeStyle = INK; x.lineWidth = 2; rr(x, -16, -5, 30, 10, 3); x.fill(); x.stroke();
  x.fillStyle = '#d8dce4'; x.beginPath(); x.moveTo(14, -5); x.lineTo(78, -2); x.lineTo(84, 3); x.lineTo(14, 5); x.closePath(); x.fill(); x.stroke(); };

// ---------- чемодан (на колёсиках, ручка выдвинута): P — низ колёс по центру, w; a — наклон (катит) ----------
export function suitcase(c, P, w, o = {}) { const h = w * 1.45; c.save(); c.translate(P[0], P[1]); c.rotate(o.a || 0); c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = Math.max(2, w * .03);
  for (const sd of [-1, 1]) { c.fillStyle = '#1a1a20'; c.beginPath(); c.arc(sd * w * .32, -w * .06, w * .07, 0, 7); c.fill(); }
  c.fillStyle = '#8a8a92'; c.fillRect(-w * .2, -h - w * .5, w * .05, w * .5); c.fillRect(w * .15, -h - w * .5, w * .05, w * .5); c.fillStyle = '#2a2a30'; rr(c, -w * .24, -h - w * .56, w * .48, w * .1, w * .03); c.fill(); c.stroke();
  const g = c.createLinearGradient(-w / 2, 0, w / 2, 0); g.addColorStop(0, '#3a4a8a'); g.addColorStop(.5, '#2a3a7a'); g.addColorStop(1, '#16204a'); c.fillStyle = g; rr(c, -w / 2, -h - w * .08, w, h, w * .1); c.fill(); c.stroke();
  c.strokeStyle = 'rgba(0,0,0,.35)'; for (const k of [-.25, 0, .25]) { c.beginPath(); c.moveTo(k * w, -h); c.lineTo(k * w, -w * .14); c.stroke(); }
  // наклейка — звёзды и полосы
  c.save(); c.translate(-w * .05, -h * .55); c.rotate(-.12); const sw = w * .5, sh = w * .32; for (let i = 0; i < 6; i++) { c.fillStyle = i % 2 ? '#f4f0e6' : '#c8202a'; c.fillRect(-sw / 2, -sh / 2 + i * sh / 6, sw, sh / 6); }
  c.fillStyle = '#1a2a6a'; c.fillRect(-sw / 2, -sh / 2, sw * .42, sh * .5); c.fillStyle = '#fff'; for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(-sw / 2 + sw * (.08 + (i % 2) * .2), -sh / 2 + sh * (.12 + (i >> 1) * .24), w * .018, 0, 7); c.fill(); }
  c.strokeStyle = INK; c.lineWidth = Math.max(1.5, w * .015); c.strokeRect(-sw / 2, -sh / 2, sw, sh); c.restore();
  c.restore(); return { handle: [P[0] + Math.sin(o.a || 0) * (h + w * .51), P[1] - Math.cos(o.a || 0) * (h + w * .51)] }; }

// ---------- банковский чек (рисунок в координатах листа w×h) ----------
export const checkDraw = (amount = '$5,000,000,000', from = 'NVIDIA CORP.', to = 'INTEL CORP.') => (q, w, h) => { q.fillStyle = '#d8ecd4'; q.fillRect(0, 0, w, h);
  q.strokeStyle = '#2a5a2a'; q.lineWidth = Math.max(2, w * .006); q.strokeRect(w * .02, h * .04, w * .96, h * .92);
  q.fillStyle = '#76b900'; q.fillRect(w * .02, h * .04, w * .96, h * .14); txt(q, from, w * .05, h * .11, h * .09, { align: 'left', col: '#fff' }); txt(q, 'No. 0005', w * .93, h * .11, h * .07, { align: 'right', col: '#fff', w: 700 });
  txt(q, 'PAY TO THE ORDER OF', w * .05, h * .32, h * .07, { align: 'left', col: '#2a4a2a', w: 700 }); txt(q, to, w * .05, h * .45, h * .12, { align: 'left', col: INK, font: TYPE });
  q.strokeStyle = '#2a4a2a'; q.lineWidth = 2; q.strokeRect(w * .58, h * .52, w * .38, h * .2); txt(q, amount, w * .77, h * .62, h * .12, { col: '#141014', max: w * .36 });
  txt(q, 'FIVE BILLION DOLLARS', w * .05, h * .82, h * .09, { align: 'left', col: '#2a4a2a', font: TYPE, max: w * .5 });
  q.strokeStyle = INK; q.lineWidth = 2; q.beginPath(); q.moveTo(w * .6, h * .87); q.lineTo(w * .95, h * .87); q.stroke(); q.beginPath(); q.moveTo(w * .62, h * .84); q.bezierCurveTo(w * .68, h * .74, w * .72, h * .92, w * .78, h * .8); q.bezierCurveTo(w * .82, h * .74, w * .86, h * .88, w * .9, h * .82); q.stroke(); };
// счёт «THE BILL» (лист): lines — строки
export const billSheet = (lines, o = {}) => (q, w, h) => { q.fillStyle = '#f6f2e6'; q.fillRect(0, 0, w, h); q.fillStyle = '#b0202a'; q.fillRect(0, 0, w, h * .16);
  txt(q, o.head || 'THE BILL', w / 2, h * .085, h * .11, { col: '#fff', ls: .08, max: w * .92 }); q.strokeStyle = 'rgba(0,0,0,.25)'; q.lineWidth = 2;   // ревью 1: шапка крупнее (#314)
  lines.forEach((l, i) => { const y = h * (.27 + i * .12); if (y > h * .9) return; txt(q, l, w * .08, y, h * .055, { align: 'left', col: INK, font: TYPE, w: 700, max: w * .6 }); txt(q, '$$$', w * .92, y, h * .055, { align: 'right', col: '#b0202a', font: TYPE }); q.beginPath(); q.moveTo(w * .08, y + h * .04); q.lineTo(w * .92, y + h * .04); q.stroke(); });
  if (o.total) txt(q, o.total, w * .92, h * .94, h * .07, { align: 'right', col: '#b0202a' }); };

// ---------- папка: P — центр, w×h; label; col ----------
export function folder(c, P, w, h, text, o = {}) { c.save(); c.translate(P[0], P[1]); c.rotate(o.a || 0); c.scale(1, o.sy ?? 1); c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = Math.max(2, w * .012);
  c.fillStyle = 'rgba(0,0,0,.3)'; rr(c, -w / 2 + w * .02, -h / 2 + w * .025, w, h, w * .02); c.fill();
  c.fillStyle = o.tab || o.col || '#c8a050'; rr(c, -w / 2, -h / 2 - h * .08, w * .36, h * .14, w * .02); c.fill(); c.stroke();
  c.fillStyle = o.col || '#c8a050'; rr(c, -w / 2, -h / 2, w, h, w * .02); c.fill(); c.stroke();
  c.fillStyle = 'rgba(255,255,255,.12)'; c.fillRect(-w / 2 + w * .03, -h / 2 + h * .05, w * .94, h * .08);
  if (text) { c.fillStyle = '#f4ecd8'; const lw = w * .74, lh = h * .26; c.fillRect(-lw / 2, -lh / 2 - h * .05, lw, lh); c.strokeRect(-lw / 2, -lh / 2 - h * .05, lw, lh);
    txt(c, text, 0, -h * .05, lh * .5, { col: o.ink || INK, max: lw * .9 }); }
  c.restore(); }

// ---------- калькулятор: P — центр, w; disp — строка табло; glow — подсветка табло ----------
export function calc(c, P, w, disp, o = {}) { const h = w * 1.4; c.save(); c.translate(P[0], P[1]); c.rotate(o.a || 0); c.fillStyle = '#2a2a30'; c.strokeStyle = INK; c.lineWidth = Math.max(2, w * .03); rr(c, -w / 2, -h / 2, w, h, w * .08); c.fill(); c.stroke();
  c.fillStyle = '#9ab89a'; c.fillRect(-w * .42, -h * .42, w * .84, h * .2); txt(c, disp, w * .38, -h * .32, h * .14, { col: o.dcol || '#1a2a1a', align: 'right', font: "'Courier New', monospace", max: w * .78 });
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { c.fillStyle = j === 3 ? '#c86a2a' : '#5a5a62'; rr(c, -w * .4 + i * w * .21, -h * .14 + j * h * .15, w * .17, h * .11, w * .03); c.fill(); }
  c.restore(); }

// ---------- телефон в кисти — экран Truth Social ----------
export const postScreen = (text, o = {}) => (q, w, h) => { q.fillStyle = '#f4f2ee'; q.fillRect(0, 0, w, h); q.fillStyle = '#2a3e78'; q.fillRect(0, 0, w, h * .12);
  txt(q, o.head || 'TRUTH', w / 2, h * .06, h * .05, { col: '#fff' }); q.fillStyle = '#c8c8d0'; q.beginPath(); q.arc(w * .16, h * .2, w * .08, 0, 7); q.fill();
  q.fillStyle = '#20202a'; q.fillRect(w * .3, h * .18, w * .4, h * .03);
  const n = o.n ?? text.length, s = text.slice(0, Math.floor(n)), words = s.split(' '); let ln = '', y = h * .32; const fs = w * (o.fs ?? .1); q.font = `800 ${Math.round(fs)}px ${LABEL}`; q.textAlign = 'left'; q.textBaseline = 'middle';
  const lines = []; for (const wd of words) { const tt = ln ? ln + ' ' + wd : wd; if (q.measureText(tt).width > w * .84 && ln) { lines.push(ln); ln = wd; } else ln = tt; } if (ln) lines.push(ln);
  for (const l of lines) { const hi = o.hi && l.includes(o.hi); if (hi) { q.fillStyle = '#ffe26a'; q.fillRect(w * .06, y - fs * .6, w * .88, fs * 1.2); } q.fillStyle = '#16161c'; q.fillText(l, w * .08, y); y += fs * 1.3; } };
// телефон в координатах экрана (экраном к нам): P — центр, w; screen(q, w, h); a — наклон
export function phoneAt(c, P, w, screen, o = {}) { const h = w * 2; c.save(); c.translate(P[0], P[1]); c.rotate(o.a || 0); c.lineWidth = Math.max(2, w * .04); c.strokeStyle = INK;
  c.fillStyle = '#1a1a20'; rr(c, -w / 2, -h / 2, w, h, w * .14); c.fill(); c.stroke();
  c.save(); rr(c, -w * .44, -h * .46, w * .88, h * .92, w * .08); c.clip(); c.translate(-w * .44, -h * .46); screen(c, w * .88, h * .92); c.restore();
  if (o.glow) glowSpot(c, 0, 0, w * 1.4, '150,190,255', .25 * o.glow); c.restore(); }

// ---------- маячок (оранжевый проблесковый): P — центр колпака, r; t — время ----------
export function beacon(c, P, r, t, ph = 0, rgb = '255,150,40') { const a = (t * 5.5 + ph) % (Math.PI * 2), on = .55 + .45 * Math.max(0, Math.cos(a)), [R0, G0, B0] = rgb.split(',').map(Number);
  glowSpot(c, P[0], P[1], r * 9, rgb, .55 * on);
  c.save(); c.globalCompositeOperation = 'screen'; c.translate(P[0], P[1]); const sx = Math.cos(a); c.fillStyle = `rgba(${rgb},${(.28 * Math.max(0, Math.sin(a) * .5 + .5)).toFixed(3)})`;
  c.beginPath(); c.moveTo(0, 0); c.lineTo(sx * r * 30, -r * 3); c.lineTo(sx * r * 30, r * 3); c.closePath(); c.fill(); c.restore();
  c.save(); c.fillStyle = `rgb(${Math.min(255, R0 + 40 * on) | 0},${Math.min(255, G0 + 60 * on) | 0},${Math.min(255, B0 + 40 * on) | 0})`; c.beginPath(); c.arc(P[0], P[1], r, Math.PI, 0); c.lineTo(P[0] + r, P[1] + r * .4); c.lineTo(P[0] - r, P[1] + r * .4); c.closePath(); c.fill(); c.strokeStyle = INK; c.lineWidth = 2; c.stroke(); c.restore(); }

// ---------- луч прожектора: всё вокруг темнеет, конус сверху на P (экран), r — радиус пятна; k 0..1 ----------
export function beam(c, P, r, k = 1, o = {}) { if (k <= 0) return; const dark = (o.dark ?? .78) * k;
  c.save(); const g = c.createRadialGradient(P[0], P[1], r * .45, P[0], P[1], r * 1.6); g.addColorStop(0, 'rgba(4,3,8,0)'); g.addColorStop(1, `rgba(4,3,8,${dark.toFixed(3)})`); c.fillStyle = g; c.fillRect(-FM, -FM, W + 2 * FM, H + 2 * FM);
  c.globalCompositeOperation = 'screen'; const top = o.top ?? -40, tw = r * .22; const lg = c.createLinearGradient(0, top, 0, P[1]); lg.addColorStop(0, `rgba(255,226,170,${(.24 * k).toFixed(3)})`); lg.addColorStop(1, `rgba(255,226,170,${(.08 * k).toFixed(3)})`);
  c.fillStyle = lg; c.beginPath(); c.moveTo(P[0] - tw, top); c.lineTo(P[0] + tw, top); c.lineTo(P[0] + r, P[1]); c.lineTo(P[0] - r, P[1]); c.closePath(); c.fill();
  c.translate(P[0], P[1]); c.scale(1, .32); const pg = c.createRadialGradient(0, 0, 0, 0, 0, r); pg.addColorStop(0, `rgba(255,226,170,${(.32 * k).toFixed(3)})`); pg.addColorStop(1, 'rgba(255,226,170,0)'); c.fillStyle = pg; c.fillRect(-r, -r, r * 2, r * 2);
  c.restore(); }

// ---------- иней по стеклу (прямоугольник экрана [x0, y0, x1, y1]): от краёв к середине, k 0..1 ----------
export function frost(c, R, k, seed = 1, o = {}) { if (k <= 0) return; const [x0, y0, x1, y1] = R; c.save(); c.beginPath(); c.rect(x0, y0, x1 - x0, y1 - y0); c.clip();
  const w = x1 - x0, h = y1 - y0, d = Math.min(w, h) * .55 * E.outCubic(clamp(k));
  const fill = (gx0, gy0, gx1, gy1) => { const g = c.createLinearGradient(gx0, gy0, gx1, gy1); g.addColorStop(0, 'rgba(225,240,255,.72)'); g.addColorStop(1, 'rgba(225,240,255,0)'); c.fillStyle = g; };
  fill(x0, 0, x0 + d, 0); c.fillRect(x0, y0, d, h); fill(x1, 0, x1 - d, 0); c.fillRect(x1 - d, y0, d, h); fill(0, y0, 0, y0 + d); c.fillRect(x0, y0, w, d); if (o.bottom !== false) { fill(0, y1, 0, y1 - d); c.fillRect(x0, y1 - d, w, d); }
  c.strokeStyle = 'rgba(240,250,255,.42)'; c.lineCap = 'round';
  for (let i = 0; i < 46; i++) { const r1 = Math.sin(i * 12.9898 + seed) * 43758.5453, u = r1 - Math.floor(r1), r2 = Math.sin(i * 78.233 + seed) * 12345.678, q = r2 - Math.floor(r2), side = i % 4; if (side === 3 && o.bottom === false) continue;
    const bx = side === 0 ? x0 : side === 1 ? x1 : x0 + u * w, by = side === 2 ? y0 : side === 3 ? y1 : y0 + u * h, dir = side === 0 ? 0 : side === 1 ? Math.PI : side === 2 ? Math.PI / 2 : -Math.PI / 2;
    const L = d * (.4 + .9 * q); if (L < 4) continue; const a = dir + (q - .5) * 1.1; c.lineWidth = 1.5 + 2 * q; c.beginPath(); c.moveTo(bx, by); const ex = bx + Math.cos(a) * L, ey = by + Math.sin(a) * L; c.lineTo(ex, ey);
    for (const f of [.35, .6, .82]) { const px = bx + Math.cos(a) * L * f, py = by + Math.sin(a) * L * f, bl = L * .22 * (1 - f * .5); c.moveTo(px, py); c.lineTo(px + Math.cos(a + .7) * bl, py + Math.sin(a + .7) * bl); c.moveTo(px, py); c.lineTo(px + Math.cos(a - .7) * bl, py + Math.sin(a - .7) * bl); }
    c.stroke(); }
  c.restore(); }

// ---------- зелёный свет из открытой двери (слева за кадром): клин по полу от левого края; k 0..1 ----------
export function doorLight(c, v, k, o = {}) { if (k <= 0) return; const P = q => toS(v, q); c.save(); c.globalCompositeOperation = 'screen';
  const a = P([-60, 560]), b = P([-60, 1000]), e = P(o.far || [1150, 1080]), f = P(o.near || [520, 1080]);
  const g = c.createLinearGradient(a[0], 0, e[0], 0); g.addColorStop(0, `rgba(118,220,60,${(.5 * k).toFixed(3)})`); g.addColorStop(1, 'rgba(118,220,60,0)');
  c.fillStyle = g; c.beginPath(); c.moveTo(...a); c.lineTo(...e); c.lineTo(...f); c.lineTo(...b); c.closePath(); c.fill();
  glowSpot(c, a[0], (a[1] + b[1]) / 2, 520 * v.k, '118,220,60', .45 * k); c.restore(); }

// ---------- сепия-флэшбэк: виньетка, зерно ----------
export function sepiaOver(c, t) { c.save(); c.globalCompositeOperation = 'multiply'; c.fillStyle = 'rgba(214,170,110,.42)'; c.fillRect(-FM, -FM, W + 2 * FM, H + 2 * FM); c.restore();
  c.save(); const g = c.createRadialGradient(W / 2, H / 2, H * .35, W / 2, H / 2, H * .95); g.addColorStop(0, 'rgba(30,18,8,0)'); g.addColorStop(1, 'rgba(30,18,8,.6)'); c.fillStyle = g; c.fillRect(-FM, -FM, W + 2 * FM, H + 2 * FM);
  c.fillStyle = 'rgba(255,240,210,.06)'; for (let i = 0; i < 60; i++) { const r = Math.sin(i * 91.1 + Math.floor(t * 12) * 7.7) * 43758.5; const u = r - Math.floor(r), q = (r * 7) - Math.floor(r * 7); c.fillRect(u * W, q * H, 2, 2); } c.restore(); }

// ---------- экран видеосвязи (рисунок в координатах экрана w×h): окна с людьми ----------
export function callGrid(q, w, h, tiles, o = {}) { q.fillStyle = '#0c1018'; q.fillRect(0, 0, w, h); const n = tiles.length, cols = n > 2 ? 2 : n, rows = Math.ceil(n / cols), pw = w / cols, ph = h / rows;
  tiles.forEach((tl, i) => { const x = (i % cols) * pw, y = Math.floor(i / cols) * ph; q.save(); q.translate(x + 4, y + 4); q.beginPath(); q.rect(0, 0, pw - 8, ph - 8); q.clip(); tl(q, pw - 8, ph - 8); q.restore();
    q.strokeStyle = o.active === i ? '#5dff9a' : 'rgba(255,255,255,.25)'; q.lineWidth = o.active === i ? 4 : 2; q.strokeRect(x + 4, y + 4, pw - 8, ph - 8); }); }

// экран переговорной L21 (quad screen 680×320): фон слайда + содержимое
export function slide(ctx, v, draw, o = {}) { A.quad(ctx, v, ERN.L.quad('screen'), 680, 320, (q, w, h) => { const g = q.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#0e1a34'); g.addColorStop(1, '#08101e'); q.fillStyle = g; q.fillRect(0, 0, w, h);
  q.fillStyle = '#0068b5'; q.fillRect(0, 0, w, 6); txt(q, 'intel', w - 40, h - 22, 22, { col: 'rgba(120,180,255,.55)', align: 'right', w: 800 }); draw(q, w, h); }, { glow: o.glow || '120,170,255', glowA: .12 }); }
// столбик: x — центр, base — низ, w, h — высота, col, label
export function bar(q, x, base, w, h, col, lab, o = {}) { q.fillStyle = col; q.fillRect(x - w / 2, base - h, w, h); q.strokeStyle = 'rgba(255,255,255,.35)'; q.lineWidth = 2; q.strokeRect(x - w / 2, base - h, w, h);
  if (lab) txt(q, lab, x, base + 18, o.size || 20, { col: '#e8eef8', max: w * 1.6 }); }
// ================= ревью 1 (REVIEW_1_ch7-10.md): обходы у себя, пока общие файлы не поправлены =================
// КИСТИ НА ТЁМНОМ КОСТЮМЕ: светлая манжета у запястья + тёплая подсветка кромки кисти (руки тушью тонули в графите/синем: #220, #226, #228, #231…).
// r — результат person() (res[i] сцены или out в after); o = { only: 'L'|'R', forearm — предплечье поверх (за столом, после маски), heldL/heldR — предмет
// (перерисовать поверх маски), cuff — цвет манжеты, rim — подсветка 0..1 }
// Если ведущий включил системную подсветку рук (chars_L2: person() -> r.lit — рукав с контуром, манжета, светлая кисть), берём её рисунок
//   (CL2.litArm / CL2.handDot) и своих манжет/кромки не добавляем.
export function armsLit(c, r, o = {}) { if (!r) return; const s = r.s, rim = o.rim ?? 1;
  if (r.lit && r.S && CL2.litArm && CL2.handDot) { for (const [e, h, a, held, side] of [[r.el, r.hl, r.aL, o.heldL, 'L'], [r.er, r.hr, r.aR, o.heldR, 'R']]) { if (!e || !h || (o.only && o.only !== side)) continue;
      if (o.forearm) CL2.litArm(c, r.S, [null, e, h], s, { hand: false }); if (held) held(c, h, s, { a, e, side: side === 'L' ? -1 : 1, s, reach: true }); CL2.handDot(c, r.S, h, s, true); } return; }
  for (const [e, h, a, held, side] of [[r.el, r.hl, r.aL, o.heldL, 'L'], [r.er, r.hr, r.aR, o.heldR, 'R']]) { if (!e || !h || (o.only && o.only !== side)) continue;
    const d = Math.hypot(h[0] - e[0], h[1] - e[1]) || 1, ux = (h[0] - e[0]) / d, uy = (h[1] - e[1]) / d, at = q => [h[0] - ux * q * s, h[1] - uy * q * s];
    c.save(); c.lineCap = 'round';
    if (o.forearm) { c.strokeStyle = INK; c.lineWidth = 11 * s; c.beginPath(); c.moveTo(e[0], e[1]); c.lineTo(h[0], h[1]); c.stroke(); }
    if (d > 30 * s && o.cuff !== false) { c.lineCap = 'butt'; c.strokeStyle = INK; c.lineWidth = 19 * s; c.beginPath(); c.moveTo(...at(30)); c.lineTo(...at(13)); c.stroke();
      c.strokeStyle = o.cuff || '#f4f0e6'; c.lineWidth = 15 * s; c.beginPath(); c.moveTo(...at(28.5)); c.lineTo(...at(14.5)); c.stroke(); }
    c.restore();
    if (held) held(c, h, s, { a, e, side: side === 'L' ? -1 : 1, s, reach: true });
    c.save(); if (rim > 0) { c.strokeStyle = `rgba(255,226,176,${(.8 * rim).toFixed(2)})`; c.lineWidth = 2.4 * s; c.beginPath(); c.arc(h[0], h[1], 13 * s, Math.PI * .9, Math.PI * 1.9); c.stroke(); }   // кромка — со стороны света (сверху-слева), не кольцом
    c.fillStyle = INK; c.beginPath(); c.arc(h[0], h[1], 12 * s, 0, 7); c.fill(); c.restore(); } }

// ТАБЛИЧКА НА ГВОЗДЕ / КРЮЧКАХ (а не на нитях в небо): P — гвоздь (экран) или [P1, P2] — два крючка на перекладине; w×h; sw — качание; o — как hangSign
export function nailSign(c, P, w, h, text, o = {}) { const two = Array.isArray(P[0]), N = two ? [(P[0][0] + P[1][0]) / 2, (P[0][1] + P[1][1]) / 2] : P, L = o.len ?? h * .55;
  c.save(); c.translate(N[0], N[1]); c.rotate(o.sw || 0); c.strokeStyle = o.rope || '#c8c0b0'; c.lineWidth = Math.max(2, w * .012); c.lineJoin = 'round';
  c.beginPath(); if (two) { const dx = (P[1][0] - P[0][0]) / 2; c.moveTo(-dx, 0); c.lineTo(-w * .32, L); c.moveTo(dx, 0); c.lineTo(w * .32, L); } else { c.moveTo(-w * .32, L); c.lineTo(0, 0); c.lineTo(w * .32, L); } c.stroke();
  c.fillStyle = 'rgba(0,0,0,.3)'; rr(c, -w / 2 + w * .02, L + w * .025, w, h, w * .03); c.fill();
  c.fillStyle = o.bg || '#f2e8cc'; rr(c, -w / 2, L, w, h, w * .03); c.fill(); c.lineWidth = Math.max(3, w * .014); c.strokeStyle = INK; c.stroke();
  if (o.band) { c.fillStyle = o.band; c.fillRect(-w / 2 + w * .03, L + h * .08, w * .94, h * .1); }
  txt(c, text, 0, L + h * .55, h * (o.size ?? .42), { col: o.ink || '#b0202a', max: w * .88 }); c.restore();
  c.save(); c.fillStyle = '#8a8a92'; c.strokeStyle = INK; c.lineWidth = 2; for (const q of two ? P : [P]) { c.beginPath(); c.arc(q[0], q[1], Math.max(4, w * .022), 0, 7); c.fill(); c.stroke(); } c.restore(); }

// ИНЕЙ ВЕТВЯМИ (#222): белая вуаль от краёв + ветвистые кристаллы от углов и кромок рамы; R — [x0, y0, x1, y1] экрана, k 0..1
export function frostTree(c, R, k, seed = 1, o = {}) { if (k <= 0) return; const [x0, y0, x1, y1] = R, w = x1 - x0, h = y1 - y0, e = E.outCubic(clamp(k)), d = Math.min(w, h) * .5 * e;
  c.save(); c.beginPath(); c.rect(x0, y0, w, h); c.clip();
  const veil = (gx0, gy0, gx1, gy1) => { const g = c.createLinearGradient(gx0, gy0, gx1, gy1); g.addColorStop(0, 'rgba(228,242,255,.62)'); g.addColorStop(1, 'rgba(228,242,255,0)'); c.fillStyle = g; };
  veil(x0, 0, x0 + d, 0); c.fillRect(x0, y0, d, h); veil(x1, 0, x1 - d, 0); c.fillRect(x1 - d, y0, d, h); veil(0, y0, 0, y0 + d); c.fillRect(x0, y0, w, d);
  c.fillStyle = `rgba(235,245,255,${(.14 * e).toFixed(3)})`; c.fillRect(x0, y0, w, h);
  const rnd = i => { const r = Math.sin(i * 12.9898 + seed * 7.1) * 43758.5453; return r - Math.floor(r); };
  c.strokeStyle = 'rgba(246,252,255,.8)'; c.lineCap = 'round'; let n = 0;
  const br = (x, y, a, L, dep) => { if (L < 5 || dep > 4) return; const ex = x + Math.cos(a) * L, ey = y + Math.sin(a) * L; c.lineWidth = Math.max(1.2, 4.2 - dep); c.beginPath(); c.moveTo(x, y); c.lineTo(ex, ey); c.stroke();
    for (const f of [.4, .7]) { const px = x + Math.cos(a) * L * f, py = y + Math.sin(a) * L * f, q = rnd(++n); br(px, py, a + .75 + q * .3, L * .42, dep + 1); br(px, py, a - .75 - q * .3, L * .42, dep + 1); }
    br(ex, ey, a + (rnd(++n) - .5) * .5, L * .55, dep + 1); };
  const roots = [[x0, y0, .75], [x1, y0, 2.4], ...(o.bottom === false ? [] : [[x0, y1, -.75], [x1, y1, -2.4]])];
  for (let i = 0; i < 10; i++) { const u = rnd(100 + i), side = i % 3; roots.push(side === 0 ? [x0, y0 + u * h, (rnd(200 + i) - .5) * 1.2] : side === 1 ? [x1, y0 + u * h, Math.PI + (rnd(200 + i) - .5) * 1.2] : [x0 + u * w, y0, Math.PI / 2 + (rnd(200 + i) - .5) * 1.2]); }
  for (const [x, y, a] of roots) br(x, y, a, d * (.3 + .25 * rnd(++n)), 0);
  c.restore(); }

// МАРКЕР В КУЛАКЕ (кончик — точка письма, #303): кисть держит корпус у кончика; кончик на +fwd ед., торец на -back
export const markerGrip = (col = '#1c2a6a', fwd = 30, back = 46) => x => { x.lineJoin = 'round'; rr(x, -back, -5.5, back + fwd - 8, 11, 4); x.fillStyle = '#e8e4da'; x.fill(); x.lineWidth = 2.2; x.strokeStyle = INK; x.stroke();
  x.fillStyle = col; x.fillRect(-back, -5.5, 12, 11); x.beginPath(); x.moveTo(fwd - 9, -5); x.lineTo(fwd, -2); x.lineTo(fwd, 2); x.lineTo(fwd - 9, 5); x.closePath(); x.fill(); x.stroke(); };

// РОТ ПО СЛОВАМ БЕЗ УЛЫБКИ (#282 nervous, #284 sad): липфлап words.js проходит через smile/smileS — у грустного лица меняем на ровный/«о»
//   (и open: у движка это рот-«D», с грустными бровями читается как смех) -> o / frown / flat
export const glumMouth = (sp, T, rest = 'frown', seed = 3) => { const m = mouthOf(sp, T, rest, seed); return m === rest ? m : ({ smile: 'frown', smileS: 'flat', open: 'o' })[m] || m; };

// ревью 2 Н1: заливки на весь кадр — с запасом FM за край (тряска на ударе и удар камеры ядра сдвигают кадр, по кромке открывалась полоса плейта)
export const FM = 160;
// СТОЛЕШНИЦА ВИДОМ СВЕРХУ (#305, #307, #309: лист/папка лежат на столе, а не стоят в воздухе): дерево на весь кадр, волокна, свет сверху
export function tableTop(c, o = {}) { const g = c.createLinearGradient(0, 0, W, H); g.addColorStop(0, o.c0 || '#5a3a22'); g.addColorStop(1, o.c1 || '#2e1c10'); c.save(); c.fillStyle = g; c.fillRect(-FM, -FM, W + 2 * FM, H + 2 * FM);
  c.strokeStyle = 'rgba(20,10,4,.28)'; c.lineWidth = 3; for (let i = -3; i < 29; i++) { const y = i * 46 + 10 * Math.sin(i * 1.7); c.beginPath(); c.moveTo(-FM, y); for (let x = -FM; x <= W + FM; x += 120) c.lineTo(x, y + 9 * Math.sin(x * .004 + i)); c.stroke(); }
  c.strokeStyle = 'rgba(255,220,170,.06)'; c.lineWidth = 8; for (let i = 0; i < 12; i++) { const y = i * 97 + 30; c.beginPath(); c.moveTo(-FM, y); c.lineTo(W + FM, y + 14 * Math.sin(i)); c.stroke(); }
  const r = c.createRadialGradient(W / 2, H * .55, H * .2, W / 2, H * .55, H * .95); r.addColorStop(0, 'rgba(255,220,160,.12)'); r.addColorStop(1, 'rgba(0,0,0,.55)'); c.fillStyle = r; c.fillRect(-FM, -FM, W + 2 * FM, H + 2 * FM); c.restore(); }

// ЖЕСТ «ПОКАЗЫВАЕТ НА …» стоящего (ревью 1: #251, #270, #275): точка кисти на вытянутой руке в сторону цели P (плейт) — не дальше руки (QA «не дотягивается»)
//   A0 — ступни, f — масштаб, sh — плечо относительно ступней (ед.), len — длина руки (ед., < 228)
export const aim = (A0, f, P, len = 200, sh = [40, -610]) => { const S0 = [A0[0] + sh[0] * f, A0[1] + sh[1] * f], dx = P[0] - S0[0], dy = P[1] - S0[1], d = Math.hypot(dx, dy) || 1; return [S0[0] + dx / d * len * f, S0[1] + dy / d * len * f]; };
export { clamp, lerp, E, W, H, toS, camView, lerpView, glowSpot, contact, A, person };
