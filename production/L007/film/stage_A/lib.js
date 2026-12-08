// L007 stage_A/lib.js — общие помощники группы A (биты 2–5). Скопированы из ../../scene1/film/film.js (кабинет, Gold Room, кабинет Гранта, салон)
// и ../assets/film.js (stand), чтобы не трогать общие файлы. Плейт-координаты — из ../assets/README.md.
import { E, clamp, lerp, talkMouth } from 'engine';
import { priceBoard, wallClock, engraving } from 'engine/templates/gilded.js';
import { W, H, toS, plate, img, ok, polyMask, masked, glowSpot, armShadow } from '../staging/common.js';
import { person } from '../chars_L2.js';
import * as CH from '../chars_L7.js';
import * as PR from '../props_L7.js';
import goldSrc from '../../style-test/plates/bg_goldroom.png';
import studySrc from '../../style-test/plates/bg_study.png';
import salonSrc from '../../style-test/plates/bg_salon.png';
import grantSrc from '../../style-test/plates/bg_grant.png';
import doorSrc from '../../scene1/assets/plates/bg_golddoor.png';
import sdoorSrc from '../../scene1/assets/plates/bg_studydoor.png';
import farmSrc from '../../scene1/assets/plates/bg_farm.png';
import operaSrc from '../../scene1/assets/plates/bg_opera.png';
import sTannery from '../assets/plates/bg_tannery.png';
import sPier from '../assets/plates/bg_pier.png';
import sLegis from '../assets/plates/bg_legislature.png';
import sErie from '../assets/plates/bg_erie.png';
import sCorbin from '../assets/plates/bg_corbin.png';
import sSub from '../assets/plates/bg_subtreasury.png';
import sSalonR from '../assets/plates/bg_salon_reverse.png';

