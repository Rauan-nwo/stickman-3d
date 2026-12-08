// film/shots/ch11.js — постановка гл. 11 «The Rescue» L005 (исполнитель гл. 10–14). Ключ — 'глава|начало текста'.
// Подача (direction.md): ирония, долина — плавная камера (дрейф/2,5D-наезды), рывки только там, где шотлист ставит «наезд → стоп → рывок».
// Локации: L06 офис Хантов (2,5D), L18 Bache (2,5D), L20 Бока-Ратон (2,5D и плоско), L21 конгресс (2,5D).
// Рассадка Бока-Ратона одна на всю главу (раккорд): b1 congress80(0), b2 congress80(1), b3 банкир, b4 Банкер, b5 juror88(1), b6 juror88(3); Волкер — стоит справа (frontR).
import { LOC } from '../staging/index.js';
import { heldSpoon } from '../props_L5.js';
import { armSh, scene, hero, txt, paper, stampMark, NOPROP, A, E, clamp, lerp, W, H, toS, glowSpot, INK, RED, FONT, SERIF, MONO, W_, EV, u01, ease, oBack, sine, S, tw, VF, VD, C25, sit, st, pt, nodK, label, tableTop, topDoc, hlBar, markerGrip, glass, dark, FM, detail, sitD, stD, quoteLower, V1, deskMic, numberCard } from './lib1014.js';
import { EASE25 } from '../staging/rig25.js';
import { camOf } from '../../animatic/core.js';

const HO = LOC['L06-hunt-office'], BA = LOC['L18-bache'], BO = LOC['L20-boca'], CG = LOC['L21-congress80'];
const hoL = HO.L, baL = BO.L, cgL = CG.L, bcL = BA.L;
// ---- Бока-Ратон: стол съезда (одна рассадка) ----
const BOCA = (L, face = {}, o = {}) => [
  sit(L, 'congress80', 'b1', face.b1 || 'calm', { i: 0, seed: 2.1, ...(o.b1 || {}) }),
  sit(L, 'congress80', 'b2', face.b2 || 'calm', { i: 1, seed: 3.3, ...(o.b2 || {}) }),
  sit(L, 'banker', 'b3', face.b3 || 'smile', { seed: 4.7, ...(o.b3 || {}) }),
  o.noBunker ? null : sit(L, 'bunker', 'b4', face.b4 || 'calm', { seed: 5.9, ...(o.b4 || {}) }),
  sit(L, 'juror88', 'b5', face.b5 || 'calm', { i: 1, seed: 6.2, ...(o.b5 || {}) }),
  sit(L, 'juror88', 'b6', face.b6 || 'calm', { i: 3, seed: 7.8, ...(o.b6 || {}) }),
];
const seatOf = n => baL.seat(n), handsOf = n => baL.hands(n);
// голова сидящего (плейт) и плечо
const sHead = (n, dx = 0) => { const s = seatOf(n); return [s.at[0] + dx * s.fs, s.at[1] - 470 * s.fs]; };
const sSh = (n, side) => { const s = seatOf(n); return [s.at[0] + side * 95 * s.fs, s.at[1] - 330 * s.fs]; };
// поворот головы/корпуса сидящего к цели: смотрит влево/вправо (A.turn через 3/4)
const turnTo = (t, t0, f) => A.turn(t, t0, { view: 'front', facing: 1 }, { view: 'threeQuarter', facing: f }, 5 / 30);
// лист договора на столешнице (плоскость top) в перспективе: x — плейт, w — ширина (плейт)
const TOP = A.plane(baL.quad('top'), 1660, 40);
// папка на столе (плоско, в перспективе): P — центр (плейт), w (плейт)
function folderFlat(c, v, P, w, label, col = '#c8a050') { const Q = toS(v, P), ww = w * v.k, hh = ww * .28; c.save(); c.translate(Q[0], Q[1]);
  c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.ellipse(4, hh * .6, ww * .55, hh * .5, 0, 0, 7); c.fill();
  c.fillStyle = col; c.beginPath(); c.moveTo(-ww / 2 + hh * .3, -hh / 2); c.lineTo(ww / 2 - hh * .3, -hh / 2); c.lineTo(ww / 2, hh / 2); c.lineTo(-ww / 2, hh / 2); c.closePath(); c.fill(); c.lineWidth = Math.max(1.5, ww * .012); c.strokeStyle = INK; c.stroke();
  c.fillStyle = '#f4ecd8'; c.fillRect(-ww * .3, -hh * .18, ww * .6, hh * .4); txt(c, label, 0, hh * .02, hh * .32, INK, { max: ww * .56, wt: 900 }); c.restore(); }
// лампы Bache: прямоугольники панелей потолка (плейт) по рядам — дальний ряд гаснет первым
const PANELS = [[[1110, 300, 1210, 318], [710, 300, 870, 318]], [[1030, 262, 1185, 282], [725, 262, 890, 282]], [[1030, 200, 1250, 222], [672, 200, 892, 222]], [[1040, 126, 1310, 152], [600, 126, 872, 152]], [[1060, 26, 1420, 66], [500, 26, 860, 66]]];

