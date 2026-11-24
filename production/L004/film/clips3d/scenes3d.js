// film/clips3d/scenes3d.js — нативные 3D-планы L004 (3D-агент). Формат — film/clips3d.js: ключ 'глава|начало текста плана' ->
// { scene, set, dur: true, from, setFn }. Сцены — production/L004/scenes/<scene> (final.mjs: без dir — папка L004/scenes):
//   racks — зал стоек L002 Colossus (импорт L002/scenes/colossus/hall.js + plate_far.jpg), слои дверей и табло — L004;
//   belt  — конвейер L001 conveyor (плита plate_lab_v2 и лента, как L003 belt); груз и табло — L004.
// Время событий сцены берут сами из animatic/timing.json + words.json по тому же ключу (scenes/timing.js) — перетайминг
// подхватывается без правок здесь. Надписи (табло, стикеры, печать на чипах) рисует сама сцена — ядро ярлыки не рисует.
// setFn кладёт начало плана на шкале фильма: план сдвинулся — кэш кадров out/tmp/c3d/<план> пересчитается.
// rev — версия сцены: менять при любой правке сцены (сбрасывает кэш кадров).
// Без импортов: этот файл читает и node (final.mjs).
const tl = ({ t0 }) => ({ tl: t0.toFixed(3) });
const scene = (name, set) => ({ scene: name, set, dur: true, from: 0, setFn: tl });
export const byChapter = {
  1: {
    '1|For thirty years': scene('belt', { shot: 'pcs', rev: 1 }),                       // #42 бежевые ПК с INTEL INSIDE; на «thirty» табло 1 → 30 YEARS
  },
  3: {
    '3|A graphics chip does exactly': scene('racks', { shot: 'gpu', rev: 1 }),          // #102 на «exactly» все видеокарты разом зелёным + GPU = MILLIONS AT ONCE
  },
  4: {
    '4|It finally shipped in volume': scene('belt', { shot: 'chips10', rev: 1 }),       // #133 чипы 10 NM; на «finally» лента трогается, ICE LAKE ·; на «2019» LATE 2019
  },
  8: {
    '8|AI gets a new trick': scene('racks', { shot: 'agents', rev: 1 }),                // #247 на «agents» табло AI AGENTS, волна огней вглубь
    '8|And agents need lots of ordinary': scene('racks', { shot: 'cpu', rev: 1 }),      // #249 стойка крупно; на «processors» ряды CPU сине-белым
    '8|The kind Intel makes': scene('belt', { shot: 'intelcpu', rev: 1 }),              // #250 на «Intel» на крышках чипов проступает INTEL CPU
  },
  9: {
    '9|AI data centers are eating': scene('racks', { shot: 'memory', rev: 1 }),         // #278 на «eating» стойки AI втягивают плашки MEMORY
  },
};
export default Object.assign({}, ...Object.values(byChapter));
