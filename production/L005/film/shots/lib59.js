// film/shots/lib59.js — помощники постановки гл. 5–9 L005 (исполнитель гл. 5–9; другие главы не импортируют).
// Основа — L004 (lib.js / lib46.js / lib46b.js скопированы как lib59a / lib59b / lib59c). Здесь — то, что нужно L005:
//   камера плана: плоский кадр плейта с камерой ядра (vf) или настоящая 2,5D-камера по слоям (c25: наезд → стоп → рывок на слове);
//   кадр: shot(x, M, cam, o) — один вызов для обоих режимов; в items/back/over приходит g — геометрия кадра (g.S(P) точка плейта -> экран,
//         g.k(P) пикселей экрана на пиксель плейта у точки P), поэтому реквизит пишется один раз;
//   вставка шаблона ядра (API.tpl: график серебра, календарь, документ) в сцену — tpl();
//   реквизит L005: монитор на кронштейне, весы, газета NYT в руках, телетайп, слитки, расписки, трещина, ящик, табличка-кнопка …
import { clamp, lerp, E } from 'engine';
import { W, H, toS, camView, cover, lerpView, glowSpot, contact, onQuad } from '../staging/kit.js';
import { LOC } from '../staging/index.js';
import { person } from '../chars_L2.js';
import * as A from '../act.js';
import { hero, txt, INK, RED, FONT, MONO, SERIF, stampMark, stampStrike, handsetHeld, skipAll, NOPROP, bounce, stampTool, STAMP_TIP, stampW, armsOver } from './lib59a.js';
import { W_, EV, shake, hash01 } from './common.js';
import { drawItem } from '../../animatic/items.js';
import { speaking } from '../words.js';

export { bounce, stampTool, STAMP_TIP, stampW };
export { clamp, lerp, E, W, H, toS, A, hero, txt, INK, RED, FONT, MONO, SERIF, stampMark, stampStrike, handsetHeld, skipAll, NOPROP, W_, EV, hash01, glowSpot, contact, drawItem, person, LOC, speaking };
export const CREAM = '#f4ecd8', AMBER = '#ffc860', SILVER = '#d8dde6';
export const KF = 1.6;
const AUTO_PAN = { 5: 46, 7: 46, 8: 46, 9: 40 };   // пикс. экрана за план                                         // D2: масштаб плейта с камерой не больше 1.6
const VSET = new Set();
export const loc = id => { const M = LOC[id]; if (!M) throw new Error('lib59: нет локации ' + id); if (typeof document !== 'undefined' && !VSET.has(id)) { VSET.add(id); try { M.L.A(); M.L.A(true); } catch (e) { /* без DOM */ } } return M; };
const viewOf = (M, b) => (typeof b === 'string' ? M.L.views[b] : Array.isArray(b) ? { cx: b[0], cy: b[1], k: b[2] } : b);
export const sine = u => .5 - .5 * Math.cos(Math.PI * clamp(u));
export const u01 = (t, t0, d) => clamp((t - t0) / d);
export const ez = (t, t0, d = .35) => E.inOutCubic(clamp((t - t0) / d));
export const pop = (t, t0, d = .28) => E.outBack(clamp((t - t0) / d));
export const tw = (x, word, fb) => W_(x, word, fb);           // время слова в плане

// ---------- камера: плоский кадр (камера ядра: наезд, рывок на слове, дрейф) ----------
// base — имя кадра локации | [cx, cy, k] | {cx, cy, k}; o.to — второй кадр (проезд base -> to за план, o.tu — доля плана); o.drift, o.zk — доли ядра
export function vf(x, M, base, o = {}) {
  let b = viewOf(M, base);
  if (o.to) b = lerpView(b, viewOf(M, o.to), sine(x.t / Math.max(.3, x.d * (o.tu ?? .9))));
  // проезд внутри плана поверх наезда ядра (пх плейта): o.pan = [dx, dy]; без него на пиках и нарастании (гл. 5, 7, 8, 9) — сам, 46 пикс. экрана,
  //   направление чередуется по номеру плана (энергия камеры гл. 5a была ниже цели: камера стояла в потолке масштаба)
  const ap = o.pan !== undefined ? o.pan : o.to ? null : AUTO_PAN[x.s.ch] ? [(x.s.n % 2 ? 1 : -1) * AUTO_PAN[x.s.ch] / Math.max(1, b.k), 0] : null;
  if (ap) { const u = sine(x.t / Math.max(.3, x.d)); b = { ...b, cx: b.cx + ap[0] * (u - .5), cy: b.cy + (ap[1] || 0) * (u - .5) }; }
  const kmax = o.kmax ?? 1.38; b = { ...b, k: Math.min(b.k, kmax) };
  const peak = x.cam.peak, cz = o.to ? { z: x.cam.snapZ ?? 1, dx: 0, dy: 0 } : { z: x.cam.z, dx: x.cam.dx, dy: x.cam.dy };
  // энергия камеры: наезд/рывок ядра не упирается в предел 1.6 (раньше k вставал в потолок и камера стояла) — доля наезда zk
  //   подбирается так, чтобы к концу плана масштаб дошёл ровно до предела: весь ход ядра (ползок, рывок) виден до последнего кадра
  const kb = Math.max(viewOf(M, base).k, o.to ? viewOf(M, o.to).k : 0, 1e-3), zm = zMaxOf(x, !!o.to), zk0 = o.zk ?? (peak ? .9 : .6);
  const zk = zm > 1.001 ? Math.min(zk0, Math.max(0, (KF / 1.012 / Math.min(kb, kmax) - 1) / (zm - 1))) : zk0;
  const v = camView(b, cz, o.drift ?? (peak ? .9 : .6), zk);
  return cover({ ...v, k: Math.min(v.k, KF) * 1.012 });
}
// наибольший зум камеры ядра за план (по 16 точкам): для подбора доли наезда в vf
const ZM = new Map();
function zMaxOf(x, travel) { const key = x.s.n + (travel ? 't' : ''); if (ZM.has(key)) return ZM.get(key); let z = 1;
  if (x.camAt) for (let i = 0; i <= 16; i++) { const c = x.camAt(x.d * i / 16); z = Math.max(z, travel ? (c.snapZ ?? 1) : c.z); }
  ZM.set(key, z); return z; }
