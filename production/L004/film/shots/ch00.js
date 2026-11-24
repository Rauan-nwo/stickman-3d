// film/shots/ch00.js — постановка гл. 0 «Hook» L004 (ведущий). Ключ плана — 'глава|начало текста' (film/keys.js), рисовальщик x => {...}:
// x = { ctx, s, t, d, T, cam, camAt, solo, API }. Время событий — только слова (W_ с запасным = s.ev/s.snap). Помощники — shots/lib.js (общие),
// локации — staging/*.js. Сквозные образы: штамп NO, THANKS (lib.noThanks/stampStrike), график INTC (lib.intc), стикер INTEL INSIDE.
// Список обещаний хука (#21–#28, «1/6…6/6»): каждый пункт — СНИМОК (кадр застывает в белой рамке) и рука CEO Intel бьёт по нему штампом.
// Подписи нижней трети и места — ядро; всё, что в «КАПСЕ» события, нарисовано в кадре (SKIP_PROPS).
import { W_ } from './common.js';
import { freezeFrame } from './common.js';
import { clamp, lerp, E, W, H, toS, camView, glowSpot, soft, person, A, INK, RED, BLUE, NV, CREAM, FONT, MONO, hero, preload, scene, drift, at, off, headP, chestP, waistP,
  pop, ez, drop, wob, txt, plaque, paper, envelope, folder, noThanks, stampMark, stampStrike, stampTool, handsetHeld, handsetAt2, intc, insideSticker, bubble, bigNum, billAt, coinAt, night, streak,
  fgPlate, fgItem, skipAll, hash01, armsOver } from './lib.js';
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
export function ceoEvening(ctx, v, on = 1, room = .42) { night(ctx, room, '30,26,60'); A.lamp(ctx, v, { P: LAMP_P, r: 300, on, pool: LAMP_POOL, room: .5 }); }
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

