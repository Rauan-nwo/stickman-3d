// ГОТОВО: L14 HP 2010: коридор и переговорная — плейт, точки, масштаб, маски, базовые кадры (проверено листом locations_sheet / marks).
// staging/hp.js — НОВОЕ. Плейт: staging/plates/bg_hp.png. Сгенерировано plates/gen_modules.py из plates/plates.json — правки разметки
//   делать в plates/make_plates.py (рисунок и точки в одном месте) и перегенерировать.
// L14: коридор этажа руководства; дверь в торце (табличка пустая — quad doorPlaque), стеклянная переговорная справа.
// Точки: corridor, near, door. Кадры: wide, corridor, glass. Маски: —. Плоскости: doorPlaque.
import { makeLoc, onQuad, toS } from './kit.js';
import PL from './plates/plates.json';
import src from './plates/bg_hp.png';

export const L = makeLoc(src, PL['hp']), CFG = L.CFG, views = L.views, fsAt = L.fsAt;
export const draw = (ctx, v, t, T, o) => L.draw(ctx, v, t, T, o);
