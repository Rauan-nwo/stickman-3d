// ГОТОВО: L01-intel71 — плейт, точки, масштаб, маски, базовые кадры (лист staging/locations_marks.jpg).
// staging/intel71.js — НОВОЕ. Плейт: staging/plates/bg_intel71.png. Сгенерировано plates/gen_modules.py из plates/plates.json — правки разметки
//   делать в plates/make_plates.py и перегенерировать.
// L01: лаборатория 1971 — верстак с осциллографом, микроскоп и чипы (кадр chips), доска (quad board: 4004, схема — кодом), табурет (seat stool).
// Точки: frontL, frontR, center, window, rack, stool(сид.). Кадры: wide, bench, board, scope, chips. Маски: —. Плоскости: board, benchtop.
import { makeLoc, onQuad, toS } from './kit.js';
import PL from './plates/plates.json';
import src from './plates/bg_intel71.png';

export const L = makeLoc(src, PL['intel71']), CFG = L.CFG, views = L.views, fsAt = L.fsAt;
export const draw = (ctx, v, t, T, o) => L.draw(ctx, v, t, T, o);

// надпись/картинка на плоскости плейта (quads из plates.json): draw(x, w, h) в координатах плоскости w×h (ширина/высота — по сторонам четырёхугольника)
export const plane = (ctx, v, name, draw, alpha = 1) => { const Q = L.quad(name); onQuad(ctx, v, Q, Math.hypot(Q[1][0] - Q[0][0], Q[1][1] - Q[0][1]), Math.hypot(Q[3][0] - Q[0][0], Q[3][1] - Q[0][1]), draw, alpha); };
