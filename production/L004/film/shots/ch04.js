// film/shots/ch04.js — постановка гл. 4 «Miss #3: The Factory That Couldn't» L004 (исполнитель B, гл. 4–6). Ключ плана — 'глава|начало текста' (film/keys.js).
// Рисовальщик: x => {...}, x = { ctx, s, t, d, T, cam, camAt, solo, API }. Время — по словам (W_, EV), без секунд руками.
// Локации: L09 чистая комната Intel (intel_fab), L10 TSMC и EUV (tsmc_fab), L17 биржа (trading), L04 кабинет Apple (apple11).
// Шаблоны (T-*) и 3D-конвейер #133 — ядро / 3D. Все надписи события рисует постановка -> SKIP_PROPS (подписи нижней трети и места — ядро).
import * as FAB from '../staging/intel_fab.js';
import * as TS from '../staging/tsmc_fab.js';
import * as TRD from '../staging/trading.js';
import * as APL from '../staging/apple11.js';
import { intelEng, tsmcEng, cook, trader, trader2 } from '../chars_L4.js';
import { engineer, engineer2 } from '../chars_A.js';
import { W_, EV, hash01 } from './common.js';
import { V, stage, S, txt, INK, clamp, lerp, E, W, H, glowSpot, A, u01, sign, hangTag, label, ticker, cobweb, wallClock, mug, mugProp, tweezers, riceGrain, euvBeam, dim, binoc, binocSide } from './lib46.js';

const C = { IE: intelEng(), TE: tsmcEng(), CK: cook(), T1: trader(), T2: trader2(), E1: engineer(), E2: engineer2() };
const fab = (x, v, o) => stage(x, FAB.L, v, o), tsmc = (x, v, o) => stage(x, TS.L, v, o);
// точки тела героя (плейт): грудь, лицо — от ступней по росту фигуры (860 ед.)
const chest = (at, fs, dx = 0) => [at[0] + dx * fs, at[1] - 520 * fs], face = (at, fs, dx = 0) => [at[0] + dx * fs, at[1] - 720 * fs];

