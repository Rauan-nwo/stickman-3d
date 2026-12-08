// ГОТОВО: L05-living71 — плейт, точки, масштаб, маски, базовые кадры (лист staging/locations_marks.jpg).
// staging/living71.js — НОВОЕ. Плейт: staging/plates/bg_living71.png. Сгенерировано plates/gen_modules.py из plates/plates.json — правки разметки
//   делать в plates/make_plates.py и перегенерировать.
// L05: гостиная 1971 — экран ТВ (quad tv: обращение Никсона ч/б, nixon71) — кодом; жена/муж на стульях chairL/chairC; «Pass the potatoes.»
// Точки: frontL, frontR, center, tv, chairL(сид.), chairC(сид.), chairR(сид.). Кадры: wide, table, tv, two. Маски: table. Плоскости: tv, top.
import { makeLoc, onQuad, onQuad25, toS } from './kit.js';
import PL from './plates/plates.json';
import src from './plates/bg_living71.png';

import R25 from './plates/25d/living71.json';   // 2,5D: слои с глубиной и движения камеры (plates/make_25d.py)
import r25_far from './plates/25d/living71_far.png';
import r25_far_t from './plates/25d/living71_far_t.png';
import r25_room from './plates/25d/living71_room.png';
import r25_room_t from './plates/25d/living71_room_t.png';
import r25_tv from './plates/25d/living71_tv.png';
import r25_tv_t from './plates/25d/living71_tv_t.png';
import r25_chairs from './plates/25d/living71_chairs.png';
import r25_chairs_t from './plates/25d/living71_chairs_t.png';
import r25_tableTop from './plates/25d/living71_tableTop.png';
import r25_tableTop_t from './plates/25d/living71_tableTop_t.png';
import r25_tableFront from './plates/25d/living71_tableFront.png';
import r25_tableFront_t from './plates/25d/living71_tableFront_t.png';
export const L = makeLoc(src, PL['living71'], { rig25: { meta: R25, tex: { far: r25_far, room: r25_room, tv: r25_tv, chairs: r25_chairs, tableTop: r25_tableTop, tableFront: r25_tableFront }, night: null, trust: { far: r25_far_t, room: r25_room_t, tv: r25_tv_t, chairs: r25_chairs_t, tableTop: r25_tableTop_t, tableFront: r25_tableFront_t } } }), CFG = L.CFG, views = L.views, fsAt = L.fsAt;
export const draw = (ctx, v, t, T, o) => L.draw(ctx, v, t, T, o);

// надпись/картинка на плоскости плейта (quads из plates.json): draw(x, w, h) в координатах плоскости w×h (ширина/высота — по сторонам четырёхугольника);
// v — вид {cx, cy, k} или 2,5D-камера (L.move/L.cam25): тогда углы плоскости проецируются по глубине своего слоя
export const plane = (ctx, v, name, draw, alpha = 1) => { const Q = L.quad(name), w = Math.hypot(Q[1][0] - Q[0][0], Q[1][1] - Q[0][1]), h = Math.hypot(Q[3][0] - Q[0][0], Q[3][1] - Q[0][1]);
  if (v && v.rig) onQuad25(ctx, L, v, name, w, h, draw, alpha); else onQuad(ctx, v, Q, w, h, draw, alpha); };
// 2,5D: движения pushIn, pullOut, travelR, travelL, craneDown, craneUp, orbitR, orbitL — L.move(имя, u, {{ amt }}) (staging/README.md «2,5D»)

// экран лампового ТВ (quad tv, 4:3 со скруглением): draw(x, w, h) — обращение Никсона 15.08.1971 (ч/б, nixon71)
export const tv = (ctx, v, draw, alpha = 1) => (v && v.rig ? onQuad25(ctx, L, v, 'tv', 203, 167, draw, alpha) : onQuad(ctx, v, L.quad('tv'), 203, 167, draw, alpha));
