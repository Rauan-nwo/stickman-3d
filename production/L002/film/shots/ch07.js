// film/shots/ch07.js — постановка гл. 7 «Who Really Wins» (исполнитель B). Ключ плана — 'глава|начало текста' (film/keys.js).
// Рисовальщик плана: x => {...}, x = { ctx, s, t, d, T, cam, camAt, solo, API }. Время — только слова (W_/W0), s.snap, s.ev (EV), s.whip.
// Локации: L01 биржа (nasdaq — ведущий), L04 Starbase (ведущий), L09 офис Anthropic и L07 OpenAI-2020 (исполнитель A), L19 DealBook, L20 студия ТВ,
//   L21 кабинет Альтмана, L24 золотая лихорадка (исполнитель B). 3D-планы — scenes3d.js.
// Правило 3: Маск на сцене DealBook только пересказывает свои слова (в кадре — жесты, без новых действий); интервьюер — без имени и узнаваемости.
import { clamp, lerp, E } from 'engine';
import { W, H, camView, toS, lerpView, cover, glowSpot, sleeveIn, soft, castShadow } from '../staging/common.js';
import { person } from '../chars_L2.js';
import * as NQ from '../staging/nasdaq.js';
import * as SB from '../staging/starbase.js';
import * as AN from '../staging/ant.js';
import * as O20 from '../staging/openai20.js';
import * as DB from '../staging/dealbook.js';
import * as CN from '../staging/cnbc.js';
import * as AL from '../staging/altman.js';
import * as GR from '../staging/goldrush.js';
import { sleeve } from '../staging/kitA.js';
import * as PR from '../props.js';
import * as PB from '../props_B.js';
import * as PA from '../props_A.js';
import * as CB from '../chars_B.js';
import * as CA from '../chars_A.js';
import { musk, dario, daniela, altman } from '../chars_L2.js';
import { speaking } from '../words.js';
import { inOutExpo, gauss, env, W_, W0, EV, shake, whipU, WHIP_DUR } from './common.js';

const C = { M: musk(), D: dario(), N: daniela(), AB: CB.amazonBanker(), GB: CB.googleBanker(), LW: CA.lawyer(), IV: CB.interviewer(), AL: altman(), AS: CA.assistant(),
  MI1: CB.miner(), MI2: CB.miner(), SH: CB.shovelMan() };
