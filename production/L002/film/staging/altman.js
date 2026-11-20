// ГОТОВО: L21 кабинет Альтмана ночью (гл. 7, исполнитель B; L21 нужна и гл. 2 — исполнитель A импортирует): плейт, стойка у окна, масштаб, свет, маска стола, отражение в стекле.
// staging/altman.js — L21 (assets/bg_altman_window.png): ночь, окно на Сан-Франциско и Бэй-Бридж (стекло 400–1660 × 0–700, подоконник y ≈ 700,
//   стена под окном до y ≈ 830, пол дальше), стол слева на переднем плане (столешница y 735–800, x 0–1155; передняя стенка до низа кадра),
//   ноутбук и книги на столе, кресло за столом 270–550; торшер справа (абажур 1690–1890 × 215–350, основание (1785, 855)), растение 1700–1920.
// Альтман стоит у окна (ступни (1420, 850)), ассистент — правее торца стола (1175, 862). Горизонт ≈ y 560 (вода): fs = .00272·(y − 560):
//   у y 850 рост ≈ 680 px (торшер 1.6 м = 640 px у y 860). Свет — торшер справа и лампа на столе слева, тёплый; у окна свет справа: noirShade([1, -.5]).
import { W, H, toS, glowSpot } from './common.js';
import { makeLoc } from './B_kit.js';
import { person } from '../chars_L2.js';
import alPlate from '../../assets/bg_altman_window.png';
export const CFG = { horizon: 560, fsK: .00272, light: [1, -.5], warm: '#ffc47a',
  altman: [1420, 850], assistant: [1175, 862], glass: [400, 0, 1660, 700],
  fg: { desk: [[0, 770], [340, 735], [600, 745], [1150, 770], [1156, 800], [1138, 822], [1138, 1080], [0, 1080]] },
  views: { wide: { cx: 1100, cy: 540, k: 1.0 }, cu: { cx: 1420, cy: 300, k: 2.2 }, two: { cx: 1320, cy: 420, k: 1.5 } } };
export const views = CFG.views;
const LOC = makeLoc(alPlate, CFG);
export const A = LOC.A, fsAt = LOC.fsAt, scene = LOC.draw;
// отражение героя в стекле окна: тот же рисунок, зеркально, полупрозрачно, только в пределах стекла (k 0..1)
let rB = null;
export function reflection(ctx, v, t, T, opt, k) { if (k <= .01) return; const [x0, y0, x1, y1] = CFG.glass, P0 = toS(v, [x0, y0]), P1 = toS(v, [x1, y1]);
  if (!rB) { rB = document.createElement('canvas'); rB.width = W; rB.height = H; } const x = rB.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, W, H);
  person(x, v, t, T, { ...opt, shadow: false, mouth: 'flat' });
  ctx.save(); ctx.beginPath(); ctx.rect(P0[0], P0[1], P1[0] - P0[0], P1[1] - P0[1]); ctx.clip(); ctx.globalAlpha = .22 * k; ctx.globalCompositeOperation = 'screen';
  const F = toS(v, opt.at); ctx.translate(F[0] - 260 * v.k, 0); ctx.scale(-1, 1); ctx.translate(-F[0], 0); ctx.filter = 'blur(2px)'; ctx.drawImage(rB, 0, 0); ctx.restore(); }
export { W, H };
