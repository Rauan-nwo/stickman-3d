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
    '2|And to make Grok smarter': colossus({ shot: 'dark', v: 'first', rev: 2 }),         // rev 2 (ревью 1): пустой цех, стоит один ряд; на «machine» он загорается
    '2|switched on in a hundred': colossus({ shot: 'dark', v: 'days', rev: 2 }),          // rev 2: камера над рядами прохода 4.6, табло на подвесах к балке; DAY 1 … DAY 122 на «days»
  },
  5: {
    '5|Follow the money to Memphis': { scene: 'memphis', set: { rev: 3 }, dur: true, from: 0, setFn: tl },   // rev 3 (ревью 3: даунтаун с пирамидой и мост за рекой — одна панорама с L15); rev 2 (ревью 2, R7): 3D-пролёт над сеткой улиц к заводу на краю города; MEMPHIS, TN — подпись ядра
    '5|Inside: Nvidia chips': colossus({ shot: 'thousands', v: 'on', rev: 4 }),   // rev 4 (ревью 2): тёмная половина прохода с модуля 2, на «thousands» волна от камеры к горизонту + плейт
      // rev 3 (ревью 1): камера внутри зала, дальние ряды загораются видимой волной вглубь   // rev 2: плавная волна + мягкий рывок; смена rev сбрасывает кэш кадров                   // на «thousands» дальние ряды загораются
    '5|Its co-founder Jensen Huang': colossus({ shot: 'jensen', rev: 2 }),   // rev 2 (ревью 2): кисти обхватывают край планшета и бейджа (пальцы на лицевой стороне)
                           // Дженсен с планшетом; на «stepped» снимает бейдж CEO; подпись — ядра
    '5|So there it was. Musk': colossus({ shot: 'pullback', rev: 4 }),   // rev 4 (ревью 2): путь d по оси прохода (без колонны у края), в начале горит одна стойка; взгляд ниже — лампа над камерой не входит в кадр
      // rev 3 (ревью 1): одна стойка горит ярче, зал загорается волной; отъезд вверх над рядами на весь зал   // rev — версия пути (2: плавный отъезд без «пилы»); смена rev сбрасывает кэш кадров                            // отъезд от стойки на весь зал; рывок на «machine»
  },
  6: {
    '6|Anthropic got all of Colossus 1': colossus({ shot: 'leased', v: 'all', rev: 2 }),  // rev 2: таблички на дверях стоек, на «all» все разом перекидываются LEASED -> ANTHROPIC
  },
  7: {
    '7|The AI he called misanthropic': colossus({ shot: 'leased', v: 'claude', rev: 3 }),   // rev 3 (ревью 2): ворота HALL 1 с турникетом, счётчик на стойке ворот, щелчок к «rent»; табло только за воротами
    // rev 2: табло CLAUDE на дверях стоек; крупный счётчик у входа щёлкает на «rent»
    '7|The other built the machine': colossus({ shot: 'thousands', v: 'off', rev: 3 }),   // rev 3 (ревью 2): камера над стойками, с ~f40 дальние ряды гаснут волной к камере
      // rev 2: на «fill» дальняя половина зала гаснет волной (огни, бра, лампы)
  },
};
export default Object.assign({}, ...Object.values(byChapter));
