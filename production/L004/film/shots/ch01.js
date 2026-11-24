// film/shots/ch01.js — постановка гл. 1 «The King» L004 (ведущий). Ключ — 'глава|начало текста' (film/keys.js), рисовальщик x => {...}
// (x = { ctx, s, t, d, T, cam, camAt, solo, API }); время — по словам (W_). Помощники — shots/lib.js, локации — staging/*.js.
// Локации: L01 лаборатория 1971 (intel71), L02 магазин ПК 90-х (pcstore), L09 чистая комната (intel_fab), L03 кабинет CEO (intel_ceo).
// Всё из «КАПСА» события нарисовано в кадре (SKIP_PROPS); подписи места/нижней трети — ядро. 3D #42 — нативная сцена (clips3d/scenes3d.js).
import { W_, WORDS } from './common.js';
import { clamp, lerp, E, W, H, toS, camView, glowSpot, soft, person, A, INK, RED, BLUE, NV, CREAM, FONT, MONO, SERIF, hero, preload, scene, drift, at, off, headP, chestP,
  pop, ez, drop, wob, txt, plaque, paper, insideSticker, bubble, bigNum, night, streak, skipAll, hash01, armsOver, neonK } from './lib.js';
import { boxWall } from './ch00.js';
import * as LAB from '../staging/intel71.js';
import * as PC from '../staging/pcstore.js';
import * as FAB from '../staging/intel_fab.js';
import * as CEO from '../staging/intel_ceo.js';
preload(LAB, PC, FAB, CEO);

const C = { get ENG() { return hero('intelEng'); }, get E2() { return hero('engineer93'); }, get E3() { return hero('staffC'); }, get EXEC() { return hero('intelExec'); },
  get AIDE() { return hero('aide'); }, get SELL() { return hero('staffB'); }, get SUIT() { return hero('tsmcEng'); } };
const LAMP = [[620, 90], [1300, 90]];

// ---------- вещи гл. 1 ----------
// чип 4004 (керамика, золотые ножки): центр, ширина w (экран), a — поворот
export function chip4004(c, P, w, a = 0, o = {}) { const h = w * .42; c.save(); c.translate(P[0], P[1]); c.rotate(a);
  c.fillStyle = '#c9a54a'; for (let i = 0; i < 8; i++) { const x = -w * .42 + i * w * .12; c.fillRect(x, -h / 2 - h * .26, w * .05, h * .28); c.fillRect(x, h / 2 - h * .02, w * .05, h * .28); }
  c.fillStyle = '#ece6d6'; c.beginPath(); c.roundRect(-w / 2, -h / 2, w, h, h * .1); c.fill(); c.lineWidth = Math.max(1, w * .02); c.strokeStyle = INK; c.stroke();
  c.fillStyle = '#c9a54a'; c.fillRect(-w * .14, -h * .26, w * .28, h * .52); c.strokeRect(-w * .14, -h * .26, w * .28, h * .52);
  if (o.label !== false && w > 60) txt(c, 'C4004', w * .3, 0, h * .22, '#5a4a30', { max: w * .3 }); c.restore(); }
// пинцет в кисти: зажим на +x
const tweezers = q => { q.lineCap = 'round'; q.lineWidth = 4; q.strokeStyle = '#b8bcc4'; q.beginPath(); q.moveTo(-10, -3); q.lineTo(110, -1); q.moveTo(-10, 3); q.lineTo(110, 1); q.stroke(); q.lineWidth = 1.5; q.strokeStyle = INK; q.beginPath(); q.moveTo(-10, -6); q.lineTo(110, -3); q.moveTo(-10, 6); q.lineTo(110, 3); q.stroke(); };
// мозг-схема (светится): центр, размер r, k — вспышка
function brainChip(c, P, r, k) { if (k <= 0) return; c.save(); c.translate(P[0], P[1]); c.globalAlpha = clamp(k * 2); c.scale(E.outBack(clamp(k)), E.outBack(clamp(k)));
  glowSpot(c, 0, 0, r * 1.8, '120,220,255', .5); c.strokeStyle = '#8ae0ff'; c.lineWidth = r * .06; c.lineCap = 'round';
  c.beginPath(); c.ellipse(-r * .3, 0, r * .55, r * .6, 0, 0, Math.PI * 2); c.stroke(); c.beginPath(); c.ellipse(r * .3, 0, r * .55, r * .6, 0, 0, Math.PI * 2); c.stroke();
  c.lineWidth = r * .035; for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2, x0 = Math.cos(a) * r * .25, y0 = Math.sin(a) * r * .25; c.beginPath(); c.moveTo(x0, y0); c.lineTo(Math.cos(a) * r * .7, Math.sin(a) * r * .55); c.stroke();
    c.fillStyle = '#e8fbff'; c.beginPath(); c.arc(Math.cos(a) * r * .7, Math.sin(a) * r * .55, r * .05, 0, 7); c.fill(); }
  c.restore(); }
// мольберт с доской 70-х (плейт): верх-лево Q0, w×h (плейт), ножки до пола yF
const EASEL = { x: 1200, y: 470, w: 470, h: 300, floor: 930 };
function easel(c, v, draw) { const { x, y, w, h, floor } = EASEL, P = q => toS(v, q); c.save(); c.lineWidth = 8 * v.k; c.strokeStyle = '#5a3a20'; c.lineCap = 'round';
  for (const [a, b] of [[[x + 40, y + h], [x + 10, floor]], [[x + w - 40, y + h], [x + w - 10, floor]], [[x + w / 2, y + h], [x + w / 2, floor - 30]]]) { const A0 = P(a), B0 = P(b); c.beginPath(); c.moveTo(...A0); c.lineTo(...B0); c.stroke(); }
  const Q = [[x, y], [x + w, y], [x + w, y + h], [x, y + h]]; A.quad(c, v, Q, w, h, (q, ww, hh) => { q.fillStyle = '#2e4a36'; q.fillRect(0, 0, ww, hh); q.lineWidth = 14; q.strokeStyle = '#7a5230'; q.strokeRect(0, 0, ww, hh); if (draw) draw(q, ww, hh); }); c.restore(); }
// кассовый аппарат на прилавке (плейт): центр низа P, ширина w (плейт)
function register(c, v, P, w, o = {}) { const S = toS(v, P), ww = w * v.k, hh = ww * .6; c.save(); c.translate(S[0], S[1]);
  c.fillStyle = '#7a7a82'; c.beginPath(); c.moveTo(-ww / 2, 0); c.lineTo(ww / 2, 0); c.lineTo(ww * .4, -hh * .6); c.lineTo(-ww * .4, -hh * .6); c.closePath(); c.fill(); c.lineWidth = 2.5; c.strokeStyle = INK; c.stroke();
  c.fillStyle = '#5a5a62'; c.fillRect(-ww * .25, -hh, ww * .5, hh * .4); c.strokeRect(-ww * .25, -hh, ww * .5, hh * .4); c.fillStyle = '#9aff9a'; c.fillRect(-ww * .18, -hh * .92, ww * .36, hh * .22);
  if (o.sticker) insideSticker(c, [ww * .1, -hh * .3], ww * .32, o.sticker, -.1); c.restore(); }
