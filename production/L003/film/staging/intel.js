// ГОТОВО: L15 Intel 2018: совет над цехом — плейт, точки, масштаб, маски, базовые кадры (проверено листом locations_sheet / marks).
// staging/intel.js — НОВОЕ. Плейт: staging/plates/bg_intel.png. Сгенерировано plates/gen_modules.py из plates/plates.json — правки разметки
//   делать в plates/make_plates.py (рисунок и точки в одном месте) и перегенерировать.
// L15: переговорная над цехом (стекло на жёлтый чистый цех), 5 кресел b0–b4; дверь слева с пустой табличкой (quad doorPlaque).
// Точки: door, frontL, frontR, center, b0(сид.), b1(сид.), b2(сид.), b3(сид.), b4(сид.). Кадры: wide, fab, table, left. Маски: table. Плоскости: doorPlaque, tabletop.
import { makeLoc, onQuad, toS } from './kit.js';
import PL from './plates/plates.json';
import src from './plates/bg_intel.png';

export const L = makeLoc(src, PL['intel']), CFG = L.CFG, views = L.views, fsAt = L.fsAt;
export const draw = (ctx, v, t, T, o) => L.draw(ctx, v, t, T, o);
