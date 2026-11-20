// film/shots/ch06.js — постановка гл. 6 «The Deal» (исполнитель B). Ключ плана — 'глава|начало текста' (film/keys.js).
// Рисовальщик плана: x => {...}, x = { ctx, s, t, d, T, cam, camAt, solo, API }. Время — только слова (W_/W0), s.snap, s.ev (EV), s.whip.
// Локации: L18 переговорная (meeting), L17 SpaceX (spacex), L16 зал (colossus_int), L04 Starbase (starbase), L03 кабинет ведущего (host);
//   L09/L10 — локации исполнителя A (ant.js, xai.js). 3D-план «Anthropic got all of Colossus 1» — scenes3d.js.
import { clamp, lerp, E } from 'engine';
import { W, H, camView, toS, lerpView, cover, glowSpot, sleeveIn, soft } from '../staging/common.js';
import * as CI from '../staging/colossus_int.js';
import * as HO from '../staging/host.js';
import * as SB from '../staging/starbase.js';
import * as SX from '../staging/spacex.js';
import * as MR from '../staging/meeting.js';
import * as XA from '../staging/xai.js';
import * as AN from '../staging/ant.js';
import * as PR from '../props.js';
import * as PB from '../props_B.js';
import * as PA from '../props_A.js';
import * as CB from '../chars_B.js';
import * as CA from '../chars_A.js';
import { musk, boardMember, dario, daniela, analyst1 } from '../chars_L2.js';
import { speaking } from '../words.js';
import { inOutExpo, gauss, env, W_, W0, EV, shake, whipU, WHIP_DUR } from './common.js';

const C = { M: musk(), D: dario(), N: daniela(), S1: CB.staffer(), S2: CB.staffer2(), AN1: analyst1(), LW: CA.lawyer(), A1: CB.accountant(), BM: boardMember(),
  ENG: CA.engineer(), ENG2: CA.engineer2() };
// ---------- L18 переговорная: все стоят между креслами и столом (front: 'chairs'), ступни скрыты столом ----------
const fM = MR.fsAt(905), Y = 905;
const at = x => [x, Y];
const mr = (C0, x, o) => ({ C: C0, at: at(x), front: 'chairs', view: 'threeQuarter', ...o });
const head = x => [x, Y - 712 * fM];
// договор на столе между S1 и S2: строки, закладки, подпись, стикер
const DOC = MR.CFG.doc;
const contract = (c, v, o = {}) => PB.flatDoc(c, v, o.at || DOC, 150, { title: 'CLOUD SERVICES', sub: 'AGREEMENT · MAY 3, 2026', tsize: 46, lines: 0,
  rows: [['PARTIES', 'SPACEX · ANTHROPIC'], ['CAPACITY', 'COLOSSUS 1'], ['TERM', 'SHORT'], ['NOTICE', '90 DAYS']], hl: o.hl, tabs: o.tabs, sig: o.sig, sigLine: true, sticker: o.sticker }, .55);
// лупа EVIL DETECTOR: линза перед глазом Маска — в ней увеличенный глаз
const eyeLens = (look = [-1, 0], k = 1) => (c, r) => { c.fillStyle = '#f4f0e6'; c.fillRect(-r, -r, 2 * r, 2 * r); c.beginPath(); c.ellipse(0, 0, r * .8, r * .55 * k, 0, 0, 7); c.fillStyle = '#ffffff'; c.fill(); c.lineWidth = r * .06; c.strokeStyle = '#141014'; c.stroke();
  c.beginPath(); c.arc(look[0] * r * .35, look[1] * r * .2, r * .26 * Math.min(1, k * 1.5), 0, 7); c.fillStyle = '#1c1418'; c.fill(); c.beginPath(); c.arc(look[0] * r * .35 - r * .08, look[1] * r * .2 - r * .08, r * .07, 0, 7); c.fillStyle = '#fff'; c.fill(); };
// ---------- L17 SpaceX ----------
const fS = SX.fsAt(830), A6 = [650, 830], M6 = [470, 830];   // бухгалтер и Маск у левого конца стола (#258, #259)
// ---------- L10 xAI (локация A): кубик Grok, Маск у стола, инженеры ----------
const grokTalk = T => (T != null && speaking('GROK', T) ? .5 + .5 * Math.abs(Math.sin(T * 16)) : 0);
const cube = (v, o = {}) => ({ y: 900, draw: c => { const [x, y, s] = XA.CFG.cube, P = toS(v, [x, y]); PA.grokCube(c, P[0], P[1], s * v.k, { ...o, talk: grokTalk(o.T) }); } });
const muskX = o => ({ C: C.M, at: XA.CFG.muskAt, fs: XA.CFG.muskFs, y: XA.CFG.muskY, sp: 'MUSK', view: 'threeQuarter', facing: -1, light: XA.CFG.lightR, shadow: false, ...o });
const typing = (t, P, ph = 0) => [P[0] + 12 * Math.sin(t * 17 + ph), P[1] - 4 * Math.abs(Math.sin(t * 23 + ph))];
const engX = (side, o = {}) => side === 'L' ? { C: C.ENG, at: XA.CFG.seatL, pin: 'seat', stance: 'sitR', view: 'threeQuarter', facing: 1, sp: 'ENGINEER', light: XA.CFG.lightL, keys: [[0, 'neutral']], look: [.5, -.2], ...o }
  : { C: C.ENG2, at: XA.CFG.seatR, pin: 'seat', stance: 'sitL', view: 'threeQuarter', facing: -1, sp: 'ENGINEER 2', light: XA.CFG.lightR, keys: [[0, 'neutral']], look: [-.5, -.2], ...o };
// экран редактора кода (значок без логотипа); grey — экран погас
const editorScreen = (k, t) => (q, w, h) => { q.fillStyle = '#16202c'; q.fillRect(0, 0, w, h); if (k <= 0) return; q.globalAlpha = Math.min(1, k * 2);
  q.fillStyle = '#2a3a52'; q.fillRect(0, 0, w * .2, h); q.fillStyle = '#7ab8ff'; q.font = `900 ${Math.round(h * .36)}px Bahnschrift, sans-serif`; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText('</>', w * .6, h * .45);
  q.fillStyle = 'rgba(160,200,240,.5)'; for (let i = 0; i < 5; i++) q.fillRect(w * .03, h * (.12 + i * .15), w * .13, h * .05); q.fillStyle = '#c8e0ff'; if ((t * 2) % 1 < .5) q.fillRect(w * .78, h * .62, w * .02, h * .12); q.globalAlpha = 1; };
