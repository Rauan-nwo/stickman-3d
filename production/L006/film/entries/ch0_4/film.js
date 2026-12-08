// film/entries/ch0_4/film.js — сборка битов 0–4 L006 (планы 1–94 по animatic/timing.json), без звука.
//   node production/L006/film/tools/build_test.mjs production/L006/film/entries/ch0_4
//   node engine/tools/render.mjs production/L006/film/entries/ch0_4/out/film.html production/L006/film/out/ch0_4.mp4
// Кадр k фильма = секунда T = k/30 (шкала фильма; глава начинается с 0). --set from=<сек> --set to=<сек> — кусок для проверки.
import TM from '../../../animatic/timing.json';
import { SHOTS as S0 } from '../../shots/b00.js';
import { SHOTS as S1 } from '../../shots/b01.js';
import { SHOTS as S2 } from '../../shots/b02.js';
import { SHOTS as S3 } from '../../shots/b03.js';
import { SHOTS as S4 } from '../../shots/b04.js';
const SHOTS = { ...S0, ...S1, ...S2, ...S3, ...S4 };
const look = { bloom: 0, dof: false, fogDensity: 0, vignette: 0, bg: 0x000000 };
const list = TM.shots.filter(s => s.beat <= 4);
export default {
  fps: 30, size: [1920, 1080], options: { from: '', to: '' },
  setup(stage, opt) {
    const a = opt.from ? +opt.from : 0, b = opt.to ? +opt.to : list[list.length - 1].end;
    const sc = list.filter(s => s.end > a && s.start < b).map(s => ({ id: 'n' + s.n, from: Math.max(0, s.start - a), to: Math.min(b, s.end) - a, look,
      over: (t, f) => { const T = t + a, c = f.ctx; c.save(); c.fillStyle = '#000'; c.fillRect(0, 0, 1920, 1080);
        const fn = SHOTS[s.n]; if (fn) fn(c, T, s); else { c.fillStyle = '#400'; c.fillRect(0, 0, 1920, 1080); c.fillStyle = '#fff'; c.font = '60px Arial'; c.fillText('NO SHOT ' + s.n, 100, 200); }
        c.restore(); } }));
    if (typeof window !== 'undefined') window.CUES = sc.map(x => x.from).slice(1);
    return { duration: b - a, frames: Math.round((b - a) * 30), scenes: sc };
  },
};
