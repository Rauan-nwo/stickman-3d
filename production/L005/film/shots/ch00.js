// film/shots/ch00.js — постановка гл. 0 «Hook» L005 (исполнитель гл. 0–4). Ключ плана — 'глава|начало текста' (film/keys.js), рисовальщик x => {...}:
// x = { ctx, s, t, d, T, cam, camAt, solo, API }. Время событий — только слова (wt: слово плана, запасное — s.snap / доля плана).
// Здесь же — ПОМОЩНИКИ гл. 0–4 (ch01–ch04 импортируют отсюда): кадр плейта (fv — плоский, mv — 2,5D-движение L.move), герои (up / sit),
// жесты по дуге (A.hand), ходьба (A.walk), предметы постановки, ярлыки, штамп рукой, вставка шаблона ядра в сцену (календарь, монитор).
// Камера: 2,5D-плейты (офис Хантов, гостиная 1971, плавильня, правление, Бока, городок) — настоящее движение камеры по слоям (mv), рывок — дожим хода
// на ударном слове; плоские плейты — дрейф (fv) поверх грамматики ядра; «→3D» — нативные сцены (clips3d/ch00.js), здесь — запасной 2D-кадр.
// D2: масштаб плейта ≤ 1.6 (вставки «крупно» — плейт размыт на k ≤ 1.6, предмет нарисован крупно перед ним).
import { W_, wordAt, hash01 } from './common.js';
import { clamp, lerp, E, W, H, toS, camView, person, A, INK, RED, CREAM, FONT, MONO, SERIF, hero, preload, scene, txt, plaque, paper, paperFace, folder,
  stampMark, stampStrike, stampTool, handsetHeld, bubble, bigNum, billAt, coinAt, armsOver, skipAll, pop, ez, wob, streak } from './lib.js';
import { cover } from '../staging/kit.js';
import { templates as TPL } from 'engine';
import { EASE25 } from '../staging/rig25.js';
import { LOC } from '../staging/index.js';
import * as PR from '../props_L5.js';
import { drawItem } from '../../animatic/items.js';
export { clamp, lerp, E, W, H, toS, person, A, INK, RED, CREAM, FONT, MONO, SERIF, hero, scene, txt, plaque, paper, paperFace, folder, stampMark, stampStrike,
  stampTool, handsetHeld, bubble, bigNum, billAt, coinAt, armsOver, pop, ez, wob, streak, drawItem, PR, LOC, hash01 };
preload(...Object.values(LOC));

// ================================================================ ПОМОЩНИКИ ГЛ. 0–4 ================================================================
// голос роли по рисунку героя (words.json sp): рот двигается только на словах своей роли
export const SPK = { bunker: 'BUNKER', bunker61: 'BUNKER', herbert: 'HERBERT', hl30: 'HUNT', hl60: 'HUNT', joiner: 'JOINER', lawyer5: 'LAWYER', wife71: 'WIFE',
  husband71: 'HUSBAND', broker80: 'BROKER', clerk80: 'CLERK', sheikh: 'SHEIKH', mexOfficial: 'MEXICO OFFICIAL', grandma80: 'GRANDMA', grandson80: 'GRANDSON',
  trader80: 'TRADER', aide80: 'AIDE', referee: 'REFEREE', banker: 'BANKER', moneyman: 'MONEYMAN' };
// время слова в плане (локальное, с); нет слова — запасное (s.snap или доля плана)
export const wt = (x, w, fb) => { const a = wordAt(w, x.s.start - .03, x.s.end + .02); return a == null ? (fb ?? x.s.snap ?? x.d * .45) : a - x.s.start; };
export const loc = id => LOC[id];
// ---------- камера ----------
const vOf = (L, b) => (typeof b === 'string' ? L.views[b] : Array.isArray(b) ? { cx: b[0], cy: b[1], k: b[2] } : b);
// плоский кадр: база + дрейф за план (dx, dy — пиксели плейта, dk — доля наезда) + грамматика ядра (наезд/рывок, доля zk); k в [1.012, 1.6] (D2, кромка на тряске)
// энергия камеры по главам (наша волна, competitor/dynamics/targets.json): гл. 2 и 4 — «как у него ×1.1», в аниматике ниже цели — камера активнее
export const CAMG = { 0: 1.35, 1: 1.0, 2: 1.8, 3: 1.4, 4: 1.8 };
// замер energy.py по проверочному рендеру гл. 0–4 (out/stage_ch0_4.mp4): гл. 2 — 1.19 при цели 1.33, 4b (с #142) — 1.76 при цели 1.85 -> камера ещё активнее
const camG = s => (s.ch === 2 ? 2.6 : s.ch === 4 && s.n >= 142 ? 2.3 : CAMG[s.ch] ?? 1);
export function fv(x, L, base, o = {}) {
  const G = o.g ?? camG(x.s), b = vOf(L, base), u = (o.ease || E.inOutSine)(clamp(x.t / Math.max(.3, x.d))), dir = x.s.n % 2 ? 1 : -1;
  const dk = (o.dk ?? .05) * G, zk = Math.min(1, (o.zk ?? .7) * (G > 1 ? 1.2 : 1)), kmax = o.kmax ?? 1.6, k0 = Math.min(b.k, o.kb ?? 1.5, kmax / ((1 + dk) * (1 + .14 * zk)));   // запас под наезд: масштаб растёт до 1.6, а не упирается в него с первого кадра
  const ddx = (o.dx ?? dir * 35) * G, ddy = (o.dy || 0) * G;
  const v0 = { cx: b.cx + ddx * u, cy: b.cy + ddy * u, k: k0 * (1 + dk * u) };
  const v = o.still ? v0 : camView(v0, x.cam, Math.min(1, (o.drift ?? .45) * G), zk);
  return cover({ ...v, k: clamp(v.k, 1.012, kmax) });
}
// проезд между двумя кадрами (a -> b) за долю плана; рывок ядра поверх
export function fvTravel(x, L, a, b, o = {}) { const A0 = vOf(L, a), B0 = vOf(L, b), u = (o.ease || E.inOutSine)(clamp((x.t - (o.t0 || 0)) / Math.max(.3, (o.t1 ?? x.d * .9) - (o.t0 || 0))));
  return fv(x, L, { cx: lerp(A0.cx, B0.cx, u), cy: lerp(A0.cy, B0.cy, u), k: lerp(A0.k, B0.k, u) }, { ...o, dx: 0, dy: 0, dk: o.dk ?? .03 }); }
// 2,5D: движение name (pushIn, pullOut, travelR/L, craneUp/Down, orbitR/L) — ход u0 -> u1 за план; kind 'push' — наезд с торможением (40 % плана),
//   дальше ползок; 'sine' — плавно весь план; рывок на ts (по умолч. s.snap): дожим su за 0.3 с (EASE25.snap). amt ≤ 1 — доля безопасного хода.
export function mv(x, L, name, o = {}) {
  const G = o.g ?? camG(x.s), ts = o.ts !== undefined ? o.ts : x.s.snap, a0 = o.u0 ?? 0, su = Math.min(.45, (o.su ?? (ts != null ? .28 : 0)) * Math.min(G, 1.5)), a1 = Math.min(1 - su, a0 + ((o.u1 ?? .5) - a0) * G), d = Math.max(.3, x.d);
  const k = o.kind === 'push' ? .82 * E.outCubic(clamp(x.t / (d * .4))) + .18 * clamp(x.t / d) : o.kind === 'lin' ? clamp(x.t / d) : E.inOutSine(clamp(x.t / d));
  let u = a0 + (a1 - a0) * k; if (ts != null && su) u += su * EASE25.snap(clamp((x.t - ts) / .3));
  const c3 = L.move(name, clamp(u), { ease: 'linear', amt: o.amt ?? 1 });
  if (o.z) { const v = c3.view, z = zCap(L, name, clamp(a1 + su), o.amt ?? 1, o.z), m = (1 - 1 / z) * 960 / v.k * .9, mY = (1 - 1 / z) * 540 / v.k * .9;   // кадр теснее: сдвиг центра не больше запаса от зума (край слоёв не виден)
    c3.view = { cx: v.cx + clamp(o.zx || 0, -m, m), cy: v.cy + clamp(o.zy || 0, -mY, mY), k: v.k * z }; }
  return c3;
}
// D27: увеличение плейта ≤ 1.6 — зум кадра поверх движения ограничен по самому близкому положению хода (постоянный на план, без дрожи)
const ZC = new Map();
function zCap(L, name, uMax, amt, z) { const key = L.meta.name + name + uMax.toFixed(3) + amt + z; if (ZC.has(key)) return ZC.get(key);
  if (!L.rig.ready()) return z; const ms = L.rig.maxScale(L.move(name, uMax, { ease: 'linear', amt }), 3), r = ms > 0 ? Math.max(1, Math.min(z, 1.6 / ms)) : z; ZC.set(key, r); return r; }
// ---------- герои ----------
export const who = (name, i) => (i == null ? hero(name) : hero(name, i));
// стоящий в точке разметки: o = { i, dx, dy, … поверх }
export const up = (L, name, spot, o = {}) => { const { i, dx = 0, dy = 0, ...r } = o; return { C: who(name, i), ...L.stand(spot, dx, dy), view: 'threeQuarter', facing: 1, keys: [[0, 'calm']], sp: SPK[name] || '', ...r }; };
// сидящий на сиденье разметки (кисти на столешнице — hands разметки или o.hands = [[x, y], [x, y]] своё; hands: false — без)
export const sit = (L, name, seat, o = {}) => { const { i, hands, ...r } = o; let h = {};
  if (Array.isArray(hands)) h = { L: { k: 1, to: hands[0] }, R: { k: 1, to: hands[1] } }; else if (hands !== false) try { h = L.hands(seat); } catch { /* нет столешницы */ }
  return { C: who(name, i), ...L.seat(seat), view: 'front', facing: 1, pose: { legs: [] }, keys: [[0, 'calm']], sp: SPK[name] || '', ...h, ...r }; };