// ---------- камера: 2,5D (staging/rig25.js) — наезд → стоп → рывок на слове ----------
// move — движение плейта (pushIn, travelR, craneDown, orbitL …); o.at — время рывка (по умолчанию s.snap); o.pre — доля хода до рывка;
// o.sd — длительность рывка (с); o.calm — плавно весь план (передышка); o.amt — доля безопасного хода; o.from/o.to — участок хода (0..1)
export function c25(x, M, move, o = {}) {
  const t = x.t, d = x.d, ts = o.at !== undefined ? o.at : x.s.snap, a = o.from ?? 0, b = o.to ?? 1;
  let u;
  if (o.calm || ts == null || ts > d - .15) u = sine(t / d);
  else { const p = o.pre ?? .35; u = t < ts ? p * sine(t / Math.max(.2, ts)) * (o.preLin ? 1 : 1) : p + (1 - p) * (1 - Math.pow(1 - clamp((t - ts) / (o.sd ?? .42)), 4)); }
  return M.L.move(move, lerp(a, b, u), { ease: 'linear', amt: o.amt ?? 1 });
}
// ---------- кадр ----------
// cam — вид {cx, cy, k} (плоско) или камера c25; o = { cast, items: [{ y, draw(c, res, g) }], back(c, g), over(c, res, g), night, blur, flat, hide }
// g.S(P, z?) -> экран, g.k(P, z?) -> пикс. экрана на пикс. плейта, g.v(P, z?) -> вид у точки (для onQuad/plane в перспективе)
export function shot(x, M, cam, o = {}) {
  const { ctx, t, T, solo } = x, rig = !!(cam && cam.rig);
  const G = Vf => ({ S: (P, z) => toS(Vf ? Vf(P, z) : cam, P), k: (P, z) => (Vf ? Vf(P || [960, 700], z).k : cam.k), v: (P, z) => (Vf ? Vf(P || [960, 700], z) : cam), rig, cam });
  const wrap = it => it && { ...it, draw: rig ? (c, res, Vf) => it.draw(c, res, G(Vf)) : (c, res) => it.draw(c, res, G(null)) };
  ctx.save(); shake(ctx, x.cam); ctx.fillStyle = '#05060a'; ctx.fillRect(-60, -60, W + 120, H + 120);
  // кадр: сидящие за столом — ЗА столом (замечание Рауана к гл. 0–4: «сидит на столе»): столешница закрывает низ туловища, кисти и предплечья на столешнице —
  //   поверх (armsOver). Плоско — столешницу (quad top) перерисовываем плейтом по ширине героя сразу после него; 2,5D — герой на 0,2 м глубже столешницы.
  //   o.overTable === false — выключить (свой стол кодом)
  const TOP = (() => { try { return M.L.quad('top'); } catch (e) { return null; } })();
  if (TOP && o.overTable === true && o.cast) {   // 26.11: посадку «за столом» теперь делает staging/kit.js (2 прохода: корпус → стол → руки) — своё перекрытие только по явному overTable: true
    o = { ...o, cast: o.cast.map(c => c && c.pin === 'seat' ? (rig ? { ...c, z: c.z ?? ((M.L.rig.meta.seats?.[c.seat] ?? 0) + .2 || undefined) } : c) : c) };
    const idx = o.cast.map((c, i) => (c && c.pin === 'seat' ? i : -1)).filter(i => i >= 0);
    if (idx.length && !rig) o = { ...o, items: [...(o.items || []), ...idx.map(i => ({ y: o.cast[i].at[1] + 300 * o.cast[i].fs + .5, draw: (c, res, g) => tableOver(c, M, cam, TOP, res[i], o.cast[i], !!o.night, o.blur) }))] };
    if (idx.length && rig) { const ov = o.over; o = { ...o, over: (c, res, g) => { idx.forEach(i => armsBack(c, res[i], o.cast[i])); if (ov) ov(c, res, g); } }; }
  }
  // никто не срезан краем кадра (замечание Рауана): плоский кадр сдвигается по x, чтобы все герои плана были целиком (поле 24 пикс.), в пределах плейта
  if (!rig && o.keepIn !== false && o.cast && o.cast.length) {
    const ext = o.cast.filter(Boolean).map(c => { const X = toS(cam, c.at)[0], hw = (c.pin === 'seat' ? 230 : 190) * (c.fs || M.L.fsAt(c.at[1])) * cam.k; return [X - hw, X + hw]; }).filter(e => e[1] > 0 && e[0] < W);   // целиком за кадром (вход/выход) — не тянет камеру
    if (ext.length) { const lo = Math.min(...ext.map(e => e[0])), hi = Math.max(...ext.map(e => e[1])), m = 24;
    let dx = 0; if (hi - lo < W - 2 * m) { if (lo < m) dx = lo - m; else if (hi > W - m) dx = hi - (W - m); }
    if (dx) cam = cover({ ...cam, cx: cam.cx + dx / cam.k }); }
  }
  const flat = o.flat ?? (M === LOC['L15-comex-floor'] || M === LOC['L07-vault']);   // слои параллакса зала и хранилища вне центра дают шов (полоса у левого края зала, двойной контур ворот) — по умолчанию одним плейтом
  const r = M.L.draw(ctx, cam, t, T, { solo, night: !!o.night, blur: o.blur || 0, flat, hide: o.hide, cast: o.cast || [],
    items: (o.items || []).map(wrap),
    back: o.back ? (rig ? (c, Vf) => o.back(c, G(Vf)) : c => o.back(c, G(null))) : null,
    over: o.over ? (rig ? (c, res, Vf) => o.over(c, res, G(Vf)) : (c, res) => o.over(c, res, G(null))) : null });
  ctx.restore();
  return r;
}

