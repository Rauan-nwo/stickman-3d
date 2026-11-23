// film/shots/ch06.js — постановка гл. 6 «The Deal» (исполнитель B). Ключ плана — 'глава|начало текста' (film/keys.js).
// Рисовальщик плана: x => {...}, x = { ctx, s, t, d, T, cam, camAt, solo, API }. Время — только слова (W_/W0), s.snap, s.ev (EV), s.whip.
// Локации: L18 переговорная (meeting), L17 SpaceX (spacex), L16 зал (colossus_int), L04 Starbase (starbase), L03 кабинет ведущего (host);
//   L09/L10 — локации исполнителя A (ant.js, xai.js). 3D-план «Anthropic got all of Colossus 1» — scenes3d.js.
// Ревью раунда 1 (REVIEW_1_ch6-7.md, FIX_1_ch6-7.md): предмет — в кисти (act.held), подпись/штамп/маркер/стикер ставит рука (act.press,
//   PB.toolHand), документы лежат в плоскости стола (act.plane / act.quad), ходьба шагами (act.walk), экран по 4 углам (act.quad),
//   вип-пан — только между одиночными планами, сплиты — свои (настоящие герои и их действия), шаблоны с рукой — свои поверх шаблона ядра.
// Геометрия L18: стол на плейте ниже колен стоящих «между креслами и столом» (y 905) — до столешницы они не дотягиваются.
//   Поэтому с документом работают «у стола» (ступни y 1150, fs .77: пояс на уровне дальней кромки стола) и во вставках сверху
//   (руки — от дальней стороны стола, сверху кадра; Маск — через плечо).
import { clamp, lerp, E, templates as T_ } from 'engine';
import { W, H, camView, toS, lerpView, cover, glowSpot, soft, masked, polyMask } from '../staging/common.js';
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
import * as A from '../act.js';
import { person, musk, boardMember, dario, daniela, analyst1, analyst2 } from '../chars_L2.js';
import * as CH from '../chars.js';
import { speaking } from '../words.js';
import { inOutExpo, gauss, env, W_, W0, EV, shake, whipU, WHIP_DUR } from './common.js';
import { NOIR_FONT } from 'engine';

const C = { M: musk(), D: dario(), N: daniela(), S1: CB.staffer(), S2: CB.staffer2(), AN1: analyst1(), LW: CA.lawyer(), A1: CB.accountant(), BM: boardMember(),
  ENG: CA.engineer(), ENG2: CA.engineer2(), AI: SB.CAST.AI, HOST: HO.CAST.M };
// вип-пан между двумя разными рисунками (вставка -> средний и т.п.): A уезжает влево, B въезжает справа (смаз — ядро)
function whip2(ctx, wu, drawA, drawB) { const u = clamp(wu); if (u < 1) { ctx.save(); ctx.translate(-W * u, 0); drawA(); ctx.restore(); } if (u > 0) { ctx.save(); ctx.translate(W * (1 - u), 0); drawB(); ctx.restore(); } }
const ease = E.inOutCubic;

// ---------- L18 переговорная ----------
const Y = 905, fM = MR.fsAt(Y);                       // шеренга «между креслами и столом» (общие планы)
const MY = 940, fMY = MR.fsAt(MY), MX = 1170;          // Маск у шеренги: ближе к камере (перед линией сотрудников) и правее растения (885–1100)
const at = x => [x, Y];
const mr = (C0, x, o) => ({ C: C0, at: at(x), front: 'chairs', view: 'threeQuarter', ...o });
const head = (x, y = Y) => [x, y - 712 * MR.fsAt(y)];
const X_S2 = 590, X_S1 = 820, X_AN = 375;             // STAFFER 2, STAFFER, аналитик — слева от шеренги (ревью 2 №105: Маск входит справа от двери и ни через кого не проходит)
// «у стола»: ступни под столом (y 1150), пояс на уровне дальней кромки — кисть достаёт до столешницы
const YT = 1150, fT = MR.fsAt(YT), X_LW = 430, X_MU = 690, X_DA = 1230;
const atT = (C0, x, o) => ({ C: C0, at: [x, YT], front: 'chairs', view: 'threeQuarter', shadow: false, ...o });
// столешница L18 (см): дальняя кромка y 828, ближняя — y 970
const TBL = A.plane([[150, 828], [1770, 828], [1850, 970], [90, 970]], 400, 120);
const DOC_IT = { x: 136, y: 13, w: 30, h: 26, a: .04 }, DOC2_IT = { x: 254, y: 13, w: 28, h: 24, a: -.05 };
const CONTRACT = { title: 'CLOUD SERVICES', sub: 'AGREEMENT · MAY 3, 2026', tsize: 46, lines: 0, sigLine: true,
  rows: [['PARTIES', 'SPACEX · ANTHROPIC'], ['CAPACITY', 'COLOSSUS 1'], ['TERM', 'SHORT'], ['NOTICE', '90 DAYS']] };
const SHEET2 = { title: 'SCHEDULE B', sub: 'PRICING', tsize: 46, lines: 7, sigLine: true };
const paperIn = o => (q, w, h) => { q.save(); q.scale(w / 600, h / 780); PB.paper(q, 300, 390, 600, 0, o); q.restore(); };
const onTable = (ctx, v, it, o, id) => TBL.item(ctx, v, { ...it, id }, paperIn(o), { res: 20 });
// точка листа (600×780, центр 0,0) -> столешница -> плейт
const docPt = (it, q) => { const c = Math.cos(it.a), s = Math.sin(it.a), x = q[0] / 600 * it.w, y = q[1] / 780 * it.h; return TBL.pt(it.x + x * c - y * s, it.y + x * s + y * c); };
// рука героя «у стола» поверх столешницы: перерисовка героя только в полосе предплечья (локоть -> кисть + предмет) ниже кромки стола
//   (B_kit reach перерисовывал прямоугольник — поверх стола вылезал торс). o — те же опции героя, r — его результат person()
function armOver(ctx, v, t, T, o, r, side = 'R', edgeY = 828, cfg = MR.CFG) { if (!r) return; const hp = side === 'R' ? r.hr : r.hl, ep = side === 'R' ? r.er : r.el, s = r.s, y0 = toS(v, [0, edgeY])[1];
  if (hp[1] < y0 - 4) return; const ink = (o.C.spec.colors && o.C.spec.colors.ink) || '#141014', held = side === 'R' ? o.heldR : o.heldL;
  ctx.save(); ctx.beginPath(); ctx.rect(0, y0 - 1, W, H); ctx.clip(); ctx.lineCap = 'round'; ctx.strokeStyle = ink === '#1C1418' ? '#1b151a' : ink; ctx.lineWidth = (o.C.spec.limbW || 11) * s;
  ctx.beginPath(); ctx.moveTo(ep[0], ep[1]); ctx.lineTo(hp[0], hp[1]); ctx.stroke();
  if (held) held(ctx, hp, s, { a: Math.atan2(hp[1] - ep[1], hp[0] - ep[0]), e: ep, side: side === 'R' ? 1 : -1, s, reach: true });
  ctx.fillStyle = ink; ctx.beginPath(); ctx.arc(hp[0], hp[1], 12 * s, 0, 7); ctx.fill(); ctx.restore(); }
// вставка сверху: столешница (размытый плейт), договор лежит (экранный четырёхугольник: 840×780 — лист 600 + закладки справа)
const INS = { cx: 700, cy: 900, k: 7.5 };
const insQ = (dx = 0, dy = 0) => [[560 + dx, 150 + dy], [1460 + dx, 138 + dy], [1530 + dx, 962 + dy], [500 + dx, 978 + dy]];
const insDraw = (ctx, Q, o) => A.quad(ctx, null, Q, 840, 780, (q, w, h) => { q.save(); PB.paper(q, 300, 390, 600, 0, o); q.restore(); });
const insPt = (Q, x, y) => A.homography(Q)(x / 840, y / 780);                         // точка содержимого (лист: центр (300, 390)) -> экран
function tableInsert(ctx, t, T, Q, o, second = true) {
  MR.scene(ctx, INS, t, T, { blur: 6 }); ctx.fillStyle = 'rgba(240,244,250,.35)'; ctx.fillRect(0, 0, W, H);
  if (second) A.quad(ctx, null, [[1500, 520], [1980, 512], [2010, 1110], [1470, 1120]], 600, 780, (q, w, h) => PB.paper(q, 300, 390, 600, 0, SHEET2));
  insDraw(ctx, Q, o);
}
// рука во вставке от плеча за краем кадра; k 0..1 — от «ушла за кадр» к цели
//   плечо — в направлении sh от цели на ~0.9 длины руки (рука дотягивается); off — кисть ушла за кадр в сторону плеча
const armSh = (P, sh, kk) => { const L = 228 * kk * .9, dx = sh[0] - P[0], dy = sh[1] - P[1], d = Math.hypot(dx, dy) || 1; return [P[0] + dx / d * L, P[1] + dy / d * L]; };
const insArm = (ctx, C0, sh0, P, k, o = {}) => { if (k <= .01) return null; const kk = o.k ?? 5, sh = armSh(P, sh0, kk), off = [lerp(P[0], sh[0], .75), lerp(P[1], sh[1], .75)];
  return A.insertArm(ctx, { C: C0, sh, hand: [lerp(off[0], P[0], ease(k)), lerp(off[1], P[1], ease(k))], k: kk, grip: o.grip, held: o.held, side: o.side ?? 1, cuff: o.cuff }); };
// лупа EVIL DETECTOR: линза перед глазом Маска — в ней увеличенный глаз
const eyeLens = (look = [-1, 0], k = 1) => (c, r) => { c.beginPath(); c.ellipse(0, 0, r * .8, r * .55 * k, 0, 0, 7); c.fillStyle = '#ffffff'; c.fill(); c.lineWidth = r * .06; c.strokeStyle = '#141014'; c.stroke();
  c.beginPath(); c.arc(look[0] * r * .35, look[1] * r * .2, r * .26 * Math.min(1, k * 1.5), 0, 7); c.fillStyle = '#1c1418'; c.fill(); c.beginPath(); c.arc(look[0] * r * .35 - r * .08, look[1] * r * .2 - r * .08, r * .07, 0, 7); c.fillStyle = '#fff'; c.fill(); };
const lensHeld = (sc, needle, lens, abs) => A.held(x => PB.detector(x, 0, 0, sc, 0, needle, lens), { abs, id: 'lens' });

// ---------- L17 SpaceX ----------
const fS = SX.fsAt(830), A6 = [700, 830], M6 = [320, 830];   // бухгалтер и Маск у левого конца стола: далеко друг от друга — вип-пан от одного к другому
const YS = 1225, fSt = SX.fsAt(YS);                            // «у стола»: пояс на уровне дальней кромки (y 764) — кисть достаёт до столешницы
const SXT = A.plane([[545, 764], [1395, 764], [1752, 935], [160, 935]], 300, 150);
const BILL_IT = { x: 46, y: 30, w: 24, h: 30, a: .1 };
const sxChairR = (() => { let m = null; return () => { const a = SX.A(); if (!a) return null; return (m ||= masked(a.plate, polyMask([[[1418, 590], [1440, 566], [1520, 556], [1610, 560], [1650, 585], [1628, 700], [1600, 790], [1640, 860], [1650, 950], [1560, 975], [1420, 960], [1385, 880], [1400, 790], [1405, 690]]]))); }; })();
// ---------- L10 xAI ----------
const grokTalk = T => (T != null && speaking('GROK', T) ? .5 + .5 * Math.abs(Math.sin(T * 16)) : 0);
const cube = (v, o = {}) => ({ y: 900, draw: c => { const [x, y, s] = XA.CFG.cube, P = toS(v, [x, y]); PA.grokCube(c, P[0], P[1], s * v.k, { ...o, talk: grokTalk(o.T) }); } });
const muskX = o => ({ C: C.M, at: XA.CFG.muskAt, fs: XA.CFG.muskFs, y: XA.CFG.muskY, sp: 'MUSK', view: 'threeQuarter', facing: -1, light: XA.CFG.lightR, shadow: false, ...o });
const typing = (t, P, ph = 0) => [P[0] + 12 * Math.sin(t * 17 + ph), P[1] - 4 * Math.abs(Math.sin(t * 23 + ph))];
// инженеры сидят ЛИЦОМ К СВОИМ МОНИТОРАМ (профиль), кресло спинкой к нам — маска переднего плана (ревью #68–69, С11)
const engX = (side, o = {}) => side === 'L' ? { C: C.ENG, at: XA.CFG.deskL, pin: 'seat', stance: 'sitR', view: 'side', facing: 1, sp: 'ENGINEER', light: XA.CFG.lightL, keys: [[0, 'neutral']], look: [.5, -.2], ...o, lean: XA.CFG.leanK + (o.lean || 0) }
  : { C: C.ENG2, at: XA.CFG.deskR, pin: 'seat', stance: 'sitL', view: 'side', facing: -1, sp: 'ENGINEER 2', light: XA.CFG.lightR, keys: [[0, 'neutral']], look: [-.5, -.2], ...o, lean: -XA.CFG.leanK + (o.lean || 0) };
const LAP = [850, 872], LAPW = 200, KL = XA.CFG.kbL.r, KR = XA.CFG.kbR.l;   /* 2026-11-23: точки на клавиатурах (staging/xai.js kbL/kbR) — кисти видны правее/левее спинок кресел */   // ближние к инженерам края клавиатур (кисть достаёт из кресла)                             // ноутбук на свободном месте стола (между клавиатурой и лампой), без горшка
// экран редактора кода: k — проявление значка, typed — сколько строк кода напечатано (0..1)
const editorScreen = (k, t, typed = 0) => (q, w, h) => { q.fillStyle = '#16202c'; q.fillRect(0, 0, w, h); if (k <= 0) return; q.globalAlpha = Math.min(1, k * 2);
  q.fillStyle = '#2a3a52'; q.fillRect(0, 0, w * .2, h); q.fillStyle = '#7ab8ff'; q.font = `900 ${Math.round(h * .3)}px Bahnschrift, sans-serif`; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText('</>', w * .6, h * .3);
  q.fillStyle = 'rgba(160,200,240,.5)'; for (let i = 0; i < 5; i++) q.fillRect(w * .03, h * (.12 + i * .15), w * .13, h * .05);
  const cols = ['#c8a0ff', '#8ad0ff', '#ffd27a', '#9ae6a0', '#8ad0ff'], n = typed * 5; let cy = h * .55;
  for (let i = 0; i < 5; i++) { const u = clamp(n - i); if (u <= 0) break; q.fillStyle = cols[i]; q.fillRect(w * (.26 + (i % 2) * .04), cy, w * (.55 - (i % 3) * .1) * u, h * .05); cy += h * .09; }
  q.fillStyle = '#c8e0ff'; if ((t * 2) % 1 < .5) q.fillRect(w * (.26 + .55 * clamp(n % 1 || 1)), cy - h * .09, w * .015, h * .07); q.globalAlpha = 1; };
// Colossus за окном офиса xAI: длинный низкий корпус НА ЗЕМЛЕ у горизонта (за рядом деревьев), зелёные огни вентиляции (ревью #82)
// ревью 2 №150: в #287 телефон из #286 — в левой руке (heldL)
const colossusFar = (c, v, k) => { if (k <= 0) return; const s = v.k, B = toS(v, [1210, 404]), w = 380 * s, h = 62 * s;   // ревью 3 #287: корпус крупнее   // ревью 2 №151: корпус крупнее c.save();
  c.fillStyle = '#1a2430'; c.strokeStyle = '#0a0e14'; c.lineWidth = 2 * s; c.beginPath(); c.moveTo(B[0], B[1]); c.lineTo(B[0], B[1] - h); c.lineTo(B[0] + w * .1, B[1] - h - 6 * s); c.lineTo(B[0] + w, B[1] - h - 6 * s); c.lineTo(B[0] + w, B[1]); c.closePath(); c.fill(); c.stroke();
  for (const dx of [.18, .3]) { c.fillStyle = '#1e2a34'; c.fillRect(B[0] + w * dx, B[1] - h - 22 * s, 7 * s, 18 * s); }
  for (let i = 0; i < 12; i++) { c.fillStyle = `rgba(110,255,150,${(.35 + .6 * k).toFixed(2)})`; c.fillRect(B[0] + w * (.06 + i * .075), B[1] - h * .6, 9 * s, 5 * s); c.fillRect(B[0] + w * (.06 + i * .075), B[1] - h * .3, 9 * s, 5 * s); }
  c.fillStyle = 'rgba(20,40,30,.9)'; for (let i = 0; i < 9; i++) { c.beginPath(); c.arc(B[0] + w * (i / 8), B[1] + 2 * s, 12 * s, Math.PI, 0); c.fill(); }   // деревья перед корпусом
  glowSpot(c, B[0] + w / 2, B[1] - h * .5, 260 * s, '110,255,150', .6 * k); c.restore(); };   // ревью 3 #287: свечение сильнее — корпус читается за окном
