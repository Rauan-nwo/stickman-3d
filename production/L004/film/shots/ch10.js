// film/shots/ch10.js — постановка гл. 10 «Ending» L004 (исполнитель C). Ключ — 'глава|начало текста'. Финал спокойный: луч, штамп, вопрос зрителю.
// Локации: L03 кабинет CEO (intel_ceo), L06 совет (intel), L04 кабинет Apple (apple11), L10 TSMC (tsmc_fab), L09 цех Intel (intel_fab), L05 кухня (kitchen).
// Сквозной штамп «NO, THANKS»: #305, #307, #309 (рука со штампом), #310 (штамп на столе + ценник «$0»), #320 (на весь кадр), #322 (в луче, свет гаснет).
import * as CEO from '../staging/intel_ceo.js';
import * as BRD from '../staging/intel.js';
import * as APL from '../staging/apple11.js';
import * as TSF from '../staging/tsmc_fab.js';
import * as IFB from '../staging/intel_fab.js';
import * as KIT from '../staging/kitchen.js';
import { tan, otellini, intelBoard, boardBg, viewer, intelEng } from '../chars_L4.js';
import { W_, EV } from './common.js';
import { V, stage, S, txt, label, markerGrip, tableTop, armsLit, stampMark, noThanks, stampStrike, stampAt, tag, hangSign, piggy, folder, billSheet, beam, phoneAt, legsOff, u01, ease, oBack, oCub, clamp, lerp, E, W, H, toS, glowSpot, A, INK, LABEL, FM } from './lib710.js';

const C = { TAN: tan(), OT: otellini(), BD: intelBoard(), BG: [boardBg(0), boardBg(1), boardBg(3)], VW: viewer(), IE: intelEng() };
const rr = (c, x, y, w, h, r) => { c.beginPath(); c.roundRect(x, y, w, h, r); };
const tanSit = (o = {}) => ({ C: C.TAN, ...CEO.L.seat('desk'), stance: 'sitR', view: 'front', facing: 1, pose: legsOff, keys: [[0, 'calm']], ...o });
const dark = (c, a) => { if (a <= 0) return; c.save(); c.fillStyle = `rgba(4,3,8,${a.toFixed(3)})`; c.fillRect(-FM, -FM, W + 2 * FM, H + 2 * FM); c.restore(); };   // ревью 2 Н1: с запасом за край
// лист-служебка (бумага с шапкой): P — центр, w; head — заголовок; sy — наклон к столу
function memo(c, P, w, head, o = {}) { const h = w * 1.3; c.save(); c.translate(P[0], P[1]); c.rotate(o.a || 0); c.scale(1, o.sy ?? 1); c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(-w / 2 + 10, -h / 2 + 14, w, h);
  c.fillStyle = '#f4efe2'; c.fillRect(-w / 2, -h / 2, w, h); c.strokeStyle = INK; c.lineWidth = Math.max(2, w * .006); c.strokeRect(-w / 2, -h / 2, w, h);
  c.fillStyle = '#0068b5'; c.fillRect(-w / 2, -h / 2, w, h * .07); txt(c, 'INTEL — INTERNAL', -w * .44, -h / 2 + h * .035, h * .03, { col: '#fff', align: 'left' });
  txt(c, head, 0, -h * .33, h * .055, { col: INK, max: w * .86 }); c.fillStyle = 'rgba(40,40,50,.4)'; for (let i = 0; i < 9; i++) c.fillRect(-w * .38, -h * .2 + i * h * .055, w * (i % 3 === 2 ? .45 : .76), h * .012);
  c.restore(); }
// удар штампа сверху (сверхкрупно): общий stampStrike (рука героя с печатью от края кадра, A.press; оттиск — с касания); ts — слово
const slam = (c, t, ts, P, w, text, o = {}) => stampStrike(c, t, { C: o.C || C.OT, at: P, t0: ts, k: w / 100, w, text, side: 1, a: o.a ?? -.1, come: .5 });
// толчок кадра от удара штампа (до рисования; ctx film_core сохраняет/восстанавливает сам)
const shk = (ctx, t, ts) => { if (t >= ts && t < ts + .2) ctx.translate(10 * Math.sin((t - ts) * 70) * (1 - (t - ts) / .2), 0); };
// стопка отказов на столе: P — низ по центру (экран), w
function rejects(c, P, w) { for (let i = 0; i < 7; i++) { const a = (i % 2 ? .08 : -.06) * (1 + i * .2), dx = Math.sin(i * 2.1) * w * .06; c.save(); c.translate(P[0] + dx, P[1] - i * w * .03); c.rotate(a); c.scale(1, .34);
    c.fillStyle = 'rgba(0,0,0,.3)'; c.fillRect(-w / 2 + 6, -w * .65 + 8, w, w * 1.3); c.fillStyle = i % 2 ? '#ebe4d2' : '#f4efe2'; c.fillRect(-w / 2, -w * .65, w, w * 1.3); c.strokeStyle = INK; c.lineWidth = 2; c.strokeRect(-w / 2, -w * .65, w, w * 1.3);
    noThanks(c, [w * (i % 2 ? .08 : -.08), -w * .05], w * .82, 1, -.15 + i * .05); c.restore(); } }
