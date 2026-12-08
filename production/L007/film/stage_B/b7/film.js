// L007 группа B — бит 7 «взлёт и Грант · глава III. The Squeeze» (строки 92–106), 92.687 с = beat07.wav. Планы 7.01–7.25 по ../../storyboard.md.
// Рифма поз 7.11 ↔ 7.12: тот же view, та же высота стола, свет слева (лампа ↔ окно), правая рука там же (перо ↔ сигара); склейка встык.
import * as K from '../common.js';
import * as X from '../extra.js';
import { boutwell, corbin, SLEEVE, cameo, extra } from '../../chars_L7.js';
import { partnerCounter, coastMap, chalkIcon, chalkText, chapterTitle, attribution, docSheet, penAt, envelope, greenbacks, shipModel, topHatProp, calendarLeaf, BOARD_FONT } from '../../props_L7.js';
const { sm, lerpV, lerp, clamp, E, goldRoom, study, grantRoom, vignette, waveStd, shoutM, talk, view, toS, inW, person, gildedShade, fatArms, fatLegs, armShadow, stand, seated, deskBg, blurPlate, IM, assets, plate, Cf, FISK, money, sheaf, INK, PAL, W, H, TAU, Cgr, Cj, glowSpot, cigar } = K;
const { cornerClocks, routeOver, wallCalendar, erieRoom, corbinRoom, grantRear, armInsert } = X;
const Cbo = boutwell(), Cco = corbin(), Cclerk = extra('fiskClerk');
const COLD = '10,16,28';
// окна реплик (lines.json, бит 7): брокер 20.95–23.15, Гулд «Buy.» 23.65–24.40, Фиск 35.19–36.91 (атрибуция), Грант 46.12–48.38, Грант 67.77–70.06
const REEN = [[20.7, 24.65], [45.87, 48.63], [67.6, 70.3]];

// ---------- общие ----------
const STUDY_V = { cx: 900, cy: 600, k: 1.3 };
const gWrite = T => ({ write: true, eyes: 'lid', look: [.2, .75], L: { k: 1, to: [800, 830] }, R: { k: 1, to: [930 + Math.sin(T * 1.3) * 40 + Math.sin(T * 14) * 4, 812 - Math.abs(Math.sin(T * 9)) * 4] } });
const counterG = (ctx, st, value, shake = 0) => { ctx.save(); ctx.translate(shake, 0); partnerCounter(ctx, 170, 590, 330, 150, 'GOULD', { state: st, value }); ctx.restore(); };
const money7 = u => '$' + (Math.round(lerp(10, 18, u))).toString() + ',000,000';
function flash(ctx, t) { const a = clamp(1 - t / .1); if (a > 0) { ctx.fillStyle = `rgba(255,244,220,${a})`; ctx.fillRect(0, 0, W, H); } }
function fade(ctx, a, fn) { if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; fn(); ctx.restore(); }

// ---- 7.01 (0–5.10): кабинет, Гулд пишет; с настенного календаря слетают JUNE → JULY → AUGUST; впервые загорается MONTHS; титр III. THE SQUEEZE (нижняя треть)
function s701(ctx, t, T) {
  study(ctx, t, { v: STUDY_WIDE7, T, door: 0, br: null, g: gWrite(T), wall: c => wallCalendar(c, T, 1150, 500, .42, [{ top: 'JUNE', big: '1869' }, { top: 'JULY', big: '1869' }, { top: 'AUGUST', big: '1869' }], [2.4, 3.6]) });
  vignette(ctx); cornerClocks(ctx, T, T > 2.2 ? [0] : [], { a: sm(T, 1.6, 2.2) });
  fade(ctx, 1 - sm(T, 4.4, 5.0), () => chapterTitle(ctx, T, { num: 'III.', name: 'THE SQUEEZE', at: .15, H: 1580 })); flash(ctx, t); }
const STUDY_WIDE7 = { cx: 820, cy: 600, k: 1.2 };
// ---- 7.02 (5.10–10.20): доска-карта побережья; три булавки по словам: Corbin's mansion 5.23, Gould's car 6.87, Newport 8.91; у каждой камея Гранта, к ней придвигается чёрная точка-Гулд
const PINS = [[.3, .66, 5.3, "CORBIN'S"], [.55, .55, 6.95, 'ERIE CAR'], [.78, .3, 8.95, 'NEWPORT']];
function s702(ctx, t, T) { ctx.fillStyle = '#1a100a'; ctx.fillRect(0, 0, W, H);
  const bx = 200, by = 140, bw = 1520, bh = 800, kick = PINS.reduce((m, p) => m + Math.max(0, 1 - Math.abs(T - p[2]) / .25) * .012, 0);
  ctx.save(); const z = 1 + .04 * sm(t, 0, 5.1) + kick; ctx.translate(W / 2, H / 2); ctx.scale(z, z); ctx.translate(-W / 2, -H / 2);
  coastMap(ctx, bx, by, bw, bh, { pins: [] });
  for (const [fx, fy, at, lab] of PINS) { const u = E.outBack(clamp((T - at) / .3)); if (u <= 0) continue; const x = bx + bw * fx, y = by + bh * fy;
    ctx.save(); ctx.translate(x, y); ctx.scale(u, u); chalkIcon(ctx, 'pin', 0, 0, 1.1); ctx.restore();
    cameo(ctx, x + 10, y - 150, .45 * u, { who: 'grant' }); chalkText(ctx, lab, x, y + 70, 34, { u: clamp((T - at) / .4) });
    const d = sm(T, at + .3, at + 1.3); ctx.beginPath(); ctx.arc(lerp(x - 160, x - 52, d), lerp(y - 40, y - 150, d), 16, 0, TAU); ctx.fillStyle = '#0e0a08'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = '#f4e6c0'; ctx.stroke(); }
  ctx.restore(); vignette(ctx, .3); }
