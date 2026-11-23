// sound/manual/ch04-07.mjs — звук постановки гл. 4, 5, 6, 7 (film/shots/ch04–07.js). Формат — cues_manual.mjs.
// Время — формулы постановки (film/shots/chNN.js, act.js): press t0 = касание, toss t0 + dur = приземление, walk — h.STEPS, pen/penPath — span.
import { K } from './common.mjs';
// все вхождения слова в плане (как wordsOf в ch06.js: W0 от конца предыдущего вхождения + .02)
const WS = (s, h, re) => { const out = []; let t0 = s.start; for (let i = 0; i < 6; i++) { const a = h.wordAt(re, t0, s.end); if (a == null) break; out.push(a - s.start); t0 = a + .02; } return out; };
// пик свиста вип-пана (как в cues.mjs: tw − .1 + WHIP_DUR / 2) — для планов, где вип есть в постановке, а в шотлисте s.whip нет
const WHIP = (tw, what) => ({ t: tw - .1 + .09, snd: 'whoosh.whip', align: 'apex', what, vis: 'motion' });
const F = (t, snd, what, o = {}) => ({ t, snd, what, vis: 'formula', ...o });
export const PART = [
  // ====================================================================================================================
  // гл. 6 «The Deal» (film/shots/ch06.js)
  // ====================================================================================================================
  // #239 титр: penPath t0 = d·.45, dur .7 — ручка ставит подпись под названием
  { m: s => s.ch === 6 && s.loc === 'T-title', f: (s, h) => ({ replace: ['foley', 'shake'], drop: ['extra'], cues: [
    F(s.dur * .45, 'marker.write', 'ручка ставит подпись под титром', { align: 'span', dur: .7, gain: -3 }),
  ] }) },
  // #241 walk t0 0 … t1 th − .3 (9 полушагов); рука из-за спины: hand th − .36 → th (лупа вверх)
  { m: K("6|Musk goes to meet Anthropic's team himself."), f: (s, h) => { const th = h.W('himself', s.snap ?? h.EV(1, 1.9));
    return { replace: ['foley', 'shake', 'props'], cues: [
      ...h.STEPS(0, th - .3, 9, s.dur).map((t, i) => F(t, 'step', `Маск идёт перед шеренгой: шаг ${i + 1}`, { gain: -9 - (i % 2) })),
      F(th - .36, 'cloth.rustle', 'Маск достаёт лупу из-за спины', { gain: -8 }),
      F(th - .04, 'glass.lift', 'лупа EVIL DETECTOR поднята к лицу', { gain: -4 }),
    ] }; } },
  // #243 на «Evil» глаз в линзе растёт (outBack .3); на «sir» STAFFER вытягивается (ts − .02, .22)
  { m: K('6|MUSK: You. Evil?'), f: (s, h) => { const te = h.W('Evil', h.EV(0, 1.3)), ts = h.W('sir', s.dur * .8);
    return { replace: ['foley', 'shake'], cues: [
      F(te, 'glint', 'в линзе увеличивается глаз Маска', { gain: -5 }),
      F(ts - .02, 'cloth.rustle', 'STAFFER вытягивается в струнку', { gain: -6 }),
    ] }; } },
  // #244 стрелка мечется с t = 0 (sin 26t · e^−.9t), рука почти неподвижна
  { m: K('6|MUSK: You?'), f: (s, h) => ({ replace: ['foley', 'shake'], cues: [F(.02, 'needle', 'стрелка на ручке лупы мечется', { gain: -3 })] }) },
  // #245 на «enough» стрелка на OK (.25), с te + .35 лупа опускается к бедру (.5)
  { m: K('6|MUSK: Good enough.'), f: (s, h) => { const te = h.W('enough', s.snap ?? h.EV(0, .1));
    return { replace: ['foley', 'shake'], cues: [F(te, 'needle', 'стрелка встаёт на OK'), F(te + .35, 'cloth.rustle', 'Маск опускает лупу к бедру', { gain: -7 })] }; } },
  // #247 penPath t0 tsg − .1, dur .55
  { m: K('6|On May 3, they signed.'), f: (s, h) => { const tsg = h.EV(1, h.W('signed', s.dur * .6));
    return { replace: ['foley', 'shake'], cues: [F(tsg - .1, 'marker.write', 'рука ручкой расписывается на линии SIGNATURE', { align: 'span', dur: .55 })] }; } },
  // #250 лист въезжает под ладонью юриста (th − .45 … th); вип на Дарио в постановке (tw = d·.55), в шотлисте whip нет; Дарио ручкой на второй лист (tp − .3)
  { m: K('6|LAWYER: Sign here.'), f: (s, h) => { const th = h.W('here', h.EV(0, .3)), tw = s.whip?.t ?? s.dur * .55, tp = s.dur * .85;
    return { replace: ['foley', 'shake'], cues: [
      F(Math.max(0, th - .45), 'paper.slide', 'юрист ладонью двигает договор по столу', { align: 'span', dur: th - Math.max(0, th - .45), gain: -3 }),
      F(th, 'photo.pat', 'ладонь прижимает договор к столу', { gain: -6 }),
      ...(s.whip ? [] : [WHIP(tw, 'вип-пан вставка → DARIO (в постановке)')]),
      F(tp - .3, 'cloth.rustle', 'Дарио показывает ручкой на второй лист', { gain: -10 }),
    ] }; } },
  // #251 закладки: press t0 = каждое «here» (до випа видна только первая); подпись Маска: writeHand t0 = 4-е «here», .45 с
  { m: K('6|LAWYER: And here. And here.'), f: (s, h) => { const ws = WS(s, h, /^here[.,?!]*$/i), tw = s.whip?.t ?? .75, tab = ws[0] ?? .1, tSig = ws[3] ?? s.dur * .82;
    return { replace: ['foley', 'shake', 'props'], drop: ['extra'], cues: [
      // три закладки — на каждое «here» юриста (как tabT в film/shots/ch06.js), act_scan: press ×3
      ...[0, 1, 2].map(i => F(ws[i] ?? tab + i * .3, 'tag.slap', `юрист прижимает закладку SIGN HERE №${i + 1} к краю листа`, { gain: -2 - i })),
      F(tSig, 'marker.write', 'размашистая подпись Маска ручкой', { align: 'span', dur: .45 }),
    ] }; } },
  // #253 press t0 = tc («Claude»), hold .12
  { m: K('6|The machine built for Grok would now run Claude.'), f: (s, h) => { const tc = h.W('Claude', s.snap ?? h.EV(0, 2.2));
    return { replace: ['props', 'foley'], cues: [F(tc, 'stamp', 'рука ведущего бьёт штампом PAID по слову evil')] }; } },
  // #255 сплит: счёт COST переворачивается в чек RENT (tr − .1, .35); Дарио протягивает чек (tr, .4)
  { m: K('6|For Musk, it turned his biggest cost into rent.'), f: (s, h) => { const tr = h.EV(1, h.W('rent', s.dur * .7));
    return { replace: ['foley', 'shake'], drop: ['page.turn'], cues: [
      F(tr - .1, 'page.turn', 'Маск переворачивает счёт COST — это чек RENT', { gain: -2 }),
      F(tr, 'paper.handle', 'Дарио протягивает такой же чек', { gain: -8, pan: .3 }),
    ] }; } },
  // #256 экран: фура на схеме трогается (tc − .2, 1.4 с); слайд 2 с tsg − .5; крест (tsg, .45); Дарио поворачивается (tsg − .15)
  { m: K('6|For Anthropic, it was the fastest way to get more'), f: (s, h) => { const tc = h.W('chips', h.EV(0, 2.58)), tsg = h.W('single', h.EV(1, 3.82));
    return { replace: ['foley', 'shake'], cues: [
      F(tc - .2, 'tv.blip', 'на экране фура с ящиками чипов едет к COLOSSUS 1', { gain: -6 }),
      F(tsg - .5, 'tv.blip', 'слайд: чертёж NEW DATA CENTER', { gain: -6 }),
      F(tsg - .15, 'cloth.rustle', 'Дарио поворачивается к экрану', { gain: -10 }),
      F(tsg, 'marker.cross', 'красный крест по чертежу', { align: 'span', dur: .45, gain: -2 }),
    ] }; } },
  // #257 кивки (tn); записка SORRY: комкается с tso − .55 (.3 с), toss t0 tso − .12, dur .38 → в корзину
  { m: K('6|Both sides got what they needed.'), f: (s, h) => { const tn = h.EV(0, h.W('needed', s.dur * .3)), tso = h.EV(1, h.W('sorry', s.dur * .8));
    return { replace: ['foley', 'shake', 'props'], drop: ['extra'], cues: [
      F(tn, 'cloth.rustle', 'Маск и Дарио кивают', { gain: -10 }),
      F(tso - .55, 'paper.crumple', 'Маск комкает записку SORRY', { align: 'span', dur: .3, gain: -2 }),
      F(tso - .12, 'paper.flap', 'бросок комка', { gain: -10 }),
      F(tso + .38, 'paper.place', 'комок падает в корзину (FIX_3: tso+.38)', { gain: -5 }),
    ] }; } },
  // #258 pick t0 tm − .3 (календарь из папки, поднят к tm + .05); щелчок пальцами: snapLines с tt («time»)
  { m: K('6|ACCOUNTANT: They pay monthly?'), f: (s, h) => { const tm = h.W('monthly', h.EV(0, .42)), tt = h.W('time', s.dur * .8);
    return { replace: ['foley', 'shake'], cues: [
      F(tm - .3, 'paper.handle', 'бухгалтер вынимает календарь из папки', { gain: -4 }),
      F(tm - .25, 'paper.slide', 'календарь выходит из папки', { align: 'span', dur: .3, gain: -8 }),
      F(tt, 'finger.snap', 'Маск щёлкает пальцами'),
    ] }; } },
  // #259 счёт под ладонью ложится (te − .45 … te); Маск: кисть на листе в tdt, лист едет .3 с, слетает (.55 с) за край стола
  { m: K('6|ACCOUNTANT: And we pay for the electricity?'), f: (s, h) => { const te = h.W('electricity', h.EV(0, .88)), tdt = h.W('Details', s.dur * .75);
    return { replace: ['foley', 'shake', 'props'], cues: [
      F(te - .45, 'paper.slide', 'рука бухгалтера несёт счёт ELECTRICITY — MEMPHIS', { align: 'span', dur: .45, gain: -6 }),
      F(te, 'paper.place', 'счёт лёг на стол'),
      F(tdt, 'paper.slide', 'Маск смахивает счёт по столу', { align: 'span', dur: .3, gain: -2 }),
      F(tdt + .3, 'paper.flap', 'счёт слетает со стола за край', { gain: -4 }),
    ] }; } },
  // #260 палец Дарио ведёт подсветку TERM (ts − .05, .45); ладонь Маска стучит: |sin 16(t − tb)| = 0 — касания tb + k·π/16
  { m: K('6|DARIO: Why short?'), f: (s, h) => { const ts = h.W('short', h.EV(0, .18)), tb = h.W('back', s.dur * .75);
    const taps = [0, 1, 2].map(k => tb + k * Math.PI / 16).filter(t => t < s.dur - .05);
    return { replace: ['foley', 'shake', 'props'], cues: [
      F(ts - .05, 'finger.tap', 'палец Дарио на строке TERM', { gain: -6 }),
      F(ts - .05, 'marker.hl', 'подсветка TERM идёт за пальцем', { align: 'span', dur: .45, gain: -6 }),
      ...taps.map((t, i) => F(t, 'wood.knock', `ладонь Маска хлопает по столу (${i + 1})`, { gain: -4 - 2 * i })),
    ] }; } },
  // #261 press t0 = «Ninety»: стикер 90 DAYS шлёпается на договор
  { m: K('6|DARIO: And if you do?'), f: (s, h) => { const tn = h.W('Ninety', s.dur * .6);
    return { replace: ['foley', 'shake', 'props'], cues: [F(tn, 'tag.slap', 'Маск шлёпает стикер 90 DAYS на договор')] }; } },
  // #263 endGate: створки расходятся с to за .55 с
  { m: K('6|Musk kept a door open.'), f: (s, h) => { const to = h.W('open', s.snap ?? h.EV(0, 1.12));
    return { replace: ['foley', 'shake'], cues: [F(to, 'gate.open', 'ворота в торцевой стене зала расходятся — полоса света'),
      F(to, 'hinge.creak', 'створки ворот', { align: 'span', dur: .55, gain: -8 })] }; } },
  // #264 маркер в руке ведёт подсветку (docHL; звук — шаблон marker.hl), убираю дубль фоли marker.line
  { m: K("6|The short lease, Reuters reported, was SpaceX's"), f: (s, h) => ({ replace: ['foley', 'shake'], cues: [] }) },
  // #266 docHL: три строки, hlAt = EV(1) + .05, шаг .3, каждая .38
  { m: K('6|And Fortune reported he reserved the right to'), f: (s, h) => { const hl = h.EV(1, s.dur * .5) + .05;
    return { drop: ['marker.hl'], cues: [F(hl, 'marker.hl', 'маркер в руке ведёт подсветку по трём строкам (шаг .3, по .38)', { align: 'span', dur: Math.min(.98, s.dur - hl - .05), gain: -2 })] }; } },
  // #267 палец печатает до tw («wrote»), на tw — «Post», экран вспыхивает
  { m: K('6|Then in July, the man who had called their AI evil'), f: (s, h) => { const tw = h.W('wrote', s.snap ?? h.EV(1, 3.06));
    return { replace: ['foley', 'shake'], cues: [F(.25, 'typing.phone', 'указательный палец печатает по экрану (FIX_3: .25…tw−.3)', { align: 'span', dur: Math.max(.3, tw - .55), gain: -10 }),
      F(tw - .3, 'cloth.rustle', 'палец переходит на кнопку Post', { gain: -14 }), F(tw, 'ui.click', 'Маск жмёт «Post»'), F(tw + .25, 'cloth.rustle', 'кисть уходит', { gain: -14 }), F(tw + .02, 'msg.send', 'пост отправлен — экран вспыхивает', { gain: -2 })] }; } },
  // #270 toss t0 tr + .05, dur .32 → планшет на полу (отскок .08·20 — незаметный)
  { m: K('6|AIDE: Sir, you were wrong?'), f: (s, h) => { const tr = h.W('wrong', h.EV(0, 1.38));
    return { replace: ['foley', 'shake'], cues: [F(tr + .05, 'cloth.rustle', 'помощница вздрагивает и выпускает планшет', { gain: -8 }),
      F(tr + .05 + .32, 'box.set', 'планшет падает на пол', { gain: -2 })] }; } },
  // #272 крышка поднимается с tt за .45; экран загорается при op > .8 (≈ tt + .31)
  { m: K("6|And here's the strangest twist."), f: (s, h) => { const tt = h.W('twist', s.snap ?? h.EV(0, .96));
    return { replace: ['foley', 'shake'], cues: [F(tt, 'laptop.open', 'инженер поднимает крышку ноутбука'), F(tt + .31, 'tv.blip', 'экран ноутбука загорается', { gain: -8 })] }; } },
  // #274 press t0 = «Cursor»: наклейка на крышку
  { m: K('6|It was called Cursor.'), f: (s, h) => { const tc = h.W('Cursor', s.snap ?? h.EV(0, .5));
    return { replace: ['foley', 'shake', 'props'], cues: [F(tc, 'tag.slap', 'рука клеит наклейку CURSOR на крышку')] }; } },
  // #275 stampHand t0 = EV(0) («bought»)
  { m: K('6|In August, SpaceX bought Cursor.'), f: (s, h) => { const tb = h.EV(0, h.W('bought', s.dur * .5));
    return { replace: ['props', 'foley'], cues: [F(tb, 'stamp', 'рука ставит штамп ACQUIRED / AUG 14, 2026')] }; } },
  // #276 инженеры печатают; на «door» удар по клавише: 14·|sin 18(t − td)| — касания td + k·π/18 (до td + .5); на «locks» ACCESS REVOKED, руки вверх (tl + .05)
  { m: K('6|ENGINEER: So we own the door now.'), f: (s, h) => { const td = h.W('door', h.EV(0, .76)), tl = h.W('locks', s.dur * .75), tw = s.whip?.t ?? s.dur * .45;
    return { replace: ['foley', 'shake', 'props'], cues: [
      F(0, 'keyboard', 'инженер печатает', { align: 'span', dur: Math.max(.2, td - .25), gain: -12 }),
      ...[0, 1, 2].map(k => F(td + k * Math.PI / 18, 'keyboard', k ? 'палец добивает клавишу' : 'инженер гордо бьёт по клавише', { gain: k ? -10 : -2 })),
      F(tw + .1, 'keyboard', 'инженер 2 печатает', { align: 'span', dur: Math.max(.2, tl - tw - .15), gain: -12 }),
      F(tl, 'tv.blip', 'на экране ACCESS REVOKED', { gain: -2 }),
      F(tl + .05, 'cloth.rustle', 'инженер 2 досадливо убирает руки с клавиатуры', { gain: -6 }),
    ] }; } },
  // #277 farDark(clamp((t − tg)/.9)): ряды вдали загораются волной от ближних к дальним
  { m: K('6|The deal kept growing.'), f: (s, h) => { const tg = h.W('growing', s.snap ?? h.EV(0, .64));
    return { replace: ['foley', 'shake'], cues: [F(tg, 'rack.on', 'вдали загораются новые ряды стоек', { gain: -2 }),
      ...[0, 1, 2, 3, 4, 5, 6, 7].map(i => F(tg - .05 + i * .1, 'switch.click', `ряд ${i + 1}/8 загорается (FIX_3: 8 рядов по .1 с)`, { gain: -6 - 1.5 * i, pan: i % 2 ? .2 : -.2 }))] }; } },
  // #278 coverFlip: рука щипком берёт угол (tp − .1), обложка листается .5 с
  { m: K('6|By the time Anthropic filed to go public, it said'), f: (s, h) => { const tp = h.EV(0, s.dur * .45);
    return { replace: ['foley', 'shake', 'props'], cues: [F(tp - .12, 'paper.handle', 'рука берёт обложку FORM S-1 за угол', { gain: -8 }), F(tp - .1, 'page.turn', 'обложка листается к разделу COMPUTE')] }; } },
  // #279 twoLine: вторая строка THROUGH 2029 — bigNumber at tb − .12, countDur .12 (как первая)
  { m: K('6|up to a hundred and twenty billion dollars on'), f: (s, h) => { const tb = h.EV(1, h.W('2029', s.dur * .7));
    return { replace: ['props'], cues: [F(tb - .12, 'type.run', '«THROUGH 2029» впечатывается второй строкой', { align: 'span', dur: .12, gain: -4 }), F(tb, 'hit.number', 'строка THROUGH 2029 встала', { gain: -3 })] }; } },
  // #280 docHL: три строки с hlAt = EV(0) + .05, шаг .3; строка $3.1B — на листе (без плашки)
  { m: K("6|That's about three billion a month, once all the"), f: (s, h) => { const hl = h.EV(0, s.dur * .5) + .05;
    return { replace: ['props'], drop: ['marker.hl'], cues: [F(hl, 'marker.hl', 'маркер в руке ведёт подсветку по трём строкам (шаг .3, по .38)', { align: 'span', dur: .98, gain: -2 })] }; } },
  // #283 экран совета: CLOUD DEALS проявляется с tc за .3
  { m: K('6|SpaceX credited new cloud deals.'), f: (s, h) => { const tc = h.W('cloud', s.snap ?? h.EV(0, 1.32));
    return { replace: ['props', 'foley'], cues: [F(tc, 'tv.blip', 'на экране совета слайд CLOUD DEALS', { gain: -2 })] }; } },
  // #284 boardShot: табличка падает с t0 за .3 (outCubic) и прикалывается в t0 + .3; нитка t0 + .2 … t0 + .5
  { m: K('6|Its computing customers include Anthropic and'), f: (s, h) => { const ta = h.EV(0, h.W('Anthropic', .8)), tg = h.W('Google', s.dur * .7);
    return { replace: ['foley', 'shake'], drop: ['pin.push', 'string.pull'], cues: [
      F(ta + .3, 'pin.push', 'табличка ANTHROPIC прикалывается'), F(ta + .2, 'string.pull', 'нитка к ANTHROPIC', { align: 'span', dur: .3, gain: -5 }),
      ...(tg + .3 < s.dur ? [F(tg + .3, 'pin.push', 'табличка GOOGLE прикалывается', { gain: -1 })] : []),
      ...(tg + .2 < s.dur - .1 ? [F(tg + .2, 'string.pull', 'нитка к GOOGLE', { align: 'span', dur: .3, gain: -6 })] : []),
    ] }; } },
  // #287 на «tenants» рука вытягивается (tt − .1, .3), Colossus за окном разгорается (tt, .3)
  { m: K('6|GROK: Who did?'), f: (s, h) => { const tt = h.W('tenants', s.dur * .6);
    return { replace: ['shake', 'foley'], cues: [F(tt - .1, 'cloth.rustle', 'Маск вытягивает руку к окну', { gain: -6 }), F(tt, 'glint', 'вдали светится Colossus', { gain: -6 })] }; } },

  // ====================================================================================================================
  // гл. 4 «The Ghost Investor» (film/shots/ch04.js)
  // ====================================================================================================================
  // #151 курсор едет к INVEST (tl − .85, .8), нажатие в tl (кнопка вдавлена .12), INVESTED ✓ с tl + .12
  { m: K('4|leads a funding round'), f: (s, h) => { const tl = h.W('lab', s.snap ?? 2.46);
    return { replace: ['props', 'foley', 'shake'], cues: [F(tl, 'ui.click', 'курсор нажимает INVEST'), F(tl + .12, 'ui.pop', 'кнопка: INVESTED ✓', { gain: -4 })] }; } },
  // #153 большой палец вверх (tc − .35 … tc); ассистент прижимает папку к груди (to − .3, .35)
  { m: K('4|SBF: AI safety.'), f: (s, h) => { const tw = s.whip?.t ?? 2.29, tc = h.W('cause', h.EV(0, 1.54)), to = h.W('off', tw + 1);
    return { replace: ['foley', 'shake'], cues: [F(tc - .35, 'cloth.rustle', 'Бэнкман-Фрид показывает большой палец', { gain: -8 }),
      ...(to - .3 < s.dur - .05 ? [F(to - .3, 'paper.handle', 'ассистент прижимает папку к груди', { gain: -6 })] : [])] }; } },
  // #155 поворот к мониторам turn(te + .3, 6 кадров); графики зеленеют с te + .3 за .5
  { m: K('4|SBF: Eventually.'), f: (s, h) => { const te = h.W('Eventually', h.EV(0, 0));
    return { replace: ['foley', 'shake'], drop: ['extra'], cues: [F(te + .3, 'screens.on', 'отворачивается к мониторам — все графики зелёные', { gain: -6 })] }; } },
  // #157 карта: башня FTX с первого кадра (шаблонная булавка), точки-люди стекаются с tm — фоли-булавку в 4 с убираю
  { m: K('4|FTX was a crypto exchange'), f: (s, h) => ({ replace: ['foley', 'shake'], cues: [] }) },
  // #158 мониторы: линия краснеет с tc + i·.09 (.25), экран гаснет с tc + .7 + i·.09 (.25)
  { m: K('4|Seven months later, it collapsed.'), f: (s, h) => { const tc = h.W('collapsed', s.snap ?? 1.3);
    return { replace: ['foley', 'shake'], cues: [F(tc, 'hit.red', 'графики обрываются вниз и краснеют один за другим', { gain: -4 }),
      ...(tc + .7 < s.dur - .05 ? [F(tc + .7, 'screens.off', 'экраны гаснут по одному', { gain: -2 })] : [])] }; } },
  // #163 «CLERK: Please hold.» второй раз (ключ #2): гарнитура снята с th (рука у головы th − .02), уходит: walk th + .45 … th + 1.6 (5 полушагов)
  { m: s => s.ch === 4 && s.text.startsWith('CLERK: Please hold.') && /снимает гарнитуру/.test(s.event || ''), f: (s, h) => { const th = h.W('hold', h.EV(0, .28)), n = h.ACT.find(a => a.fn === 'walk')?.info.steps ?? 5;
    return { replace: ['foley', 'shake'], drop: ['extra'], cues: [F(th, 'headphone', 'оператор снимает гарнитуру'),
      ...h.STEPS(th + .45, th + 1.6, n, s.dur).map((t, i) => F(t, 'step', `оператор уходит из окна: шаг ${i + 1}`, { gain: -7, pan: .5 }))] }; } },
  // #164 gavelSwing(t, tc + .05): удар головкой по подставке в tc + .05
  { m: K('4|He was convicted of fraud and'), f: (s, h) => { const tc = h.W('convicted', h.EV(0, .16));
    return { replace: ['foley', 'shake'], cues: [F(tc + .05, 'gavel', 'молоток судьи бьёт по подставке')] }; } },
  // #166 маркер в руке ведёт подсветку (шаблон); на полях с ts + .2 пишется опись ANTHROPIC SHARES … (.5 с)
  { m: K('4|To pay customers back'), f: (s, h) => { const ts = h.W('sold', 2.94);
    return { replace: ['foley', 'shake'], cues: [F(ts + .2, 'marker.write', 'на полях от руки — опись ANTHROPIC SHARES …', { align: 'span', dur: .5, gain: -6 })] }; } },
  // #167 юрист кладёт конверт плашмя (ta − .02), убирает руку (ta + .25 … ta + .65)
  { m: K('4|Including that slice of Anthropic.'), f: (s, h) => { const ta = h.W('Anthropic', s.snap ?? 1.16);
    return { replace: ['props', 'foley', 'shake'], cues: [F(ta - .02, 'paper.place', 'конверт ANTHROPIC SHARES ложится на стол')] }; } },
  // #168 docShot: штамп SOLD — 2024 бьёт в max(.75, t4) (документ ядра: удар в stampAt); ~$1.3 BILLION вырастает с tb − .05 за .25 (подсветки маркером нет)
  { m: K('4|In 2024, it went for'), f: (s, h) => { const ts = Math.max(.75, h.W('2024', .12)), tb = h.W('billion', 3.02);
    return { replace: ['props', 'foley', 'shake'], drop: ['marker.hl', 'type.run'], cues: [F(ts - .4, 'cloth.rustle', 'рука со штампом входит (FIX_3)', { gain: -12 }), F(ts, 'stamp', 'штамп SOLD — 2024 на описи'), F(ts + .14, 'cloth.rustle', 'рука уходит', { gain: -14 }), F(tb + .2, 'hit.number', 'вырастает ~$1.3 BILLION', { gain: -3 })] }; } },
  // #169 покупатель листает папку: страница (1.6·t) mod 1 — до t3; юрист протягивает конверт (tl − .25, .35)
  { m: K('4|BUYER: One point three?'), f: (s, h) => { const tw = s.whip?.t ?? 1.29, tl = h.W('leave', tw + .6);
    return { replace: ['foley', 'shake'], cues: [F(.02, 'page.turn', 'покупатель листает папку', { gain: -8 }), F(tl - .25, 'paper.slide', 'юрист протягивает конверт', { gain: -5 })] }; } },
  // #170 юрист показывает на скамью (tp − .25 … tp + .05)
  { m: K('4|BUYER: Will he mind?'), f: (s, h) => { const tp = h.W('prison', h.EV(0, 1.47));
    return { replace: ['foley', 'shake'], cues: [F(tp - .25, 'cloth.rustle', 'юрист показывает на пустую скамью подсудимых', { gain: -8 }), F(tp + .15, 'cloth.rustle', 'юрист кивает (1)', { gain: -14 }), F(tp + .5, 'cloth.rustle', 'юрист кивает (2)', { gain: -15 })] }; } },
  // #172 видеостена: ANT загорается с td за .25
  { m: K('4|So what are those same shares'), f: (s, h) => { const td = h.W('today', s.snap ?? 1.56);
    return { replace: ['props', 'foley'], cues: [F(td, 'screens.on', 'на видеостене загорается ANT', { gain: -3 })] }; } },
  // #175 ТВ; заключённый показывает на экран (th − .3 … th)
  { m: K("4|INMATE: Hey. Didn't you own that?"), f: (s, h) => { const th = h.W('that', h.EV(1, 1.56));
    return { replace: ['foley'], cues: [F(0, 'tv.hum', 'гудит ТВ с эфиром биржи (без голосов эфира)', { align: 'span', dur: s.dur, gain: -6 }),
      F(th - .3, 'cloth.rustle', 'заключённый показывает на экран', { gain: -6 })] }; } },
  // #176 сокамерник поворачивается (turn th); цифра на ТВ прыгает: outBack((t − tw − .3)/.3)
  { m: K('4|INMATE: What happened?'), f: (s, h) => { const th = h.W('happened', h.EV(0, .18)), tw = s.whip?.t ?? 1.07;
    return { replace: ['foley', 'shake'], cues: [F(0, 'tv.hum', 'гудит ТВ', { align: 'span', dur: s.dur, gain: -6 }), F(th, 'cloth.rustle', 'сокамерник поворачивается к нему', { gain: -6 }),
      F(tw + .3, 'ticker.jump', 'цифра на ТВ снова прыгает вверх', { gain: -2 })] }; } },
  // #177 docShot: штамп AFFIRMED в max(.75, tu); JUNE 2026 пишется на полях с того же + .15 (.5 с)
  { m: K('4|An appeals court upheld'), f: (s, h) => { const ts = Math.max(.75, h.W('upheld', .78));
    return { replace: ['props', 'foley', 'shake'], cues: [F(ts - .4, 'cloth.rustle', 'рука со штампом входит (FIX_3)', { gain: -12 }), F(ts, 'stamp', 'штамп AFFIRMED на решении'), F(ts + .14, 'cloth.rustle', 'рука уходит', { gain: -14 }), F(ts + .15, 'marker.write', 'на полях от руки JUNE 2026', { align: 'span', dur: .5, gain: -8 })] }; } },
  // #178 pen t0 .15, dur max(.6, tp − .1) — ручка ведёт строку; шапка REQUEST FOR PARDON проступает с tp − .1
  { m: K('4|He has asked for a presidential pardon'), f: (s, h) => { const tp = h.W('pardon', s.snap ?? 1.22);
    return { replace: ['props', 'foley', 'shake'], cues: [F(.05, 'tv.hum', 'гудит ТВ', { align: 'span', dur: s.dur - .05, gain: -8 }),
      F(.15, 'marker.write', 'ручка Бэнкман-Фрида пишет письмо о помиловании', { align: 'span', dur: Math.max(.6, tp - .1), gain: -5 })] }; } },
  { m: K('4|And on Thursday, he could only watch.'), f: (s, h) => ({ replace: [], cues: [F(0, 'tv.hum', 'гудит ТВ, свет экрана на лице', { align: 'span', dur: s.dur, gain: -6 })] }) },
  // #181 rackWake(t − tm): ряд i загорается с tm + i·.045 (12 рядов, ~.6 с)
  { m: K("4|Let's go back to the machine."), f: (s, h) => { const tm = h.W('machine', s.snap ?? .94);
    return { replace: ['foley', 'shake'], cues: [F(tm - .05, 'rack.on', 'стойка оживает'), ...[0, .25, .5].map((x, i) => F(tm + x, 'switch.click', `огоньки стойки загораются ряд за рядом (${i + 1}/3)`, { gain: -5 - 3 * i }))] }; } },
  // ---------- гл. 5: шаблоны документа/телефона — удар штампа в момент из кода (документ ядра: штамп бьёт в stampAt; stampText — k = 1 в tf + .13) ----------
  // #191 docShot stampAt = max(.5, tg)
  { m: K('5|That case is still going.'), f: (s, h) => { const ts = Math.max(.5, h.W('going', .92));
    return { replace: ['props'], drop: ['stamp'], cues: [F(ts, 'stamp', 'штамп PENDING на иске')] }; } },
  // #210 docShot без подсветки; −$6.4 BILLION вырастает с t6 − .05 за .25
  { m: K("5|That same year, Musk's AI business"), f: (s, h) => { const t6 = h.W('six', 4.2);
    return { replace: ['props'], drop: ['marker.hl', 'type.run'], cues: [F(t6 + .2, 'hit.number', 'встаёт красное −$6.4 BILLION', { gain: -2 })] }; } },
  // #219 docShot: MECHAHITLER вырастает с .45 (.25); штамп DELETED в tm (подсветки маркером нет)
  { m: K('5|In July 2025, it praised Hitler'), f: (s, h) => { const tm = h.W('MechaHitler', 3.88);
    return { replace: ['props'], drop: ['marker.hl', 'stamp'], cues: [F(.7, 'hit.number', 'встаёт заголовок "MECHAHITLER"', { gain: -6 }), F(tm, 'stamp', 'штамп DELETED на заголовке')] }; } },
  // #220 phoneShot: штамп FAKE — stampText k = clamp((t − tf + .05)/.18) → удар в tf + .13
  { m: K('5|In January 2026, after people used it'), f: (s, h) => { const tf = h.W('fake', h.EV(1, 4));
    return { replace: ['props'], drop: ['stamp'], cues: [F(tf + .13, 'stamp', 'штамп FAKE на картинке в телефоне')] }; } },
];
// ====================================================================================================================
// гл. 7 «Who Really Wins» (film/shots/ch07.js)
// ====================================================================================================================
// доска (PB.boardShot): предмет появляется в t0, падает .3 с (outCubic) и прикалывается в t0 + .3; нитка — strings t0…t1; обвод — circle t0, dur
const PIN = (t0, what, g = 0) => F(t0 + .3, 'pin.push', what, { gain: g });
const STR = (t0, t1, what, g = -5) => F(t0, 'string.pull', what, { align: 'span', dur: t1 - t0, gain: g });
PART.push(
  // #292 фото Амодеи: t0 = EV(0); обвод ta + .35, .5 с
  { m: K('7|The Amodeis, for one.'), f: (s, h) => { const ta = h.EV(0, .1);
    return { replace: ['foley', 'shake'], drop: ['pin.push', 'marker.circle'], cues: [PIN(ta, 'фото Дарио и Даниэлы прикалывается'), F(ta + .35, 'marker.circle', 'маркер обводит фото', { align: 'span', dur: .5, gain: -3 })] }; } },
  // #294 Дарио поправляет очки: env(tm − .1 … tm + .4), рука у дужки с tm + .05
  { m: K('7|DANIELA: Is that real?'), f: (s, h) => { const tm = h.W('moves', s.dur * .65);
    return { replace: ['foley', 'shake'], cues: [F(tm - .1, 'cloth.rustle', 'Дарио поднимает руку к очкам', { gain: -10 }), F(tm + .05, 'glasses.tick', 'Дарио поправляет очки за дужку', { gain: -3 })] }; } },
  // #295 табло перещёлкивается с tm за .6; на «look» ладонь закрывает глаза (cov с tl − .25 за .3)
  { m: K("7|DANIELA: It's moving."), f: (s, h) => { const tm = h.W('moving', h.EV(0, .18)), tl = h.W('look', s.dur * .73);
    return { replace: ['foley', 'shake'], cues: [F(tm, 'flip.board', 'цифры на табло перещёлкиваются вниз', { align: 'span', dur: .6, gain: -2 }),
      F(tl - .25, 'cloth.rustle', 'Дарио поднимает ладонь', { gain: -9 }), F(tl + .05, 'photo.pat', 'ладонь закрывает Даниэле глаза', { gain: -9 })] }; } },
  // #296 таблички AMAZON (ta), GOOGLE (tg), ~30% (tt); нитки tt + .1…+.45 и tt + .2…+.55; обвод tt + .35
  { m: K('7|Amazon and Google own almost thirty percent'), f: (s, h) => { const ta = h.W('Amazon', .05), tg = h.W('Google', .6), tt = h.EV(1, h.W('thirty', s.dur * .5));
    return { replace: ['foley', 'shake'], drop: ['pin.push', 'string.pull', 'marker.circle'], cues: [PIN(ta, 'табличка AMAZON прикалывается', -2), PIN(tg, 'табличка GOOGLE прикалывается', -2), PIN(tt, 'ценник ~30% прикалывается'),
      STR(tt + .1, tt + .55, 'нитки AMAZON и GOOGLE к ценнику'), F(tt + .35, 'marker.circle', 'маркер обводит ~30%', { align: 'span', dur: .5, gain: -4 })] }; } },
  // #297 stampHand t0 = EV(0) («votes»)
  { m: K('7|But their shares come with no votes.'), f: (s, h) => { const tv = h.EV(0, h.W('votes', s.dur * .6));
    return { replace: ['props', 'foley'], cues: [F(tv, 'stamp', 'рука бьёт штампом NO VOTE по сертификату')] }; } },
  // #298 кулак сжимается на «control» (outBack .2), бирка качается
  { m: K('7|The founders keep control.'), f: (s, h) => { const tc = h.W('control', s.snap ?? h.EV(0, .78));
    return { replace: ['props', 'foley'], cues: [F(tc - .05, 'key.jingle', 'кулак Даниэлы сжимает ключ с биркой CONTROL (FIX_3: tc−.05)', { gain: -2 })] }; } },
  // #299 чековая книжка трясётся с tb («billions», e^−3t); GOOGLE BANKER показывает на стул (ts − .1, .3)
  { m: K('7|AMAZON BANKER: We paid billions.'), f: (s, h) => { const tb = h.W('billions', h.EV(1, .34)), ts = h.W('seat', s.dur * .8);
    return { replace: ['foley', 'shake'], cues: [F(tb, 'paper.flap', 'банкир трясёт чековой книжкой', { gain: -3 }), F(ts - .1, 'cloth.rustle', 'банкир показывает на стул RESERVED', { gain: -8 })] }; } },
  // #300 юрист показывает (pt с ta − .1, .3)
  { m: K('7|LAWYER: In the audience.'), f: (s, h) => { const ta = h.W('audience', s.snap ?? h.EV(0, .22));
    return { replace: ['foley', 'shake'], drop: ['extra'], cues: [F(ta - .1, 'cloth.rustle', 'юрист показывает через плечо на ряды', { gain: -5 })] }; } },
  // #301 фото Маска: t0 = EV(0); обвод tm + .3
  { m: K('7|And Musk?'), f: (s, h) => { const tm = h.EV(0, .16);
    return { replace: ['foley', 'shake'], drop: ['pin.push', 'marker.circle'], cues: [PIN(tm, 'фото Маска прикалывается'), F(tm + .3, 'marker.circle', 'маркер обводит фото Маска', { align: 'span', dur: .5, gain: -3 })] }; } },
  // #302 квитанция RENT RECEIPT: t0 = EV(0) («rent»), нитка tr + .2…+.5; доска не едет — шаблонный paper.slide убираю
  { m: K("7|His money from Anthropic doesn't come from its"), f: (s, h) => { const tr = h.EV(0, h.W('rent', s.dur * .8));
    return { replace: ['foley', 'shake'], drop: ['paper.slide', 'pin.push', 'string.pull'], cues: [F(tr, 'paper.flap', 'квитанция падает на доску', { gain: -8 }), PIN(tr, 'квитанция RENT RECEIPT прикалывается под фото'),
      ...(tr + .5 < s.dur ? [STR(tr + .2, tr + .5, 'нитка от фото к квитанции')] : [])] }; } },
  // #303 toss t0 = tl («landlord»), dur .55, from = to (кисть): подброс и поимка
  { m: K("7|He's the landlord."), f: (s, h) => { const tl = h.W('landlord', s.snap ?? h.EV(0, .48));
    return { replace: ['props', 'foley'], cues: [F(tl, 'key.jingle', 'Маск подбрасывает связку ключей COLOSSUS', { gain: -2 }), F(tl + .55, 'key.jingle', 'связка падает обратно в ладонь', { gain: -4 })] }; } },
  // #304 Даниэла тычет в подпись (pt с th − .1, outBack .3); Дарио вздыхает (env tl … tl + .7)
  { m: K("7|DANIELA: Who's he?"), f: (s, h) => { const th = h.W('he', h.EV(0, .3)), tl = h.W('landlord', s.dur * .55);
    return { replace: ['foley', 'shake'], drop: ['extra'], cues: [F(th + .12, 'finger.tap', 'палец Даниэлы в подпись на договоре аренды', { gain: -4 }), F(tl, 'cloth.rustle', 'Дарио вздыхает — плечи вверх-вниз', { gain: -10 })] }; } },
  // #305 на «evil» обвод на распечатке (.4 с); на «landlord» чек входит в конверт (tl − .45 … tl)
  { m: K('7|DANIELA: The one who called us evil?'), f: (s, h) => { const te = h.W('evil', h.EV(0, .86)), tl = h.W('landlord', s.dur * .82);
    return { replace: ['props', 'foley', 'shake'], cues: [F(te, 'marker.circle', 'на распечатке обводится «evil»', { align: 'span', dur: .4, gain: -5 }),
      F(tl - .45, 'paper.slide', 'Дарио вкладывает чек RENT в конверт', { align: 'span', dur: .45, gain: -3 })] }; } },
  // #310 разводит руками: sp с tp − .15 за .25
  { m: K('7|Before renting them anything, he said, he went and'), f: (s, h) => { const tp = h.W('people', s.snap ?? h.EV(0, 3.6));
    return { replace: ['foley', 'shake'], cues: [F(tp - .15, 'cloth.rustle', 'Маск разводит руками', { gain: -6 })] }; } },
  // #311 стрелка лупы встаёт на OK (outBack .3), зелёный блик
  { m: K('7|No one set off his evil detector.'), f: (s, h) => { const td = h.W('detector', s.snap ?? h.EV(0, 1.32));
    return { replace: ['props', 'foley'], cues: [F(td, 'needle', 'стрелка лупы встаёт на OK'), F(td + .05, 'glint', 'зелёный блик на OK', { gain: -8 })] }; } },
  // #312 press t0 = EV(1) («confirmed»)
  { m: K('7|And he expects them to want ten more gigawatts.'), f: (s, h) => { const tc = h.EV(1, h.W('confirmed', s.dur * .8));
    return { replace: ['props'], cues: [F(tc, 'stamp', 'рука ставит штамп NOT CONFIRMED BY ANTHROPIC')] }; } },
  // #313 интервьюер наклоняется (te − .1, .3); Маск: рука вперёд (tb − .45, .25), кулак (tb − .02), тянет к себе (tb + .05, .35)
  { m: K('7|INTERVIEWER: And if they turn evil?'), f: (s, h) => { const te = h.W('evil', h.EV(1, .5)), tb = h.W('back', s.dur * .78);
    return { replace: ['foley', 'shake'], cues: [F(te - .1, 'chair.creak', 'интервьюер наклоняется вперёд в кресле', { gain: -8 }),
      F(tb - .45, 'cloth.rustle', 'Маск протягивает руку', { gain: -8 }), F(tb + .05, 'cloth.slide', 'кулак тянет «забираю» к себе', { gain: -5 })] }; } },
  // #314 экран-задник: 3–6 MONTHS проявляется с ts за .3; рука Маска с ts − .2
  { m: K('7|INTERVIEWER: Just like that?'), f: (s, h) => { const ts = h.W('six', s.dur * .6);
    return { replace: ['props', 'foley'], cues: [F(ts - .2, 'cloth.rustle', 'Маск показывает рукой', { gain: -10 }), F(ts, 'tv.blip', 'на экране-заднике 3–6 MONTHS', { gain: -2 })] }; } },
  // #315 на «rent» зал смеётся (lg с tr за .2; затылки видны после випа)
  { m: K("7|INTERVIEWER: And if they don't turn evil?"), f: (s, h) => { const tr = h.W('rent', s.dur * .75);
    return { replace: ['foley', 'shake'], cues: [F(tr, 'laugh.group', 'зал смеётся, затылки трясутся', { gain: -2 })] }; } },
  // #317 кивок: gauss(te + .15) + .6·gauss(te + .45)
  { m: K('7|Dario said they were "enjoying working with SpaceX."'), f: (s, h) => { const te = h.W('enjoying', s.snap ?? h.EV(0, .9));
    return { replace: ['foley', 'shake'], cues: [F(te + .05, 'cloth.rustle', 'Дарио кивает с улыбкой', { gain: -10 })] }; } },
  // #319 отражение в стекле проступает с ta (outCubic .5); тикер на телефоне — неподвижная картинка
  { m: K('7|And the man they all walked away from?'), f: (s, h) => { const ta = h.W('away', h.EV(2, 1.06));
    return { replace: ['foley', 'shake'], drop: ['extra'], cues: [F(ta, 'glint', 'в стекле проступает отражение Альтмана', { gain: -6 })] }; } },
  // #322 календарь в телефоне: SOMEDAY встаёт с tp за .35
  { m: K('7|OpenAI, he says, will go public "at some point."'), f: (s, h) => { const tp = h.W('point', s.snap ?? h.EV(0, 3));
    return { replace: ['props', 'foley'], cues: [F(tp, 'ui.pop', 'в календаре телефона встаёт пустая дата SOMEDAY', { gain: -2 })] }; } },
  // #323 кивок Альтмана (gauss tm + .15); пожатие плечами ассистента (outBack с to за .25)
  { m: K('7|ALTMAN: Should we have kept them?'), f: (s, h) => { const tm = h.W('them', h.EV(0, .62)), to = h.W('ones', s.dur * .75);
    return { replace: ['foley', 'shake'], cues: [F(tm + .05, 'cloth.rustle', 'Альтман кивает на телефон', { gain: -10 }), F(to, 'cloth.rustle', 'ассистентка пожимает плечами', { gain: -6 })] }; } },
  // #324 поворот к окну: turn(te + .3, 6 кадров)
  { m: K('7|ALTMAN: Either.'), f: (s, h) => { const te = h.W('Either', h.EV(0, 0));
    return { replace: ['foley', 'shake'], cues: [F(te + .3, 'cloth.rustle', 'Альтман поворачивается к окну', { gain: -8 })] }; } },
  // #325 сплит: ключи и чек перелетают (u с tt − .1 за .45), ловятся в tt + .35
  { m: K("7|So that's the trade."), f: (s, h) => { const tt = h.EV(2, h.W('trade', s.dur * .4));
    return { replace: ['foley', 'shake'], drop: ['extra'], cues: [F(tt - .1, 'key.jingle', 'Маск бросает связку ключей в окно Дарио', { gain: -3, pan: -.3 }), F(tt - .1, 'paper.flap', 'чек RENT летит навстречу', { gain: -8, pan: .3 }),
      F(tt + .35, 'key.jingle', 'Дарио ловит ключи', { gain: -5, pan: .3 }), F(tt + .35, 'paper.handle', 'Маск ловит чек', { gain: -6, pan: -.3 })] }; } },
  // #326 двери: левая закрывается с te + .05 за .22, правая — с te + .5 за .22
  { m: K('7|Two exits from the same lab.'), f: (s, h) => { const te = h.W('exits', h.EV(0, .18));
    return { replace: ['foley', 'shake'], drop: ['extra'], cues: [
      F(te + .05, 'hinge.creak', 'левая дверь поворачивается', { align: 'span', dur: .22, gain: -10, pan: -.5 }), F(te + .27, 'door.slam', 'левая дверь захлопывается', { pan: -.5 }),
      F(te + .5, 'hinge.creak', 'правая дверь поворачивается', { align: 'span', dur: .22, gain: -10, pan: .5 }), F(te + .72, 'door.slam', 'правая дверь захлопывается', { gain: -2, pan: .5 }),
    ] }; } },
  // #332 метки GOOGLE/AMAZON/MICROSOFT/SPACEX: t0 = слово (нитка t0 … t0 + .3), прикалывается в t0 + .3; обвод SPACEX mu + .3
  { m: K('7|To Google. To Amazon.'), f: (s, h) => { const ts = [['GOOGLE', h.W('Google', .12)], ['AMAZON', h.W('Amazon', 1)], ['MICROSOFT', h.W('Microsoft', 2)], ['SPACEX', h.W('Musk', s.dur * .7)]], mu = ts[3][1];
    return { replace: ['foley', 'shake'], drop: ['pin.push', 'string.pull', 'marker.circle'], cues: [
      ...ts.flatMap(([n, t0], i) => [STR(t0, t0 + .3, `нитка от цифры к ${n}`, -6), PIN(t0, `метка ${n} прикалывается`, i === 3 ? 0 : -2)]),
      ...(mu + .3 < s.dur - .1 ? [F(mu + .3, 'marker.circle', 'маркер обводит SPACEX', { align: 'span', dur: Math.min(.5, s.dur - mu - .35), gain: -3 })] : []),
    ] }; } },
  // #333 pick t0 tm − .2 (калькулятор из внутреннего кармана, come .35); на экране 9E+11 с tm + .25
  { m: K('7|AMAZON BANKER: They owe us how much?'), f: (s, h) => { const tm = h.W('much', h.EV(0, .72));
    return { replace: ['foley', 'shake'], cues: [F(tm - .55, 'cloth.rustle', 'банкир лезет во внутренний карман', { gain: -8 }), F(tm - .2, 'cloth.slide', 'вынимает калькулятор', { gain: -5 }),
      F(tm + .25, 'calculator', 'на калькуляторе 9E+11', { gain: -2 })] }; } },
  // #334 Маск входит: walk 0 … .75 (6 полушагов); GOOGLE BANKER: tl − .1 … tl + .45 (1); AMAZON BANKER: tl + .05 … tl + .6 (3)
  { m: K('7|MUSK: Gentlemen.'), f: (s, h) => { const tl = h.W('line', s.snap ?? h.EV(1, 1.28)), n = (who, d) => (h.ACT.find(a => a.fn === 'walk' && a.info.who === who)?.info.steps ?? d);
    return { replace: ['foley', 'shake'], drop: ['extra'], cues: [
      ...h.STEPS(0, .75, n('musk', 6), s.dur).map((t, i) => F(t, 'step', `Маск входит шагами: шаг ${i + 1}`, { gain: -6 - (i % 2) * 2, pan: .3 })),
      ...h.STEPS(tl - .1, tl + .45, n('googleBanker', 1), s.dur).map((t, i) => F(t, 'step', `GOOGLE BANKER встаёт в очередь: шаг ${i + 1}`, { gain: -6, pan: -.2 })),
      ...h.STEPS(tl + .05, tl + .6, n('amazonBanker', 3), s.dur).map((t, i) => F(t, 'step', `AMAZON BANKER встаёт в очередь: шаг ${i + 1}`, { gain: -7, pan: -.4 })),
      F(.9, 'cloth.rustle', 'Маск показывает рукой: «в очередь»', { gain: -8 }),
    ] }; } },
  // #335 лопаты: lift = max(0, sin 2π·ph) — штык в грунте при ph = .5; ph1 = (.9t) mod 1, ph2 = (.9t + .45) mod 1; газета летит th − .5 … th + .7
  { m: K('7|In a gold rush, the miners make the headlines.'), f: (s, h) => { const th = h.W('headlines', s.snap ?? h.EV(1, 1.84));
    const hits = []; for (let k = 0; k < 4; k++) { hits.push([(.5 + k) / .9, 1]); hits.push([(.05 + k) / .9, 2]); }
    return { replace: ['props', 'foley', 'shake'], drop: ['extra'], cues: [
      ...hits.filter(([t]) => t < s.dur - .05).sort((a, b) => a[0] - b[0]).map(([t, m]) => F(t, 'shovel.dig', `старатель ${m}: штык входит в песок`, { gain: m === 1 ? -6 : -8, pan: m === 1 ? -.3 : .3 })),
      F(th - .1, 'paper.flap', 'мимо пролетает газета GOLD!', { gain: -2 }),
    ] }; } },
  // #336 pick t0 .35 (лопата у прилавка), передача из рук в руки .95; монеты: в руке лавочника coinT + .4 = tm − .5; ссыпает в мешок tm − .1 … +.7
  { m: K('7|The people renting out the shovels make the money.'), f: (s, h) => { const tm = h.W('money', s.snap ?? h.EV(1, 2.26));
    return { replace: ['foley', 'shake'], cues: [F(.35, 'wood.knock', 'лавочник берёт лопату у прилавка', { gain: -6 }), F(.95, 'cloth.rustle', 'лопата переходит из рук в руки', { gain: -8 }),
      F(tm - .5, 'coins.pour', 'горсть монет переходит лавочнику', { gain: -12 }), F(tm - .1, 'coins.pour', 'лавочник ссыпает монеты в мешок', { align: 'span', dur: .7, gain: -1 })] }; } },
  // #339 отсчёт: n = 90 − ⌊(t − .4)/(d − .6)·90⌋ — цифры бегут с .4 до d − .2; AFTER EARLY 2027 — bigNumber at ty − .12, countDur .12
  { m: K("7|Ninety days' notice"), f: (s, h) => { const ty = h.EV(1, h.W('year', s.dur * .8));
    return { replace: ['props'], cues: [F(.4, 'ticker.run', 'отсчёт DAYS бежит 90 → 0', { align: 'span', dur: s.dur - .6, gain: -10 }),
      F(ty - .12, 'type.run', '«AFTER EARLY 2027» впечатывается', { align: 'span', dur: .12, gain: -4 }), F(ty, 'hit.number', 'строка AFTER EARLY 2027 встала', { gain: -3 })] }; } },
  // #340 уведомление PAYMENT RECEIVED (outCubic .2 с tq)
  { m: K("7|So here's the last question."), f: (s, h) => { const tq = h.W('question', s.snap ?? h.EV(0, .8));
    return { replace: ['props', 'foley'], cues: [F(tq, 'notify', 'телефон Маска: PAYMENT RECEIVED'), F(tq, 'phone.buzz', 'телефон вибрирует', { gain: -8 })] }; } },
  // #341 тень: u с tl − .3 за 1.6; лампа: lampK(tm, off, .4)
  { m: K('7|What happens to one of the most valuable AI'), f: (s, h) => { const tl = h.W('landlord', h.EV(0, 3.7)), tm = h.W('mind', h.EV(1, 5));
    return { replace: ['foley', 'shake'], cues: [F(tl - .3, 'shadow.swell', 'по стене проходит длинная тень человека', { align: 'span', dur: 1.6, gain: -4 }),
      F(tm, 'switch.click', 'лампа на комоде щёлкает'), F(tm, 'power.down', 'лампа гаснет', { gain: -10 })] }; } },
);
// ====================================================================================================================
// гл. 5 «The Machine in Memphis» (film/shots/ch05.js); 3D-планы — manual/scenes3d.mjs
// ====================================================================================================================
PART.push(
  // #187 на «hum» сетка дрожит (fenceShake(t − th)); NEIGHBOR 2 пожимает плечами на «apparently» (outBack .25)
  { m: K("5|NEIGHBOR: What's that hum?"), f: (s, h) => { const th = h.W('hum', h.EV(1, .48)), ta = h.W('apparently', s.dur * .7);
    return { replace: ['foley', 'shake'], cues: [F(th, 'fence.rattle', 'сетка забора дрожит от гула'), F(ta, 'cloth.rustle', 'NEIGHBOR 2 пожимает плечами', { gain: -6 })] }; } },
  // #188 соседка затыкает уши (ek с tq − .1 за .3); на «future» турбина ревёт: CX.roar(t − tf), клуб пара (puff: tf)
  { m: K('5|NEIGHBOR: Can it be quieter?'), f: (s, h) => { const tq = h.W('quieter', h.EV(0, .48)), tf = h.W('future', s.dur * .75);
    return { replace: ['foley', 'shake'], cues: [F(tq - .1, 'cloth.rustle', 'соседка затыкает уши', { gain: -6 }),
      F(tf, 'turbine.roar', 'турбина ревёт', { align: 'span', dur: Math.max(.3, s.dur - tf), duck: -6 }), F(tf, 'steam.puff', 'клуб пара вырывается из трубы', { gain: -3 })] }; } },
  // #189 юрист передаёт иск: кисти сходятся в tg = max(.6, tc − .5); на «court» соседка поднимает иск к плечу (tc … tc + .35)
  { m: K('5|The NAACP went to court over the turbines at the'), f: (s, h) => { const tc = h.W('court', s.snap ?? h.EV(2, 1.5)), tg = Math.max(.6, tc - .5);
    return { replace: ['foley', 'shake'], cues: [F(tg, 'paper.handle', 'соседка берёт иск COMPLAINT из руки юриста', { gain: -4 }), F(tc, 'paper.flap', 'поднимает иск к плечу', { gain: -8 })] }; } },
  // #195 рука на дверце сейфа в .3; дверца приоткрывается .35 … .95 (inOutSine); блик gauss(tt + .12, .2)
  { m: K("5|That's another story. We told it last time."), f: (s, h) => { const tt = h.W('time', s.snap ?? h.EV(0, 2.12));
    return { replace: ['foley', 'shake'], drop: ['extra'], cues: [F(.3, 'safe.handle', 'ведущий берётся за дверцу сейфа', { gain: -6 }),
      F(.35, 'hinge.creak', 'дверца сейфа приоткрывается', { align: 'span', dur: .6, gain: -6 }), F(tt + .02, 'glint', 'блик пробегает по латунному ключу', { gain: -2 })] }; } },
  // #196 костяшка по дверце стойки: касания tc и tc + .16; фонарь охранника на бейдж с ts − .1 (.12)
  { m: K('5|JENSEN: Nice chips.'), f: (s, h) => { const tc = h.W('chips', h.EV(0, .22)), ts = h.W('sir', s.dur * .8);
    return { replace: ['foley', 'shake'], cues: [F(tc, 'knock', 'Дженсен стучит костяшкой по дверце стойки', { gain: -2 }), F(tc + .16, 'knock', 'второй стук', { gain: -4 }),
      F(ts - .1, 'switch.click', 'охранник светит фонарём на бейдж CEO', { gain: -4 })] }; } },
  // #197 кисть с бейджем к карману (ta − .05 … ta + .25), бейдж уходит в карман с ta + .22 за .2
  { m: K('5|JENSEN: Not anymore.'), f: (s, h) => { const ta = h.W('anymore', s.snap ?? h.EV(0, .24));
    return { replace: ['foley', 'shake'], cues: [F(ta + .22, 'cloth.slide', 'бейдж CEO уходит в карман кожанки', { gain: -3 })] }; } },
  // #201 лента счёта вытягивается: u = inOutSine((t − tb + .1)/.7)
  { m: K('5|The more people use it, the bigger the bill.'), f: (s, h) => { const tb = h.W('bill', 1.8);
    return { replace: ['foley', 'shake'], drop: ['scroll.unroll'], cues: [F(tb - .1, 'scroll.unroll', 'лента счёта вытягивается по столу и свешивается с края', { align: 'span', dur: .7, gain: -2 })] }; } },
  // #203 на «idea» стекло счётчика трескается, пружинка вылетает по дуге
  { m: K('5|CHIP: Another question. CHIP 2: You get'), f: (s, h) => { const ti = h.W('idea', 1.59);
    return { replace: ['foley', 'shake'], cues: [F(ti, 'crack', 'стекло счётчика трескается', { gain: -6 }), F(ti, 'spring', 'из счётчика вылетает пружинка')] }; } },
  // #204 прожекторы: on_i = outCubic((t − tp − i·.2)/.08), i = 0…3
  { m: K('5|Now picture it like this.'), f: (s, h) => { const tp = h.W('picture', h.EV(0, .14));
    return { replace: ['foley', 'shake'], cues: [0, 1, 2, 3].map(i => F(tp + i * .2, 'flood.on', `прожектор ${i + 1} включается`, { gain: -1 - i * 1.5, pan: [-.4, -.15, .15, .4][i] })) }; } },
  // #205 табло $$$$ (tb, .15); команда выбегает с tt − .6 (игроки по .09)
  { m: K('5|You build the biggest stadium in the world for'), f: (s, h) => { const tb = h.W('biggest', h.EV(0, .58)), tt = h.W('team', h.EV(1, 2.48));
    return { replace: ['props', 'foley', 'shake'], cues: [F(tb, 'flip.board', 'на табло встаёт ценник $$$$', { align: 'span', dur: .2, gain: -3 }),
      F(tt - .6, 'steps', 'на поле выбегает команда в майках GROK', { align: 'span', dur: Math.max(.3, s.dur - tt + .6), gain: -6 })] }; } },
  // #206 перекати-поле с tk − .6, подпрыгивает |sin 6u|
  { m: K("5|And your team can't sell enough tickets."), f: (s, h) => { const tk = h.W('tickets', s.snap ?? h.EV(1, 1.24));
    return { replace: ['foley', 'shake'], cues: [F(tk - .6, 'leaves.roll', 'перекати-поле катится мимо кассы', { align: 'span', dur: s.dur - tk + .6, gain: -3 })] }; } },
  // #207 рука-козырёк (tn − .25 … tn + .05); капельдинер показывает (tm − .25), маскот машет флажком с tm − .1
  { m: K('5|COACH: Full house tonight?'), f: (s, h) => { const tn = h.W('tonight', h.EV(0, .44)), tm = h.W('mascot', s.dur * .75);
    return { replace: ['foley', 'shake'], cues: [F(tn - .25, 'cloth.rustle', 'тренер прикладывает руку козырьком', { gain: -8 }), F(tm - .25, 'cloth.rustle', 'капельдинер показывает на маскота', { gain: -9 }),
      F(tm - .1, 'paper.flap', 'маскот машет флажком', { gain: -9 })] }; } },
  // #208 маскот падает: fall с max(to, tw + .3) за .45
  { m: K('5|COACH: Whose mascot?'), f: (s, h) => { const to = h.W('Ours', s.dur * .6), tw = s.whip?.t ?? s.dur * .5, tf = Math.max(to, tw + .3);
    return { replace: ['foley', 'shake'], drop: ['extra'], cues: [F(tf, 'chair.creak', 'маскот кувыркается с кресла', { gain: -6 }), F(tf + .45, 'box.set', 'маскот падает за ряд кресел (далеко)', { gain: -6 })] }; } },
  // #211 палец по графе REVENUE: .25 → .85; ACCOUNTANT 2 подносит запястье (tc − .4 … tc − .05)
  { m: K('5|ACCOUNTANT: Revenue?'), f: (s, h) => { const tc = h.W('Coming', s.dur * .8);
    return { replace: ['foley', 'shake'], drop: ['extra'], cues: [F(.25, 'paper.slide', 'палец ведёт по пустой графе REVENUE', { align: 'span', dur: .6, gain: -8 }), F(tc - .4, 'cloth.rustle', 'смотрит на часы', { gain: -8 })] }; } },
  // #212 toss t0 th − .28, dur .28 → стопка шлёпается в th; бухгалтер отшатывается
  { m: K('5|ACCOUNTANT: Costs?'), f: (s, h) => { const th = h.W('here', s.snap ?? h.EV(0, 1.51));
    return { replace: ['foley', 'shake'], cues: [F(th, 'stack.drop', 'толстая стопка счетов шлёпается на стол'), F(th + .05, 'chair.creak', 'бухгалтер отшатывается', { gain: -10 })] }; } },
  // #213 копилка опрокидывается на бок с ti (outBack .35)
  { m: K('5|So how much was Grok actually bringing in?'), f: (s, h) => { const ti = h.W('in', s.snap ?? h.EV(0, 1.84));
    return { replace: ['foley', 'shake'], drop: ['extra'], cues: [F(ti, 'cloth.slide', 'копилка переворачивается (FIX_3: .3 с)', { gain: -10 }), F(ti + .3, 'box.tap', 'пустая копилка стукается о стол', { gain: -2 }), F(ti + .45, 'box.tap', 'отскок копилки', { gain: -10 })] }; } },
  // #216 очки съезжают на «bad» (outBack .25), капля пота; Маск отмахивается с te − .3
  { m: K('5|GROK: Is that bad?'), f: (s, h) => { const tb = h.W('bad', h.EV(1, .32)), te = h.W('early', s.dur * .75);
    return { replace: ['foley', 'shake'], cues: [F(tb, 'glasses.tick', 'очки Grok съезжают вниз'), F(tb + .2, 'drip', 'капля пота у кубика', { gain: -10 }), F(te - .3, 'cloth.rustle', 'Маск отмахивается рукой', { gain: -6 })] }; } },
  // #217 Маск берёт кружку (tw + .35), переворачивает (ta − .35 … ta − .05), накрывает кубик в ta
  { m: K('5|GROK: How early?'), f: (s, h) => { const tw = s.whip?.t ?? s.dur * .55, ta = h.W('asking', h.EV(0, 1.29));
    return { replace: ['foley', 'shake'], cues: [F(tw + .35, 'glass.lift', 'Маск берёт кружку #1 BOSS за ручку', { gain: -6 }), F(ta, 'mug.set', 'кружка накрывает кубик')] }; } },
  // #218 два самолётика: t0 = th + i·.22, удар о кубик в t0 + .35 (u = .7), лёг на стол в t0 + .5
  { m: K("5|It didn't help that Grok kept making headlines for"), f: (s, h) => { const th = h.W('headlines', s.snap ?? h.EV(1, 1.72));
    return { replace: ['foley', 'shake'], cues: [0, 1].flatMap(i => { const t0 = th + i * .22; return [F(t0, 'paper.plane', `самолётик-заголовок ${i + 1} летит в Grok`, { gain: -2 - i * 2 }),
      F(t0 + .35, 'box.tap', `самолётик ${i + 1} бьётся о кубик`, { gain: -8 }), F(t0 + .5, 'paper.place', `самолётик ${i + 1} ложится на стол`, { gain: -6 })]; }) }; } },
  // #221 самолётики: t0 = слово − .3, полёт .4 → лёг в слово + .1
  { m: K('5|Indonesia and Malaysia blocked it.'), f: (s, h) => { const ti = h.W('Indonesia', 0), tm = h.W('Malaysia', 1.14);
    return { replace: ['props', 'foley', 'shake'], drop: ['extra'], cues: [[ti, 'INDONESIA'], [tm, 'MALAYSIA']].flatMap(([w, n]) => [
      F(Math.max(0, w - .3), 'paper.plane', `самолётик BLOCKED IN ${n} летит`, { gain: -4 }), F(w + .1, 'paper.place', `самолётик BLOCKED IN ${n} ложится на стол`, { gain: -2 })]) }; } },
  // #222 корона съезжает на «explain» (outBack .3); Маск берёт корону (td − .05) и поднимает
  { m: K('5|GROK: I can explain.'), f: (s, h) => { const tx = h.W('explain', h.EV(0, .38)), td = h.W("don't", s.dur * .8);
    return { replace: ['foley', 'shake'], cues: [F(tx, 'paper.handle', 'бумажная корона съезжает набок', { gain: -6 }), F(td - .05, 'paper.handle', 'Маск снимает корону с кубика', { gain: -4 })] }; } },
  // #224 press t0 = tS («SpaceX»)
  { m: K('5|In February, Musk folded xAI into his rocket'), f: (s, h) => { const tS = h.W('SpaceX', s.snap ?? h.EV(1, 3.36));
    return { replace: ['props', 'foley'], cues: [F(tS, 'stamp', 'Маск бьёт штампом MERGED по договору SPACEX + xAI')] }; } },
  // #226 на «burn» из сопла модели струйка дыма (thinSmoke(t − tb))
  { m: K('5|BOARD MEMBER: Rockets and chatbots?'), f: (s, h) => { const tb = h.W('burn', s.dur * .7);
    return { replace: ['foley', 'shake'], cues: [F(tb, 'steam.puff', 'из сопла модели ракеты тонкая струйка дыма', { gain: -8 })] }; } },
  // #227 пальцы печатают до tr («remarkable»), затем замирают
  { m: K('5|And this month, Musk admitted something remarkable.'), f: (s, h) => { const tr = h.W('remarkable', s.snap ?? h.EV(0, 1.82));
    return { replace: ['foley', 'shake'], drop: ['extra'], cues: [F(.05, 'typing.phone', 'тапы по экрану попеременно двумя руками (~6/с)', { align: 'span', dur: tr - .1, gain: -6 })] }; } },
  // #232 бирка PROPERTY OF GROK раскачивается с tg
  { m: K('5|Built for Grok.'), f: (s, h) => { const tg = h.W('Grok', s.snap ?? h.EV(0, .52));
    return { replace: ['props', 'foley'], cues: [F(tg, 'tag.flip', 'бирка PROPERTY OF GROK раскачивается на ручке', { gain: -4 })] }; } },
  // #233 9 счетов: t0 = tb + i·.15 − .25, на крышке в t0 + .3; каждый третий соскальзывает на стол (t0 + .3 … t0 + .5)
  { m: K("5|And by Musk's own account, Grok's bills were too"), f: (s, h) => { const tb = h.W('bills', s.snap ?? h.EV(0, 1.94));
    return { replace: ['foley', 'shake'], cues: [
      ...[...Array(9).keys()].map(i => F(tb + i * .15 + .05, 'paper.place', `счёт ${i + 1} падает на кубик`, { gain: +(-3 - i * .8).toFixed(1) })).filter(c => c.t < s.dur - .05),
      ...[2, 5].map(i => F(tb + i * .15 + .05, 'paper.slide', `счёт ${i + 1} соскальзывает на стол`, { align: 'span', dur: .2, gain: -10 })).filter(c => c.t < s.dur - .1),
    ] }; } },
  // #234 Дарио идёт: walk .3 … to + .9 (6 полушагов); pen t0 to − .1, dur 1.0; красная черта под надписью с to + 1.0 (.3)
  { m: K('5|Meanwhile, in San Francisco, the company'), f: (s, h) => { const to = h.W('opposite', h.EV(1, 4.0)), n = h.ACT.find(a => a.fn === 'walk')?.info.steps ?? 6;
    return { replace: ['props', 'foley'], cues: [
      ...h.STEPS(.3, to + .9, n, s.dur).map((t, i) => F(t, 'step', `Дарио идёт к экрану-доске: шаг ${i + 1}`, { gain: -8 - (i % 2) })),
      F(to - .1, 'marker.write', 'маркер в руке Дарио пишет NEED: COMPUTE', { align: 'span', dur: 1.0, gain: -2 }),
      ...(to + 1.2 < s.dur ? [F(to + 1.0, 'marker.line', 'красная черта под надписью', { align: 'span', dur: Math.min(.3, s.dur - to - 1.0), gain: -6 })] : []),
    ] }; } },
  // #235 свиток разворачивается до пола (tc, .6); коробка переворачивается (tch − .05, .35), пыль с tch + .3
  { m: K('5|DARIO: We have customers.'), f: (s, h) => { const tc = h.W('customers', h.EV(0, .24)), tch = h.W('chips', s.dur * .7);
    return { replace: ['foley', 'shake'], cues: [F(tc, 'scroll.unroll', 'Дарио разворачивает свиток заказов до пола', { align: 'span', dur: .6 }),
      F(tch - .05, 'box.tap', 'Даниэла переворачивает коробку CHIPS', { gain: -4 }), F(tch + .3, 'dust.puff', 'из пустой коробки сыплется пыль', { gain: -4 })] }; } },
  // #236 Даниэла поворачивает ноутбук экраном к Дарио (tl − .1, .25), экран с заводом при turn > .5
  { m: K('5|DARIO: Who has chips?'), f: (s, h) => { const tl = h.W('like', s.dur * .7);
    return { replace: ['foley', 'shake'], cues: [F(tl - .1, 'cloth.rustle', 'Даниэла поворачивает ноутбук', { gain: -6 }), F(tl + .03, 'tv.blip', 'на экране — завод в Мемфисе', { gain: -6 })] }; } },
  // #238 дверь переговорной открывается с tn за .45
  { m: K('5|What do you think happens next?'), f: (s, h) => { const tn = h.W('next', s.snap ?? h.EV(0, .82));
    return { replace: ['foley'], cues: [F(tn, 'door.open', 'дверь переговорной открывается'), F(tn, 'hinge.creak', 'петли двери', { align: 'span', dur: .45, gain: -8 })] }; } },
);