export const SHOTS = {
  // #2 СРЕДНИЙ зритель с телефоном: щурится на график INTC (весь) в телефоне; на «Bitcoin» над головой пузырь «₿ BITCOIN?»
  '0|Bitcoin?': x => { const { t } = x, tb = W_(x, 'Bitcoin', 0) + .05, fs = VS.fs, P = VS.at;
    const v = drift({ cx: 930, cy: 385, k: 1.65 }, x, 0, -10, .06), lift = ez(t, 0, .5);
    const ph = [P[0] + 70 * fs, P[1] - lerp(420, 470, lift) * fs];
    scene(x, KT.L, v, { cast: [viewer({ keys: [[0, 'question']], look: [.15, .45], tilt: .06 * Math.sin(t * 2.4), R: { k: 1, to: ph }, heldR: A.held(A.PROP.phone(intcScreen('весь'), 40, 80), { abs: -Math.PI / 2, scale: 2.1, id: 'phone' }) })],
      over: (c, r) => { const q = r[0]; if (q) bubble(c, [q.head[0] - 110 * q.s, q.head[1] - 80 * q.s], [q.head[0] - 400 * q.s, q.head[1] - 170 * q.s], 380 * q.s, 190 * q.s, '₿ BITCOIN?', (t - tb) / .3, { size: 50 * q.s }); } }); },

  // #3 КРУПНО зритель сонный: мешки под глазами, зевает (рука у рта); на «sleep» второй пузырь «MY SLEEP SCHEDULE?»
  '0|My sleep schedule?': x => { const { t } = x, ts = W_(x, 'sleep', .22), yawn = t > .02 && t < ts + .45;
    const v = drift({ cx: 930, cy: 330, k: 2.5 }, x, 0, 6, .05), hk = Math.sin(Math.PI * clamp(t / (ts + .55)));
    scene(x, KT.L, v, { cast: [viewer({ keys: [[0, 'worried']], mouth: yawn ? 'O' : undefined, look: [0, .1], tilt: -.1 * hk, lean: -.03 * hk })],
      over: (c, r) => { const q = r[0]; if (q) bubble(c, [q.head[0] - 300, q.head[1] - 120], [q.head[0] - 560, q.head[1] - 230], 660, 230, 'MY SLEEP SCHEDULE?', (t - ts) / .3, { size: 54 }); } }); },

  // #5 ВСТАВКА ноутбук зрителя на столе: на экране — этот же график; на «inside» в углу хлопает стикер «INTEL INSIDE»; на «watching» в экране отражается зритель
  "0|The company that's probably inside the computer": x => { const { ctx, t, T, cam } = x, ti = W_(x, 'inside', .9), tw = W_(x, 'watching', 2.12);
    const v = drift({ cx: 960, cy: 600, k: 3.2 }, x, -20, 0, .05);
    scene(x, KT.L, v, { blur: 6, over: c => { const z = .92 + (cam.z - 1) * .3 + .04 * ez(t, 0, x.d); c.save(); c.translate(W / 2, H / 2 + 60); c.scale(z, z);
      // ноутбук: экран (трапеция к нам), клавиатура
      c.fillStyle = 'rgba(0,0,0,.45)'; c.beginPath(); c.ellipse(0, 330, 760, 70, 0, 0, 7); c.fill();
      c.fillStyle = '#2a2c34'; c.beginPath(); c.moveTo(-700, 330); c.lineTo(700, 330); c.lineTo(560, 140); c.lineTo(-560, 140); c.closePath(); c.fill(); c.lineWidth = 8; c.strokeStyle = INK; c.stroke();
      c.fillStyle = '#3a3c46'; for (let r = 0; r < 4; r++) for (let i = 0; i < 13; i++) { const y = 160 + r * 34, sx = lerp(1, 1.18, r / 3); c.fillRect((-520 + i * 80) * sx, y, 66 * sx, 26); }
      c.fillStyle = '#1e2026'; c.beginPath(); c.roundRect(-600, -440, 1200, 580, 26); c.fill(); c.stroke();
      c.save(); c.beginPath(); c.rect(-560, -405, 1120, 515); c.clip(); c.translate(-560, -405); intcScreen('весь', clamp(.75 + t / 2))(c, 1120, 515);
      if (t > tw - .1) { c.globalAlpha = .3 * ez(t, tw - .1, .35); person(c, { cx: 560, cy: 257, k: 1 }, t, T, { C: C.VIEW, at: [560, 1060], fs: 1.05, view: 'front', keys: [[0, 'surprised']], sp: '', light: [0, -1] }); }
      c.restore(); insideSticker(c, [430, 260], 190, (t - ti) / .25, -.12); c.restore(); } }); },

  // #10 ОБЩИЙ трейдеры у табло: на «afternoon» табло INTC разом краснеет «INTC ▼», мониторы краснеют волной; трейдеры замирают (shock)
  '0|One afternoon.': x => { const { t } = x, ta = W_(x, 'afternoon', .24), red = ez(t, ta, .12);
    const v = drift({ cx: 990, cy: 470, k: 1.3 }, x, 0, -14, .05), P1 = TR.L.stand('trader2'), P2 = TR.L.stand('trader');
    const shock = (P, f, dl) => ({ keys: [[0, 'smile'], [ta + dl, 'shock']], look: t > ta + dl ? [f * .1, -.35] : [f * .4, 0],
      L: A.hand(t, [[0, null], [ta + dl, null], [ta + dl + .18, [P.at[0] - 120 * P.fs, P.at[1] - 760 * P.fs]]]), R: A.hand(t, [[0, null], [ta + dl, null], [ta + dl + .18, [P.at[0] + 120 * P.fs, P.at[1] - 760 * P.fs]]]) });
    scene(x, TR.L, v, { back: c => { tickerBoard(c, v, { text: red > .5 ? '▼ −9.8%' : '▲ 43.60', red }); monitors(c, v, ez(t, ta, .45)); },
      cast: [{ C: C.TRD2, ...P1, view: 'back', facing: 1, sp: '', ...shock(P1, 1, .05) }, { C: C.TRD, ...P2, view: 'back', facing: -1, sp: '', ...shock(P2, -1, .12) }] }); },

  // #13 СРЕДНИЙ зритель за ужином: вилка над тарелкой; на «four» из кармана вылетают купюры «−$400»; на «dinner» часы на стене «6 PM» (shock)
  '0|losing four hundred dollars before dinner.': x => { const { t } = x, tf = W_(x, 'four', .54), td = W_(x, 'dinner', 1.86);
    const S = KT.L.seat('seatL'), fs = S.fs, v = drift({ cx: 1000, cy: 450, k: 1.55 }, x, 16, 0, .05), plateP = [800, 596], CLK = [1440, 405];
    const fork = A.held(q => { q.lineWidth = 3; q.strokeStyle = '#c8c8d0'; q.lineCap = 'round'; q.beginPath(); q.moveTo(0, 0); q.lineTo(52, 0); q.stroke(); for (const dy of [-5, 0, 5]) { q.beginPath(); q.moveTo(52, dy * .6); q.lineTo(70, dy); q.stroke(); } }, { a: .2, id: 'fork' });
    const forkUp = t < td - .05, R = forkUp ? A.hand(t, [[0, [plateP[0] - 10, plateP[1] - 40]], [tf - .1, [plateP[0] - 10, plateP[1] - 40]], [tf + .15, [plateP[0] - 40, plateP[1] - 110]]]) : { k: 1, to: [plateP[0] - 40, plateP[1] - 110] };
    scene(x, KT.L, v, { cast: [{ ...A.seated({ C: C.VIEW, seat: S.at, fs, view: 'side', facing: 1, chair: false }), keys: [[0, 'happy'], [tf, 'shock']], sp: '', look: t > td ? [.3, -.25] : [.6, .2], R, heldR: forkUp ? fork : null }],
      back: c => { const Pp = toS(v, plateP), s = v.k * fs; c.save(); c.translate(Pp[0], Pp[1]); c.scale(1, .38); c.fillStyle = '#eeeae0'; c.beginPath(); c.arc(0, 0, 70 * s, 0, 7); c.fill(); c.lineWidth = 3; c.strokeStyle = INK; c.stroke();
        c.fillStyle = '#c8763a'; c.beginPath(); c.arc(0, 0, 40 * s, 0, 7); c.fill(); c.restore();
        // часы на фартуке кухни: стрелки идут к 6
        const Q = toS(v, CLK), r = 58 * v.k, hr = lerp(Math.PI * .85, Math.PI * .5, ez(t, td - .3, .4)) + Math.PI; c.save(); c.translate(Q[0], Q[1]); c.fillStyle = '#f2ead6'; c.beginPath(); c.arc(0, 0, r, 0, 7); c.fill(); c.lineWidth = 5; c.strokeStyle = INK; c.stroke();
        c.lineCap = 'round'; c.lineWidth = 5; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(hr - Math.PI / 2) * r * .5, Math.sin(hr - Math.PI / 2) * r * .5); c.stroke(); c.lineWidth = 3; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -r * .8); c.stroke(); c.restore();
        if (t > td) { glowSpot(c, Q[0], Q[1], r * 2, '255,220,150', .25 * ez(t, td, .2)); bigNum(c, '6 PM', Q[0] - r * 2.6, Q[1], 70, (t - td) / .25); } },
      over: (c, r) => { if (t < tf) return; for (let i = 0; i < 6; i++) { const u = (t - tf - i * .06) / .9; if (u <= 0) continue; const P0 = toS(v, [S.at[0] + 40 * fs, S.at[1] - 60 * fs]);
        billAt(c, [P0[0] + u * (220 + 90 * i) * v.k * .6, P0[1] - (u * 520 - u * u * 120) * v.k * .6 - i * 18], 90 * v.k * .6, u * (3 + i) + i); }
        const P0 = toS(v, [S.at[0] + 40 * fs, S.at[1] - 120 * fs]); bigNum(c, '−$400', P0[0] + 330, P0[1] - 140, 96, (t - tf) / .25, '#ff6a5a'); } }); },

  // #14 ОБЩИЙ кабинет CEO Intel 2006, вечер: на столе стопка бумаг; на «crazy» настольная лампа щёлкает и разгорается
  "0|And here's the crazy part.": x => { const { ctx, t } = x, tc = W_(x, 'crazy', .5), on = A.lampK(t, tc - .04, { dur: .3, flicker: .8 });
    const v = drift({ cx: 990, cy: 470, k: 1.35 }, x, -30, 0, .07);
    scene(x, CEO.L, v, { back: c => { deskSheet(c, v, [880, 588], 70, (q, w, h) => { q.fillStyle = 'rgba(40,40,50,.3)'; for (let i = 0; i < 6; i++) q.fillRect(w * .12, h * (.2 + i * .1), w * .7, 3); }, .2); },
      over: c => { night(c, .55, '24,22,56'); A.lamp(c, v, { P: LAMP_P, r: 320, on, pool: LAMP_POOL, room: .55 }); } }); },

  // #15 СРЕДНИЙ Отеллини за столом: на «disaster» на стол один за другим падают три конверта «iPHONE · NVIDIA · OPENAI» (подпись — ядро)
  '0|Intel saw almost every disaster coming.': x => { const { t } = x, td = W_(x, 'disaster', 1.24);
    const v = drift({ cx: 975, cy: 470, k: 2.05 }, x, 0, 8, .06), ENV = [['iPHONE', [870, 588], -.12], ['NVIDIA', [975, 594], .05], ['OPENAI', [1080, 586], .14]];
    const look = t < td ? [0, .35] : [lerp(-.3, .3, clamp((t - td) / .5)), .55];
    scene(x, CEO.L, v, { cast: [otDesk({ keys: [[0, 'calm'], [td + .1, 'surprised'], [td + .6, 'smug']], look, R: A.hand(t, [[0, [1055, 592]], [td + .55, [1055, 592]], [td + .8, [1085, 584]]]) })],
      items: [{ y: 2000, draw: c => ENV.forEach(([lab, P, a], i) => { const t0 = td + i * .16, u = clamp((t - t0) / .32); if (t < t0 - .25) return;
        const y = t < t0 ? lerp(P[1] - 520, P[1] - 60, (t - t0 + .25) / .25) : drop(t, t0, P[1], 60, .3), S = toS(v, [P[0], y]);
        envelope(c, S, 220, lab, a * u + (1 - u) * .5, lerp(1, .5, u), { size: 30 }); }) }],
      over: (c, r) => { armsOver(c, r[0]); ceoEvening(c, v); } }); },

  // #16 СВЕРХКРУПНО штамп над конвертами: рука Отеллини заносит штамп; на «thanks» он бьёт по верхнему конверту «NO, THANKS»
  '0|And said "no, thanks."': x => { const { ctx, t } = x, tt = W_(x, 'thanks', .9);
    const v = drift({ cx: 985, cy: 596, k: 5.2 }, x, 0, 0, .04);
    scene(x, CEO.L, v, { blur: 3, over: c => { ceoEvening(c, v); [['iPHONE', [-330, 30], -.12], ['NVIDIA', [300, 50], .1], ['OPENAI', [0, 0], .03]].forEach(([lab, d, a]) => envelope(c, [W / 2 + d[0], H / 2 + 80 + d[1]], 560, lab, a, .62, { size: 64 }));
      stampStrike(c, t, { C: C.OT, at: [W / 2, H / 2 + 80], t0: tt, k: 3.2, side: 1, w: 430, a: -.08, from: [W / 2 + 240, H / 2 - 260] }); } }); },

  // #17 КРУПНО Отеллини: отодвигает конверт двумя пальцами (smug)
  '0|OTELLINI: No, thanks.': x => { const { t } = x, u = ez(t, .05, .55), E0 = [lerp(990, 1060, u), 590];
    const v = drift({ cx: 990, cy: 470, k: 2.8 }, x, 8, 0, .05);
    scene(x, CEO.L, v, { cast: [otDesk({ keys: [[0, 'smug']], look: [.35, .3], R: { k: 1, to: [E0[0] - 60, E0[1] + 2] } })],
      items: [{ y: 830, draw: c => envelope(c, toS(v, E0), 300, 'NO, THANKS', .08, .5, { size: 40, col: RED }) }],
      over: (c, r) => { armsOver(c, r[0]); ceoEvening(c, v); } }); },

  // #18 КРУПНО Джобс у телефона (Apple, ночь): трубка у уха, в руке прототип под тканью (question); подпись — ядро
  "0|JOBS: It's a phone.": x => { const { t } = x, S = AP.L.seat('desk');
    const v = drift({ cx: 985, cy: 410, k: 2.7 }, x, -8, 0, .05), lift = ez(t, .05, .4);
    scene(x, AP.L, v, { cast: [{ C: C.JOBS, ...S, view: 'front', facing: 1, pose: { legs: [] }, keys: [[0, 'question']], light: [-1, -.4], look: [.2, .05],
      L: { k: 1, to: earOf(S, -1) }, heldL: handsetHeld(), R: { k: 1, to: [S.at[0] + 40 * S.fs, S.at[1] - lerp(60, 170, lift) * S.fs] }, heldR: clothProto() }] }); },

  // #19 СРЕДНИЙ Отеллини с трубкой: на «Exactly» кладёт трубку (smug); на «thanks» второй удар штампа «NO, THANKS» по листу на столе
  '0|OTELLINI: Exactly. No, thanks.': x => { const { t } = x, te = W_(x, 'Exactly', 0), tt = W_(x, 'thanks', 1.6);
    const v = drift({ cx: 985, cy: 480, k: 2.1 }, x, 0, 0, .05), SH = [1060, 590], tdown = te + .35;
    const pr = A.press(t, { t0: tt, at: SH, fs: OT_SEAT.fs, from: [1110, 556], to: [1110, 556], come: .4 });
    const Lh = A.hand(t, [[0, earOf(OT_SEAT, -1)], [tdown, earOf(OT_SEAT, -1)], [tdown + .35, [1180, 556]]]), onBase = t > tdown + .35;
    scene(x, CEO.L, v, { cast: [otDesk({ keys: [[0, 'smug']], look: t > tt - .5 ? [.2, .55] : t > tdown ? [.4, .3] : [-.1, .1],
      L: onBase ? A.hand(t, [[tdown + .35, [1180, 556]], [tdown + .6, [885, 592]]]) : Lh, heldL: onBase ? null : handsetHeld(), R: pr, heldR: stampTool() })],
      items: [{ y: 830, draw: c => { deskSheet(c, v, SH, 64, (q, w, h) => { txt(q, 'APPLE', w / 2, h * .16, h * .1, INK); q.fillStyle = 'rgba(40,40,50,.3)'; for (let i = 0; i < 5; i++) q.fillRect(w * .12, h * (.34 + i * .1), w * .7, 3); }, 0);
      } },
        { y: 700, draw: c => { if (onBase) handsetAt2(c, toS(v, [1240, 548]), .5 * v.k, Math.PI / 2 + .2); } }],
      over: (c, r) => { armsOver(c, r[0], { heldR: stampTool(), L: onBase }); if (pr.mark) noThanks(c, toS(v, SH), 130 * v.k / 2.1, 1, -.15); ceoEvening(c, v); } }); },

  // #21 ВСТАВКА коробка iPhone 2007 на столе Apple: «1/6»; на «iPhone» снимок и удар штампа «NO, THANKS» по коробке
  '0|why Intel turned down the iPhone,': x => { const { ctx, t } = x, ti = W_(x, 'iPhone', 1.3);
    const v = drift({ cx: 990, cy: 540, k: 3.6 }, x, -16, 0, .05);
    scene(x, AP.L, v, { blur: 3, over: c => { const z = 1 + .05 * ez(t, 0, x.d); c.save(); c.translate(W / 2, H / 2 + 60); c.scale(z, z); iphoneBox(c, 0, 0, 1.0, t); c.restore(); } });
  },

  // #22 ВСТАВКА стол совета Intel: «2/6»; на «Nvidia» рука кладёт на стол зелёную папку «NVIDIA»
  '0|how it could have bought Nvidia': x => { const { t } = x, tn = W_(x, 'Nvidia', .56);
    const v = drift({ cx: 1000, cy: 500, k: 1.9 }, x, 10, 0, .05), P = [1000, 625], u = ez(t, tn - .35, .35);
    scene(x, IB.L, v, { blur: 3, cast: [1, 2, 3].map(i => ({ C: i === 2 ? C.BOARD : i === 1 ? C.BG0 : C.BG3, ...IB.L.seat('b' + i), view: 'front', facing: 1, pose: { legs: [] }, keys: [[0, 'stone'], [tn + .1, i === 2 ? 'question' : 'stone']], sp: '', look: [0, .4] })),
      over: c => { const S = toS(v, [P[0], lerp(P[1] + 160, P[1], u)]), sy = lerp(.9, .42, u), fw = 400, hold = [S[0], S[1] + fw * .74 * sy * .42];
        folder(c, S, fw, 'NVIDIA', NV, -.05, sy, { size: 58 });
        const away = ez(t, tn + .12, .3), hp = [hold[0] + 260 * away, hold[1] + 420 * away];
        A.insertArm(c, { C: C.OT, sh: [W * .25, H + 120], hand: hp, k: 2.4, grip: away > 0 ? 'open' : 'pinch', side: 1 }); } }); },

  // #24 ОБЩИЙ лофт OpenAI: «3/6»; на доске «OPENAI»; на «no» снимок и штамп «NO, THANKS»
  '0|why it said no to OpenAI,': x => { const { ctx, t } = x, tn = W_(x, 'no', .44);
    const v = drift(OA.views.wide, x, 30, 0, .06);
    scene(x, OA.L, v, { back: c => OA.plane(c, v, 'board', (q, w, h) => { txt(q, 'OPENAI', w / 2, h * .42, h * .3, '#1c2a6a', { font: "'Segoe Print', 'Comic Sans MS', cursive", wt: 700 }); txt(q, 'AGI?', w * .78, h * .78, h * .14, '#2a6a3a', { font: "'Segoe Print', 'Comic Sans MS', cursive", wt: 700 }); }),
      cast: [{ C: hero('staffA'), ...OA.L.stand('board'), view: 'back', facing: 1, keys: [[0, 'calm']], sp: '', R: A.hand(t, [[0, [1120, 430]], [.6, [1200, 420]], [1.2, [1120, 440]]]), heldR: A.held(A.PROP.marker(), { a: -.3 }) },
        { C: hero('staffB'), ...OA.L.stand('center'), view: 'threeQuarter', facing: 1, keys: [[0, 'smile']], sp: '', look: [.4, -.1] }] });
  },

  // #25 ОБЩИЙ чистая комната Intel: «4/6»; на «fanciest» ряды машин зажигаются (огни-статусы волной вглубь)
  '0|why the fanciest factories on Earth': x => { const { t } = x, tf = W_(x, 'fanciest', .28);
    const v = drift({ cx: 960, cy: 520, k: 1.15 }, x, 0, -10, .1);
    scene(x, FAB.L, v, { over: c => fabLights(c, v, t, tf) }); },

  // #27 ОБЩИЙ сцена WWDC: «5/6»; на «walked» Кук уходит за кулисы с ноутбуком; с экрана слетает стикер «INTEL INSIDE»
  '0|how Apple quietly walked out,': x => { const { ctx, t } = x, tw = W_(x, 'walked', .78);
    const v = drift({ cx: 1000, cy: 500, k: 1.6 }, x, 30, 0, .05), P0 = WW.L.stand('stageC'), fsS = P0.fs;
    const wk = A.walk(t, { C: C.COOK, path: [P0.at, [1720, 700]], t0: tw - .1, t1: tw + 1.3, fs: fsS, view: 'side' });
    const st = clamp((t - tw) / .7), SP = [700 - 160 * st, 330 + 560 * st * st];
    scene(x, WW.L, v, { back: c => { WW.plane(c, v, 'screen', (q, w, h) => { q.fillStyle = 'rgba(20,40,80,.35)'; q.fillRect(0, 0, w, h); txt(q, 'MAC', w / 2, h * .4, h * .22, '#f4f6fa'); }); const S = toS(v, SP); insideSticker(c, S, 230 * v.k, 1, st * 4, st); },
      cast: [{ C: C.COOK, at: wk.at, fs: fsS, view: wk.view, facing: wk.facing, pose: wk.pose, swing: wk.swing, keys: [[0, 'calm']], sp: '', R: { k: 1, to: [wk.at[0] + 60 * fsS, wk.at[1] - 480 * fsS] }, heldR: A.held(laptopClosed, { abs: 0, id: 'laptop' }) }] });
  },

  // #28 ОБЩИЙ Овальный кабинет: «6/6»; на «government» в кабинет входит дядя Сэм с ключом
  '0|and why the US government now': x => { const { ctx, t } = x, tg = W_(x, 'government', .54);
    const v = drift({ cx: 960, cy: 520, k: 1.2 }, x, -20, 0, .05), fsAt = OV.L.fsAt;
    const wk = A.walk(t, { C: C.SAM, path: [[-120, 900], [640, 900]], t0: tg - .5, t1: tg + .6, fs: fsAt, view: 'side' });
    scene(x, OV.L, v, { cast: [{ C: C.SAM, at: wk.at, fs: wk.fs, view: wk.view, facing: wk.facing, pose: wk.pose, swing: wk.swing, keys: [[0, 'smug']], sp: '', look: [.3, 0],
      R: { k: 1, to: [wk.at[0] + 170 * wk.fs, wk.at[1] - 600 * wk.fs] }, heldR: A.held(bigKey, { abs: -.5, id: 'key' }) }] });
  },

  // #30 ОБЩИЙ магазин ПК 90-х: стена коробок ПК со стикерами «INTEL INSIDE»; на «big» камера отскакивает назад — коробок тысячи
  '0|But first how do you get that big?': x => { const { t, cam } = x, tb = W_(x, 'big', 1.6), back = E.outCubic(clamp((t - tb + .05) / .3));
    const v = camView({ cx: 960, cy: lerp(470, 520, back), k: lerp(2.3, 1.0, back) * (1 + .04 * t / x.d) }, cam, .3, .5);
    scene(x, PC.L, v, { back: c => boxWall(c, v, t, 1), over: c => { if (back > 0) boxPiles(c, v, back); } }); },
};

