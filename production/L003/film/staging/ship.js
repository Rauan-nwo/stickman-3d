// ГОТОВО: L19 палуба в шторм — плейт, точки, масштаб, маски, базовые кадры (проверено листом locations_sheet / marks).
// staging/ship.js — НОВОЕ. Плейт: staging/plates/bg_ship.png. Сгенерировано plates/gen_modules.py из plates/plates.json — правки разметки
//   делать в plates/make_plates.py (рисунок и точки в одном месте) и перегенерировать.
// L19: палуба в шторм, штурвал в центре (meta.wheel c/r — обод на плейте; wheel() рисует поверх героя), тумба — маска pedestal.
// Точки: helm. Кадры: wide, helm. Маски: pedestal. Плоскости: —.
import { makeLoc, onQuad, toS } from './kit.js';
import PL from './plates/plates.json';
import src from './plates/bg_ship.png';

export const L = makeLoc(src, PL['ship']), CFG = L.CFG, views = L.views, fsAt = L.fsAt;
export const draw = (ctx, v, t, T, o) => L.draw(ctx, v, t, T, o);

// колесо штурвала поверх героя (то же, что на плейте: центр/радиус — meta.wheel); rot — поворот (рад), 0 — как на плейте
export function wheel(ctx, v, rot = 0) {
  const { c, r } = L.meta.wheel, P = toS(v, c), R = r * v.k; ctx.save(); ctx.translate(P[0], P[1]); ctx.rotate(rot); ctx.lineCap = 'round';
  for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4, x = Math.cos(a) * (R + 40 * v.k), y = Math.sin(a) * (R + 40 * v.k);
    ctx.strokeStyle = '#3a2414'; ctx.lineWidth = 13 * v.k; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(x, y); ctx.stroke();
    ctx.strokeStyle = '#8a5a30'; ctx.lineWidth = 7 * v.k; ctx.stroke();
    ctx.fillStyle = '#8a5a30'; ctx.strokeStyle = '#120c14'; ctx.lineWidth = 2.5 * v.k; ctx.beginPath(); ctx.arc(Math.cos(a) * (R + 46 * v.k), Math.sin(a) * (R + 46 * v.k), 11 * v.k, 0, 7); ctx.fill(); ctx.stroke(); }
  ctx.strokeStyle = '#2a1a0c'; ctx.lineWidth = 22 * v.k; ctx.beginPath(); ctx.arc(0, 0, R, 0, 7); ctx.stroke();
  ctx.strokeStyle = '#9a6a38'; ctx.lineWidth = 12 * v.k; ctx.stroke();
  ctx.fillStyle = '#b08040'; ctx.strokeStyle = '#120c14'; ctx.lineWidth = 3 * v.k; ctx.beginPath(); ctx.arc(0, 0, 34 * v.k, 0, 7); ctx.fill(); ctx.stroke(); ctx.restore();
}
// точки хвата на ободе (пиксели плейта): угол a (рад) — 0 справа, −π/2 сверху
export const grip = (a, rot = 0) => { const { c, r } = L.meta.wheel; return [c[0] + Math.cos(a + rot) * r, c[1] + Math.sin(a + rot) * r]; };
