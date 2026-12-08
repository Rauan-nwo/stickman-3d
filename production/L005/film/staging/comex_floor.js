// ГОТОВО: L15-comex-floor — плейт, точки, масштаб, маски, базовые кадры (лист staging/locations_marks.jpg).
// staging/comex_floor.js — НОВОЕ. Плейт: staging/plates/bg_comex_floor.png. Сгенерировано plates/gen_modules.py из plates/plates.json — правки разметки
//   делать в plates/make_plates.py и перегенерировать.
// L15: зал COMEX 1980 — проезд в обе стороны (travelL ↔ travelR при k 1.4) со слоями: табло и дальняя стена отстают (far), телефонная стойка слева и латунный поручень справа — ближний слой (near). Брокеры в яме ринга — pitL/pitC/pitR (видны выше перил: маска ring), в зале — front/aisle/mid/far. Табло — quad board (цены кодом). Пауза гл. 10 — тот же кадр пустой вечером (bg_comex_floor_empty: scene(…, { night: true })).
// Точки: front, aisle, mid, far, boothL, boothR, pitL, pitC, pitR, pit2. Кадры: wide, hall, pit, board, phones, travelL, travelR. Маски: ring. Плоскости: board.
import { makeLoc, onQuad, onQuad25, toS } from './kit.js';
import PL from './plates/plates.json';
import src from './plates/bg_comex_floor.png';
import srcNight from './plates/bg_comex_floor_empty.png';   // вариант тем же рисунком (gpt/make_variants.py): кадр scene(…, { night: true })
import src_far from './plates/bg_comex_floor_far.png';
import src_mid from './plates/bg_comex_floor_mid.png';
import src_near from './plates/bg_comex_floor_near.png';
export const L = makeLoc(src, PL['comex_floor'], { night: srcNight, layers: { far: src_far, mid: src_mid, near: src_near } }), CFG = L.CFG, views = L.views, fsAt = L.fsAt;
export const draw = (ctx, v, t, T, o) => L.draw(ctx, v, t, T, o);

// надпись/картинка на плоскости плейта (quads из plates.json): draw(x, w, h) в координатах плоскости w×h (ширина/высота — по сторонам четырёхугольника);
// v — вид {cx, cy, k} или 2,5D-камера (L.move/L.cam25): тогда углы плоскости проецируются по глубине своего слоя
export const plane = (ctx, v, name, draw, alpha = 1) => { const Q = L.quad(name), w = Math.hypot(Q[1][0] - Q[0][0], Q[1][1] - Q[0][1]), h = Math.hypot(Q[3][0] - Q[0][0], Q[3][1] - Q[0][1]);
  if (v && v.rig) onQuad25(ctx, L, v, name, w, h, draw, alpha); else onQuad(ctx, v, Q, w, h, draw, alpha); };
