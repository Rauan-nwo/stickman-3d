// film/shots/lib59a.js — копия L004 shots/lib.js (общие рисунки L004: штамп, конверт, папка, текст, монеты, трубка) для гл. 5–9 L005 (исполнитель гл. 5–9; другие главы не импортируют).
// нужна правка/новый помощник — запись в film/SHARED_CHANGES.md). Собрано из L003 lib0_2.js + ch03.js + СКВОЗНЫЕ ОБРАЗЫ L004:
//   штамп «NO, THANKS» (один рисунок на весь ролик: noThanks / stampTool / A.press), график акции INTC (intc — та же форма, что T-chart ядра),
//   стикер «INTEL INSIDE» (insideSticker), пузырь-мысль (bubble), крупная цифра в кадре (bigNum), купюры/монеты, конверт/папка.
// Герои: hero('otellini') — кэш рисунков chars_L4 (один объект на имя); кадр локации — scene(x, LOC.L, v, { cast, items, back, over }).
import { clamp, lerp, E } from 'engine';
import { W, H, toS, plate, camView, lerpView, glowSpot, soft, setPerson } from '../staging/kit.js';
import { polyMask, masked } from '../staging/common.js';
import { person, litArm, handDot } from '../chars_L2.js';
import * as CH from '../chars_L5.js';
import * as A from '../act.js';
import { shake, whipU, hash01 } from './common.js';

setPerson(person);   // локации (kit.scene) рисуют героев функцией фильма — без неё герои не рисуются
export { clamp, lerp, E, W, H, toS, plate, camView, lerpView, glowSpot, soft, person, CH, A, shake, whipU, hash01 };

export const INK = '#141014', RED = '#c22a24', BLUE = '#0068b5', NV = '#76b900', CREAM = '#f4ecd8';
export const FONT = "Bahnschrift, 'Arial Black', sans-serif", SERIF = "Georgia, 'Times New Roman', serif", MONO = "'Courier New', monospace";
// всё нарисованное постановкой — без табличек ядра (подписи нижней трети и места ядро рисует само: 'lower:' не глушим)
export const NOPROP = /^(?!lower:)/;
export const skipAll = keys => Object.fromEntries(keys.map(k => [k, NOPROP]));

// ---------- герои: один рисунок на имя (chars_L4: otellini, swan, jobs06, aide, viewer, intelBoard, boardBg(i) …) ----------
const HERO = new Map();
export const hero = (name, ...a) => { const k = name + a.join(','); if (!HERO.has(k)) { const f = CH[name]; if (!f) throw new Error('lib.hero: нет героя ' + name); HERO.set(k, f(...a)); } return HERO.get(k); };
// плейты локаций — заранее (иначе первый кадр локации пустой: картинка не декодирована)
export const preload = (...M) => { if (typeof document !== 'undefined') M.forEach(m => { try { m.L.A(); } catch (e) { /* без DOM */ } }); };
// кадр локации: o.cast — герои (person), o.items, o.back, o.over, o.blur; толчок камеры ядра (cam.sh)
export function scene(x, Lc, v, o = {}) { const { ctx, t, T, cam, solo } = x; ctx.save(); shake(ctx, cam); const r = Lc.draw(ctx, v, t, T, { solo, person, ...o }); ctx.restore(); return r; }
// вип-пан внутри плейта: кадр va -> vb по кривой смаза ядра
export const whipV = (x, va, vb, tw) => lerpView(camView(va, { ...x.cam, dx: 0 }, .2, .4), camView(vb, { ...x.cam, dx: 0 }, .2, .4), clamp(whipU(x.t, tw)));
// дрейф камеры внутри плана (движение в кадре, когда ядро стоит): база + медленный проезд на dx, dy (плейт) и наезд dk за план
export const drift = (V, x, dx = 0, dy = 0, dk = 0, zk = .55) => { const u = E.inOutSine(clamp(x.t / Math.max(.3, x.d))); return camView({ cx: V.cx + dx * u, cy: V.cy + dy * u, k: V.k * (1 + dk * u) }, x.cam, .35, zk); };

