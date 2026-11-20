// ГОТОВО: L11 ТВ-студия 2023 (гл. 2) — плейт, Маск на диване, репортёр с микрофоном, маски дивана и столика, экран на заднике, базовые кадры.
// staging/tvstudio.js — L11 (assets/bg_tv_studio_2023.png): ночная сцена ток-шоу, задник — Лос-Анджелес, прожекторы сверху; диван 160–760 × 610–950
//   (сиденье y ≈ 790, спинка до 620), столик с цветами 770–970 × 740–930, стол ведущего 990–1790 × 660–950 с микрофоном и кружкой, кресло ведущего за ним.
// Маск сидит на диване (pin 'seat', fs .67), репортёр стоит справа от дивана перед столиком (ступни y 990, fs .7) и тянет к нему микрофон.
// На заднике — видеоэкран 700–1250 × 120–330 (рисуется: рамка, экран): на нём загорается TRUTHGPT (#71). Свет — прожекторы сверху справа: noirShade([.5, -1]).
import { makeLoc, scene, toS, glowSpot, W, H, clamp, lerp } from './kitA.js';
import src from '../../assets/bg_tv_studio_2023.png';

export const CFG = {
  fs: .67, light: [.5, -1], warm: '#ffe0b0',
  musk: [470, 805], reporter: [905, 990], reporterFs: .7,
  screen: [700, 120, 550, 210],
  fg: {
    sofaArm: { y: 1000, poly: [[640, 700], [690, 680], [740, 700], [760, 760], [745, 950], [640, 950]] },
  },
  views: { wide: { cx: 820, cy: 520, k: 1.25 }, musk: { cx: 520, cy: 520, k: 2.4 }, reporter: { cx: 860, cy: 560, k: 2.2 }, two: { cx: 680, cy: 560, k: 1.7 } },
};
export const L = makeLoc(src, CFG), views = CFG.views;
export const set = (ctx, v, t, T, o) => scene(ctx, L, v, t, T, o);
// видеоэкран на заднике: k — надпись TRUTHGPT загорается
export function videoWall(ctx, v, k, t = 0) { const [x, y, w, h] = CFG.screen, P = toS(v, [x, y]), sw = w * v.k, sh = h * v.k;
  ctx.save(); ctx.fillStyle = '#16121e'; ctx.fillRect(P[0] - 10 * v.k, P[1] - 10 * v.k, sw + 20 * v.k, sh + 20 * v.k); ctx.strokeStyle = '#0a080e'; ctx.lineWidth = 3 * v.k; ctx.strokeRect(P[0] - 10 * v.k, P[1] - 10 * v.k, sw + 20 * v.k, sh + 20 * v.k);
  const g = ctx.createLinearGradient(P[0], P[1], P[0], P[1] + sh); g.addColorStop(0, '#1c2a52'); g.addColorStop(1, '#2a1a44'); ctx.fillStyle = g; ctx.fillRect(P[0], P[1], sw, sh);
  ctx.strokeStyle = '#2e2a3a'; ctx.lineWidth = 2 * v.k; ctx.beginPath(); ctx.moveTo(P[0] + sw / 2, P[1] - 10 * v.k); ctx.lineTo(P[0] + sw / 2, P[1] - 140 * v.k); ctx.stroke();   // подвес
  if (k > 0) { ctx.globalAlpha = clamp(k); ctx.fillStyle = '#0c0a14'; ctx.fillRect(P[0], P[1], sw, sh); ctx.font = `900 ${Math.round(sh * .42)}px Bahnschrift, 'Arial Black', sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.shadowColor = '#7fd0ff'; ctx.shadowBlur = 30 * v.k; ctx.fillStyle = '#e8f6ff'; ctx.fillText('TRUTHGPT', P[0] + sw / 2, P[1] + sh / 2, sw * .9); }
  ctx.restore(); if (k > 0) glowSpot(ctx, P[0] + sw / 2, P[1] + sh / 2, sw * .8, '127,208,255', .25 * clamp(k)); }
export { glowSpot };
