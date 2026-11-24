// sound/manual/ch07-10.mjs — звук постановки L004, гл. 7–10 (film/shots/ch07–ch10.js, помощники lib710.js / lib.js / act.js). Формат — cues_manual.mjs.
// Время — формулы постановки: W_ → h.W, EV → h.EV, act.walk → h.STEPS (n полушагов посчитан по act.walk: путь / fsK плейта, stride 150),
// A.hand — ключи руки (касание = ключ с точкой), u01(t, a, dur) — движение с a за dur, flashK(t, q) — вспышка q … q + .1.
// Сквозной штамп «NO, THANKS»: удар = кадр касания (stampStrike t0 / касание колодки) — класс stamp, в what «NO, THANKS» (панч добавит cues.mjs);
// штампы, которые уже лежат (#241 флэшбэк, #299 стопка, #322 в луче), удара не получают: replace 'props' снимает общий штамп.
// Шаблоны T-* (без OVER), 3D-прокси (#247, #249, #250, #278), #293 — общие правила cues.mjs. Музыка, акценты BUT, обвал −29 %, ралли — не здесь.
import { K } from './common.mjs';
const F = (t, snd, what, o = {}) => ({ t, snd, what, vis: 'formula', ...o });
export const PART = [
  // ====================================================================================================================
  // гл. 7 «New Boss, New Owners» (film/shots/ch07.js)
  // ====================================================================================================================
  // #220 лист переворачивается fl = u01(t, .3, .7) (пик переворота .65), кисть назад с 1.05; на «Tan» поднимает глаза (без звука)
  { m: K('7|The new CEO is Lip-Bu Tan,'), f: (s, h) => ({ cues: [
      F(.3, 'page.turn', 'Тан переворачивает лист в стопке бумаг', { gain: -5 }),
      F(1.05, 'paper.place', 'кисть возвращается на стопку', { gain: -12 }),
    ] }) },
  // #221 рука помощника: hand [0 → ti − .05 (стопка легла) → ti + .2 → ti + .6 ушла]; чипы высыпаются ti + .05·i (outCubic .45)
  { m: K('7|a veteran chip investor.'), f: (s, h) => { const ti = h.W('investor', h.EV(0, .66));
    return { replace: ['props', 'foley'], cues: [
      F(.03, 'cloth.rustle', 'рука помощника несёт стопку папок PORTFOLIO', { gain: -12 }),
      F(ti - .05, 'folder.close', 'стопка папок ложится на стол Тана', { gain: -3 }),
      ...[0, 1, 2].map(i => F(ti + .05 * i + .03, 'tag.tick', `из верхней папки высыпается чип ${i + 1}`, { gain: -6 - 2 * i, pan: [-.15, .1, .3][i] })),
      F(ti + .2, 'cloth.rustle', 'рука уходит вправо', { gain: -14 }),
    ] }; } },
  // #222 иней fk = u01(t, tc − .2, .5) — ветвями от кромок; выдох: облачко с tc + .1 (1.1 с), рот «o» tc + .05 … tc + .95
  { m: K('7|His message is cold.'), f: (s, h) => { const tc = h.W('cold', h.EV(0, .66));
    return { replace: ['foley'], cues: [
      F(tc - .2, 'shimmer.sweep', 'иней ползёт по стеклу за спиной Тана', { align: 'span', dur: .5, gain: -7 }),
      F(tc - .15, 'crack', 'стекло потрескивает от мороза', { gain: -11 }),
      F(tc + .1, 'steam.puff', 'изо рта Тана облачко пара', { gain: -9 }),
    ] }; } },
  // #224 створка cl = inCubic(u01(t, tf − .55, .55)) — захлопывается на tf (толчок кадра bang); дужка замка защёлкивается на tf + .15; табличка висит с первого кадра
  { m: K('7|No customers no new factory.'), f: (s, h) => { const tf = h.W('factory', h.EV(0, 1.56));
    return { replace: ['props'], cues: [
      F(Math.max(0, tf - .55), 'cart.roll', 'сетчатая створка ворот катится на колёсиках', { align: 'span', dur: Math.min(.55, tf), gain: -8 }),
      F(tf, 'fence.rattle', 'ворота захлопываются — сетка дребезжит', { gain: -2, duck: -6 }),
      F(tf, 'metal.clunk', 'удар створки о столб', { gain: -5 }),
      F(tf + .15, 'lock.click', 'дужка замка защёлкивается', { gain: -3 }),
    ] }; } },
  // #226 Трамп печатает: палец стучит tap = max(0, sin(15t)) с .2 до конца плана
  { m: K('7|Then, in August, President Trump'), f: (s, h) => ({ replace: ['foley'], cues: [
      F(.2, 'typing.phone', 'Трамп печатает в телефоне', { align: 'span', dur: s.dur - .3, gain: -8 }),
    ] }) },
  // #228 телефон вздрагивает buzz при t < .45; подъём к глазам lift = u01(t, .2, .4)
  { m: K('7|and demands that he resign,'), f: (s, h) => ({ cues: [
      F(0, 'phone.buzz', 'телефон в руке Тана вибрирует', { align: 'span', dur: .45, gain: -4 }),
      F(.2, 'cloth.rustle', 'Тан подносит телефон к глазам', { gain: -11 }),
    ] }) },
  // #230 Тан: walk 0 … tm + .1 (n 8); Трамп встаёт rise = u01(t, tm − .1, .45); вспышки flashK(tm + .08), flashK(tm + .75) (FLASH = false — ядро не ставит)
  { m: K('7|A week later, they meet at the White House.'), f: (s, h) => { const tm = h.W('meet', h.EV(0, 1));
    return { replace: ['foley', 'shake'], cues: [
      ...h.STEPS(0, tm + .1, 8, s.dur).map((t, i) => F(t, 'step', `Тан входит по ковру: шаг ${i + 1}`, { gain: -10 - (i % 2) * 2, pan: .3 })),
      F(tm - .1, 'chair.scrape', 'Трамп встаёт из-за стола', { gain: -8 }),
      F(tm + .08, 'shutter', 'фотограф снимает', { pan: -.5 }), F(tm + .08, 'flash.pop', 'вспышка фотографа', { gain: -7, pan: -.5 }),
      F(tm + .75, 'shutter', 'второй кадр', { gain: -3, pan: -.5 }), F(tm + .75, 'flash.pop', 'вторая вспышка', { gain: -9, pan: -.5 }),
    ] }; } },
  // #231 handshake t0 td − .55, сцепка t1 td − .05, качания до t2 = min(d − .25, td + 1.25); вспышки flashK(tn, tn + .22, tn + .5, tn + .9) слева/справа по очереди;
  //   папка DEAL — в руке Тана с первого кадра
  { m: K('7|And they walk out with a deal nobody expected.'), f: (s, h) => { const td = h.W('deal', h.EV(0, .98)), tn = h.W('nobody', h.EV(1, 1.2));
    return { replace: ['foley', 'props'], cues: [
      F(Math.max(0, td - .55), 'cloth.rustle', 'Трамп и Тан тянут руки', { gain: -10 }),
      F(td - .05, 'cloth.slide', 'рукопожатие сцепилось, кисти качаются', { gain: -7 }),
      ...[tn, tn + .22, tn + .5, tn + .9].map((q, i) => [
        F(q, 'shutter', `вспышка ${i + 1}: затвор`, { gain: -2 - (i % 2) * 2, pan: i % 2 ? .6 : -.6 }),
        F(q, 'flash.pop', `вспышка ${i + 1}`, { gain: -8 - (i % 2) * 2, pan: i % 2 ? .6 : -.6 }),
      ]).flat(),
    ] }; } },
  // #234 бант ub = u01(t, tg, .7) слетает дугой; рука с ножом к K0 tp − .55 … tp − .05, разрез cutK (t − tp)/.22, кусок уносится tp + .35 … + .7
  { m: K('7|So instead of a gift, Washington took a piece of'), f: (s, h) => { const tg = h.W('gift', h.EV(0, .54)), tp = h.W('piece', h.EV(1, 2.02));
    return { replace: ['props', 'foley'], cues: [
      F(tg, 'cloth.slide', 'подарочный бант срывается с торта INTEL', { gain: -6 }),
      F(tg + .3, 'whoosh.small', 'бант улетает дугой', { align: 'apex', gain: -11 }),
      F(tp - .55, 'cloth.rustle', 'рука дяди Сэма с ножом входит справа', { gain: -11 }),
      F(tp, 'cloth.slide', 'нож прорезает торт', { align: 'span', dur: .22, gain: -3 }),
      F(tp + .22, 'glass.clink', 'нож упирается в блюдо', { gain: -12 }),
      F(tp + .35, 'whoosh.small', 'кусок торта уносят на лезвии', { align: 'apex', gain: -12, pan: .5 }),
    ] }; } },
  // #235 дядя Сэм протягивает купюру gv = u01(t, tl − .35, .35); зритель тянется с tl (.3), берёт на tl + .3
  { m: K('7|Like a parent who lends you money'), f: (s, h) => { const tl = h.W('lends', h.EV(0, .72));
    return { replace: ['foley'], cues: [
      F(tl - .35, 'cloth.rustle', 'дядя Сэм протягивает купюру', { gain: -10 }),
      F(tl + .3, 'paper.handle', 'зритель берёт купюру', { gain: -4 }),
    ] }; } },
  // #236 дядя Сэм: walk 0 … tr − .3 (n 8, полушаги через один), чемодан катится за кистью; табличка: hang = u01(t, tr − .32, .3), на гвозде с tr;
  //   зритель оборачивается A.turn(.45, 6/30)
  { m: K('7|and then moves into your spare room.'), f: (s, h) => { const tr = h.W('room', h.EV(1, 1.04));
    return { replace: ['props', 'foley', 'shake'], cues: [
      F(0, 'cart.roll', 'дядя Сэм вкатывает чемодан', { align: 'span', dur: Math.max(.3, tr - .3), gain: -6 }),
      ...h.STEPS(0, tr - .3, 8, s.dur).filter((_, i) => i % 2 === 1).map((t, i) => F(t, 'step', `дядя Сэм идёт к двери: шаг ${2 * i + 2}`, { gain: -10 - (i % 2), pan: -.2 })),
      F(.45, 'cloth.rustle', 'зритель оборачивается к двери', { gain: -13, pan: .2 }),
      F(tr, 'tag.tick', "табличка UNCLE SAM'S ROOM повисла на гвозде двери", { gain: -2, pan: -.4 }),
    ] }; } },
  // #238 стук: дверь вздрагивает на ts, ts + .17, ts + .34; Тан оборачивается (look) с ts; дверь op = u01(t, ti − .1, .5) — зелёный свет
  { m: K('7|And in September another investor.'), f: (s, h) => { const ts = h.W('September', h.EV(0, .18)), ti = h.W('investor', h.EV(2, 1.18));
    return { replace: ['foley'], cues: [
      ...[0, .17, .34].map((d, i) => F(ts + d, 'wood.knock', `стук в дверь ${i + 1}`, { gain: -1 - i, pan: -.6 })),
      F(ts + .08, 'chair.creak', 'Тан оборачивается к двери', { gain: -12 }),
      F(ti - .1, 'door.open', 'дверь открывается — зелёный свет', { gain: -2, pan: -.6 }),
      F(ti - .05, 'hinge.creak', 'петли двери', { align: 'span', dur: .5, gain: -11, pan: -.6 }),
    ] }; } },
  // #239 Дженсен: walk 0 … max(.6, d − .15) (n 7)
  { m: K('7|Nvidia.'), f: (s, h) => ({ replace: ['foley', 'shake'], cues: [
      ...h.STEPS(0, Math.max(.6, s.dur - .15), 7, s.dur).map((t, i) => F(t, 'step', `Дженсен шагает в кабинет: шаг ${i + 1}`, { gain: -7 - (i % 2) * 2, pan: -.3 })),
    ] }) },
  // #241 флэшбэк (сепия): папка едет sl = u01(t, tr, .5) (tr = EV 1 = 0), рука уходит .5 … .9; на «bought» оттиск вспыхивает красным gk = exp(−2.5(t − tb));
  //   штамп «NO, THANKS» лежит на папке с первого кадра — удара нет
  { m: K('7|Remember? Twenty years ago, Intel could have'), f: (s, h) => { const tr = h.EV(1, 0), tb = h.W('bought', h.EV(2, 2.54));
    return { replace: ['props', 'foley', 'shake'], cues: [
      F(tr + .02, 'paper.slide', 'рука двигает по столу папку NVIDIA — $20B', { align: 'span', dur: .5, gain: -3 }),
      F(.5, 'cloth.rustle', 'рука уходит', { gain: -13 }),
      F(tb, 'hit.red', 'оттиск «NO, THANKS» на папке вспыхивает красным (лежит, без удара)', { gain: -4 }),
      F(tb, 'glint', 'блик по оттиску', { gain: -8 }),
    ] }; } },
  // #242 чек: dn = u01(t, tb − .35, .35) — на стол к tb; рука [tb − .7 → tb − .05 → tb + .25 → tb + .7 ушла]
  { m: K('7|Now Nvidia was buying a piece of Intel.'), f: (s, h) => { const tb = h.W('buying', h.EV(0, .82));
    return { replace: ['props'], cues: [
      F(Math.max(0, tb - .7), 'cloth.rustle', 'рука в кожаном рукаве несёт чек', { gain: -11 }),
      F(tb - .02, 'paper.place', 'чек $5,000,000,000 ложится на стол', { gain: -1 }),
      F(tb + .25, 'cloth.rustle', 'рука уходит', { gain: -14 }),
    ] }; } },
  // #243 рука вверх up = u01(t, 0, .25), машет .1 … d − .1
  { m: K("7|JENSEN: Hi. I'm here to help."), f: (s, h) => ({ replace: ['foley', 'shake'], cues: [
      F(.03, 'cloth.rustle', 'Дженсен поднимает руку и машет', { gain: -8 }),
    ] }) },
  // #244 кисть к виску up = u01(t, .05, .3), трёт с .2
  { m: K('7|TAN: …I hate this.'), f: (s, h) => ({ replace: ['shake'], cues: [
      F(.05, 'cloth.rustle', 'Тан подносит руку к виску', { gain: -11 }),
      F(.25, 'cloth.slide', 'трёт висок', { align: 'span', dur: Math.max(.3, s.dur - .4), gain: -16 }),
    ] }) },
  // ====================================================================================================================
  // гл. 8 «The Rocket» (film/shots/ch08.js)
  // ====================================================================================================================
  // #251 рука с пультом pt = u01(t, td − .3, .3); столбик DEMAND растёт gr = outCubic(u01(t, td, .8))
  { m: K('8|Tan says demand for data-center CPUs'), f: (s, h) => { const td = h.W('demand', h.EV(0, .46));
    return { replace: ['props'], cues: [
      F(Math.max(0, td - .3), 'cloth.rustle', 'Тан наводит пульт на экран', { gain: -11 }),
      F(td, 'switch.click', 'щелчок пульта', { gain: -4 }),
      F(td, 'ui.slide', 'столбик DEMAND растёт выше рамки', { gain: -3 }),
    ] }; } },
  // #256 табличка падает dr = (t − (tn − .25))/.25 (inCubic) — на стол к tn, отскок; вспышка flashK(tn + .12) слева внизу (FLASH = false)
  { m: K('8|Intel itself says nothing.'), f: (s, h) => { const tn = h.W('nothing', h.EV(1, .9));
    return { replace: ['props'], cues: [
      F(tn - .1, 'whoosh.small', 'табличка NO COMMENT падает сверху', { align: 'apex', gain: -12 }),
      F(tn, 'wood.knock', 'табличка NO COMMENT стукается о стол и подскакивает', { gain: -1 }),
      F(tn + .12, 'shutter', 'фотограф в зале снимает', { gain: -3, pan: -.6 }),
      F(tn + .12, 'flash.pop', 'вспышка', { gain: -9, pan: -.6 }),
    ] }; } },
  // #258 принтер: полоса выходит pr = (t − .05)/max(.4, d − .2); редактор склоняется lean = u01(t, tj, .4)
  { m: K('8|The Wall Street Journal reports'), f: (s, h) => { const tj = h.W('Journal', h.EV(0, .4));
    return { replace: ['foley'], cues: [
      F(.05, 'printer', 'принтер печатает полосу THE WALL STREET JOURNAL', { align: 'span', dur: Math.max(.4, s.dur - .2), gain: -2 }),
      F(tj, 'cloth.rustle', 'редактор склоняется к листу', { gain: -14, pan: .4 }),
    ] }; } },
  // #265 две купюры: drops tt, tt + 1 — каждая уходит в прорезь за .25 с; ярлык «$1,000» u01(t, tt, .3); копилка INTC — с первого кадра
  { m: K('8|If you had put a thousand dollars into Intel in'), f: (s, h) => { const tt = h.W('thousand', h.EV(0, .41));
    return { replace: ['props', 'foley'], cues: [
      ...[tt, tt + 1].map((q, i) => F(q, 'paper.slide', `купюра $1,000 уходит в прорезь копилки (${i + 1})`, { align: 'span', dur: .25, gain: -3 - 3 * i })),
      F(tt + .05, 'tag.pop', 'ярлык «$1,000»', { gain: -7 }),
    ] }; } },
  // #266 копилка раздувается inf = outBack(u01(t, tf − .15, .45), 2.2), качка wob после tf; искры с tf, ярлык «≈ $4,000» u01(t, tf + .05, .35)
  { m: K("8|by June you'd have almost four thousand."), f: (s, h) => { const tf = h.W('four', h.EV(0, 1.38));
    return { replace: ['props'], cues: [
      F(tf - .15, 'spring', 'копилка INTC раздувается и пружинит', { gain: -5 }),
      F(tf, 'shimmer.sweep', 'вокруг копилки искрят монеты', { align: 'span', dur: Math.min(.8, s.dur - tf - .05), gain: -9 }),
      F(tf + .08, 'tag.pop', 'ярлык «≈ $4,000»', { gain: -4 }),
    ] }; } },
  // #267 калькулятор: «STAKE ▲» с ts − .2, стрелок 1 + floor(2.99·(t − ts + .2)/.9) — вторая на ts + .1, третья на ts + .4
  { m: K("8|The government's stake was suddenly worth several"), f: (s, h) => { const ts = h.W('several', h.EV(0, 1.3));
    return { replace: ['props', 'foley'], cues: [
      F(.03, 'cloth.rustle', 'дядя Сэм поднимает калькулятор', { gain: -12 }),
      F(ts - .2, 'calculator', 'на калькуляторе «STAKE ▲»', { gain: -2 }),
      F(ts + .1, 'ui.pop', 'вторая стрелка ▲', { gain: -7 }),
      F(ts + .4, 'ui.pop', 'третья стрелка ▲', { gain: -5 }),
    ] }; } },
  // #268 бросок throwK с tb − .25 (.2); телефон в воздухе tb … tb + .7 (2 оборота), ловит на tb + .7; подпрыгивает с tb (.5)
  { m: K('8|INVESTOR: Intel is back!'), f: (s, h) => { const tb = h.W('back', h.EV(0, .68));
    return { replace: ['foley'], cues: [
      F(tb - .25, 'cloth.rustle', 'инвестор замахивается телефоном', { gain: -11 }),
      F(tb, 'whoosh.small', 'телефон взлетает, крутясь', { gain: -7 }),
      ...(tb + .7 < s.dur - .03 ? [F(tb + .7, 'phone.pickup', 'инвестор ловит телефон', { gain: -5 })] : []),
    ] }; } },
  // #269 рука к затылку up = u01(t, 0, .25), чешет с .15 (sin 16t)
  { m: K('8|AIDE: What changed?'), f: (s, h) => ({ replace: ['shake'], cues: [
      F(0, 'cloth.rustle', 'помощник тянется к затылку', { gain: -11 }),
      F(.15, 'cloth.slide', 'чешет затылок', { align: 'span', dur: Math.max(.3, s.dur - .3), gain: -15 }),
    ] }) },
  // #270 рука входит come = u01(t, 0, .26); палец тычет jab(q) с пиком на q + .11 (q = .28, .62) — кольцо-всплеск там же; табло — с первого кадра
  { m: K('8|INVESTOR: The chart!'), f: (s, h) => ({ replace: ['props'], cues: [
      F(0, 'cloth.rustle', 'рука инвестора входит снизу', { gain: -12 }),
      ...[.28, .62].map((q, i) => F(q + .11, 'finger.tap', `палец тычет в табло INTC ▲▲▲ (${i + 1})`, { gain: -2 - 2 * i })),
    ] }) },
  // ====================================================================================================================
  // гл. 9 «The Crash» (film/shots/ch09.js)
  // ====================================================================================================================
  // #273 на экране «✓» ok = outBack(u01(t, tg, .35)); звонок идёт — линия спикерфона
  { m: K("9|Intel's quarter is actually good."), f: (s, h) => { const tg = h.W('good', h.EV(1, 1.04));
    return { replace: ['props'], cues: [
      F(0, 'phone.line', 'спикерфон: конференц-звонок с инвесторами', { align: 'span', dur: s.dur, gain: -10 }),
      F(tg, 'ui.pop', 'на экране «Q3 2026 ✓»', { gain: -3 }),
    ] }; } },
  // #275 рука с пультом pt = u01(t, tn − .3, .3); щелчок jab tn − .05 … tn + .2 (огонёк); слайд уезжает sw = outCubic(u01(t, tn, .35))
  { m: K('9|And then Intel tells investors what comes next.'), f: (s, h) => { const tn = h.W('next', h.EV(0, 1.88));
    return { replace: ['props'], cues: [
      F(tn - .3, 'cloth.rustle', 'Тан вытягивает руку с пультом', { gain: -11 }),
      F(tn - .05, 'switch.click', 'щелчок пульта', { gain: -3 }),
      F(tn, 'ui.slide', 'слайд «NEXT QUARTER ▼» въезжает', { gain: -3 }),
    ] }; } },
  // #277 табличка падает k = u01(t, ts − .15, .45), drop = (1 − outBack(k, 1.4)): на месте при k ≈ .42 (ts + .04), качается
  { m: K('9|PC sales are shrinking'), f: (s, h) => { const ts = h.W('shrinking', h.EV(0, .7));
    return { replace: ['props'], cues: [
      F(ts - .1, 'whoosh.small', 'табличка PC SALES ▼ опускается сверху', { align: 'apex', gain: -12 }),
      F(ts + .04, 'string.taut', 'нити таблички натягиваются, табличка качается', { gain: -4 }),
    ] }; } },
  // #279 зачёркивание cr = u01(t, tp − .1, .2); новый ценник съезжает по нитке nw = outCubic(u01(t, tp + .12, .35)) и качается
  { m: K('9|so PCs get pricier.'), f: (s, h) => { const tp = h.W('pricier', h.EV(0, .68));
    return { replace: ['props', 'foley'], cues: [
      F(tp - .1, 'marker.cross', 'ценник «$999» перечёркивается', { align: 'span', dur: .2, gain: -2 }),
      F(tp + .12, 'string.pull', 'новый ценник «$$$» съезжает по нитке', { align: 'span', dur: .3, gain: -8 }),
      F(tp + .4, 'tag.tick', 'ценник «$$$» качается поверх старого', { gain: -4 }),
    ] }; } },
  // #280 маячки: beacon on = .55 + .45·max(0, cos(5.5t + ph)) — у ворот (ph 0) пик на 0 и 2π/5.5 ≈ 1.14 с; мигалки машин, дым, зарево
  { m: K('9|And an accident at a factory in Israel'), f: (s, h) => ({ replace: ['foley'], cues: [
      ...[0, 2 * Math.PI / 5.5].filter(q => q < s.dur - .1).map((q, i) => F(q + .03, 'beep', `маячки у ворот: сигнал ${i + 1}`, { gain: -6 - 2 * i, pan: -.2 })),
    ] }) },
  // #282 Тан у спикерфона, пальцы теребят край стола — линия звонка весь план
  { m: K('9|TAN: Good news and bad news.'), f: (s, h) => ({ replace: ['foley'], cues: [
      F(0, 'phone.line', 'спикерфон: открытая линия звонка', { align: 'span', dur: s.dur, gain: -8 }),
    ] }) },
  // #283 инвестор в окне видеосвязи (REC) — та же линия
  { m: K('9|INVESTOR: Good news first.'), f: (s, h) => ({ cues: [
      F(0, 'phone.line', 'линия звонка: инвестор в окне видеосвязи', { align: 'span', dur: s.dur, gain: -10 }),
    ] }) },
  // #284 кисть к дужке h = u01(t, .2, .3); очки сняты на tr = .5; опускает dn = u01(t, .6, .35)
  { m: K('9|TAN: That was the good news.'), f: (s, h) => ({ replace: ['foley', 'shake'], cues: [
      F(0, 'phone.line', 'линия звонка', { align: 'span', dur: s.dur, gain: -11 }),
      F(.2, 'cloth.rustle', 'Тан тянется к дужке очков', { gain: -11 }),
      F(.5, 'glasses.tick', 'Тан снимает очки', { gain: -2 }),
      F(.6, 'cloth.slide', 'опускает очки к груди', { gain: -14 }),
    ] }) },
  // #286 зритель обнимает копилку hug = u01(t, .1, .5); ярлык «≈ $4,000» висит с первого кадра
  { m: K('9|That thousand dollars from June?'), f: (s, h) => ({ replace: ['props'], cues: [
      F(.1, 'cloth.rustle', 'зритель обнимает копилку', { gain: -9 }),
      F(.55, 'box.pat', 'ладони ложатся на бока копилки', { gain: -11 }),
    ] }) },
  // #287 сдувается df = u01(t, tf − .25, .7) (дрожит); 9 купюр вылетают tf − .2 + i·.09 (1.1 с); ярлык «< $400» u01(t, tf + .3, .35)
  { m: K("9|By late November, it's worth less than four hundre"), f: (s, h) => { const tf = h.W('four', h.EV(0, 2.22));
    return { replace: ['props', 'foley'], cues: [
      F(tf - .25, 'whoosh.air', 'копилка сдувается', { gain: -5 }),
      F(tf - .2, 'paper.flap', 'купюры вылетают из прорези', { gain: -3 }),
      F(tf + .2, 'paper.flap', 'купюры разлетаются', { gain: -8, pan: .3 }),
      F(tf + .3, 'tag.pop', 'ярлык «< $400»', { gain: -4 }),
    ] }; } },
  // #291 бейдж падает drop = (t − tl − .05)/.3 — в коробку на tl + .35; кисть возвращается к коробке back = u01(t, tl + .4, .3)
  { m: K('9|New layoffs.'), f: (s, h) => { const tl = h.W('layoffs', h.EV(0, .2));
    return { replace: ['props', 'foley'], cues: [
      F(tl + .05, 'cloth.rustle', 'сотрудник отпускает бейдж на шнурке', { gain: -13 }),
      F(tl + .35, 'box.tap', 'бейдж INTEL падает в коробку', { gain: -2 }),
      F(tl + .4, 'cloth.rustle', 'кисть снова берёт коробку', { gain: -14 }),
    ] }; } },
  // #292 вспышки flashK на .15, .6, tf + .05, tf + .22, tf + .42 (x 300 / 1600 / 700 / 1300 / 420 → pan); палец up = u01(t, tf − .25, .25) (FLASH = false)
  { m: K('9|Then Tan announces the first customer'), f: (s, h) => { const tf = h.W('first', h.EV(1, 1.36)), X = [300, 1600, 700, 1300, 420];
    return { replace: ['foley'], cues: [
      ...[.15, .6, tf + .05, tf + .22, tf + .42].filter(q => q < s.dur - .03).map((q, i) => [
        F(q, 'shutter', `вспышка ${i + 1}: затвор`, { gain: i < 2 ? -4 : -1 - (i % 2) * 2, pan: +((X[i] / 960 - 1) * .7).toFixed(2) }),
        F(q, 'flash.pop', `вспышка ${i + 1}`, { gain: i < 2 ? -10 : -7 - (i % 2) * 2, pan: +((X[i] / 960 - 1) * .7).toFixed(2) }),
      ]).flat(),
      F(tf - .25, 'cloth.rustle', 'Тан поднимает указательный палец', { gain: -10 }),
    ] }; } },
  // #294 фотограф опускает камеру dn = u01(t, .15, .35); вспышки нет (pressCamera flash 0) — снимаем общую вспышку
  { m: K('9|Who is it?'), f: (s, h) => ({ replace: ['foley', 'flash', 'shake'], cues: [
      F(.15, 'cloth.rustle', 'фотограф опускает камеру от лица', { gain: -8 }),
    ] }) },
  // #295 кисть к губам up = u01(t, 0, .25), палец встаёт при up > .7
  { m: K("9|He won't say."), f: (s, h) => ({ replace: ['shake'], cues: [
      F(0, 'cloth.rustle', 'Тан подносит палец к губам', { gain: -10 }),
    ] }) },
  // #296 табло зеленеет g = u01(t, tj, .3); трейдер подпрыгивает jp = sin(π(t − tj − .05)/.45) — приземление tj + .5; второй поднимает руку
  { m: K('9|The stock jumps sixteen percent in a day.'), f: (s, h) => { const tj = h.W('jumps', h.EV(0, .32));
    return { replace: ['props'], cues: [
      F(tj, 'flip.board', 'табло зеленеет: «INTC +16% ▲»', { gain: -3 }),
      F(tj + .05, 'cloth.rustle', 'трейдер подпрыгивает, второй вскидывает руку', { gain: -9 }),
      F(tj + .5, 'step', 'трейдер приземляется', { gain: -5, pan: .2 }),
    ] }; } },
  // ====================================================================================================================
  // гл. 10 «Ending» (film/shots/ch10.js)
  // ====================================================================================================================
  // #299 стопка листов со штампами лежит в луче с первого кадра (удара нет); лампа on = lampK(t, te − .1, { dur .5, flicker .6 }) — провал на te + .1 (.12 с)
  { m: K('10|So how did Intel miss everything?'), f: (s, h) => { const te = h.W('everything', h.EV(1, 1.74));
    return { replace: ['props', 'foley', 'shake'], cues: [
      F(te - .12, 'switch.click', 'щёлк выключателя настольной лампы', { gain: -4 }),
      F(te - .1, 'lamp.on', 'лампа над стопкой «NO, THANKS» разгорается', { gain: -2 }),
      F(te + .1, 'lamp.flicker', 'лампа мигает', { gain: -9 }),
      F(te + .3, 'lamp.buzz', 'гул лампы', { align: 'span', dur: Math.max(.3, s.dur - te - .35), gain: -16 }),
    ] }; } },
  // #302 головы поворачиваются A.turn(t0(i) = tq − .3 + i·.05, 5/30), i = 0..4
  { m: K('10|It just kept asking one question:'), f: (s, h) => { const tq = h.W('question', h.EV(0, 1.16));
    return { replace: ['foley'], cues: [
      F(tq - .3, 'cloth.rustle', 'члены совета поворачиваются к доске', { gain: -6 }),
      F(tq - .2, 'chair.creak', 'скрипят кресла', { gain: -12 }),
      F(tq - .1, 'cloth.rustle', 'последние доворачиваются', { gain: -10, pan: .3 }),
    ] }; } },
  // #303 A.pen: строка i пишется .03 + i·seg за seg − .22 (seg = (d − .4 − .03)/4); рука уходит с last.t1 + .04
  { m: K('10|will this make us money right now?'), f: (s, h) => { const T1 = s.dur - .4, gap = .22, seg = (T1 - .03) / 4, QT = ['WILL THIS', 'MAKE US', 'MONEY', 'RIGHT NOW?'];
    return { replace: ['props'], cues: [
      ...QT.map((q, i) => F(.03 + i * seg, 'marker.write', `маркер пишет «${q}»`, { align: 'span', dur: seg - gap, gain: -2 - (i % 2) })),
      F(.03 + 3 * seg + seg - gap + .04, 'cloth.rustle', 'рука с маркером уходит', { gain: -13 }),
    ] }; } },
  // #304 луч на айфон bk = u01(t, ti − .05, .2); ярлык iPHONE u01(t, ti + .1, .25)
  { m: K('10|The iPhone?'), f: (s, h) => { const ti = h.W('iPhone', h.EV(0, .12));
    return { replace: ['props', 'foley', 'shake'], cues: [
      F(Math.max(0, ti - .05), 'flood.on', 'луч падает на iPhone на столе', { gain: -4 }),
      F(ti + .12, 'tag.pop', 'ярлык «iPHONE»', { gain: -6 }),
    ] }; } },
  // #305 slam = stampStrike(t0 = te): касание и оттиск на te; ярлык NOT ENOUGH u01(t, te + .08, .2)
  { m: K('10|Not enough.'), f: (s, h) => { const te = h.W('enough', h.EV(0, .18));
    return { replace: ['props'], cues: [
      F(te, 'stamp', 'рука Отеллини бьёт штампом «NO, THANKS» по служебке про iPhone', { duck: -6 }),
      F(te + .1, 'tag.pop', 'ярлык «NOT ENOUGH»', { gain: -5 }),
    ] }; } },
  // #306 папка NVIDIA в луче: bk = u01(t, tn − .02, .2) (tn = 0)
  { m: K('10|Nvidia?'), f: (s, h) => { const tn = h.W('Nvidia', h.EV(0, 0));
    return { replace: ['props'], cues: [F(Math.max(0, tn), 'flood.on', 'луч падает на зелёную папку NVIDIA', { gain: -4 })] }; } },
  // #307 slam(t0 = te) по папке NVIDIA; ярлык TOO EXPENSIVE u01(t, te + .08, .2)
  { m: K('10|Too expensive.'), f: (s, h) => { const te = h.W('expensive', h.EV(0, .12));
    return { replace: ['props'], cues: [
      F(te, 'stamp', 'штамп «NO, THANKS» по папке NVIDIA', { duck: -6 }),
      F(te + .1, 'tag.pop', 'ярлык «TOO EXPENSIVE»', { gain: -5 }),
    ] }; } },
  // #308 машина EUV в луче bk = u01(t, tm − .05, .2); ярлык EUV u01(t, tm + .05, .25)
  { m: K('10|New machines?'), f: (s, h) => { const tm = h.W('machines', h.EV(0, .22));
    return { replace: ['props'], cues: [
      F(tm - .05, 'flood.on', 'луч падает на машину EUV', { gain: -4 }),
      F(tm + .07, 'tag.pop', 'ярлык «EUV»', { gain: -6 }),
    ] }; } },
  // #309 slam(t0 = tr + .18) — удар на 0.18 с позже слова (толчок shk там же); ярлык TOO RISKY уже с tr + .08 (раньше удара)
  { m: K('10|Too risky.'), f: (s, h) => { const tr = h.W('risky', h.EV(0, .16));
    return { replace: ['props'], cues: [
      F(tr + .08, 'tag.pop', 'ярлык «TOO RISKY»', { gain: -6 }),
      F(tr + .18, 'stamp', 'штамп «NO, THANKS» по заказу на машины EUV', { duck: -6 }),
    ] }; } },
  // #310 колодка: A.hand [0 → te − .02 касание листа (оттиск с te) → te + .16 → te + .34 → te + .52 поставлен справа]; отпускает rel = te + .62, рука уходит .38 с;
  //   ценник: рука сверху с tc − .62 к шейке NK на tc − .04, ценник на шейке с tc (качается), рука уходит tc + .22 … tc + .6
  { m: K('10|And every "no" was cheap.'), f: (s, h) => { const te = h.W('every', h.EV(0, .14)), tc = h.W('cheap', h.EV(1, 1.64)), rel = te + .62;
    return { replace: ['props'], cues: [
      F(te - .02, 'stamp', 'Тан бьёт штампом «NO, THANKS» по листу на столе', { gain: -1, duck: -6 }),
      F(te + .52, 'wood.knock', 'штамп переставлен и поставлен рядом с оттиском', { gain: -8 }),
      F(rel, 'cloth.rustle', 'кисть отпускает штамп и уходит', { gain: -13 }),
      F(tc - .62, 'cloth.rustle', 'рука несёт ценник «$0» за нитку', { gain: -13 }),
      F(tc - .04, 'string.pull', 'нитку ценника накидывают на шейку штампа', { align: 'span', dur: .26, gain: -7 }),
      F(tc, 'tag.tick', 'ценник «$0» повис на штампе и качается', { gain: -3 }),
    ] }; } },
  // #314 счёт падает fl = u01(t, tb − .35, .35) (inCubic, кружится) — на стол к tb, отскок; Тан — shock на tb + .05
  { m: K('10|Twenty years later, the bill arrived.'), f: (s, h) => { const tb = h.W('bill', h.EV(0, 1.32));
    return { replace: ['props', 'foley'], cues: [
      F(tb - .35, 'paper.flap', 'счёт THE BILL кружится, падая сверху', { gain: -8 }),
      F(tb, 'folder.close', 'счёт шлёпается на стол', { gain: -1 }),
      F(tb + .05, 'chair.creak', 'Тан отшатывается', { gain: -11 }),
    ] }; } },
  // #315 рулон un = outCubic(u01(t, to − .15, .6)) — со стола до пола
  { m: K('10|All at once.'), f: (s, h) => { const to = h.W('once', h.EV(0, .42));
    return { replace: ['props', 'foley'], cues: [
      F(to - .15, 'scroll.unroll', 'счёт разворачивается рулоном до пола', { align: 'span', dur: .6, gain: -2 }),
      F(to + .35, 'paper.place', 'рулон докатывается до пола', { gain: -9 }),
    ] }; } },
  // #316 табличка HOPE: on = lampK(t, th − .05, { dur .3, flicker 1 }) — мигнула и горит
  { m: K('10|Today, Intel runs on hope.'), f: (s, h) => { const th = h.W('hope', h.EV(1, 1.38));
    return { replace: ['props'], cues: [
      F(th - .05, 'neon.on', 'над воротами загорается табличка HOPE', { gain: -2 }),
      ...(th + .25 < s.dur - .2 ? [F(th + .25, 'lamp.buzz', 'гул таблички HOPE', { align: 'span', dur: s.dur - th - .3, gain: -17 })] : []),
    ] }; } },
  // #318 поворот к нам A.turn(t, tth − .15, side → front, 7/30)
  { m: K('10|So what do you think'), f: (s, h) => { const tth = h.W('think', h.EV(0, .42));
    return { replace: ['foley', 'shake'], cues: [
      F(Math.max(0, tth - .15), 'cloth.rustle', 'зритель поворачивается к нам', { gain: -8 }),
      F(Math.max(0, tth - .1), 'chair.creak', 'стул скрипит', { gain: -14 }),
    ] }; } },
  // #320 тень растёт pre = u01(t, 0, tb); оттиск noThanks(k = u01(t, tb, .12)) — 1.8× → 1× к tb + .12, толчок кадра и красный ореол с tb
  //   (удар — +.1 к появлению, как у штампов ядра: vt = tb)
  { m: K('10|just the biggest "no, thanks" in tech history?'), f: (s, h) => { const tb = h.W('biggest', h.EV(0, .34));
    return { replace: ['props'], cues: [
      F(.02, 'shadow.swell', 'тень гигантского штампа накрывает кадр', { align: 'span', dur: Math.max(.15, tb - .02), gain: -6 }),
      F(tb + .1, 'stamp', 'гигантский штамп «NO, THANKS» на весь кадр', { vt: tb, duck: -8 }),
    ] }; } },
  // #321 палец стучит tap с .05 весь план; пузырьки i всплывают с tc − .1 + .2i; ярлык COMMENTS ↓ u01(t, tc, .3)
  { m: K('10|Tell me in the comments.'), f: (s, h) => { const tc = h.W('comments', h.EV(0, .48));
    return { replace: ['props', 'foley'], cues: [
      F(.05, 'typing.phone', 'зритель печатает в телефоне', { align: 'span', dur: s.dur - .15, gain: -9 }),
      ...[0, 1, 2].map(i => F(tc - .1 + .2 * i, 'ui.pop', `из телефона всплывает пузырёк комментария ${i + 1}`, { gain: -6 - 2 * i, pan: .2 + .15 * i })),
      F(tc + .03, 'tag.pop', 'ярлык «COMMENTS ↓»', { gain: -6 }),
    ] }; } },
  // #322 штамп с ценником «$0» стоит в луче (удара нет); свет гаснет on = lampK(t, d − 1.05, { off, dur .8 })
  { m: K('10|— (без голоса, музыка)'), f: (s, h) => { const to = s.dur - 1.05;
    return { replace: ['props', 'foley', 'shake'], cues: [
      F(0, 'lamp.buzz', 'гул лампы над штампом «NO, THANKS» в луче', { align: 'span', dur: Math.max(.3, to), gain: -14 }),
      F(to, 'switch.click', 'выключатель щёлкает', { gain: -4 }),
      F(to, 'power.down', 'свет медленно гаснет', { gain: -3 }),
    ] }; } },
];
