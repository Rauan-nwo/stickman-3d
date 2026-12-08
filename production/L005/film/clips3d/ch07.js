// clips3d/ch07.js — 3D-планы гл. 7 (исполнитель гл. 5–9).
// Без импортов: этот файл читает и node (final.mjs). Время событий — из слов голоса (setFn: words.json, t0 — начало дубля на шкале фильма), секунд руками нет.
// rev — версия записи: поднимать при правке сцены (сбрасывает кэш кадров out/tmp/c3d/<план>).
const nz = w => String(w).toLowerCase().replace(/[’']/g, "").replace(/[^a-z0-9$%-]/g, "");
const wAt = (words, t0, w, k = 1) => { let n = 0; for (const q of words) if (q.s >= t0 - .02 && nz(q.w) === nz(w) && ++n === k) return +(q.s - t0).toFixed(3); throw new Error("clips3d: нет слова " + w); };
export default {
  // #217 пустой проход хранилища (vault/aisle, heroes=0): проезд → стоп, на «metal» лампы «гудят» (один плавный провал света) и рывок
  '7|Nobody asks for the metal.': { scene: 'vault', set: { shot: 'aisle', heroes: 0, rev: 1 }, dur: true, from: 0,
    setFn: ({ words, t0 }) => { const m = wAt(words, t0, 'metal'); return { tStop: +(m - .12).toFixed(3), hum: m, snap: m }; } },
};
