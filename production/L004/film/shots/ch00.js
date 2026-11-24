// film/shots/ch00.js — постановка гл. 0 «Hook» L004 (ведущий). Ключ плана — 'глава|начало текста' (film/keys.js), рисовальщик x => {...}:
// x = { ctx, s, t, d, T, cam, camAt, solo, API }. Время событий — только слова (W_ с запасным = s.ev/s.snap). Помощники — shots/lib.js (общие),
// локации — staging/*.js. Сквозные образы: штамп NO, THANKS (lib.noThanks/stampStrike), график INTC (lib.intc), стикер INTEL INSIDE.
// Список обещаний хука (#21–#28, «1/6…6/6»): каждый пункт — СНИМОК (кадр застывает в белой рамке) и рука CEO Intel бьёт по нему штампом.
// Подписи нижней трети и места — ядро; всё, что в «КАПСЕ» события, нарисовано в кадре (SKIP_PROPS).
import { W_ } from './common.js';
import { freezeFrame } from './common.js';
import { clamp, lerp, E, W, H, toS, camView, glowSpot, soft, person, A, INK, RED, BLUE, NV, CREAM, FONT, MONO, hero, preload, scene, drift, at, off, headP, chestP, waistP,
  pop, ez, drop, wob, txt, plaque, paper, envelope, folder, noThanks, stampMark, stampStrike, stampTool, handsetHeld, handsetAt2, intc, insideSticker, bubble, bigNum, billAt, coinAt, night, streak,
  fgPlate, fgItem, skipAll, hash01, armsOver, SERIF, INTC, bounce } from './lib.js';
import { templates as TPL, mapProjection } from 'engine';
import { REGIONS } from '../../../../engine/src/templates/mapData.js';
import * as KT from '../staging/kitchen.js';
import * as CEO from '../staging/intel_ceo.js';
import * as AP from '../staging/apple11.js';
import * as TR from '../staging/trading.js';
import * as IB from '../staging/intel.js';
import * as OA from '../staging/openai17.js';
import * as FAB from '../staging/intel_fab.js';
import * as WW from '../staging/wwdc.js';
import * as OV from '../staging/oval.js';
import * as PC from '../staging/pcstore.js';
preload(KT, CEO, AP, TR, IB, OA, FAB, WW, OV, PC);

const C = { get VIEW() { return hero('viewer'); }, get OT() { return hero('otellini'); }, get JOBS() { return hero('jobs06'); }, get SAM() { return hero('uncleSam'); },
  get TRD() { return hero('trader'); }, get TRD2() { return hero('trader2'); }, get BOARD() { return hero('intelBoard'); }, get COOK() { return hero('cook'); },
  get BG0() { return hero('boardBg', 0); }, get BG3() { return hero('boardBg', 3); } };

// ---------------------------------------------------------------- общие помощники гл. 0 (и гл. 1–3: импортируют отсюда) ----------------------------------------------------------------
// экран телефона зрителя: график INTC
export const intcScreen = (kind = 'весь', u = 1) => (x, w, h) => { x.fillStyle = '#0b1220'; x.fillRect(0, 0, w, h); x.fillStyle = '#1a2840'; x.fillRect(0, 0, w, h * .14);
  txt(x, 'INTC', w * .3, h * .07, h * .09, CREAM, { max: w * .5 }); intc(x, w * .06, h * .22, w * .88, h * .6, kind, u, { lw: Math.max(1.5, w * .05), grid: false }); };
// кабинет CEO Intel 2006 — вечер: тёплая лампа на столе (плейт: лампа справа), комната притемнена (постоянно — кадр не «мигает»)
export const LAMP_P = [1268, 412], LAMP_POOL = [1180, 590, 260];
export function ceoEvening(ctx, v, on = 1, room = .14) { night(ctx, room, '30,26,60');   // ночь — у плейта ядра (night: true); здесь лёгкая тень комнаты
  A.lamp(ctx, v, { P: LAMP_P, r: 300, on, pool: LAMP_POOL, room: 0 }); }   // ревью 1 (S6): лампа только светит пятном, комнату не темнит/не светлит
// Отеллини за столом CEO (сиденье desk): руки на столе; o — поверх
export const OT_SEAT = { at: [970, 612], fs: .56, pin: 'seat' };   // сиденье desk (575, .5) ближе к столу и крупнее: кисти дотягиваются до столешницы
export const otDesk = (o = {}) => ({ C: C.OT, ...OT_SEAT, view: 'front', facing: 1, pose: { legs: [] }, keys: [[0, 'calm']], light: [.6, -.8],
  L: { k: 1, to: [885, 592] }, R: { k: 1, to: [1055, 592] }, ...o });
// стол CEO: маска разметки (desk) закрывает и столешницу — кисти и бумаги на столе пропадали; вместо неё — только фасад стола (ниже 602),
// сидящий рисуется перед столешницей, низ туловища уходит за фасад. Кадр: scene(x, CEO.L, v, { hide: ['desk'], items: [deskFront(v), …] })
export const DESK_FRONT = [[389, 602], [1536, 602], [1536, 640], [1507, 640], [1507, 816], [413, 816], [413, 640], [389, 640]];
export const deskFront = v => fgItem(CEO.L, 'deskFront', [DESK_FRONT], 900, v);
// ухо сидящего (плейт): side -1 — левое (экран слева)
export const earOf = (S, side = -1) => [S.at[0] + side * 118 * S.fs, S.at[1] - 418 * S.fs];
// бумаги на столе CEO (плоскость desktop — узкая полоска столешницы: лист рисуем экранным четырёхугольником по 2 точкам плейта)
export function deskSheet(ctx, v, P, w, draw, a = 0, sy = .42) { const S = toS(v, P), ww = w * v.k; ctx.save(); ctx.translate(S[0], S[1]); ctx.scale(1, sy); ctx.rotate(a);
  ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.fillRect(-ww / 2 + 4, -ww * .65 + 6, ww, ww * 1.3); ctx.fillStyle = '#f4efe2'; ctx.fillRect(-ww / 2, -ww * .65, ww, ww * 1.3); ctx.lineWidth = 2; ctx.strokeStyle = INK; ctx.strokeRect(-ww / 2, -ww * .65, ww, ww * 1.3);
  ctx.translate(-ww / 2, -ww * .65); if (draw) draw(ctx, ww, ww * 1.3); ctx.restore(); }
// метка пункта списка хука «N/6» (угол кадра, как наклейка на снимке)
export function listTag(ctx, n, u) { if (u <= 0) return; const k = E.outBack(clamp(u / .25)); ctx.save(); ctx.translate(150, 150); ctx.rotate(-.06); ctx.scale(k, k);
  ctx.fillStyle = 'rgba(0,0,0,.4)'; ctx.fillRect(-92, -58, 196, 128); ctx.fillStyle = '#f2ead6'; ctx.fillRect(-98, -66, 196, 128); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.strokeRect(-98, -66, 196, 128);
  ctx.fillStyle = RED; ctx.fillRect(-98, -66, 196, 22); txt(ctx, `${n}/6`, 0, 6, 74, INK, { font: MONO, wt: 900 }); ctx.restore(); }
// пункт списка хука: кадр застывает снимком (белая рамка) на слове tw, рука CEO бьёт NO, THANKS в точку P (экран)
export function snapStamp(x, tw, P, o = {}) { const { ctx, t } = x, u = t - tw + .12; freezeFrame(ctx, u > 0 ? 1 : 0);
  stampStrike(ctx, t, { C: o.C || C.OT, at: P, t0: tw, k: o.k || 2.6, side: o.side ?? 1, w: o.w || 520, a: o.a ?? -.1 }); }
// дядя Сэм с ключом, ходьба и т.п. — в главах
const bagsUnder = (ctx, out, k = 1) => { const r = 134 * out.s, [hx, hy] = out.head; ctx.save(); ctx.strokeStyle = `rgba(80,50,70,${.55 * k})`; ctx.lineWidth = Math.max(2, r * .045); ctx.lineCap = 'round';
  for (const dx of [-.34, .3]) { ctx.beginPath(); ctx.arc(hx + dx * r, hy + r * .2, r * .17, Math.PI * .15, Math.PI * .85); ctx.stroke(); } ctx.restore(); };

// ---------- L17 биржа: табло INTC/NVDA под кольцом тикера (плейт), мониторы трейдеров ----------
export const TICKER = [[700, 168], [1340, 158], [1340, 250], [700, 260]];
export function tickerBoard(ctx, v, o = {}) {   // o = { sym, text, red 0..1, green 0..1, gray }
  A.quad(ctx, v, TICKER, 640, 90, (x, w, h) => { x.fillStyle = '#0a0d12'; x.fillRect(0, 0, w, h); x.lineWidth = 4; x.strokeStyle = '#2a3040'; x.strokeRect(2, 2, w - 4, h - 4);
    const col = o.gray ? '#8a8a90' : o.red > .5 ? '#ff4a3a' : o.green > .5 ? '#5aff7a' : '#e8e2c8';
    if (o.red) { x.fillStyle = `rgba(200,30,20,${.35 * o.red})`; x.fillRect(0, 0, w, h); } if (o.green) { x.fillStyle = `rgba(30,170,60,${.35 * o.green})`; x.fillRect(0, 0, w, h); }
    x.shadowColor = col; x.shadowBlur = o.gray ? 0 : 10; txt(x, o.sym || 'INTC', 90, h / 2, 50, col, { font: MONO }); txt(x, o.text || '', w * .64, h / 2, o.size || 50, col, { font: MONO, max: w * .62 }); },
    { glow: o.red > .5 ? '255,60,40' : o.green > .5 ? '80,255,120' : null, glowA: .25 });
}
export const MONITORS = [[[105, 505], [268, 505], [268, 605], [105, 605]], [[278, 508], [420, 508], [420, 600], [278, 600]], [[105, 612], [265, 612], [265, 712], [105, 712]], [[278, 612], [420, 612], [420, 700], [278, 700]],
  [[1617, 515], [1760, 515], [1760, 605], [1617, 605]], [[1768, 505], [1910, 505], [1910, 600], [1768, 600]], [[1617, 612], [1760, 612], [1760, 705], [1617, 705]], [[1768, 610], [1910, 610], [1910, 700], [1768, 700]]];
// мониторы трейдеров краснеют/зеленеют волной: k — 0..1 (доля перекрашенных), col 'red'|'green'
export function monitors(ctx, v, k, col = 'red') { MONITORS.forEach((Q, i) => { const u = clamp(k * MONITORS.length - (i % 4) * .6 - (i > 3 ? .3 : 0)); if (u <= 0) return;
  A.quad(ctx, v, Q, 160, 100, (x, w, h) => { x.globalAlpha = u; x.fillStyle = col === 'red' ? '#3a0c0e' : '#0c3a18'; x.fillRect(0, 0, w, h);
    intc(x, w * .08, h * .12, w * .84, h * .76, col === 'red' ? [[0, .8], [.3, .7], [.5, .75], [.7, .3], [1, .12]] : [[0, .15], [.4, .35], [.7, .5], [1, .9]], 1, { col: '#5aff7a', crash: '#ff4a3a', lw: 4, grid: false, dot: false }); }, { glow: col === 'red' ? '255,60,40' : '80,255,120', glowA: .2 * u }); }); }

// ---------- L05 кухня: зритель ----------
const VS = KT.L.stand('viewer');            // [960, 960]
export const viewer = (o = {}) => ({ C: C.VIEW, ...VS, view: 'front', facing: 1, keys: [[0, 'neutral']], sp: '', light: [.5, -1], ...o });

