// film/entries/test/film.js — проверочная сборка каркаса L006: (1) все локации с тремя главными героями по 1 с (расстановки staging/extras.js);
// (2) 2,5D: у четырёх ключевых мест (гараж, кабинка, офис над пиццерией, офис PayPal) — по 4 движения камеры по 2 с (слои на своих глубинах).
//   node production/L006/film/tools/build_test.mjs production/L006/film/entries/test
//   node engine/tools/render.mjs production/L006/film/entries/test/out/film.html production/L006/film/out/test/sheet.jpg --sheet 1
//   --set only=25d | flat   --set trust=1 (красное = дыра/край плейта: так быть не должно)   --set ends=1 (кадр начала и конца каждого движения)
// window.__probe25(имя, движение, [u…]) -> число красных пикселей (дыр) по кадрам — проверка пределов движений.
import { BY_NAME } from '../../staging/locs.js';
import { RECIPES, RECIPE_LIST, drawRecipe } from '../../staging/extras.js';

const KEY = ['garage', 'dennys_booth', 'pizza_office', 'paypal_office'], MOVES = ['pushIn', 'travelR', 'craneDown', 'orbitR'], D1 = 1, D2 = 2;
const look = { bloom: 0, dof: false, fogDensity: 0, vignette: 0, bg: 0x000000 };
const tag = (ctx, s) => { ctx.font = '700 26px Arial'; ctx.fillStyle = 'rgba(0,0,0,.6)'; ctx.fillRect(0, 1040, ctx.measureText(s).width + 24, 40); ctx.fillStyle = '#ffe9b8'; ctx.fillText(s, 12, 1068); };
function frame25(ctx, name, mv, u, t, trust) { const M = BY_NAME[name], c3 = M.L.move(mv, u), o = RECIPES[name](M, c3, t); M.draw(ctx, c3, t, t, { ...o, trust }); }
export default {
  fps: 30, size: [1920, 1080], options: { only: '', trust: '', ends: '' },
  setup(stage, opt) {
    const sc = []; let T = 0; const trust = !!opt.trust && opt.trust !== '0', ends = !!opt.ends && opt.ends !== '0';
    if (opt.only !== '25d' && !ends) for (const n of RECIPE_LIST) { const t0 = T; sc.push({ id: n, from: t0, to: t0 + D1, look, over: (t, f) => { f.ctx.save(); drawRecipe(f.ctx, n, t - t0 + 1); f.ctx.restore(); tag(f.ctx, n); } }); T += D1; }
    if (opt.only !== 'flat') for (const n of KEY) for (const mv of MOVES) { const t0 = T, d = ends ? 2 / 30 : D2;
      sc.push({ id: n + mv, from: t0, to: t0 + d, look, over: (t, f) => { const u = ends ? (t - t0 < 1 / 30 ? 0 : 1) : (t - t0) / D2; f.ctx.save(); frame25(f.ctx, n, mv, u, t, trust); f.ctx.restore(); tag(f.ctx, `2,5D ${n} · ${mv}${ends ? (u ? ' конец' : ' начало') : ''}`); } }); T += d; }
    if (typeof window !== 'undefined') {
      const cv = document.createElement('canvas'); cv.width = 1920; cv.height = 1080; const cx = cv.getContext('2d', { willReadFrequently: true });
      window.__probe25 = (name, mv, us = [0, .5, 1], margin = 24) => { const M = BY_NAME[name]; if (!M.L.rig.ready()) return null;
        return us.map(u => { const c3 = M.L.move(mv, u, { ease: false }), wide = { ...c3, view: { ...c3.view, k: c3.view.k * (1 - 2 * margin / 1920) } };
          cx.setTransform(1, 0, 0, 1, 0, 0); cx.clearRect(0, 0, 1920, 1080); M.draw(cx, wide, 0, 0, { trust: true });
          const d = cx.getImageData(0, 0, 1920, 1080).data; let n = 0; for (let p = 0; p < d.length; p += 4) if (d[p] > 240 && d[p + 1] < 12 && d[p + 2] < 12) n++; return { red: n, scale: +M.L.rig.maxScale(c3).toFixed(3) }; }); };
      window.__KEY25 = KEY; window.__MOVES25 = Object.fromEntries(KEY.map(n => [n, Object.keys(BY_NAME[n].L.moves)]));
    }
    return { duration: T, frames: Math.round(T * 30), scenes: sc };
  },
};
