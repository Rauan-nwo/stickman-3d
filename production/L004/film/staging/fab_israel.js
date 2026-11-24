// ГОТОВО: L22-fab-israel — плейт, точки, масштаб, маски, базовые кадры (лист staging/locations_marks.jpg).
// staging/fab_israel.js — НОВОЕ. Плейт: staging/plates/bg_fab_israel.png. Сгенерировано plates/gen_modules.py из plates/plates.json — правки разметки
//   делать в plates/make_plates.py и перегенерировать.
// L22: фабрика Intel в Израиле ночью — маячки на крыше (мигание — постановка), проходная слева; огня и дыма нет (факт: авария, $300 млн).
// Точки: booth, road, frontL, frontR, gate. Кадры: wide, plant, booth, gate. Маски: —. Плоскости: —.
import { makeLoc, onQuad, toS } from './kit.js';
import PL from './plates/plates.json';
import src from './plates/bg_fab_israel.png';

export const L = makeLoc(src, PL['fab_israel']), CFG = L.CFG, views = L.views, fsAt = L.fsAt;
export const draw = (ctx, v, t, T, o) => L.draw(ctx, v, t, T, o);
