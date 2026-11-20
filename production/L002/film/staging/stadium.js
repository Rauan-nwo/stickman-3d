// ГОТОВО: L23 пустой стадион (гл. 5, исполнитель B): плейт, поле, масштаб, табло, прожекторы, трибуны, бортик переднего плана.
// staging/stadium.js — L23 (assets/bg_empty_stadium.png): ночь, прожекторы (центры ≈ (130,135), (420,230), (1505,230), (1790,130)),
//   табло 775–1150 × 320–470 (экран 790–1140 × 330–460), нижний ярус трибун y 600–715, поле y 730–915 (дальняя бровка ≈ 735, ближняя ≈ 915),
//   бортик-ограждение переднего плана y 915–1000, ворота слева 80–225 × 695–775.
// Масштаб: ворота 2.44 м = 80 px у y 775 -> fs = .00175·(y − 735): у ближней бровки (y 905) рост ≈ 255 px. Свет — прожекторы сверху: noirShade([.4, -1]).
// Передний план: бортик (маска fence) — закрывает ступни стоящих за ним.
import { W, H, toS, glowSpot } from './common.js';
import { makeLoc } from './B_kit.js';
import stPlate from '../../assets/bg_empty_stadium.png';
export const CFG = { horizon: 735, fsK: .00175, light: [.4, -1], warm: '#fff0c8',
  lights: [[130, 135, 85], [420, 230, 70], [1505, 230, 70], [1790, 130, 85]], board: [790, 330, 1140, 460],
  coach: [760, 905], usher: [1080, 905], mascotSeat: [1290, 655],
  fg: { fence: [[0, 925], [1920, 905], [1920, 1080], [0, 1080]] },
  views: { wide: { cx: 960, cy: 540, k: 1.0 }, field: { cx: 960, cy: 640, k: 1.4 } } };
export const views = CFG.views;
const LOC = makeLoc(stPlate, CFG);
export const A = LOC.A, fsAt = LOC.fsAt, scene = LOC.draw;
// прожекторы: on[i] 0..1 — горит (0 — погашен: тёмная заливка поверх плейта и притушенный луч)
export function floods(ctx, v, on) { CFG.lights.forEach(([x, y, r], i) => { const k = on[i] ?? 1, P = toS(v, [x, y]);
  if (k < 1) { ctx.save(); ctx.translate(P[0], P[1]); ctx.rotate(i < 2 ? .2 : -.2); ctx.fillStyle = `rgba(20,24,34,${(1 - k) * .93})`; ctx.beginPath(); ctx.roundRect(-r * v.k, -r * .78 * v.k, 2 * r * v.k, 1.56 * r * v.k, 8 * v.k); ctx.fill(); ctx.restore();
    ctx.save(); ctx.globalCompositeOperation = 'multiply'; const B = toS(v, [x + (i < 2 ? 260 : -260), y + 300]), g = ctx.createRadialGradient(B[0], B[1], 0, B[0], B[1], 420 * v.k); g.addColorStop(0, `rgba(80,90,110,${(1 - k) * .5})`); g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g; ctx.fillRect(B[0] - 420 * v.k, B[1] - 420 * v.k, 840 * v.k, 840 * v.k); ctx.restore(); }
  if (k > 0) glowSpot(ctx, P[0], P[1], r * 2.2 * v.k, '255,240,200', .25 * k); }); }
// табло: текст на экране табло (на самой вещи)
export function board(ctx, v, text, k = 1, col = '#ffd23a') { if (k <= 0) return; const [x0, y0, x1, y1] = CFG.board, P0 = toS(v, [x0, y0]), P1 = toS(v, [x1, y1]);
  ctx.save(); ctx.fillStyle = `rgba(10,16,30,${.92 * Math.min(1, k * 2)})`; ctx.fillRect(P0[0], P0[1], P1[0] - P0[0], P1[1] - P0[1]);
  ctx.fillStyle = col; ctx.globalAlpha = Math.min(1, k * 2); ctx.font = `900 ${Math.round((y1 - y0) * .62 * v.k)}px Bahnschrift, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.shadowColor = col; ctx.shadowBlur = 18 * v.k; ctx.fillText(text, (P0[0] + P1[0]) / 2, (P0[1] + P1[1]) / 2 + 4 * v.k, (P1[0] - P0[0]) * .92); ctx.restore(); }
export { W, H };
