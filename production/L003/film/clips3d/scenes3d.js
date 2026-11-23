// film/clips3d/scenes3d.js — нативные 3D-планы L003 (3D-агент). Формат — film/clips3d.js: ключ 'глава|начало текста плана' ->
// { scene, set, dur: true, from, setFn }. Сцены — production/L003/scenes/<scene> (final.mjs: без dir — папка L003/scenes):
//   racks  — зал стоек L002 Colossus (импорт L002/scenes/colossus/hall.js), hq_no2 — коридор штаба L001 hq_corridor (ассеты L001),
//   belt   — конвейер L001 conveyor (плита и лента; груз L003). Время событий сцены берут сами из animatic/timing.json + words.json
//   по тому же ключу (scenes/timing.js) — перетайминг подхватывается без правок здесь.
// setFn кладёт начало плана на шкале фильма: план сдвинулся — кэш кадров out/tmp/c3d/<план> пересчитается.
// rev — версия сцены: менять при любой правке сцены (сбрасывает кэш кадров).
// Без импортов: этот файл читает и node (final.mjs).
const tl = ({ t0 }) => ({ tl: t0.toFixed(3) });
const scene = (name, set) => ({ scene: name, set, dur: true, from: 0, setFn: tl });
export const byChapter = {
  2: {
    '2|Today, analysts say roughly eight': scene('racks', { rev: 3 }),            // #88 проезд по проходу; на «eight» 8 рядов из 10 загораются
  },
  3: {
    '3|No chief operating officer': scene('hq_no2', { rev: 1 }),                  // #97 на «officer» падает табличка COO; на «two» открывается дверь No. 2
  },
  5: {
    '5|Those chips were designed': scene('belt', { shot: 'chips', rev: 4 }),     // #174 штампы DESIGNED/ORDERED/SOLD, на «Jensen» — J.H.
  },
  8: {
    '8|Nvidia will keep making money': scene('belt', { shot: 'cash', rev: 1 }),  // #241 тележки с деньгами; на «years» табло 2026 · 2027 · 2028
  },
};
export default Object.assign({}, ...Object.values(byChapter));