// ---------- L01 биржа: герои на верхнем ярусе (ступни y 812, fs .42) ----------
const FQ = NQ.CFG.fs, YQ = 812, NQL = NQ.CFG.light, NQW = NQ.CFG.warm;
const onStage = (C0, x, o) => ({ C: C0, at: [x, YQ], fs: FQ, light: NQL, warm: NQW, shadow: true, view: 'threeQuarter', ...o });
// стул у трибуны (банкир показывает на него): простой складной стул в координатах плейта
function chairAt(ctx, v, P, s = FQ) { const Q = toS(v, P), k = s * v.k; ctx.save(); ctx.translate(Q[0], Q[1]); ctx.strokeStyle = '#141014'; ctx.lineWidth = 9 * k; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-70 * k, 0); ctx.lineTo(-60 * k, -300 * k); ctx.moveTo(70 * k, 0); ctx.lineTo(60 * k, -300 * k); ctx.moveTo(-60 * k, -300 * k); ctx.lineTo(-58 * k, -560 * k); ctx.moveTo(60 * k, -300 * k); ctx.lineTo(58 * k, -560 * k); ctx.stroke();
  ctx.fillStyle = '#8a1e2a'; ctx.fillRect(-80 * k, -320 * k, 160 * k, 30 * k); ctx.fillRect(-64 * k, -560 * k, 128 * k, 120 * k); ctx.lineWidth = 5 * k; ctx.strokeRect(-80 * k, -320 * k, 160 * k, 30 * k); ctx.strokeRect(-64 * k, -560 * k, 128 * k, 120 * k);
  ctx.fillStyle = '#f0e6cc'; ctx.font = `800 ${Math.round(30 * k)}px Bahnschrift, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('RESERVED', 0, -500 * k, 120 * k); ctx.restore(); }
// табло-экран сцены (вставка): график тикера ANT; drop 0..1 — сползает с пика; flip — цифры перещёлкиваются
function boardInsert(ctx, t, o = {}) { const { drop = 0, flip = 0 } = o, x0 = 160, y0 = 120, w = W - 320, h = H - 240;
  ctx.fillStyle = '#0a0e18'; ctx.fillRect(x0 - 30, y0 - 30, w + 60, h + 60); ctx.strokeStyle = '#2a3040'; ctx.lineWidth = 14; ctx.strokeRect(x0 - 30, y0 - 30, w + 60, h + 60);
  ctx.fillStyle = '#0e1a2c'; ctx.fillRect(x0, y0, w, h); ctx.fillStyle = 'rgba(255,255,255,.04)'; for (let i = 0; i < h; i += 6) ctx.fillRect(x0, y0 + i, w, 2);
  const price = flip > 0 ? (111.5 - 3.25 * Math.floor(flip * 6) / 6 * 6 * .2).toFixed(2) : drop > .3 ? (111.5 - 8 * drop).toFixed(2) : '111.50', up = drop < .3 && flip <= 0;
  ctx.fillStyle = '#f2f2f2'; ctx.font = `900 120px ${PR.LABEL}`; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'; ctx.fillText('ANT', x0 + 70, y0 + 170);
  ctx.fillStyle = up ? '#5df08a' : '#ff5a4a'; ctx.font = `900 150px ${PR.LABEL}`; ctx.fillText('$' + price + (up ? ' ▲' : ' ▼'), x0 + 340, y0 + 175);
  const pts = []; for (let i = 0; i <= 40; i++) { const u = i / 40, base = .9 - .62 * Math.min(1, u / .7) + .04 * Math.sin(u * 23), dd = u > .7 ? (u - .7) / .3 * .35 * drop : 0; pts.push([x0 + 60 + u * (w - 120), y0 + 240 + (h - 300) * (base + dd)]); }
  ctx.beginPath(); pts.forEach(([a, b], i) => (i ? ctx.lineTo(a, b) : ctx.moveTo(a, b))); ctx.lineWidth = 12; ctx.lineJoin = 'round'; ctx.strokeStyle = up ? '#5df08a' : '#ff5a4a'; ctx.stroke(); }
// ---------- L09 офис Anthropic (локация A) ----------
const AD = AN.CFG.dario, AND = AN.CFG.daniela;
// договор аренды в руке Даниэлы: подпись внизу
const lease = (c, P, sc, a = 0) => PB.paper(c, P[0] + 60 * sc, P[1] - 70 * sc, 140 * sc, a, { title: 'LEASE', sub: 'COLOSSUS 1', lines: 5, tsize: 70, sig: 1, sigLine: true });
// ---------- L19 DealBook ----------
const seatIV = o => ({ C: C.IV, at: DB.CFG.seatL, pin: 'seat', stance: 'sitR', fs: DB.CFG.fsSeat, view: 'threeQuarter', facing: 1, sp: 'INTERVIEWER', shadow: false, ...o });
const seatM = o => ({ C: C.M, at: DB.CFG.seatR, pin: 'seat', stance: 'sitL', fs: DB.CFG.fsSeat, view: 'threeQuarter', facing: -1, sp: 'MUSK', shadow: false, ...o });
const fD = DB.CFG.fsSeat, [mX, mY] = DB.CFG.seatR, [iX, iY] = DB.CFG.seatL;
// зал: силуэты голов в первых рядах (laugh — смеются, головы подрагивают)
const audience = (c, v, t, laugh = 0) => { for (let i = 0; i < 9; i++) { const x = 160 + i * 200 + (i % 2) * 40, y = 990 + (i % 3) * 18 + laugh * 6 * Math.abs(Math.sin(t * 14 + i)), P = toS(v, [x, y]), r = 46 * v.k;
  c.fillStyle = '#120c1c'; c.beginPath(); c.arc(P[0], P[1], r, 0, 7); c.fill(); c.fillRect(P[0] - r * 1.4, P[1] + r * .6, r * 2.8, r * 2); } };
// ---------- L20 студия ----------
const stoolN = o => ({ C: C.N, at: CN.CFG.seatL, pin: 'seat', stance: 'sitR', fs: CN.CFG.fsSeat, view: 'threeQuarter', facing: 1, sp: 'DANIELA', shadow: false, ...o });
const stoolD = o => ({ C: C.D, at: CN.CFG.seatR, pin: 'seat', stance: 'sitL', fs: CN.CFG.fsSeat, view: 'threeQuarter', facing: -1, sp: 'DARIO', shadow: false, ...o });
// ---------- L21 Альтман ----------
const AA = AL.CFG.altman, fA = AL.fsAt(AA[1]), AS = AL.CFG.assistant;
const altO = o => ({ C: C.AL, at: AA, sp: 'ALTMAN', view: 'threeQuarter', facing: -1, ...o });
const tickerSmall = (q, w, h) => PR.tickerScreen({ k: 1 })(q, w, h);
// экран телефона: календарь с пустой датой SOMEDAY (k — проявление)
const calScreen = k => (q, w, h) => { q.fillStyle = '#f4f4f6'; q.fillRect(0, 0, w, h); q.fillStyle = '#c8312b'; q.fillRect(0, 0, w, h * .14); q.fillStyle = '#fff'; q.font = `800 ${Math.round(w * .1)}px sans-serif`; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText('CALENDAR', w / 2, h * .07);
  q.fillStyle = '#b8bcc4'; for (let r = 0; r < 5; r++) for (let c2 = 0; c2 < 4; c2++) q.fillRect(w * (.08 + c2 * .22), h * (.2 + r * .1), w * .16, h * .07);
  if (k > 0) { q.globalAlpha = Math.min(1, k * 2); q.fillStyle = '#ffffff'; q.strokeStyle = '#1a6ad0'; q.lineWidth = w * .02; q.beginPath(); q.roundRect(w * .08, h * .72, w * .84, h * .2, w * .04); q.fill(); q.stroke();
    q.fillStyle = '#1a2a4a'; q.font = `900 ${Math.round(w * .14)}px sans-serif`; q.fillText('SOMEDAY', w / 2, h * .79, w * .8); q.fillStyle = '#8a92a2'; q.font = `700 ${Math.round(w * .07)}px sans-serif`; q.fillText('OpenAI — go public?', w / 2, h * .87, w * .8); q.globalAlpha = 1; } };
// ---------- L24 ----------
const fG = y => GR.fsAt(y);

export const SHOTS = {
  '7|So, back to Thursday.': x => { const { ctx, t, T, cam, solo, s } = x, v = camView(NQ.views.wide, cam, .3, .5);   // ОБЩИЙ сцена биржи: конфетти ещё падают (реже), Дарио и Даниэла у трибуны смотрят на табло (подпись NOV 19 — ядро)
    ctx.save(); shake(ctx, cam);
    NQ.stage(ctx, v, t, T, { solo, dario: { keys: [[0, 'neutral']], look: [-.3, -.6] }, daniela: { keys: [[0, 'smile']], look: [.3, -.6] }, confetti: { dens: .45, size: 1 } });
    ctx.restore(); },
  '7|Who actually won?': x => { const { ctx, t, cam, solo, s } = x, tw = W_(x, 'won', s.snap ?? EV(x, 0, .4));   // ВСТАВКА видеостена биржи: тикер ANT; на «won» график сползает с пика, цена краснеет
    if (solo) return; const z = 1 + (cam.z - 1) * .6; ctx.save(); shake(ctx, cam); ctx.translate(W / 2, H / 2); ctx.scale(z, z); ctx.translate(-W / 2, -H / 2); ctx.fillStyle = '#05070c'; ctx.fillRect(-200, -200, W + 400, H + 400);
    boardInsert(ctx, t, { drop: E.inOutCubic(clamp((t - tw) / .6)) }); ctx.restore(); },
  '7|DANIELA: Is that real?': x => { const { ctx, t, T, cam, solo, s, d } = x, tw = s.whip?.t ?? d * .47, tr = W_(x, 'real', EV(x, 0, .28)), tm = W_(x, 'moves', d * .65), wu = whipU(t, tw);   // СРЕДНИЙ Даниэла щурится на табло на «real» -> вип-пан на DARIO рядом: на «moves» поправляет очки
    const NX = 690, DX = 515, gl = env(t, tm - .1, tm + .4, .15, .2);
    const va = camView({ cx: NX + 20, cy: 560, k: 2.6 }, { ...cam, dx: 0 }, .15, .3), vb = camView({ cx: DX + 10, cy: 560, k: 2.6 }, { ...cam, dx: 0 }, .15, .3), v = lerpView(va, vb, clamp(wu));
    ctx.save(); shake(ctx, cam);
    NQ.stage(ctx, v, t, T, { solo, blur: 3, confetti: { dens: .3 }, confettiBack: false, daniela: { at: [NX, YQ], keys: [[0, 'neutral'], [tr, 'annoyed']], look: [.2, -.8], eyes: t > tr ? 'lid' : undefined },
      dario: { at: [DX, YQ], view: 'threeQuarter', facing: 1, keys: [[0, 'neutral'], [tm, 'calm']], look: [.6, -.3], R: { k: gl, to: [DX + 18, YQ - 712 * FQ + 4] } } });
    ctx.restore(); },
  "7|DANIELA: It's moving.": x => { const { ctx, t, T, cam, solo, s, d } = x, tw = s.whip?.t ?? d * .5, tm = W_(x, 'moving', EV(x, 0, .18)), tl = W_(x, 'look', d * .73), wu = whipU(t, tw);   // ВСТАВКА табло: на «moving» цифры перещёлкиваются -> вип-пан: Дарио на «look» закрывает Даниэле глаза ладонью
    const NX = 690, DX = 515, cov = E.inOutCubic(clamp((t - tl + .25) / .3)), vb = camView({ cx: 610, cy: 560, k: 2.3 }, { ...cam, dx: 0 }, .15, .3);
    ctx.save(); shake(ctx, cam);
    if (wu < 1) { ctx.save(); ctx.translate(-W * clamp(wu), 0); if (!solo) { ctx.fillStyle = '#05070c'; ctx.fillRect(0, 0, W, H); boardInsert(ctx, t, { drop: 1, flip: clamp((t - tm) / .6) }); } ctx.restore(); }
    if (wu > 0) { ctx.save(); ctx.translate(W * (1 - clamp(wu)), 0);
      NQ.stage(ctx, vb, t, T, { solo, blur: 3, confetti: { dens: .3 }, confettiBack: false, daniela: { at: [NX, YQ], keys: [[0, 'worried']], look: [.1, -.8], eyes: cov > .6 ? 'closed' : undefined },
        dario: { at: [DX, YQ], view: 'threeQuarter', facing: 1, keys: [[0, 'calm']], look: [.7, -.2], R: { k: cov, to: [NX - 6, YQ - 712 * FQ - 4] }, heldR: cov > .6 ? (c, P, sc) => { c.save(); c.fillStyle = '#141014'; c.beginPath(); c.ellipse(P[0] + 6 * sc, P[1], 74 * sc, 34 * sc, -.1, 0, 7); c.fill(); c.strokeStyle = 'rgba(255,214,150,.75)'; c.lineWidth = 3 * sc; for (let i = -1; i <= 1; i++) { c.beginPath(); c.moveTo(P[0] + (-40 + i * 0) * sc + i * 2 * sc, P[1] + (i * 16) * sc); c.lineTo(P[0] + 70 * sc, P[1] + (i * 16 - 4) * sc); c.stroke(); } c.restore(); } : null } }); ctx.restore(); }
    ctx.restore(); },
  '7|AMAZON BANKER: We paid billions.': x => { const { ctx, t, T, cam, solo, s, d } = x, tw = s.whip?.t ?? d * .55, tb = W_(x, 'billions', EV(x, 1, .34)), ts = W_(x, 'seat', d * .8), wu = whipU(t, tw);   // СРЕДНИЙ двое банкиров на сцене: AMAZON трясёт чековой книжкой на «billions» -> вип-пан на GOOGLE BANKER: на «seat» показывает на стул RESERVED у трибуны
    const AX = 440, GX = 625, shk = t > tb ? Math.sin((t - tb) * 30) * 10 * Math.exp(-(t - tb) * 3) : 0, pt = E.outBack(clamp((t - ts + .1) / .3));
    const va = camView({ cx: AX + 20, cy: 560, k: 2.5 }, { ...cam, dx: 0 }, .15, .3), vb = camView({ cx: 720, cy: 590, k: 2.0 }, { ...cam, dx: 0 }, .15, .3), v = lerpView(va, vb, clamp(wu));
    ctx.save(); shake(ctx, cam);
    const r = NQ.stage(ctx, v, t, T, { solo, blur: 3, confetti: false, confettiBack: false });
    if (!solo) chairAt(ctx, v, [1030, YQ]);
    person(ctx, v, t, T, onStage(C.AB, AX, { facing: 1, sp: 'AMAZON BANKER', keys: [[0, 'annoyed']], look: [.6, -.1], R: { k: 1, to: [AX + 70 + shk, YQ - 470 * FQ - shk] }, heldR: (c, P, sc) => PB.checkbook(c, P[0], P[1], sc * .9, -.2) }));
    person(ctx, v, t, T, onStage(C.GB, GX, { facing: -1, sp: 'GOOGLE BANKER', keys: [[0, 'neutral'], [ts, 'smirk']], look: t > ts ? [.8, 0] : [-.6, 0], R: { k: pt, to: [GX + 130, YQ - 520 * FQ] } }));
    ctx.restore(); },
  '7|LAWYER: In the audience.': x => { const { ctx, t, T, cam, solo, s } = x, v = camView({ cx: 760, cy: 560, k: 1.6 }, cam, .3, .5), ta = W_(x, 'audience', s.snap ?? EV(x, 0, .22));   // ОБЩИЙ сцена: юрист отвечает банкирам; на «audience» показывает рукой на задние ряды зала (к камере)
    const pt = E.outBack(clamp((t - ta + .1) / .3));
    ctx.save(); shake(ctx, cam);
    NQ.stage(ctx, v, t, T, { solo, confetti: false });
    person(ctx, v, t, T, onStage(C.AB, 440, { facing: 1, keys: [[0, 'annoyed'], [ta + .2, 'shock']], look: [.6, 0] }));
    person(ctx, v, t, T, onStage(C.GB, 625, { facing: 1, keys: [[0, 'smirk'], [ta + .2, 'shock']], look: [.6, 0] }));
    person(ctx, v, t, T, onStage(C.LW, 1060, { facing: -1, sp: 'LAWYER', keys: [[0, 'stone']], look: [-.6, .1], L: { k: pt, to: [1060 - 150, YQ - 330 * FQ] }, R: { k: pt * .6, to: [1060 + 60, YQ - 440 * FQ] } }));
    ctx.restore(); },
  '7|AMAZON BANKER: They owe us how much?': x => { const { ctx, t, T, cam, solo, s, d } = x, tw = s.whip?.t ?? d * .45, tm = W_(x, 'much', EV(x, 0, .72)), tu = W_(x, /^us/i, d * .8), wu = whipU(t, tw);   // СРЕДНИЙ AMAZON BANKER достаёт калькулятор на «much» -> вип-пан на GOOGLE BANKER: на «us» ухмыляется
    const AX = 440, GX = 625, up = E.outBack(clamp((t - tm + .2) / .3));
    const va = camView({ cx: AX + 20, cy: 560, k: 2.6 }, { ...cam, dx: 0 }, .15, .3), vb = camView({ cx: GX + 10, cy: 560, k: 2.6 }, { ...cam, dx: 0 }, .15, .3), v = lerpView(va, vb, clamp(wu));
    ctx.save(); shake(ctx, cam);
    NQ.stage(ctx, v, t, T, { solo, blur: 3, confetti: false, confettiBack: false });
    person(ctx, v, t, T, onStage(C.AB, AX, { facing: 1, sp: 'AMAZON BANKER', keys: [[0, 'question']], look: [.3, .7], R: { k: up, to: [AX + 60, YQ - 480 * FQ] }, heldR: up > .1 ? (c, P, sc) => PB.calculator(c, P[0], P[1] + 10 * sc, sc * .9, .1, t > tm + .2 ? '9E+11' : '') : null }));
    person(ctx, v, t, T, onStage(C.GB, GX, { facing: -1, sp: 'GOOGLE BANKER', keys: [[0, 'neutral'], [tu, 'smug']], look: [-.6, 0] }));
    ctx.restore(); },
  '7|MUSK: Gentlemen.': x => { const { ctx, t, T, cam, solo, s, d } = x, tl = W_(x, 'line', s.snap ?? EV(x, 1, 1.28)), v = camView({ cx: 720, cy: 570, k: 1.9 }, cam, .2, .45);   // КРУПНО очередь: Маск протискивается в кадр справа («Gentlemen»); на «line» банкиры послушно встают друг за другом в очередь к нему
    const inn = E.outCubic(clamp(t / .6)), MX = lerp(1080, 905, inn), q = E.inOutCubic(clamp((t - tl + .05) / .4));
    ctx.save(); shake(ctx, cam);
    NQ.stage(ctx, v, t, T, { solo, blur: 3, confetti: false, confettiBack: false });
    person(ctx, v, t, T, onStage(C.GB, lerp(625, 520, q), { facing: q > .5 ? 1 : -1, view: q > .5 ? 'side' : 'threeQuarter', keys: [[0, 'question'], [tl, 'calm']], look: [.6, 0] }));
    person(ctx, v, t, T, onStage(C.AB, lerp(440, 690, q), { facing: 1, view: q > .5 ? 'side' : 'threeQuarter', keys: [[0, 'question'], [tl, 'calm']], look: [.6, 0], fsMul: 1 }));
    person(ctx, v, t, T, onStage(C.M, MX, { facing: -1, sp: 'MUSK', keys: [[0, 'smug']], look: [-.6, 0], R: { k: env(t, .3, tl + .2, .2, .3), to: [MX - 120, YQ - 520 * FQ] } }));
    ctx.restore(); },
  '7|And a lease can end.': x => { const { ctx, t, T, cam, solo, s } = x, v = camView(NQ.views.stage, cam, .2, .5), te = W_(x, 'end', s.snap ?? EV(x, 1, .66));   // ОБЩИЙ сцена в сумерках: зал опустел, свет приглушён; на «end» колокол звенит ещё раз, тише — слабая волна
    if (solo) return; ctx.save(); shake(ctx, cam); NQ.stage(ctx, v, t, T, { confetti: false, confettiBack: false });
    ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = 'rgb(120,110,150)'; ctx.fillRect(0, 0, W, H); ctx.restore();
    if (t > te) { ctx.globalAlpha = .45; NQ.bellWave(ctx, toS(v, NQ.CFG.bellMouth), (t - te) * .8, 30 * v.k); ctx.globalAlpha = 1; glowSpot(ctx, ...toS(v, NQ.CFG.bellC), 90 * v.k, '255,236,170', .3 * Math.exp(-(t - te) * 4)); }
    ctx.restore(); },
  "7|He's the landlord.": x => { const { ctx, t, T, cam, solo, s } = x, v = camView(SB.views.muskCu, cam, .2, .5), tl = W_(x, 'landlord', s.snap ?? EV(x, 0, .48));   // КРУПНО Маск со связкой ключей с биркой COLOSSUS: на «landlord» подбрасывает её и ловит
    const u = clamp((t - tl) / .55), air = u > 0 && u < 1, h = Math.sin(Math.PI * u) * 130, HP = [380, 645];
    ctx.save(); shake(ctx, cam);
    const r = SB.office(ctx, v, t, T, { solo, blur: 3, musk: { view: 'threeQuarter', facing: 1, keys: [[0, 'smug']], look: air ? [.4, -.6] : [.45, .5], R: { k: 1, to: [HP[0], HP[1] + (air ? 18 : 0)] },
      heldR: air ? null : (c, P, sc) => PR.keyring(c, P[0], P[1] + 4 * sc, .62 * sc, Math.sin(t * 3) * .12, { lie: 0, swing: Math.sin(t * 4.2) * .15 }) } });
    if (!solo && air && r.M) { const P = toS(v, [HP[0], HP[1] - h]); PR.keyring(ctx, P[0], P[1], .62 * r.M.s, u * 6.3, { lie: 0, swing: 0 }); }
    ctx.restore(); },
  "7|So here's the last question.": x => { const { ctx, t, T, cam, solo, s } = x, tq = W_(x, 'question', s.snap ?? EV(x, 0, .8));   // СРЕДНИЙ Маск у окна с телефоном у пояса: на «question» телефон загорается уведомлением PAYMENT RECEIVED, кадр наезжает на экран
    const AT = SB.CFG.muskNear, FS = SB.CFG.muskNearFs, HP = [AT[0] + 42, AT[1] - 180], PH = [HP[0] + 2, HP[1] - 40 * FS], n = E.outCubic(clamp((t - tq) / .2)), push = E.inOutCubic(clamp((t - tq - .05) / .4));
    const v = camView(lerpView({ cx: AT[0] - 40, cy: 660, k: 1.7 }, { cx: PH[0], cy: PH[1] + 22, k: 6.0 }, push), cam, .2, .3);
    ctx.save(); shake(ctx, cam);
    const r = SB.office(ctx, v, t, T, { solo, musk: { at: AT, fs: FS, view: 'threeQuarter', facing: 1, keys: [[0, 'neutral'], [tq, 'smug']], look: [.4, .55], R: { k: 1, to: HP },
      heldR: (c, P, sc) => PR.phone(c, P[0] + 2 * sc, P[1] - 40 * sc, 70 * sc, .05, (q, w, h) => { q.fillStyle = '#152438'; q.fillRect(0, 0, w, h); q.fillStyle = 'rgba(160,190,230,.45)'; for (let k = 0; k < 6; k++) q.fillRect(w * .1, h * (.35 + k * .1), w * (k % 2 ? .55 : .8), h * .04); PR.notifyBanner(q, w, h, 'PAYMENT RECEIVED', n); }) } });
    if (!solo && r.M && n > 0) glowSpot(ctx, r.M.hr[0], r.M.hr[1] - 40 * r.M.s, 200 * r.M.s, '120,255,170', .35 * n * Math.exp(-(t - tq) * 2));
    ctx.restore(); },
  '7|The founders keep control.': x => { const { ctx, t, T, cam, solo, s } = x, tc = W_(x, 'control', s.snap ?? EV(x, 0, .78));   // ВСТАВКА рука Даниэлы (бордовый рукав) с латунным ключом и биркой CONTROL: на «control» кулак сжимается, бирка вздрагивает
    if (solo) return; const sq = E.outBack(clamp((t - tc) / .2)), v = { cx: 760, cy: 560, k: 3 }, P = [W * .52 + 6 * sq, H * .62];
    ctx.save(); shake(ctx, cam); AN.office(ctx, v, t, T, { blur: 6 });
    sleeve(ctx, 'daniela', P, [W * .08, H + 200], 5.0 * (1 + .04 * sq), (c, Q, k) => { PR.brassKey(c, Q[0] + 16 * k, Q[1] - 10 * k, k * .3, -.5); controlTag(c, Q[0] + 6 * k, Q[1] + 10 * k, k * .9, Math.sin(t * 3) * .08 + .35 * Math.exp(-Math.max(0, t - tc) * 4) * Math.sin(Math.max(0, t - tc) * 14)); });
    ctx.restore(); },
  "7|DANIELA: Who's he?": x => { const { ctx, t, T, cam, solo, s, d } = x, tw = s.whip?.t ?? d * .48, th = W_(x, 'he', EV(x, 0, .3)), tl = W_(x, 'landlord', d * .55), wu = whipU(t, tw);   // СРЕДНИЙ Даниэла с договором аренды: на «he» тычет пальцем в подпись -> вип-пан на DARIO: на «landlord» вздыхает (плечи вниз)
    const f = AN.fsAt(AND[1]), pt = E.outBack(clamp((t - th + .1) / .3)), sigh = env(t, tl, tl + .6, .2, .3);
    const v = lerpView(camView(AN.views.daniela, { ...cam, dx: 0 }, .2, .4), camView(AN.views.dario, { ...cam, dx: 0 }, .2, .4), clamp(wu));
    ctx.save(); shake(ctx, cam);
    AN.office(ctx, v, t, T, { solo, blur: 3, cast: [
      { C: C.N, at: AND, sp: 'DANIELA', view: 'threeQuarter', facing: 1, keys: [[0, 'annoyed']], look: [.3, .5], L: { k: 1, to: [AND[0] + 20, AND[1] - 470 * f] }, heldL: (c, P, sc) => lease(c, P, sc, .04),
        R: { k: pt, to: [AND[0] + 85, AND[1] - 420 * f] } },
      { C: C.D, at: AD, sp: 'DARIO', view: 'threeQuarter', facing: -1, keys: [[0, 'neutral'], [tl, 'worried']], look: [-.6, .2 + .3 * sigh], pose: { dy: 10 * sigh }, tilt: -.06 * sigh }] });
    ctx.restore(); },
  '7|DANIELA: The one who called us evil?': x => { const { ctx, t, T, cam, solo, s, d } = x, tw = s.whip?.t ?? d * .57, te = W_(x, 'evil', EV(x, 0, .86)), tl = W_(x, 'landlord', d * .82), wu = whipU(t, tw);   // ВСТАВКА рука Даниэлы с распечаткой поста «evil» на «evil» -> вип-пан на DARIO: на «landlord» кладёт чек RENT в конверт
    const ins = E.inOutCubic(clamp((t - tl + .35) / .4)), f = AN.fsAt(AD[1]);
    ctx.save(); shake(ctx, cam);
    if (wu < 1) { ctx.save(); ctx.translate(-W * clamp(wu), 0); if (!solo) { AN.office(ctx, { cx: 700, cy: 560, k: 2.6 }, t, T, { blur: 6 });
      const P = [W * .56, H * .82]; sleeve(ctx, 'daniela', P, [W * .1, H + 220], 4.6, (c, Q, k) => PR.printout(c, Q[0] - 10 * k, Q[1] - 360, 150 * k, -.05, { circle: clamp((t - te) / .4) })); } ctx.restore(); }
    if (wu > 0) { ctx.save(); ctx.translate(W * (1 - clamp(wu)), 0); const v = camView({ cx: AD[0] - 40, cy: 620, k: 2.5 }, { ...cam, dx: 0 }, .2, .4);
      AN.office(ctx, v, t, T, { solo, blur: 3, cast: [{ C: C.D, at: AD, sp: 'DARIO', view: 'threeQuarter', facing: -1, keys: [[0, 'calm']], look: [-.3, .7],
        L: { k: 1, to: [AD[0] - 70, AD[1] - 430 * f] }, heldL: (c, P, sc) => PA.envelope(c, P[0] - 20 * sc, P[1] + 10 * sc, 150 * sc, '', -.05),
        R: { k: 1, to: [AD[0] - 60, lerp(AD[1] - 560 * f, AD[1] - 450 * f, ins)] }, heldR: ins < .95 ? (c, P, sc) => rentCheck(c, P[0] - 10 * sc, P[1] + 30 * sc, 120 * sc) : null }] }); ctx.restore(); }
    ctx.restore(); },
  '7|What happens to one of the most valuable AI': x => { const { ctx, t, T, cam, solo, s, d } = x, v = camView(AN.views.wide, cam, .3, .45), tl = W_(x, 'landlord', EV(x, 0, 3.7)), tm = W_(x, 'mind', EV(x, 1, 5));   // ОБЩИЙ офис Anthropic ночью, пусто: на «landlord» по полу и ковру проходит длинная тень человека от окна; на «mind» гаснет лампа на комоде
    if (solo) return; const u = clamp((t - tl + .3) / 1.6), off = clamp((t - tm) / .2);
    ctx.save(); shake(ctx, cam); AN.office(ctx, v, t, T, {});
    if (u > 0 && u < 1) castShadow(ctx, c => person(c, { cx: W / 2, cy: H / 2, k: 1 }, t, T, { C: C.M, at: [960, 900], fs: .7, view: 'side', facing: 1, keys: [[0, 'neutral']], mouth: 'flat', light: [-1, -.4] }),
      [1.3, 0, -.3, -.55, lerp(350, 1500, u) - 978, 760 + .55 * 900], .55 * Math.sin(Math.PI * u), 6);   // буфер: ступни (960, 900) -> пол у окна (x идёт с u, y 760), голова тянется по ковру к камере
    if (off > 0) { const P = toS(v, [780, 545]); ctx.save(); ctx.globalAlpha = .75 * off; ctx.fillStyle = '#2a1c14'; ctx.beginPath(); ctx.ellipse(P[0], P[1], 55 * v.k, 28 * v.k, 0, 0, 7); ctx.fill(); ctx.restore(); }
    ctx.restore(); },
  '7|The night before the IPO, he explained himself on': x => { const { ctx, t, T, cam, solo, s } = x, v = camView({ cx: 960, cy: 600, k: 1.45 }, cam, .3, .4), ts = W_(x, 'stage', EV(x, 1, 2.72));   // ОБЩИЙ сцена DealBook: Маск в кресле напротив безымянной интервьюерши, между ними столик; зал в темноте (подпись DEALBOOK SUMMIT · NOV 18 — ядро)
    ctx.save(); shake(ctx, cam);
    DB.scene(ctx, v, t, T, { solo, over: c => { if (!solo) audience(c, v, t, 0); }, cast: [seatIV({ keys: [[0, 'smile']], look: [.6, 0], L: { k: 1, to: [iX + 40, iY + 30] }, R: { k: 1, to: [iX + 120, iY + 20] } }),
      seatM({ keys: [[0, 'smug']], look: [-.6, 0], L: { k: 1, to: [mX - 110, mY + 20] }, R: { k: 1, to: [mX - 40, mY + 30] } })] });
    ctx.restore(); },
  '7|Before renting them anything, he said, he went and': x => { const { ctx, t, T, cam, solo, s } = x, v = camView(DB.views.musk, cam, .2, .5), tp = W_(x, 'people', s.snap ?? EV(x, 0, 3.6));   // КРУПНО Маск в кресле рассказывает (жесты рукой); на «people» разводит руками
    const sp = E.outBack(clamp((t - tp + .1) / .3)) * (1 - E.inOutCubic(clamp((t - tp - .8) / .3))), ges = .5 + .5 * Math.sin(t * 3);
    ctx.save(); shake(ctx, cam);
    DB.scene(ctx, v, t, T, { solo, blur: 3, cast: [seatM({ keys: [[0, 'smug']], look: [-.5, -.1], L: { k: 1, to: [lerp(mX - 110, mX - 260 * fD, sp), lerp(mY - 60 * ges, mY - 330 * fD, sp)] }, R: { k: 1, to: [lerp(mX - 40, mX + 220 * fD, sp), lerp(mY + 30, mY - 330 * fD, sp)] } })] });
    ctx.restore(); },
  '7|No one set off his evil detector.': x => { const { ctx, t, T, cam, solo, s } = x, v = camView(DB.views.table, cam, .15, .5), td = W_(x, 'detector', s.snap ?? EV(x, 0, 1.32));   // ВСТАВКА столик на сцене: между бокалами лежит лупа EVIL DETECTOR; на «detector» стрелка на ручке встаёт на OK
    if (solo) return; const nd = E.outBack(clamp((t - td) / .3)), P0 = toS(v, [965, 712]);
    ctx.save(); shake(ctx, cam); DB.scene(ctx, v, t, T, {}); ctx.save(); ctx.translate(P0[0], P0[1]); ctx.scale(1, .62); PB.detector(ctx, 140 * v.k * .4, 0, .4 * v.k, -1.5, lerp(-.6, 1, nd)); ctx.restore();
    if (t > td) glowSpot(ctx, P0[0] - 40 * v.k, P0[1], 70 * v.k, '120,255,140', .3 * Math.exp(-(t - td) * 3)); ctx.restore(); },
  '7|INTERVIEWER: And if they turn evil?': x => { const { ctx, t, T, cam, solo, s, d } = x, tw = s.whip?.t ?? d * .42, te = W_(x, 'evil', EV(x, 1, .5)), tb = W_(x, 'back', d * .78), wu = whipU(t, tw);   // СРЕДНИЙ интервьюер: на «evil» наклоняется вперёд -> вип-пан на MUSK: на «back» жест «забираю» — ладонь тянет к себе
    const lean = E.outBack(clamp((t - te + .1) / .3)), g = E.inOutCubic(clamp((t - tb + .3) / .35));
    const v = lerpView(camView(DB.views.interv, { ...cam, dx: 0 }, .15, .3), camView(DB.views.musk, { ...cam, dx: 0 }, .15, .3), clamp(wu));
    ctx.save(); shake(ctx, cam);
    DB.scene(ctx, v, t, T, { solo, blur: 3, cast: [seatIV({ keys: [[0, 'question']], look: [.7, 0], lean: .12 * lean, L: { k: 1, to: [iX + 40, iY + 30] }, R: { k: 1, to: [iX + 120 + 40 * lean, iY + 20 - 30 * lean] } }),
      seatM({ keys: [[0, 'smug']], look: [-.6, 0], R: { k: 1, to: [lerp(mX - 260 * fD, mX + 20, g), lerp(mY - 320 * fD, mY - 250 * fD, g)] } })] });
    ctx.restore(); },
  '7|INTERVIEWER: Just like that?': x => { const { ctx, t, T, cam, solo, s, d } = x, tw = s.whip?.t ?? d * .42, ts = W_(x, 'six', d * .6), wu = whipU(t, tw);   // ОБЩИЙ интервьюер -> вип-пан на MUSK: на «six» на экране-заднике за ними — 3–6 MONTHS
    const k = clamp((t - ts) / .3), va = camView({ cx: 880, cy: 470, k: 1.6 }, { ...cam, dx: 0 }, .15, .3), vb = camView({ cx: 1060, cy: 440, k: 1.6 }, { ...cam, dx: 0 }, .15, .3), v = lerpView(va, vb, clamp(wu));
    ctx.save(); shake(ctx, cam);
    DB.scene(ctx, v, t, T, { solo, under: c => DB.screenText(c, v, '3–6 MONTHS', k), cast: [seatIV({ keys: [[0, 'question']], look: [.7, 0] }), seatM({ keys: [[0, 'smug']], look: [-.6, 0], R: { k: env(t, ts - .2, d, .2, .2), to: [mX - 200 * fD, mY - 300 * fD] } })] });
    ctx.restore(); },
  "7|INTERVIEWER: And if they don't turn evil?": x => { const { ctx, t, T, cam, solo, s, d } = x, tw = s.whip?.t ?? d * .56, te = W_(x, 'evil', EV(x, 0, .62)), tr = W_(x, 'rent', d * .75), wu = whipU(t, tw);   // СРЕДНИЙ интервьюер: на «evil» прищуривается -> вип-пан на MUSK: на «rent» улыбается, в зале смеются (головы в первом ряду)
    const v = lerpView(camView(DB.views.interv, { ...cam, dx: 0 }, .15, .3), camView({ cx: 1220, cy: 540, k: 2.0 }, { ...cam, dx: 0 }, .15, .3), clamp(wu)), lg = clamp((t - tr) / .2);
    ctx.save(); shake(ctx, cam);
    DB.scene(ctx, v, t, T, { solo, blur: 3, over: c => { if (!solo) audience(c, v, t, lg); }, cast: [seatIV({ keys: [[0, 'question']], look: [.7, 0], eyes: t > te ? 'lid' : undefined }), seatM({ keys: [[0, 'smug'], [tr, 'grin']], look: [-.6, 0] })] });
    ctx.restore(); },
  '7|The next morning, asked about staying with SpaceX,': x => { const { ctx, t, T, cam, solo, s } = x, v = camView({ cx: 965, cy: 515, k: 1.22 }, cam, 0, .15);   // ОБЩИЙ утренняя студия делового ТВ: Даниэла и Дарио на барных стульях по торцам стола, повёрнуты друг к другу (подпись BUSINESS TV · NOV 19 — ядро)
    ctx.save(); shake(ctx, cam);
    CN.scene(ctx, v, t, T, { solo, cast: [stoolN({ keys: [[0, 'smile']], look: [.7, -.1], L: { k: 1, to: [CN.CFG.seatL[0] + 60, CN.CFG.seatL[1] + 20] } }), stoolD({ keys: [[0, 'neutral']], look: [-.7, -.1], R: { k: 1, to: [CN.CFG.seatR[0] - 60, CN.CFG.seatR[1] + 20] } })] });
    ctx.restore(); },
  '7|Dario said they were "enjoying working with SpaceX."': x => { const { ctx, t, T, cam, solo, s } = x, v = camView(CN.views.dario, cam, .2, .5), te = W_(x, 'enjoying', s.snap ?? EV(x, 0, .9));   // КРУПНО Дарио на стуле: на «enjoying» кивает с улыбкой
    const nod = gauss(t, te + .15, .12) + .6 * gauss(t, te + .45, .1);
    ctx.save(); shake(ctx, cam);
    CN.scene(ctx, v, t, T, { solo, blur: 3, cast: [stoolD({ keys: [[0, 'neutral'], [te, 'smile']], look: [-.6, 0], tilt: .12 * nod, pose: { dy: 6 * nod } })] });
    ctx.restore(); },
  '7|And the man they all walked away from?': x => { const { ctx, t, T, cam, solo, s } = x, v = camView(AL.views.wide, cam, .3, .5), ta = W_(x, 'away', EV(x, 2, 1.06));   // ОБЩИЙ Альтман один у окна ночью, в руке телефон с тикером ANT; на «away» в стекле проступает его отражение
    const o = altO({ keys: [[0, 'neutral']], look: [.5, .5], R: { k: 1, to: [AA[0] + 40, AA[1] - 470 * fA] }, heldR: (c, P, sc) => PR.phone(c, P[0], P[1] - 40 * sc, 70 * sc, .08, tickerSmall), facing: 1 });
    ctx.save(); shake(ctx, cam);
    AL.scene(ctx, v, t, T, { solo, under: c => { if (!solo) AL.reflection(c, v, t, T, { ...o, C: C.AL, fs: fA, light: AL.CFG.light }, E.outCubic(clamp((t - ta) / .5))); }, cast: [o] });
    ctx.restore(); },
  "7|Sam Altman said he doesn't know if Anthropic's": x => { const { ctx, t, T, cam, solo, s } = x, v = camView(AL.views.cu, cam, .2, .3), tsf = W_(x, 'safe', EV(x, 1, 3.0));   // КРУПНО Альтман (подпись SAM ALTMAN — CEO, OPENAI — ядро); на «safe» хмурится
    ctx.save(); shake(ctx, cam);
    AL.scene(ctx, v, t, T, { solo, blur: 3, cast: [altO({ keys: [[0, 'calm'], [tsf, 'worried']], look: [-.3, .1] })] });
    ctx.restore(); },
  '7|OpenAI, he says, will go public "at some point."': x => { const { ctx, t, T, cam, solo, s } = x, tp = W_(x, 'point', s.snap ?? EV(x, 0, 3.0));   // ВСТАВКА телефон в руке Альтмана (серый рукав свитера): календарь; на «point» встаёт пустая дата SOMEDAY
    if (solo) return; const P = [W * .5, H * .95];
    ctx.save(); shake(ctx, cam); AL.scene(ctx, { cx: 1200, cy: 400, k: 2.2 }, t, T, { blur: 6 });
    sleeve(ctx, 'altman', P, [W * .9, H + 240], 5.4, (c, Q, k) => PR.phone(c, Q[0], Q[1] - 300, 330, -.05, calScreen(clamp((t - tp) / .35))));
    ctx.restore(); },
  '7|ALTMAN: Should we have kept them?': x => { const { ctx, t, T, cam, solo, s, d } = x, tw = s.whip?.t ?? d * .56, tm = W_(x, 'them', EV(x, 0, .62)), to = W_(x, 'ones', d * .75), wu = whipU(t, tw);   // СРЕДНИЙ Альтман и ассистентка: на «them» он кивает на телефон -> вип-пан на ASSISTANT: на «ones» пожимает плечами
    const fs2 = AL.fsAt(AS[1]), nod = gauss(t, tm + .15, .12), sh = E.outBack(clamp((t - to) / .25)) * (1 - E.inOutCubic(clamp((t - to - .5) / .3)));
    const v = lerpView(camView({ cx: AA[0], cy: 330, k: 1.9 }, { ...cam, dx: 0 }, .15, .3), camView({ cx: AS[0] + 20, cy: 330, k: 1.9 }, { ...cam, dx: 0 }, .15, .3), clamp(wu));
    ctx.save(); shake(ctx, cam);
    AL.scene(ctx, v, t, T, { solo, blur: 3, cast: [altO({ keys: [[0, 'worried']], look: [-.5, .4 + .4 * nod], tilt: .1 * nod, R: { k: 1, to: [AA[0] - 40, AA[1] - 470 * fA] }, heldR: (c, P, sc) => PR.phone(c, P[0], P[1] - 40 * sc, 70 * sc, -.08, tickerSmall) }),
      { C: C.AS, at: AS, sp: 'ASSISTANT', view: 'threeQuarter', facing: 1, keys: [[0, 'neutral']], look: [.6, 0], L: { k: sh, to: [AS[0] - 140 * fs2, AS[1] - 420 * fs2] }, R: { k: sh, to: [AS[0] + 140 * fs2, AS[1] - 420 * fs2] }, pose: { dy: -10 * sh } }] });
    ctx.restore(); },
  '7|ALTMAN: Either.': x => { const { ctx, t, T, cam, solo, s } = x, v = camView(AL.views.cu, cam, .2, .3), te = W_(x, 'Either', EV(x, 0, 0));   // КРУПНО Альтман на «Either» отворачивается — снова смотрит в окно (вид со спины 3/4)
    const turn = E.inOutCubic(clamp((t - te - .25) / .4));
    ctx.save(); shake(ctx, cam);
    AL.scene(ctx, v, t, T, { solo, blur: 3, cast: [altO({ keys: [[0, 'calm']], view: turn > .5 ? 'back' : 'threeQuarter', facing: turn > .5 ? 1 : -1, look: [-.3, 0], turn: turn > .5 ? 0 : -.4 * turn })] });
    ctx.restore(); },
  '7|Two exits from the same lab.': x => { const { ctx, t, T, cam, solo, s, d } = x, v = camView(O20.views.wide, cam, .3, .45), te = W_(x, 'exits', EV(x, 0, .18));   // ОБЩИЙ пустой офис OpenAI ночью: из двух дверей за кадром (слева и справа) на пол падают полосы света; на «exits» двери захлопываются одна за другой — полосы гаснут
    if (solo) return; ctx.save(); shake(ctx, cam); O20.office(ctx, v, t, T, {});
    [[-1, te + .05], [1, te + .45]].forEach(([sd, t0]) => { const k = 1 - E.inCubic(clamp((t - t0) / .18)); if (k <= 0) return; const x0 = sd < 0 ? 0 : W, g = ctx.createLinearGradient(x0, 0, x0 - sd * 900, 0);
      g.addColorStop(0, `rgba(255,236,190,${.45 * k})`); g.addColorStop(1, 'rgba(255,236,190,0)'); ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x0, H * .55); ctx.lineTo(x0 - sd * 900, H * .78); ctx.lineTo(x0 - sd * 900, H); ctx.lineTo(x0, H); ctx.closePath(); ctx.fill(); ctx.restore(); });
    ctx.restore(); },
  '7|In a gold rush, the miners make the headlines.': x => { const { ctx, t, T, cam, solo, s } = x, v = camView({ cx: 850, cy: 700, k: 1.45 }, cam, .3, .5), th = W_(x, 'headlines', s.snap ?? EV(x, 1, 1.84));   // ОБЩИЙ городок: двое старателей копают у реки; на «headlines» мимо пролетает газета GOLD! — старатели оборачиваются
    const dig = (ph) => .5 + .5 * Math.sin(t * 5 + ph), [m1, m2] = [GR.CFG.miner1, GR.CFG.miner2], f1 = fG(m1[1]), f2 = fG(m2[1]), u = clamp((t - th + .5) / 1.2);
    ctx.save(); shake(ctx, cam);
    GR.scene(ctx, v, t, T, { solo, cast: [
      { id: 'a', C: C.MI1, at: m1, view: 'threeQuarter', facing: 1, keys: [[0, 'neutral'], [th, 'wow']], look: t > th ? [.3, -.7] : [.4, .6], R: { k: 1, to: [m1[0] + 70, m1[1] - (380 + 120 * dig(0)) * f1] }, L: { k: 1, to: [m1[0] + 40, m1[1] - (250 + 120 * dig(0)) * f1] },
        heldR: (c, P, sc) => PB.shovel(c, P[0], P[1], sc, -.35) },
      { id: 'b', C: C.MI2, at: m2, view: 'threeQuarter', facing: -1, keys: [[0, 'neutral'], [th + .1, 'wow']], look: t > th ? [-.3, -.7] : [-.4, .6], R: { k: 1, to: [m2[0] - 60, m2[1] - (360 + 110 * dig(2)) * f2] }, L: { k: 1, to: [m2[0] - 30, m2[1] - (240 + 110 * dig(2)) * f2] },
        heldR: (c, P, sc) => PB.shovel(c, P[0], P[1], sc, .35) }],
      over: c => { if (u > 0 && u < 1 && !solo) { const P = toS(v, [lerp(1500, 300, u), 560 + Math.sin(u * 9) * 40]); PB.newspaper(c, P[0], P[1], 210 * v.k, Math.sin(u * 7) * .4, t, 'GOLD!'); } } });
    ctx.restore(); },
  '7|The people renting out the shovels make the money.': x => { const { ctx, t, T, cam, solo, s } = x, v = camView(GR.views.shop, cam, .25, .5), tm = W_(x, 'money', s.snap ?? EV(x, 1, 2.26));   // СРЕДНИЙ лавка лопат: человек в цилиндре отдаёт лопату старателю; на «money» пересыпает монеты из ладони в мешок у ног
    const S = GR.CFG.shop, B = GR.CFG.buyer, fS = fG(S[1]), fB = fG(B[1]), give = E.inOutCubic(clamp((t - .2) / .6)), pour = clamp((t - tm + .1) / .7), sack = [S[0] + 110, S[1] + 4];
    ctx.save(); shake(ctx, cam);
    GR.scene(ctx, v, t, T, { solo, over: c => { if (solo) return; const P = toS(v, sack); PB.coinSack(c, P[0], P[1], 90 * v.k, .3 + .7 * pour);
      if (pour > 0 && pour < 1) for (let i = 0; i < 6; i++) { const q = (pour * 3 + i / 6) % 1, Q = toS(v, [sack[0] - 10 + Math.sin(i * 2) * 6, lerp(S[1] - 470 * fS, sack[1] - 70, q)]); PB.coin(c, Q[0], Q[1], 7 * v.k, t * 12 + i); } }, cast: [
      { id: 's', C: C.SH, at: S, view: 'threeQuarter', facing: 1, keys: [[0, 'smug'], [tm, 'grin']], look: t > tm ? [.4, .7] : [.6, 0],
        R: { k: 1, to: t < tm - .3 ? [lerp(S[0] + 60, S[0] + 140, give), S[1] - 430 * fS] : [sack[0], S[1] - 470 * fS] } },
      { id: 'b', C: C.MI2, at: B, view: 'threeQuarter', facing: -1, keys: [[0, 'smile']], look: [-.6, 0], L: { k: 1, to: [lerp(B[0] - 160, B[0] - 70, give), B[1] - 430 * fB] }, heldL: give > .5 ? (c, P, sc) => PB.shovel(c, P[0], P[1], sc, .15) : null }] });
    ctx.restore(); },
};
// бирка CONTROL на ключе (во вставке): (x, y) — верх, k — масштаб, sw — качание
function controlTag(c, x, y, k, sw) { c.save(); c.translate(x, y); c.rotate(sw); c.strokeStyle = '#d8d0b8'; c.lineWidth = 2 * k; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, 16 * k); c.stroke();
  c.fillStyle = '#e8d8a8'; c.strokeStyle = '#141014'; c.lineWidth = 2.5 * k; c.beginPath(); c.roundRect(-34 * k, 16 * k, 68 * k, 36 * k, 5 * k); c.fill(); c.stroke();
  c.fillStyle = '#1c1a20'; c.font = `900 ${Math.round(15 * k)}px Bahnschrift, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('CONTROL', 0, 34 * k, 62 * k); c.restore(); }
