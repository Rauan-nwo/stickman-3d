// film/shots/ch01.js — постановка гл. 1 «The Father» L005 (исполнитель гл. 0–4). Помощники — ch00.js. Подача главы — «тепло»: дрейф, плавные проезды,
// гэги диалога «Cash? / Exactly.»; 3D — пролёт над вышками #35 и Хант с Джойнером у хижины #37 (clips3d/ch01.js; здесь — запасной 2D-кадр #37).
import { clamp, lerp, E, W, H, toS, A, INK, RED, CREAM, MONO, SERIF, hero, scene, txt, plaque, stampMark, stampTool, bigNum, billAt, coinAt, pop, ez, hash01, drawItem, PR, LOC,
  wt, fv, fvTravel, mv, who, up, sit, rel, ex, reach, spread, walkTo, onDesk, tag, item, hiMark, tplAt, insetPlate, vignette, gusher, bunkerDesk, BUNKER_DESK } from './ch00.js';
import { armTo, WOOD, LOW, lower3, numCard, bigTV, titleLeaf } from './ch00.js';
import { calendar } from './ch00.js';
import { skipAll } from './lib.js';

const TX = LOC['L01-texas30'], JS = LOC['L02-joiner-shack'], HL = LOC['L03-hl-office'], HOF = LOC['L06-hunt-office'];
// ---------- общее гл. 1 ----------
// игральные карты веером/россыпью (экран): P — центр, s — масштаб, n — карт, spread 0..1 — разлёт
export function cards(c, P, s, n = 5, sp = 1, a0 = 0) { for (let i = 0; i < n; i++) { const a = a0 + (i - (n - 1) / 2) * .22 * sp, dx = (i - (n - 1) / 2) * 40 * sp * s;
  c.save(); c.translate(P[0] + dx, P[1] + Math.abs(i - (n - 1) / 2) * 6 * s); c.rotate(a); c.fillStyle = 'rgba(0,0,0,.3)'; c.fillRect(-36 * s + 5, -52 * s + 6, 72 * s, 104 * s);
  c.fillStyle = '#f6f0e2'; c.beginPath(); c.roundRect(-36 * s, -52 * s, 72 * s, 104 * s, 8 * s); c.fill(); c.lineWidth = 3 * s; c.strokeStyle = INK; c.stroke();
  txt(c, ['A', 'K', 'Q', 'J', '10'][i % 5], -18 * s, -30 * s, 26 * s, i % 2 ? RED : INK, { font: SERIF }); txt(c, i % 2 ? '♥' : '♠', 0, 8 * s, 46 * s, i % 2 ? RED : INK); c.restore(); } }
// фишка покера (экран)
const chip = (c, P, r, col) => { c.save(); c.translate(P[0], P[1]); c.scale(1, .55); c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.arc(4, 8, r, 0, 7); c.fill();
  c.fillStyle = col; c.beginPath(); c.arc(0, 0, r, 0, 7); c.fill(); c.lineWidth = r * .12; c.strokeStyle = INK; c.stroke(); c.setLineDash([r * .3, r * .3]); c.strokeStyle = '#f4ecd8'; c.lineWidth = r * .18; c.beginPath(); c.arc(0, 0, r * .78, 0, 7); c.stroke(); c.restore(); };
// карта аренд на столе крупно (вставка сверху): бумага с участками, вышка-значок, подпись
export function leaseMap(c, cx, cy, w, a = -.03) { const h = w * .62; c.save(); c.translate(cx, cy); c.rotate(a); c.fillStyle = 'rgba(0,0,0,.4)'; c.fillRect(-w / 2 + 14, -h / 2 + 18, w, h);
  c.fillStyle = '#e8dcbc'; c.fillRect(-w / 2, -h / 2, w, h); c.lineWidth = 6; c.strokeStyle = INK; c.strokeRect(-w / 2, -h / 2, w, h);
  c.strokeStyle = 'rgba(120,80,40,.5)'; c.lineWidth = 2.5; for (let i = 1; i < 8; i++) { c.beginPath(); c.moveTo(-w / 2 + i * w / 8, -h / 2 + 70); c.lineTo(-w / 2 + i * w / 8, h / 2); c.stroke(); }
  for (let i = 1; i < 5; i++) { c.beginPath(); c.moveTo(-w / 2, -h / 2 + 70 + i * (h - 70) / 5); c.lineTo(w / 2, -h / 2 + 70 + i * (h - 70) / 5); c.stroke(); }
  c.strokeStyle = 'rgba(160,110,60,.7)'; c.lineWidth = 14; c.beginPath(); c.moveTo(-w / 2, h * .32); c.bezierCurveTo(-w * .1, h * .2, w * .1, h * .4, w / 2, h * .1); c.stroke();   // дорога
  c.fillStyle = 'rgba(200,120,40,.25)'; c.fillRect(-w * .25, -h * .12, w / 8 * 2, (h - 70) / 5 * 2);   // участок Джойнера
  c.strokeStyle = '#a0301e'; c.lineWidth = 5; c.setLineDash([14, 8]); c.strokeRect(-w * .25, -h * .12, w / 8 * 2, (h - 70) / 5 * 2); c.setLineDash([]);
  const derrick = (x, y, s) => { c.save(); c.translate(x, y); c.scale(s, s); c.strokeStyle = '#3a2410'; c.lineWidth = 4; c.beginPath(); c.moveTo(-16, 0); c.lineTo(0, -54); c.lineTo(16, 0);
    c.moveTo(-11, -16); c.lineTo(11, -16); c.moveTo(-6, -34); c.lineTo(6, -34); c.moveTo(-11, -16); c.lineTo(6, -34); c.moveTo(11, -16); c.lineTo(-6, -34); c.stroke(); c.fillStyle = '#3a2410'; c.fillRect(-20, -2, 40, 5); c.restore(); };
  [[-.42, -.02], [-.3, .3], [.12, -.1], [.32, .22], [.38, -.16], [-.06, .34]].forEach(([px, py]) => derrick(px * w, py * h, .9));
  derrick(-w * .19, h * .06, 1.3); txt(c, 'JOINER No. 3', -w * .125, h * .2, w * .03, '#a0301e', { font: SERIF, wt: 800 });
  txt(c, 'RUSK COUNTY · OIL LEASES', 0, -h / 2 + 40, w * .045, '#5a3a1a', { font: SERIF, wt: 700 }); c.restore(); }
