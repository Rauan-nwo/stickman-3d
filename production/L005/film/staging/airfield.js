// ГОТОВО: L08-airfield — плейт, точки, масштаб, маски, базовые кадры (лист staging/locations_marks.jpg).
// staging/airfield.js — НОВОЕ. Плейт: staging/plates/bg_airfield.png. Сгенерировано plates/gen_modules.py из plates/plates.json — правки разметки
//   делать в plates/make_plates.py и перегенерировать.
// L08: аэродром 1974 — «три самолёта, 40 млн унций, ковбои с ружьями» (cowboy(0..2) у ящиков planeL/planeR — мелко, frontL/frontR — крупно).
// Точки: frontL, frontR, center, planeL, planeR. Кадры: wide, planes, cargoL, cargoR. Маски: —. Плоскости: —.
import { makeLoc, onQuad, onQuad25, toS } from './kit.js';
import PL from './plates/plates.json';
import src from './plates/bg_airfield.png';

export const L = makeLoc(src, PL['airfield']), CFG = L.CFG, views = L.views, fsAt = L.fsAt;
export const draw = (ctx, v, t, T, o) => L.draw(ctx, v, t, T, o);
