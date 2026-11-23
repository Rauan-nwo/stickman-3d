// ГОТОВО: L27 кабинет TSMC 2013 — плейт, точки, масштаб, маски, базовые кадры (проверено листом locations_sheet / marks).
// staging/tsmc.js — НОВОЕ. Плейт: staging/plates/bg_tsmc.png. Сгенерировано plates/gen_modules.py из plates/plates.json — правки разметки
//   делать в plates/make_plates.py (рисунок и точки в одном месте) и перегенерировать.
// L27: кабинет TSMC 2013 днём, холмы и белый завод за окном; стол лицом к камере (seat desk).
// Точки: front, frontR, desk(сид.). Кадры: wide, desk, two. Маски: desk. Плоскости: desktop.
import { makeLoc, onQuad, toS } from './kit.js';
import PL from './plates/plates.json';
import src from './plates/bg_tsmc.png';

export const L = makeLoc(src, PL['tsmc']), CFG = L.CFG, views = L.views, fsAt = L.fsAt;
export const draw = (ctx, v, t, T, o) => L.draw(ctx, v, t, T, o);
