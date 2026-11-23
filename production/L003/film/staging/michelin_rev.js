// ГОТОВО: L17b кухня Мишлен, окно (обратная) — плейт, точки, масштаб, маски, базовые кадры (проверено листом locations_sheet / marks).
// staging/michelin_rev.js — НОВОЕ. Плейт: staging/plates/bg_michelin_rev.png. Сгенерировано plates/gen_modules.py из plates/plates.json — правки разметки
//   делать в plates/make_plates.py (рисунок и точки в одном месте) и перегенерировать.
// L17b: обратная — окно раздачи в зал (гости в зале: outL/outR, spotFs .24, нижняя стена — маска wall); kitchenL/R — на кухне.
// Точки: outL, outR, kitchenL, kitchenR. Кадры: wide, window. Маски: wall. Плоскости: —.
import { makeLoc, onQuad, toS } from './kit.js';
import PL from './plates/plates.json';
import src from './plates/bg_michelin_rev.png';

export const L = makeLoc(src, PL['michelin_rev']), CFG = L.CFG, views = L.views, fsAt = L.fsAt;
export const draw = (ctx, v, t, T, o) => L.draw(ctx, v, t, T, o);
