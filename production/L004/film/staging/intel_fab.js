// ГОТОВО: L09-intel-fab — плейт, точки, масштаб, маски, базовые кадры (лист staging/locations_marks.jpg).
// staging/intel_fab.js — НОВОЕ. Плейт: staging/plates/bg_intel_fab.png. Сгенерировано plates/gen_modules.py из plates/plates.json — правки разметки
//   делать в plates/make_plates.py и перегенерировать.
// L09: чистая комната Intel (фотолитография, жёлтый свет); камера ниже глаза — масштаб крупнее (рост у установок ≈ 280–430 px).
// Точки: aisle, mid, near, toolL, toolR. Кадры: wide, aisle, toolL, far. Маски: —. Плоскости: —.
import { makeLoc, onQuad, toS } from './kit.js';
import PL from './plates/plates.json';
import src from './plates/bg_intel_fab.png';

export const L = makeLoc(src, PL['intel_fab']), CFG = L.CFG, views = L.views, fsAt = L.fsAt;
export const draw = (ctx, v, t, T, o) => L.draw(ctx, v, t, T, o);