// #300 Bache: панели гаснут рядами. Ядро на событии «лампы гаснут» кладёт на весь кадр тёмную вуаль (animatic/core.js, не правим) — кадр рисуется
// ещё раз в OVER (поверх вуали): гаснут сами панели потолка, люди и настольные лампы остаются в своём свете (ревью ведущего: «серая вуаль, герои тонут»).
const bache300 = x => { const { t } = x, tdg = tw(x, 'drag', 0, .12), tb = tw(x, 'banks', 1, .5);
  const c3 = C25(x, bcL, 'pushIn', { amt: .5 }), offK = i => clamp((t - tdg - i * .16) / .12);
  const up = ease(u01(t, tdg + .05, .3)), ttr = A.turn(t, tb - .1, { view: 'threeQuarter', facing: -1 }, { view: 'threeQuarter', facing: 1 }, 5 / 30);
  const panel = (c, V, r, k) => { const z = bcL.rig.depthAt('room', (r[0] + r[2]) / 2, (r[1] + r[3]) / 2), v = V([r[0], r[1]], z), a = toS(v, [r[0] - 6, r[1] - 5]), b = toS(v, [r[2] + 6, r[3] + 5]);
    c.save(); c.fillStyle = `rgba(28,40,44,${(.94 * k).toFixed(3)})`; c.beginPath(); c.roundRect(a[0], a[1], b[0] - a[0], b[1] - a[1], 3); c.fill(); c.restore(); };
  scene(x, bcL, c3, { back: (c, V) => { PANELS.forEach((row, i) => { const k = offK(i); if (k > 0) row.forEach(r => panel(c, V, r, k)); }); },
    cast: [st(bcL, 'trader80', 'aisle', ttr.view, ttr.facing, 'worried', { turn: ttr.turn, keys: [[0, 'worried'], [tdg + .1, 'shock']], look: [0, -.6 * up], seed: 2.2 }),
      st(bcL, 'bacheBoss', 'phoneR', 'threeQuarter', -1, 'worried', { handset: 'R', handsetK: 1, keys: [[0, 'worried'], [tdg + .15, 'shock']], look: [-.2, -.5 * up], seed: 4.4 })],
    over: c => label(c, [W * .5, H * .14], 'CHAIN REACTION', 60, u01(t, tb, .25), { edge: '#ff6a4a' }) }); };
const camAt = (s, t) => camOf(s, s.dur)(t);

