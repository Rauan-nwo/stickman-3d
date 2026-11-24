// conf.js: данные шаблонов аниматика L004 — СОБИРАЮТСЯ АВТОМАТИЧЕСКИ из колонки «событие» шотлиста (timing.json), как в L003.
// записей по номерам (L002 держал их вручную в 290 строках). Правило то же: текст на шаблоне — дословно из «» колонки «событие»;
// чего там нет — не пишем. Часть события «на «слово» …» встаёт на время своего слова (ev), «подпись «ИМЯ — РОЛЬ»» — подпись
// в нижней трети (LOWER), «подпись «МЕСТО · ДАТА»» — подпись места (YEAR; на T-number — подзаголовок цифры).
// Ручные уточнения — в OVERRIDE ниже (номер плана -> функция поверх авто-данных). Финал (HK.final) пока не начат: FIN.on = false.
import words from './words.json';
import timing from './timing.json';

const WD = words.words;
const nrm = x => String(x).toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9$-]+/g, '');
export const ev = (s, p, fb = .3) => { const e = (s.ev || []).find(e => e.p === p); return e ? e.t : fb; };
export const wt = (s, w, k = 0, fb = null) => {
  const key = nrm(w); let c = 0;
  for (const x of WD) { if (x.s < s.start - .05 || x.s >= s.end) continue; const q = nrm(x.w); if (q === key || q.startsWith(key)) { if (c++ === k) return Math.max(0, x.s - s.start); } }
  return fb ?? s.dur * .5;
};
export const FIN = { on: false };

// ---------- разбор события ----------
const SH = new Map(timing.shots.map(s => [s.n, s]));
const parts = s => s.event.split(/;\s*/);
const trig = x => new Set([...x.matchAll(/на (?:каждое |втором |)«([^»]+)»/g)].map(m => m[1]));
// вещи плана: { q, p, t, cap, kind } — cap: подпись; kind: stamp | hl (подсветка/маркер) | x (вычёркивание) | thing
function things(s) {
  if (s._things) return s._things;
  const P = parts(s), out = [];
  P.forEach((x, i) => {
    const tr = trig(x), t = ev(s, i, null) ?? s.dur * (i + 1) / (P.length + 1);
    for (const m of x.matchAll(/«([^»]+)»/g)) {
      const before = x.slice(0, m.index);
      if ((tr.has(m[1]) && /на (?:каждое |втором |)$/.test(before)) || !/[A-Z0-9$%?★]/.test(m[1])) continue;   // FIX_1: «на «CEO» вычёркивается «CEO»» — второе «CEO» вещь
      out.push({ q: m[1], p: i, t, cap: /подпись\s*$/.test(before.trim()) || /подпись «[^»]*$/.test(x.slice(0, m.index + 1)),
        kind: /штамп|печать/.test(before) ? 'stamp' : /вычёркива/.test(before) ? 'x' : /подсвечива|маркер|обводит/.test(before) ? 'hl' : 'thing' });
    }
  });
  return (s._things = out);
}
const body = s => things(s).filter(x => !x.cap);
const caps = s => things(s).filter(x => x.cap);
const auto = f => new Proxy({}, { get: (_, n) => (SH.has(+n) ? (d, s, t) => f(d, s, t) : undefined), has: (_, n) => SH.has(+n) });
const on = (t, at, x) => (t >= at ? x : null);
const wrapL = (str, n = 30) => { const out = []; let ln = ''; for (const w of str.split(' ')) { if (ln && (ln + ' ' + w).length > n) { out.push(ln); ln = w; } else ln = ln ? ln + ' ' + w : w; } if (ln) out.push(ln); return out; };
const R = n => '[[' + 'x'.repeat(n) + ']]';

