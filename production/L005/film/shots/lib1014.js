// film/shots/lib1014.js — помощники постановки гл. 10–14 L005 (исполнитель гл. 10–14; другие главы не импортируют).
// Общие рисунки (штамп, бумага, текст, герои) — из shots/lib.js; здесь — камера (плоская с пределом D27 и 2,5D с рывком ядра),
// конструкторы героев, вставки шаблонов ядра в сцену (экран, календарь), предметы гл. 10–14 (договор, бокал, микрофон, молоток, весы).
import { scene, hero, txt, plaque, paper, paperFace, folder, stampMark, stampStrike, stampTool, bigNum, NOPROP, skipAll, pop, ez, A, CH, E, clamp, lerp, W, H, toS, camView, glowSpot, INK, RED, CREAM, FONT, MONO, SERIF, armsOver, person } from './lib.js';
import { shake } from './common.js';
import { cover } from '../staging/common.js';
import { W_, EV, hash01 } from './common.js';
import { EASE25 } from '../staging/rig25.js';
import TIMING from '../../animatic/timing.json';
export { scene, hero, txt, plaque, paper, paperFace, folder, stampMark, stampStrike, stampTool, bigNum, NOPROP, skipAll, pop, ez, A, CH, E, clamp, lerp, W, H, toS, camView, glowSpot, INK, RED, CREAM, FONT, MONO, SERIF, W_, EV, hash01, cover };

export const u01 = (t, t0, d) => clamp((t - t0) / Math.max(1e-3, d));
export const ease = E.inOutCubic, oBack = E.outBack, oCub = E.outCubic, sine = E.inOutSine;
export const S = (v, P) => toS(v, P);
export const FM = 200;                                                   // запас заливок за край кадра (тряска)
// слово плана: время (с от начала плана); нет слова — событие p колонки «событие»; нет события — доля плана
export const tw = (x, w, p = 0, f = .45) => W_(x, w, EV(x, p, x.d * f));

// ---------- камера: плоский кадр ----------
// D27: масштаб плейта ≤ 1.6 (база ≤ 1.5); cover — край плейта не виден; 1.012 — запас под тряску ядра (cam.sh)
export const KB = 1.5, KF = 1.6;
export function VF(x, b, drift = .35, zk = .55) { const base = { ...b, k: Math.min(b.k, KB) }; const v = camView(base, x.cam, drift, zk); return cover({ ...v, k: Math.min(v.k, KF) * 1.012 }); }
// дрейф внутри плана поверх ядра (сдвиг dx, dy плейта и наезд dk за план, плавно)
export function VD(x, b, dx = 0, dy = 0, dk = 0, drift = .3, zk = .5) { const u = sine(clamp(x.t / Math.max(.3, x.d))); return VF(x, { cx: b.cx + dx * u, cy: b.cy + dy * u, k: b.k * (1 + dk * u) }, drift, zk); }

// ---------- камера: 2,5D (staging/rig25.js) ----------
// o = { amt — доля безопасного хода, mode: 'drift' (плавно весь план) | 'snap' (подход до рывка ядра s.snap, рывок 0.45 с, стоп) | 'hit' (стоп до слова, рывок) ,
//       at — время рывка (по умолч. s.snap), pre — доля хода до рывка (.4) }
export function C25(x, L, name, o = {}) {
  const { t, d, s } = x, amt = o.amt ?? .85, ts = o.at ?? s.snap ?? d * .55, mode = o.mode || 'drift';
  let u;
  if (mode === 'drift') u = EASE25.sine(t / d);
  else { const pre = o.pre ?? .4; u = pre * E.outCubic(clamp(t / Math.max(.2, ts))) + (1 - pre) * EASE25.snap((t - ts) / (o.snapDur ?? .42)); }
  return L.move(name, u, { amt, ease: 'linear' });
}

// ---------- герои ----------
const hands = (L, seat) => { try { return L.hands(seat); } catch { return {}; } };
// сидит за столом: кисти на столешнице (разметка hands), лицом к нам
export const sit = (L, who, seat, face = 'calm', o = {}) => ({ C: o.C || hero(who, ...(o.i != null ? [o.i] : [])), ...L.seat(seat), view: 'front', facing: 1, pose: { legs: [] }, keys: [[0, face]], sp: '', ...(o.noHands ? {} : hands(L, seat)), ...o });
// стоит в точке разметки (или в точке [x, y] плейта)
export const st = (L, who, spot, view = 'threeQuarter', facing = 1, face = 'calm', o = {}) => {
  const pos = Array.isArray(spot) ? { at: spot, fs: L.fsAt(spot[1]) } : L.stand(spot);
  return { C: o.C || hero(who, ...(o.i != null ? [o.i] : [])), ...pos, view, facing, keys: [[0, face]], sp: '', ...o }; };
