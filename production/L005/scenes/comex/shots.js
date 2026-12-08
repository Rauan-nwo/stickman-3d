// comex/shots.js — планы зала COMEX полностью в 3D (решение Рауана: плейт bg_comex_floor «просто двигается», швы, табло-прямоугольник).
// Тот же зал hall.js, те же герои chars_L5 (broker80, clerk80, trader80, aide80, herbert) плоскими фигурами (kit5 figures), толпа — crowd.js.
// Выбор: --set shot=<set> + --set pre=<заготовка плана> (таблица PRE ниже: какой план шотлиста, кто в кадре, событие, камера, табло).
// Время: события — секунды от начала клипа (setFn в clips3d по словам голоса); --set T0=<с> — время фильма в кадре 0 клипа (рты по своим словам,
//   words.js). Без T0 рты закрыты.
//   board  — вставка табло (камера у панели SILVER): цена (price), линия цены (chart), текст (text), столбики (bars), «мигает красным» (tRed)
//   duo    — двое у столика клерка в середине зала (табло позади, буквы читаются): двухплан / крупно A / крупно B, жест на слове
//   phone  — брокер у телефонов кабинки: трубка у уха, витой шнур к аппарату на стойке; на слове трубки соседних аппаратов подпрыгивают
//   sheet  — крупно герой с бланком (текст на бланке); на слове рука клерка от края кадра ставит штамп (оттиск остаётся)
//   crowd  — общие/средние планы толпы: прячут бланки (pocket), уходит из кадра (walk), спокойный зал и зевок клерка (calm),
//            спор двоих (argue), бланки IOU над ямой (iou), зал у табло (wide)
//   floor  — вставка: бланки IOU сыплются на пол и остаются лежать
import { THREE, V, clamp, lerp, E } from 'engine';
import { RING1, BOOTH, buildHall } from './hall.js';
import { handsetHand, handset1980, coiledCord, boxCorners, times, num, camPath, figures, shadowPool, gaitPose, handUp, handOut, rnd, flickOn, sstep, PI, paint, emit, rbox, canvasT, inkHull, hullGeo, MPU, shoulder } from '../kit5.js';
import { broker80, clerk80, trader80, aide80, herbert } from '../../film/chars_L5.js';
import { cigarette } from '../../film/props_L5.js';
import { stampTool, stampMark } from '../../film/shots/lib.js';
import { insertArm } from '../../film/act.js';
import { crowdVariant, paperIn } from './crowd.js';

const CHARS = { broker80, clerk80, trader80, aide80, herbert };
const SPK = { broker80: 'BROKER', clerk80: 'CLERK', trader80: 'TRADER', aide80: 'AIDE', herbert: 'HERBERT' };
const MOUTH = ['open', 'O', 'open', 'flat', 'O', 'open'];
const h01 = (a, b = 0) => { const x = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return x - Math.floor(x); };
const INKC = '#141014';

