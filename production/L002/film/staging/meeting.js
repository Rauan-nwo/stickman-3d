// ГОТОВО: L18 переговорная в Сан-Франциско (гл. 5–6, исполнитель B): плейт, точки у стола, масштаб, свет, маски стола и кресел, дверь.
// staging/meeting.js — L18 (assets/bg_meeting_room.png): светлый день, окно на Бэй-Бридж; белый стол на переднем плане (дальняя кромка y ≈ 828,
//   x 150–1770; столешница до y 970), на столе — подносы с графином слева 270–530 и справа 1435–1700, растение 885–1100 × 725–900;
//   четыре кресла за столом (спинки 445–650, 735–940, 1060–1265, 1345–1555, верх y ≈ 690); экран на левой стене 25–300 × 205–520; бра справа (1835, 260).
// Герои стоят между креслами и столом (front: 'chairs' — поверх спинок, под столом): точки S1 (590), S2 (820), S3 (1190), S4 (1395), ступни y 905.
// Масштаб: кресло ~1 м = 190 px -> fs = .001424·(y − 610): у y 905 рост ≈ 360 px. Свет — окно позади и бра справа: noirShade([.8, -.5]).
// Двери в плейте нет: «дверь открывается» (#238) — дверь на правой стене рисуется door().
import { W, H, toS, glowSpot } from './common.js';
import { makeLoc } from './B_kit.js';
import mrPlate from '../../assets/bg_meeting_room.png';
const chair = (x0, x1) => [[x0, 830], [x0 + 3, 715], [x0 + 25, 693], [x1 - 25, 693], [x1 - 3, 715], [x1, 830]];
export const CFG = { horizon: 610, fsK: .001424, reachY: 830, light: [.8, -.5], warm: '#fff2dc',
  S1: [590, 905], S2: [820, 905], S3: [1190, 905], S4: [1395, 905], doc: [705, 862],
  fg: { chairs: [chair(445, 650), chair(735, 940), chair(1060, 1265), chair(1345, 1555)],
    table: [[[150, 828], [1770, 828], [1830, 850], [1852, 910], [1840, 970], [1755, 975], [1755, 1080], [175, 1080], [175, 975], [90, 965], [72, 920], [95, 850]],
      [[300, 740], [370, 735], [382, 800], [500, 805], [500, 850], [530, 862], [525, 885], [270, 885], [270, 858], [300, 850]],
      [[885, 770], [960, 722], [1040, 722], [1100, 775], [1085, 900], [905, 900]],
      [[1470, 805], [1600, 800], [1600, 740], [1665, 735], [1670, 850], [1700, 860], [1695, 885], [1435, 885], [1440, 858], [1470, 850]]] },
  views: { wide: { cx: 960, cy: 600, k: 1.12 }, left: { cx: 700, cy: 650, k: 2.0 }, right: { cx: 1290, cy: 650, k: 2.0 } } };
export const views = CFG.views;
const LOC = makeLoc(mrPlate, CFG);
export const A = LOC.A, fsAt = LOC.fsAt, scene = LOC.draw;
// дверь на правой стене (перспектива): open 0..1 — створка уходит, в проёме свет коридора, клин света на полу и столе
export function door(ctx, v, open) { const Q = [[1745, 260], [1880, 215], [1880, 1000], [1745, 905]].map(P => toS(v, P)), o = Math.max(0, Math.min(1, open));
  ctx.save(); ctx.beginPath(); Q.forEach((P, i) => i ? ctx.lineTo(...P) : ctx.moveTo(...P)); ctx.closePath();
  ctx.fillStyle = o > 0 ? '#fff6e0' : '#3a4a6a'; ctx.fill(); ctx.lineWidth = 5 * v.k; ctx.strokeStyle = '#141824'; ctx.stroke();
  if (o > 0) { ctx.save(); ctx.globalCompositeOperation = 'screen'; const g = ctx.createLinearGradient(Q[0][0], 0, Q[0][0] - 900 * v.k, 0); g.addColorStop(0, `rgba(255,240,200,${.4 * o})`); g.addColorStop(1, 'rgba(255,240,200,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(Q[3][0], Q[3][1]); ctx.lineTo(Q[2][0], Q[2][1]); ctx.lineTo(Q[2][0] - 1100 * v.k * o, Q[2][1] + 200 * v.k); ctx.lineTo(Q[3][0] - 700 * v.k * o, Q[3][1] - 40 * v.k); ctx.closePath(); ctx.fill(); ctx.restore(); }
  const w = 1 - o * .85; ctx.beginPath(); ctx.moveTo(...Q[0]); ctx.lineTo(Q[0][0] + (Q[1][0] - Q[0][0]) * w, Q[0][1] + (Q[1][1] - Q[0][1]) * w - 40 * v.k * o); ctx.lineTo(Q[3][0] + (Q[2][0] - Q[3][0]) * w, Q[3][1] + (Q[2][1] - Q[3][1]) * w + 40 * v.k * o); ctx.lineTo(...Q[3]); ctx.closePath();
  ctx.fillStyle = '#5a6a8a'; ctx.fill(); ctx.stroke(); const hx = Q[0][0] + (Q[1][0] - Q[0][0]) * w * .85, hy = (Q[0][1] + Q[3][1]) / 2 + 20 * v.k; ctx.fillStyle = '#c9a54a'; ctx.beginPath(); ctx.arc(hx, hy, 7 * v.k, 0, 7); ctx.fill(); ctx.restore(); }
export { W, H };
