// ГОТОВО: L03 кабинет ведущего (гл. 1, 8) — плейт, стойка, свет, сейф, распечатка, связка ключей, базовые кадры.
// staging/host.js — L03 кабинет ведущего. Основа — production/L001/film/staging/office.js (тот же плейт style-test/assets/plate_office.png,
// тот же ведущий moneyman и свет look v4), без реквизита L001 (коробка Nvidia, ценник, снимок на столе). Сейф — как в финале L001
// (shots/ch10.js): закрыт, на дверце снимок «Дженсен + Алиса», внутри латунный ключ L001.
// Ведущий стоит перед столом (ступни на досках у основания стола, контактная тень + тень от лампы вперёд-вправо; лампа сзади-слева).
// Точки (пиксели плейта): стол — столешница y 505–550 (передняя кромка 550), x 515–1450; лампа — абажур 650–815 × 385–420, основание 690–770;
// часы 825–945; ручка 1000–1105; конверт 1125–1305; пробковая доска 665–1300 × 60–390; сейф — дверца 1440–1632 × 160–555 (на плейте открыта).
import { moneyman, act, blinkAt, shoulder, restHand, arcHand, ell, clamp, lerp, E } from 'engine';
import { brassKey, polaroid, dinnerPic, printout, keyring, pushPin } from '../props.js';
import { mouth } from '../words.js';
import { W, H, toS, plate, img, blurred, lazy, fig, toPlate, contact, glowSpot } from './common.js';
import officePlate from '../../../longform/style-test/assets/plate_office.png';

export const CFG = {
  feet: [1040, 800], fs: .55,                 // ступни у основания стола (левее, чем в L001: кисть достаёт до распечатки под лампой)
  lamp: [735, 410],                           // абажур лампы (вспышка включения, свет насквозь через лист)
  sheet: [868, 549, 112],                     // распечатка на столе под лампой: центр, ширина
  keys: [1212, 551, .36],                     // связка ключей на столе (у передней кромки, перед конвертом): кольцо, масштаб
  pin: [1150, 335, 90],                       // распечатка, приколотая к доске (низ доски справа от головы ведущего): центр, ширина
  safe: { door: [1440, 160, 192, 395], to: 260, handle: [1535, 410], photo: [1652, 300] },
  shade: { dir: [-1, -.55], body: { k: 0 }, head: { k: .42, color: '#4f4a72', shiftU: 52, after: true, glow: { color: '#f3d488', k: .28 } } },
  views: { wide: { cx: 960, cy: 540, k: 1.02 }, mid: { cx: 1000, cy: 470, k: 1.85 }, cu: { cx: 1030, cy: 420, k: 2.7 }, lampCu: { cx: 905, cy: 420, k: 2.35 },
    board: { cx: 1110, cy: 380, k: 2.3 }, sheet: { cx: 870, cy: 540, k: 5.2 }, keys: { cx: 1250, cy: 540, k: 4.4 }, safeMid: { cx: 1440, cy: 450, k: 1.75 }, safeWide: { cx: 1150, cy: 520, k: 1.25 } },
};
const I = { plate: img(officePlate) };
export const A = lazy([I.plate], () => ({ plate: I.plate, plateB3: blurred(I.plate, 3) }));
const M = moneyman(); M.spec.shade = CFG.shade; M.spec.rig = { ...M.spec.rig, armL: 270, armLayer: 'front' };
export const CAST = { M };
export const views = CFG.views;
const TALKKEYS = [[0, 'neutral']];

// точка плейта -> координаты фигуры ведущего (pin feet) для ступней F
const figPt = (P, F = CFG.feet) => { const q = M.spec.pins.feet; return [(P[0] - F[0]) / CFG.fs + q[0], (P[1] - F[1]) / CFG.fs + q[1]]; };

