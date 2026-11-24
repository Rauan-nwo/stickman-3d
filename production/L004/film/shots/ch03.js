// film/shots/ch03.js — постановка гл. 3 «Miss #2: Nvidia» L004 (ведущий). Ключ — 'глава|начало текста', рисовальщик x => {...}; время — слова (W_).
// Локации: L06 совет Intel 2005 (intel.js), L09 чистая комната, L07 SIGGRAPH (event_hall), L02 магазин, L05 кухня, L17 биржа, L03 кабинет CEO
// (2017 — Боб Свон, день), L08 лофт OpenAI. 3D #102 — нативная сцена (clips3d/scenes3d.js). Всё из «КАПСА» события — в кадре (SKIP_PROPS).
import { W_ } from './common.js';
import { clamp, lerp, E, W, H, toS, camView, glowSpot, person, A, INK, RED, BLUE, NV, CREAM, FONT, MONO, hero, preload, scene, drift, off,
  pop, ez, drop, wob, txt, plaque, paper, paperFace, envelope, folder, noThanks, stampMark, stampStrike, stampTool, insideSticker, bigNum, coinAt, skipAll, armsOver, streak, hash01, neonK, intc } from './lib.js';
import { tickerBoard, monitors } from './ch00.js';
import * as IB from '../staging/intel.js';
import * as FAB from '../staging/intel_fab.js';
import * as EH from '../staging/event_hall.js';
import * as PC from '../staging/pcstore.js';
import * as KT from '../staging/kitchen.js';
import * as TR from '../staging/trading.js';
import * as CEO from '../staging/intel_ceo.js';
import * as OA from '../staging/openai17.js';
preload(IB, FAB, EH, PC, KT, TR, CEO, OA);

const C = { get OT() { return hero('otellini'); }, get BOARD() { return hero('intelBoard'); }, get BG0() { return hero('boardBg', 0); }, get BG3() { return hero('boardBg', 3); },
  get ENG() { return hero('intelEng'); }, get PHOTO() { return hero('photographer4'); }, get VIEW() { return hero('viewer'); }, get TRD() { return hero('trader'); }, get TRD2() { return hero('trader2'); },
  get SWAN() { return hero('swan'); }, get AIDE() { return hero('aide'); }, get SA() { return hero('staffA'); }, get S2() { return hero('staffB'); }, get SC() { return hero('staffC'); } };

// ---------- L06 совет Intel 2005: члены совета сидят за столом лицом к нам (сиденья ближе к столу — кисти на столешнице, armsOver) ----------
const SEATX = [525, 765, 1005, 1250, 1490], bSeat = i => ({ at: [SEATX[i], 634], fs: .5, pin: 'seat' });
const BOARDC = () => [C.BG0, C.BG3, C.BOARD, C.BG0, C.BG3];
export const member = (i, o = {}) => { const S = bSeat(i); return { C: BOARDC()[i], ...S, view: 'front', facing: 1, pose: { legs: [] }, keys: [[0, 'stone']], sp: i === 2 ? undefined : '', light: [0, -1], look: [0, .2], seed: i * 3 + 1,
  L: { k: 1, to: [S.at[0] - 50, 618] }, R: { k: 1, to: [S.at[0] + 50, 618] }, ...o }; };
const boardAll = (over = {}) => [0, 1, 2, 3, 4].map(i => member(i, over[i] || {}));
// флипчарт (плейт): верх-лево x, y, w×h; ножки до пола
const FLIP = { x: 1480, y: 430, w: 330, h: 250, floor: 950 };
function flipchart(c, v, draw) { const { x, y, w, h, floor } = FLIP, P = q => toS(v, q); c.save(); c.lineWidth = 7 * v.k; c.strokeStyle = '#2a2a30'; c.lineCap = 'round';
  for (const [a, b] of [[[x + 30, y + h], [x, floor]], [[x + w - 30, y + h], [x + w, floor]], [[x + w / 2, y + h], [x + w / 2, floor - 40]]]) { c.beginPath(); c.moveTo(...P(a)); c.lineTo(...P(b)); c.stroke(); }
  A.quad(c, v, [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], w, h, (q, ww, hh) => { q.fillStyle = '#f4f2ec'; q.fillRect(0, 0, ww, hh); q.lineWidth = 8; q.strokeStyle = '#4a4a52'; q.strokeRect(0, 0, ww, hh); if (draw) draw(q, ww, hh); }); c.restore(); }
// геймпад в кисти (2005): корпус на +x
const gamepad = q => { q.save(); q.rotate(-Math.PI / 2); q.fillStyle = '#2a2a32'; q.beginPath(); q.ellipse(-26, 10, 22, 26, 0, 0, 7); q.ellipse(26, 10, 22, 26, 0, 0, 7); q.fill(); q.beginPath(); q.roundRect(-36, -14, 72, 30, 12); q.fill();
  q.lineWidth = 2.4; q.strokeStyle = INK; q.stroke(); q.fillStyle = '#c8ccd4'; q.fillRect(-34, -4, 14, 4); q.fillRect(-29, -9, 4, 14); for (const [dx, dy, col] of [[24, -6, '#e83a3a'], [32, 0, '#3ae86a'], [16, 0, '#3a8ae8'], [24, 6, '#e8c04a']]) { q.fillStyle = col; q.beginPath(); q.arc(dx, dy, 3.4, 0, 7); q.fill(); } q.restore(); };