// ---------------------------------------------------------------- заготовки планов (номер — по шотлисту 25.11; ключи clips3d — по тексту)
// ev — имена событий (секунды клипа по умолчанию; clips3d подставляет время слова), era: crash (27.03.1980) | seventies | boom (1979) | jan80
export const PRE = {
  // ---- вставки табло ----
  b9: { set: 'board', era: 'boom', bm: 'chart', pts: [[0, .05], [.2, .09], [.38, .18], [.55, .33], [.7, .52], [.84, .76], [1, .94]], pe: .55, lbl: '$50 · JAN 1980', ev: { tEv: .76 }, cam: 'center' },
  b13: { set: 'board', era: 'crash', bm: 'price', ev: { tArrow: .94, tFlip: 1.4 }, cam: 'left' },
  b107: { set: 'board', era: 'seventies', bm: 'chart', pts: [[0, .22], [.3, .24], [.5, .23], [.56, .62], [1, .68]], pe: .5, ev: { tEv: .36 }, cam: 'center' },
  b128: { set: 'board', era: 'seventies', bm: 'chart', pts: [[0, .14], [.3, .18], [.5, .2], [.78, .56], [1, .64]], pe: .5, l0: '$2', lbl: '$7', ev: { tEv: 2.5 }, cam: 'right' },
  b133: { set: 'board', era: 'seventies', bm: 'chart', pts: [[0, .64], [.35, .66], [.5, .62], [.75, .38], [1, .34]], pe: .5, l0: '$7', lbl: '$4', red: true, ev: { tEv: 1.18 }, cam: 'center' },
  b162: { set: 'board', era: 'boom', bm: 'text', lines: [['SILVER  $ / OZ', 96, '#ffb347', 1], ['HUNTS: 1/3', 220, '#ffd070', 'ev']], ev: { tEv: .86 }, cam: 'tight' },
  b164: { set: 'board', era: 'boom', bm: 'chart', pts: [[0, .1], [.25, .11], [.5, .1], [.7, .12]], pe: 1, wob: true, lbl: '$6', lblAt: 0, ev: { tEv: 0 }, cam: 'left' },
  b168: { set: 'board', era: 'boom', bm: 'chart', pts: [[0, .1], [.25, .14], [.45, .22], [.65, .4], [.85, .6], [1, .68]], pe: .45, lbl: '$34 · DEC 31, 1979', ev: { tEv: .52 }, cam: 'right' },
  b240: { set: 'board', era: 'jan80', bm: 'bars', ev: { tEv: .52 }, cam: 'center' },
  b266: { set: 'board', era: 'crash', bm: 'chart', pts: [[0, .78], [.35, .8], [.5, .76], [.75, .45], [1, .36]], pe: .5, red: true, ev: { tEv: .28 }, cam: 'tight' },
  b292: { set: 'board', era: 'crash', bm: 'chart', pts: [[0, .8], [.3, .82], [.45, .8], [.55, .36], [1, .33]], pe: .45, red: true, l0: '$21.62', ev: { tEv: .3 }, cam: 'left' },
  b294: { set: 'board', era: 'crash', bm: 'price', p: '10.80', ch: '▼ 10.82', msg: '−50% · ONE DAY', red2: true, ev: { tEv: .3 }, cam: 'center' },
  b355: { set: 'board', era: 'crash', bm: 'text', lines: [['MARCH 27, 1980', 190, '#ff6a3a', 1]], red2: true, ev: { tEv: .22 }, cam: 'center' },
  // ---- двое у столика клерка (табло позади) ----
  d19: { set: 'duo', era: 'crash', a: 'broker80', b: 'clerk80', frame: 'closeA', ea: 'shock', eb: 'stone', act: 'shout', red: true, ev: { tEv: .98 } },
  d21: { set: 'duo', era: 'crash', a: 'broker80', b: 'clerk80', frame: 'two', ea: 'shock', eb: 'stone', act: 'flail', ev: { tEv: .2 } },
  d22: { set: 'duo', era: 'crash', a: 'broker80', b: 'clerk80', frame: 'closeB', ea: 'shock', eb: 'stone', act: 'glassesB', ev: { tEv: 0 } },
  d23: { set: 'duo', era: 'crash', a: 'broker80', b: 'clerk80', frame: 'mid', ea: 'shock', eb: 'stone', act: 'spread', ev: { tEv: .48 } },
  d24: { set: 'duo', era: 'crash', a: 'broker80', b: 'clerk80', frame: 'closeB', ea: 'shock', eb: 'smug', act: 'stampB', ev: { tEv: .5 } },
  d114: { set: 'duo', era: 'seventies', a: 'broker80', b: 'herbert', frame: 'two', ea: 'smile', eb: 'calm', act: 'laugh', ev: { tEv: .3 } },
  d115: { set: 'duo', era: 'seventies', a: 'broker80', b: 'herbert', frame: 'closeB', ea: 'smile', eb: 'smug', act: 'glassesB', ev: { tEv: .12 } },
  d222: { set: 'duo', era: 'jan80', a: 'trader80', b: 'aide80', frame: 'two', ea: 'worried', eb: 'calm', act: 'cig', ev: { tEv: .3 } },
  d223: { set: 'duo', era: 'jan80', a: 'trader80', b: 'aide80', frame: 'closeB', ea: 'worried', eb: 'question', act: 'notepad', ev: { tEv: .3 } },
  d224: { set: 'duo', era: 'jan80', a: 'trader80', b: 'aide80', frame: 'closeA', ea: 'worried', eb: 'question', act: 'nod', ev: { tEv: .22 } },
  d255: { set: 'duo', era: 'jan80', a: 'broker80', b: 'crowd', frame: 'two', ea: 'annoyed', eb: 'annoyed', act: 'argue', ev: { tEv: .48 } },
  // ---- телефон, бланки, толпа ----
  p15: { set: 'phone', era: 'crash', ev: { tEv: .42 } },
  s109: { set: 'sheet', era: 'seventies', who: 'broker80', face: 'smug', form: ['SILVER', 'FUTURES', 'CONTRACT'], stamp: 'PAPER', ev: { tEv: .04 } },
  s110: { set: 'sheet', era: 'seventies', who: 'broker80', face: 'smile', form: ['5,000 OZ', 'LATER'], raise: true, ev: { tEv: .92, tEv2: 2.44 } },
  s211: { set: 'sheet', era: 'jan80', who: 'trader80', face: 'worried', form: ['PROMISE TO', 'DELIVER', '5,000 OZ'], stamp: 'NO METAL', ev: { tEv: 1.4 } },
  s245: { set: 'sheet', era: 'jan80', who: 'broker80', face: 'shock', form: ['BUY', 'SILVER'], stamp: 'BUY ✗', faceAt: true, ev: { tEv: .58 } },
  c132: { set: 'crowd', era: 'seventies', act: 'wide', bm: 'chart', hdr: 'SILVER  ▼', pts: [[0, .64], [.4, .66], [.55, .58], [.8, .4], [1, .36]], pe: .5, red: true, ev: { tEv: 0 } },
  c136: { set: 'crowd', era: 'seventies', act: 'pocket', ev: { tEv: 1.14 } },
  c137: { set: 'crowd', era: 'seventies', act: 'walk', ev: { tEv: .32 } },
  c171: { set: 'crowd', era: 'boom', act: 'wide', bm: 'chart', pts: [[0, .08], [.2, .12], [.4, .2], [.6, .38], [.8, .66], [1, .94]], pe: .4, l0: '$6', lbl: '×8 IN ONE YEAR', ev: { tEv: 0 } },
  c216: { set: 'crowd', era: 'calm', act: 'calm', ev: { tEv: 1.18 } },
  c372: { set: 'crowd', era: 'jan80', act: 'iou', ev: { tEv: .78 } },
  f212: { set: 'floor', era: 'jan80', ev: { tEv: 0 } },
};
const PANIC = { crash: 1, jan80: .5, boom: .35, seventies: .15, calm: 0 };

