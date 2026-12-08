// L007 stage_B/extra.js — доработки группы B поверх общих ассетов (без правки chars_L7.js / props_L7.js): угловые три циферблата с несколькими
// активными, маршрут конверта по нижнему краю, настенный календарь с отлетающими листками, локации P4 (офис Erie), P5 (коридор), P6 (гостиная Корбина), стол под сукном.
import { W, H, toS, plate, glowSpot, clamp, lerp, E, INK, view, assets, PAL, TAU, wallClock } from './common.js';
import { envelope, calendarLeaf, doorPlate, partnerCounter, BOARD_FONT } from '../props_L7.js';

const ease = u => E.inOutSine(clamp(u));
// три циферблата в правом верхнем углу (OVER): act — массив индексов 0 MONTHS, 1 DAYS, 2 MINUTES; leaf — листок даты под DAYS; a — общая прозрачность
export function cornerClocks(ctx, T, act = [], o = {}) { const a = o.a ?? 1; if (a <= 0) return; const L = ['MONTHS', 'DAYS', 'MINUTES'], r = 34, y = 104;
  ctx.save(); ctx.globalAlpha = a;
  ctx.fillStyle = 'rgba(14,8,6,.55)'; ctx.beginPath(); ctx.roundRect(1480, 50, 360, 128, 18); ctx.fill();
  L.forEach((lab, i) => { const x = 1540 + i * 120, on = act.includes(i); ctx.save(); ctx.globalAlpha = a * (on ? 1 : .42);
    if (on) { const g = ctx.createRadialGradient(x, y, 4, x, y, r * 2.1); g.addColorStop(0, 'rgba(255,214,140,.6)'); g.addColorStop(1, 'rgba(255,214,140,0)'); ctx.fillStyle = g; ctx.fillRect(x - r * 2.2, y - r * 2.2, r * 4.4, r * 4.4); }
    const g = ctx.createLinearGradient(x - r, y - r, x + r, y + r); g.addColorStop(0, PAL.brassHi); g.addColorStop(1, '#7a5a26'); ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fillStyle = g; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke();
    ctx.beginPath(); ctx.arc(x, y, r * .78, 0, TAU); ctx.fillStyle = '#f2e6c8'; ctx.fill(); ctx.lineWidth = 2; ctx.stroke();
    const sp = [.05, .5, 4][i], hh = (o.hands ? o.hands[i] : T * sp + i); ctx.lineCap = 'round'; ctx.lineWidth = 3.5; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.sin(hh) * r * .62, y - Math.cos(hh) * r * .62); ctx.stroke();
    ctx.font = 'bold 15px Georgia, serif'; ctx.fillStyle = on ? PAL.brassHi : '#f4e6c0'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(lab, x, y + r + 16); ctx.restore(); });
  if (o.leaf) { ctx.save(); ctx.globalAlpha = a; ctx.translate(1660, 212); ctx.rotate(-.03); ctx.fillStyle = '#efe2c2'; ctx.fillRect(-62, -18, 124, 52); ctx.fillStyle = '#8a1c24'; ctx.fillRect(-62, -18, 124, 14); ctx.lineWidth = 2; ctx.strokeStyle = INK; ctx.strokeRect(-62, -18, 124, 52);
    ctx.font = 'bold 22px Georgia, serif'; ctx.fillStyle = PAL.sepia; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(o.leaf, 0, 15); ctx.restore(); }
  ctx.restore(); }