export { masked, polyMask, img, ok };
export { E, clamp, lerp, priceBoard, wallClock, engraving, W, H, toS, plate, glowSpot, armShadow, person, CH, PR };
export const { INK, SLEEVE, fatArms, fatLegs, gildedShade } = CH;
export const TAU = Math.PI * 2;
export const PAL = { gasRGB: '255,200,120', coldRGB: '200,220,240', brass: '#c8a050', brassHi: '#f0d488', oxblood: '#7a2a24', paper: '#efe2c2', sepia: '#3a2614' };
export const sm = (t, a, b) => E.inOutSine(clamp((t - a) / (b - a)));
export const V = (cx, cy, k) => ({ cx, cy, k });
export const lerpV = (a, b, u) => ({ cx: lerp(a.cx, b.cx, u), cy: lerp(a.cy, b.cy, u), k: Math.exp(lerp(Math.log(a.k), Math.log(b.k), u)) });
export const cam = (T, a, b, v0, v1, ez = E.inOutSine) => lerpV(v0, v1, ez(clamp((T - a) / (b - a))));
export const view = (ctx, v) => { ctx.translate(W / 2 - v.cx * v.k, H / 2 - v.cy * v.k); ctx.scale(v.k, v.k); };
const TALK = ['open', 'O', 'open', 'flat', 'open', 'O'];
export const talk = (t, seed = 0) => talkMouth(t, TALK, seed).mouth.replace(/^teeth.*/, 'open').replace(/^smile.*/, 'open');
export const shoutM = t => (Math.sin(t * 6) > -.3 ? 'shoutB' : 'shout');
export const inW = (T, a, b) => T >= a && T <= b;
export const mouthIn = (T, w, seed = 0) => (w && inW(T, w[0], w[1]) ? talk(T, seed) : 'flat');
export const ramp = (T, a, d = .35) => clamp((T - a) / d);
export function vignette(ctx, k = .34, rgb = '30,14,6') { const g = ctx.createRadialGradient(W / 2, H / 2, H * .42, W / 2, H / 2, H * 1.05); g.addColorStop(0, `rgba(${rgb},0)`); g.addColorStop(1, `rgba(${rgb},${k})`); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
export function flash(ctx, a, rgb = '255,244,220') { if (a <= 0) return; ctx.fillStyle = `rgba(${rgb},${clamp(a)})`; ctx.fillRect(0, 0, W, H); }
// камера-«толчок»: сдвиг на 0.25 с после удара
export function thud(ctx, T, times, amp = 12) { for (const a of times) { const d = T - a; if (d >= 0 && d < .25) { const k = (1 - d / .25) * amp; ctx.translate(Math.sin(d * 90) * k, Math.cos(d * 70) * k * .6); } } }
// наезд кадра целиком (для досок и кодовых фонов)
export function zoomAll(ctx, z, cx = W / 2, cy = H / 2) { ctx.translate(cx, cy); ctx.scale(z, z); ctx.translate(-cx, -cy); }

// плашка «reenactment» слева внизу (как сцена 1)
export function reenactment(ctx, T, wins) { let a = 0; for (const [s, e] of wins) a = Math.max(a, clamp((T - s) / .3) * clamp((e - T) / .25)); if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = a; ctx.font = 'italic bold 30px Georgia, serif'; const cap = 'reenactment', tw = ctx.measureText(cap).width;
  const bx = 104, by = H - 64 - 52; ctx.fillStyle = 'rgba(239,226,194,.94)'; ctx.fillRect(bx, by, tw + 44, 52); ctx.lineWidth = 3; ctx.strokeStyle = PAL.sepia; ctx.strokeRect(bx, by, tw + 44, 52);
  ctx.lineWidth = 1.5; ctx.strokeRect(bx + 5, by + 5, tw + 34, 42); ctx.fillStyle = PAL.sepia; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'; ctx.fillText(cap, bx + 22, by + 36); ctx.restore(); }
// плашки дат и имён — левый нижний угол (как сцена 1)
export const cap = (ctx, T, text, at, out = 99) => PR.dateTitle(ctx, T, { text, at, out, x: 104, y: 962, h: 56 });
// имя героя — над плашкой даты (если они совпадают по времени), тот же стиль
export const nameCap = (ctx, T, text, at, out = 99) => PR.dateTitle(ctx, T, { text, at, out, x: 104, y: 962, h: 56 });

// ---------- плейты ----------
export const IM = { gold: img(goldSrc), study: img(studySrc), salon: img(salonSrc), grant: img(grantSrc), door: img(doorSrc), sdoor: img(sdoorSrc), farm: img(farmSrc), opera: img(operaSrc),
  tannery: img(sTannery), pier: img(sPier), legis: img(sLegis), erie: img(sErie), corbin: img(sCorbin), sub: img(sSub), salonR: img(sSalonR) };
const STUDY_DESK = [[150, 752], [1912, 752], [1920, 760], [1920, 1080], [140, 1080], [140, 790]];
const SALON_TABLE = [[0, 794], [1920, 794], [1920, 1080], [0, 1080]];
const GRANT_DESK = [[60, 672], [890, 672], [890, 1040], [60, 1040]];
export const TABLE_SALONR = [[420, 748], [1240, 748], [1910, 1080], [20, 1080]];
const SUB_DESK = [[120, 690], [860, 690], [860, 1010], [120, 1010]];
const ERIE_DESK = [[440, 690], [1280, 690], [1280, 1030], [440, 1030]];
let A = null;
export function assets() { if (A) return A; if (!Object.values(IM).every(ok)) return null;
  return (A = { ...IM, studyDesk: masked(IM.study, polyMask([STUDY_DESK])), salonTable: masked(IM.salon, polyMask([SALON_TABLE])), grantDesk: masked(IM.grant, polyMask([GRANT_DESK])),
    salonRTable: masked(IM.salonR, polyMask([TABLE_SALONR])), subDesk: masked(IM.sub, polyMask([SUB_DESK])), erieDesk: masked(IM.erie, polyMask([ERIE_DESK])) }); }
export const bg = (ctx, k, v) => { const a = assets(); if (a) plate(ctx, a[k], v); };
export const blurBg = (ctx, k, v, px) => { ctx.save(); ctx.filter = `blur(${px}px)`; bg(ctx, k, v); ctx.restore(); };

// стоящий/идущий герой: person(base) → fatArms → брюки/юбка (из ../assets/film.js); o.walk — фаза шага
export function stand(ctx, v, t, C, o, sleeve) { o = Object.fromEntries(Object.entries(o).filter(([, x]) => x !== undefined)); const walk = o.walk != null, side = o.view === 'side';
  const r = person(ctx, v, t, t, { pin: 'feet', sp: '', keys: [[0, 'neutral']], blinkOff: true, mouth: 'flat', shade: gildedShade([-1, -.6], { k: .15 }), ...(walk ? CH.walkHands(C, o.walk, side) : {}), ...o, C, ...(walk || o.legs === false ? { pose: { ...(o.pose || {}), legs: [] } } : {}), only: 'base' });
  if (o.preArms) o.preArms(r);
  fatArms(sleeve, { w: o.armW || 28, held: o.held, heldDraw: o.heldDraw })(ctx, r);
  const F = toS(v, o.at), s = o.fs * (C.spec.tallK || 1) * v.k;
  if (o.skirt) CH.farmSkirt(ctx, F, s, { col: o.legs || '#3e4a58' });
  else if (walk) CH.walkLegs(ctx, F, s, { col: o.legs || '#2a2228', ph: o.walk, facing: o.facing ?? 1, back: o.view === 'back', side });
  else if (o.legs !== false) fatLegs(ctx, F, s, { col: o.legs || '#2a2228', shoe: '#141012', facing: o.facing ?? 1, back: o.view === 'back', w: 42 });
  return r; }
// сидящий: корпус → mask() (стол/кресло) → тень рук → руки
export function sit(ctx, v, t, C, o, sleeve, mask) {
  const r = person(ctx, v, t, t, { pin: 'seat', sp: '', keys: [[0, 'neutral']], blinkOff: true, mouth: 'flat', shadow: false, shade: gildedShade([-1, -.4], { k: .12 }), ...o, C, ...(o.seatLegs ? { pose: { legs: [] } } : {}), only: 'base' });
  if (o.seatLegs) { const L = o.seatLegs, P = toS(v, o.at), k = o.fs * v.k, f = o.facing ?? 1, F = toS(v, [o.at[0], L.floor]);
    ctx.save(); ctx.lineJoin = 'round'; for (const dx of [-26, 26]) { const hx = P[0] + dx * k, kx = hx + f * 150 * k;
      ctx.beginPath(); ctx.moveTo(hx, P[1] - 30 * k); ctx.lineTo(kx, P[1] - 30 * k); ctx.lineTo(kx, F[1] - 20 * k); ctx.lineTo(kx - f * 44 * k, F[1] - 20 * k); ctx.lineTo(kx - f * 44 * k, P[1] + 20 * k); ctx.lineTo(hx, P[1] + 20 * k); ctx.closePath();
      ctx.fillStyle = L.col || '#2a2228'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke();
      ctx.beginPath(); ctx.roundRect(kx - f * 50 * k - (f < 0 ? 40 * k : 0), F[1] - 26 * k, 90 * k, 26 * k, 8 * k); ctx.fillStyle = '#141012'; ctx.fill(); ctx.stroke(); } ctx.restore(); }
  if (mask) mask(ctx);
  armShadow(ctx, r.el, r.hl, .75, r.s, null); armShadow(ctx, r.er, r.hr, .75, r.s, null);
  fatArms(sleeve, { w: o.armW || 28, held: o.held, heldDraw: o.heldDraw })(ctx, r);
  return r; }
// рука-вставка «через плечо»: герой стоит за кадром (крупно), видна рука по суставам. hand 'L'|'R' → цель target (экранная), held — предмет
// рука-вставка: только рукав по суставам (fatArms) с манжетой и кистью, входит из-за края кадра; без фигуры героя.
// o.target — кисть (экран), o.facing −1 — рука справа, 1 — слева; o.from — точка плеча за кадром (по умолчанию из стороны), o.s — толщина (≈1.5), o.bend ±1 — куда гнётся локоть
export function handIn(ctx, t, C, sleeve, o) { const sd = (o.facing ?? -1) === -1 ? 1 : -1, tg = o.target;   // ревью S1: общая рука CH.armIn (короткое предплечье, один сгиб, вход с края)
  const S = o.from || [tg[0] + sd * (o.dx ?? 620), Math.max(H + 120, tg[1] + (o.dy ?? 560))];
  const r = CH.armIn(ctx, sleeve, tg, { from: S, bend: o.bend, s: o.s ?? 1.55, heldDraw: o.heldDraw });
  if (o.after) o.after(r); return r; }
// ---------- фоны кодом ----------
export function deskBg(ctx, y, cold = false) { const g = ctx.createLinearGradient(0, 0, 0, y); g.addColorStop(0, cold ? '#2a2c34' : '#2a140c'); g.addColorStop(1, cold ? '#3e3a40' : '#4a2216'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, y);
  for (let x = 60; x < W; x += 320) { ctx.fillStyle = 'rgba(0,0,0,.18)'; ctx.fillRect(x, 0, 8, y); }
  const d = ctx.createLinearGradient(0, y, 0, H); d.addColorStop(0, '#6a2a1c'); d.addColorStop(1, '#2a0e08'); ctx.fillStyle = d; ctx.fillRect(0, y, W, H - y);
  for (let i = 0; i < 40; i++) { const yy = y + 20 + (i * 53) % (H - y); ctx.strokeStyle = `rgba(20,6,2,${.08 + (i % 5) / 60})`; ctx.lineWidth = 2 + (i % 3); ctx.beginPath(); ctx.moveTo(0, yy); for (let x = 0; x <= W; x += 120) ctx.lineTo(x, yy + Math.sin(x * .005 + i) * 10); ctx.stroke(); }
  for (let x = 40; x < W; x += 320) { ctx.strokeStyle = 'rgba(255,220,170,.08)'; ctx.lineWidth = 3; ctx.strokeRect(x + 20, 40, 260, Math.max(0, y - 80)); ctx.strokeStyle = 'rgba(0,0,0,.25)'; ctx.strokeRect(x + 26, 46, 260, Math.max(0, y - 80)); }
  glowSpot(ctx, 500, y * .4, 700, '255,200,120', .12);
  ctx.fillStyle = '#3e4a2c'; ctx.fillRect(0, y, W, 16); ctx.fillStyle = INK; ctx.fillRect(0, y - 3, W, 5); }
// вид на стол сверху: зелёное сукно/дерево на весь кадр
export function deskTop(ctx, col = '#3e4a2c') { const g = ctx.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#6a2a18'); g.addColorStop(1, '#3a140a'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  for (let i = 0; i < 60; i++) { const y = (i * 97) % H, a = .06 + ((i * 37) % 10) / 100; ctx.strokeStyle = `rgba(20,6,2,${a})`; ctx.lineWidth = 2 + (i % 4); ctx.beginPath(); ctx.moveTo(0, y); for (let x = 0; x <= W; x += 120) ctx.lineTo(x, y + Math.sin(x * .004 + i) * 18); ctx.stroke(); }
  // кожаная вставка с тиснёной каймой
  ctx.save(); ctx.beginPath(); ctx.roundRect(150, 110, W - 300, H - 220, 10); const lg = ctx.createRadialGradient(W / 2, H / 2, 100, W / 2, H / 2, 1100); lg.addColorStop(0, col); lg.addColorStop(1, '#141a10'); ctx.fillStyle = lg; ctx.fill();
  ctx.clip(); for (let i = 0; i < 2500; i++) { const x = (i * 733) % W, y = (i * 389) % H; ctx.fillStyle = i % 2 ? 'rgba(255,255,255,.03)' : 'rgba(0,0,0,.05)'; ctx.fillRect(x, y, 3, 3); } ctx.restore();
  ctx.strokeStyle = 'rgba(200,160,80,.55)'; ctx.lineWidth = 4; ctx.strokeRect(170, 130, W - 340, H - 260); ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.strokeRect(150, 110, W - 300, H - 220); }
export function boardBg(ctx) { const g = ctx.createRadialGradient(W / 2, H / 2, 60, W / 2, H / 2, 1100); g.addColorStop(0, '#4a2e1e'); g.addColorStop(1, '#160c08'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
// дощатая стена хлева
export function planks(ctx) { ctx.fillStyle = '#6a3a22'; ctx.fillRect(0, 0, W, H); for (let x = 0; x < W; x += 150) { const g = ctx.createLinearGradient(x, 0, x + 150, 0); g.addColorStop(0, '#7a4428'); g.addColorStop(1, '#5a2e1a'); ctx.fillStyle = g; ctx.fillRect(x, 0, 146, H); ctx.fillStyle = INK; ctx.fillRect(x + 146, 0, 6, H);
  for (let y = 80 + (x % 300); y < H; y += 330) { ctx.fillStyle = 'rgba(30,14,6,.5)'; ctx.beginPath(); ctx.ellipse(x + 70, y, 10, 16, 0, 0, TAU); ctx.fill(); } } }

// ---------- лампа и кабинет Гулда (из сцены 1) ----------
const LAMP = [640, 812];
export function lamp(ctx, flame = 1, lean = 0) { ctx.save(); ctx.translate(LAMP[0], LAMP[1]); ctx.lineJoin = 'round';
  ctx.fillStyle = 'rgba(30,12,6,.45)'; ctx.beginPath(); ctx.ellipse(40, 6, 90, 14, 0, 0, TAU); ctx.fill();
  const br = (x0, x1) => { const g = ctx.createLinearGradient(x0, 0, x1, 0); g.addColorStop(0, '#fff0b0'); g.addColorStop(.35, PAL.brassHi); g.addColorStop(.7, PAL.brass); g.addColorStop(1, '#6a4a1e'); return g; };
  ctx.beginPath(); ctx.ellipse(0, -2, 52, 12, 0, 0, TAU); ctx.fillStyle = br(-52, 52); ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-16, -6); ctx.lineTo(-10, -30); ctx.lineTo(10, -30); ctx.lineTo(16, -6); ctx.closePath(); ctx.fillStyle = br(-16, 16); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.arc(0, -62, 38, 0, TAU); const rg = ctx.createRadialGradient(-14, -76, 4, 0, -62, 40); rg.addColorStop(0, '#fff4c0'); rg.addColorStop(.4, PAL.brassHi); rg.addColorStop(1, '#7a5a26'); ctx.fillStyle = rg; ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(0, -100, 22, 7, 0, 0, TAU); ctx.fillStyle = '#7a5a26'; ctx.fill(); ctx.stroke();
  const gl = ctx.createLinearGradient(-30, 0, 30, 0); gl.addColorStop(0, `rgba(255,236,190,${.25 + .3 * flame})`); gl.addColorStop(.5, `rgba(255,250,225,${.35 + .57 * flame})`); gl.addColorStop(1, `rgba(255,220,160,${.25 + .35 * flame})`);
  ctx.beginPath(); ctx.moveTo(-18, -104); ctx.quadraticCurveTo(-36, -140, -22, -168); ctx.quadraticCurveTo(-14, -190, -14, -208); ctx.lineTo(14, -208); ctx.quadraticCurveTo(14, -190, 22, -168); ctx.quadraticCurveTo(36, -140, 18, -104); ctx.closePath(); ctx.fillStyle = gl; ctx.fill(); ctx.lineWidth = 4; ctx.stroke();
  if (flame > .05) { ctx.save(); ctx.translate(0, -118); ctx.rotate(lean); ctx.scale(1, .3 + .7 * flame); ctx.beginPath(); ctx.moveTo(0, -40); ctx.quadraticCurveTo(12, -18, 0, 0); ctx.quadraticCurveTo(-12, -18, 0, -40); ctx.fillStyle = '#ffb030'; ctx.fill(); ctx.beginPath(); ctx.ellipse(0, -12, 4, 9, 0, 0, TAU); ctx.fillStyle = '#fff6d0'; ctx.fill(); ctx.restore(); }
  ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-14, -150); ctx.lineTo(-10, -180); ctx.stroke();
  ctx.restore(); }
export const Cg = CH.gould(), GSEAT = [905, 862];
export const STUDY_WIDE = V(800, 600, 1.2);
// st = { v, T, g: опции Гулда, desk(ctx) — предметы на столе (плейт-координаты), light 0..1 (лампа прикручена), door 0..1 (тени ног), doorOpen 0..1, C (вариант Гулда), extra(ctx, v) — поверх всего }
export function study(ctx, t, st) {
  const a = assets(); if (!a) return; const v = st.v, T = st.T, lk = st.light ?? 1;
  const fl = 1 + .03 * Math.sin(TAU * .3 * T);
  plate(ctx, a.study, v);
  ctx.save(); view(ctx, v);
  ctx.globalCompositeOperation = 'multiply'; const sh = ctx.createLinearGradient(700, 0, 1600, 0); sh.addColorStop(0, 'rgba(255,255,255,1)'); sh.addColorStop(1, 'rgba(120,84,60,1)'); ctx.fillStyle = sh; ctx.beginPath(); ctx.moveTo(700, 752); ctx.lineTo(1920, 752); ctx.lineTo(1920, 1080); ctx.lineTo(700, 1080); ctx.closePath(); ctx.fill(); ctx.globalCompositeOperation = 'source-over';
  const gap = [[18, 912], [196, 910], [196, 926], [18, 932]];
  ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = 'rgba(255,214,140,.95)'; ctx.beginPath(); gap.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); ctx.fill(); ctx.restore();
  if (st.doorOpen) { const u = st.doorOpen; ctx.save(); ctx.globalCompositeOperation = 'screen';
    const g = ctx.createRadialGradient(185, 450, 40, 185, 450, 520); g.addColorStop(0, `rgba(255,200,130,${.42 * u})`); g.addColorStop(.5, `rgba(255,190,120,${.14 * u})`); g.addColorStop(1, 'rgba(255,200,120,0)'); ctx.fillStyle = g; ctx.fillRect(-300, -100, 1300, 1300);
    const f = ctx.createLinearGradient(0, 800, 0, 1080); f.addColorStop(0, `rgba(255,200,130,${.25 * u})`); f.addColorStop(1, 'rgba(255,220,160,0)'); ctx.fillStyle = f; ctx.beginPath(); ctx.moveTo(80, 800); ctx.lineTo(300, 800); ctx.lineTo(700, 1080); ctx.lineTo(0, 1080); ctx.closePath(); ctx.fill(); ctx.restore(); }
  ctx.beginPath(); ctx.roundRect(GSEAT[0] - 150, 520, 300, 360, 50); ctx.fillStyle = PAL.oxblood; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
  ctx.beginPath(); ctx.roundRect(GSEAT[0] - 128, 542, 256, 330, 36); ctx.fillStyle = '#5a1e1a'; ctx.fill();
  for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) { ctx.beginPath(); ctx.arc(GSEAT[0] - 70 + i * 70, 600 + j * 60, 5, 0, TAU); ctx.fillStyle = '#c8a050'; ctx.fill(); }
  ctx.restore();
  const L0 = toS(v, [640, 682]); glowSpot(ctx, L0[0], L0[1], 460 * v.k, PAL.gasRGB, .3 * fl * lk);
  const g = st.g || {};
  let r = null;
  if (st.g) r = person(ctx, v, T, T, { C: st.C || Cg, at: GSEAT, fs: 1.0, pin: 'seat', view: 'threeQuarter', facing: 1, sp: '', shadow: false, seed: 6, shade: gildedShade([-1, -.25], { k: .12 }), blinkOff: !!g.blinkOff,
    keys: [[0, 'neutral']], mouth: g.mouth || 'flat', eyes: g.eyes, brows: g.brows, look: g.look || [.2, .75], L: g.L || { k: 1, to: [800, 830] }, R: g.R || { k: 1, to: [1000, 815] }, tilt: g.tilt || 0, lean: g.lean ?? .05, turn: g.turn || 0, only: 'base' });
  plate(ctx, a.studyDesk, v);
  ctx.save(); view(ctx, v);
  if (st.desk) st.desk(ctx);
  ctx.save(); ctx.globalCompositeOperation = 'screen'; const pool = ctx.createRadialGradient(640, 815, 10, 640, 815, 380); pool.addColorStop(0, `rgba(255,190,110,${.6 * lk})`); pool.addColorStop(1, 'rgba(255,190,110,0)');
  ctx.fillStyle = pool; ctx.beginPath(); ctx.rect(200, 752, 900, 160); ctx.clip(); ctx.beginPath(); ctx.ellipse(640, 815, 380, 80, 0, 0, TAU); ctx.fill(); ctx.restore();
  lamp(ctx, lk, st.flameLean || 0);
  ctx.restore();
  const L = toS(v, [640, 682]); glowSpot(ctx, L[0], L[1], 90 * v.k, '255,240,200', .5 * fl * lk);
  if (r) { armShadow(ctx, r.el, r.hl, .8, r.s, null); armShadow(ctx, r.er, r.hr, .8, r.s, null);
    fatArms('#2a2224', { w: 28, held: g.held, heldDraw: g.heldDraw })(ctx, r); }
  if (lk < 1) { ctx.fillStyle = `rgba(8,4,2,${(1 - lk) * .8})`; ctx.fillRect(0, 0, W, H); }
  if (st.extra) st.extra(ctx, v, r);
  return r;
}

