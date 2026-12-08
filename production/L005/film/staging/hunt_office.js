// ГОТОВО: L06-hunt-office — плейт, точки, масштаб, маски, базовые кадры (лист staging/locations_marks.jpg).
// staging/hunt_office.js — НОВОЕ. Плейт: staging/plates/bg_hunt_office.png. Сгенерировано plates/gen_modules.py из plates/plates.json — правки разметки
//   делать в plates/make_plates.py и перегенерировать.
// L06: офис Хантов (Даллас) — основной: Банкер/Херберт за столом (seat desk), телефоны на столе, визиты (frontL/frontR). Ночь — тот же рисунок (bg_hunt_office_night: кадр scene(…, { night: true }), гл. 9 — Херберт звонит кредиторам).
// Точки: frontL, frontR, center, side, desk(сид.). Кадры: wide, desk, phones, two, horse. Маски: desk. Плоскости: top.
import { makeLoc, onQuad, onQuad25, toS } from './kit.js';
import PL from './plates/plates.json';
import src from './plates/bg_hunt_office.png';
import srcNight from './plates/bg_hunt_office_night.png';   // вариант тем же рисунком (gpt/make_variants.py): кадр scene(…, { night: true })
import R25 from './plates/25d/hunt_office.json';   // 2,5D: слои с глубиной и движения камеры (plates/make_25d.py)
import r25_far from './plates/25d/hunt_office_far.png';
import r25_far_t from './plates/25d/hunt_office_far_t.png';
import r25_far_n from './plates/25d/hunt_office_far_n.png';
import r25_room from './plates/25d/hunt_office_room.png';
import r25_room_t from './plates/25d/hunt_office_room_t.png';
import r25_room_n from './plates/25d/hunt_office_room_n.png';
import r25_chair from './plates/25d/hunt_office_chair.png';
import r25_chair_t from './plates/25d/hunt_office_chair_t.png';
import r25_chair_n from './plates/25d/hunt_office_chair_n.png';
import r25_deskTop from './plates/25d/hunt_office_deskTop.png';
import r25_deskTop_t from './plates/25d/hunt_office_deskTop_t.png';
import r25_deskTop_n from './plates/25d/hunt_office_deskTop_n.png';
import r25_deskFront from './plates/25d/hunt_office_deskFront.png';
import r25_deskFront_t from './plates/25d/hunt_office_deskFront_t.png';
import r25_deskFront_n from './plates/25d/hunt_office_deskFront_n.png';
export const L = makeLoc(src, PL['hunt_office'], { night: srcNight, rig25: { meta: R25, tex: { far: r25_far, room: r25_room, chair: r25_chair, deskTop: r25_deskTop, deskFront: r25_deskFront }, night: { far: r25_far_n, room: r25_room_n, chair: r25_chair_n, deskTop: r25_deskTop_n, deskFront: r25_deskFront_n }, trust: { far: r25_far_t, room: r25_room_t, chair: r25_chair_t, deskTop: r25_deskTop_t, deskFront: r25_deskFront_t } } }), CFG = L.CFG, views = L.views, fsAt = L.fsAt;
export const draw = (ctx, v, t, T, o) => L.draw(ctx, v, t, T, o);

// надпись/картинка на плоскости плейта (quads из plates.json): draw(x, w, h) в координатах плоскости w×h (ширина/высота — по сторонам четырёхугольника);
// v — вид {cx, cy, k} или 2,5D-камера (L.move/L.cam25): тогда углы плоскости проецируются по глубине своего слоя
export const plane = (ctx, v, name, draw, alpha = 1) => { const Q = L.quad(name), w = Math.hypot(Q[1][0] - Q[0][0], Q[1][1] - Q[0][1]), h = Math.hypot(Q[3][0] - Q[0][0], Q[3][1] - Q[0][1]);
  if (v && v.rig) onQuad25(ctx, L, v, name, w, h, draw, alpha); else onQuad(ctx, v, Q, w, h, draw, alpha); };
// 2,5D: движения pushIn, pullOut, travelR, travelL, craneDown, craneUp, orbitR, orbitL — L.move(имя, u, {{ amt }}) (staging/README.md «2,5D»)
