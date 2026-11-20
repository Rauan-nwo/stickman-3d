// film/shots/ch04.js — постановка гл. 4 «The Ghost Investor» (исполнитель A). Ключ плана — 'глава|начало текста' (film/keys.js).
// Рисовальщик плана: x => {...}, x = { ctx, s, t, d, T, cam, camAt, solo, API }. Время — только слова (W_/W0), s.snap, s.ev (EV), s.whip.
// Локации: L13 Багамы (staging/bahamas.js), L12 суд (court.js), L14 тюрьма (prison.js), L01 биржа (nasdaq.js, ведущий), L16 Colossus (colossus_int.js, B).
// Бэнкман-Фрид в тюрьме показан с лицом (sbfPrison, роба): осуждён, приговор подтверждён в апелляции (июнь 2026) — правило 3 не действует (решение координатора 2026-11-20).
import { clamp, lerp, E, templates as TPL } from 'engine';
import { W, H, camView, toS, lerpView, cover, soft, glowSpot } from '../staging/common.js';
import { inOutExpo, gauss, env, W_, W0, EV, shake, whipU, WHIP_DUR } from './common.js';
import { person, sbf, sbfPrison, dario, daniela } from '../chars_L2.js';
import { assistant, inmate, buyer, lawyer, judge, customer, clerkFtx, clerkFtxBare } from '../chars_A.js';
import * as O20 from '../staging/openai20.js';
import * as PR from '../props.js';
import * as PA from '../props_A.js';
import { docShot, phoneShot, mapShot } from '../props_A.js';
import { finger, caption, ots, split, bust } from '../staging/kitA.js';
import * as A from '../act.js';
import * as BH from '../staging/bahamas.js';
import * as CT from '../staging/court.js';
import * as PZ from '../staging/prison.js';
import * as NQ from '../staging/nasdaq.js';
import * as CI from '../staging/colossus_int.js';

const C = { CUST: customer(), CLK: clerkFtx(), CLKB: clerkFtxBare(), SBF: sbf(), SBFP: sbfPrison(), AS: assistant(), INM: inmate(), BUY: buyer(), LAW: lawyer(), JUDGE: judge() };
const whipV = (x, va, vb, tw) => lerpView(camView(va, { ...x.cam, dx: 0 }, .2, .4), camView(vb, { ...x.cam, dx: 0 }, .2, .4), clamp(whipU(x.t, tw)));
// ---------- L13 (ревью 1) ----------
// Бэнкман-Фрид утонул в мешке: ноги скрыты (мешок их закрывает), ноутбук на коленях в двух кистях (ноутбук перед телом, кисти поверх краёв);
//   oneHand — ноутбук держит одна левая (правая свободна: большой палец), thumb 0..1 — кулак с поднятым большим пальцем
const sbfC = (o = {}, t = 0) => { const [x, y] = BH.CFG.sbf, typ = Math.sin(t * 15) * 3; const { oneHand, thumb, ...rest } = o;
  return { C: C.SBF, at: BH.CFG.sbf, pin: 'seat', stance: 'sitR', view: 'threeQuarter', facing: 1, sp: 'SBF', keys: [[0, 'smile']], look: [.3, .2], y: 1100, pose: { legs: [] },
    L: { k: 1, to: [x + 70, y - 95] }, R: { k: 1, to: [x + 145, y - 100 + typ] },
    after: (c, out) => { const a = out.hl, b = oneHand ? [out.hl[0] + 75 * out.s * .8, out.hl[1] - 4 * out.s] : out.hr, m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
      PA.laptop(c, m[0] + 6 * out.s, m[1] + 6 * out.s, 190 * out.s, -.06, null, true); c.fillStyle = '#141014'; for (const P of oneHand ? [a] : [a, b]) { c.beginPath(); c.arc(P[0], P[1], 12 * out.s, 0, Math.PI * 2); c.fill(); }
      A.track(c, 'laptop', m, 'held');
      if (oneHand && thumb > .05) { const P = out.hr, s = out.s; c.save(); c.translate(P[0], P[1]); c.fillStyle = '#141014'; c.beginPath(); c.ellipse(0, 0, 15 * s, 13 * s, 0, 0, Math.PI * 2); c.fill();
        c.lineCap = 'round'; c.strokeStyle = '#141014'; c.lineWidth = 9 * s; c.beginPath(); c.moveTo(-2 * s, -8 * s); c.lineTo(-3 * s, (-8 - 22 * thumb) * s); c.stroke(); c.restore(); } }, ...rest }; };
// ассистент стоит за столиком; hug 0..1 — прижимает папку FTX к груди (обе кисти на краях папки)
const asC = (o = {}) => { const [x, y] = BH.CFG.assistant, f = BH.CFG.assistantFs, h = o.hug || 0; const { hug, ...rest } = o;
  return { C: C.AS, at: BH.CFG.assistant, fs: f, view: 'threeQuarter', facing: -1, sp: 'ASSISTANT', keys: [[0, 'neutral']], look: [-.6, .1], y: 1000,
    L: { k: 1, to: [x - 62, lerp(y - 280, y - 350, h)] }, R: { k: 1, to: [x + 50, lerp(y - 276, y - 346, h)] },
    after: (c, out) => { const m = [(out.hl[0] + out.hr[0]) / 2, (out.hl[1] + out.hr[1]) / 2]; PA.folder(c, m[0], m[1] - 20 * out.s, 150 * out.s, 'FTX', .04 - .06 * h, '#3a6aa8');
      c.fillStyle = '#141014'; for (const P of [out.hl, out.hr]) { c.beginPath(); c.arc(P[0], P[1], 12 * out.s, 0, Math.PI * 2); c.fill(); } A.track(c, 'folder', m, 'held'); }, ...rest }; };
// окно на левом верхнем мониторе: AI LAB — FUNDING ROUND; курсор (постоянного размера) плавно идёт к INVEST за ~0.8 с и нажимает её ровно на «lab»
function investWin(x, w, h, t, tl) { x.fillStyle = '#1a2a40'; x.fillRect(0, 0, w, h); x.fillStyle = '#e8eef6'; x.fillRect(w * .06, h * .08, w * .88, h * .84); x.fillStyle = '#2a3a5a'; x.fillRect(w * .06, h * .08, w * .88, h * .16);
  x.font = `800 ${Math.round(h * .09)}px Bahnschrift, sans-serif`; x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('AI LAB — FUNDING ROUND', w / 2, h * .16, w * .84);
  x.fillStyle = '#556'; x.font = `600 ${Math.round(h * .07)}px Bahnschrift, sans-serif`; x.fillText('Series B · safety research', w / 2, h * .36, w * .8);
  const pr = t >= tl && t < tl + .12, done = t >= tl + .12; x.fillStyle = done ? '#1f8a4c' : pr ? '#16633a' : '#27ae60'; x.beginPath(); x.roundRect(w * .28 + (pr ? w * .01 : 0), h * .52 + (pr ? h * .01 : 0), w * .44 - (pr ? w * .02 : 0), h * .2 - (pr ? h * .02 : 0), h * .04); x.fill();
  x.fillStyle = '#fff'; x.font = `900 ${Math.round(h * .1)}px Bahnschrift, sans-serif`; x.fillText(done ? 'INVESTED ✓' : 'INVEST', w / 2, h * .62, w * .4);
  const u = E.inOutSine(clamp((t - tl + .85) / .8)), cx = lerp(w * .86, w * .52, u), cy = lerp(h * .9, h * .64, u), cs = h * .14;
  x.fillStyle = '#fff'; x.strokeStyle = '#111'; x.lineWidth = 2; x.beginPath(); x.moveTo(cx, cy); x.lineTo(cx, cy + cs); x.lineTo(cx + cs * .3, cy + cs * .72); x.lineTo(cx + cs * .62, cy + cs * .86); x.closePath(); x.fill(); x.stroke(); }
