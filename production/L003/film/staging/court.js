// ГОТОВО: L13 суд (иск акционеров) — плейт, точки, масштаб, маски, базовые кадры (проверено листом locations_sheet / marks).
// staging/court.js — БЕРЁМ. Плейт: ../../../L002/assets/bg_courtroom.png. Сгенерировано plates/gen_modules.py из plates/plates.json — правки разметки
//   делать в plates/make_plates.py (рисунок и точки в одном месте) и перегенерировать.
// L13: зал суда (L002 court.js: перила — маски railL/railR/bench, судья fs .32).
// Точки: clerk, plaintiff, exit, judge(сид.). Кадры: wide, aisle, judge, ledge. Маски: railL, railR, bench. Плоскости: —.
import { makeLoc, onQuad, toS } from './kit.js';
import PL from './plates/plates.json';
import src from '../../../L002/assets/bg_courtroom.png';

export const L = makeLoc(src, PL['court']), CFG = L.CFG, views = L.views, fsAt = L.fsAt;
export const draw = (ctx, v, t, T, o) => L.draw(ctx, v, t, T, o);
