// ГОТОВО: L13 офис FTX на Багамах 2022 (гл. 4) — плейт, Бэнкман-Фрид на мешке, ассистент за столиком, шесть мониторов (зелёные / красные / погасли), базовые кадры.
// staging/bahamas.js — L13 (assets/bg_bahamas_office_2022.png): тёплый день, окно на море и пальму, кресло-мешок слева 60–650 × 590–960,
//   журнальный столик 490–950 × 880–1080, стол справа 900–1850 (столешница y ≈ 600–660) с креслом спинкой к нам, шесть мониторов 1100–1740 × 300–560.
// Бэнкман-Фрид сидит на мешке (pin 'seat' (380, 800), fs .8, лицом вправо — к мониторам), ассистент стоит за столиком (ступни (905, 875), fs .68 — ноги
//   закрыты столиком-маской). Свет — солнце в окне: noirShade([.6, -.6]).
// Производные плейты assets/A_bah_green.png / A_bah_red.png / A_bah_off.png (make_plates_A.py) — открываются по мониторам (MONS, слева направо, сверху вниз).
import { makeLoc, scene, onQuad, toS, plate, glowSpot, W, H, clamp, lerp } from './kitA.js';
import { img, lazy } from './common.js';
import src from '../../assets/bg_bahamas_office_2022.png';
import greenSrc from '../assets/A_bah_green.png';
import redSrc from '../assets/A_bah_red.png';
import offSrc from '../assets/A_bah_off.png';

export const CFG = {
  fs: .8, light: [.6, -.6], warm: '#ffe0a0',
  sbf: [370, 800], assistant: [905, 875], assistantFs: .68,   // ассистент правее: на крупном Бэнкман-Фрида (кадр не левее cx 436) её голова вне кадра
  MONS: [[1100, 318, 1300, 445], [1305, 312, 1510, 448], [1518, 295, 1725, 445], [1100, 450, 1300, 560], [1305, 448, 1505, 560], [1518, 448, 1740, 565]],
  mon0: [[1112, 330], [1290, 326], [1290, 436], [1112, 438]],   // экран левого верхнего монитора (#151)
  fg: {
    table: { y: 1080, poly: [[490, 930], [560, 895], [700, 880], [860, 885], [950, 915], [945, 960], [880, 990], [860, 1080], [830, 1080], [820, 1000], [600, 1000], [590, 1080], [560, 1080], [550, 990], [495, 960]] },
  },
  views: { wide: { cx: 960, cy: 560, k: 1.12 }, sbf: { cx: 420, cy: 560, k: 2.2 }, assistant: { cx: 950, cy: 520, k: 2.3 }, mons: { cx: 1300, cy: 480, k: 1.6 }, mon0: { cx: 1200, cy: 385, k: 5.4 },
    two: { cx: 620, cy: 560, k: 1.6 } },
};
export const L = makeLoc(src, CFG), views = CFG.views;
const I = { g: img(greenSrc), r: img(redSrc), o: img(offSrc) }; const D = lazy([I.g, I.r, I.o], () => I);
// мониторы: kind 'g' | 'r' | 'o', k — сколько мониторов переключилось (0..6, дробное — текущий проявляется)
export function monitors(ctx, v, kind, k) { const a = D(); if (!a || k <= 0) return;
  CFG.MONS.forEach(([x0, y0, x1, y1], i) => { const u = clamp(k - i); if (u <= 0) return; const P = toS(v, [x0, y0]), Q = toS(v, [x1, y1]);
    ctx.save(); ctx.globalAlpha = u; ctx.beginPath(); ctx.rect(P[0], P[1], Q[0] - P[0], Q[1] - P[1]); ctx.clip(); plate(ctx, a[kind], v); ctx.restore(); }); }
export const office = (ctx, v, t, T, o) => scene(ctx, L, v, t, T, o);
export const mon0 = (ctx, v, draw) => onQuad(ctx, v, CFG.mon0, 178, 110, draw);
export { glowSpot };
