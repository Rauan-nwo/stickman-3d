// L007 stage_B/common.js — общие построители кадров группы B (биты 6–9). Скопировано из ../../scene1/film/film.js (зал, кабинет Гулда, кабинет Гранта —
// попиксельно те же настройки, чтобы повторы кадров сцены 1 совпадали) + новые локации P4/P5/P6/P9 по координатам ../assets/README.md.
// Общие файлы (chars_L7.js, props_L7.js, engine) не правятся; доработки — в ./extra.js.
import { E, clamp, lerp, talkMouth } from 'engine';
import { priceBoard, wallClock, engraving } from 'engine/templates/gilded.js';
import { W, H, toS, plate, img, ok, polyMask, masked, glowSpot, armShadow } from '../staging/common.js';
import { person } from '../chars_L2.js';
import { gould, fisk, grant, julia, gildedShade, crowdFig, cigar, quill, fatArms, fatLegs, INK, broker, BROKER_SLEEVE, walkLegs, walkHands } from '../chars_L7.js';
import { greenbacks } from '../props_L7.js';
import goldSrc from '../../style-test/plates/bg_goldroom.png';
import studySrc from '../../style-test/plates/bg_study.png';
import grantSrc from '../../style-test/plates/bg_grant.png';
import doorSrc from '../../scene1/assets/plates/bg_golddoor.png';
import erieSrc from '../assets/plates/bg_erie.png';
import corbinSrc from '../assets/plates/bg_corbin.png';
import corrSrc from '../assets/plates/bg_corridor.png';
import nightSrc from '../assets/plates/bg_goldroom_night.png';