// столешница поверх сидящего (плоский кадр): плейт в полигоне столешницы, только по ширине героя; затем предплечья и кисти, что лежат на столе
function tableOver(ctx, M, v, Q, r, c, night, blur) {
  if (!r || !r.head) return; const a = M.L.A(night); if (!a) return; const s = r.s, xs = [r.head[0], r.hl && r.hl[0], r.hr && r.hr[0]].filter(q => q != null);
  const x0 = Math.min(...xs) - 200 * s, x1 = Math.max(...xs) + 200 * s, P = Q.map(q => toS(v, q));
  ctx.save(); ctx.beginPath(); ctx.rect(x0, -100, x1 - x0, H + 200); ctx.clip(); ctx.beginPath(); P.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); ctx.clip();
  const im = blur >= 6 ? a.b6 : blur ? a.b3 : a.plate; ctx.drawImage(im, W / 2 - v.cx * v.k, H / 2 - v.cy * v.k, W * v.k, H * v.k); ctx.restore();
  armsBack(ctx, r, c, Math.min(P[0][1], P[1][1]));
}
// предплечья и кисти поверх стола (те, что ниже кромки y0 — лежат на столе); предмет в кисти — тот же
function armsBack(ctx, r, c, y0 = -1e9) {
  if (!r) return; const L = !!r.hl && r.hl[1] > y0 - 4 && c.handset !== 'L' && !c.noArmsOver, R = !!r.hr && r.hr[1] > y0 - 4 && c.handset !== 'R' && !c.noArmsOver;
  if (L || R) armsOver(ctx, r, { L, R, heldL: c.heldL, heldR: c.heldR });
}
// ---------- герои ----------
const SPK = { bunker: 'BUNKER', herbert: 'HERBERT', grandma80: 'GRANDMA', grandson80: 'GRANDSON', trader80: 'TRADER', aide80: 'AIDE', referee: 'REFEREE', moneyman: 'MONEYMAN', clerk80: 'CLERK', broker80: 'BROKER', banker: 'BANKER' };
// стоящий в точке плейта: st(M, 'bunker', 'frontL', { dx, dy, face, facing, view, i, ... })
export function st(M, who, spot, o = {}) {
  const { dx = 0, dy = 0, face = 'calm', i, ...rest } = o, pos = Array.isArray(spot) ? { at: spot, fs: M.L.fsAt(spot[1]) } : M.L.stand(spot, dx, dy);
  return { C: i == null ? hero(who) : hero(who, i), ...pos, view: 'threeQuarter', facing: 1, keys: [[0, face]], sp: SPK[who] ?? '', seed: (hash01(who.length * 7 + (i || 0)) * 97) | 0, ...rest };
}
// сидящий за столом (кисти на столешнице — точки разметки hands): sit(M, 'brimmer', 'head', { face, ... })
export function sit(M, who, seat, o = {}) {
  const { face = 'calm', i, hands = true, ...rest } = o; let h = {}; if (hands) try { h = M.L.hands(seat); } catch (e) { h = {}; }
  return { C: i == null ? hero(who) : hero(who, i), ...M.L.seat(seat), ...h, view: 'front', facing: 1, pose: { legs: [] }, keys: [[0, face]], sp: SPK[who] ?? '', seed: (hash01(who.length * 5 + (i || 0)) * 89) | 0, ...rest };
}
// точки фигуры от ступней P (fs — масштаб): голова, грудь, пояс, ухо
export const headP = (P, fs, dx = 0) => [P[0] + dx * fs, P[1] - 712 * fs];
export const chestP = (P, fs, dx = 0, dy = 0) => [P[0] + dx * fs, P[1] - 520 * fs + dy * fs];
export const waistP = (P, fs, dx = 0, dy = 0) => [P[0] + dx * fs, P[1] - 400 * fs + dy * fs];
// сидящий: точки от сиденья (pin seat): голова ~ -470·fs, грудь ~ -290·fs
export const sHead = (S, dx = 0, dy = 0) => [S.at[0] + dx * S.fs, S.at[1] - 470 * S.fs + dy * S.fs];
export const sChest = (S, dx = 0, dy = 0) => [S.at[0] + dx * S.fs, S.at[1] - 290 * S.fs + dy * S.fs];
// кивок: смещение головы вниз-вверх 2 раза за .8 с после t0 -> { look, pose }
export const nod = (t, t0, f = 1, amp = 12) => { const u = t - t0, q = u > 0 && u < .8 ? Math.sin(u / .8 * Math.PI * 2) * Math.sin(u / .8 * Math.PI) : 0; return { look: [f * .2, .55 * Math.max(0, q)], dy: amp * Math.max(0, q) }; };
// дыхание (фоновый цикл): масштаб позы 1 → 1.01, 3 с
export const breath = (t, ph = 0) => .5 + .5 * Math.sin(t * 2.1 + ph);

// ---------- вставка шаблона ядра (API.tpl) в сцену ----------
const CROP = { 'T-year': [640, 170, 640, 720], 'T-doc': [636, 140, 648, 842], 'T-chart': [0, 0, 1920, 1080], 'T-number': [120, 170, 1680, 740], 'T-scale': [240, 80, 1440, 920], 'T-split': [0, 0, 1920, 1080] };
const OFF = {};
const offOf = k => { if (!OFF[k]) { const c = document.createElement('canvas'); c.width = W; c.height = H; OFF[k] = c; } return OFF[k]; };
// шаблон kind этого плана, отрисованный на свой холст (кэш по кадру): -> [холст, crop]
export function tplCanvas(x, kind, id = 'a') {
  const c = offOf(kind + id), q = c.getContext('2d'); q.setTransform(1, 0, 0, 1, 0, 0); q.globalAlpha = 1; q.clearRect(0, 0, W, H);
  x.API.tpl(q, kind, x.s, x.t); return [c, CROP[kind] || CROP['T-chart']];
}
// на четырёхугольник экрана Q (по часовой с левого верхнего): шаблон в перспективе (A.quad)
export function tplQuad(ctx, x, kind, Q, o = {}) {
  const [c, cr] = tplCanvas(x, kind, o.id), cw = o.crop || cr;
  A.quad(ctx, null, Q, cw[2], cw[3], q => q.drawImage(c, cw[0], cw[1], cw[2], cw[3], 0, 0, cw[2], cw[3]), { alpha: o.alpha, glow: o.glow, glowA: o.glowA });
}
// прямоугольник экрана (центр P, ширина w): шаблон плоско
export function tplRect(ctx, x, kind, P, w, o = {}) {
  const [c, cr] = tplCanvas(x, kind, o.id), cw = o.crop || cr, h = w * cw[3] / cw[2];
  ctx.save(); if (o.alpha != null) ctx.globalAlpha = o.alpha; ctx.drawImage(c, cw[0], cw[1], cw[2], cw[3], P[0] - w / 2, P[1] - h / 2, w, h); ctx.restore(); return [P[0] - w / 2, P[1] - h / 2, w, h];
}

