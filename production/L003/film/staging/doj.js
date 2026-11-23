// ГОТОВО: L26 трибуна Минюста — плейт, точки, масштаб, маски, базовые кадры (проверено листом locations_sheet / marks).
// staging/doj.js — ПРАВКА. Плейт: staging/plates/bg_doj.png. Сгенерировано plates/gen_modules.py из plates/plates.json — правки разметки
//   делать в plates/make_plates.py (рисунок и точки в одном месте) и перегенерировать.
// L26: оратор (и.о. генпрокурора) за кафедрой (spot speaker, fs .42; маска lectern); задник без печати — только надпись.
// Точки: speaker, side. Кадры: wide, speaker. Маски: lectern. Плоскости: —.
import { makeLoc, onQuad, toS } from './kit.js';
import PL from './plates/plates.json';
import src from './plates/bg_doj.png';

export const L = makeLoc(src, PL['doj']), CFG = L.CFG, views = L.views, fsAt = L.fsAt;
export const draw = (ctx, v, t, T, o) => L.draw(ctx, v, t, T, o);
