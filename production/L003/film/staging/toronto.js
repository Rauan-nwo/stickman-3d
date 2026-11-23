// ГОТОВО: L10 зал конкурса 2012 — плейт, точки, масштаб, маски, базовые кадры (проверено листом locations_sheet / marks).
// staging/toronto.js — ПРАВКА. Плейт: staging/plates/bg_toronto.png. Сгенерировано plates/gen_modules.py из plates/plates.json — правки разметки
//   делать в plates/make_plates.py (рисунок и точки в одном месте) и перегенерировать.
// экран: quad screen по рамке плейта 548..1382 × 244..602 (FIX_3_core #84; авто-замер по яркости ошибался). L10: на сцене масштаб .29 (meta.spotFs), в проходе — по fsAt; экран — quad screen (CAT/DOG рисует постановка).
// Точки: podium, stageR, aisle, aisleFar. Кадры: wide, screen, podium, aisle. Маски: —. Плоскости: screen.
import { makeLoc, onQuad, toS } from './kit.js';
import PL from './plates/plates.json';
import src from './plates/bg_toronto.png';

export const L = makeLoc(src, PL['toronto']), CFG = L.CFG, views = L.views, fsAt = L.fsAt;
export const draw = (ctx, v, t, T, o) => L.draw(ctx, v, t, T, o);

// большой экран зала (quad screen, замер по яркости плейта): draw(x, w, h) — CAT / DOG и т. п.
export const screen = (ctx, v, draw, alpha = 1) => { const Q = L.quad('screen'); onQuad(ctx, v, Q, Q[1][0] - Q[0][0], Q[2][1] - Q[1][1], draw, alpha); };
