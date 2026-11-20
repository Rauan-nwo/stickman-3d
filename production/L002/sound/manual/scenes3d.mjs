// sound/manual/scenes3d.mjs — звук нативных 3D-планов (scenes/colossus/film.js; таблица планов — film/clips3d/scenes3d.js).
// Время — формулы сцены (scenes/colossus/timing.js: T.ev[i], T.snap, T.word — от ПЕРВОГО КАДРА клипа). Клип начинается с кадра
// ceil(start·30), поэтому время клипа τ = время плана t + off, off = start − ceil(start·30)/30 (≤ 0, меньше кадра): t = τ − off.
// T.ev[i] = s.ev[i].t + off -> в плане s.ev[i].t; T.snap -> s.snap; T.word(w) -> h.W(w). Константы сцены (.1, .55, tStop …) — τ, их сдвигаем.
// Волны огней: ряд k зала (NM = 28 модулей по PER = 4 стойки, hall.js) загорается/гаснет в своё время — щелчок на часть рядов (тише вдаль).
import { K } from './common.mjs';

const off = s => s.start - Math.ceil(s.start * 30 - 1e-6) / 30;
const tau = (s, x) => x - off(s);                                      // время клипа -> время плана
const ev = (s, i, fb) => (s.ev && s.ev[i] ? s.ev[i].t : fb);           // T.ev[i] (по порядку списка, не по части p)
const wave = (times, what, g0 = -5, g1 = -14, snd = 'switch.click') => times.map((t, i) => ({ t, snd, gain: +(g0 + (g1 - g0) * i / Math.max(1, times.length - 1)).toFixed(1),
  pan: +(((i % 2) ? .25 : -.25) * (1 - i / times.length)).toFixed(2), what: `${what}: ряд ${i + 1}/${times.length}`, vis: 'formula' }));

