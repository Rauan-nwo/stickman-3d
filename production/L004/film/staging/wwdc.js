// ГОТОВО: L12-wwdc — плейт, точки, масштаб, маски, базовые кадры (лист staging/locations_marks.jpg).
// staging/wwdc.js — НОВОЕ. Плейт: staging/plates/bg_wwdc.png. Сгенерировано plates/gen_modules.py из plates/plates.json — правки разметки
//   делать в plates/make_plates.py и перегенерировать.
// L12: сцена WWDC 2020 — экран (quad screen: M1 / «Intel → Apple silicon» кодом), презентатор на сцене (spotFs .27), столик с ноутбуком справа (маска desk).
// Точки: stageC, stageL, desk, floor. Кадры: wide, stage, screen, desk. Маски: desk. Плоскости: screen.
import { makeLoc, onQuad, toS } from './kit.js';
import PL from './plates/plates.json';
import src from './plates/bg_wwdc.png';

export const L = makeLoc(src, PL['wwdc']), CFG = L.CFG, views = L.views, fsAt = L.fsAt;
export const draw = (ctx, v, t, T, o) => L.draw(ctx, v, t, T, o);

// надпись/картинка на плоскости плейта (quads из plates.json): draw(x, w, h) в координатах плоскости w×h (ширина/высота — по сторонам четырёхугольника)
export const plane = (ctx, v, name, draw, alpha = 1) => { const Q = L.quad(name); onQuad(ctx, v, Q, Math.hypot(Q[1][0] - Q[0][0], Q[1][1] - Q[0][1]), Math.hypot(Q[3][0] - Q[0][0], Q[3][1] - Q[0][1]), draw, alpha); };