// ---------- монитор-котировки 70-х (ЭЛТ в корпусе) на кронштейне с потолка / на стене: P — центр экрана (экран), w — ширина экрана ----------
// draw(ctx, x0, y0, w, h) — содержимое экрана (обычно tplRect шаблона T-chart); mount: 'ceil' (штанга вверх за кадр) | 'wall' | 'desk'
export function crt(ctx, P, w, draw, o = {}) {
  const h = w * .5625, b = w * .07, x0 = P[0] - w / 2, y0 = P[1] - h / 2;
  ctx.save(); ctx.lineJoin = 'round';
  if (o.mount === 'ceil') { ctx.fillStyle = '#1a1c22'; ctx.strokeStyle = INK; ctx.lineWidth = Math.max(2, w * .006); for (const sx of [-.28, .28]) { ctx.fillRect(P[0] + sx * w - w * .012, -200, w * .024, y0 - b + 200); ctx.strokeRect(P[0] + sx * w - w * .012, -200, w * .024, y0 - b + 200); } }
  if (o.mount !== 'ceil') { ctx.fillStyle = 'rgba(0,0,0,.4)'; ctx.beginPath(); ctx.roundRect(x0 - b + w * .025, y0 - b + w * .03, w + 2 * b, h + 2 * b, b * .5); ctx.fill(); }   // тень на стене/столе (у висящего — нет)
  ctx.beginPath(); ctx.roundRect(x0 - b, y0 - b, w + 2 * b, h + 2 * b, b * .5); const g = ctx.createLinearGradient(0, y0 - b, 0, y0 + h + b); g.addColorStop(0, o.case || '#3a3c44'); g.addColorStop(1, o.case2 || '#202228');
  ctx.fillStyle = g; ctx.fill(); ctx.lineWidth = Math.max(2.5, w * .008); ctx.strokeStyle = INK; ctx.stroke();
  ctx.save(); ctx.beginPath(); ctx.roundRect(x0, y0, w, h, w * .03); ctx.clip(); ctx.fillStyle = '#05080a'; ctx.fillRect(x0, y0, w, h); if (draw) draw(ctx, x0, y0, w, h);
  ctx.fillStyle = 'rgba(0,0,0,.14)'; for (let y = y0; y < y0 + h; y += Math.max(3, w * .007)) ctx.fillRect(x0, y, w, Math.max(1, w * .0025));   // строки развёртки (статичные)
  const gl = ctx.createRadialGradient(P[0] - w * .2, P[1] - h * .3, 0, P[0], P[1], w * .7); gl.addColorStop(0, 'rgba(255,255,255,.10)'); gl.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = gl; ctx.fillRect(x0, y0, w, h);
  ctx.restore(); ctx.beginPath(); ctx.roundRect(x0, y0, w, h, w * .03); ctx.lineWidth = Math.max(2, w * .006); ctx.strokeStyle = INK; ctx.stroke();
  ctx.fillStyle = '#c8a040'; ctx.beginPath(); ctx.arc(x0 + w + b * .5, y0 + h + b * .5, b * .16, 0, 7); ctx.fill();
  ctx.restore(); return [x0, y0, w, h];
}
// табло/экран с графиком серебра (шаблон ядра T-chart этого плана), обрезка по центру графика
export const chartScreen = (x, o = {}) => (c, x0, y0, w, h) => { const [cv] = tplCanvas(x, 'T-chart', o.id || 'ch'), cr = o.crop || [150, 90, 1640, 922]; c.drawImage(cv, cr[0], cr[1], cr[2], cr[3], x0, y0, w, h); };

// ---------- ярлык-табличка на гвозде/шнурке (надпись события), появляется рукой или падает на гвоздь ----------
// tag2(ctx, P — точка крепления, w — ширина, text, k 0..1 — ход (качание после), o = { col, bg, size })
export function hangSign(ctx, P, w, text, k, o = {}) {
  if (k <= 0) return; const h = w * (o.h ?? .3), sw = (1 - clamp(k)) * .5 + (k >= 1 ? 0 : 0), a = Math.sin((o.t ?? 0) * 3) * .02 * (o.sway ?? 0);
  ctx.save(); ctx.translate(P[0], P[1]); ctx.rotate(sw * (o.dir ?? 1) + a);
  ctx.strokeStyle = '#2a2018'; ctx.lineWidth = Math.max(2, w * .012); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-w * .32, h * .5); ctx.moveTo(0, 0); ctx.lineTo(w * .32, h * .5); ctx.stroke();
  ctx.fillStyle = '#8a6a4a'; ctx.beginPath(); ctx.arc(0, 0, w * .025, 0, 7); ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(-w / 2 + w * .02, h * .5 + w * .03, w, h);
  ctx.beginPath(); ctx.roundRect(-w / 2, h * .5, w, h, h * .1); ctx.fillStyle = o.bg || '#f2e8d0'; ctx.fill(); ctx.lineWidth = Math.max(2, w * .014); ctx.strokeStyle = INK; ctx.stroke();
  txt(ctx, text, 0, h, o.size || h * .5, o.col || '#1a1418', { max: w * .88 }); ctx.restore();
}
// янтарная надпись на табло (как буквы матрицы), мигнёт 2 раза на появлении (не пила: 3 смены)
export function amberText(ctx, text, P, size, u, o = {}) {
  if (u < 0) return; const on = u < .24 ? (Math.floor(u * 12.5) % 2 ? .4 : 1) : 1, red = o.red;
  ctx.save(); ctx.globalAlpha = on; ctx.font = `900 ${Math.round(size)}px 'Courier New', monospace`; ctx.textAlign = o.align || 'center'; ctx.textBaseline = 'middle';
  ctx.shadowColor = red ? '#ff4a3a' : '#ffb84a'; ctx.shadowBlur = size * .4; ctx.fillStyle = red ? '#ff6a4a' : AMBER; ctx.fillText(text, P[0], P[1], o.max || 1e5); ctx.restore();
}

