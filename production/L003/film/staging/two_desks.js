// ГОТОВО: L03 кабинет Колетт: два стола — плейт, точки, масштаб, маски, базовые кадры (проверено листом locations_sheet / marks).
// staging/two_desks.js — ПРАВКА. Плейт: staging/plates/bg_two_desks.png. Сгенерировано plates/gen_modules.py из plates/plates.json — правки разметки
//   делать в plates/make_plates.py (рисунок и точки в одном месте) и перегенерировать.
// L03: два стола Колетт — CEO (стол плейта, seat ceo, fs .53 как L001) и CFO на переднем плане слева (seat cfo, маска cfoDesk). Вешалка справа: крючок meta.coatHook — туда вешается кожанка (2D-предмет).
// Точки: between, rack, cfo(сид.), ceo(сид.). Кадры: wide, ceo, cfo, rack. Маски: cfoDesk. Плоскости: cfoTop.
import { makeLoc, onQuad, toS } from './kit.js';
import PL from './plates/plates.json';
import src from './plates/bg_two_desks.png';

export const L = makeLoc(src, PL['two_desks']), CFG = L.CFG, views = L.views, fsAt = L.fsAt;
export const draw = (ctx, v, t, T, o) => L.draw(ctx, v, t, T, o);

// крючок вешалки (пиксели плейта) — точка, на которой висит кожанка
export const coatHook = L.meta.coatHook;
