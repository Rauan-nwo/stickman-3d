// ГОТОВО: L22 кабинет Apple 2011/2026 — плейт, точки, масштаб, маски, базовые кадры (проверено листом locations_sheet / marks).
// staging/apple11.js — НОВОЕ. Плейт: staging/plates/bg_apple11.png. Сгенерировано plates/gen_modules.py из plates/plates.json — правки разметки
//   делать в plates/make_plates.py (рисунок и точки в одном месте) и перегенерировать.
// L22: кабинет Apple в сумерках; дверь справа с пустой табличкой (quad doorPlaque), стол лицом к камере (seat desk).
// Точки: front, frontR, desk(сид.). Кадры: wide, desk, two. Маски: desk. Плоскости: doorPlaque, desktop.
import { makeLoc, onQuad, toS } from './kit.js';
import PL from './plates/plates.json';
import src from './plates/bg_apple11.png';

export const L = makeLoc(src, PL['apple11']), CFG = L.CFG, views = L.views, fsAt = L.fsAt;
export const draw = (ctx, v, t, T, o) => L.draw(ctx, v, t, T, o);