// фотоаппарат со вспышкой в кисти
const camera = q => { q.save(); q.rotate(-Math.PI / 2); q.fillStyle = '#1e1e24'; q.beginPath(); q.roundRect(-26, -18, 52, 34, 5); q.fill(); q.lineWidth = 2.2; q.strokeStyle = INK; q.stroke(); q.fillStyle = '#3a3a44'; q.beginPath(); q.arc(4, 0, 12, 0, 7); q.fill(); q.stroke(); q.fillStyle = '#d8d8e0'; q.fillRect(-22, -26, 18, 9); q.strokeRect(-22, -26, 18, 9); q.restore(); };
// вспышка фотоаппарата (экран)
const flashAt = (c, P, k, r = 160) => { if (k <= 0) return; c.save(); c.globalCompositeOperation = 'screen'; glowSpot(c, P[0], P[1], r, '255,255,240', .9 * k); glowSpot(c, P[0], P[1], r * .3, '255,255,255', k); c.restore(); };
const flashK = (t, t0) => (t < t0 ? 0 : t < t0 + .05 ? 1 : t < t0 + .1 ? .35 : 0);
// видеокарта (экран): центр, ширина, поворот, светится
export function gpuCard(c, P, w, a = 0, glow = 0, label = '') { const h = w * .42; c.save(); c.translate(P[0], P[1]); c.rotate(a); if (glow > 0) glowSpot(c, 0, 0, w * .9, '118,185,0', .5 * glow);
  c.fillStyle = '#26262c'; c.beginPath(); c.roundRect(-w / 2, -h / 2, w, h, h * .1); c.fill(); c.lineWidth = Math.max(2, w * .012); c.strokeStyle = INK; c.stroke();
  for (const fx of [-w * .22, w * .2]) { c.fillStyle = '#121216'; c.beginPath(); c.arc(fx, 0, h * .36, 0, 7); c.fill(); c.stroke(); c.fillStyle = glow > .2 ? NV : '#5a5a66'; c.beginPath(); c.arc(fx, 0, h * .1, 0, 7); c.fill(); }
  c.fillStyle = '#c9a54a'; c.fillRect(-w * .4, h / 2, w * .6, h * .1); if (label) txt(c, label, 0, -h * .62, h * .3, glow > .2 ? NV : CREAM, { stroke: h * .05 }); c.restore(); }

// ---------- L03 кабинет CEO 2017 (Свон, день): за столом ближе (как Отеллини), кисти на столешнице ----------
const SW_SEAT = { at: [970, 612], fs: .56, pin: 'seat' };
const swanDesk = (o = {}) => ({ C: C.SWAN, ...SW_SEAT, view: 'front', facing: 1, pose: { legs: [] }, keys: [[0, 'calm']], light: [.6, -.8], L: { k: 1, to: [885, 592] }, R: { k: 1, to: [1055, 592] }, ...o });
const deskPaper = (c, v, P, w, title, a = 0) => { const S = toS(v, P), ww = w * v.k; c.save(); c.translate(S[0], S[1]); c.scale(1, .42); c.rotate(a); paper(c, -ww / 2, -ww * .65, ww, ww * 1.3, (q, w2, h2) => { if (title) txt(q, title, w2 / 2, h2 * .14, h2 * .1, INK, { max: w2 * .9 }); q.fillStyle = 'rgba(40,40,50,.3)'; for (let i = 0; i < 5; i++) q.fillRect(w2 * .12, h2 * (.3 + i * .1), w2 * .7, 3); }); c.restore(); };
// корзина для бумаг у стола (плейт)
function bin(c, v, P, w) { const S = toS(v, P), ww = w * v.k, hh = ww * 1.1; c.save(); c.translate(S[0], S[1]); c.fillStyle = '#3a3a42'; c.beginPath(); c.moveTo(-ww / 2, -hh); c.lineTo(ww / 2, -hh); c.lineTo(ww * .4, 0); c.lineTo(-ww * .4, 0); c.closePath(); c.fill(); c.lineWidth = 3; c.strokeStyle = INK; c.stroke();
  c.fillStyle = '#1a1a20'; c.beginPath(); c.ellipse(0, -hh, ww / 2, ww * .12, 0, 0, 7); c.fill(); c.stroke(); c.restore(); }
// рамки на стене кабинета (экран): n — сколько висит, k — последняя появляется
function wallFrames(c, v, n, k, label = 'NO, THANKS', last = null) { const POS = [[1660, 140], [1760, 300], [1640, 330], [1800, 160]];
  for (let i = 0; i < n; i++) { const P = toS(v, POS[i]), u = i === n - 1 ? k : 1; if (u <= 0) continue; const w = 140 * v.k, h = 110 * v.k, y = P[1] - (1 - E.outBack(u)) * 40;
    c.save(); c.fillStyle = 'rgba(0,0,0,.4)'; c.fillRect(P[0] - w / 2 + 6, y - h / 2 + 8, w, h); c.fillStyle = '#c9a54a'; c.fillRect(P[0] - w / 2, y - h / 2, w, h); c.lineWidth = 3; c.strokeStyle = INK; c.strokeRect(P[0] - w / 2, y - h / 2, w, h);
    c.fillStyle = '#f4efe2'; c.fillRect(P[0] - w * .42, y - h * .4, w * .84, h * .8); const tx = last && i === n - 1 ? last : null;
    if (tx) txt(c, tx, P[0], y, h * .16, INK, { max: w * .78 }); else { c.fillStyle = 'rgba(40,40,50,.3)'; for (let j = 0; j < 4; j++) c.fillRect(P[0] - w * .32, y - h * .26 + j * h * .12, w * .64, 2); noThanks(c, [P[0], y + h * .08], w * .7, 1, -.15); } c.restore(); } }

