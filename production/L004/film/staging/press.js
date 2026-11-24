// ГОТОВО: L18-press — плейт, точки, масштаб, маски, базовые кадры (лист staging/locations_marks.jpg).
// staging/press.js — БЕРЁМ. Плейт: production/L003/film/staging/plates/bg_press.png. Сгенерировано plates/gen_modules.py из plates/plates.json — правки разметки
//   делать в plates/make_plates.py и перегенерировать.
// L003 press: пресс-конференция, кресло в луче — уход Гелсингера (12.2024), «первый клиент» Тана (11.2026), финал.
// Точки: standL, standR, chair(сид.). Кадры: wide, chair, tight. Маски: table. Плоскости: tabletop.
import { makeLoc, onQuad, toS } from './kit.js';
import PL from './plates/plates.json';
import src from '../../../L003/film/staging/plates/bg_press.png';

export const L = makeLoc(src, PL['press']), CFG = L.CFG, views = L.views, fsAt = L.fsAt;
export const draw = (ctx, v, t, T, o) => L.draw(ctx, v, t, T, o);

// надпись/картинка на плоскости плейта (quads из plates.json): draw(x, w, h) в координатах плоскости w×h (ширина/высота — по сторонам четырёхугольника)
export const plane = (ctx, v, name, draw, alpha = 1) => { const Q = L.quad(name); onQuad(ctx, v, Q, Math.hypot(Q[1][0] - Q[0][0], Q[1][1] - Q[0][1]), Math.hypot(Q[3][0] - Q[0][0], Q[3][1] - Q[0][1]), draw, alpha); };