// ---------- Gold Room (из сцены 1) ----------
export const BOARD = { x: 684, y: 312, w: 558, h: 228 }, CLOCK = { x: 1426, y: 410, r: 62 };
const rnd = (i, n) => ((Math.sin(i * 91.7 + n * 47.3) * 43758.5453) % 1 + 1) % 1;
const HATS3 = ['top', 'bowler', 'top', 'none', 'bowler', 'top'];
const inRail = (x, y) => ((x - 960) / 280) ** 2 + ((y - 800) / 120) ** 2 < 1;
export const CROWD = [];
[[24, 780, 830, .6, 120, 1820], [14, 880, 960, .3, 100, 1840], [5, 1250, 1290, 0, 40, 1900]].forEach(([n, y0, y1, haze, x0, x1], plane) => {
  for (let k = 0; k < n; k++) { const i = plane * 40 + k, x = lerp(x0, x1, (k + .5 + (rnd(i, 1) - .5) * .7) / n), y = lerp(y0, y1, rnd(i, 2));
    if (inRail(x, y)) continue; if (plane === 2 && x > 720 && x < 1560) continue;
    const pr = rnd(i, 5), s = (y - 560) / 540 * .95 * (.94 + rnd(i, 3) * .12);
    CROWD.push({ i, plane, x, y, s, haze: haze + (rnd(i, 9) - .5) * .1, hat: HATS3[Math.floor(rnd(i, 4) * 6)], prof: plane === 0 ? 0 : pr < .2 ? 1 : pr < .4 ? -1 : pr < .6 ? 2 : 0,
      side: x < 960 ? 1 : -1, hk: .9 + rnd(i, 6) * .2, wk: .85 + rnd(i, 7) * .45, beard: rnd(i, 8) > .5, armSide: rnd(i, 10) > .5 ? 1 : -1, open: rnd(i, 14) > .5, lazy: rnd(i, 12) < .3, rank: rnd(i, 15) }); } });