// чек RENT (в руке Дарио, уходит в конверт)
function rentCheck(c, x, y, w) { const h = w * .45; c.save(); c.translate(x, y); c.fillStyle = '#e8f0dc'; c.strokeStyle = '#141014'; c.lineWidth = w * .02; c.fillRect(-w / 2, -h / 2, w, h); c.strokeRect(-w / 2, -h / 2, w, h);
  c.fillStyle = '#2a5a3a'; c.font = `900 ${Math.round(h * .38)}px Bahnschrift, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('RENT', 0, -h * .08, w * .8); c.fillStyle = 'rgba(40,60,40,.5)'; c.fillRect(-w * .4, h * .22, w * .8, h * .06); c.restore(); }
export const OVER = {
};
// надписи — на самих вещах (стул RESERVED, связка COLOSSUS, бирка CONTROL, чек RENT, лупа, экран-задник, календарь телефона, газета, уведомление)
export const SKIP_PROPS = { "7|He's the landlord.": /COLOSSUS/, '7|The founders keep control.': /CONTROL/, '7|DANIELA: The one who called us evil?': /RENT/, '7|No one set off his evil detector.': /EVIL|OK/,
  '7|INTERVIEWER: Just like that?': /MONTHS/, '7|OpenAI, he says, will go public "at some point."': /SOMEDAY/, '7|In a gold rush, the miners make the headlines.': /GOLD/, "7|So here's the last question.": /PAYMENT/ };
export const FLASH = {};
