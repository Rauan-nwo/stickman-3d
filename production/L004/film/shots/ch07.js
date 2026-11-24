// film/shots/ch07.js — постановка гл. 7 «New Boss, New Owners» L004 (исполнитель C). Ключ — 'глава|начало текста'.
// Локации: L03 кабинет CEO (intel_ceo), L14 стройка (fab_site), L19 Овальный кабинет (oval), L05 кухня (kitchen), L06 совет Intel (intel, флэшбэк 2005).
// Трамп и дядя Сэм — немые (sp ''); реплики — JENSEN «Hi. I'm here to help.», TAN «…I hate this.» (рот по sp рисунка).
import * as CEO from '../staging/intel_ceo.js';
import * as SITE from '../staging/fab_site.js';
import * as OVL from '../staging/oval.js';
import * as KIT from '../staging/kitchen.js';
import * as BRD from '../staging/intel.js';
import { tan, trump, uncleSam, viewer, jensenB, photographer4, intelBoard } from '../chars_L4.js';
import { pressCamera } from '../props.js';
import { W_, EV } from './common.js';
import { V, stage, S, txt, label, noThanks, tag, hangSign, bill, piggy, cake, cakeSlice, bow, knife, suitcase, checkDraw, folder, frost, doorLight, sepiaOver,
  flashK, legsOff, u01, ease, oBack, oCub, clamp, lerp, E, W, H, toS, glowSpot, A, INK } from './lib710.js';

const C = { TAN: tan(), TR: trump(), US: uncleSam(), VW: viewer(), JN: jensenB(), PH: photographer4(), BD: intelBoard() };
const rr = (c, x, y, w, h, r) => { c.beginPath(); c.roundRect(x, y, w, h, r); };
// Тан за столом CEO (сиденье плейта, ноги под столом)
const tanSit = (o = {}) => ({ C: C.TAN, ...CEO.L.seat('desk'), stance: 'sitR', view: 'front', facing: 1, pose: legsOff, keys: [[0, 'calm']], ...o });
const HL = [905, 566], HR = [1035, 566];                                    // кисти «на краю стола» (дальше рука сидящего не достаёт)
// телефон тыльной стороной к нам (в кисти): экран светит в лицо
const phoneBack = (glow = 1) => x => { x.save(); x.rotate(Math.PI / 2); x.translate(0, -24); rr(x, -18, -37, 36, 74, 6); x.fillStyle = '#1c1c24'; x.fill(); x.lineWidth = 2.2; x.strokeStyle = INK; x.stroke();
  x.fillStyle = '#3a3a46'; rr(x, -12, -31, 12, 12, 3); x.fill(); x.fillStyle = 'rgba(150,190,255,' + (.5 * glow).toFixed(2) + ')'; x.fillRect(-19, -38, 38, 3); x.restore(); };
// папки на столе Тана (лежат): P — экран, w
function papers(c, P, w, n = 1) { for (let i = 0; i < n; i++) { c.save(); c.translate(P[0] + i * w * .06, P[1] - i * w * .03); c.scale(1, .3); c.fillStyle = i % 2 ? '#e8e0cc' : '#f4eee0'; c.strokeStyle = INK; c.lineWidth = 3;
  rr(c, -w / 2, -w * .35, w, w * .7, 4); c.fill(); c.stroke(); c.fillStyle = 'rgba(40,40,50,.35)'; for (let j = 0; j < 5; j++) c.fillRect(-w * .38, -w * .22 + j * w * .1, w * (j % 2 ? .5 : .7), 5); c.restore(); } }
// микросхема (россыпь): P — центр, s — размер; a — поворот; sy — лежит
function chip(c, P, s, a = 0, sy = .5) { c.save(); c.translate(P[0], P[1]); c.scale(1, sy); c.rotate(a); c.fillStyle = '#1c1c22'; c.strokeStyle = '#c8a040'; c.lineWidth = Math.max(1, s * .08);
  for (let i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(i * s * .18, -s * .5); c.lineTo(i * s * .18, -s * .68); c.moveTo(i * s * .18, s * .5); c.lineTo(i * s * .18, s * .68); c.stroke(); }
  c.fillRect(-s * .5, -s * .5, s, s); c.strokeStyle = '#3a3a44'; c.strokeRect(-s * .5, -s * .5, s, s); c.fillStyle = '#c8a040'; c.beginPath(); c.arc(-s * .3, -s * .3, s * .06, 0, 7); c.fill(); c.restore(); }

