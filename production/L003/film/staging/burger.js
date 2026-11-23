// ГОТОВО: L16 бургерная — плейт, точки, масштаб, маски, базовые кадры (проверено листом locations_sheet / marks).
// staging/burger.js — ПРАВКА. Плейт: staging/plates/bg_burger.png. Сгенерировано plates/gen_modules.py из plates/plates.json — правки разметки
//   делать в plates/make_plates.py (рисунок и точки в одном месте) и перегенерировать.
// L16: повар у мойки/стойки (spot cook); гриль — передний план справа (маска grill), вывеска BURGERS над полками.
// Точки: cook, left, grill. Кадры: wide, cook, sign. Маски: grill. Плоскости: —.
import { makeLoc, onQuad, toS } from './kit.js';
import PL from './plates/plates.json';
import src from './plates/bg_burger.png';

export const L = makeLoc(src, PL['burger']), CFG = L.CFG, views = L.views, fsAt = L.fsAt;
export const draw = (ctx, v, t, T, o) => L.draw(ctx, v, t, T, o);
