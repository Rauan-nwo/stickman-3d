// L007 stage_A/beat03 — бит 3 «механика за 60 секунд», строки 44–57, планы 3.01–3.21 по ../../storyboard.md. Длина = beat03.wav (84.5 с). Реплик героев нет.
// Таймер «60» в правом верхнем углу (OVER) с «sixty seconds» (2.28) до нуля в 3.21.
import { E, clamp, lerp, W, H, toS, plate, glowSpot, person, CH, PR, INK, SLEEVE, fatArms, gildedShade, TAU, PAL, sm, V, lerpV, cam, view, ramp, inW, priceBoard,
  vignette, flash, thud, zoomAll, cap, IM, assets, bg, blurBg, stand, handIn, deskBg, boardBg, goldRoom, CROWD, waveStd, BOARD, Cbr, BROKER_SLEEVE, Cg, grantRoom, smoke, makeFilm, glint } from '../lib.js';

const DUR = 84.5;
const X = k => CH.extra(k);
const Xa = X('monocle'), Xb = X('partner'), Xsent = X('sentry'), Xport = X('porterman'), Cbout = CH.boutwell();
const BR = (T, o) => ({ fs: .5, view: 'threeQuarter', facing: 1, shadow: true, light: [-1, -.6], seed: 5, legs: '#3a322a', ...o });
const coinHeld = (c, P, s) => PR.coin(c, P[0], P[1] - 20 * s, s * .45, { rot: .05 });
const billHeld = (c, P, s) => { c.save(); c.translate(P[0], P[1] - 10 * s); c.rotate(-.2); PR.greenbacks(c, 0, 0, s * .18, { n: 1 }); c.restore(); };
const sh = C => C.spec.rig.sh[0][1];

// ---- таймер «60»
function timer(ctx, T) { const a = ramp(T, 2.28, .3) * (1 - ramp(T, 84.05, .35)); if (a <= 0) return; const sec = 60 * (1 - clamp((T - 2.28) / (84.0 - 2.28)));
  ctx.save(); ctx.globalAlpha = a; PR.timer60(ctx, 190, 200, 78, { sec: Math.ceil(sec - 1e-6), text: String(Math.ceil(sec - 1e-6)) }); ctx.restore(); }

// ---- 3.01 (0–5.70) пустой зал, монета в поднятой руке брокера, табло пустое; отъезд
const EMPTY = { mode: 'word', word: '—' };
function s301(ctx, t, T) { const v = cam(T, 0, 5.7, V(960, 680, 1.5), V(960, 580, 1.15)); const up = 1 - sm(T, 4.6, 5.4);
  goldRoom(ctx, t, v, { T, board: EMPTY, clock: 10.5, cr: null, mid: (c, vv) => stand(c, vv, T, Cbr, BR(T, { at: [960, 1000], look: [.1, -.6], eyes: 'rest',
    R: { k: 1, fig: [110, lerp(sh(Cbr) + 250, sh(Cbr) - 260, up)] }, held: 1, heldDraw: coinHeld }), BROKER_SLEEVE) });
  vignette(ctx); }
// ---- 3.02 (5.70–10.45) у перил: гринбек ложится в левую руку; монета и бумажка на двух ладонях; подпись GREENBACK
function s302(ctx, t, T) { const v = cam(T, 5.7, 10.45, V(960, 690, 1.4), V(960, 660, 1.55)); const fall = clamp((T - 6.4) / .8);
  goldRoom(ctx, t, v, { T, board: EMPTY, clock: 10.5, cr: null, mid: (c, vv) => {
    const r = stand(c, vv, T, Cbr, BR(T, { at: [960, 1000], look: T > 7.2 ? [-.6, .5] : [0, -.4], eyes: 'rest',
      L: { k: 1, fig: [-170, sh(Cbr) + 170] }, R: { k: 1, fig: [170, sh(Cbr) + 170] }, held: 1, heldDraw: coinHeld }), BROKER_SLEEVE);
    if (fall < 1) { c.save(); c.translate(r.hl[0] + Math.sin(T * 6) * 30 * (1 - fall), lerp(-100, r.hl[1] - 20, fall)); c.rotate(Math.sin(T * 5) * .5 * (1 - fall)); PR.greenbacks(c, 0, 0, .18 * vv.k, { n: 1 }); c.restore(); }
    else billHeld(c, r.hl, r.s); } });
  vignette(ctx); cap(ctx, T, 'GREENBACK', 9.5); }