// точка у фигуры (плейт): ux — ед. фигуры вперёд по взгляду, uy — вверх от ступней/сиденья
export const rel = (o, ux, uy) => [o.at[0] + ux * o.fs * (o.facing || 1), o.at[1] - uy * o.fs];
// выражение: a до слова, b с (слово − lead)
export const ex = (x, a, b, w, lead = .08) => [[0, a], [Math.max(0, wt(x, w) - lead), b]];
// жест по дуге: кисть side из покоя в точку P к t0 (подход come), держит hold, уходит (back: null — остаётся)
export const reach = (t, t0, P, o = {}) => A.hand(t, [[t0 - (o.come ?? .3), o.from || null], [t0, P], ...(o.hold != null ? [[t0 + o.hold, P], [t0 + o.hold + (o.away ?? .35), o.to || null]] : [])], { over: o.over ?? .04 });
// разводит руками (shrug / «вот столько»): обе кисти в стороны на высоте плеч
export function spread(o, t, t0, wide = 300, h = 610, hold = .7) { o.L = reach(t, t0, [o.at[0] - wide * o.fs, o.at[1] - h * o.fs], { hold }); o.R = reach(t, t0, [o.at[0] + wide * o.fs, o.at[1] - h * o.fs], { hold }); return o; }
// ходьба по пути (ступни, плейт) с t0 до t1
export function walkTo(o, L, t, path, t0, t1, w = {}) { const r = A.walk(t, { C: o.C, path, t0, t1, fs: y => L.fsAt(y), view: w.view || 'side', stride: w.stride, lift: w.lift });
  Object.assign(o, { at: r.at, fs: r.fs, facing: r.facing, view: r.moving || w.keepView ? r.view : o.view, pose: { ...(o.pose || {}), ...r.pose }, swing: r.swing, shadow: true }); if (w.lean && r.moving) o.lean = w.lean * r.facing; return o; }
// трубка у уха стоящего (встроенный handset person)
export const phoneUp = (o, side = 'L', k = 1) => Object.assign(o, { handset: side, handsetK: k });
// рука-вставка героя (ревью ведущего S4): рукав его одежды с манжетой и светлая кисть с пальцами, в масштабе крупного плана; входит СНИЗУ или сбоку
//   (направление на from; если from выше кисти — рука всё равно заходит снизу-сбоку: «с неба» рук не бывает). Владелец — по цвету рукава (C.spec).
//   o = { grip: 'open' | 'pinch' | 'point' | 'fist', held — предмет в кисти (act.held), s — масштаб (1 = ладонь 30 px), a — свой угол кисти }
const SLEEVE = C => { const st = C && C.spec && C.spec.body && C.spec.body.fillRadial && C.spec.body.fillRadial.stops; return st ? [st[0][1], st[1][1], st[2][1]] : ['#6a6a74', '#4a4a52', '#26262c']; };
export function armTo(c, C, hand, from, k, o = {}) {
  let dx = from[0] - hand[0], dy = from[1] - hand[1]; if (dy < Math.abs(dx) * .35) { dy = Math.abs(dx) * .35 + 60; }   // только снизу/сбоку
  const l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l, ang = Math.atan2(-uy, -ux), s = o.s ?? Math.max(1.1, Math.min(2.4, k * .6));
  const [c0, c1, c2] = SLEEVE(C), ink = '#16111a';
  c.save(); c.translate(hand[0], hand[1]); c.rotate(ang); c.lineJoin = 'round'; c.lineCap = 'round';
  // рукав: от запястья (x = −36s) назад за край кадра (3000 px), чуть расширяется
  const wx = -40 * s, L = 3000, w0 = 22 * s, w1 = 29 * s;
  c.beginPath(); c.moveTo(wx, -w0); c.lineTo(wx - L, -w1); c.lineTo(wx - L, w1); c.lineTo(wx, w0); c.closePath();
  const g = c.createLinearGradient(0, -w1, 0, w1); g.addColorStop(0, c0); g.addColorStop(.55, c1); g.addColorStop(1, c2); c.fillStyle = g; c.fill(); c.lineWidth = 4.5 * s; c.strokeStyle = ink; c.stroke();
  c.strokeStyle = 'rgba(255,255,255,.18)'; c.lineWidth = 4 * s; c.beginPath(); c.moveTo(wx - 20 * s, -w0 + 7 * s); c.lineTo(wx - 400 * s, -w1 + 9 * s); c.stroke();   // блик сверху
  c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = 2.5 * s; for (const q of [120, 230]) { c.beginPath(); c.moveTo(wx - q * s, -w1 * .7); c.quadraticCurveTo(wx - (q + 18) * s, 0, wx - q * s, w1 * .6); c.stroke(); }   // складки
  // манжета рубашки
  c.beginPath(); c.roundRect(wx - 2 * s, -w0 * .86, 13 * s, w0 * 1.72, 3 * s); c.fillStyle = '#f2efe6'; c.fill(); c.lineWidth = 3.5 * s; c.strokeStyle = ink; c.stroke();
  // предмет в кисти — до пальцев (пальцы поверх); рисуется в экранных координатах (угол предплечья ang — для abs-углов act.held)
  if (o.held) { c.restore(); o.held(c, hand, k, { a: ang, e: [hand[0] - Math.cos(ang) * 100, hand[1] - Math.sin(ang) * 100], side: 1, s: k, reach: true }); c.save(); c.translate(hand[0], hand[1]); c.rotate(ang); c.lineJoin = 'round'; c.lineCap = 'round'; }
  const skin = '#f7f3ec', sh = '#ddd5c9', grip = o.grip || 'open';
  const finger = (x0, y0, a, len, wd) => { c.save(); c.translate(x0, y0); c.rotate(a); c.beginPath(); c.roundRect(-wd / 2, -wd / 2, len + wd / 2, wd, wd / 2); c.fillStyle = skin; c.fill(); c.lineWidth = 3.2 * s; c.strokeStyle = ink; c.stroke(); c.restore(); };
  // ладонь
  c.beginPath(); c.ellipse(4 * s, 0, 28 * s, 24 * s, 0, 0, Math.PI * 2); c.fillStyle = skin; c.fill(); c.lineWidth = 3.6 * s; c.strokeStyle = ink; c.stroke();
  c.fillStyle = sh; c.beginPath(); c.ellipse(2 * s, 10 * s, 20 * s, 9 * s, 0, 0, Math.PI * 2); c.fill();
  const fw = 11.5 * s;
  if (grip === 'open') { [-1.5, -.5, .5, 1.5].forEach((i, j) => finger(24 * s, i * 11 * s, i * .12, (32 - Math.abs(i) * 4) * s, fw)); finger(2 * s, -20 * s, -1.05, 26 * s, fw); }
  else if (grip === 'point') { finger(24 * s, -12 * s, -.05, 44 * s, fw); [0, 1, 2].forEach(i => finger(22 * s, (0 + i * 10) * s, .3, 12 * s, fw)); finger(10 * s, -20 * s, -.6, 18 * s, fw); }
  else if (grip === 'pinch') { [0, 1, 2].forEach(i => finger(22 * s, (2 + i * 9) * s, .5 + i * .15, 14 * s, fw)); finger(24 * s, -10 * s, .1, 26 * s, fw); finger(8 * s, -20 * s, -.25, 26 * s, fw); }
  else { [-1, 0, 1, 2].forEach(i => finger(24 * s, i * 9 * s, .9, 10 * s, fw)); finger(10 * s, -18 * s, .3, 20 * s, fw); }   // кулак (держит)
  c.restore();
  return { hand, reach: true };
}
// УДАР ШТАМПА рукой героя (S4): кисть приходит снизу-сбоку (dir 1 — справа, −1 — слева) с печатью, касание на t0, держит hold, уходит за кадр.
//   Оттиск — с момента касания, на светлой подложке (оттиск ≥ 80 px). P — точка оттиска (экран), w — ширина оттиска.
export function stampHit(c, t, C, text, P, t0, o = {}) {
  const w = o.w || 420, a = o.a ?? -.08, dir = o.side ?? 1, come = .32, hold = .12, away = .35, lift = 160;
  const pad = w / 2.6, off = [P[0] + dir * 900, P[1] + 900], up = [P[0], P[1] - lift];
  const tip = t < t0 - .1 ? [lerp(off[0], up[0], E.outCubic(clamp((t - t0 + .1 + come) / come))), lerp(off[1], up[1], E.outCubic(clamp((t - t0 + .1 + come) / come)))]
    : t < t0 ? [P[0], lerp(up[1], P[1], E.inCubic(clamp((t - t0 + .1) / .1)))] : t < t0 + hold ? P
    : t < t0 + hold + .1 ? [P[0], lerp(P[1], up[1], (t - t0 - hold) / .1)] : [lerp(up[0], off[0], E.inCubic(clamp((t - t0 - hold - .1) / away))), lerp(up[1], off[1], E.inCubic(clamp((t - t0 - hold - .1) / away)))];
  if (t >= t0) stampMark(c, P, w, text, 1, a, o.col || RED, { pad: true });
  if (t < t0 - .1 - come || t > t0 + hold + .1 + away) return;
  // печать: колодка под точкой касания, ручка вверх; кисть держит ручку
  const sc = pad / 60, hp = [tip[0], tip[1] - 64 * sc];
  c.save(); c.translate(tip[0], tip[1]); c.rotate(a); c.scale(sc, sc); c.lineJoin = 'round'; c.lineWidth = 3.4; c.strokeStyle = INK;
  c.fillStyle = '#2a2a30'; c.beginPath(); c.roundRect(-34, -20, 68, 18, 3); c.fill(); c.stroke(); c.fillStyle = RED; c.fillRect(-32, -3, 64, 5);
  c.fillStyle = '#5a3a1e'; c.beginPath(); c.moveTo(-14, -20); c.lineTo(14, -20); c.lineTo(8, -44); c.lineTo(-8, -44); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = '#9a6a3a'; c.beginPath(); c.ellipse(0, -54, 17, 14, 0, 0, Math.PI * 2); c.fill(); c.stroke(); c.restore();
  armTo(c, C, hp, [hp[0] + dir * 600, hp[1] + 700], 3, { grip: 'fist', s: Math.min(1.35, sc) });
  if (t >= t0 && t < t0 + hold) { c.save(); c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 3; for (let i = 0; i < 6; i++) { const aa = -Math.PI * (.1 + .16 * i), r0 = w * .45, r1 = w * .62;
    c.beginPath(); c.moveTo(P[0] + Math.cos(aa) * r0, P[1] + Math.sin(aa) * r0 * .5); c.lineTo(P[0] + Math.cos(aa) * r1, P[1] + Math.sin(aa) * r1 * .5); c.stroke(); } c.restore(); }
}
// предплечья и кисти сидящего поверх корпуса и стола (кисти перед животом на столешнице — иначе их закрывает туловище): в over сцены
export const onDesk = () => {};   // 2026-11-26: сидящий за столом рисуется в два прохода (staging/kit.js sceneR/scene25: корпус за столом, руки поверх столешницы) — свои предплечья поверх не нужны
// ---------- предметы и надписи ----------
// ярлык-табличка (экран): выскакивает на t0 (outBack), держится до конца плана
export function tag(c, text, P, t, t0, o = {}) { if (t < t0) return; const k = E.outBack(clamp((t - t0) / .25)), w = o.w || Math.max(360, text.length * (o.size || 56) * .62 + 80), h = o.h || (o.size || 56) * 1.7;
  c.save(); c.translate(P[0], P[1]); c.scale(k, k); plaque(c, 0, 0, w, h, text, { size: o.size || 56, bg: o.bg || '#efe6d2', col: o.col || INK, a: o.a ?? -.025, band: o.band }); c.restore(); }
