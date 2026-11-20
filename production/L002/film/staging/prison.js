// ГОТОВО: L14 комната отдыха тюрьмы (гл. 1 — кадр #25 ведущего, гл. 3–4 — исполнитель A): плейт, ТВ, тень-призрак, табуреты, заключённый, маски, базовые кадры.
// staging/prison.js — L14 комната отдыха тюрьмы (assets/bg_prison_tv_room.png): холодный свет ламп сверху, ТВ на кронштейне справа (экран 1215–1580 × 160–435),
//   окно с решёткой 350–850 × 190–555, стена из блоков до y ≈ 600, стол 400–1500 (столешница y 680–800), табуреты переднего ряда (верх ≈ 870):
//   400–640, 830–1070, 1270–1500; боковые столы у краёв.
// Бэнкман-Фрид в тюрьме (гл. 4) — с лицом, в робе (sbfPrison) на правом табурете у ТВ (осуждён — правило 3 не действует); тень на стене (wallShadow) — тизер гл. 3 (#147).
// Заключённый (INMATE, вымышленный) сидит на левом табурете (pin 'seat', fs .8), Бэнкман-Фрид — на правом.
// Кадр #25 (гл. 1, ведущий): views.tv, ghost, room({ ghost }) — не менять.
import { W, H, toS, plate, img, lazy, castShadow, silhouette, glowSpot } from './common.js';
import { person } from '../chars_L2.js';
import { sbfPrison } from '../chars_L2.js';
import { makeLoc, scene, onQuad, clamp, lerp } from './kitA.js';
import tvPlate from '../../assets/bg_prison_tv_room.png';
export const CFG = { views: { tv: { cx: 1260, cy: 400, k: 1.7 }, wide: { cx: 960, cy: 560, k: 1.18 }, two: { cx: 960, cy: 620, k: 1.45 }, inmate: { cx: 560, cy: 560, k: 2.3 },
    sbf: { cx: 1330, cy: 520, k: 2.2 }, table: { cx: 960, cy: 720, k: 3.4 }, wall: { cx: 1180, cy: 400, k: 2.6 } },
  ghost: { at: [1050, 905], fs: .7 }, wallY: 605,
  fs: .8, light: [.4, -1], warm: '#d8fff0',
  inmate: [520, 880], sbfSeat: [1385, 885],
  screen: [[1222, 168], [1572, 168], [1572, 428], [1222, 428]],
  fg: { table: { y: 1080, poly: [[400, 700], [440, 680], [1460, 680], [1500, 700], [1500, 800], [400, 800]] },
    stools: { y: 1200, polys: [[[400, 870], [430, 850], [610, 850], [640, 870], [640, 905], [560, 915], [560, 1080], [480, 1080], [480, 915], [400, 905]],
      [[830, 870], [860, 850], [1040, 850], [1070, 870], [1070, 905], [990, 915], [990, 1080], [910, 1080], [910, 915], [830, 905]],
      [[1270, 870], [1300, 850], [1470, 850], [1500, 870], [1500, 905], [1425, 915], [1425, 1080], [1345, 1080], [1345, 915], [1270, 905]]] } } };
export const views = CFG.views;
const I = { plate: img(tvPlate) };
export const A = lazy([I.plate], () => ({ plate: I.plate }));
const SBF = sbfPrison();
export const LOC = makeLoc(tvPlate, CFG);
// тень человека в робе на стене у ТВ (самого человека в кадре нет — правило 3): k 0..1 — проступает
export function room(ctx, v, t, T, o = {}) {
  const a = A(); if (!a) return; if (!o.solo) plate(ctx, a.plate, v);
  if (o.ghost > .001 && !o.solo) { const B = toS(v, [0, CFG.wallY]); ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, B[1]); ctx.clip(); castShadow(ctx, x => person(x, v, t, T, { C: SBF, at: CFG.ghost.at, fs: CFG.ghost.fs, view: 'threeQuarter', facing: 1, keys: [[0, 'neutral']], light: [-1, -1], look: [.6, -.3] }),
    [1, 0, -.12, 1, 60, -40], .42 * o.ghost, 7, 'rgb(14,26,24)'); ctx.restore(); }
}
// ---------- гл. 3–4 (исполнитель A) ----------
// тень Бэнкман-Фрида на стене (k — проявление; o: view, facing, keys, R/L — руки, at, fs, m — матрица сдвига/скоса)
export function wallShadow(ctx, v, t, T, k, o = {}) { if (k <= .001) return; const B = toS(v, [0, CFG.wallY]); ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, B[1]); ctx.clip();
  castShadow(ctx, x => person(x, v, t, T, { C: SBF, at: CFG.ghost.at, fs: CFG.ghost.fs, view: 'threeQuarter', facing: 1, keys: [[0, 'neutral']], light: [-1, -1], look: [.6, -.3], mouth: 'flat', ...o }),
    o.m || [1, 0, -.12, 1, 60, -40], .42 * k, 7, 'rgb(14,26,24)'); ctx.restore(); }
// экран ТВ: draw(x, w, h) на плоскости экрана (350 × 260)
export const tvScreen = (ctx, v, draw, a = 1) => onQuad(ctx, v, CFG.screen, 350, 260, draw, a);
// эфир на тюремном ТВ (биржа: линия роста, тикер ANT); jump 0..1 — цифра снова прыгает вверх
export function tvNews(x, w, h, t, jump = 0) { x.fillStyle = '#0c1a2a'; x.fillRect(0, 0, w, h); x.fillStyle = '#2a4a8a'; x.fillRect(0, h * .78, w, h * .22);
  x.font = `800 ${Math.round(h * .1)}px Bahnschrift, sans-serif`; x.fillStyle = '#f2f6ff'; x.textAlign = 'left'; x.fillText('LIVE · NEW YORK', w * .05, h * .14);
  x.strokeStyle = '#5df08a'; x.lineWidth = h * .025; x.beginPath(); for (let i = 0; i <= 20; i++) { const u = i / 20; const y = h * (.65 - .35 * u - .08 * Math.sin(u * 9) - (u > .8 ? .15 * jump : 0)); i ? x.lineTo(w * (.05 + .9 * u), y) : x.moveTo(w * .05, y); } x.stroke();
  x.font = `900 ${Math.round(h * .13)}px Bahnschrift, sans-serif`; x.fillStyle = '#7dffa6'; x.fillText(`ANT ▲ ${jump > .5 ? '+41%' : '+34%'}`, w * .05, h * .92); }
export const hall = (ctx, v, t, T, o) => scene(ctx, LOC, v, t, T, o);
export { glowSpot, clamp, lerp };