// точки фигуры (плейт): ступни P, fs; сидящий — от сиденья (pin seat: голова ≈ at − 470·fs, плечо ≈ at − 330·fs)
export const pt = (P, fs, dx, dy) => [P[0] + dx * fs, P[1] + dy * fs];
// кивок: 0..1 огибающая (один кивок за 0.8 с)
export const nodK = (t, t0, dur = .8) => { const u = (t - t0) / dur; return u > 0 && u < 1 ? Math.sin(u * Math.PI) * Math.max(0, Math.sin(u * Math.PI * 2)) : 0; };

// ---------- ярлык (тёмная плашка с янтарной кромкой, выскакивает) — подпись события в кадре ----------
const rr = (c, x, y, w, h, r) => { c.beginPath(); c.roundRect(x, y, w, h, r); };
export function label(c, P, text, size, k = 1, o = {}) { if (k <= 0) return; c.save(); c.translate(P[0], P[1]); const s = lerp(.6, 1, oBack(clamp(k))); c.scale(s, s); c.rotate(o.a || 0); c.globalAlpha = clamp(k * 3);
  c.font = `900 ${Math.round(size)}px ${FONT}`; c.letterSpacing = `${Math.round(size * .06)}px`; const w = Math.min(c.measureText(text).width, o.max || 1e5) + size * 1.1, h = size * 1.5;
  c.fillStyle = 'rgba(0,0,0,.35)'; rr(c, -w / 2 + 8, -h / 2 + 10, w, h, size * .2); c.fill();
  c.fillStyle = o.bg || '#16121a'; rr(c, -w / 2, -h / 2, w, h, size * .2); c.fill(); c.lineWidth = Math.max(3, size * .08); c.strokeStyle = o.edge || '#e8a84a'; c.stroke();
  c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = o.col || '#f4e8cc'; c.fillText(text, 0, size * .05, o.max || 1e5); c.restore(); }

// ---------- поверхность стола сверху (вставка «стол сверху»: свой плейт-деталь кодом, на весь кадр с запасом) ----------
export function tableTop(c, o = {}) { c.save(); const g = c.createLinearGradient(0, 0, W, H); g.addColorStop(0, o.c0 || '#5a3a22'); g.addColorStop(1, o.c1 || '#2a180e'); c.fillStyle = g; c.fillRect(-FM, -FM, W + 2 * FM, H + 2 * FM);
  c.strokeStyle = o.grain || 'rgba(20,10,4,.28)'; c.lineWidth = 3; for (let i = 0; i < 26; i++) { const y = -60 + i * 48 + 10 * Math.sin(i * 1.7); c.beginPath(); c.moveTo(-FM, y); for (let xx = -FM; xx <= W + FM; xx += 120) c.lineTo(xx, y + 8 * Math.sin(xx * .004 + i)); c.stroke(); }
  if (o.cloth) { c.fillStyle = o.cloth; c.fillRect(-FM, -FM, W + 2 * FM, H + 2 * FM); c.fillStyle = 'rgba(0,0,0,.08)'; for (let i = 0; i < 40; i++) c.fillRect(-FM, i * 30, W + 2 * FM, 2); }
  const v = c.createRadialGradient(W * (o.lx ?? .5), H * (o.ly ?? .42), 80, W / 2, H / 2, W * .75); v.addColorStop(0, `rgba(255,214,150,${o.warm ?? .16})`); v.addColorStop(.5, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.55)');
  c.fillStyle = v; c.fillRect(-FM, -FM, W + 2 * FM, H + 2 * FM); c.restore(); }
// документ сверху (лист на столе, вид сверху): P — центр (экран), w; head — шапка, title — заголовок; rows — строки-полоски; o.draw(c, w, h) — своё
export function topDoc(c, P, w, head, title, o = {}) { const h = w * (o.ratio ?? 1.3); c.save(); c.translate(P[0], P[1]); c.rotate(o.a || 0);
  c.fillStyle = 'rgba(0,0,0,.4)'; c.fillRect(-w / 2 + 14, -h / 2 + 18, w, h); c.fillStyle = o.bg || '#f4efe2'; c.fillRect(-w / 2, -h / 2, w, h); c.lineWidth = Math.max(2, w * .005); c.strokeStyle = INK; c.strokeRect(-w / 2, -h / 2, w, h);
  if (head) { c.fillStyle = o.band || '#1c2a4a'; c.fillRect(-w / 2, -h / 2, w, h * .075); txt(c, head, 0, -h / 2 + h * .038, h * .036, '#f4ecd8', { max: w * .9, ls: 2 }); }
  if (title) txt(c, title, 0, -h / 2 + h * .15, o.tsize || h * .06, INK, { max: w * .88, f: SERIF, wt: 800 });
  c.fillStyle = 'rgba(40,40,50,.32)'; const n = o.rows ?? 9; for (let i = 0; i < n; i++) c.fillRect(-w * .4, -h / 2 + h * (.25 + i * .062), w * (i % 3 === 2 ? .5 : .8), Math.max(2, h * .012));
  if (o.draw) o.draw(c, w, h); c.restore(); return { w, h }; }
