// clips3d/ch06.js — 3D-планы гл. 6 (передышка) с нативной сценой spoon (исполнитель гл. 5–9).
// Без импортов: этот файл читает и node (final.mjs). Время событий — из слов голоса (setFn: words.json, t0 — начало дубля на шкале фильма), секунд руками нет.
// rev — версия записи: поднимать при правке сцены (сбрасывает кэш кадров out/tmp/c3d/<план>).
const nz = w => String(w).toLowerCase().replace(/[’']/g, "").replace(/[^a-z0-9$%-]/g, "");
const wAt = (words, t0, w, k = 1) => { let n = 0; for (const q of words) if (q.s >= t0 - .02 && nz(q.w) === nz(w) && ++n === k) return +(q.s - t0).toFixed(3); throw new Error("clips3d: нет слова " + w); };
export default {
  // #194 ящик со столовым серебром (spoon/drawer): на «drawer» ящик выдвигается, на «spoons» ложки блестят, затем рука ведущего берёт одну ложку
  '6|MONEYMAN: Open the drawer with the': { scene: 'spoon', set: { shot: 'drawer', drawer: 'v2', rev: 12 }, dur: true, from: 0,
    setFn: ({ words, t0 }) => { const sp = wAt(words, t0, 'spoons'); return { tOpen: wAt(words, t0, 'drawer'), tGlint: sp, tTake: +(sp + .8).toFixed(3), tStop: +(sp + 1.5).toFixed(3) }; } },
  // #207 ведущий кладёт ложку обратно (spoon/put): на «didn't» ложка ложится в ящик, ящик задвигается
  "6|MONEYMAN: Because the Hunts didn't.": { scene: 'spoon', set: { shot: 'put', drawer: 'v2', rev: 12 }, dur: true, from: 0,
    setFn: ({ words, t0 }) => { const d = wAt(words, t0, "didn't"); return { tPut: d, tClose: +(d + .45).toFixed(3), tStop: +(d + 1.2).toFixed(3) }; } },
};