export const SHOTS = {
  '4|Then 2019.': x => { const { ctx, t } = x, tw = W_(x, '2019', EV(x, 0, .24));   // СРЕДНИЙ инженер Intel у станка: на «2019» переворачивает табличку на станке «10 NM: 2017» -> «10 NM: 2019» (worried)
    const v = V(x, { cx: 470, cy: 590, k: 1.8 }, .25), at = [490, 905], fs = FAB.fsAt(905), SP = [322, 588];   // ревью 1: k 2.0 -> 1.8, табличка 150 -> 190
    const fl = E.inOutCubic(u01(t, tw - .06, .26)), hk = A.hand(t, [[0, chest(at, fs, -40)], [Math.max(.05, tw - .3), [SP[0] + 70, SP[1] + 10]], [tw + .2, [SP[0] + 70, SP[1] + 10]], [tw + .6, chest(at, fs, -40)]]);
    fab(x, v, { back: c => { const P = S(v, SP), w = 190 * v.k; c.save(); c.strokeStyle = '#3a3a40'; c.lineWidth = 3; c.beginPath(); c.moveTo(P[0], P[1] - 58 * v.k); c.lineTo(P[0], P[1] - 40 * v.k); c.stroke(); c.restore();
        signFlip(c, P, w, '10 NM: 2017', '10 NM: 2019', fl); },
      cast: [{ C: C.IE, at, fs, view: 'threeQuarter', facing: -1, keys: [[0, 'stone'], [tw, 'worried']], look: [-.6, -.1], L: hk }] }); },
  '4|In chips, three years is a lifetime.': x => { const { ctx, t } = x, tl = W_(x, 'lifetime', EV(x, 0, 1.66)), t3 = W_(x, 'three', .8);   // КРУПНО инженер ждёт у станка: стрелки часов бегут; на «lifetime» станок зарастает паутиной, часы «3 YEARS» (sad)
    const v = V(x, { cx: 1480, cy: 520, k: 2.2 }, .2), at = [1370, 905], fs = FAB.fsAt(885), web = u01(t, tl - .15, .7), sl = E.inOutSine(u01(t, tl - .1, .6));
    fab(x, v, { back: c => { cobweb(c, S(v, [1627, 413]), 150 * v.k, web, [1, 1]); cobweb(c, S(v, [1808, 413]), 130 * v.k, clamp(web * 1.2 - .1), [-1, 1]); cobweb(c, S(v, [1553, 335]), 90 * v.k, clamp(web * 1.3 - .25), [1, 1]);
        wallClock(c, S(v, [1505, 400]), 40 * v.k, t * (t < t3 ? 1.5 : 4 + (t - t3) * 6), t >= tl ? '3 YEARS' : null); },
      cast: [{ C: C.IE, at, fs, view: 'threeQuarter', facing: 1, keys: [[0, 'worried'], [tl, 'sad']], look: [.5, -.35 + .45 * sl], pose: { dy: 10 * sl, lean: .04 * sl },
        L: { k: 1, to: [at[0] + 40 * fs, at[1] - 430 * fs] }, R: { k: 1, to: [1528, at[1] - 440 * fs] } }],
      over: c => { if (web > 0) cobweb(c, S(v, [1553, at[1] - 300 * fs]), 80 * v.k, clamp(web * 1.4 - .4), [1, 1]); } }); },
  '4|Intel tried to make switches smaller with old tools.': x => { const { ctx, t } = x, to = W_(x, 'old', EV(x, 0, 2));   // ВСТАВКА стол у станка: кисть шкрябает пластину напильником, другая держит лупу; на «old» сверху падает ярлык «OLD TOOLS»
    const v = V(x, { cx: 430, cy: 520, k: 2.3 }, .15), k = 4, rub = Math.sin(t * 13) * 34, FA = Math.PI + .36;   // ревью 1: напильник по кромке пластины (FA), лупа над пластиной
    fab(x, v, { blur: 3, over: c => {
      // стальной стол на переднем плане: пластина, лупа, напильник
      c.save(); c.fillStyle = '#9ca2ac'; c.beginPath(); c.moveTo(0, 760); c.lineTo(W, 740); c.lineTo(W, H); c.lineTo(0, H); c.closePath(); c.fill(); c.strokeStyle = INK; c.lineWidth = 5; c.stroke();
      c.fillStyle = 'rgba(255,255,255,.25)'; c.fillRect(0, 752, W, 8); c.restore();
      const WP = [860, 880]; c.save(); c.translate(...WP); c.scale(1, .42); const g = c.createRadialGradient(-60, -60, 10, 0, 0, 260); g.addColorStop(0, '#e4e8f2'); g.addColorStop(1, '#7a80a0'); c.fillStyle = g;
      c.beginPath(); c.arc(0, 0, 250, 0, 7); c.fill(); c.lineWidth = 6; c.strokeStyle = INK; c.stroke(); c.strokeStyle = 'rgba(80,90,120,.5)'; c.lineWidth = 2; for (let i = -5; i <= 5; i++) { c.beginPath(); c.moveTo(i * 42, -240); c.lineTo(i * 42, 240); c.moveTo(-240, i * 42); c.lineTo(240, i * 42); c.stroke(); } c.restore();
      // стружка от напильника
      for (let i = 0; i < 10; i++) { const u = (t * 2 + hash01(i)) % 1; c.fillStyle = `rgba(230,230,240,${1 - u})`; c.fillRect(1020 + 120 * hash01(i + 3) + u * 80, 860 - u * 60 * hash01(i + 7), 5, 5); }
      // правая рука: напильник (крупно, плоский, с насечкой) по краю пластины
      A.insertArm(c, { C: C.IE, sh: [1760, 1260], hand: [1150 + rub * Math.cos(FA), 925 + rub * Math.sin(FA)], k, side: 1, grip: 'fist', held: (q, P, s, info) => { q.save(); q.translate(P[0], P[1]); q.rotate(FA); q.fillStyle = '#5a5e66'; q.strokeStyle = INK; q.lineWidth = 4;
        q.fillRect(0, -16, 260, 32); q.strokeRect(0, -16, 260, 32); q.strokeStyle = 'rgba(0,0,0,.45)'; q.lineWidth = 2; for (let j = 12; j < 250; j += 12) { q.beginPath(); q.moveTo(j, -16); q.lineTo(j + 8, 16); q.stroke(); }
        q.fillStyle = '#7a4a24'; q.fillRect(-90, -20, 90, 40); q.strokeStyle = INK; q.lineWidth = 4; q.strokeRect(-90, -20, 90, 40); q.restore(); } });
      // левая рука: старая лупа над пластиной
      const LP = [600 + Math.sin(t * 1.6) * 25, 930]; A.insertArm(c, { C: C.IE, sh: [120, 1290], hand: LP, k, side: -1, grip: 'fist', held: (q, P, s, info) => { q.save(); q.translate(P[0], P[1]); q.rotate(info.a);
        q.fillStyle = '#5a3a1c'; q.strokeStyle = INK; q.lineWidth = 5; q.fillRect(-10, -14, 120, 28); q.strokeRect(-10, -14, 120, 28); q.translate(205, 0); q.fillStyle = 'rgba(190,220,240,.35)'; q.beginPath(); q.arc(0, 0, 95, 0, 7); q.fill();
        q.save(); q.clip(); q.rotate(-info.a); q.strokeStyle = 'rgba(70,80,120,.6)'; q.lineWidth = 4; for (let i = -3; i <= 3; i++) { q.beginPath(); q.moveTo(i * 60 - 20, -120); q.lineTo(i * 60 - 20, 120); q.moveTo(-120, i * 30); q.lineTo(120, i * 30); q.stroke(); } q.restore(); q.beginPath(); q.arc(0, 0, 95, 0, 7);
        q.lineWidth = 16; q.strokeStyle = '#8a7040'; q.stroke(); q.lineWidth = 4; q.strokeStyle = INK; q.stroke(); q.strokeStyle = 'rgba(255,255,255,.6)'; q.lineWidth = 6; q.beginPath(); q.arc(0, 0, 68, 3.6, 4.4); q.stroke(); q.restore(); } });
      // на «old» — ярлык на нитке со станка
      const sw = t > to ? .25 * Math.sin((t - to) * 8) * Math.exp(-(t - to) * 2.5) : 0; hangTag(c, [W / 2 + 40, -10], 430, [['OLD TOOLS', .17, '#8a2a1a']], { k: u01(t, to - .05, .3), len: 170, h: .34, sw, paper: '#e8d49a' });
      A.track(c, 'wafer', WP, 'lying'); } }); },
  '4|bought new, insanely expensive machines': x => { const { ctx, t } = x, te = W_(x, 'expensive', EV(x, 0, .62));   // ОБЩИЙ цех TSMC (проезд): инженер TSMC смотрит на машину; на «expensive» на машине повисает ценник «INSANELY EXPENSIVE»
    const v = V(x, { cx: 960, cy: 470, k: 1.3 }, .45), at = [1480, 800], dn = u01(t, te - .08, .35), sw = t > te ? .3 * Math.sin((t - te) * 6) * Math.exp(-(t - te) * 1.6) : 0;
    tsmc(x, v, { over: c => { const top = [S(v, [1300, 0])[0], -20], L0 = S(v, [1300, 300])[1] + 20; hangTag(c, top, 250 * v.k, [['INSANELY', .16, '#b0202a'], ['EXPENSIVE', .16, '#b0202a']], { k: dn, len: L0, h: .5, sw, paper: '#f4ecd2', ys: [.36, .7] });
        if (dn > 0) A.track(c, 'pricetag', [top[0], top[1] + L0 * E.outBack(dn)], dn < .3 ? 'enter' : dn < 1 ? 'air' : 'hanging'); },
      cast: [{ C: C.TE, at, view: 'threeQuarter', facing: -1, keys: [[0, 'smile'], [te + .1, 'smug']], look: [-.6, -.5], L: A.hand(t, [[0, null], [te + .1, null], [te + .45, chest(at, TS.fsAt(800), 90)]]) }] }); },
  '4|EUV, that print with light so precise,': x => { const { ctx, t } = x, tl = W_(x, 'light', EV(x, 0, 1.54));   // ВСТАВКА окно машины: столик с пластиной сканирует; на «light» внутри вспыхивает луч EUV; ярлык «EUV — EXTREME ULTRAVIOLET»
    const v = V(x, { cx: 935, cy: 520, k: 2.2 }, .15), fl = t >= tl ? Math.exp(-(t - tl) * 3) : 0, pre = .25 + .15 * Math.abs(Math.sin(t * 9));
    tsmc(x, v, { over: c => { const top = S(v, [985, 478]), P = S(v, [985 + Math.sin(t * 2.2) * 40, 578]);
      euvBeam(c, top, P, 9 * v.k, t < tl ? pre : .6 + 1.2 * fl); if (fl > 0) { glowSpot(c, P[0], P[1], 420 * fl + 160, '210,140,255', .55 * fl); c.save(); c.strokeStyle = `rgba(240,200,255,${fl})`; c.lineWidth = 4;
        for (let i = 0; i < 3; i++) { c.beginPath(); c.ellipse(P[0], P[1], (60 + 160 * (1 - fl) + i * 40) * 1, (14 + 40 * (1 - fl) + i * 10), 0, 0, 7); c.stroke(); } c.restore(); }
      label(c, [W / 2, 200], 980, 'EUV — EXTREME ULTRAVIOLET', t - tl, { h: .12, paper: '#efe2ff', ink: '#3a1a6a' }); A.track(c, 'beam', P, 'lying'); } }); },
  "4|it's like writing your name on a grain of rice": x => { const { ctx, t } = x, tn = W_(x, 'name', EV(x, 0, 1.08)), tr = W_(x, 'rice', EV(x, 1, 1.82));   // СВЕРХКРУПНО рисовое зерно в пинцете: на «name» луч пишет на зерне «YOUR NAME» (по букве); подпись «1 GRAIN OF RICE» — ядро
    const v = V(x, { cx: 960, cy: 520, k: 1.4 }, .1), n = clamp((t - tn + .15) / .62) * 9, wob = Math.sin(t * 1.3) * 6;
    tsmc(x, v, { blur: 6, over: c => { dim(c, .45, '10,6,24'); const G = [W / 2 + wob, H * .54];
      const tip = riceGrain(c, G, 640, 'YOUR NAME', n, { a: -.06 });
      tweezers(c, [G[0] - 262, G[1] + 2], 900, -2.82, .04);   // ревью 1: кончики на конце зерна (держат), поверх него
      const T0 = [W / 2 + 40, -40], hit = tip || [G[0] - 200, G[1]]; euvBeam(c, T0, hit, 6, t > tn - .2 && n < 9 ? 1 : t < tn - .2 ? .25 : .15);
      if (tip && n < 9) glowSpot(c, tip[0], tip[1], 60, '255,220,255', .9);
      A.track(c, 'rice', G, 'held'); } }); },
  '4|TSMC ENGINEER: We bought the laser.': x => { const { ctx, t } = x, fs = TS.fsAt(775);   // СРЕДНИЙ инженер TSMC у машины: гладит машину ладонью (smug); подпись «TSMC · TAIWAN» — ядро
    // ревью 1: ладонь на корпусе машины справа от героя, 2–3 поглаживания; левая — на поясе
    const v = V(x, { cx: 780, cy: 520, k: 2.4 }, .1, .2), at = [730, 775], st = Math.sin(t * 13) * 22 * fs, on = E.outCubic(u01(t, 0, .2));
    tsmc(x, v, { cast: [{ C: C.TE, at, fs, view: 'threeQuarter', facing: 1, keys: [[0, 'smug']], look: [.6, .1], R: { k: on, to: [at[0] + 165 * fs + st, at[1] - 470 * fs + st * .3] }, L: { k: .6, to: [at[0] - 80 * fs, at[1] - 420 * fs] } }] }); },
  '4|INTEL ENGINEER: We bought… more coffee.': x => { const { ctx, t } = x, tc = W_(x, 'coffee', EV(x, 0, 1.5));   // КРУПНО инженер Intel с кружкой: на «coffee» ставит кружку «MORE COFFEE» к пяти пустым на тележке (worried)
    // ревью 1: кружка «MORE COFFEE» одного размера в кисти и на тележке (MW ед. плейта, рисунок mug), кисть держит её за низ корпуса
    const v = V(x, { cx: 610, cy: 590, k: 2.4 }, .12), at = [520, 905], fs = FAB.fsAt(905), top = 605, put = [650, top - 2], MW = 40, gy = MW * 1.15 * .3;
    const hd = A.hand(t, [[0, chest(at, fs, 90)], [Math.max(.1, tc - .45), chest(at, fs, 90)], [tc, [put[0], put[1] - gy]], [tc + .25, [put[0], put[1] - gy]], [tc + .6, null]]), inH = t < tc;
    const mugH = A.held((q, info) => { const u = MW * v.k / info.s; q.save(); q.rotate(Math.PI / 2); mug(q, [0, u * 1.15 * .3], u, 'MORE|COFFEE', { steam: 1 }); q.restore(); }, { abs: -Math.PI / 2, id: 'mug' });
    fab(x, v, { items: [{ y: 920, draw: c => { const P0 = S(v, [600, top]), P1 = S(v, [880, top]), k = v.k;   // тележка: столешница, полка, колёса
        c.save(); c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = 4; c.fillStyle = '#b8bec8'; c.fillRect(P0[0], P0[1], P1[0] - P0[0], 16 * k); c.strokeRect(P0[0], P0[1], P1[0] - P0[0], 16 * k);
        c.fillStyle = '#8a909a'; c.fillRect(P0[0] + 10 * k, P0[1] + 16 * k, 8 * k, 285 * k); c.fillRect(P1[0] - 18 * k, P0[1] + 16 * k, 8 * k, 285 * k); c.fillRect(P0[0], P0[1] + 200 * k, P1[0] - P0[0], 12 * k); c.restore();
        for (let i = 0; i < 5; i++) mug(c, S(v, [700 + i * 38, top]), 32 * k, '', { empty: true, a: (hash01(i) - .5) * .1 });
        if (!inH) mug(c, S(v, put), MW * k, 'MORE|COFFEE', { steam: 1 }); } }],
      cast: [{ C: C.IE, at, fs, view: 'threeQuarter', facing: 1, keys: [[0, 'worried']], look: [.4, .15], R: hd, heldR: inH ? mugH : null }] });
    if (!inH) A.track(ctx, 'mug', S(v, put), 'placed'); },
  '4|Investors panicked.': x => { const { ctx, t } = x, tp = W_(x, 'panicked', EV(x, 0, .46));   // СРЕДНИЙ трейдеры у табло «INTC ▼»: на «panicked» хватаются за головы (shock)
    const v = V(x, { cx: 985, cy: 560, k: 1.5 }, .25), P1 = [800, 910], P2 = [1170, 910], f = TRD.fsAt(910), up = E.outBack(u01(t, tp - .1, .25));
    const grab = (at, i) => ({ L: { k: up, to: face(at, f, -95) }, R: { k: up, to: face(at, f, 95) } });
    stage(x, TRD.L, v, { back: c => ticker(c, S(v, [985, 330]), 560 * v.k, 120 * v.k, 'INTC ▼', { col: '#ff4a3a', glow: 'rgba(255,40,20,.9)', rgb: '255,60,40', on: t > tp - .2 ? (Math.sin(t * 20) > -.3 ? 1 : .6) : 1 }),
      cast: [{ C: C.T2, at: P1, fs: f, view: 'threeQuarter', facing: 1, keys: [[0, 'worried'], [tp, 'shock']], look: [.3, -.6], ...grab(P1) },
        { C: C.T1, at: P2, fs: f, view: 'threeQuarter', facing: -1, keys: [[0, 'worried'], [tp + .05, 'shock']], look: [-.3, -.6], ...grab(P2) }] }); },
  "4|For fifty years, Intel's factories were its …": x => { const { ctx, t } = x, ts = W_(x, 'superpower', EV(x, 0, 2.5));   // ОБЩИЙ цех сияет (отъезд): инженеры идут по проходу; на «superpower» над воротами загорается вывеска «SUPERPOWER»
    const v = V(x, { cx: 960, cy: 520, k: 1.3 }, .3), on = u01(t, ts - .1, .45), d = x.d;
    const w1 = A.walk(t, { C: C.IE, path: [[420, 930], [760, 900]], t0: 0, t1: d, fs: FAB.fsAt, view: 'threeQuarter' }), w2 = A.walk(t, { C: C.E1, path: [[1560, 880], [1260, 890]], t0: .2, t1: d, fs: FAB.fsAt, view: 'side' });
    fab(x, v, { back: c => glowSpot(c, ...S(v, [960, 520]), 700 * v.k, '255,230,140', .18 + .2 * on), over: c => sign(c, S(v, [1000, 330]), 440 * v.k, 'SUPERPOWER', { on, h: .2, hang: 60 * v.k }),
      cast: [{ C: C.IE, ...w1, pose: w1.pose, swing: w1.swing, keys: [[0, 'smile']], look: [.6, 0] }, { C: C.E1, ...w2, pose: w2.pose, swing: w2.swing, keys: [[0, 'smile']], look: [-.6, 0] }] }); },
  '4|Now they were its weakness.': x => { const { ctx, t } = x, tw = W_(x, 'weakness', EV(x, 0, .84));   // КРУПНО тот же цех ночью: на «weakness» лампы гаснут рядами от дальних к ближним, вывеска переворачивается «WEAKNESS»
    const v = V(x, { cx: 1000, cy: 420, k: 1.7 }, .2), off = u01(t, tw - .1, .5), fl = E.inOutCubic(u01(t, tw - .05, .3)), flick = t > tw + .3 && Math.sin(t * 31) > .7 ? .5 : 1;
    fab(x, v, { back: c => { dim(c, .3);
        LAMPS.forEach(([y, w, h], r) => { const k = clamp(off * LAMPS.length - (LAMPS.length - 1 - r)), P = S(v, [958, y]); if (k <= 0) return; c.save(); c.fillStyle = `rgba(40,34,20,${.92 * k})`; c.fillRect(P[0] - w * v.k / 2, P[1] - h * v.k / 2, w * v.k, h * v.k); c.restore(); });
        dim(c, .35 * off); sign(c, S(v, [1000, 330]), 440 * v.k, 'SUPERPOWER', { flip: fl, text2: 'WEAKNESS', h: .2, hang: 60 * v.k, glow: flick }); } }); },
  '4|And its most famous customer was watching.': x => { const { ctx, t } = x, tw = W_(x, 'watching', EV(x, 0, 1.86));   // СРЕДНИЙ Кук у окна с биноклем смотрит на Intel; на «watching» опускает бинокль и поворачивается к нам (stone). BUT-акцент — камера ядра
    // ревью 1: Кук спиной к нам лицом к окну (смотрит наружу, а не в стену), в 150+ px от лампы; на «watching» опускает бинокль и поворачивается к нам
    const v = V(x, { cx: 1300, cy: 520, k: 1.8 }, .2), at = [1465, 835], fs = APL.fsAt(835), dn = E.inOutCubic(u01(t, tw - .05, .35)), tv = A.turn(t, tw + .05, { view: 'back', facing: 1 }, { view: 'threeQuarter', facing: -1 }, 10 / 30);
    const back = tv.view === 'back', eyes = [at[0], at[1] - 700 * fs], low = chest(at, fs, -20), B = [lerp(eyes[0], low[0], dn), lerp(eyes[1], low[1], dn)];
    stage(x, APL.L, v, { cast: [{ C: C.CK, at, fs, view: tv.view, facing: tv.facing, turn: tv.turn, keys: [[0, 'neutral'], [tw, 'stone']], look: [-.3, 0],
      L: { k: 1, to: [B[0] - lerp(150, 60, dn) * fs, B[1] + 30 * fs] }, R: { k: 1, to: [B[0] + lerp(150, 60, dn) * fs, B[1] + 30 * fs] },
      // спиной: бинокль перед лицом — его края торчат из-за головы, кисти на нём (рисуется ДО героя)
      before: c => { if (back && dn < .5) { const a = S(v, [B[0] - 175 * fs, B[1] + 2 * fs]), b = S(v, [B[0] + 175 * fs, B[1] + 2 * fs]), hh = 64 * fs * v.k; c.save(); c.fillStyle = '#1c1c22'; c.strokeStyle = INK; c.lineWidth = Math.max(2, hh * .08);
        c.beginPath(); c.roundRect(a[0], a[1] - hh / 2, b[0] - a[0], hh, hh * .3); c.fill(); c.stroke(); c.restore(); } },
      after: (c, o) => { if (!(back && dn < .5)) binoc(c, o.hl, o.hr, o.s); } }] }); },
};
// лампы потолка над центральным проходом (плейт): [y, ширина, высота] — от ближних к дальним
const LAMPS = [[30, 230, 40], [128, 190, 24], [195, 150, 17], [252, 130, 14], [300, 112, 11], [337, 96, 9], [366, 86, 8], [390, 78, 7]];
// табличка на станке, которая переворачивается вокруг верхнего края: P — точка подвеса (экран), w; u 0..1
function signFlip(c, P, w, a, b, u) { const h = w * .42, sy = Math.cos(u * Math.PI), s = u < .5 ? a : b; c.save(); c.translate(P[0], P[1] - w * .27); c.scale(1, Math.max(.04, Math.abs(sy)));
  c.fillStyle = 'rgba(0,0,0,.3)'; c.fillRect(-w / 2 + 6, 6, w, h); c.fillStyle = u < .5 ? '#f2ead6' : '#ffe08a'; c.fillRect(-w / 2, 0, w, h); c.strokeStyle = INK; c.lineWidth = Math.max(2, w * .02); c.strokeRect(-w / 2, 0, w, h);
  txt(c, s, 0, h * .52, h * .42, { col: u < .5 ? INK : '#b0202a', max: w * .9 }); c.restore(); }

export const OVER = {};
// вещи события нарисованы постановкой; подписи нижней трети и места — ядро
const ALL = /^(?!lower:)/;
export const SKIP_PROPS = Object.fromEntries(Object.keys(SHOTS).map(k => [k, ALL]));
