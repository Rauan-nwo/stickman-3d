// ГОТОВО: L12-smelter — плейт, точки, масштаб, маски, базовые кадры (лист staging/locations_marks.jpg).
// staging/smelter.js — НОВОЕ. Плейт: staging/plates/bg_smelter.png. Сгенерировано plates/gen_modules.py из plates/plates.json — правки разметки
//   делать в plates/make_plates.py и перегенерировать.
// L12: плавильня 1980 — ложки летят в тигель (crucible), сквозная ложка (props_L5.heldSpoon); работник/Банкер стоят у верстака frontL/frontR.
// Точки: frontL, frontR, furnace, center. Кадры: wide, bench, crucible, spoons. Маски: bench. Плоскости: top, crucible.
import { makeLoc, onQuad, onQuad25, toS } from './kit.js';
import PL from './plates/plates.json';
import src from './plates/bg_smelter.png';

import R25 from './plates/25d/smelter.json';   // 2,5D: слои с глубиной и движения камеры (plates/make_25d.py)
import r25_far from './plates/25d/smelter_far.png';
import r25_far_t from './plates/25d/smelter_far_t.png';
import r25_room from './plates/25d/smelter_room.png';
import r25_room_t from './plates/25d/smelter_room_t.png';
import r25_crucible from './plates/25d/smelter_crucible.png';
import r25_crucible_t from './plates/25d/smelter_crucible_t.png';
import r25_benchTop from './plates/25d/smelter_benchTop.png';
import r25_benchTop_t from './plates/25d/smelter_benchTop_t.png';
import r25_benchFront from './plates/25d/smelter_benchFront.png';
import r25_benchFront_t from './plates/25d/smelter_benchFront_t.png';
export const L = makeLoc(src, PL['smelter'], { rig25: { meta: R25, tex: { far: r25_far, room: r25_room, crucible: r25_crucible, benchTop: r25_benchTop, benchFront: r25_benchFront }, night: null, trust: { far: r25_far_t, room: r25_room_t, crucible: r25_crucible_t, benchTop: r25_benchTop_t, benchFront: r25_benchFront_t } } }), CFG = L.CFG, views = L.views, fsAt = L.fsAt;
export const draw = (ctx, v, t, T, o) => L.draw(ctx, v, t, T, o);

// надпись/картинка на плоскости плейта (quads из plates.json): draw(x, w, h) в координатах плоскости w×h (ширина/высота — по сторонам четырёхугольника);
// v — вид {cx, cy, k} или 2,5D-камера (L.move/L.cam25): тогда углы плоскости проецируются по глубине своего слоя
export const plane = (ctx, v, name, draw, alpha = 1) => { const Q = L.quad(name), w = Math.hypot(Q[1][0] - Q[0][0], Q[1][1] - Q[0][1]), h = Math.hypot(Q[3][0] - Q[0][0], Q[3][1] - Q[0][1]);
  if (v && v.rig) onQuad25(ctx, L, v, name, w, h, draw, alpha); else onQuad(ctx, v, Q, w, h, draw, alpha); };
// 2,5D: движения pushIn, pullOut, travelR, travelL, craneDown, craneUp, orbitR, orbitL — L.move(имя, u, {{ amt }}) (staging/README.md «2,5D»)