// карточка ядра с переносом по смыслу: строки — как заданы (ревью С16)
const NOIR_HAND = NOIR_FONT.hand;
function card(lines, o = {}) { return x => { const { ctx, t, s } = x, d = s.dur, text = lines.join(' '), size = o.size || (text.length > 40 ? 84 : text.length > 20 ? 104 : 150);
  const m = document.createElement('canvas').getContext('2d'); m.font = `${size}px ${NOIR_HAND}`; const maxW = Math.max(...lines.map(l => m.measureText(l).width)) + 24;
  const dB = o.doneBy ?? Math.max(d * .3, Math.min(d * .6, d - 1.3)), last = (text.match(/([A-Za-z']+)[^A-Za-z']*$/) || [])[1];
  T_.blackCard(ctx, t, { text, dur: 1e6, doneBy: dB / 1e6, at: .2, cps: Math.max(15, text.length / Math.max(.3, dB - .2)), size, maxW, underline: o.underline ?? last });
  if (o.att) { ctx.save(); ctx.globalAlpha = clamp((t - d * .45) / .3); ctx.font = "bold 40px 'Courier New', monospace"; ctx.letterSpacing = '6px'; ctx.textAlign = 'center'; ctx.fillStyle = '#f2a94e'; ctx.fillText('— ' + o.att, W / 2, H * .82, W - 200); ctx.restore(); } }; }

// ---------- гл. 5, сплит #237 (R14, ревью 2 №103): в окнах — люди. Ключ главы 5 поставлен здесь (ch05.js не трогаем; merge объединяет таблицы) ----------
const QC = { c1: CH.trader(), c2: CA.customer(), c3: CH.photographer() };
function stanchions(c, v, pts, fsAt) { const P = pts.map(q => toS(v, q)), S = pts.map(q => fsAt(q[1]) * v.k);
  c.save(); c.lineCap = 'round'; c.strokeStyle = '#a8202a'; c.lineWidth = 9 * S[0]; for (let i = 0; i + 1 < P.length; i++) { const a = P[i], b = P[i + 1], h0 = 430 * S[i], h1 = 430 * S[i + 1];
    c.beginPath(); c.moveTo(a[0], a[1] - h0); c.quadraticCurveTo((a[0] + b[0]) / 2, (a[1] - h0 + b[1] - h1) / 2 + 60 * S[i], b[0], b[1] - h1); c.stroke(); }
  P.forEach((q, i) => { const k = S[i]; c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.ellipse(q[0], q[1], 60 * k, 14 * k, 0, 0, 7); c.fill(); c.fillStyle = '#c8ccd2'; c.strokeStyle = '#141014'; c.lineWidth = 3 * k;
    c.beginPath(); c.ellipse(q[0], q[1] - 4 * k, 46 * k, 11 * k, 0, 0, 7); c.fill(); c.stroke(); c.fillRect(q[0] - 7 * k, q[1] - 450 * k, 14 * k, 446 * k); c.strokeRect(q[0] - 7 * k, q[1] - 450 * k, 14 * k, 446 * k);
    c.beginPath(); c.arc(q[0], q[1] - 456 * k, 15 * k, 0, 7); c.fill(); c.stroke(); }); c.restore(); }
function paneTag(c, text, x) { c.save(); c.font = "900 34px Bahnschrift, 'Arial Black', sans-serif"; const w = c.measureText(text).width + 40; c.fillStyle = 'rgba(10,10,14,.78)'; c.fillRect(x - w / 2, 34, w, 54); c.fillStyle = '#f2e6c8'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.letterSpacing = '4px'; c.fillText(text, x + 2, 62); c.restore(); }
export const SHOTS = {
  '5|One side had a machine and not enough business.': x => { const { ctx, t, T, cam, s, d } = x, tb = EV(x, 1, W_(x, 'business', 2.24)), tm = W0({ s: { start: x.s.start + 3.5, end: x.s.end } }, /^machine/i), tm2 = tm != null ? 3.5 + tm : d * .85;
    const st1 = clamp((t - tb) / .1), st2 = clamp((t - tm2) / .1), camS = { ...cam, z: 1 + ((cam.z || 1) - 1) * .25 };   // наезд ядра на окна — слабее (общие планы с очередью)
    splitPanes(ctx, t, T, camS, [
      c => { const v = { cx: 960, cy: 600, k: 1.3 }, MP = [960, 742], f = CI.fsAt(MP[1]), look = clamp((t - tb + .6) / .3);   // Colossus: зал полон машин, перед Маском пустой коридор очереди — клиентов нет; он смотрит на часы
        CI.scene(c, v, t, T, { cast: [{ C: C.M, at: MP, fs: f, view: 'front', facing: 1, sp: '', keys: [[0, 'neutral'], [tb, 'worried']], look: look > .5 ? [-.3, .6] : [.0, .1], L: { k: ease(look), to: [MP[0] - 40 * f, MP[1] - 470 * f] },
          after: (q, r) => { if (look > .5) PB.wristWatch(q, r.hl, r.s); } }] });
        stanchions(c, v, [[905, 752], [893, 790], [879, 835]], CI.fsAt); stanchions(c, v, [[1015, 752], [1027, 790], [1041, 835]], CI.fsAt);
        if (st1 > 0) PR.stampMark(c, W / 2, H * .66, 400, 'NOT ENOUGH CUSTOMERS', st1, -.1); },
      c => { const v = { cx: 1010, cy: 600, k: 1.0 }, f = AN.fsAt, bob = i => 3 * Math.sin(t * 3 + i * 1.7);   // офис Anthropic: к Дарио и Даниэле очередь клиентов (уходит вглубь)
        AN.office(c, v, t, T, { cast: [
          { C: QC.c3, at: [800, 800], fs: f(800), view: 'side', facing: 1, sp: '', keys: [[0, 'neutral']], look: [.8, -.1], pose: { dy: bob(2) } },
          { C: QC.c2, at: [905, 845], fs: f(845), view: 'side', facing: 1, sp: '', keys: [[0, 'neutral']], look: [.8, -.1], pose: { dy: bob(1) } },
          { C: QC.c1, at: [1020, 895], fs: f(895), view: 'side', facing: 1, sp: '', keys: [[0, 'smile']], look: [.8, 0], pose: { dy: bob(0) } },
          { C: C.N, at: [1335, 850], fs: f(850), view: 'threeQuarter', facing: -1, sp: '', keys: [[0, 'neutral'], [tm2, 'worried']], look: [-.6, 0] },
          { C: C.D, at: [1215, 905], fs: f(905), view: 'threeQuarter', facing: -1, sp: '', keys: [[0, 'smile'], [tm2, 'worried']], look: [-.7, 0] }] });
        if (st2 > 0) PR.stampMark(c, W / 2, H * .66, 400, 'NOT ENOUGH MACHINE', st2, -.1); }]);
    paneTag(ctx, 'MACHINE', W * .25); paneTag(ctx, 'CUSTOMERS', W * .75); },

  // ---------- титр главы: ручка ставит подпись под названием (ревью #1, С4) ----------
  '6|— (без голоса#1': x => { const { ctx, t, s } = x, d = s.dur;
    ctx.save(); ctx.font = "600 132px 'Bodoni Moda', 'Bodoni MT', Georgia, serif"; ctx.letterSpacing = '4px'; const tw = ctx.measureText(s.chTitle).width, size = Math.min(132, 132 * (W * .72) / tw); ctx.restore();
    T_.chapterTitle(ctx, t, { label: `CHAPTER ${s.ch}`, title: s.chTitle, dur: d, at: .03, size, sweepAt: d * .55 });
    const t0 = d * .45, dur = .7, pts = []; for (let i = 0; i <= 60; i++) { const u = i / 60; pts.push([W * .5 - 230 + u * 470, H * .5 + 118 + Math.sin(u * 17) * 16 - u * 18 + (u > .85 ? (u - .85) * 140 : 0)]); }
    const pn = A.penPath({ pts, t0, dur, col: '#e8dcc0', w: 5 }); pn.draw(ctx, t);
    PB.toolHand(ctx, t, { C: C.M, tool: 'pen', col: '#141018', k: 4.6, g: [22, 46], sh: [W * .86, H + 260], tip: tt => pn.tip(tt), come: [t0 - .35, t0], leave: [t0 + dur + .05, t0 + dur + .4] }); },

  // ---------- L18 ----------
  '6|May 2026.': x => { const { ctx, t, T, cam, solo, s } = x, v = camView({ cx: 900, cy: 640, k: 1.45 }, cam, .25, .4);   // ОБЩИЙ переговорная: сотрудники Anthropic ждут у стола, дверь открыта; подпись MAY 2026 — ядро (на подложке)
    ctx.save(); shake(ctx, cam);
    MR.scene(ctx, v, t, T, { solo, under: c => MR.door(c, v, 1), cast: [mr(C.S2, X_S2, { facing: 1, keys: [[0, 'neutral']], look: [.8, -.1] }), mr(C.S1, X_S1, { facing: 1, keys: [[0, 'smile']], look: [.9, 0] }),
      mr(C.AN1, X_AN, { facing: 1, keys: [[0, 'neutral']], look: [.6, -.1] })] });
    ctx.restore(); },
  "6|Musk goes to meet Anthropic's team himself.": x => { const { ctx, t, T, cam, solo, s } = x, th = W_(x, 'himself', s.snap ?? EV(x, 1, 1.9));   // СРЕДНИЙ шеренга: Маск входит справа (от двери) шагами ПЕРЕД шеренгой, лупу несёт в кисти у пояса; на «himself» поднимает её к глазу
    const wk = A.walk(t, { C: C.M, path: [[1700, MY], [MX, MY]], t0: 0, t1: th - .3, fs: MR.fsAt, view: 'threeQuarter', facing: -1 });
    const tv = { view: 'threeQuarter', facing: -1 };   // идёт в 3/4 (лупа в ближней кисти видна, рука не идёт поперёк тела)
    // ревью 2 №106–107: лупа всё время в кисти (ручкой вниз, линзой вверх) у пояса — к «himself» кисть по дуге поднимает её к ближнему глазу (как в #243)
    const up = ease(clamp((t - th + .4) / .4)), f = fMY, eye = [MX - 77 * f, head(MX, MY)[1] - 8 * f], hip = [wk.at[0] - 80 * f, wk.at[1] - 335 * f], HP = [eye[0], eye[1] + 330 * .58 * f];
    const hand = up <= 0 ? hip : [lerp(hip[0], HP[0], up) - 40 * f * Math.sin(Math.PI * up), lerp(hip[1], HP[1], up)];
    const v = camView({ cx: lerp(1240, 1080, ease(clamp(t / (th - .1)))), cy: 650, k: 1.95 }, cam, .25, .4);
    ctx.save(); shake(ctx, cam);
    MR.scene(ctx, v, t, T, { solo, cast: [mr(C.S2, X_S2, { facing: 1, keys: [[0, 'neutral']], look: [.7, 0] }), mr(C.S1, X_S1, { facing: 1, keys: [[0, 'smile']], look: [.8, 0] }),
      mr(C.AN1, X_AN, { facing: 1, keys: [[0, 'neutral'], [th, 'worried']], look: [.5, .1] }),
      { C: C.M, at: wk.at, front: 'chairs', view: tv.view, facing: tv.facing, turn: tv.turn, sp: '', keys: [[0, 'smug']], look: [-.8, 0], pose: wk.pose, swing: wk.swing,
        L: { k: 1, to: hand }, heldL: lensHeld(lerp(.5, .58, up), 0, null, 0) }] });
    ctx.restore(); },
  '6|MUSK: You. Evil?': x => { const { ctx, t, T, cam, solo, s, d } = x, tw = s.whip?.t ?? d * .6, te = W_(x, 'Evil', EV(x, 0, 1.3)), ts = W_(x, 'sir', d * .8), wu = whipU(t, tw);   // КРУПНО Маск, линза перед глазом: на «Evil» в линзе увеличенный глаз -> вип-пан на STAFFER: на «sir» вытягивается в струнку
    const big = E.outBack(clamp((t - te) / .3)), st = ease(clamp((t - ts + .02) / .22)), hd = head(MX, MY);
    const lc = [MX - 77 * fMY, hd[1] - 8 * fMY], HP = [lc[0], lc[1] + 330 * .58 * fMY];   // центр линзы — на ближнем глазу; кисть под ручкой
    const va = camView({ cx: MX - 40, cy: hd[1] + 60, k: 3.2 }, { ...cam, dx: 0 }, .15, .3), vb = camView({ cx: X_S1 - 30, cy: head(X_S1)[1] + 60, k: 3.2 }, { ...cam, dx: 0 }, .15, .3), v = lerpView(va, vb, clamp(wu));
    ctx.save(); shake(ctx, cam);
    MR.scene(ctx, v, t, T, { solo, blur: 3, cast: [
      mr(C.S1, X_S1, { facing: 1, sp: 'STAFFER', keys: [[0, 'nervous'], [ts, 'stone']], look: [.6, 0], pose: { dy: -12 * st, sq: -.03 * st } }),   // ревью 2 №108: рот по словам STAFFER («No», «sir»)
      { C: C.M, at: [MX, MY], front: 'chairs', view: 'threeQuarter', facing: -1, sp: 'MUSK', keys: [[0, 'smug']], look: [-.9, 0], eyes: undefined, L: { k: 1, to: HP },
        heldL: lensHeld(.58, Math.sin(t * 9) * .3, eyeLens([-1, 0], .5 + .5 * big), 0) }] });
    ctx.restore(); },
  '6|MUSK: You?': x => { const { ctx, t, T, cam, solo, s, d } = x, tw = s.whip?.t ?? d * .35, tn = W_(x, 'no', d * .7), wu = whipU(t, tw);   // ВСТАВКА лупа в руке Маска (рука от плеча, кисть на ручке): на «You» стрелка мечется -> вип-пан на STAFFER 2: на «no» моргает
    const nd = -.35 + Math.sin(t * 21) * 1.15 * Math.exp(-t * .6), blink = Math.abs(t - tn - .05) < .07;   // ревью 2 №109: стрелка мечется от красного к OK с большой амплитудой
    const vb = camView({ cx: X_S2 + 10, cy: head(X_S2)[1] + 60, k: 3.2 }, { ...cam, dx: 0 }, .15, .3);
    ctx.save(); shake(ctx, cam);
    whip2(ctx, wu, () => { if (solo) return; MR.scene(ctx, { cx: 1000, cy: 640, k: 2.6 }, t, T, { blur: 6, cast: [mr(C.S1, X_S1, { facing: 1, keys: [[0, 'nervous']], mouth: 'flat' })] });
        A.insertArm(ctx, { C: C.M, sh: [W * .98, H + 60], hand: [W * .5 + 10 * Math.sin(t * 5), H * .8], k: 4.4, cuff: '#f6f4f0', held: lensHeld(.38, nd, null, -.05), grip: 'fist' }); },   // рука Маска в рукаве от правого нижнего края
      () => MR.scene(ctx, vb, t, T, { solo, blur: 3, cast: [mr(C.S2, X_S2, { facing: 1, sp: 'STAFFER 2', keys: [[0, 'smile']], look: [.6, 0], eyes: blink ? 'closed' : undefined })] }));
    ctx.restore(); },
  '6|MUSK: Good enough.': x => { const { ctx, t, T, cam, solo, s } = x, te = W_(x, 'enough', s.snap ?? EV(x, 0, .1)), v = camView({ cx: 860, cy: 650, k: 1.55 }, cam, .25, .4);   // ОБЩИЙ шеренга: на «enough» стрелка встаёт на OK, Маск опускает лупу вбок к бедру (не через лицо)
    const ok = ease(clamp((t - te) / .25)), dn = ease(clamp((t - te - .35) / .5));
    const P0 = [MX - 77 * fMY, MY - 720 * fMY + 330 * .58 * fMY], P1 = [MX - 125 * fMY, MY - 285 * fMY];   // ревью 2 №111: от глаза вниз к бедру ближней кистью (поза, в которой нёс лупу в #241)
    ctx.save(); shake(ctx, cam);
    MR.scene(ctx, v, t, T, { solo, cast: [mr(C.S2, X_S2, { facing: 1, keys: [[0, 'neutral'], [te + .2, 'smile']], look: [.7, 0] }), mr(C.S1, X_S1, { facing: 1, keys: [[0, 'stone'], [te + .2, 'smile']], look: [.8, 0] }),
      mr(C.AN1, X_AN, { facing: 1, keys: [[0, 'worried'], [te + .2, 'smile']], look: [.6, 0] }),
      { C: C.M, at: [MX, MY], front: 'chairs', view: 'threeQuarter', facing: -1, sp: 'MUSK', keys: [[0, 'smug']], look: [-.5, .4], L: { k: 1, to: [lerp(P0[0], P1[0], dn) - 30 * fMY * Math.sin(Math.PI * dn), lerp(P0[1], P1[1], dn)] },
        heldL: lensHeld(lerp(.58, .5, dn), lerp(Math.sin(t * 9) * .3, 1, ok), null, 0) }] });
    ctx.restore(); },
  '6|LAWYER: Sign here.': x => { const { ctx, t, T, cam, solo, s, d } = x, tw = s.whip?.t ?? d * .55, th = W_(x, 'here', EV(x, 0, .3)), th2 = W0({ s: { start: x.s.start + tw, end: x.s.end } }, /^here/i), wu = whipU(t, tw);   // ВСТАВКА сверху: юрист ладонью выкладывает договор на стол (на «here») -> вип-пан на DARIO у стола: показывает ручкой на второй лист
    const tp = th2 != null ? tw + th2 : d * .85, sl = ease(clamp((t - th + .45) / .45)), Q = insQ(lerp(-760, 0, sl), lerp(-260, 0, sl)), palm = insPt(Q, 230, 300);
    const pt = ease(clamp((t - tp + .3) / .3)), S2P = TBL.pt(DOC2_IT.x - 4, DOC2_IT.y + 10);
    const vb = camView({ cx: X_DA - 20, cy: 690, k: 1.9 }, { ...cam, dx: 0 }, .15, .3);
    ctx.save(); shake(ctx, cam);
    whip2(ctx, wu, () => { if (solo) return; tableInsert(ctx, t, T, Q, CONTRACT); insArm(ctx, C.LW, [-200, -900], palm, env(t, th - .85, th + .15, .35, .35), { k: 5, grip: 'open', side: -1 }); },
      () => { const oD = atT(C.D, X_DA, { id: 'd', facing: -1, sp: 'DARIO', keys: [[0, 'neutral']], look: [-.3, .8], R: { k: 1, to: [lerp(X_DA - 40, S2P[0] + 30, pt), lerp(YT - 470 * fT, S2P[1] + 6, pt)] },   // ревью 2 №114: кончик ручки — на листе SCHEDULE B
          heldR: A.held(A.PROP.pen('#141018'), { abs: lerp(-1.2, 1.9, pt), id: 'pen' }) });
        MR.scene(ctx, vb, t, T, { solo, top: c => { onTable(c, vb, DOC_IT, CONTRACT, 'contract'); onTable(c, vb, DOC2_IT, SHEET2, 'sheet2'); }, cast: [oD], over: (c, v2, res) => armOver(c, v2, t, T, oD, res.d) }); });
    ctx.restore(); },
  '6|LAWYER: And here. And here.': x => { const { ctx, t, T, cam, solo, s, d } = x, tw = s.whip?.t ?? .75, wu = whipU(t, tw), ws = wordsOf(x, 'here'), tSig = ws[3] ?? d * .82;   // ВСТАВКА договор сверху: на каждое «here» юрист клеит закладку SIGN HERE -> вип-пан ближе к линии подписи (тот же лист): на «here» Маска — его рука ручкой расписывается крупно
    // ревью 2 №115–116: все закладки и подпись — во вставке (раньше после вип-пана был общий план, лист и кисть-точка мелкие)
    const tabT = [0, 1, 2].map(i => ws[i] ?? .1 + i * .3), tabs = tabT.map(tt => (t >= tt ? 1 : 0));
    const QA = insQ(), C0 = insPt(QA, 520, 560), z = 1.32, QB = QA.map(q => [W * .5 + (q[0] - C0[0]) * z, H * .5 + (q[1] - C0[1]) * z]);
    const sigU = u => [-220 + u * 380, 300 + Math.sin(u * 19) * 26 - u * 20], sigDur = .45, su = clamp((t - tSig) / sigDur);
    // ревью 3 (#251 мелк): в пальцах — сама закладка SIGN HERE (тот же рисунок и масштаб, что на листе: 1 ед. содержимого листа ≈ .214 ед. руки), щипок у её левого края
    const tab = A.held(x2 => { x2.save(); x2.scale(.214, .214); x2.translate(60, 0); x2.fillStyle = '#f0c63a'; x2.strokeStyle = '#141014'; x2.lineWidth = 4; x2.beginPath(); x2.moveTo(-20, -40); x2.lineTo(190, -40); x2.lineTo(220, 0); x2.lineTo(190, 40); x2.lineTo(-20, 40); x2.closePath(); x2.fill(); x2.stroke();
      x2.fillStyle = '#1c1a20'; x2.font = "900 34px Bahnschrift, 'Arial Black', sans-serif"; x2.textAlign = 'center'; x2.textBaseline = 'middle'; x2.fillText('SIGN HERE', 95, 2, 190); x2.restore(); }, { abs: 0, id: 'tab' });
    const drawIns = (Q, zk) => { tableInsert(ctx, t, T, Q, { ...CONTRACT, tabs, sig: su });
      const tabP = i => insPt(Q, 600 + 40, 140 + i * 150), pr = tabT.map((tt, i) => A.press(t, { t0: tt, at: tabP(i), fs: 5 * zk, tip: [0, 0], lift: 70, come: .22, away: .3, hold: .08 })), cur = pr.reduce((a, p, i) => (t >= tabT[i] - .4 ? p : a), pr[0]);
      insArm(ctx, C.LW, [W * .62, -520], cur.to || tabP(0), cur.k, { k: 5 * zk, grip: 'pinch', held: cur.mark ? null : tab, cuff: '#e8e2d4' });
      PB.toolHand(ctx, t, { C: C.M, tool: 'pen', col: '#1a2a6a', k: 5 * zk, g: [20, 38], sh: [W * .95, H + 1000], tip: tt => { const q = sigU(clamp((tt - tSig) / sigDur)); return insPt(Q, 300 + q[0], 390 + q[1]); },
        come: [tSig - .45, tSig - .02], leave: [tSig + sigDur + .1, tSig + sigDur + .5], cuff: '#f6f4f0' }); };
    ctx.save(); shake(ctx, cam);
    if (!solo) whip2(ctx, wu, () => drawIns(QA, 1), () => drawIns(QB, z));
    ctx.restore(); },
  '6|On May 3, they signed.': x => { const { ctx, t, s, d } = x, tsg = EV(x, 1, W_(x, 'signed', d * .6));   // ШАБЛОН договор CLOUD SERVICES AGREEMENT — MAY 3, 2026: рука Маска берёт ручку, лежащую на столе, и расписывается на линии подписи
    const D = PB.tdoc(ctx, t, d, { head: 'contract', title: 'CLOUD SERVICES AGREEMENT', org: 'MAY 3, 2026', lines: ['[[xxxxxxxxxxxxxxxxxxxxxxxxxxxx]]', '[[xxxxxxxxxxxxxxxxxxxxxx]]', '[[xxxxxxxxxxxxxxxxxxxxxxxxxx]]'] });
    D.on(c => { c.fillStyle = '#231a14'; c.fillRect(380, 900, 360, 3); c.font = 'bold 20px ' + NOIR_FONT.type; c.fillText('SIGNATURE', 380, 930); });
    const pts = []; for (let i = 0; i <= 50; i++) { const u = i / 50; pts.push([400 + u * 320, 880 + Math.sin(u * 15) * 22 - u * 26 + (u > .8 ? (u - .8) * 120 : 0)]); }
    const pn = A.penPath({ pts, t0: tsg - .1, dur: .55, col: '#1a2a6a', w: 6 }); D.on(c => pn.draw(c, t));
    // ревью 2 №112: ручка — та, что лежит на столе справа (её рисует шаблон): кисть подходит, берёт её, переносит к линии и ведёт росчерк, уносит с собой
    penPickSign(ctx, t, D, { tg: tsg - .55, tw: tsg - .1, sig: tt => { const q = pn.tip(tt); return D.pt(q[0], q[1]); }, t1: tsg + .45, C: C.M, cuff: '#f6f4f0' }); },
  // ---------- цифра: досчёт от $1 BILLION (не от огромного «$0»), без остатка старого значения (С13) ----------
  '6|About a billion and a quarter dollars a month.': x => { const { ctx, t, s, d } = x, land = EV(x, 0, d * .5);
    T_.bigNumber(ctx, t, { maxW: W * .64, dur: Math.min(1.2, Math.max(.4, d * .35)), from: '$1.00 BILLION / MONTH', to: '$1.25 BILLION / MONTH', at: Math.max(.03, land - 1), countDur: Math.min(1, land - .03), tickHz: 10, strike: false }); },
  // ---------- карточка-цитата: целиком на экране ≥ 1.3 с, подпись (С16) ----------
  '6|— (без голоса#2': card(['"No one set off my evil detector."'], { size: 92, att: 'MUSK, MAY 2026', underline: 'detector' }),
  // ---------- график: без наезда шаблона (рамка не срезается); подпись SPACEX AI BUSINESS — PROFIT, зелёным — только участок выше нуля (шаблон ядра) ----------
  "6|And for the first time, Musk's AI business": x => { const { ctx, t, s, d } = x; T_.chart(ctx, t, { dur: d * 4, at: EV(x, 1, d * .8), title: 'SPACEX AI BUSINESS — PROFIT' }); },   // ревью 2 №144: наезд шаблона вчетверо слабее — заголовок не срезается
  // ---------- доска клиентов: заголовок с первого кадра; на «Anthropic» и «Google» падают и прикалываются крупные таблички; нитка — от кнопки к кнопке над табличками ----------
  '6|Its computing customers include Anthropic and': x => { const { ctx, t, s, d } = x, ta = EV(x, 0, W_(x, 'Anthropic', .8)), tg = W_(x, 'Google', d * .7);
    PB.boardShot(ctx, t, d, { items: [{ id: 'h', kind: 'label', x: 960, y: 230, w: 760, h: 110, title: 'SPACEX AI — COMPUTE CUSTOMERS', size: 46, color: '#e9d27a', pin: [0, 98] },
      { id: 'a', kind: 'label', x: 640, y: 560, w: 470, h: 120, title: 'ANTHROPIC', size: 64, t0: ta }, { id: 'g', kind: 'label', x: 1300, y: 600, w: 400, h: 120, title: 'GOOGLE', size: 64, t0: tg }],
      strings: [{ from: 'h', to: 'a', t0: ta + .2, t1: ta + .5 }, { from: 'h', to: 'g', t0: tg + .2, t1: tg + .5 }], focus: [960, 460] }); },
  // ---------- L03: распечатка «evil» лежит на столе под лампой (вид сверху); рука ведущего бьёт штампом PAID по слову evil ----------
  '6|The machine built for Grok would now run Claude.': x => { const { ctx, t, T, cam, solo, s } = x, tc = W_(x, 'Claude', s.snap ?? EV(x, 0, 2.2));
    if (solo) return; const z = 1 + .04 * clamp(t / s.dur);
    ctx.save(); shake(ctx, cam); ctx.translate(W / 2, H / 2); ctx.scale(z, z); ctx.translate(-W / 2, -H / 2);
    PB.deskTop(ctx); glowSpot(ctx, W * .38, H * .25, 900, '255,200,120', .35);
    const SP = [W * .5, H * .52], sw = 600, sa = -.07, sc = sw / 600; PR.printout(ctx, SP[0], SP[1], sw, sa, { circle: 1 });
    const ev = PR.evilAt(), EP = [SP[0] + (ev[0] * Math.cos(sa) - ev[1] * Math.sin(sa)) * sc, SP[1] + (ev[0] * Math.sin(sa) + ev[1] * Math.cos(sa)) * sc];
    const pr = A.press(t, { t0: tc, at: EP, fs: 4.6, tip: [0, 38], lift: 90, come: .5, hold: .12, away: .45 });
    if (pr.mark) { ctx.save(); ctx.translate(SP[0], SP[1]); ctx.rotate(sa); ctx.scale(sc, sc); PR.stampMark(ctx, ev[0], ev[1] + 6, 300, 'PAID', clamp((t - tc) / .1), -.16); ctx.restore(); }
    if (pr.k > .01) insArm(ctx, C.HOST, [W + 300, -700], pr.to, pr.k, { k: 4.6, cuff: '#e8e2d4', held: A.held(A.PROP.stamp(), { abs: Math.PI / 2, id: 'stamp' }) });
    if (t > tc) glowSpot(ctx, EP[0], EP[1], 300, '255,90,70', .25 * Math.exp(-(t - tc) * 5));
    ctx.restore(); },
  // ---------- сплит: слева Маск со счётом COST — на «rent» переворачивает его, это чек RENT; справа Дарио протягивает такой же чек (кто платит) ----------
  '6|For Musk, it turned his biggest cost into rent.': x => { const { ctx, t, T, cam, s, d } = x, tr = EV(x, 1, W_(x, 'rent', d * .7)), fl = ease(clamp((t - tr + .2) / .6));   // ревью 2 №117: переворот 18 кадров
    splitPanes(ctx, t, T, cam, [
      c => { const MA = SB.CFG.muskNear, v = { cx: MA[0], cy: 640, k: 1.6 };
        SB.office(c, v, t, T, { musk: { at: MA, fs: SB.CFG.muskNearFs, view: 'threeQuarter', facing: 1, keys: [[0, 'neutral'], [tr, 'smug']], look: [.35, .7], R: { k: 1, to: [MA[0] + 60, MA[1] - 460 * .5] },
          heldR: A.held(q => { const k = Math.cos(Math.PI * fl); q.save(); q.translate(0, -30); q.transform(1, .18 * Math.sin(Math.PI * fl), 0, 1, 0, 0); q.scale(Math.max(.04, Math.abs(k)), 1); if (k >= 0) PB.billSheet(q, 0, 0, 120, 0, 'COST'); else PB.rentCheck(q, 0, 0, 150); q.restore(); }, { abs: 0, id: 'bill' }) } }); },
      c => { const DA = AN.CFG.dario, v = { cx: DA[0], cy: 640, k: 1.45 }, f = AN.fsAt(DA[1]), gv = ease(clamp((t - tr) / .4));
        AN.office(c, v, t, T, { cast: [{ C: C.D, at: DA, fs: f, view: 'threeQuarter', facing: -1, keys: [[0, 'neutral'], [tr, 'smile']], look: [-.5, .2],
          L: { k: 1, to: [DA[0] - lerp(40, 150, gv) * f / .57, DA[1] - 470 * f] }, heldL: t >= tr ? A.held(q => { q.save(); q.translate(-60, -20); PB.rentCheck(q, 0, 0, 150); q.restore(); }, { abs: 0, id: 'check' }) : null }] }); }]);
  },
  // ---------- L09: Дарио у окна; на «chips» на экране — схема: фура с ящиками чипов едет к Colossus; на «single» — чертёж нового ЦОДа перечёркнут; экран по 4 углам (R12, R13) ----------
  '6|For Anthropic, it was the fastest way to get more': x => { const { ctx, t, T, cam, solo, s, d } = x, tc = W_(x, 'chips', EV(x, 0, 2.58)), tsg = W_(x, 'single', EV(x, 1, 3.82));
    const DA = [1250, 985], f = AN.fsAt(DA[1]), v = camView({ cx: 1240, cy: 500, k: 1.38 }, cam, .1, 0);   // ревью 3 #256: без наезда — экран (правая кромка 1888) целиком в кадре
    const tr = clamp((t - tc + .3) / 1.2), slide2 = t > tsg - .5, cross = clamp((t - tsg) / .45);
    const tv = A.turn(t, tsg - .3, { view: 'threeQuarter', facing: -1 }, { view: 'side', facing: 1 });   // ревью 2 №119: на «single» корпус и голова — к экрану (профиль)
    ctx.save(); shake(ctx, cam);
    AN.office(ctx, v, t, T, { solo, back: c => A.quad(c, v, AN.CFG.tv, 360, 260, (q, w, h) => tvSlide(q, w, h, { tr, slide2, cross })), cast: [{ C: C.D, at: DA, fs: f, view: tv.view, facing: tv.facing, turn: tv.turn,
      keys: [[0, 'neutral'], [tc, 'smile'], [tsg, 'smirk']], look: tv.facing > 0 ? [.55, -.45] : [-.4, -.2] }] });   // ревью 3 #256: взгляд в профиль мягче — зрачок не уходит к перемычке очков
    ctx.restore(); },
  // ---------- сплит: на «needed» оба кивают; на «sorry» Маск комкает записку SORRY и бросает в корзину (ревью R14, #38–39) ----------
  '6|Both sides got what they needed.': x => { const { ctx, t, T, cam, s, d } = x, tn = EV(x, 0, W_(x, 'needed', d * .3)), tso = EV(x, 1, W_(x, 'sorry', d * .8));
    const nod = u => (u > 0 && u < .9 ? Math.sin(u / .9 * Math.PI * 2) * Math.sin(u / .9 * Math.PI) : 0);
    splitPanes(ctx, t, T, cam, [
      c => { const MA = SB.CFG.muskNear, FS = SB.CFG.muskNearFs, v = { cx: MA[0] + 70, cy: 760, k: 1.6 }, n = Math.max(0, nod(t - tn));   // ревью 3 #257: кадр ниже — корзина целиком в кадре
        const crumple = ease(clamp((t - tso + .55) / .3)), HP = [MA[0] + 70, MA[1] - 430 * FS], BIN = [MA[0] + 175, MA[1] + 6];
        const q = A.toss(t, { t0: tso - .12, from: [HP[0], HP[1] - 30 * FS], to: [BIN[0], BIN[1] - 150 * FS], h: 170, dur: .5, spin: 1, bounce: 0 });   // ревью 3 #257: дуга выше и дольше (15 кадров), комок крупнее
        const inBin = q.state === 'landed';
        SB.office(c, v, t, T, { musk: { at: MA, fs: FS, view: 'threeQuarter', facing: 1, keys: [[0, 'neutral'], [tn + .9, 'smug']], look: [.4, .9 * n + .2], tilt: .2 * n, pose: { dy: 24 * n },
          R: A.hand(t, [[0, HP], [tso - .14, HP], [tso + .05, [HP[0] + 30, HP[1] - 20]], [tso + .45, null]]), heldR: q.state === 'held' ? A.held(z => sorryNote(z, crumple), { abs: 0, id: 'sorry' }) : null } });
        if (q.state === 'air') { const P = toS(v, q.P); sorryNote(c, 1, P, 1.8 * FS * v.k); A.track(c, 'sorry', P, 'air'); }
        wasteBin(c, toS(v, BIN), 1.2 * FS * v.k, inBin); },
      c => { const DA = AN.CFG.dario, v = { cx: DA[0], cy: 640, k: 1.45 }, f = AN.fsAt(DA[1]), n = Math.max(0, nod(t - tn - .05));
        AN.office(c, v, t, T, { cast: [{ C: C.D, at: DA, fs: f, view: 'threeQuarter', facing: -1, keys: [[0, 'neutral'], [tn + .9, 'smile']], look: [-.3, .9 * n], tilt: -.2 * n, pose: { dy: 24 * n } }] }); }]);
  },
  // ---------- L17 ----------
  '6|ACCOUNTANT: They pay monthly?': x => { const { ctx, t, T, cam, solo, s, d } = x, tw = s.whip?.t ?? d * .65, tm = W_(x, 'monthly', EV(x, 0, .42)), tt = W_(x, 'time', d * .8), wu = whipU(t, tw);   // СРЕДНИЙ бухгалтер с папкой: на «monthly» вынимает из папки календарь и поднимает -> вип-пан на MUSK (далеко слева, один в кадре): на «time» щёлкает пальцами
    const A0 = A6, M = M6, FOLD = [A0[0] - 80 * fS, A0[1] - 420 * fS];
    const pk = A.pick(t, { t0: Math.max(.3, tm - .05), at: [FOLD[0] + 30 * fS, FOLD[1] - 60 * fS], come: .28, then: [[Math.max(.3, tm - .05) + .45, [A0[0] - 135 * fS, A0[1] - 455 * fS]]] }), snap = E.outBack(clamp((t - tt + .15) / .2));   // ревью 2 №121–122: вынимает за 0.45 с и держит сбоку у груди (рот открыт)
    const va = camView({ cx: A0[0] - 10, cy: 590, k: 2.8 }, { ...cam, dx: 0 }, .15, .3), vb = camView({ cx: M[0] - 20, cy: 590, k: 2.8 }, { ...cam, dx: 0 }, .15, .3), v = lerpView(va, vb, clamp(wu));
    const cal = (c, P, sc, k) => PB.calendar(c, P[0], P[1], 100 * sc, .03, 'MONTHLY', k);
    ctx.save(); shake(ctx, cam);
    SX.scene(ctx, v, t, T, { solo, blur: 3, cast: [
      { C: C.A1, at: A0, sp: 'ACCOUNTANT', view: 'threeQuarter', facing: -1, light: SX.LIGHT_L, keys: [[0, 'question']], look: [-.6, -.1],
        L: { k: 1, to: FOLD }, heldL: A.held(q => { q.save(); q.translate(-10, 20); q.fillStyle = '#c8a050'; q.strokeStyle = '#141014'; q.lineWidth = 2.4; q.fillRect(-20, -70, 100, 130); q.strokeRect(-20, -70, 100, 130);
          if (!pk.inHand) { q.fillStyle = '#f6f2e8'; q.fillRect(-6, -96, 74, 34); q.fillStyle = '#c0322a'; q.fillRect(-6, -96, 74, 12); } q.restore(); }, { abs: 0, id: 'folder' }),
        R: pk.inHand || pk.k > 0 ? { k: pk.k, to: pk.to } : { k: 0 }, heldR: pk.inHand ? A.held(q => cal(q, [0, 10], 1, clamp((t - tm) / .4)), { abs: 0, id: 'calendar' }) : null },
      { C: C.M, at: M, sp: 'MUSK', view: 'threeQuarter', facing: 1, light: SX.LIGHT_L, keys: [[0, 'smug']], look: [.7, 0], R: { k: snap, to: [M[0] + 90, 830 - 600 * fS] }, heldR: t > tt ? (c, P, sc) => snapLines(c, P, sc, t - tt) : null }] });
    ctx.restore(); },
  '6|ACCOUNTANT: And we pay for the electricity?': x => { const { ctx, t, T, cam, solo, s, d } = x, tw = s.whip?.t ?? d * .7, te = W_(x, 'electricity', EV(x, 0, .88)), tdt = W_(x, 'Details', d * .75), wu = whipU(t, tw);   // ВСТАВКА стол сверху: рука бухгалтера кладёт счёт ELECTRICITY — MEMPHIS -> вип-пан: Маск у стола смахивает этот счёт рукой — счёт слетает со стола
    const put = ease(clamp((t - te + .45) / .45)), BQ = (dx, dy) => [[700 + dx, 260 + dy], [1240 + dx, 250 + dy], [1290 + dx, 900 + dy], [650 + dx, 912 + dy]];
    const Qa = BQ(lerp(-200, 0, put), lerp(-1150, 0, put)), hA = A.homography(Qa)(.5, .25);
    const sw = clamp((t - tdt) / .5), vb = camView({ cx: 560, cy: 640, k: 1.35 }, { ...cam, dx: 0 }, .15, .3);
    ctx.save(); shake(ctx, cam);
    whip2(ctx, wu, () => { if (solo) return; SX.scene(ctx, { cx: 640, cy: 870, k: 4.2 }, t, T, { blur: 6 }); ctx.fillStyle = 'rgba(10,20,40,.25)'; ctx.fillRect(0, 0, W, H);
        A.quad(ctx, null, Qa, 600, 780, (q, w, h) => PB.paper(q, 300, 390, 600, 0, { title: 'ELECTRICITY', sub: 'MEMPHIS · DUE MONTHLY', tsize: 70, lines: 6 }));
        insArm(ctx, C.A1, [W * .7, -1000], hA, put < 1 ? 1 : 1 - ease(clamp((t - te - .05) / .35)), { k: 5, grip: 'open', cuff: '#f4f2ee' }); },
      () => { const swk = A.hand(t, [[tdt - .35, null], [tdt, [500, 795]], [tdt + .3, [420, 790]], [tdt + .7, null]]);
        // счёт: лежит на столе, пока кисть не дошла; дальше уезжает с кистью к краю стола и слетает по дуге вниз-влево за кадр
        const fly = clamp((t - tdt - .3) / .55), slide = clamp((t - tdt) / .3), oMs = { id: 'm', C: C.M, at: [520, YS], fs: fSt, sp: 'MUSK', view: 'threeQuarter', facing: -1, light: SX.LIGHT_L, keys: [[0, 'smug']], look: [-.4, .6], shadow: false, R: swk };
        SX.scene(ctx, vb, t, T, { solo, top: c => { if (t < tdt + .3) SXT.item(c, vb, { ...BILL_IT, x: BILL_IT.x - 30 * ease(slide), id: 'bill' }, paperIn({ title: 'ELECTRICITY', sub: 'MEMPHIS', tsize: 70, lines: 6 }), { res: 18 });
            else if (fly < 1) { const P0 = toS(vb, SXT.pt(BILL_IT.x - 30, BILL_IT.y)), P = [P0[0] - 520 * fly, P0[1] - 160 * Math.sin(Math.PI * fly * .6) + 520 * fly * fly]; c.save(); c.translate(P[0], P[1]); c.rotate(-fly * 3); c.scale(1, .5 + .5 * fly); PB.paper(c, 0, 0, 90 * vb.k * .9, 0, { title: 'ELECTRICITY', tsize: 70, lines: 4 }); c.restore(); A.track(c, 'bill', P, fly > .9 ? 'gone' : 'air'); } },
          over: (c, v2, res) => armOver(c, v2, t, T, oMs, res.m, 'R', 766, SX.CFG),
          cast: [oMs,
            { C: C.A1, at: [900, YS], fs: fSt, sp: 'ACCOUNTANT', view: 'threeQuarter', facing: -1, light: SX.LIGHT_L, keys: [[0, 'question'], [tdt + .2, 'shock']], look: [-.6, .4], shadow: false }] }); });
    ctx.restore(); },
  '6|DARIO: Why short?': x => { const { ctx, t, T, cam, solo, s, d } = x, tw = s.whip?.t ?? d * .45, ts = W_(x, 'short', EV(x, 0, .18)), tb = W_(x, 'back', d * .75), wu = whipU(t, tw);   // ВСТАВКА договор сверху: палец Дарио ведёт по строке TERM — подсветка идёт за пальцем -> вип-пан: Маск у стола (средний) постукивает пальцами по столешнице
    const Q = insQ(), hk = ease(clamp((t - ts + .05) / .45)), fp = insPt(Q, 300 - 262 + 524 * hk, 390 - 42), tap = t > tb ? 10 * Math.abs(Math.sin((t - tb) * 16)) : 0;
    const vb = camView({ cx: X_MU + 40, cy: 660, k: 2.0 }, { ...cam, dx: 0 }, .15, .3);
    ctx.save(); shake(ctx, cam);
    whip2(ctx, wu, () => { if (solo) return; tableInsert(ctx, t, T, Q, { ...CONTRACT, tabs: [1, 1, 1], sig: 1, hl: [2, hk] }); insArm(ctx, C.D, [W * 1.1, -900], [fp[0] + 30, fp[1] + 12], ease(clamp((t - ts + .55) / .4)), { k: 5, grip: 'point', side: 1, cuff: '#2a3658' }); },
      () => { const oM = atT(C.M, X_MU, { id: 'm', facing: 1, sp: 'MUSK', keys: [[0, 'smug']], look: [.6, .1], R: A.hand(t, [[tb - .4, null], [tb - .05, [X_MU + 95, 846 - tap]]]) });
        MR.scene(ctx, vb, t, T, { solo, top: c => { onTable(c, vb, DOC_IT, { ...CONTRACT, tabs: [1, 1, 1], sig: 1 }, 'contract'); onTable(c, vb, DOC2_IT, SHEET2, 'sheet2'); }, cast: [oM],
          over: (c, v2, res) => { armOver(c, v2, t, T, oM, res.m); if (t > tb - .05 && res.m) A.handShape(c, res.m.hr, 12 * res.m.s, .3, 'open'); } }); });
    ctx.restore(); },
  '6|DARIO: And if you do?': x => { const { ctx, t, T, cam, solo, s, d } = x, tw = s.whip?.t ?? d * .55, tn = W_(x, 'Ninety', d * .6), wu = whipU(t, tw);   // СРЕДНИЙ Дарио у стола -> вип-пан на MUSK у стола (один в кадре): держит стикер 90 DAYS, на «Ninety» шлёпает его на договор
    const at90 = docPt(DOC_IT, [120, 160]), pr = A.press(t, { t0: tn, at: at90, fs: fT, tip: [0, 10], lift: 60, from: [X_MU + 70, YT - 520 * fT], come: .35, hold: .12, away: .35 });
    const va = camView({ cx: X_DA + 20, cy: 640, k: 2.15 }, { ...cam, dx: 0 }, .15, .3), vb = camView({ cx: X_MU + 20, cy: 700, k: 1.8 }, { ...cam, dx: 0 }, .15, .3), v = lerpView(va, vb, clamp(wu));   // ревью 3 #261: шире и ниже — договор на столе в кадре, шлепок стикера виден
    const oM = atT(C.M, X_MU, { id: 'm', facing: 1, sp: 'MUSK', keys: [[0, 'smug']], look: t < tn - .4 ? [.4, 0] : [.3, .8], R: t < tn - .47 ? { k: 1, to: [X_MU + 70, YT - 520 * fT] } : pr,
      heldR: pr.mark ? null : A.held(q => { q.save(); q.rotate(-.1); q.scale(1.7, 1.7); q.fillStyle = '#ffd23a'; q.strokeStyle = '#141014'; q.lineWidth = 1.5; q.fillRect(-6, -52, 64, 50); q.strokeRect(-6, -52, 64, 50); q.fillStyle = '#1c1a20'; q.font = '900 17px Bahnschrift, sans-serif'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText('90 DAYS', 26, -27, 58); q.restore(); }, { abs: 0, id: 'sticker' }) });
    ctx.save(); shake(ctx, cam);
    MR.scene(ctx, v, t, T, { solo, top: c => { onTable(c, v, DOC_IT, { ...CONTRACT, tabs: [1, 1, 1], sig: 1, sticker: pr.mark ? ['90 DAYS', 1] : null }, 'contract'); onTable(c, v, DOC2_IT, SHEET2, 'sheet2'); }, cast: [
      atT(C.D, X_DA, { facing: -1, sp: 'DARIO', keys: [[0, 'question'], [tn, 'worried']], look: [-.6, .2] }), oM], over: (c, v2, res) => armOver(c, v2, t, T, oM, res.m) });
    if (!solo && t > tn) snapLines(ctx, toS(v, at90), 2.2 * fT * v.k, t - tn);   // ревью 3 #261: шлепок — штрихи удара у стикера
    ctx.restore(); },
  // ---------- L16: ворота — в торцевой стене зала (стена перекрывает проход в глубине), створки расходятся ----------
  '6|Musk kept a door open.': x => { const { ctx, t, T, cam, solo, s } = x, v = camView(CI.views.far, cam, .2, .5), to = W_(x, 'open', s.snap ?? EV(x, 0, 1.12));
    if (solo) return; ctx.save(); shake(ctx, cam); CI.scene(ctx, v, t, T, { under: c => CI.endWall(c, v, ease(clamp((t - to) / .55)) * .9) }); ctx.restore(); },
  // ---------- шаблоны-документы: маркер в руке ведёт подсветку (С4, С9) ----------
  "6|The short lease, Reuters reported, was SpaceX's": x => docHL(x, { head: 'report', org: 'REUTERS', lines: ['[[xxxxxxxxxx]]', "SPACEX'S IDEA", '[[xxxxxxxxxxxx]]'], highlight: [1], size: 66 }, 1, { hlAt: W_(x, "SpaceX's", 2.24), ...ARM_LOW }),
  '6|And Fortune reported he reserved the right to': x => { const a = W_(x, 'right', 1.84), b = W_(x, 'humanity', EV(x, 0, 4.84));   // ревью 2 №127: маркер входит на «right», строки — на «right» / «if» / «humanity»
    return docHL(x, { head: 'report', org: 'FORTUNE', title: '(REPORTED)', lines: ['RIGHT TO RECLAIM', 'IF ITS AI HARMS', 'HUMANITY'], highlight: [0, 1, 2], hlStep: (b - a) / 2, size: 62 }, 1, { push: true, hlAt: a }); },
  // ---------- L04 ----------
  '6|Then in July, the man who had called their AI evil': x => { const { ctx, t, T, cam, solo, s } = x, v = camView({ cx: 610, cy: 640, k: 2.1 }, cam, .2, .4), tw = W_(x, 'wrote', s.snap ?? EV(x, 1, 3.06));   // СРЕДНИЙ Маск у окна смотрит в телефон у груди, большой палец печатает; на «wrote» жмёт «Post» — экран вспыхивает
    const typingOn = t < tw, sent = clamp((t - tw) / .2), MA = SB.CFG.muskNear, FS = SB.CFG.muskNearFs, HP = [MA[0] + 40, MA[1] - 455 * FS];   // ревью 2 №129: телефон поднят к груди, крупнее, голова опущена к нему; ревью 3 #267: ближе к середине груди
    // ревью 3 #267: вторая кисть (левая) указательным пальцем печатает по экрану и на «wrote» жмёт «Post» (кнопка внизу экрана, над кулаком)
    const PS = 1.9 * FS, POST = [HP[0] + 7 * PS, HP[1] - 12 * PS], TYPE = [HP[0] + 2 * PS, HP[1] - 45 * PS];
    const tapY = typingOn ? -4 * PS * Math.abs(Math.sin(t * 14)) : 0, LH = t < tw - .3 ? [TYPE[0] + 6 * PS * Math.sin(t * 9), TYPE[1] + tapY] : [lerp(TYPE[0], POST[0], ease(clamp((t - tw + .3) / .25))), lerp(TYPE[1], POST[1], ease(clamp((t - tw + .3) / .25))) + 3 * PS * gauss(t, tw, .05)];
    const lk = Math.min(ease(clamp((t - .25) / .35)), 1 - ease(clamp((t - tw - .25) / .35)));
    ctx.save(); shake(ctx, cam);
    const r = SB.office(ctx, v, t, T, { solo, musk: { at: MA, fs: FS, view: 'threeQuarter', facing: 1, keys: [[0, 'neutral'], [tw, 'smug']], look: [.45, 1], tilt: .24, R: { k: 1, to: [HP[0], HP[1] - 6 * gauss(t, tw, .06)] }, L: { k: lk, to: LH },
      heldR: A.held(PHONE_GRIP(sent > 0 ? postedScreen(sent) : typeScreen(typingOn ? (t - .6) * 9 : 30)), { abs: -Math.PI / 2 + .08, scale: 1.9, id: 'phone' }),
      after: (c, o2) => { if (lk > .5 && o2) A.handShape(c, o2.hl, 12 * o2.s, o2.aL, 'point'); } } });
    if (!solo && r.M && sent > 0) glowSpot(ctx, r.M.hr[0], r.M.hr[1] - 50 * r.M.s, 200 * r.M.s, '140,190,255', .55 * Math.exp(-(t - tw) * 3));
    ctx.restore(); },
  '6|AIDE: Sir, you were wrong?': x => { const { ctx, t, T, cam, solo, s, d } = x, tw = s.whip?.t ?? d * .78, tr = W_(x, 'wrong', EV(x, 0, 1.38)), tc = W_(x, 'Clearly', d * .8), wu = whipU(t, tw);   // СРЕДНИЙ помощница держит планшет обеими руками: на «wrong» роняет — он падает на пол и лежит -> вип-пан на MUSK: на «Clearly» кивает, не отрываясь от телефона
    const AT = SB.CFG.aideNear, FS = SB.CFG.aideNearFs, MA = MU70, MF = SB.CFG.muskNearFs, nod = gauss(t, tc + .15, .1);
    const va = camView({ cx: AT[0] + 10, cy: 650, k: 3.2 }, { ...cam, dx: 0 }, .2, .3), vb = camView({ cx: MA[0] + 10, cy: 650, k: 3.2 }, { ...cam, dx: 0 }, .2, .3), v = lerpView(va, vb, clamp(wu));
    const L0 = [AT[0] - 50, AT[1] - 350 * FS], R0 = [AT[0] + 78, AT[1] - 350 * FS], C0 = [(L0[0] + R0[0]) / 2, L0[1] - 10];
    const fall = A.toss(t, { t0: tr + .05, from: C0, to: TAB_FLOOR, h: 20, dur: .32, a0: 0, a1: .25, flat: .3, bounce: .08 }), held2 = fall.state === 'held';
    ctx.save(); shake(ctx, cam);
    SB.office(ctx, v, t, T, { solo, aide: { at: AT, fs: FS, view: 'threeQuarter', facing: 1, keys: [[0, 'neutral'], [tr, 'shock']], look: [.6, -.1], pose: { hatDy: 0 },   // ревью 2 №132: у испуга без подскока причёски (пучок — «шляпа» рига)
        L: held2 ? { k: 1, to: L0 } : A.hand(t, [[tr + .05, L0], [tr + .45, null]]), R: held2 ? { k: 1, to: R0 } : A.hand(t, [[tr + .05, R0], [tr + .45, null]]),
        heldL: held2 ? (c, P, sc) => { const a = toS(v, L0), b = toS(v, R0), w = (b[0] - a[0]) + 30 * sc; PR.tablet(c, (a[0] + b[0]) / 2, a[1] - 20 * sc, w, .02, PR.postScreen({ evilK: 1 })); A.track(c, 'tablet', [(a[0] + b[0]) / 2, a[1]], 'held'); } : null, heldR: held2 ? () => {} : null },
      musk: { at: MA, fs: MF, view: 'threeQuarter', facing: -1, keys: [[0, 'smug']], look: [-.15, 1], tilt: .1 + .14 * nod, R: { k: 1, to: [MA[0] - 18, MA[1] - 420 * MF] },
        heldR: A.held(PHONE_GRIP(typeScreen(30)), { abs: -Math.PI / 2 - .08, scale: 1.4, id: 'phone' }) } });
    if (!solo && !held2) tabletOnFloor(ctx, v, fall);
    ctx.restore(); },
  '6|AIDE: Should I post it?': x => { const { ctx, t, T, cam, solo, s, d } = x, tw = s.whip?.t ?? d * .55, td = W_(x, 'did', d * .75), wu = whipU(t, tw);   // СРЕДНИЙ помощница (планшет лежит на полу у её ног) -> вип-пан: через плечо Маска — его телефон, на «did» на посте растут сердечки
    const AT = SB.CFG.aideNear, FS = SB.CFG.aideNearFs, hk = clamp((t - td) / .6), va = camView({ cx: 470, cy: 735, k: 2.0 }, { ...cam, dx: 0 }, .2, .3);
    ctx.save(); shake(ctx, cam);
    whip2(ctx, wu, () => { SB.office(ctx, va, t, T, { solo, aide: { at: AT, fs: FS, view: 'threeQuarter', facing: 1, keys: [[0, 'worried'], [.2, 'neutral']], look: [.7, .1] },
          musk: { at: MU70, fs: SB.CFG.muskNearFs, view: 'threeQuarter', facing: -1, keys: [[0, 'smug']], look: [-.15, 1], tilt: .1, R: { k: 1, to: [MU70[0] - 18, MU70[1] - 420 * SB.CFG.muskNearFs] }, heldR: A.held(PHONE_GRIP(postedScreen(1, 0)), { abs: -Math.PI / 2 - .08, scale: 1.4, id: 'phone' }) } });
        if (!solo) tabletOnFloor(ctx, va, { P: TAB_FLOOR, a: .25 + Math.PI, sy: .3, state: 'landed' }); },
      () => { if (solo) return; SB.office(ctx, { cx: 700, cy: 560, k: 2.0 }, t, T, { blur: 6 });
        // ревью 2 №133: телефон в кулаке Маска, через плечо — его затылок; наезд мягкий (1.2×) к телефону — кисть и затылок остаются в кадре
        const z = 1 + .2 * ease(clamp((t - td) / .5)); ctx.save(); ctx.translate(W * .6, H * .5); ctx.scale(z, z); ctx.translate(-W * .6, -H * .5);
        A.overShoulder(ctx, t, T, { C: C.M, side: 'R', hand: [W * .63, H * .74], fs: 2.0, dx: -60, held: A.held(PHONE_GRIP(postedScreen(1, hk)), { abs: -Math.PI / 2 - .06, scale: 2.6, id: 'phone' }) }); ctx.restore(); });
    ctx.restore(); },
  // ---------- L10 ----------
  "6|And here's the strangest twist.": x => { const { ctx, t, T, cam, solo, s } = x, v = camView({ cx: 860, cy: 760, k: 2.0 }, cam, .2, .5), tt = W_(x, 'twist', s.snap ?? EV(x, 0, .96));   // СРЕДНИЙ стол xAI ночью: стоит закрытый ноутбук (с тенью и клавиатурой); на «twist» инженер на переднем плане (спиной, через плечо) поднимает крышку — экран загорается
    if (solo) return; const op = ease(clamp((t - tt) / .45));
    // ревью 3 #272: до «twist» ноутбук закрыт — крышка лежит на клавиатуре; на «twist» крышка поднимается на петле (сначала видна крышка снаружи, потом экран)
    ctx.save(); shake(ctx, cam); XA.office(ctx, v, t, T, { items: [{ y: 905, draw: c => { const P = toS(v, LAP); laptopLid(c, P, LAPW * v.k, op, editorScreen(clamp((op - .8) / .2), t)); } }] });
    if (op > .8) glowSpot(ctx, ...toS(v, [LAP[0], LAP[1] - 120]), 220 * v.k, '120,170,255', .3 * clamp((op - .8) / .2));
    // ревью 2 №134: инженер на переднем плане спиной к нам (через плечо, справа внизу); его рука от плеча поднимает крышку — над столом, мимо банок
    const lid = toS(v, LAP_LID2(op)), hk = ease(env(t, tt - .55, tt + .5, .45, .45)), rest = [lid[0] + 260, H + 40];
    A.overShoulder(ctx, t, T, { C: C.ENG, side: 'R', fs: 2.0, dx: -330, dy: -40, hand: [lerp(rest[0], lid[0] + 6, hk), lerp(rest[1], lid[1] + 4, hk)], grip: hk > .6 ? 'pinch' : 'open' });
    ctx.restore(); },
  "6|Remember the coding tool Musk's engineers had used": x => { const { ctx, t, T, cam, solo, s, d } = x, v = camView({ cx: LAP[0], cy: LAP[1] - 70, k: 3.6 }, cam, .15, .6), tc = W_(x, 'coding', EV(x, 0, .54));   // ВСТАВКА ноутбук с клавиатурой: на «coding» на экране значок редактора; дальше печатаются строки кода
    if (solo) return; ctx.save(); shake(ctx, cam); XA.office(ctx, v, t, T, { blur: 3, items: [{ y: 905, draw: c => { const P = toS(v, LAP); PB.laptopKB(c, P[0], P[1], LAPW * v.k, 1, editorScreen(1, t, clamp((t - tc - .4) / (d - tc - .6)))); } }] }); ctx.restore(); },   // ревью 2 №135: значок горит с первого кадра (как в конце #272)
  '6|It was called Cursor.': x => { const { ctx, t, T, cam, solo, s } = x, tc = W_(x, 'Cursor', s.snap ?? EV(x, 0, .5));   // СВЕРХКРУПНО ноутбук закрыт (вид сверху 3/4: крышка, петля, край основания, стол); на «Cursor» рука клеит на крышку наклейку CURSOR
    if (solo) return; const v = camView({ cx: LAP[0], cy: LAP[1] - 30, k: 4.6 }, cam, .1, .5);
    ctx.save(); shake(ctx, cam); XA.office(ctx, v, t, T, { blur: 3 });
    // ревью 3 #274: ноутбук остаётся открытым (как в #273) — кадр с обратной стороны: стоящая крышка сзади, наклейка — на её внешней стороне
    const P = toS(v, LAP), w = LAPW * v.k * 1.35, lidQ = [[P[0] - w * .43, P[1] - w * .5], [P[0] + w * .43, P[1] - w * .5], [P[0] + w * .45, P[1] - w * .03], [P[0] - w * .45, P[1] - w * .03]];
    lidBack(ctx, P, w, lidQ);
    const SP = A.homography(lidQ)(.5, .5), pr = A.press(t, { t0: tc, at: SP, fs: 2.3 * v.k / 2, tip: [0, 0], lift: 70, come: .4, hold: .12, away: .35 });
    if (pr.mark) A.quad(ctx, null, [A.homography(lidQ)(.18, .32), A.homography(lidQ)(.82, .32), A.homography(lidQ)(.84, .72), A.homography(lidQ)(.16, .72)], 600, 200, (q, ww, hh) => { q.fillStyle = '#f2f4f8'; q.fillRect(0, 0, ww, hh); q.lineWidth = 6; q.strokeStyle = '#141014'; q.strokeRect(3, 3, ww - 6, hh - 6);
      q.fillStyle = '#16181e'; q.font = "900 120px Bahnschrift, 'Arial Black', sans-serif"; q.textAlign = 'center'; q.textBaseline = 'middle'; q.letterSpacing = '18px'; q.fillText('CURSOR', ww / 2 + 9, hh / 2 + 6, ww - 40); q.letterSpacing = '0px'; });
    // ревью 2 №137: наклейка — в пальцах с самого входа, рука заходит сверху-справа (над столом, не сквозь столешницу) и прижимает её к крышке
    const HQ = A.homography(lidQ), sw = Math.hypot(HQ(.82, .32)[0] - HQ(.18, .32)[0], HQ(.82, .32)[1] - HQ(.18, .32)[1]), kk = 2.3 * v.k / 2, uw = sw / kk, uh = Math.hypot(HQ(.5, .72)[0] - HQ(.5, .32)[0], HQ(.5, .72)[1] - HQ(.5, .32)[1]) / kk;   // в пальцах — в той же плоскости, что и на крышке
    const stk = A.held(q => { q.save(); q.translate(-uw * .5, uh * .15); q.fillStyle = '#f2f4f8'; q.fillRect(-uw / 2, -uh / 2, uw, uh); q.lineWidth = 3; q.strokeStyle = '#141014'; q.strokeRect(-uw / 2, -uh / 2, uw, uh);
      q.fillStyle = '#16181e'; q.font = `900 ${Math.round(uh * .6)}px Bahnschrift, 'Arial Black', sans-serif`; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText('CURSOR', 0, 2, uw * .9); q.restore(); }, { abs: 0, id: 'sticker' });
    if (pr.k > .01) insArm(ctx, C.ENG, [W + 200, -500], pr.mark ? pr.to : [pr.to[0] + uw * kk * .5, pr.to[1] - uh * kk * .15], pr.k, { k: kk, grip: 'pinch', held: pr.mark ? null : stk, cuff: '#3a3a44' });
    ctx.restore(); },
  '6|In August, SpaceX bought Cursor.': x => { const { ctx, t, s, d } = x, tb = EV(x, 0, W_(x, 'bought', d * .5));   // ШАБЛОН сделка: договор MERGER AGREEMENT — SPACEX · CURSOR; на «bought» рука бьёт штампом ACQUIRED / AUG 14, 2026 — оттиск целиком на листе
    const D = PB.tdoc(ctx, t, d, { head: 'contract', title: 'MERGER AGREEMENT', org: 'SPACEX · CURSOR', lines: ['[[xxxxxxxxxxxxxxxxxxxxxxxxxx]]', '[[xxxxxxxxxxxxxxxxxxxx]]', '[[xxxxxxxxxxxxxxxxxxxxxxxx]]', '[[xxxxxxxxxxxxxxxx]]'], stampAt: tb });
    stampHand(ctx, t, D, tb, [430, 700], 'ACQUIRED', 'AUG 14, 2026'); },
  '6|ENGINEER: So we own the door now.': x => { const { ctx, t, T, cam, solo, s, d } = x, tw = s.whip?.t ?? d * .45, td = W_(x, 'door', EV(x, 0, .76)), tl = W_(x, 'locks', d * .75), wu = whipU(t, tw);   // СРЕДНИЙ инженер в профиль лицом к монитору, на «door» гордо бьёт по клавише -> вип-пан на ENGINEER 2 (профиль, лицом к своему монитору): на «locks» на экране ACCESS REVOKED — досадливо вскидывает руки
    const KN = [598, 742], tap = t > td && t < td + .5 ? 14 * Math.abs(Math.sin((t - td) * 12.5)) : 0, rv = clamp((t - tl) / .07), up = env(t, tl + .05, tl + .7, .2, .3);
    const v = lerpView(camView({ cx: 560, cy: 660, k: 2.4 }, { ...cam, dx: 0 }, .2, .3), camView({ cx: 1400, cy: 660, k: 2.4 }, { ...cam, dx: 0 }, .2, .3), clamp(wu));
    ctx.save(); shake(ctx, cam);
    XA.office(ctx, v, t, T, { solo, back: c => { XA.screen(c, v, 'L', editorScreen(1, t, 1)); XA.screen(c, v, 'R', rv > 0 ? revoked(rv) : editorScreen(1, t, .6)); },
      // ревью 2 №138: на «door» гордо стучит костяшками по нижней рамке своего монитора (до клавиатуры из кресла не дотянуться) дважды (удар виден: кулак + штрихи)
      cast: [engX('L', { keys: [[0, 'smile'], [td, 'smug']], look: [.6, -.3], lean: t > td - .25 ? .08 : 0, tilt: t > td ? -.06 : 0, R: { k: 1, to: t > td - .25 ? [KN[0], KN[1] - 5 * tap] : t > td - .5 ? A.hand(t, [[td - .5, typing(td - .5, KL)], [td - .25, KN]]).to : typing(t, KL) }, L: { k: 1, to: typing(t + .3, XA.CFG.kbL.l, 2) },   /* 2026-11-23: до замаха печатает на клавиатуре, за .25 с до «door» кисть поднимается к рамке (время удара прежнее) */
        after: (c, r) => { if (t > td - .25 && t < td + .55) { A.handShape(c, r.hr, 12 * r.s, r.aR, 'fist'); if (t > td && tap < 5) { c.save(); c.strokeStyle = 'rgba(255,236,190,.95)'; c.lineWidth = 4.5 * r.s;   // ревью 3 #276: удар крупнее — штрихи длиннее, кулак выше замах
          c.lineCap = 'round';
          for (let i = 0; i < 3; i++) { const a = -2.4 + i * .45; c.beginPath(); c.moveTo(r.hr[0] + Math.cos(a) * 22 * r.s, r.hr[1] + 14 * r.s + Math.sin(a) * 22 * r.s); c.lineTo(r.hr[0] + Math.cos(a) * 58 * r.s, r.hr[1] + 14 * r.s + Math.sin(a) * 58 * r.s); c.stroke(); } c.restore(); } } } }),
        engX('R', { keys: [[0, 'neutral'], [tl, 'nervous']], brows: t > tl ? [-14, -.3] : undefined, rest: t > tl ? 'flat' : undefined,   // ревью 2 №139: досада, не улыбка
           look: t < tl ? [-.5, -.2] : [-.6, -.35], lean: .08 * clamp((t - tl) / .3), tilt: -.08 * clamp((t - tl) / .3),
          L: t < tl ? { k: 1, to: typing(t, KR, 1) } : A.hand(t, [[tl, typing(tl, KR, 1)], [tl + .35, null]]), R: t < tl ? { k: 1, to: typing(t + .2, XA.CFG.kbR.r, 3) } : A.hand(t, [[tl, typing(tl + .2, XA.CFG.kbR.r, 3)], [tl + .4, null]]) })] });
    ctx.restore(); },
  // ---------- L16: вдали ряды тёмные — на «growing» загораются волной, от ближних к дальним (огни плейта) ----------
  '6|The deal kept growing.': x => { const { ctx, t, T, cam, solo, s } = x, v = camView(CI.views.far, cam, .2, .5), tg = W_(x, 'growing', s.snap ?? EV(x, 0, .64));
    if (solo) return; ctx.save(); shake(ctx, cam); CI.scene(ctx, v, t, T, {}); CI.farRowsOn(ctx, v, t, clamp((t - tg + .05) / .8)); ctx.restore(); },   // ревью 2 №140: ряды загораются по одному вглубь (LED плейта), без маски
  // ---------- шаблоны: проспект листается к COMPUTE; цифра + THROUGH 2029 второй строкой; строка $3.1B крупно, маркер в руке ----------
  '6|By the time Anthropic filed to go public, it said': x => coverFlip(x),
  '6|up to a hundred and twenty billion dollars on': x => twoLine(x, 'UP TO $120.5 BILLION', 'THROUGH 2029', EV(x, 0, W_(x, 'hundred', .3)), EV(x, 1, W_(x, '2029', x.s.dur * .7))),
  "6|That's about three billion a month, once all the": x => { const a = W_(x, 'three', EV(x, 0, .48)), b = W_(x, 'capacity', 2.56);   // строки — на «three» / «month» / «capacity»
    return docHL(x, { head: 'filing', org: 'ANTHROPIC, PBC', title: 'COMPUTE', lines: ['≈ $3.1 BILLION', 'A MONTH — ONCE ALL', 'CAPACITY ARRIVES'], highlight: [0, 1, 2], hlStep: (b - a) / 2, size: 64 }, 0, { hlAt: a, ...ARM_LOW }); },   // ревью 3 #280: тот же раздел COMPUTE, что открыт в #278
  // ---------- L17: Маск и член совета у стола смотрят на экран (в профиль); Маск позади кресла — кресло перекрывает его; экран целиком в кадре ----------
  '6|SpaceX credited new cloud deals.': x => { const { ctx, t, T, cam, solo, s } = x, v = camView({ cx: 1340, cy: 500, k: 1.4 }, cam, .2, .45), tc = W_(x, 'cloud', s.snap ?? EV(x, 0, 1.32));
    const k = clamp((t - tc) / .3);
    ctx.save(); shake(ctx, cam);
    SX.scene(ctx, v, t, T, { solo, under: c => A.quad(c, v, SX.CFG.screen, 600, 400, (q, w, h) => { q.fillStyle = '#0e2a4a'; q.fillRect(0, 0, w, h); if (k <= 0) return; q.globalAlpha = Math.min(1, k * 2); q.fillStyle = '#e8f0ff'; q.font = "900 70px Bahnschrift, sans-serif"; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText('CLOUD DEALS', w / 2, h * .3, w * .9);
        for (let i = 0; i < 4; i++) { q.fillStyle = '#4ad07a'; q.fillRect(w * (.18 + i * .17), h * (.85 - .12 * (i + 1)), w * .1, h * .12 * (i + 1)); } q.globalAlpha = 1; }, { glow: '120,180,255' }), cast: [
      { C: C.BM, at: [1165, 830], view: 'threeQuarter', facing: 1, light: SX.LIGHT_R, keys: [[0, 'neutral'], [tc, 'smile']], look: [1, -.7] },   // ревью 2 №146: оба рядом левее кресла, головы к экрану
      { C: C.M, at: [1345, 836], view: 'threeQuarter', facing: 1, light: SX.LIGHT_R, keys: [[0, 'smug']], look: [1, -.7] }],
      over: c => { if (solo) return; const m = sxChairR(); if (m) { const a = SX.A(); c.drawImage(m, W / 2 - v.cx * v.k, H / 2 - v.cy * v.k, W * v.k, H * v.k); } } });
    ctx.restore(); },
  '6|And one customer it didn': x => pieShot(x),
  // ---------- L10 Grok ----------
  '6|GROK: Did I do that?': x => { const { ctx, t, T, cam, solo, s, d } = x, tw = s.whip?.t ?? d * .58, tt = W_(x, 'that', EV(x, 0, .54)), wu = whipU(t, tw);   // КРУПНО кубик Grok: на «that» с надеждой приподнимает очки (заметно вверх), пауза -> вип-пан на MUSK: на «No» даже не поворачивается — голова к телефону, экран к нему
    const hope = E.outBack(clamp((t - tt + .12) / .25)), M = XA.CFG.muskAt, f = XA.CFG.muskFs;
    const va = camView({ cx: 1030, cy: 818, k: 5.2 }, { ...cam, dx: 0 }, .1, .3), vb = camView({ cx: 1150, cy: 545, k: 1.6 }, { ...cam, dx: 0 }, .15, .2), v = lerpView(va, vb, clamp(wu));
    ctx.save(); shake(ctx, cam);
    XA.office(ctx, v, t, T, { solo, blur: 3, items: [cube(v, { t, T, expr: t > tt ? 'grin' : 'smug', look: [.1, -5.2 * hope] })],   // ревью 3 #286: очки поднимаются заметно (почти до верхней кромки грани) и раньше — до вип-пана
      cast: [wu > .25 && muskX({ facing: 1, keys: [[0, 'neutral']], look: [.5, .95], tilt: .08, R: { k: 1, to: [M[0] + 70, M[1] - 500 * f] }, heldR: A.held(PROP_PHONE_BACK(), { abs: -Math.PI / 2 + .1, id: 'phone' }) })] });
    ctx.restore(); },
  '6|GROK: Who did?': x => { const { ctx, t, T, cam, solo, s, d } = x, tw = s.whip?.t ?? d * .5, tt = W_(x, 'tenants', d * .6), wu = whipU(t, tw);   // СВЕРХКРУПНО кубик Grok -> вип-пан: на «tenants» Маск вытягивает руку указательным пальцем к окну — вдали на земле светится Colossus
    const M = XA.CFG.muskAt, f = XA.CFG.muskFs, pt = E.outBack(clamp((t - tt + .1) / .3)), gl = clamp((t - tt) / .3);
    const va = camView({ cx: 1030, cy: 818, k: 5.8 }, { ...cam, dx: 0 }, .1, .3), vb = camView({ cx: 1260, cy: 560, k: 1.75 }, { ...cam, dx: 0 }, .15, .3), v = lerpView(va, vb, clamp(wu));
    ctx.save(); shake(ctx, cam);
    XA.office(ctx, v, t, T, { solo, blur: wu < .5 ? 3 : 0, back: c => colossusFar(c, v, .35 + .65 * gl), items: [cube(v, { t, T, expr: 'worried', look: t > tt ? [.9, -.6] : [0, 0] })],
      cast: [wu > .25 && muskX({ keys: [[0, 'smug']], look: t > tt ? [.6, -.6] : [-.6, .5], R: { k: pt, to: [M[0] + 210 * f, M[1] - 720 * f] }, heldL: A.held(PROP_PHONE_BACK(), { abs: Math.PI / 2 + .15, id: 'phone' }), after: (c, r) => { if (pt > .3) A.handShape(c, r.hr, 12 * r.s, r.aR, 'point'); } })] });
    ctx.restore(); },
  // ---------- карточки: перенос по смыслу, крупнее (С16) ----------
  '6|— (без голоса#6': card(["Grok didn't pay for Colossus.", 'The tenants did.'], { size: 88, doneBy: .45 }),   // ревью 2 №152: допечатана к 0.45 с — целиком ≥1.2 с до засвета
  '6|— (без голоса#5': card(['Ninety days.'], { size: 150 }),
  '6|— (без голоса#3': card(['May 3. Signed.'], { size: 140 }),
  '6|— (без голоса#4': card(['Built for Grok.', 'Rented to Claude.'], { size: 110 }),
};

// ---------- помощники ----------
// сплит из двух окон: каждый рисовальщик рисует полный кадр со своим героем по центру; видна полоса W/2 (как у ядра) + чёрный разделитель
function splitPanes(ctx, t, T, cam, fns) { const n = fns.length, pw = W / n;
  fns.forEach((fn, i) => { ctx.save(); ctx.beginPath(); ctx.rect(i * pw + 4, 0, pw - 8, H); ctx.clip(); ctx.translate(i * pw + pw / 2 - W / 2, 0); const z = cam.z || 1; ctx.translate(W / 2, H / 2); ctx.scale(z, z); ctx.translate(-W / 2, -H / 2); fn(ctx); ctx.restore(); });
  ctx.fillStyle = '#000'; for (let i = 1; i < n; i++) ctx.fillRect(i * pw - 4, 0, 8, H); }
// телефон в кисти (act.held): корпус ~7×15 см, экраном к зрителю; кисть держит низ корпуса (не просвечивает сквозь экран)
const PROP_PHONE = screen => x => { x.save(); x.rotate(Math.PI / 2); x.translate(0, -50); const w = 38, h = 78; x.beginPath(); x.roundRect(-w / 2, -h / 2, w, h, 6); x.fillStyle = '#16161c'; x.fill(); x.lineWidth = 2.4; x.strokeStyle = '#141014'; x.stroke();
  x.save(); x.beginPath(); x.roundRect(-w / 2 + 3, -h / 2 + 5, w - 6, h - 10, 2); x.clip(); x.translate(-w / 2 + 3, -h / 2 + 5); if (screen) screen(x, w - 6, h - 10); x.restore(); x.restore(); };
// ревью 2 №133: телефон в кулаке — кулак держит нижний торец корпуса (рисуется поверх кромки), без зазора при крупном масштабе
const PHONE_GRIP = screen => x => { x.save(); x.rotate(Math.PI / 2); const w = 38, h = 78; x.translate(0, -h / 2 + 3); x.beginPath(); x.roundRect(-w / 2, -h / 2, w, h, 6); x.fillStyle = '#16161c'; x.fill(); x.lineWidth = 2.4; x.strokeStyle = '#141014'; x.stroke();
  x.save(); x.beginPath(); x.roundRect(-w / 2 + 3, -h / 2 + 5, w - 6, h - 10, 2); x.clip(); x.translate(-w / 2 + 3, -h / 2 + 5); if (screen) screen(x, w - 6, h - 10); x.restore(); x.restore(); };
const PROP_PHONE_BACK = () => x => { x.save(); x.rotate(Math.PI / 2); x.translate(0, -50); const w = 38, h = 78; x.beginPath(); x.roundRect(-w / 2, -h / 2, w, h, 6); x.fillStyle = '#2a2a32'; x.fill(); x.lineWidth = 2.4; x.strokeStyle = '#141014'; x.stroke();
  x.beginPath(); x.roundRect(-w / 2 + 5, -h / 2 + 5, 12, 18, 3); x.fillStyle = '#121216'; x.fill(); x.beginPath(); x.arc(-w / 2 + 11, -h / 2 + 10, 3, 0, 7); x.fillStyle = '#3a4a6a'; x.fill(); x.restore(); };
// планшет на полу у ног помощницы (L04): упал и лежит (и в следующем плане)
const TAB_FLOOR = [372, 935], MU70 = [620, 965];   // Маск в #270–271 — правее (у торца стола): на одиночном плане помощницы он вне кадра
function tabletOnFloor(ctx, v, q) { const P = toS(v, q.P), w = 150 * SB.CFG.aideNearFs * v.k; ctx.save(); ctx.translate(P[0], P[1]); ctx.scale(1, q.sy ?? .3); PR.tablet(ctx, 0, 0, w, q.a || 0, PR.postScreen({ evilK: 1 })); ctx.restore(); A.track(ctx, 'tablet', P, q.state === 'landed' ? 'lying' : 'air'); }
// записка SORRY: в руке (k 0 — лист с надписью, 1 — смятый комок); в полёте — комок (P, s — экран)
function sorryNote(x, k, P = [0, 0], s = 1) { x.save(); x.translate(P[0], P[1]); x.scale(s, s); x.translate(0, -60 * (1 - k));
  if (k < .99) { x.save(); x.scale(1 - .75 * k, 1 - .7 * k); x.fillStyle = '#f4efe2'; x.strokeStyle = '#141014'; x.lineWidth = 2.5; x.fillRect(-48, -38, 96, 76); x.strokeRect(-48, -38, 96, 76);
    x.fillStyle = '#1c1a20'; x.font = "900 26px Bahnschrift, sans-serif"; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('SORRY', 0, 0, 88); x.restore(); }
  if (k > .5) { x.globalAlpha = clamp((k - .5) * 2); x.beginPath(); for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283, r = 16 + 5 * Math.sin(i * 2.7); x.lineTo(Math.cos(a) * r, Math.sin(a) * r); } x.closePath(); x.fillStyle = '#ece6d6'; x.fill(); x.lineWidth = 2.5; x.strokeStyle = '#141014'; x.stroke();
    x.strokeStyle = 'rgba(0,0,0,.35)'; x.lineWidth = 1.5; x.beginPath(); x.moveTo(-8, -6); x.lineTo(6, 4); x.moveTo(-4, 8); x.lineTo(8, -8); x.stroke(); }
  x.restore(); }