// подсветка маркером: полоса от x0 до x0 + len·k (экран), высота hh; цвет — жёлтый маркер
export function hlBar(c, x0, y, len, hh, k, col = 'rgba(255,226,60,.62)') { if (k <= 0) return; c.save(); c.globalCompositeOperation = 'multiply'; c.fillStyle = col; c.fillRect(x0, y - hh / 2, len * clamp(k), hh); c.restore(); }
// маркер в кисти у кончика (кисть держит корпус, кончик — на +FWD ед. по оси)
export const markerGrip = (col = '#e8c020', fwd = 30) => (x) => { x.save(); x.translate(fwd - 64, 0); A.PROP.marker(col)(x); x.restore(); };

// ---------- вставка шаблона ядра в сцену (как animatic/stage.js inset): API.tpl рисует шаблон своего плана на свой холст ----------
const CROP = { 'T-year': [640, 170, 640, 720], 'T-doc': [636, 140, 648, 842], 'T-chart': [0, 0, 1920, 1080], 'T-number': [120, 170, 1680, 740], 'T-scale': [240, 80, 1440, 920],
  'T-phone': [690, 30, 540, 1020], 'T-split': [0, 0, 1920, 1080] };
const OFF = {};
const off = k => { if (!OFF[k]) { const c = document.createElement('canvas'); c.width = W; c.height = H; OFF[k] = c; } return OFF[k]; };
// tplImg(x, tpl, key) -> { cv, crop } — шаблон на свой холст на время плана x.t
// src — другой план (раккорд экрана: на календарном плане экран показывает последнее состояние графика), tt — время в том плане
export function tplImg(x, tpl, key = 'a', tt = x.t, src = x.s) { const c = off(key), q = c.getContext('2d'); q.setTransform(1, 0, 0, 1, 0, 0); q.globalAlpha = 1; q.clearRect(0, 0, W, H); x.API.tpl(q, tpl, src, tt); return { cv: c, crop: CROP[tpl] || CROP['T-chart'] }; }
export const shotBy = (ch, pre) => TIMING.shots.find(s => s.ch === ch && s.text.startsWith(pre));
// экран на стене / монитор: P — центр (плейт), w — ширина (плейт), v — кадр; frame 'mon' (рамка), 'cal' (гвоздь); img — tplImg; o.after(c, x0, y0, ww, hh) — свои надписи на экране
export function insetAt(c, v, P, w, img, o = {}) { const [sx, sy, sw, sh] = img.crop, Q = S(v, P), ww = w * v.k, hh = ww * sh / sw, x0 = Q[0] - ww / 2, y0 = Q[1] - hh / 2, fr = o.frame;
  c.save(); c.fillStyle = 'rgba(0,0,0,.45)'; c.fillRect(x0 + ww * .03, y0 + hh * .04, ww, hh);
  if (fr === 'mon') { const b = ww * .04; c.fillStyle = '#1a1c22'; rr(c, x0 - b, y0 - b, ww + 2 * b, hh + 2 * b, b * .6); c.fill(); c.strokeStyle = '#0b0910'; c.lineWidth = Math.max(2, b * .25); c.stroke(); }
  if (fr === 'cal') { c.fillStyle = '#8a6a4a'; c.beginPath(); c.arc(Q[0], y0 - ww * .03, ww * .035, 0, 6.283); c.fill(); c.strokeStyle = INK; c.lineWidth = 2; c.stroke(); }
  c.drawImage(img.cv, sx, sy, sw, sh, x0, y0, ww, hh);
  if (o.after) o.after(c, x0, y0, ww, hh);
  if (fr === 'mon') { const g = c.createLinearGradient(x0, y0, x0 + ww, y0 + hh); g.addColorStop(0, 'rgba(255,255,255,.07)'); g.addColorStop(.5, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(x0, y0, ww, hh); }
  c.restore(); return { x0, y0, ww, hh }; }

// плечо руки-вставки по направлению dir от кисти на .86 длины руки (рука дотягивается, рукав уходит за край): k — пикс. на ед. фигуры
export const armSh = (hand, dir, k) => { const l = Math.hypot(dir[0], dir[1]) || 1, L = 228 * k * .86; return [hand[0] + dir[0] / l * L, hand[1] + dir[1] / l * L]; };
// ---------- предметы ----------
// бокал шампанского в кисти (ножка в кисти, чаша вверх): для person({ heldR: glass() })
export const glass = (o = {}) => A.held((x) => { x.lineJoin = 'round'; x.lineWidth = 2; x.strokeStyle = INK;
  x.fillStyle = 'rgba(230,240,250,.5)'; x.beginPath(); x.moveTo(-14, 10); x.lineTo(14, 10); x.stroke();                     // подставка
  x.beginPath(); x.moveTo(0, 10); x.lineTo(0, -14); x.stroke();                                                                 // ножка
  x.beginPath(); x.moveTo(-15, -58); x.quadraticCurveTo(-16, -18, 0, -14); x.quadraticCurveTo(16, -18, 15, -58); x.closePath(); x.fill(); x.stroke();   // чаша
  x.fillStyle = 'rgba(240,206,110,.85)'; x.beginPath(); x.moveTo(-13, -44); x.quadraticCurveTo(-13, -20, 0, -17); x.quadraticCurveTo(13, -20, 13, -44); x.closePath(); x.fill();
  x.fillStyle = 'rgba(255,255,255,.7)'; x.fillRect(-9, -54, 3, 22); }, { abs: 0, id: o.id || 'glass' });
// настольный микрофон 70-х на подставке (экран): P — основание, s — масштаб (пикс. на ед.), a — наклон штанги
export function deskMic(c, P, s, a = -.35) { c.save(); c.translate(P[0], P[1]); c.scale(s, s); c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = 2.4;
  c.fillStyle = '#2a2a30'; c.beginPath(); c.ellipse(0, 0, 26, 8, 0, 0, 7); c.fill(); c.stroke();
  c.rotate(a); c.strokeStyle = '#3a3a42'; c.lineWidth = 5; c.beginPath(); c.moveTo(0, -2); c.lineTo(0, -70); c.stroke();
  c.fillStyle = '#4a4a52'; c.strokeStyle = INK; c.lineWidth = 2.4; c.beginPath(); c.roundRect(-9, -98, 18, 30, 8); c.fill(); c.stroke(); c.fillStyle = 'rgba(255,255,255,.25)'; c.fillRect(-5, -94, 3, 20); c.restore(); }
// лист в кисти лицом к зрителю (держат за боковые края двумя руками): o = { w, h (ед.), draw(x, w, h) } — рисуется в координатах листа
export function sheetAt(c, P, s, w, h, draw, a = 0) { c.save(); c.translate(P[0], P[1]); c.rotate(a); c.scale(s, s); c.fillStyle = 'rgba(0,0,0,.3)'; c.fillRect(-w / 2 + 5, -h / 2 + 7, w, h);
  c.fillStyle = '#f4f0e4'; c.fillRect(-w / 2, -h / 2, w, h); c.lineWidth = 2; c.strokeStyle = INK; c.strokeRect(-w / 2, -h / 2, w, h); c.translate(-w / 2, -h / 2); if (draw) draw(c, w, h); c.restore(); }
// весы на столе (экран): P — основание, s — масштаб; tilt — наклон коромысла (рад, + правая чаша ниже); подписи чаш L/R
export function scales(c, P, s, tilt, Lt, Rt, o = {}) { c.save(); c.translate(P[0], P[1]); c.scale(s, s); c.lineJoin = 'round'; c.lineCap = 'round'; c.strokeStyle = INK;
  const gold = '#d8b048', dk = '#8a6a1e'; c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.ellipse(0, 6, 150, 18, 0, 0, 7); c.fill();
  c.fillStyle = dk; c.beginPath(); c.moveTo(-90, 0); c.lineTo(90, 0); c.lineTo(60, -30); c.lineTo(-60, -30); c.closePath(); c.fill(); c.lineWidth = 4; c.stroke();
  c.fillStyle = gold; c.fillRect(-10, -330, 20, 300); c.strokeRect(-10, -330, 20, 300);
  c.save(); c.translate(0, -330); c.rotate(tilt); c.fillStyle = gold; c.fillRect(-260, -9, 520, 18); c.strokeRect(-260, -9, 520, 18); c.beginPath(); c.arc(0, 0, 18, 0, 7); c.fill(); c.stroke();
  for (const [sx, t] of [[-1, Lt], [1, Rt]]) { const X = sx * 240, Y = 0; c.save(); c.translate(X, Y); c.rotate(-tilt);
    c.lineWidth = 3; c.strokeStyle = '#6a5a3a'; c.beginPath(); c.moveTo(0, 0); c.lineTo(-90, 170); c.moveTo(0, 0); c.lineTo(90, 170); c.stroke();
    c.fillStyle = gold; c.strokeStyle = INK; c.lineWidth = 4; c.beginPath(); c.moveTo(-110, 170); c.quadraticCurveTo(0, 240, 110, 170); c.closePath(); c.fill(); c.stroke();
    if (t) { c.fillStyle = '#16121a'; rr(c, -105, 178, 210, 56, 10); c.fill(); c.strokeStyle = '#e8a84a'; c.lineWidth = 3; c.stroke(); txt(c, t, 0, 206, 30, '#f4e8cc', { max: 196 }); }
    c.restore(); }
  c.restore(); c.restore(); }
// молоток аукциониста (экран): P — точка хвата, s, a — угол рукояти
export function gavelAt(c, P, s, a) { c.save(); c.translate(P[0], P[1]); c.rotate(a); c.scale(s, s); c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = 2.4;
  c.fillStyle = '#7a4a22'; rr(c, -8, -4, 70, 8, 3); c.fill(); c.stroke(); c.fillStyle = '#5a341a'; rr(c, 56, -18, 22, 36, 5); c.fill(); c.stroke(); c.fillStyle = '#c8a050'; c.fillRect(56, -6, 22, 3); c.restore(); }
export const gavel = () => A.held((x) => { x.lineJoin = 'round'; x.strokeStyle = INK; x.lineWidth = 2.4; x.fillStyle = '#7a4a22'; rr(x, -8, -4, 70, 8, 3); x.fill(); x.stroke();
  x.fillStyle = '#5a341a'; rr(x, 56, -18, 22, 36, 5); x.fill(); x.stroke(); x.fillStyle = '#c8a050'; x.fillRect(56, -6, 22, 3); }, { id: 'gavel' });
// серебряная ложка в кисти (черпало вверх)
export const spoon = (o = {}) => A.held((x) => { x.lineJoin = 'round'; x.strokeStyle = INK; x.lineWidth = 2.2; const g = x.createLinearGradient(-6, 0, 6, 0); g.addColorStop(0, '#f4f6fa'); g.addColorStop(1, '#9aa2b0');
  x.fillStyle = g; x.beginPath(); x.moveTo(-3, 14); x.lineTo(-4, -30); x.quadraticCurveTo(0, -34, 4, -30); x.lineTo(3, 14); x.closePath(); x.fill(); x.stroke();
  x.beginPath(); x.ellipse(0, -48, 11, 18, 0, 0, 7); x.fill(); x.stroke(); x.fillStyle = 'rgba(255,255,255,.85)'; x.beginPath(); x.ellipse(-3, -52, 3, 8, 0, 0, 7); x.fill(); }, { abs: o.abs ?? 0, id: 'spoon' });
// дым/свет: тёмная заливка всего кадра с запасом (только для ночи/стопа — не мигает)
export const dark = (c, a) => { if (a <= 0) return; c.save(); c.fillStyle = `rgba(4,3,8,${a.toFixed(3)})`; c.fillRect(-FM, -FM, W + 2 * FM, H + 2 * FM); c.restore(); };

// ======================================================================================================================================
// ДЕТАЛЬ (ревью ведущего S1/S7/S9: «сидят на столе», мелкие фигуры): плейт локации — размытым задним планом (масштаб ≤ 1.6, D27), ближний план — кодом:
// стол / кафедра / судейский стол / ограждение ложи присяжных / канаты ринга перед героями, герои — крупно в координатах ЭКРАНА (person с видом V1).
// Сидящий за столом: туловище ниже дальней кромки столешницы закрыто столешницей, предплечья и кисти — поверх столешницы (armsOver), фасад — ниже.
// ======================================================================================================================================
export const V1 = { cx: W / 2, cy: H / 2, k: 1 };
const woodFill = (c, x0, y0, w, h, c0 = '#7a4a26', c1 = '#3a1e0e') => { const g = c.createLinearGradient(0, y0, 0, y0 + h); g.addColorStop(0, c0); g.addColorStop(1, c1); c.fillStyle = g; c.fillRect(x0, y0, w, h); };
// столешница (экран): y — дальняя кромка, d — глубина на экране, x0..x1; kind: 'wood' | 'cloth' (скатерть банкета) | 'green' (сукно свидетеля) | 'bench' (судейский) | 'rail' (ложа)
export function tableTopStrip(c, kind, y, d, x0 = -FM, x1 = W + FM) {
  const w = x1 - x0; c.save();
  if (kind === 'cloth' || kind === 'green') { const top = kind === 'cloth' ? ['#f2d6ca', '#e3b8aa'] : ['#5a9a62', '#3e7a48'];
    const g = c.createLinearGradient(0, y, 0, y + d); g.addColorStop(0, top[1]); g.addColorStop(1, top[0]); c.fillStyle = g; c.fillRect(x0, y, w, d); }
  else { woodFill(c, x0, y, w, d, kind === 'bench' ? '#6a4024' : '#8a5a32', kind === 'bench' ? '#4a2a14' : '#6a4224'); c.strokeStyle = 'rgba(255,220,170,.25)'; c.lineWidth = 3; c.beginPath(); c.moveTo(x0, y + d - 6); c.lineTo(x1, y + d - 6); c.stroke(); }
  c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.moveTo(x0, y); c.lineTo(x1, y); c.stroke(); c.restore(); }
export function tableFront(c, kind, y, x0 = -FM, x1 = W + FM) {
  const w = x1 - x0, h = H + FM - y; c.save();
  if (kind === 'cloth' || kind === 'green') { const col = kind === 'cloth' ? ['#e7bfb2', '#c9958a', '#a8766c'] : ['#4a8452', '#2e5e36', '#1c3e22'];
    const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, col[0]); g.addColorStop(.5, col[1]); g.addColorStop(1, col[2]); c.fillStyle = g; c.fillRect(x0, y, w, h);
    c.strokeStyle = 'rgba(0,0,0,.18)'; c.lineWidth = 6; for (let xx = x0 + 60; xx < x1; xx += 150) { c.beginPath(); c.moveTo(xx, y + 10); c.quadraticCurveTo(xx + 18, y + h * .5, xx - 6, y + h); c.stroke(); }
    c.strokeStyle = 'rgba(255,255,255,.12)'; c.lineWidth = 4; for (let xx = x0 + 130; xx < x1; xx += 150) { c.beginPath(); c.moveTo(xx, y + 10); c.quadraticCurveTo(xx + 14, y + h * .5, xx - 4, y + h); c.stroke(); } }
  else { woodFill(c, x0, y, w, h, kind === 'bench' ? '#5a341a' : '#7a4a26', kind === 'bench' ? '#2a160a' : '#3a1e0e'); c.strokeStyle = 'rgba(0,0,0,.45)'; c.lineWidth = 5;
    if (kind === 'rail') { c.fillStyle = '#4a2a14'; for (let xx = x0 + 20; xx < x1; xx += 70) { c.fillRect(xx, y + 30, 22, h - 30); c.strokeStyle = INK; c.lineWidth = 2; c.strokeRect(xx, y + 30, 22, h - 30); } }
    else { for (let xx = x0 + 40; xx < x1; xx += 260) c.strokeRect(xx, y + 34, 220, h - 60);
      c.strokeStyle = 'rgba(255,220,170,.18)'; c.lineWidth = 3; for (let xx = x0 + 44; xx < x1; xx += 260) { c.beginPath(); c.moveTo(xx, y + 38); c.lineTo(xx + 212, y + 38); c.stroke(); } } }
  c.strokeStyle = INK; c.lineWidth = 5; c.beginPath(); c.moveTo(x0, y); c.lineTo(x1, y); c.stroke(); c.restore(); }