// ================================================================ ХУК (ревью 1, 2026-11-24): шаблоны ядра #1, #4, #6–#9, #11, #12, #20, #23, #26, #29 — своя постановка ================================================================
// Правило хука (raw/research/2026-11-24-toples-delivery-study.md, разд. 1, 6): с первого кадра в кадре что-то движется, герой не позже 3–5 с, каждая цифра считается/впечатывается
// ровно на своём слове, загадка «что за график?» — шуточные догадки картинкой.
const V0 = { cx: W / 2, cy: H / 2, k: 1 };
// сквозной график INTC (та же форма INTC['весь'], что lib.intc), сглаженный: [u, v, обвал?]
const CURVE = (() => { const P = INTC['весь'], out = [];
  for (let i = 0; i < P.length - 1; i++) { const a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(P.length - 1, i + 2)];
    for (let k = 0; k < 14; k++) { const u = k / 14, cr = (p0, p1, p2, p3) => .5 * (2 * p1 + (-p0 + p2) * u + (2 * p0 - 5 * p1 + 4 * p2 - p3) * u * u + (-p0 + 3 * p1 - 3 * p2 + p3) * u * u * u);
      out.push([cr(a[0], b[0], c[0], d[0]), cr(a[1], b[1], c[1], d[1]), false]); } }
  out.push([P[P.length - 1][0], P[P.length - 1][1], false]); const pk = out.reduce((m, p, i) => (p[1] > out[m][1] ? i : m), 0); out.forEach((p, i) => { p[2] = i > pk; }); return out; })();   // красным — всё после пика
const CUM = CURVE.reduce((a, p, i) => (a.push(i ? a[i - 1] + Math.hypot(p[0] - CURVE[i - 1][0], (p[1] - CURVE[i - 1][1]) * .55) : 0), a), []), CLEN = CUM[CUM.length - 1];
const PEAK_I = CURVE.reduce((m, p, i) => (p[1] > CURVE[m][1] ? i : m), 0), U_PEAK = CUM[PEAK_I] / CLEN;
const priceOf = v => 20 + (v - .12) / .74 * 121;                         // доля высоты -> $ (дно ≈ $20, пик $140.94)
// график в прямоугольнике X, Y, w, h: u — доля нарисованного; o = { tag — цена у головы, axis — цены по оси, lw, upTo — только до пика }
export function hookChart(c, X, Y, w, h, u, o = {}) {
  const px = p => [X + w * (.11 + p[0] * .86), Y + h - (.08 + p[1] * .95) * h], lw = o.lw || h * .022;
  c.save();
  if (o.axis !== false) for (const pr of [20, 60, 100, 140]) { const y = px([0, .12 + (pr - 20) / 121 * .74])[1];
    c.strokeStyle = 'rgba(160,190,255,.16)'; c.lineWidth = Math.max(1.5, h * .004); c.setLineDash([h * .02, h * .02]); c.beginPath(); c.moveTo(X + w * .1, y); c.lineTo(X + w * .98, y); c.stroke(); c.setLineDash([]);
    txt(c, '$' + pr, X + w * .015, y, h * .055, 'rgba(220,230,255,.75)', { align: 'left', font: MONO, wt: 700 }); }
  let left = clamp(u) * CLEN, head = px(CURVE[0]), hv = CURVE[0][1];
  c.lineJoin = 'round'; c.lineCap = 'round';
  for (const crash of [false, true]) { c.beginPath(); let on = false, rem = clamp(u) * CLEN;
    for (let i = 1; i < CURVE.length && rem > 0; i++) { const seg = CUM[i] - CUM[i - 1], k = Math.min(1, rem / seg); rem -= seg; if (CURVE[i][2] !== crash) { on = false; continue; }
      const A0 = px(CURVE[i - 1]), B = px([lerp(CURVE[i - 1][0], CURVE[i][0], k), lerp(CURVE[i - 1][1], CURVE[i][1], k)]); if (!on) c.moveTo(...A0); c.lineTo(...B); on = true; }
    const col = crash ? '#ff4a3a' : '#5aff7a'; c.shadowColor = col; c.shadowBlur = lw * 2.2; c.strokeStyle = col; c.lineWidth = lw; c.stroke(); c.shadowBlur = 0; }
  for (let i = 1; i < CURVE.length && left > 0; i++) { const seg = CUM[i] - CUM[i - 1], k = Math.min(1, left / seg); left -= seg; hv = lerp(CURVE[i - 1][1], CURVE[i][1], k); head = px([lerp(CURVE[i - 1][0], CURVE[i][0], k), hv]); }
  if (u > 0) { c.fillStyle = '#fff'; c.shadowColor = '#fff'; c.shadowBlur = lw * 2; c.beginPath(); c.arc(head[0], head[1], lw * 1.05, 0, 7); c.fill(); c.shadowBlur = 0; }
  if (o.tag && u > 0) { const s = '$' + Math.floor(Math.min(140.94, priceOf(hv))), fz = h * .07; c.font = `800 ${fz}px ${MONO}`; const tw = c.measureText(s).width + fz * .8, bx = Math.min(head[0] + lw * 2, X + w - tw - 8), by = head[1] - fz * 1.6;
    c.fillStyle = 'rgba(8,10,18,.85)'; c.beginPath(); c.roundRect(bx, by, tw, fz * 1.3, fz * .25); c.fill(); c.strokeStyle = hv < .5 && u > U_PEAK ? '#ff4a3a' : '#5aff7a'; c.lineWidth = 3; c.stroke();
    txt(c, s, bx + tw / 2, by + fz * .67, fz, '#fff', { font: MONO, wt: 800 }); }
  c.restore(); return { head, peak: px(CURVE[PEAK_I]), end: px(CURVE[CURVE.length - 1]) };
}
// экран телефона с графиком: шапка (тикер / «???»), график
function chartScreen(c, w, h, u, o = {}) { c.fillStyle = '#0b1220'; c.fillRect(0, 0, w, h); c.fillStyle = '#131d33'; c.fillRect(0, 0, w, h * .13);
  txt(c, o.ticker || '???', w * .04, h * .066, h * .075, o.tickCol || '#ffd27a', { align: 'left', font: MONO, wt: 800 });
  txt(c, '1Y', w * .9, h * .066, h * .06, 'rgba(220,230,255,.7)', { font: MONO, wt: 700 }); c.fillStyle = '#ff4a3a'; c.beginPath(); c.arc(w * .95, h * .066, h * .016, 0, 7); c.fill();
  return hookChart(c, 0, h * .15, w, h * .83, u, { tag: o.tag, lw: o.lw }); }
// телефон экраном к нам (альбомно): центр, размер, рисунок экрана draw(c, w, h) -> возвращает экранный прямоугольник
function phoneFrame(c, cx, cy, w, h, draw) { c.save(); c.translate(cx, cy);
  c.fillStyle = 'rgba(0,0,0,.45)'; c.beginPath(); c.roundRect(-w / 2 + 20, -h / 2 + 28, w, h, h * .09); c.fill();
  c.fillStyle = '#17171d'; c.beginPath(); c.roundRect(-w / 2, -h / 2, w, h, h * .09); c.fill(); c.lineWidth = 8; c.strokeStyle = INK; c.stroke();
  c.strokeStyle = 'rgba(255,255,255,.12)'; c.lineWidth = 4; c.beginPath(); c.roundRect(-w / 2 + 9, -h / 2 + 9, w - 18, h - 18, h * .08); c.stroke();
  const m = h * .055, sx = -w / 2 + m + h * .05, sy = -h / 2 + m, sw = w - 2 * m - h * .1, sh = h - 2 * m; let r = null;
  c.save(); c.beginPath(); c.roundRect(sx, sy, sw, sh, h * .035); c.clip(); c.translate(sx, sy); r = draw(c, sw, sh);
  const g = c.createLinearGradient(0, 0, sw, sh); g.addColorStop(0, 'rgba(255,255,255,.07)'); g.addColorStop(.4, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, sw, sh); c.restore();
  c.fillStyle = '#05050a'; c.beginPath(); c.arc(-w / 2 + m * .55 + h * .025, 0, h * .016, 0, 7); c.fill(); c.restore();
  return { x: cx + sx, y: cy + sy, w: sw, h: sh, r }; }
// руки зрителя держат телефон за края (рукава худи от нижних углов кадра)
function phoneHands(c, cx, cy, w, h) { const y = cy + h * .2;
  A.insertArm(c, { C: C.VIEW, sh: [cx - w / 2 - 60, H + 520], hand: [cx - w / 2 + 30, y], k: 4.2, grip: 'pinch', side: -1 });
  A.insertArm(c, { C: C.VIEW, sh: [cx + w / 2 + 60, H + 520], hand: [cx + w / 2 - 30, y + 20], k: 4.2, grip: 'pinch', side: 1 }); }
// тёмная «сцена» шаблонов-цифр: стена, пол, пятно света (как T-number ядра, но с движением в кадре)
function darkStage(c, t, o = {}) { const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, o.top || '#1a1f30'); g.addColorStop(.74, o.mid || '#0d0f18'); g.addColorStop(.74, '#1c130e'); g.addColorStop(1, '#0c0806');
  c.fillStyle = g; c.fillRect(0, 0, W, H); const s = c.createRadialGradient(W / 2, H * .3, 0, W / 2, H * .4, W * .55); s.addColorStop(0, `rgba(255,226,170,${o.spot ?? .16})`); s.addColorStop(1, 'rgba(255,226,170,0)');
  c.fillStyle = s; c.fillRect(0, 0, W, H); c.fillStyle = 'rgba(255,255,255,.05)'; c.fillRect(0, H * .74, W, 3); }
// наезд внутри плана (шаблоны): масштаб вокруг центра
const push = (c, z, fx = W / 2, fy = H / 2) => { c.translate(fx, fy); c.scale(z, z); c.translate(-fx, -fy); };
// крупная надпись-удар: масштаб 1.5 -> 1 за 0.16 с от t0, тёмная обводка
function slam(c, s, x, y, size, t, t0, col = CREAM, o = {}) { const u = t - t0; if (u < 0) return; const k = clamp(u / .16), sc = lerp(o.from || 1.5, 1, E.outCubic(k));
  c.save(); c.translate(x, y); c.rotate(o.a || 0); c.scale(sc, sc); c.globalAlpha = clamp(k * 2.5); if (o.glow) { c.shadowColor = o.glow; c.shadowBlur = size * .25; }
  txt(c, s, 0, 0, size, col, { stroke: size * .12, sc: '#0b0910', max: o.max, ls: o.ls, font: o.font, wt: o.wt }); c.restore(); }
// маленький трейдер (стикмен героя trader) в координатах кадра: ступни P, fs
const miniTrader = (c, t, T, P, fs, o = {}) => person(c, V0, t, T, { C: C.TRD, at: P, fs, view: o.view || 'front', facing: o.facing ?? 1, keys: o.keys || [[0, 'smile']], sp: '', light: [0, -1], ...o });
// пузырь-догадка: иконка + текст
function guessBubble(c, tail, Cc, w, h, k, text, icon) { bubble(c, tail, Cc, w, h, ' ', k); if (k <= 0) return; const s = E.outBack(clamp(k)); c.save(); c.translate(Cc[0], Cc[1]); c.scale(s, s);
  if (icon) icon(c, -w * .3, 0, h * .3); txt(c, text, icon ? w * .1 : 0, 0, h * .27, INK, { max: icon ? w * .56 : w * .78 }); c.restore(); }
