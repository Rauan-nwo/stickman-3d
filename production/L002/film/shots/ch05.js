// film/shots/ch05.js — постановка гл. 5 «The Machine in Memphis» (исполнитель B). Ключ плана — 'глава|начало текста' (film/keys.js).
// Рисовальщик плана: x => {...}, x = { ctx, s, t, d, T, cam, camAt, solo, API }. Время — только слова (W_/W0), s.snap, s.ev (EV), s.whip.
// Локации: L15 завод снаружи (colossus_ext), L16 зал внутри (colossus_int), L03 кабинет ведущего (host), L23 стадион, L17 SpaceX, L04 Starbase,
//   L18 переговорная; L09/L10 — локации исполнителя A (ставятся после его строки «// ГОТОВО»). 3D-планы — clips3d/scenes3d.js (3D-агент).
import { clamp, lerp, E } from 'engine';
import { W, H, camView, toS, lerpView, cover, glowSpot, sleeveIn, soft } from '../staging/common.js';
import * as CX from '../staging/colossus_ext.js';
import * as CI from '../staging/colossus_int.js';
import * as HO from '../staging/host.js';
import * as SB from '../staging/starbase.js';
import * as ST from '../staging/stadium.js';
import * as SX from '../staging/spacex.js';
import * as MR from '../staging/meeting.js';
import * as XA from '../staging/xai.js';
import * as AN from '../staging/ant.js';
import * as PA from '../props_A.js';
import * as PR from '../props.js';
import * as PB from '../props_B.js';
import * as CB from '../chars_B.js';
import { grokDraw, musk, boardMember, dario, daniela } from '../chars_L2.js';
import * as CA from '../chars_A.js';
import { speaking } from '../words.js';
import { gait } from 'engine/chars/gaits.js';
import { inOutExpo, gauss, env, W_, W0, EV, shake, whipU, WHIP_DUR } from './common.js';

const C = { N1: CB.neighbor(), N2: CB.neighbor2(), P1: CB.protester(), P2: CB.protester(), LW: CB.suitLawyer(), J: CB.jensenB(), G: CB.guard(),
  PL: [CB.player(), CB.player(), CB.player()], CO: CA.coach(), US: CB.usher(), A1: CB.accountant(), A2: CB.accountant2(), BM: boardMember(), M: musk() };
const JEN = [700, 775];
C.DAR = dario(); C.DAN = daniela(); C.ENG = CA.engineer(); C.ENG2 = CA.engineer2(); C.MX = musk();
// L10 офис xAI (локация исполнителя A, staging/xai.js): кубик Grok на столе (рот — на словах GROK), бумажная корона, капля пота; Маск у стола; инженеры в креслах
const grokTalk = T => (T != null && speaking('GROK', T) ? .5 + .5 * Math.abs(Math.sin(T * 16)) : 0);
const cube = (v, o = {}) => ({ y: 900, draw: c => { const [x, y, s] = XA.CFG.cube, P = toS(v, [x, y]); PA.grokCube(c, P[0], P[1], s * v.k, { ...o, talk: grokTalk(o.T) });
  if (o.crown != null) PB.paperCrown(c, P[0] + 6 * v.k, P[1] - s * 2.3 * v.k, s * 1.9 * v.k, o.crown);
  if (o.sweat > 0) { const D = [P[0] + s * 1.15 * v.k, P[1] - s * 1.5 * v.k + 20 * v.k * o.sweat]; c.save(); c.globalAlpha = Math.min(1, o.sweat); c.fillStyle = '#9fd0ff'; c.strokeStyle = '#141014'; c.lineWidth = 2 * v.k;
    c.beginPath(); c.moveTo(D[0], D[1] - 12 * v.k); c.quadraticCurveTo(D[0] + 8 * v.k, D[1], D[0], D[1] + 6 * v.k); c.quadraticCurveTo(D[0] - 8 * v.k, D[1], D[0], D[1] - 12 * v.k); c.fill(); c.stroke(); c.restore(); } } });
const muskX = o => ({ C: C.MX, at: XA.CFG.muskAt, fs: XA.CFG.muskFs, y: XA.CFG.muskY, sp: 'MUSK', view: 'threeQuarter', facing: -1, light: XA.CFG.lightR, shadow: false, ...o });
const typing = (t, P, ph = 0) => [P[0] + 12 * Math.sin(t * 17 + ph), P[1] - 4 * Math.abs(Math.sin(t * 23 + ph))];
const engX = (side, o = {}) => side === 'L' ? { C: C.ENG, at: XA.CFG.seatL, pin: 'seat', stance: 'sitR', view: 'threeQuarter', facing: 1, sp: 'ENGINEER', light: XA.CFG.lightL, keys: [[0, 'neutral']], look: [.5, -.2], ...o }
  : { C: C.ENG2, at: XA.CFG.seatR, pin: 'seat', stance: 'sitL', view: 'threeQuarter', facing: -1, sp: 'ENGINEER 2', light: XA.CFG.lightR, keys: [[0, 'neutral']], look: [-.5, -.2], ...o };
// экран ноутбука: ночной завод в Мемфисе (кадр плейта L15)
const memphisScreen = (q, w, h) => { const a = CX.A(); if (a) q.drawImage(a.plate, 250, 150, 1500, 850, 0, 0, w, h); q.fillStyle = 'rgba(0,0,0,.6)'; q.fillRect(0, h * .78, w, h * .22); q.fillStyle = '#f0e6cc'; q.font = `800 ${Math.round(h * .13)}px 'Courier New', monospace`; q.textAlign = 'left'; q.textBaseline = 'middle'; q.fillText('MEMPHIS, TN', w * .05, h * .89); };                                  // Дженсен в проходе L16 (ступни): у левой стойки
// ведомость на столе (графа REVENUE пустая, COSTS заполнена)
const ledger = (c, v, P) => PB.flatDoc(c, v, P, 210, { title: 'Q4 LEDGER', lines: 0, rows: [['REVENUE', '—'], ['', ''], ['COSTS', '$$$$', '#b0302a'], ['CHIPS', '$$$', '#b0302a'], ['POWER', '$$', '#b0302a']] });
// ACCOUNTANT 2: на «Coming» поднимает запястье и смотрит на часы
const watcher = (A2, f, t, tc) => { const k = E.inOutCubic(clamp((t - tc + .35) / .3)); return { id: 'a2', C: C.A2, at: A2, sp: 'ACCOUNTANT 2', view: 'threeQuarter', facing: -1, light: SX.LIGHT_R,
  keys: [[0, 'smile'], [tc, 'calm']], look: k > .5 ? [-.4, .7] : [-.6, 0], L: { k, to: [A2[0] - 50, A2[1] - 560 * f] }, heldL: k > .2 ? (c, P, sc) => PB.wristWatch(c, P, sc) : null }; };
// маскот-кубик Grok на пустой трибуне (кресло нижнего яруса): wave — машет флажком, fall 0..1 — падает с кресла за спинки ряда
function mascot(ctx, v, t, o = {}) { const [x, y] = ST.CFG.mascotSeat, P = toS(v, [x, y]), s = 22 * v.k, f = o.fall || 0, seatY = toS(v, [x, y + 14])[1];
  ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, seatY); ctx.clip(); ctx.translate(P[0] + 10 * s * f, P[1] + 60 * s * E.inCubic(f)); ctx.rotate(1.4 * f);
  if (o.wave) { const a = -1.1 + .5 * Math.sin(t * 9); ctx.strokeStyle = '#0c0c10'; ctx.lineWidth = s * .14; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(s * 1.0, -s * .1); ctx.lineTo(s * 1.0 + Math.cos(a) * s * 1.1, -s * .1 + Math.sin(a) * s * 1.1); ctx.stroke();
    const tip = [s * 1.0 + Math.cos(a) * s * 1.1, -s * .1 + Math.sin(a) * s * 1.1]; ctx.fillStyle = '#e8f0ff'; ctx.beginPath(); ctx.moveTo(...tip); ctx.lineTo(tip[0] + s * .9, tip[1] + s * .2); ctx.lineTo(tip[0] + s * .1, tip[1] + s * .6); ctx.closePath(); ctx.fill(); }
  grokDraw(ctx, s, { expr: f > 0 ? 'worried' : 'grin', t }); ctx.fillStyle = '#c8312b'; ctx.fillRect(-s, s * .62, s * 2, s * .22);   // шарф болельщика
  ctx.restore(); }