function toaster(c, v, P, w, o = {}) { const S = toS(v, P), ww = w * v.k, hh = ww * .65; c.save(); c.translate(S[0], S[1]);
  c.fillStyle = '#c8ccd4'; c.beginPath(); c.roundRect(-ww / 2, -hh, ww, hh, ww * .18); c.fill(); c.lineWidth = 2.5; c.strokeStyle = INK; c.stroke(); c.fillStyle = '#2a2a30'; c.fillRect(-ww * .3, -hh - 2, ww * .2, 6); c.fillRect(ww * .1, -hh - 2, ww * .2, 6);
  if (o.sticker) insideSticker(c, [0, -hh * .5], ww * .45, o.sticker, .08); c.restore(); }
// бежевый ПК (системник + монитор), экран: низ по центру S, ширина w
export function beigePC(c, S, w, o = {}) { const h = w * .9; c.save(); c.translate(S[0], S[1]); c.lineWidth = Math.max(2, w * .012); c.strokeStyle = INK;
  c.fillStyle = '#e0d4b4'; c.fillRect(-w / 2, -h * .32, w, h * .32); c.strokeRect(-w / 2, -h * .32, w, h * .32); c.fillStyle = '#2a2a30'; c.fillRect(-w * .38, -h * .2, w * .3, h * .05);
  c.fillStyle = '#d8ccaa'; c.beginPath(); c.roundRect(-w * .36, -h, w * .72, h * .64, w * .04); c.fill(); c.stroke(); c.fillStyle = '#3a6ac8'; c.fillRect(-w * .28, -h * .92, w * .56, h * .46); c.strokeRect(-w * .28, -h * .92, w * .56, h * .46);
  if (o.sticker) insideSticker(c, [w * .32, -h * .12], w * .2, o.sticker, -.05); c.restore(); }
// коробка (экран): центр S, w×h, подпись, цвет
function box(c, S, w, h, label, col = '#2a6ac8', o = {}) { c.save(); c.translate(S[0], S[1]); c.rotate(o.a || 0); c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(-w / 2 + 8, -h / 2 + 10, w, h);
  c.fillStyle = col; c.fillRect(-w / 2, -h / 2, w, h); c.lineWidth = Math.max(2, w * .015); c.strokeStyle = INK; c.strokeRect(-w / 2, -h / 2, w, h); c.fillStyle = 'rgba(255,255,255,.18)'; c.fillRect(-w / 2, -h / 2, w * .2, h);
  txt(c, label, 0, -h * .05, o.ts || Math.min(h * .22, w * .2), o.tc || '#f4f6fa', { max: w * .84 }); if (o.sticker) insideSticker(c, [w * .26, h * .28], w * .26, 1, -.05); c.restore(); }
// ---------- общее гл. 1–3 (ревью 1) ----------
// S7: листок года падает на гвоздь под титром главы (T-title ядра остаётся): t — время плана, t0 — начало падения
export function yearLeaf(c, t, year, t0 = .35) { const u = t - t0, N = [W / 2, H * .74]; c.save(); c.fillStyle = '#1a1418'; c.beginPath(); c.arc(N[0], N[1], 9, 0, 7); c.fill(); c.fillStyle = '#8a8a92'; c.beginPath(); c.arc(N[0] - 2, N[1] - 2, 4, 0, 7); c.fill(); c.restore();
  if (u <= 0) return; const fall = clamp(u / .28), y = lerp(-260, 0, E.inCubic(fall)), sw = fall < 1 ? .25 * (1 - fall) : .12 * Math.exp(-(u - .28) * 4) * Math.sin((u - .28) * 14);
  c.save(); c.translate(N[0], N[1] + y); c.rotate(sw); const w = 300, h = 210; c.fillStyle = 'rgba(0,0,0,.45)'; c.fillRect(-w / 2 + 10, 14, w, h);
  c.fillStyle = '#f4ecd8'; c.fillRect(-w / 2, 4, w, h); c.lineWidth = 5; c.strokeStyle = INK; c.strokeRect(-w / 2, 4, w, h); c.fillStyle = RED; c.fillRect(-w / 2, 4, w, 42); c.strokeRect(-w / 2, 4, w, 42);
  c.fillStyle = '#1a1418'; c.beginPath(); c.arc(0, 22, 9, 0, 7); c.fill(); txt(c, year, 0, 4 + 42 + (h - 42) / 2 + 4, 108, INK, { font: MONO, wt: 900 }); c.restore(); }
// сплит своей постановкой (S2: окна не пустые): panes = [{ draw(c, cx, pw, t, u), label, at, bg, labelBg, labelCol }]; рисунок окна — с первого кадра, надпись — на своём слове
export function splitPanes(x, panes) { const { ctx, t } = x, n = panes.length, pw = W / n;
  panes.forEach((p, i) => { const cx = i * pw + pw / 2, u = t - (p.at ?? 0); ctx.save(); ctx.beginPath(); ctx.rect(i * pw + 4, 0, pw - 8, H); ctx.clip();
    const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, (p.bg || [])[0] || '#2e2834'); g.addColorStop(1, (p.bg || [])[1] || '#121016'); ctx.fillStyle = g; ctx.fillRect(i * pw, 0, pw, H);
    glowSpot(ctx, cx, H * .5, pw * .75, p.glow || '255,214,140', .16); ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(i * pw, H * .86, pw, H * .14);
    p.draw(ctx, cx, pw, t, u);
    if (p.label && u >= 0) { const k = clamp(u / .18), sc = lerp(1.6, 1, E.outCubic(k)); ctx.save(); ctx.translate(cx, H * .12); ctx.scale(sc, sc); ctx.globalAlpha = clamp(k * 2);
      plaque(ctx, 0, 0, Math.min(pw - 60, p.lw || 760), 110, p.label, { size: p.size || 60, bg: p.labelBg || '#efe6d2', col: p.labelCol || INK, a: (i % 2 ? .02 : -.02) }); ctx.restore(); }
    ctx.restore(); });
  ctx.fillStyle = '#000'; for (let i = 1; i < n; i++) ctx.fillRect(i * pw - 4, 0, 8, H); }