const btcIcon = (c, x, y, r) => coinAt(c, [x, y], r, 0, '₿');
// отрывной календарь: страницы срываются по очереди (times[i] — когда срывается i-я), последняя остаётся; page(c, i, w, h) рисует страницу
function tearCal(c, t, n, times, page, o = {}) { const cx = o.x ?? W / 2, cy = o.y ?? H * .48, w = o.w ?? 560, h = o.h ?? 600;
  c.save(); c.fillStyle = 'rgba(0,0,0,.45)'; c.fillRect(cx - w / 2 + 16, cy - h / 2 + 22, w, h);
  c.fillStyle = '#8a8478'; c.beginPath(); c.arc(cx, cy - h / 2 - 34, 12, 0, 7); c.fill(); c.strokeStyle = INK; c.lineWidth = 4; c.stroke();   // гвоздь
  c.strokeStyle = '#6a6a72'; c.lineWidth = 5; c.beginPath(); c.moveTo(cx, cy - h / 2 - 34); c.lineTo(cx - w * .3, cy - h / 2); c.moveTo(cx, cy - h / 2 - 34); c.lineTo(cx + w * .3, cy - h / 2); c.stroke();
  const drawPage = (i, dx, dy, a, al) => { c.save(); c.translate(cx + dx, cy - h / 2 + dy); c.rotate(a); c.globalAlpha = al; c.translate(-w / 2, 0);
    c.fillStyle = '#efe6d0'; c.fillRect(0, 0, w, h); c.lineWidth = 6; c.strokeStyle = INK; c.strokeRect(0, 0, w, h); c.fillStyle = RED; c.fillRect(0, 0, w, h * .2); c.strokeRect(0, 0, w, h * .2);
    for (let r = 0; r < 6; r++) { c.fillStyle = '#2a2228'; c.beginPath(); c.arc(w * (.15 + r * .14), h * .035, 7, 0, 7); c.fill(); }
    page(c, i, w, h); c.restore(); };
  let cur = 0; for (let i = 0; i < n - 1; i++) if (t >= times[i]) cur = i + 1;
  drawPage(cur, 0, 0, 0, 1);   // текущая страница (под сорванными)
  for (let i = 0; i < n - 1; i++) { const u = (t - times[i]) / .45; if (u < 0 || u > 1) continue;
    drawPage(i, u * w * .9 * (i % 2 ? -1 : 1), u * u * h * 1.2, u * (i % 2 ? -1.2 : 1.2), 1 - u * .6); }
  c.restore(); }

