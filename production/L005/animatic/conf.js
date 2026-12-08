// conf.js: данные шаблонов аниматика L005 (копия L004) — СОБИРАЮТСЯ АВТОМАТИЧЕСКИ из колонки «событие» шотлиста (timing.json), как в L003.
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
  // L005: пока пусто (финал)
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
  // L005: счётчик унций и падение цены — счёт от прежнего значения («шаблон счётчик унций от 20,000,000», «шаблон цифра от $21.62»)
  const fm = s.framing.match(/ от (\S+)$/), prev = fm ? fm[1] : null;
  const from = !plain ? undefined : prev != null ? prev : FIN.on ? x.q : x.q.replace(/\d[\d.,]*/, '0');   // FIX_1: счётчик от прежнего значения и в финальном режиме
  if (!plain || (prev != null && prev === x.q)) return { to: x.q, from: x.q, hold: true, land: Math.max(.1, x.t), sub: c.map(y => y.q).join(' · ') || (b[1] ? b[1].q : '') };   // счётчик стоит на прежнем значении
  return { to: x.q, ...(from && (FIN.on || from !== x.q) ? { from } : {}), land: Math.max(.1, x.t), sub: c.map(y => y.q).join(' · ') || (b[1] ? b[1].q : '') };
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
    lines, highlight: hi, strike, hlAt: hlT, hlStep: step, size: 46, ...(st ? { stamp: own ? '' : st.q, stampAt: st.t, ...(own ? { stampOwn: st.q, seed: 7 } : st.q.length > 10 ? { stampX: .56, stampScale: .62 } : {}) } : {}) });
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
  const b = all.filter(x => x !== st).slice(0, 3), panes = b.map(x => ({ paper: true, text: x.q, lit: x.t }));   // FIX_1: надписи окон с первого кадра, на слове — подсветка
  while (panes.length < 2) panes.push({ paper: true, text: '' });
  return { panes, tag: s.framing.replace(/^шаблон сплит\s*/, ''), ...(st ? { stamp: { text: st.q, at: st.t } } : {}) };
});
// ---------- T-map (L005): США/Мексика/Бермуды — карта движка (noirMap); Ливия, Швейцария, Англия, весь мир — глобус ядра (globe: true) ----------
const GEO = { 'NEW YORK': [-74.0, 40.7], 'WESTCHESTER': [-73.8, 41.1], 'EAST TEXAS': [-94.9, 32.3], 'TEXAS': [-96.8, 32.8], 'MEXICO': [-99.1, 19.4], 'BERMUDA': [-64.8, 32.3],
  'LIBYA': [21.9, 27.6], 'SARIR': [23.0, 27.6], 'SWITZERLAND': [8.2, 46.8], 'ENGLAND': [-1.5, 52.5], 'ILFORD': [0.08, 51.56], 'DALLAS': [-96.8, 32.8] };