// кадр-деталь: x — план, L — локация (задний план), v — вид плейта (VF), o = { blur, dim, back(c), cast: [опции person в координатах экрана; seated: true — за столом],
//   table: { kind, y — дальняя кромка (экран), d — глубина, x0, x1 }, onTable(c, res) — вещи на столешнице (под кистями), onFront, over(c, res), zoom — наезд переднего плана с камерой ядра }
export function detail(x, L, v, o = {}) {
  const { ctx, t, T, cam, solo } = x; ctx.save(); shake(ctx, cam);
  L.draw(ctx, v, t, T, { solo, blur: o.blur ?? 6, cast: [], night: o.night });
  if (!solo && (o.dim ?? .16) > 0) { ctx.fillStyle = `rgba(6,5,12,${o.dim ?? .16})`; ctx.fillRect(-FM, -FM, W + 2 * FM, H + 2 * FM); }
  const zf = 1 + ((cam.z || 1) - 1) * (o.zoom ?? .8), fx = W / 2 + (cam.dx || 0) * W * .25;
  ctx.save(); ctx.translate(fx, H / 2); ctx.scale(zf, zf); ctx.translate(-fx, -H / 2);
  if (o.back && !solo) o.back(ctx);
  const light = o.light || L.CFG.light, warm = L.CFG.warm, res = [];
  const list = (o.cast || []).map((c, i) => ({ c, i })).filter(e => e.c).sort((a, b) => (a.c.z ?? a.c.at[1]) - (b.c.z ?? b.c.at[1]));
  for (const { c, i } of list) res[i] = person(ctx, V1, t, T, { light, warm, shadow: !c.seated && !c.noShadow, ...c });
  const tb = o.table;
  if (tb && !solo) { tableTopStrip(ctx, tb.kind, tb.y, tb.d, tb.x0, tb.x1); if (o.onTable) o.onTable(ctx, res);
    for (const { c, i } of list) if (c.seated && res[i]) armsOver(ctx, res[i], { L: c.armL !== false, R: c.armR !== false, heldL: c.heldL, heldR: c.heldR });
    tableFront(ctx, tb.kind, tb.y + tb.d, tb.x0, tb.x1); if (o.onFront) o.onFront(ctx, res); }
  if (o.over && !solo) o.over(ctx, res);
  ctx.restore(); ctx.restore(); return res; }