// мониторы краха: зелёный график; u — время от краха этого монитора: линия обрывается вниз и краснеет, затем экран гаснет (в рамке экрана — act.quad)
const MONQ = BH.CFG.MONS.map(([x0, y0, x1, y1]) => [[x0 + 10, y0 + 12], [x1 - 10, y0 + 12], [x1 - 10, y1 - 12], [x0 + 10, y1 - 12]]);
function crashScreen(q, w, h, u, i) { const off = clamp((u - .7) / .25), red = clamp(u / .25), fall = clamp(u / .4); q.fillStyle = '#0c1620'; q.fillRect(0, 0, w, h);
  q.strokeStyle = 'rgba(255,255,255,.08)'; q.lineWidth = 1; for (let k = 1; k < 4; k++) { q.beginPath(); q.moveTo(0, h * k / 4); q.lineTo(w, h * k / 4); q.stroke(); }
  q.lineWidth = h * .04; q.strokeStyle = red > 0 ? `rgb(${Math.round(lerp(93, 230, red))},${Math.round(lerp(240, 60, red))},${Math.round(lerp(138, 50, red))})` : '#5df08a'; q.beginPath();
  for (let j = 0; j <= 24; j++) { const p = j / 24, base = h * (.8 - .55 * p - .06 * Math.sin(p * 9 + i)), y = p > .7 ? lerp(base, h * (.95 + (p - .7) * .3), E.inCubic(fall)) : base; j ? q.lineTo(w * (.05 + .9 * p), y) : q.moveTo(w * .05, y); } q.stroke();
  if (off > 0) { q.fillStyle = `rgba(4,4,6,${off})`; q.fillRect(0, 0, w, h); } }
// нотки музыки ожидания: крупные, контрастные, плывут из гарнитуры вправо-вверх
function bigNotes(c, x, y, u) { if (u < 0) return; c.save(); c.font = "900 64px 'Segoe UI Symbol', 'Arial Unicode MS', sans-serif"; c.textAlign = 'center'; c.textBaseline = 'middle';
  for (let i = 0; i < 5; i++) { const q = (u * .7 + i / 5) % 1; c.globalAlpha = Math.sin(Math.PI * q); c.fillStyle = '#ffe9a8'; c.strokeStyle = '#141014'; c.lineWidth = 6; const P = [x - 60 - q * 260 + 30 * Math.sin(q * 8 + i), y - q * 300];
    c.strokeText(i % 2 ? '♪' : '♫', P[0], P[1]); c.fillText(i % 2 ? '♪' : '♫', P[0], P[1]); } c.restore(); }
// ---------- L12 ----------
const judgeC = (o = {}) => ({ C: C.JUDGE, at: CT.CFG.judge, fs: CT.CFG.judgeFs, pin: 'seat', stance: 'sitR', view: 'threeQuarter', facing: 1, keys: [[0, 'stone']], look: [.3, .3], y: 700, ...o });
const BLOCK = [1190, 452];   // подставка под молоток на скамье, справа от судьи
// замах и удар: кисть у края скамьи, молоток поднят (голова вверху) -> за 0.2 с бьёт головой по подставке -> отскок; a — угол экрана для act.held (ручка по +x)
function gavelSwing(t, ts) { const hand = [1138, 446], up = -1.25, hit = Math.atan2(BLOCK[1] - 8 - hand[1], BLOCK[0] - hand[0]);
  const a = t < ts - .2 ? up : t < ts ? lerp(up, hit, E.inCubic((t - ts + .2) / .2)) : lerp(hit, lerp(hit, up, .45), E.outCubic(clamp((t - ts) / .4)));
  return { hand, a, hit: t > ts ? t - ts : -1 }; }
// покупатель листает папку в двух кистях (flip — время: страницы перелистываются), env — держит конверт (после #169)
const buyC = (o = {}) => { const [x, y] = CT.CFG.buyer, f = CT.fsAt(y), fl = o.flip; const { flip, env, ...rest } = o;
  return { C: C.BUY, at: CT.CFG.buyer, fs: f, view: 'threeQuarter', facing: 1, sp: 'BUYER', keys: [[0, 'smirk']], look: [.3, .7], L: { k: 1, to: [x + 25, y - 260] }, R: { k: 1, to: [x + 110, y - 266] },
    after: (c, out) => { const m = [(out.hl[0] + out.hr[0]) / 2, (out.hl[1] + out.hr[1]) / 2], s = out.s; PA.folder(c, m[0], m[1] - 10 * s, 120 * s, '', .05, '#2a2a30');
      if (fl) { const p = (fl * 1.6) % 1; c.save(); c.fillStyle = '#f4f0e6'; c.strokeStyle = '#141014'; c.lineWidth = 2 * s; c.beginPath(); c.moveTo(m[0], m[1] - 52 * s); c.lineTo(m[0] + 54 * s * Math.cos(p * Math.PI), m[1] - 52 * s - 8 * s * Math.sin(p * Math.PI)); c.lineTo(m[0] + 54 * s * Math.cos(p * Math.PI), m[1] + 28 * s); c.lineTo(m[0], m[1] + 34 * s); c.closePath(); c.fill(); c.stroke(); c.restore(); }
      if (env) envFace2(c, [out.hr[0] + 6 * s, out.hr[1] + 22 * s], s);
      c.fillStyle = '#141014'; for (const P of [out.hl, out.hr]) { c.beginPath(); c.arc(P[0], P[1], 12 * s, 0, Math.PI * 2); c.fill(); } A.track(c, 'folder', m, 'held'); }, ...rest }; };
const lawC = (o = {}) => { const [x, y] = CT.CFG.lawyer; return { C: C.LAW, at: CT.CFG.lawyer, fs: CT.fsAt(y), view: 'threeQuarter', facing: -1, sp: 'LAWYER', keys: [[0, 'stone']], look: [-.6, 0], ...o }; };
// конверт ANTHROPIC SHARES: лицевая сторона w×h (для act.quad / held)
function envFace(q, w, h) { q.fillStyle = '#d8b878'; q.fillRect(0, 0, w, h); q.strokeStyle = '#141014'; q.lineWidth = Math.max(2, w * .012); q.strokeRect(0, 0, w, h); q.strokeStyle = 'rgba(0,0,0,.3)'; q.beginPath(); q.moveTo(0, 0); q.lineTo(w / 2, h * .55); q.lineTo(w, 0); q.stroke();
  q.fillStyle = '#141014'; q.font = `900 ${Math.round(h * .17)}px Bahnschrift, sans-serif`; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText('ANTHROPIC', w / 2, h * .66, w * .86); q.fillText('SHARES', w / 2, h * .85, w * .86); }