// ---- 3.03 (10.45–13.30) окошко кассы: брокер суёт гринбек — заслонка падает на «gold» (11.54)
function s303(ctx, t, T) { ctx.save(); thud(ctx, T, [11.54]); deskBg(ctx, 900); const shut = sm(T, 11.3, 11.56);
  const push = sm(T, 10.5, 11.2), pull = sm(T, 11.7, 12.3);
  PR.cashWindow(ctx, 960, 520, 1.05, { shut });
  handIn(ctx, T, Cbr, BROKER_SLEEVE, { hand: 'L', facing: -1, fs: 1.3, target: [lerp(1500, 1060, push) + 300 * pull, lerp(720, 600, push) + 80 * pull], heldDraw: (c, P, s) => { c.save(); c.translate(P[0] - 60, P[1] - 20); c.rotate(-.1); PR.greenbacks(c, 0, 0, .35, { n: 1 }); c.restore(); } });
  ctx.restore(); vignette(ctx, .4); }
// ---- 3.04 (13.30–17.30) доска: слева бумажки, справа монета, мелом «?»; над ними «GOLD» и пустое окно цены
function billStack(ctx, x, y, n, s = 1) { for (let i = 0; i < n; i++) { ctx.save(); ctx.translate(x + (i % 2) * 6, y - i * 22 * s); ctx.fillStyle = 'rgba(244,230,192,.14)'; ctx.fillRect(-130 * s, -14 * s, 260 * s, 28 * s); ctx.strokeStyle = 'rgba(244,230,192,.9)'; ctx.lineWidth = 5; ctx.strokeRect(-130 * s, -14 * s, 260 * s, 28 * s); ctx.restore(); } }
function coinStack(ctx, x, y, n, s = 1) { for (let i = 0; i < n; i++) { ctx.beginPath(); ctx.ellipse(x, y - i * 20 * s, 90 * s, 22 * s, 0, 0, TAU); ctx.fillStyle = 'rgba(216,178,90,.35)'; ctx.fill(); ctx.strokeStyle = 'rgba(244,230,192,.9)'; ctx.lineWidth = 5; ctx.stroke(); } }
function s304(ctx, t, T) { boardBg(ctx); ctx.save(); zoomAll(ctx, lerp(1, 1.25, sm(T, 15.3, 17.3)), 960, 330);
  PR.brassBoard(ctx, 150, 110, 1620, 860, {});
  billStack(ctx, 480, 800, 8); PR.chalkText(ctx, 'PAPER', 480, 880, 40, {}); coinStack(ctx, 1440, 800, 1, 1.3); PR.chalkText(ctx, 'GOLD', 1440, 880, 40, {});
  PR.chalkText(ctx, '?', 960, 700, 200, { u: ramp(T, 13.6, .6) });
  PR.chalkText(ctx, 'GOLD', 960, 260, 70, { u: ramp(T, 14.2, .5) }); if (T > 14.6) PR.nodePlate(ctx, 960, 380, 320, 120, '  ', { hi: true });
  ctx.restore(); vignette(ctx, .3); }
// ---- 3.05 (17.30–22.70) табло перекидывается на 132 на «one thirty-two»; брокер запрокидывает голову; плашка AUGUST 1869
const FLIP = 21.89;
function s305(ctx, t, T) { const v = cam(T, 17.3, 22.7, V(960, 620, 1.15), V(960, 470, 1.45)); const up = sm(T, 20.6, 21.2);
  goldRoom(ctx, t, v, { T, board: T < FLIP ? EMPTY : { v: 132, at: FLIP }, clock: 10.6, cr: null, mid: (c, vv) => stand(c, vv, T, Cbr, BR(T, { at: [960, 1000], look: [0, lerp(.2, -1, up)], tilt: -.08 * up, eyes: up > .5 ? 'wide' : 'rest',
    L: { k: 1, fig: [-110, sh(Cbr) + 260] }, R: { k: 1, fig: [110, sh(Cbr) + 260] } }), BROKER_SLEEVE) });
  vignette(ctx); cap(ctx, T, 'AUGUST 1869', 17.5, 21.4); }