// корзина для бумаг у стола (L04): P — низ, s — масштаб фигуры (экран); full — комок внутри (виден край)
function wasteBin(c, P, s, full) { c.save(); c.translate(P[0], P[1]); c.scale(s, s); c.lineJoin = 'round';
  if (full) { c.fillStyle = '#ece6d6'; c.beginPath(); c.arc(4, -150, 18, Math.PI, 0); c.fill(); c.lineWidth = 2.5; c.strokeStyle = '#141014'; c.stroke(); }
  c.beginPath(); c.moveTo(-62, -150); c.lineTo(62, -150); c.lineTo(48, 0); c.lineTo(-48, 0); c.closePath(); c.fillStyle = '#3a3e48'; c.fill(); c.lineWidth = 5; c.strokeStyle = '#141014'; c.stroke();
  c.strokeStyle = 'rgba(255,255,255,.12)'; c.lineWidth = 3; for (let i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(i * 22, -144); c.lineTo(i * 17, -6); c.stroke(); }
  c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.ellipse(0, 2, 60, 8, 0, 0, 6.283); c.fill(); c.restore(); }
// экран L09: слайд 1 — схема: фура с ящиками чипов едет к корпусу COLOSSUS 1; слайд 2 — чертёж NEW DATA CENTER, красный крест рисуется
function tvSlide(q, w, h, { tr, slide2, cross }) { q.fillStyle = '#123a6a'; q.fillRect(0, 0, w, h);
  if (!slide2) { q.strokeStyle = 'rgba(220,235,255,.85)'; q.lineWidth = 3; q.fillStyle = '#e8f0ff'; q.font = "800 24px 'Courier New', monospace"; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText('CHIPS → COLOSSUS 1', w / 2, h * .12, w * .9);
    q.setLineDash([10, 8]); q.beginPath(); q.moveTo(w * .08, h * .72); q.lineTo(w * .7, h * .72); q.stroke(); q.setLineDash([]);
    q.strokeRect(w * .7, h * .42, w * .24, h * .32); q.font = "800 15px 'Courier New', monospace"; q.fillText('COLOSSUS 1', w * .82, h * .58, w * .22);
    const tx = lerp(w * .04, w * .5, tr); q.save(); q.translate(tx, h * .72); PB.truck(q, 0, 0, w * .34); q.restore(); return; }   // ревью 2 №118: фура крупнее и проезжает почти всю схему
  q.strokeStyle = 'rgba(220,235,255,.8)'; q.lineWidth = 3; q.strokeRect(w * .15, h * .25, w * .7, h * .55); for (let i = 1; i < 6; i++) { q.beginPath(); q.moveTo(w * (.15 + i * .7 / 6), h * .25); q.lineTo(w * (.15 + i * .7 / 6), h * .8); q.stroke(); }
  q.fillStyle = '#e8f0ff'; q.font = "800 26px 'Courier New', monospace"; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText('NEW DATA CENTER', w / 2, h * .13, w * .8);
  if (cross > 0) { q.strokeStyle = '#e0302a'; q.lineWidth = 16; q.lineCap = 'round'; q.beginPath(); q.moveTo(w * .2, h * .3); q.lineTo(w * (.2 + .6 * clamp(cross * 2)), h * (.3 + .45 * clamp(cross * 2))); if (cross > .5) { q.moveTo(w * .8, h * .3); q.lineTo(w * (.8 - .6 * clamp(cross * 2 - 1)), h * (.3 + .45 * clamp(cross * 2 - 1))); } q.stroke(); } }