const HOOK = {
  // #1 СВЕРХКРУПНО телефон зрителя в руках: график УЖЕ ползёт по дну (с кадра 0), взлетает и обрывается к «chart»; тикер скрыт «???» (загадка), цена у головы линии; отъезд
  '0|Look at this chart.': x => { const { ctx: c, t, T } = x, tc = W_(x, 'chart', .46), z = lerp(1.2, 1.0, E.outCubic(clamp(t / 1.2)));
    scene(x, KT.L, { cx: 960, cy: 470, k: 1.5 }, { blur: 6 });
    c.save(); push(c, z, W / 2, H * .55); const pw = 1500, ph = 800, cx = W / 2, cy = H * .52;
    const R = phoneFrame(c, cx, cy, pw, ph, (q, w, h) => { const u = lerp(.3, 1, E.inOutSine(clamp(t / (tc + .02)))); const r = chartScreen(q, w, h, u, { tag: true });
      if (t > tc) { const k = t - tc; for (let i = 0; i < 2; i++) { const kk = clamp((k - i * .22) / .5); if (kk <= 0 || kk >= 1) continue; q.strokeStyle = `rgba(255,74,58,${1 - kk})`; q.lineWidth = 8; q.beginPath(); q.arc(r.end[0], r.end[1], 20 + kk * 110, 0, 7); q.stroke(); } }
      return r; });
    phoneHands(c, cx, cy, pw, ph); c.restore(); },

  // #4 тот же телефон: на «No» догадки (₿ BITCOIN?, MY SLEEP SCHEDULE?) перечёркнуты и падают; на «Intel» шапка «INTC», поверх графика бьёт синий штамп «INTEL»
  '0|No. This is Intel.': x => { const { ctx: c, t } = x, ti = W_(x, 'Intel', 1.06), z = lerp(1.04, 1.1, E.inOutSine(clamp(t / x.d)));
    scene(x, KT.L, { cx: 960, cy: 470, k: 1.5 }, { blur: 6 });
    c.save(); push(c, z, W / 2, H * .55); const pw = 1500, ph = 800, cx = W / 2, cy = H * .52;
    phoneFrame(c, cx, cy, pw, ph, (q, w, h) => chartScreen(q, w, h, 1, { ticker: t > ti ? 'INTC · INTEL' : '???', tickCol: t > ti ? '#9fd0ff' : '#ffd27a' }));
    phoneHands(c, cx, cy, pw, ph);
    if (t > ti) stampMark(c, [W / 2 + 40, H * .4], 820, 'INTEL', clamp((t - ti) / .14), -.08, BLUE, { pad: true });
    c.restore();
    [[[420, 230], '₿ BITCOIN?', btcIcon, .02], [[1500, 230], 'MY SLEEP SCHEDULE?', null, .14]].forEach(([P, s, ic, tx], i) => { const f = clamp((t - .5 - i * .08) / .4), y = P[1] + f * f * 1300, a = f * (i ? .6 : -.6);
      c.save(); c.translate(P[0], y); c.rotate(a); guessBubble(c, [0, 160], [0, 0], i ? 560 : 440, 190, 1, s, ic);
      const xk = clamp((t - tx) / .14), xk2 = clamp((t - tx - .1) / .14); c.strokeStyle = RED; c.lineWidth = 16; c.lineCap = 'round';
      const hw = (i ? 560 : 440) * .42; if (xk > 0) { c.beginPath(); c.moveTo(-hw, -70); c.lineTo(-hw + 2 * hw * xk, -70 + 140 * xk); c.stroke(); } if (xk2 > 0) { c.beginPath(); c.moveTo(hw, -70); c.lineTo(hw - 2 * hw * xk2, -70 + 140 * xk2); c.stroke(); }
      c.restore(); }); },

  // #6 большой график: человечек-трейдер едет на голове линии вверх; цена у головы считается; на «record» — табличка «$140.94 — RECORD», салют, руки вверх
  '0|In June, Intel hit an all-time record.': x => { const { ctx: c, t, T } = x, tr = W_(x, 'record', 2.2), z = lerp(1, 1.06, E.inOutSine(clamp(t / x.d)));
    darkStage(c, t, { spot: .1 }); c.save(); push(c, z);
    const X = 150, Y = 170, w = 1620, h = 760; c.fillStyle = 'rgba(8,12,22,.9)'; c.beginPath(); c.roundRect(X, Y, w, h, 24); c.fill(); c.strokeStyle = '#2a3654'; c.lineWidth = 5; c.stroke();
    txt(c, 'INTC · INTEL', X + 40, Y + 46, 40, '#9fd0ff', { align: 'left', font: MONO, wt: 800 });
    const u = lerp(.42, U_PEAK, E.inOutSine(clamp(t / tr))), r = hookChart(c, X, Y + 70, w, h - 80, u, { tag: t < tr });
    const up = t > tr, lean = up ? 0 : .12;
    miniTrader(c, t, T, [r.head[0] - 6, r.head[1] + 8], .2, { view: 'side', facing: 1, keys: [[0, 'smile'], [tr, 'delight']], tilt: -lean,
      L: up ? { k: 1, to: [r.head[0] - 40, r.head[1] - 230] } : null, R: up ? { k: 1, to: [r.head[0] + 30, r.head[1] - 235] } : null });
    if (up) { const k = t - tr; for (let b = 0; b < 3; b++) { const bx = r.peak[0] + [-260, 180, -60][b], by = r.peak[1] + [-40, 20, -150][b], kk = clamp((k - b * .12) / .5); if (kk <= 0 || kk >= 1) continue;
      for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2, r0 = 20 + 90 * kk, r1 = r0 + 30; c.strokeStyle = `rgba(${['255,214,120', '120,255,150', '255,140,120'][b]},${1 - kk})`; c.lineWidth = 6; c.beginPath(); c.moveTo(bx + Math.cos(a) * r0, by + Math.sin(a) * r0); c.lineTo(bx + Math.cos(a) * r1, by + Math.sin(a) * r1); c.stroke(); } }
      const k2 = clamp((t - tr) / .18); c.save(); c.translate(r.peak[0] - 330, r.peak[1] + 120); c.scale(lerp(1.4, 1, E.outBack(k2)), lerp(1.4, 1, E.outBack(k2))); c.globalAlpha = clamp(k2 * 3);
      plaque(c, 0, 0, 600, 110, '$140.94 — RECORD', { bg: '#f4ecd8', size: 56 }); c.restore(); }
    c.restore(); },

  // #7 счёт «×1.0 → ×4» к «quadrupled» с ударом; справа стопка акций растёт ×1 → ×4, трейдер на ней поднимается; «IN SIX MONTHS» — 6 клеток на «six months»
  '0|The stock had almost quadrupled': x => { const { ctx: c, t, T } = x, tq = W_(x, 'quadrupled', .82), ts = W_(x, 'six', 1.62), z = lerp(1, 1.05, E.inOutSine(clamp(t / x.d)));
    darkStage(c, t); c.save(); push(c, z);
    const p = E.inOutSine(clamp(t / tq)), v = 1 + 3 * p;
    const land = t >= tq; slam(c, land ? '×4' : '×' + v.toFixed(1), 620, 470, 330, t, land ? tq : -1, land ? '#5aff7a' : CREAM, { from: land ? 1.5 : 1, glow: land ? 'rgba(90,255,122,.6)' : null });
    if (land) slam(c, 'ALMOST', 620, 250, 64, t, tq + .05, '#f2a94e', { ls: 8 });
    const BX = 1330, BY = H * .74, bw = 300, bh = 118; let top = BY;   // стопка растёт снизу: каждый брусок «выдвигается» (высота 0 -> bh), трейдер стоит на верхнем
    for (let i = 0; i < 4; i++) { const hh = bh * clamp(v - i); if (hh <= 0) break; const y = top - hh; c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(BX - bw / 2 + 10, y + 10, bw, hh);
      c.fillStyle = ['#2f8a4a', '#36a055', '#3db862', '#48cc6e'][i]; c.fillRect(BX - bw / 2, y, bw, hh); c.lineWidth = 6; c.strokeStyle = INK; c.strokeRect(BX - bw / 2, y, bw, hh);
      if (hh > 50) txt(c, 'INTC', BX, y + hh / 2, 52, '#eaffea', { stroke: 6, sc: INK }); top = y; }
    miniTrader(c, t, T, [BX, top - 2], .24, { keys: [[0, 'smile'], [tq, 'delight']], L: land ? { k: 1, to: [BX - 60, top - 250] } : null, R: land ? { k: 1, to: [BX + 60, top - 250] } : null });
    if (t > ts - .25) { slam(c, 'IN SIX MONTHS', 620, 760, 72, t, ts - .25, CREAM, { ls: 6 }); for (let i = 0; i < 6; i++) { const k = clamp((t - ts + .1 - i * .06) / .1), X0 = 395 + i * 80;
      c.strokeStyle = CREAM; c.lineWidth = 4; c.strokeRect(X0, 830, 56, 56); if (k > 0) { c.fillStyle = `rgba(90,255,122,${k})`; c.fillRect(X0 + 6, 836, 44, 44); } } }
    c.restore(); },

  // #8 отрывной календарь: с кадра 0 срываются JUN → JUL → AUG → SEP, на «October» встаёт «OCT 30, 2026»; на «thirtieth» 30 обводится красным
  '0|Then, on October thirtieth,': x => { const { ctx: c, t } = x, to = W_(x, 'October', .74), t30 = W_(x, 'thirtieth', 1.04), z = lerp(1, 1.06, E.inOutSine(clamp(t / x.d)));
    darkStage(c, t); c.save(); push(c, z); const M = ['JUN', 'JUL', 'AUG', 'SEP', 'OCT'], times = [.02, to * .3, to * .58, to - .05];
    tearCal(c, t, 5, times, (q, i, w, h) => { txt(q, '2026', w / 2, h * .11, h * .09, '#fff3e0', { font: MONO, wt: 800 }); txt(q, M[i], w / 2, h * .33, h * .13, INK);
      txt(q, i === 4 ? '30' : String(1 + (i * 7) % 28), w / 2, h * .64, h * .36, i === 4 ? RED : '#3a3038', { font: SERIF, wt: 800 });
      if (i === 4 && t > t30) { const k = clamp((t - t30) / .3); q.strokeStyle = RED; q.lineWidth = 12; q.lineCap = 'round'; q.beginPath(); q.ellipse(w / 2, h * .64, w * .3, h * .2, -.1, -1.2, -1.2 + Math.PI * 2.1 * k); q.stroke(); } });
    c.restore(); },

  // #9 красная стрелка рушится с первого кадра, трейдер падает вместе с ней; на «worst» штамп «WORST DAY», на «1974» — «SINCE 1974»; подпись «INTEL · OCT 30, 2026»
  '0|it had its worst day since 1974.': x => { const { ctx: c, t, T } = x, tw = W_(x, 'worst', .46), t74 = W_(x, '1974', 1.24), z = lerp(1, 1.05, E.inOutSine(clamp(t / x.d)));
    darkStage(c, t, { top: '#2a1418', spot: .08 }); c.save(); push(c, z);
    const PTS = [[200, 170], [520, 330], [640, 260], [980, 560], [1120, 480], [1560, 900]], u = lerp(.42, 1, E.inCubic(clamp(t / (tw + .1)))), L = [];
    let tot = 0; for (let i = 1; i < PTS.length; i++) { L.push(Math.hypot(PTS[i][0] - PTS[i - 1][0], PTS[i][1] - PTS[i - 1][1])); tot += L[i - 1]; }
    let rem = u * tot, head = PTS[0], prev = PTS[0]; c.lineJoin = 'round'; c.lineCap = 'round'; c.strokeStyle = '#ff4a3a'; c.shadowColor = '#ff4a3a'; c.shadowBlur = 24; c.lineWidth = 30; c.beginPath(); c.moveTo(...PTS[0]);
    for (let i = 1; i < PTS.length && rem > 0; i++) { const k = Math.min(1, rem / L[i - 1]); rem -= L[i - 1]; prev = head; head = [lerp(PTS[i - 1][0], PTS[i][0], k), lerp(PTS[i - 1][1], PTS[i][1], k)]; c.lineTo(...head); }
    c.stroke(); c.shadowBlur = 0; const a = Math.atan2(head[1] - prev[1], head[0] - prev[0]); c.fillStyle = '#ff4a3a'; c.save(); c.translate(...head); c.rotate(a); c.beginPath(); c.moveTo(50, 0); c.lineTo(-30, -40); c.lineTo(-30, 40); c.closePath(); c.fill(); c.restore();
    if (u >= 1) { c.strokeStyle = 'rgba(255,200,180,.7)'; c.lineWidth = 5; for (let i = 0; i < 6; i++) { const aa = -Math.PI * (.05 + i * .16); c.beginPath(); c.moveTo(1560, 905); c.lineTo(1560 + Math.cos(aa) * 160, 905 + Math.sin(aa) * 30 + 10); c.stroke(); } }
    const FP = [head[0] - 40, head[1] - 14];   // трейдер едет вниз на голове стрелки
    miniTrader(c, t, T, FP, .24, { view: 'side', facing: 1, keys: [[0, 'shock']], tilt: .35, L: { k: 1, to: [FP[0] - 80, FP[1] - 280] }, R: { k: 1, to: [FP[0] + 40, FP[1] - 300] } });
    stampMark(c, [W / 2 - 120, H * .3], 900, 'WORST DAY', clamp((t - tw) / .14), -.06, RED, { pad: true });
    stampMark(c, [W / 2 + 120, H * .62], 700, 'SINCE 1974', clamp((t - t74) / .14), -.06, RED, { pad: true });
    c.restore(); c.save(); c.globalAlpha = clamp((t - .15) / .3); txt(c, 'INTEL · OCT 30, 2026', W / 2, H * .9, 50, '#f2a94e', { font: MONO, wt: 800, ls: 6 }); c.restore(); },

  // #11 счёт $0 → $140 к «billion», «BILLION» впечатывается; купюры улетают вверх весь план; на «gone» цифра сереет и падает, поверх — красный штамп «GONE»
  '0|One hundred and forty billion dollars gone.': x => { const { ctx: c, t } = x, tb = W_(x, 'billion', .6), tg = W_(x, 'gone', 2.44), z = lerp(1, 1.06, E.inOutSine(clamp(t / x.d)));
    darkStage(c, t); c.save(); push(c, z);
    for (let i = 0; i < 26; i++) { const ph = hash01(i * 7.3), sp = .55 + hash01(i * 3.1) * .5, yy = H + 120 - ((t * sp + ph) % 1.6) / 1.6 * (H + 400), xx = 180 + hash01(i * 1.7) * 1560 + Math.sin(t * 3 + i) * 40;
      if (t > tg) continue; billAt(c, [xx, yy], 120, t * (1 + ph) * 2 + i, '$'); }
    const g = t > tg ? clamp((t - tg) / .2) : 0, dropY = t > tg + .3 ? E.inCubic(clamp((t - tg - .3) / .6)) * 700 : 0;
    c.save(); c.translate(0, dropY); c.globalAlpha = 1 - clamp((t - tg - .5) / .4);
    const val = Math.round(140 * E.outCubic(clamp(t / tb))), col = g > 0 ? '#7a7a80' : CREAM;
    slam(c, '$' + val, W / 2, H * .4, 300, t, t >= tb ? tb : -1, col, { from: t >= tb ? 1.25 : 1 });
    if (t >= tb) slam(c, 'BILLION', W / 2, H * .63, 140, t, tb, g > 0 ? '#7a7a80' : '#f2a94e', { ls: 14 });
    if (g > 0) { c.strokeStyle = '#0b0910'; c.lineWidth = 7; c.beginPath(); c.moveTo(700, 260); c.lineTo(820, 420); c.lineTo(760, 520); c.moveTo(1180, 300); c.lineTo(1100, 460); c.lineTo(1200, 560); c.stroke(); }
    c.restore();
    if (t > tg) stampMark(c, [W / 2, H * .5], 880, 'GONE', clamp((t - tg) / .14), -.16, RED, { pad: true });
    c.restore(); },

  // #12 карта США целиком: с запада на восток её заполняют человечки с тарелками и кошельками (с кадра 0); на «America» — крупно «≈ 340 MILLION»
  "0|That's like every person in America": x => { const { ctx: c, t } = x, ta = W_(x, 'America', 1.28), z = lerp(1, 1.07, E.inOutSine(clamp(t / x.d)));
    c.save(); push(c, z, W / 2, H * .52); const view = { c: [-97.5, 38.6], span: 74 };
    TPL.map(c, t, { dur: x.d, view, highlight: ['usa'], labels: [], zoom: 1 });
    const P = mapProjection(W, H, view), poly = REGIONS.usa.map(P); manyPeople(c, poly, t);
    c.restore();
    if (t > ta) { const k = clamp((t - ta) / .16); c.save(); c.globalAlpha = clamp(k * 3); c.fillStyle = 'rgba(8,6,12,.78)'; c.beginPath(); c.roundRect(W / 2 - 640, H * .3, 1280, 380, 28); c.fill(); c.restore();
      slam(c, '≈ 340 MILLION', W / 2, H * .43, 180, t, ta, CREAM); slam(c, 'PEOPLE', W / 2, H * .6, 90, t, ta + .08, '#f2a94e', { ls: 12 }); } },

  // #20 название ролика крупно и ярко; на «minutes» под ним — таймер 10:00, который сразу начинает отсчёт
  '0|In the next ten minutes': x => { const { ctx: c, t } = x, tm = W_(x, 'minutes', 1.11), z = lerp(1, 1.05, E.inOutSine(clamp(t / x.d)));
    darkStage(c, t, { spot: .22 }); c.save(); push(c, z);
    c.globalAlpha = .22; hookChart(c, 120, 120, 1680, 820, 1, { axis: false, lw: 14 }); c.globalAlpha = 1;
    slam(c, 'HOW INTEL', W / 2, H * .29, 150, t, .03, '#fff6e0', { glow: 'rgba(255,230,180,.55)', ls: 8 });
    c.save(); c.font = `900 150px ${FONT}`; c.letterSpacing = '8px'; const w1 = c.measureText('MISSED').width, w2 = c.measureText('EVERYTHING').width, gap = 50, x0 = W / 2 - (w1 + gap + w2) / 2; c.restore();
    slam(c, 'MISSED', x0 + w1 / 2, H * .47, 150, t, .14, '#ff5a4a', { glow: 'rgba(255,90,74,.6)', ls: 8 });
    slam(c, 'EVERYTHING', x0 + w1 + gap + w2 / 2, H * .47, 150, t, .22, '#fff6e0', { glow: 'rgba(255,230,180,.55)', ls: 8 });
    if (t > tm) { const left = Math.max(0, 600 - (t - tm)), mm = Math.floor(left / 60), ss = Math.floor(left % 60), cs = Math.floor((left * 100) % 100), k = clamp((t - tm) / .15);
      c.save(); c.translate(W / 2, H * .72); c.scale(lerp(1.3, 1, E.outBack(k)), lerp(1.3, 1, E.outBack(k))); c.globalAlpha = clamp(k * 3);
      c.fillStyle = '#0a0608'; c.beginPath(); c.roundRect(-330, -95, 660, 190, 22); c.fill(); c.strokeStyle = '#ff4a3a'; c.lineWidth = 6; c.stroke();
      c.shadowColor = '#ff3a2a'; c.shadowBlur = 30; txt(c, `${String(mm).padStart(2, '0')}:${String(ss).padStart(2, '0')}`, -50, 4, 150, '#ff4a3a', { font: MONO, wt: 800 });
      txt(c, '.' + String(cs).padStart(2, '0'), 230, 30, 70, '#ff8a7a', { font: MONO, wt: 800 }); c.restore(); }
    c.restore(); },

  // #23 весы ядра (финал): подписи грузов крупно (было ≈ 22 px)
  '0|for the price of a mid-size bank,': x => { const { ctx: c, t, d } = x, tb = W_(x, 'bank', 1.14);
    TPL.scale(c, t, { dur: d, cradle: true, left: { label: 'NVIDIA\n2005', w: 3, r: 170, size: 64, col: ['#5c8a2a', '#2a4214'] }, right: { label: 'MID-SIZE\nBANK', w: 3, r: 170, size: 64, at: tb } }); },

  // #26 календарь лет: 2016 → 2017 → 2018 → 2019 срываются по одному (на «fell», «three», «years»), у каждой — «+1 YEAR»
  '0|fell three years behind schedule,': x => { const { ctx: c, t } = x, t3 = W_(x, 'three', .26), ty = W_(x, 'years', .52), z = lerp(1, 1.06, E.inOutSine(clamp(t / x.d)));
    darkStage(c, t); c.save(); push(c, z); const Y = ['2016', '2017', '2018', '2019'], times = [.06, t3 + .02, ty + .04];
    tearCal(c, t, 4, times, (q, i, w, h) => { txt(q, i ? 'SHIPPED?' : 'PLAN', w / 2, h * .11, h * .08, '#fff3e0', { font: MONO, wt: 800 }); txt(q, Y[i], w / 2, h * .6, h * .3, i === 3 ? RED : INK, { font: SERIF, wt: 800 }); }, { x: W / 2 - 160 });
    times.forEach((t0, i) => slam(c, `+${i + 1} YEAR${i ? 'S' : ''}`, 1450, 330 + i * 150, 84, t, t0 + .05, '#ff6a5a', { a: -.06 }));
    c.restore(); },

  // #29 пирог «INTEL» из 10 долей: рука дяди Сэма вытаскивает одну долю (звёзды и полосы) на «tenth»; «1/10» впечатывается; подпись «OF INTEL · US GOVERNMENT»
  '0|owns a tenth of Intel.': x => { const { ctx: c, t } = x, tt = W_(x, 'tenth', .4), z = lerp(1, 1.05, E.inOutSine(clamp(t / x.d)));
    darkStage(c, t); c.save(); push(c, z); const PC0 = [1220, 500], R = 300, pull = E.outCubic(clamp((t - tt) / .3)), a0 = -Math.PI / 2, da = Math.PI * 2 / 10;
    for (let i = 0; i < 10; i++) { const off = i === 0 ? pull * 150 : 0, am = a0 + da * (i + .5), ox = Math.cos(am) * off, oy = Math.sin(am) * off;
      c.save(); c.translate(PC0[0] + ox, PC0[1] + oy); c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, R, a0 + da * i, a0 + da * (i + 1)); c.closePath();
      if (i === 0 && pull > 0) { c.save(); c.clip(); for (let s = 0; s < 9; s++) { c.fillStyle = s % 2 ? '#f4f0e6' : '#c22a24'; c.fillRect(-20, -R + s * 36, R + 40, 36); } c.fillStyle = '#1c3a7a'; c.fillRect(0, -R, R * .5, R * .45);
        for (let s = 0; s < 6; s++) txt(c, '★', 30 + (s % 3) * 40, -R + 40 + Math.floor(s / 3) * 50, 30, '#fff'); c.restore(); c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, R, a0 + da * i, a0 + da * (i + 1)); c.closePath(); }
      else { c.fillStyle = i % 2 ? '#0068b5' : '#0a5aa0'; c.fill(); }
      c.lineWidth = 7; c.strokeStyle = INK; c.stroke(); c.restore(); }
    txt(c, 'intel', PC0[0] - 20, PC0[1] + 20, 120, '#eaf4ff', { font: 'Arial', wt: 800, stroke: 10, sc: INK });
    const am = a0 + da * .5, slice = [PC0[0] + Math.cos(am) * (R * .65 + pull * 150), PC0[1] + Math.sin(am) * (R * .65 + pull * 150)], come = E.outCubic(clamp((t - tt + .35) / .3));
    A.insertArm(c, { C: C.SAM, sh: [W + 160, -60], hand: [lerp(W + 100, slice[0], come), lerp(-120, slice[1], come)], k: 3.6, grip: 'pinch', side: 1 });
    slam(c, '1/10', 470, H * .42, 280, t, tt, CREAM);
    if (t > tt + .2) { slam(c, 'OF INTEL', 470, H * .66, 72, t, tt + .2, '#f2a94e', { ls: 6 }); slam(c, 'US GOVERNMENT', 470, H * .76, 64, t, tt + .35, CREAM, { ls: 4 }); }
    c.restore(); },
};
// человечки по карте: сетка точек внутри контура, появляются волной с запада на восток (часть уже стоит на кадре 0); у каждого тарелка или кошелёк
function manyPeople(c, poly, t) { let xmin = 1e9, xmax = -1e9, ymin = 1e9, ymax = -1e9; for (const [px, py] of poly) { xmin = Math.min(xmin, px); xmax = Math.max(xmax, px); ymin = Math.min(ymin, py); ymax = Math.max(ymax, py); }
  const inside = (x0, y0) => { let r = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [xi, yi] = poly[i], [xj, yj] = poly[j]; if ((yi > y0) !== (yj > y0) && x0 < (xj - xi) * (y0 - yi) / (yj - yi) + xi) r = !r; } return r; };
  let n = 0; for (let y = ymin + 30; y < ymax; y += 40) for (let x = xmin + 20 + ((y / 40) % 2) * 18; x < xmax; x += 38) { n++; const jx = (hash01(n) - .5) * 14, jy = (hash01(n + 99) - .5) * 10; if (!inside(x + jx, y + jy)) continue;
    const ta = -.12 + (x - xmin) / (xmax - xmin) * 1.05 + hash01(n * 3) * .1, k = clamp((t - ta) / .18); if (k <= 0) continue;
    tinyMan(c, x + jx, y + jy + 12, 1.1, k, n % 3 ? 0 : 1); } }
