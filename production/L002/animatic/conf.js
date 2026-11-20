// conf.js: данные шаблонов аниматика L002 по номерам планов (цифры, документы, доски, сплиты, карты, посты, телефон, весы,
// график, календарь, подписи). Карточки (T-card) и титры (T-title) берутся прямо из шотлиста (timing.json) — здесь их нет.
// Каждая запись — функция (d, s, t) -> опции шаблона: d — длина плана (с), s — план из timing.json, t — время в плане
// (для того, что появляется на слове). Время слова: ev(s, p) — часть p колонки «событие» (make_timing), wt(s, 'word') — слово голоса.
// Текст на шаблонах — дословно из колонки «событие» шотлиста (то, что в «» и в КАПСЕ). Чего там нет — не пишем:
// строки без текста — вымаранные плашки [[…]], фото без подписи — силуэты. Полный текст постов X (в событии только ударная строка) —
// из [SCENE] script.md и raw/research/2026-11-19-l002-factcheck.md, дословно.
import words from './words.json';

const WD = words.words;
const nrm = x => String(x).toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9$-]+/g, '');
// время части p колонки «событие» (с от начала плана); нет — fb
export const ev = (s, p, fb = .3) => { const e = (s.ev || []).find(e => e.p === p); return e ? e.t : fb; };
// время k-го вхождения слова w внутри плана (по words.json — шкала фильма); нет — fb
export const wt = (s, w, k = 0, fb = null) => {
  const key = nrm(w); let c = 0;
  for (const x of WD) { if (x.s < s.start - .05 || x.s >= s.end) continue; const q = nrm(x.w); if (q === key || q.startsWith(key)) { if (c++ === k) return Math.max(0, x.s - s.start); } }
  return fb ?? s.dur * .5;
};
const on = (t, at, x) => (t >= at ? x : null);           // элемент появляется на слове
const R = n => '[[' + 'x'.repeat(n) + ']]';              // вымаранная строка (текста нет в шотлисте)
const redacted = [R(30), R(26), R(32), R(18)];
const S1 = { org: 'ANTHROPIC, PBC', title: 'FORM S-1' };  // проспект Anthropic (#7 «ANTHROPIC, PBC — FORM S-1»)
const doc = o => ({ title: '', org: '', fields: [], lines: [], highlight: [], stamp: null, slideIn: .01, hlAt: 99, hlStep: .2, ...o });

