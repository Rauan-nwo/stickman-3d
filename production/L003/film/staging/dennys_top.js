// ГОТОВО: L07t стол Denny's сверху — плейт, точки, масштаб, маски, базовые кадры (проверено листом locations_sheet / marks).
// staging/dennys_top.js — БЕРЁМ. Плейт: ../../../L001/assets/bg_desk_dennys_top.png. Сгенерировано plates/gen_modules.py из plates/plates.json — правки разметки
//   делать в plates/make_plates.py (рисунок и точки в одном месте) и перегенерировать.
// L07 сверху: стол Denny's, вставки (салфетка, руки сверху).
// Точки: —. Кадры: wide. Маски: —. Плоскости: —.
import { makeLoc, onQuad, toS } from './kit.js';
import PL from './plates/plates.json';
import src from '../../../L001/assets/bg_desk_dennys_top.png';

export const L = makeLoc(src, PL['dennys_top']), CFG = L.CFG, views = L.views, fsAt = L.fsAt;
export const draw = (ctx, v, t, T, o) => L.draw(ctx, v, t, T, o);
