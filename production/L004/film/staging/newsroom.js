// ГОТОВО: L20-newsroom — плейт, точки, масштаб, маски, базовые кадры (лист staging/locations_marks.jpg).
// staging/newsroom.js — БЕРЁМ. Плейт: production/L001/assets/bg_newsroom.png. Сгенерировано plates/gen_modules.py из plates/plates.json — правки разметки
//   делать в plates/make_plates.py и перегенерировать.
// L001 newsroom (разметка L003): WSJ — «Apple договорилась с Intel» (атрибуция WSJ).
// Точки: rep, ed. Кадры: wide, rep. Маски: —. Плоскости: —.
import { makeLoc, onQuad, toS } from './kit.js';
import PL from './plates/plates.json';
import src from '../../../L001/assets/bg_newsroom.png';

export const L = makeLoc(src, PL['newsroom']), CFG = L.CFG, views = L.views, fsAt = L.fsAt;
export const draw = (ctx, v, t, T, o) => L.draw(ctx, v, t, T, o);
