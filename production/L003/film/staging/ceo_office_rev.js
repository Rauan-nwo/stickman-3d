// ГОТОВО: L02r кабинет Дженсена, обратная точка — плейт, точки, масштаб, маски, базовые кадры (проверено листом locations_sheet / marks).
// staging/ceo_office_rev.js — БЕРЁМ. Плейт: ../../../L001/assets/bg_nvidia_office_reverse.png. Сгенерировано plates/gen_modules.py из plates/plates.json — правки разметки
//   делать в plates/make_plates.py (рисунок и точки в одном месте) и перегенерировать.
// L02 обратная: дверь в коридор (L001: door fs .4, room fs .46).
// Точки: door, room. Кадры: wide, door. Маски: —. Плоскости: —.
import { makeLoc, onQuad, toS } from './kit.js';
import PL from './plates/plates.json';
import src from '../../../L001/assets/bg_nvidia_office_reverse.png';

export const L = makeLoc(src, PL['ceo_office_rev']), CFG = L.CFG, views = L.views, fsAt = L.fsAt;
export const draw = (ctx, v, t, T, o) => L.draw(ctx, v, t, T, o);
