// L007 группа B — бит 8 «мидпойнт: ложная победа» (строки 107–114), 47.6 с = beat08.wav. Планы 8.01–8.14 по ../../storyboard.md.
import * as K from '../common.js';
import * as X from '../extra.js';
import { corbin, SLEEVE, extra, jennieHand, ladyDoor, armIn } from '../../chars_L7.js';
import { partnerCounter, pointCounter, brassBoard, chalkText, chainDiagram, calendarLeaf, champagne, envelope, paperKnife, paperHeld, silverTray, docSheet, attribution } from '../../props_L7.js';
const { sm, lerpV, lerp, clamp, E, goldRoom, vignette, waveStd, talk, view, toS, inW, person, gildedShade, fatArms, armShadow, stand, deskBg, INK, PAL, W, H, TAU, Cgr, Cj, Cg, Cf, glowSpot, cigar, sheaf, shoutM } = K;
const { cornerClocks, routeOver, wallCalendar, leafOver, erieRoom, wallCounters, corbinRoom, armchairFront, armchairBack, armInsert } = X;
const Cco = corbin(), Ccl = extra('fiskClerk'), Cms = extra('messenger');
const REEN = [[14.89, 18.87], [31.78, 35.33]];
const FSEAT = [855, 770];
const FISKSL = '#6a4a70';

// ---- 8.01 (0–5.70): табло встаёт на 141 (4.71), рука служителя бьёт в колокол; листок WED · SEPT 22
function s801(ctx, t, T) { const v = lerpV({ cx: 1000, cy: 520, k: 1.2 }, { cx: 963, cy: 440, k: 1.5 }, sm(t, 0, 5.7)), at = 4.71;
  goldRoom(ctx, t, v, { T, board: { v: 141, was: 137, at }, clock: 15, cr: { wave: (c, tt) => waveStd(c, tt) * .6 } });
  const bell = Math.sin(Math.PI * clamp((T - 4.6) / .35)); ctx.save(); ctx.translate(250, 260); ctx.rotate(.3 * bell); ctx.fillStyle = PAL.brass; ctx.beginPath(); ctx.moveTo(-60, 60); ctx.quadraticCurveTo(-50, -60, 0, -70); ctx.quadraticCurveTo(50, -60, 60, 60); ctx.closePath(); ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke(); ctx.restore();
  vignette(ctx); leafOver(ctx, T, { top: 'WED', big: '22', bottom: 'SEPT 1869' }, 1.0, 1730, 340, .42); /* ревью: не на толпе */ cornerClocks(ctx, T, [1], { leaf: 'SEPT 22' }); }
// ---- 8.02 (5.70–11.05): на стене офиса два счётчика FISK и GOULD крутятся вверх; плашка «+$1,750,000 · on paper» (8.62); на «In a day» (9.46) слетает листок календаря
function s802(ctx, t, T) { const v = { cx: 880, cy: 420, k: 1.3 }, kick = Math.max(0, 1 - Math.abs(T - 8.62) / .2) * .03, roll = n => '$' + (n + Math.floor((T * 37) % 99)).toString().padStart(2, '0') + ',' + String(Math.floor(T * 913) % 1000).padStart(3, '0');
  ctx.save(); ctx.translate(W / 2, H / 2); ctx.scale(1 + kick, 1 + kick); ctx.translate(-W / 2, -H / 2);
  erieRoom(ctx, T, v, { noDesk: true, wall: c => { wallCounters(c, { state: 'grow', value: '$7,000,000' }, { state: 'grow', value: '$18,000,000' }); wallCalendar(c, T, 1480, 380, .34, [{ top: 'WED', big: '22' }, { top: 'THU', big: '23' }], [9.5]); } });
  const a = E.outBack(clamp((T - 8.5) / .35)); if (a > 0) { ctx.save(); ctx.translate(960, 830); ctx.scale(a, a); pointCounter(ctx, -380, -60, 760, 120, { text: '+$1,750,000 · on paper', glow: Math.max(0, 1 - Math.abs(T - 8.7) / .5) }); ctx.restore(); }
  ctx.restore(); vignette(ctx); }
