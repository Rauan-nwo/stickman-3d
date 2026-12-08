// L007 scene1/film/film.js — постановка сцены 1 (биты 0–1, строки 1–15) строго по ../storyboard.md. 1920x1080, 30 fps, без звука, 76.6 с.
// Облик, герои и плейты — как в пробе ../../style-test/film.js (Gold Room, кабинет, гравюра, кабинет Гранта) + ассеты ../assets (дверь в стене зала,
// низ двери кабинета, ферма, опера; брокер, мальчик, громилы, взрослые на ферме; реквизит props_L7.js). Руки — только fatArms по суставам рига.
// Планы режутся по словам ../voice/words.json (таймкоды — в SHOTS и STAGE.md). Окна реплик героев — ../voice/lines.json (gap_after_5, gap_after_10),
// реплики — ../dialogue.md; на время реплик героев (и криков в планах 2–3) в левом нижнем углу плашка «reenactment» в стиле подписи гравюры.
// Ритм: Фиск — быстрые склейки и наезды; Гулд — камера неподвижна. Сидящие: корпус → маска стола → предметы → тень → руки.
// Параметры (--set): vig=0 — без виньетки.
import { E, clamp, lerp, talkMouth } from 'engine';
import { priceBoard, wallClock, engraving } from 'engine/templates/gilded.js';
import { W, H, toS, plate, img, ok, polyMask, masked, glowSpot, armShadow } from '../staging/common.js';
import { person } from '../chars_L2.js';
import { gould, fisk, grant, julia, gildedShade, crowdFig, cigar, quill, fatArms, fatLegs, INK,
  broker, BROKER_SLEEVE, boyGould, BOY_SLEEVE, pail, thugC, thug, farmer, farmWife, FARMER_SLEEVE, FARMWIFE_SLEEVE, farmSkirt, CHILD_DY, clerk, CLERK_SLEEVE, clerkGarter, telegrapher, TELEG_SLEEVE } from '../chars_L7.js';
import { ledger, penAt, telegraphKey, tape, envelope, greenbacks, pointCounter, dateTitle, chapterTitle } from '../props_L7.js';
import goldSrc from '../../style-test/plates/bg_goldroom.png';
import studySrc from '../../style-test/plates/bg_study.png';
import salonSrc from '../../style-test/plates/bg_salon.png';
import grantSrc from '../../style-test/plates/bg_grant.png';
import doorSrc from '../../scene1/assets/plates/bg_golddoor.png';
import sdoorSrc from '../../scene1/assets/plates/bg_studydoor.png';
import farmSrc from '../../scene1/assets/plates/bg_farm.png';
import operaSrc from '../../scene1/assets/plates/bg_opera.png';

const PAL = { gasRGB: '255,200,120', coldRGB: '200,220,240', brass: '#c8a050', brassHi: '#f0d488', oxblood: '#7a2a24', paper: '#efe2c2', sepia: '#3a2614' };
const TAU = Math.PI * 2;
const sm = (t, a, b) => E.inOutSine(clamp((t - a) / (b - a)));
const lerpV = (a, b, u) => ({ cx: lerp(a.cx, b.cx, u), cy: lerp(a.cy, b.cy, u), k: Math.exp(lerp(Math.log(a.k), Math.log(b.k), u)) });
const view = (ctx, v) => { ctx.translate(W / 2 - v.cx * v.k, H / 2 - v.cy * v.k); ctx.scale(v.k, v.k); };
const TALK = ['open', 'O', 'open', 'flat', 'open', 'O'];
const talk = (t, seed = 0) => talkMouth(t, TALK, seed).mouth.replace(/^teeth.*/, 'open').replace(/^smile.*/, 'open');
const inW = (T, a, b) => T >= a && T <= b;
function vignette(ctx, k = .34, rgb = '30,14,6') { const g = ctx.createRadialGradient(W / 2, H / 2, H * .42, W / 2, H / 2, H * 1.05); g.addColorStop(0, `rgba(${rgb},0)`); g.addColorStop(1, `rgba(${rgb},${k})`); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }

