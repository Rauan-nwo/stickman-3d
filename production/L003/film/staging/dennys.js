// ГОТОВО: L07 Denny's 1993 — плейт, точки, масштаб, маски, базовые кадры (проверено листом locations_sheet / marks).
// staging/dennys.js — БЕРЁМ. Плейт: ../../../L001/assets/bg_diner_day.png. Сгенерировано plates/gen_modules.py из plates/plates.json — правки разметки
//   делать в plates/make_plates.py (рисунок и точки в одном месте) и перегенерировать.
// L07: Denny's днём (L001 dennys.js: посадка троих L1/L2/R1, стол — маска TABLE в L001; стоящие в проходе — ступни ниже кадра).
// Точки: aisleL, aisleR, L1(сид.), L2(сид.), R1(сид.). Кадры: wide, L1, R1, table. Маски: —. Плоскости: —.
import { makeLoc, onQuad, toS } from './kit.js';
import PL from './plates/plates.json';
import src from '../../../L001/assets/bg_diner_day.png';

export const L = makeLoc(src, PL['dennys']), CFG = L.CFG, views = L.views, fsAt = L.fsAt;
export const draw = (ctx, v, t, T, o) => L.draw(ctx, v, t, T, o);
