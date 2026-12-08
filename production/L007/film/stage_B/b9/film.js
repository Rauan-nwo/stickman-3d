// L007 группа B — бит 9 «кольцо сжимается» (строки 115–137), 131.044 с = beat09.wav. Планы 9.01–9.36 по ../../storyboard.md.
// Дверь Фиска (9.06–9.09) и what-if #2 (9.27–9.31) — рамка гравюры (герои — figures-слой, сепия). Повтор пари под столом (9.18–9.22) — по решению ведущего В ЦВЕТЕ с плашкой reenactment.
import * as K from '../common.js';
import * as X from '../extra.js';
import { corbin, boutwell, SLEEVE, extra, ladyDoor, watchmakerHand, armIn } from '../../chars_L7.js';
import { partnerCounter, cheque, docSheet, note, opinionColumns, chalkText, attribution, telegraphKey, tape, calendarLeaf, pageTurn, glassProp, paperHeld, baizeTable, BOARD_FONT } from '../../props_L7.js';
const { sm, lerpV, lerp, clamp, E, goldRoom, golddoor, study, vignette, waveStd, shoutM, talk, view, toS, inW, person, gildedShade, fatArms, armShadow, stand, deskBg, blurPlate, plate, assets, INK, PAL, W, H, TAU,
  Cg, Cf, Cb, BROKER_SLEEVE, FISK, money, sheaf, gravure, glowSpot, wallClock, priceBoard, BOARD, CLOCK, half, quill, IM, crowdFig } = K;
const { cornerClocks, leafOver, wallCalendar, erieRoom, corbinRoom, armchairFront, armchairBack, corridor, fiskGlassSil, baizeDesk, grantRear, armInsert } = X;
const Cco = corbin(), Cbo = boutwell(), Cpa = extra('partner'), Cms = extra('messenger'), Csw = extra('sweeper'), Ccl = extra('fiskClerk');
const REEN = [[14.46, 17.31], [46.7, 74.6], [89.85, 93.3]];
const COLD = '10,16,28', GSL = SLEEVE.gould, FSL = '#6a4a70';
const sh = C => C.spec.rig.sh[0][1];
const fade = (ctx, a, fn) => { if (a <= 0) return; ctx.save(); ctx.globalAlpha = Math.min(1, a); fn(); ctx.restore(); };

// ---- 9.01 (0–4.80): зал, кадр 1 сцены 1: табло 155, часы 11:40; наезд на часы
function s901(ctx, t, T) { const v = lerpV({ cx: 960, cy: 560, k: 1.12 }, { cx: 1270, cy: 450, k: 1.5 }, sm(t, .3, 4.8));
  goldRoom(ctx, t, v, { T, board: { v: 155 }, clock: 11 + 40 / 60 + T / 3600, cr: { wave: (c, tt) => waveStd(c, tt) * .7 },
    fiskF: { mouth: talk(T, 2), eyes: 'rest', brows: [8, 0], look: [-.6, 0], L: { k: .6, to: [1250, 860] }, R: { k: 1, to: [1420, 800 + 30 * Math.sin(T * 5)] }, lean: -.03 } });
  vignette(ctx); cornerClocks(ctx, T, [2]); }
// ---- 9.02 (4.80–8.90): закрытая дверь; на «how it got closed» (7.0) свет за стеклом гаснет, поверх слетают назад листки SEPT 24 → SEPT 22
function s902(ctx, t, T) { const v = lerpV({ cx: 962, cy: 520, k: 1.2 }, { cx: 962, cy: 420, k: 1.45 }, sm(t, 0, 4.1));
  golddoor(ctx, T, v, { light: 1 - sm(T, 7.0, 7.6), sil: 1 - sm(T, 7.0, 7.6) });
  vignette(ctx, .45); calendarLeaf(ctx, 1560, 330, .62, T < 7.4 ? { top: 'FRI', big: '24', bottom: 'SEPT 1869' } : T < 8.0 ? { top: 'THU', big: '23', bottom: 'SEPT 1869' } : { top: 'WED', big: '22', bottom: 'SEPT 1869' }); }   // ревью: листки сменяются целиком (Чт 23, Пт 24), без смешанного перелистывания
// ---------- гостиная Корбина вечером ----------
const coSeat = (c, v, T, o) => { 
  const r = person(c, v, T, T, { C: Cco, at: [1325, 770], fs: .56, pin: 'seat', view: 'threeQuarter', facing: o.facing ?? -1, sp: '', shadow: false, seed: 7, shade: gildedShade([-1, -.5], { k: .12 }), keys: [[0, 'neutral']], blinkOff: true,
    mouth: 'flat', eyes: o.eyes || 'lid', brows: [10, .3], look: o.look || [-.2, .7], lean: .28, L: { k: 1, to: [1270, 720] }, R: { k: 1, to: [1360, 720] }, pose: { legs: [] }, only: 'base' });
  X.corbinChairFront(c, v); armShadow(c, r.el, r.hl, .6, r.s, null); fatArms(SLEEVE.corbin, { w: 26 })(c, r);
  c.save(); view(c, v); c.translate(1318, 735); c.rotate(-.1); c.fillStyle = '#f2e8cc'; c.fillRect(-40, -22, 80, 44); c.lineWidth = 3; c.strokeStyle = INK; c.strokeRect(-40, -22, 80, 44); c.restore(); };
const gouldStand = (c, v, T, at, o = {}) => stand(c, v, T, Cg, { at, fs: o.fs || .58, facing: o.facing ?? -1, view: o.view || 'threeQuarter', shadow: true, light: [-1, -.6], mouth: o.mouth || 'flat', eyes: o.eyes || 'lid', look: o.look || [-.6, .3], tilt: o.tilt || 0,
  L: o.L || { k: 1, fig: [-40, sh(Cg) + 320] }, R: o.R || { k: 1, fig: [40, sh(Cg) + 320] }, held: o.held, heldDraw: o.heldDraw, walk: o.walk, legs: '#1e1a1c' }, GSL);
// ---- 9.03 (8.90–11.55): Корбин сгорблен в кресле, письмо на коленях; Гулд стоит над ним, руки за спиной
function s903(ctx, t, T) { const v = { cx: 1180, cy: 560, k: 1.25 };
  corbinRoom(ctx, T, v, { dark: .25, figs: c => { coSeat(c, v, T, {}); gouldStand(c, v, T, [1650, 1010], { look: [-.7, .4], L: { k: .3, fig: [-20, sh(Cg) + 300] }, R: { k: .3, fig: [20, sh(Cg) + 300] } }); } }); vignette(ctx, .45); }
// ---- 9.04 (11.55–14.45): столик у кресла: рука Гулда кладёт чек $100,000 поверх письма Джулии и закрывает его
function s904(ctx, t, T) { deskBg(ctx, 220); glowSpot(ctx, 800, 500, 700, PAL.gasRGB, .2); const d = sm(T, 11.75, 12.5);
  ctx.save(); ctx.translate(860, 620); ctx.rotate(.05); docSheet(ctx, 0, 0, .9, { hand: ' ', lines: 9, smear: true }); ctx.restore();
  const P = [lerp(1500, 880, d), lerp(300, 560, d)]; cheque(ctx, P[0], P[1], .85, { amount: '$100,000', rot: -.04 });
  armInsert(ctx, T, Cg, GSL, [1760, 1700], 1.25, [P[0] + 300 * (1 - sm(T, 13.0, 13.8)) + 260, P[1] + 60 + 400 * sm(T, 13.0, 13.8)]);
  vignette(ctx); }
