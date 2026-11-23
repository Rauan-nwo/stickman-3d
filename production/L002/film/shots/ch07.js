// film/shots/ch07.js — постановка гл. 7 «Who Really Wins» (исполнитель B). Ключ плана — 'глава|начало текста' (film/keys.js).
// Рисовальщик плана: x => {...}, x = { ctx, s, t, d, T, cam, camAt, solo, API }. Время — только слова (W_/W0), s.snap, s.ev (EV), s.whip.
// Локации: L01 биржа (nasdaq — ведущий), L04 Starbase (ведущий), L09 офис Anthropic и L07 OpenAI-2020 (исполнитель A), L19 DealBook, L20 студия ТВ,
//   L21 кабинет Альтмана, L24 золотая лихорадка (исполнитель B). 3D-планы — scenes3d.js.
// Правило 3: Маск на сцене DealBook только пересказывает свои слова (в кадре — жесты, без новых действий); интервьюер — без имени и узнаваемости.
// Ревью раунда 1 (REVIEW_1_ch6-7.md, FIX_1_ch6-7.md): предмет — в кисти, действие — рукой, ходьба шагами, сидят в креслах (свои голени до пола),
//   вип-пан — между одиночными планами, сплиты/доски/цифры/документы с событиями — свои поверх шаблонов ядра.
import { clamp, lerp, E, templates as T_ } from 'engine';
import { W, H, camView, toS, lerpView, cover, glowSpot, soft, castShadow } from '../staging/common.js';
import { person } from '../chars_L2.js';
import * as NQ from '../staging/nasdaq.js';
import * as SB from '../staging/starbase.js';
import * as AN from '../staging/ant.js';
import * as O20 from '../staging/openai20.js';
import * as DB from '../staging/dealbook.js';
import * as CN from '../staging/cnbc.js';
import * as AL from '../staging/altman.js';
import * as GR from '../staging/goldrush.js';
import * as PR from '../props.js';
import * as PB from '../props_B.js';
import * as PA from '../props_A.js';
import * as CB from '../chars_B.js';
import * as CA from '../chars_A.js';
import * as A from '../act.js';
import { musk, dario, daniela, altman } from '../chars_L2.js';
import { speaking, WORDS } from '../words.js';
import { inOutExpo, gauss, env, W_, W0, EV, shake, whipU, WHIP_DUR } from './common.js';
import { PROP_PHONE, splitPanes, card, stampHand, docHL } from './ch06.js';

const C = { M: musk(), D: dario(), N: daniela(), AB: CB.amazonBanker(), GB: CB.googleBanker(), LW: CA.lawyer(), IV: CB.interviewer(), AL: altman(), AS: CA.assistant(),
  MI1: CB.miner(), MI2: CB.miner2(), SH: CB.shovelMan() };
const ease = E.inOutCubic;
// мягкий толчок камеры (qa.py glitch F27604, #333): ядро даёт толчок 9·sin(55u) — на 30 к/с это дрожь через кадр (кадр-сирота);
// здесь — один плавный толчок той же длительности (0.25 с) на тех же временах: событие плана (s.ev) и посадка вип-пана (whip.t + 0.35)
const softSh = (x, extra = []) => { const s = x.s, ts = [...(s.ev || []).map(e => e.t), ...extra];
  if (s.whip && s.whip.t + .35 < s.dur - .15) ts.push(s.whip.t + .35);
  return ts.reduce((a, t0) => { const u = x.t - t0; return a + (u > 0 && u < .25 ? 10 * Math.sin(Math.PI * u / .25) * (1 - u / .25) : 0); }, 0); };
