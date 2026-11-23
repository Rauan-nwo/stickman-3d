// sound/manual/ch00-02.mjs — звук постановки L003 гл. 0, 1, 2 (film/shots/ch00–02.js, 3D #88 — scenes/racks/film.js). Формат — cues_manual.mjs.
// Время — те же формулы, что у картинки: W_ → h.W (те же слова и запасы), s.whip.t, act.press/toss/walk/lampK (film/act.js).
// Удар штампа stamp(): k = (t − t0)/.12, масштаб 1.8 → 1 по inCubic(k) — оттиск ложится в t0 + .12. Шаги — h.STEPS(t0, t1, n): n полушагов
// оценено по длине пути act.walk (2·Lfig·.56/150) — «≈n» в комментарии.
import { K } from './common.mjs';
// календарь T.year (engine gauges calendarPage): листок срывается в tearAt и улетает за .4 с
const yearFlip = (word, fb) => (s, h) => { const ta = Math.max(.05, h.W(word, fb) - .38);
  return { replace: ['foley', 'props'], drop: ['paper.place', 'page.turn', 'page.tear'], cues: [
    { t: ta, snd: 'page.tear', what: 'старый листок календаря срывается (tearAt = max(.05, слово − .38))', vis: 'formula' },
    { t: ta + .18, snd: 'paper.flap', gain: -10, what: 'листок улетает, кувыркаясь', vis: 'formula' },
  ] }; };