// ---- 9.05 (14.45–18.30): двухплан: Гулд ровно — «A hundred thousand. Walk away.»; Корбин не берёт чек — смотрит на дверь, где силуэт Дженни; чек лежит
function s905(ctx, t, T) { const v = { cx: 960, cy: 600, k: 1.06 }, look = sm(T, 16.0, 16.6);
  corbinRoom(ctx, T, v, { dark: .2, figs: c => { X.jennieDoor(c, v, T); c.save(); view(c, v); cheque(c, 1012, 700, .1, { amount: '$100,000' }); c.restore();
    coSeat(c, v, T, { facing: -1, look: [lerp(-.2, -1, look), lerp(.7, 0, look)], eyes: 'rest' });
    gouldStand(c, v, T, [1680, 1010], { mouth: inW(T, 14.71, 17.06) ? talk(T * .8, 3) : 'flat', look: [-.7, .4], L: { k: .3, fig: [-20, sh(Cg) + 300] }, R: { k: .3, fig: [20, sh(Cg) + 300] } }); } }); vignette(ctx, .4); }
// ---------- коридор (гравюра) ----------
const CV = { cx: 1000, cy: 560, k: 1.08 };
function corrG(ctx, t, T, v, fig, o = {}) { const z = o.zoom ?? .86;
  gravure(ctx, t, { zoom: z, title: 'A Door on the Erie Floor', right: 'as we imagine it', caption: 'as we imagine it' }, x => { x.filter = 'brightness(1.45) contrast(.9)'; corridor(x, T, v, { dance: true, light: 1, sil: fiskGlassSil, open: o.open || 0 }); x.filter = 'none'; }, fig); }
// ---- 9.06 (18.30–22.70): на «we're imagining» (19.84) съезжается рамка гравюры; Гулд идёт по коридору и останавливается у двери J. FISK, Jr.; из-под двери свет и пляшущие тени ног
function s906(ctx, t, T) { const w = clamp((T - 19.0) / 3.2), at = [lerp(820, 1300, E.inOutSine(w)), lerp(1060, 950, E.inOutSine(w))];
  const fig = x => gouldStand(x, CV, T, at, { view: 'back', facing: 1, fs: lerp(.62, .56, w), walk: w < 1 ? (T * 1.4) % 1 : undefined, L: undefined, R: undefined });
  if (T < 19.84) { corridor(ctx, T, CV, { dance: true, light: 1, sil: fiskGlassSil }); fig(ctx); vignette(ctx, .4); }
  else corrG(ctx, t, T, CV, fig, { zoom: lerp(1, .86, sm(T, 19.84, 20.5)) }); }
// ---- 9.07 (22.70–25.60): за матовым стеклом силуэт Фиска машет руками («Two hundred, boys! I can smell it!» — через дверь); Гулд спиной, голова наклонена — слушает
const CV7 = { cx: 1230, cy: 560, k: 1.4 };
function s907(ctx, t, T) { corrG(ctx, t, T, CV7, x => gouldStand(x, CV7, T, [1300, 980], { view: 'back', facing: 1, tilt: .08, L: undefined, R: undefined })); }
// ---- 9.08 (25.60–28.55): филёнка двери: кулак Гулда поднимается (26.3), костяшки у дерева — и висит; на «he doesn't» (28.1) пальцы разжимаются, рука опускается. Без склейки
const CV8 = { cx: 1320, cy: 620, k: 1.6 };
const fistFig = (T, up, down) => x => stand(x, CV8, T, Cg, { at: [1240, 1180], fs: .78, view: 'back', facing: 1, shadow: false, noLegs: true, light: [-1, -.6],
  R: { k: 1, to: [lerp(1330, 1440, up * (1 - down)), lerp(900, 640, up * (1 - down))] }, L: { k: .3, fig: [-40, sh(Cg) + 320] } }, GSL);
function s908(ctx, t, T) { corrG(ctx, t, T, CV8, fistFig(T, sm(T, 26.0, 26.7), sm(T, 28.1, 28.5))); }
// ---- 9.09 (28.55–29.90): Гулд разворачивается и уходит по коридору от нас; тени за дверью пляшут дальше
function s909(ctx, t, T) { const w = clamp((T - 28.6) / 1.3), at = [lerp(1300, 1000, w), lerp(950, 800, w)];
  corrG(ctx, t, T, CV, x => gouldStand(x, CV, T, at, { view: 'back', facing: -1, fs: lerp(.56, .42, w), walk: (T * 1.4) % 1, L: undefined, R: undefined }), { zoom: lerp(.86, 1, sm(T, 29.5, 29.9)) }); }
// ---- 9.10 (29.90–34.60): Гулд раздаёт три записки трём разным рукам (три рукава) — по одной на «selling» 31.4, «Quietly» 32.2, «own firms» 33.58; «according to later accounts»; счётчик GOULD тускнеет
const HANDS = [[31.4, Cb, BROKER_SLEEVE, [1900, 1560]], [32.2, Cpa, SLEEVE.partner, [2000, 1640]], [33.58, Cms, SLEEVE.messenger, [1880, 1700]]];
function s910(ctx, t, T) { const v = { cx: 900, cy: 600, k: 1.3 };
  let gR = [1000, 812]; for (const [at] of HANDS) { const u = Math.sin(Math.PI * clamp((T - at + .5) / 1.0)); if (u > 0) gR = [lerp(1000, 1180, u), lerp(812, 780, u)]; }
  study(ctx, t, { v, T, door: 0, br: null, g: { quillDown: true, eyes: 'lid', look: [.7, .4], L: { k: 1, to: [800, 830] }, R: { k: 1, to: gR } },
    desk: c => partnerCounter(c, 170, 590, 330, 150, 'GOULD', { state: T > 33 ? 'dim' : 'stopped', value: '+$1,750,000', q: '?' }) });
  for (const [at, C, slv, base] of HANDS) { const u = clamp((T - at + .6) / .6) * (1 - clamp((T - at - .5) / .6)); if (u <= 0) continue;
    const P = [lerp(2000, 1380, u), lerp(700, 830, u)]; armInsert(ctx, T, C, slv, base, 1.2, P, { held: T > at ? (c, Q, s) => K.noteFold(c, Q[0], Q[1], .6, .4) : undefined }); }
  vignette(ctx); cornerClocks(ctx, T, [0]); attribution(ctx, T, 'according to later accounts', { at: 30.0, corner: 'br' }); }
// ---------- зал: Фиск ----------
const crowdSlow = (c, tt) => waveStd(c, tt) * .6;
// ---- 9.11 (34.60–37.10): Фиск кричит и машет пачкой листков; счётчик FISK крутится вверх
function s911(ctx, t, T) { const v = lerpV({ cx: 1150, cy: 690, k: 1.25 }, { cx: 1200, cy: 690, k: 1.38 }, sm(t, 0, 2.5));
  goldRoom(ctx, t, v, { T, board: { v: 141 }, clock: 14 + 20 / 60, cr: { wave: waveStd }, fiskF: { ...K.fiskShout(T, 1), held: sheaf(5, .12 * Math.sin(T * 9)) } });
  vignette(ctx); partnerCounter(ctx, 1400, 790, 380, 170, 'FISK', { state: 'grow', value: '$7,000,000' }   /* ревью: по сценарию 7 млн */); }
// ---- 9.12 (37.10–42.40): табло «144½» (40.71); листок THU · SEPT 23; колокол
function s912(ctx, t, T) { const v = lerpV({ cx: 1000, cy: 520, k: 1.2 }, { cx: 963, cy: 440, k: 1.5 }, sm(t, 0, 5)), at = 40.71;
  goldRoom(ctx, t, v, { T, board: { v: T < at ? 141 : 144, was: 141, at, half: T >= at + .3, glow: Math.max(0, 1 - Math.abs(T - at - .2) / .6) }, clock: 15, cr: { wave: crowdSlow } });
  vignette(ctx); leafOver(ctx, T, { top: 'THU', big: '23', bottom: 'SEPT 1869' }, 37.3, 1730, 340, .42); }
