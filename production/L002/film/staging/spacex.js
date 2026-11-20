// ГОТОВО: L17 переговорная SpaceX (гл. 5–6, исполнитель B): плейт, точки у стола, масштаб, свет, маска стола, экран на стене, полка с ракетами.
// staging/spacex.js — L17 (assets/bg_spacex_boardroom.png): ночь, окно на стартовый стол, стеклянный стол (дальняя кромка y ≈ 765, x 545–1395;
//   ближние углы (160, 935) и (1752, 935), передняя кромка до y ≈ 998), лампа 855–1010 × 640–770, растение 990–1140, стаканы 738–800 и 1160–1225,
//   блокноты 510–725 и 1225–1430 × 790–835; полка с моделями ракет 75–420 × 160–450; экран на стене справа (углы ≈ (1612,230), (1896,152), (1896,492), (1612,492)).
// Герои стоят у дальней кромки стола перед креслами (ступни y 830 скрыты столом — маска table): группы слева L1 (400), L2 (590), справа R1 (1330), R2 (1510).
// Масштаб: кресло ~1.15 м = 270 px -> fs = .0015·(y − 510): у y 830 рост ≈ 410 px. Свет — лампа на столе в центре: у левой группы свет справа (LIGHT_L),
//   у правой — слева (LIGHT_R).
import { W, H, toS, glowSpot } from './common.js';
import { makeLoc } from './B_kit.js';
import sxPlate from '../../assets/bg_spacex_boardroom.png';
export const CFG = { horizon: 510, fsK: .0015, reachY: 766, light: [1, .2], warm: '#ffcc88',
  L1: [400, 830], L2: [590, 830], R1: [1330, 830], R2: [1510, 830], lamp: [930, 680], shelf: [[180, 230], [285, 270], [365, 290]],
  screen: [[1612, 230], [1896, 152], [1896, 492], [1612, 492]], padL: [615, 812], padR: [1330, 812],
  fg: { table: [[545, 764], [1395, 764], [1752, 935], [1750, 990], [1700, 998], [210, 998], [158, 985], [160, 935]] },
  views: { wide: { cx: 960, cy: 560, k: 1.05 }, left: { cx: 500, cy: 560, k: 1.9 }, right: { cx: 1420, cy: 560, k: 1.9 } } };
export const LIGHT_L = [1, .2], LIGHT_R = [-1, .2];
export const views = CFG.views;
const LOC = makeLoc(sxPlate, CFG);
export const A = LOC.A, fsAt = LOC.fsAt, scene = LOC.draw;
// слайд на экране стены (аффинно по трём углам экрана): fn(ctx, 600, 400)
export function screenSlide(ctx, v, fn, k = 1) { if (k <= 0) return; const [a, b, , d] = CFG.screen.map(P => toS(v, P)), w = 600, h = 400;
  ctx.save(); ctx.globalAlpha = Math.min(1, k * 2); ctx.setTransform((b[0] - a[0]) / w, (b[1] - a[1]) / w, (d[0] - a[0]) / h, (d[1] - a[1]) / h, a[0], a[1]); fn(ctx, w, h); ctx.restore(); }
// дымок из модели ракеты на полке: u — время от «пуска»
export function rocketSmoke(ctx, v, u, i = 1) { if (u < 0 || u > 2.5) return; const [x, y] = CFG.shelf[i];
  ctx.save(); for (let j = 0; j < 8; j++) { const q = u - j * .07; if (q <= 0) continue; const P = toS(v, [x + Math.sin(j * 1.9 + q * 2) * 14, y + 140 - q * 70 + j * 4]), r = (16 + q * 46) * v.k;
    const g = ctx.createRadialGradient(P[0], P[1], 0, P[0], P[1], r), al = .7 * Math.max(0, 1 - q / 2.5); g.addColorStop(0, `rgba(220,214,206,${al})`); g.addColorStop(1, 'rgba(200,196,190,0)'); ctx.fillStyle = g; ctx.fillRect(P[0] - r, P[1] - r, r * 2, r * 2); }
  const B = toS(v, [x, y + 150]); glowSpot(ctx, B[0], B[1], 30 * v.k, '255,170,80', .5 * Math.max(0, 1 - u)); ctx.restore(); }
export { W, H };