// ---- 8.03 (11.05–14.85): доска — «$8,000 / YEAR» размножается в ленту листков за край доски; «× 200+ YEARS» (13.5)
function s803(ctx, t, T) { ctx.fillStyle = '#1a100a'; ctx.fillRect(0, 0, W, H); const pan = sm(T, 11.3, 14.6) * 260;
  ctx.save(); ctx.translate(-pan, 0); brassBoard(ctx, 150, 150, 1880, 780, {});
  chalkText(ctx, "BUTTERFIELD'S SALARY", 600, 260, 46, {}); K.plate; partnerCounter(ctx, 260, 360, 420, 170, 'SALARY', { state: 'stopped', value: '$8,000 / YEAR' });
  const n = Math.floor(clamp((T - 11.6) / 2.6) * 22); for (let i = 0; i < n; i++) calendarLeaf(ctx, 780 + i * 60, 700 + (i % 2) * 14, .28, { top: 'YEAR', big: String(1869 + i) });
  ctx.restore(); chalkText(ctx, '× 200+ YEARS', 1150, 330, 72, { u: clamp((T - 13.45) / .4) }); vignette(ctx, .3); }
// ---------- P4: вечеринка ----------
const popAt = 15.3;
function party(ctx, t, T, v, o) {
  erieRoom(ctx, T, v, { wall: c => wallCounters(c, { state: 'grow', value: '$7,000,000' }, { state: 'grow', value: '+$1,750,000' }),
    back: c => { if (o.fiskBack) o.fiskBack(c); },
    front: c => { for (const [x, f, ph] of o.clerks || []) stand(c, v, T, Ccl, { at: [x, 1020], fs: .52, facing: f, shadow: true, mouth: 'open', eyes: 'closed', look: [f * .5, -.4], eyes: 'rest', R: { k: 1, fig: [f * 250, Ccl.spec.rig.sh[0][1] - 120 - 50 * Math.abs(Math.sin(T * 5 + ph))] } }, SLEEVE.fiskClerk);   // ревью: рука с бумагой в сторону, лицо открыто
      if (o.fiskFront) o.fiskFront(c);
      if (o.papers) for (let i = 0; i < 14; i++) { const u = ((T - 15) * .6 + i * .13) % 1, x = 300 + i * 100 + Math.sin(i * 3 + T) * 30, y = lerp(500, 1100, u); const P = toS(v, [x, y]); c.save(); c.translate(...P); c.rotate(T * 3 + i); c.fillStyle = '#f2e8cc'; c.fillRect(-18, -12, 36, 24); c.strokeStyle = INK; c.lineWidth = 2; c.strokeRect(-18, -12, 36, 24); c.restore(); } } }); }
// ---- 8.04 (14.85–17.50): Фиск вскакивает на стул, пробка летит в потолок, клерки подбрасывают бумаги; «Boys, we own this town!»
function s804(ctx, t, T) { const v = lerpV({ cx: 900, cy: 560, k: 1.15 }, { cx: 880, cy: 520, k: 1.3 }, E.outCubic(clamp(t / .4))), up = sm(T, 14.9, 15.3);
  party(ctx, t, T, v, { clerks: [[420, 1, 0], [1380, -1, 1]], papers: true, fiskFront: c => {
    c.save(); view(c, v); c.fillStyle = '#5a1e1a'; c.fillRect(780, 900 - 140 * up, 160, 40); c.restore();
    stand(c, v, T, Cf, { at: [860, lerp(1010, 880, up)], fs: .56, facing: 1, shadow: false, mouth: inW(T, 15.14, 17.25) ? shoutM(T) : 'open', eyes: 'wide', brows: [24, 0], look: [.2, -.4], light: [-1, -.6],
      R: { k: 1, fig: [180, Cf.spec.rig.sh[0][1] - 260] }, L: { k: 1, fig: [-170, Cf.spec.rig.sh[0][1] - 150] }, held: 1, heldDraw: (cc, P, s) => champagne(cc, P[0], P[1], s * .32, { pop: clamp((T - popAt) / .5), rot: .3 }), legs: '#3a2a3e' }, FISKSL); } });
  vignette(ctx); }
