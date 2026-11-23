// conf.js: данные шаблонов аниматика L003 — СОБИРАЮТСЯ АВТОМАТИЧЕСКИ из колонки «событие» шотлиста (timing.json), без ручных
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
export const NUMBERS = auto((d, s) => {
  const b = body(s), c = caps(s), x = b[0] || { q: '?', t: d * .5 };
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
  return doc({ head: /письм|конверт/.test(s.framing + s.event) ? 'letter' : /иск|суд/.test(s.event) ? 'court' : 'report', org: head ? head.q : '', title: '',
    lines, highlight: hi, strike, hlAt: hlT, hlStep: step, size: 46, ...(st ? { stamp: st.q, stampAt: st.t, ...(st.q.length > 16 ? { stampX: .56, stampScale: .66 } : {}) } : {}) });
});
// ---------- T-board ----------
const photo = (id, x, y, title = '', o = {}) => ({ id, kind: 'photo', x, y, w: 300, h: 340, rot: (x % 7 - 3) * .012, title, ...o });
const note = (id, x, y, title, o = {}) => ({ id, kind: 'note', x, y, w: 420, h: 200, rot: (x % 5 - 2) * .02, title, lines: [], ...o });
export const BOARDS = auto((d, s, t) => {
  const b = body(s), n = b.length, items = [{ ...photo('j', 300, 400, 'JENSEN HUANG') }];
  b.forEach((x, i) => { const X = n === 1 ? 1100 : 700 + i * (1000 / Math.max(1, n - 1)), Y = i % 2 ? 720 : 420;
    const it = /фото|силуэт/.test(parts(s)[x.p]) && !/карточк|под ним/.test(parts(s)[x.p].split('«')[0].slice(-30)) ? photo('b' + i, X, Y, x.q) : note('b' + i, X, Y, x.q);
    items.push(on(t, x.t, it)); });
  return { items: items.filter(Boolean), strings: b.map((x, i) => ({ from: 'j', to: 'b' + i, t0: x.t + .1, t1: x.t + .5 })), focus: [960, 520] };
});
// ---------- T-split: окна по вещам события, каждое появляется на своём слове ----------
export const SPLITS = auto((d, s, t) => {
  const b = body(s).slice(0, 3), panes = b.map(x => ({ paper: true, text: t >= x.t ? x.q : '', lit: x.t }));
  while (panes.length < 2) panes.push({ paper: true, text: '' });
  return { panes, tag: s.framing.replace(/^шаблон сплит\s*/, '') };
});
// ---------- T-map ----------
const CA = [-121.95, 37.35], TOKYO = [139.7, 35.7], SG = [103.8, 1.35], CN = [116.4, 39.9];
export const MAPS = auto((d, s) => {
  const t0 = (s.ev && s.ev[0] ? s.ev[0].t : d * .5);
  if (/Япони/.test(s.framing + s.event)) return { view: 'pacific', focus: [190, 36], labels: [{ text: 'USA', at: [-100, 40], size: 30 }, { text: 'JAPAN', at: [138, 38], size: 30 }],
    pins: [{ id: 'ca', label: 'SANTA CLARA', at: CA, t0: .05 }, { id: 'tk', label: 'TOKYO', at: TOKYO, t0 }], routes: [{ from: CA, to: TOKYO, t0: .1, t1: t0, bend: .12, plane: true, arrow: true }] };
  if (/Сингапур/.test(s.framing + s.event)) return { view: { c: [110, 18], span: 42 }, focus: SG, labels: [{ text: 'CHINA', at: [108, 32], size: 34 }, { text: 'SINGAPORE', at: [103.8, -2.5], size: 28 }],
    pins: [{ id: 'sg', label: 'SINGAPORE', at: SG, t0: .05 }], routes: [{ from: SG, to: CN, t0, t1: t0 + .8, bend: .2, arrow: true }] };
  const labs = [[-122.4, 37.8], [-122.3, 47.6], [-74, 40.7], [-79.4, 43.7], [-0.1, 51.5], [2.35, 48.85], [13.4, 52.5], [34.8, 32.1], [116.4, 39.9], [139.7, 35.7], [126.98, 37.57], [77.2, 28.6]];
  return { view: { c: [10, 25], span: 330 }, focus: [10, 25], pins: [{ id: 'ca', label: 'SANTA CLARA', at: CA, t0: .05 }, ...labs.map((a, i) => ({ id: 'l' + i, label: '', at: a, t0: t0 + i * .05 }))],
    routes: labs.map((a, i) => ({ from: a, to: CA, t0: t0 + .3 + i * .05, t1: t0 + .9 + i * .05, bend: .15 * (i % 2 ? 1 : -1), arrow: true })) };
});
// ---------- T-xpost (Truth Social; цитаты — дословно из script.md / факт-чека) ----------
export const XPOSTS = auto((d, s) => {
  const date = (body(s).find(x => /NOV|DEC/.test(x.q)) || {}).q || '';
  const t1 = s.ev && s.ev.length ? s.ev[s.ev.length - 1].t : d * .6;
  if (/Legend/.test(s.event)) return { date, text: 'TIM COOK of Apple. A Legend replaces a Legend!', doneBy: Math.max(.8, t1 - .3), marks: [{ str: 'A Legend replaces a Legend!', at: t1, kind: 'hi' }] };
  return { date, text: 'I hope the Board of Nvidia rehires Jensen Huang.', doneBy: Math.max(.8, t1 - .3), marks: [{ str: 'rehires Jensen Huang', at: t1, kind: 'hi' }] };
});
// ---------- T-phone ----------
export const PHONES = auto((d, s) => { const b = body(s); return { header: 'TRUTH SOCIAL', feed: 3, ...(b[0] ? { banner: { text: b[0].q, at: b[0].t } } : {}) }; });
// ---------- T-scale ----------
export const SCALES = auto((d, s) => {
  const b = body(s).filter(x => !/WEEKS/.test(x.q)), L0 = b[0] || { q: '' }, R0 = b[b.length - 1] || { q: '', t: d * .5 };
  return { left: { label: L0.q, w: 3, r: 150 }, right: { label: R0.q, w: 1, r: 120, size: 34, at: R0.t } };
});
// ---------- T-chart: линия пересекает ноль на ударном слове; падение / рост по глаголу события ----------
export const CHARTS = auto((d, s) => {
  const b = body(s), e0 = s.event.split(';')[0];
  const fall = /пада|вниз|рушит|выкусыва/.test(s.event) && !/вверх|взмывает|поднима/.test(e0);
  const at = Math.max(.4, (s.ev && s.ev[0] ? s.ev[0].t : d * .55));
  if (!FIN.on) return { at, title: b[0] ? b[0].q : '', ...(fall ? { from: .45, to: -.8 } : { from: -.8, to: .45 }) };
  // финал (FIX_1): цвет по направлению (падение — красное), подпись-событие — у конца линии на своём слове, флажок «дорога-график»
  const flag = /флажк/.test(s.event) && /дорога/.test(s.framing + s.event), tg = b[0] ? { text: b[0].q, at: b[0].t } : null, who = (s.framing.match(/\b(NVDA|HP)\b/) || [])[1] || '';
  if (flag) return { at, from: .05, mid: .2, to: .55, flag: tg, title: '' };
  // FIX_2: ряд от базовой линии (seqChart): каждый участок красится по своему наклону, порядок вверх/вниз — по событию
  const P = parts(s), tOf = re => { const i = P.findIndex(x => re.test(x)); return i < 0 ? null : ev(s, i, null); };
  const UP = /вверх|взмыва|вырастает|поднима|прыгает/, DN = /пада|вниз|рушит|выкусыва|обрыва/;
  const tU = tOf(UP), tD = tOf(DN), tagAt = (q, fb) => { const x = b.find(y => y.q === q); return x ? x.t : fb; };
  if (/столбик/.test(e0 + s.event)) {
    if (/вдвое/.test(s.event)) return { title: who, bars: { items: [{ v: .4 }, { v: .82, v0: .4, at }], tag: tg && { text: tg.text, i: 1, at } } };
    return { title: who, bars: { items: [{ v: .34 }, { v: .42 }, { v: .9, v0: .38, at }, { v: .3 }, { v: .37 }], tag: tg && { text: tg.text, i: 2, at } } };
  }
  if (/провал|dip/.test(s.event) && b.length >= 2) {   // #179: спад, флажок в дне, потом рост
    const e1 = ev(s, 0, d * .25), e2 = ev(s, 1, d * .7);
    return { title: who, seq: { pts: [[0, .5], [.3, .22], [.55, .3], [1, .88]], seg: [[0, e1], [e1, e2], [e2, Math.min(d - .2, e2 + .7)]] }, pin: { text: b[0].q, i: 1, at: e1 }, tags: [{ text: b[1].q, i: 3, at: e2 }] };
  }
  if (tU != null && tD != null && tD > tU) {   // #181: вверх на одном слове, вниз на следующем — ниже уровня подъёма
    return { title: who, seq: { pts: [[0, .4], [.35, .42], [.62, .8], [1, .22]], seg: [[0, tU], [tU, tU + .45], [tD, Math.min(d - .1, tD + .5)]] },
      tags: [{ text: b[0]?.q || '', i: 2, at: tagAt(b[0]?.q, tU) }, { text: b[1]?.q || '', i: 3, at: tagAt(b[1]?.q, tD) }].filter(x => x.text) };
  }
  if (fall) { const tf = Math.max(.25, tD ?? at);
    return { title: who, seq: { pts: [[0, .78], [.55, .78], [1, .14]], seg: [[0, tf], [tf, Math.min(d - .1, tf + .6)]] }, tags: tg ? [{ ...tg, i: 2 }] : [] }; }
  const tr = Math.max(.3, tU ?? at), point = /точка/.test(s.event);
  return { title: who, seq: { pts: point ? [[0, .1], [.45, .2], [.85, .55]] : [[0, .12], [.62, .3], [1, .85]], seg: point ? [[0, tr * .6], [tr * .6, tr]] : [[0, tr], [tr, Math.min(d - .1, tr + .6)]] },
    tags: tg ? [{ ...tg, i: 2, at: Math.max(tg.at, point ? tr : 0) }] : [] };
});
// ---------- T-year: листки из «…» (через «…»/«→»); один — падает на гвоздь, несколько — срываются ----------
export const YEARS = auto((d, s) => {
  const pages = body(s).flatMap(x => x.q.split(/\s*(?:…|→)\s*/)).filter(Boolean), t = s.ev && s.ev.length ? s.ev[s.ev.length - 1].t : d * .4;
  if (pages.length <= 1) return { pages: pages.length ? pages : [''], dropAt: Math.max(.05, Math.min(t, d - .5) - .15) };
  const n = pages.length - 1, step = Math.min(.35, Math.max(.12, (t - .1) / n));
  return { pages, tearAt: pages.slice(0, -1).map((_, i) => Math.max(.08, t - (n - 1 - i) * step - step)) };
});
// ---------- T-wheel, T-arch (новые шаблоны, рисунок — core.js) ----------
const partAt = (s, re, d) => { const P = parts(s), i = P.findIndex(x => re.test(x)); return i < 0 ? null : ev(s, i, d * .5); };
export const WHEELS = auto((d, s) => {
  const e = s.event, o = {};
  if (/фигурки/.test(e)) { o.lit = partAt(s, /фигурки/, d); o.count = o.lit; }
  if (/вспыхивают/.test(e)) o.flash = partAt(s, /вспыхивают/, d);
  if (/руки/.test(e)) o.hands = partAt(s, /руки/, d);
  if (/катится/.test(e)) o.roll = partAt(s, /катится/, d);
  if (/нити/.test(e)) o.threads = partAt(s, /нити/, d);
  if (/ящики/.test(e)) o.boxes = partAt(s, /ящики/, d);
  if (/копилки/.test(e)) o.banks = partAt(s, /копилки/, d);
  if (/YES/.test(e)) { o.signs = [0, 1, 2].map(k => ({ text: 'YES', at: wt(s, 'yes', k, null) })).filter(x => x.at != null && x.at < d);
    const no = wt(s, 'no', 0, null); if (no != null) o.signs.push({ text: 'NO', at: no }); o.signs.sort((a, b) => a.at - b.at); o.spin = wt(s, 'next', 0, null) ?? undefined; }
  if (/вместо башни/.test(e)) o.lit = 99;
  return o;
});
export const ARCHES = auto((d, s) => ({ key: partAt(s, /замковом/, d), shake: partAt(s, /вздрагивает/, d) }));