// ---- 7.03 (10.20–15.00): на столе счётчик GOULD (ввод): $10,000,000 → $18,000,000 на «eighteen» (13.42); брокер кладёт расписки, стопка растёт
function receipts(ctx, n) { for (let i = 0; i < n; i++) { ctx.save(); ctx.translate(1120 + (i % 2) * 6, 800 - i * 7); ctx.rotate((i % 3 - 1) * .05); ctx.fillStyle = i % 2 ? '#e6dabc' : '#f2e8cc'; ctx.fillRect(-60, -16, 120, 28); ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.strokeRect(-60, -16, 120, 28); ctx.restore(); } }
function s703(ctx, t, T) { const u = sm(T, 12.3, 13.6), drops = [10.9, 11.9, 12.9, 13.9], n = 2 + drops.filter(d => T > d).length;
  const ph = drops.reduce((m, d) => Math.max(m, Math.sin(Math.PI * clamp((T - d + .45) / .7))), 0);
  study(ctx, t, { v: STUDY_V, T, door: 0, br: { lean: -.3, look: [-.9, .45], L: { k: 1, to: [lerp(1200, 1130, ph), lerp(760, 780, ph)] }, R: { k: .5, to: [1270, 840] }, held: ph > .2 ? sheaf(2) : undefined },
    g: gWrite(T), desk: c => { receipts(c, n); counterG(c, 'grow', money7(u)); } });
  vignette(ctx); cornerClocks(ctx, T, [0]); }
// ---- 7.04 (15.00–16.30): счётчик крупно — рама краснеет, барабаны дёргаются назад
function s704(ctx, t, T) { const a = assets(); blurPlate(ctx, a.study, STUDY_V, 9); ctx.fillStyle = 'rgba(20,10,6,.35)'; ctx.fillRect(0, 0, W, H);
  const red = T > 15.15, sh = red ? Math.sin(T * 40) * 10 * clamp(1 - (T - 15.15) / .6) : 0, k = 1 + .03 * Math.max(0, 1 - Math.abs(T - 15.15) / .2);
  ctx.save(); ctx.translate(W / 2, H / 2); ctx.scale(k, k); ctx.translate(-W / 2, -H / 2);
  partnerCounter(ctx, 520 + sh, 300, 880, 420, 'GOULD', { state: red ? 'red' : 'grow', value: '$18,000,000' }   /* ревью: без выдуманных чисел — $18,000,000, затем «−$100,000» в 7.05 */); ctx.restore(); vignette(ctx); }
// ---- 7.05 (16.30–20.70): под дверью мечутся тени ног; брокер входит, кладёт сводку на стол; счётчик красным «−$100,000» (19.35); Гулд не отрывается от письма
function s705(ctx, t, T) { const w = sm(T, 16.4, 17.7), put = Math.sin(Math.PI * clamp((T - 17.9) / .9));
  study(ctx, t, { v: STUDY_WIDE7, T, door: 1, doorRun: true, br: { at: [lerp(1560, 1225, w), 940], lean: lerp(0, -.3, sm(T, 17.6, 18.0)), look: [-.9, .4], L: { k: 1, to: [lerp(1240, 1110, put), lerp(760, 790, put)] }, R: { k: .5, to: [1270, 840] }, held: T < 18.3 ? sheaf(1) : undefined },
    g: gWrite(T), note: T > 18.3 ? { x: 1090, y: 795, rot: .08 } : null, desk: c => { receipts(c, 6); counterG(c, T > 19.3 ? 'red' : 'grow', T > 19.3 ? '−$100,000' : '$18,000,000'); } });
  vignette(ctx); cornerClocks(ctx, T, [0]); }
// ---- 7.06 (20.70–24.65): двухплан плана 6 сцены 1: брокер наклонён, мнёт листок — «Sir, we're down a hundred thousand.»; Гулд, не поднимая глаз: «Buy.»; перо пишет, брокер выпрямляется
const V6 = { cx: 1000, cy: 560, k: 1.4 };
function s706(ctx, t, T) { const bTalk = inW(T, 20.95, 23.15), gBuy = inW(T, 23.68, 24.0), up = sm(T, 24.0, 24.5);
  study(ctx, t, { v: V6, T, door: 1, br: { lean: -.3 + .22 * up, look: [-.9, .4 - .3 * up], mouth: bTalk ? talk(T, 7) : 'flat', brows: bTalk ? [18, .3] : undefined, L: { k: 1, to: [1180 + Math.sin(T * 9) * 6, 760 + Math.sin(T * 7) * 5] }, R: { k: 1, to: [1205, 770] }, held: sheaf(1, .2 * Math.sin(T * 8)) },
    g: { ...gWrite(T), mouth: gBuy ? 'O' : 'flat', blinkOff: true } });
  vignette(ctx); }
// ---- 7.07 (24.65–26.55): Фиск входит в зал сквозь толпу, толпа расступается коридором; резкий наезд
function s707(ctx, t, T) { const v = lerpV({ cx: 1080, cy: 640, k: 1.15 }, { cx: 1200, cy: 690, k: 1.35 }, E.outCubic(clamp(t / .45)));
  const w = clamp((T - 24.65) / 1.9), at = [lerp(1560, 1360, w), lerp(1080, 1000, w)];
  goldRoom(ctx, t, v, { T, board: { v: 137 }, clock: 10 + 20 / 60, cr: { wave: (c, tt) => waveStd(c, tt) * .5, dx: (c, tt) => { const d = c.x - at[0]; return Math.abs(d) < 260 && c.plane > 0 ? Math.sign(d || 1) * (260 - Math.abs(d)) * .6 * sm(tt, 24.7, 25.4) : 0; } },
    extraFront: c => { stand(c, v, T, Cf, { at, fs: FISK.fs, view: 'threeQuarter', facing: -1, walk: (T * 1.6) % 1, shadow: true, mouth: 'open', look: [-.6, -.1], light: [-1, -.6] }, '#6a4a70'); } });
  vignette(ctx); }