// мольберт с доской (L06, справа у стены): маркерные строки — draw(q, w, h)
const EZ = [[150, 420], [370, 420], [370, 680], [150, 680]];
function easel(c, v, draw) { const P = q => S(v, q); c.save(); c.strokeStyle = '#3a2a1a'; c.lineWidth = 9 * v.k; c.lineCap = 'round';
  for (const [a, b] of [[[180, 680], [160, 905]], [[340, 680], [360, 905]], [[260, 420], [260, 880]]]) { c.beginPath(); c.moveTo(...P(a)); c.lineTo(...P(b)); c.stroke(); } c.restore();
  A.quad(c, v, EZ, 230, 260, (q, w, h) => { q.fillStyle = '#f2f4f2'; q.fillRect(0, 0, w, h); q.strokeStyle = '#8a8e96'; q.lineWidth = 8; q.strokeRect(0, 0, w, h); if (draw) draw(q, w, h); }); }
const QTXT = ['WILL THIS', 'MAKE US', 'MONEY', 'RIGHT NOW?'];
// айфон 2007 (экраном к нам): P — центр, w
function iphone(c, P, w, glow = 0) { const h = w * 1.9; c.save(); c.translate(P[0], P[1]); c.fillStyle = '#16161c'; c.strokeStyle = '#a8acb4'; c.lineWidth = Math.max(2, w * .05); rr(c, -w / 2, -h / 2, w, h, w * .16); c.fill(); c.stroke();
  c.fillStyle = '#0a0a10'; c.fillRect(-w * .42, -h * .36, w * .84, h * .66); const g = c.createLinearGradient(0, -h * .36, 0, h * .3); g.addColorStop(0, '#2a5aa8'); g.addColorStop(1, '#0a2048'); c.fillStyle = g; c.fillRect(-w * .4, -h * .34, w * .8, h * .62);
  const cols = ['#5dd05a', '#f0c040', '#e05a4a', '#4aa8f0', '#c87af0', '#f08a3a']; for (let i = 0; i < 12; i++) { c.fillStyle = cols[i % 6]; rr(c, -w * .34 + (i % 3) * w * .25, -h * .3 + Math.floor(i / 3) * h * .13, w * .17, w * .17, w * .04); c.fill(); }
  c.strokeStyle = '#5a5a64'; c.lineWidth = Math.max(1.5, w * .03); c.beginPath(); c.arc(0, h * .4, w * .09, 0, 7); c.stroke(); c.restore(); if (glow > 0) glowSpot(c, P[0], P[1], w * 2.2, '150,190,255', .35 * glow); }