// ---------- весы (латунные, на столе): P — точка опоры (основание, экран), s — масштаб (1 = ширина коромысла 420 px), tilt — наклон (+ — правая чаша ниже) ----------
// L, R — грузы чаш: (ctx, pan) => рисует груз над точкой pan (экран, центр дна чаши); labL/labR — ярлыки под чашами { text, k }
export function scales(ctx, P, s, tilt, o = {}) {
  const beam = 210 * s, post = 300 * s, top = [P[0], P[1] - post], a = clamp(tilt, -.32, .32);
  const end = sd => [top[0] + sd * beam * Math.cos(a), top[1] + sd * beam * Math.sin(a)], chain = 150 * s;
  ctx.save(); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  const brass = (x0, y0, x1, y1) => { const g = ctx.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, '#f0d080'); g.addColorStop(.5, '#c89a38'); g.addColorStop(1, '#7a5a1c'); return g; };
  contact(ctx, P[0], P[1] + 4 * s, 150 * s, 26 * s, .5);
  ctx.fillStyle = brass(P[0] - 90 * s, 0, P[0] + 90 * s, 0); ctx.strokeStyle = INK; ctx.lineWidth = Math.max(2, 5 * s);
  ctx.beginPath(); ctx.ellipse(P[0], P[1], 110 * s, 22 * s, 0, 0, 7); ctx.fill(); ctx.stroke();                          // основание
  ctx.fillRect(P[0] - 9 * s, top[1], 18 * s, post); ctx.strokeRect(P[0] - 9 * s, top[1], 18 * s, post);              // стойка
  for (const sd of [-1, 1]) {                                                                                         // цепочки и чаши
    const E0 = end(sd), pan = [E0[0], E0[1] + chain];
    ctx.strokeStyle = '#3a2a14'; ctx.lineWidth = Math.max(1.5, 3 * s); ctx.beginPath(); ctx.moveTo(E0[0], E0[1]); ctx.lineTo(pan[0] - 80 * s, pan[1] - 6 * s); ctx.moveTo(E0[0], E0[1]); ctx.lineTo(pan[0] + 80 * s, pan[1] - 6 * s); ctx.stroke();
    const ld = sd < 0 ? o.L : o.R; if (ld) ld(ctx, [pan[0], pan[1] - 8 * s]);
    ctx.fillStyle = brass(pan[0] - 95 * s, 0, pan[0] + 95 * s, 0); ctx.strokeStyle = INK; ctx.lineWidth = Math.max(2, 5 * s);
    ctx.beginPath(); ctx.moveTo(pan[0] - 95 * s, pan[1] - 8 * s); ctx.quadraticCurveTo(pan[0], pan[1] + 44 * s, pan[0] + 95 * s, pan[1] - 8 * s); ctx.closePath(); ctx.fill(); ctx.stroke();
    const lab = sd < 0 ? o.labL : o.labR; if (lab && lab.k > 0) { const k = E.outBack(clamp(lab.k)); ctx.save(); ctx.translate(pan[0], pan[1] + 62 * s); ctx.scale(k, k);
      ctx.font = `900 ${Math.round((lab.size || 34) * s)}px ${FONT}`; const tw0 = ctx.measureText(lab.text).width + 30 * s; ctx.fillStyle = lab.bg || '#f2e8d0'; ctx.beginPath(); ctx.roundRect(-tw0 / 2, -24 * s, tw0, 48 * s, 6 * s); ctx.fill();
      ctx.lineWidth = Math.max(2, 3 * s); ctx.strokeStyle = INK; ctx.stroke(); ctx.fillStyle = lab.col || INK; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(lab.text, 0, 2 * s); ctx.restore(); }
  }
  ctx.strokeStyle = INK; ctx.lineWidth = Math.max(2, 5 * s); ctx.fillStyle = brass(0, top[1] - 8 * s, 0, top[1] + 8 * s);
  const e0 = end(-1), e1 = end(1); ctx.beginPath(); ctx.moveTo(e0[0], e0[1] - 7 * s); ctx.lineTo(e1[0], e1[1] - 7 * s); ctx.lineTo(e1[0], e1[1] + 7 * s); ctx.lineTo(e0[0], e0[1] + 7 * s); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.arc(top[0], top[1], 14 * s, 0, 7); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(top[0], top[1] - 12 * s); ctx.lineTo(top[0] - 7 * s, top[1] - 60 * s); ctx.lineTo(top[0] + 7 * s, top[1] - 60 * s); ctx.closePath(); ctx.fill(); ctx.stroke();   // стрелка
  ctx.restore();
}
// слиток (экран): центр низа P, ширина w (усечённая трапеция, серебро с бликом)
export function ingot(ctx, P, w, o = {}) {
  const h = w * .34, tw0 = w * .78; ctx.save(); ctx.translate(P[0], P[1]); ctx.rotate(o.a || 0); ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(-w / 2, 0); ctx.lineTo(w / 2, 0); ctx.lineTo(tw0 / 2, -h); ctx.lineTo(-tw0 / 2, -h); ctx.closePath();
  const g = ctx.createLinearGradient(0, -h, 0, 0); g.addColorStop(0, o.lit ? '#ffffff' : '#eef1f6'); g.addColorStop(.45, '#c4cad6'); g.addColorStop(1, '#8a92a2'); ctx.fillStyle = g; ctx.fill();
  ctx.lineWidth = Math.max(1.5, w * .035); ctx.strokeStyle = INK; ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.fillRect(-tw0 * .38, -h * .82, tw0 * .5, h * .14); ctx.restore();
}
// пирамида слитков на поддоне (экран): P — центр низа, w — ширина нижнего ряда, rows — рядов (3 → 3+2+1), k — сколько видно (0..1, ряды по очереди)
export function ingotStack(ctx, P, w, rows = 3, o = {}) {
  const n0 = rows, iw = w / n0, ih = iw * .34;
  if (o.pallet !== false) { ctx.save(); ctx.fillStyle = '#7a5a34'; ctx.strokeStyle = INK; ctx.lineWidth = Math.max(1.5, iw * .03); ctx.fillRect(P[0] - w * .54, P[1] - ih * .45, w * 1.08, ih * .45); ctx.strokeRect(P[0] - w * .54, P[1] - ih * .45, w * 1.08, ih * .45); ctx.restore(); }
  const y0 = o.pallet !== false ? P[1] - ih * .45 : P[1];
  for (let r = 0; r < rows; r++) for (let i = 0; i < n0 - r; i++) ingot(ctx, [P[0] + (i - (n0 - r - 1) / 2) * iw * .98, y0 - r * ih * .96], iw * .96, { lit: o.lit });
}
// расписки (стопка бланков «IOU/BORROWED»): P — центр низа, w, n листов
export function iouStack(ctx, P, w, n, label = 'BORROWED', o = {}) {
  const h = w * .09; ctx.save(); ctx.lineJoin = 'round';
  for (let i = 0; i < n; i++) { const y = P[1] - i * h * .9, dx = (hash01(i + 3) - .5) * w * .06, a = (hash01(i + 7) - .5) * .03;
    ctx.save(); ctx.translate(P[0] + dx, y); ctx.rotate(a); ctx.fillStyle = i % 2 ? '#efe4c6' : '#f6eed8'; ctx.fillRect(-w / 2, -h, w, h); ctx.strokeStyle = INK; ctx.lineWidth = Math.max(1, w * .006); ctx.strokeRect(-w / 2, -h, w, h); ctx.restore(); }
  if (label) { const y = P[1] - n * h * .45; ctx.save(); ctx.translate(P[0], y); ctx.rotate(-.04); ctx.fillStyle = o.bg || '#f6eed8'; ctx.fillRect(-w * .52, -h * 2.4, w * 1.04, h * 4.8); ctx.strokeStyle = INK; ctx.lineWidth = Math.max(1.5, w * .008); ctx.strokeRect(-w * .52, -h * 2.4, w * 1.04, h * 4.8);
    txt(ctx, label, 0, 0, h * 3.2, o.col || RED, { max: w * .94 }); ctx.restore(); }
  ctx.restore();
}
// бланк обещания (лист «IOU»): центр P, ширина w, поворот a, sy — лёжа на полу (перспектива)
export function iouSheet(ctx, P, w, a = 0, sy = 1, text = 'IOU') {
  const h = w * .62; ctx.save(); ctx.translate(P[0], P[1]); ctx.rotate(a); ctx.scale(1, sy);
  ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.fillRect(-w / 2 + w * .04, -h / 2 + w * .05, w, h); ctx.fillStyle = '#f2ead4'; ctx.fillRect(-w / 2, -h / 2, w, h); ctx.lineWidth = Math.max(1.2, w * .02); ctx.strokeStyle = INK; ctx.strokeRect(-w / 2, -h / 2, w, h);
  txt(ctx, text, 0, -h * .08, h * .42, '#1a3a7a', { max: w * .86 }); ctx.fillStyle = 'rgba(40,40,50,.35)'; ctx.fillRect(-w * .36, h * .22, w * .72, Math.max(1, h * .05)); ctx.restore();
}
// трещина (зигзаг) от A к B, k 0..1 — сколько проползла
export function crack(ctx, A0, B0, k, w = 6, seed = 1) {
  if (k <= 0) return; const n = 14, pts = []; for (let i = 0; i <= n; i++) { const u = i / n, j = i && i < n ? (hash01(i * 13 + seed) - .5) * 2 : 0; pts.push([lerp(A0[0], B0[0], u) + j * w * 4, lerp(A0[1], B0[1], u) + j * w * 1.5]); }
  const m = Math.max(1, Math.round(n * clamp(k))); ctx.save(); ctx.lineJoin = 'miter'; ctx.lineCap = 'round';
  for (const [col, lw] of [['rgba(255,255,255,.35)', w * 1.8], ['#0a0608', w]]) { ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(...pts[0]);
    for (let i = 1; i <= m; i++) ctx.lineTo(...(i < m || k >= 1 ? pts[i] : [lerp(pts[i - 1][0], pts[i][0], n * k - (m - 1)), lerp(pts[i - 1][1], pts[i][1], n * k - (m - 1))])); ctx.stroke(); }
  ctx.restore();
}
// газета (лист «The New York Times» в двух руках): hl, hr — кисти (экран), полоса — шаблон T-doc плана (x) или своя функция page(q, w, h)
// o.flip — вверх ногами (поворот π), o.h — высота/ширину
export function paperInHands(ctx, hl, hr, page, o = {}) {
  const w = Math.hypot(hr[0] - hl[0], hr[1] - hl[1]) * (o.wk ?? 1.12), h = w * (o.h ?? 1.25), a = Math.atan2(hr[1] - hl[1], hr[0] - hl[0]);
  const C = [(hl[0] + hr[0]) / 2, (hl[1] + hr[1]) / 2 + (o.dy ?? 0)];
  ctx.save(); ctx.translate(C[0], C[1]); ctx.rotate(a + (o.flip ? Math.PI : 0)); ctx.translate(-w / 2, -h * (o.top ?? .35));
  ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.fillRect(w * .02, h * .02, w, h); ctx.fillStyle = '#efe9da'; ctx.fillRect(0, 0, w, h);
  if (page) { ctx.save(); ctx.beginPath(); ctx.rect(0, 0, w, h); ctx.clip(); page(ctx, w, h); ctx.restore(); }
  ctx.strokeStyle = INK; ctx.lineWidth = Math.max(1.5, w * .006); ctx.strokeRect(0, 0, w, h); ctx.beginPath(); ctx.moveTo(w / 2, 0); ctx.lineTo(w / 2, h); ctx.strokeStyle = 'rgba(0,0,0,.18)'; ctx.stroke();
  ctx.restore(); return { C, w, h, a };
}
// полоса газеты кодом: шапка, колонки; объявление Tiffany на всю полосу (o.ad), подсветка маркером (o.mark 0..1 по строке o.markY)
export function nytPage(o = {}) {
  return (q, w, h) => {
    q.fillStyle = '#efe9da'; q.fillRect(0, 0, w, h);
    q.save(); q.font = `700 ${Math.round(w * .085)}px 'Old English Text MT', 'UnifrakturCook', Georgia, serif`; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillStyle = '#141014'; q.fillText('The New York Times', w / 2, h * .07, w * .92); q.restore();
    q.fillStyle = '#141014'; q.fillRect(w * .04, h * .115, w * .92, Math.max(1, h * .004)); txt(q, 'MARCH 26, 1980', w / 2, h * .135, w * .03, '#3a3434', { wt: 700 }); q.fillRect(w * .04, h * .152, w * .92, Math.max(1, h * .004));
    if (o.ad) { const y0 = h * .18; q.strokeStyle = INK; q.lineWidth = Math.max(1.5, w * .006); q.strokeRect(w * .06, y0, w * .88, h * .76);
      txt(q, 'TIFFANY & CO.', w / 2, y0 + h * .07, w * .085, '#141014', { f: SERIF, wt: 700, max: w * .8 });
      txt(q, 'Unconscionable', w / 2, y0 + h * .24, w * .13, '#141014', { f: SERIF, wt: 700, max: w * .82 });
      q.fillStyle = 'rgba(40,40,50,.4)'; for (let i = 0; i < 9; i++) q.fillRect(w * .14, y0 + h * (.36 + i * .036), w * (i % 3 === 2 ? .46 : .72), Math.max(1, h * .008));
      txt(q, 'FULL-PAGE AD', w / 2, y0 + h * .7, w * .04, '#5a5050', { wt: 800, ls: 2 }); }
    else { q.fillStyle = 'rgba(40,40,50,.38)'; for (let c = 0; c < 4; c++) for (let i = 0; i < 20; i++) q.fillRect(w * (.05 + c * .235), h * (.2 + i * .038), w * .2 * (i % 5 === 4 ? .5 : 1), Math.max(1, h * .008)); }
    if (o.mark != null && o.mark > 0) { const y = h * (o.markY ?? .26), mw = w * .82 * clamp(o.mark); q.save(); q.globalCompositeOperation = 'multiply'; q.fillStyle = 'rgba(255,226,60,.75)'; q.fillRect(w * .09, y - h * .05, mw, h * .1); q.restore(); }
  };
}
// дисковый телефон 70-х на столе (из реквизита аниматика): P — центр, s — масштаб (1 ≈ 300 px), ring — звонит (трубка подпрыгивает), off — трубка снята
export function phone70(ctx, P, s, t, o = {}) {
  ctx.save(); ctx.translate(P[0], P[1]); ctx.scale(s, s); ctx.lineJoin = 'round'; ctx.strokeStyle = INK; ctx.lineWidth = 5;
  ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.beginPath(); ctx.ellipse(0, 70, 170, 26, 0, 0, 7); ctx.fill();
  ctx.fillStyle = o.col || '#2a2a30'; ctx.beginPath(); ctx.moveTo(-150, 70); ctx.lineTo(-110, -40); ctx.lineTo(110, -40); ctx.lineTo(150, 70); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#e8e2d4'; ctx.beginPath(); ctx.arc(0, 18, 58, 0, 7); ctx.fill(); ctx.stroke();
  for (let i = 0; i < 10; i++) { const a = -2.2 + i * .44; ctx.fillStyle = '#2a2a30'; ctx.beginPath(); ctx.arc(Math.cos(a) * 40, 18 + Math.sin(a) * 40, 9, 0, 7); ctx.fill(); }
  ctx.fillStyle = '#c8a040'; ctx.beginPath(); ctx.arc(0, 18, 14, 0, 7); ctx.fill();
  if (!o.off) { const j = o.ring ? Math.abs(Math.sin(t * 34)) * 16 * o.ring : 0, rj = o.ring ? Math.sin(t * 40) * .05 * o.ring : 0;
    ctx.save(); ctx.translate(0, -62 - j); ctx.rotate(rj); ctx.fillStyle = o.col || '#2a2a30'; ctx.beginPath(); ctx.moveTo(-160, -6); ctx.quadraticCurveTo(0, -40, 160, -6); ctx.lineTo(160, 26); ctx.quadraticCurveTo(0, 0, -160, 26); ctx.closePath(); ctx.fill(); ctx.stroke();
    for (const sx of [-1, 1]) { ctx.beginPath(); ctx.ellipse(sx * 150, 18, 36, 26, 0, 0, 7); ctx.fill(); ctx.stroke(); } ctx.restore();
    if (o.ring) { ctx.strokeStyle = `rgba(255,236,190,${.8 * o.ring})`; ctx.lineWidth = 6; ctx.lineCap = 'round'; for (const sx of [-1, 1]) for (let k = 0; k < 3; k++) { const r = 200 + k * 40 + ((t * 120) % 40);
      ctx.beginPath(); ctx.arc(0, -40, r, sx > 0 ? -.7 : Math.PI - .2, sx > 0 ? .2 : Math.PI + .7); ctx.globalAlpha = 1 - k * .3; ctx.stroke(); } ctx.globalAlpha = 1; } }
  ctx.restore();
}
// телетайп-лента (бумажная полоса с текстом): A0 — щель (экран), len — длина, dir — направление (рад), text, k — сколько вышло
export function tape(ctx, A0, w, len, dir, text, k, o = {}) {
  const L = len * clamp(k); if (L <= 0) return; ctx.save(); ctx.translate(A0[0], A0[1]); ctx.rotate(dir);
  ctx.fillStyle = 'rgba(0,0,0,.28)'; ctx.fillRect(4, -w / 2 + 6, L, w); ctx.fillStyle = '#f2ecda'; ctx.fillRect(0, -w / 2, L, w); ctx.strokeStyle = INK; ctx.lineWidth = Math.max(1.2, w * .05); ctx.strokeRect(0, -w / 2, L, w);
  ctx.save(); ctx.beginPath(); ctx.rect(0, -w / 2, L, w); ctx.clip(); ctx.font = `800 ${Math.round(w * .55)}px 'Courier New', monospace`; ctx.textBaseline = 'middle'; ctx.fillStyle = '#1a1a2a';
  const tw0 = ctx.measureText(text).width; ctx.fillText(text, Math.max(w * .3, L - tw0 - w * .4), 1, tw0); ctx.restore(); ctx.restore();
}
// вспышка-засвет (2–3 кадра): k 0..1
export function flashFrame(ctx, k, rgb = '255,250,240') { if (k <= 0) return; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = `rgba(${rgb},${(.85 * k).toFixed(3)})`; ctx.fillRect(0, 0, W, H); ctx.restore(); }
export const flash3 = (t, t0) => (t >= t0 && t < t0 + .1 ? 1 - (t - t0) / .1 : 0);
// линии крика у головы (рот «O»): head — экран, s — масштаб, f — куда смотрит
export function shoutLines(ctx, head, s, f, t) { ctx.save(); ctx.strokeStyle = '#ffe9b8'; ctx.lineWidth = Math.max(3, 6 * s); ctx.lineCap = 'round'; const R = 160 * s, hx = head[0] + f * R * .9, hy = head[1];
  for (let k = -1; k <= 1; k++) { const a = k * .45, l = R * (.5 + .15 * Math.sin(t * 30 + k)); ctx.beginPath(); ctx.moveTo(hx + f * Math.cos(a) * R * .3, hy + Math.sin(a) * R * .3); ctx.lineTo(hx + f * Math.cos(a) * (R * .3 + l), hy + Math.sin(a) * (R * .3 + l)); ctx.stroke(); } ctx.restore(); }
