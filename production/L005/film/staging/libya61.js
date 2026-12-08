// ГОТОВО: L04-libya61 — плейт, точки, масштаб, маски, базовые кадры (лист staging/locations_marks.jpg).
// staging/libya61.js — НОВОЕ. Плейт: staging/plates/bg_libya61.png. Сгенерировано plates/gen_modules.py из plates/plates.json — правки разметки
//   делать в plates/make_plates.py и перегенерировать.
// L04: Ливия 1961 (Сарир) — пролёт panL → panR, вышка BP/Хант; 1973 — тот же плейт (ворота/флаг — 2D-предмет постановки).
// Точки: rig, camp, near, trucks. Кадры: wide, rig, camp, panL, panR. Маски: —. Плоскости: —.
import { makeLoc, onQuad, onQuad25, toS } from './kit.js';
import PL from './plates/plates.json';
import src from './plates/bg_libya61.png';

import src_far from './plates/bg_libya61_far.png';
import src_mid from './plates/bg_libya61_mid.png';
export const L = makeLoc(src, PL['libya61'], { layers: { far: src_far, mid: src_mid } }), CFG = L.CFG, views = L.views, fsAt = L.fsAt;
export const draw = (ctx, v, t, T, o) => L.draw(ctx, v, t, T, o);
