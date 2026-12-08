// film/shots/b02.js — бит 2 «PayPal: школа» (планы 25–60).
import { clamp, lerp, E, ev, tt, ramp, out, env, u01, big, nameTag, leaf, stamp, strike, heart, hash01, INK, F, TAU, W, H, L, V, fit, vLerp, glide, nudge, draw, sit, stand, onTable, hero, C3, K, toS,
  fig, handAt, lying, tally, darkBg, crtFull, mailWin, walker, reenact, shake, night, mouthOf } from './b00_lib.js';
import { pen, armIn } from './b01.js';
import { palm, palmHeld, cake, cup, cappuccino, crt, keyboard, letterHeld, heldPhone, tray, notebook, PAL6 } from '../props_L6.js';
import { signSheet, signSheetHeld, pizzaBox, clayPot, wristWatch, envelopeHeld, briefcaseHeld } from '../props_L6x.js';
import { interviewer, newHire, deskEngineer, musk2000, attendant, anon, ANON, torsoFig, camcorder } from '../chars_L6.js';
import { passerby } from '../chars_L6x.js';
import { streetMap, fortuneCard } from '../screens_L6x.js';
import { fortunePhoto } from '../staging/extras.js';

const PO = () => L('paypal_office'), IL = () => L('illinois'), DO = () => L('dorm_pa'), KI = () => L('paypal_kitchen'), PL = () => L('plane');
const C = () => C3();
import { wordAt } from '../words.js';
const SHW = (w, s) => wordAt(w, s.start, s.end) ?? ev(s, 0);
// журнал (раскрытый) в руках: (x, y) — середина низа, s
function magazine(ctx, x, y, s, page = 0) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineJoin = 'round';
  for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(sd * 150, -14); ctx.lineTo(sd * 150, -210); ctx.lineTo(0, -196); ctx.closePath(); ctx.fillStyle = '#f4ead2'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke(); }
  ctx.fillStyle = 'rgba(60,44,30,.35)'; for (let i = 0; i < 5; i++) { ctx.fillRect(-130, -180 + i * 30, 100, 8); } ctx.fillStyle = '#9ab8c8'; ctx.fillRect(20, -180, 110, 80); ctx.restore(); }
// рюкзак (стоит/падает): (x, y) — низ, a — наклон
function backpack(ctx, x, y, s, a = 0) { ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.scale(s, s); ctx.lineJoin = 'round'; ctx.beginPath(); ctx.roundRect(-60, -150, 120, 150, 30); ctx.fillStyle = '#8a4a2c'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
  ctx.beginPath(); ctx.roundRect(-44, -70, 88, 56, 12); ctx.fillStyle = '#a85a34'; ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.arc(0, -150, 22, Math.PI, TAU); ctx.stroke(); ctx.restore(); }
// коробка с вещами в руках: (x, y) — низ коробки
function boxHeld(ctx, P, s) { ctx.save(); ctx.translate(P[0], P[1]); ctx.scale(s, s); ctx.lineJoin = 'round'; ctx.fillStyle = '#c8a070'; ctx.fillRect(-90, -110, 180, 120); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.strokeRect(-90, -110, 180, 120);
  ctx.fillStyle = '#9a7450'; ctx.fillRect(-90, -110, 180, 22); ctx.fillStyle = '#62708a'; ctx.fillRect(-60, -150, 40, 44); ctx.strokeRect(-60, -150, 40, 44); ctx.fillStyle = '#f4ead2'; ctx.fillRect(10, -140, 50, 34); ctx.strokeRect(10, -140, 50, 34); ctx.restore(); }
const boxH = (ctx, P, s) => boxHeld(ctx, [P[0], P[1] + 30 * s], s);
// маркер в кисти
const marker = (ctx, P, s) => { ctx.save(); ctx.translate(P[0], P[1]); ctx.rotate(-.6); ctx.scale(s, s); ctx.beginPath(); ctx.roundRect(-14, -90, 28, 110, 8); ctx.fillStyle = '#c4472d'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke(); ctx.fillStyle = '#f4ead2'; ctx.fillRect(-12, -40, 24, 26); ctx.restore(); };
// конверт с резюме (своя надпись RESUME; клапан закрывается к seal=1)
function resumeEnv(ctx, P, s, seal) { ctx.save(); ctx.translate(P[0], P[1]); ctx.scale(s, s); ctx.lineJoin = 'round'; ctx.beginPath(); ctx.roundRect(-20, -150, 240, 150, 6); ctx.fillStyle = '#e8d8b0'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-20, -150); ctx.lineTo(100, lerp(-260, -70, seal)); ctx.lineTo(220, -150); ctx.closePath(); ctx.fillStyle = '#d8c498'; ctx.fill(); ctx.stroke();
  if (seal < 1) { ctx.fillStyle = '#fbf4e2'; ctx.fillRect(20, -200 + 60 * seal, 160, 70); ctx.strokeRect(20, -200 + 60 * seal, 160, 70); }
  ctx.fillStyle = '#fbf4e2'; ctx.fillRect(30, -56, 160, 38); ctx.strokeRect(30, -56, 160, 38); ctx.fillStyle = '#2a1408'; ctx.font = 'bold 28px Verdana, Arial'; ctx.textAlign = 'center'; ctx.fillText('RESUME', 110, -27); ctx.restore(); }
const resumeHeld = seal => (ctx, P, s) => resumeEnv(ctx, P, s, seal);
// облачко мысли над (x, y) с рисунком fn
function bubble(ctx, x, y, s, k, fn) { if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(s * (.6 + .4 * k), s * (.6 + .4 * k)); ctx.globalAlpha = clamp(k * 2); for (const [bx, by, r] of [[-60, 120, 14], [-30, 80, 22]]) { ctx.beginPath(); ctx.arc(bx, by, r, 0, TAU); ctx.fillStyle = '#fbf6ea'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke(); }
  ctx.beginPath(); ctx.ellipse(40, -40, 170, 110, 0, 0, TAU); ctx.fillStyle = '#fbf6ea'; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.stroke(); ctx.save(); ctx.translate(40, -40); fn(ctx); ctx.restore(); ctx.restore(); }
function jet(ctx, s = 1) { ctx.save(); ctx.scale(s, s); ctx.lineJoin = 'round'; ctx.fillStyle = '#f1ede4'; ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-84, 0); ctx.quadraticCurveTo(-80, -14, -40, -14); ctx.lineTo(50, -14); ctx.quadraticCurveTo(92, -12, 96, 2); ctx.quadraticCurveTo(80, 14, 40, 14); ctx.lineTo(-60, 14); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-10, 4); ctx.lineTo(-44, 44); ctx.lineTo(-22, 44); ctx.lineTo(26, 6); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-70, -6); ctx.lineTo(-90, -40); ctx.lineTo(-72, -40); ctx.lineTo(-50, -10); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore(); }
// табличка на двери
function doorSign(ctx, x, y, s, text, a = 0) { ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.scale(s, s); ctx.fillStyle = '#e0b860'; ctx.beginPath(); ctx.roundRect(-90, -36, 180, 72, 8); ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke(); ctx.fillStyle = '#2a1408'; ctx.font = `bold 50px ${F}`; ctx.textAlign = 'center'; ctx.fillText(text, 0, 18); ctx.restore(); }
// спальник (мешок) на полу: (x, y) — середина низа, s, open 0..1 — насколько поднят верх
function sleepBag(ctx, x, y, s, top = 0) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineJoin = 'round'; ctx.beginPath(); ctx.roundRect(-200, -70 - top, 400, 76 + top, 40); ctx.fillStyle = '#4c5870'; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.stroke();
  ctx.strokeStyle = 'rgba(20,20,40,.5)'; ctx.lineWidth = 4; for (const xx of [-100, 0, 100]) { ctx.beginPath(); ctx.moveTo(xx, -66 - top); ctx.lineTo(xx, 2); ctx.stroke(); } ctx.restore(); }