// ---------- стол Гулда у перил (сукно до пола) ----------
const TBL = [1600, 1010], GS = [1600, 900];
function gouldTable(ctx, v, T, g = {}) {   // ревью: стол-коробку убрали — Гулд стоит у перил рядом с брокером
  stand(ctx, v, T, Cg, { at: [1590, 1030], fs: .5, facing: -1, view: 'threeQuarter', shadow: true, light: [-1, -.6], mouth: g.mouth || 'flat', eyes: g.eyes || 'lid', look: g.look || [-.8, 0], tilt: g.tilt || 0,
    L: { k: 1, fig: [-30, sh(Cg) + 330] }, R: { k: 1, fig: [30, sh(Cg) + 330] }, legs: '#1e1a1c', armW: 32 }, GSL);
  if (g.broker !== false) stand(ctx, v, T, Cb, { at: g.bAt || [1740, 1030], fs: .5, facing: -1, view: 'threeQuarter', shadow: true, mouth: g.bMouth || 'flat', look: g.bLook || [-.7, .1], lean: g.bLean || 0, brows: g.bBrows, legs: '#3a322a', walk: g.bWalk }, BROKER_SLEEVE); }
const fiskBet = (T, o) => ({ mouth: o.mouth, eyes: o.eyes || 'wide', brows: o.brows || [28, -.05], look: o.look || [-.6, -.2], L: { k: .7, to: [1220, 820] }, R: { k: 1, to: o.R }, lean: o.lean || 0, held: money(o.shake || 0) });
// ---- 9.13 (42.40–46.70): Фиск влезает на подставку и вынимает из-за пазухи пачку гринбеков; «one early account»
function s913(ctx, t, T) { const v = lerpV({ cx: 1150, cy: 690, k: 1.3 }, { cx: 1200, cy: 670, k: 1.45 }, sm(t, 0, 4.3)), up = sm(T, 44.8, 45.5);
  goldRoom(ctx, t, v, { T, board: { v: 144, half: true }, clock: 15 + 10 / 60, cr: { wave: crowdSlow }, fiskF: fiskBet(T, { mouth: 'flat', eyes: 'rest', brows: [10, 0], R: [lerp(1390, 1440, up), lerp(780, 600, up)] }) });
  vignette(ctx); attribution(ctx, T, 'one early account', { at: 44.0, corner: 'br' }); }
// ---- 9.14 (46.70–50.40): кадр 12a сцены 1 — пачка вверх, крик «Fifty thousand dollars says gold hits two hundred!»; толпа отворачивается вразнобой
const V14 = { cx: 1120, cy: 650, k: 1.3 };
function s914(ctx, t, T) { const shout = inW(T, 46.91, 50.3);
  goldRoom(ctx, t, V14, { T, board: { v: 144, half: true }, clock: 15 + 12 / 60, cr: { wave: (c, tt) => waveStd(c, tt) * .4 * (1 - sm(tt, 48.6, 49.1)), back: (c, tt) => sm(tt, 49.0 + c.turnAt * .9, 49.2 + c.turnAt * .9) },
    fiskF: fiskBet(T, { mouth: shout ? shoutM(T) : 'flat', R: [1460, 560 + 10 * Math.sin(T * 6)], lean: -.06, shake: .06 * Math.sin(T * 5) }) });
  vignette(ctx); }
// ---- 9.15 (50.40–53.40): Фиск крупнее: «…Anybody?» — брови вверх, взгляд по сторонам, рука с пачкой опускается; за ним одни спины
function s915(ctx, t, T) { const v = { cx: 1270, cy: 640, k: 1.5 }, low = sm(T, 51.4, 52.2), any = inW(T, 50.5, 51.43);
  goldRoom(ctx, t, v, { T, board: { v: 144, half: true }, clock: 15 + 13 / 60, cr: { wave: () => 0, back: () => 1 },
    fiskF: fiskBet(T, { mouth: any ? talk(T * 1.3, 4) : 'O', brows: [24, .35], look: [-.9 + .9 * Math.sin(T * 1.4), 0], R: [lerp(1460, 1440, low), lerp(560, 780, low)] }) });
  vignette(ctx); }
// ---- общий кадр «оба»: Фиск на подставке слева, Гулд за столом справа
const V17 = { cx: 1180, cy: 660, k: 1.3 };
function both(ctx, t, T, v, o) {
  goldRoom(ctx, t, v, { T, board: { v: 144, half: true }, clock: 15 + 15 / 60, cr: { wave: () => 0, back: () => 1, keep: c => !(c.x > 1450 && c.x < 1800 && c.y > 860) },
    fiskF: fiskBet(T, { mouth: o.fMouth || 'flat', eyes: o.fEyes, brows: o.fBrows || [24, .35], look: o.fLook || [-.2, 0], R: o.fR || [1440, 780] }),
    extraFront: c => gouldTable(c, v, T, o.g || {}) }); }
// ---- 9.16 (53.40–57.70): за столом под сукном сидит Гулд, рядом стоит брокер; Гулд поднимает глаза на партнёра и кивает (56.59); Фиск вдалеке расцветает и салютует пачкой
function s916(ctx, t, T) { const nod = Math.sin(Math.PI * clamp((T - 56.5) / .45)), sal = sm(T, 56.9, 57.4);
  both(ctx, t, T, { cx: 1180, cy: 680, k: 1.45 }, { fMouth: sal > .3 ? 'open' : 'flat', fEyes: sal > .3 ? 'closed' : 'rest', fBrows: [10, 0], fR: [lerp(1440, 1470, sal), lerp(780, 580, sal)],
    g: { eyes: T > 55.0 ? 'rest' : 'lid', look: T > 55.0 ? [-.9, -.25] : [-.6, .4], tilt: .1 * nod } }); vignette(ctx); }
// ---- 9.17 (57.70–60.90): оба в одном кадре; на «watch it again» (60.12) кадр замирает и откатывается на две секунды назад
function s917(ctx, t, T) { const rw = T > 60.12 ? 60.12 - (T - 60.12) * 2.6 : T;
  both(ctx, t, rw, V17, { fR: [1440, 780], fLook: [-.3, 0], g: { eyes: 'rest', look: [-.9, -.2] } });
  vignette(ctx); if (T > 60.12) { ctx.save(); ctx.globalAlpha = .5; ctx.fillStyle = 'rgba(255,240,220,.08)'; for (let y = (T * 900) % 24; y < H; y += 24) ctx.fillRect(0, y, W, 4); ctx.restore();
    ctx.save(); ctx.font = 'bold 70px Georgia'; ctx.fillStyle = 'rgba(244,230,192,.85)'; ctx.fillText('◀◀', 120, 160); ctx.restore(); } }
// ---- 9.18 (60.90–62.10): тот же дубль: рука Фиска опускается — «…Anybody?» (61.09), Гулд начинает кивок — камера уходит вниз к кромке стола
function s918(ctx, t, T) { const v = lerpV(V17, { cx: 1320, cy: 742, k: 1.6 }, sm(T, 61.2, 62.1)), low = sm(T, 61.2, 61.9), nod = Math.sin(Math.PI * clamp((T - 61.6) / .5));
  both(ctx, t, T, v, { fMouth: inW(T, 61.09, 61.73) ? talk(T * 1.3, 4) : 'O', fLook: [-.9 + .9 * Math.sin(T * 1.4), 0], fR: [lerp(1460, 1440, low), lerp(600, 780, low)], g: { eyes: 'rest', look: [-.9, -.2], tilt: .1 * nod } });
  ctx.fillStyle = `rgba(10,14,8,${sm(T, 61.7, 62.1) * .85})`; ctx.fillRect(0, 0, W, H); vignette(ctx); }
