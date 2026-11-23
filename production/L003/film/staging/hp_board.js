// ГОТОВО: L14b совет HP 2010 — плейт, точки, масштаб, маски, базовые кадры (проверено листом locations_sheet / marks).
// staging/hp_board.js — НОВОЕ. Плейт: staging/plates/bg_hp_board.png. Сгенерировано plates/gen_modules.py из plates/plates.json — правки разметки
//   делать в plates/make_plates.py (рисунок и точки в одном месте) и перегенерировать.
// L14b: совет HP 2010, стол поперёк кадра, 5 кресел b0–b4 лицом к камере; за окном офисный парк.
// Точки: standL, standR, b0(сид.), b1(сид.), b2(сид.), b3(сид.), b4(сид.). Кадры: wide, center, right. Маски: table. Плоскости: tabletop.
import { makeLoc, onQuad, toS } from './kit.js';
import PL from './plates/plates.json';
import src from './plates/bg_hp_board.png';

export const L = makeLoc(src, PL['hp_board']), CFG = L.CFG, views = L.views, fsAt = L.fsAt;
export const draw = (ctx, v, t, T, o) => L.draw(ctx, v, t, T, o);
