// ГОТОВО: L11-town80 — плейт, точки, масштаб, маски, базовые кадры (лист staging/locations_marks.jpg).
// staging/town80.js — НОВОЕ. Плейт: staging/plates/bg_town80.png. Сгенерировано plates/gen_modules.py из plates/plates.json — правки разметки
//   делать в plates/make_plates.py и перегенерировать.
// L11: улица городка 1980 — очередь q0…q5 вдоль тротуара к двери скупки (лицом влево), бабушка с чайником и внук — near/nearL; вывеска — quad sign.
// Точки: door, near, nearL, nearR, q0, q1, q2, q3, q4, q5. Кадры: wide, shop, window, sign, queue. Маски: —. Плоскости: sign.
import { makeLoc, onQuad, onQuad25, toS } from './kit.js';
import PL from './plates/plates.json';
import src from './plates/bg_town80.png';

import R25 from './plates/25d/town80.json';   // 2,5D: слои с глубиной и движения камеры (plates/make_25d.py)
import r25_far from './plates/25d/town80_far.png';
import r25_far_t from './plates/25d/town80_far_t.png';
import r25_room from './plates/25d/town80_room.png';
import r25_room_t from './plates/25d/town80_room_t.png';
import r25_street from './plates/25d/town80_street.png';
import r25_street_t from './plates/25d/town80_street_t.png';
import r25_cars from './plates/25d/town80_cars.png';
import r25_cars_t from './plates/25d/town80_cars_t.png';
export const L = makeLoc(src, PL['town80'], { rig25: { meta: R25, tex: { far: r25_far, room: r25_room, street: r25_street, cars: r25_cars }, night: null, trust: { far: r25_far_t, room: r25_room_t, street: r25_street_t, cars: r25_cars_t } } }), CFG = L.CFG, views = L.views, fsAt = L.fsAt;
export const draw = (ctx, v, t, T, o) => L.draw(ctx, v, t, T, o);

// надпись/картинка на плоскости плейта (quads из plates.json): draw(x, w, h) в координатах плоскости w×h (ширина/высота — по сторонам четырёхугольника);
// v — вид {cx, cy, k} или 2,5D-камера (L.move/L.cam25): тогда углы плоскости проецируются по глубине своего слоя
export const plane = (ctx, v, name, draw, alpha = 1) => { const Q = L.quad(name), w = Math.hypot(Q[1][0] - Q[0][0], Q[1][1] - Q[0][1]), h = Math.hypot(Q[3][0] - Q[0][0], Q[3][1] - Q[0][1]);
  if (v && v.rig) onQuad25(ctx, L, v, name, w, h, draw, alpha); else onQuad(ctx, v, Q, w, h, draw, alpha); };
// 2,5D: движения pushIn, pullOut, travelR, travelL, craneDown, craneUp, orbitR, orbitL — L.move(имя, u, {{ amt }}) (staging/README.md «2,5D»)