// ---------- под столом (переделано): камера ниже столешницы. Голов в кадре нет. Ноги — штатные fatLegs (цвета Гулда / Фиска / брокера), руки — fatArms по суставам (armFree). ----------
// Слева сидит Гулд (чёрный сюртук с цепочкой, колени, голени), справа у торца стола стоит брокер (серо-коричневый сюртук), вдали на подставке — лиловые фалды Фиска. Свет зала сверху-сзади.
const UF = (c, a, bb) => { c.fillStyle = a; if (bb) { c.lineWidth = 6; c.strokeStyle = INK; } };
function underSet(ctx, T) { let g = ctx.createLinearGradient(0, 0, 0, 800); g.addColorStop(0, '#9a6a3e'); g.addColorStop(.5, '#70452a'); g.addColorStop(1, '#4e2e1a'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, 800);
  glowSpot(ctx, 760, 150, 900, PAL.gasRGB, .55); glowSpot(ctx, 1640, 80, 700, PAL.gasRGB, .4);
  ctx.save(); ctx.filter = 'blur(6px)';   // зал вдали: фалды и ноги толпы в расфокусе
  for (let i = 0; i < 15; i++) { const x = 90 + i * 128 + (i % 3) * 22, y0 = 770 + (i % 2) * 8, h = 250 + (i * 37) % 60; ctx.fillStyle = `rgba(52,32,22,${.55 + (i % 3) * .1})`; ctx.fillRect(x - 40, 60, 80, y0 - h - 40); ctx.fillRect(x - 30, y0 - h, 24, h); ctx.fillRect(x + 6, y0 - h, 24, h); ctx.fillRect(x - 38, y0 - 10, 34, 12); ctx.fillRect(x + 4, y0 - 10, 34, 12); }
  ctx.restore();
  g = ctx.createLinearGradient(0, 770, 0, H); g.addColorStop(0, '#9a6638'); g.addColorStop(1, '#3a2012'); ctx.fillStyle = g; ctx.fillRect(0, 770, W, 310);   // паркет
  ctx.strokeStyle = 'rgba(40,18,8,.35)'; ctx.lineWidth = 3; for (let i = 0; i <= 16; i++) { ctx.beginPath(); ctx.moveTo(960 + (i - 8) * 100, 770); ctx.lineTo(960 + (i - 8) * 290, H); ctx.stroke(); } for (const y of [800, 846, 918, 1020]) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
  ctx.fillStyle = INK; ctx.fillRect(0, 767, W, 5);
  // Фиск вдали на подставке (тот же момент — он ещё стоит с пачкой): подставка, брюки, лиловые фалды
  ctx.save(); ctx.filter = 'blur(1.2px)'; UF(ctx, '#4a2416', 1); ctx.beginPath(); ctx.rect(230, 716, 260, 64); ctx.fill(); ctx.stroke(); K.fatLegs(ctx, [360, 716], .52, { col: '#2a2228', shoe: '#1a1012', facing: 1, body: false });
  UF(ctx, '#5e4064', 1); ctx.beginPath(); ctx.moveTo(276, 150); ctx.lineTo(444, 150); ctx.lineTo(452, 520); ctx.lineTo(366, 506); ctx.lineTo(360, 560); ctx.lineTo(354, 506); ctx.lineTo(268, 520); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#d8b86a'; ctx.fillRect(336, 150, 48, 250); ctx.restore();
  // дальние ножки стола
  for (const x of [330, 1250]) { UF(ctx, '#4a2012', 1); ctx.beginPath(); ctx.rect(x - 20, 150, 40, 640); ctx.fill(); ctx.stroke(); }
  // тени на полу — к камере (свет сзади)
  ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = 'rgba(60,26,12,.55)'; for (const [x, w] of [[590, 250], [1340, 240]]) { ctx.beginPath(); ctx.moveTo(x - w / 2, 985); ctx.lineTo(x + w / 2, 985); ctx.lineTo(x + w * .8, H); ctx.lineTo(x - w * .8, H); ctx.closePath(); ctx.fill(); } ctx.restore();
  // стул Гулда: ножки и перед сиденья — за его ногами
  UF(ctx, '#5a2416', 1); for (const x of [424, 760]) { ctx.beginPath(); ctx.rect(x - 16, 400, 32, 590); ctx.fill(); ctx.stroke(); } ctx.beginPath(); ctx.rect(400, 372, 384, 44); ctx.fill(); ctx.stroke(); }
// Гулд: корпус под столешницей (сюртук, жилет, цепочка часов), колени и голени — fatLegs; брокер: брюки fatLegs + полы сюртука
function underFigures(ctx) {
  let g = ctx.createLinearGradient(470, 0, 720, 0); g.addColorStop(0, '#3e3638'); g.addColorStop(.5, '#1e1a1c'); g.addColorStop(1, '#0c0a0b'); UF(ctx, g, 1); ctx.beginPath(); ctx.moveTo(468, 60); ctx.lineTo(716, 60); ctx.quadraticCurveTo(742, 300, 712, 420); ctx.lineTo(472, 420); ctx.quadraticCurveTo(442, 300, 468, 60); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#2a2224'; ctx.fillRect(556, 60, 72, 330); for (const y of [200, 270, 340]) { ctx.beginPath(); ctx.arc(592, y, 7, 0, TAU); ctx.fillStyle = '#c8a050'; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = INK; ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(556, 250); ctx.quadraticCurveTo(592, 296, 628, 250); ctx.lineWidth = 5; ctx.strokeStyle = '#d8b25a'; ctx.stroke();
  K.fatLegs(ctx, [592, 985], 1.3, { col: '#1e1a1c', shoe: '#0a0809', facing: 1, top: -430, w: 48, gap: 46, body: false });
  ctx.strokeStyle = 'rgba(255,214,150,.4)'; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(470, 380); ctx.lineTo(712, 380); ctx.stroke();   // кайма света на коленях
  K.fatLegs(ctx, [1340, 1000], 1.3, { col: '#3a322a', shoe: '#1a1210', facing: -1, w: 46, body: false });
  g = ctx.createLinearGradient(1200, 0, 1480, 0); g.addColorStop(0, '#7a6c5e'); g.addColorStop(.5, '#4e443a'); g.addColorStop(1, '#2a221c'); UF(ctx, g, 1);
  ctx.beginPath(); ctx.moveTo(1214, -10); ctx.lineTo(1466, -10); ctx.quadraticCurveTo(1486, 360, 1474, 610); ctx.lineTo(1346, 590); ctx.lineTo(1340, 650); ctx.lineTo(1334, 590); ctx.lineTo(1206, 610); ctx.quadraticCurveTo(1194, 360, 1214, -10); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = 'rgba(0,0,0,.4)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(1340, 120); ctx.lineTo(1340, 590); ctx.stroke(); for (const y of [220, 330]) { ctx.beginPath(); ctx.arc(1318, y, 7, 0, TAU); ctx.fillStyle = '#c8a050'; ctx.fill(); }
  ctx.strokeStyle = 'rgba(255,214,150,.3)'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(1222, 40); ctx.quadraticCurveTo(1208, 340, 1216, 590); ctx.stroke(); }
