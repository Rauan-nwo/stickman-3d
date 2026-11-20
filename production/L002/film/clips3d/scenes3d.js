// film/clips3d/scenes3d.js — нативные 3D-планы L002 (3D-агент): машинный зал Colossus (scenes/colossus) и пролёт над Мемфисом
// (scenes/memphis). Формат записи — film/clips3d.js: ключ 'глава|начало текста плана' -> { scene, set, dur: true, from }.
// Без импортов: этот файл читает и node (final.mjs).
// Время событий (ev, snap, слова) каждая сцена берёт сама из animatic/timing.json + words.json по тому же плану (scenes/colossus/
// timing.js) — final.mjs собирает сцену заново при каждом запуске, поэтому перетайминг подхватывается без правок здесь.
// setFn кладёт в параметры начало плана на шкале фильма (сцена его не читает): план сдвинулся — кэш кадров out/tmp/c3d/<план>
// пересчитается (meta.json иначе совпал бы при той же длине).
// Подключение: в clips3d.js —  import s3d from './clips3d/scenes3d.js';  и добавить s3d в Object.assign(...) (или разнести
// записи по clips3d/chNN.js владельцам глав — ключи те же).
const tl = ({ t0 }) => ({ tl: t0.toFixed(3) });
const colossus = set => ({ scene: 'colossus', set, dur: true, from: 0, setFn: tl });
export const byChapter = {
  0: {
    '0|Today, they rent his computers.': colossus({ shot: 'leased', v: 'leased' }),        // проезд вдоль стоек; на «rent» ближняя табличка -> LEASED
  },
  2: {
    '2|And to make Grok smarter': colossus({ shot: 'dark', v: 'first' }),                 // тёмный цех; на «machine» загорается первый ряд
    '2|switched on in a hundred': colossus({ shot: 'dark', v: 'days' }),                  // ряды по очереди + табло DAY 1 … DAY 122 на «days»
  },
  5: {
    '5|Follow the money to Memphis': { scene: 'memphis', set: {}, dur: true, from: 0, setFn: tl },   // пролёт к заводу; MEMPHIS, TN — подпись ядра
    '5|Inside: Nvidia chips': colossus({ shot: 'thousands', v: 'on', rev: 2 }),   // rev 2: плавная волна + мягкий рывок; смена rev сбрасывает кэш кадров                   // на «thousands» дальние ряды загораются
    '5|Its co-founder Jensen Huang': colossus({ shot: 'jensen' }),                        // Дженсен с планшетом; на «stepped» снимает бейдж CEO; подпись — ядра
    '5|So there it was. Musk': colossus({ shot: 'pullback', rev: 2 }),   // rev — версия пути (2: плавный отъезд без «пилы»); смена rev сбрасывает кэш кадров                            // отъезд от стойки на весь зал; рывок на «machine»
  },
  6: {
    '6|Anthropic got all of Colossus 1': colossus({ shot: 'leased', v: 'all' }),          // на «all» все таблички LEASED -> ANTHROPIC
  },
  7: {
    '7|The AI he called misanthropic': colossus({ shot: 'leased', v: 'claude' }),         // на «runs» табло CLAUDE; на «rent» щёлкает счётчик
    '7|The other built the machine': colossus({ shot: 'thousands', v: 'off' }),           // на «fill» у дальних стоек гаснет свет
  },
};
export default Object.assign({}, ...Object.values(byChapter));