// герой по пояс в окне сплита (как paneHero ядра): центр окна cx, facing, keys, o — опции person
export function paneBust(c, x, cx, Cc, o = {}) { const fs = o.fs ?? 1.25, f = o.facing ?? 1, hx = cx + (o.dx ?? -f * 40);
  return person(c, { cx: W / 2, cy: H / 2, k: 1 }, x.t, x.T, { C: Cc, at: [hx, H * .36 + 712 * fs], fs, view: 'threeQuarter', facing: f, keys: [[0, 'neutral']], light: [-1, -.5], look: [f * .3, 0], sp: '', ...o }); }
// ценник-бирка (экран): центр, ширина, текст
function tag(c, P, w, text, k = 1, a = -.1) { if (k <= 0) return; const h = w * .38; c.save(); c.translate(P[0], P[1]); c.rotate(a); c.scale(E.outBack(clamp(k)), E.outBack(clamp(k)));
  c.fillStyle = '#f4d24a'; c.beginPath(); c.moveTo(-w / 2 + h * .4, -h / 2); c.lineTo(w / 2, -h / 2); c.lineTo(w / 2, h / 2); c.lineTo(-w / 2 + h * .4, h / 2); c.lineTo(-w / 2, 0); c.closePath(); c.fill(); c.lineWidth = Math.max(2, w * .015); c.strokeStyle = INK; c.stroke();
  c.beginPath(); c.arc(-w / 2 + h * .45, 0, h * .1, 0, 7); c.stroke(); txt(c, text, w * .08, 0, h * .42, INK, { max: w * .74 }); c.restore(); }
// ноты над головой
function note(c, P, s, k, sym = '♪') { if (k <= 0) return; c.save(); c.globalAlpha = clamp(k * 3) * clamp(2.2 - k); c.translate(P[0], P[1] - 60 * k * s); txt(c, sym, 0, 0, 90 * s, '#ffe9b8', { stroke: 8 * s, sc: INK }); c.restore(); }