export const SHOTS = {
  '10|So how did Intel miss everything?': x => { const { ctx, t } = x, te = W_(x, 'everything', EV(x, 1, 1.74)), on = A.lampK(t, te - .1, { dur: .5, flicker: .6 });   // ОБЩИЙ пустой кабинет в полутьме: на столе в луче стопка листов со штампами «NO, THANKS»; на «everything» разгорается настольная лампа
    const v = V(x, { cx: 970, cy: 500, k: 1.35 }, .2, .5);
    stage(x, CEO.L, v, { items: [{ y: 900, draw: c => { dark(c, .45); A.lamp(c, v, { P: [1300, 420], on, pool: [1120, 595, 330], room: .35, r: 300 }); beam(c, S(v, [990, 585]), 230 * v.k, 1, { dark: .35 }); rejects(c, S(v, [990, 592]), 190 * v.k); A.track(c, 'rejects', S(v, [990, 592]), 'lying'); } }] }); },
  '10|It just kept asking one question:': x => { const { ctx, t } = x, tq = W_(x, 'question', EV(x, 0, 1.16));   // ОБЩИЙ совет Intel: на «question» все головы по очереди поворачиваются к доске на мольберте справа
    // ревью 1: поворот раньше и быстрее (на «question» все уже в 3/4 к доске), кадр ближе — лица крупнее
    const v = V(x, { cx: 720, cy: 520, k: 1.18 }, .25, .3), t0 = i => tq - .3 + i * .05;
    const sb = (seat, Cc, i, o = {}) => { const q = A.turn(t, t0(i), { view: 'front', facing: 1 }, { view: 'threeQuarter', facing: -1 }, 5 / 30), k = ease(u01(t, t0(i), .2));
      return { C: Cc, ...BRD.L.seat(seat), stance: 'sitR', view: q.view, facing: q.facing, turn: q.turn, pose: legsOff, keys: [[0, 'stone']], look: [lerp(i % 2 ? .4 : -.3, -.95, k), lerp(0, -.1, k)], sp: '', seed: 2 + i * 1.7, ...o }; };   // ревью 2 Н13: своё моргание у каждого (seed по умолчанию один — моргали разом, «все зажмурились»)
    stage(x, BRD.L, v, { items: [{ y: 905, draw: c => easel(c, v, null) }], cast: [sb('b0', C.BG[0], 0), sb('b1', C.BD, 1), sb('b2', C.OT, 2), sb('b3', C.BG[1], 3), sb('b4', C.BG[2], 4)] }); },
  '10|will this make us money right now?': x => { const { ctx, t } = x, d = x.d;   // ВСТАВКА доска: маркер пишет «WILL THIS MAKE US MONEY RIGHT NOW?» (рука Отеллини ведёт кончик)
    // ревью 1 (блокер): кончик маркера = точка письма. Кисть держит маркер у кончика (markerGrip), маркер смотрит кончиком вверх-влево к строке,
    //   кисть — ниже-правее кончика на длину «пальцы → кончик»; буквы рождаются ровно у кончика (A.pen: clip по кончику). Последняя строка дописана
    //   за 0.5 с до конца плана, потом рука уходит вниз-вправо из кадра — «?» открыт.
    const v = V(x, { cx: 1000, cy: 540, k: 1.2 }, .1, .3), B = [W * .16, H * .1, W * .68, H * .8], T1 = d - .4, gap = .22, seg = (T1 - .03) / 4;
    const lines = QTXT.map((s, i) => A.pen({ text: s, x: B[0] + 70, y: B[1] + 120 + i * 155, size: 120, col: '#1c2a6a', t0: .03 + i * seg, dur: seg - gap }));
    const K = 4.6, ANG = -2.2, FWD = 30, TIPOFF = [-Math.cos(ANG) * FWD * K, -Math.sin(ANG) * FWD * K];   // кисть = кончик + TIPOFF
    stage(x, BRD.L, v, { blur: 6, over: c => { c.save(); c.fillStyle = 'rgba(0,0,0,.4)'; c.fillRect(B[0] + 18, B[1] + 22, B[2], B[3]); c.fillStyle = '#f2f4f2'; c.fillRect(B[0], B[1], B[2], B[3]); c.strokeStyle = '#8a8e96'; c.lineWidth = 16; c.strokeRect(B[0], B[1], B[2], B[3]); c.restore();
      for (const p of lines) p.draw(c, t); const last = lines[lines.length - 1], ci = Math.max(0, lines.findIndex(p => t < p.t1)), cur = t >= last.t1 ? last : lines[ci], pv = lines[ci - 1];
      let tip = pv && t < cur.t0 ? (a => [lerp(pv.tip(pv.t1)[0], cur.tip(cur.t0)[0], a), lerp(pv.tip(pv.t1)[1] - 30 * Math.sin(Math.PI * a), cur.tip(cur.t0)[1], a)])(ease(u01(t, pv.t1, cur.t0 - pv.t1))) : cur.tip(Math.min(t, cur.t1));   // между строками кончик приподнят над доской
      const away = ease(u01(t, last.t1 + .04, .34)); if (away > 0) tip = [tip[0] + 420 * away, tip[1] + 620 * away];
      const hp = [tip[0] + TIPOFF[0], tip[1] + TIPOFF[1]];
      if (away < 1) { A.insertArm(c, { C: C.OT, sh: [hp[0] + 330, H + 260], hand: hp, k: K, cuff: '#f4f4f0', grip: 'fist', held: A.held(markerGrip('#1c2a6a', FWD), { abs: ANG }) }); A.track(c, 'marker', tip, away > 0 ? 'gone' : 'held'); } } }); },
  '10|The iPhone?': x => { const { ctx, t } = x, ti = W_(x, 'iPhone', EV(x, 0, .12)), bk = ease(u01(t, ti - .05, .2));   // ВСТАВКА кабинет Apple в темноте: на «iPhone» луч падает на айфон на столе, ярлык «iPHONE»
    const v = V(x, { cx: 960, cy: 520, k: 2 }, .15, .5);
    stage(x, APL.L, v, { over: c => { dark(c, .55); const P = S(v, [960, 560]); beam(c, [P[0], P[1] + 40], 240, bk, { dark: .45 }); iphone(c, P, 92, bk); c.fillStyle = 'rgba(0,0,0,.4)'; c.beginPath(); c.ellipse(P[0], P[1] + 92, 70, 12, 0, 0, 7); c.fill();
      label(c, [P[0], P[1] + 190], 'iPHONE', 46, u01(t, ti + .1, .25)); A.track(c, 'iphone', P, 'lying'); } }); },
  '10|Not enough.': x => { const { ctx, t } = x, te = W_(x, 'enough', EV(x, 0, .18));   // СВЕРХКРУПНО: рука Отеллини бьёт штампом «NO, THANKS» по служебке про iPhone; ярлык «NOT ENOUGH»
    const v = V(x, { cx: 960, cy: 540, k: 2 }, .1, .3);
    shk(ctx, t, te); stage(x, APL.L, v, { blur: 6, over: c => { tableTop(c); memo(c, [W / 2, H * .56], 620, 'iPHONE CHIP — PROPOSAL', { a: .03 }); slam(c, t, te, [W / 2, H * .62], 560, 'NO, THANKS'); label(c, [W * .5, H * .17], 'NOT ENOUGH', 64, u01(t, te + .08, .2)); } });   // ревью 1: вид сверху на стол — служебка лежит на столешнице, а не стоит в воздухе
  },
  '10|Nvidia?': x => { const { ctx, t } = x, tn = W_(x, 'Nvidia', EV(x, 0, 0)), bk = ease(u01(t, tn - .02, .2));   // ВСТАВКА стол совета: зелёная папка «NVIDIA» в луче
    const v = V(x, { cx: 1000, cy: 590, k: 2.2 }, .15, .5);
    stage(x, BRD.L, v, { blur: 3, over: c => { dark(c, .5); const P = S(v, [1000, 625]); beam(c, P, 300, bk, { dark: .45 }); folder(c, P, 520, 360, 'NVIDIA', { col: '#5a8a3a', sy: .6, ink: '#1c3a10' }); glowSpot(c, P[0], P[1], 380, '118,220,60', .25 * bk); A.track(c, 'folder', P, 'lying'); } }); },
  '10|Too expensive.': x => { const { ctx, t } = x, te = W_(x, 'expensive', EV(x, 0, .12));   // СВЕРХКРУПНО: штамп «NO, THANKS» по папке NVIDIA; ярлык «TOO EXPENSIVE»
    const v = V(x, { cx: 1000, cy: 590, k: 2.2 }, .1, .3);
    shk(ctx, t, te); stage(x, BRD.L, v, { blur: 6, over: c => { tableTop(c, { c0: '#3a3a44', c1: '#1a1a22' }); folder(c, [W / 2, H * .58], 760, 520, 'NVIDIA', { col: '#5a8a3a', ink: '#1c3a10', a: -.03 }); slam(c, t, te, [W / 2, H * .66], 560, 'NO, THANKS', { C: C.BD }); label(c, [W * .5, H * .15], 'TOO EXPENSIVE', 64, u01(t, te + .08, .2)); } }); },   // ревью 1: вид сверху на стол совета (тёмная столешница) — папка лежит
  '10|New machines?': x => { const { ctx, t } = x, tm = W_(x, 'machines', EV(x, 0, .22)), bk = ease(u01(t, tm - .05, .2));   // ВСТАВКА машина EUV в луче (TSMC), на «machines» ярлык «EUV»
    const v = V(x, { cx: 935, cy: 500, k: 1.7 }, .2, .5);
    stage(x, TSF.L, v, { over: c => { dark(c, .55); const P = S(v, [935, 560]); beam(c, P, 520, bk, { dark: .35 }); glowSpot(c, S(v, [935, 480])[0], S(v, [935, 480])[1], 300, '220,120,255', .35 * bk); label(c, [P[0], H * .16], 'EUV', 72, u01(t, tm + .05, .25)); } }); },
  '10|Too risky.': x => { const { ctx, t } = x, tr = W_(x, 'risky', EV(x, 0, .16));   // СВЕРХКРУПНО: штамп «NO, THANKS» по заказу на машины EUV; ярлык «TOO RISKY»
    const v = V(x, { cx: 935, cy: 500, k: 1.7 }, .1, .3);
    shk(ctx, t, tr + .18); stage(x, TSF.L, v, { blur: 6, over: c => { tableTop(c, { c0: '#4a4a52', c1: '#22222a' }); memo(c, [W / 2, H * .56], 620, 'ORDER: EUV MACHINES', { a: -.03 }); slam(c, t, tr + .18, [W / 2, H * .62], 560, 'NO, THANKS', { C: C.OT }); label(c, [W * .5, H * .16], 'TOO RISKY', 64, u01(t, tr + .08, .2)); } }); },   // ревью 1: вид сверху на стол — заказ лежит на столешнице
  '10|And every "no" was cheap.': x => { const { ctx, t } = x, te = W_(x, 'every', EV(x, 0, .14)), tc = W_(x, 'cheap', EV(x, 1, 1.64));   // ВСТАВКА стол CEO: рука бьёт штампом по листу на «every», ставит штамп рядом и отпускает; на «cheap» та же рука вешает на ручку ценник «$0»
    // ревью 1 (блокер): штамп в кулаке с первого кадра до самого стола (кулак на набалдашнике), оттиск появляется в момент удара (под штампом), потом
    //   кисть переставляет штамп правее (оттиск открывается), отпускает и уходит; на «cheap» кисть приносит ценник за нитку и вешает на шейку штампа
    const v = V(x, { cx: 990, cy: 520, k: 3 }, .12, .4), IP = [955, 592], SP = [1012, 590], ss = 1.35 * v.k, kk = v.k * .5 * 2.1, KN = 42 * ss / v.k, NK = [SP[0] + 4 * ss / v.k, SP[1] - 22 * ss / v.k - 2];   // KN — набалдашник над низом колодки, NK — шейка штампа (плейт)
    const sk = [[0, [IP[0] + 8, IP[1] - 95]], [te - .02, IP], [te + .16, IP], [te + .34, [(IP[0] + SP[0]) / 2, IP[1] - 34]], [te + .52, SP]];   // низ колодки (плейт)
    const STB = A.hand(t, sk).to, rel = te + .62, gone = t > rel, hk = A.hand(t, [[rel, [SP[0], SP[1] - KN]], [rel + .38, [SP[0] + 190, SP[1] - 330]], [tc - .62, [SP[0] + 190, SP[1] - 330]], [tc - .04, NK], [tc + .22, NK], [tc + .6, [SP[0] + 90, SP[1] - 260]]]);
    const HP = gone ? hk.to : [STB[0], STB[1] - KN], tagOn = t >= tc, tagIn = t > rel + .42 && !tagOn, sw = tagOn ? .3 * Math.exp(-(t - tc) * 2.4) * Math.sin((t - tc) * 8) : .08 * Math.sin(t * 9);
    stage(x, CEO.L, v, { items: [{ y: 900, draw: c => { dark(c, .35); beam(c, S(v, SP), 300, 1, { dark: .35 }); const B = S(v, gone ? SP : STB), H0 = S(v, HP);
      if (t >= te) { c.save(); c.translate(S(v, IP)[0], S(v, IP)[1] + 4); c.scale(1, .42); noThanks(c, [0, 0], 110 * v.k, 1, -.1); c.restore(); }   // оттиск — с касания
      stampAt(c, [B[0], B[1] - 8 * ss], ss);
      if (tagOn) tag(c, [B[0] + 4 * ss, B[1] - 22 * ss], 52 * v.k, '$0', { a: .5 + sw, k: 1, ink: '#1c7a3a' });
      else if (tagIn) tag(c, [H0[0], H0[1] + 2 * v.k], 52 * v.k, '$0', { a: lerp(sw, .5, ease(u01(t, tc - .4, .4))), k: 1, ink: '#1c7a3a' });
      const vis = H0[1] < H + 200 && H0[0] < W + 200; if (vis) A.insertArm(c, { C: C.TAN, sh: [H0[0] + 300, H0[1] - 640], hand: H0, k: kk, cuff: '#f6f4f0', grip: !gone ? 'fist' : tagIn || (tagOn && t < tc + .22) ? 'pinch' : 'open' });
      A.track(c, 'stamp', B, gone ? 'placed' : 'held'); if (tagIn || tagOn) A.track(c, 'tag', tagOn ? [B[0] + 4 * ss, B[1] - 22 * ss] : H0, tagOn ? 'placed' : 'held'); } }] }); },
  '10|Twenty years later, the bill arrived.': x => { const { ctx, t } = x, tb = W_(x, 'bill', EV(x, 0, 1.32)), fl = u01(t, tb - .35, .35), land = t > tb;   // СРЕДНИЙ Тан за столом: на «bill» сверху падает счёт «THE BILL», шок
    const v = V(x, { cx: 970, cy: 462, k: 2 }, .2, .15), bnc = land ? 8 * Math.exp(-(t - tb) * 9) * Math.abs(Math.sin((t - tb) * 22)) : 0;   // ревью 1: наезд слабее — макушка в кадре
    stage(x, CEO.L, v, { cast: [tanSit({ keys: [[0, 'calm'], [tb + .05, 'shock']], look: land ? [0, .3] : [0, -.3], L: { k: 1, to: [918, 560] }, R: { k: 1, to: [1022, 560] } })],
      items: [{ y: 900, draw: c => { if (fl <= 0) return; const P = S(v, [1000, lerp(200, 590, E.inCubic(fl))]), w = 150 * v.k, a = land ? -.05 : Math.sin(t * 14) * .25; c.save(); c.translate(P[0], P[1] - bnc); c.rotate(a); c.scale(1, land ? .4 : lerp(1, .6, fl));
        c.fillStyle = 'rgba(0,0,0,.3)'; c.fillRect(-w / 2 + 10, -w * .65 + 10, w, w * 1.3); c.translate(-w / 2, -w * .65); billSheet(['iPHONE', 'NVIDIA', 'AI', 'FABS', 'APPLE'], { total: '$$$$$' })(c, w, w * 1.3); c.restore(); A.track(c, 'bill', P, land ? 'placed' : 'air'); } }] }); },
  '10|All at once.': x => { const { ctx, t } = x, to = W_(x, 'once', EV(x, 0, .42)), un = oCub(u01(t, to - .15, .6));   // ВСТАВКА: счёт разворачивается рулоном со стола до пола — «iPHONE · NVIDIA · AI · FABS · APPLE»
    const v = V(x, { cx: 1000, cy: 720, k: 1.6 }, .1, .4), items = ['iPHONE', 'NVIDIA', 'AI', 'FABS', 'APPLE'];
    stage(x, CEO.L, v, { over: c => { const T0 = S(v, [1000, 600]), Y1 = S(v, [1000, 1075])[1], y = lerp(T0[1] + 60, Y1, un), w = 300;
      c.save(); c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(T0[0] - w / 2 + 12, T0[1] + 10, w, y - T0[1]); c.fillStyle = '#f6f2e6'; c.fillRect(T0[0] - w / 2, T0[1] - 30, w, y - T0[1] + 30); c.strokeStyle = INK; c.lineWidth = 3; c.strokeRect(T0[0] - w / 2, T0[1] - 30, w, y - T0[1] + 30);
      c.fillStyle = '#b0202a'; c.fillRect(T0[0] - w / 2, T0[1] - 30, w, 40); txt(c, 'THE BILL', T0[0], T0[1] - 10, 28, { col: '#fff', ls: .1 });
      items.forEach((s, i) => { const iy = T0[1] + 60 + i * 95; if (iy > y - 30) return; txt(c, s, T0[0] - w * .42, iy, 34, { col: INK, align: 'left', font: "'Courier New', monospace", w: 800 }); txt(c, '$$$', T0[0] + w * .42, iy, 30, { col: '#b0202a', align: 'right', font: "'Courier New', monospace" }); });
      c.fillStyle = '#e0d8c4'; c.beginPath(); c.ellipse(T0[0], y, w / 2 + 6, 26, 0, 0, 7); c.fill(); c.stroke(); c.restore(); A.track(c, 'roll', [T0[0], y], un < 1 ? 'air' : 'lying'); } }); },
  '10|Today, Intel runs on hope.': x => { const { ctx, t } = x, th = W_(x, 'hope', EV(x, 1, 1.38)), on = A.lampK(t, th - .05, { dur: .3, flicker: 1 });   // ОБЩИЙ цех: горит половина ламп; инженер один в проходе; на «hope» над дальними воротами загорается табличка «HOPE»
    const v = V(x, { cx: 960, cy: 500, k: 1.3 }, .2, .5);
    stage(x, IFB.L, v, { cast: [{ C: C.IE, at: [960, 800], view: 'back', facing: 1, keys: [[0, 'stone']], look: [0, -.4], sp: '' }],
      // ревью 1: половина цеха без света — левая половина в темноте (лампы там погашены), справа лампы горят; переход мягкий
      back: c => { c.save(); c.fillStyle = 'rgba(10,8,20,.32)'; c.fillRect(-FM, -FM, W + 2 * FM, H + 2 * FM); const g = c.createLinearGradient(0, 0, W * .62, 0); g.addColorStop(0, 'rgba(6,5,14,.72)'); g.addColorStop(.7, 'rgba(6,5,14,.6)'); g.addColorStop(1, 'rgba(6,5,14,0)');
        c.fillStyle = g; c.fillRect(-FM, -FM, W + 2 * FM, H + 2 * FM); c.restore(); for (let i = 0; i < 5; i++) { const P = S(v, [1040 + i * 150, 60 + i * 30]); glowSpot(c, P[0], P[1], 260 * v.k, '255,236,170', .22); } const P = S(v, [960, 395]); hangSign(c, P, 170 * v.k, 62 * v.k, 'HOPE', { k: 1, len: 40, from: 0, bg: on > .5 ? '#2a1a0a' : '#1a1418', ink: on > .3 ? '#ffd88a' : '#4a3a2a', size: .62, glow: on, glowRgb: '255,200,110' });
        if (on > 0) glowSpot(c, P[0], P[1] + 40 * v.k, 600, '255,200,110', .3 * on); } }); },
  '10|So what do you think': x => { const { ctx, t } = x, tv = A.turn(t, W_(x, 'think', EV(x, 0, .42)) - .15, { view: 'side', facing: 1 }, { view: 'front', facing: 1 }, 7 / 30);   // СРЕДНИЙ зритель за столом поворачивается к нам (question); ревью 1: сначала в профиль к копилке, к нам — на «think»
    const v = V(x, { cx: 860, cy: 520, k: 1.75 }, .15, .5);
    stage(x, KIT.L, v, { cast: [{ C: C.VW, ...KIT.L.seat('seatL'), stance: 'sitR', view: tv.view, facing: tv.facing, turn: tv.turn, keys: [[0, 'sad'], [W_(x, 'think', EV(x, 0, .42)) - .05, 'question']], look: tv.view === 'front' ? [0, 0] : [.6, .4], sp: '' }],
      items: [{ y: 880, draw: c => { const P = S(v, [905, 600]); piggy(c, P, 54 * v.k * .9, { label: 'INTC', inflate: .78, facing: -1, sad: 1 }); A.track(c, 'piggy', P, 'lying'); } }] }); },
  '10|just the biggest "no, thanks" in tech history?': x => { const { ctx, t } = x, tb = W_(x, 'biggest', EV(x, 0, .34)), sh = t > tb && t < tb + .3 ? 16 * Math.sin((t - tb) * 60) * (1 - (t - tb) / .3) : 0;   // СВЕРХКРУПНО: гигантский штамп «NO, THANKS» на весь кадр (тень растёт, удар на «biggest»)
    const v = V(x, { cx: 970, cy: 470, k: 1.6 }, .1, .3), pre = u01(t, 0, Math.max(.1, tb));
    ctx.save(); ctx.translate(sh, sh * .5);
    stage(x, CEO.L, v, { blur: 3, over: c => { dark(c, .35); if (t < tb) { c.save(); c.globalAlpha = .55 * pre; c.fillStyle = '#000'; const w = lerp(400, 1700, pre * pre); c.beginPath(); c.ellipse(W / 2, H / 2, w / 2, w * .2, -.1, 0, 7); c.fill(); c.restore(); }
      else { noThanks(c, [W / 2, H / 2], W * .86, u01(t, tb, .12), -.1); glowSpot(c, W / 2, H / 2, 900, '255,60,50', .35 * Math.exp(-(t - tb) * 3)); } } });
    ctx.restore(); },
  '10|Tell me in the comments.': x => { const { ctx, t } = x, tc = W_(x, 'comments', EV(x, 0, .48)), tap = t > .05 ? 4 * Math.max(0, Math.sin(t * 16)) : 0;   // ОБЩИЙ кухня: зритель печатает в телефоне; на «comments» ярлык «COMMENTS ↓», из телефона всплывают пузырьки
    const v = V(x, { cx: 900, cy: 520, k: 1.45 }, .2, .5), seat = KIT.L.seat('seatL'), f = seat.fs, PH = [seat.at[0] + 150 * f, seat.at[1] - 190 * f];   // ревью 1: телефон перед грудью над столом, экраном вверх-к нам, большой палец стучит (а не у уха)
    stage(x, KIT.L, v, { cast: [{ C: C.VW, ...seat, stance: 'sitR', view: 'threeQuarter', facing: 1, keys: [[0, 'calm']], look: [.3, .7], sp: '', R: { k: 1, to: [PH[0] + 30 * f, PH[1] + 4 * f] }, L: { k: 1, to: [PH[0] - 34 * f + tap * 2 * f, PH[1] - 18 * f - tap * 1.5 * f] },
      heldR: A.held(A.PROP.phone((q, w, h) => { q.fillStyle = '#f4f2ee'; q.fillRect(0, 0, w, h); q.fillStyle = '#c8202a'; q.fillRect(0, 0, w, h * .12); q.fillStyle = '#8a8a96'; for (let i = 0; i < 4; i++) q.fillRect(w * .1, h * (.24 + i * .16), w * .8 * (i === 3 ? clamp(t * .9) : 1), h * .08); }, 36, 74), { abs: -Math.PI * .85, id: 'phone', scale: 1.4 }) }],
      items: [{ y: 880, draw: c => { const P = S(v, [905, 600]); piggy(c, P, 54 * v.k * .9, { label: 'INTC', inflate: .78, facing: -1, sad: 1 }); } }],
      over: c => { const P = S(v, PH); for (let i = 0; i < 3; i++) { const u = (t - tc + .1 - i * .2) / 1; if (u <= 0) continue; const q = [P[0] + 110 + i * 95, P[1] - 110 - u * 220]; c.save(); c.globalAlpha = clamp(1.3 - u); c.translate(q[0], q[1]); c.scale(1.7, 1.7); c.translate(-q[0], -q[1]); c.fillStyle = '#f4f2ee'; c.strokeStyle = INK; c.lineWidth = 3; rr(c, q[0] - 46, q[1] - 26, 92, 52, 14); c.fill(); c.stroke();
          c.beginPath(); c.moveTo(q[0] - 20, q[1] + 26); c.lineTo(q[0] - 30, q[1] + 42); c.lineTo(q[0] - 4, q[1] + 26); c.fill(); c.fillStyle = '#5a5a66'; for (let k = 0; k < 2; k++) c.fillRect(q[0] - 32, q[1] - 10 + k * 16, 64 - k * 20, 6); c.restore(); }
        label(c, [W * .74, H * .3], 'COMMENTS ↓', 64, u01(t, tc, .3), { edge: '#5dff9a' }); } }); },
  '10|— (без голоса, музыка)': x => { const { ctx, t } = x, d = x.d, on = A.lampK(t, d - 1.05, { off: true, dur: .8 });   // СВЕРХКРУПНО: штамп «NO, THANKS» стоит в луче на столе CEO; свет медленно гаснет (лампа — у постановки)
    const v = V(x, { cx: 990, cy: 520, k: 3 }, .1, .3);
    stage(x, CEO.L, v, { items: [{ y: 900, draw: c => { dark(c, .4); const B = S(v, [990, 588]); const ss = 1.35 * v.k; c.save(); c.translate(B[0] - 150, B[1] + 6); c.scale(1, .42); noThanks(c, [0, 0], 300, 1, -.08); c.restore(); beam(c, B, 320, on, { dark: .5 }); stampAt(c, [B[0], B[1] - 8 * ss], ss);
      tag(c, [B[0] + 4 * ss, B[1] - 22 * ss], 52 * v.k, '$0', { a: .5 + .04 * Math.sin(t * 1.3), k: 1, ink: '#1c7a3a' });   // ревью 2 Н6: ценник «$0» из #310 на шейке
      dark(c, .92 * (1 - on)); A.track(c, 'stamp', B, 'lying'); } }] }); },
};
export const OVER = {};
const ALL = /^(?!lower:)/;
export const SKIP_PROPS = Object.fromEntries(Object.keys(SHOTS).map(k => [k, ALL]));
// лампа / свет — у постановки (#299 разгорается, #322 гаснет): ядро кадр не темнит
export const LAMP = { '10|So how did Intel miss everything?': true, '10|— (без голоса, музыка)': true };