// ---------- кисти на столе у сидящего за столом ----------
// Маска стола (разметка локации) закрывает и столешницу: тело за столом прячется правильно, но кисти и предмет в них на столешнице пропадали
// (или — без маски — туловище «вылезало» на стол). armsOver(ctx, r, o) — ПОСЛЕ маски (в over: (c, res) => armsOver(c, res[i], …)) дорисовывает
// предплечья (локоть -> кисть), предмет в кисти и кисти поверх стола тем же рисунком, что person(). o = { L: false | R: false — не рисовать, heldL, heldR }
export function armsOver(ctx, r, o = {}) { if (!r) return; const s = r.s;
  for (const [e, h, a, held, side, on] of [[r.el, r.hl, r.aL, o.heldL, -1, o.L !== false], [r.er, r.hr, r.aR, o.heldR, 1, o.R !== false]]) { if (!on || !e || !h) continue;
    const lit = r.lit && o.lit !== false && !o.ink;   // тёмный костюм (chars_L2 suitDark): предплечье рукавом с контуром, манжета, светлая кисть
    if (lit) litArm(ctx, r.S, [null, e, h], s, { hand: false });
    else { ctx.save(); ctx.strokeStyle = o.ink || INK; ctx.lineCap = 'round'; ctx.lineWidth = 11 * s; ctx.beginPath(); ctx.moveTo(e[0], e[1]); ctx.lineTo(h[0], h[1]); ctx.stroke(); ctx.restore(); }
    if (held) held(ctx, h, s, { a, e, side, s, reach: true });
    if (lit) handDot(ctx, r.S, h, s, true); else { ctx.fillStyle = o.ink || INK; ctx.beginPath(); ctx.arc(h[0], h[1], 12 * s, 0, Math.PI * 2); ctx.fill(); } } }

// ---------- точки фигуры (плейт): ступни P, масштаб fs (рост 860 ед., голова 712) ----------
export const at = (P, dx = 0, dy = 0) => [P[0] + dx, P[1] + dy];
export const off = (P, fs, dx, dy) => [P[0] + dx * fs, P[1] + dy * fs];
export const headP = (P, fs, dx = 0) => [P[0] + dx * fs, P[1] - 712 * fs];
export const chestP = (P, fs, dx = 0) => [P[0] + dx * fs, P[1] - 520 * fs];
export const waistP = (P, fs, dx = 0) => [P[0] + dx * fs, P[1] - 400 * fs];
// сидящий (pin 'seat'): точки от сиденья
export const seatHead = (S, dx = 0) => [S.at[0] + dx * S.fs, S.at[1] - 470 * S.fs];

// ---------- огибающие ----------
export const pop = (t, t0, d = .28) => E.outBack(clamp((t - t0) / d));
export const ez = (t, t0, d = .35) => E.inOutCubic(clamp((t - t0) / d));
export const bounce = u => { const n = 7.5625, d = 2.75; return u < 1 / d ? n * u * u : u < 2 / d ? n * (u -= 1.5 / d) * u + .75 : u < 2.5 / d ? n * (u -= 2.25 / d) * u + .9375 : n * (u -= 2.625 / d) * u + .984375; };
export const drop = (t, t0, y1, h = 300, d = .4) => { const u = clamp((t - t0) / d); return y1 - h * (1 - bounce(u)); };
export const neonK = (t, t0) => (t < t0 ? 0 : t < t0 + .05 ? 1 : t < t0 + .1 ? .2 : t < t0 + .16 ? 1 : t < t0 + .2 ? .45 : 1);
export const wob = (t, f = 1.3, a = 1, ph = 0) => a * Math.sin(t * f * Math.PI * 2 + ph);

// ---------- маски переднего плана, которых нет в разметке ----------
export function fgPlate(ctx, Lc, v, poly, blur = 0) { const a = Lc.A(); if (!a) return; ctx.save(); ctx.beginPath(); poly.forEach((q, i) => { const P = toS(v, q); i ? ctx.lineTo(P[0], P[1]) : ctx.moveTo(P[0], P[1]); }); ctx.closePath(); ctx.clip();
  plate(ctx, blur >= 6 ? a.b6 : blur ? a.b3 : a.plate, v); ctx.restore(); }
const MASKS = new Map();
export function fgItem(Lc, key, polys, y, v, blur = 0) { const a = Lc.A(); if (!a) return null; const k = Lc.meta.name + ':' + key + ':' + blur;
  if (!MASKS.has(k)) MASKS.set(k, masked(blur >= 6 ? a.b6 : blur ? a.b3 : a.plate, polyMask(polys))); return { y, draw: c => plate(c, MASKS.get(k), v) }; }

// ---------- текст и бумага ----------
// txt(c, строка, x, y, кегль, цвет, { wt|w — жирность, font|f, align|al, ls, max, stroke, sc — цвет обводки })
export function txt(c, s, x, y, size, col = INK, o = {}) {
  c.save(); c.font = `${o.wt || o.w || 900} ${Math.round(size)}px ${o.font || o.f || FONT}`; c.textAlign = o.align || o.al || 'center'; c.textBaseline = 'middle'; c.fillStyle = col;
  if (o.ls) c.letterSpacing = `${o.ls}px`;
  if (o.stroke) { c.lineWidth = o.stroke; c.strokeStyle = o.sc || INK; c.lineJoin = 'round'; c.strokeText(s, x, y, o.max || 1e5); }
  c.fillText(s, x, y, o.max || 1e5); c.restore(); }
