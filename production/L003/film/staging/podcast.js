// ГОТОВО: L23 подкаст-студия — плейт, точки, масштаб, маски, базовые кадры (проверено листом locations_sheet / marks).
// staging/podcast.js — ПРАВКА. Плейт: staging/plates/bg_podcast.png. Сгенерировано plates/gen_modules.py из plates/plates.json — правки разметки
//   делать в plates/make_plates.py (рисунок и точки в одном месте) и перегенерировать.
// L23: ведущий за столом с микрофоном (seat host), гость на диване (seat guest); ON AIR над сценой.
// Точки: host(сид.), guest(сид.). Кадры: wide, host, guest. Маски: —. Плоскости: —.
import { makeLoc, onQuad, toS } from './kit.js';
import PL from './plates/plates.json';
import src from './plates/bg_podcast.png';

export const L = makeLoc(src, PL['podcast']), CFG = L.CFG, views = L.views, fsAt = L.fsAt;
export const draw = (ctx, v, t, T, o) => L.draw(ctx, v, t, T, o);
