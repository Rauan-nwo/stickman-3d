// ГОТОВО: L10-tsmc-fab — плейт, точки, масштаб, маски, базовые кадры (лист staging/locations_marks.jpg).
// staging/tsmc_fab.js — НОВОЕ. Плейт: staging/plates/bg_tsmc_fab.png. Сгенерировано plates/gen_modules.py из plates/plates.json — правки разметки
//   делать в plates/make_plates.py и перегенерировать.
// L10: фабрика TSMC — EUV-машина (окно с лазером: quad window), пульт слева (quad console); инженер в комбинезоне.
// Точки: machine, console, front, near. Кадры: wide, machine, window, console. Маски: —. Плоскости: window, console.
import { makeLoc, onQuad, toS } from './kit.js';
import PL from './plates/plates.json';
import src from './plates/bg_tsmc_fab.png';

export const L = makeLoc(src, PL['tsmc_fab']), CFG = L.CFG, views = L.views, fsAt = L.fsAt;
export const draw = (ctx, v, t, T, o) => L.draw(ctx, v, t, T, o);

// надпись/картинка на плоскости плейта (quads из plates.json): draw(x, w, h) в координатах плоскости w×h (ширина/высота — по сторонам четырёхугольника)
export const plane = (ctx, v, name, draw, alpha = 1) => { const Q = L.quad(name); onQuad(ctx, v, Q, Math.hypot(Q[1][0] - Q[0][0], Q[1][1] - Q[0][1]), Math.hypot(Q[3][0] - Q[0][0], Q[3][1] - Q[0][1]), draw, alpha); };
