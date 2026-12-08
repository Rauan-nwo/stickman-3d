// ГОТОВО: L17-ring — плейт, точки, масштаб, маски, базовые кадры (лист staging/locations_marks.jpg).
// staging/ring.js — НОВОЕ. Плейт: staging/plates/bg_ring.png. Сгенерировано plates/gen_modules.py из plates/plates.json — правки разметки
//   делать в plates/make_plates.py и перегенерировать.
// L17: ринг-метафора «новые правила»: Банкер и рефери на канвасе (refL / refR, spotFs .28), прожектор сверху — свет [0,-1].
// Точки: refL, refR, center, front. Кадры: wide, ring, two, refL, refR. Маски: —. Плоскости: —.
import { makeLoc, onQuad, onQuad25, toS } from './kit.js';
import PL from './plates/plates.json';
import src from './plates/bg_ring.png';

export const L = makeLoc(src, PL['ring']), CFG = L.CFG, views = L.views, fsAt = L.fsAt;
export const draw = (ctx, v, t, T, o) => L.draw(ctx, v, t, T, o);
