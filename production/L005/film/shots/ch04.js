// film/shots/ch04.js — постановка гл. 4 «The Pile» L005 (исполнитель гл. 0–4). Помощники — ch00.js. Подача — «как у него» (4a ×1.1, 4b ×1.1 — в аниматике ниже цели):
// энергия — камерой (2,5D-наезды офиса, Bache, городка с дожимом на словах; проезды зала; 3D-хранилище #127, #154, #157 — clips3d/ch04.js) и действием в каждом плане.
import { clamp, lerp, E, W, H, toS, A, INK, RED, CREAM, MONO, SERIF, hero, scene, txt, plaque, bigNum, pop, ez, hash01, PR, LOC, drawItem,
  wt, fv, fvTravel, mv, up, sit, rel, ex, reach, spread, walkTo, onDesk, tag, item, hiMark, tplAt, insetPlate, vignette, bunkerDesk, stamp, crt, board } from './ch00.js';
import { armTo, WOOD, LOW, lower3, numCard, bigTV, titleLeaf } from './ch00.js';
import { calendar } from './ch00.js';
import { sheet } from './ch01.js';
import { drawBar } from './ch02.js';
import { glint } from './ch03.js';
import { skipAll, fgPlate, handsetHeld } from './lib.js';
import { SPK } from './ch00.js';

const HOF = LOC['L06-hunt-office'], CF = LOC['L15-comex-floor'], MX = LOC['L10-mexico'], VT = LOC['L07-vault'], HL = LOC['L03-hl-office'], HT = LOC['L09-hotel79'],
  BA = LOC['L18-bache'], TW = LOC['L11-town80'];
// стопка слитков (экран): основание P, s — масштаб, n — рядов
const barStack = (c, P, s, n = 3) => { for (let r = 0; r < n; r++) for (let q = 0; q < n - r; q++) drawBar(c, [P[0] + (q - (n - r - 1) / 2) * 200 * s, P[1] - r * 66 * s], s); };
// серебряный куб (экран): G — середина нижнего ребра на земле, side — высота грани (пикс.)
const silverCube = (c, G, a) => { const d = a * .35; c.save(); c.translate(G[0], G[1]); c.lineJoin = 'round'; c.lineWidth = Math.max(4, a * .01); c.strokeStyle = INK;
  c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.ellipse(d * .3, 4, a * .75, a * .06, 0, 0, 7); c.fill();
  c.fillStyle = '#c6ccd6'; c.fillRect(-a / 2, -a, a, a); c.strokeRect(-a / 2, -a, a, a);
  c.fillStyle = '#e8ecf2'; c.beginPath(); c.moveTo(-a / 2, -a); c.lineTo(-a / 2 + d, -a - d * .6); c.lineTo(a / 2 + d, -a - d * .6); c.lineTo(a / 2, -a); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = '#9aa2ae'; c.beginPath(); c.moveTo(a / 2, -a); c.lineTo(a / 2 + d, -a - d * .6); c.lineTo(a / 2 + d, -d * .6); c.lineTo(a / 2, 0); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.moveTo(-a * .4, -a * .9); c.lineTo(-a * .1, -a * .9); c.lineTo(-a * .35, -a * .2); c.lineTo(-a * .45, -a * .2); c.closePath(); c.fill();
  txt(c, 'Ag', 0, -a / 2, a * .22, '#7a8290', { font: MONO }); c.restore(); };
// табло-счётчик унций над воротами (экран): центр P, ширина w, число, подпись; u — время от слова (вспыхивает на слове)
export function counterBoard(c, P, w, num, label, u = 9) { const h = w * .36; c.save(); c.translate(P[0], P[1]); c.strokeStyle = '#2a2a30'; c.lineWidth = Math.max(2, w * .008);
  c.beginPath(); c.moveTo(-w * .3, -h / 2); c.lineTo(-w * .3, -h / 2 - 400); c.moveTo(w * .3, -h / 2); c.lineTo(w * .3, -h / 2 - 400); c.stroke();
  c.fillStyle = 'rgba(0,0,0,.45)'; c.fillRect(-w / 2 + 10, -h / 2 + 14, w, h); c.fillStyle = '#14100c'; c.beginPath(); c.roundRect(-w / 2, -h / 2, w, h, h * .08); c.fill(); c.lineWidth = Math.max(3, w * .012); c.strokeStyle = INK; c.stroke();
  const fl = u > 0 ? .75 + .25 * E.outCubic(clamp(u / .3)) : .75; c.globalAlpha = fl; c.shadowColor = '#ffb84a'; c.shadowBlur = h * .2;
  txt(c, num, 0, -h * .08, h * .44, '#ffc860', { font: MONO, wt: 800, max: w * .9 }); c.shadowBlur = 0; txt(c, label, 0, h * .3, h * .16, '#d8a050', { font: MONO, wt: 700 }); c.restore(); }
