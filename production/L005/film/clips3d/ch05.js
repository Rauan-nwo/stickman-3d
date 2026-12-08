// clips3d/ch05.js — 3D-планы гл. 5 с нативной сценой (исполнитель гл. 5–9): ключ 'глава|начало текста' -> { scene, set, dur, from, setFn } (film/clips3d.js).
// Без импортов: этот файл читает и node (final.mjs). Время событий — из слов голоса (setFn: words.json, t0 — начало дубля на шкале фильма), секунд руками нет.
// rev — версия записи: поднимать при правке сцены (сбрасывает кэш кадров out/tmp/c3d/<план>).
const nz = w => String(w).toLowerCase().replace(/[’']/g, "").replace(/[^a-z0-9$%-]/g, "");
const wAt = (words, t0, w, k = 1) => { let n = 0; for (const q of words) if (q.s >= t0 - .02 && nz(q.w) === nz(w) && ++n === k) return +(q.s - t0).toFixed(3); throw new Error("clips3d: нет слова " + w); };
export default {
  // #172 хранилище, проход (vault/aisle): только Банкер (who=bunker), стоит у стопки; на «paper» хлопает по стопке (delight), рывок на «Hunts»
  "5|On paper, the Hunts' pile was worth": { scene: 'vault', set: { shot: 'aisle', who: 'bunker', rev: 3 }, dur: true, from: 0,
    setFn: ({ words, t0 }) => { const p = wAt(words, t0, 'paper'); const sn = wAt(words, t0, 'Hunts'); return { tWalk0: -9, tWalk1: -8, tStop: +(sn - .1).toFixed(3), tPat: p, snap: sn }; } },
};