// ---------- T-number: land — время, когда число встаёт (на слове); from — с чего досчитывает; stages — два удара подряд ----------
export const NUMBERS = {
  8: (d, s) => ({ from: '$0', to: '$81 BILLION', land: ev(s, 0) }),
  67: (d, s) => ({ to: '6 MONTHS', label: 'PAUSE', land: ev(s, 1) }),                         // песочные часы — не нарисованы (см. отчёт)
  84: (d, s) => ({ from: '0', to: '100,000 CHIPS', land: ev(s, 0) }),
  93: (d, s) => ({ from: '$0', to: '$97.4 BILLION', sub: "OFFER FOR OPENAI'S NONPROFIT · FEB 2025", land: ev(s, 0) }),
  152: (d, s) => ({ from: '$0', to: '$500 MILLION', land: ev(s, 0) }),
  165: (d, s) => ({ to: '25 YEARS', land: wt(s, 'twenty-five') }),
  173: (d, s) => ({ sub: 'BY OUR MATH, FROM THE FILING', stages: [
    { from: '$1.3 BILLION', to: '~$37 BILLION', land: ev(s, 1) },
    { from: '~$37 BILLION', to: '~$50 BILLION', land: wt(s, 'fifty') }] }),
  186: (d, s) => ({ from: '0', to: '35+ TURBINES', sub: 'COUNT BY AN ENVIRONMENTAL GROUP', land: ev(s, 0) }),
  201: (d, s) => ({ custom: 'bill', land: ev(s, 0) }),                                       // счёт-лента без надписей (в событии нет текста)
  203: (d, s) => ({ custom: 'meter', land: ev(s, 1) }),                                      // счётчик + пружинка (в событии нет текста)
  209: (d, s) => ({ from: '$0', to: '~$32 BILLION RAISED', land: ev(s, 0) }),
  214: (d, s) => ({ to: '< $1 BILLION / YEAR', label: 'GROK', sub: 'ANALYSTS VIA FORTUNE, MAY 2026', land: ev(s, 0) }),
  225: (d, s) => ({ from: '$0', to: '~$250 BILLION', sub: 'VALUATION, AS REPORTED BY BLOOMBERG', land: ev(s, 0) }),
  249: (d, s) => ({ from: '$0', to: '$1.25 BILLION / MONTH', land: ev(s, 0) }),
  279: (d, s) => ({ to: 'UP TO $120.5 BILLION', land: ev(s, 0) }),                            // «THROUGH 2029» — вещью на слове (событие)
  282: (d, s) => ({ stages: [{ to: 'REVENUE ×10', land: ev(s, 0) }, { to: '+$431 MILLION — FIRST PROFIT', land: ev(s, 1) }] }),
  285: (d, s) => ({ to: 'CUSTOMER B (UNNAMED) ≈ 1/3 OF REVENUE', land: ev(s, 1) }),          // круг выручки — не нарисован
  293: (d, s) => ({ from: '$0', to: '~$26B EACH AT THE OPEN', land: ev(s, 0) }),
  312: (d, s) => ({ to: '+10 GIGAWATTS?', land: ev(s, 0) }),                                  // штамп NOT CONFIRMED… — вещью (событие)
  331: (d, s) => ({ from: '$0', to: '~$900.9 BILLION', label: 'COMPUTE COMMITMENTS', land: ev(s, 0) }),
  339: (d, s) => ({ to: "90 DAYS' NOTICE", land: Math.max(.15, ev(s, 0)) }),                 // «AFTER EARLY 2027» — вещью; обратный отсчёт не нарисован
};