// лист бумаги крупно (экран): центр, ширина, строки [[текст, кегль]], наклон
export function sheet(c, P, w, h, rows, a = 0, bg = '#f2ecdc') { c.save(); c.translate(P[0], P[1]); c.rotate(a); c.fillStyle = 'rgba(0,0,0,.42)'; c.fillRect(-w / 2 + 12, -h / 2 + 16, w, h);
  c.fillStyle = bg; c.fillRect(-w / 2, -h / 2, w, h); c.lineWidth = 5; c.strokeStyle = INK; c.strokeRect(-w / 2, -h / 2, w, h);
  const out = []; rows.forEach(([s, sz, y, col, f]) => { if (s === '—') { c.fillStyle = 'rgba(40,36,50,.3)'; c.fillRect(-w * .38, y * h - h / 2, w * .76, 8); return; }
    txt(c, s, 0, y * h - h / 2, sz, col || INK, { font: f || SERIF, wt: 800, max: w * .86 }); c.font = `800 ${sz}px ${f || SERIF}`; const tw = Math.min(w * .86, c.measureText(s).width);
    out.push([P[0] - tw / 2 - 10, P[1] + y * h - h / 2 - sz * .62, tw + 20, sz * 1.24]); }); c.restore(); return out; }
// надпись мелом/маркером «пишется» рукой: буквы открываются слева направо за dur с t0; возвращает кончик (экран)
export function writeText(c, s, P, size, t, t0, dur, col = '#f4f0e6', font = "'Segoe Print', 'Comic Sans MS', cursive") { c.save(); c.font = `700 ${size}px ${font}`; const w = c.measureText(s).width, u = clamp((t - t0) / dur);
  c.beginPath(); c.rect(P[0] - 4, P[1] - size, w * u + 4, size * 1.6); c.clip(); c.fillStyle = col; c.textBaseline = 'middle'; c.shadowColor = 'rgba(0,0,0,.4)'; c.shadowBlur = 4; c.fillText(s, P[0], P[1]); c.restore();
  return [P[0] + w * u, P[1] + size * .2 * Math.sin(u * 40)]; }

// кисть пишущего: кончик идёт за открывающимися буквами writeText (подход .4 с, уход .35 с); плейт-координаты для person R
const MC = typeof document !== 'undefined' ? document.createElement('canvas').getContext('2d') : null;
export function writer(x, v, s, P, size, t0, dur, font = "'Segoe Print', 'Comic Sans MS', cursive") { const t = x.t; MC.font = `700 ${size * v.k}px ${font}`; const w = MC.measureText(s).width / v.k;
  const tip = u => [P[0] + w * u + 8, P[1] + size * .35], u = clamp((t - t0) / dur);
  const hand = t >= t0 && t <= t0 + dur ? { k: 1, to: tip(u) } : A.hand(t, [[t0 - .4, null], [t0, tip(0)], [t0 + dur, tip(1)], [t0 + dur + .35, null]]); return { hand, tip: tip(u) }; }
