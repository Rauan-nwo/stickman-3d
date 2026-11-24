// ГОТОВО: L23-court — плейт, точки, масштаб, маски, базовые кадры (лист staging/locations_marks.jpg).
// staging/court.js — БЕРЁМ. Плейт: production/L002/assets/bg_courtroom.png. Сгенерировано plates/gen_modules.py из plates/plates.json — правки разметки
//   делать в plates/make_plates.py и перегенерировать.
// L002 courtroom (разметка L003): иск акционеров к Тану и финдиректору (обвинения не доказаны).
// Точки: clerk, plaintiff, exit, judge(сид.). Кадры: wide, aisle, judge, ledge. Маски: railL, railR, bench. Плоскости: —.
import { makeLoc, onQuad, toS } from './kit.js';
import PL from './plates/plates.json';
import src from '../../../L002/assets/bg_courtroom.png';

export const L = makeLoc(src, PL['court']), CFG = L.CFG, views = L.views, fsAt = L.fsAt;
export const draw = (ctx, v, t, T, o) => L.draw(ctx, v, t, T, o);
