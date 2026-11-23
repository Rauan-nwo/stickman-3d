// sound/manual/ch00-03_08.mjs — звук постановки гл. 0, 1, 2, 3, 8 (film/shots/ch00–03.js, ch08.js). Формат — cues_manual.mjs.
import { K } from './common.mjs';
export const PART = [
  // ---------- гл. 0 «The Bell» ----------
  { m: K('0|On Thursday, a record-breaking IPO'), f: (s, h) => { const ts = h.EV(2, h.W('Thursday', .1));   // Дарио бьёт молотком в колокол на «Thursday»; Даниэла хлопает; фотографы со вспышками
    const fl = [[.42, -.45], [1.15, -.45], [1.9, -.45], [.78, .45], [1.55, .45], [2.05, .45]].filter(([t]) => t < s.dur - .05);   // flashes([[.42, 1.15, 1.9], [.78, 1.55, 2.05]])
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
      { t: Math.max(.3, tm - .12), snd: 'paper.handle', gain: -4, what: 'Даниэла ловит листок двумя руками (tc = max(.3, tm − .12))', vis: 'formula' },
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
      { t: .02, snd: 'cloth.rustle', gain: -10, what: 'трейдер 1 показывает вверх (pt с .02)', vis: 'formula' },
      { t: tg + .05, snd: 'cloth.rustle', gain: -4, what: 'трейдер 2 вскидывает руки (hu с tg за .32)', vis: 'formula' },
    ] }; } },
  { m: K("0|TRADER 2: Who's buying?"), f: (s, h) => { const tw = s.whip?.t ?? s.dur * .5, te = h.W('Everyone', tw + .15);   // на «Everyone» все мониторы зала разом зелёные
    return { replace: ['foley', 'shake'], cues: [
      { t: .05, snd: 'chair.creak', gain: -8, what: 'трейдер 2 оборачивается на стуле' },
      { t: te, snd: 'screens.on', what: 'все мониторы зала разом становятся зелёными', vis: 'formula' },
    ] }; } },
  { m: K('0|MUSK: Up thirty-four percent.'), f: (s, h) => { const tw = s.whip?.t ?? 1.5, tj = h.W(/^thirty/i, h.EV(1, .22)), te = h.W('evil', h.EV(3, s.dur * .85));   // +34% на телефоне; вип к помощнице; на «evil» красное слово на планшете
    return { replace: ['foley', 'shake', 'props'], cues: [
      { t: tj, snd: 'ticker.jump', what: 'тикер на телефоне прыгает «+34%»', vis: 'formula' },
      { t: te, snd: 'hit.red', gain: -3, what: 'на планшете пост с красным словом «evil»', vis: 'formula' },
    ] }; } },
  { m: K('0|MUSK: That was February.'), f: (s, h) => { const tf = h.W('February', h.EV(1, .2));
    return { replace: ['foley', 'shake'], cues: [{ t: tf + .05, snd: 'cloth.rustle', gain: -4, what: 'Маск пожимает плечом' }] }; } },
  { m: K('0|AIDE: And now?'), f: (s, h) => { const tr = h.W('rent', h.EV(0, s.dur * .8));   // на «rent» на телефоне падает уведомление PAYMENT RECEIVED
    return { replace: ['foley', 'shake', 'props'], cues: [
      { t: tr, snd: 'notify', what: 'уведомление «PAYMENT RECEIVED»', vis: 'formula' },
      { t: tr, snd: 'phone.buzz', gain: -6, what: 'телефон вибрирует' },
    ] }; } },
  { m: K('0|And its own filing says it will spend up to a'), f: (s, h) => { const tm = h.W('Musk', h.EV(2, 5.42));   // маркер ведёт подсветку строки 1 с .35 за 1.4 (кисть приходит к .35); строка PAYEE загорается с tm за .35 (без руки)
    return { drop: ['marker.hl', 'tag.pop'], cues: [
      { t: .35, snd: 'marker.hl', align: 'span', dur: 1.4, gain: -2, what: 'маркер ведущего ведёт подсветку «up to $120.5 billion»', vis: 'formula' },
      { t: tm, snd: 'marker.hl', align: 'span', dur: .35, gain: -6, what: 'строка PAYEE: SPACEX подсвечивается', vis: 'formula' },
    ] }; } },
  { m: K('0|— (без голоса, музыка)'), f: (s, h) => ({ drop: ['stamp'], cues: [   // печать EVIL: clamp((t − d·.5)/.12) — ложится на слово в d·.5 + .12
    { t: s.dur * .5 + .12, vt: s.dur * .5, snd: 'stamp', gain: 2, what: 'красная печать «EVIL» ложится на название', vis: 'formula' },
  ] }) },
  // ---------- гл. 1 «The Office» (кабинет ведущего; film/shots/ch01.js) ----------
  { m: K('1|HOST: Evening.'), f: (s, h) => { const t0 = h.EV(0, h.W('Evening', 0));   // lampK(t0 + .1, .18); котелок: tip с t0 + .35 за .25, обратно с t0 + .8
    return { replace: ['foley', 'shake'], cues: [
      { t: t0 + .1, snd: 'switch.click', what: 'лампа щёлкает и загорается', vis: 'formula' },
      { t: t0 + .12, snd: 'lamp.on', gain: -4, what: 'нить лампы разгорается', vis: 'formula' },
      { t: t0 + .35, snd: 'cloth.rustle', gain: -6, what: 'ведущий приподнимает котелок', vis: 'formula' },
    ] }; } },
  { m: K('1|Careful with that page.'), f: (s, h) => { const tp = h.W('page', s.snap ?? h.EV(0, .6));   // лист сползает inCubic(t / tp) — к концу быстрее; палец приходит в tp
    return { replace: ['foley', 'shake'], cues: [
      { t: tp * .3, snd: 'paper.slide', align: 'span', dur: Math.max(.25, tp * .7 - .02), gain: -4, what: 'распечатка сползает к краю стола (разгоняется)', vis: 'formula' },
      { t: tp, snd: 'finger.tap', gain: -4, what: 'палец ведущего придавливает лист', vis: 'formula' },
    ] }; } },
  { m: K("1|It's worth more than it looks."), f: (s, h) => { const tw = h.W('worth', h.EV(0, .12));   // up с tw − .05 за .45; обратная сторона (back) при up > .55 ≈ tw + .18
    return { replace: ['foley', 'shake'], cues: [
      { t: tw - .05, snd: 'paper.handle', what: 'ведущий поднимает лист к лампе', vis: 'formula' },
      { t: tw - .2, vt: tw + .18, snd: 'shadow.swell', gain: -6, what: 'сквозь бумагу проступает красное «evil» (нарастание к tw + .18)', vis: 'formula' },
    ] }; } },
  { m: K('1|HOST: One man calls a company evil.'), f: (s, h) => { const te = h.W('evil', h.EV(0, s.snap ?? 1.2));   // круг k = (t − te + .05)/.5
    return { replace: ['foley', 'shake'], cues: [{ t: te - .05, snd: 'marker.circle', align: 'span', dur: .5, what: 'красная ручка обводит «evil»', vis: 'formula' }] }; } },
  { m: K('1|Three months later, he hands it the keys'), f: (s, h) => { const th = h.W('hands', 1.0), tk = h.W('keys', s.snap ?? h.EV(0, 1.56));   // рука вперёд с th − .1 за .4; act.toss t0 tk, dur .2 (отскок 3.6 px — не слышен)
    return { replace: ['foley', 'shake', 'props'], cues: [
      { t: .05, snd: 'key.jingle', gain: -10, what: 'связка ключей покачивается в руке' },
      { t: th - .1, snd: 'key.jingle', gain: -6, what: 'ведущий протягивает связку над столом', vis: 'formula' },
      { t: tk + .2, vt: tk, snd: 'keys.drop', what: 'связка с биркой COLOSSUS падает на стол', vis: 'formula' },
    ] }; } },
  { m: K('1|to the machine he built for his own AI.'), f: (s, h) => { const ta = h.W('AI', s.snap ?? h.EV(0, 1.76));   // пальцы на бирке в ta − .1; переворот f с ta − .05 за .42
    return { replace: ['foley', 'shake', 'props'], cues: [
      { t: ta - .05, snd: 'tag.flip', what: 'бирка поворачивается — на обороте GROK', vis: 'formula' },
      { t: ta, snd: 'key.jingle', gain: -10, what: 'ключи звякают', vis: 'formula' },
    ] }; } },
  { m: K('1|So what changed?'), f: (s, h) => { const tc = h.W('changed', s.snap ?? h.EV(0, .42));   // поворот к доске с 0 (.2); кисть у кнопки в tc; поворот к нам tc + .35
    return { replace: ['foley', 'shake'], cues: [
      { t: 0, snd: 'cloth.rustle', gain: -8, what: 'ведущий поворачивается к доске и тянется', vis: 'formula' },
      { t: tc, snd: 'pin.push', gain: 2, what: 'прикалывает распечатку «evil» к пробковой доске', vis: 'formula' },
    ] }; } },
  { m: K('1|a ghost in a prison cell,'), f: (s, h) => { const tg = h.W('ghost', h.EV(0, .1));   // тень с tg за .55
    return { replace: ['foley', 'shake'], cues: [
      { t: 0, snd: 'tv.hum', align: 'span', dur: s.dur, gain: -6, what: 'гудит телевизор в комнате' },
      { t: tg, snd: 'shadow.swell', what: 'на стене проступает тень человека в робе', vis: 'formula' },
    ] }; } },
  { m: K('1|and a factory in Memphis.'), f: (s, h) => { const tm = h.W('Memphis', h.EV(0, .76));
    return { replace: ['foley', 'shake'], cues: [
      { t: .1, snd: 'steam.puff', gain: -8, what: 'турбины выдыхают пар' },
      { t: tm, snd: 'steam.puff', what: 'на «Memphis» пар гуще (CX.factory puff: tm)', vis: 'formula' },
    ] }; } },
  { m: K('1|But it starts with a warning.'), f: (s, h) => { const tw = h.W('warning', h.EV(0, 1.14));   // палец: outBack с tw − .12 за .3; тень растёт вместе с ним
    return { replace: ['foley', 'shake'], cues: [
      { t: tw - .12, snd: 'cloth.rustle', gain: -6, what: 'ведущий поднимает палец', vis: 'formula' },
      { t: tw - .12, snd: 'shadow.swell', gain: -4, what: 'тень пальца ложится на распечатку', vis: 'formula' },
    ] }; } },
  // ---------- гл. 2 «Two Exits» (film/shots/ch02.js) ----------
  { m: K('2|"summoning the demon."'), f: (s, h) => { const td = h.W('demon', s.snap ?? .7);   // чертёнок outBack с td за .3; подмигивает gauss(td + .45, .12) > .3 — с td + .32
    return { replace: ['foley', 'shake'], cues: [
      { t: td, snd: 'ui.pop', gain: -6, what: 'на слайде проявляется чертёнок', vis: 'formula' },
      { t: td + .32, snd: 'wink', what: 'чертёнок подмигивает', vis: 'formula' },
    ] }; } },
  { m: K("2|STUDENT: So you're against AI?"), f: (s, h) => { const tw = s.whip?.t ?? 1.5, ta = h.W('AI', h.EV(1, .64)), tb = h.W('badly', tw + 1.4);   // рука с 0 за .35; встаёт с ta за .45; Маск разводит руками с tb − .12 за .3
    return { replace: ['foley', 'shake'], cues: [
      { t: 0, snd: 'cloth.rustle', gain: -8, what: 'студентка тянет руку', vis: 'formula' },
      { t: ta, snd: 'chair.creak', gain: -8, what: 'студентка встаёт с места', vis: 'formula' },
      { t: tb - .12, snd: 'cloth.rustle', gain: -6, what: 'Маск разводит руками ладонями к залу', vis: 'formula' },
    ] }; } },
  { m: K('2|In 2015 he co-founded a lab called OpenA'), f: (s, h) => { const to = h.W('OpenAI', s.snap ?? 2.38), p0 = to - 1.15;   // walk 0→p0 − .3 (5 полушагов), поворот p0 − .3, walk p0 − .1→p0 + 1.22 (4, пятится); pen t0 p0, dur 1.2
    return { replace: ['foley', 'shake', 'props'], cues: [
      ...h.STEPS(0, p0 - .3, 5, s.dur).map(t => ({ t, snd: 'step', gain: -8, what: 'Маск идёт к доске', vis: 'formula' })),
      ...h.STEPS(p0 - .1, p0 + 1.22, 4, s.dur).map(t => ({ t, snd: 'step', gain: -10, what: 'Маск пятится вдоль доски, продолжая писать', vis: 'formula' })),
      { t: p0, snd: 'marker.write', align: 'span', dur: 1.2, what: 'маркер пишет «OpenAI — nonprofit»', vis: 'formula' },
    ] }; } },
  { m: K('2|with Sam Altman.'), f: (s, h) => { const ta = h.W('Altman', s.snap ?? .94);   // act.walk t0 0, t1 max(.5, ta − .1), 8 полушагов
    return { replace: ['foley', 'shake'], drop: ['steps'], cues: h.STEPS(0, Math.max(.5, ta - .1), 8, s.dur).map(t => ({ t, snd: 'step', gain: -6, what: 'Альтман входит в кадр шагами', vis: 'formula' })) }; } },
  { m: K('2|Musk pledged up to a billion dollars.'), f: (s, h) => { const tb = h.W('billion', s.snap ?? 1.22), t1 = .32, t2 = Math.min(s.dur - .45, tb + .75), hp = (t2 - t1) / 3;   // handshake t0 0, t1 .32, t2, 3 качания; чек разворачивается с tb за .35
    return { replace: ['foley', 'shake', 'props'], cues: [
      { t: t1, snd: 'photo.pat', gain: -2, what: 'ладони сцепляются — хлопок рукопожатия', vis: 'formula' },
      ...[0, 1, 2].map(k => ({ t: t1 + (k + .25) * hp, snd: 'cloth.rustle', gain: -10, what: `качание рукопожатия ${k + 1}`, vis: 'formula' })),
      { t: tb - .08, snd: 'scroll.unroll', align: 'span', dur: .55, gain: -2, what: 'разворачивается гигантский чек «$1,000,000,000» (FIX_3: tb−.08, .55 с)', vis: 'formula' },
    ] }; } },
  { m: K('2|ALTMAN: A billion?'), f: (s, h) => { const tw = s.whip?.t ?? 1.0, te = h.W('Eventually', tw + .05);   // подмигивание — keys [te + .1, 'wink']
    return { replace: ['foley', 'shake'], cues: [{ t: te + .1, snd: 'wink', what: 'Маск подмигивает', vis: 'formula' }] }; } },
  { m: K('2|Under oath this year'), f: (s, h) => { const t38 = h.W('thirty-eight', s.snap ?? 2.88), st = (t38 - .9) / 6, ch = [',', '0', '0', '0', ',', '1'];   // символ k падает с .5 + k·st за .5 — ложится на стол в 1.0 + k·st (подскок .2)
    return { replace: ['foley', 'shake'], drop: ['extra'], cues: ch.map((c, k) => ({ t: 1.0 + k * st, snd: 'wood.knock', gain: c === ',' ? -10 : -4 - k, what: `«${c}» с чека падает на стол`, vis: 'formula' })) }; } },
  { m: K('2|then suggested folding the lab into Tesl'), f: (s, h) => { const tt = h.W('Tesla', s.snap ?? 1.68);   // стрелка penPath t0 tt − .62, dur .45; TESLA pen t0 tt − .1, dur .55
    return { replace: ['foley', 'shake', 'props'], cues: [
      { t: tt - .62, snd: 'marker.line', align: 'span', dur: .45, what: 'красный маркер ведёт стрелку от «OpenAI»', vis: 'formula' },
      { t: tt - .1, snd: 'marker.write', align: 'span', dur: .55, what: 'маркер пишет «TESLA»', vis: 'formula' },
    ] }; } },
  { m: K('2|MUSK: Merge with Tesla.'), f: (s, h) => { const tt = h.W('Tesla', h.EV(1, .4));   // замах с tt − .45, ладонь на доске в tt (доска вздрагивает)
    return { replace: ['foley', 'shake'], cues: [
      { t: tt, snd: 'photo.pat', what: 'Маск шлёпает ладонью по доске', vis: 'formula' },
      { t: tt + .01, snd: 'wood.knock', gain: -8, what: 'доска вздрагивает', vis: 'formula' },
    ] }; } },
  { m: K('2|MUSK: Then your odds are zero.'), f: (s, h) => { const tz = h.W('zero', s.snap ?? .5);   // penPath t0 tz − .3, dur .55
    return { replace: ['foley', 'shake'], cues: [{ t: tz - .3, snd: 'marker.circle', align: 'span', dur: .55, what: 'маркер рисует жирный ноль', vis: 'formula' }] }; } },
  { m: K('2|ALTMAN: Zero?'), f: (s, h) => { const tw = s.whip?.t ?? .82;   // penPath t0 tw + .12, dur .45
    return { replace: ['foley', 'shake'], cues: [{ t: tw + .12, snd: 'marker.circle', align: 'span', dur: .45, what: 'Маск обводит ноль ещё раз', vis: 'formula' }] }; } },
  { m: K('2|In 2018 he left the board.'), f: (s, h) => { const tl = h.W('left', s.snap ?? 1.14);   // act.toss t0 tl, dur .32, отскок .05 (незаметен)
    return { replace: ['foley', 'shake', 'props'], cues: [
      { t: tl + .32, vt: tl, snd: 'box.tap', what: 'табличка E. MUSK — CO-CHAIR падает в коробку', vis: 'formula' },
    ] }; } },
  { m: K("2|He wasn't the last one"), f: (s, h) => { const tl = h.W('last', h.EV(1, .48)), tk = h.W('walk', s.snap ?? 1.16), tc = .35 + Math.max(.3, tk - .35);   // дверь: inCubic с .35 до tc (захлоп); Маск уходит: подскок |sin 9t| — касание каждые π/9; силуэты в стекле с tl за .5
    return { replace: ['foley', 'shake'], cues: [
      ...[1, 2, 3].map(k => k * Math.PI / 9).filter(t => t < tc - .05).map(t => ({ t, snd: 'step', gain: -10, what: 'Маск с коробкой уходит в проём', vis: 'formula' })),
      { t: .35, snd: 'hinge.creak', align: 'span', dur: tc - .35, gain: -6, what: 'стеклянная дверь закрывается на петлях', vis: 'formula' },
      { t: tc, snd: 'door.slam', what: 'дверь захлопывается за Маском', vis: 'formula' },
      { t: tl, snd: 'shadow.swell', gain: -8, what: 'в матовом стекле проступают силуэты Дарио, Даниэлы и третьего', vis: 'formula' },
    ] }; } },
  { m: K("2|Two years later, one of OpenAI's"), f: (s, h) => { const cyc = 1.35, nm = ['кружку', 'рамку', 'книгу'];   // цикл 1.35 с на вещь: кисть берёт в u .3 (t = i·cyc + .405), опускает в коробку в u .75 (i·cyc + 1.01)
    return { replace: ['foley', 'shake'], drop: ['extra'], cues: [0, 1, 2].flatMap(i => [
      { t: i * cyc + .405, snd: 'paper.handle', gain: -8, what: `Дарио берёт со стола ${nm[i]}`, vis: 'formula' },
      { t: i * cyc + 1.0125, snd: i === 0 ? 'mug.set' : 'box.tap', gain: -6, what: `${nm[i]} ложится в коробку`, vis: 'formula' },
    ]).filter(c => c.t < s.dur - .05) }; } },
  { m: K('2|left with his sister Daniela'), f: (s, h) => { const tc = h.W('colleagues', h.EV(1, 2.32));   // трое встают: rise(i) с tc − .1 + i·.15 за .45; берут коробки lift с tc + .35 + i·.15
    return { replace: ['foley', 'shake'], cues: [
      { t: tc - .1, snd: 'chair.scrape', gain: -10, what: 'в глубине трое поднимаются из-за столов', vis: 'formula' },
      ...[0, 1, 2].map(i => ({ t: tc - .1 + i * .15, snd: 'box.tap', gain: -12 - 2 * i, what: `коллега ${i + 1} встаёт с коробкой в руках (FIX_3: коробки в руках с начала)`, vis: 'formula' })),
    ] }; } },
  { m: K('2|Why?'), f: (s, h) => { const tw = h.W('Why', h.EV(0, 0));   // голова поднимается с tw + .12 за .35
    return { replace: ['foley', 'shake'], cues: [{ t: tw + .12, snd: 'cloth.rustle', gain: -10, what: 'Дарио поднимает голову от коробки', vis: 'formula' }] }; } },
  { m: K('2|DANIELA: Where do we go?'), f: (s, h) => { const tw = s.whip?.t ?? 1.31, tg = h.W('go', h.EV(0, .38)), tn = h.W('no', tw + .9);   // подбрасывает коробку gauss(tg + .12); клапаны с tw + .1 за .4; скотч tp с tn − .35 за .5
    return { replace: ['foley', 'shake'], cues: [
      { t: tg + .12, snd: 'box.tap', gain: -6, what: 'Даниэла перехватывает коробку поудобнее', vis: 'formula' },
      { t: tw + .1, snd: 'box.lid', align: 'span', dur: .4, gain: -4, what: 'Дарио закрывает клапаны коробки', vis: 'formula' },
      { t: tn - .35, snd: 'tape.rip', align: 'span', dur: .5, what: 'скотч катушкой по шву — треск ленты', vis: 'formula' },
    ] }; } },
  { m: K('2|DANIELA: To what?'), f: (s, h) => { const to = h.W('out', h.EV(0, 1.18));   // act.walk Даниэлы t0 0, t1 1.3, 3 полушага; палец на выключателе to − .05, свет гаснет с to за .12
    return { replace: ['foley', 'shake'], drop: ['steps'], cues: [
      ...h.STEPS(0, 1.3, 3, s.dur).map(t => ({ t, snd: 'step', gain: -8, what: 'Даниэла с коробкой идёт к выходу', vis: 'formula' })),
      { t: to, snd: 'switch.click', what: 'Дарио щёлкает выключателем', vis: 'formula' },
      { t: to, snd: 'power.down', gain: -6, what: 'офис гаснет', vis: 'formula' },
    ] }; } },
  { m: K('2|Both had left OpenAI.'), f: (s, h) => { const tl = h.W('left', h.EV(0, .44)), tt = h.W('trusting', h.EV(1, 2.4));   // lampK(tl, off, .25) — ночник гаснет сам; губка: wipe с tt за .9
    return { replace: ['foley', 'shake'], cues: [
      { t: tl, snd: 'switch.click', gain: -6, what: 'щелчок — гаснет последний ночник', vis: 'formula' },
      { t: tl, snd: 'power.down', gain: -4, what: 'ночник гаснет', vis: 'formula' },
      { t: tt, snd: 'eraser', align: 'span', dur: .9, what: 'губка сама стирает строки доски', vis: 'formula' },
    ] }; } },
  { m: K('2|So now there were two sets of exiles'), f: (s, h) => { const te = h.W('exiles', h.EV(1, 1.46)), tw = Math.max(.6, te - .1);   // идут к нам до tw (подскок |sin 9t| — касание каждые π/9); двери sl inCubic с te − .15 до te — хлопок в te
    return { replace: ['foley', 'shake'], drop: ['extra'], cues: [
      ...[1, 2, 3, 4, 5, 6].map(k => k * Math.PI / 9).filter(t => t < tw).map(t => ({ t, snd: 'step', gain: -10, what: 'сплит: Маск и Амодеи идут к нам с коробками', vis: 'formula' })),
      { t: te, snd: 'door.slam', what: 'обе двери хлопают одновременно', vis: 'formula' },
    ] }; } },
  { m: K("2|You'd think that would make them allies."), f: (s, h) => { const ta = h.W('allies', h.EV(1, 1.06));   // трещина сходится с ta − .1 за .6
    return { replace: ['foley', 'shake'], cues: [{ t: ta - .1, snd: 'crack', gain: -2, what: 'трещина между половинами начинает срастаться', vis: 'formula' }] }; } },
  { m: K('2|DARIO: Have you met him?'), f: (s, h) => ({ replace: ['shake'], cues: [] }) },   // только вип-пан — толчок камеры не нужен
  { m: K('2|DARIO: And?'), f: (s, h) => { const te = h.W('enough', s.snap ?? 1.09);   // кисть ставит кружку в te (подскок .15), отпускает te + .2
    return { replace: ['foley', 'shake'], cues: [{ t: te, snd: 'mug.set', what: 'Даниэла ставит кружку на стол — стук', vis: 'formula' }] }; } },
  { m: K('2|Anthropic.'), f: (s, h) => { const ta = h.W('Anthropic', h.EV(0, 0));   // надпись выжигается слева направо с ta за .7 (огонёк на кромке)
    return { replace: ['foley', 'shake', 'props'], cues: [{ t: ta, snd: 'spark', align: 'span', dur: .7, gain: -8, what: 'на вывеске выжигается ANTHROPIC — 2021', vis: 'formula' }] }; } },
  { m: K('2|The pitch was simple'), f: (s, h) => { const tc = h.W('careful', s.snap ?? 1.48), beep = h.EV(1, 2.3);   // табличка встаёт на стол в tc (кисть отпускает tc + .12); огонёк кофемашины мигает с beep
    return { replace: ['foley', 'shake', 'props'], cues: [
      { t: tc, snd: 'paper.place', gain: -2, what: 'Даниэла ставит табличку CAREFUL домиком на стол', vis: 'formula' },
      { t: beep, snd: 'beep', gain: -4, what: 'кофемашина пищит — мигает зелёный огонёк', vis: 'formula' },
    ] }; } },
  { m: K('2|REPORTER: You asked everyone to pause.'), f: (s, h) => { const tp = h.W('pause', h.EV(0, 1.12));   // микрофон идёт к Маску с tp − .2 до tp + .22
    return { replace: ['foley', 'shake'], cues: [{ t: tp - .2, snd: 'cloth.rustle', gain: -10, what: 'репортёр тянет микрофон к Маску', vis: 'formula' }] }; } },
  { m: K('2|On TV he promised'), f: (s, h) => { const tt = h.W('truth-seeking', s.snap ?? 1.78);   // экран за ними загорается с tt за .25
    return { replace: ['foley', 'shake', 'props'], cues: [{ t: tt, snd: 'screens.on', gain: -4, what: 'на экране за ними загорается TRUTHGPT', vis: 'formula' }] }; } },
  { m: K('2|Fast, cheeky'), f: (s, h) => { const tf = h.W('Fast', h.EV(0, 0)), tsc = h.W('science', h.EV(1, 2.62));   // кубик включается с tf + .05 за .2 (вспышка); лицо с tsc за .35
    return { replace: ['foley', 'shake'], drop: ['extra'], cues: [
      { t: tf + .05, snd: 'ui.pop', what: 'на столе включается чёрный кубик Grok — вспышка', vis: 'formula' },
      { t: tsc, snd: 'glint', gain: -6, what: 'на кубике проступают очки и ухмылка', vis: 'formula' },
    ] }; } },
  { m: K('2|GROK: Hello, humans.'), f: (s, h) => { const tw = s.whip?.t ?? 1.32, th = h.W('humans', h.EV(1, .46)), tf = h.W('funny', tw + .1);   // подмигивание gauss(th + .15, .14) > .3 — с th; палец: |sin 10(t − tf)| — касания в tf + kπ/10, затухают exp(−3·)
    return { replace: ['foley', 'shake'], cues: [
      { t: th, snd: 'wink', what: 'Grok подмигивает', vis: 'formula' },
      ...[0, 1, 2].map(k => ({ t: tf + k * Math.PI / 10, snd: 'finger.tap', gain: -2 - 4 * k, what: `Маск стучит пальцем по кубику (${k + 1})`, vis: 'formula' })).filter(c => c.t < s.dur - .03),
    ] }; } },
  { m: K('2|GROK: Define funny.'), f: (s, h) => { const tw = s.whip?.t ?? 1.38, tm = h.W('Me', tw + .02);   // палец на себя: outBack с tm − .1 за .25
    return { replace: ['foley', 'shake'], cues: [{ t: tm - .1, snd: 'cloth.rustle', gain: -8, what: 'Маск показывает пальцем на себя', vis: 'formula' }] }; } },
  { m: K('2|USER: Grok, tell me a joke.'), f: (s, h) => { const tj = h.W('joke', s.snap ?? .74);   // большой палец стучит до tj (|sin 22t|), в tj смахивает «отправить» — пузырь улетает за .3
    return { replace: ['foley', 'shake'], cues: [
      { t: 0, snd: 'typing.phone', align: 'span', dur: tj, gain: -8, what: 'инженер печатает в телефон большим пальцем', vis: 'formula' },
      { t: tj, snd: 'msg.send', what: 'отправляет — пузырь улетает со свистом', vis: 'formula' },
    ] }; } },
  { m: K("2|USER: That's not a joke."), f: (s, h) => { const tm = h.W('me', h.EV(0, 1.36));   // кубик трясётся от смеха с tm
    return { replace: ['foley', 'shake'], cues: [{ t: tm, snd: 'bot.giggle', what: 'кубик Grok хихикает, трясётся', vis: 'formula' }] }; } },
  { m: K('2|Its name was Grok.'), f: (s, h) => { const tg = h.W('Grok', s.snap ?? .84);   // буквы печатаются с tg за .45
    return { replace: ['foley', 'shake', 'props'], cues: [{ t: tg, snd: 'type.run', align: 'span', dur: .45, what: 'на боку кубика печатаются буквы GROK', vis: 'formula' }] }; } },
  { m: K('2|He built one in Memphis'), f: (s, h) => { const tm = h.W('Memphis', h.EV(0, .64)), tf = h.W('factory', s.snap ?? 2.16);   // пар гуще на tm (CX.factory puff); окна загораются с tf по .05 на окно
    return { replace: ['foley', 'shake'], cues: [
      { t: tm, snd: 'steam.puff', gain: -8, what: 'турбины выдыхают пар', vis: 'formula' },
      { t: tf, snd: 'switch.click', what: 'окна старого завода загораются', vis: 'formula' },
      { t: tf + .02, snd: 'flood.on', gain: -8, what: 'свет в цеху разгорается', vis: 'formula' },
    ] }; } },
  { m: K('2|He called it Colossus.'), f: (s, h) => { const tc = h.W('Colossus', s.snap ?? .46);   // неон с tc за .15, мигает до tc + .12
    return { replace: ['foley', 'shake', 'props'], cues: [
      { t: tc, snd: 'switch.click', what: 'над проходом загорается надпись COLOSSUS', vis: 'formula' },
      { t: tc, snd: 'lamp.on', gain: -6, what: 'неон гудит, мигнув', vis: 'formula' },
    ] }; } },
  { m: K('2|WORKER: Where does this one go?'), f: (s, h) => { const tg = h.W('go', h.EV(1, .54));   // приседает с tg за .35 — ящик на полу в tg + .35 (кисти отпускают tg + .38)
    return { replace: ['foley', 'shake'], cues: [{ t: tg + .35, snd: 'crate.set', what: 'рабочий ставит ящик сервера на пол', vis: 'formula' }] }; } },
  { m: K("2|FOREMAN: Wherever there's room."), f: (s, h) => { const tw = s.whip?.t ?? 1.61;   // бригадир машет с начала; после вип-пана рабочий зажат между стойками
    return { replace: ['foley', 'shake'], cues: [
      { t: .05, snd: 'cloth.rustle', gain: -8, what: 'бригадир машет рукой', vis: 'formula' },
      { t: tw + .15, snd: 'cloth.rustle', gain: -8, what: 'рабочий зажат боком между стойками', vis: 'formula' },
    ] }; } },
  { m: K('2|FOREMAN: Make room.'), f: (s, h) => { const tr = h.W('room', h.EV(0, .2));   // пинок: удар в tr (искра, стойка задвигается за .2); шаг-пинок act.walk tr − .3→tr + .25 (1)
    return { replace: ['foley', 'shake'], cues: [
      { t: tr, snd: 'metal.clunk', what: 'бригадир пинает стойку', vis: 'formula' },
      { t: tr, snd: 'spark', what: 'искра в точке удара', vis: 'formula' },
      ...h.STEPS(tr - .3, tr + .25, 1, s.dur).map(t => ({ t, snd: 'step', gain: -6, what: 'нога опускается после пинка', vis: 'formula' })),
    ] }; } },
  { m: K('2|Colossus. Built for Grok.'), f: (s, h) => { const tg = h.W('Grok', s.snap ?? 1.5);   // ладонь шлёпает бирку в tg
    return { replace: ['foley', 'shake', 'props'], cues: [{ t: tg, snd: 'tag.slap', what: 'ладонь шлёпает бирку PROPERTY OF GROK на дверцу стойки', vis: 'formula' }] }; } },
  { m: K("2|to buy OpenAI's nonprofit outright."), f: (s, h) => { const to = h.W('outright', s.snap ?? 2.16);   // конверт вползает с to − .35 за .5; Альтман поворачивается to + .15
    return { replace: ['foley', 'shake', 'props'], cues: [
      { t: to - .35, snd: 'paper.slide', align: 'span', dur: .5, what: 'под дверь подсовывают толстый конверт OFFER', vis: 'formula' },
      { t: to + .15, snd: 'cloth.rustle', gain: -10, what: 'Альтман поворачивает голову на шорох', vis: 'formula' },
    ] }; } },
  { m: K('2|MUSK: Ninety-seven point four billion.'), f: (s, h) => { const tb = h.W('billion', h.EV(1, .96));   // ценник поднимается outBack с tb − .1 за .3
    return { replace: ['foley', 'shake'], drop: ['extra'], cues: [
      { t: .03, snd: 'phone.line', align: 'span', dur: .9, gain: -6, what: 'телефонная линия между окнами' },
      { t: tb - .1, snd: 'cloth.rustle', gain: -10, what: 'Маск поднимает палец (FIX_3 #95: ценника нет)', vis: 'formula' },
      { t: tb, snd: 'type.run', align: 'span', dur: .3, gain: -6, what: 'плашка-титр $97.4B печатается', vis: 'formula' },
    ] }; } },
  { m: K('2|ALTMAN: No thank you.'), f: (s, h) => { const tt = h.W('Twitter', s.snap ?? 1.72);   // большой палец стучит до tt; на tt плашка $9.74 BILLION outBack за .25
    return { replace: ['foley', 'shake', 'props'], cues: [
      { t: .05, snd: 'typing.phone', align: 'span', dur: Math.max(.3, tt - .05), gain: -8, what: 'Альтман печатает ответ большим пальцем', vis: 'formula' },
      { t: tt, snd: 'ui.pop', gain: -2, what: 'на экране всплывает $9.74 BILLION', vis: 'formula' },
    ] }; } },
  { m: K('2|Meanwhile, Musk sued OpenAI and Altman'), f: (s, h) => { const ts = h.W('sued', h.EV(1, .88)), tb = h.W('business', h.EV(2, 5.24));   // иск идёт к клерку с ts − .7 за .5; act.press t0 ts — штамп касается; копилка переворачивается с tb за .3
    return { replace: ['foley', 'shake', 'props'], cues: [
      { t: Math.max(0, ts - .7), snd: 'paper.handle', what: 'Маск передаёт толстый иск клерку', vis: 'formula' },
      { t: ts, snd: 'stamp', what: 'клерк штампует MUSK v. ALTMAN', vis: 'formula' },
      { t: tb, snd: 'tag.flip', what: 'на копилке NONPROFIT переворачивается в FOR PROFIT', vis: 'formula' },
    ] }; } },
  { m: K('2|And this May, a jury threw out his lawsuit.'), f: (s, h) => { const tt = h.W('threw', s.snap ?? 1.28);   // молоток бьёт в tt; иск соскальзывает с tt + .05 за .5 — на полу в tt + .55; листы разлетаются с tt + .5
    return { replace: ['foley', 'shake'], cues: [
      { t: tt, snd: 'gavel', what: 'молоток судьи бьёт по подставке', vis: 'formula' },
      { t: tt + .05, snd: 'paper.slide', align: 'span', dur: .45, gain: -6, what: 'иск соскальзывает со стола секретаря', vis: 'formula' },
      { t: tt + .55, snd: 'paper.place', what: 'иск падает на пол', vis: 'formula' },
      { t: tt + .52, snd: 'paper.flap', gain: -8, what: 'листы разлетаются по полу', vis: 'formula' },
    ] }; } },
  { m: K('2|Not on the merits.'), f: (s, h) => { const tl = h.W('long', s.snap ?? 2.47), t0 = .25, st = Math.max(.3, tl - .3 - t0) / 3;   // 3 листка по одному: i-й отрывается в t0 + i·st, падает за st·1.12; штамп TOO LATE outCubic с tl за .15
    return { replace: ['foley', 'shake', 'props'], drop: ['extra'], cues: [
      ...[0, 1, 2].map(i => ({ t: t0 + i * st, snd: 'page.tear', gain: -6 - 2 * i, what: `листок календаря ${i + 1} отрывается и падает`, vis: 'formula' })),
      { t: tl + .05, vt: tl, snd: 'stamp', what: 'штамп TOO LATE', vis: 'formula' },
    ] }; } },
  { m: K('2|Musk called it "a calendar technicality"'), f: (s, h) => { const ta = h.W('appeal', h.EV(1, 3.26));   // папка поднимается outBack с ta − .1 за .3
    return { replace: ['foley', 'shake', 'props'], cues: [{ t: ta - .1, snd: 'paper.handle', what: 'Маск поднимает папку APPEAL', vis: 'formula' }] }; } },
  // ---- шаблоны гл. 2 своей постановкой ----
  { m: K('2|A year later, he decided to do it himself.'), f: (s, h) => { const tl = h.W('later', h.EV(0, .26)), th = h.W('himself', h.EV(1, 1.84));   // листок 2014 надрывается с tl за .25, отрывается и падает из кадра с th − .3 за .7
    return { replace: ['foley', 'shake', 'year'], drop: ['page.tear', 'page.turn', 'paper.place'], cues: [
      { t: tl, snd: 'page.tear', gain: -4, what: 'листок 2014 надрывается', vis: 'formula' },
      { t: th - .3, snd: 'paper.flap', gain: -4, what: 'листок 2014 отрывается и падает вниз из кадра — под ним 2015', vis: 'formula' },
    ] }; } },
  { m: K("2|It didn't."), f: (s, h) => ({ replace: ['card', 'foley'], drop: ['marker.write', 'marker.line', 'crack'], cues: [   // трещина лопается outBack с .2 (крошки .2–.9); текст пишется с .3 за .35; подчёркивание с .75 за .3
    { t: .2, snd: 'crack', gain: -2, what: 'трещина за карточкой с хрустом лопается обратно', vis: 'formula' },
    { t: .22, snd: 'crumble', gain: -8, what: 'летят крошки', vis: 'formula' },
    { t: .3, snd: 'marker.write', align: 'span', dur: .35, what: 'пишется «It didn’t.»', vis: 'formula' },
    { t: .75, snd: 'marker.line', align: 'span', dur: .3, what: 'подчёркивание «didn’t»', vis: 'formula' },
  ] }) },
  { m: K('2|In March 2023, Musk signed an open lette'), f: (s, h) => { const tl = h.W('letter', h.EV(1, 2.94));   // act.pen «Elon Musk» t0 tl − .55, dur .7 (кисть с ручкой приходит к t0)
    return { replace: ['foley', 'shake', 'props'], drop: ['marker.write'], cues: [
      { t: tl - .55, snd: 'marker.write', align: 'span', dur: .7, gain: -2, what: 'рука Маска ведёт ручкой подпись «Elon Musk»', vis: 'formula' },
    ] }; } },
  { m: K('2|asking the whole industry to pause training'), f: (s, h) => { const ts = h.EV(1, h.W('six', 4.26));   // песок сыплется до ts, на ts струйка замирает; «6 MONTHS» outBack с ts (не печатается)
    return { replace: ['foley'], drop: ['sand.pour', 'type.run'], cues: [
      { t: 0, snd: 'sand.pour', align: 'span', dur: ts, gain: -8, what: 'в песочных часах сыплется песок', vis: 'formula' },
    ] }; } },
  { m: K('2|And he gave Grok a home'), f: (s, h) => { const tx = h.EV(1, 2.2), to = h.EV(2, 4.48);   // карточка Grok запрыгивает outBack с tx за .35; OWNER: E. MUSK печатается с to за .4
    return { replace: ['foley', 'props'], drop: ['notify', 'type.run', 'ui.pop'], cues: [
      { t: tx, snd: 'ui.pop', what: 'кубик Grok запрыгивает карточкой в ленту X', vis: 'formula' },
      { t: to, snd: 'type.run', align: 'span', dur: .4, what: 'в шапке печатается OWNER: E. MUSK', vis: 'formula' },
    ] }; } },
  { m: K('2|GROK: Your subscription renewed.'), f: (s, h) => { const tr = h.EV(1, .48);   // TT.phone: пузырь Grok at .05, плашка at tr
    return { replace: ['foley', 'props'], drop: ['ui.pop', 'notify'], cues: [
      { t: .05, snd: 'ui.pop', gain: -2, what: 'пузырь чата от Grok «Your subscription renewed.»', vis: 'formula' },
      { t: tr, snd: 'notify', what: 'плашка SUBSCRIPTION RENEWED ✓', vis: 'formula' },
    ] }; } },
  { m: K('2|Unanimously.'), f: (s, h) => { const tu = h.EV(0, .02) + .15;   // галочки падают разом outBack с tu за .2; подсветки строк нет (hlAt 1e6)
    return { replace: ['foley'], drop: ['marker.hl', 'ticks.marks'], cues: [
      { t: tu, snd: 'ticks.marks', align: 'span', dur: .3, what: 'во все клетки разом падают галочки', vis: 'formula' },
    ] }; } },
  // ---------- гл. 3 «Evil» (film/shots/ch03.js) ----------
  // удары боксёра (boxerHit): такт 1/3 с, руки по очереди, перчатка касается лапы при u = .3 — t = (n + .3)/3; punch.pad — одна запись удара (span .25 = 1 хлопок)
  { m: K('3|If the reports are right'), f: (s, h) => { const tb = h.W('boxing', h.EV(1, 2.56)), P = [];   // GY.gong(t − tb)
    for (let n = 0; (n + .3) / 3 < s.dur - .05; n++) P.push((n + .3) / 3);
    return { replace: ['foley', 'shake'], drop: ['punch.pad', 'extra'], cues: [
      ...P.map((t, n) => ({ t, snd: 'punch.pad', align: 'span', dur: .25, gain: n % 2 ? -10 : -8, pan: n % 2 ? .15 : -.15, what: `боксёр бьёт по лапе тренера (${n % 2 ? 'правой' : 'левой'})`, vis: 'formula' })),
      { t: tb, snd: 'boxing.bell', what: 'гонг', vis: 'formula' },
    ] }; } },
  { m: K("3|with your opponent's coach."), f: (s, h) => { const tc = h.W('coach', s.snap ?? 1.08), P = [];   // удары продолжаются (лапы вздрагивают); тренер разворачивается к нам с tc − .12 — RIVAL
    for (let n = 0; (n + .3) / 3 < s.dur - .05; n++) P.push((n + .3) / 3);
    return { replace: ['foley', 'shake', 'props'], cues: [
      ...P.map((t, n) => ({ t, snd: 'punch.pad', align: 'span', dur: .25, gain: -12, what: 'удар по лапе (за кадром, лапа вздрагивает)', vis: 'formula' })),
      { t: tc - .12, snd: 'cloth.rustle', gain: -8, what: 'тренер разворачивается к нам — на футболке RIVAL', vis: 'formula' },
    ] }; } },
  { m: K('3|Sooner or later, the coach notices.'), f: (s, h) => { const tn = h.W('notices', s.snap ?? 1.22), P = [];   // удары до stop = tn + .1; лапы опускаются с tn за .35
    for (let n = 0; (n + .3) / 3 < tn + .1; n++) P.push((n + .3) / 3);
    return { replace: ['foley', 'shake'], cues: [
      ...P.map((t, n) => ({ t, snd: 'punch.pad', align: 'span', dur: .25, gain: n % 2 ? -8 : -6, what: 'боксёр бьёт по лапе', vis: 'formula' })),
      { t: tn, snd: 'cloth.rustle', gain: -6, what: 'тренер опускает лапы', vis: 'formula' },
    ] }; } },
  { m: K('3|COACH: Who are you training for?'), f: (s, h) => { const tw = s.whip?.t ?? 1.48, tn = h.W('Nobody', tw + .02);   // боксёр отводит глаза с tn за .25 (перчатки у груди)
    return { replace: ['foley', 'shake'], cues: [{ t: tn, snd: 'cloth.rustle', gain: -10, what: 'боксёр отводит глаза, перчатки у груди', vis: 'formula' }] }; } },
  { m: K('3|COACH: Then why is your shirt on backwards?'), f: (s, h) => {   // лапы: toss t0 .25 dur .4 (h 40) и t0 .33 dur .38 — на настиле в .65 и .71; поворот .5; act.walk .62→2.3, 8 полушагов
    return { replace: ['foley', 'shake'], drop: ['steps', 'tag.pop', 'extra'], cues: [
      { t: .65, snd: 'box.set', gain: -4, what: 'лапы падают на настил (левая .65, правая .71 — один звук)', vis: 'formula' },
      ...h.STEPS(.62, 2.3, 8, s.dur).map(t => ({ t, snd: 'step', gain: -8, what: 'тренер уходит с ринга', vis: 'formula' })),
    ] }; } },
  { m: K('3|So why would a company pick a fight'), f: (s, h) => { const tr = h.W('richest', h.EV(1, 1.88));   // табличка на шнурах падает outBack с tr за .4 (доходит ≈ tr + .25), качается с tr + .45
    return { replace: ['foley', 'shake', 'props'], cues: [
      { t: tr + .25, snd: 'metal.clunk', gain: -4, what: 'табличка RICHEST MAN ON EARTH падает на шнурах над Маском', vis: 'formula' },
      { t: tr + .45, snd: 'lamp.swing', gain: -10, what: 'табличка качается на шнурах', vis: 'formula' },
    ] }; } },
  { m: K("3|Musk's public reaction?"), f: (s, h) => { const tr = h.W('reaction', s.snap ?? .66);   // телефон к груди с tr − .28 до tr + .02; вторая кисть tr − .05→tr + .2; большие пальцы стучат с tr + .25
    return { replace: ['foley', 'shake'], cues: [
      { t: tr - .28, snd: 'cloth.rustle', gain: -8, what: 'Маск поднимает телефон к груди', vis: 'formula' },
      { t: tr + .25, snd: 'typing.phone', align: 'span', dur: Math.max(.3, s.dur - tr - .3), gain: -6, what: 'большие пальцы над экраном', vis: 'formula' },
    ] }; } },
  { m: K('3|And what would he do about it?'), f: (s, h) => { const ti = h.W('it', s.snap ?? .88);   // кисть с телефоном к столу ti − .35→ti; телефон на столе в ti
    return { replace: ['foley', 'shake'], cues: [{ t: ti, snd: 'wood.knock', gain: -4, what: 'Маск кладёт телефон экраном вниз на стол', vis: 'formula' }] }; } },
  { m: K('3|Musk himself pointed to the bias.'), f: (s, h) => { const tb = h.W('bias', s.snap ?? 1.42);   // палец: jab = |sin 13(t − tb + .08)|·exp(−2.5(t − tb)) — у экрана в tb + .04 и tb + .28
    return { replace: ['foley', 'shake'], cues: [
      { t: tb + .04, snd: 'finger.tap', gain: -2, what: 'Маск тычет пальцем в экран телефона', vis: 'formula' },
      { t: tb + .28, snd: 'finger.tap', gain: -6, what: 'второй тычок', vis: 'formula' },
    ] }; } },
  { m: K("3|Either way, he wasn't done."), f: (s, h) => { const td = h.W('done', s.snap ?? 1.2);   // act.pick t0 td − .05 (кисть на телефоне), к груди к td + .3
    return { replace: ['foley', 'shake'], cues: [
      { t: td - .05, snd: 'wood.knock', gain: -12, what: 'кисть берёт телефон со стола', vis: 'formula' },
      { t: td, snd: 'cloth.rustle', gain: -6, what: 'Маск поднимает телефон к груди', vis: 'formula' },
    ] }; } },
  { m: K('3|Their AI, he said'), f: (s, h) => { const th = h.W('hates', h.EV(1, 1.78)), t1 = th - .3;   // лист: .12 до t1, потом выезжает до конца плана (inOutSine)
    return { replace: ['foley', 'shake'], cues: [
      { t: 0, snd: 'printer', align: 'span', dur: Math.max(.3, t1), gain: -4, what: 'принтер печатает, лист выходит с первого кадра (FIX_3 #130)', vis: 'formula' },
      { t: t1, snd: 'printer', align: 'span', dur: s.dur - t1 - .05, gain: -2, what: 'лист ползёт наружу из щели', vis: 'formula' },
    ] }; } },
  { m: K('3|Fix it."'), f: (s, h) => { const tf = h.W('Fix', h.EV(0, 0));   // лист падает плашмя с tf за .3 (на столе в tf + .3); последняя строка краснеет с tf + .2
    return { replace: ['foley', 'shake'], cues: [
      { t: tf, snd: 'paper.flap', gain: -6, what: 'лист выпадает из щели принтера', vis: 'formula' },
      { t: tf + .3, snd: 'paper.place', what: 'лист ложится плашмя на стол', vis: 'formula' },
      { t: tf + .2, snd: 'hit.red', gain: -6, what: 'строка «Fix it.» краснеет, «evil» обведено', vis: 'formula' },
    ] }; } },
  { m: K('3|Which raises a question'), f: (s, h) => { const tq = h.W('question', h.EV(1, .66));   // диск разгоняется inCubic с tq за .6; наезд с tq − .1
    return { replace: ['foley', 'shake'], cues: [{ t: tq, snd: 'meter.spin', align: 'span', dur: Math.max(.4, s.dur - tq - .05), what: 'диск электросчётчика крутится быстрее', vis: 'formula' }] }; } },
  { m: K('3|Because first, meet the man'), f: (s, h) => { const tr = h.W('richest', s.snap ?? 2.54);   // $ outBack с tr; тень поворачивает голову A.turn(tr − .05, 8 кадров)
    return { replace: ['foley', 'shake', 'props'], cues: [
      { t: tr, snd: 'tv.blip', gain: -4, what: 'на экране ТВ проступает знак $', vis: 'formula' },
      { t: tr - .05, snd: 'shadow.swell', gain: -6, what: 'тень у ТВ поворачивает голову к экрану', vis: 'formula' },
    ] }; } },
  { m: K('3|Anthropic never said publicly'), f: (s, h) => { const tp = h.W('plug', s.snap ?? 2.38);   // рука входит tp − 1.25, кулак на вилке tp − .85; рывок tp − .02 за .14; искра tp
    return { replace: ['foley', 'shake'], cues: [
      { t: tp - 1.25, snd: 'cloth.rustle', gain: -10, what: 'рука Дарио входит в кадр', vis: 'formula' },
      { t: tp - .02, snd: 'cable.unplug', what: 'рука выдёргивает вилку из розетки', vis: 'formula' },
      { t: tp, snd: 'spark', what: 'искра', vis: 'formula' },
    ] }; } },
  { m: K('3|About a month later, Anthropic announced'), f: (s, h) => { const ta = h.W('announced', s.snap ?? 1.84);   // пробка вылетает в ta (бутылка отдаёт), Даниэла смеётся (keys laugh в ta), бокал наполняется с ta за .6
    return { replace: ['foley', 'shake'], drop: ['extra', 'cork.pop'], cues: [
      { t: ta, snd: 'cork.pop', what: 'из бутылки вылетает пробка, струя пены', vis: 'formula' },
      { t: ta + .1, snd: 'laugh.woman', gain: -6, what: 'Даниэла смеётся', vis: 'formula' },
    ] }; } },
  { m: K('3|raised thirty billion dollars more.'), f: (s, h) => { const tt = h.W('thirty', h.EV(0, .22));   // SERIES G печатается с tt за .45, $30 BILLION — tt + .4…tt + .9
    return { replace: ['foley', 'shake', 'props'], cues: [{ t: tt, snd: 'type.run', align: 'span', dur: .9, gain: -2, what: 'на экране печатается SERIES G — $30 BILLION', vis: 'formula' }] }; } },
  { m: K('3|DANIELA: Thirty billion.'), f: (s, h) => { const tw = s.whip?.t ?? 1.37, tb = h.W('billion', h.EV(0, .32)), tc = h.W('comments', tw + .5);   // бокал по дуге tb − .15→tb + .2; телефон к карману tc − .2→tc + .15, уходит в карман с tc + .1 за .22
    return { replace: ['foley', 'shake'], cues: [
      { t: tb - .15, snd: 'glass.lift', what: 'Даниэла поднимает бокал', vis: 'formula' },
      { t: tc + .1, snd: 'cloth.slide', what: 'Дарио прячет телефон в карман брюк', vis: 'formula' },
    ] }; } },
  { m: K('3|DANIELA: Too late.'), f: (s, h) => { const tl = h.W('late', s.snap ?? .52);   // уведомление сверху с tl − .05 за .3 — ответ Маска готовым
    return { replace: ['foley', 'shake'], cues: [{ t: tl - .05, snd: 'notify', gain: -2, what: 'на телефоне приходит уведомление — ответ Маска', vis: 'formula' }] }; } },
  { m: K('3|DARIO: Do we answer him?'), f: (s, h) => { const tw = s.whip?.t ?? .96, th = h.W('him', h.EV(0, .4));   // телефон к Даниэле th − .2→th + .15; после вип-пана она печатает на ноутбуке
    return { replace: ['foley', 'shake'], drop: ['extra'], cues: [
      { t: th - .2, snd: 'cloth.rustle', gain: -8, what: 'Дарио протягивает телефон Даниэле', vis: 'formula' },
      { t: tw + .05, snd: 'keyboard', align: 'span', dur: Math.max(.3, s.dur - tw - .1), gain: -10, what: 'Даниэла печатает на ноутбуке', vis: 'formula' },
    ] }; } },
  { m: K('3|DARIO: Why not?'), f: (s, h) => { const tb = h.W('busy', h.EV(0, .93));   // deskPhones(t − tb) — звонят с tb
    return { replace: ['foley', 'shake'], cues: [{ t: tb, snd: 'phone.ring', align: 'span', dur: Math.max(.4, s.dur - tb), what: 'за стеклом звонят все телефоны', vis: 'formula' }] }; } },
  { m: K('3|They were busy.'), f: (s, h) => { const tb = h.W('busy', h.EV(0, .2));   // act.toss t0 tb − .2, dur .2 — стопка на столике в tb, отскок 14 px за .2
    return { replace: ['foley', 'shake', 'props'], cues: [
      { t: tb, snd: 'stack.drop', what: 'на столик шлёпается стопка контрактов CLAUDE', vis: 'formula' },
      { t: tb + .05, snd: 'paper.flap', gain: -10, what: 'листы приподнимаются', vis: 'formula' },
    ] }; } },
  { m: K('3|Businesses kept signing up'), f: (s, h) => { const tc = h.W('climbing', s.snap ?? 3.02);   // линия к tc на .8, дальше уходит за верх за .4; герои оборачиваются tc + .05 / tc + .15
    return { replace: ['foley', 'shake', 'props'], drop: ['extra'], cues: [
      { t: tc - .1, snd: 'map.route', align: 'span', dur: .5, gain: -2, what: 'линия графика уходит за верх экрана', vis: 'formula' },
    ] }; } },
  { m: K('3|Now jump to January 2026.'), f: (s, h) => ({ replace: ['foley', 'shake'], cues: [   // инженеры печатают весь план (typeL/typeR)
    { t: .05, snd: 'keyboard', align: 'span', dur: s.dur - .1, gain: -12, what: 'инженеры печатают', vis: 'formula' },
  ] }) },
  { m: K("3|Musk's engineers are building Grok"), f: (s, h) => { const tf = h.W('fast', h.EV(0, 1.98));   // кисти бегают по клавиатурам; кубик подрастает outBack с tf за .22
    return { replace: ['foley', 'shake'], cues: [
      { t: .05, snd: 'keyboard', align: 'span', dur: s.dur - .1, gain: -10, what: 'кисти бегают по клавиатурам', vis: 'formula' },
      { t: tf, snd: 'ui.pop', what: 'кубик Grok подрастает рывком', vis: 'formula' },
    ] }; } },
  { m: K('3|And according to reporter Kylie Robison'), f: (s, h) => ({ replace: ['foley'], cues: [] }) },   // подчёркивание — маркер шаблона (template marker.hl); фоли-дубль убран
  { m: K('3|The Information later reported'), f: (s, h) => ({ replace: ['foley'], cues: [] }) },
  { m: K("3|Claude. Anthropic's AI."), f: (s, h) => { const tc = Math.max(.2, h.W('Claude', .2));   // окно чата outBack с tc за .22; код ответа льётся с tc + .15 за 1.2
    return { replace: ['foley', 'shake', 'props'], cues: [
      { t: tc, snd: 'ui.pop', what: 'на мониторе открывается окно чата CLAUDE (via CURSOR)', vis: 'formula' },
      { t: tc + .15, snd: 'type.run', align: 'span', dur: 1.2, gain: -10, what: 'в чате льётся код ответа', vis: 'formula' },
    ] }; } },
  { m: K('3|ENGINEER: Claude, write me a function.'), f: (s, h) => { const tw = s.whip?.t ?? 1.93, tf = h.W('function', h.EV(0, 1.2));   // код с tf за .8; соседка поворачивается A.turn(tw + .05)
    return { replace: ['foley', 'shake'], cues: [
      { t: tf, snd: 'keyboard', align: 'span', dur: .8, gain: -6, what: 'по экрану льётся код', vis: 'formula' },
      { t: tw + .05, snd: 'chair.creak', gain: -10, what: 'инженер 2 поворачивается к соседу', vis: 'formula' },
    ] }; } },
  { m: K('3|ENGINEER: Why?'), f: (s, h) => { const tw = s.whip?.t ?? .68, tt = h.W('theirs', h.EV(0, 1.24));   // инженер поворачивается с 0, соседка с tw − .1; палец в экране: tap = |sin 18(t − tt)| — касания tt, tt + π/18, tt + 2π/18
    return { replace: ['foley', 'shake'], cues: [
      { t: 0, snd: 'chair.creak', gain: -10, what: 'инженер поворачивается к соседке', vis: 'formula' },
      { t: tw - .1, snd: 'chair.creak', gain: -12, what: 'соседка поворачивается', vis: 'formula' },
      ...[0, 1, 2].map(k => ({ t: tt + k * Math.PI / 18, snd: 'finger.tap', gain: -4 - 4 * k, what: `инженер 2 тычет пальцем в окно чата (${k + 1})`, vis: 'formula' })).filter(c => c.t < s.dur - .03),
    ] }; } },
  { m: K('3|Then the screens went grey.'), f: (s, h) => { const tg = h.W('grey', s.snap ?? .94);   // экраны гаснут с tg − .25 за .6; печать до tg + .25; отшатываются outBack с tg + .35
    return { replace: ['foley', 'shake'], cues: [
      { t: .05, snd: 'keyboard', align: 'span', dur: Math.max(.3, tg + .2), gain: -12, what: 'инженеры печатают', vis: 'formula' },
      { t: tg - .25, snd: 'screens.off', what: 'мониторы гаснут от дальних к ближним', vis: 'formula' },
      { t: tg + .35, snd: 'chair.creak', gain: -8, what: 'инженеры отшатываются от экранов', vis: 'formula' },
    ] }; } },
  { m: K('3|ENGINEER: Hello?'), f: (s, h) => { const tg = h.W('gone', h.EV(1, .86));   // костяшки по монитору: kt = .12, .27, .42; оборачивается A.turn(tg − .05)
    return { replace: ['foley', 'shake'], cues: [
      ...[.12, .27, .42].map((t, k) => ({ t, snd: 'knock', gain: -2 - 2 * k, what: `инженер стучит костяшками по монитору (${k + 1})`, vis: 'formula' })),
      { t: tg - .1, snd: 'chair.creak', gain: -10, what: 'оборачивается к соседке — растерян', vis: 'formula' },
      { t: tg - .05, snd: 'cloth.rustle', align: 'span', dur: .4, gain: -12, what: 'поворот через профиль (FIX_3: до tg+.33)', vis: 'formula' },
    ] }; } },
  { m: K('3|Being cut off, he wrote'), f: (s, h) => ({ replace: ['foley'], cues: [] }) },   // пост печатает шаблон (typing.post); фоли «пост печатается» на 3.6 — дубль
  { m: K('3|Musk had written one.'), f: (s, h) => ({ replace: ['foley'], cues: [] }) },   // пост печатает шаблон; «keyboard» под курсор — лишний
  { m: K("3|Grok's did not."), f: (s, h) => { const tn = h.W('not', h.EV(1, .5));   // кубик оседает с tn за .3, облачко изо рта
    return { replace: ['foley', 'shake'], cues: [{ t: tn, snd: 'bot.sigh', what: 'кубик Grok вздыхает — оседает', vis: 'formula' }] }; } },
  // ---------- гл. 8 «The Office» (финал; film/shots/ch08.js) ----------
  { m: K('8|HOST: Evil, in February.'), f: (s, h) => { const te = h.EV(0, h.W('Evil', 0));   // лист поднимается к лампе с te + .02 за .45
    return { replace: ['foley', 'shake'], cues: [{ t: te + .02, snd: 'paper.handle', what: 'ведущий поднимает распечатку к лампе', vis: 'formula' }] }; } },
  { m: K('8|Paid, by May.'), f: (s, h) => { const tp = h.EV(0, h.W('Paid', 0));   // блик идёт по штампу с tp за .7
    return { replace: ['foley', 'shake', 'props'], cues: [
      { t: tp, snd: 'glint', what: 'блик лампы бежит по красному штампу PAID', vis: 'formula' },
    ] }; } },
  { m: K('8|HOST: And the receipt goes'), f: (s, h) => { const tr = h.W('receipt', h.EV(0, .2));   // act.walk t0 0, t1 d + .45, 9 полушагов; складывает с tr за .4
    return { replace: ['foley', 'shake'], drop: ['steps'], cues: [
      ...h.STEPS(0, s.dur + .45, 9, s.dur).map((t, k) => ({ t, snd: 'step', gain: -6, pan: k % 2 ? .1 : -.1, what: `ведущий идёт к сейфу — шаг ${k + 1}`, vis: 'formula' })),
      { t: tr, snd: 'paper.fold', what: 'складывает лист пополам двумя руками', vis: 'formula' },
    ] }; } },
  { m: K('8|where all good receipts go.'), f: (s, h) => { const tg = h.W('go', s.snap ?? h.EV(0, 1.28));   // walk −.3→.3 (1 шаг), поворот tg − .05, walk tg + .12→tg + .7 (1 шаг); абажур качается с 0 (затухает)
    return { replace: ['foley', 'shake'], drop: ['lamp.swing', 'steps'], cues: [
      { t: 0, snd: 'lamp.swing', gain: -6, what: 'абажур качается — скрип цепочки (затухает)', vis: 'formula' },
      ...h.STEPS(-.3, .3, 1, s.dur).map(t => ({ t, snd: 'step', gain: -6, what: 'ведущий доходит — последний шаг', vis: 'formula' })),
      { t: tg - .05, snd: 'cloth.rustle', gain: -6, what: 'ведущий поворачивается к сейфу (3/4 → профиль)', vis: 'formula' },
      ...h.STEPS(tg + .12, tg + .7, 1, s.dur).map(t => ({ t, snd: 'step', gain: -4, what: 'шаг к сейфу', vis: 'formula' })),
    ] }; } },
  { m: K('8|HOST: Some words get deleted.'), f: (s, h) => { const td = h.W('deleted', s.snap ?? h.EV(0, .74)), rel = td + .4;   // кисть на крестовине к .4; тянет с td − .05 за .45 (до .42); дальше дверца открывается сама rel→rel + .5; блик gauss(td + .6)
    return { replace: ['foley', 'shake'], drop: ['safe.open', 'glint'], cues: [
      { t: .4, snd: 'metal.clunk', gain: -10, what: 'кисть берётся за крестовину', vis: 'formula' },
      { t: td - .05, snd: 'safe.open', what: 'рука тянет — тяжёлая дверца трогается с места', vis: 'formula' },
      { t: rel, snd: 'hinge.creak', align: 'span', dur: .5, gain: -4, what: 'дверца доворачивается на петлях до конца', vis: 'formula' },
      { t: td + .6, snd: 'glint', gain: -2, what: 'блик латунного ключа внутри', vis: 'formula' },
    ] }; } },
  { m: K('8|These ones got invoiced.'), f: (s, h) => { const ti = h.W('invoiced', s.snap ?? h.EV(0, .62));   // лист ставится в ti; блик gauss(ti + .15)
    return { replace: ['foley', 'shake'], drop: ['paper.place', 'glint'], cues: [
      { t: ti, snd: 'paper.place', what: 'сложенный лист встаёт вплотную к ключу', vis: 'formula' },
      { t: ti + .15, snd: 'glint', gain: -6, what: 'блик ключа', vis: 'formula' },
    ] }; } },
  { m: K('8|— (без голоса'), f: (s, h) => ({ replace: ['foley', 'shake'], drop: ['safe.close', 'safe.handle', 'switch.click'], cues: [   // как film/shots/ch08.js: ладонь на дверце tc0=.3, ведёт до щелчка tc1=.9 (шаг .3→.95); крестовина 1.0→1.3; lampK(1.27, off, .12)
    { t: .3, snd: 'hinge.creak', align: 'span', dur: .6, gain: -2, what: 'дверца поворачивается на петлях', vis: 'formula' },
    ...h.STEPS(.3, .95, 1, s.dur).map(t => ({ t, snd: 'step', gain: -8, what: 'ведущий шагает за дверцей', vis: 'formula' })),
    { t: .9, snd: 'safe.close', what: 'дверца сейфа захлопывается', vis: 'formula' },
    { t: 1.0, snd: 'safe.handle', align: 'span', dur: .3, what: 'кисть поворачивает крестовину на 90°', vis: 'formula' },
    { t: 1.27, snd: 'switch.click', what: 'лампа гаснет', vis: 'formula' },
  ] }) },
];
