// ГОТОВО: L25 Овальный кабинет — плейт, точки, масштаб, маски, базовые кадры (проверено листом locations_sheet / marks).
// staging/oval.js — НОВОЕ. Плейт: staging/plates/bg_oval.png. Сгенерировано plates/gen_modules.py из plates/plates.json — правки разметки
//   делать в plates/make_plates.py (рисунок и точки в одном месте) и перегенерировать.
// L25: Овальный кабинет днём, без герба и печатей (флаги без символов, ковёр без эмблемы).
// Точки: frontL, frontR, center, desk(сид.). Кадры: wide, desk, two. Маски: desk. Плоскости: desktop.
import { makeLoc, onQuad, toS } from './kit.js';
import PL from './plates/plates.json';
import src from './plates/bg_oval.png';

export const L = makeLoc(src, PL['oval']), CFG = L.CFG, views = L.views, fsAt = L.fsAt;
export const draw = (ctx, v, t, T, o) => L.draw(ctx, v, t, T, o);