// Colossus в окне офиса xAI: далёкий корпус с зелёными огнями (видно на «tenants»)
const colossusFar = (c, v, k) => { if (k <= 0) return; const P = toS(v, [1460, 395]), s = v.k; c.save(); c.globalAlpha = k; c.fillStyle = '#141c22'; c.fillRect(P[0] - 90 * s, P[1] - 34 * s, 180 * s, 40 * s);
  for (let i = 0; i < 14; i++) { c.fillStyle = 'rgba(110,255,150,.95)'; c.fillRect(P[0] - 82 * s + i * 12 * s, P[1] - 22 * s, 6 * s, 4 * s); c.fillRect(P[0] - 82 * s + i * 12 * s, P[1] - 10 * s, 6 * s, 4 * s); }
  for (const dx of [-70, -50]) { c.fillStyle = '#20282e'; c.fillRect(P[0] + dx * s, P[1] - 64 * s, 9 * s, 32 * s); } glowSpot(c, P[0], P[1] - 12 * s, 160 * s, '110,255,150', .35 * k); c.restore(); };

export const SHOTS = {
  '6|May 2026.': x => { const { ctx, t, T, cam, solo, s } = x, v = camView({ cx: 1000, cy: 640, k: 1.5 }, cam, .25, .4);   // ОБЩИЙ переговорная: сотрудники Anthropic ждут у стола, дверь на правой стене открыта; подпись MAY 2026 — ядро
    ctx.save(); shake(ctx, cam);
    MR.scene(ctx, v, t, T, { solo, under: c => MR.door(c, v, 1), cast: [mr(C.S2, MR.CFG.S1[0], { facing: 1, keys: [[0, 'neutral']], look: [.8, -.1] }), mr(C.S1, MR.CFG.S2[0], { facing: 1, keys: [[0, 'smile']], look: [.9, 0] }),
      mr(C.AN1, MR.CFG.S3[0], { facing: 1, keys: [[0, 'neutral']], look: [.9, -.1] })] });
    ctx.restore(); },
  "6|Musk goes to meet Anthropic's team himself.": x => { const { ctx, t, T, cam, solo, s, d } = x, th = W_(x, 'himself', s.snap ?? EV(x, 1, 1.9));   // СРЕДНИЙ шеренга сотрудников у стола: Маск идёт вдоль неё; на «himself» поднимает большую лупу EVIL DETECTOR
    const mx = lerp(1460, 1010, E.inOutCubic(clamp(t / (th - .1)))), v = camView({ cx: lerp(1180, 1000, E.inOutCubic(clamp(t / (th - .1)))), cy: 650, k: 1.95 }, cam, .25, .4), up = E.outBack(clamp((t - th + .1) / .3));
    ctx.save(); shake(ctx, cam);
    MR.scene(ctx, v, t, T, { solo, cast: [mr(C.S2, MR.CFG.S1[0], { facing: 1, keys: [[0, 'neutral']], look: [.7, 0] }), mr(C.S1, MR.CFG.S2[0], { facing: 1, keys: [[0, 'smile']], look: [.8, 0] }),
      mr(C.AN1, 1220, { facing: -1, keys: [[0, 'neutral'], [th, 'worried']], look: [-.4, 0] }),
      { C: C.M, at: [mx, 918], front: 'chairs', view: 'threeQuarter', facing: -1, sp: 'MUSK', keys: [[0, 'smug']], look: [-.8, 0], pose: { bob: -6 * Math.abs(Math.sin(t * 7)) * (t < th ? 1 : 0) },
        R: { k: up, to: [mx - 40, 918 - 640 * fM] }, heldR: up > .05 ? (c, P, sc) => PB.detector(c, P[0], P[1], .62 * sc, -.15, 0) : null }] });
    ctx.restore(); },
  '6|MUSK: You. Evil?': x => { const { ctx, t, T, cam, solo, s, d } = x, tw = s.whip?.t ?? d * .6, te = W_(x, 'Evil', EV(x, 0, 1.3)), ts = W_(x, 'sir', d * .8), wu = whipU(t, tw);   // КРУПНО Маск с лупой у глаза: на «Evil» в линзе — увеличенный глаз -> вип-пан на STAFFER: на «sir» вытягивается в струнку
    const MX = 1010, h0 = head(MX), big = E.outBack(clamp((t - te) / .3)), st = E.outBack(clamp((t - ts) / .2));
    const va = camView({ cx: MX - 60, cy: h0[1] + 40, k: 3.2 }, { ...cam, dx: 0 }, .15, .3), vb = camView({ cx: MR.CFG.S2[0] + 30, cy: h0[1] + 40, k: 3.0 }, { ...cam, dx: 0 }, .15, .3), v = lerpView(va, vb, clamp(wu));
    ctx.save(); shake(ctx, cam);
    MR.scene(ctx, v, t, T, { solo, blur: 3, cast: [
      mr(C.S1, MR.CFG.S2[0], { facing: 1, sp: 'STAFFER', keys: [[0, 'nervous'], [ts, 'stone']], look: [.6, 0], pose: { dy: -14 * st, sq: -.04 * st }, L: { k: st, to: [MR.CFG.S2[0] - 70 * fM, Y - 330 * fM] }, R: { k: st, to: [MR.CFG.S2[0] + 70 * fM, Y - 330 * fM] } }),
      { C: C.M, at: [MX, 918], front: 'chairs', view: 'threeQuarter', facing: -1, sp: 'MUSK', keys: [[0, 'smug']], look: [-.9, 0], R: { k: 1, to: [MX - 70, 918 - 712 * fM + 175 * fM] },
        heldR: (c, P, sc) => PB.detector(c, P[0], P[1], .58 * sc, -.12, Math.sin(t * 9) * .3, eyeLens([-1, 0], .5 + .5 * big)) }] });
    ctx.restore(); },
  '6|MUSK: You?': x => { const { ctx, t, T, cam, solo, s, d } = x, tw = s.whip?.t ?? d * .35, tn = W_(x, 'no', d * .7), wu = whipU(t, tw);   // ВСТАВКА лупа в руке Маска: на «You» стрелка на ручке дрожит -> вип-пан на STAFFER 2: на «no» сотрудница моргает
    const nd = Math.sin(t * 40) * .5 * Math.exp(-t * 1.5), blink = Math.abs(t - tn - .05) < .07;
    const vb = camView({ cx: MR.CFG.S1[0] + 20, cy: head(590)[1] + 40, k: 3.0 }, { ...cam, dx: 0 }, .15, .3);
    ctx.save(); shake(ctx, cam);
    if (wu < 1) { ctx.save(); ctx.translate(-W * clamp(wu), 0); if (!solo) { MR.scene(ctx, { cx: 800, cy: 600, k: 2.4 }, t, T, { blur: 6 });
      const P = [W * .5, H * .93]; sleeveIn(ctx, P, [W * .85, H + 220], 4.2, ['#4a4a52', '#26262e', '#0c0c10'], '#f6f4f0', (c, Q, k) => PB.detector(c, Q[0], Q[1], k * .42, -.05, nd)); } ctx.restore(); }
    if (wu > 0) { ctx.save(); ctx.translate(W * (1 - clamp(wu)), 0);
      MR.scene(ctx, vb, t, T, { solo, blur: 3, cast: [mr(C.S2, MR.CFG.S1[0], { facing: 1, sp: 'STAFFER 2', keys: [[0, 'smile']], look: [.6, 0], eyes: blink ? 'closed' : undefined })] }); ctx.restore(); }
    ctx.restore(); },
  '6|MUSK: Good enough.': x => { const { ctx, t, T, cam, solo, s } = x, te = W_(x, 'enough', s.snap ?? EV(x, 0, .1)), v = camView({ cx: 900, cy: 650, k: 1.8 }, cam, .25, .4);   // ОБЩИЙ шеренга: на «enough» Маск опускает лупу, стрелка встаёт на OK
    const dn = E.inOutCubic(clamp((t - te - .1) / .45)), MX = 1010, ok = clamp((t - te) / .25);
    ctx.save(); shake(ctx, cam);
    MR.scene(ctx, v, t, T, { solo, cast: [mr(C.S2, MR.CFG.S1[0], { facing: 1, keys: [[0, 'neutral'], [te + .2, 'smile']], look: [.7, 0] }), mr(C.S1, MR.CFG.S2[0], { facing: 1, keys: [[0, 'stone'], [te + .2, 'smile']], look: [.8, 0] }),
      mr(C.AN1, 1220, { facing: -1, keys: [[0, 'worried'], [te + .2, 'smile']], look: [-.6, 0] }),
      { C: C.M, at: [MX, 918], front: 'chairs', view: 'threeQuarter', facing: -1, sp: 'MUSK', keys: [[0, 'smug']], look: [-.6, .3], R: { k: 1, to: [lerp(MX - 70, MX + 60, dn), lerp(918 - 540 * fM, 918 - 300 * fM, dn)] },
        heldR: (c, P, sc) => PB.detector(c, P[0], P[1], .58 * sc, lerp(-.12, .5, dn), lerp(Math.sin(t * 9) * .3, 1, ok)) }] });
    ctx.restore(); },
  '6|LAWYER: Sign here.': x => { const { ctx, t, T, cam, solo, s } = x, th = W_(x, 'here', EV(x, 0, .3)), v = camView({ cx: 700, cy: 680, k: 2.2 }, cam, .2, .4);   // СРЕДНИЙ юрист раскладывает договор на столе на «here»; рядом Дарио с ручкой наготове
    const lay = E.inOutCubic(clamp((t - th + .25) / .3)), docAt = [lerp(640, DOC[0], lay), lerp(800, DOC[1], lay)], [lx] = MR.CFG.S1, [dx] = MR.CFG.S2;
    ctx.save(); shake(ctx, cam);
    MR.scene(ctx, v, t, T, { solo, top: c => { if (lay >= 1) contract(c, v); }, cast: [
      mr(C.LW, lx, { facing: 1, sp: 'LAWYER', keys: [[0, 'stone']], look: [.4, .7], reach: 'LR', L: { k: 1, to: [docAt[0] - 60, docAt[1] - 10] }, R: { k: 1, to: [docAt[0] + 50, docAt[1] - 10] },
        heldR: lay < 1 ? (c, P, sc) => { const Q = toS(v, docAt); PB.paper(c, Q[0], Q[1] - 60 * v.k * (1 - lay), 150 * v.k, -.04, { title: 'CLOUD SERVICES', tsize: 46, lines: 6 }); } : null }),
      mr(C.D, dx, { facing: -1, sp: 'DARIO', keys: [[0, 'neutral']], look: [-.4, .6], R: { k: 1, to: [dx - 60, Y - 380 * fM] }, heldR: (c, P, sc) => pen(c, P, sc, -2.3) })] });
    ctx.restore(); },
  '6|LAWYER: And here. And here.': x => { const { ctx, t, T, cam, solo, s, d } = x, tw = s.whip?.t ?? .75, wu = whipU(t, tw), hs = [W_(x, 'here', .1), .89, 1.87].map((q, i) => i ? q : q), tm = W_(x, /^here$/i, 0);   // ВСТАВКА договор: на каждое «here» вырастает закладка SIGN HERE -> вип-пан: юрист и Маск у стола; на «here» Маска — размашистая подпись
    const HS = (x.s.ev || []).length ? hs : hs, ws = wordsOf(x, 'here'), tabs = [0, 1, 2].map(i => E.outBack(clamp((t - (ws[i] ?? hs[i])) / .25))), tSig = ws[3] ?? d * .88, sig = clamp((t - tSig) / .4);
    const va = camView({ cx: DOC[0], cy: DOC[1] + 18, k: 6.5 }, { ...cam, dx: 0 }, .1, .3), vb = camView({ cx: 820, cy: 690, k: 2.0 }, { ...cam, dx: 0 }, .15, .3), v = lerpView(va, vb, clamp(wu));
    const MX = 830, pt = [lerp(DOC[0] - 40, DOC[0] + 50, sig) , DOC[1] + 26 + Math.sin(sig * 19) * 6];
    ctx.save(); shake(ctx, cam);
    MR.scene(ctx, v, t, T, { solo, top: c => contract(c, v, { tabs, sig }), cast: [
      mr(C.LW, MR.CFG.S1[0], { facing: 1, sp: 'LAWYER', keys: [[0, 'stone']], look: [.5, .6], reach: 'R', R: { k: 1, to: [DOC[0] + 60, DOC[1] - 30 + 30 * Math.sin(t * 6)] } }),
      mr(C.M, MX, { facing: -1, sp: 'MUSK', keys: [[0, 'smug']], look: [-.3, .8], reach: 'R', R: { k: 1, to: t > tSig - .3 ? pt : [MX - 60, Y - 380 * fM] }, heldR: (c, P, sc) => pen(c, P, sc, -2.2) })] });
    ctx.restore(); },
  '6|The machine built for Grok would now run Claude.': x => { const { ctx, t, T, cam, solo, s } = x, tc = W_(x, 'Claude', s.snap ?? EV(x, 0, 2.2));   // ВСТАВКА распечатка «evil» под лампой: на «Claude» на слово evil с толчком падает красный штамп PAID
    if (solo) return; const v = camView({ cx: 868, cy: 548, k: 7.2 }, cam, .06, .5);
    ctx.save(); shake(ctx, cam); HO.office(ctx, v, t, T, { sheet: { circle: 1, paid: clamp((t - tc) / .25) }, host: false });
    if (t > tc) glowSpot(ctx, W / 2, H / 2, 300, '255,90,70', .3 * Math.exp(-(t - tc) * 5));
    ctx.restore(); },
  '6|For Anthropic, it was the fastest way to get more': x => { const { ctx, t, T, cam, solo, s, d } = x, tc = W_(x, 'chips', EV(x, 0, 2.58)), tsg = W_(x, 'single', EV(x, 1, 3.82));   // СРЕДНИЙ Дарио у окна: на «chips» по набережной за окном едет грузовик с ящиками; на «single» на экране-чертеже нового дата-центра — красный крест; Дарио поворачивается к экрану
    const pan = E.inOutCubic(clamp((t - tsg + .9) / .7)), v = camView(lerpView({ cx: 960, cy: 600, k: 2.0 }, { cx: 1460, cy: 470, k: 1.75 }, pan), cam, .2, .4), DA = [1120, 905], f = AN.fsAt(905);
    const cross = clamp((t - tsg) / .35), tr = clamp((t - tc + .2) / 1.6);
    ctx.save(); shake(ctx, cam);
    AN.office(ctx, v, t, T, { solo, back: c => { if (tr > 0 && tr < 1) { const P = toS(v, [lerp(620, 1300, tr), 548]); PB.truck(c, P[0], P[1], 70 * v.k); }
      AN.tv(c, v, (q, w, h) => { q.fillStyle = '#1e4a8a'; q.fillRect(0, 0, w, h); q.strokeStyle = 'rgba(220,235,255,.8)'; q.lineWidth = 3; q.strokeRect(w * .15, h * .25, w * .7, h * .55); for (let i = 1; i < 6; i++) { q.beginPath(); q.moveTo(w * (.15 + i * .7 / 6), h * .25); q.lineTo(w * (.15 + i * .7 / 6), h * .8); q.stroke(); }
        q.fillStyle = '#e8f0ff'; q.font = "800 26px 'Courier New', monospace"; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText('NEW DATA CENTER', w / 2, h * .13, w * .9);
        if (cross > 0) { q.strokeStyle = '#e0302a'; q.lineWidth = 16; q.lineCap = 'round'; q.beginPath(); q.moveTo(w * .2, h * .3); q.lineTo(w * (.2 + .6 * clamp(cross * 2)), h * (.3 + .45 * clamp(cross * 2))); if (cross > .5) { q.moveTo(w * .8, h * .3); q.lineTo(w * (.8 - .6 * clamp(cross * 2 - 1)), h * (.3 + .45 * clamp(cross * 2 - 1))); } q.stroke(); } }); },
      cast: [{ C: C.D, at: DA, fs: f, view: 'threeQuarter', facing: pan > .5 ? 1 : -1, keys: [[0, 'neutral'], [tc, 'smile'], [tsg, 'smirk']], look: pan > .5 ? [.8, -.3] : [-.6, -.3] }] });
    ctx.restore(); },
  '6|ACCOUNTANT: They pay monthly?': x => { const { ctx, t, T, cam, solo, s, d } = x, tw = s.whip?.t ?? d * .65, tm = W_(x, 'monthly', EV(x, 0, .42)), tt = W_(x, 'time', d * .8), wu = whipU(t, tw);   // СРЕДНИЙ бухгалтер: на «monthly» поднимает календарь -> вип-пан на MUSK рядом: на «time» щёлкает пальцами
    const A = A6, M = M6, up = E.outBack(clamp((t - tm + .1) / .3)), snap = E.outBack(clamp((t - tt + .15) / .2));
    const va = camView({ cx: A[0] + 20, cy: 560, k: 2.4 }, { ...cam, dx: 0 }, .15, .3), vb = camView({ cx: M[0] + 30, cy: 560, k: 2.4 }, { ...cam, dx: 0 }, .15, .3), v = lerpView(va, vb, clamp(wu));
    ctx.save(); shake(ctx, cam);
    SX.scene(ctx, v, t, T, { solo, blur: 3, cast: [
      { C: C.A1, at: A, sp: 'ACCOUNTANT', view: 'threeQuarter', facing: -1, light: SX.LIGHT_L, keys: [[0, 'question']], look: [-.6, -.1], R: { k: up, to: [A[0] - 40, 830 - 470 * fS] }, heldR: up > .1 ? (c, P, sc) => PB.calendar(c, P[0], P[1] + 10 * sc, 110 * sc, .05, 'MONTHLY', clamp((t - tm) / .4)) : null },
      { C: C.M, at: M, sp: 'MUSK', view: 'threeQuarter', facing: 1, light: SX.LIGHT_L, keys: [[0, 'smug']], look: [.7, 0], R: { k: snap, to: [M[0] + 90, 830 - 600 * fS] },
        heldR: t > tt ? (c, P, sc) => snapLines(c, P, sc, t - tt) : null }] });
    ctx.restore(); },
  '6|ACCOUNTANT: And we pay for the electricity?': x => { const { ctx, t, T, cam, solo, s, d } = x, tw = s.whip?.t ?? d * .7, te = W_(x, 'electricity', EV(x, 0, .88)), tdt = W_(x, 'Details', d * .75), wu = whipU(t, tw);   // ВСТАВКА стол: на «electricity» бухгалтер кладёт счёт ELECTRICITY — MEMPHIS -> вип-пан на MUSK: на «Details» смахивает счёт со стола
    const A = A6, M = M6, B0 = [572, 806], put = E.inOutCubic(clamp((t - te + .35) / .35)), sw = clamp((t - tdt) / .35);
    const bill = sw > 0 ? [lerp(B0[0], 120, E.inCubic(sw)), B0[1] - 200 * Math.sin(Math.PI * sw * .8)] : [lerp(A[0] - 20, B0[0], put), lerp(760, B0[1], put)];
    const va = camView({ cx: 575, cy: 760, k: 3.0 }, { ...cam, dx: 0 }, .1, .3), vb = camView({ cx: 500, cy: 590, k: 2.1 }, { ...cam, dx: 0 }, .15, .3), v = lerpView(va, vb, clamp(wu));
    const billDraw = c => { const P = toS(v, bill); c.save(); c.translate(P[0], P[1]); c.rotate(sw * -4); c.scale(1, put >= 1 && sw <= 0 ? .55 : 1); PB.paper(c, 0, 0, 120 * v.k, -.05, { title: 'ELECTRICITY', sub: 'MEMPHIS · $$$', tsize: 60, lines: 4 }); c.restore(); };
    ctx.save(); shake(ctx, cam);
    SX.scene(ctx, v, t, T, { solo, blur: 3, top: c => billDraw(c), cast: [
      { C: C.A1, at: A, sp: 'ACCOUNTANT', view: 'threeQuarter', facing: -1, light: SX.LIGHT_L, keys: [[0, 'question']], look: [-.5, .7], reach: 'L', L: { k: put < 1 ? 1 : 1 - E.inOutCubic(clamp((t - te - .1) / .3)), to: [bill[0] + 50, bill[1]] } },
      { C: C.M, at: M, sp: 'MUSK', view: 'threeQuarter', facing: 1, light: SX.LIGHT_L, keys: [[0, 'smug']], look: [.5, .5], reach: 'R', R: { k: E.outCubic(clamp((t - tdt + .3) / .25)), to: [lerp(B0[0] + 60, 390, E.inCubic(sw)), 795] } }] });
    ctx.restore(); },
  '6|DARIO: Why short?': x => { const { ctx, t, T, cam, solo, s, d } = x, tw = s.whip?.t ?? d * .45, ts = W_(x, 'short', EV(x, 0, .18)), tb = W_(x, 'back', d * .75), wu = whipU(t, tw);   // СРЕДНИЙ Дарио над договором: на «short» палец на строке TERM -> вип-пан на MUSK: на «back» постукивает пальцем по столу
    const [dx] = MR.CFG.S1, MX = MR.CFG.S2[0], tap = t > tb ? 8 * Math.abs(Math.sin((t - tb) * 18)) : 0, fin = E.inOutCubic(clamp((t - ts + .25) / .3));
    const va = camView({ cx: 640, cy: 690, k: 2.4 }, { ...cam, dx: 0 }, .15, .3), vb = camView({ cx: 800, cy: 680, k: 2.4 }, { ...cam, dx: 0 }, .15, .3), v = lerpView(va, vb, clamp(wu));
    ctx.save(); shake(ctx, cam);
    MR.scene(ctx, v, t, T, { solo, top: c => contract(c, v, { hl: [2, clamp((t - ts) / .3)] }), cast: [
      mr(C.D, dx, { facing: 1, sp: 'DARIO', keys: [[0, 'worried']], look: [.4, .8], reach: 'R', R: { k: fin, to: [DOC[0] - 20, DOC[1] + 8] } }),
      mr(C.M, MX, { facing: -1, sp: 'MUSK', keys: [[0, 'smug']], look: [-.6, .1], reach: 'R', R: { k: E.outCubic(clamp((t - tb + .3) / .25)), to: [MX - 30, 870 - tap] } })] });
    ctx.restore(); },
  '6|DARIO: And if you do?': x => { const { ctx, t, T, cam, solo, s, d } = x, tw = s.whip?.t ?? d * .55, tn = W_(x, 'Ninety', d * .6), wu = whipU(t, tw);   // ОБЩИЙ Дарио и Маск над договором -> вип-пан: на «Ninety» Маск шлёпает на договор жёлтый стикер 90 DAYS
    const [dx] = MR.CFG.S1, MX = MR.CFG.S2[0], sl = E.inOutCubic(clamp((t - tn + .2) / .2)), st = clamp((t - tn) / .2);
    const va = camView({ cx: 640, cy: 650, k: 1.9 }, { ...cam, dx: 0 }, .15, .3), vb = camView({ cx: 760, cy: 700, k: 2.2 }, { ...cam, dx: 0 }, .15, .3), v = lerpView(va, vb, clamp(wu));
    ctx.save(); shake(ctx, cam);
    MR.scene(ctx, v, t, T, { solo, top: c => contract(c, v, { sticker: st > 0 ? ['90 DAYS', st] : null }), cast: [
      mr(C.D, dx, { facing: 1, sp: 'DARIO', keys: [[0, 'question'], [tn, 'worried']], look: [.6, .3] }),
      mr(C.M, MX, { facing: -1, sp: 'MUSK', keys: [[0, 'smug']], look: [-.4, .7], reach: 'R', R: { k: t < tn + .4 ? 1 : 1 - E.inOutCubic(clamp((t - tn - .4) / .3)), to: [lerp(MX - 40, DOC[0] + 20, sl), lerp(Y - 400 * fM, DOC[1] + 10, sl)] },
        heldR: st <= 0 ? (c, P, sc) => { c.save(); c.translate(P[0], P[1] + 6 * sc); c.rotate(.2); c.fillStyle = '#ffd23a'; c.fillRect(-30 * sc, -20 * sc, 60 * sc, 40 * sc); c.restore(); } : null })] });
    ctx.restore(); },
  '6|Musk kept a door open.': x => { const { ctx, t, T, cam, solo, s } = x, v = camView(CI.views.far, cam, .2, .5), to = W_(x, 'open', s.snap ?? EV(x, 0, 1.12));   // ОБЩИЙ зал Colossus: ворота в торце прохода; на «open» приоткрываются — полоса света по полу
    if (solo) return; ctx.save(); shake(ctx, cam); CI.scene(ctx, v, t, T, { under: c => CI.gate(c, v, .02 + .98 * E.outCubic(clamp((t - to) / .5)) * .9) }); ctx.restore(); },
  '6|Then in July, the man who had called their AI evil': x => { const { ctx, t, T, cam, solo, s } = x, v = camView({ cx: 600, cy: 615, k: 2.0 }, cam, .2, .4), tw = W_(x, 'wrote', s.snap ?? EV(x, 1, 3.06));   // СРЕДНИЙ Маск у окна печатает пост; на «wrote» жмёт «отправить» — экран вспыхивает (подпись JULY 2026 — ядро)
    const typing = t < tw, jit = typing ? Math.sin(t * 31) * 3 : 0, sent = clamp((t - tw) / .2);
    ctx.save(); shake(ctx, cam);
    const r = SB.office(ctx, v, t, T, { solo, musk: { at: SB.CFG.muskNear, fs: SB.CFG.muskNearFs, view: 'threeQuarter', facing: 1, keys: [[0, 'smug'], [tw, 'smirk']], look: [.45, .85], R: { k: 1, to: [600, 725 + jit - 10 * gauss(t, tw, .08)] },
      heldR: (c, P, sc) => PR.phone(c, P[0], P[1] - 40 * sc, 70 * sc, -.15, sent > 0 ? postedScreen(sent) : typeScreen(typing ? (t - 1) * 9 : 30)) } });
    if (!solo && r.M && sent > 0) glowSpot(ctx, r.M.hr[0], r.M.hr[1] - 40 * r.M.s, 160 * r.M.s, '120,180,255', .4 * Math.exp(-(t - tw) * 3));
    ctx.restore(); },
  '6|AIDE: Sir, you were wrong?': x => { const { ctx, t, T, cam, solo, s, d } = x, tw = s.whip?.t ?? d * .78, tr = W_(x, 'wrong', EV(x, 0, 1.38)), tc = W_(x, 'Clearly', d * .8), wu = whipU(t, tw);   // СРЕДНИЙ помощница: на «wrong» роняет планшет -> вип-пан на MUSK: на «Clearly» кивает, не отрываясь от телефона
    const AT = SB.CFG.aideNear, FS = SB.CFG.aideNearFs, MA = SB.CFG.muskNear, MF = SB.CFG.muskNearFs, drop = clamp((t - tr) / .35), nod = gauss(t, tc + .15, .1);
    const va = camView({ cx: AT[0] + 60, cy: 690, k: 2.4 }, { ...cam, dx: 0 }, .2, .3), vb = camView({ cx: MA[0] - 20, cy: 640, k: 2.2 }, { ...cam, dx: 0 }, .2, .3), v = lerpView(va, vb, clamp(wu));
    const tab = [lerp(AT[0] + 10, AT[0] + 60, drop), lerp(AT[1] - 350 * FS, AT[1] - 10, E.inCubic(drop))];
    ctx.save(); shake(ctx, cam);
    SB.office(ctx, v, t, T, { solo, aide: { at: AT, fs: FS, view: 'threeQuarter', facing: 1, keys: [[0, 'neutral'], [tr, 'shock']], look: [.6, -.1], L: { k: drop < .05 ? 1 : 1 - drop, to: [AT[0] - 70 * FS, AT[1] - 350 * FS] }, R: { k: drop < .05 ? 1 : 1 - drop, to: [AT[0] + 80 * FS, AT[1] - 350 * FS] },
        heldL: drop < .05 ? (c, P, sc) => PR.tablet(c, P[0] + 75 * sc, P[1] - 40 * sc, 150 * sc, .02, PR.postScreen({ evilK: 1 })) : null },
      musk: { at: MA, fs: MF, view: 'threeQuarter', facing: -1, keys: [[0, 'smug']], look: [-.2, .9], tilt: .12 * nod, R: { k: 1, to: [MA[0] - 30, MA[1] - 262] },
        heldR: (c, P, sc) => PR.phone(c, P[0], P[1] - 40 * sc, 70 * sc, .05, typeScreen(30)) } });
    if (!solo && drop > .05) { const P = toS(v, tab); PR.tablet(ctx, P[0], P[1], 150 * FS * v.k, drop * 1.4, PR.postScreen({ evilK: 1 })); }
    ctx.restore(); },
  '6|AIDE: Should I post it?': x => { const { ctx, t, T, cam, solo, s, d } = x, tw = s.whip?.t ?? d * .55, td = W_(x, 'did', d * .75), wu = whipU(t, tw);   // ОБЩИЙ помощница рядом с Маском -> вип-пан на MUSK: на «did» кадр наезжает на телефон Маска — пост с сердечками
    const AT = SB.CFG.aideNear, FS = SB.CFG.aideNearFs, MA = SB.CFG.muskNear, MF = SB.CFG.muskNearFs, HP = [MA[0] + 42, MA[1] - 180], PH = [HP[0] + 2, HP[1] - 40 * MF], push = E.inOutCubic(clamp((t - td - .05) / .35)), hk = clamp((t - td) / .6);
    const va = camView({ cx: AT[0] + 40, cy: 700, k: 2.2 }, { ...cam, dx: 0 }, .2, .3), vb = camView(lerpView({ cx: MA[0] - 40, cy: 660, k: 1.6 }, { cx: PH[0], cy: PH[1] + 22, k: 6.4 }, push), { ...cam, dx: 0 }, .2, .3), v = lerpView(va, vb, clamp(wu));
    ctx.save(); shake(ctx, cam);
    SB.office(ctx, v, t, T, { solo, aide: { at: AT, fs: FS, view: 'threeQuarter', facing: 1, keys: [[0, 'neutral']], look: [.8, -.1], L: { k: 1, to: [AT[0] - 30 * FS, AT[1] - 300 * FS] }, R: { k: 1, to: [AT[0] + 60 * FS, AT[1] - 300 * FS] } },
      musk: { at: MA, fs: MF, view: 'threeQuarter', facing: -1, keys: [[0, 'neutral'], [td, 'smug']], look: [.4, .55], R: { k: 1, to: HP },
        heldR: (c, P, sc) => PR.phone(c, P[0] + 2 * sc, P[1] - 40 * sc, 70 * sc, .05, postedScreen(1, hk)) } });
    ctx.restore(); },
  "6|And here's the strangest twist.": x => { const { ctx, t, T, cam, solo, s } = x, v = camView({ cx: 1000, cy: 740, k: 1.9 }, cam, .2, .5), tt = W_(x, 'twist', s.snap ?? EV(x, 0, .96));   // СРЕДНИЙ пустой стол в офисе xAI ночью (никого): на «twist» на столе сам раскрывается ноутбук
    if (solo) return; const op = E.outBack(clamp((t - tt) / .4));
    ctx.save(); shake(ctx, cam); XA.office(ctx, v, t, T, { items: [{ y: 905, draw: c => { const P = toS(v, [1030, 868]); PB.laptop(c, P[0], P[1], 190 * v.k, op, editorScreen(0, t)); } }] }); ctx.restore(); },
  "6|Remember the coding tool Musk's engineers had used": x => { const { ctx, t, T, cam, solo, s } = x, v = camView({ cx: 1030, cy: 790, k: 3.6 }, cam, .15, .6), tc = W_(x, 'coding', EV(x, 0, .54));   // ВСТАВКА ноутбук: на «coding» на экране значок редактора кода (без логотипа), курсор мигает
    if (solo) return; ctx.save(); shake(ctx, cam); XA.office(ctx, v, t, T, { blur: 3, items: [{ y: 905, draw: c => { const P = toS(v, [1030, 868]); PB.laptop(c, P[0], P[1], 190 * v.k, 1, editorScreen(clamp((t - tc) / .3), t)); } }] }); ctx.restore(); },
  '6|It was called Cursor.': x => { const { ctx, t, T, cam, solo, s } = x, tc = W_(x, 'Cursor', s.snap ?? EV(x, 0, .5));   // СВЕРХКРУПНО крышка ноутбука (тыльная сторона): на «Cursor» на крышке печатается CURSOR
    if (solo) return; const z = 1 + (cam.z - 1) * .6, n = Math.ceil(6 * clamp((t - tc) / .3));
    ctx.save(); shake(ctx, cam); XA.office(ctx, { cx: 1030, cy: 790, k: 3.4 }, t, T, { blur: 6 }); ctx.translate(W / 2, H / 2); ctx.scale(z, z); ctx.translate(-W / 2, -H / 2);
    ctx.fillStyle = 'rgba(0,0,0,.4)'; ctx.fillRect(0, 0, W, H); ctx.beginPath(); ctx.roundRect(W / 2 - 700, H / 2 - 400, 1400, 860, 40); const g = ctx.createLinearGradient(0, H / 2 - 400, 0, H / 2 + 460); g.addColorStop(0, '#4a4e58'); g.addColorStop(1, '#22252c'); ctx.fillStyle = g; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = '#141014'; ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,.08)'; ctx.fillRect(W / 2 - 660, H / 2 - 370, 1320, 30);
    if (n > 0) { ctx.fillStyle = '#e8ecf2'; ctx.font = "900 190px Bahnschrift, 'Arial Black', sans-serif"; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.letterSpacing = '30px'; ctx.fillText('CURSOR'.slice(0, n), W / 2, H / 2 + 20); ctx.letterSpacing = '0px'; }
    ctx.restore(); },
  '6|ENGINEER: So we own the door now.': x => { const { ctx, t, T, cam, solo, s, d } = x, tw = s.whip?.t ?? d * .45, td = W_(x, 'door', EV(x, 0, .76)), tl = W_(x, 'locks', d * .75), wu = whipU(t, tw);   // СРЕДНИЙ инженер гордо стучит по клавиатуре на «door» -> вип-пан на ENGINEER 2: на «locks» на её мониторе снова ACCESS REVOKED
    const tap = t > td && t < td + .5 ? 10 * Math.abs(Math.sin((t - td) * 20)) : 0, rv = clamp((t - tl) / .25);
    const v = lerpView(camView(XA.views.engL, { ...cam, dx: 0 }, .2, .3), camView(XA.views.engR, { ...cam, dx: 0 }, .2, .3), clamp(wu));
    ctx.save(); shake(ctx, cam);
    XA.office(ctx, v, t, T, { solo, back: c => { XA.screen(c, v, 'L', editorScreen(1, t)); XA.screen(c, v, 'R', rv > 0 ? PA.greyScreen({ stamp: rv }) : editorScreen(1, t)); },
      cast: [engX('L', { keys: [[0, 'smile'], [td, 'smug']], look: [.6, -.3], R: { k: 1, to: t > td - .2 ? [XA.CFG.keyL[0], XA.CFG.keyL[1] - tap] : typing(t, XA.CFG.keyL) } }),
        engX('R', { keys: [[0, 'neutral'], [tl, 'annoyed']], look: t < tl ? [-.5, -.2] : [-.3, -.6], L: { k: 1, to: typing(t, XA.CFG.keyR, 1) } })] });
    ctx.restore(); },
  '6|The deal kept growing.': x => { const { ctx, t, T, cam, solo, s } = x, v = camView(CI.views.far, cam, .2, .5), tg = W_(x, 'growing', s.snap ?? EV(x, 0, .64));   // ОБЩИЙ проход: на «growing» вдали загораются новые ряды стоек
    if (solo) return; ctx.save(); shake(ctx, cam); CI.scene(ctx, v, t, T, {}); CI.farRows(ctx, v, t, clamp((t - tg) / .8)); ctx.restore(); },
  '6|SpaceX credited new cloud deals.': x => { const { ctx, t, T, cam, solo, s } = x, v = camView({ cx: 1340, cy: 520, k: 1.45 }, cam, .25, .45), tc = W_(x, 'cloud', s.snap ?? EV(x, 0, 1.32));   // ОБЩИЙ переговорная SpaceX: Маск и член совета у стола смотрят на экран; на «cloud» на экране слайд CLOUD DEALS
    const k = clamp((t - tc) / .3);
    ctx.save(); shake(ctx, cam);
    SX.scene(ctx, v, t, T, { solo, under: c => SX.screenSlide(c, v, (q, w, h) => { q.fillStyle = '#0e2a4a'; q.fillRect(0, 0, w, h); q.fillStyle = '#e8f0ff'; q.font = "900 70px Bahnschrift, sans-serif"; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText('CLOUD DEALS', w / 2, h * .3, w * .9);
      for (let i = 0; i < 4; i++) { q.fillStyle = '#4ad07a'; q.fillRect(w * (.18 + i * .17), h * (.85 - .12 * (i + 1)), w * .1, h * .12 * (i + 1)); } }, k), cast: [
      { C: C.BM, at: SX.CFG.R1, view: 'threeQuarter', facing: 1, light: SX.LIGHT_R, keys: [[0, 'neutral'], [tc, 'smile']], look: [.8, -.5] },
      { C: C.M, at: SX.CFG.R2, view: 'threeQuarter', facing: 1, light: SX.LIGHT_R, keys: [[0, 'smug']], look: [.6, -.4] }] });
    ctx.restore(); },
  '6|GROK: Did I do that?': x => { const { ctx, t, T, cam, solo, s, d } = x, tw = s.whip?.t ?? d * .58, tt = W_(x, 'that', EV(x, 0, .54)), wu = whipU(t, tw);   // КРУПНО кубик Grok: на «that» с надеждой приподнимает очки (взгляд вверх) -> вип-пан на MUSK: на «No» даже не поворачивается — смотрит в телефон
    const hope = E.outBack(clamp((t - tt) / .25)), M = XA.CFG.muskAt, f = XA.CFG.muskFs;
    const va = camView({ cx: 1030, cy: 818, k: 5.2 }, { ...cam, dx: 0 }, .1, .3), vb = camView({ cx: 1150, cy: 545, k: 1.6 }, { ...cam, dx: 0 }, .15, .2), v = lerpView(va, vb, clamp(wu));
    ctx.save(); shake(ctx, cam);
    XA.office(ctx, v, t, T, { solo, blur: 3, items: [cube(v, { t, T, expr: t > tt ? 'grin' : 'smug', look: [.2, -hope] })],
      cast: [wu > .25 && muskX({ facing: 1, keys: [[0, 'neutral']], look: [.4, .8], R: { k: 1, to: [M[0] + 60, M[1] - 470 * f] }, heldR: (c, P, sc) => PR.phone(c, P[0], P[1] - 40 * sc, 70 * sc, .1, typeScreen(30)) })] });
    ctx.restore(); },
  '6|GROK: Who did?': x => { const { ctx, t, T, cam, solo, s, d } = x, tw = s.whip?.t ?? d * .5, tt = W_(x, 'tenants', d * .6), wu = whipU(t, tw);   // СВЕРХКРУПНО кубик Grok -> вип-пан: на «tenants» Маск показывает на окно — за ним вдали светится Colossus
    const M = XA.CFG.muskAt, f = XA.CFG.muskFs, pt = E.outBack(clamp((t - tt + .1) / .3)), gl = clamp((t - tt) / .3);
    const va = camView({ cx: 1030, cy: 818, k: 5.8 }, { ...cam, dx: 0 }, .1, .3), vb = camView({ cx: 1260, cy: 600, k: 1.75 }, { ...cam, dx: 0 }, .15, .3), v = lerpView(va, vb, clamp(wu));
    ctx.save(); shake(ctx, cam);
    XA.office(ctx, v, t, T, { solo, blur: wu < .5 ? 3 : 0, back: c => colossusFar(c, v, .35 + .65 * gl), items: [cube(v, { t, T, expr: 'worried', look: t > tt ? [.9, -.6] : [0, 0] })],
      cast: [wu > .25 && muskX({ keys: [[0, 'smug']], look: t > tt ? [.6, -.6] : [-.6, .5], R: { k: pt, to: [M[0] + 260 * f, M[1] - 800 * f] }, heldR: pt > .3 ? (c, P, sc) => { c.save(); c.lineCap = 'round'; c.strokeStyle = '#141014'; c.lineWidth = 9 * sc; c.beginPath(); c.moveTo(P[0], P[1]); c.lineTo(P[0] + 26 * sc, P[1] - 18 * sc); c.stroke(); c.restore(); } : null })] });
    ctx.restore(); },
};
// ручка в кисти: (P) кисть, a — направление к перу
function pen(c, P, sc, a) { c.save(); c.translate(P[0], P[1]); c.rotate(a); c.fillStyle = '#1a2a6a'; c.strokeStyle = '#141014'; c.lineWidth = 2.5 * sc; c.beginPath(); c.roundRect(-8 * sc, -5 * sc, 70 * sc, 10 * sc, 4 * sc); c.fill(); c.stroke();
  c.fillStyle = '#c9a54a'; c.beginPath(); c.moveTo(62 * sc, -5 * sc); c.lineTo(78 * sc, 0); c.lineTo(62 * sc, 5 * sc); c.closePath(); c.fill(); c.restore(); }