// табличка (экран): центр x, y, w×h; o = { a, bg, col, band, size, wt }
export function plaque(c, x, y, w, h, s, o = {}) {
  c.save(); c.translate(x, y); c.rotate(o.a || 0); c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(-w / 2 + 5, -h / 2 + 7, w, h);
  c.beginPath(); c.roundRect(-w / 2, -h / 2, w, h, h * .12); c.fillStyle = o.bg || '#efe6d2'; c.fill(); c.lineWidth = Math.max(2, h * .06); c.strokeStyle = INK; c.stroke();
  if (o.band) { c.fillStyle = o.band; c.fillRect(-w / 2 + h * .1, -h / 2 + h * .1, w - h * .2, h * .12); }
  txt(c, s, 0, h * .04, o.size || h * .5, o.col || '#1a1418', { max: w * .88, wt: o.wt || 900 }); c.restore(); }
// лист (экран): верх-лево x, y; draw(c, w, h)
export function paper(c, x, y, w, h, draw, a = 0, col = '#f4efe2') { c.save(); c.translate(x + w / 2, y + h / 2); c.rotate(a); c.translate(-w / 2, -h / 2);
  c.fillStyle = 'rgba(0,0,0,.28)'; c.fillRect(6, 9, w, h); c.fillStyle = col; c.fillRect(0, 0, w, h); c.lineWidth = Math.max(1.5, w * .005); c.strokeStyle = INK; c.strokeRect(0, 0, w, h); if (draw) draw(c, w, h); c.restore(); }
export const lines = (c, w, h, y0, n, gap, col = 'rgba(40,36,50,.35)', x0 = .1) => { c.fillStyle = col; for (let i = 0; i < n; i++) c.fillRect(w * x0, y0 + i * gap, w * ((i * 37) % 3 === 2 ? .5 : .78), Math.max(2, gap * .18)); };
// лист бумаги w×h (своими координатами): заголовок, строки-полоски
export function paperFace(x, w, h, title, o = {}) {
  x.fillStyle = o.bg || '#f4f0e4'; x.fillRect(0, 0, w, h); x.lineWidth = Math.max(1, w * .012); x.strokeStyle = INK; x.strokeRect(0, 0, w, h);
  if (title) txt(x, title, w / 2, h * (o.ty ?? .16), (o.size || w * .11), o.col || INK, { max: w * .88 });
  x.fillStyle = 'rgba(40,40,50,.32)'; const n = o.lines ?? 6; for (let i = 0; i < n; i++) x.fillRect(w * .1, h * (.34 + i * .09), w * (i % 3 === 2 ? .5 : .8), Math.max(1, h * .018)); }
// конверт (экран): центр P, ширина w, надпись label, поворот a, sy — сплющивание (лежит на столе)
export function envelope(c, P, w, label = '', a = 0, sy = 1, o = {}) { const h = w * .6; c.save(); c.translate(P[0], P[1]); c.rotate(a); c.scale(1, sy);
  c.fillStyle = 'rgba(0,0,0,.3)'; c.fillRect(-w / 2 + 6, -h / 2 + 8, w, h); c.fillStyle = o.bg || '#e9dcc0'; c.fillRect(-w / 2, -h / 2, w, h); c.lineWidth = Math.max(2, w * .012); c.strokeStyle = INK; c.strokeRect(-w / 2, -h / 2, w, h);
  c.beginPath(); c.moveTo(-w / 2, -h / 2); c.lineTo(0, h * .08); c.lineTo(w / 2, -h / 2); c.strokeStyle = 'rgba(40,30,30,.55)'; c.stroke();
  if (label) txt(c, label, 0, h * .24, o.size || h * .2, o.col || INK, { max: w * .86 }); c.restore(); }
// папка (экран): центр P, ширина w, цвет col, ярлык label
export function folder(c, P, w, label = '', col = '#c8a050', a = 0, sy = 1, o = {}) { const h = w * .74; c.save(); c.translate(P[0], P[1]); c.rotate(a); c.scale(1, sy);
  c.fillStyle = 'rgba(0,0,0,.3)'; c.fillRect(-w / 2 + 6, -h / 2 + 8, w, h); c.fillStyle = col; c.beginPath(); c.moveTo(-w / 2, -h / 2 - h * .08); c.lineTo(-w * .1, -h / 2 - h * .08); c.lineTo(-w * .04, -h / 2); c.lineTo(w / 2, -h / 2); c.lineTo(w / 2, h / 2); c.lineTo(-w / 2, h / 2); c.closePath(); c.fill();
  c.lineWidth = Math.max(2, w * .012); c.strokeStyle = INK; c.stroke(); if (label) { c.fillStyle = o.tag || '#f4ecd8'; c.fillRect(-w * .36, -h * .14, w * .72, h * .3); c.strokeRect(-w * .36, -h * .14, w * .72, h * .3); txt(c, label, 0, h * .01, o.size || h * .17, o.col || INK, { max: w * .66 }); }
  c.restore(); }