// ---------- T-doc (документ на столе): lines — строки, [[…]] — вымарано; stamp — только короткие (длинные идут штампом-вещью) ----------
const wrapL = (str, n = 34) => { const out = []; let ln = ''; for (const w of str.split(' ')) { if (ln && (ln + ' ' + w).length > n) { out.push(ln); ln = w; } else ln = ln ? ln + ' ' + w : w; } if (ln) out.push(ln); return out; };
export const DOCS = {
  7: () => doc({ ...S1 }),                                                                   // «MAKER OF CLAUDE» печатается на слове (вещь)
  9: (d, s) => doc({ ...S1, lines: ['SpaceX.AI LLC … up to $120.5 billion', 'PAYEE: SPACEX'], highlight: [0, 1], hlAt: .3, hlStep: ev(s, 2, d * .8) - .3 }),
  41: () => doc({ lines: redacted, highlight: [] }),                                         // письма веером: один лист; штамп — вещью
  66: (d, s, t) => doc({ lines: ['PAUSE GIANT AI EXPERIMENTS', 'MARCH 2023', '', R(28), R(24)], sign: t >= ev(s, 1) ? 'Elon Musk' : '' }),
  98: () => doc({ org: 'OPENAI BOARD', lines: [R(28), R(22), '', '✓   ✓   ✓   ✓   ✓   ✓'], highlight: [3], hlAt: .05 }),
  105: (d, s) => doc({ org: 'KYLIE ROBISON — REPORTER', lines: redacted, highlight: [2], hlAt: ev(s, 1) }),
  113: (d, s) => doc({ org: 'THE INFORMATION (REPORTED)', lines: wrapL("xAI trained its coding models on Claude's outputs for months"), highlight: [0, 1], hlAt: ev(s, 1), hlStep: .15 }),
  166: (d, s) => doc({ lines: redacted, highlight: [1, 2], hlAt: ev(s, 1), hlStep: .2 }),
  168: (d, s, t) => doc({ lines: [R(26), R(20), t >= ev(s, 1) ? '~$1.3 BILLION' : ''], highlight: [2], hlAt: ev(s, 1) }),
  177: () => doc({ lines: redacted }),                                                       // «AFFIRMED — JUNE 2026» — штампом-вещью
  191: (d, s) => doc({ lines: redacted, stamp: 'PENDING', stampAt: ev(s, 0) }),
  210: (d, s, t) => doc({ org: "MUSK'S AI BUSINESS INCL. X", lines: ['OPERATING LOSS 2025', t >= ev(s, 1) ? '−$6.4 BILLION' : ''], highlight: [1], hlAt: ev(s, 1) }),
  219: (d, s) => doc({ org: 'JULY 2025', lines: ['"MECHAHITLER"'], highlight: [0], hlAt: .4, stamp: 'DELETED', stampAt: ev(s, 1) }),
  247: (d, s) => doc({ lines: ['CLOUD SERVICES AGREEMENT', 'MAY 3, 2026', '', R(28), R(22)], highlight: [0], hlAt: ev(s, 1) }),
  264: (d, s) => doc({ org: 'REUTERS', lines: [R(26), "SPACEX'S IDEA", R(20)], highlight: [1], hlAt: ev(s, 1) }),
  266: (d, s) => doc({ org: 'FORTUNE (REPORTED)', lines: wrapL('RIGHT TO RECLAIM IF ITS AI HARMS HUMANITY'), highlight: [0, 1], hlAt: ev(s, 1), hlStep: .15 }),
  275: () => doc({ lines: redacted }),                                                       // ноутбук не нарисован; штамп ACQUIRED — вещью
  278: (d, s, t) => doc({ org: S1.org, title: t >= ev(s, 0) ? 'COMPUTE' : 'FORM S-1', lines: t >= ev(s, 0) ? redacted : [] }),
  280: (d, s, t) => doc({ ...S1, lines: t >= ev(s, 0) ? wrapL('≈ $3.1 BILLION A MONTH — ONCE ALL CAPACITY ARRIVES') : [], highlight: [0, 1], hlAt: ev(s, 0) + .1, hlStep: .2 }),
  297: (d, s) => doc({ lines: redacted, stamp: 'NO VOTE', stampAt: ev(s, 0) }),
  302: (d, s, t) => doc({ title: t >= ev(s, 0) ? 'RENT RECEIPT' : '', lines: t >= ev(s, 0) ? [R(24), R(18)] : [] }),
  330: (d, s) => doc({ ...S1, lines: [R(30), R(26), R(32), R(22), R(28)], highlight: [4], hlAt: ev(s, 0) }),
};

// ---------- T-board: доска; предмет появляется на слове (on) ----------
const photo = (id, x, y, title = '', o = {}) => ({ id, kind: 'photo', x, y, w: 300, h: 340, rot: (x % 7 - 3) * .012, title, ...o });
const label = (id, x, y, title, o = {}) => ({ id, kind: 'label', x, y, w: Math.max(240, title.length * 30 + 60), h: 84, rot: (y % 5 - 2) * .015, title, ...o });
const note = (id, x, y, title, lines = [], o = {}) => ({ id, kind: 'note', x, y, w: 380, h: 220, rot: (x % 5 - 2) * .02, title, lines, ...o });
const items = arr => arr.filter(Boolean);
// рисунки внутри «фото» доски (без текста): окно чат-бота, стойка, счётчик
const drawChat = (tQ = 0) => (ctx, w, h, t) => { ctx.fillStyle = '#1a2032'; ctx.fillRect(0, 0, w, h); ctx.fillStyle = '#2b3348'; ctx.fillRect(10, 10, w - 20, 30);
  const k = Math.max(0, Math.min(1, (t - tQ) / .8)); ctx.fillStyle = '#d9cfb6'; ctx.fillRect(20, h - 60, (w - 40) * k, 22); ctx.fillStyle = '#3b5d8f'; ctx.fillRect(w * .35, 60, w * .55, 40); };