export const SHOTS = {
  // #32 ОБЩИЙ лаборатория 1971: трое инженеров за работой (один на табурете с пинцетом, двое у приборов); панорама вправо (подпись места — ядро)
  '1|A small company in California': x => { const { t } = x;
    const v = drift({ cx: 880, cy: 540, k: 1.22 }, x, 150, 0, .03), S = LAB.L.seat('stool'), P1 = [600, 880], P2 = [1330, 880];
    scene(x, LAB.L, v, { cast: [
      { C: C.ENG, ...S, view: 'back', facing: 1, pose: { legs: [] }, keys: [[0, 'calm']], sp: '', R: { k: 1, to: [990 + 10 * wob(t, .8), 600] }, L: { k: 1, to: [900, 604] } },
      { C: C.E2, at: P1, fs: LAB.fsAt(P1[1]), view: 'threeQuarter', facing: -1, keys: [[0, 'smile']], sp: '', look: [-.5, -.1], L: { k: 1, to: [520 + 8 * wob(t, 1.1), 560] } },
      { C: C.E3, at: P2, fs: LAB.fsAt(P2[1]), view: 'threeQuarter', facing: -1, keys: [[0, 'calm']], sp: '', look: [-.4, .2], L: { k: 1, to: [1260, 560 + 6 * wob(t, .9)] }, heldL: A.held(A.PROP.sheet(), { a: .3 }) }] }); },

  // #33 ВСТАВКА пинцет поднимает крошечный чип; на «first» табличка «INTEL 4004 — WORLD'S FIRST MICROPROCESSOR»
  "1|makes the world's first commercial microprocessor.": x => { const { t } = x, tf = W_(x, 'first', .92);
    const v = drift(LAB.views.chips, x, -20, 0, .05), up = ez(t, .1, 1.0);
    scene(x, LAB.L, v, { blur: 6, over: c => { const hp = [W * .62 + 40 * up, lerp(H * .74, H * .46, up)], tip = [hp[0] - 300, hp[1] + 40];
      c.save(); c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.ellipse(W * .45, H * .86, 380, 40, 0, 0, 7); c.fill(); c.restore();
      const ar = A.insertArm(c, { C: C.ENG, sh: [W - 60, H * .3], hand: hp, k: 2.6, held: A.held(tweezers, { abs: Math.PI + .14 }), grip: 'pinch', side: -1 }), ta = Math.PI + .14;
      chip4004(c, [ar.hand[0] + Math.cos(ta) * 112 * 2.6, ar.hand[1] + Math.sin(ta) * 112 * 2.6 + 18], 150, -.08);
      if (t > tf) plaque(c, W / 2, H * .16, 1180, 120, "INTEL 4004 — WORLD'S FIRST MICROPROCESSOR", { size: 50, a: -.02 * (1 - ez(t, tf, .3)) }); } }); },

  // #34 КРУПНО чип на ладони инженера: на «brain» над чипом вспыхивает схема-мозг «CPU = THE BRAIN»
  '1|A whole computer brain': x => { const { t } = x, tb = W_(x, 'brain', .72), P = [1000, 950], fs = LAB.fsAt(950);
    const v = drift({ cx: 1060, cy: 520, k: 2.1 }, x, 0, -8, .06), hand = [P[0] + 215 * fs, P[1] - 420 * fs - 20 * ez(t, 0, .5)];   // ревью 1 #34: кисть в сторону — мозг над чипом, а не на лице
    scene(x, LAB.L, v, { blur: 3, cast: [{ C: C.ENG, at: P, fs, view: 'front', facing: 1, keys: [[0, 'smile'], [tb + .05, 'happy']], sp: '', look: [.6, .3], R: { k: 1, to: hand } }],
      over: (c, r) => { const q = r[0]; if (!q) return; chip4004(c, [q.hr[0], q.hr[1] - 14 * q.s], 54 * q.s, -.1, { label: false });
        const bx = Math.max(q.hr[0] + 60 * q.s, q.head[0] + 300 * q.s); c.save(); c.strokeStyle = 'rgba(138,224,255,.6)'; c.lineWidth = 4; c.setLineDash([10, 8]); if (t > tb) { c.beginPath(); c.moveTo(q.hr[0], q.hr[1] - 30 * q.s); c.lineTo(bx, q.hr[1] - 170 * q.s); c.stroke(); } c.restore();
        brainChip(c, [bx, q.hr[1] - 260 * q.s], 120 * q.s, (t - tb) / .3);
        if (t > tb) bigNum(c, 'CPU = THE BRAIN', W / 2, H * .13, 84, (t - tb - .05) / .3); } }); },

  // #35 СВЕРХКРУПНО палец с чипом на ногте: на «fingernail» обводка «≈ FINGERNAIL»
  '1|on a chip the size of a fingernail.': x => { const { t } = x, tf = W_(x, 'fingernail', 1.68);
    const v = drift(LAB.views.chips, x, 10, 0, .05), u = ez(t, 0, .7);
    scene(x, LAB.L, v, { blur: 6, over: c => { const tipP = [W * .52 + 30 * (1 - u), H * .56 + 20 * (1 - u)], sh = [W * .1, H + 420];
      const r = A.insertArm(c, { C: C.ENG, sh, hand: [tipP[0] - 150, tipP[1] + 70], k: 6, grip: 'pointF', side: 1, a: -.38 });
      const fa = -.38, nail = [r.hand[0] + Math.cos(fa) * 13.5 * 6 * 2.05, r.hand[1] + Math.sin(fa) * 13.5 * 6 * 2.05 - 16]; c.save(); c.translate(...nail); c.rotate(-.38); c.fillStyle = '#e8d8c8'; c.beginPath(); c.ellipse(0, 0, 70, 30, 0, 0, 7); c.fill(); c.lineWidth = 4; c.strokeStyle = INK; c.stroke(); c.restore();
      chip4004(c, [nail[0] - 2, nail[1] - 6], 120, -.38, { label: false });
      if (t > tf - .05) { const pts = A.ellipsePts(nail[0], nail[1] - 4, 130, 80), pp = A.penPath({ pts, t0: tf - .05, dur: .3, col: '#ffd24a', w: 8 }); pp.draw(c, t); bigNum(c, '≈ FINGERNAIL', nail[0] + 40, nail[1] - 190, 76, (t - tf - .1) / .3); } } }); },

  // #36 ОБЩИЙ магазин ПК: на «PC» продавец ставит на витрину бежевый ПК (подпись — ядро)
  '1|Then comes the PC.': x => { const { t } = x, tp = W_(x, 'PC', .54);
    // ревью 1 #36: продавец за прилавком-витриной (точка clerk) опускает ПК на прилавок — кисти держат корпус с боков до самого стола, потом отпускают
    const v = drift({ cx: 1010, cy: 480, k: 2.9 }, x, -24, 0, .04), ST = PC.L.stand('clerk'), P = [1036, ST.at[1]], fs = ST.fs, SPOT = [1062, 557], PW = 104;
    const u = ez(t, tp - .45, .45), base = [SPOT[0], lerp(SPOT[1] - 70, SPOT[1], u)], rel = ez(t, tp + .12, .3);
    const grip = sd => [base[0] + sd * PW * .5, base[1] - PW * .16];
    scene(x, PC.L, v, { cast: [{ C: C.SELL, at: P, fs, view: 'threeQuarter', facing: 1, keys: [[0, 'smile'], [tp + .1, 'happy']], sp: '', look: [.3, .5 - .4 * rel],
      L: rel < 1 ? { k: 1 - rel * .999, to: grip(-1) } : { k: 0 }, R: rel < 1 ? { k: 1 - rel * .999, to: grip(1) } : { k: 0 } }],
      items: [{ y: 670, draw: c => beigePC(c, toS(v, base), PW * v.k) }] }); },

  // #37 СПЛИТ (своя постановка, ревью 1 S2: окна не пустые): слева ПК 90-х с окнами программы — «MICROSOFT — SOFTWARE» на «Microsoft»;
  // справа чип 4004 с первого кадра — на «Intel» он вспыхивает мозгом-схемой и «INTEL — THE BRAIN»
  '1|Microsoft writes the software': x => { const { t } = x, tm = W_(x, 'Microsoft', 0), ti = W_(x, 'Intel', 1.76);
    splitPanes(x, [
      { at: tm, label: 'MICROSOFT — SOFTWARE', size: 54, glow: '160,200,255', draw: (c, cx, pw, t, u) => { const S = [cx, H * .8]; beigePC(c, S, 560);
        const sx = cx - 560 * .28, sy = H * .8 - 504 * .92, sw = 560 * .56, sh = 504 * .46; c.save(); c.beginPath(); c.rect(sx, sy, sw, sh); c.clip();
        for (let i = 0; i < 3; i++) { const k = clamp((u - i * .25) / .2), wx = sx + 20 + i * 40, wy = sy + 18 + i * 34; if (k <= 0) continue; c.globalAlpha = k;
          c.fillStyle = '#d8d8e0'; c.fillRect(wx, wy, sw * .6, sh * .56); c.fillStyle = '#1e3a8a'; c.fillRect(wx, wy, sw * .6, 22); c.lineWidth = 2; c.strokeStyle = INK; c.strokeRect(wx, wy, sw * .6, sh * .56);
          c.fillStyle = 'rgba(40,40,60,.5)'; for (let j = 0; j < 4; j++) c.fillRect(wx + 12, wy + 36 + j * 18, sw * .6 * (j % 2 ? .5 : .75), 6); } c.restore(); } },
      { at: ti, label: 'INTEL — THE BRAIN', size: 54, glow: '138,224,255', draw: (c, cx, pw, t, u) => { const P = [cx, H * .6]; if (u > 0) brainChip(c, [cx, H * .36], 170, u / .3);
        chip4004(c, P, 470, -.04); if (u > 0) glowSpot(c, P[0], P[1], 300, '138,224,255', .35 * clamp(u / .2)); } }]); },

  // #38 ВСТАВКА баннер над кассой: половинки «WIN» и «TEL» съезжаются в «WINTEL»
  '1|People call it "Wintel."': x => { const { t } = x, tw = W_(x, 'Wintel', .56), u = E.outBack(clamp((t - tw + .25) / .3));
    const v = drift(PC.views.counter, x, 0, -6, .05);
    scene(x, PC.L, v, { blur: 3, over: c => { const y = H * .32, g = lerp(300, 0, u); c.save(); c.strokeStyle = '#3a3a44'; c.lineWidth = 6; c.beginPath(); c.moveTo(W / 2 - 500, 0); c.lineTo(W / 2 - 500, y - 110); c.moveTo(W / 2 + 500, 0); c.lineTo(W / 2 + 500, y - 110); c.stroke(); c.restore();
      plaque(c, W / 2 - 230 - g, y, 460, 220, 'WIN', { bg: '#1e56b0', col: '#f4f6fa', size: 150, a: -.02 * (1 - u) }); plaque(c, W / 2 + 230 + g, y, 460, 220, 'TEL', { bg: BLUE, col: '#f4f6fa', size: 150, a: .02 * (1 - u) });
      if (u > .95) glowSpot(c, W / 2, y, 700, '140,190,255', .25 * (1 - clamp((t - tw) / .6))); } }); },

  // #39 СРЕДНИЙ директор Intel у стенда: ПК 90-х (реальный масштаб) на стенде-тумбе у пояса; на «Inside» он хлопает стикер «INTEL INSIDE» на передний бок системника (smug)
  // ревью 1 #39: стикер крупно на корпусе, не за головой; ПК не гигантский; кисть дотягивается (тумба рядом с героем)
  '1|INTEL EXEC: Intel Inside.': x => { const { t } = x, ti = W_(x, 'Inside', .4), P = [762, 905], fs = PC.fsAt(905), PCP = [640, 712], PW = 112, ST = [PCP[0] + PW * .27, PCP[1] - PW * .9 * .15];
    const v = drift({ cx: 700, cy: 640, k: 2.4 }, x, 12, 0, .04), pr = A.press(t, { t0: ti, at: ST, fs, from: [P[0] - 70 * fs, P[1] - 470 * fs], to: [P[0] - 110 * fs, P[1] - 380 * fs], tip: [0, 0], come: .3 });
    scene(x, PC.L, v, { cast: [{ C: C.EXEC, at: P, fs, view: 'threeQuarter', facing: -1, keys: [[0, 'smile'], [ti + .1, 'smug']], look: t < ti + .3 ? [-.6, .4] : [-.2, 0], L: pr, R: { k: 1, to: [P[0] + 120 * fs, P[1] - 420 * fs] } }],
      items: [{ y: 935, draw: c => { const T0 = toS(v, [PCP[0] - 72, PCP[1]]), T1 = toS(v, [PCP[0] + 72, 902]), k = v.k; c.save(); c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.ellipse((T0[0] + T1[0]) / 2, T1[1], 90 * k, 12 * k, 0, 0, 7); c.fill();
        c.fillStyle = '#3a3448'; c.fillRect(T0[0], T0[1], T1[0] - T0[0], T1[1] - T0[1]); c.lineWidth = 3; c.strokeStyle = INK; c.strokeRect(T0[0], T0[1], T1[0] - T0[0], T1[1] - T0[1]);
        c.fillStyle = '#4a4258'; c.fillRect(T0[0] - 6 * k, T0[1] - 6 * k, T1[0] - T0[0] + 12 * k, 10 * k); c.strokeRect(T0[0] - 6 * k, T0[1] - 6 * k, T1[0] - T0[0] + 12 * k, 10 * k);
        c.fillStyle = BLUE; c.fillRect(T0[0], T0[1] + 40 * k, T1[0] - T0[0], 16 * k); c.restore();
        beigePC(c, toS(v, [PCP[0], PCP[1] - 6]), PW * k); if (pr.mark) insideSticker(c, toS(v, ST), 44 * k, 1, -.06); } }],
      over: (c, r) => { if (!r[0]) return; armsOver(c, r[0]); if (!pr.mark) insideSticker(c, r[0].hl, 44 * v.k, 1, -.3); } }); },

  // #40 КРУПНО помощник с блокнотом (question)
  '1|AIDE: Inside what?': x => { const { t } = x, P = [1160, 1000], fs = PC.fsAt(1000);
    const v = drift({ cx: 1130, cy: 660, k: 2.4 }, x, -10, 0, .06);
    scene(x, PC.L, v, { blur: 3, cast: [{ C: C.AIDE, at: P, fs, view: 'threeQuarter', facing: -1, keys: [[0, 'question']], look: [-.5, 0], tilt: -.1 * ez(t, .2, .3),
      L: { k: 1, to: [P[0] - 120 * fs, P[1] - 520 * fs] }, heldL: A.held(A.PROP.folder('#e8e2d4', 90, 120), { abs: -Math.PI / 2 + .2 }), R: { k: 1, to: [P[0] - 60 * fs, P[1] - 560 * fs] }, heldR: A.held(A.PROP.pen(), { abs: -1.2 }) }] }); },

  // #41 ВСТАВКА стикеры на всём: на «Everything» «INTEL INSIDE» летят на кассу, тостер и лоб помощника (delight)
  '1|INTEL EXEC: Everything.': x => { const { t } = x, te = W_(x, 'Everything', 0) + .05, P = [1160, 1000], fs = PC.fsAt(1000);
    const v = drift({ cx: 1060, cy: 560, k: 1.6 }, x, 0, 0, .05), k = i => clamp((t - te - i * .12) / .16);
    scene(x, PC.L, v, { cast: [{ C: C.AIDE, at: P, fs, view: 'threeQuarter', facing: -1, keys: [[0, 'surprised'], [te + .3, 'delight']], sp: '', look: [-.5, -.1], L: { k: 1, to: [P[0] - 140 * fs, P[1] - 520 * fs] }, heldL: A.held(A.PROP.folder('#e8e2d4', 90, 120), { abs: -Math.PI / 2 + .2 }) }],
      items: [{ y: 700, draw: c => register(c, v, [900, 668], 150, { sticker: k(0) }) }], back: c => toaster(c, v, [1380, 645], 110, { sticker: k(1) }),
      over: (c, r) => { const q = r[0]; if (!q) return; const u = k(2), S = [q.head[0] - 20 * q.s, q.head[1] - 60 * q.s]; if (u > 0) insideSticker(c, S, 120 * q.s, u, .2);
        for (let i = 0; i < 3; i++) { const f = clamp((t - te - i * .12 + .16) / .16); if (f > 0 && f < 1) streak(c, [lerp(-100, S[0], f) - 160, lerp(H * .4, S[1], f)], [lerp(-100, S[0], f), lerp(H * .4, S[1], f)], 10); } } }); },

  // #44 ВСТАВКА полка: огромная коробка «INTEL»; на «AMD» рядом встаёт крошечная «AMD»
  '1|its main rival, AMD,': x => { const { t } = x, ta = W_(x, 'AMD', 1.06);
    const v = drift(PC.views.pcsR, x, -30, 0, .05);
    scene(x, PC.L, v, { blur: 6, over: c => { c.save(); c.fillStyle = 'rgba(40,24,14,.55)'; c.fillRect(0, H * .78, W, H * .22); c.restore();
      box(c, [W * .42, H * .5], 620, 620, 'INTEL', BLUE, { sticker: true });
      if (t > ta - .02) { const y = drop(t, ta - .02, H * .74, 300, .3); box(c, [W * .74, y - 30], 200, 190, 'AMD', '#2a7a3a', { ts: 70 }); } } }); },   // ревью 1 #44: AMD — маленькая, но читается (200 px, кегль 70)

  // #45 СРЕДНИЙ продавец за прилавком: на прилавке большая «INTEL» и маленькая «AMD»; на «other» он прижимает к «AMD» ценник «THE OTHER ONE» — ценник остаётся (smug)
  // ревью 1 #45 (блокер): коробка не исчезает, ценник в кисти до касания, после — наклеен на коробку (A.press), кисть уходит в покой
  '1|was often called "the other one."': x => { const { t } = x, to = W_(x, 'other', 1.36), ST = PC.L.stand('clerk'), P = [985, ST.at[1]], fs = ST.fs, AMD = [1040, 557], INT = [842, 557];
    const v = drift({ cx: 960, cy: 470, k: 2.5 }, x, 10, 0, .05), TG = [AMD[0] + 6, AMD[1] - 13], pr = A.press(t, { t0: to, at: TG, fs, from: [P[0] + 90 * fs, P[1] - 430 * fs], tip: [0, 0], come: .35, away: .35 });
    scene(x, PC.L, v, { cast: [{ C: C.SELL, at: P, fs, facing: 1, keys: [[0, 'calm'], [to, 'smug']], sp: '', look: t < to + .3 ? [.5, .55] : [.1, 0], R: pr, view: 'threeQuarter' }],
      items: [{ y: 670, draw: c => { const SI = toS(v, INT), SA = toS(v, AMD), k = v.k; box(c, [SI[0], SI[1] - 62 * k], 124 * k, 124 * k, 'INTEL', BLUE, { sticker: true });
        box(c, [SA[0], SA[1] - 36 * k], 84 * k, 72 * k, 'AMD', '#2a7a3a', { ts: 24 * k });
        if (pr.mark) tag(c, toS(v, TG), 78 * k, 'THE OTHER ONE', 1, -.1); } }],
      over: (c, r) => { if (!pr.mark && r[0]) tag(c, r[0].hr, 78 * v.k, 'THE OTHER ONE', 1, -.3); } }); },

  // #47 КРУПНО телевизор в магазине: реклама Intel; на «four» по экрану бегут «4 NOTES»
  '1|Its jingle four notes': x => { const { t } = x, tf = W_(x, 'four', .98);
    const v = drift(PC.views.pcsL, x, 20, 0, .05);
    scene(x, PC.L, v, { blur: 6, over: c => { const z = 1 + .04 * ez(t, 0, x.d); c.save(); c.translate(W / 2, H / 2 + 30); c.scale(z, z);
      c.fillStyle = '#3a3640'; c.beginPath(); c.roundRect(-560, -380, 1120, 760, 50); c.fill(); c.lineWidth = 10; c.strokeStyle = INK; c.stroke();
      c.save(); c.beginPath(); c.roundRect(-480, -320, 820, 620, 60); c.clip(); c.fillStyle = '#0c1a3a'; c.fillRect(-480, -320, 820, 620);
      const g = c.createRadialGradient(-70, -10, 10, -70, -10, 520); g.addColorStop(0, 'rgba(120,170,255,.45)'); g.addColorStop(1, 'rgba(120,170,255,0)'); c.fillStyle = g; c.fillRect(-480, -320, 820, 620);
      insideSticker(c, [-70, -40], 360, 1, 0);
      if (t > tf) for (let i = 0; i < 4; i++) note(c, [-330 + i * 170, 210], 1, (t - tf - i * .08) / .5);
      if (t > tf) txt(c, '4 NOTES', -70, 230, 70, '#ffe9b8', { stroke: 8 });
      for (let y = -320; y < 300; y += 8) { c.fillStyle = 'rgba(0,0,0,.12)'; c.fillRect(-480, y, 820, 3); } c.restore();
      c.fillStyle = '#2a262e'; for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(440, -220 + i * 110, 34, 0, 7); c.fill(); c.stroke(); } c.restore(); } }); },

  // #49 СРЕДНИЙ помощник дирижирует: на каждое «bum» над головой нота; на «BUM» витрина вспыхивает (delight)
  '1|AIDE: Bum, bum, bum, BUM.': x => { const { t } = x, P = [960, 900], fs = PC.fsAt(900);
    const bw = WORDS.filter(w => w.sp === 'AIDE' && w.s >= x.s.start - 1e-3 && w.s < x.s.end).map(w => w.s - x.s.start), beats = bw.length === 4 ? bw : [0, .2, .52, .86], v = drift({ cx: 960, cy: 600, k: 2.2 }, x, 0, -10, .06);
    const ph = beats.reduce((a, b, i) => (t >= b ? i : a), -1), sw = Math.sin(clamp((t - (beats[Math.max(0, ph)] || 0)) / .2) * Math.PI);
    scene(x, PC.L, v, { cast: [{ C: C.AIDE, at: P, fs, view: 'front', facing: 1, keys: [[0, 'smile'], [beats[3], 'delight']], look: [0, -.2], tilt: .06 * Math.sin(t * 9),
      L: { k: 1, to: [P[0] - 200 * fs, P[1] - (640 + 80 * sw * (ph % 2 ? 1 : -1)) * fs] }, R: { k: 1, to: [P[0] + 200 * fs, P[1] - (640 + 80 * sw * (ph % 2 ? -1 : 1)) * fs] }, heldR: A.held(A.PROP.pen('#e8e4da', 80), { a: -.2 }) }],
      back: c => { const fl = t > beats[3] ? 1 - clamp((t - beats[3]) / .7) : 0; if (fl > 0) { const S = toS(v, [960, 470]); glowSpot(c, S[0], S[1], 900, '255,230,170', .5 * fl); } },
      over: (c, r) => { const q = r[0]; if (q) beats.forEach((b, i) => note(c, [q.head[0] + (i - 1.5) * 170 * q.s, q.head[1] - 210 * q.s], q.s * (i === 3 ? 2.2 : 1.4), (t - b) / .7, i === 3 ? '♫' : '♪')); } }); },

  // #50 СРЕДНИЙ инженер у доски: на «design» пишет мелом «DESIGN» и рисует схему чипа (переносная доска на мольберте — настенная за верстаком недосягаема)
  "1|Intel didn't just design chips.": x => { const { t } = x, td = W_(x, 'design', .76), P = [1070, 990], fs = LAB.fsAt(990);
    const v = drift({ cx: 1260, cy: 600, k: 1.5 }, x, 20, 0, .05), pen = A.pen({ text: 'DESIGN', x: 40, y: 80, size: 90, col: '#f4f0e4', t0: td - .1, dur: .7 });
    const surf = q => [EASEL.x + q[0], EASEL.y + q[1]], wr = A.writeHand(t, pen, surf, fs, { grip: [-10, 40] });
    // ревью 1 #50: схема — квадрат-кристалл с ножками со всех сторон (было похоже на корону)
    const sq = A.penPath({ pts: [[90, 160], [200, 160], [200, 260], [90, 260], [90, 160]], t0: td + .6, dur: .3, col: '#f4f0e4', w: 5 });
    const pins = [110, 145, 180].flatMap((q, i) => [[[q, 160], [q, 138]], [[q, 260], [q, 282]], [[90, 180 + i * 35 - 10], [68, 180 + i * 35 - 10]], [[200, 180 + i * 35 - 10], [222, 180 + i * 35 - 10]]])
      .map((pts, i) => A.penPath({ pts, t0: td + .9 + i * .02, dur: .06, col: '#f4f0e4', w: 4 }));
    scene(x, LAB.L, v, { back: c => easel(c, v, (q, w, h) => { pen.draw(q, t); sq.draw(q, t); pins.forEach(p => p.draw(q, t)); }),
      cast: [{ C: C.ENG, at: P, fs, view: 'threeQuarter', facing: 1, keys: [[0, 'calm'], [td + .7, 'smile']], sp: '', look: [.6, -.3], R: { k: wr.k, to: wr.to }, heldR: wr.hold }] }); },

  // #51 ОБЩИЙ чистая комната: люди в белых костюмах; на «factories» включаются ряды ламп
  '1|It built them in its own factories,': x => { const { t } = x, tf = W_(x, 'factories', .9);
    const v = drift({ cx: 960, cy: 540, k: 1.1 }, x, 0, -20, .12);
    const w1 = A.walk(t, { C: C.SUIT, path: [[880, 760], [900, 690]], t0: 0, t1: x.d, fs: FAB.fsAt, view: 'back' }), w2 = A.walk(t, { C: C.SUIT, path: [[1120, 880], [1250, 860]], t0: .2, t1: x.d, fs: FAB.fsAt, view: 'side' });
    scene(x, FAB.L, v, { cast: [{ C: C.SUIT, at: w1.at, fs: w1.fs, view: w1.view, facing: w1.facing, pose: w1.pose, swing: w1.swing, keys: [[0, 'calm']], sp: '' },
      { C: C.SUIT, at: w2.at, fs: w2.fs, view: w2.view, facing: w2.facing, pose: w2.pose, swing: w2.swing, keys: [[0, 'calm']], sp: '', seed: 7 }],
      over: c => fabLamps(c, v, t, tf) }); },

  // #52 ВСТАВКА ворота цеха: на «fabs» над воротами загорается табличка «FAB»
  '1|called fabs.': x => { const { t } = x, tf = W_(x, 'fabs', .22), on = neonK(t, tf - .02);
    const v = drift(FAB.views.far, x, 0, -6, .05);
    scene(x, FAB.L, v, { over: c => { const S = toS(v, [960, 452]), B = toS(v, [712, 470]), B2 = toS(v, [1236, 470]); c.save();   // ревью 1 #52: табличка на балке ворот (кронштейны), не в воздухе
      c.fillStyle = '#6a6458'; c.fillRect(B[0], B[1] - 14 * v.k, B2[0] - B[0], 22 * v.k); c.lineWidth = 4; c.strokeStyle = INK; c.strokeRect(B[0], B[1] - 14 * v.k, B2[0] - B[0], 22 * v.k);
      c.fillStyle = '#3a3a40'; for (const dx of [-200, 200]) c.fillRect(S[0] + dx - 8, S[1] + 60, 16, B[1] - S[1] - 60); c.fillStyle = '#1a1a20'; c.beginPath(); c.roundRect(S[0] - 260, S[1] - 90, 520, 180, 16); c.fill(); c.lineWidth = 8; c.strokeStyle = INK; c.stroke();
      c.shadowColor = '#ffe27a'; c.shadowBlur = 40 * on; txt(c, 'FAB', S[0], S[1] + 6, 140, on > .5 ? '#ffe27a' : '#4a4630', { ls: 20 }); c.restore(); if (on > .5) glowSpot(c, S[0], S[1], 400, '255,226,122', .3 * on); } }); },

  // #55 ОБЩИЙ директор Intel в кресле с короной: на «king» корона блестит (smug)
  "1|But when you're the king for thirty years,": x => { const { t } = x, tk = W_(x, 'king', 1.12), S = { at: [970, 612], fs: .56, pin: 'seat' };
    const v = drift({ cx: 975, cy: 470, k: 1.7 }, x, 0, 10, .08);
    scene(x, CEO.L, v, { night: true, cast: [{ C: C.EXEC, ...S, view: 'front', facing: 1, pose: { legs: [] }, keys: [[0, 'smug']], sp: '', look: [.1, 0], tilt: .05 * Math.sin(t * 1.5), L: { k: 1, to: [885, 592] }, R: { k: 1, to: [1055, 592] } }],
      over: (c, r) => { const q = r[0]; if (!q) return; armsOver(c, q); const CP = [q.head[0], q.head[1] - 120 * q.s]; crown(c, CP, 150 * q.s, t > tk ? 1 - clamp((t - tk) / .5) : 0);
        const g = t > tk ? Math.sin(Math.PI * clamp((t - tk) / .45)) : 0; if (g > 0) starGlint(c, [CP[0] + 40 * q.s, CP[1] - 75 * q.s], 90 * q.s * g); } }); },   // ревью 1 #55: блик-звезда на «king»

  // #56 ВСТАВКА дверь кабинета: на «door» дверь приоткрывается, в щели три тени «TSMC · NVIDIA · APPLE»
  '1|you stop looking at the door.': x => { const { t } = x, td = W_(x, 'door', 1.08), u = ez(t, td - .25, .4);
    const v = drift({ cx: 200, cy: 420, k: 2.2 }, x, 0, 0, .05);
    scene(x, CEO.L, v, { blur: 6, night: true, over: c => { const X0 = 520, Y0 = 40, DW = 760, DH = 1040, gap = 420 * u;
      c.fillStyle = '#0c0a10'; c.fillRect(X0, Y0, DW, DH);
      if (gap > 2) { c.save(); c.beginPath(); c.rect(X0, Y0, gap + 6, DH); c.clip(); const g = c.createLinearGradient(X0, 0, X0 + gap, 0); g.addColorStop(0, 'rgba(255,236,200,.85)'); g.addColorStop(1, 'rgba(255,236,200,.35)'); c.fillStyle = g; c.fillRect(X0, Y0, gap + 6, DH);
        ['TSMC', 'NVIDIA', 'APPLE'].forEach((n, i) => { const sx = X0 + 70 + i * 140, sy = Y0 + 330 + (i % 2) * 40, sc = 1 - i * .12; c.fillStyle = 'rgba(14,10,18,.9)'; c.beginPath(); c.arc(sx, sy, 58 * sc, 0, 7); c.fill();
          c.beginPath(); c.ellipse(sx, sy + 250 * sc, 92 * sc, 180 * sc, 0, 0, 7); c.fill(); c.fillRect(sx - 30 * sc, sy + 400 * sc, 18 * sc, 300); c.fillRect(sx + 12 * sc, sy + 400 * sc, 18 * sc, 300); }); c.restore(); }
      c.save(); c.translate(X0 + gap, Y0); c.scale(1 - .25 * u, 1); const g2 = c.createLinearGradient(0, 0, DW, 0); g2.addColorStop(0, '#6a3e22'); g2.addColorStop(1, '#4a2a16'); c.fillStyle = g2; c.fillRect(0, 0, DW, DH);
      c.lineWidth = 10; c.strokeStyle = INK; c.strokeRect(0, 0, DW, DH); c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 6; c.strokeRect(80, 80, DW - 160, 380); c.strokeRect(80, 540, DW - 160, 420);
      c.fillStyle = '#d4a548'; c.beginPath(); c.arc(DW - 90, DH * .5, 26, 0, 7); c.fill(); c.lineWidth = 4; c.strokeStyle = INK; c.stroke(); c.restore();
      c.lineWidth = 14; c.strokeStyle = '#2a1a10'; c.strokeRect(X0 - 7, Y0 - 7, DW + 14, DH + 14);
      ['TSMC', 'NVIDIA', 'APPLE'].forEach((n, i) => { const k2 = clamp((t - td - i * .1) / .2); if (k2 > 0) plaque(c, X0 + 70 + i * 140, Y0 + 130 + i * 95 + 30 * (1 - E.outBack(k2)), 200, 80, n, { size: 46, bg: i === 1 ? NV : i === 2 ? '#d8d8e0' : '#c83a2a', col: i === 2 ? INK : '#fff', a: (i - 1) * .06 }); }); } }); },
};