// ---- 8.05 (17.50–18.90): угол Гулда: Гулд один сидит; лист падает ему на плечо, он снимает его двумя пальцами и кладёт в стопку; «Not yet.»
function s805(ctx, t, T) { const v = { cx: 1280, cy: 520, k: 1.5 }, fall = clamp((T - 17.5) / .5), take = sm(T, 18.05, 18.45);
  erieRoom(ctx, T, v, { noDesk: true, back: c => {
    const r = person(c, v, T, T, { C: Cg, at: [1520, 800], fs: .62, pin: 'seat', view: 'threeQuarter', facing: -1, sp: '', shadow: false, seed: 6, shade: gildedShade([1, -.4], { k: .12 }), keys: [[0, 'neutral']], blinkOff: true,
      mouth: inW(T, 17.75, 18.1) ? 'O' : 'flat', eyes: 'lid', look: [-.3, .5], L: { k: 1, to: [1420, 700] }, R: { k: 1, to: take < .99 ? [lerp(1440, 1480, take), lerp(700, 610, take)] : [1460, 700] }, only: 'base' });
    c.save(); view(c, v); c.fillStyle = '#4a1e14'; c.fillRect(1300, 700, 300, 260); c.fillStyle = '#2e4a2c'; c.fillRect(1290, 688, 320, 22); c.strokeStyle = INK; c.lineWidth = 5; c.strokeRect(1290, 688, 320, 22);
    for (let i = 0; i < 4 + (T > 18.6 ? 1 : 0); i++) { c.fillStyle = '#f2e8cc'; c.fillRect(1340, 680 - i * 6, 90, 10); c.strokeRect(1340, 680 - i * 6, 90, 10); }
    const P = take > 0 ? [lerp(1490, 1390, sm(T, 18.45, 18.7)), lerp(600, 670, sm(T, 18.45, 18.7))] : [lerp(1560, 1510, fall), lerp(420, 600, fall)]; c.save(); c.translate(...P); c.rotate(.4 - fall * .3); c.fillStyle = '#f2e8cc'; c.fillRect(-30, -10, 60, 20); c.strokeRect(-30, -10, 60, 20); c.restore(); c.restore();
    armShadow(c, r.el, r.hl, .6, r.s, null); fatArms(SLEEVE.gould, { w: 26 })(c, r); } });
  ctx.save(); ctx.fillStyle = 'rgba(20,10,6,.25)'; ctx.fillRect(0, 0, W, H); ctx.restore(); vignette(ctx, .5); }
// ---- 8.06 (18.90–22.35): Фиск обнимает двух клерков и льёт им в бокалы, не глядя
function s806(ctx, t, T) { const v = lerpV({ cx: 820, cy: 600, k: 1.25 }, { cx: 920, cy: 600, k: 1.25 }, sm(t, 0, 3.4));
  party(ctx, t, T, v, { clerks: [[680, 1, 0], [1060, -1, 1]], fiskFront: c => stand(c, v, T, Cf, { at: [870, 1030], fs: .58, facing: 1, shadow: true, mouth: 'shoutB', eyes: 'closed', brows: [20, 0], look: [-.3, -.3], light: [-1, -.6],
    L: { k: 1, to: [735, 720] }, R: { k: 1, to: [1010, 700 + 10 * Math.sin(T * 3)] }, held: 1, heldDraw: (cc, P, s) => champagne(cc, P[0], P[1], s * .3, { rot: 1.9 }), legs: '#3a2a3e' }, FISKSL) });
  vignette(ctx); }
// ---- 8.07 (22.35–24.35): прихожая Корбина, серебряный поднос; значок конверта доезжает до NEW YORK — и настоящий конверт с сургучом ложится на поднос (рука посыльного в сером)
function s807(ctx, t, T) { const v = lerpV({ cx: 620, cy: 560, k: 1.5 }, { cx: 600, cy: 560, k: 1.6 }, sm(t, 0, 2)), d = sm(T, 23.0, 23.6);
  corbinRoom(ctx, T, v, { figs: c => { c.save(); view(c, v); silverTray(c, 205, 545, .35, {}); c.restore();
    stand(c, v, T, Cms, { at: [400, 920], fs: .55, facing: -1, view: 'threeQuarter', shadow: true, look: [-.6, .4], lean: .1, L: { k: 1, to: [lerp(300, 225, d), lerp(470, 530, d)] }, held: 0, heldDraw: T < 23.6 ? (cc, P, s) => envelope(cc, P[0], P[1], s * .12, { seal: 1, flap: 1 }) : undefined }, SLEEVE.messenger);
    if (T >= 23.6) { c.save(); view(c, v); envelope(c, 220, 532, .12, { seal: 1, flap: 1, rot: .08 }); c.restore(); } } });
  vignette(ctx); routeOver(ctx, lerp(.08, 1, sm(T, 22.4, 23.0)), 1 - sm(T, 23.6, 24.0)); }