const drawRack = tOn => (ctx, w, h, t) => { ctx.fillStyle = '#0c0f16'; ctx.fillRect(w * .2, 6, w * .6, h - 12);
  for (let i = 0; i < 9; i++) { ctx.fillStyle = '#1c2230'; ctx.fillRect(w * .24, 14 + i * (h - 28) / 9, w * .52, (h - 28) / 9 - 6); ctx.fillStyle = t >= tOn ? (i % 3 ? '#5dff9a' : '#c8ffd8') : '#24302a'; ctx.fillRect(w * .68, 22 + i * (h - 28) / 9, 8, 8); } };
const drawMeter = tOn => (ctx, w, h, t) => { const cx = w / 2, cy = h * .55, r = w * .36; ctx.fillStyle = '#e8dbbb'; ctx.beginPath(); ctx.arc(cx, cy, r, 0, 6.283); ctx.fill();
  ctx.strokeStyle = '#231a14'; ctx.lineWidth = 4; ctx.stroke(); const a = t < tOn ? -2.2 : -2.2 + (t - tOn) * (3 + (t - tOn) * 4);
  ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(a) * r * .85, cy + Math.sin(a) * r * .85); ctx.strokeStyle = '#c8312b'; ctx.lineWidth = 5; ctx.stroke(); };
// четыре фото (#290, #294, #299): одна доска, предметы добавляются по планам
const FOUR = (t, s, add) => items([
  photo('p1', 420, 330, 'DARIO · DANIELA'), photo('p2', 820, 330), photo('p3', 1220, 330), photo('p4', 1560, 640, add.musk ? 'MUSK' : ''), ...(add.more || [])]);
