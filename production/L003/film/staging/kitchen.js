// ГОТОВО: L12 кухня зрителя — плейт, точки, масштаб, маски, базовые кадры (проверено листом locations_sheet / marks).
// staging/kitchen.js — НОВОЕ. Плейт: staging/plates/bg_kitchen.png. Сгенерировано plates/gen_modules.py из plates/plates.json — правки разметки
//   делать в plates/make_plates.py (рисунок и точки в одном месте) и перегенерировать.
// L12: кухня ночью; ТВ на левой стене (quad tv, экран пустой), холодильник справа, столик с кружкой и два стула (seatL/seatR).
// Точки: viewer, tvWatch, seatL(сид.), seatR(сид.). Кадры: wide, viewer, tv, mug. Маски: table. Плоскости: tv, fridge, tabletop.
import { makeLoc, onQuad, toS } from './kit.js';
import PL from './plates/plates.json';
import src from './plates/bg_kitchen.png';

export const L = makeLoc(src, PL['kitchen']), CFG = L.CFG, views = L.views, fsAt = L.fsAt;
export const draw = (ctx, v, t, T, o) => L.draw(ctx, v, t, T, o);

// экран ТВ на стене (quad tv): draw(x, w, h) — содержимое выпуска 16:9
export const tv = (ctx, v, draw, alpha = 1) => onQuad(ctx, v, L.quad('tv'), 352, 192, draw, alpha);