CROWD.sort((a, b) => a.y - b.y);
export const waveStd = (c, t) => { const ph = t * (c.lazy ? 1.4 : 2.4) + c.i * 1.7; return clamp(Math.sin(ph) * .9 + .2) * (c.lazy ? .7 : 1); };
export function crowdLayer(ctx, v, t, cr, pred) { ctx.save(); view(ctx, v);
  for (const c of CROWD) if (pred(c) && (!cr.keep || cr.keep(c))) { const arm = cr.wave ? cr.wave(c, t) : 0, sway = Math.sin(t * (1.1 + rnd(c.i, 13) * .6) + c.i) * .025;
    CH.crowdFig(ctx, c.x + Math.sin(t * .8 + c.i * 2) * 5, c.y, c.s, { ...c, arm, lean: sway, rim: 'rgba(255,214,150,.5)', ...(cr.mod ? cr.mod(c, t) : {}) }); }
  ctx.restore(); }
// общий кадр зала: o.board { v, was, at, mode, word } (mode → boardVariant), o.clock, o.cr (толпа или null), o.mid(ctx, v) — герои между рядами, o.T
export function goldRoom(ctx, t, v, o) { const a = assets(); if (!a) return; const T = o.T;
  plate(ctx, a.gold, v);
  ctx.save(); view(ctx, v);
  const B = o.board || { v: 132 };
  if (B.mode) PR.boardVariant(ctx, priceBoard, BOARD.x, BOARD.y, BOARD.w, BOARD.h, T, { ...B });
  else priceBoard(ctx, BOARD.x, BOARD.y, BOARD.w, BOARD.h, T, { value: B.v, was: B.was, changedAt: B.at, flip: .4, label: 'GOLD', sub: 'premium on the greenback', glow: B.at != null && T >= B.at ? Math.max(0, 1 - (T - B.at) / 1.2) : 0 });
  wallClock(ctx, CLOCK.x, CLOCK.y, CLOCK.r, o.clock ?? 10.5);
  for (const [x, y] of [[300, 120], [960, 150], [1660, 120]]) glowSpot(ctx, x, y, 220, PAL.gasRGB, .1 + .02 * Math.sin(TAU * .3 * T + x));
  ctx.restore();
  if (o.cr) crowdLayer(ctx, v, T, o.cr, c => c.y < 900);
  if (o.mid) o.mid(ctx, v);
  if (o.cr) crowdLayer(ctx, v, T, o.cr, c => c.y >= 900);
}
export const Cbr = CH.broker(), BROKER_SLEEVE = CH.BROKER_SLEEVE;

