// film/shots/b05.js — бит 5 «Точка невозврата» (6:34.9–7:19.9), планы №95–105.
import { clamp, lerp, E, toS, W, H, hero, C3, sit, stand, standAt, onTable, person, loc, ev, after, sm, K, view, scaleV, cap, drawLoc, at, reFrame, warmBg, zoomed, punch, sleeveHand, whipBlur, TAU, INK, F, V1 } from './b05_09_lib.js';
import { zooFrame, garageLamp } from '../staging/extras.js';
import { camcorder } from '../chars_L6.js';
import { crt, keyboard, cup, cappuccino, PAL6 } from '../props_L6.js';
import { envelopeHeld } from '../props_L6x.js';
import { datingPage } from '../screens_L6.js';
import { sharesPie } from '../screens_L6x.js';
import { walkLine } from '../walk_L6.js';

const G = loc('garage'), Z = loc('zoo');
const gm = G.meta, GY = gm.hands.C[0][1];
const seatX = s => gm.seats[s].at[0];
// гараж: общая обстановка стола (клавиатура, ЭЛТ, стакан) — предметы на столешнице
const garageItems = (v, T, o = {}) => [
  onTable(G, v, [seatX('C'), GY + 14], (c, x, y, k) => keyboard(c, x, y, k * .9)),
  onTable(G, v, [1250, GY + 30], (c, x, y, k) => crt(c, x, y, k * .9, {})),
  ...(o.noCup ? [] : [onTable(G, v, [seatX('C') + 170, GY + 22], (c, x, y, k) => cup(c, x, y, k * .9, { t: T }))])];
