// ГОТОВО: L16 зал Colossus внутри (гл. 5–6, исполнитель B): плейт прохода, стойка в проходе, масштаб, свет, ворота в торце, дальние ряды.
// staging/colossus_int.js — L16 (assets/bg_colossus_interior.png): бесконечный проход между стойками, точка схода ≈ (960, 640).
// Точки плейта: пол прохода — между основаниями стоек (у y 760: x ≈ 590–1330; у y 900: x ≈ 330–1580); ближние стойки слева 0–300 и справа
//   1660–1920 (ручки дверец ≈ (75, 515) и (1845, 515)); вторые стойки 330–590 (лицевая сторона до y ≈ 800) и 1340–1600; бра на колоннах (320, 260), (1590, 260).
// Масштаб: стойка ~2.2 м = 280 px у ступней y 720 -> fs = .0032·(y − 640): у y 770 рост фигуры ≈ 360 px. Герои стоят в проходе (ступни y 740–800).
// Свет — потолочные лампы и зелёные огни: noirShade([.3, -1]). Переднего плана нет (герои в проходе, стойки по бокам).
import { W, H, toS, glowSpot } from './common.js';
import { makeLoc } from './B_kit.js';
import intPlate from '../../assets/bg_colossus_interior.png';
export const CFG = { horizon: 640, fsK: .0032, light: [.3, -1], warm: '#ffd9a0',
  jensen: [880, 770], guard: [1080, 780], rackL: [735, 560], handleR: [1845, 515],
  far: { L: [[800, 560, 720], [850, 585, 700], [885, 600, 690]], R: [[1120, 560, 720], [1075, 585, 700], [1040, 600, 690]] },   // дальние стойки: x, верх, низ
  views: { wide: { cx: 960, cy: 560, k: 1.15 }, far: { cx: 960, cy: 600, k: 1.9 }, jensen: { cx: 860, cy: 560, k: 2.4 }, guard: { cx: 1080, cy: 560, k: 2.6 } } };
export const views = CFG.views;
const LOC = makeLoc(intPlate, CFG);
export const A = LOC.A, fsAt = LOC.fsAt, scene = LOC.draw;
const c01 = u => Math.max(0, Math.min(1, u));
// дальние ряды загораются: k 0..1 — по очереди от ближних к дальним (огни-точки на лицевых сторонах дальних стоек)
export function farRows(ctx, v, t, k) { if (k <= 0) return; ctx.save(); ctx.globalCompositeOperation = 'screen';
  ['L', 'R'].forEach(sd => CFG.far[sd].forEach(([x, y0, y1], i) => { const q = c01(k * 3.2 - i * .7); if (q <= 0) return;
    for (let j = 0; j < 7; j++) { const P = toS(v, [x + (sd === 'L' ? -1 : 1) * (j % 2) * 6, y0 + (y1 - y0) * j / 7]), r = (7 - i * 1.5) * v.k;
      ctx.fillStyle = `rgba(120,255,160,${.85 * q})`; ctx.beginPath(); ctx.arc(P[0], P[1], Math.max(1.2, r * .5), 0, 7); ctx.fill(); }
    const C = toS(v, [x, (y0 + y1) / 2]); glowSpot(ctx, C[0], C[1], 60 * v.k, '90,255,140', .35 * q); })); ctx.restore(); }
// ворота в торце зала: створки расходятся, из щели — полоса света по полу к камере; open 0..1
export function gate(ctx, v, open) { const G = [900, 535, 1020, 690], gap = 34 * open, P0 = toS(v, [G[0], G[1]]), P1 = toS(v, [G[2], G[3]]), mx = (P0[0] + P1[0]) / 2, gp = gap * v.k;
  ctx.save(); const w = P1[0] - P0[0], h = P1[1] - P0[1];
  if (open > 0) { ctx.save(); ctx.globalCompositeOperation = 'screen'; const B = toS(v, [960, 1080]), g = ctx.createLinearGradient(0, P1[1], 0, B[1]); g.addColorStop(0, `rgba(255,236,190,${.55 * open})`); g.addColorStop(1, 'rgba(255,230,180,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(mx - gp / 2, P1[1]); ctx.lineTo(mx + gp / 2, P1[1]); ctx.lineTo(mx + gp * 9, B[1]); ctx.lineTo(mx - gp * 9, B[1]); ctx.closePath(); ctx.fill();
    ctx.fillStyle = `rgba(255,246,220,${.95 * open})`; ctx.fillRect(mx - gp / 2, P0[1], gp, h); glowSpot(ctx, mx, P0[1] + h * .5, 120 * v.k, '255,236,190', .5 * open); ctx.restore(); }
  for (const sd of [-1, 1]) { const x0 = sd < 0 ? P0[0] : mx + gp / 2, x1 = sd < 0 ? mx - gp / 2 : P1[0];
    ctx.fillStyle = '#1c2a2e'; ctx.fillRect(x0, P0[1], x1 - x0, h); ctx.strokeStyle = '#0a1012'; ctx.lineWidth = 2 * v.k; ctx.strokeRect(x0, P0[1], x1 - x0, h);
    ctx.strokeStyle = 'rgba(120,200,190,.25)'; for (let i = 1; i < 5; i++) { ctx.beginPath(); ctx.moveTo(x0, P0[1] + h * i / 5); ctx.lineTo(x1, P0[1] + h * i / 5); ctx.stroke(); } }
  ctx.fillStyle = '#e8c040'; ctx.fillRect(P0[0], P0[1] - 6 * v.k, w, 5 * v.k); ctx.restore(); }
export { W, H };
