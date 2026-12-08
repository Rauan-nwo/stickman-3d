// ГОТОВО: L21-congress80 — плейт, точки, масштаб, маски, базовые кадры (лист staging/locations_marks.jpg).
// staging/congress.js — БЕРЁМ. Плейт: production/L003/film/staging/plates/bg_congress.png. Сгенерировано plates/gen_modules.py из plates/plates.json — правки разметки
//   делать в plates/make_plates.py и перегенерировать.
// L003 congress: слушания 1980 — эпоха годится (дерево, шторы, настольные микрофоны; экранов нет). Херберт/Банкер — seat witness, конгрессмены congress80(0..2) — chair/dais; табличка quad nameplate: MR. HUNT — кодом.
// Точки: dais, aisleL, aisleR, photog, chair(сид.), witness(сид.). Кадры: wide, dais, witness, plate. Маски: witnessTable. Плоскости: nameplate.
import { makeLoc, onQuad, onQuad25, toS } from './kit.js';
import PL from './plates/plates.json';
import src from '../../../L003/film/staging/plates/bg_congress.png';

import R25 from './plates/25d/congress.json';   // 2,5D: слои с глубиной и движения камеры (plates/make_25d.py)
import r25_room from './plates/25d/congress_room.png';
import r25_room_t from './plates/25d/congress_room_t.png';
import r25_daisChairs from './plates/25d/congress_daisChairs.png';
import r25_daisChairs_t from './plates/25d/congress_daisChairs_t.png';
import r25_dais from './plates/25d/congress_dais.png';
import r25_dais_t from './plates/25d/congress_dais_t.png';
import r25_witnessChair from './plates/25d/congress_witnessChair.png';
import r25_witnessChair_t from './plates/25d/congress_witnessChair_t.png';
import r25_witnessTop from './plates/25d/congress_witnessTop.png';
import r25_witnessTop_t from './plates/25d/congress_witnessTop_t.png';
import r25_witnessFront from './plates/25d/congress_witnessFront.png';
import r25_witnessFront_t from './plates/25d/congress_witnessFront_t.png';
export const L = makeLoc(src, PL['congress'], { rig25: { meta: R25, tex: { room: r25_room, daisChairs: r25_daisChairs, dais: r25_dais, witnessChair: r25_witnessChair, witnessTop: r25_witnessTop, witnessFront: r25_witnessFront }, night: null, trust: { room: r25_room_t, daisChairs: r25_daisChairs_t, dais: r25_dais_t, witnessChair: r25_witnessChair_t, witnessTop: r25_witnessTop_t, witnessFront: r25_witnessFront_t } } }), CFG = L.CFG, views = L.views, fsAt = L.fsAt;
export const draw = (ctx, v, t, T, o) => L.draw(ctx, v, t, T, o);

// надпись/картинка на плоскости плейта (quads из plates.json): draw(x, w, h) в координатах плоскости w×h (ширина/высота — по сторонам четырёхугольника);
// v — вид {cx, cy, k} или 2,5D-камера (L.move/L.cam25): тогда углы плоскости проецируются по глубине своего слоя
export const plane = (ctx, v, name, draw, alpha = 1) => { const Q = L.quad(name), w = Math.hypot(Q[1][0] - Q[0][0], Q[1][1] - Q[0][1]), h = Math.hypot(Q[3][0] - Q[0][0], Q[3][1] - Q[0][1]);
  if (v && v.rig) onQuad25(ctx, L, v, name, w, h, draw, alpha); else onQuad(ctx, v, Q, w, h, draw, alpha); };
// 2,5D: движения pushIn, pullOut, travelR, travelL, craneDown, craneUp, orbitR, orbitL — L.move(имя, u, {{ amt }}) (staging/README.md «2,5D»)