export const SHOTS = {
  // #86 СРЕДНИЙ Отеллини у флипчарта в зале совета: на «graphics» пишет маркером «GPU?»; совет за столом смотрит
  '3|Otellini wanted to buy a graphics company.': x => { const { t } = x, tg = W_(x, 'graphics', 1.26), P = [1340, 975], fs = IB.L.fsAt(975);
    const v = drift({ cx: 1400, cy: 560, k: 1.5 }, x, -30, 0, .06), pen = A.pen({ text: 'GPU?', x: 60, y: 120, size: 110, col: '#1c2a6a', t0: tg - .1, dur: .55 });
    const surf = q => [FLIP.x + q[0], FLIP.y + q[1]], wr = A.writeHand(t, pen, surf, fs, { grip: [-10, 40] });
    scene(x, IB.L, v, { back: c => flipchart(c, v, (q, w, h) => pen.draw(q, t)),
      cast: [member(1, { look: [.5, .1] }), member(2, { look: [.6, .1], keys: [[0, 'stone'], [tg + .4, 'question']] }), member(3, { look: [.7, .1] }),
        { C: C.OT, at: P, fs, view: 'threeQuarter', facing: 1, keys: [[0, 'smile'], [tg + .5, 'happy']], look: [.6, -.2], R: { k: wr.k, to: wr.to }, heldR: wr.hold }],
      over: (c, r) => [0, 1, 2].forEach(i => armsOver(c, r[i])) }); },

  // #87 ВСТАВКА зелёная папка: на «Nvidia» рука Отеллини кладёт на стол совета папку «NVIDIA»
  '3|Its name Nvidia.': x => { const { t } = x, tn = W_(x, 'Nvidia', .42), u = ez(t, tn - .3, .32);
    const v = drift({ cx: 1000, cy: 560, k: 2.4 }, x, 0, 4, .05);
    scene(x, IB.L, v, { blur: 3, cast: [member(1), member(2, { keys: [[0, 'stone'], [tn + .1, 'surprised']], look: [0, .6] }), member(3)],
      over: (c, r) => { [0, 1, 2].forEach(i => armsOver(c, r[i])); const S = [lerp(W * .3, W * .5, u), lerp(H * .95, H * .66, u)], sy = lerp(.8, .4, u);
        folder(c, S, 520, 'NVIDIA', NV, -.04 * (1 - u), sy, { size: 76 }); const away = ez(t, tn + .1, .35);
        A.insertArm(c, { C: C.OT, sh: [W * .05, H + 60], hand: [S[0] - 170 - 200 * away, S[1] + 70 + 240 * away], k: 2.6, grip: away > 0 ? 'open' : 'pinch', side: 1 }); } }); },

  // #89 ОБЩИЙ совет за столом: на «no» председатель бьёт штамп «NO, THANKS» по зелёной папке; совет отворачивается
  '3|The board said no.': x => { const { t } = x, tn = W_(x, 'no', .62), FP = [1030, 630], S2 = bSeat(2);
    const v = drift({ cx: 1000, cy: 560, k: 1.45 }, x, 0, 0, .06), pr = A.press(t, { t0: tn, at: FP, fs: S2.fs, from: [S2.at[0] + 50, 618], to: [S2.at[0] + 50, 618], come: .35, lift: 50 });
    const away = i => ({ look: t > tn + .1 ? [(i < 2 ? -1 : 1) * .8, 0] : [0, .5], turn: t > tn + .1 ? (i < 2 ? -1 : 1) * .3 * ez(t, tn + .1 + i * .04, .25) : 0, keys: [[0, 'stone'], [tn + .1, 'annoyed']] });
    scene(x, IB.L, v, { cast: boardAll({ 0: away(0), 1: away(1), 2: { R: pr, keys: [[0, 'stone'], [tn + .15, 'smug']], look: [0, .6] }, 3: away(3), 4: away(4) }),
      items: [{ y: 830, draw: c => { folder(c, toS(v, FP), 160 * v.k, 'NVIDIA', NV, .03, .42, { size: 20 }); if (pr.mark) noThanks(c, toS(v, [FP[0], FP[1] - 2]), 150 * v.k, 1, -.12); } }],
      over: (c, r) => r.forEach((q, i) => armsOver(c, q, i === 2 ? { heldR: stampTool() } : {})) }); },

  // #90 КРУПНО член совета (председатель): «Too expensive.» — опускает очки на нос и смотрит поверх (stone)
  '3|BOARD: Too expensive.': x => { const { t } = x, S = bSeat(2), hd = [S.at[0] + 20, S.at[1] - 440 * S.fs];
    const v = drift({ cx: 1005, cy: 450, k: 3 }, x, 0, 0, .05);
    scene(x, IB.L, v, { cast: [member(1), member(2, { keys: [[0, 'stone']], look: [0, -.05], tilt: -.05, R: A.hand(t, [[0, [S.at[0] + 50, 618]], [.2, hd], [.7, hd], [1.0, [S.at[0] + 50, 618]]]) }), member(3)],
      over: (c, r) => [0, 1, 2].forEach(i => armsOver(c, r[i])) }); },

  // #91 СРЕДНИЙ Отеллини перед советом: на «games» поднимает игровой джойстик (question)
  '3|OTELLINI: For a company that makes chips for video': x => { const { t } = x, tg = W_(x, 'games', 1.78), P = [1250, 1000], fs = IB.L.fsAt(1000);
    const v = drift({ cx: 1150, cy: 560, k: 1.6 }, x, -30, 0, .06), up = ez(t, tg - .35, .35);
    scene(x, IB.L, v, { cast: [member(2, { look: [.5, .1] }), member(3, { look: [.4, .1] }), member(4, { look: [-.2, .1] }),
      { C: C.OT, at: P, fs, view: 'threeQuarter', facing: -1, keys: [[0, 'calm'], [tg - .2, 'question']], look: [-.4, -.1], R: { k: 1, to: [P[0] + 210 * fs, P[1] - lerp(420, 560, up) * fs] }, heldR: A.held(gamepad, { abs: -Math.PI / 2, scale: 1.4, id: 'pad' }),
        L: { k: 1, to: [P[0] - 150 * fs, P[1] - 470 * fs + 20 * wob(t, 1.5)] } }],
      over: (c, r) => [0, 1, 2].forEach(i => armsOver(c, r[i])) }); },

  // #92 КРУПНО член совета: «Exactly.» — кивает (smug)
  '3|BOARD: Exactly.': x => { const { t } = x, nod = Math.max(0, Math.sin(clamp(t / .5) * Math.PI * 2));
    const v = drift({ cx: 1005, cy: 450, k: 3 }, x, 0, 0, .05);
    scene(x, IB.L, v, { cast: [member(1), member(2, { keys: [[0, 'smug']], look: [0, .2 + .4 * nod], pose: { legs: [], dy: 8 * nod } }), member(3)],
      over: (c, r) => [0, 1, 2].forEach(i => armsOver(c, r[i])) }); },

  // #93 СРЕДНИЙ инженер Intel в чистой комнате: на «own» поднимает чип «INTEL GPU»
  '3|Instead, Intel decided to build its own graphics': x => { const { t } = x, to = W_(x, 'own', 2.1), P = [1060, 990], fs = FAB.fsAt(990);
    const v = drift({ cx: 1040, cy: 560, k: 1.5 }, x, -20, -10, .07), up = ez(t, to - .3, .35);
    scene(x, FAB.L, v, { cast: [{ C: C.ENG, at: P, fs, view: 'threeQuarter', facing: -1, keys: [[0, 'calm'], [to, 'happy']], sp: '', look: [-.3, -.1 - .3 * up],
      R: { k: 1, to: [P[0] + 190 * fs, P[1] - lerp(460, 700, up) * fs] }, L: { k: 1, to: [P[0] - 130 * fs, P[1] - 440 * fs] } }],
      over: (c, r) => { const q = r[0]; if (!q) return; gpuCard(c, [q.hr[0], q.hr[1] - 50 * q.s], 210 * q.s, -.1 * up, 0, t > to ? 'INTEL GPU' : ''); c.fillStyle = INK; c.beginPath(); c.arc(q.hr[0], q.hr[1], 12 * q.s, 0, 7); c.fill(); } }); },

  // #95 ОБЩИЙ зал SIGGRAPH 2008: на экране «LARRABEE»; фотограф щёлкает вспышками (вспышки рисует постановка: FLASH false); панорама вправо
  '3|It was shown off in 2008.': x => { const { t } = x, t8 = W_(x, '2008', .72), P = [640, 960], fs = EH.L.fsAt(960);
    const v = drift({ cx: 900, cy: 520, k: 1.25 }, x, 120, 0, .04), fl = [.25, t8, t8 + .5].map(a => flashK(t, a)).reduce((a, b) => Math.max(a, b), 0);
    scene(x, EH.L, v, { back: c => EH.plane(c, v, 'screen', (q, w, h) => { const g = q.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#0c2a5a'); g.addColorStop(1, '#2a5aa0'); q.fillStyle = g; q.fillRect(0, 0, w, h);
        txt(q, 'LARRABEE', w / 2, h * .42, h * .2, '#f4f6fa', { ls: 8 }); txt(q, 'INTEL', w / 2, h * .68, h * .1, '#8ac8ff'); gpuCard(q, [w * .82, h * .7], w * .16, -.1, .3); }),
      cast: [{ C: C.PHOTO, at: P, fs, view: 'back', facing: 1, keys: [[0, 'calm']], sp: '', R: { k: 1, to: [P[0] + 40 * fs, P[1] - 720 * fs] }, heldR: A.held(camera, { abs: -Math.PI / 2, scale: 1.3 }), L: { k: 1, to: [P[0] - 50 * fs, P[1] - 700 * fs] } }],
      over: (c, r) => { const q = r[0]; if (q) flashAt(c, [q.hr[0], q.hr[1] - 40 * q.s], fl, 260); } }); },

  // #97 ОБЩИЙ пустой зал: на «dead» экран гаснет; на сцене табличка «LARRABEE 2008–2010»
  '3|And by 2010, the dream was dead.': x => { const { t } = x, td = W_(x, 'dead', 1.84), off = ez(t, td - .05, .25);
    const v = drift({ cx: 960, cy: 540, k: 1.15 }, x, 0, 10, .06);
    scene(x, EH.L, v, { back: c => { EH.plane(c, v, 'screen', (q, w, h) => { q.fillStyle = '#0c2a5a'; q.fillRect(0, 0, w, h); txt(q, 'LARRABEE', w / 2, h * .42, h * .2, '#f4f6fa', { ls: 8 }); q.fillStyle = `rgba(6,6,10,${off})`; q.fillRect(0, 0, w, h); });
        const S = toS(v, [960, 690]), w = 300 * v.k; c.save(); c.fillStyle = '#5a5a62'; c.beginPath(); c.moveTo(S[0] - w / 2, S[1]); c.lineTo(S[0] - w / 2, S[1] - w * .5); c.quadraticCurveTo(S[0], S[1] - w * .85, S[0] + w / 2, S[1] - w * .5); c.lineTo(S[0] + w / 2, S[1]); c.closePath(); c.fill(); c.lineWidth = 4; c.strokeStyle = INK; c.stroke();
        txt(c, 'LARRABEE', S[0], S[1] - w * .42, w * .12, '#e8e4da', { max: w * .8 }); txt(c, '2008–2010', S[0], S[1] - w * .24, w * .1, '#e8e4da'); c.restore(); },
      over: c => { if (off > 0) { c.save(); c.globalCompositeOperation = 'multiply'; c.fillStyle = `rgba(60,60,80,${.35 * off})`; c.fillRect(0, 0, W, H); c.restore(); } } }); },

  // #98 ВСТАВКА видеокарта на полке: на «twist» коробка разворачивается к нам — «GPU · NVIDIA»
  "3|And here's the twist.": x => { const { t } = x, tw = W_(x, 'twist', .52), u = ez(t, tw - .2, .35), sx = Math.cos(u * Math.PI);
    const v = drift(PC.views.pcsR, x, -20, 0, .05);
    scene(x, PC.L, v, { blur: 6, over: c => { c.save(); c.fillStyle = 'rgba(40,24,14,.55)'; c.fillRect(0, H * .78, W, H * .22); c.translate(W / 2, H * .52); c.scale(Math.abs(sx) * .9 + .1, 1);
      c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(-310 + 10, -260 + 14, 620, 520); c.fillStyle = sx > 0 ? '#5a5a62' : '#1a1a20'; c.fillRect(-310, -260, 620, 520); c.lineWidth = 8; c.strokeStyle = INK; c.strokeRect(-310, -260, 620, 520);
      if (sx < 0) { c.fillStyle = NV; c.fillRect(-310, -260, 620, 90); txt(c, 'NVIDIA', 0, -215, 64, '#141418'); gpuCard(c, [0, 30], 460, 0, .8); txt(c, 'GPU', 0, 200, 80, NV, { stroke: 8 }); } else { c.fillStyle = 'rgba(255,255,255,.2)'; for (let i = 0; i < 6; i++) c.fillRect(-260, -200 + i * 70, 520, 20); }
      c.restore(); } }); },

  // #99 СРЕДНИЙ зритель с джойстиком у ТВ: видеокарта в ПК светится зелёным (delight); на «else» экран игры гаснет
  '3|Those "video game" chips turned out to be perfect': x => { const { t } = x, te = W_(x, 'else', 2.62), P = [640, 960], fs = KT.L.fsAt(960), off = ez(t, te - .05, .2);
    const v = drift({ cx: 470, cy: 500, k: 1.5 }, x, 10, 0, .05), mash = Math.sin(t * 22);
    scene(x, KT.L, v, { back: c => { KT.tv(c, v, (q, w, h) => { q.fillStyle = '#2a6ac8'; q.fillRect(0, 0, w, h); q.fillStyle = '#3ac85a'; q.fillRect(0, h * .75, w, h * .25); const px = (t * 90) % w; q.fillStyle = '#e83a3a'; q.fillRect(px, h * .55, 18, 26); q.fillStyle = '#e8c04a'; for (let i = 0; i < 4; i++) q.fillRect((i * 97 + 40) % w, h * .3, 14, 14);
        q.fillStyle = `rgba(4,4,8,${off})`; q.fillRect(0, 0, w, h); });
        const T = toS(v, [840, 930]), w = 80 * v.k; c.save(); c.translate(...T); c.fillStyle = '#2a2a30'; c.fillRect(-w / 2, -w * 2, w, w * 2); c.lineWidth = 3; c.strokeStyle = INK; c.strokeRect(-w / 2, -w * 2, w, w * 2); c.restore();
        const gl = (1 - off) * (.7 + .3 * Math.sin(t * 6)); glowSpot(c, T[0], T[1] - w, w * 1.8, '118,185,0', .55 * gl); c.fillStyle = `rgba(118,185,0,${gl})`; c.fillRect(T[0] - w * .35, T[1] - w * 1.2, w * .7, w * .15); },
      cast: [{ C: C.VIEW, at: P, fs, view: 'threeQuarter', facing: -1, keys: [[0, 'delight'], [te, 'surprised']], sp: '', look: [-.7, -.1], tilt: .05 * Math.sin(t * 5),
        L: { k: 1, to: [P[0] - 40 * fs + 6 * mash, P[1] - 470 * fs] }, R: { k: 1, to: [P[0] + 30 * fs - 6 * mash, P[1] - 460 * fs] }, heldL: A.held(gamepad, { abs: 0, scale: 1.2, id: 'pad' }) }] }); },

  // #104 ОБЩИЙ трейдеры бегут: на «Nvidia» табло зеленеет «NVDA ▲»; толпа бежит к нему
  '3|the whole world ran to buy Nvidia.': x => { const { t } = x, tn = W_(x, 'Nvidia', 1.12), gr = ez(t, tn, .12);
    const v = drift({ cx: 990, cy: 470, k: 1.25 }, x, 0, -16, .06);
    const runner = (Cc, from, to, t0, seed) => { const wk = A.walk(t, { C: Cc, path: [from, to], t0, t1: t0 + 1.1, fs: TR.L.fsAt, view: 'side', stride: 190 }); return { C: Cc, at: wk.at, fs: wk.fs, view: wk.view, facing: wk.facing, pose: wk.pose, swing: wk.swing, keys: [[0, 'happy']], sp: '', seed }; };
    scene(x, TR.L, v, { back: c => { tickerBoard(c, v, { sym: 'NVDA', text: gr > .5 ? '▲ +24%' : '▲ 2.10', green: gr }); monitors(c, v, ez(t, tn, .45), 'green'); },
      cast: [runner(C.TRD, [1700, 1000], [1180, 905], .2, 3), runner(C.TRD2, [240, 1000], [790, 905], .35, 5), runner(C.TRD, [1500, 1060], [1000, 930], .6, 8)] }); },

  // #105 ВСТАВКА табло INTC: на «Intel» табло серое, перед ним пусто
  '3|Not Intel.': x => { const { t } = x, ti = W_(x, 'Intel', .26), gr = ez(t, ti - .05, .2);
    const v = drift(TR.views.mid2, x, 0, 0, .05);
    scene(x, TR.L, v, { back: c => tickerBoard(c, v, { sym: 'INTC', text: '— 0.00%', gray: gr > .5, green: 1 - gr }) }); },

  // #109 СРЕДНИЙ зритель за столом: на «Bitcoin» перед ним на стол падает монета «₿ $1»
  "3|It's like being offered Bitcoin at one dollar": x => { const { t } = x, tb = W_(x, 'Bitcoin', .68), S = KT.L.seat('seatL'), CP = [860, 596];
    const v = drift({ cx: 860, cy: 470, k: 1.9 }, x, 10, 0, .06);
    scene(x, KT.L, v, { cast: [{ ...A.seated({ C: C.VIEW, seat: S.at, fs: S.fs, view: 'side', facing: 1, chair: false }), keys: [[0, 'calm'], [tb + .1, 'surprised']], sp: '', look: t > tb ? [.6, .45] : [.5, 0] }],
      items: [{ y: 2000, draw: c => { if (t < tb - .25) return; const y = drop(t, tb - .25, CP[1], 260, .4), P = toS(v, [CP[0], y]), r = 40 * v.k; coinAt(c, P, r, t * 6 * (1 - ez(t, tb, .4)), '₿');
        if (t > tb) bigNum(c, '₿ $1', P[0] + 40, P[1] - 150, 86, (t - tb) / .25, '#ffd24a'); } }] }); },

  // #110 КРУПНО зритель отмахивается: на «discount» отодвигает монету; табличка «WAIT FOR DISCOUNT» (smug)
  '3|and saying "I': x => { const { t } = x, td = W_(x, 'discount', 2.02), S = KT.L.seat('seatL'), push = ez(t, td - .4, .4), CP = [lerp(830, 960, push), 596];
    const v = drift({ cx: 820, cy: 430, k: 2.5 }, x, 0, 0, .05);
    scene(x, KT.L, v, { cast: [{ ...A.seated({ C: C.VIEW, seat: S.at, fs: S.fs, view: 'side', facing: 1, chair: false }), keys: [[0, 'calm'], [td - .3, 'smug']], sp: '', look: [.6, .2], tilt: -.06 * push,
      R: A.hand(t, [[0, null], [td - .6, [830, 590]], [td - .4, [CP[0] - 20, 590]], [td, [CP[0] - 30, 588]], [td + .4, null]]) }],
      items: [{ y: 2000, draw: c => { coinAt(c, toS(v, CP), 40 * v.k, 0, '₿'); if (t > td) plaque(c, W * .66, H * .2, 620, 130, 'WAIT FOR DISCOUNT', { size: 58, a: -.04 }); } }] }); },

  // #111 ОБЩИЙ кабинет CEO Intel: на «second» из-под двери (слева, за кадром) по полу въезжает конверт «AI · 2ND CHANCE»
  '3|And Intel got a second chance at AI.': x => { const { t } = x, ts = W_(x, 'second', 1.04), u = E.outCubic(clamp((t - ts + .35) / .55));
    const v = drift({ cx: 900, cy: 640, k: 1.3 }, x, 60, 0, .06);
    scene(x, CEO.L, v, { over: c => { const P = toS(v, [lerp(-80, 700, u), 880]); c.save(); c.translate(...P); envelope(c, [0, 0], 300 * v.k / 1.3, 'AI · 2ND CHANCE', .1 * (1 - u), .55, { size: 34 }); c.restore();
      if (u > .02 && u < 1) streak(c, [P[0] - 260, P[1] + 6], [P[0] - 160, P[1] + 6], 6, 'rgba(255,255,255,.25)'); } }); },

  // #113 ОБЩИЙ лофт OpenAI 2017: горстка людей у доски; на «OpenAI» маркером «OPENAI» (подпись места — ядро)
  '3|A tiny lab called OpenAI': x => { const { t } = x, to = W_(x, 'OpenAI', 1.02), P = OA.L.stand('board'), fs = P.fs;
    const v = drift(OA.views.wide, x, 40, 0, .05), pen = A.pen({ text: 'OPENAI', x: 40, y: 110, size: 90, col: '#1c2a6a', t0: to - .45, dur: .5 });
    const Q = OA.L.quad('board'), surf = q => [Q[0][0] + q[0], Q[0][1] + q[1]], wr = A.writeHand(t, pen, surf, fs, { grip: [-10, 40] });
    scene(x, OA.L, v, { back: c => OA.plane(c, v, 'board', q => pen.draw(q, t)),
      cast: [{ C: C.SA, ...P, view: 'back', facing: 1, keys: [[0, 'calm']], sp: '', R: { k: wr.k, to: wr.to }, heldR: wr.hold },
        { C: C.S2, ...OA.L.stand('center'), view: 'threeQuarter', facing: 1, keys: [[0, 'smile']], sp: '', look: [.5, -.2] },
        { C: C.SC, at: [1580, 760], fs: OA.L.fsAt(760), view: 'threeQuarter', facing: -1, keys: [[0, 'calm'], [to, 'smile']], sp: '', look: [-.4, -.2], R: { k: 1, to: [1640, 560 + 10 * wob(t, 1.1)] }, heldR: A.held(A.PROP.mug(), { abs: 0 }) }] }); },

  // #114 ВСТАВКА доска OpenAI: на «fifteen» на круге отрезается кусок «15%»; на «itself» подпись «OPENAI → INTEL?»
  '3|offers Intel fifteen percent of itself': x => { const { t } = x, tf = W_(x, 'fifteen', 1.18), ti = W_(x, 'itself', 2.38);
    const v = drift(OA.views.board, x, 10, 0, .05), cut = A.penPath({ pts: [[180, 140], [180, 50], [180 + 90 * Math.sin(.15 * Math.PI * 2), 140 - 90 * Math.cos(.15 * Math.PI * 2)]], t0: tf - .1, dur: .3, col: RED, w: 6 });
    scene(x, OA.L, v, { back: c => OA.plane(c, v, 'board', (q, w, h) => { q.lineWidth = 5; q.strokeStyle = '#1c2a6a'; q.beginPath(); q.arc(180, 140, 90, 0, 7); q.stroke(); txt(q, 'OPENAI', 180, 260, 32, '#1c2a6a', { font: "'Segoe Print', 'Comic Sans MS', cursive", wt: 700 });
      cut.draw(q, t); const k = ez(t, tf + .15, .3); if (k > 0) { q.save(); q.translate(18 * k, -10 * k); q.fillStyle = 'rgba(194,42,36,.35)'; q.beginPath(); q.moveTo(180, 140); q.arc(180, 140, 90, -Math.PI / 2, -Math.PI / 2 + .15 * Math.PI * 2); q.closePath(); q.fill(); q.restore(); txt(q, '15%', 300, 80, 44, RED); } }),
      over: c => { if (t > ti - .05) bigNum(c, 'OPENAI → INTEL?', W / 2, H * .85, 80, (t - ti + .05) / .25, '#ffe9b8'); } }); },

  // #116 СРЕДНИЙ Свон за столом (2017, день): на «Swan» поднимает голову от бумаг; подпись — ядро
  "3|Intel's CEO at the time, Bob Swan,": x => { const { t } = x, ts = W_(x, 'Swan', 1.74), up = ez(t, ts - .15, .3);
    const v = drift({ cx: 975, cy: 470, k: 1.9 }, x, 0, 0, .07);
    scene(x, CEO.L, v, { cast: [swanDesk({ keys: [[0, 'stone'], [ts, 'calm']], look: [0, lerp(.8, 0, up)], L: { k: 1, to: [920, 596 + 3 * wob(t, 2)] } })],
      items: [{ y: 830, draw: c => { deskPaper(c, v, [920, 598], 90, 'Q3 REPORT', -.1); deskPaper(c, v, [1040, 594], 90, '', .12); } }], over: (c, r) => armsOver(c, r[0]) }); },

  // #117 СВЕРХКРУПНО штамп на папке «OPENAI — 15%»: на «no» — «NO, THANKS» (рука Свона)
  '3|says no.': x => { const { t } = x, tn = W_(x, 'no', .2);
    const v = drift({ cx: 1000, cy: 590, k: 4 }, x, 0, 0, .04);
    scene(x, CEO.L, v, { blur: 3, over: c => { folder(c, [W / 2, H / 2 + 60], 720, 'OPENAI — 15%', '#c8a050', -.04, .7, { size: 64 });
      stampStrike(c, t, { C: C.SWAN, at: [W / 2 + 20, H / 2 + 40], t0: tn, k: 3.2, side: 1, w: 480, a: -.1, come: .18, from: [W / 2 + 160, H / 2 - 160] }); } }); },

  // #118 КРУПНО Свон листает папку (question)
  '3|SWAN: What do they make?': x => { const { t } = x, fl = (t * 2.2) % 1;
    const v = drift({ cx: 975, cy: 450, k: 2.8 }, x, 0, 4, .05);
    scene(x, CEO.L, v, { cast: [swanDesk({ keys: [[0, 'question']], look: [0, .55], L: { k: 1, to: [900, 588] }, R: { k: 1, to: [lerp(1000, 1060, fl), 584 - 14 * Math.sin(fl * Math.PI)] } })],
      items: [{ y: 830, draw: c => { const S = toS(v, [980, 594]), w = 230 * v.k / 1.9; folder(c, S, w, 'OPENAI', '#c8a050', 0, .42, { size: 18 }); } }],
      over: (c, r) => armsOver(c, r[0]) }); },

  // #119 СРЕДНИЙ помощник с папкой: «Nothing yet. Just research.» — разводит руками (nervous)
  '3|AIDE: Nothing yet. Just research.': x => { const { t } = x, tj = W_(x, 'Just', 1), P = [1380, 960], fs = CEO.L.fsAt(960), u = Math.sin(Math.PI * clamp((t - tj + .2) / .9));
    const v = drift({ cx: 1300, cy: 560, k: 1.8 }, x, -20, 0, .06);
    scene(x, CEO.L, v, { cast: [swanDesk({ keys: [[0, 'annoyed']], look: [.6, .1] }), { C: C.AIDE, at: P, fs, view: 'threeQuarter', facing: -1, keys: [[0, 'nervous']], look: [-.5, 0],
      L: { k: 1, to: [P[0] - lerp(120, 260, u) * fs, P[1] - lerp(480, 560, u) * fs] }, heldL: A.held(A.PROP.folder('#c8a050', 110, 140, 'OPENAI'), { abs: -Math.PI / 2 }), R: { k: 1, to: [P[0] + lerp(120, 260, u) * fs, P[1] - lerp(440, 560, u) * fs] } }],
      over: (c, r) => armsOver(c, r[0]) }); },

  // #120 КРУПНО Свон: на «pass» роняет папку в корзину (smug)
  '3|SWAN: Hard pass.': x => { const { t } = x, tp = W_(x, 'pass', .3), q0 = A.toss(t, { t0: tp - .05, from: [1080, 560], to: [1610, 800], h: 140, dur: .45, spin: .3, flat: .5 });
    const v = drift({ cx: 1200, cy: 560, k: 1.75 }, x, 20, 0, .05), held = q0.state === 'held';
    scene(x, CEO.L, v, { cast: [swanDesk({ keys: [[0, 'calm'], [tp, 'smug']], look: [.5, .3], R: held ? { k: 1, to: [1080, 560] } : A.hand(t, [[tp - .05, [1080, 560]], [tp + .3, [1055, 592]]]) })],
      items: [{ y: 840, draw: c => { if (!held) { const P = toS(v, q0.P); if (q0.state === 'air') folder(c, P, 120 * v.k, '', '#c8a050', q0.a, q0.sy); } bin(c, v, [1610, 880], 120); } }],
      over: (c, r) => { const q = r[0]; armsOver(c, q, { heldR: held ? A.held(A.PROP.folder('#c8a050', 110, 140, 'OPENAI'), { abs: -Math.PI / 2 }) : null }); } }); },

  // #122 ОБЩИЙ лофт OpenAI: на «ChatGPT» доска вспыхивает «ChatGPT · NOV 30, 2022»; люди хлопают
  '3|OpenAI releases ChatGPT.': x => { const { t } = x, tc = W_(x, 'ChatGPT', 1), clap = t > tc ? Math.abs(Math.sin((t - tc) * 14)) : 0;
    const v = drift(OA.views.wide, x, -30, 0, .06), flash = t > tc ? 1 - clamp((t - tc) / .8) : 0;
    const clapper = (Cc, P, f, seed) => ({ C: Cc, ...P, view: 'threeQuarter', facing: f, keys: [[0, 'smile'], [tc, 'delight']], sp: '', seed, look: [f * .4, -.2],
      L: { k: 1, to: [P.at[0] - (20 + 30 * clap) * P.fs * f, P.at[1] - 560 * P.fs] }, R: { k: 1, to: [P.at[0] + (20 + 30 * clap) * P.fs * f, P.at[1] - 560 * P.fs] } });
    scene(x, OA.L, v, { back: c => { OA.plane(c, v, 'board', (q, w, h) => { if (t > tc - .05) { txt(q, 'ChatGPT', w / 2, h * .4, h * .22, '#1a7a5a'); txt(q, 'NOV 30, 2022', w / 2, h * .7, h * .1, INK); } }); if (flash > 0) { const S = toS(v, [1280, 415]); glowSpot(c, S[0], S[1], 500 * v.k, '200,255,230', .5 * flash); } },
      cast: [clapper(C.SA, OA.L.stand('board'), 1, 2), clapper(C.S2, OA.L.stand('center'), 1, 4), clapper(C.SC, { at: [1580, 760], fs: OA.L.fsAt(760) }, -1, 6)] }); },

  // #123 ОБЩИЙ стена кабинета: в рамках листы со штампами «NO, THANKS»; на «future» рамок становится три
  '3|At this point, saying no to the future': x => { const { t } = x, tf = W_(x, 'future', 1.46);
    const v = drift({ cx: 1560, cy: 330, k: 1.7 }, x, -20, 0, .06);
    scene(x, CEO.L, v, { over: c => wallFrames(c, v, t > tf - .1 ? 3 : 2, ez(t, tf - .1, .3)) }); },

  // #124 ВСТАВКА рамка на стене: на «hobby» рука вешает в новую рамку табличку «HOBBY: SAYING NO»
  "3|was basically Intel's hobby.": x => { const { t } = x, th = W_(x, 'hobby', 1.26), u = ez(t, th - .45, .45);
    const v = drift({ cx: 1700, cy: 260, k: 3 }, x, 0, 0, .04);
    scene(x, CEO.L, v, { over: c => { const P = [W / 2, lerp(H * .62, H * .45, u)]; c.save(); c.fillStyle = 'rgba(0,0,0,.4)'; c.fillRect(P[0] - 380 + 10, P[1] - 250 + 14, 760, 500); c.fillStyle = '#c9a54a'; c.fillRect(P[0] - 380, P[1] - 250, 760, 500); c.lineWidth = 8; c.strokeStyle = INK; c.strokeRect(P[0] - 380, P[1] - 250, 760, 500);
      c.fillStyle = '#f4efe2'; c.fillRect(P[0] - 330, P[1] - 200, 660, 400); txt(c, 'HOBBY:', P[0], P[1] - 70, 90, INK); txt(c, 'SAYING NO', P[0], P[1] + 50, 110, RED); c.restore();
      const away = ez(t, th + .15, .3); A.insertArm(c, { C: C.SWAN, sh: [W - 80, H + 100], hand: [P[0] + 380 + 140 * away, P[1] + 230 + 300 * away], k: 3, grip: away > 0 ? 'open' : 'pinch', side: -1 }); } }); },

  // #125 ОБЩИЙ огромный цех: на «factories» свет включается рядами; на «Right» одна лампа мигает (BUT-акцент; лампа — постановка: LAMP)
  '3|But at least Intel still had its factories. Right?': x => { const { t } = x, tf = W_(x, 'factories', 1.36), tr = W_(x, 'Right', 2.56);
    const v = drift({ cx: 960, cy: 540, k: 1.05 }, x, 0, -20, .12);
    scene(x, FAB.L, v, { over: c => { const ROWS = [[960, 140, 1500], [960, 250, 1060], [960, 320, 760], [960, 370, 560], [960, 410, 420]];
      const on = i => ez(t, tf + i * .07, .08), lit = ROWS.reduce((a, _, i) => a + on(i), 0) / ROWS.length;
      c.save(); c.globalCompositeOperation = 'multiply'; c.fillStyle = `rgba(70,64,90,${(.45 * (1 - lit)).toFixed(3)})`; c.fillRect(0, 0, W, H); c.restore();
      ROWS.forEach(([cx, y, w], i) => { let u = on(i); if (i === 1 && t > tr - .05) u *= [1, .15, 1, .3, 1, .2, 1][Math.min(6, Math.floor((t - tr + .05) / .06))]; if (u <= 0) return; const S = toS(v, [cx, y]); c.save(); c.globalCompositeOperation = 'screen';
        const g = c.createLinearGradient(0, S[1] - 40 * v.k, 0, S[1] + 160 * v.k); g.addColorStop(0, `rgba(255,236,150,${.55 * u})`); g.addColorStop(1, 'rgba(255,236,150,0)'); c.fillStyle = g; c.fillRect(S[0] - w * v.k / 2, S[1] - 40 * v.k, w * v.k, 200 * v.k); c.restore(); }); } }); },
};

export const OVER = {};
export const FLASH = { '3|It was shown off in 2008.': false };
export const LAMP = { '3|But at least Intel still had its factories. Right?': true };
export const SKIP_PROPS = skipAll(Object.keys(SHOTS));