export const BOARDS = {
  24: (d, s, t) => ({ items: items([photo('a', 420, 360), photo('b', 1500, 360), photo('c', 960, 760), on(t, ev(s, 0), photo('grok', 960, 330, 'GROK')), on(t, ev(s, 0), label('tag', 1180, 520, '$$$', { color: '#e9d27a' }))]),
    strings: [{ from: 'a', to: 'grok', t0: ev(s, 0) + .1, t1: ev(s, 0) + .5 }, { from: 'b', to: 'grok', t0: ev(s, 0) + .2, t1: ev(s, 0) + .6 }, { from: 'c', to: 'grok', t0: ev(s, 0) + .3, t1: ev(s, 0) + .7 }], focus: [960, 420] }),
  40: (d, s, t) => ({ items: items([label('yr', 960, 200, '2017–2018', { color: '#e9d27a' }), photo('a', 520, 560), photo('b', 1400, 560), on(t, ev(s, 1), label('ceo', 960, 640, 'CEO?'))]),
    strings: [{ from: 'yr', to: 'a', t0: .05, t1: .6 }, { from: 'yr', to: 'b', t0: .2, t1: .8 }], circle: { id: 'ceo', t0: ev(s, 1) + .2, dur: .5, pad: 26 } }),
  42: (d, s, t) => ({ items: items([label('v', 600, 220, "OPENAI'S VERSION", { color: '#e9d27a' }), on(t, ev(s, 1), note('mc', 560, 640, 'MAJORITY CONTROL')), on(t, ev(s, 2), label('ceo', 1320, 560, 'CEO'))]),
    strings: [{ from: 'v', to: 'mc', t0: ev(s, 1), t1: ev(s, 1) + .4 }, { from: 'mc', to: 'ceo', t0: ev(s, 2), t1: ev(s, 2) + .4 }], focus: [900, 480] }),
  44: (d, s, t) => ({ items: items([label('v', 1320, 220, "MUSK'S VERSION", { color: '#e9d27a' }), on(t, ev(s, 1), note('ms', 1260, 620, 'MISLED'))]),
    strings: [{ from: 'v', to: 'ms', t0: ev(s, 1), t1: ev(s, 1) + .4 }], circle: { id: 'ms', t0: ev(s, 1) + .5, dur: .5, pad: 24 } }),
  134: (d, s, t) => ({ items: items([on(t, ev(s, 0), label('a', 480, 420, 'BIAS?')), on(t, wt(s, 'revenge'), label('b', 960, 620, 'REVENGE?')), on(t, wt(s, 'both'), label('c', 1440, 420, 'BOTH?', { color: '#e9d27a' }))]),
    strings: [{ from: 'a', to: 'b', t0: wt(s, 'revenge'), t1: wt(s, 'revenge') + .3 }, { from: 'b', to: 'c', t0: wt(s, 'both'), t1: wt(s, 'both') + .3 }], focus: [960, 520] }),
  146: (d, s, t) => ({ items: items([photo('a', 520, 450), photo('b', 1400, 450), on(t, ev(s, 0), label('w', 960, 700, 'WHO PAYS?', { color: '#e9d27a' }))]), circle: { id: 'w', t0: ev(s, 0) + .25, dur: .45, pad: 24 } }),
  198: (d, s, t) => ({ items: items([photo('chat', 860, 520, '', { w: 520, h: 420, draw: drawChat(0) }), on(t, ev(s, 1), label('usd', 1300, 380, '$', { color: '#e9d27a', w: 140 }))]), focus: [960, 500] }),
  200: (d, s, t) => ({ items: [photo('q', 420, 520, '', { w: 400, h: 340, draw: drawChat(0) }), photo('rack', 960, 520, '', { w: 300, h: 420, draw: drawRack(ev(s, 1)) }), photo('m', 1500, 520, '', { w: 340, h: 340, draw: drawMeter(ev(s, 2)) })],
    strings: [{ from: 'q', to: 'rack', t0: ev(s, 1) - .3, t1: ev(s, 1) }, { from: 'rack', to: 'm', t0: ev(s, 2) - .3, t1: ev(s, 2) }] }),
  284: (d, s, t) => ({ items: items([on(t, ev(s, 0), label('a', 640, 460, 'ANTHROPIC')), on(t, wt(s, 'google'), label('g', 1300, 600, 'GOOGLE'))]),
    strings: [{ from: 'a', to: 'g', t0: wt(s, 'google'), t1: wt(s, 'google') + .35 }], focus: [960, 520] }),
  292: (d, s, t) => ({ items: FOUR(t, s, {}).map(i => (i.id === 'p1' && t < ev(s, 0) ? { ...i, title: '' } : i)), circle: { id: 'p1', t0: ev(s, 0) + .2, dur: .5, pad: 24 } }),
  296: (d, s, t) => ({ items: FOUR(t, s, { more: [on(t, wt(s, 'amazon'), label('am', 820, 640, 'AMAZON')), on(t, wt(s, 'google'), label('go', 1220, 640, 'GOOGLE')), on(t, ev(s, 1), note('pc', 1020, 860, '~30%'))] }),
    circle: { id: 'pc', t0: ev(s, 1) + .2, dur: .5, pad: 20 }, focus: [1020, 640] }),
  301: (d, s, t) => ({ items: FOUR(t, s, { musk: t >= ev(s, 0), more: [label('am', 820, 640, 'AMAZON'), label('go', 1220, 640, 'GOOGLE'), note('pc', 1020, 860, '~30%')] }), circle: { id: 'p4', t0: ev(s, 0) + .2, dur: .5, pad: 24 } }),
  332: (d, s, t) => { const g = wt(s, 'google'), a = wt(s, 'amazon'), m = wt(s, 'microsoft'), x = wt(s, 'musk');
    return { items: items([note('c', 960, 540, '~$900.9 BILLION'), on(t, g, label('g', 600, 320, 'GOOGLE')), on(t, a, label('a', 1340, 320, 'AMAZON')), on(t, m, label('m', 600, 760, 'MICROSOFT')), on(t, x, label('x', 1340, 760, 'SPACEX', { color: '#e9d27a' }))]),
      strings: [{ from: 'c', to: 'g', t0: g, t1: g + .3 }, { from: 'c', to: 'a', t0: a, t1: a + .3 }, { from: 'c', to: 'm', t0: m, t1: m + .3 }, { from: 'c', to: 'x', t0: x, t1: x + .3 }], circle: { id: 'x', t0: x + .3, dur: .5, pad: 24 }, focus: [960, 540] }; },
};

