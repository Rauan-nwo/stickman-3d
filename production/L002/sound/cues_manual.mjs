// sound/cues_manual.mjs — звук планов пилота L002 с настоящими героями (гл. 0, 1, 8): время — по тем же формулам, по которым
// film/shots/ch00.js, ch01.js, ch08.js двигают героев и вещи (s.snap, s.whip, s.ev — h.EV(часть, запас), слово голоса — h.W('слово', запас)).
// План ищется по ключу 'глава|начало текста' (как film/keys.js), поэтому переживает перенумерацию. t — секунды от начала плана.
// replace — какие общие правила cues.mjs отключить для плана (их заменяет постановка):
//   'foley' (фоли по словам события), 'shake' (толчок без вещи), 'props' (штамп/бирка из события), 'snap', 'beats', 'flash', 'pan', 'cut', 'year', 'doc', 'card', 'whip'.
// duck: N — своё приглушение звука под словами (дБ), в том числе у «главных» (хук: колокол и зал −15…−24 под речью, раскрываются в паузах; голос ≥ 12 дБ над остальным).
// Главы 2–7 пока без постановки: для них работают общие правила + cues_extra.mjs (когда исполнители поставят героев — сюда по образцу).

let TIMING = null; export const setTiming = t => { TIMING = t; };
const K = key => { const i = key.indexOf('|'), ch = +key.slice(0, i), pre = key.slice(i + 1); return s => s.ch === ch && s.text.startsWith(pre); };

export const BED_OVERRIDE = [];

