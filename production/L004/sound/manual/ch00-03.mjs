// sound/manual/ch00-03.mjs — звук постановки L004 гл. 0, 1, 2, 3 (film/shots/ch00–03.js, планы #1–#125). Формат — cues_manual.mjs.
// Время — те же формулы, что у картинки: W_ → h.W (те же слова и запасы), act.press/toss/walk/lampK (film/act.js), lib.stampStrike/noThanks/pop/drop/neonK.
// Удар штампа: lib.stampStrike — оттиск в кадре с t0 (pr.mark = t ≥ t0), рука влетает из-за кадра за ap = min(come + .12, t0 − 1/30) до t0;
//   A.press — mark с t0, кисть выходит из покоя в t0 − come − .12; lib.stampMark(k = (t − t0)/.14) — печать 1.8 → 1 по inCubic, ложится в t0 + .14.
// lib.drop(t, t0, y, h, d) — easeOutBounce: касания в t0 + d·{.364, .727, .909}. Шаги — h.STEPS(t0, t1, n): n полушагов act.walk посчитано по пути
//   (2·Lfig·.56/stride, Lfig — путь в ед. фигуры по fs плейта) — «≈n» в комментарии.
// Сквозной штамп «NO, THANKS»: what со словами «NO, THANKS» — только у настоящих ударов (cues.mjs добавляет к ним панч); оттиски, что уже лежат
//   (#17 конверт, #123/#124 рамки), — без класса stamp. Музыку, стинги, BUT-акценты, обвалы/ралли акций сюда не ставим (их ведёт Рауан).
import { K } from './common.mjs';

const STAMP_AP = (t0, come = .35) => Math.min(come + .12, Math.max(.1, t0 - 1 / 30));   // lib.stampStrike: подход руки из-за кадра
// метка пункта хука «N/6» (ch00 listTag(ctx, n, t − .04): outBack за .25 — шлёп ≈ .1)
const listTag = n => ({ t: .1, snd: 'tag.slap', gain: -6, what: `наклейка «${n}/6» шлёпается в угол кадра`, vis: 'formula' });
// снимок пункта хука (ch00 tagOver: freezeFrame(t − tw + .12) — кадр застывает в белой рамке за .12 с до слова)
const freeze = tw => ({ t: Math.max(0, tw - .12), snd: 'shutter', gain: -2, what: 'кадр застывает снимком в белой рамке', vis: 'formula' });
// удар lib.stampStrike: рука из-за кадра + оттиск в t0
const strike = (t0, text, who, o = {}) => [
  { t: Math.max(0, t0 - STAMP_AP(t0, o.come)), snd: 'cloth.rustle', gain: -10, pan: o.pan ?? .3, what: `рука ${who} со штампом влетает из-за кадра`, vis: 'formula' },
  { t: t0, snd: 'stamp', gain: o.gain ?? 0, pan: o.pan ?? 0, what: `штамп «${text}» бьёт (${who})`, vis: 'formula' },
];
// листок года падает на гвоздь под титром главы (ch01 yearLeaf, t0 = .35: падение inCubic .28 с — ложится в .63, качается)
const yearLeaf = year => (s, h) => ({ cues: [
  { t: .35 + .28, snd: 'paper.place', gain: -2, what: `листок «${year}» падает на гвоздь под титром (yearLeaf t0 .35 + .28)`, vis: 'formula' },
] });
// огни чистой комнаты (ch01 fabLamps): лампа i загорается ez(t0 + depth·.07, .06) — волна вглубь
const fabWave = (tf, what) => [
  { t: tf, snd: 'flood.on', gain: -2, what: `${what}: первый ряд ламп вспыхивает`, vis: 'formula' },
  ...[0, 2, 4, 6].map((k, j) => ({ t: tf + k * .07, snd: 'switch.click', gain: -6 - j * 2, what: `${what}: лампа глубины ${k} щёлкает (волна вглубь)`, vis: 'formula' })),
];