// ---------- окна реплик героев (lines.json + dialogue.md) ----------
// точные окна реплик — ../sound/cues.json → chars (строки рассказчика 11–15 в сведении сдвинуты на +0.93 с: SH)
const SH = .93;
const LINES = {
  crowd1: [5.651, 7.858], crowd2: [7.055, 9.49], fiskBuy: [9.022, 11.812],
  gouldSell: [24.328, 24.949], brokerAsk: [25.303, 26.099], gouldQuiet: [26.456, 27.206],
  fiskBet: [56.108, 59.187], fiskAny: [59.187, 59.879],
};
// плашка «reenactment» — когда звучат голоса героев (крики зала в планах 2–3 и реплики в окнах)
const REEN = [[5.55, 13.08], [24.2, 27.3], [56.0, 60.0]];
function reenactment(ctx, T) { let a = 0; for (const [s, e] of REEN) a = Math.max(a, clamp((T - s) / .3) * clamp((e - T) / .25)); if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = a; ctx.font = 'italic bold 30px Georgia, serif'; const cap = 'reenactment', tw = ctx.measureText(cap).width;
  const bx = 104, by = H - 64 - 52; ctx.fillStyle = 'rgba(239,226,194,.94)'; ctx.fillRect(bx, by, tw + 44, 52); ctx.lineWidth = 3; ctx.strokeStyle = PAL.sepia; ctx.strokeRect(bx, by, tw + 44, 52);
  ctx.lineWidth = 1.5; ctx.strokeRect(bx + 5, by + 5, tw + 34, 42); ctx.fillStyle = PAL.sepia; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'; ctx.fillText(cap, bx + 22, by + 36); ctx.restore(); }

// ---------- плейты и маски ----------
const IM = { gold: img(goldSrc), study: img(studySrc), salon: img(salonSrc), grant: img(grantSrc), door: img(doorSrc), sdoor: img(sdoorSrc), farm: img(farmSrc), opera: img(operaSrc) };
const STUDY_DESK = [[150, 752], [1912, 752], [1920, 760], [1920, 1080], [140, 1080], [140, 790]];
const SALON_TABLE = [[0, 794], [1920, 794], [1920, 1080], [0, 1080]];
const GRANT_DESK = [[60, 672], [890, 672], [890, 1040], [60, 1040]];
let A = null;
function assets() { if (A) return A; if (!Object.values(IM).every(ok)) return null;
  return (A = { ...IM, studyDesk: masked(IM.study, polyMask([STUDY_DESK])), salonTable: masked(IM.salon, polyMask([SALON_TABLE])), grantDesk: masked(IM.grant, polyMask([GRANT_DESK])) }); }
const blurPlate = (ctx, im, v, px) => { ctx.save(); ctx.filter = `blur(${px}px)`; plate(ctx, im, v); ctx.restore(); };

// ===================== Gold Room =====================
const BOARD = { x: 684, y: 312, w: 558, h: 228 }, CLOCK = { x: 1426, y: 410, r: 62 };
const DUST = Array.from({ length: 70 }, (_, i) => { const r = n => ((Math.sin(i * 12.9898 + n * 78.233) * 43758.5453) % 1 + 1) % 1; return { x: 220 + r(1) * 560, y: 300 + r(2) * 520, ph: r(3) * TAU, sp: .3 + r(4) * .5, s: 1.5 + r(5) * 2.5 }; });
function dust(ctx, t) { ctx.save(); ctx.globalCompositeOperation = 'screen';
  for (const d of DUST) { const x = d.x + Math.sin(t * .25 * d.sp + d.ph) * 22 + t * 6 * d.sp, y = d.y + Math.cos(t * .2 * d.sp + d.ph) * 14 - t * 3 * d.sp;
    const inBeam = clamp(1 - Math.abs((x - 240) - (y - 300) * .62 - 220) / 260); if (inBeam <= 0) continue;
    ctx.fillStyle = `rgba(255,236,190,${.55 * inBeam})`; ctx.beginPath(); ctx.arc(x, y, d.s, 0, TAU); ctx.fill(); }
  ctx.restore(); }
const rnd = (i, n) => ((Math.sin(i * 91.7 + n * 47.3) * 43758.5453) % 1 + 1) % 1;
const HATS3 = ['top', 'bowler', 'top', 'none', 'bowler', 'top'];
const inRail = (x, y) => ((x - 960) / 280) ** 2 + ((y - 800) / 120) ** 2 < 1;
const CROWD = [];
[[24, 780, 830, .6, 120, 1820], [14, 880, 960, .3, 100, 1840], [5, 1250, 1290, 0, 40, 1900]].forEach(([n, y0, y1, haze, x0, x1], plane) => {
  for (let k = 0; k < n; k++) { const i = plane * 40 + k, x = lerp(x0, x1, (k + .5 + (rnd(i, 1) - .5) * .7) / n), y = lerp(y0, y1, rnd(i, 2));
    if (inRail(x, y)) continue;
    if (plane === 1 && x > 1180 && x < 1480) continue;
    if (plane === 0 && x > 1080 && x < 1420) continue;
    if (plane === 2 && x > 720 && x < 1560) continue;
    const pr = rnd(i, 5), s = (y - 560) / 540 * .95 * (.94 + rnd(i, 3) * .12);
    CROWD.push({ i, plane, x, y, s, haze: haze + (rnd(i, 9) - .5) * .1, hat: HATS3[Math.floor(rnd(i, 4) * 6)], prof: plane === 0 ? 0 : pr < .2 ? 1 : pr < .4 ? -1 : pr < .6 ? 2 : 0,
      side: x < 960 ? 1 : -1, hk: .9 + rnd(i, 6) * .2, wk: .85 + rnd(i, 7) * .45, beard: rnd(i, 8) > .5, armSide: rnd(i, 10) > .5 ? 1 : -1, open: rnd(i, 14) > .5,
      lazy: rnd(i, 12) < .3, rank: rnd(i, 15), turnAt: rnd(i, 16) }); } });
CROWD.sort((a, b) => a.y - b.y);
// двое крикунов в профиль (план 2): ближний ряд слева, развёрнуты друг к другу и к табло
const SHOUT = CROWD.filter(c => c.plane === 1 && c.x > 300 && c.x < 1000).slice(0, 2);
SHOUT.forEach((c, j) => { c.prof = j ? -1 : 1; c.shouter = j + 1; c.hat = j ? 'bowler' : 'top'; });
const Cf = fisk(), FISK = { at: [1350, 1000], fs: .46 };
// cr = { wave(c,t) -> 0..1 рука, keep(c) -> виден ли (толпа редеет), back(c) -> 0..1 отвернулся, shout(c,t) }
function crowdLayer(ctx, v, t, cr, pred) { ctx.save(); view(ctx, v);
  for (const c of CROWD) if (pred(c) && (!cr.keep || cr.keep(c))) {
    const arm = cr.wave ? cr.wave(c, t) : 0, sway = Math.sin(t * (1.1 + rnd(c.i, 13) * .6) + c.i) * .025, back = cr.back ? cr.back(c, t) : 0;
    crowdFig(ctx, c.x + Math.sin(t * .8 + c.i * 2) * 5, c.y, c.s, { ...c, prof: back > .5 ? 0 : c.prof, arm: arm * (1 - back), lean: sway, rim: 'rgba(255,214,150,.5)', shout: cr.shout ? cr.shout(c, t) : 0 }); }
  ctx.restore(); }
const waveStd = (c, t) => { const ph = t * (c.lazy ? 1.4 : 2.4) + c.i * 1.7; return clamp(Math.sin(ph) * .9 + .2) * (c.lazy ? .7 : 1); };
// стопка листков в кисти (заявки на покупку)
const sheaf = (n = 4, shake = 0) => (ctx, P, s) => { ctx.save(); ctx.translate(P[0], P[1] - 30 * s); ctx.rotate(-.2 + shake); ctx.scale(s, s); ctx.lineJoin = 'round';
  for (let k = n - 1; k >= 0; k--) { ctx.save(); ctx.rotate((k - n / 2) * .09); ctx.fillStyle = k % 2 ? '#e6dabc' : '#f2e8cc'; ctx.fillRect(-26, -78, 56, 74); ctx.lineWidth = 3.5; ctx.strokeStyle = INK; ctx.strokeRect(-26, -78, 56, 74);
    ctx.fillStyle = 'rgba(60,40,20,.45)'; for (let j = 0; j < 4; j++) ctx.fillRect(-18, -66 + j * 14, 36 - (j % 2) * 12, 4); ctx.restore(); }
  ctx.restore(); };
const money = (shake = 0) => (ctx, P, s) => { ctx.save(); ctx.translate(P[0], P[1]); ctx.rotate(shake); greenbacks(ctx, 0, -40 * s, .34 * s, { n: 8, fan: .5 }); ctx.restore(); };
function stepFisk(ctx, v) { ctx.save(); view(ctx, v);
  ctx.beginPath(); ctx.roundRect(FISK.at[0] - 120, FISK.at[1] - 10, 240, 40, 8); ctx.fillStyle = '#7a3a24'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke();
  ctx.fillStyle = '#9a5634'; ctx.fillRect(FISK.at[0] - 114, FISK.at[1] - 6, 228, 8); ctx.restore(); }
// Фиск: f = { mouth, eyes, brows, look, L, R (цели кистей, плейт), lean, held (heldDraw для правой) }
function drawFisk(ctx, v, t, f) {
  const rf = person(ctx, v, t, t, { C: Cf, at: FISK.at, fs: FISK.fs, pin: 'feet', view: 'threeQuarter', facing: -1, sp: '', shadow: true, light: [-1, -.6], seed: 4,
    shade: gildedShade([-1, -.6]), keys: [[0, 'neutral']], mouth: f.mouth || 'flat', eyes: f.eyes, brows: f.brows, blinkOff: true, look: f.look || [-.6, 0], L: f.L, R: f.R, lean: f.lean || 0, only: 'base' });
  fatArms('#6a4a70', { w: 30, held: f.held ? 1 : undefined, heldDraw: f.held })(ctx, rf);
  fatLegs(ctx, toS(v, FISK.at), FISK.fs * 1.04 * v.k, { col: '#3a2a3e', shoe: '#1a1012', facing: -1, w: 46 });
  return rf; }
const shoutM = t => (Math.sin(t * 6) > -.3 ? 'shoutB' : 'shout');
// общий кадр зала: board = { v, was, at }, clock = часы (дробные), fiskF = поза Фиска или null, cr = толпа
function goldRoom(ctx, t, v, o) {
  const a = assets(); if (!a) return;
  plate(ctx, a.gold, v);
  ctx.save(); view(ctx, v);
  const B = o.board; priceBoard(ctx, BOARD.x, BOARD.y, BOARD.w, BOARD.h, t, { value: B.v, was: B.was, changedAt: B.at, flip: .4, label: 'GOLD', sub: 'premium on the greenback', glow: B.at != null ? Math.max(0, 1 - (t - B.at) / 1.2) * (t >= B.at ? 1 : 0) : 0 });
  wallClock(ctx, CLOCK.x, CLOCK.y, CLOCK.r, o.clock);
  dust(ctx, o.T);
  for (const [x, y] of [[300, 120], [960, 150], [1660, 120]]) glowSpot(ctx, x, y, 220, PAL.gasRGB, .1 + .02 * Math.sin(TAU * .3 * o.T + x));
  ctx.restore();
  crowdLayer(ctx, v, o.T, o.cr, c => c.y < 900);
  if (o.fiskF) { stepFisk(ctx, v); drawFisk(ctx, v, o.T, o.fiskF); }
  crowdLayer(ctx, v, o.T, o.cr, c => c.y >= 900);
}
const fiskShout = (T, up = 1) => ({ mouth: inW(T, ...LINES.fiskBuy) || T < 8 || T > 27 ? shoutM(T) : 'O', eyes: 'wide', brows: [30, -.05], look: [-.6, -.3 * up],
  L: { k: .6 + .4 * up, to: [lerp(1250, 1170, up), lerp(860, 640, up)] }, R: { k: 1, to: [1420, 780 + 30 * Math.sin(T * 5)] }, lean: -.08 * up - .03 + .015 * Math.sin(T * 7) * up });

// ---- П1 (0–5.25): общий, медленный наезд; табло 155, часы 11:40, пыль, толпа гудит; титр даты
function p1(ctx, t, T, o = {}) { const v = lerpV({ cx: 960, cy: 560, k: 1.12 }, { cx: 1010, cy: 600, k: 1.24 }, sm(t, 0, 5.25));
  goldRoom(ctx, t, v, { T, board: { v: 155 }, clock: 11 + 40 / 60 + t / 3600, cr: { wave: (c, tt) => waveStd(c, tt) * .7 },
    fiskF: { mouth: talk(T, 2), eyes: 'rest', brows: [8, 0], look: [-.6, 0], L: { k: .6, to: [1250, 860] }, R: { k: 1, to: [1420, 800 + 30 * Math.sin(T * 5)] }, lean: -.03 } });
  vignette(ctx); if (!o.noDate) dateTitle(ctx, t, { at: .5, out: 4.6, x: 104, y: 962, h: 56 }); }
// ---- П2 (5.25–8.62): толпа, средний; волна рук с листками, двое в профиль кричат; табло 155→156 на «gold»
const FLIP2 = 6.91;   // колокол cues.json
function p2(ctx, t, T) { const v = lerpV({ cx: 680, cy: 640, k: 1.45 }, { cx: 820, cy: 640, k: 1.45 }, sm(T, 5.25, 8.62));
  const sweep = c => clamp(Math.sin(Math.PI * clamp((T - 5.4 - (c.x / 1920) * 1.4) / 1.3)));   // волна рук слева направо
  goldRoom(ctx, t, v, { T, board: { v: T >= FLIP2 ? 156 : 155, was: 155, at: FLIP2 }, clock: 11 + 40 / 60, fiskF: null,
    cr: { wave: (c, tt) => Math.max(sweep(c), waveStd(c, tt) * .45), shout: (c, tt) => (c.shouter === 1 ? (inW(tt, ...LINES.crowd1) ? .5 + .5 * Math.abs(Math.sin(tt * 9)) : 0)
      : c.shouter === 2 ? (inW(tt, ...LINES.crowd2) ? .5 + .5 * Math.abs(Math.sin(tt * 10)) : 0) : 0) } });
  vignette(ctx); }
// ---- П3a (8.62–11.15): Фиск, средний, резкий наезд; кричит, рука к табло
function p3a(ctx, t, T) { const v = lerpV({ cx: 1150, cy: 690, k: 1.25 }, { cx: 1230, cy: 694, k: 1.4 }, E.outCubic(clamp(t / .35)));
  const up = sm(T, 8.8, 9.2);
  goldRoom(ctx, t, v, { T, board: { v: 156 }, clock: 11 + 41 / 60, cr: { wave: waveStd }, fiskF: { ...fiskShout(T, up), held: sheaf(4, .1 * Math.sin(T * 9)) } });
  vignette(ctx); }
// ---- П3b-1 (11.15–12.10): крупно рука Фиска с пачкой листков
function p3b1(ctx, t, T) { const a = assets(); if (!a) return; const v = lerpV({ cx: 1300, cy: 620, k: 1.6 }, { cx: 1310, cy: 600, k: 1.6 }, sm(t, 0, .95));
  ctx.save(); ctx.filter = 'blur(5px)'; plate(ctx, a.gold, v); view(ctx, v); priceBoard(ctx, BOARD.x, BOARD.y, BOARD.w, BOARD.h, T, { value: 156, label: 'GOLD', sub: 'premium on the greenback' }); wallClock(ctx, CLOCK.x, CLOCK.y, CLOCK.r, 11 + 41 / 60); ctx.restore();
  crowdLayer(ctx, v, T, { wave: waveStd }, c => c.y < 900);
  stepFisk(ctx, v);
  const shake = .12 * Math.sin(T * 14);
  drawFisk(ctx, v, T, { mouth: shoutM(T), eyes: 'wide', brows: [30, -.05], look: [.3, -.5], L: { k: 1, to: [1180, 860] }, R: { k: 1, to: [1440, 560 + 10 * Math.sin(T * 12)] }, lean: -.06, held: sheaf(6, shake) });
  vignette(ctx); }
// ---- П3b-2 (12.10–13.08): табло крупно 156→157, колокол на 12.25
const FLIP3 = 11.551;   // колокол cues.json
function p3b2(ctx, t, T) { const a = assets(); if (!a) return; const v = lerpV({ cx: 963, cy: 430, k: 1.55 }, { cx: 963, cy: 428, k: 1.6 }, sm(t, 0, 1));
  plate(ctx, a.gold, v); ctx.save(); view(ctx, v);
  priceBoard(ctx, BOARD.x, BOARD.y, BOARD.w, BOARD.h, T, { value: T >= FLIP3 ? 157 : 156, was: 156, changedAt: FLIP3, flip: .3, label: 'GOLD', sub: 'premium on the greenback', glow: T >= FLIP3 ? Math.max(0, 1 - (T - FLIP3) / .9) : 0 });
  wallClock(ctx, CLOCK.x, CLOCK.y, CLOCK.r, 11 + 41 / 60); ctx.restore();
  // колокол: короткий удар-вспышка рамы и дрожь кадра на 2 кадра не нужны — только вспышка рамы (glow)
  vignette(ctx); }
// ---- П4a (13.08–14.20): панорама влево от Фиска через толпу (быстрая, со смазом)
function p4a(ctx, t, T) { const u = E.inCubic(clamp(t / 1.12)), v = lerpV({ cx: 1180, cy: 640, k: 1.3 }, { cx: 740, cy: 640, k: 1.3 }, u);
  const blur = 1 + 10 * u;
  ctx.save(); ctx.filter = `blur(${blur.toFixed(1)}px)`;
  goldRoom(ctx, t, v, { T, board: { v: 157 }, clock: 11 + 41 / 60, cr: { wave: (c, tt) => waveStd(c, tt) * .6 }, fiskF: fiskShout(T, 1) });
  ctx.restore(); vignette(ctx); }
// ---- П4b (14.20–16.40): стена зала с дверью; панорама влево, остановка на двери (≈15.3 «Gould»); за матовым стеклом лампа и неподвижный силуэт сидящего
const DOOR_CROWD = [[180, 968, .98, 'top', 0], [420, 958, .94, 'bowler', 1], [1450, 962, .96, 'top', 2], [1720, 970, 1.0, 'bowler', 3]];
function doorGlass(ctx, T) { // стекло 848–1075 × 228–525 (пиксели плейта)
  ctx.save(); ctx.beginPath(); ctx.roundRect(850, 230, 224, 294, 16); ctx.clip();
  const g = ctx.createRadialGradient(1010, 360, 10, 1010, 360, 220); g.addColorStop(0, `rgba(255,214,140,${.75 + .04 * Math.sin(TAU * .3 * T)})`); g.addColorStop(1, 'rgba(200,140,80,.25)');
  ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = g; ctx.fillRect(850, 230, 224, 294); ctx.globalCompositeOperation = 'source-over';
  ctx.filter = 'blur(7px)'; ctx.fillStyle = 'rgba(40,22,14,.78)';   // силуэт сидящего (голова, борода, плечи) — неподвижен
  ctx.beginPath(); ctx.ellipse(930, 372, 42, 48, 0, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.ellipse(938, 420, 34, 30, 0, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.moveTo(850, 540); ctx.quadraticCurveTo(862, 440, 930, 436); ctx.quadraticCurveTo(1000, 440, 1012, 540); ctx.closePath(); ctx.fill();
  ctx.restore();
  ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = 'rgba(255,236,200,.08)'; ctx.beginPath(); ctx.moveTo(860, 520); ctx.lineTo(920, 520); ctx.lineTo(1040, 236); ctx.lineTo(980, 236); ctx.closePath(); ctx.fill(); ctx.restore(); }
function p4b(ctx, t, T) { const a = assets(); if (!a) return; const v = lerpV({ cx: 1182, cy: 560, k: 1.3 }, { cx: 962, cy: 560, k: 1.3 }, E.outCubic(clamp(t / 1.1)));
  plate(ctx, a.door, v); ctx.save(); view(ctx, v); doorGlass(ctx, T); ctx.restore();
  ctx.save(); view(ctx, v);
  for (const [x, y, s, hat, i] of DOOR_CROWD) crowdFig(ctx, x + Math.sin(T * .8 + i) * 4, y, s, { hat, prof: 0, haze: .15, hk: .95 + i * .03, wk: .95 + (i % 2) * .2, armSide: i % 2 ? 1 : -1, arm: clamp(Math.sin(T * 2 + i * 2)) * .4 * (1 - sm(t, .8, 1.6)), rim: 'rgba(255,214,150,.5)' });
  ctx.restore();
  // проходящие на переднем плане (смаз панорамы): тёмные спины, обрез по груди
  ctx.save(); view(ctx, v); ctx.filter = `blur(${(6 * (1 - sm(t, 0, 1))).toFixed(1)}px)`;
  for (const [x, s, i] of [[1500, 1.7, 0], [600, 1.75, 1]]) crowdFig(ctx, x - t * 140, 1260, s, { hat: i ? 'top' : 'bowler', prof: 0, haze: 0, col: '#1e1410', rim: 'rgba(255,214,150,.4)' });
  ctx.restore(); vignette(ctx); }

// ===================== кабинет Гулда =====================
const Cg = gould(), GSEAT = [905, 862], GFS = 1.0, Cb = broker(), BROKER = { at: [1225, 940], fs: .78 };
const LAMP = [640, 812];
function lamp(ctx) { ctx.save(); ctx.translate(LAMP[0], LAMP[1]); ctx.lineJoin = 'round';
  ctx.fillStyle = 'rgba(30,12,6,.45)'; ctx.beginPath(); ctx.ellipse(40, 6, 90, 14, 0, 0, TAU); ctx.fill();
  const br = (x0, x1) => { const g = ctx.createLinearGradient(x0, 0, x1, 0); g.addColorStop(0, '#fff0b0'); g.addColorStop(.35, PAL.brassHi); g.addColorStop(.7, PAL.brass); g.addColorStop(1, '#6a4a1e'); return g; };
  ctx.beginPath(); ctx.ellipse(0, -2, 52, 12, 0, 0, TAU); ctx.fillStyle = br(-52, 52); ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-16, -6); ctx.lineTo(-10, -30); ctx.lineTo(10, -30); ctx.lineTo(16, -6); ctx.closePath(); ctx.fillStyle = br(-16, 16); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.arc(0, -62, 38, 0, TAU); const rg = ctx.createRadialGradient(-14, -76, 4, 0, -62, 40); rg.addColorStop(0, '#fff4c0'); rg.addColorStop(.4, PAL.brassHi); rg.addColorStop(1, '#7a5a26'); ctx.fillStyle = rg; ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(0, -100, 22, 7, 0, 0, TAU); ctx.fillStyle = '#7a5a26'; ctx.fill(); ctx.stroke();
  const gl = ctx.createLinearGradient(-30, 0, 30, 0); gl.addColorStop(0, 'rgba(255,236,190,.55)'); gl.addColorStop(.5, 'rgba(255,250,225,.92)'); gl.addColorStop(1, 'rgba(255,220,160,.6)');
  ctx.beginPath(); ctx.moveTo(-18, -104); ctx.quadraticCurveTo(-36, -140, -22, -168); ctx.quadraticCurveTo(-14, -190, -14, -208); ctx.lineTo(14, -208); ctx.quadraticCurveTo(14, -190, 22, -168); ctx.quadraticCurveTo(36, -140, 18, -104); ctx.closePath(); ctx.fillStyle = gl; ctx.fill(); ctx.lineWidth = 4; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0, -158); ctx.quadraticCurveTo(12, -136, 0, -118); ctx.quadraticCurveTo(-12, -136, 0, -158); ctx.fillStyle = '#ffb030'; ctx.fill(); ctx.beginPath(); ctx.ellipse(0, -130, 4, 9, 0, 0, TAU); ctx.fillStyle = '#fff6d0'; ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-14, -150); ctx.lineTo(-10, -180); ctx.stroke();
  ctx.restore(); }
