// clips3d/ch14.js — 3D-планы гл. 14 (исполнитель гл. 10–14): ключ 'глава|начало текста' -> { scene, set, dur, from, setFn } (film/clips3d.js, final.mjs).
// Ложка под лампой — круг хука (scenes/spoon): #370 «really do?» — `hook` (ложка, вспышка лампы на «really», рывок на «do»),
// #382 «Tell me in the comments.» — `finale` (медленный отъезд, без вспышки; ярлык «COMMENTS ↓» — OVER в shots/ch14.js),
// #383 немой финал — `finale` (одна ложка в луче, свет медленно гаснет, tOut). Время — из слов голоса (words.json), секунд руками нет,
// кроме немого #383 (доля плана). Без импортов из engine: файл читает node (final.mjs, check.mjs).
const norm = w => String(w).toLowerCase().replace(/[’']/g, "'").replace(/[^a-z0-9'$%-]/g, '');
const wt = (words, w, t0) => { const q = words.find(x => x.s >= t0 - .05 && norm(x.w) === norm(w)); if (!q) throw new Error(`clips3d/ch14: нет слова «${w}»`); return q.s - t0; };
// tStop 6.5 — темп камеры, не событие: путь отъезда сцены рассчитан на 5 с, дубль 3.4 с — с tStop > длины дубля камера проходит ~половину пути
//   (медленный отъезд, ложка в конце не теряется в темноте)
// ревью ведущего: финал — ложка читается, сильный последний кадр: камера медленнее (tStop 9 — проходит ~треть пути отъезда), свет гаснет не до черноты:
//   tOut за 0.6 с до конца дубля (к последнему кадру лампа ~45 %)
const FIN = ({ words, t0 }) => { const q = words.filter(x => x.s >= t0 - .05); const end = wt(words, 'comments', t0) + 3.0; return { tOut: (end - .3).toFixed(3), tStop: '9' }; /* свет только начинает гаснуть: ложка читается до последнего кадра */ };
export default {
  // #375 «behind them?» (шаблон T-object заменён нативным 3D, ревью ведущего): хранилище с ПУСТЫМИ стеллажами (поддоны без слитков), свет приглушён, счётчик «0 ?»
  '14|behind them?': { scene: 'vault', set: { shot: 'aisle', heroes: 0, empty: 1, lights: .6, c0: 0, c1: 0, label: '?', rev: 1 }, dur: true, from: 0, setFn: ({ words, t0 }) => ({ tStop: (wt(words, 'behind', t0) + .5).toFixed(3), snap: (wt(words, 'behind', t0) + .55).toFixed(3) }) },
  '14|really do?': { scene: 'spoon', set: { shot: 'hook', obj: 'spoon', rev: 11 }, dur: true, from: 0,
    setFn: ({ words, t0 }) => ({ tFlash: (wt(words, 'really', t0) + .04).toFixed(3), tStop: (wt(words, 'do', t0) - .04).toFixed(3), snap: (wt(words, 'do', t0) + .06).toFixed(3) }) },
  // #382 + #383 — один дубль finale (group): отъезд идёт непрерывно через склейку; свет гаснет через 1.55 с после «comments» (≈ 0.55 с в #383)
  '14|Tell me in the comments.': { scene: 'spoon', set: { shot: 'finale', tFlash: -1, rev: 14 }, group: 'spoonEnd', setFn: FIN },
  '14|— (без голоса)': { scene: 'spoon', set: { shot: 'finale', tFlash: -1, rev: 14 }, group: 'spoonEnd', setFn: FIN },
};
