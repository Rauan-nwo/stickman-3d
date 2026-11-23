// film/shots/ch08.js — постановка гл. 8 «Finale» L003 (исполнитель гл. 5–8). Ключ — 'глава|начало текста'.
// Локации: L27 TSMC 2013 (tsmc), L02 кабинет Дженсена (ceo_office), L01 совет Nvidia (boardroom), L20 пресс-конференция (press) — финальный кадр:
// пустое кресло в луче и кожанка; прожектор сужается до кожанки и гаснет.
import { toS, lerpView } from '../../../L002/film/staging/common.js';
import * as TS from '../staging/tsmc.js';
import * as CEO from '../staging/ceo_office.js';
import * as BRD from '../staging/boardroom.js';
import * as PRS from '../staging/press.js';
import { chang, jensenB, exec, boardMember2, boardBg, boardChair } from '../chars_L3.js';
import { W_, EV, hash01 } from './common.js';
import { V, stage, S, txt, plaque, jacket, wafer, deskClock, calc, bigMarker, clamp, lerp, E, W, H, glowSpot, A, INK, u01, camView } from './lib58.js';
const ceoPlateY = 528, PW = 220, GRIP = 44;   // ревью 2 #238: табличка ×1.8 и ближе к Чангу; кисть берёт её за верх (GRIP) — дотягивается   // ревью 1 #238: табличка у ближнего к Чангу края стола — в пределах его руки

const C = { CH: chang(), JN: jensenB(), EX: exec(), B2: boardMember2(), BG: boardBg(3), BC: boardChair() };
const legsOff = { legs: [] };
const COLLAR = [960, 418], JW = 132;
// табличка «CEO — TSMC» на столе (по глубине — после маски стола)
const ceoPlate = (v, X) => ({ y: 790,   // ревью 2 #238: табличка стоит на столе перед Чангом (после героя по глубине)
  draw: c => { plaque(c, toS(v, [X, ceoPlateY]), PW * v.k, 'CEO — TSMC', { h: .26 }); A.track(c, 'plate', toS(v, [X, ceoPlateY]), 'lying'); } });
const clockIt = v => ({ y: 781, draw: c => deskClock(c, toS(v, [640, 540]), 18 * v.k, '10 MIN') });
const CSEAT = TS.L.seat('desk'), changAt = (o = {}) => ({ C: C.CH, ...CSEAT, at: [CSEAT.at[0], CSEAT.at[1] + 30],   // ревью 2 #238: сидит глубже к столу — кисть достаёт табличку
  stance: 'sitR', view: 'front', facing: 1, keys: [[0, 'calm']], look: [.4, .1], y: 782, pose: legsOff, sp: '', ...o });
const JA = [1460, 900];
// луч прожектора (L20): on — сила, nar 0..1 — сужение до кожанки
function beam(c, v, on, nar = 0) { if (on <= 0) return; const top = S(v, [960, 95]), hw = lerp(160, 70, nar), L = S(v, [960 - hw, 560]), R = S(v, [960 + hw, 560]);
  c.save(); c.globalCompositeOperation = 'screen'; const g = c.createLinearGradient(top[0], top[1], top[0], L[1]); g.addColorStop(0, `rgba(255,210,130,${.5 * on})`); g.addColorStop(1, `rgba(255,200,120,${.12 * on})`);
  c.fillStyle = g; c.beginPath(); c.moveTo(top[0] - 14 * v.k, top[1]); c.lineTo(top[0] + 14 * v.k, top[1]); c.lineTo(R[0], R[1]); c.lineTo(L[0], L[1]); c.closePath(); c.fill(); c.restore();
  glowSpot(c, ...S(v, [960, 470]), 170 * v.k, '255,214,150', .32 * on); }
