// ГОТОВО: L14-moneyman — плейт, точки, масштаб, маски, базовые кадры (лист staging/locations_marks.jpg).
// staging/host.js — БЕРЁМ. Плейт: staging/plates/bg_host_l5.png. Сгенерировано plates/gen_modules.py из plates/plates.json — правки разметки
//   делать в plates/make_plates.py и перегенерировать.
// L14 кабинет ведущего (style-test plate_office, разметка L002 host.js): moneyman — модуль production/L002/film/staging/host.js (рисует ведущего сам); ящик со столовым серебром — 2D-предмет (props_L5). Эпоха не важна (кабинет вне времени); на мониторе слева — график (годится как «серебро сегодня»).
// Точки: host. Кадры: wide, mid, cu, lampCu. Маски: —. Плоскости: —.
import { makeLoc, onQuad, onQuad25, toS } from './kit.js';
import PL from './plates/plates.json';
import src from './plates/bg_host_l5.png';

export const L = makeLoc(src, PL['host']), CFG = L.CFG, views = L.views, fsAt = L.fsAt;
export const draw = (ctx, v, t, T, o) => L.draw(ctx, v, t, T, o);