// ---------- T-number ----------
// финал (ревью 1 гл. 0–3, S1; FIX_2_core): цифра не стоит готовой с первого кадра — считается от 0 и встаёт ровно на своём слове (удар, вспышка),
//   текст впечатывается на своём слове (как хук гл. 0: ch00.js #7, #11). Ключ — 'глава|начало текста' (номера меняются при перенумерации),
//   w — слово удара (words.json); stages — по частям: «15%» на «for», «$1 BILLION» считается к «billion».
const ON_WORD_K = {
  '2|Apple went on to sell': { w: 'billion' },                                                          // #69  0 → 1 BILLION на «billion»
  '3|The price as much as twenty': { w: 'billion' },                                                    // #88  $0 → $20 BILLION на «billion»
  '3|artificial intelligence': { w: 'artificial' },                                                     // #100 «AI» на «artificial» (первое слово плана)
  '3|Twenty billion dollars': { w: 'billion' },                                                         // #107 $0 → $20 BILLION: счёт на «Twenty», встаёт на «billion»
  '3|for one billion dollars': { stages: [{ to: '15%', w: 'for', tag: 'FOR' }, { to: '$1 BILLION', from: '$0', w: 'billion' }] },   // #115
};
const onWordOf = s => { const k = Object.keys(ON_WORD_K).find(k => { const i = k.indexOf('|'); return +k.slice(0, i) === s.ch && s.text.startsWith(k.slice(i + 1)); }); return k ? ON_WORD_K[k] : null; };
export const NUMBERS = auto((d, s) => {
  const b = body(s), c = caps(s), x = b[0] || { q: '?', t: d * .5 }, ow = FIN.on ? onWordOf(s) : null;
  if (ow) { const sub = c.map(y => y.q).join(' · ') || (b[1] ? b[1].q : '');
    if (ow.stages) return { sub, stages: ow.stages.map(g => ({ to: g.to, ...(g.from ? { from: g.from } : {}), land: wt(s, g.w, 0, x.t), tag: g.tag, onWord: true })) };
    const num = /^[^\dA-Za-z]*[\d.,]+\s*(%|THOUSAND|MILLION|BILLION|TRILLION|[KMBT])?$/i.test(x.q.trim());
    return { to: x.q, ...(num ? { from: x.q.match(/^[^\d]*/)[0] + '0' } : {}), land: wt(s, ow.w, 0, x.t), sub, onWord: true }; }
  const plain = /^[^\dA-Za-z]*[\d.,]+\s*(%|THOUSAND|MILLION|BILLION|TRILLION|[KMBT])?$/i.test(x.q.trim());   // FIX_1: счёт — только число к числу
  // FIX_2: в финале — итог с первого кадра (from = to: никаких промежуточных чисел, удар — на своём слове); счёт с 0 — только в аниматике
  const from = !plain ? undefined : FIN.on ? x.q : x.q.replace(/\d[\d.,]*/, '0');
  return { to: x.q, ...(from && (FIN.on || from !== x.q) ? { from } : {}), land: Math.max(.35, x.t), sub: c.map(y => y.q).join(' · ') || (b[1] ? b[1].q : '') };
});
// ---------- T-doc ----------
const doc = o => ({ title: '', org: '', fields: [], lines: [], highlight: [], stamp: null, slideIn: .01, hlAt: 99, hlStep: .2, ...o });
export const DOCS = auto((d, s) => {
  const b = body(s); const head = b[0] && b[0].kind === 'thing' ? b.shift() : null;
  const st = b.find(x => x.kind === 'stamp'), xs = b.filter(x => x.kind === 'x'), hl = b.filter(x => x !== st && x.kind !== 'x');
  const lines = [], hi = [], strike = []; hl.forEach(x => { wrapL(x.q, 26).forEach(l => { hi.push(lines.length); lines.push(l); }); });
  xs.forEach(x => { strike.push({ i: lines.length, at: x.t }); lines.push(x.q); });   // FIX_1 #54: вычёркивание по словам
  while (lines.length < 4) lines.push(R(18 + lines.length * 4));
  const hlT = hl.length ? hl[0].t : 99, step = hl.length > 1 ? Math.max(.15, (hl[1].t - hl[0].t) / Math.max(1, wrapL(hl[0].q, 26).length)) : .2;
  // финал (ревью 1 #85, FIX_2_core): длинный штамп («AS REPORTED BY THE NYT · OCT 2024») шаблон ужимал в одну строку до ≈ 10 px букв — в финале
  //   штамп рисует core.js docStamp в несколько строк (≈ 45–60 px букв); шаблону — пустой штамп (удар и вздрагивание листа на stampAt остаются)
  const own = FIN.on && st && st.q.length > 22 && s.ch <= 3;   // гл. 4–10 приняты ревью 2 — не трогаем (#290 «ALLEGATIONS · NOT PROVEN» можно так же)
  return doc({ head: /письм|конверт/.test(s.framing + s.event) ? 'letter' : /иск|суд/.test(s.event) ? 'court' : 'report', org: head ? head.q : '', title: FIN.on && /шаблон иск/.test(s.framing) ? 'CLASS ACTION' : '',   // ревью 1 #290: иск — не «ORDER» (решение суда)
    lines, highlight: hi, strike, hlAt: hlT, hlStep: step, size: 46, ...(st ? { stamp: own ? '' : st.q, stampAt: st.t, ...(own ? { stampOwn: st.q, seed: 7 } : st.q.length > 16 ? { stampX: .56, stampScale: .66 } : {}) } : {}) });
});
// ---------- T-board (L004: в центре — фото из события «фото «INTEL»», карточки — на своих словах) ----------
const photo = (id, x, y, title = '', o = {}) => ({ id, kind: 'photo', x, y, w: 300, h: 340, rot: (x % 7 - 3) * .012, title, ...o });
const note = (id, x, y, title, o = {}) => ({ id, kind: 'note', x, y, w: 420, h: 200, rot: (x % 5 - 2) * .02, title, lines: [], ...o });
// финал (ревью 2 Н7, #317): кнопка — на верхней кромке карточки, над текстом (была на строке и протыкала «US GOVERNMENT», «MYSTERY CUSTOMER»);
//   текст ×1.3 (кегль 34 вместо 26), карточка шире; «ИМЯ · ЦИФРА» — две строки (цифра второй строкой), фото крупнее (подпись ×1.25)
const noteFin = (id, x, y, title) => { const [a, ...r] = title.split(' · '); return note(id, x, y, a, { w: 460, size: 34, lines: r.length ? [r.join(' · ')] : [], pin: [0, -18], text: title }); };   // text — вся строка события (core.js: вещь уже на доске, ярлык ядра не дублирует)
const photoFin = (id, x, y, title) => photo(id, x, y, title, { w: 375, h: 425, pin: [0, -8] });
export const BOARDS = auto((d, s, t) => {
  const all = body(s), ci = all.findIndex(x => /фото\s*$/.test(parts(s)[x.p].split('«' + x.q)[0])), c = ci >= 0 ? all[ci] : { q: 'INTEL' }, b = all.filter((_, i) => i !== ci), n = b.length;
  // финал (ревью 1 #317): все карточки в безопасной зоне кадра с наездом (x 240–1680, y 135–945): фото слева от центра, карточки веером справа
  //   (раньше третья карточка «MYSTERY CUSTOMER ?» в x 1450–1870 срезалась правой кромкой, фото — левой)
  const FL = [[[1150, 520]], [[1080, 360], [1080, 720]], [[1010, 330], [1390, 560], [1010, 790]], [[1000, 300], [1400, 380], [1000, 700], [1400, 780]]];
  const items = [FIN.on ? photoFin('j', 500, 520, c.q) : photo('j', 300, 400, c.q)];
  b.forEach((x, i) => { const L = FIN.on && FL[n - 1] ? FL[n - 1][i] : null, X = L ? L[0] : n === 1 ? 1100 : 760 + i * (900 / Math.max(1, n - 1)), Y = L ? L[1] : i % 2 ? 720 : 400;
    items.push(on(t, x.t, (FIN.on ? noteFin : note)('b' + i, X, Y, x.q))); });
  return { items: items.filter(Boolean), strings: b.map((x, i) => ({ from: 'j', to: 'b' + i, t0: x.t + .1, t1: x.t + .5 })), focus: FIN.on ? [960, 540] : [960, 520] };
});
// ---------- T-split: окна по вещам события, каждое появляется на своём слове ----------
export const SPLITS = auto((d, s, t) => {
  // финал (ревью 1 #225): «по обоим окнам штамп «FROZEN»» — штамп поверх всех окон, а не третье окно
  const all = body(s), st = FIN.on && /по (обоим|всем) окнам штамп/.test(s.event) ? all.find(x => x.kind === 'stamp') : null;
  const b = all.filter(x => x !== st).slice(0, 3), panes = b.map(x => ({ paper: true, text: t >= x.t ? x.q : '', lit: x.t }));
  while (panes.length < 2) panes.push({ paper: true, text: '' });
  return { panes, tag: s.framing.replace(/^шаблон сплит\s*/, ''), ...(st ? { stamp: { text: st.q, at: st.t } } : {}) };
});
// ---------- T-map (L004): вид по колонке «план» (карта США / Европа / Тайвань / Китай / Земля с орбиты); булавки — вещи события на своих словах ----------
const GEO = { 'ARIZONA': [-112.1, 33.4], 'OHIO': [-82.9, 40.1], 'GERMANY': [11.6, 52.1], 'POLAND': [17.0, 51.1], 'TAIWAN': [121.0, 24.8],
  'CHINA': [116.4, 39.9], 'USA': [-98, 39] };