// ---- 3.06 (22.70–28.50) латунные весы: $132 PAPER слева опускается; на «buys» справа $100 GOLD — выравниваются; «=» на «gold»
function s306(ctx, t, T) { boardBg(ctx); ctx.save(); thud(ctx, T, [26.76]); zoomAll(ctx, lerp(1, 1.08, sm(T, 22.7, 28.5)));
  PR.brassBoard(ctx, 150, 110, 1620, 860, {});
  const down = sm(T, 23.2, 24.2), lev = sm(T, 25.5, 26.3), tilt = -down * (1 - lev);
  PR.balanceScales(ctx, 960, 470, .95, { tilt, left: T > 23.7 ? '$132 PAPER' : ' ', right: T > 25.54 ? '$100 GOLD' : ' ', mid: T > 26.76 ? '=' : undefined });
  ctx.restore(); flash(ctx, .25 * Math.max(0, 1 - Math.abs(T - 26.8) / .2)); vignette(ctx, .3); }
// ---- 3.07 (28.50–32.30) брокер обходит круг перил и возвращается: вся площадка — этот круг
function s307(ctx, t, T) { const v = cam(T, 28.5, 32.3, V(960, 640, 1.25), V(960, 690, 1.45)); const u = sm(T, 28.9, 31.7), th = (u < .5 ? -1.25 + 2.5 * u * 2 : 1.25 - 2.5 * (u - .5) * 2);
  const x = 960 - 380 * Math.sin(th), y = 900 + 110 * Math.cos(th), behind = false;
  goldRoom(ctx, t, v, { T, board: { v: 132 }, clock: 10.6, cr: null, mid: (c, vv) => { c.save(); if (behind) c.globalAlpha = .85;
    stand(c, vv, T, Cbr, BR(T, { at: [x, y], fs: .5 * (1 + .12 * Math.cos(th)), view: Math.abs(Math.cos(th)) > .7 ? (Math.cos(th) > 0 ? 'threeQuarter' : 'back') : 'side', facing: Math.cos(th) > 0 ? -1 : 1, walk: u > 0 && u < 1 ? T * 2 : undefined }), BROKER_SLEEVE); c.restore();
    c.save(); view(c, vv); c.strokeStyle = `rgba(255,230,160,${.5 * Math.sin(Math.PI * clamp((T - 31.2) / 1))})`; c.lineWidth = 8; c.beginPath(); c.ellipse(960, 800, 300, 120, 0, 0, TAU); c.stroke(); c.restore(); } });
  vignette(ctx); }