// рот на каждом слове (ревью 2, #315): липфлап ядра на коротких словах попадал на закрытые формы (smile/flat) — здесь на слове рот открыт
//   (чередуется open/O по словам), к концу слова прикрывается; вне слов — undefined (рот героя по умолчанию)
const BYSP = {}; for (const w of WORDS) (BYSP[w.sp] ||= []).push(w);
function sylMouth(sp, T, close = 'smileS') { const a = BYSP[sp] || []; for (let i = 0; i < a.length; i++) { const w = a[i]; if (T < w.s - .02) return undefined; if (T <= w.e + .02) { const u = (T - w.s) / Math.max(.05, w.e - w.s); return u < .72 ? (i % 2 ? 'O' : 'open') : close; } } return undefined; }
function whip2(ctx, wu, drawA, drawB) { const u = clamp(wu); if (u < 1) { ctx.save(); ctx.translate(-W * u, 0); drawA(); ctx.restore(); } if (u > 0) { ctx.save(); ctx.translate(W * (1 - u), 0); drawB(); ctx.restore(); } }
// ---------- L01 биржа: герои на верхнем ярусе (ступни y 812, fs .42); трибуна 750–985, колокол — справа ----------
const FQ = NQ.CFG.fs, YQ = 812, NQL = NQ.CFG.light, NQW = NQ.CFG.warm;
const onStage = (C0, x, o) => ({ C: C0, at: [x, YQ], fs: FQ, light: NQL, warm: NQW, shadow: true, view: 'threeQuarter', ...o });
const AX = 420, GX = 700, CHAIR = [1080, YQ];          // банкиры слева от трибуны; стул RESERVED справа от трибуны (остаётся на месте в #299–#300)
function chairAt(ctx, v, P, s = FQ) { const Q = toS(v, P), k = s * v.k; ctx.save(); ctx.translate(Q[0], Q[1]); ctx.strokeStyle = '#141014'; ctx.lineWidth = 9 * k; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-70 * k, 0); ctx.lineTo(-60 * k, -300 * k); ctx.moveTo(70 * k, 0); ctx.lineTo(60 * k, -300 * k); ctx.moveTo(-60 * k, -300 * k); ctx.lineTo(-58 * k, -560 * k); ctx.moveTo(60 * k, -300 * k); ctx.lineTo(58 * k, -560 * k); ctx.stroke();
  ctx.fillStyle = '#8a1e2a'; ctx.fillRect(-80 * k, -320 * k, 160 * k, 30 * k); ctx.fillRect(-64 * k, -560 * k, 128 * k, 120 * k); ctx.lineWidth = 5 * k; ctx.strokeRect(-80 * k, -320 * k, 160 * k, 30 * k); ctx.strokeRect(-64 * k, -560 * k, 128 * k, 120 * k);
  ctx.fillStyle = '#f0e6cc'; ctx.font = `800 ${Math.round(30 * k)}px Bahnschrift, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('RESERVED', 0, -500 * k, 120 * k); ctx.restore(); }
// табло-видеостена (вставка): край стены и свет сцены вокруг (контекст); график тикера ANT; drop 0..1 — сползает с пика (красным — только сползающий участок);
//   flip 0..1 — цифры перещёлкиваются монотонно вниз
function boardInsert(ctx, t, T, o = {}) { const { drop = 0, flip = 0 } = o;
  NQ.stage(ctx, { cx: 960, cy: 330, k: 3.2 }, t, T, { blur: 6, confetti: false, confettiBack: false }); ctx.fillStyle = 'rgba(4,6,14,.35)'; ctx.fillRect(0, 0, W, H);
  const x0 = 210, y0 = 150, w = W - 420, h = H - 300;
  ctx.fillStyle = '#0a0e18'; ctx.fillRect(x0 - 30, y0 - 30, w + 60, h + 60); ctx.strokeStyle = '#2a3040'; ctx.lineWidth = 14; ctx.strokeRect(x0 - 30, y0 - 30, w + 60, h + 60);
  ctx.fillStyle = '#0e1a2c'; ctx.fillRect(x0, y0, w, h); ctx.fillStyle = 'rgba(255,255,255,.04)'; for (let i = 0; i < h; i += 6) ctx.fillRect(x0, y0 + i, w, 2);
  const price = flip > 0 ? (103.5 - 1.15 * Math.floor(flip * 6)).toFixed(2) : drop > 0 ? (111.5 - 8 * clamp(drop)).toFixed(2) : '111.50', up = drop <= 0 && flip <= 0;
  ctx.fillStyle = '#f2f2f2'; ctx.font = `900 120px ${PR.LABEL}`; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'; ctx.fillText('ANT', x0 + 70, y0 + 170);
  ctx.fillStyle = up ? '#5df08a' : '#ff5a4a'; ctx.font = `900 150px ${PR.LABEL}`; ctx.fillText('$' + price + (up ? ' ▲' : ' ▼'), x0 + 340, y0 + 175);
  const dd = Math.max(drop, flip > 0 ? 1 + flip * .4 : 0), pts = []; for (let i = 0; i <= 40; i++) { const u = i / 40, base = .9 - .62 * Math.min(1, u / .7) + .04 * Math.sin(u * 23), dv = u > .7 ? (u - .7) / .3 * .35 * dd : 0; pts.push([x0 + 60 + u * (w - 120), y0 + 240 + (h - 300) * (base + dv)]); }
  ctx.lineWidth = 12; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  ctx.beginPath(); pts.slice(0, 29).forEach(([a, b], i) => (i ? ctx.lineTo(a, b) : ctx.moveTo(a, b))); ctx.strokeStyle = '#5df08a'; ctx.stroke();
  ctx.beginPath(); pts.slice(28).forEach(([a, b], i) => (i ? ctx.lineTo(a, b) : ctx.moveTo(a, b))); ctx.strokeStyle = dd > .02 ? '#ff5a4a' : '#5df08a'; ctx.stroke();
  glowSpot(ctx, W * .5, H + 60, 700, '120,150,255', .25); }
// ---------- L09 офис Anthropic ----------
const AD = AN.CFG.dario, AND = AN.CFG.daniela;
const lease = (sig = 1) => A.held(x => { x.save(); x.translate(10, -76); PB.paper(x, 0, 0, 120, .03, { title: 'LEASE', sub: 'COLOSSUS 1', lines: 4, tsize: 70, sig, sigLine: true }); x.restore(); }, { abs: 0, id: 'lease' });
// ---------- L19 DealBook: сидят в креслах — таз на подушке, свои короткие голени до пола (ревью #105, #107, #112, #119) ----------
const fD = DB.CFG.fsSeat, [mX, mY] = DB.CFG.seatR, [iX, iY] = DB.CFG.seatL, FLOOR_DB = 828;
// ноги сидящего: бедро от таза вперёд-вниз к краю подушки, голень вниз до пола (палки тушью, как у стоящих), ботинок; рисуются ДО героя
const legs = (facing, floorY) => (c, out) => { const s = out.s, P = out.seatS, fl = toS({ cx: 0, cy: 0, k: 1 }, [0, 0]) && floorY(out), ink = '#141014';
  c.save(); c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = ink; c.lineWidth = 11 * s;
  for (const dz of [-1, 1]) { const hip = [P[0] - facing * 10 * s + dz * 14 * s, P[1] - 8 * s], knee = [P[0] + facing * (88 + dz * 6) * s, P[1] + 6 * s], foot = [knee[0] + facing * 6 * s, fl];
    c.beginPath(); c.moveTo(...hip); c.lineTo(...knee); c.lineTo(...foot); c.stroke(); c.fillStyle = ink; c.beginPath(); c.ellipse(foot[0] + facing * 14 * s, foot[1] - 4 * s, 26 * s, 11 * s, 0, 0, 7); c.fill(); }
  c.restore(); };
const seatIV = (v, o) => ({ C: C.IV, at: DB.CFG.seatL, pin: 'seat', stance: 'sitR', fs: fD, view: 'threeQuarter', facing: 1, sp: 'INTERVIEWER', shadow: false, pose: { legs: [] }, before: legs(1, () => toS(v, [0, FLOOR_DB])[1]), ...o });
const seatM = (v, o) => ({ C: C.M, at: DB.CFG.seatR, pin: 'seat', stance: 'sitL', fs: fD, view: 'threeQuarter', facing: -1, sp: 'MUSK', shadow: false, pose: { legs: [] }, before: legs(-1, () => toS(v, [0, FLOOR_DB])[1]), ...o });
// зал: силуэты голов в первых рядах (laugh — смеются: плечи и головы подрагивают)
const audience = (c, v, t, laugh = 0) => { for (let i = 0; i < 9; i++) { const x = 160 + i * 200 + (i % 2) * 40, y = 950 + (i % 3) * 18 - laugh * 22 * Math.abs(Math.sin(t * 11 + i * 1.7)), P = toS(v, [x, y]), r = 46 * v.k;
  c.fillStyle = '#120c1c'; c.beginPath(); c.arc(P[0], P[1], r, 0, 7); c.fill(); c.fillRect(P[0] - r * 1.4, P[1] + r * .6, r * 2.8, r * 2); } };
// лупа лежит на столике (вид спереди-сверху): линза — прозрачное кольцо, ручка горизонтально, бирка EVIL DETECTOR — по ручке, читается; needle -1..1 (1 = OK)
function lensOnTable(c, P, s, needle, labels = false) { c.save(); c.translate(P[0], P[1]); c.lineJoin = 'round';
  c.save(); c.scale(1, .5); c.beginPath(); c.arc(-130 * s, 0, 120 * s, 0, 7); c.arc(-130 * s, 0, 98 * s, 0, 7, true); c.fillStyle = '#c9a54a'; c.fill('evenodd'); c.lineWidth = 5 * s; c.strokeStyle = '#141014'; c.stroke();
  c.beginPath(); c.arc(-130 * s, 0, 98 * s, 0, 7); c.fillStyle = 'rgba(190,220,240,.14)'; c.fill(); c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 7 * s; c.beginPath(); c.arc(-130 * s, 0, 76 * s, 3.4, 4.3); c.stroke(); c.restore();
  c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(-10 * s, 10 * s, 270 * s, 14 * s);
  c.beginPath(); c.roundRect(-10 * s, -16 * s, 270 * s, 32 * s, 10 * s); c.fillStyle = '#3a2418'; c.fill(); c.lineWidth = 4 * s; c.strokeStyle = '#141014'; c.stroke();
  c.beginPath(); c.roundRect(20 * s, -14 * s, 150 * s, 28 * s, 5 * s); c.fillStyle = '#1c1a20'; c.fill(); c.fillStyle = '#f0d070'; c.font = `900 ${Math.round(20 * s)}px Bahnschrift, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('EVIL DETECTOR', 95 * s, 1 * s, 142 * s);
  c.save(); c.translate(215 * s, 0); c.beginPath(); c.roundRect(-34 * s, -30 * s, 68 * s, 44 * s, 6 * s); c.fillStyle = '#e8dcc0'; c.fill(); c.stroke(); c.strokeStyle = '#c0322a'; c.lineWidth = 5 * s; c.beginPath(); c.arc(0, 10 * s, 30 * s, Math.PI * 1.15, Math.PI * 1.45); c.stroke(); c.strokeStyle = '#2a8a3a'; c.beginPath(); c.arc(0, 10 * s, 30 * s, Math.PI * 1.55, Math.PI * 1.85); c.stroke();
  if (labels) { c.font = `900 ${Math.round(17 * s)}px Bahnschrift, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#ff5a4a'; c.fillText('EVIL', -26 * s, -44 * s); c.fillStyle = '#5df08a'; c.fillText('OK', 26 * s, -44 * s); }
  const na = -Math.PI / 2 + needle * .85; c.strokeStyle = '#141014'; c.lineWidth = 3.5 * s; c.beginPath(); c.moveTo(0, 10 * s); c.lineTo(Math.cos(na) * 30 * s, 10 * s + Math.sin(na) * 30 * s); c.stroke(); c.restore();
  c.restore(); }
const MUSK_SEAT = { cx: 1260, cy: 545, k: 2.3 };   // ревью 3 #310, #313: средний Маска ниже — сиденье и подлокотник в кадре, посадка читается
const LENS_DB = [990, 694];                                       // лупа на столике DealBook (видна и на общих #309, #314)
// ---------- L20 студия ----------
const stoolN = o => ({ C: C.N, at: CN.CFG.seatL, pin: 'seat', stance: 'sitR', fs: CN.CFG.fsSeat, view: 'threeQuarter', facing: 1, sp: 'DANIELA', shadow: false, ...o });
const stoolD = o => ({ C: C.D, at: CN.CFG.seatR, pin: 'seat', stance: 'sitL', fs: CN.CFG.fsSeat, view: 'threeQuarter', facing: -1, sp: 'DARIO', shadow: false, ...o });
// ---------- L21 Альтман ----------
const AA = AL.CFG.altman, fA = AL.fsAt(AA[1]), AS = [1060, 862], fAS = AL.fsAt(AS[1]);   // ассистентка — у торца стола (на среднем Альтмана она вне кадра)
const altO = o => ({ C: C.AL, at: AA, sp: 'ALTMAN', view: 'threeQuarter', facing: -1, ...o });
const tickerSmall = (q, w, h) => PR.tickerScreen({ k: 1 })(q, w, h);
const calScreen = k => (q, w, h) => { q.fillStyle = '#f4f4f6'; q.fillRect(0, 0, w, h); q.fillStyle = '#c8312b'; q.fillRect(0, 0, w, h * .14); q.fillStyle = '#fff'; q.font = `800 ${Math.round(w * .1)}px sans-serif`; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText('CALENDAR', w / 2, h * .07);
  q.fillStyle = '#b8bcc4'; for (let r = 0; r < 5; r++) for (let c2 = 0; c2 < 4; c2++) q.fillRect(w * (.08 + c2 * .22), h * (.2 + r * .1), w * .16, h * .07);
  if (k > 0) { q.globalAlpha = Math.min(1, k * 2); q.fillStyle = '#ffffff'; q.strokeStyle = '#1a6ad0'; q.lineWidth = w * .02; q.beginPath(); q.roundRect(w * .08, h * .7, w * .84, h * .24, w * .04); q.fill(); q.stroke();
    q.fillStyle = '#1a2a4a'; q.font = `900 ${Math.round(w * .15)}px sans-serif`; q.fillText('SOMEDAY', w / 2, h * .78, w * .8); q.fillStyle = '#6a7282'; q.font = `700 ${Math.round(w * .075)}px sans-serif`; q.fillText('OpenAI — go public?', w / 2, h * .88, w * .8); q.globalAlpha = 1; } };
// ---------- L24 ----------
const fG = y => GR.fsAt(y);
const M1 = [1655, 726], M2 = [1470, 714];                      // ревью 2 #335: старатели на травяной кромке у самой воды (за ними палатки), копают берег
// копает: штык входит в грунт перед ступнями (G), верхняя кисть у груди, нижняя — на черенке; ph 0..1 — фаза (0 — штык в земле, .5 — поднял ком)
function dig(m, f, facing, ph) { const lift = Math.max(0, Math.sin(ph * Math.PI * 2)), G = [m[0] + facing * 125 * f, m[1] + 4 * f - 120 * f * lift];
  const hT = [m[0] + facing * 30 * f, m[1] - (470 + 30 * lift) * f], hM = [lerp(hT[0], G[0], .3), lerp(hT[1], G[1], .3)];
  return { hT, hM, lift, G }; }
// лопата по рукам: черенок от верхней кисти к штыку в точке G (экран); нижняя кисть — на черенке (ближайшая точка); штык в земле — ком песка у кромки
function digShovel(c, out, s, Gs, lift) { const a = out.hr, dx = Gs[0] - a[0], dy = Gs[1] - a[1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, bl = 105 * s;
  const b0 = [Gs[0] - ux * bl, Gs[1] - uy * bl], pr = clamp(((out.hl[0] - a[0]) * ux + (out.hl[1] - a[1]) * uy) / L, .15, .8), bH = [a[0] + dx * pr, a[1] + dy * pr];
  c.save(); c.lineCap = 'round'; c.strokeStyle = '#141014'; c.lineWidth = 22 * s; c.beginPath(); c.moveTo(a[0] - ux * 30 * s, a[1] - uy * 30 * s); c.lineTo(b0[0], b0[1]); c.stroke(); c.strokeStyle = '#a0784a'; c.lineWidth = 15 * s; c.stroke();
  c.translate(b0[0], b0[1]); c.rotate(Math.atan2(uy, ux) - Math.PI / 2); c.beginPath(); c.moveTo(-50 * s, 0); c.lineTo(50 * s, 0); c.lineTo(44 * s, 80 * s); c.quadraticCurveTo(0, 120 * s, -44 * s, 80 * s); c.closePath(); c.fillStyle = '#9aa0a8'; c.fill(); c.lineWidth = 4 * s; c.strokeStyle = '#141014'; c.stroke();
  if (lift > .25) { c.fillStyle = '#8a6a3a'; c.beginPath(); c.ellipse(0, 50 * s, 40 * s, 26 * s, 0, 0, 7); c.fill(); c.lineWidth = 3 * s; c.stroke(); } c.restore();
  if (lift < .25) { c.fillStyle = '#7a5a30'; c.strokeStyle = '#141014'; c.lineWidth = 3 * s; c.beginPath(); c.ellipse(Gs[0], Gs[1] + 4 * s, 58 * s, 16 * s, 0, Math.PI, 0); c.closePath(); c.fill(); c.stroke(); }   // штык в земле
  c.fillStyle = '#141014'; for (const P of [a, bH]) { c.beginPath(); c.arc(P[0], P[1], 12 * s, 0, 7); c.fill(); } }
const shovelAlong = (c, P, Q, s) => { const a = Math.atan2(Q[1] - P[1], Q[0] - P[0]) - Math.PI / 2; PB.shovel(c, P[0], P[1], s, a); };

// доска расследования гл. 7 (#296 → #301 → #302): одни и те же вещи на своих местах (ревью 2 #163)
const BOARD296 = [{ id: 'p1', kind: 'photo', x: 420, y: 330, w: 300, h: 340, rot: -.02, title: 'DARIO · DANIELA', who: 'amodeis' }, { id: 'p2', kind: 'photo', x: 820, y: 330, w: 300, h: 340, rot: .02, who: 'office' },
  { id: 'p3', kind: 'photo', x: 1220, y: 330, w: 300, h: 340, rot: -.01, who: 'office2' }, { id: 'am', kind: 'label', x: 820, y: 620, w: 300, h: 92, title: 'AMAZON', size: 46, pin: [0, 80] }, { id: 'go', kind: 'label', x: 1220, y: 620, w: 300, h: 92, title: 'GOOGLE', size: 46, pin: [0, 80] },
  { id: 'pc', kind: 'label', x: 1020, y: 800, w: 330, h: 150, title: '~30%', size: 104, color: '#e9d27a' }];
const STR296 = [{ from: 'am', to: 'pc', t0: -1, t1: -.5 }, { from: 'go', to: 'pc', t0: -1, t1: -.5 }];
export const SHOTS = {
  '7|So, back to Thursday.': x => { const { ctx, t, T, cam, solo, s } = x, v = camView(NQ.views.wide, cam, .3, .5);   // ОБЩИЙ сцена биржи: конфетти ещё падают (реже), Дарио и Даниэла у трибуны смотрят на табло (подпись NOV 19 — ядро)
    ctx.save(); shake(ctx, cam);
    NQ.stage(ctx, v, t, T, { solo, dario: { keys: [[0, 'neutral']], look: [-.3, -.6] }, daniela: { keys: [[0, 'smile']], look: [.3, -.6] }, confetti: { dens: .45, size: 1 } });
    ctx.restore(); },
  '7|Who actually won?': x => { const { ctx, t, T, cam, solo, s } = x, tw = W_(x, 'won', s.snap ?? EV(x, 0, .4));   // ВСТАВКА видеостена биржи (край стены, свет сцены): тикер ANT; на «won» сползает с пика — красным только сползающий участок
    if (solo) return; const z = 1 + (cam.z - 1) * .6; ctx.save(); shake(ctx, cam); ctx.translate(W / 2, H / 2); ctx.scale(z, z); ctx.translate(-W / 2, -H / 2);
    boardInsert(ctx, t, T, { drop: ease(clamp((t - tw) / .6)) }); ctx.restore(); },
  // ---------- доска: фото Дарио и Даниэлы падает и прикалывается на «Amodeis»; обвод в кадре ----------
  '7|The Amodeis, for one.': x => { const { ctx, t, s, d } = x, ta = EV(x, 0, .1);
    PB.boardShot(ctx, t, d, { items: [{ id: 'p2', kind: 'photo', x: 900, y: 360, w: 300, h: 340, rot: -.02, who: 'office' }, { id: 'p3', kind: 'photo', x: 1300, y: 360, w: 300, h: 340, rot: .02, who: 'office2' },
      { id: 'p1', kind: 'photo', x: 500, y: 380, w: 300, h: 340, rot: -.03, title: 'DARIO · DANIELA', who: 'amodeis', t0: ta }], circle: { id: 'p1', t0: ta + .35, dur: .5, pad: 24 }, focus: [760, 420] }); },
  // ---------- цифра под фото Амодеи: фото на доске сверху, на «twenty-six» под ним встаёт ~$26B EACH (без огромного «$0») ----------
  "7|At the opening trade, each sibling's stake was": x => { const { ctx, t, s, d } = x, tl = EV(x, 0, d * .6);
    T_.bigNumber(ctx, t, { maxW: W * .7, dur: 1.2, to: '~$26B EACH AT THE OPEN', at: tl - .12, countDur: .12, showAt: 99, size: 150, cy: H * .74, strike: false });
    const P = [W / 2, H * .32], w = 420, h = 300; ctx.save(); ctx.translate(P[0], P[1]); ctx.rotate(-.02); ctx.fillStyle = 'rgba(4,6,16,.55)'; ctx.fillRect(-w / 2 + 14, -h / 2 + 18, w, h);
    ctx.fillStyle = '#f2ead8'; ctx.fillRect(-w / 2, -h / 2, w, h); ctx.lineWidth = 4; ctx.strokeStyle = '#141014'; ctx.strokeRect(-w / 2, -h / 2, w, h);
    ctx.save(); ctx.translate(-w / 2 + 20, -h / 2 + 20); ctx.drawImage(photo293(w - 40, h - 80), 0, 0, w - 40, h - 80); ctx.restore();   // ревью 3 #293: снимок — один раз в буфер, лица не оживают
    ctx.fillStyle = '#2a1e18'; ctx.font = "bold 30px 'Segoe Print', cursive"; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('DARIO · DANIELA', 0, h / 2 - 32); ctx.restore();
    PR.pushPin(ctx, P[0], P[1] - h / 2 + 12, 10); },
  // ---------- L01: Даниэла одна (табло-строка на стене за ней), щурится -> вип-пан на Дарио одного: поправляет очки за дужку ----------
  '7|DANIELA: Is that real?': x => { const { ctx, t, T, cam, solo, s, d } = x, tw = s.whip?.t ?? d * .47, tr = W_(x, 'real', EV(x, 0, .28)), tm = W_(x, 'moves', d * .65), wu = whipU(t, tw);
    const NX = 700, DX = 470, gl = env(t, tm - .2, tm + .45, .27, .27);   // ревью 2 #294: к дужке и обратно по дуге за 8 кадров
    const va = camView({ cx: NX + 60, cy: 560, k: 4.0 }, { ...cam, dx: 0 }, .15, .3), vb = camView({ cx: DX - 60, cy: 560, k: 4.0 }, { ...cam, dx: 0 }, .15, .3), v = lerpView(va, vb, clamp(wu));
    ctx.save(); shake(ctx, cam);
    NQ.stage(ctx, v, t, T, { solo, blur: 3, confetti: { dens: .3 }, confettiBack: false, daniela: { at: [NX, YQ], keys: [[0, 'neutral'], [tr, 'annoyed']], look: [.8, -.35], eyes: t > tr ? 'lid' : undefined },
      dario: { at: [DX, YQ], view: 'threeQuarter', facing: 1, keys: [[0, 'neutral'], [tm, 'calm']], look: [.6, -.3], R: { k: gl, to: [DX + 98 * FQ, YQ - 700 * FQ] } } });
    if (!solo) wallTicker(ctx, v, [NX + 190, 515], .4);   // ревью 2 #294: табло на стене справа от головы (не поверх неё), цена — как в конце #291
    ctx.restore(); },
  "7|DANIELA: It's moving.": x => { const { ctx, t, T, cam, solo, s, d } = x, tw = s.whip?.t ?? d * .5, tm = W_(x, 'moving', EV(x, 0, .18)), tl = W_(x, 'look', d * .73), wu = whipU(t, tw);   // ВСТАВКА табло: на «moving» цифры перещёлкиваются вниз -> вип-пан: Дарио на «look» закрывает Даниэле глаза ладонью (рука от его плеча)
    const NX = 690, DX = 560, cov = ease(clamp((t - tl + .25) / .3)), vb = camView({ cx: 640, cy: 560, k: 2.6 }, { ...cam, dx: 0 }, .15, .3);
    const eyes = [NX - 4 * FQ, YQ - 712 * FQ + 4 * FQ], wrist = [eyes[0] - 105 * FQ, eyes[1] + 18 * FQ];   // ревью 2 #295: кисть у её левого виска, ладонь накрывает оба глаза
    ctx.save(); shake(ctx, cam);
    whip2(ctx, wu, () => { if (!solo) boardInsert(ctx, t, T, { drop: 1, flip: clamp((t - tm) / .6) }); },
      () => { const r = NQ.stage(ctx, vb, t, T, { solo, blur: 3, confetti: { dens: .3 }, confettiBack: false, daniela: { at: [NX, YQ], keys: [[0, 'worried']], look: [.1, -.8], eyes: cov > .6 ? 'closed' : undefined },
          dario: { at: [DX, YQ], view: 'threeQuarter', facing: 1, keys: [[0, 'calm']], look: [.7, -.2], R: { k: cov, to: wrist } } });
        if (cov > .35 && r.D) bigPalm(ctx, r.D.hr, toS(vb, eyes), FQ * vb.k, clamp((cov - .35) / .65)); });
    ctx.restore(); },
  '7|Amazon and Google own almost thirty percent': x => { const { ctx, t, s, d } = x, ta = W_(x, 'Amazon', .05), tg = W_(x, 'Google', .6), tt = EV(x, 1, W_(x, 'thirty', d * .5));   // доска: на «Amazon» и «Google» прикалываются таблички (без логотипов), на «thirty» — крупный ценник ~30%
    PB.boardShot(ctx, t, d, { items: [{ id: 'p1', kind: 'photo', x: 420, y: 330, w: 300, h: 340, rot: -.02, title: 'DARIO · DANIELA', who: 'amodeis' }, { id: 'p2', kind: 'photo', x: 820, y: 330, w: 300, h: 340, rot: .02, who: 'office' },
      { id: 'p3', kind: 'photo', x: 1220, y: 330, w: 300, h: 340, rot: -.01, who: 'office2' },
      { id: 'am', kind: 'label', x: 820, y: 620, w: 300, h: 92, title: 'AMAZON', size: 46, pin: [0, 80], t0: ta }, { id: 'go', kind: 'label', x: 1220, y: 620, w: 300, h: 92, title: 'GOOGLE', size: 46, pin: [0, 80], t0: tg },
      { id: 'pc', kind: 'label', x: 1020, y: 800, w: 330, h: 150, title: '~30%', size: 104, color: '#e9d27a', t0: tt }],
      strings: [{ from: 'am', to: 'pc', t0: tt + .1, t1: tt + .45 }, { from: 'go', to: 'pc', t0: tt + .2, t1: tt + .55 }], stringsUnder: true, circle: { id: 'pc', t0: tt + .35, dur: .5, pad: 18 }, focus: [960, 560] }); },   // ревью 2 #296: нитки уходят под таблички (не по буквам)
  '7|But their shares come with no votes.': x => { const { ctx, t, s, d } = x, tv = EV(x, 0, W_(x, 'votes', d * .6));   // сертификат акций; на «votes» рука бьёт штампом NO VOTE — оттиск целиком на листе
    const D = PB.tdoc(ctx, t, d, { head: 'certificate', org: 'ANTHROPIC, PBC', title: 'SHARE CERTIFICATE', lines: ['[[xxxxxxxxxxxxxxxxxxxxxxxx]]', '[[xxxxxxxxxxxxxxxxxxxx]]', '', 'CLASS: NON-VOTING'], stampAt: tv });
    stampHand(ctx, t, D, tv, [410, 640], 'NO VOTE', ''); },
  // ---------- вставка через плечо Даниэлы: её кулак с латунным ключом и биркой CONTROL; на «control» кулак сжимается ----------
  '7|The founders keep control.': x => { const { ctx, t, T, cam, s } = x, tc = W_(x, 'control', s.snap ?? EV(x, 0, .78));
    const sq = lerp(-1, 1.6, E.outBack(clamp((t - tc + .05) / .22))) - .6 * clamp((t - tc - .4) / .4);   // ревью 3 #298: до «control» пальцы разжаты (-1), на слове — сжатие
    ctx.save(); shake(ctx, cam); AN.office(ctx, { cx: 760, cy: 560, k: 3 }, t, T, { blur: 6 });
    // ревью 2 #298: крупно кулак Даниэлы (рукав её жакета) — головка ключа внутри кулака, стержень торчит над большим пальцем, бирка CONTROL на кольце;
    //   на «control» кулак сжимается (пальцы плотнее, дрожь), ключ вздрагивает
    const tr = t > tc ? Math.sin((t - tc) * 47) * 6 * Math.exp(-(t - tc) * 2.5) : 0;
    fistKey(ctx, [W * .5 + tr, H * .56 + 6 * sq], 1, sq, Math.sin(t * 3) * .08 + .35 * Math.exp(-Math.max(0, t - tc) * 4) * Math.sin(Math.max(0, t - tc) * 14));
    ctx.restore(); },
  '7|AMAZON BANKER: We paid billions.': x => { const { ctx, t, T, cam, solo, s, d } = x, tw = s.whip?.t ?? d * .55, tb = W_(x, 'billions', EV(x, 1, .34)), ts = W_(x, 'seat', d * .8), wu = whipU(t, tw);   // СРЕДНИЙ AMAZON BANKER трясёт чековой книжкой на «billions» -> вип-пан на GOOGLE BANKER (одна): на «seat» показывает согнутой рукой на стул RESERVED справа от трибуны
    const shk = t > tb ? Math.sin((t - tb) * 30) * 10 * Math.exp(-(t - tb) * 3) : 0, pt = ease(clamp((t - ts + .15) / .3));   // ревью 2 #299: подъём руки плавно 9 кадров, без перелёта
    const va = camView({ cx: AX - 20, cy: 560, k: 3.0 }, { ...cam, dx: 0 }, .15, .3), vb = camView({ cx: 860, cy: 600, k: 2.2 }, { ...cam, dx: 0 }, .15, .3), v = lerpView(va, vb, clamp(wu));
    ctx.save(); shake(ctx, cam);
    NQ.stage(ctx, v, t, T, { solo, blur: 3, confetti: false, confettiBack: false });
    if (!solo) chairAt(ctx, v, CHAIR);
    person(ctx, v, t, T, onStage(C.AB, AX, { facing: 1, sp: 'AMAZON BANKER', keys: [[0, 'annoyed']], look: [.6, -.1], R: { k: 1, to: [AX + 60 + shk, YQ - 470 * FQ - shk] }, heldR: A.held(q => PB.checkbook(q, 0, 0, 1, -.2), { abs: 0, id: 'checkbook' }) }));
    const g = person(ctx, v, t, T, onStage(C.GB, GX, { facing: 1, sp: 'GOOGLE BANKER', keys: [[0, 'neutral'], [ts, 'smirk']], look: t > ts - .1 ? [.9, -.05] : [-.5, 0], R: { k: pt, to: [GX + 262 * FQ, YQ - 455 * FQ] } }));   // рука вытянута к стулу RESERVED (локоть чуть согнут); ревью 3 #299: ниже — на сиденье, не на микрофон
    if (pt > .4 && g) { const Ch = toS(v, [CHAIR[0], CHAIR[1] - 300 * FQ]); A.handShape(ctx, g.hr, 12 * g.s, Math.atan2(Ch[1] - g.hr[1], Ch[0] - g.hr[0]), 'point'); }
    ctx.restore(); },
  '7|LAWYER: In the audience.': x => { const { ctx, t, T, cam, solo, s } = x, v = camView({ cx: 860, cy: 680, k: 1.75 }, cam, .3, .5), ta = W_(x, 'audience', s.snap ?? EV(x, 0, .22));   // ревью 2 #300: ближе — жест юриста читается   // ОБЩИЙ сцена: банкиры, юрист у стула RESERVED; на «audience» показывает через плечо вниз — на ряды зрителей перед сценой (затылки в кадре)
    const pt = ease(clamp((t - ta + .12) / .27)), LX = 1245;   // ревью 2 #300: юрист правее стула (перед колоколом) — рука на зал не проходит над стулом
    ctx.save(); shake(ctx, cam);
    NQ.stage(ctx, v, t, T, { solo, confetti: false });
    if (!solo) chairAt(ctx, v, CHAIR);
    person(ctx, v, t, T, onStage(C.AB, AX, { facing: 1, keys: [[0, 'annoyed'], [ta + .2, 'shock']], look: [.6, 0] }));
    person(ctx, v, t, T, onStage(C.GB, GX, { facing: 1, keys: [[0, 'smirk'], [ta + .2, 'shock']], look: [.6, 0] }));
    const l = person(ctx, v, t, T, onStage(C.LW, LX, { facing: -1, sp: 'LAWYER', keys: [[0, 'stone']], look: [-.5 - .3 * pt, .2 + .7 * pt], lean: -.1 * pt, L: { k: pt, to: [LX - 300 * FQ, YQ - 430 * FQ] } }));   // ревью 3 #300: рука вытянута вперёд-вниз почти прямо — к рядам зала   // ревью 2 #300: рука вытянута вниз-влево за край сцены — на ряды зала (затылки внизу), взгляд и корпус туда же
    if (pt > .4 && l) A.handShape(ctx, l.hl, 17 * l.s, l.aL, 'point');
    if (!solo) rows(ctx, v, t);
    ctx.restore(); },
  '7|And Musk?': x => { const { ctx, t, s, d } = x, tm = EV(x, 0, .16);   // доска (та же, что в #296: нитки и обвод ~30% остаются): на «Musk» падает и прикалывается фото Маска (с лицом)
    PB.boardShot(ctx, t, d, { items: [...BOARD296, { id: 'p4', kind: 'photo', x: 1530, y: 560, w: 300, h: 340, rot: .03, title: 'MUSK', who: 'musk', t0: tm }],
      strings: STR296, stringsUnder: true, circle: { id: 'pc', t0: -1, dur: .5, pad: 18 }, focus: [1180, 560] }); },
  // ---------- доска: фото Маска с начала; на «rent» под ним прикалывается квитанция RENT RECEIPT ----------
  "7|His money from Anthropic doesn't come from its": x => { const { ctx, t, s, d } = x, tr = EV(x, 0, W_(x, 'rent', d * .8));   // ревью 2 #302: та же доска (всё на местах), наезд к фото Маска; на «money» под фото падает и прикалывается квитанция, на «rent» — нитка от фото к квитанции
    const tm = W_(x, 'money', .6);
    PB.boardShot(ctx, t, d, { items: [...BOARD296, { id: 'p4', kind: 'photo', x: 1530, y: 560, w: 300, h: 340, rot: .03, title: 'MUSK', who: 'musk' },
      { id: 'rc', kind: 'note', x: 1500, y: 880, w: 440, h: 190, title: 'RENT RECEIPT', lines: ['TO: SPACEX', 'FOR: COLOSSUS 1'], size: 36, t0: tm + .1, pin: [180, 0] }],
      strings: [...STR296, { from: 'p4', to: 'rc', t0: tr, t1: tr + .4 }], stringsUnder: true, circle: { id: 'pc', t0: -1, dur: .5, pad: 18 }, focus: [1500, 700] }); },
  "7|He's the landlord.": x => { const { ctx, t, T, cam, solo, s } = x, tl = W_(x, 'landlord', s.snap ?? EV(x, 0, .48));   // КРУПНО Маск (голова и грудь) со связкой ключей с биркой COLOSSUS: на «landlord» замах кистью вверх — связка летит дугой и падает обратно в ладонь
    // ревью 2 #303: замах — кисть вниз и резко вверх (рука выпрямляется), связка уходит из кисти в сторону от головы (не по лицу), падает в подставленную ладонь
    const MA = SB.CFG.muskNear, FS = SB.CFG.muskNearFs, v = camView({ cx: MA[0] + 40, cy: 668, k: 2.7 }, cam, .15, .4), HP = [MA[0] + 105, MA[1] - 430 * FS];
    const REL = [HP[0] + 12, HP[1] - 72], CAT = [HP[0] + 12, HP[1] - 38];
    const q = A.toss(t, { t0: tl + .04, from: REL, to: CAT, h: 95, dur: .5, spin: .15, a0: -.15, a1: .15, bounce: 0 });   // почти без вращения: бирка висит вниз, к лицу не поворачивается
    const hk = A.hand(t, [[tl - .3, HP], [tl - .09, [HP[0] - 6, HP[1] + 30]], [tl + .04, REL], [tl + .3, CAT], [tl + .54, CAT], [tl + .7, [HP[0] + 4, HP[1] + 12]], [tl + .9, HP]]);
    ctx.save(); shake(ctx, cam);
    const r = SB.office(ctx, v, t, T, { solo, blur: 3, musk: { at: MA, fs: FS, view: 'threeQuarter', facing: 1, keys: [[0, 'smug']], look: q.state === 'air' ? [.4, -.6] : [.45, .5], R: { k: 1, to: hk.to || HP },
      heldR: q.state === 'air' ? null : A.held(z => PR.keyring(z, 0, 4, .62, Math.sin(t * 3) * .12, { lie: 0, swing: Math.sin(t * 4.2) * .15 - 1.55 * env(t, tl - .2, tl + .8, .16, .25) }), { abs: 0, id: 'keys' }) } });
    if (!solo && q.state === 'air') { const P = toS(v, q.P); PR.keyring(ctx, P[0], P[1], .62 * FS * v.k, q.a, { lie: 0, swing: -1.55 + Math.sin(t * 9) * .2 }); A.track(ctx, 'keys', P, 'air'); } else if (r.M) A.track(ctx, 'keys', r.M.hr, 'held');
    ctx.restore(); },
  "7|DANIELA: Who's he?": x => { const { ctx, t, T, cam, solo, s, d } = x, tw = s.whip?.t ?? d * .48, th = W_(x, 'he', EV(x, 0, .3)), tl = W_(x, 'landlord', d * .55), wu = whipU(t, tw);   // СРЕДНИЙ Даниэла с договором аренды: на «he» тычет пальцем в подпись -> вип-пан на DARIO: на «landlord» вздыхает (плечи вверх-вниз, глаза прикрыты)
    const f = AN.fsAt(AND[1]), fd = AN.fsAt(AD[1]), pt = E.outBack(clamp((t - th + .1) / .3)), sigh = env(t, tl, tl + .7, .25, .35);
    const va = camView({ cx: AND[0] + 20, cy: 600, k: 2.3 }, { ...cam, dx: 0 }, .2, .4), vb = camView({ cx: AD[0] + 20, cy: 600, k: 2.3 }, { ...cam, dx: 0 }, .2, .4), v = lerpView(va, vb, clamp(wu));
    const LP = [AND[0] - 72 * f, AND[1] - 425 * f], SIG = [LP[0] + 84 * f, LP[1] - 4 * f];   // ревью 2 #304: лист перед грудью — левая кисть держит левый край, правая указательным в линию подписи (руки поперёк тела не идут)
    ctx.save(); shake(ctx, cam);
    const r = AN.office(ctx, v, t, T, { solo, blur: 3, cast: [
      { C: C.N, at: AND, sp: 'DANIELA', view: 'threeQuarter', facing: 1, keys: [[0, 'annoyed']], look: [.3, .5], L: { k: 1, to: LP }, heldL: A.held(x => { x.save(); x.translate(62, -58); PB.paper(x, 0, 0, 120, .03, { title: 'LEASE', sub: 'COLOSSUS 1', lines: 4, tsize: 70, sig: 1, sigLine: true }); x.restore(); }, { abs: 0, id: 'lease' }), R: { k: pt, to: SIG } },
      { C: C.D, at: AD, sp: 'DARIO', view: 'threeQuarter', facing: -1, keys: [[0, 'neutral'], [tl, 'worried']], look: [-.6, .2 + .3 * sigh], brows: sigh > .3 ? [10, .6] : undefined, eyes: sigh > .5 ? 'closed' : undefined, mouth: sigh > .3 ? 'O' : undefined, pose: { dy: -14 * Math.sin(Math.PI * clamp((t - tl) / .7)) * (t > tl ? 1 : 0) + 6 * sigh } }] });
    if (pt > .4 && r && r[0]) A.handShape(ctx, r[0].hr, 12 * r[0].s, r[0].aR, 'point');
    ctx.restore(); },
  '7|DANIELA: The one who called us evil?': x => { const { ctx, t, T, cam, solo, s, d } = x, tw = s.whip?.t ?? d * .57, te = W_(x, 'evil', EV(x, 0, .86)), tl = W_(x, 'landlord', d * .82), wu = whipU(t, tw);   // через плечо Даниэлы: распечатка поста в её руке, на «evil» обведено -> вип-пан на DARIO: на «landlord» вкладывает чек RENT в конверт с надписью RENT
    const ins = E.inOutSine(clamp((t - tl + .42) / .36)), f = AN.fsAt(AD[1]);
    // ревью 2 #305: кисть — у кромки предмета (не на надписи): конверт в левой кисти за левый край, чек в правой за правый край; чек вдвигается под клапан 11 кадров, кисть уходит
    const EL = [AD[0] - 62, AD[1] - 420 * f], EC = [EL[0] + 69 * f, EL[1] + 4 * f], CKc = [EC[0], lerp(EC[1] - 120 * f, EC[1] + 4 * f, ins)], CKh = [CKc[0] + 52 * f, CKc[1] - 10 * f];
    ctx.save(); shake(ctx, cam);
    whip2(ctx, wu, () => { if (solo) return; AN.office(ctx, { cx: 700, cy: 560, k: 2.6 }, t, T, { blur: 6 });
        A.overShoulder(ctx, t, T, { C: C.N, side: 'L', hand: [W * .4, H * .84], fs: 2.0, dx: -60, light: [-1, -.4], held: A.held(q => PR.printout(q, 0, -120, 190, -.04, { circle: 1 }), { abs: 0, id: 'printout' }) }); },
      () => { const v = camView({ cx: AD[0] - 40, cy: 600, k: 2.4 }, { ...cam, dx: 0 }, .2, .4), mouthY = toS(v, EC)[1] - 45 * f * v.k;
        AN.office(ctx, v, t, T, { solo, blur: 3, cast: [{ C: C.D, at: AD, sp: 'DARIO', view: 'threeQuarter', facing: -1, keys: [[0, 'calm']], look: [-.3, .7],
          L: { k: 1, to: EL }, heldL: (c, P, sc) => { PA.envelope(c, P[0] + 69 * sc, P[1] + 4 * sc, 150 * sc, 'RENT', -.03); },
          R: ins < .98 ? { k: 1, to: CKh } : A.hand(t, [[tl - .06, [EC[0] + 52 * f, EC[1] - 6 * f]], [tl + .3, null]]),
          heldR: ins < .98 ? (c, P, sc) => { const Q = [P[0] - 52 * sc, P[1] + 10 * sc]; c.save(); c.beginPath(); c.rect(Q[0] - 200 * sc, Q[1] - 300 * sc, 400 * sc, mouthY - (Q[1] - 300 * sc)); c.clip(); PB.rentCheck(c, Q[0], Q[1], 110 * sc); c.restore(); A.track(c, 'check', Q, 'held'); } : null }] });
        if (ins >= .98) A.track(ctx, 'check', toS(v, EC), 'gone'); });
    ctx.restore(); },
  '7|What happens to one of the most valuable AI': x => { const { ctx, t, T, cam, solo, s, d } = x, v = camView({ cx: 1150, cy: 600, k: 1.25 }, cam, .15, .25), tl = W_(x, 'landlord', EV(x, 0, 3.7)), tm = W_(x, 'mind', EV(x, 1, 5));   // ОБЩИЙ офис Anthropic ночью, пусто: на «landlord» по правой стене проходит длинная тень человека (свет из окна); на «mind» гаснет лампа на комоде — сама лампа
    if (solo) return; const u = clamp((t - tl + .6) / 2.2), on = A.lampK(t, tm, { off: true, dur: .4 });
    ctx.save(); shake(ctx, cam); AN.office(ctx, v, t, T, {});
    if (u > 0 && u < 1) { ctx.save(); const WQ = [[1460, 60], [1920, 0], [1920, 740], [1460, 700]].map(q => toS(v, q)); ctx.beginPath(); WQ.forEach((q, i) => (i ? ctx.lineTo(...q) : ctx.moveTo(...q))); ctx.closePath(); ctx.clip();
      const F = toS(v, [lerp(1420, 1900, u), 720]), sc = .95 * v.k, sk = -.3;
      castShadow(ctx, c => person(c, { cx: W / 2, cy: H / 2, k: 1 }, t, T, { C: C.M, at: [960, 900], fs: .62, view: 'side', facing: 1, keys: [[0, 'neutral']], mouth: 'flat', sp: '', light: [-1, -.4] }),
        [sc, 0, sk * 1.8 * sc, sc * 1.75, F[0] - sc * 960 - sk * 1.8 * sc * 900, F[1] - sc * 1.75 * 900], .6 * Math.min(1, 1.8 * Math.sin(Math.PI * u)), 10); ctx.restore(); }   // ревью 3 #341: тень длиннее и косая, мягче — отброшенная, не «человечек на телевизоре»   // ревью 2 #341: тень контрастнее и дольше (≥1 с)
    A.lamp(ctx, v, { P: [775, 505], r: 240, on, pool: [780, 600, 200], room: .14 });
    if (on < 1) { const Pl = toS(v, [775, 500]), rr = 95 * v.k; ctx.save(); ctx.globalCompositeOperation = 'multiply'; const g = ctx.createRadialGradient(Pl[0], Pl[1], 0, Pl[0], Pl[1], rr);   // ревью 3 #341: гаснет сам абажур (на плейте он светится)
      g.addColorStop(0, `rgba(40,34,52,${(1 - on).toFixed(3)})`); g.addColorStop(.6, `rgba(70,60,80,${(.8 * (1 - on)).toFixed(3)})`); g.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = g; ctx.fillRect(Pl[0] - rr, Pl[1] - rr, rr * 2, rr * 2); ctx.restore(); }   // ревью 2 #341: гаснет одна лампа (её свет), комната почти не темнеет
    ctx.restore(); },
  // ---------- L19 DealBook ----------
  '7|The night before the IPO, he explained himself on': x => { const { ctx, t, T, cam, solo, s } = x, v = camView({ cx: 960, cy: 600, k: 1.45 }, cam, .3, .4);   // ОБЩИЙ сцена DealBook: Маск в кресле напротив безымянной интервьюерши, между ними столик (на нём лупа); зал — затылки (подпись — ядро)
    ctx.save(); shake(ctx, cam);
    DB.scene(ctx, v, t, T, { solo, under: c => { if (!solo) lensOnTable(c, toS(v, LENS_DB), .26 * v.k, -.6); }, over: c => { if (!solo) audience(c, v, t, 0); }, cast: [seatIV(v, { keys: [[0, 'smile']], look: [.6, 0] }),
      seatM(v, { keys: [[0, 'smug']], look: [-.6, 0] })] });
    ctx.restore(); },
  '7|Before renting them anything, he said, he went and': x => { const { ctx, t, T, cam, solo, s } = x, v = camView(MUSK_SEAT, cam, .2, .5), tp = W_(x, 'people', s.snap ?? EV(x, 0, 3.6));   // КРУПНО Маск сидит в кресле (спинка за ним): рассказывает жестом; на «people» разводит руками в стороны на уровне пояса, ладони вверх
    const sp = ease(clamp((t - tp + .2) / .3)) * (1 - ease(clamp((t - tp - .9) / .35))), ges = .5 + .5 * Math.sin(t * 3);
    ctx.save(); shake(ctx, cam);
    const r = DB.scene(ctx, v, t, T, { solo, blur: 3, cast: [seatM(v, { id: 'm', keys: [[0, 'smug']], look: [-.5, -.1], L: { k: Math.max(sp, .35 * ges), to: [mX - 150 * fD, mY - 150 * fD] }, R: { k: sp, to: [mX + 140 * fD, mY - 150 * fD] } })] });
    if (sp > .5 && r.m) { A.handShape(ctx, r.m.hl, 13 * r.m.s, Math.PI + .5, 'open'); A.handShape(ctx, r.m.hr, 13 * r.m.s, -.5, 'open'); }   // ревью 2 #310: ладони раскрыты вверх-наружу
    ctx.restore(); },
  '7|No one set off his evil detector.': x => { const { ctx, t, T, cam, solo, s } = x, v = camView({ cx: LENS_DB[0] + 18, cy: LENS_DB[1] + 2, k: 8.2 }, cam, .15, .5), td = W_(x, 'detector', s.snap ?? EV(x, 0, 1.32));   // ревью 2 #311: крупно лупа на краю столика (≥1/3 кадра), шкала EVIL/OK   // ВСТАВКА столик: лупа лежит (та же, что на общих) — бирка EVIL DETECTOR горизонтально; на «detector» стрелка встаёт на OK
    if (solo) return; const nd = E.outBack(clamp((t - td) / .3)), P0 = toS(v, LENS_DB), jit = t < td ? .12 * Math.sin(t * 9) * Math.sin(t * 2.3) : 0;
    ctx.save(); shake(ctx, cam); DB.scene(ctx, v, t, T, { blur: 2 }); lensOnTable(ctx, P0, .26 * v.k, lerp(-.6 + jit, 1, nd), true);
    if (t > td) glowSpot(ctx, P0[0] + 215 * .26 * v.k, P0[1], 70 * v.k, '120,255,140', .3 * Math.exp(-(t - td) * 3)); ctx.restore(); },
  '7|And he expects them to want ten more gigawatts.': x => { const { ctx, t, s, d } = x, tt = EV(x, 0, 1.16), tc = EV(x, 1, W_(x, 'confirmed', d * .8));   // цифра +10 GIGAWATTS?; на «confirmed» рука ставит крупный штамп NOT CONFIRMED BY ANTHROPIC под числом
    T_.bigNumber(ctx, t, { maxW: W * .64, dur: 1.2, to: '+10 GIGAWATTS?', at: Math.max(.03, tt - .12), countDur: .12, showAt: .03, cy: H * .38, strike: false });
    // ревью 2 #312: вид сверху — лист лежит под числом, штамп сверху (подошва = размер оттиска), кулак на рукояти над центром подошвы; рука снизу справа, число не закрывает
    const P = [W / 2, H * .77], pr = A.press(t, { t0: tc, at: P, fs: 1, tip: [0, 0], lift: 0, come: .7, hold: .12, away: .55 });
    ctx.save(); ctx.translate(W / 2, H * .79); ctx.rotate(.015); ctx.fillStyle = 'rgba(0,0,0,.45)'; ctx.fillRect(-380 + 14, -170 + 18, 760, 400);
    ctx.fillStyle = '#efe8d8'; ctx.fillRect(-380, -170, 760, 400); ctx.lineWidth = 4; ctx.strokeStyle = '#141014'; ctx.strokeRect(-380, -170, 760, 400);
    ctx.fillStyle = '#2a2420'; ctx.font = "800 30px 'Courier New', monospace"; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText('CAPACITY REQUEST · +10 GW', -350, -138);
    ctx.fillStyle = 'rgba(40,40,50,.28)'; for (let i = 0; i < 6; i++) ctx.fillRect(-350, -100 + i * 34, i % 3 === 2 ? 380 : 640, 7); ctx.restore();
    if (pr.mark) { PR.stampMark(ctx, P[0], P[1], 540, 'NOT CONFIRMED', clamp((t - tc) / .1), -.06); ctx.save(); ctx.globalAlpha = .9 * clamp((t - tc) / .1); ctx.fillStyle = '#C8231F'; ctx.font = "900 34px Bahnschrift, 'Arial Black', sans-serif"; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.translate(P[0], P[1]); ctx.rotate(-.06); ctx.fillText('BY ANTHROPIC', 0, 79); ctx.restore(); }
    if (pr.k > .01) { const sh = [W + 420, H + 620], to = pr.to || P, L = 228 * 6 * .9, dx = sh[0] - to[0], dy = sh[1] - to[1], dd = Math.hypot(dx, dy), S = [to[0] + dx / dd * L, to[1] + dy / dd * L], k = pr.k;   // без двойного сглаживания (рывок 234 px/кадр)
      const up = pr.phase === 'down' ? 1 - clamp((t - tc + .12) / .12) : pr.phase === 'up' ? clamp((t - tc - .12) / .14) : pr.phase === 'press' ? 0 : 1, sc = 1 + .1 * up;
      A.insertArm(ctx, { C: C.LW, sh: S, hand: [lerp(lerp(to[0], S[0], .75), to[0], k), lerp(lerp(to[1], S[1], .75), to[1], k) - 40 * up], k: 6, cuff: '#e8e2d4', grip: 'fist', a: -2.2,
        held: (c, Hp, kk, info) => { c.save(); c.translate(Hp[0], Hp[1] + 40 * up); c.rotate(-.06); c.scale(sc, sc); c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(-270 + 16, -108 + 22, 540, 216);
          c.fillStyle = '#8a5a30'; c.strokeStyle = '#141014'; c.lineWidth = 6; c.beginPath(); c.roundRect(-270, -108, 540, 216, 18); c.fill(); c.stroke();
          c.fillStyle = 'rgba(255,220,160,.18)'; c.fillRect(-258, -96, 516, 30); c.fillStyle = '#5a3820'; c.beginPath(); c.roundRect(-70, -60, 140, 120, 30); c.fill(); c.stroke();
          c.fillStyle = '#c0322a'; c.font = "900 30px Bahnschrift, sans-serif"; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('NOT CONFIRMED', 0, 84); c.restore(); A.track(c, 'stamp', Hp, 'held');
          // ревью 3 #312: предплечье поверх корпуса штампа (вид сверху: рука лежит на штампе и держит ручку), а не торчит из-под него «ручкой»
          if (info && info.e) { c.save(); c.lineCap = 'round'; c.strokeStyle = '#1b151a'; c.lineWidth = C.LW.spec.limbW * 6; c.beginPath(); c.moveTo(Hp[0], Hp[1]); c.lineTo(lerp(Hp[0], info.e[0], .9), lerp(Hp[1], info.e[1], .9)); c.stroke();
            c.strokeStyle = '#e8e2d4'; c.lineWidth = C.LW.spec.limbW * 6 * 1.25; c.lineCap = 'butt'; c.beginPath(); c.moveTo(lerp(Hp[0], info.e[0], .2), lerp(Hp[1], info.e[1], .2)); c.lineTo(lerp(Hp[0], info.e[0], .28), lerp(Hp[1], info.e[1], .28)); c.stroke(); c.restore(); } } }); } },
  '7|INTERVIEWER: And if they turn evil?': x => { const { ctx, t, T, cam, solo, s, d } = x, tw = s.whip?.t ?? d * .42, te = W_(x, 'evil', EV(x, 1, .5)), tb = W_(x, 'back', d * .78), wu = whipU(t, tw);   // СРЕДНИЙ интервьюер в кресле: на «evil» наклоняется вперёд -> вип-пан на MUSK: на «back» — рука вперёд, кулак сжимается, тянет к себе («забираю»)
    const lean = E.outBack(clamp((t - te + .1) / .3)), g1 = ease(clamp((t - tb + .45) / .25)), g2 = ease(clamp((t - tb - .05) / .35));
    const v = lerpView(camView(DB.views.interv, { ...cam, dx: 0 }, .15, .3), camView(MUSK_SEAT, { ...cam, dx: 0 }, .15, .3), clamp(wu));
    // ревью 2 #313: ближняя к интервьюеру рука (левая на экране), локоть согнут: вперёд к ней -> кулак -> к себе (к груди), поперёк тела не идёт
    const out = [mX - 220 * fD, mY - 235 * fD], back = [mX - 62 * fD, mY - 175 * fD], hand = g2 > 0 ? [lerp(out[0], back[0], g2), lerp(out[1], back[1], g2)] : out;
    ctx.save(); shake(ctx, cam);
    const r = DB.scene(ctx, v, t, T, { solo, blur: 3, cast: [seatIV(v, { keys: [[0, 'question']], look: [.7, 0], lean: .24 * lean, mouth: sylMouth('INTERVIEWER', x.T) }),
      seatM(v, { id: 'm', keys: [[0, 'smug']], look: [-.6, 0], L: { k: g1 * (1 - ease(clamp((t - tb - .55) / .3))), to: hand } })] });
    if (g1 > .5 && r.m && t < tb + .7) A.handShape(ctx, r.m.hl, 12 * r.m.s, r.m.aL, t > tb - .02 ? 'fist' : 'open');
    ctx.restore(); },
  '7|INTERVIEWER: Just like that?': x => { const { ctx, t, T, cam, solo, s, d } = x, tw = s.whip?.t ?? d * .42, ts = W_(x, 'six', d * .6), wu = whipU(t, tw);   // ОБЩИЙ оба в креслах (лупа на столике) -> вип-пан на крупный MUSK: на «six» на экране-заднике в рамке — 3–6 MONTHS (над головами)
    const k = clamp((t - ts) / .3), va = camView({ cx: 960, cy: 520, k: 1.45 }, { ...cam, dx: 0 }, .15, .3), vb = camView({ cx: 1180, cy: 440, k: 1.9 }, { ...cam, dx: 0 }, .15, .3), v = lerpView(va, vb, clamp(wu));
    ctx.save(); shake(ctx, cam);
    const gs = ease(clamp((t - W_(x, 'Three', ts - .3) + .2) / .28));
    const r = DB.scene(ctx, v, t, T, { solo, under: c => { if (solo) return; screenPanel(c, v, '3–6 MONTHS', k); lensOnTable(c, toS(v, LENS_DB), .26 * v.k, 1); }, cast: [seatIV(v, { keys: [[0, 'question']], look: [.7, 0] }),
      seatM(v, { id: 'm', keys: [[0, 'smug']], look: [-.6, 0], L: { k: gs, to: [mX - 140 * fD, mY - 268 * fD] } })] });   // ревью 2 #314: ближняя рука, локоть согнут, кисть перед грудью — указательный палец вверх
    if (gs > .5 && r.m) A.handShape(ctx, r.m.hl, 12 * r.m.s, -Math.PI / 2 - .25, 'point');
    ctx.restore(); },
  "7|INTERVIEWER: And if they don't turn evil?": x => { const { ctx, t, T, cam, solo, s, d } = x, tw = s.whip?.t ?? d * .56, te = W_(x, 'evil', EV(x, 0, .62)), tr = W_(x, 'rent', d * .75), wu = whipU(t, tw);   // СРЕДНИЙ интервьюер: на «evil» прищуривается -> вип-пан на MUSK (общий с залом на переднем плане): на «rent» улыбается, затылки в первом ряду трясутся от смеха
    const v = lerpView(camView(DB.views.interv, { ...cam, dx: 0 }, .15, .3), camView({ cx: 1120, cy: 650, k: 1.4 }, { ...cam, dx: 0 }, .15, .3), clamp(wu)), lg = clamp((t - tr) / .2);   // ревью 2 #315: средний-общий — голова Маска с запасом, затылки зала внизу
    ctx.save(); shake(ctx, cam);
    DB.scene(ctx, v, t, T, { solo, blur: 3, over: c => { if (!solo && wu > .5) audience(c, v, t, lg); }, cast: [seatIV(v, { keys: [[0, 'question']], look: [.7, 0], eyes: t > te ? 'lid' : undefined }), seatM(v, { keys: [[0, 'neutral'], [tr + .3, 'grin']], look: [-.6, 0], mouth: sylMouth('MUSK', x.T) })] });
    ctx.restore(); },
  '7|The next morning, asked about staying with SpaceX,': x => { const { ctx, t, T, cam, solo, s } = x, v = camView({ cx: 965, cy: 515, k: 1.22 }, cam, 0, .15);   // ОБЩИЙ утренняя студия делового ТВ: Даниэла и Дарио на барных стульях по торцам стола, повёрнуты друг к другу (подпись — ядро)
    ctx.save(); shake(ctx, cam);
    CN.scene(ctx, v, t, T, { solo, cast: [stoolN({ keys: [[0, 'smile']], look: [.7, -.1] }), stoolD({ keys: [[0, 'neutral']], look: [-.7, -.1] })] });
    ctx.restore(); },
  '7|Dario said they were "enjoying working with SpaceX."': x => { const { ctx, t, T, cam, solo, s } = x, v = camView(CN.views.dario, cam, .2, .5), te = W_(x, 'enjoying', s.snap ?? EV(x, 0, .9));   // КРУПНО Дарио на стуле: на «enjoying» кивает с улыбкой
    const nod = gauss(t, te + .15, .12) + .6 * gauss(t, te + .45, .1);
    ctx.save(); shake(ctx, cam);
    CN.scene(ctx, v, t, T, { solo, blur: 3, cast: [stoolD({ keys: [[0, 'neutral'], [te, 'smile']], look: [-.6, 0], tilt: .12 * nod, pose: { dy: 6 * nod } })] });
    ctx.restore(); },
  // ---------- L21 ----------
  '7|And the man they all walked away from?': x => { const { ctx, t, T, cam, solo, s } = x, v = camView(AL.views.wide, cam, .3, .5), ta = W_(x, 'away', EV(x, 2, 1.06));   // ОБЩИЙ ночь: Альтман один у окна СПИНОЙ к нам, лицом к стеклу (смотрит в телефон у груди); на «away» в стекле проступает его отражение — лицом к нам, с телефоном
    // ревью 2 #319: отражение — весь силуэт (голова+плечи+телефон) напротив него в стекле, меньше и выше (стекло дальше героя), не «голова-призрак»
    const o = altO({ view: 'back', facing: -1, keys: [[0, 'neutral']], mouth: 'flat', R: { k: .75, to: [AA[0] - 20, AA[1] - 430 * fA] }, hideArm: 'R' });   // правая рука с телефоном — перед грудью (не видна со спины)
    const RA = [AA[0] - 120, 770], fR = AL.fsAt(RA[1]);
    const ro = altO({ at: RA, fs: fR, view: 'front', facing: 1, keys: [[0, 'neutral']], mouth: 'flat', look: [0, .8], shadow: false, R: { k: 1, to: [RA[0] - 30, RA[1] - 440 * fR] }, heldR: A.held(PROP_PHONE(tickerSmall), { abs: -Math.PI / 2 + .2, id: 'phoneR' }) });
    ctx.save(); shake(ctx, cam);
    AL.scene(ctx, v, t, T, { solo, under: c => { if (!solo) reflectFront(c, v, t, T, ro, E.outCubic(clamp((t - ta + .1) / .5))); }, cast: [o] });
    ctx.restore(); },
  "7|Sam Altman said he doesn't know if Anthropic's": x => { const { ctx, t, T, cam, solo, s } = x, v = camView(AL.views.cu, cam, .2, .3), tsf = W_(x, 'safe', EV(x, 1, 3.0));   // КРУПНО Альтман с телефоном у груди (подпись — ядро); на «safe» хмурится — брови сходятся, улыбка уходит
    ctx.save(); shake(ctx, cam);
    AL.scene(ctx, v, t, T, { solo, blur: 3, cast: [altO({ keys: [[0, 'neutral'], [tsf, 'annoyed']], mouth: 'flat', brows: t > tsf ? [14, -.6] : undefined, look: [-.3, .1], R: { k: 1, to: [AA[0] - 50, AA[1] - 440 * fA] }, heldR: A.held(PROP_PHONE(tickerSmall), { abs: -Math.PI / 2 + .2, id: 'phone' }) })] });
    ctx.restore(); },
  '7|OpenAI, he says, will go public "at some point."': x => { const { ctx, t, T, cam, solo, s, d } = x, tp = W_(x, 'point', s.snap ?? EV(x, 0, 3.0)), tq = W_(x, 'public', tp - .9);   // ВСТАВКА телефон крупно в правой руке Альтмана (серый рукав свитера): большой палец листает месяцы; на «public» встаёт дата SOMEDAY, на «point» — подсвечивается
    if (solo) return; const z = 1 + (cam.z - 1) * .5;
    ctx.save(); shake(ctx, cam); AL.scene(ctx, { cx: 1200, cy: 400, k: 2.2 }, t, T, { blur: 6 }); ctx.translate(W / 2, H / 2); ctx.scale(z, z); ctx.translate(-W / 2, -H / 2);
    // ревью 2 #322: кисть обхватывает корпус — ладонь за телефоном, пальцы на левой кромке, большой палец на правой; телефон крупно по центру
    const tf = Math.min(t, tq - .2), sw = (tf * 1.4) % 1, swipe = t < tq - .2 ? Math.sin(Math.PI * clamp(sw / .5)) : 0, scroll = Math.floor(tf * 1.4) + E.inOutCubic(clamp((sw - .1) / .4));   // листает до «public», потом стоит
    phoneInHand(ctx, [W / 2 - 20, H * .47], 1, calScreen2(clamp((t - tq) / .3), scroll, clamp((t - tp) / .3)), swipe);
    ctx.restore(); },
  '7|ALTMAN: Should we have kept them?': x => { const { ctx, t, T, cam, solo, s, d } = x, tw = s.whip?.t ?? d * .56, tm = W_(x, 'them', EV(x, 0, .62)), to = W_(x, 'ones', d * .75), wu = whipU(t, tw);   // СРЕДНИЙ Альтман (один): на «them» кивает на телефон -> вип-пан на ASSISTANT у торца стола (одна): на «ones» пожимает плечами
    const nod = gauss(t, tm + .12, .1) + .7 * gauss(t, tm + .42, .09), sh = E.outBack(clamp((t - to) / .25)) * (1 - ease(clamp((t - to - .5) / .3)));
    const v = lerpView(camView({ cx: AA[0] + 60, cy: 340, k: 2.6 }, { ...cam, dx: 0 }, .15, .3), camView({ cx: AS[0] - 40, cy: 325, k: 2.6 }, { ...cam, dx: 0 }, .15, .3), clamp(wu));   // ревью 2 #323: голова ассистентки с запасом
    ctx.save(); shake(ctx, cam);
    // ревью 2 #323: задумчив (без улыбки), на «them» подбородком кивает на поднятый телефон
    AL.scene(ctx, v, t, T, { solo, blur: 3, cast: [altO({ keys: [[0, 'neutral']], mouth: sylMouth('ALTMAN', x.T, 'flat') || 'flat', brows: [8, .5], look: [-.55, .5 + .4 * nod], tilt: .28 * nod, R: { k: 1, to: [AA[0] - 45, AA[1] - 480 * fA] }, heldR: A.held(PROP_PHONE(tickerSmall), { abs: -Math.PI / 2 + .2, id: 'phone' }) }),
      { id: 'as', C: C.AS, at: AS, sp: 'ASSISTANT', view: 'threeQuarter', facing: 1, keys: [[0, 'neutral']], look: [.6, 0], L: { k: sh, to: [AS[0] - 175 * fAS, AS[1] - 430 * fAS] }, R: { k: sh, to: [AS[0] + 175 * fAS, AS[1] - 430 * fAS] }, pose: { dy: -12 * sh },
        after: (c, out) => { if (sh > .5 && out) { A.handShape(c, out.hl, 12 * out.s, -Math.PI / 2 - .7, 'open'); A.handShape(c, out.hr, 12 * out.s, -Math.PI / 2 + .7, 'open'); } } }] });   // пожимает плечами: ладони вверх
    ctx.restore(); },
  '7|ALTMAN: Either.': x => { const { ctx, t, T, cam, solo, s } = x, v = camView(AL.views.cu, cam, .2, .3), te = W_(x, 'Either', EV(x, 0, 0));   // КРУПНО Альтман после «Either» отворачивается к окну: 3/4 -> профиль -> спиной, телефон в руке; в стекле проступает отражение
    // ревью 2 #324: поворот к стеклу (за спиной героя), телефон из #323 остаётся в правой кисти; профиль -> спина — растворением за 6 кадров (у рисунка нет промежуточного вида)
    const t0 = te + .35, tv = A.turn(t, t0, { view: 'threeQuarter', facing: -1 }, { view: 'side', facing: -1 }, 5 / 30), u = ease(clamp((t - t0 - 5 / 30) / (6 / 30))), rk = E.outCubic(clamp((t - te - .7) / .5));
    const RA = [AA[0] - 150, 770], fR = AL.fsAt(RA[1]);
    const base = altO({ keys: [[0, 'neutral']], mouth: sylMouth('ALTMAN', x.T, 'flat') || 'flat', look: [-.5, .2], R: { k: 1, to: [AA[0] - 45, AA[1] - 480 * fA] }, light: AL.CFG.light, warm: AL.CFG.warm, fs: fA });
    const front = { ...base, view: tv.view, facing: tv.facing, turn: tv.turn, heldR: A.held(PROP_PHONE(tickerSmall), { abs: -Math.PI / 2 + .2, id: 'phone' }) }, back = { ...base, view: 'back', facing: -1, hideArm: 'R', heldR: null };
    ctx.save(); shake(ctx, cam);
    AL.scene(ctx, v, t, T, { solo, blur: 3, under: c => { if (!solo) reflectFront(c, v, t, T, altO({ at: RA, fs: fR, view: 'front', facing: 1, keys: [[0, 'neutral']], mouth: 'flat', look: [0, .3], shadow: false, R: { k: 1, to: [RA[0] - 30, RA[1] - 470 * fR] }, heldR: A.held(PROP_PHONE(tickerSmall), { abs: -Math.PI / 2 + .2, id: 'phoneR' }) }), rk * .8); } });
    person(ctx, v, t, T, u < .5 ? front : back);   // ревью 3 #324: профиль -> спина без двойной экспозиции (на середине бывшего растворения)
    ctx.restore(); },
  // ---------- сплит: слева Маск со связкой ключей, справа Дарио с чеком; на «trade» ключи и чек перелетают из окна в окно (обмен) ----------
  "7|So that's the trade.": x => { const { ctx, t, T, cam, s, d } = x, tt = EV(x, 2, W_(x, 'trade', d * .4)), u = ease(clamp((t - tt + .1) / .45));
    const MA = SB.CFG.muskNear, FS = SB.CFG.muskNearFs, DA = AN.CFG.dario, fd = AN.fsAt(DA[1]);
    splitPanes(ctx, t, T, cam, [
      c => { const v = { cx: MA[0], cy: 640, k: 1.6 }; SB.office(c, v, t, T, { musk: { at: MA, fs: FS, view: 'threeQuarter', facing: 1, keys: [[0, 'smug']], look: [.5, 0], R: { k: 1, to: [MA[0] + 90, MA[1] - 470 * FS] },
        heldR: u < .02 ? A.held(z => PR.keyring(z, 0, 4, .62, .1, { lie: 0, swing: Math.sin(t * 4) * .15 }), { abs: 0, id: 'keys' }) : u > .98 ? A.held(z => PB.rentCheck(z, 0, -30, 130), { abs: 0, id: 'check' }) : null } }); },
      c => { const v = { cx: DA[0], cy: 640, k: 1.45 }; AN.office(c, v, t, T, { cast: [{ C: C.D, at: DA, fs: fd, view: 'threeQuarter', facing: -1, keys: [[0, 'neutral'], [tt + .4, 'smile']], look: [-.5, 0], L: { k: 1, to: [DA[0] - 90 * fd / .57, DA[1] - 470 * fd] },
        heldL: u < .02 ? A.held(z => PB.rentCheck(z, 0, -30, 130), { abs: 0, id: 'check' }) : u > .98 ? A.held(z => PR.keyring(z, 0, 4, .62, .1, { lie: 0 }), { abs: 0, id: 'keys' }) : null }] }); }]);
    if (u > .02 && u < .98) { const P0 = [W * .25 + 90 * FS * 1.6, H * .5], P1 = [W * .75 - 90 * .6 * 1.45, H * .5], arc = Math.sin(Math.PI * u) * 160;
      PR.keyring(ctx, lerp(P0[0], P1[0], u), lerp(P0[1], P1[1], u) - arc, .62 * FS * 1.6, u * 6, { lie: 0 }); PB.rentCheck(ctx, lerp(P1[0], P0[0], u), lerp(P1[1], P0[1], u) - arc * .6 + 40, 130 * .6 * 1.45);
      A.track(ctx, 'keys', [lerp(P0[0], P1[0], u), P0[1] - arc], 'air'); }
    tagPlate(ctx, 'TWO EXITS'); },
  '7|Two exits from the same lab.': x => { const { ctx, t, T, cam, solo, s, d } = x, v = camView(O20.views.wide, cam, .3, .45), te = W_(x, 'exits', EV(x, 0, .18));   // ОБЩИЙ пустой офис OpenAI ночью: две двери на переднем плане по краям кадра приоткрыты (свет из щели на пол); на «exits» захлопываются одна за другой
    if (solo) return; const slam = [te + .27, te + .72].reduce((a, t0) => a + (t > t0 && t < t0 + .25 ? 12 * Math.sin(Math.PI * (t - t0) / .25) * (1 - (t - t0) / .25) : 0), 0);   // ревью 2 #326: удар створки — короткая тряска
    ctx.save(); shake(ctx, cam); ctx.translate(slam, slam * .5); O20.office(ctx, v, t, T, {});
    door(ctx, -1, ease(clamp((t - te - .05) / .22))); door(ctx, 1, ease(clamp((t - te - .5) / .22)));
    ctx.restore(); },
  // ---------- сплит: на «wants» правое окно (Дарио, свет экрана Claude) загорается тёплым, левое (Маск) темнеет ----------
  '7|One side built the AI everyone wants.': x => { const { ctx, t, T, cam, s, d } = x, tw = EV(x, 0, W_(x, 'wants', d * .6)), k = ease(clamp((t - tw) / .45));
    const MA = SB.CFG.muskNear, FS = SB.CFG.muskNearFs, DA = AN.CFG.dario, fd = AN.fsAt(DA[1]);
    splitPanes(ctx, t, T, cam, [
      // ревью 2 #327: левый — Маск опускает взгляд и плечи, кадр гаснет; правый — экран Claude в руке Дарио ярко светится, тёплый свет на лице и груди (без белой вуали)
      c => { const v = { cx: MA[0], cy: 640, k: 1.6 }; SB.office(c, v, t, T, { musk: { at: MA, fs: FS, view: 'threeQuarter', facing: 1, keys: [[0, 'neutral'], [tw + .1, 'worried']], look: [.4, .1 + .6 * k], pose: { dy: 8 * k } } }); c.fillStyle = `rgba(6,4,14,${(.5 * k).toFixed(3)})`; c.fillRect(0, 0, W, H); },
      c => { const v = { cx: DA[0], cy: 640, k: 1.45 };
        AN.office(c, v, t, T, { cast: [{ C: C.D, at: DA, fs: fd, view: 'threeQuarter', facing: -1, keys: [[0, 'neutral'], [tw, 'smile']], look: [-.4, .55],
          L: { k: 1, to: [DA[0] - 70 * fd / .57, DA[1] - 405 * fd] }, heldL: A.held(PROP_PHONE(claudeScreen(k)), { abs: -Math.PI / 2 + .1, scale: 1.7, id: 'phone' }) }] });   // телефон у груди (лицо открыто), экраном к зрителю
        if (k < 1) { c.fillStyle = `rgba(6,4,14,${(.35 * (1 - k)).toFixed(3)})`; c.fillRect(0, 0, W, H); }                       // до слова окно тёмное, на «wants» темнота уходит
        const P = toS(v, [DA[0] - 40 * fd / .57, DA[1] - 560 * fd]);
        if (k > 0) { c.save(); c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(P[0], P[1] - 60, 10, P[0], P[1] - 60, 420); g.addColorStop(0, `rgba(255,190,120,${(.42 * k).toFixed(3)})`); g.addColorStop(.5, `rgba(255,160,90,${(.16 * k).toFixed(3)})`); g.addColorStop(1, 'rgba(255,150,80,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H); c.restore(); } }]); },
  // ---------- документ: обложка листается к последней странице, маркер в руке находит читаемую строку COMPUTE COMMITMENTS ----------
  "7|And here's the part most headlines missed.": x => { const { ctx, t, s, d } = x, tm = EV(x, 0, W_(x, 'missed', d * .6));
    docHL(x, { head: 'filing', org: 'ANTHROPIC, PBC', title: 'FORM S-1 · p. 214', lines: ['[[xxxxxxxxxxxxxxxxxxxxxx]]', '[[xxxxxxxxxxxxxxxxxx]]', '[[xxxxxxxxxxxxxxxxxxxxxxxx]]', 'COMPUTE COMMITMENTS', '[[xxxxxxxxxxxxxxxx]]'], highlight: [3], size: 52 }, 0); },
  '7|Anthropic has promised to spend about nine hundred': x => { const { ctx, t, s, d } = x, land = EV(x, 0, d * .4);   // цифра досчитывает от $100 BILLION (без «$0») к ~$900.9 BILLION; число и подпись выше линии стены
    T_.bigNumber(ctx, t, { maxW: W * .64, dur: 1.2, from: '$100 BILLION', to: '~$900.9 BILLION', label: 'COMPUTE COMMITMENTS', at: Math.max(.03, land - 1), countDur: Math.min(1, land - .03), tickHz: 10, strike: false, cy: H * .42 }); },
  '7|To Google. To Amazon.': x => { const { ctx, t, s, d } = x, g = W_(x, 'Google', .12), a = W_(x, 'Amazon', 1), m = W_(x, 'Microsoft', 2), mu = W_(x, 'Musk', d * .7);   // доска: от цифры нитки к меткам; кнопки меток — на нижней кромке (нитка не идёт по лицу), центральная метка крупно
    const L = (id, xx, title, t0, o = {}) => ({ id, kind: 'label', x: xx, y: 300, w: 330, h: 96, title, size: 48, t0, pin: [0, 86], ...o });
    PB.boardShot(ctx, t, d, { items: [{ id: 'c', kind: 'label', x: 960, y: 740, w: 760, h: 160, title: '~$900.9 BILLION', size: 64, color: '#f2ead8' }, L('g', 330, 'GOOGLE', g), L('a', 750, 'AMAZON', a), L('m', 1170, 'MICROSOFT', m), L('x', 1590, 'SPACEX', mu, { color: '#e9d27a' })],
      strings: [{ from: 'c', to: 'g', t0: g, t1: g + .3 }, { from: 'c', to: 'a', t0: a, t1: a + .3 }, { from: 'c', to: 'm', t0: m, t1: m + .3 }, { from: 'c', to: 'x', t0: mu, t1: mu + .3 }],
      circle: { id: 'x', t0: mu + .3, dur: .5, pad: 20 }, focus: [960, 520] }); },
  '7|AMAZON BANKER: They owe us how much?': x => { const { ctx, t, T, cam, solo, s, d } = x, tw = s.whip?.t ?? d * .45, tm = W_(x, 'much', EV(x, 0, .72)), tu = W_(x, /^us/i, d * .8), wu = whipU(t, tw);   // СРЕДНИЙ AMAZON BANKER: на «much» лезет во внутренний карман и вынимает калькулятор -> вип-пан на GOOGLE BANKER (одна): на «us» ухмыляется
    const POCK = [AX + 12, YQ - 520 * FQ], pk = A.pick(t, { t0: tm - .2, at: POCK, come: .35, then: [[tm + .2, [AX + 75 * FQ * 2.4, YQ - 560 * FQ]]] });
    const va = camView({ cx: AX - 20, cy: 560, k: 3.0 }, { ...cam, dx: 0 }, .15, .3), vb = camView({ cx: GX + 30, cy: 560, k: 3.0 }, { ...cam, dx: 0 }, .15, .3), v = lerpView(va, vb, clamp(wu));
    ctx.save(); shake(ctx, { ...cam, sh: softSh(x) });   // толчок после вип-пана — плавный (qa.py glitch F27604)
    NQ.stage(ctx, v, t, T, { solo, blur: 3, confetti: false, confettiBack: false });
    person(ctx, v, t, T, onStage(C.AB, AX, { facing: 1, sp: 'AMAZON BANKER', keys: [[0, 'question']], look: [.3, .7], R: pk.k > 0 || pk.inHand ? { k: pk.k, to: pk.to } : { k: 0 }, heldR: pk.inHand ? A.held(q => { const u = clamp((t - tm + .2) / .3); q.save(); if (u < 1) { q.beginPath(); q.rect(-400, -400 + 0, 800, 400 + 190 * u + 10); q.clip(); } PB.calculator(q, 0, 196, 1, 0, t > tm + .25 ? '900.9B' : ''); q.restore(); }, { abs: 0, id: 'calc' }) : null }));   // ревью 2 #333: кисть держит калькулятор за верхний край, он выходит из-за борта пиджака вниз (не поверх лица)
    person(ctx, v, t, T, onStage(C.GB, GX, { facing: -1, sp: 'GOOGLE BANKER', keys: [[0, 'neutral'], [tu, 'smug']], look: [-.6, 0] }));
    ctx.restore(); },
  '7|MUSK: Gentlemen.': x => { const { ctx, t, T, cam, solo, s, d } = x, tl = W_(x, 'line', s.snap ?? EV(x, 1, 1.28)), v = camView({ cx: 800, cy: 580, k: 1.8 }, cam, .2, .45);   // КРУПНО: Маск входит шагами с правого края (правее трибуны); на «line» банкиры шагами встают друг за другом лицом к нему (в профиль)
    const wm = A.walk(t, { C: C.M, path: [[1420, YQ], [1110, YQ]], t0: 0, t1: .75, fs: FQ, view: 'side', facing: -1 });
    const tvm = A.turn(t, .75, { view: 'side', facing: -1 }, { view: 'threeQuarter', facing: -1 });
    // ревью 2 #334: очередь — Google встаёт первой в профиль лицом к Маску, Amazon шагами подходит вплотную за её спину (частично перекрыт)
    const wg = A.walk(t, { C: C.GB, path: [[GX, YQ], [690, YQ]], t0: tl - .1, t1: tl + .2, fs: FQ, view: 'side', facing: 1 }), wa = A.walk(t, { C: C.AB, path: [[AX, YQ], [575, YQ]],   // ревью 3 #334: дальше за её спиной — тела не сливаются
      t0: tl - .05, t1: tl + .55, fs: FQ, view: 'side', facing: 1 });
    const tg = A.turn(t, tl - .25, { view: 'threeQuarter', facing: -1 }, { view: 'side', facing: 1 }), ta = A.turn(t, tl - .1, { view: 'threeQuarter', facing: 1 }, { view: 'side', facing: 1 });
    ctx.save(); shake(ctx, cam);
    NQ.stage(ctx, v, t, T, { solo, blur: 3, confetti: false, confettiBack: false });
    person(ctx, v, t, T, onStage(C.AB, wa.at[0], { facing: ta.facing, view: ta.view, turn: ta.turn, pose: wa.pose, swing: wa.swing, keys: [[0, 'question'], [tl, 'calm']], look: [.6, 0] }));
    person(ctx, v, t, T, onStage(C.GB, wg.at[0], { facing: tg.facing, view: tg.view, turn: tg.turn, pose: wg.pose, swing: wg.swing, keys: [[0, 'question'], [tl, 'calm']], look: [.6, 0] }));
    const gk = env(t, .85, tl + .35, .28, .3), m = person(ctx, v, t, T, onStage(C.M, wm.at[0], { facing: tvm.facing, view: tvm.view, turn: tvm.turn, pose: wm.pose, swing: wm.swing, sp: 'MUSK', keys: [[0, 'smug']], look: [-.6, .1], L: { k: gk, to: [wm.at[0] - 280 * FQ, YQ - 590 * FQ] } }));   // ближней рукой указывает на место очереди
    if (m && gk > .6) A.handShape(ctx, m.hl, 12 * m.s, m.aL, 'point');
    ctx.restore(); },
  // ---------- L24 ----------
  '7|In a gold rush, the miners make the headlines.': x => { const { ctx, t, T, cam, solo, s } = x, v = camView({ cx: 1520, cy: 600, k: 2.3 }, cam, .3, .5), th = W_(x, 'headlines', s.snap ?? EV(x, 1, 1.84));   // ОБЩИЙ городок: двое старателей копают у воды (черенок в обеих руках, штык входит в песок, комья летят); на «headlines» летит газета GOLD! — головы поворачиваются за ней
    const u = clamp((t - th + .5) / 1.2), np = [lerp(1990, 1060, u), 470 + Math.sin(u * 7) * 14], f1 = fG(M1[1]), f2 = fG(M2[1]);   // газета пролетает над головами
    const d1 = dig(M1, f1, -1, (t * .9) % 1), d2 = dig(M2, f2, 1, (t * .9 + .45) % 1);
    const lookAt = m => u > .05 && u < 1 ? [clamp((np[0] - m[0]) / 120, -1, 1), -.9] : null, turnTo = (m, fc) => u > .05 && u < 1 && Math.sign(np[0] - m[0]) !== fc ? .25 * Math.sign(np[0] - m[0]) : 0;
    ctx.save(); shake(ctx, cam);
    GR.scene(ctx, v, t, T, { solo, cast: [
      { id: 'b', C: C.MI2, at: M2, view: 'threeQuarter', facing: 1, keys: [[0, 'neutral'], [th + .1, 'wow']], look: lookAt(M2) || [.5, .8], turn: turnTo(M2, 1), lean: .12, R: { k: 1, to: d2.hT }, L: { k: 1, to: d2.hM }, after: (c, out) => digShovel(c, out, f2 * v.k, toS(v, d2.G), d2.lift) },
      { id: 'a', C: C.MI1, at: M1, view: 'threeQuarter', facing: -1, keys: [[0, 'neutral'], [th, 'wow']], look: lookAt(M1) || [-.5, .8], turn: turnTo(M1, -1), lean: -.12, R: { k: 1, to: d1.hT }, L: { k: 1, to: d1.hM }, after: (c, out) => digShovel(c, out, f1 * v.k, toS(v, d1.G), d1.lift) }],
      over: c => { if (solo) return; [[d1, f1, -1], [d2, f2, 1]].forEach(([dd, ff, fc]) => clods(c, v, dd, ff, fc, t)); if (u > 0 && u < 1) { const P = toS(v, np); PB.newspaper(c, P[0], P[1], 85 * v.k, Math.sin(u * 7) * .3, t, 'GOLD!'); A.track(c, 'newspaper', P, u > .95 ? 'gone' : 'air'); } } });
    ctx.restore(); },
  '7|The people renting out the shovels make the money.': x => { const { ctx, t, T, cam, solo, s, d } = x, v = camView(GR.views.shop, cam, .25, .5), tm = W_(x, 'money', s.snap ?? EV(x, 1, 2.26));   // СРЕДНИЙ лавка: человек в цилиндре передаёт лопату старателю из руки в руку (оба держат черенок), старатель платит горстью монет ему в ладонь, на «money» лавочник ссыпает их в мешок
    // ревью 2 #336: каждый работает ближней к другому рукой (поперёк тела руки не идут): лавочник правой отдаёт лопату -> старатель берёт левой,
    //   перекладывает в правую, левой достаёт из кармана горсть монет и высыпает в ладонь лавочника; тот на «money» ссыпает их в мешок у ног
    const S = GR.CFG.shop, B = [778, 958], fS = fG(S[1]), fB = fG(B[1]), HAND = [688, S[1] - 445 * fS], tx = .8;
    const ts = tx + .3, MID = [B[0] - 18, B[1] - 400 * fB], POCK = [B[0] - 30, B[1] - 300 * fB];
    const tc = Math.min(tm - .45, ts + .75), PAY = [696, S[1] - 360 * fS], sack = [S[0] + 95, S[1] + 6], OVER = [sack[0] - 4, S[1] - 300 * fS], pour = clamp((t - tm + .05) / .6);
    const coinsK = (z, n = 6) => { for (let i = 0; i < n; i++) PB.coin(z, -30 + (i % 3) * 30, -24 - Math.floor(i / 3) * 24 + (i % 2) * 6, 24, i * .7); };   // горсть золотых монет (крупно, читается)
    const sR = A.hand(t, [[.15, null], [.65, HAND], [tx, HAND], [tx + .35, null], [tc - .4, null], [tc - .08, [PAY[0] - 4, PAY[1] + 14 * fS]], [tc + .12, [PAY[0] - 4, PAY[1] + 14 * fS]], [tm - .15, OVER], [tm + .5, OVER], [tm + .8, null]]);
    const bL = A.hand(t, [[.35, null], [tx - .05, [HAND[0], HAND[1] - 28 * fB]], [tx, [HAND[0], HAND[1] - 28 * fB]], [ts - .1, MID], [ts + .05, MID], [ts + .3, POCK], [ts + .4, POCK], [tc - .08, [PAY[0] + 4, PAY[1] - 26 * fB]], [tc + .12, [PAY[0] + 4, PAY[1] - 26 * fB]], [tc + .5, null]]);
    const bR = A.hand(t, [[ts - .35, null], [ts - .1, [MID[0] + 4, MID[1] + 30 * fB]], [ts + .3, [MID[0] + 30, MID[1] + 10 * fB]]]);
    const shovelIn = t < tx ? 'S' : t < ts ? 'BL' : 'BR', coinsIn = t < ts + .38 ? null : t < tc ? 'B' : pour < .98 ? 'S' : null;
    const SHV = A.held(z => PB.shovel(z, 0, 0, 1, 0), { abs: 0, id: 'shovel' });
    ctx.save(); shake(ctx, cam);
    GR.scene(ctx, v, t, T, { solo, over: c => { if (solo) return; const P = toS(v, sack); PB.coinSack(c, P[0], P[1], 90 * v.k, .3 + .7 * pour);
        if (pour > 0 && pour < 1) for (let i = 0; i < 6; i++) { const q = (pour * 3 + i / 6) % 1, Q = toS(v, [OVER[0] + Math.sin(i * 2) * 5, lerp(OVER[1] + 10, sack[1] - 60, q)]); PB.coin(c, Q[0], Q[1], 9 * v.k * fS * 2.6, t * 12 + i); } }, cast: [
      { id: 's', C: C.SH, at: S, view: 'threeQuarter', facing: 1, keys: [[0, 'smug'], [tm, 'grin']], look: t > tm - .3 ? [.5, .8] : [.6, .2], R: sR,
        heldR: shovelIn === 'S' ? SHV : coinsIn === 'S' ? A.held(z => coinsK(z, Math.max(1, Math.round(6 * (1 - pour)))), { abs: -Math.PI / 2, id: 'coins' }) : null },
      { id: 'b', C: C.MI2, at: B, view: 'threeQuarter', facing: -1, keys: [[0, 'smile']], look: [-.6, .2], L: bL, R: bR,
        heldL: shovelIn === 'BL' ? SHV : coinsIn === 'B' ? A.held(z => coinsK(z), { abs: -Math.PI / 2, id: 'coins' }) : null,
        heldR: shovelIn === 'BR' ? SHV : null }] });
    ctx.restore(); },
  '7|And a lease can end.': x => { const { ctx, t, T, cam, solo, s } = x, v = camView(NQ.views.stage, cam, .2, .5), te = W_(x, 'end', s.snap ?? EV(x, 1, .66));   // ОБЩИЙ сцена в сумерках: зал опустел; на «end» колокол качается — тихие кольца звона от самого колокола
    if (solo) return; const sw = t > te ? .1 * Math.exp(-(t - te) * 3) * Math.sin((t - te) * 12) : 0;
    ctx.save(); shake(ctx, cam); NQ.stage(ctx, v, t, T, { confetti: false, confettiBack: false, bellA: sw });
    ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = 'rgb(120,110,150)'; ctx.fillRect(0, 0, W, H); ctx.restore();
    if (t > te) { const P = toS(v, NQ.CFG.bellC), u = t - te; ctx.save(); ctx.globalCompositeOperation = 'screen'; for (let i = 0; i < 3; i++) { const q = u - i * .14; if (q <= 0) continue; ctx.strokeStyle = `rgba(255,236,180,${Math.max(0, .45 * (1 - q / 1)).toFixed(3)})`; ctx.lineWidth = 5 * v.k; ctx.beginPath(); ctx.arc(P[0], P[1], (60 + q * 260) * v.k, 0, 7); ctx.stroke(); } ctx.restore();
      glowSpot(ctx, P[0], P[1], 90 * v.k, '255,236,170', .3 * Math.exp(-u * 4)); }
    ctx.restore(); },
  // ---------- цифра 90 DAYS' NOTICE + обратный отсчёт дней; на «year» второй строкой AFTER EARLY 2027 ----------
  "7|Ninety days' notice": x => { const { ctx, t, s, d } = x, ty = EV(x, 1, W_(x, 'year', d * .8)), base = { maxW: W * .64, dur: 1.2, tickHz: 10, strike: false };
    const n = Math.max(0, 90 - Math.floor(clamp((t - .4) / (d - .6)) * 90));
    T_.bigNumber(ctx, t, { ...base, to: "90 DAYS' NOTICE", at: .03, countDur: .12, showAt: .03, size: 170, cy: H * .3 });
    if (t >= ty - .12) T_.bigNumber(ctx, t, { ...base, to: 'AFTER EARLY 2027', at: ty - .12, countDur: .12, size: 130, cy: H * .52, bg: false });
    ctx.save(); const P = [W / 2, H * .78]; ctx.fillStyle = 'rgba(8,6,12,.7)'; ctx.beginPath(); ctx.roundRect(P[0] - 230, P[1] - 70, 460, 140, 14); ctx.fill(); ctx.strokeStyle = '#3a3040'; ctx.lineWidth = 4; ctx.stroke();
    ctx.fillStyle = '#ff6a5a'; ctx.font = "900 96px Bahnschrift, 'Arial Black', sans-serif"; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(String(n).padStart(2, '0'), P[0] - 70, P[1] + 4); ctx.fillStyle = '#f1e6cc'; ctx.font = "800 44px Bahnschrift, sans-serif"; ctx.fillText('DAYS', P[0] + 110, P[1] + 8); ctx.restore(); },
  "7|So here's the last question.": x => { const { ctx, t, T, cam, solo, s } = x, tq = W_(x, 'question', s.snap ?? EV(x, 0, .8));   // СРЕДНИЙ Маск держит телефон у груди: на «question» телефон загорается уведомлением PAYMENT RECEIVED, кадр наезжает по центру на телефон (голова в кадре)
    // ревью 2 #340: телефон поднят к груди, наезд кончается на голове+телефоне (голова целиком), уведомление крупно
    const AT = SB.CFG.muskNear, FS = SB.CFG.muskNearFs, HP = [AT[0] + 42, AT[1] - 345 * FS], PH = [HP[0] - 4, HP[1] - 120 * FS], n = E.outCubic(clamp((t - tq) / .2)), push = ease(clamp((t - tq - .05) / .45));
    const v = camView(lerpView({ cx: AT[0] - 10, cy: 660, k: 1.9 }, { cx: AT[0] + 25, cy: 655, k: 3.4 }, push), cam, .2, .3);
    ctx.save(); shake(ctx, cam);
    const r = SB.office(ctx, v, t, T, { solo, musk: { at: AT, fs: FS, view: 'threeQuarter', facing: 1, keys: [[0, 'neutral'], [tq, 'smug']], look: [.15, 1], tilt: .1, R: { k: 1, to: HP },
      heldR: A.held(PROP_PHONE((q, w, h) => { q.fillStyle = '#152438'; q.fillRect(0, 0, w, h); q.fillStyle = 'rgba(160,190,230,.45)'; for (let k = 0; k < 6; k++) q.fillRect(w * .1, h * (.35 + k * .1), w * (k % 2 ? .55 : .8), h * .04); PR.notifyBanner(q, w, h, 'PAYMENT RECEIVED', n); }), { abs: -Math.PI / 2 + .08, scale: 2.3, id: 'phone' }) } });
    if (!solo && r.M && n > 0) glowSpot(ctx, r.M.hr[0], r.M.hr[1] - 70 * r.M.s, 200 * r.M.s, '120,255,170', .35 * n * Math.exp(-(t - tq) * 2));
    ctx.restore(); },
  // ---------- карточки: перенос по смыслу, крупнее (С16) ----------
  '7|— (без голоса#2': card(['Landlord.'], { size: 170 }),
  '7|— (без голоса#3': card(['He houses the AI', 'he called evil.'], { size: 110 }),
  '7|— (без голоса#4': card(['In a gold rush,', 'rent out the shovels.'], { size: 104 }),
  '7|and called "the race dynamic': card(['"the race dynamic in the fog of war" —', '"a bad thing"'], { size: 76, att: 'SAM ALTMAN', underline: 'thing' }),
  "7|They didn't make peace.": card(["They didn't make peace.", 'They made a lease.'], { size: 100 }),
};
// ---------- помощники ----------
// бирка CONTROL на ключе: (x, y) — верх, k — масштаб, sw — качание
function controlTag(c, x, y, k, sw) { c.save(); c.translate(x, y); c.rotate(sw); c.strokeStyle = '#d8d0b8'; c.lineWidth = 2 * k; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, 16 * k); c.stroke();
  c.fillStyle = '#e8d8a8'; c.strokeStyle = '#141014'; c.lineWidth = 2.5 * k; c.beginPath(); c.roundRect(-34 * k, 16 * k, 68 * k, 36 * k, 5 * k); c.fill(); c.stroke();
  c.fillStyle = '#1c1a20'; c.font = `900 ${Math.round(15 * k)}px Bahnschrift, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('CONTROL', 0, 34 * k, 62 * k); c.restore(); }
