// ГОТОВО: L02-pcstore — плейт, точки, масштаб, маски, базовые кадры (лист staging/locations_marks.jpg).
// staging/pcstore.js — НОВОЕ. Плейт: staging/plates/bg_pcstore.png. Сгенерировано plates/gen_modules.py из plates/plates.json — правки разметки
//   делать в plates/make_plates.py и перегенерировать.
// L02: магазин ПК 90-х — проход между столами, продавец за кассой (spot clerk, spotFs .27, маска counter); баннеры (quads) — INTEL INSIDE кодом; стикеры на ПК — постановка.
// Точки: aisle, near, nearR, far, clerk. Кадры: wide, aisle, counter, pcsL, pcsR. Маски: counter, tableL, tableR. Плоскости: bannerL, bannerR.
import { makeLoc, onQuad, toS } from './kit.js';
import PL from './plates/plates.json';
import src from './plates/bg_pcstore.png';

export const L = makeLoc(src, PL['pcstore']), CFG = L.CFG, views = L.views, fsAt = L.fsAt;
export const draw = (ctx, v, t, T, o) => L.draw(ctx, v, t, T, o);

// надпись/картинка на плоскости плейта (quads из plates.json): draw(x, w, h) в координатах плоскости w×h (ширина/высота — по сторонам четырёхугольника)
export const plane = (ctx, v, name, draw, alpha = 1) => { const Q = L.quad(name); onQuad(ctx, v, Q, Math.hypot(Q[1][0] - Q[0][0], Q[1][1] - Q[0][1]), Math.hypot(Q[3][0] - Q[0][0], Q[3][1] - Q[0][1]), draw, alpha); };
