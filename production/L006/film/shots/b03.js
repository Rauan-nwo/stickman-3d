// film/shots/b03.js — бит 3 «Толчок» (планы 61–72). Гараж: garageScene, доска boardInk — общие и для b04.
import { clamp, lerp, E, ev, tt, ramp, out, env, u01, big, nameTag, leaf, stamp, strike, heart, INK, F, TAU, W, H, L, V, fit, vLerp, glide, nudge, draw, sit, stand, onTable, hero, C3, K, toS,
  fig, handAt, darkBg, crtFull, reenact, person, garageLamp } from './b00_lib.js';
import { pen, armIn } from './b01.js';
import { crt, keyboard, laptopP, cup, cappuccino } from '../props_L6.js';
import { pizzaBox } from '../props_L6x.js';
import { camcorder } from '../chars_L6.js';
import { splitVersions, searchTiles, SPLIT_RECTS } from '../screens_L6x.js';
import { RECIPES } from '../staging/extras.js';

export const GA = () => L('garage');
// доска гаража (плейт): чистое поле x 730…1222, y 158…462; fn(ctx) рисует в координатах плейта (уже под видом v)
export function boardInk(ctx, v, fn, clean = true) { const A = toS(v, [730, 158]); ctx.save(); ctx.beginPath(); ctx.rect(A[0], A[1], 492 * v.k, 304 * v.k); ctx.clip(); ctx.translate(A[0], A[1]); ctx.scale(v.k, v.k); ctx.translate(-730, -158);
  if (clean) { ctx.fillStyle = '#f1e6cf'; ctx.beginPath(); ctx.roundRect(730, 158, 492, 304, 6); ctx.fill(); }
  ctx.lineCap = 'round'; ctx.lineJoin = 'round'; fn(ctx); ctx.restore(); }
// линия маркера по точкам с долей k
export function inkPath(ctx, pts, k, col = '#2b4f96', w = 7) { if (k <= 0) return; const n = pts.length - 1, m = k * n; ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i <= Math.ceil(m); i++) { const u = Math.min(1, m - (i - 1)); ctx.lineTo(lerp(pts[i - 1][0], pts[i][0], u), lerp(pts[i - 1][1], pts[i][1], u)); } ctx.lineWidth = w; ctx.strokeStyle = col; ctx.stroke(); }
export const circPts = (cx, cy, r, n = 40, a0 = -Math.PI / 2) => Array.from({ length: n + 1 }, (_, i) => [cx + Math.cos(a0 + TAU * i / n) * r, cy + Math.sin(a0 + TAU * i / n) * r]);
export const heartPts = (cx, cy, s) => Array.from({ length: 41 }, (_, i) => { const t = TAU * i / 40; return [cx + s * 16 * Math.sin(t) ** 3, cy - s * (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t))]; });
// гараж: o.cast — герои (по умолчанию сидят Чад L, Стив C, Карим R), o.items, o.night, o.board(ctx) — рисунок на доске, o.lamp (по умолчанию да)
export function garageScene(ctx, T, v, o = {}) { const M = GA(), m = M.meta, y = m.hands.C[0][1], c = C3();
  const cast = o.cast || [sit(M, c.chad, 'L', { facing: 1, look: [.5, .2], seed: 3 }), sit(M, c.steve, 'C', { view: 'front', look: [0, .3], seed: 7 }), sit(M, c.javed, 'R', { facing: -1, look: [-.5, .2], seed: 11 })];
  draw(ctx, 'garage', v, T, { night: !!o.night, cast: cast.map(x => (x ? { dim: o.night ? .4 : 0, ...x } : x)), items: o.items || [],
    back: o.board ? (c2) => boardInk(c2, v, o.board, o.clean !== false) : null, over: (c2) => { if (o.lamp !== false) garageLamp(c2, v, T); if (o.over) o.over(c2); } }); }