const lamp = (v, T) => ctx => garageLamp(ctx, v, T);
// рюкзак у двери (на полу слева)
function backpack(ctx, x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineJoin = 'round'; ctx.lineWidth = 7; ctx.strokeStyle = INK;
  ctx.fillStyle = 'rgba(40,14,10,.3)'; ctx.beginPath(); ctx.ellipse(0, 4, 120, 16, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = '#8a6a3a'; ctx.beginPath(); ctx.roundRect(-95, -230, 190, 232, 50); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#7a5a2e'; ctx.beginPath(); ctx.roundRect(-70, -120, 140, 100, 20); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-60, -232); ctx.quadraticCurveTo(0, -300, 60, -232); ctx.lineWidth = 12; ctx.stroke(); ctx.restore(); }
// полоса двери: свет из проёма на полу слева (дверь закрывается — клин сужается до нуля)
function doorLight(ctx, v, open) { if (open <= 0) return; const A = toS(v, [0, 700]), B = toS(v, [0, 1080]); ctx.save(); ctx.globalCompositeOperation = 'screen';
  const w = 420 * open * v.k; const g = ctx.createLinearGradient(A[0], 0, A[0] + w, 0); g.addColorStop(0, 'rgba(255,226,170,.55)'); g.addColorStop(1, 'rgba(255,226,170,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(A[0], A[1]); ctx.lineTo(A[0] + w * .4, A[1]); ctx.lineTo(A[0] + w, B[1]); ctx.lineTo(A[0], B[1]); ctx.closePath(); ctx.fill(); ctx.restore(); }

// конверт из Стэнфорда в кисти (свой: у envelope реквизита шапка COMPLAINT)
const stanfordEnv = (ctx, P, s) => { ctx.save(); ctx.translate(P[0], P[1]); ctx.scale(s, s); ctx.rotate(-.08); ctx.lineJoin = 'round';
  ctx.fillStyle = '#f4ead2'; ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.beginPath(); ctx.rect(-30, -150, 250, 160); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-30, -150); ctx.lineTo(95, -70); ctx.lineTo(220, -150); ctx.stroke(); ctx.fillStyle = '#8c1515'; ctx.fillRect(-20, -30, 230, 34);
  ctx.font = 'bold 26px ' + F; ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.fillText('STANFORD', 95, -5); ctx.restore(); };
// FIX_1: дверь гаража (на плейте её нет) — на задней стене слева, за столом. open 0..1; проём — предмет y 1074 (до героя), створка — y 1076 (после героя), стол — поверх всех
const DX0 = 40, DX1 = 330, DY0 = 250, DY1 = 800;
const doorOpening = (v, open) => ({ y: 1074, draw: ctx => { const A = toS(v, [DX0, DY0]), B = toS(v, [DX1, DY1]); ctx.save(); ctx.lineJoin = 'round';
  ctx.fillStyle = '#5a3a24'; ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.fillRect(A[0] - 18 * v.k, A[1] - 18 * v.k, B[0] - A[0] + 36 * v.k, B[1] - A[1] + 18 * v.k); ctx.strokeRect(A[0] - 18 * v.k, A[1] - 18 * v.k, B[0] - A[0] + 36 * v.k, B[1] - A[1] + 18 * v.k);
  const g = ctx.createLinearGradient(0, A[1], 0, B[1]); g.addColorStop(0, '#f0a060'); g.addColorStop(.6, '#ffd9a0'); g.addColorStop(1, '#c8905a'); ctx.fillStyle = open > 0 ? g : '#3a2418'; ctx.fillRect(A[0], A[1], B[0] - A[0], B[1] - A[1]);
  if (open > 0) { ctx.fillStyle = 'rgba(60,40,40,.55)'; ctx.fillRect(A[0], A[1] + (B[1] - A[1]) * .62, B[0] - A[0], (B[1] - A[1]) * .38); }
  ctx.restore(); } });
const doorLeaf = (v, open) => ({ y: 1076, draw: ctx => { if (open >= 1) return; const A = toS(v, [DX0, DY0]), B = toS(v, [DX1, DY1]), w = (B[0] - A[0]) * (1 - open);
  ctx.save(); ctx.fillStyle = '#8a5a34'; ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.fillRect(A[0], A[1], w, B[1] - A[1]); ctx.strokeRect(A[0], A[1], w, B[1] - A[1]);
  ctx.strokeStyle = 'rgba(40,20,10,.5)'; ctx.lineWidth = 4; for (const q of [.2, .55]) ctx.strokeRect(A[0] + w * .15, A[1] + (B[1] - A[1]) * q, w * .7, (B[1] - A[1]) * .28);
  if (w > 30) { ctx.fillStyle = '#e0b860'; ctx.beginPath(); ctx.arc(A[0] + w * .85, A[1] + (B[1] - A[1]) * .55, 9 * v.k, 0, TAU); ctx.fill(); ctx.stroke(); }
  ctx.restore(); } });
// рюкзак висит у двери (№100)
const packOnHook = v => ({ y: 1075.5, draw: ctx => { const P = toS(v, [DX1 + 120, 660]); backpack(ctx, P[0], P[1], v.k * .6); } });
export const SHOTS = [
  // №95 зоопарк, вид камкордера: Карим идёт к слонам; в углу REC; 6:38.7 SAN DIEGO ZOO; 6:40.9 кадр качнулся (рука друга)
  { n: 95, a: 394.9, b: 401.9, draw(ctx, x) {
    const j = x.T - 400.9, jolt = j > 0 && j < .6 ? Math.sin(j * 22) * 26 * (1 - j / .6) : 0;
    ctx.save(); ctx.translate(960 + jolt * .6, 540 + jolt); ctx.rotate(jolt * .0012); ctx.scale(1.36, 1.36); ctx.translate(-960, -540);   // FIX_1: окно 4:3 во весь кадр — полей нет
    zooFrame(ctx, x.T, Z, c => { const w = walkLine(x.t, { C: C3().javedPack, from: [330, 1236], to: [640, 1236], t0: .2, t1: 6.6, fs: 1.1, view: 'threeQuarter', facing: 1 });
      person(c, V1, x.T, x.T, { ...w, C: C3().javedPack, keys: K('smile'), look: [.6, -.1], sp: '', seed: 9, shadow: false }); }, 'APR 23 2005');
    ctx.restore();
    ctx.save(); ctx.fillStyle = '#e0392c'; ctx.beginPath(); ctx.arc(90, 92, 16, 0, TAU); ctx.fill(); ctx.font = `bold 44px 'Courier New', monospace`; ctx.fillStyle = '#f4ecd0'; ctx.fillText('REC', 116, 108); ctx.restore();
    cap(ctx, x, 395.0, 'APR 23, 2005', 'date', { y: 150 }); cap(ctx, x, 398.7, 'SAN DIEGO ZOO', 'low'); } },
  // №96 ×1.4 наезд: Карим жестом показывает хобот; 6:44.1 таймер 0:19
  { n: 96, a: 401.9, b: 405.3, draw(ctx, x) {
    const s = lerp(1.36, 1.5, sm(x.t / x.d)), g = clamp((x.T - 402.4) / .5);
    zoomed(ctx, s, 960, 520, () => zooFrame(ctx, x.T, Z, c => person(c, V1, x.T, x.T, { C: C3().javedPack, at: [470, 1236], fs: 1.1, view: 'threeQuarter', facing: 1, keys: K('happy'), look: [.7, -.2], sp: '', seed: 9, shadow: false,
      R: { k: sm(g), fig: [lerp(60, 420, sm(g)), lerp(-330, -640 + 30 * Math.sin(x.t * 5) * g, sm(g))] } }), 'APR 23 2005'));
    if (x.T >= 404.1) { const k = after(x, 404.1, .25); ctx.save(); ctx.globalAlpha = k; ctx.fillStyle = 'rgba(0,0,0,.6)'; ctx.beginPath(); ctx.roundRect(1560, 60, 300, 120, 14); ctx.fill();
      ctx.font = `bold 92px 'Courier New', monospace`; ctx.fillStyle = '#ffd28a'; ctx.textAlign = 'center'; ctx.fillText('0:19', 1710, 152); ctx.restore(); } } },
  // №97 гараж/right: Карим подключил камеру, полоса загрузки; 6:45.5 полоса; 6:46.1 100% -> VIEWS: 1
  { n: 97, a: 405.3, b: 407.4, draw(ctx, x) {
    const v = view(G, 'right', { cx: 1330, cy: 600, k: 1.75 }, x.t / x.d), c = C3();
    drawLoc(ctx, G, v, x, { cast: [sit(G, c.javed, 'R', { facing: -1, look: [-.7, .25], keys: K('smile'), seed: 11, R: { k: 1, to: [1330, GY - 10] }, heldR: camcorder(-1, 0), L: { k: 1, to: [1390, GY + 4] } })],
      items: garageItems(v, x.T, { noCup: true }), over: lamp(v, x.T) });
    // экран ЭЛТ: окно загрузки
    const S = toS(v, [1250, GY + 30]), k = v.k * .9, x0 = S[0] - 84 * k, y0 = S[1] - 182 * k, w = 168 * k, h = 146 * k, p = clamp((x.T - 405.5) / .6);
    ctx.save(); ctx.fillStyle = '#1d2a2e'; ctx.fillRect(x0 + 8 * k, y0 + 8 * k, w - 16 * k, h - 16 * k);
    ctx.fillStyle = '#a8ecec'; ctx.font = `bold ${14 * k}px ${F}`; ctx.textAlign = 'center'; ctx.fillText(p < 1 ? 'UPLOADING' : 'VIEWS: 1', x0 + w / 2, y0 + h * .38);
    ctx.strokeStyle = '#a8ecec'; ctx.lineWidth = 2 * k; ctx.strokeRect(x0 + 20 * k, y0 + h * .52, w - 40 * k, 18 * k); ctx.fillStyle = '#ffc66e'; ctx.fillRect(x0 + 22 * k, y0 + h * .52 + 2 * k, (w - 44 * k) * p, 14 * k); ctx.restore();
    cap(ctx, x, 406.1, 'VIEWS: 1', 'big'); } },
  // №98 доска крупно: рука Чада стирает DATING; 6:49.1 стёрто
  { n: 98, a: 407.4, b: 410.1, draw(ctx, x) {
    const v = scaleV(G.views.board, lerp(1, 1.08, sm(x.t / x.d))), e = clamp((x.T - 408.0) / 1.1);
    drawLoc(ctx, G, v, x, { over: () => {} });
    const P = toS(v, [985, 330]); ctx.save(); ctx.font = `bold ${110 * v.k}px 'Comic Sans MS', ${F}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const tw = ctx.measureText('DATING').width; ctx.beginPath(); ctx.rect(P[0] - tw / 2 + tw * e, P[1] - 90 * v.k, tw * (1 - e) + 20, 180 * v.k); ctx.clip();
    ctx.fillStyle = '#b03c24'; ctx.fillText('DATING', P[0], P[1]); ctx.restore();
    if (e > 0 && e < 1) { ctx.save(); ctx.globalAlpha = .25; ctx.fillStyle = '#c86a50'; ctx.fillRect(P[0] - tw / 2, P[1] - 50 * v.k, tw * e, 100 * v.k); ctx.restore(); }
    // рука с губкой: входит справа, ведёт слева направо по слову и уходит
    const hx = x.T < 408.0 ? lerp(W + 200, P[0] - tw / 2, sm((x.T - 407.4) / .6)) : x.T < 409.1 ? P[0] - tw / 2 + tw * e : lerp(P[0] + tw / 2, W + 300, sm((x.T - 409.3) / .7));
    const hy = P[1] + Math.sin(x.T * 18) * 14 * (e > 0 && e < 1 ? 1 : 0);
    sleeveHand(ctx, [hx + 700, hy + 600], [hx, hy], 1.15, '#c0623a', '#e08a5c', '#f7f4ef');
    ctx.save(); ctx.translate(hx + 30, hy); ctx.fillStyle = '#3a4a6a'; ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.beginPath(); ctx.roundRect(-40, -60, 90, 120, 12); ctx.fill(); ctx.stroke(); ctx.restore(); } },
  // №99 шаблон site: поле WHAT IS THIS SITE FOR? вычёркивается, розовое -> серое, плитки; 6:52.0 UPLOAD; 6:55.2 кот; 6:56.1 свадьба; 6:57.3 зоопарк
  { n: 99, a: 410.1, b: 418.7, draw(ctx, x) {
    const dx = lerp(0, -70, sm(x.t / x.d)), grey = clamp((x.T - 412.0) / 1.2);
    ctx.save(); ctx.translate(dx, 0); ctx.scale(1.04, 1.04);
    datingPage(ctx, x.T, { state: 'full' });
    if (grey > 0) { ctx.save(); ctx.globalAlpha = grey * .82; ctx.fillStyle = '#978b78'; ctx.fillRect(0, 0, W, H); ctx.restore(); }
    // поле вопроса и вычёркивание
    ctx.save(); ctx.fillStyle = '#f4ead2'; ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.fillRect(360, 160, 1200, 120); ctx.strokeRect(360, 160, 1200, 120);
    ctx.font = `bold 62px ${F}`; ctx.fillStyle = INK; ctx.textAlign = 'center'; ctx.fillText('WHAT IS THIS SITE FOR?', 960, 243);
    const s = clamp((x.T - 411.3) / .6); ctx.strokeStyle = '#b03c24'; ctx.lineWidth = 16; ctx.lineCap = 'round'; if (s > 0) { ctx.beginPath(); ctx.moveTo(390, 222); ctx.lineTo(390 + 1140 * s, 214); ctx.stroke(); } ctx.restore();
    const u = after(x, 412.0, .3); if (u > 0) { ctx.save(); ctx.globalAlpha = u; ctx.translate(960, 380); ctx.scale(.8 + .2 * u, .8 + .2 * u); ctx.fillStyle = '#b03c24'; ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.beginPath(); ctx.roundRect(-240, -55, 480, 110, 12); ctx.fill(); ctx.stroke();
      ctx.font = `bold 66px ${F}`; ctx.fillStyle = '#fff0cc'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('UPLOAD', 0, 4); ctx.restore(); }
    const tiles = [[415.2, 'CAT', '#c8a070', 0], [416.1, 'WEDDING', '#d8a8b0', 1], [417.3, 'ZOO', '#a8c08a', 2]];
    tiles.forEach(([T0, lab, col, i]) => { const k = E.outBack(clamp((x.T - T0) / .35)); if (x.T < T0) return; const X = 300 + i * 470, Y = 520;
      ctx.save(); ctx.translate(X + 200, Y + 150); ctx.scale(k, k); ctx.translate(-200, -150); ctx.fillStyle = '#221c1a'; ctx.fillRect(-10, -10, 420, 320); ctx.fillStyle = col; ctx.fillRect(0, 0, 400, 225);
      ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.lineJoin = 'round';
      if (i === 0) { ctx.fillStyle = '#6e6660'; ctx.beginPath(); ctx.ellipse(200, 130, 80, 66, 0, 0, TAU); ctx.fill(); ctx.stroke(); for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(200 + sd * 30, 78); ctx.lineTo(200 + sd * 70, 30); ctx.lineTo(200 + sd * 76, 96); ctx.closePath(); ctx.fill(); ctx.stroke(); }
        ctx.fillStyle = '#e8d87a'; for (const sd of [-1, 1]) { ctx.beginPath(); ctx.ellipse(200 + sd * 30, 124, 13, 16, 0, 0, TAU); ctx.fill(); ctx.stroke(); } }
      else if (i === 1) { ctx.fillStyle = '#c4384e'; ctx.beginPath(); ctx.moveTo(200, 180); ctx.bezierCurveTo(110, 120, 140, 40, 200, 85); ctx.bezierCurveTo(260, 40, 290, 120, 200, 180); ctx.fill(); ctx.stroke(); }
      else { ctx.fillStyle = '#8a8a8e'; ctx.beginPath(); ctx.ellipse(210, 120, 100, 66, 0, 0, TAU); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(115, 110); ctx.quadraticCurveTo(80, 160, 100, 210); ctx.lineWidth = 26; ctx.stroke(); ctx.lineWidth = 14; ctx.strokeStyle = '#8a8a8e'; ctx.stroke(); }
      ctx.font = `bold 44px ${F}`; ctx.fillStyle = '#ffd28a'; ctx.textAlign = 'center'; ctx.fillText(lab, 200, 284); ctx.restore(); });
    ctx.restore(); } },
  // №100 гараж/mid: медленный наезд на Карима (BUT); 7:01.1 Карим поворачивается к рюкзаку у двери
  { n: 100, a: 418.7, b: 422.4, draw(ctx, x) {
    const v = view(G, 'mid', { cx: 900, cy: 590, k: 1.32 }, x.t / x.d), c = C3(), tu = sm((x.T - 420.9) / .5);
    drawLoc(ctx, G, v, x, { cast: [sit(G, c.chad, 'L', { facing: 1, look: [.5, .3], keys: K('calm'), seed: 3 }), sit(G, c.steve, 'C', { facing: 1, look: [.5, .4], keys: K('calm'), seed: 7 }),
      sit(G, c.javed, 'R', { facing: tu > .5 ? -1 : 1, look: [lerp(.5, -.8, tu), .15], keys: [[0, 'calm'], [421.3, 'sad']], seed: 11 })],
      items: [...garageItems(v, x.T), doorOpening(v, 0), doorLeaf(v, 0), packOnHook(v)], over: lamp(v, x.T) }); } },
  // №101 гараж/left: Карим в проёме застёгивает рюкзак (тилт вниз); 7:05.7 конверт STANFORD в руке
  { n: 101, a: 422.4, b: 427.0, draw(ctx, x) {
    const v = view(G, { cx: 500, cy: 470, k: 1.45 }, { cx: 500, cy: 590, k: 1.45 }, x.t / x.d), c = C3(), zip = clamp((x.T - 422.8) / 2.2), env = sm((x.T - 425.4) / .4);
    drawLoc(ctx, G, v, x, { cast: [standAt(c.javedPack, [190, 1075], .9, { facing: 1, look: [.3, .35], keys: [[0, 'calm'], [425.9, 'sad']], seed: 11,
      L: { k: 1, fig: [lerp(-150, -90, Math.sin(zip * 9) * .5 + .5), lerp(-470, -520, zip)] },
      R: env > 0 ? { k: 1, fig: [lerp(-120, 190, env), lerp(-420, -520, env)] } : { k: 1, fig: [lerp(-40, -60, Math.sin(zip * 9) * .5 + .5), -480] },
      heldR: env > .3 ? stanfordEnv : null })],
      items: [...garageItems(v, x.T), doorOpening(v, 1), doorLeaf(v, 1)], over: lamp(v, x.T) });
    cap(ctx, x, 425.7, 'STANFORD', 'low'); } },
  // №102 шаблон pie: сектор Карима сжимается; 7:09.4
  { n: 102, a: 427.0, b: 430.8, draw(ctx, x) { zoomed(ctx, lerp(1, 1.1, sm(x.t / x.d)), 760, 570, () => sharesPie(ctx, x.T, { k: sm((x.T - 428.9) / 1.0) })); } },
  // №103 ПРЕДСТАВИМ гараж/right: Стив встаёт со стаканом, ставит его (7:11.8); вип-пан на Карима у двери (7:12.9); 7:14.2 Карим улыбается. Рты: STEVE, JAWED
  { n: 103, a: 430.8, b: 435.0, draw(ctx, x) {
    const tw = ev(x, 432.9), u = clamp((x.t - tw + .16) / .32), uu = E.inOutExpo(u), c = C3(), put = sm((x.T - 431.4) / .45);
    const VA = { cx: 1000, cy: 590, k: 1.45 }, VB = { cx: 420, cy: 590, k: 1.45 };
    const draw = () => { const v = scaleV({ cx: lerp(VA.cx, VB.cx, uu), cy: VA.cy, k: VA.k }, 1);
      drawLoc(ctx, G, v, x, { cast: [
        standAt(c.steve, [1010, 1075], .9, { facing: -1, look: [-.6, .1], keys: K('worried'), seed: 7, sp: 'STEVE', R: put < 1 ? { k: 1, fig: [lerp(130, 230, put), lerp(-430, -300, put)] } : { k: 0 }, heldR: put < 1 ? cappuccino() : null }),
        standAt(c.javedPack, [190, 1075], .9, { facing: 1, look: [.6, .05], keys: [[0, 'calm'], [434.2, 'smile']], seed: 11, sp: 'JAWED' })],
        items: [...garageItems(v, x.T, { noCup: true }), doorOpening(v, 1), doorLeaf(v, 1), ...(put >= 1 ? [onTable(G, v, [1150, GY + 30], (cc, X, Y, k) => cup(cc, X, Y, k * .9, { t: x.T }))] : [])], over: lamp(v, x.T) }); };
    draw();
    if (u > 0 && u < 1) { const s = Math.sin(Math.PI * u); ctx.save(); ctx.globalAlpha = .35 * s; ctx.filter = `blur(${18 * s}px)`; ctx.drawImage(ctx.canvas, 0, 0); ctx.restore(); }
    reFrame(ctx, x); } },
  // №104 ПРЕДСТАВИМ гараж/mid: Чад разводит руками — «огромное»; 7:16.1 руки шире головы. Рот: CHAD
  { n: 104, a: 435.0, b: 437.3, draw(ctx, x) {
    const v = view(G, { cx: 760, cy: 600, k: 1.4 }, { cx: 760, cy: 580, k: 1.55 }, x.t / x.d), c = C3(), sp = sm((x.T - 435.6) / .5);
    drawLoc(ctx, G, v, x, { cast: [{ ...standAt(c.chad, [760, 1075], .9, { facing: 1, look: [.35, -.1], keys: [[0, 'calm'], [436.0, 'surprised']], seed: 3, sp: 'CHAD',
      L: { k: 1, fig: [lerp(-140, -400, sp), lerp(-380, -640, sp)] }, R: { k: 1, fig: [lerp(140, 400, sp), lerp(-380, -640, sp)] } }), at: [760, 1075], fs: .9 }],
      items: garageItems(v, x.T), over: lamp(v, x.T) });
    reFrame(ctx, x); } },
  // №105 ПРЕДСТАВИМ гараж/wide: Карим уходит влево, дверь закрывается (7:18.5 — в проёме пусто). Рот: JAWED
  { n: 105, a: 437.3, b: 439.9, draw(ctx, x) {
    const v = view(G, { cx: 760, cy: 560, k: 1.2 }, { cx: 700, cy: 560, k: 1.12 }, x.t / x.d), c = C3();
    const w = walkLine(x.t, { C: c.javedPack, from: [560, 1075], to: [190, 1075], t0: 0, t1: 1.0, fs: .9, view: 'threeQuarter', facing: -1 });
    const door = 1 - sm((x.T - 438.0) / .5);   // FIX_1: створка закрывается 7:18.0–7:18.5, Карим за ней
    drawLoc(ctx, G, v, x, { cast: [sit(G, c.chad, 'L', { facing: -1, look: [-.7, .1], keys: K('sad'), seed: 3 }), sit(G, c.steve, 'C', { facing: -1, look: [-.8, .1], keys: K('sad'), seed: 7 }),
      ...(x.T < 438.5 ? [{ ...w, ...(x.t > 1.0 ? { view: 'back' } : {}), C: c.javedPack, keys: K('smile'), sp: 'JAWED', seed: 11, look: [-.4, 0] }] : [])],
      items: [...garageItems(v, x.T), doorOpening(v, door), doorLeaf(v, door)], over: (cc) => { garageLamp(cc, v, x.T); } });
    // дверной свет на полу слева: клин сужается, к 7:18.5 погас
    const A = toS(v, [0, 760]), B = toS(v, [0, 1080]); if (door > 0) { ctx.save(); ctx.globalCompositeOperation = 'screen'; const wd = 360 * door * v.k + 2, g = ctx.createLinearGradient(A[0], 0, A[0] + wd, 0);
      g.addColorStop(0, `rgba(255,226,170,${.45 * door})`); g.addColorStop(1, 'rgba(255,226,170,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(A[0], A[1]); ctx.lineTo(A[0] + wd * .3, A[1]); ctx.lineTo(A[0] + wd, B[1]); ctx.lineTo(A[0], B[1]); ctx.closePath(); ctx.fill(); ctx.restore(); }
    reFrame(ctx, x); } },
];