// ---------- кабинет Гранта (из сцены 1) ----------
export const Cgr = CH.grant(), Cj = CH.julia(), GRANT = { at: [1300, 905], fs: .66 }, JSEAT = [500, 770];
// o.seated { C, sleeve, look, mouth, L, R, held, heldDraw, desk(ctx), fs, at, eyes, brows, lean, turn }, o.grant { puff, gone (0..1 уходит), hat } , o.pre(ctx, v) — между плейтом и героями
export function grantRoom(ctx, t, T, v, o) { const a = assets(); if (!a) return;
  plate(ctx, a.grant, v);
  const s = toS(v, [1300, 420]); glowSpot(ctx, s[0], s[1], 520 * v.k, PAL.coldRGB, .16);
  if (o.pre) { ctx.save(); view(ctx, v); o.pre(ctx); ctx.restore(); }
  if (o.seated) { const q = o.seated;
    sit(ctx, v, T, q.C, { at: q.at || JSEAT, fs: q.fs || .62, view: 'threeQuarter', facing: q.facing ?? 1, seed: 9, shade: gildedShade([1, -.4], { cold: true, k: .12 }), mouth: q.mouth || 'flat', eyes: q.eyes ?? 'lid', brows: q.brows,
      look: q.look || [.3, .8], L: q.L, R: q.R, lean: q.lean || 0, turn: q.turn || 0, held: q.held, heldDraw: q.heldDraw },
    q.sleeve, c => { plate(c, a.grantDesk, v); if (q.desk) { c.save(); view(c, v); q.desk(c); c.restore(); } }); }
  if (o.mid) o.mid(ctx, v);
  if (o.grant) { const g = o.grant, at = g.at || GRANT.at;
    if (g.walk == null) { ctx.save(); view(ctx, v); ctx.globalCompositeOperation = 'multiply'; ctx.filter = 'blur(6px)'; ctx.fillStyle = 'rgba(70,60,90,.75)';
      ctx.beginPath(); ctx.moveTo(at[0] - 40, at[1]); ctx.lineTo(at[0] + 40, at[1]); ctx.lineTo(at[0] + 70, at[1] + 150); ctx.lineTo(at[0] - 10, at[1] + 160); ctx.closePath(); ctx.fill(); ctx.restore(); }
    stand(ctx, v, T, Cgr, { at, fs: g.fs || GRANT.fs, view: 'back', facing: 1, shadow: true, light: [.4, -.4], seed: 1, shade: gildedShade([.4, -1], { cold: true, k: .15 }), tilt: .03 * Math.sin(T * .8),
      walk: g.walk, R: g.walk != null ? undefined : { k: 1, to: [lerp(at[0] + 140, at[0] + 100, g.puff || 0), lerp(at[1] - 285, at[1] - 385, g.puff || 0)] }, L: g.walk != null ? undefined : { k: .3, to: [at[0] - 80, at[1] - 185] },
      held: g.noCigar ? undefined : 1, heldDraw: g.noCigar ? undefined : CH.cigar(1, T), legs: '#1c2438' }, '#2c3a58'); }
}
// дым сигары, висящий в воздухе (плейт-координаты)
export function smoke(ctx, x, y, T, k = 1) { ctx.save(); ctx.filter = 'blur(6px)'; for (let i = 0; i < 6; i++) { const u = ((T * .15 + i / 6) % 1), yy = y - u * 260, xx = x + Math.sin(T * .7 + i * 1.3 + u * 4) * 30 * u;
  ctx.fillStyle = `rgba(220,220,230,${.28 * (1 - u) * k})`; ctx.beginPath(); ctx.ellipse(xx, yy, 18 + 40 * u, 12 + 26 * u, 0, 0, TAU); ctx.fill(); } ctx.restore(); }