// ---------- T-split: окна слева направо; { plate, c, who, text, paper, lit } — плейт и центр кадрирования, табличка героя,
// надпись в окне, paper — лист бумаги с надписью вместо плейта, lit — окно загорается в это время ----------
const MUSK = { plate: 'bg_starbase_office', c: [.32, .55], who: 'MUSK' }, AMODEI = { plate: 'bg_anthropic_office', c: [.5, .55], who: 'DARIO' };
export const SPLITS = {
  60: () => ({ panes: [{ plate: 'bg_openai_2015_office', c: [.5, .55], who: 'MUSK (2018, exits)' }, { plate: 'bg_openai_2020_night', c: [.55, .6], who: 'DARIO (2020, exits)' }], tag: 'TWO DOORS SLAM' }),
  62: () => ({ panes: [{ plate: 'bg_openai_2015_office', c: [.5, .55], who: 'MUSK' }, { plate: 'bg_openai_2020_night', c: [.55, .6], who: 'DARIO' }], tag: 'THE CRACK HEALS' }),
  68: () => ({ panes: [{ paper: true, text: 'PAUSE' }, { paper: true, text: '' }], tag: 'LETTER | REGISTRATION' }),
  95: () => ({ panes: [{ ...MUSK, who: 'MUSK (phone)' }, { plate: 'bg_altman_window', c: [.55, .5], who: 'ALTMAN' }], tag: 'THE CALL' }),
  123: () => ({ panes: [MUSK, AMODEI], tag: 'FACE TO FACE' }),
  135: () => ({ panes: [{ plate: 'bg_anthropic_office', c: [.5, .5] }, { plate: 'bg_openai_2020_night', c: [.5, .5] }, { plate: 'bg_xai_office_night', c: [.5, .5] }, { plate: 'bg_meeting_room', c: [.5, .5] }], tag: 'FOUR LABS' }),
  161: () => ({ panes: [{ who: 'CUSTOMER (phone)' }, { who: 'CLERK (headset)' }], tag: 'PLEASE HOLD' }),
  163: (d, s, t) => ({ panes: [{ who: 'CUSTOMER (phone)' }, { who: t < ev(s, 0) + .3 ? 'CLERK (takes off headset)' : '' }], tag: 'PLEASE HOLD' }),
  199: () => ({ panes: [{ paper: true, text: 'BUILD' }, { paper: true, text: 'RUN' }], tag: 'BUILD | RUN' }),
  237: () => ({ panes: [{ paper: true, text: 'MACHINE · NOT ENOUGH CUSTOMERS' }, { paper: true, text: 'CUSTOMERS · NOT ENOUGH MACHINE' }], tag: 'TWO SIDES' }),
  255: (d, s, t) => ({ panes: [{ paper: true, text: t >= ev(s, 1) ? 'RENT' : 'COST' }, { plate: 'bg_anthropic_office', c: [.5, .5] }], tag: 'TWO SIDES' }),
  257: () => ({ panes: [{ ...MUSK, who: 'MUSK (nods)' }, { ...AMODEI, who: 'DARIO (nods)' }], tag: 'BOTH SIDES NOD' }),
  325: () => ({ panes: [{ ...MUSK, who: 'MUSK (keys)' }, { ...AMODEI, who: 'DARIO (Claude window)' }], tag: 'THE TRADE' }),
  327: (d, s) => ({ panes: [MUSK, { ...AMODEI, lit: ev(s, 0) }], tag: 'ONE SIDE BUILT THE AI' }),
};

