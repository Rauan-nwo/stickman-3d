// ГОТОВО: L02 зал трейдеров (гл. 0) — плейт, стойка, масштаб, свет, тикер-лента, мониторы «все зелёные», базовые кадры.
// staging/trading.js — L02 зал трейдеров в Нью-Йорке (assets/bg_trading_floor.png; film/assets/trading_green.png — те же экраны в плюсе, make_plates.py).
// Точки плейта: проход между столами — пол x 650–1400, y 700–1080; ближние кресла 330–640 и 1450–1740 (передний план);
//   тикер-лента — тёмная полоса над залом: центр полосы y ≈ 98 + 8e-5·(x − 1150)², высота ~56 px (x 600–1600), оранжевая кромка под ней.
// Масштаб: дальние столы (пол 720) ~110 px высотой, ближние ~330 px -> в проходе на y 905 фигура ~400 px (fs .46).
// Свет: потолочные лампы и бра на колоннах — сверху-слева, тёплый: noirShade([-.35, -1]).
import { W, H, toS, plate, img, lazy, blurred, glowSpot } from './common.js';
import { person } from '../chars_L2.js';
import { trader, trader2 } from '../chars.js';
import { clamp, lerp, E, NOIR_FONT } from 'engine';
import floorPlate from '../../assets/bg_trading_floor.png';
import greenPlate from '../assets/trading_green.png';

export const CFG = {
  fs: .46, light: [-.35, -1], warm: '#ffe2b8',
  trader2: [790, 905], trader: [1180, 905],          // ступни: TRADER 2 (женщина) слева, TRADER справа
  views: { mid2: { cx: 985, cy: 392, k: 1.55 }, cu2: { cx: 805, cy: 545, k: 2.9 }, cu1: { cx: 1165, cy: 545, k: 2.9 } },
};
export const views = CFG.views;
const I = { plate: img(floorPlate), green: img(greenPlate) };
export const A = lazy([I.plate, I.green], () => ({ plate: I.plate, green: I.green, plateB3: blurred(I.plate, 3), greenB3: blurred(I.green, 3) }));
export const CAST = { T1: trader(), T2: trader2() };

const bandY = x => 98 + 8e-5 * (x - 1150) * (x - 1150);
// табло тикера на ленте: k — 0 цена до, 1 — прыжок к новой (зелёная); u — время после прыжка (с) для «подскока»
export function ticker(ctx, v, k, u = 9) {
  const x0 = 735, x1 = 1530, N = 24;
  ctx.save(); ctx.beginPath();
  for (let i = 0; i <= N; i++) { const x = lerp(x0, x1, i / N), P = toS(v, [x, bandY(x) - 30]); i ? ctx.lineTo(P[0], P[1]) : ctx.moveTo(P[0], P[1]); }
  for (let i = N; i >= 0; i--) { const x = lerp(x0, x1, i / N), P = toS(v, [x, bandY(x) + 28]); ctx.lineTo(P[0], P[1]); }
  ctx.closePath(); ctx.fillStyle = '#132131'; ctx.fill();
  const up = k >= 1, hop = up ? Math.max(0, Math.sin(Math.min(1, u / .25) * Math.PI)) * 14 : 0, C = toS(v, [1132, bandY(1132) + 14 - hop]);
  ctx.font = `800 ${Math.round(44 * v.k)}px ${NOIR_FONT.type}`; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
  const txt = up ? 'ANT $83.00 → $111.50 ▲' : 'ANT $83.00', col = up ? '#6dff9a' : '#e8eef6';
  ctx.shadowColor = col; ctx.shadowBlur = 14 * v.k; ctx.fillStyle = col; ctx.fillText(txt, C[0], C[1], (x1 - x0 - 30) * v.k);
  ctx.restore();
}
// зал: o = { blur, green 0..1 (мониторы в плюсе), tick: {k, u}, t1: {...person} TRADER, t2: {...person} TRADER 2, solo }
export function floor(ctx, v, t, T, o = {}) {
  const a = A(); if (!a) return {};
  if (!o.solo) {
    plate(ctx, o.blur ? a.plateB3 : a.plate, v);
    if (o.green > 0) { ctx.save(); ctx.globalAlpha = clamp(o.green); plate(ctx, o.blur ? a.greenB3 : a.green, v); ctx.restore(); }
    if (o.tick) ticker(ctx, v, o.tick.k, o.tick.u);
  }
  const res = {};
  if (o.t2) res.T2 = person(ctx, v, t, T, { C: CAST.T2, at: CFG.trader2, fs: CFG.fs, sp: 'TRADER 2', light: CFG.light, warm: CFG.warm, shadow: true, ...o.t2 });
  if (o.t1) res.T1 = person(ctx, v, t, T, { C: CAST.T1, at: CFG.trader, fs: CFG.fs, sp: 'TRADER', light: CFG.light, warm: CFG.warm, shadow: true, ...o.t1 });
  if (!o.solo && o.green > 0 && o.green < 1) glowSpot(ctx, W / 2, H * .55, W * .7, '90,255,150', .12 * Math.sin(Math.PI * o.green));   // зелёный отсвет в момент переключения
  return res;
}