export const MAPS = auto((d, s) => {
  const f = s.framing, b = body(s), c = caps(s), t0 = s.ev && s.ev[0] ? s.ev[0].t : d * .4;
  const pins = b.filter(x => GEO[x.q.split(' ')[0]]).map((x, i) => ({ id: 'p' + i, label: x.q, at: GEO[x.q.split(' ')[0]], t0: x.t }));
  if (/США/.test(f)) {
    const oh = /Ohio/i.test(s.spoken), pp = oh ? [{ id: 'az', label: 'ARIZONA', at: GEO.ARIZONA, t0: .02 }, ...pins.filter(p => p.label !== 'ARIZONA')] : pins;
    return { view: { c: [-97, 39], span: 62 }, focus: [-97, 39], highlight: ['usa'], labels: [{ text: 'USA', at: [-100, 47], size: 34 }], pins: pp,
      routes: oh ? [{ from: GEO.ARIZONA, to: GEO.OHIO, t0: Math.max(.05, t0 - .3), t1: t0, bend: .15, arrow: true }] : [] };
  }
  if (/Европ/.test(f)) return { view: { c: [14, 50], span: 32 }, focus: [14, 51], labels: [], pins };
  if (/Тайвань/.test(f)) return { view: { c: [119, 26], span: 40 }, focus: GEO.TAIWAN, labels: [], pins: [{ id: 'tw', label: 'TAIWAN', at: GEO.TAIWAN, t0 }] };
  if (/Китай/.test(f)) { const CN = FIN.on ? [104, 34] : GEO.CHINA;   // финал (ревью 1 #229): булавка в центре материка и кадра (была у верхней кромки — Пекин)
    return { view: FIN.on ? { c: [104, 31], span: 56 } : { c: [110, 32], span: 60 }, focus: CN, labels: [], pins: [{ id: 'cn', label: 'CHINA', at: CN, t0 }],
      routes: [{ from: [-98, 39], to: CN, t0: Math.max(.05, t0 - .4), t1: t0, bend: .2, arrow: true }] }; }
  return { view: { c: [60, 20], span: 330 }, focus: GEO.TAIWAN, labels: [], pins: [{ id: 'tw', label: 'TAIWAN', at: GEO.TAIWAN, t0: .05 }],   // Земля с орбиты
    routes: [{ from: [60, 70], to: GEO.TAIWAN, t0, t1: t0 + .5, bend: .1, arrow: true }] };
});
// ---------- T-xpost (Truth Social, Трамп — немой; цитаты по ресёрчу raw/research/2026-11-24-l004-intel-research.md) ----------
export const XPOSTS = auto((d, s) => {
  const t1 = s.ev && s.ev.length ? s.ev[s.ev.length - 1].t : d * .6;
  if (/Apple/.test(s.framing)) return { date: 'JUNE 2026', text: '… Apple agreed to work with Intel …', doneBy: Math.max(.5, t1 - .3), marks: [{ str: 'Apple agreed to work with Intel', at: t1, kind: 'hi' }] };
  return { date: 'AUG 7, 2025', text: 'The CEO of INTEL is highly CONFLICTED and must resign, immediately.', doneBy: Math.max(.5, t1 - .3), marks: [{ str: 'highly CONFLICTED', at: t1, kind: 'hi' }] };
});
// ---------- T-phone (L004): чат ChatGPT / экран звонка Tesla (Маск — немой аватар) ----------
export const PHONES = auto((d, s) => { const b = body(s), t0 = b[0] ? b[0].t : d * .4;
  // финал (ревью 1 #103, FIX_2_core): текст чата ≈ 12 px — телефон крупнее (×1.45) и ниже: шапка «CHATGPT» в кадре, пузыри ≈ 40+ px
  if (/ChatGPT/.test(s.framing)) return { header: 'CHATGPT', feed: 0, bubbles: [{ text: 'Can you help me?', me: true, at: .1 }, ...(b[1] ? [{ text: b[1].q, at: b[1].t }] : [])], ...(FIN.on ? { s: 1.22, y: 700 } : {}) };
  if (/Tesla/.test(s.framing)) return { header: 'TESLA EARNINGS CALL', feed: 2, ...(b[1] ? { banner: { text: b[1].q, at: b[1].t } } : {}) };
  return { header: 'TRUTH SOCIAL', feed: 3, ...(b[0] ? { banner: { text: b[0].q, at: t0 } } : {}) }; });
