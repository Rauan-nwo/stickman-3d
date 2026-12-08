// clips3d/ch09.js — 3D-планы гл. 9 (исполнитель гл. 5–9).
// Без импортов: этот файл читает и node (final.mjs). Время событий — из слов голоса (setFn: words.json, t0 — начало дубля на шкале фильма), секунд руками нет.
// rev — версия записи: поднимать при правке сцены (сбрасывает кэш кадров out/tmp/c3d/<план>).
const nz = w => String(w).toLowerCase().replace(/[’']/g, "").replace(/[^a-z0-9$%-]/g, "");
const wAt = (words, t0, w, k = 1) => { let n = 0; for (const q of words) if (q.s >= t0 - .02 && nz(q.w) === nz(w) && ++n === k) return +(q.s - t0).toFixed(3); throw new Error("clips3d: нет слова " + w); };
// #295 + #296 одним дублем (group): тот же зал, что в хуке, проезд с другой стороны (comex/crash, табло уже 10.80 и −50%), паника;
//   стоп камеры на «beginning», рывок на «day» (#296). Вспышка-отсылка к хуку на «beginning» — OVER главы (shots/ch09.js).
const crash = ({ words, t0 }) => { const b = wAt(words, t0, 'beginning'); return { tp0: -1, tp1: -1, tMsg: -1, tPapers: +(b * .35).toFixed(3), tStop: b, snap: wAt(words, t0, 'day') }; };
export default {
  '9|Remember that trading floor': { scene: 'comex', set: { shot: 'crash', restAll: 1, bz: -18, near: 0, tPapers: 99, rev: 5 }, group: 'crash', from: 0, setFn: crash },
  '9|This is that day.': { scene: 'comex', set: { shot: 'crash', restAll: 1, bz: -18, near: 0, tPapers: 99, rev: 5 }, group: 'crash', from: 0, setFn: crash },
};
