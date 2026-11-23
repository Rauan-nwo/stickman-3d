// ГОТОВО: L20 пресс-конференция, пустое кресло — плейт, точки, масштаб, маски, базовые кадры (проверено листом locations_sheet / marks).
// staging/press.js — НОВОЕ. Плейт: staging/plates/bg_press.png. Сгенерировано plates/gen_modules.py из plates/plates.json — правки разметки
//   делать в plates/make_plates.py (рисунок и точки в одном месте) и перегенерировать.
// L20: финал — пустое кресло в луче прожектора за столом; задник без надписей (зелёная рамка), кожанка на спинке — 2D-предмет (seat chair).
// Точки: standL, standR, chair(сид.). Кадры: wide, chair, tight. Маски: table. Плоскости: tabletop.
import { makeLoc, onQuad, toS } from './kit.js';
import PL from './plates/plates.json';
import src from './plates/bg_press.png';

export const L = makeLoc(src, PL['press']), CFG = L.CFG, views = L.views, fsAt = L.fsAt;
export const draw = (ctx, v, t, T, o) => L.draw(ctx, v, t, T, o);
