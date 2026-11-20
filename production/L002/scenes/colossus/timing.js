// timing.js — время событий 3D-плана из тайминга фильма (production/L002/animatic/timing.json + words.json), а не руками.
// План ищется по ключу 'глава|начало текста плана' (как в film/clips3d и keys.js: номера планов меняются при перетайминге).
// Время отсчитывается от ПЕРВОГО КАДРА клипа: фильм вклеивает кадры сцены с кадра ceil(start·30) (clips3d.js frame0),
// поэтому событие на слове = start + ev.t − frame0/30 (поправка меньше кадра).
//   const T = clipTimes('0|Today, they rent');  T.dur, T.snap, T.ev[i], T.word('rent')
import TIMING from '../../animatic/timing.json';
import WORDS from '../../animatic/words.json';

const FPS = 30;
const norm = w => String(w).toLowerCase().replace(/[^a-z0-9'$%-]/g, '');
export function planOf(key) {
  const i = key.indexOf('|'), ch = +key.slice(0, i), pre = key.slice(i + 1);
  const m = TIMING.shots.filter(s => s.ch === ch && s.text.startsWith(pre));
  if (m.length !== 1) throw new Error(`colossus/timing: ключ «${key}» нашёл ${m.length} планов`);
  return m[0];
}
export function clipTimes(key) {
  const s = planOf(key), f0 = Math.ceil(s.start * FPS - 1e-6), N = Math.ceil(s.end * FPS - 1e-6) - f0, off = s.start - f0 / FPS;
  const words = WORDS.words.filter(w => w.s >= s.start - 1e-3 && w.s < s.end).map(w => ({ w: norm(w.w), t: w.s - f0 / FPS }));
  return {
    n: s.n, key, N, dur: N / FPS, off,
    snap: s.snap != null ? s.snap + off : null,
    ev: (s.ev || []).map(e => e.t + off),
    // время слова плана (первое вхождение); нет слова — ошибка (иначе событие тихо уедет)
    word(w) { const q = words.find(x => x.w === norm(w)); if (!q) throw new Error(`colossus/timing: в плане #${s.n} нет слова «${w}»`); return q.t; },
    words,
  };
}
