// film/shots/ch07.js — постановка гл. 7 «The Man Who Wants Him Back» L003 (исполнитель гл. 5–8). Ключ — 'глава|начало текста'.
// Локации: L01 совет Nvidia (boardroom), L25 Овальный кабинет (oval), L22 кабинет Apple (apple11), L04 Конгресс (congress).
// Трамп — немой (его слова читает рассказчик: пост — только на экране телефона); реплики — вымышленные роли (EXEC, AIDE, JONES, BOARD MEMBER 1/2).
import { toS, lerpView } from '../../../L002/film/staging/common.js';
import * as BRD from '../staging/boardroom.js';
import * as OVL from '../staging/oval.js';
import * as A11 from '../staging/apple11.js';
import * as CNG from '../staging/congress.js';
import { jones, boardChair, boardMember, boardMember2, boardBg, headhunter, exec, aide, trump, cook, cook11, jensenB, congress } from '../chars_L3.js';
import { W_, EV, whipU } from './common.js';
import { V, stage, S, txt, plaque, box, jacket, poster, vane, framed, postScreen, clamp, lerp, E, W, H, glowSpot, A, INK, u01, camView, splitScene } from './lib58.js';

const C = { JO: jones(), BC: boardChair(), BM: boardMember(), B2: boardMember2(), NB: [boardBg(0), boardBg(1), boardBg(2)], H0: headhunter(0), H1: headhunter(1), EX: exec(), AI: aide(), TR: trump(), CK: cook(), CK11: cook11(), JN: jensenB(), CG: [congress(0), congress(1), congress(2)] };
const legsOff = { legs: [] };
const POST1 = 'TIM COOK of Apple. A Legend replaces a Legend!';
const seatB = (n, Cc, f, o = {}) => ({ C: Cc, ...BRD.L.seat(n), stance: f > 0 ? 'sitR' : 'sitL', view: 'threeQuarter', facing: f, keys: [[0, 'neutral']], sp: '', ...o });
// шкаф с открывающейся дверцей (L01, справа у стеллажа): open 0..1; внутри на плечиках кожанка
function wardrobe(c, v, open) { const P = q => toS(v, q), k = v.k; c.save(); c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = 5 * k / 2;
  const a = P([1640, 300]), b = P([1900, 300]), d = P([1900, 960]), e = P([1640, 960]); c.fillStyle = '#3a2618'; c.beginPath(); c.moveTo(...a); c.lineTo(...b); c.lineTo(...d); c.lineTo(...e); c.closePath(); c.fill(); c.stroke();
  const i0 = P([1660, 330]), i1 = P([1880, 940]); c.fillStyle = '#140c08'; c.fillRect(i0[0], i0[1], i1[0] - i0[0], i1[1] - i0[1]);
  c.strokeStyle = '#8a8a90'; c.lineWidth = 4 * k / 2; c.beginPath(); c.moveTo(...P([1665, 380])); c.lineTo(...P([1875, 380])); c.stroke();
  jacket(c, P([1770, 405]), 150 * k); c.strokeStyle = '#8a8a90'; c.beginPath(); c.moveTo(...P([1700, 410])); c.lineTo(...P([1770, 385])); c.lineTo(...P([1840, 410])); c.stroke();
  // дверца на петлях справа: открыта — повёрнута к нам, свободный край выступает влево; ручка у свободного края
  const ex = lerp(1880, 1560, open), hT = P([1650, 320]), hB = P([1650, 950]), eT = P([ex, 320 - 40 * open]), eB = P([ex, 950 + 40 * open]);
  c.fillStyle = open > .5 ? '#4a3220' : '#5a3c26'; c.strokeStyle = INK; c.lineWidth = 5 * k / 2; c.beginPath(); c.moveTo(...hT); c.lineTo(...eT); c.lineTo(...eB); c.lineTo(...hB); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = '#c8a040'; const hd = P([ex + 22, 640]); c.beginPath(); c.arc(hd[0], hd[1], 9 * k / 2, 0, 7); c.fill(); c.restore(); return [(1650 + ex) / 2, 640]; }
// телефон экраном к нам/к себе: flip 0 — тыльная сторона (к нам), 1 — экран к нам; P — центр (экран), w
function phoneFlip(c, P, w, flip, screen) { const h = w * 2, sx = Math.cos(Math.PI * (1 - flip)); c.save(); c.translate(...P); c.scale(Math.abs(sx) * .96 + .04, 1); c.lineWidth = Math.max(2, w * .04); c.strokeStyle = INK;
  c.fillStyle = '#1a1a20'; c.beginPath(); c.roundRect(-w / 2, -h / 2, w, h, w * .14); c.fill(); c.stroke();
  if (sx > 0) { c.save(); c.beginPath(); c.roundRect(-w * .44, -h * .46, w * .88, h * .92, w * .08); c.clip(); c.translate(-w * .44, -h * .46); screen(c, w * .88, h * .92); c.restore(); }
  else { c.fillStyle = '#3a3a44'; c.beginPath(); c.roundRect(-w * .3, -h * .42, w * .3, w * .3, w * .06); c.fill(); }
  c.restore(); }