export { polyMask, masked };
export { W, H, toS, plate, glowSpot, armShadow, person, E, clamp, lerp, priceBoard, wallClock, engraving, INK, fatArms, fatLegs, gildedShade, crowdFig, cigar, quill };
export const PAL = { gasRGB: '255,200,120', coldRGB: '200,220,240', brass: '#c8a050', brassHi: '#f0d488', oxblood: '#7a2a24', paper: '#efe2c2', sepia: '#3a2614' };
export const TAU = Math.PI * 2;
export const sm = (t, a, b) => E.inOutSine(clamp((t - a) / (b - a)));
export const lerpV = (a, b, u) => ({ cx: lerp(a.cx, b.cx, u), cy: lerp(a.cy, b.cy, u), k: Math.exp(lerp(Math.log(a.k), Math.log(b.k), u)) });
export const view = (ctx, v) => { ctx.translate(W / 2 - v.cx * v.k, H / 2 - v.cy * v.k); ctx.scale(v.k, v.k); };
const TALK = ['open', 'O', 'open', 'flat', 'open', 'O'];
export const talk = (t, seed = 0) => talkMouth(t, TALK, seed).mouth.replace(/^teeth.*/, 'open').replace(/^smile.*/, 'open');
export const inW = (T, a, b) => T >= a && T <= b;
export function vignette(ctx, k = .34, rgb = '30,14,6') { const g = ctx.createRadialGradient(W / 2, H / 2, H * .42, W / 2, H / 2, H * 1.05); g.addColorStop(0, `rgba(${rgb},0)`); g.addColorStop(1, `rgba(${rgb},${k})`); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
export const shoutM = t => (Math.sin(t * 6) > -.3 ? 'shoutB' : 'shout');
// плашка «reenactment» (как в сцене 1: x 104, низ кадра) — окна REEN = [[s, e], ...]
export function reenactment(ctx, T, REEN) { let a = 0; for (const [s, e] of REEN) a = Math.max(a, clamp((T - s) / .3) * clamp((e - T) / .25)); if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = a; ctx.font = 'italic bold 30px Georgia, serif'; const cap = 'reenactment', tw = ctx.measureText(cap).width;
  const bx = 104, by = H - 64 - 52; ctx.fillStyle = 'rgba(239,226,194,.94)'; ctx.fillRect(bx, by, tw + 44, 52); ctx.lineWidth = 3; ctx.strokeStyle = PAL.sepia; ctx.strokeRect(bx, by, tw + 44, 52);
  ctx.lineWidth = 1.5; ctx.strokeRect(bx + 5, by + 5, tw + 34, 42); ctx.fillStyle = PAL.sepia; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'; ctx.fillText(cap, bx + 22, by + 36); ctx.restore(); }
// титр даты/места — как в сцене 1 (x 104, y 962, h 56), левый нижний угол
export function datePlate(ctx, T, text, at, out) { const a = clamp((T - at) / .3) * clamp((out - T) / .3); if (a <= 0) return; ctx.save(); ctx.globalAlpha = a;
  ctx.font = 'bold 30px Georgia, serif'; const tw = ctx.measureText(text).width, x = 104, y = 962, h = 56; ctx.fillStyle = 'rgba(20,12,8,.82)'; ctx.fillRect(x, y - h / 2, tw + 56, h);
  ctx.lineWidth = 3; ctx.strokeStyle = PAL.brass; ctx.strokeRect(x, y - h / 2, tw + 56, h); ctx.fillStyle = '#f4e6c0'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText(text, x + 28, y + 2); ctx.restore(); }

// ---------- плейты и маски ----------
const IM = { gold: img(goldSrc), study: img(studySrc), grant: img(grantSrc), door: img(doorSrc), erie: img(erieSrc), corbin: img(corbinSrc), corr: img(corrSrc), night: img(nightSrc) };
const STUDY_DESK = [[150, 752], [1912, 752], [1920, 760], [1920, 1080], [140, 1080], [140, 790]];
const GRANT_DESK = [[60, 672], [890, 672], [890, 1040], [60, 1040]];
export const ERIE_DESK = [[440, 690], [1268, 690], [1268, 978], [440, 978]];
let A = null;
export function assets() { if (A) return A; if (!Object.values(IM).every(ok)) return null;
  return (A = { ...IM, studyDesk: masked(IM.study, polyMask([STUDY_DESK])), grantDesk: masked(IM.grant, polyMask([GRANT_DESK])), erieDesk: masked(IM.erie, polyMask([ERIE_DESK])) }); }
export const blurPlate = (ctx, im, v, px) => { ctx.save(); ctx.filter = `blur(${px}px)`; plate(ctx, im, v); ctx.restore(); };

// ===================== Gold Room (из сцены 1) =====================
export const BOARD = { x: 684, y: 312, w: 558, h: 228 }, CLOCK = { x: 1426, y: 410, r: 62 };
const DUST = Array.from({ length: 70 }, (_, i) => { const r = n => ((Math.sin(i * 12.9898 + n * 78.233) * 43758.5453) % 1 + 1) % 1; return { x: 220 + r(1) * 560, y: 300 + r(2) * 520, ph: r(3) * TAU, sp: .3 + r(4) * .5, s: 1.5 + r(5) * 2.5 }; });
export function dust(ctx, t, k = 1) { ctx.save(); ctx.globalCompositeOperation = 'screen';
  for (const d of DUST) { const x = d.x + Math.sin(t * .25 * d.sp + d.ph) * 22 + t * 6 * d.sp, y = d.y + Math.cos(t * .2 * d.sp + d.ph) * 14 - t * 3 * d.sp;
    const inBeam = clamp(1 - Math.abs((x - 240) - (y - 300) * .62 - 220) / 260); if (inBeam <= 0) continue;
    ctx.fillStyle = `rgba(255,236,190,${.55 * inBeam * k})`; ctx.beginPath(); ctx.arc(x, y, d.s, 0, TAU); ctx.fill(); }
  ctx.restore(); }
export const rnd = (i, n) => ((Math.sin(i * 91.7 + n * 47.3) * 43758.5453) % 1 + 1) % 1;
const HATS3 = ['top', 'bowler', 'top', 'none', 'bowler', 'top'];
const inRail = (x, y) => ((x - 960) / 280) ** 2 + ((y - 800) / 120) ** 2 < 1;
export const CROWD = [];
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
export const Cf = fisk(), FISK = { at: [1350, 1000], fs: .46 };
export function crowdLayer(ctx, v, t, cr, pred) { ctx.save(); view(ctx, v);
  for (const c of CROWD) if (pred(c) && (!cr.keep || cr.keep(c))) {
    const arm = cr.wave ? cr.wave(c, t) : 0, sway = Math.sin(t * (1.1 + rnd(c.i, 13) * .6) + c.i) * .025, back = cr.back ? cr.back(c, t) : 0, dx = cr.dx ? cr.dx(c, t) : 0;
    crowdFig(ctx, c.x + dx + Math.sin(t * .8 + c.i * 2) * 5, c.y, c.s, { ...c, prof: back > .5 ? 0 : c.prof, arm: arm * (1 - back), lean: sway, rim: 'rgba(255,214,150,.5)', shout: cr.shout ? cr.shout(c, t) : 0 }); }
  ctx.restore(); }
export const waveStd = (c, t) => { const ph = t * (c.lazy ? 1.4 : 2.4) + c.i * 1.7; return clamp(Math.sin(ph) * .9 + .2) * (c.lazy ? .7 : 1); };
export const sheaf = (n = 4, shake = 0) => (ctx, P, s) => { ctx.save(); ctx.translate(P[0], P[1] - 30 * s); ctx.rotate(-.2 + shake); ctx.scale(s, s); ctx.lineJoin = 'round';
  for (let k = n - 1; k >= 0; k--) { ctx.save(); ctx.rotate((k - n / 2) * .09); ctx.fillStyle = k % 2 ? '#e6dabc' : '#f2e8cc'; ctx.fillRect(-26, -78, 56, 74); ctx.lineWidth = 3.5; ctx.strokeStyle = INK; ctx.strokeRect(-26, -78, 56, 74);
    ctx.fillStyle = 'rgba(60,40,20,.45)'; for (let j = 0; j < 4; j++) ctx.fillRect(-18, -66 + j * 14, 36 - (j % 2) * 12, 4); ctx.restore(); }
  ctx.restore(); };
export const money = (shake = 0) => (ctx, P, s) => { ctx.save(); ctx.translate(P[0], P[1]); ctx.rotate(shake); greenbacks(ctx, 0, -40 * s, .34 * s, { n: 8, fan: .5 }); ctx.restore(); };
export function stepFisk(ctx, v, at = FISK.at) { ctx.save(); view(ctx, v);
  ctx.beginPath(); ctx.roundRect(at[0] - 120, at[1] - 10, 240, 40, 8); ctx.fillStyle = '#7a3a24'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke();
  ctx.fillStyle = '#9a5634'; ctx.fillRect(at[0] - 114, at[1] - 6, 228, 8); ctx.restore(); }
// Фиск стоя: f = { mouth, eyes, brows, look, L, R, lean, held, heldL, at, fs, view, facing, step }
export function drawFisk(ctx, v, t, f) { const at = f.at || FISK.at, fs = f.fs || FISK.fs, facing = f.facing ?? -1;
  const rf = person(ctx, v, t, t, { C: Cf, at, fs, pin: 'feet', view: f.view || 'threeQuarter', facing, sp: '', shadow: true, light: [-1, -.6], seed: 4,
    shade: gildedShade([-1, -.6]), keys: [[0, 'neutral']], mouth: f.mouth || 'flat', eyes: f.eyes, brows: f.brows, blinkOff: true, look: f.look || [-.6, 0], L: f.L, R: f.R, lean: f.lean || 0, tilt: f.tilt || 0, turn: f.turn || 0, only: 'base' });
  fatArms('#6a4a70', { w: 30, held: f.held ? 1 : f.heldL ? 0 : undefined, heldDraw: f.held || f.heldL })(ctx, rf);
  fatLegs(ctx, toS(v, at), fs * 1.04 * v.k, { col: '#3a2a3e', shoe: '#1a1012', facing, w: 46, back: f.view === 'back' });
  return rf; }
// общий кадр зала: o = { T, board: {v, was, at, half, word, glow}, clock, fiskF, cr, stepAt, extraMid(ctx) — между задним и передним рядом толпы (в координатах плейта) }
export function goldRoom(ctx, t, v, o) {
  const a = assets(); if (!a) return;
  plate(ctx, a.gold, v);
  ctx.save(); view(ctx, v);
  const B = o.board; if (B) { const gl = B.glow ?? (B.at != null ? Math.max(0, 1 - (o.T - B.at) / 1.2) * (o.T >= B.at ? 1 : 0) : 0);
    priceBoard(ctx, BOARD.x, BOARD.y, BOARD.w, BOARD.h, o.T, { value: B.v, was: B.was, changedAt: B.at, flip: .4, label: 'GOLD', sub: 'premium on the greenback', glow: gl });
    if (B.half) half(ctx, BOARD, B.v, B.halfA ?? 1);
    if (B.blur) { ctx.save(); ctx.filter = 'blur(5px)'; ctx.fillStyle = 'rgba(40,52,46,1)'; ctx.fillRect(BOARD.x + 30, BOARD.y + BOARD.h * .36, BOARD.w - 60, BOARD.h * .5); ctx.restore(); } }
  if (o.clock != null) wallClock(ctx, CLOCK.x, CLOCK.y, CLOCK.r, o.clock);
  dust(ctx, o.T, o.dustK ?? 1);
  for (const [x, y] of [[300, 120], [960, 150], [1660, 120]]) glowSpot(ctx, x, y, 220, PAL.gasRGB, .1 + .02 * Math.sin(TAU * .3 * o.T + x));
  ctx.restore();
  crowdLayer(ctx, v, o.T, o.cr || {}, c => c.y < 900);
  if (o.extraMid) { ctx.save(); view(ctx, v); o.extraMid(ctx); ctx.restore(); }
  if (o.fiskF) { if (o.fiskF.step !== false) stepFisk(ctx, v, o.fiskF.at); drawFisk(ctx, v, o.T, o.fiskF); }
  if (o.extraFront) o.extraFront(ctx);
  crowdLayer(ctx, v, o.T, o.cr || {}, c => c.y >= 900);
}
// «½» рядом с целым числом на табло (priceBoard рисует только целое)
export function half(ctx, B, val, a = 1) { const fs = Math.round(B.h * .5); ctx.save(); ctx.globalAlpha = a; ctx.font = `bold ${fs}px Georgia, serif`; const w = ctx.measureText(String(Math.floor(val))).width;
  ctx.font = `bold ${Math.round(fs * .5)}px Georgia, serif`; ctx.fillStyle = '#f4e6c0'; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'; ctx.fillText('½', B.x + B.w / 2 + w / 2 + 4, B.y + B.h * .78); ctx.restore(); }
export const fiskShout = (T, up = 1) => ({ mouth: shoutM(T), eyes: 'wide', brows: [30, -.05], look: [-.6, -.3 * up],
  L: { k: .6 + .4 * up, to: [lerp(1250, 1170, up), lerp(860, 640, up)] }, R: { k: 1, to: [1420, 780 + 30 * Math.sin(T * 5)] }, lean: -.08 * up - .03 + .015 * Math.sin(T * 7) * up });

// дверь с матовым стеклом (bg_golddoor): свет за стеклом (k 0..1), силуэт сидящего
export function doorGlass(ctx, T, k = 1, sil = 1) {
  ctx.save(); ctx.beginPath(); ctx.roundRect(850, 230, 224, 294, 16); ctx.clip();
  if (k > 0) { const g = ctx.createRadialGradient(1010, 360, 10, 1010, 360, 220); g.addColorStop(0, `rgba(255,214,140,${(.75 + .04 * Math.sin(TAU * .3 * T)) * k})`); g.addColorStop(1, `rgba(200,140,80,${.25 * k})`);
    ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = g; ctx.fillRect(850, 230, 224, 294); ctx.globalCompositeOperation = 'source-over'; }
  if (k < 1) { ctx.fillStyle = `rgba(20,14,12,${.55 * (1 - k)})`; ctx.fillRect(850, 230, 224, 294); }
  if (sil > 0) { ctx.filter = 'blur(7px)'; ctx.fillStyle = `rgba(40,22,14,${.78 * sil * (.4 + .6 * k)})`;
    ctx.beginPath(); ctx.ellipse(930, 372, 42, 48, 0, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.ellipse(938, 420, 34, 30, 0, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.moveTo(850, 540); ctx.quadraticCurveTo(862, 440, 930, 436); ctx.quadraticCurveTo(1000, 440, 1012, 540); ctx.closePath(); ctx.fill(); }
  ctx.restore(); }
export function golddoor(ctx, T, v, o = {}) { const a = assets(); if (!a) return; plate(ctx, a.door, v); ctx.save(); view(ctx, v); doorGlass(ctx, T, o.light ?? 1, o.sil ?? 1); ctx.restore(); }

// ===================== кабинет Гулда (из сцены 1) =====================
export const Cg = gould(), GSEAT = [905, 862], GFS = 1.0, Cb = broker(), BROKER = { at: [1225, 940], fs: .78 };
export const LAMP = [640, 812];
export function lamp(ctx) { ctx.save(); ctx.translate(LAMP[0], LAMP[1]); ctx.lineJoin = 'round';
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
// записка (сложенный лист) в плейт-координатах
export function noteFold(ctx, x, y, s = 1, rot = -.05, word = '') { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  ctx.fillStyle = 'rgba(30,12,6,.35)'; ctx.fillRect(-94, 6, 200, 60); ctx.beginPath(); ctx.rect(-100, 0, 200, 56); ctx.fillStyle = PAL.paper; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke();
  if (word) { ctx.font = 'bold 34px Georgia, serif'; ctx.fillStyle = '#2a1a10'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(word, 0, 30); }
  else { ctx.strokeStyle = 'rgba(58,38,20,.6)'; ctx.lineWidth = 3; for (let i = 0; i < 2; i++) { ctx.beginPath(); ctx.moveTo(-80, 18 + i * 16); ctx.lineTo(-80 + 150 - i * 40, 18 + i * 16); ctx.stroke(); } }
  ctx.restore(); }
// st = { v, T, g, br, door, note, desk(ctx) — предметы на столе (плейт-коорд., после маски), wall(ctx) — на стене (до героя), over(ctx) — поверх всего (экран) }
export function study(ctx, t, st) {
  const a = assets(); if (!a) return; const v = st.v, T = st.T;
  const fl = 1 + .03 * Math.sin(TAU * .3 * T);
  plate(ctx, a.study, v);
  ctx.save(); view(ctx, v);
  ctx.globalCompositeOperation = 'multiply'; const sh = ctx.createLinearGradient(700, 0, 1600, 0); sh.addColorStop(0, 'rgba(255,255,255,1)'); sh.addColorStop(1, 'rgba(120,84,60,1)'); ctx.fillStyle = sh; ctx.beginPath(); ctx.moveTo(700, 752); ctx.lineTo(1920, 752); ctx.lineTo(1920, 1080); ctx.lineTo(700, 1080); ctx.closePath(); ctx.fill(); ctx.globalCompositeOperation = 'source-over';
  const gap = [[18, 912], [196, 910], [196, 926], [18, 932]];
  ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = 'rgba(255,214,140,.95)'; ctx.beginPath(); gap.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); ctx.fill();
  const sp = ctx.createLinearGradient(0, 926, 0, 1060); sp.addColorStop(0, 'rgba(255,200,120,.5)'); sp.addColorStop(1, 'rgba(255,200,120,0)'); ctx.fillStyle = sp; ctx.beginPath(); ctx.moveTo(18, 930); ctx.lineTo(196, 926); ctx.lineTo(250, 1060); ctx.lineTo(0, 1060); ctx.closePath(); ctx.fill(); ctx.restore();
  if (st.door) { ctx.save(); ctx.beginPath(); ctx.rect(18, 900, 178, 160); ctx.clip(); ctx.fillStyle = 'rgba(18,8,4,.92)';
    for (const [x0, k] of [[40, 0], [120, 1]]) { const run = st.doorRun ? Math.sin(T * 5 + k * 2) * 40 : 0, shift = (1 - st.door) * 260 * (k ? 1 : .7) + run; for (const fx of [0, 34]) { ctx.beginPath(); ctx.roundRect(x0 + fx + shift + Math.sin(T * 1.3 + k) * 2, 909, 26, 22, 4); ctx.fill(); }
      const g = ctx.createLinearGradient(0, 930, 0, 1060); g.addColorStop(0, 'rgba(18,8,4,.6)'); g.addColorStop(1, 'rgba(18,8,4,0)'); ctx.fillStyle = g;
      ctx.beginPath(); ctx.moveTo(x0 + shift, 930); ctx.lineTo(x0 + shift + 60, 930); ctx.lineTo(x0 + shift + 90, 1060); ctx.lineTo(x0 + shift + 10, 1060); ctx.closePath(); ctx.fill(); ctx.fillStyle = 'rgba(18,8,4,.92)'; }
    ctx.restore(); }
  if (st.wall) st.wall(ctx);
  ctx.beginPath(); ctx.roundRect(GSEAT[0] - 150, 520, 300, 360, 50); ctx.fillStyle = PAL.oxblood; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
  ctx.beginPath(); ctx.roundRect(GSEAT[0] - 128, 542, 256, 330, 36); ctx.fillStyle = '#5a1e1a'; ctx.fill();
  for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) { ctx.beginPath(); ctx.arc(GSEAT[0] - 70 + i * 70, 600 + j * 60, 5, 0, TAU); ctx.fillStyle = '#c8a050'; ctx.fill(); }
  ctx.restore();
  const L0 = toS(v, [640, 682]); glowSpot(ctx, L0[0], L0[1], 460 * v.k, PAL.gasRGB, .3 * fl);
  let rb = null;
  const drawBr = () => { const bat = st.br.at || BROKER.at, bfs = st.br.fs || BROKER.fs;
    rb = person(ctx, v, T, T, { C: Cb, at: bat, fs: bfs, pin: 'feet', view: st.br.view || 'side', facing: st.br.facing ?? -1, sp: '', shadow: false, seed: 5, blinkOff: false, shade: gildedShade([-1, -.4], { k: .15 }),
      keys: [[0, 'neutral']], mouth: st.br.mouth || 'flat', eyes: st.br.eyes, brows: st.br.brows, look: st.br.look || [-.8, .3], lean: st.br.lean ?? -.3, L: st.br.L, R: st.br.R, armK: st.br.armK || 1.3, only: 'base' });
    if (!st.br.front) fatLegs(ctx, toS(v, bat), bfs * (Cb.spec.tallK || 1) * v.k, { col: '#3a322a', shoe: '#1a1210', facing: st.br.facing ?? -1, w: 42 }); };
  if (st.br && !st.br.front) drawBr();
  const g = st.g;
  const r = person(ctx, v, T, T, { C: Cg, at: GSEAT, fs: GFS, pin: 'seat', view: 'threeQuarter', facing: 1, sp: '', shadow: false, seed: 6, shade: gildedShade([-1, -.25], { k: .12 }), blinkOff: !!g.blinkOff,
    keys: [[0, 'neutral']], mouth: g.mouth || 'flat', eyes: g.eyes, brows: g.brows, look: g.look || [.2, .75], L: g.L, R: g.R, tilt: g.tilt || 0, lean: g.lean ?? .05, turn: g.turn || 0, only: 'base' });
  plate(ctx, a.studyDesk, v);
  ctx.save(); view(ctx, v);
  if (st.note && st.note !== 'broker') noteFold(ctx, st.note.x, st.note.y, st.note.s || 1, st.note.rot ?? -.05, st.note.word || '');
  if (g.quillDown) { ctx.save(); ctx.translate(1160, 800); ctx.rotate(1.25); quill(1)(ctx, [0, 0], 1); ctx.restore(); }
  if (st.desk) st.desk(ctx);
  ctx.save(); ctx.globalCompositeOperation = 'screen'; const pool = ctx.createRadialGradient(640, 815, 10, 640, 815, 380); pool.addColorStop(0, 'rgba(255,190,110,.6)'); pool.addColorStop(1, 'rgba(255,190,110,0)');
  ctx.fillStyle = pool; ctx.beginPath(); ctx.rect(200, 752, 900, 160); ctx.clip(); ctx.beginPath(); ctx.ellipse(640, 815, 380, 80, 0, 0, TAU); ctx.fill(); ctx.restore();
  lamp(ctx);
  ctx.restore();
  const L = toS(v, [640, 682]); glowSpot(ctx, L[0], L[1], 90 * v.k, '255,240,200', .5 * fl);
  if (st.br && st.br.front) drawBr();
  armShadow(ctx, r.el, r.hl, .8, r.s, null); armShadow(ctx, r.er, r.hr, .8, r.s, null);
  if (rb) { armShadow(ctx, rb.el, rb.hl, .7, rb.s, null); armShadow(ctx, rb.er, rb.hr, .7, rb.s, null); }
  fatArms('#2a2224', { w: 28, held: g.write ? 1 : g.heldR ? 1 : g.heldL ? 0 : undefined, heldDraw: g.write ? quill(1) : g.heldR || g.heldL })(ctx, r);
  if (rb) fatArms(BROKER_SLEEVE, { w: 28, held: st.br.held ? 0 : st.note === 'broker' ? 0 : undefined, heldDraw: st.br.held || (st.note === 'broker' ? (c, P, s) => noteFold(c, P[0] - 20 * s, P[1] - 30 * s, s * .5, .6) : undefined) })(ctx, rb);
  if (st.over) st.over(ctx);
  return { r, rb };
}
export const STUDY_WIDE = { cx: 800, cy: 600, k: 1.2 };

// ===================== кабинет Гранта (из сцены 1) + Грант сидя со спины (новое) =====================
export const Cgr = grant(), Cj = julia(), GRANT = { at: [1300, 905], fs: .66 }, JSEAT = [500, 770];
// o = { grant: { puff, at, walk, look, turn, R, L, held }, julia: {...} , bout: {...}, glow }
export function grantRoom(ctx, t, T, v, o) { const a = assets(); if (!a) return;
  plate(ctx, a.grant, v);
  const s = toS(v, [1300, 420]); glowSpot(ctx, s[0], s[1], 520 * v.k, PAL.coldRGB, .16);
  if (o.wall) { ctx.save(); view(ctx, v); o.wall(ctx); ctx.restore(); }
  if (o.julia) { const rj = person(ctx, v, T, T, { C: Cj, at: JSEAT, fs: .62, pin: 'seat', view: 'threeQuarter', facing: 1, sp: '', shadow: false, seed: 9, shade: gildedShade([1, -.4], { cold: true, k: .12 }),
      keys: [[0, 'neutral']], mouth: 'flat', eyes: o.julia.eyes || 'lid', look: o.julia.look || [.3, .8], turn: o.julia.turn || 0, L: o.julia.L, R: o.julia.R, only: 'base' });
    plate(ctx, a.grantDesk, v);
    if (o.julia.desk) o.julia.desk(ctx);
    armShadow(ctx, rj.el, rj.hl, .7, rj.s, null); armShadow(ctx, rj.er, rj.hr, .7, rj.s, null);
    fatArms('#2c4a3e', { w: 28, held: o.julia.held ? 1 : undefined, heldDraw: o.julia.held })(ctx, rj); }
  if (o.grant) { const g = o.grant, at = g.at || GRANT.at, walk = g.walk != null;
    ctx.save(); view(ctx, v); ctx.globalCompositeOperation = 'multiply'; ctx.filter = 'blur(6px)'; ctx.fillStyle = 'rgba(70,60,90,.75)';
    ctx.beginPath(); ctx.moveTo(at[0] - 40, at[1]); ctx.lineTo(at[0] + 40, at[1]); ctx.lineTo(at[0] + 70, at[1] + 150); ctx.lineTo(at[0] - 10, at[1] + 160); ctx.closePath(); ctx.fill(); ctx.restore();
    const rgo = person(ctx, v, T, T, { C: Cgr, at, fs: GRANT.fs, pin: 'feet', view: g.view || 'back', facing: g.facing ?? 1, sp: '', shadow: true, light: [.4, -.4], seed: 1, shade: gildedShade([.4, -1], { cold: true, k: .15 }),
      keys: [[0, 'neutral']], tilt: .03 * Math.sin(T * .8) + (g.tilt || 0), turn: g.turn || 0, look: g.look, ...(walk ? walkHands(Cgr, g.walk, false) : {}),
      ...(walk ? {} : { R: g.R || { k: 1, to: [lerp(at[0] + 140, at[0] + 100, g.puff || 0), lerp(620, 520, g.puff || 0)] }, L: g.L || { k: .3, to: [at[0] - 80, 720] } }), ...(walk || o.noLegs ? { pose: { ...(o.pose || {}), legs: [] } } : {}), only: 'base' });
    fatArms('#2c3a58', { held: g.noCigar ? undefined : 1, w: 28, heldDraw: g.noCigar ? undefined : cigar(1, T) })(ctx, rgo);
    if (walk) walkLegs(ctx, toS(v, at), GRANT.fs * (Cgr.spec.tallK || 1) * v.k, { col: '#1c2438', ph: g.walk, facing: g.facing ?? 1, back: true });
    else fatLegs(ctx, toS(v, at), GRANT.fs * v.k, { col: '#1c2438', shoe: '#0c0e14', back: true, w: 42 }); }
  if (o.after) o.after(ctx);
}
// Грант сидит со спины у своего стола (стол кодом, на переднем плане; окно слева от него — «на месте лампы» Гулда)
export const GR_SEAT = [1180, 930];
export function grantDeskBack(ctx, v, deskY = 905) { ctx.save(); view(ctx, v);
  const g = ctx.createLinearGradient(0, deskY, 0, deskY + 200); g.addColorStop(0, '#4a2418'); g.addColorStop(1, '#1e0c08');
  ctx.beginPath(); ctx.moveTo(560, deskY); ctx.lineTo(1760, deskY); ctx.lineTo(1800, deskY + 260); ctx.lineTo(520, deskY + 260); ctx.closePath(); ctx.fillStyle = g; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
  ctx.fillStyle = '#2e4a3c'; ctx.beginPath(); ctx.moveTo(600, deskY + 4); ctx.lineTo(1720, deskY + 4); ctx.lineTo(1734, deskY + 40); ctx.lineTo(586, deskY + 40); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(200,220,240,.12)'; ctx.fillRect(600, deskY + 4, 1120, 10); ctx.restore(); }
export function grantSeated(ctx, v, T, g) {
  const r = person(ctx, v, T, T, { C: Cgr, at: g.at || GR_SEAT, fs: g.fs || .78, pin: 'seat', view: 'back', facing: g.facing ?? -1, sp: '', shadow: false, seed: 2, shade: gildedShade([-1, -.8], { cold: true, k: .12 }),
    keys: [[0, 'neutral']], armK: 1, tilt: g.tilt || 0, turn: g.turn || 0, look: g.look, L: g.L, R: g.R, only: 'base' });
  grantDeskBack(ctx, v, g.deskY);
  if (g.desk) { ctx.save(); view(ctx, v); g.desk(ctx); ctx.restore(); }
  armShadow(ctx, r.el, r.hl, .7, r.s, null); armShadow(ctx, r.er, r.hr, .7, r.s, null);
  fatArms('#2c3a58', { w: 28, held: g.noCigar ? (g.heldL ? 0 : undefined) : 1, heldDraw: g.noCigar ? g.heldL : (g.cigarDraw || cigar(1, T)) })(ctx, r);
  return r; }

// ===================== стоящий / идущий герой по суставам (как stand() в ../assets/film.js) =====================
export function stand(ctx, v, t, C, o, sleeve) { const walk = o.walk != null, side = o.view === 'side';
  const r = person(ctx, v, t, t, { pin: 'feet', sp: '', keys: [[0, 'neutral']], blinkOff: true, mouth: 'flat', shade: gildedShade([-1, -.6], { k: .15 }), ...(walk ? walkHands(C, o.walk, side) : {}), ...o, C, ...(walk || o.noLegs ? { pose: { ...(o.pose || {}), legs: [] } } : {}), only: 'base' });
  if (o.beforeArms) o.beforeArms(r);
  fatArms(sleeve, { w: o.armW || 28, held: o.held, heldDraw: o.heldDraw, skip: o.skipArm })(ctx, r);
  const F = toS(v, o.at), s = o.fs * (C.spec.tallK || 1) * v.k;
  if (o.noLegs) return r;
  if (walk) walkLegs(ctx, F, s, { col: o.legs || '#2a2228', ph: o.walk, facing: o.facing ?? 1, back: o.view === 'back', side });
  else fatLegs(ctx, F, s, { col: o.legs || '#2a2228', shoe: '#141012', facing: o.facing ?? 1, back: o.view === 'back', w: 42 });
  return r; }
// сидящий (корпус → маска стола/кресла → предметы → тень → руки)
export function seated(ctx, v, t, C, o, sleeve, mask) {
  const r = person(ctx, v, t, t, { pin: 'seat', sp: '', keys: [[0, 'neutral']], blinkOff: true, mouth: 'flat', shade: gildedShade([-1, -.6], { k: .15 }), ...o, C, only: 'base' });
  if (mask) mask(ctx);
  armShadow(ctx, r.el, r.hl, .7, r.s, null); armShadow(ctx, r.er, r.hr, .7, r.s, null);
  fatArms(sleeve, { w: o.armW || 28, held: o.held, heldDraw: o.heldDraw })(ctx, r);
  return r; }

// ---------- общий фон «стол крупно» (код) ----------
export function deskBg(ctx, y, cold = false) { const g = ctx.createLinearGradient(0, 0, 0, y); g.addColorStop(0, cold ? '#2a2c34' : '#2a140c'); g.addColorStop(1, cold ? '#3e3a40' : '#4a2216'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, y);
  for (let x = 60; x < W; x += 320) { ctx.fillStyle = 'rgba(0,0,0,.18)'; ctx.fillRect(x, 0, 8, y); }
  const d = ctx.createLinearGradient(0, y, 0, H); d.addColorStop(0, cold ? '#4a3a34' : '#6a2a1c'); d.addColorStop(1, cold ? '#1e1a1c' : '#2a0e08'); ctx.fillStyle = d; ctx.fillRect(0, y, W, H - y);
  ctx.save(); for (let i = 0; i < 46; i++) { const yy = y + 20 + i * ((H - y) / 46); ctx.strokeStyle = `rgba(${cold ? '0,0,10' : '20,6,2'},${.12 + .1 * Math.sin(i * 2.3)})`; ctx.lineWidth = 2 + (i % 3); ctx.beginPath(); ctx.moveTo(0, yy); for (let x = 0; x <= W; x += 120) ctx.lineTo(x, yy + Math.sin(x * .004 + i) * 6); ctx.stroke(); } ctx.restore();
  ctx.save(); const bz = ctx.createLinearGradient(0, y + 60, 0, H); bz.addColorStop(0, cold ? '#2a4236' : '#2e4a2c'); bz.addColorStop(1, cold ? '#16241c' : '#1a2a18'); ctx.fillStyle = bz; ctx.beginPath(); ctx.roundRect(300, y + 80, 1320, H - y + 40, 18); ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = '#c8a050'; ctx.stroke();
  for (let i = 0; i < 1300; i += 9) { ctx.fillStyle = 'rgba(0,0,0,.05)'; ctx.fillRect(310 + i, y + 90, 3, H - y); } ctx.restore();
  ctx.fillStyle = cold ? '#2e4a3c' : '#3e4a2c'; ctx.fillRect(0, y, W, 16); ctx.fillStyle = INK; ctx.fillRect(0, y - 3, W, 5); }
export const black = ctx => { ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); };

// ---------- гравюра «как мы представляем»: bg(ctx) и fig(ctx) — в координатах кадра 1920×1080 ----------
export function gravure(ctx, t, o, bg, fig) {
  engraving(ctx, t, { zoom: o.zoom ?? .86, k: 1, title: o.title || 'As We Imagine It', dateline: o.dateline || '', right: o.right || 'as we imagine it', caption: o.caption ?? 'as we imagine it', capAt: o.capAt ?? 0,
    figures: fig ? (x, w, h) => { x.scale(w / W, h / H); fig(x); } : undefined },
    (x, w, h) => { x.scale(w / W, h / H); bg(x); }); }

// ---------- сборка фильма ----------
export function film(SHOTS, duration, REEN, after) {
  return { fps: 30, size: [W, H], options: {},
    setup() { return { duration, cues: SHOTS.map(s => s[0]).slice(1), scenes: SHOTS.map(([from, to, fn, id]) => ({ id: 's' + id, from, to, look: { bloom: 0, dof: false, fogDensity: 0, vignette: 0, bg: 0x000000 },
      over: (t, f) => { const c = f.ctx; if (!assets()) return; c.save(); fn(c, t - from, t); c.restore(); c.save(); reenactment(c, t, REEN); c.restore(); if (after) { c.save(); after(c, t); c.restore(); } } })) }; } }; }
export { IM };
import { bigKey } from '../props_L7.js';
export const bigKeyDraw = (ctx, x, y, w) => bigKey(ctx, x, y, .35, { rot: -.6 + w });