// маршрут конверта WASHINGTON → NEW YORK по нижнему краю кадра (OVER): u 0..1 — где значок; a — прозрачность
export function routeOver(ctx, u, a = 1) { if (a <= 0) return; const x0 = 420, x1 = 1500, y = 1012; ctx.save(); ctx.globalAlpha = a;
  ctx.fillStyle = 'rgba(14,8,6,.5)'; ctx.fillRect(x0 - 230, y - 26, x1 - x0 + 460, 50);
  ctx.lineWidth = 4; ctx.strokeStyle = PAL.brass; ctx.setLineDash([14, 10]); ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x1, y); ctx.stroke(); ctx.setLineDash([]);
  ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(lerp(x0, x1, clamp(u)), y); ctx.stroke();
  for (const x of [x0, x1]) { ctx.beginPath(); ctx.arc(x, y, 8, 0, TAU); ctx.fillStyle = PAL.brassHi; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = INK; ctx.stroke(); }
  ctx.font = 'bold 22px Georgia, serif'; ctx.fillStyle = '#f4e6c0'; ctx.textBaseline = 'middle'; ctx.textAlign = 'right'; ctx.fillText('WASHINGTON', x0 - 18, y + 1); ctx.textAlign = 'left'; ctx.fillText('NEW YORK', x1 + 18, y + 1);
  envelope(ctx, lerp(x0, x1, clamp(u)), y - 4, .075, { seal: 1, flap: 1, rot: 0 }); ctx.restore(); }
// настенный календарь: стопка листков, верхние отлетают; leaves — подписи сверху вниз стопки [{top, big, bottom}], flips — времена отлёта верхних
export function wallCalendar(ctx, T, x, y, s, leaves, flips, back = false) {
  let n = 0; for (const f of flips) if (T >= f) n++;
  ctx.save(); ctx.fillStyle = 'rgba(20,10,6,.35)'; ctx.fillRect(x - 150 * s, y - 170 * s, 330 * s, 400 * s); ctx.restore();
  calendarLeaf(ctx, x, y, s, leaves[Math.min(n, leaves.length - 1)]);
  flips.forEach((f, i) => { const u = clamp((T - f) / .5); if (u <= 0 || u >= 1) return; const d = back ? -1 : 1;
    ctx.save(); ctx.globalAlpha = 1 - u; ctx.translate(x + u * 260 * s * d, y - u * 220 * s); ctx.rotate(u * 1.6 * d); calendarLeaf(ctx, 0, 0, s, leaves[i]); ctx.restore(); }); }
// простой показ одного листка календаря (OVER), левый верх
export function leafOver(ctx, T, leaf, at = 0, x = 230, y = 220, s = .42) { const a = clamp((T - at) / .3); if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; calendarLeaf(ctx, x, y, s, leaf); ctx.restore(); }

// ===================== P4 — офис Erie (кабинет Фиска) =====================
// o = { back(ctx) — за столом (герои сидя/стоя за столом; экранные координаты через v), front(ctx) — перед столом, wall(ctx) — на стене (плейт-коорд.), night }
export function erieRoom(ctx, T, v, o = {}) { const a = assets(); if (!a) return;
  plate(ctx, a.erie, v);
  ctx.save(); view(ctx, v); if (o.wall) o.wall(ctx);
  for (const [x, y] of [[640, 300], [1360, 300], [1850, 560]]) glowSpot(ctx, x, y, 200, PAL.gasRGB, (o.night ? .05 : .12) + .02 * Math.sin(TAU * .3 * T + x));
  ctx.restore();
  if (o.back) o.back(ctx);
  if (!o.noDesk) plate(ctx, a.erieDesk, v);
  if (o.desk) { ctx.save(); view(ctx, v); o.desk(ctx); ctx.restore(); }
  if (o.front) o.front(ctx);
  if (o.night) { ctx.save(); ctx.fillStyle = 'rgba(10,10,30,.28)'; ctx.fillRect(0, 0, W, H); ctx.restore();
    const L = toS(v, [1850, 560]); glowSpot(ctx, L[0], L[1], 380 * v.k, PAL.gasRGB, .35); }
}
// два счётчика на стене P4 (плейт-коорд.)
export function wallCounters(ctx, f, g) { partnerCounter(ctx, 520, 200, 300, 170, 'FISK', f); partnerCounter(ctx, 880, 200, 300, 170, 'GOULD', g); }