// ---- 7.08 (26.55–31.60): Фиск у перил швыряет на конторку пачки гринбеков; рядом встаёт счётчик FISK и докручивается до $7,000,000 (29.3); «by one estimate»
const THROWS = [27.0, 27.8, 28.6, 29.4, 30.2];
function counterDesk(ctx, n) { ctx.save(); ctx.fillStyle = '#5a2a1a'; ctx.fillRect(1080, 820, 330, 180); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.strokeRect(1080, 820, 330, 180); ctx.fillStyle = '#8a4a2c'; ctx.fillRect(1066, 806, 358, 24); ctx.strokeRect(1066, 806, 358, 24);
  for (let i = 0; i < n; i++) greenbacks(ctx, 1170 + (i % 3) * 70, 800 - Math.floor(i / 3) * 26, .26, { n: 6, rot: (i % 2 ? .1 : -.08) }); ctx.restore(); }
function s708(ctx, t, T) { const v = { cx: 1230, cy: 700, k: 1.4 }, n = THROWS.filter(x => T > x + .25).length, arm = THROWS.reduce((m, x) => Math.max(m, Math.sin(Math.PI * clamp((T - x + .25) / .5))), 0);
  const u = sm(T, 28.6, 30.3);
  goldRoom(ctx, t, v, { T, board: { v: 137 }, clock: 10 + 25 / 60, cr: { wave: (c, tt) => waveStd(c, tt) * .7 },
    fiskF: { mouth: arm > .3 ? 'shoutB' : 'open', eyes: 'wide', brows: [20, 0], look: [-.4, -.3], L: { k: 1, to: [1210, lerp(820, 620, arm)] }, R: { k: 1, to: [lerp(1440, 1480, arm), lerp(640, 520, arm)] }, lean: -.04 - .04 * arm, held: money(.15 * arm) } });
  const a = E.outBack(clamp((T - 27.6) / .4)); if (a > 0) { ctx.save(); ctx.translate(1460, 300); ctx.scale(a, a); partnerCounter(ctx, -200, -100, 400, 200, 'FISK', { state: 'grow', value: u < .08 ? '$0' : '$' + Math.min(7, Math.ceil(lerp(0, 7, u))) + ',000,000' }); ctx.restore(); }
  vignette(ctx); attribution(ctx, T, 'by one estimate', { at: 26.95, corner: 'br' }); }
// ---------- P4: Фиск развалился в кресле за столом ----------
const FSEAT = [855, 770];
function fiskSeat(ctx, v, T, f) { return person(ctx, v, T, T, { C: Cf, at: FSEAT, fs: .52, pin: 'seat', view: 'threeQuarter', facing: 1, sp: '', shadow: false, seed: 4, shade: gildedShade([-1, -.5], { k: .12 }), keys: [[0, 'neutral']],
  mouth: f.mouth || 'flat', eyes: f.eyes, brows: f.brows, blinkOff: true, look: f.look || [.3, 0], L: f.L, R: f.R, lean: f.lean ?? -.12, tilt: f.tilt || 0, only: 'base' }); }
function boots(ctx) { for (const [x, r] of [[1010, -.1], [1080, .05]]) { ctx.save(); ctx.translate(x, 690); ctx.rotate(r); ctx.fillStyle = '#3a2a3e'; ctx.beginPath(); ctx.roundRect(-40, -30, 26, 34, 6); ctx.fill(); ctx.fillStyle = '#1a1012'; ctx.beginPath(); ctx.moveTo(-30, 4); ctx.lineTo(-30, -36); ctx.quadraticCurveTo(-12, -44, 0, -30); ctx.lineTo(20, 4); ctx.closePath(); ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke(); ctx.restore(); } }
// ---- 7.09 (31.60–34.90): P4, Фиск развалился в кресле, ноги на стол, вокруг клерки; листок SEPT 8 на стене; «as reported»
function s709(ctx, t, T) { const v = lerpV({ cx: 900, cy: 600, k: 1.12 }, { cx: 880, cy: 610, k: 1.3 }, sm(t, 0, 3.3));
  erieRoom(ctx, T, v, { wall: c => calendarLeaf(c, 1500, 420, .32, { top: 'SEPT', big: '8', bottom: '1869' }),
    back: c => { const r = fiskSeat(c, v, T, { mouth: T > 32.6 ? talk(T, 3) : 'open', eyes: 'rest', look: [.4, -.1], lean: -.2, L: { k: 1, to: [700, 640] }, R: { k: 1, to: [1000, 600 + 10 * Math.sin(T * 4)] } }); c._fr = r; },
    desk: c => { boots(c); shipModel(c, 600, 700, .2); },
    front: c => { const r = c._fr; armShadow(c, r.el, r.hl, .6, r.s, null); fatArms('#6a4a70', { w: 26, held: 1, heldDraw: cigar(1, T) })(c, r);
      for (const [x, f, ph] of [[360, 1, 0], [1420, -1, 1.3]]) stand(c, v, T, Cclerk, { at: [x, 1010], fs: .5, facing: f, shadow: true, mouth: Math.sin(T * 5 + ph) > .6 ? 'open' : 'flat', look: [f * .6, -.1], lean: .04 * Math.sin(T * 3 + ph), R: { k: 1, fig: [f * 140, Cclerk.spec.rig.sh[0][1] + 120] } }, SLEEVE.fiskClerk); } });
  vignette(ctx); attribution(ctx, T, 'as reported', { at: 32.9, corner: 'br' }); }