function tinyMan(c, x, y, s, k, kind) { const sc = s * E.outBack(clamp(k)); c.save(); c.translate(x, y); c.scale(sc, sc);
  c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.ellipse(0, 0, 7, 2.5, 0, 0, 7); c.fill();
  c.strokeStyle = INK; c.lineWidth = 2.6; c.lineCap = 'round'; c.beginPath(); c.moveTo(-3.5, 0); c.lineTo(0, -9); c.lineTo(3.5, 0); c.moveTo(0, -9); c.lineTo(0, -19); c.moveTo(0, -16); c.lineTo(7, -14); c.moveTo(0, -16); c.lineTo(-6, -12); c.stroke();
  c.fillStyle = '#f4f0e6'; c.lineWidth = 2; c.beginPath(); c.arc(0, -24, 5.5, 0, 7); c.fill(); c.stroke();
  if (kind === 0) { c.fillStyle = '#fff'; c.beginPath(); c.ellipse(10, -14, 7, 2.6, 0, 0, 7); c.fill(); c.stroke(); c.fillStyle = '#c8763a'; c.beginPath(); c.arc(10, -15, 2.4, 0, 7); c.fill(); }
  else { c.fillStyle = '#7a4a2a'; c.fillRect(6, -18, 9, 6); c.strokeRect(6, -18, 9, 6); }
  c.restore(); }

