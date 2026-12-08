// film/shots/b00_lib.js — помощники постановки битов 0–4 (исполнитель битов 0–4). Только для b00…b04; общие файлы не трогает.
// План = функция (ctx, T, s): T — секунды фильма, s — запись animatic/timing.json (start, end, events[{t}], texts[{t, what}]).
// Время событий — s.events[i].t / s.texts[i].t (слова голоса по words.json), секунд руками нет.
import TM from '../../animatic/timing.json';
import { clamp, lerp, E } from 'engine';
import { BY_NAME } from '../staging/locs.js';
import { stand, sit, onTable, hero, C3, garageLamp } from '../staging/extras.js';
import { toS, W, H } from '../staging/common.js';
import { ytPlayer, reenactFrame, camcorder2005 } from 'engine/templates/ytplayer.js';
import { walkLine } from '../walk_L6.js';
import { person } from '../chars_L6.js';
import { mouth as mouthOf } from '../words.js';
export { clamp, lerp, E, BY_NAME, stand, sit, onTable, hero, C3, garageLamp, toS, W, H, ytPlayer, reenactFrame, camcorder2005, walkLine, person, mouthOf };

export const SH = Object.fromEntries(TM.shots.map(s => [s.n, s]));
export const TAU = Math.PI * 2, INK = '#1a1210', F = 'Verdana, Arial, sans-serif';
export const CH14 = ['Hook & promise', 'PayPal', 'The split', 'Dating site', 'Me at the zoo', 'Pause', 'Takeoff', '100M a day', 'Lawyers', 'All is lost', 'The call', "Denny's", 'The price', 'Elephants'];
// время i-го события / надписи плана (нет — доля плана)
export const ev = (s, i = 0) => s.events[i]?.t ?? s.start + s.dur * (i + 1) / (s.events.length + 2);
export const tt = (s, i = 0) => s.texts[i]?.t ?? ev(s, 0);
export const ramp = (T, t0, d = .35) => E.inOutCubic(clamp((T - t0) / d));
export const out = (T, t0, d = .3) => E.outCubic(clamp((T - t0) / d));
export const env = (T, t0, t1, r = .3) => ramp(T, t0 - r, r) * (1 - ramp(T, t1, r));
export const u01 = (T, s) => clamp((T - s.start) / s.dur);
export const hash01 = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

// ---------- камера (плоский плейт): кадр не выходит за плейт; k ≥ 1 ----------
export const fit = v => { const k = Math.max(1, v.k), hx = 960 / k, hy = 540 / k; return { cx: clamp(v.cx, hx, 1920 - hx), cy: clamp(v.cy, hy, 1080 - hy), k }; };
export const V = (M, name, m = 1, dx = 0, dy = 0) => { const b = M.views[name] || M.views.wide; return { cx: b.cx + dx, cy: b.cy + dy, k: b.k * m }; };
export const vLerp = (a, b, u) => fit({ cx: lerp(a.cx, b.cx, u), cy: lerp(a.cy, b.cy, u), k: Math.exp(lerp(Math.log(a.k), Math.log(b.k), u)) });
// мягкий ход камеры через весь план (ease sine): a -> b
export const glide = (s, T, a, b, e = E.inOutSine) => vLerp(a, b, e(u01(T, s)));
// толчок на слове: к концу ходa плавно + добавка у t0
export const nudge = (v, T, t0, amt = .06) => fit({ ...v, k: v.k * (1 + amt * out(T, t0, .45)) });
export const shake = (ctx, T, t0, amp = 14) => { const d = T - t0; if (d < 0 || d > .45) return; const a = amp * (1 - d / .45); ctx.translate(Math.sin(d * 70) * a, Math.cos(d * 53) * a * .6); };

// ---------- кадр локации ----------
export const L = name => BY_NAME[name];
export const draw = (ctx, name, v, T, o = {}) => BY_NAME[name].draw(ctx, v, T, T, o);
export const night = (ctx, a = .45) => { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = `rgba(16,12,36,${a})`; ctx.fillRect(0, 0, W, H); ctx.restore(); };
export const K = e => [[0, e]];