// ---- 3.08 (32.30–34.90) пустые ладони; второй даёт монету на нитке; он отдаёт её третьему — нитка тянется через всех троих
function s308(ctx, t, T) { const v = cam(T, 32.3, 34.9, V(820, 680, 1.4), V(1100, 680, 1.4)); const pass = sm(T, 33.6, 34.2), give = sm(T, 33.0, 33.4);
  goldRoom(ctx, t, v, { T, board: { v: 132 }, clock: 10.6, cr: null, mid: (c, vv) => {
    const ra = stand(c, vv, T, Xa, BR(T, { at: [700, 990], facing: 1, R: { k: 1, fig: [180, sh(Xa) + 160] } }), SLEEVE.monocle);
    const rb = stand(c, vv, T, Cbr, BR(T, { at: [960, 1000], facing: 1, look: [.4, .2], L: { k: 1, fig: [-170, sh(Cbr) + (T < 33 ? 120 : 170)] }, R: { k: 1, fig: [170, sh(Cbr) + (T < 33 ? 120 : 170)] } }), BROKER_SLEEVE);
    const rc = stand(c, vv, T, Xb, BR(T, { at: [1230, 990], facing: -1, L: { k: 1, fig: [-180, sh(Xb) + 160] } }), SLEEVE.partner);
    const P = give < 1 ? [lerp(ra.hr[0], rb.hl[0], give), lerp(ra.hr[1], rb.hl[1], give)] : pass < 1 ? [lerp(rb.hr[0], rc.hl[0], pass), lerp(rb.hr[1], rc.hl[1], pass)] : rc.hl;
    c.save(); c.strokeStyle = 'rgba(240,230,210,.9)'; c.lineWidth = 3; c.beginPath(); c.moveTo(...ra.hr); if (give > .5) c.lineTo(...rb.hl); if (pass > .2) c.lineTo(...rb.hr); c.lineTo(P[0], P[1]); c.stroke(); c.restore();
    PR.coinOnThread(c, P[0], P[1], .3 * vv.k, T); } });
  vignette(ctx); }
// ---- доска «два столбика» (3.09, 3.13, 3.14, 3.19)
function columns(ctx, T, o) { PR.twoColumns(ctx, 150, 110, 1620, 860, { la: 'CLAIMS', lb: 'GOLD IN TOWN', a: o.a, b: o.b ?? .34, mult: o.mult, block: o.block, u: 1 }); }
function s309(ctx, t, T) { boardBg(ctx); const u = sm(T, 35.4, 38.6); ctx.save(); zoomAll(ctx, 1.12, 960, lerp(700, 420, u));
  columns(ctx, T, { a: lerp(.12, .5, u), b: .34 }); ctx.restore();
  for (let i = 0; i < 3; i++) { const ti = 35.0 + i * .5; if (T > ti && T < ti + .5) handIn(ctx, T, Cg, '#2a2224', { hand: 'L', facing: -1, fs: 1.3, target: [700, 860 - 60 * i], heldDraw: (c, P, s) => { c.fillStyle = '#efe2c2'; c.fillRect(P[0] - 60, P[1] - 30, 120, 40); c.strokeStyle = INK; c.lineWidth = 3; c.strokeRect(P[0] - 60, P[1] - 30, 120, 40); } }); }
  vignette(ctx, .3); }
