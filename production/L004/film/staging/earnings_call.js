// ГОТОВО: L21-earnings — плейт, точки, масштаб, маски, базовые кадры (лист staging/locations_marks.jpg).
// staging/earnings_call.js — НОВОЕ. Плейт: staging/plates/bg_earnings_call.png. Сгенерировано plates/gen_modules.py из plates/plates.json — правки разметки
//   делать в plates/make_plates.py и перегенерировать.
// L21: звонок с инвесторами — 5 кресел b0–b4 (Тан — b2 у спикерфона), экран (quad screen: прогноз $15–16B — кодом).
// Точки: frontL, frontR, center, b0(сид.), b1(сид.), b2(сид.), b3(сид.), b4(сид.). Кадры: wide, table, screen, phone. Маски: table. Плоскости: screen, tabletop.
import { makeLoc, onQuad, toS } from './kit.js';
import PL from './plates/plates.json';
import src from './plates/bg_earnings_call.png';

export const L = makeLoc(src, PL['earnings_call']), CFG = L.CFG, views = L.views, fsAt = L.fsAt;
export const draw = (ctx, v, t, T, o) => L.draw(ctx, v, t, T, o);

// надпись/картинка на плоскости плейта (quads из plates.json): draw(x, w, h) в координатах плоскости w×h (ширина/высота — по сторонам четырёхугольника)
export const plane = (ctx, v, name, draw, alpha = 1) => { const Q = L.quad(name); onQuad(ctx, v, Q, Math.hypot(Q[1][0] - Q[0][0], Q[1][1] - Q[0][1]), Math.hypot(Q[3][0] - Q[0][0], Q[3][1] - Q[0][1]), draw, alpha); };
