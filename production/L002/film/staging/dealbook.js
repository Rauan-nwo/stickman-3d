// ГОТОВО: L19 сцена DealBook (гл. 7, исполнитель B): плейт, два кресла (сиденья), масштаб сидящих, маски внешних подлокотников, экран-задник, столик.
// staging/dealbook.js — L19 (assets/bg_dealbook_stage.png): сцена, прожекторы сверху, синий экран-задник 300–1620 × 140–600, кресла:
//   левое 420–760 × 520–830 (сиденье ≈ (630, 705), внешний подлокотник 440–560), правое 1165–1500 (сиденье ≈ (1290, 705), внешний 1370–1500),
//   столик 795–1130 × 665–830 (столешница y ≈ 690, бокалы 845–900 и 1030–1080, ваза 930–1000), зрительный зал — ряды кресел y 930–1080.
// Интервьюер (без имени, не узнаваем) — в левом кресле лицом вправо (sitR), Маск — в правом лицом влево (sitL); fs сидящих .63 (кресло ~1 м = 310 px).
// Свет — прожекторы сверху: noirShade([.2, -1]), холодно-тёплый. Маски: внешние подлокотники перекрывают бедро сидящего.
import { W, H, toS, glowSpot } from './common.js';
import { makeLoc } from './B_kit.js';
import dbPlate from '../../assets/bg_dealbook_stage.png';
export const CFG = { horizon: 560, fsK: .002, light: [.2, -1], warm: '#ffe6c8', fsSeat: .63,
  seatL: [630, 705], seatR: [1290, 705], table: [960, 690], screen: [300, 140, 1620, 600],
  fg: { armL: [[440, 660], [450, 632], [540, 628], [558, 650], [560, 795], [442, 800]], armR: [[1372, 670], [1380, 645], [1470, 640], [1500, 660], [1500, 790], [1380, 800]] },
  views: { wide: { cx: 960, cy: 560, k: 1.1 }, musk: { cx: 1260, cy: 470, k: 2.3 }, interv: { cx: 660, cy: 470, k: 2.3 }, table: { cx: 960, cy: 670, k: 3.6 } } };
export const views = CFG.views;
const LOC = makeLoc(dbPlate, CFG);
export const A = LOC.A, fsAt = LOC.fsAt, scene = LOC.draw;
// текст на экране-заднике (на самой вещи): k 0..1 — проявляется
export function screenText(ctx, v, text, k = 1) { if (k <= 0) return; const [x0, y0, x1, y1] = CFG.screen, P = toS(v, [(x0 + x1) / 2, y0 + (y1 - y0) * .42]);
  ctx.save(); ctx.globalAlpha = Math.min(1, k * 2); ctx.fillStyle = '#f4f0ff'; ctx.shadowColor = '#8aa0ff'; ctx.shadowBlur = 20 * v.k; ctx.font = `900 ${Math.round(110 * v.k)}px Bahnschrift, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(text, P[0], P[1], (x1 - x0) * .8 * v.k); ctx.restore(); }
export { W, H };