// щелчок пальцами: короткие штрихи от кисти
function snapLines(c, P, sc, u) { if (u > .5) return; const k = 1 - u / .5; c.save(); c.strokeStyle = `rgba(255,240,200,${k})`; c.lineWidth = 4 * sc; c.lineCap = 'round';
  for (let i = 0; i < 4; i++) { const a = -1.9 + i * .5; c.beginPath(); c.moveTo(P[0] + Math.cos(a) * 22 * sc, P[1] + Math.sin(a) * 22 * sc); c.lineTo(P[0] + Math.cos(a) * (40 + 20 * u) * sc, P[1] + Math.sin(a) * (40 + 20 * u) * sc); c.stroke(); } c.restore(); }
// времена слов re в плане (все вхождения) — по words.json
function wordsOf(x, w) { const out = []; let t0 = x.s.start; for (let i = 0; i < 6; i++) { const q = W0({ s: { start: t0, end: x.s.end } }, w); if (q == null) break; out.push(t0 - x.s.start + q); t0 = t0 + q + .02; } return out; }
// экран телефона: набор поста / опубликован (сердечки растут: hearts 0..1)
const typeScreen = n => (q, w, h) => { q.fillStyle = '#121822'; q.fillRect(0, 0, w, h); q.fillStyle = '#e8ecf2'; q.font = `800 ${Math.round(w * .08)}px sans-serif`; q.textAlign = 'left'; q.textBaseline = 'alphabetic'; q.fillText('New post', w * .08, h * .1);
  q.fillStyle = 'rgba(200,214,232,.85)'; const L = Math.floor(n); for (let i = 0; i < 5; i++) { const ln = Math.max(0, Math.min(1, (L - i * 8) / 8)); if (ln > 0) q.fillRect(w * .08, h * (.2 + i * .07), w * .8 * ln, h * .028); }
  q.fillStyle = '#3a8ee8'; q.beginPath(); q.roundRect(w * .55, h * .86, w * .38, h * .07, h * .03); q.fill(); q.fillStyle = '#fff'; q.font = `800 ${Math.round(w * .07)}px sans-serif`; q.fillText('Post', w * .64, h * .91); };