// ===================== P6 — гостиная Корбина =====================
export function corbinRoom(ctx, T, v, o = {}) { const a = assets(); if (!a) return;
  plate(ctx, a.corbin, v);
  ctx.save(); view(ctx, v); if (o.wall) o.wall(ctx);
  for (const [x, y] of [[835, 395], [1350, 395], [400, 700]]) glowSpot(ctx, x, y, 160, PAL.gasRGB, .12 + .03 * Math.sin(TAU * .4 * T + x));
  const fire = toS(v, [1690, 860]); ctx.restore(); glowSpot(ctx, fire[0], fire[1], 260 * v.k, '255,150,70', .16 + .05 * Math.sin(T * 7) * Math.sin(T * 3.3));
  if (o.figs) o.figs(ctx);
  if (o.dark) { ctx.save(); ctx.fillStyle = `rgba(10,6,4,${o.dark})`; ctx.fillRect(0, 0, W, H); ctx.restore(); }
}
// кресло Корбина спереди (маска поверх сидящего: подлокотники и низ) — правое кресло x 1160–1480, сиденье y ≈ 740
export function armchairFront(ctx, v, cx = 1320, sy = 740, k = 1) { ctx.save(); view(ctx, v); ctx.translate(cx, sy); ctx.scale(k, k); ctx.lineJoin = 'round';
  const red = ctx.createLinearGradient(0, -40, 0, 220); red.addColorStop(0, '#8a2a22'); red.addColorStop(1, '#4a1210');
  ctx.beginPath(); ctx.roundRect(-150, -10, 300, 150, 26); ctx.fillStyle = red; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke();
  for (const sd of [-1, 1]) { ctx.beginPath(); ctx.roundRect(sd * 150 - 34, -70, 68, 190, 30); ctx.fillStyle = red; ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.ellipse(sd * 150, -66, 38, 18, 0, 0, TAU); ctx.fillStyle = '#9a3a2e'; ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.roundRect(sd * 130 - 8, 140, 16, 70, 4); ctx.fillStyle = '#3a1a10'; ctx.fill(); ctx.stroke(); }
  for (let i = 0; i < 7; i++) { ctx.beginPath(); ctx.arc(-120 + i * 40, 8, 4, 0, TAU); ctx.fillStyle = '#c8a050'; ctx.fill(); }
  ctx.restore(); }
// спинка кресла (за сидящим)
export function armchairBack(ctx, v, cx = 1320, sy = 740, k = 1) { ctx.save(); view(ctx, v); ctx.translate(cx, sy); ctx.scale(k, k);
  ctx.beginPath(); ctx.moveTo(-150, 0); ctx.lineTo(-160, -300); ctx.quadraticCurveTo(0, -380, 160, -300); ctx.lineTo(150, 0); ctx.closePath(); const g = ctx.createLinearGradient(-160, 0, 160, 0); g.addColorStop(0, '#7a2620'); g.addColorStop(1, '#4a1210'); ctx.fillStyle = g; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke();
  for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) { ctx.beginPath(); ctx.arc(-90 + c * 60, -250 + r * 70, 5, 0, TAU); ctx.fillStyle = '#3a0e0a'; ctx.fill(); }
  ctx.restore(); }