// стальной кронштейн от стойки стеллажа к гвоздю календаря (экран)
const bracket = (c, A0, B0, k) => { c.save(); c.lineCap = 'round'; c.strokeStyle = INK; c.lineWidth = 12 * k; c.beginPath(); c.moveTo(...A0); c.lineTo(...B0); c.stroke(); c.strokeStyle = '#7a8494'; c.lineWidth = 7 * k; c.stroke(); c.fillStyle = '#3a3e48'; c.beginPath(); c.arc(A0[0], A0[1], 9 * k, 0, 7); c.fill(); c.restore(); };
// чек Bache крупно (экран): кому — видно, сумма закрыта (цифра звучит и впечатывается в #151)
const loanCheck = (c, P, w, a = 0) => { const h = w * .42; c.save(); c.translate(P[0], P[1]); c.rotate(a); c.fillStyle = 'rgba(0,0,0,.4)'; c.fillRect(-w / 2 + 14, -h / 2 + 18, w, h);
  c.fillStyle = '#e4ead8'; c.fillRect(-w / 2, -h / 2, w, h); c.lineWidth = 5; c.strokeStyle = '#2f5a2a'; c.strokeRect(-w / 2, -h / 2, w, h); c.lineWidth = 2; c.strokeRect(-w / 2 + 16, -h / 2 + 16, w - 32, h - 32);
  txt(c, 'BACHE & CO.', -w * .3, -h * .3, 40, '#2f5a2a', { font: "'Courier New', monospace", wt: 800 }); txt(c, 'PAY TO THE ORDER OF:', -w * .2, -h * .02, 34, '#2f5a2a', { font: "'Courier New', monospace", wt: 700 });
  txt(c, 'HUNT', w * .2, -h * .02, 64, INK, { font: "'Segoe Print', cursive" }); c.fillStyle = '#2f5a2a'; c.fillRect(-w * .42, h * .22, w * .84, 3); txt(c, 'LOAN', -w * .32, h * .32, 34, '#2f5a2a', { font: "'Courier New', monospace", wt: 800 });
  c.fillStyle = '#cfd6c2'; c.fillRect(w * .1, h * .26, w * .34, h * .14); c.strokeRect(w * .1, h * .26, w * .34, h * .14); txt(c, '$', w * .13, h * .33, 40, '#2f5a2a'); c.restore(); };
// отель: сидящий на диване утоплен в подушку (низ туловища за передней кромкой подушки — маской по контуру плейта), ноги не болтаются
const SOFA = { L: [[285, 656], [538, 652], [540, 748], [286, 752]], R: [[1384, 652], [1638, 656], [1636, 752], [1382, 748]] };
const sofaSit = (L, name, side, x, o = {}) => ({ C: hero(name), at: [x, 690], fs: .46, pin: 'seat', view: 'threeQuarter', facing: side === 'L' ? 1 : -1, pose: { legs: [] }, keys: [[0, 'calm']], sp: SPK[name] || '', L: { k: 1, to: [x - 46, 664] }, R: { k: 1, to: [x + 46, 664] }, ...o });
const cushions = (L, v) => ({ y: 2000, draw: c => { fgPlate(c, L, v, SOFA.L); fgPlate(c, L, v, SOFA.R); } });
// телефонная трубка 70-х со шнуром: в кисти (act.held) и витой шнур от кисти к аппарату (экран)
const handsetTan = () => handsetHeld({ col: '#d8c69a' });
function cord(c, A0, B0, s = 1) { c.save(); c.strokeStyle = '#3a3026'; c.lineWidth = 3 * s; c.beginPath(); const n = 26; for (let i = 0; i <= n; i++) { const u = i / n, X = lerp(A0[0], B0[0], u), Y = lerp(A0[1], B0[1], u) + Math.sin(Math.PI * u) * 60 * s, wv = 6 * s * Math.sin(u * 60);
  i ? c.lineTo(X + wv, Y) : c.moveTo(X, Y); } c.stroke(); c.restore(); }
// папка на столе (экран): центр P, масштаб s, shut 0..1 — крышка захлопывается (6–10 кадров)
const folderLid = (c, P, s, shut) => { c.save(); c.translate(P[0], P[1]); c.scale(s, s); c.lineJoin = 'round'; c.lineWidth = 3.5; c.strokeStyle = INK;
  c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.ellipse(4, 14, 120, 16, 0, 0, 7); c.fill();
  c.fillStyle = '#2f4a32'; c.beginPath(); c.moveTo(-110, 0); c.lineTo(110, 0); c.lineTo(100, -30); c.lineTo(-100, -30); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = '#efe7d4'; c.beginPath(); c.moveTo(-96, -4); c.lineTo(96, -4); c.lineTo(88, -26); c.lineTo(-88, -26); c.closePath(); c.fill();
  const a = lerp(-1.9, 0, E.inCubic(clamp(shut))); c.save(); c.translate(0, -30); c.scale(1, Math.cos(a)); c.fillStyle = '#3a5a3c'; c.beginPath(); c.moveTo(-100, 0); c.lineTo(100, 0); c.lineTo(110, 30 * Math.sign(Math.cos(a) || 1)); c.lineTo(-110, 30 * Math.sign(Math.cos(a) || 1)); c.closePath(); c.fill(); c.stroke(); c.restore();
  c.restore(); };
// бумажный пакет с обедом (экран): низ по центру P, масштаб s
const lunchBag = (c, P, s) => { c.save(); c.translate(P[0], P[1]); c.scale(s, s); c.lineJoin = 'round'; c.lineWidth = 4; c.strokeStyle = INK;
  c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.ellipse(6, 4, 60, 10, 0, 0, 7); c.fill();
  const g = c.createLinearGradient(-50, 0, 50, 0); g.addColorStop(0, '#d8b880'); g.addColorStop(.6, '#c09a5e'); g.addColorStop(1, '#8a6a3a'); c.fillStyle = g;
  c.beginPath(); c.moveTo(-46, 0); c.lineTo(46, 0); c.lineTo(42, -120); c.lineTo(-42, -120); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = '#b08a50'; c.beginPath(); c.moveTo(-42, -120); c.lineTo(42, -120); c.lineTo(36, -148); c.lineTo(-36, -148); c.closePath(); c.fill(); c.stroke();
  c.strokeStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.moveTo(-20, -10); c.lineTo(-18, -110); c.moveTo(20, -10); c.lineTo(18, -110); c.stroke(); txt(c, 'LUNCH', 0, -60, 20, '#5a3a14', { wt: 800 }); c.restore(); };
