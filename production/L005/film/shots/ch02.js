// film/shots/ch02.js — постановка гл. 2 «Two Blows» L005 (исполнитель гл. 0–4). Помощники — ch00.js. Подача — «как у него» (энергия ×1.1 к его гл. 3):
// в аниматике глава была ниже цели — здесь энергия камерой: 2,5D-движения гостиной 1971 и офиса (наезды с дожимом, облёт), проезды пустыни, рывки на ударах.
import { clamp, lerp, E, W, H, toS, A, INK, RED, CREAM, MONO, SERIF, hero, scene, txt, person, stampMark, stampStrike, bigNum, billAt, pop, ez, hash01, drawItem, PR, LOC,
  wt, fv, fvTravel, mv, who, up, sit, rel, ex, reach, spread, walkTo, onDesk, tag, item, hiMark, tplAt, insetPlate, vignette, gusher, bunkerDesk, stamp } from './ch00.js';
import { armTo, WOOD, LOW, lower3, numCard, bigTV, titleLeaf } from './ch00.js';
import { calendar } from './ch00.js';
import { sheet } from './ch01.js';
import { skipAll, plaque } from './lib.js';
import { portrait, V1 } from '../act.js';
import { xMark } from './ch00.js';

const LY = LOC['L04-libya61'], HOF = LOC['L06-hunt-office'], LV = LOC['L05-living71'];
// грузовик 60-х (экран): P — низ по центру, s — масштаб, dir — куда едет (1 вправо)
export function truck(c, P, s, dir = 1, col = '#7a6a48') { c.save(); c.translate(P[0], P[1]); c.scale(s * dir, s); c.lineJoin = 'round'; c.lineWidth = 6; c.strokeStyle = INK;
  c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.ellipse(0, 4, 300, 22, 0, 0, 7); c.fill();
  c.fillStyle = col; c.beginPath(); c.roundRect(-280, -170, 330, 130, 10); c.fill(); c.stroke(); c.fillStyle = 'rgba(0,0,0,.22)'; c.fillRect(-276, -90, 322, 46);   // кузов, тень по низу
  c.fillStyle = '#9a8a60'; c.beginPath(); c.moveTo(-284, -170); c.quadraticCurveTo(-115, -250, 54, -170); c.closePath(); c.fill(); c.stroke(); for (let i = 1; i < 4; i++) { c.beginPath(); c.moveTo(-284 + i * 84, -170); c.lineTo(-284 + i * 84, -205 + Math.abs(i - 2) * 12); c.lineWidth = 3; c.stroke(); } c.lineWidth = 6;   // тент
  c.fillStyle = '#c8b48a'; c.beginPath(); c.moveTo(60, -40); c.lineTo(60, -190); c.lineTo(170, -190); c.lineTo(230, -110); c.lineTo(280, -100); c.lineTo(280, -40); c.closePath(); c.fill(); c.stroke();   // кабина
  c.fillStyle = '#9ab4c8'; c.beginPath(); c.moveTo(85, -120); c.lineTo(85, -175); c.lineTo(160, -175); c.lineTo(205, -120); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = '#ffe9a8'; c.beginPath(); c.arc(270, -70, 12, 0, 7); c.fill(); c.stroke(); c.fillStyle = '#5a4a30'; c.fillRect(230, -50, 60, 14);   // фара, бампер
  for (const wx of [-190, 190]) { c.fillStyle = '#1a1a1e'; c.beginPath(); c.arc(wx, -30, 46, 0, 7); c.fill(); c.stroke(); c.fillStyle = '#8a8a90'; c.beginPath(); c.arc(wx, -30, 18, 0, 7); c.fill(); }
  c.restore(); }
// пыль из-под колёс (экран)
const dust = (c, P, s, t, a = 1) => { for (let i = 0; i < 6; i++) { const u = (t * 1.4 + i / 6) % 1, X = P[0] - 260 * s - u * 220 * s, Y = P[1] - 30 * s - u * 60 * s, r = (40 + 90 * u) * s;
  const g = c.createRadialGradient(X, Y, 0, X, Y, r); g.addColorStop(0, `rgba(230,180,120,${(.4 * (1 - u) * a).toFixed(3)})`); g.addColorStop(1, 'rgba(230,180,120,0)'); c.fillStyle = g; c.beginPath(); c.arc(X, Y, r, 0, 7); c.fill(); } };