// ---- 7.10 (34.90–38.20): Фиск хохочет и бьёт ладонью по столу — кораблик подпрыгивает и ложится набок; подпись-атрибуция «reported, Sept. 8»
function s710(ctx, t, T) { const v = { cx: 880, cy: 600, k: 1.6 }, hits = [35.55, 36.35], hit = hits.reduce((m, h) => Math.max(m, Math.sin(Math.PI * clamp((T - h + .2) / .4))), 0), fall = sm(T, 35.6, 35.95);
  erieRoom(ctx, T, v, { back: c => { c._fr = fiskSeat(c, v, T, { mouth: inW(T, 35.19, 36.91) ? (Math.sin(T * 9) > 0 ? 'shoutB' : 'open') : 'open', eyes: inW(T, 35.19, 37.2) ? 'closed' : 'rest', brows: [16, 0], look: [.2, -.2], lean: -.05 + .1 * hit, tilt: .04 * Math.sin(T * 8),
      L: { k: 1, to: [720, 660] }, R: { k: 1, to: [lerp(1000, 980, hit), lerp(600, 700, hit)] } }); },
    desk: c => { c.save(); c.translate(1080, 700 - 30 * Math.max(0, 1 - Math.abs(T - 35.62) / .12)); c.rotate(lerp(0, 1.45, fall)); shipModel(c, 0, 0, .22); c.restore(); },
    front: c => { const r = c._fr; armShadow(c, r.el, r.hl, .6, r.s, null); fatArms('#6a4a70', { w: 26 })(c, r); } });
  vignette(ctx); attribution(ctx, T, 'reported, Sept. 8', { at: 35.0, corner: 'br' }); }
// ---- 7.11 (38.20–40.00): Гулд за столом в 3/4: лампа слева, правая рука с пером на листе, левая на краю стола
const RHYME = { cx: 900, cy: 600, k: 1.3 };
function s711(ctx, t, T) { study(ctx, t, { v: RHYME, T, door: 0, br: null, note: { x: 1010, y: 805, rot: -.02 }, g: { write: true, eyes: 'lid', look: [.25, .7], L: { k: 1, to: [760, 760] }, R: { k: 1, to: [1060 + Math.sin(T * 14) * 3, 806] } } });
  vignette(ctx); cornerClocks(ctx, T, [0]); }
// ---- 7.12 (40.00–42.45): рифма — Грант со спины за столом: окно на месте лампы, сигара на месте пера, левая рука на краю стола; загорается DAYS, листок SEPT 12
function s712(ctx, t, T) { grantRear(ctx, T, RHYME, { L: { k: 1, to: [760, 760] }, R: { k: 1, to: [1060, 790] } }); vignette(ctx, .34, COLD); cornerClocks(ctx, T, [1], { leaf: 'SEPT 12' }); }
// ---------- кабинет Гранта (отражённый) с Бутвеллом ----------
function folderG(open = 1) { return (ctx, P, s) => { ctx.save(); ctx.translate(P[0], P[1]); ctx.scale(s, s); ctx.rotate(-.15); ctx.lineJoin = 'round';
  ctx.translate(0, 120 * (1 - open)); ctx.beginPath(); ctx.roundRect(-20, -230, 220 * (.25 + .75 * open), 290, 8); ctx.fillStyle = '#4a3a2a'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke();
  if (open > .3) { ctx.font = BOARD_FONT(34); ctx.fillStyle = '#f0d488'; ctx.textAlign = 'center'; ctx.fillText('GOLD', 90 * (.25 + .75 * open) - 10 + 10, -120); ctx.fillText('SALES', 90 * (.25 + .75 * open), -80); } ctx.restore(); }; }
const BOUT = [520, 1010];
function bout(ctx, v, T, o) { return stand(ctx, v, T, Cbo, { at: BOUT, fs: .78, view: 'threeQuarter', facing: 1, shadow: true, shade: gildedShade([-1, -.5], { cold: true, k: .12 }), mouth: o.mouth || 'flat', eyes: o.eyes || 'rest', brows: o.brows, look: o.look || [.7, 0], tilt: o.tilt || 0, lean: o.lean || 0,
  L: o.L || { k: 1, fig: [110, Cbo.spec.rig.sh[0][1] + 190] }, R: o.R || { k: .4, fig: [140, Cbo.spec.rig.sh[0][1] + 300] }, held: 0, heldDraw: o.folder, legs: '#2a2624', armW: 34 }, SLEEVE.boutwell); }
const GR13 = { cx: 960, cy: 600, k: 1.12 };
// ---- 7.13 (42.45–45.85): Бутвелл стоит слева у стола с папкой GOLD SALES; Грант, не оборачиваясь, поднимает ладонь — стоп (44.3 «don't sell»)
function s713(ctx, t, T) { const palm = sm(T, 44.2, 44.55);
  grantRear(ctx, T, GR13, { at: [1060, 900], L: { k: 1, to: [lerp(880, 760, palm), lerp(780, 560, palm)] }, R: { k: 1, to: [1250, 790] } });
  bout(ctx, GR13, T, { folder: folderG(1), look: [.8, -.05] });
  vignette(ctx, .34, COLD); cornerClocks(ctx, T, [1], { leaf: 'SEPT 12' }); }