// ===================== P5 — коридор, дверь Фиска =====================
export const CDOOR = { glass: [1400, 232, 164, 312], gap: [1372, 900, 216, 10] };
// o = { light 0..1 (за дверью), dance — тени ног под дверью, sil(ctx, T) — силуэт за стеклом, open 0..1 — дверь открыта (свет заливает) }
export function corridor(ctx, T, v, o = {}) { const a = assets(); if (!a) return;
  plate(ctx, a.corr, v); ctx.save(); view(ctx, v);
  doorPlate(ctx, 1475, 592, .3, 'J. FISK, Jr.');
  const [gx, gy, gw, gh] = CDOOR.glass, L = o.light ?? 1;
  ctx.save(); ctx.beginPath(); ctx.rect(gx, gy, gw, gh); ctx.clip(); ctx.globalCompositeOperation = 'screen'; const g = ctx.createRadialGradient(gx + gw / 2, gy + gh * .45, 10, gx + gw / 2, gy + gh * .45, gh * .8);
  g.addColorStop(0, `rgba(255,220,150,${.7 * L})`); g.addColorStop(1, `rgba(220,150,80,${.25 * L})`); ctx.fillStyle = g; ctx.fillRect(gx, gy, gw, gh); ctx.globalCompositeOperation = 'source-over';
  if (o.sil) { ctx.filter = 'blur(6px)'; o.sil(ctx, T); ctx.filter = 'none'; }
  ctx.restore();
  // полоса света под дверью и тени пляшущих ног
  const [ux, uy, uw, uh] = CDOOR.gap; ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = `rgba(255,214,140,${.9 * L})`; ctx.fillRect(ux, uy, uw, uh);
  const sp = ctx.createLinearGradient(0, uy + uh, 0, uy + 120); sp.addColorStop(0, `rgba(255,200,120,${.45 * L})`); sp.addColorStop(1, 'rgba(255,200,120,0)'); ctx.fillStyle = sp; ctx.beginPath(); ctx.moveTo(ux, uy + uh); ctx.lineTo(ux + uw, uy + uh); ctx.lineTo(ux + uw - 60, uy + 140); ctx.lineTo(ux - 60, uy + 140); ctx.closePath(); ctx.fill(); ctx.restore();
  if (o.dance) { ctx.save(); ctx.beginPath(); ctx.rect(ux, uy - 4, uw, uh + 4); ctx.clip(); ctx.fillStyle = 'rgba(18,8,4,.9)';
    for (let k = 0; k < 3; k++) { const x0 = ux + 30 + k * 64 + Math.sin(T * (4 + k) + k * 2) * 22; for (const fx of [0, 22]) { ctx.beginPath(); ctx.roundRect(x0 + fx + Math.sin(T * 9 + k + fx) * 4, uy - 2 - Math.max(0, Math.sin(T * 8 + k * 1.7 + fx)) * 3, 16, uh + 2, 3); ctx.fill(); } } ctx.restore(); }
  if (o.open) { const u = clamp(o.open); ctx.save(); ctx.globalCompositeOperation = 'screen'; const gg = ctx.createRadialGradient(1480, 560, 20, 1480, 560, 900 * u + 50); gg.addColorStop(0, `rgba(255,236,190,${.95 * u})`); gg.addColorStop(1, 'rgba(255,200,120,0)'); ctx.fillStyle = gg; ctx.fillRect(0, 0, 1920, 1080); ctx.restore(); }
  for (const [x, y] of [[560, 360]]) glowSpot(ctx, x, y, 200, PAL.gasRGB, .16);
  ctx.restore(); }
// силуэт Фиска за стеклом, машет руками (плейт-коорд.)
export function fiskGlassSil(ctx, T) { const [gx, gy, gw, gh] = CDOOR.glass, cx = gx + gw / 2 + Math.sin(T * 2.2) * 14, cy = gy + gh * .36, w1 = Math.sin(T * 7) * .5, w2 = Math.sin(T * 6 + 1) * .5;   // ревью: силуэт с плечами, руки вскинуты от плеч (не «ушки»)
  ctx.save(); ctx.translate(cx, cy); ctx.scale(.6, .6); ctx.translate(-cx, -cy); ctx.filter = 'blur(4px)'; const col = 'rgba(40,20,14,.8)'; ctx.fillStyle = col; ctx.strokeStyle = col;
  ctx.beginPath(); ctx.ellipse(cx, cy, 30, 34, 0, 0, TAU); ctx.fill(); ctx.fillRect(cx - 14, cy + 26, 28, 24);
  ctx.beginPath(); ctx.moveTo(cx - 92, cy + 62); ctx.quadraticCurveTo(cx, cy + 40, cx + 92, cy + 62); ctx.lineTo(cx + 104, cy + 300); ctx.lineTo(cx - 104, cy + 300); ctx.closePath(); ctx.fill();
  ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.lineWidth = 30;
  for (const [sd, w] of [[-1, w1], [1, w2]]) { const e = [cx + sd * 128, cy + 30 - 30 * Math.sin(w)], h = [cx + sd * (120 + 16 * Math.cos(w * 2)), cy - 80 - 40 * Math.sin(w + .6)];
    ctx.beginPath(); ctx.moveTo(cx + sd * 84, cy + 72); ctx.lineTo(e[0], e[1]); ctx.lineTo(h[0], h[1]); ctx.stroke(); ctx.beginPath(); ctx.ellipse(h[0], h[1] - 8, 20, 24, 0, 0, TAU); ctx.fill(); }
  ctx.restore(); }

