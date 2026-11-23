// ГОТОВО: L18 сцена Google — плейт, точки, масштаб, маски, базовые кадры (проверено листом locations_sheet / marks).
// staging/google.js — ПРАВКА. Плейт: staging/plates/bg_google.png. Сгенерировано plates/gen_modules.py из plates/plates.json — правки разметки
//   делать в plates/make_plates.py (рисунок и точки в одном месте) и перегенерировать.
// L18: вид со сцены в зал; оратор за трибуной справа (spot podium, fs .62 — трибуна плейта перекрывает ноги); стенды — не рисовались (в шотлисте только сцена).
// Точки: podium, aisle, row1(сид.). Кадры: wide, podium, seat. Маски: —. Плоскости: —.
import { makeLoc, onQuad, toS } from './kit.js';
import PL from './plates/plates.json';
import src from './plates/bg_google.png';

export const L = makeLoc(src, PL['google']), CFG = L.CFG, views = L.views, fsAt = L.fsAt;
export const draw = (ctx, v, t, T, o) => L.draw(ctx, v, t, T, o);