export const deskY = () => GA().meta.hands.C[0][1];
// ЭЛТ на столе перед сиденьем (экраном к нам), screen(c, 340, 250)
export const deskCrt = (M, v, x, screen, k = 1, on = 1) => onTable(M, v, [x, deskY() + 6], (c, px, py, kk) => crt(c, px, py, kk * k, { on, screen }));
export const deskKb = (M, v, x) => onTable(M, v, [x, deskY() + 40], (c, px, py, kk) => keyboard(c, px, py, kk * .9));
// экран поиска в ЭЛТ
const searchScr = (T, t0, typed) => (c, w, h) => { c.fillStyle = '#e6dcc6'; c.fillRect(0, 0, w, h); c.fillStyle = '#fbf6ea'; c.fillRect(20, 40, w - 40, 50); c.lineWidth = 3; c.strokeStyle = INK; c.strokeRect(20, 40, w - 40, 50);
  c.fillStyle = INK; c.font = `bold 26px ${F}`; c.fillText(typed, 30, 75); if (T > t0) { c.fillStyle = '#b03c24'; c.font = `bold 40px ${F}`; c.fillText('0 RESULTS', 30, 170); } };
// квартира Стива (вечеринка) кадром 1920×1080: бокалы чокаются на t0, o.grey — сереет
function party(ctx, T, t0, v) { const M = L('steve_apt'), r = RECIPES.steve_apt(M, v, T), up = env(T, t0 - .3, t0 + .4, .25);
  r.cast = r.cast.map((x, i) => (i < 2 ? { ...x, R: { k: 1, fig: [lerp(i ? 140 : 150, i ? -40 : 300, up), lerp(-520, -640, up)] } } : x)); M.draw(ctx, v, T, T, r); }
// сплит двух версий во весь кадр: окна в полную высоту, сцена 1920×1080 вписана по высоте и обрезана по центру
function splitBig(ctx, T, o) { ctx.fillStyle = '#2a1c18'; ctx.fillRect(0, 0, W, H); const labs = ['VERSION 1 · OFFICIAL', 'VERSION 2 · JAWED'];
  for (const [i, side] of [[0, 'left'], [1, 'right']]) { const R = { x: i ? 970 : 20, y: 96, w: 930, h: 964 }, s = R.h / 1080, g = o.grey === side ? clamp(o.greyK ?? 1) : 0;
    ctx.fillStyle = i ? '#1f3a72' : '#b03c24'; ctx.fillRect(R.x, 20, R.w, 66); ctx.fillStyle = '#fff0cc'; ctx.font = 'bold 40px Verdana, Arial'; ctx.textAlign = 'center'; ctx.fillText(labs[i], R.x + R.w / 2, 67); ctx.textAlign = 'left';
    ctx.save(); ctx.beginPath(); ctx.rect(R.x, R.y, R.w, R.h); ctx.clip(); ctx.translate(R.x + R.w / 2 - 960 * s, R.y); ctx.scale(s, s); o[side](ctx); ctx.restore();
    if (g > 0) { ctx.save(); ctx.globalCompositeOperation = 'saturation'; ctx.fillStyle = `rgba(128,128,128,${g})`; ctx.fillRect(R.x, R.y, R.w, R.h); ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = `rgba(60,52,48,${.35 * g})`; ctx.fillRect(R.x, R.y, R.w, R.h); ctx.restore(); }
    ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.strokeRect(R.x, R.y, R.w, R.h); if (o.grey === side && o.stampAt != null) stamp(ctx, T, o.stamp || 'DISPUTED', o.stampAt, R.x + R.w / 2, R.y + R.h / 2, 110); }
  if (o.qAt != null) big(ctx, T, '?', o.qAt, { x: 960, y: 560, size: 200 }); }
const versionR = (ctx, T, o = {}) => garageScene(ctx, T, V(GA(), 'right', 1.15, 120, -20), { cast: [sit(GA(), C3().javed, 'R', { facing: -1, look: [-.4, .2], seed: 11, keys: K('annoyed'), tilt: o.shake ? Math.sin(T * 9) * .08 : 0 })], night: true, lamp: false });

