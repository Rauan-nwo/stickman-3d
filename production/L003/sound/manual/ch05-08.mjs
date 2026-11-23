// sound/manual/ch05-08.mjs — звук постановки L003, гл. 5–8 (film/shots/ch05–08.js, 3D — scenes/belt/film.js). Формат — cues_manual.mjs.
// Время — формулы постановки: W_ → h.W, EV → h.EV, act.walk → h.STEPS (n полушагов посчитан по act.walk: путь / fsK плейта, stride 150),
// A.hand — ключи руки (касание = ключ с точкой), u01(t, a, dur) — движение с a за dur. Шаблоны T-* (кроме своих сплитов) — общие правила cues.mjs.
import { K } from './common.mjs';
const F = (t, snd, what, o = {}) => ({ t, snd, what, vis: 'formula', ...o });
export const PART = [
  // ====================================================================================================================
  // гл. 5 «Tuesday Happened» (film/shots/ch05.js)
  // ====================================================================================================================
  // #167 на «without» прожектор: on = u01(t, tw − .04, .12) — бьёт в пустое кресло, дальше гудит
  { m: K('5|The first report without Jensen.'), f: (s, h) => { const tw = h.W('without', h.EV(1, .76));
    return { replace: ['foley'], cues: [
      F(tw - .04, 'lamp.on', 'прожектор бьёт в пустое кресло с кожанкой', { gain: -2 }),
      F(tw + .1, 'lamp.buzz', 'гул прожектора', { align: 'span', dur: Math.max(.3, s.dur - tw - .15), gain: -16 }),
    ] }; } },
  // #170 табло: до td — «NVDA ▲ Q3», на td − .05 — «$1B+ A DAY»; трейдеры хлопают весь план (cl с .05 за .3), на td — happy
  { m: K('5|More than a billion dollars a day.'), f: (s, h) => { const td = h.W('day', h.EV(0, 1.26));
    return { replace: ['props', 'foley'], cues: [
      F(.05, 'applause', 'двое трейдеров аплодируют у табло', { align: 'span', dur: s.dur - .1, gain: -10, duck: -10 }),
      F(td - .05, 'flip.board', 'табло перещёлкивается на «$1B+ A DAY»', { gain: -3 }),
      F(td + .05, 'crowd.cheer', 'трейдеры радуются (лица happy)', { gain: -12, duck: -10 }),
    ] }; } },
  // #172 большой палец: up = outBack(u01(t, tf − .22, .25)); ТВ с новостями работает весь план
  { m: K("5|VIEWER: So it's fine."), f: (s, h) => { const tf = h.W('fine', h.EV(0, .66));
    return { replace: ['foley'], cues: [
      F(0, 'tv.hum', 'телевизор: выпуск новостей', { align: 'span', dur: s.dur, gain: -16 }),
      F(tf - .22, 'cloth.rustle', 'зритель показывает телевизору большой палец', { gain: -8 }),
    ] }; } },
  // #174 3D belt (scenes/belt/film.js, shot chips): штампы tS = T.ev[0..2] (= EV 1..3) проступают за 2 кадра, J.H. — T.ev[3] (EV 4); лента едет весь план
  { m: K('5|Those chips were designed'), f: (s, h) => { const tS = [h.EV(1, .8), h.EV(2, 1.62), h.EV(3, 2.12)], tJ = h.EV(4, 2.96);
    return { replace: ['props', 'foley', 'shake'], cues: [
      F(0, 'motor.hum', 'лента конвейера едет', { align: 'span', dur: s.dur, gain: -14 }),
      ...['DESIGNED', 'ORDERED', 'SOLD'].map((w, i) => F(tS[i], 'stamp', `штамп «${w}» на все ящики разом (ящики проседают)`, { gain: -1 - i, duck: -8 })),
      F(tJ, 'tag.slap', 'на крышках ящиков проступает «J.H.»', { gain: -4, duck: -8 }),
    ] }; } },
  // #175 фишки → монеты: каждая фишка tb + j·.05 + i·.03, катится .9 с; вспышка на tb (.4 с)
  { m: K('5|The first report after a founder leaves is the'), f: (s, h) => { const tb = h.W('bets', h.EV(1, 3.3));
    return { replace: ['foley'], cues: [
      F(tb, 'glint', 'фишки вспыхивают золотом', { gain: -6 }),
      F(tb, 'coins.pour', 'фишки превращаются в монеты и катятся по столу', { align: 'span', dur: Math.min(1.1, s.dur - tb - .05), gain: -3, duck: -8 }),
    ] }; } },
  // #176 сплит: мешок растёт outBack(u01(t, tm − .05, .45)); корона падает с tl − .1 за .45, отскок с tl + .35
  { m: K('5|Intel kept making money for years while'), f: (s, h) => { const tm = h.W('money', h.EV(0, .92)), tl = h.W('lead', h.EV(1, 2.7));
    return { cues: [
      F(tm - .05, 'cash', 'мешок PROFIT растёт, над ним всплывают $', { gain: -6 }),
      F(tl - .1 + .2, 'whoosh.small', 'корона падает с пьедестала INTEL', { align: 'apex', gain: -8 }),
      F(tl + .35, 'metal.clunk', 'корона ударяется о пол и подскакивает', { gain: -3 }),
    ] }; } },
  // #177 мел: ck = u01(t, t3 − .5, .45) (вторая линия чуть позже); трейдеры: walk t0 = t3 − .35 + i·.04, t1 = t0 + .85, n = 3,2,1,1,3,3
  { m: K('5|Before the report, Wall Street was split three'), f: (s, h) => { const t3 = h.W('three', h.EV(0, 2.28)), N = [3, 2, 1, 1, 3, 3];
    const steps = N.flatMap((n, i) => { const t0 = t3 - .35 + i * .04; return h.STEPS(t0, t0 + .85, n, s.dur).map(t => ({ t, i })); }).sort((a, b) => a.t - b.t);
    // шесть ходоков — шаги через один (иначе каша), громче у крайних
    return { cues: [
      F(t3 - .5, 'marker.line', 'мелом по полу проводится первая линия', { align: 'span', dur: .45, gain: -4 }),
      F(t3 - .43, 'marker.line', 'вторая линия мелом', { align: 'span', dur: .4, gain: -7, pan: .3 }),
      ...steps.filter((_, k) => k % 2 === 0).map((q, k) => F(q.t, 'step', `трейдеры расходятся на три лагеря: шаг ${k + 1}`, { gain: -10 - (k % 2) * 2, pan: [-.4, -.2, 0, 0, .2, .4][q.i] })),
    ] }; } },
  // #182 табло гаснет: off = u01(t, tq, .12); оборачиваются: turn t = tq + .15 + i·.06
  { m: K("5|Wall Street wasn't pricing the quarter."), f: (s, h) => { const tq = h.W('quarter', h.EV(0, 1.5));
    return { replace: ['props', 'foley'], cues: [
      F(tq, 'power.down', 'табло «$115.8B» гаснет', { gain: -3 }),
      F(tq + .15, 'cloth.rustle', 'трейдеры оборачиваются к пустому экрану', { gain: -9 }),
    ] }; } },
  // #183 ценник падает dn = u01(t, tc − .3, .3) и цепляется петлёй за ворот на tc, качается
  { m: K('5|It was pricing the empty chair.'), f: (s, h) => { const tc = h.W('chair', h.EV(0, 1.34));
    return { replace: ['foley'], cues: [
      F(tc - .15, 'whoosh.small', 'ценник «?» падает сверху', { align: 'apex', gain: -10 }),
      F(tc, 'tag.tick', 'ценник цепляется за ворот кожанки и качается', { gain: -3 }),
    ] }; } },
  // ====================================================================================================================
  // гл. 6 «Who Can Replace a Founder?» (film/shots/ch06.js)
  // ====================================================================================================================
  // #185 rot = u01(t, tb − .1, .55): яблоко «1985» чернеет и сморщивается (табличка «1985» стоит с первого кадра)
  { m: K('6|The first time, it nearly went broke.'), f: (s, h) => { const tb = h.W('broke', h.EV(0, 1.74));
    return { replace: ['props', 'foley'], cues: [F(tb - .1, 'crumble', 'яблоко «1985» чернеет и сморщивается', { gain: -6 })] }; } },
  // #186 золото g = u01(t, tr − .1, .5); 14 монет: старт tr + .05 + i·.08, падение y = 380 + 900u² до стола (≈ .48 с)
  { m: K('6|The second time, it became one of the richest'), f: (s, h) => { const tr = h.W('richest', h.EV(0, 1.98)), t0 = tr + .05 + .48;
    return { replace: ['props', 'foley'], cues: [
      F(tr - .1, 'shimmer.sweep', 'яблоко «2011» наливается золотом', { align: 'span', dur: .5, gain: -5 }),
      F(t0, 'coins.pour', 'монеты сыплются на стол вокруг яблока', { align: 'span', dur: Math.min(1.05, s.dur - t0 - .05), gain: -3, duck: -8 }),
    ] }; } },
  // #189 рука соседа: hand [ts − .35 → ts — касание таблички, ts + .55 — у себя, ts + .95 — в покой]
  { m: K("6|Apple's board strips Jobs of his duties."), f: (s, h) => { const ts = h.W('strips', h.EV(0, .58));
    return { replace: ['props', 'foley', 'shake'], cues: [
      F(Math.max(0, ts - .35), 'cloth.rustle', 'соседка тянется к табличке', { gain: -10 }),
      F(ts, 'box.tap', 'берёт табличку «STEVE JOBS»', { gain: -5 }),
      F(ts + .55, 'box.set', 'ставит табличку перед собой', { gain: -7, pan: .3 }),
    ] }; } },
  // #190 коробка: out = u01(t, tp − .2, .5) — протягивает; take = u01(t, tsu, .45), кисти Джобса с tsu − .2
  { m: K("6|BOARD: We're backing the professional, Steve."), f: (s, h) => { const tw = s.whip?.t ?? 2.78, tp = h.W('professional', h.EV(0, .62)), tsu = h.W('Sure', tw);
    return { replace: ['foley', 'shake'], cues: [
      F(Math.max(0, tp - .2), 'cloth.rustle', 'член совета протягивает картонную коробку', { gain: -8 }),
      F(tp + .3, 'box.pat', 'коробка замирает перед Джобсом', { gain: -9 }),
      F(tsu, 'box.pat', 'Джобс берёт коробку', { gain: -5 }),
    ] }; } },
  // #191 табличка CEO меняется трижды: sw = u01(t, t3 + .4k, .18), кресло проворачивается
  { m: K('6|Apple goes through three CEOs in twelve years,'), f: (s, h) => { const t3 = h.W('three', h.EV(0, .8));
    return { replace: ['props', 'shake'], cues: [0, 1, 2].map(k => F(t3 + .4 * k + .09, 'tag.flip', `табличка на кресле переворачивается: CEO №${k + 1} (и крестик)`, { gain: -2 - 2 * k })) }; } },
  // #192 ящик кассы k = outBack(u01(t, tm − .05, .3)); моль с tm + .1
  { m: K('6|and nearly runs out of money.'), f: (s, h) => { const tm = h.W('money', h.EV(0, 1.58));
    return { replace: ['foley'], cues: [
      F(tm - .05, 'cash', 'ящик кассы выезжает пустым'),
      F(tm + .12, 'paper.flap', 'из ящика вылетает моль (хлопки крыльев)', { gain: -10 }),
    ] }; } },
  // #194 «TIM COOK» пишется: k = (t − ts) / max(.6, tc + .5 − ts); ключи лежат неподвижно
  { m: K('6|Jobs picks his successor himself: Tim Cook.'), f: (s, h) => { const ts = h.W('successor', h.EV(0, .72)), tc = h.W('Tim', 2.3);
    return { replace: ['props', 'foley'], cues: [F(ts, 'marker.write', 'рука Джобса пишет «TIM COOK»', { align: 'span', dur: Math.max(.6, tc + .5 - ts), gain: -3 })] }; } },
  // #195 ключи: Джобс ty − .3 → ty + .1 (протянул); Кук ty → ty + .3 — берёт, got = ty + .55; на «everything» Кук оглядывается
  { m: K("6|JOBS: It's yours, Tim."), f: (s, h) => { const ty = h.W('yours', h.EV(0, .18)), te = h.W('everything', h.EV(1, 2.06));
    return { replace: ['foley', 'shake'], cues: [
      F(ty + .1, 'key.jingle', 'Джобс протягивает связку ключей', { gain: -5 }),
      F(ty + .55, 'key.jingle', 'ключи переходят в кисть Кука', { gain: -3 }),
      F(te, 'cloth.rustle', 'Кук оглядывает кабинет', { gain: -12 }),
    ] }; } },
  // #199 вывеска PODCAST горит с первого кадра; на tp вспыхивает ярче
  { m: K('6|In March, on a podcast,'), f: (s, h) => { const tp = h.W('podcast', h.EV(1, 1.06));
    return { replace: ['props', 'shake'], cues: [F(tp, 'lamp.on', 'вывеска PODCAST вспыхивает — эфир', { gain: -5 })] }; } },
  // #200 отмах tw … tw + .7; касание папки tc = tp − .05, едет .3, падает с tc + .3 за .4
  { m: K('6|Jensen waved off classic succession plans.'), f: (s, h) => { const tw = h.W('waved', h.EV(0, .78)), tc = h.W('plans', h.EV(1, 2.36)) - .05;
    return { replace: ['props', 'foley', 'shake'], cues: [
      F(tw, 'cloth.rustle', 'Дженсен отмахивается', { gain: -7 }),
      F(tc, 'paper.slide', 'кисть сталкивает папку SUCCESSION PLAN с подлокотника', { align: 'span', dur: .3, gain: -4 }),
      F(tc + .7, 'folder.close', 'папка шлёпается на пол', { gain: -2 }),
    ] }; } },
  // #202 обложка: op = u01(t, te − .3, .4) — внутри пусто
  { m: K("6|And the real list of candidates didn't exist."), f: (s, h) => { const te = h.W('exist', h.EV(0, 1.82));
    return { replace: ['props'], cues: [F(te - .3, 'page.turn', 'рука открывает папку CANDIDATES — пусто', { gain: -2 })] }; } },
  // #203 walk t0 tf − .55, t1 tf + .45 (n 5); члены совета оборачиваются на tf
  { m: K('6|The board had to hire an outside firm to write it.'), f: (s, h) => { const tf = h.W('firm', h.EV(0, 1.26));
    return { replace: ['props', 'foley'], cues: [
      ...h.STEPS(tf - .55, tf + .45, 5, s.dur).map((t, i) => F(t, 'step', `человек SEARCH FIRM входит: шаг ${i + 1}`, { gain: -8 - (i % 2), pan: .4 })),
      F(tf, 'chair.creak', 'члены совета оборачиваются', { gain: -11 }),
    ] }; } },
  // #204 афиша: строка встаёт up(q) = (t − q + .05)/.3 для «Colette», «engineers», «Su»; AIDE поднимает руку с tc − .3
  { m: K("6|EXEC: So who's on it?"), f: (s, h) => { const q = [h.W('Colette', h.EV(0, .87)), h.W('engineers', h.EV(1, 2.69)), h.W('Su', 4.35)];
    return { replace: ['props', 'foley'], cues: [
      F(Math.max(0, q[0] - .3), 'cloth.rustle', 'AIDE показывает на афишу', { gain: -10 }),
      ...['KRESS', 'ENGINEERS', 'LISA SU'].map((w, i) => F(q[i] + .1, 'tag.slap', `на афише TONIGHT'S CARD встаёт «${w}»`, { gain: -3 - i })),
    ] }; } },
  // #205 Лиза Су: walk t0 0, t1 max(.6, ta − .1) (n 7); на «AMD» поворот (ta − .05) и надпись на халате (robeK ta, .3)
  { m: K("6|EXEC: Doesn't she run AMD? The rival?"), f: (s, h) => { const ta = h.W('AMD', h.EV(0, .58));
    return { replace: ['foley', 'shake'], cues: [
      // 7 полушагов за ~.5 с — звучат через один (4), иначе дробь
      ...h.STEPS(0, Math.max(.6, ta - .1), 7, s.dur).filter((_, i) => i % 2 === 0).map((t, i) => F(t, 'step', `Лиза Су выходит на ринг: шаг ${2 * i + 1}`, { gain: -9 - (i % 2) })),
      F(ta - .05, 'cloth.slide', 'поворот, на халате проступает «AMD»', { gain: -5 }),
    ] }; } },
  // #206 нить k = outCubic(u01(t, tr − .1, .45)); бирка DISTANT RELATIVES при k > .6 (≈ tr + .12)
  { m: K("6|AIDE: Yes. She's also a distant relative of"), f: (s, h) => { const tr = h.W('relative', h.EV(0, 1.7));
    return { replace: ['props', 'foley'], cues: [
      F(tr - .1, 'string.pull', 'между портретами натягивается красная нить', { align: 'span', dur: .45, gain: -3 }),
      F(tr + .12, 'tag.pop', 'бирка «DISTANT RELATIVES»', { gain: -5 }),
    ] }; } },
  // #207 лента-бант k = u01(t, tw − .05, .35) ложится на купол
  { m: K('6|Whoever gets the job also inherits Washington'), f: (s, h) => { const tw = h.W('Washington', h.EV(0, 1.82));
    return { cues: [F(tw - .05, 'cloth.slide', 'красная лента ложится на купол Капитолия', { align: 'span', dur: .35, gain: -6 })] }; } },
  // #208 handshake t1 = .2 (кисти сцеплены), качание до конца; вспышки flashK(tt) и flashK(tt + .55) (FLASH = false — ядро не ставит)
  { m: K('6|where Jensen did the talking himself.'), f: (s, h) => { const tt = h.W('talking', h.EV(0, .9));
    return { replace: ['foley', 'flash'], cues: [
      F(.1, 'cloth.rustle', 'Дженсен и Трамп жмут руки', { gain: -9 }),
      F(tt, 'shutter', 'фотограф снимает'), F(tt, 'flash.pop', 'вспышка', { gain: -7 }),
      F(tt + .55, 'shutter', 'второй кадр', { gain: -3 }), F(tt + .55, 'flash.pop', 'вторая вспышка', { gain: -9 }),
    ] }; } },
  // #210 рука к листу с tf − .6 (.3); зачёркивание st = u01(t, tf − .2, .2); «15%» wr = u01(t, tf, .45)
  { m: K('6|Jensen talked him down to fifteen.'), f: (s, h) => { const tf = h.W('fifteen', h.EV(0, 1.28));
    return { replace: ['props', 'foley'], cues: [
      F(Math.max(0, tf - .6), 'cloth.rustle', 'Трамп тянется ручкой к листу', { gain: -10 }),
      F(tf - .2, 'marker.cross', 'Трамп зачёркивает «20%»', { align: 'span', dur: .2, gain: -2 }),
      F(tf, 'marker.write', 'пишет «15%»', { align: 'span', dur: .45, gain: -3 }),
    ] }; } },
  // #211 на «personal» кадр застывает (freezeFrame) и за .45 с уменьшается в рамку на столе
  { m: K('6|That deal was personal.'), f: (s, h) => { const tp = h.W('personal', h.EV(0, .66));
    return { replace: ['foley', 'flash'], cues: [
      F(tp, 'shutter', 'рукопожатие застывает фотографией'),
      F(tp + .22, 'whoosh.photo', 'фото уменьшается в рамку', { align: 'apex', gain: -6 }),
      F(tp + .45, 'photo.pat', 'рамка встала на стол', { gain: -6 }),
    ] }; } },
  // #212 сплит: коробка fb = u01(t, th − .25, .3) — на стол к th + .05, отскок; рамка трескается cr = u01(t, tf, .25), дрожит .2 с
  { m: K('6|A new boss inherits the hearings, not the'), f: (s, h) => { const th = h.W('hearings', h.EV(0, 1.56)), tf = h.W('friendship', h.EV(1, 2.92));
    return { cues: [
      F(th + .05, 'box.set', 'коробка HEARINGS падает на стол', { gain: -1, pan: -.3 }),
      F(tf, 'crack', 'стекло рамки с рукопожатием трескается', { gain: -2, pan: .3 }),
    ] }; } },
  // ====================================================================================================================
  // гл. 7 «The Man Who Wants Him Back» (film/shots/ch07.js)
  // ====================================================================================================================
  // #214 рука Джонса: hand [tc − .45 → tc − .1 → tc (табличка на столе) → tc + .3 в покой]
  { m: K('7|It named its first chairman ever: Harvey Jones.'), f: (s, h) => { const tc = h.W('chairman', h.EV(0, .88));
    return { replace: ['shake'], cues: [
      F(Math.max(0, tc - .45), 'cloth.rustle', 'Джонс берёт табличку', { gain: -11 }),
      F(tc, 'wood.knock', 'табличка CHAIRMAN встаёт на стол', { gain: -4 }),
    ] }; } },
  // #215 двое: walk th − .2 … th + .55 (n 6) и th − .05 … th + .7 (n 5); бинокли вверх th + .6 и th + .75
  { m: K('7|It hired headhunters, Heidrick Struggles,'), f: (s, h) => { const th = h.W('headhunters', h.EV(0, .3));
    return { replace: ['shake', 'foley'], cues: [
      ...h.STEPS(th - .2, th + .55, 6, s.dur).map((t, i) => F(t, 'step', `хедхантер 1 входит: шаг ${i + 1}`, { gain: -9 - (i % 2), pan: .2 })),
      ...h.STEPS(th - .05, th + .7, 5, s.dur).filter((_, i) => i % 2).map((t, i) => F(t, 'step', `хедхантер 2: шаг ${2 * i + 2}`, { gain: -13, pan: .5 })),
      F(th + .6, 'glass.lift', 'первый поднимает бинокль', { gain: -7 }),
      F(th + .75, 'glass.lift', 'второй поднимает бинокль', { gain: -9, pan: .4 }),
    ] }; } },
  // #216 объявление: рука несёт с tc − .45, на стене на tc − .02 … tc (толчок кадра), рука уходит tc + .25 … tc + .6
  { m: K('7|to find a new CEO.'), f: (s, h) => { const tc = h.W('CEO', h.EV(0, .98));
    return { replace: ['props', 'foley'], cues: [
      F(Math.max(0, tc - .4), 'paper.flap', 'рука несёт объявление к стене', { gain: -10 }),
      F(tc, 'tag.slap', 'объявление WANTED: CEO шлёпается на стену'),
      F(tc + .25, 'cloth.rustle', 'рука уходит', { gain: -13 }),
    ] }; } },
  // #217 рука к ручке с tb − .6 (.35); дверца sh = u01(t, tb − .25, .3) — до щелчка на tb + .05
  { m: K('7|JONES: We are not planning to bring Jensen back.'), f: (s, h) => { const tb = h.W('back', h.EV(0, 1.4));
    return { cues: [
      F(Math.max(0, tb - .6), 'cloth.rustle', 'Джонс берётся за дверцу шкафа', { gain: -11 }),
      F(tb - .25, 'hinge.creak', 'дверца шкафа идёт', { align: 'span', dur: .3, gain: -9 }),
      F(tb + .05, 'door.slam', 'дверца закрывается', { gain: -9, duck: -6 }),
      F(tb + .06, 'lock.click', 'щелчок защёлки', { gain: -4 }),
    ] }; } },
  // #218 телефон: hand tw − .1 → tw + .3 (взял); печатает с tw + 1 (кисть подрагивает); флюгер с tc (π за 1.2 с + затухающий разгон)
  { m: K('7|But Washington has other plans.'), f: (s, h) => { const tw = h.W('Washington', h.EV(0, .12)), tc = h.W('changing', h.EV(1, 2.5));
    return { replace: ['foley'], cues: [
      F(tw + .3, 'phone.pickup', 'Трамп берёт со стола телефон', { gain: -3 }),
      ...(tc - .1 > tw + 1.3 ? [F(tw + 1, 'typing.phone', 'Трамп печатает', { align: 'span', dur: tc - .1 - tw - 1, gain: -12 })] : []),
      F(tc, 'scale.creak', 'флюгер на столе разворачивается', { gain: -5 }),
      F(tc + .15, 'whoosh.small', 'флюгер крутится', { align: 'apex', gain: -12 }),
    ] }; } },
  // #219 пост набирается с .2 до tp − .5; палец на POST tp − .08 … tp + .18; отправлен tp + .05
  { m: K('7|The same day Jensen resigned, the President had'), f: (s, h) => { const tp = h.W('pick', h.EV(1, 2.86));
    return { replace: ['foley', 'shake'], cues: [
      F(.2, 'typing.phone', 'пост набирается на телефоне', { align: 'span', dur: Math.max(.3, tp - .7), gain: -11 }),
      F(tp - .08, 'ui.click', 'большой палец жмёт POST'),
      F(tp + .05, 'msg.send', 'пост отправлен — кнопка вспыхивает', { gain: -3 }),
    ] }; } },
  // #221 разворот телефона fl = u01(t, tj − .25, .3)
  { m: K("7|EXEC: Doesn't Tim Cook already have a job?"), f: (s, h) => { const tj = h.W('job', h.EV(0, 1.46));
    return { cues: [
      F(tj - .25, 'cloth.rustle', 'руководитель разворачивает телефон к нам', { gain: -9 }),
      F(tj + .05, 'ui.pop', 'экран с постом к камере', { gain: -9 }),
    ] }; } },
  // #222 табличка на двери: fl = u01(t, ts − .1, .3) — CEO → CHAIRMAN; AIDE показывает с ts − .3
  { m: K("7|AIDE: He stepped down as Apple's CEO in"), f: (s, h) => { const ts = h.W('September', h.EV(0, 2.04));
    return { replace: ['props', 'shake'], cues: [
      F(ts - .3, 'cloth.rustle', 'AIDE показывает на дверь', { gain: -12 }),
      F(ts - .1, 'tag.flip', 'табличка на двери переворачивается: CEO → CHAIRMAN', { gain: -2 }),
    ] }; } },
  // #228 протягивает кожанку ext = u01(t, tc − .3, .35)
  { m: K("7|In under two weeks, the President's pick went"), f: (s, h) => { const tc = h.W('Cook', h.EV(0, 2.76));
    return { cues: [F(tc - .3, 'cloth.slide', 'Трамп протягивает кожанку к портрету Кука', { align: 'span', dur: .35, gain: -5 })] }; } },
  // #229 поворот A.turn(tq − .45, 6/30); протягивает ext = u01(t, tq − .2, .35)
  { m: K('7|back to the man who just quit.'), f: (s, h) => { const tq = h.W('quit', h.EV(0, 1.62));
    return { cues: [
      F(tq - .45, 'cloth.rustle', 'Трамп разворачивается', { gain: -8 }),
      F(tq - .2, 'cloth.slide', 'протягивает кожанку к портрету Дженсена', { align: 'span', dur: .35, gain: -5 }),
    ] }; } },
  // #230 показывает pt = u01(t, td − .2, .25); телефон 2: hand th − .5 → th (лёг экраном вниз); вибрирует с th + .35
  { m: K('7|BOARD MEMBER: Can he do that?'), f: (s, h) => { const td = h.W('do', h.EV(0, .22)), th = h.W('hard', 2.75);
    return { replace: ['foley'], cues: [
      F(Math.max(0, td - .2), 'cloth.rustle', 'член совета показывает на телефон', { gain: -10 }),
      F(th, 'box.tap', 'второй кладёт телефон экраном вниз', { gain: -2 }),
      ...(th + .35 < s.dur - .1 ? [F(th + .35, 'phone.buzz', 'телефон тут же вибрирует на столе', { align: 'span', dur: s.dur - th - .4, gain: -3, duck: -8 })] : []),
    ] }; } },
  // #231 коробка опускается dn = u01(t, tc − .6, .6) — на сиденье к tc; руки уходят rel = u01(t, tc + .05, .4)
  { m: K("7|Because the next boss doesn't just inherit the"), f: (s, h) => { const tc = h.W('chips', h.EV(0, 2.32));
    return { replace: ['props', 'foley'], cues: [
      F(tc, 'box.set', 'коробка CHIPS ложится на пустое кресло CEO', { gain: -1 }),
      F(tc + .05, 'cloth.rustle', 'руки уходят вверх', { gain: -12 }),
    ] }; } },
  // #232 стопка: коробка падает .3 с и ложится на b.t (China, export, Congress); после Congress — качка wob
  { m: K('7|They inherit China, export rules, and Congress.'), f: (s, h) => { const T3 = [h.W('China', h.EV(0, .42)), h.W('export', h.EV(1, 1.42)), h.W('Congress', h.EV(2, 2.52))];
    return { replace: ['props', 'foley'], cues: [
      ...['CHINA', 'EXPORT RULES', 'CONGRESS'].map((w, i) => F(T3[i], 'box.set', `сверху падает коробка «${w}»`, { gain: -1 - i })),
      F(T3[2] + .12, 'chair.creak', 'стопка шатается', { gain: -6 }),
    ] }; } },
  // #234 таблички комитетов загораются u01(t, t3 + i·.12, .1)
  { m: K('7|to sit down with three House committees.'), f: (s, h) => { const t3 = h.W('three', h.EV(0, .84));
    return { replace: ['props'], cues: [0, 1, 2].map(i => F(t3 + i * .12, 'switch.click', `загорается табличка комитета ${i + 1}`, { gain: -3 - 2 * i, pan: [-.4, 0, .4][i] })) }; } },
  // #235 огонёк на микрофоне: on = t ≥ tq
  { m: K('7|The man who left still has to answer the'), f: (s, h) => { const tq = h.W('questions', h.EV(0, 2.02));
    return { replace: ['foley'], cues: [F(tq, 'switch.click', 'на микрофонах загорается красный огонёк', { gain: -3 }), F(tq, 'hit.red', 'красный огонёк', { gain: -8 })] }; } },
  // ====================================================================================================================
  // гл. 8 «Finale» (film/shots/ch08.js)
  // ====================================================================================================================
  // #237 кристаллы lit = outCubic(u01(t, tc − .05, .5))
  { m: K("8|the company that makes Nvidia's chips"), f: (s, h) => { const tc = h.W('chips', h.EV(0, 1.58));
    return { replace: ['props'], cues: [F(tc - .05, 'chip.glow', 'на пластине вспыхивают зелёные кристаллы NVIDIA', { gain: -2 })] }; } },
  // #238 рука Чанга: tj − .7 → tj − .45 (взял табличку), тянет sl = u01(t, tj − .45, .5), отпускает tj + .05
  { m: K('8|offered Jensen the top job there.'), f: (s, h) => { const tj = h.W('job', h.EV(0, 1.08));
    return { replace: ['props'], cues: [
      F(tj - .45, 'box.tap', 'Чанг берёт табличку CEO — TSMC', { gain: -7 }),
      F(tj - .45, 'cloth.slide', 'пододвигает табличку по столу', { align: 'span', dur: .5, gain: -6 }),
    ] }; } },
  // #239 рука Дженсена tn − .4 → tn − .1 (касание), назад back = u01(t, tn − .1, .45); воротник col = u01(t, tj − .25, .25)
  { m: K('8|Jensen said no. He already had a job.'), f: (s, h) => { const tn = h.W('no', h.EV(0, .7)), tj = h.W('job', h.EV(1, 2.22));
    return { replace: ['shake', 'foley'], cues: [
      F(tn - .1, 'box.tap', 'Дженсен упирается пальцами в табличку', { gain: -7 }),
      F(tn - .1, 'cloth.slide', 'отодвигает табличку обратно', { align: 'span', dur: .45, gain: -6 }),
      F(tj - .25, 'cloth.rustle', 'поправляет воротник кожанки', { gain: -5 }),
    ] }; } },
  // #240 кожанка соскальзывает u = (t − ta)/.9 (inCubic), листки слетают со стола ta + i·.008 за .85
  { m: K("8|He doesn't anymore."), f: (s, h) => { const ta = h.W('anymore', h.EV(0, .36));
    return { cues: [
      F(ta, 'cloth.slide', 'кожанка соскальзывает со спинки за стол', { align: 'span', dur: Math.min(.9, s.dur - ta - .05), gain: -4 }),
      F(ta + .03, 'paper.flap', 'листки разлетаются со стола', { gain: -3 }),
      ...(ta + .85 < s.dur - .05 ? [F(ta + .85, 'paper.place', 'листки ложатся на пол', { gain: -8 })] : []),
    ] }; } },
  // #241 3D belt (shot cash): тележки едут весь план; табло: год i загорается sstep(tY − .06 + i·.1, .08), tY = T.ev[0] (EV 1)
  { m: K('8|Nvidia will keep making money'), f: (s, h) => { const tY = h.EV(1, 1.76);
    return { replace: ['props', 'foley', 'shake'], cues: [
      F(0, 'cart.roll', 'тележки с деньгами катятся по ленте', { align: 'span', dur: s.dur, gain: -12 }),
      ...['2026', '2027', '2028'].map((y, i) => F(tY - .06 + i * .1, 'switch.click', `на табло загорается «${y}»`, { gain: -2 - 2 * i, pan: [-.3, 0, .3][i] })),
    ] }; } },
  // #242 дорога-график (своя отрисовка): линия k = t / t8 до флажка (флажок с первого кадра), на t8 обрывается — вспышка .3 с и «?» в тумане
  { m: K('8|The chips are mapped out through twenty'), f: (s, h) => { const t8 = h.W('twenty', h.EV(1, 1.63));
    return { drop: ['map.route', 'tag.pop', 'hit.number'], cues: [
      F(.03, 'map.route', 'зелёная линия-дорога ползёт к флажку 2028', { align: 'span', dur: Math.max(.3, t8 - .03), gain: -4 }),
      F(t8, 'hit.x', 'линия доходит до флажка и обрывается', { gain: -2 }),
      F(t8 + .1, 'shadow.swell', 'дальше — туман и «?»', { gain: -8 }),
    ] }; } },
  // #244 все поворачиваются A.turn(tc − .05, 6/30)
  { m: K("8|It's that nobody left in charge"), f: (s, h) => { const tc = h.W('charge', h.EV(0, 1.14));
    return { cues: [F(tc - .05, 'cloth.rustle', 'трое с калькуляторами поворачиваются друг к другу', { gain: -8 })] }; } },
  // #245 колпачок cap = inCubic(u01(t, tc − .2, .2)) — щелчок на tc (толчок кадра)
  { m: K('8|is paid to make the next bet like CUDA.'), f: (s, h) => { const tc = h.W('CUDA', h.EV(0, 1.96));
    return { cues: [F(tc - .2, 'cloth.rustle', 'рука надевает колпачок', { gain: -13 }), F(tc, 'pen.click', 'колпачок маркера щёлкает и закрывается')] }; } },
  // #246 луч сужается nar = u01(t, tn − .05, .7); табличка «CEO: ?» стоит с первого кадра
  { m: K('8|And right now, nobody knows who gets to make it.'), f: (s, h) => { const tn = h.W('nobody', h.EV(0, 1.06));
    return { replace: ['props'], cues: [
      F(tn - .05, 'servo', 'шторки прожектора сужают луч до кожанки', { align: 'span', dur: .7, gain: -8 }),
      F(0, 'lamp.buzz', 'гул прожектора', { align: 'span', dur: s.dur, gain: -17 }),
    ] }; } },
  // #247 без голоса: прожектор гаснет off = u01(t, d − .9, .5); до этого — гул лампы
  { m: K('8|— (без голоса, музыка)'), f: (s, h) => { const to = s.dur - .9;
    return { replace: ['shake', 'foley'], cues: [
      F(0, 'lamp.buzz', 'гул прожектора над кожанкой', { align: 'span', dur: to, gain: -14 }),
      F(to, 'switch.click', 'прожектор щёлкает', { gain: -2 }),
      F(to, 'power.down', 'прожектор гаснет — тёмный силуэт кресла', { gain: -5 }),
    ] }; } },
];