// предмет кодом (animatic/items.js) в экранной точке
export const item = (c, name, P, s, t, o) => drawItem(c, name, P[0], P[1], s, t, o || { shadow: false });
// штамп рукой героя от края кадра (lib.stampStrike): текст, точка оттиска (экран), слово
export const stamp = (c, x, C, text, P, t0, o = {}) => stampHit(c, x.t, C, text, P, t0, o);
// маркер подсвечивает строку (экран: прямоугольник r = [x, y, w, h]): рука героя с маркером ведёт кончик слева направо за dur с t0, уходит
export function hiMark(c, x, C, r, t0, o = {}) { const t = x.t, dur = o.dur ?? .35, u = clamp((t - t0) / dur), [rx, ry, rw, rh] = r;
  if (u > 0) { c.save(); if (o.line) { c.strokeStyle = o.col || RED; c.lineWidth = Math.max(6, rh * .22); c.lineCap = 'round'; c.beginPath(); c.moveTo(rx, ry + rh * .5); c.lineTo(rx + rw * u, ry + rh * .5); c.stroke(); } else { c.globalCompositeOperation = 'multiply'; c.fillStyle = o.col || 'rgba(255,226,60,.85)'; c.fillRect(rx, ry, rw * u, rh); } c.restore(); }
  const k = o.k || 2.2, tip = [rx + rw * u, ry + rh * .7], come = o.come ?? .3, away = o.away ?? .55;
  if (t < t0 - come || t > t0 + dur + away) return;
  const off = [W + 300, H + 500], P = t < t0 ? [lerp(off[0], tip[0], E.outCubic(clamp((t - t0 + come) / come))), lerp(off[1], tip[1], E.outCubic(clamp((t - t0 + come) / come)))]
    : t > t0 + dur ? [lerp(tip[0], off[0], E.inOutSine(clamp((t - t0 - dur) / away))), lerp(tip[1], off[1], E.inOutSine(clamp((t - t0 - dur) / away)))] : tip;
  const hand = [P[0] + 30 * k, P[1] + 40 * k];
  armTo(c, C, hand, [hand[0] + 150 * k, hand[1] + 170 * k], k, { held: A.held(A.PROP.marker('#c8a020'), { abs: -2.3 }), grip: 'pinch', side: 1, lit: 'auto' });
  A.track(c, 'marker', P, t > t0 + dur + away * .8 ? 'gone' : 'held');
}
// крест маркером рукой (экран): центр P, размах r, касание t0 — два штриха по .12 с, кисть ведёт кончик и уходит; label — подпись под крестом
export function xMark(c, x, C, P, r, t0, label, o = {}) { const t = x.t, d1 = .11, d2 = .11, gap = .05, col = o.col || '#d62a22';
  const s1 = [[P[0] - r, P[1] - r], [P[0] + r, P[1] + r]], s2 = [[P[0] + r, P[1] - r], [P[0] - r, P[1] + r]];
  const seg = (S, u) => [lerp(S[0][0], S[1][0], u), lerp(S[0][1], S[1][1], u)], u1 = clamp((t - t0) / d1), u2 = clamp((t - t0 - d1 - gap) / d2);
  c.save(); c.strokeStyle = col; c.lineCap = 'round'; c.lineWidth = r * .22; c.shadowColor = 'rgba(0,0,0,.4)'; c.shadowBlur = 8;
  if (u1 > 0) { c.beginPath(); c.moveTo(...s1[0]); c.lineTo(...seg(s1, u1)); c.stroke(); } if (u2 > 0) { c.beginPath(); c.moveTo(...s2[0]); c.lineTo(...seg(s2, u2)); c.stroke(); } c.restore();
  if (label && u2 > 0) tag(c, label, [P[0], P[1] + r + 90], t, t0 + d1 + gap + d2 * .5, { size: 60, bg: '#f2ead6', col: col });
  const come = .25, away = .3, tEnd = t0 + d1 + gap + d2; if (t < t0 - come || t > tEnd + away) return;
  const off = [W + 260, H + 420], tip = t < t0 ? s1[0] : t < t0 + d1 ? seg(s1, u1) : t < t0 + d1 + gap ? [lerp(s1[1][0], s2[0][0], (t - t0 - d1) / gap), lerp(s1[1][1], s2[0][1], (t - t0 - d1) / gap)] : seg(s2, u2);
  const P2 = t < t0 ? [lerp(off[0], tip[0], E.outCubic(clamp((t - t0 + come) / come))), lerp(off[1], tip[1], E.outCubic(clamp((t - t0 + come) / come)))] : t > tEnd ? [lerp(tip[0], off[0], E.inCubic(clamp((t - tEnd) / away))), lerp(tip[1], off[1], E.inCubic(clamp((t - tEnd) / away)))] : tip;
  const k = o.k || 2.4, hand = [P2[0] + 34 * k, P2[1] + 44 * k];
  armTo(c, C, hand, [hand[0] + 150 * k, hand[1] + 180 * k], k, { held: A.held(A.PROP.marker('#d62a22'), { abs: -2.3 }), grip: 'pinch', side: 1, lit: 'auto' }); }
// ---------- вставка шаблона ядра в сцену (как animatic/stage.js inset): календарь на стене, монитор, лист ----------
const CROP = { 'T-year': [640, 170, 640, 720], 'T-doc': [636, 140, 648, 842], 'T-chart': [0, 0, 1920, 1080], 'T-number': [120, 170, 1680, 740], 'T-scale': [240, 80, 1440, 920], 'T-map': [160, 0, 1600, 1080] };
const OFF = {};
const offOf = k => { if (!OFF[k]) { const c = document.createElement('canvas'); c.width = W; c.height = H; OFF[k] = c; } return OFF[k]; };
// шаблон tpl этого плана (его данные — conf ядра) -> буфер; рисуется в прямоугольник экрана (центр P, ширина w) с рамкой fr: 'cal' | 'mon' | 'paper'
export function tplAt(c, x, tpl, P, w, fr, key = 'a', o = {}) {
  const b = offOf(key), q = b.getContext('2d'); q.setTransform(1, 0, 0, 1, 0, 0); q.globalAlpha = 1; q.clearRect(0, 0, W, H); x.API.tpl(q, tpl, x.s, o.t ?? x.t);
  const [sx, sy, sw, sh] = o.crop || CROP[tpl] || CROP['T-chart'], hh = w * sh / sw, x0 = P[0] - w / 2, y0 = P[1] - hh / 2;
  c.save(); if (o.a) { c.translate(P[0], P[1]); c.rotate(o.a); c.translate(-P[0], -P[1]); }
  if (fr !== 'cal') { c.fillStyle = 'rgba(0,0,0,.42)'; c.fillRect(x0 + w * .03, y0 + hh * .04, w, hh); }
  if (fr === 'mon') { const m = w * .06; c.fillStyle = '#1a1c22'; c.beginPath(); c.roundRect(x0 - m, y0 - m, w + 2 * m, hh + 2 * m, m * .6); c.fill(); c.strokeStyle = '#0b0910'; c.lineWidth = Math.max(3, m * .25); c.stroke(); }
  if (fr === 'cal') { c.fillStyle = '#8a6a4a'; c.beginPath(); c.arc(P[0], y0 - w * .03, w * .035, 0, 6.283); c.fill(); }
  c.drawImage(b, sx, sy, sw, sh, x0, y0, w, hh);
  if (fr === 'mon') { const g = c.createLinearGradient(x0, y0, x0 + w, y0 + hh); g.addColorStop(0, 'rgba(255,255,255,.1)'); g.addColorStop(.5, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(x0, y0, w, hh); }
  c.restore(); return { x: x0, y: y0, w, h: hh };
}
// ЭЛТ-монитор котировок 70-х (вставка зала COMEX): корпус, экран с графиком серебра (шаблон T-chart ядра этого плана), отблеск
export function crt(c, x, P, w, o = {}) { const h = w * .78; c.save(); c.translate(P[0], P[1]); c.rotate(o.a || 0);
  c.fillStyle = 'rgba(0,0,0,.45)'; c.beginPath(); c.roundRect(-w / 2 + 24, -h / 2 + 30, w, h, 40); c.fill();
  c.fillStyle = '#c9c2ae'; c.beginPath(); c.roundRect(-w / 2, -h / 2, w, h, 40); c.fill(); c.lineWidth = 8; c.strokeStyle = INK; c.stroke();
  c.fillStyle = '#2a2a2e'; c.beginPath(); c.roundRect(-w / 2 + w * .06, -h / 2 + h * .07, w * .88, h * .76, 30); c.fill(); c.stroke();
  for (let i = 0; i < 4; i++) { c.fillStyle = '#8a8474'; c.beginPath(); c.arc(-w * .3 + i * w * .07, h * .42, w * .018, 0, 7); c.fill(); }
  txt(c, 'QUOTRON', w * .3, h * .42, w * .035, '#4a463c', { font: MONO, wt: 800 });
  c.restore();
  const sw = w * .82, sh = h * .7, X = P[0] - sw / 2, Y = P[1] - h / 2 + h * .1;
  c.save(); c.beginPath(); c.roundRect(X, Y, sw, sh, 24); c.clip(); c.fillStyle = '#04100a'; c.fillRect(X, Y, sw, sh);
  if (o.draw) o.draw(c, X, Y, sw, sh); else { const b = offOf('crt'), q = b.getContext('2d'); q.setTransform(1, 0, 0, 1, 0, 0); q.clearRect(0, 0, W, H); x.API.tpl(q, 'T-chart', x.s, x.t); c.drawImage(b, 0, 0, W, H, X, Y, sw, sh); }
  c.fillStyle = 'rgba(0,0,0,.16)'; for (let y = Y; y < Y + sh; y += 5) c.fillRect(X, y, sw, 2);
  const g = c.createRadialGradient(X + sw / 2, Y + sh / 2, sh * .2, X + sw / 2, Y + sh / 2, sw * .7); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.5)'); c.fillStyle = g; c.fillRect(X, Y, sw, sh);
  c.restore(); }
