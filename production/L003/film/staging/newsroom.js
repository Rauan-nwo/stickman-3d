// ГОТОВО: L05 редакция NYT — плейт, точки, масштаб, маски, базовые кадры (проверено листом locations_sheet / marks).
// staging/newsroom.js — БЕРЁМ. Плейт: ../../../L001/assets/bg_newsroom.png. Сгенерировано plates/gen_modules.py из plates/plates.json — правки разметки
//   делать в plates/make_plates.py (рисунок и точки в одном месте) и перегенерировать.
// L05: редакция (L001 newsroom.js).
// Точки: rep, ed. Кадры: wide, rep. Маски: —. Плоскости: —.
import { makeLoc, onQuad, toS } from './kit.js';
import PL from './plates/plates.json';
import src from '../../../L001/assets/bg_newsroom.png';

export const L = makeLoc(src, PL['newsroom']), CFG = L.CFG, views = L.views, fsAt = L.fsAt;
export const draw = (ctx, v, t, T, o) => L.draw(ctx, v, t, T, o);
