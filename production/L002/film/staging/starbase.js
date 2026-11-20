// ГОТОВО: L04 кабинет Маска в Starbase (гл. 0) — плейт без телефона на столе, стойка, масштаб, свет, маска стола, базовые кадры.
// staging/starbase.js — L04 (film/assets/starbase_nophone.png = assets/bg_starbase_office.png без телефона на столе, make_plates.py).
// Закат за окном (ракета на стартовом столе), лампа на столе справа. Точки плейта: окно — низ рамы y ≈ 745, пол перед окном x 0–640, y 760–1080;
//   стол — задняя кромка y ≈ 815 (x 650–1920), левый торец 650–860; кресло 1130–1370 × 570–810; лампа — абажур ≈ (1520, 580).
// Маск стоит у окна (ступни (330, 835), fs .35 — горизонт ≈ y 490, масштаб ∝ расстоянию ступней от горизонта; ближе к камере — muskNear).
// Помощница — рядом с Маском у окна (aideNear), повёрнута к нему; с креслом (1130–1370) и столом не пересекается.
// (Старая точка за столом у кресла CFG.aide — не использовать: тело налезало на спинку кресла.)
// Свет: лампа справа, тёплый — noirShade([1, .15]); силуэт у окна (#4) — контровой закат, тёмная заливка с оранжевой каймой.
import { W, H, toS, plate, img, lazy, blurred, polyMask, masked, silhouette, glowSpot } from './common.js';
import { person } from '../chars_L2.js';
import { musk } from '../chars_L2.js';
import { aide } from '../chars.js';
import { clamp, lerp } from 'engine';
import officePlate from '../assets/starbase_nophone.png';

export const CFG = {
  light: [1, .15], warm: '#ffc47a',
  musk: [330, 835], muskFs: .35, aide: [985, 795], aideFs: .30,
  muskNear: [560, 960], muskNearFs: .5,             // Маск ближе к камере (общие #4, #12): ~половина высоты кадра; левее торца стола (650)
  aideNear: [300, 925], aideNearFs: .45,            // помощница рядом с Маском у окна (замечание Рауана): между ними ~1.5 ширины фигуры, не у кресла
  desk: [[640, 812], [700, 817], [1920, 817], [1920, 1080], [640, 1080]],
  views: { wide: { cx: 820, cy: 560, k: 1.15 }, muskMid: { cx: 380, cy: 610, k: 2.2 }, muskCu: { cx: 345, cy: 610, k: 3.0 }, aideMid: { cx: 985, cy: 640, k: 2.6 },
    phone: { cx: 360, cy: 640, k: 2.6 }, win: { cx: 640, cy: 560, k: 1.35 } },
};
export const views = CFG.views;
const I = { plate: img(officePlate) };
export const A = lazy([I.plate], () => ({ plate: I.plate, plateB3: blurred(I.plate, 3), plateB6: blurred(I.plate, 6), desk: masked(I.plate, polyMask([CFG.desk])) }));
export const CAST = { M: musk(), AI: aide() };

// кабинет: o = { blur (0|3|6), solo, musk: {...person}, muskSil: true — силуэт спиной у окна, aide: {...person} }
export function office(ctx, v, t, T, o = {}) {
  const a = A(); if (!a) return {};
  if (!o.solo) plate(ctx, o.blur === 6 ? a.plateB6 : o.blur ? a.plateB3 : a.plate, v);
  const res = {};
  if (o.aide) { res.AI = person(ctx, v, t, T, { C: CAST.AI, at: CFG.aide, fs: CFG.aideFs, sp: 'AIDE', light: CFG.light, warm: CFG.warm, ...o.aide });
    if (!o.solo) plate(ctx, a.desk, v); }   // стол перед помощницей: ноги за столом скрыты
  if (o.musk) {
    const mo = { C: CAST.M, at: CFG.musk, fs: CFG.muskFs, sp: 'MUSK', light: CFG.light, warm: CFG.warm, shadow: true, ...o.musk };
    if (o.muskSil) silhouette(ctx, x => { res.M = person(x, v, t, T, { ...mo, shadow: false }); }, '#160d14', { dx: 4, dy: 2, col: 'rgba(255,150,90,.75)' });
    else res.M = person(ctx, v, t, T, mo);
    if (o.muskSil && !o.solo) { const F = toS(v, CFG.musk), s = CFG.muskFs * v.k; ctx.save(); ctx.globalAlpha = .5; ctx.fillStyle = '#0a0608'; ctx.beginPath(); ctx.ellipse(F[0], F[1] + 3 * s, 140 * s, 20 * s, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore(); }
  }
  return res;
}
// рукав пиджака Маска с белой манжетой — для вставки «телефон в руке» (то же, что common.sleeveIn с цветами пиджака)
export function muskSleeve(ctx, P, from, k) {
  const dx = P[0] - from[0], dy = P[1] - from[1], l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l, nx = -uy, ny = ux, r = 12 * k;
  const C = [P[0] - ux * r * 1.05, P[1] - uy * r * 1.05], w0 = 19 * k, w1 = 14 * k;
  ctx.save(); ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(from[0] + nx * w0, from[1] + ny * w0); ctx.lineTo(C[0] + nx * w1, C[1] + ny * w1); ctx.lineTo(C[0] - nx * w1, C[1] - ny * w1); ctx.lineTo(from[0] - nx * w0, from[1] - ny * w0); ctx.closePath();
  const g = ctx.createLinearGradient(C[0] + nx * w1, C[1] + ny * w1, C[0] - nx * w1, C[1] - ny * w1); g.addColorStop(0, '#4a4a52'); g.addColorStop(.5, '#26262e'); g.addColorStop(1, '#0c0c10');
  ctx.fillStyle = g; ctx.fill(); ctx.lineWidth = 3.5 * k; ctx.strokeStyle = '#141014'; ctx.stroke();
  const c0 = [C[0] - ux * 9 * k, C[1] - uy * 9 * k], cw = w1 * .92;
  ctx.beginPath(); ctx.moveTo(c0[0] + nx * cw, c0[1] + ny * cw); ctx.lineTo(C[0] + ux * 4 * k + nx * cw * .9, C[1] + uy * 4 * k + ny * cw * .9); ctx.lineTo(C[0] + ux * 4 * k - nx * cw * .9, C[1] + uy * 4 * k - ny * cw * .9); ctx.lineTo(c0[0] - nx * cw, c0[1] - ny * cw); ctx.closePath();
  ctx.fillStyle = '#f6f4f0'; ctx.fill(); ctx.lineWidth = 3 * k; ctx.stroke(); ctx.restore();
}
export { glowSpot, clamp, lerp };