// ---------- салон парохода (ракурс пробы, из сцены 1) ----------
export const SV = V(960, 600, 1.12), TABLE_Y = 794;
export function salonBg(x, v = SV) { const a = assets(); if (!a) return;
  plate(x, a.salon, v);
  x.save(); view(x, v); x.beginPath(); x.roundRect(700, 196, 532, 398, 18); x.clip();
  const mg = x.createLinearGradient(700, 196, 1232, 594); mg.addColorStop(0, '#e6c48a'); mg.addColorStop(1, '#b88a52'); x.fillStyle = mg; x.fillRect(700, 196, 532, 398);
  const rg = x.createRadialGradient(966, 250, 10, 966, 250, 200); rg.addColorStop(0, 'rgba(255,240,200,.8)'); rg.addColorStop(1, 'rgba(255,240,200,0)'); x.fillStyle = rg; x.fillRect(700, 196, 532, 398); x.restore(); }
export function periodChair(x, cx, top, k = 1) { x.save(); x.translate(cx, top); x.scale(k, k); x.lineJoin = 'round'; x.lineCap = 'round';
  const frame = () => { x.beginPath(); x.moveTo(-178, 420); x.lineTo(-186, 70); x.bezierCurveTo(-190, 4, -120, -8, -60, -14); x.quadraticCurveTo(0, -40, 60, -14); x.bezierCurveTo(120, -8, 190, 4, 186, 70); x.lineTo(178, 420); x.closePath(); };
  frame(); const wg = x.createLinearGradient(-180, 0, 180, 0); wg.addColorStop(0, '#8a4a2c'); wg.addColorStop(.5, '#6a3220'); wg.addColorStop(1, '#4a2014'); x.fillStyle = wg; x.fill(); x.lineWidth = 7; x.strokeStyle = INK; x.stroke();
  x.beginPath(); x.moveTo(-150, 420); x.lineTo(-156, 78); x.bezierCurveTo(-158, 34, -100, 26, 0, 22); x.bezierCurveTo(100, 26, 158, 34, 156, 78); x.lineTo(150, 420); x.closePath();
  const ug = x.createLinearGradient(-150, 20, 150, 300); ug.addColorStop(0, '#b0745a'); ug.addColorStop(1, '#8a5440'); x.fillStyle = ug; x.fill(); x.lineWidth = 5; x.stroke();
  x.restore(); }