// неон загорается: neonK(t, t0) — вспышка, гаснет, горит (t0 … t0 + .2)
const neon = (t0, what, pan = 0) => [
  { t: t0, snd: 'switch.click', gain: -4, pan, what: `${what}: щелчок`, vis: 'formula' },
  { t: t0, snd: 'neon.on', align: 'span', dur: .6, gain: -8, pan, what: `${what}: неон трещит и разгорается (мигает до t0 + .2)`, vis: 'formula' },
];
export const PART = [
  // ---------- гл. 0 «Hook» ----------
  { m: K('0|This is Jensen.'), f: (s, h) => { const tj = h.W('Jensen', .56);   // руки разводятся: outBack((t − tj + .2)/.42)
    return { replace: ['foley', 'shake'], cues: [
      { t: tj - .2, snd: 'cloth.rustle', gain: -6, what: 'Дженсен разводит руки над городом (кожанка)', vis: 'formula' },
    ] }; } },
  { m: K('0|For thirty-three years, he ran one company.'), f: (s, h) => { const t33 = h.W('thirty', .12), tc = h.W('company', 1.96);   // bigNumber at .03 + countDur .08; '33 YEARS' outBack с t33 − .04; 'ONE COMPANY' с tc − .06
    return { replace: ['props', 'foley', 'shake'], drop: ['type.run', 'hit.number'], cues: [
      { t: .11, snd: 'hit.number', what: '«1993 → 2026» встаёт (at .03 + countDur .08)', vis: 'formula' },
      { t: t33 - .04, snd: 'hit.card', gain: -4, what: '«33 YEARS» выскакивает крупно', vis: 'formula' },
      { t: tc - .06, snd: 'tag.pop', gain: -2, what: '«ONE COMPANY» выскакивает', vis: 'formula' },
    ] }; } },
  { m: K('0|He saved it from going broke.'), f: (s, h) => { const tb = h.W('broke', 1.06);   // tears = [.1, .34, .58] (фиксированы в кадре); ладонь бьёт по листу «30» в tb, уходит tb + .22 … tb + .55
    return { replace: ['foley', 'shake', 'props'], cues: [
      ...[.1, .34, .58].map((t, k) => ({ t, snd: 'page.tear', gain: -2 - k, what: `рука срывает листок «${33 - k}»`, vis: 'formula' })),
      { t: .2, snd: 'paper.flap', gain: -10, what: 'сорванные листки кувыркаются вниз', vis: 'formula' },
      { t: tb, snd: 'photo.pat', gain: 2, what: 'ладонь прихлопывает лист «30 DAYS LEFT»', vis: 'formula' },
    ] }; } },
  { m: K('0|He bet on software nobody wanted,'), f: (s, h) => { const ts = h.W('software', .48), tn = h.W('nobody', .86);   // палец у коробки в ts − .05; CUDA проступает с ts − .05 за .3; паук d с tn − .1 за .6; инженер walk tn − .5 … tn + 1.1 (≈4)
    return { replace: ['foley', 'shake', 'props'], cues: [
      { t: ts - .05, snd: 'box.tap', gain: -4, what: 'Дженсен стучит пальцем по коробке', vis: 'formula' },
      { t: ts - .05, snd: 'spray.stencil', gain: -8, what: 'на коробке проступает трафарет «CUDA»', vis: 'formula' },
      { t: ts + .1, snd: 'cloth.rustle', gain: -10, what: 'финдиректор отворачивается спиной', vis: 'formula' },
      { t: tn - .1, snd: 'string.pull', align: 'span', dur: .6, gain: -8, what: 'паук спускается с потолка на нитке', vis: 'formula' },
      ...h.STEPS(tn - .5, tn + 1.1, 4, s.dur).map(t => ({ t, snd: 'step', gain: -10, pan: -.3, what: 'инженер уходит от коробки', vis: 'formula' })),
    ] }; } },
  { m: K('0|and waited ten years to be right.'), f: (s, h) => { const tt = h.W('ten', .78), tr = h.W('right', 1.9);   // счётчик 1 → 10 с .05 до tt (9 переворотов); лучи outCubic с tr − .04
    return { replace: ['foley', 'shake', 'props'], cues: [
      { t: .05, snd: 'flip.board', align: 'span', dur: Math.max(.2, tt - .05), gain: -4, what: 'счётчик щёлкает годы 1 → 10', vis: 'formula' },
      { t: tt, snd: 'timer.click', gain: -2, what: 'встало «10 YEARS»', vis: 'formula' },
      { t: tr - .04, snd: 'hit.bloom', duck: -10, what: 'коробка CUDA вспыхивает зелёными лучами', vis: 'formula' },
      { t: tr - .04, snd: 'chip.glow', gain: -6, what: 'лучи гудят', vis: 'formula' },
    ] }; } },
  { m: K('0|He turned a gaming-chip maker'), f: (s, h) => { const tg = h.W('gaming', .52);   // вентилятор u = t − tg + .05, spin = 9u² + 3u; огоньки clamp(u/.2)
    return { replace: ['foley', 'shake'], cues: [
      { t: tg - .05, snd: 'switch.click', gain: -6, what: 'видеокарта включается', vis: 'formula' },
      { t: tg - .05, snd: 'motor.hum', align: 'span', dur: Math.max(.3, s.dur - tg + .05), gain: -4, what: 'вентилятор раскручивается (разгон spin = 9u² + 3u)', vis: 'formula' },
      { t: tg + .15, snd: 'chip.glow', gain: -6, what: 'огоньки бегут по плате', vis: 'formula' },
    ] }; } },
  { m: K('0|he walked out of it.'), f: (s, h) => { const tw = h.W('walked', .12), tg = Math.max(.32, tw + .3), toff = Math.max(.02, tw - .06);   // toss t0 toff, dur .34 (на кресло); walk tg … tg + 1.3 (≈5)
    return { replace: ['foley', 'shake'], drop: ['steps'], cues: [
      { t: toff - .12, snd: 'cloth.slide', gain: -4, what: 'Дженсен стягивает кожанку с плеч', vis: 'formula' },
      { t: toff + .34, snd: 'cloth.rustle', gain: -2, what: 'кожанка падает на спинку кресла CEO', vis: 'formula' },
      ...h.STEPS(tg, tg + 1.3, 5, s.dur).map(t => ({ t, snd: 'step', gain: -8, what: 'Дженсен в футболке уходит к двери', vis: 'formula' })),
    ] }; } },
  { m: K('0|BOARD: We accept your resignation.'), f: (s, h) => { const tr = h.W('resignation', .58), p0 = tr - .38, p1 = p0 + .22;   // ладонь прижимает лист p0 … p1, лист скользит с p1 за .6 (outCubic)
    return { replace: ['foley', 'shake', 'props'], cues: [
      { t: p0, snd: 'finger.tap', gain: -6, what: 'председательница прижимает лист ладонью', vis: 'formula' },
      { t: p1, snd: 'paper.slide', align: 'span', dur: .6, gain: -2, what: 'лист «RESIGNATION» скользит по столу к Дженсену', vis: 'formula' },
    ] }; } },
  { m: K('0|JENSEN: Can I keep the jacket? BOARD: No.'), f: (s, h) => { const tw = s.whip?.t ?? 1.217, tn = h.W('No', 1.3), grab = Math.max(tw + .08, tn - .1);   // её кисть у кожанки в grab; кожанка уходит с grab + .06 за .3
    return { replace: ['foley', 'shake'], cues: [
      { t: .05, snd: 'cloth.rustle', gain: -12, what: 'Дженсен прижимает кожанку к груди', vis: 'formula' },
      { t: grab - .3, snd: 'cloth.rustle', gain: -10, what: 'рука председательницы тянется к кожанке', vis: 'formula' },
      { t: grab + .06, snd: 'cloth.slide', align: 'span', dur: .3, gain: -2, what: 'кожанку выдёргивают из рук Дженсена', vis: 'formula' },
    ] }; } },
  { m: K("0|In one morning, Nvidia's stock"), f: (s, h) => { const tm = h.W('morning', .28), ts = h.W('stock', 1.52);   // табло red = (t − tm)/.08; руки к голове outBack с ts − .15
    return { replace: ['foley', 'shake', 'props'], cues: [
      { t: tm, snd: 'hit.red', what: 'табло NVDA разом краснеет «▼ 14.0%»', vis: 'formula' },
      { t: tm, snd: 'ticker.jump', gain: -6, what: 'цифры табло перескакивают', vis: 'formula' },
      { t: ts - .15, snd: 'cloth.rustle', gain: -4, what: 'трейдер хватается за голову', vis: 'formula' },
    ] }; } },
  { m: K('0|AIDE: So who runs Nvidia now? COLETTE: Me.'), f: (s, h) => { const tn = h.W('now', 1.14), tT = h.W('Temporarily', 2.59);   // палец outBack с tn − .2; кисть у крючка в tT, кожанка висит с tT + .12
    return { replace: ['foley', 'shake'], cues: [
      { t: tn - .2, snd: 'cloth.rustle', gain: -8, what: 'помощник показывает на пустое кресло', vis: 'formula' },
      { t: tT - .3, snd: 'cloth.slide', align: 'span', dur: .3, gain: -6, what: 'Колетт поднимает кожанку к вешалке', vis: 'formula' },
      { t: tT + .12, snd: 'clip.snap', gain: -8, what: 'кожанка повисает на крючке', vis: 'formula' },
    ] }; } },
  { m: K('0|Five days later,'), f: yearFlip('later', .54) },   // T.year: NOV 12 срывается, под ним NOV 17
  { m: K('0|Nvidia posted the best quarter in its history.'), f: (s, h) => { const tb = h.W('best', .96), th = h.W('history', 2.02);   // green = (t − tb)/.1; штамп k = (t − th + .06)/.12
    return { replace: ['foley', 'props'], drop: ['stamp'], cues: [
      { t: tb, snd: 'ticker.jump', what: 'табло зеленеет «Q3 REV $115.8B»', vis: 'formula' },
      { t: th + .06, snd: 'stamp', gain: 2, what: 'штамп «RECORD» ложится под суммой', vis: 'formula' },
    ] }; } },
  { m: K('0|And yesterday, the President of the United States'), f: (s, h) => { const tb = h.W('board', 3.22);   // нажатие sin(π(t − tb + .1)/.2) — дно в tb; sent с tb
    return { replace: ['foley', 'shake'], cues: [
      { t: tb, snd: 'ui.click', what: 'большой палец жмёт «POST»', vis: 'formula' },
      { t: tb + .03, snd: 'msg.send', gain: -2, what: 'пост отправлен — кнопка зеленеет «POSTED»', vis: 'formula' },
    ] }; } },
  { m: K('0|The board says no.'), f: (s, h) => { const tn = h.W('no', .58);   // молоток inCubic с tn − .2 — удар в tn; лист NO: toss t0 tn − .05, dur .2
    return { replace: ['foley', 'shake', 'props'], cues: [
      { t: tn, snd: 'gavel', duck: -8, what: 'молоток бьёт по столу', vis: 'formula' },
      { t: tn + .15, snd: 'paper.place', gain: -4, what: 'лист «NO» шлёпается на телефон', vis: 'formula' },
    ] }; } },
  { m: K('0|So how does the most valuable company on Earth'), f: (s, h) => { const to = h.W('one', 3.06);   // кожанка сползает inOutSine с to за 1.2
    return { replace: ['foley', 'shake'], cues: [
      { t: to, snd: 'cloth.slide', align: 'span', dur: Math.min(1.2, s.dur - to), gain: -6, what: 'кожанка медленно сползает со спинки кресла', vis: 'formula' },
    ] }; } },
  // ---------- гл. 1 «Twelve Days» ----------
  { m: K('1|The New York Times reports'), f: (s, h) => { const tt = h.W('Times', .38);   // станок: u = t − tt + .05, разгон sp = u/.5
    return { replace: ['foley', 'shake'], cues: [
      { t: tt - .05, snd: 'metal.clunk', gain: -4, what: 'печатный станок запускается', vis: 'formula' },
      { t: tt - .05, snd: 'printer', align: 'span', dur: Math.max(.3, s.dur - tt + .05), gain: -4, what: 'полосы бегут по валам (разгон .5 с)', vis: 'formula' },
    ] }; } },
  { m: K('1|She was an executive at Megaspeed'), f: (s, h) => { const tm = h.W('Megaspeed', 1.16);   // neonK(t, tm − .04)
    return { replace: ['foley', 'shake', 'props'], cues: neon(tm - .04, 'табличка «MEGASPEED» над дверью', .3) }; } },
  { m: K('1|a Singapore company US investigators'), f: (s, h) => { const ti = h.W('investigators', 1.28);   // булавка t0 .12; маршрут .5 … 1.2; лупа outCubic с ti − .3 за .4
    return { replace: ['foley', 'props'], drop: ['pin.pop', 'pin.push', 'map.route', 'glass.lift'], cues: [
      { t: .12, snd: 'pin.pop', what: 'булавка «SINGAPORE»', vis: 'formula' },
      { t: .5, snd: 'map.route', align: 'span', dur: .7, gain: -2, what: 'пунктир от Сингапура к Китаю', vis: 'formula' },
      { t: ti - .3, snd: 'whoosh.small', align: 'onset', gain: -8, what: 'лупа въезжает справа снизу', vis: 'formula' },
      { t: ti + .1, snd: 'glass.lift', gain: -4, what: 'лупа встаёт над булавкой', vis: 'formula' },
    ] }; } },
  { m: K('1|for moving Nvidia chips into China.'), f: (s, h) => { const tc = h.W('China', 1.52);   // press t0 tc − .05, come .4: рука входит с tc − .57, касание tc − .05
    return { replace: ['foley', 'shake', 'props'], cues: [
      { t: tc - .57, snd: 'cloth.rustle', gain: -10, what: 'рука с биркой входит в кадр', vis: 'formula' },
      { t: tc - .05, snd: 'tag.slap', what: 'бирка «→ CHINA?» клеится на ящик', vis: 'formula' },
    ] }; } },
  { m: K('1|November fifth.'), f: yearFlip('fifth', .44) },
  { m: K('1|Three chairmen in Congress'), f: (s, h) => { const t3 = h.W('Three', 0);   // лампы clamp((t − t3 − .04 − i·.12)/.06)
    return { replace: ['foley', 'shake'], cues: [0, 1, 2].map(i => ({ t: t3 + .04 + i * .12, snd: 'lamp.on', gain: -4 - i, pan: [-.4, 0, .4][i], what: `лампа над креслом ${i + 1} загорается`, vis: 'formula' })) }; } },
  { m: K('1|foreign affairs, the China committee, and'), f: (s, h) => { const ts = [h.W('foreign', 0), h.W('China', 1.28), h.W('intelligence', 2.4)];   // таблички outBack с q − .02 за .22
    return { replace: ['foley', 'shake', 'props'], cues: ts.map((q, i) => ({ t: Math.max(0, q - .02), snd: 'tag.flip', gain: -2, pan: [-.3, 0, .3][i], what: `табличка «${['FOREIGN AFFAIRS', 'CHINA COMMITTEE', 'INTELLIGENCE'][i]}» поднимается на помосте`, vis: 'formula' })) }; } },
  { m: K('1|JENSEN: Publicly reported. AIDE:'), f: (s, h) => { const tr = h.W('reported', .5), tm = h.W('worry', 2.41);   // письмо опускается с tr − .1 за .4; газета: кисть у стола в tm (с tm − .4)
    return { replace: ['foley', 'shake'], cues: [
      { t: tr - .1, snd: 'paper.handle', gain: -4, what: 'Дженсен опускает письмо', vis: 'formula' },
      { t: tm - .4, snd: 'cloth.rustle', gain: -10, what: 'помощник протягивает газету', vis: 'formula' },
      { t: tm, snd: 'paper.place', what: 'свежая газета ложится на стол', vis: 'formula' },
    ] }; } },
  { m: K('1|November eighth.'), f: yearFlip('eighth', .4) },
  { m: K('1|Jensen writes to every employee.'), f: (s, h) => { const te = h.W('employee', 1.22);   // кисти печатают весь план (sin t·22); строка набирается с te − .55, подсветка с te
    return { replace: ['foley', 'props'], cues: [
      { t: 0, snd: 'keyboard', align: 'span', dur: s.dur, gain: -8, what: 'Дженсен печатает на ноутбуке ночью', vis: 'formula' },
      { t: te, snd: 'ui.pop', gain: -6, what: 'строка «TO: ALL NVIDIA EMPLOYEES» подсвечивается', vis: 'formula' },
    ] }; } },
  { m: K('1|The board opens an investigation,'), f: (s, h) => { const put = h.W('investigation', .76) - .05;   // папка опускается inCubic с put − .3, лежит с put
    return { replace: ['foley', 'shake', 'props'], cues: [
      { t: put - .3, snd: 'cloth.rustle', gain: -10, what: 'председательница опускает папку', vis: 'formula' },
      { t: put, snd: 'folder.close', gain: 2, what: 'папка «INVESTIGATION» шлёпается на стол', vis: 'formula' },
    ] }; } },
  { m: K('1|November ninth.'), f: yearFlip('ninth', .42) },
  { m: K('1|Shareholders sue.'), f: (s, h) => { const ts = h.W('sue', .56);   // press t0 ts, come .35; оттиск k = (t − ts)/.12
    return { replace: ['foley', 'props'], drop: ['stamp'], cues: [
      { t: ts - .47, snd: 'cloth.rustle', gain: -10, what: 'рука клерка со штампом входит', vis: 'formula' },
      { t: ts + .12, snd: 'stamp', gain: 2, what: 'штамп «SHAREHOLDER SUIT · SAN JOSE» ложится на иск', vis: 'formula' },
    ] }; } },
  { m: K('1|November eleventh.'), f: yearFlip('eleventh', .44) },
  { m: K('1|The Times reports a second relationship'), f: (s, h) => { const ts = h.W('second', 1.02);   // станок на полном ходу до ts, затем speed .2; «2» outBack с ts за .3
    return { replace: ['foley', 'shake'], cues: [
      { t: 0, snd: 'press.run', align: 'span', dur: Math.max(.3, ts), gain: -4, what: 'печатный станок гонит полосы', vis: 'formula' },
      { t: ts, snd: 'power.down', gain: -8, what: 'станок замедляется', vis: 'formula' },
      { t: ts, snd: 'hit.number', gain: -2, what: 'на полосе всплывает красная «2»', vis: 'formula' },
    ] }; } },
  { m: K('1|with Kimberly Powell, Nvidia'), f: (s, h) => { const tp = h.W('Powell', .76), th = h.W('healthcare', 3.24);   // фото падает с tp − .05 за .3; нить tp + .1 … +.5; карточка с th − .05 за .3, нить th + .1
    return { replace: ['foley', 'props'], drop: ['pin.push', 'string.pull'], cues: [
      { t: tp + .25, snd: 'pin.push', what: 'фото «KIMBERLY POWELL» прикалывается к доске', vis: 'formula' },
      { t: tp + .1, snd: 'string.pull', align: 'span', dur: .4, gain: -3, what: 'нитка от фото Дженсена натягивается', vis: 'formula' },
      { t: th + .25, snd: 'pin.push', gain: -2, what: 'карточка «NYT REPORT · NOT CONFIRMED OR DENIED» прикалывается', vis: 'formula' },
      { t: th + .1, snd: 'string.pull', align: 'span', dur: .4, gain: -4, what: 'нитка к карточке', vis: 'formula' },
    ] }; } },
  { m: K('1|BOARD MEMBER: How many more are there?'), f: (s, h) => { const tm = h.W('more', .22);   // кисть к виску tm − .25 … tm + .08, трёт с tm + .1
    return { replace: ['foley', 'shake'], cues: [
      { t: Math.max(0, tm - .25), snd: 'cloth.rustle', gain: -8, what: 'член совета подносит руку к виску', vis: 'formula' },
      { t: tm + .15, snd: 'cloth.rustle', gain: -14, what: 'трёт висок, закрыв глаза', vis: 'formula' },
    ] }; } },
  { m: K('1|November twelfth.'), f: yearFlip('twelfth', .48) },
  { m: K('1|That same morning,'), f: (s, h) => { const tm = h.W('morning', .38);   // жалюзи up = (t − tm + .15)/.55
    return { replace: ['foley', 'shake'], cues: [
      { t: tm - .15, snd: 'string.pull', align: 'span', dur: .55, gain: -4, what: 'шнур жалюзи тянется', vis: 'formula' },
      { t: tm - .15, snd: 'blinds.rattle', gain: -14, what: 'ламели жалюзи шуршат, поднимаясь (ближайшее к «жалюзи»)', vis: 'formula' },
    ] }; } },
  { m: K('1|Effective immediately.'), f: (s, h) => { const ti = h.W('immediately', .44);   // кисть у таблички в ti (с ti − .4), отрыв ti + .12, уносит до ti + 1.4
    return { replace: ['foley', 'shake', 'props'], cues: [
      { t: ti - .4, snd: 'cloth.rustle', gain: -10, what: 'рука тянется к табличке на двери', vis: 'formula' },
      { t: ti + .12, snd: 'clip.snap', gain: -2, what: 'табличку «JENSEN HUANG — CEO» снимают с двери', vis: 'formula' },
    ] }; } },
  { m: K('1|The stock drops fourteen percent before lunch.'), f: (s, h) => { const tf = h.W('fourteen', .66), tl = h.W('lunch', 1.96);   // табло red с tf за .08; сэндвич toss t0 tl − .1, dur .3
    return { replace: ['foley', 'shake', 'props'], cues: [
      { t: tf, snd: 'hit.red', what: 'табло «NVDA ▼ −14%»', vis: 'formula' },
      { t: tf, snd: 'ticker.jump', gain: -6, what: 'цифры табло перескакивают', vis: 'formula' },
      { t: tl + .2, snd: 'photo.pat', gain: -2, what: 'сэндвич шлёпается на пол (ближайшее к «шлепку еды»)', vis: 'formula' },
    ] }; } },
  { m: K('1|And the acting attorney general'), f: (s, h) => { const tg = h.W('general', .74);   // вспышки gauss в [.08, .4, tg − .06, tg + .04, tg + .22, tg + .45] — точки зала → pan
    const fl = [[.08, -.7], [.4, .7], [tg - .06, -.4], [tg + .04, .4], [tg + .22, -.15], [tg + .45, .2]].filter(([t]) => t < s.dur - .03);
    return { replace: ['foley', 'shake', 'flash'], cues: fl.map(([t, p], k) => ({ t, snd: 'shutter', gain: -3 - (k % 2) * 2, duck: -10, pan: p, what: `вспышка фотографа ${k + 1}`, vis: 'flash' })) }; } },
  { m: K('1|Just a company with no boss.'), f: (s, h) => { const tb = h.W('boss', 1.26);   // кресло качается sin(2.2t)·exp(−t); лампа lampK off с tb за .2
    return { replace: ['foley', 'shake'], cues: [
      { t: .05, snd: 'chair.creak', gain: -10, what: 'пустое кресло покачивается', vis: 'formula' },
      { t: tb, snd: 'switch.click', what: 'настольная лампа гаснет', vis: 'formula' },
    ] }; } },
  // ---------- гл. 2 «The Bets Only He Would Sign» ----------
  { m: K("2|Three engineers, a booth at Denny's,"), f: (s, h) => ({ replace: ['foley', 'shake', 'props'], cues: neon(h.W("Denny's", 1.82) - .04, "неон «DENNY'S» за окном", -.4) }) },
  { m: K('2|and a graphics chip company called Nvidia.'), f: (s, h) => { const tc = h.W('chip', .64), tn = h.W('Nvidia', 1.76);   // квадрат penPath tc − .1, .5; ножки с tc + .4, .2; «NVIDIA» pen tn − .15, .55; рука с tc − .45
    return { replace: ['foley', 'shake'], drop: ['marker.write'], cues: [
      { t: tc - .45, snd: 'cloth.rustle', gain: -10, what: 'рука с ручкой входит к салфетке', vis: 'formula' },
      { t: tc - .1, snd: 'marker.write', align: 'span', dur: .5, gain: -4, what: 'ручка рисует квадрат чипа на салфетке', vis: 'formula' },
      { t: tc + .4, snd: 'marker.write', align: 'span', dur: .2, gain: -6, what: 'ножки чипа', vis: 'formula' },
      { t: tn - .15, snd: 'marker.write', align: 'span', dur: .55, gain: -3, what: 'ручка пишет «NVIDIA»', vis: 'formula' },
    ] }; } },
  { m: K('2|Its biggest customer, Sega,'), f: (s, h) => ({ replace: ['foley', 'shake', 'props'], cues: neon(h.W('Sega', 1.12) - .04, 'вывеска «SEGA» над окном') }) },
  { m: K('2|was paying for the next one built the same wrong'), f: (s, h) => { const tp = h.W('paying', .1), tw = h.W('wrong', 2);   // PAID: press t0 tp + .15 → оттиск tp + .27; крест 1 с tw за .2, крест 2 с tw + .2 за .15; SAME DESIGN оттиск tw + .47
    return { replace: ['foley', 'shake', 'props'], drop: ['stamp', 'marker.cross'], cues: [
      { t: Math.max(0, tp - .22), snd: 'cloth.rustle', gain: -10, what: 'рука босса Sega со штампом сверху', vis: 'formula' },
      { t: tp + .27, snd: 'stamp', gain: 1, what: 'зелёный штамп «NEXT CHIP — PAID»', vis: 'formula' },
      { t: tw, snd: 'marker.cross', align: 'span', dur: .2, what: 'красный крест по чертежу — первая черта', vis: 'formula' },
      { t: tw + .2, snd: 'marker.cross', align: 'span', dur: .15, gain: -2, what: 'вторая черта креста', vis: 'formula' },
      { t: tw + .47, snd: 'stamp', gain: -2, what: 'штамп «SAME DESIGN» под чертежом', vis: 'formula' },
    ] }; } },
  { m: K('2|JENSEN: Our chip is a dead end.'), f: (s, h) => { const td = h.W('dead', .86);   // кисть опускает чип td − .3 … td; толкает td … td + .35
    return { replace: ['foley', 'shake', 'props'], cues: [
      { t: td, snd: 'wood.knock', gain: -6, what: 'Дженсен кладёт чип на стол', vis: 'formula' },
      { t: td, snd: 'paper.slide', align: 'span', dur: .35, gain: -8, what: 'отодвигает чип к боссу Sega', vis: 'formula' },
    ] }; } },
  { m: K('2|Cancel our contract. Hire someone else.'), f: (s, h) => { const tc = h.W('Cancel', 0), te = h.W('else', 2);   // разрыв outCubic с tc + .1 за .45; визитка въезжает с te − .35 за .4
    return { replace: ['foley', 'shake', 'props'], cues: [
      { t: tc + .1, snd: 'page.tear', gain: 2, duck: -8, what: 'Дженсен рвёт контракт пополам', vis: 'formula' },
      { t: te - .35, snd: 'paper.slide', align: 'span', dur: .4, gain: -4, what: 'пододвигает чужую визитку', vis: 'formula' },
    ] }; } },
  { m: K('2|SEGA: You flew here to fire yourself?'), f: (s, h) => { const ty = h.W('yourself', 1.28);   // кисть у очков ty − .02 (с ty − .35); очки снимаются с ty − .05 за .4
    return { replace: ['foley', 'shake'], cues: [
      { t: ty - .35, snd: 'cloth.rustle', gain: -10, what: 'босс Sega поднимает руку к очкам', vis: 'formula' },
      { t: ty - .02, snd: 'glasses.tick', what: 'снимает очки', vis: 'formula' },
    ] }; } },
  { m: K('2|JENSEN: Yes. And turn your last payment'), f: (s, h) => { const tp = h.W('payment', 1.52);   // кисть у края карточки tp − .2; переворот f с tp − .15 за .4 (ребро в tp + .05)
    return { replace: ['foley', 'shake', 'props'], cues: [
      { t: tp - .2, snd: 'finger.tap', gain: -8, what: 'пальцы Дженсена на краю расписки', vis: 'formula' },
      { t: tp - .15, snd: 'tag.flip', what: 'расписка «OWED» переворачивается — «SHARES IN NVIDIA»', vis: 'formula' },
      { t: tp + .25, snd: 'paper.place', gain: -8, what: 'карточка ложится обратной стороной', vis: 'formula' },
    ] }; } },
  { m: K('2|and it kept Nvidia alive.'), f: (s, h) => { const ta = h.W('alive', .82);   // lampK(ta − .06, .12, flicker) и lampK(ta + .22)
    return { replace: ['foley', 'shake'], cues: [
      { t: ta - .06, snd: 'switch.click', gain: -4, pan: -.4, what: 'загорается первая лампа', vis: 'formula' },
      { t: ta - .06, snd: 'lamp.on', gain: -6, pan: -.4, what: 'лампа 1 мигает и разгорается', vis: 'formula' },
      { t: ta + .22, snd: 'switch.click', gain: -5, pan: .4, what: 'загорается вторая лампа', vis: 'formula' },
      { t: ta + .22, snd: 'lamp.on', gain: -7, pan: .4, what: 'лампа 2 разгорается', vis: 'formula' },
    ] }; } },
  { m: K('2|ENGINEER: How long have we got?'), f: (s, h) => { const t30 = h.W('Thirty', 1.11);   // указка у календаря с t30 − .1; удары gauss в t30, t30 + .22, t30 + .44
    return { replace: ['foley', 'props'], cues: [t30, t30 + .22, t30 + .44].filter(t => t < s.dur - .03).map((t, k) => ({ t, snd: 'box.tap', gain: -3 - k * 2, what: `указка стучит по «30 DAYS LEFT» (${k + 1})`, vis: 'formula' })) }; } },
  { m: K('2|In two thousand six,'), f: (s, h) => { const ta = Math.max(.2, h.W('six', 1.03) - .4);   // T.year 1993 → 2006, tearAt max(.2, t6 − .4)
    return { replace: ['foley', 'props'], drop: ['paper.place', 'page.turn', 'page.tear'], cues: [
      { t: ta, snd: 'page.tear', what: 'листок «1993» срывается', vis: 'formula' },
      { t: ta + .18, snd: 'paper.flap', gain: -10, what: 'листок улетает', vis: 'formula' },
    ] }; } },
  { m: K('2|he spent a fortune on something gamers would never'), f: (s, h) => { const tf = h.W('fortune', .48), tn = h.W('never', 2.12);   // тачка наклоняется с tf − .2 за .4; деньги сыплются pour = (t − tf)/1.1; геймеры walk с tn − .5 (+.25) за 1.6
    return { replace: ['foley', 'shake', 'props'], cues: [
      { t: tf - .2, snd: 'metal.clunk', gain: -6, what: 'Дженсен опрокидывает тачку', vis: 'formula' },
      { t: tf, snd: 'cash.pour', align: 'span', dur: 1.1, gain: -4, what: 'купюры дугой сыплются в коробку CUDA (ближайшее к «денежному дождю»)', vis: 'formula' },
      { t: tf + .1, snd: 'paper.flap', gain: -6, what: 'купюры шелестят в полёте', vis: 'formula' },
      { t: tn - .5, snd: 'steps', align: 'span', dur: Math.min(1.6, s.dur - tn + .5), gain: -16, what: 'геймеры проходят за окном, не глядя', vis: 'formula' },
    ] }; } },
  { m: K('2|CFO: Three years. Still flat.'), f: (s, h) => { const tf = h.W('flat', 1.82);   // кончик указки u = (t − tf + .1)/.7 по доске
    return { replace: ['foley', 'shake', 'props'], cues: [
      { t: tf - .1, snd: 'wood.knock', gain: -10, what: 'указка касается доски', vis: 'formula' },
      { t: tf - .1, snd: 'paper.slide', align: 'span', dur: Math.min(.7, s.dur - tf + .1), gain: -8, what: 'указка ведёт по плоской линии «CUDA REVENUE»', vis: 'formula' },
    ] }; } },
  { m: K('2|JENSEN: Then leave it out of the forecast.'), f: (s, h) => { const grab = h.W('forecast', 1) - .15;   // кисть у папки в grab (с grab − .4), лист в его руке с grab, к себе до grab + .35
    return { replace: ['foley', 'shake', 'props'], cues: [
      { t: grab - .4, snd: 'cloth.rustle', gain: -10, what: 'Дженсен тянется к папке финдиректора', vis: 'formula' },
      { t: grab, snd: 'page.tear', what: 'вырывает лист «FORECAST» из папки', vis: 'formula' },
      { t: grab + .3, snd: 'paper.handle', gain: -8, what: 'держит лист у себя', vis: 'formula' },
    ] }; } },
  { m: K('2|Keep it in the company.'), f: (s, h) => { const tc = h.W('company', .68), drop = tc - .45;   // лист падает с drop за .25; крышка inOutCubic с tc − .2 за .35; рука уходит tc + .15 … tc + .5
    return { replace: ['foley', 'shake', 'props'], cues: [
      { t: Math.max(0, drop), snd: 'paper.flap', gain: -6, what: 'лист «FORECAST» падает в коробку', vis: 'formula' },
      { t: Math.max(0, drop) + .25, snd: 'paper.place', gain: -8, what: 'лист ложится на дно', vis: 'formula' },
      { t: tc + .15, snd: 'box.lid', gain: 2, what: 'Дженсен закрывает крышку коробки CUDA', vis: 'formula' },
    ] }; } },
  { m: K('2|In twenty twelve, a team in Toronto'), f: (s, h) => { const tt = h.W('Toronto', 1.72);   // «CAT? DOG?» outBack с .3 за .4; кулак вверх с tt − .3
    return { replace: ['foley', 'shake', 'props'], cues: [
      { t: .3, snd: 'ui.pop', gain: -4, what: 'на экране появляются «CAT?» и «DOG?»', vis: 'formula' },
      { t: tt - .3, snd: 'cloth.rustle', gain: -6, what: 'один из команды вскидывает кулак', vis: 'formula' },
      { t: tt - .1, snd: 'crowd.react', gain: -14, duck: -8, what: 'зал оживляется', vis: 'formula' },
    ] }; } },
  { m: K('2|on two Nvidia gaming cards.'), f: (s, h) => { const t2 = h.W('two', .52), tc = h.W('cards', 1.7);   // подскок карт sin(π(t − t2 + .05 − i·.08)/.25) — встают в t2 + .2 (+.08); медаль toss t0 tc − .4, dur .38, отскок
    return { replace: ['foley', 'shake', 'props'], cues: [
      { t: 0, snd: 'motor.hum', align: 'span', dur: s.dur, gain: -14, what: 'вентиляторы карт крутятся', vis: 'formula' },
      { t: t2 + .2, snd: 'metal.clunk', gain: -8, pan: -.35, what: 'левая карта подпрыгивает на подиуме', vis: 'formula' },
      { t: t2 + .28, snd: 'metal.clunk', gain: -10, pan: .35, what: 'правая карта подпрыгивает', vis: 'formula' },
      { t: tc - .02, snd: 'metal.clunk', gain: 0, what: 'медаль «1» падает на карты', vis: 'formula' },
      { t: tc, snd: 'glint', gain: -4, what: 'медаль вспыхивает', vis: 'formula' },
    ] }; } },
  { m: K('2|Every AI lab on Earth noticed.'), f: (s, h) => { const te = h.W('Every', 0);   // SANTA CLARA t0 .02; 14 булавок te + .05 + i·.05; пунктиры te + .3 + i·.05 … te + .9 + i·.05
    return { replace: ['foley', 'props'], drop: ['pin.pop', 'map.route'], cues: [
      { t: .02, snd: 'pin.pop', what: 'булавка «SANTA CLARA»', vis: 'formula' },
      ...[0, 4, 8, 12].map((i, k) => ({ t: te + .05 + i * .05, snd: 'pin.pop', gain: -4 - k, pan: [-.6, -.3, .3, .6][k], what: `булавки лабораторий загораются (${i + 1}–${i + 4})`, vis: 'formula' })),
      { t: te + .3, snd: 'map.route', align: 'span', dur: Math.min(1.25, s.dur - te - .3), gain: -2, what: '14 пунктиров тянутся к Санта-Кларе', vis: 'formula' },
    ] }; } },
  { m: K('2|Today, analysts say roughly eight'), f: (s, h) => { const tE = h.EV(1, h.W('eight', 2.04)), on = k => .15 + k * Math.max(.1, (tE - .12 - .15) / 7);   // scenes/racks: ряд k загорается в onAt(k) = .15 + k·(tE − .27)/7 (LIT 8), дожим в tE
    return { replace: ['foley'], cues: [
      ...[0, 2, 4, 6].map((k, i) => ({ t: on(k), snd: 'switch.click', gain: -10 - i, what: `ряды стоек ${k + 1}–${k + 2} загораются зелёным`, vis: 'formula' })),
      { t: on(0), snd: 'rack.hum', align: 'span', dur: Math.max(.4, s.dur - on(0)), gain: -8, what: 'стойки гудят, нарастая по мере загорания', vis: 'formula' },
      { t: tE, snd: 'rack.on', what: 'на «eight» восемь рядов вспыхивают разом', vis: 'formula' },
    ] }; } },
  { m: K('2|Every year CUDA lost money,'), f: (s, h) => { const tm = h.W('money', 1.06);   // монеты i: t0 = tm − .5 + i·.07, падают .45, пропадают в щели ≈ t0 + .43 → tm − .07 … tm + .98; «−$» outBack с tm
    return { replace: ['foley', 'props'], drop: ['coins.pour', 'stack.drop'], cues: [
      { t: tm - .07, snd: 'coins.pour', align: 'span', dur: Math.min(1.05, s.dur - tm + .07), what: 'монеты сыплются в щель коробки CUDA', vis: 'formula' },
      { t: tm, snd: 'hit.red', gain: -6, what: 'над щелью — красное «−$»', vis: 'formula' },
    ] }; } },
  { m: K('2|cutting it was the sensible call.'), f: (s, h) => { const ts = h.W('sensible', .76);   // ножницы к ленте ts − .35 … ts + .05; open .25 → .55 в ts, смыкание sin(3π·(t − ts)/.6) — минимум в ts + .3
    return { replace: ['foley', 'shake', 'props'], cues: [
      { t: ts - .35, snd: 'cloth.rustle', gain: -8, what: 'финдиректор подносит ножницы к ленте', vis: 'formula' },
      { t: ts, snd: 'clip.snap', gain: -8, what: 'лезвия раскрываются вокруг ленты (ближайшее к «ножницам»)', vis: 'formula' },
      { t: ts + .3, snd: 'scissors.snip', gain: -4, what: 'ножницы щёлкают у ленты', vis: 'formula' },
    ] }; } },
  { m: K("2|Only one man wouldn't make it."), f: (s, h) => { const tw = h.W("wouldn't", .8);   // ладонь на лезвиях в tw (с tw − .35); ножницы сомкнуты с tw + .15, уходят к Дженсену за .45
    return { replace: ['foley', 'shake', 'props'], cues: [
      { t: tw, snd: 'photo.pat', what: 'ладонь Дженсена накрывает лезвия', vis: 'formula' },
      { t: tw + .15, snd: 'scissors.snip', gain: -8, what: 'ножницы смыкаются в его кисти', vis: 'formula' },
      { t: tw + .15, snd: 'cloth.rustle', gain: -8, what: 'забирает ножницы к себе', vis: 'formula' },
    ] }; } },
];
