// ГОТОВО: L03-hl-office — плейт, точки, масштаб, маски, базовые кадры (лист staging/locations_marks.jpg).
// staging/hl_office.js — НОВОЕ. Плейт: staging/plates/bg_hl_office.png. Сгенерировано plates/gen_modules.py из plates/plates.json — правки разметки
//   делать в plates/make_plates.py и перегенерировать.
// L03: кабинет Х. Л. Ханта (Даллас, 1960-е), скромный — бумажный пакет с обедом ставить на столешницу (top); карта США без надписей.
// Точки: frontL, frontR, center, window, coat, desk(сид.). Кадры: wide, desk, two, map, derrick. Маски: desk. Плоскости: top, map.
import { makeLoc, onQuad, onQuad25, toS } from './kit.js';
import PL from './plates/plates.json';
import src from './plates/bg_hl_office.png';

import R25 from './plates/25d/hl_office.json';   // 2,5D: слои с глубиной и движения камеры (plates/make_25d.py)
import r25_room from './plates/25d/hl_office_room.png';
import r25_room_t from './plates/25d/hl_office_room_t.png';
import r25_chair from './plates/25d/hl_office_chair.png';
import r25_chair_t from './plates/25d/hl_office_chair_t.png';
import r25_deskTop from './plates/25d/hl_office_deskTop.png';
import r25_deskTop_t from './plates/25d/hl_office_deskTop_t.png';
import r25_deskFront from './plates/25d/hl_office_deskFront.png';
import r25_deskFront_t from './plates/25d/hl_office_deskFront_t.png';
export const L = makeLoc(src, PL['hl_office'], { rig25: { meta: R25, tex: { room: r25_room, chair: r25_chair, deskTop: r25_deskTop, deskFront: r25_deskFront }, night: null, trust: { room: r25_room_t, chair: r25_chair_t, deskTop: r25_deskTop_t, deskFront: r25_deskFront_t } } }), CFG = L.CFG, views = L.views, fsAt = L.fsAt;
export const draw = (ctx, v, t, T, o) => L.draw(ctx, v, t, T, o);

// надпись/картинка на плоскости плейта (quads из plates.json): draw(x, w, h) в координатах плоскости w×h (ширина/высота — по сторонам четырёхугольника);
// v — вид {cx, cy, k} или 2,5D-камера (L.move/L.cam25): тогда углы плоскости проецируются по глубине своего слоя
export const plane = (ctx, v, name, draw, alpha = 1) => { const Q = L.quad(name), w = Math.hypot(Q[1][0] - Q[0][0], Q[1][1] - Q[0][1]), h = Math.hypot(Q[3][0] - Q[0][0], Q[3][1] - Q[0][1]);
  if (v && v.rig) onQuad25(ctx, L, v, name, w, h, draw, alpha); else onQuad(ctx, v, Q, w, h, draw, alpha); };
// 2,5D: движения  — L.move(имя, u, {{ amt }}) (staging/README.md «2,5D»)