// кадр кабинета. o = { blur, lamp (0..1 горит), solo, safe: { turn, open 0..1 (на общем — дверца на плейте), photo }, sheet: {...printout, at, a} — лист на столе,
//   keys: { at, a, flip, lie, s } — связка на столе, pinned: {...printout} — лист на доске, sway: 0..1 — качание света лампы, wall: (ctx) => {} — тень на стене,
//   host: { keys, lean, tilt, look, feet, view, facing, R/L: {k, to: [x,y] плейта}, heldR/heldL: (ctx, P, s) — предмет в кисти, finger: 'L'|'R' — поднятый палец } }
export function office(ctx, v, t, T, o = {}) {
  const a = A(); if (!a) return {};
  const F0 = (o.host && o.host.feet) || CFG.feet;
  if (!o.solo) {
    plate(ctx, o.blur ? a.plateB3 : a.plate, v);
    if (o.safe !== false) safeClosed(ctx, v, o.safe || {});
    if (o.pinned) { const [x, y, w] = CFG.pin, P = toS(v, [x, y]); printout(ctx, P[0], P[1], w * v.k, .05, o.pinned); pushPin(ctx, P[0] - 2 * v.k, P[1] - w * .55 * v.k, 5 * v.k); }
    if (o.sheet) { const s = o.sheet, [x0, y0, w] = CFG.sheet, at = s.at || [x0, y0], P = toS(v, at); printout(ctx, P[0], P[1], w * v.k, s.a ?? -.08, { flat: 1, ...s }); }
    if (o.keys) { const k = o.keys, at = k.at || CFG.keys, P = toS(v, at); keyring(ctx, P[0], P[1], (k.s || CFG.keys[2]) * v.k, k.a ?? .25, { lie: k.lie ?? 1, flip: k.flip || 0, swing: k.swing || 0 }); }
    // тени: контакт под ступнями и тень от лампы вперёд-вправо
    const F = toS(v, F0), s = CFG.fs * v.k;
    contact(ctx, F[0], F[1] + 2 * s, 150 * s, 22 * s, .6);
    ctx.save(); ctx.translate(F[0], F[1] + 4 * s); ctx.rotate(.32); ctx.filter = `blur(${(10 * v.k).toFixed(1)}px)`; ctx.fillStyle = 'rgba(8,3,4,.42)';
    ctx.beginPath(); ctx.ellipse(380 * s, 30 * s, 420 * s, 60 * s, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
  }
  if (!o.solo && o.wall) o.wall(ctx);                                  // на стене за ведущим (тени), до самого ведущего
  let res = {};
  if (o.host !== false) res = host(ctx, v, t, T, o.host || {});
  if (!o.solo && o.sway > .001) { const P = toS(v, [CFG.lamp[0] + 120 * Math.sin(t * 2.6), CFG.lamp[1] + 140]); glowSpot(ctx, P[0], P[1], 260 * v.k, '255,214,140', .22 * o.sway); }   // лампа качается: пятно света ходит у стола, яркость кадра та же
  if (!o.solo) lampState(ctx, v, o.lamp ?? 1);
  return res;
}
function host(ctx, v, t, T, h) {
  const S = M.spec, p = act(t, h.keys || TALKKEYS), F = h.feet || CFG.feet;
  p.bob = (p.bob || 0) * .4; p.sq = (p.sq || 0) * .4; p.lean = (p.lean || 0) * .5 + (h.lean || 0); p.tilt = (p.tilt || 0) * .7 + (h.tilt || 0);
  p.blink = blinkAt(t, 3); p.look = h.look || p.look || [0, 0];
  if (h.view) { p.view = h.view; p.facing = h.facing ?? 1; }
  if (h.legs) p.legs = h.legs;                                       // шаг (gait 'walk'): ноги из походки движка
  p.mouth = mouth('HOST', T, h.rest || 'smile', 5);
  const shR = shoulder(S, 1), shL = shoulder(S, -1);
  const R = h.R && h.R.k > .001 ? arcHand(shR, restHand(S, 1), figPt(h.R.to, F), h.R.k) : restHand(S, 1);
  const L = h.L && h.L.k > .001 ? arcHand(shL, restHand(S, -1), figPt(h.L.to, F), h.L.k) : restHand(S, -1);
  p.arms = [h.noL ? null : { to: L, w: 11 }, h.noR ? null : { to: R, w: 11 }];
  p.hatTip = h.hatTip || 0;
  fig(ctx, M, p, v, F, CFG.fs, 'feet');
  const handS = q => toS(v, toPlate(S, F, CFG.fs, bodyPt(S, p, q), 'feet'));
  const hr = handS(R), hl = handS(L), s = CFG.fs * v.k;
  if (h.heldL && !h.noL) { h.heldL(ctx, hl, s); ell(ctx, hl[0], hl[1], 12 * s, 12 * s, S.colors.ink, null); }
  if (h.heldR && !h.noR) { h.heldR(ctx, hr, s); ell(ctx, hr[0], hr[1], 12 * s, 12 * s, S.colors.ink, null); }
  if (h.finger) { const q = h.finger === 'L' ? hl : hr; finger(ctx, q, s, h.fingerK ?? 1); }
  for (const q of [h.noR ? null : hr, h.noL ? null : hl]) if (q) handRim(ctx, q, s);
  return { p, hr, hl, sr: handS(shR), sl: handS(shL), s, head: handS([S.head.x || 0, S.head.y]) };
}
// поднятый указательный палец над кистью-точкой (жест «внимание»)
export function finger(ctx, q, s, k = 1) { if (k <= 0) return; ctx.save(); ctx.lineCap = 'round'; ctx.strokeStyle = M.spec.colors.ink; ctx.lineWidth = 8 * s; ctx.beginPath(); ctx.moveTo(q[0], q[1] - 6 * s); ctx.lineTo(q[0] + 2 * s, q[1] - (6 + 26 * k) * s); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,214,150,.55)'; ctx.lineWidth = 2.5 * s; ctx.beginPath(); ctx.moveTo(q[0] - 3 * s, q[1] - 8 * s); ctx.lineTo(q[0] - 1.5 * s, q[1] - (6 + 24 * k) * s); ctx.stroke(); ctx.restore(); }
// кисть-точка на тёмном столе почти не видна: мягкая светлая линия по стороне лампы (как на трубке руки)
function handRim(ctx, q, s) { ctx.save(); ctx.lineCap = 'round'; ctx.strokeStyle = 'rgba(255,214,150,.6)'; ctx.lineWidth = 3.2 * s; ctx.beginPath(); ctx.arc(q[0], q[1], 9 * s, Math.PI * 1.05, Math.PI * 1.75); ctx.stroke(); ctx.restore(); }
function bodyPt(S, p, q) { let [x, y] = q; const hy = S.rig.hipY, lean = p.lean || 0, hipDy = (p.bob || 0) + (p.sq || 0) * 60 * (S.u ?? 1); y -= hy; x *= 1 + (p.sq || 0) * .6; y *= 1 - (p.sq || 0); const c = Math.cos(lean), s = Math.sin(lean); return [x * c - y * s, x * s + y * c + hy + hipDy]; }
// лампа: до включения кабинет в полутьме (одно затемнение за всё время, без пилы)
function lampState(ctx, v, k) {
  if (k >= 1) return; const d = 1 - k;
  ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = `rgba(${Math.round(255 - 170 * d)},${Math.round(255 - 165 * d)},${Math.round(255 - 140 * d)},1)`; ctx.fillRect(0, 0, W, H); ctx.restore();
}
export function lampFlare(ctx, v, k) { if (k <= .01) return; const P = toS(v, CFG.lamp); ctx.save(); ctx.globalCompositeOperation = 'screen'; const r = 420 * v.k, g = ctx.createRadialGradient(P[0], P[1] + 40 * v.k, 0, P[0], P[1] + 40 * v.k, r);
  g.addColorStop(0, `rgba(255,240,170,${.6 * k})`); g.addColorStop(.4, `rgba(220,255,170,${.22 * k})`); g.addColorStop(1, 'rgba(200,255,160,0)'); ctx.fillStyle = g; ctx.fillRect(P[0] - r, P[1] - r, r * 2, r * 2); ctx.restore(); }
// чистая вставка «рука входит в кадр»: зелёный рукав (жилет-костюм ведущего) с белой манжетой от края кадра, кисть-точка (из L001).
// to — точка кисти (плейт), from — откуда входит рукав (экран, за краем кадра), k — масштаб кисти как у фигуры (CFG.fs·v.k)
export function insertHand(ctx, v, to, from, k = CFG.fs * v.k, held) {
  const P = toS(v, to), r = 12 * k, dx = P[0] - from[0], dy = P[1] - from[1], l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l, nx = -uy, ny = ux;
  const C = [P[0] - ux * r * 1.05, P[1] - uy * r * 1.05], w0 = 17 * k, w1 = 13.5 * k, ink = M.spec.colors.ink;
  ctx.save(); ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(from[0] + nx * w0, from[1] + ny * w0); ctx.lineTo(C[0] + nx * w1, C[1] + ny * w1); ctx.lineTo(C[0] - nx * w1, C[1] - ny * w1); ctx.lineTo(from[0] - nx * w0, from[1] - ny * w0); ctx.closePath();
  const g = ctx.createLinearGradient(C[0] + nx * w1, C[1] + ny * w1, C[0] - nx * w1, C[1] - ny * w1); g.addColorStop(0, '#4FA274'); g.addColorStop(.45, '#2C6E4A'); g.addColorStop(1, '#143A26');
  ctx.fillStyle = g; ctx.fill(); ctx.lineWidth = 3.5 * k; ctx.strokeStyle = ink; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(from[0] + nx * w0 * .45 + ux * 40 * k, from[1] + ny * w0 * .45 + uy * 40 * k); ctx.lineTo(C[0] + nx * w1 * .45 - ux * 8 * k, C[1] + ny * w1 * .45 - uy * 8 * k); ctx.lineWidth = 2.5 * k; ctx.strokeStyle = 'rgba(20,58,38,.8)'; ctx.stroke();
  const c0 = [C[0] - ux * 9 * k, C[1] - uy * 9 * k], cw = w1 * .92;
  ctx.beginPath(); ctx.moveTo(c0[0] + nx * cw, c0[1] + ny * cw); ctx.lineTo(C[0] + ux * 4 * k + nx * cw * .9, C[1] + uy * 4 * k + ny * cw * .9); ctx.lineTo(C[0] + ux * 4 * k - nx * cw * .9, C[1] + uy * 4 * k - ny * cw * .9); ctx.lineTo(c0[0] - nx * cw, c0[1] - ny * cw); ctx.closePath();
  ctx.fillStyle = '#FBF8F2'; ctx.fill(); ctx.lineWidth = 3 * k; ctx.strokeStyle = ink; ctx.stroke();
  if (held) held(ctx, P, k);
  ell(ctx, P[0], P[1], r, r, ink, null); handRim(ctx, P, k);
  ctx.restore(); return P;
}
// блик-звёздочка (отсвет латуни / лампы): центр P (экран), радиус R, k 0..1
export function sparkle(ctx, P, R, k) { if (k <= .01) return; ctx.save(); ctx.globalCompositeOperation = 'screen'; const g = ctx.createRadialGradient(P[0], P[1], 0, P[0], P[1], R);
  g.addColorStop(0, `rgba(255,246,210,${.9 * k})`); g.addColorStop(.3, `rgba(255,214,130,${.4 * k})`); g.addColorStop(1, 'rgba(255,200,110,0)'); ctx.fillStyle = g; ctx.fillRect(P[0] - R, P[1] - R, R * 2, R * 2);
  ctx.fillStyle = `rgba(255,252,235,${k})`; for (let i = 0; i < 4; i++) { ctx.save(); ctx.translate(P[0], P[1]); ctx.rotate(i * Math.PI / 2 + .35); ctx.beginPath(); ctx.moveTo(0, -R * .8 * k); ctx.lineTo(R * .05, 0); ctx.lineTo(-R * .05, 0); ctx.closePath(); ctx.fill(); ctx.restore(); }
  ctx.restore(); }
export const holdK = (t, t0, t1, rise = .3, fall = .3) => t < t0 ? 0 : t < t0 + rise ? E.outBack(clamp((t - t0) / rise)) : t < t1 ? 1 : t < t1 + fall ? 1 - E.inOutCubic(clamp((t - t1) / fall)) : 0;

// ---------- сейф (как в финале L001, shots/ch10.js) ----------
// закрытый сейф на общем/среднем: полотно дверцы плейта растянуто до правого края проёма, штурвал поверх (turn), снимок на дверце.
// open 0..1 — дверца открывается (полотно сужается обратно к нарисованной на плейте открытой дверце; 1 — как на плейте)
export function safeClosed(ctx, v, o = {}) {
  const a = A(); if (!a) return; const { door: [x0, y0, w0, h0], to, handle, photo } = CFG.safe, open = clamp(o.open || 0);
  if (open >= .999) return;
  const wNow = lerp(to, w0, E.inOutCubic(open)), P0 = toS(v, [x0, y0]), P1 = toS(v, [x0 + wNow, y0 + h0]);
  if (open > 0) { const Q0 = toS(v, [x0 + w0, y0]), Q1 = toS(v, [x0 + to, y0 + h0]); ctx.fillStyle = '#0c0a0c'; ctx.fillRect(Q0[0], Q0[1], Q1[0] - Q0[0], Q1[1] - Q0[1]); ctx.drawImage(a.plate, x0 + w0, y0, to - w0, h0, Q0[0], Q0[1], Q1[0] - Q0[0], Q1[1] - Q0[1]); }
  ctx.drawImage(a.plate, x0, y0, w0, h0, P0[0], P0[1], P1[0] - P0[0], P1[1] - P0[1]);
  const hx = x0 + (handle[0] - x0) * wNow / w0, C = toS(v, [hx, handle[1]]), r = 50 * v.k * (wNow / to);
  ctx.save(); ctx.translate(C[0], C[1]); ctx.scale(wNow / to, 1); ctx.fillStyle = '#2a3038'; ctx.strokeStyle = '#141014'; ctx.lineWidth = 4 * v.k; ctx.beginPath(); ctx.arc(0, 0, 50 * v.k, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.rotate((o.turn || 0) * 1.3); ctx.strokeStyle = '#c9a54a'; ctx.lineWidth = 9 * v.k; ctx.lineCap = 'round'; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(i * 2.09) * 47 * v.k, Math.sin(i * 2.09) * 47 * v.k); ctx.stroke(); }
  ell(ctx, 0, 0, 12 * v.k, 12 * v.k, '#c9a54a', '#141014', 3 * v.k); ctx.restore();
  if (o.photo !== false && open < .3) { const px = x0 + (photo[0] - x0) * wNow / to, P = toS(v, [px, photo[1]]); polaroid(ctx, P[0], P[1], 92 * v.k * (wNow / to), .08, dinnerPic, 1); }
}
// вставка: внутренность сейфа — стальные стенки, полка, золото справа, снимок «Дженсен + Алиса» у стенки, латунный ключ L001 на полу сейфа.
// key: { at:[x,y] экрана, a, glint } | false; sheet — лист рядом с ключом ({...printout, at, a, w})
export const SAFE_KEY = [1010, 700, .55, -.12];   // где лежит ключ (финал L001 — тот же кадр)
export function safeInside(ctx, t, o = {}) {
  const g = ctx.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#3a4048'); g.addColorStop(1, '#16191e'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#22262c'; ctx.beginPath(); ctx.moveTo(240, 160); ctx.lineTo(1680, 160); ctx.lineTo(1480, 300); ctx.lineTo(440, 300); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#2c3138'; ctx.fillRect(440, 300, 1040, 460); ctx.strokeStyle = '#0c0d10'; ctx.lineWidth = 6; ctx.strokeRect(440, 300, 1040, 460);
  ctx.fillStyle = '#4a4f58'; ctx.beginPath(); ctx.moveTo(240, 900); ctx.lineTo(1680, 900); ctx.lineTo(1480, 760); ctx.lineTo(440, 760); ctx.closePath(); ctx.fill(); ctx.stroke();
  for (let i = 0; i < 3; i++) { ctx.save(); ctx.translate(1250 + i * 70, 720 - i * 18); ctx.fillStyle = '#e8b830'; ctx.strokeStyle = '#6a4a10'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-60, 30); ctx.lineTo(60, 30); ctx.lineTo(44, -14); ctx.lineTo(-44, -14); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore(); }
  polaroid(ctx, 700, 520, 400, -.06, dinnerPic, 1);
  if (o.key !== false) { const k = o.key || {}; brassKey(ctx, SAFE_KEY[0], SAFE_KEY[1], SAFE_KEY[2], SAFE_KEY[3], k.glint || 0); }
  if (o.sheet) { const s = o.sheet; printout(ctx, s.at[0], s.at[1], s.w || 300, s.a ?? .06, s); }
  ctx.save(); ctx.globalCompositeOperation = 'screen'; const L = ctx.createRadialGradient(300, 200, 0, 300, 200, 1300); L.addColorStop(0, 'rgba(255,214,140,.28)'); L.addColorStop(1, 'rgba(255,200,120,0)'); ctx.fillStyle = L; ctx.fillRect(0, 0, W, H); ctx.restore();
}
// дверца сейфа во весь кадр (вставка): cl 0..1 — доля закрытия (0 — открыта, уехала влево; 1 — закрыта); turn — штурвал
export function safeDoor(ctx, cl, turn = 0) {
  if (cl <= 0) return; const w = W * cl; ctx.save(); ctx.beginPath(); ctx.rect(0, 0, w, H); ctx.clip(); ctx.translate(w - W, 0);
  const g = ctx.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#4a525c'); g.addColorStop(1, '#22272e'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = '#0c0d10'; ctx.lineWidth = 14; ctx.strokeRect(60, 60, W - 120, H - 120); ctx.strokeStyle = 'rgba(255,255,255,.12)'; ctx.lineWidth = 6; ctx.strokeRect(80, 80, W - 160, H - 160);
  ctx.fillStyle = '#7a828c'; ctx.strokeStyle = '#0c0d10'; ctx.lineWidth = 3; for (let i = 0; i < 14; i++) for (const yy of [110, H - 110]) { ctx.beginPath(); ctx.arc(140 + i * (W - 280) / 13, yy, 11, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); }
  for (const yy of [H * .25, H * .75]) { ctx.fillStyle = '#5a626c'; ctx.beginPath(); ctx.roundRect(W - 70, yy - 70, 90, 140, 12); ctx.fill(); ctx.stroke(); }
  const cx = W * .42, cy = H * .5; ctx.lineCap = 'round';
  for (const [col, lw, r] of [['#141014', 34, 190], ['#c9a54a', 22, 185]]) { ctx.strokeStyle = col; ctx.lineWidth = lw; for (let i = 0; i < 3; i++) { const a = -Math.PI / 2 + i * 2.094 + turn * 1.3; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); ctx.stroke(); if (col !== '#141014') ell(ctx, cx + Math.cos(a) * 190, cy + Math.sin(a) * 190, 26, 26, '#d9b24a', '#141014', 5); } }
  ell(ctx, cx, cy, 52, 52, '#d9b24a', '#141014', 6);
  const dx = W * .7, dy = H * .5; ell(ctx, dx, dy, 110, 110, '#2a3038', '#141014', 8); ell(ctx, dx, dy, 84, 84, '#c9c4b8', '#141014', 5);
  ctx.strokeStyle = '#141014'; ctx.lineWidth = 4; for (let i = 0; i < 24; i++) { const a = i * Math.PI / 12; ctx.beginPath(); ctx.moveTo(dx + Math.cos(a) * 70, dy + Math.sin(a) * 70); ctx.lineTo(dx + Math.cos(a) * 82, dy + Math.sin(a) * 82); ctx.stroke(); }
  ell(ctx, dx, dy, 26, 26, '#3a4048', '#141014', 4);
  ctx.restore();
}
// ключ в кисти (правило хвата L001: ключ ≈ 2 диаметра кисти, кисть перед нижним краем кольца)
const KEY_LEN = 334;
export function keyGrip(ctx, h, s, a, glint = 0) {
  const r = 12 * s, ks = 2 * 2 * r / KEY_LEN;
  brassKey(ctx, h[0] + Math.cos(a) * r * 1.15, h[1] + Math.sin(a) * r * 1.15, ks, a, glint);
  ell(ctx, h[0], h[1], r, r, M.spec.colors.ink, null); handRim(ctx, h, s);
}
