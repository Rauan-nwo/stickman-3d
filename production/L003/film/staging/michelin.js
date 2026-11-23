// ГОТОВО: L17 кухня ресторана ★★★ — плейт, точки, масштаб, маски, базовые кадры (проверено листом locations_sheet / marks).
// staging/michelin.js — НОВОЕ. Плейт: staging/plates/bg_michelin.png. Сгенерировано plates/gen_modules.py из plates/plates.json — правки разметки
//   делать в plates/make_plates.py (рисунок и точки в одном месте) и перегенерировать.
// L17: раздача ресторана ★★★ под лампами, тарелки на стальной стойке; шеф за раздачей (spot chef, маска pass).
// Точки: chef, chefL, chefR. Кадры: wide, chef, pass. Маски: pass. Плоскости: passtop.
import { makeLoc, onQuad, toS } from './kit.js';
import PL from './plates/plates.json';
import src from './plates/bg_michelin.png';

export const L = makeLoc(src, PL['michelin']), CFG = L.CFG, views = L.views, fsAt = L.fsAt;
export const draw = (ctx, v, t, T, o) => L.draw(ctx, v, t, T, o);