const postedScreen = (k = 1, hearts = 0) => (q, w, h) => { q.fillStyle = '#15181e'; q.fillRect(0, 0, w, h); q.fillStyle = '#5a6270'; q.beginPath(); q.arc(w * .14, h * .1, w * .07, 0, 7); q.fill();
  q.fillStyle = '#eef0f4'; q.font = `800 ${Math.round(w * .07)}px sans-serif`; q.textAlign = 'left'; q.textBaseline = 'alphabetic'; q.fillText('Elon Musk', w * .26, h * .11); q.fillStyle = '#8a93a2'; q.font = `600 ${Math.round(w * .05)}px sans-serif`; q.fillText('Jul 9, 2026', w * .26, h * .15);
  q.fillStyle = '#e4e6ea'; q.font = `700 ${Math.round(w * .075)}px sans-serif`; ['I was clearly', 'wrong about', 'Anthropic.'].forEach((l, i) => q.fillText(l, w * .08, h * (.27 + i * .07)));
  q.fillStyle = 'rgba(200,214,232,.4)'; for (let i = 0; i < 3; i++) q.fillRect(w * .08, h * (.5 + i * .05), w * .75, h * .02);
  const n = Math.round(hearts * 6); for (let i = 0; i < n; i++) { const hx = w * (.15 + (i % 3) * .3), hy = h * (.72 + Math.floor(i / 3) * .1); q.fillStyle = '#ff4a6a'; q.font = `900 ${Math.round(w * .13)}px sans-serif`; q.fillText('♥', hx, hy); }
  q.fillStyle = '#ff6a86'; q.font = `800 ${Math.round(w * .07)}px sans-serif`; q.fillText(`♥ ${Math.round(hearts * 98)}K`, w * .08, h * .94); q.globalAlpha = 1; };
export const OVER = {
};
// надписи — на самих вещах (лупа, договор, закладки, стикер, счёт, экраны, крышка ноутбука, штамп на распечатке)
export const SKIP_PROPS = { "6|Musk goes to meet Anthropic's team himself.": /EVIL/, '6|MUSK: Good enough.': /OK/, '6|LAWYER: And here. And here.': /SIGN/, '6|The machine built for Grok would now run Claude.': /PAID/,
  '6|ACCOUNTANT: And we pay for the electricity?': /ELECTRICITY/, '6|DARIO: Why short?': /TERM/, '6|DARIO: And if you do?': /90/, '6|It was called Cursor.': /CURSOR/, '6|ENGINEER: So we own the door now.': /ACCESS/,
  '6|SpaceX credited new cloud deals.': /CLOUD/ };
export const FLASH = {};