function envFace2(c, P, s) { c.save(); c.translate(P[0], P[1]); c.rotate(.15); c.translate(-30 * s, -18 * s); envFace(c, 60 * s, 36 * s); c.restore(); }
const ENV_DESK = [[1035, 585], [1205, 585], [1215, 602], [1025, 602]];   // конверт лежит на столешнице стола секретаря (в её перспективе)
// ---------- L14 ----------
const SBF_SEAT = [950, 885];   // средний табурет: ТВ справа-вверху — сидит боком к нам, лицом к экрану
const LETTER_Q = [[1010, 712], [1200, 712], [1214, 790], [996, 790]];   // письмо лежит на столе справа от него (столешница y 680–800)
const inmC = (o = {}) => ({ C: C.INM, at: PZ.CFG.inmate, fs: PZ.CFG.fs, pin: 'seat', stance: 'sitR', view: 'side', facing: 1, sp: 'INMATE', keys: [[0, 'neutral']], look: [.6, -.5], light: PZ.CFG.light, warm: PZ.CFG.warm, y: 1150, pose: { legs: [] }, ...o });
const sbfC2 = (o = {}) => ({ C: C.SBFP, at: SBF_SEAT, fs: PZ.CFG.fs, pin: 'seat', stance: 'sitR', view: 'side', facing: 1, sp: 'SBF', keys: [[0, 'stone']], look: [.8, -.7], rest: 'flat',
  light: [1, -.6], warm: '#d8fff0', y: 1150, pose: { legs: [] }, ...o });
// плашка под ним (после вип-пана, один раз, обе строки сразу целиком): u — время от появления
function sbfPlate(ctx, v, u) { if (u < 0) return; const P = toS(v, [SBF_SEAT[0], SBF_SEAT[1] + 60]), a = clamp(u / .15); ctx.save(); ctx.globalAlpha = a; const x0 = Math.min(W - 720, Math.max(60, P[0] - 330)), y0 = Math.min(H - 180, P[1]);
  ctx.fillStyle = 'rgba(8,6,12,.82)'; ctx.fillRect(x0, y0, 660, 130); ctx.fillStyle = '#f2a94e'; ctx.fillRect(x0, y0, 10, 130);
  ctx.font = "bold 52px 'Courier New', monospace"; ctx.fillStyle = '#f1e6cc'; ctx.textBaseline = 'middle'; ctx.fillText('SAM BANKMAN-FRIED', x0 + 30, y0 + 42, 610);
  ctx.font = "italic bold 34px 'Courier New', monospace"; ctx.fillStyle = '#d8c8a8'; ctx.fillText('SERVING 25 YEARS', x0 + 30, y0 + 98, 610); ctx.restore(); }
// свет экрана ТВ на героях (холодный, g 0..1 — зеленеет)
function tvGlow(c, v, g = 0, k = .6) { const P = toS(v, [SBF_SEAT[0] + 40, SBF_SEAT[1] - 470]), rgb = `${Math.round(150 - 70 * g)},255,${Math.round(220 - 110 * g)}`; glowSpot(c, P[0], P[1], 230 * v.k, rgb, .2 * k + .12 * g); }
// сверхкрупно: свет на лице со стороны ТВ (справа-сверху), зеленеет на «watch»; только на лице (не на волосах — они остаются непрозрачными)
function faceGlow(c, v, head, g) { const P = toS(v, [head[0] + 50, head[1] + 45]), rgb = `${Math.round(170 - 100 * g)},255,${Math.round(220 - 120 * g)}`; glowSpot(c, P[0], P[1], 110 * v.k, rgb, .22 + .25 * g); }
// письмо: шапка и первые строки (уже написаны), k — шапка REQUEST FOR PARDON проявилась (дописал)
function letterHead(q, w, h, k) { q.fillStyle = '#f4f0e6'; q.fillRect(0, 0, w, h); q.strokeStyle = 'rgba(0,0,0,.4)'; q.lineWidth = 1.5; q.strokeRect(0, 0, w, h);
  q.font = "700 13px 'Segoe Print', cursive"; q.fillStyle = '#1c2a6a'; q.textAlign = 'left'; q.textBaseline = 'middle'; q.fillText('Dear Mr. President,', 14, 52); q.fillText('I respectfully ask', 14, 82);
  if (k > 0) { q.save(); q.globalAlpha = k; q.font = "900 16px 'Courier New', monospace"; q.fillStyle = '#141014'; q.textAlign = 'center'; q.fillText('REQUEST FOR PARDON', w / 2, 22, w * .9); q.restore(); } }
// отражение в стекле ТВ: тёмный силуэт его головы с кудрями (он сидит лицом к экрану), внутри стекла
function reflection(x, w, h) { x.save(); x.globalAlpha = .3; x.fillStyle = '#04100c'; const cx = w * .3, cy = h * .58; x.beginPath(); x.ellipse(cx, cy, w * .075, h * .13, 0, 0, 7); x.fill();
  for (let i = 0; i < 10; i++) { x.beginPath(); x.arc(cx - w * .08 + i * w * .018, cy - h * .12 + (i % 2) * h * .02, w * .026, 0, 7); x.fill(); } x.beginPath(); x.ellipse(cx, cy + h * .32, w * .13, h * .16, 0, Math.PI, 0); x.fill(); x.restore(); }
// ---------- L16: огни одной стойки погашены, на «machine» загораются ряд за рядом (u — время от слова) ----------
function rackWake(ctx, v, u) { const R = [[392, 250], [560, 262], [560, 780], [392, 800]].map(q => toS(v, q));
  const k = clamp((u + .05) / .5); ctx.save(); ctx.beginPath(); R.forEach((p, i) => (i ? ctx.lineTo(...p) : ctx.moveTo(...p))); ctx.closePath(); ctx.clip();
  ctx.fillStyle = 'rgba(6,10,12,.78)'; ctx.fillRect(0, 0, W, H);
  for (let i = 0; i < 12; i++) { const on = E.outCubic(clamp((u - i * .045) / .1)); if (on <= 0) continue; for (const dx of [0, 1]) { const P = toS(v, [430 + dx * 60, 300 + i * 40]); ctx.fillStyle = `rgba(120,255,160,${on})`; ctx.beginPath(); ctx.arc(P[0], P[1], 5 * v.k, 0, 7); ctx.fill(); glowSpot(ctx, P[0], P[1], 22 * v.k, '90,255,140', .5 * on); } }
  ctx.restore(); }