// ---------- надписи кадра (облик рамки: Verdana, тёплая плашка, тушь) ----------
function plaque(ctx, text, x, y, size, k, o = {}) {
  if (k <= 0) return; ctx.save(); ctx.font = `bold ${size}px ${F}`; const w = ctx.measureText(text).width + size * 1.1, h = size * 1.6, p = 1 + .25 * (1 - E.outCubic(clamp(k)));
  ctx.translate(x, y); ctx.scale(p, p); ctx.globalAlpha = clamp(k * 2.5); ctx.rotate(o.rot || 0);
  const ax = o.align === 'left' ? 0 : -w / 2;
  ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.beginPath(); ctx.roundRect(ax + 8, -h / 2 + 10, w, h, 12); ctx.fill();
  ctx.fillStyle = o.bg || '#ffc66e'; ctx.beginPath(); ctx.roundRect(ax, -h / 2, w, h, 12); ctx.fill(); ctx.lineWidth = Math.max(4, size * .09); ctx.strokeStyle = INK; ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,.3)'; ctx.fillRect(ax + 10, -h / 2 + 8, w - 20, size * .2);
  ctx.fillStyle = o.ink || '#2a1408'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, ax + w / 2, size * .06); ctx.restore();
}
// подпись-имя внизу слева (CHAD HURLEY)
export const nameTag = (ctx, T, text, t0, o = {}) => plaque(ctx, text, o.x ?? 90, o.y ?? 930, o.size ?? 58, (T - t0 + .28) / .28, { align: 'left', ...o });
// крупная надпись (цифра, ключевое слово) по центру/в точке
export const big = (ctx, T, text, t0, o = {}) => plaque(ctx, text, o.x ?? 960, o.y ?? 160, o.size ?? 96, (T - t0 + .28) / .28, o);
// штамп (рамка, наклон)
export function stamp(ctx, T, text, t0, x, y, size = 90, col = '#b03c24', rot = -.1) {
  const k = (T - t0 + .25) / .25; if (k <= 0) return; const p = 1 + .6 * (1 - E.outCubic(clamp(k))); ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(p, p); ctx.globalAlpha = clamp(k * 3);
  ctx.font = `bold ${size}px ${F}`; const w = ctx.measureText(text).width + size * .6; ctx.fillStyle = 'rgba(244,234,210,.88)'; ctx.fillRect(-w / 2, -size * .75, w, size * 1.3);
  ctx.lineWidth = size * .09; ctx.strokeStyle = col; ctx.strokeRect(-w / 2, -size * .75, w, size * 1.3); ctx.fillStyle = col; ctx.textAlign = 'center'; ctx.fillText(text, 0, size * .3); ctx.restore();
}
// листок-календарь на гвозде (год, день): падает сверху и качается на гвозде
export function leaf(ctx, T, text, t0, x, y, s = 1, o = {}) {
  const u = T - t0 + .4; if (u < 0) return; const f = E.outBack ? E.outBack(clamp(u / .4)) : E.outCubic(clamp(u / .4)), sw = Math.sin(u * 5) * Math.exp(-u * 2.2) * .12;
  ctx.save(); ctx.translate(x, lerp(y - 500 * s, y, f)); ctx.rotate(sw); ctx.scale(s, s); const w = 260, h = 230;
  ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.fillRect(-w / 2 + 8, 10, w, h); ctx.fillStyle = '#fbf6ea'; ctx.fillRect(-w / 2, 0, w, h); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.strokeRect(-w / 2, 0, w, h);
  ctx.fillStyle = o.head || '#b03c24'; ctx.fillRect(-w / 2 + 3, 3, w - 6, 56); ctx.fillStyle = '#3a342e'; ctx.beginPath(); ctx.arc(0, 0, 11, 0, TAU); ctx.fill();
  if (o.sub) { ctx.fillStyle = '#fff0cc'; ctx.font = `bold 34px ${F}`; ctx.textAlign = 'center'; ctx.fillText(o.sub, 0, 44); }
  ctx.fillStyle = INK; ctx.textAlign = 'center'; let fs = 110; ctx.font = `bold ${fs}px ${F}`; while (ctx.measureText(text).width > w - 30 && fs > 30) { fs -= 4; ctx.font = `bold ${fs}px ${F}`; }
  ctx.fillText(text, 0, 60 + (h - 60) / 2 + fs * .36); if (o.heart) heart(ctx, w / 2 - 40, h - 36, .5, '#c4384e'); ctx.restore();
}
export function heart(ctx, x, y, s, col) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.beginPath(); ctx.moveTo(0, 40); ctx.bezierCurveTo(-90, -20, -50, -90, 0, -40); ctx.bezierCurveTo(50, -90, 90, -20, 0, 40); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.lineJoin = 'round'; ctx.stroke(); ctx.restore(); }
// перечёркивание красным (полоса растёт за .25 с)
export function strike(ctx, T, t0, x0, y0, x1, y1, w = 22) { const k = out(T, t0, .25); if (k <= 0) return; ctx.save(); ctx.lineCap = 'round'; for (const [lw, col] of [[w + 8, INK], [w, '#c4472d']]) { ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(lerp(x0, x1, k), lerp(y0, y1, k)); ctx.lineWidth = lw; ctx.strokeStyle = col; ctx.stroke(); } ctx.restore(); }