// настольная подставка календаря (экран): низ P
const easel = (c, P, k) => { c.save(); c.strokeStyle = '#3a2a1a'; c.lineWidth = 5 * k; c.beginPath(); c.moveTo(P[0] - 40 * k, P[1]); c.lineTo(P[0], P[1] - 95 * k); c.lineTo(P[0] + 40 * k, P[1]); c.stroke(); c.restore(); };
// чашка (экран)
const cup = (c, P, s) => { c.save(); c.translate(P[0], P[1]); c.scale(s, s); c.fillStyle = '#f0ece2'; c.strokeStyle = INK; c.lineWidth = 4; c.beginPath(); c.moveTo(-30, -40); c.lineTo(30, -40); c.lineTo(22, 0); c.lineTo(-22, 0); c.closePath(); c.fill(); c.stroke();
  c.beginPath(); c.arc(36, -24, 12, -1.2, 1.2); c.stroke(); c.fillStyle = '#5a3a1e'; c.beginPath(); c.ellipse(0, -38, 28, 6, 0, 0, 7); c.fill(); c.restore(); };
// ценник-наклейка (экран): шлёп с перелётом
const priceTag = (c, P, k, text) => { if (k <= 0) return; const s = lerp(1.5, 1, E.outBack(clamp(k))); c.save(); c.translate(P[0], P[1]); c.rotate(-.12); c.scale(s, s);
  c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.roundRect(-190, -80, 400, 180, 18); c.fill(); c.fillStyle = '#f2d23a'; c.beginPath(); c.roundRect(-200, -90, 400, 180, 18); c.fill(); c.lineWidth = 7; c.strokeStyle = INK; c.stroke();
  c.fillStyle = INK; c.beginPath(); c.arc(-160, 0, 14, 0, 7); c.fill(); txt(c, text, 20, 4, 74, '#b02020', { max: 320 }); c.restore(); };