// темнота вокруг луча (сужение прожектора): hole — радиус освещённого пятна (плейт), a — плотность тьмы
function dark(c, v, hole, a) { if (a <= 0) return; const P = S(v, [960, 470]), r = hole * v.k; const g = c.createRadialGradient(P[0], P[1], r * .6, P[0], P[1], r * 1.25);
  g.addColorStop(0, 'rgba(4,2,8,0)'); g.addColorStop(1, `rgba(4,2,8,${a})`); c.save(); c.fillStyle = g; c.fillRect(0, 0, W, H); c.restore(); }

export const SHOTS = {
  '8|In twenty thirteen, the founder of TSMC': x => { const { ctx, t } = x;   // ОБЩИЙ кабинет TSMC 2013 (панорама вправо): Моррис Чанг за столом; на «thirteen» — подпись места, на «founder» — подпись имени
    const v = V(x, { cx: 980, cy: 520, k: 1.25 }, .4);
    stage(x, TS.L, v, { cast: [changAt({ look: [.1, .1] })], items: [clockIt(v)] }); },
  "8|the company that makes Nvidia's chips": x => { const { ctx, t } = x, tc = W_(x, 'chips', EV(x, 0, 1.58));   // ВСТАВКА кремниевая пластина на столе Чанга: на «chips» на ней вспыхивают зелёные кристаллы «NVIDIA»
    const v = V(x, { cx: 960, cy: 520, k: 3.4 }, .1), lit = E.outCubic(u01(t, tc - .05, .5));
    stage(x, TS.L, v, { blur: 3, items: [{ y: 2000, draw: c => { wafer(c, toS(v, [960, 548]), 62 * v.k, lit, .45); A.track(c, 'wafer', toS(v, [960, 548]), 'lying'); } }] }); },
  '8|offered Jensen the top job there.': x => { const { ctx, t } = x, tj = W_(x, 'job', EV(x, 0, 1.08)), sl = E.inOutCubic(u01(t, tj - .45, .5));   // СРЕДНИЙ Чанг и Дженсен: на «job» Чанг пододвигает Дженсену табличку «CEO — TSMC»; на столе часы «10 MIN»
    const v = V(x, { cx: 1080, cy: 480, k: 1.3 }, .08, .1), X = lerp(1000, 1100, sl), hd = A.hand(t, [[tj - .7, null], [tj - .45, [1000 - 60, ceoPlateY - GRIP]], [tj + .05, [1100 - 60, ceoPlateY - GRIP]], [tj + .45, null]]);   // ревью 2 #238: шире и ниже, Дженсен правее — Чанга не закрывает
    stage(x, TS.L, v, { cast: [changAt({ R: hd.k > 0 ? hd : undefined, look: [.6, .3], lean: .22 * hd.k }), { C: C.JN, at: JA, view: 'threeQuarter', facing: -1, keys: [[0, 'neutral']], look: [-.6, .2], sp: '' }], items: [ceoPlate(v, X), clockIt(v)] }); },
  '8|Jensen said no. He already had a job.': x => { const { ctx, t } = x, tn = W_(x, 'no', EV(x, 0, .7)), tj = W_(x, 'job', EV(x, 1, 2.22));   // КРУПНО Дженсен: на «no» отодвигает табличку обратно; на «job» поправляет воротник кожанки
    const JA = [1260, 900], v = V(x, { cx: 1180, cy: 400, k: 1.7 }, .08, .1), f = TS.fsAt(JA[1]), back = E.inOutCubic(u01(t, tn - .1, .45)), X = lerp(1100, 1040, back);   // ревью 1 #239: голова в кадре
    const push = A.hand(t, [[tn - .4, null], [tn - .1, [1100 + 70, ceoPlateY - GRIP]], [tn + .35, [1040 + 70, ceoPlateY - GRIP]], [tn + .7, null]]);
    const col = E.inOutCubic(u01(t, tj - .25, .25)) * (t < tj + .8 ? 1 : 1 - u01(t, tj + .8, .3)), neck = [JA[0], JA[1] - 590 * f];
    stage(x, TS.L, v, { cast: [{ C: C.JN, at: JA, view: 'threeQuarter', facing: -1, keys: [[0, 'neutral'], [tj, 'smile']], look: [-.5, .1], sp: '',
      L: push.k > 0 ? push : { k: col, to: [neck[0] - 40 * f, neck[1]] }, R: { k: col, to: [neck[0] + 40 * f, neck[1]] } }], items: [ceoPlate(v, X)] }); },
  "8|He doesn't anymore.": x => { const { ctx, t } = x, ta = W_(x, 'anymore', EV(x, 0, .36)), u = clamp((t - ta) / .9);   // ОБЩИЙ кабинет Дженсена, пустое кресло с кожанкой (отъезд): на «anymore» кожанка рассыпается листками по столу и полу
    const v = V(x, { cx: 980, cy: 600, k: 1.5 }, .3), P = [985, 440];
    stage(x, CEO.L, v, { items: [{ y: 2000, draw: c => { const sl = E.inCubic(u), JP = toS(v, [P[0] + 30 * sl, P[1] + 190 * sl]); c.save(); c.beginPath(); c.rect(0, 0, W, toS(v, [0, 640])[1]); c.clip(); jacket(c, JP, 230 * v.k, { a: .25 * sl }); c.restore();   // ревью 1 #240: кожанка соскальзывает со спинки за стол (не тает)
      for (let i = 0; i < 40; i++) { if (t < ta) break; const q = clamp((t - ta - i * .008) / .85), dx = (hash01(i) - .5) * 900, Y = 700 + 260 * hash01(i + 9), x0 = P[0] + (hash01(i + 3) - .5) * 260, y0 = 640 - 6 * hash01(i + 5);   // листки слетают со стола (стопка на столе)
        const X = lerp(x0, x0 + dx, E.outCubic(q)), y = lerp(y0, Y, q) - 160 * Math.sin(Math.PI * q) + 12 * Math.sin(q * 14 + i), Q = toS(v, [X, y]);
        c.save(); c.translate(...Q); c.rotate((hash01(i + 1) - .5) * 4 * q + Math.sin(q * 10 + i) * .4 * (1 - q)); c.scale(1, lerp(1, .35, q)); c.fillStyle = '#f2ecdc'; c.strokeStyle = INK; c.lineWidth = 1.5;
        c.fillRect(-16 * v.k, -21 * v.k, 32 * v.k, 42 * v.k); c.strokeRect(-16 * v.k, -21 * v.k, 32 * v.k, 42 * v.k); c.fillStyle = '#b0a890'; for (let k = 0; k < 4; k++) c.fillRect(-11 * v.k, (-13 + k * 7) * v.k, 22 * v.k, 1.6 * v.k); c.restore(); }
      A.track(c, 'jacket', JP, u >= 1 ? 'gone' : 'lying'); } }] }); },
  '8|The chips are mapped out through twenty': x => { const { ctx, t, d } = x, t8 = W_(x, 'twenty', EV(x, 1, 1.63));   // ДОРОГА-ГРАФИК (своя отрисовка, ревью 1 #242): зелёная линия-дорога идёт вверх к флажку «2028»; на «twenty-eight» доходит до флажка и обрывается — дальше туман «?»
    const c = ctx, X0 = 180, X1 = 1500, k = E.inOutSine(clamp(t / Math.max(.4, t8))), y = q => 760 - 330 * q + 30 * Math.sin(q * 9);
    c.fillStyle = '#0c1020'; c.fillRect(0, 0, W, H); const g = c.createRadialGradient(W * .5, H * .3, 0, W * .5, H * .3, H); g.addColorStop(0, 'rgba(255,212,138,.18)'); g.addColorStop(1, 'rgba(255,212,138,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    c.save(); c.fillStyle = '#0f2a24'; c.fillRect(120, 160, 1680, 760); c.strokeStyle = 'rgba(120,200,170,.12)'; c.lineWidth = 2; for (let i = 1; i < 12; i++) { c.beginPath(); c.moveTo(120 + i * 140, 160); c.lineTo(120 + i * 140, 920); c.stroke(); } c.strokeStyle = INK; c.lineWidth = 6; c.strokeRect(120, 160, 1680, 760);
    ['2025', '2026', '2027', '2028'].forEach((s, i) => txt(c, s, X0 + 60 + i * 420, 890, 34, { col: 'rgba(220,235,225,.75)' }));
    const fg = c.createLinearGradient(X1, 0, 1800, 0); fg.addColorStop(0, 'rgba(160,170,190,0)'); fg.addColorStop(1, 'rgba(160,170,190,.35)'); c.fillStyle = fg; c.fillRect(X1, 160, 300, 760);
    if (t > t8) txt(c, '?', 1660, 420, 150, { col: `rgba(230,230,240,${.7 * clamp((t - t8) / .4)})` });
    c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = '#76b900'; c.lineWidth = 12; c.beginPath(); const n = 60; for (let i = 0; i <= n * k; i++) { const q = i / n, X = lerp(X0, X1, q); i ? c.lineTo(X, y(q)) : c.moveTo(X, y(q)); } c.stroke();
    const qe = Math.min(1, k), E0 = [lerp(X0, X1, qe), y(qe)]; c.fillStyle = '#c8ff8a'; c.beginPath(); c.arc(E0[0], E0[1], 14, 0, 7); c.fill();
    const fy = y(1); c.strokeStyle = '#e8dcc0'; c.lineWidth = 6; c.beginPath(); c.moveTo(X1, fy); c.lineTo(X1, fy - 170); c.stroke(); c.fillStyle = '#c8202a'; c.strokeStyle = INK; c.lineWidth = 3;
    c.beginPath(); c.moveTo(X1, fy - 170); c.lineTo(X1 + 150, fy - 140); c.lineTo(X1, fy - 105); c.closePath(); c.fill(); c.stroke(); txt(c, '2028', X1 + 62, fy - 138, 30, { col: '#fff' });
    if (t > t8 && t < t8 + .3) glowSpot(c, X1, fy, 160, '200,255,140', .5 * (1 - (t - t8) / .3)); c.restore(); },
  "8|It's that nobody left in charge": x => { const { ctx, t } = x, tc = W_(x, 'charge', EV(x, 0, 1.14));   // ОБЩИЙ доска «NEXT CUDA»: трое с калькуляторами; на «charge» все поворачиваются друг к другу — маркер на полочке никто не берёт
    const v = V(x, { cx: 540, cy: 450, k: 1.3 }, .1, 0), ppl = [[C.EX, [440, 900]], [C.B2, [650, 930]], [C.BC, [850, 880]]], tn = t >= tc - .05;
    stage(x, BRD.L, v, { back: c => BRD.board(c, v, (q, w, h) => { txt(q, 'NEXT CUDA', w * .63, h * .3, h * .18, { col: '#1c2a6a', font: "'Segoe Script', 'Comic Sans MS', cursive", max: w * .6 }); q.strokeStyle = '#1c2a6a'; q.lineWidth = 3; q.strokeRect(w * .36, h * .5, w * .54, h * .35); txt(q, '?', w * .63, h * .68, h * .22, { col: '#b0202a' }); }),   // ревью 3 #244: доска у левого края плейта, удар ядра на «nobody» зумит от центра — надпись в правой части доски
      cast: ppl.map(([Cc, at], i) => { const f = BRD.fsAt(at[1]), side = i === 0 ? 1 : i === 2 ? -1 : 1;
        const tv = A.turn(t, tc - .05, { view: 'threeQuarter', facing: -1 }, { view: 'threeQuarter', facing: side }, 6 / 30);
        return { C: Cc, at, ...tv, keys: [[0, 'neutral'], [tc, 'worried']], look: tn ? [side * .7, 0] : [-.6, -.3], sp: '',
          R: { k: 1, to: [at[0] + 40 * f, at[1] - 400 * f] }, heldR: A.held(q => calc(q, [0, -6], 36, '0', 0), { abs: 0, id: 'calc' + i }) }; }) }); },
  '8|is paid to make the next bet like CUDA.': x => { const { ctx, t } = x, tc = W_(x, 'CUDA', EV(x, 0, 1.96)), cap = E.inCubic(u01(t, tc - .2, .2)), sh = t > tc ? 4 * Math.exp(-(t - tc) * 14) * Math.sin((t - tc) * 90) : 0;   // СВЕРХКРУПНО маркер на полочке доски: на «CUDA» рука надевает колпачок — щелчок; рядом калькулятор с «0»
    const v = V(x, { cx: 175, cy: 520, k: 4.2 }, .08), M = [W * .46, H * .56];
    ctx.save(); ctx.translate(sh, 0); stage(x, BRD.L, v, { blur: 3, over: c => { calc(c, [W * .18, H * .74], 240, '0', .1); bigMarker(c, M, 640, cap, -.04);
      const capP = [M[0] + lerp(640 * .72, 640 * .4, cap), M[1] - 26]; A.insertArm(c, { C: C.EX, sh: [W + 40, H * .2], hand: capP, k: 4.4, cuff: '#dbe8f6', grip: 'pinch' });
      if (t > tc && t < tc + .25) glowSpot(c, M[0] + 640 * .36, M[1], 120, '255,240,200', .5 * (1 - (t - tc) / .25)); A.track(c, 'marker', M, 'lying'); } }); ctx.restore(); },
  '8|And right now, nobody knows who gets to make it.': x => { const { ctx, t } = x, tn = W_(x, 'nobody', EV(x, 0, 1.06)), nar = E.inOutCubic(u01(t, tn - .05, .7));   // ОБЩИЙ пустое кресло в прожекторе (отъезд): на «nobody» луч сужается до кожанки на пустом кресле; на столе табличка «CEO: ?»
    const v = V(x, { cx: 960, cy: 480, k: 1.5 }, .25);
    stage(x, PRS.L, v, { back: c => { beam(c, v, 1, nar); jacket(c, S(v, COLLAR), JW * v.k); }, items: [{ y: 713, draw: c => plaque(c, S(v, [960, 604]), 112 * v.k, 'CEO: ?', { h: .26 }) }],   // ревью 2 #246: табличка ниже кожанки
      over: c => dark(c, v, lerp(900, 230, nar), .82 * nar) }); },
  '8|— (без голоса, музыка)': x => { const { ctx, t, d } = x, off = E.inOutSine(u01(t, d - .9, .5));   // СВЕРХКРУПНО кожанка на кресле в луче (медленный наезд); в конце прожектор гаснет — остаётся тёмный силуэт кресла
    const v = V(x, { cx: 960, cy: 470, k: lerp(2.6, 2.9, t / d) }, .1, 0);
    stage(x, PRS.L, v, { back: c => { beam(c, v, 1 - off, 1); jacket(c, S(v, COLLAR), JW * v.k); }, items: [{ y: 713, draw: c => plaque(c, S(v, [960, 604]), 112 * v.k, 'CEO: ?', { h: .26 }) }],
      over: c => { dark(c, v, 230, .82); if (off > 0) { c.fillStyle = `rgba(4,2,8,${.75 * off})`; c.fillRect(0, 0, W, H); } } });
    A.track(ctx, 'jacket', S(v, COLLAR), 'lying'); },
};
export const OVER = {
};
const ALL = /^(?!lower:)/;
export const SKIP_PROPS = {
  '8|In twenty thirteen, the founder of TSMC': ALL, "8|the company that makes Nvidia's chips": ALL, '8|offered Jensen the top job there.': ALL, '8|Jensen said no. He already had a job.': ALL,
  "8|He doesn't anymore.": ALL, "8|It's that nobody left in charge": ALL, '8|is paid to make the next bet like CUDA.': ALL, '8|And right now, nobody knows who gets to make it.': ALL, '8|— (без голоса, музыка)': ALL, '8|The chips are mapped out through twenty': ALL,
};
// прожектор гаснет — у постановки (#247), ядро кадр не темнит
export const LAMP = { '8|— (без голоса, музыка)': true };