// сидящий за столом в кадре-детали: голова в точке hx, hy (экран), масштаб fs
export const sitD = (who, hx, hy, fs, o = {}) => ({ C: o.C || hero(who, ...(o.i != null ? [o.i] : [])), at: [hx, hy + 470 * fs], fs, pin: 'seat', seated: true, view: 'front', facing: 1, pose: { legs: [] }, keys: [[0, 'calm']], sp: '', ...o });
// стоящий в кадре-детали: ступни в точке (экран), масштаб fs
export const stD = (who, at, fs, o = {}) => ({ C: o.C || hero(who, ...(o.i != null ? [o.i] : [])), at, fs, view: 'threeQuarter', facing: 1, keys: [[0, 'calm']], sp: '', ...o });
// подпись-цитата внизу кадра (титр): текст печатается к doneAt, атрибуция справа; o.h, o.size
export function quoteLower(c, text, attr, t, t0, doneAt, o = {}) { const k = u01(t, t0, .25); if (k <= 0) return; const n = Math.round(text.length * clamp((t - t0) / Math.max(.2, doneAt - t0)));
  const h = o.h || 250, y0 = H - h - 50, x0 = 90, w = W - 180, sz = o.size || 50; c.save(); c.globalAlpha = k;
  c.fillStyle = 'rgba(10,8,14,.88)'; c.beginPath(); c.roundRect(x0, y0, w, h, 14); c.fill(); c.fillStyle = '#f2a94e'; c.fillRect(x0, y0, 10, h);
  c.font = `italic 700 ${sz}px ${SERIF}`; c.fillStyle = '#f4ecd8'; c.textBaseline = 'top';
  const all = text.split(' '), lines = []; let line = ''; for (const wd of all) { const tt = line ? line + ' ' + wd : wd; if (c.measureText(tt).width > w - 110 && line) { lines.push(line); line = wd; } else line = tt; } if (line) lines.push(line);
  let left = n; lines.slice(0, 3).forEach((l, i) => { const s = l.slice(0, Math.max(0, left)); left -= l.length + 1; c.fillText(s, x0 + 50, y0 + 26 + i * sz * 1.2); });
  if (attr) { c.font = `800 32px ${MONO}`; c.fillStyle = '#f2a94e'; c.textBaseline = 'bottom'; c.textAlign = 'right'; c.fillText('— ' + attr, x0 + w - 40, y0 + h - 16); }
  c.restore(); }