// изнанка столешницы поверх всего (ближний край стола — ближе всех к камере): тёмные доски, царга, ближние ножки, кромка сукна
function underTable(ctx) { const g = ctx.createLinearGradient(0, 0, 0, 150); g.addColorStop(0, '#120806'); g.addColorStop(1, '#2e160c'); ctx.fillStyle = g; ctx.fillRect(0, 0, 1180, 128);
  for (let i = 1; i < 6; i++) { ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(0, i * 22, 1180, 3); } UF(ctx, '#3a1a0e', 1); ctx.beginPath(); ctx.rect(-10, 126, 1190, 40); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#3e5a36'; ctx.fillRect(0, 166, 1176, 12); ctx.fillStyle = 'rgba(255,214,150,.25)'; ctx.fillRect(0, 178, 1176, 4);
  for (const x of [96, 1130]) { UF(ctx, '#2e140a', 1); ctx.beginPath(); ctx.moveTo(x - 44, 0); ctx.lineTo(x + 44, 0); ctx.lineTo(x + 40, 520); ctx.quadraticCurveTo(x + 58, 600, x + 34, 680); ctx.lineTo(x + 30, 1010); ctx.lineTo(x - 30, 1010); ctx.lineTo(x - 34, 680); ctx.quadraticCurveTo(x - 58, 600, x - 40, 520); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = 'rgba(255,214,150,.14)'; ctx.fillRect(x - 36, 10, 10, 500); }
  const L = ctx.createLinearGradient(0, 0, 0, H); L.addColorStop(0, 'rgba(20,8,4,.5)'); L.addColorStop(.3, 'rgba(20,8,4,0)'); L.addColorStop(1, 'rgba(20,8,4,.3)'); ctx.fillStyle = L; ctx.fillRect(0, 0, W, H); }
const G_SH = [640, -170], B_SH = [1250, -190], KNEE = [690, 372];
// ревью: план «под столом» упрощён — крупно край стола-сукна; рука Гулда (чёрный рукав, слева снизу) с запиской у кромки, передаёт её руке брокера (справа снизу). Ног нет.
function edgeSet(ctx, T) { const g = ctx.createLinearGradient(0, 0, 0, 520); g.addColorStop(0, '#3e5e38'); g.addColorStop(1, '#2a4426'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, 520);
  for (let i = 0; i < 60; i++) { ctx.fillStyle = 'rgba(0,0,0,.06)'; ctx.fillRect(i * 34, 0, 2, 520); } glowSpot(ctx, 900, 200, 900, PAL.gasRGB, .3);
  ctx.fillStyle = '#5a2a16'; ctx.fillRect(0, 520, W, 70); ctx.fillStyle = 'rgba(255,214,150,.3)'; ctx.fillRect(0, 522, W, 6); ctx.fillStyle = INK; ctx.fillRect(0, 516, W, 5); ctx.fillRect(0, 588, W, 5);
  const d = ctx.createLinearGradient(0, 590, 0, H); d.addColorStop(0, '#1a0c06'); d.addColorStop(1, '#3a2012'); ctx.fillStyle = d; ctx.fillRect(0, 593, W, H - 593);
  ctx.save(); ctx.filter = 'blur(8px)'; for (let i = 0; i < 9; i++) { ctx.fillStyle = 'rgba(70,44,30,.5)'; ctx.fillRect(100 + i * 210, 640, 70, 440); } ctx.restore(); }
function s919(ctx, t, T) { edgeSet(ctx, T);
  const a = sm(T, 62.6, 63.6), c = sm(T, 64.7, 65.7), P = [lerp(560, 860, c), lerp(lerp(1000, 640, a), 660, c)];
  armIn(ctx, BROKER_SLEEVE, [1240, 760 + 6 * Math.sin(T * 2)], { side: 'bottom', bend: 1 });   // рука брокера ждёт у бедра
  if (a > 0) armIn(ctx, GSL, P, { side: 'bottom', bend: -1, heldDraw: (cc, Q) => K.noteFold(cc, Q[0] + 20, Q[1] - 26, .8, .25) });
  vignette(ctx, .45); }
// ---- 9.20 (66.00–68.80): рука Гулда вкладывает записку в руку брокера; брокер разворачивает её на ладони: SELL (68.28); наезд на слово
function s920(ctx, t, T) { const pass = sm(T, 66.1, 66.9), back = sm(T, 67.1, 67.8), op = sm(T, 67.7, 68.25), z = lerp(1, 1.55, sm(T, 66.9, 68.5)), NX = 1040, NY = 660;
  ctx.save(); ctx.translate(W / 2, H / 2); ctx.scale(z, z); ctx.translate(-lerp(W / 2, NX, sm(T, 66.9, 68.5)), -lerp(H / 2, NY - 90, sm(T, 66.9, 68.5)));
  edgeSet(ctx, T);
  const GP = [lerp(lerp(860, NX - 50, pass), 560, back), lerp(lerp(660, NY, pass), 1000, back)], BP = [lerp(1240, NX + 50, pass), lerp(760, NY + 20, pass) - 16 * op];
  armIn(ctx, BROKER_SLEEVE, BP, { side: 'bottom', bend: 1 });
  if (pass > .92) { if (op < .35) K.noteFold(ctx, BP[0] - 30, BP[1] - 40, .8, .15); else note(ctx, BP[0] - 60, BP[1] - 106 - 30 * op, lerp(.2, .46, op), { text: 'SELL', hand: true, rot: -.06 }); }
  if (back < 1) armIn(ctx, GSL, GP, { side: 'bottom', bend: -1, heldDraw: pass <= .92 ? (cc, Q) => K.noteFold(cc, Q[0] + 20, Q[1] - 26, .8, .25) : undefined });
  ctx.restore(); vignette(ctx, .45); }
// ---- 9.21 (68.80–73.10): над столом: брокер наклоняется к уху Гулда «Sell? …Now, sir?»; Гулд, не сводя глаз с Фиска: «Quietly.»; брокер уходит за спины
function s921(ctx, t, T) { const v = { cx: 1320, cy: 720, k: 1.6 }, go = clamp((T - 72.9) / 1);
  both(ctx, t, T, v, { fLook: [-.3, 0], g: { mouth: inW(T, 71.9, 72.5) ? 'O' : 'flat', eyes: 'rest', look: [-.95, -.15], bMouth: inW(T, 69.08, 71.4) ? talk(T, 7) : 'flat', bBrows: inW(T, 69, 71.5) ? [18, .3] : undefined, bLean: go > 0 ? 0 : -.25, bLook: [-.9, .2], bAt: [lerp(1720, 1880, go), 1030], bWalk: go > 0 ? (T * 1.5) % 1 : undefined } });
  vignette(ctx); }
// ---- 9.22 (73.10–74.60): записка SELL лежит на сукне; подпись «our picture»
function s922(ctx, t, T) { ctx.fillStyle = '#2e4a2c'; ctx.fillRect(0, 0, W, H); for (let i = 0; i < 40; i++) { ctx.fillStyle = 'rgba(0,0,0,.08)'; ctx.fillRect(i * 50, 0, 2, H); }
  note(ctx, 960, 520, lerp(1.1, 1.18, sm(t, 0, 1.5)), { text: 'SELL', hand: true, rot: -.06 }); vignette(ctx, .5); attribution(ctx, T, 'our picture', { at: 73.2, corner: 'br' }); }
// ---- 9.23 (74.60–78.50): латунная доска: «SECRET SELLING — later accounts» | «PLAIN HEDGING — some historians», между ними «?»
function s923(ctx, t, T) { ctx.fillStyle = '#1a100a'; ctx.fillRect(0, 0, W, H); const z = lerp(1, 1.05, sm(t, 0, 3.9)); ctx.save(); ctx.translate(W / 2, H / 2); ctx.scale(z, z); ctx.translate(-W / 2, -H / 2);
  opinionColumns(ctx, 150, 160, 1620, 760, { k: clamp((T - 74.7) / .8) }); chalkText(ctx, '?', 960, 640, 200, { u: clamp((T - 76.6) / .4) }); ctx.restore(); vignette(ctx, .3); }