export const SHOTS = {
  '7|The new CEO is Lip-Bu Tan,': x => { const { ctx, t } = x, tt = W_(x, 'Tan', EV(x, 0, 1.4)), up = ease(u01(t, tt - .2, .3));   // СРЕДНИЙ Тан за столом: листает бумаги; на «Tan» поднимает глаза на нас (calm)
    const v = V(x, { cx: 970, cy: 455, k: 2 }, .2, .5), flip = ease(u01(t, .35, .45)) * (1 - ease(u01(t, .9, .35)));
    stage(x, CEO.L, v, { cast: [tanSit({ look: [lerp(.15, 0, up), lerp(.65, 0, up)], keys: [[0, 'stone'], [tt, 'calm']], L: { k: 1, to: HL }, R: { k: 1, to: [lerp(1035, 990, flip), 566 - 8 * flip] } })],
      items: [{ y: 900, draw: () => { papers(ctx, S(v, [1000, 588]), 95 * v.k, 2); } }] }); },
  '7|a veteran chip investor.': x => { const { ctx, t } = x, ti = W_(x, 'investor', EV(x, 0, .66));   // ВСТАВКА стол Тана: на «investor» рука кладёт стопку папок «PORTFOLIO», из верхней высыпаются чипы
    const v = V(x, { cx: 990, cy: 548, k: 3.2 }, .15, .4), F = [1010, 586], land = ease(u01(t, ti - .3, .3)), hand = A.hand(t, [[ti - .55, null], [ti - .05, [F[0] + 10, F[1] - 30]], [ti + .15, [F[0] + 10, F[1] - 26]], [ti + .55, null]]);
    stage(x, CEO.L, v, { cast: [tanSit({ keys: [[0, 'calm']], look: [0, .6], L: { k: 1, to: HL } })], items: [{ y: 900, draw: () => {
      const P = S(v, F), w = 140 * v.k, hp = hand.k > .01 ? S(v, hand.to) : null, carry = t < ti ? [lerp(P[0] + 260, P[0], land), lerp(P[1] - 260, P[1], land)] : P;
      for (let i = 2; i >= 0; i--) folder(ctx, [carry[0] + i * 8, carry[1] - i * 18 * (t < ti ? 1 : .6)], w, w * .72, i === 0 ? 'PORTFOLIO' : '', { col: ['#c8a050', '#3a6ac8', '#5a8a3a'][i], sy: t < ti ? lerp(.8, .45, land) : .45 });
      if (t > ti) for (let i = 0; i < 9; i++) { const u = oCub(u01(t, ti + .02 * i, .45)), a = -1.2 + i * .32, r = (60 + (i * 37) % 70) * v.k * .5; chip(ctx, [P[0] + w * .3 + Math.cos(a) * r * u, P[1] + Math.sin(a) * r * .25 * u + 6], 13 * v.k, i * .7 + u * 2, .5); }   // чипы высыпаются из верхней папки (не трек: рождаются из неё)
      if (hp) A.insertArm(ctx, { C: C.TAN, sh: [hp[0] + 300, hp[1] - 620], hand: hp, k: v.k * .5 * 2.1, cuff: '#f6f4f0', grip: t < ti + .1 ? 'fist' : 'open' });
      A.track(ctx, 'portfolio', carry, t < ti ? 'held' : 'placed'); } }] }); },
  '7|His message is cold.': x => { const { ctx, t } = x, tc = W_(x, 'cold', EV(x, 0, .66)), fk = u01(t, tc - .2, .5);   // КРУПНО Тан: на «cold» по стеклу за спиной ползёт иней, изо рта облачко пара (stone)
    const v = V(x, { cx: 970, cy: 400, k: 3.1 }, .1, .4);
    stage(x, CEO.L, v, { back: c => { const b = S(v, [1560, 560]); frost(c, [0, 0, W, Math.min(H, b[1])], fk, 3, { bottom: false }); },
      cast: [tanSit({ keys: [[0, 'stone']], look: [0, 0], L: { k: 1, to: HL }, R: { k: 1, to: HR } })],
      over: c => { const u = t - tc - .15; if (u > 0 && u < 1.1) { const P = S(v, [990, 392]); c.save(); c.globalAlpha = .55 * Math.sin(Math.PI * clamp(u / 1.1)); c.fillStyle = '#eef4ff';
        for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(P[0] + 40 + i * 26 + u * 60, P[1] + 30 - i * 10 - u * 40, (18 + i * 10) * (.5 + u), 0, 7); c.fill(); } c.restore(); } } }); },
  '7|No customers no new factory.': x => { const { ctx, t } = x, tf = W_(x, 'factory', EV(x, 0, 1.56)), cl = E.inCubic(u01(t, tf - .55, .55)), bang = t > tf ? Math.exp(-(t - tf) * 9) * Math.sin((t - tf) * 60) : 0;   // ОБЩИЙ ворота стройки: створка катится и захлопывается на «factory», висит табличка «NO CUSTOMERS — NO FAB», щёлкает замок
    const v = V(x, { cx: 1500, cy: 560, k: 1.8 }, .25, .5);
    ctx.save(); ctx.translate(bang * 8, 0);
    stage(x, SITE.L, v, { over: c => { const X0 = lerp(1080, 1440, cl), gate = [[X0, 548], [X0 + 360, 548], [X0 + 360, 700], [X0, 700]].map(q => S(v, q));
      c.save(); c.lineJoin = 'round'; c.fillStyle = 'rgba(40,40,46,.18)'; c.beginPath(); gate.forEach((q, i) => (i ? c.lineTo(...q) : c.moveTo(...q))); c.closePath(); c.fill();
      c.save(); c.clip(); c.strokeStyle = 'rgba(70,74,84,.85)'; c.lineWidth = 2.2; const [g0, g1, g2] = gate; for (let i = -12; i < 40; i++) { const xx = g0[0] + i * 22; c.beginPath(); c.moveTo(xx, g0[1]); c.lineTo(xx + 200, g2[1]); c.moveTo(xx + 200, g0[1]); c.lineTo(xx, g2[1]); c.stroke(); } c.restore();
      c.strokeStyle = '#4a4e58'; c.lineWidth = 12; c.beginPath(); gate.forEach((q, i) => (i ? c.lineTo(...q) : c.moveTo(...q))); c.closePath(); c.stroke(); c.strokeStyle = INK; c.lineWidth = 3; c.stroke();
      c.strokeStyle = '#4a4e58'; c.lineWidth = 9; c.beginPath(); c.moveTo(...gate[0]); c.lineTo(...gate[2]); c.moveTo(...gate[1]); c.lineTo(...gate[3]); c.stroke();
      for (const q of [gate[3], [(gate[2][0] + gate[3][0]) / 2, gate[2][1]]]) { c.fillStyle = '#1a1a20'; c.beginPath(); c.arc(q[0], q[1] + 8, 9, 0, 7); c.fill(); }   // колёсики
      const M = S(v, [X0 + 180, 548]), sw = t > tf ? .12 * Math.exp(-(t - tf) * 3) * Math.sin((t - tf) * 9) : .02;
      hangSign(c, [M[0], M[1] + 20], 300 * v.k * .62, 120 * v.k * .62, 'NO CUSTOMERS — NO FAB', { k: 1, len: 30, sw, size: .3, band: '#b0202a', ink: '#141014' });
      const lk = S(v, [X0 + 360, 625]), sn = t > tf + .15; c.fillStyle = '#c8a040'; c.strokeStyle = INK; c.lineWidth = 3; rr(c, lk[0] - 16, lk[1] - 6, 32, 30, 5); c.fill(); c.stroke();
      c.strokeStyle = '#8a8a92'; c.lineWidth = 6; c.beginPath(); c.arc(lk[0], lk[1] - 6 - (sn ? 0 : 10), 11, Math.PI, 0); c.stroke(); A.track(c, 'gate', M, cl >= 1 ? 'placed' : 'held'); } });
    ctx.restore(); },
  '7|Then, in August, President Trump': x => { const { ctx, t } = x;   // ОБЩИЙ Овальный кабинет: Трамп за столом печатает в телефоне (палец стучит), хмурится (annoyed); немой
    const v = V(x, { cx: 960, cy: 470, k: 2.1 }, .3, .6), tap = 5 * Math.max(0, Math.sin(t * 15)) * (t > .2 ? 1 : 0);
    stage(x, OVL.L, v, { cast: [{ C: C.TR, ...OVL.L.seat('desk'), stance: 'sitR', view: 'front', facing: 1, keys: [[0, 'annoyed']], look: [.15, .55], pose: legsOff, sp: '',
      R: { k: 1, to: [1000, 522 + tap * .4] }, heldR: A.held(A.PROP.phone((q, w, h) => { q.fillStyle = '#dfe8ff'; q.fillRect(0, 0, w, h); q.fillStyle = '#2a3e78'; q.fillRect(0, 0, w, h * .14); q.fillStyle = '#4a4a58'; for (let i = 0; i < 4; i++) q.fillRect(w * .12, h * (.3 + i * .13), w * (i % 2 ? .5 : .74), h * .05); }, 36, 74), { abs: -Math.PI / 2, id: 'phone' }), L: { k: 1, to: [955, 530] } }],
      over: c => { const P = S(v, [1000, 500]); glowSpot(c, P[0], P[1], 160, '170,200,255', .35); } }); },
  '7|and demands that he resign,': x => { const { ctx, t } = x, tr = W_(x, 'resign', EV(x, 0, 1.2)), buzz = t < .45 ? 3 * Math.sin(t * 90) : 0;   // КРУПНО Тан с телефоном: телефон вздрагивает, он подносит его к глазам; на «resign» лицо — worried
    const v = V(x, { cx: 975, cy: 430, k: 3 }, .1, .4), lift = ease(u01(t, .2, .4)), P = [lerp(1040, 1000, lift), lerp(560, 505, lift) + buzz];
    stage(x, CEO.L, v, { cast: [tanSit({ keys: [[0, 'calm'], [tr, 'worried']], look: [lerp(.3, .25, lift), lerp(.7, .45, lift)], R: { k: 1, to: P }, heldR: A.held(phoneBack(lift), { abs: -Math.PI / 2, id: 'phone' }), L: { k: 1, to: [lerp(905, 965, lift), lerp(566, 515, lift)] } })],
      over: c => { const hp = S(v, [P[0] - 10, P[1] - 40]); glowSpot(c, hp[0], hp[1], 300, '150,190,255', .45 * lift); if (t > tr) glowSpot(c, hp[0], hp[1] - 60, 220, '255,90,80', .12 * u01(t, tr, .2)); } }); },
  '7|A week later, they meet at the White House.': x => { const { ctx, t } = x, tm = W_(x, 'meet', EV(x, 0, 1)), rise = ease(u01(t, tm - .1, .45));   // ОБЩИЙ: Тан входит справа; на «meet» Трамп встаёт из-за стола; фотограф слева — вспышка
    const v = V(x, { cx: 960, cy: 560, k: 1.12 }, .2, .5), wk = A.walk(t, { C: C.TAN, path: [[2060, 905], [1360, 890]], t0: 0, t1: tm + .1, fs: OVL.fsAt, view: 'side', facing: -1 });
    const tv = A.turn(t, tm + .1, { view: 'side', facing: -1 }, { view: 'threeQuarter', facing: -1 }), f1 = flashK(t, tm + .08), f2 = flashK(t, tm + .75), fl = Math.max(f1, f2), pfs = OVL.fsAt(880);
    stage(x, OVL.L, v, { cast: [
      { C: C.TR, at: [960, 692], fs: OVL.fsAt(692), view: 'front', facing: 1, keys: [[0, 'calm'], [tm + .2, 'smug']], look: [lerp(0, .5, rise), 0], pose: { legs: [], dy: 160 * (1 - rise) }, sp: '' },
      { C: C.TAN, at: wk.at, fs: wk.fs, view: t < tm + .1 ? wk.view : tv.view, facing: -1, turn: tv.turn, pose: wk.pose, swing: wk.swing, keys: [[0, 'calm']], look: [-.4, 0] },
      { C: C.PH, at: [430, 885], fs: pfs, view: 'threeQuarter', facing: 1, keys: [[0, 'stone']], look: [.6, 0], sp: '', R: { k: 1, to: [430 + 95 * pfs, 885 - 655 * pfs] }, L: { k: 1, to: [430 + 40 * pfs, 885 - 640 * pfs] },
        after: (c, o) => { pressCamera(c, o.hr[0] + 10 * o.s, o.hr[1], o.s * 1.1, fl, 1); A.track(c, 'camera', o.hr, 'held'); } }] }); },
  '7|And they walk out with a deal nobody expected.': x => { const { ctx, t } = x, td = W_(x, 'deal', EV(x, 0, .98)), tn = W_(x, 'nobody', EV(x, 1, 1.2));   // СРЕДНИЙ: рукопожатие на «deal», на столе между ними папка «DEAL»; на «nobody» вспышки с обеих сторон
    const v = V(x, { cx: 960, cy: 585, k: 1.38 }, .2, .5), f = OVL.fsAt(885), hs = A.handshake(t, { P: [960, 885 - 450 * f], t0: td - .5, t1: td - .05, t2: Math.min(x.d - .2, td + 1.3), pumps: 3 }); let r0 = null;
    const fl = [tn, tn + .22, tn + .5, tn + .9].map((q, i) => [flashK(t, q), i % 2 ? 1 : -1]);
    stage(x, OVL.L, v, { items: [{ y: 735, draw: c => { folder(c, S(v, [960, 560]), 170 * v.k, 110 * v.k, 'DEAL', { col: '#2a3a7a', sy: .55, ink: '#b0202a' }); A.track(c, 'deal', S(v, [960, 565]), 'lying'); } }],
      cast: [{ C: C.TR, at: [790, 885], fs: f, view: 'threeQuarter', facing: 1, keys: [[0, 'smug']], look: [t > tn ? -.3 : .5, 0], sp: '', R: hs, after: (c, o) => { r0 = o; } },
        { C: C.TAN, at: [1130, 885], fs: f, view: 'threeQuarter', facing: -1, keys: [[0, 'calm'], [tn, 'smile']], look: [t > tn ? .3 : -.5, 0], L: hs }],
      over: c => { if (hs.clasp && r0) { const q = r0.hr, s0 = r0.s; c.save(); c.fillStyle = '#f4f0e6'; c.strokeStyle = INK; c.lineWidth = 2;   // манжеты рубашек по обе стороны сцепки — рукопожатие читается на тёмном столе
        for (const sd of [-1, 1]) { c.beginPath(); c.roundRect(q[0] + sd * 24 * s0 - 5 * s0, q[1] - 12 * s0, 10 * s0, 24 * s0, 3 * s0); c.fill(); c.stroke(); } c.restore(); A.clasp(c, q, s0); c.save(); c.strokeStyle = 'rgba(255,236,200,.8)'; c.lineWidth = 3; c.beginPath(); c.ellipse(q[0], q[1], 22 * s0, 16 * s0, 0, 0, 7); c.stroke(); c.restore(); } for (const [k, sd] of fl) if (k > 0) glowSpot(c, sd < 0 ? 60 : W - 60, H * .38, 700, '255,255,255', .9 * k); } }); },
  '7|So instead of a gift, Washington took a piece of': x => { const { ctx, t } = x, tg = W_(x, 'gift', EV(x, 0, .54)), tp = W_(x, 'piece', EV(x, 1, 2.02));   // ВСТАВКА торт «INTEL» на столе: на «gift» бант слетает; на «piece» рука дяди Сэма ножом отрезает кусок и уносит
    const v = V(x, { cx: 960, cy: 470, k: 2.6 }, .15, .4), P = S(v, [960, 566]), w = 175 * v.k, ub = u01(t, tg, .7);
    const cutK = clamp((t - tp) / .22), K0 = [P[0] + w * .62, P[1] - w * .55], K1 = [P[0] + w * .18, P[1] - w * .1], K2 = [W + 260, P[1] - w * .2];
    const hp = t < tp - .55 ? null : t < tp ? [lerp(W + 300, K0[0], ease(u01(t, tp - .55, .5))), lerp(P[1] - w * .9, K0[1], ease(u01(t, tp - .55, .5)))] : t < tp + .22 ? [lerp(K0[0], K1[0], cutK), lerp(K0[1], K1[1], cutK)] : [lerp(K1[0], K2[0], E.inCubic(u01(t, tp + .35, .7))), lerp(K1[1], K2[1], u01(t, tp + .35, .7))];
    stage(x, OVL.L, v, { blur: 3, over: c => { const out = t > tp + .3;
      cake(c, P, w, { cut: out ? 1 : 0, bow: ub < 1 ? 1 : 0, bowDx: lerp(0, w * 1.2, oCub(ub)), bowDy: -w * 1.1 * Math.sin(Math.PI * .5 * ub) + (ub > .5 ? w * .4 * (ub - .5) : 0), bowA: ub * 5 });
      if (out && hp) cakeSlice(c, [hp[0] - 90, hp[1] + 60], w, .1);
      if (hp) { A.insertArm(c, { C: C.US, sh: [hp[0] + 520, hp[1] - 380], hand: hp, k: 3.4, cuff: '#f6f4f0', grip: 'fist', held: A.held(knife(), { abs: Math.PI * .82 }) }); A.track(c, 'knife', hp, 'held'); }
      A.track(c, 'bow', [P[0] + lerp(0, w * 1.2, ub), P[1] - w * .5], ub >= 1 ? 'gone' : 'air'); } }); },
  '7|Like a parent who lends you money': x => { const { ctx, t } = x, tl = W_(x, 'lends', EV(x, 0, .72));   // СРЕДНИЙ кухня: дядя Сэм протягивает зрителю купюру (smile); зритель берёт (delight)
    const v = V(x, { cx: 960, cy: 470, k: 1.2 }, .2, .4), f = KIT.fsAt(905), gv = ease(u01(t, tl - .35, .35)), take = t > tl + .3, tk = ease(u01(t, tl + .3, .3));
    const meet = [960, 905 - 470 * f], usH = take ? [lerp(meet[0] + 10, 1120, tk), lerp(meet[1], 905 - 360 * f, tk)] : [lerp(1110, meet[0] + 10, gv), lerp(905 - 380 * f, meet[1], gv)];
    const vwH = t > tl ? [lerp(820, meet[0] - 10, ease(u01(t, tl, .3))) + (take ? lerp(0, -60, tk) : 0), lerp(905 - 400 * f, meet[1], ease(u01(t, tl, .3))) + (take ? lerp(0, 40, tk) : 0)] : null;
    const billH = A.held((q) => bill(q, [30, 0], 70, { text: '$' }), { abs: -.15, id: 'bill' });
    stage(x, KIT.L, v, { cast: [{ C: C.VW, at: [800, 905], fs: f, view: 'threeQuarter', facing: 1, keys: [[0, 'question'], [tl + .25, 'delight']], look: [.6, 0], sp: '', R: vwH ? { k: 1, to: vwH } : undefined, heldR: take ? billH : null },
      { C: C.US, at: [1130, 905], fs: f, view: 'threeQuarter', facing: -1, keys: [[0, 'smile']], look: [-.6, 0], sp: '', L: { k: lerp(.4, 1, gv), to: usH }, heldL: take ? null : billH }] }); },
  '7|and then moves into your spare room.': x => { const { ctx, t } = x, tm = W_(x, 'moves', EV(x, 0, .2)), tr = W_(x, 'room', EV(x, 1, 1.04));   // ОБЩИЙ кухня: дядя Сэм вкатывает чемодан к двери слева; на «room» вешает на дверь табличку «UNCLE SAM'S ROOM»; зритель за столом в шоке
    const v = V(x, { cx: 700, cy: 470, k: 1.15 }, .1, .3), f0 = KIT.fsAt(880), wk = A.walk(t, { C: C.US, path: [[1020, 885], [360, 880]], t0: tm - .2, t1: tr - .2, fs: KIT.fsAt, view: 'side', facing: -1 });
    const tv = A.turn(t, tr - .2, { view: 'side', facing: -1 }, { view: 'threeQuarter', facing: -1 }), hang = ease(u01(t, tr - .25, .25)), hung = t > tr, sw = hung ? .1 * Math.exp(-(t - tr) * 3) * Math.sin((t - tr) * 10) : 0;
    const DQ = [[70, 175], [255, 215], [255, 805], [70, 832]], SP = [165, 430]; let sam = null;
    stage(x, KIT.L, v, { back: c => { const Q = DQ.map(q => S(v, q)); c.save(); c.lineJoin = 'round'; c.fillStyle = '#5a3a26'; c.beginPath(); Q.forEach((q, i) => (i ? c.lineTo(...q) : c.moveTo(...q))); c.closePath(); c.fill();
        c.strokeStyle = '#2a1a10'; c.lineWidth = 10 * v.k / 1.4; c.stroke(); c.strokeStyle = INK; c.lineWidth = 3; c.stroke();
        for (const [a, b] of [[.12, .42], [.55, .9]]) { const p = [[.15, a], [.85, a + .02], [.85, b], [.15, b]].map(([u, w]) => S(v, [lerp(70, 255, u), lerp(lerp(175, 832, w), lerp(215, 805, w), u)])); c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 4; c.beginPath(); p.forEach((q, i) => (i ? c.lineTo(...q) : c.moveTo(...q))); c.closePath(); c.stroke(); }
        const kn = S(v, [228, 540]); c.fillStyle = '#c8a040'; c.beginPath(); c.arc(kn[0], kn[1], 9 * v.k / 1.4, 0, 7); c.fill(); c.strokeStyle = INK; c.stroke(); c.restore(); },
      cast: [{ C: C.VW, ...KIT.L.seat('seatR'), stance: 'sitL', view: 'threeQuarter', facing: -1, keys: [[0, 'smile'], [tm + .25, 'surprised'], [tr + .1, 'shock']], look: [-.8, 0], sp: '' },
        { C: C.US, at: wk.at, fs: wk.fs, view: t < tr - .2 ? wk.view : tv.view, facing: -1, turn: tv.turn, pose: wk.pose, swing: wk.swing, keys: [[0, 'smug']], look: [-.5, 0], sp: '',
          R: { k: 1, to: [wk.at[0] + 95 * wk.fs, wk.at[1] - 395 * wk.fs] }, after: (c, o) => { sam = o; }, L: hang > 0 && !hung ? { k: hang, to: SP } : undefined }],
      items: [{ y: 960, draw: c => { if (!sam) return; const G = S(v, [0, wk.at[1] + 4])[1], hd = sam.hr, ca = -.3, L = (G - hd[1]) / Math.cos(ca), sw0 = L / 2.01, P = [hd[0] - Math.sin(ca) * L, G];   // чемодан катится за кистью: ручка — в нарисованной кисти
        suitcase(c, P, sw0, { a: ca }); A.track(c, 'suitcase', P, 'held');
        const sp = hung ? S(v, SP) : S(v, SP);   // табличка: в кисти до «room», потом висит на двери
        if (hang > .05 || hung) { c.save(); c.translate(sp[0], sp[1]); c.rotate(sw); c.translate(-sp[0], -sp[1]); hangSign(c, [sp[0], sp[1] - 24 * v.k], 180 * v.k, 66 * v.k, "UNCLE SAM'S ROOM", { k: 1, len: 20, from: 0, size: .32, band: '#1a2a6a', ink: '#141014', bg: '#f4ecd8' });
          c.restore(); A.track(c, 'sign', sp, hung ? 'placed' : 'held'); } } }] }); },
  '7|And in September another investor.': x => { const { ctx, t } = x, ts = W_(x, 'September', EV(x, 0, .18)), ti = W_(x, 'investor', EV(x, 2, 1.18));   // ОБЩИЙ кабинет: на «September» стук (Тан оборачивается к двери слева); на «investor» дверь открывается — зелёный свет и длинная тень по полу
    const v = V(x, { cx: 960, cy: 560, k: 1.1 }, .25, .5), op = ease(u01(t, ti - .1, .5));
    stage(x, CEO.L, v, { back: c => { if (op > 0) { doorLight(c, v, op); const a = S(v, [-40, 905]), b = S(v, [lerp(-40, 640, op), 1020]); c.save(); c.fillStyle = `rgba(6,12,4,${(.55 * op).toFixed(3)})`; c.beginPath();
        c.moveTo(a[0], a[1] - 20); c.lineTo(b[0], b[1] - 30); c.quadraticCurveTo(b[0] + 30 * v.k, b[1] - 10, b[0], b[1] + 10); c.lineTo(a[0], a[1] + 50); c.closePath(); c.fill(); c.restore(); } },
      cast: [tanSit({ keys: [[0, 'calm'], [ts + .1, 'question'], [ti + .2, 'surprised']], look: t < ts ? [0, .6] : [-.8, 0], L: { k: 1, to: HL }, R: { k: 1, to: HR } })],
      over: c => { for (const q of [ts, ts + .17, ts + .34]) { const u = t - q; if (u > 0 && u < .3) { const P = S(v, [40, 600]); c.save(); c.strokeStyle = `rgba(255,236,200,${(.7 * (1 - u / .3)).toFixed(2)})`; c.lineWidth = 5;
        c.beginPath(); c.arc(P[0], P[1], 30 + u * 260, -.9, .9); c.stroke(); c.restore(); } } } }); },
  '7|Nvidia.': x => { const { ctx, t } = x, wk = A.walk(t, { C: C.JN, path: [[-40, 940], [440, 930]], t0: 0, t1: Math.max(.6, x.d - .15), fs: CEO.fsAt, view: 'side', facing: 1 });   // СРЕДНИЙ: Дженсен в кожанке шагает из двери слева в зелёном свете; Тан за столом удивлён
    const v = V(x, { cx: 640, cy: 590, k: 1.5 }, .15, .4);
    stage(x, CEO.L, v, { back: c => doorLight(c, v, 1, { far: [1250, 1080] }),
      cast: [{ C: C.JN, at: wk.at, fs: wk.fs, view: wk.view, facing: 1, pose: wk.pose, swing: wk.swing, keys: [[0, 'smile']], look: [.3, 0], sp: '' },
        tanSit({ keys: [[0, 'surprised']], look: [-.8, 0], L: { k: 1, to: HL }, R: { k: 1, to: HR } })],
      over: c => { const P = S(v, [wk.at[0] - 120, wk.at[1] - 420]); glowSpot(c, P[0], P[1], 380, '118,220,60', .35); } }); },
  '7|Remember? Twenty years ago, Intel could have': x => { const { ctx, t } = x, tr = EV(x, 1, 0), tb = W_(x, 'bought', EV(x, 2, 2.54)), sl = ease(u01(t, tr, .5)), gk = t > tb ? Math.exp(-(t - tb) * 2.5) : 0;   // ВСТАВКА флэшбэк 2005 (сепия): рука члена совета двигает по столу папку «NVIDIA — $20B» со штампом «NO, THANKS»; на «bought» штамп вспыхивает
    const v = V(x, { cx: 1000, cy: 540, k: 2 }, .1, .25), F = [lerp(1240, 1010, sl), 622], hp = A.hand(t, [[0, [F[0] + 70, F[1] - 6]], [.5, [1080, 616]], [.9, null]]);
    ctx.save(); ctx.filter = 'sepia(.9) saturate(.7) brightness(.92)';
    stage(x, BRD.L, v, { blur: 3, cast: [{ C: C.BD, ...BRD.L.seat('b2'), stance: 'sitR', view: 'front', facing: 1, pose: legsOff, keys: [[0, 'stone']], look: [0, .5], sp: '' }],
      items: [{ y: 900, draw: c => { const P = S(v, F), w = 200 * v.k * 1.15; folder(c, P, w, w * .7, 'NVIDIA — $20B', { col: '#5a8a3a', sy: .55, a: -.04, ink: '#1c3a10' });
        c.save(); c.translate(P[0], P[1]); c.scale(1, .55); noThanks(c, [0, w * .14], w * .7, 1, -.14); c.restore();
        if (hp.k > .01) A.insertArm(c, { C: C.BD, sh: [S(v, hp.to)[0] + 250, S(v, hp.to)[1] - 300], hand: S(v, hp.to), k: v.k * .45 * 2, cuff: '#eef0f4', grip: 'open' }); A.track(c, 'folder', P, sl < 1 ? 'held' : 'lying'); } }] });
    ctx.restore(); sepiaOver(ctx, t);
    if (gk > 0) { const P = S(v, [F[0], F[1] + 14]); glowSpot(ctx, P[0], P[1], 420, '255,60,50', .55 * gk); } },
  '7|Now Nvidia was buying a piece of Intel.': x => { const { ctx, t } = x, tb = W_(x, 'buying', EV(x, 0, .82)), dn = ease(u01(t, tb - .35, .35));   // ВСТАВКА стол Тана: рука в кожаном рукаве кладёт на стол чек «$5,000,000,000»; Тан смотрит
    const v = V(x, { cx: 990, cy: 540, k: 3 }, .12, .4), CQ = [960, 590], hp = A.hand(t, [[tb - .7, null], [tb - .05, [CQ[0] - 40, CQ[1] - 4]], [tb + .25, [CQ[0] - 40, CQ[1] - 2]], [tb + .7, null]]);
    stage(x, CEO.L, v, { cast: [tanSit({ keys: [[0, 'stone']], look: [0, lerp(.2, .7, dn)], L: { k: 1, to: HL }, R: { k: 1, to: HR } })],
      items: [{ y: 900, draw: c => { const P = S(v, [lerp(760, CQ[0], dn), lerp(560, CQ[1], dn)]), w = 210 * v.k * .75, h = w * .45, sy = lerp(.85, .5, dn);
        c.save(); c.translate(P[0], P[1]); c.rotate(lerp(-.2, -.04, dn)); c.scale(1, sy); c.fillStyle = 'rgba(0,0,0,.3)'; c.fillRect(-w / 2 + 8, -h / 2 + 10, w, h); c.translate(-w / 2, -h / 2); checkDraw()(c, w, h); c.restore();
        if (hp.k > .01) { const HP = S(v, hp.to); A.insertArm(c, { C: C.JN, sh: [HP[0] - 460, HP[1] + 520], hand: HP, k: v.k * .5 * 2.1, cuff: '#1c1a1c', grip: t < tb + .1 ? 'pinch' : 'open' }); }
        A.track(c, 'check', P, t < tb ? 'held' : 'lying'); } }] }); },
  "7|JENSEN: Hi. I'm here to help.": x => { const { ctx, t } = x, wave = t > .1 && t < x.d - .1 ? Math.sin((t - .1) * 13) : 0, up = ease(u01(t, 0, .25));   // СРЕДНИЙ Дженсен перед столом: машет рукой (smile), говорит
    const v = V(x, { cx: 760, cy: 560, k: 1.55 }, .2, .5), f = CEO.fsAt(935), A0 = [640, 935];
    stage(x, CEO.L, v, { cast: [{ C: C.JN, at: A0, fs: f, view: 'threeQuarter', facing: 1, keys: [[0, 'smile']], look: [.2, 0], R: { k: up, to: [A0[0] + (150 + 40 * wave) * f, A0[1] - 760 * f] } },
      tanSit({ keys: [[0, 'stone']], look: [-.7, .1], L: { k: 1, to: HL }, R: { k: 1, to: HR } })],
      items: [{ y: 900, draw: c => { const P = S(v, [960, 590]), w = 210 * v.k * .75; c.save(); c.translate(P[0], P[1]); c.rotate(-.04); c.scale(1, .5); c.translate(-w / 2, -w * .225); checkDraw()(c, w, w * .45); c.restore(); } }] }); },
  '7|TAN: …I hate this.': x => { const { ctx, t } = x;   // КРУПНО Тан: смотрит на чек, трёт висок (annoyed), «…I hate this.»
    const v = V(x, { cx: 970, cy: 440, k: 3 }, .1, .4), rub = t > .2 ? Math.sin((t - .2) * 12) * 4 : 0, up = ease(u01(t, .05, .3));
    stage(x, CEO.L, v, { cast: [tanSit({ keys: [[0, 'annoyed']], look: [.1, .6], L: { k: up, to: [915 + rub, 380] }, R: { k: 1, to: HR } })] }); },
};
export const OVER = {};
const ALL = /^(?!lower:)/;
export const SKIP_PROPS = Object.fromEntries(Object.keys(SHOTS).map(k => [k, ALL]));
// вспышки рисует постановка (фотограф, вспышки по краям)
export const FLASH = { '7|A week later, they meet at the White House.': false, '7|And they walk out with a deal nobody expected.': false };
