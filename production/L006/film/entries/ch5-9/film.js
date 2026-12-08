// entries/ch5-9/film.js — сборка битов 5–9 L006 (6:34.9–11:32.7, планы №95–163), исполнитель битов 5–9.
//   node production/L006/film/tools/build_test.mjs production/L006/film/entries/ch5-9
//   node engine/tools/render.mjs production/L006/film/entries/ch5-9/out/film.html production/L006/film/out/ch5_9.mp4
//   --set only=95,96   — только эти планы (быстрые стиллы); --set lab=1 — номер плана в углу (листы)
// Время сборки 0 = 6:34.9 фильма (T0). Планы рисуют сами (shots/b05…b09.js): x = { t, T, d }.
import { SHOTS as S5 } from '../../shots/b05.js';
import { SHOTS as S6 } from '../../shots/b06.js';
import { SHOTS as S7 } from '../../shots/b07.js';
import { SHOTS as S8 } from '../../shots/b08.js';
import { SHOTS as S9 } from '../../shots/b09.js';
import { NOW } from '../../words.js';

export const T0 = 394.9, T1 = 692.7;
const ALL = [...S5, ...S6, ...S7, ...S8, ...S9];
const look = { bloom: 0, dof: false, fogDensity: 0, vignette: 0, bg: 0x000000 };
export default {
  fps: 30, size: [1920, 1080], options: { only: '', lab: '' },
  setup(stage, opt) {
    const only = opt.only ? new Set(String(opt.only).split(',').map(Number)) : null, list = only ? ALL.filter(s => only.has(s.n)) : ALL;
    const sc = []; let T = 0;
    for (const s of list) { const from = only ? T : s.a - T0, to = only ? T + (s.b - s.a) : s.b - T0, d = s.b - s.a;
      sc.push({ id: 'S' + s.n, from, to, look, over: (t, f) => { const ctx = f.ctx, lt = Math.min(d - 1e-4, Math.max(0, t - from)), x = { t: lt, T: s.a + lt, d, n: s.n };
        NOW.T = x.T; ctx.save(); ctx.fillStyle = '#000'; ctx.fillRect(0, 0, 1920, 1080);
        try { s.draw(ctx, x); } catch (e) { ctx.restore(); ctx.save(); ctx.fillStyle = '#f0f'; ctx.fillRect(0, 0, 1920, 1080); ctx.fillStyle = '#000'; ctx.font = '40px Arial'; ctx.fillText(`#${s.n}: ${e.message}`.slice(0, 90), 40, 540); console.error(s.n, e); }
        ctx.restore();
        if (opt.lab === '1') { ctx.save(); ctx.font = 'bold 34px Arial'; ctx.fillStyle = 'rgba(0,0,0,.7)'; ctx.fillRect(0, 0, 330, 50); ctx.fillStyle = '#ffe9b8'; ctx.fillText(`#${s.n} ${(x.T / 60 | 0)}:${(x.T % 60).toFixed(1).padStart(4, '0')}`, 10, 36); ctx.restore(); } } });
      T = to; }
    if (typeof window !== 'undefined') window.CUES = sc.map(s => s.from).slice(1);
    return { duration: T, frames: Math.round(T * 30), scenes: sc };
  },
};
