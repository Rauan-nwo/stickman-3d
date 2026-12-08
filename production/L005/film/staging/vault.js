// ГОТОВО: L07-vault — плейт, точки, масштаб, маски, базовые кадры (лист staging/locations_marks.jpg).
// staging/vault.js — НОВОЕ. Плейт: staging/plates/bg_vault.png. Сгенерировано plates/gen_modules.py из plates/plates.json — правки разметки
//   делать в plates/make_plates.py и перегенерировать.
// L07: хранилище (склад биржи и швейцарское — один плейт; таблички и свет — постановка): проезд aisle → door (k 1.3 → 2.6); ближние стеллажи — слой near, дверь и дальние ряды — far.
// Точки: near, mid, far, door, rackL, rackR. Кадры: wide, aisle, door, barsL, barsR. Маски: —. Плоскости: —.
import { makeLoc, onQuad, onQuad25, toS } from './kit.js';
import PL from './plates/plates.json';
import src from './plates/bg_vault.png';

import src_far from './plates/bg_vault_far.png';
import src_mid from './plates/bg_vault_mid.png';
import src_near from './plates/bg_vault_near.png';
export const L = makeLoc(src, PL['vault'], { layers: { far: src_far, mid: src_mid, near: src_near } }), CFG = L.CFG, views = L.views, fsAt = L.fsAt;
export const draw = (ctx, v, t, T, o) => L.draw(ctx, v, t, T, o);
