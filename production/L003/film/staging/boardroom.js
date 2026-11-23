// ГОТОВО: L01 совет директоров Nvidia — плейт, точки, масштаб, маски, базовые кадры (проверено листом locations_sheet / marks).
// staging/boardroom.js — НОВОЕ. Плейт: staging/plates/bg_boardroom.png. Сгенерировано plates/gen_modules.py из plates/plates.json — правки разметки
//   делать в plates/make_plates.py (рисунок и точки в одном месте) и перегенерировать.
// L01: длинный стол к окну на ночной кампус; председатель во главе (seat head), кресла по сторонам L/R; белая доска на левой стене — quad board.
// Точки: headStand, frontL, frontR, board, head(сид.), L1.25(сид.), R1.25(сид.), L1.55(сид.), R1.55(сид.), L1.9(сид.), R1.9(сид.). Кадры: wide, head, board, left, right. Маски: table. Плоскости: board, tabletop.
import { makeLoc, onQuad, toS } from './kit.js';
import PL from './plates/plates.json';
import src from './plates/bg_boardroom.png';

export const L = makeLoc(src, PL['boardroom']), CFG = L.CFG, views = L.views, fsAt = L.fsAt;
export const draw = (ctx, v, t, T, o) => L.draw(ctx, v, t, T, o);

// доска на левой стене (quad board, перспектива): draw(x, w, h) в координатах 600×260 — NEXT CUDA и т. п.
export const board = (ctx, v, draw, alpha = 1) => onQuad(ctx, v, L.quad('board'), 600, 260, draw, alpha);
