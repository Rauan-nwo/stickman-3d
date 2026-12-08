// timing.js — время 3D-плана L005 из тайминга фильма (production/L005/animatic/timing.json + words.json), как L004 scenes/timing.js.
// Только ЧТЕНИЕ аниматика: план ищется по ключу 'глава|начало текста плана' (номера планов меняются при перетайминге).
// Время отсчитывается от ПЕРВОГО КАДРА клипа (фильм вклеивает кадры сцены с кадра ceil(start·30)): событие на слове = start + ev.t − frame0/30.
//   const T = clipTimes('0|What if you tried');  T.dur, T.snap, T.ev[i], T.word('buy')
// Сцены зовут не clipTimes, а times() из kit5.js: --set key=… берёт отсюда, без key — параметры --set / значения по умолчанию.
import TIMING from '../animatic/timing.json';
import WORDS from '../animatic/words.json';

const FPS = 30;
const norm = w => String(w).toLowerCase().replace(/[’']/g, "'").replace(/[^a-z0-9'$%-]/g, '');
export function planOf(key) {
  const i = key.indexOf('|'), ch = +key.slice(0, i), pre = key.slice(i + 1);
  const m = TIMING.shots.filter(s => s.ch === ch && String(s.text).startsWith(pre));
  if (m.length !== 1) throw new Error(`L005 scenes/timing: ключ «${key}» нашёл ${m.length} планов`);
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
    word(w) { const q = words.find(x => x.w === norm(w)); if (!q) throw new Error(`L005 scenes/timing: в плане #${s.n} нет слова «${w}»`); return q.t; },
    words,
  };
}