// ---------- T-scale ----------
export const SCALES = auto((d, s) => {
  const b = body(s).filter(x => !/WEEKS/.test(x.q)), L0 = b[0] || { q: '' }, R0 = b[b.length - 1] || { q: '', t: d * .5 };
  return { left: { label: L0.q, w: 3, r: 150 }, right: { label: R0.q, w: 1, r: 120, size: 34, at: R0.t } };
});
// ---------- T-chart (L004): СКВОЗНОЙ график акции INTC — форма по скобкам в колонке «план» («график INTC (хук)» …), участки рисуются к своим
// словам; «столбики» в плане — вещь события над растущим столбиком; «кардиограмма» — пульс. Один код для аниматика и финала.
const INTC = {   // [u, v] — доля ширины / высоты; форма, не котировки
  'хук': [[0, .14], [.3, .12], [.48, .2], [.7, .86], [.78, .82], [.84, .3], [1, .24]],
  'весь': [[0, .14], [.3, .12], [.48, .2], [.7, .86], [.78, .82], [.84, .3], [1, .24]],
  'рекорд': [[0, .12], [.35, .16], [.62, .48], [.9, .9]],
  '−26%': [[0, .62], [.55, .6], [.66, .3], [1, .27]],
  'дно': [[0, .22], [.45, .16], [.72, .14], [.86, .34], [1, .3]],
  'ралли': [[0, .14], [.33, .34], [.66, .58], [1, .9]],
  'пик': [[0, .3], [.45, .84], [.62, .9], [1, .56]],
  'обвал': [[0, .86], [.42, .88], [.55, .3], [1, .22]],
  'весь 2024–2026': [[0, .56], [.12, .3], [.3, .18], [.45, .22], [.62, .86], [.74, .82], [.82, .28], [.92, .24], [1, .38]],
  'камбэк': [[0, .24], [.4, .3], [.7, .52], [1, .86]],
  'кардиограмма': [[0, .4], [.12, .4], [.16, .9], [.2, .1], [.24, .45], [.38, .4], [.42, .95], [.46, .05], [.5, .42], [.64, .4], [.7, .98], [.75, .02], [.8, .45], [1, .42]],
};
export const CHARTS = auto((d, s) => {
  const b = body(s), m = s.framing.match(/\(([^)]+)\)/), kind = /кардиограмма/.test(s.framing) ? 'кардиограмма' : m ? m[1] : null;
  const first = (s.ev && s.ev.length) ? s.ev[0].t : d * .55, title = /INTC|кардиограмма/.test(s.framing) ? 'INTC' : /TSMC/.test(s.framing) ? 'TSMC' : '';
  if (!kind || !INTC[kind]) {   // столбики / линия TSMC: вещь события — табличка на её слове
    const g = b[0] || { q: '', t: first }, at = Math.max(.15, g.t);
    if (/TSMC/.test(s.framing)) return { title, seq: { pts: [[0, .2], [.5, .32], [1, .9]], seg: [[0, at * .6], [at * .6, Math.min(d - .1, at + .5)]] }, tags: [{ text: 'TSMC', i: 2, at }] };
    // финал (ревью 1 #65, #72; FIX_2_core): не пустой график до слова — узкий столбик-щепка с подписью с первого кадра, на слове «едва поднимается» (рисует core.js barsFin)
    if (/VOLUME|GUESS/.test(g.q) && FIN.on) return { title: '', bars: { items: [], solo: { v: .1, v0: .03, at, text: g.q, tagAt: .03 } } };
    if (/VOLUME|GUESS/.test(g.q)) return { title: '', bars: { items: [{ v: .08, v0: 0, at }], tag: { text: g.q, i: 0, at } } };
    // финал (ревью 1 #108): «столбик «NVIDIA: ONE MONTH» вырастает выше столбика 2005; на «month» он вспыхивает» — два столбика, первый подписан «2005 PRICE»
    //   (цена 2005 г. из #107 «THE 2005 PRICE»), вспышка на своём слове
    if (FIN.on && /выше столбика 2005/.test(s.event)) return { title: '', bars: { items: [{ v: .42 }, { v: .92, v0: .2, at }], tag: { text: g.q, i: 1, at }, labels: ['2005 PRICE', ''],
      flash: /вспыхивает/.test(s.event) ? { i: 1, at: ev(s, 1, Math.min(d - .4, at + 1.2)) } : null } };
    // финал (ревью 1 #276): «столбик «$15–16B» не дотягивает до черты «~$17B HOPED»» — один столбик красным (слабее ожиданий), пунктир HOPED с подписью
    if (/HOPED|\$15/.test(g.q) && FIN.on) { const hp = b.find(x => /HOPED/.test(x.q)), bar = b.find(x => /\$15/.test(x.q)) || g;
      return { title: 'NEXT QUARTER', bars: { items: [{ v: .6, v0: .3, at }], red: [0], redTag: { text: bar.q, i: 0, at }, line: { v: .76, text: hp ? hp.q : '', at: Math.max(.05, at - .45) } } }; }
    if (/HOPED|\$15/.test(g.q)) return { title: 'NEXT QUARTER', bars: { items: [{ v: .78 }, { v: .62, v0: .2, at }], tag: { text: g.q, i: 1, at } } };
    // финал (ревью 1 #252): «столбик «DEMAND > SUPPLY» перерастает соседний» — два подписанных столбика (третий без смысла — убран)
    if (FIN.on && /^DEMAND/.test(g.q)) return { title: '', bars: { items: [{ v: .88, v0: .36, at }, { v: .5 }], tag: { text: g.q, i: 0, at }, labels: ['DEMAND', 'SUPPLY'] } };
    return { title: '', bars: { items: [{ v: .34 }, { v: .9, v0: .3, at }, { v: .28 }], tag: { text: g.q, i: 1, at } } };
  }
  // финал (ревью 2 #298): кардиограмма ниже (×0.75) — табличка над пиком в свободной полосе под верхом рамки, не поперёк линии и не на «INTC»
  const pts = FIN.on && kind === 'кардиограмма' ? INTC[kind].map(([u, v]) => [u, v * .75]) : INTC[kind], n = pts.length - 1;
  let seg;
  if (kind === 'весь') seg = pts.slice(1).map(() => FIN.on ? [-.04, -.02] : [0, .02]);                          // весь график с первого кадра (финал: целиком уже в кадре 0 — ревью 1 #4: первый кадр t≈0.008 рвал линию на куски)
  else if (kind === 'ралли') { const ups = [0, 1, 2].map(k => wt(s, 'up', k, null)).filter(x => x != null), T3 = ups.length === 3 ? ups : [d * .2, d * .45, d * .7];
    seg = T3.map(x => [x, Math.min(d - .05, x + .35)]); }
  else if (kind === 'кардиограмма' || kind === 'весь 2024–2026') { const a = .05, e = Math.max(.6, Math.min(d - .25, first + 1.6)); seg = pts.slice(1).map((_, i) => [a + i * (e - a) / n, a + (i + 1) * (e - a) / n]); }
  else { const key = Math.max(.3, Math.min(d - .3, first));                                                   // подход до ключевого слова, на нём — перелом
    let brk = pts.findIndex((p, i) => i > 0 && p[1] < pts[i - 1][1] - .3); if (brk < 0) brk = n;               // участок обрыва (или последний)
    seg = pts.slice(1).map((_, i) => i < brk - 1 ? [key * .9 * i / Math.max(1, brk - 1), key * .9 * (i + 1) / Math.max(1, brk - 1)]
      : i === brk - 1 ? [key - .05, key + .3] : [Math.min(d - .2, key + .3 + (i - brk) * .25), Math.min(d - .05, key + .55 + (i - brk) * .25)]); }
  const brkAt = pts.findIndex((p, i) => i > 0 && p[1] < pts[i - 1][1] - .3);
  const lo = pts.reduce((a, p, i) => (p[1] < pts[a][1] ? i : a), 0), hi = pts.reduce((a, p, i) => (p[1] > pts[a][1] ? i : a), 0);
  const own = p => (s.ev || []).some(e => e.p === p);   // табличка без своего слова — сразу за переломом
  // финал (ревью 2 #298, #319): табличка кардиограммы — над вторым пиком (узел 6), «COMEBACK?» — у узла n−1 (у конца лезла на «INTC»)
  // финал (ревью 1 #298): табличка кардиограммы — у конца линии (на пике она упиралась в верх рамки и закрывала «INTC» и сам пик)
  const tags = b.filter(x => x.kind === 'thing').slice(0, 2).map(x => ({ text: x.q, i: /−|▼/.test(x.q) ? (brkAt > 0 ? brkAt : lo) : kind === 'кардиограмма' ? (FIN.on ? 6 : hi) : kind === 'камбэк' && FIN.on ? n - 1 : /RECORD|\$140/.test(x.q) ? hi : n, at: Math.max(.2, own(x.p) ? x.t : Math.min(d - .5, first + .4)) }));
  return { title, seq: { pts, seg }, tags };
});
// ---------- T-year: листки из «…» (через «…»/«→»); один — падает на гвоздь, несколько — срываются ----------
export const YEARS = auto((d, s) => {
  const pages = body(s).flatMap(x => x.q.split(/\s*(?:…|→)\s*/)).filter(Boolean), t = s.ev && s.ev.length ? s.ev[s.ev.length - 1].t : d * .4;
  if (pages.length <= 1) return { pages: pages.length ? pages : [''], dropAt: Math.max(.05, Math.min(t, d - .5) - .15) };
  const n = pages.length - 1, step = Math.min(.35, Math.max(.12, (t - .1) / n));
  return { pages, tearAt: pages.slice(0, -1).map((_, i) => Math.max(.08, t - (n - 1 - i) * step - step)) };
});
// ---------- T-wheel, T-arch — шаблоны L003, в L004 не используются (экспорт оставлен для core.js) ----------
export const WHEELS = {}, ARCHES = {};
// ---------- подписи: «подпись «ИМЯ — РОЛЬ»» -> нижняя треть; «подпись «МЕСТО · ДАТА»» -> подпись места (кроме T-number: там подзаголовок) ----------
export const LOWER = {}, YEAR = {}, YEAR_AT = {};
// финал (ревью 1 L004, #141, #179): LOWER_FIN — доли начала нижних третей: со своим словом — на слове, но допечатана ≥ 1.3 с до склейки; без слова —
//   с 0.3 с (было: доля части события — «PAT GELSI…» не допечатывалась). YEAR_AT_FIN — подпись «на «слово»»: на слове или (если до склейки < 1.5 с)
//   не позже чем за 0.9 с до склейки (было: с первого кадра — «1 GRAIN OF RICE» раньше «rice»). Считается всегда (FIN.on ставится позже загрузки модуля).
export const LOWER_FIN = {}, YEAR_AT_FIN = {};
for (const s of timing.shots) {
  if (/^T-(card|title|number)$/.test(s.loc)) continue;
  for (const c of caps(s)) {
    const k = c.q.indexOf(' — '), own = (s.ev || []).some(e => e.p === c.p);
    if (k > 0 && !/^[\d"«]/.test(c.q) && !/^—/.test(c.q)) { (LOWER[s.n] ||= []).push([c.q.slice(0, k), c.q.slice(k + 3), Math.min(.85, Math.max(.02, c.t / s.dur))]);
      (LOWER_FIN[s.n] ||= []).push((own ? Math.max(.02, Math.min(c.t, s.dur - 1.3)) : Math.min(.3, s.dur * .2)) / s.dur); }
    else if (!YEAR[s.n]) { YEAR[s.n] = c.q; YEAR_AT[s.n] = own && c.t < s.dur - 1.5 ? c.t : 0;   // FIX_1: подпись места/источника — с 0.3 с
      YEAR_AT_FIN[s.n] = !own ? 0 : c.t < s.dur - 1.5 ? c.t : Math.max(.3, Math.min(c.t, s.dur - .9)); }
  }
}
// ---------- переходы (L004): засвет перед каждым титром; BUT-акцент — наезд-удар со смазом на входе в план (метка для звука); вход в 3D — тоже ----------
export const TRANS = {};
timing.shots.forEach((s, i) => {
  if (s.loc === 'T-title') TRANS[s.n] = 'white';
  else if (/BUT-акцент/.test(s.camera)) TRANS[s.n] = 'zoom';
  else if (s.loc.startsWith('3D-')) TRANS[s.n] = 'zoom';
});