const pinAt = q => { const k = Object.keys(GEO).find(k => q.toUpperCase().startsWith(k)); return k ? GEO[k] : null; };
export const MAPS = auto((d, s) => {
  const f = s.framing, b = body(s), t0 = s.ev && s.ev[0] ? s.ev[0].t : d * .4;
  const pins = b.filter(x => pinAt(x.q)).map((x, i) => ({ id: 'p' + i, label: x.q, at: pinAt(x.q), t0: x.t }));
  if (/глобус/.test(f)) {   // глобус ядра: центр, булавки, маршруты
    if (/серебро/.test(f)) return { globe: true, center: [-20, 25], dots: t0, pins: [], label: b[0] ? b[0].q : '' };
    if (/Техас → Ливия/.test(f)) return { globe: true, center: [-30, 30], pins: [{ label: 'TEXAS', at: GEO.TEXAS, t0: .05 }, ...pins], routes: [{ from: GEO.TEXAS, to: GEO.LIBYA, t0: Math.max(.05, t0 - .5), t1: t0 }] };
    if (/Африка/.test(f)) return { globe: true, center: [15, 15], pins };
    if (/США → Швейцария/.test(f)) return { globe: true, center: [-30, 35], pins: [{ label: 'NEW YORK', at: GEO['NEW YORK'], t0: .05 }, { label: 'SWITZERLAND', at: GEO.SWITZERLAND, t0 }], routes: [{ from: GEO['NEW YORK'], to: GEO.SWITZERLAND, t0: .1, t1: t0, plane: true }] };
    if (/↔ Техас/.test(f)) return { globe: true, center: [-45, 38], pins: [{ label: 'TEXAS', at: GEO.TEXAS, t0: .05 }, { label: 'ENGLAND', at: GEO.ENGLAND, t0: .05 }], routes: [{ from: GEO.TEXAS, to: GEO.ENGLAND, t0: Math.max(.05, t0 - .6), t1: t0 }] };
    if (/Англия/.test(f)) return { globe: true, center: [-5, 45], pins };
    return { globe: true, center: [0, 30], pins };
  }
  // FIX_1: все карты — глобус ядра крупно (R — масштаб: побережье читается, подпись в безопасной зоне), карта движка (подписи у кромки) не используется
  if (/Нью-Йорк/.test(f)) return { globe: true, center: [-76, 39], R: 1500, pins: pins.length ? pins : [{ label: 'NEW YORK', at: GEO['NEW YORK'], t0 }] };
  if (/Техас/.test(f)) return { globe: true, center: [-96, 33], R: 1400, pins: [{ label: b.length ? b[0].q : 'EAST TEXAS', at: GEO['EAST TEXAS'], t0: b.length ? b[0].t : t0 }] };
  if (/Мексика/.test(f)) return { globe: true, center: [-100, 26], R: 1100, pins };
  if (/Бермуды/.test(f)) return { globe: true, center: [-80, 31], R: 1000, pins: [{ label: 'DALLAS', at: GEO.DALLAS, t0: .05 }, { label: b[0] ? b[0].q : 'BERMUDA', at: GEO.BERMUDA, t0 }],
    routes: [{ from: GEO.DALLAS, to: GEO.BERMUDA, t0: Math.max(.05, t0 - .5), t1: t0 }] };
  return { globe: true, center: [-97, 37], R: 700, pins };
});
export const XPOSTS = {};
// ---------- T-phone (L005): график серебра на телефоне 2025–26, уведомления, кнопки BUY/SELL приложения 2021 ----------
export const PHONES = auto((d, s) => { const b = body(s), t0 = b[0] ? b[0].t : d * .4, lab = b[0] ? b[0].q : '';
  if (/график серебра/.test(s.framing)) return { header: 'SILVER · XAG/USD', feed: 0, chart: { pts: [[0, .3], [.3, .28], [.6, .4], [.8, .48], [1, .78]], line: .5, at: t0, tag: lab } };
  if (/уведомление|MARGIN/.test(s.framing)) return { header: 'SILVER · XAG/USD', feed: 0, banner: { text: lab, at: t0 }, chart: { pts: [[0, .3], [.55, .9], [.7, .5], [1, .45]], at: .02 } };
  if (/кнопка BUY/.test(s.framing)) return { header: 'TRADING APP · GME', feed: 1, button: { label: 'BUY', at: t0 }, stamp: { text: 'BLOCKED', at: t0 + .05 } };
  if (/кнопка SELL/.test(s.framing)) return { header: 'TRADING APP · GME', feed: 1, button: { label: 'SELL ✓', at: t0 } };
  return { header: 'SILVER', feed: 3, ...(b[0] ? { banner: { text: b[0].q, at: t0 } } : {}) }; });