// ---- 7.14 (45.85–48.70): через плечо Гранта: Бутвелл закрывает папку, кивает и прижимает её к груди; реплика Гранта «Hold the gold. For now.» (плашка)
const GR14 = { cx: 760, cy: 560, k: 1.45 };
function s714(ctx, t, T) { const close = sm(T, 46.4, 46.9), nod = Math.sin(Math.PI * clamp((T - 47.2) / .5)) + Math.sin(Math.PI * clamp((T - 47.8) / .5)) * .6;
  grantRear(ctx, T, GR14, { at: [1060, 900], tilt: inW(T, 46.12, 48.38) ? .03 * Math.sin(T * 5) : 0, L: { k: 1, to: [880, 780] }, R: { k: 1, to: [1250, 760 - 40 * sm(T, 46.2, 46.6)] } });
  bout(ctx, GR14, T, { folder: folderG(1 - close), look: [.8, -.05 + .2 * nod], tilt: .05 * nod, L: { k: 1, fig: [lerp(150, 50, close), Cbo.spec.rig.sh[0][1] + lerp(140, 250, close)] }, R: { k: 1, fig: [lerp(140, 60, close), Cbo.spec.rig.sh[0][1] + lerp(300, 330, close)] } });
  vignette(ctx, .34, COLD); }
// ---- 7.15 (48.70–52.60): полиэкран — слева Гулд (тёплый), справа Грант со спины (холодный); оба тянутся правой рукой (49.0) и оба поворачивают голову к разделителю (50.7)
function s715(ctx, t, T) { const reach = sm(T, 48.95, 49.5), turn = sm(T, 50.6, 51.1);
  ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W / 2, H); ctx.clip(); ctx.translate(-W / 4 + 60, 0);
  study(ctx, t, { v: { cx: 920, cy: 600, k: 1.3 }, T, door: 0, br: null, g: { quillDown: reach < .5, write: false, eyes: 'lid', look: [lerp(.25, .95, turn), lerp(.7, .1, turn)], turn: .3 * turn, L: { k: 1, to: [760, 760] }, R: { k: 1, to: [lerp(1000, 1160, reach), lerp(812, 790, reach)] }, heldR: reach > .5 ? K.quill(1) : undefined } });
  ctx.restore();
  ctx.save(); ctx.beginPath(); ctx.rect(W / 2, 0, W / 2, H); ctx.clip(); ctx.translate(W / 4 - 60, 0);
  grantRear(ctx, T, { cx: 900, cy: 600, k: 1.3 }, { turn: -.35 * turn, tilt: -.04 * turn, L: { k: 1, to: [760, 760] }, R: { k: 1, to: [lerp(1060, 1180, reach), lerp(790, 700, reach)] } });
  ctx.restore(); vignette(ctx);
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, PAL.brassHi); g.addColorStop(.5, PAL.brass); g.addColorStop(1, '#7a5a26');
  ctx.fillStyle = INK; ctx.fillRect(W / 2 - 9, 0, 18, H); ctx.fillStyle = g; ctx.fillRect(W / 2 - 5, 0, 10, H); cornerClocks(ctx, T, [0, 1]); }
// ---------- P6: Корбин за бюро ----------
function writingDesk(c, v) { c.save(); view(c, v); c.lineJoin = 'round';
  const g = c.createLinearGradient(0, 800, 0, 1080); g.addColorStop(0, '#6a3420'); g.addColorStop(1, '#2a120a'); c.fillStyle = g; c.fillRect(360, 806, 520, 300); c.lineWidth = 5; c.strokeStyle = INK; c.strokeRect(360, 806, 520, 300);
  for (const x of [400, 640]) { c.strokeStyle = 'rgba(255,214,150,.25)'; c.lineWidth = 3; c.strokeRect(x, 840, 200, 120); }
  c.fillStyle = '#5a2a18'; c.fillRect(340, 784, 560, 24); c.strokeStyle = INK; c.lineWidth = 5; c.strokeRect(340, 784, 560, 24); c.fillStyle = '#2e4a2c'; c.fillRect(380, 780, 480, 8);
  c.save(); c.translate(610, 784); c.rotate(-.05); c.fillStyle = '#f2e8cc'; c.fillRect(-70, -8, 140, 10); c.restore(); c.restore(); }
const CO_SEAT = [700, 905];
function bureauScene(ctx, t, T, v, pen) {
  corbinRoom(ctx, T, v, { figs: c => {
    const r = person(c, v, T, T, { C: Cco, at: CO_SEAT, fs: .62, pin: 'seat', view: 'threeQuarter', facing: -1, sp: '', shadow: false, seed: 7, shade: gildedShade([-1, -.5], { k: .12 }), keys: [[0, 'neutral']], blinkOff: true,
      mouth: 'flat', eyes: 'lid', look: [-.7, .5], lean: .22, brows: [8, .2], L: { k: 1, to: [560, 800] }, R: { k: 1, to: pen }, pose: { legs: [] }, only: 'base' });
    writingDesk(c, v);   // ревью: Корбин пишет за столом (столешница под пером), ноги закрыты передней стенкой
    c.save(); view(c, v); c.lineWidth = 5; c.strokeStyle = INK; c.beginPath(); c.ellipse(500, 790, 30, 14, 0, 0, TAU); c.fillStyle = '#1a1a22'; c.fill(); c.stroke(); c.beginPath(); c.ellipse(500, 786, 14, 6, 0, 0, TAU); c.fillStyle = '#05050a'; c.fill(); c.restore();   // чернильница
    armShadow(c, r.el, r.hl, .6, r.s, null); armShadow(c, r.er, r.hr, .6, r.s, null);
    fatArms(SLEEVE.corbin, { w: 26, held: 1, heldDraw: K.quill(1) })(c, r); } }); }