// открытая ладонь у глаз (кожа, контур тушью, пальцы): P — кисть, s — масштаб героя, a — направление предплечья, k — проявление пальцев
function openPalm(c, P, s, a, k) { c.save(); c.translate(P[0], P[1]); c.rotate(a); const r = 14 * s; c.fillStyle = '#f4ece0'; c.strokeStyle = '#141014'; c.lineWidth = 2.6 * s; c.lineCap = 'round';
  c.beginPath(); c.ellipse(r * .4, 0, r * 1.3, r * 1.05, 0, 0, 7); c.fill(); c.stroke();
  for (let i = 0; i < 4; i++) { const y = (-.75 + i * .5) * r, L = r * (1.7 + (i === 1 || i === 2 ? .3 : 0)) * k; c.lineWidth = r * .46; c.strokeStyle = '#141014'; c.beginPath(); c.moveTo(r * 1.2, y); c.lineTo(r * 1.2 + L, y * 1.1); c.stroke(); c.lineWidth = r * .3; c.strokeStyle = '#f4ece0'; c.beginPath(); c.moveTo(r * 1.2, y); c.lineTo(r * 1.2 + L, y * 1.1); c.stroke(); }
  c.restore(); }
// широкая ладонь поперёк глаз (ревью 2 #295): от кисти P (у виска) к глазам E (экран), u — пикселей на ед. фигуры, k — раскрытие (пальцы вытягиваются)
function bigPalm(c, P, E, u, k) { const a = Math.atan2(E[1] - P[1], E[0] - P[0]), L = Math.hypot(E[0] - P[0], E[1] - P[1]); c.save(); c.translate(P[0], P[1]); c.rotate(a);
  const skin = '#f2e4d2', ink = '#141014', pw = 46 * u, pl = Math.max(L * .55, 60 * u); c.lineJoin = 'round'; c.lineCap = 'round';
  c.fillStyle = skin; c.strokeStyle = ink; c.lineWidth = 4 * u; c.beginPath(); c.ellipse(pl * .5, 0, pl * .62, pw * .62, 0, 0, 7); c.fill(); c.stroke();
  for (let i = 0; i < 4; i++) { const y = (-.75 + i * .5) * pw * .55, fl = (L + 70 * u - pl) * (.75 + .25 * (i === 1 || i === 2)) * k; c.lineWidth = 17 * u; c.strokeStyle = ink; c.beginPath(); c.moveTo(pl * .9, y); c.lineTo(pl * .9 + fl, y * 1.05); c.stroke(); c.lineWidth = 11 * u; c.strokeStyle = skin; c.stroke(); }
  c.fillStyle = skin; c.beginPath(); c.ellipse(pl * .55, 0, pl * .5, pw * .5, 0, 0, 7); c.fill();
  c.lineWidth = 15 * u; c.strokeStyle = ink; c.beginPath(); c.moveTo(pl * .4, -pw * .45); c.lineTo(pl * .75, -pw * .95); c.stroke(); c.lineWidth = 9 * u; c.strokeStyle = skin; c.stroke();   // большой палец над бровью
  c.restore(); }