// ---------- карта Багам (ревью 1, S8 #157/#159): острова нарисованы, на Нассау — башня биржи FTX; точки-люди стекаются, на «gone» башня рассыпается ----------
const BAHAMAS_IS = [[-78.4, 26.62, .55, .1, -.1], [-77.2, 26.45, .2, .35, .3], [-78.0, 24.6, .3, .5, .2], [-77.4, 25.05, .1, .06, 0], [-76.25, 25.0, .1, .45, -.5], [-75.6, 24.2, .07, .35, -.4], [-75.25, 23.3, .08, .35, -.6], [-76.0, 23.6, .1, .3, -.7], [-73.4, 21.1, .3, .2, 0], [-74.0, 22.5, .12, .15, .3]];
function bahamas(c, P) { c.save(); for (const [lon, lat, rx, ry, a] of BAHAMAS_IS) { const Q = P([lon, lat]), R = P([lon + rx, lat]), S2 = P([lon, lat + ry]); c.save(); c.translate(Q[0], Q[1]); c.rotate(a); c.beginPath(); c.ellipse(0, 0, Math.max(5, R[0] - Q[0]), Math.max(4, Q[1] - S2[1]), 0, 0, Math.PI * 2);
  c.fillStyle = '#8c7448'; c.fill(); c.lineWidth = 3; c.strokeStyle = '#141014'; c.stroke(); c.restore(); } c.restore(); }
function ftxTower(c, B, k = 1, crumble = 0) { if (k <= 0) return; c.save(); c.translate(B[0], B[1]); const h = 120 * k;
  if (crumble > 0) { c.fillStyle = `rgba(200,190,170,${.7 * (1 - crumble)})`; for (let i = 0; i < 26; i++) { const a = i * 2.4, r = crumble * (30 + (i % 7) * 12); c.beginPath(); c.arc(Math.cos(a) * r, -h * .5 + Math.sin(a) * r * .6 + crumble * 40, 5 * (1 - crumble), 0, Math.PI * 2); c.fill(); } }
  const hh = h * (1 - crumble); if (hh > 2) { c.fillStyle = '#2a3a5a'; c.strokeStyle = '#141014'; c.lineWidth = 3; c.beginPath(); c.rect(-22, -hh, 44, hh); c.fill(); c.stroke(); c.fillStyle = '#ffd27a'; for (let y = 10; y < hh - 8; y += 16) for (const x of [-14, 4]) c.fillRect(x, -hh + y, 8, 7);
    if (crumble < .3) { c.fillStyle = '#0e1626'; c.beginPath(); c.roundRect(-36, -hh - 34, 72, 30, 6); c.fill(); c.stroke(); c.fillStyle = '#5fb7ff'; c.font = "900 22px Bahnschrift, sans-serif"; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('FTX', 0, -hh - 19); } }
  c.restore(); }
const FROM = [[-90, 38], [-80, 40], [-97, 31], [-84, 34], [-86, 41], [-74, 41]];
function flowDots(c, P, u, gone = 0) { if (u <= 0) return; const B = P([-77.35, 25.05]); for (const [i, f] of FROM.entries()) { const A2 = P(f); for (let j = 0; j < 7; j++) { const q = (u * .7 + j / 7 + i * .13) % 1, X = lerp(A2[0], B[0], q), Y = lerp(A2[1], B[1], q) - Math.sin(q * Math.PI) * 60;
  c.fillStyle = gone > 0 ? `rgba(240,200,120,${(1 - gone) * .9})` : 'rgba(240,226,180,.9)'; c.beginPath(); c.arc(X, Y, 6, 0, Math.PI * 2); c.fill(); } } }