// экран ACCESS REVOKED: серый, штамп в две строки в левой половине (голова инженера справа его не закрывает)
const revoked = k => (q, w, h) => { q.fillStyle = '#8a8e96'; q.fillRect(0, 0, w, h); q.fillStyle = 'rgba(255,255,255,.08)'; for (let y = 0; y < h; y += 14) q.fillRect(0, y, w, 2); const u = clamp(k * 2); if (u <= 0) return;
  q.save(); q.translate(w * .36, h * .5); q.rotate(-.12); const s = 1.4 - .4 * u; q.scale(s, s); q.globalAlpha = u; q.strokeStyle = '#c8231f'; q.lineWidth = 5; q.strokeRect(-92, -44, 184, 88); q.fillStyle = '#c8231f'; q.font = "900 34px Bahnschrift, 'Arial Black', sans-serif"; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText('ACCESS', 0, -17, 170); q.fillText('REVOKED', 0, 19, 170); q.restore(); };
// ноутбук закрыт (крышка сверху в перспективе): P — середина передней кромки, w
function closedLaptop(ctx, P, w, Q) { ctx.save(); ctx.fillStyle = 'rgba(0,0,0,.4)'; ctx.beginPath(); ctx.ellipse(P[0], P[1] + w * .02, w * .56, w * .05, 0, 0, 6.283); ctx.fill();
  ctx.lineJoin = 'round'; ctx.strokeStyle = '#141014'; ctx.lineWidth = Math.max(2, w * .008);
  ctx.beginPath(); ctx.moveTo(P[0] - w * .5, P[1] - w * .02); ctx.lineTo(P[0] + w * .5, P[1] - w * .02); ctx.lineTo(P[0] + w * .5, P[1] + w * .012); ctx.lineTo(P[0] - w * .5, P[1] + w * .012); ctx.closePath(); ctx.fillStyle = '#3e424c'; ctx.fill(); ctx.stroke();   // торец основания
  ctx.beginPath(); Q.forEach(([a, b], i) => (i ? ctx.lineTo(a, b) : ctx.moveTo(a, b))); ctx.closePath(); const g = ctx.createLinearGradient(0, Q[0][1], 0, Q[2][1]); g.addColorStop(0, '#7a7e88'); g.addColorStop(1, '#565a64'); ctx.fillStyle = g; ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#2a2c32'; ctx.fillRect(Q[0][0] + w * .3, Q[0][1] - w * .012, w * .28, w * .016);                                           // петля
  ctx.strokeStyle = 'rgba(255,255,255,.18)'; ctx.lineWidth = w * .006; ctx.beginPath(); ctx.moveTo(Q[0][0] + w * .04, Q[0][1] + w * .03); ctx.lineTo(Q[1][0] - w * .3, Q[1][1] + w * .03); ctx.stroke(); ctx.restore(); }