// ---------- вещи гл. 0 ----------
// прототип под тканью в кисти (Джобс 2006)
const clothProto = () => A.held(q => { q.save(); q.rotate(Math.PI / 2); q.fillStyle = 'rgba(0,0,0,.3)'; q.fillRect(-20, -6, 44, 74);
  q.fillStyle = '#6a2a2a'; q.beginPath(); q.moveTo(-24, -8); q.quadraticCurveTo(0, -16, 26, -8); q.lineTo(30, 66); q.quadraticCurveTo(0, 76, -28, 66); q.closePath(); q.fill(); q.lineWidth = 2.4; q.strokeStyle = INK; q.stroke();
  q.strokeStyle = 'rgba(255,200,180,.35)'; q.beginPath(); q.moveTo(-12, 0); q.quadraticCurveTo(-6, 30, -14, 60); q.stroke(); q.restore(); }, { abs: -Math.PI / 2, id: 'proto' });
// большой латунный ключ (дядя Сэм): кольцо в кисти
const bigKey = q => { q.lineWidth = 3; q.strokeStyle = INK; q.fillStyle = '#d4a548'; q.beginPath(); q.arc(0, 0, 16, 0, 7); q.fill(); q.stroke(); q.fillStyle = '#2a2018'; q.beginPath(); q.arc(0, 0, 7, 0, 7); q.fill();
  q.fillStyle = '#d4a548'; q.fillRect(14, -5, 74, 10); q.strokeRect(14, -5, 74, 10); q.fillRect(70, 5, 8, 14); q.strokeRect(70, 5, 8, 14); q.fillRect(82, 5, 6, 10); q.strokeRect(82, 5, 6, 10); };