// салон: o.v, o.gould {look, mouth, L, R, lean, brows, eyes, heldDraw, held}, o.fisk {...} (Фиск сидит слева в глубине), o.grant {L, R, puff, noCigar}, o.table(x) — предметы на скатерти (плейт)
export const Cg2 = CH.gould(), Cf = CH.fisk(), Cgr2 = CH.grant();
export function salonScene(x, t, o) { const v = o.v || SV; if (!o.noBg) salonBg(x, v);
  const cutTable = () => { if (o.tableMask) return o.tableMask(); x.save(); view(x, v); x.globalCompositeOperation = 'destination-out'; x.fillRect(-200, TABLE_Y, W + 400, 600); x.restore(); };
  if (o.fisk) { const f = o.fisk; const rf = person(x, v, t, t, { C: Cf, at: [420, 900], fs: .86, pin: 'seat', view: 'threeQuarter', facing: 1, sp: '', shadow: false, seed: 4, blinkOff: true, shade: gildedShade([-1, -.25], { k: .12 }),
      keys: [[0, 'neutral']], mouth: f.mouth || 'flat', eyes: f.eyes, brows: f.brows, look: f.look || [.8, .1], lean: f.lean || 0, L: f.L || { k: 1, to: [470, 860] }, R: f.R || { k: 1, to: [620, 860] }, only: 'base' });
    if (o.layered || o.tableMask) cutTable(); fatArms('#5e4064', { w: 30, held: f.held, heldDraw: f.heldDraw })(x, rf); }
  const g = o.gould || {};
  const r = person(x, v, t, t, { C: Cg2, at: [760, 905], fs: 1.0, pin: 'seat', view: 'threeQuarter', facing: 1, sp: '', shadow: false, seed: 8, blinkOff: true, shade: gildedShade([-1, -.25], { k: .12 }),
    keys: [[0, 'neutral']], mouth: g.mouth || 'flat', eyes: g.eyes || 'lid', brows: g.brows || [2, -.12], look: g.look || [.8, .15], lean: g.lean || 0, tilt: g.tilt || 0,
    L: g.L || { k: 1, to: [680, 850] }, R: g.R || { k: 1, to: [845, 850] }, only: 'base' });
  if (o.layered || o.tableMask) cutTable();
  armShadow(x, r.el, r.hl, .8, r.s, null); armShadow(x, r.er, r.hr, .8, r.s, null);
  if (o.table) { x.save(); view(x, v); o.table(x); x.restore(); }
  fatArms('#2a2224', { w: 28, held: g.held, heldDraw: g.heldDraw })(x, r);
  const q = o.grant || {};
  const rg = person(x, v, t, t, { C: Cgr2, at: [1322, 950], fs: .8, pin: 'seat', view: 'back', facing: -1, sp: '', shadow: false, seed: 2, shade: gildedShade([-1, -.8], { k: .1 }),
    keys: [[0, 'neutral']], armK: 1, L: q.L || { k: 1, to: [1105, 896] }, R: q.R || { k: 1, to: [1510, 850 + Math.sin(t * 1.1) * 5] }, only: 'base' });
  x.save(); view(x, v); periodChair(x, 1330, 945, .86); x.restore();   // ревью S6: спинка ниже — видны плечи Гранта, не «шар над стулом»
  armShadow(x, rg.el, rg.hl, .8, rg.s, null);
  fatArms('#2c3a58', { w: 28, held: q.noCigar ? undefined : 1, heldDraw: q.noCigar ? undefined : CH.cigar(1, t) })(x, rg);
  if (q.after) q.after(rg);
  return { r, rg }; }