// записка (сложенный лист) в плейт-координатах; rot — поворот
function note(ctx, x, y, s = 1, rot = -.05) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  ctx.fillStyle = 'rgba(30,12,6,.35)'; ctx.fillRect(-94, 6, 200, 60); ctx.beginPath(); ctx.rect(-100, 0, 200, 56); ctx.fillStyle = PAL.paper; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke();
  ctx.strokeStyle = 'rgba(58,38,20,.6)'; ctx.lineWidth = 3; for (let i = 0; i < 2; i++) { ctx.beginPath(); ctx.moveTo(-80, 18 + i * 16); ctx.lineTo(-80 + 150 - i * 40, 18 + i * 16); ctx.stroke(); }
  ctx.restore(); }
// st = { v, T, g: опции Гулда (look, mouth, eyes, L, R, write, tilt, turn, lean), br: опции брокера или null, door: тени ног у щели (0..1), note: {x,y,rot} | 'broker' }
function study(ctx, t, st) {
  const a = assets(); if (!a) return; const v = st.v, T = st.T;
  const fl = 1 + .03 * Math.sin(TAU * .3 * T);
  plate(ctx, a.study, v);
  ctx.save(); view(ctx, v);
  ctx.globalCompositeOperation = 'multiply'; const sh = ctx.createLinearGradient(700, 0, 1600, 0); sh.addColorStop(0, 'rgba(255,255,255,1)'); sh.addColorStop(1, 'rgba(120,84,60,1)'); ctx.fillStyle = sh; ctx.beginPath(); ctx.moveTo(700, 752); ctx.lineTo(1920, 752); ctx.lineTo(1920, 1080); ctx.lineTo(700, 1080); ctx.closePath(); ctx.fill(); ctx.globalCompositeOperation = 'source-over';
  // полоса света под дверью; тени ног зала (st.door 0..1 — сколько ног ещё стоит)
  const gap = [[18, 912], [196, 910], [196, 926], [18, 932]];
  ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = 'rgba(255,214,140,.95)'; ctx.beginPath(); gap.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); ctx.fill();
  const sp = ctx.createLinearGradient(0, 926, 0, 1060); sp.addColorStop(0, 'rgba(255,200,120,.5)'); sp.addColorStop(1, 'rgba(255,200,120,0)'); ctx.fillStyle = sp; ctx.beginPath(); ctx.moveTo(18, 930); ctx.lineTo(196, 926); ctx.lineTo(250, 1060); ctx.lineTo(0, 1060); ctx.closePath(); ctx.fill(); ctx.restore();
  if (st.door) { ctx.save(); ctx.beginPath(); ctx.rect(18, 900, 178, 160); ctx.clip(); ctx.fillStyle = 'rgba(18,8,4,.92)';
    for (const [x0, k] of [[40, 0], [120, 1]]) { const shift = (1 - st.door) * 260 * (k ? 1 : .7); for (const fx of [0, 34]) { ctx.beginPath(); ctx.roundRect(x0 + fx + shift + Math.sin(T * 1.3 + k) * 2, 909, 26, 22, 4); ctx.fill(); }
      const g = ctx.createLinearGradient(0, 930, 0, 1060); g.addColorStop(0, 'rgba(18,8,4,.6)'); g.addColorStop(1, 'rgba(18,8,4,0)'); ctx.fillStyle = g;
      ctx.beginPath(); ctx.moveTo(x0 + shift, 930); ctx.lineTo(x0 + shift + 60, 930); ctx.lineTo(x0 + shift + 90, 1060); ctx.lineTo(x0 + shift + 10, 1060); ctx.closePath(); ctx.fill(); ctx.fillStyle = 'rgba(18,8,4,.92)'; }
    ctx.restore(); }
  ctx.beginPath(); ctx.roundRect(GSEAT[0] - 150, 520, 300, 360, 50); ctx.fillStyle = PAL.oxblood; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
  ctx.beginPath(); ctx.roundRect(GSEAT[0] - 128, 542, 256, 330, 36); ctx.fillStyle = '#5a1e1a'; ctx.fill();
  for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) { ctx.beginPath(); ctx.arc(GSEAT[0] - 70 + i * 70, 600 + j * 60, 5, 0, TAU); ctx.fillStyle = '#c8a050'; ctx.fill(); }
  ctx.restore();
  const L0 = toS(v, [640, 682]); glowSpot(ctx, L0[0], L0[1], 460 * v.k, PAL.gasRGB, .3 * fl);
  // брокер (стоит справа за столом, в профиль к Гулду, наклонён к столу): корпус до маски стола
  let rb = null;
  if (st.br) rb = person(ctx, v, T, T, { C: Cb, at: BROKER.at, fs: BROKER.fs, pin: 'feet', view: 'side', facing: -1, sp: '', shadow: false, seed: 5, blinkOff: false, shade: gildedShade([-1, -.4], { k: .15 }),
    keys: [[0, 'neutral']], mouth: st.br.mouth || 'flat', eyes: st.br.eyes, brows: st.br.brows, look: st.br.look || [-.8, .3], lean: st.br.lean ?? -.3, L: st.br.L, R: st.br.R, armK: 1.3, only: 'base' });
  if (rb) fatLegs(ctx, toS(v, BROKER.at), BROKER.fs * (Cb.spec.tallK || 1) * v.k, { col: '#3a322a', shoe: '#1a1210', facing: -1, w: 42 });   // брюки поверх палок рига (низ закроет стол)
  const g = st.g;
  const r = person(ctx, v, T, T, { C: Cg, at: GSEAT, fs: GFS, pin: 'seat', view: 'threeQuarter', facing: 1, sp: '', shadow: false, seed: 6, shade: gildedShade([-1, -.25], { k: .12 }), blinkOff: !!g.blinkOff,
    keys: [[0, 'neutral']], mouth: g.mouth || 'flat', eyes: g.eyes, brows: g.brows, look: g.look || [.2, .75], L: g.L, R: g.R, tilt: g.tilt || 0, lean: g.lean ?? .05, turn: g.turn || 0, only: 'base' });
  plate(ctx, a.studyDesk, v);
  ctx.save(); view(ctx, v);
  if (st.note && st.note !== 'broker') note(ctx, st.note.x, st.note.y, 1, st.note.rot ?? -.05);
  if (g.quillDown) { ctx.save(); ctx.translate(1160, 800); ctx.rotate(1.25); quill(1)(ctx, [0, 0], 1); ctx.restore(); }
  ctx.save(); ctx.globalCompositeOperation = 'screen'; const pool = ctx.createRadialGradient(640, 815, 10, 640, 815, 380); pool.addColorStop(0, 'rgba(255,190,110,.6)'); pool.addColorStop(1, 'rgba(255,190,110,0)');
  ctx.fillStyle = pool; ctx.beginPath(); ctx.rect(200, 752, 900, 160); ctx.clip(); ctx.beginPath(); ctx.ellipse(640, 815, 380, 80, 0, 0, TAU); ctx.fill(); ctx.restore();
  lamp(ctx);
  ctx.restore();
  const L = toS(v, [640, 682]); glowSpot(ctx, L[0], L[1], 90 * v.k, '255,240,200', .5 * fl);
  armShadow(ctx, r.el, r.hl, .8, r.s, null); armShadow(ctx, r.er, r.hr, .8, r.s, null);
  if (rb) { armShadow(ctx, rb.el, rb.hl, .7, rb.s, null); armShadow(ctx, rb.er, rb.hr, .7, rb.s, null); }
  fatArms('#2a2224', { w: 28, held: g.write ? 1 : undefined, heldDraw: g.write ? quill(1) : undefined })(ctx, r);
  if (rb) fatArms(BROKER_SLEEVE, { w: 28, held: st.note === 'broker' ? 0 : undefined, heldDraw: st.note === 'broker' ? (c, P, s) => note(c, P[0] - 20 * s, P[1] - 30 * s, s * v.k * .5 / v.k, .6) : undefined })(ctx, rb);
  return { r, rb };
}
const STUDY_WIDE = { cx: 800, cy: 600, k: 1.2 };
// ---- П5 (16.40–19.50): кабинет, общий, камера неподвижна; Гулд у лампы пишет; брокер наклонился к столу; за дверью тени ног
function p5(ctx, t, T) { const w = clamp((T - 16.4) / 3.1), pen = clamp(t / 2.6);
  study(ctx, t, { v: STUDY_WIDE, T, door: 1, note: { x: 930, y: 790 }, br: { lean: -.3, look: [-.9, .4], L: { k: 1, to: [1180, 780] }, R: { k: .4, to: [1250, 820] } },
    g: { write: true, eyes: 'lid', look: [.2, .75], L: { k: 1, to: [800, 830] }, R: { k: 1, to: [900 + pen * 90 + Math.sin(T * 14) * 4, 812 - Math.abs(Math.sin(T * 9)) * 4] } } });
  vignette(ctx); }