// Никсон в ламповом ТВ гостиной (плоскость tv): ч/б портрет, развёртка; on 0..1 — включение (точка -> картинка)
function tvNixon(c, v, t, on = 1) { if (on <= 0) return; LV.plane(c, v, 'tv', (x, w, h) => { x.save(); x.fillStyle = '#0a0c10'; x.fillRect(0, 0, w, h);
  const k = clamp(on); x.beginPath(); x.rect(w / 2 - w / 2 * k, h / 2 - h / 2 * Math.max(.02, k * k), w * k, h * Math.max(.02, k * k)); x.clip();
  x.filter = 'grayscale(1) contrast(1.1)'; portrait(x, w, h, (cc, A0, fs) => person(cc, V1, t, 0, { C: hero('nixon71'), at: A0, fs, view: 'front', keys: [[0, 'stone']], sp: '' }), { head: .34, bg0: '#9aa4b0', bg1: '#4a5260' });
  x.filter = 'none'; x.fillStyle = 'rgba(0,0,0,.2)'; for (let y = 0; y < h; y += 4) x.fillRect(0, y, w, 2); x.fillStyle = `rgba(200,230,255,${(.08 + .05 * Math.sin(t * 30)).toFixed(3)})`; x.fillRect(0, 0, w, h); x.restore(); }); }
// голубой отсвет ТВ на комнате (мягко, без мигания кадра)
const tvGlow = (c, v, a = 1) => { const P = toS(v, [233, 460]), g = c.createRadialGradient(P[0], P[1], 0, P[0], P[1], 700 * v.k * .8); g.addColorStop(0, `rgba(150,190,255,${(.18 * a).toFixed(3)})`); g.addColorStop(1, 'rgba(150,190,255,0)'); c.save(); c.globalCompositeOperation = 'screen'; c.fillStyle = g; c.fillRect(0, 0, W, H); c.restore(); };
// семья за столом 1971: жена (chairL), муж (chairC)
const wife = (o = {}) => sit(LV.L, 'wife71', 'chairL', { view: 'threeQuarter', facing: 1, keys: [[0, 'calm']], light: [.8, -.6], ...o });
const husb = (o = {}) => sit(LV.L, 'husband71', 'chairC', { view: 'threeQuarter', facing: -1, keys: [[0, 'stone']], light: [.8, -.6], ...o });
// миска картошки на столе (экран)
const bowl = (c, P, s) => { c.save(); c.translate(P[0], P[1]); c.scale(s, s); c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.ellipse(4, 30, 90, 18, 0, 0, 7); c.fill();
  for (let i = 0; i < 7; i++) { c.fillStyle = '#e6c87a'; c.beginPath(); c.ellipse(-50 + (i % 4) * 32, -6 - (i > 3 ? 18 : 0), 24, 18, 0, 0, 7); c.fill(); c.lineWidth = 3; c.strokeStyle = '#8a6a2a'; c.stroke(); }
  c.fillStyle = '#d8e0e8'; c.beginPath(); c.moveTo(-90, 0); c.quadraticCurveTo(0, 70, 90, 0); c.closePath(); c.fill(); c.lineWidth = 5; c.strokeStyle = INK; c.stroke(); c.restore(); };
// шлагбаум у вышки (экран): P — стойка, len — длина, a — опущен 0
const barrier = (c, P, s) => { c.save(); c.translate(P[0], P[1]); c.scale(s, s); c.lineWidth = 6; c.strokeStyle = INK; c.fillStyle = '#4a4a50'; c.fillRect(-14, -150, 28, 150); c.strokeRect(-14, -150, 28, 150);
  for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? '#f2ece0' : '#c22a24'; c.fillRect(14 + i * 70, -140, 70, 26); } c.strokeRect(14, -140, 560, 26); c.restore(); };

