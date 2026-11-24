// ГОТОВО: L03-intel-ceo — плейт, точки, масштаб, маски, базовые кадры (лист staging/locations_marks.jpg).
// staging/intel_ceo.js — НОВОЕ. Плейт: staging/plates/bg_intel_ceo.png. Сгенерировано plates/gen_modules.py из plates/plates.json — правки разметки
//   делать в plates/make_plates.py и перегенерировать.
// L03: кабинет CEO Intel — один плейт на 2006 / 2017 / 2025 (эпоху меняет реквизит на столе); кресло за столом (seat desk), телефон на столе (звонок Джобса).
// Точки: frontL, frontR, center, side, desk(сид.). Кадры: wide, desk, two, award. Маски: desk. Плоскости: desktop, monitor.
import { makeLoc, onQuad, toS } from './kit.js';
import PL from './plates/plates.json';
import src from './plates/bg_intel_ceo.png';
import srcNight from './plates/bg_intel_ceo_night.png';   // ночной вариант (plates/make_night.py): кадр scene(…, { night: true })
export const L = makeLoc(src, PL['intel_ceo'], { night: srcNight }), CFG = L.CFG, views = L.views, fsAt = L.fsAt;
export const draw = (ctx, v, t, T, o) => L.draw(ctx, v, t, T, o);

// надпись/картинка на плоскости плейта (quads из plates.json): draw(x, w, h) в координатах плоскости w×h (ширина/высота — по сторонам четырёхугольника)
export const plane = (ctx, v, name, draw, alpha = 1) => { const Q = L.quad(name); onQuad(ctx, v, Q, Math.hypot(Q[1][0] - Q[0][0], Q[1][1] - Q[0][1]), Math.hypot(Q[3][0] - Q[0][0], Q[3][1] - Q[0][1]), draw, alpha); };
