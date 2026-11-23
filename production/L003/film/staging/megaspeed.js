// ГОТОВО: L06 офис Megaspeed, Сингапур — плейт, точки, масштаб, маски, базовые кадры (проверено листом locations_sheet / marks).
// staging/megaspeed.js — БЕРЁМ. Плейт: ../../../L001/assets/bg_megaspeed_office.png. Сгенерировано plates/gen_modules.py из plates/plates.json — правки разметки
//   делать в plates/make_plates.py (рисунок и точки в одном месте) и перегенерировать.
// L06: офис Megaspeed (L001 megaspeed.js: fs = .00104·(y − 330)).
// Точки: room, glass. Кадры: wide, room. Маски: —. Плоскости: —.
import { makeLoc, onQuad, toS } from './kit.js';
import PL from './plates/plates.json';
import src from '../../../L001/assets/bg_megaspeed_office.png';

export const L = makeLoc(src, PL['megaspeed']), CFG = L.CFG, views = L.views, fsAt = L.fsAt;
export const draw = (ctx, v, t, T, o) => L.draw(ctx, v, t, T, o);