export const SHOTS = {
  ...HOOK,
  // #2 СРЕДНИЙ зритель держит телефон у лица и щурится в него (question); на «Bitcoin» поднимает глаза к пузырю-догадке «₿ BITCOIN?» (монета)
  '0|Bitcoin?': x => { const { t } = x, tb = W_(x, 'Bitcoin', 0) + .12, fs = VS.fs, P = VS.at, up = t > tb + .25;
    const v = drift({ cx: 930, cy: 385, k: 1.65 }, x, 0, -10, .06), lift = ez(t, 0, .35);
    const ph = [P[0] + 175 * fs, P[1] - lerp(560, 640, lift) * fs];
    scene(x, KT.L, v, { cast: [viewer({ keys: [[0, 'question'], [tb + .25, 'surprised']], look: up ? [-.45, -.5] : [.55, .1], tilt: up ? -.05 : .12, lean: up ? 0 : .04, R: { k: 1, to: ph },
      heldR: A.held(A.PROP.phone(intcScreen('весь'), 40, 80), { abs: -Math.PI / 2 + .25, scale: 2.1, id: 'phone' }) })],
      over: (c, r) => { const q = r[0]; if (q) guessBubble(c, [q.head[0] - 110 * q.s, q.head[1] - 90 * q.s], [q.head[0] - 430 * q.s, q.head[1] - 180 * q.s], 480 * q.s, 200 * q.s, (t - tb) / .3, 'BITCOIN?', btcIcon); } }); },

  // #3 КРУПНО зритель сонный: толстые мешки под глазами, зевает (рука у рта на крупном плане читалась как микрофон — без неё); на «sleep» пузырь «MY SLEEP SCHEDULE?» — в нём тот же график (шутка: сон скачет так же)
  '0|My sleep schedule?': x => { const { t } = x, ts = W_(x, 'sleep', .22), yawn = t < ts + .5, hk = Math.sin(Math.PI * clamp(t / (ts + .6)));
    const v = drift({ cx: 930, cy: 330, k: 2.5 }, x, 0, 6, .05);
    scene(x, KT.L, v, { cast: [viewer({ keys: [[0, 'worried']], mouth: yawn ? 'O' : undefined, look: [0, .1], tilt: -.1 * hk, lean: -.03 * hk })],
      over: (c, r) => { const q = r[0]; if (!q) return; bagsUnder(c, q, 2.2); sleepBubble(c, [q.head[0] - 300, q.head[1] - 120], [q.head[0] - 600, q.head[1] - 250], 720, 340, (t - ts) / .3); } }); },

  // #5 ВСТАВКА ноутбук зрителя на столе: на экране — этот же график; на «inside» в углу хлопает стикер «INTEL INSIDE»; на «watching» в экране отражается зритель
  "0|The company that's probably inside the computer": x => { const { ctx, t, T, cam } = x, ti = W_(x, 'inside', .9), tw = W_(x, 'watching', 2.12);
    const v = drift({ cx: 960, cy: 600, k: 3.2 }, x, -20, 0, .05);
    scene(x, KT.L, v, { blur: 6, over: c => { const z = .92 + (cam.z - 1) * .3 + .04 * ez(t, 0, x.d); c.save(); c.translate(W / 2, H / 2 + 60); c.scale(z, z);
      // ноутбук: экран (трапеция к нам), клавиатура
      c.fillStyle = 'rgba(0,0,0,.45)'; c.beginPath(); c.ellipse(0, 330, 760, 70, 0, 0, 7); c.fill();
      c.fillStyle = '#2a2c34'; c.beginPath(); c.moveTo(-700, 330); c.lineTo(700, 330); c.lineTo(560, 140); c.lineTo(-560, 140); c.closePath(); c.fill(); c.lineWidth = 8; c.strokeStyle = INK; c.stroke();
      c.fillStyle = '#3a3c46'; for (let r = 0; r < 4; r++) for (let i = 0; i < 13; i++) { const y = 160 + r * 34, sx = lerp(1, 1.18, r / 3); c.fillRect((-520 + i * 80) * sx, y, 66 * sx, 26); }
      c.fillStyle = '#1e2026'; c.beginPath(); c.roundRect(-600, -440, 1200, 580, 26); c.fill(); c.stroke();
      c.save(); c.beginPath(); c.rect(-560, -405, 1120, 515); c.clip(); c.translate(-560, -405); chartScreen(c, 1120, 515, 1, { ticker: 'INTC · INTEL', tickCol: '#9fd0ff' });
      if (t > tw - .1) { c.globalAlpha = .34 * ez(t, tw - .1, .35); person(c, V0, t, T, { C: C.VIEW, at: [560, 290 + 712 * 1.05], fs: 1.05, view: 'front', keys: [[0, 'surprised']], sp: '', light: [0, -1] }); }
      c.restore(); insideSticker(c, [430, 260], 190, (t - ti) / .25, -.12); c.restore(); } }); },

  // #10 ОБЩИЙ трейдеры у табло: на «afternoon» табло INTC разом краснеет «INTC ▼», мониторы краснеют волной; трейдеры замирают (shock)
  '0|One afternoon.': x => { const { t } = x, ta = W_(x, 'afternoon', .24), red = ez(t, ta, .12);
    const v = drift({ cx: 990, cy: 470, k: 1.3 }, x, 0, -14, .05), P1 = TR.L.stand('trader2'), P2 = TR.L.stand('trader');
    const shock = (P, f, dl) => ({ keys: [[0, 'smile'], [ta + dl, 'shock']], look: t > ta + dl ? [f * .1, -.35] : [f * .4, 0],
      L: A.hand(t, [[0, null], [ta + dl, null], [ta + dl + .18, [P.at[0] - 120 * P.fs, P.at[1] - 760 * P.fs]]]), R: A.hand(t, [[0, null], [ta + dl, null], [ta + dl + .18, [P.at[0] + 120 * P.fs, P.at[1] - 760 * P.fs]]]) });
    scene(x, TR.L, v, { back: c => { tickerBoard(c, v, { text: red > .5 ? '▼ −9.8%' : '▲ 43.60', red }); monitors(c, v, ez(t, ta, .45)); },
      cast: [{ C: C.TRD2, ...P1, view: 'threeQuarter', facing: 1, sp: '', ...shock(P1, 1, .05), look: t > ta + .05 ? [-.15, -.05] : [.4, -.3] }, { C: C.TRD, ...P2, view: 'back', facing: -1, sp: '', ...shock(P2, -1, .12) }] }); },

  // #13 СРЕДНИЙ зритель за ужином: вилка над тарелкой; на «four» из кармана вылетают купюры «−$400»; на «dinner» часы на стене «6 PM» (shock)
  '0|losing four hundred dollars before dinner.': x => { const { t } = x, tf = W_(x, 'four', .54), td = W_(x, 'dinner', 1.86);
    const S = KT.L.seat('seatL'), fs = S.fs, v = drift({ cx: 920, cy: 470, k: 1.75 }, x, 16, 0, .05), plateP = [820, 600], CLK = [1300, 340];
    const fork = A.held(q => { q.lineWidth = 3; q.strokeStyle = '#c8c8d0'; q.lineCap = 'round'; q.beginPath(); q.moveTo(0, 0); q.lineTo(52, 0); q.stroke(); for (const dy of [-5, 0, 5]) { q.beginPath(); q.moveTo(52, dy * .6); q.lineTo(70, dy); q.stroke(); } }, { a: .2, id: 'fork' });
    const forkUp = t < td - .05, R = forkUp ? A.hand(t, [[0, [plateP[0] - 10, plateP[1] - 40]], [tf - .1, [plateP[0] - 10, plateP[1] - 40]], [tf + .15, [plateP[0] - 40, plateP[1] - 110]]]) : { k: 1, to: [plateP[0] - 40, plateP[1] - 110] };
    scene(x, KT.L, v, { cast: [{ ...A.seated({ C: C.VIEW, seat: S.at, fs, view: 'side', facing: 1, chair: false }), keys: [[0, 'happy'], [tf, 'shock']], sp: '', look: t > td ? [.3, -.25] : [.6, .2], R, heldR: forkUp ? fork : null }],
      items: [{ y: 1500, draw: c => { const Pp = toS(v, plateP), s = v.k * fs; c.save(); c.translate(Pp[0], Pp[1]); c.scale(1, .38); c.fillStyle = '#eeeae0'; c.beginPath(); c.arc(0, 0, 90 * s, 0, 7); c.fill(); c.lineWidth = 4; c.strokeStyle = INK; c.stroke();
        c.fillStyle = '#c8763a'; c.beginPath(); c.arc(0, 0, 52 * s, 0, 7); c.fill(); c.restore(); } }],   // тарелка на столе — поверх маски стола (в back её закрывал стол)
      back: c => {
        // часы на фартуке кухни: стрелки идут к 6
        const Q = toS(v, CLK), r = 58 * v.k, hr = lerp(Math.PI * .85, Math.PI * .5, ez(t, td - .3, .4)) + Math.PI; c.save(); c.translate(Q[0], Q[1]); c.fillStyle = '#f2ead6'; c.beginPath(); c.arc(0, 0, r, 0, 7); c.fill(); c.lineWidth = 5; c.strokeStyle = INK; c.stroke();
        c.lineCap = 'round'; c.lineWidth = 5; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(hr - Math.PI / 2) * r * .5, Math.sin(hr - Math.PI / 2) * r * .5); c.stroke(); c.lineWidth = 3; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -r * .8); c.stroke(); c.restore();
        if (t > td) { glowSpot(c, Q[0], Q[1], r * 2, '255,220,150', .25 * ez(t, td, .2)); bigNum(c, '6 PM', Q[0] - r * 2.6, Q[1], 70, (t - td) / .25); } },
      over: (c, r) => { if (t < tf) return; for (let i = 0; i < 6; i++) { const u = (t - tf - i * .06) / .9; if (u <= 0) continue; const P0 = toS(v, [S.at[0] + 40 * fs, S.at[1] - 60 * fs]);
        billAt(c, [P0[0] + u * (220 + 90 * i) * v.k * .6, P0[1] - (u * 520 - u * u * 120) * v.k * .6 - i * 18], 90 * v.k * .6, u * (3 + i) + i); }
        const k4 = clamp((t - tf) / .2); c.save(); c.globalAlpha = clamp(k4 * 3); c.fillStyle = 'rgba(8,6,12,.78)'; c.beginPath(); c.roundRect(W * .5 - 230, 120, 460, 170, 20); c.fill(); c.restore();
        bigNum(c, '−$400', W * .5, 205, 120, (t - tf) / .25, '#ff6a5a'); } }); },

  // #14 ОБЩИЙ кабинет CEO Intel 2006, ночь: на столе стопка бумаг; на «crazy» настольная лампа щёлкает и разгорается — свет только пятном лампы (комната не светлеет)
  "0|And here's the crazy part.": x => { const { t } = x, tc = W_(x, 'crazy', .5), on = A.lampK(t, tc - .04, { dur: .3, flicker: .8 });
    const v = drift({ cx: 990, cy: 470, k: 1.35 }, x, -30, 0, .07);
    scene(x, CEO.L, v, { night: true, back: c => { deskSheet(c, v, [880, 588], 70, (q, w, h) => { q.fillStyle = 'rgba(40,40,50,.3)'; for (let i = 0; i < 6; i++) q.fillRect(w * .12, h * (.2 + i * .1), w * .7, 3); }, .2); },
      over: c => { night(c, .22, '24,22,56'); A.lamp(c, v, { P: LAMP_P, r: 320, on, pool: LAMP_POOL, room: 0 }); } }); },

  // #15 СРЕДНИЙ Отеллини за столом: на «disaster» на стол один за другим шлёпаются три конверта «iPHONE · NVIDIA · OPENAI» — летят со стороны камеры (не сквозь героя);
  //     подпись «PAUL OTELLINI» — своя, с первого кадра, ниже конвертов (OVER)
  '0|Intel saw almost every disaster coming.': x => { const { t } = x, td = W_(x, 'disaster', 1.24);
    const v = drift({ cx: 975, cy: 470, k: 2.05 }, x, 0, 8, .06), ENV = [['iPHONE', [905, 588], -.12], ['NVIDIA', [995, 594], .05], ['OPENAI', [1085, 586], .14]];
    const look = t < td ? [0, .35] : [lerp(-.3, .3, clamp((t - td) / .5)), .55];
    scene(x, CEO.L, v, { night: true, cast: [otDesk({ keys: [[0, 'calm'], [td + .1, 'surprised'], [td + .6, 'smug']], look, R: A.hand(t, [[0, [1055, 592]], [td + .55, [1055, 592]], [td + .8, [1085, 584]]]) })],
      items: [{ y: 2000, draw: c => ENV.forEach(([lab, P, a], i) => { const t0 = td + i * .16, u = clamp((t - t0 + .28) / .28); if (u <= 0) return; const S1 = toS(v, P), e = E.outCubic(u), b = t > t0 ? Math.sin(clamp((t - t0) / .18) * Math.PI) * 10 : 0;
        envelope(c, [lerp(S1[0] + (i - 1) * 260, S1[0], e), lerp(H + 260, S1[1], e) - b], lerp(380, 220, e), lab, a * e + (1 - e) * (i - 1) * .6, lerp(1, .5, e), { size: lerp(52, 30, e) }); }) }],
      over: (c, r) => { armsOver(c, r[0]); ceoEvening(c, v); } }); },

  // #16 СВЕРХКРУПНО три конверта на столе: рука Отеллини входит из-за кадра и на «thanks» бьёт штампом по чистому полю верхнего конверта (ярлык OPENAI — выше, не под оттиском), уходит за кадр
  '0|And said "no, thanks."': x => { const { t } = x, tt = W_(x, 'thanks', .9);
    const v = drift({ cx: 985, cy: 596, k: 5.2 }, x, 0, 0, .04), EC = [W / 2, H / 2 + 80], ew = 640;
    scene(x, CEO.L, v, { night: true, blur: 3, over: c => { ceoEvening(c, v); [['iPHONE', [-430, 40], -.14], ['NVIDIA', [430, 60], .12]].forEach(([lab, d, a]) => envLabeled(c, [EC[0] + d[0], EC[1] + d[1]], ew * .9, lab, a, .62));
      envLabeled(c, EC, ew, 'OPENAI', .03, .62);
      stampStrike(c, t, { C: C.OT, at: [EC[0] + 6, EC[1] + 66], t0: tt, k: 4.2, side: 1, w: 360, a: -.08, sh: [W / 2 + 560, -40], from: [W / 2 + 500, -260] }); } }); },

  // #17 КРУПНО Отеллини: на «thanks» двумя пальцами отодвигает от себя конверт «NO, THANKS» (smug)
  '0|OTELLINI: No, thanks.': x => { const { t } = x, tt = W_(x, 'thanks', .14), u = ez(t, tt, .45), E0 = [lerp(1062, 1122, u), 594];
    const v = drift({ cx: 1010, cy: 480, k: 2.8 }, x, 8, 0, .05);
    scene(x, CEO.L, v, { night: true, cast: [otDesk({ keys: [[0, 'smug']], look: [.35, .3], R: { k: 1, to: [E0[0] - 28, E0[1] - 2] } })],
      items: [{ y: 830, draw: c => envelope(c, toS(v, E0), 150 * v.k, 'NO, THANKS', .08, .45, { size: 30 * v.k, col: RED }) }],
      over: (c, r) => { armsOver(c, r[0]); ceoEvening(c, v); } }); },

  // #18 КРУПНО Джобс у телефона (Apple, ночь): трубка у уха, в другой руке на уровне плеча — прототип, завёрнутый в серую ткань (question); подпись — своя, с первого кадра (OVER)
  "0|JOBS: It's a phone.": x => { const { t } = x, S = AP.L.seat('desk');
    const v = drift({ cx: 985, cy: 410, k: 2.7 }, x, -8, 0, .05), lift = ez(t, .02, .35);
    scene(x, AP.L, v, { cast: [{ C: C.JOBS, ...S, view: 'front', facing: 1, pose: { legs: [] }, keys: [[0, 'question']], light: [-1, -.4], look: [.2, .05],
      L: { k: 1, to: earOf(S, -1) }, heldL: handsetHeld(), R: { k: 1, to: [S.at[0] + 160 * S.fs, S.at[1] - lerp(260, 420, lift) * S.fs] }, heldR: clothProto() }] }); },

  // #19 СРЕДНИЙ Отеллини с трубкой: на «Exactly» кладёт трубку (smug); на «No» камера подъезжает к листу «APPLE» на столе, на «thanks» — удар его штампа, крупный оттиск
  '0|OTELLINI: Exactly. No, thanks.': x => { const { t } = x, te = W_(x, 'Exactly', 0), tt = W_(x, 'thanks', 1.6), tno = W_(x, 'No', 1.18);
    const pk = ez(t, tno - .3, .35), v = drift({ cx: lerp(985, 1060, pk), cy: lerp(480, 545, pk), k: lerp(2.1, 3.3, pk) }, x, 0, 0, .03), SH = [1068, 592], tdown = te + .35;
    const pr = A.press(t, { t0: tt, at: SH, fs: OT_SEAT.fs, from: [1110, 556], to: [1110, 556], come: .4 });
    const Lh = A.hand(t, [[0, earOf(OT_SEAT, -1)], [tdown, earOf(OT_SEAT, -1)], [tdown + .35, [905, 584]]]), onBase = t > tdown + .35;   // кладёт трубку на стол слева (аппарат справа — вне досягаемости левой руки)
    scene(x, CEO.L, v, { night: true, cast: [otDesk({ keys: [[0, 'smug']], look: t > tt - .5 ? [.2, .55] : t > tdown ? [.4, .3] : [-.1, .1],
      L: onBase ? A.hand(t, [[tdown + .35, [905, 584]], [tdown + .6, [870, 594]]]) : Lh, heldL: onBase ? null : handsetHeld(), R: pr, heldR: stampTool() })],
      items: [{ y: 830, draw: c => { deskSheet(c, v, SH, 112, (q, w, h) => { txt(q, 'APPLE', w / 2, h * .16, h * .11, INK); q.fillStyle = 'rgba(40,40,50,.3)'; for (let i = 0; i < 3; i++) q.fillRect(w * .12, h * (.3 + i * .08), w * .7, 3); }, 0);
      } },
        { y: 700, draw: c => { if (onBase) handsetAt2(c, toS(v, [905, 584]), .5 * v.k, Math.PI / 2 - .15); } }],
      over: (c, r) => { armsOver(c, r[0], { heldR: stampTool(), L: onBase }); if (pr.mark) noThanks(c, toS(v, [SH[0], SH[1] + 6]), 92 * v.k, 1, -.12); ceoEvening(c, v); } }); },

  // #21 ВСТАВКА коробка iPhone 2007: «1/6»; на «iPhone» снимок и удар штампа «NO, THANKS» по чистому полю крышки (рука входит из-за кадра и уходит)
  '0|why Intel turned down the iPhone,': x => { const { t } = x, ti = W_(x, 'iPhone', 1.3);
    const v = drift({ cx: 990, cy: 540, k: 3.6 }, x, -16, 0, .05);
    scene(x, AP.L, v, { blur: 3, over: c => { const z = 1 + .05 * ez(t, 0, x.d); c.save(); c.translate(W / 2, H / 2 + 60); c.scale(z, z); iphoneBox(c, 0, 0, 1.0, t, { clean: true }); c.restore();
      stampStrike(c, t, { C: C.OT, at: [W / 2 + 175 * z, H / 2 + 60 + 70 * z], t0: ti, k: 3.9, side: 1, w: 330, a: -.1, sh: [W / 2 + 620, -40], from: [W / 2 + 560, -240] }); } });
  },

  // #22 ВСТАВКА стол совета Intel: «2/6»; на «Nvidia» рука кладёт на стол зелёную папку «NVIDIA»
  '0|how it could have bought Nvidia': x => { const { t } = x, tn = W_(x, 'Nvidia', .56);
    const v = drift({ cx: 1000, cy: 500, k: 1.9 }, x, 10, 0, .05), P = [1000, 625], u = ez(t, tn - .4, .38);
    scene(x, IB.L, v, { blur: 3, cast: [1, 2, 3].map(i => ({ C: i === 2 ? C.BOARD : i === 1 ? C.BG0 : C.BG3, ...IB.L.seat('b' + i), view: 'front', facing: 1, pose: { legs: [] }, keys: [[0, 'stone'], [tn + .1, i === 2 ? 'question' : 'stone']], sp: '', look: [0, .4] })),
      over: c => { if (u <= 0) return; const S = toS(v, [P[0], lerp(P[1] + 420, P[1], u)]), sy = lerp(.9, .42, u), fw = 400, hold = [S[0], S[1] + fw * .74 * sy * .42];
        folder(c, S, fw, 'NVIDIA', NV, -.05, sy, { size: 58 });
        const away = ez(t, tn + .12, .3), hp = [hold[0] + 260 * away, hold[1] + 420 * away];
        A.insertArm(c, { C: C.OT, sh: [W * .25, H + 120 + (S[1] - toS(v, P)[1])], hand: hp, k: 2.4, grip: away > 0 ? 'open' : 'pinch', side: 1 }); } }); },

  // #24 ОБЩИЙ лофт OpenAI: «3/6»; на доске «OPENAI»; на «no» снимок и штамп «NO, THANKS» на чистое поле доски справа под надписью (не на героя)
  '0|why it said no to OpenAI,': x => { const { t } = x, tn = W_(x, 'no', .44);
    const v = drift(OA.views.wide, x, 30, 0, .06), Q = OA.L.quad('board'), bp = (fx, fy) => [lerp(Q[0][0], Q[1][0], fx), lerp(Q[0][1], Q[3][1], fy)];
    scene(x, OA.L, v, { back: c => OA.plane(c, v, 'board', (q, w, h) => { txt(q, 'OPENAI', w * .44, h * .3, h * .26, '#1c2a6a', { font: "'Segoe Print', 'Comic Sans MS', cursive", wt: 700 }); txt(q, 'AGI?', w * .86, h * .14, h * .12, '#2a6a3a', { font: "'Segoe Print', 'Comic Sans MS', cursive", wt: 700 }); }),
      cast: [{ C: hero('staffA'), ...OA.L.stand('board'), view: 'back', facing: 1, keys: [[0, 'calm']], sp: '', R: A.hand(t, [[0, [1120, 430]], [.6, [1200, 420]], [1.2, [1120, 440]]]), heldR: A.held(A.PROP.marker(), { a: -.3 }) },
        { C: hero('staffB'), ...OA.L.stand('center'), view: 'threeQuarter', facing: 1, keys: [[0, 'smile']], sp: '', look: [.4, -.1] }],
      over: c => stampStrike(c, t, { C: C.OT, at: toS(v, bp(.64, .74)), t0: tn, k: 3.3, side: 1, w: 300, a: -.1, sh: [W - 120, -60], from: [W - 60, -230] }) });
  },

  // #25 ОБЩИЙ чистая комната Intel: «4/6»; на «fanciest» ряды машин зажигаются (огни-статусы волной вглубь)
  '0|why the fanciest factories on Earth': x => { const { t } = x, tf = W_(x, 'fanciest', .28);
    const v = drift({ cx: 960, cy: 520, k: 1.15 }, x, 0, -10, .1);
    scene(x, FAB.L, v, { over: c => fabLights(c, v, t, tf) }); },

  // #27 СЦЕНА WWDC ближе: «5/6»; Кук с закрытым ноутбуком под рукой; на «walked» разворачивается и тихо уходит за левый край кадра; с экрана слетает стикер «INTEL INSIDE»
  '0|how Apple quietly walked out,': x => { const { t } = x, tw = W_(x, 'walked', .78);
    const v = drift({ cx: 880, cy: 520, k: 2.3 }, x, -20, 0, .04), P0 = WW.L.stand('stageC'), fsS = P0.fs;
    const wk = A.walk(t, { C: C.COOK, path: [P0.at, [300, 700]], t0: tw - .08, t1: tw + .85, fs: fsS, view: 'side' });
    const st = clamp((t - tw) / .7), SP = [700 - 160 * st, 330 + 560 * st * st], tr = A.turn(t, tw - .22, { view: 'front', facing: 1 }, { view: 'side', facing: -1 }, 5 / 30);   // разворот через 3/4
    scene(x, WW.L, v, { back: c => { WW.plane(c, v, 'screen', (q, w, h) => { q.fillStyle = 'rgba(20,40,80,.35)'; q.fillRect(0, 0, w, h); txt(q, 'MAC', w / 2, h * .4, h * .22, '#f4f6fa'); }); const S = toS(v, SP); insideSticker(c, S, 170 * v.k, 1, st * 4, st); },
      cast: [{ C: C.COOK, at: wk.at, fs: fsS, view: tr.view, facing: tr.facing, pose: wk.pose, swing: wk.swing, keys: [[0, 'calm']], sp: '',
        R: { k: 1, to: [wk.at[0] + 70 * fsS * (t < tw - .08 ? 1 : wk.facing), wk.at[1] - 470 * fsS] }, heldR: A.held(laptopClosed, { abs: 0, scale: 1.6, id: 'laptop' }) }] });
  },

  // #28 ОБЩИЙ Овальный кабинет: «6/6»; на «government» в кабинет входит дядя Сэм с ключом
  '0|and why the US government now': x => { const { ctx, t } = x, tg = W_(x, 'government', .54);
    const v = drift({ cx: 960, cy: 520, k: 1.2 }, x, -20, 0, .05), fsAt = OV.L.fsAt;
    const wk = A.walk(t, { C: C.SAM, path: [[60, 900], [640, 900]], t0: 0, t1: tg + .5, fs: fsAt, view: 'side' });   // входит с первого кадра (не пустой кабинет)
    scene(x, OV.L, v, { cast: [{ C: C.SAM, at: wk.at, fs: wk.fs, view: wk.view, facing: wk.facing, pose: wk.pose, swing: wk.swing, keys: [[0, 'smug']], sp: '', look: [.3, 0],
      R: { k: 1, to: [wk.at[0] + 170 * wk.fs, wk.at[1] - lerp(560, 800, ez(t, tg, .3)) * wk.fs] }, heldR: A.held(bigKey, { abs: lerp(-.5, -1.2, ez(t, tg, .3)), scale: 2.2, id: 'key' }) }] });
  },

  // #30 ОБЩИЙ магазин ПК 90-х: вместо полок — стена коробок ПК со стикерами «INTEL INSIDE» от пола до потолка; на «big» камера отскакивает назад — коробки стопками по всему залу
  '0|But first how do you get that big?': x => { const { t, cam } = x, tb = W_(x, 'big', 1.6), back = E.outCubic(clamp((t - tb + .05) / .3));
    const v = camView({ cx: 960, cy: lerp(470, 540, back), k: lerp(2.3, 1.0, back) * (1 + .04 * t / x.d) }, cam, .3, .5);
    scene(x, PC.L, v, { back: c => { boxWallFull(c, v); PC_FG.forEach(p => fgPlate(c, PC.L, v, p)); floorStacks(c, v); } }); },
};

