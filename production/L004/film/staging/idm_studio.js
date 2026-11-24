// ГОТОВО: L13-idm-studio — плейт, точки, масштаб, маски, базовые кадры (лист staging/locations_marks.jpg).
// staging/idm_studio.js — НОВОЕ. Плейт: staging/plates/bg_idm_studio.png. Сгенерировано plates/gen_modules.py из plates/plates.json — правки разметки
//   делать в plates/make_plates.py и перегенерировать.
// L13: студия IDM 2.0 — Гелсингер у высокого столика (spot presenter), LED-стена из трёх экранов (quads: IDM 2.0 / $20B / карта — кодом).
// Точки: presenter, center, frontL, frontR. Кадры: wide, presenter, screens. Маски: table. Плоскости: screenL, screen, screenR.
import { makeLoc, onQuad, toS } from './kit.js';
import PL from './plates/plates.json';
import src from './plates/bg_idm_studio.png';

export const L = makeLoc(src, PL['idm_studio']), CFG = L.CFG, views = L.views, fsAt = L.fsAt;
export const draw = (ctx, v, t, T, o) => L.draw(ctx, v, t, T, o);

// надпись/картинка на плоскости плейта (quads из plates.json): draw(x, w, h) в координатах плоскости w×h (ширина/высота — по сторонам четырёхугольника)
export const plane = (ctx, v, name, draw, alpha = 1) => { const Q = L.quad(name); onQuad(ctx, v, Q, Math.hypot(Q[1][0] - Q[0][0], Q[1][1] - Q[0][1]), Math.hypot(Q[3][0] - Q[0][0], Q[3][1] - Q[0][1]), draw, alpha); };
