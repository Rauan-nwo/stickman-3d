// ГОТОВО: L17-trading — плейт, точки, масштаб, маски, базовые кадры (лист staging/locations_marks.jpg).
// staging/trading.js — БЕРЁМ. Плейт: production/L002/assets/bg_trading_floor.png. Сгенерировано plates/gen_modules.py из plates/plates.json — правки разметки
//   делать в plates/make_plates.py и перегенерировать.
// L002 trading_floor (разметка L003): биржа — Dow Jones (Intel → Nvidia), ралли 2026, обвал −29 %.
// Точки: trader2, trader. Кадры: wide, mid2, cu2, cu1. Маски: —. Плоскости: —.
import { makeLoc, onQuad, toS } from './kit.js';
import PL from './plates/plates.json';
import src from '../../../L002/assets/bg_trading_floor.png';

export const L = makeLoc(src, PL['trading']), CFG = L.CFG, views = L.views, fsAt = L.fsAt;
export const draw = (ctx, v, t, T, o) => L.draw(ctx, v, t, T, o);