// ---- 8.08 (24.35–30.10): цепочка рук: Грант (синий) двигает лист → Джулия (зелёный) вкладывает в конверт → смаз → Дженни (кружево, кольцо), нож ломает сургуч
function s808(ctx, t, T) { const ph = T < 26.0 ? 0 : T < 27.9 ? 1 : 2, smear = Math.max(0, 1 - Math.abs(T - 26.0) / .2, 1 - Math.abs(T - 27.9) / .25);
  deskBg(ctx, 260, ph < 2); glowSpot(ctx, 960, 500, 700, ph < 2 ? '200,220,240' : PAL.gasRGB, .2);
  ctx.save(); if (smear > 0) ctx.filter = `blur(${(smear * 14).toFixed(1)}px)`; ctx.translate(-smear * 120, 0);
  if (ph === 0) { const P = [lerp(700, 900, sm(T, 24.6, 25.6)), 640]; docSheet(ctx, P[0] + 30, P[1] - 60, .55, { hand: ' ', lines: 6, smear: true, rot: -.05 });
    armInsert(ctx, T, Cgr, '#2c3a58', [1500, 1680], 1.25, [P[0] + 120, P[1]], { cold: true }); }
  if (ph === 1) { const ins = sm(T, 26.3, 27.3); envelope(ctx, 960, 620, .9, { seal: T > 27.5 ? 1 : 0, flap: T > 27.4 ? 1 : 0, rot: -.03 });
    if (ins < 1) docSheet(ctx, 960, lerp(420, 640, ins), .5, { hand: ' ', lines: 6, smear: true, rot: -.03 });
    armInsert(ctx, T, Cj, '#2c4a3e', [1500, 1680], 1.25, [1000, lerp(560, 640, ins)], { cold: true }); }
  if (ph === 2) { envelope(ctx, 900, 620, .9, { seal: T < 28.9 ? 1 : 0, flap: T < 29.0 ? 1 : lerp(1, .2, sm(T, 29.0, 29.5)), rot: -.03 });
    if (T > 28.85 && T < 29.4) for (let i = 0; i < 6; i++) { ctx.fillStyle = '#9a1c1c'; ctx.beginPath(); ctx.arc(900 + Math.cos(i) * 60 * (T - 28.8) * 4, 460 + Math.sin(i * 2) * 40 * (T - 28.8) * 4, 8, 0, TAU); ctx.fill(); }
    const k = sm(T, 28.2, 28.85); paperKnife(ctx, lerp(1200, 940, k), lerp(400, 450, k), .8, { rot: lerp(-.5, -.1, k) });
    jennieHand(ctx, lerp(1500, 1260, k), lerp(330, 380, k), 1.1, { rot: .2 }); }
  ctx.restore(); vignette(ctx); }
// ---------- гостиная Корбина: Корбин стоя/сидя ----------
const coStand = (c, v, T, at, o) => stand(c, v, T, Cco, { at, fs: .56, facing: o.facing ?? -1, view: 'threeQuarter', shadow: true, mouth: o.mouth || 'flat', eyes: o.eyes, brows: o.brows, look: o.look || [-.5, 0], lean: o.lean ?? .12, L: o.L, R: o.R, held: o.held, heldDraw: o.heldDraw, legs: '#3a3442' }, SLEEVE.corbin);
// ---- 8.09 (30.10–31.75): силуэт Дженни в дверях протягивает раскрытый лист; Корбин берёт, очки сползают
function s809(ctx, t, T) { const v = { cx: 770, cy: 600, k: 1.25 }, take = sm(T, 30.7, 31.2);
  corbinRoom(ctx, T, v, { figs: c => { c.save(); view(c, v); ladyDoor(c, 215, 830, .62, {}); if (take < .5) { c.save(); c.translate(lerp(300, 330, take), 640); c.rotate(-.1); c.fillStyle = '#f2e8cc'; c.fillRect(-30, -50, 60, 80); c.strokeStyle = INK; c.lineWidth = 3; c.strokeRect(-30, -50, 60, 80); c.restore(); } c.restore();
    coStand(c, v, T, [560, 1000], { facing: -1, look: [-.8, .1], eyes: 'wide', L: { k: 1, to: [lerp(420, 360, take), lerp(700, 650, take)] }, held: take > .5 ? 0 : undefined, heldDraw: paperHeld(.35, .2) }); } });
  vignette(ctx); }