// ---- 9.24 (78.50–82.80): Фиск один на подставке прячет пачку за пазуху и пожимает плечами; толпа расходится; отъезд
function s924(ctx, t, T) { const v = lerpV({ cx: 1250, cy: 660, k: 1.45 }, { cx: 1100, cy: 620, k: 1.2 }, sm(t, 0, 4.3)), hide = sm(T, 78.8, 79.6), shrug = Math.sin(Math.PI * clamp((T - 80.0) / 1.0)), u = sm(T, 79.0, 82.5);
  goldRoom(ctx, t, v, { T, board: { v: 144, half: true }, clock: 15 + 20 / 60, cr: { wave: () => 0, back: () => 1, keep: c => c.rank > u * .7 },
    fiskF: { mouth: 'flat', eyes: 'rest', brows: [16, .3], look: [-.4, 0], tilt: .06 * shrug, L: { k: 1, to: [lerp(1220, 1200, shrug), lerp(820, 700, shrug)] }, R: { k: 1, to: [lerp(1440, 1370, hide), lerp(600, 760, hide) - 60 * shrug] }, held: hide < .8 ? money(0) : undefined } });
  vignette(ctx); }
// ---------- кабинет Гранта: бланк ----------
const telegramForm = (c, a = 1) => { if (a <= 0) return; c.save(); c.globalAlpha = a; c.translate(1010, 772); c.rotate(-.04); docSheet(c, 0, 0, .14, { title: 'TREASURY DEPT · TELEGRAM', titlePx: 44, lines: 3 }); c.restore(); };
const GR25 = { cx: 960, cy: 600, k: 1.12 };
// ---- 9.25 (82.80–89.80): DAYS, листок SEPT 23; Грант со спины за столом, Бутвелл слева; Бутвелл кладёт перед Грантом пустой бланк TREASURY DEPT · TELEGRAM и перо
function s925(ctx, t, T) { const v = lerpV(GR25, { cx: 900, cy: 620, k: 1.3 }, sm(t, 0, 7)), w = sm(T, 85.9, 87.6), put = Math.sin(Math.PI * clamp((T - 88.2) / 1.2));
  grantRear(ctx, T, v, { at: [1060, 900], desk: c => { telegramForm(c, T > 88.8 ? 1 : 0); if (T > 89.0) { c.save(); c.translate(1080, 776); c.rotate(-.2); quill(1)(c, [0, 0], .5); c.restore(); } }, L: { k: 1, to: [880, 780] }, R: { k: 1, to: [1250, 790] } });
  stand(ctx, v, T, Cbo, { at: [lerp(200, 600, w), 1010], fs: .78, facing: 1, view: 'threeQuarter', shadow: true, eyes: 'rest', shade: gildedShade([-1, -.5], { cold: true, k: .12 }), walk: w > 0 && w < 1 ? (T * 1.3) % 1 : undefined, look: [.8, .2],
    ...(w >= 1 ? { R: { k: 1, to: [lerp(760, 960, put), lerp(900, 780, put)] }, L: { k: .4, fig: [-60, sh(Cbo) + 300] } } : {}), held: w >= 1 && T < 88.8 ? 1 : undefined, heldDraw: (c, P, s) => docSheet(c, P[0], P[1] - 40 * s, s * .2, { title: 'TELEGRAM', lines: 2 }), legs: '#2a2624' }, SLEEVE.boutwell);
  vignette(ctx, .34, COLD); cornerClocks(ctx, T, [1], { leaf: 'SEPT 23' }); }
// ---- 9.26 (89.80–93.60): через плечо Гранта: Бутвелл «And if it rises tomorrow?»; Грант — кивок, палец один раз стучит по бланку («Then we sell.»)
const GR26 = { cx: 760, cy: 580, k: 1.45 };
function s926(ctx, t, T) { const nod = Math.sin(Math.PI * clamp((T - 92.1) / .5)), tap = Math.sin(Math.PI * clamp((T - 92.6) / .3));
  grantRear(ctx, T, GR26, { at: [1060, 900], tilt: .06 * nod, desk: c => telegramForm(c), L: { k: 1, to: [1000, 770 - 20 * tap] }, R: { k: 1, to: [1250, 790] } });
  stand(ctx, GR26, T, Cbo, { at: [600, 1010], fs: .78, facing: 1, view: 'threeQuarter', shadow: true, shade: gildedShade([-1, -.5], { cold: true, k: .12 }), eyes: 'rest', mouth: inW(T, 90.1, 91.62) ? talk(T, 5) : 'flat', look: [.8, .1], brows: [6, .1],
    L: { k: .4, fig: [-60, sh(Cbo) + 300] }, R: { k: .4, fig: [60, sh(Cbo) + 300] }, legs: '#2a2624' }, SLEEVE.boutwell);
  vignette(ctx, .34, COLD); }
// ---------- what-if #2 (гравюра) ----------
const wif = (ctx, t, T, bg, fig, o = {}) => gravure(ctx, t, { zoom: o.zoom ?? .86, title: 'What If', right: 'WHAT IF · as we imagine it', caption: 'what if', ...o }, bg, fig);
// ---- 9.27 (93.60–96.50): WHAT IF; кулак у филёнки — и стучит дважды (95.73, 96.05); дверь открывается, свет заливает кадр
function s927(ctx, t, T) { const knock = [95.73, 96.05].reduce((m, x) => Math.max(m, Math.sin(Math.PI * clamp((T - x + .12) / .24))), 0), op = sm(T, 96.15, 96.5);
  wif(ctx, t, T, x => { x.filter = 'brightness(1.45) contrast(.9)'; corridor(x, T, CV8, { dance: true, sil: fiskGlassSil, open: op }); x.filter = 'none'; }, x => stand(x, CV8, T, Cg, { at: [1240, 1180], fs: .78, view: 'back', facing: 1, shadow: false, noLegs: true, light: [-1, -.6], R: { k: 1, to: [1440 - 30 * knock, 640] }, L: { k: .3, fig: [-40, sh(Cg) + 320] } }, GSL),
    { zoom: lerp(1, .86, sm(T, 93.6, 94.2)) }); }
// ---- 9.28 (96.50–99.30): кабинет Фиска: Гулд в дверях протягивает Фиску сложенный лист «Jim. Grant knows. We sell.»; Фиск с бокалом замирает
const EV = { cx: 960, cy: 600, k: 1.2 };
const fiskGlass = (cc, P, s) => glassProp(cc, P[0], P[1], s * .25, { fill: .6 });
function s928(ctx, t, T) { const give = sm(T, 97.0, 97.6);
  wif(ctx, t, T, x => erieRoom(x, T, EV, {}), x => { stand(x, EV, T, Cf, { at: [820, 1020], fs: .58, facing: 1, shadow: true, light: [-1, -.6], mouth: T < 97 ? 'shoutB' : 'O', eyes: T < 97 ? 'closed' : 'wide', brows: [22, .2], look: [.7, 0],
      R: { k: 1, fig: [130, sh(Cf) + 60] }, held: 1, heldDraw: fiskGlass, L: { k: 1, fig: [lerp(-60, 120, give), sh(Cf) + 200] }, legs: '#3a2a3e' }, FSL);
    gouldStand(x, EV, T, [1160, 1020], { mouth: inW(T, 96.7, 99.0) ? talk(T * .9, 3) : 'flat', eyes: 'rest', look: [-.8, 0], R: { k: 1, fig: [lerp(40, 200, give), sh(Cg) + lerp(320, 200, give)] }, held: 1, heldDraw: (c, P, s) => K.noteFold(c, P[0], P[1], s * .4, .2) }); }); }
