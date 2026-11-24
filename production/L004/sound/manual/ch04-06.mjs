// sound/manual/ch04-06.mjs — звук постановки L004 гл. 4 «Miss #3: The Factory That Couldn't», гл. 5 «Miss #4: Apple Walks Out», гл. 6 «The Savior»
// (film/shots/ch04.js, ch05.js, ch06.js; помощники — shots/lib46.js, lib46b.js, lib.js, act.js). Формат — cues_manual.mjs.
// Время — формулы постановки: W_ → h.W, EV → h.EV, act.walk → h.STEPS (n — полушаги act.walk: round(2·Lfig·.56/150), Lfig посчитан по
// plates.json: fsK·(y − vy), psi вида — как в act.js), A.hand — ключи [t, точка], A.press — касание t0, A.toss — полёт t0 … t0 + dur.
// u01(t, t0, d) + outBack — пик выноса на t0 + .58·d; outBounce — первое касание на t0 + d/2.75, отскоки на 2/2.75 и 2.5/2.75 от d.
// Оттиск без руки (lib46b.stampMark: SL.stampMark k = (t − tm)/.12, масштаб 1.8 → 1 inCubic) — ложится на tm + .12; с рукой (A.press) — на касании t0.
// Штамп шаблона-документа (engine/src/templates/document.js: sc 1.9 → 1 на [stampAt − .1, stampAt], толчок kick(stampAt)) — ложится на stampAt.
// Шаблонные планы (T-*) без своей постановки не трогаем, кроме штампов DELAYED (#147) и NVIDIA (#214): общий звук ставит их на stampAt + .1.
import { K } from './common.mjs';
const F = (t, snd, what, o = {}) => ({ t, snd, what, vis: 'formula', ...o });
const STEP = (h, s, t0, t1, n, who, g = -10, every = 1) => h.STEPS(t0, t1, n, s.dur).filter((_, i) => i % every === 0).map((t, i) => F(t, 'step', `${who}: шаг ${i + 1}`, { gain: g - (i % 2) }));
const hash01 = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };   // как film/shots/common.js
const OB = .58;   // доля d, на которой E.outBack достигает пика (вынос)
export const PART = [
  // ====================================================================================================================
  // гл. 4 «Miss #3: The Factory That Couldn't» (film/shots/ch04.js)
  // ====================================================================================================================
  // #132 инженер у станка: кисть у таблички уже к max(.05, tw − .3); переворот fl = inOutCubic(u01(t, tw − .06, .26)); кисть к груди tw + .2 → tw + .6
  { m: K('4|Then 2019.'), f: (s, h) => { const tw = h.W('2019', h.EV(0, .24));
    return { replace: ['foley'], cues: [
      F(0, 'cloth.rustle', 'инженер Intel тянет руку к табличке на станке', { gain: -12 }),
      F(tw - .06, 'tag.flip', 'табличка «10 NM: 2017» переворачивается на «10 NM: 2019»', { align: 'span', dur: .26 }),
      F(tw + .2, 'cloth.rustle', 'рука возвращается к груди', { gain: -14 }),
    ] }; } },
  // #135 часы: стрелки бегут t·1.5 об/с, с «three» (t3) — разгон 4 + 6(t − t3); на «lifetime» (tl) паутина web = u01(t, tl − .15, .7), на часах «3 YEARS»
  //   (метка — с кадра tl, общая бирка tag.pop на tl верна); инженер поникает sl = inOutSine(u01(t, tl − .1, .6))
  { m: K('4|In chips, three years is a lifetime.'), f: (s, h) => { const tl = h.W('lifetime', h.EV(0, 1.66)), t3 = h.W('three', .8);
    return { cues: [
      F(t3, 'meter.spin', 'стрелки настенных часов разгоняются', { align: 'span', dur: Math.max(.3, tl - t3), gain: -8 }),
      F(tl - .15, 'dust.puff', 'станок зарастает паутиной', { gain: -8 }),
      F(tl - .1, 'cloth.rustle', 'инженер поникает у станка', { gain: -12 }),
    ] }; } },
  // #137 вставка: напильник ходит sin(13t)·34 весь план (штрих ≈ каждые .24 с); на «old» (to) ярлык OLD TOOLS опускается на нитке k = u01(t, to − .05, .3)
  //   (outBack: нитка натягивается на to − .05 + .3·.58), потом качается sw·e^(−2.5(t − to))
  { m: K('4|Intel tried to make switches smaller with old tools.'), f: (s, h) => { const to = h.W('old', h.EV(0, 2));
    return { replace: ['foley', 'props'], cues: [
      F(0, 'eraser', 'напильник шкрябает кромку пластины (весь план)', { align: 'span', dur: s.dur, gain: -8 }),
      F(to - .05, 'tag.pop', 'ярлык OLD TOOLS выпадает сверху', { gain: -4 }),
      F(to - .05 + .3 * OB, 'string.taut', 'нитка ярлыка натягивается', { gain: -6 }),
    ] }; } },
  // #139 цех TSMC: ценник на шнурах падает dn = u01(t, te − .08, .35) (outBack — шнуры натягиваются на te − .08 + .35·.58), качается; инженер — кисть к груди te + .1 → te + .45
  { m: K('4|bought new, insanely expensive machines'), f: (s, h) => { const te = h.W('expensive', h.EV(0, .62));
    return { replace: ['props'], cues: [
      F(te - .08, 'whoosh.small', 'ценник INSANELY EXPENSIVE падает сверху', { gain: -10 }),
      F(te - .08 + .35 * OB, 'string.taut', 'шнуры ценника натягиваются — ценник повис на машине', { gain: -4 }),
      F(te + .1, 'cloth.rustle', 'инженер TSMC прижимает руку к груди', { gain: -12 }),
    ] }; } },
  // #140 окно машины: до «light» луч дрожит pre = .25 + .15|sin 9t|; на «light» (tl) вспышка fl = e^(−3(t − tl)), кольца; ярлык EUV label(t − tl) — вынос .25
  //   (вспышку ядра — hit.bloom по правилу flash — оставляем)
  { m: K('4|EUV, that print with light so precise,'), f: (s, h) => { const tl = h.W('light', h.EV(0, 1.54));
    return { replace: ['foley'], cues: [
      F(0, 'lamp.buzz', 'луч EUV дрожит в окне машины', { align: 'span', dur: tl, gain: -12 }),
      F(tl, 'chip.pulse', 'луч EUV вспыхивает — кольца света по пластине', { gain: -2 }),
      F(tl + .05, 'tag.pop', 'ярлык EUV — EXTREME ULTRAVIOLET выпадает', { gain: -6 }),
    ] }; } },
  // #141 зерно: луч ярко с tn − .2; буквы «YOUR NAME» n = clamp((t − tn + .15)/.62)·9 — k-я буква на tn − .15 + k·.62/9 (пробел — без звука)
  { m: K("4|it's like writing your name on a grain of rice"), f: (s, h) => { const tn = h.W('name', h.EV(0, 1.08)), L = 'YOUR NAME';
    return { replace: ['props'], cues: [
      F(tn - .2, 'lamp.buzz', 'луч EUV пишет по зерну риса', { align: 'span', dur: .2 + .47, gain: -8 }),
      ...[...L].map((c, k) => c === ' ' ? null : F(tn - .15 + (k + 1) * .62 / 9, k % 2 ? 'tag.tick' : 'timer.click', `на зерне проступает буква «${c}»`, { gain: -12 })).filter(Boolean),
    ] }; } },
  // #143 инженер TSMC гладит машину: ладонь ложится on = outCubic(u01(t, 0, .2)); поглаживания sin(13t) — новый штрих на каждом экстремуме (.12 + k·.2417)
  { m: K('4|TSMC ENGINEER: We bought the laser.'), f: s => {
    const ext = [0, 1, 2, 3, 4, 5].map(k => (Math.PI / 2 + k * Math.PI) / 13).filter(t => t > .25 && t < s.dur - .05);
    return { replace: ['foley'], cues: [
      F(.15, 'box.pat', 'ладонь инженера TSMC ложится на корпус машины', { gain: -8 }),
      ...ext.map((t, i) => F(t, 'cloth.slide', `поглаживание ${i + 1}`, { gain: -10 - 2 * (i % 2) })),
    ] }; } },
  // #144 кружка: кисть у груди до tc − .45, к тележке — на tc; кружка на тележке с tc (inH = t < tc); кисть уходит tc + .25 → tc + .6
  { m: K('4|INTEL ENGINEER: We bought… more coffee.'), f: (s, h) => { const tc = h.W('coffee', h.EV(0, 1.5));
    return { replace: ['foley', 'props'], cues: [
      F(tc - .45, 'cloth.rustle', 'инженер Intel несёт кружку MORE COFFEE к тележке', { gain: -12 }),
      F(tc, 'mug.set', 'кружка MORE COFFEE встаёт к пяти пустым'),
      F(tc + .02, 'glass.clink', 'кружка звякает о соседнюю пустую', { gain: -8 }),
      F(tc + .25, 'cloth.rustle', 'рука отпускает кружку', { gain: -14 }),
    ] }; } },
  // #147 T-doc «INTEL ROADMAP · JULY 2020»: штамп DELAYED шаблона ложится на stampAt = время части 1 (EV) — общий звук ставил на stampAt + .1
  { m: K('4|Intel admitted that the next step would be late too.'), f: (s, h) => { const ts = h.EV(1, h.W('late', 1.94));
    return { drop: ['stamp'], cues: [F(ts, 'stamp', 'штамп «DELAYED» ложится на лист INTEL ROADMAP (шаблон: удар на stampAt)')] }; } },
  // #148 трейдеры: руки к голове up = outBack(u01(t, tp − .1, .25)) — у висков на tp − .1 + .25·.58; табло мигает с tp − .2 (sin 20t); «INTC ▼» — с первого кадра
  { m: K('4|Investors panicked.'), f: (s, h) => { const tp = h.W('panicked', h.EV(0, .46));
    return { replace: ['foley', 'props'], cues: [
      F(tp - .2, 'tv.blip', 'табло INTC ▼ начинает мигать', { gain: -10 }),
      F(tp - .1, 'cloth.rustle', 'трейдеры хватаются за головы', { gain: -4 }),
      F(tp - .1 + .25 * OB, 'crowd.react', 'трейдеры ахают', { align: 'span', dur: Math.min(1.2, s.dur - tp), gain: -4 }),
    ] }; } },
  // #149 цех: инженер Intel walk 0 … d, [[420,930],[760,900]] 3/4 — n = 6; инженер справа walk .2 … d, [[1560,880],[1260,890]] профиль — n = 4;
  //   на «superpower» (ts) вывеска загорается по буквам on = u01(t, ts − .1, .45)
  { m: K("4|For fifty years, Intel's factories were its …"), f: (s, h) => { const ts = h.W('superpower', h.EV(0, 2.5));
    return { replace: ['foley', 'props'], cues: [
      ...STEP(h, s, 0, s.dur, 6, 'инженер Intel идёт по проходу', -12),
      ...STEP(h, s, .2, s.dur, 4, 'инженер справа идёт навстречу', -14),
      F(ts - .1, 'neon.on', 'вывеска SUPERPOWER над воротами загорается по буквам', { align: 'span', dur: .45 }),
    ] }; } },
  // #150 ночной цех: off = u01(t, tw − .1, .5); ряд r (0 — ближний … 7 — дальний) гаснет на tw − .1 + .5·(7 − r)/8 — звучат ряды 7, 5, 3, 0
  //   (ближе 120 мс одинаковые щелчки прорежаются); вывеска переворачивается fl = inOutCubic(u01(t, tw − .05, .3)); мигает с tw + .3
  { m: K('4|Now they were its weakness.'), f: (s, h) => { const tw = h.W('weakness', h.EV(0, .84)), row = r => tw - .1 + .5 * (7 - r) / 8;
    return { replace: ['foley', 'props'], cues: [
      F(tw - .1, 'power.down', 'лампы цеха гаснут рядами от дальних к ближним', { align: 'span', dur: .5 }),
      ...[7, 5, 3, 0].map((r, i) => F(row(r), 'switch.click', `гаснет ${r === 7 ? 'дальний' : r === 0 ? 'ближний' : `${r + 1}-й от ближнего`} ряд ламп`, { gain: -10 + 2 * i })),
      F(tw - .05, 'tag.flip', 'вывеска переворачивается: SUPERPOWER → WEAKNESS', { align: 'span', dur: .3, gain: -2 }),
      F(tw + .3, 'lamp.flicker', 'красная WEAKNESS мигает', { align: 'span', dur: Math.max(.2, s.dur - tw - .3), gain: -8 }),
    ] }; } },
  // #151 Кук у окна: бинокль опускается dn = inOutCubic(u01(t, tw − .05, .35)); поворот к нам A.turn(tw + .05, 10/30)
  { m: K('4|And its most famous customer was watching.'), f: (s, h) => { const tw = h.W('watching', h.EV(0, 1.86));
    return { replace: ['foley'], cues: [
      F(tw - .05, 'cloth.rustle', 'Кук опускает бинокль', { gain: -8 }),
      F(tw + .05, 'cloth.slide', 'Кук поворачивается от окна к нам', { gain: -10 }),
      F(tw + .3, 'glasses.tick', 'бинокль ложится к груди', { gain: -10 }),
    ] }; } },

  // ====================================================================================================================
  // гл. 5 «Miss #4: Apple Walks Out» (film/shots/ch05.js)
  // ====================================================================================================================
  // #153 вставка MacBook: кисть со стикером из-за края 0 → max(.2, tm − .5), к крышке на «Mac» (tm), стикер на крышке с tm; кисть уходит tm + .2 → tm + .7
  { m: K('5|Intel chips in every Mac since 2006.'), f: (s, h) => { const tm = h.W('Mac', h.EV(0, 1.2));
    return { replace: ['props'], cues: [
      F(.05, 'cloth.rustle', 'рука инженера Apple входит со стикером', { gain: -12 }),
      F(tm, 'tag.slap', 'стикер INTEL INSIDE прилипает к крышке MacBook'),
      F(tm + .2, 'cloth.rustle', 'рука уходит из кадра', { gain: -14 }),
    ] }; } },
  // #155 WWDC: Кук walk 0 … min(d − .2, tl − .2), [[520,700],[880,700]] профиль, fs .27 (stageC) — n = 10; поворот tl − .2 (5/30);
  //   экран APPLE SILICON on = u01(t, tl − .05, .3); правая рука к экрану tl → tl + .3
  { m: K("5|Apple took the stage and said: we're leaving."), f: (s, h) => { const tl = h.W('leaving', h.EV(1, 2.06)), t1 = Math.min(s.dur - .2, tl - .2);
    return { replace: ['props'], cues: [
      ...STEP(h, s, 0, t1, 10, 'Кук выходит под прожектор', -10),
      F(tl - .05, 'screens.on', 'на экране WWDC проступает APPLE SILICON', { gain: -6 }),
      F(tl, 'cloth.rustle', 'Кук поднимает руку к экрану', { gain: -12 }),
    ] }; } },
  // #156 экран: чип M1 поднимается up = outBack(u01(t, tm − .15, .45)) — встаёт на tm − .15 + .45·.58; рука Кука к экрану tm − .1 → tm + .25
  { m: K("5|In November came the M1 Apple's own chip."), f: (s, h) => { const tm = h.W('M1', h.EV(0, .96));
    return { replace: ['foley'], cues: [
      F(tm - .15, 'ui.slide', 'чип M1 поднимается снизу экрана', { gain: -4 }),
      F(tm - .1, 'cloth.rustle', 'Кук показывает рукой на экран', { gain: -12 }),
      F(tm - .15 + .45 * OB, 'chip.glow', 'чип M1 встаёт и вспыхивает', { gain: -2 }),
    ] }; } },
  // #157 инженер TSMC: кисть с чипом к проёму коробки к max(.1, tt − .4), опускает на tt, чип отпущен на tt + .12 (inH), кисть уходит tt + .2 → tt + .8;
  //   свечение из коробки гаснет за .6 с; надпись APPLE на коробке — с первого кадра (общая бирка лишняя)
  { m: K('5|Built by… TSMC.'), f: (s, h) => { const tt = h.W('TSMC', h.EV(0, .66));
    return { replace: ['props'], cues: [
      F(.1, 'cloth.rustle', 'инженер TSMC подносит чип M1 к коробке', { gain: -12 }),
      F(tt + .12, 'box.tap', 'чип M1 ложится в коробку APPLE', { gain: -4 }),
      F(tt + .12, 'chip.glow', 'из коробки мягко светится', { gain: -8 }),
      F(tt + .45, 'cloth.rustle', 'рука уходит от коробки', { gain: -14 }),
    ] }; } },
  // #160 ноутбук на кухне: часы на экране hrs = min(10, ⌊1 + 9·t/Tm⌋), Tm = max(.3, tb + .3) — k-й час на Tm·(k − 1)/9 (щелчки двух классов вперемежку:
  //   один класс ближе 120 мс прорежается); на «battery» (tb) цифра часов желтеет; «100%» — с первого кадра (общая бирка лишняя)
  { m: K('5|Way longer battery.'), f: (s, h) => { const tb = h.W('battery', h.EV(0, .56)), Tm = Math.max(.3, tb + .3);
    return { replace: ['props'], cues: [
      ...[2, 3, 4, 5, 6, 7, 8, 9, 10].map(k => F(Tm * (k - 1) / 9, k % 2 ? 'tag.tick' : 'timer.click', `часы на экране: ${k} H`, { gain: k === 10 ? -4 : -10 })),
      F(tb, 'ui.pop', 'на «battery» цифра часов желтеет', { gain: -8 }),
    ] }; } },
  // #162 зал WWDC: силуэты встают up = outCubic(u01(t, tr − .05, .4)) и хлопают (clap: sin 9t); 12 вспышек камер на tr + i·.1 + hash01(i)·.08 (по .09 с);
  //   рука Кука tr → tr + .3; вспышка ядра выключена (FLASH false)
  { m: K('5|But in reputation?'), f: (s, h) => { const tr = h.W('reputation', h.EV(0, .7));
    return { replace: ['foley'], cues: [
      F(tr - .05, 'chair.scrape', 'зал встаёт с мест', { gain: -8 }),
      F(tr - .05, 'cloth.rustle', 'зрители поднимаются', { gain: -6 }),
      F(tr + .1, 'applause', 'зал хлопает стоя', { align: 'span', dur: Math.max(.4, s.dur - tr - .1), gain: -4 }),
      ...Array.from({ length: 12 }, (_, i) => tr + i * .1 + hash01(i) * .08).filter(t => t < s.dur - .03)
        .map((t, i) => F(t, i % 2 ? 'flash.pop' : 'shutter', `вспышка камеры ${i + 1} в зале`, { gain: i % 2 ? -12 : -10 })),
    ] }; } },
  // #163 редакция: мониторы показывают M1 on = u01(t, ts − .03, .12); журналисты оборачиваются A.turn(ts + .02 + i·.06, 5/30)
  { m: K('5|Everyone saw it.'), f: (s, h) => { const ts = h.W('saw', h.EV(0, .34));
    return { replace: ['foley'], cues: [
      F(ts - .03, 'screens.on', 'все мониторы редакции разом показывают M1'),
      F(ts + .02, 'cloth.rustle', 'журналисты оборачиваются к экранам', { gain: -10 }),
    ] }; } },
  // #164 сцена: Кук поднимает MacBook (кисть от груди 0 → .5); на «coolest» (tc) прожектор вспыхивает .8 + 1.2·e^(−4(t − tc)) (вспышка ядра — hit.bloom — остаётся)
  { m: K('5|The coolest computer company on Earth said:'), f: (s, h) => { const tc = h.W('coolest', h.EV(0, .14));
    return { cues: [
      F(0, 'cloth.rustle', 'Кук поднимает MacBook', { gain: -10 }),
      F(tc, 'flood.on', 'прожектор над Куком вспыхивает', { gain: -6 }),
    ] }; } },
  // #165 крышка MacBook на экране: стикер отклеивается pe = u01(t, tw − .1, .25), с tw + .15 падает (y ∝ 900·fa²), вращаясь
  { m: K('5|we can do better without you.'), f: (s, h) => { const tw = h.W('without', h.EV(0, 1.22));
    return { replace: ['props'], cues: [
      F(tw - .1, 'tape.rip', 'стикер INTEL INSIDE отклеивается от крышки', { align: 'span', dur: .25, gain: -4 }),
      F(tw + .15, 'paper.flap', 'стикер кувырком падает за край экрана', { gain: -8 }),
    ] }; } },
  // #168 инженер Apple: банка с жуком на ладони; правая кисть к банке max(.05, tb − .35), к ярлыку на tb (ярлык BUG #… outBack(u/.18) с tb), уходит tb + .2 → tb + .55
  { m: K('5|APPLE ENGINEER: Found another bug.'), f: (s, h) => { const tb = h.W('bug', h.EV(1, .58));
    return { replace: ['props', 'foley'], cues: [
      F(.05, 'cloth.rustle', 'инженер Apple подносит ярлык к банке', { gain: -12 }),
      F(tb, 'tag.slap', 'ярлык BUG #… шлёпается на банку с жуком', { gain: -2 }),
      F(tb + .02, 'glass.clink', 'банка звякает под ладонью', { gain: -10 }),
      F(tb + .2, 'cloth.rustle', 'рука отходит от банки', { gain: -14 }),
    ] }; } },
  // #169 передача банки: рука вставки несёт банку слева 0 → tg (.32 — константа плана), на tg банка встаёт на ладонь героя; рука вставки уходит inCubic(u01(t, tg + .03, .2))
  { m: K('5|INTEL ENGINEER: Thanks!'), f: () => { const tg = .32;
    return { replace: ['foley'], cues: [
      F(0, 'cloth.rustle', 'рука инженера Apple протягивает банку слева', { gain: -12 }),
      F(tg, 'glass.lift', 'банка с жуком переходит на ладонь инженера Intel', { gain: -2 }),
      F(tg + .03, 'cloth.slide', 'рука вставки уходит за край кадра', { gain: -12 }),
    ] }; } },
  // #170 инженер Apple за столом: кисть к крышке to − .5 → to − .12; крышка закрывается cl = inCubic(u01(t, to − .12, .14)) — хлоп на to + .02;
  //   встаёт to + .08; walk to + .1 … max(to + .5, d − .05), [[980,712],[1240,712]] профиль, fs .5 — n = 4
  { m: K("5|APPLE ENGINEER: That's the last one. We're out."), f: (s, h) => { const to = h.W('out', h.EV(0, 1.96));
    return { replace: ['foley'], cues: [
      F(to - .5, 'cloth.rustle', 'инженер Apple тянется к крышке ноутбука', { gain: -12 }),
      F(to + .02, 'box.lid', 'захлопывает ноутбук'),
      F(to + .08, 'chair.scrape', 'встаёт из-за стола', { gain: -6 }),
      ...STEP(h, s, to + .1, Math.max(to + .5, s.dur - .05), 4, 'инженер Apple уходит вправо', -9),
    ] }; } },
  // #172 вставка iPhone: A.press(t0 = tm, come .35, hold .12, away .3) — рука с печатью из-за кадра на tm − .47, касание tm (оттиск с tm), уходит tm + .26
  { m: K('5|The phone missed.'), f: (s, h) => { const tm = h.W('missed', h.EV(0, .38));
    return { replace: ['props', 'foley'], drop: ['stamp'], cues: [
      F(Math.max(0, tm - .47), 'cloth.rustle', 'рука Intel с печатью опускается сверху', { gain: -10 }),
      F(tm, 'stamp', 'печать «MISSED» бьёт по iPhone (A.press: касание на «missed»)', { gain: 1 }),
      F(tm + .26, 'cloth.rustle', 'рука уносит печать за кадр', { gain: -14 }),
    ] }; } },
  // #173 слайд LARRABEE: оттиск MISSED stampMark(t − tm) — ложится на tm + .12; слайд — с первого кадра (общая бирка LARRABEE лишняя)
  { m: K('5|Graphics and AI missed.'), f: (s, h) => { const tm = h.W('missed', h.EV(1, .82));
    return { replace: ['props'], drop: ['stamp'], cues: [F(tm + .12, 'stamp', 'оттиск «MISSED» ложится на слайд LARRABEE', { gain: 1 })] }; } },
  // #174 цех: инженер walk 0 … d + .6, [[700,930],[850,915]] 3/4 — n = 3; оттиск BEHIND на стенке машины stampMark(t − tb) — ложится на tb + .12
  { m: K('5|Factories behind.'), f: (s, h) => { const tb = h.W('behind', h.EV(0, .5));
    return { replace: ['props'], drop: ['stamp'], cues: [
      ...STEP(h, s, 0, s.dur + .6, 3, 'инженер Intel бредёт по проходу', -12),
      F(tb + .12, 'stamp', 'оттиск «BEHIND» ложится на стенку машины', { gain: 1 }),
    ] }; } },
  // #175 пустая сцена WWDC: оттиск GONE на экране stampMark(t − tg) — ложится на tg + .12
  { m: K('5|Apple gone.'), f: (s, h) => { const tg = h.W('gone', h.EV(0, .3));
    return { replace: ['props'], drop: ['stamp'], cues: [F(tg + .12, 'stamp', 'оттиск «GONE» ложится на экран WWDC', { gain: 1 })] }; } },
  // #176 кресло в луче: плащ падает k = u01(t, th − .1, .4), outBounce — касание th − .1 + .4/2.75, отскок th − .1 + .4·2/2.75
  { m: K('5|Intel needed a hero.'), f: (s, h) => { const th = h.W('hero', h.EV(1, .82)), t0 = th - .1;
    return { replace: ['foley'], cues: [
      F(t0, 'whoosh.small', 'красный плащ падает сверху', { gain: -10 }),
      F(t0 + .4 / 2.75, 'curtain.drop', 'плащ падает на спинку кресла', { gain: -2 }),
      F(t0 + .4 * 2 / 2.75, 'cloth.rustle', 'плащ подпрыгивает и ложится по спинке', { gain: -10 }),
    ] }; } },
  // #177 настольный телефон: трубка подпрыгивает |sin 38t| и волны звонка — с первого кадра; на «old» (to) экранчик «CALLING…» → «CALLING: PAT»
  { m: K('5|And it called back an old one.'), f: (s, h) => { const to = h.W('old', h.EV(0, .84));
    return { replace: ['foley'], cues: [
      F(0, 'phone.ring', 'настольный телефон звонит — трубка подпрыгивает', { align: 'span', dur: s.dur, gain: -2 }),
      F(to, 'beep', 'на экранчике CALLING: PAT', { gain: -8 }),
    ] }; } },

  // ====================================================================================================================
  // гл. 6 «The Savior» (film/shots/ch06.js)
  // ====================================================================================================================
  // #179 кабинет CEO: walk 0 … tc − .3, [[200,700],[865,700]] профиль, fs = fsAt(700) — n = 13 за ≈ .7 с (касания чаще 120 мс — дорожкой steps);
  //   плащ: A.toss(t0 = tc − .12, dur .32) — на спинке на tc + .2; поворот к нам A.turn(tc + .25, 5/30)
  { m: K('6|Pat Gelsinger becomes CEO.'), f: (s, h) => { const tc = h.W('CEO', h.EV(0, 1.02)), t0 = tc - .12;
    return { replace: ['foley'], cues: [
      F(0, 'steps', 'Гелсингер быстро входит к столу', { align: 'span', dur: Math.max(.3, tc - .3), gain: -6 }),
      F(t0 + .16, 'whoosh.small', 'плащ летит дугой на спинку кресла', { align: 'apex', gain: -10 }),
      F(t0 + .32, 'cloth.rustle', 'плащ ложится на спинку кресла', { gain: -2 }),
      F(tc + .25, 'cloth.slide', 'Гелсингер поворачивается к нам', { gain: -10 }),
    ] }; } },
  // #181 лаборатория: пинцет опускает чип lay = inOutCubic(u01(t, .2, .55)) — на верстаке к .75, пинцет отпускает на .8 (hold = t < .8), рука уходит .8 → 1.3;
  //   на «486» (t4) буквы n = clamp((t − t4 + .05)/.5)·9 и вспышка e^(−2.5(t − t4))
  { m: K('6|and led the design of the legendary 486 chip.'), f: (s, h) => { const t4 = h.W('486', h.EV(0, 1.72));
    return { replace: ['props'], cues: [
      F(.2, 'cloth.rustle', 'рука с пинцетом опускает чип', { gain: -12 }),
      F(.75, 'box.tap', 'чип ложится на верстак', { gain: -6 }),
      F(.8, 'tag.tick', 'пинцет отпускает чип', { gain: -10 }),
      F(t4 - .05, 'chip.glow', 'на чипе проступает INTEL 486', { gain: -2 }),
    ] }; } },
  // #182 цех: кружки вверх up = outBack(u01(t, max(.02, tl − .3) + (i%2)·.04, .24)); пары сходятся clink = ease(u01(t, tl − .14, .2)), искра на tl … tl + .16
  { m: K('6|Engineers loved him.'), f: (s, h) => { const tl = h.W('loved', h.EV(0, .28));
    return { replace: ['foley'], cues: [
      F(Math.max(.02, tl - .3), 'cloth.rustle', 'инженеры поднимают кружки', { gain: -8 }),
      F(tl, 'glass.clink', 'две пары чокаются кружками INTEL'),
      F(tl + .14, 'mug.set', 'вторая пара — стук кружек', { gain: -10 }),
    ] }; } },
  // #183 студия: Гелсингер опускает руки .6 → 1; на «camera» (tc) лампа ON AIR и красный огонёк камеры — скачком (on = t ≥ tc)
  { m: K('6|A month later, he goes on camera'), f: (s, h) => { const tc = h.W('camera', h.EV(1, 1.18));
    return { replace: ['foley', 'props'], cues: [
      F(.6, 'cloth.rustle', 'Гелсингер опускает руки на метке', { gain: -12 }),
      F(tc, 'switch.click', 'загорается лампа ON AIR'),
      F(tc, 'lamp.buzz', 'ON AIR гудит', { align: 'span', dur: Math.max(.2, s.dur - tc), gain: -10 }),
    ] }; } },
  // #184 экраны студии: чертёж рисуется dr = clamp(t/.9); на «plan» (tp) IDM 2.0 поднимается up = outBack(u01(t, tp − .1, .4)) — встаёт на tp − .1 + .4·.58
  { m: K('6|with a giant plan.'), f: (s, h) => { const tp = h.W('plan', h.EV(0, .58));
    return { replace: ['foley', 'props'], cues: [
      F(0, 'map.route', 'на экранах рисуется чертёж', { align: 'span', dur: .9, gain: -8 }),
      F(tp - .1, 'ui.slide', 'на центральном экране поднимается IDM 2.0', { gain: -4 }),
      F(tp - .1 + .4 * OB, 'ui.pop', 'IDM 2.0 встала', { gain: -4 }),
    ] }; } },
  // #185 Гелсингер разводит руки op = outBack(u01(t, te − .2, .35)), FOR EVERYONE проявляется вместе с ними (пик — te − .2 + .35·.58)
  { m: K('6|GELSINGER: We will build chips for everyone.'), f: (s, h) => { const te = h.W('everyone', h.EV(0, 1.46));
    return { replace: ['props'], cues: [
      F(te - .2, 'cloth.rustle', 'Гелсингер разводит руки', { gain: -6 }),
      F(te - .2 + .35 * OB, 'ui.pop', 'на экране FOR EVERYONE', { gain: -4 }),
    ] }; } },
  // #186 рука на боковой экран tr − .25 → tr + .05; RIVALS TOO on = u01(t, tr − .05, .25)
  { m: K('6|Even for our rivals.'), f: (s, h) => { const tr = h.W('rivals', h.EV(0, .8));
    return { replace: ['props'], cues: [
      F(tr - .25, 'cloth.rustle', 'Гелсингер показывает на боковой экран', { gain: -8 }),
      F(tr - .05, 'ui.pop', 'на боковом экране RIVALS TOO', { gain: -4 }),
    ] }; } },
  // #187 ворота: продавец разводит руки op = outBack(u01(t, th − .2, .35)); вывеска загорается по буквам on = u01(t, th − .1, .4)
  { m: K('6|Intel would become a factory for hire,'), f: (s, h) => { const th = h.W('hire', h.EV(0, 1.42));
    return { replace: ['props'], cues: [
      F(th - .2, 'cloth.rustle', 'продавец Intel зазывно разводит руки', { gain: -6 }),
      F(th - .1, 'neon.on', 'вывеска FOUNDRY — FOR HIRE загорается по буквам', { align: 'span', dur: .4 }),
    ] }; } },
  // #189 стройка: кран опускает транспарант на тросе dn = outCubic(u01(t, 0, .7)) с первого кадра, качание .06·sin 2.4t
  { m: K('6|Twenty billion for new fabs in Arizona.'), f: () => ({ replace: ['props'], cues: [
    F(0, 'crane.clank', 'кран трогает трос с транспарантом $20 BILLION', { gain: -4 }),
    F(0, 'motor.hum', 'лебёдка опускает транспарант', { align: 'span', dur: .7, gain: -10 }),
  ] }) },
  // #192 кран: на «planned» (tp) табличка PLAN поднимается up = inOutCubic(u01(t, tp − .5, .6)) — наверху на tp + .1
  { m: K('6|In total, Intel said it planned to invest'), f: (s, h) => { const tp = h.W('planned', h.EV(0, 1.2));
    return { replace: ['props'], cues: [
      F(tp - .5, 'crane.clank', 'кран дёргает трос', { gain: -4 }),
      F(tp - .5, 'motor.hum', 'лебёдка тянет табличку PLAN вверх', { align: 'span', dur: .6, gain: -8 }),
      F(tp + .1, 'metal.clunk', 'табличка PLAN встаёт наверху', { gain: -8 }),
    ] }; } },
  // #194 Конгресс: встают up = outCubic(u01(t, tl − .1, .3)) и хлопают (clap)
  { m: K('6|Washington loved it.'), f: (s, h) => { const tl = h.W('loved', h.EV(0, .36));
    return { replace: ['foley'], cues: [
      F(tl - .1, 'chair.scrape', 'конгрессмены встают за кафедрой', { gain: -8 }),
      F(tl, 'applause', 'конгрессмены аплодируют', { align: 'span', dur: Math.max(.4, s.dur - tl), gain: -4 }),
    ] }; } },
  // #196 биржа: на «loved» (tl) табло зеленеет INTC ▲ (скачком), руки вверх up = outBack(u01(t, tl − .05, .3)), кулаки качаются; конфетти с tl
  { m: K('6|Investors loved it.'), f: (s, h) => { const tl = h.W('loved', h.EV(0, .38));
    return { replace: ['props'], cues: [
      F(tl - .05, 'cloth.rustle', 'трейдеры вскидывают руки', { gain: -4 }),
      F(tl, 'ticker.jump', 'табло зеленеет: INTC ▲'),
      F(tl, 'confetti.fall', 'сыплется конфетти', { align: 'span', dur: Math.max(.3, s.dur - tl), gain: -6 }),
      F(tl + .05, 'crowd.cheer', 'трейдеры ликуют', { align: 'span', dur: Math.max(.3, s.dur - tl - .05), gain: -10 }),
    ] }; } },
  // #197 кресло CEO: садится sit = inOutCubic(u01(t, .05, .45)); корона cd = outBounce(u01(t, tt − .16, .45)) — касание tt − .16 + .45/2.75 (≈ «throne»),
  //   отскок tt − .16 + .45·2/2.75; сияние с cd = 1
  { m: K('6|For a moment, it looked like the king was back on …'), f: (s, h) => { const tt = h.W('throne', h.EV(1, 2.08)), c0 = tt - .16;
    return { replace: ['foley'], cues: [
      F(.05, 'chair.creak', 'Гелсингер садится в кресло CEO', { gain: -4 }),
      F(c0, 'whoosh.small', 'корона опускается сверху', { gain: -12 }),
      F(c0 + .45 / 2.75, 'glint', 'корона садится на голову — блик'),
      F(c0 + .45 * 2 / 2.75, 'glasses.tick', 'корона подпрыгивает на голове', { gain: -8 }),
    ] }; } },
  // #198 пустой цех: вывеска FOR HIRE качается .09·sin 2.6t весь план, на «hire» (th) — толчок .05·sin 9(t − th)·e^(−2(t − th)); вывеска — с первого кадра
  { m: K('6|But a factory for hire needs one thing.'), f: (s, h) => { const th = h.W('hire', h.EV(0, .84));
    return { replace: ['props'], cues: [
      F(0, 'lamp.swing', 'вывеска FOR HIRE качается на цепях', { align: 'span', dur: s.dur, gain: -6 }),
      F(th, 'metal.clunk', 'вывеска вздрагивает на цепях', { gain: -10 }),
    ] }; } },
  // #200 клиентка прижимает папку: кисти сжимают её sq = .5 + .5·sin 5t — сильнее всего на π/10
  { m: K('6|And customers were nervous.'), f: () => ({ replace: ['foley'], cues: [
    F(Math.PI / 10, 'paper.handle', 'клиентка нервно прижимает папку к груди', { gain: -6 }),
  ] }) },
  // #201 столик: рука клиентки кладёт папку на th + .1 (down), держит до th + .4, уходит к th + .9; рука Intel с бейджем тянется tc − .35 → tc + .15
  { m: K('6|Would you hand your secret designs to the company …'), f: (s, h) => { const th = h.W('hand', h.EV(0, .26)), tc = h.W('competes', h.EV(1, 2.32));
    return { replace: ['props'], cues: [
      F(0, 'cloth.rustle', 'рука клиентки несёт папку', { gain: -12 }),
      F(th + .1, 'paper.place', 'папка SECRET DESIGN ложится на столик'),
      F(th + .4, 'cloth.rustle', 'рука клиентки уходит', { gain: -14 }),
      F(tc - .35, 'cloth.slide', 'с другой стороны тянется рука с бейджем INTEL', { gain: -6 }),
    ] }; } },
  // #202 клиентка двигает папку X = lerp(880, 915, inOutCubic(u01(t, .15, .6)))
  { m: K("6|CUSTOMER: So you'll make my chip…"), f: () => ({ replace: ['foley'], cues: [
    F(.15, 'paper.slide', 'клиентка двигает папку по столику к продавцу', { align: 'span', dur: .6, gain: -2 }),
  ] }) },
  // #203 продавец тянется 0 → .35 (кисть до папки не доходит: 1085 против 915 — «paper.handle» общего словаря неверен)
  { m: K('6|INTEL: Yes!'), f: () => ({ replace: ['foley'], cues: [F(0, 'cloth.rustle', 'продавец Intel тянется к папке', { gain: -6 })] }) },
  // #204 клиентка: кисть к папке к tp = .95 (константа плана), забирает (got = t ≥ tp), к груди tp + .5; вторая кисть tp + .35 → tp + .6
  { m: K('6|CUSTOMER: …and also sell a chip against it?'), f: () => { const tp = .95;
    return { replace: ['foley'], cues: [
      F(.1, 'cloth.rustle', 'клиентка тянется к папке', { gain: -12 }),
      F(tp, 'paper.handle', 'клиентка забирает папку SECRET DESIGN со столика'),
      F(tp + .5, 'paper.handle', 'прижимает папку к груди двумя руками', { gain: -8 }),
    ] }; } },
  // #205 продавец: рука медленно опускается от столика к покою 0 → .9
  { m: K('6|INTEL: …Yes.'), f: () => ({ cues: [F(.05, 'cloth.rustle', 'рука продавца медленно опускается', { gain: -12 })] }) },
  // #208 коридор: четверо со спины walk −.4 + i·.1 … d + 1.2 (n = 17, 14, 11, 18 — касания чаще 120 мс — дорожкой steps); коробки перед собой;
  //   ярлык 15,000 на «thousand» — общая бирка на tt верна
  { m: K('6|Fifteen thousand people.'), f: s => ({ replace: ['foley'], cues: [
    F(0, 'steps', 'сотрудники с коробками идут по коридору к выходу', { align: 'span', dur: s.dur, gain: -6 }),
    F(.3, 'box.pat', 'коробки поскрипывают в руках', { gain: -10 }),
    F(1.1, 'box.pat', 'коробки поскрипывают в руках', { gain: -12 }),
  ] }) },
  // #210 биржа: на «worst» (tw) табло краснеет INTC ▼ и мигает (sin 16t), трейдеры поникают dn = inOutCubic(u01(t, tw, .5)); на «fifty» (tf) ярлык label(t − tf)
  { m: K('6|Its worst day in fifty years.'), f: (s, h) => { const tw = h.W('worst', h.EV(0, .18)), tf = h.W('fifty', h.EV(1, .92));
    return { replace: ['props'], cues: [
      F(tw, 'ticker.jump', 'табло краснеет: INTC ▼', { gain: -2 }),
      F(tw + .05, 'cloth.rustle', 'трейдеры поникают', { gain: -8 }),
      F(tf, 'tag.pop', 'ярлык WORST DAY IN 50 YEARS выпадает'),
    ] }; } },
  // #213 табло Dow: на «replacement» (tr) «DOW: —» → «DOW: ?», мигает: ярко на tr + k/3 (⌊6(t − tr)⌋ чётное)
  { m: K('6|Its replacement?'), f: (s, h) => { const tr = h.W('replacement', h.EV(0, .16));
    return { replace: ['props'], cues: [
      F(tr, 'flip.board', 'табло перещёлкивается на DOW: ?', { align: 'span', dur: .3, gain: -4 }),
      ...[1, 2, 3].map(k => tr + k / 3).filter(t => t < s.dur - .05).map((t, i) => F(t, 'beep', `«?» мигает (${i + 1})`, { gain: -12 })),
    ] }; } },
  // #214 T-doc «DOW JONES INDUSTRIAL AVERAGE»: штамп NVIDIA шаблона ложится на stampAt = EV(1) = 0 (на склейке) — общий звук ставил на +.1
  { m: K('6|Nvidia.'), f: (s, h) => { const ts = h.EV(1, 0);
    return { drop: ['stamp'], cues: [F(ts, 'stamp', 'штамп «NVIDIA» ложится на список Dow Jones (шаблон: удар на stampAt)')] }; } },
  // #217 пресс-центр: рука сверху к табличке to − .45 → to, держит до to + .1, уносит вверх-вправо к to + .85; табличка на столе с первого кадра
  { m: K('6|In December, Gelsinger is out.'), f: (s, h) => { const to = h.W('out', h.EV(1, 1.46));
    return { replace: ['props'], cues: [
      F(to - .45, 'cloth.rustle', 'рука сверху тянется к табличке PAT GELSINGER', { gain: -10 }),
      F(to, 'box.tap', 'пальцы берутся за табличку', { gain: -6 }),
      F(to + .1, 'cloth.slide', 'табличку уносят вверх за кадр', { gain: -8 }),
    ] }; } },
];