// ---------- СКВОЗНОЙ ШТАМП «NO, THANKS» (один рисунок на весь ролик) ----------
// оттиск-печать: центр P (экран), ширина w, k — удар 0..1 (печать «прилетает» 1.8 -> 1 и встаёт), a — наклон, text — по умолчанию NO, THANKS
// Оттиск рисуется в свой буфер (зерно резины 'destination-out' вырезает только сам оттиск — замечание B: по кадру точки пробивали до чёрного).
const STAMP_BUF = new Map();
function stampBuf(w, text, a, col) { const key = [Math.round(w), text, a.toFixed(3), col].join('|'); if (STAMP_BUF.has(key)) return STAMP_BUF.get(key);
  const h = w * .32, R = Math.ceil(Math.hypot(w, h) / 2 + w * .05), cv = document.createElement('canvas'); cv.width = cv.height = 2 * R; const x = cv.getContext('2d');
  x.translate(R, R); x.rotate(a); x.strokeStyle = col; x.lineWidth = w * .024; x.beginPath(); x.roundRect(-w / 2, -h / 2, w, h, h * .12); x.stroke();
  x.lineWidth = w * .01; x.beginPath(); x.roundRect(-w / 2 + w * .035, -h / 2 + w * .035, w - w * .07, h - w * .07, h * .08); x.stroke();
  txt(x, text, 0, h * .04, h * .52, col, { max: w * .86, ls: Math.round(w * .008) });
  x.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 26; i++) { x.globalAlpha = .25 + .4 * hash01(i * 3.1); x.beginPath(); x.arc((hash01(i) - .5) * w, (hash01(i + 40) - .5) * h, w * (.004 + .01 * hash01(i + 9)), 0, 7); x.fill(); }
  const r = { cv, R }; if (STAMP_BUF.size > 64) STAMP_BUF.delete(STAMP_BUF.keys().next().value); STAMP_BUF.set(key, r); return r; }
// o.pad: true — светлая подложка-рамка под оттиском (читается поверх пёстрого: иконки, мел, ярлыки); o.padCol — цвет подложки.
export function stampMark(ctx, P, w, text, k, a = -.12, col = RED, o = {}) { if (k <= 0 || w < 2) return; const sc = lerp(1.8, 1, E.inCubic(clamp(k))), b = stampBuf(w, text, a, col);
  ctx.save(); ctx.translate(P[0], P[1]); ctx.scale(sc, sc); ctx.globalAlpha *= clamp(k * 3) * .94;
  if (o.pad) { const h = w * .32, m = w * .06; ctx.save(); ctx.rotate(a); ctx.fillStyle = o.padCol || 'rgba(246,240,226,.9)'; ctx.beginPath(); ctx.roundRect(-w / 2 - m, -h / 2 - m, w + 2 * m, h + 2 * m, h * .16); ctx.fill(); ctx.restore(); }
  ctx.drawImage(b.cv, -b.R, -b.R); ctx.restore(); }
