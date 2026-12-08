// ГОТОВО: L22-court88 — плейт, точки, масштаб, маски, базовые кадры (лист staging/locations_marks.jpg).
// staging/court.js — ПРАВКА. Плейт: staging/plates/bg_court88.png. Сгенерировано plates/gen_modules.py из plates/plates.json — правки разметки
//   делать в plates/make_plates.py и перегенерировать.
// L002 courtroom → bg_court88.png (правка эпохи: за окном дома Нью-Йорка вместо Капитолия, монитор убран, на флаге венок); разметка L003 court: судья — seat judge (L002 judge), присяжные juror88(0..3) — постановка; иск Minpeco, 1988.
// Точки: clerk, plaintiff, exit, judge(сид.). Кадры: wide, aisle, judge, ledge. Маски: railL, railR, bench. Плоскости: —.
import { makeLoc, onQuad, onQuad25, toS } from './kit.js';
import PL from './plates/plates.json';
import src from './plates/bg_court88.png';

export const L = makeLoc(src, PL['court']), CFG = L.CFG, views = L.views, fsAt = L.fsAt;
export const draw = (ctx, v, t, T, o) => L.draw(ctx, v, t, T, o);