// ---------- цифра (вместо T-number ядра, ревью S8: «цифра стоит готовой с первого кадра»): счёт с разгоном от from, итог встаёт ровно на слове ----------
// o = { to, from, at — время слова (с от начала плана), fmt(n) -> строка, pre/post — текст вокруг, sub — подпись (с первого кадра), col — цвет цифры,
//       down — счёт вниз (красный), stamp — текстовая цифра (без счёта): впечатывается на слове }
export function numberCard(x, o) { const { ctx: c, t, d } = x, at = o.at, k = u01(Math.floor(t * 10) / 10, 0, Math.max(.2, at)),   // счёт тикает 10 раз/с (не каждый кадр: без «пилы» яркости)
  e = 1 - Math.pow(1 - k, 3);
  c.save(); const g = c.createRadialGradient(W / 2, H * .42, 60, W / 2, H * .5, W * .7); g.addColorStop(0, '#2c2632'); g.addColorStop(1, '#0c0a10'); c.fillStyle = g; c.fillRect(-FM, -FM, W + 2 * FM, H + 2 * FM);
  const lg = c.createLinearGradient(0, 0, 0, H * .7); lg.addColorStop(0, 'rgba(255,214,150,.16)'); lg.addColorStop(1, 'rgba(255,214,150,0)'); c.fillStyle = lg; c.beginPath(); c.moveTo(W * .38, 0); c.lineTo(W * .62, 0); c.lineTo(W * .8, H * .75); c.lineTo(W * .2, H * .75); c.closePath(); c.fill();
  const zk = 1 + .05 * sine(clamp(t / d)); c.translate(W / 2, H * .44); c.scale(zk, zk);
  let s, pop = 1;
  if (o.stamp) { const q = u01(t, at - .03, .16); s = o.stamp; pop = q <= 0 ? 0 : lerp(1.5, 1, E.outBack(q)); if (q <= 0) { s = o.before || ''; pop = o.before ? 1 : 0; } }
  else { const n = t >= at ? o.to : lerp(o.from ?? 0, o.to, e); s = (o.pre || '') + (o.fmt ? o.fmt(n, t >= at) : Math.round(n).toLocaleString('en-US')) + (o.post || ''); if (t >= at) pop = lerp(1.12, 1, E.outCubic(u01(t, at, .18))); }
  if (pop > 0) { c.save(); c.scale(pop, pop); const size = o.size || 190; c.font = `900 ${size}px ${SERIF}`; c.textAlign = 'center'; c.textBaseline = 'middle'; while (c.measureText(s).width > W * .78 && size > 60) { c.font = `900 ${size * .92}px ${SERIF}`; break; }
    c.lineWidth = 22; c.strokeStyle = '#0b0910'; c.lineJoin = 'round'; c.strokeText(s, 0, 0, W * .8); c.fillStyle = o.col || (o.down ? '#ff6a4a' : '#f4e8cc'); c.fillText(s, 0, 0, W * .8); c.restore(); }
  const u = u01(t, at + .02, .3); if (u > 0) { c.strokeStyle = o.down ? '#ff4a3a' : '#c22a24'; c.lineWidth = 12; c.lineCap = 'round'; c.beginPath(); c.moveTo(-W * .26, 120); c.lineTo(-W * .26 + W * .52 * E.outCubic(u), 120); c.stroke(); }
  if (o.sub) { c.font = `800 52px ${FONT}`; c.textAlign = 'center'; c.fillStyle = '#f2a94e'; c.fillText(o.sub, 0, 210, W * .8); }
  c.restore(); }

