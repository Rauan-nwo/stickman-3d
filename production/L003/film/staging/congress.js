// ГОТОВО: L04 зал слушаний Конгресса — плейт, точки, масштаб, маски, базовые кадры (проверено листом locations_sheet / marks).
// staging/congress.js — НОВОЕ. Плейт: staging/plates/bg_congress.png. Сгенерировано plates/gen_modules.py из plates/plates.json — правки разметки
//   делать в plates/make_plates.py (рисунок и точки в одном месте) и перегенерировать.
// L04: дуга президиума (7 кресел), стол свидетеля в зелёном сукне; карточка на столе пустая — «MR. HUANG» накладывать кодом в quad nameplate.
// Точки: dais, aisleL, aisleR, photog, chair(сид.), witness(сид.). Кадры: wide, dais, witness, plate. Маски: witnessTable. Плоскости: nameplate.
import { makeLoc, onQuad, toS } from './kit.js';
import PL from './plates/plates.json';
import src from './plates/bg_congress.png';

export const L = makeLoc(src, PL['congress']), CFG = L.CFG, views = L.views, fsAt = L.fsAt;
export const draw = (ctx, v, t, T, o) => L.draw(ctx, v, t, T, o);