// ---------- рамка «мы представляем»: янтарная рамка во весь кадр ----------
export const reenact = (ctx, T) => { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); reenactFrame(ctx, T, {}); ctx.restore(); };

// ---------- плеер 2005 (тема warm): шкала 14 глав ----------
export const player = (ctx, T, o) => ytPlayer(ctx, T, { theme: 'warm', site: 'ClipBox', chapters: CH14, total: 950, title: 'Me at the zoo', added: 'April 23, 2005', from: 'jawed', ...o });

// ---------- зоопарк: кадр камкордера в окне (w×h) — Карим перед слонами, хобот слона кодом ----------
// cast(x, sc): sc — масштаб плейт(1440)->окно
export function zooVideo(x, w, h, T, o = {}) {
  const M = L('zoo'), im = M.L.A()?.plate; if (!im) return;
  camcorder2005(x, w, h, T, (c, vw, vh) => { const fr = o.freeze != null ? Math.min(T, o.freeze) : T, sx = Math.sin(TAU * .27 * fr) * 6, sy = Math.cos(TAU * .21 * fr) * 4, z = o.zoom || 1;
    const sc = Math.max(vw / 1440, vh / 1080), dw = 1440 * sc, dh = 1080 * sc, ox = (vw - dw) / 2, oy = (vh - dh) * (o.oy ?? .5);   // вписать плейт 4:3 «по покрытию»
    c.save(); c.translate(vw * (o.fx ?? .5) + sx, vh * (o.fy ?? .5) + sy); c.scale(1.04 * z, 1.04 * z); c.translate(-vw * (o.fx ?? .5), -vh * (o.fy ?? .5));
    c.translate(ox, oy); c.drawImage(im, 0, 0, dw, dh); c.scale(sc, sc); trunk(c, o.trunk ? o.trunk(fr) : 0); javedZoo(c, fr, o); c.restore(); if (o.post) o.post(c, vw, vh); }, { date: 'APR 23 2005' });
}
// кадр хука на 0:03.3 (план #1, окно видео во весь кадр, Карим тянется к вольеру, хобот поднят) — для финала бита 14 (#220): zooHook(ctx, T, { trunk: 0..1, point: 0..1 })
export const ZOO_HOOK = { zoom: 1, fx: .5, fy: .5, oy: .5, point: 1, trunk: 1 };
export const zooHook = (ctx, T, o = {}) => { const q = { ...ZOO_HOOK, ...o }; player(ctx, T, { zoom: 1, progress: 3.3 / 950, video: (c, w, h) => zooVideo(c, w, h, T, { zoom: q.zoom, fx: q.fx, fy: q.fy, oy: q.oy, point: () => q.point, trunk: () => q.trunk, arms: q.arms != null ? () => q.arms : undefined }) }); };
// хобот слона (поверх плейта: правый слон, голова около (1120, 400) плейта зоопарка) — u 0 висит, 1 поднят
// правый слон плейта: хобот висит от (1066, 420) до кончика (1100, 605). Нарисованный хобот закрывается заплаткой (тело/песок), поверх — хобот кодом,
// который из висящего положения (u 0) поднимается дугой вверх-влево (u 1)
export function trunk(c, u) { if (u <= .01) return; const b = [1066, 418];
  const c1 = [lerp(1068, 990, u), lerp(520, 390, u)], tip = [lerp(1100, 960, u), lerp(605, 250, u)];
  c.save(); c.beginPath(); c.moveTo(1040, 440); c.lineTo(1096, 440); c.lineTo(1124, 520); c.lineTo(1122, 615); c.lineTo(1074, 615); c.lineTo(1044, 520); c.closePath(); c.clip();
  c.fillStyle = '#8c8789'; c.fillRect(1030, 430, 110, 100); const g = c.createLinearGradient(0, 520, 0, 615); g.addColorStop(0, '#cfa06a'); g.addColorStop(1, '#d9ae74'); c.fillStyle = g; c.fillRect(1030, 522, 110, 100);
  c.fillStyle = '#8c8789'; c.fillRect(1106, 430, 40, 190); c.restore();
  c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
  for (const [w, col] of [[40, '#2a2224'], [31, '#8c8789']]) { c.beginPath(); c.moveTo(b[0], b[1]); c.quadraticCurveTo(c1[0], c1[1], tip[0], tip[1]); c.lineWidth = w; c.strokeStyle = col; c.stroke(); }
  c.lineWidth = 3; c.strokeStyle = 'rgba(40,30,30,.5)'; for (const q of [.45, .6, .75]) { const x = (1 - q) * (1 - q) * b[0] + 2 * q * (1 - q) * c1[0] + q * q * tip[0], y = (1 - q) * (1 - q) * b[1] + 2 * q * (1 - q) * c1[1] + q * q * tip[1]; c.beginPath(); c.arc(x, y, 10, 0, Math.PI); c.stroke(); }
  c.restore(); }