export const noThanks = (ctx, P, w, k, a = -.12, o = {}) => stampMark(ctx, P, w, 'NO, THANKS', k, a, RED, o);
// ---------- печать «NO, THANKS» (ревью 1, S3/S4): оттиск = подушка печати ----------
// Подушка печати — pad ед. фигуры (по умолч. STAMP_PAD); оттиск этой печатью шириной pad·s пикс. (s — пикс. на ед. у кисти: person out.s, вставка k).
// Раньше оттиск был в 2–3 раза шире резины. Герой с печатью в кадре: heldR: stampTool({ pad }), после удара noThanks(c, P, stampW(r.s, pad), 1, a).
export const STAMP_PAD = 70, STAMP_TIP = 38;
export const stampW = (s, pad = STAMP_PAD) => pad * s;
// штамп-печать в кисти (ручка вверх, резина вниз к поверхности): для person({ heldR: stampTool() }) — рабочий конец под кистью (A.press tip [0, 38]);
//   o.pad — ширина подушки (ед.), o.a — наклон колодки (= наклон оттиска)
export const stampTool = (o = {}) => { const pw = o.pad ?? STAMP_PAD, hw = pw / 2 + 2;
  return A.held((x) => { x.lineJoin = 'round'; const g = x.createLinearGradient(-12, 0, 12, 0); g.addColorStop(0, '#9a6a3a'); g.addColorStop(1, '#5a3a1e');
    x.beginPath(); x.ellipse(0, -6, 13, 11, 0, 0, Math.PI * 2); x.fillStyle = g; x.fill(); x.lineWidth = 2.2; x.strokeStyle = INK; x.stroke();          // набалдашник в кисти
    x.fillStyle = '#4a3020'; x.fillRect(-4, 2, 8, 14); x.strokeRect(-4, 2, 8, 14);                                                                      // шейка
    x.beginPath(); x.moveTo(-7, 16); x.lineTo(7, 16); x.lineTo(hw * .55, 22); x.lineTo(-hw * .55, 22); x.closePath(); x.fillStyle = '#3a2a1c'; x.fill(); x.stroke();   // основание
    x.beginPath(); x.roundRect(-hw, 22, hw * 2, 11, 2); x.fillStyle = '#2a2a30'; x.fill(); x.stroke();                                              // колодка во всю подушку
    x.fillStyle = '#8a8a94'; x.fillRect(-hw + 3, 24, hw * 2 - 6, 2);
    x.fillStyle = RED; x.fillRect(-pw / 2, 33, pw, 4); x.strokeStyle = 'rgba(0,0,0,.5)'; x.lineWidth = 1; x.strokeRect(-pw / 2, 33, pw, 4); },     // красная резина (= ширина оттиска)
  { abs: o.a ?? 0, id: o.id || 'stamp' }); };
