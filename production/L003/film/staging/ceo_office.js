// ГОТОВО: L02 кабинет Дженсена — плейт, точки, масштаб, маски, базовые кадры (проверено листом locations_sheet / marks).
// staging/ceo_office.js — БЕРЁМ. Плейт: ../../../L001/assets/bg_nvidia_ceo_office.png. Сгенерировано plates/gen_modules.py из plates/plates.json — правки разметки
//   делать в plates/make_plates.py (рисунок и точки в одном месте) и перегенерировать.
// L02: кабинет Дженсена (L001 nvidia.js: сиденье [930, 693] fs .53, стоящие перед столом fs .66).
// Точки: front, frontR, window, ceo(сид.). Кадры: wide, desk, front. Маски: —. Плоскости: —.
import { makeLoc, onQuad, toS } from './kit.js';
import PL from './plates/plates.json';
import src from '../../../L001/assets/bg_nvidia_ceo_office.png';

export const L = makeLoc(src, PL['ceo_office']), CFG = L.CFG, views = L.views, fsAt = L.fsAt;
export const draw = (ctx, v, t, T, o) => L.draw(ctx, v, t, T, o);