export const SHOTS = {
  // #71 (вместо T-doc ядра) газетная вырезка RICHEST MEN ALIVE на столе в Ливии; на «estimates» рука Банкера ставит штамп BY SOME ESTIMATES
  '2|By some estimates': x => { const { t } = x, te = wt(x, 'estimates');
    insetPlate(x, LY, [900, 640, 1.4], { desk: WOOD.desert, flat: true, dk: .07, over: c => { vignette(c, .5); sheet(c, [W / 2 - 30, H * .54], 860, 760, [['THE WORLD\'S', 52, .12, '#3a3040'], ['RICHEST MEN ALIVE', 72, .23], ['—', 0, .38], ['—', 0, .46], ['—', 0, .54], ['—', 0, .62], ['—', 0, .7]], .025, '#ece4cf');
      armTo(c, hero('bunker61'), [W / 2 - 500, H * .78], [W / 2 - 900, H + 300], 3, { grip: 'pinch' }); stamp(c, x, hero('bunker61'), 'BY SOME ESTIMATES', [W / 2 + 10, H * .64], te, { w: 560 }); } }); },
  // #83 (вместо T-split ядра) ламповый ТВ крупно: на экране $1 → золотой слиток; на «dollars» доллар, на «gold» стрелку перечёркивает крест, окошко обмена закрывается
  '2|from now on, dollars': x => { const { t } = x, td = wt(x, 'dollars'), tg = wt(x, 'gold');   // #83 ТВ крупно: $1 → GOLD, на «gold» крест маркером на экране
    insetPlate(x, LV, [700, 480, 1.3], { dk: .05, cast: [wife({ look: [-.8, 0] }), husb({ look: [-.8, 0] })], over: c => { vignette(c, .5); bigTV(c, t, (q, w, h) => { q.fillStyle = '#bfc4c8'; q.fillRect(0, 0, w, h); q.save(); q.filter = 'grayscale(1)';
      const kd = E.outBack(clamp((t - td + .05) / .25)); if (kd > 0) { q.save(); q.translate(w * .25, h * .5); q.scale(kd, kd); q.fillStyle = '#eef2e6'; q.fillRect(-w * .18, -h * .14, w * .36, h * .28); q.lineWidth = 4; q.strokeStyle = '#1a1a1a'; q.strokeRect(-w * .18, -h * .14, w * .36, h * .28); txt(q, '$1', 0, 0, h * .17, '#1a1a1a', { font: SERIF }); q.restore(); }
      q.save(); q.translate(w * .76, h * .52); q.fillStyle = '#9a9a9a'; q.beginPath(); q.moveTo(-w * .15, h * .1); q.lineTo(w * .15, h * .1); q.lineTo(w * .11, -h * .09); q.lineTo(-w * .11, -h * .09); q.closePath(); q.fill(); q.lineWidth = 4; q.stroke(); txt(q, 'GOLD', 0, 0, h * .1, '#1a1a1a'); q.restore();
      q.strokeStyle = '#1a1a1a'; q.lineWidth = 8; q.beginPath(); q.moveTo(w * .45, h * .5); q.lineTo(w * .58, h * .5); q.lineTo(w * .54, h * .44); q.moveTo(w * .58, h * .5); q.lineTo(w * .54, h * .56); q.stroke(); q.restore(); });
      xMark(c, x, hero('husband71'), [W / 2 - 40, H / 2 + 10], 110, tg, 'GOLD ✗'); } }); },

  '2|Bunker and the oil company': x => { const { t } = x, L = LY.L, v = fvTravel(x, L, [600, 600, 1.25], [780, 640, 1.5], { t1: x.d * .8 }), tb = wt(x, 'bp');
    const B = up(L, 'bunker61', 'near', { dx: -250, dy: 20, facing: 1, keys: ex(x, 'calm', 'smile', 'bp'), look: [.4, -.1] });
    const k = clamp((t - tb + .9) / 1.1), TP = [lerp(1700, 1180, E.outCubic(k)), 880];
    scene(x, L, v, { flat: true, cast: [B], items: [{ y: 880, draw: c => { const S = toS(v, TP), s = .62 * v.k; dust(c, S, s, t, 1 - E.outCubic(k) * .7); truck(c, S, s, -1); } }] }); },
  // #68 ВСТАВКА вышка Сарир: на «strike» из скважины бьёт фонтан нефти
  '2|strike oil in the Libyan': x => { const { t } = x, L = LY.L, v = fv(x, L, [1250, 470, 1.6], { dy: -40, dk: .06 }), ts = wt(x, 'strike', .02);
    scene(x, L, v, { flat: true, items: [{ y: 701, draw: c => gusher(c, toS(v, [1268, 690]), toS(v, [1268, 150]), v.k * 1.1, t - ts + .05) }] }); },
  // #69 КРУПНО Банкер в шляпе задирает голову (surprised): сверху дождь нефтяных капель
  '2|Not a little oil': x => { const { t } = x, L = LY.L, v = fv(x, L, [960, 800, 1.6], { dy: -25, dk: .07 });
    const B = up(L, 'bunker61', 'near', { dy: 160, facing: 1, view: 'front', keys: [[0, 'surprised']], look: [0, -.7 * ez(t, .1, .35)] }); B.R = reach(t, .5, rel(B, 120, 760), { hold: .8 });
    scene(x, L, v, { flat: true, cast: [B], over: c => { c.save(); c.fillStyle = 'rgba(23,16,11,.85)'; for (let i = 0; i < 14; i++) { const u = (t * 1.6 + hash01(i)) % 1, X = W * (.15 + .7 * hash01(i + 9)), Y = -40 + u * (H + 80); c.beginPath(); c.ellipse(X, Y, 4, 12, 0, 0, 7); c.fill(); } c.restore(); } }); },
  // #72 СРЕДНИЙ Банкер у вышки: руки в боки, на «richest» ярлык ONE OF THE RICHEST MEN ALIVE (smug)
  '2|it made him one of the richest': x => { const { t } = x, L = LY.L, v = fv(x, L, [1150, 800, 1.6], { dx: 30, dk: .06 }), tr = wt(x, 'richest');
    const B = up(L, 'bunker61', 'near', { dx: 220, dy: 90, facing: -1, keys: ex(x, 'calm', 'smug', 'richest') }); const k = ez(t, tr - .3, .3);
    if (k > 0) { B.L = { k, to: [B.at[0] - 150 * B.fs, B.at[1] - 420 * B.fs] }; B.R = { k, to: [B.at[0] + 150 * B.fs, B.at[1] - 420 * B.fs] }; B.pose = { dy: -10 * k }; }
    scene(x, L, v, { flat: true, cast: [B], over: c => tag(c, 'ONE OF THE RICHEST MEN ALIVE', [W * .45, H * .16], t, tr, { size: 54 }) }); },
  // #73 ОБЩИЙ к лагерю едут военные грузовики (панорама влево), Каддафи (немой) у грузовика; MUAMMAR GADDAFI — 1969 — подпись ядра
  '2|Then a young colonel': x => { const { t } = x, L = LY.L, v = fvTravel(x, L, [1150, 640, 1.4], [820, 660, 1.55], { t1: x.d * .85 });
    const G = up(L, 'gaddafi69', 'near', { dx: -60, dy: -60, facing: -1, keys: [[0, 'stone']], sp: '' });
    scene(x, L, v, { flat: true, cast: [G], items: [{ y: 700, draw: c => [0, 1, 2].forEach(i => dust(c, toS(v, [lerp(1700 + i * 140, 1250 + i * 140, clamp(t / x.d)), 690]), .5 * v.k, t + i * .3, .7)) }] }); },
  // #74 КРУПНО Каддафи: на «power» поднимает кулак, вспыхивает 1969 (stone)
  '2|takes power': x => { const { t } = x, L = LY.L, v = fv(x, L, [820, 820, 1.6], { dk: .08 }), tp = wt(x, 'power');
    const G = up(L, 'gaddafi69', 'near', { dx: -140, dy: 150, facing: 1, view: 'front', keys: [[0, 'stone']], sp: '' }); G.R = reach(t, tp, rel(G, 180, 800), { come: .25 });
    scene(x, L, v, { flat: true, cast: [G], over: c => bigNum(c, '1969', W * .74, H * .2, 190, clamp((t - tp) / .25), CREAM) }); },
  // #76 ОБЩИЙ вышка, лагерь пустеет: Каддафи у вышки, на «takes» его рука бьёт штамп NATIONALIZED по вышке
  '2|Libya takes Bunker': x => { const { t } = x, L = LY.L, v = fv(x, L, [1150, 700, 1.45], { dx: -30, dk: .06 }), tt = wt(x, 'takes');
    const G = { ...up(L, 'gaddafi69', 'near', { facing: 1, keys: ex(x, 'stone', 'smug', 'takes'), sp: '', look: [.4, -.3] }), at: [960, 990], fs: L.fsAt(990) };
    scene(x, L, v, { flat: true, cast: [G],
      over: c => stamp(c, x, hero('gaddafi69'), 'NATIONALIZED', toS(v, [1268, 640]), tt, { w: 520, side: 1 }) }); },
  // #77 ВСТАВКА радиоприёмник на столе офиса: на «Libya» шкала загорается; табличка RADIO · JUNE 11, 1973
  '2|RADIO: As of today': x => { const { t } = x, tl = wt(x, 'libya');
    insetPlate(x, HOF, [900, 560, 1.4], { desk: WOOD.hunt, dk: .07, over: c => { vignette(c, .5); const P = [W * .5, H * .58]; item(c, 'radio', P, 1.9, t > tl ? t : 0);
      if (t > tl) { c.save(); c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(P[0] + 237, P[1] - 142, 0, P[0] + 237, P[1] - 142, 260); g.addColorStop(0, `rgba(255,200,110,${(.5 * ez(t, tl, .2)).toFixed(3)})`); g.addColorStop(1, 'rgba(255,160,60,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H); c.restore(); }
      for (let i = 0; i < 3; i++) { const u = (t * 1.2 + i / 3) % 1; c.save(); c.strokeStyle = `rgba(255,230,180,${(.5 * (1 - u)).toFixed(3)})`; c.lineWidth = 6; c.beginPath(); c.arc(P[0] - 180, P[1], 220 + u * 200, Math.PI * .75, Math.PI * 1.25); c.stroke(); c.restore(); }
      tag(c, 'RADIO · JUNE 11, 1973', [W * .5, H * .14], t, .05, { size: 56 }); } }); },
  // #78 СРЕДНИЙ Банкер вскакивает из-за стола (shock), юрист с портфелем; «Can they do that?»
  '2|BUNKER: Can they do that': x => { const { t } = x, L = HOF.L, c3 = mv(x, L, 'pushIn', { u0: .05, u1: .25, su: 0 });
    const B = bunkerDesk({ keys: [[0, 'shock']], sp: 'BUNKER', pose: { legs: [], dy: -190 * ez(t, 0, .35) }, look: [.4, 0] }); delete B.L; delete B.R; spread(B, t, .25, 230, 380, 2);
    const Lw = up(L, 'lawyer5', 'frontR', { facing: -1, keys: [[0, 'stone']], look: [-.3, -.1] });
    scene(x, L, c3, { cast: [B, Lw], items: [{ z: 6.0, draw: (c, r, V) => { const P = [1300, 945], v = V(P), S = toS(v, P); caseAt(c, [S[0], S[1]], .62 * v.k, 0); } }] }); },
  // #79 КРУПНО юрист, Банкер в кадре: «They just did.» — на «did» защёлкивает портфель (stone)
  '2|LAWYER: They just did': x => { const { t } = x, L = HOF.L, c3 = mv(x, L, 'orbitL', { u0: .3, u1: .55, su: .2, z: 1.3, zx: 200, zy: -40 }), td = wt(x, 'did');
    const Lw = up(L, 'lawyer5', 'frontR', { dx: -40, facing: -1, keys: ex(x, 'stone', 'annoyed', 'did') }); Lw.L = { k: 1, to: rel(Lw, 120, 440) }; Lw.R = A.hand(t, [[0, rel(Lw, 140, 560)], [td - .1, rel(Lw, 140, 560)], [td, rel(Lw, 150, 470)]]); if (t > td && t < td + .15) Lw.pose = { dy: 4 };
    const B = bunkerDesk({ keys: [[0, 'sad']], look: [.5, 0] });
    scene(x, L, c3, { cast: [B, Lw], over: (c, r) => { onDesk(c, r[0]); const l = r[1]; if (l) caseAt(c, [(l.hl[0] + l.hr[0]) / 2, l.hl[1] + 6 * l.s], l.s * 1.05, 1 - E.outCubic(clamp((t - td + .1) / .12)), true); } }); },
  // #80 ОБЩИЙ гостиная 1971 (2,5D наезд): семья за ужином; на «home» ламповый ТВ включается (точка → Никсон)
  '2|Reason two came from home': x => { const { t } = x, L = LV.L, c3 = fv(x, L, [760, 480, 1.28], { dx: -40, dk: .08 }), th = wt(x, 'home');
    const on = clamp((t - th) / .25);
    scene(x, L, c3, { cast: [wife({ keys: ex(x, 'calm', 'question', 'home'), look: [-.6 * ez(t, th, .3), 0] }), husb({ look: [-.3, .2] })], over: (c, r) => { tvNixon(c, c3, t, on); tvGlow(c, c3, on); onDesk(c, r[0]); onDesk(c, r[1]); } }); },
  // #81 гостиная: календарь на стене — на «August» на гвоздь падает листок AUG 15, 1971 (шаблон ядра), проезд
  '2|August 1971': x => { const { t } = x, L = LV.L, c3 = fv(x, L, [960, 500, 1.05], { dx: 20, dk: .05, g: 1 });
    scene(x, L, c3, { cast: [wife({ look: [-.6, 0] }), husb({ look: [-.6, 0] })], back: c => calendar(c, x, toS(c3, [420, 180]), 180 * c3.k, ['AUG 15, 1971'], wt(x, 'august', .02)), over: () => { tvNixon(x.ctx, c3, t, 1); tvGlow(x.ctx, c3); } }); },
  // #82 ВСТАВКА ТВ — Никсон (RICHARD NIXON — AUG 15, 1971 — подпись ядра): медленный наезд на экран
  '2|President Nixon goes on TV': x => { const { t } = x; insetPlate(x, LV, [700, 480, 1.3], { dk: .05, cast: [wife({ look: [-.8, 0] }), husb({ look: [-.8, 0] })], over: c => { vignette(c, .5); bigTV(c, t, (q, w, h) => { q.save(); q.filter = 'grayscale(1) contrast(1.1)';
    portrait(q, w, h, (cc, A0, fs) => person(cc, V1, t, 0, { C: hero('nixon71'), at: A0, fs, view: 'front', keys: [[0, 'stone']], sp: '' }), { head: .34, bg0: '#9aa4b0', bg1: '#4a5260' }); q.restore(); }); } }); },   // #82 ТВ крупно
  // #84 ОБЩИЙ семья у ТВ: на «night» за окном зажигаются окна соседей (2,5D облёт)
  '2|Most families watching': x => { const { t } = x, L = LV.L, c3 = fv(x, L, [1160, 470, 1.3], { dx: 40, dk: .06 }), tn = wt(x, 'night');
    scene(x, L, c3, { cast: [wife({ look: [-.7, 0] }), husb({ look: [-.7, 0] })], back: c => { [[985, 302], [1030, 302], [1120, 300], [1162, 300], [1205, 302]].forEach(([px, py], i) => {
      const a = clamp((t - tn + .55 - i * .06) / .1); if (a <= 0) return; const v = c3, S = toS(v, [px, py]); c.save(); c.globalAlpha = a; c.fillStyle = '#ffd88a'; c.shadowColor = '#ffb84a'; c.shadowBlur = 12; c.fillRect(S[0] - 9 * v.k, S[1] - 12 * v.k, 18 * v.k, 24 * v.k); c.restore(); }); },
      over: () => {} }); },
  // #85 СРЕДНИЙ муж пожимает плечами на «shrugged» (calm)
  '2|just shrugged': x => { const { t } = x, L = LV.L, c3 = fv(x, L, [980, 470, 1.6], { dx: -20, dk: .05 }), ts = wt(x, 'shrugged');
    const Hu = husb({ keys: ex(x, 'stone', 'stone', 'shrugged') }); if (t > ts - .3) { spread(Hu, t, ts, 200, 250, .6); Hu.pose = { legs: [], dy: -10 * Math.sin(Math.PI * clamp((t - ts + .1) / .6)) }; }
    scene(x, L, c3, { cast: [wife({ look: [.5, 0] }), Hu], over: (c, r) => { tvGlow(c, c3.view || c3); onDesk(c, r[0]); onDesk(c, r[1], { L: t < ts - .3 || t > ts + 1, R: t < ts - .3 || t > ts + 1 }); } }); },
  // #86 СРЕДНИЙ жена и муж: «Does that change anything?» — жена кивает на ТВ (question)
  '2|WIFE: Does that change': x => { const { t } = x, L = LV.L, c3 = fv(x, L, [700, 470, 1.6], { dx: 20, dk: .05 });
    const Wf = wife({ keys: [[0, 'question']], sp: 'WIFE', look: [.5, 0] }); Wf.L = reach(t, .55, rel(Wf, -220, 300), { from: L.hands('chairL').L.to, hold: .7 }); if (t > .45 && t < 1.25) Wf.look = [-.8, 0];
    scene(x, L, c3, { cast: [Wf, husb({ keys: [[0, 'stone']], look: [.2, .3] })], over: (c, r) => { tvGlow(c, c3.view || c3); onDesk(c, r[0], { L: !(t > .2 && t < 1.6) }); onDesk(c, r[1]); } }); },
  // #87 КРУПНО муж, жена в кадре: «Pass the potatoes.» — на «potatoes» жена пододвигает миску (stone)
  '2|HUSBAND: Pass the potatoes': x => { const { t } = x, L = LV.L, c3 = fv(x, L, [860, 450, 1.5], { dx: 15, dk: .06 }), tp = wt(x, 'potatoes');
    const Wf = wife({ keys: [[0, 'stone']], look: [.5, .2] }), k = ez(t, tp - .1, .4), BP = [lerp(780, 860, k), 532]; Wf.R = A.hand(t, [[0, L.hands('chairL').R.to], [tp - .15, [BP[0] - 34, 528]], [tp + .3, [826, 528]], [tp + .7, L.hands('chairL').R.to]]);
    scene(x, L, c3, { cast: [Wf, husb({ keys: [[0, 'stone']], sp: 'HUSBAND', look: [-.2, .2] })], items: [{ y: 2000, draw: c => bowl(c, toS(c3, BP), .5 * c3.k) }], over: (c, r) => { tvGlow(c, c3.view || c3); onDesk(c, r[0]); onDesk(c, r[1]); } }); },
  // #88 ОБЩИЙ офис НОЧЬЮ: на «shrug» Банкер встаёт из-за стола (annoyed), Херберт тревожно (2,5D наезд)
  "2|The Hunts didn't shrug": x => { const { t } = x, L = HOF.L, c3 = mv(x, L, 'pushIn', { u0: .05, u1: .25, kind: 'push', su: .2 }), ts = wt(x, 'shrug');
    const k = ez(t, ts - .2, .4), B = bunkerDesk({ keys: ex(x, 'stone', 'annoyed', 'shrug'), pose: { legs: [], dy: -190 * k }, look: [0, -.1] }); if (k > 0) { B.L = reach(t, ts + .1, [860, 640 - 120 * k], { from: [872, 644] }); B.R = reach(t, ts + .1, [990, 640 - 120 * k], { from: [982, 644] }); }
    const Hb = up(LOC['L06-hunt-office'].L, 'herbert', 'frontR', { dx: -60, facing: -1, keys: ex(x, 'calm', 'worried', 'shrug'), heldL: PR.calculator, look: [-.4, -.2 * k] }); Hb.L = { k: 1, to: rel(Hb, 95, 505) };
    scene(x, L, c3, { night: true, cast: [B, Hb], over: (c, r) => onDesk(c, r[0], { L: k <= 0, R: k <= 0 }) }); },
  // #89 СРЕДНИЙ Херберт ночью: лист ONE DOLLAR крупно в его руке; на «dollar» маркер подсвечивает BACKED BY GOLD, на «backed» вычёркивает GOLD
  '2|In their eyes': x => { const { t } = x, td = wt(x, 'dollar'), tb = wt(x, 'backed');
    insetPlate(x, HOF, [940, 560, 1.4], { desk: WOOD.hunt, night: true, dk: .06, over: c => { vignette(c, .55); const R = sheet(c, [W / 2, H * .56], 900, 760, [['ONE DOLLAR', 100, .18], ['—', 0, .34], ['BACKED BY GOLD', 64, .5], ['—', 0, .66], ['THE UNITED STATES', 44, .82, '#3a3040']], .02, '#d8e4cc');
      armTo(c, hero('herbert'), [W / 2 - 470, H * .7], [-200, H + 220], 3, { grip: 'pinch', side: -1, lit: 'auto' });
      hiMark(c, x, hero('herbert'), R[1], td, { dur: .35, away: .2 });
      const [rx, ry, rw, rh] = R[1], gx = rx + rw * .62; hiMark(c, x, hero('herbert'), [gx, ry + rh * .42, rw * .38 - 10, rh * .16], tb, { dur: .22, col: 'rgba(214,42,34,.95)', line: true, come: .18 }); } }); },
  // #91 ОБЩИЙ вышка за шлагбаумом: Каддафи (немой) у шлагбаума, на «oil» его рука бьёт штамп TAKEN
  '2|One government had taken': x => { const { t } = x, L = LY.L, v = fv(x, L, [1150, 600, 1.5], { dx: 40, dk: .06 }), to = wt(x, 'oil');
    const G = { ...up(L, 'gaddafi69', 'rig', { facing: 1, view: 'threeQuarter', keys: ex(x, 'stone', 'smug', 'oil'), sp: '' }), at: [900, 860], fs: L.fsAt(860) };
    const BP = [1060, 790]; G.R = reach(t, to, BP, { come: .35, hold: .25 }); G.look = [.4, .2];
    scene(x, L, v, { flat: true, cast: [G], items: [{ y: 845, draw: c => barrier(c, toS(v, [980, 845]), .55 * v.k) }], over: (c, r) => { const g = r[0]; if (!g || t < to - .35) return; const S = t < to ? g.hr : toS(v, BP); c.save(); c.translate(S[0], S[1] + 34 * v.k * .55); c.rotate(-.06); plaque(c, 0, 0, 220 * v.k * .55 * 1.6, 70 * v.k * .55 * 1.6, 'TAKEN', { size: 46 * v.k * .55 * 1.6, bg: '#efe6d2', col: '#b02a2a' }); c.restore(); } }); },
  // #92 ВСТАВКА ТВ гостиной: на экране столбик $ PRINTED растёт рывками (печатный станок)
  '2|The other could print': x => { const { t } = x, tp = wt(x, 'print');   // #92 ТВ крупно: столбик $ PRINTED растёт рывками
    insetPlate(x, LV, [700, 480, 1.3], { dk: .05, cast: [wife({ look: [-.8, 0] }), husb({ look: [-.8, 0] })], over: c => { vignette(c, .5); bigTV(c, t, (q, w, h) => { q.fillStyle = '#0d1612'; q.fillRect(0, 0, w, h); const n = Math.min(6, Math.max(0, Math.floor((t - tp) / .22) + 1));
      for (let i = 0; i < 6; i++) { const bh = h * .1 * (i + 1) * (i < n ? 1 : .12); q.fillStyle = i < n ? '#9adf8a' : '#2a4030'; q.fillRect(w * (.12 + i * .13), h * .86 - bh, w * .09, bh); }
      txt(q, '$ PRINTED', w / 2, h * .14, h * .11, '#e8f0d8', { font: MONO, wt: 800 }); }); } }); },
  // #93 СРЕДНИЙ Банкер у стола: на «nobody» сжимает кулак (stone), Херберт смотрит
  '2|So they needed something': x => { const { t } = x, L = HOF.L, c3 = mv(x, L, 'pushIn', { u0: .2, u1: .55, su: .3, z: 1.25, zx: 120, zy: 40 }), tn = wt(x, 'nobody');
    const B = up(L, 'bunker', 'frontR', { dx: -220, facing: -1, keys: ex(x, 'worried', 'stone', 'nobody') }); B.R = reach(t, tn, rel(B, -150, 600), { come: .3 }); if (t > tn) B.look = [-.2, -.2];
    const Hb = up(L, 'herbert', 'frontL', { dx: 140, facing: 1, keys: [[0, 'calm']], heldL: PR.calculator, look: [.4, -.1] }); Hb.L = { k: 1, to: rel(Hb, 95, 505) };
    scene(x, L, c3, { cast: [Hb, B], over: (c, r) => { const b = r[1]; if (b && t > tn) { c.save(); c.fillStyle = '#efe6d6'; c.strokeStyle = INK; c.lineWidth = 4; c.beginPath(); c.arc(b.hr[0], b.hr[1], 22 * b.s, 0, 7); c.fill(); c.stroke(); for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(b.hr[0] - 14 * b.s + i * 12 * b.s, b.hr[1] - 18 * b.s); c.lineTo(b.hr[0] - 14 * b.s + i * 12 * b.s, b.hr[1] - 6 * b.s); c.stroke(); } c.restore(); } } }); },
  // #94 ВСТАВКА слиток в ладони (BUT-акцент): на «hold» на раскрытую ладонь Банкера ложится серебряный слиток, блик
  '2|Something you could hold': x => { const { t } = x, th = wt(x, 'hold');
    insetPlate(x, HOF, [900, 560, 1.45], { dk: .1, ease: E.outCubic, over: c => { vignette(c, .6); const palm = [W * .5, H * .66];
      armTo(c, hero('bunker'), palm, [W * .5 - 120, H + 520], 4.2, { grip: 'open', side: -1, lit: 'auto', a: -Math.PI / 2 });
      const k = ez(t, th - .25, .25), P = [palm[0] + 10, lerp(-200, palm[1] - 70, k)]; drawBar(c, P, 2.2); if (t > th) { const g = 1 - clamp((t - th) / .5); c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = `rgba(255,255,255,${(.8 * g).toFixed(3)})`;
        c.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, q = i % 2 ? 18 : 90; c.lineTo(P[0] + 80 + Math.cos(a) * q, P[1] - 40 + Math.sin(a) * q); } c.closePath(); c.fill(); c.restore(); } } }); },
};
// портфель юриста (экран): низ по центру P, масштаб s (пикс./ед.), open 0..1 — крышка открыта; held — держит за бока у груди (без ручки вниз)
export function caseAt(c, P, s, open = 0, held = false) { const w = 160 * s, h = 110 * s; c.save(); c.translate(P[0], P[1]); c.lineJoin = 'round'; c.lineWidth = Math.max(2, 4 * s); c.strokeStyle = INK;
  if (!held) { c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.ellipse(0, 2, w * .6, h * .1, 0, 0, 7); c.fill(); }
  c.fillStyle = '#5a3418'; c.beginPath(); c.roundRect(-w / 2, -h, w, h, 8 * s); c.fill(); c.stroke(); c.fillStyle = '#3a2210'; c.fillRect(-w / 2, -h * .55, w, 5 * s);
  if (open > 0) { c.fillStyle = '#6a4020'; c.beginPath(); c.moveTo(-w / 2, -h); c.lineTo(w / 2, -h); c.lineTo(w / 2 - 8 * s, -h - h * .9 * open); c.lineTo(-w / 2 + 8 * s, -h - h * .9 * open); c.closePath(); c.fill(); c.stroke(); }
  c.fillStyle = '#c8a050'; c.fillRect(-w * .28, -h * .62, 14 * s, 10 * s); c.fillRect(w * .28 - 14 * s, -h * .62, 14 * s, 10 * s);
  if (!held) { c.beginPath(); c.moveTo(-w * .14, -h); c.quadraticCurveTo(0, -h - 30 * s, w * .14, -h); c.lineWidth = 6 * s; c.stroke(); } c.restore(); }