// ---- 9.29 (99.30–100.75): Фиск читает, усы опускаются, бокал ставит мимо подноса — «…Both of us?»
function s929(ctx, t, T) { const v = { cx: 860, cy: 560, k: 1.55 }, put = sm(T, 100.0, 100.5);
  wif(ctx, t, T, x => erieRoom(x, T, v, {}), x => stand(x, v, T, Cf, { at: [860, 1020], fs: .58, facing: 1, shadow: true, light: [-1, -.6], mouth: inW(T, 99.5, 100.38) ? talk(T * 1.2, 2) : 'flat', eyes: 'rest', brows: [26, .4], look: [.1, .6],
    L: { k: 1, fig: [-40, sh(Cf) + 220] }, R: { k: 1, fig: [lerp(130, 220, put), sh(Cf) + lerp(60, 300, put)] }, held: 1, heldDraw: fiskGlass, legs: '#3a2a3e', beforeArms: () => {} }, FSL), { zoom: .9 }); }
// ---- 9.30 (100.75–104.90): Фиск и Гулд рядом у перил, оба раздают записки; табличка на табло перекидывается вниз (цифра в расфокусе); толпа спокойна; вальс
function s930(ctx, t, T) { const v = { cx: 1100, cy: 640, k: 1.3 };
  wif(ctx, t, T, x => goldRoom(x, t, v, { T, board: { v: 144, half: true }, clock: 15 }), x => { crowdFigs(x, v, T);
    for (const [C, at, sl, f] of [[Cf, [1240, 1010], FSL, 1], [Cg, [1430, 1010], GSL, -1]]) { const hand = Math.sin(T * 2.4 + f); stand(x, v, T, C, { at, fs: .5, facing: f, shadow: true, light: [-1, -.6], eyes: 'rest', look: [f * .6, .2],
      R: { k: 1, fig: [f * lerp(80, 200, clamp(hand)), sh(C) + 200] }, held: 1, heldDraw: (c, P, s) => K.noteFold(c, P[0], P[1], s * .35, .2), legs: f > 0 ? '#3a2a3e' : '#1e1a1c' }, sl); } }); }
function crowdFigs(x, v, T) { x.save(); view(x, v); for (const c of K.CROWD) if (c.plane === 0) crowdFig(x, c.x + Math.sin(T * .8 + c.i * 2) * 5, c.y, c.s, { ...c, arm: 0, rim: 'rgba(255,214,150,.4)' }); x.restore(); }
// ---- 9.31 (104.90–107.40): стол телеграфиста: листок FRI · SEPT 24 чистый, ключ неподвижен, лента пустая, пыль; тишина
function s931(ctx, t, T) { wif(ctx, t, T, x => { deskBg(x, 560, true); calendarLeaf(x, 1500, 330, .7, { top: 'FRI', big: '24', bottom: 'SEPT 1869' }); telegraphKey(x, 900, 900, 1.2, { press: 0 }); tape(x, 520, 860, 1, { text: '', u: 0, len: 600 });
  x.save(); x.fillStyle = 'rgba(255,240,210,.35)'; for (let i = 0; i < 40; i++) { x.beginPath(); x.arc(600 + (i * 97) % 700, 760 + (i * 41) % 120, 2.5, 0, TAU); x.fill(); } x.restore(); }, null, { zoom: .9 }); }
// ---- 9.32 (107.40–110.60): «But that's not what happened» (107.52) — газетный лист переворачивается назад: кулак висит у двери и опускается, не постучав
function s932(ctx, t, T) { const u = sm(T, 107.5, 108.4), down = sm(T, 109.3, 109.9);
  const colour = c => { corridor(c, T, CV8, { dance: true, sil: fiskGlassSil }); fistFig(T, 1, down)(c); vignette(c, .45); };
  if (u >= 1) colour(ctx); else pageTurn(ctx, u, c => s931(c, t, 107.39), colour); }
// ---- 9.33 (110.60–116.40): пустой Gold Room ночью, лунный свет, табло 144½, маятник часов; уборщик-силуэт метёт бумажки; очень медленный проезд
function s933(ctx, t, T) { const v = lerpV({ cx: 900, cy: 560, k: 1.12 }, { cx: 1020, cy: 570, k: 1.16 }, sm(t, 0, 5.8));
  plate(ctx, IM.night, v); ctx.save(); view(ctx, v); priceBoard(ctx, BOARD.x, BOARD.y, BOARD.w, BOARD.h, T, { value: 144, label: 'GOLD', sub: 'premium on the greenback' }); half(ctx, BOARD, 144);
  ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = 'rgba(90,100,150,1)'; ctx.fillRect(BOARD.x - 30, BOARD.y - 30, BOARD.w + 60, BOARD.h + 60); ctx.globalCompositeOperation = 'source-over';
  for (let i = 0; i < 26; i++) { ctx.save(); ctx.translate(300 + (i * 211) % 1400, 860 + (i * 47) % 200); ctx.rotate(i); ctx.fillStyle = 'rgba(220,214,200,.75)'; ctx.fillRect(-14, -9, 28, 18); ctx.restore(); }
  ctx.restore();
  const sw = Math.sin(T * 2.4), broom = r => { const A = r.hr, Bq = r.hl, dx = Bq[0] - A[0], dy = Bq[1] - A[1], L = Math.hypot(dx, dy) || 1, fy = toS(v, [0, 985])[1], k = Math.max(1.2, (fy - A[1]) / Math.max(1, dy)), E = [A[0] - dx / L * 20 * r.s, A[1] - dy / L * 20 * r.s], P = [A[0] + dx * k, A[1] + dy * k];   // ревью v2 №6: метла — в руках сторожа, щётка на полу
    ctx.save(); ctx.lineCap = 'round'; ctx.strokeStyle = INK; ctx.lineWidth = Math.max(9, 34 * r.s); ctx.beginPath(); ctx.moveTo(...E); ctx.lineTo(...P); ctx.stroke(); ctx.strokeStyle = "#7a5a36"; ctx.lineWidth = Math.max(5, 22 * r.s); ctx.stroke();
    ctx.translate(P[0], P[1]); ctx.rotate(Math.atan2(dy, dx) - Math.PI / 2); ctx.beginPath(); ctx.moveTo(-36 * r.s, -20 * r.s); ctx.lineTo(36 * r.s, -20 * r.s); ctx.lineTo(90 * r.s, 110 * r.s); ctx.lineTo(-90 * r.s, 110 * r.s); ctx.closePath(); ctx.fillStyle = '#b89a5a'; ctx.fill(); ctx.lineWidth = 4 * r.s; ctx.stroke(); ctx.restore(); };
  stand(ctx, v, T, Csw, { at: [1380 - t * 20, 990], fs: .42, facing: -1, view: 'side', shadow: true, shade: gildedShade([-1, -.5], { cold: true, k: .2 }), look: [-.6, .6], lean: .15,
    L: { k: 1, to: [1380 - t * 20 - 150 + 30 * sw, 880] }, R: { k: 1, to: [1380 - t * 20 - 90 + 20 * sw, 800] }, legs: '#2a2a30', beforeArms: broom }, SLEEVE.sweeper);
  vignette(ctx, .45, COLD); cornerClocks(ctx, T, [2]); }