// ---- 7.16 (52.60–54.40): Корбин за бюро макает перо — промахивается мимо чернильницы; неподвижна
function s716(ctx, t, T) { const v = { cx: 640, cy: 560, k: 1.6 }, dip = Math.sin(Math.PI * clamp((T - 53.0) / .7)), miss = T < 53.7 ? 1 : 0;
  bureauScene(ctx, t, T, v, [lerp(600, 500 + 46 * miss, dip), lerp(760, 790, dip)]); vignette(ctx); cornerClocks(ctx, T, [0]); }
// ---------- письма крупно ----------
const sheet = (ctx, o) => { ctx.save(); ctx.translate(900, 600); ctx.rotate(o.rot || -.03); docSheet(ctx, 0, 0, 1.0, o.doc); ctx.restore(); };
function letterDesk(ctx, T, cold, o) { deskBg(ctx, 230, cold); glowSpot(ctx, 700, 500, 700, cold ? '200,220,240' : PAL.gasRGB, .2); sheet(ctx, o); }
// ---- 7.17 (54.40–59.50): перо Корбина: «Dear General,», дальше серые строки; слово GOLD подчёркнуто дважды (58.1); наезд на GOLD
function s717(ctx, t, T) { const z = lerp(1, 1.25, sm(T, 57.4, 59.4)); ctx.save(); ctx.translate(W / 2, H / 2); ctx.scale(z, z); ctx.translate(-W / 2 - lerp(0, 90, sm(T, 57.4, 59.4)), -H / 2 - lerp(0, 40, sm(T, 57.4, 59.4)));
  const u = clamp((T - 54.6) / 3.5), top = 240 + u * 420; letterDesk(ctx, T, false, { rot: -.02, doc: { lines: 0, sig: false } });   // чистый лист
  ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, top); ctx.clip(); sheet(ctx, { rot: -.02, doc: { hand: 'Dear General,', under: 'GOLD', lines: 4, sig: false } }); ctx.restore();   // написанное — до строки пера
  const P = [lerp(700, 1120, (u * 5) % 1), top - 10];
  X.armFree(ctx, SLEEVE.corbin, [1840, 1010], [P[0] + 26, P[1] + 34], { L: 610, bend: -1, s: 1.5, held: () => penAt(ctx, P, .55, T) });   // правка: рука от правого нижнего угла, кисть у строки, перо в кисти (раньше рука-вставка не дотягивалась, перо висело)
  ctx.restore(); vignette(ctx); }
// ---- 7.18 (59.50–63.50): то же письмо в холодном свете; палец Гранта (синий рукав) стучит по дважды подчёркнутому GOLD (три удара)
function s718(ctx, t, T) { const z = lerp(1.05, 1.22, sm(t, 0, 4)); ctx.save(); ctx.translate(W / 2, H / 2); ctx.scale(z, z); ctx.translate(-W / 2 - 60, -H / 2 - 30);
  letterDesk(ctx, T, true, { rot: -.02, doc: { hand: 'Dear General,', under: 'GOLD', lines: 4, sig: true } });
  const tap = [60.2, 60.8, 61.4].reduce((m, x) => Math.max(m, Math.sin(Math.PI * clamp((T - x) / .3))), 0);
  armInsert(ctx, T, Cgr, '#2c3a58', [1700, 1640], 1.25, [720, 512 - 30 * tap], { cold: true });
  ctx.restore(); vignette(ctx, .34, COLD); }
// ---- 7.19 (63.50–65.75): Грант со спины давит сигару в пепельнице и поворачивает голову к столу Джулии
function s719(ctx, t, T) { const v = { cx: 1150, cy: 580, k: 1.25 }, down = sm(T, 63.7, 64.2) * (1 - sm(T, 64.8, 65.2)), turn = sm(T, 64.9, 65.4);
  grantRoom(ctx, t, T, v, { wall: c => ashtray7(c), julia: { look: [.3, .8], L: { k: 1, to: [520, 712] }, R: { k: 1, to: [600, 706] }, held: K.quill(1) }, grant: { noCigar: T > 64.5, R: { k: 1, to: [lerp(1440, 1430, down), lerp(620, 660, down)] }, turn: -.45 * turn, look: [-.8 * turn, 0] } });
  if (T <= 64.5) { /* сигара в руке рисуется grantRoom */ }
  vignette(ctx, .34, COLD); cornerClocks(ctx, T, [1], { leaf: 'SEPT 12' }); }
function ashtray7(c) { c.save(); c.translate(1430, 668); c.fillStyle = 'rgba(20,20,30,.4)'; c.beginPath(); c.ellipse(4, 6, 46, 12, 0, 0, TAU); c.fill(); const g = c.createLinearGradient(0, -12, 0, 12); g.addColorStop(0, '#f0d488'); g.addColorStop(1, '#7a5a26');
  c.beginPath(); c.ellipse(0, 0, 44, 13, 0, 0, TAU); c.fillStyle = g; c.fill(); c.lineWidth = 4; c.strokeStyle = INK; c.stroke(); c.beginPath(); c.ellipse(0, -2, 30, 7, 0, 0, TAU); c.fillStyle = '#4a3a2a'; c.fill(); c.restore(); }