// закрытый ноутбук под мышкой/в кисти
const laptopClosed = q => { q.fillStyle = '#c8ccd4'; q.beginPath(); q.roundRect(-70, -8, 140, 16, 4); q.fill(); q.lineWidth = 2.2; q.strokeStyle = INK; q.stroke(); q.fillStyle = '#e8ecf2'; q.beginPath(); q.arc(0, 0, 4, 0, 7); q.fill(); };
// коробка iPhone 2007 (экран): центр, масштаб
export function iphoneBox(c, x, y, s, t) { c.save(); c.translate(x, y); c.scale(s, s);
  c.fillStyle = 'rgba(0,0,0,.4)'; c.beginPath(); c.ellipse(20, 250, 420, 60, 0, 0, 7); c.fill();
  c.fillStyle = '#16161a'; c.beginPath(); c.moveTo(-330, -200); c.lineTo(330, -200); c.lineTo(380, -150); c.lineTo(380, 240); c.lineTo(-280, 240); c.lineTo(-330, 190); c.closePath(); c.fill(); c.lineWidth = 7; c.strokeStyle = INK; c.stroke();
  c.fillStyle = '#26262c'; c.beginPath(); c.moveTo(330, -200); c.lineTo(380, -150); c.lineTo(380, 240); c.lineTo(330, 190); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = '#0c0c10'; c.beginPath(); c.roundRect(-150, -170, 240, 340, 30); c.fill(); c.lineWidth = 5; c.strokeStyle = '#4a4a54'; c.stroke();   // телефон на крышке
  const g = c.createLinearGradient(-130, -140, 70, 120); g.addColorStop(0, '#2a6ac8'); g.addColorStop(1, '#0c2a5a'); c.fillStyle = g; c.fillRect(-130, -130, 200, 260);
  for (let i = 0; i < 12; i++) { c.fillStyle = ['#5ac85a', '#e8c04a', '#e85a4a', '#4aa8e8'][i % 4]; c.beginPath(); c.roundRect(-118 + (i % 4) * 48, -118 + Math.floor(i / 4) * 56, 36, 36, 8); c.fill(); }
  c.fillStyle = '#3a3a44'; c.beginPath(); c.arc(-30, 150, 12, 0, 7); c.fill();
  txt(c, 'iPhone', 230, 120, 52, '#d8d8e0', { wt: 400, font: 'Helvetica, Arial' }); c.restore(); }
