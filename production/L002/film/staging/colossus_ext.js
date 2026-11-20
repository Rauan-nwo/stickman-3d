// ГОТОВО: L15 завод Colossus снаружи (гл. 1 #26 — кадр ведущего не менялся; гл. 5 — исполнитель B): плейт, пар, тротуар у забора, масштаб, свет.
// staging/colossus_ext.js — L15 завод Colossus в Мемфисе ночью (assets/bg_colossus_exterior.png): четыре газовые турбины с трубами
//   (верх труб ≈ (565,405), (668,380), (797,348), (955,380)), корпус дата-центра справа (освещённая стена 1000–1900 × 380–640, бра ≈ (1060,445),
//   (1235,425), (1462,395)), сетчатый забор y 625–915 (столбы x ≈ 205, 560, 985, 1415, 1825), фонарь слева (столб x 100–150, основание y ≈ 940).
// Стоят на тротуаре перед забором: ступни y 960–1060 (передняя кромка тротуара ≈ 1000, дальше — проезжая часть). Горизонт ≈ y 600:
//   fs = .00082·(y − 600) -> у забора (y 915) фигура ≈ 220 px = рост человека на фоне забора ~2.2 м. Свет — фонарь слева сверху (натрий, тёплый).
// Переднего плана, закрывающего героев, нет (кусты — за тротуаром).
import { W, H, toS, plate, img, lazy } from './common.js';
import { makeLoc } from './B_kit.js';
import extPlate from '../../assets/bg_colossus_exterior.png';
export const CFG = { stacks: [[565, 405], [668, 380], [797, 348], [955, 380]], wall: [1460, 470], turb: [[470, 560], [600, 545], [740, 530], [900, 520]],
  views: { wide: { cx: 960, cy: 540, k: 1.08 }, turb: { cx: 720, cy: 470, k: 2.0 }, fence: { cx: 880, cy: 720, k: 1.5 } },
  horizon: 600, fsK: .00082, light: [-1, -.6], warm: '#ffb866',
  neighbor: [800, 985], neighbor2: [935, 985] };
export const views = CFG.views;
const I = { plate: img(extPlate) };
export const A = lazy([I.plate], () => ({ plate: I.plate }));
const h01 = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
// пар из труб: клубы поднимаются и расплываются вправо-вверх; puff — время выдоха (с) — клубы гуще
export function steam(ctx, v, t, o = {}) {
  ctx.save();
  CFG.stacks.forEach(([x, y], j) => { for (let i = 0; i < 9; i++) { const ph = ((t * .35 + i / 9 + h01(j * 13 + i) * .1) % 1), P = toS(v, [x + ph * 160 + Math.sin(ph * 5 + i) * 12, y - 18 - ph * 260]);
    const boost = o.puff != null && t > o.puff ? Math.exp(-(t - o.puff) * 1.5) * .25 : 0, r = (22 + ph * 70) * v.k;
    const g = ctx.createRadialGradient(P[0], P[1], 0, P[0], P[1], r); const al = (.34 + boost) * (1 - ph); g.addColorStop(0, `rgba(214,200,190,${al})`); g.addColorStop(1, 'rgba(200,190,180,0)');
    ctx.fillStyle = g; ctx.fillRect(P[0] - r, P[1] - r, r * 2, r * 2); } });
  ctx.restore();
}
export function factory(ctx, v, t, o = {}) { const a = A(); if (!a) return; plate(ctx, a.plate, v); steam(ctx, v, t, o); }
// клуб пара из корпуса турбины (рёв): u — время от выдоха, j — турбина
export function roar(ctx, v, u, j = 3, k = 1, dy = 0) { if (u < 0 || u > 2.2) return; const [x, y] = CFG.turb[j];
  ctx.save(); for (let i = 0; i < 7; i++) { const q = u - i * .05; if (q <= 0) continue; const P = toS(v, [x + Math.sin(i * 2.1) * 40 + q * 30, y - 40 + dy - q * 160 - i * 14]), r = (40 + q * 110 + i * 6) * v.k * k;
    const g = ctx.createRadialGradient(P[0], P[1], 0, P[0], P[1], r), al = .55 * Math.max(0, 1 - q / 2.2); g.addColorStop(0, `rgba(226,214,204,${al})`); g.addColorStop(1, 'rgba(210,200,190,0)');
    ctx.fillStyle = g; ctx.fillRect(P[0] - r, P[1] - r, r * 2, r * 2); } ctx.restore(); }
// жар над турбинами: тёплое дрожащее марево (медленно, локально, без изменения яркости кадра)
export function haze(ctx, v, t, k) { if (k <= .01) return; ctx.save(); ctx.globalCompositeOperation = 'screen';
  CFG.turb.forEach(([x, y], j) => { for (let i = 0; i < 4; i++) { const P = toS(v, [x + Math.sin(t * 3 + i * 1.7 + j) * 14, y - 60 - i * 34]), r = (70 - i * 8) * v.k;
    const g = ctx.createRadialGradient(P[0], P[1], 0, P[0], P[1], r); g.addColorStop(0, `rgba(255,150,70,${.16 * k})`); g.addColorStop(1, 'rgba(255,120,50,0)'); ctx.fillStyle = g; ctx.fillRect(P[0] - r, P[1] - r, r * 2, r * 2); } });
  ctx.restore(); }
// сцена с героями (каркас B_kit): плейт -> пар -> герои
const LOC = makeLoc(extPlate, CFG);
export const fsAt = LOC.fsAt;
export function scene(ctx, v, t, T, o = {}) { const under = o.under; return LOC.draw(ctx, v, t, T, { ...o, under: (c, vv) => { if (o.steam !== false) steam(c, vv, t, o); if (under) under(c, vv); } }); }
export { W, H };