// стопка коробок на кресле CEO (L01 head): основание — сиденье; drops: [{label, t}] сверху падают
const SEAT = [960, 497];
function stack(c, v, t, boxes, wob = 0) { const k = v.k; let y = SEAT[1]; const out = [];
  boxes.forEach((b, i) => { const w = (78 - i * 6) * k / 1, h = (40 - i * 3) * k, land = y, fall = b.t != null ? clamp((t - b.t + .3) / .3) : 1; if (fall <= 0) { y -= (40 - i * 3); return; }
    const yy = lerp(land - 500, land, fall * fall), bnc = t > b.t ? 6 * Math.exp(-(t - b.t) * 10) * Math.abs(Math.sin((t - b.t) * 30)) : 0, a = wob * (i + 1) * .5 + (i % 2 ? .03 : -.03);
    const P = toS(v, [SEAT[0] + wob * 60 * (i + 1), yy - bnc]); box(c, P, w, h, b.label, { a, col: i % 2 ? '#c09058' : '#b88850' }); y -= (40 - i * 3); out.push(P); }); return out; }

// кресло руководителя (вид спереди): P — низ ножек по центру, w — ширина спинки
function chair(c, P, w, col = '#3a2620') { const h = w * 1.5; c.save(); c.translate(...P); c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = Math.max(3, w * .025);
  c.fillStyle = '#2a2a30'; c.beginPath(); c.moveTo(0, -h * .32); c.lineTo(0, -h * .06); c.stroke(); for (const sd of [-1, 0, 1]) { c.beginPath(); c.moveTo(0, -h * .06); c.lineTo(sd * w * .42, 0); c.stroke(); c.beginPath(); c.arc(sd * w * .42, 0, w * .035, 0, 7); c.fill(); c.stroke(); }
  c.fillStyle = col; c.beginPath(); c.roundRect(-w * .5, -h * 1.02, w, h * .62, w * .16); c.fill(); c.stroke();
  c.strokeStyle = 'rgba(0,0,0,.4)'; for (const k of [-.2, .2]) { c.beginPath(); c.moveTo(k * w, -h * .96); c.lineTo(k * w, -h * .46); c.stroke(); } c.strokeStyle = INK;
  c.fillStyle = col; c.beginPath(); c.roundRect(-w * .56, -h * .44, w * 1.12, h * .14, w * .06); c.fill(); c.stroke();
  for (const sd of [-1, 1]) { c.beginPath(); c.roundRect(sd > 0 ? w * .46 : -w * .62, -h * .6, w * .16, h * .06, w * .03); c.fill(); c.stroke(); }
  c.restore(); }