// ---------- подписи: «подпись «ИМЯ — РОЛЬ»» -> нижняя треть; «подпись «МЕСТО · ДАТА»» -> подпись места (кроме T-number: там подзаголовок) ----------
export const LOWER = {}, YEAR = {}, YEAR_AT = {};
for (const s of timing.shots) {
  if (/^T-(card|title|number)$/.test(s.loc)) continue;
  for (const c of caps(s)) {
    const k = c.q.indexOf(' — ');
    if (k > 0 && !/^[\d"«]/.test(c.q) && !/^—/.test(c.q)) (LOWER[s.n] ||= []).push([c.q.slice(0, k), c.q.slice(k + 3), Math.min(.85, Math.max(.02, c.t / s.dur))]);
    else if (!YEAR[s.n]) { YEAR[s.n] = c.q; YEAR_AT[s.n] = (s.ev || []).some(e => e.p === c.p) && c.t < s.dur - 1.5 ? c.t : 0; }   // FIX_1: подпись места/источника — с 0.3 с
  }
}
// ---------- переходы: засвет перед каждым титром, вип на смене кухни, наезд-удар на входе в 3D ----------
export const TRANS = {};
timing.shots.forEach((s, i) => {
  if (s.loc === 'T-title') TRANS[s.n] = 'white';
  else if (s.loc === 'L17-michelin' && timing.shots[i - 1]?.loc === 'L16-burger') TRANS[s.n] = 'whip';
  else if (s.loc.startsWith('3D-')) TRANS[s.n] = 'zoom';
  else if (/вспышк/.test(s.event) && s.ch === 0) TRANS[s.n] = 'flash';
});