// штамп в кисти: ручка-грибок над кистью, подошва под ней
const rubberStamp = (c, P, sc) => { c.save(); c.fillStyle = '#5a3a24'; c.strokeStyle = '#141014'; c.lineWidth = 3 * sc; c.beginPath(); c.arc(P[0], P[1] - 22 * sc, 16 * sc, 0, 7); c.fill(); c.stroke();
  c.fillStyle = '#2a2a30'; c.fillRect(P[0] - 30 * sc, P[1] + 8 * sc, 60 * sc, 14 * sc); c.strokeRect(P[0] - 30 * sc, P[1] + 8 * sc, 60 * sc, 14 * sc); c.fillStyle = '#c8231f'; c.fillRect(P[0] - 28 * sc, P[1] + 20 * sc, 56 * sc, 5 * sc); c.restore(); };
// экран телефона: набор поста (n — сколько символов набрано)
const typeScreen = n => (q, w, h) => { q.fillStyle = '#121822'; q.fillRect(0, 0, w, h); q.fillStyle = '#e8ecf2'; q.font = `800 ${Math.round(w * .08)}px sans-serif`; q.textAlign = 'left'; q.textBaseline = 'alphabetic'; q.fillText('New post', w * .08, h * .1);
  q.fillStyle = 'rgba(200,214,232,.85)'; const L = Math.floor(n); for (let i = 0; i < 5; i++) { const ln = Math.max(0, Math.min(1, (L - i * 8) / 8)); if (ln > 0) q.fillRect(w * .08, h * (.2 + i * .07), w * .8 * ln, h * .028); }
  q.fillStyle = '#3a8ee8'; q.beginPath(); q.roundRect(w * .55, h * .86, w * .38, h * .07, h * .03); q.fill(); q.fillStyle = '#fff'; q.font = `800 ${Math.round(w * .07)}px sans-serif`; q.fillText('Post', w * .64, h * .91); };
const fsN = CX.fsAt(985), N1 = CX.CFG.neighbor, N2 = CX.CFG.neighbor2;
const headOf = (at, fs) => [at[0], at[1] - 712 * fs];
// соседи у забора повёрнуты друг к другу (3/4), смотрят то друг на друга, то на завод
const nb1 = o => ({ id: 'n1', C: C.N1, at: N1, sp: 'NEIGHBOR', view: 'threeQuarter', facing: 1, ...o });
const nb2 = o => ({ id: 'n2', C: C.N2, at: N2, sp: 'NEIGHBOR 2', view: 'threeQuarter', facing: -1, ...o });
// пожимает плечами: кисти в стороны ладонями вверх, плечи вверх
const shrug = (at, fs, k, side = 1) => ({ L: { k, to: [at[0] - 150 * fs, at[1] - 420 * fs] }, R: { k, to: [at[0] + 150 * fs, at[1] - 420 * fs] }, pose: { dy: -12 * k }, tilt: .08 * k * side });
// закрывает уши: кисти к вискам
const ears = (at, fs, k) => ({ L: { k, to: [at[0] - 112 * fs, at[1] - 700 * fs] }, R: { k, to: [at[0] + 112 * fs, at[1] - 700 * fs] } });
// сетка забора дрожит: полоса плейта забора со сдвигом (локально, без изменения яркости кадра)
const fenceShake = (ctx, v, u) => { if (u <= 0 || u > .9) return; const a = CX.A(); if (!a) return; const amp = 5 * Math.exp(-u * 4) * Math.sin(u * 70), P0 = toS(v, [0, 640]), P1 = toS(v, [W, 915]);
  ctx.save(); ctx.beginPath(); ctx.rect(P0[0], P0[1], P1[0] - P0[0], P1[1] - P0[1]); ctx.clip(); ctx.drawImage(a.plate, 0, 640, W, 275, P0[0] + amp * v.k, P0[1] + amp * .4 * v.k, P1[0] - P0[0], P1[1] - P0[1]); ctx.restore(); };