// табличка в руке (кисть держит снизу ручку-палку): для person({ heldR }) — w ед. фигуры, текст
export const signProp = (text, w = 260, o = {}) => A.held((x) => { const h = w * (o.h ?? .42); x.save(); x.rotate(Math.PI / 2); x.lineJoin = 'round';
  x.fillStyle = '#6a4a2a'; x.fillRect(-5, -h - 40, 10, h + 40); x.strokeStyle = INK; x.lineWidth = 3; x.strokeRect(-5, -h - 40, 10, h + 40);
  x.fillStyle = 'rgba(0,0,0,.3)'; x.fillRect(-w / 2 + 6, -h - 120 + 8, w, h); x.fillStyle = o.bg || '#f4ecd8'; x.beginPath(); x.roundRect(-w / 2, -h - 120, w, h, 8); x.fill(); x.lineWidth = 5; x.stroke();
  if (o.band) { x.fillStyle = o.band; x.fillRect(-w / 2 + 8, -h - 112, w - 16, h * .14); }
  txt(x, text, 0, -h * .5 - 120 + 4, o.size || h * .42, o.col || '#1a1418', { max: w * .88 }); x.restore(); }, { abs: o.abs ?? -Math.PI / 2, id: o.id || 'sign' });
// ящик стола выдвинут (вид спереди-сверху): P — центр передней стенки (экран), w, open 0..1, inside(ctx, x0, y0, w, h) — что внутри
export function drawerBox(ctx, P, w, open, inside, o = {}) {
  const h = w * .22, d = w * .5 * clamp(open); ctx.save(); ctx.lineJoin = 'round'; ctx.strokeStyle = INK; ctx.lineWidth = Math.max(2, w * .008);
  if (d > 2) { ctx.fillStyle = '#2a1a10'; ctx.beginPath(); ctx.moveTo(P[0] - w / 2, P[1] - h / 2); ctx.lineTo(P[0] + w / 2, P[1] - h / 2); ctx.lineTo(P[0] + w * .44, P[1] - h / 2 - d); ctx.lineTo(P[0] - w * .44, P[1] - h / 2 - d); ctx.closePath(); ctx.fill(); ctx.stroke();
    if (inside) { ctx.save(); ctx.clip(); inside(ctx, P[0] - w * .44, P[1] - h / 2 - d, w * .88, d); ctx.restore(); } }
  const g = ctx.createLinearGradient(0, P[1] - h / 2, 0, P[1] + h / 2); g.addColorStop(0, o.wood || '#7a5232'); g.addColorStop(1, o.wood2 || '#4a3020'); ctx.fillStyle = g;
  ctx.fillRect(P[0] - w / 2, P[1] - h / 2, w, h); ctx.strokeRect(P[0] - w / 2, P[1] - h / 2, w, h);
  ctx.fillStyle = '#c8a040'; ctx.beginPath(); ctx.roundRect(P[0] - w * .08, P[1] - h * .1, w * .16, h * .2, h * .08); ctx.fill(); ctx.stroke(); ctx.restore();
}
// счёт строк «столбики» на щите (экран): rect [x, y, w, h], bars: [{ v 0..1, col, lab }], k — рост 0..1 (для каждого: k или свой)
export function barBoard(ctx, R, bars, o = {}) {
  const [x0, y0, w, h] = R; ctx.save(); ctx.fillStyle = o.bg || '#1c2028'; ctx.strokeStyle = INK; ctx.lineWidth = Math.max(2, w * .008); ctx.beginPath(); ctx.roundRect(x0, y0, w, h, w * .02); ctx.fill(); ctx.stroke();
  const n = bars.length, bw = w * .62 / n, base = y0 + h * .82, top = y0 + h * .2;
  ctx.strokeStyle = 'rgba(240,230,210,.6)'; ctx.lineWidth = Math.max(1.5, w * .004); ctx.beginPath(); ctx.moveTo(x0 + w * .08, base); ctx.lineTo(x0 + w * .92, base); ctx.stroke();
  bars.forEach((b, i) => { const bx = x0 + w * .19 + i * (w * .62 / n) + bw * .1, bh = (base - top) * b.v * clamp(b.k ?? 1);
    ctx.fillStyle = b.col || '#8a9ab8'; ctx.fillRect(bx, base - bh, bw * .8, bh); ctx.strokeStyle = INK; ctx.lineWidth = Math.max(1.5, w * .005); ctx.strokeRect(bx, base - bh, bw * .8, bh);
    if (b.lab) txt(ctx, b.lab, bx + bw * .4, base + h * .085, Math.max(14, h * .07), b.labCol || CREAM, { max: bw * 1.1, wt: 800 });
    if (b.top && (b.k ?? 1) > .6) txt(ctx, b.top, bx + bw * .4, base - bh - h * .07, Math.max(16, h * .08), b.topCol || CREAM, { max: w * .5, wt: 900 }); });
  if (o.line != null) { const y = base - (base - top) * o.line; ctx.setLineDash([w * .02, w * .015]); ctx.strokeStyle = o.lineCol || '#ff6a4a'; ctx.lineWidth = Math.max(2, w * .006); ctx.beginPath(); ctx.moveTo(x0 + w * .1, y); ctx.lineTo(x0 + w * .9, y); ctx.stroke(); ctx.setLineDash([]);
    if (o.lineLab) txt(ctx, o.lineLab, x0 + w * .9, y - h * .06, Math.max(14, h * .065), o.lineCol || '#ff6a4a', { al: 'right', wt: 900 }); }
  if (o.title) txt(ctx, o.title, x0 + w / 2, y0 + h * .09, Math.max(16, h * .075), CREAM, { max: w * .9, wt: 900 });
  ctx.restore();
}
// рука-вставка героя (через плечо из-за края): см. act.insertArm; здесь — приход/уход по времени (k 0..1 -> плечо за краем)
export function armIn(ctx, o) { return A.insertArm(ctx, { lit: 'auto', ...o }); }
// подписанный отпечаток штампа на поверхности с чистым полем (рука — stampStrike из lib59a)
export { onQuad };
// настенный календарь (свой рисунок; шаблон T-year на холсте ядра тащил свой тёмный фон-карточку — тёмный квадрат до слова и полоса под листом):
// S — гвоздь (экран), ww — ширина (экран), text — дата (титр плана), u — секунды от слова: до слова — календарь с чистым листом,
// на слове новый лист падает на гвоздь (0.25 с, перелёт) и встаёт; дата крупно, кегль по ширине листа.
export function wallCalendar(ctx, S, ww, text, u) {
  const h = ww * 1.18, y0 = S[1] + ww * .04, lw = Math.max(2, ww * .018);
  ctx.save(); ctx.lineJoin = 'round';
  ctx.fillStyle = 'rgba(0,0,0,.38)'; ctx.fillRect(S[0] - ww / 2 + ww * .04, y0 + ww * .05, ww, h);
  const page = (dy, a, txtOn) => { ctx.save(); ctx.globalAlpha *= a; ctx.translate(0, dy);
    ctx.fillStyle = '#f2ead6'; ctx.fillRect(S[0] - ww / 2, y0 + h * .2, ww, h * .8); ctx.strokeStyle = INK; ctx.lineWidth = lw; ctx.strokeRect(S[0] - ww / 2, y0 + h * .2, ww, h * .8);
    if (txtOn) { const parts = String(text).split(/,\s*/); ctx.fillStyle = '#1a1418'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      if (parts.length > 1) { const sz1 = Math.min(ww * .3, ww * .86 / Math.max(1, parts[0].length) * 1.6); ctx.font = `900 ${Math.round(sz1)}px ${SERIF}`; ctx.fillText(parts[0], S[0], y0 + h * .48, ww * .86);
        ctx.font = `800 ${Math.round(ww * .19)}px ${SERIF}`; ctx.fillText(parts.slice(1).join(', '), S[0], y0 + h * .78, ww * .8); }
      else { const sz = Math.min(ww * .26, ww * .9 / Math.max(1, text.length) * 1.7); ctx.font = `900 ${Math.round(sz)}px ${SERIF}`; ctx.fillText(text, S[0], y0 + h * .6, ww * .86); } }
    ctx.restore(); };
  page(0, 1, false);                                                                     // чистый лист под новым
  if (u > -.05) { const k = clamp((u + .05) / .25), e = E.outBack(k); page(-(1 - e) * ww * .7, clamp(k * 3), true); }
  ctx.fillStyle = '#c8302a'; ctx.fillRect(S[0] - ww / 2, y0, ww, h * .2); ctx.strokeStyle = INK; ctx.lineWidth = lw; ctx.strokeRect(S[0] - ww / 2, y0, ww, h * .2);   // красная шапка поверх листа
  ctx.fillStyle = '#2a2024'; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(S[0] - ww * .33 + i * ww * .22, y0 + h * .1, ww * .025, 0, 7); ctx.fill(); }
  ctx.strokeStyle = '#3a2a1a'; ctx.lineWidth = Math.max(1.5, ww * .012); ctx.beginPath(); ctx.moveTo(S[0] - ww * .3, y0); ctx.lineTo(S[0], S[1]); ctx.lineTo(S[0] + ww * .3, y0); ctx.stroke();   // шнурок
  ctx.fillStyle = '#8a6a4a'; ctx.beginPath(); ctx.arc(S[0], S[1], Math.max(3, ww * .035), 0, 7); ctx.fill(); ctx.restore();
}