// ---- 8.10 (31.75–35.40): Корбин читает, лист дрожит у груди; оседает в кресло; «He knows. Good God, he knows.»
function s810(ctx, t, T) { const v = { cx: 1280, cy: 520, k: 1.5 }, sink = sm(T, 33.2, 34.2), talkC = inW(T, 32.03, 35.08);
  corbinRoom(ctx, T, v, { figs: c => { 
    const r = person(c, v, T, T, { C: Cco, at: [1325, lerp(700, 770, sink)], fs: .56, pin: 'seat', view: 'threeQuarter', facing: -1, sp: '', shadow: false, seed: 7, shade: gildedShade([-1, -.5], { k: .12 }), keys: [[0, 'neutral']], blinkOff: true,
      mouth: talkC ? talk(T * .8, 2) : 'flat', eyes: 'wide', brows: [22, .3], look: [-.2, .6], lean: .1, L: { k: 1, to: [1250 + Math.sin(T * 30) * 4, lerp(600, 690, sink)] }, R: { k: 1, to: [1330 + Math.sin(T * 31) * 4, lerp(600, 690, sink)] }, pose: { legs: [] }, only: 'base' });
    X.corbinChairFront(c, v); armShadow(c, r.el, r.hl, .6, r.s, null);
    fatArms(SLEEVE.corbin, { w: 26, held: 0, heldDraw: paperHeld(.6, -.05) })(c, r); } });
  vignette(ctx); }
// ---- 8.11 (35.40–37.95): дрожащая рука Корбина протягивает лист; справа в кадр входит Гулд и берёт его двумя пальцами
function s811(ctx, t, T) { const v = { cx: 1180, cy: 560, k: 1.3 }, w = sm(T, 35.5, 36.6), take = sm(T, 36.9, 37.3);
  corbinRoom(ctx, T, v, { figs: c => { 
    const r = person(c, v, T, T, { C: Cco, at: [1325, 770], fs: .56, pin: 'seat', view: 'threeQuarter', facing: 1, sp: '', shadow: false, seed: 7, shade: gildedShade([-1, -.5], { k: .12 }), keys: [[0, 'neutral']], blinkOff: true,
      eyes: 'lid', brows: [10, .3], look: [.6, .2], lean: .15, L: { k: 1, to: [1260, 700] }, R: { k: 1, to: [1460 + Math.sin(T * 30) * 5, 620] }, pose: { legs: [] }, only: 'base' });
    X.corbinChairFront(c, v); armShadow(c, r.el, r.hl, .6, r.s, null);
    fatArms(SLEEVE.corbin, { w: 26, held: take < .5 ? 1 : undefined, heldDraw: paperHeld(.5, .1) })(c, r);
    stand(c, v, T, Cg, { at: [lerp(1900, 1600, w), 1000], fs: .58, facing: -1, view: 'threeQuarter', shadow: true, walk: w < 1 ? (T * 1.5) % 1 : undefined, look: [-.7, .2], light: [-1, -.6],
      ...(w >= 1 ? { R: { k: 1, to: [lerp(1560, 1500, take), lerp(700, 620, take)] } } : {}), held: take > .5 ? 1 : undefined, heldDraw: paperHeld(.5, .1), legs: '#1e1a1c', armW: 34 }, SLEEVE.gould); } });
  vignette(ctx); }
// ---- 8.12 (37.95–41.50): без слов: Гулд читает — глаза по строкам, назад, ещё раз; складывает лист вчетверо; лицо не меняется; в углу барабаны GOULD останавливаются
function s812(ctx, t, T) { const v = { cx: 1300, cy: 660, k: 1.6 }, fold = sm(T, 40.4, 41.0), line = ((T - 38.0) / 1.0) % 1;
  corbinRoom(ctx, T, v, { figs: c => stand(c, v, T, Cg, { at: [1300, 1000], fs: .58, facing: -1, view: 'threeQuarter', shadow: false, eyes: 'rest', look: [lerp(-.6, .2, line) , .8 + .1 * Math.floor((T - 38) % 2)], light: [-1, -.6],
    L: { k: 1, fig: [-60, Cg.spec.rig.sh[0][1] + 420] }, R: { k: 1, fig: [60, Cg.spec.rig.sh[0][1] + 420] }, held: 1, heldDraw: paperHeld(lerp(.42, .2, fold), -.9), legs: '#1e1a1c', armW: 34 }, SLEEVE.gould) });
  vignette(ctx, .45); ctx.save(); ctx.translate(130, 70); partnerCounter(ctx, 0, 0, 300, 130, 'GOULD', { state: T > 39.5 ? 'stopped' : 'grow', value: '+$1,750,000' }); ctx.restore(); }