export const SHOTS = {
  "1|among the eight richest": numCard('TOP 8', 'eight', 'FORTUNE 1957 · RICHEST AMERICANS'),   // T-number ядра стоял готовым с первого кадра — своя карточка: впечатывается/досчитывает на слове
  "1|Fifteen children": numCard('15 CHILDREN', 'fifteen', ''),   // T-number ядра стоял готовым с первого кадра — своя карточка: впечатывается/досчитывает на слове
  "1|Three wives": numCard('3 WIVES', 'three', ''),   // T-number ядра стоял готовым с первого кадра — своя карточка: впечатывается/досчитывает на слове
  "1|governments can": numCard('GOVERNMENT ≠ TRUST', 'trusted', '', { size: 150 }),   // T-number ядра стоял готовым с первого кадра — своя карточка: впечатывается/досчитывает на слове
  // #46 (вместо T-map ядра) карта США на стене кабинета Х. Л. Ханта: на «biggest» на Восточном Техасе разливается пятно нефти, булавка EAST TEXAS OIL FIELD
  '1|That hole sat on': x => { const { t } = x, L = HL.L, v = fv(x, L, [940, 330, 1.6], { dx: 25, dk: .06 }), tb = wt(x, 'biggest');
    scene(x, L, v, { over: c => { const C0 = toS(v, [978, 378]), k = E.outCubic(clamp((t - tb + .1) / .7)); if (k > 0) { c.save(); c.globalAlpha = .88; c.fillStyle = '#1a120c';
      c.beginPath(); for (let i = 0; i <= 24; i++) { const a = i / 24 * Math.PI * 2, r = (28 + 9 * Math.sin(a * 3 + 1) + 6 * Math.sin(a * 5)) * k * v.k; c.lineTo(C0[0] + Math.cos(a) * r * 1.3, C0[1] + Math.sin(a) * r); } c.closePath(); c.fill(); c.restore(); }
      if (t > tb + .15) { const P = [C0[0] + 10, C0[1] - 6]; c.save(); c.fillStyle = RED; c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.arc(P[0], P[1] - 46, 14, 0, 7); c.fill(); c.stroke(); c.beginPath(); c.moveTo(P[0], P[1] - 32); c.lineTo(P[0], P[1]); c.stroke(); c.restore();
        tag(c, 'EAST TEXAS OIL FIELD', [P[0] + 40, P[1] - 150], t, tb + .2, { size: 50 }); } } }); },
  // #36 КРУПНО вышка: земля вздрагивает (пыль у устья), на «spitting» из скважины бьёт фонтан нефти; камера медленно поднимается вдоль вышки
  '1|and a hole in the ground': x => { const { t } = x, L = TX.L, v = fvTravel(x, L, [600, 560, 1.5], [600, 430, 1.6], { t1: x.d }), ts = wt(x, 'spitting');
    const pre = clamp((t - ts + 1.2) / 1.2), sh = t < ts ? 4 * pre * Math.sin(t * 60) : 0;
    scene(x, L, { ...v, cx: v.cx + sh / v.k }, { flat: true, items: [{ y: 701, draw: c => { const B = toS(v, [560, 700]);
      for (let i = 0; i < 5; i++) { const a = clamp((t - ts + 1.1 - i * .2) / .9); if (a <= 0 || a >= 1) continue; const g = c.createRadialGradient(B[0] + (i - 2) * 30, B[1] - 20 - 60 * a, 0, B[0] + (i - 2) * 30, B[1] - 20 - 60 * a, 90 * a * v.k);
        g.addColorStop(0, `rgba(200,150,100,${(.5 * (1 - a)).toFixed(3)})`); g.addColorStop(1, 'rgba(200,150,100,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H); }
      gusher(c, B, toS(v, [560, 120]), v.k, t - ts + .03); } }] }); },
  // #37 СРЕДНИЙ (→3D derricks/shack; 2D-запас): Х. Л. Хант и Джойнер у хижины; на «buys» Хант хлопает по нагрудному карману с картами
  '1|A gambler named': x => { const { t } = x, L = TX.L, v = fv(x, L, [920, 730, 1.45], { dx: -40, dk: .05 }), tb = wt(x, 'buys');
    // S6: рисованный Техас (слои параллакса), герои на переднем плане у хижины Джойнера — крупно, хижина и вышки за ними
    const Hn = { ...up(L, 'hl30', 'near', { facing: -1, keys: ex(x, 'calm', 'smug', 'buys'), sp: '' }), at: [1080, 975], fs: L.fsAt(975) };
    Hn.R = reach(t, tb, rel(Hn, 40, 560), { hold: .55 }); if (t > tb && t < tb + .5 && Hn.R.to) Hn.R.to = [Hn.R.to[0], Hn.R.to[1] - 8 * Math.abs(Math.sin((t - tb) * 16))];
    const Jo = { ...up(L, 'joiner', 'near', { facing: 1, keys: ex(x, 'calm', 'question', 'buys', -.2), sp: '', look: [.3, 0] }), at: [760, 965], fs: L.fsAt(965) };
    scene(x, L, v, { cast: [Jo, Hn] }); },
  // #38 ВСТАВКА карта аренд на столе: на «poker» рука Ханта бросает на карту карты веером, фишки; табличка LEGEND
  '1|The legend says': x => { const { t } = x, tp = wt(x, 'poker');
    insetPlate(x, JS, [960, 560, 1.4], { desk: WOOD.shack, dk: .06, over: c => { vignette(c, .5); leaseMap(c, W / 2, H * .58, 1300);
      const k = ez(t, tp, .28), P = [lerp(W * .66, W * .48, k), lerp(H * .72, H * .56, k)];
      if (t < tp + .05) { const hk = ez(t, tp - .6, .5), hd = [lerp(W + 160, W * .7, hk), lerp(H + 120, H * .78, hk)]; cards(c, [hd[0] - 60, hd[1] - 40], 2.2, 5, .35, -.1);
        armTo(c, hero('hl30'), hd, [hd[0] + 500, hd[1] + 500], 3, { grip: 'pinch' }); }
      else { cards(c, P, 2.2, 5, k, -.1); [[.38, .64, '#c0302a'], [.44, .7, '#1f3a8a'], [.58, .68, '#2a2a2a'], [.33, .5, '#c0302a']].forEach(([px, py, col], i) => { const kk = ez(t, tp + .05 + i * .05, .25); if (kk > 0) chip(c, [W * px, H * py - (1 - kk) * 200], 34, col); });
        const off = ez(t, tp, .35); armTo(c, hero('hl30'), [lerp(W * .66, W + 200, off), lerp(H * .75, H + 160, off)], [W + 600, H + 600], 3, { grip: 'open' }); }
      tag(c, 'LEGEND', [W * .2, H * .18], t, tp + .1, { size: 64, bg: '#f2e6c8' }); } }); },
  // #39 ОБЩИЙ Хант и Джойнер за столом: на «truth» Хант сгребает карты со стола к себе (лицо annoyed)
  '1|The truth is less fun': x => { const { t } = x, L = JS.L, v = fv(x, L, [960, 540, 1.5], { dx: 20, dk: .06 }), tt = wt(x, 'truth');
    const Hn = sit(L, 'hl30', 'chairL', { keys: ex(x, 'smug', 'annoyed', 'truth'), view: 'threeQuarter', facing: 1, sp: '' }), Jo = sit(L, 'joiner', 'chairR', { keys: [[0, 'calm']], view: 'threeQuarter', facing: -1, sp: '' });
    const sw = ez(t, tt, .45), pile = [lerp(805, 740, sw), 612]; Hn.R = A.hand(t, [[0, L.hands('chairL').R.to], [tt - .05, [815, 608]], [tt + .45, [745, 612]]]);
    scene(x, L, v, { cast: [Hn, Jo], over: (c, r) => { const S = toS(v, pile); c.save(); c.translate(S[0], S[1]); c.scale(1, .5); cards(c, [0, 0], .55 * v.k, 5, 1 - .7 * sw); c.restore(); onDesk(c, r[0]); onDesk(c, r[1]); } }); },
  // #40 ВСТАВКА на карту ложится тонкая пачка купюр (рука Ханта кладёт на «cash» и уходит)
  '1|a little cash up front': x => { const { t } = x, tc = wt(x, 'cash');
    insetPlate(x, JS, [960, 560, 1.4], { desk: WOOD.shack, dk: .07, over: c => { vignette(c, .5); leaseMap(c, W / 2, H * .58, 1300, .02); const k = ez(t, tc - .35, .35), P = [lerp(W * .22, W * .5, k), lerp(H + 200, H * .6, k)];
      c.save(); c.translate(P[0], P[1]); c.rotate(-.08); for (let i = 0; i < 3; i++) billAt(c, [i * 3, -i * 6], 380, 0, '$'); c.restore();
      const off = ez(t, tc + .15, .35), hd = [lerp(P[0] - 170, -200, off), lerp(P[1] + 20, H + 200, off)]; armTo(c, hero('hl30'), hd, [hd[0] - 500, hd[1] + 500], 3, { grip: 'pinch' }); } }); },
  // #41 ВСТАВКА расписка I.O.U. на столе: на «promise» рука Ханта маркером подсвечивает THE REST — PAID FROM THE OIL
  '1|and a promise to pay': x => { const { t } = x, tp = wt(x, 'promise');
    insetPlate(x, JS, [960, 560, 1.4], { desk: WOOD.shack, dk: .05, over: c => { vignette(c, .55); const R = sheet(c, [W / 2, H * .55], 860, 900, [['I.O.U.', 110, .16], ['—', 0, .3], ['$ ______ CASH', 48, .42, '#3a3040'], ['THE REST — PAID FROM THE OIL', 48, .6], ['—', 0, .74], ['H. L. HUNT', 44, .86, '#3a3040', "'Segoe Print', cursive"]], -.02);
      hiMark(c, x, hero('hl30'), R[2], tp, { dur: .5 }); } }); },
  // #42 СРЕДНИЙ Джойнер и Хант: «Cash?» — Джойнер подаётся вперёд, бровь (question)
  '1|JOINER: Cash?': x => { const { t } = x, L = JS.L, v = fv(x, L, 'two', { dx: 25, dk: .06 });
    const Jo = sit(L, 'joiner', 'chairR', { keys: [[0, 'question']], view: 'threeQuarter', facing: -1, pose: { legs: [], dx: -10 * ez(t, 0, .3) }, look: [-.3, .1] });
    scene(x, L, v, { cast: [sit(L, 'hl30', 'chairL', { keys: [[0, 'smug']], view: 'threeQuarter', facing: 1 }), Jo], over: (c, r) => { onDesk(c, r[0]); onDesk(c, r[1]); } }); },
  // #43 КРУПНО Хант, Джойнер в кадре: «Some. The rest from the oil.» — на «oil» большим пальцем на окно с вышкой (smug)
  '1|HUNT: Some.': x => { const { t } = x, L = JS.L, v = fv(x, L, [700, 470, 1.6], { dx: 20, dk: .02, kb: 1.6, zk: .3 }), to = wt(x, 'oil');   // #43 крупно Хант; на «oil» оборачивается к окну с вышкой и показывает большим пальцем
    const Hn = sit(L, 'hl30', 'chairL', { keys: ex(x, 'calm', 'smug', 'oil'), view: 'threeQuarter', facing: 1, look: [.3, 0] }); Hn.R = reach(t, to, rel(Hn, 150, 400), { hold: .6 });
    if (t > to - .15) { Hn.look = [-.6, -.3]; Hn.facing = 1; }
    scene(x, L, v, { cast: [Hn, sit(L, 'joiner', 'chairR', { keys: [[0, 'stone']], view: 'threeQuarter', facing: -1 })] }); },
  // #44 КРУПНО Джойнер, Хант в кадре: «What oil?» — щурится (annoyed), откидывается
  '1|JOINER: What oil?': x => { const { t } = x, L = JS.L, v = fv(x, L, [1240, 470, 1.6], { dx: -20, dk: .02, kb: 1.6, zk: .3 });   // #44 крупно Джойнер: щурится, откидывается
    const Jo = sit(L, 'joiner', 'chairR', { keys: [[0, 'annoyed']], view: 'threeQuarter', facing: -1, pose: { legs: [], dx: 12 * ez(t, .1, .4) }, look: [-.4, 0] });
    scene(x, L, v, { cast: [sit(L, 'hl30', 'chairL', { keys: [[0, 'smug']], view: 'threeQuarter', facing: 1 }), Jo] }); },
  // #45 СРЕДНИЙ Хант стучит пальцем по карте аренд: «Exactly.» (smug), Джойнер surprised
  '1|HUNT: Exactly.': x => { const { t } = x, te = wt(x, 'exactly', .02);   // #45 вставка сверху: палец Ханта дважды стучит по участку JOINER No. 3 на карте аренд
    insetPlate(x, JS, [960, 560, 1.4], { desk: WOOD.shack, dk: .08, over: c => { leaseMap(c, W / 2, H * .58, 1300); const tp = [W / 2 - 1300 * .19, H * .58 + 1300 * .62 * .06 - 30], tap = t > te && t < te + .6 ? 26 * Math.abs(Math.sin((t - te) * 10.5)) : 0;
      const hk = ez(t, te - .3, .3), hd = [lerp(-120, tp[0] - 40, hk), lerp(H + 160, tp[1] + 60 - tap, hk)]; armTo(c, hero('hl30'), hd, [hd[0] - 500, hd[1] + 500], 3, { grip: 'point', a: -.9 }); } }); },
  // #47 СРЕДНИЙ Х. Л. Хант за столом с журналом Fortune 1957: на «ranked» сам подчёркивает маркером AMERICA'S RICHEST (ярлык рядом)
  '1|By 1957, Fortune': x => { const { t } = x, L = HL.L, v = fv(x, L, [940, 520, 1.6], { dx: -15, dk: .06 }), tr = wt(x, 'ranked');
    const Hn = sit(L, 'hl60', 'desk', { keys: ex(x, 'calm', 'smug', 'ranked'), sp: '', L: { k: 1, to: [880, 600] }, R: { k: 1, to: [1000, 600] }, look: [0, .5] });
    scene(x, L, v, { cast: [Hn], over: (c, r) => { const h = r[0]; if (!h) return; const M = [(h.hl[0] + h.hr[0]) / 2, (h.hl[1] + h.hr[1]) / 2 - 40 * v.k], s = v.k * .9;
      const R = mag(c, M, 105 * s, 'FORTUNE', '1957', "AMERICA'S RICHEST"); onDesk(c, h); hiMark(c, x, hero('hl60'), R, tr, { dur: .35, k: 1.8 });
      tag(c, "AMERICA'S RICHEST", [W * .76, H * .22], t, tr + .2, { size: 56 }); } }); },
  // #49 ОБЩИЙ кабинет 60-х: Хант за простым столом складывает мелочь в столбик (бережлив); DALLAS · 1960s — подпись ядра
  '1|And he lived like': x => { const { t } = x, L = HL.L, v = fvTravel(x, L, [940, 560, 1.12], [940, 540, 1.3]), t19 = wt(x, '1930');
    const Hn = sit(L, 'hl60', 'desk', { keys: ex(x, 'calm', 'smug', '1930'), look: [.1, .6] }), CP = [1010, 626], n = 0;
    Hn.R = { k: 1, to: [990, 600 - 10 * Math.abs(Math.sin(t * 7))] };
    scene(x, L, v, { cast: [Hn], over: (c, r) => { const S = toS(v, CP); for (let i = 0; i < n; i++) coinAt(c, [S[0], S[1] - i * 5 * v.k], 13 * v.k, Math.PI / 2 - .1, ''); onDesk(c, r[0]);
      if (t > t19) { const k = pop(t, t19); c.save(); c.globalAlpha = k * .9; for (let i = 0; i < 3; i++) coinAt(c, [S[0] - (30 + i * 22) * v.k, S[1] + 4 * v.k], 12 * v.k, Math.PI / 2, ''); c.restore(); } } }); },
  // #50 СРЕДНИЙ Хант с бумажным пакетом: идёт к столу, на «bag» поднимает пакет LUNCH (ESQUIRE · 1967 — подпись ядра)
  '1|He reportedly carried': x => { const { t } = x, L = HL.L, v = fv(x, L, [760, 620, 1.2], { dx: 20, dk: .05 }), tb = wt(x, 'bag');
    const Hn = up(L, 'hl60', 'frontL', { facing: 1, keys: ex(x, 'calm', 'smile', 'bag'), sp: '', heldR: PR.paperBag }); walkTo(Hn, L, t, [[480, 990], [700, 980]], 0, tb - .3, { view: 'threeQuarter' });
    Hn.R = A.hand(t, [[0, rel(Hn, 70, 420)], [tb - .2, rel(Hn, 70, 420)], [tb + .05, rel(Hn, 200, 600)]], { over: .05 });
    scene(x, L, v, { cast: [Hn], over: (c, r) => { const h = r[0]; if (!h) return; const s = h.s; c.save(); c.translate(h.hr[0], h.hr[1] + 64 * s); c.rotate(-.04); txt(c, 'LUNCH', 0, 0, 22 * s, '#5a3a14', { font: SERIF, wt: 800 }); c.restore(); } }); },
  // #53 КРУПНО Хант за столом: на «complicated» разводит руками, плечи вверх (worried)
  "1|Let's just say": x => { const { t } = x, L = HL.L, v = fv(x, L, [940, 500, 1.6], { dx: 15, dk: .06 }), tc = wt(x, 'complicated');
    const Hn = sit(L, 'hl60', 'desk', { keys: ex(x, 'calm', 'worried', 'complicated'), look: [0, .1] }); if (t > tc - .35) { spread(Hn, t, tc, 300, 150, .8); Hn.pose = { legs: [], dy: -10 * ez(t, tc - .1, .2) }; }
    scene(x, L, v, { cast: [Hn], over: (c, r) => onDesk(c, r[0], { L: t < tc - .3 || t > tc + 1.1, R: t < tc - .3 || t > tc + 1.1 }) }); },
  // #54 ВСТАВКА папка на столе: на «inheritance» рука кладёт папку LAST WILL; на «oil» рука маркером зачёркивает OIL
  '1|But his real inheritance': x => { const { t } = x, ti = wt(x, 'inheritance'), to = wt(x, 'oil');
    insetPlate(x, HL, [940, 600, 1.35], { desk: WOOD.hl, dk: .06, over: c => { vignette(c, .5); const k = ez(t, ti - .35, .35), P = [lerp(W * .3, W * .5, k), lerp(H + 380, H * .55, k)];
      c.save(); c.translate(P[0], P[1]); c.rotate(-.04); c.fillStyle = 'rgba(0,0,0,.4)'; c.fillRect(-440 + 16, -300 + 20, 880, 600); c.fillStyle = '#c99a4e'; c.fillRect(-440, -300, 880, 600); c.lineWidth = 7; c.strokeStyle = INK; c.strokeRect(-440, -300, 880, 600);
      c.fillStyle = '#f4efe2'; c.fillRect(-380, -250, 760, 520); c.lineWidth = 4; c.strokeRect(-380, -250, 760, 520);
      txt(c, 'LAST WILL', 0, -190, 84, INK, { font: SERIF }); txt(c, 'H. L. HUNT', 0, -120, 40, '#3a3040', { font: SERIF });
      txt(c, 'TO MY SONS:', -170, -30, 40, INK, { font: SERIF, align: 'left' }); txt(c, 'OIL FIELDS', -170, 50, 64, '#3a2a1a', { font: SERIF, align: 'left' }); txt(c, '. . .', -170, 140, 50, '#3a3040', { font: SERIF, align: 'left' }); c.restore();
      const off = ez(t, ti + .1, .35), hd = [lerp(P[0] - 470, -260, off), lerp(P[1] + 120, H + 260, off)]; armTo(c, hero('hl60'), hd, [hd[0] - 500, hd[1] + 500], 3, { grip: 'pinch' });
      const R = [P[0] - 175, P[1] + 22, 380, 56]; hiMark(c, x, hero('hl60'), R, to, { dur: .25, col: 'rgba(214,42,34,.95)', line: true }); } }); },
  // #55 ВСТАВКА карта США на стене кабинета: рука Ханта (его рукав) пишет мелом BANKS CAN FAIL на «banks»
  '1|It was an idea': x => { const { t } = x, L = HL.L, v = fv(x, L, [935, 320, 1.6], { dx: -20, dk: .05 }), tb = wt(x, 'banks');
    const tw0 = Math.min(tb - .05, wt(x, 'idea', .3) + .1), wr = writer(x, v, 'BANKS CAN FAIL', [640, 330], 72, tw0, 1);
    scene(x, L, v, { over: c => { writeText(c, 'BANKS CAN FAIL', toS(v, [640, 330]), 72 * v.k, t, tw0, 1); if (wr.hand.k <= .01) return;
      const tip = toS(v, wr.hand.to), off = [W + 300, H + 200], hd = [lerp(off[0], tip[0], wr.hand.k), lerp(off[1], tip[1], wr.hand.k)], k = 2.6;
      armTo(c, hero('hl60'), [hd[0] + 20 * k, hd[1] + 30 * k], [hd[0] + 160 * k, hd[1] + 200 * k], k, { held: A.held(A.PROP.marker('#f4f0e6', 40), { abs: -2.3 }), grip: 'pinch', side: 1, lit: 'auto' }); } }); },
  // #57 СРЕДНИЙ Хант с купюрой: доллар крупно в его руке; на «promise» маркер подсвечивает JUST A PROMISE
  '1|and paper money is just': x => { const { t } = x, tp = wt(x, 'promise');
    insetPlate(x, HL, [1000, 560, 1.35], { dk: .05, over: c => { vignette(c, .5); const P = [W * .5, H * .5], R = dollarBill(c, P, 1300);
      armTo(c, hero('hl60'), [P[0] - 600, P[1] + 160], [P[0] - 1100, H + 400], 3, { grip: 'pinch' });
      hiMark(c, x, hero('hl60'), R, tp, { dur: .35 }); tag(c, 'JUST A PROMISE', [W * .5, H * .1], t, tp + .3, { size: 62, col: '#b02a2a' }); } }); },
  // #58 ОБЩИЙ братья в офисе (2,5D проезд): Банкер за столом, Херберт входит слева с калькулятором (THE HUNT BROTHERS · DALLAS — подпись ядра)
  '1|Two of his sons': x => { const { t } = x, L = HOF.L, c3 = mv(x, L, 'travelR', { u0: .1, u1: .7, su: .2 }), ts = wt(x, 'sons');
    const Hb = up(L, 'herbert', 'frontL', { facing: 1, keys: [[0, 'calm']], heldL: PR.calculator }); walkTo(Hb, L, t, [[360, 960], [620, 940]], 0, 1.2, { view: 'threeQuarter' }); Hb.L = { k: 1, to: rel(Hb, 95, 505) };
    scene(x, L, c3, { cast: [bunkerDesk({ keys: ex(x, 'stone', 'smug', 'seriously'), look: [-.3, .1] }), Hb], over: (c, r) => onDesk(c, r[0]) }); },
  // #59 СРЕДНИЙ Банкер за столом: «big, stubborn» — на «stubborn» скрещивает руки и мотает головой
  '1|Bunker big, stubborn': x => { const { t } = x, L = HOF.L, c3 = mv(x, L, 'pushIn', { u0: .3, u1: .75, su: 0, z: 1.25, zy: -30 }), ts = wt(x, 'stubborn');
    const B = bunkerDesk({ keys: ex(x, 'calm', 'annoyed', 'stubborn') }), k = ez(t, ts - .25, .3); if (k > 0) { B.L = { k: 1, to: [lerp(872, 960, k), lerp(644, 560, k)] }; B.R = { k: 1, to: [lerp(982, 890, k), lerp(644, 566, k)] }; B.look = [.35 * Math.sin((t - ts) * 9) * (t > ts && t < ts + .7 ? 1 : 0), 0]; }
    scene(x, L, c3, { cast: [B], over: (c, r) => onDesk(c, r[0]) }); },
  // #60 ВСТАВКА картина со скакуном: на «racehorses» блик по раме, ярлык ♥ RACEHORSES
  '1|crazy about racehorses': x => { const { t } = x, L = HOF.L, v = fv(x, L, [1240, 500, 1.4], { dx: 20, dk: .06 }), tr = wt(x, 'racehorses');
    const B = bunkerDesk({ keys: ex(x, 'calm', 'smile', 'racehorses'), look: [.8, -.2] });
    scene(x, L, v, { cast: [B], over: (c, r) => { onDesk(c, r[0]); const S = toS(v, [1792, 470]); glintAt(c, [S[0] + 12, S[1] - 40], 60, Math.sin(Math.PI * clamp((t - tr) / .45)));
      if (t > tr) { const k = E.outBack(clamp((t - tr - .05) / .3)), T0 = toS(v, [1795, 500]), T1 = [T0[0] - 260, T0[1] + 120 * k]; c.save(); c.strokeStyle = '#3a2a1a'; c.lineWidth = 3; c.beginPath(); c.moveTo(...T0); c.lineTo(...T1); c.stroke(); c.restore();
        c.save(); c.translate(T1[0], T1[1] + 40); c.rotate(.08 * (1 - k) + .05); plaque(c, 0, 0, 330, 80, '♥ RACEHORSES', { size: 40, col: '#b02a2a', bg: '#f2e6c8' }); c.restore(); } } }); },
  // #61 СРЕДНИЙ Херберт с калькулятором (2,5D облёт к нему): поправляет очки, жмёт клавиши (WILLIAM HERBERT HUNT — подпись ядра)
  '1|Herbert quiet, careful': x => { const { t } = x, L = HOF.L, c3 = mv(x, L, 'orbitL', { u0: .2, u1: .6, z: 1.3, zx: 200, zy: -40 }), tq = wt(x, 'quiet');
    const Hb = { ...up(L, 'herbert', 'frontR', { facing: -1, keys: ex(x, 'calm', 'smug', 'careful'), heldL: PR.calculator, look: [-.2, .4] }), at: [1380, 930], fs: L.fsAt(930) }; Hb.L = { k: 1, to: rel(Hb, 95, 505) };
    Hb.R = t < tq + .1 ? reach(t, tq - .2, rel(Hb, 125, 690), { hold: .2 }) : { k: 1, to: [rel(Hb, 135, 512)[0] + 7 * Math.sin(t * 19), rel(Hb, 135, 512)[1] + 4 * Math.abs(Math.sin(t * 13))] };
    scene(x, L, c3, { cast: [bunkerDesk({ keys: [[0, 'calm']] }), Hb], over: (c, r) => onDesk(c, r[0]) }); },
  // #62 ВСТАВКА калькулятор Херберта крупно: палец жмёт клавиши, на «numbers» бегут цифры $$$,$$$
  '1|the one with the numbers': x => { const { t } = x, tn = wt(x, 'numbers');
    insetPlate(x, HOF, [900, 560, 1.4], { desk: WOOD.hunt, dk: .06, over: c => { vignette(c, .5); const P = [W * .5, H * .56]; bigCalc(c, P, 1.7, t < tn ? String(Math.floor(t * 37) % 1000) : t < tn + .35 ? String(Math.floor(hash01(Math.floor(t * 30)) * 999999)).padStart(6, '8') : '$$$,$$$');
      const key = [P[0] + (-60 + 60 * (Math.floor(t * 7) % 3)) * 1.7, P[1] + (40 + 50 * (Math.floor(t * 5) % 3)) * 1.7], pr = Math.abs(Math.sin(t * 22)) * 18;
      armTo(c, hero('herbert'), [key[0] + 40, key[1] + 30 - pr], [W + 150, H + 300], 3, { grip: 'point', side: 1, lit: 'auto', a: -2.3 }); } }); },
  // #63 ОБЩИЙ братья в офисе: календарь на стене — листки 1970 → 1971 → 1973 (шаблон ядра), кран вверх
  '1|And in the early seventies': x => { const { t } = x, L = HOF.L, c3 = mv(x, L, 'craneUp', { u0: .1, u1: .7, su: 0 });
    const Hb = up(L, 'herbert', 'frontL', { dx: 60, facing: 1, keys: [[0, 'calm']], heldL: PR.calculator, look: [.6, -.3] }); Hb.L = { k: 1, to: rel(Hb, 95, 505) };
    scene(x, L, c3, { cast: [bunkerDesk({ keys: [[0, 'calm']], look: [.5, -.2] }), Hb], back: (c, V) => { const v = V([420, 480], 9.6); calendar(c, x, toS(v, [420, 428]), 140 * v.k, ['1970', '1971', '1973'], wt(x, 'seventies')); }, over: (c, r) => onDesk(c, r[0]) }); },
  // #64 СРЕДНИЙ братья перед столом (BUT-акцент): на «two» Банкер поднимает два пальца, ярлык 2 REASONS; Херберт оборачивается к нему
  '1|the world gave them two reasons': x => { const { t } = x, L = HOF.L, c3 = mv(x, L, 'pushIn', { u0: .05, u1: .45, kind: 'push', su: .4, z: 1.15, zy: 60 }), t2 = wt(x, 'two');
    const B = up(L, 'bunker', 'frontR', { dx: -180, facing: -1, keys: ex(x, 'stone', 'worried', 'two') }); B.R = reach(t, t2, rel(B, -175, 790), { from: null }); B.look = [-.3, -.1];
    const Hb = up(L, 'herbert', 'frontL', { dx: 180, facing: 1, keys: [[0, 'worried']], heldL: PR.calculator, look: [.4, 0] }); Hb.L = { k: 1, to: rel(Hb, 95, 505) };
    scene(x, L, c3, { cast: [Hb, B], over: (c, r) => { const b = r[1]; if (b && t > t2 - .05) { c.save(); c.fillStyle = '#f2ede0'; c.strokeStyle = INK; c.lineWidth = 3; for (const dx of [-7, 7]) { c.beginPath(); c.roundRect(b.hr[0] + dx * b.s * 1.6 - 5 * b.s, b.hr[1] - 52 * b.s, 10 * b.s, 44 * b.s, 5 * b.s); c.fill(); c.stroke(); } c.restore(); }
      tag(c, '2 REASONS', [W * .24, H * .14], t, t2 + .05, { size: 72, col: '#b02a2a' }); } }); },
};
// купюра 1 доллар крупно (экран): центр P, ширина w; текст сверху и снизу, медальон в центре не перекрывает строки; -> прямоугольник строки обещания
export function dollarBill(c, P, w, a = -.04) { const h = w * .43; c.save(); c.translate(P[0], P[1]); c.rotate(a); c.fillStyle = 'rgba(0,0,0,.4)'; c.fillRect(-w / 2 + 16, -h / 2 + 20, w, h);
  c.fillStyle = '#cfe0c0'; c.fillRect(-w / 2, -h / 2, w, h); c.lineWidth = 6; c.strokeStyle = '#1f4a1c'; c.strokeRect(-w / 2, -h / 2, w, h); c.lineWidth = 3; c.strokeRect(-w / 2 + 22, -h / 2 + 22, w - 44, h - 44);
  for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { c.beginPath(); c.arc(sx * (w / 2 - 70), sy * (h / 2 - 66), 38, 0, 7); c.fillStyle = '#e2ecd6'; c.fill(); c.stroke(); txt(c, '1', sx * (w / 2 - 70), sy * (h / 2 - 66) + 3, 50, '#1f4a1c', { font: SERIF }); }
  txt(c, 'FEDERAL RESERVE NOTE', 0, -h * .34, w * .04, '#1f4a1c', { font: SERIF }); txt(c, 'ONE DOLLAR', 0, h * .36, w * .045, '#1f4a1c', { font: SERIF });
  c.beginPath(); c.ellipse(0, -h * .04, h * .2, h * .2, 0, 0, 7); c.fillStyle = '#e8f0dc'; c.fill(); c.stroke(); txt(c, 'ONE', 0, -h * .04, h * .13, '#1f4a1c', { font: SERIF });
  txt(c, 'WILL PAY TO THE BEARER ON DEMAND', 0, h * .2, w * .026, '#1f4a1c', { font: SERIF, wt: 700 }); c.restore();
  const lw = w * .5; return [P[0] - lw / 2, P[1] + h * .2 - w * .022 + Math.sin(a) * 0, lw, w * .044]; }
// блик-звёздочка (экран)
export function glintAt(c, P, r, a = 1) { if (a <= 0) return; c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = `rgba(255,255,255,${clamp(a).toFixed(3)})`; c.beginPath();
  for (let i = 0; i < 8; i++) { const q = i % 2 ? r * .2 : r, an = i * Math.PI / 4; c.lineTo(P[0] + Math.cos(an) * q, P[1] + Math.sin(an) * q); } c.closePath(); c.fill(); c.restore(); }
// журнал (экран): центр, ширина, шапка, год, строка — возвращает прямоугольник строки для маркера
export function mag(c, P, w, title, year, line) { const h = w * 1.3; c.save(); c.translate(P[0], P[1]); c.rotate(-.04); c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(-w / 2 + 6, -h / 2 + 8, w, h);
  c.fillStyle = '#efe6cf'; c.fillRect(-w / 2, -h / 2, w, h); c.fillStyle = '#b8282a'; c.fillRect(-w / 2, -h / 2, w, h * .2); c.lineWidth = Math.max(2, w * .012); c.strokeStyle = INK; c.strokeRect(-w / 2, -h / 2, w, h);
  txt(c, title, 0, -h / 2 + h * .1, w * .17, '#f6f0e0', { font: SERIF }); txt(c, year, 0, -h * .08, w * .16, INK, { font: SERIF }); txt(c, line, 0, h * .14, w * .085, INK, { font: SERIF, max: w * .9 });
  c.restore(); return [P[0] - w * .46, P[1] + h * .14 - w * .06, w * .92, w * .12]; }
// калькулятор крупно (экран): центр, масштаб, текст табло
export function bigCalc(c, P, s, disp) { c.save(); c.translate(P[0], P[1]); c.scale(s, s); c.fillStyle = 'rgba(0,0,0,.4)'; c.beginPath(); c.roundRect(-150, -210, 320, 440, 26); c.fill();
  c.fillStyle = '#2c2a30'; c.beginPath(); c.roundRect(-160, -220, 320, 440, 26); c.fill(); c.lineWidth = 6; c.strokeStyle = INK; c.stroke();
  c.fillStyle = '#1a0a0a'; c.beginPath(); c.roundRect(-130, -190, 260, 80, 8); c.fill(); c.stroke(); c.shadowColor = '#ff3a2a'; c.shadowBlur = 12; txt(c, disp, 115, -150, 54, '#ff4a32', { font: MONO, align: 'right', wt: 800, max: 240 }); c.shadowBlur = 0;
  for (let r = 0; r < 4; r++) for (let q = 0; q < 3; q++) { c.fillStyle = r === 3 && q === 2 ? '#c87a2a' : '#d8d8dc'; c.beginPath(); c.roundRect(-110 + q * 80, -80 + r * 70, 60, 50, 8); c.fill(); c.lineWidth = 3; c.stroke(); txt(c, [['7', '8', '9'], ['4', '5', '6'], ['1', '2', '3'], ['0', '.', '=']][r][q], -80 + q * 80, -55 + r * 70, 28, INK); }
  c.restore(); }

export const OVER = {
  '1|A gambler named': lower3('H. L. HUNT', 'GAMBLER, 1930', 'hunt', 980),          // #37 под Хантом (справа)
  '1|Bunker big, stubborn': lower3('NELSON BUNKER HUNT', 'BIG, STUBBORN', 'bunker', 110),
  '1|Herbert quiet, careful': lower3('WILLIAM HERBERT HUNT', 'QUIET, CAREFUL', 'herbert', 940),
  '1|East Texas.': titleLeaf('EAST TEXAS · 1930', 'east'),   // #34 листок под титром главы
};
export const SKIP_PROPS = { ...skipAll(Object.keys(SHOTS)), '1|A gambler named': LOW, '1|Bunker big, stubborn': LOW, '1|Herbert quiet, careful': LOW };
export const FLASH = {};