// ---------- вещи гл. 0 ----------
// прототип под тканью в кисти (Джобс 2006)
const clothProto = () => A.held(q => { q.save(); q.lineJoin = 'round'; q.fillStyle = 'rgba(0,0,0,.3)'; q.beginPath(); q.ellipse(4, -40, 34, 46, 0, 0, 7); q.fill();   // серый свёрток над кистью
  q.fillStyle = '#9a9aa4'; q.beginPath(); q.moveTo(-30, -8); q.quadraticCurveTo(-38, -60, -12, -88); q.quadraticCurveTo(0, -98, 14, -88); q.quadraticCurveTo(38, -60, 30, -8); q.quadraticCurveTo(0, 4, -30, -8); q.closePath(); q.fill();
  q.lineWidth = 3; q.strokeStyle = INK; q.stroke(); q.strokeStyle = 'rgba(40,40,50,.45)'; q.lineWidth = 2.4; for (const [a, b, c2, d] of [[-18, -20, -6, -70], [4, -12, 12, -76], [20, -24, 22, -60]]) { q.beginPath(); q.moveTo(a, b); q.quadraticCurveTo((a + c2) / 2 + 6, (b + d) / 2, c2, d); q.stroke(); }
  q.fillStyle = '#7a7a84'; q.beginPath(); q.moveTo(-10, -6); q.lineTo(10, -6); q.lineTo(16, 10); q.lineTo(-16, 10); q.closePath(); q.fill(); q.lineWidth = 2.4; q.strokeStyle = INK; q.stroke(); q.restore(); }, { abs: 0, scale: 1.25, id: 'proto' });
// конверт с ярлыком в верхнем треугольнике (под клапаном) — нижнее поле чистое под оттиск штампа
function envLabeled(c, P, w, lab, a, sy) { envelope(c, P, w, '', a, sy); c.save(); c.translate(P[0], P[1]); c.rotate(a); c.scale(1, sy); txt(c, lab, 0, -w * .6 * .3, w * .6 * .16, INK, { max: w * .5 }); c.restore(); }
// пузырь «MY SLEEP SCHEDULE?» с тем же графиком внутри (шутка: сон скачет так же, как акция)
function sleepBubble(c, tail, Cc, w, h, k) { bubble(c, tail, Cc, w, h, ' ', k); if (k <= 0) return; const s = E.outBack(clamp(k)); c.save(); c.translate(Cc[0], Cc[1]); c.scale(s, s);
  txt(c, 'MY SLEEP SCHEDULE?', 0, -h * .25, h * .14, INK, { max: w * .8 }); c.fillStyle = '#0b1220'; c.beginPath(); c.roundRect(-w * .3, -h * .1, w * .6, h * .4, 10); c.fill();
  hookChart(c, -w * .33, -h * .1, w * .62, h * .4, 1, { axis: false, lw: 5 }); txt(c, 'z Z z', w * .38, -h * .02, h * .12, '#3a4aa0'); c.restore(); }
