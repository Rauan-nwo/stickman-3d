// staging/B_kit.js — общий каркас локаций исполнителя B (гл. 5–7): плейт (резкий/размытый), герои по глубине (ступни дальше — раньше),
// маски переднего плана (polyMask по пикселям плейта; рисуются ПОСЛЕ героев, герой с front: true — после масок), масштаб по ступням.
// Масштаб: fs(y) = fsK·(y − horizon) — пикселей плейта на единицу фигуры (рост ≈ 860·fs) ∝ расстоянию ступней от линии горизонта.
// draw(ctx, v, t, T, o): o = { solo, blur 0|3|6, under(ctx, v) — на плейте до героев (тени, вещи на стене), cast: [{ id, C, at, fs?, fsMul,
//   front, sil, ...опции person() }], fg: [имена масок] (по умолчанию все), over(ctx, v, res) — после масок } -> { id: результат person() }
import { W, H, toS, plate, img, lazy, blurred, polyMask, masked, silhouette } from './common.js';
import { person } from '../chars_L2.js';

export function makeLoc(url, cfg) {
  const I = { plate: img(url) };
  const A = lazy([I.plate], () => { const b3 = blurred(I.plate, 3), b6 = blurred(I.plate, 6), fg = {}, fg3 = {}, fg6 = {};
    for (const [k, P] of Object.entries(cfg.fg || {})) { const m = polyMask(typeof P[0][0] === 'number' ? [P] : P); fg[k] = masked(I.plate, m); fg3[k] = masked(b3, m); fg6[k] = masked(b6, m); }
    return { plate: I.plate, b3, b6, fg, fg3, fg6 }; });
  const fsAt = y => cfg.fsK * (y - cfg.horizon);
  function draw(ctx, v, t, T, o = {}) {
    const a = A(); if (!a) return {};
    if (!o.solo) plate(ctx, o.blur >= 6 ? a.b6 : o.blur ? a.b3 : a.plate, v);
    if (!o.solo && o.under) o.under(ctx, v);
    const res = {}, cast = (o.cast || []).filter(Boolean).slice().sort((p, q) => (p.z ?? p.at[1]) - (q.z ?? q.at[1]));
    const one = c => { const opt = { light: cfg.light, warm: cfg.warm, shadow: (c.pin || 'feet') === 'feet', fs: fsAt(c.fsY ?? c.at[1]) * (c.fsMul || 1), ...c };
      if (c.sil && !o.solo) silhouette(ctx, x => { res[c.id] = person(x, v, t, T, { ...opt, shadow: false }); }, c.sil.col || '#120c16', c.sil.rim || null);
      else res[c.id] = person(ctx, v, t, T, opt);
      if (c.after) c.after(ctx, res[c.id]); };
    // слои: герои без front -> маски по порядку; герой с front: '<маска>' — сразу после этой маски (между слоями), front: true — после всех
    cast.filter(c => !c.front).forEach(one);
    const set = o.blur >= 6 ? a.fg6 : o.blur ? a.fg3 : a.fg;
    for (const k of (o.fg ?? Object.keys(set))) { if (!o.solo && set[k]) plate(ctx, set[k], v); cast.filter(c => c.front === k).forEach(one); }
    if (!o.solo && o.top) o.top(ctx, v, res);                             // вещи на столешнице (поверх маски стола, под кистями)
    // рука на столе (reach: 'L' | 'R' | 'LR'): герой за столом перерисовывается в полосе от кромки стола (reachY) до кисти — предплечье и кисть поверх столешницы
    for (const c of cast.filter(c => c.reach && res[c.id])) { const r = res[c.id], y0 = toS(v, [0, c.reachY ?? cfg.reachY])[1], w = 46 * r.s;
      ctx.save(); ctx.beginPath(); for (const hp of [c.reach.includes('L') ? r.hl : null, c.reach.includes('R') ? r.hr : null].filter(Boolean)) if (hp[1] > y0) ctx.rect(hp[0] - w, y0 - 2, 2 * w, hp[1] - y0 + 40 * r.s);
      ctx.clip(); person(ctx, v, t, T, { light: cfg.light, warm: cfg.warm, fs: fsAt(c.fsY ?? c.at[1]) * (c.fsMul || 1), ...c, shadow: false }); ctx.restore(); }
    cast.filter(c => c.front === true || (c.front && !(o.fg ?? Object.keys(set)).includes(c.front))).forEach(one);
    if (o.over) o.over(ctx, v, res);
    return res;
  }
  return { A, draw, fsAt, CFG: cfg, views: cfg.views };
}
// подпись-вещь на поверхности плейта (лист, табличка): прямоугольник в координатах плейта с текстом — рисуется в кадре v
export function onPlate(ctx, v, P, w, h, a, fn) { const S = toS(v, P); ctx.save(); ctx.translate(S[0], S[1]); ctx.rotate(a || 0); ctx.scale(v.k, v.k); fn(ctx, w, h); ctx.restore(); }
export { W, H, toS };