// ---- П6 (19.50–27.30): Гулд крупно (двуплан с брокером), камера неподвижна.
//  19.5–21.4 дописывает; 21.6 кладёт перо, складывает записку; 23.4 «sell» — губы (один слог), записка сдвигается к руке брокера; 23.9 брокер берёт;
//  окно: «Sell.» 24.44–24.94 (Гулд), «All of it, sir?» 25.34–26.34 (брокер), «Quietly.» 26.54–27.14 (Гулд)
const V6 = { cx: 1000, cy: 560, k: 1.4 };
function p6(ctx, t, T) {
  const write = T < 21.4, put = sm(T, 21.4, 21.8), push = sm(T, 23.3, 23.8), take = sm(T, 23.9, 24.3), lift = sm(T, 24.3, 24.8);
  const pen = clamp((T - 19.5) / 1.9);
  const sellLip = inW(T, 23.40, 23.66) || inW(T, LINES.gouldSell[0], LINES.gouldSell[0] + .28);
  const gMouth = sellLip ? 'O' : inW(T, LINES.gouldQuiet[0], LINES.gouldQuiet[1]) ? (talk(T * 1.2, 3) === 'flat' ? 'flat' : 'O') : 'flat';
  const bMouth = inW(T, LINES.brokerAsk[0], LINES.brokerAsk[1]) ? talk(T, 7) : 'flat';
  const noteX = lerp(960, 1130, push), noteY = lerp(800, 790, push);
  const handR = write ? [900 + pen * 90 + Math.sin(T * 14) * 4, 812 - Math.abs(Math.sin(T * 9)) * 4] : push < 1 && take < .05 ? [lerp(1000, noteX - 60, push), lerp(810, 800, put)] : [lerp(1080, 1000, take), 812];
  const bHand = take < 1 ? [lerp(1215, noteX + 40, sm(T, 23.6, 23.95)), lerp(800, 792, sm(T, 23.6, 23.95))] : [lerp(noteX + 40, 1240, lift), lerp(792, 700, lift)];
  const lookB = T > 24.3 ? [-1, .1] : [-.9, .45];
  study(ctx, t, { v: V6, T, door: 1, note: take > .5 ? 'broker' : { x: noteX, y: noteY },
    br: { lean: -.3 + .08 * lift, look: lookB, mouth: bMouth, eyes: undefined, brows: inW(T, 25.3, 26.4) ? [18, .3] : undefined,
      L: { k: 1, to: bHand }, R: { k: .5, to: [1270, 840] } },
    g: { write, quillDown: !write, eyes: T < 23.2 ? 'lid' : undefined, look: T < 23.2 ? [.2, .75] : T < 24.3 ? [.7, .35] : [.8, .1], mouth: gMouth, blinkOff: true,
      L: { k: 1, to: [800, 830] }, R: { k: 1, to: handR } } });
  vignette(ctx); }