// ноутбук открывается на петле: op 0 — крышка лежит на клавиатуре (видна снаружи), 1 — открыт; fy — передняя кромка крышки относительно петли (+ к зрителю)
const lidFy = (w, op) => { const d = w * .42, a = clamp(op) * Math.PI / 2; return d * .55 * Math.cos(a) - w * .62 * Math.sin(a); };
function laptopLid(c, P, w, op, screen) { const d = w * .42, fy = lidFy(w, op);
  if (fy < 0) { PB.laptopKB(c, P[0], P[1], w, Math.max(.001, -fy / (w * .62)), screen); return; }
  PB.laptopKB(c, P[0], P[1], w, 0, null); const hy = P[1] - d * .55, u = fy / (d * .55), hw = w * .44, fw = lerp(w * .44, w * .5, u);
  c.save(); c.lineJoin = 'round'; c.lineWidth = Math.max(2, w * .012); c.strokeStyle = '#141014'; c.beginPath(); c.moveTo(P[0] - hw, hy); c.lineTo(P[0] + hw, hy); c.lineTo(P[0] + fw, hy + fy); c.lineTo(P[0] - fw, hy + fy); c.closePath();
  const g = c.createLinearGradient(0, hy, 0, hy + Math.max(1, fy)); g.addColorStop(0, '#7a7e88'); g.addColorStop(1, '#5a5e68'); c.fillStyle = g; c.fill(); c.stroke();
  c.strokeStyle = 'rgba(255,255,255,.18)'; c.lineWidth = w * .006; c.beginPath(); c.moveTo(P[0] - hw + w * .05, hy + fy * .2); c.lineTo(P[0] + hw * .2, hy + fy * .2); c.stroke(); c.restore(); }
