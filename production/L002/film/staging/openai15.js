// ГОТОВО: L06 лофт OpenAI 2015 (гл. 2) — плейт, точки у доски, масштаб, свет, маски столиков, доска, вечер, дверь с матовым стеклом, базовые кадры.
// staging/openai15.js — L06 (assets/bg_openai_2015_office.png): тёплый день, окна слева (до x 900), маркерная доска на ножках 1051–1505 × 273–645
//   (поверхность 1062–1495 × 285–545), стол в центре 373–790 (столешница y 564–600), холодильник 1545–1655, кухня справа; передний план —
//   диван слева (0–500 × 673–1073), журнальный столик 273–827 × 909–1073, стол справа 1400–1920 (столешница y 700–836) с креслом 1455–1710.
// Масштаб: горизонт (вода за мостом) ≈ y 418; рост ≈ 1.64·(y − 418) -> fs = рост / 860 (ступни y 700 -> fs .54).
// Свет: из окон слева, тёплый дневной — noirShade([-1, -.35]).
import { makeLoc, scene, onQuad, toS, glowSpot, W, H, clamp, lerp } from './kitA.js';
import src from '../../assets/bg_openai_2015_office.png';

export const fsAt = y => 1.64 * (y - 418) / 860;
export const CFG = {
  fs: .54, light: [-1, -.35], warm: '#ffd08a',
  musk: [985, 700], altman: [1330, 730],               // у доски (Маск — слева от доски, Альтман — перед её правой частью)
  board: [[1062, 285], [1495, 285], [1495, 545], [1062, 545]],
  box: [600, 588],                                      // коробка на центральном столе (#49)
  fg: {
    deskR: { y: 1020, poly: [[1400, 700], [1920, 690], [1920, 845], [1880, 845], [1870, 1080], [1840, 1080], [1830, 850], [1460, 850], [1450, 1000], [1420, 1000], [1415, 850], [1400, 840]] },
    chairR: { y: 1030, poly: [[1470, 700], [1560, 690], [1610, 720], [1620, 860], [1700, 880], [1710, 940], [1620, 960], [1640, 1018], [1460, 1018], [1500, 950], [1460, 900], [1470, 860]] },
    sofa: { y: 1075, poly: [[0, 673], [200, 673], [380, 720], [480, 760], [500, 860], [470, 1073], [0, 1073]] },
    table: { y: 1078, poly: [[273, 935], [400, 909], [827, 909], [827, 1073], [273, 1073]] },
  },
  views: { wide: { cx: 1100, cy: 560, k: 1.35 }, board: { cx: 1180, cy: 470, k: 2.0 }, musk: { cx: 1000, cy: 400, k: 2.5 }, altman: { cx: 1330, cy: 400, k: 2.5 },
    two: { cx: 1150, cy: 470, k: 1.75 }, zero: { cx: 1215, cy: 420, k: 4.2 }, box: { cx: 600, cy: 520, k: 3.6 } },
};
export const L = makeLoc(src, CFG), views = CFG.views;
export const loft = (ctx, v, t, T, o = {}) => { const r = scene(ctx, L, v, t, T, o); if (o.evening && !o.solo) evening(ctx, o.evening); return r; };
export const board = (ctx, v, draw) => onQuad(ctx, v, CFG.board, 433, 260, draw);
// вечер: тёплое притемнение всего кадра (постоянное на весь план, не мигает) — #45–47 «вечер»
export function evening(ctx, k = 1) { ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = `rgba(${Math.round(255 - 95 * k)},${Math.round(255 - 135 * k)},${Math.round(255 - 120 * k)},1)`; ctx.fillRect(0, 0, W, H); ctx.restore(); }
// дверь с матовым стеклом во весь кадр (#50): close 0..1 — створка закрывается; sil(ctx, x, y, w, h) — силуэты за стеклом
export function glassDoor(ctx, close, sil) {
  const fx = 560, fy = 60, fw = 800, fh = 1020, open = 1 - clamp(close), lw = fw * (.08 + .92 * (1 - open * .82));
  ctx.save(); ctx.fillStyle = '#3a2418'; ctx.fillRect(fx - 40, fy - 40, fw + 80, fh + 80); ctx.fillStyle = '#120c0a'; ctx.fillRect(fx, fy, fw, fh);   // коробка двери, тёмный проём
  ctx.fillStyle = 'rgba(255,214,150,.18)'; ctx.fillRect(fx, fy, fw, fh);
  ctx.save(); ctx.beginPath(); ctx.rect(fx, fy, lw, fh); ctx.clip();
  ctx.fillStyle = '#6a4630'; ctx.fillRect(fx, fy, lw, fh);
  const gx = fx + lw * .12, gy = fy + 90, gw = lw * .76, gh = fh * .55; ctx.fillStyle = '#d8d2c4'; ctx.fillRect(gx, gy, gw, gh);
  if (sil) { ctx.save(); ctx.beginPath(); ctx.rect(gx, gy, gw, gh); ctx.clip(); sil(ctx, gx, gy, gw, gh); ctx.restore(); }
  ctx.fillStyle = 'rgba(255,255,255,.18)'; ctx.fillRect(gx, gy, gw, gh); ctx.strokeStyle = '#2a1a10'; ctx.lineWidth = 10; ctx.strokeRect(gx, gy, gw, gh);
  ctx.fillStyle = 'rgba(40,24,14,.85)'; ctx.font = `700 ${Math.round(gw * .1)}px Bahnschrift, sans-serif`; ctx.textAlign = 'center'; ctx.fillText('OpenAI', gx + gw / 2, gy + gh * .16, gw * .8);
  ctx.fillStyle = '#c8a050'; ctx.beginPath(); ctx.arc(fx + lw - 46, fy + fh * .58, 16, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = '#141014'; ctx.lineWidth = 4; ctx.stroke();
  ctx.restore(); ctx.strokeStyle = '#141014'; ctx.lineWidth = 6; ctx.strokeRect(fx, fy, lw, fh); ctx.restore();
}
export { glowSpot };