// ---------- T-map ----------
const BAH = [-77.35, 25.05];
export const MAPS = {
  157: (d, s) => { const m = ev(s, 1); return { view: { c: [-82, 30], span: 34 }, focus: BAH, labels: [{ text: 'BAHAMAS', at: [-75.6, 23.6], size: 30 }],
    pins: [{ id: 'ftx', label: 'FTX', at: BAH, t0: .1 }],
    routes: [[-90, 38], [-80, 40], [-97, 31], [-84, 34], [-86, 41]].map((p, i) => ({ from: p, to: BAH, t0: m + i * .08, t1: m + .6 + i * .08, bend: .15 * (i % 2 ? 1 : -1), arrow: true })) }; },
  159: (d, s) => { const g = ev(s, 0); return { view: { c: [-82, 30], span: 34 }, focus: BAH, labels: [{ text: 'BAHAMAS', at: [-75.6, 23.6], size: 30 }],
    pins: [{ id: 'ftx', label: 'FTX', at: BAH, t0: 0 }], routes: [{ from: [-77.6, 25.3], to: BAH, t0: g - .2, t1: g, stop: .99 }] }; },
  190: (d, s) => ({ view: { c: [-89.6, 35], span: 7 }, focus: [-90, 35],
    labels: [{ text: 'TENNESSEE', at: [-88.6, 35.8], size: 34 }, { text: 'MISSISSIPPI', at: [-89.4, 34.2], size: 34 }],
    routes: [{ from: [-91.5, 35], to: [-87.5, 35], t0: .05, t1: .6, bend: 0, color: '#ec5844' }],
    pins: [{ id: 'sh', label: 'SOUTHAVEN', at: [-90.0, 34.97], t0: ev(s, 1), side: -1, dy: 30 }] }),
};

// ---------- T-xpost: пост X печатается сам; marks — подстрока загорается на слове ----------
const P_FEB12 = 'Your AI hates Whites & Asians, especially Chinese, heterosexuals and men. This is misanthropic and evil. Fix it.';
const EVIL = 'This is misanthropic and evil. Fix it.';
export const XPOSTS = {
  13: (d, s) => ({ date: 'FEB 12, 2026', text: P_FEB12, doneBy: Math.max(1, ev(s, 2) - .5), marks: [{ str: EVIL, at: ev(s, 2), kind: 'red' }] }),
  116: (d, s) => ({ date: 'JAN 15, 2026', text: 'It was a helpful motivator that they cut us off and not good for their karma.', doneBy: Math.max(.8, ev(s, 1) - .3),
    marks: [{ str: 'motivator', at: ev(s, 1), kind: 'hi' }, { str: 'karma', at: ev(s, 2), kind: 'hi' }] }),
  129: () => ({ date: 'FEB 12, 2026', text: P_FEB12, at: .05, cps: 32, cursor: true }),
  131: () => ({ date: 'FEB 12, 2026', text: P_FEB12, at: -20, focus: EVIL }),
  138: (d, s) => ({ date: 'FEB 27, 2026', text: 'Anthropic hates Western Civilization.', doneBy: Math.max(.8, ev(s, 1) - .4), marks: [{ str: 'Anthropic hates Western Civilization.', at: ev(s, 1), kind: 'hi' }] }),
  229: (d, s) => ({ date: 'NOV 1, 2026', text: 'The cost of serving Grok Bot was unsustainably high relative to revenue.', doneBy: Math.max(1, ev(s, 1) - .4),
    marks: [{ str: 'unsustainably high relative to revenue', at: ev(s, 1), kind: 'hi' }] }),
  242: (d, s) => ({ date: 'MAY 2026', text: 'Everyone I met was highly competent and cared a great deal about doing the right thing… No one set off my evil detector',
    doneBy: Math.max(1, ev(s, 0) - .3), marks: [{ str: 'highly competent', at: ev(s, 0), kind: 'hi' }, { str: 'No one set off my evil detector', at: ev(s, 1), kind: 'hi' }] }),
  265: (d, s) => ({ date: 'MAY 2026', text: 'if compute gets super tight… we might need it back.', doneBy: Math.max(.8, ev(s, 1) - .4), marks: [{ str: 'we might need it back', at: ev(s, 1), kind: 'hi' }] }),
  268: (d, s) => ({ date: 'JUL 9, 2026', text: 'I was clearly wrong about Anthropic. They are obviously currently the leader in AI.', at: -20,
    marks: [{ str: 'I was clearly wrong about Anthropic', at: ev(s, 1), kind: 'hi' }] }),
};

