// ГОТОВО: L05-kitchen — плейт, точки, масштаб, маски, базовые кадры (лист staging/locations_marks.jpg).
// staging/kitchen.js — БЕРЁМ. Плейт: production/L003/film/staging/plates/bg_kitchen.png. Сгенерировано plates/gen_modules.py из plates/plates.json — правки разметки
//   делать в plates/make_plates.py и перегенерировать.
// L003 kitchen: кухня зрителя — телефоны в доме, $1000 → $4000 → <$400, «родитель въезжает» (дядя Сэм в дверях — постановка).
// Точки: viewer, tvWatch, seatL(сид.), seatR(сид.). Кадры: wide, viewer, tv, mug. Маски: table. Плоскости: tv, fridge, tabletop.
import { makeLoc, onQuad, toS } from './kit.js';
import PL from './plates/plates.json';
import src from '../../../L003/film/staging/plates/bg_kitchen.png';

export const L = makeLoc(src, PL['kitchen']), CFG = L.CFG, views = L.views, fsAt = L.fsAt;
export const draw = (ctx, v, t, T, o) => L.draw(ctx, v, t, T, o);

// надпись/картинка на плоскости плейта (quads из plates.json): draw(x, w, h) в координатах плоскости w×h (ширина/высота — по сторонам четырёхугольника)
export const plane = (ctx, v, name, draw, alpha = 1) => { const Q = L.quad(name); onQuad(ctx, v, Q, Math.hypot(Q[1][0] - Q[0][0], Q[1][1] - Q[0][1]), Math.hypot(Q[3][0] - Q[0][0], Q[3][1] - Q[0][1]), draw, alpha); };

// экран ТВ на стене (quad tv): draw(x, w, h) — содержимое выпуска 16:9
export const tv = (ctx, v, draw, alpha = 1) => onQuad(ctx, v, L.quad('tv'), 352, 192, draw, alpha);
