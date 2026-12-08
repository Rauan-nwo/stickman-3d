// clips3d/ch00.js — 3D-планы гл. 0 с нативной сценой (production/L005/scenes/*): ключ 'глава|начало текста' -> { scene, set, dur | from, setFn } (film/clips3d.js, final.mjs).
// Время событий — из слов голоса (setFn: words.json, t0 — кадр 0 дубля на шкале фильма), секунд руками нет; rev — версия (сброс кэша кадров).
// Здесь же помощники для clips3d/ch01–ch04 (импортируют отсюда). Без импортов из engine: файл читает node (final.mjs, check.mjs).
const norm = w => String(w).toLowerCase().replace(/[’']/g, "'").replace(/[^a-z0-9'$%-]/g, '');
// первое слово w (после времени after, с) -> секунды фильма; нет — ошибка (иначе событие тихо уедет)
export const wf = (words, w, after) => { const q = words.find(x => x.s >= after - .05 && norm(x.w) === norm(w)); if (!q) throw new Error(`clips3d: нет слова «${w}» после ${after.toFixed(2)} с`); return q.s; };
// ev: { событие: 'слово' | ['слово', сдвиг с] } -> --set событие=время в дубле (слово ищется от начала плана t0 + from/30)
export const evs = (map, extra = {}) => ({ words, t0 }) => { const out = { ...extra }; for (const [k, v] of Object.entries(map)) { const [w, dt = 0] = Array.isArray(v) ? v : [v];
  out[k] = (wf(words, w, t0 + (map.__from || 0)) - t0 + dt).toFixed(3); } delete out.__from; return out; };
// дубль на весь план: длина = длине плана, события по словам плана
export const take = (scene, set, ev = {}, extra = {}) => ({ scene, set, dur: true, from: 0, setFn: evs(ev, extra) });

// #10, #12, #16 — один пролёт зала «туда» (comex hook, дубль 6.2 с): каждый план — свой отрезок пути (from, кадры дубля), без повтора кадров;
//   стоп и рывок пути — в отрезке #16 (рывок на «running»). События (табло SILVER, цена, строка, бумаги) — слова своих планов: t = слово − t0.
const hookSeg = (from, ev) => ({ scene: 'comex', set: { shot: 'hook', dur: '6.2', panic: '.75', rev: 2 }, dur: false, from,
  setFn: ({ words, t0 }) => { const f = w => (wf(words, w, 0) - t0).toFixed(3);
    return { tOn: f('floor'), tp0: f('falling'), tp1: f('half'), tMsg: f('day'), tPapers: f('running'), ...ev }; } });
export default {
  '0|What if you tried to buy': take('spoon', { shot: 'hook', obj: 'spoon', rev: 11 }, { tFlash: 'buy', tStop: 'to', snap: 'buy' }),   // #1 ложка под лампой; на «buy» вспышка лампы
  '0|Not a ring.': take('spoon', { shot: 'hook', obj: 'ring', rev: 11 }, { tFlash: 'ring', tStop: 'a', snap: 'ring' }),                             // #3 кольцо; крест ✗ RING — рукой маркером (OVER ch00.js)
  '0|Not a coin.': take('spoon', { shot: 'hook', obj: 'coin', rev: 11 }, { tFlash: 'coin', tStop: 'a', snap: 'coin' }),                             // #4 монета; ✗ COIN (OVER)
  '0|All of it.': take('spoon', { shot: 'all', rev: 11 }, { tAll: ['all', -.3], tStop: ['it', .45] }),                                // #5 на «All» монета уходит в гору слитков; ALL OF IT (OVER)
  '0|March twenty-seventh': hookSeg(0),                                                                                               // #10 пролёт: тикеты, толпа (MARCH 27, 1980 — подпись ядра)
  '0|The silver trading floor': hookSeg(95),                                                                                          // #12 на «floor» SILVER загорается
  '0|Brokers are running': hookSeg(147),                                                                                              // #16 бумаги взлетают на «running», стоп и рывок
  '0|how they piled up': take('vault', { shot: 'crane', c0: '200000000', c1: '200000000', rev: 2 }),   // счётчик = ярлыку ≈ 200,000,000 (ревью #28)                                                                     // #28 кран над стеллажами (масштаб); ярлык ≈ 200,000,000 OZ — OVER
};