// ---------- T-phone ----------
export const PHONES = {
  77: (d, s) => ({ header: 'FEED', feed: 3, insert: { label: 'GROK', at: ev(s, 1) }, banner: { text: 'OWNER: E. MUSK', at: ev(s, 2) } }),
  79: (d, s) => ({ header: 'GROK', bubbles: [{ from: 'GROK', text: 'Your subscription renewed.', at: 0 }], banner: { text: 'SUBSCRIPTION RENEWED ✓', at: ev(s, 1) } }),
  160: (d, s) => ({ header: 'FTX', button: { label: 'WITHDRAW', at: ev(s, 0) }, spinner: { at: ev(s, 0) + .1 } }),
  162: () => ({ header: 'FTX', button: { label: 'WITHDRAW', at: -5 }, spinner: { at: -5 } }),
  220: (d, s) => ({ header: '', image: { blur: true }, stamp: { text: 'FAKE', at: ev(s, 1) } }),
  228: (d, s) => ({ header: 'GROK', bar: { from: 1, to: .5, at: ev(s, 0) } }),
};

// ---------- T-scale: весы; правый груз падает на слове ----------
export const SCALES = {
  36: (d, s) => ({ left: { label: 'GOOGLE', w: 10, r: 170 }, right: { label: 'OpenAI', w: 1, r: 80, at: ev(s, 1) } }),
  171: (d, s) => ({ left: { label: '$500M', w: 1, r: 110 }, right: { label: '$1.3B', w: 2.6, r: 160, at: ev(s, 0) } }),
  215: (d, s) => ({ left: { label: 'GROK: < $1B', w: 1, r: 120 }, right: { label: 'CLAUDE: $40B+ A YEAR (RUN-RATE)', w: 40, r: 210, size: 40, at: ev(s, 0) } }),
};
// ---------- T-chart, T-year ----------
export const CHARTS = { 281: (d, s) => ({ at: ev(s, 1) }) };
export const YEARS = {
  33: (d, s) => ({ pages: ['2014', '2015'], tearAt: [ev(s, 0)] }),
  72: (d, s) => ({ pages: ['NOV 2023'], dropAt: ev(s, 0) }),
};

// подписи в нижней трети при первом появлении реального человека: [имя, роль, доля d | null — на слове из колонки «событие»]
// (шаблон пишет имя и роль заглавными)
export const LOWER = {
  10: [['Elon Musk', 'SpaceX, xAI', .02]],
  35: [['Sam Altman', 'OpenAI co-founder', null]],
  51: [['Dario Amodei', '', null]],
  52: [['Daniela Amodei', '', null]],
  150: [['Sam Bankman-Fried', 'Founder, FTX', null]],
  175: [['Sam Bankman-Fried', 'Serving 25 years', null]],
  194: [['Jensen Huang', 'Nvidia co-founder', null]],
  320: [['Sam Altman', 'CEO, OpenAI', null]],
};
// подпись места/даты (пишмашинка в углу) — встаёт на слове своей части события
export const YEAR = {
  1: 'NEW YORK · NOV 19, 2026', 26: 'MEMPHIS, TN', 29: 'MIT · 2014', 39: 'MUSK TESTIMONY, 2026', 57: 'SAN FRANCISCO · 2021',
  73: 'GROK — NOV 2023 · "a rebellious streak"', 83: 'MEMPHIS, TN', 103: 'xAI · JANUARY 2026', 125: 'FEB 12, 2026', 149: 'BAHAMAS · APRIL 2022',
  158: 'NOV 2022', 183: 'MEMPHIS, TN', 189: 'NAACP v. xAI — SOUTHAVEN, APRIL 2026', 234: 'SAN FRANCISCO', 240: 'MAY 2026', 267: 'JULY 2026',
  290: 'NOV 19', 309: 'DEALBOOK SUMMIT · NOV 18', 316: 'BUSINESS TV · NOV 19',
};

// оформленные переходы на входе в план: white — засвет перед титром, flash — вспышка, zoom — наезд-удар, whip — вип со смазом
export const TRANS = {
  16: 'white', 28: 'white', 102: 'white', 148: 'white', 182: 'white', 239: 'white', 289: 'white',
  17: 'zoom', 342: 'zoom',
};