// ---------- календарь на стене (свой рисунок, без фона шаблона): гвоздь P (экран), ширина w; labels — листки по порядку, последний встаёт на слове tw;
//   предыдущие срываются за .3 с до него каждый (лист улетает вниз с поворотом); один листок — падает на гвоздь на слове ----------
function calSheet(c, P, w, s, a = 0) { const h = w * .74; c.save(); c.translate(P[0], P[1]); c.rotate(a); c.fillStyle = 'rgba(0,0,0,.4)'; c.fillRect(-w / 2 + w * .04, w * .05, w, h);
  c.fillStyle = '#f2ead6'; c.fillRect(-w / 2, 0, w, h); c.fillStyle = '#b8322a'; c.fillRect(-w / 2, 0, w, h * .22); c.strokeStyle = INK; c.lineWidth = Math.max(2, w * .018); c.strokeRect(-w / 2, 0, w, h);
  const m = s.match(/^(\S+)\s+(.*)$/), one = !m || s.length < 6; txt(c, one ? s : m[1], 0, h * (one ? .6 : .5), w * (one ? .3 : .26), '#231a14', { max: w * .88 }); if (!one) txt(c, m[2], 0, h * .82, w * .14, '#231a14', { max: w * .88 });
  c.fillStyle = '#d8d0bc'; for (const dx of [-w * .27, w * .27]) { c.beginPath(); c.arc(dx, h * .02, w * .035, 0, 7); c.fill(); c.stroke(); } c.restore(); }
export function calendar(c, x, P, w, labels, tw) { const t = x.t, n = labels.length, at = i => tw - (n - 1 - i) * .3;
  c.save(); c.fillStyle = '#6a4a2a'; c.beginPath(); c.arc(P[0], P[1] - w * .03, w * .03, 0, 7); c.fill(); c.restore();
  if (n === 1) { const k = clamp((t - tw + .25) / .25); if (k <= 0) return; calSheet(c, [P[0], P[1] - (1 - E.outBack(k)) * w * .9], w, labels[0], (1 - k) * .2); return; }
  let cur = 0; for (let i = 1; i < n; i++) if (t >= at(i)) cur = i;
  calSheet(c, P, w, labels[cur]); if (cur > 0) { const u = (t - at(cur)) / .3; if (u < 1) calSheet(c, [P[0] + u * w * .5, P[1] + u * u * w * 2.6], w, labels[cur - 1], u * 1.1); } }
// ---------- табло зала COMEX (quad board плейта): янтарная матрица; lines — [[текст, цвет]] ----------
export function board(c, M, v, lines, o = {}) { M.plane(c, v, 'board', (q, w, h) => { q.fillStyle = '#120c06'; q.fillRect(0, 0, w, h);
  q.fillStyle = 'rgba(255,170,60,.06)'; for (let y = 4; y < h; y += 9) for (let xx = 4; xx < w; xx += 9) q.fillRect(xx, y, 4, 4);
  const n = lines.length; lines.forEach(([s, col, a = 1], i) => { if (!s || a <= 0) return; q.save(); q.globalAlpha = a; q.font = `900 ${Math.round(h / n * .66)}px 'Courier New', monospace`; q.textAlign = 'center'; q.textBaseline = 'middle';
    q.shadowColor = col || '#ffb84a'; q.shadowBlur = 16; q.fillStyle = col || '#ffc860'; q.fillText(s, w / 2, h * (i + .55) / n, w * .94); q.restore(); });
  if (o.red) { q.fillStyle = `rgba(255,40,20,${(.35 * o.red).toFixed(3)})`; q.fillRect(0, 0, w, h); } }); }
// ---------- плейт размыт + предмет крупно перед ним (вставка «крупно» при D2 ≤ 1.6) ----------
export function insetPlate(x, M, base, o = {}) { const v = fv(x, M.L, base, { dk: o.dk ?? .05, ...o });
  const over = o.desk ? (c, r) => { deskSurface(c, o.desk, o.night); c.save(); c.translate(W / 2, H * .62); c.scale(1, .88); c.translate(-W / 2, -H * .62); if (o.over) o.over(c, r); c.restore(); } : o.over;
  scene(x, M.L, v, { night: o.night, blur: o.blur ?? 6, cast: o.cast, items: o.items, over }); return v; }
// столешница вставки «сверху на стол» (ревью: предмет лежит на столе в перспективе, а не висит перед размытым плейтом): дерево/металл до горизонта стола на 20 % высоты
export const WOOD = { hunt: ['#8a5530', '#5a3418'], hl: ['#9a6434', '#6a3e1c'], shack: ['#7a5a3a', '#4a3420'], bache: ['#5a6a66', '#38443f'], hotel: ['#c8b08a', '#9a8260'], comex: ['#6a4a2a', '#3e2a16'], desert: ['#a08060', '#6a5038'] };
export function deskSurface(c, col, night) { const [a, b] = col, y0 = H * .2, vp = [W / 2, -H * 1.1];
  c.save(); c.beginPath(); c.moveTo(-300, y0); c.lineTo(W + 300, y0); c.lineTo(W + 1400, H + 60); c.lineTo(-1400, H + 60); c.closePath();
  const g = c.createLinearGradient(0, y0, 0, H); g.addColorStop(0, b); g.addColorStop(1, a); c.fillStyle = g; c.fill(); c.clip();
  c.strokeStyle = 'rgba(0,0,0,.22)'; c.lineWidth = 3; for (let i = -12; i <= 12; i++) { const xb = W / 2 + i * 260; c.beginPath(); c.moveTo(lerp(vp[0], xb, (y0 - vp[1]) / (H + 60 - vp[1])), y0); c.lineTo(xb, H + 60); c.stroke(); }
  c.strokeStyle = 'rgba(255,230,190,.07)'; c.lineWidth = 2; for (let i = 0; i < 40; i++) { const xx = W * hash01(i), yy = lerp(y0, H, hash01(i + 9)); c.beginPath(); c.moveTo(xx - 60, yy); c.quadraticCurveTo(xx, yy - 6, xx + 80, yy + 2); c.stroke(); }
  const L0 = c.createRadialGradient(W / 2, H * .55, 60, W / 2, H * .6, W * .7); L0.addColorStop(0, `rgba(255,215,160,${night ? .22 : .16})`); L0.addColorStop(1, 'rgba(0,0,0,.35)'); c.fillStyle = L0; c.fillRect(-200, y0, W + 400, H);
  c.restore(); c.save(); c.strokeStyle = INK; c.lineWidth = 6; c.beginPath(); c.moveTo(-300, y0); c.lineTo(W + 300, y0); c.stroke(); c.restore(); }
