// staging/kit.js — каркас локаций L004 (владелец — агент локаций; главы только импортируют).
// Локация = плейт + разметка из plates/plates.json (её пишет plates/make_plates.py вместе с картинкой — точки совпадают с рисунком):
//   spots  — точки ступней стоящих (пиксели плейта 1920×1080);   seats — сиденья { at, fs } (pin 'seat');
//   fg     — маски переднего плана { poly, y } (стол, раздача, штурвал: рисуются ПОСЛЕ героя, если он глубже y);
//   quads  — плоскости для надписей/экранов (4 точки по часовой с левого верхнего): доска, экран ТВ, столешница, табличка;
//   views  — базовые кадры { cx, cy, k };  light — направление на источник для noirShade;  warm — тёплый край лица;
//   масштаб — fsAt(y): пикселей плейта на единицу фигуры для ступней на y (рост 1.75 м ≈ 860 ед.; по перспективе плейта).
// Кадр рисует scene() как kitA L002: плейт (резкий/размытый) -> back -> герои + маски + предметы по глубине -> over.
// Герой рисуется функцией, которую регистрирует фильм: setPerson(person) (chars L003; сигнатура как person() L002:
//   person(ctx, v, t, T, { C, at, fs, pin, light, warm, shadow, ... })). Без неё герои не рисуются (превью пустой локации).
import { W, H, toS, plate, img, ok, blurred, polyMask, masked, glowSpot, contact, soft, silhouette, castShadow, camView, cover, lerpView } from '../../../L002/film/staging/common.js';
import { clamp, lerp } from 'engine';

let PERSON = null;
export const setPerson = fn => { PERSON = fn; };

// src — url плейта (import png); meta — запись plates.json; extra — поправки CFG поверх разметки
export function makeLoc(src, meta, extra = {}) {
  const CFG = { light: meta.light || [0, -1], warm: meta.warm || '#ffe2b8', fg: meta.fg || {}, views: meta.views || {}, spots: meta.spots || {},
    seats: meta.seats || {}, quads: meta.quads || {}, ...extra };
  const fsAt = extra.fsAt || (meta.fsK ? y => meta.fsK * (y - meta.vy) : y => 1.75 * meta.ppm * (y - meta.vy) / (meta.by1 - meta.vy) / 860);
  // extra.night — url ночного варианта плейта (тот же рисунок и разметка, за окном ночь): кадр scene(…, { night: true }) берёт его и его маски
  const nightSrc = extra.night || null, D = typeof document !== 'undefined';
  let I = D ? img(src) : null, IN = D && nightSrc ? img(nightSrc) : null, a = null, an = null;   // в браузере — грузим сразу (иначе первый кадр локации чёрный: картинка не успевает)
  const prep = J => { const r = { plate: J, b3: blurred(J, 3), b6: blurred(J, 6), fg: {} };
    for (const [k, f] of Object.entries(CFG.fg)) { const m = polyMask(f.polys || [f.poly]); r.fg[k] = { sharp: masked(J, m), b3: masked(r.b3, m), b6: masked(r.b6, m), y: f.y }; }
    return r; };
  const A = (night = false) => {                      // ленивая подготовка (картинка создаётся при первом кадре — модуль можно импортировать без DOM)
    if (night && nightSrc) { if (an) return an; if (!IN) IN = img(nightSrc); if (!ok(IN)) return null; return (an = prep(IN)); }
    if (a) return a; if (!I) I = img(src); if (!ok(I)) return null;
    return (a = prep(I));
  };
  const L = { A, CFG, views: CFG.views, fsAt, meta, hasNight: !!nightSrc };
  L.spot = (name, dx = 0, dy = 0) => { const p = CFG.spots[name]; if (!p) throw new Error(`${meta.name}: нет точки ${name}`); return [p[0] + dx, p[1] + dy]; };
  L.seat = name => { const s = CFG.seats[name]; if (!s) throw new Error(`${meta.name}: нет сиденья ${name}`); return { at: s.at, fs: s.fs, pin: 'seat' }; };
  // стоящий в именной точке: { at, fs } (fs — по перспективе или поправка meta.spotFs: сцена/подиум выше пола зала)
  L.stand = (name, dx = 0, dy = 0) => { const at = L.spot(name, dx, dy), f = meta.spotFs?.[name]; return { at, fs: f ? f * (at[1] - meta.vy) / (CFG.spots[name][1] - meta.vy) : fsAt(at[1]) }; };
  L.quad = name => { const q = CFG.quads[name]; if (!q) throw new Error(`${meta.name}: нет плоскости ${name}`); return q; };
  L.view = (name, cam = { z: 1, dx: 0, dy: 0 }, drift = .35, zk = .55) => camView(CFG.views[name], cam, drift, zk);
  L.draw = (ctx, v, t, T, o) => scene(ctx, L, v, t, T, o);
  return L;
}
const pick = (a, blur) => (blur >= 6 ? a.b6 : blur ? a.b3 : a.plate);
const depthOf = c => c.y ?? (c.pin === 'seat' ? c.at[1] + 300 * c.fs : c.at[1]);

// кадр: o = { solo, night, blur 0|3|6, back(ctx), cast: [{ C, at, fs?, pin?, ... }], items: [{ y, draw(ctx, res) }], hide: ['маска'], over(ctx, res), person }
// стоящему fs берётся по перспективе (fsAt(at[1])), если не задан
export function scene(ctx, L, v, t, T, o = {}) {
  const a = L.A(!!o.night); if (!a) return [];   // o.night — ночной плейт локации (если есть; нет — дневной)
  if (!o.solo) { plate(ctx, pick(a, o.blur), v); if (o.back) o.back(ctx); }
  const draw = o.person || PERSON, list = [];
  (o.cast || []).forEach((c, i) => { if (!c) return; const cc = c.fs ? c : { ...c, fs: L.fsAt(c.at[1]) }; list.push({ y: depthOf(cc), k: 0, c: cc, i }); });
  if (!o.solo) for (const [name, f] of Object.entries(a.fg)) if (!(o.hide || []).includes(name)) list.push({ y: f.y, k: 1, f });
  (o.items || []).forEach(it => { if (it) list.push({ y: it.y, k: 2, it }); });
  list.sort((p, q) => p.y - q.y || p.k - q.k);
  const res = [];
  for (const e of list) {
    if (e.k === 0) { if (draw) res[e.i] = draw(ctx, v, t, T, { light: L.CFG.light, warm: L.CFG.warm, shadow: e.c.pin !== 'seat', ...e.c }); }
    else if (e.k === 1) plate(ctx, o.blur >= 6 ? e.f.b6 : o.blur ? e.f.b3 : e.f.sharp, v);
    else if (!o.solo || e.it.solo) e.it.draw(ctx, res);
  }
  if (o.over && !o.solo) o.over(ctx, res);
  return res;
}

// текст/картинка на плоскости плейта (quad из разметки): draw(x, w, h) в координатах плоскости w×h
export function onQuad(ctx, v, Q, w, h, draw, alpha = 1) {
  const P = Q.map(q => toS(v, q)), [a0, b0, , d0] = P;
  ctx.save(); ctx.globalAlpha = alpha; ctx.beginPath(); P.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); ctx.clip();
  ctx.transform((b0[0] - a0[0]) / w, (b0[1] - a0[1]) / w, (d0[0] - a0[0]) / h, (d0[1] - a0[1]) / h, a0[0], a0[1]); draw(ctx, w, h); ctx.restore();
}

export { W, H, toS, plate, glowSpot, contact, soft, silhouette, castShadow, camView, cover, lerpView, clamp, lerp };