// слиток серебра (экран): P — центр низа, s — масштаб
export function drawBar(c, P, s, label = 'Ag 999') { c.save(); c.translate(P[0], P[1]); c.scale(s, s); c.lineJoin = 'round'; c.lineWidth = 4; c.strokeStyle = INK;
  c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.ellipse(4, 6, 120, 16, 0, 0, 7); c.fill();
  c.fillStyle = '#b8bec8'; c.beginPath(); c.moveTo(-110, 0); c.lineTo(110, 0); c.lineTo(90, -50); c.lineTo(-90, -50); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = '#e2e6ec'; c.beginPath(); c.moveTo(-90, -50); c.lineTo(90, -50); c.lineTo(70, -70); c.lineTo(-70, -70); c.closePath(); c.fill(); c.stroke();
  txt(c, label, 0, -25, 24, '#5a6270', { font: MONO }); c.restore(); }

export const OVER = {
  '2|Bunker and the oil company': lower3('BUNKER HUNT', 'LIBYA, 1961', 'bunker', 1120),
  '2|Then a young colonel': lower3('MUAMMAR GADDAFI', '1969', 'gaddafi', 1100),
  '2|President Nixon goes on TV': lower3('RICHARD NIXON', 'AUG 15, 1971', 'nixon', 110),
  '2|Reason one: Libya': titleLeaf('REASON 1: LIBYA', 'libya'),   // #65
};
export const SKIP_PROPS = { ...skipAll(Object.keys(SHOTS)), '2|Bunker and the oil company': LOW, '2|Then a young colonel': LOW, '2|President Nixon goes on TV': LOW };
export const FLASH = {};