// Карим в кадре камкордера (координаты плейта 1440×1080); o.arms(T) -> 0..1 разведение рук, o.point(T) -> 0..1 рука к вольеру
export function javedZoo(c, T, o = {}) {
  const sp = o.arms ? o.arms(T) : 0, pt = o.point ? o.point(T) : 0;
  person(c, { cx: 960, cy: 540, k: 1 }, T, T, { C: C3().javedPack, at: [430, 1236], fs: 1.12, view: 'front', facing: 1, sp: '', mouth: o.talk && Math.sin(T * 17) > 0 ? 'open' : undefined, keys: K('smile'), look: [.3, 0], seed: 9, shadow: false,
    R: sp > 0 ? { k: sp, fig: [440, -640] } : { k: pt, fig: [330, -560] }, L: { k: sp, fig: [-440, -640] }, light: [-.6, -1], warm: '#fff2c8' });
}

// ---------- ходьба по прямой (walk_L6, стопа в опоре стоит) ----------
export const walker = (M, C, from, to, t0, t1, T, o = {}) => ({ C, ...walkLine(T, { C, from, to, t0, t1, fs: y => M.fsAt(y), view: 'side', ...o }), keys: K('calm'), sp: '', seed: 5, ...o.extra });

// ---------- герой поверх всего кадра (перед маской стола/стойки: стоит у камеры) со светом локации ----------
export const fig = (ctx, M, v, T, o) => person(ctx, v, T, T, { ...M.L.tone(!!o.night), shadow: true, view: 'threeQuarter', facing: 1, keys: K('calm'), sp: undefined, ...o });
// точка кисти по fig-смещению стоящего (координаты плейта)
export const handAt = (o, fx, fy) => [o.at[0] + fx * o.fs, o.at[1] + fy * o.fs];
// лежащий: рисует героя повернутым на -90° вокруг точки (x, y) плейта (голова влево при dir = -1)
export function lying(ctx, v, x, y, dir, fn) { const P = toS(v, [x, y]); ctx.save(); ctx.translate(P[0], P[1]); ctx.rotate(dir * Math.PI / 2); ctx.translate(-P[0], -P[1]); fn(); ctx.restore(); }
// счётчик-итог (табло): str — строка, k — 0..1 появление
export function tally(ctx, str, x, y, k, size = 140) { if (k <= 0) return; ctx.save(); ctx.translate(x, y); const p = 1 + .1 * (1 - E.outCubic(clamp(k))); ctx.scale(p, p); ctx.globalAlpha = clamp(k * 3);
  ctx.font = `bold ${size}px 'Courier New', Courier, monospace`; const w = ctx.measureText(str).width + 120; ctx.fillStyle = '#221c1a'; ctx.beginPath(); ctx.roundRect(-w / 2, -size * .85, w, size * 1.5, 22); ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = '#ffc66e'; ctx.stroke();
  ctx.fillStyle = '#ffc66e'; ctx.textAlign = 'center'; ctx.fillText(str, 0, size * .3); ctx.restore(); }