// ---------- T-scale (L005): весы по колонке «план» — металл / обещания (гл. 7, 14), залог: слиток / деньги (гл. 9), прочие — «слева «…»», «справа «…»».
//   Правая чаша встаёт/падает на слове события (последнее событие со своим словом)
export const SCALES = auto((d, s) => {
  const b = body(s), f = s.framing, hit = s.ev && s.ev.length ? s.ev[s.ev.length - 1].t : d * .5, q = i => (b[i] ? b[i].q : '');
  const heavy = /падает|перевес|валится|проваливается|опускается/.test(s.event);
  if (/металл \/ обещания|обещания \/ металл/.test(f)) {
    if (/\(обещания\)/.test(f)) return { left: { label: 'REAL METAL', w: 1, r: 165, size: 46 }, right: { label: q(0) || 'PROMISES', w: 1.6, r: 160, size: 44, at: hit } };
    if (/перевес|финал/.test(f)) return { left: { label: 'REAL METAL', w: 1, r: 165, size: 46 }, right: { label: /финал/.test(f) ? 'PROMISES' : q(0), w: 5, r: 175, size: 44, at: .02 }, slam: true };
    return { left: { label: q(0) || 'REAL METAL', w: 1, r: 165, size: 46 }, right: { label: '', w: 1, r: 120 } };
  }
  if (/весы залог/.test(f)) {
    if (/\(слиток\)/.test(f)) return { left: { label: q(0) || 'SILVER · PLEDGE', w: 1, r: 165, size: 46 }, right: { label: '', w: 1, r: 120 } };
    if (/\(деньги\)/.test(f)) return { left: { label: 'SILVER · PLEDGE', w: 1, r: 165, size: 46 }, right: { label: q(0) || 'CASH', w: 1, r: 165, size: 44, at: hit } };
    return { left: { label: 'SILVER · PLEDGE', w: 1, r: 110 }, right: { label: 'CASH', w: 3, r: 165, size: 44, at: hit } };   // худеет: слиток легче, деньги перевешивают
  }
  const L0 = b[0] || { q: '' }, R0 = b[b.length - 1] || { q: '' };
  const rr = q => (q.length > 14 ? 215 : 170);   // FIX_1: длинная подпись — шар крупнее (подпись читается)
  return { left: { label: L0.q, w: /взлетает/.test(s.event) ? 3 : 1, r: rr(L0.q), size: 46 }, right: { label: b.length > 1 ? R0.q : '', w: heavy ? 4 : /взлетает/.test(s.event) ? .3 : 1, r: rr(R0.q), size: 44, at: .02 }, slam: heavy };   // FIX_1: груз в чаше с первого кадра (не падает из-за верхней кромки)
});
// ---------- T-chart (L005): СКВОЗНОЙ график цены серебра — форма по скобкам в колонке «план» («график серебра (…)»); участки рисуются к своим
// словам; «столбики (…)» — вещь события над растущим столбиком; GME — график акции GameStop 2021. Форма — не котировки.
const SILVER = {
  'хук: взлёт': [[0, .1], [.3, .12], [.55, .22], [.8, .56], [1, .92]],
  'толчок': [[0, .2], [.45, .22], [.6, .64], [1, .7]],
  '$2 → $7': [[0, .1], [.35, .14], [.7, .3], [1, .42]],
  '$7 → $4': [[0, .42], [.35, .44], [.5, .1], [1, .14]],
  'старт $6': [[0, .1], [.5, .11], [1, .12]],
  '$6': [[0, .1], [.5, .11], [1, .14]],
  '$34': [[0, .12], [.35, .24], [.7, .4], [1, .7]],
  '$6 → $50, ×8': [[0, .1], [.3, .2], [.55, .4], [.8, .7], [1, .95]],
  'пик $50': [[0, .1], [.4, .3], [.7, .7], [.85, .95], [1, .82]],
  'спуск с $50': [[0, .95], [.25, .9], [.55, .72], [1, .5]],
  'падение': [[0, .72], [.45, .7], [.6, .36], [1, .32]],
  '$21.62 → $10.80': [[0, .46], [.45, .45], [.55, .12], [1, .1]],
  'плато': [[0, .3], [.08, .92], [.16, .3], [.5, .16], [.8, .3], [1, .42]],
  'обвал': [[0, .3], [.45, .62], [.7, .95], [.76, .58], [1, .52]],
  'взлёт': [[0, .08], [.55, .12], [.75, .5], [.85, .95], [1, .7]],
  'сравнение': [[0, .2], [.08, .45], [.14, .2], [.78, .22], [.9, .95], [1, .4]],
};
const kindOf = f => { const m = f.match(/\(([^)]+)\)/); if (m && SILVER[m[1]]) return m[1]; if (/1980–2025/.test(f)) return 'плато'; if (/2026 \(обвал/.test(f)) return 'обвал';
  if (/GME/.test(f)) return 'взлёт'; if (/1980 ↔ 2026/.test(f)) return 'сравнение'; return null; };