export const SHOTS = {
  // ---------------------------------------------------------------- L06 офис: «If the Hunts went down,»
  '11|If the Hunts went down,': x => { const { t } = x, td = tw(x, 'down', 0, .43), u = ease(u01(t, td - .12, .42));   // ОБЩИЙ 2,5D наезд: на «down» Банкер оседает в кресле (sad), Херберт оборачивается к нему
    const c3 = C25(x, hoL, 'pushIn', { amt: .55 }), hr = A.turn(t, td - .05, { view: 'threeQuarter', facing: -1 }, { view: 'threeQuarter', facing: 1 }, 5 / 30), hs = { at: [700, 935], fs: hoL.fsAt(935) };
    scene(x, hoL, c3, { cast: [
      sit(hoL, 'bunker', 'desk', 'worried', { keys: [[0, 'worried'], [td - .02, 'sad']], pose: { legs: [], dy: 42 * u }, lean: -.05 * u, look: [0, lerp(-.1, .45, u)], seed: 5.9 }),
      { ...st(hoL, 'herbert', hs.at, 'threeQuarter', 1, 'worried', { seed: 3.1 }), view: hr.view, facing: hr.facing, turn: hr.turn, look: [lerp(-.3, .5, u), .1],
        R: A.hand(t, [[0, null], [td + .1, null], [td + .45, pt(hs.at, hs.fs, 40, -650)]]) } ] }); },
  // ---------------------------------------------------------------- L18 Bache: лампы гаснут рядами
  '11|they could drag their brokers': x => bache300(x),   // ОБЩИЙ 2,5D: на «drag» панели потолка гаснут ряд за рядом (дальний — первым), горят только настольные лампы; на «banks» ярлык «CHAIN REACTION» (кадр повторно — в OVER, поверх вуали ядра)
  // ---------------------------------------------------------------- L20 Бока-Ратон
  "11|So that weekend, at a bankers'": x => { const { t, d } = x, tf = tw(x, 'Florida', 0, .72);   // ОБЩИЙ 2,5D проезд вправо → стоп → рывок на «Florida» (подпись места — ядро); банкир рассказывает, соседи кивают
    const c3 = baL.move('travelR', E.inOutSine(clamp(t / Math.max(.4, tf))), { amt: .8, ease: 'linear' }); c3.view = { ...c3.view, k: c3.view.k * (1 + .06 * EASE25.snap((t - tf) / .42)) };
    const g = Math.sin(t * 5.2), sh = sSh('b3', 1);
    scene(x, baL, c3, { cast: BOCA(baL, { b3: 'smile', b2: 'smile', b5: 'calm' }, {
      b3: { view: 'threeQuarter', facing: -1, R: A.hand(t, [[0, null], [.3, [sh[0] + 30, sh[1] + 40]], [d, [sh[0] + 30, sh[1] + 40]]]), R2: null, ...(t > .3 ? { R: { k: 1, to: [sh[0] + 34 + 10 * g, sh[1] + 36 - 8 * Math.abs(g)] } } : {}) },
      b2: { view: 'threeQuarter', facing: 1, look: [.4, nodK(t, .9) * .5] }, b1: { look: [.5, 0] }, b4: { view: 'threeQuarter', facing: -1, look: [-.4, 0] }, b5: { view: 'threeQuarter', facing: -1, look: [-.5, nodK(t, 1.5) * .5] }, b6: { look: [-.5, 0] } }) }); },
  "11|They lent the family's oil company": x => { const { t } = x, to = tw(x, 'oil', 0, .6), fs = .88, ty = 700, BK = [600, 430], BU = [1290, 445], P = [960, ty + 34];   // ДВА (деталь: стол кодом, зал размыт): на «oil» банкир кладёт перед Банкером папку «PLACID OIL»
    const v = VF(x, { cx: 960, cy: 470, k: 1.55 }, .2, .4), hk = A.hand(t, [[0, [BK[0] + 150, BK[1] + 330]], [to - .32, [BK[0] + 140, BK[1] + 290]], [to, [P[0] - 90, P[1] - 4]], [to + .16, [P[0] - 90, P[1] - 4]], [to + .5, [BK[0] + 150 * fs, ty + 30]]]), down = t >= to;
    detail(x, baL, v, { table: { kind: 'cloth', y: ty, d: 74 },
      cast: [sitD('banker', ...BK, fs, { view: 'threeQuarter', facing: 1, keys: [[0, 'smile']], look: [.5, down ? .4 : 0], seed: 4.7, L: { k: 1, to: [BK[0] - 130 * fs, ty + 32] }, R: { k: 1, to: hk.to }, armR: down, ...(down ? {} : { heldR: A.held(A.PROP.folder('#c8a050', 150, 110, 'PLACID OIL'), { abs: -.2, id: 'folder' }) }) }),
        sitD('bunker', ...BU, fs, { view: 'threeQuarter', facing: -1, keys: [[0, 'calm'], [to + .1, 'surprised']], look: [-.4, down ? .5 : .1], seed: 5.9, L: { k: 1, to: [BU[0] - 160 * fs, ty + 34] }, R: { k: 1, to: [BU[0] + 160 * fs, ty + 34] } })],
      onTable: c => { if (!down) return; c.save(); c.translate(P[0], P[1]); c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.ellipse(6, 26, 170, 22, 0, 0, 7); c.fill();
        c.fillStyle = '#c8a050'; c.beginPath(); c.moveTo(-140, -22); c.lineTo(140, -22); c.lineTo(168, 26); c.lineTo(-168, 26); c.closePath(); c.fill(); c.strokeStyle = INK; c.lineWidth = 3; c.stroke();
        c.fillStyle = '#f4ecd8'; c.fillRect(-90, -12, 180, 30); txt(c, 'PLACID OIL', 0, 3, 24, INK, { wt: 900 }); c.restore(); A.track(c, 'folder', P, 'lying'); },
      over: c => label(c, [W * .5, H * .16], 'PLACID OIL', 56, u01(t, to + .05, .25)) }); },
  '11|thirteen banks made a deal.': x => numberCard(x, { stamp: '13 BANKS', at: tw(x, 'thirteen', 0, 0) }),   // ЦИФРА: «13 BANKS» впечатывается на «thirteen» (слово в начале плана)
  '11|one point one billion dollars.': x => numberCard(x, { to: 1.1e9, from: 4e7, at: tw(x, 'billion', 0, 1.14), pre: '$', sub: 'LOAN · 13 BANKS' }),   // ЦИФРА: счёт с разгоном, $1,100,000,000 на «billion»
  '11|On one condition:': x => { const { t } = x, tc = tw(x, 'condition', 0, .3);   // КРУПНО банкир (деталь): на «condition» поднимает указательный палец (smug)
    const v = VF(x, { cx: 860, cy: 450, k: 1.6 }, .2, .4), fs = 1.05, hx = 900, hy = 400, ty = hy + 300 * fs, up = [hx + 260 * fs, hy + 40 * fs];
    detail(x, baL, v, { table: { kind: 'cloth', y: ty, d: 70 },
      cast: [sitD('banker', hx, hy, fs, { view: 'threeQuarter', facing: 1, keys: [[0, 'smile'], [tc - .05, 'smug']], look: [.4, 0], seed: 4.7,
        L: { k: 1, to: [hx - 120 * fs, ty + 30] }, R: A.hand(t, [[0, [hx + 130 * fs, ty + 30]], [tc - .3, [hx + 130 * fs, ty + 30]], [tc - .04, up]], { over: .06 }), armR: t < tc - .3 })],
      onTable: c => { c.save(); c.fillStyle = '#f4f2ee'; c.beginPath(); c.ellipse(hx - 420, ty + 36, 80, 15, 0, 0, 7); c.fill(); c.strokeStyle = INK; c.lineWidth = 3; c.stroke(); c.restore(); },
      over: (c, res) => { const r = res[0]; if (r && t > tc - .04) { c.save(); c.strokeStyle = '#f7f4ef'; c.lineWidth = 15 * fs; c.lineCap = 'round'; c.beginPath(); c.moveTo(r.hr[0], r.hr[1] - 6); c.lineTo(r.hr[0] + 4, r.hr[1] - 64 * fs * oBack(u01(t, tc - .04, .2))); c.stroke(); c.strokeStyle = INK; c.lineWidth = 3; c.stroke(); c.restore(); } } }); },
  '11|no more silver speculation.': x => { const { t, d } = x, ts = tw(x, 'speculation', 1, .4);   // ВСТАВКА стол сверху: договор «LOAN AGREEMENT»; на «speculation» рука банкира маркером подсвечивает «NO SILVER SPECULATION»
    const P = [W * .5, H * .53], w = 1080, h = w * .74, lx = P[0] - w * .4, ly = P[1] + h * .2, len = w * .8, dur = .42, k = u01(t, ts - .06, dur);
    const tip = [lx + len * clamp(k), ly + 6], hand = t < ts - .06 ? [lerp(W + 260, lx + 20, ease(u01(t, 0, ts - .1))), lerp(H + 120, ly + 6, ease(u01(t, 0, ts - .1)))] : t < ts - .06 + dur ? tip : [lerp(tip[0], W + 300, ease(u01(t, ts - .06 + dur + .08, .4))), lerp(tip[1], H + 200, ease(u01(t, ts - .06 + dur + .08, .4)))];
    const v = VF(x, { cx: 960, cy: 600, k: 1.3 });
    scene(x, baL, v, { blur: 6, over: c => { tableTop(c, { cloth: 'rgba(240,210,200,.85)', warm: .2 }); c.save(); c.translate(-20 * sine(t / d), -10 * sine(t / d));
      topDoc(c, P, w, 'FIRST NATIONAL CITY BANK · ET AL.', 'LOAN AGREEMENT', { ratio: .74, rows: 0, tsize: 72, draw: (q, ww, hh) => { q.save(); q.translate(-ww / 2, -hh / 2);
        txt(q, '$1,100,000,000 · PLACID OIL CO.', ww / 2, hh * .3, 44, INK, { f: MONO, wt: 800, max: ww * .86 }); q.fillStyle = 'rgba(40,40,50,.32)'; for (let i = 0; i < 3; i++) q.fillRect(ww * .1, hh * (.4 + i * .06), ww * (i === 2 ? .5 : .8), 6);
        txt(q, 'CONDITION:', ww * .1, hh * .6, 40, '#5a5050', { al: 'left', f: MONO, wt: 800 }); q.restore(); } });
      hlBar(c, lx - 10, ly, len + 20, 70, k); txt(c, 'NO SILVER SPECULATION', lx + len / 2, ly + 2, 64, INK, { max: len, f: MONO, wt: 900 });
      if (hand[0] < W + 250) { A.insertArm(c, { C: hero('banker'), sh: armSh([hand[0] + 40, hand[1] + 46], [420, 520], 2.3), hand: [hand[0] + 40, hand[1] + 46], k: 2.3, grip: 'fist', held: A.held(markerGrip('#f2d020', 30), { abs: -2.3 }) }); A.track(c, 'marker', tip, t > ts - .06 + dur + .1 ? 'gone' : 'held'); }
      c.restore(); } }); },
  '11|BANKER: Sign here.': x => { const { t } = x, fs = .9, ty = 690, BK = [1180, 420], u = ease(u01(t, .04, .5)), Pc = [lerp(1020, 880, u), ty + 40];   // ЧЕРЕЗ ПЛЕЧО Банкера (деталь, обратная точка): банкир (говорит) пододвигает по столу договор к Банкеру
    const v = VF(x, { cx: 1100, cy: 470, k: 1.6 }, .2, .4);
    detail(x, baL, v, { table: { kind: 'cloth', y: ty, d: 90 },
      cast: [sitD('banker', ...BK, fs, { view: 'threeQuarter', facing: -1, keys: [[0, 'smile']], sp: 'BANKER', look: [-.5, .35], seed: 4.7, L: { k: 1, to: [Pc[0] + 120, Pc[1] - 6] }, R: { k: 1, to: [BK[0] + 150 * fs, ty + 36] } }),
        sitD('bunker', 330, 470, 1.35, { view: 'back', facing: 1, keys: [[0, 'stone']], seed: 5.9, z: 2000, L: { k: 1, to: [200, ty + 60] }, R: { k: 1, to: [470, ty + 60] }, armL: false, armR: false })],
      onTable: c => { c.save(); c.translate(...Pc); c.rotate(-.04); c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(-118, -20, 240, 52); c.fillStyle = '#f6f2e6'; c.beginPath(); c.moveTo(-100, -26); c.lineTo(100, -26); c.lineTo(118, 26); c.lineTo(-118, 26); c.closePath(); c.fill(); c.strokeStyle = INK; c.lineWidth = 2; c.stroke();
        txt(c, 'LOAN AGREEMENT', 0, -12, 18, INK, { wt: 900 }); c.fillStyle = 'rgba(40,40,50,.45)'; for (let i = 0; i < 3; i++) c.fillRect(-80, 0 + i * 8, 160, 2.5); c.restore(); A.track(c, 'contract', Pc, 'lying'); } }); },
  '11|And here.': x => { const { t, d } = x, th = tw(x, 'here', 0, .38);   // ВСТАВКА стол сверху: договор, ручка банкира ставит вторую галочку «SIGN HERE ✓✓»
    const P = [W * .5, H * .52], w = 980, h = w * .9, B1 = [P[0] + w * .1, P[1] + h * .08], B2 = [P[0] + w * .1, P[1] + h * .28];
    const tick = (c, B, k) => { if (k <= 0) return; const p = [[B[0] - 26, B[1] - 2], [B[0] - 6, B[1] + 20], [B[0] + 30, B[1] - 30]], q = A.penPath({ pts: p, t0: 0, dur: 1, col: '#1c2a6a', w: 9 }); q.draw(c, k); };
    const k2 = u01(t, th - .12, .22), tipAt = k2 <= 0 ? null : k2 < .5 ? [lerp(B2[0] - 26, B2[0] - 6, k2 * 2), lerp(B2[1] - 2, B2[1] + 20, k2 * 2)] : [lerp(B2[0] - 6, B2[0] + 30, (k2 - .5) * 2), lerp(B2[1] + 20, B2[1] - 30, (k2 - .5) * 2)];
    const pre = [lerp(W + 200, B2[0] - 26, ease(u01(t, 0, th - .14))), lerp(H + 100, B2[1] - 2, ease(u01(t, 0, th - .14)))], tip = tipAt || pre, away = u01(t, th + .14, .35), tp = [lerp(tip[0], tip[0] + 600, ease(away)), lerp(tip[1], tip[1] + 500, ease(away))];
    const v = VF(x, { cx: 960, cy: 600, k: 1.3 });
    scene(x, baL, v, { blur: 6, over: c => { tableTop(c, { cloth: 'rgba(240,210,200,.85)', warm: .2 }); c.save(); c.translate(10 * sine(t / d), -8 * sine(t / d));
      topDoc(c, P, w, 'LOAN AGREEMENT', '', { ratio: .9, rows: 6, a: .02 });
      for (const [B, lab] of [[B1, 'SIGN HERE'], [B2, 'SIGN HERE']]) { c.save(); c.strokeStyle = INK; c.lineWidth = 4; c.strokeRect(B[0] - 34, B[1] - 34, 68, 68); c.restore(); txt(c, lab, B[0] - 70, B[1], 56, RED, { al: 'right', f: MONO, wt: 900 }); c.save(); c.strokeStyle = 'rgba(40,40,50,.6)'; c.lineWidth = 3; c.beginPath(); c.moveTo(B[0] + 60, B[1] + 26); c.lineTo(B[0] + 300, B[1] + 26); c.stroke(); c.restore(); }
      tick(c, B1, 1); tick(c, B2, k2);
      if (away < 1) { A.insertArm(c, { C: hero('banker'), sh: armSh([tp[0] + 34, tp[1] + 50], [380, 560], 2.2), hand: [tp[0] + 34, tp[1] + 50], k: 2.2, grip: 'fist', held: A.held(A.PROP.pen('#141018'), { abs: -2.2 }) }); A.track(c, 'pen', tp, away > 0 ? 'gone' : 'held'); }
      c.restore(); } }); },
  '11|And promise no silver.': x => { const { t } = x, ts = tw(x, 'silver', 0, .63), fs = .78, ty = 710, BK = [700, 470], BU = [1250, 480], up = [BK[0] + 250 * fs, BK[1] + 30 * fs];   // ДВА шире (деталь): банкир (говорит) грозит Банкеру пальцем на «silver»; соседи по столу по краям
    const wag = t > ts - .05 ? 14 * Math.sin((t - ts) * 26) * Math.exp(-(t - ts) * 2.5) : 0, v = VF(x, { cx: 980, cy: 480, k: 1.4 }, .25, .45);
    detail(x, baL, v, { table: { kind: 'cloth', y: ty, d: 64 },
      cast: [sitD('congress80', 190, 470, .72, { i: 1, view: 'threeQuarter', facing: 1, keys: [[0, 'calm']], look: [.5, .1], seed: 3.3, L: { k: 1, to: [110, ty + 28] }, R: { k: 1, to: [290, ty + 28] } }),
        sitD('banker', ...BK, fs, { view: 'threeQuarter', facing: 1, sp: 'BANKER', keys: [[0, 'smile'], [ts - .1, 'smug']], look: [.5, 0], seed: 4.7, L: { k: 1, to: [BK[0] - 120 * fs, ty + 28] },
          R: t < ts - .3 ? { k: 1, to: [BK[0] + 130 * fs, ty + 28] } : A.hand(t, [[ts - .3, [BK[0] + 130 * fs, ty + 28]], [ts - .05, up]], { over: .06 }), ...(t > ts ? { R: { k: 1, to: [up[0] + wag, up[1]] } } : {}), armR: t < ts - .3 }),
        sitD('bunker', ...BU, fs, { view: 'threeQuarter', facing: -1, keys: [[0, 'worried'], [ts + .1, 'annoyed']], look: [-.5, -.05], seed: 5.9, L: { k: 1, to: [BU[0] - 150 * fs, ty + 28] }, R: { k: 1, to: [BU[0] + 150 * fs, ty + 28] } }),
        sitD('juror88', 1760, 475, .72, { i: 1, view: 'threeQuarter', facing: -1, keys: [[0, 'calm']], look: [-.5, .1], seed: 6.2, L: { k: 1, to: [1660, ty + 28] }, R: { k: 1, to: [1860, ty + 28] } })],
      over: (c, res) => { const r = res[1]; if (r && t > ts - .05) { c.save(); c.strokeStyle = '#f7f4ef'; c.lineWidth = 12; c.lineCap = 'round'; c.beginPath(); c.moveTo(r.hr[0], r.hr[1] - 5); c.lineTo(r.hr[0] + wag * .5, r.hr[1] - 48); c.stroke(); c.strokeStyle = INK; c.lineWidth = 2.5; c.stroke(); c.restore(); } } }); },
  '11|BUNKER: Not even a spoon?': x => { const { t } = x, tsp = tw(x, 'spoon', 0, .5), fs = 1.05, hx = 1020, hy = 400, ty = hy + 300 * fs;   // КРУПНО Банкер (деталь, говорит): на «spoon» достаёт из нагрудного кармана серебряную ложку (question); плечо банкира слева
    const pocket = [hx - 70 * fs, hy + 230 * fs], show = [hx - 190 * fs, hy + 250 * fs], hk = A.hand(t, [[0, [hx - 140 * fs, ty + 30]], [tsp - .45, pocket], [tsp - .2, pocket], [tsp + .05, show]], { over: .05 }), out = t > tsp - .2;
    const v = VF(x, { cx: 1060, cy: 450, k: 1.6 }, .2, .4);
    detail(x, baL, v, { table: { kind: 'cloth', y: ty, d: 70 },
      cast: [sitD('banker', 140, 470, 1.15, { view: 'threeQuarter', facing: 1, keys: [[0, 'smile'], [tsp + .1, 'annoyed']], look: [.5, 0], seed: 4.7, L: { k: 1, to: [40, ty + 40] }, R: { k: 1, to: [300, ty + 40] } }),
        sitD('bunker', hx, hy, fs, { view: 'threeQuarter', facing: -1, sp: 'BUNKER', keys: [[0, 'calm'], [tsp - .05, 'question']], look: [-.5, 0], seed: 5.9, L: { k: 1, to: hk.to }, armL: !(t > tsp - .5), R: { k: 1, to: [hx + 140 * fs, ty + 30] },
          ...(out ? { heldL: (c, P, s, info) => heldSpoon(c, P, s * 1.25, info) } : {}) })],
      over: (c, res) => { const r = res[1]; if (out && r) A.track(c, 'spoon', r.hl, 'held'); } }); },
  '11|The head of the Fed, Paul Volcker,': x => { const { t } = x, tv = tw(x, 'Volcker', 0, .67), VK = baL.stand('frontR', 200, -40);   // ОБЩИЙ 2,5D облёт: Волкер (пижама под рубашкой, немой) стоит у торца стола справа, не закрывая сидящих; на «Volcker» подпись (ядро), сидящие оборачиваются к нему
    const c3 = C25(x, baL, 'orbitL', { amt: .7 }), tr = i => turnTo(t, tv - .2 + i * .06, 1);
    scene(x, baL, c3, { cast: [...BOCA(baL, { b3: 'calm', b4: 'calm' }, { b3: { ...tr(0), look: [.6, -.1] }, b4: { ...tr(1), look: [.6, -.1] }, b2: { ...tr(2), look: [.6, -.1] }, b5: { ...tr(3), look: [.5, -.1] }, b6: { ...tr(4), look: [.5, -.1] } }),
      { C: hero('volckerPj'), ...VK, view: 'threeQuarter', facing: -1, keys: [[0, 'stone']], look: [-.4, .3], sp: '', seed: 8.1, pose: { dy: 6 * nodK(t, tv + .2) } }],
      back: (c, V) => { const Q = toS(V(VK.at), [VK.at[0], VK.at[1] - 420]); glowSpot(c, Q[0], Q[1], 420, '255,214,150', .22); } }); },
  '11|was there while the deal': x => { const { t } = x, td = tw(x, 'deal', 0, .35), u = ease(u01(t, td - .12, .38)), fs = .82, ty = 700, P = [700, ty + 38];   // СРЕДНИЙ (деталь): Волкер стоит у края стола и смотрит; на «deal» банкир и Банкер склоняются над договором
    const v = VF(x, { cx: 1150, cy: 470, k: 1.5 }, .2, .4), lean = (o = {}) => ({ lean: .12 * u, pose: { legs: [], dy: 30 * u }, look: [0, .7 * u], ...o });
    detail(x, baL, v, { table: { kind: 'cloth', y: ty, d: 74, x1: 1260 },
      cast: [sitD('banker', 430, 440, fs, lean({ view: 'threeQuarter', facing: 1, keys: [[0, 'calm']], seed: 4.7, L: { k: 1, to: [P[0] - 230, ty + 34] }, R: { k: 1, to: [P[0] - 70, ty + 30] } })),
        sitD('bunker', 960, 450, fs, lean({ view: 'threeQuarter', facing: -1, keys: [[0, 'worried']], seed: 5.9, L: { k: 1, to: [P[0] + 60, ty + 30] }, R: { k: 1, to: [1100, ty + 34] } })),
        stD('volckerPj', [1520, 1290], .92, { view: 'threeQuarter', facing: -1, keys: [[0, 'stone']], look: [-.6, lerp(.2, .55, u)], seed: 8.1, noShadow: true })],
      onTable: c => { c.save(); c.translate(...P); c.fillStyle = '#f6f2e6'; c.beginPath(); c.moveTo(-90, -24); c.lineTo(90, -24); c.lineTo(106, 24); c.lineTo(-106, 24); c.closePath(); c.fill(); c.strokeStyle = INK; c.lineWidth = 2; c.stroke();
        txt(c, 'LOAN AGREEMENT', 0, -10, 17, INK, { wt: 900 }); c.restore(); A.track(c, 'contract', P, 'lying'); } }); },
  // ---------------------------------------------------------------- L21 конгресс
  '11|He later testified': x => { const { t } = x, tt = tw(x, 'testified', 0, .34), fs = 1.0, hx = 960, hy = 330, ty = hy + 300 * fs;   // СРЕДНИЙ Волкер — свидетель (деталь: сукно стола свидетеля, микрофоны): на «testified» поднимает правую руку (присяга); вспышка фотографа — ядро
    const v = VF(x, { cx: 960, cy: 470, k: 1.5 }, .2, .4);
    detail(x, cgL, v, { table: { kind: 'green', y: ty, d: 80 },
      cast: [sitD('volcker', hx, hy, fs, { keys: [[0, 'calm']], look: [0, -.1], seed: 8.1, L: { k: 1, to: [hx - 150, ty + 40] }, R: A.hand(t, [[0, [hx + 150, ty + 40]], [tt - .3, [hx + 150, ty + 40]], [tt, [hx + 220, hy + 60]]], { over: .05 }), armR: t < tt - .3 })],
      onTable: c => { deskMic(c, [hx - 330, ty + 50], 1.25, .4); deskMic(c, [hx + 330, ty + 50], 1.25, -.4); c.save(); c.fillStyle = '#f0e8d6'; c.fillRect(hx - 120, ty + 30, 240, 46); c.strokeStyle = INK; c.lineWidth = 3; c.strokeRect(hx - 120, ty + 30, 240, 46); txt(c, 'MR. VOLCKER', hx, ty + 54, 26, INK, { wt: 900 }); c.restore(); } }); },
  "11|that he didn't start it": x => { const { t, d } = x, ts = tw(x, 'start', 1, .36);   // ВСТАВКА стол свидетеля сверху: стенограмма «TESTIMONY · APRIL 30, 1980»; на «start» рука помощника маркером подсвечивает «DIDN'T START IT · DIDN'T GUIDE IT»
    const P = [W * .5, H * .53], w = 1080, h = w * .74, lx = P[0] - w * .4, ly = P[1] + h * .2, len = w * .8, dur = .5, k = u01(t, ts - .06, dur);
    const tip = [lx + len * clamp(k), ly + 4], come = ease(u01(t, 0, ts - .12)), pre = [lerp(-260, lx + 10, come), lerp(H + 140, ly + 4, come)], away = ease(u01(t, ts - .06 + dur + .08, .4));
    const hp = t < ts - .06 ? pre : [lerp(tip[0], tip[0] + 700, away), lerp(tip[1], H + 300, away)];
    const v = VF(x, { cx: 960, cy: 640, k: 1.3 });
    scene(x, cgL, v, { blur: 6, over: c => { tableTop(c, { cloth: 'rgba(40,90,50,.88)', warm: .14 }); c.save(); c.translate(-12 * sine(t / d), -8 * sine(t / d));
      topDoc(c, P, w, 'U.S. HOUSE OF REPRESENTATIVES', 'TESTIMONY · APRIL 30, 1980', { ratio: .74, rows: 0, tsize: 64, draw: (q, ww, hh) => { q.save(); q.translate(-ww / 2, -hh / 2); txt(q, 'WITNESS: PAUL A. VOLCKER', ww * .1, hh * .3, 42, '#3a3030', { al: 'left', f: MONO, wt: 800 });
        q.fillStyle = 'rgba(40,40,50,.32)'; for (let i = 0; i < 4; i++) q.fillRect(ww * .1, hh * (.4 + i * .06), ww * (i === 3 ? .5 : .8), 6); q.restore(); } });
      hlBar(c, lx - 10, ly, len + 20, 70, k); txt(c, "DIDN'T START IT · DIDN'T GUIDE IT", lx + len / 2, ly + 2, 56, INK, { max: len, f: MONO, wt: 900 });
      if (away < 1) { A.insertArm(c, { C: hero('aide80'), sh: armSh([hp[0] - 40, hp[1] + 46], [-300, 560], 2.3), hand: [hp[0] - 40, hp[1] + 46], k: 2.3, grip: 'fist', side: -1, held: A.held(markerGrip('#f2d020', 30), { abs: -.85 }) }); A.track(c, 'marker', tip, away > 0 ? 'gone' : 'held'); }
      c.restore(); } }); },
  // ---------------------------------------------------------------- Бока-Ратон: «как гласит история»
  '11|The story goes he showed up': x => { const { t } = x, ts = tw(x, 'showed', 0, .75), VK = baL.stand('frontR', 200, -40), wk = A.walk(t, { C: hero('volckerPj'), path: [[2060, VK.at[1] + 10], VK.at], t0: Math.max(0, ts - .75), t1: ts + .25, fs: baL.fsAt, view: 'side' });   // ОБЩИЙ 2,5D проезд вправо: на «showed» Волкер входит справа к торцу стола (stone); сидящие оборачиваются, surprised
    const c3 = C25(x, baL, 'travelR', { amt: .8 }), tr = i => turnTo(t, ts - .05 + i * .05, 1), sur = { keys: [[0, 'calm'], [ts + .05, 'surprised']] };
    scene(x, baL, c3, { cast: [...BOCA(baL, {}, { b3: { ...tr(0), ...sur, look: [.6, 0] }, b4: { ...tr(1), ...sur, look: [.6, 0] }, b2: { ...tr(2), look: [.6, 0] }, b5: { ...tr(3), ...sur, look: [.5, 0] }, b6: { ...tr(4), look: [.5, 0] } }),
      { C: hero('volckerPj'), at: wk.at, fs: wk.fs, facing: -1, view: wk.view, pose: wk.pose, swing: wk.swing, keys: [[0, 'stone']], sp: '', seed: 8.1, shadow: true }] }); },
  '11|with a shirt pulled over his pajamas.': x => { const { t } = x, tp = tw(x, 'pajamas', 0, .49), u = E.outExpo(clamp((t - tp) / .3)), fy = lerp(1600, 1010, u) - 40 * clamp(t / tp);   // СРЕДНИЙ Волкер (деталь): наезд по рубашке → на «pajamas» кадр опускается к полосатым штанинам пижамы; «AS THE STORY GOES»
    const v = VF(x, { cx: 1300, cy: lerp(470, 640, u), k: 1.5 }, .1, .2);
    detail(x, baL, v, { zoom: .3, cast: [stD('volckerPj', [930, fy], 1.2, { view: 'front', facing: -1, keys: [[0, 'stone']], look: [-.15, 0], seed: 8.1, noShadow: true,
        L: A.hand(t, [[0, null], [.2, null], [.7, [800, fy - 600]], [tp - .1, [800, fy - 600]], [tp + .3, null]]) })],
      over: c => label(c, [W * .26, H * .12], 'AS THE STORY GOES', 52, u01(t, .25, .3), { edge: '#c8c0a8' }) }); },
  "11|So the system the Hunts didn't trust": x => { const { t } = x, tt = tw(x, 'trust', 0, .83);   // ОБЩИЙ 2,5D кран вниз: на «trust» все банкиры оборачиваются к Банкеру (smug); Банкер оглядывается, worried
    const c3 = C25(x, baL, 'craneDown', { amt: .8 }), to = (seat, i) => { const f = baL.seat(seat).at[0] < 1070 ? 1 : -1; return { ...A.turn(t, tt - .12 + i * .04, { view: 'front', facing: 1 }, { view: 'threeQuarter', facing: f }, 5 / 30), look: [f * .6, .1], keys: [[0, 'calm'], [tt, 'smug']] }; };
    scene(x, baL, c3, { cast: BOCA(baL, {}, { b1: to('b1', 3), b2: to('b2', 1), b3: to('b3', 0), b5: to('b5', 0), b6: to('b6', 2), b4: { keys: [[0, 'calm'], [tt + .05, 'worried']], look: [Math.sin(Math.max(0, t - tt) * 7) * .6, 0] } }) }); },
  // ---------------------------------------------------------------- L06 офис: выдох
  '11|ended up rescuing them.': x => { const { t } = x, tr = tw(x, 'rescuing', 0, .41), u = ease(u01(t, tr - .1, .5)), hs = { at: [700, 935], fs: hoL.fsAt(935) };   // ОБЩИЙ 2,5D наезд: на «rescuing» оба выдыхают: Банкер откидывается в кресле, Херберт опускает плечи и руки (calm)
    const c3 = C25(x, hoL, 'pushIn', { amt: .55 });
    scene(x, hoL, c3, { cast: [
      sit(hoL, 'bunker', 'desk', 'worried', { keys: [[0, 'worried'], [tr + .05, 'calm']], pose: { legs: [], dy: lerp(0, 24, u) }, lean: -.08 * u, look: [0, lerp(.2, -.4, u)], seed: 5.9 }),
      { ...st(hoL, 'herbert', hs.at, 'threeQuarter', 1, 'worried', { seed: 3.1 }), keys: [[0, 'worried'], [tr + .05, 'calm']], pose: { dy: 10 * u }, look: [.3, lerp(.1, -.3, u)],
        R: A.hand(t, [[0, pt(hs.at, hs.fs, 40, -650)], [tr, pt(hs.at, hs.fs, 40, -650)], [tr + .45, null]]) } ] }); },
  '11|To rescue itself.': x => { const { t } = x, ti = tw(x, 'itself', 0, .46), cl = u01(t, ti - .14, .14), hit = t > ti && t < ti + .25, fs = 1.0, ty = 700, A0 = [640, 400], B0 = [1280, 400], P = [960, 520];   // BUT-акцент (деталь): два банкира крупно поднимают бокалы — на «itself» звон в одной точке (happy)
    const v = VF(x, { cx: 960, cy: 470, k: 1.6 }, .3, .7), pa = [lerp(A0[0] + 230, P[0] - 12, cl), lerp(A0[1] + 120, P[1], cl)], pb = [lerp(B0[0] - 230, P[0] + 12, cl), lerp(B0[1] + 120, P[1], cl)];
    const G = (c, Pp, s) => glass()(c, Pp, s * 1.7, {});
    detail(x, baL, v, { table: { kind: 'cloth', y: ty, d: 70 },
      cast: [sitD('congress80', ...A0, fs, { i: 1, view: 'threeQuarter', facing: 1, keys: [[0, 'happy']], look: [.4, -.1], seed: 3.3, L: { k: 1, to: [A0[0] - 140, ty + 30] }, R: { k: 1, to: pa }, heldR: G }),
        sitD('banker', ...B0, fs, { view: 'threeQuarter', facing: -1, keys: [[0, 'happy']], look: [-.4, -.1], seed: 4.7, L: { k: 1, to: pb }, heldL: G, R: { k: 1, to: [B0[0] + 140, ty + 30] } })],
      over: c => { if (hit) { const k = 1 - (t - ti) / .25; c.save(); c.strokeStyle = `rgba(255,248,220,${(.95 * k).toFixed(3)})`; c.lineWidth = 6; c.lineCap = 'round';
        for (let i = 0; i < 7; i++) { const a = -Math.PI / 2 + (i - 3) * .42, r0 = 60, r1 = 60 + 70 * (1 - k * .3); c.beginPath(); c.moveTo(P[0] + Math.cos(a) * r0, P[1] - 110 + Math.sin(a) * r0); c.lineTo(P[0] + Math.cos(a) * r1, P[1] - 110 + Math.sin(a) * r1); c.stroke(); } c.restore(); } } }); },

};
export const OVER = {
  '11|they could drag their brokers': (ctx, s, t, d, API) => { ctx.save(); bache300({ ctx, s, t, d, T: s.start + t, cam: camAt(s, t), API, solo: false }); ctx.restore(); },   // поверх вуали ядра
};
export const SKIP_PROPS = Object.fromEntries(Object.keys(SHOTS).map(k => [k, NOPROP]));