// УДАР ШТАМПА во вставке/крупно (рука героя от края кадра — act.insertArm с рукавом его пиджака, печать stampTool в кисти, A.press):
// o = { C — чья рука (otellini, swan …), at — точка оттиска (ЭКРАН), t0 — касание (слово), k — пикселей экрана на ед. фигуры (2–4),
//       side 1 — рука справа-сверху, -1 — слева-сверху, text ('NO, THANKS'), w — желаемая ширина оттиска (экран), a — наклон оттиска,
//       from — направление, откуда приходит рука (экран; точка задаёт только направление), pad — подложка под оттиском (true), come/hold/away,
//       inFrame — печать с первого кадра над оттиском (слово в начале плана) }
// Ревью 1 (S3/S4): печать соразмерна оттиску (подушка = w / k, в пределах 56–140 ед.; оттиск не уже 80 px), рука приходит ИЗ-ЗА КАДРА и после удара
//   уходит за кадр (до и после удара печати в кадре нет); рука — рукав с манжетой от плеча за краем; плечо едет вместе с кистью
//   (рука не переламывается: локоть всё время на одной стороне, без скачка горизонталь→вертикаль).
export function stampStrike(ctx, t, o) {
  const k = o.k || 2.4, P = o.at, sd = o.side ?? 1, L = 228 * k, ang = o.a ?? -.12;
  const pad = clamp(Math.max(80, o.w || STAMP_PAD * k) / k, 56, 140), w = pad * k;
  let u = o.from ? [o.from[0] - P[0], o.from[1] - P[1]] : [sd * .55, -1]; { const l = Math.hypot(u[0], u[1]) || 1; u = [u[0] / l, u[1] / l]; if (u[1] > -.35) { u = [u[0], -.35]; const l2 = Math.hypot(u[0], u[1]); u = [u[0] / l2, u[1] / l2]; } }
  // за кадр: кисть + печать целиком за краем (запас — половина колодки и рукоять)
  const m = w * .6 + 60 * k, exitAt = (Q) => { let s = 1e9; if (u[0] > 1e-3) s = Math.min(s, (W + m - Q[0]) / u[0]); if (u[0] < -1e-3) s = Math.min(s, (Q[0] + m) / -u[0]); if (u[1] < -1e-3) s = Math.min(s, (Q[1] + m) / -u[1]); return Math.max(0, s); };
  const lift = 70 * k, up = [P[0], P[1] - lift], far = (Q) => { const s = exitAt(Q); return [Q[0] + u[0] * s, Q[1] + u[1] * s]; };
  // подход не раньше начала плана (t — время плана): слово рано — печать влетает быстрее, но с первого кадра её в кадре нет
  // o.inFrame — слово в самом начале плана: печать с первого кадра уже над оттиском (без влёта из-за кадра; просьба C #309)
  const ap = o.inFrame ? Math.max(.06, o.t0) : Math.min((o.come ?? .35) + .12, Math.max(.1, o.t0 - 1 / 30)), dn = Math.min(.12, ap * .4), hold = o.hold ?? .12, away = o.away ?? .3, tip = STAMP_TIP * k;
  const K = q => [q[0], q[1] - tip], F = far(up), t0 = o.t0;
  const h = A.hand(t, [[t0 - ap, K(o.inFrame ? up : F)], [t0 - dn, K(up)], [t0, K(P)], [t0 + hold, K(P)], [t0 + hold + .14, K(up)], [t0 + hold + .14 + away, K(F)]]);
  const pr = { to: h.to, mark: t >= t0, press: t >= t0 && t < t0 + hold ? Math.sin(Math.PI * (t - t0) / hold) : 0 };
  if (pr.mark) stampMark(ctx, P, w, o.text || 'NO, THANKS', 1, ang, o.col || RED, { pad: o.pad });
  if (pr.press > 0) { ctx.save(); ctx.strokeStyle = `rgba(255,255,255,${.5 * pr.press})`; ctx.lineWidth = 3; for (let i = 0; i < 6; i++) { const aa = -Math.PI * (.1 + .16 * i), r0 = w * .45, r1 = w * .65;
    ctx.beginPath(); ctx.moveTo(P[0] + Math.cos(aa) * r0, P[1] + Math.sin(aa) * r0 * .5); ctx.lineTo(P[0] + Math.cos(aa) * r1, P[1] + Math.sin(aa) * r1 * .5); ctx.stroke(); } ctx.restore(); }   // штрихи удара
  const hp = pr.to || K(F);
  // кисть за кадром целиком — руку не рисуем (QA: ушла законно)
  const off = hp[0] < -m * .5 || hp[0] > W + m * .5 || hp[1] < -m * .5;
  if (off) { A.track(ctx, 'stamp', hp, 'gone'); return null; }
  const sh = [hp[0] + u[0] * .93 * L, hp[1] + u[1] * .93 * L];   // плечо по направлению прихода: рука одной формы весь путь
  return A.insertArm(ctx, { C: o.C, sh, hand: hp, k, held: stampTool({ pad, a: ang }), grip: 'fist', side: -sd, lit: o.lit ?? 'auto' });   // FIX_2_core: тёмный костюм — рукав с подсветкой, светлая кисть
}
// телефонная трубка в кисти (у уха): для person({ L|R: { k: 1, to: ухо }, heldL|R: handsetHeld() }). Встроенный person({ handset })
// у СИДЯЩЕГО (pin 'seat') рисует трубку у пояса — не использовать его с сиденьем. ear: точка уха = голова ± 120·fs по x, +20·fs по y.
export const handsetHeld = (o = {}) => A.held((q) => { q.lineJoin = 'round'; q.lineWidth = 2.6; q.strokeStyle = INK; q.fillStyle = o.col || '#1e1c22';
  q.beginPath(); q.moveTo(-8, -58); q.quadraticCurveTo(10, -60, 12, -44); q.lineTo(8, 44); q.quadraticCurveTo(10, 60, -8, 58); q.quadraticCurveTo(-2, 0, -8, -58); q.closePath(); q.fill(); q.stroke();
  q.beginPath(); q.ellipse(-4, -50, 12, 16, 0, 0, Math.PI * 2); q.fill(); q.stroke(); q.beginPath(); q.ellipse(-4, 50, 12, 16, 0, 0, Math.PI * 2); q.fill(); q.stroke(); }, { abs: 0, id: o.id || 'handset' });
// трубка лежит на аппарате / отдельно (экран): центр P, масштаб s, поворот a (горизонтально — a = π/2)
export function handsetAt2(ctx, P, s, a = Math.PI / 2) { ctx.save(); ctx.translate(P[0], P[1]); ctx.rotate(a); ctx.scale(s, s); handsetHeld()(ctx, [0, 0], 1, {}); ctx.restore(); }
// печать отдельно (лежит / в воздухе), экран: центр колодки P, масштаб s
export function stampAt(ctx, P, s, a = 0) { ctx.save(); ctx.translate(P[0], P[1]); ctx.rotate(a); ctx.scale(s, s); ctx.lineWidth = 2.2; ctx.strokeStyle = INK;
  ctx.beginPath(); ctx.ellipse(0, -34, 13, 11, 0, 0, Math.PI * 2); ctx.fillStyle = '#7a5230'; ctx.fill(); ctx.stroke(); ctx.fillStyle = '#4a3020'; ctx.fillRect(-4, -26, 8, 20); ctx.strokeRect(-4, -26, 8, 20);
  ctx.beginPath(); ctx.roundRect(-24, -6, 48, 10, 2); ctx.fillStyle = '#2a2a30'; ctx.fill(); ctx.stroke(); ctx.fillStyle = RED; ctx.fillRect(-22, 4, 44, 4); ctx.restore(); }