// ---------------------------------------------------------------- общий кадр
export function setupShot(stage, o) {
  const P = PRE[o.pre]; if (!P) throw new Error('comex: нет заготовки ' + o.pre);
  const T = times(o, { dur: o.dur ? +o.dur : 2, ev: P.ev, snap: null }), DUR = T.dur, tE = T.tEv ?? 0, T0 = o.T0 !== undefined && o.T0 !== '' ? +o.T0 : null;
  const snap0 = o.snap === 'none' ? null : T.snap != null && !isNaN(T.snap) ? T.snap : (P.set === 'board' || P.set === 'sheet' || /close/.test(P.frame || '') ? tE : null);   // --set snap=none — без рывка (дрейф)
  const snap = snap0 == null ? null : Math.max(snap0, DUR * .4);   // рывок камеры не раньше 40 % плана (ранний — съедает проезд), событие — на слове
  stage.renderer.toneMapping = THREE.NoToneMapping;
  stage.setVignette({ alpha: .5, color: '4,10,12', inner: .42, outer: 1.05, cy: .5 });
  const hall = buildHall(stage), look = { ...hall.look }, G = hall.group, R = rnd(41), RV = rnd(53);
  const panic = PANIC[P.era] ?? .3;
  hall.setLights(P.era === 'calm' ? { panels: .85, booths: .8, crt: .6, board: .8, ambient: .9 } : { panels: 1, booths: 1, crt: 1, board: 1, ambient: 1 });
  stage.__solo = o.solo || ''; if (o.solo) look.vignette = 0;
  const figs = figures(stage, { fog: { color: [28, 53, 52], density: look.fogDensity, max: .7 }, light: [-.35, -1], warm: '#ffd59a' });
  const cast = [];                       // { C, pos, fn(t) -> opts person, sp, occlude, shadow }
  const SH = shadowPool(G, 40, { size: [.85, .5], opacity: .5 });
  const film = t => (T0 != null ? T0 + t : -1e3);
  let boardFn = t => {}, camera = null, overFn = () => {}, updFn = () => {};

  // ---- табло по эпохе (по умолчанию: цена дня) ----
  const BOARD0 = { crash: { price: '10.80', ch: '▼ 10.82', msg: '−50% ONE DAY', msgK: 1 }, jan80: { mode: 'chart', pts: [[0, .1], [.3, .2], [.6, .55], [1, .9]], prog: 1 },
    boom: { mode: 'chart', pts: [[0, .08], [.3, .14], [.6, .3], [1, .55]], prog: 1 }, seventies: { mode: 'chart', pts: [[0, .2], [.4, .24], [.7, .3], [1, .28]], prog: 1 }, calm: { mode: 'chart', pts: [[0, .3], [.5, .32], [1, .31]], prog: 1 } };
  const setBoard = st => hall.board.set({ mode: 'price', price: '21.62', ch: '', on: 1, msg: '', msgK: 0, k: 1, hdr: undefined, pts: null, prog: 1, lbl: '', lblK: 0, l0: '', l0K: 0, red: 0, lines: null, lineCol: null, ...st });
  const red2 = t => .55 * sstep(t, tE, .25);   // табло краснеет плавно и держится (без миганий: ворота flicker.py)
  const chartState = (t, Q) => { const pe = Q.pe ?? .5, grow = Q.pe >= 1 ? 1 : (t < tE ? lerp(pe - .12, pe, clamp(t / Math.max(.2, tE))) : lerp(pe, 1, E.outCubic(clamp((t - tE) / .32))));
    let pts = Q.pts; if (Q.wob && t >= tE) { const w = .035 * Math.sin((t - tE) * 38) * Math.exp(-(t - tE) * 5); pts = pts.map((p, i) => (i === pts.length - 1 ? [p[0], p[1] + w] : p)); }
    return { mode: 'chart', hdr: Q.hdr, pts, prog: grow, l0: Q.l0 || '', l0K: 1, lbl: Q.lbl || '', lblK: clamp(flickOn(t, (Q.lblAt ?? tE) + .05)), lineCol: Q.red && t >= tE ? '#ff7a4a' : null }; };
  const boardFor = Q => t => {
    if (Q.bm === 'chart') setBoard(chartState(t, Q));
    else if (Q.bm === 'text') setBoard({ mode: 'text', lines: Q.lines.map(([tx, sz, col, k]) => [tx, sz, col, k === 'ev' ? clamp(flickOn(t, tE)) : k]), red: Q.red2 ? red2(t) : 0 });
    else if (Q.bm === 'bars') setBoard({ mode: 'bars', hdr: 'SILVER  ·  POSITION LIMIT', limit: .18, hunts: lerp(.14, .92, E.outCubic(clamp((t - tE) / .45))), lblK: 1 });
    else if (Q.bm === 'price') {
      if (Q.p) setBoard({ price: Q.p, ch: Q.ch, msg: Q.msg, msgK: 1, red: Q.red2 ? red2(t) : 0 });
      else { const ar = t >= T.tArrow, fl = clamp((t - T.tFlip) / .3), steps = Math.floor(fl * 6) / 6, pr = lerp(21.62, 10.80, steps);
        setBoard({ price: pr.toFixed(2), ch: ar ? (fl > 0 ? '▼ ' + (21.62 - pr).toFixed(2) : '▼') : '', msg: '', msgK: 0 }); } }
    else setBoard(BOARD0[P.era] || BOARD0.crash);
  };
  boardFn = P.bm ? boardFor(P) : t => setBoard(BOARD0[P.era] || BOARD0.crash);
  if (P.red && P.set === 'duo') boardFn = t => setBoard({ ...BOARD0.crash, red: red2(t) });

  // ---- массовка: стоящие группы в зоне между точкой съёмки и табло ----
  const extras = (spots, { calm = false, paper = .3 } = {}) => spots.forEach(([x, z, n = 2]) => { for (let i = 0; i < n; i++) {
    const pos = V(x + (R() - .5) * 1.4, 0, z + (R() - .5) * 1.2), c = V(x, 0, z), to = c.clone().sub(pos).setY(0); if (to.length() < .2) to.set(R() - .5, 0, -1);
    cast.push({ C: crowdVariant(cast.length + 3, RV), pos, dir: to.normalize(), kind: calm ? 'calm' : 'shout', seed: R() * 100, paper: R() < paper, occlude: true }); } });

  // ======================================================== board
  if (P.set === 'board') {
    const C = { center: [[.25, 4.3, -13.0], [.1, 4.35, -15.2], 42], left: [[-2.2, 4.0, -13.8], [-1.6, 4.1, -15.8], 41], right: [[2.2, 4.0, -13.8], [1.6, 4.1, -15.8], 41], tight: [[0, 4.4, -17.5], [0, 4.4, -19.2], 40] }[P.cam || 'center'];
    camera = camPath([{ p: C[0], at: [0, 4.4, -30], fov: C[2] }, { p: C[1], at: [0, 4.4, -30], fov: C[2] - .5 }], { dur: DUR, tStop: Math.max(.2, (snap ?? DUR) - .06), snaps: [snap], zoom: .07, accel: .1, decel: .6 });
  }
  // ======================================================== duo (столик клерка в середине зала, табло позади)
  const DESK = V(-1.0, 0, -6.6);
  const DESKBOX = boxCorners(DESK.x - .66, DESK.x + .66, 0, 1.085, DESK.z - .36, DESK.z + .36);   // столик закрывает ноги клерка (маска по оболочке)
  const desk = () => { const wood = paint(0x7a4428, { amp: .06 }), top = paint(0xa0643a, { amp: .05 });
    rbox(G, 1.2, 1.02, .62, wood, DESK.x, .51, DESK.z, { r: .03, px: 3 }); rbox(G, 1.3, .06, .72, top, DESK.x, 1.05, DESK.z, { r: .02, px: 2.4 });
    rbox(G, .26, .09, .22, paint(0xe4d2a6, { amp: .04 }), DESK.x + .38, 1.12, DESK.z - .1, { r: .02, px: 1.8 });          // кнопочный телефон 70-х
    rbox(G, .07, .06, .24, paint(0xe4d2a6, { amp: .04 }), DESK.x + .36, 1.2, DESK.z - .1, { r: .03, px: 1.6 });           // трубка на рычаге
    for (let i = 0; i < 5; i++) rbox(G, .22, .006, .3, paint(0xf2ead2, { amp: .03 }), DESK.x - .25 + (R() - .5) * .2, 1.085 + i * .007, DESK.z + (R() - .5) * .12, { r: .002, edge: 0, ry: (R() - .5) * .4, px: 1 }); };
  if (P.set === 'duo') {
    desk();
    const A = P.a, B = P.b, CA = CHARS[A](), CB = B === 'crowd' ? crowdVariant(7, RV) : CHARS[B]();
    const argue = P.act === 'argue', pA = argue ? V(-1.9, 0, -6.1) : V(-2.15, 0, -6.0), pB = argue ? V(-.35, 0, -6.4) : V(DESK.x + .05, 0, DESK.z - .58);
    if (argue) { /* спор — без столика: двое на полу */ }
    const keysA = [[0, P.ea]], keysB = [[0, P.eb]];
    if (P.act === 'stampB') keysB.unshift([0, 'stone']), keysB[1] = [tE, P.eb];
    if (P.act === 'glassesB') keysB.unshift([0, 'calm']), keysB[1] = [tE, P.eb];
    const SA = CA.spec, SB = CB.spec;
    cast.push({ C: CA, pos: pA, main: true, sp: SPK[A], fn: t => {
      const k = .5 + .5 * Math.sin(t * 9), o = { view: P.frame === 'closeB' ? 'back' : 'threeQuarter', facing: 1, keys: keysA };
      if (P.act === 'flail') { o.L = handUp(SA, -1, .5 + .5 * Math.sin(t * 7), 120, 160 + 90 * Math.sin(t * 7)); o.R = handOut(SA, 1, .6 + .4 * Math.sin(t * 6 + 1)); o.pose = { dx: 30 * Math.sin(t * 4), bob: 8 * Math.abs(Math.sin(t * 8)) }; }
      if (P.act === 'spread') { const s = E.outBack(clamp((t - tE + .1) / .3)); o.L = handOut(SA, -1, s, 240, 120); o.R = handUp(SA, 1, s, 160, 260); }   // разводит руки, правая — к табло позади
      if (P.act === 'shout') { o.mouth = 'O'; o.L = handUp(SA, -1, .7 + .3 * k, 80, 250); o.R = handOut(SA, 1, .8); o.pose = { bob: 6 * Math.abs(Math.sin(t * 9)) }; }
      if (P.act === 'laugh') { o.keys = [[0, 'smile'], [Math.max(0, tE), 'delight']]; o.R = handOut(SA, 1, .5, 90, 40); }
      if (P.act === 'cig') { o.heldR = (c, Pp, s) => cigarette(c, Pp, s); o.R = handOut(SA, 1, .9, 150, 60); }
      if (P.act === 'nod') { o.heldR = (c, Pp, s) => cigarette(c, Pp, s); o.R = handOut(SA, 1, .9, 150, 60); const n = sstep(t, tE, .15) * (1 - sstep(t, tE + .35, .2)); o.tilt = .22 * n; o.look = [.6 * n, .5 * n]; }
      if (argue) { const s = sstep(t, tE - .1, .2); o.R = { k: s * (.75 + .25 * Math.sin(t * 10)), fig: [shoulder(SA, 1)[0] + 300, shoulder(SA, 1)[1] + 40] }; o.pose = { lean: .06 * s }; }
      return o; } });
    cast.push({ C: CB, pos: pB, main: true, sp: B === 'crowd' ? '' : SPK[B], occlude: false, cut: argue ? null : [DESKBOX], fn: t => {
      const o = { view: 'threeQuarter', facing: -1, keys: keysB };
      if (P.act === 'glassesB') { const k = sstep(t, tE - .15, .18) * (1 - sstep(t, tE + .45, .2)); o.R = { k, fig: [SB.head.x || 0, SB.head.y - 12] }; }
      if (P.act === 'stampB') { const d = sstep(t, tE - .35, .25) * (1 - sstep(t, tE + .45, .25)), lift = Math.min(1, (1 - sstep(t, tE - .1, .1)) + sstep(t, tE + .08, .15)), [sx, sy, sd] = stage.project(V(DESK.x - .2, 1.09, DESK.z + .05)), px = stage.pxs() / Math.max(.3, sd);
        o.R = { k: d, to: [sx, sy - (.04 + .16 * lift) * px] };   // печать к бумаге на столике (экранная точка), удар на слове
        o.heldR = stampTool({ pad: 60 }); }
      if (P.act === 'notepad') { o.L = handOut(SB, -1, 1, 60, 40); o.heldL = (c, Pp, s) => { c.save(); c.translate(Pp[0], Pp[1]); c.scale(s, s); c.beginPath(); c.rect(-70, -96, 76, 104); c.fillStyle = '#f2ecd8'; c.fill(); c.lineWidth = 4; c.strokeStyle = INKC; c.stroke();
        c.fillStyle = 'rgba(40,40,60,.45)'; for (let i = 0; i < 6; i++) c.fillRect(-62, -84 + i * 14, 50, 4); c.fillStyle = '#c84a3a'; c.fillRect(-70, -96, 76, 10); c.restore(); }; o.look = [.3, .4]; }
      if (argue) { const s = sstep(t, tE + .05, .2); o.R = { k: s * (.75 + .25 * Math.sin(t * 9 + 2)), fig: [shoulder(SB, 1)[0] + 300, shoulder(SB, 1)[1] + 30] }; o.pose = { lean: -.05 * s }; }
      return o; } });
    // оттиск на бумаге столика после удара печатью (#24)
    if (P.act === 'stampB') overFn = (t, f) => { if (t < tE) return; const [x, y, d] = stage.project(V(DESK.x - .2, 1.09, DESK.z + .05)); if (d <= 0) return; stampMark(f.ctx, [x, y + 6], 70 * stage.pxs() / d * MPU, 'SOLD', clamp((t - tE) / .1 + .4), -.1); };   // оттиск появляется с касанием и остаётся
    // газета на столике (#224: кивает на газету с братьями) — фото двух силуэтов, колонки без чужих заголовков
    if (P.act === 'nod' || P.a === 'trader80') { const nt = canvasT(256, 320, (x, w, h) => { x.fillStyle = '#e8e2d0'; x.fillRect(0, 0, w, h); x.fillStyle = '#2a2a2a'; x.fillRect(16, 14, w - 32, 26);
        x.fillStyle = '#b8b2a0'; x.fillRect(20, 54, w - 40, 120); x.fillStyle = '#3a3a3a'; for (const cx of [90, 166]) { x.beginPath(); x.arc(cx, 92, 18, 0, 7); x.fill(); x.fillRect(cx - (cx > 100 ? 28 : 22), 112, cx > 100 ? 56 : 44, 62); }
        x.fillStyle = 'rgba(40,40,40,.45)'; for (let c = 0; c < 3; c++) for (let r = 0; r < 9; r++) x.fillRect(18 + c * 76, 186 + r * 13, 64, 5); });
      const np = new THREE.Mesh(new THREE.PlaneGeometry(.3, .38), new THREE.MeshLambertMaterial({ map: nt, fog: true })); np.rotation.x = -PI / 2; np.rotation.z = .25; np.position.set(DESK.x + .05, 1.09, DESK.z + .12); G.add(np); }
    extras([[-4.5, -12, 3], [2.6, -13.5, 2], [-7.8, -16.5, 3], [5.5, -18, 2], [-.8, -20, 3], [8.5, -12, 2], [-9.5, -10.5, 2]], { calm: panic < .3 });
    const fr = P.frame, H = 1.72;
    const camK = {
      two: [[-1.45, 2.0, -2.4], [-1.5, 1.98, -2.85], [-1.45, 1.6, -7]],
      mid: [[-1.7, 1.95, -3.1], [-1.75, 1.95, -3.5], [-1.6, 1.62, -7]],
      closeA: [[pA.x - .1, 1.92, pA.z + 2.15], [pA.x - .05, 1.9, pA.z + 1.85], [pA.x + .35, 1.6, pA.z - 2]],
      closeB: [[pA.x - .55, 2.05, pA.z + 1.75], [pA.x - .5, 2.02, pA.z + 1.55], [pB.x + .1, .75, pB.z - .3]],   // через плечо A (спиной, слева) на B
    }[fr];
    const slow = !snap;
    const fv = fr === 'closeB' ? 36 : 40;   // через плечо: табло целиком выше кадра (не режется краем)
    camera = camPath([{ p: camK[0], at: camK[2], fov: fv }, { p: camK[1], at: camK[2], fov: fv - .5 }], { dur: DUR, tStop: slow ? DUR : Math.max(.15, snap - .05), snaps: [snap], zoom: .07, accel: .15, decel: .55, creep: .01 });
  }
  // ======================================================== phone (брокер у телефонов кабинки, левая стойка)
  if (P.set === 'phone') {
    const BX = -BOOTH.front, PZ = .6, ph = [];
    hall.hidePhones(V(BX, 0, PZ), 2.6);
    const beige = paint(0xe4d2a6, { amp: .04 }), black = paint(0x23232a, { amp: .04 }), hgeo = new THREE.CapsuleGeometry(.03, .14, 3, 8); hgeo.rotateX(PI / 2);
    for (let i = 0; i < 4; i++) { const z = PZ - 1.4 + i * .8, m = i % 2 && i !== 3 ? black : beige, base = new THREE.Group(); base.position.set(BX - .45, 1.1, z); G.add(base);
      rbox(base, .22, .09, .24, m, 0, .045, 0, { r: .02, px: 1.8 }); const hs = new THREE.Mesh(hgeo, m); hs.add(new THREE.Mesh(hullGeo(hgeo), inkHull(1.6))); hs.position.set(0, .12, 0); base.add(hs);
      ph.push({ hs, i, z, free: i === 3 }); }   // свободный рычаг — аппарат справа от брокера (шнур уходит к нему, не через лицо)
    const BR = broker80(), SB = BR.spec, pos = V(BX + .55, 0, PZ + .9);
    const HS = {}, hsCol = '#e4d2a6';   // трубка — того же цвета, что аппарат на стойке (бежевый, i = 2)
    cast.push({ C: BR, pos, main: true, sp: 'BROKER', occlude: true, fn: t => ({ view: 'threeQuarter', facing: -1, keys: [[0, 'shock']], R: handsetHand(SB, 1), heldR: handset1980(hsCol, 1, HS), L: handOut(SB, -1, .6 + .3 * Math.sin(t * 5), 160, 60) }) });
    updFn = t => { for (const q of ph) { if (q.free) { q.hs.visible = false; continue; } const a = t - tE - q.i * .05, j = a > 0 ? .05 * Math.abs(Math.sin(a * 26)) * Math.exp(-a * 3.2) : 0;
      q.hs.position.y = .12 + j; q.hs.rotation.z = j * 2.5 * (q.i % 2 ? 1 : -1); } };
    // витой шнур: от микрофона трубки к аппарату на стойке
    overFn = (t, f) => { const r = cast[0].res; if (!r || !HS.mouth) return; const base = ph.find(q => q.free), [bx, by] = stage.project(V(BX - .45, 1.17, base.z)); coiledCord(f.ctx, HS.mouth, [bx, by], r.s); };
    extras([[-15, -2, 2], [-13.5, 4.5, 2], [-16.5, -6, 2]], {});
    camera = camPath([{ p: [BX + 3.1, 1.6, PZ + 3.0], at: [BX + .2, 1.38, PZ + .2], fov: 38 }, { p: [BX + 2.7, 1.58, PZ + 2.6], at: [BX + .2, 1.38, PZ + .25], fov: 37.5 }], { dur: DUR, tStop: Math.max(.15, (snap ?? tE) - .05), snaps: [snap ?? tE], zoom: .08, accel: .1, decel: .6 });
  }
  // ======================================================== sheet (крупно герой с бланком; штамп рукой клерка от края кадра)
  if (P.set === 'sheet') {
    const C = CHARS[P.who](), S = C.spec, pos = V(-3.0, 0, -6.0), clerk = clerk80();
    const raise = t => (P.raise ? E.outBack(clamp((t - tE + .05) / .3)) : 1), flut = t => (P.raise && T.tEv2 != null && t > T.tEv2 ? .1 * Math.sin((t - T.tEv2) * 30) * Math.exp(-(t - T.tEv2) * 2.5) : 0);
    let sheetP = null, sheetS = 1;
    const form = (c, Pp, s, t) => { sheetP = Pp; sheetS = s; c.save(); c.translate(Pp[0], Pp[1]); c.rotate(-.04 + flut(t)); c.scale(s, s);
      const w = 150, h = 205; c.beginPath(); c.rect(-w + 18, -h + 30, w, h); c.fillStyle = '#f4eedc'; c.fill(); c.lineWidth = 4; c.strokeStyle = INKC; c.stroke();
      c.strokeStyle = '#7a6a50'; c.lineWidth = 2; c.strokeRect(-w + 26, -h + 38, w - 16, h - 16);
      c.textAlign = 'center'; c.fillStyle = '#1a1a24'; P.form.forEach((ln, i) => { c.font = `700 ${i === 0 && P.form.length > 2 ? 24 : 30}px Bahnschrift, Arial`; c.fillText(ln, -w / 2 + 18, -h + 82 + i * 36); });
      c.fillStyle = 'rgba(40,40,60,.35)'; for (let i = 0; i < 4; i++) c.fillRect(-w + 34, -h / 2 + 70 + i * 14, w - 40, 4);
      if (P.stamp && t >= tE) { c.restore(); stampMark(c, [Pp[0] + (-w / 2 + 18) * s, Pp[1] - 4 * s], 124 * s, P.stamp, clamp((t - tE) / .1 + .4), -.12, undefined, { pad: true }); return; }
      c.restore(); };
    cast.push({ C, pos, main: true, sp: SPK[P.who], fn: t => { const o = { view: 'front', facing: 1, keys: P.faceAt ? [[0, 'calm'], [tE, P.face]] : [[0, P.face]] };
      o.R = handOut(S, 1, 1, 60, lerp(-170, -60, raise(t))); o.heldR = (c, Pp, s) => form(c, Pp, s, t);
      if (P.who === 'trader80') o.heldL = (c, Pp, s) => cigarette(c, Pp, s), o.L = handOut(S, -1, .8, 130, 40);
      return o; } });
    if (P.stamp) overFn = (t, f) => { if (!sheetP) return; const a = sstep(t, tE - .35, .3), b = sstep(t, tE + .1, .3); if (a <= 0 || b >= 1) return;
      const k = sheetS, tgt = [sheetP[0] + (-75 + 18) * k, sheetP[1] - 4 * k], lift = Math.min(1, (1 - a) + b), hand = [tgt[0] + 150 * k * lift, tgt[1] - 40 * k - 110 * k * lift];
      const L = clerk.spec.rig.armL * k, dir = [.96, .28], sh = [hand[0] + dir[0] * L * .9, hand[1] + dir[1] * L * .9];   // плечо — за кадром справа снизу на .9 длины руки (рука дотягивается)
      insertArm(f.ctx, { C: clerk, k, sh, hand, held: stampTool({ pad: 72 }), grip: 'fist', side: 1, elbow: 1, noExt: false, lit: 'auto' }); };
    extras([[-5.5, -12, 3], [-1.5, -13, 2], [-8.5, -15, 2], [1.5, -17, 3]], { calm: panic < .3 });
    camera = camPath([{ p: [-2.7, 1.52, -4.55], at: [-2.95, 1.3, -6.4], fov: 40 }, { p: [-2.72, 1.5, -4.8], at: [-2.95, 1.3, -6.4], fov: 39.5 }], { dur: DUR, tStop: Math.max(.12, (snap ?? DUR) - .05), snaps: [snap], zoom: .08, accel: .1, decel: .6, creep: .01 });
  }
  // ======================================================== crowd
  if (P.set === 'crowd') {
    const act = P.act;
    if (act === 'wide') { boardFn = boardFor(P); extras([[-6, -23.5, 4], [-1, -24.5, 4], [4.5, -24, 3], [-3.5, -27, 4], [3, -27.5, 3], [-9.5, -25, 3], [8.5, -25.5, 3], [0, -22.5, 3]], { paper: .1 });   // не ближе ~11 м к камере: фигуры целиком, ступни не уходят за нижний край
      for (const c of cast) c.dir = V(0, 0, -1), c.watch = true;
      camera = camPath([{ p: [4.6, 2.9, -10.4], at: [0, 3.9, -30], fov: 46 }, { p: [4.2, 2.9, -11.8], at: [0, 3.95, -30], fov: 45.5 }], { dur: DUR, tStop: Math.max(.15, (snap ?? DUR * .5) - .05), snaps: [snap ?? Math.max(.4, DUR * .5)], zoom: .07, accel: .1, decel: .6 }); }   // камера справа от ринга 1 (не над ямой)
    if (act === 'pocket' || act === 'walk' || act === 'argue2') {
      const spots = act === 'pocket' ? [V(-2.6, 0, -6.4), V(-1.3, 0, -6.9), V(.1, 0, -6.3)] : [V(-.2, 0, -6.4)];   // walk: начинает правее центра — к концу плана выходит за правый край
      spots.forEach((p, i) => { const C = act === 'walk' ? broker80() : crowdVariant(20 + i, RV), S = C.spec;
        cast.push({ C, pos: p, main: true, fn: t => {
          if (act === 'walk') { const L = 6, d = clamp((t - tE + .15) * 1.9, 0, L), w = d > 0 && d < L ? 1 : 0, g = gaitPose(C, 'walk', d, { view: 'side', facing: 1, w, stride: 170 });
            cast[0].pos = V(p.x + d, 0, p.z); return { view: 'side', facing: 1, keys: [[0, 'calm']], pose: g.pose, swing: g.swing }; }
          const k = sstep(t, tE - .15, .35), hand = [shoulder(S, 1)[0] + 30, shoulder(S, 1)[1] + 230];
          const o = { view: 'threeQuarter', facing: i === 0 ? 1 : -1, keys: [[0, 'calm'], [tE, 'smug']], R: k < 1 ? { k: 1, fig: [lerp(shoulder(S, 1)[0] + 120, hand[0], k), lerp(shoulder(S, 1)[1] - 40, hand[1], k)] } : { k: 1, fig: hand } };
          const sc = 1 - sstep(t, tE + .15, .15); if (sc > .02) o.heldR = (c, Pp, s) => paperIn(0, 0)(c, Pp, s * sc);   // бланк уходит в карман вместе с кистью
          return o; } }); });
      extras([[-5, -13, 3], [-1, -15, 3], [3, -14, 2], [-7.5, -17, 3], [5, -18, 2]], { calm: true, paper: .5 });
      camera = camPath([{ p: [-1.1, 1.95, -2.4], at: [-1.1, 1.5, -7], fov: 42 }, { p: [-1.15, 1.93, -2.8], at: [-1.1, 1.5, -7], fov: 41.5 }], { dur: DUR, tStop: Math.max(.15, (snap ?? tE) - .05), snaps: [snap ?? tE], zoom: .07, accel: .1, decel: .6 }); }
    if (act === 'calm') { desk(); const C = clerk80(), S = C.spec;
      cast.push({ C, pos: V(DESK.x + .05, 0, DESK.z - .58), main: true, occlude: false, cut: [DESKBOX], fn: t => { const y = sstep(t, tE - .1, .25) * (1 - sstep(t, tE + .9, .3));
        return { view: 'threeQuarter', facing: -1, keys: [[0, 'calm']], mouth: y > .3 ? 'O' : undefined, eyes: y > .3 ? 'closed' : undefined, L: handUp(S, -1, y, 60, 300), R: handUp(S, 1, y * .9, 60, 290) }; } });
      extras([[-5, -13, 2], [3.5, -15, 1], [-8, -18, 2], [6, -20, 1], [-2.5, -19, 1]], { calm: true, paper: 0 });
      camera = camPath([{ p: [2.9, 2.25, -3.5], at: [-1.0, 1.3, -7.2], fov: 42 }, { p: [2.6, 2.2, -3.9], at: [-1.0, 1.3, -7.2], fov: 41.5 }], { dur: DUR, tStop: DUR, accel: .3, decel: .4 }); }   // вне ринга 1 (не над ямой)
    if (act === 'iou') { hall.setPaperText('IOU'); updFn = t => hall.setPapers(t, tE, RING1, camera(t).pos);
      for (let i = 0; i < 18; i++) { const a = (i / 18) * 2 * PI, rr = 4.85; const pos = V(RING1.c.x + Math.cos(a) * rr, .6, RING1.c.z + Math.sin(a) * rr);
        if (Math.sin(a) > .5) continue; cast.push({ C: crowdVariant(40 + i, RV), pos, dir: RING1.c.clone().sub(pos).setY(0).normalize(), kind: 'shout', seed: R() * 100, paper: R() < .6, occlude: true }); }
      extras([[-8, -2, 3], [7.5, 0, 3], [-6, 10, 2], [6.5, 9, 2]], { paper: .7 });
      camera = camPath([{ p: [2.5, 3.0, 15.5], at: [0, 1.6, 2], fov: 46 }, { p: [2.2, 3.0, 14.2], at: [0, 1.7, 2], fov: 45.5 }], { dur: DUR, tStop: Math.max(.15, (snap ?? tE) - .05), snaps: [snap ?? tE], zoom: .07, accel: .1, decel: .6 }); }
  }
  // ======================================================== floor (бланки IOU сыплются на пол и остаются лежать)
  if (P.set === 'floor') {
    const N = 26, tex = canvasT(128, 86, (x, w, h) => { x.fillStyle = '#f4eedc'; x.fillRect(0, 0, w, h); x.strokeStyle = '#7a6a50'; x.lineWidth = 3; x.strokeRect(2, 2, w - 4, h - 4); x.font = '700 40px Bahnschrift, Arial'; x.textAlign = 'center'; x.fillStyle = '#9a2a1a'; x.fillText('IOU', w / 2, h / 2 + 14); });
    const mat = paint(0xffffff, { map: tex, amp: .02, side: THREE.DoubleSide, emissive: 0x2a2620 }), m = new THREE.InstancedMesh(new THREE.PlaneGeometry(.27, .18), mat, N); m.frustumCulled = false; G.add(m);
    const F = Array.from({ length: N }, (_, i) => ({ x: -1.5 + R() * 3, z: -8.6 + R() * 2.2, d: i * .045 + R() * .05, ry: R() * 6, h: 1.6 + R() * .8, sw: (R() - .5) * 1.2 }));
    const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), Eu = new THREE.Euler(0, 0, 0, 'YXZ');   // YXZ: поворот вокруг вертикали мира, лист не переворачивается (текст IOU не зеркалится)
    updFn = t => { F.forEach((p, i) => { const q = t - tE - p.d; if (q < 0) { m.setMatrixAt(i, M.makeScale(0, 0, 0)); return; } const fall = clamp(q / .75), y = lerp(p.h, .004 + i * .0004, E.inCubic(fall));
      Eu.set(fall < 1 ? -PI / 2 + .45 * Math.sin(q * 9) * (1 - fall) : -PI / 2, p.ry + q * (1 - fall) * 2, fall < 1 ? .5 * Math.sin(q * 7) * (1 - fall) : 0); Q.setFromEuler(Eu);
      m.setMatrixAt(i, M.compose(V(p.x + p.sw * (1 - fall) * .3, y, p.z), Q, V(1, 1, 1))); }); m.instanceMatrix.needsUpdate = true; };
    camera = camPath([{ p: [0.2, 2.3, -5.4], at: [0, 0, -7.5], fov: 42 }, { p: [0.15, 2.15, -5.6], at: [0, 0, -7.5], fov: 41.5 }], { dur: DUR, tStop: DUR, accel: .3, decel: .4 });
  }

  // ---- поза массовки ----
  const extraPose = (ag, t) => { const S = ag.C.spec, s = ag.seed, f = 1.4 + h01(s) * 1.2, ph = h01(s, 1) * 6, k = .5 + .5 * Math.sin(t * f * 2 * PI * .7 + ph);
    const face = panic > .8 ? (h01(s, 3) < .5 ? 'scared' : 'shock') : panic > .3 ? (h01(s, 3) < .5 ? 'worried' : 'question') : h01(s, 3) < .5 ? 'calm' : 'smile';
    const o = { view: ag.view, facing: ag.facing, keys: [[0, face]] };
    if (ag.watch) { o.view = 'back'; return o; }
    if (ag.kind === 'calm') { o.R = handOut(S, 1, .3 + .2 * k); return o; }
    o.mouth = panic > .3 ? MOUTH[Math.floor(t * (5 + 3 * h01(s, 2)) + s) % MOUTH.length] : undefined;
    o.R = ag.paper ? handUp(S, 1, .55 + .45 * k, 50, 230 + 80 * k) : h01(s, 6) < .5 ? handOut(S, 1, k) : handUp(S, 1, k * .8);
    if (ag.paper) o.heldR = paperIn(t, ph);
    return o; };
  // вид фигур (раз на план, по камере середины)
  const cm = camera(DUR * .5), cp = V(...cm.pos), fwd = V(...cm.target).sub(cp).setY(0).normalize(), right = V(-fwd.z, 0, fwd.x);
  for (const ag of cast) if (!ag.main && ag.dir) { const toCam = cp.clone().sub(ag.pos).setY(0).normalize(), c = ag.dir.dot(toCam), fc = Math.sign(ag.dir.dot(right)) || 1;
    Object.assign(ag, c > .8 ? { view: 'front', facing: fc } : c > .15 ? { view: 'threeQuarter', facing: fc } : c > -.55 ? { view: 'side', facing: fc } : { view: 'back', facing: fc }); }
  let cache = { t: -1, v: [] };
  const items = t => { if (cache.t === t) return cache.v; const v = cast.map((ag, i) => { const o = ag.fn ? ag.fn(t) : extraPose(ag, t);
    const it = { C: ag.C, pos: ag.pos, o: { ...o, sp: ag.sp || '' }, T: film(t), occlude: ag.occlude ?? true, cut: ag.cut, seed: 3 + i % 7, ref: ag }; return it; }); return (cache = { t, v }).v; };
  return {
    duration: DUR,
    scenes: [{ id: 'comex:' + o.pre, from: 0, to: DUR, set: hall, camera: t => camera(o.camT !== undefined && o.camT !== '' ? +o.camT : t), look,
      update(t) { boardFn(t); updFn(t); SH.hideAll(); items(t).forEach((it, i) => SH.set(i, it.pos, [.85, .5], .5)); },
      chars(t) { const L = items(t); figs.draw(L, t); for (const it of L) it.ref.res = it.res; },
      over(t, f) { overFn(t, f); } }],
    transitions: [],
  };
}