// ===================== кабинет Гранта =====================
const Cgr = grant(), Cj = julia(), GRANT = { at: [1300, 905], fs: .66 }, JSEAT = [500, 770];
function grantRoom(ctx, t, T, v, o) { const a = assets(); if (!a) return;
  plate(ctx, a.grant, v);
  const s = toS(v, [1300, 420]); glowSpot(ctx, s[0], s[1], 520 * v.k, PAL.coldRGB, .16);
  if (o.grant) { ctx.save(); view(ctx, v); ctx.globalCompositeOperation = 'multiply'; ctx.filter = 'blur(6px)'; ctx.fillStyle = 'rgba(70,60,90,.75)';
    ctx.beginPath(); ctx.moveTo(GRANT.at[0] - 40, GRANT.at[1]); ctx.lineTo(GRANT.at[0] + 40, GRANT.at[1]); ctx.lineTo(GRANT.at[0] + 70, GRANT.at[1] + 150); ctx.lineTo(GRANT.at[0] - 10, GRANT.at[1] + 160); ctx.closePath(); ctx.fill(); ctx.restore(); }
  if (o.julia) { const rj = person(ctx, v, T, T, { C: Cj, at: JSEAT, fs: .62, pin: 'seat', view: 'threeQuarter', facing: 1, sp: '', shadow: false, seed: 9, shade: gildedShade([1, -.4], { cold: true, k: .12 }),
      keys: [[0, 'neutral']], mouth: 'flat', eyes: 'lid', look: o.julia.look || [.3, .8], L: o.julia.L, R: o.julia.R, only: 'base' });
    plate(ctx, a.grantDesk, v);
    if (o.julia.desk) o.julia.desk(ctx);
    armShadow(ctx, rj.el, rj.hl, .7, rj.s, null); armShadow(ctx, rj.er, rj.hr, .7, rj.s, null);
    fatArms('#2c4a3e', { w: 28, held: o.julia.held ? 1 : undefined, heldDraw: o.julia.held })(ctx, rj); }
  if (o.grant) { const g = o.grant;
    const rgo = person(ctx, v, T, T, { C: Cgr, at: GRANT.at, fs: GRANT.fs, pin: 'feet', view: 'back', facing: 1, sp: '', shadow: true, light: [.4, -.4], seed: 1, shade: gildedShade([.4, -1], { cold: true, k: .15 }),
      keys: [[0, 'neutral']], tilt: .03 * Math.sin(T * .8), R: { k: 1, to: [lerp(1440, 1400, g.puff), lerp(620, 520, g.puff)] }, L: { k: .3, to: [1220, 720] }, only: 'base' });
    fatArms('#2c3a58', { held: 1, w: 28, heldDraw: cigar(1, T) })(ctx, rgo);
    fatLegs(ctx, toS(v, GRANT.at), GRANT.fs * v.k, { col: '#1c2438', shoe: '#0c0e14', back: true, w: 42 }); } }
// ---- П7b (29.62–33.30): Грант со спины у окна, дым сигары, холодный свет, медленный наезд; затяжка 31.2
function p7b(ctx, t, T) { const v = lerpV({ cx: 1150, cy: 580, k: 1.2 }, { cx: 1220, cy: 560, k: 1.38 }, sm(t, 0, 3.7));
  grantRoom(ctx, t, T, v, { grant: { puff: sm(T, 31.0, 31.5) * (1 - sm(T, 32.0, 32.5)) } }); vignette(ctx, .34, '10,16,28'); }
// ---- П7a (27.30–29.62): полиэкран — слева Фиск кричит (без звука), справа Гулд неподвижен
function p7a(ctx, t, T) { const a = assets(); if (!a) return;
  ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W / 2, H); ctx.clip(); ctx.translate(-W / 4, 0);
  goldRoom(ctx, t, { cx: 1110, cy: 540, k: 1.08 }, { T, board: { v: 157 }, clock: 11 + 42 / 60, cr: { wave: waveStd }, fiskF: { ...fiskShout(T, 1), held: sheaf(4, .1 * Math.sin(T * 9)) } });
  ctx.restore();
  ctx.save(); ctx.beginPath(); ctx.rect(W / 2, 0, W / 2, H); ctx.clip(); ctx.translate(W / 4, 0);
  study(ctx, t, { v: { cx: 900, cy: 600, k: 1.3 }, T, door: 1, note: null, br: null, g: { quillDown: true, eyes: 'lid', look: [.1, .2], blinkOff: true, L: { k: 1, to: [800, 830] }, R: { k: 1, to: [1000, 815] } } });
  ctx.restore();
  vignette(ctx);
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, PAL.brassHi); g.addColorStop(.5, PAL.brass); g.addColorStop(1, '#7a5a26');
  ctx.fillStyle = INK; ctx.fillRect(W / 2 - 9, 0, 18, H); ctx.fillStyle = g; ctx.fillRect(W / 2 - 5, 0, 10, H); }
// ---- П8a (33.30–34.55): Гулд поворачивает голову к двери (тени ног ещё стоят)
function p8a(ctx, t, T) { const look = sm(T, 33.45, 33.95);
  study(ctx, t, { v: STUDY_WIDE, T, door: 1, note: null, br: null, g: { quillDown: true, eyes: look > .5 ? 'rest' : 'lid', look: [lerp(.1, -.95, look), lerp(.3, 0, look)], turn: -.5 * look, tilt: .03 * look, lean: .05 - .03 * look,
    L: { k: 1, to: [800, 830] }, R: { k: 1, to: [1000, 815] }, blinkOff: true } });
  vignette(ctx); }