// ---------- СКВОЗНОЙ ГРАФИК INTC (та же форма, что шаблон T-chart ядра: animatic/conf.js INTC) ----------
export const INTC = {
  'весь': [[0, .14], [.3, .12], [.48, .2], [.7, .86], [.78, .82], [.84, .3], [1, .24]],
  'рекорд': [[0, .12], [.35, .16], [.62, .48], [.9, .9]],
  'дно': [[0, .22], [.45, .16], [.72, .14], [.86, .34], [1, .3]],
  'ралли': [[0, .14], [.33, .34], [.66, .58], [1, .9]],
  'обвал': [[0, .86], [.42, .88], [.55, .3], [1, .22]],
  'весь 2024–2026': [[0, .56], [.12, .3], [.3, .18], [.45, .22], [.62, .86], [.74, .82], [.82, .28], [.92, .24], [1, .38]],
};
// линия INTC в прямоугольнике x, y, w, h (экран или плоскость): kind — ключ INTC или массив точек, u — доля нарисованного (0..1),
// o = { lw, col, crash — цвет участка после обрыва, grid, bg, label, dot — точка на конце, glow }
export function intc(c, x, y, w, h, kind = 'весь', u = 1, o = {}) {
  const pts = Array.isArray(kind) ? kind : INTC[kind], P = pts.map(p => [x + p[0] * w, y + h - p[1] * h]);
  c.save(); if (o.bg) { c.fillStyle = o.bg; c.fillRect(x, y, w, h); }
  if (o.grid !== false) { c.strokeStyle = o.gridCol || 'rgba(255,255,255,.12)'; c.lineWidth = Math.max(1, w * .003); for (let i = 1; i < 4; i++) { c.beginPath(); c.moveTo(x, y + h * i / 4); c.lineTo(x + w, y + h * i / 4); c.stroke(); } }
  const L = []; let tot = 0; for (let i = 1; i < P.length; i++) { const l = Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); L.push(l); tot += l; }
  let left = clamp(u) * tot, end = P[0]; c.lineJoin = 'round'; c.lineCap = 'round'; c.lineWidth = o.lw || Math.max(3, w * .012);
  if (o.glow) { c.shadowColor = o.glow; c.shadowBlur = c.lineWidth * 2.5; }
  for (let i = 1; i < P.length && left > 0; i++) { const k = Math.min(1, left / L[i - 1]); left -= L[i - 1]; const Q = [lerp(P[i - 1][0], P[i][0], k), lerp(P[i - 1][1], P[i][1], k)];
    const down = pts[i][1] < pts[i - 1][1] - .3; c.strokeStyle = down ? (o.crash || '#ff4a3a') : (o.col || '#5aff7a'); c.beginPath(); c.moveTo(...P[i - 1]); c.lineTo(...Q); c.stroke(); end = Q; }
  if (o.dot !== false && u > 0) { c.shadowBlur = 0; c.fillStyle = '#fff'; c.beginPath(); c.arc(end[0], end[1], c.lineWidth * .9, 0, 7); c.fill(); }
  if (o.label) txt(c, o.label, x + w * .04, y + h * .1, h * .12, o.labelCol || CREAM, { align: 'left', max: w * .6 });
  c.restore(); return end; }

// ---------- СТИКЕР «INTEL INSIDE» (кружок-завиток 90-х) ----------
// центр P (экран), ширина w, k — появление (0..1: шлёп с перелётом), a — наклон; peel 0..1 — отклеивается (угол загибается)
export function insideSticker(c, P, w, k = 1, a = 0, peel = 0) { if (k <= 0) return; const s = lerp(1.6, 1, E.outBack(clamp(k))), h = w * .74;
  c.save(); c.translate(P[0], P[1]); c.rotate(a); c.scale(s, s); c.globalAlpha = clamp(k * 4);
  c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.roundRect(-w / 2 + w * .03, -h / 2 + w * .04, w, h, w * .1); c.fill();
  c.fillStyle = '#f2f4f8'; c.beginPath(); c.roundRect(-w / 2, -h / 2, w, h, w * .1); c.fill(); c.lineWidth = Math.max(1, w * .02); c.strokeStyle = INK; c.stroke();
  c.strokeStyle = BLUE; c.lineWidth = w * .05; c.beginPath(); c.ellipse(0, 0, w * .38, h * .34, -.25, .35, Math.PI * 2 - .2); c.stroke();   // завиток
  txt(c, 'intel', -w * .02, -h * .1, h * .3, BLUE, { wt: 800, font: 'Arial', max: w * .6 }); txt(c, 'inside', w * .06, h * .17, h * .18, BLUE, { wt: 700, font: 'Arial', max: w * .5 });
  if (peel > 0) { const q = w * .45 * clamp(peel); c.fillStyle = '#c8ccd4'; c.beginPath(); c.moveTo(w / 2 - q, h / 2); c.lineTo(w / 2, h / 2 - q); c.lineTo(w / 2 - q * .8, h / 2 - q * .8); c.closePath(); c.fill(); c.lineWidth = Math.max(1, w * .015); c.strokeStyle = INK; c.stroke(); }
  c.restore(); }