export const SHOTS = {
  // 61 · FEB 2005: гараж, трое у белой доски; Чад чертит линию через доску
  61: (ctx, T, s) => { const M = GA(), a = ev(s, 0), v = glide(s, T, V(M, 'wide', 1.05, 0, -60), V(M, 'wide', 1.12, 0, -80)), c = C3(), d = clamp((T - a + .5) / .7), hx = lerp(760, 1200, d);
    garageScene(ctx, T, v, { board: g => inkPath(g, [[760, 310], [1200, 300]], d, '#2b4f96', 9), cast: [{ C: c.chad, at: [640, 860], fs: .8, facing: 1, look: [.8, -.5], keys: K('calm'), sp: '', seed: 3, R: { k: 1, to: [hx, 305] }, heldR: null },
      sit(M, c.steve, 'C', { view: 'threeQuarter', facing: -1, look: [-.4, -.6], seed: 7 }), sit(M, c.javed, 'R', { facing: -1, look: [-.8, -.6], seed: 11 })] });
    big(ctx, T, 'FEB 2005', tt(s, 0), { x: 230, y: 120, size: 70 }); },
  // 62 · ПРЕДСТАВИМ: сплит «две версии» — слева вечеринка у Стива, бокалы чокаются
  62: (ctx, T, s) => { const a = ev(s, 0), z = lerp(1.25, 1, E.inOutCubic(clamp((T - s.start) / 1.2))); ctx.save(); ctx.translate(500, 500); ctx.scale(z, z); ctx.translate(-500, -500);
    splitBig(ctx, T, { left: c => party(c, T, a, V(L('steve_apt'), 'mid', 1.2, 0, -30)), right: c => versionR(c, T) }); ctx.restore(); reenact(ctx, T); big(ctx, T, 'VERSION 1 · OFFICIAL', tt(s, 0), { x: 485, y: 980, size: 56 }); },
  // 63 · ПРЕДСТАВИМ: левое окно крупно — на ноутбуке UPLOAD FAILED, над Стивом загорается лампочка
  63: (ctx, T, s) => { const M = L('steve_apt'), a = ev(s, 0), b = ev(s, 1), v = glide(s, T, V(M, 'laptop', .9), V(M, 'laptop', 1)), c = C3();
    M.draw(ctx, v, T, T, { cast: [stand(M, c.steve, 'b', { view: 'front', look: [-.4, .6], keys: K(T > a ? 'worried' : 'calm'), seed: 7, R: { k: 1, fig: [-200, -420] } })] });
    const P = toS(v, M.meta.spots.table); ctx.save(); ctx.translate(P[0] - 120 * v.k, P[1] + 40 * v.k); ctx.scale(v.k * .95, v.k * .95); laptopP.raw(ctx, { held: true });
    ctx.fillStyle = T > a ? '#b03c24' : '#9ab8c8'; ctx.fillRect(-96, -150, 192, 120); if (T > a) { ctx.fillStyle = '#fff'; ctx.font = `bold 20px ${F}`; ctx.textAlign = 'center'; ctx.fillText('UPLOAD', 0, -100); ctx.fillText('FAILED', 0, -72); } ctx.restore();
    const B = toS(v, [1130, 390]), k = out(T, b - .25, .25); if (k > 0) { ctx.save(); ctx.translate(B[0], B[1]); ctx.scale(v.k * (.7 + .3 * k), v.k * (.7 + .3 * k)); const g = ctx.createRadialGradient(0, 0, 10, 0, 0, 160); g.addColorStop(0, `rgba(255,230,150,${.6 * k})`); g.addColorStop(1, 'rgba(255,230,150,0)'); ctx.fillStyle = g; ctx.fillRect(-160, -160, 320, 320);
      ctx.beginPath(); ctx.arc(0, -10, 50, 0, TAU); ctx.fillStyle = '#ffe08a'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke(); ctx.fillStyle = '#8a8e96'; ctx.fillRect(-24, 36, 48, 34); ctx.strokeRect(-24, 36, 48, 34); ctx.restore(); }
    big(ctx, T, 'UPLOAD FAILED', a, { x: 560, y: 160, size: 90, bg: '#d8482c', ink: '#fff0cc' }); reenact(ctx, T); },
  // 64 · ПРЕДСТАВИМ: правое окно — Карим один качает головой; левое сереет, штамп DISPUTED
  64: (ctx, T, s) => { const a = ev(s, 0), z = lerp(1, 1.05, u01(T, s)); ctx.save(); ctx.translate(1420, 500); ctx.scale(z, z); ctx.translate(-1420, -500);
    splitBig(ctx, T, { left: c => party(c, T, -9, V(L('steve_apt'), 'mid', 1.2, 0, -30)), right: c => versionR(c, T, { shake: true }), grey: 'left', greyK: ramp(T, a - .3, .4), stampAt: a }); ctx.restore(); reenact(ctx, T);
    big(ctx, T, 'VERSION 2 · JAWED', tt(s, 0), { x: 1435, y: 980, size: 56 }); },
  // 65 · ПРЕДСТАВИМ: правое окно крупно — Карим у монитора набирает поиск: 0 RESULTS
  65: (ctx, T, s) => { const M = GA(), a = ev(s, 0), v = glide(s, T, V(M, 'right', 1.05, 60, 40), V(M, 'right', 1.15, 60, 60)), x = M.meta.seats.R.at[0], y = deskY(), typ = Math.sin(T * 17) * 6, q = 'that video from...';
    garageScene(ctx, T, v, { night: true, lamp: false, cast: [sit(M, C3().javed, 'R', { facing: 1, view: 'threeQuarter', look: [.3, .5], seed: 11, keys: K(T > a ? 'annoyed' : 'calm'), L: { k: 1, to: [x - 60, y + 30 + typ] }, R: { k: 1, to: [x + 60, y + 30 - typ] } })],
      items: [deskCrt(M, v, x + 280, searchScr(T, a, q.slice(0, Math.round(q.length * clamp((T - s.start) / (a - s.start - .2))))), 1.15), deskKb(M, v, x)] }); reenact(ctx, T); },
  // 66 · поиск: две плитки NOT FOUND — телевизор с помехами, телефон с волной
  66: (ctx, T, s) => { const z = lerp(1, 1.05, u01(T, s)); ctx.save(); ctx.translate(960, 540); ctx.scale(z, z); ctx.translate(-960, -540); searchTiles(ctx, T, { tiles: [{ kind: 'tv', at: ev(s, 0) - .25 }, { kind: 'phone', at: ev(s, 1) - .25 }] }); ctx.restore(); },
  // 67 · карточка-цитата Стива, рядом Стив пожимает плечами; подчёркивание под «marketing»
  67: (ctx, T, s) => { const a = ev(s, 0), t0 = tt(s, 0), z = lerp(1, 1.1, E.inOutSine(u01(T, s))); darkBg(ctx); ctx.save(); ctx.translate(960, 540); ctx.scale(z, z); ctx.translate(-960, -540);
    ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(130, 250, 1060, 560); ctx.fillStyle = '#f4ead2'; ctx.fillRect(110, 230, 1060, 560); ctx.lineWidth = 8; ctx.strokeStyle = INK; ctx.strokeRect(110, 230, 1060, 560);
    ctx.fillStyle = '#b03c24'; ctx.font = `bold 200px Georgia, serif`; ctx.fillText('“', 150, 420); ctx.fillStyle = INK; ctx.font = `bold 76px Georgia, serif`; const ka = clamp((T - t0 + .8) / .4); ctx.globalAlpha = ka;
    ctx.fillText('very strengthened', 230, 470); ctx.fillText('by marketing', 230, 570); ctx.globalAlpha = 1; ctx.font = `bold 76px Georgia, serif`; const x0 = 230 + ctx.measureText('by ').width, w = ctx.measureText('marketing').width;
    inkPath(ctx, [[x0, 600], [x0 + w, 596]], clamp((T - a) / .35), '#b03c24', 12); ctx.fillStyle = '#6f6657'; ctx.font = `bold 40px ${F}`; ctx.fillText('— STEVE CHEN', 230, 720);
    const sh = env(T, s.start + .5, s.start + 2.5, .3); person(ctx, { cx: 960, cy: 540, k: 1 }, T, T, { C: C3().steve, at: [1540, 1180], fs: 1.25, view: 'front', facing: 1, sp: '', keys: K('calm'), seed: 7, look: [-.4, 0], light: [.3, -1], warm: '#ffc070', shadow: true,
      R: { k: sh, fig: [260, -560] }, L: { k: sh, fig: [-260, -560] }, pose: { dy: -20 * sh } }); ctx.restore(); },
  // 68 · оба окна рядом; над окнами встаёт «?»
  68: (ctx, T, s) => { const z = lerp(1.06, 1, E.inOutSine(u01(T, s))); ctx.save(); ctx.translate(960, 540); ctx.scale(z, z); ctx.translate(-960, -540);
    splitBig(ctx, T, { left: c => party(c, T, -9, V(L('steve_apt'), 'mid', 1.2, 0, -30)), right: c => versionR(c, T), qAt: ev(s, 0) }); ctx.restore(); },
  // 69 · Чад у доски пожимает плечами, рисует два кружка; кружки пересекаются; Чад стирает пересечение
  69: (ctx, T, s) => { const M = GA(), a = ev(s, 0), b = ev(s, 1), v = glide(s, T, fit({ cx: 1150, cy: 450, k: 1.22 }), fit({ cx: 1170, cy: 450, k: 1.3 })), c = C3();
    const d1 = clamp((T - s.start) / (a - s.start - .1) * 2), d2 = clamp((T - s.start) / (a - s.start - .1) * 2 - 1), er = ramp(T, b - .2, .4), drawing = d2 < 1, hand = drawing ? (d1 < 1 ? circPts(1110, 290, 48)[Math.floor(d1 * 40)] : circPts(1175, 290, 48)[Math.floor(d2 * 40)]) : er > 0 && er < 1 ? [1142 + Math.sin(T * 25) * 12, 290 + Math.cos(T * 19) * 20] : [1215, 420];
    garageScene(ctx, T, v, { board: g => { inkPath(g, circPts(1110, 290, 48), d1); inkPath(g, circPts(1175, 290, 48), d2); if (er > 0) { g.fillStyle = '#f1e6cf'; g.beginPath(); g.ellipse(1142, 290, 24 * er, 46 * er, 0, 0, TAU); g.fill(); } },
      lamp: false, cast: [{ C: c.chad, at: [1410, 860], fs: .78, facing: -1, view: 'threeQuarter', look: [-.8, -.4], keys: K('calm'), sp: '', seed: 3, R: { k: 1, to: hand }, L: { k: env(T, s.start, s.start + .7, .25), fig: [-200, -560] } }] });
    { const P = toS(v, hand); pen(ctx, P[0] + 18, P[1] - 24, -.8, v.k * .8); } },
  // 70 · Стив набирает адрес в ноутбуке; на стене листок FEB 14 с сердечком; окно регистрации
  70: (ctx, T, s) => { const M = GA(), a = ev(s, 0), b = ev(s, 1), v = glide(s, T, V(M, 'right', 1.05, -60, -40), V(M, 'right', 1.15, 20, -50)), x = M.meta.seats.R.at[0], y = deskY(), typ = Math.sin(T * 17) * 6;
    garageScene(ctx, T, v, { cast: [sit(M, C3().steve, 'R', { facing: 1, look: [.2, .6], seed: 7, L: { k: 1, to: [x - 60, y + 20 + typ] }, R: { k: 1, to: [x + 60, y + 20 - typ] } })],
      items: [onTable(M, v, [x, y + 60], (c, px, py, kk) => { c.save(); c.translate(px, py); c.scale(kk * 1.3, kk * 1.3); laptopP.raw(c, { held: true }); c.fillStyle = T > b ? '#f4c8d0' : '#9ab8c8'; c.fillRect(-96, -150, 192, 120);
        c.fillStyle = INK; c.font = `bold 16px ${F}`; c.fillText('www.', -86, -126); if (T > b) { c.fillStyle = '#c4384e'; c.font = `bold 20px ${F}`; c.fillText('SIGN UP', -86, -80); } c.restore(); })] });
    const P = toS(v, [1140, 220]); leaf(ctx, T, 'FEB 14', a, P[0], P[1], v.k * .75, { sub: '2005', heart: true }); big(ctx, T, 'FEB 14, 2005', tt(s, 0), { x: 480, y: 980, size: 70 }); },
  // 71 · Карим жуёт из коробки и срывает листок с сердечком; из принтера выезжает квитанция youtube.com
  71: (ctx, T, s) => { const M = GA(), a = ev(s, 0), b = ev(s, 1), v = glide(s, T, V(M, 'left', 1.3, 60, 40), V(M, 'left', 1.3, -40, 40)), x = M.meta.seats.L.at[0], y = deskY(), chew = Math.max(0, Math.sin(T * 7)), tear = ramp(T, a - .4, .4);
    const lf = [880, 230]; garageScene(ctx, T, v, { cast: [sit(M, C3().javed, 'L', { facing: 1, look: [.6, -.3 * tear], seed: 11, keys: K('calm'), mouth: chew > .6 ? 'O' : undefined, L: { k: 1, to: [lerp(x - 170, x - 20, Math.max(0, Math.sin(T * 2.2))), lerp(y + 20, y - 330, Math.max(0, Math.sin(T * 2.2)))] }, R: { k: tear < 1 ? lerp(0, 1, tear) : 1 - ramp(T, a + .1, .4), to: lf } })],
      items: [onTable(M, v, [x - 170, y + 40], (c, px, py, kk) => pizzaBox(c, px, py, kk * .8, { open: 1, slices: 2 }))] });
    const P = toS(v, lf); if (T < a) leaf(ctx, T, 'FEB 14', s.start - 3, P[0], P[1], v.k * .65, { sub: '2005', heart: true }); else { const d = T - a; ctx.save(); ctx.translate(0, d * d * 900); ctx.rotate(d * .3); leaf(ctx, T, 'FEB 14', s.start - 3, P[0], P[1], v.k * .65, { sub: '2005', heart: true }); ctx.restore(); }
    const R = toS(v, [380, 760]), pr = clamp((T - b) / 1); ctx.save(); ctx.fillStyle = '#c8b998'; ctx.beginPath(); ctx.roundRect(R[0] - 140 * v.k, R[1] - 60 * v.k, 280 * v.k, 90 * v.k, 10); ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke();
    if (pr > 0) { const h = 300 * pr * v.k; ctx.fillStyle = '#fbf6ea'; ctx.fillRect(R[0] - 90 * v.k, R[1] - 60 * v.k - h, 180 * v.k, h); ctx.strokeRect(R[0] - 90 * v.k, R[1] - 60 * v.k - h, 180 * v.k, h); ctx.fillStyle = INK; ctx.font = `bold ${Math.round(22 * v.k)}px ${F}`; ctx.textAlign = 'center'; ctx.fillText('youtube.com', R[0], R[1] - 60 * v.k - h + 40 * v.k); ctx.fillStyle = 'rgba(60,44,30,.4)'; for (let i = 1; i < 5; i++) if (h > (40 + i * 40) * v.k) ctx.fillRect(R[0] - 70 * v.k, R[1] - 60 * v.k - h + (40 + i * 40) * v.k, 140 * v.k, 8 * v.k); }
    ctx.restore(); big(ctx, T, 'youtube.com', tt(s, 0), { x: 1400, y: 960, size: 70 }); },
  // 72 · BUT: доска — «youtube.com» и пустой прямоугольник WEBSITE?; рамка обведена; Чад рисует сердечко
  72: (ctx, T, s) => { const M = GA(), a = ev(s, 0), b = ev(s, 1), v = glide(s, T, V(M, 'board', 1.02), V(M, 'board', 1.15)), d = clamp((T - b) / .8);
    garageScene(ctx, T, v, { lamp: false, cast: [], board: g => { g.fillStyle = '#2b4f96'; g.font = `bold 46px ${F}`; g.fillText('youtube.com', 770, 220); g.setLineDash([12, 10]); g.lineWidth = 5; g.strokeStyle = '#2b4f96'; g.strokeRect(830, 260, 300, 150); g.setLineDash([]); g.font = `bold 34px ${F}`; g.fillText('WEBSITE?', 900, 345);
      inkPath(g, circPts(980, 335, 175, 48).map(([x, y]) => [x, 335 + (y - 335) * .55]), clamp((T - a) / .5), '#b03c24', 7); inkPath(g, heartPts(1170, 410, 2.2), d, '#c4384e', 7); } });
    if (d > 0 && d < 1) { const p = heartPts(1170, 410, 2.2)[Math.floor(d * 40)], P = toS(v, p); pen(ctx, P[0] + 30, P[1] - 40, -1, v.k); armIn(ctx, 2100, 1250, P[0], P[1], '#c0623a', v.k * 1.1); } },
};