const LAP_LID2 = op => [LAP[0] + LAPW * .3, LAP[1] - LAPW * .42 * .55 + lidFy(LAPW, op) + 8];
// крышка открытого ноутбука сзади (стоит на столе): Q — 4 угла внешней стороны крышки, P — середина нижней кромки
function lidBack(ctx, P, w, Q) { ctx.save(); ctx.fillStyle = 'rgba(0,0,0,.4)'; ctx.beginPath(); ctx.ellipse(P[0], P[1] + w * .01, w * .56, w * .05, 0, 0, 6.283); ctx.fill();
  ctx.fillStyle = 'rgba(150,190,255,.10)'; ctx.beginPath(); ctx.ellipse(P[0], Q[0][1] + w * .02, w * .5, w * .06, 0, 0, 6.283); ctx.fill();                       // отсвет экрана над крышкой
  ctx.lineJoin = 'round'; ctx.strokeStyle = '#141014'; ctx.lineWidth = Math.max(2, w * .008);
  ctx.beginPath(); Q.forEach(([a, b], i) => (i ? ctx.lineTo(a, b) : ctx.moveTo(a, b))); ctx.closePath(); const g = ctx.createLinearGradient(0, Q[0][1], 0, Q[2][1]); g.addColorStop(0, '#7e828c'); g.addColorStop(1, '#5a5e68'); ctx.fillStyle = g; ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#2a2c32'; ctx.fillRect(Q[3][0] + w * .06, Q[3][1] - w * .004, Q[2][0] - Q[3][0] - w * .12, w * .03); ctx.strokeRect(Q[3][0] + w * .06, Q[3][1] - w * .004, Q[2][0] - Q[3][0] - w * .12, w * .03);   // петля внизу
  ctx.strokeStyle = 'rgba(255,255,255,.18)'; ctx.lineWidth = w * .006; ctx.beginPath(); ctx.moveTo(Q[0][0] + w * .04, Q[0][1] + w * .03); ctx.lineTo(Q[1][0] - w * .3, Q[1][1] + w * .03); ctx.stroke(); ctx.restore(); }
