// ГОТОВО: L07-siggraph — плейт, точки, масштаб, маски, базовые кадры (лист staging/locations_marks.jpg).
// staging/event_hall.js — БЕРЁМ. Плейт: production/L001/assets/bg_event_hall.png. Сгенерировано plates/gen_modules.py из plates/plates.json — правки разметки
//   делать в plates/make_plates.py и перегенерировать.
// L001 bg_event_hall (разметка L003 toronto — тот же рисунок без баннера): SIGGRAPH 2008, показ Larrabee (экран — quad screen).
// Точки: podium, stageR, aisle, aisleFar. Кадры: wide, screen, podium, aisle. Маски: —. Плоскости: screen.
import { makeLoc, onQuad, toS } from './kit.js';
import PL from './plates/plates.json';
import src from '../../../L001/assets/bg_event_hall.png';

export const L = makeLoc(src, PL['event_hall']), CFG = L.CFG, views = L.views, fsAt = L.fsAt;
export const draw = (ctx, v, t, T, o) => L.draw(ctx, v, t, T, o);

// надпись/картинка на плоскости плейта (quads из plates.json): draw(x, w, h) в координатах плоскости w×h (ширина/высота — по сторонам четырёхугольника)
export const plane = (ctx, v, name, draw, alpha = 1) => { const Q = L.quad(name); onQuad(ctx, v, Q, Math.hypot(Q[1][0] - Q[0][0], Q[1][1] - Q[0][1]), Math.hypot(Q[3][0] - Q[0][0], Q[3][1] - Q[0][1]), draw, alpha); };