export const MANUAL = [
  // ---------- гл. 0 «The Bell» ----------
  { m: K('0|On Thursday, a record-breaking IPO'), f: (s, h) => { const ts = h.EV(2, h.W('Thursday', .1));   // Дарио бьёт молотком в колокол на «Thursday»; Даниэла хлопает; фотографы со вспышками
    const fl = [[.42, -.45], [1.3, -.45], [1.95, -.45], [.82, .45], [1.62, .45]].filter(([t]) => t < s.dur - .05);
    return { replace: ['foley', 'flash', 'shake'], cues: [
      { t: ts, snd: 'bell.strike', gain: 6, duck: -15, what: 'молоток бьёт в колокол (под «Thursday» приглушён, звон раскрывается в паузах фразы)', vis: 'formula' },
      { t: h.W('a', .9) - .45, snd: 'crowd.cheer', align: 'span', dur: s.dur - h.W('a', .9) + .45, gain: -4, duck: -18, what: 'зал биржи ликует после удара, Даниэла хлопает (волной в паузе после «Thursday»)' },
      { t: 0, snd: 'confetti.fall', align: 'span', dur: s.dur, gain: -8, duck: -10, what: 'конфетти падают' },
      ...fl.map(([t, p], k) => ({ t, snd: 'shutter', gain: -3 - (k % 2) * 2, duck: -12, pan: p, what: `вспышка фотографа ${k + 1}`, vis: 'flash' })),
    ] }; } },
  { m: K('0|rang the bell in New York.'), f: (s, h) => { const ts = h.W('bell', s.snap ?? h.EV(0, .68));   // второй удар; волна звука сдувает конфетти к камере
    return { replace: ['foley', 'shake'], cues: [
      { t: ts, snd: 'bell.strike', gain: 5, duck: -15, what: 'второй удар молотком в колокол (звон раскрывается после «New York»)', vis: 'formula' },
      { t: h.W('York', s.dur - .4) + .3, snd: 'crowd.cheer', align: 'span', dur: .5, gain: 4, duck: -24, what: 'зал ликует в паузе после фразы' },
      { t: ts + .05, snd: 'whoosh.air', align: 'onset', gain: -4, duck: -10, what: 'волна звука сдувает конфетти к камере' },
      { t: ts + .05, snd: 'confetti.fall', align: 'span', dur: Math.max(.4, s.dur - ts - .05), gain: -4, duck: -10, what: 'конфетти летят к камере' },
    ] }; } },
  { m: K('0|And some of that money is headed to a man'), f: (s, h) => { const tm = h.W('money', h.EV(1, .58));   // из конфетти падает листок-счёт, на «money» переворачивается
    return { replace: ['foley', 'shake', 'props'], cues: [
      { t: 0, snd: 'confetti.fall', align: 'span', dur: s.dur, gain: -8, what: 'дождь конфетти' },
      { t: 0, snd: 'applause', align: 'span', dur: s.dur, gain: -12, what: 'Дарио и Даниэла аплодируют' },
      { t: .05, snd: 'paper.flap', gain: -6, what: 'листок кувыркается в конфетти' },
      { t: tm, snd: 'page.turn', what: 'счёт переворачивается: INVOICE $1,250,000,000 / MONTH', vis: 'formula' },
    ] }; } },
  { m: K("0|who called this company's AI evil."), f: (s, h) => { const te = h.W('evil', h.EV(1, 1.76));   // на «evil» экран телефона вспыхивает красным EVIL, кадр наезжает
    return { replace: ['foley', 'shake', 'props'], cues: [
      { t: te, snd: 'hit.red', what: 'экран телефона вспыхивает красным «EVIL»', vis: 'formula' },
      { t: te, snd: 'phone.buzz', gain: -6, what: 'телефон вибрирует' },
    ] }; } },
  { m: K('0|TRADER: Look at it go.'), f: (s, h) => { const tg = h.W('go', h.EV(1, .42));   // на «go» лента прыгает зелёным, трейдер 2 вскидывает руки
    return { replace: ['foley', 'shake', 'props'], cues: [
      { t: tg, snd: 'ticker.jump', what: 'лента прыгает: ANT $83.00 → $111.50', vis: 'formula' },
      { t: tg + .05, snd: 'cloth.rustle', gain: -4, what: 'трейдер 2 вскидывает руки' },
    ] }; } },
  { m: K("0|TRADER 2: Who's buying?"), f: (s, h) => { const tw = s.whip?.t ?? s.dur * .5, te = h.W('Everyone', tw + .15);   // на «Everyone» все мониторы зала разом зелёные
    return { replace: ['foley', 'shake'], cues: [
      { t: .05, snd: 'chair.creak', gain: -8, what: 'трейдер 2 оборачивается на стуле' },
      { t: te, snd: 'screens.on', what: 'все мониторы зала разом становятся зелёными', vis: 'formula' },
    ] }; } },
  { m: K('0|MUSK: Up thirty-four percent.'), f: (s, h) => { const tw = s.whip?.t ?? 1.5, tj = h.W(/^thirty/i, h.EV(1, .22)), te = h.W('evil', h.EV(3, s.dur * .85));   // +34% на телефоне; вип к помощнице; на «evil» красное слово на планшете
    return { replace: ['foley', 'shake', 'props'], cues: [
      { t: tj, snd: 'ticker.jump', what: 'тикер на телефоне прыгает «+34%»', vis: 'formula' },
      { t: tw + .25, snd: 'cloth.rustle', gain: -8, what: 'помощница с планшетом' },
      { t: te, snd: 'hit.red', gain: -3, what: 'на планшете пост с красным словом «evil»', vis: 'formula' },
    ] }; } },
  { m: K('0|MUSK: That was February.'), f: (s, h) => { const tf = h.W('February', h.EV(1, .2));
    return { replace: ['foley', 'shake'], cues: [{ t: tf + .05, snd: 'cloth.rustle', gain: -4, what: 'Маск пожимает плечом' }] }; } },
  { m: K('0|AIDE: And now?'), f: (s, h) => { const tr = h.W('rent', h.EV(0, s.dur * .8));   // на «rent» на телефоне падает уведомление PAYMENT RECEIVED
    return { replace: ['foley', 'shake', 'props'], cues: [
      { t: tr, snd: 'notify', what: 'уведомление «PAYMENT RECEIVED»', vis: 'formula' },
      { t: tr, snd: 'phone.buzz', gain: -6, what: 'телефон вибрирует' },
    ] }; } },
  // ---------- гл. 1 «The Office» (кабинет ведущего) ----------
  { m: K('1|HOST: Evening.'), f: (s, h) => { const t0 = h.EV(0, h.W('Evening', 0));
    return { replace: ['foley', 'shake'], cues: [
      { t: t0, snd: 'switch.click', what: 'лампа щёлкает и загорается', vis: 'formula' },
      { t: t0 + .03, snd: 'lamp.on', gain: -4, what: 'нить лампы разгорается' },
      { t: t0 + .25, snd: 'cloth.rustle', gain: -6, what: 'ведущий приподнимает котелок' },
    ] }; } },
  { m: K('1|Careful with that page.'), f: (s, h) => { const tp = h.W('page', s.snap ?? h.EV(0, .6));
    return { replace: ['foley', 'shake'], cues: [
      { t: .05, snd: 'paper.slide', align: 'span', dur: Math.max(.3, tp - .1), gain: -4, what: 'распечатка сползает к краю стола' },
      { t: tp, snd: 'photo.pat', what: 'палец ведущего придавливает лист', vis: 'formula' },
    ] }; } },
  { m: K("1|It's worth more than it looks."), f: (s, h) => { const tw = h.W('worth', h.EV(0, .12));
    return { replace: ['foley', 'shake'], cues: [
      { t: tw, snd: 'paper.handle', what: 'ведущий поднимает лист к лампе', vis: 'formula' },
      { t: tw + .35, snd: 'shadow.swell', gain: -6, what: 'сквозь бумагу проступает красное «evil»' },
    ] }; } },
  { m: K('1|HOST: One man calls a company evil.'), f: (s, h) => { const te = h.W('evil', h.EV(0, s.snap ?? 1.2));
    return { replace: ['foley', 'shake'], cues: [{ t: te, snd: 'marker.circle', align: 'span', dur: .6, what: 'красная ручка обводит «evil»', vis: 'formula' }] }; } },
  { m: K('1|Three months later, he hands it the keys'), f: (s, h) => { const th = h.W('hands', 1.0), tk = h.W('keys', s.snap ?? h.EV(0, 1.56));
    return { replace: ['foley', 'shake', 'props'], cues: [
      { t: .05, snd: 'key.jingle', gain: -10, what: 'связка ключей покачивается в руке' },
      { t: th, snd: 'key.jingle', gain: -6, what: 'ведущий протягивает связку' },
      { t: tk + .06, vt: tk, snd: 'keys.drop', what: 'связка с биркой COLOSSUS падает на стол', vis: 'formula' },
    ] }; } },
  { m: K('1|to the machine he built for his own AI.'), f: (s, h) => { const ta = h.W('AI', s.snap ?? h.EV(0, 1.76));
    return { replace: ['foley', 'shake', 'props'], cues: [
      { t: ta, snd: 'tag.flip', what: 'бирка поворачивается — на обороте GROK', vis: 'formula' },
      { t: ta + .04, snd: 'key.jingle', gain: -10, what: 'ключи звякают' },
    ] }; } },
  { m: K('1|So what changed?'), f: (s, h) => { const tc = h.W('changed', s.snap ?? h.EV(0, .42));
    return { replace: ['foley', 'shake'], cues: [
      { t: tc - .15, snd: 'paper.handle', gain: -4, what: 'ведущий берёт распечатку' },
      { t: tc, snd: 'pin.push', gain: 2, what: 'прикалывает распечатку «evil» к пробковой доске', vis: 'formula' },
    ] }; } },
  { m: K('1|a ghost in a prison cell,'), f: (s, h) => { const tg = h.W('ghost', h.EV(0, .1));
    return { replace: ['foley', 'shake'], cues: [
      { t: 0, snd: 'tv.hum', align: 'span', dur: s.dur, gain: -6, what: 'гудит телевизор в комнате' },
      { t: tg, snd: 'shadow.swell', what: 'на стене проступает тень человека в робе', vis: 'formula' },
    ] }; } },
  { m: K('1|and a factory in Memphis.'), f: (s, h) => { const tm = h.W('Memphis', h.EV(0, .76));
    return { replace: ['foley', 'shake'], cues: [
      { t: .1, snd: 'steam.puff', gain: -8, what: 'турбины выдыхают пар' },
      { t: tm, snd: 'steam.puff', what: 'на «Memphis» пар гуще', vis: 'formula' },
    ] }; } },
  { m: K('1|But it starts with a warning.'), f: (s, h) => { const tw = h.W('warning', h.EV(0, 1.14));
    return { replace: ['foley', 'shake'], cues: [
      { t: tw - .05, snd: 'cloth.rustle', gain: -4, what: 'ведущий поднимает палец' },
      { t: tw + .05, snd: 'shadow.swell', gain: -4, what: 'тень пальца ложится на распечатку' },
    ] }; } },
  // ---------- гл. 2–4 (исполнитель A, film/shots/ch02–04.js): постановка совпадает с колонкой «событие» — общий словарь ставит звук
  // на те же слова (W_/EV); здесь только то, что постановка добавила сверх шотлиста ----------
  { m: K('3|About a month later, Anthropic announced'), f: (s, h) => { const ta = h.W('announced', s.snap ?? 1.84);   // пробка на «announced»; Даниэла смеётся (keys laugh), бокал наполняется за 0.6 с
    return { replace: [], cues: [
      { t: ta + .15, snd: 'laugh.woman', gain: -6, what: 'Даниэла смеётся (keys: laugh на «announced»)', vis: 'formula' },
      { t: ta + .65, snd: 'glass.clink', gain: -8, what: 'бокал наполнился — лёгкий звон (налив «pour» в синтезе — шум, не берём)' },
    ] }; } },
  { m: K("4|INMATE: Hey. Didn't you own that?"), f: (s, h) => ({ replace: [], cues: [
    { t: 0, snd: 'tv.hum', align: 'span', dur: s.dur, gain: -6, what: 'гудит ТВ с эфиром биржи (без голосов эфира)' },
    { t: h.W('that', s.whip?.t ?? 1) , snd: 'cloth.rustle', gain: -6, what: 'заключённый показывает на экран' },
  ] }) },
  { m: K('4|INMATE: What happened?'), f: (s, h) => ({ replace: [], cues: [{ t: 0, snd: 'tv.hum', align: 'span', dur: s.dur, gain: -6, what: 'гудит ТВ' }] }) },
  { m: K('4|He has asked for a presidential pardon'), f: (s, h) => ({ replace: [], cues: [
    { t: .05, snd: 'tv.hum', align: 'span', dur: s.dur - .05, gain: -8, what: 'гудит ТВ' },
    { t: .1, snd: 'paper.handle', gain: -8, what: 'лист на колене Бэнкман-Фрида' },
  ] }) },
  { m: K('4|And on Thursday, he could only watch.'), f: (s, h) => ({ replace: [], cues: [{ t: 0, snd: 'tv.hum', align: 'span', dur: s.dur, gain: -6, what: 'гудит ТВ, свет экрана на лице' }] }) },
  // ---------- гл. 5–7 (исполнитель B, film/shots/ch05–07.js): то же — сверх шотлиста ----------
  { m: K('5|The NAACP went to court'), f: (s, h) => ({ replace: [], cues: [
    { t: h.W('court', s.snap ?? s.dur * .5) - .1, snd: 'paper.handle', gain: -4, what: 'соседка поднимает иск COMPLAINT над головой', vis: 'formula' },
  ] }) },
  { m: K('5|GROK: Is that bad?'), f: (s, h) => ({ replace: [], cues: [{ t: h.W('bad', .4) + .2, snd: 'drip', gain: -10, what: 'капля пота у кубика' }] }) },
  { m: K("7|He's the landlord."), f: (s, h) => { const tl = h.W('landlord', s.snap ?? .5);
    return { replace: [], cues: [{ t: tl + .45, snd: 'key.jingle', gain: -4, what: 'Маск ловит связку ключей', vis: 'formula' }] }; } },
  // ---------- гл. 8 «The Office» (финал) ----------
  { m: K('8|HOST: Evil, in February.'), f: (s, h) => { const te = h.EV(0, h.W('Evil', 0));
    return { replace: ['foley', 'shake'], cues: [{ t: te, snd: 'paper.handle', what: 'ведущий поднимает распечатку к лампе', vis: 'formula' }] }; } },
  { m: K('8|Paid, by May.'), f: (s, h) => { const tp = h.EV(0, h.W('Paid', 0));
    return { replace: ['foley', 'shake', 'props'], cues: [
      { t: tp, snd: 'glint', what: 'блик лампы бежит по красному штампу PAID', vis: 'formula' },
    ] }; } },
  { m: K('8|HOST: And the receipt goes'), f: (s, h) => { const tr = h.W('receipt', h.EV(0, .2));
    return { replace: ['foley', 'shake'], cues: [
      { t: 0, snd: 'steps', align: 'span', dur: s.dur, gain: -6, what: 'ведущий идёт к сейфу' },
      { t: tr, snd: 'paper.fold', what: 'складывает лист пополам', vis: 'formula' },
    ] }; } },
  { m: K('8|where all good receipts go.'), f: (s, h) => { const tg = h.W('go', s.snap ?? h.EV(0, 1.28));
    return { replace: ['foley', 'shake'], cues: [
      { t: tg - .1, snd: 'cloth.rustle', gain: -4, what: 'ведущий поворачивается к сейфу' },
      { t: tg, snd: 'lamp.swing', gain: -2, what: 'лампа качается — скрип цепочки', vis: 'formula' },
    ] }; } },
  { m: K('8|HOST: Some words get deleted.'), f: (s, h) => { const td = h.W('deleted', s.snap ?? h.EV(0, .74));
    return { replace: ['foley', 'shake'], cues: [
      { t: td, snd: 'safe.open', what: 'дверца сейфа уходит', vis: 'formula' },
      { t: td + .55, snd: 'glint', gain: -2, what: 'блик латунного ключа внутри' },
    ] }; } },
  { m: K('8|These ones got invoiced.'), f: (s, h) => { const ti = h.W('invoiced', s.snap ?? h.EV(0, .62));
    return { replace: ['foley', 'shake'], cues: [
      { t: ti, snd: 'paper.place', what: 'лист ложится рядом с ключом', vis: 'formula' },
      { t: ti + .1, snd: 'glint', gain: -6, what: 'блик ключа' },
    ] }; } },
  { m: K('8|— (без голоса'), f: (s, h) => ({ replace: ['foley', 'shake'], cues: [   // дверца захлопывается (.15→.55), ручка поворачивается (.8→1.2), лампа гаснет (core: d·0.6)
    { t: .55, snd: 'safe.close', what: 'дверца сейфа захлопывается', vis: 'formula' },
    { t: .8, snd: 'safe.handle', what: 'ручка поворачивается', vis: 'formula' },
    { t: s.dur * .6, snd: 'switch.click', what: 'лампа гаснет', vis: 'formula' },
  ] }) },
];
