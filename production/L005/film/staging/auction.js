// ГОТОВО: L23-auction — плейт, точки, масштаб, маски, базовые кадры (лист staging/locations_marks.jpg).
// staging/auction.js — НОВОЕ. Плейт: staging/plates/bg_auction.png. Сгенерировано plates/gen_modules.py из plates/plates.json — правки разметки
//   делать в plates/make_plates.py и перегенерировать.
// L23: Кинленд 1988 — аукционист за кафедрой (rostrum, spotFs .22, маска podium), табло ставок — quad board (суммы кодом); 580 лошадей — шаблон/надписи.
// Точки: frontL, frontR, center, rostrum, tierL(сид.), tierR(сид.). Кадры: wide, ring, rostrum, board. Маски: podium, tierL, tierR. Плоскости: board.
import { makeLoc, onQuad, onQuad25, toS } from './kit.js';
import PL from './plates/plates.json';
import src from './plates/bg_auction.png';

export const L = makeLoc(src, PL['auction']), CFG = L.CFG, views = L.views, fsAt = L.fsAt;
export const draw = (ctx, v, t, T, o) => L.draw(ctx, v, t, T, o);

// надпись/картинка на плоскости плейта (quads из plates.json): draw(x, w, h) в координатах плоскости w×h (ширина/высота — по сторонам четырёхугольника);
// v — вид {cx, cy, k} или 2,5D-камера (L.move/L.cam25): тогда углы плоскости проецируются по глубине своего слоя
export const plane = (ctx, v, name, draw, alpha = 1) => { const Q = L.quad(name), w = Math.hypot(Q[1][0] - Q[0][0], Q[1][1] - Q[0][1]), h = Math.hypot(Q[3][0] - Q[0][0], Q[3][1] - Q[0][1]);
  if (v && v.rig) onQuad25(ctx, L, v, name, w, h, draw, alpha); else onQuad(ctx, v, Q, w, h, draw, alpha); };
