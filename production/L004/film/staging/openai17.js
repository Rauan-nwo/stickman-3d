// ГОТОВО: L08-openai17 — плейт, точки, масштаб, маски, базовые кадры (лист staging/locations_marks.jpg).
// staging/openai17.js — БЕРЁМ. Плейт: production/L002/assets/bg_openai_2015_office.png. Сгенерировано plates/gen_modules.py из plates/plates.json — правки разметки
//   делать в plates/make_plates.py и перегенерировать.
// L002 openai15 (лофт OpenAI): OpenAI 2017 — предложение Intel (доска: 15% за $1B — кодом, quad board); разметка — L002 staging/openai15.js.
// Точки: board, boardR, center. Кадры: wide, board, two. Маски: deskR, chairR, sofa, table. Плоскости: board.
import { makeLoc, onQuad, toS } from './kit.js';
import PL from './plates/plates.json';
import src from '../../../L002/assets/bg_openai_2015_office.png';

export const L = makeLoc(src, PL['openai17']), CFG = L.CFG, views = L.views, fsAt = L.fsAt;
export const draw = (ctx, v, t, T, o) => L.draw(ctx, v, t, T, o);

// надпись/картинка на плоскости плейта (quads из plates.json): draw(x, w, h) в координатах плоскости w×h (ширина/высота — по сторонам четырёхугольника)
export const plane = (ctx, v, name, draw, alpha = 1) => { const Q = L.quad(name); onQuad(ctx, v, Q, Math.hypot(Q[1][0] - Q[0][0], Q[1][1] - Q[0][1]), Math.hypot(Q[3][0] - Q[0][0], Q[3][1] - Q[0][1]), draw, alpha); };