// гравюра: фон bgFn(x) и герои figFn(x) рисуются в координатах кадра 1920×1080
export function engr(ctx, t, o, bgFn, figFn) {
  engraving(ctx, t, { zoom: o.zoom ?? 1, k: 1, title: o.title || 'A Dinner on the River', dateline: o.dateline || '', right: o.right || 'as we imagine it', caption: o.caption ?? 'reenactment', capAt: o.capAt ?? -1,
    figures: figFn ? (x, w, h) => { x.scale(w / W, h / H); figFn(x); } : undefined }, (x, w, h) => { x.scale(w / W, h / H); bgFn(x); }); }

// ---------- Фиск: стоит (основной и полковник) ----------
export const CfiskC = CH.fiskColonel(), Cfisk = CH.fisk();
export const FISK_SLEEVE = '#5e4064';
// блик бриллианта
export function glint(ctx, x, y, a, s = 1) { if (a <= 0) return; ctx.save(); ctx.translate(x, y); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = `rgba(220,245,255,${a})`;
  for (const r of [0, Math.PI / 2]) { ctx.save(); ctx.rotate(r + .3); ctx.beginPath(); ctx.moveTo(-60 * s, 0); ctx.lineTo(0, -6 * s); ctx.lineTo(60 * s, 0); ctx.lineTo(0, 6 * s); ctx.closePath(); ctx.fill(); ctx.restore(); }
  const g = ctx.createRadialGradient(0, 0, 1, 0, 0, 30 * s); g.addColorStop(0, `rgba(255,255,255,${a})`); g.addColorStop(1, 'rgba(200,240,255,0)'); ctx.fillStyle = g; ctx.fillRect(-30 * s, -30 * s, 60 * s, 60 * s); ctx.restore(); }

// ---------- общие фабрики фильма бита ----------
// SHOTS: [from, to, fn(ctx, t, T), id]; reen — окна плашки; dur — длина бита
export function makeFilm(SHOTS, dur, reen = []) {
  return { fps: 30, size: [W, H], options: {},
    setup() { return { duration: dur, cues: SHOTS.map(s => s[0]).slice(1), scenes: SHOTS.map(([from, to, fn, id]) => ({ id: 's' + id, from, to, look: { bloom: 0, dof: false, fogDensity: 0, vignette: 0, bg: 0x000000 },
      over: (t, f) => { const c = f.ctx; if (!assets()) return; c.save(); c.fillStyle = '#000'; c.fillRect(0, 0, W, H); fn(c, t - from, t); c.restore(); c.save(); reenactment(c, t, reen); c.restore(); } })) }; } }; }