// тёмная виньетка-подложка под крупный предмет (вставка): мягкая тень по краям кадра
export function vignette(c, a = .45) { const g = c.createRadialGradient(W / 2, H * .55, H * .3, W / 2, H * .55, W * .7); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(0,0,0,${a})`); c.fillStyle = g; c.fillRect(-160, -160, W + 320, H + 320); }

// ---------- нижняя треть своя (ревью: плашка ядра стояла до слова слева и прыгала к герою; вторая строка ≈ 20 px): на слове, на месте, крупнее ----------
//   в SKIP_PROPS плана — LOW (скрыть подпись ядра 'lower:ИМЯ', подпись места 'lower:@year' оставить)
export const LOW = /^(?!lower:@year)/;
export const lower3 = (name, role, word, xx = 110, o = {}) => (c, s, t, d) => { const at = wt({ s, d }, word, o.fb ?? 0) - .05; TPL.lowerThird(c, t, { name, role, at: Math.max(0, at) - .001, x: xx, y: o.y ?? H - 230, nameSize: 58, roleSize: 40 }); };
// ---------- карточка-цифра (вместо T-number ядра: цифра стояла готовой с первого кадра) — до слова контекст (подпись), на слове цифра впечатывается;
//   count — досчитывает с разгоном и встаёт ровно на слове (без «$0»: с 2 % итога) ----------
export function numCard(text, word, sub, o = {}) { return x => { const { ctx: c, t } = x, tw = wt(x, word, o.fb ?? 0);
  c.fillStyle = '#0c0a10'; c.fillRect(-160, -160, W + 320, H + 320); const g = c.createRadialGradient(W / 2, H * .45, 60, W / 2, H * .5, W * .7); g.addColorStop(0, 'rgba(242,169,78,.16)'); g.addColorStop(1, 'rgba(0,0,0,.55)'); c.fillStyle = g; c.fillRect(-160, -160, W + 320, H + 320);
  c.save(); c.strokeStyle = 'rgba(242,169,78,.25)'; c.lineWidth = 2; c.strokeRect(70, 70, W - 140, H - 140); c.restore();
  const sz = o.size || (text.length > 10 ? 170 : 230); let shown = text, k = clamp((t - tw + .02) / .22);
  if (o.count) { const N = o.count, t0 = Math.max(0, tw - (o.cd ?? .9)), u = E.inOutCubic(clamp((t - t0) / Math.max(.15, tw - t0))), val = Math.round(lerp(N * .02, N, u)); shown = (o.pre || '') + val.toLocaleString('en-US') + (o.post || ''); k = t >= t0 ? 1 : 0;
    const sl = t >= tw ? E.outBack(clamp((t - tw) / .25)) : 0; c.save(); c.translate(W / 2, H * .44); c.scale(1 + .12 * (1 - sl) * (t >= tw ? 1 : 0), 1 + .12 * (1 - sl) * (t >= tw ? 1 : 0)); bigNum(c, shown, 0, 0, sz, k, CREAM, { from: 1, max: W - 220 }); c.restore(); }
  else bigNum(c, shown, W / 2, H * .44, sz, k, CREAM, { max: W - 220 });
  if (t < tw - .05 && !o.count) { const a = clamp((tw - t) / .25); c.save(); c.globalAlpha = a; c.translate(W / 2, H * .44); const r = 120 + 6 * Math.sin(t * 6), g = c.createLinearGradient(-r, -r, r, r); g.addColorStop(0, '#f2f4f8'); g.addColorStop(1, '#8a929e');
    c.fillStyle = g; c.beginPath(); c.ellipse(0, 0, r * Math.abs(Math.cos(t * 2.2)) + 8, r, 0, 0, 7); c.fill(); c.lineWidth = 8; c.strokeStyle = INK; c.stroke(); c.restore(); }
  if (sub) txt(c, sub, W / 2, H * .7, 54, '#f2a94e', { font: MONO, wt: 800, max: W - 260, ls: 4 }); }; }
// ---------- большой ламповый ТВ 1971 крупно (вставка во весь кадр, ревью #82/#83/#92): корпус, выпуклый экран со строками; draw(q, w, h) — картинка экрана ----------
export function bigTV(c, t, draw) { const w = 1180, h = 840, X = W / 2 - w / 2 - 40, Y = H / 2 - h / 2 + 20; c.save(); c.fillStyle = 'rgba(0,0,0,.5)'; c.fillRect(X + 30, Y + 40, w, h);
  const g = c.createLinearGradient(X, 0, X + w, 0); g.addColorStop(0, '#6a4224'); g.addColorStop(.5, '#8a5a32'); g.addColorStop(1, '#5a361c'); c.fillStyle = g; c.beginPath(); c.roundRect(X, Y, w, h, 40); c.fill(); c.lineWidth = 8; c.strokeStyle = INK; c.stroke();
  const sx = X + 70, sy = Y + 70, sw = w * .72, sh = h - 140; c.fillStyle = '#1a1a1c'; c.beginPath(); c.roundRect(sx - 14, sy - 14, sw + 28, sh + 28, 60); c.fill();
  c.save(); c.beginPath(); c.roundRect(sx, sy, sw, sh, 54); c.clip(); c.translate(sx, sy); draw(c, sw, sh); c.fillStyle = 'rgba(0,0,0,.18)'; for (let y = 0; y < sh; y += 5) c.fillRect(0, y, sw, 2);
  const vg = c.createRadialGradient(sw / 2, sh / 2, sh * .3, sw / 2, sh / 2, sw * .7); vg.addColorStop(0, 'rgba(255,255,255,0)'); vg.addColorStop(1, 'rgba(0,0,0,.55)'); c.fillStyle = vg; c.fillRect(0, 0, sw, sh);
  c.fillStyle = 'rgba(200,230,255,.06)'; c.fillRect(0, 0, sw, sh); const hl = c.createLinearGradient(0, 0, sw, sh); hl.addColorStop(0, 'rgba(255,255,255,.14)'); hl.addColorStop(.35, 'rgba(255,255,255,0)'); c.fillStyle = hl; c.fillRect(0, 0, sw, sh); c.restore();
  const kx = X + w * .86; for (let i = 0; i < 2; i++) { c.fillStyle = '#c8b48a'; c.beginPath(); c.arc(kx, Y + 170 + i * 150, 46, 0, 7); c.fill(); c.lineWidth = 5; c.strokeStyle = INK; c.stroke(); c.beginPath(); c.moveTo(kx, Y + 170 + i * 150); c.lineTo(kx + 30, Y + 150 + i * 150); c.stroke(); }
  c.fillStyle = '#3a2412'; for (let i = 0; i < 8; i++) c.fillRect(kx - 50, Y + 480 + i * 30, 100, 12); c.restore(); }
// листок под титром главы (шотлист: «под титром листок …»): падает на гвоздь на первом слове плана
export const titleLeaf = (label, word) => (c, s, t, d) => { const tw = wt({ s, d }, word, .3), k = clamp((t - tw + .2) / .3); if (k <= 0) return; c.save(); c.translate(W / 2, H * .74 - (1 - E.outBack(k)) * 80); c.rotate(-.03 + (1 - k) * .1);
  c.fillStyle = 'rgba(0,0,0,.45)'; c.fillRect(-250, 10, 520, 120); c.fillStyle = '#f2ead6'; c.fillRect(-260, 0, 520, 120); c.lineWidth = 5; c.strokeStyle = INK; c.strokeRect(-260, 0, 520, 120); c.fillStyle = '#b8322a'; c.fillRect(-260, 0, 520, 18);
  txt(c, label, 0, 66, 54, '#231a14', { max: 480 }); c.fillStyle = '#6a4a2a'; c.beginPath(); c.arc(0, -4, 10, 0, 7); c.fill(); c.restore(); };
// ================================================================ ГЛ. 0 ================================================================
const HOF = LOC['L06-hunt-office'], CF = LOC['L15-comex-floor'], TF = LOC['L19-tiffany'], TX = LOC['L01-texas30'], HL = LOC['L03-hl-office'], VT = LOC['L07-vault'],
  SM = LOC['L12-smelter'], CB = LOC['L16-comex-board'], RG = LOC['L17-ring'], BC = LOC['L20-boca'];
// Банкер за столом офиса: кисти шире корпуса и на столешнице (у разметки кисти внутри силуэта — их не было видно)
export const BUNKER_DESK = [[858, 626], [992, 626]];   // = разметка hands desk (plates.json, правка посадки 2026-11-26)
export const bunkerDesk = (o = {}) => sit(HOF.L, 'bunker', 'desk', { hands: BUNKER_DESK, light: [.6, -.8], ...o });
// стопка бумаг/папок на столе офиса (экран — через V у 2,5D)
const deskPapers = (c, V, n = 5, P = [1120, 628]) => { const v = V(P), S = toS(v, P); for (let i = 0; i < n; i++) { c.save(); c.translate(S[0] + (i % 2 ? 6 : -4) * v.k, S[1] - i * 7 * v.k); c.scale(1, .42); c.rotate(.08 * (i % 3 - 1));
  c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(-60 * v.k + 4, -40 * v.k + 6, 120 * v.k, 80 * v.k); c.fillStyle = i % 2 ? '#efe7d4' : '#e4dcc6'; c.fillRect(-60 * v.k, -40 * v.k, 120 * v.k, 80 * v.k); c.lineWidth = 2; c.strokeStyle = INK; c.strokeRect(-60 * v.k, -40 * v.k, 120 * v.k, 80 * v.k); c.restore(); } };

export const SHOTS = {
  "0|In one day": numCard('−50%', 'day', 'IN ONE DAY · MARCH 27, 1980'),   // T-number ядра стоял готовым с первого кадра — своя карточка: впечатывается/досчитывает на слове
  "0|about a million dollars": numCard('', 'million', 'PER MINUTE · BY SOME ACCOUNTS', { count: 1000000, pre: '$', cd: .55 }),   // T-number ядра стоял готовым с первого кадра — своя карточка: впечатывается/досчитывает на слове
  // #7 ОБЩИЙ офис Хантов (2,5D наезд): Банкер за столом, Херберт у стола жмёт калькулятор; на «tried» Банкер откидывается с ухмылкой
  '0|Two brothers from Texas': x => { const { t } = x, L = HOF.L, c3 = mv(x, L, 'pushIn', { u0: .05, u1: .5, kind: 'push', su: .3 }), tt = wt(x, 'tried');
    const B = bunkerDesk({ keys: ex(x, 'calm', 'smug', 'tried') }); if (t > tt - .1) { B.R = reach(t, tt, [1000, 470], { from: BUNKER_DESK[1], come: .25 }); B.look = [.2, -.1]; }
    const Hb = { ...up(L, 'herbert', 'frontR', { facing: -1, keys: [[0, 'calm']], heldL: PR.calculator, look: [-.2, .3] }), at: [1420, 920], fs: L.fsAt(920) };
    Hb.L = { k: 1, to: rel(Hb, 95, 505) }; Hb.R = { k: 1, to: [rel(Hb, 135, 512)[0] + 8 * Math.sin(t * 22), rel(Hb, 135, 512)[1] + 5 * Math.abs(Math.sin(t * 11))] };   // жмёт клавиши
    scene(x, L, c3, { cast: [B, Hb], over: (c, r) => onDesk(c, r[0], { R: t < tt - .1 }) }); },
  // #8 офис: календарь на стене — листки JAN → FEB → MAR 1980 (шаблон T-year ядра в рамке на стене), облёт стола
  '0|And for a few weeks in 1980': x => { const L = HOF.L, c3 = mv(x, L, 'orbitR', { u0: .4, u1: .8, su: .2 });
    const B = bunkerDesk({ keys: [[0, 'smug']], look: [.5, -.2] }), Hb = up(L, 'herbert', 'frontL', { dx: 60, facing: 1, heldL: PR.calculator, look: [.6, -.3] }); Hb.L = { k: 1, to: rel(Hb, 95, 505) };
    scene(x, L, c3, { cast: [B, Hb], back: (c, V) => { const v = V([420, 480], 9.6); calendar(c, x, toS(v, [420, 428]), 140 * v.k, ['JAN 1980', 'FEB 1980', 'MAR 1980'], wt(x, '1980')); }, over: (c, r) => onDesk(c, r[0]) }); },
  // #9 ВСТАВКА зал COMEX: ЭЛТ-монитор котировок на стойке крупно, на нём график серебра (хук: взлёт) и «$50 · JAN 1980» (шаблон ядра)
  '0|it looked like they were winning': x => { insetPlate(x, CF, [1000, 520, 1.45], { dx: 30, dk: .06, over: c => { vignette(c, .5); crt(c, x, [W / 2 + 20, H / 2 + 60], 1420, { a: -.015 }); } }); },
  // #10 ОБЩИЙ зал COMEX, проезд (→3D comex/hook; здесь — 2D-запас): тикеты, табло, толпа; MARCH 27, 1980 — подпись ядра
  '0|March twenty-seventh': x => { const { t } = x, L = CF.L, v = fvTravel(x, L, 'travelL', 'hall');
    const Br = up(L, 'broker80', 'front', { facing: 1, keys: [[0, 'shock']], look: [.3, -.3] }); walkTo(Br, L, t, [[900, 1000], [1060, 990]], .1, x.d);
    scene(x, L, v, { cast: [Br, up(L, 'crowd80', 'pitL', { i: 0, keys: [[0, 'worried']] }), up(L, 'crowd80', 'pitC', { i: 1, keys: [[0, 'shock']], R: { k: 1, to: [790, 560] } }), up(L, 'crowd80', 'pitR', { i: 3, facing: -1, keys: [[0, 'worried']] })] }); },
  // #11 ОБЩИЙ Пятая авеню 1980: жёлтое такси проезжает, прохожие; NEW YORK · 1980 — подпись ядра
  '0|New York.': x => { const { t } = x, L = TF.L, v = fvTravel(x, L, 'facade', [960, 520, 1.15], { dk: .04 });
    const q1 = up(L, 'queue80', 'curb', { i: 3, facing: 1, keys: [[0, 'calm']] }); walkTo(q1, L, t, [[620, 900], [820, 905]], 0, x.d + .4);
    const q2 = up(L, 'queue80', 'winR', { i: 1, facing: -1, view: 'threeQuarter', keys: [[0, 'calm']], look: [-.4, 0] });
    scene(x, L, v, { cast: [q1, q2], back: c => TF.plane(c, v, 'sign', (q, w, h) => { q.fillStyle = '#2a1a10'; q.fillRect(0, 0, w, h); txt(q, 'FIFTH AVENUE JEWELERS', w / 2, h * .55, h * .5, '#e8c878', { font: SERIF, max: w * .9 }); }), items: [{ y: 1060, draw: c => taxi(c, toS(v, [lerp(-420, 2300, clamp(t / (x.d + .5))), 975]), 1.25 * v.k) }] }); },
  // #12 ОБЩИЙ зал COMEX, проезд сквозь толпу (→3D comex/hook; 2D-запас): на «floor» табло SILVER загорается янтарным
  '0|The silver trading floor': x => { const { t } = x, L = CF.L, v = fvTravel(x, L, 'hall', 'travelR'), tf = wt(x, 'floor');
    const on = t < tf ? 0 : t < tf + .05 ? 1 : t < tf + .1 ? .3 : 1;
    scene(x, L, v, { cast: [up(L, 'crowd80', 'pitC', { i: 1, keys: [[0, 'worried']] }), up(L, 'crowd80', 'pitR', { i: 5, facing: -1, keys: ex(x, 'calm', 'shock', 'floor'), look: [0, -.5] }),
      up(L, 'clerk80', 'aisle', { facing: -1, keys: [[0, 'stone']] })], back: c => { if (on > 0) board(c, CF, v, [['SILVER', '#ffc860', on]]); } }); },
  // #13 ВСТАВКА табло зала: на «falling» SILVER $21.62 ▼, на «half» цифры перещёлкиваются $10.80; руки толпы вверх
  '0|The price of silver is falling': x => { const { t } = x, L = CF.L, v = fv(x, L, [1050, 470, 1.55], { dk: .04 }), tf = wt(x, 'falling'), th = wt(x, 'half');
    const flip = t >= th && t < th + .2 ? Math.floor((t - th) * 30) % 2 : 0, price = t < th ? '$21.62 ▼' : flip ? '$1█.██' : '$10.80 ▼';
    scene(x, L, v, { over: c => { if (t > th) item(c, 'papers', [W * .5, H * 1.02 - 160 * ez(t, th, .6)], 1.1, (t - th) * 2); }, back: c => board(c, CF, v, [['SILVER $/OZ', '#ffc860'], [t < tf ? '$21.62' : price, t < tf ? '#ffc860' : '#ff6a4a']], { red: t > th ? .5 * Math.exp(-(t - th) * 3) : 0 }) }); },
  // #15 КРУПНО брокер у телефонов кабинки: трубка у уха, на «ringing» трубки на стойке подпрыгивают
  '0|Phones are ringing': x => { const { t } = x, L = CF.L, v = fv(x, L, [420, 700, 1.6], { dx: 20, dk: .05 }), tr = wt(x, 'ringing');
    const B = phoneUp(up(L, 'broker80', 'boothL', { dx: 60, facing: 1, keys: ex(x, 'worried', 'shock', 'ringing'), sp: '' }), 'L');
    B.R = reach(t, tr + .1, rel(B, 230, 560), { come: .2 });
    scene(x, L, v, { cast: [B], items: [{ y: 2000, draw: c => { [[300, 790, .2], [160, 548, .09], [262, 548, .09]].forEach(([px, py, sc], i) => { const S = toS(v, [px, py]), rg = t > tr - .03 ? Math.abs(Math.sin((t - tr) * 40 + i)) : 0;
      ringer(c, [S[0], S[1] - rg * 22 * sc * 4 * v.k], sc * v.k, rg); }); } }] }); },
  // #16 ОБЩИЙ брокеры бегут (→3D comex/hook; 2D-запас): на «running» бумаги взлетают над ямой
  '0|Brokers are running': x => { const { t } = x, L = CF.L, v = fv(x, L, 'hall', { dx: -40, dk: .06 }), tr = wt(x, 'running');
    const runner = (i, spot, a, b) => walkTo(up(L, i == null ? 'broker80' : 'crowd80', spot, { i, keys: [[0, 'shock']] }), L, t, [a, b], 0, x.d + .3, { stride: 230, lean: .1 });
    scene(x, L, v, { cast: [runner(null, 'aisle', [1350, 900], [880, 930]), runner(2, 'mid', [1450, 760], [1050, 770]), runner(5, 'far', [900, 640], [1250, 640])],
      over: c => { if (t > tr - .05) item(c, 'papers', [toS(v, [700, 700])[0], toS(v, [700, 700])[1] - 260 * ez(t, tr - .05, .5)], .9 * v.k, (t - tr) * 2); } }); },
  // #17 СРЕДНИЙ братья за столом НОЧЬЮ (ночной плейт, 2,5D кран вниз): гора бумаг; Херберт с калькулятором тревожно
  '0|And the two richest buyers': x => { const { t } = x, L = HOF.L, c3 = mv(x, L, 'craneDown', { u0: .1, u1: .55, su: .25 }), tr = wt(x, 'richest');
    const B = bunkerDesk({ keys: [[0, 'stone']], look: [-.3, .2] }), Hb = { ...up(L, 'herbert', 'frontR', { facing: -1, keys: ex(x, 'calm', 'worried', 'richest'), heldL: PR.calculator, look: [-.3, .3] }), at: [1460, 900], fs: L.fsAt(900) };
    Hb.L = { k: 1, to: rel(Hb, 95, 505) }; Hb.R = { k: 1, to: [rel(Hb, 135, 512)[0] + 7 * Math.sin(t * 19), rel(Hb, 135, 512)[1] + 4 * Math.abs(Math.sin(t * 13))] };
    if (t > tr) B.L = reach(t, tr + .3, [870, 560], { from: BUNKER_DESK[0], hold: .5 });   // Банкер трёт лоб
    scene(x, L, c3, { night: true, cast: [B, Hb], items: [{ z: 8.0, draw: (c, r, V) => deskPapers(c, V, 7) }], over: (c, r) => onDesk(c, r[0], { L: !(t > tr) }) }); },
  // #18 ВСТАВКА пустой бумажник на столе ночью: рука Херберта раскрывает его, на «cash» вылетает моль; штамп NO CASH — рука Банкера
  '0|just ran out of cash': x => { const { t } = x, tc = wt(x, 'cash');
    insetPlate(x, HOF, [900, 560, 1.4], { desk: WOOD.hunt, night: true, dk: .06, over: c => { vignette(c, .55); const op = ez(t, .1, .4);
      wallet(c, [W / 2 - 60, H * .6], 1.6, op, t - tc);
      const hx = W / 2 - 60 - 600, hy = H * .6 + lerp(40, 0, op) * 2.3; armTo(c, hero('herbert'), [hx + 30, hy], [hx - 520, H + 420], 3.2, { grip: 'pinch', side: -1, lit: 'auto' });
      stamp(c, x, hero('bunker'), 'NO CASH', [W / 2 - 60 - 360, H * .6 + 20], tc + .15, { w: 500, a: -.12 }); } }); },
  // #19 КРУПНО брокер кричит, клерк невозмутим; на «losing» табло мигает красным (BY SOME ACCOUNTS — подпись ядра)
  '0|By some accounts, they were losing': x => { const { t } = x, L = CF.L, v = fv(x, L, [1060, 560, 1.6], { dx: -25, dk: .05 }), tl = wt(x, 'losing');
    const B = up(L, 'broker80', 'front', { dx: 80, facing: 1, keys: ex(x, 'worried', 'shock', 'losing'), sp: '', mouth: t > tl - .1 ? 'O' : undefined });
    B.R = reach(t, tl, rel(B, 170, 760), { hold: .6 }); const Cl = up(L, 'clerk80', 'aisle', { facing: -1, keys: [[0, 'stone']], look: [-.3, 0] });
    const red = t > tl ? (Math.floor((t - tl) * 8) % 2 ? .25 : .9) : 0;
    scene(x, L, v, { cast: [B, Cl], back: c => board(c, CF, v, [['SILVER', '#ffc860'], ['▼ ▼ ▼', '#ff6a4a', t > tl ? 1 : 0]], { red }) }); },
  // #21 СРЕДНИЙ брокер мечется к клерку у стойки (лицо shock), клерк невозмутим
  '0|BROKER: Where are the Hunts': x => { const { t } = x, L = CF.L, v = fv(x, L, [1080, 590, 1.45], { dx: 30, dk: .06 });
    const B = up(L, 'broker80', 'front', { facing: 1, keys: [[0, 'shock']] }); walkTo(B, L, t, [[820, 1000], [960, 990]], 0, .75, { stride: 200, lean: .08 }); spread(B, t, .6, 240, 600);
    scene(x, L, v, { cast: [B, up(L, 'clerk80', 'aisle', { facing: -1, keys: [[0, 'stone']], look: [-.4, .1] })] }); },
  // #22 КРУПНО клерк: на «Broke» поправляет очки (кисть к лицу и обратно), брокер в кадре
  '0|CLERK: Broke.': x => { const { t } = x, L = CF.L, v = fv(x, L, [1150, 540, 1.6], { dx: 15, dk: .05 }), tb = wt(x, 'broke', .02);
    const Cl = up(L, 'clerk80', 'aisle', { facing: -1, keys: [[0, 'stone']] }); Cl.R = reach(t, tb + .12, rel(Cl, 40, 720), { hold: .25, come: .14 });
    scene(x, L, v, { cast: [up(L, 'broker80', 'front', { dx: 90, facing: 1, keys: [[0, 'surprised']], look: [.3, -.1] }), Cl] }); },
  // #23 СРЕДНИЙ брокер машет на табло: на «mountain» разводит руки
  '0|BROKER: They own a mountain': x => { const { t } = x, L = CF.L, v = fv(x, L, [1010, 570, 1.5], { dx: -30, dk: .05 }), tm = wt(x, 'mountain');
    const B = up(L, 'broker80', 'front', { dx: 60, facing: 1, keys: ex(x, 'worried', 'shock', 'mountain') }); spread(B, t, tm, 230, 700, 1);
    scene(x, L, v, { cast: [B, up(L, 'clerk80', 'aisle', { facing: -1, keys: [[0, 'calm']], look: [-.3, 0] })] }); },
  // #24 КРУПНО клерк ставит печать на бланк на планшете (своей рукой), брокер в кадре: на «problem» — оттиск PROBLEM
  "0|CLERK: That's the problem": x => { const { t } = x, L = CF.L, v = fv(x, L, [1120, 540, 1.6], { dx: 20, dk: .05 }), tp = wt(x, 'problem');
    const Cl = up(L, 'clerk80', 'aisle', { facing: -1, keys: ex(x, 'stone', 'smug', 'problem') }), pad = rel(Cl, 120, 480);
    Cl.L = { k: 1, to: [pad[0] + 30, pad[1] + 20] }; const pr = A.press(t, { t0: tp, at: [pad[0], pad[1] - 4], fs: Cl.fs, come: .3, hold: .12, away: .3 }); Cl.R = { k: pr.k, to: pr.to }; Cl.heldR = stampTool({ pad: 60 });
    scene(x, L, v, { cast: [up(L, 'broker80', 'front', { dx: 90, facing: 1, keys: [[0, 'worried']] }), Cl], items: [{ y: 2000, draw: (c, r) => { const S = toS(v, pad), k = Cl.fs * v.k;
      c.save(); c.translate(S[0], S[1]); c.scale(1, .55); c.fillStyle = '#7a5a3a'; c.fillRect(-90 * k, -60 * k, 180 * k, 120 * k); c.fillStyle = '#f2ecdc'; c.fillRect(-80 * k, -50 * k, 160 * k, 100 * k); c.restore();
      if (pr.mark) stampMark(c, [S[0], S[1] - 2], 150 * k, 'SOLD', 1, -.1, RED); } }] }); },
  // #26 ОБЩИЙ вышки на закате (номер 1/5 — ядро): Х. Л. Хант на дороге; на «oil» из вышки бьёт нефть
  '0|why a family of oil billionaires': x => { const { t } = x, L = TX.L, v = fvTravel(x, L, [880, 620, 1.3], [880, 640, 1.5], { ease: E.outCubic }), to = wt(x, 'oil');
    const Hn = up(L, 'hl30', 'near', { dx: 420, dy: -10, facing: -1, view: 'threeQuarter', keys: ex(x, 'calm', 'smug', 'oil'), look: [-.6, -.5] });
    scene(x, L, v, { flat: true, cast: [Hn], items: [{ y: 701, draw: c => gusher(c, toS(v, [560, 700]), toS(v, [560, 170]), v.k, t - to + .03) }] }); },
  // #27 СРЕДНИЙ Х. Л. Хант за столом (60-е): кладёт купюру, на «trusting» сам бьёт по ней штампом NO TRUST
  '0|stopped trusting money': x => { const { t } = x, L = HL.L, v = fv(x, L, [940, 520, 1.55], { dx: 20, dk: .06 }), tt = wt(x, 'trusting');
    const Hn = sit(L, 'hl60', 'desk', { hands: [[800, 630], [1080, 630]], keys: ex(x, 'calm', 'annoyed', 'trusting'), look: [.1, .5] }), BP = [1000, 620];
    const pr = A.press(t, { t0: tt, at: [BP[0] + 20, BP[1] - 4], fs: Hn.fs, come: .32, hold: .12, away: .35, from: [1080, 630], to: [1080, 630] }); Hn.R = { k: pr.k, to: pr.to }; Hn.heldR = stampTool({ pad: 120 });
    scene(x, L, v, { cast: [Hn], over: (c, r) => { const S = toS(v, BP); billAt(c, S, 190 * v.k * .7, -.05); if (pr.mark) stampMark(c, [S[0], S[1]], 140 * v.k * .8, 'NO TRUST', 1, -.12, RED, { pad: true });
      onDesk(c, r[0], { heldR: Hn.heldR }); } }); },
  // #28 ОБЩИЙ хранилище, проезд (→3D vault; 2D-запас): Херберт с калькулятором в проходе; ярлык ≈ 200,000,000 OZ на «million»
  '0|how they piled up': x => { const { t } = x, L = VT.L, v = fvTravel(x, L, 'aisle', [960, 560, 1.6]), tm = wt(x, 'million');
    const Hb = up(L, 'herbert', 'rackL', { facing: 1, heldL: PR.calculator, keys: ex(x, 'calm', 'surprised', 'million'), look: [.2, -.3] }); Hb.L = { k: 1, to: rel(Hb, 95, 505) };
    scene(x, L, v, { cast: [Hb] }); },
  // #29 ОБЩИЙ бабушка у тигля (номер 3/5 — ядро; 2,5D наезд): замах, на «spoons» ложка летит из её руки в тигель
  '0|why grandmas across America': x => { const { t } = x, L = SM.L, c3 = mv(x, L, 'pushIn', { u0: .1, u1: .6, kind: 'push', su: .3, z: 1.25, zx: 120, zy: 60 }), ts = wt(x, 'spoons');
    const G = up(L, 'grandma80', 'frontL', { dx: 380, dy: -20, facing: 1, keys: ex(x, 'annoyed', 'stone', 'spoons') });
    const rel0 = ts - .12, hold = rel(G, 90, 520), top = rel(G, 190, 760);
    G.R = A.hand(t, [[0, hold], [rel0 - .35, top], [rel0, rel(G, 260, 700)], [rel0 + .4, null]]); if (t < rel0) G.heldR = PR.heldSpoon;
    const Wk = up(L, 'worker5', 'frontL', { i: 0, dx: -40, facing: 1, keys: [[0, 'calm']], look: [.4, .1] });
    scene(x, L, c3, { cast: [G, Wk], over: (c, r, V) => { if (t >= rel0) { const g = r[0]; const Q = L.quad('crucible'), C0 = [(Q[0][0] + Q[2][0]) / 2, (Q[0][1] + Q[2][1]) / 2 - 10];
      const vC = V(C0, 10.1), Ct = toS(vC, C0), from = g ? g.hr : Ct, k = clamp((t - rel0) / .5);
      if (k < 1) { const X = lerp(from[0], Ct[0], k), Y = lerp(from[1], Ct[1], k) - Math.sin(Math.PI * k) * 220; c.save(); c.translate(X, Y); c.rotate(k * 9); item(c, 'spoon', [0, 0], .22, t); c.restore(); }
      else { const gl = Math.exp(-(t - rel0 - .5) * 2.5); c.save(); c.globalCompositeOperation = 'lighter'; const gg = c.createRadialGradient(Ct[0], Ct[1], 0, Ct[0], Ct[1], 220 * vC.k); gg.addColorStop(0, `rgba(255,200,90,${(.7 * gl).toFixed(3)})`); gg.addColorStop(1, 'rgba(255,140,40,0)'); c.fillStyle = gg; c.fillRect(0, 0, W, H); c.restore(); } } } }); },
  // #30 ОБЩИЙ совет COMEX (номер 4/5; 2,5D проезд): на «rules» Бриммер своей рукой бьёт штамп NEW RULES по столу
  '0|how the exchange changed the rules': x => { const { t } = x, L = CB.L, v = fv(x, L, [1320, 560, 1.6], { dx: -40, dk: .05 }), tr = wt(x, 'rules');
    const Bm = sit(L, 'brimmer', 'head', { keys: ex(x, 'stone', 'annoyed', 'rules'), view: 'threeQuarter', facing: -1, sp: '' }), SP0 = [1560, 600];
    const pr = A.press(t, { t0: tr, at: SP0, fs: Bm.fs, come: .3, hold: .14, away: .35, from: L.hands('head').L.to, to: L.hands('head').L.to }); Bm.L = { k: pr.k, to: pr.to }; Bm.heldL = stampTool({ pad: 130 });
    const mem = [['banker', 'b3', null, 'stone'], ['trader80', 'b4', null, 'worried'], ['congress80', 'b5', 0, 'annoyed']].map(([n, s, i, f]) => sit(L, n, s, { i, keys: ex(x, f, 'surprised', 'rules', -.1), look: [.6, 0] }));
    scene(x, L, v, { cast: [...mem, Bm], over: c => { if (pr.mark) stampMark(c, toS(v, SP0), 200, 'NEW RULES', 1, -.1, RED, { pad: true }); } }); },
  // #31 ОБЩИЙ ринг-метафора: на «game» рефери шагает между Банкером и трейдером, руки в стороны
  '0|in the middle of the game': x => { const { t } = x, L = RG.L, v = fv(x, L, [960, 560, 1.6], { dk: .04 }), tg = wt(x, 'game');
    const R = up(L, 'referee', 'center', { dy: -10, keys: ex(x, 'calm', 'stone', 'game'), view: 'front' }); R.pose = { dy: -14 * Math.sin(Math.PI * clamp((t - tg + .3) / .4)) }; spread(R, t, tg, 300, 560, 1);
    scene(x, L, v, { cast: [up(L, 'bunker', 'refL', { dx: -40, facing: 1, keys: [[0, 'annoyed']] }), up(L, 'trader80', 'refR', { dx: 40, facing: -1, keys: [[0, 'worried']] }), R] }); },
  // #32 ОБЩИЙ банкиры за столом Бока-Ратон (номер 5/5; 2,5D наезд): на «saving» банкир протягивает Банкеру чек $1.1 BILLION — кисть доходит до кисти
  '0|and why the people they fought': x => { const { t } = x, L = BC.L, c3 = mv(x, L, 'pushIn', { u0: .1, u1: .55, kind: 'push', su: .35, z: 1.35, zx: 40, zy: 80 }), ts = wt(x, 'saving');
    const Bk = sit(L, 'banker', 'b3', { keys: ex(x, 'stone', 'smile', 'saving'), view: 'threeQuarter', facing: 1, look: [.5, 0] }), Bu = sit(L, 'bunker', 'b4', { keys: ex(x, 'stone', 'surprised', 'saving', -.1), view: 'threeQuarter', facing: -1, look: [-.5, .1] });
    const mid = [978, 612]; Bk.R = reach(t, ts, mid, { from: L.hands('b3').R.to, come: .45 }); Bu.L = reach(t, ts + .15, [mid[0] + 8, mid[1] + 2], { from: L.hands('b4').L.to, come: .4 });
    const cast = [sit(L, 'congress80', 'b5', { i: 1, keys: [[0, 'stone']], look: [-.4, 0] }), sit(L, 'banker', 'b2', { keys: [[0, 'calm']], look: [.4, 0], C: hero('aide80') }), Bk, Bu];
    scene(x, L, c3, { cast, over: (c, r, V) => { const bk = r[3]; if (!bk) return; const v = V(mid, 8.7), k = v.k * .42; c.save(); c.translate(bk.hr[0], bk.hr[1] - 10); c.rotate(-.06); c.scale(k * 1.4, k * 1.4); item(c, 'check', [60, -20], .55, t); c.restore(); } }); },
  // #33 ОБЩИЙ вышки, пыльная дорога (BUT-акцент): из пыли проступает фигура в шляпе — Х. Л. Хант выходит на нас
  '0|But first': x => { const { t } = x, L = TX.L, v = fv(x, L, [1000, 700, 1.5], { dk: .08, dy: 10, ease: E.outCubic }), tf = wt(x, 'family');
    const Hn = up(L, 'hl30', 'road', { facing: -1, view: 'front', keys: [[0, 'stone']] }); walkTo(Hn, L, t, [[1060, 860], [1000, 990]], .1, x.d, { view: 'front', keepView: true });
    const dust = .55 * clamp(1 - ez(t, tf - .6, 1.4));
    scene(x, L, v, { flat: true, cast: [Hn], over: c => { if (dust <= 0) return; c.save(); for (let i = 0; i < 9; i++) { const S = toS(v, [700 + i * 90 + 60 * Math.sin(t + i), 1050 + 10 * Math.cos(t * 1.3 + i)]);
      const g = c.createRadialGradient(S[0], S[1], 0, S[0], S[1], 140 * v.k); g.addColorStop(0, `rgba(226,170,110,${(.42 * dust).toFixed(3)})`); g.addColorStop(1, 'rgba(226,170,110,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H); } c.restore(); } }); },
};
// фонтан нефти из скважины (экран): base — устье, top — верх струи, k — масштаб, u — время от удара (с)
export function gusher(c, base, top, k, u) { if (u <= 0) return; const rise = E.outCubic(clamp(u / .4)), h = (base[1] - top[1]) * rise, X = base[0], Y = base[1], T0 = [X, Y - h];
  c.save(); c.lineJoin = 'round'; c.lineCap = 'round';
  // струя: тёмная колонна с бликом, расширяется кверху, колышется
  const col = (dx0, w0, w1) => { c.beginPath(); for (let i = 0; i <= 14; i++) { const q = i / 14, wob = 6 * k * Math.sin(u * 11 + q * 6); c.lineTo(X + dx0 - lerp(w0, w1, q) * k + wob, Y - h * q); }
    for (let i = 14; i >= 0; i--) { const q = i / 14, wob = 6 * k * Math.sin(u * 11 + q * 6); c.lineTo(X + dx0 + lerp(w0, w1, q) * k + wob, Y - h * q); } c.closePath(); };
  col(0, 9, 26); const g = c.createLinearGradient(X - 26 * k, 0, X + 26 * k, 0); g.addColorStop(0, '#0e0907'); g.addColorStop(.45, '#3a2616'); g.addColorStop(.6, '#5a3c22'); g.addColorStop(1, '#0e0907');
  c.fillStyle = g; c.fill(); c.lineWidth = 2.5 * k; c.strokeStyle = '#0a0605'; c.stroke();
  // шапка-зонт наверху и завесы, падающие по дуге в стороны
  if (u > .25) { const sp = clamp((u - .25) / .5); c.fillStyle = '#1a110b'; c.beginPath(); c.ellipse(T0[0], T0[1], (40 + 50 * sp) * k, (18 + 10 * sp) * k, 0, 0, 7); c.fill();
    for (const sd of [-1, 1]) for (let j = 0; j < 4; j++) { const r = (60 + j * 34) * k * sp, d0 = (90 + j * 60) * k * sp; c.strokeStyle = `rgba(22,14,9,${(.85 - j * .15).toFixed(2)})`; c.lineWidth = (10 - j * 1.5) * k;
      c.beginPath(); c.moveTo(T0[0] + sd * 20 * k, T0[1]); c.quadraticCurveTo(T0[0] + sd * r, T0[1] - 30 * k * sp, T0[0] + sd * (r + 20 * k), T0[1] + d0); c.stroke(); }
    // капли — вытянутые, падают
    c.fillStyle = '#1a110b'; for (let i = 0; i < 26; i++) { const a = hash01(i) * 2 - 1, life = 1, q = ((u - .25) * .8 + hash01(i + 7)) % life, px = T0[0] + a * (150 + 60 * hash01(i + 2)) * k * Math.min(1, q * 2.5), py = T0[1] - 40 * k * Math.sin(Math.PI * Math.min(1, q * 2)) + 520 * k * q * q;
      c.save(); c.translate(px, py); c.rotate(Math.atan2(1, a * .6)); c.beginPath(); c.ellipse(0, 0, 3.5 * k, 9 * k, 0, 0, 7); c.fill(); c.restore(); } }
  // лужа у устья
  c.fillStyle = 'rgba(16,10,7,.85)'; c.beginPath(); c.ellipse(X, Y + 4 * k, (30 + 60 * clamp(u / 1.5)) * k, (8 + 12 * clamp(u / 1.5)) * k, 0, 0, 7); c.fill(); c.restore(); }
// раскрытый кожаный бумажник сверху (экран): центр P, масштаб s, op — раскрыт 0..1, u — время от «cash» (моль вылетает)
export function wallet(c, P, s, op = 1, u = -1) { c.save(); c.translate(P[0], P[1]); c.scale(s, s); c.lineJoin = 'round'; const half = (sd) => { c.save(); c.scale(sd, 1);
    c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.roundRect(14, -116, 300, 250, 26); c.fill();
    const g = c.createLinearGradient(0, -120, 0, 120); g.addColorStop(0, '#8a5634'); g.addColorStop(1, '#5a3420'); c.fillStyle = g; c.beginPath(); c.roundRect(4, -126, 300 * (sd < 0 ? lerp(.3, 1, op) : 1), 250, 26); c.fill(); c.lineWidth = 6; c.strokeStyle = INK; c.stroke();
    c.strokeStyle = '#c8a070'; c.setLineDash([12, 9]); c.lineWidth = 3; c.beginPath(); c.roundRect(20, -110, 268 * (sd < 0 ? lerp(.3, 1, op) : 1), 218, 18); c.stroke(); c.setLineDash([]);
    if (sd > 0) { for (let i = 0; i < 3; i++) { c.fillStyle = '#4a2a16'; c.beginPath(); c.roundRect(40, -80 + i * 62, 230, 46, 8); c.fill(); c.lineWidth = 3; c.strokeStyle = '#2a1608'; c.stroke(); } }
    else { c.fillStyle = '#3a2010'; c.beginPath(); c.roundRect(30, -96, 250 * lerp(.3, 1, op), 180, 14); c.fill(); }   // пустой отдел для купюр
    c.restore(); };
  half(-1); half(1); c.fillStyle = '#3a2010'; c.fillRect(-6, -126, 12, 250);
  if (u > 0) { const k = clamp(u / 1.2), mx = -120 + 200 * k + 30 * Math.sin(u * 7), my = -40 - 360 * k; c.save(); c.translate(mx, my); c.rotate(Math.sin(u * 9) * .3); c.fillStyle = '#d8c8a8';
    for (const sd of [-1, 1]) { c.beginPath(); c.ellipse(sd * 24, -4 - 12 * Math.abs(Math.sin(u * 22)), 28, 15, sd * .5, 0, 7); c.fill(); c.lineWidth = 3; c.strokeStyle = INK; c.stroke(); } c.fillStyle = '#5a4a3a'; c.beginPath(); c.ellipse(0, 0, 10, 22, 0, 0, 7); c.fill(); c.restore(); }
  c.restore(); }
// звонящий дисковый телефон (экран): P — центр, s — масштаб, rg — дрожь 0..1
export function ringer(c, P, s, rg = 0) { c.save(); c.translate(P[0], P[1]); c.rotate(rg * .05 * Math.sin(P[0])); item(c, 'phone', [0, 0], s, rg > 0 ? 1.3 : 3.3); c.restore(); }
// жёлтое такси 70-х (экран): P — центр низа, s — масштаб
export function taxi(c, P, s) { c.save(); c.translate(P[0], P[1]); c.scale(s, s); c.lineJoin = 'round';
  c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.ellipse(0, 6, 330, 26, 0, 0, 7); c.fill();
  c.fillStyle = '#f2c230'; c.beginPath(); c.moveTo(-320, -20); c.lineTo(-300, -110); c.lineTo(-160, -120); c.lineTo(-110, -200); c.lineTo(130, -200); c.lineTo(190, -120); c.lineTo(310, -110); c.lineTo(325, -20); c.closePath(); c.fill(); c.lineWidth = 7; c.strokeStyle = INK; c.stroke();
  c.fillStyle = '#9ab4c8'; c.beginPath(); c.moveTo(-95, -125); c.lineTo(-60, -185); c.lineTo(5, -185); c.lineTo(5, -125); c.closePath(); c.fill(); c.stroke(); c.beginPath(); c.moveTo(25, -125); c.lineTo(25, -185); c.lineTo(115, -185); c.lineTo(160, -125); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = '#1a1a1e'; c.fillRect(-60, -232, 120, 30); c.strokeRect(-60, -232, 120, 30); txt(c, 'TAXI', 0, -217, 24, '#f2c230', { font: MONO });
  for (const wx of [-200, 200]) { c.fillStyle = '#1a1a1e'; c.beginPath(); c.arc(wx, -10, 52, 0, 7); c.fill(); c.fillStyle = '#9a9aa2'; c.beginPath(); c.arc(wx, -10, 22, 0, 7); c.fill(); }
  c.fillStyle = INK; c.fillRect(-300, -70, 620, 6); c.restore(); }

// поверх кадра (и нативного 3D, и запасного 2D): надписи 3D-планов — рукой или ярлыком (ядро на 3D-планах свои таблички не рисует)
const ovX = (lbl, w) => (ctx, s, t, d) => { const x = { t, s, d }; xMark(ctx, x, hero('moneyman'), [W * .5, lbl === 'RING' ? H * .3 : H * .45], 190, wt(x, w), lbl); };
export const OVER = {
  '0|Two brothers from Texas': lower3('BUNKER & HERBERT HUNT', 'BROTHERS FROM TEXAS', 'brothers', 110),   // #7 своя нижняя треть на слове
  '0|In the next eleven minutes': (c, s, t, d) => { const tm = wt({ s, d }, 'minutes'); bigNum(c, '11:00', W / 2, H * .76, 120, clamp((t - tm) / .2), '#f2a94e'); },   // #25 таймер 11:00 на «minutes»
  '0|Not a ring.': ovX('RING', 'ring'),          // #3 крест маркером по кольцу на «ring»
  '0|Not a coin.': ovX('COIN', 'coin'),          // #4 крест по монете на «coin»
  '0|All of it.': (ctx, s, t, d) => bigNum(ctx, 'ALL OF IT', W / 2, H * .17, 130, clamp((t - .05) / .25), CREAM),   // #5 надпись на «All»
  '0|how they piled up': (ctx, s, t, d) => tag(ctx, '≈ 200,000,000 OZ', [W * .62, H * .2], t, wt({ s, d }, 'million'), { size: 64 }),   // #28 ярлык на «million» (3D и запас)
};
export const SKIP_PROPS = { ...skipAll(Object.keys(SHOTS)), '0|Two brothers from Texas': LOW };
export const FLASH = {};
