// ГОТОВО: L18-bache — плейт, точки, масштаб, маски, базовые кадры (лист staging/locations_marks.jpg).
// staging/bache.js — НОВОЕ. Плейт: staging/plates/bg_bache.png. Сгенерировано plates/gen_modules.py из plates/plates.json — правки разметки
//   делать в plates/make_plates.py и перегенерировать.
// L18: Bache 27.03.1980 — глава Bache у ближнего стола с трубкой (phoneR, handset R) «Close the market!»; брокеры по проходу; телетайп слева.
// Точки: aisle, near, phoneR, mid, teletype. Кадры: wide, aisle, phone, teletype, window. Маски: —. Плоскости: —.
import { makeLoc, onQuad, onQuad25, toS } from './kit.js';
import PL from './plates/plates.json';
import src from './plates/bg_bache.png';

import R25 from './plates/25d/bache.json';   // 2,5D: слои с глубиной и движения камеры (plates/make_25d.py)
import r25_room from './plates/25d/bache_room.png';
import r25_room_t from './plates/25d/bache_room_t.png';
import r25_row2 from './plates/25d/bache_row2.png';
import r25_row2_t from './plates/25d/bache_row2_t.png';
import r25_deskL from './plates/25d/bache_deskL.png';
import r25_deskL_t from './plates/25d/bache_deskL_t.png';
import r25_nearL from './plates/25d/bache_nearL.png';
import r25_nearL_t from './plates/25d/bache_nearL_t.png';
import r25_deskR from './plates/25d/bache_deskR.png';
import r25_deskR_t from './plates/25d/bache_deskR_t.png';
export const L = makeLoc(src, PL['bache'], { rig25: { meta: R25, tex: { room: r25_room, row2: r25_row2, deskL: r25_deskL, nearL: r25_nearL, deskR: r25_deskR }, night: null, trust: { room: r25_room_t, row2: r25_row2_t, deskL: r25_deskL_t, nearL: r25_nearL_t, deskR: r25_deskR_t } } }), CFG = L.CFG, views = L.views, fsAt = L.fsAt;
export const draw = (ctx, v, t, T, o) => L.draw(ctx, v, t, T, o);
// 2,5D: движения pushIn, pullOut, travelR, travelL, craneDown, craneUp, orbitR, orbitL — L.move(имя, u, {{ amt }}) (staging/README.md «2,5D»)