const LAP_LID = (v, op) => [LAP[0] + LAPW * .3, LAP[1] - LAPW * .42 * .55 - LAPW * .62 * clamp(op) + 8];
// ручка шаблона документа (лежит на сукне справа: центр (0.87 W, 0.42 H), ось −0.9 рад, 300 px) — кисть берёт её и пишет (ревью 2 №112: вторая ручка лежала рядом)
//   стол шаблона двигается камерой ядра: матрица стола = матрица листа (tdoc) × обратная матрица укладки листа
function deskOf(D, t) { const o = D.opt; t = Math.max(t, o.slideIn ?? 0); const kk = 1 - Math.pow(1 - clamp(t / (o.slideIn ?? .7)), 3), sa = o.stampAt ?? 1.0;
  const rot = lerp(.22, -.025, kk) + (t > sa ? -.006 * Math.exp(-(t - sa) * 8) * Math.sin((t - sa) * 40) : 0), pk = o.page ?? 1;
  const sheet = new DOMMatrix().translate(W * .5 + lerp(W * .45, 0, kk), H * (o.page ? .52 : .56) + lerp(H * .7, 0, kk)).rotate(rot * 180 / Math.PI).scale(pk).translate(-410, -530);
  return D.M.multiply(sheet.inverse()); }
const PATCH = {};
function penPickSign(ctx, t, D, o) { const M = deskOf(D, t), tp = (x, y) => { const q = M.transformPoint({ x, y }); return [q.x, q.y]; };
  const Pc = [W * .87, H * .42], ax = [Math.cos(-.9), Math.sin(-.9)], nib = tp(Pc[0] + 150 * ax[0], Pc[1] + 150 * ax[1]), back = tp(Pc[0] - 150 * ax[0], Pc[1] - 150 * ax[1]);
  const Ls = Math.hypot(nib[0] - back[0], nib[1] - back[1]), len = 54, k = Ls / (len + 14), aLie = Math.atan2(nib[1] - back[1], nib[0] - back[0]), aWr = Math.atan2(-24, -30);
  const handOf = (tip, a) => [tip[0] - Math.cos(a) * (len + 2) * k, tip[1] - Math.sin(a) * (len + 2) * k];
  const G = handOf(nib, aLie), shDir = [W * .98, H + 300];
  const come = clamp((t - o.tg + .45) / .45), carry = ease(clamp((t - o.tg) / (o.tw - o.tg))), away = ease(clamp((t - o.t1 - .05) / .45)), taken = t >= o.tg;
  // ручки на столе больше нет — она в кисти: место под ней закрывает тот же стол из точки кадра на том же расстоянии от центра (виньетка и свет
  //   шаблона совпадают), край патча растушёван
  if (taken) { const cv = ctx.canvas, r = cv.width / W, cs = Math.cos(-.9), sn = Math.sin(-.9);
    const poly = [[-175, -32], [175, -32], [175, 44], [-175, 44]].map(([u, w]) => { const q = tp(Pc[0] + u * cs - w * sn, Pc[1] + u * sn + w * cs); return [q[0] * r, q[1] * r]; });
    const bx = Math.floor(Math.min(...poly.map(q => q[0])) - 30), by = Math.floor(Math.min(...poly.map(q => q[1])) - 30), bw = Math.ceil(Math.max(...poly.map(q => q[0])) + 30) - bx, bh = Math.ceil(Math.max(...poly.map(q => q[1])) + 30) - by;
    const pc = (PATCH.c ||= document.createElement('canvas')); pc.width = bw; pc.height = bh; const px = pc.getContext('2d'), sx = 0, sy = Math.round(241 * r);   // на одну доску ниже: швы досок совпадают
    px.drawImage(cv, bx + sx, by + sy, bw, bh, 0, 0, bw, bh); px.globalCompositeOperation = 'destination-in'; px.filter = `blur(${Math.round(12 * r)}px)`; px.fillStyle = '#000';
    px.beginPath(); poly.forEach((q, n) => (n ? px.lineTo(q[0] - bx, q[1] - by) : px.moveTo(q[0] - bx, q[1] - by))); px.closePath(); px.fill();
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(pc, bx, by); ctx.restore(); }
  let hand, a = aLie;
  if (!taken) hand = G;
  else if (t < o.tw) { const s0 = o.sig(o.tw); a = aLie + (aWr - aLie) * carry; const tip = [lerp(nib[0], s0[0], carry), lerp(nib[1], s0[1], carry) - 120 * Math.sin(Math.PI * carry)]; hand = handOf(tip, a); }
  else { a = aWr; hand = handOf(o.sig(Math.min(t, o.t1)), a); }
  const H0 = hand, L = 228 * k * .9, dd = Math.hypot(shDir[0] - H0[0], shDir[1] - H0[1]) || 1, S = [H0[0] + (shDir[0] - H0[0]) / dd * L, H0[1] + (shDir[1] - H0[1]) / dd * L];
  const off = [lerp(H0[0], S[0], .8), lerp(H0[1], S[1], .8)], u = taken ? 1 - away : ease(come); if (!taken) A.track(ctx, 'pen', nib, 'lying'); if (u <= .001) return;
  const hp = [lerp(off[0], H0[0], u), lerp(off[1], H0[1], u)];
  A.insertArm(ctx, { C: o.C, sh: S, hand: hp, k, cuff: o.cuff, grip: taken ? 'fist' : 'open', held: taken ? A.held(A.PROP.pen('#121016', len), { abs: a, id: 'pen' }) : null });
}
// штамп рукой на листе шаблона: тело штампа в кисти, оттиск (две строки) — с момента касания, целиком на листе
function stampHand(ctx, t, D, t0, P, l1, l2) { const at = D.pt(P[0], P[1]), k = 6.6, pr = A.press(t, { t0, at, fs: k, tip: [0, 38], lift: 90, come: .5, hold: .12, away: .45 });
  if (pr.mark) D.on(c => { const u = clamp((t - t0) / .1); PR.stampMark(c, P[0], P[1], 460, l1, u, -.12); if (l2) { c.save(); c.globalAlpha = .9 * u; c.translate(P[0], P[1] + 78); c.rotate(-.12); c.fillStyle = '#C8231F'; c.font = "900 44px Bahnschrift, 'Arial Black', sans-serif"; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(l2, 0, 0, 420); c.restore(); } });
  // ревью 2 №159 (#297, и #275): рука входила за 2–3 кадра (двойное сглаживание press × insArm) — свой ход руки: вход 0.6 с, уход 0.55 с, сглаживает только insArm
  const kin = clamp((t - (t0 - .72)) / .6), kout = 1 - clamp((t - (t0 + .28)) / .55), ka = Math.min(kin, kout), up = [at[0], at[1] - 90 * k * .9];
  if (ka > .01) insArm(ctx, C.LW, [W + 400, H + 600], pr.to || up, ka, { k, cuff: '#e8e2d4', held: A.held(A.PROP.stamp(), { abs: Math.PI / 2, id: 'stamp' }) }); }