export const PART = [
  // #14 leased/leased: проезд к ближней стойке; на «rent» табличка поворачивается на π за 0.3 с (inOutCubic) — ребро в середине поворота
  { m: K('0|Today, they rent his computers.'), f: (s, h) => { const tf = ev(s, 0, h.W('rent', .68));
    return { replace: ['props'], drop: ['tag.flip', 'tag.pop', 'rack.hum'], cues: [
      { t: .1, snd: 'rack.hum', align: 'span', dur: s.dur - .15, gain: -8, what: 'гул стоек вдоль прохода' },
      { t: tf + .02, snd: 'tag.flip', what: 'табличка на ближней стойке начинает поворот (BAY 4 → LEASED)', vis: 'formula' },
      { t: tf + .3, snd: 'box.tap', gain: -12, what: 'табличка встала стороной LEASED', vis: 'formula' },
    ] }; } },
  // #82 dark/first: на «machine» (T.ev[0]) левый ряд главного прохода загорается от ближней стойки к дальней: (k·4 + j)·0.0034 с, ~0.38 с
  { m: K('2|And to make Grok smarter'), f: (s, h) => { const to = ev(s, 0, h.W('machine', 2.54));
    return { replace: ['foley'], drop: ['rack.on'], cues: [
      { t: to, snd: 'rack.on', what: 'ряд стоек оживает (волна огней от ближней стойки вглубь)', vis: 'formula' },
      { t: to + .03, snd: 'switch.click', gain: -4, what: 'щёлкают лампы над рядом', vis: 'formula' },
      ...wave([.08, .17, .27, .37].map(x => to + x), 'огни ряда дальше по проходу', -9, -16),
    ] }; } },
  // #85 dark/days: ряды поперёк зала загораются по очереди rowAt(k) = .1 + (snap − .1)·(k/16)^.8 (+.02 на ряд после 16-го); табло DAY 1…122 встаёт ровно на snap
  { m: K('2|switched on in a hundred'), f: (s, h) => { const sn = s.snap, t0 = tau(s, .1), rowAt = k => t0 + (sn - t0) * Math.pow(Math.min(k, 16) / 16, .8) + Math.max(0, k - 16) * .02;
    return { replace: ['foley', 'props'], drop: ['rack.on', 'tag.pop'], cues: [
      { t: tau(s, .05), snd: 'ticker.run', align: 'span', dur: sn - tau(s, .05), gain: -4, what: 'табло на подвесах считает DAY 1 … DAY 122', vis: 'formula' },
      { t: sn, snd: 'flip.board', align: 'span', dur: .22, gain: -2, what: 'табло встало на DAY 122', vis: 'formula' },
      { t: t0, snd: 'rack.on', gain: -3, what: 'первый ряд стоек загорается', vis: 'formula' },
      ...wave([1, 2, 4, 6, 8, 11, 14, 16, 20].map(rowAt), 'ряды загораются один за другим', -6, -15),
    ] }; } },
  // #192 thousands/on: дальние ряды (k ≥ 4) загораются одной волной вглубь: atOn(k) = tE − .3 + (k − 4)·.042 (~1 с), tE = T.snap («thousands»)
  { m: K('5|Inside: Nvidia chips'), f: (s, h) => { const tE = s.snap ?? h.W('thousands', 2.56), at = k => tE - .3 + (k - 4) * .042;
    return { replace: ['foley'], drop: ['rack.on'], cues: [
      { t: at(4), snd: 'rack.on', gain: -2, what: 'дальние ряды начинают загораться волной', vis: 'formula' },
      { t: at(16), snd: 'rack.on', gain: -9, what: 'волна уходит в глубину зала', vis: 'formula' },
      ...wave([4, 7, 10, 14, 19, 25].map(at), 'дальние ряды загораются', -6, -16),
    ] }; } },
  // #194 jensen: идёт по проходу до tStop 1.38 (шаги — по фазе походки сцены: касания ступней τ = .122, .565, 1.188; задняя приставляется к 1.72);
  // на «stepped» (T.ev[1]) рука тянется к бейджу (.28 с), с tBadge + .3 снимает его (.38 с)
  { m: K('5|Its co-founder Jensen Huang'), f: (s, h) => { const tb = ev(s, 1, h.W('stepped', 1.5));
    return { replace: ['props'], drop: ['steps', 'cloth.rustle'], cues: [
      ...[.122, .565, 1.188].map((x, i) => ({ t: tau(s, x), snd: 'step', gain: -2 - i, pan: i % 2 ? .15 : -.15, what: `Дженсен шагает по проходу (шаг ${i + 1})`, vis: 'formula' })),
      { t: tau(s, 1.72), snd: 'step', gain: -8, what: 'встал: задняя ступня приставлена', vis: 'formula' },
      { t: tb, snd: 'cloth.rustle', gain: -6, what: 'рука тянется к бейджу CEO', vis: 'formula' },
      { t: tb + .3, snd: 'clip.snap', gain: -2, what: 'бейдж отстёгнут', vis: 'formula' },
      { t: tb + .32, snd: 'cloth.rustle', align: 'span', dur: .38, gain: -8, what: 'бейдж снимается с кожанки', vis: 'formula' },
    ] }; } },
  // #231 pullback: одна стойка горит; зал загорается волной от неё во все стороны onAt = .55 + (tw − .55)·dist/9, tw = T.snap − .15
  { m: K('5|So there it was. Musk'), f: (s, h) => { const a = tau(s, .55), tw = s.snap - .15;
    return { replace: [], drop: [], cues: [
      { t: a, snd: 'rack.on', gain: -3, what: 'соседние стойки загораются от горящей', vis: 'formula' },
      { t: a + .5 * (tw - a), snd: 'rack.on', gain: -8, what: 'волна огней расходится по залу', vis: 'formula' },
      ...wave([0, .2, .4, .6, .8, 1].map(x => a + x * (tw - a)), 'зал загорается волной', -7, -16),
    ] }; } },
  // #248 leased/all: на «all» (T.ev[0]) все таблички на дверях стоек разом перекидываются LEASED -> ANTHROPIC, как табло, за 0.3 с (inOutSine)
  { m: K('6|Anthropic got all of Colossus 1'), f: (s, h) => { const tf = ev(s, 0, h.W('all', .88));
    return { replace: ['props'], drop: ['tag.flip', 'tag.pop'], cues: [
      { t: tf, snd: 'flip.board', align: 'span', dur: .32, what: 'таблички на всех стойках перекидываются, как табло: LEASED → ANTHROPIC', vis: 'formula' },
      { t: tf + .3, snd: 'tag.flip', gain: -5, what: 'таблички встали: ANTHROPIC', vis: 'formula' },
    ] }; } },
  // #307 leased/claude: на «runs» (T.ev[0]) табло CLAUDE на дверях загораются волной (k·4 + j)·.0045 с, каждое за .12; на «rent» (T.ev[1]) счётчик щёлкает за .22 с
  { m: K('7|The AI he called misanthropic'), f: (s, h) => { const tr = ev(s, 0, h.W('runs', 2.1)), tn = ev(s, 1, h.W('rent', 3.98));
    return { replace: ['props'], drop: ['rack.on', 'tag.pop', 'flip.board'], cues: [
      { t: tr, snd: 'screens.on', what: 'табло CLAUDE на стойках загораются волной от входа', vis: 'formula' },
      ...wave([.07, .16, .26, .38].map(x => tr + x), 'табло CLAUDE дальше по проходу', -8, -16, 'ui.pop'),
      { t: tn, snd: 'flip.board', align: 'span', dur: .24, what: 'счётчик у входа щёлкает на одно деление', vis: 'formula' },
    ] }; } },
  // #328 thousands/off: на «fill» (T.ev[0]) с модуля 3 ряды гаснут волной вглубь: at(k) = tE − .05 + (k − 3)·.035, с бра и лампами (+.03)
  { m: K('7|The other built the machine'), f: (s, h) => { const tE = ev(s, 0, h.W('fill', 1.94)), at = k => tE - .05 + (k - 3) * .035;
    return { replace: ['foley'], drop: ['power.down', 'switch.click'], cues: [
      { t: at(3), snd: 'power.down', what: 'дальняя половина зала гаснет волной', vis: 'formula' },
      ...wave([3, 6, 10, 15, 21, 27].map(k => at(k) + .03), 'ряды и лампы гаснут', -4, -15),
    ] }; } },
];