// ---- 7.20 (65.75–70.30): общий: Грант со спины у окна; Джулия за своим столом берёт перо и чистый лист; «Julia. Write to my sister.» (плашка)
const GR20 = { cx: 900, cy: 560, k: 1.08 };
function julDesk(T, sheet = 1, write = 0) { return c => { c.save(); K.view(c, GR20_cur); if (sheet > 0) { c.save(); c.translate(560, 700); c.rotate(-.18); c.globalAlpha = sheet; c.fillStyle = '#f2e8cc'; c.fillRect(-60, -24, 120, 50); c.lineWidth = 3; c.strokeStyle = INK; c.strokeRect(-60, -24, 120, 50);
  if (write > 0) { c.strokeStyle = 'rgba(60,40,20,.5)'; c.lineWidth = 2; for (let i = 0; i < Math.floor(write * 4); i++) { c.beginPath(); c.moveTo(-50, -14 + i * 10); c.lineTo(40 - (i % 2) * 20, -14 + i * 10); c.stroke(); } } c.restore(); } c.restore(); }; }
let GR20_cur = GR20;
function s720(ctx, t, T) { GR20_cur = GR20; const take = sm(T, 68.3, 68.8), talkG = inW(T, 67.77, 70.06);
  grantRoom(ctx, t, T, GR20, { julia: { eyes: T > 67.9 ? 'rest' : 'lid', look: T > 67.9 ? [.7, -.1] : [.3, .8], L: { k: 1, to: [520, 712] }, R: { k: 1, to: [lerp(640, 600, take), lerp(690, 705, take)] }, held: take > .5 ? K.quill(1) : undefined, desk: julDesk(T, sm(T, 68.6, 69.0)) },
    grant: { tilt: talkG ? .04 * Math.sin(T * 4) : 0, puff: 0 } });
  vignette(ctx, .34, COLD); cornerClocks(ctx, T, [1], { leaf: 'SEPT 12' }); }
// ---- 7.21 (70.30–76.95): Джулия пишет, лист под углом — текста не видно; Грант ходит за её спиной и диктует жестом ладони
const GR21 = { cx: 820, cy: 580, k: 1.2 };
function s721(ctx, t, T) { GR20_cur = GR21; const ph = (T - 70.3) / 6.65, x = 1000 + 180 * Math.sin(ph * Math.PI * 1.6), walking = Math.abs(Math.cos(ph * Math.PI * 1.6)) > .25;
  const dir = Math.cos(ph * Math.PI * 1.6) >= 0 ? 1 : -1, gest = Math.sin(T * 2.2);
  grantRoom(ctx, t, T, GR21, { julia: { eyes: 'lid', look: [.3, .85], L: { k: 1, to: [520, 712] }, R: { k: 1, to: [560 + 30 * Math.sin(T * 1.7) + Math.sin(T * 14) * 3, 706 - Math.abs(Math.sin(T * 9)) * 3] }, held: K.quill(1), desk: julDesk(T, 1, clamp((T - 70.3) / 6)) },
    grant: { at: [x, 870], walk: walking ? (T * 1.1) % 1 : undefined, facing: dir, noCigar: true, ...(walking ? {} : { R: { k: 1, to: [x + 140, 640 + 40 * gest] }, L: { k: .3, to: [x - 80, 720] } }) } });
  vignette(ctx, .34, COLD); cornerClocks(ctx, T, [1], { leaf: 'SEPT 12' }); }
// ---- 7.22 (76.95–82.50): лист крупно: строки намеренно смазаны, перо Джулии движется; на «rebuke» (81.2) — резкая точка и подчёркивание последней строки; медленный наезд
function s722(ctx, t, T) { const z = lerp(1, 1.15, sm(t, 0, 5.5)); ctx.save(); ctx.translate(W / 2, H / 2); ctx.scale(z, z); ctx.translate(-W / 2, -H / 2);
  letterDesk(ctx, T, true, { rot: -.06, doc: { hand: ' ', lines: 9, smear: true, sig: false } });
  const u = clamp((T - 77.0) / 4.2), row = Math.min(8, Math.floor(u * 9)), P = T < 81.2 ? [lerp(660, 1090, (u * 9) % 1), 330 + row * 48] : [1110, 330 + 8 * 48 + 6];
  if (T > 81.2) { ctx.save(); ctx.translate(900, 600); ctx.rotate(-.06); ctx.fillStyle = '#1a1010'; ctx.beginPath(); ctx.arc(205, -270 + 8 * 48 + 6 + 74, 7, 0, TAU); ctx.fill();
    ctx.lineWidth = 5; ctx.strokeStyle = '#1a1010'; ctx.beginPath(); ctx.moveTo(-250, -270 + 8 * 48 + 90); ctx.lineTo(lerp(-250, 200, sm(T, 81.25, 81.6)), -270 + 8 * 48 + 92); ctx.stroke(); ctx.restore(); }
  armInsert(ctx, T, Cj, '#2c4a3e', [1720, 1640], 1.25, P, { cold: true, held: () => penAt(ctx, P, .55, T) });
  ctx.restore(); vignette(ctx, .34, COLD); }
// ---- 7.23a (82.50–84.62): кадр 12d сцены 1 — печатка опускается на каплю сургуча, оттиск (83.75)
const sealStamp = (ctx, P, s) => { ctx.save(); ctx.translate(P[0], P[1]); ctx.scale(s, s); ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.roundRect(-11, -70, 22, 60, 8); ctx.fillStyle = '#3a1c10'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke();
  ctx.beginPath(); ctx.ellipse(0, -76, 16, 12, 0, 0, TAU); ctx.fillStyle = '#5a2c18'; ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.roundRect(-18, -10, 36, 24, 4); ctx.fillStyle = '#c8a050'; ctx.fill(); ctx.stroke(); ctx.restore(); };
