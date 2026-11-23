// sound/cues_extra.mjs — добавочный звук L002 по планам (проход «звук везде, где есть действие»: замечание Рауана 2026-11-20
// «полный SFX… проверь все кадры по звуку, и где логически они должны быть»). Дополняет общие правила cues.mjs и постановку
// cues_manual.mjs, ничего не отключает. Сюда — то, что видно на картинке, но не ловится словарём событий: части события, которые
// ядро не успевает поставить в слот, шаблоны карточек и титров, повторы (каждый штамп, каждая закладка).
// Ключ плана — 'глава|начало текста' (как film/keys.js); 'глава|текст#N' — N-й план с таким текстом; 'глава|#title' — титр главы. Время звука:
//   w: 'слово' — момент слова голоса в плане (k — какое вхождение, 0 — первое; + dt), fb — доля плана, если слова нет;
//   p: N — время части N колонки «событие» (s.ev; + dt); f — доля плана (+ dt); t — секунды от начала плана.
// Остальные поля — как у любого звука листа: snd, gain, align ('onset'|'span'|'apex'|'end'), dur, pan, what.
// 20.11: добавки планов, которые теперь озвучивает постановка (manual/*.mjs: формулы film/shots/chNN.js, drop), убраны отсюда.
export const EXTRA = [
  // ---------- 2026-11-23: FIX_3 глав 4–5 — штамп #199 приносит рука, гарнитура #163 уходит шагами до конца, обломки башни #159 ----------
  ['5|Building a chatbot is expensive once', [{ t: 1.24, snd: 'cloth.rustle', gain: -12, what: 'рука со штампом $ ONCE входит' }, { t: 1.78, snd: 'cloth.rustle', gain: -14, what: 'рука уходит' }]],
  ['4|CLERK: Please hold', [{ f: .97, snd: 'step', gain: -14, what: 'оператор уходит: последний шаг у края окна' }]],
  ['4|Billions of dollars belonging', [{ w: 'gone', dt: .35, snd: 'crumble', gain: -8, what: 'куски башни ложатся на карту' }]],
  // ---------- гл. 0 ----------
  ['0|And its own filing says', [{ p: 1, snd: 'whoosh.cut', align: 'apex', gain: -6, what: 'камера ныряет в цифру' }]],
  // ---------- гл. 2 ----------
  ['2|#title', [{ f: .35, snd: 'door.slam', gain: -4, pan: -.4, what: 'левая дверь на титре захлопывается' }, { f: .5, snd: 'door.slam', gain: -6, pan: .4, what: 'правая дверь захлопывается' }]],
  ['2|Musk said the goal was to "u', [{ w: 'universe', dt: .3, snd: 'glint', what: 'точка в конце превращается в звёздочку' }]],
  // ---------- гл. 3 ----------
  ['3|#title', [{ f: .5, snd: 'hit.red', gain: -4, what: 'буквы титра краснеют' }]],
  ['3|And then the line that would', [{ p: 0, snd: 'whoosh.cut', align: 'apex', gain: -8, what: 'камера едет к последней строке поста' }]],
  ['3|"This is misanthropic and ev', [{ w: 'evil', snd: 'hit.red', gain: -3, what: 'слово evil краснеет' }]],
  ['3|Fights over AI bias are real', [.15, .3, .45].map((dt, k) => ({ p: 1, dt, snd: 'stamp', gain: -2 - k, pan: [-.3, .3, .6][k], what: `штамп BIAS COMPLAINT на офис ${k + 2}` }))],
  // ---------- гл. 4 ----------
  ['4|#title', [{ f: .3, snd: 'shadow.swell', gain: -4, what: 'буквы-призраки' }]],
  // ---------- гл. 5 ----------
  ['5|Colossus was built to train ', [{ p: 0, snd: 'shadow.swell', what: 'на стене завода появляется силуэт кубика Grok' }]],
  ['5|Yes, that Nvidia.', [{ p: 0, snd: 'chip.glow', gain: -2, what: 'чип с зелёной полосой в слоте' }]],
  ['5|Building a chatbot is expens', [{ p: 2, snd: 'meter.spin', align: 'span', dur: 1.1, gain: -4, what: 'справа счётчик крутится без остановки' }]],
  ['5|Every question you type wake', [{ f: .03, snd: 'keyboard', align: 'span', dur: .9, gain: -6, what: 'вопрос печатается в окне' }, { p: 2, snd: 'meter.spin', align: 'span', dur: .9, gain: -4, what: 'крутится счётчик' }]],
  ["5|So there it was. Musk's gian", [{ p: 1, snd: 'rack.hum', align: 'span', dur: .9, what: 'зал Colossus виден целиком' }]],
  ['5|One side had a machine and n', [{ w: 'business', dt: .05, snd: 'stamp', pan: -.4, what: 'штамп слева' }, { w: 'machine', k: 1, dt: .05, fb: .85, snd: 'stamp', pan: .4, what: 'штамп справа' }]],
  // ---------- гл. 6 ----------
  // ---------- гл. 7 ----------
  ['7|So, back to Thursday.', [{ f: 0, snd: 'confetti.fall', align: 'span', dur: 1.8, gain: -8, what: 'конфетти ещё падают' }]],
];