export const PART = [
  // ================= гл. 0 «Hook» =================
  // #1 телефон зрителя: линия u = lerp(.3, 1, inOutSine(t/(tc + .02))), цена у головы считается; в tc от обрыва расходятся красные кольца
  { m: K('0|Look at this chart.'), f: (s, h) => { const tc = h.W('chart', .46);
    return { drop: ['map.route', 'hit.number'], cues: [
      { t: 0, snd: 'map.route', align: 'span', dur: tc + .02, gain: -4, what: 'линия графика бежит по экрану телефона к обрыву', vis: 'formula' },
      { t: 0, snd: 'ticker.run', align: 'span', dur: tc, gain: -10, what: 'цена у головы линии считается', vis: 'formula' },
      { t: tc, snd: 'hit.number', gain: -3, what: 'линия доходит до обрыва — красные кольца (шаблонный удар перенесён на кадр постановки)', vis: 'formula' },
    ] }; } },
  // #2 зритель поднимает телефон ez(0, .35); пузырь «BITCOIN?» outBack с tb = W('Bitcoin') + .12 за .3
  { m: K('0|Bitcoin?'), f: (s, h) => { const tb = h.W('Bitcoin', 0) + .12;
    return { replace: ['props', 'foley', 'shake'], cues: [
      { t: .02, snd: 'cloth.rustle', gain: -12, what: 'зритель подносит телефон к лицу', vis: 'formula' },
      { t: tb, snd: 'ui.pop', gain: -2, pan: -.3, what: 'пузырь-догадка «₿ BITCOIN?» над головой', vis: 'formula' },
    ] }; } },
  // #3 пузырь «MY SLEEP SCHEDULE?» outBack с ts за .3
  { m: K('0|My sleep schedule?'), f: (s, h) => { const ts = h.W('sleep', .22);
    return { replace: ['props', 'foley', 'shake'], cues: [
      { t: ts, snd: 'ui.pop', gain: -2, pan: -.3, what: 'второй пузырь «MY SLEEP SCHEDULE?»', vis: 'formula' },
    ] }; } },
  // #4 крестики по догадкам: штрихи с tx = .02 / .14 (второй +.1) за .14; пузыри падают f = (t − .5 − i·.08)/.4; синий штамп «INTEL» stampMark k = (t − ti)/.14
  { m: K('0|No. This is Intel.'), f: (s, h) => { const ti = h.W('Intel', 1.06);
    return { replace: ['props', 'foley'], drop: ['hit.number', 'type.run', 'tag.pop'], cues: [
      { t: .02, snd: 'marker.cross', gain: -2, pan: -.4, what: 'красный крест по «BITCOIN?»', vis: 'formula' },
      { t: .14, snd: 'marker.cross', gain: -4, pan: .4, what: 'красный крест по «MY SLEEP SCHEDULE?»', vis: 'formula' },
      { t: .5, snd: 'whoosh.small', gain: -10, what: 'перечёркнутые пузыри падают вниз', vis: 'formula' },
      { t: ti + .14, snd: 'stamp', gain: -2, what: 'синий штамп «INTEL» ложится на график (stampMark ti + .14)', vis: 'formula' },
    ] }; } },
  // #5 стикер insideSticker k = (t − ti)/.25, outBack 1.6 → 1 — шлёп ≈ ti + .1; отражение зрителя проступает ez(tw − .1, .35)
  { m: K("0|The company that's probably inside the computer"), f: (s, h) => { const ti = h.W('inside', .9), tw = h.W('watching', 2.12);
    return { replace: ['props', 'shake'], cues: [
      { t: ti + .1, snd: 'tag.slap', what: 'стикер «INTEL INSIDE» хлопает в угол ноутбука', vis: 'formula' },
      { t: tw - .1, snd: 'glint', gain: -2, what: 'в экране проступает отражение зрителя', vis: 'formula' },
    ] }; } },
  // #6 линия u = lerp(.42, U_PEAK, inOutSine(t/tr)), трейдер едет на голове; в tr — табличка (шаблонный tag.pop), салют b = 0..2 с tr + b·.12, руки вверх
  { m: K('0|In June, Intel hit an all-time record.'), f: (s, h) => { const tr = h.W('record', 2.2);
    return { drop: ['map.route', 'hit.number'], cues: [
      { t: 0, snd: 'map.route', align: 'span', dur: tr, gain: -4, what: 'линия INTC ползёт к пику, трейдер едет на ней', vis: 'formula' },
      { t: 0, snd: 'ticker.run', align: 'span', dur: tr, gain: -10, what: 'цена у головы линии считается', vis: 'formula' },
      { t: tr, snd: 'confetti.pop', gain: -6, pan: -.3, what: 'салют 1 у пика', vis: 'formula' },
      { t: tr + .12, snd: 'spark', gain: -8, pan: .2, what: 'салют 2', vis: 'formula' },
      { t: tr + .24, snd: 'confetti.pop', gain: -10, pan: .3, what: 'салют 3', vis: 'formula' },
      { t: tr, snd: 'cloth.rustle', gain: -10, what: 'трейдер вскидывает руки «V»', vis: 'formula' },
    ] }; } },
  // #7 счёт ×1.0 → ×4 по inOutSine(t/tq); бруски стопки достраиваются при p = 1/3, 2/3, 1 (t = tq·acos(1 − 2p)/π); «IN SIX MONTHS» slam ts − .25, клетки ts − .1 + i·.06
  { m: K('0|The stock had almost quadrupled'), f: (s, h) => { const tq = h.W('quadrupled', .82), ts = h.W('six', 1.62), at = p => tq * Math.acos(1 - 2 * p) / Math.PI;
    return { drop: ['type.run'], cues: [
      { t: .03, snd: 'type.run', align: 'span', dur: Math.max(.2, tq - .03), gain: -4, what: 'счёт ×1.0 → ×4', vis: 'formula' },
      ...[1 / 3, 2 / 3, 1].map((p, i) => ({ t: at(p), snd: 'box.pat', gain: -6 - 2 * i, pan: .4, what: `брусок INTC ${i + 2} достроен, трейдер поднимается`, vis: 'formula' })),
      { t: tq, snd: 'cloth.rustle', gain: -10, pan: .4, what: 'трейдер вскидывает руки', vis: 'formula' },
      { t: ts - .25, snd: 'type.run', align: 'span', dur: .35, gain: -8, what: 'подпись «IN SIX MONTHS» встаёт', vis: 'formula' },
      ...[0, 2, 4].map(i => ({ t: ts - .1 + i * .06, snd: 'tag.tick', gain: -6, what: `клетки «шесть месяцев» заливаются (${i + 1}–${i + 2})`, vis: 'formula' })),
    ] }; } },
  // #8 отрывной календарь: times = [.02, to·.3, to·.58, to − .05] — JUN → JUL → AUG → SEP срываются; «30» обводится с t30 за .3
  { m: K('0|Then, on October thirtieth,'), f: (s, h) => { const to = h.W('October', .74), t30 = h.W('thirtieth', 1.04);
    return { replace: ['foley'], drop: ['paper.place', 'page.turn', 'page.tear'], cues: [
      ...[.02, to * .3, to * .58, to - .05].map((t, i) => ({ t, snd: 'page.tear', gain: -2 - i, pan: i % 2 ? -.2 : .2, what: `листок «${['JUN', 'JUL', 'AUG', 'SEP'][i]}» срывается`, vis: 'formula' })),
      { t: to - .05 + .15, snd: 'paper.flap', gain: -10, what: 'сорванные листки кувыркаются вниз', vis: 'formula' },
      { t: t30, snd: 'marker.circle', align: 'span', dur: .3, gain: -2, what: '«30» обводится красным', vis: 'formula' },
    ] }; } },
  // #9 штампы stampMark k = (t − t0)/.14: «WORST DAY» ложится tw + .14, «SINCE 1974» — t74 + .14 (стрелка обвала — общий слой Рауана)
  { m: K('0|it had its worst day since 1974.'), f: (s, h) => { const tw = h.W('worst', .46), t74 = h.W('1974', 1.24);
    return { drop: ['type.run', 'hit.number'], cues: [
      { t: tw + .14, snd: 'stamp', what: 'штамп «WORST DAY» ложится', vis: 'formula' },
      { t: t74 + .14, snd: 'stamp', gain: -2, what: 'штамп «SINCE 1974» ложится', vis: 'formula' },
      { t: .15, snd: 'type.run', align: 'span', dur: .3, gain: -10, what: 'подпись «INTEL · OCT 30, 2026» проступает (alpha с .15 за .3)', vis: 'formula' },
    ] }; } },
  // #11 счёт $0 → $140 outCubic(t/tb), slam в tb (шаблонный hit.number); в tg цифра сереет и трескается, падает с tg + .3; «GONE» stampMark tg + .14
  { m: K('0|One hundred and forty billion dollars gone.'), f: (s, h) => { const tb = h.W('billion', .6), tg = h.W('gone', 2.44);
    return { replace: ['props'], drop: ['type.run', 'stamp'], cues: [
      { t: .03, snd: 'type.run', align: 'span', dur: Math.max(.2, tb - .03), gain: -4, what: 'счёт $0 → $140', vis: 'formula' },
      { t: tg, snd: 'crack', gain: -4, what: 'цифра сереет и трескается', vis: 'formula' },
      { t: tg + .14, snd: 'stamp', what: 'штамп «GONE» ложится поверх', vis: 'formula' },
      { t: tg + .3, snd: 'whoosh.small', gain: -10, what: 'треснувшая цифра падает вниз', vis: 'formula' },
    ] }; } },
  // #12 человечки заполняют карту волной с запада (ta = −.12 … ≈1.03); «≈ 340 MILLION» slam ta, «PEOPLE» — max(ta + .08, tp); подписи ядра нет (SKIP_PROPS /./)
  { m: K("0|That's like every person in America"), f: (s, h) => { const ta = h.W('every', .36), tp = h.W('person', .76);
    return { replace: ['year', 'props'], cues: [
      { t: 0, snd: 'ticks.marks', align: 'span', dur: Math.min(1.05, s.dur - .1), gain: -8, what: 'человечки с тарелками заполняют карту США с запада на восток', vis: 'formula' },
      { t: ta, snd: 'hit.number', gain: -2, what: '«≈ 340 MILLION» встаёт', vis: 'formula' },
      { t: Math.max(ta + .08, tp), snd: 'tag.pop', gain: -4, what: '«PEOPLE» встаёт', vis: 'formula' },
    ] }; } },
  // #13 вилка поднимается tf − .1 … tf + .15; купюры вылетают с tf (6 шт. через .06); «−$400» с tf; стрелки часов ez(td − .3, .4) — встают в td + .1, «6 PM» с td
  { m: K('0|losing four hundred dollars before dinner.'), f: (s, h) => { const tf = h.W('four', .54), td = h.W('dinner', 1.86);
    return { replace: ['props', 'foley', 'shake'], cues: [
      { t: tf - .1, snd: 'cloth.rustle', gain: -10, what: 'зритель вздрагивает, вилка взлетает', vis: 'formula' },
      { t: tf, snd: 'paper.flap', gain: -4, pan: .2, what: 'купюры вылетают из кармана', vis: 'formula' },
      { t: tf + .2, snd: 'paper.flap', gain: -10, pan: .4, what: 'купюры улетают вверх-вправо', vis: 'formula' },
      { t: tf, snd: 'tag.pop', gain: -4, what: '«−$400» встаёт', vis: 'formula' },
      { t: td + .1, snd: 'timer.click', gain: -2, pan: .3, what: 'стрелки часов встают на 6:00', vis: 'formula' },
      { t: td, snd: 'tag.pop', gain: -8, pan: .3, what: '«6 PM» под часами', vis: 'formula' },
    ] }; } },
  // #14 A.lampK(t, tc − .04, { dur .3, flicker .8 }): щелчок в tc − .04, провал мерцания ≈ +.18
  { m: K("0|And here's the crazy part."), f: (s, h) => { const tc = h.W('crazy', .5), t0 = tc - .04;
    return { replace: ['foley', 'shake'], cues: [
      { t: t0, snd: 'switch.click', pan: .3, what: 'настольная лампа щёлкает', vis: 'formula' },
      { t: t0, snd: 'lamp.on', gain: -2, pan: .3, what: 'лампа разгорается (lampK dur .3)', vis: 'formula' },
      { t: t0 + .18, snd: 'lamp.flicker', gain: -10, pan: .3, what: 'лампа мигает при разгоне (flicker .8)', vis: 'formula' },
    ] }; } },
  // #15 конверты t0 = td + i·.16 летят .28 с от камеры и шлёпаются на стол в t0; подпись нижней трети — своя (OVER lowerThird at .02)
  { m: K('0|Intel saw almost every disaster coming.'), f: (s, h) => { const td = h.W('disaster', 1.24);
    return { replace: ['foley', 'shake'], drop: ['ui.slide'], cues: [
      { t: .02, snd: 'ui.slide', gain: -3, kind: 'caption', what: 'подпись «PAUL OTELLINI — INTEL CEO 2005–2013» (своя, с первого кадра)', vis: 'formula' },
      { t: td - .28, snd: 'whoosh.small', gain: -12, what: 'конверты летят на стол', vis: 'formula' },
      ...['iPHONE', 'NVIDIA', 'OPENAI'].map((n, i) => ({ t: td + i * .16, snd: 'paper.place', gain: -2 * i, pan: (i - 1) * .3, what: `конверт «${n}» шлёпается на стол`, vis: 'formula' })),
    ] }; } },
  // #16 вставка сверху: stampStrike t0 = tt по верхнему конверту NVIDIA
  { m: K('0|And said "no, thanks."'), f: (s, h) => { const tt = h.W('thanks', .9);
    return { replace: ['props', 'foley', 'shake'], cues: strike(tt, 'NO, THANKS', 'Отеллини', { pan: .1 }) }; } },
  // #17 конверт «NO, THANKS» (оттиск уже на нём) отодвигается двумя пальцами: E0 = lerp(1062, 1122, ez(tt, .45))
  { m: K('0|OTELLINI: No, thanks.'), f: (s, h) => { const tt = h.W('thanks', .14);
    return { replace: ['props', 'foley', 'shake'], drop: ['stamp'], cues: [
      { t: tt, snd: 'paper.slide', align: 'span', dur: .45, gain: -2, pan: .2, what: 'Отеллини двумя пальцами отодвигает конверт с отказом', vis: 'formula' },
    ] }; } },
  // #18 Джобс: прототип в ткани поднимается ez(.02, .35); подпись — своя (OVER at .02)
  { m: K("0|JOBS: It's a phone."), f: (s, h) => ({ replace: ['foley', 'shake'], drop: ['ui.slide'], cues: [
    { t: .02, snd: 'ui.slide', gain: -3, kind: 'caption', what: 'подпись «STEVE JOBS — APPLE CEO» (своя, с первого кадра)', vis: 'formula' },
    { t: .02, snd: 'cloth.slide', gain: -6, pan: .2, what: 'Джобс приподнимает прототип в серой ткани', vis: 'formula' },
  ] }) },
  // #19 трубка у уха весь план (на «Exactly» трубку НЕ кладёт — постановка); A.press t0 = tt, come .4: кисть с печатью из покоя в tt − .52, оттиск noThanks в tt
  { m: K('0|OTELLINI: Exactly. No, thanks.'), f: (s, h) => { const tt = h.W('thanks', 1.6);
    return { replace: ['props', 'foley', 'shake'], drop: ['phone.pickup'], cues: [
      { t: tt - .52, snd: 'cloth.rustle', gain: -10, pan: .2, what: 'Отеллини заносит печать над листом «APPLE»', vis: 'formula' },
      { t: tt, snd: 'stamp', pan: .1, what: 'штамп «NO, THANKS» второй удар (Отеллини, A.press t0)', vis: 'formula' },
    ] }; } },
  // #20 название (sting — Рауан); таймер 10:00 outBack с tm за .15
  { m: K('0|In the next ten minutes'), f: (s, h) => { const tm = h.W('minutes', 1.11);
    return { cues: [
      { t: tm, snd: 'timer.click', gain: -2, what: 'под названием встаёт таймер «10:00» и пошёл', vis: 'formula' },
    ] }; } },
  // #21 «1/6»: снимок tw − .12; stampStrike t0 = ti по крышке коробки iPhone
  { m: K('0|why Intel turned down the iPhone,'), f: (s, h) => { const ti = h.W('iPhone', 1.3);
    return { replace: ['props', 'foley', 'shake'], cues: [listTag(1), freeze(ti), ...strike(ti, 'NO, THANKS', 'Отеллини', { pan: .2 })] }; } },
  // #22 «2/6»: папка u = ez(tn − .4, .38) ложится в tn − .02, кисть отпускает tn + .12 (штампа нет)
  { m: K('0|how it could have bought Nvidia'), f: (s, h) => { const tn = h.W('Nvidia', .56);
    return { replace: ['props', 'foley', 'shake'], cues: [listTag(2),
      { t: tn - .4, snd: 'cloth.rustle', gain: -12, what: 'рука несёт зелёную папку к столу', vis: 'formula' },
      { t: tn - .02, snd: 'folder.close', what: 'папка «NVIDIA» ложится на стол совета', vis: 'formula' },
    ] }; } },
  // #23 весы: TPL.scale right.at = tb (своя постановка; шаблон conf давал другую точку)
  { m: K('0|for the price of a mid-size bank,'), f: (s, h) => { const tb = h.W('bank', 1.14);
    return { drop: ['scale.drop', 'scale.creak'], cues: [
      { t: tb, snd: 'scale.drop', what: 'на чашу падает «MID-SIZE BANK» (TPL.scale at = tb)', vis: 'formula' },
      { t: tb + .15, snd: 'scale.creak', gain: -4, what: 'весы качаются и уравниваются', vis: 'formula' },
    ] }; } },
  // #24 «3/6»: снимок tn − .12; stampStrike t0 = tn по чистому полю доски
  { m: K('0|why it said no to OpenAI,'), f: (s, h) => { const tn = h.W('no', .44);
    return { replace: ['props', 'foley', 'shake'], cues: [listTag(3), freeze(tn), ...strike(tn, 'NO, THANKS', 'Отеллини', { pan: .3 })] }; } },
  // #25 «4/6»: fabLights — ряд i загорается ez(tf + i·.055, .1)
  { m: K('0|why the fanciest factories on Earth'), f: (s, h) => { const tf = h.W('fanciest', .28);
    return { replace: ['foley', 'shake'], cues: [listTag(4),
      { t: tf, snd: 'flood.on', gain: -2, what: 'панели потолка чистой комнаты вспыхивают рядами', vis: 'formula' },
      ...[0, 3, 6, 9].map((i, j) => ({ t: tf + i * .055, snd: 'switch.click', gain: -6 - 2 * j, what: `ряд ${i + 1} загорается (волна вглубь)`, vis: 'formula' })),
    ] }; } },
  // #26 табличка «SHIPS IN»: times = [.06, t3 + .02, ty + .04] — год зачёркивается (за .12), следующий встаёт t0 + .06, «+N YEAR» — t0 + .05
  { m: K('0|fell three years behind schedule,'), f: (s, h) => { const t3 = h.W('three', .26), ty = h.W('years', .52), times = [.06, t3 + .02, ty + .04];
    return { replace: ['props', 'foley'], drop: ['page.tear', 'tag.pop'], cues: times.flatMap((t0, i) => [
      { t: t0, snd: 'marker.cross', gain: -4, what: `«${2016 + i}» зачёркивается красным`, vis: 'formula' },
      { t: t0 + .06, snd: 'hit.number', gain: -6 - i, what: `встаёт «${2017 + i}» и «+${i + 1} YEAR${i ? 'S' : ''}»`, vis: 'formula' },
    ]) }; } },
  // #27 «5/6»: Кук разворачивается A.turn с tw − .22, уходит A.walk tw − .08 … tw + .85 (≈17, fs .27); стикер слетает с экрана с tw за .7
  { m: K('0|how Apple quietly walked out,'), f: (s, h) => { const tw = h.W('walked', .78);
    return { replace: ['foley', 'shake'], cues: [listTag(5),
      { t: tw - .22, snd: 'cloth.rustle', gain: -10, what: 'Кук разворачивается с ноутбуком под рукой', vis: 'formula' },
      ...h.STEPS(tw - .08, tw + .85, 17, s.dur).map(t => ({ t, snd: 'step', gain: -12, pan: -.3, what: 'Кук тихо уходит за кулисы', vis: 'formula' })),
      { t: tw, snd: 'tape.rip', gain: -8, pan: -.1, what: 'стикер «INTEL INSIDE» отклеивается от экрана', vis: 'formula' },
      { t: tw + .15, snd: 'paper.flap', gain: -8, pan: -.2, what: 'стикер кувыркаясь падает', vis: 'formula' },
    ] }; } },
  // #28 «6/6»: дядя Сэм входит A.walk 0 … tg + .5 (≈7, fs OV.fsAt); ключ поднимается ez(tg, .3)
  { m: K('0|and why the US government now'), f: (s, h) => { const tg = h.W('government', .54);
    return { replace: ['foley', 'shake'], cues: [listTag(6),
      ...h.STEPS(0, tg + .5, 7, s.dur).map(t => ({ t, snd: 'step', gain: -8, pan: -.4, what: 'дядя Сэм входит в Овальный кабинет', vis: 'formula' })),
      { t: tg, snd: 'key.jingle', what: 'дядя Сэм поднимает большой ключ', vis: 'formula' },
    ] }; } },
  // #29 рука Сэма входит outCubic((t − tt + .35)/.3), доля пирога выезжает outCubic((t − tt)/.3); «1/10» slam tt (шаблонный hit.number); подписи tt + .2 / + .35
  { m: K('0|owns a tenth of Intel.'), f: (s, h) => { const tt = h.W('tenth', .4);
    return { replace: ['foley'], drop: ['type.run'], cues: [
      { t: Math.max(0, tt - .35), snd: 'cloth.rustle', gain: -10, pan: .5, what: 'рука дяди Сэма тянется к пирогу «intel»', vis: 'formula' },
      { t: tt, snd: 'ui.slide', gain: -2, pan: .3, what: 'Сэм вытаскивает долю «звёзды и полосы»', vis: 'formula' },
      { t: tt + .2, snd: 'type.run', align: 'span', dur: .3, gain: -8, what: '«OF INTEL · US GOVERNMENT» встаёт', vis: 'formula' },
    ] }; } },
  // #30 коробки сыплются на прилавок: i-я ложится в tl = .02 + i·.105 (падение .25); покупатель A.walk 0 … d (≈11)
  { m: K('0|But first how do you get that big?'), f: (s, h) => ({ replace: ['foley', 'shake'], cues: [
    ...Array.from({ length: 18 }, (_, i) => i).filter(i => i % 3 !== 2 && .02 + i * .105 < s.dur - .05).map(i => ({ t: .02 + i * .105, snd: i % 3 ? 'crate.set' : 'box.set', gain: i % 3 ? -10 : -4 - (i % 2) * 2, pan: [-.15, -.05, .02, .2][i % 4],
      what: `коробка ПК ${i + 1} шлёпается на прилавок вокруг продавца`, vis: 'formula' })),
    ...h.STEPS(0, s.dur, 11, s.dur).map(t => ({ t, snd: 'step', gain: -12, pan: -.3, what: 'покупатель с башней коробок идёт по проходу', vis: 'formula' })),
  ] }) },

  // ================= гл. 1 «The King» =================
  { m: K('1|1971.'), f: yearLeaf('1971') },
  // #33 пинцет: кисть поднимается ez(.1, 1.0); табличка на «first» — общий tag.pop (tf)
  { m: K("1|makes the world's first commercial microprocessor."), f: (s, h) => ({ replace: ['foley', 'shake'], cues: [
    { t: .1, snd: 'clip.snap', gain: -4, what: 'пинцет зажимает чип 4004', vis: 'formula' },
    { t: .12, snd: 'cloth.rustle', gain: -14, what: 'рука поднимает пинцет с чипом', vis: 'formula' },
  ] }) },
  // #34 кисть с чипом поднимается ez(0, .5); мозг-схема outBack с tb за .3
  { m: K('1|A whole computer brain'), f: (s, h) => { const tb = h.W('brain', .72);
    return { cues: [
      { t: 0, snd: 'cloth.rustle', gain: -14, what: 'инженер поднимает ладонь с чипом', vis: 'formula' },
      { t: tb, snd: 'chip.glow', gain: -4, what: 'над чипом вспыхивает схема-мозг', vis: 'formula' },
    ] }; } },
  // #35 палец ez(0, .7); обводка penPath t0 tf − .05 за .3; «≈ FINGERNAIL» bigNum с tf + .1
  { m: K('1|on a chip the size of a fingernail.'), f: (s, h) => { const tf = h.W('fingernail', 1.68);
    return { replace: ['props', 'foley'], drop: ['marker.circle'], cues: [
      { t: 0, snd: 'cloth.rustle', gain: -14, what: 'палец с чипом на ногте подъезжает', vis: 'formula' },
      { t: tf - .05, snd: 'marker.circle', align: 'span', dur: .3, what: 'жёлтая обводка вокруг ногтя', vis: 'formula' },
      { t: tf + .1, snd: 'tag.pop', gain: -4, what: '«≈ FINGERNAIL» встаёт', vis: 'formula' },
    ] }; } },
  // #36 ПК опускается ez(tp − .45, .45) — встаёт в tp (общий box.set в tp)
  { m: K('1|Then comes the PC.'), f: (s, h) => { const tp = h.W('PC', .54);
    return { cues: [
      { t: tp - .45, snd: 'cloth.rustle', gain: -12, what: 'продавец опускает бежевый ПК на витрину', vis: 'formula' },
    ] }; } },
  // #37 сплит своей постановкой: окна программы на ПК u = t − tm, i-е за .2 с i·.25; справа чип вспыхивает мозгом с ti
  { m: K('1|Microsoft writes the software'), f: (s, h) => { const tm = h.W('Microsoft', 0), ti = h.W('Intel', 1.76);
    return { drop: ['page.turn'], cues: [
      ...[0, 1, 2].map(i => ({ t: tm + i * .25 + .05, snd: 'ui.pop', gain: -6 - 2 * i, pan: -.4, what: `на экране ПК открывается окно программы ${i + 1}`, vis: 'formula' })),
      { t: ti, snd: 'chip.glow', gain: -4, pan: .4, what: 'чип 4004 вспыхивает мозгом-схемой', vis: 'formula' },
    ] }; } },
  // #38 половинки «WIN» и «TEL» съезжаются outBack((t − tw + .25)/.3)
  { m: K('1|People call it "Wintel."'), f: (s, h) => { const tw = h.W('Wintel', .56);
    return { replace: ['props', 'foley'], cues: [
      { t: tw - .25, snd: 'whoosh.small', gain: -8, what: 'половинки баннера едут навстречу', vis: 'formula' },
      { t: tw, snd: 'wood.knock', gain: -2, what: '«WIN» и «TEL» сходятся в «WINTEL»', vis: 'formula' },
    ] }; } },
  // #39 A.press t0 = ti, come .3: кисть со стикером из покоя в ti − .42; стикер на корпусе в ti (а не «аплодисменты» по слову «хлопает»)
  { m: K('1|INTEL EXEC: Intel Inside.'), f: (s, h) => { const ti = h.W('Inside', .4);
    return { replace: ['props', 'foley', 'shake'], cues: [
      { t: Math.max(0, ti - .42), snd: 'cloth.rustle', gain: -12, what: 'директор заносит руку со стикером', vis: 'formula' },
      { t: ti, snd: 'tag.slap', gain: 2, what: 'директор хлопает стикер «INTEL INSIDE» на системник', vis: 'formula' },
    ] }; } },
  // #40 помощник наклоняет голову ez(.2, .3) (толчок на «слоте» в финальной картинке не рисуется)
  { m: K('1|AIDE: Inside what?'), f: (s, h) => ({ replace: ['shake'], cues: [
    { t: .2, snd: 'cloth.rustle', gain: -16, what: 'помощник с блокнотом наклоняет голову', vis: 'formula' },
  ] }) },
  // #41 стикеры k(i) = (t − te − i·.12)/.16, te = W + .05: касса, тостер, лоб помощника (летит со смазом)
  { m: K('1|INTEL EXEC: Everything.'), f: (s, h) => { const te = h.W('Everything', 0) + .05;
    return { replace: ['props', 'foley'], cues: [
      { t: te + .08, snd: 'tag.slap', pan: -.1, what: 'стикер «INTEL INSIDE» на кассу', vis: 'formula' },
      { t: te + .2, snd: 'tag.pop', gain: -2, pan: .4, what: 'стикер на тостер', vis: 'formula' },
      { t: te + .24 - .1, snd: 'whoosh.small', gain: -12, pan: .1, what: 'стикер летит со смазом к лицу помощника', vis: 'formula' },
      { t: te + .32, snd: 'tag.slap', gain: 2, pan: .2, what: 'стикер шлёпается на лоб помощника', vis: 'formula' },
    ] }; } },
  // #44 крошечная «AMD» падает drop(t, ta − .02, y, 300, .3): касания ta − .02 + .3·{.364, .727}
  { m: K('1|its main rival, AMD,'), f: (s, h) => { const ta = h.W('AMD', 1.06), t0 = ta - .02;
    return { replace: ['foley', 'shake'], cues: [
      { t: t0 + .3 * .364, snd: 'box.set', gain: -2, pan: .4, what: 'маленькая коробка «AMD» шлёпается рядом с огромной «INTEL»', vis: 'formula' },
      { t: t0 + .3 * .727, snd: 'box.tap', gain: -10, pan: .4, what: 'коробка «AMD» подпрыгивает', vis: 'formula' },
    ] }; } },
  // #45 A.press t0 = to, come .35: кисть с ценником в to − .47, ценник на коробке в to
  { m: K('1|was often called "the other one."'), f: (s, h) => { const to = h.W('other', 1.36);
    return { replace: ['props', 'foley'], cues: [
      { t: to - .47, snd: 'cloth.rustle', gain: -12, what: 'продавец тянется с ценником', vis: 'formula' },
      { t: to, snd: 'tag.slap', what: 'ценник «THE OTHER ONE» прижат к коробке «AMD»', vis: 'formula' },
    ] }; } },
  // #47 на экране ТВ ноты i = 0..3 всплывают с tf + i·.08 (само «бонг» джингла — музыка, не здесь)
  { m: K('1|Its jingle four notes'), f: (s, h) => { const tf = h.W('four', .98);
    return { replace: ['props'], cues: [0, 1, 2, 3].map(i => ({ t: tf + i * .08, snd: i % 2 ? 'tag.tick' : 'ui.pop', gain: i % 2 ? -4 : -6, pan: -.3 + i * .15, what: `на экране ТВ всплывает нота ${i + 1} («4 NOTES»)`, vis: 'formula' })) }; } },
  // #49 ноты над головой на каждом «bum» помощника (слова AIDE в плане, как WORDS в ch01), на «BUM» витрина вспыхивает (гаснет .7 с)
  { m: K('1|AIDE: Bum, bum, bum, BUM.'), f: (s, h) => { const bw = []; let from = s.start - 1e-3;
    for (let i = 0; i < 4; i++) { const a = h.wordAt('bum', from, s.end, 'AIDE'); if (a == null) break; bw.push(a - s.start); from = a + .01; }
    const beats = bw.length === 4 ? bw : [0, .2, .52, .86];
    return { replace: ['props', 'foley', 'shake'], cues: [
      ...beats.map((b, i) => ({ t: b, snd: 'ui.pop', gain: i === 3 ? 0 : -4, pan: (i - 1.5) * .2, what: `над головой помощника нота ${i + 1}${i === 3 ? ' (крупная ♫)' : ''}`, vis: 'formula' })),
      { t: beats[3], snd: 'hit.bloom', gain: -6, duck: -6, what: 'витрина вспыхивает на «BUM»', vis: 'formula' },
    ] }; } },
  // #50 мелом «DESIGN» pen t0 td − .1 за .7 (writeHand approach .35); квадрат-кристалл td + .6 за .3; ножки td + .9 + i·.02
  { m: K("1|Intel didn't just design chips."), f: (s, h) => { const td = h.W('design', .76);
    return { replace: ['props', 'foley'], cues: [
      { t: td - .45, snd: 'cloth.rustle', gain: -12, pan: .3, what: 'инженер подносит мел к доске', vis: 'formula' },
      { t: td - .1, snd: 'marker.write', align: 'span', dur: .7, what: 'мелом пишет «DESIGN»', vis: 'formula' },
      { t: td + .6, snd: 'marker.line', align: 'span', dur: Math.min(.3, s.dur - td - .62), gain: -4, what: 'рисует квадрат-кристалл чипа', vis: 'formula' },
      { t: td + .9, snd: 'marker.line', align: 'span', dur: Math.min(.3, s.dur - td - .92), gain: -8, what: 'дорисовывает ножки чипа', vis: 'formula' },
    ] }; } },
  // #51 fabLamps с tf; двое в костюмах: A.walk 0 … d (≈6, спиной) и .2 … d (≈2, профиль)
  { m: K('1|It built them in its own factories,'), f: (s, h) => { const tf = h.W('factories', .9);
    return { replace: ['foley', 'shake'], cues: [...fabWave(tf, 'чистая комната'),
      ...h.STEPS(0, s.dur, 6, s.dur).map(t => ({ t, snd: 'step', gain: -16, what: 'инженер в белом костюме идёт вглубь', vis: 'formula' })),
      ...h.STEPS(.2, s.dur, 2, s.dur).map(t => ({ t, snd: 'step', gain: -14, pan: .3, what: 'второй инженер проходит вправо', vis: 'formula' })),
    ] }; } },
  // #52 neonK(t, tf − .02): вспышка, гаснет, горит (до +.2)
  { m: K('1|called fabs.'), f: (s, h) => { const t0 = h.W('fabs', .22) - .02;
    return { replace: ['props', 'foley', 'shake'], cues: [
      { t: t0, snd: 'switch.click', gain: -4, what: 'табличка «FAB» над воротами: щелчок', vis: 'formula' },
      { t: t0, snd: 'neon.on', align: 'span', dur: .6, gain: -2, what: 'табличка «FAB» трещит и разгорается (мигает до t0 + .2)', vis: 'formula' },
    ] }; } },
  // #55 на «king» по короне пробегает блик (glint 1 → 0 за .5), звезда-блик sin(π(t − tk)/.45)
  { m: K("1|But when you're the king for thirty years,"), f: (s, h) => { const tk = h.W('king', 1.12);
    return { replace: ['foley', 'shake'], cues: [
      { t: tk, snd: 'glint', gain: 4, what: 'корона блестит звездой', vis: 'formula' },
      { t: tk, snd: 'shimmer.sweep', align: 'span', dur: .5, gain: -6, what: 'блик пробегает по короне', vis: 'formula' },
    ] }; } },
  // #56 дверь u = ez(td − .25, .4); таблички теней outBack с td + i·.1 за .2
  { m: K('1|you stop looking at the door.'), f: (s, h) => { const td = h.W('door', 1.08);
    return { replace: ['props', 'foley', 'shake'], cues: [
      { t: td - .25, snd: 'door.open', gain: -2, what: 'дверь кабинета приоткрывается', vis: 'formula' },
      { t: td - .25, snd: 'hinge.creak', gain: -8, what: 'петли скрипят', vis: 'formula' },
      ...['TSMC', 'NVIDIA', 'APPLE'].map((n, i) => ({ t: td + i * .1 + .06, snd: i % 2 ? 'tag.tick' : 'tag.pop', gain: -6 - i, pan: -.3 + i * .15, what: `над тенью в щели табличка «${n}»`, vis: 'formula' })),
    ] }; } },

  // ================= гл. 2 «Miss #1: The iPhone» =================
  { m: K('2|2006.'), f: yearLeaf('2006') },
  // #58 кисть у кнопок к tc − .25; нажатия 3|sin((t − tc)·18)| — дно в tc + .087 + k·.175; трубка снята в tc + .55, у уха в tc + .9 — гудки
  { m: K("2|Steve Jobs calls Intel's CEO,"), f: (s, h) => { const tc = h.W('calls', .6);
    return { replace: ['foley', 'shake'], cues: [
      ...[0, 1, 2].map(k => ({ t: tc + .087 + k * .1745, snd: 'type.key', gain: -6 - k, pan: .2, what: `Джобс жмёт кнопку набора ${k + 1}`, vis: 'formula' })),
      { t: tc + .55, snd: 'phone.pickup', pan: .2, what: 'Джобс снимает трубку', vis: 'formula' },
      { t: tc + .6, snd: 'cloth.rustle', gain: -12, what: 'подносит трубку к уху', vis: 'formula' },
      { t: tc + .9, snd: 'phone.line', align: 'span', dur: Math.max(.3, s.dur - tc - .9), gain: 2, what: 'в трубке гудки', vis: 'formula' },
    ] }; } },
  // #59 аппарат звенит с to до tg = min(d − .45, to + .42); кисть у трубки в tg (с tg − .16), трубка у уха tg + .3
  { m: K('2|Paul Otellini.'), f: (s, h) => { const to = h.W('Otellini', .2), tg = Math.min(s.dur - .45, to + .42);
    return { replace: ['foley', 'shake'], cues: [
      { t: to, snd: 'phone.ring', align: 'span', dur: Math.max(.2, tg - to), pan: .3, what: 'аппарат Отеллини звенит (дрожь + дуги)', vis: 'formula' },
      { t: tg - .16, snd: 'cloth.rustle', gain: -12, pan: .2, what: 'Отеллини тянется к трубке', vis: 'formula' },
      { t: tg, snd: 'phone.pickup', pan: .2, what: 'Отеллини снимает трубку', vis: 'formula' },
    ] }; } },
  // #60 stampStrike t0 = ts — рука Джобса, «TOP SECRET» по папке (не сквозной штамп)
  { m: K('2|Apple is building a secret phone.'), f: (s, h) => { const ts = h.W('secret', .94);
    return { replace: ['props', 'foley', 'shake'], cues: strike(ts, 'TOP SECRET', 'Джобса', { pan: .2 }) }; } },
  // #61 гнездо подсвечивается ez(tc − .05, .2); «CHIP ?» — общий tag.pop (tc)
  { m: K('2|It needs a chip.'), f: (s, h) => { const tc = h.W('chip', .4);
    return { cues: [
      { t: tc - .05, snd: 'chip.glow', gain: -4, what: 'пустое гнездо на плате подсвечивается', vis: 'formula' },
    ] }; } },
  // #62 Отеллини поднимает бровь, наклон головы ez(.35, .3) (толчок на «слоте» в финале не рисуется)
  { m: K('2|Would Intel make it?'), f: (s, h) => ({ replace: ['shake'], cues: [
    { t: .35, snd: 'cloth.rustle', gain: -16, what: 'Отеллини с трубкой наклоняет голову', vis: 'formula' },
  ] }) },
  // #63 палец жмёт |sin(16t)| — дно в .098 + k·.196; табло: с tm − .3 знаки через .12
  { m: K('2|Otellini does the math.'), f: (s, h) => { const tm = h.W('math', .78);
    return { replace: ['props', 'foley'], cues: [
      ...Array.from({ length: 8 }, (_, k) => .098 + k * .196).filter(t => t < s.dur - .05).map((t, k) => ({ t, snd: 'type.key', gain: -10, pan: .2, what: `палец Отеллини жмёт клавишу калькулятора ${k + 1}`, vis: 'formula' })),
      { t: tm - .3, snd: 'calculator', gain: -2, what: 'на табло бегут «$ − $$ = ?»', vis: 'formula' },
    ] }; } },
  // #64 сплит: левая монета падает ez(tp, .3) — ложится tp + .3; правые две стопки ez(tc − .1, .35) и ez(tc, .35)
  { m: K("2|Apple's price is below"), f: (s, h) => { const tp = h.W('price', .34), tc = h.W('cost', 2.48);
    return { drop: ['page.turn'], cues: [
      { t: tp + .3, snd: 'glass.clink', gain: -8, pan: -.3, what: 'одна монета ложится у Джобса', vis: 'formula' },
      { t: tc - .1, snd: 'coins.pour', align: 'span', dur: .45, gain: -6, pan: .4, what: 'у Отеллини растут две стопки монет', vis: 'formula' },
    ] }; } },
  // #66 откидывается lean ez(.1, .7); левая кисть поднимается .8 … 1.2
  { m: K('2|OTELLINI: How many phones could you possibly sell?'), f: (s, h) => ({ replace: ['foley', 'shake'], cues: [
    { t: .1, snd: 'chair.creak', what: 'Отеллини откидывается в кресле', vis: 'formula' },
    { t: .8, snd: 'cloth.rustle', gain: -12, what: 'поднимает свободную руку', vis: 'formula' },
  ] }) },
  // #67 левая кисть к очкам 0 → .12, держит до .45, обратно к .68
  { m: K('2|JOBS: Trust me.'), f: (s, h) => ({ replace: ['foley', 'shake'], cues: [
    { t: 0, snd: 'cloth.rustle', gain: -14, what: 'Джобс поднимает руку к очкам', vis: 'formula' },
    { t: .12, snd: 'glasses.tick', what: 'Джобс поправляет очки', vis: 'formula' },
  ] }) },
  // #68 stampStrike t0 = tp по листу «APPLE — PHONE CHIP»
  { m: K('2|Intel passes.'), f: (s, h) => { const tp = h.W('passes', .3);
    return { replace: ['props', 'foley', 'shake'], cues: strike(tp, 'NO, THANKS', 'Отеллини', { pan: .1 }) }; } },
  // #74 ладонь поднимается ez(0, .6); «INTEL CHIP · 2006» проступает ez(tc − .05, .3)
  { m: K("2|To be fair, Intel's chips back then"), f: (s, h) => { const tc = h.W('chips', 1.1);
    return { replace: ['props', 'foley'], cues: [
      { t: 0, snd: 'cloth.rustle', gain: -12, what: 'Отеллини поднимает ладонь с чипом', vis: 'formula' },
      { t: tc - .05, snd: 'spray.stencil', gain: -6, what: 'на чипе проступает «INTEL CHIP · 2006»', vis: 'formula' },
    ] }; } },
  // #75 батарея lerp(100, 3, ez(tb, .6)) — красная (< 20%) с tb + .39; рука берёт кусок пиццы в g ∈ [tt, tt + .3, tt + .6, tp, tp + .2, tp + .35]
  { m: K('2|ate battery like a teenager eats pizza.'), f: (s, h) => { const tb = h.W('battery', .3), tp = h.W('pizza', 1.98), tt = h.W('teenager', 1.38);
    return { replace: ['props', 'foley'], cues: [
      { t: tb, snd: 'power.down', gain: -6, pan: -.4, what: 'батарея телефона тает 100% → 3%', vis: 'formula' },
      { t: tb + .39, snd: 'beep', gain: -8, pan: -.4, what: 'батарея краснеет', vis: 'formula' },
      ...[tt, tt + .3, tt + .6, tp, tp + .2, tp + .35].filter(g => g < s.dur - .05).map((g, i) => ({ t: g, snd: 'paper.handle', gain: -8, pan: .4, what: `рука утаскивает кусок пиццы ${i + 1}`, vis: 'formula' })),
    ] }; } },
  // #76 плечи u = sin(π·(t − tn + .15)/.9): вверх с tn − .15, пик tn + .3
  { m: K('2|Maybe it would never have worked anyway.'), f: (s, h) => { const tn = h.W('never', .54);
    return { replace: ['foley', 'shake'], cues: [
      { t: tn - .15, snd: 'cloth.rustle', gain: -4, what: 'Отеллини пожимает плечами', vis: 'formula' },
      { t: tn + .3, snd: 'cloth.rustle', gain: -12, what: 'руки опускаются', vis: 'formula' },
    ] }; } },
  // #77 телефон падает a = u², u = (t − to + .05)/.32 — ложится в to + .27
  { m: K("2|But Intel didn't just lose one phone."), f: (s, h) => { const to = h.W('one', 1.26);
    return { replace: ['foley', 'shake'], cues: [
      { t: to + .27, snd: 'box.set', gain: -4, pan: .1, what: 'телефон падает на бок', vis: 'formula' },
    ] }; } },
  // #79 копии в витрине: k = (t − tc − i·.1)/.15, outBack подъём — встаёт ≈ +.08
  { m: K('2|Every phone after the iPhone copied it.'), f: (s, h) => { const tc = h.W('copied', 1.16);
    return { replace: ['props', 'foley'], cues: [0, 1, 2, 3, 4].filter(i => tc + i * .1 + .08 < s.dur - .03).map(i => ({ t: tc + i * .1 + .08, snd: i % 2 ? 'tag.slap' : 'box.tap', gain: i % 2 ? -8 : -4, pan: -.2 + i * .15,
      what: `в витрине встаёт копия ${i + 1} с ярлыком «COPY»`, vis: 'formula' })) }; } },
  // #80 стикер: peel = clamp(3u), падает с tn + .24 и ложится на прилавок в tn + .84 (u = (t − tn)/.9)
  { m: K('2|And almost none of them had Intel inside.'), f: (s, h) => { const tn = h.W('none', .28);
    return { replace: ['props', 'foley'], cues: [
      { t: tn, snd: 'tape.rip', gain: -6, what: 'стикер «INTEL INSIDE» отклеивается от крышки', vis: 'formula' },
      { t: tn + .84, snd: 'paper.place', gain: -6, pan: .3, what: 'стикер ложится на прилавок', vis: 'formula' },
    ] }; } },
  // #81 экраны по дому: i-й загорается (t − tp − i·.16)/.12
  { m: K('2|Think about how many phones are in your house'), f: (s, h) => { const tp = h.W('phones', .78);
    return { replace: ['foley', 'shake'], cues: [880, 1300, 1210, 620].map((x0, i) => ({ t: tp + i * .16, snd: 'phone.buzz', gain: -6 - i, pan: (x0 - 960) / 1200, what: `телефон ${i + 1} в доме загорается`, vis: 'formula' })) }; } },
  // #83 Отеллини оборачивается к окну turn ez(tb, .3) (зарево — общий shadow.swell)
  { m: K('2|And the next miss was even bigger.'), f: (s, h) => { const tb = h.W('bigger', 1.32);
    return { cues: [
      { t: tb, snd: 'chair.creak', gain: -8, what: 'Отеллини оборачивается к окну', vis: 'formula' },
    ] }; } },

  // ================= гл. 3 «Miss #2: Nvidia» =================
  { m: K('3|2005.'), f: yearLeaf('2005') },
  // #86 маркер «GPU?» pen t0 tg − .1 за .55 (approach .35)
  { m: K('3|Otellini wanted to buy a graphics company.'), f: (s, h) => { const tg = h.W('graphics', 1.26);
    return { replace: ['props', 'foley'], cues: [
      { t: tg - .45, snd: 'cloth.rustle', gain: -12, pan: .4, what: 'Отеллини подносит маркер к флипчарту', vis: 'formula' },
      { t: tg - .1, snd: 'marker.write', align: 'span', dur: .55, pan: .4, what: 'маркером пишет «GPU?»', vis: 'formula' },
    ] }; } },
  // #87 папка u = ez(tn − .3, .32) — ложится tn + .02, кисть уходит ez(tn + .1, .35)
  { m: K('3|Its name Nvidia.'), f: (s, h) => { const tn = h.W('Nvidia', .42);
    return { replace: ['props', 'foley', 'shake'], cues: [
      { t: Math.max(0, tn - .3), snd: 'cloth.rustle', gain: -12, pan: -.3, what: 'рука Отеллини несёт папку', vis: 'formula' },
      { t: tn + .02, snd: 'folder.close', what: 'зелёная папка «NVIDIA» ложится на стол совета', vis: 'formula' },
    ] }; } },
  // #89 A.press t0 = tn, come .35: кисть председателя из покоя в tn − .47, оттиск noThanks в tn; совет отворачивается с tn + .08 + |i − 2|·.05
  { m: K('3|The board said no.'), f: (s, h) => { const tn = h.W('no', .62);
    return { replace: ['props', 'foley', 'shake'], cues: [
      { t: tn - .47, snd: 'cloth.rustle', gain: -10, what: 'председатель заносит печать над папкой', vis: 'formula' },
      { t: tn, snd: 'stamp', what: 'штамп «NO, THANKS» на зелёную папку NVIDIA (председатель, A.press t0)', vis: 'formula' },
      { t: tn + .13, snd: 'cloth.rustle', gain: -8, what: 'члены совета отворачиваются', vis: 'formula' },
      { t: tn + .18, snd: 'chair.creak', gain: -10, what: 'крайние члены совета отворачиваются в креслах', vis: 'formula' },
    ] }; } },
  // #90 кисть к очкам 0 → .2, держит до .7, обратно к 1.0
  { m: K('3|BOARD: Too expensive.'), f: (s, h) => ({ replace: ['foley', 'shake'], cues: [
    { t: 0, snd: 'cloth.rustle', gain: -14, what: 'председатель поднимает руку к очкам', vis: 'formula' },
    { t: .2, snd: 'glasses.tick', what: 'опускает очки на нос', vis: 'formula' },
    { t: .7, snd: 'cloth.rustle', gain: -16, what: 'рука опускается на стол', vis: 'formula' },
  ] }) },
  // #91 джойстик поднимается up = ez(tg − .35, .35)
  { m: K('3|OTELLINI: For a company that makes chips for video'), f: (s, h) => { const tg = h.W('games', 1.78);
    return { replace: ['foley', 'shake'], cues: [
      { t: tg - .35, snd: 'cloth.rustle', gain: -6, pan: .3, what: 'Отеллини поднимает игровой джойстик', vis: 'formula' },
      { t: tg, snd: 'tape.clack', gain: -6, pan: .3, what: 'джойстик встаёт у лица (пластик)', vis: 'formula' },
    ] }; } },
  // #92 кивок nod = max(0, sin(2π·t/.5)) — вниз 0 … .25
  { m: K('3|BOARD: Exactly.'), f: (s, h) => ({ replace: ['foley', 'shake'], cues: [
    { t: .05, snd: 'cloth.rustle', gain: -14, what: 'председатель кивает', vis: 'formula' },
  ] }) },
  // #93 инженер поднимает видеокарту up = ez(to − .3, .35); ярлык «INTEL GPU» — общий tag.pop (to)
  { m: K('3|Instead, Intel decided to build its own graphics'), f: (s, h) => { const to = h.W('own', 2.1);
    return { cues: [
      { t: to - .3, snd: 'cloth.rustle', gain: -8, pan: .2, what: 'инженер поднимает видеокарту', vis: 'formula' },
    ] }; } },
  // #95 вспышки fK(a): фотограф 1 (слева) в ts и t8, фотограф 2 (справа) в to2 и t8 + .33 (FLASH false — звук здесь)
  { m: K('3|It was shown off in 2008.'), f: (s, h) => { const t8 = h.W('2008', .72), ts = h.W('shown', .18), to2 = h.W('off', .38);
    return { replace: ['props', 'flash'], drop: ['shutter', 'flash.pop'], cues: [[ts, -.5], [to2, .5], [t8, -.5], [t8 + .33, .5]].filter(([a]) => a < s.dur - .05).flatMap(([a, p], i) => [
      { t: a, snd: 'shutter', gain: -2 - (i % 2) * 2, pan: p, what: `фотограф ${p < 0 ? 1 : 2} щёлкает`, vis: 'formula' },
      { t: a, snd: 'flash.pop', gain: -6, pan: p, what: `вспышка фотографа ${p < 0 ? 1 : 2}`, vis: 'formula' },
    ]) }; } },
  // #97 экран гаснет ez(td − .05, .25)
  { m: K('3|And by 2010, the dream was dead.'), f: (s, h) => { const td = h.W('dead', 1.84);
    return { replace: ['foley', 'shake'], cues: [
      { t: td - .05, snd: 'switch.click', gain: -4, what: 'экран «LARRABEE» гаснет: щелчок', vis: 'formula' },
      { t: td - .05, snd: 'power.down', gain: -4, what: 'проектор затухает, зал темнеет', vis: 'formula' },
    ] }; } },
  // #98 коробка разворачивается u = ez(tw − .2, .35) (cos(πu) — поворот к нам)
  { m: K("3|And here's the twist."), f: (s, h) => { const tw = h.W('twist', .52);
    return { replace: ['props', 'foley'], cues: [
      { t: tw - .2, snd: 'box.pat', gain: -6, what: 'коробка видеокарты начинает разворачиваться', vis: 'formula' },
      { t: tw + .15, snd: 'box.set', gain: -6, what: 'коробка встаёт лицом «GPU · NVIDIA»', vis: 'formula' },
    ] }; } },
  // #99 зритель жмёт кнопки mash = sin(22t) весь план до te; экран игры гаснет ez(te − .05, .2), видеокарта тухнет вместе
  { m: K('3|Those "video game" chips turned out to be perfect'), f: (s, h) => { const te = h.W('else', 2.62);
    return { replace: ['foley', 'shake'], cues: [
      { t: 0, snd: 'keyboard', align: 'span', dur: Math.max(.3, te - .05), gain: -12, pan: .1, what: 'зритель лупит по кнопкам джойстика', vis: 'formula' },
      { t: te - .05, snd: 'tv.blip', gain: -2, pan: -.4, what: 'экран игры гаснет', vis: 'formula' },
      { t: te - .05, snd: 'power.down', gain: -8, pan: -.6, what: 'зелёная видеокарта в ПК тухнет', vis: 'formula' },
    ] }; } },
  // #101 сплит ×3: мел «2 + 2 = 4» проступает с .3 (за .3), «7 × 8 = ?» — с .9, на tm + .15 → «= 56»; справа суммы вспыхивают на to
  { m: K('3|Training an AI means'), f: (s, h) => { const tm = h.W('math', 2.18), to = h.W('once', 3.08);
    return { drop: ['page.turn'], cues: [
      { t: .3, snd: 'marker.write', align: 'span', dur: .3, gain: -8, pan: -.5, what: 'мелом «2 + 2 = 4» (окно инженера)', vis: 'formula' },
      { t: .9, snd: 'marker.write', align: 'span', dur: .3, gain: -8, what: 'мелом «7 × 8 = ?» (окно помощника)', vis: 'formula' },
      { t: tm + .15, snd: 'marker.write', align: 'span', dur: .2, gain: -10, what: 'дописано «= 56»', vis: 'formula' },
      { t: to, snd: 'chip.glow', gain: -2, pan: .5, what: 'все суммы на видеокарте вспыхивают разом', vis: 'formula' },
    ] }; } },
  // #104 табло зеленеет ez(tn, .12), мониторы волной; трейдеры бегут A.walk(stride 190): .2 … 1.3 (≈7), .35 … 1.45 (≈7), .6 … 1.7 (≈6)
  { m: K('3|the whole world ran to buy Nvidia.'), f: (s, h) => { const tn = h.W('Nvidia', 1.12);
    return { replace: ['props', 'foley', 'shake'], cues: [
      { t: tn, snd: 'ticker.jump', what: 'табло зеленеет «NVDA ▲ +24%»', vis: 'formula' },
      { t: tn, snd: 'screens.on', gain: -8, what: 'мониторы трейдеров зеленеют волной', vis: 'formula' },
      ...[[.2, 7, .5], [.35, 7, -.5], [.6, 6, .3]].flatMap(([t0, n, p], j) => h.STEPS(t0, t0 + 1.1, n, s.dur).map(t => ({ t, snd: 'step', gain: -10 - j * 2, pan: p, what: `трейдер ${j + 1} бежит к табло`, vis: 'formula' }))),
    ] }; } },
  // #105 табло INTC сереет ez(ti − .05, .2)
  { m: K('3|Not Intel.'), f: (s, h) => { const ti = h.W('Intel', .26);
    return { replace: ['props', 'foley', 'shake'], cues: [
      { t: ti - .05, snd: 'power.down', gain: -8, what: 'табло «INTC» гаснет в серое', vis: 'formula' },
    ] }; } },
  // #109 монета drop(t, tb − .25, y, 260, .4): касания tb − .25 + .4·{.364, .727, .909}, плашмя с tb + .15
  { m: K("3|It's like being offered Bitcoin at one dollar"), f: (s, h) => { const tb = h.W('Bitcoin', .68), t0 = tb - .25;
    return { replace: ['foley', 'shake'], cues: [.364, .727, .909].map((u, i) => ({ t: t0 + .4 * u, snd: 'glass.clink', gain: [-4, -12, -16][i], what: `монета «₿» звякает о стол${i ? ' (отскок)' : ''}`, vis: 'formula' })) }; } },
  // #110 кисть к монете td − .6 … td − .4, толкает ez(td − .4, .4)
  { m: K('3|and saying "I'), f: (s, h) => { const td = h.W('discount', 2.02);
    return { replace: ['foley', 'shake'], cues: [
      { t: td - .6, snd: 'cloth.rustle', gain: -12, what: 'зритель тянется к монете', vis: 'formula' },
      { t: td - .4, snd: 'paper.slide', align: 'span', dur: .4, gain: 2, what: 'отодвигает монету по столу', vis: 'formula' },
    ] }; } },
  // #111 конверт въезжает по полу outCubic((t − ts + .35)/.55)
  { m: K('3|And Intel got a second chance at AI.'), f: (s, h) => { const ts = h.W('second', 1.04);
    return { replace: ['props', 'foley', 'shake'], cues: [
      { t: ts - .35, snd: 'paper.slide', align: 'span', dur: .55, gain: 2, pan: -.4, what: 'из-под двери по полу въезжает конверт «AI · 2ND CHANCE»', vis: 'formula' },
    ] }; } },
  // #113 «OPENAI» маркером pen t0 to − .45 за .5 (approach .35)
  { m: K('3|A tiny lab called OpenAI'), f: (s, h) => { const to = h.W('OpenAI', 1.02);
    return { replace: ['props', 'foley'], cues: [
      { t: Math.max(0, to - .8), snd: 'cloth.rustle', gain: -14, what: 'сотрудник подносит маркер к доске', vis: 'formula' },
      { t: to - .45, snd: 'marker.write', align: 'span', dur: .5, what: 'маркером на доске «OPENAI»', vis: 'formula' },
    ] }; } },
  // #114 разрез круга penPath t0 tf − .1 за .3, кусок сдвигается и «15%» с tf + .15; «OPENAI → INTEL?» bigNum с ti − .05 (подпись ядра выключена)
  { m: K('3|offers Intel fifteen percent of itself'), f: (s, h) => { const tf = h.W('fifteen', 1.18), ti = h.W('itself', 2.38);
    return { replace: ['props', 'foley', 'shake', 'year'], cues: [
      { t: tf - .1, snd: 'marker.line', align: 'span', dur: .3, what: 'красным маркером отрезан кусок круга', vis: 'formula' },
      { t: tf + .15, snd: 'marker.write', align: 'span', dur: .3, gain: -6, what: 'кусок отъезжает, рядом «15%»', vis: 'formula' },
      { t: ti - .05, snd: 'tag.pop', gain: -4, what: '«OPENAI → INTEL?» встаёт внизу', vis: 'formula' },
    ] }; } },
  // #117 stampStrike t0 = tn, come .18 — рука Свона по папке «OPENAI — 15%»
  { m: K('3|says no.'), f: (s, h) => { const tn = h.W('no', .2);
    return { replace: ['props', 'foley', 'shake'], cues: strike(tn, 'NO, THANKS', 'Свона', { come: .18, pan: .1 }) }; } },
  // #118 листы переворачиваются FL = [.15, .7], каждый ez(…, .42)
  { m: K('3|SWAN: What do they make?'), f: (s, h) => ({ replace: ['foley', 'shake'], cues: [.15, .7].map((a, i) => ({ t: a, snd: 'page.turn', gain: -2 - 2 * i, what: `Свон переворачивает лист папки ${i + 1}`, vis: 'formula' })) }) },
  // #119 помощник разводит руками u = sin(π·(t − tj + .2)/.9): с tj − .2, пик tj + .25
  { m: K('3|AIDE: Nothing yet. Just research.'), f: (s, h) => { const tj = h.W('Just', 1);
    return { replace: ['foley', 'shake'], cues: [
      { t: tj - .2, snd: 'cloth.rustle', gain: -6, pan: .4, what: 'помощник разводит руками', vis: 'formula' },
      { t: tj + .25, snd: 'cloth.rustle', gain: -14, pan: .4, what: 'руки опускаются', vis: 'formula' },
    ] }; } },
  // #120 A.pick t0 = max(.06, tp − .26) — берёт папку; бросок A.toss t0 tr = tp + .06, полёт .36 — в корзину в tr + .36
  { m: K('3|SWAN: Hard pass.'), f: (s, h) => { const tp = h.W('pass', .3), tr = tp + .06;
    return { replace: ['foley', 'shake'], cues: [
      { t: Math.max(.06, tp - .26), snd: 'paper.handle', gain: -6, pan: .2, what: 'Свон берёт папку «OPENAI» со стола', vis: 'formula' },
      { t: tr, snd: 'whoosh.small', gain: -10, pan: .3, what: 'Свон бросает папку', vis: 'formula' },
      { t: tr + .36, snd: 'folder.close', gain: -2, pan: .5, what: 'папка падает в корзину', vis: 'formula' },
      { t: tr + .37, snd: 'metal.clunk', gain: -12, pan: .5, what: 'корзина брякает', vis: 'formula' },
    ] }; } },
  // #122 доска вспыхивает с tc (гаснет .8 с), люди хлопают |sin(14(t − tc))| с tc
  { m: K('3|OpenAI releases ChatGPT.'), f: (s, h) => { const tc = h.W('ChatGPT', 1);
    return { replace: ['foley', 'shake'], cues: [
      { t: tc, snd: 'applause', align: 'span', dur: Math.max(.4, s.dur - tc), gain: -4, what: 'люди в лофте хлопают', vis: 'formula' },
    ] }; } },
  // #123 две рамки с оттисками висят (не удар); третья рамка поднимается ez(tf − .45, .45) — на месте в tf (общий wood.knock в tf)
  { m: K('3|At this point, saying no to the future'), f: (s, h) => { const tf = h.W('future', 1.46);
    return { replace: ['props'], drop: ['stamp'], cues: [
      { t: tf - .45, snd: 'cloth.rustle', gain: -10, pan: .4, what: 'рука Свона поднимает третью рамку к стене', vis: 'formula' },
    ] }; } },
  // #124 табличка «HOBBY: SAYING NO» въезжает в пустую рамку ez(th − .45, .45), кисть уходит ez(th + .15, .3)
  { m: K("3|was basically Intel's hobby."), f: (s, h) => { const th = h.W('hobby', 1.26);
    return { replace: ['props', 'foley'], drop: ['stamp'], cues: [
      { t: th - .45, snd: 'paper.slide', align: 'span', dur: .45, gain: -2, pan: .3, what: 'рука вставляет табличку в новую рамку', vis: 'formula' },
      { t: th, snd: 'wood.knock', gain: -6, pan: .3, what: 'табличка «HOBBY: SAYING NO» встаёт в рамку', vis: 'formula' },
    ] }; } },
  // #125 fabLamps с tf; на «Right» лампа 2 мигает FL = [1, .05, 1, .1, 1, .05, .9] по .07 с с tr − .02
  { m: K('3|But at least Intel still had its factories. Right?'), f: (s, h) => { const tf = h.W('factories', 1.36), tr = h.W('Right', 2.56);
    return { replace: ['foley', 'shake'], cues: [...fabWave(tf, 'огромный цех'),
      { t: tr - .02, snd: 'lamp.flicker', what: 'одна лампа под потолком мигает три раза', vis: 'formula' },
    ] }; } },
];