// ===================== стол у перил под сукном (зал, плейт-коорд.) =====================
export function baizeDesk(ctx, x, y, s = 1) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineJoin = 'round';
  ctx.fillStyle = 'rgba(20,10,6,.45)'; ctx.beginPath(); ctx.ellipse(0, 8, 240, 22, 0, 0, TAU); ctx.fill();
  const g = ctx.createLinearGradient(0, -200, 0, 0); g.addColorStop(0, '#3e5a36'); g.addColorStop(1, '#22361e');
  ctx.beginPath(); ctx.moveTo(-220, -190); ctx.lineTo(220, -190); ctx.lineTo(232, 0); ctx.lineTo(-232, 0); ctx.closePath(); ctx.fillStyle = g; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke();
  for (let i = -5; i <= 5; i++) { ctx.beginPath(); ctx.moveTo(i * 40, -186); ctx.lineTo(i * 42, -4); ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(0,0,0,.2)'; ctx.stroke(); }
  ctx.beginPath(); ctx.roundRect(-236, -206, 472, 22, 5); ctx.fillStyle = '#8a4a2c'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke(); ctx.restore(); }
export { BOARD_FONT };

// ===================== кабинет Гранта «рифма поз» (7.12, 7.15): плейт отражён по горизонтали, окно слева — на месте лампы Гулда =====================
// Тот же кадр, что у Гулда (view, GSEAT, высота стола 752): Грант сидит спиной к нам, стол — за ним (дальше от камеры), спинка кресла — перед ним.
import { person, gildedShade, fatArms, cigar } from './common.js';
import { Cgr, GSEAT } from './common.js';
export function grantRear(ctx, T, v, g = {}) { const a = assets(); if (!a) return;
  ctx.save(); ctx.translate(W, 0); ctx.scale(-1, 1); plate(ctx, a.grant, { cx: 1920 - v.cx, cy: v.cy, k: v.k }); ctx.restore();
  const s = toS(v, [630, 400]); glowSpot(ctx, s[0], s[1], 560 * v.k, PAL.coldRGB, .2);
  ctx.save(); view(ctx, v);   // стол Гранта за ним: столешница на высоте стола Гулда
  const dg = ctx.createLinearGradient(0, 752, 0, 1000); dg.addColorStop(0, '#3a2018'); dg.addColorStop(1, '#1a0c08');
  ctx.beginPath(); ctx.moveTo(150, 752); ctx.lineTo(1912, 752); ctx.lineTo(1920, 1080); ctx.lineTo(140, 1080); ctx.closePath(); ctx.fillStyle = dg; ctx.fill();
  ctx.fillStyle = '#2e4a3c'; ctx.fillRect(170, 752, 1730, 30); ctx.fillStyle = 'rgba(200,220,240,.18)'; ctx.fillRect(170, 752, 1730, 6); ctx.fillStyle = INK; ctx.fillRect(150, 748, 1770, 5);
  if (g.desk) g.desk(ctx);
  ctx.restore();
  const at = g.at ? [g.at[0], 880] : [GSEAT[0], 880], fs = g.fs || .66;
  const r = person(ctx, v, T, T, { C: Cgr, at, fs, pin: 'seat', view: 'back', facing: g.facing ?? -1, sp: '', shadow: false, seed: 2, shade: gildedShade([-1, -.8], { cold: true, k: .12 }),
    keys: [[0, 'neutral']], armK: 1.1, tilt: g.tilt || 0, turn: g.turn || 0, look: g.look, L: g.L || { k: 1, to: [at[0] - 130, 770] }, R: g.R || { k: 1, to: [at[0] + 130, 760] }, only: 'base' });
  ctx.save(); view(ctx, v); ctx.translate(at[0], at[1] + 30); ctx.scale(fs, fs);   // спинка кресла (вид сзади) закрывает поясницу
  const cg = ctx.createLinearGradient(-150, 0, 150, 0); cg.addColorStop(0, '#5a1e1a'); cg.addColorStop(1, '#3a100c');
  ctx.beginPath(); ctx.moveTo(-150, 200); ctx.lineTo(-156, -40); ctx.quadraticCurveTo(0, -90, 156, -40); ctx.lineTo(150, 200); ctx.closePath(); ctx.fillStyle = cg; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke(); ctx.restore();
  armShadow(ctx, r.el, r.hl, .6, r.s, null); armShadow(ctx, r.er, r.hr, .6, r.s, null);
  fatArms('#2c3a58', { w: 34, held: g.noCigar ? undefined : 1, heldDraw: g.noCigar ? undefined : cigar(1, T) })(ctx, r);
  return r; }