// ---- П8b (34.55–37.37): низ двери кабинета крупно (плейт studydoor): две пары теней ног уходят 35.0–36.4; тишина, газ шипит (свет под дверью дрожит)
function p8b(ctx, t, T) { const a = assets(); if (!a) return; const v = { cx: 960, cy: 560, k: 1.04 };
  plate(ctx, a.sdoor, v); ctx.save(); view(ctx, v);
  const fl = .5 + .5 * Math.sin(T * 23) * Math.sin(T * 7.1);
  ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = `rgba(255,220,150,${.10 + .06 * fl})`; ctx.fillRect(390, 736, 1170, 16); ctx.restore();
  for (const [x0, t0] of [[760, 35.0], [1080, 35.5]]) { const u = E.inCubic(clamp((T - t0) / 1.0)); if (u >= 1) continue;
    const xx0 = x0 + u * 1100, stp = u > 0 ? Math.sin((T - t0) * 12) * 12 : 0;
    ctx.save(); ctx.beginPath(); ctx.rect(390, 700, 1170, 380); ctx.clip();
    for (const [fx, ph] of [[0, 1], [100, -1]]) { const xx = xx0 + fx + stp * ph; ctx.fillStyle = 'rgba(14,6,2,.92)'; ctx.beginPath(); ctx.roundRect(xx, 736, 80, 18, 6); ctx.fill();
      const g = ctx.createLinearGradient(0, 752, 0, 1060); g.addColorStop(0, 'rgba(14,6,2,.7)'); g.addColorStop(1, 'rgba(14,6,2,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(xx, 752); ctx.lineTo(xx + 80, 752); ctx.lineTo(xx + 150, 1060); ctx.lineTo(xx + 20, 1060); ctx.closePath(); ctx.fill(); }
    ctx.restore(); }
  ctx.restore(); vignette(ctx); }

// ---- П9 (37.77–42.30): часы крупно → общий; стрелки назад 11:40→10:00, табло 155→145 по шагам, толпа редеет
const REW = Array.from({ length: 10 }, (_, i) => [39.217 + i * .085, 154 - i]);   // 10 щелчков табло по 85 мс (cues.json)
function p9(ctx, t, T) { const u = sm(T, 38.0, 41.4), v = lerpV({ cx: 1320, cy: 400, k: 1.6 }, { cx: 960, cy: 560, k: 1.12 }, E.inOutCubic(clamp((T - 38.6) / 2.8)));
  const cu = clamp((T - 37.867) / 2.13), hours = lerp(11 + 40 / 60, 10, E.inOutSine(cu));
  let pv = 155, was = 155, at = null; for (const [a, p] of REW) if (T >= a) { was = pv; pv = p; at = a; } if (at != null && T - at > .085) was = pv;
  goldRoom(ctx, t, v, { T, board: { v: pv, was, at }, clock: hours, cr: { wave: (c, tt) => waveStd(c, tt) * (1 - .6 * u), keep: c => c.rank > u * .55 },
    fiskF: null });   // 10:00 — Фиска на подставке ещё нет (и голова не торчит снизу из крупного плана часов)
  vignette(ctx); }
// ---- П10 (42.30–45.12): табло крупно 145 + плашка «+$15,000 per point» (выезжает на «noon», вспышка на «fortunes»)
function p10(ctx, t, T) { const a = assets(); if (!a) return; blurPlate(ctx, a.gold, { cx: 960, cy: 430, k: 1.5 }, 8);
  ctx.fillStyle = 'rgba(20,10,6,.35)'; ctx.fillRect(0, 0, W, H);
  priceBoard(ctx, 520, 150, 880, 400, T, { value: 145, label: 'GOLD', sub: 'premium on the greenback' });
  const c = E.outCubic(clamp((T - 42.66) / .4));
  if (c > 0) { ctx.save(); ctx.globalAlpha = c; ctx.translate(0, (1 - c) * 40); pointCounter(ctx, 600, 690, 720, 120, { text: '+$15,000 per point', glow: Math.max(0, 1 - Math.abs(T - 43.75) / .5) }); ctx.restore(); }
  vignette(ctx); }

// ===================== ферма =====================
const Cboy = boyGould(), Cfa = farmer(), Cfw = farmWife();
const FARM = { farmer: [470, 905], wife: [630, 912], fsA: .42 };
// ноги-штанины при ходьбе (свои, по шагу: опорная стопа стоит, маховая переносится вперёд); F — экранная точка ступней при d=0, d — путь (ед. фигуры)
function walkLegs(ctx, Fx, Fy, s, d, o) { const { col, shoe, top, S = 120, w = 40, facing = 1 } = o, Lg = -top - 20;
  ctx.save(); ctx.translate(Fx, Fy); ctx.scale(s, s); ctx.lineJoin = 'round';
  const hip = [d * facing, top];
  for (const i of [1, 0]) { const c = d / S + i / 2, f = Math.floor(c), u = c - f; let fx, lift = 0;
    if (u < .5) fx = S * (f - i / 2) + S * .25; else { fx = S * (f - i / 2 + .25 + (u - .5) * 2); lift = Math.sin((u - .5) * 2 * Math.PI) * 26; }
    fx *= facing; const ft = [fx, -lift], dx = ft[0] - hip[0], dy = ft[1] - hip[1], L = Math.hypot(dx, dy), nx = -dy / L * (w / 2), ny = dx / L * (w / 2);
    ctx.beginPath(); ctx.moveTo(hip[0] + nx, hip[1] + ny); ctx.lineTo(hip[0] - nx, hip[1] - ny); ctx.lineTo(ft[0] - nx * .9, ft[1] - 20 - ny * .9); ctx.lineTo(ft[0] + nx * .9, ft[1] - 20 + ny * .9); ctx.closePath();
    ctx.fillStyle = i ? col : '#4a3826'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(ft[0] - 22 + facing * 4, ft[1] - 24); ctx.lineTo(ft[0] + 22 + facing * 22, ft[1] - 24); ctx.lineTo(ft[0] + 28 + facing * 26, ft[1] + 4); ctx.lineTo(ft[0] - 28, ft[1] + 4); ctx.closePath(); ctx.fillStyle = shoe; ctx.fill(); ctx.lineWidth = 5; ctx.stroke(); }
  ctx.beginPath(); ctx.ellipse(hip[0], top - 10, 62, 40, 0, 0, TAU); ctx.fillStyle = col; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
  ctx.restore(); }
// ---- П11 (45.12–51.80): ферма на рассвете; мальчик с ведром идёт по тропе к хлеву; двое взрослых спиной у изгороди; 49.9 «boy» — останавливается, оглядывается на взрослых (никто не смотрит)
function p11(ctx, t, T) { const a = assets(); if (!a) return; const v = lerpV({ cx: 700, cy: 715, k: 1.5 }, { cx: 1000, cy: 700, k: 1.5 }, sm(t, 0, 6.7));   // ≤1.6; кадр ведёт мальчика
  plate(ctx, a.farm, v); const Lt = gildedShade([1, -.5], { k: .12 });
  const stand = (C, at, fs, sleeve, legs) => { const r = person(ctx, v, T, T, { C, at, fs, pin: 'feet', view: 'back', facing: 1, sp: '', shadow: true, light: [1, -.5], shade: Lt, keys: [[0, 'neutral']], blinkOff: true, mouth: 'flat', tilt: .01 * Math.sin(T * .7 + at[0]), only: 'base' });
    fatArms(sleeve, { w: 28 })(ctx, r); const F = toS(v, at), s = fs * (C.spec.tallK || 1) * v.k;
    if (legs === 'skirt') farmSkirt(ctx, F, s, { col: '#3e4a58' }); else fatLegs(ctx, F, s, { col: legs, shoe: '#141012', back: true, w: 42 }); };
  stand(Cfa, FARM.farmer, FARM.fsA, FARMER_SLEEVE, '#4a3a2a'); stand(Cfw, FARM.wife, FARM.fsA * .94, FARMWIFE_SLEEVE, 'skirt');
  // мальчик: путь по тропе вправо-вверх к воротам хлева; стоп 49.6–50.9 (взгляд на взрослых), потом дальше
  const walkT = Math.min(T, 49.6) - 45.12 + Math.max(0, T - 50.9), d = walkT * 230;
  const p0 = [760, 1010], dir = [1, -.16], fsB = .44;   // fs мальчика = fs взрослого той же глубины (tallK .62 → рост ~60 %)
  const at = [p0[0] + d * fsB * dir[0], p0[1] + d * fsB * dir[1]], back = sm(T, 49.7, 50.1) * (1 - sm(T, 50.6, 50.95));
  const walking = !(T > 49.6 && T < 50.9), bob = walking ? Math.abs(Math.sin(d / 230 * Math.PI)) * 8 : 0;
  const S = Cboy.spec, sK = fsB * S.tallK * v.k, F = toS(v, at);
  ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = 'rgba(60,30,20,.45)'; ctx.beginPath(); ctx.ellipse(F[0] - 10 * sK, F[1] + 4 * sK, 120 * sK, 20 * sK, 0, 0, TAU); ctx.fill(); ctx.restore();
  const r = person(ctx, v, T, T, { C: Cboy, at, fs: fsB, pin: 'feet', view: back > .5 ? 'threeQuarter' : 'side', facing: back > .5 ? -1 : 1, sp: '', shadow: false, shade: Lt, keys: [[0, 'neutral']], blinkOff: false, mouth: 'flat',
    look: back > .5 ? [-.9, -.1] : [.9, 0], pose: { legs: [], dy: CHILD_DY - bob }, R: { k: 1, fig: [70, S.rig.sh[0][1] + 250 + CHILD_DY] }, L: { k: walking ? .5 : 0, fig: [-60 + 40 * Math.sin(d / 230 * Math.PI), S.rig.sh[0][1] + 240 + CHILD_DY] }, only: 'base' });
  walkLegs(ctx, F[0] - d * sK * 0, F[1], sK, 0, { col: '#5a4430', shoe: '#2a1a10', top: -330 + CHILD_DY - bob, S: 230, w: 40, facing: 1, d });
  fatArms(BOY_SLEEVE, { w: 26, held: 1, heldDraw: pail() })(ctx, r);
  vignette(ctx, .25); }

// ---- П12a-1 (51.80–54.30): Фиск в зале поднимает пачку денег (наезд)
function p12a1(ctx, t, T) { const v = lerpV({ cx: 1180, cy: 690, k: 1.3 }, { cx: 1270, cy: 660, k: 1.5 }, E.outCubic(clamp(t / .5)));
  const up = sm(T, 52.2, 52.8);
  goldRoom(ctx, t, v, { T, board: { v: 145 }, clock: 10 + 5 / 60, cr: { wave: (c, tt) => waveStd(c, tt) * .5 },
    fiskF: { mouth: up > .5 ? 'shoutB' : talk(T, 2), eyes: up > .5 ? 'wide' : 'rest', brows: [20 * up, 0], look: [-.6, -.3 * up], L: { k: .7, to: [1220, 820] }, R: { k: 1, to: [lerp(1420, 1460, up), lerp(820, 560, up) + 10 * Math.sin(T * 6) * up] }, lean: -.05 * up, held: money(.06 * Math.sin(T * 5) * up) } });
  vignette(ctx); }
// ---- П12a-2 (54.30–59.10): шире — пари (окно 56.17–59.17), толпа отворачивается (все спиной) 57.0–57.9, пауза, «…Anybody?» растерянно
function p12a2(ctx, t, T) { const v = { cx: 1120, cy: 650, k: 1.3 };
  const shouting = inW(T, LINES.fiskBet[0], LINES.fiskBet[1] - .5), any = inW(T, LINES.fiskAny[0], LINES.fiskAny[1]), lower = sm(T, 58.7, 59.4);
  const mouth = shouting ? shoutM(T) : any ? talk(T * 1.3, 4) : T > LINES.fiskAny[1] ? 'O' : 'flat';
  goldRoom(ctx, t, v, { T, board: { v: 145 }, clock: 10 + 5 / 60, cr: { wave: (c, tt) => waveStd(c, tt) * .4 * (1 - sm(tt, 56.4, 56.9)), back: (c, tt) => sm(tt, 56.9 + c.turnAt * .9, 57.1 + c.turnAt * .9) },
    fiskF: { mouth, eyes: any || T > LINES.fiskAny[0] ? 'wide' : shouting ? 'wide' : 'rest', brows: any || T > LINES.fiskAny[0] ? [24, .35] : [28, -.05], look: T > 58.7 ? [-.9 + .9 * Math.sin(T * 1.2), 0] : [-.6, -.2],
      L: { k: .7, to: [1220, 820] }, R: { k: 1, to: [lerp(1460, 1440, lower), lerp(560, 760, lower) + 10 * Math.sin(T * 6) * (shouting ? 1 : 0)] }, lean: shouting ? -.06 : 0, held: money(shouting ? .06 * Math.sin(T * 5) : 0) } });
  vignette(ctx); }

// ---- общий фон «стол крупно» (код): стена тёмного дерева и столешница
function deskBg(ctx, y, cold = false) { const g = ctx.createLinearGradient(0, 0, 0, y); g.addColorStop(0, cold ? '#2a2c34' : '#2a140c'); g.addColorStop(1, cold ? '#3e3a40' : '#4a2216'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, y);
  for (let x = 60; x < W; x += 320) { ctx.fillStyle = 'rgba(0,0,0,.18)'; ctx.fillRect(x, 0, 8, y); }
  const d = ctx.createLinearGradient(0, y, 0, H); d.addColorStop(0, '#6a2a1c'); d.addColorStop(1, '#2a0e08'); ctx.fillStyle = d; ctx.fillRect(0, y, W, H - y);
  ctx.fillStyle = '#3e4a2c'; ctx.fillRect(0, y, W, 16); ctx.fillStyle = INK; ctx.fillRect(0, y - 3, W, 5); }
const Cclerk = clerk(), Cop = telegrapher();
// ---- П12b (60.00–63.43): крупно гроссбух, перо выводит «Gen. H. Porter — $500,000»; клерк через плечо справа (без шляпы, нарукавники), голова правее страницы
function p12b(ctx, t, T) { const z = lerp(1, 1.08, sm(t, 0, 3.4)); ctx.save(); ctx.translate(W / 2, H / 2); ctx.scale(z, z); ctx.translate(-W / 2, -H / 2);
  deskBg(ctx, 300); const u = clamp((T - 60.3) / 2.7);
  const P = ledger(ctx, 700, 860, .86, { u, pen: false });
  glowSpot(ctx, 700, 500, 600, PAL.gasRGB, .18);
  const v = { cx: 960, cy: 540, k: 1 };
  const r = person(ctx, v, T, T, { C: Cclerk, at: [1760, 1600], fs: 1.25, pin: 'feet', view: 'back', facing: -1, sp: '', shadow: false, seed: 3, shade: gildedShade([-1, -.6], { k: .15 }), keys: [[0, 'neutral']],
    lean: -.22, L: { k: 1, to: [P[0] + 6, P[1] + 4] }, R: { k: .6, to: [1640, 1000] }, armK: 1.6, only: 'base' });
  armShadow(ctx, r.el, r.hl, .7, r.s, null);
  fatArms(CLERK_SLEEVE, { w: 30, held: 0, heldDraw: () => penAt(ctx, [P[0], P[1]], .55, T) })(ctx, r); clerkGarter(ctx, r);
  ctx.restore(); vignette(ctx); }
// ---- П12c (62.50–64.42): гравюра ужина на пароходе (из пробы), подпись reenactment внутри гравюры
const Cg2 = gould(), Cgr2 = grant(), SV = { cx: 960, cy: 600, k: 1.12 }, TABLE_Y = 794;
function salonBg(x) { const a = assets(); if (!a) return; const v = SV;
  plate(x, a.salon, v);
  x.save(); view(x, v); x.beginPath(); x.roundRect(700, 196, 532, 398, 18); x.clip();
  const mg = x.createLinearGradient(700, 196, 1232, 594); mg.addColorStop(0, '#e6c48a'); mg.addColorStop(1, '#b88a52'); x.fillStyle = mg; x.fillRect(700, 196, 532, 398);
  const rg = x.createRadialGradient(966, 250, 10, 966, 250, 200); rg.addColorStop(0, 'rgba(255,240,200,.8)'); rg.addColorStop(1, 'rgba(255,240,200,0)'); x.fillStyle = rg; x.fillRect(700, 196, 532, 398);
  x.fillStyle = 'rgba(255,248,228,.22)'; x.beginPath(); x.moveTo(760, 594); x.lineTo(860, 594); x.lineTo(1080, 196); x.lineTo(980, 196); x.closePath(); x.fill(); x.restore(); }
function periodChair(x, cx, top, k = 1) { x.save(); x.translate(cx, top); x.scale(k, k); x.lineJoin = 'round'; x.lineCap = 'round';
  const frame = () => { x.beginPath(); x.moveTo(-178, 420); x.lineTo(-186, 70); x.bezierCurveTo(-190, 4, -120, -8, -60, -14); x.quadraticCurveTo(0, -40, 60, -14); x.bezierCurveTo(120, -8, 190, 4, 186, 70); x.lineTo(178, 420); x.closePath(); };
  frame(); const wg = x.createLinearGradient(-180, 0, 180, 0); wg.addColorStop(0, '#8a4a2c'); wg.addColorStop(.5, '#6a3220'); wg.addColorStop(1, '#4a2014'); x.fillStyle = wg; x.fill(); x.lineWidth = 7; x.strokeStyle = INK; x.stroke();
  x.beginPath(); x.moveTo(-150, 420); x.lineTo(-156, 78); x.bezierCurveTo(-158, 34, -100, 26, 0, 22); x.bezierCurveTo(100, 26, 158, 34, 156, 78); x.lineTo(150, 420); x.closePath();
  const ug = x.createLinearGradient(-150, 20, 150, 300); ug.addColorStop(0, '#b0745a'); ug.addColorStop(1, '#8a5440'); x.fillStyle = ug; x.fill(); x.lineWidth = 5; x.stroke();
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3 + (r % 2); c++) { const bx = (c - (2 + (r % 2)) / 2) * 84, by = 96 + r * 92; x.beginPath(); x.arc(bx, by, 7, 0, TAU); x.fillStyle = '#5a2e20'; x.fill(); x.lineWidth = 2.5; x.stroke(); }
  x.beginPath(); x.ellipse(0, -16, 34, 13, 0, 0, TAU); x.fillStyle = '#8a4a2c'; x.fill(); x.lineWidth = 4; x.stroke();
  x.restore(); }
function salonFigures(x, t) { const a = assets(); if (!a) return; const v = SV;
  const fwd = sm(t, .3, 1.0), talking = t > .6 && t < 1.9;
  const r = person(x, v, t, t, { C: Cg2, at: [760, 905], fs: 1.0, pin: 'seat', view: 'threeQuarter', facing: 1, sp: '', shadow: false, seed: 8, blinkOff: true, shade: gildedShade([-1, -.25], { k: .12 }),
    keys: [[0, 'neutral']], mouth: talking ? (m => (m === 'flat' ? 'flat' : 'O'))(talk(t * .8, 5)) : 'flat', eyes: 'lid', brows: [2, -.12], look: [.8, .15], lean: .1 * fwd, tilt: .04 * fwd,
    L: { k: 1, to: [650 + 30 * fwd, 850] }, R: { k: 1, to: [lerp(880, 950, fwd), 850] }, only: 'base' });
  x.save(); view(x, v); x.globalCompositeOperation = 'destination-out'; x.fillRect(-200, TABLE_Y, W + 400, 600); x.restore();
  armShadow(x, r.el, r.hl, .8, r.s, null); armShadow(x, r.er, r.hr, .8, r.s, null);
  fatArms('#2a2224', { w: 28 })(x, r);
  const gr = { C: Cgr2, at: [1322, 1020], fs: .98, pin: 'seat', view: 'back', facing: -1, sp: '', shadow: false, seed: 2, shade: gildedShade([-1, -.8], { k: .1 }),
    keys: [[0, 'neutral']], armK: 1, L: { k: 1, to: [1105, 896] }, R: { k: 1, to: [1510, 850 + Math.sin(t * 1.1) * 5] } };
  const rg = person(x, v, t, t, { ...gr, only: 'base' });
  x.save(); view(x, v); periodChair(x, 1330, 880, 1.02); x.restore();
  armShadow(x, rg.el, rg.hl, .8, rg.s, null);
  fatArms('#2c3a58', { w: 28, held: 1, heldDraw: cigar(1, t) })(x, rg); }
function p12c(ctx, t) {
  engraving(ctx, t, { zoom: lerp(.55, 1, sm(t, 0, 1.6)), k: 1, title: 'A Dinner on the River', dateline: 'Hudson River, June 1869', right: 'as we imagine it', caption: 'reenactment', capAt: .1,
    figures: (x, w, h) => { x.scale(w / W, h / H); salonFigures(x, t); } },
    (x, w, h) => { x.scale(w / W, h / H); salonBg(x); }); }
// ---- П12d (64.42–66.30): кабинет Гранта, жена запечатывает письмо: капля сургуча уже на клапане, печатка опускается 64.9–65.25, оттиск, рука поднимается
const sealStamp = (ctx, P, s) => { ctx.save(); ctx.translate(P[0], P[1]); ctx.scale(s, s); ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.roundRect(-11, -70, 22, 60, 8); ctx.fillStyle = '#3a1c10'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke();
  ctx.beginPath(); ctx.ellipse(0, -76, 16, 12, 0, 0, TAU); ctx.fillStyle = '#5a2c18'; ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.roundRect(-18, -10, 36, 24, 4); ctx.fillStyle = '#c8a050'; ctx.fill(); ctx.stroke(); ctx.restore(); };
function p12d(ctx, t, T) { const v = { cx: 610, cy: 640, k: 1.6 };   // половина ширины кадра 600 плейт-px: cx ≥ 600
  const down = sm(T, 66.35, 66.7) * (1 - sm(T, 67.0, 67.2)), ENV = [610, 708], seal = T < 66.707 ? .5 : 1;   // шлепок сургуча 66.707
  grantRoom(ctx, t, T, v, { julia: { look: [.4, .85], L: { k: 1, to: [470, 712] },
    R: { k: 1, to: [lerp(690, ENV[0] + 4, down), lerp(640, ENV[1] - 26, down)] }, held: sealStamp,
    desk: c => { c.save(); view(c, v); envelope(c, ENV[0], ENV[1], .16, { seal, flap: 1, rot: -.03 }); c.restore(); } } });
  vignette(ctx, .34, '10,16,28'); }
// ---- П12e (67.23–69.62): телеграфный ключ крупно на столе у лампы (фон — размытый кабинет), рука телеграфиста (козырёк) на кнопке, морзе с 67.287; лента выходит из основания с 68.187
const MORSE = [0, .14, .3, .5, .62, .9, 1.02, 1.3, 1.42, 1.56, 1.8];
function p12e(ctx, t, T) { const a = assets(); if (!a) return;
  blurPlate(ctx, a.study, { cx: 1300, cy: 500, k: 1.5 }, 9); ctx.fillStyle = 'rgba(20,10,6,.25)'; ctx.fillRect(0, 0, W, H);
  const d = ctx.createLinearGradient(0, 640, 0, H); d.addColorStop(0, '#6a2a1c'); d.addColorStop(1, '#2a0e08'); ctx.fillStyle = d; ctx.fillRect(0, 640, W, H - 640); ctx.fillStyle = '#3e4a2c'; ctx.fillRect(0, 640, W, 14); ctx.fillStyle = INK; ctx.fillRect(0, 637, W, 5);
  ctx.save(); ctx.translate(-600, -60); ctx.scale(1.3, 1.3); lamp(ctx); ctx.restore(); glowSpot(ctx, 230, 760, 420, PAL.gasRGB, .35);
  const tt = T - 67.287; let press = 0; for (const m of MORSE) { const dd = tt - m; if (dd >= 0 && dd < .1) press = 1; else if (dd >= .1 && dd < .16) press = Math.max(press, 1 - (dd - .1) / .06); }
  const KEY = [1000, 900], ks = 1.25;
  tape(ctx, KEY[0] - 360 * ks + 20, KEY[1] - 30 * ks, 1.0, { u: clamp((T - 68.187) / 1.3), len: 600 });
  telegraphKey(ctx, KEY[0], KEY[1], ks, { press });
  const knob = [KEY[0] - 155 * ks, KEY[1] - (146 + 40 - 26 * press) * ks];   // верх эбонитовой кнопки (рычаг: шарнир x+145, кнопка −300 от шарнира)
  const v = { cx: 960, cy: 540, k: 1 };
  const r = person(ctx, v, T, T, { C: Cop, at: [1360, 1480], fs: 1.2, pin: 'feet', view: 'back', facing: -1, sp: '', shadow: false, seed: 2, shade: gildedShade([-1, -.6], { k: .15 }), keys: [[0, 'neutral']],
    lean: -.14, R: { k: .5, to: [1560, 1000] }, L: { k: 1, to: knob }, armK: 1.7, only: 'base' });
  armShadow(ctx, r.el, r.hl, .7, r.s, null);
  fatArms(TELEG_SLEEVE, { w: 30 })(ctx, r);
  vignette(ctx); }
// ---- П12f (68.68–71.50): лестница оперы, три громилы-силуэта, руки скрещены, тень на ступенях; наезд снизу
const OPERA = [[790, 850, .3, 1], [960, 806, .28, 1], [1130, 850, .3, -1]], CT = [thugC(), thugC(), thugC()];
function p12f(ctx, t, T) { const a = assets(); if (!a) return; const v = lerpV({ cx: 960, cy: 600, k: 1.12 }, { cx: 960, cy: 640, k: 1.4 }, sm(t, 0, 2.82));
  plate(ctx, a.opera, v);
  OPERA.forEach(([x, y, fs, f], i) => thug(ctx, v, T, { C: CT[i], at: [x, y], fs, facing: f, seed: i, sil: .97, clean: true, stepShadow: true, shade: gildedShade([-1, -.7], { k: .12 }) }));
  vignette(ctx); }
// ---- П13 (71.50–76.60): Гулд крупно у лампы, поднимает глаза в камеру на «quiet one» (73.47); стоп 0.8 с (74.25–75.05); титр «I. THE MARK» с 75.05
const V13 = { cx: 880, cy: 560, k: 1.6 };
function p13(ctx, t, T) { const up = sm(T, 74.2, 74.65);
  study(ctx, t, { v: V13, T, door: 0, note: null, br: null, g: { quillDown: true, eyes: up > .5 ? 'rest' : 'lid', look: [lerp(.2, 0, up), lerp(.75, 0, up)], tilt: -.02 * up, lean: .05 - .02 * up, blinkOff: true,
    L: { k: 1, to: [800, 830] }, R: { k: 1, to: [1000, 815] } } });
  vignette(ctx); chapterTitle(ctx, T, { at: 75.4, H: 1580 }); }   // полоса титра в нижней трети (центр y 790), лицо Гулда открыто

// ---------- план → время ----------
const black = ctx => { ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); };
export const SHOTS = [
  [0, 5.25, p1, '1'], [5.25, 8.62, p2, '2'], [8.62, 10.35, p3a, '3a'], [10.35, 11.35, p3b1, '3b-1'], [11.35, 13.08, p3b2, '3b-2'],
  [13.08, 14.20, p4a, '4-1'], [14.20, 16.40, p4b, '4-2'], [16.40, 19.50, p5, '5'], [19.50, 27.30, p6, '6'], [27.30, 29.62, p7a, '7a'], [29.62, 33.30, p7b, '7b'],
  [33.30, 34.55, p8a, '8-1'], [34.55, 37.397, p8b, '8-2'], [37.397, 37.797, black, 'black'], [37.797, 42.30, p9, '9'], [42.30, 45.12, p10, '10'], [45.12, 51.80, p11, '11'],
  [51.80, 54.30, p12a1, '12a-1'], [54.30, 60.0, p12a2, '12a-2'], [60.0, 63.43, p12b, '12b'], [63.43, 65.35, p12c, '12c'], [65.35, 67.23, p12d, '12d'],
  [67.23, 69.62, p12e, '12e'], [69.62, 71.76, p12f, '12f'], [71.76, 77.18, p13, '13'],
];
const _def = {
  fps: 30, size: [W, H], options: { vig: '1' },
  setup(stage, opt) {
    return { duration: 77.18, cues: SHOTS.map(s => s[0]).slice(1), scenes: SHOTS.map(([from, to, fn, id]) => ({ id: 's' + id, from, to, look: { bloom: 0, dof: false, fogDensity: 0, vignette: 0, bg: 0x000000 },
      over: (t, f) => { const c = f.ctx; c.save(); fn(c, t - from, t); c.restore(); if (fn !== black) { c.save(); reenactment(c, t); c.restore(); } } })) };
  },
};

// ---- stage_C: экспорт внутренностей сцены 1 (копия ../../scene1/film/film.js; сам файл сцены 1 не правится) ----
export { PAL, TAU, sm, lerpV, view, talk, inW, vignette, IM, assets, blurPlate, BOARD, CLOCK, dust, rnd, CROWD, crowdLayer, waveStd, sheaf, money, stepFisk, drawFisk, shoutM, goldRoom, FISK,
  doorGlass, DOOR_CROWD, lamp, note, study, STUDY_WIDE, V6, grantRoom, GRANT, deskBg, walkLegs, p1, p3a, p4a, p4b, p11, p12e, p12f, p13, V13, Cop, Cclerk, Cg, Cb, GSEAT, BROKER, LAMP, Cf };
