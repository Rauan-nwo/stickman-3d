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
import { docShot, phoneShot, mapShot } from '../props_A.js';
import * as A from '../act.js';
import { finger } from '../staging/kitA.js';
import * as PR from '../props.js';
import * as PB from '../props_B.js';
import * as CB from '../chars_B.js';
import { grokDraw, musk, boardMember, dario, daniela } from '../chars_L2.js';
import * as CA from '../chars_A.js';
import { speaking } from '../words.js';
import { gait } from 'engine/chars/gaits.js';
import { inOutExpo, gauss, env, W_, W0, EV, shake, whipU, WHIP_DUR } from './common.js';

const C = { N1: CB.neighbor(), N2: CB.neighbor2(), P1: CB.protester(), P2: CB.protester(), LW: CB.suitLawyer(), J: CB.jensenB(), G: CB.guard(),
  PL: [CB.player(), CB.player(), CB.player()], CO: CA.teamCoach(), US: CB.usher(), A1: CB.accountant(), A2: CB.accountant2(), BM: boardMember(), M: musk() };
const JEN = [700, 775];
C.DAR = dario(); C.DAN = daniela(); C.ENG = CA.engineer(); C.ENG2 = CA.engineer2(); C.MX = musk();
// L10 офис xAI (локация исполнителя A, staging/xai.js): кубик Grok на столе (рот — на словах GROK), бумажная корона, капля пота; Маск у стола; инженеры в креслах
const grokTalk = T => (T != null && speaking('GROK', T) ? .5 + .5 * Math.abs(Math.sin(T * 16)) : 0);
const cube = (v, o = {}) => ({ y: 900, draw: c => { const [x, y, s] = XA.CFG.cube, P = toS(v, [x, y]); const { talk, ...oo } = o; PA.grokCube(c, P[0], P[1], s * v.k, oo);   // рот — по словам GROK (grokDraw сам, время фильма)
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

// ---------- ревью 1 (гл. 5): общие помощники ----------
// L10: инженеры в своих креслах спиной к нам, лицом к мониторам (как гл. 3, S4); кисти на клавиатуре
const MON_L = [595, 650], MON_R = [1342, 650];
const typeL = t => ({ L: { k: 1, to: typing(t, [528, 852]) }, R: { k: 1, to: typing(t, [566, 848], 1.7) } });
const typeR = t => ({ L: { k: 1, to: typing(t, [1412, 840], .6) }, R: { k: 1, to: typing(t, [1452, 846], 2.3) } });
const engS = (side, o = {}) => side === 'L' ? { ...A.seated({ C: C.ENG, seat: XA.CFG.seatL, fs: XA.CFG.fs, faceTo: MON_L, chair: false }), sp: 'ENGINEER', light: XA.CFG.lightL, keys: [[0, 'neutral']], ...o }
  : { ...A.seated({ C: C.ENG2, seat: XA.CFG.seatR, fs: XA.CFG.fs, faceTo: MON_R, chair: false }), sp: 'ENGINEER 2', light: XA.CFG.lightR, keys: [[0, 'neutral']], ...o };
// корона на кубике: кольцом вокруг верха (низ короны — середина верхней грани), tilt 0..1 — съехала набок с опорой на ребро
function crownOn(c, v, tilt = 0, a = 0) { const [x, y, s] = XA.CFG.cube, P = toS(v, [x + s * .19, y - s * 2.12]), k = v.k, piv = [P[0] + s * 1.05 * k, P[1]];
  c.save(); c.translate(piv[0], piv[1]); c.rotate(.5 * tilt + a); c.translate(-piv[0] - 18 * k * tilt, -piv[1] + 10 * k * tilt); PB.paperCrown(c, P[0], P[1], s * 2.15 * k, 0); c.restore(); A.track(c, 'crown', P, 'placed'); }
// самолётики-заголовки, лежащие на столе после #218/#221 (плейт: x, y, поворот, dir, текст)
const PLANES_ON_DESK = [[880, 880, -.12, 1, 'MECHA-\nHITLER?'], [1185, 884, .1, -1, 'DEEPFAKES'], [930, 902, .05, 1, 'BLOCKED IN\nINDONESIA'], [1135, 906, -.06, -1, 'BLOCKED IN\nMALAYSIA']];
const planesLying = (v, n = 4) => ({ y: 905, draw: c => PLANES_ON_DESK.slice(0, n).forEach(([x, y, a, d, txt]) => { const P = toS(v, [x, y]); PA.plane2(c, P[0], P[1], 120 * v.k, { dir: d, a, lie: 1, text: txt }); A.track(c, 'plane', P, 'lying'); }) });
// L17 (ревью 1, R10): у стола стоят ближе к камере (ступни у нижнего края кадра, стол — на уровне пояса), ноги скрыты столешницей (стеклянный стол не просвечивает ногами)
const SXP = { L1: [330, 1080], L2: [640, 1080], R1: [1290, 1080], R2: [1500, 1080] }, SXF = SX.fsAt(1080) * .92;
const atTable = o => ({ fs: SXF, pose: { legs: [] }, shadow: false, ...o });
const TABLE = A.plane([[545, 764], [1395, 764], [1752, 935], [160, 935]], 300, 100);   // столешница (условные см: 300 × 100)
// L04: Маск у левого торца стола (как гл. 3: #115/#124/#136/#137)
const MS = { at: [640, 1060], fs: .61, chest: [688, 748] };
const phoneBack = A.PROP.phone((q, w, h) => { q.fillStyle = '#2a2b33'; q.fillRect(0, 0, w, h); q.fillStyle = '#121216'; q.beginPath(); q.roundRect(w * .08, h * .05, w * .4, h * .22, w * .1); q.fill(); });
// тонкая струйка дыма из сопла модели ракеты (u — время от «burn»): серая, узкая, поднимается и рассеивается; модель видна
function thinSmoke(ctx, v, u, P0) { if (u < 0) return; ctx.save(); for (let j = 0; j < 14; j++) { const q = u - j * .06; if (q <= 0) continue; const P = toS(v, [P0[0] + Math.sin(q * 3 + j) * 6 * q, P0[1] - q * 60]), r = (3 + q * 9) * v.k;
  ctx.fillStyle = `rgba(150,150,156,${(.45 * Math.max(0, 1 - q / 1.6)).toFixed(3)})`; ctx.beginPath(); ctx.arc(P[0], P[1], r, 0, Math.PI * 2); ctx.fill(); } ctx.restore(); }
// плоская проекция кубика Grok на стене (без объёма: только лицевая грань, очки и ухмылка светом проектора)
function flatGrok(c, s) { c.save(); c.strokeStyle = 'rgba(200,230,255,.9)'; c.lineWidth = s * .08; c.beginPath(); c.roundRect(-s, -s, s * 2, s * 2, s * .12); c.stroke(); c.fillStyle = 'rgba(170,210,255,.22)'; c.fill();
  c.fillStyle = 'rgba(220,240,255,.9)'; for (const sd of [-1, 1]) { c.beginPath(); c.roundRect(sd * s * .42 - s * .3, -s * .38, s * .6, s * .32, s * .08); c.fill(); }
  c.lineWidth = s * .09; c.lineCap = 'round'; c.beginPath(); c.moveTo(-s * .5, s * .3); c.quadraticCurveTo(0, s * .62, s * .52, s * .22); c.stroke(); c.restore(); }
// горячий воздух над выхлопами турбин: полосы плейта над трубами дрожат по горизонтали (рефракция), без белой заливки; k — сила
function heatShimmer(ctx, v, t, k) { if (k <= .01) return; const a = CX.A(); if (!a) return;
  for (const [x, y] of CX.CFG.stacks) for (let j = 0; j < 14; j++) { const yy = y - 20 - j * 9, dx = Math.sin(t * 23 + j * 1.7 + x) * 4 * k * (1 - j / 16), P0 = toS(v, [x - 46, yy]), P1 = toS(v, [x + 46, yy + 9]);
    ctx.drawImage(a.plate, x - 46, yy, 92, 9, P0[0] + dx * v.k, P0[1], P1[0] - P0[0], P1[1] - P0[1]); } }
// слот платы стойки: тёмный отсек с направляющими сверху и снизу, защёлки по краям (чип вставлен в него)
function slotBay(ctx, cx, cy, w) { const h = w * .42; ctx.save(); ctx.fillStyle = '#0a0d10'; ctx.fillRect(cx - w / 2, cy - h / 2, w, h); ctx.strokeStyle = '#2a3036'; ctx.lineWidth = 10; ctx.strokeRect(cx - w / 2, cy - h / 2, w, h);
  for (const dy of [-h / 2 - 30, h / 2 + 4]) { ctx.fillStyle = '#1a2026'; ctx.fillRect(cx - w / 2, cy + dy, w, 28); ctx.fillStyle = '#3a4048'; for (let i = 0; i < w / 60; i++) ctx.fillRect(cx - w / 2 + 20 + i * 60, cy + dy + 8, 30, 12); }
  ctx.fillStyle = 'rgba(90,255,140,.8)'; for (let i = 0; i < w / 140; i++) { ctx.beginPath(); ctx.arc(cx - w / 2 + 70 + i * 140, cy - h / 2 - 16, 7, 0, 7); ctx.fill(); } ctx.restore(); }
// маркировка на чипе: логотип NVIDIA и номер (наклейка) — на самой вещи
function chipLabel(ctx, x, y, w, brand, sub) { const s = w / 600; ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = '#e8eef0'; ctx.font = "900 54px Bahnschrift, 'Arial Black', sans-serif"; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#76b900'; ctx.fillRect(-268, -132, 40, 40); ctx.fillStyle = '#e8eef0'; ctx.fillText(brand, -214, -112); if (sub) { ctx.fillStyle = '#f2e6c8'; ctx.fillRect(170, -136, 100, 46); ctx.fillStyle = '#141014'; ctx.font = "900 34px Bahnschrift, sans-serif"; ctx.textAlign = 'center'; ctx.fillText(sub, 220, -112); } ctx.restore(); }
// Дженсен в проходе вплотную к левой стойке (костяшка достаёт до дверцы)
const JEN2 = [655, 775];
// планшет из #194 зажат под мышкой (между корпусом и рукой — рисуется под передним слоем фигуры): непрерывность реквизита #194 -> #196/#197
const tuck = side => (c, o) => { const S = o.sh[side], s = o.s; c.save(); c.translate(S[0] + (side ? 8 : -8) * s, S[1] + 70 * s); c.rotate(side ? -.18 : .18); c.fillStyle = '#1d222c'; c.strokeStyle = '#141014'; c.lineWidth = 5 * s;
  c.beginPath(); c.roundRect(-30 * s, -10 * s, 60 * s, 120 * s, 8 * s); c.fill(); c.stroke(); c.fillStyle = '#2c4b5c'; c.fillRect(-22 * s, 0, 44 * s, 98 * s); c.restore(); };
// стадион без света: чем меньше прожекторов горит, тем темнее (плавно, общая тень + тень на «своей» части поля)
function stadiumDark(ctx, v, on) { const k = 1 - on.reduce((a, b) => a + b, 0) / on.length; if (k <= .01) return; ctx.save(); ctx.fillStyle = `rgba(4,6,14,${(.62 * k).toFixed(3)})`; ctx.fillRect(0, 0, W, H);
  ST.CFG.lights.forEach(([x], i) => { if (on[i] > .99) return; const P = toS(v, [x < 960 ? x + 300 : x - 300, 820]); ctx.fillStyle = `rgba(4,6,14,${(.35 * (1 - on[i])).toFixed(3)})`; ctx.beginPath(); ctx.ellipse(P[0], P[1], 380 * v.k, 160 * v.k, 0, 0, Math.PI * 2); ctx.fill(); }); ctx.restore(); }
// маскот в костюме сидит в кресле нижнего яруса: wave — машет флажком на древке, fall 0..1 — кувыркается назад за спинки ряда (торчат ножки)
function mascotSeat(ctx, v, t, o = {}) { const [x, y] = ST.CFG.mascotSeat, P = toS(v, [x, y]), s = 20 * v.k, f = o.fall || 0, seatY = toS(v, [x, y + 16])[1];
  ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, seatY); ctx.clip(); ctx.translate(P[0] + 14 * s * f, P[1] - s * 1.7 + 70 * s * E.inCubic(clamp(f * 1.2 - .2))); ctx.rotate(-2.2 * E.inOutCubic(f));
  PA.mascotCube(ctx, s, t, { wave: o.wave, expr: f > 0 ? 'worried' : 'grin' }); ctx.restore(); A.track(ctx, 'mascot', P, f >= 1 ? 'gone' : 'placed'); }
// ведомость лежит на столе (в перспективе столешницы): графа REVENUE пустая
function ledger2(c, v, P) { const p = [(P[0] - 545) / (1395 - 545) * 300, 30]; TABLE.item(c, v, { x: p[0] + 20, y: 26, w: 46, h: 30, a: .03, id: 'ledger' }, (q, w, h) => { q.fillStyle = '#f4f0e6'; q.fillRect(0, 0, w, h); q.strokeStyle = '#141014'; q.lineWidth = 2; q.strokeRect(0, 0, w, h);
  q.fillStyle = '#141014'; q.font = `900 ${Math.round(h * .14)}px 'Courier New', monospace`; q.textAlign = 'left'; q.textBaseline = 'middle'; q.fillText('Q4 LEDGER', w * .06, h * .12);
  [['REVENUE', '—', '#141014'], ['COSTS', '$$$$', '#b0302a'], ['CHIPS', '$$$', '#b0302a'], ['POWER', '$$', '#b0302a']].forEach(([a, b, col], i) => { q.fillStyle = '#141014'; q.font = `800 ${Math.round(h * .11)}px 'Courier New', monospace`; q.fillText(a, w * .06, h * (.32 + i * .17)); q.fillStyle = col; q.textAlign = 'right'; q.fillText(b, w * .94, h * (.32 + i * .17)); q.textAlign = 'left';
    q.fillStyle = 'rgba(0,0,0,.2)'; q.fillRect(w * .04, h * (.4 + i * .17), w * .92, 1.5); }); }, { res: 6 }); }
// договор SPACEX + xAI (лежит на стекле стола), stamp 0..1 — оттиск MERGED · FEB 2, 2026 в плоскости листа
function mergerDoc(q, w, h, k) { q.fillStyle = '#f4f0e6'; q.fillRect(0, 0, w, h); q.strokeStyle = '#141014'; q.lineWidth = 1.5; q.strokeRect(0, 0, w, h); q.fillStyle = '#141014'; q.textAlign = 'center'; q.textBaseline = 'middle';
  q.font = `900 ${Math.round(h * .16)}px Bahnschrift, sans-serif`; q.fillText('SPACEX + xAI', w / 2, h * .16, w * .9); q.font = `700 ${Math.round(h * .08)}px 'Courier New', monospace`; q.fillText('MERGER AGREEMENT', w / 2, h * .3, w * .9);
  q.fillStyle = 'rgba(40,40,50,.35)'; for (let i = 0; i < 5; i++) q.fillRect(w * .1, h * (.42 + i * .09), w * (i % 2 ? .6 : .8), h * .025);
  if (k > 0) PA.stampText(q, w * .6, h * .66, w * .7, 'MERGED · FEB 2, 2026', k, -.12); }
// открытая ладонь (отмахивается): P — кисть (экран), a — угол пальцев
function openHand(c, P, sc, a) { A.handShape(c, P, 12 * sc, a, 'open'); }
// кружка #1 BOSS стоит (ручка справа): (x, y) — низ по центру, w — ширина
function uprightMug(c, x, y, w) { const h = w * 1.05; c.save(); c.translate(x, y); c.lineJoin = 'round'; c.lineWidth = w * .05; c.strokeStyle = '#141014'; c.fillStyle = '#e8e2d4'; c.beginPath(); c.roundRect(-w / 2, -h, w, h, w * .08); c.fill(); c.stroke();
  c.beginPath(); c.arc(w / 2 + w * .1, -h * .55, w * .2, -Math.PI / 2, Math.PI / 2); c.lineWidth = w * .09; c.stroke(); c.fillStyle = '#141014'; c.font = `900 ${Math.round(w * .22)}px Bahnschrift, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('#1 BOSS', 0, -h * .5, w * .86); c.restore(); }
// коробка CHIPS в двух руках: fl 0..1 — переворачивается вверх дном (поворот в объёме: сжатие по вертикали через 0, дном к камере), u — время пыли
function boxFlip(c, m, w, fl, u, s) { const sy = Math.cos(Math.PI * fl); c.save(); c.translate(m[0], m[1] + 20 * s); c.scale(1, Math.max(.06, Math.abs(sy)) * Math.sign(sy || 1));
  if (sy >= 0) PB.emptyBox(c, 0, 0, w, 0); else { c.fillStyle = '#b08850'; c.strokeStyle = '#141014'; c.lineWidth = 6 * w / 200; c.fillRect(-w / 2, -w * .35, w, w * .7); c.strokeRect(-w / 2, -w * .35, w, w * .7); c.beginPath(); c.moveTo(-w / 2, 0); c.lineTo(w / 2, 0); c.stroke();
    c.fillStyle = '#3a2410'; c.font = `900 ${Math.round(w * .12)}px Bahnschrift, sans-serif`; c.textAlign = 'center'; c.fillText('THIS SIDE UP ↑', 0, w * .2, w * .9); } c.restore();
  if (u > 0 && u < 1.2) { c.save(); c.fillStyle = `rgba(210,200,180,${(.6 * (1 - u / 1.2)).toFixed(3)})`; for (let i = 0; i < 10; i++) { c.beginPath(); c.arc(m[0] + (i - 4.5) * w * .08, m[1] + 40 * s + u * 260 * s * (.6 + (i % 3) * .2), 4 * s, 0, Math.PI * 2); c.fill(); } c.restore(); } }
// ---------- фон и строки для своих «цифровых» планов (тёмная стена, лампа сверху, стол внизу) ----------
function numBg(c, t) { const g = c.createRadialGradient(W / 2, H * .2, 40, W / 2, H * .5, W * .75); g.addColorStop(0, '#4a4440'); g.addColorStop(1, '#0c0d14'); c.fillStyle = g; c.fillRect(0, 0, W, H); c.fillStyle = 'rgba(30,18,12,.85)'; c.fillRect(0, H * .82, W, H * .18); }
function bigLine(c, s, x, y, size) { c.save(); c.font = `900 ${size}px Georgia, 'Bodoni Moda', serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#141014'; c.fillText(s, x + 6, y + 6, W * .92); c.fillStyle = '#f2e6c8'; c.fillText(s, x, y, W * .92); c.restore(); }
function subLine(c, s, y, a = 1) { c.save(); c.globalAlpha = a; c.font = "bold 44px 'Courier New', monospace"; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = 'rgba(8,6,12,.7)'; const w = c.measureText(s).width + 60; c.fillRect(W / 2 - w / 2, y - 34, w, 68); c.fillStyle = '#f1e6cc'; c.fillText(s, W / 2, y); c.restore(); }
// счёт за электричество на столе (вид сверху-спереди): u 0..1 — лента вытягивается к нам и свешивается с переднего края стола
function billTable(c, t, u) { c.fillStyle = '#0c0d14'; c.fillRect(0, 0, W, H); const g = c.createLinearGradient(0, H * .25, 0, H); g.addColorStop(0, '#3a2618'); g.addColorStop(1, '#5a3a22'); c.fillStyle = g; c.fillRect(0, H * .25, W, H * .6);
  c.fillStyle = '#2a1a10'; c.fillRect(0, H * .85, W, H * .15); const x0 = W / 2 - 230, y0 = H * .3, w = 460, L = 420 + u * 700, edge = H * .85;
  c.save(); c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(x0 + 16, y0 + 16, w, Math.min(L, edge - y0)); c.fillStyle = '#f4efe2'; c.fillRect(x0, y0, w, Math.min(L, edge - y0)); if (L > edge - y0) { c.fillStyle = '#d8d2c2'; c.fillRect(x0, edge, w, L - (edge - y0)); }
  c.fillStyle = '#141014'; c.font = "900 54px Bahnschrift, sans-serif"; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('ELECTRIC BILL', W / 2, y0 + 60); c.fillRect(x0 + 30, y0 + 100, w - 60, 4);
  c.font = "700 34px 'Courier New', monospace"; c.textAlign = 'left'; const n = Math.floor(3 + u * 20); for (let i = 0; i < n; i++) { const y = y0 + 150 + i * 46; if (y > y0 + L - 20) break; c.fillStyle = i % 4 === 3 ? '#b0302a' : '#2a2a30'; c.fillText(i % 4 === 3 ? 'TOTAL DUE   $$$$' : `USAGE  ${(48210 + i * 997 + Math.floor(u * 900)).toLocaleString('en-US')} kWh`, x0 + 30, y); }
  c.restore(); A.track(c, 'bill', [W / 2, y0 + L / 2], 'lying'); }
export const SHOTS = {
  // ===== шаблоны «цифра» (ревью 1, S8): читаемо без звука, единый счётчик, без мусора =====
  '5|An environmental group counted': x => { const { ctx, t } = x, t35 = W_(x, 'thirty-five', 1.74), tp = W_(x, 'permits', 3.24), n = Math.round(lerp(1, 35, E.outCubic(clamp(t / Math.max(.3, t35)))));   // ЦИФРА: счёт 1 → 35 (плюс — только у итога), подпись источника постоянно; на «permits» штамп NO PERMIT рядом с заголовком, не на буквах
    numBg(ctx, t); bigLine(ctx, `${n}${t >= t35 ? '+' : ''} TURBINES`, W / 2, H * .45, 150); subLine(ctx, 'COUNT BY AN ENVIRONMENTAL GROUP', H * .7, 1);
    if (t > tp - .05) PA.stampText(ctx, W / 2 + 500, H * .24, 560, 'NO PERMIT', clamp((t - tp + .05) / .18), -.12); },
  '5|The more people use it, the bigger the bill.': x => { const { ctx, t } = x, tb = W_(x, 'bill', 1.8), u = E.inOutSine(clamp((t - tb + .1) / .7));   // СЧЁТ ЗА ЭЛЕКТРИЧЕСТВО лежит на столе: шапка ELECTRIC BILL, строки kWh и TOTAL DUE растут; на «bill» лента вытягивается по столу к нам и свешивается с края
    billTable(ctx, t, u); },
  '5|CHIP: Another question. CHIP 2: You get': x => { const { ctx, t } = x, ti = W_(x, 'idea', 1.59), sp = 2 + 30 * E.inCubic(clamp(t / ti));   // ЭЛЕКТРОСЧЁТЧИК (тот же, что в #144): диск крутится всё быстрее; на «idea» стекло трескается, изнутри по дуге вылетает пружинка и падает
    numBg(ctx, t); const w = 520, h = 820, x0 = W / 2 - w / 2, y0 = H / 2 - h / 2 + 40, sh = t > ti ? Math.exp(-(t - ti) * 9) * Math.sin((t - ti) * 70) * 10 : 0;
    ctx.save(); ctx.translate(x0 + sh, y0); PA.kwhMeterFace(ctx, w, h, t * sp * .5, sp, t > ti ? 1 : 0); ctx.restore();
    if (t > ti) { const q = t - ti, P = [W / 2 + q * 700, H / 2 - 40 - q * 900 + q * q * 2200]; ctx.save(); ctx.translate(P[0], P[1]); ctx.rotate(q * 12); ctx.strokeStyle = '#c8c8d0'; ctx.lineWidth = 7; ctx.beginPath(); for (let i = 0; i <= 40; i++) { const a = i * .55; ctx.lineTo(Math.cos(a) * 26, -60 + i * 3); } ctx.stroke(); ctx.restore(); } },
  '5|Analysts quoted by Fortune': x => { const { ctx, t } = x, tb = W_(x, 'billion', 2.74), k = E.outBack(clamp((t - tb + .05) / .3));   // ЦИФРА: кубик Grok в центре с первого кадра; на «billion» под ним встаёт < $1 BILLION / YEAR (целиком в кадре); источник читается
    numBg(ctx, t); ctx.save(); ctx.translate(W / 2, H * .5); PA.grokCube(ctx, 0, 0, 120, { t, expr: t > tb + .2 ? 'worried' : 'smug' }); ctx.restore();
    if (k > 0) { ctx.save(); ctx.globalAlpha = clamp(k * 2); ctx.translate(W / 2, H * .66); ctx.scale(k, k); bigLine(ctx, '< $1 BILLION / YEAR', 0, 0, 110); ctx.restore(); }
    subLine(ctx, 'ANALYSTS VIA FORTUNE, MAY 2026', H * .86, 1); },

  '5|just across the state line in Mississippi.': x => { const { ctx, t } = x, tm = W_(x, 'Mississippi', 1.2);   // КАРТА штатов крупно: граница Теннесси–Миссисипи пунктиром, река Миссисипи слева; звезда MEMPHIS · COLOSSUS над линией; на «Mississippi» булавка SOUTHAVEN заметно южнее, в Миссисипи
    mapShot(ctx, t, { view: { c: [-90.05, 35.02], span: 1.0 }, labels: [{ text: 'TENNESSEE', at: [-89.8, 35.2], size: 40 }, { text: 'MISSISSIPPI', at: [-89.8, 34.86], size: 40 }], draw: (c, P) => {
      c.save(); c.strokeStyle = '#3a6aa8'; c.lineWidth = 18; c.lineCap = 'round'; c.beginPath(); [[-90.2, 35.4], [-90.08, 35.2], [-90.17, 35.05], [-90.28, 34.9], [-90.42, 34.6]].forEach((q, i) => { const Q = P(q); i ? c.lineTo(...Q) : c.moveTo(...Q); }); c.stroke();
      const k = clamp(t / .5), A2 = P([-90.15, 35.0]), B2 = P([-89.4, 35.0]); c.setLineDash([22, 14]); c.strokeStyle = '#ec5844'; c.lineWidth = 6; c.beginPath(); c.moveTo(...A2); c.lineTo(lerp(A2[0], B2[0], k), A2[1]); c.stroke(); c.setLineDash([]);
      const M = P([-90.05, 35.09]); c.fillStyle = '#ffd27a'; c.strokeStyle = '#141014'; c.lineWidth = 3; c.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 11 : 26, a = -Math.PI / 2 + i * Math.PI / 5; c.lineTo(M[0] + Math.cos(a) * r, M[1] + Math.sin(a) * r); } c.closePath(); c.fill(); c.stroke();
      c.font = "900 30px Bahnschrift, sans-serif"; c.fillStyle = '#f2e6c8'; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText('MEMPHIS · COLOSSUS', M[0] + 36, M[1]);
      if (t > tm) { const S2 = P([-90.0, 34.93]), d = E.outBack(clamp((t - tm) / .3)); c.save(); c.translate(S2[0], S2[1] - 40 * (1 - d)); c.fillStyle = '#c8312b'; c.beginPath(); c.arc(0, -34, 16, 0, Math.PI * 2); c.fill(); c.stroke(); c.beginPath(); c.moveTo(-8, -22); c.lineTo(0, 0); c.lineTo(8, -22); c.fill();
        c.fillStyle = '#141014'; c.fillRect(24, -52, 220, 40); c.fillStyle = '#f2e6c8'; c.font = "900 28px Bahnschrift, sans-serif"; c.fillText('SOUTHAVEN', 36, -32); c.restore(); } c.restore(); } }); },

  // ===== шаблоны «телефон» (ревью 1, S8): телефон в руке =====
  '5|In January 2026, after people used it': x => { const { ctx, t } = x, tf = W_(x, 'fake', EV(x, 1, 4)), st = clamp((t - tf + .05) / .18);   // ЭКРАН ТЕЛЕФОНА в руке: размытая фотография человека с меткой «AI»; на «fake» штамп FAKE ложится на неё
    phoneShot(ctx, t, { screen: (q, w, h) => { q.fillStyle = '#10141c'; q.fillRect(0, 0, w, h); q.save(); q.filter = 'blur(3px)'; q.fillStyle = '#6a7a90'; q.fillRect(w * .08, h * .14, w * .84, h * .56); q.fillStyle = '#c8b8a0'; q.beginPath(); q.arc(w / 2, h * .36, w * .16, 0, 7); q.fill();
      q.fillStyle = '#2a3a5a'; q.beginPath(); q.ellipse(w / 2, h * .66, w * .3, h * .14, 0, Math.PI, 0); q.fill(); q.restore(); q.fillStyle = '#c8312b'; q.beginPath(); q.roundRect(w * .62, h * .16, w * .26, h * .07, 6); q.fill(); q.fillStyle = '#fff'; q.font = `900 ${Math.round(w * .09)}px Bahnschrift, sans-serif`; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText('AI', w * .75, h * .195);
      q.fillStyle = '#8a93a2'; q.font = `700 ${Math.round(w * .06)}px Bahnschrift, sans-serif`; q.fillText('shared 2.3K times', w / 2, h * .78); if (st > 0) PA.stampText(q, w / 2, h * .42, w * .9, 'FAKE', st, -.2); } }); },
  '5|He was cutting usage limits on Grok': x => { const { ctx, t } = x, tl = W_(x, 'limits', EV(x, 0, 1));   // ПРИЛОЖЕНИЕ GROK в руке: подпись USAGE LIMIT и счётчик сообщений; на «limits» полоса лимита укорачивается вдвое
    const k = E.inOutCubic(clamp((t - tl) / .45)), n = Math.round(lerp(100, 50, k));
    phoneShot(ctx, t, { screen: (q, w, h) => { q.fillStyle = '#0e1116'; q.fillRect(0, 0, w, h); q.fillStyle = '#e8eef6'; q.font = `900 ${Math.round(w * .13)}px Bahnschrift, sans-serif`; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText('GROK', w / 2, h * .08);
      q.fillStyle = '#8a93a2'; q.font = `800 ${Math.round(w * .08)}px Bahnschrift, sans-serif`; q.fillText('USAGE LIMIT', w / 2, h * .34); q.fillStyle = '#2a3242'; q.beginPath(); q.roundRect(w * .1, h * .4, w * .8, h * .06, 8); q.fill();
      q.fillStyle = k > .5 ? '#f2a94e' : '#5df08a'; q.beginPath(); q.roundRect(w * .1, h * .4, w * .8 * lerp(1, .5, k), h * .06, 8); q.fill(); q.fillStyle = '#e8eef6'; q.font = `900 ${Math.round(w * .1)}px Bahnschrift, sans-serif`; q.fillText(`${n} messages / day`, w / 2, h * .54, w * .9); } }); },

  // ===== шаблоны-документы (ревью 1, S8) =====
  '5|That case is still going.': x => { const { ctx, t } = x, tg = W_(x, 'going', .92);   // ИСК NAACP v. xAI: заголовок и предмет иска; на «going» штамп PENDING целиком на листе и в кадре
    docShot(ctx, t, { head: 'court', org: 'NAACP v. xAI', title: 'COMPLAINT', size: 46, settle: .45, lines: ['Gas turbines,', 'Southaven, MS', '', 'Status:'], stamp: 'PENDING', stampAt: Math.max(.5, tg), stampX: .6, stampY: .6, stampScale: .8 }); },
  "5|That same year, Musk's AI business": x => { const { ctx, t } = x, t6 = W_(x, 'six', 4.2);   // ОТЧЁТ: шапка MUSK'S AI BUSINESS INCL. X целиком; строка OPERATING LOSS 2025; на «six» крупно вырастает красное −$6.4 BILLION
    docShot(ctx, t, { head: 'report', org: "MUSK'S AI BUSINESS", title: 'INCL. X', size: 50, push: 1.03, lines: ['OPERATING LOSS 2025', '', ''], big: { text: '−$6.4 BILLION', at: t6, line: 2, size: 104 } }); },
  '5|In July 2025, it praised Hitler': x => { const { ctx, t } = x, tm = W_(x, 'MechaHitler', 3.88);   // ЗАГОЛОВОК: крупное «MECHAHITLER» — JULY 2025; на «MechaHitler» штамп DELETED ложится прямо на заголовок (целиком в кадре)
    docShot(ctx, t, { head: 'letter', org: 'GROK POST · JULY 2025', title: '', size: 50, push: 1.03, lines: ['', '', ''], big: { text: '"MECHAHITLER"', at: .5, line: 1, col: '#1c1a20', size: 100 }, stamp: 'DELETED', stampAt: tm, stampX: .5, stampY: .42, stampScale: 1 }); },

  '5|Colossus was built to train Grok.': x => { const { ctx, t, T, cam, solo, s } = x, v = camView({ cx: 1260, cy: 500, k: 1.6 }, cam, .3, .5), tg = W_(x, 'Grok', s.snap ?? EV(x, 0, 1.38));   // ОБЩИЙ завод (крупнее и правее, чем пролёт #183): на «Grok» на освещённой стене проступает плоская проекция-граффити кубика Grok (в плоскости стены, светильник не закрыт)
    if (solo) return; const k = E.outCubic(clamp((t - tg + .05) / .4));
    ctx.save(); shake(ctx, cam); CX.factory(ctx, v, t, {});
    if (k > 0) { const P = toS(v, [1340, 520]), sz = 52 * v.k; ctx.save(); ctx.globalAlpha = k * .8; ctx.globalCompositeOperation = 'screen'; ctx.translate(P[0], P[1]); ctx.transform(1, -.06, 0, 1, 0, 0); flatGrok(ctx, sz); ctx.restore(); }
    ctx.restore(); },
  '5|And to power it fast, xAI ran gas turbines right': x => { const { ctx, t, T, cam, solo, s } = x, v = camView(CX.views.turb, cam, .3, .5), tt = W_(x, 'turbines', s.snap ?? EV(x, 0, 2.6));   // СРЕДНИЙ ряд турбин: ровно на «turbines» над выхлопами дрожит горячий воздух (рефракция плейта), клубы пара из труб
    if (solo) return; const k = E.outCubic(clamp((t - tt) / .3));
    ctx.save(); shake(ctx, cam); CX.factory(ctx, v, t, { puff: tt }); heatShimmer(ctx, v, t, k);
    ctx.restore(); },
  "5|NEIGHBOR: What's that hum?": x => { const { ctx, t, T, cam, solo, s, d } = x, tw = s.whip?.t ?? d * .45, th = W_(x, 'hum', EV(x, 1, .48)), ta = W_(x, 'apparently', d * .7), wu = whipU(t, tw);   // СРЕДНИЙ двое у сетки смотрят на завод: на «hum» сетка дрожит -> вип-пан на КРУПНО NEIGHBOR 2: на «apparently» пожимает плечами (плечи и ладони вверх)
    const va = camView({ cx: (N1[0] + N2[0]) / 2, cy: 810, k: 2.3 }, { ...cam, dx: 0 }, .2, .3), vb = camView({ cx: N2[0] + 10, cy: 790, k: 3.6 }, { ...cam, dx: 0 }, .2, .3), v = lerpView(va, vb, clamp(wu));
    const sh = E.outBack(clamp((t - ta) / .25)) * (1 - E.inOutCubic(clamp((t - ta - .7) / .3)));
    ctx.save(); shake(ctx, cam);
    CX.scene(ctx, v, t, T, { solo, under: (c, vv) => fenceShake(c, vv, t - th), cast: [
      nb1({ view: 'threeQuarter', facing: -1, keys: [[0, 'neutral'], [th, 'worried']], look: t < th ? [-.3, -.6] : [.4, -.2] }),
      nb2({ view: t < tw ? 'threeQuarter' : 'threeQuarter', facing: t < tw ? -1 : -1, keys: [[0, 'neutral'], [ta, 'calm']], look: t < tw ? [-.4, -.6] : [-.6, 0], ...shrug(N2, fsN, sh, -1) })] });
    ctx.restore(); },
  '5|NEIGHBOR: Can it be quieter?': x => { const { ctx, t, T, cam, solo, s, d } = x, tw = s.whip?.t ?? d * .45, tq = W_(x, 'quieter', EV(x, 0, .48)), tf = W_(x, 'future', d * .75), wu = whipU(t, tw);   // КРУПНО соседка: на «quieter» затыкает уши -> вип-пан на NEIGHBOR 2 (труба турбины за ним в кадре): на «future» турбина ревёт — клуб пара вырывается из трубы
    const hA = headOf(N1, fsN), hB = headOf(N2, fsN), va = camView({ cx: hA[0] + 10, cy: hA[1] + 60, k: 4.0 }, { ...cam, dx: 0 }, .15, .3), vb = camView({ cx: 880, cy: 690, k: 2.6 }, { ...cam, dx: 0 }, .15, .3), v = lerpView(va, vb, clamp(wu));
    const ek = E.outBack(clamp((t - tq + .1) / .3));
    ctx.save(); shake(ctx, cam);
    CX.scene(ctx, v, t, T, { solo, blur: 3, puff: tf, under: (c, vv) => { CX.roar(c, vv, t - tf, 3, .9, 0); CX.roar(c, vv, t - tf - .1, 2, .8, 0); }, cast: [
      nb1({ keys: [[0, 'neutral'], [tq, 'nervous']], look: [.4, -.2], ...ears(N1, fsN, ek) }),
      nb2({ keys: [[0, 'neutral'], [tf + .05, 'worried']], look: t < tf ? [-.7, 0] : [-.4, -.7] })] });
    ctx.restore(); },
  '5|The NAACP went to court over the turbines at the': x => { const { ctx, t, T, cam, solo, s } = x, v = camView({ cx: 920, cy: 800, k: 2.05 }, cam, .3, .4), tc = W_(x, 'court', s.snap ?? EV(x, 2, 1.5));   // ОБЩИЙ протест у забора: плакаты на древках сбоку от лиц; юрист протягивает иск COMPLAINT, соседка берёт его кистью и держит у груди; на «court» поднимает к плечу
    const f = CX.fsAt(1010), LWa = [930, 1010], NBa = [1110, 1010], P1a = [560, 1000], P2a = [1300, 990], tg = Math.max(.6, tc - .5);
    const mid = [lerp(LWa[0], NBa[0], .5), NBa[1] - 440 * f], give = A.hand(t, [[0, [LWa[0] + 70 * f, LWa[1] - 420 * f]], [tg - .5, [LWa[0] + 70 * f, LWa[1] - 420 * f]], [tg, mid], [tg + .25, mid], [tg + .6, null]]);
    const take = A.hand(t, [[tg - .45, null], [tg, mid], [tg + .3, [NBa[0] - 50 * f, NBa[1] - 470 * f]], [tc, [NBa[0] - 50 * f, NBa[1] - 470 * f]], [tc + .35, [NBa[0] - 60 * f, NBa[1] - 560 * f]]]), held = t < tg + .02;
    const doc = A.held((q) => { q.save(); q.rotate(-Math.PI / 2 - .1); PB.paper(q, 0, -60, 120, 0, { title: 'COMPLAINT', sub: 'NAACP v. xAI', lines: 5, tsize: 70 }); q.restore(); }, { abs: 0, id: 'complaint' });
    ctx.save(); shake(ctx, cam);
    CX.scene(ctx, v, t, T, { solo, cast: [
      { id: 'p1', C: C.P1, at: P1a, view: 'threeQuarter', facing: 1, keys: [[0, 'neutral']], look: [.5, -.4], R: { k: 1, to: [P1a[0] + 100 * f, P1a[1] - 430 * f] }, L: { k: 1, to: [P1a[0] + 100 * f, P1a[1] - 330 * f] },
        heldR: (c, P, sc) => PB.sign(c, P[0] + 20 * sc, P[1] + 40 * sc, sc * 1.1, 'CLEAN\nAIR', -.04) },
      { id: 'p2', C: C.P2, at: P2a, view: 'threeQuarter', facing: -1, keys: [[0, 'neutral']], look: [-.5, -.4], L: { k: 1, to: [P2a[0] - 80 * f, P2a[1] - 400 * f] },
        heldL: (c, P, sc) => PB.sign(c, P[0] - 20 * sc, P[1] + 40 * sc, sc * 1.1, 'LET US\nBREATHE', .05, '#e8f0e0') },
      { id: 'lw', C: C.LW, at: LWa, view: 'threeQuarter', facing: 1, keys: [[0, 'neutral']], look: [.6, -.1], R: give, heldR: held ? doc : null },
      { id: 'nb', C: C.N1, at: NBa, view: 'threeQuarter', facing: -1, keys: [[0, 'neutral'], [tc, 'smile']], look: [-.5, t > tc ? -.4 : .2], L: take, heldL: held ? null : doc }] });
    ctx.restore(); },
  '5|Yes, that Nvidia.': x => { const { ctx, t, T, cam, solo, s } = x, v = camView({ cx: 1750, cy: 520, k: 2.6 }, cam, .2, .6), tn = W_(x, 'Nvidia', s.snap ?? EV(x, 0, .76));   // ВСТАВКА чип с маркировкой NVIDIA вставлен в слот платы стойки (направляющие, защёлки); на «Nvidia» загорается индикатор, полоса вспыхивает
    if (solo) return; const k = E.outCubic(clamp((t - tn) / .25)), z = 1 + (cam.z - 1) * .6;
    ctx.save(); shake(ctx, cam); CI.scene(ctx, v, t, T, { blur: 6 }); ctx.fillStyle = 'rgba(4,10,12,.45)'; ctx.fillRect(0, 0, W, H);
    ctx.translate(W / 2, H / 2); ctx.scale(z, z); ctx.translate(-W / 2, -H / 2);
    slotBay(ctx, W / 2, H / 2 + 20, 1300);
    PB.chip(ctx, W / 2, H / 2 + 20, 1100, { glow: .15 + .85 * k }); chipLabel(ctx, W / 2, H / 2 + 20, 1100, 'NVIDIA', 'H100');
    if (k > 0) { glowSpot(ctx, W / 2, H / 2 + 120, 700, '118,185,0', .35 * k * Math.exp(-(t - tn) * 1.5)); glowSpot(ctx, W / 2 + 458, H / 2 - 182, 120, '110,255,160', .7 * k); }
    ctx.restore(); },
  "5|That's another story. We told it last time.": x => { const { ctx, t, T, cam, solo, s } = x, tt = W_(x, 'time', s.snap ?? EV(x, 0, 2.12));   // СРЕДНИЙ кабинет ведущего (R8): ведущий у сейфа тянет дверцу — сейф приоткрывается на 10–15°, внутри на полке латунный ключ из прошлой серии; на «time» по ключу пробегает блик
    const v = camView({ cx: 1430, cy: 430, k: 2.0 }, cam, .1, .3), AT = [1415, 800], pull = E.inOutSine(clamp((t - .35) / .6)), open = .16 + .2 * pull;
    const grab = A.hand(t, [[0, null], [.3, HO.doorPt(open, .5, .64)]]), R = { k: grab.k, to: t < .3 ? grab.to : HO.doorPt(open, .5, .64) };
    ctx.save(); shake(ctx, cam);
    HO.office(ctx, v, t, T, { solo, blur: true, safe: { open, glint: gauss(t, tt + .12, .2) }, host: { feet: AT, view: 'side', facing: 1, keys: [[0, 'neutral'], [tt, 'smug']], look: [.9, .1], R, grip: { R: t > .3 ? 'fist' : undefined } } });
    ctx.restore(); },
  '5|JENSEN: Nice chips.': x => { const { ctx, t, T, cam, solo, s, d } = x, tw = s.whip?.t ?? d * .55, tc = W_(x, 'chips', EV(x, 0, .22)), ts = W_(x, 'sir', d * .8), wu = whipU(t, tw);   // КРУПНО Дженсен вплотную к стойке: на «chips» стучит костяшкой по дверце (2 стука), рука опускается -> вип-пан на GUARD (средний, Дженсен у края): на «sir» охранник светит фонарём на бейдж CEO в руке Дженсена
    const J = JEN2, G = [930, 785], fj = CI.fsAt(J[1]), fg = CI.fsAt(G[1]), KN = [586, 556], bk = [KN[0] + 30, KN[1] + 14];
    const kn = A.hand(t, [[tc - .35, null], [tc - .05, bk], [tc, KN], [tc + .08, bk], [tc + .16, KN], [tc + .26, bk], [tc + .6, null]]);
    const BADGE = [J[0] + 18, J[1] - 340 * fj], bkk = clamp((t - ts + .1) / .12);
    const va = camView({ cx: J[0] - 40, cy: J[1] - 270, k: 3.0 }, { ...cam, dx: 0 }, .15, .3), vb = camView({ cx: 900, cy: 560, k: 2.4 }, { ...cam, dx: 0 }, .15, .3), v = lerpView(va, vb, clamp(wu));
    ctx.save(); shake(ctx, cam);
    CI.scene(ctx, v, t, T, { solo, blur: 3, cast: [
      { id: 'j', C: C.J, at: J, sp: 'JENSEN', view: 'threeQuarter', facing: -1, under: tuck(1), keys: [[0, 'smile']], look: t < tw ? [-.7, -.1] : [.7, 0], L: kn, R: { k: 1, to: BADGE }, heldR: A.held((q) => PB.badge(q, 30, 0, 60, Math.PI / 2 - .1), { abs: -Math.PI / 2, id: 'badge' }) },
      { id: 'g', C: C.G, at: G, sp: 'GUARD', view: 'threeQuarter', facing: -1, keys: [[0, 'stone']], look: [-.8, .2], R: { k: 1, to: [G[0] - 70 * fg, G[1] - 430 * fg] },
        heldR: (c, P, sc) => { const B = toS(v, BADGE); PB.flashlight(c, P[0], P[1], sc * 1.4, Math.atan2(B[1] - P[1], B[0] - P[0]), bkk, Math.hypot(B[0] - P[0], B[1] - P[1]) / (sc * 1.4) + 40); } }] });
    for (const q of [tc, tc + .16]) { const u = t - q; if (!solo && u > 0 && u < .1) { const P = toS(v, KN); glowSpot(ctx, P[0], P[1], 24 * v.k, '230,240,255', .5 * (1 - u / .1)); } }
    if (!solo && bkk > 0) { const B = toS(v, BADGE); glowSpot(ctx, B[0], B[1] - 10 * v.k, 70 * v.k, '255,246,210', .55 * bkk); }
    ctx.restore(); },
  '5|JENSEN: Not anymore.': x => { const { ctx, t, T, cam, solo, s } = x, ta = W_(x, 'anymore', s.snap ?? EV(x, 0, .24)), J = JEN2, fj = CI.fsAt(J[1]);   // СРЕДНИЙ Дженсен улыбается: на «anymore» кладёт бейдж CEO в карман кожанки (кисть с бейджем к карману, бейдж уходит в карман, кисть выходит пустой)
    const v = camView({ cx: J[0] + 120, cy: 560, k: 2.5 }, cam, .25, .5), POCKET = [J[0] + 22, J[1] - 250 * fj];
    const R = A.hand(t, [[0, [J[0] + 18, J[1] - 340 * fj]], [ta - .05, [J[0] + 18, J[1] - 340 * fj]], [ta + .25, [POCKET[0], POCKET[1] - 14]], [ta + .42, [POCKET[0], POCKET[1] + 6]], [ta + .8, null]]), sink = clamp((t - ta - .22) / .2);
    ctx.save(); shake(ctx, cam);
    CI.scene(ctx, v, t, T, { solo, cast: [{ id: 'j', C: C.J, at: J, sp: 'JENSEN', view: 'threeQuarter', facing: 1, under: tuck(0), keys: [[0, 'smile'], [ta + .2, 'grin']], look: [.3, .1], R,
      heldR: sink < 1 ? (c, P, sc) => { const Pp = toS(v, POCKET); c.save(); if (sink > 0) { c.beginPath(); c.rect(0, 0, W, Pp[1]); c.clip(); } PB.badge(c, P[0], P[1] + 26 * sc * (1 + sink), 60 * sc, -.08); c.restore(); A.track(c, 'badge', P, 'held'); } : null,
      after: (c, o) => { const Pp = toS(v, POCKET), s2 = o.s; c.save(); c.fillStyle = 'rgba(0,0,0,.55)'; c.beginPath(); c.roundRect(Pp[0] - 30 * s2, Pp[1] - 3 * s2, 60 * s2, 7 * s2, 3 * s2); c.fill(); c.strokeStyle = 'rgba(200,190,170,.35)'; c.lineWidth = 2 * s2; c.beginPath(); c.moveTo(Pp[0] - 30 * s2, Pp[1] - 4 * s2); c.lineTo(Pp[0] + 30 * s2, Pp[1] - 4 * s2); c.stroke(); c.restore(); if (sink >= 1) A.track(c, 'badge', Pp, 'gone'); } }] });
    ctx.restore(); },
  '5|CHIP: Another question. CHIP 2: Another bill.': x => { const { ctx, t, T, cam, solo, s, d } = x, tw = s.whip?.t ?? d * .5, tb = W_(x, 'bill', d * .7), wu = whipU(t, tw);   // СВЕРХКРУПНО: сначала оба чипа рядом в слотах (один кадр), CHIP говорит -> вип-пан на CHIP 2 (наклейка #2, другой взгляд); на «bill» косится вниз
    if (solo) return; const zo = lerp(.55, 1, E.inOutCubic(clamp((t - .35) / .5))), pan = W * .92 * clamp(wu) + (1 - zo) * 0, z = (1 + (cam.z - 1) * .5) * zo, tk = sp => speaking(sp, T) ? .45 + .45 * Math.abs(Math.sin(T * 17)) : 0;
    ctx.save(); shake(ctx, cam); CI.scene(ctx, { cx: 1638, cy: 520, k: 3 }, t, T, { blur: 6 }); ctx.fillStyle = 'rgba(4,10,12,.55)'; ctx.fillRect(0, 0, W, H);
    ctx.translate(W / 2, H / 2); ctx.scale(z, z); ctx.translate(-W / 2 - pan - (1 - zo) * W * .46 * (1 - clamp(wu)), -H / 2);
    slotBay(ctx, W / 2 + W * .46, H / 2 + 20, W * 2.3);
    PB.chip(ctx, W / 2, H / 2 + 20, 1000, { eyes: true, look: t < tw ? [.3, .1] : [.9, 0], talk: tk('CHIP'), blink: (t % 2.3) < .1 }); chipLabel(ctx, W / 2, H / 2 + 20, 1000, 'NVIDIA', '#1');
    PB.chip(ctx, W / 2 + W * .92, H / 2 + 20, 1000, { eyes: true, look: t < tb ? [-.8, 0] : [-.2, .9], talk: tk('CHIP 2'), blink: ((t + 1) % 2.7) < .1 }); chipLabel(ctx, W / 2 + W * .92, H / 2 + 20, 1000, 'NVIDIA', '#2');
    ctx.restore(); },
  '5|Now picture it like this.': x => { const { ctx, t, T, cam, solo, s } = x, v = camView(ST.views.wide, cam, .3, .5), tp = W_(x, 'picture', EV(x, 0, .14));   // ОБЩИЙ стадион в темноте: на «picture» прожекторы включаются по одному — у каждого свой луч и свет на своей части поля (до включения — нет)
    if (solo) return; const on = [0, 1, 2, 3].map(i => E.outCubic(clamp((t - tp - i * .2) / .08)));
    ctx.save(); shake(ctx, cam); ST.scene(ctx, v, t, T, {}); stadiumDark(ctx, v, on); ST.floods(ctx, v, on); ctx.restore(); },
  '5|You build the biggest stadium in the world for': x => { const { ctx, t, T, cam, solo, s } = x, v = camView({ cx: 900, cy: 640, k: 1.55 }, cam, .3, .5), tb = W_(x, 'biggest', EV(x, 0, .58)), tt = W_(x, 'team', EV(x, 1, 2.48));   // СРЕДНИЙ поле: на «biggest» на табло ценник «$$$$»; к «team» на поле выбегает команда (6 игроков в майках GROK), видна до конца плана
    const t0 = tt - .6, run = i => { const u = t - t0 - i * .09, at = [-120 + u * 1050 - (i % 3) * 140, 862 + (i % 2) * 22 + Math.floor(i / 3) * 8], ph = u * 2.6 + i * .37, pl = C.PL[i % 3];
      return u > 0 && { id: 'pl' + i, C: pl, at, view: 'side', facing: 1, keys: [[0, 'grin']], pose: { legs: gait(pl, 'run', ph, { view: 'side', facing: 1 }).legs } }; };
    ctx.save(); shake(ctx, cam);
    ST.scene(ctx, v, t, T, { solo, under: c => ST.board(c, v, '$$$$', clamp((t - tb) / .15)), cast: [0, 1, 2, 3, 4, 5].map(run) });
    ctx.restore(); },
  "5|And your team can't sell enough tickets.": x => { const { ctx, t, T, cam, solo, s } = x, v = camView({ cx: 560, cy: 840, k: 1.9 }, cam, .25, .5), tk = W_(x, 'tickets', s.snap ?? EV(x, 1, 1.24));   // ВСТАВКА пустая касса TICKETS (низ будки и земля в кадре); на «tickets» перед будкой по земле катится перекати-поле — подпрыгивает и уходит за кадр
    if (solo) return; ctx.save(); shake(ctx, cam); ST.scene(ctx, v, t, T, { blur: 3 });
    const B = toS(v, [470, 990]); PB.booth(ctx, B[0], B[1], 300 * v.k);
    if (t > tk - .6) { const u = t - tk + .6, X = 1150 - u * 520, hop = Math.abs(Math.sin(u * 6)) * 26 * Math.exp(-u * .6), P = toS(v, [X, 1012 - hop]); PA.tumble2(ctx, P[0], P[1] - 34 * v.k, 34 * v.k, -u * 7);
      ctx.save(); ctx.fillStyle = 'rgba(0,0,0,.3)'; const G0 = toS(v, [X, 1014]); ctx.beginPath(); ctx.ellipse(G0[0], G0[1], 30 * v.k * (1 - hop / 60), 6 * v.k, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore(); }
    ctx.restore(); },
  '5|COACH: Full house tonight?': x => { const { ctx, t, T, cam, solo, s, d } = x, tw = s.whip?.t ?? d * .5, tn = W_(x, 'tonight', EV(x, 0, .44)), tm = W_(x, 'mascot', d * .75), wu = whipU(t, tw);   // КРУПНО тренер команды (футболка GROK): на «tonight» рука-козырёк у лба, голова слева направо по пустым трибунам -> вип-пан на USHER: на «mascot» показывает рукой на маскота в костюме, который машет флажком в кресле
    const CO = ST.CFG.coach, US = ST.CFG.usher, fc = ST.fsAt(905), sc = clamp((t - tn) / 1.0), look = t < tn ? [.5, -.2] : [lerp(-.9, .9, E.inOutSine(sc)), -.6];
    const va = camView({ cx: CO[0] + 20, cy: CO[1] - 220, k: 3.4 }, { ...cam, dx: 0 }, .15, .3), vb = camView({ cx: 1180, cy: 720, k: 2.6 }, { ...cam, dx: 0 }, .15, .3), v = lerpView(va, vb, clamp(wu));
    const visor = A.hand(t, [[tn - .25, null], [tn + .05, [CO[0] + 30 * fc, CO[1] - 770 * fc]], [tw, [CO[0] + 30 * fc, CO[1] - 770 * fc]], [tw + .3, null]]), pt = A.hand(t, [[tm - .25, null], [tm + .05, [US[0] + 150 * fc, US[1] - 640 * fc]]]);
    ctx.save(); shake(ctx, cam);
    ST.scene(ctx, v, t, T, { solo, under: c => mascotSeat(c, v, t, { wave: t > tm - .1 ? 1 : 0 }), cast: [
      { id: 'c', C: C.CO, at: CO, sp: 'COACH', view: 'threeQuarter', facing: 1, keys: [[0, 'neutral'], [tn, 'question']], look, turn: t > tn ? look[0] * .25 : 0, R: visor },
      { id: 'u', C: C.US, at: US, sp: 'USHER', view: 'threeQuarter', facing: -1, keys: [[0, 'smile']], look: t < tm ? [-.6, 0] : [.5, -.5], R: pt, heldR: pt.k > .3 ? (c, P, sc2) => finger(c, P, sc2, -Math.PI * .3, 1) : null }] });
    ctx.restore(); },
  '5|COACH: Whose mascot?': x => { const { ctx, t, T, cam, solo, s, d } = x, tw = s.whip?.t ?? d * .5, to = W_(x, 'Ours', d * .6), wu = whipU(t, tw);   // ОБЩИЙ тренер и капельдинер, маскот в кресле на трибуне с начала плана -> вип-пан на USHER с маскотом: на «Ours» маскот кувырком падает за ряд кресел (видно в чистом кадре)
    const CO = ST.CFG.coach, US = ST.CFG.usher, fall = clamp((t - Math.max(to, tw + .3)) / .45);
    const va = camView({ cx: 960, cy: 720, k: 1.9 }, { ...cam, dx: 0 }, .15, .3), vb = camView({ cx: 1200, cy: 700, k: 2.4 }, { ...cam, dx: 0 }, .15, .3), v = lerpView(va, vb, clamp(wu));
    ctx.save(); shake(ctx, cam);
    ST.scene(ctx, v, t, T, { solo, under: c => mascotSeat(c, v, t, { fall, wave: fall > 0 ? 0 : 1 }), cast: [
      { id: 'c', C: C.CO, at: CO, sp: 'COACH', view: 'threeQuarter', facing: 1, keys: [[0, 'question']], look: [.7, -.3] },
      { id: 'u', C: C.US, at: US, sp: 'USHER', view: 'threeQuarter', facing: -1, keys: [[0, 'smile'], [to + .3, 'worried']], look: t < to ? [-.6, 0] : [.5, -.4] }] });
    ctx.restore(); },
  '5|ACCOUNTANT: Revenue?': x => { const { ctx, t, T, cam, solo, s, d } = x, tw = s.whip?.t ?? d * .6, wu = whipU(t, tw), tc = W_(x, 'Coming', d * .8);   // СРЕДНИЙ двое бухгалтеров у стола (стол на уровне пояса, ноги за столешницей): ACCOUNTANT ведёт пальцем по пустой графе REVENUE ведомости перед собой -> вип-пан на ACCOUNTANT 2: на «Coming» подносит запястье к груди (предплечье горизонтально) и смотрит на часы
    const A1 = SXP.R1, A2 = SXP.R2, f = SXF, LG = [1230, 800], row = A.hand(t, [[0, null], [.25, [1195, 788]], [.85, [1300, 790]], [tw, [1300, 790]], [tw + .3, null]]);
    const wk = A.hand(t, [[tc - .4, null], [tc - .05, [A2[0] - 105 * f, A2[1] - 520 * f]]]);
    const va = camView({ cx: 1300, cy: 640, k: 2.1 }, { ...cam, dx: 0 }, .15, .3), vb = camView({ cx: 1520, cy: 600, k: 2.3 }, { ...cam, dx: 0 }, .15, .3), v = lerpView(va, vb, clamp(wu));
    ctx.save(); shake(ctx, cam);
    SX.scene(ctx, v, t, T, { solo, top: c => ledger2(c, v, LG), cast: [
      atTable({ id: 'a1', C: C.A1, at: A1, sp: 'ACCOUNTANT', view: 'threeQuarter', facing: 1, light: SX.LIGHT_R, keys: [[0, 'worried']], look: [-.2, .9], reach: 'L', L: row, heldL: row.k > .5 ? (c, P, sc) => finger(c, P, sc, Math.PI * .1, 1) : null }),
      atTable({ id: 'a2', C: C.A2, at: A2, sp: 'ACCOUNTANT 2', view: 'threeQuarter', facing: -1, light: SX.LIGHT_R, keys: [[0, 'smile'], [tc, 'calm']], look: wk.k > .6 ? [-.5, .8] : [-.6, 0], L: wk, heldL: wk.k > .3 ? (c, P, sc) => PB.wristWatch(c, P, sc) : null })] });
    ctx.restore(); },
  '5|ACCOUNTANT: Costs?': x => { const { ctx, t, T, cam, solo, s } = x, v = camView({ cx: 1340, cy: 620, k: 1.6 }, cam, .25, .5), th = W_(x, 'here', s.snap ?? EV(x, 0, 1.51));   // ОБЩИЙ стол: на «here» сверху (из-за края кадра) на стол падает толстая стопка счетов — шлепок, листы подпрыгивают; бухгалтеры отшатываются
    const fl = A.toss(t, { t0: th - .28, from: [1420, 180], to: [1420, 818], h: 0, dur: .28, spin: 0, flat: 1, bounce: .0 }), q = t - th, bo = q > 0 && q < .2 ? Math.sin(q / .2 * Math.PI) * 10 : 0;
    ctx.save(); shake(ctx, cam);
    SX.scene(ctx, v, t, T, { solo, top: c => { ledger2(c, v, [1230, 800]); if (fl.state !== 'held') { const P = toS(v, [fl.P[0], fl.P[1] - bo]); PB.billStack(c, P[0], P[1], 150 * v.k, 16); A.track(c, 'bills', P, fl.state === 'air' ? 'air' : 'lying'); } }, cast: [
      atTable({ id: 'a1', C: C.A1, at: SXP.R1, sp: 'ACCOUNTANT', view: 'threeQuarter', facing: 1, light: SX.LIGHT_R, keys: [[0, 'worried'], [th, 'nervous']], look: [.4, .6], lean: -.08 * clamp(q / .2) }),
      atTable({ id: 'a2', C: C.A2, at: SXP.R2, sp: 'ACCOUNTANT 2', view: 'threeQuarter', facing: -1, light: SX.LIGHT_R, keys: [[0, 'smile']], look: [-.6, .5] })] });
    if (!solo && t > th) glowSpot(ctx, ...toS(v, [1420, 800]), 160 * v.k, '255,240,210', .25 * Math.exp(-(t - th) * 5));
    ctx.restore(); },
  '5|In February, Musk folded xAI into his rocket': x => { const { ctx, t, T, cam, solo, s } = x, tS = W_(x, 'SpaceX', s.snap ?? EV(x, 1, 3.36));   // ОБЩИЙ переговорная SpaceX: договор SPACEX + xAI лежит на стекле стола; Маск держит штамп в кисти, на «SpaceX» опускает руку и бьёт — оттиск MERGED в плоскости листа; наезд на лист (головы в кадре)
    const push = E.inOutCubic(clamp((t - tS - .05) / .45)), v = camView(lerpView({ cx: 560, cy: 640, k: 1.4 }, { cx: 720, cy: 640, k: 1.8 }, push), cam, .25, .4);
    const DOC = { x: 120, y: 55, w: 70, h: 38, a: -.05 }, AT = TABLE.pt(DOC.x + 8, DOC.y), pr = A.press(t, { t0: tS, at: AT, from: [SXP.L2[0] + 40, 700], fs: SXF, tip: [0, 34], come: .5 });
    ctx.save(); shake(ctx, cam);
    SX.scene(ctx, v, t, T, { solo, top: c => TABLE.item(c, v, { ...DOC, id: 'merger' }, (q, w, h) => mergerDoc(q, w, h, pr.mark ? clamp((t - tS) / .1) : 0)), cast: [
      atTable({ id: 'b', C: C.BM, at: SXP.L1, view: 'threeQuarter', facing: 1, light: SX.LIGHT_L, keys: [[0, 'neutral'], [tS, 'smirk']], look: [.6, .6] }),
      atTable({ id: 'm', C: C.M, at: SXP.L2, sp: 'MUSK', view: 'threeQuarter', facing: 1, light: SX.LIGHT_L, keys: [[0, 'smug']], look: [.4, .8], reach: 'R', R: pr, heldR: A.held(A.PROP.stamp(), { abs: Math.PI / 2, id: 'stamp' }) })] });
    ctx.restore(); },
  '5|BOARD MEMBER: Rockets and chatbots?': x => { const { ctx, t, T, cam, solo, s, d } = x, tw = s.whip?.t ?? d * .4, tc = W_(x, 'chatbots', EV(x, 0, .56)), tb = W_(x, 'burn', d * .7), wu = whipU(t, tw);   // СРЕДНИЙ член совета (слева, как в #224): на «chatbots» поднимает бровь и держит -> вип-пан на КРУПНО MUSK (справа, полка с ракетами за ним): на «burn» из сопла модели тонкая струйка дыма
    const BMa = [300, 1080], Ma = [690, 1080], va = camView({ cx: 330, cy: 560, k: 2.3 }, { ...cam, dx: 0 }, .15, .3), vb = camView({ cx: 560, cy: 520, k: 2.4 }, { ...cam, dx: 0 }, .15, .3), v = lerpView(va, vb, clamp(wu));
    const br = E.outCubic(clamp((t - tc) / .15));
    ctx.save(); shake(ctx, cam);
    SX.scene(ctx, v, t, T, { solo, under: c => thinSmoke(c, v, t - tb, [292, 418]), cast: [
      atTable({ id: 'b', C: C.BM, at: BMa, sp: 'BOARD MEMBER', view: 'threeQuarter', facing: 1, light: SX.LIGHT_L, keys: [[0, 'neutral'], [tc, 'question']], look: [.6, -.1], blinkOff: t > tc - .1, brows: br > .5 ? ['flat', 'up'] : undefined }),
      atTable({ id: 'm', C: C.M, at: Ma, sp: 'MUSK', view: 'threeQuarter', facing: -1, light: SX.LIGHT_L, keys: [[0, 'smug']], look: [-.6, 0] })] });
    ctx.restore(); },
  '5|And this month, Musk admitted something remarkable.': x => { const { ctx, t, T, cam, solo, s } = x, v = camView({ cx: MS.at[0] + 50, cy: 700, k: 2.8 }, cam, .2, .4), tr = W_(x, 'remarkable', s.snap ?? EV(x, 0, 1.82));   // КРУПНО Маск печатает: телефон у груди в обеих кистях экраном к нему, большие пальцы бегают; на «remarkable» пальцы замирают
    const typingOn = t < tr, j = typingOn ? Math.sin(t * 31) * 4 : 0, j2 = typingOn ? Math.cos(t * 27) * 4 : 0;
    ctx.save(); shake(ctx, cam);
    SB.office(ctx, v, t, T, { solo, blur: 3, musk: { at: MS.at, fs: MS.fs, view: 'threeQuarter', facing: 1, keys: [[0, 'smug'], [tr, 'stone']], look: [.35, .9], R: { k: 1, to: MS.chest }, heldR: A.held(phoneBack, { abs: -Math.PI / 2 + .12, id: 'phone' }),
      L: { k: 1, to: [MS.chest[0] - 18 + j, MS.chest[1] - 14 + j2] } } });
    if (!solo) { const P = toS(v, MS.chest); glowSpot(ctx, P[0] - 10, P[1] - 60, 120, '150,190,255', .16); }
    ctx.restore(); },
  '5|Built for Grok.': x => { const { ctx, t, T, cam, solo, s } = x, v = camView({ cx: 1760, cy: 560, k: 3.4 }, cam, .2, .5), tg = W_(x, 'Grok', s.snap ?? EV(x, 0, .52));   // ВСТАВКА бирка PROPERTY OF GROK на ручке дверцы стойки; на «Grok» бирка раскачивается
    if (solo) return; const sw = .05 * Math.sin(t * 2.2) + (t > tg ? .5 * Math.exp(-(t - tg) * 2.5) * Math.sin((t - tg) * 9) : 0);
    ctx.save(); shake(ctx, cam); CI.scene(ctx, v, t, T, {}); const P = toS(v, [1847, 560]); PB.tag(ctx, P[0], P[1], 64 * v.k, sw); ctx.restore(); },
  '5|What do you think happens next?': x => { const { ctx, t, T, cam, solo, s } = x, v = camView({ cx: 960, cy: 540, k: 1.0 }, cam, .1, .5), tn = W_(x, 'next', s.snap ?? EV(x, 0, .82));   // ОБЩИЙ пустая переговорная: на «next» дверь на правой стене открывается — клин света по комнате
    if (solo) return; ctx.save(); shake(ctx, cam); MR.scene(ctx, v, t, T, { under: c => MR.door(c, v, E.inOutCubic(clamp((t - tn) / .45))) }); ctx.restore(); },
  // ===== L10 xAI (ревью 1: Grok говорит ртом на своих словах; инженеры спиной к нам у мониторов; самолётики прилетают из-за края и остаются лежать — R11) =====
  '5|So how much was Grok actually bringing in?': x => { const { ctx, t, T, cam, solo, s } = x, v = camView({ cx: 990, cy: 810, k: 4.0 }, cam, .15, .5), ti = W_(x, 'in', s.snap ?? EV(x, 0, 1.84));   // КРУПНО кубик Grok на столе; на «in» рядом с ним копилка опрокидывается на бок (поворот вокруг опоры) — пустая: из щели вылетает одна моль
    if (solo) return; const fl = E.outBack(clamp((t - ti) / .35)), mo = t - ti - .3;
    ctx.save(); shake(ctx, cam);
    XA.office(ctx, v, t, T, { blur: 3, items: [cube(v, { t, expr: t > ti + .2 ? 'worried' : 'smug', look: t > ti ? [-.8, .4] : [0, 0] }), { y: 905, draw: c => { const P = toS(v, [915, 876]), w = 70 * v.k, s2 = w / 200;
      c.save(); const fq = clamp(fl), up = Math.sin(Math.PI * fq) * 40 * s2 + 26 * s2 * fq; c.translate(P[0] + 30 * s2 * fq, P[1] - 70 * s2 - up); c.rotate(Math.PI * fl); c.translate(-P[0], -(P[1] - 70 * s2)); PB.piggyBank(c, P[0], P[1], w, 0); c.restore(); A.track(c, 'piggy', P, 'placed');
      if (mo > 0 && mo < 1.4) { const M = [P[0] - 40 * s2 + mo * 120 * v.k, P[1] - 110 * s2 - mo * 160 * v.k + Math.sin(mo * 14) * 8 * v.k]; c.fillStyle = '#c8bca0'; for (const sd of [-1, 1]) { c.beginPath(); c.ellipse(M[0] + sd * 6 * v.k, M[1], 7 * v.k, 4 * v.k * Math.abs(Math.sin(mo * 30)), sd * .5, 0, Math.PI * 2); c.fill(); } } } }] });
    ctx.restore(); },
  '5|GROK: Is that bad?': x => { const { ctx, t, T, cam, solo, s, d } = x, tw = s.whip?.t ?? d * .6, tb = W_(x, 'bad', EV(x, 1, .32)), te = W_(x, 'early', d * .75), wu = whipU(t, tw);   // СВЕРХКРУПНО кубик говорит (рот на словах GROK): на «bad» очки сползают вниз и остаются перекошены, капля пота -> вип-пан (заканчивается до реплики) на MUSK: на «early» отмахивается рукой 2–3 раза
    const sl = E.outBack(clamp((t - tb) / .25)), wave = A.hand(t, [[te - .3, null], [te - .05, [XA.CFG.muskAt[0] + 120 * XA.CFG.muskFs, XA.CFG.muskAt[1] - 600 * XA.CFG.muskFs]]]), wv = t > te ? Math.sin((t - te) * 16) * Math.exp(-(t - te) * 1.5) : 0;
    const va = camView({ cx: 1030, cy: 818, k: 5.6 }, { ...cam, dx: 0 }, .1, .3), vb = camView({ cx: 1150, cy: 560, k: 2.0 }, { ...cam, dx: 0 }, .15, .2), v = lerpView(va, vb, clamp(whipU(t, Math.min(tw, te - WHIP_DUR - .05))));
    ctx.save(); shake(ctx, cam);
    XA.office(ctx, v, t, T, { solo, blur: 3, items: [cube(v, { t, expr: 'worried', look: [-.1, 2.3 * sl], sweat: sl })],
      cast: [muskX({ keys: [[0, 'neutral'], [te, 'smug']], look: [-.6, .5], R: wave.k > .01 ? { k: wave.k, to: [wave.to[0] + 40 * wv, wave.to[1] - 10 * Math.abs(wv)] } : wave, heldR: wave.k > .5 ? (c, P, sc) => openHand(c, P, sc, -Math.PI / 2 + .6 * wv) : null })] });
    ctx.restore(); },
  '5|GROK: How early?': x => { const { ctx, t, T, cam, solo, s, d } = x, tw = s.whip?.t ?? d * .55, ta = W_(x, 'asking', EV(x, 0, 1.29)), wu = whipU(t, tw);   // КРУПНО кубик спрашивает (кружка #1 BOSS стоит рядом на столе) -> вип-пан: Маск берёт кружку за ручку и на «asking» переворачивает и накрывает кубик
    const [cx, cy, cs] = XA.CFG.cube, M = XA.CFG.muskAt, f = XA.CFG.muskFs, MUG0 = [cx + 120, cy + 4], OVER = [cx, cy - cs * 2.7], mw = cs * 2.3;
    const R = A.hand(t, [[tw, null], [tw + .35, [MUG0[0] + 30, MUG0[1] - 60]], [ta - .3, [cx + 40, OVER[1] - 30]], [ta, [cx + 20, cy - cs * 2.15]], [ta + .25, [cx + 20, cy - cs * 2.15]], [ta + .55, null]]);
    const inHand = t > tw + .35 && t < ta + .25, flip = E.inOutCubic(clamp((t - ta + .35) / .3)), down = t >= ta + .25;
    const va = camView({ cx: 1060, cy: 818, k: 4.4 }, { ...cam, dx: 0 }, .1, .3), vb = camView({ cx: 1110, cy: 600, k: 2.0 }, { ...cam, dx: 0 }, .15, .2), v = lerpView(va, vb, clamp(wu));
    ctx.save(); shake(ctx, cam);
    XA.office(ctx, v, t, T, { solo, blur: 3, items: [!down && cube(v, { t, T, expr: 'worried', look: t > tw ? [.8, -.6] : [.3, 0] }),
      { y: 906, draw: c => { if (inHand) return; const P = toS(v, down ? [cx, cy + 4] : MUG0); if (down) PB.mugDown(c, P[0], P[1], mw * v.k); else uprightMug(c, P[0], P[1], mw * v.k); A.track(c, 'mug', P, 'placed'); } }],
      cast: [wu > .2 && muskX({ keys: [[0, 'neutral'], [ta, 'smug']], look: [-.7, .5], L: R, heldL: inHand ? (c, P, sc) => { c.save(); c.translate(P[0] - mw * .45 * v.k, P[1] + mw * .55 * v.k); c.rotate(Math.PI * flip); if (flip < .5) uprightMug(c, 0, mw * .5 * v.k, mw * v.k); else PB.mugDown(c, 0, mw * .5 * v.k, mw * v.k); c.restore(); A.track(c, 'mug', P, 'held'); } : null })] });
    ctx.restore(); },
  "5|It didn't help that Grok kept making headlines for": x => { const { ctx, t, T, cam, solo, s } = x, v = camView({ cx: 1030, cy: 760, k: 3.1 }, cam, .25, .3), th = W_(x, 'headlines', s.snap ?? EV(x, 1, 1.72));   // СРЕДНИЙ Grok в бумажной короне в центре кадра (инженеры размыты у краёв): на «headlines» из-за краёв кадра в него летят самолётики-заголовки, бьются о кубик и ложатся на стол (остаются)
    const [cx, cy, cs] = XA.CFG.cube, P2 = PLANES_ON_DESK.slice(0, 2);
    ctx.save(); shake(ctx, cam);
    XA.office(ctx, v, t, T, { solo, blur: 3, items: [cube(v, { t, expr: t > th + .3 ? 'worried' : 'smug' }), { y: 901, draw: c => crownOn(c, v, 0) },
      { y: 905, draw: c => P2.forEach(([x2, y2, a, dd, txt], i) => { const t0 = th + i * .22, u = clamp((t - t0) / .5); if (u <= 0) return; const st = [cx - dd * 760, cy - 300 + i * 40], hit = [cx - dd * cs * 1.2, cy - cs * 1.3], q = u < .7 ? E.outCubic(u / .7) : 1;
        const p = u < .7 ? [lerp(st[0], hit[0], q), lerp(st[1], hit[1], q)] : [lerp(hit[0], x2, (u - .7) / .3), lerp(hit[1], y2, E.inCubic((u - .7) / .3))], P = toS(v, p);
        PA.plane2(c, P[0], P[1], 120 * v.k, { dir: dd, a: u < .7 ? .15 * dd : a * (u - .7) / .3, lie: u < .7 ? 0 : (u - .7) / .3, text: txt }); A.track(c, 'plane', P, u >= 1 ? 'lying' : 'air'); }) }],
      cast: [engS('L', { ...typeL(t) }), engS('R', { ...typeR(t) })] });
    ctx.restore(); },
  '5|Indonesia and Malaysia blocked it.': x => { const { ctx, t, T, cam, solo, s } = x, v = camView({ cx: 1030, cy: 830, k: 3.2 }, cam, .15, .5), ti = W_(x, 'Indonesia', 0), tm = W_(x, 'Malaysia', 1.14);   // ВСТАВКА стол: два первых самолётика лежат; на «Indonesia» прилетает и ложится «BLOCKED IN INDONESIA», на «Malaysia» — «BLOCKED IN MALAYSIA» (надписи на крыле, внутри бумаги)
    if (solo) return;
    ctx.save(); shake(ctx, cam);
    XA.office(ctx, v, t, T, { blur: 3, items: [cube(v, { t, expr: t > tm ? 'worried' : 'smug', look: [0, .6] }), { y: 901, draw: c => crownOn(c, v, 0) }, planesLying(v, 2), { y: 906, draw: c => PLANES_ON_DESK.slice(2).forEach(([x2, y2, a, dd, txt], i) => {
      const t0 = (i ? tm : ti) - .3, u = clamp((t - t0) / .4); if (u <= 0) return; const st = [x2 - dd * 520, y2 - 260], p = [lerp(st[0], x2, E.outCubic(u)), lerp(st[1], y2, E.inCubic(u))], P = toS(v, p);
      PA.plane2(c, P[0], P[1], 150 * v.k, { dir: dd, a: lerp(.25 * dd, a, u), lie: u, text: txt }); A.track(c, 'plane', P, u >= 1 ? 'lying' : 'air'); }) }] });
    ctx.restore(); },
  "5|GROK: I can explain.": x => { const { ctx, t, T, cam, solo, s, d } = x, tw = s.whip?.t ?? d * .7, tx = W_(x, 'explain', EV(x, 0, .38)), td = W_(x, "don't", d * .8), wu = whipU(t, tw);   // КРУПНО кубик в короне (самолётики лежат на столе): на «explain» корона съезжает набок с опорой на ребро -> вип-пан: Маск у стола; на «don't» берёт корону с кубика и поднимает
    const [cx, cy, cs] = XA.CFG.cube, M = XA.CFG.muskAt, f = XA.CFG.muskFs, tilt = E.outBack(clamp((t - tx) / .3)), CR = [cx + cs * .9, cy - cs * 2.3];
    const R = A.hand(t, [[td - .45, null], [td - .05, CR], [td + .05, CR], [td + .45, [CR[0] + 60, CR[1] - 170]]]), lifted = t > td - .05;
    const va = camView({ cx: 1030, cy: 790, k: 4.0 }, { ...cam, dx: 0 }, .1, .3), vb = camView({ cx: 1100, cy: 640, k: 2.0 }, { ...cam, dx: 0 }, .15, .2), v = lerpView(va, vb, clamp(wu));
    const em = clamp((t - tx) / .12);
    ctx.save(); shake(ctx, cam);
    XA.office(ctx, v, t, T, { solo, blur: 3, items: [cube(v, { t, T, expr: em > .5 ? 'worried' : 'grin', look: [0, .3] }), !lifted && { y: 901, draw: c => crownOn(c, v, tilt) }, planesLying(v, 4)],
      cast: [wu > .2 && muskX({ keys: [[0, 'neutral'], [td, 'smug']], look: [-.7, .5], L: R, heldL: lifted ? (c, P, sc) => { PB.paperCrown(c, P[0], P[1] + 30 * v.k, cs * 2.15 * v.k, .3); A.track(c, 'crown', P, 'held'); } : null })] });
    ctx.restore(); },
  "5|And by Musk's own account, Grok's bills were too": x => { const { ctx, t, T, cam, solo, s } = x, v = camView({ cx: 1030, cy: 790, k: 3.6 }, cam, .15, .5), tb = W_(x, 'bills', s.snap ?? EV(x, 0, 1.94));   // КРУПНО кубик под счетами: на «bills» счета падают плашмя на крышку кубика, часть соскальзывает на стол и ложится (сквозь кубик ничего не проходит)
    if (solo) return; const [cx, cy, cs] = XA.CFG.cube;
    ctx.save();
    XA.office(ctx, v, t, T, { blur: 3, items: [cube(v, { t, expr: t > tb + .2 ? 'worried' : 'smug', look: [0, -.8] }), { y: 910, draw: c => { for (let i = 0; i < 9; i++) { const t0 = tb + i * .15 - .25, u = clamp((t - t0) / .5); if (u <= 0) continue;
      const slide = i % 3 === 2, hx = Math.sin(i * 2.7) * cs * .6, top = [cx + cs * .19 + hx, cy - cs * 2.16 - i * 2.5], off = [cx + (i % 2 ? 1 : -1) * cs * (1.6 + (i % 4) * .2), cy + 2], from = [top[0] + hx, cy - 520];
      const p = u < .6 ? [lerp(from[0], top[0], u / .6), lerp(from[1], top[1], E.inCubic(u / .6))] : slide ? [lerp(top[0], off[0], E.inOutCubic((u - .6) / .4)), lerp(top[1], off[1], E.inCubic((u - .6) / .4))] : top, P = toS(v, p);
      c.save(); c.translate(P[0], P[1]); c.scale(1, u < .6 ? lerp(1, .35, u / .6) : .35); PB.billSheet(c, 0, 0, 46 * v.k, Math.sin(i * 1.3) * .5, i % 3 ? 'BILL' : 'POWER'); c.restore(); A.track(c, 'bill' + i, P, u >= 1 ? 'lying' : 'air'); } } }] });
    ctx.restore(); },
  // ===== L09 Anthropic =====
  '5|Meanwhile, in San Francisco, the company': x => { const { ctx, t, T, cam, solo, s } = x, to = W_(x, 'opposite', EV(x, 1, 4.0)), push = E.inOutCubic(clamp((t - to + .9) / .6)), v = camView(lerpView({ cx: 1180, cy: 600, k: 1.4 }, { cx: 1560, cy: 520, k: 2.2 }, push), cam, .3, .45);   // ОБЩИЙ офис Anthropic ночью: Дарио подходит к экрану-доске на стене; на «opposite» маркер в его кисти пишет внизу экрана «NEED: COMPUTE» (буквы из-под кончика), Даниэла смотрит
    const pl = A.plane(AN.CFG.tv, 360, 260), pen = A.pen({ text: 'NEED: COMPUTE', x: 70, y: 250, size: 26, col: '#1c2a6a', t0: to - .1, dur: 1.0 });
    const wk = A.walk(t, { C: C.DAR, path: [[1250, 960], [1585, 960], [1700, 960]], t0: .3, t1: to + .9, fs: AN.fsAt, view: 'side', facing: 1 }), f = AN.fsAt(wk.at[1]);
    const wr = A.writeHand(t, pen, q => pl.pt(q[0], q[1]), f, { grip: [-16, 40], approach: .35, retreat: .4 });
    ctx.save(); shake(ctx, cam);
    AN.office(ctx, v, t, T, { solo, back: c => AN.tv(c, v, (q, w, h) => { q.fillStyle = '#e8eef4'; q.fillRect(0, 0, w, h); q.fillStyle = 'rgba(40,60,90,.15)'; for (let i = 1; i < 6; i++) q.fillRect(0, h * i / 6, w, 1); pen.draw(q, t); if (t > pen.t1 + .1) { q.fillStyle = '#c8312b'; q.fillRect(w * .18, h * .97, w * .64 * clamp((t - pen.t1 - .1) / .3), 5); } }),
      cast: [{ C: C.DAR, at: wk.at, fs: f, view: 'side', facing: 1, pose: wk.pose, swing: wk.moving ? wk.swing : null, keys: [[0, 'neutral'], [to, 'worried']], look: [.7, -.4], R: { k: wr.k, to: wr.to }, heldR: wr.hold },
        { C: C.DAN, at: [1060, 935], fs: AN.fsAt(935), view: 'threeQuarter', facing: 1, keys: [[0, 'neutral']], look: [.7, -.3] }] });
    ctx.restore(); },
  '5|DARIO: We have customers.': x => { const { ctx, t, T, cam, solo, s, d } = x, tw = s.whip?.t ?? d * .5, tc = W_(x, 'customers', EV(x, 0, .24)), tch = W_(x, 'chips', d * .7), wu = whipU(t, tw);   // СРЕДНИЙ Дарио разворачивает длинный свиток заказов до пола -> вип-пан на DANIELA: держит коробку CHIPS двумя руками за бока; на «chips» переворачивает её вверх дном — пустая, сыплется только пыль
    const [dx, dy] = AN.CFG.dario, [nx, ny] = AN.CFG.daniela, f = AN.fsAt(dy), un = E.outCubic(clamp((t - tc) / .6)), fl = E.inOutCubic(clamp((t - tch + .05) / .35));
    const v = lerpView(camView(AN.views.dario, { ...cam, dx: 0 }, .2, .4), camView(AN.views.daniela, { ...cam, dx: 0 }, .2, .4), clamp(wu));
    ctx.save(); shake(ctx, cam);
    AN.office(ctx, v, t, T, { solo, blur: 3, cast: [
      { C: C.DAR, at: AN.CFG.dario, sp: 'DARIO', view: 'threeQuarter', facing: -1, keys: [[0, 'neutral'], [tc, 'smile']], look: [-.3, .5], R: { k: 1, to: [dx - 60, dy - 470 * f] }, L: { k: 1, to: [dx + 40, dy - 470 * f] },
        heldR: (c, P, sc) => { const F = toS(v, [dx, dy + 6]); PB.scroll(c, P[0] + 50 * sc, P[1], F[1], 95 * sc, .12 + .88 * un); } },
      { C: C.DAN, at: AN.CFG.daniela, sp: 'DANIELA', view: 'threeQuarter', facing: 1, keys: [[0, 'neutral'], [tch, 'annoyed']], look: [.5, .2], L: { k: 1, to: [nx - 25, ny - 400 * f] }, R: { k: 1, to: [nx + 135, ny - 400 * f] },
        after: (c, o) => { const m = [(o.hl[0] + o.hr[0]) / 2, (o.hl[1] + o.hr[1]) / 2], w = Math.abs(o.hr[0] - o.hl[0]) * .92; boxFlip(c, m, w, fl, t - tch - .3, o.s); c.fillStyle = '#141014'; for (const P of [o.hl, o.hr]) { c.beginPath(); c.arc(P[0], P[1], 12 * o.s, 0, Math.PI * 2); c.fill(); } A.track(c, 'box', m, 'held'); } }] });
    ctx.restore(); },
  '5|DARIO: Who has chips?': x => { const { ctx, t, T, cam, solo, s, d } = x, tw = s.whip?.t ?? d * .5, tl = W_(x, 'like', d * .7), wu = whipU(t, tw);   // КРУПНО Дарио спрашивает (пустая коробка у Даниэлы уже на полу) -> вип-пан на DANIELA: она берёт ноутбук двумя руками и на «like» за 6–8 кадров поворачивает экраном к нему — на экране завод в Мемфисе
    const [dx, dy] = AN.CFG.dario, [nx, ny] = AN.CFG.daniela, f = AN.fsAt(ny), turn = E.inOutCubic(clamp((t - tl + .1) / .25));
    const v = lerpView(camView({ cx: dx - 20, cy: 600, k: 2.6 }, { ...cam, dx: 0 }, .2, .4), camView({ cx: nx + 40, cy: 620, k: 2.6 }, { ...cam, dx: 0 }, .2, .4), clamp(wu));
    ctx.save(); shake(ctx, cam);
    AN.office(ctx, v, t, T, { solo, blur: 3, items: [{ y: 935, draw: c => { const P = toS(v, [nx - 120, ny + 2]); PB.emptyBox(c, P[0], P[1] - 40 * f * v.k, 150 * f * v.k, 1); A.track(c, 'box', P, 'lying'); } }], cast: [
      { C: C.DAR, at: AN.CFG.dario, sp: 'DARIO', view: 'threeQuarter', facing: -1, keys: [[0, 'worried']], look: [-.7, 0] },
      { C: C.DAN, at: AN.CFG.daniela, sp: 'DANIELA', view: 'threeQuarter', facing: 1, keys: [[0, 'neutral'], [tl, 'smirk']], look: [.3, .5], L: { k: 1, to: [nx - 20, ny - 380 * f] }, R: { k: 1, to: [nx + 120, ny - 380 * f] },
        after: (c, o) => { const m = [(o.hl[0] + o.hr[0]) / 2, (o.hl[1] + o.hr[1]) / 2], w = 210 * o.s; c.save(); c.translate(m[0], m[1] + 10 * o.s); c.scale(lerp(-1, 1, turn), 1); PB.laptop(c, 0, 0, w, 1, turn > .5 ? memphisScreen : null); c.restore();
          c.fillStyle = '#141014'; for (const P of [o.hl, o.hr]) { c.beginPath(); c.arc(P[0], P[1], 12 * o.s, 0, Math.PI * 2); c.fill(); } A.track(c, 'laptop', m, 'held'); } }] });
    ctx.restore(); },
};
export const OVER = {
};
export const SKIP_PROPS = { '5|An environmental group counted': /TURBINES|PERMIT|COUNT/, '5|Analysts quoted by Fortune': /BILLION|GROK|ANALYSTS/, '5|just across the state line in Mississippi.': /SOUTHAVEN|MISSISSIPPI|TENNESSEE/, '5|In January 2026, after people used it': /FAKE/, '5|He was cutting usage limits on Grok': /LIMIT|GROK/, '5|That case is still going.': /PENDING|COMPLAINT/, "5|That same year, Musk's AI business": /LOSS|BILLION|MUSK/, '5|In July 2025, it praised Hitler': /MECHA|DELETED|JULY/, '5|You build the biggest stadium in the world for': /\$|GROK/, '5|Built for Grok.': /PROPERTY/, '5|In February, Musk folded xAI into his rocket': /SPACEX|MERGED/,
  "5|And your team can't sell enough tickets.": /TICKETS/, '5|Indonesia and Malaysia blocked it.': /BLOCKED/, '5|Meanwhile, in San Francisco, the company': /NEED/ };   // всё это нарисовано на самих вещах: табло, майки, бирка, договор со штампом, касса
export const FLASH = {};   // ключ -> false: без вспышки ядра (вспышки рисует постановка)