export const darkBg = ctx => { const g = ctx.createRadialGradient(960, 520, 100, 960, 540, 1100); g.addColorStop(0, '#5a4034'); g.addColorStop(1, '#2a1c18'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); };
// экран ЭЛТ во весь кадр (наезд «в экран»): бежевая рамка, внутри fn(ctx, x, y, w, h)
export function crtFull(ctx, T, fn, o = {}) { ctx.fillStyle = '#1a1210'; ctx.fillRect(0, 0, W, H); ctx.save(); ctx.fillStyle = '#c8b998'; ctx.beginPath(); ctx.roundRect(40, 20, W - 80, H - 40, 60); ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = INK; ctx.stroke();
  const x = 130, y = 90, w = W - 260, h = H - 210; ctx.fillStyle = o.night ? '#0e1a1c' : '#20302e'; ctx.beginPath(); ctx.roundRect(x, y, w, h, 40); ctx.fill(); ctx.stroke(); ctx.save(); ctx.beginPath(); ctx.roundRect(x, y, w, h, 40); ctx.clip(); fn(ctx, x, y, w, h);
  ctx.fillStyle = 'rgba(0,0,0,.12)'; for (let yy = y; yy < y + h; yy += 6) ctx.fillRect(x, yy, w, 2); ctx.restore(); ctx.fillStyle = '#6ad08a'; ctx.beginPath(); ctx.arc(W - 200, H - 60, 12, 0, TAU); ctx.fill(); ctx.restore(); }
// письмо на экране: от кого, строки серым; hi — подсвеченная строка (0..1); plaques — плашки-слова [{ text, at }]
export function mailWin(ctx, T, x, y, w, h, o) { const k = out(T, o.at - .25, .25); ctx.fillStyle = '#2a3a3a'; ctx.fillRect(x, y, w, h); if (k <= 0) return; ctx.save(); ctx.globalAlpha = clamp(k * 2); const s = .9 + .1 * k;
  ctx.translate(x + w / 2, y + h / 2); ctx.scale(s, s); ctx.translate(-w / 2, -h / 2); const X = 120, Y = 60, WW = w - 240, HH = h - 120; ctx.fillStyle = '#e6dcc6'; ctx.fillRect(X, Y, WW, HH); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.strokeRect(X, Y, WW, HH);
  ctx.fillStyle = '#74241a'; ctx.fillRect(X, Y, WW, 70); ctx.fillStyle = '#fff0cc'; ctx.font = `bold 38px ${F}`; ctx.fillText('New Mail', X + 30, Y + 50);
  ctx.fillStyle = INK; ctx.font = `bold 64px ${F}`; ctx.fillText('FROM: ' + o.from, X + 40, Y + 170);
  for (let i = 0; i < (o.n ?? 5); i++) { const yy = Y + 240 + i * 70, hi = i === (o.hiRow ?? 2) ? clamp(o.hi || 0) : 0; if (hi) { ctx.fillStyle = `rgba(255,198,110,${.8 * hi})`; ctx.fillRect(X + 30, yy - 30, WW - 60, 56); } ctx.fillStyle = 'rgba(60,44,30,.4)'; ctx.fillRect(X + 40, yy - 12, (WW - 140) * (1 - ((i * 37) % 5) * .08), 18); }
  for (const p of o.plaques || []) { const q = out(T, p.at - .25, .25); if (q <= 0) continue; ctx.save(); ctx.translate(X + p.x, Y + p.y); ctx.scale(.7 + .3 * q, .7 + .3 * q); ctx.globalAlpha = q; ctx.font = `bold 120px ${F}`; const tw = ctx.measureText(p.text).width + 70;
    ctx.fillStyle = '#ffc66e'; ctx.beginPath(); ctx.roundRect(-tw / 2, -100, tw, 150, 16); ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = INK; ctx.stroke(); ctx.fillStyle = '#2a1408'; ctx.textAlign = 'center'; ctx.fillText(p.text, 0, 20); ctx.restore(); }
  ctx.restore(); }

// ---------- экран ЭЛТ кодом: рисует fn(c, 340, 250) ----------
export const scr = fn => (c, w, h) => { c.save(); fn(c, w, h); c.restore(); };
