// ГОТОВО: L01-texas30 — плейт, точки, масштаб, маски, базовые кадры (лист staging/locations_marks.jpg).
// staging/texas30.js — НОВОЕ. Плейт: staging/plates/bg_texas30.png. Сгенерировано plates/gen_modules.py из plates/plates.json — правки разметки
//   делать в plates/make_plates.py и перегенерировать.
// L01: Восточный Техас 1930 на закате — пролёт панорамой (кадры panL → panR при k 1.4) со слоями: небо и дальние вышки отстают; вышки и сарай — средний план. Если объёма мало — запасной 3D-derricks.
// Точки: road, shack, derrick, near, truck. Кадры: wide, derricks, shack, panL, panR. Маски: —. Плоскости: —.
import { makeLoc, onQuad, onQuad25, toS } from './kit.js';
import PL from './plates/plates.json';
import src from './plates/bg_texas30.png';

import src_far from './plates/bg_texas30_far.png';
import src_mid from './plates/bg_texas30_mid.png';
export const L = makeLoc(src, PL['texas30'], { layers: { far: src_far, mid: src_mid } }), CFG = L.CFG, views = L.views, fsAt = L.fsAt;
export const draw = (ctx, v, t, T, o) => L.draw(ctx, v, t, T, o);