export const SHOTS = {
  "4|By some estimates": x => { const { t } = x, te = wt(x, 'estimates');   // #160 иск MINPECO v. HUNT на столе; на «estimates» штамп BY SOME ESTIMATES рукой
    insetPlate(x, BA, [960, 640, 1.4], { desk: WOOD.bache, dk: .06, over: c => { vignette(c, .5); sheet(c, [W / 2, H * .55], 880, 760, [['MINPECO', 80, .15], ['v. HUNT', 64, .27], ['—', 0, .4], ['—', 0, .48], ['—', 0, .56], ['—', 0, .64]], .02, '#efe8d6');
      stamp(c, x, hero('aide80'), 'BY SOME ESTIMATES', [W / 2 + 20, H * .7], Math.max(.12, te), { w: 560 }); } }); },
  "4|when an ounce cost": numCard('$2', 'two', 'PER OUNCE · 1973'),   // T-number ядра стоял готовым с первого кадра — своя карточка: впечатывается/досчитывает на слове
  "4|to about seven dollars": numCard('$7', 'seven', 'PER OUNCE'),   // T-number ядра стоял готовым с первого кадра — своя карточка: впечатывается/досчитывает на слове
  "4|two hundred thirty million": numCard('', 'million', 'MORE THAN · TIME, 1980', { count: 230000000, pre: '$', cd: .34 }),   // T-number ядра стоял готовым с первого кадра — своя карточка: впечатывается/досчитывает на слове
  "4|up to a third": numCard('1/3', 'third', 'OF THE SILVER ON THE MARKET'),   // T-number ядра стоял готовым с первого кадра — своя карточка: впечатывается/досчитывает на слове
  // #127 ОБЩИЙ хранилище (→3D vault/aisle; 2D-запас): Херберт в проходе, счётчик унций над воротами досчитывает к 20,000,000 на «twenty» (шаблон ядра)
  '4|By the end of that year': x => { const { t } = x, L = VT.L, v = fvTravel(x, L, [960, 600, 1.2], [960, 520, 1.5]);
    const Hb = up(L, 'herbert', 'rackL', { facing: 1, heldL: PR.calculator, keys: [[0, 'calm']], look: [.2, -.5] }); Hb.L = { k: 1, to: rel(Hb, 95, 505) };
    scene(x, L, v, { flat: true, cast: [Hb], back: c => tplAt(c, x, 'T-number', toS(v, [960, 420]), 380 * v.k, 'mon') }); },
  // #128 ВСТАВКА табло зала: ЭЛТ-монитор, линия серебра удваивается $2 → $7 (шаблон ядра); табличка AS THE STORY GOES
  '4|As the story goes': x => { const { t } = x, td = wt(x, 'doubled');
    insetPlate(x, CF, [760, 560, 1.4], { dx: 40, dk: .07, over: c => { vignette(c, .5); crt(c, x, [W / 2 + 80, H / 2 + 60], 1280, { a: -.025 }); } }); },
  // #130 (вместо карты ядра) кабинет чиновника Мексики: флаг у окна крупно, на «Mexico» ярлык MEXICO
  '4|And then Mexico': x => { const { t } = x, L = MX.L, v = fv(x, L, [520, 440, 1.6], { dx: 40, dk: .07 }), tm = wt(x, 'mexico');
    scene(x, L, v, { over: c => tag(c, 'MEXICO', [W * .66, H * .2], t, tm, { size: 80 }) }); },
  // #131 ОБЩИЙ кабинет чиновника Мексики: на столе стопка слитков, на «producers» она блестит, табличка MEXICO на стопке
  "4|one of the world's biggest": x => { const { t } = x, L = MX.L, v = fv(x, L, [960, 540, 1.3], { dx: 30, dk: .08 }), tp = wt(x, 'producers');
    const M = sit(L, 'mexOfficial', 'desk', { keys: ex(x, 'stone', 'smug', 'producers'), hands: [[890, 606], [1020, 606]], look: [.5, .4] }); M.R = reach(t, tp - .1, [1110, 590], { from: [1020, 606], hold: .8 });
    scene(x, L, v, { cast: [M], over: (c, r) => { const S = toS(v, [1180, 606]); barStack(c, S, .28 * v.k); glint(c, [S[0] + 20 * v.k, S[1] - 60 * v.k], 70, Math.sin(Math.PI * clamp((t - tp) / .4)));
      const P0 = [S[0], S[1] + 22 * v.k]; c.save(); c.fillStyle = '#efe6d2'; c.strokeStyle = INK; c.lineWidth = 3; c.fillRect(P0[0] - 60 * v.k, P0[1] - 14 * v.k, 120 * v.k, 28 * v.k); c.strokeRect(P0[0] - 60 * v.k, P0[1] - 14 * v.k, 120 * v.k, 28 * v.k); txt(c, 'MEXICO', P0[0], P0[1], 20 * v.k, '#1f5a2c'); c.restore();
      onDesk(c, r[0], { R: t < tp - .45 || t > tp + 1.2 }); } }); },
  // #132 ОБЩИЙ зал, табло падает: на «dumped» табло SILVER ▼ краснеет, брокеры хватаются за головы
  '4|dumped its reserves': x => { const { t } = x, L = CF.L, v = fv(x, L, 'hall', { dx: 50, dk: .08 }), td = wt(x, 'dumped', .02);
    const cr = [up(L, 'crowd80', 'pitL', { i: 0, keys: ex(x, 'calm', 'worried', 'dumped') }), up(L, 'crowd80', 'pitC', { i: 1, keys: ex(x, 'calm', 'shock', 'dumped') }), up(L, 'broker80', 'front', { keys: ex(x, 'calm', 'worried', 'dumped'), look: [.2, -.4] })];
    cr.forEach((o, i) => { o.L = reach(x.t, td + .15 + i * .05, rel(o, -30, 760), { hold: 2 }); o.R = reach(x.t, td + .2 + i * .05, rel(o, 60, 760), { hold: 2 }); });
    scene(x, L, v, { cast: cr, back: c => board(c, CF, v, [['SILVER', '#ffc860'], [t > td ? '▼ ▼ ▼' : '$7.00', t > td ? '#ff6a4a' : '#ffc860']], { red: t > td ? .45 * (.6 + .4 * Math.sin((t - td) * 10)) : 0 }) }); },
  // #133 ВСТАВКА табло: линия серебра падает $7 → $4 (шаблон ядра); на «four» ярлык $4
  '4|The price fell back': x => { const { t } = x, tf = wt(x, 'four');
    insetPlate(x, CF, [1250, 600, 1.45], { dx: -40, dk: .07, over: c => { vignette(c, .5); crt(c, x, [W / 2 - 40, H / 2 + 40], 1240, { a: .02 }); tag(c, '$4', [W * .82, H * .2], t, tf, { size: 110, col: '#b02020' }); } }); },
  // #134 КРУПНО чиновник Мексики: «Enough.» — захлопывает папку на столе (annoyed)
  '4|MEXICO OFFICIAL: Enough': x => { const { t } = x, L = MX.L, v = fv(x, L, [960, 500, 1.6], { dk: .07 }), te = wt(x, 'enough', .05);
    const M = sit(L, 'mexOfficial', 'desk', { keys: [[0, 'annoyed']] }); M.R = A.hand(t, [[0, L.hands('desk').R.to], [te - .2, [1050, 540]], [te + .05, [1000, 588]], [te + .6, [1000, 588]]]);
    const shut = ez(t, te - .15, .18);
    scene(x, L, v, { cast: [M], items: [{ y: 2000, draw: c => folderLid(c, toS(v, [960, 592]), .8 * v.k, shut) }] }); },
  // #135 СРЕДНИЙ Херберт читает телеграмму ENOUGH (worried); на «signal» телеграмма в его руках крупнее (поднимает к глазам)
  '4|A clear signal': x => { const { t } = x, L = HOF.L, c3 = mv(x, L, 'orbitR', { u0: .2, u1: .55, su: .25, z: 1.3, zx: -180, zy: -40 }), ts = wt(x, 'signal');
    const Hb = up(L, 'herbert', 'frontL', { dx: -60, facing: 1, keys: ex(x, 'calm', 'worried', 'signal'), look: [.3, .3] }), k = ez(t, ts - .2, .3); Hb.L = { k: 1, to: rel(Hb, lerp(90, 110, k), lerp(430, 450, k)) }; Hb.R = { k: 1, to: rel(Hb, lerp(180, 200, k), lerp(430, 450, k)) };
    scene(x, L, c3, { cast: [bunkerDesk({ keys: [[0, 'calm']], look: [-.4, 0] }), Hb], over: (c, r) => { onDesk(c, r[0]); const h = r[1]; if (!h) return; sheet(c, [(h.hl[0] + h.hr[0]) / 2 + 50 * h.s, (h.hl[1] + h.hr[1]) / 2 + 30 * h.s], 260 * h.s, 190 * h.s, [['WESTERN UNION', 22 * h.s, .2, '#6a5a20'], ['ENOUGH', 54 * h.s, .6]], -.04, '#efe2b4'); } }); },
  // #136 ОБЩИЙ брокеры уходят: на «profit» прячут бланки в карманы и идут к выходу (спиной)
  '4|Most people would have taken': x => { const { t } = x, L = CF.L, v = fv(x, L, 'hall', { dx: -40, dk: .06 }), tp = wt(x, 'profit');
    const g = [[null, 'aisle', [1250, 900], [1350, 700]], [0, 'pitL', [600, 900], [700, 700]], [2, 'mid', [1050, 820], [1150, 650]]].map(([i, sp, a, b], j) => {
      const o = up(L, i == null ? 'broker80' : 'crowd80', sp, { i, keys: [[0, 'smile']] }); walkTo(o, L, t, [a, b], .2 + j * .1, x.d + .8, { view: 'back', keepView: true }); o.view = 'back';
      o.R = reach(t, tp + j * .05, rel(o, 40, 430), { hold: .3 }); return o; });
    scene(x, L, v, { cast: g }); },
  // #137 СРЕДНИЙ брокер уходит из кадра на «walked»
  '4|and walked away': x => { const { t } = x, L = CF.L, v = fv(x, L, [1160, 600, 1.5], { dx: 40, dk: .05 }), tw = wt(x, 'walked');
    const B = up(L, 'broker80', 'aisle', { dx: -120, facing: 1, keys: [[0, 'smile']] }); walkTo(B, L, t, [[1130, 900], [1800, 860]], tw - .15, tw + 1.1, { stride: 190 });
    scene(x, L, v, { cast: [B] }); },
  // #138 СРЕДНИЙ Банкер улыбается: на «discount» рука шлёпает на окно за ним ценник SALE −40% (smug)
  '4|The Hunts saw a discount': x => { const { t } = x, L = HOF.L, c3 = mv(x, L, 'pushIn', { u0: .3, u1: .65, su: .3, z: 1.2, zy: -30 }), td = wt(x, 'discount');
    scene(x, L, c3, { cast: [bunkerDesk({ keys: ex(x, 'calm', 'smug', 'discount'), look: [-.6, -.3] })], over: (c, r, V) => { const P = toS(V([420, 470], 9.6), [420, 470]);
      priceTag(c, P, clamp((t - td) / .2), 'SALE −40%'); const come = .3, away = .35; if (t > td - come && t < td + .1 + away) { const hd = t < td ? [lerp(-200, P[0] - 60, ez(t, td - come, come)), lerp(H + 200, P[1] + 40, ez(t, td - come, come))] : t < td + .1 ? [P[0] - 60, P[1] + 40] : [lerp(P[0] - 60, -300, ez(t, td + .1, away)), lerp(P[1] + 40, H + 300, ez(t, td + .1, away))];
        armTo(c, hero('herbert'), hd, [hd[0] - 600, hd[1] + 600], 3, { grip: 'open' }); } } }); },
  // #139 ВСТАВКА стеллаж хранилища: на «doubled» рядом со стопкой вырастает вторая — ×2
  '4|And doubled down': x => { const { t } = x, L = VT.L, v = fv(x, L, [340, 560, 1.6], { dk: .07 }), td = wt(x, 'doubled', .1);
    scene(x, L, v, { flat: true, over: c => { const P = toS(v, [470, 800]), k = ez(t, td, .3); barStack(c, [P[0] - 220, P[1]], .85); c.save(); c.translate(0, (1 - k) * -560); c.globalAlpha = clamp(k * 3); barStack(c, [P[0] + 330, P[1]], .85); c.restore();
      } }); },
  // #140 ОБЩИЙ пустой кабинет Х. Л. Ханта: на столе бумажный пакет, пустое кресло; свет лампы медленно гаснет (H. L. HUNT · 1889–1974 — подпись ядра)
  '4|Their father died': x => { const { t } = x, L = HL.L, v = fv(x, L, [940, 560, 1.15], { dk: .09, dy: -20 });
    scene(x, L, v, { items: [{ y: 2000, draw: c => { lunchBag(c, toS(v, [1010, 612]), .9 * v.k); } }],
      over: c => { c.save(); c.fillStyle = `rgba(6,4,10,${(.28 * ez(t, .6, x.d - .8)).toFixed(3)})`; c.fillRect(-160, -160, W + 320, H + 320); c.restore(); } }); },
  // #141 ОБЩИЙ братья на телефонах: на «buying» оба хватают трубки (smug), 2,5D наезд
  '4|The brothers kept buying': x => { const { t } = x, L = HOF.L, c3 = mv(x, L, 'pushIn', { u0: .05, u1: .4, kind: 'push', su: .35 }), tb = wt(x, 'buying');   // #141 оба снимают трубки со своих аппаратов (шнур), трубка у уха
    const PB = [775, 606], PH = [1060, 606], k = ez(t, tb - .2, .3), B = bunkerDesk({ keys: ex(x, 'calm', 'smug', 'buying') }); B.L = A.hand(t, [[0, L.hands('desk').L.to], [tb - .25, PB], [tb + .15, [870, 470]]]); if (t > tb - .25) B.heldL = handsetTan();
    const Hb = { ...up(L, 'herbert', 'frontR', { facing: -1, keys: ex(x, 'calm', 'smug', 'buying'), heldL: PR.calculator }), at: [1180, 900], fs: L.fsAt(900) }; Hb.L = { k: 1, to: rel(Hb, 95, 505) };
    Hb.R = A.hand(t, [[0, null], [tb - .2, PH], [tb + .2, rel(Hb, 95, 690)]]); if (t > tb - .2) Hb.heldR = handsetTan();
    scene(x, L, c3, { cast: [B, Hb], over: (c, r, V) => { const v = V([925, 606], 8.1); if (t > tb - .25 && r[0]) cord(c, r[0].hl, toS(v, PB), v.k); if (t > tb - .2 && r[1]) cord(c, r[1].hr, toS(v, PH), v.k); } }); },
  // #142 ОБЩИЙ номер отеля 1979: на «summer» на гвоздь падает листок SUMMER 1979 (шаблон ядра); второй шейх у окна
  '4|Then, in the summer of 1979': x => { const { t } = x, L = HT.L, v = fv(x, L, [1250, 500, 1.4], { dx: -15, dk: .06 });
    scene(x, L, v, { cast: [{ ...up(L, 'sheikh2', 'frontR', { facing: -1, keys: [[0, 'calm']], sp: '', look: [.4, -.3] }), at: [1380, 665], fs: L.fsAt(665) }], over: () => { const c = x.ctx; easel(c, toS(v, [1215, 528]), v.k); calendar(c, x, toS(v, [1215, 444]), 100 * v.k, ['SUMMER 1979'], wt(x, 'summer')); } }); },
  // #143 ОБЩИЙ номер отеля: Банкер на диване напротив шейха; на «partners» они поднимают чашки; ярлык PARTNERS · 1979
  '4|they found partners': x => { const { t } = x, L = HT.L, v = fv(x, L, [960, 600, 1.12], { dx: 0, dk: .03 }), tp = wt(x, 'partners');   // #143 партнёры на диванах напротив, поднимают чашки
    const Bu = sofaSit(L, 'bunker', 'L', 410, { keys: [[0, 'smile']], sp: '' }), Sh = sofaSit(L, 'sheikh', 'R', 1500, { sp: '' }); Bu.R = reach(t, tp, rel(Bu, 90, 300), { hold: 1 }); Sh.R = reach(t, tp + .05, rel(Sh, 90, 300), { hold: 1 });
    scene(x, L, v, { cast: [Bu, Sh, { ...up(L, 'sheikh2', 'frontR', { facing: -1, keys: [[0, 'calm']], sp: '' }), at: [1290, 720], fs: L.fsAt(720) }], items: [cushions(L, v)],
      over: (c, r) => { [r[0], r[1]].forEach(h => { if (h && t > tp - .1) cup(c, [h.hr[0], h.hr[1] - 6 * h.s], h.s * 1.3); }); tag(c, 'PARTNERS · 1979', [W * .5, H * .12], t, tp, { size: 58 }); } }); },
  // #144 СРЕДНИЙ шейхи: второй шейх кланяется (SAUDI PARTNERS · 1979 — подпись ядра)
  '4|two Saudi sheikhs': x => { const { t } = x, L = HT.L, v = fv(x, L, [1320, 540, 1.6], { dx: -20, dk: .05 });   // #144 шейхи: второй кланяется
    const S2 = { ...up(L, 'sheikh2', 'frontR', { facing: -1, keys: [[0, 'smile']], sp: '' }), at: [1290, 720], fs: L.fsAt(720) }, q = clamp((t - .2) / .7), n = Math.sin(Math.PI * q); S2.look = [-.2, .5 * n]; S2.lean = -.12 * n;
    scene(x, L, v, { cast: [sofaSit(L, 'sheikh', 'R', 1500, { sp: '' }), S2], items: [cushions(L, v)] }); },
  // #145 ВСТАВКА документ на столике: INTERNATIONAL METAL INVESTMENT CO.; на «company» маркер подсвечивает IMIC · 1979
  '4|and a new company': x => { const { t } = x, tc = wt(x, 'company');
    insetPlate(x, HT, [960, 640, 1.45], { desk: WOOD.hotel, dk: .06, over: c => { vignette(c, .5); const R = sheet(c, [W / 2, H * .56], 1000, 760, [['INTERNATIONAL METAL', 64, .16], ['INVESTMENT CO.', 64, .27], ['—', 0, .4], ['IMIC · 1979', 72, .56, '#3a3040'], ['—', 0, .7], ['—', 0, .78]], -.02);
      armTo(c, hero('sheikh'), [W / 2 - 560, H * .72], [-200, H + 200], 3, { grip: 'pinch', side: -1, lit: 'auto' }); hiMark(c, x, hero('bunker'), R[2], tc, { dur: .3 }); } }); },
  // #146 (вместо карты ядра) свидетельство о регистрации IMIC на столике отеля: ярлык REPORTEDLY; на «Bermuda» рука шейха ставит печать BERMUDA
  '4|reportedly registered in Bermuda': x => { const { t } = x, tb = wt(x, 'bermuda');
    insetPlate(x, HT, [960, 640, 1.45], { desk: WOOD.hotel, dk: .06, over: c => { vignette(c, .5); sheet(c, [W / 2 + 20, H * .56], 940, 760, [['CERTIFICATE', 70, .13], ['OF INCORPORATION', 50, .23, '#3a3040'], ['—', 0, .36], ['IMIC', 80, .5], ['—', 0, .64], ['—', 0, .72]], -.02, '#f0e8d2');
      tag(c, 'REPORTEDLY', [W * .22, H * .14], t, .05, { size: 52 }); stamp(c, x, hero('sheikh'), 'BERMUDA', [W / 2 + 180, H * .78], tb, { w: 420, side: 1 }); } }); },
  // #147 СРЕДНИЙ шейх и Банкер: «How much silver do you want?» — шейх разливает кофе из кофейника в чашку (calm)
  '4|SHEIKH: How much silver': x => { const { t } = x, L = HT.L, v = fv(x, L, [960, 600, 1.12], { dx: 0, dk: .04 });   // #147 двухплан через столик: шейх наливает кофе, Банкер напротив
    const Sh = sofaSit(L, 'sheikh', 'R', 1500, { sp: 'SHEIKH' }); Sh.R = { k: 1, to: rel(Sh, 170, 300) }; Sh.heldR = PR.teapot;
    const Bu = sofaSit(L, 'bunker', 'L', 410, { keys: [[0, 'smile']], sp: '' });
    scene(x, L, v, { cast: [Bu, Sh], items: [cushions(L, v)], over: (c, r) => { const s = r[1]; if (!s) return; const C0 = [s.hr[0] - 60 * s.s, s.hr[1] + 120 * s.s]; cup(c, C0, s.s * 1.6); const pour = clamp((t - .3) / .3) * (1 - clamp((t - 1.2) / .2));
      if (pour > 0) { c.save(); c.strokeStyle = '#5a3a1e'; c.lineWidth = 6 * s.s; c.beginPath(); c.moveTo(s.hr[0] - 30 * s.s, s.hr[1] + 10 * s.s); c.quadraticCurveTo(C0[0] - 10 * s.s, s.hr[1] + 30 * s.s, C0[0], C0[1] - 50 * s.s * pour); c.stroke(); c.restore(); } } }); },
  // #148 КРУПНО Банкер в кресле: «Yes.» — кивает (smug); шейх удивлён
  "4|BUNKER: Yes.": x => { const { t } = x, L = HT.L, v = fv(x, L, [600, 540, 1.6], { dx: 20, dk: .05 }), ty = wt(x, 'yes', .02);   // #148 крупно Банкер на диване: кивает
    const Bu = sofaSit(L, 'bunker', 'L', 410, { keys: [[0, 'smug']] }), q = clamp((t - ty) / .5), n = Math.sin(q * Math.PI * 2) * Math.sin(q * Math.PI); Bu.look = [.3, .6 * Math.max(0, n)]; Bu.pose = { legs: [], dy: 8 * Math.max(0, n) };
    scene(x, L, v, { cast: [Bu], items: [cushions(L, v)] }); },
  // #149 ОБЩИЙ офис Bache (2,5D наезд): глава Bache у телефона улыбается (немой), трейдер с сигаретой; BACHE · THE HUNTS' BROKER — подпись ядра
  '4|Their main broker, Bache': x => { const { t } = x, L = BA.L, c3 = mv(x, L, 'pushIn', { u0: .05, u1: .4, kind: 'push', su: .35 });
    const tb = wt(x, 'bache'), Bo = up(L, 'bacheBoss', 'phoneR', { dx: -60, dy: -100, facing: -1, keys: ex(x, 'calm', 'smile', 'bache'), sp: '', handset: 'R', handsetK: 1 }); Bo.L = reach(t, tb, rel(Bo, 230, 520), { hold: .6 });
    { const q = clamp((t - tb) / .5), n = q > 0 && q < 1 ? Math.sin(q * Math.PI * 2) * Math.sin(q * Math.PI) : 0; Bo.look = [-.3, .4 * Math.max(0, n)]; }
    const Tr = up(L, 'trader80', 'aisle', { dx: -180, facing: 1, keys: [[0, 'calm']], heldR: PR.cigarette }); walkTo(Tr, L, t, [[700, 890], [930, 880]], 0, x.d * .85, { view: 'threeQuarter' }); Tr.R = A.hand(t, [[0, rel(Tr, 80, 430)], [.6, rel(Tr, 50, 690)], [1.1, rel(Tr, 80, 430)]]);
    scene(x, L, c3, { cast: [Tr, Bo] }); },
  // #150 ВСТАВКА чек на столе Bache: на «lent» рука главы Bache кладёт чек LOAN → HUNT
  '4|lent them more than': x => { const { t } = x, tl = wt(x, 'lent', .02);
    insetPlate(x, BA, [1300, 640, 1.45], { desk: WOOD.bache, dk: .06, over: c => { vignette(c, .5); const k = ez(t, tl - .12, .25), P = [lerp(W * .8, W * .5, k), lerp(H + 300, H * .56, k)];
      loanCheck(c, P, 1150, -.05); tag(c, 'LOAN → HUNT', [W * .3, H * .16], t, tl + .05, { size: 58 });
      const off = ez(t, tl + .15, .3), hd = [lerp(P[0] + 520, W + 200, off), lerp(P[1] + 80, H + 200, off)]; armTo(c, hero('bacheBoss'), hd, [hd[0] + 500, hd[1] + 500], 3, { grip: 'pinch' }); } }); },
  // #152 ВСТАВКА счётчик унций над воротами хранилища: 20,000,000 (шаблон ядра) вздрагивает на «counter»
  '4|Now watch the counter': x => { const { t } = x, L = VT.L, v = fv(x, L, [960, 470, 1.6], { dk: .07 }), tc = wt(x, 'counter');
    const j = t > tc && t < tc + .25 ? 10 * Math.sin((t - tc) * 60) : 0;
    scene(x, L, v, { flat: true, back: c => tplAt(c, x, 'T-number', [toS(v, [960, 400])[0] + j, toS(v, [960, 400])[1]], 420 * v.k, 'mon') }); },
  // #153 ВСТАВКА стеллаж: на «July» на гвоздь стойки падает листок JULY 1979 (шаблон ядра)
  '4|July 1979': x => { const { t } = x, L = VT.L, v = fv(x, L, [330, 540, 1.6], { dx: 30, dk: .06 });
    scene(x, L, v, { flat: true, back: c => { bracket(c, toS(v, [412, 300]), toS(v, [520, 300]), v.k); calendar(c, x, toS(v, [520, 312]), 220 * v.k, ['JULY 1979'], wt(x, 'july', .02)); } }); },
  // #154 ОБЩИЙ хранилище (→3D vault/counter; 2D-запас): Херберт с калькулятором, счётчик досчитывает к 123,000,000 на «million»
  '4|about one hundred twenty-three': x => { const { t } = x, L = VT.L, v = fvTravel(x, L, [960, 560, 1.25], [960, 500, 1.5]);
    const Hb = up(L, 'herbert', 'rackL', { facing: 1, heldL: PR.calculator, keys: ex(x, 'calm', 'surprised', 'million'), look: [.2, -.6] }); Hb.L = { k: 1, to: rel(Hb, 95, 505) };
    scene(x, L, v, { flat: true, cast: [Hb], back: c => tplAt(c, x, 'T-number', toS(v, [960, 420]), 380 * v.k, 'mon') }); },
  // #155 ВСТАВКА стеллаж справа: на «Day» на гвоздь падает листок JAN 1, 1980 (шаблон ядра)
  '4|New Year': x => { const { t } = x, L = VT.L, v = fv(x, L, [1590, 540, 1.6], { dx: -30, dk: .06 });
    scene(x, L, v, { flat: true, back: c => { bracket(c, toS(v, [1508, 300]), toS(v, [1400, 300]), v.k); calendar(c, x, toS(v, [1400, 312]), 220 * v.k, ['JAN 1, 1980'], wt(x, 'day')); } }); },
  // #157 ОБЩИЙ гора слитков (→3D vault/crane; 2D-запас): проезд по проходу; ярлык 6,000 TONS — OVER
  "4|That's six thousand tons": x => { const { t } = x, L = VT.L, v = fvTravel(x, L, [960, 560, 1.5], [960, 560, 1.15]);
    const Hb = up(L, 'herbert', 'mid', { facing: 1, view: 'front', heldL: PR.calculator, keys: [[0, 'surprised']], look: [0, -.5] }); Hb.L = { k: 1, to: rel(Hb, 95, 505) };
    scene(x, L, v, { flat: true, cast: [Hb] }); },
  // #158 (вместо сплита «куб/дом» — сравнение остаётся в словах, решение Рауана) табло-счётчик над воротами хранилища крупно: 195,000,000 OUNCES
  '4|A cube of solid silver': x => { const { t } = x, L = VT.L, v = fv(x, L, [960, 460, 1.6], { dk: .08 }), tc = wt(x, 'cube');
    scene(x, L, v, { flat: true, over: c => counterBoard(c, toS(v, [960, 380]), 470 * v.k, '195,000,000', 'OUNCES', t - tc) }); },
  // #159 (вместо куба на улице) проход хранилища: Херберт и Банкер идут к воротам, над воротами счётчик 195,000,000
  '4|as tall as a three-story': x => { const { t } = x, L = VT.L, v = fvTravel(x, L, [960, 600, 1.25], [960, 560, 1.45]);
    const Hb = up(L, 'herbert', 'rackL', { dx: 120, facing: 1, view: 'back', heldL: PR.calculator, keys: [[0, 'calm']] }); walkTo(Hb, L, t, [[840, 960], [880, 800]], 0, x.d + .5, { view: 'back', keepView: true });
    const Bu = up(L, 'bunker', 'rackR', { dx: -120, facing: -1, view: 'back', keys: [[0, 'smug']] }); walkTo(Bu, L, t, [[1100, 990], [1060, 820]], .1, x.d + .6, { view: 'back', keepView: true });
    scene(x, L, v, { flat: true, cast: [Hb, Bu], back: c => counterBoard(c, toS(v, [960, 470]), 300 * v.k, '195,000,000', 'OUNCES', 9) }); },
  // #162 ВСТАВКА табло зала (BUT-акцент): на «market» строка HUNTS: 1/3 вспыхивает
  '4|of the silver on the market': x => { const { t } = x, L = CF.L, v = fv(x, L, [1050, 470, 1.55], { dk: .1, ease: E.outCubic }), tm = wt(x, 'market');
    const ts0 = wt(x, 'silver', .26), on = t < ts0 ? 0 : t < ts0 + .05 ? 1 : t < ts0 + .1 ? .3 : 1;   // ревью #162: табло меняется на «silver» — держится до засвета ≥ .8 с
    scene(x, L, v, { back: c => board(c, CF, v, on > 0 ? [['HUNTS: 1/3', '#ffdf70', on]] : [['SILVER', '#ffc860']]) }); },
};

export const OVER = {
  '4|And doubled down': (c, s, t, d) => bigNum(c, '×2', W * .78, H * .2, 170, clamp((t - wt({ s, d }, 'doubled', .1) - .1) / .25), CREAM),   // #139 (3D и запас)
  '4|As the story goes': (c, s, t, d) => tag(c, 'AS THE STORY GOES', [W * .28, H * .13], t, .05, { size: 56 }),   // #128 атрибуция с начала плана
  '4|They started around 1973': titleLeaf('1973', '1973'),   // #125
  "4|That's six thousand tons": (ctx, s, t, d) => tag(ctx, '6,000 TONS', [W * .24, H * .82], t, wt({ s, d }, 'six'), { size: 72 }),   // #157 ярлык на «six» (3D и запас)
};
export const SKIP_PROPS = { ...skipAll(Object.keys(SHOTS)), '4|about one hundred twenty-three': /.*/ };   // #154: подпись ядра «OUNCES · SEC 1982» наползала на табло (на табло уже OUNCES)
export const FLASH = {};