// огни машин чистой комнаты: зажигаются волной вглубь с t0
function fabLights(c, v, t, t0) {   // ряды ламп под потолком: до слова комната в дежурном свете, на слове ряды включаются волной от камеры вглубь
  const ROWS = [[960, 140, 1500], [960, 250, 1060], [960, 320, 760], [960, 370, 560], [960, 410, 420]];
  const on = i => ez(t, t0 + i * .07, .08), lit = ROWS.reduce((a, _, i) => a + on(i), 0) / ROWS.length;
  c.save(); c.globalCompositeOperation = 'multiply'; c.fillStyle = `rgba(70,64,90,${(.5 * (1 - lit)).toFixed(3)})`; c.fillRect(0, 0, W, H); c.restore();
  ROWS.forEach(([cx, y, w], i) => { const u = on(i); if (u <= 0) return; const S = toS(v, [cx, y]); c.save(); c.globalCompositeOperation = 'screen';
    const g = c.createLinearGradient(0, S[1] - 40 * v.k, 0, S[1] + 160 * v.k); g.addColorStop(0, `rgba(255,236,150,${.55 * u})`); g.addColorStop(1, 'rgba(255,236,150,0)'); c.fillStyle = g; c.fillRect(S[0] - w * v.k / 2, S[1] - 40 * v.k, w * v.k, 200 * v.k); c.restore(); });
  [[300, 470], [610, 430], [1240, 430], [1620, 470], [820, 470], [1100, 470]].forEach((P, i) => { const u = on(i % 5); if (u <= 0) return; const S = toS(v, P); glowSpot(c, S[0], S[1], 50 * v.k, '120,255,140', .6 * u); c.fillStyle = `rgba(160,255,170,${u})`; c.beginPath(); c.arc(S[0], S[1], 6 * v.k, 0, 7); c.fill(); }); }