// ---- 8.13 (41.50–45.20): доска «цепочка»: пять рукавов, конверт у пятого (чёрный); шестой, лиловый с перстнем, ждёт с пустой ладонью; проезд вправо
function s813(ctx, t, T) { deskBg(ctx, 200); glowSpot(ctx, 960, 540, 900, PAL.gasRGB, .22); const px = lerp(-60, 160, sm(t, 0, 3.6));   // ревью: реальная цепочка рук вместо абстрактных рукавов на доске
  const CH6 = [['#2c3a58', 'bottom'], ['#2c4a3e', 'top'], ['#5a4a3a', 'bottom'], ['#7e7088', 'top'], ['#1a1618', 'bottom'], ['#6a4a70', 'top']], u = sm(T, 41.6, 42.6);
  CH6.forEach(([col, side], i) => { const x = 230 + i * 300 - px, y = side === 'top' ? 470 : 610, P = [x, y + (i === 5 ? -20 * u : 0)];
    armIn(ctx, col, P, { side, bend: i % 2 ? 1 : -1, w: 44, heldDraw: i === 4 ? (c, Q) => envelope(c, Q[0] + 40, Q[1] - 30, .32, { seal: 1, flap: 1, rot: -.1 }) : undefined });
    if (i === 5) { ctx.save(); ctx.beginPath(); ctx.arc(P[0] + 8, P[1] + 26, 9, 0, TAU); ctx.lineWidth = 5; ctx.strokeStyle = '#d8b25a'; ctx.stroke(); ctx.beginPath(); ctx.arc(P[0] + 8, P[1] + 18, 6, 0, TAU); ctx.fillStyle = '#c03040'; ctx.fill(); ctx.restore(); }   // перстень у пустой ладони
    if (i < 5) { ctx.save(); ctx.globalAlpha = .5; ctx.font = 'bold 54px Georgia'; ctx.fillStyle = PAL.brassHi; ctx.textAlign = 'center'; ctx.fillText('→', x + 150, 560); ctx.restore(); } });
  vignette(ctx, .3); }
// ---- 8.14 (45.20–47.60): у камина: Гулд держит сложенный лист над карманом; пауза; убирает во внутренний карман и застёгивает сюртук
function s814(ctx, t, T) { const v = { cx: 1320, cy: 660, k: 1.6 }, put = sm(T, 46.5, 46.9), btn = sm(T, 47.0, 47.4);
  const sh = Cg.spec.rig.sh[0][1];
  corbinRoom(ctx, T, v, { figs: c => stand(c, v, T, Cg, { at: [1360, 1000], fs: .58, facing: -1, view: 'threeQuarter', shadow: true, eyes: 'lid', look: [-.6, .1], light: [-1, -.6],
    R: { k: 1, fig: [lerp(90, 20, put), sh + lerp(140, 190, put)] }, L: { k: 1, fig: [lerp(-120, -20, btn), sh + lerp(320, 260, btn)] }, held: put < .9 ? 1 : undefined, heldDraw: paperHeld(.25, .3), legs: '#1e1a1c', armW: 34 }, SLEEVE.gould) });
  vignette(ctx); }

const SHOTS = [[0, 5.70, s801, '8.01'], [5.70, 11.05, s802, '8.02'], [11.05, 14.85, s803, '8.03'], [14.85, 17.50, s804, '8.04'], [17.50, 18.90, s805, '8.05'], [18.90, 22.35, s806, '8.06'],
  [22.35, 24.35, s807, '8.07'], [24.35, 30.10, s808, '8.08'], [30.10, 31.75, s809, '8.09'], [31.75, 35.40, s810, '8.10'], [35.40, 37.95, s811, '8.11'], [37.95, 41.50, s812, '8.12'],
  [41.50, 45.20, s813, '8.13'], [45.20, 47.60, s814, '8.14']];
export default K.film(SHOTS, 47.6, REEN);