export const CHARTS = auto((d, s) => {
  const b = body(s), kind = /график/.test(s.framing) ? kindOf(s.framing) : null;
  const first = (s.ev && s.ev.length) ? s.ev[0].t : d * .55, title = /GME/.test(s.framing) ? 'GME · 2021' : /график серебра/.test(s.framing) ? 'SILVER $ / OZ' : '';
  if (!kind) {   // столбики: вещь события — табличка на её слове
    const g = b[0] || { q: '', t: first }, at = Math.max(.15, g.t), down = /вниз|оседает/.test(s.event);
    if (/лимит/.test(s.framing)) return { title: '', bars: { items: [{ v: .12 }, { v: .76, v0: .1, at }], tag: { text: g.q, i: 1, at } } };
    if (/\$121/.test(s.framing)) return { title: '', bars: { items: [{ v: .38 }, { v: .76, v0: .2, at }], tag: { text: g.q, i: 1, at } } };
    if (down) { const t2 = s.ev && s.ev.length ? s.ev[s.ev.length - 1].t : at; return { title: '', bars: { items: [{ v: .74 }, { v: .16, v0: .74, at: t2 }], tag: { text: g.q, i: 0, at: .05 } } }; }
    return { title: '', bars: { items: [{ v: .3 }, { v: .76, v0: .25, at }, { v: .26 }], tag: { text: g.q, i: 1, at } } };
  }
  const pts = SILVER[kind].map(([u, v]) => [u, .04 + v * .78]), n = pts.length - 1;   // запас сверху под табличку
  let seg;
  if (/^(старт \$6|\$6|сравнение|плато)$/.test(kind)) seg = pts.slice(1).map(() => [0, .02]);                     // линия целиком с первого кадра
  else { const key = Math.max(.3, Math.min(d - .3, first));
    let brk = pts.findIndex((p, i) => i > 0 && Math.abs(p[1] - pts[i - 1][1]) > .25); if (brk < 0) brk = n;
    seg = pts.slice(1).map((_, i) => i < brk - 1 ? [key * .9 * i / Math.max(1, brk - 1), key * .9 * (i + 1) / Math.max(1, brk - 1)]
      : i === brk - 1 ? [key - .05, key + .3] : [Math.min(d - .2, key + .3 + (i - brk) * .25), Math.min(d - .05, key + .55 + (i - brk) * .25)]); }
  const hi = pts.reduce((a, p, i) => (p[1] > pts[a][1] ? i : a), 0), lo = pts.reduce((a, p, i) => (p[1] < pts[a][1] ? i : a), 0);
  const own = p => (s.ev || []).some(e => e.p === p);
  const tags = b.filter(x => x.kind === 'thing').slice(0, 2).map(x => ({ text: x.q, i: /−|▼|\$4\b|\$10/.test(x.q) ? lo : /\$50|RECORD|\$34|×8|1980/.test(x.q) ? hi : n, at: Math.max(.2, own(x.p) ? x.t : Math.min(d - .5, first + .4)) }));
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
