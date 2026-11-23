// ГОТОВО: L11 биржевой зал — плейт, точки, масштаб, маски, базовые кадры (проверено листом locations_sheet / marks).
// staging/trading.js — БЕРЁМ. Плейт: ../../../L002/assets/bg_trading_floor.png. Сгенерировано plates/gen_modules.py из plates/plates.json — правки разметки
//   делать в plates/make_plates.py (рисунок и точки в одном месте) и перегенерировать.
// L11: зал трейдеров (L002 trading.js; тикер-лента и «зелёные» экраны — L002 trading.js/ticker).
// Точки: trader2, trader. Кадры: wide, mid2, cu2, cu1. Маски: —. Плоскости: —.
import { makeLoc, onQuad, toS } from './kit.js';
import PL from './plates/plates.json';
import src from '../../../L002/assets/bg_trading_floor.png';

export const L = makeLoc(src, PL['trading']), CFG = L.CFG, views = L.views, fsAt = L.fsAt;
export const draw = (ctx, v, t, T, o) => L.draw(ctx, v, t, T, o);