// огни чистой комнаты (ревью 1 S6, #51/#125): лампы-панели потолка плейта гаснут до слова и включаются ПО ОДНОЙ волной вглубь, свет — пятнами под лампами
// (общий свет кадра не меняется). flick(i) -> множитель лампы i (мигание одной лампы, #125)
export const FAB_LAMPS = [[958, 32, 225, 28], [958, 130, 190, 22], [958, 198, 160, 18], [958, 254, 140, 15], [958, 300, 120, 13], [958, 336, 104, 11], [958, 363, 92, 10], [958, 386, 80, 9],
  [190, 30, 150, 30], [296, 120, 112, 24], [575, 333, 58, 12], [1726, 30, 150, 30], [1612, 120, 112, 24], [1340, 333, 58, 12]];
export function fabLamps(c, v, t, t0, flick = null) { FAB_LAMPS.forEach(([x0, y0, w0, h0], i) => { const depth = i < 8 ? i : i < 11 ? (i - 8) * 2.5 : (i - 11) * 2.5;
  let u = ez(t, t0 + depth * .07 + (i >= 8 ? .03 : 0), .06); if (flick) u *= flick(i); const S = toS(v, [x0, y0]), w = w0 * v.k, h = h0 * v.k;
  c.save(); c.fillStyle = '#9a9070'; c.globalAlpha = 1 - u; c.beginPath(); c.roundRect(S[0] - w / 2, S[1] - h / 2, w, h, h * .2); c.fill(); c.restore();
  if (u > 0) { c.save(); c.globalCompositeOperation = 'screen'; c.fillStyle = `rgba(255,250,200,${(.9 * u).toFixed(3)})`; c.beginPath(); c.roundRect(S[0] - w / 2, S[1] - h / 2, w, h, h * .2); c.fill();
    glowSpot(c, S[0], S[1], w * .9, '255,240,160', .45 * u); c.restore(); } }); }