// кресло-мешок
const beanbag = (ctx, x, y, s) => { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.beginPath(); ctx.ellipse(0, -60, 150, 70, 0, 0, TAU); ctx.fillStyle = '#b5532e'; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.stroke(); ctx.restore(); };
// проектор, слайд на стене
function slide(ctx, v, text, k, at = [960, 420], w = 640, h = 300) { if (k <= 0) return; const A = toS(v, [at[0] - w / 2, at[1] - h / 2]), sz = [w * v.k, h * v.k]; ctx.save(); ctx.globalAlpha = clamp(k);
  ctx.fillStyle = 'rgba(255,246,220,.92)'; ctx.fillRect(A[0], A[1], sz[0], sz[1]); ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(60,40,20,.6)'; ctx.strokeRect(A[0], A[1], sz[0], sz[1]);
  ctx.fillStyle = '#2b4f96'; let f = 90 * v.k; ctx.font = `bold ${f}px ${F}`; const lines = text.split('\n'); for (const ln of lines) while (ctx.measureText(ln).width > sz[0] * .9 && f > 10) { f -= 3; ctx.font = `bold ${f}px ${F}`; }
  ctx.textAlign = 'center'; lines.forEach((ln, i) => ctx.fillText(ln, A[0] + sz[0] / 2, A[1] + sz[1] / 2 + (i - (lines.length - 1) / 2) * f * 1.2 + f * .35)); ctx.restore(); }

// офис PayPal: обычный кадр (o.night — ночной плейт)
const office = (ctx, v, T, o = {}) => draw(ctx, 'paypal_office', v, T, o);

