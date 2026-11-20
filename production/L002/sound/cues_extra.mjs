// sound/cues_extra.mjs — добавочный звук L002 по планам (проход «звук везде, где есть действие»: замечание Рауана 2026-11-20
// «полный SFX… проверь все кадры по звуку, и где логически они должны быть»). Дополняет общие правила cues.mjs и постановку
// cues_manual.mjs, ничего не отключает. Сюда — то, что видно на картинке, но не ловится словарём событий: части события, которые
// ядро не успевает поставить в слот, шаблоны карточек и титров, повторы (каждый штамп, каждая закладка).
// Ключ плана — 'глава|начало текста' (как film/keys.js); 'глава|текст#N' — N-й план с таким текстом; 'глава|#title' — титр главы. Время звука:
//   w: 'слово' — момент слова голоса в плане (k — какое вхождение, 0 — первое; + dt), fb — доля плана, если слова нет;
//   p: N — время части N колонки «событие» (s.ev; + dt); f — доля плана (+ dt); t — секунды от начала плана.
// Остальные поля — как у любого звука листа: snd, gain, align ('onset'|'span'|'apex'|'end'), dur, pan, what.
export const EXTRA = [
  // ---------- гл. 0 ----------
  ['0|Today, they rent his compute', [{ p: 1, snd: 'tag.flip', what: 'табличка LEASED переворачивается на стойке' }]],
  ['0|And its own filing says', [{ p: 1, snd: 'whoosh.cut', align: 'apex', gain: -6, what: 'камера ныряет в цифру' }]],
  // ---------- гл. 2 ----------
  ['2|#title', [{ f: .35, snd: 'door.slam', gain: -4, pan: -.4, what: 'левая дверь на титре захлопывается' }, { f: .5, snd: 'door.slam', gain: -6, pan: .4, what: 'правая дверь захлопывается' }]],
  ['2|Under oath this year, he put', [.08, .2, .32, .44, .56].map((f, k) => ({ f, snd: 'wood.knock', gain: -4 - k, pan: (k % 2 ? .2 : -.2), what: `ноль ${k + 1} падает с чека со стуком` }))],
  ['2|So now there were two sets of exiles', [{ f: .05, snd: 'steps', align: 'span', dur: 1.1, gain: -8, what: 'сплит: Маск и Амодеи уходят с коробками' }, { f: .1, snd: 'box.lid', align: 'span', dur: .4, gain: -10, what: 'коробки в руках' }]],
  ['2|Two years later, one of Open', [{ f: .12, snd: 'box.lid', align: 'span', dur: .8, gain: -4, what: 'Дарио пакует коробку' }, { f: .45, snd: 'paper.handle', gain: -8, what: 'бумаги в коробку' }]],
  ["2|DANIELA: To what? DARIO: We'", [{ p: 0, snd: 'switch.click', what: 'Дарио щёлкает выключателем' }]],
  ["2|It didn't.", [{ f: .6, snd: 'crack', gain: -2, what: 'трещина за карточкой лопается обратно' }]],
  ['2|Fast, cheeky, and named afte', [{ p: 0, snd: 'ui.pop', what: 'на столе включается чёрный кубик Grok' }, { p: 1, snd: 'glint', gain: -6, what: 'на кубике проступают очки и ухмылка' }]],
  ['2|Musk said the goal was to "u', [{ w: 'universe', dt: .3, snd: 'glint', what: 'точка в конце превращается в звёздочку' }]],
  ['2|MUSK: Ninety-seven point fou', [{ p: 1, snd: 'tag.slap', what: 'над Маском — ценник' }, { f: .02, snd: 'phone.line', align: 'span', dur: .9, gain: -6, what: 'телефонная линия между окнами' }]],
  ['2|Not on the merits. He had si', [{ f: .08, snd: 'page.turn', gain: -4, what: 'листки календаря облетают' }, { f: .3, snd: 'page.turn', gain: -6, what: 'ещё листок' }, { f: .45, snd: 'page.turn', gain: -8, what: 'ещё листок' }]],
  // ---------- гл. 3 ----------
  ['3|#title', [{ f: .5, snd: 'hit.red', gain: -4, what: 'буквы титра краснеют' }]],
  ['3|If the reports are right, it', [{ f: .04, snd: 'punch.pad', align: 'span', dur: 2.0, gain: -4, what: 'боксёр бьёт по лапам тренера' }]],
  ['3|COACH: Then why is your shir', [{ p: 0, snd: 'tag.pop', gain: -6, what: 'видна бирка футболки наружу' }, { f: .62, snd: 'steps', align: 'span', dur: .6, gain: -6, what: 'тренер уходит с ринга' }, { f: .82, snd: 'box.set', gain: -6, what: 'лапы падают на пол' }]],
  ['3|Their AI, he said, "hates Wh', [{ f: .02, snd: 'printer', align: 'span', dur: 3.2, gain: -2, what: 'принтер ведущего печатает пост' }]],
  ['3|And then the line that would', [{ p: 0, snd: 'whoosh.cut', align: 'apex', gain: -8, what: 'камера едет к последней строке поста' }]],
  ['3|"This is misanthropic and ev', [{ w: 'evil', snd: 'hit.red', gain: -3, what: 'слово evil краснеет' }]],
  ['3|Fights over AI bias are real', [.15, .3, .45].map((dt, k) => ({ p: 1, dt, snd: 'stamp', gain: -2 - k, pan: [-.3, .3, .6][k], what: `штамп BIAS COMPLAINT на офис ${k + 2}` }))],
  ['3|DARIO: Do we answer him? DAN', [{ f: .6, snd: 'keyboard', align: 'span', dur: .8, gain: -8, what: 'Даниэла печатает на ноутбуке' }]],
  ['3|Businesses kept signing up f', [{ p: 0, dt: -.5, snd: 'map.route', align: 'span', dur: .7, gain: -2, what: 'линия графика уходит за верх доски' }]],
  // ---------- гл. 4 ----------
  ['4|#title', [{ f: .3, snd: 'shadow.swell', gain: -4, what: 'буквы-призраки' }]],
  ['4|SBF: Eventually.', [{ p: 0, dt: .25, snd: 'screens.on', gain: -6, what: 'все графики на мониторах зелёные' }]],
  ['4|CLERK: Please hold.#2', [{ p: 0, dt: .3, snd: 'steps', align: 'span', dur: .8, gain: -6, what: 'оператор снимает гарнитуру и уходит из окна' }]],
  // ---------- гл. 5 ----------
  ['5|Colossus was built to train ', [{ p: 0, snd: 'shadow.swell', what: 'на стене завода появляется силуэт кубика Grok' }]],
  ['5|Yes, that Nvidia.', [{ p: 0, snd: 'chip.glow', gain: -2, what: 'чип с зелёной полосой в слоте' }]],
  ["5|That's another story. We tol", [{ p: 0, snd: 'glint', what: 'в приоткрытом сейфе блестит латунный ключ' }]],
  ['5|Building a chatbot is expens', [{ p: 2, snd: 'meter.spin', align: 'span', dur: 1.1, gain: -4, what: 'справа счётчик крутится без остановки' }]],
  ['5|Every question you type wake', [{ f: .03, snd: 'keyboard', align: 'span', dur: .9, gain: -6, what: 'вопрос печатается в окне' }, { p: 2, snd: 'meter.spin', align: 'span', dur: .9, gain: -4, what: 'крутится счётчик' }]],
  ['5|You build the biggest stadiu', [{ p: 1, snd: 'steps', align: 'span', dur: .7, gain: -2, what: 'команда GROK выбегает на поле' }]],
  ['5|COACH: Whose mascot? USHER: ', [{ p: 0, snd: 'box.set', gain: -2, what: 'маскот падает с кресла' }, { p: 0, dt: .05, snd: 'chair.creak', gain: -6, what: 'кресло' }]],
  ['5|ACCOUNTANT: Revenue? ACCOUNT', [{ f: .1, snd: 'paper.slide', align: 'span', dur: .4, gain: -8, what: 'палец по пустой графе' }]],
  ['5|So how much was Grok actuall', [{ p: 0, snd: 'box.tap', what: 'переворачивается пустая копилка' }]],
  ['5|Indonesia and Malaysia block', [{ w: 'Malaysia', snd: 'paper.plane', what: 'второй самолётик BLOCKED IN MALAYSIA' }]],
  ['5|And this month, Musk admitte', [{ f: .05, snd: 'typing.phone', align: 'span', dur: .5, gain: -6, what: 'Маск печатает и замирает' }]],
  ["5|So there it was. Musk's gian", [{ p: 1, snd: 'rack.hum', align: 'span', dur: .9, what: 'зал Colossus виден целиком' }]],
  ['5|One side had a machine and n', [{ w: 'business', dt: .05, snd: 'stamp', pan: -.4, what: 'штамп слева' }, { w: 'machine', k: 1, dt: .05, fb: .85, snd: 'stamp', pan: .4, what: 'штамп справа' }]],
  // ---------- гл. 6 ----------
  ['6|#title', [{ f: .45, snd: 'marker.write', align: 'span', dur: .6, what: 'ручка ставит подпись под титром' }]],
  ['6|Anthropic got all of Colossu', [.06, .14].map((dt, k) => ({ p: 0, dt, snd: 'tag.flip', gain: -3 - 2 * k, pan: k ? .4 : -.4, what: 'таблички на стойках переворачиваются разом' }))],
  ['6|LAWYER: And here. And here. ', [{ w: 'here', k: 0, snd: 'tag.pop', what: 'закладка SIGN HERE' }, { w: 'here', k: 1, snd: 'tag.pop', gain: -2, what: 'закладка SIGN HERE' }, { w: 'here', k: 3, snd: 'marker.write', align: 'span', dur: .7, what: 'размашистая подпись Маска' }]],
  ['6|Both sides got what they nee', [{ p: 1, dt: .25, snd: 'box.set', gain: -4, what: 'табличка SORRY падает в корзину' }]],
  // ---------- гл. 7 ----------
  ['7|So, back to Thursday.', [{ f: 0, snd: 'confetti.fall', align: 'span', dur: 1.8, gain: -8, what: 'конфетти ещё падают' }]],
  ['7|LAWYER: In the audience.', [{ p: 0, snd: 'cloth.rustle', gain: -4, what: 'юрист показывает на задние ряды' }]],
  ["7|DANIELA: Who's he? DARIO: Th", [{ p: 0, snd: 'paper.handle', gain: -4, what: 'Даниэла показывает на подпись в договоре' }]],
  ["7|So that's the trade.", [{ p: 2, snd: 'paper.handle', gain: -4, what: 'меняются ключом и чеком' }]],
  ['7|Two exits from the same lab.', [{ p: 0, dt: .35, snd: 'door.slam', gain: -3, what: 'вторая дверь захлопывается' }]],
  ['7|MUSK: Gentlemen. Get in line', [{ f: .05, snd: 'cloth.rustle', gain: -4, what: 'Маск протискивается в кадр' }, { w: 'line', snd: 'steps', align: 'span', dur: .7, gain: -4, what: 'банкиры встают в очередь' }]],
  ['7|And the man they all walked', [{ p: 0, snd: 'glint', gain: -6, what: 'отражение Альтмана в стекле' }, { f: .1, snd: 'ticker.jump', gain: -10, what: 'тикер на телефоне' }]],
  ['7|In a gold rush, the miners m', [{ f: .08, snd: 'shovel.dig', gain: -4, what: 'старатели копают у реки' }, { f: .45, snd: 'shovel.dig', gain: -6, pan: .3, what: 'ещё лопата' }]],
];
