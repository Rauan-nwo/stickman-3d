// ГОТОВО: L24 ринг кандидатов — плейт, точки, масштаб, маски, базовые кадры (проверено листом locations_sheet / marks).
// staging/ring.js — БЕРЁМ. Плейт: ../../../L002/assets/bg_boxing_gym.png. Сгенерировано plates/gen_modules.py из plates/plates.json — правки разметки
//   делать в plates/make_plates.py (рисунок и точки в одном месте) и перегенерировать.
// L24: ринг кандидатов (L002 gym.js; гонг — gym.js gong; афиша TONIGHT'S CARD — 2D-предмет постановки).
// Точки: boxer, coach, exit. Кадры: wide, two, coach, boxer. Маски: —. Плоскости: —.
import { makeLoc, onQuad, toS } from './kit.js';
import PL from './plates/plates.json';
import src from '../../../L002/assets/bg_boxing_gym.png';

export const L = makeLoc(src, PL['ring']), CFG = L.CFG, views = L.views, fsAt = L.fsAt;
export const draw = (ctx, v, t, T, o) => L.draw(ctx, v, t, T, o);