function s723a(ctx, t, T) { const v = { cx: 610, cy: 640, k: 1.6 }; GR20_cur = v;
  const down = sm(T, 83.4, 83.75) * (1 - sm(T, 84.05, 84.25)), ENV = [610, 708], seal = T < 83.75 ? .5 : 1;
  grantRoom(ctx, t, T, v, { julia: { look: [.4, .85], L: { k: 1, to: [470, 712] }, R: { k: 1, to: [lerp(690, ENV[0] + 4, down), lerp(640, ENV[1] - 26, down)] }, held: sealStamp,
    desk: c => { c.save(); view(c, v); envelope(c, ENV[0], ENV[1], .16, { seal, flap: 1, rot: -.03 }); c.restore(); } } });
  vignette(ctx, .34, COLD); }
// ---- 7.23b (84.62–86.25): конверт крупно — «Mrs. Corbin · New York», оттиск сургуча
function s723b(ctx, t, T) { deskBg(ctx, 200, true); glowSpot(ctx, 900, 500, 700, '200,220,240', .2); const z = lerp(1, 1.06, sm(t, 0, 1.6));
  ctx.save(); ctx.translate(W / 2, H / 2); ctx.scale(z, z); ctx.translate(-W / 2, -H / 2); envelope(ctx, 960, 560, 1.25, { seal: 1, flap: 1, rot: -.03 });
  ctx.save(); ctx.translate(960, 560); ctx.rotate(-.03); ctx.font = '58px "Segoe Script", italic Georgia'; ctx.fillStyle = '#2a1a10'; ctx.textAlign = 'center'; ctx.fillText('Mrs. Corbin · New York', 0, 150); ctx.restore(); ctx.restore(); vignette(ctx, .34, COLD); }
// ---- 7.24 (86.25–88.20): Гулд у лампы спокойно пишет; в углу горят сразу MONTHS и DAYS
function s724(ctx, t, T) { study(ctx, t, { v: { cx: 880, cy: 560, k: 1.6 }, T, door: 0, br: null, g: { ...gWrite(T), L: { k: 1, to: [800, 830] } } }); vignette(ctx); cornerClocks(ctx, T, [0, 1]); }
// ---- 7.25 (88.20–92.687): зал ликует, Фиск машет шляпой; на «beautiful» (91.45) рама табло вспыхивает и табличка начинает перекидываться; по нижнему краю маршрут конверта, значок выезжает из WASHINGTON
const hatHeld = (ctx, P, s) => topHatProp(ctx, P[0], P[1] - 40 * s, s * .32, { rot: -.3 + .3 * Math.sin(ctx._T * 8) });
function s725(ctx, t, T) { const v = lerpV({ cx: 1050, cy: 600, k: 1.15 }, { cx: 963, cy: 470, k: 1.42 }, sm(T, 90.6, 92.6)); ctx._T = T;
  const flip = false;   // ревью: табло не пустеет — 137 по дате
  goldRoom(ctx, t, v, { T, board: { v: 137, glow: Math.max(0, 1 - Math.abs(T - 91.5) / .5), blur: flip }, clock: 14 + 50 / 60, cr: { wave: (c, tt) => clamp(waveStd(c, tt * 1.4) * 1.3) },
    fiskF: { mouth: 'shoutB', eyes: 'closed', brows: [20, 0], look: [-.6, -.3], L: { k: .6, to: [1250, 860] }, R: { k: 1, to: [1440 + 40 * Math.sin(T * 8), 560 + 20 * Math.sin(T * 8)] }, lean: -.05, held: hatHeld } });
  if (flip) { ctx.save(); view(ctx, v); const u = (T - 91.5) * 5 % 1; ctx.save(); ctx.beginPath(); ctx.rect(K.BOARD.x, K.BOARD.y + K.BOARD.h * .33, K.BOARD.w, K.BOARD.h * .53); ctx.clip();
    ctx.translate(K.BOARD.x + K.BOARD.w / 2, K.BOARD.y + K.BOARD.h * .6); ctx.scale(1, Math.abs(Math.cos(u * Math.PI))); ctx.fillStyle = '#2c3c34'; ctx.fillRect(-160, -50, 320, 100); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.strokeRect(-160, -50, 320, 100); ctx.restore(); ctx.restore(); }
  vignette(ctx); routeOver(ctx, .08 * sm(T, 90.0, 92.6), sm(T, 89.2, 89.8)); }

const SHOTS = [[0, 5.10, s701, '7.01'], [5.10, 10.20, s702, '7.02'], [10.20, 15.00, s703, '7.03'], [15.00, 16.30, s704, '7.04'], [16.30, 20.70, s705, '7.05'], [20.70, 24.65, s706, '7.06'],
  [24.65, 26.55, s707, '7.07'], [26.55, 31.60, s708, '7.08'], [31.60, 34.90, s709, '7.09'], [34.90, 38.20, s710, '7.10'], [38.20, 40.00, s711, '7.11'], [40.00, 42.45, s712, '7.12'],
  [42.45, 45.85, s713, '7.13'], [45.85, 48.70, s714, '7.14'], [48.70, 52.60, s715, '7.15'], [52.60, 54.40, s716, '7.16'], [54.40, 59.50, s717, '7.17'], [59.50, 63.50, s718, '7.18'],
  [63.50, 65.75, s719, '7.19'], [65.75, 70.30, s720, '7.20'], [70.30, 76.95, s721, '7.21'], [76.95, 82.50, s722, '7.22'], [82.50, 84.62, s723a, '7.23a'], [84.62, 86.25, s723b, '7.23b'],
  [86.25, 88.20, s724, '7.24'], [88.20, 92.687, s725, '7.25']];
export default K.film(SHOTS, 92.687, REEN);