// строка тикера на видеостене за Даниэлой (табло в кадре): P — центр (плейт)
function wallTicker(ctx, v, P, sc = 1) { const Q = toS(v, P), s = v.k * sc; ctx.save(); ctx.fillStyle = 'rgba(6,10,20,.82)'; ctx.fillRect(Q[0] - 210 * s, Q[1] - 34 * s, 420 * s, 68 * s); ctx.strokeStyle = '#2a3040'; ctx.lineWidth = 3 * s; ctx.strokeRect(Q[0] - 210 * s, Q[1] - 34 * s, 420 * s, 68 * s);
  ctx.fillStyle = '#f2f2f2'; ctx.font = `900 ${Math.round(40 * s)}px Bahnschrift, sans-serif`; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText('ANT', Q[0] - 190 * s, Q[1] + 2 * s); ctx.fillStyle = '#ff5a4a'; ctx.fillText('$103.50 ▼', Q[0] - 90 * s, Q[1] + 2 * s); ctx.restore(); }
// ряды зрителей перед сценой (затылки на переднем плане): юрист показывает на них
function rows(ctx, v, t) { for (let r = 0; r < 2; r++) for (let i = 0; i < 10; i++) { const x = 80 + i * 190 + (r ? 95 : 0), y = 925 + r * 50, P = toS(v, [x, y]), R = (40 + r * 8) * v.k;
  ctx.fillStyle = r ? '#0c0814' : '#140e1e'; ctx.beginPath(); ctx.arc(P[0], P[1], R, 0, 7); ctx.fill(); ctx.fillRect(P[0] - R * 1.5, P[1] + R * .6, R * 3, R * 2.2); } }
