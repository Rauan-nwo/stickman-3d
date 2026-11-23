// sound/manual/ch03-04.mjs — звук постановки L003 гл. 3 «Built Around One Man» и гл. 4 «The Accountant Takes the Wheel» (film/shots/ch03.js, ch04.js,
// 3D #97 — scenes/hq_no2/film.js, шаблоны T-split / T-wheel / T-arch — animatic/core.js + conf.js). Формат — cues_manual.mjs.
// Время — формулы постановки: W_ → h.W, EV → h.EV, walk → h.STEPS (n — полушаги act.walk: round(2·Lfig·.56/150), посчитано по plates.json),
// ez/pop/drop — начало движения t0 (+ длительность), drop() с отскоком — первое касание t0 + d/2.75.
import { K } from './common.mjs';
const F = (t, snd, what, o = {}) => ({ t, snd, what, vis: 'formula', ...o });
const STEP = (h, s, t0, t1, n, who, g = -10, every = 1) => h.STEPS(t0, t1, n, s.dur).filter((_, i) => i % every === 0).map((t, i) => F(t, 'step', `${who}: шаг ${i + 1}`, { gain: g - (i % 2) }));
export const PART = [
  // ====================================================================================================================
  // гл. 3 «Built Around One Man» (film/shots/ch03.js)
  // ====================================================================================================================
  // #94 T-split, art 'tower' (core.js): окно 1 загорается на lit (= «tower»), башня растёт outBack(u/.7) — этажи VP · COO · CEO встают за .7 с
  { m: K('3|built like an office tower.'), f: (s, h) => { const tl = h.EV(0, h.W('tower', .8));
    return { drop: ['page.turn'], cues: [F(tl, 'riser.tower', 'оргсхема-башня растёт этажами', { align: 'span', dur: .7, gain: -4 })] }; } },
  // #97 3D коридор (scenes/hq_no2/film.js): tO = ev[0] («officer») — левый винт срывается, табличка COO качается на правом (.14), tFall = tO + .16 — падает
  //   (FALLT по высоте пилястры ≈ .3 с — оценка, геометрию 3D не считал), лампа COO гаснет offK(t − tO − .05) за .45; дверь No. 2 — sstep(tTwo − .04, .45)
  { m: K('3|No chief operating officer.'), f: (s, h) => { const tO = h.EV(1, h.W('officer', 1.02)), tT = h.EV(2, h.W('two', 2.575));
    return { replace: ['props'], cues: [
      F(tO, 'clip.snap', 'срывается левый винт таблички COO', { gain: -4 }),
      F(tO + .05, 'power.down', 'лампа над кабинетом COO гаснет', { align: 'span', dur: .45, gain: -10 }),
      F(tO + .16 + .3, 'tag.slap', 'табличка COO падает на пол у пилястры (≈ FALLT)', { gain: -2 }),
      F(tT - .04, 'hinge.creak', 'дверь No. 2 открывается внутрь', { align: 'span', dur: .45, gain: -4 }),
      F(tT - .04, 'door.open', 'дверь No. 2 открывается — за ней пусто', { gain: -6 }),
    ] }; } },
  // #95 колесо: «JENSEN» на ступице — с первого кадра (TPL_OWN), бирка общих правил лишняя
  { m: K('3|Nvidia was built like a bicycle wheel.'), f: () => ({ replace: ['props'], cues: [] }) },
  // #99 планер: рука входит ez(0, .4), к первой ячейке te − .35 (.3); зачёркивания по ячейкам с te − .05 + k·.09 по .16 (5 ячеек, всего .61 с)
  { m: K("3|He didn't even hold one-on-ones."), f: (s, h) => { const te = h.W('one-on-ones', s.snap ?? h.EV(0, .68));
    return { replace: ['foley'], drop: ['marker.cross'], cues: [
      F(.02, 'cloth.rustle', 'рука Дженсена с ручкой входит в кадр', { gain: -12 }),
      F(te - .35, 'cloth.rustle', 'рука подводит ручку к первой ячейке 1:1', { gain: -12 }),
      F(te - .05, 'marker.line', 'ручка зачёркивает «1:1» в пяти днях подряд', { align: 'span', dur: .61, gain: -2 }),
    ] }; } },
  // #100 подкаст: жест Дженсена gauss(ti + .1, .35) — рука поднимается к «impossible»
  { m: K('3|In his words:'), f: (s, h) => { const ti = h.W('impossible', s.snap ?? 3.6);
    return { cues: [F(ti - .25, 'cloth.rustle', 'Дженсен поднимает руку в жесте', { gain: -12 })] }; } },
  // #101 стол сверху: 5 стопок падают с tp + .05 + i·.1 (outBack .22, касание ≈ +.12); галочка te (.22); рука к клетке OK с te − .4 (.38)
  { m: K('3|He personally reviewed the pay of every employee.'), f: (s, h) => { const tp = h.EV(0, h.W('pay', 1.22)), te = h.EV(1, h.W('every', 1.62));
    return { replace: ['props'], cues: [
      ...[0, 2, 4].map((i, k) => F(tp + .05 + i * .1 + .12, 'stack.drop', `стопка PAY REVIEW №${i + 1} шлёпается на стол`, { gain: -4 - 3 * k })),
      F(te - .4, 'cloth.rustle', 'рука с ручкой тянется к клетке OK', { gain: -12 }),
      F(te, 'marker.line', 'галочка в клетке OK', { align: 'span', dur: .22, gain: -2 }),
    ] }; } },
  // #102 колесо (WHEELS.roll = «fast»): шаблон ставит cart.roll + spark; словарь фоли даёт второй spark — убран; колесо уезжает (rollU²·500) — свист
  { m: K('3|It made Nvidia fast.'), f: (s, h) => { const tr = h.EV(0, h.W('fast', .62));
    return { replace: ['foley'], cues: [F(tr + .45, 'whoosh.speed', 'колесо уносится вправо', { align: 'apex', gain: -6 })] }; } },
  // #105 ящик: рука входит ez(.1, .55); ящик выдвигается k = ez(tp − .15, .45); табличка PLAN B на лицевой панели — с первого кадра
  { m: K('3|It also meant there was no plan B.'), f: (s, h) => { const tp = h.W('plan', s.snap ?? h.EV(0, 1.3));
    return { replace: ['props', 'foley'], cues: [
      F(.1, 'cloth.rustle', 'рука Дженсена берётся за ручку ящика', { gain: -12 }),
      F(tp - .15, 'drawer.slide', 'деревянный ящик выдвигается', { align: 'span', dur: .45, gain: -6, duck: -10 }),
      F(tp + .3, 'wood.knock', 'ящик упирается — внутри пусто', { gain: -6 }),
    ] }; } },
  // #106 совет: EXEC тычет в кресло (t2 − .35 → t2); AIDE поднимает табличку NO. 2 с t1 − .25 (.35); табличка на столе с первого кадра
  { m: K("3|EXEC: So who's number two?"), f: (s, h) => { const t2 = h.W('two', h.EV(0, .48)), t1 = h.W('one', 1.52);
    return { replace: ['props', 'foley'], cues: [
      F(t2 - .35, 'cloth.rustle', 'EXEC показывает рукой на кресло No. 2', { gain: -10 }),
      F(t1 - .25, 'paper.handle', 'помощник поднимает табличку NO. 2 — под ней пусто', { gain: -4 }),
    ] }; } },
  // #108 пробковая доска: карточки покупателей выпрыгивают с .3 + i·.12 (outBack .3); на «three» булавки и нити — общие правила (pin.push, string.pull)
  { m: K('3|In the first half of this year, just three direct'), f: () => ({ cues: [0, 1, 2].map(i => F(.3 + i * .12 + .1, 'photo.pat', `карточка DIRECT BUYER ${'ABC'[i]} ложится на доску`, { gain: -8 - 2 * i })) }) },
  // #110 EXEC разводит руками ez(.1, .4); AIDE показывает на портрет с tg − .1 (.3), кивок tg + .15
  { m: K('3|EXEC: And who did they deal with?'), f: (s, h) => { const tg = h.W('Guess', s.whip?.t ?? 1.14);
    return { replace: ['foley'], cues: [
      F(.1, 'cloth.rustle', 'EXEC разводит руками', { gain: -8 }),
      F(tg - .1, 'cloth.rustle', 'помощник показывает на портрет Дженсена', { gain: -10 }),
    ] }; } },
  // #111 инвестор: поворот от мониторов A.turn(ti + .1, 6/30)
  { m: K('3|One investor put it this way:'), f: (s, h) => { const ti = h.W('investor', .14);
    return { cues: [F(ti + .1, 'cloth.rustle', 'инвестор поворачивается к нам', { gain: -10 })] }; } },
  // #112 арка: «JENSEN» в замковом камне — шаблон сам рисует (TPL_OWN), бирка лишняя; chip.glow / crack / sand.pour — шаблонные, время верное
  { m: K('3|"I don'), f: () => ({ replace: ['props'], cues: [] }) },
  // #113 стол совета: паук на нити виден с tc − .4, бежит по табличке u = (t − tc)/.7
  { m: K('3|For thirty-three years, a company worth trillions'), f: (s, h) => { const tc = h.EV(2, h.W('chair', 3.42));
    return { cues: [
      F(tc - .4, 'string.pull', 'паук спускается на нити к табличке', { align: 'span', dur: .35, gain: -14 }),
      F(tc, 'ticks.marks', 'паук перебегает по табличке CHAIR OF THE BOARD', { align: 'span', dur: .7, gain: -10 }),
    ] }; } },
  // #114 колесо (своё в ch03.js): копилки повисают с tc − .1 + k·.04 (outBack .3), на нитях с обода
  { m: K('3|And this wheel holds more than chips.'), f: (s, h) => { const tc = h.W('chips', 1.46);
    return { drop: ['coins.pour'], cues: [
      F(tc - .1, 'string.taut', 'нити с копилками натягиваются на спицах', { gain: -8 }),
      F(tc, 'coins.pour', 'копилки 401(k) звякают монетами', { gain: -8 }),
    ] }; } },
  // #115 кухня: взмах gauss(to + .25) — общая фоли верна; выписка в руке с tf − .75; на «fund» рука прижимает её магнитом к холодильнику (tf)
  { m: K("3|VIEWER: I don't own Nvidia."), f: (s, h) => { const tf = h.EV(2, h.W('fund', 2.88));
    return { replace: ['props'], cues: [F(tf - .75, 'paper.handle', 'зритель берёт выписку S&P 500 FUND', { gain: -8 })] }; } },
  // #116 кивки gauss(ty + .2), (ty + .5); строка NVIDIA подсвечивается k = (t − to)/.2
  { m: K('3|VIEWER: Yes. Then you own Nvidia.'), f: (s, h) => { const ty = h.W('Yes', 0), to = h.EV(1, h.W('own', 1.15));
    return { replace: ['props', 'foley'], cues: [
      F(ty + .1, 'cloth.rustle', 'зритель кивает', { gain: -12 }),
      F(to, 'marker.hl', 'в выписке загорается строка NVIDIA', { align: 'span', dur: .2, gain: -4 }),
    ] }; } },
  // #118 весы (scaleRig): гиря NVIDIA падает с tn − .12 за .25 (u²) — касание tn + .13; коромысло outBack(tn + .13, .4)
  { m: K('3|and several hundred of it is Nvidia.'), f: (s, h) => { const tn = h.W('Nvidia', s.snap ?? 1.84);
    return { drop: ['scale.drop', 'scale.creak'], cues: [
      F(tn + .13, 'scale.drop', 'гиря NVIDIA / SEVERAL HUNDRED падает на правую чашу'),
      F(tn + .15, 'scale.creak', 'коромысло весов качается', { gain: -4 }),
    ] }; } },
  // #119 вставка: копилка стоит на плате с первого кадра; на «one» чип загорается k = (t − to)/.2
  { m: K('3|Your retirement rides on one company.'), f: (s, h) => { const to = h.EV(1, h.W('one', 1.3));
    return { replace: ['props'], cues: [F(to, 'chip.glow', 'на чипе платы загорается NVIDIA', { gain: -2 })] }; } },
  // #121 heldPaper: палец касается фото в tg, отскок tg + .12, второй тычок tg + .22
  { m: K('3|VIEWER: I never picked this guy.'), f: (s, h) => { const tg = h.W('guy', .7);
    return { cues: [
      F(tg, 'finger.tap', 'палец тычет в фото Дженсена в газете', { gain: -2 }),
      F(tg, 'paper.handle', 'газета шуршит от тычка', { gain: -10 }),
      F(tg + .22, 'finger.tap', 'второй тычок', { gain: -6 }),
    ] }; } },
  // #122 штамп: въезжает справа ez(tr − .85, .5), опускается ez(tr − .3, .3) — касание tr; поднимается tr + .18, уходит ez(tr + .4, .5)
  { m: K("3|You didn't have to. You just had to save for"), f: (s, h) => { const tr = h.W('retirement', s.snap ?? 2.3);
    return { replace: ['props'], cues: [
      F(tr - .85, 'cloth.rustle', 'рука зрителя приносит штамп', { gain: -12 }),
      F(tr, 'stamp', 'штамп AUTO-ENROLLED бьёт по выписке'),
      F(tr + .4, 'cloth.rustle', 'рука уносит штамп из кадра', { gain: -14 }),
    ] }; } },
  // #123 газета: заголовок на «private» (tp); бюллетень сдувает u = (t − tv + .12)/.45 — лежит на столе с первого кадра
  { m: K('3|VIEWER: So my retirement rode on his private life.'), f: (s, h) => { const tp = h.EV(0, h.W('private', 1.7)), tv = h.EV(1, h.W('vote', 3.84));
    return { replace: ['props'], cues: [
      F(tp, 'paper.handle', 'в газете проступает NVIDIA CEO RESIGNS', { gain: -6 }),
      F(tv - .12, 'whoosh.air', 'порыв сдувает бюллетень', { align: 'span', dur: .45, gain: -6 }),
      F(tv - .05, 'paper.flap', 'бюллетень SHAREHOLDER VOTE улетает со стола', { gain: -3 }),
    ] }; } },

  // ====================================================================================================================
  // гл. 4 «The Accountant Takes the Wheel» (film/shots/ch04.js)
  // ====================================================================================================================
  // #125 Колетт: walk 0 … 1.7 (6 полушагов), поворот A.turn(1.75)
  { m: K("4|Nvidia's new boss is Colette Kress."), f: (s, h) => ({ replace: ['foley'], cues: [
    ...STEP(h, s, 0, 1.7, 6, 'Колетт входит в кабинет', -9),
    F(1.75, 'cloth.rustle', 'Колетт поворачивается к пустому креслу', { gain: -12 }),
  ] }) },
  // #126 папки: 14 папок въезжают на полки с t13 + i·.085 по .2 (всего ≈ 1.3 с)
  { m: K('4|Thirteen years running its money.'), f: (s, h) => { const t13 = h.W('Thirteen', 0);
    return { replace: ['props'], cues: [
      F(t13, 'paper.slide', 'папки 2013 … 2026 одна за другой въезжают на полки', { align: 'span', dur: 14 * .085 + .2, gain: -6 }),
      ...[0, 6, 13].map((i, k) => F(t13 + i * .085 + .2, 'folder.close', `папка ${2013 + i} встаёт на место`, { gain: -6 - 2 * k })),
    ] }; } },
  // #127 таблички падают drop(t0 = tc − .05 / tf − .05, d .4) с отскоком — первое касание t0 + .4/2.75
  { m: K('4|Now interim CEO and still CFO.'), f: (s, h) => { const tc = h.EV(0, h.W('CEO', .56)), tf = h.EV(1, h.W('CFO', 2.08));
    return { replace: ['props'], cues: [
      F(tc - .05 + .145, 'wood.knock', 'табличка CEO (INTERIM) падает на стол CEO', { gain: -2, pan: .2 }),
      F(tf - .05 + .145, 'wood.knock', 'табличка CFO падает на стол CFO', { gain: -3, pan: -.4 }),
    ] }; } },
  // #129 инженер кладёт конверт в tb (рука с tb − .3); Колетт перебегает walk(tw + .02 … tw + .5, 6 полушагов, ноги под столом), садится ez(tw + .55, .25)
  { m: K("4|ENGINEER: I'd like money for something bold."), f: (s, h) => { const tb = h.EV(0, h.W('bold', .98)), tw = s.whip?.t ?? 1.83;
    return { replace: ['foley'], cues: [
      F(tb - .3, 'cloth.rustle', 'инженер тянется с конвертом к столу', { gain: -12 }),
      F(tb, 'paper.place', 'конверт с ракетой ложится на стол CEO', { gain: -2 }),
      ...STEP(h, s, tw + .02, tw + .5, 6, 'Колетт перебегает за стол CFO', -14, 2),
      F(tw + .6, 'chair.creak', 'Колетт садится в кресло CFO', { gain: -6 }),
    ] }; } },
  // #130 инженер пожимает плечами gauss(.55, .22); на «come» ладонь толкает конверт (tc), он скользит outCubic за .55
  { m: K("4|ENGINEER: There aren't any yet."), f: (s, h) => { const tc = h.W('come', h.EV(0, 1.36));
    return { replace: ['foley'], cues: [
      F(.4, 'cloth.rustle', 'инженер пожимает плечами', { gain: -10 }),
      F(tc, 'paper.slide', 'Колетт отталкивает конверт-ракету по столу', { align: 'span', dur: .55, gain: -2 }),
    ] }; } },
  // #132 / #140 T-year: листок падает (paper.place шаблона); фоли «листок» давала второй звук — убрана
  { m: K('4|August twenty ten.'), f: () => ({ replace: ['foley'], cues: [] }) },
  { m: K('4|Twenty eighteen.'), f: () => ({ replace: ['foley'], cues: [] }) },
  // #133 HP: CEO идёт walk(0 … 1.9, 9 полушагов); табличка CEO срывается в tr, падает inCubic за .45 — на полу tr + .45
  { m: K("4|HP's CEO resigns"), f: (s, h) => { const tr = h.EV(1, h.W('resigns', .86));
    return { replace: ['props'], cues: [
      ...STEP(h, s, 0, 1.9, 9, 'CEO HP идёт с коробкой', -10),
      F(tr, 'clip.snap', 'табличка CEO срывается с двери', { gain: -6 }),
      F(tr + .45, 'tag.slap', 'табличка CEO падает на пол', { gain: -3 }),
    ] }; } },
  // #135 совет HP: на «now» все поворачиваются к пустому креслу (вид меняется в tn + .1)
  { m: K('4|AIDE: So who runs HP now?'), f: (s, h) => { const tn = h.W('now', s.snap ?? .9);
    return { cues: [F(tn, 'cloth.rustle', 'совет HP поворачивается к креслу CEO', { gain: -10 }), F(tn + .08, 'chair.creak', 'скрипят кресла', { gain: -12 })] }; } },
  // #136 CFO HP: walk(.05 … t1 = max(.45, tt + .2), 4 полушага, ноги под столом), садится ez(t1, .35)
  { m: K('4|CFO: Me. Temporarily.'), f: (s, h) => { const tt = h.W('Temporarily', .26), t1 = Math.max(.45, tt + .2);
    return { replace: ['foley'], cues: [
      ...STEP(h, s, .05, t1, 4, 'CFO HP шагает к креслу CEO', -14),
      F(t1 + .1, 'chair.creak', 'CFO HP садится в кресло CEO', { gain: -4 }),
    ] }; } },
  // #137 весы HP: на «fifteen» гиря −$15 BILLION слетает дугой за кадр (fly .8), чаша HP поднимается outBack(tf + .04, .55), красная подпись pop(tf)
  { m: K('4|In two weeks, HP was fifteen'), f: (s, h) => { const tf = h.EV(2, h.W('fifteen', 1.7));
    return { drop: ['scale.drop', 'scale.creak'], cues: [
      F(tf, 'hit.number', 'красная подпись −$15 BILLION', { gain: -4 }),
      F(tf + .15, 'whoosh.small', 'гиря слетает с чаши HP за кадр', { align: 'apex', gain: -2 }),
      F(tf + .08, 'scale.creak', 'чаша HP подлетает вверх', { gain: -3 }),
    ] }; } },
  // #139 биржа: руки трейдеров вверх ez(tu, .3), табло зеленеет k = (t − tu)/.25; строка HP — с первого кадра
  { m: K('4|The market, meanwhile, went up.'), f: (s, h) => { const tu = h.W('up', s.snap ?? 1.22);
    return { replace: ['props'], cues: [
      F(tu, 'ticker.jump', 'табло: S&P 500 +6.8%', { gain: -2 }),
      F(tu, 'cloth.rustle', 'трейдеры вскидывают руки', { gain: -8 }),
      F(tu + .05, 'crowd.cheer', 'трейдеры радуются', { gain: -12, duck: -14 }),
    ] }; } },
  // #141 Intel: CEO идёт walk(0 … 3.2, 8 полушагов); табличка срывается в tr, падает inCubic за .5
  { m: K("4|Intel's CEO resigns"), f: (s, h) => { const tr = h.EV(0, h.W('resigns', .86));
    return { replace: ['props'], cues: [
      ...STEP(h, s, 0, 3.2, 8, 'CEO Intel идёт с коробкой к двери', -10),
      F(tr, 'clip.snap', 'табличка CEO срывается с двери', { gain: -6 }),
      F(tr + .5, 'tag.slap', 'табличка CEO падает на пол', { gain: -3 }),
    ] }; } },
  // #142 совет Intel: на «now» все смотрят на кресло; финдиректор поднимает руку ez(tt − .1, .3)
  { m: K('4|AIDE: So who runs Intel now?'), f: (s, h) => { const tn = h.EV(0, h.W('now', 1.1)), tt = h.W('Temporarily', 2.35);
    return { replace: ['shake'], cues: [
      F(tn, 'chair.creak', 'совет Intel поворачивается к пустому креслу', { gain: -10 }),
      F(tt - .1, 'cloth.rustle', 'финдиректор Intel поднимает руку', { gain: -6 }),
    ] }; } },
  // #143 член совета протягивает табличку ez(tp − .25, .35); финдиректор берёт её в ts + .1 … ts + .15
  { m: K('4|BOARD: Want to make it permanent?'), f: (s, h) => { const tp = h.EV(0, h.W('permanent', .42)), ts = h.W('Sure', s.whip?.t ?? 1.07);
    return { replace: ['props'], cues: [
      F(tp - .25, 'cloth.rustle', 'член совета протягивает табличку CEO', { gain: -8 }),
      F(ts + .12, 'box.tap', 'финдиректор берёт табличку CEO', { gain: -4 }),
    ] }; } },
  // #144 ступень NEXT NODE сползает ez(ts, .45); надпись на ней — с первого кадра
  { m: K("4|Under its former finance chief, Intel's next"), f: (s, h) => { const ts = h.EV(1, h.W('step', 3.04));
    return { replace: ['props'], cues: [
      F(ts, 'cloth.slide', 'ступень NEXT NODE сползает вниз', { align: 'span', dur: .45, gain: -2 }),
      F(ts + .45, 'wood.knock', 'ступень встаёт ниже', { gain: -6 }),
    ] }; } },
  // #145 второе сползание ez(ta, .35), трещина с ta + .25 за .2
  { m: K('4|and slipped again.'), f: (s, h) => { const ta = h.W('again', .76);
    return { replace: ['foley'], cues: [
      F(ta, 'cloth.slide', 'ступень соскальзывает ещё раз', { align: 'span', dur: .35, gain: -2 }),
      F(ta + .25, 'crack', 'ступень трескается'),
    ] }; } },
  // #146 инженер в каске входит walk(te − .5 … te + 1.3, 6 полушагов); совет оборачивается к нему в te
  { m: K('4|In twenty twenty-one, it brought back an engineer'), f: (s, h) => { const te = h.EV(0, h.W('engineer', 2.22));
    return { cues: [
      ...STEP(h, s, te - .5, te + 1.3, 6, 'инженер в каске идёт к столу', -10),
      F(te, 'cloth.rustle', 'совет оборачивается к инженеру', { gain: -12 }),
    ] }; } },
  // #148 T-split, art 'stairs' (core.js): ступени INTEL i = 4, 3, 2 срываются в .3 + (4 − i)·.55; NVIDIA растёт outBack(u/.6) с lit окна 2 (= «passed»)
  { m: K('4|Last year, Nvidia the company that passed it'), f: (s, h) => { const tp = h.EV(1, h.W('passed', 2.42));
    return { drop: ['page.turn'], cues: [
      ...[0, 1, 2].map(k => F(.3 + k * .55, 'crumble', `ступень INTEL ${5 - k} срывается и падает`, { gain: -6 - 2 * k })),
      F(tp, 'riser.tower', 'зелёная лестница NVIDIA вырастает', { align: 'span', dur: .6, gain: -4 }),
    ] }; } },
  // #150 бургерная: повар переворачивает котлеты (рука gauss .8 и 1.9); таблица EXCEL опускается outBack(ts − .1, .45) на шнурах
  { m: K('4|A burger chain can run on a spreadsheet.'), f: (s, h) => { const ts = h.EV(1, h.W('spreadsheet', 1.34));
    return { replace: ['props'], cues: [
      F(.75, 'metal.clunk', 'повар переворачивает котлету лопаткой', { gain: -12 }),
      F(ts - .1, 'string.pull', 'таблица EXCEL опускается на шнурах', { align: 'span', dur: .45, gain: -6 }),
      F(1.85, 'metal.clunk', 'ещё котлета', { gain: -14 }),
    ] }; } },
  // #151 звёзды pop(t3 + i·.12); пламя из сковороды outBack((t − tc)/.3)
  { m: K("4|A kitchen with three Michelin stars can't."), f: (s, h) => { const t3 = h.EV(0, h.W('three', .64)), tc = h.EV(1, h.W("can't", 1.7));
    return { replace: ['shake', 'foley'], cues: [
      ...[0, 1, 2].map(i => F(t3 + i * .12, 'glint', `загорается звезда ${i + 1}`, { gain: -2 - 2 * i })),
      F(tc, 'flame.burst', 'пламя со сковороды до потолка', { align: 'span', dur: .5, gain: 0, duck: -12 }),
      F(tc + .02, 'spark', 'треск огня', { gain: -6 }),
    ] }; } },
  // #152 шеф пробует соус gauss(.55, .3); NVIDIA на фартуке ez(tk, .35)
  { m: K('4|Nvidia is that kitchen.'), f: (s, h) => { const tk = h.EV(1, h.W('kitchen', 1.14));
    return { replace: ['props'], cues: [
      F(.3, 'cloth.rustle', 'шеф подносит ложку с соусом ко рту', { gain: -12 }),
      F(tk, 'hit.reveal', 'на фартуке проступает NVIDIA', { gain: -6 }),
    ] }; } },
  // #153 шеф уходит walk(0 … tw − .1, 23 полушага — частят, ставлю «steps»); колпак слетает в tw − .4 и падает за .5; дверь захлопывается ez(tw − .12, .14)
  { m: K('4|And the chef just walked out.'), f: (s, h) => { const tw = h.EV(0, h.W('walked', .98));
    return { replace: ['foley'], cues: [
      F(0, 'steps', 'шеф уходит к двери кухни', { align: 'span', dur: tw - .1, gain: -10 }),
      F(tw - .4, 'cloth.rustle', 'колпак задевает косяк и слетает', { gain: -10 }),
      F(tw + .02, 'door.slam', 'дверь KITCHEN захлопывается', { duck: -12 }),
      F(tw + .1, 'hit.soft', 'колпак падает на раздачу', { gain: -6 }),
    ] }; } },
  // #154 запах вьётся с ts − .3 (.4); бейджи GOOGLE и AMD — оба на «smell»; принюхивание gauss(ts + .1), (ts + .45)
  { m: K('4|Rivals can smell it.'), f: (s, h) => { const ts = h.EV(1, h.W('smell', .7));
    return { replace: ['props'], cues: [
      F(ts - .3, 'whoosh.air', 'запах кухни вьётся к соперникам', { align: 'span', dur: .5, gain: -10 }),
      F(ts, 'tag.pop', 'бейджи GOOGLE и AMD', { gain: -2 }),
      F(ts + .1, 'whoosh.small', 'соперники принюхиваются', { align: 'apex', gain: -14 }),
    ] }; } },
  // #155 / #158 T-year: листки срываются (page.tear шаблона); бирки общих правил лишние; NOV 12 → NOV 9 летят назад
  { m: K('4|Three days before Jensen quit,'), f: () => ({ replace: ['props'], cues: [F(.2, 'whoosh.small', 'листки летят назад', { align: 'apex', gain: -6 })] }) },
  { m: K('4|And every month Nvidia goes without a permanent'), f: () => ({ replace: ['props'], cues: [] }) },
  // #156 ткань слетает с чипа u = (t − tu)/.55; ведущая поднимает руку с tu − .3
  { m: K('4|Google unveiled a new AI chip system'), f: (s, h) => { const tu = h.EV(0, h.W('unveiled', .16));
    return { replace: ['shake'], cues: [
      F(Math.max(0, tu - .1), 'cloth.rustle', 'ведущая жестом показывает на постамент', { gain: -10 }),
      F(tu, 'curtain.drop', 'ткань слетает с чипа TPU (VoiceGen)', { gain: -2 }),
      F(tu + .3, 'chip.glow', 'чип TPU подсвечивается', { gain: -6 }),
    ] }; } },
  // #159 очередь (5 человек) подходит walk(te − .95 … te + .15) — 20–37 полушагов на каждого, ставлю «steps»
  { m: K("4|a rival's sales pitch gets easier."), f: (s, h) => { const te = h.EV(0, h.W('easier', 1.32));
    return { cues: [F(te - .95, 'steps', 'очередь выстраивается к стенду Google', { align: 'span', dur: 1.1, gain: -8 }), F(te, 'crowd.react', 'гул очереди', { gain: -16, duck: -14 })] }; } },
  // #160 волна в борт в ts: брызги hit = (t − ts)/.6, штурвал кренится .25·sin
  { m: K('4|Steadying the ship is the job.'), f: (s, h) => { const ts = h.EV(1, h.W('ship', .7));
    return { replace: ['shake'], cues: [
      F(ts, 'wave.crash', 'волна бьёт в борт', { duck: -12 }),
      F(ts + .1, 'case.creak', 'штурвал кренится в руках Колетт', { gain: -6 }),
    ] }; } },
  // #162 инженер несёт коробку walk(0 … put − .35, 7 полушагов), ставит в put = tp − .1, отходит walk(put + .45 … put + 1.3, 2); надпись на «years»
  { m: K('4|ENGINEER: Colette would you bet our profits on'), f: (s, h) => { const tp = h.EV(0, h.W('profits', 1.56)), ty = h.EV(1, h.W('years', 3.72)), put = tp - .1;
    return { replace: ['props', 'foley'], cues: [
      ...STEP(h, s, 0, put - .35, 7, 'инженер несёт коробку вдоль стола', -10),
      F(put, 'box.set', 'коробка NEXT BIG BET встаёт на стол'),
      ...STEP(h, s, put + .45, put + 1.3, 2, 'инженер отходит', -12),
      F(ty, 'tag.pop', 'на коробке проступает NO CUSTOMERS FOR YEARS', { gain: -2 }),
    ] }; } },
  // #163 Колетт поднимает калькулятор ez(tr − .25, .3); инженер пожимает плечами gauss(tk + .1, .22)
  { m: K("4|COLETTE: What's the return?"), f: (s, h) => { const tr = h.EV(0, h.W('return', .52)), tk = h.W('knows', 1.6);
    return { replace: ['foley'], cues: [
      F(tr - .25, 'cloth.rustle', 'Колетт поднимает калькулятор', { gain: -10 }),
      F(tr + .1, 'calculator', 'кнопки калькулятора', { gain: -4 }),
      F(tk, 'cloth.rustle', 'инженер пожимает плечами', { gain: -10 }),
    ] }; } },
  // #164 штамп: рука поднимается к tn − .25, касание tn, уходит tn + .42; кивки совета gauss(tp + .15), (tp + .5)
  { m: K('4|COLETTE: Then no. Perfect answer.'), f: (s, h) => { const tn = h.EV(0, h.W('no', .28)), tp = h.EV(1, h.W('Perfect', .95));
    return { replace: ['props'], cues: [
      F(tn, 'stamp', 'штамп DECLINED на коробку'),
      F(tp + .1, 'cloth.rustle', 'совет одобрительно кивает', { gain: -12 }),
      F(tp + .15, 'chair.creak', 'кресла совета', { gain: -14 }),
    ] }; } },
  // #165 шредер: коробка уходит в щель ez(tk − .5, .55); на «killed» лампа краснеет, ленты C-U-D-A выходят за .7; рука уходит ez(tk + .1, .4)
  { m: K("4|It's also the answer that would have killed CUDA."), f: (s, h) => { const tk = h.EV(0, h.W('killed', 1.44));
    return { replace: ['props'], cues: [
      F(tk - .5, 'box.tap', 'рука Колетт проталкивает коробку CUDA в шредер', { gain: -6 }),
      F(tk, 'switch.click', 'лампа шредера краснеет', { gain: -6 }),
      F(tk, 'shredder', 'шредер режет коробку, ленты C-U-D-A', { align: 'span', dur: .7, gain: -2, duck: -10 }),
      F(tk + .1, 'cloth.rustle', 'рука уходит', { gain: -14 }),
    ] }; } },
];