// ревью 3 #264, #280: рука одной дугой от нижнего края (плечо далеко внизу справа, без принудительного локтя) — как подпись #251
const ARM_LOW = { sh: [W * .95, H + 1000], elbow: undefined };
// документ с подсветкой: маркер в руке ведёт подсветку по строкам (кончик — на конце жёлтой полосы)
function docHL(x, o, evP, opt = {}) { const { ctx, t, s, d } = x, hlAt = opt.hlAt ?? (EV(x, evP, d * .5) + .05);
  const D = PB.tdoc(ctx, t, d, { hlAt, hlStep: .2, ...o, safe: !opt.push });
  const idx = o.highlight, step = o.hlStep ?? .2, LD = .38, t1 = hlAt + (idx.length - 1) * step + LD;
  // ревью 2 №125, 128, 143: кончик маркера — непрерывная траектория: строка за .38 с, затем маркер держится в конце строки и за 0.22 с
  //   переходит к началу следующей (раньше — скачок в начало строки за кадр); локоть всегда в одну сторону (раньше перекидывался)
  const tipOn = (tt, j) => PB.docMarkerTip(tt, D, idx[j]);
  const tip = tt => { tt = Math.min(tt, t1); let j = 0; idx.forEach((q, n) => { if (tt >= hlAt + n * step) j = n; });
    const tj = hlAt + j * step; if (j < idx.length - 1) { const tn = hlAt + (j + 1) * step, mv = Math.min(.3, Math.max(.08, step - LD)), u = clamp((tt - (tn - mv)) / mv);
      if (u > 0) { const a = tipOn(tj + LD, j), b = tipOn(tn, j + 1), e = ease(u); const q = [lerp(a[0], b[0], e), lerp(a[1], b[1], e) - 14 * Math.sin(Math.PI * e)]; return D.pt(q[0], q[1]); } }
    const q = tipOn(tt, j); return D.pt(q[0], q[1]); };
  PB.toolHand(ctx, t, { C: C.LW, tool: 'marker', col: '#f7be3c', k: 6.6, g: [24, 46], sh: opt.sh ?? [W * .92, H + 250], elbow: 'elbow' in opt ? opt.elbow : 1, tip, come: [hlAt - .45, hlAt - .02], leave: [t1 + .25, t1 + .65], cuff: '#e8e2d4' }); }
// проспект S-1: обложка FORM S-1; на «public» рука перелистывает обложку — под ней раздел COMPUTE (строки)
function coverFlip(x) { const { ctx, t, s, d } = x, tp = EV(x, 0, d * .45), fl = ease(clamp((t - tp + .15) / .75));
  const D = PB.tdoc(ctx, t, d, { head: 'filing', org: 'ANTHROPIC, PBC', title: 'COMPUTE', lines: ['COMPUTE COMMITMENTS', 'SPACEX · COLOSSUS 1', '[[xxxxxxxxxxxxxxxxxxxxxxxx]]', '[[xxxxxxxxxxxxxxxxxx]]', '[[xxxxxxxxxxxxxxxxxxxxxxxxxx]]'] });
  // ревью 2 №141: проспект сшит сверху — обложка переворачивается в объёме вокруг верхнего края: нижний край идёт к камере (шире листа), за 0.75 с;
  //   кисть держит её за нижний правый угол и ведёт весь переворот; перевёрнутая обложка уходит за верх листа (за кадр), под ней — раздел COMPUTE
  const a = Math.PI * fl, cy = 1060 * Math.cos(a), ex = 46 * Math.sin(a), front = cy > 0;
  const Q = [D.pt(0, 0), D.pt(820, 0), D.pt(820 + ex, cy), D.pt(-ex, cy)];
  // ревью 3 #278: перевёрнутая обложка уезжает вверх за кадр вместе с рукой (над COMPUTE не торчит полоса)
  const up = front ? 0 : -1.1 * H * ease(clamp((t - tp - .5) / .5)), Qu = Q.map(q => [q[0], q[1] + up]);
  const Qs = front ? Qu : [Qu[3], Qu[2], Qu[1], Qu[0]];   // изнанка — зеркально
  A.quad(ctx, null, Qs, 820, 1060, (c, w, h) => { c.fillStyle = front ? '#efe7d4' : '#ddd3bd'; c.fillRect(0, 0, w, h); c.lineWidth = 5; c.strokeStyle = '#141014'; c.strokeRect(0, 0, w, h);
    if (front) { c.fillStyle = '#231a14'; c.textAlign = 'center'; c.lineWidth = 3; c.strokeRect(50, 40, 720, 186); c.font = `bold 18px ${NOIR_FONT.type}`; c.fillText('UNITED STATES SECURITIES AND EXCHANGE COMMISSION', 410, 78, 700); c.font = `bold 62px ${NOIR_FONT.type}`; c.fillText('FORM S-1', 410, 150); c.font = `bold 26px ${NOIR_FONT.type}`; c.fillText('ANTHROPIC, PBC', 410, 202);
      c.font = `bold 34px ${NOIR_FONT.type}`; c.fillText('REGISTRATION STATEMENT', 410, 520, 700); c.fillStyle = 'rgba(35,26,20,.28)'; for (let i = 0; i < 5; i++) c.fillRect(160, 600 + i * 50, 500 - (i % 2) * 120, 12); }
    else { c.fillStyle = 'rgba(35,26,20,.10)'; for (let i = 0; i < 14; i++) c.fillRect(90, 120 + i * 60, 600 - (i % 3) * 110, 10); }
    c.fillStyle = `rgba(0,0,0,${(.07 * Math.sin(a)).toFixed(3)})`; c.fillRect(0, 0, w, h); }, { res: 1 });   // ревью 3 #278: на ребре лист светлый (не «тёмная палка»)
  const corner = D.pt(820 + ex - 30, cy - (front ? 26 : -26));
  PB.toolHand(ctx, t, { C: C.LW, tool: 'none', k: 6.6, g: [3, 5], sh: [W * .95, H + 320], elbow: 1, tip: () => corner, come: [tp - .6, tp - .15], leave: [tp + .65, tp + 1.05], grip: 'pinch', cuff: '#e8e2d4' }); }
// цифра + вторая строка той же величины на своём слове (без плашки поверх букв)
function twoLine(x, a, b, ta, tb) { const { ctx, t, s, d } = x, dur = Math.min(1.2, Math.max(.4, d * .35)), base = { maxW: W * .64, dur, tickHz: 10, strike: false };
  if (t < tb) return T_.bigNumber(ctx, t, { ...base, to: a, at: .02, countDur: .12, showAt: 0 });   // ревью 2 №142: цифра с первого кадра
  T_.bigNumber(ctx, t, { ...base, to: a, at: -1, countDur: .12, size: 170, cy: H * .36 });
  T_.bigNumber(ctx, t, { ...base, to: b, at: tb - .12, countDur: .12, size: 120, maxW: W * .4, cy: H * .66, bg: false }); }   // вторая строка мельче главной
// круг выручки: на «third» закрашивается треть — под силуэтом безымянного клиента с «?»; подпись — ядра (одна строка снизу)
function pieShot(x) { const { ctx, t, s, d } = x, tt = EV(x, 1, W_(x, 'third', d * .6)), k = ease(clamp((t - tt) / .5));
  T_.bigNumber(ctx, t, { maxW: W * .7, dur: 1.2, to: 'CUSTOMER B (UNNAMED) ≈ 1/3 OF REVENUE', at: tt - .12, countDur: .12, showAt: 99, size: 120, cy: H * .85 });
  PB.pie(ctx, W * .5, H * .4, 250, k / 3);
  const P = [W * .5 + Math.cos(-Math.PI / 2 + Math.PI / 3) * 150, H * .4 + Math.sin(-Math.PI / 2 + Math.PI / 3) * 150];   // силуэт с «?» в закрашенной трети
  ctx.save(); ctx.font = "900 46px Bahnschrift, 'Arial Black', sans-serif"; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#f2e6c8'; ctx.letterSpacing = '6px'; ctx.fillText('SPACEX AI REVENUE', W * .5, H * .4 - 310); ctx.restore();   // ревью 2 №148: чей круг
  if (k > 0) { ctx.save(); ctx.globalAlpha = clamp(k * 2); ctx.translate(P[0], P[1]); ctx.scale(1.6, 1.6); ctx.translate(-P[0], -P[1]); ctx.fillStyle = '#231a14'; ctx.beginPath(); ctx.arc(P[0], P[1] - 34, 26, 0, 7); ctx.fill(); ctx.beginPath(); ctx.roundRect(P[0] - 34, P[1] - 4, 68, 60, 18); ctx.fill();
    ctx.fillStyle = '#f2e6c8'; ctx.font = "900 38px Bahnschrift, sans-serif"; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('?', P[0], P[1] - 32); ctx.restore(); } }
// щелчок пальцами: короткие штрихи от кисти
function snapLines(c, P, sc, u) { if (u > .5) return; const k = 1 - u / .5; c.save(); c.strokeStyle = `rgba(255,240,200,${k})`; c.lineWidth = 4 * sc; c.lineCap = 'round';
  for (let i = 0; i < 4; i++) { const a = -1.9 + i * .5; c.beginPath(); c.moveTo(P[0] + Math.cos(a) * 22 * sc, P[1] + Math.sin(a) * 22 * sc); c.lineTo(P[0] + Math.cos(a) * (40 + 20 * u) * sc, P[1] + Math.sin(a) * (40 + 20 * u) * sc); c.stroke(); } c.restore(); }
// времена слов re в плане (все вхождения) — по words.json
function wordsOf(x, w) { const out = []; let t0 = x.s.start; for (let i = 0; i < 6; i++) { const q = W0({ s: { start: t0, end: x.s.end } }, w); if (q == null) break; out.push(t0 - x.s.start + q); t0 = t0 + q + .02; } return out; }
// экран телефона: набор поста / опубликован (сердечки растут: hearts 0..1)
const typeScreen = n => (q, w, h) => { q.fillStyle = '#121822'; q.fillRect(0, 0, w, h); q.fillStyle = '#e8ecf2'; q.font = `800 ${Math.round(w * .12)}px sans-serif`; q.textAlign = 'left'; q.textBaseline = 'alphabetic'; q.fillText('New post', w * .08, h * .12);
  q.fillStyle = 'rgba(200,214,232,.85)'; const L = Math.floor(n); for (let i = 0; i < 5; i++) { const ln = Math.max(0, Math.min(1, (L - i * 8) / 8)); if (ln > 0) q.fillRect(w * .08, h * (.2 + i * .07), w * .8 * ln, h * .03); }
  q.fillStyle = '#3a8ee8'; q.beginPath(); q.roundRect(w * .5, h * .84, w * .42, h * .09, h * .03); q.fill(); q.fillStyle = '#fff'; q.font = `800 ${Math.round(w * .11)}px sans-serif`; q.fillText('Post', w * .58, h * .91); };
const postedScreen = (k = 1, hearts = 0) => (q, w, h) => { q.fillStyle = '#15181e'; q.fillRect(0, 0, w, h); q.fillStyle = '#5a6270'; q.beginPath(); q.arc(w * .14, h * .1, w * .07, 0, 7); q.fill();
  q.fillStyle = '#eef0f4'; q.font = `800 ${Math.round(w * .09)}px sans-serif`; q.textAlign = 'left'; q.textBaseline = 'alphabetic'; q.fillText('Elon Musk', w * .26, h * .11); q.fillStyle = '#8a93a2'; q.font = `600 ${Math.round(w * .06)}px sans-serif`; q.fillText('Jul 9, 2026', w * .26, h * .15);
  q.fillStyle = '#e4e6ea'; q.font = `700 ${Math.round(w * .095)}px sans-serif`; ['I was clearly', 'wrong about', 'Anthropic.'].forEach((l, i) => q.fillText(l, w * .08, h * (.27 + i * .07)));
  q.fillStyle = 'rgba(200,214,232,.4)'; for (let i = 0; i < 3; i++) q.fillRect(w * .08, h * (.5 + i * .05), w * .75, h * .02);
  const n = Math.round(hearts * 6); for (let i = 0; i < n; i++) { const hx = w * (.15 + (i % 3) * .3), hy = h * (.72 + Math.floor(i / 3) * .1); q.fillStyle = '#ff4a6a'; q.font = `900 ${Math.round(w * .16)}px sans-serif`; q.fillText('♥', hx, hy); }
  q.fillStyle = '#ff6a86'; q.font = `800 ${Math.round(w * .09)}px sans-serif`; q.fillText(`♥ ${Math.round(hearts * 98)}K`, w * .08, h * .95); };
export { PROP_PHONE, PROP_PHONE_BACK, splitPanes, card, stampHand, docHL };
export const OVER = {
};
// надписи — на самих вещах (лупа, договор, закладки, стикер, счёт, экраны, крышка ноутбука, штамп на листе)
export const SKIP_PROPS = { '5|One side had a machine and not enough business.': /NOT ENOUGH|MACHINE|CUSTOMER/, "6|Musk goes to meet Anthropic's team himself.": /EVIL/, '6|MUSK: Good enough.': /OK/, '6|LAWYER: And here. And here.': /SIGN/, '6|The machine built for Grok would now run Claude.': /PAID/,
  '6|ACCOUNTANT: And we pay for the electricity?': /ELECTRICITY/, '6|DARIO: Why short?': /TERM/, '6|DARIO: And if you do?': /90/, '6|It was called Cursor.': /CURSOR/, '6|ENGINEER: So we own the door now.': /ACCESS/,
  '6|SpaceX credited new cloud deals.': /CLOUD/, '6|For Musk, it turned his biggest cost into rent.': /COST|RENT/, '6|Both sides got what they needed.': /SORRY/, '6|In August, SpaceX bought Cursor.': /ACQUIRED/,
  '6|By the time Anthropic filed to go public, it said': /FORM|COMPUTE/, '6|On May 3, they signed.': /CLOUD|MAY/, '6|Its computing customers include Anthropic and': /ANTHROPIC|GOOGLE/, '6|About a billion and a quarter dollars a month.': /BILLION/, '6|up to a hundred and twenty billion dollars on': /THROUGH|BILLION/, "6|That's about three billion a month, once all the": /BILLION/,
  "6|The short lease, Reuters reported, was SpaceX's": /REUTERS|SPACEX/, '6|And Fortune reported he reserved the right to': /RIGHT|FORTUNE/, '6|And one customer it didn': /CUSTOMER/ };
export const FLASH = {};