// экран-задник DealBook: светящаяся рамка экрана над головами, текст — на экране
function screenPanel(c, v, text, k) { const A0 = toS(v, [880, 165]), A1 = toS(v, [1520, 345]); c.save(); c.fillStyle = 'rgba(10,14,40,.7)'; c.fillRect(A0[0], A0[1], A1[0] - A0[0], A1[1] - A0[1]); c.strokeStyle = 'rgba(160,180,255,.8)'; c.lineWidth = 4 * v.k; c.strokeRect(A0[0], A0[1], A1[0] - A0[0], A1[1] - A0[1]);
  if (k > 0) { c.globalAlpha = Math.min(1, k * 2); c.fillStyle = '#f4f0ff'; c.shadowColor = '#8aa0ff'; c.shadowBlur = 18 * v.k; c.font = `900 ${Math.round(110 * v.k)}px Bahnschrift, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(text, (A0[0] + A1[0]) / 2, (A0[1] + A1[1]) / 2, (A1[0] - A0[0]) * .9); }
  c.restore(); }
// отражение в стекле: тот же рисунок зеркально (лицом к стеклу), полупрозрачно, с тем же выражением; только в пределах стекла
let rB = null;
function reflectIn(ctx, v, t, T, opt, k) { if (k <= .01) return; const [x0, y0, x1, y1] = AL.CFG.glass, P0 = toS(v, [x0, y0]), P1 = toS(v, [x1, y1]);
  if (!rB) { rB = document.createElement('canvas'); rB.width = W; rB.height = H; } const x = rB.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, W, H);
  person(x, v, t, T, { ...opt, heldR: null, shadow: false, facing: -opt.facing });
  ctx.save(); ctx.beginPath(); ctx.rect(P0[0], P0[1], P1[0] - P0[0], P1[1] - P0[1]); ctx.clip(); ctx.globalAlpha = .26 * k; ctx.globalCompositeOperation = 'screen';
  const F = toS(v, opt.at); ctx.translate(-150 * v.k, -10 * v.k); ctx.filter = 'blur(2px)'; ctx.drawImage(rB, 0, 0); ctx.restore(); }
// отражение в стекле окна (#319): герой в анфас (как его видит стекло), полупрозрачно, в пределах стекла; k 0..1 — проступает
let rF = null;
function reflectFront(ctx, v, t, T, opt, k) { if (k <= .01) return; const [x0, y0, x1, y1] = AL.CFG.glass, P0 = toS(v, [x0, y0]), P1 = toS(v, [x1, y1]);
  if (!rF) { rF = document.createElement('canvas'); rF.width = W; rF.height = H; } const x = rF.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, W, H);
  person(x, v, t, T, opt);
  ctx.save(); ctx.beginPath(); ctx.rect(P0[0], P0[1], P1[0] - P0[0], P1[1] - P0[1]); ctx.clip(); ctx.globalAlpha = .5 * k; ctx.filter = 'blur(1.5px)'; ctx.drawImage(rF, 0, 0);
  ctx.globalAlpha = .18 * k; ctx.globalCompositeOperation = 'screen'; ctx.drawImage(rF, 0, 0); ctx.restore(); }
// телефон крупно в правой руке (вставка #322): C — центр телефона (экран), sc — масштаб, screen(q, w, h) — экран, swipe 0..1 — большой палец ведёт вверх
function phoneInHand(ctx, C, sc, screen, swipe = 0) { const w = 330 * sc, h = 640 * sc, x0 = C[0] - w / 2, y0 = C[1] - h / 2, ink = '#141014';
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.strokeStyle = '#5c5c64'; ctx.lineWidth = 150 * sc; ctx.beginPath(); ctx.moveTo(C[0] + 560 * sc, C[1] + 700 * sc); ctx.lineTo(C[0] + 230 * sc, C[1] + 400 * sc); ctx.stroke();   // рукав свитера (серый, тень)
  ctx.strokeStyle = '#8a8a92'; ctx.lineWidth = 132 * sc; ctx.stroke(); ctx.strokeStyle = 'rgba(255,255,255,.08)'; ctx.lineWidth = 6 * sc; for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(C[0] + 560 * sc + i * 22 * sc, C[1] + 700 * sc - i * 20 * sc); ctx.lineTo(C[0] + 300 * sc + i * 22 * sc, C[1] + 460 * sc - i * 20 * sc); ctx.stroke(); }
  ctx.strokeStyle = '#6e6e76'; ctx.lineWidth = 140 * sc; ctx.beginPath(); ctx.moveTo(C[0] + 262 * sc, C[1] + 430 * sc); ctx.lineTo(C[0] + 228 * sc, C[1] + 398 * sc); ctx.stroke();   // манжета
  ctx.fillStyle = ink; ctx.beginPath(); ctx.ellipse(C[0] + 150 * sc, C[1] + 220 * sc, 120 * sc, 170 * sc, -.5, 0, 7); ctx.fill();   // ладонь за телефоном
  ctx.beginPath(); ctx.moveTo(C[0] + 200 * sc, C[1] + 360 * sc); ctx.lineTo(C[0] + 250 * sc, C[1] + 420 * sc); ctx.lineWidth = 120 * sc; ctx.strokeStyle = ink; ctx.stroke();   // запястье
  ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.beginPath(); ctx.roundRect(x0 + 14 * sc, y0 + 18 * sc, w, h, 38 * sc); ctx.fill();
  ctx.fillStyle = '#16161c'; ctx.beginPath(); ctx.roundRect(x0, y0, w, h, 38 * sc); ctx.fill(); ctx.lineWidth = 6 * sc; ctx.strokeStyle = ink; ctx.stroke();
  ctx.save(); ctx.beginPath(); ctx.roundRect(x0 + 16 * sc, y0 + 40 * sc, w - 32 * sc, h - 80 * sc, 10 * sc); ctx.clip(); ctx.translate(x0 + 16 * sc, y0 + 40 * sc); screen(ctx, w - 32 * sc, h - 80 * sc); ctx.restore();
  ctx.fillStyle = ink; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.ellipse(x0 + 4 * sc, C[1] + (40 + i * 62) * sc, 30 * sc, 27 * sc, 0, 0, 7); ctx.fill(); }   // кончики пальцев на левой кромке
  ctx.strokeStyle = 'rgba(255,214,150,.35)'; ctx.lineWidth = 4 * sc; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(x0 + 4 * sc, C[1] + (40 + i * 62) * sc, 20 * sc, 3.6, 4.6); ctx.stroke(); }
  const th = [C[0] + w / 2 + 4 * sc, C[1] + (150 - 130 * swipe) * sc];                                                                 // большой палец на правой кромке (листает)
  ctx.strokeStyle = ink; ctx.lineWidth = 46 * sc; ctx.beginPath(); ctx.moveTo(C[0] + 215 * sc, C[1] + 300 * sc); ctx.quadraticCurveTo(C[0] + w / 2 + 20 * sc, th[1] + 120 * sc, th[0], th[1]); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,214,150,.35)'; ctx.lineWidth = 5 * sc; ctx.beginPath(); ctx.moveTo(C[0] + 190 * sc, C[1] + 270 * sc); ctx.quadraticCurveTo(C[0] + w / 2 + 2 * sc, th[1] + 110 * sc, th[0] - 14 * sc, th[1] - 6 * sc); ctx.stroke();
  ctx.restore(); A.track(ctx, 'phone', C, 'held'); }
// календарь (#322): scroll — листание месяцев, k — дата SOMEDAY встаёт, hl — подсветка
const MONTHS = ['NOV 2026', 'DEC 2026', 'JAN 2027', 'FEB 2027', 'MAR 2027', 'APR 2027', 'MAY 2027', 'JUN 2027'];
const calScreen2 = (k, scroll, hl) => (q, w, h) => { q.fillStyle = '#f4f4f6'; q.fillRect(0, 0, w, h); q.fillStyle = '#c8312b'; q.fillRect(0, 0, w, h * .12); q.fillStyle = '#fff'; q.font = `800 ${Math.round(w * .1)}px sans-serif`; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText('CALENDAR', w / 2, h * .06);
  const i0 = Math.floor(scroll), fr = scroll - i0; q.save(); q.beginPath(); q.rect(0, h * .12, w, h * .88); q.clip();
  for (let j = 0; j < 3; j++) { const mi = Math.min(MONTHS.length - 1, i0 + j), y = h * (.14 + j * .42 - fr * .42); q.fillStyle = '#1a2a4a'; q.font = `900 ${Math.round(w * .1)}px sans-serif`; q.textAlign = 'left'; q.fillText(MONTHS[mi], w * .08, y + h * .04);
    q.fillStyle = '#c4c8d0'; for (let r = 0; r < 4; r++) for (let c2 = 0; c2 < 5; c2++) q.fillRect(w * (.08 + c2 * .17), y + h * (.09 + r * .07), w * .13, h * .05); }
  q.restore();
  if (k > 0) { q.globalAlpha = Math.min(1, k * 2); q.fillStyle = '#ffffff'; q.strokeStyle = hl > 0 ? '#2a8af0' : '#1a6ad0'; q.lineWidth = w * (.02 + .015 * hl); q.beginPath(); q.roundRect(w * .06, h * .52, w * .88, h * .3, w * .05); q.fill(); q.stroke();
    q.fillStyle = '#1a2a4a'; q.textAlign = 'center'; q.font = `900 ${Math.round(w * .2)}px sans-serif`; q.fillText('SOMEDAY', w / 2, h * .63, w * .82); q.fillStyle = '#4a5262'; q.font = `800 ${Math.round(w * .09)}px sans-serif`; q.fillText('OpenAI — go public?', w / 2, h * .74, w * .82); q.globalAlpha = 1; } };
// кулак с латунным ключом (вставка #298): C — центр кулака, sq 0..1 — сжатие, sw — качание бирки
function fistKey(ctx, C, sc, sq, sw) { const [x, y] = C, ink = '#141014', k = sc; ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.strokeStyle = '#3e1820'; ctx.lineWidth = 200 * k; ctx.beginPath(); ctx.moveTo(x - 640 * k, y + 620 * k); ctx.lineTo(x - 150 * k, y + 150 * k); ctx.stroke();   // рукав жакета
  ctx.strokeStyle = '#7a3440'; ctx.lineWidth = 182 * k; ctx.stroke(); ctx.strokeStyle = 'rgba(255,200,170,.12)'; ctx.lineWidth = 30 * k; ctx.beginPath(); ctx.moveTo(x - 600 * k, y + 520 * k); ctx.lineTo(x - 200 * k, y + 110 * k); ctx.stroke();
  ctx.strokeStyle = '#f4ece4'; ctx.lineWidth = 150 * k; ctx.beginPath(); ctx.moveTo(x - 175 * k, y + 175 * k); ctx.lineTo(x - 135 * k, y + 135 * k); ctx.stroke();     // манжета блузки
  PR.brassKey(ctx, x + 10 * k, y - 10 * k, .95 * k, -1.0);                                                                                                       // ключ: головка в кулаке, стержень вверх-вправо
  ctx.strokeStyle = '#c8c8d0'; ctx.lineWidth = 7 * k; ctx.beginPath(); ctx.arc(x + 40 * k, y + 108 * k, 26 * k, 0, 7); ctx.stroke();                         // кольцо под кулаком
  controlTag(ctx, x + 40 * k, y + 128 * k, 2.6 * k, sw);
  ctx.fillStyle = ink; ctx.beginPath(); ctx.ellipse(x - 30 * k, y + 20 * k, 128 * k, 112 * k, -.3, 0, 7); ctx.fill();                                        // ладонь
  for (let i = 0; i < 4; i++) { const fy = y - 66 * k + i * 46 * k * (1 - .1 * sq), fx = x + (58 - 22 * sq - Math.abs(i - 1.5) * 6) * k;   // ревью 3 #298: ход пальцев заметнее                         // пальцы, обхватившие головку
    ctx.beginPath(); ctx.ellipse(fx, fy, 66 * k, 27 * k, .08, 0, 7); ctx.fill(); ctx.strokeStyle = 'rgba(255,214,150,.4)'; ctx.lineWidth = 5 * k; ctx.beginPath(); ctx.ellipse(fx, fy, 56 * k, 18 * k, .08, 3.5, 4.9); ctx.stroke();
    ctx.strokeStyle = 'rgba(0,0,0,.6)'; ctx.lineWidth = 3 * k; ctx.beginPath(); ctx.moveTo(fx + 30 * k, fy - 12 * k); ctx.lineTo(fx + 44 * k, fy + 12 * k); ctx.stroke(); }
  ctx.strokeStyle = ink; ctx.lineWidth = 52 * k; ctx.beginPath(); ctx.moveTo(x - 120 * k, y - 10 * k); ctx.quadraticCurveTo(x - 40 * k, y - 100 * k, x + 50 * k - 16 * sq * k, y - 92 * k); ctx.stroke();   // большой палец поверх
  ctx.strokeStyle = 'rgba(255,214,150,.4)'; ctx.lineWidth = 6 * k; ctx.beginPath(); ctx.moveTo(x - 110 * k, y - 30 * k); ctx.quadraticCurveTo(x - 40 * k, y - 112 * k, x + 40 * k, y - 106 * k); ctx.stroke();
  ctx.restore(); A.track(ctx, 'key', C, 'held'); }
// снимок Дарио и Даниэлы (#293): рисуется один раз в буфер (x2) — статичен
let P293 = null; function photo293(w, h) { if (P293) return P293; const c = document.createElement('canvas'); c.width = w * 2; c.height = h * 2; const q = c.getContext('2d'); q.scale(2, 2); q.beginPath(); q.rect(0, 0, w, h); q.clip(); PB.boardPhoto({ kind: 'photo', who: 'amodeis' }).draw(q, w, h); return (P293 = c); }
// рисунок через буфер с прозрачностью (растворение вида героя, #324)
let rX = null;
function blendDraw(ctx, fn, a) { if (a <= .01) return; if (!rX) { rX = document.createElement('canvas'); rX.width = W; rX.height = H; } const x = rX.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, W, H);
  const m = ctx.getTransform(); x.setTransform(m); fn(x); ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = a; ctx.drawImage(rX, 0, 0); ctx.restore(); }
// табличка-надпись сплита (событие «надпись TWO EXITS») — на тёмной подложке по центру сверху
function tagPlate(ctx, text) { ctx.save(); ctx.font = "800 84px 'Courier New', monospace"; const w = ctx.measureText(text).width + 90; ctx.fillStyle = 'rgba(8,6,12,.85)'; ctx.beginPath(); ctx.roundRect(W / 2 - w / 2, 36, w, 124, 12); ctx.fill();   // ревью 2 #325: крупно
  ctx.fillStyle = 'rgba(242,169,78,.95)'; ctx.fillRect(W / 2 - w / 2, 36, 10, 124); ctx.fillStyle = '#f1e6cc'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, W / 2 + 5, 100); ctx.restore(); }
// экран Claude в телефоне (k — загорается)
const claudeScreen = k => (q, w, h) => { q.fillStyle = `rgb(${Math.round(30 + 216 * k)},${Math.round(26 + 206 * k)},${Math.round(22 + 192 * k)})`; q.fillRect(0, 0, w, h); q.fillStyle = `rgba(214,120,70,${(.3 + .7 * k).toFixed(2)})`; q.beginPath(); q.arc(w / 2, h * .32, w * .22, 0, 7); q.fill();
  q.fillStyle = k > .5 ? '#3a2418' : '#f2e6d8'; q.font = `800 ${Math.round(w * .14)}px sans-serif`; q.textAlign = 'center'; q.fillText('Claude', w / 2, h * .62); q.fillStyle = k > .5 ? 'rgba(58,36,24,.35)' : 'rgba(242,230,216,.4)'; for (let i = 0; i < 3; i++) q.fillRect(w * .15, h * (.72 + i * .07), w * .7, h * .025); };
// дверь на переднем плане у края кадра (sd −1 — слева, 1 — справа): close 0..1 — створка закрывается, щель света гаснет
function door(ctx, sd, close) { const x0 = sd < 0 ? 0 : W, fr = 46, gapMax = 210, gap = gapMax * (1 - close), leafW = 300;
  ctx.save(); if (sd > 0) { ctx.translate(W, 0); ctx.scale(-1, 1); }
  if (gap > 1) { ctx.save(); ctx.globalCompositeOperation = 'screen'; const g = ctx.createLinearGradient(fr, 0, fr + 900, 0); g.addColorStop(0, `rgba(255,236,190,${(.5 * gap / gapMax).toFixed(3)})`); g.addColorStop(1, 'rgba(255,236,190,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(fr, H * .9); ctx.lineTo(fr + gap, H * .9); ctx.lineTo(fr + gap + 900, H); ctx.lineTo(fr, H); ctx.closePath(); ctx.fill(); ctx.fillStyle = `rgba(255,244,214,${(.85 * gap / gapMax).toFixed(3)})`; ctx.fillRect(fr, 0, gap, H * .9); ctx.restore(); }
  ctx.fillStyle = '#2a1c16'; ctx.fillRect(0, 0, fr, H); ctx.strokeStyle = '#0c0808'; ctx.lineWidth = 4; ctx.strokeRect(0, 0, fr, H);                    // косяк
  // ревью 2 #326: створка на петлях у косяка в перспективе — открытая видна ребром (узкая трапеция), закрываясь, разворачивается к нам; филёнки и ручка
  const lx = fr + gap, lw = Math.max(18, leafW * close + 18 * (1 - close)), sk = (1 - close) * H * .06, x1 = lx + lw;
  const leaf = () => { ctx.beginPath(); ctx.moveTo(lx, 0); ctx.lineTo(x1, sk); ctx.lineTo(x1, H * .9 - sk * .6); ctx.lineTo(lx, H * .9); ctx.closePath(); };
  leaf(); ctx.fillStyle = '#4a3226'; ctx.fill(); ctx.stroke();
  if (lw > 60) { ctx.strokeStyle = 'rgba(0,0,0,.45)'; ctx.lineWidth = 5; const p = (u, v) => [lerp(lx, x1, u), lerp(lerp(0, sk, u), lerp(H * .9, H * .9 - sk * .6, u), v)];
    for (const [v0, v1] of [[.08, .44], [.52, .92]]) { const a = p(.18, v0), b = p(.82, v0), c = p(.82, v1), d = p(.18, v1); ctx.beginPath(); ctx.moveTo(...a); ctx.lineTo(...b); ctx.lineTo(...c); ctx.lineTo(...d); ctx.closePath(); ctx.stroke(); }
    ctx.fillStyle = 'rgba(255,220,170,.10)'; ctx.fillRect(lx + 4, 4, 10, H * .9 - 8); }
  ctx.fillStyle = '#2a1c16'; for (const y of [H * .12, H * .78]) ctx.fillRect(lx - 6, y, 14, 46);                                                      // петли
  if (close > .3) { ctx.fillStyle = '#c9a54a'; ctx.beginPath(); ctx.arc(x1 - 30, H * .5 - sk * .2, 11, 0, 7); ctx.fill(); ctx.strokeStyle = '#141014'; ctx.lineWidth = 3; ctx.stroke(); }
  ctx.restore(); }
// комья земли от штыка (на подъёме)
function clods(c, v, dd, f, fc, t) { if (dd.lift < .2) return; for (let i = 0; i < 4; i++) { const q = dd.lift, P = toS(v, [dd.G[0] + fc * (20 + i * 18) * f * 4 * q, dd.G[1] - (60 + i * 25) * f * 3 * q]);
  c.fillStyle = '#8a6a3a'; c.beginPath(); c.arc(P[0], P[1], (6 + i % 2 * 3) * v.k * f * 3, 0, 7); c.fill(); } }
export const OVER = {
};
// надписи — на самих вещах (стул RESERVED, связка COLOSSUS, бирка CONTROL, чек RENT, лупа, экран-задник, календарь телефона, газета, уведомление, листы, штампы)
export const SKIP_PROPS = { "7|He's the landlord.": /COLOSSUS/, '7|The founders keep control.': /CONTROL/, '7|DANIELA: The one who called us evil?': /RENT/, '7|No one set off his evil detector.': /EVIL|OK/,
  '7|INTERVIEWER: Just like that?': /MONTHS/, '7|OpenAI, he says, will go public "at some point."': /SOMEDAY/, '7|In a gold rush, the miners make the headlines.': /GOLD/, "7|So here's the last question.": /PAYMENT/,
  "7|So that's the trade.": /TWO EXITS/, "7|At the opening trade, each sibling's stake was": /26B/, '7|Amazon and Google own almost thirty percent': /AMAZON|GOOGLE|30/, '7|But their shares come with no votes.': /NO VOTE/,
  "7|His money from Anthropic doesn't come from its": /RENT/, '7|And he expects them to want ten more gigawatts.': /GIGAWATTS|CONFIRMED/, "7|Ninety days' notice": /90|2027/,
  '7|Anthropic has promised to spend about nine hundred': /BILLION|COMPUTE/, '7|To Google. To Amazon.': /GOOGLE|AMAZON|MICROSOFT|SPACEX/, "7|And here's the part most headlines missed.": /COMPUTE/, '7|The Amodeis, for one.': /DARIO/ };
export const FLASH = {};
export const LAMP = { '7|What happens to one of the most valuable AI': true };
