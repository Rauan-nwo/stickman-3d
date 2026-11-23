// ГОТОВО: L09 ранний офис Nvidia (1993–2006) — плейт, точки, масштаб, маски, базовые кадры (проверено листом locations_sheet / marks).
// staging/nvidia90s.js — НОВОЕ. Плейт: staging/plates/bg_nvidia90s.png. Сгенерировано plates/gen_modules.py из plates/plates.json — правки разметки
//   делать в plates/make_plates.py (рисунок и точки в одном месте) и перегенерировать.
// L09: тесный офис 1993 днём: доска (quad board), календарь (quad calendar, год — кодом); seat bench — левое офисное кресло у ЭЛТ.
// Точки: board, center, right, bench(сид.). Кадры: wide, board, bench, calendar. Маски: cubicle, bench. Плоскости: board, calendar.
import { makeLoc, onQuad, toS } from './kit.js';
import PL from './plates/plates.json';
import src from './plates/bg_nvidia90s.png';

export const L = makeLoc(src, PL['nvidia90s']), CFG = L.CFG, views = L.views, fsAt = L.fsAt;
export const draw = (ctx, v, t, T, o) => L.draw(ctx, v, t, T, o);

// доска (quad board, 492×252) и лист календаря (quad calendar, 200×160): draw(x, w, h)
export const board = (ctx, v, draw, alpha = 1) => onQuad(ctx, v, L.quad('board'), 492, 252, draw, alpha);
export const calendar = (ctx, v, draw, alpha = 1) => onQuad(ctx, v, L.quad('calendar'), 200, 160, draw, alpha);
