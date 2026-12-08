// film/entries/ch10-14/film.js — сборка битов 10–14 L006 (планы 164–221, 11:32.7–15:49.8) отдельной главой: время главы = время фильма − 692.652.
//   node production/L006/film/tools/build_test.mjs production/L006/film/entries/ch10-14
//   node engine/tools/render.mjs production/L006/film/entries/ch10-14/out/film.html production/L006/film/out/ch10_14.mp4
//   --set only=170,171 — только эти планы (быстрые стиллы); --set lab=1 — номер плана в углу (листы)
import { SH } from '../../shots/b10_14_lib.js';
import { S as S10 } from '../../shots/b10.js';
import { S as S11 } from '../../shots/b11.js';
import { S as S12 } from '../../shots/b12.js';
import { S as S13 } from '../../shots/b13.js';
import { S as S14 } from '../../shots/b14.js';
import { NOW } from '../../words.js';

export const SHOTS = { ...S10, ...S11, ...S12, ...S13, ...S14 };
const LIST = Object.keys(SHOTS).map(Number).sort((a, b) => a - b), T0 = SH[LIST[0]].start, T1 = SH[LIST[LIST.length - 1]].end;
const look = { bloom: 0, dof: false, fogDensity: 0, vignette: 0, bg: 0x000000 };
export default {
  fps: 30, size: [1920, 1080], options: { only: '', lab: '' },
  setup(stage, opt) {
    const only = opt.only ? String(opt.only).split(',').map(Number) : null, lab = !!opt.lab && opt.lab !== '0';
    const scenes = LIST.filter(n => !only || only.includes(n)).map(n => { const s = SH[n];
      return { id: 's' + n, from: s.start - T0, to: s.end - T0, look, over: (t, f) => { const T = t + T0, c = f.ctx; NOW.T = T;
        c.save(); c.fillStyle = '#000'; c.fillRect(0, 0, 1920, 1080); SHOTS[n](c, T, s); c.restore();
        if (lab) { c.save(); c.font = '700 30px Arial'; c.fillStyle = 'rgba(0,0,0,.6)'; c.fillRect(0, 0, 130, 44); c.fillStyle = '#ffe9b8'; c.fillText('#' + n, 12, 32); c.restore(); } } }; });
    if (typeof window !== 'undefined') window.CUES = LIST.map(n => SH[n].start - T0);
    return { duration: T1 - T0, frames: Math.round((T1 - T0) * 30), scenes };
  },
};