// большой латунный ключ (дядя Сэм): кольцо в кисти
const bigKey = q => { q.lineWidth = 3; q.strokeStyle = INK; q.fillStyle = '#d4a548'; q.beginPath(); q.arc(0, 0, 16, 0, 7); q.fill(); q.stroke(); q.fillStyle = '#2a2018'; q.beginPath(); q.arc(0, 0, 7, 0, 7); q.fill();
  q.fillStyle = '#d4a548'; q.fillRect(14, -5, 74, 10); q.strokeRect(14, -5, 74, 10); q.fillRect(70, 5, 8, 14); q.strokeRect(70, 5, 8, 14); q.fillRect(82, 5, 6, 10); q.strokeRect(82, 5, 6, 10); };
// закрытый ноутбук под мышкой/в кисти
const laptopClosed = q => { q.fillStyle = '#c8ccd4'; q.beginPath(); q.roundRect(-70, -8, 140, 16, 4); q.fill(); q.lineWidth = 2.2; q.strokeStyle = INK; q.stroke(); q.fillStyle = '#e8ecf2'; q.beginPath(); q.arc(0, 0, 4, 0, 7); q.fill(); };
// коробка iPhone 2007 (экран): центр, масштаб
export function iphoneBox(c, x, y, s, t, o = {}) { c.save(); c.translate(x, y); c.scale(s, s); const px = o.clean ? -150 : 0;   // clean: телефон на крышке слева, справа чистое поле (под штамп)
  c.fillStyle = 'rgba(0,0,0,.4)'; c.beginPath(); c.ellipse(20, 250, 420, 60, 0, 0, 7); c.fill();
  c.fillStyle = '#16161a'; c.beginPath(); c.moveTo(-330, -200); c.lineTo(330, -200); c.lineTo(380, -150); c.lineTo(380, 240); c.lineTo(-280, 240); c.lineTo(-330, 190); c.closePath(); c.fill(); c.lineWidth = 7; c.strokeStyle = INK; c.stroke();
  c.fillStyle = '#26262c'; c.beginPath(); c.moveTo(330, -200); c.lineTo(380, -150); c.lineTo(380, 240); c.lineTo(330, 190); c.closePath(); c.fill(); c.stroke();
  c.save(); c.translate(px, 0); c.fillStyle = '#0c0c10'; c.beginPath(); c.roundRect(-150, -170, 240, 340, 30); c.fill(); c.lineWidth = 5; c.strokeStyle = '#4a4a54'; c.stroke();   // телефон на крышке
  const g = c.createLinearGradient(-130, -140, 70, 120); g.addColorStop(0, '#2a6ac8'); g.addColorStop(1, '#0c2a5a'); c.fillStyle = g; c.fillRect(-130, -130, 200, 260);
  for (let i = 0; i < 12; i++) { c.fillStyle = ['#5ac85a', '#e8c04a', '#e85a4a', '#4aa8e8'][i % 4]; c.beginPath(); c.roundRect(-118 + (i % 4) * 48, -118 + Math.floor(i / 4) * 56, 36, 36, 8); c.fill(); }
  c.fillStyle = '#3a3a44'; c.beginPath(); c.arc(-30, 150, 12, 0, 7); c.fill(); c.restore();
  txt(c, 'iPhone', o.clean ? 200 : 230, o.clean ? -130 : 120, 52, '#d8d8e0', { wt: 400, font: 'Helvetica, Arial' }); c.restore(); }
// огни машин чистой комнаты: зажигаются волной вглубь с t0
function fabLights(c, v, t, t0) {   // ряды ламп под потолком: до слова комната в дежурном свете, на слове ряды включаются волной от камеры вглубь
  const ROWS = [[960, 140, 1500], [960, 250, 1060], [960, 320, 760], [960, 370, 560], [960, 410, 420]];
  const on = i => ez(t, t0 + i * .09, .08);   // ревью 1 (S6): общий свет кадра постоянный (дежурный полумрак), загораются только сами ряды ламп и огни машин
  c.save(); c.globalCompositeOperation = 'multiply'; c.fillStyle = 'rgba(70,64,90,.4)'; c.fillRect(0, 0, W, H); c.restore();
  ROWS.forEach(([cx, y, w], i) => { const u = on(i); if (u <= 0) return; const S = toS(v, [cx, y]), ww = w * v.k, th = Math.max(4, 12 * v.k * (1 - i * .15)); c.save(); c.globalCompositeOperation = 'screen';
    const g = c.createRadialGradient(S[0], S[1], 0, S[0], S[1], ww * .5); g.addColorStop(0, `rgba(255,236,150,${.3 * u})`); g.addColorStop(1, 'rgba(255,236,150,0)');   // мягкий ореол ряда (эллипс)
    c.save(); c.translate(S[0], S[1]); c.scale(1, .22); c.translate(-S[0], -S[1]); c.fillStyle = g; c.fillRect(S[0] - ww / 2, S[1] - ww / 2, ww, ww); c.restore();
    c.shadowColor = 'rgba(255,240,180,1)'; c.shadowBlur = 24 * u; c.fillStyle = `rgba(255,246,200,${.9 * u})`; c.fillRect(S[0] - ww * .45, S[1] - th / 2, ww * .9, th); c.restore(); });   // сама лампа-полоса
  [[300, 470], [610, 430], [1240, 430], [1620, 470], [820, 470], [1100, 470]].forEach((P, i) => { const u = on(i % 5); if (u <= 0) return; const S = toS(v, P); glowSpot(c, S[0], S[1], 50 * v.k, '120,255,140', .6 * u); c.fillStyle = `rgba(160,255,170,${u})`; c.beginPath(); c.arc(S[0], S[1], 6 * v.k, 0, 7); c.fill(); }); }
// #30: коробка ПК (экран), стена коробок от пола до потолка вместо полок, стопки на полу по залу, плейт поверх (прилавки и баннеры перед стеной)
function pcBox(c, x0, y0, w, h, i) { c.fillStyle = ['#d8c8a0', '#cfbe94', '#e0d0aa'][i % 3]; c.fillRect(x0, y0, w, h); c.lineWidth = Math.max(1, w * .03); c.strokeStyle = INK; c.strokeRect(x0, y0, w, h);
  if (w > 26) { txt(c, 'PC', x0 + w * .28, y0 + h / 2, h * .36, '#5a4a30'); insideSticker(c, [x0 + w * .7, y0 + h / 2], w * .36, 1, 0); } }
function boxWallFull(c, v) { const bw = 62, bh = 36; let i = 0; for (let y = 662 - bh, r = 0; y >= 330; y -= bh, r++) for (let x = 266 + (r % 2) * 20; x + bw <= 1658; x += bw) { const S = toS(v, [x, y]); pcBox(c, S[0], S[1], bw * v.k, bh * v.k, i++); } }
const PC_FG = [[[0, 498], [372, 498], [600, 540], [716, 606], [716, 650], [352, 938], [0, 938]], [[1920, 498], [1548, 498], [1320, 540], [1204, 606], [1204, 650], [1568, 938], [1920, 938]],
  [[805, 458], [1152, 458], [1152, 552], [1182, 552], [1182, 684], [742, 684], [742, 552], [805, 552]], [[630, 220], [730, 220], [730, 374], [630, 374]], [[1190, 220], [1290, 220], [1290, 374], [1190, 374]]];
function floorStacks(c, v) { let i = 0; for (const [y, xs] of [[705, [800, 1120]], [770, [760, 1160]], [850, [720, 1200, 900]], [940, [620, 1300, 1080]], [1050, [520, 1400, 170, 1750, 860]]]) for (const x0 of xs) {
  const sc = (y - 400) / 600, bw = 124 * sc, bh = 72 * sc, n = 3 + Math.floor(hash01(x0 * .37 + y) * 5), S = toS(v, [x0, y]);
  c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.ellipse(S[0], S[1], bw * v.k * .75, bh * v.k * .3, 0, 0, 7); c.fill();
  for (let k = 0; k < n; k++) { const Q = toS(v, [x0 - bw / 2 + (hash01(k * 7 + x0) - .5) * 10 * sc, y - (k + 1) * bh]); pcBox(c, Q[0], Q[1], bw * v.k, bh * v.k, i++); } } }
// стена коробок ПК со стикерами (вместо полок плейта): k — видимость
export function boxWall(c, v, t, k = 1) { if (k <= 0) return; for (let r = 0; r < 4; r++) for (let i = 0; i < 16; i++) { const P = [280 + i * 88 + (r % 2) * 20, 395 + r * 50], S = toS(v, P), w = 82 * v.k, h = 48 * v.k;
  c.fillStyle = ['#d8c8a0', '#cfbe94', '#e0d0aa'][(i + r) % 3]; c.fillRect(S[0] - w / 2, S[1] - h / 2, w, h); c.lineWidth = Math.max(1, 2 * v.k); c.strokeStyle = INK; c.strokeRect(S[0] - w / 2, S[1] - h / 2, w, h);
  txt(c, 'PC', S[0] - w * .25, S[1], h * .34, '#5a4a30'); insideSticker(c, [S[0] + w * .2, S[1]], w * .34, 1, 0); } }
// горы коробок на столах и в проходе (видны после отъезда): k — появление
function boxPiles(c, v, k) { for (let i = 0; i < 40; i++) { const side = i % 2 ? 1 : -1, col = Math.floor(i / 2), P = [960 + side * (420 + (col % 10) * 70 + (col > 9 ? 40 : 0)), 640 - (col > 9 ? 70 : 0) - (col % 3) * 42], S = toS(v, P), w = 66 * v.k, h = 40 * v.k;
  const u = clamp(k * 1.6 - (col % 10) * .06); if (u <= 0) continue; c.save(); c.globalAlpha = u; c.fillStyle = '#d8c8a0'; c.fillRect(S[0] - w / 2, S[1] - h / 2, w, h); c.lineWidth = 1.5; c.strokeStyle = INK; c.strokeRect(S[0] - w / 2, S[1] - h / 2, w, h); insideSticker(c, [S[0] + w * .18, S[1]], w * .32, 1); c.restore(); } }

// метки «N/6» и снимок — поверх (вне удара камеры ядра: метка не прыгает по краю кадра); удар штампа — в самом плане (точка — чистое поле предмета)
const tagOver = (n, word) => (ctx, s, t, d) => { listTag(ctx, n, t - .04); if (word) { const tw = W_({ s }, word, d * .6); freezeFrame(ctx, t - tw + .12 > 0 ? 1 : 0); } };
// подпись нижней трети — своя, с первого кадра плана (ревью 1, S8: на коротких планах подпись ядра не допечатывалась и закрывала конверты)
const lowerOver = (name, role) => (ctx, s, t) => TPL.lowerThird(ctx, t, { name, role, at: .02, x: 110 });
export const OVER = {
  '0|Intel saw almost every disaster coming.': lowerOver('PAUL OTELLINI', 'INTEL CEO 2005–2013'),
  "0|JOBS: It's a phone.": lowerOver('STEVE JOBS', 'APPLE CEO'),
  '0|why Intel turned down the iPhone,': tagOver(1, 'iPhone'),
  '0|how it could have bought Nvidia': tagOver(2),
  '0|why it said no to OpenAI,': tagOver(3, 'no'),
  '0|why the fanciest factories on Earth': tagOver(4),
  '0|how Apple quietly walked out,': tagOver(5),
  '0|and why the US government now': tagOver(6),
};
export const LAMP = { "0|And here's the crazy part.": true };
export const FLASH = {};
export const SKIP_PROPS = { ...skipAll(Object.keys(SHOTS)),
  "0|That's like every person in America": /./,                 // подпись места ядра «≈ 340 MILLION PEOPLE» не нужна — цифра в кадре на «America» ('lower:@year')
  '0|Intel saw almost every disaster coming.': /./, "0|JOBS: It's a phone.": /./ };   // нижние трети — свои (OVER)