// ---------- пузырь-мысль / реплика над головой ----------
// P — куда хвост (над головой героя, экран), C — центр пузыря, w×h, text, k — появление
export function bubble(c, P, Cc, w, h, text, k = 1, o = {}) { if (k <= 0) return; const s = E.outBack(clamp(k)); c.save();
  c.fillStyle = o.bg || '#f6f1e4'; c.strokeStyle = INK; c.lineWidth = Math.max(2, w * .014);
  if (o.think !== false) for (let i = 0; i < 3; i++) { const u = (i + 1) / 4, r = w * (.018 + .014 * i) * s; c.beginPath(); c.arc(lerp(P[0], Cc[0], u), lerp(P[1], Cc[1] + h * .3, u), r, 0, 7); c.fill(); c.stroke(); }
  c.translate(Cc[0], Cc[1]); c.scale(s, s); c.beginPath(); const n = 9; for (let i = 0; i <= n; i++) { const a = i / n * Math.PI * 2, a2 = (i + .5) / n * Math.PI * 2;
    const p = [Math.cos(a) * w / 2, Math.sin(a) * h / 2], q = [Math.cos(a2) * w * .6, Math.sin(a2) * h * .62]; i ? c.quadraticCurveTo(q[0] - Math.cos(a2) * w * .02, q[1], p[0], p[1]) : c.moveTo(p[0], p[1]); }
  c.closePath(); c.fill(); c.stroke(); txt(c, text, 0, 0, o.size || h * .3, o.col || INK, { max: w * .78 }); c.restore(); }

// ---------- крупная цифра/надпись в кадре (впечатывается: 1.4 -> 1), с тёмной обводкой ----------
export function bigNum(c, s, x, y, size, k, col = CREAM, o = {}) { if (k <= 0) return; const sc = lerp(o.from || 1.4, 1, E.outBack(clamp(k))); c.save(); c.translate(x, y); c.rotate(o.a || 0); c.scale(sc, sc); c.globalAlpha = clamp(k * 3);
  txt(c, s, 0, 0, size, col, { stroke: size * .14, sc: o.sc || '#0b0910', max: o.max, ls: o.ls }); c.restore(); }

// ---------- деньги ----------
export function coinAt(ctx, P, r, rot = 0, sym = '$') { ctx.save(); ctx.translate(P[0], P[1]); ctx.scale(Math.abs(Math.cos(rot)) * .85 + .15, 1); ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fillStyle = '#e8c04a'; ctx.fill(); ctx.lineWidth = Math.max(1, r * .14); ctx.strokeStyle = '#7a5a14'; ctx.stroke(); txt(ctx, sym, 0, r * .08, r * 1.1, '#b08a24'); ctx.restore(); }
export function billAt(ctx, P, w, a = 0, label = '$') { const h = w * .45; ctx.save(); ctx.translate(P[0], P[1]); ctx.rotate(a); ctx.fillStyle = '#9cc48a'; ctx.fillRect(-w / 2, -h / 2, w, h); ctx.lineWidth = Math.max(1, w * .03); ctx.strokeStyle = '#2e5a2a'; ctx.strokeRect(-w / 2, -h / 2, w, h);
  ctx.beginPath(); ctx.ellipse(0, 0, h * .32, h * .32, 0, 0, Math.PI * 2); ctx.stroke(); txt(ctx, label, 0, 1, h * .4, '#2e5a2a'); ctx.restore(); }
// затемнение «ночь» (плавно, без мигания кадра)
export function night(ctx, k, rgb = '6,10,28') { if (k <= 0) return; ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = `rgba(${rgb},${(.72 * k).toFixed(3)})`; ctx.fillRect(0, 0, W, H); ctx.restore(); }
// экран телефона/ноутбука: тёмный фон + свечение
export function screenBg(c, w, h, col = '#0c1420') { c.fillStyle = col; c.fillRect(0, 0, w, h); }
// след движения (смаз) за летящей вещью: от P0 к P1, ширина w
export function streak(c, P0, P1, w, col = 'rgba(255,255,255,.35)') { c.save(); c.strokeStyle = col; c.lineCap = 'round'; c.lineWidth = w; c.beginPath(); c.moveTo(...P0); c.lineTo(...P1); c.stroke(); c.restore(); }
