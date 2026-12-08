// ГОТОВО: L02-joiner-shack — плейт, точки, масштаб, маски, базовые кадры (лист staging/locations_marks.jpg).
// staging/joiner_shack.js — НОВОЕ. Плейт: staging/plates/bg_joiner_shack.png. Сгенерировано plates/gen_modules.py из plates/plates.json — правки разметки
//   делать в plates/make_plates.py и перегенерировать.
// L02: контора-сарай Джойнера 1930 — стол с картой аренд и керосиновой лампой (центр стола: за лампой не сажать), стулья chairL / chairR; кисти на столешнице — hands; «Cash? — Some. The rest — from the oil.»
// Точки: frontL, frontR, center, stove, chairL(сид.), chairR(сид.). Кадры: wide, table, map, lamp, two. Маски: table. Плоскости: top, map.
import { makeLoc, onQuad, onQuad25, toS } from './kit.js';
import PL from './plates/plates.json';
import src from './plates/bg_joiner_shack.png';

import R25 from './plates/25d/joiner_shack.json';   // 2,5D: слои с глубиной и движения камеры (plates/make_25d.py)
import r25_far from './plates/25d/joiner_shack_far.png';
import r25_far_t from './plates/25d/joiner_shack_far_t.png';
import r25_room from './plates/25d/joiner_shack_room.png';
import r25_room_t from './plates/25d/joiner_shack_room_t.png';
import r25_chairs from './plates/25d/joiner_shack_chairs.png';
import r25_chairs_t from './plates/25d/joiner_shack_chairs_t.png';
import r25_tableTop from './plates/25d/joiner_shack_tableTop.png';
import r25_tableTop_t from './plates/25d/joiner_shack_tableTop_t.png';
import r25_tableFront from './plates/25d/joiner_shack_tableFront.png';
import r25_tableFront_t from './plates/25d/joiner_shack_tableFront_t.png';
export const L = makeLoc(src, PL['joiner_shack'], { rig25: { meta: R25, tex: { far: r25_far, room: r25_room, chairs: r25_chairs, tableTop: r25_tableTop, tableFront: r25_tableFront }, night: null, trust: { far: r25_far_t, room: r25_room_t, chairs: r25_chairs_t, tableTop: r25_tableTop_t, tableFront: r25_tableFront_t } } }), CFG = L.CFG, views = L.views, fsAt = L.fsAt;
export const draw = (ctx, v, t, T, o) => L.draw(ctx, v, t, T, o);

// надпись/картинка на плоскости плейта (quads из plates.json): draw(x, w, h) в координатах плоскости w×h (ширина/высота — по сторонам четырёхугольника);
// v — вид {cx, cy, k} или 2,5D-камера (L.move/L.cam25): тогда углы плоскости проецируются по глубине своего слоя
export const plane = (ctx, v, name, draw, alpha = 1) => { const Q = L.quad(name), w = Math.hypot(Q[1][0] - Q[0][0], Q[1][1] - Q[0][1]), h = Math.hypot(Q[3][0] - Q[0][0], Q[3][1] - Q[0][1]);
  if (v && v.rig) onQuad25(ctx, L, v, name, w, h, draw, alpha); else onQuad(ctx, v, Q, w, h, draw, alpha); };
// 2,5D: движения  — L.move(имя, u, {{ amt }}) (staging/README.md «2,5D»)
