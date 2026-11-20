// ГОТОВО: L22 боксёрский зал ночью (гл. 3) — плейт, боксёр и тренер на ринге, гонг на угловой стойке, базовые кадры.
// staging/gym.js — L22 (assets/bg_boxing_gym.png): ночь, лампа над рингом (980, 130), окна на город; ринг — настил 418–1645 × 709–800
//   (передней стороны канатов нет — герои открыты), угловые стойки 345–418 и 1555–1627 (верх y ≈ 510), лесенка 1300–1573 × 820–1000, груша слева 110–290.
// Масштаб: стойка ринга ~1.3 м = 280 px -> ступни на настиле y 780: fs .45 (рост ~390 px). Свет — лампа сверху по центру: noirShade([0, -1]).
import { makeLoc, scene, toS, glowSpot, W, H, clamp, lerp } from './kitA.js';
import src from '../../assets/bg_boxing_gym.png';

export const CFG = {
  fs: .45, light: [.15, -1], warm: '#ffc47a',
  boxer: [820, 780], coach: [1110, 780], exit: [1500, 790],
  bell: [395, 600],                                     // гонг на левой угловой стойке
  views: { wide: { cx: 970, cy: 560, k: 1.25 }, two: { cx: 965, cy: 580, k: 1.75 }, coach: { cx: 1250, cy: 520, k: 2.8 }, boxer: { cx: 680, cy: 520, k: 2.8 },   // на крупном одного второй целиком вне кадра
    back: { cx: 820, cy: 560, k: 2.6 } },
};
export const L = makeLoc(src, CFG), views = CFG.views;
export const ring = (ctx, v, t, T, o) => scene(ctx, L, v, t, T, o);
// гонг: латунная чашка на стойке; u — время после удара (волны)
export function gong(ctx, v, u) { const P = toS(v, CFG.bell), r = 26 * v.k, sh = u > 0 && u < .6 ? Math.sin(u * 60) * 3 * v.k * (1 - u / .6) : 0;
  ctx.save(); ctx.translate(P[0] + sh, P[1]); ctx.fillStyle = '#3a2a1a'; ctx.fillRect(-4 * v.k, -r * 1.4, 8 * v.k, r * .6);
  const g = ctx.createRadialGradient(-r * .3, -r * .3, 0, 0, 0, r); g.addColorStop(0, '#f6d27a'); g.addColorStop(1, '#9a6a20'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, r, Math.PI, 0); ctx.lineTo(r, r * .2); ctx.lineTo(-r, r * .2); ctx.closePath(); ctx.fill();
  ctx.lineWidth = 3 * v.k; ctx.strokeStyle = '#141014'; ctx.stroke(); ctx.restore();
  if (u > 0 && u < 1) { ctx.save(); ctx.globalCompositeOperation = 'screen'; for (let i = 0; i < 3; i++) { const q = u - i * .1; if (q <= 0) continue; ctx.strokeStyle = `rgba(255,230,160,${.6 * (1 - q)})`; ctx.lineWidth = 4 * v.k; ctx.beginPath(); ctx.arc(P[0], P[1], r * (1.4 + q * 5), 0, Math.PI * 2); ctx.stroke(); } ctx.restore();
    glowSpot(ctx, P[0], P[1], r * 4, '255,220,150', .5 * (1 - u)); } }
export { glowSpot };