// стена коробок ПК со стикерами (вместо полок плейта): k — видимость
export function boxWall(c, v, t, k = 1) { if (k <= 0) return; for (let r = 0; r < 4; r++) for (let i = 0; i < 16; i++) { const P = [280 + i * 88 + (r % 2) * 20, 395 + r * 50], S = toS(v, P), w = 82 * v.k, h = 48 * v.k;
  c.fillStyle = ['#d8c8a0', '#cfbe94', '#e0d0aa'][(i + r) % 3]; c.fillRect(S[0] - w / 2, S[1] - h / 2, w, h); c.lineWidth = Math.max(1, 2 * v.k); c.strokeStyle = INK; c.strokeRect(S[0] - w / 2, S[1] - h / 2, w, h);
  txt(c, 'PC', S[0] - w * .25, S[1], h * .34, '#5a4a30'); insideSticker(c, [S[0] + w * .2, S[1]], w * .34, 1, 0); } }
// горы коробок на столах и в проходе (видны после отъезда): k — появление
function boxPiles(c, v, k) { for (let i = 0; i < 40; i++) { const side = i % 2 ? 1 : -1, col = Math.floor(i / 2), P = [960 + side * (420 + (col % 10) * 70 + (col > 9 ? 40 : 0)), 640 - (col > 9 ? 70 : 0) - (col % 3) * 42], S = toS(v, P), w = 66 * v.k, h = 40 * v.k;
  const u = clamp(k * 1.6 - (col % 10) * .06); if (u <= 0) continue; c.save(); c.globalAlpha = u; c.fillStyle = '#d8c8a0'; c.fillRect(S[0] - w / 2, S[1] - h / 2, w, h); c.lineWidth = 1.5; c.strokeStyle = INK; c.strokeRect(S[0] - w / 2, S[1] - h / 2, w, h); insideSticker(c, [S[0] + w * .18, S[1]], w * .32, 1); c.restore(); } }

// метки «N/6» и снимок со штампом — поверх (вне удара камеры ядра: метка не прыгает по краю кадра)
const tagOver = (n, word, P, w) => (ctx, s, t, d) => { listTag(ctx, n, t - .04); if (word) { const x = { ctx, s, t, d }; snapStamp(x, W_(x, word, d * .6), P, { w }); } };
export const OVER = {
  '0|why Intel turned down the iPhone,': tagOver(1, 'iPhone', [W / 2, H / 2 + 40], 560),
  '0|how it could have bought Nvidia': tagOver(2),
  '0|why it said no to OpenAI,': tagOver(3, 'no', [W / 2 + 60, H / 2 - 20], 600),
  '0|why the fanciest factories on Earth': tagOver(4),
  '0|how Apple quietly walked out,': tagOver(5),
  '0|and why the US government now': tagOver(6),
};
export const LAMP = { "0|And here's the crazy part.": true };
export const FLASH = {};
export const SKIP_PROPS = skipAll(Object.keys(SHOTS));