// нарисованные столбики (вместо T-chart ядра, ревью S9: «столбики без подписей»): bars = [{ v 0..1, lab — подпись снизу, top — над столбиком, col }]
export function barsCard(c, t, d, bars, o = {}) { c.save(); const g = c.createRadialGradient(W / 2, H * .4, 60, W / 2, H * .5, W * .7); g.addColorStop(0, '#2a2430'); g.addColorStop(1, '#0c0a10'); c.fillStyle = g; c.fillRect(-FM, -FM, W + 2 * FM, H + 2 * FM);
  const zk = 1 + .04 * sine(clamp(t / d)); c.translate(W / 2, H / 2); c.scale(zk, zk); c.translate(-W / 2, -H / 2);
  const base = H * .86, maxH = H * .62, n = bars.length, bw = n > 1 ? 300 : 380, gap = 160, x0 = W / 2 - (n * bw + (n - 1) * gap) / 2;
  c.strokeStyle = '#c8bca0'; c.lineWidth = 5; c.beginPath(); c.moveTo(W * .12, base); c.lineTo(W * .88, base); c.stroke();
  if (o.title) txt(c, o.title, W / 2, H * .1, 46, '#c8bca0', { wt: 800, ls: 4 });
  bars.forEach((b, i) => { const x = x0 + i * (bw + gap), h = maxH * b.v; c.fillStyle = 'rgba(0,0,0,.4)'; c.fillRect(x + 12, base - h + 12, bw, h); const gg = c.createLinearGradient(x, 0, x + bw, 0); gg.addColorStop(0, b.col || '#d8b048'); gg.addColorStop(1, '#8a6a1e');
    c.fillStyle = gg; c.fillRect(x, base - h, bw, h); c.strokeStyle = INK; c.lineWidth = 5; c.strokeRect(x, base - h, bw, h); c.fillStyle = 'rgba(255,255,255,.18)'; c.fillRect(x + 16, base - h + 10, 18, Math.max(0, h - 20));
    if (b.top) txt(c, b.top, x + bw / 2, base - h - 50, b.topSize || 62, b.topCol || '#f4e8cc', { wt: 900, stroke: 10, sc: '#0b0910', max: bw + gap * .9 });
    if (b.lab) txt(c, b.lab, x + bw / 2, base + 50, 46, '#f2a94e', { wt: 800, max: bw + gap * .9 }); });
  c.restore(); }
