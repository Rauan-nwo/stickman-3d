// ГОТОВО: L19-oval — плейт, точки, масштаб, маски, базовые кадры (лист staging/locations_marks.jpg).
// staging/oval.js — БЕРЁМ. Плейт: production/L003/film/staging/plates/bg_oval.png. Сгенерировано plates/gen_modules.py из plates/plates.json — правки разметки
//   делать в plates/make_plates.py и перегенерировать.
// L003 oval: Белый дом — встреча Трамп + Тан, сделка 9.9 %. Сиденье desk опущено в кресло (L003 #218: по разметке L003 «висел» над столом).
// Точки: frontL, frontR, center, desk(сид.). Кадры: wide, desk, two. Маски: desk. Плоскости: desktop.
import { makeLoc, onQuad, toS } from './kit.js';
import PL from './plates/plates.json';
import src from '../../../L003/film/staging/plates/bg_oval.png';

export const L = makeLoc(src, PL['oval']), CFG = L.CFG, views = L.views, fsAt = L.fsAt;
export const draw = (ctx, v, t, T, o) => L.draw(ctx, v, t, T, o);

// надпись/картинка на плоскости плейта (quads из plates.json): draw(x, w, h) в координатах плоскости w×h (ширина/высота — по сторонам четырёхугольника)
export const plane = (ctx, v, name, draw, alpha = 1) => { const Q = L.quad(name); onQuad(ctx, v, Q, Math.hypot(Q[1][0] - Q[0][0], Q[1][1] - Q[0][1]), Math.hypot(Q[3][0] - Q[0][0], Q[3][1] - Q[0][1]), draw, alpha); };
