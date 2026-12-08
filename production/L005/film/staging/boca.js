// ГОТОВО: L20-boca — плейт, точки, масштаб, маски, базовые кадры (лист staging/locations_marks.jpg).
// staging/boca.js — НОВОЕ. Плейт: staging/plates/bg_boca.png. Сгенерировано plates/gen_modules.py из plates/plates.json — правки разметки
//   делать в plates/make_plates.py и перегенерировать.
// L20: съезд банкиров, Бока-Ратон 30.03.1980 — банкир (BANKER) и Банкер Хант за столом (b0–b7), подпись бумаг на столешнице; Волкер в пижаме — стоит (frontR).
// Точки: frontL, frontR, center, window, b0(сид.), b1(сид.), b2(сид.), b3(сид.), b4(сид.), b5(сид.), b6(сид.), b7(сид.). Кадры: wide, table, two, windows. Маски: cloth. Плоскости: top.
import { makeLoc, onQuad, onQuad25, toS } from './kit.js';
import PL from './plates/plates.json';
import src from './plates/bg_boca.png';

import R25 from './plates/25d/boca.json';   // 2,5D: слои с глубиной и движения камеры (plates/make_25d.py)
import r25_far from './plates/25d/boca_far.png';
import r25_far_t from './plates/25d/boca_far_t.png';
import r25_room from './plates/25d/boca_room.png';
import r25_room_t from './plates/25d/boca_room_t.png';
import r25_chairs from './plates/25d/boca_chairs.png';
import r25_chairs_t from './plates/25d/boca_chairs_t.png';
import r25_tableTop from './plates/25d/boca_tableTop.png';
import r25_tableTop_t from './plates/25d/boca_tableTop_t.png';
import r25_tableFront from './plates/25d/boca_tableFront.png';
import r25_tableFront_t from './plates/25d/boca_tableFront_t.png';
export const L = makeLoc(src, PL['boca'], { rig25: { meta: R25, tex: { far: r25_far, room: r25_room, chairs: r25_chairs, tableTop: r25_tableTop, tableFront: r25_tableFront }, night: null, trust: { far: r25_far_t, room: r25_room_t, chairs: r25_chairs_t, tableTop: r25_tableTop_t, tableFront: r25_tableFront_t } } }), CFG = L.CFG, views = L.views, fsAt = L.fsAt;
export const draw = (ctx, v, t, T, o) => L.draw(ctx, v, t, T, o);

// надпись/картинка на плоскости плейта (quads из plates.json): draw(x, w, h) в координатах плоскости w×h (ширина/высота — по сторонам четырёхугольника);
// v — вид {cx, cy, k} или 2,5D-камера (L.move/L.cam25): тогда углы плоскости проецируются по глубине своего слоя
export const plane = (ctx, v, name, draw, alpha = 1) => { const Q = L.quad(name), w = Math.hypot(Q[1][0] - Q[0][0], Q[1][1] - Q[0][1]), h = Math.hypot(Q[3][0] - Q[0][0], Q[3][1] - Q[0][1]);
  if (v && v.rig) onQuad25(ctx, L, v, name, w, h, draw, alpha); else onQuad(ctx, v, Q, w, h, draw, alpha); };
// 2,5D: движения pushIn, pullOut, travelR, travelL, craneDown, craneUp, orbitR, orbitL — L.move(имя, u, {{ amt }}) (staging/README.md «2,5D»)