export const SHOTS = {
  '5|Colossus was built to train Grok.': x => { const { ctx, t, T, cam, solo, s } = x, v = camView({ cx: 1180, cy: 470, k: 1.35 }, cam, .3, .5), tg = W_(x, 'Grok', s.snap ?? EV(x, 0, 1.38));   // ОБЩИЙ завод: на «Grok» на освещённой стене корпуса проступает кубик Grok (проекция на стене)
    if (solo) return; const k = E.outCubic(clamp((t - tg + .05) / .4));
    ctx.save(); shake(ctx, cam); CX.factory(ctx, v, t, {});
    if (k > 0) { const P = toS(v, CX.CFG.wall), sz = 62 * v.k; ctx.save(); ctx.globalAlpha = k * .92; ctx.translate(P[0], P[1]); grokDraw(ctx, sz, { expr: 'grin', t, look: [-.3, .2] }); ctx.restore();
      glowSpot(ctx, P[0], P[1] + 40 * v.k, 220 * v.k, '200,230,255', .3 * k * Math.exp(-(t - tg) * 2)); }
    ctx.restore(); },
  '5|And to power it fast, xAI ran gas turbines right': x => { const { ctx, t, T, cam, solo, s } = x, v = camView(CX.views.turb, cam, .3, .5), tt = W_(x, 'turbines', s.snap ?? EV(x, 0, 2.6));   // СРЕДНИЙ ряд турбин: на «turbines» турбины выдыхают жар — клубы пара, марево над корпусами
    if (solo) return; const k = E.outCubic(clamp((t - tt) / .5));
    ctx.save(); shake(ctx, cam); CX.factory(ctx, v, t, { puff: tt }); CX.haze(ctx, v, t, .35 + .65 * k);
    for (let j = 0; j < 4; j++) CX.roar(ctx, v, t - tt - j * .08, j, .8);
    ctx.restore(); },
  "5|NEIGHBOR: What's that hum?": x => { const { ctx, t, T, cam, solo, s, d } = x, tw = s.whip?.t ?? d * .45, th = W_(x, 'hum', EV(x, 1, .48)), ta = W_(x, 'apparently', d * .7), wu = whipU(t, tw);   // СРЕДНИЙ соседи у забора: двое у сетки, повёрнуты друг к другу; на «hum» сетка дрожит -> вип-пан на NEIGHBOR 2: на «apparently» пожимает плечами
    const va = camView({ cx: N1[0] + 20, cy: 820, k: 2.6 }, { ...cam, dx: 0 }, .2, .3), vb = camView({ cx: N2[0] - 20, cy: 820, k: 2.6 }, { ...cam, dx: 0 }, .2, .3), v = lerpView(va, vb, clamp(wu));
    const sh = E.outBack(clamp((t - ta) / .25)) * (1 - E.inOutCubic(clamp((t - ta - .6) / .3)));
    ctx.save(); shake(ctx, cam);
    CX.scene(ctx, v, t, T, { solo, under: (c, vv) => fenceShake(c, vv, t - th), cast: [
      nb1({ keys: [[0, 'neutral'], [th, 'shock']], look: t < th ? [.6, 0] : [.3, -.6] }),
      nb2({ keys: [[0, 'neutral']], look: t < tw ? [-.7, -.4] : [-.6, 0], ...shrug(N2, fsN, sh, -1) })] });
    ctx.restore(); },
  '5|NEIGHBOR: Can it be quieter?': x => { const { ctx, t, T, cam, solo, s, d } = x, tw = s.whip?.t ?? d * .45, tq = W_(x, 'quieter', EV(x, 0, .48)), tf = W_(x, 'future', d * .75), wu = whipU(t, tw);   // КРУПНО соседка затыкает уши на «quieter» -> вип-пан на NEIGHBOR 2: на «future» турбина за ним ревёт, из корпуса — клуб пара
    const hA = headOf(N1, fsN), hB = headOf(N2, fsN), va = camView({ cx: hA[0] + 30, cy: hA[1] + 40, k: 4.2 }, { ...cam, dx: 0 }, .15, .3), vb = camView({ cx: hB[0] - 60, cy: hB[1] - 60, k: 3.2 }, { ...cam, dx: 0 }, .15, .3), v = lerpView(va, vb, clamp(wu));
    const ek = E.outBack(clamp((t - tq + .1) / .3));
    ctx.save(); shake(ctx, cam);
    CX.scene(ctx, v, t, T, { solo, blur: 3, puff: tf, under: (c, vv) => { CX.haze(c, vv, t, .4); CX.roar(c, vv, t - tf, 3, .9, 210); CX.roar(c, vv, t - tf - .1, 2, .8, 200); }, cast: [
      nb1({ keys: [[0, 'neutral'], [tq, 'nervous']], look: [.4, -.2], ...ears(N1, fsN, ek) }),
      nb2({ keys: [[0, 'neutral'], [tf + .05, 'shock']], look: t < tf ? [-.7, 0] : [-.4, -.7] })] });
    ctx.restore(); },
  '5|The NAACP went to court over the turbines at the': x => { const { ctx, t, T, cam, solo, s } = x, v = camView({ cx: 920, cy: 800, k: 2.05 }, cam, .3, .4), tc = W_(x, 'court', s.snap ?? EV(x, 2, 1.5));   // ОБЩИЙ протест у забора: плакаты CLEAN AIR; юрист в костюме протягивает иск «COMPLAINT» соседке; на «court» она поднимает его над головой; подпись NAACP v. xAI — ядро
    const f = CX.fsAt(1010), up = E.inOutCubic(clamp((t - tc + .1) / .4)), give = E.inOutCubic(clamp(t / Math.max(.3, tc - .3)));
    const LWa = [930, 1010], NBa = [1080, 1010], P1a = [560, 1000], P2a = [1270, 990];
    const hand = [lerp(LWa[0] + 120 * f, NBa[0] - 110 * f, give), lerp(LWa[1] - 430 * f, NBa[1] - 470 * f, give)], held = t < tc - .1;
    const up2 = up > 0 && !held ? [NBa[0] - 30 * f, lerp(NBa[1] - 470 * f, NBa[1] - 900 * f, up)] : null;
    const doc = (c, P, sc) => PB.paper(c, P[0] + 40 * sc, P[1] - 40 * sc, 150 * sc, .05, { title: 'COMPLAINT', sub: 'NAACP v. xAI', lines: 5, tsize: 70 });
    ctx.save(); shake(ctx, cam);
    CX.scene(ctx, v, t, T, { solo, cast: [
      { id: 'p1', C: C.P1, at: P1a, view: 'threeQuarter', facing: 1, keys: [[0, 'neutral']], look: [.5, -.4], R: { k: 1, to: [P1a[0] + 50 * f, P1a[1] - 520 * f] }, L: { k: 1, to: [P1a[0] - 10 * f, P1a[1] - 380 * f] },
        heldR: (c, P, sc) => PB.sign(c, P[0], P[1] + 40 * sc, sc * 1.1, 'CLEAN\nAIR', -.04) },
      { id: 'p2', C: C.P2, at: P2a, view: 'threeQuarter', facing: -1, keys: [[0, 'neutral']], look: [-.5, -.4], L: { k: 1, to: [P2a[0] - 50 * f, P2a[1] - 520 * f] },
        heldL: (c, P, sc) => PB.sign(c, P[0], P[1] + 40 * sc, sc * 1.1, 'LET US\nBREATHE', .05, '#e8f0e0') },
      { id: 'lw', C: C.LW, at: LWa, view: 'threeQuarter', facing: 1, keys: [[0, 'neutral']], look: [.6, -.1], R: { k: held ? 1 : 1 - E.inOutCubic(clamp((t - tc + .1) / .3)), to: hand }, heldR: held ? doc : null },
      { id: 'nb', C: C.N1, at: NBa, view: 'threeQuarter', facing: -1, keys: [[0, 'neutral'], [tc, 'smile']], look: [-.5, up > .5 ? -.8 : 0], L: { k: held ? give * .8 : 1, to: up2 || hand }, heldL: held ? null : doc }] });
    ctx.restore(); },
  '5|Yes, that Nvidia.': x => { const { ctx, t, T, cam, solo, s } = x, v = camView({ cx: 1750, cy: 520, k: 2.6 }, cam, .2, .6), tn = W_(x, 'Nvidia', s.snap ?? EV(x, 0, .76));   // ВСТАВКА чип: модуль с зелёной полосой в слоте стойки; на «Nvidia» загорается индикатор, полоса вспыхивает
    if (solo) return; const k = E.outCubic(clamp((t - tn) / .25)), z = 1 + (cam.z - 1) * .6;
    ctx.save(); shake(ctx, cam); CI.scene(ctx, v, t, T, { blur: 6 }); ctx.fillStyle = 'rgba(4,10,12,.45)'; ctx.fillRect(0, 0, W, H);
    ctx.translate(W / 2, H / 2); ctx.scale(z, z); ctx.translate(-W / 2, -H / 2);
    ctx.fillStyle = '#0c1014'; ctx.fillRect(W / 2 - 640, H / 2 - 260, 1280, 560); ctx.strokeStyle = '#2a3036'; ctx.lineWidth = 10; ctx.strokeRect(W / 2 - 640, H / 2 - 260, 1280, 560);   // слот стойки
    for (const dy of [-330, 360]) { ctx.fillStyle = '#1a2026'; ctx.fillRect(W / 2 - 640, H / 2 + dy - 40, 1280, 60); for (let i = 0; i < 9; i++) { ctx.fillStyle = 'rgba(90,255,140,.8)'; ctx.beginPath(); ctx.arc(W / 2 - 560 + i * 140, H / 2 + dy - 10, 7, 0, 7); ctx.fill(); } }
    PB.chip(ctx, W / 2, H / 2 + 20, 1100, { glow: .15 + .85 * k });
    if (k > 0) { glowSpot(ctx, W / 2, H / 2 + 120, 700, '118,185,0', .35 * k * Math.exp(-(t - tn) * 1.5)); glowSpot(ctx, W / 2 + 458, H / 2 - 182, 120, '110,255,160', .7 * k); }
    ctx.restore(); },
  "5|That's another story. We told it last time.": x => { const { ctx, t, cam, solo, s } = x, tt = W_(x, 'time', s.snap ?? EV(x, 0, 2.12));   // ВСТАВКА сейф ведущего приоткрыт: внутри латунный ключ из прошлой серии; на «time» по нему пробегает блик
    if (solo) return; const z = 1 + (cam.z - 1) * .6;
    ctx.save(); shake(ctx, cam); ctx.translate(1010, 700); ctx.scale(z, z); ctx.translate(-1010, -700);
    HO.safeInside(ctx, t, { key: { glint: gauss(t, tt + .12, .2) } }); HO.safeDoor(ctx, .44, 0);
    ctx.restore(); },
  '5|JENSEN: Nice chips.': x => { const { ctx, t, T, cam, solo, s, d } = x, tw = s.whip?.t ?? d * .55, tc = W_(x, 'chips', EV(x, 0, .22)), ts = W_(x, 'sir', d * .8), wu = whipU(t, tw);   // КРУПНО Дженсен у стойки: на «chips» стучит костяшкой по стойке -> вип-пан на GUARD рядом; на «sir» охранник светит фонарём на бейдж CEO в руке Дженсена
    const J = JEN, G = [930, 785], fj = CI.fsAt(J[1]), fg = CI.fsAt(G[1]), knock = E.outCubic(clamp((t - tc + .3) / .25)), tap = t > tc ? 10 * Math.abs(Math.sin((t - tc) * 22)) * Math.exp(-(t - tc) * 4) : 0;
    const BADGE = [J[0] + 40, J[1] - 470 * fj], bk = clamp((t - ts + .1) / .12);
    const va = camView({ cx: J[0] - 20, cy: J[1] - 270, k: 3.0 }, { ...cam, dx: 0 }, .15, .3), vb = camView({ cx: 830, cy: 560, k: 2.4 }, { ...cam, dx: 0 }, .15, .3), v = lerpView(va, vb, clamp(wu));
    ctx.save(); shake(ctx, cam);
    CI.scene(ctx, v, t, T, { solo, blur: 3, cast: [
      { id: 'j', C: C.J, at: J, sp: 'JENSEN', view: 'threeQuarter', facing: -1, keys: [[0, 'smile']], look: t < tw ? [-.7, -.1] : [.7, 0],
        L: { k: knock, to: [618 + tap, 560] }, R: { k: 1, to: BADGE }, heldR: (c, P, sc) => PB.badge(c, P[0], P[1] - 26 * sc, 60 * sc, -.08) },
      { id: 'g', C: C.G, at: G, sp: 'GUARD', view: 'threeQuarter', facing: -1, keys: [[0, 'stone']], look: [-.8, .2], R: { k: 1, to: [G[0] - 70 * fg, G[1] - 430 * fg] },
        heldR: (c, P, sc) => { const B = toS(v, BADGE); PB.flashlight(c, P[0], P[1], sc * 1.4, Math.atan2(B[1] - P[1], B[0] - P[0]), bk, Math.hypot(B[0] - P[0], B[1] - P[1]) / (sc * 1.4) + 40); } }] });
    if (!solo && bk > 0) { const B = toS(v, BADGE); glowSpot(ctx, B[0], B[1] - 10 * v.k, 70 * v.k, '255,246,210', .55 * bk); }
    ctx.restore(); },
  '5|JENSEN: Not anymore.': x => { const { ctx, t, T, cam, solo, s } = x, ta = W_(x, 'anymore', s.snap ?? EV(x, 0, .24)), J = JEN, fj = CI.fsAt(J[1]);   // СРЕДНИЙ Дженсен улыбается: на «anymore» прячет бейдж CEO в карман кожанки
    const v = camView({ cx: JEN[0] + 20, cy: 560, k: 2.3 }, cam, .25, .5), u = E.inOutCubic(clamp((t - ta) / .35)), hand = [lerp(J[0] + 40, J[0] + 52, u), lerp(J[1] - 470 * fj, J[1] - 330 * fj, u)], gone = clamp((u - .8) / .2);
    ctx.save(); shake(ctx, cam);
    CI.scene(ctx, v, t, T, { solo, cast: [{ id: 'j', C: C.J, at: J, sp: 'JENSEN', view: 'threeQuarter', facing: 1, keys: [[0, 'smile'], [ta + .2, 'grin']], look: [.3, .1], R: { k: 1, to: hand },
      heldR: gone >= 1 ? null : (c, P, sc) => { c.save(); c.beginPath(); c.rect(0, 0, W, P[1] + 30 * sc * (1 - gone)); c.clip(); PB.badge(c, P[0], P[1] - 26 * sc + 40 * sc * gone, 60 * sc, -.08 + .3 * u); c.restore(); } }] });
    ctx.restore(); },
  '5|CHIP: Another question. CHIP 2: Another bill.': x => { const { ctx, t, T, cam, solo, s, d } = x, tw = s.whip?.t ?? d * .5, tb = W_(x, 'bill', d * .7), wu = whipU(t, tw);   // СВЕРХКРУПНО два чипа в слотах стойки с глазами: CHIP говорит -> вип-пан на CHIP 2; на «bill» он косится вниз, с тревогой
    if (solo) return; const pan = W * .92 * clamp(wu), z = 1 + (cam.z - 1) * .5, tk = sp => speaking(sp, T) ? .45 + .45 * Math.abs(Math.sin(T * 17)) : 0;
    ctx.save(); shake(ctx, cam); CI.scene(ctx, { cx: 1638, cy: 520, k: 3 }, t, T, { blur: 6 }); ctx.fillStyle = 'rgba(4,10,12,.55)'; ctx.fillRect(0, 0, W, H);
    ctx.translate(W / 2, H / 2); ctx.scale(z, z); ctx.translate(-W / 2 - pan, -H / 2);
    ctx.fillStyle = '#0c1014'; ctx.fillRect(-200, H / 2 - 240, W * 2.4, 520); ctx.fillStyle = '#1a2026'; ctx.fillRect(-200, H / 2 - 300, W * 2.4, 60); ctx.fillRect(-200, H / 2 + 280, W * 2.4, 60);
    for (let i = 0; i < 26; i++) { ctx.fillStyle = 'rgba(90,255,140,.7)'; ctx.beginPath(); ctx.arc(-100 + i * 160, H / 2 - 270, 6, 0, 7); ctx.fill(); }
    PB.chip(ctx, W / 2, H / 2 + 20, 1000, { eyes: true, look: t < tw ? [.3, .1] : [.9, 0], talk: tk('CHIP'), blink: (t % 2.3) < .1 });
    PB.chip(ctx, W / 2 + W * .92, H / 2 + 20, 1000, { eyes: true, look: t < tb ? [-.8, 0] : [-.2, .9], talk: tk('CHIP 2'), blink: ((t + 1) % 2.7) < .1 });
    ctx.restore(); },
  '5|Now picture it like this.': x => { const { ctx, t, T, cam, solo, s } = x, v = camView(ST.views.wide, cam, .3, .5), tp = W_(x, 'picture', EV(x, 0, .14));   // ОБЩИЙ пустой стадион: на «picture» прожекторы включаются по одному (до слова погашены)
    if (solo) return; ctx.save(); shake(ctx, cam); ST.scene(ctx, v, t, T, {}); ST.floods(ctx, v, [0, 1, 2, 3].map(i => E.outCubic(clamp((t - tp - i * .16) / .06)))); ctx.restore(); },
  '5|You build the biggest stadium in the world for': x => { const { ctx, t, T, cam, solo, s } = x, v = camView({ cx: 900, cy: 600, k: 1.7 }, cam, .3, .5), tb = W_(x, 'biggest', EV(x, 0, .58)), tt = W_(x, 'team', EV(x, 1, 2.48));   // СРЕДНИЙ поле: на «biggest» на табло ценник «$$$$»; на «team» на поле выбегает команда в майках GROK
    const run = i => { const at = [-120 + (t - tt) * 1300 - i * 230, 905 - i * 8], ph = (t - tt) * 2.6 + i * .37; return { id: 'pl' + i, C: C.PL[i], at, view: 'side', facing: 1, keys: [[0, 'grin']], pose: { legs: gait(C.PL[i], 'run', ph, { view: 'side', facing: 1 }).legs } }; };
    ctx.save(); shake(ctx, cam);
    ST.scene(ctx, v, t, T, { solo, under: c => ST.board(c, v, '$$$$', clamp((t - tb) / .15)), cast: t > tt ? [0, 1, 2].map(run) : [] });
    ctx.restore(); },
  "5|And your team can't sell enough tickets.": x => { const { ctx, t, T, cam, solo, s } = x, v = camView({ cx: 560, cy: 760, k: 2.0 }, cam, .25, .5), tk = W_(x, 'tickets', s.snap ?? EV(x, 1, 1.24));   // ВСТАВКА пустая касса TICKETS у бровки (окошко пустое); на «tickets» мимо катится перекати-поле
    if (solo) return; ctx.save(); shake(ctx, cam); ST.scene(ctx, v, t, T, { blur: 3 });
    const B = toS(v, [470, 990]); PB.booth(ctx, B[0], B[1], 300 * v.k);
    if (t > tk - .5) { const u = t - tk + .5, P = toS(v, [1000 - u * 420, 975 - Math.abs(Math.sin(u * 7)) * 22]); PB.tumbleweed(ctx, P[0], P[1] - 30 * v.k, 70 * v.k, -u * 6); }
    ctx.restore(); },
  '5|COACH: Full house tonight?': x => { const { ctx, t, T, cam, solo, s, d } = x, tw = s.whip?.t ?? d * .5, tn = W_(x, 'tonight', EV(x, 0, .44)), tm = W_(x, 'mascot', d * .75), wu = whipU(t, tw);   // КРУПНО тренер: на «tonight» оглядывает пустые трибуны -> вип-пан на USHER; на «mascot» на трибуне за ней машет единственный болельщик — маскот-кубик Grok
    const CO = ST.CFG.coach, US = ST.CFG.usher, fc = ST.fsAt(905), look = t < tn ? [.5, -.2] : [Math.sin((t - tn) * 3) * .9, -.6];
    const va = camView({ cx: CO[0] + 20, cy: CO[1] - 220, k: 3.4 }, { ...cam, dx: 0 }, .15, .3), vb = camView({ cx: 1180, cy: 700, k: 3.0 }, { ...cam, dx: 0 }, .15, .3), v = lerpView(va, vb, clamp(wu));
    ctx.save(); shake(ctx, cam);
    ST.scene(ctx, v, t, T, { solo, under: c => mascot(c, v, t, { wave: t > tm ? 1 : 0 }), cast: [
      { id: 'c', C: C.CO, at: CO, sp: 'COACH', view: 'threeQuarter', facing: 1, keys: [[0, 'neutral'], [tn, 'question']], look },
      { id: 'u', C: C.US, at: US, sp: 'USHER', view: 'threeQuarter', facing: -1, keys: [[0, 'smile']], look: t < tm ? [-.6, 0] : [.5, -.5], R: { k: E.outCubic(clamp((t - tm + .1) / .3)), to: [US[0] + 120 * fc, US[1] - 640 * fc] } }] });
    ctx.restore(); },
  '5|COACH: Whose mascot?': x => { const { ctx, t, T, cam, solo, s, d } = x, tw = s.whip?.t ?? d * .5, to = W_(x, 'Ours', d * .6), wu = whipU(t, tw);   // ОБЩИЙ тренер -> вип-пан на USHER: на «Ours» маскот-кубик на трибуне за ними падает с кресла
    const CO = ST.CFG.coach, US = ST.CFG.usher;
    const va = camView({ cx: 820, cy: 700, k: 2.2 }, { ...cam, dx: 0 }, .15, .3), vb = camView({ cx: 1150, cy: 700, k: 2.2 }, { ...cam, dx: 0 }, .15, .3), v = lerpView(va, vb, clamp(wu));
    ctx.save(); shake(ctx, cam);
    ST.scene(ctx, v, t, T, { solo, under: c => mascot(c, v, t, { fall: clamp((t - to) / .45), wave: t < to ? 1 : 0 }), cast: [
      { id: 'c', C: C.CO, at: CO, sp: 'COACH', view: 'threeQuarter', facing: 1, keys: [[0, 'question']], look: [.7, -.3] },
      { id: 'u', C: C.US, at: US, sp: 'USHER', view: 'threeQuarter', facing: -1, keys: [[0, 'smile'], [to + .3, 'worried']], look: t < to ? [-.6, 0] : [.5, -.4] }] });
    ctx.restore(); },
  '5|ACCOUNTANT: Revenue?': x => { const { ctx, t, T, cam, solo, s, d } = x, tw = s.whip?.t ?? d * .6, wu = whipU(t, tw), tc = W_(x, 'Coming', d * .8);   // СРЕДНИЙ двое бухгалтеров у стола: ACCOUNTANT ведёт пальцем по пустой графе REVENUE в ведомости -> вип-пан на ACCOUNTANT 2: на «Coming» смотрит на часы
    const A1 = SX.CFG.R1, A2 = SX.CFG.R2, f = SX.fsAt(830), slide = E.inOutCubic(clamp(t / .9));
    const va = camView({ cx: 1340, cy: 640, k: 2.3 }, { ...cam, dx: 0 }, .15, .3), vb = camView({ cx: 1490, cy: 560, k: 2.4 }, { ...cam, dx: 0 }, .15, .3), v = lerpView(va, vb, clamp(wu));
    ctx.save(); shake(ctx, cam);
    SX.scene(ctx, v, t, T, { solo, top: c => ledger(c, v, [1360, 815]), cast: [
      { id: 'a1', C: C.A1, at: A1, sp: 'ACCOUNTANT', view: 'threeQuarter', facing: 1, light: SX.LIGHT_R, keys: [[0, 'worried']], look: [.3, .8], reach: 'R', R: { k: 1, to: [lerp(1300, 1400, slide), 818] } },
      watcher(A2, f, t, tc)] });
    ctx.restore(); },
  '5|ACCOUNTANT: Costs?': x => { const { ctx, t, T, cam, solo, s } = x, v = camView({ cx: 1300, cy: 600, k: 1.55 }, cam, .25, .5), th = W_(x, 'here', s.snap ?? EV(x, 0, 1.51));   // ОБЩИЙ стол со счетами: двое бухгалтеров; на «here» на стол перед ними падает толстая стопка счетов
    const u = clamp((t - th + .22) / .22), y = lerp(560, 818, E.inCubic(u)), bounce = t > th ? Math.abs(Math.sin((t - th) * 16)) * Math.exp(-(t - th) * 7) * 10 : 0;
    ctx.save(); shake(ctx, cam);
    SX.scene(ctx, v, t, T, { solo, top: c => { ledger(c, v, [1360, 815]); if (u > 0) { const P = toS(v, [1420, y - bounce]); PB.billStack(c, P[0], P[1], 150 * v.k, 16); } }, cast: [
      { id: 'a1', C: C.A1, at: SX.CFG.R1, sp: 'ACCOUNTANT', view: 'threeQuarter', facing: 1, light: SX.LIGHT_R, keys: [[0, 'worried'], [th, 'shock']], look: [.4, .6] },
      { id: 'a2', C: C.A2, at: SX.CFG.R2, sp: 'ACCOUNTANT 2', view: 'threeQuarter', facing: -1, light: SX.LIGHT_R, keys: [[0, 'smile']], look: [-.6, .5] }] });
    if (!solo && t > th) glowSpot(ctx, ...toS(v, [1420, 800]), 160 * v.k, '255,240,210', .25 * Math.exp(-(t - th) * 5));
    ctx.restore(); },
  '5|In February, Musk folded xAI into his rocket': x => { const { ctx, t, T, cam, solo, s } = x, tS = W_(x, 'SpaceX', s.snap ?? EV(x, 1, 3.36));   // ОБЩИЙ переговорная SpaceX: на столе договор «SPACEX + xAI»; член совета смотрит, Маск держит штамп: на «SpaceX» штамп MERGED · FEB 2, 2026, кадр наезжает на лист
    const push = E.inOutCubic(clamp((t - tS - .05) / .4)), v = camView(lerpView({ cx: 560, cy: 600, k: 1.5 }, { cx: 640, cy: 770, k: 3.4 }, push), cam, .25, .4);
    const M = SX.CFG.L2, D = [640, 815], down = t < tS - .25 ? 0 : t < tS ? E.inCubic((t - tS + .25) / .25) : 1 - E.outCubic(clamp((t - tS - .1) / .35)), sk = clamp((t - tS) / .12);
    ctx.save(); shake(ctx, cam);
    SX.scene(ctx, v, t, T, { solo, top: c => PB.flatDoc(c, v, D, 200, { title: 'SPACEX + xAI', sub: 'MERGER AGREEMENT', lines: 6, stamp: ['MERGED · FEB 2, 2026', sk], stampW: 520 }), cast: [
      { id: 'b', C: C.BM, at: SX.CFG.L1, view: 'threeQuarter', facing: 1, light: SX.LIGHT_L, keys: [[0, 'neutral'], [tS, 'smirk']], look: [.6, .6] },
      { id: 'm', C: C.M, at: M, sp: 'MUSK', view: 'threeQuarter', facing: 1, light: SX.LIGHT_L, keys: [[0, 'smug']], look: [.4, .8], reach: 'R', R: { k: 1, to: [D[0] + 10, lerp(700, 812, down)] }, heldR: (c, P, sc) => rubberStamp(c, P, sc) }] });
    ctx.restore(); },
  '5|BOARD MEMBER: Rockets and chatbots?': x => { const { ctx, t, T, cam, solo, s, d } = x, tw = s.whip?.t ?? d * .4, tc = W_(x, 'chatbots', EV(x, 0, .56)), tb = W_(x, 'burn', d * .7), wu = whipU(t, tw);   // СРЕДНИЙ член совета: на «chatbots» поднимает бровь -> вип-пан на MUSK: на «burn» модель ракеты на полке за ним выпускает струйку дыма
    const va = camView({ cx: 700, cy: 560, k: 2.4 }, { ...cam, dx: 0 }, .15, .3), vb = camView({ cx: 430, cy: 450, k: 2.0 }, { ...cam, dx: 0 }, .15, .3), v = lerpView(va, vb, clamp(wu));
    ctx.save(); shake(ctx, cam);
    SX.scene(ctx, v, t, T, { solo, under: c => SX.rocketSmoke(c, v, t - tb, 1), cast: [
      { id: 'b', C: C.BM, at: [700, 830], sp: 'BOARD MEMBER', view: 'threeQuarter', facing: -1, light: SX.LIGHT_L, keys: [[0, 'neutral'], [tc, 'question']], look: [-.6, -.1] },
      { id: 'm', C: C.M, at: [500, 830], sp: 'MUSK', view: 'threeQuarter', facing: 1, light: SX.LIGHT_L, keys: [[0, 'smug']], look: [.8, 0] }] });
    ctx.restore(); },
  '5|And this month, Musk admitted something remarkable.': x => { const { ctx, t, T, cam, solo, s } = x, v = camView({ cx: 345, cy: 585, k: 2.8 }, cam, .2, .4), tr = W_(x, 'remarkable', s.snap ?? EV(x, 0, 1.82));   // КРУПНО Маск печатает на телефоне (большой палец бегает); на «remarkable» замирает над экраном
    const typing = t < tr, jit = typing ? Math.sin(t * 31) * 3 : 0;
    ctx.save(); shake(ctx, cam);
    SB.office(ctx, v, t, T, { solo, blur: 3, musk: { view: 'threeQuarter', facing: 1, keys: [[0, 'smug'], [tr, 'stone']], look: [.45, .85], R: { k: 1, to: [372, 700 + jit] },
      heldR: (c, P, sc) => PR.phone(c, P[0], P[1] - 40 * sc, 70 * sc, -.15, typeScreen(typing ? t * 9 : tr * 9)) } });
    ctx.restore(); },
  '5|Built for Grok.': x => { const { ctx, t, T, cam, solo, s } = x, v = camView({ cx: 1760, cy: 560, k: 3.4 }, cam, .2, .5), tg = W_(x, 'Grok', s.snap ?? EV(x, 0, .52));   // ВСТАВКА бирка PROPERTY OF GROK на ручке дверцы стойки; на «Grok» бирка раскачивается
    if (solo) return; const sw = .05 * Math.sin(t * 2.2) + (t > tg ? .5 * Math.exp(-(t - tg) * 2.5) * Math.sin((t - tg) * 9) : 0);
    ctx.save(); shake(ctx, cam); CI.scene(ctx, v, t, T, {}); const P = toS(v, [1847, 560]); PB.tag(ctx, P[0], P[1], 64 * v.k, sw); ctx.restore(); },
  '5|What do you think happens next?': x => { const { ctx, t, T, cam, solo, s } = x, v = camView({ cx: 960, cy: 540, k: 1.0 }, cam, .1, .5), tn = W_(x, 'next', s.snap ?? EV(x, 0, .82));   // ОБЩИЙ пустая переговорная: на «next» дверь на правой стене открывается — клин света по комнате
    if (solo) return; ctx.save(); shake(ctx, cam); MR.scene(ctx, v, t, T, { under: c => MR.door(c, v, E.inOutCubic(clamp((t - tn) / .45))) }); ctx.restore(); },
  '5|So how much was Grok actually bringing in?': x => { const { ctx, t, T, cam, solo, s } = x, v = camView({ cx: 990, cy: 810, k: 4.0 }, cam, .15, .5), ti = W_(x, 'in', s.snap ?? EV(x, 0, 1.84));   // КРУПНО кубик Grok на столе; на «in» рядом с ним переворачивается копилка — пустая, ничего не выпадает
    if (solo) return; const fl = E.inOutCubic(clamp((t - ti) / .35));
    ctx.save(); shake(ctx, cam);
    XA.office(ctx, v, t, T, { blur: 3, items: [cube(v, { t, expr: t > ti + .2 ? 'worried' : 'smug', look: t > ti ? [-.8, .4] : [0, 0] }), { y: 905, draw: c => { const P = toS(v, [915, 876]); PB.piggyBank(c, P[0], P[1] - 70 * v.k * Math.sin(Math.PI * fl) * .4, 70 * v.k, fl); } }] });
    ctx.restore(); },
  '5|GROK: Is that bad?': x => { const { ctx, t, T, cam, solo, s, d } = x, tw = s.whip?.t ?? d * .6, tb = W_(x, 'bad', EV(x, 1, .32)), te = W_(x, 'early', d * .75), wu = whipU(t, tw);   // СВЕРХКРУПНО кубик встревожен: на «bad» очки съезжают вниз, капля пота -> вип-пан на MUSK: на «early» отмахивается рукой
    const sl = E.outBack(clamp((t - tb) / .25)), wave = t > te - .1 ? Math.sin((t - te) * 14) * Math.exp(-(t - te) * 2) : 0;
    const va = camView({ cx: 1030, cy: 818, k: 5.6 }, { ...cam, dx: 0 }, .1, .3), vb = camView({ cx: 1130, cy: 545, k: 1.6 }, { ...cam, dx: 0 }, .15, .2), v = lerpView(va, vb, clamp(wu)), M = XA.CFG.muskAt, f = XA.CFG.muskFs;
    ctx.save(); shake(ctx, cam);
    XA.office(ctx, v, t, T, { solo, blur: 3, items: [cube(v, { t, T, expr: 'worried', look: [0, sl], sweat: sl })],
      cast: [wu > .25 && muskX({ keys: [[0, 'neutral'], [te, 'smug']], look: [-.6, .5], R: { k: E.outCubic(clamp((t - te + .2) / .25)), to: [M[0] + 150 * f + 40 * wave, M[1] - 560 * f] } })] });
    ctx.restore(); },
  '5|GROK: How early?': x => { const { ctx, t, T, cam, solo, s, d } = x, tw = s.whip?.t ?? d * .55, ta = W_(x, 'asking', EV(x, 0, 1.29)), wu = whipU(t, tw);   // КРУПНО кубик спрашивает -> вип-пан: Маск у стола; на «asking» накрывает кубик кружкой донышком вверх
    const [cx, cy, cs] = XA.CFG.cube, dn = E.inOutCubic(clamp((t - ta + .3) / .3)), M = XA.CFG.muskAt, f = XA.CFG.muskFs, mugAt = [cx, lerp(cy - 330, cy + 4, dn)];
    const va = camView({ cx: 1030, cy: 818, k: 5.0 }, { ...cam, dx: 0 }, .1, .3), vb = camView({ cx: 1110, cy: 545, k: 1.6 }, { ...cam, dx: 0 }, .15, .2), v = lerpView(va, vb, clamp(wu));
    const hold = t < ta + .25;
    ctx.save(); shake(ctx, cam);
    XA.office(ctx, v, t, T, { solo, blur: 3, items: [cube(v, { t, T, expr: 'worried', look: t > tw ? [.8, -.6] : [0, 0] }), t > ta + .25 ? { y: 906, draw: c => { const P = toS(v, mugAt); PB.mugDown(c, P[0], P[1], cs * 2.7 * v.k); } } : null],
      cast: [wu > .25 && muskX({ keys: [[0, 'neutral'], [ta, 'smug']], look: [-.7, .5], L: { k: hold ? E.outCubic(clamp((t - tw) / .4)) : 1 - E.inOutCubic(clamp((t - ta - .25) / .3)), to: hold ? [mugAt[0] + 20, mugAt[1] - cs * 2.9] : [M[0] - 200 * f, M[1] - 450 * f] },
        heldL: hold ? (c, P, sc) => PB.mugDown(c, P[0] - 20 * v.k, P[1] + cs * 2.9 * v.k, cs * 2.7 * v.k) : null })] });
    ctx.restore(); },
  "5|It didn't help that Grok kept making headlines for": x => { const { ctx, t, T, cam, solo, s } = x, v = camView(XA.views.desk, cam, .25, .3), th = W_(x, 'headlines', s.snap ?? EV(x, 1, 1.72));   // ОБЩИЙ кубик Grok на столе в бумажной короне, инженеры за мониторами; на «headlines» в него летят бумажные самолётики-заголовки
    const [cx, cy, cs] = XA.CFG.cube, planes = [[-1, 0, 'MECHA-\nHITLER?'], [1, .12, 'DEEPFAKES'], [-1, .26, 'BANNED'], [1, .4, 'OUTRAGE']];
    ctx.save(); shake(ctx, cam);
    XA.office(ctx, v, t, T, { solo, items: [cube(v, { t, expr: t > th + .3 ? 'worried' : 'smug', crown: 0 }),
      { y: 910, draw: c => planes.forEach(([sd, dt, txt], i) => { const u = clamp((t - th - dt) / .45); if (u <= 0) return; const tgt = [cx + sd * (30 + i * 10), cy - cs * (1.2 + .3 * i)], st = [cx + sd * 900, cy - 380 - i * 40];
        const P = toS(v, [lerp(st[0], tgt[0], E.outCubic(u)), lerp(st[1], tgt[1], E.outCubic(u)) + (u >= 1 ? (t - th - dt - .45) * 300 : 0)]), a = sd < 0 ? .2 : Math.PI - .2;
        if (u >= 1 && (t - th - dt - .45) * 300 > cs * 2) return; PB.paperPlane(c, P[0], P[1], 120 * v.k, a, txt); }) }],
      cast: [engX('L', { R: { k: 1, to: typing(t, XA.CFG.keyL) }, look: t > th ? [.9, 0] : [.5, -.2] }), engX('R', { L: { k: 1, to: typing(t, XA.CFG.keyR, 1) }, look: t > th ? [-.9, 0] : [-.5, -.2] })] });
    ctx.restore(); },
  '5|Indonesia and Malaysia blocked it.': x => { const { ctx, t, T, cam, solo, s } = x, v = camView({ cx: 1030, cy: 830, k: 3.2 }, cam, .15, .5), ti = W_(x, 'Indonesia', 0) , tm = W_(x, 'Malaysia', 1.14);   // ВСТАВКА стол: на «Indonesia» на стол рядом с кубиком падает самолётик «BLOCKED IN INDONESIA», на «Malaysia» — «BLOCKED IN MALAYSIA»
    if (solo) return; const land = (t0, from, to, a) => { const u = clamp((t - t0 + .05) / .4); return [lerp(from[0], to[0], E.outCubic(u)), lerp(from[1], to[1], E.inCubic(u)), lerp(a, 0, u)]; };
    ctx.save(); shake(ctx, cam);
    XA.office(ctx, v, t, T, { blur: 3, items: [cube(v, { t, expr: t > tm ? 'worried' : 'smug', crown: 0, look: [0, .6] }), { y: 910, draw: c => {
      const p1 = land(ti, [640, 620], [890, 868], -.4), p2 = land(tm, [1420, 640], [1170, 870], .4), Q1 = toS(v, p1), Q2 = toS(v, p2);
      PB.paperPlane(c, Q1[0], Q1[1], 150 * v.k, p1[2], 'BLOCKED IN\nINDONESIA'); if (t > tm - .05) PB.paperPlane(c, Q2[0], Q2[1], 150 * v.k, Math.PI + p2[2], ''); if (t > tm - .05) { const Q = toS(v, [p2[0], p2[1]]); c.save(); c.translate(Q[0], Q[1]); c.rotate(p2[2]); PB.paperPlane(c, 0, 0, 150 * v.k, 0, 'BLOCKED IN\nMALAYSIA'); c.restore(); } } }] });
    ctx.restore(); },
  "5|GROK: I can explain.": x => { const { ctx, t, T, cam, solo, s, d } = x, tw = s.whip?.t ?? d * .7, tx = W_(x, 'explain', EV(x, 0, .38)), td = W_(x, "don't", d * .8), wu = whipU(t, tw);   // КРУПНО кубик в короне: на «explain» корона съезжает набок -> вип-пан: Маск у стола; на «don't» снимает с кубика корону
    const [cx, cy, cs] = XA.CFG.cube, tilt = E.outBack(clamp((t - tx) / .3)) * .42, lift = E.inOutCubic(clamp((t - td + .15) / .35)), M = XA.CFG.muskAt, f = XA.CFG.muskFs;
    const cr = [lerp(cx + 18 * tilt / .42, cx + 60, lift), lerp(cy - cs * 2.3, cy - cs * 2.3 - 160, lift)], crA = lerp(tilt, -.1, lift);
    const va = camView({ cx: 1030, cy: 790, k: 4.6 }, { ...cam, dx: 0 }, .1, .3), vb = camView({ cx: 1110, cy: 545, k: 1.6 }, { ...cam, dx: 0 }, .15, .2), v = lerpView(va, vb, clamp(wu));
    const onHead = t < td - .2;
    ctx.save(); shake(ctx, cam);
    XA.office(ctx, v, t, T, { solo, blur: 3, items: [cube(v, { t, T, expr: t > tx ? 'worried' : 'grin', look: [0, .3] }), onHead ? { y: 906, draw: c => { const P = toS(v, cr); PB.paperCrown(c, P[0], P[1], cs * 1.9 * v.k, crA); } } : null],
      cast: [wu > .25 && muskX({ keys: [[0, 'neutral'], [td, 'smug']], look: [-.7, .5], L: { k: E.outCubic(clamp((t - td + .5) / .35)), to: [cr[0] + 10, cr[1] - 20] },
        heldL: onHead ? null : (c, P, sc) => PB.paperCrown(c, P[0] - 10 * v.k, P[1] + 20 * v.k, cs * 1.9 * v.k, crA) })] });
    ctx.restore(); },
  "5|And by Musk's own account, Grok's bills were too": x => { const { ctx, t, T, cam, solo, s } = x, v = camView({ cx: 1030, cy: 790, k: 3.6 }, cam, .15, .5), tb = W_(x, 'bills', s.snap ?? EV(x, 0, 1.94));   // КРУПНО кубик под счетами: на «bills» на кубик сыплются счета — горка растёт
    if (solo) return; const [cx, cy, cs] = XA.CFG.cube;
    ctx.save();   // без толчков камеры: вместе с падающими счетами давали пилу яркости
    XA.office(ctx, v, t, T, { blur: 3, items: [cube(v, { t, expr: t > tb + .2 ? 'worried' : 'smug', look: [0, -.8] }), { y: 910, draw: c => { for (let i = 0; i < 8; i++) { const t0 = tb + i * .16 - .25, u = clamp((t - t0) / .8); if (u <= 0) continue;   // счета ложатся по одному, плавно (ворота мерцания: быстрые листки и толчки камеры давали пилу яркости)
      const hx = Math.sin(i * 2.7) * cs * 1.3, rest = [cx + hx * .8, cy - cs * 2 - 6 - i * 3 + Math.abs(hx) * .3], from = [cx + hx * 2.2, cy - 500];
      const P = toS(v, [lerp(from[0], rest[0], u), lerp(from[1], rest[1], E.outCubic(u))]); c.globalAlpha = clamp(u * 3); PB.billSheet(c, P[0], P[1], 46 * v.k, Math.sin(i * 1.3) * .45 + (1 - u) * .3, i % 3 ? 'BILL' : 'POWER'); c.globalAlpha = 1; } } }] });
    ctx.restore(); },
  '5|Meanwhile, in San Francisco, the company': x => { const { ctx, t, T, cam, solo, s } = x, v = camView(AN.views.wide, cam, .3, .45), to = W_(x, 'opposite', EV(x, 1, 4.0));   // ОБЩИЙ офис Anthropic ночью: Дарио и Даниэла у экрана; на «opposite» на экране-доске печатается «NEED: COMPUTE» (подпись SAN FRANCISCO — ядро)
    const k = clamp((t - to + .1) / .5), [dx, dy] = AN.CFG.dario, [nx, ny] = AN.CFG.daniela;
    ctx.save(); shake(ctx, cam);
    AN.office(ctx, v, t, T, { solo, back: c => AN.tv(c, v, (q, w, h) => { q.fillStyle = '#e8eef4'; q.fillRect(0, 0, w, h); const str = 'NEED: COMPUTE', n = Math.ceil(str.length * k);
      q.fillStyle = '#1c2a6a'; q.font = "700 46px 'Segoe Print', 'Comic Sans MS', cursive"; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText(str.slice(0, n), w / 2, h / 2, w * .92); if (k >= 1) { q.fillStyle = '#c8312b'; q.fillRect(w * .12, h * .68, w * .76, 6); } }),
      cast: [{ C: C.DAR, at: AN.CFG.dario, view: 'threeQuarter', facing: 1, keys: [[0, 'neutral'], [to, 'worried']], look: [.7, -.4] },
        { C: C.DAN, at: AN.CFG.daniela, view: 'threeQuarter', facing: 1, keys: [[0, 'neutral']], look: [.6, -.2] }] });
    ctx.restore(); },
  '5|DARIO: We have customers.': x => { const { ctx, t, T, cam, solo, s, d } = x, tw = s.whip?.t ?? d * .5, tc = W_(x, 'customers', EV(x, 0, .24)), tch = W_(x, 'chips', d * .7), wu = whipU(t, tw);   // СРЕДНИЙ Дарио разворачивает длинный свиток заказов до пола -> вип-пан на DANIELA: на «chips» переворачивает пустую коробку CHIPS
    const [dx, dy] = AN.CFG.dario, [nx, ny] = AN.CFG.daniela, f = AN.fsAt(dy), un = E.outCubic(clamp((t - tc) / .6)), fl = E.inOutCubic(clamp((t - tch + .05) / .35));
    const v = lerpView(camView(AN.views.dario, { ...cam, dx: 0 }, .2, .4), camView(AN.views.daniela, { ...cam, dx: 0 }, .2, .4), clamp(wu));
    ctx.save(); shake(ctx, cam);
    AN.office(ctx, v, t, T, { solo, blur: 3, cast: [
      { C: C.DAR, at: AN.CFG.dario, sp: 'DARIO', view: 'threeQuarter', facing: -1, keys: [[0, 'neutral'], [tc, 'smile']], look: [-.3, .5], R: { k: 1, to: [dx - 60, dy - 470 * f] }, L: { k: 1, to: [dx + 40, dy - 470 * f] },
        heldR: (c, P, sc) => { const F = toS(v, [dx, dy + 6]); PB.scroll(c, P[0] + 50 * sc, P[1], F[1], 95 * sc, .12 + .88 * un); } },
      { C: C.DAN, at: AN.CFG.daniela, sp: 'DANIELA', view: 'threeQuarter', facing: 1, keys: [[0, 'neutral'], [tch, 'annoyed']], look: [.5, .2], R: { k: 1, to: [nx + 60, ny - 430 * f] }, L: { k: 1, to: [nx - 50, ny - 430 * f] },
        heldR: (c, P, sc) => PB.emptyBox(c, P[0] - 55 * sc, P[1] - 10 * sc, 150 * sc, fl) }] });
    ctx.restore(); },
  '5|DARIO: Who has chips?': x => { const { ctx, t, T, cam, solo, s, d } = x, tw = s.whip?.t ?? d * .5, tl = W_(x, 'like', d * .7), wu = whipU(t, tw);   // КРУПНО Дарио спрашивает -> вип-пан: на «like» Даниэла поворачивает ноутбук к нему — на экране завод в Мемфисе
    const [dx, dy] = AN.CFG.dario, [nx, ny] = AN.CFG.daniela, f = AN.fsAt(ny), turn = E.inOutCubic(clamp((t - tl + .1) / .35));
    const v = lerpView(camView({ cx: dx + 40, cy: 620, k: 2.9 }, { ...cam, dx: 0 }, .2, .4), camView({ cx: nx + 60, cy: 640, k: 2.7 }, { ...cam, dx: 0 }, .2, .4), clamp(wu));
    ctx.save(); shake(ctx, cam);
    AN.office(ctx, v, t, T, { solo, blur: 3, cast: [
      { C: C.DAR, at: AN.CFG.dario, sp: 'DARIO', view: 'threeQuarter', facing: -1, keys: [[0, 'worried']], look: [-.7, 0] },
      { C: C.DAN, at: AN.CFG.daniela, sp: 'DANIELA', view: 'threeQuarter', facing: 1, keys: [[0, 'neutral'], [tl, 'smirk']], look: [.3, .5], R: { k: 1, to: [nx + 90, ny - 420 * f] }, L: { k: 1, to: [nx - 10, ny - 420 * f] },
        heldR: (c, P, sc) => { const w = 210 * sc; c.save(); c.translate(P[0] - 50 * sc, P[1]); c.scale(lerp(-.25, 1, turn), 1); PB.laptop(c, 0, 0, w, 1, turn > .5 ? memphisScreen : null); c.restore(); } }] });
    ctx.restore(); },
};
export const OVER = {
};
export const SKIP_PROPS = { '5|You build the biggest stadium in the world for': /\$|GROK/, '5|Built for Grok.': /PROPERTY/, '5|In February, Musk folded xAI into his rocket': /SPACEX|MERGED/,
  "5|And your team can't sell enough tickets.": /TICKETS/, '5|Indonesia and Malaysia blocked it.': /BLOCKED/, '5|Meanwhile, in San Francisco, the company': /NEED/ };   // всё это нарисовано на самих вещах: табло, майки, бирка, договор со штампом, касса
export const FLASH = {};   // ключ -> false: без вспышки ядра (вспышки рисует постановка)