import { armShadow } from './common.js';
import { armIn } from '../chars_L7.js';
// рука-вставка «через плечо»: герой за кадром (вид со спины, крупно), кисть к точке P (экран); held — предмет в руке
export function armInsert(ctx, T, C, sleeve, at0, fs0, P, o = {}) {   // ревью S1: без героя со спины — общая рука CH.armIn от края со стороны at0
  const r = armIn(ctx, sleeve, P, { from: at0, s: 1.45, heldDraw: o.held, bend: (at0[0] > P[0] ? 1 : -1) });
  if (o.after) o.after(r);
  return r; }
// правое кресло плейта P6 поверх сидящего: подлокотники и перед сиденья (маска плейта)
import { polyMask, masked } from './common.js';
let CH_M = null;
export function corbinChairFront(ctx, v) { const a = assets(); if (!a) return; CH_M ||= masked(a.corbin, polyMask([[[1165, 690], [1245, 690], [1250, 770], [1400, 770], [1405, 690], [1485, 690], [1485, 880], [1165, 880]]]));
  plate(ctx, CH_M, v); }
// рука без героя в кадре (плечо за кадром): рукав fatArms по трём суставам плечо S → локоть (IK, длина сегмента L, bend ±1) → кисть P; held — предмет в кисти. Голова и корпус не рисуются.
export function armFree(ctx, sleeve, S, P, o = {}) { return armIn(ctx, sleeve, P, { from: S, bend: o.bend, s: o.s || 1.45, heldDraw: o.held, shadow: o.shadow }); }   // ревью S1: общая рука CH.armIn
// ревью (10:34–10:44): Дженни в дверях — героиня рига (дама в платье, юбка до пола) в тени прихожей, а не плоская «кукла»
import { extra as XC, farmSkirt as XSK, silhouette as XSIL } from '../chars_L7.js';
import { stand as XST } from './common.js';
const CJEN = XC('lady');
export function jennieDoor(c, v, T, o = {}) { const at = o.at || [215, 830], fs = o.fs || .5;
  XSIL(c, x => { XST(x, v, T, CJEN, { at, fs, facing: 1, view: 'threeQuarter', shadow: false, noLegs: true, look: [.8, .1], light: [1, -.6], L: o.L || { k: 1, fig: [60, CJEN.spec.rig.sh[0][1] + 300] }, R: o.R || { k: 1, fig: [-40, CJEN.spec.rig.sh[0][1] + 300] }, held: o.held, heldDraw: o.heldDraw }, '#6a3a4a');
    XSK(x, toS(v, at), fs * (CJEN.spec.tallK || 1) * v.k, { col: '#5a2a3a' }); }, { k: .4 }); }