// ---- 3.10 (39.00–41.60) очередь брокеров с оборванными нитками у закрытой двери; за стеклом неподвижный сидящий силуэт
function doorGlass(ctx, T) { ctx.save(); ctx.beginPath(); ctx.roundRect(850, 230, 224, 294, 16); ctx.clip();
  const g = ctx.createRadialGradient(1010, 360, 10, 1010, 360, 220); g.addColorStop(0, 'rgba(255,214,140,.78)'); g.addColorStop(1, 'rgba(200,140,80,.25)'); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = g; ctx.fillRect(850, 230, 224, 294); ctx.globalCompositeOperation = 'source-over';
  ctx.filter = 'blur(7px)'; ctx.fillStyle = 'rgba(40,22,14,.78)'; ctx.beginPath(); ctx.ellipse(930, 372, 42, 48, 0, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.ellipse(938, 420, 34, 30, 0, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.moveTo(850, 540); ctx.quadraticCurveTo(862, 440, 930, 436); ctx.quadraticCurveTo(1000, 440, 1012, 540); ctx.closePath(); ctx.fill(); ctx.restore(); }
function s310(ctx, t, T) { const v = V(962, 560, 1.3); bg(ctx, 'door', v); ctx.save(); view(ctx, v); doorGlass(ctx, T);
  [[640, 1000, .95, 'top'], [820, 1020, 1.0, 'bowler'], [1110, 1020, 1.0, 'top'], [1290, 1000, .95, 'none'], [1460, 990, .92, 'bowler']].forEach(([x, y, s, hat], i) => {
    const xx = x + Math.sin(T * .7 + i) * 3; CH.crowdFig(ctx, xx, y, s, { hat, prof: 0, haze: 0, hk: .95 + i * .02, wk: 1, arm: .25, armSide: i % 2 ? 1 : -1, rim: 'rgba(255,214,150,.55)' });
    // ревью: нитка — тонкая бечёвка из кисти с обрывком-кисточкой (не «рука-палка»)
    const hx = xx + (i % 2 ? 1 : -1) * 67.5 * s, hy = y - 242 * s * (.95 + i * .02); ctx.strokeStyle = 'rgba(150,110,70,.9)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(hx, hy); ctx.quadraticCurveTo(hx + 14, hy + 40, hx + 4 + Math.sin(T * 2 + i) * 6, hy + 80); ctx.stroke();
    ctx.lineWidth = 1.5; for (const d of [-4, 0, 4]) { ctx.beginPath(); ctx.moveTo(hx + 4 + Math.sin(T * 2 + i) * 6, hy + 80); ctx.lineTo(hx + 4 + d + Math.sin(T * 2 + i) * 6, hy + 90); ctx.stroke(); } });
  ctx.restore(); vignette(ctx, .4); }
// ---- 3.11 (41.60–42.85) на табло вместо цены слово CORNER; брокер вздрагивает; удар камеры
function s311(ctx, t, T) { const v = V(960, 560, 1.2); const jump = Math.max(0, 1 - Math.abs(T - 42.15) / .25);
  ctx.save(); thud(ctx, T, [42.03], 18);
  goldRoom(ctx, t, v, { T, board: T < 42.03 ? { v: 132 } : { mode: 'word', word: 'CORNER' }, clock: 10.6, cr: null, mid: (c, vv) => stand(c, vv, T, Cbr, BR(T, { at: [960, 1000 - 30 * jump], look: [0, -.8], eyes: T > 42.03 ? 'wide' : 'rest', brows: T > 42.03 ? [20, .3] : undefined,
    L: { k: 1, fig: [-180, sh(Cbr) + 60 * (1 - jump) + 60] }, R: { k: 1, fig: [180, sh(Cbr) + 60 * (1 - jump) + 60] } }), BROKER_SLEEVE) });
  ctx.restore(); flash(ctx, .3 * Math.max(0, 1 - (T - 42.03) / .2) * (T > 42.03 ? 1 : 0)); vignette(ctx); }
// ---- 3.12 (42.85–47.40) «Imagine:» — зонты; проезд вдоль очереди
function s312(ctx, t, T) { boardBg(ctx); ctx.save(); zoomAll(ctx, 1.1, lerp(760, 1180, sm(T, 42.9, 47.4)), 560); PR.umbrellaAnalogy(ctx, T - 42.85, {}); ctx.restore(); vignette(ctx, .3); }
// ---- 3.13 (47.40–51.30) стопка расписок растёт со счётчиком и встаёт на «$50–60 MILLION · CLAIMS» на «million» (50.38)
function s313(ctx, t, T) { boardBg(ctx); const u = sm(T, 47.6, 50.38); ctx.save(); thud(ctx, T, [50.38]); zoomAll(ctx, lerp(1.04, 1.12, u), 960, lerp(700, 480, u));
  columns(ctx, T, { a: lerp(.5, 1, u), b: .34 });
  const n = Math.round(lerp(4, 55, u)); PR.nodePlate(ctx, 640, 200, 620, 90, T < 50.38 ? `$${n},000,000` : '$50–60 MILLION · CLAIMS', { hi: T > 50.38 });
  ctx.restore(); vignette(ctx, .3); }
// ---- 3.14 (51.30–56.00) брокер перед доской: столбик втрое ниже, скобка ×3; брокер задирает голову, роняет монету — она катится
function s314(ctx, t, T) { boardBg(ctx); ctx.save(); zoomAll(ctx, .98);
  columns(ctx, T, { a: 1, b: .34, mult: T > 51.92 ? '×3' : undefined }); ctx.restore();
  ctx.fillStyle = '#2a140c'; ctx.fillRect(0, 980, W, 100); ctx.fillStyle = INK; ctx.fillRect(0, 978, W, 4);
  const drop = T - 54.4, v = V(960, 540, 1), up = sm(T, 52.3, 53.0);
  stand(ctx, v, T, Cbr, BR(T, { at: [1700, 1250], fs: .95, view: 'threeQuarter', facing: -1, look: [-.4, lerp(.1, -1, up)], tilt: .06 * up, eyes: up > .5 ? 'wide' : 'rest', brows: up > .5 ? [14, .3] : undefined,
    R: { k: 1, fig: [150, sh(Cbr) + (drop > 0 ? 300 : 180)] }, held: drop > 0 ? undefined : 1, heldDraw: coinHeld }), BROKER_SLEEVE);
  if (drop > 0) { const x = 1480 - drop * 380, y = drop < .35 ? lerp(960, 1040, (drop / .35) ** 2) : 1040 - Math.abs(Math.sin(drop * 9)) * 18 * Math.exp(-drop * 3); PR.coin(ctx, x, y, .3, { rot: .25 + drop * .4 }); }
  vignette(ctx, .35); }
// ---- 3.15 (56.00–60.80) зал с толпой: пятно на одном цилиндре → на весь зал (титр I. THE MARK не повторяем — был в сцене 1)
const FOOL = CROWD.find(c => c.plane === 1 && c.hat === 'top' && c.x > 600 && c.x < 1300) || CROWD[0];
function s315(ctx, t, T) { const v = cam(T, 56.0, 60.8, V(960, 600, 1.3), V(960, 560, 1.12));
  goldRoom(ctx, t, v, { T, board: { v: 132 }, clock: 10.7, cr: { wave: (c, tt) => waveStd(c, tt) * .5 * sm(tt, 58.9, 59.6) } });
  const spot = ramp(T, 57.6, .4), wide = sm(T, 58.9, 59.8); const P = toS(v, [FOOL.x, FOOL.y - 300 * FOOL.s]);
  if (spot > 0) { const R = lerp(140, 1600, wide); const g = ctx.createRadialGradient(P[0], P[1], R * .6, P[0], P[1], R); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(8,4,2,${.5 * spot * (1 - wide * .9)})`); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
  vignette(ctx);
}
// ---- Sub-Treasury (3.16–3.18, 3.20)
function s316(ctx, t, T) { const v = cam(T, 60.8, 64.9, V(1000, 580, 1.08), V(1180, 560, 1.3)); bg(ctx, 'sub', v); const u = (T - 60.8) / 4.1;
  stand(ctx, v, T, Xsent, { at: [lerp(1080, 1700, u), 900], fs: .56, view: 'side', facing: 1, walk: T * 1.2, shadow: true }, SLEEVE.sentry);
  vignette(ctx, .35, '10,14,24'); }
function s317(ctx, t, T) { const v = V(1280, 400, 1.5); bg(ctx, 'sub', v); const f = sm(T, 66.7, 67.1), P = toS(v, [1440, 262]);
  ctx.save(); ctx.translate(P[0], P[1]); ctx.scale(1, Math.max(.05, Math.abs(Math.cos(Math.PI * f)))); PR.grilleTag(ctx, 0, 0, .5, f < .5 ? ' ' : 'U.S. TREASURY · $100,000,000'); ctx.restore();
  vignette(ctx, .35, '10,14,24'); }
function s318(ctx, t, T) { const v = cam(T, 68.7, 72.1, V(1120, 600, 1.2), V(1060, 600, 1.2)); bg(ctx, 'sub', v);
  const open = sm(T, 69.0, 69.6), cart = sm(T, 69.6, 72.0);
  stand(ctx, v, T, Xport, { at: [lerp(1560, 1100, cart) + 200, 975], fs: .58, view: 'side', facing: -1, walk: cart > 0 && cart < 1 ? T * 1.3 : undefined, shadow: true, L: { k: 1, to: [lerp(1560, 1100, cart) + 70, 880] }, R: { k: 1, to: [lerp(1560, 1100, cart) + 90, 890] } }, SLEEVE.porterman);
  PR.bullionCart(ctx, ...toS(v, [lerp(1560, 1100, cart), 980]), .4 * v.k, { n: 6 });
  stand(ctx, v, T, Cbout, { at: [1330, 960], fs: .58, view: 'back', facing: 1, shadow: true, held: 0, heldDraw: PR.folder(-.6), L: { k: 1, fig: [-120, sh(Cbout) + 140] },
    R: { k: 1, to: open < 1 ? [1430, 640] : [1400, 700] } }, SLEEVE.boutwell);
  vignette(ctx, .35, '10,14,24'); cap(ctx, T, 'GEORGE BOUTWELL · SECRETARY OF THE TREASURY', 69.4); }
function s320(ctx, t, T) { const v = V(1230, 600, 1.4); bg(ctx, 'sub', v);
  PR.bullionCart(ctx, ...toS(v, [1030, 990]), .4 * v.k, { n: 0 });
  const turn = Math.min(sm(T, 76.0, 79.2) * .6, .6);
  stand(ctx, v, T, Cbout, { at: [1330, 1000], fs: .6, view: 'back', facing: 1, shadow: true, held: 0, heldDraw: PR.folder(-.6), L: { k: 1, fig: [-120, sh(Cbout) + 140] }, R: { k: 1, to: [1428, 612] }, tilt: T > 79.3 ? .03 : 0 }, SLEEVE.boutwell);
  const K = toS(v, [1440, 600]); PR.bigKey(ctx, K[0] + 40, K[1], .22 * v.k, { rot: Math.PI + turn });
  vignette(ctx, .35, '10,14,24'); }
// ---- 3.19 (72.10–75.80) блок TREASURY с грохотом выше стопки расписок; слово CORNER зачёркнуто на «dead»
function s319(ctx, t, T) { boardBg(ctx); ctx.save(); thud(ctx, T, [72.5, 74.37], 16);
  columns(ctx, T, { a: 1, b: .34, block: T > 72.5 ? 'TREASURY' : undefined });
  PR.chalkText(ctx, 'CORNER', 960, 190, 70, {}); PR.chalkLine(ctx, [[790, 196], [1130, 184]], { u: sm(T, 74.2, 74.55), w: 10, red: true });
  ctx.restore(); flash(ctx, .2 * Math.max(0, 1 - Math.abs(T - 72.55) / .15)); vignette(ctx, .3); }
// ---- 3.21 (81.20–84.50) Грант со спины у окна, сигара, дым; таймер дощёлкивает до нуля и гаснет
function s321(ctx, t, T) { const v = cam(T, 81.2, 84.5, V(1150, 580, 1.2), V(1220, 560, 1.38)); grantRoom(ctx, t, T, v, { grant: { puff: sm(T, 82.4, 82.9) * (1 - sm(T, 83.4, 83.9)) } }); vignette(ctx, .34, '10,16,28'); }

export const SHOTS = [
  [0, 5.7, s301, '3.01'], [5.7, 10.45, s302, '3.02'], [10.45, 13.3, s303, '3.03'], [13.3, 17.3, s304, '3.04'], [17.3, 22.7, s305, '3.05'], [22.7, 28.5, s306, '3.06'], [28.5, 32.3, s307, '3.07'],
  [32.3, 34.9, s308, '3.08'], [34.9, 39.0, s309, '3.09'], [39.0, 41.6, s310, '3.10'], [41.6, 42.85, s311, '3.11'], [42.85, 47.4, s312, '3.12'], [47.4, 51.3, s313, '3.13'], [51.3, 56.0, s314, '3.14'],
  [56.0, 60.8, s315, '3.15'], [60.8, 64.9, s316, '3.16'], [64.9, 68.7, s317, '3.17'], [68.7, 72.1, s318, '3.18'], [72.1, 75.8, s319, '3.19'], [75.8, 81.2, s320, '3.20'], [81.2, DUR, s321, '3.21'],
].map(([a, b, fn, id]) => [a, b, (c, t, T) => { fn(c, t, T); timer(c, T); }, id]);
export default makeFilm(SHOTS, DUR, []);
