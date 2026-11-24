// ГОТОВО: L14-fab-site — плейт, точки, масштаб, маски, базовые кадры (лист staging/locations_marks.jpg).
// staging/fab_site.js — НОВОЕ. Плейт: staging/plates/bg_fab_site.png. Сгенерировано plates/gen_modules.py из plates/plates.json — правки разметки
//   делать в plates/make_plates.py и перегенерировать.
// L14: стройка фабрики (Аризона / Огайо / Европа — подписью и картой), краны; на переднем плане — пустая площадка.
// Точки: front, frontL, near, gate. Кадры: wide, site, gate, front. Маски: —. Плоскости: —.
import { makeLoc, onQuad, toS } from './kit.js';
import PL from './plates/plates.json';
import src from './plates/bg_fab_site.png';

export const L = makeLoc(src, PL['fab_site']), CFG = L.CFG, views = L.views, fsAt = L.fsAt;
export const draw = (ctx, v, t, T, o) => L.draw(ctx, v, t, T, o);
