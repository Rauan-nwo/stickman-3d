// ГОТОВО: L21 совет Apple 1985 — плейт, точки, масштаб, маски, базовые кадры (проверено листом locations_sheet / marks).
// staging/apple85.js — НОВОЕ. Плейт: staging/plates/bg_apple85.png. Сгенерировано plates/gen_modules.py из plates/plates.json — правки разметки
//   делать в plates/make_plates.py (рисунок и точки в одном месте) и перегенерировать.
// L21: совет Apple 1985, дерево и жалюзи, 5 кресел b0–b4; ранний компьютер на тумбе справа.
// Точки: standL, standR, b0(сид.), b1(сид.), b2(сид.), b3(сид.), b4(сид.). Кадры: wide, board, standL. Маски: table. Плоскости: tabletop.
import { makeLoc, onQuad, toS } from './kit.js';
import PL from './plates/plates.json';
import src from './plates/bg_apple85.png';

export const L = makeLoc(src, PL['apple85']), CFG = L.CFG, views = L.views, fsAt = L.fsAt;
export const draw = (ctx, v, t, T, o) => L.draw(ctx, v, t, T, o);