// блик-звезда (4 луча): центр, размер
export function starGlint(c, P, r) { c.save(); c.translate(P[0], P[1]); c.globalCompositeOperation = 'screen'; glowSpot(c, 0, 0, r * 1.2, '255,250,220', .7); c.fillStyle = '#fffbe8';
  c.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, rr = i % 2 ? r * .14 : r; c.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } c.closePath(); c.fill(); c.restore(); }
// корона на голове (экран): центр низа P, ширина w, glint 0..1 — блик пробегает
export function crown(c, P, w, glint = 0) { const h = w * .55; c.save(); c.translate(P[0], P[1]); c.lineJoin = 'round';
  c.beginPath(); c.moveTo(-w / 2, 0); c.lineTo(-w / 2, -h * .7); c.lineTo(-w * .25, -h * .35); c.lineTo(0, -h); c.lineTo(w * .25, -h * .35); c.lineTo(w / 2, -h * .7); c.lineTo(w / 2, 0); c.closePath();
  const g = c.createLinearGradient(-w / 2, -h, w / 2, 0); g.addColorStop(0, '#ffe27a'); g.addColorStop(1, '#c8902a'); c.fillStyle = g; c.fill(); c.lineWidth = Math.max(2, w * .04); c.strokeStyle = INK; c.stroke();
  for (const [x, col] of [[-w * .28, '#e83a3a'], [0, '#3a8ae8'], [w * .28, '#3ae86a']]) { c.fillStyle = col; c.beginPath(); c.arc(x, -h * .18, w * .055, 0, 7); c.fill(); c.stroke(); }
  if (glint > 0) { c.save(); c.clip(); c.globalCompositeOperation = 'screen'; const gx = lerp(-w, w, 1 - glint); const g2 = c.createLinearGradient(gx - w * .2, 0, gx + w * .2, 0); g2.addColorStop(0, 'rgba(255,255,255,0)'); g2.addColorStop(.5, 'rgba(255,255,255,.9)'); g2.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g2; c.fillRect(-w, -h, 2 * w, h); c.restore();
    glowSpot(c, w * .3, -h * .8, w * .5, '255,250,220', .8 * Math.sin(Math.PI * glint)); }
  c.restore(); }

// ревью 1 #43/#54: подписи столбиков шаблона T-chart (с кем сравнение)
const barTags = (y, xs = [472, 1439]) => (ctx, s, t) => { const k = clamp((t - .05) / .25); if (k <= 0) return; ctx.save(); ctx.globalAlpha = k; [['AMD', xs[0]], ['OTHERS', xs[1]]].forEach(([n, X]) => plaque(ctx, X, y, 190, 56, n, { size: 34, bg: '#d8d2c0' })); ctx.restore(); };
export const OVER = { '1|1971.': (ctx, s, t) => yearLeaf(ctx, t, '1971'), '1|Intel was so dominant': barTags(965), '1|Nobody could catch them.': barTags(985) };   // ревью 1 S7: листок года под титром
export const FLASH = {};
export const SKIP_PROPS = skipAll(Object.keys(SHOTS));
