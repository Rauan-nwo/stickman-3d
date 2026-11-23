// ГОТОВО: L08 кабинет Sega, Токио 1993 — плейт, точки, масштаб, маски, базовые кадры (проверено листом locations_sheet / marks).
// staging/sega.js — НОВОЕ. Плейт: staging/plates/bg_sega.png. Сгенерировано plates/gen_modules.py из plates/plates.json — правки разметки
//   делать в plates/make_plates.py (рисунок и точки в одном месте) и перегенерировать.
// L08: кабинет в Токио 1993, ночь, неон и телебашня за окном; стол лицом к камере, кресло руководителя (seat exec).
// Точки: visitor, visitorR, exec(сид.). Кадры: wide, exec, visitor, two. Маски: desk. Плоскости: desktop.
import { makeLoc, onQuad, toS } from './kit.js';
import PL from './plates/plates.json';
import src from './plates/bg_sega.png';

export const L = makeLoc(src, PL['sega']), CFG = L.CFG, views = L.views, fsAt = L.fsAt;
export const draw = (ctx, v, t, T, o) => L.draw(ctx, v, t, T, o);