export const SHOTS = {
  '7|So the pick to replace a CEO': x => { const { ctx, t } = x, tr = W_(x, 'replace', EV(x, 0, .6)), ti = W_(x, 'is', EV(x, 1, 2.46));   // СПЛИТ (своя отрисовка, ревью 2 #223): два пустых кресла с первого кадра; на «replace» слева «NVIDIA · JUST LEFT» (кожанка на спинке), на «is» справа «APPLE · JUST LEFT»
    const lab = q => clamp((t - q) / .2);
    splitScene(ctx, t, [{ lit: tr, draw: (c, cx, y, w, h) => { chair(c, [cx, y + h - 40], 230); jacket(c, [cx, y + h - 40 - 345 + 14], 200);
        txt(c, 'NVIDIA', cx, y + 70, 64, { col: `rgba(60,110,0,${.35 + .65 * lab(tr)})`, max: w - 40 }); txt(c, 'JUST LEFT', cx, y + 140, 50, { col: `rgba(176,32,42,${lab(tr)})`, max: w - 40 }); } },
      { lit: ti, draw: (c, cx, y, w, h) => { chair(c, [cx, y + h - 40], 230, '#2a2a34');
        txt(c, 'APPLE', cx, y + 70, 64, { col: `rgba(40,40,50,${.35 + .65 * lab(ti)})`, max: w - 40 }); txt(c, 'JUST LEFT', cx, y + 140, 50, { col: `rgba(176,32,42,${lab(ti)})`, max: w - 40 }); } }]); },
  '7|It named its first chairman ever: Harvey Jones.': x => { const { ctx, t } = x, tc = W_(x, 'chairman', EV(x, 0, .88));   // ОБЩИЙ совет (панорама вправо): на «chairman» Джонс во главе стола ставит перед собой табличку «CHAIRMAN»; на «Jones» — подпись
    const pin = E.inOutCubic(u01(t, tc - .2, .9)), v = camView(lerpView({ cx: 960, cy: 470, k: 1.3 }, { cx: 960, cy: 470, k: 3.6 }, pin), x.cam, .05, 0), H0 = BRD.L.seat('head'), hd = A.hand(t, [[tc - .45, null], [tc - .1, [960, 490]], [tc, [960, 496]], [tc + .3, null]]), placed = t >= tc;   // ревью 3 #214: k 3.2→3.6 — срез лица соседа уходит за кадр
    stage(x, BRD.L, v, { cast: [seatB('head', C.JO, 1, { view: 'front', keys: [[0, 'calm']], look: [0, .2], y: 811, pose: legsOff, R: hd.k > 0 ? hd : undefined }),
      seatB('L1.25', C.NB[0], 1), seatB('R1.25', C.NB[1], -1), seatB('L1.55', C.BC, 1, { look: [.7, -.2] }), seatB('R1.55', C.B2, -1, { look: [-.7, -.2] })],   // ревью 2 #214: общий шире (k 1.3, крайние целиком), на «chairman» наезд на Джонса. ревью 1 #214: крайние (L1.9/R1.9) убраны — были срезаны рамкой; наезд крупнее — Джонс читается
      items: [{ y: 812, draw: c => { const P = placed ? toS(v, [960, 510]) : hd.to ? toS(v, [hd.to[0], hd.to[1] + 14]) : null; if (P && (placed || hd.k > .6)) plaque(c, P, 70 * v.k, 'CHAIRMAN', { h: .3 }); } }] }); },
  '7|It hired headhunters, Heidrick Struggles,': x => { const { ctx, t } = x, th = W_(x, 'headhunters', EV(x, 0, .3));   // СРЕДНИЙ у края зала: на «headhunters» входят двое в тренчах и поднимают бинокли — смотрят на стол; на «Heidrick» — подпись фирмы
    const v = V(x, { cx: 1450, cy: 470, k: 1.1 }, .05, 0), f = BRD.fsAt;   // ревью 2 #215: кадр выше — макушки и бинокли в кадре до конца   // ревью 1 #215: головы в кадре
    const w0 = A.walk(t, { C: C.H0, path: [[2050, 900], [1500, 880]], t0: th - .2, t1: th + .55, fs: f, view: 'side', facing: -1 }), w1 = A.walk(t, { C: C.H1, path: [[2200, 960], [1690, 950]], t0: th - .05, t1: th + .7, fs: f, view: 'side', facing: -1 });
    const up0 = E.inOutCubic(u01(t, th + .6, .3)), up1 = E.inOutCubic(u01(t, th + .75, .3));
    const hh = (Cc, wk, up, o = {}) => { const hy = wk.at[1] - 705 * wk.fs, hx = wk.at[0] - 95 * wk.fs; return { C: Cc, at: wk.at, fs: wk.fs, view: up > 0 ? 'threeQuarter' : 'side', facing: -1, pose: wk.pose, swing: wk.swing, keys: [[0, 'smug']], look: [-.8, 0], sp: '',
      L: { k: up, to: [hx - 20 * wk.fs, hy] }, R: { k: up, to: [hx + 20 * wk.fs, hy + 6] },
      after: (c, q) => { if (up > .3) { const P = [(q.hl[0] + q.hr[0]) / 2, (q.hl[1] + q.hr[1]) / 2 - 4 * q.s]; c.save(); c.translate(...P); c.fillStyle = '#1c1c22'; c.strokeStyle = INK; c.lineWidth = 3 * q.s;
        for (const sd of [-1, 1]) { c.beginPath(); c.roundRect(-30 * q.s, sd * 22 * q.s - 18 * q.s, 70 * q.s, 36 * q.s, 8 * q.s); c.fill(); c.stroke(); } c.restore(); A.track(c, 'binoc', P, 'held'); } }, ...o }; };
    stage(x, BRD.L, v, { cast: [hh(C.H0, w0, up0), hh(C.H1, w1, up1)] }); },
  '7|to find a new CEO.': x => { const { ctx, t } = x, tc = W_(x, 'CEO', EV(x, 0, .98)), k = u01(t, tc - .06, .12), sh = t > tc ? 6 * Math.exp(-(t - tc) * 12) * Math.sin((t - tc) * 80) : 0;   // ВСТАВКА стена у доски: на «CEO» на стену шлёпается объявление «WANTED: CEO» (рука прижимает и уходит)
    const v = V(x, { cx: 175, cy: 380, k: 2.6 }, .1), P = toS(v, [170, 360]), hand = A.hand(t, [[tc - .45, null], [tc - .02, [P[0] + 60, P[1] + 40]], [tc + .25, [P[0] + 60, P[1] + 40]], [tc + .6, null]]);
    const carry = t < tc ? hand.k : 1, PP = [lerp(W * .72, P[0], carry) - (1 - carry) * 0, lerp(H + 420, P[1], carry)];   // ревью 1 #216: объявление приносит рука (не возникает на стене)
    ctx.save(); ctx.translate(0, sh); stage(x, BRD.L, v, { over: c => { if (hand.k > .02 || t >= tc) poster(c, PP, 480, 640, [['WANTED', .2, '#1c1a22'], ['CEO', .32, '#b0202a'], ['APPLY: THE BOARD', .07, '#3a3a44']], { k: t < tc ? 1 : 1, ys: [.25, .55, .85], a: t < tc ? -.12 * (1 - carry) - .03 : -.03 });
      if (hand.k > .02) A.insertArm(c, { C: C.H0, sh: [W * .62, H - 40], hand: [lerp(W * .62, hand.to[0], hand.k), lerp(H - 40, hand.to[1], hand.k)], k: 4, cuff: '#2e2e34', grip: 'open' }); } }); ctx.restore();
    A.track(ctx, 'poster', PP, t >= tc ? 'placed' : 'held'); },
  '7|JONES: We are not planning to bring Jensen back.': x => { const { ctx, t } = x, tb = W_(x, 'back', EV(x, 0, 1.4)), sh = E.inOutCubic(u01(t, tb - .25, .3));   // КРУПНО Джонс у шкафа: в шкафу на плечиках кожанка; на «back» Джонс закрывает дверцу (кисть на ручке ведёт её до щелчка)
    const v = V(x, { cx: 1600, cy: 470, k: 1.65 }, .15, .2), JA = [lerp(1450, 1610, sh), 905], ex = (1650 + lerp(1560, 1880, sh)) / 2; let hd = null;
    stage(x, BRD.L, v, { back: c => { hd = wardrobe(c, v, 1 - sh); },
      cast: [{ C: C.JO, at: JA, view: 'threeQuarter', facing: 1, keys: [[0, 'calm']], look: t < tb - .3 ? [-.3, 0] : [.7, 0], R: { k: E.inOutCubic(u01(t, tb - .6, .35)), to: [ex, 640] } }] });
    A.track(ctx, 'door', toS(v, hd || [ex, 640]), 'held'); },
  '7|But Washington has other plans.': x => { const { ctx, t } = x, tw = W_(x, 'Washington', EV(x, 0, .12)), tc = W_(x, 'changing', EV(x, 1, 2.5));   // ОБЩИЙ Овальный кабинет: на «Washington» Трамп берёт со стола телефон; на «changing» флюгер на столе разворачивается
    const v = V(x, { cx: 960, cy: 520, k: 1.3 }, .3), seat = { ...OVL.L.seat('desk'), at: [960, 590] }, pk0 = A.hand(t, [[tw - .1, null], [tw + .3, [1040, 552]], [tw + .7, [1000, 500]]]), got = t > tw + .3, tap = t > tw + 1 ? 5 * Math.max(0, Math.sin((t - tw) * 13)) : 0, pk = pk0.to ? { ...pk0, to: [pk0.to[0], pk0.to[1] + tap] } : pk0;   // ревью 1 #218: Трамп печатает (кисть с телефоном подрагивает в такт)
    const ang = t < tc ? 0 : (t - tc) * 9 * Math.exp(-(t - tc) * .8) + Math.PI * E.outCubic(u01(t, tc, 1.2));
    stage(x, OVL.L, v, { cast: [{ C: C.TR, ...seat, stance: 'sitR', view: 'front', facing: 1, keys: [[0, 'calm']], look: got ? [.2, .5] : [0, 0], y: 731, pose: legsOff, R: pk.k > 0 ? pk : undefined,
      heldR: got ? A.held(A.PROP.phone(postScreen('', { head: 'TRUTH' }), 36, 74), { abs: -Math.PI / 2, id: 'phone' }) : null }],
      items: [{ y: 731, draw: c => { if (!got) { const P = toS(v, [1040, 556]); c.save(); c.translate(...P); c.scale(1, .4); c.fillStyle = '#1a1a20'; c.fillRect(-20 * v.k, -36 * v.k, 40 * v.k, 72 * v.k); c.restore(); }
        vane(c, toS(v, [830, 556]), 70 * v.k, ang); } }] }); },
  '7|The same day Jensen resigned, the President had': x => { const { ctx, t } = x, tr = W_(x, 'resigned', EV(x, 0, .8)), tp = W_(x, 'pick', EV(x, 1, 2.86));   // КРУПНО телефон в руке Трампа (через плечо): пост набирается; на «pick» большой палец жмёт «POST»
    const v = V(x, { cx: 960, cy: 470, k: 2.4 }, .1), n = POST1.length * clamp((t - .2) / Math.max(.5, tp - .5)), press = t > tp - .08 && t < tp + .18, sent = t > tp + .05;
    stage(x, OVL.L, v, { blur: 6, over: c => { c.fillStyle = 'rgba(20,12,4,.25)'; c.fillRect(0, 0, W, H); const P = [W * .5, H * .52], w = 380, h = 760;
      c.save(); c.translate(...P); c.rotate(-.05); c.fillStyle = '#1a1a20'; c.strokeStyle = INK; c.lineWidth = 6; c.beginPath(); c.roundRect(-w / 2, -h / 2, w, h, 40); c.fill(); c.stroke();
      c.save(); c.beginPath(); c.roundRect(-w * .45, -h * .46, w * .9, h * .92, 24); c.clip(); c.translate(-w * .45, -h * .46); postScreen(POST1, { n, btn: press ? 1 : 0, head: sent ? 'POSTED' : 'NEW POST' })(c, w * .9, h * .92); c.restore(); c.restore();
      const btn = [P[0] + 86, P[1] + 276], tip = press ? [btn[0] + 60, btn[1] + 8] : [btn[0] + 95, btn[1] + 60];   // ревью 1 #219: центр кнопки POST с учётом поворота телефона
      // правка Рауана #219: один указательный палец (pointF) снизу-справа жмёт правый край POST — надпись открыта; рукав пиджака Трампа, манжета; кисть по размеру телефона
      const ka = 3.6, fa = -2.35, rr0 = 13.5 * ka * 2.3, hp = [tip[0] - Math.cos(fa) * rr0, tip[1] - Math.sin(fa) * rr0];
      A.insertArm(c, { C: C.TR, sh: [hp[0] + 330, hp[1] + 520], hand: hp, k: ka, cuff: '#f4f4f0', grip: 'pointF', a: fa });
      if (sent) glowSpot(c, btn[0], btn[1], 160, '120,170,255', .5 * Math.exp(-(t - tp) * 3)); A.track(c, 'phone', P, 'held'); } }); },
  "7|EXEC: Doesn't Tim Cook already have a job?": x => { const { ctx, t } = x, tj = W_(x, 'job', EV(x, 0, 1.46)), fl = E.inOutCubic(u01(t, tj - .25, .3));   // КРУПНО руководитель с телефоном: смотрит в экран; на «job» разворачивает телефон экраном к нам — пост «A Legend replaces a Legend!»
    const v = V(x, { cx: 1300, cy: 470, k: 1.9 }, .15, .2), EA = [1300, 960], f = BRD.fsAt(960), HP = [EA[0] + lerp(90, 150, fl) * f, EA[1] - lerp(430, 470, fl) * f];   // ревью 1 #221: телефон ниже подбородка и в сторону, голова в кадре
    stage(x, BRD.L, v, { blur: 3, cast: [{ C: C.EX, at: EA, view: 'threeQuarter', facing: 1, keys: [[0, 'neutral'], [tj, 'surprised']], look: fl > .5 ? [-.2, 0] : [.3, .6], R: { k: 1, to: HP }, L: { k: .4, to: [EA[0] - 60 * f, EA[1] - 330 * f] },
      after: (c, o) => { phoneFlip(c, [o.hr[0] + 6 * o.s, o.hr[1] - 70 * o.s], 72 * o.s, fl, postScreen(POST1, { head: 'TRUTH' })); c.fillStyle = INK; c.beginPath(); c.arc(o.hr[0], o.hr[1], 12 * o.s, 0, 7); c.fill(); A.track(c, 'phone', o.hr, 'held'); } }] }); },
  "7|AIDE: He stepped down as Apple's CEO in": x => { const { ctx, t } = x, ts = W_(x, 'September', EV(x, 0, 2.04)), fl = u01(t, ts - .1, .3);   // ОБЩИЙ кабинет Кука: Кук за столом, AIDE у края говорит; на «September» табличка на двери «CEO» переворачивается в «CHAIRMAN»
    const v = V(x, { cx: 1100, cy: 520, k: 1.25 }, .3), seat = A11.L.seat('desk'), sx = Math.cos(Math.PI * fl);
    stage(x, A11.L, v, { back: c => { const Q = A11.L.quad('doorPlaque'), a = toS(v, Q[0]), b = toS(v, Q[2]), cx = (a[0] + b[0]) / 2, w = b[0] - a[0], h = b[1] - a[1]; c.save(); c.translate(cx, (a[1] + b[1]) / 2); c.scale(Math.abs(sx) * .95 + .05, 1);
        c.fillStyle = '#c8a860'; c.strokeStyle = INK; c.lineWidth = 2; c.fillRect(-w / 2, -h / 2, w, h); c.strokeRect(-w / 2, -h / 2, w, h); txt(c, sx > 0 ? 'CEO' : 'CHAIRMAN', 0, 0, h * .46, { col: '#2a1c0c', max: w * .9 }); c.restore(); },
      cast: [{ C: C.CK, ...seat, stance: 'sitR', view: 'front', facing: 1, keys: [[0, 'calm']], look: [0, .2], sp: '' },
        { C: C.AI, at: [580, 980], view: 'threeQuarter', facing: 1, keys: [[0, 'neutral']], look: [.5, -.1], R: { k: E.inOutCubic(u01(t, ts - .3, .3)) * (t < ts + 1.4 ? 1 : 0), to: [760, 560] } }] }); },
  "7|In under two weeks, the President's pick went": x => { const { ctx, t } = x, tc = W_(x, 'Cook', EV(x, 0, 2.76));   // ОБЩИЙ Овальный кабинет (панорама вправо): Трамп держит кожанку за воротник; на «Cook» протягивает её к портрету Кука на подставке справа
    const v = V(x, { cx: 1060, cy: 560, k: 1.35 }, .4), TA = [940, 900], f = OVL.fsAt(900), ext = E.inOutCubic(u01(t, tc - .3, .35));
    stage(x, OVL.L, v, { cast: [{ C: C.TR, at: TA, view: 'threeQuarter', facing: 1, keys: [[0, 'calm'], [tc, 'smile']], look: [.6 * ext + .2, 0], R: { k: 1, to: [TA[0] + lerp(70, 200, ext) * f, TA[1] - lerp(470, 560, ext) * f] },
      after: (c, o) => { jacket(c, [o.hr[0] + 4 * o.s, o.hr[1] + 10 * o.s], 150 * o.s, { a: .05 }); c.fillStyle = INK; c.beginPath(); c.arc(o.hr[0], o.hr[1], 12 * o.s, 0, 7); c.fill(); A.track(c, 'jacket', o.hr, 'held'); } }],
      items: [easel(v, [1450, 860], C.CK, 'TIM COOK'), easel(v, [560, 860], C.JN, 'JENSEN HUANG')]   /* ревью 2 #228: мольберт правее — не срезан на наезде */ }); },
  '7|back to the man who just quit.': x => { const { ctx, t } = x, tq = W_(x, 'quit', EV(x, 0, 1.62)), tv = A.turn(t, tq - .45, { view: 'threeQuarter', facing: 1 }, { view: 'threeQuarter', facing: -1 }, 6 / 30), ext = E.inOutCubic(u01(t, tq - .2, .35));   // КРУПНО Трамп с кожанкой: на «quit» разворачивается и протягивает кожанку к портрету Дженсена слева
    const v = V(x, { cx: 860, cy: 520, k: 1.9 }, .15), TA = [940, 900], f = OVL.fsAt(900), sd = tv.facing;
    stage(x, OVL.L, v, { cast: [{ C: C.TR, at: TA, ...tv, keys: [[0, 'calm']], look: [sd * .6, 0], R: { k: 1, to: sd > 0 ? [TA[0] + 170 * f, TA[1] - 530 * f] : [TA[0] - lerp(70, 140, ext) * f, TA[1] - lerp(470, 520, ext) * f] },   // ревью 1 #229: кожанка всё время в правой кисти, старт = конец #228 (рука вытянута)
      after: (c, o) => { const P = o.hr; jacket(c, [P[0], P[1] + 10 * o.s], 150 * o.s); c.fillStyle = INK; c.beginPath(); c.arc(P[0], P[1], 12 * o.s, 0, 7); c.fill(); A.track(c, 'jacket', P, 'held'); } }],
      items: [easel(v, [560, 860], C.JN, 'JENSEN HUANG')] }); },
  '7|BOARD MEMBER: Can he do that?': x => { const { ctx, t, s } = x, tw = s.whip?.t ?? .87, td = W_(x, 'do', EV(x, 0, .22)), th = W_(x, 'hard', 2.75), wu = whipU(t, tw);   // СРЕДНИЙ член совета показывает на телефон (пост на экране) -> вип-пан на BOARD MEMBER 2: на «hard» кладёт свой телефон экраном вниз — он тут же звонит
    const va = V(x, { cx: 600, cy: 505, k: 1.75 }, .15, .3), vb = V(x, { cx: 1330, cy: 500, k: 1.75 }, .15, .3), v = lerpView(va, vb, clamp(wu));   // ревью 3: камера выше и шире — макушки не у кромки
    const PA = [610, 640], PB = [1365, 615], pt = E.inOutCubic(u01(t, td - .2, .25)), dn = A.hand(t, [[th - .5, [1385, 575]], [th, PB], [th + .3, PB], [th + .7, null]]), ring = t > th + .35;
    stage(x, BRD.L, v, { cast: [seatB('L1.9', C.BM, 1, { sp: 'BOARD MEMBER', keys: [[0, 'worried']], look: [.5, .3], y: 811, pose: legsOff, R: { k: pt, to: [PA[0] - 10, PA[1] - 40] } }),
      seatB('R1.9', C.B2, -1, { sp: 'BOARD MEMBER 2', keys: [[0, 'calm']], look: [-.4, .3], y: 811, pose: legsOff, L: dn.k > 0 ? dn : undefined, heldL: t < th ? A.held(A.PROP.phone(null, 46, 94), { abs: -Math.PI / 2, id: 'phone2' }) : null })],
      items: [{ y: 812, draw: c => { const P = toS(v, PA), u = v.k * 1.5; c.save(); c.translate(...P); c.rotate(-.12); c.scale(1, .72);   // ревью 3 #230: телефон с постом на экране (был белый квадрат)
          c.fillStyle = '#16161c'; c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.roundRect(-24 * u, -44 * u, 48 * u, 88 * u, 7 * u); c.fill(); c.stroke();
          c.fillStyle = '#f2f4f8'; c.fillRect(-20 * u, -38 * u, 40 * u, 76 * u); c.fillStyle = '#1d9bf0'; c.fillRect(-20 * u, -38 * u, 40 * u, 9 * u);
          c.fillStyle = '#2a2a34'; c.beginPath(); c.arc(-12 * u, -20 * u, 5 * u, 0, 7); c.fill(); c.fillRect(-4 * u, -23 * u, 20 * u, 3 * u);
          c.fillStyle = '#6a6c78'; for (let i = 0; i < 5; i++) c.fillRect(-15 * u, (-8 + i * 8) * u, (i === 4 ? 16 : 30) * u, 3.2 * u); c.restore();
          if (t >= th) { const Q = toS(v, PB), j = ring ? 3 * Math.sin(t * 90) : 0; c.save(); c.translate(Q[0] + j, Q[1]); c.rotate(.1); c.scale(1, .6); c.fillStyle = '#1a1a22'; c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.roundRect(-26 * v.k, -46 * v.k, 52 * v.k, 92 * v.k, 8 * v.k); c.fill(); c.stroke();
              c.strokeStyle = 'rgba(120,130,150,.8)'; c.lineWidth = 2; c.beginPath(); c.roundRect(-20 * v.k, -40 * v.k, 40 * v.k, 80 * v.k, 6 * v.k); c.stroke();   // спинка (экран вниз)
              if (ring) { c.strokeStyle = 'rgba(160,200,255,.9)'; c.lineWidth = 3; c.beginPath(); c.roundRect(-27 * v.k, -47 * v.k, 54 * v.k, 94 * v.k, 9 * v.k); c.stroke(); } c.restore();   // ревью 3 #230: свет экрана — тонкий кант, без пятна
            if (ring) { c.save(); c.strokeStyle = 'rgba(240,236,224,.95)'; c.lineWidth = 4; c.lineCap = 'round'; const b = Math.sin(t * 40) > 0 ? 1 : 0;   // вибрация: короткие черты по бокам
              for (const sd of [-1, 1]) for (let i = 0; i < 2; i++) { const xx = Q[0] + sd * (44 + i * 14 + b * 4) * v.k; c.beginPath(); c.moveTo(xx, Q[1] - (14 - i * 3) * v.k); c.lineTo(xx, Q[1] + (14 - i * 3) * v.k); c.stroke(); } c.restore(); }
            A.track(c, 'phone2', Q, 'lying'); } } }] }); },
  "7|Because the next boss doesn't just inherit the": x => { const { ctx, t } = x, tc = W_(x, 'chips', EV(x, 0, 2.32)), dn = E.inOutCubic(u01(t, tc - .6, .6)), rel = u01(t, tc + .05, .4);   // ВСТАВКА пустое кресло CEO во главе стола: на «chips» две руки сверху ставят на сиденье коробку «CHIPS» и уходят
    const v = V(x, { cx: 960, cy: 440, k: 3.6 }, .1), P = toS(v, [960, lerp(250, SEAT[1], dn)]), w = 78 * v.k;
    stage(x, BRD.L, v, { over: c => { box(c, P, w, 40 * v.k, 'CHIPS'); const up = [0, -H * rel * .9];
      for (const sd of [-1, 1]) A.insertArm(c, { C: C.EX, sh: [P[0] + sd * 260 + up[0], -90 + up[1]], hand: [P[0] + sd * (w / 2 + 6) + up[0], P[1] - 40 * v.k * .5 + up[1]], k: 3.6, cuff: '#dbe8f6', grip: 'open', side: sd });
      A.track(c, 'box', P, dn < 1 ? 'held' : 'placed'); } }); },
  '7|They inherit China, export rules, and Congress.': x => { const { ctx, t } = x, t1 = W_(x, 'China', EV(x, 0, .42)), t2 = W_(x, 'export', EV(x, 1, 1.42)), t3 = W_(x, 'Congress', EV(x, 2, 2.52));   // СВЕРХКРУПНО стопка на кресле CEO: на «China» падает «CHINA», на «export» — «EXPORT RULES», на «Congress» — «CONGRESS»; стопка шатается
    const v = V(x, { cx: 960, cy: 400, k: 4.4 }, .08), wob = t > t3 ? .06 * Math.sin((t - t3) * 9) * Math.exp(-(t - t3) * 1.2) : 0;
    stage(x, BRD.L, v, { over: c => { const P = stack(c, v, t, [{ label: 'CHIPS' }, { label: 'CHINA', t: t1 }, { label: 'EXPORT RULES', t: t2 }, { label: 'CONGRESS', t: t3 }], wob); A.track(c, 'stack', P[0] || [W / 2, H / 2], 'lying'); } }); },
  '7|to sit down with three House committees.': x => { const { ctx, t } = x, t3 = W_(x, 'three', EV(x, 0, .84));   // ОБЩИЙ зал слушаний (отъезд): на «three» загораются три таблички комитетов на президиуме; в центре стол свидетеля «MR. HUANG», кресло пустое
    const v = V(x, lerpView({ cx: 960, cy: 540, k: 1.15 }, { cx: 960, cy: 480, k: 1.4 }, E.inOutCubic(u01(t, t3 + .3, 1.2))), .1, .2), names = ['ENERGY & COMMERCE', 'FOREIGN AFFAIRS', 'SELECT CMTE. ON CCP'];
    stage(x, CNG.L, v, { cast: [0, 1, 2].map(i => ({ C: C.CG[i], at: [[560, 470], [960, 470], [1360, 470]][i], fs: .3, pin: 'seat', stance: 'sitR', view: 'front', facing: 1, pose: legsOff, keys: [[0, 'neutral']], look: [0, .4], sp: '' })),
      back: c => { const Q = CNG.L.quad('nameplate'), a = toS(v, Q[0]), b = toS(v, Q[2]); txt(c, 'MR. HUANG', (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (b[1] - a[1]) * .5, { col: '#1c1a22', max: (b[0] - a[0]) * .9 }); },
      items: [{ y: 2000, draw: c => [560, 960, 1360].forEach((X, i) => { const on = u01(t, t3 + i * .12, .1); const P = toS(v, [X, 560]); c.save(); c.fillStyle = on > 0 ? '#f4e8c4' : '#6a5a40'; c.strokeStyle = INK; c.lineWidth = 3;
        c.fillRect(P[0] - 175 * v.k, P[1] - 34 * v.k, 350 * v.k, 68 * v.k); c.strokeRect(P[0] - 175 * v.k, P[1] - 34 * v.k, 350 * v.k, 68 * v.k); txt(c, names[i], P[0], P[1], 34 * v.k, { col: on > 0 ? '#1c1a22' : '#3a2e20', max: 330 * v.k }); c.restore();   // ревью 1 #234: подписи ×2
        if (on > 0) glowSpot(c, P[0], P[1], 170 * v.k, '255,226,160', .3 * on); }) }] });
    A.track(ctx, 'plates', [W / 2, H / 2], 'lying'); },
  '7|The man who left still has to answer the': x => { const { ctx, t } = x, tq = W_(x, 'questions', EV(x, 0, 2.02)), on = t >= tq ? 1 : 0;   // КРУПНО стол свидетеля: табличка «MR. HUANG», микрофоны, пустое кресло; на «questions» на микрофоне загорается красный огонёк
    const v = V(x, { cx: 960, cy: 610, k: 3.2 }, .1);
    stage(x, CNG.L, v, { items: [{ y: 2000, draw: c => { plaque(c, toS(v, [960, 676]), 150 * v.k, 'MR. HUANG', { h: .3 });   // ревью 1 #235: своя табличка поверх стола (буквы плейта срезались маской)
        for (const X of [800, 1120]) { const P = toS(v, [X + (X < 960 ? 12 : -12), 650]); c.save(); c.fillStyle = on ? '#ff2a20' : '#4a1410'; c.strokeStyle = INK; c.lineWidth = 2; c.beginPath(); c.arc(P[0], P[1], 5 * v.k, 0, 7); c.fill(); c.stroke(); c.restore();
        if (on) glowSpot(c, P[0], P[1], 60 * v.k, '255,40,30', .7); } } }] }); },
};
// портрет на подставке (мольберт) — предмет кадра по глубине
function easel(v, at, Cc, label) { return { y: at[1], draw: c => { const B = toS(v, at), T = toS(v, [at[0], at[1] - 440]), k = v.k; c.save(); c.strokeStyle = '#5a3a1a'; c.lineWidth = 8 * k; c.lineCap = 'round';
  c.beginPath(); c.moveTo(B[0] - 70 * k, B[1]); c.lineTo(T[0], T[1]); c.lineTo(B[0] + 70 * k, B[1]); c.moveTo(T[0], T[1]); c.lineTo(B[0], B[1] + 6 * k); c.stroke(); c.restore();
  framed(c, [T[0], T[1] + 120 * k], 200 * k, 240 * k, Cc, { label }); } }; }
export const OVER = {
};
const ALL = /^(?!lower:)/;
export const SKIP_PROPS = {
  '7|It named its first chairman ever: Harvey Jones.': ALL, '7|It hired headhunters, Heidrick Struggles,': ALL, '7|to find a new CEO.': ALL, '7|JONES: We are not planning to bring Jensen back.': ALL,
  '7|But Washington has other plans.': ALL, '7|The same day Jensen resigned, the President had': ALL, "7|EXEC: Doesn't Tim Cook already have a job?": ALL, "7|AIDE: He stepped down as Apple's CEO in": ALL,
  "7|In under two weeks, the President's pick went": ALL, '7|back to the man who just quit.': ALL, '7|BOARD MEMBER: Can he do that?': ALL, "7|Because the next boss doesn't just inherit the": ALL,
  '7|They inherit China, export rules, and Congress.': ALL, '7|So the pick to replace a CEO': ALL, '7|to sit down with three House committees.': ALL, '7|The man who left still has to answer the': ALL,
};