export const SHOTS = {
  '4|FTX was a crypto exchange': x => { const { ctx, t } = x, tm = W_(x, 'millions', 2);   // КАРТА: острова Багам к востоку от Флориды, на Нассау — башня биржи FTX; на «millions» к башне со всей Америки стекаются точки-люди; подпись BAHAMAS целиком в кадре
    mapShot(ctx, t, { view: { c: [-82, 31], span: 34 }, push: [-79, 28, 1.08, 4], labels: [{ text: 'BAHAMAS', at: [-74.4, 24.6], size: 30 }], draw: (c, P) => { bahamas(c, P); flowDots(c, P, t - tm); ftxTower(c, P([-77.35, 25.05]), E.outBack(clamp(t / .4))); } }); },
  '4|Billions of dollars belonging': x => { const { ctx, t } = x, tg = W_(x, 'gone', 2);   // КАРТА: башня FTX на Нассау; на «gone» рассыпается в пыль, точки-деньги гаснут
    mapShot(ctx, t, { view: { c: [-82, 31], span: 34 }, push: [-77.35, 25.6, 1.15, 2.6], labels: [{ text: 'BAHAMAS', at: [-74.4, 24.6], size: 30 }], draw: (c, P) => { bahamas(c, P); flowDots(c, P, t + 3, clamp((t - tg) / .4)); ftxTower(c, P([-77.35, 25.05]), 1, E.outCubic(clamp((t - tg) / .7))); } }); },

  // ===== шаблоны «телефон» (ревью 1, S8): телефон в руке клиента, палец жмёт WITHDRAW =====
  '4|CUSTOMER: Can I withdraw?': x => { const { ctx, t } = x, tw = W_(x, 'withdraw', .6);   // ПРИЛОЖЕНИЕ БИРЖИ в руке клиента: на «withdraw» палец другой руки жмёт WITHDRAW — крутится колесо загрузки
    phoneShot(ctx, t, { screen: ftxScreen(t, tw), press: { at: tw, u: .5, v: .86 } }); },
  '4|CUSTOMER: For how long?': x => { const { ctx, t } = x;   // ПРИЛОЖЕНИЕ БИРЖИ: колесо всё крутится; большой палец нетерпеливо постукивает по краю
    phoneShot(ctx, t, { screen: ftxScreen(t, -5) }); },

  // ===== шаблоны-документы (ревью 1, S8) =====
  '4|To pay customers back': x => { const { ctx, t } = x, ts = W_(x, 'sold', 2.94);   // ПОСТАНОВЛЕНИЕ СУДА О БАНКРОТСТВЕ: читаемый текст; на «sold» на полях от руки — опись (ANTHROPIC SHARES …)
    docShot(ctx, t, { head: 'court', org: 'U.S. BANKRUPTCY COURT', title: 'ORDER', size: 42, lines: ['IN RE: FTX TRADING LTD.', 'Debtors may sell', 'assets to repay', 'customers.'], hl: { line: 1, at: ts }, margin: { text: 'ANTHROPIC\nSHARES …', at: ts + .2 } }); },
  '4|In 2024, it went for': x => { const { ctx, t } = x, t4 = W_(x, '2024', .12), tb = W_(x, 'billion', 3.02);   // ОПИСЬ: на «2024» штамп SOLD — 2024 целиком на листе; на «billion» крупно вырастает ~$1.3 BILLION
    docShot(ctx, t, { head: 'contract', title: 'SCHEDULE OF ASSETS', size: 46, lines: ['ANTHROPIC SHARES', '', ''], stamp: 'SOLD — 2024', stampAt: Math.max(.75, t4), stampX: .6, stampY: .72, stampScale: .8, big: { text: '~$1.3 BILLION', at: tb, line: 2, col: '#1c1a20', size: 92 } }); },
  '4|An appeals court upheld': x => { const { ctx, t } = x, tu = W_(x, 'upheld', .78);   // РЕШЕНИЕ АПЕЛЛЯЦИИ: заголовок суда и строка дела; на «upheld» штамп AFFIRMED — JUNE 2026 целиком на листе
    docShot(ctx, t, { head: 'court', org: 'U.S. COURT OF APPEALS', title: 'OPINION', size: 44, lines: ['UNITED STATES', 'v. BANKMAN-FRIED', '', 'Conviction:'], stamp: 'AFFIRMED', stampAt: Math.max(.75, tu), stampX: .55, stampY: .6, stampScale: .85, margin: { text: 'JUNE 2026', at: Math.max(.75, tu) + .15 } }); },

  // ===== L13 Багамы 2022 (ревью 1: Бэнкман-Фрид утонул в мешке — ноги скрыты мешком, ноутбук на коленях в двух руках; ассистент в комнате до общего плана) =====
  '4|Go back to April 2022.': x => { const { ctx, t, T, cam, solo } = x, v = camView(BH.views.wide, cam, .25, .35);   // ОБЩИЙ офис: тёплый день, море за окном; Бэнкман-Фрид в мешке с ноутбуком на коленях (подпись BAHAMAS · APRIL 2022 — ядро)
    ctx.save(); shake(ctx, cam);
    BH.office(ctx, v, t, T, { solo, cast: [sbfC({ keys: [[0, 'smile']], look: [.4, .7] }, t)] });
    ctx.restore(); },
  '4|A young crypto billionaire named': x => { const { ctx, t, T, cam, solo } = x, v = camView({ cx: 800, cy: 500, k: 1.5 }, cam, .2, .4);   // СРЕДНИЙ Бэнкман-Фрид в мешке: футболка, ноутбук; за ним стена из шести мониторов (подпись SAM BANKMAN-FRIED — ядро)
    ctx.save(); shake(ctx, cam);
    BH.office(ctx, v, t, T, { solo, blur: 3, cast: [sbfC({ keys: [[0, 'smile']], look: [.3, .6] }, t)] });
    ctx.restore(); },
  '4|leads a funding round': x => { const { ctx, t, T, cam, solo, s } = x, v = camView(BH.views.mon0, cam, .1, .4), tl = W_(x, 'lab', s.snap ?? 2.46);   // ВСТАВКА монитор: курсор плавно идёт к кнопке INVEST (размер постоянный) и на «lab» нажимает её
    if (solo) return; ctx.save(); shake(ctx, cam);
    BH.office(ctx, v, t, T, { back: c => BH.mon0(c, v, (q, w, h) => investWin(q, w, h, t, tl)) });
    ctx.restore(); },
  '4|SBF: AI safety.': x => { const { ctx, t, T, cam, solo, s } = x, tw = s.whip?.t ?? 2.29, tc = W_(x, 'cause', EV(x, 0, 1.54)), to = W_(x, 'off', tw + 1);   // КРУПНО Бэнкман-Фрид: на «cause» большой палец вверх (кулак ближней руки) -> вип-пан на ASSISTANT: на «off» прижимает папку к груди
    const v = whipV(x, { cx: 470, cy: 520, k: 2.2 }, { cx: 930, cy: 500, k: 2.3 }, tw), [sx, sy] = BH.CFG.sbf;
    const th = A.hand(t, [[tc - .35, null], [tc, [sx + 110, sy - 250]]]), cl = E.inOutCubic(clamp((t - to + .3) / .35));
    ctx.save(); shake(ctx, cam);
    BH.office(ctx, v, t, T, { solo, blur: 3, cast: [sbfC({ keys: [[0, 'talk'], [tc, 'smile']], look: [.6, -.1], oneHand: true, R: th.k > .01 ? th : null, thumb: th.k }, t), asC({ keys: [[0, 'neutral'], [tw, 'worried']], hug: cl })] });
    ctx.restore(); },
  '4|SBF: Everything pays off.': x => { const { ctx, t, T, cam, solo, s } = x, tw = s.whip?.t ?? 1.31;   // СРЕДНИЙ Бэнкман-Фрид -> вип-пан к ассистенту на «Everything?» (у левого края — плечо и ноутбук Бэнкман-Фрида)
    const v = whipV(x, { cx: 500, cy: 540, k: 1.9 }, { cx: 840, cy: 520, k: 2.0 }, tw);
    ctx.save(); shake(ctx, cam);
    BH.office(ctx, v, t, T, { solo, blur: 3, cast: [sbfC({ keys: [[0, 'talk'], [tw, 'smile']], look: [.6, -.1] }, t), asC({ keys: [[0, 'neutral'], [tw, 'question']], hug: 1 })] });
    ctx.restore(); },
  '4|SBF: Eventually.': x => { const { ctx, t, T, cam, solo, s } = x, v = camView(BH.views.wide, cam, .2, .35), te = W_(x, 'Eventually', EV(x, 0, 0)), tv = A.turn(t, te + .3, { view: 'threeQuarter', facing: 1 }, { view: 'side', facing: 1 }, 6 / 30);   // ОБЩИЙ: «Eventually» — и отворачивается к мониторам; все графики зелёные; ассистент у столика с папкой
    ctx.save(); shake(ctx, cam);
    BH.office(ctx, v, t, T, { solo, back: c => BH.monitors(c, v, 'g', clamp((t - te - .3) / .5) * 6), cast: [sbfC({ ...tv, keys: [[0, 'smug']], look: tv.view === 'side' ? [1, -.4] : [.2, -.1] }, t), asC({ keys: [[0, 'worried']], hug: 1, look: [-.7, .1] })] });
    ctx.restore(); },
  '4|Seven months later, it collapsed.': x => { const { ctx, t, T, cam, solo, s } = x, v = camView(BH.views.mons, cam, .2, .4), tc = W_(x, 'collapsed', s.snap ?? 1.3);   // ОБЩИЙ мониторы: на «collapsed» линии графиков обрываются вниз и краснеют, экраны гаснут по одному (всё — в рамке каждого экрана)
    if (solo) return; ctx.save(); shake(ctx, cam);
    BH.office(ctx, v, t, T, { back: c => MONQ.forEach((Q, i) => A.quad(c, v, Q, 200, 120, (q, w, h) => crashScreen(q, w, h, t - tc - i * .09, i))) });
    ctx.restore(); },
  // ===== сплиты клиент / оператор FTX: реплика CLERK звучит дважды — ключи «#1», «#2» (keys.js) =====
  '4|CLERK: Please hold.#1': x => { const { ctx, t, T, cam, solo, s } = x, th = W_(x, 'hold', EV(x, 1, .28));   // СПЛИТ: слева клиент с телефоном у уха — встревожен; справа оператор FTX в гарнитуре; на «hold» из гарнитуры плывут крупные нотки
    split(ctx, [c => custPane(c, x), c => { if (!solo) BH.office(c, { cx: 1300, cy: 480, k: 1.6 }, t, T, { blur: 6 }); const r = bust(c, t, T, { C: C.CLK, sp: 'CLERK', headY: 420, view: 'threeQuarter', facing: -1, keys: [[0, 'calm']], look: [-.3, .2], light: BH.CFG.light });
      if (!solo) bigNotes(c, r.head[0] - 200, r.head[1] + 60, t - th); }]); },
  '4|CLERK: Please hold.#2': x => { const { ctx, t, T, cam, solo, s } = x, th = W_(x, 'hold', EV(x, 0, .28));   // СПЛИТ: на «hold» оператор снимает гарнитуру (рука по дуге к голове, гарнитура в кисти) и уходит из окна шагами
    split(ctx, [c => custPane(c, x), c => { if (!solo) BH.office(c, { cx: 1300, cy: 480, k: 1.6 }, t, T, { blur: 6 }); const fs = 1.4, Y = 420 + 712 * fs;
      const wk = A.walk(t, { C: C.CLK, path: [[W / 2, Y], [W / 2 + 1000, Y]], t0: th + .45, t1: th + 1.6, fs, view: 'side', facing: 1 }), tv = A.turn(t, th + .35, { view: 'threeQuarter', facing: -1 }, { view: 'side', facing: 1 });
      const off = t >= th + .12, hk = A.hand(t, [[th - .35, null], [th - .02, [-.0, 0]], [th + .3, [0, 0]], [th + .55, null]]);
      const HEAD = [-125, -760], DOWN = [60, -420], fig = hk.k > 0 && t < th + .3 ? (t < th - .02 ? HEAD : [lerp(HEAD[0], DOWN[0], E.inOutCubic(clamp((t - th) / .3))), lerp(HEAD[1], DOWN[1], E.inOutCubic(clamp((t - th) / .3)))]) : DOWN;
      person(c, { cx: W / 2, cy: H / 2, k: 1 }, t, T, { C: off ? C.CLKB : C.CLK, at: wk.at, fs, sp: 'CLERK', ...tv, pose: wk.pose, swing: wk.swing, keys: [[0, 'calm'], [th, 'annoyed']], look: [-.3, .2], light: BH.CFG.light,
        L: t < th - .35 ? null : { k: t > th + .3 ? 1 : hk.k, fig }, heldL: off ? A.held((q) => headsetProp(q, [0, 0], .5), { abs: Math.PI / 2, id: 'headset' }) : null }); }]); },
  // ===== L12 суд =====
  '4|He was convicted of fraud and': x => { const { ctx, t, T, cam, solo, s } = x, v = camView({ cx: 1110, cy: 430, k: 3.0 }, cam, .2, .4), tc = W_(x, 'convicted', EV(x, 0, .16)), st = gavelSwing(t, tc + .05);   // СРЕДНИЙ судья за скамьёй (герой крупно): на «convicted» молоток в кисти бьёт по подставке
    ctx.save(); ctx.translate(0, st.hit > 0 ? 6 * Math.exp(-st.hit * 12) * Math.sin(st.hit * 80) : 0); shake(ctx, cam);
    CT.court(ctx, v, t, T, { solo, cast: [judgeC({ keys: [[0, 'stone'], [tc, 'annoyed']], R: { k: 1, to: st.hand }, heldR: A.held((q) => PA.gavel(q, 0, 0, 1, 0), { abs: st.a, id: 'gavel' }) })],
      items: [{ y: 731, draw: c => { const P = toS(v, BLOCK), s2 = CT.CFG.judgeFs * v.k; c.save(); c.fillStyle = '#5a3a20'; c.strokeStyle = '#141014'; c.lineWidth = 3 * s2; c.beginPath(); c.roundRect(P[0] - 34 * s2, P[1] - 14 * s2, 68 * s2, 18 * s2, 4 * s2); c.fill(); c.stroke(); c.restore(); } }] });
    if (!solo && st.hit >= 0 && st.hit < .3) { const P = toS(v, BLOCK); glowSpot(ctx, P[0], P[1] - 10, 60 * v.k, '255,240,200', .6 * (1 - st.hit / .3)); }
    ctx.restore(); },
  '4|Including that slice of Anthropic.': x => { const { ctx, t, T, cam, solo, s } = x, v = camView(CT.views.ledge, cam, .1, .35), ta = W_(x, 'Anthropic', s.snap ?? 1.16);   // ВСТАВКА стол: юрист (через плечо, рука от его плеча) кладёт конверт ANTHROPIC SHARES плашмя на столешницу и убирает руку
    if (solo) return; const D = ENV_DESK.map(q => toS(v, q)), mid = D.reduce((a, q) => [a[0] + q[0] / 4, a[1] + q[1] / 4], [0, 0]);
    const hk = A.hand(t, [[0, [mid[0] + 330, mid[1] - 300]], [ta - .45, [mid[0] + 60, mid[1] - 120]], [ta - .02, [mid[0] + 20, mid[1] - 6]], [ta + .25, [mid[0] + 20, mid[1] - 6]], [ta + .65, [mid[0] + 420, mid[1] + 120]]]), lay = t > ta - .02;
    ctx.save(); shake(ctx, cam);
    CT.court(ctx, v, t, T, {});
    if (lay) { A.quad(ctx, null, D, 260, 156, (q, w, h) => envFace(q, w, h)); A.track(ctx, 'envelope', mid, 'lying'); }
    A.overShoulder(ctx, t, T, { C: C.LAW, side: 'R', hand: hk.to, dx: -260, dy: -40, light: CT.CFG.light, grip: lay ? 'open' : 'fist', held: lay ? null : A.held((q) => { q.save(); q.rotate(-Math.PI / 2 - .2); q.translate(-10, -40); envFace(q, 130, 78); q.restore(); }, { abs: 0, id: 'envelope' }) });
    if (t > ta) glowSpot(ctx, mid[0], mid[1], 200, '255,240,210', .2 * Math.exp(-(t - ta) * 5));
    ctx.restore(); },
  '4|BUYER: One point three?': x => { const { ctx, t, T, cam, solo, s } = x, tw = s.whip?.t ?? 1.29, t3 = W_(x, 'three', EV(x, 1, .54)), tl = W_(x, 'leave', tw + .6);   // СРЕДНИЙ покупатель листает папку в двух руках; на «three» поднимает глаза -> вип-пан на LAWYER: на «leave» протягивает ему конверт
    const v = whipV(x, CT.views.buyer, CT.views.lawyer, tw), push = E.inOutCubic(clamp((t - tl + .25) / .35)), [lx, ly] = CT.CFG.lawyer, f = CT.fsAt(ly);
    ctx.save(); shake(ctx, cam);
    CT.court(ctx, v, t, T, { solo, blur: 3, cast: [buyC({ look: t > t3 ? [.7, -.1] : [.3, .8], flip: t < t3 ? t : 0 }),
      lawC({ keys: [[0, 'stone'], [tw, 'smirk']], R: { k: 1, to: [lerp(lx - 30, lx - 75, push), lerp(ly - 240, ly - 285, push)] }, heldR: A.held((q) => { q.save(); q.rotate(Math.PI / 2 - .1); q.translate(-60, -14); envFace(q, 120, 72); q.restore(); }, { abs: 0, id: 'envelope' }) })] });
    ctx.restore(); },
  '4|BUYER: Will he mind?': x => { const { ctx, t, T, cam, solo, s } = x, tw = s.whip?.t ?? 1.13, tp = W_(x, 'prison', EV(x, 0, 1.47));   // КРУПНО покупатель с конвертом «Will he mind?» -> вип-пан на общий: юрист на «prison» показывает рукой на пустую скамью подсудимых слева
    const v = whipV(x, { cx: 780, cy: 620, k: 2.5 }, { cx: 720, cy: 640, k: 1.45 }, tw), pt = A.hand(t, [[tp - .25, null], [tp + .05, [CT.CFG.lawyer[0] - 150, CT.CFG.lawyer[1] - 320]]]), nod = gauss(t, tp + .15, .15), [lx, ly] = CT.CFG.lawyer;
    ctx.save(); shake(ctx, cam);
    CT.court(ctx, v, t, T, { solo, cast: [buyC({ keys: [[0, 'question']], look: [.6, 0], env: true }), lawC({ keys: [[0, 'stone'], [tp, 'calm']], tilt: -.12 * nod, look: t > tp ? [-1, .1] : [-.6, 0], L: pt, heldL: pt.k > .3 ? (c, P, sc) => finger(c, P, sc, Math.PI * 1.08, 1) : null })] });
    if (!solo && t > tp) { const P = toS(v, CT.CFG.defense); ctx.save(); ctx.globalAlpha = .5 * clamp((t - tp) / .3); glowSpot(ctx, P[0], P[1] - 40 * v.k, 160 * v.k, '255,240,210', .3); ctx.restore(); }
    ctx.restore(); },
  // ===== L01 биржа (локация ведущего) =====
  '4|So what are those same shares': x => { const { ctx, t, T, cam, solo, s } = x, v = camView(NQ.views.wide, cam, .25, .35), td = W_(x, 'today', s.snap ?? 1.56);   // ОБЩИЙ конфетти: на «today» на видеостене над сценой (ЗА героями) загорается ANT
    const k = E.outCubic(clamp((t - td) / .25));
    ctx.save(); shake(ctx, cam);
    NQ.stage(ctx, v, t, T, { solo, confetti: false });
    if (!solo && k > 0) { const P = toS(v, [960, 400]); ctx.save(); ctx.globalAlpha = k; ctx.font = `900 ${Math.round(110 * v.k)}px Bahnschrift, 'Arial Black', sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.shadowColor = '#9fd0ff'; ctx.shadowBlur = 40 * v.k; ctx.fillStyle = '#f2f8ff'; ctx.fillText('ANT', P[0], P[1]); ctx.restore(); glowSpot(ctx, P[0], P[1], 500 * v.k, '160,210,255', .35 * k * (1 - .5 * clamp(t - td))); }
    const r = [person(ctx, v, t, T, { C: NQ.CAST.N, at: NQ.CFG.daniela, fs: NQ.CFG.fs, sp: 'DANIELA', light: NQ.CFG.light, warm: NQ.CFG.warm, shadow: true, keys: [[0, 'smile']], look: [.4, -.5] }),
      person(ctx, v, t, T, { C: NQ.CAST.D, at: NQ.CFG.dario, fs: NQ.CFG.fs, sp: 'DARIO', light: NQ.CFG.light, warm: NQ.CFG.warm, shadow: true, keys: [[0, 'smile']], look: [-.2, -.4] })];
    if (!solo) NQ.confetti(ctx, t, v, { size: 1.2, dens: 1.1, avoid: r.map(q => [q.head[0], q.head[1], 190 * q.s]) });
    ctx.restore(); },
  // ===== L14 тюрьма (ревью 1, S15): Бэнкман-Фрид на среднем табурете боком к нам, лицом к ТВ (в профиль вправо-вверх), свет экрана на лице; плашка — под ним, после вип-пана =====
  "4|INMATE: Hey. Didn't you own that?": x => { const { ctx, t, T, cam, solo, s } = x, tw = s.whip?.t ?? 2.23, th = W_(x, 'that', EV(x, 1, 1.56));   // ОБЩИЙ комната с ТВ: эфир биржи; на «that» заключённый показывает на экран -> вип-пан на SBF: смотрит в ТВ, не отводит глаз; плашка под ним
    const v = whipV(x, { cx: 940, cy: 540, k: 1.18 }, { cx: 1080, cy: 520, k: 2.0 }, tw), pt = A.hand(t, [[th - .3, null], [th, [790, 520]]]);
    ctx.save(); shake(ctx, cam);
    PZ.hall(ctx, v, t, T, { solo, back: c => { PZ.tvScreen(c, v, (q, w, h) => PZ.tvNews(q, w, h, t)); glowSpot(c, ...toS(v, [1400, 300]), 520 * v.k, '150,255,220', .12); },
      cast: [inmC({ keys: [[0, 'talk']], look: t < th ? [.5, -.6] : [.8, -.8], R: pt, heldR: pt.k > .3 ? (c, P, sc) => finger(c, P, sc, -Math.PI * .25, 1) : null }), sbfC2({ keys: [[0, 'stone'], [tw + .3, 'calm']] })], over: c => tvGlow(c, v, 0) });
    ctx.restore(); if (!solo) sbfPlate(ctx, v, t - tw - .22); },
  '4|INMATE: What happened?': x => { const { ctx, t, T, cam, solo, s } = x, tw = s.whip?.t ?? 1.07, th = W_(x, 'happened', EV(x, 0, .18)), jump = E.outBack(clamp((t - tw - .3) / .3));   // СРЕДНИЙ сокамерник на «happened» поворачивается к нему корпусом -> вип-пан на SBF и ТВ: цифра на ТВ снова прыгает вверх, в стекле экрана — тёмное отражение его лица
    const v = whipV(x, { cx: 700, cy: 560, k: 2.0 }, { cx: 1180, cy: 430, k: 1.7 }, tw), tv = A.turn(t, th, { view: 'side', facing: 1 }, { view: 'threeQuarter', facing: 1 });
    ctx.save(); shake(ctx, cam);
    PZ.hall(ctx, v, t, T, { solo, back: c => { PZ.tvScreen(c, v, (q, w, h) => { PZ.tvNews(q, w, h, t, jump); reflection(q, w, h, t, T); }); glowSpot(c, ...toS(v, [1400, 300]), 520 * v.k, '150,255,220', .12 + .1 * jump); },
      cast: [inmC({ ...tv, keys: [[0, 'talk']], look: t > th ? [.9, .3] : [.6, -.6] }), sbfC2({ keys: [[0, 'stone'], [tw, 'calm']] })], over: c => tvGlow(c, v, jump) });
    ctx.restore(); },
  '4|He has asked for a presidential pardon.': x => { const { ctx, t, T, cam, solo, s } = x, tp = W_(x, 'pardon', s.snap ?? 1.22);   // СРЕДНИЙ Бэнкман-Фрид пишет: лист лежит на столе перед ним, он наклонён к листу, ручка в кисти — кончик ведёт строку; на «pardon» дописывает REQUEST FOR PARDON
    const v = camView({ cx: 1040, cy: 690, k: 2.1 }, cam, .15, .15), pl = A.plane(LETTER_Q, 190, 150);
    const pen = A.pen({ text: 'for clemency... — S.B.F.', x: 14, y: 112, size: 13, col: '#1c2a6a', t0: .15, dur: Math.max(.6, tp - .1), font: "'Segoe Print', cursive" });
    const wr = A.writeHand(t, pen, q => pl.pt(q[0], q[1]), PZ.CFG.fs, { grip: [-6, 30], approach: .15, retreat: .3, stay: true });
    ctx.save(); shake(ctx, cam);
    PZ.hall(ctx, v, t, T, { solo, back: c => PZ.tvScreen(c, v, (q, w, h) => PZ.tvNews(q, w, h, t)),
      items: [{ y: 1100, draw: c => { pl.item(c, v, { x: 95, y: 75, w: 180, h: 140, id: 'letter' }, (q, w, h) => { letterHead(q, w, h, clamp((t - tp + .1) / .3)); pen.draw(q, t); }); } }],
      cast: [sbfC2({ view: 'side', facing: 1, keys: [[0, 'stone']], look: [.6, .9], lean: .22, y: 1150, R: { k: wr.k, to: wr.to }, heldR: wr.hold, L: { k: 1, to: [1035, 742] } })], over: c => tvGlow(c, v, 0) });
    ctx.restore(); },
  '4|And on Thursday, he could only watch.': x => { const { ctx, t, T, cam, solo, s } = x, tw = W_(x, 'watch', s.snap ?? 1.54), g = E.inOutCubic(clamp((t - tw) / .35));   // СВЕРХКРУПНО лицо Бэнкман-Фрида (смотрит вправо-вверх на ТВ за кадром): на «watch» цифра на экране прыгает — свет на лице зеленеет
    const [sx, sy] = SBF_SEAT, head = [sx + 10, sy - 712 * PZ.CFG.fs * .62], v = camView({ cx: head[0] + 40, cy: head[1] - 10, k: 3.3 }, cam, .1, .25);
    ctx.save(); shake(ctx, cam);
    PZ.hall(ctx, v, t, T, { solo, blur: 6, cast: [sbfC2({ keys: [[0, 'stone'], [tw + .2, 'calm']], look: [.8, -.7], tilt: -.04, warm: g > .5 ? '#9fffb0' : '#d8fff0' })], over: c => faceGlow(c, v, head, g) });
    ctx.restore(); },
  // ===== L16 Colossus (локация B) =====
  "4|Let's go back to the machine.": x => { const { ctx, t, T, cam, solo, s } = x, tm = W_(x, 'machine', s.snap ?? .94), v = camView({ cx: 470, cy: 520, k: 3.2 }, cam, .1, .4);   // ВСТАВКА стойка: огни одной стойки погашены; на «machine» загораются ряд за рядом
    if (solo) return; ctx.save(); shake(ctx, cam);
    CI.scene(ctx, v, t, T, {});
    rackWake(ctx, v, t - tm);
    ctx.restore(); },
};
// экран приложения FTX: баланс, кнопка WITHDRAW; после нажатия (tp) — кнопка серая, колесо загрузки крутится без конца
const ftxScreen = (t, tp) => (q, w, h) => { q.fillStyle = '#10141c'; q.fillRect(0, 0, w, h); q.fillStyle = '#1e2636'; q.fillRect(0, 0, w, h * .1); q.fillStyle = '#e8eef6'; q.font = `900 ${Math.round(w * .12)}px Bahnschrift, sans-serif`; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText('FTX', w / 2, h * .05);
  q.fillStyle = '#8a93a2'; q.font = `700 ${Math.round(w * .07)}px Bahnschrift, sans-serif`; q.fillText('BALANCE', w / 2, h * .2); q.fillStyle = '#e8eef6'; q.font = `900 ${Math.round(w * .13)}px Bahnschrift, sans-serif`; q.fillText('$12,480.00', w / 2, h * .27, w * .9);
  const on = t >= tp; if (on) { q.save(); q.translate(w / 2, h * .52); q.rotate(t * 7); q.lineWidth = w * .03; q.lineCap = 'round'; q.strokeStyle = '#3a4250'; q.beginPath(); q.arc(0, 0, w * .14, 0, 7); q.stroke(); q.strokeStyle = '#e8e4da'; q.beginPath(); q.arc(0, 0, w * .14, 0, 1.6); q.stroke(); q.restore();
    q.fillStyle = '#8a93a2'; q.font = `700 ${Math.round(w * .06)}px Bahnschrift, sans-serif`; q.fillText('PROCESSING…', w / 2, h * .66); }
  q.fillStyle = on ? '#4a5268' : '#f2a94e'; q.beginPath(); q.roundRect(w * .12, h * .8, w * .76, h * .1, w * .05); q.fill(); q.fillStyle = on ? '#c8ccd6' : '#1a1208'; q.font = `900 ${Math.round(w * .09)}px Bahnschrift, sans-serif`; q.fillText('WITHDRAW', w / 2, h * .85); };
// окно клиента: ночная комната (размытый плейт L07), клиент по грудь, телефон у уха, тревожный
function custPane(c, x) { const { t, T, solo } = x; if (!solo) O20.office(c, { cx: 760, cy: 420, k: 1.5 }, t, T, { blur: 6 });
  bust(c, t, T, { C: C.CUST, sp: 'CUSTOMER', headY: 420, view: 'threeQuarter', facing: 1, keys: [[0, 'nervous']], mouth: undefined, rest: 'flat', look: [.4, -.1], handset: 'R', light: [1, -.4] }); }
// гарнитура в кисти (снята): дуга и наушник
function headsetProp(q, P, sc) { q.save(); q.translate(P[0], P[1]); q.lineCap = 'round'; q.strokeStyle = '#141014'; q.lineWidth = 12 * sc; q.beginPath(); q.arc(0, 100 * sc, 90 * sc, Math.PI * 1.05, Math.PI * 1.95); q.stroke();   // дуга свисает из кисти вниз
  q.fillStyle = '#26262e'; q.beginPath(); q.ellipse(-86 * sc, 130 * sc, 24 * sc, 36 * sc, 0, 0, Math.PI * 2); q.fill(); q.lineWidth = 5 * sc; q.stroke(); q.restore(); }
export const OVER = {
};
// вещи нарисованы в кадре (экран монитора, конверт, письмо, видеостена) — таблички ядра не нужны; подпись SBF в тюрьме — нижняя плашка (lowerThird)
export const SKIP_PROPS = { '4|FTX was a crypto exchange': /FTX|BAHAMAS/, '4|Billions of dollars belonging': /FTX/, '4|CUSTOMER: Can I withdraw?': /WITHDRAW|FTX/, '4|CUSTOMER: For how long?': /WITHDRAW|FTX/, '4|To pay customers back': /ORDER|BANKRUPT|SOLD/, '4|In 2024, it went for': /SOLD|BILLION|SCHEDULE/, '4|An appeals court upheld': /AFFIRMED/, '4|leads a funding round': /INVEST|AI LAB/, '4|Including that slice of Anthropic.': /ANTHROPIC/, '4|So what are those same shares': /ANT/,
  "4|INMATE: Hey. Didn't you own that?": /BANKMAN|SERVING/, '4|He has asked for a presidential pardon.': /PARDON/ };
export const FLASH = {};
