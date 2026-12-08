// ГОТОВО: L13-film-factory — плейт, точки, масштаб, маски, базовые кадры (лист staging/locations_marks.jpg).
// staging/film_factory.js — НОВОЕ. Плейт: staging/plates/bg_film_factory.png. Сгенерировано plates/gen_modules.py из plates/plates.json — правки разметки
//   делать в plates/make_plates.py и перегенерировать.
// L13: серый цех плёнки — рабочие с коробками (worker5(0..1)) идут к выходу по проходу (aisle → near); табельные часы слева (clock).
// Точки: aisle, near, left, right, clock. Кадры: wide, aisle, machineL, clock. Маски: —. Плоскости: —.
import { makeLoc, onQuad, onQuad25, toS } from './kit.js';
import PL from './plates/plates.json';
import src from './plates/bg_film_factory.png';

export const L = makeLoc(src, PL['film_factory']), CFG = L.CFG, views = L.views, fsAt = L.fsAt;
export const draw = (ctx, v, t, T, o) => L.draw(ctx, v, t, T, o);