// ---- 9.34 (116.40–122.30): три окна загораются по словам: Гулд у лампы, рука на кармане с письмом (116.62); Грант со спины, бланк на столе (118.86); третье окно тёмное до конца паузы
function s934(ctx, t, T) { const on = [116.45, 116.45, 116.45];   // ревью: все три окна сразу
  X; const sc = (w, h) => w / W;
  import_split(ctx, T, [
    (c, w, h) => { c.save(); c.translate(w / 2 - W / 2, 0); c.translate(0, 0); study(c, t, { v: { cx: 920, cy: 540, k: 1.4 }, T, door: 0, br: null, g: { quillDown: true, eyes: 'lid', look: [.2, .6], L: { k: 1, fig: [20, sh(Cg) + 160] }, R: { k: 1, to: [1000, 812] } } }); c.restore(); },
    (c, w, h) => { c.save(); c.translate(w / 2 - W / 2, 0); grantRear(c, T, { cx: 980, cy: 560, k: 1.3 }, { at: [1000, 900], desk: cc => telegramForm(cc) }); c.restore(); },
    (c, w, h) => { c.save(); c.translate(w / 2 - W / 2, 0); plate(c, IM.night, { cx: 960, cy: 560, k: 1.12 }); c.save(); view(c, { cx: 960, cy: 560, k: 1.12 }); priceBoard(c, BOARD.x, BOARD.y, BOARD.w, BOARD.h, T, { value: 144, label: 'GOLD' }); half(c, BOARD, 144); c.restore(); c.restore(); } ], on); }
function import_split(ctx, T, draws, on) { const sp = K; // три окна с подписями циферблатов
  const gap = 18, w = (1920 - 96 * 2 - gap * 2) / 3, h = 1080 - 160, y = 80; ctx.fillStyle = '#140c08'; ctx.fillRect(0, 0, W, H);
  draws.forEach((d, i) => { const x = 96 + i * (w + gap), a = clamp((T - on[i]) / .4); ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip(); ctx.translate(x, y); d(ctx, w, h); ctx.restore();
    if (a < 1) { ctx.fillStyle = `rgba(5,3,2,${1 - a})`; ctx.fillRect(x, y, w, h); }
    ctx.lineWidth = 10; ctx.strokeStyle = PAL.brass; ctx.strokeRect(x, y, w, h);
    ctx.font = 'bold 28px Georgia'; ctx.fillStyle = a > .5 ? PAL.brassHi : 'rgba(244,230,192,.4)'; ctx.textAlign = 'center'; ctx.fillText(['MONTHS', 'DAYS', 'MINUTES'][i], x + w / 2, y + h + 50); }); }
// ---- 9.35 (122.30–126.50): третье окно раскрывается: Фиск спит в кресле, улыбается, на животе стопка расписок поднимается от дыхания; ночь
function s935(ctx, t, T) { const v = { cx: 860, cy: 700, k: 1.6 }, br = Math.sin(T * 1.6);
  erieRoom(ctx, T, v, { night: true, back: c => {   // ревью v2 №2/3/5: Фиск в кресле плейта за столом (ноги скрыты столом), пачку держат обе кисти по краям
    const r = stand(c, v, T, Cf, { at: [860, 1000], fs: .56, view: 'threeQuarter', facing: 1, shadow: false, seed: 4, noLegs: true, mouth: 'smirk', eyes: 'closed', look: [0, .3], tilt: .06, lean: -.03 + .01 * br,
      pose: { legs: [] }, L: { k: 1, to: [800, 668 - 3 * br] }, R: { k: 1, to: [925, 668 - 3 * br] }, beforeArms: r => { const hl = r.hl, hr = r.hr, cx = (hl[0] + hr[0]) / 2, cy = (hl[1] + hr[1]) / 2, w = Math.abs(hr[0] - hl[0]) + 10 * r.s, hh = 12 * r.s;
        c.save(); c.lineWidth = 2; c.strokeStyle = INK; for (let i = 0; i < 6; i++) { c.fillStyle = i % 2 ? '#e6dabc' : '#f2e8cc'; c.fillRect(cx - w / 2, cy - i * hh * .8 - hh / 2, w, hh); c.strokeRect(cx - w / 2, cy - i * hh * .8 - hh / 2, w, hh); } c.restore(); } }, FSL); } });
  const a = 1 - sm(t, 0, .5); if (a > 0) { ctx.fillStyle = `rgba(5,3,2,${a})`; ctx.fillRect(0, 0, W, H); } vignette(ctx, .5, COLD); }
// ---- 9.36 (126.50–131.044): три циферблата на тёмном дереве: MONTHS и DAYS подползают к двенадцати; MINUTES заводится ключом (рука часовщика) и начинает тикать
function s936(ctx, t, T) { const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#2a140c'); g.addColorStop(1, '#120806'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  const z = lerp(1, 1.08, sm(t, 0, 4.5)); ctx.save(); ctx.translate(W / 2, H / 2); ctx.scale(z, z); ctx.translate(-W / 2, -H / 2);
  const hrs = [lerp(11.5, 11.92, sm(T, 126.6, 130.8)), lerp(11.4, 11.9, sm(T, 126.6, 130.8)), T < 128.3 ? 11.6 : 11.6 + Math.floor((T - 128.3) * 2) / 120];
  ['MONTHS', 'DAYS', 'MINUTES'].forEach((lab, i) => { const x = 480 + i * 480; wallClock(ctx, x, 470, 170, hrs[i]); ctx.font = 'bold 48px Georgia'; ctx.fillStyle = i === 2 && T > 128.3 ? PAL.brassHi : '#f4e6c0'; ctx.textAlign = 'center'; ctx.fillText(lab, x, 740); });
  const wind = T < 128.3 ? Math.sin(T * 9) * .3 : 0; if (T < 128.6) K.bigKeyDraw(ctx, 1440 + 120, 470 + 120, wind);
  ctx.restore(); vignette(ctx, .4); }

const SHOTS = [[0, 4.80, s901, '9.01'], [4.80, 8.90, s902, '9.02'], [8.90, 11.55, s903, '9.03'], [11.55, 14.45, s904, '9.04'], [14.45, 18.30, s905, '9.05'], [18.30, 22.70, s906, '9.06'],
  [22.70, 25.60, s907, '9.07'], [25.60, 28.55, s908, '9.08'], [28.55, 29.90, s909, '9.09'], [29.90, 34.60, s910, '9.10'], [34.60, 37.10, s911, '9.11'], [37.10, 42.40, s912, '9.12'],
  [42.40, 46.70, s913, '9.13'], [46.70, 50.40, s914, '9.14'], [50.40, 53.40, s915, '9.15'], [53.40, 57.70, s916, '9.16'], [57.70, 60.90, s917, '9.17'], [60.90, 62.10, s918, '9.18'],
  [62.10, 66.00, s919, '9.19'], [66.00, 68.80, s920, '9.20'], [68.80, 73.10, s921, '9.21'], [73.10, 74.60, s922, '9.22'], [74.60, 78.50, s923, '9.23'], [78.50, 82.80, s924, '9.24'],
  [82.80, 89.80, s925, '9.25'], [89.80, 93.60, s926, '9.26'], [93.60, 96.50, s927, '9.27'], [96.50, 99.30, s928, '9.28'], [99.30, 100.75, s929, '9.29'], [100.75, 104.90, s930, '9.30'],
  [104.90, 107.40, s931, '9.31'], [107.40, 110.60, s932, '9.32'], [110.60, 116.40, s933, '9.33'], [116.40, 122.30, s934, '9.34'], [122.30, 126.50, s935, '9.35'], [126.50, 131.044, s936, '9.36']];
export default K.film(SHOTS, 131.044, REEN);