export const SHOTS = {
  // 25 · 1999: комната студента; Чад за столом листает журнал; листок «1999» падает на гвоздь; подпись CHAD HURLEY
  25: (ctx, T, s) => { const M = DO(), m = M.meta, y = m.hands.C[0][1], v = glide(s, T, V(M, 'wide', 1.35, 40, 60), V(M, 'wide', 1.5, 40, 60)), fl = Math.sin(T * 2.4) > .6 ? 1 : 0;
    draw(ctx, 'dorm_pa', v, T, { cast: [sit(M, C().chad, 'C', { facing: 1, view: 'front', look: [0, .7], keys: K('calm'), seed: 3, L: { k: 1, to: [m.seats.C.at[0] - 80, y - 60] }, R: { k: 1, to: [m.seats.C.at[0] + 80, y - 60 - 6 * fl] } })],
      items: [onTable(M, v, [m.seats.C.at[0], y - 10], (c, x, yy, k) => magazine(c, x, yy, k * .9))] });
    const P = toS(v, [1560, 150]); leaf(ctx, T, '1999', ev(s, 0), P[0], P[1], v.k * .75, { sub: 'YEAR' }); nameTag(ctx, T, 'CHAD HURLEY', tt(s, 1)); },
  // 26 · деталь: страница журнала — два КПК, между ними луч, $ перелетает с одного на другой
  26: (ctx, T, s) => { const M = DO(), e = ev(s, 0); draw(ctx, 'dorm_pa', V(M, 'mid', 1.6), T, { blur: 6 }); const z = lerp(1, 1.12, E.inOutSine(u01(T, s)));
    ctx.save(); ctx.translate(960, 560); ctx.scale(z, z); ctx.rotate(-.03); ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(-760, -400, 1540, 860); ctx.fillStyle = '#f4ead2'; ctx.fillRect(-780, -420, 1540, 860); ctx.lineWidth = 8; ctx.strokeStyle = INK; ctx.strokeRect(-780, -420, 1540, 860);
    ctx.fillStyle = 'rgba(60,44,30,.3)'; for (let i = 0; i < 4; i++) ctx.fillRect(-700, -360 + i * 34, 600 - i * 60, 14); ctx.fillStyle = '#b03c24'; ctx.font = `bold 70px ${F}`; ctx.fillText('BEAM MONEY', 0, -320);
    palm(ctx, -400, 300, 3.2, { held: true }); palm(ctx, 420, 300, 3.2, { held: true }); ctx.setLineDash([24, 18]); ctx.lineWidth = 10; ctx.strokeStyle = '#3f7a5a'; ctx.beginPath(); ctx.moveTo(-280, -40); ctx.quadraticCurveTo(10, -260, 300, -40); ctx.stroke(); ctx.setLineDash([]);
    const u = clamp((T - e + .2) / .7), x = lerp(-280, 300, E.inOutCubic(u)), yy = -40 - Math.sin(Math.PI * u) * 220; ctx.fillStyle = '#3f7a5a'; ctx.font = `bold 130px ${F}`; ctx.textAlign = 'center'; ctx.fillText('$', x, yy + 40); ctx.restore(); },
  // 27 · пан влево за рукой: Чад суёт резюме в конверт (заклеен), левой рукой хватает чемодан с кровати
  27: (ctx, T, s) => { const M = DO(), a = ev(s, 0), b = ev(s, 1), v = glide(s, T, V(M, 'suitcase', .95, 300, 60), V(M, 'suitcase', 1, 60, 60)); draw(ctx, 'dorm_pa', v, T, {});
    const at = [560, 1330], fs = 1.05, reach = ramp(T, b - .55, .4), lift = ramp(T, b, .45), sc = [380 + 0 * lift, lerp(900, 830, lift)];
    const o = { C: C().chad, at, fs, facing: -1, look: [-.7, lerp(.4, .1, lift)], keys: K('calm'), seed: 3,
      R: { k: 1, fig: [140, -500] }, heldR: resumeHeld(T > a ? 1 : clamp((T - s.start) / (a - s.start))),
      L: { k: reach, fig: T > b ? [(sc[0] - at[0]) / fs + 10, (sc[1] - at[1]) / fs] : [-171, -400] }, heldL: T > b ? briefcaseHeld({ col: '#6a4a2c' }) : null };
    if (T <= b) { const P = toS(v, [380, 900]); briefcaseHeld({ col: '#6a4a2c' })(ctx, [P[0], P[1] - 176 * v.k * fs], v.k * fs); }
    fig(ctx, M, v, T, o); },  // 28 · интервьюер протягивает Чаду маркер (рот под свой голос); Чад одним росчерком рисует знак на листе
  28: (ctx, T, s) => { const M = PO(), a = ev(s, 0), b = ev(s, 1), v = glide(s, T, V(M, 'mid', 1.12, 0, 60), V(M, 'mid', 1.3, -40, 60)); office(ctx, v, T, {});
    const give = ramp(T, a - .4, .4), got = T > a, ch = { C: C().chad, at: [700, 1120], fs: .98, facing: 1, look: [.6, 0], seed: 3, keys: K('calm') }, it = { C: hero(interviewer), at: [1320, 1110], fs: .97, facing: -1, look: [-.6, 0], seed: 21, keys: K('smile') };
    const draw2 = clamp((T - b + .1) / .6);
    fig(ctx, M, v, T, { ...it, R: { k: got ? 0 : give, fig: [-250, -470] }, heldR: got ? null : marker });
    fig(ctx, M, v, T, { ...ch, R: { k: got ? 1 : give * .8, fig: got ? (T > b - .1 && draw2 < 1 ? [300 + 90 * Math.cos(draw2 * TAU), -400 + 60 * Math.sin(draw2 * TAU)] : [250, -430]) : [240, -470] }, heldR: got ? marker : null, L: { k: 1, fig: [180, -380] }, heldL: signSheetHeld({ drawn: draw2 }) }); },
  // 29 · Чад за столом, листок SUNDAY; бейдж DESIGNER #1 щёлкает на грудь
  29: (ctx, T, s) => { const M = PO(), a = ev(s, 0), b = ev(s, 1), v = glide(s, T, V(M, 'wide', 1.15, -120, 40), V(M, 'wide', 1.22, 80, 40)); office(ctx, v, T, {});
    const o = { C: C().chad, at: [980, 1130], fs: 1, facing: 1, view: 'front', look: [0, .1], seed: 3, keys: K(T > b ? 'happy' : 'calm') }; fig(ctx, M, v, T, { ...o, R: { k: env(T, b - .3, b + .2, .25), fig: [110, -430] } });
    const P = toS(v, handAt(o, 70, -520)), k = out(T, b, .2); if (k > 0) { ctx.save(); ctx.translate(P[0], P[1] - (1 - k) * 80); ctx.scale(v.k * 1.1, v.k * 1.1); ctx.fillStyle = '#f4ead2'; ctx.beginPath(); ctx.roundRect(-60, -40, 120, 80, 8); ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke(); ctx.fillStyle = '#3f6ea8'; ctx.fillRect(-56, -36, 112, 22); ctx.restore(); }
    const L2 = toS(v, [1580, 180]); leaf(ctx, T, 'SUN', a, L2[0], L2[1], v.k * .7, { sub: 'DAY 1' }); big(ctx, T, 'DESIGNER #1', tt(s, 0), { x: 960, y: 140, size: 80 }); },
  // 30 · ночь: Чад спит на полу у друга, рядом коробка пиццы (на «pizza»); пересчитывает монеты на ладони
  30: (ctx, T, s) => { const M = DO(), e = ev(s, 0), pz = SHW('pizza', s), v = glide(s, T, fit({ cx: 900, cy: 720, k: 1.5 }), fit({ cx: 880, cy: 720, k: 1.58 })); draw(ctx, 'dorm_pa', v, T, {}); night(ctx, .22);
    const px = 1260, py = 905, fs = .82, lift = ramp(T, e - .5, .45);
    const G = toS(v, [px - 300, py]); const gl = ctx.createRadialGradient(G[0], G[1], 40, G[0], G[1], 700); gl.addColorStop(0, 'rgba(255,200,130,.35)'); gl.addColorStop(1, 'rgba(255,200,130,0)'); ctx.fillStyle = gl; ctx.fillRect(0, 0, W, H);
    lying(ctx, v, px, py, -1, () => fig(ctx, M, v, T, { C: C().chad, at: [px, py], fs, view: 'front', look: [0, -.3 - .5 * lift], seed: 3, keys: K('sad'), shadow: false, R: { k: lift, fig: [130, -330] } }));
    const Q = toS(v, [px - 330 * fs, py - 130 * fs]); if (lift > .6) for (let i = 0; i < 3; i++) { const c = clamp((T - e - i * .25) / .2); if (c <= 0) continue; ctx.beginPath(); ctx.ellipse(Q[0] - 40 * v.k + i * 34 * v.k, Q[1] - 30 * v.k, 22 * v.k, 12 * v.k, 0, 0, TAU); ctx.fillStyle = '#e0b860'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke(); }
    const Pz = toS(v, [430, 985]), pk = out(T, pz - .3, .3); pizzaBox(ctx, Pz[0], Pz[1], v.k * (.75 + .15 * pk * (1 - out(T, pz + .1, .4))), { open: pk, slices: 1 }); },  // 31 · приёмная: Карим с рюкзаком подходит к стойке; подпись JAWED KARIM
  31: (ctx, T, s) => { const M = IL(), v = glide(s, T, V(M, 'wide', 1.06, 60, 30), V(M, 'wide', 1.4, 200, 90)); draw(ctx, 'illinois', v, T, {});
    const w = walker(M, C().javedPack, [1900, 1300], [1180, 1300], s.start, ev(s, 0) + .3, T, { fs: 1.02 }); fig(ctx, M, v, T, { ...w, fs: 1.02, keys: K('smile'), seed: 11 }); nameTag(ctx, T, 'JAWED KARIM', tt(s, 0)); },
  // 32 · Карим раскрывает письмо с печатью: штамп CERAMICS ENGINEERING
  32: (ctx, T, s) => { const M = IL(), e = ev(s, 0), v = glide(s, T, V(M, 'mid', 1.3, -200, 20), V(M, 'mid', 1.45, -200, 20)); draw(ctx, 'illinois', v, T, {});
    const o = { C: C().javedPack, at: [640, 1330], fs: 1.05, facing: 1, look: [.8, .3], seed: 11, keys: K(T > e ? 'worried' : 'calm') }; fig(ctx, M, v, T, { ...o, R: { k: 1, fig: [280, -480] }, L: { k: 1, fig: [200, -420] } });
    const op = out(T, s.start + .2, .5), P = toS(v, handAt(o, 300, -480)); ctx.save(); ctx.translate(P[0] - 120, P[1] - 200); ctx.rotate(-.05); ctx.scale(lerp(.3, .85, op), .85); ctx.fillStyle = '#fbf4e2'; ctx.fillRect(0, -260, 720, 520); ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.strokeRect(0, -260, 720, 520);
    ctx.fillStyle = 'rgba(60,40,30,.4)'; for (let i = 0; i < 5; i++) ctx.fillRect(50, -200 + i * 40, 520 - i * 30, 14); ctx.beginPath(); ctx.arc(620, 190, 46, 0, TAU); ctx.fillStyle = '#b03c24'; ctx.fill(); ctx.stroke(); ctx.restore();
    stamp(ctx, T, 'CERAMICS', e, P[0] + 180, P[1] - 120, 70, '#b03c24', -.12); stamp(ctx, T, 'ENGINEERING', e, P[0] + 180, P[1] - 20, 52, '#b03c24', -.12); },
  // 33 · на стойке кривой глиняный горшок; кренится и оседает; Карим отодвигает его пальцем
  33: (ctx, T, s) => { const M = IL(), a = ev(s, 0), b = ev(s, 1), v = glide(s, T, V(M, 'mid', 1.25, -60), V(M, 'mid', 1.25, 60)); draw(ctx, 'illinois', v, T, {});
    const push = ramp(T, b, .5), pot = [1000 + 260 * push, 860], P = toS(v, pot); clayPot(ctx, P[0], P[1], v.k * 1.2, { sag: ramp(T, a - .2, .6) });
    const o = { C: C().javedPack, at: [780, 1320], fs: 1.02, facing: 1, look: [.7, .4], seed: 11, keys: K(T > a ? 'worried' : 'calm') }; fig(ctx, M, v, T, { ...o, R: { k: ramp(T, b - .5, .4), fig: [(pot[0] - 60 - o.at[0]) / o.fs, (pot[1] - 50 - o.at[1]) / o.fs] } }); },
  // 34 · сверху на стойку: рука Карима пишет письмо; CERAMICS перечёркнут, штамп COMPUTER SCIENCE
  34: (ctx, T, s) => { const e = ev(s, 0); ctx.fillStyle = '#8a5530'; ctx.fillRect(0, 0, W, H); const z = lerp(1, 1.06, u01(T, s)); ctx.save(); ctx.translate(960, 540); ctx.scale(z, z); ctx.translate(-960, -540);
    ctx.save(); ctx.translate(960, 540); ctx.rotate(.03); ctx.fillStyle = '#fbf4e2'; ctx.fillRect(-560, -460, 1120, 920); ctx.lineWidth = 8; ctx.strokeStyle = INK; ctx.strokeRect(-560, -460, 1120, 920); ctx.fillStyle = 'rgba(60,40,30,.45)'; for (let i = 0; i < 6; i++) ctx.fillRect(-480, -380 + i * 52, 700 - i * 50, 16); ctx.restore();
    stamp(ctx, T, 'CERAMICS', s.start - 1, 760, 640, 90); strike(ctx, T, e - .25, 520, 650, 1010, 610, 20); stamp(ctx, T, 'COMPUTER SCIENCE', e, 980, 820, 84, '#2b4f96', -.06);
    const wr = clamp((T - s.start) / (e - s.start)), hx = 600 + wr * 500 + Math.sin(T * 22) * 12, hy = 330 + Math.cos(T * 17) * 8; pen(ctx, hx + 40, hy - 50, -1.1, 1.5); armIn(ctx, 1900, 1200, hx, hy, '#70784a', 1.8); ctx.restore(); },
  // 35 · отъезд: Карим разворачивается и уходит с рюкзаком; листок семестра рвётся пополам; выходит в дверь
  35: (ctx, T, s) => { const M = IL(), a = ev(s, 0), b = ev(s, 1), v = glide(s, T, V(M, 'wide', 1.15, 0, 30), V(M, 'wide', 1.02, 0, 20)); draw(ctx, 'illinois', v, T, {});
    const P = toS(v, [480, 210]), tear = ramp(T, a, .3); ctx.save(); ctx.translate(-30 * tear, 40 * tear); ctx.rotate(-.2 * tear); ctx.beginPath(); ctx.rect(0, 0, P[0], H); ctx.clip(); leaf(ctx, T, 'FALL', s.start - 2, P[0], P[1], v.k * .7, { sub: 'SEMESTER' }); ctx.restore();
    ctx.save(); ctx.translate(30 * tear, 40 * tear); ctx.rotate(.2 * tear); ctx.beginPath(); ctx.rect(P[0], 0, W, H); ctx.clip(); leaf(ctx, T, 'FALL', s.start - 2, P[0], P[1], v.k * .7, { sub: 'SEMESTER' }); ctx.restore();
    const w = walker(M, C().javedPack, [1000, 1320], [2200, 1320], s.start + .5, b + .5, T, { fs: 1.02 }); if (T < s.start + .5) fig(ctx, M, v, T, { C: C().javedPack, at: [1000, 1320], fs: 1.02, facing: 1, view: 'side', keys: K('calm'), seed: 11 }); else fig(ctx, M, v, T, { ...w, fs: 1.02, keys: K('calm'), seed: 11 }); },
  // 36 · Стив за ЭЛТ печатает код, рядом капучино; подпись STEVE CHEN; бросает рюкзак под стол
  36: (ctx, T, s) => { const M = PO(), a = tt(s, 0), b = ev(s, 1), v = glide(s, T, V(M, 'mid', 1.2, -120, -40), V(M, 'mid', 1.3, 40, -40)); office(ctx, v, T, {});
    const o = { C: C().steve, at: [960, 1150], fs: 1.02, facing: 1, look: [.7, .4], seed: 7, keys: K('calm') }, typ = Math.sin(T * 18) * 8;
    const K2 = toS(v, [1240, 920]); const drop = clamp((T - b) / .35), bp = handAt(o, -150, -380); fig(ctx, M, v, T, { ...o, R: { k: 1, fig: [260, -380 + typ] }, L: { k: drop >= 1 ? .2 : 1, fig: drop > 0 ? [-150, -380] : [240, -380 - typ] } });
    crt(ctx, K2[0] + 80 * v.k, K2[1], v.k * 1.2, { on: 1, screen: (c, w, h) => { c.fillStyle = '#123'; c.fillRect(0, 0, w, h); c.fillStyle = '#a8ecec'; for (let i = 0; i < 7; i++) c.fillRect(20 + (i % 3) * 20, 20 + i * 30, 160 + ((i * 53) % 120) * clamp((T - s.start) * 2 - i * .3), 12); } });
    keyboard(ctx, K2[0] - 60 * v.k, K2[1] + 60 * v.k, v.k * 1.2); cup(ctx, K2[0] + 330 * v.k, K2[1] + 20 * v.k, v.k, { t: T });
    if (T > b - .3) { const Pb = toS(v, [lerp(bp[0], bp[0] - 20, drop), lerp(bp[1] + 140, 1150, drop * drop)]); backpack(ctx, Pb[0], Pb[1], v.k * 1.1, drop * .3); }
    nameTag(ctx, T, 'STEVE CHEN', a); },
  // 37 · карточка-воспоминание: маленький Стив, рука гадалки над шаром; NEVER RICH; кнопка прикалывает карточку
  37: (ctx, T, s) => { const a = tt(s, 0), b = ev(s, 1), z = lerp(1, 1.08, E.inOutSine(u01(T, s))); ctx.save(); ctx.translate(960, 540); ctx.scale(z, z); ctx.translate(-960, -540);
    fortuneCard(ctx, T, { photo: (c, w, h) => fortunePhoto(c, w, h, T), textK: clamp((T - a + .3) / .3), pin: clamp((T - b) / .25) }); ctx.restore(); },
  // 38 · офис: спальники под столами; из спальника вылезает инженер; на мониторах бегут суммы
  38: (ctx, T, s) => { const M = PO(), a = ev(s, 0), v = glide(s, T, V(M, 'wide', 1.1, -100, 40), V(M, 'wide', 1.15, 60, 40)); office(ctx, v, T, {});
    const up = ramp(T, a - .3, .6), P = toS(v, [700, 1000]); ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, P[1] - 50 * v.k); ctx.clip(); fig(ctx, M, v, T, { C: hero(deskEngineer), at: [700, 1000 + (1 - up) * 560], fs: .78, facing: 1, view: 'front', look: [.4, -.2], keys: K('calm'), seed: 31, shadow: false }); ctx.restore();
    sleepBag(ctx, P[0], P[1] + 10 * v.k, v.k * .8, 30 * (1 - up));
    const K2 = toS(v, [1300, 930]); crt(ctx, K2[0], K2[1], v.k * .9, { on: 1, screen: (c, w, h) => { c.fillStyle = '#123'; c.fillRect(0, 0, w, h); const sc = Math.max(0, T - ev(s, 1)) * 60; for (let i = 0; i < 8; i++) { c.fillStyle = 'rgba(200,200,190,.8)'; c.fillRect(30, ((i * 34 - sc) % 272 + 272) % 272 - 10, 200 + (i * 37) % 80, 14); } } }); },
  // 39 · инженер под столом сидит в спальнике, ест чипсы; натягивает спальник на голову (уходит в мешок)
  39: (ctx, T, s) => { const M = PO(), a = ev(s, 0), v = glide(s, T, V(M, 'bagL', 1), V(M, 'bagL', 1.1, 20, 20)); office(ctx, v, T, {}); const cov = ramp(T, a - .2, .45), sp = M.meta.spots.bagL, B = toS(v, [sp[0] + 40, sp[1] + 10]), chew = cov < .1 ? Math.max(0, Math.sin(T * 6)) : 0;
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, B[1] - 60 * v.k * .9); ctx.clip();
    fig(ctx, M, v, T, { C: hero(deskEngineer), at: [sp[0] + 40, sp[1] + 260 + cov * 170], fs: .7, facing: 1, view: 'threeQuarter', look: [.4, .3], keys: K(cov > .1 ? 'sad' : 'calm'), seed: 31, shadow: false, mouth: chew > .5 ? 'O' : undefined,
      R: { k: 1, fig: [50, -560 + 60 * (1 - chew)] }, heldR: (c2, P, k) => { c2.save(); c2.translate(P[0], P[1]); c2.scale(k, k); c2.fillStyle = '#e0b860'; c2.beginPath(); c2.ellipse(0, -10, 22, 14, .4, 0, TAU); c2.fill(); c2.lineWidth = 4; c2.strokeStyle = INK; c2.stroke(); c2.restore(); } });
    ctx.restore(); sleepBag(ctx, B[0], B[1], v.k * .9, 0);
    const Q = toS(v, [sp[0] + 230, sp[1] - 10]); ctx.save(); ctx.translate(Q[0], Q[1]); ctx.scale(v.k, v.k); ctx.fillStyle = '#e0b860'; ctx.beginPath(); ctx.roundRect(-40, -100, 80, 100, 10); ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke(); ctx.fillStyle = '#b03c24'; ctx.fillRect(-36, -70, 72, 30); ctx.restore(); },  // 40 · двое сотрудников борются на ковре, третий отскакивает; один падает на мешок-кресло
  40: (ctx, T, s) => { const M = PO(), a = ev(s, 0), base = V(M, 'wide', 1.15, 80, -40), v = nudge(base, T, s.start, .05); office(ctx, v, T, {});
    const B = toS(v, [1270, 1080]); beanbag(ctx, B[0], B[1], v.k * 1.1); const sw = Math.sin(T * 7) * 20, fall = ramp(T, a - .35, .4);
    fig(ctx, M, v, T, { C: hero(() => passerby(2), 'p2'), at: [1500, 1040], fs: .9, facing: -1, look: [-.8, 0], keys: K(T > a - .5 ? 'surprised' : 'smile'), seed: 41, R: { k: 1, fig: [120, -620] }, L: { k: 1, fig: [-40, -640] } });
    fig(ctx, M, v, T, { C: hero(() => passerby(0), 'p0'), at: [880 + sw, 1050], fs: .9, facing: 1, keys: K('happy'), seed: 42, R: { k: 1, fig: [230, -520] }, L: { k: 1, fig: [200, -480] }, lean: .15 });
    lying(ctx, v, lerp(1150, 1270, fall), 1060, fall, () => fig(ctx, M, v, T, { C: hero(() => passerby(1), 'p1'), at: [lerp(1150, 1270, fall) - sw, 1060], fs: .9, facing: -1, keys: K(fall > .3 ? 'surprised' : 'happy'), seed: 43, R: { k: 1, fig: [-230, -520] }, L: { k: 1, fig: [-200, -480] }, lean: -.15 })); },
  // 41 · ПРЕДСТАВИМ: новичок с коробкой вещей оглядывается; тилт вниз — он стоит на спальнике; из-под стола голова инженера; новичок отскакивает
  41: (ctx, T, s) => { const M = PO(), a = ev(s, 0), b = ev(s, 1), c = ev(s, 2), tilt = ramp(T, b - .2, .5), v = fit({ cx: 1450, cy: lerp(620, 800, tilt), k: 1.45 }); office(ctx, v, T, {});
    const jump = ramp(T, c - .05, .3), at = [lerp(1480, 1300, jump), 1100 - 60 * Math.sin(Math.PI * jump)], B = toS(v, [1560, 1110]); sleepBag(ctx, B[0], B[1], v.k * 1.1);
    const hd = ramp(T, b - .3, .3); ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, B[1] - 66 * v.k * 1.1); ctx.clip(); fig(ctx, M, v, T, { C: hero(deskEngineer), at: [1700, 1110 + (1 - hd) * 300 + 330], fs: .7, facing: -1, view: 'threeQuarter', look: [-.5, -.6], keys: K('annoyed'), seed: 31, shadow: false }); ctx.restore();
    fig(ctx, M, v, T, { C: hero(newHire), at, fs: .9, facing: T > a ? -1 : 1, look: [T > a ? -.8 : .8, lerp(0, .5, tilt)], keys: K(T > c - .2 ? 'surprised' : 'calm'), seed: 51, R: { k: 1, fig: [120, -430] }, L: { k: 1, fig: [-120, -430] }, heldR: boxH });
    reenact(ctx, T); },
  // 42 · карта улицы: два дома PAYPAL и X.COM; загорается X.COM; подпись ELON MUSK; молния бьёт из дома в дом
  42: (ctx, T, s) => { const a = ev(s, 0), b = ev(s, 1), c = ev(s, 2), px = lerp(-60, 60, E.inOutSine(u01(T, s))); ctx.save(); ctx.translate(960, 540); ctx.scale(1.18, 1.18); ctx.translate(-960 - px, -540);
    streetMap(ctx, T, { lit: ramp(T, a, .3), nameK: clamp((T - b + .3) / .3), bolt: clamp((T - c) / .5) }); ctx.restore(); },
  // 43 · кухня: безымянная рука ставит на стол торт; крем дописывает DIE, X.COM, DIE
  43: (ctx, T, s) => { const M = KI(), a = ev(s, 0), b = ev(s, 1), v = glide(s, T, V(M, 'cups', 1), V(M, 'cups', 1.15, 0, 30)); draw(ctx, 'paypal_kitchen', v, T, {});
    const put = E.inOutCubic(clamp((T - s.start) / (a - s.start))), P = toS(v, [940, 960]), y = lerp(P[1] - 500, P[1], put), wr = clamp((T - b + 1.2) / 1.3), tx = ['DIE,', 'X.COM,', 'DIE'], n = wr * 3;
    cake(ctx, P[0], y, v.k * 1.5, { text: tx.map((w, i) => w.slice(0, Math.max(0, Math.round((n - i) * w.length)))) }); if (put < 1) armIn(ctx, P[0] + 300, -200, P[0] + 220 * v.k, y - 120 * v.k, '#4a4a52', 1.5);
    else if (wr < 1) { const hx = P[0] - 120 * v.k + wr * 240 * v.k, hy = y - 300 * v.k; ctx.save(); ctx.translate(hx, hy); ctx.rotate(.5); ctx.fillStyle = '#f4ead2'; ctx.beginPath(); ctx.moveTo(-30, -120); ctx.lineTo(30, -120); ctx.lineTo(6, 20); ctx.lineTo(-6, 20); ctx.closePath(); ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke(); ctx.restore(); armIn(ctx, hx + 600, hy - 600, hx + 40, hy - 90, '#4a4a52', 1.4); } big(ctx, T, 'DIE, X.COM, DIE', tt(s, 0), { x: 960, y: 140, size: 80 }); },
  // 44 · стоп -> удар: два дома съезжаются в один; шкала 50/50
  44: (ctx, T, s) => { const a = ev(s, 0), b = ev(s, 1); ctx.save(); shake(ctx, T, a, 12); ctx.translate(960, 540); ctx.scale(1.05, 1.05); ctx.translate(-960, -540); streetMap(ctx, T, { lit: 1, merge: clamp((T - a + .5) / .5), splitK: clamp((T - b + .3) / .3) }); ctx.restore(); },
  // 45 · Маск 2000 у двери с табличкой CEO, берёт чемодан и уходит (проезд влево)
  45: (ctx, T, s) => { const M = PO(), a = ev(s, 0), b = ev(s, 1), v = glide(s, T, V(M, 'wide', 1.85, 420, 20), V(M, 'wide', 1.85, 260, 20)); office(ctx, v, T, {});
    const D = toS(v, [1320, 520]); doorSign(ctx, D[0], D[1], v.k * .6 * (1 + .2 * (1 - out(T, a, .25))), 'CEO');
    const C2 = hero(musk2000); if (T < b - .5) fig(ctx, M, v, T, { C: C2, at: [1460, 760], fs: lerp(0, 1, 1) * M.fsAt(760), facing: -1, look: [-.5, -.1], keys: K('calm'), seed: 61, R: { k: ramp(T, a + .2, .5), fig: [-90, -330] }, heldR: T > a + .5 ? briefcaseHeld({ col: '#2a2228' }) : null });
    else { const w = walker(M, C2, [1460, 760], [900, 800], b - .5, s.end + .6, T); fig(ctx, M, v, T, { ...w, keys: K('calm'), seed: 61, R: { k: 1, fig: [-90, -330] }, heldR: briefcaseHeld({ col: '#2a2228' }) }); } },
  // 46 · самолёт: Маск в кресле смотрит в иллюминатор; облако; во врезке рука снимает табличку CEO
  46: (ctx, T, s) => { const M = PL(), a = ev(s, 0), b = ev(s, 1), v = glide(s, T, V(M, 'wide', 1.15, -60), V(M, 'wide', 1.2, 60)); draw(ctx, 'plane', v, T, { cast: [sit(M, hero(musk2000), 'aisle', { facing: -1, look: [-.9, -.1], keys: K('calm'), seed: 61, pose: {} })] });
    const Wn = toS(v, [150, 300]), cl = clamp((T - a + .6) / 1.4); ctx.save(); ctx.beginPath(); ctx.ellipse(Wn[0], Wn[1], 70 * v.k, 100 * v.k, 0, 0, TAU); ctx.clip(); ctx.fillStyle = 'rgba(255,255,255,.9)'; for (const [dx, r] of [[-30, 40], [10, 52], [50, 38]]) { ctx.beginPath(); ctx.arc(Wn[0] + lerp(200, -200, cl) * v.k + dx * v.k, Wn[1], r * v.k, 0, TAU); ctx.fill(); } ctx.restore();
    const R = { x: 1180, y: 60, w: 680, h: 460 }; ctx.fillStyle = '#5a4034'; ctx.fillRect(R.x, R.y, R.w, R.h); ctx.lineWidth = 8; ctx.strokeStyle = '#f4ead2'; ctx.strokeRect(R.x, R.y, R.w, R.h); ctx.fillStyle = '#7a4a2c'; ctx.fillRect(R.x + 220, R.y + 40, 240, 420); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.strokeRect(R.x + 220, R.y + 40, 240, 420);
    const off = ramp(T, b, .5); ctx.save(); ctx.beginPath(); ctx.rect(R.x, R.y, R.w, R.h); ctx.clip(); doorSign(ctx, R.x + 340, R.y + 170 - 260 * off, 1.3, 'CEO', .2 * off); if (T > b - .4) armIn(ctx, R.x + R.w + 40, R.y + 80 - 260 * off, R.x + 450, R.y + 170 - 260 * off, '#4a4a52', 1.1); ctx.restore(); },
  // 47 · ПРЕДСТАВИМ: стюардесса с подносом наклоняется к Маску (рот под свой голос); вип-пан на Маска; Маск поднимает палец
  47: (ctx, T, s) => { const M = PL(), a = ev(s, 0), u = E.inOutCubic(clamp((T - a + .45) / .3)), v = fit({ cx: lerp(1450, 1100, u), cy: 560, k: 1.35 }); const C2 = hero(musk2000);
    draw(ctx, 'plane', v, T, { cast: [sit(M, C2, 'aisle', { facing: 1, look: [.8, -.2], keys: K('calm'), seed: 61, pose: {}, R: { k: ramp(T, a, .2), to: [1200, 560] } }),
      { ...stand(M, hero(attendant), 'aisle', { facing: -1, look: [-.7, .3], keys: K('smile'), seed: 71, lean: -.12, R: { k: 1, fig: [-200, -440] }, heldR: tray(1) }), sp: undefined }] }); reenact(ctx, T); },
  // 48 · ПРЕДСТАВИМ: крупно Маск начинает фразу; телефон жужжит, он смотрит на экран, опускает плечи и берёт курицу
  48: (ctx, T, s) => { const M = PL(), a = ev(s, 0), b = ev(s, 1), v = glide(s, T, V(M, 'seat', .92), V(M, 'seat', 1)); const ph = ramp(T, a, .3), sag = ramp(T, b - .1, .3), bz = T > a && T < a + .8 ? Math.sin(T * 90) * 4 : 0;
    draw(ctx, 'plane', v, T, { cast: [sit(M, hero(musk2000), 'aisle', { facing: 1, look: ph > .5 ? [.2, .8] : [.8, -.1], keys: K(sag > .5 ? 'sad' : 'calm'), seed: 61, pose: {}, lean: sag * .08,
      L: { k: ph, to: [1010 + bz, 600] }, heldL: heldPhone(1), R: { k: sag, to: [1250, 700] } })] });
    if (T > a && T < a + .8) { const P = toS(v, [990, 520]); ctx.strokeStyle = INK; ctx.lineWidth = 5; for (const r of [40, 70]) { ctx.beginPath(); ctx.arc(P[0], P[1], r, -.6, .6); ctx.stroke(); ctx.beginPath(); ctx.arc(P[0], P[1], r, Math.PI - .6, Math.PI + .6); ctx.stroke(); } }
    if (sag > 0) { const P = toS(v, [1250, 700]); ctx.save(); ctx.translate(P[0], P[1]); ctx.scale(v.k, v.k); ctx.fillStyle = '#e0a04a'; ctx.beginPath(); ctx.ellipse(0, -10, 60, 34, -.3, 0, TAU); ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke(); ctx.beginPath(); ctx.roundRect(40, -40, 50, 16, 6); ctx.fillStyle = '#f4ead2'; ctx.fill(); ctx.stroke(); ctx.restore(); }
    reenact(ctx, T); },
  // 49 · ночь, наезд в ЭЛТ: входящее письмо FROM: IGOR; строки серые, одна подсвечена
  49: (ctx, T, s) => { const a = ev(s, 0), b = ev(s, 1), z = lerp(.92, 1.04, E.inOutSine(u01(T, s))); ctx.save(); ctx.translate(960, 540); ctx.scale(z, z); ctx.translate(-960, -540); crtFull(ctx, T, (c, x, y, w, h) => mailWin(c, T, x, y, w, h, { at: a, from: 'IGOR', hi: ramp(T, b, .3) }), { night: true }); ctx.restore(); big(ctx, T, 'FROM: IGOR', tt(s, 0), { x: 960, y: 980, size: 70 }); },
  // 50 · счёт убытков с разгоном -> $10,000,000+ / MONTH
  50: (ctx, T, s) => { const a = ev(s, 0), t0 = tt(s, 0); darkBg(ctx); const v = Math.round(10000000 * E.outCubic(clamp((T - s.start) / (a - s.start)))); tally(ctx, '−$' + v.toLocaleString('en-US'), 960, 520, 1, 130);
    big(ctx, T, '$10,000,000+ / MONTH', t0, { x: 960, y: 820, size: 80, bg: '#d8482c', ink: '#fff0cc' }); },
  // 51 · ночь: Карим печатает, на экране красные точки гаснут одна за другой
  51: (ctx, T, s) => { const M = PO(), a = ev(s, 0), v = glide(s, T, V(M, 'mid', 1.25, 120, -40), V(M, 'mid', 1.38, 160, -60)); office(ctx, v, T, { night: true });
    const o = { C: C().javed, at: [1000, 1150], fs: 1.02, facing: 1, look: [.7, .4], seed: 11, keys: K('worried'), night: true, dim: .35 }, typ = Math.sin(T * 16) * 8; fig(ctx, M, v, T, { ...o, R: { k: 1, fig: [260, -380 + typ] }, L: { k: 1, fig: [240, -380 - typ] } });
    const K2 = toS(v, [1300, 920]); const n = 6, gone = i => T > lerp(s.start + .3, a, i / (n - 1));
    crt(ctx, K2[0] + 260 * v.k, K2[1], v.k * 1.2, { on: 1, screen: (c, w, h) => { c.fillStyle = '#10202a'; c.fillRect(0, 0, w, h); for (let i = 0; i < n; i++) { c.fillStyle = gone(i) ? 'rgba(80,90,90,.4)' : '#ff5a3a'; c.beginPath(); c.arc(50 + (i % 3) * 120, 80 + Math.floor(i / 3) * 100, 24, 0, TAU); c.fill(); } } });
    keyboard(ctx, K2[0] - 60 * v.k, K2[1] + 60 * v.k, v.k * 1.2); },
  // 52 · новое письмо от Игоря: две плашки-слова; вторая — YOU
  52: (ctx, T, s) => { const a = ev(s, 0), b = ev(s, 1), z = lerp(1, 1.1, E.inOutSine(u01(T, s))); ctx.save(); ctx.translate(960, 540); ctx.scale(z, z); ctx.translate(-960, -540);
    crtFull(ctx, T, (c, x, y, w, h) => mailWin(c, T, x, y, w, h, { at: a, from: 'IGOR', n: 2, plaques: [{ text: '****', at: a + .6, x: (w - 240) * .3, y: 520 }, { text: 'YOU', at: b, x: (w - 240) * .7, y: 520 }] }), { night: true }); ctx.restore(); },
  // 53 · 2002: трое у кофемашины, три стаканчика; Чад берёт стаканчик, потом Стив и Карим
  53: (ctx, T, s) => { const M = KI(), m = M.meta, a = ev(s, 0), b = ev(s, 1), y = m.hands.C[0][1], v = glide(s, T, V(M, 'wide', 1.15, 120, 60), V(M, 'wide', 1.15, -80, 60)), c = C();
    const take = (t0, sx) => ({ k: 1, to: [sx + 70 - 50 * env(T, t0 + .8, t0 + 1.6, .3), y - 2 - 70 * ramp(T, t0, .35) - 110 * env(T, t0 + .8, t0 + 1.6, .3)] }), cp = (t0) => T > t0 ? cappuccino({ t: T }) : null;
    const items = ['L', 'C', 'R'].map((sd, i) => (T > [a, b, b][i] ? null : onTable(M, v, [m.seats[sd].at[0] + 70, y + 2], (cx, px, py, k) => cup(cx, px, py, k * .92, { t: T }))));
    draw(ctx, 'paypal_kitchen', v, T, { items, cast: [sit(M, c.chad, 'L', { facing: 1, look: [.5, .3], keys: K('calm'), seed: 3, R: take(a, m.seats.L.at[0]), heldR: cp(a) }), sit(M, c.steve, 'C', { view: 'front', look: [0, .3], keys: K('calm'), seed: 7, R: take(b, m.seats.C.at[0]), heldR: cp(b) }),
      sit(M, c.javed, 'R', { facing: -1, look: [-.5, .3], keys: K('calm'), seed: 11, R: take(b + .1, m.seats.R.at[0]), heldR: cp(b + .1) })] });
    big(ctx, T, '2002', tt(s, 0), { x: 220, y: 130, size: 90 }); },
  // 54 · ПРЕДСТАВИМ: Чад, потом вип-пан на Стива — рты под свои голоса
  54: (ctx, T, s) => { const M = KI(), m = M.meta, a = ev(s, 0), y = m.hands.C[0][1], u = E.inOutCubic(clamp((T - a + .45) / .3)), v = fit({ cx: lerp(560, 960, u), cy: 600, k: 1.55 }), c = C(), hold = sd => ({ k: 1, to: [m.seats[sd].at[0] + 70, y - 72] });
    draw(ctx, 'paypal_kitchen', v, T, { cast: [sit(M, c.chad, 'L', { facing: 1, look: [.6, 0], keys: K('smile'), seed: 3, R: hold('L'), heldR: cappuccino({ t: T }), sp: undefined }), sit(M, c.steve, 'C', { view: 'front', look: [-.4, 0], keys: K('calm'), seed: 7, R: hold('C'), heldR: cappuccino({ t: T }), sp: undefined }),
      sit(M, c.javed, 'R', { facing: -1, look: [-.6, 0], keys: K('calm'), seed: 11, R: hold('R'), heldR: cappuccino({ t: T }), sp: undefined })] }); reenact(ctx, T); },
  // 55 · ПРЕДСТАВИМ: Карим крупно, поднимает бровь, кивает; на «Nah» все трое ставят стаканчики (стук)
  55: (ctx, T, s) => { const M = KI(), m = M.meta, a = ev(s, 0), b = ev(s, 1), y = m.hands.C[0][1], pull = ramp(T, b - .25, .45), v = vLerp({ cx: 1340, cy: 560, k: 1.9 }, V(M, 'mid', 1.05), pull), c = C(), dn = ramp(T, b - .05, .2);
    const hold = sd => ({ k: 1, to: [m.seats[sd].at[0] + 70, y - lerp(72, 2, dn)] }), nah = (sp, rest) => mouthOf('ALL THREE', T, null) || mouthOf(sp, T, rest), nod = T > a && T < a + .5 ? Math.sin((T - a) * 12.5) * .08 : 0;
    draw(ctx, 'paypal_kitchen', v, T, { cast: [sit(M, c.chad, 'L', { facing: 1, look: [.6, 0], keys: K('smile'), seed: 3, R: hold('L'), heldR: cappuccino({ t: T }), mouth: nah('CHAD', undefined) || undefined }),
      sit(M, c.steve, 'C', { view: 'front', look: [.3, 0], keys: K('calm'), seed: 7, R: hold('C'), heldR: cappuccino({ t: T }), mouth: nah('STEVE', undefined) || undefined }),
      sit(M, c.javed, 'R', { facing: -1, look: [-.4, nod * 6], keys: K(T < b ? 'surprised' : 'smile'), seed: 11, tilt: nod, R: hold('R'), heldR: cappuccino({ t: T }), mouth: nah('JAWED', undefined) || undefined })] }); reenact(ctx, T); },
  // 56 · рука в пиджаке (без лица) кладёт чек на стол; итог $1.5B
  56: (ctx, T, s) => { const a = ev(s, 0), b = ev(s, 1); ctx.fillStyle = '#6a4430'; ctx.fillRect(0, 0, W, H); const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, 'rgba(255,200,140,.2)'); g.addColorStop(1, 'rgba(0,0,0,.35)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    const put = out(T, s.start + .2, a - s.start - .2), cx = lerp(1500, 900, put), cy = lerp(-200, 600, put); ctx.save(); ctx.translate(cx, cy); ctx.rotate(-.06); ctx.fillStyle = '#e8eef0'; ctx.fillRect(-460, -200, 920, 400); ctx.lineWidth = 8; ctx.strokeStyle = INK; ctx.strokeRect(-460, -200, 920, 400);
    ctx.fillStyle = '#3f7a5a'; ctx.fillRect(-452, -192, 904, 50); ctx.fillStyle = 'rgba(60,44,30,.4)'; ctx.fillRect(-400, -80, 500, 16); ctx.fillRect(-400, 100, 300, 16); ctx.fillStyle = INK; ctx.font = `bold 70px ${F}`; ctx.textAlign = 'right'; ctx.fillText(T > b ? '$1,500,000,000' : '', 420, 40); ctx.restore();
    if (put < 1 || T < a + .5) { const lift = ramp(T, a + .1, .4); armIn(ctx, 2200, -300 - lift * 400, cx + 300 - lift * 0, cy - 150 - lift * 400, '#3a4252', 2); }
    big(ctx, T, '$1.5B', b, { x: 960, y: 940, size: 120 }); },
  // 57 · трое идут к выходу с коробками; пузырь с самолётом перечёркнут; наезд: Стив смотрит на новые часы, один блик
  57: (ctx, T, s) => { const M = PO(), a = ev(s, 0), b = ev(s, 1), push = ramp(T, b - .4, .6), c = C(), t0 = s.start, t1 = b - .2;
    const ws = [[c.chad, 3, 0], [c.steve, 7, 420], [c.javed, 11, 840]].map(([C2, sd, dx]) => ({ ...walker(M, C2, [200 - dx, 1080], [1100 - dx, 1080], t0, t1, T, { fs: .94 }), C: C2, seed: sd }));
    const st = ws[1], v = vLerp(fit({ cx: lerp(700, 900, u01(T, s)), cy: 640, k: 1.15 }), fit({ cx: st.at[0] + 40, cy: st.at[1] - 560, k: 1.6 }), push); office(ctx, v, T, {});
    for (const w of ws) { const isS = w.C === c.steve, lk = isS && T > b - .3; fig(ctx, M, v, T, { ...w, keys: K(lk ? 'smile' : 'calm'), view: T > t1 ? 'threeQuarter' : 'side', pose: T > t1 ? undefined : w.pose, swing: T > t1 ? undefined : w.swing, look: lk ? [.3, .7] : [.5, 0],
      R: { k: 1, fig: [150, -420] }, L: lk ? { k: 1, fig: [70, -470] } : { k: 1, fig: [130, -400] }, heldR: boxH }); }
    const ch = ws[0], P = toS(v, [ch.at[0] + 100, ch.at[1] - 900 * .94]); bubble(ctx, P[0], P[1], v.k * 1.1, out(T, a - .5, .3) * (1 - push), c2 => { jet(c2, 1.3); strike(c2, T, a - .25, -120, -70, 120, 70, 16); });
    if (push > .3) { const W2 = toS(v, handAt(st, 70, -470)); wristWatch(ctx, W2[0], W2[1], v.k * .55, { h: 10, m: 10, glint: env(T, b + .2, b + .5, .15) }); } },
  // 58 · BUT: торс в костюме с бейджем ставит проектор; на стене загорается слайд AGENDA
  58: (ctx, T, s) => { const M = PO(), a = ev(s, 0), v = glide(s, T, V(M, 'mid', 1.1, 0, 40), V(M, 'mid', 1.2, 0, 20)); office(ctx, v, T, {}); slide(ctx, v, 'AGENDA', ramp(T, a, .4), [960, 440], 560, 260);
    const put = out(T, s.start + .2, 1.2), P = [1150, lerp(560, 930, put)]; { const hx = P[0] + 150, hy = P[1] - 40; armIn(ctx, hx + 520, hy + 420, hx, hy, '#3a4252', 1.3, 'open'); }
    ctx.save(); ctx.translate(P[0], P[1]); ctx.scale(1.3, 1.3); ctx.fillStyle = '#8a8e96'; ctx.beginPath(); ctx.roundRect(-110, -80, 220, 90, 10); ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke(); ctx.beginPath(); ctx.arc(-60, -36, 30, 0, TAU); ctx.fillStyle = T > a ? '#fff6d0' : '#3a3e46'; ctx.fill(); ctx.stroke(); ctx.restore();
    if (T > a) { const L2 = toS(v, [960, 440]); ctx.save(); ctx.globalAlpha = .18 * ramp(T, a, .4); ctx.fillStyle = '#fff6d0'; ctx.beginPath(); ctx.moveTo(P[0] - 78, P[1] - 47); ctx.lineTo(L2[0] - 300 * v.k, L2[1] - 140 * v.k); ctx.lineTo(L2[0] + 300 * v.k, L2[1] + 140 * v.k); ctx.closePath(); ctx.fill(); ctx.restore(); }
    big(ctx, T, 'AGENDA', tt(s, 0), { x: 960, y: 120, size: 70 }); },
  // 59 · трое сидят перед слайдом, Чад зевает; слайд MEETING ABOUT MEETINGS; Стив роняет голову на стол
  59: (ctx, T, s) => { const M = PO(), a = ev(s, 0), b = ev(s, 1), v = glide(s, T, V(M, 'wide', 1.2, 0, 50), V(M, 'wide', 1.4, -260, 60)); office(ctx, v, T, {}); slide(ctx, v, 'MEETING ABOUT\nMEETINGS', 1, [960, 440], 640, 300);
    const c = C(), yawn = env(T, s.start + .3, s.start + 1.6, .3), drop = ramp(T, b - .2, .3), seat = (C2, x, o) => ({ C: C2, at: [x, 1000], fs: .82, pin: 'seat', chair: true, view: 'threeQuarter', facing: 1, keys: K('calm'), sp: '', ...o });
    for (const o of [seat(c.chad, 560, { facing: 1, look: [.4, -.4], seed: 3, keys: K(yawn > .3 ? 'surprised' : 'sad'), mouth: yawn > .3 ? 'O' : undefined, R: { k: yawn, fig: [60, -620] } }), seat(c.steve, 960, { view: 'front', seed: 7, keys: K('sad'), lean: drop * .5, look: [0, drop] }), seat(c.javed, 1360, { facing: -1, look: [-.4, -.4], seed: 11, keys: K('sad') })]) fig(ctx, M, v, T, o); },
  // 60 · Стив у монитора, выключает его — монитор плавно гаснет
  60: (ctx, T, s) => { const M = PO(), a = ev(s, 0), v = glide(s, T, V(M, 'screenR', .85, -200, 60), V(M, 'screenR', .95, -200, 40)); office(ctx, v, T, {}); const off = ramp(T, a, .6);
    const o = { C: C().steve, at: [1300, 1220], fs: 1.05, facing: 1, look: [.6, .3], seed: 7, keys: K('sad') }; fig(ctx, M, v, T, { ...o, R: { k: env(T, a - .5, a + .2, .3), fig: [330, -470] } });
    const K2 = toS(v, [1640, 960]); crt(ctx, K2[0], K2[1], v.k * 1.0, { on: 1 - off, screen: (c, w, h) => { c.globalAlpha = 1 - off; c.fillStyle = '#10202a'; c.fillRect(0, 0, w, h); c.fillStyle = '#a8ecec'; for (let i = 0; i < 6; i++) c.fillRect(20, 20 + i * 34, 200 - (i * 23) % 90, 12); c.globalAlpha = 1; } });
    ctx.fillStyle = `rgba(10,8,20,${.35 * off})`; ctx.fillRect(0, 0, W, H); },
};
