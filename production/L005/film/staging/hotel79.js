// ГОТОВО: L09-hotel79 — плейт, точки, масштаб, маски, базовые кадры (лист staging/locations_marks.jpg).
// staging/hotel79.js — НОВОЕ. Плейт: staging/plates/bg_hotel79.png. Сгенерировано plates/gen_modules.py из plates/plates.json — правки разметки
//   делать в plates/make_plates.py и перегенерировать.
// L09: номер отеля 1979 — шейхи на диване sofaR (stance sitL — лицом влево), Банкер на sofaL (sitR); рукопожатие над журнальным столом; кофейник — плейт.
// Точки: center, frontL, frontR, sofaL(сид.), sofaR(сид.), armchair(сид.). Кадры: wide, table, sofaL, sofaR, two. Маски: —. Плоскости: tabletop.
import { makeLoc, onQuad, onQuad25, toS } from './kit.js';
import PL from './plates/plates.json';
import src from './plates/bg_hotel79.png';

export const L = makeLoc(src, PL['hotel79']), CFG = L.CFG, views = L.views, fsAt = L.fsAt;
export const draw = (ctx, v, t, T, o) => L.draw(ctx, v, t, T, o);

// надпись/картинка на плоскости плейта (quads из plates.json): draw(x, w, h) в координатах плоскости w×h (ширина/высота — по сторонам четырёхугольника);
// v — вид {cx, cy, k} или 2,5D-камера (L.move/L.cam25): тогда углы плоскости проецируются по глубине своего слоя
export const plane = (ctx, v, name, draw, alpha = 1) => { const Q = L.quad(name), w = Math.hypot(Q[1][0] - Q[0][0], Q[1][1] - Q[0][1]), h = Math.hypot(Q[3][0] - Q[0][0], Q[3][1] - Q[0][1]);
  if (v && v.rig) onQuad25(ctx, L, v, name, w, h, draw, alpha); else onQuad(ctx, v, Q, w, h, draw, alpha); };
