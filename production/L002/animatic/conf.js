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
// финал (ревью 1): core.js ставит FIN.on = true в фильме (HK.final) — записи ниже меняют данные шаблона только в финале,
// аниматик рисуется как был
export const FIN = { on: false };
const on = (t, at, x) => (t >= at ? (x ? { ...x, t0: at } : x) : null);   // элемент появляется на слове (t0 — финал: падает и прикалывается, а не возникает)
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
  152: (d, s) => ({ from: '$0', to: '$500 MILLION', land: ev(s, 0), ...(FIN.on ? { underline: false } : {}) }),   // ревью 3: без черты (рисовалась без руки)
  165: (d, s) => ({ to: '25 YEARS', land: wt(s, 'twenty-five'), ...(FIN.on ? { underline: false, from: '25 YEARS' } : {}) }),   // ревью 3: без черты; финал — «25 YEARS» с первого кадра (from = to)
  // tag — подпись под цифрой в финале (текст закадра: «about thirty-seven billion at the IPO price. Close to fifty at the opening trade»)
  173: (d, s) => ({ sub: 'BY OUR MATH, FROM THE FILING', stages: [
    { from: '$1.3 BILLION', to: '~$37 BILLION', land: ev(s, 1), tag: 'AT IPO PRICE' },
    { from: '~$37 BILLION', to: '~$50 BILLION', land: wt(s, 'fifty'), tag: 'AT OPENING TRADE' }] }),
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
  7: () => doc({ ...S1, head: 'filing' }),                                                                   // «MAKER OF CLAUDE» печатается на слове (вещь)
  9: (d, s) => doc({ ...S1, head: 'filing', lines: ['SpaceX.AI LLC …', 'up to $120.5 billion', '', 'PAYEE: SPACEX'], highlight: [1, 3], hlAt: .3, hlStep: ev(s, 2, d * .8) - .3, size: 46 }),
  41: () => doc({ head: 'letter', org: 'FROM: ELON MUSK', title: 'RE: OPENAI', lines: redacted, highlight: [] }),         // письма веером: один лист; штамп — вещью
  66: (d, s, t) => doc({ head: 'letter', org: 'OPEN LETTER', title: 'PAUSE GIANT AI EXPERIMENTS', lines: ['MARCH 2023', '', R(28), R(24)], sign: t >= ev(s, 1) ? 'Elon Musk' : '' }),
  98: () => doc({ head: 'letter', org: 'OPENAI BOARD', title: 'RESOLUTION', lines: [R(28), R(22), '', '✓   ✓   ✓   ✓   ✓   ✓'], highlight: [3], hlAt: .05 }),
  105: (d, s) => doc({ head: 'report', org: 'KYLIE ROBISON — REPORTER', title: 'NOTES', lines: redacted, highlight: [2], hlAt: ev(s, 1) }),
  113: (d, s) => doc({ head: 'report', org: 'THE INFORMATION', title: '(REPORTED)', lines: wrapL("xAI trained its coding models on Claude's outputs for months", 24), highlight: [0, 1, 2], hlAt: ev(s, 1), hlStep: .15, size: 46 }),
  166: (d, s) => doc({ head: 'court', org: 'U.S. BANKRUPTCY COURT', title: 'ORDER', lines: redacted, highlight: [1, 2], hlAt: ev(s, 1), hlStep: .2 }),
  168: (d, s, t) => doc({ head: 'contract', title: 'SCHEDULE OF ASSETS', lines: [R(26), R(20), t >= ev(s, 1) ? '~$1.3 BILLION' : ''], highlight: [2], hlAt: ev(s, 1), size: 46 }),
  177: () => doc({ head: 'court', org: 'U.S. COURT OF APPEALS', title: 'OPINION', lines: redacted }),                  // «AFFIRMED — JUNE 2026» — штампом-вещью
  191: (d, s) => doc({ head: 'court', title: 'COMPLAINT', org: 'NAACP v. xAI', lines: redacted, stamp: 'PENDING', stampAt: ev(s, 0), stampY: .6 }),
  210: (d, s, t) => doc({ head: 'report', org: "MUSK'S AI BUSINESS", title: 'INCL. X', lines: ['OPERATING LOSS 2025', '', t >= ev(s, 1) ? '−$6.4 BILLION' : ''], highlight: [2], hlAt: ev(s, 1), size: 54 }),
  219: (d, s) => doc({ head: 'report', org: 'GROK POST', title: 'JULY 2025', lines: ['"MECHAHITLER"'], highlight: [0], hlAt: .4, stamp: 'DELETED', stampAt: ev(s, 1), stampY: .45, size: 60 }),
  247: (d, s) => doc({ head: 'contract', title: 'CLOUD SERVICES AGREEMENT', org: 'MAY 3, 2026', lines: [R(28), R(22), R(26)], highlight: [], hlAt: ev(s, 1) }),
  264: (d, s) => doc({ head: 'report', org: 'REUTERS', lines: [R(18), "SPACEX'S IDEA", R(16)], highlight: [1], hlAt: ev(s, 1), size: 54 }),
  266: (d, s) => doc({ head: 'report', org: 'FORTUNE', title: '(REPORTED)', lines: wrapL('RIGHT TO RECLAIM IF ITS AI HARMS HUMANITY', 20), highlight: [0, 1, 2], hlAt: ev(s, 1), hlStep: .15, size: 50 }),
  275: () => doc({ head: 'contract', title: 'MERGER AGREEMENT', org: 'SPACEX · CURSOR', lines: redacted }),                 // ноутбук не нарисован; штамп ACQUIRED — вещью
  278: (d, s, t) => doc({ head: 'filing', org: S1.org, title: t >= ev(s, 0) ? 'COMPUTE' : 'FORM S-1', lines: t >= ev(s, 0) ? redacted : [] }),
  280: (d, s, t) => doc({ ...S1, head: 'filing', lines: t >= ev(s, 0) ? wrapL('≈ $3.1 BILLION A MONTH — ONCE ALL CAPACITY ARRIVES', 22) : [R(24), R(20)], highlight: [0, 1, 2], hlAt: ev(s, 0) + .1, hlStep: .2, size: 48 }),
  297: (d, s) => doc({ head: 'certificate', org: 'ANTHROPIC, PBC', title: 'SHARE CERTIFICATE', lines: [R(24), R(20)], stamp: 'NO VOTE', stampAt: ev(s, 0), stampY: .55 }),
  302: (d, s, t) => doc({ head: 'receipt', title: 'RENT RECEIPT', lines: ['TO: SPACEX', R(18), R(14)], slideIn: Math.max(.3, ev(s, 0)) }),
  330: (d, s) => doc({ ...S1, head: 'filing', lines: [R(30), R(26), R(32), R(22), R(28)], highlight: [4], hlAt: ev(s, 0) }),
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
// финал: окно чат-бота с текстом (шапка CHATBOT, приветствие бота, вопрос пользователя печатается буквами с курсором с tQ; tQ < 0 — уже напечатан)
const Q_TXT = 'How do I fix this bug?';
const drawChat2 = (tQ = -1) => (ctx, w, h, t) => {
  ctx.fillStyle = '#141a2a'; ctx.fillRect(0, 0, w, h); ctx.fillStyle = '#26314a'; ctx.fillRect(0, 0, w, h * .14);
  const fz = Math.round(h * .07); ctx.font = `bold ${fz}px 'Courier New', monospace`; ctx.textBaseline = 'middle'; ctx.textAlign = 'left'; ctx.fillStyle = '#e9d27a'; ctx.fillText('CHATBOT', w * .05, h * .07);
  ctx.fillStyle = '#5dff9a'; ctx.beginPath(); ctx.arc(w * .92, h * .07, h * .025, 0, 6.283); ctx.fill();
  const bub = (x, y, bw, bh, col) => { ctx.fillStyle = col; ctx.beginPath(); ctx.roundRect(x, y, bw, bh, bh * .3); ctx.fill(); };
  ctx.font = `600 ${fz}px 'Segoe UI', sans-serif`;
  bub(w * .05, h * .22, w * .66, h * .15, '#2f3e5e'); ctx.fillStyle = '#e8eefc'; ctx.fillText('Hi! How can I help?', w * .09, h * .295, w * .58);
  const n = tQ < 0 ? Q_TXT.length : Math.max(0, Math.min(Q_TXT.length, Math.floor((t - tQ) * 16))), q = Q_TXT.slice(0, n);
  if (tQ < 0 || n >= Q_TXT.length) { bub(w * .3, h * .45, w * .65, h * .15, '#d9cfb6'); ctx.fillStyle = '#1a140e'; ctx.fillText(Q_TXT, w * .34, h * .525, w * .58); }
  ctx.fillStyle = '#0c1020'; ctx.fillRect(w * .04, h * .8, w * .92, h * .14); ctx.strokeStyle = '#3a4a6a'; ctx.lineWidth = 3; ctx.strokeRect(w * .04, h * .8, w * .92, h * .14);
  const typing = tQ >= 0 && n < Q_TXT.length; ctx.fillStyle = '#e8eefc'; ctx.fillText(typing ? q : '', w * .07, h * .87, w * .85);
  if (typing && Math.floor(t * 3) % 2 === 0) { const cx = w * .07 + ctx.measureText(q).width + 4; ctx.fillRect(cx, h * .83, 4, h * .08); }
};
// финал: электросчётчик (короб, окно с барабаном цифр kWh, вращающийся диск) — один рисунок с #144/#203; с tOn диск крутится всё быстрее
const drawMeter2 = tOn => (ctx, w, h, t) => {
  ctx.fillStyle = '#1b2230'; ctx.fillRect(0, 0, w, h);
  const bx = w * .14, by = h * .08, bw = w * .72, bh = h * .84; ctx.fillStyle = '#3a4250'; ctx.beginPath(); ctx.roundRect(bx, by, bw, bh, 14); ctx.fill(); ctx.strokeStyle = '#0b0910'; ctx.lineWidth = 5; ctx.stroke();
  ctx.fillStyle = '#e8dbbb'; ctx.beginPath(); ctx.roundRect(bx + bw * .1, by + bh * .1, bw * .8, bh * .62, 10); ctx.fill(); ctx.stroke();
  const u = Math.max(0, t - tOn), turns = t < tOn ? 0 : u * (1.2 + u * 1.6), kwh = 48213 + Math.floor(turns * 3);
  ctx.fillStyle = '#121014'; const dw = bw * .62, dx = bx + bw * .19, dy = by + bh * .18, dh = bh * .14; ctx.fillRect(dx, dy, dw, dh);
  ctx.font = `bold ${Math.round(dh * .78)}px 'Courier New', monospace`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#f2ead6';
  String(kwh).padStart(6, '0').split('').forEach((c, i) => ctx.fillText(c, dx + dw * (i + .5) / 6, dy + dh * .55));
  ctx.fillStyle = '#231a14'; ctx.font = `bold ${Math.round(bh * .08)}px 'Courier New', monospace`; ctx.fillText('kWh', bx + bw / 2, dy + dh + bh * .08);
  const ex = bx + bw / 2, ey = by + bh * .58, er = bw * .3; ctx.fillStyle = '#9aa0aa'; ctx.beginPath(); ctx.ellipse(ex, ey, er, er * .2, 0, 0, 6.283); ctx.fill(); ctx.strokeStyle = '#0b0910'; ctx.lineWidth = 3; ctx.stroke();
  const ph = turns * 6.283, mx = ex + Math.cos(ph) * er * .85; if (Math.sin(ph) > 0) { ctx.fillStyle = '#c8312b'; ctx.fillRect(mx - 5, ey - er * .16, 10, er * .32); }
};
const drawMeter = tOn => (ctx, w, h, t) => { const cx = w / 2, cy = h * .55, r = w * .36; ctx.fillStyle = '#e8dbbb'; ctx.beginPath(); ctx.arc(cx, cy, r, 0, 6.283); ctx.fill();
  ctx.strokeStyle = '#231a14'; ctx.lineWidth = 4; ctx.stroke(); const a = t < tOn ? -2.2 : -2.2 + (t - tOn) * (3 + (t - tOn) * 4);
  ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(a) * r * .85, cy + Math.sin(a) * r * .85); ctx.strokeStyle = '#c8312b'; ctx.lineWidth = 5; ctx.stroke(); };
// четыре фото (#290, #294, #299): одна доска, предметы добавляются по планам
// финал #134: с первого кадра — фото Маска и его слово «EVIL» (контекст), версии прикалываются справа, нити от фото — под карточками
const board134 = (d, s, t) => { const L = { size: 54, h: 110 }, b = wt(s, 'revenge'), c = wt(s, 'both');
  return { items: items([photo('m', 600, 440, 'MUSK', { who: 'musk' }), label('ev', 600, 790, '"EVIL"', { color: '#e9d27a', size: 56, w: 300, h: 110 }),
    on(t, ev(s, 0), label('a', 1180, 350, 'BIAS?', { ...L, w: 340 })), on(t, b, label('b', 1300, 570, 'REVENGE?', { ...L, w: 450 })), on(t, c, label('c', 1180, 790, 'BOTH?', { ...L, w: 340, color: '#e9d27a' }))]),
    strings: [{ from: 'm', to: 'a', t0: ev(s, 0) + .1, t1: ev(s, 0) + .45 }, { from: 'm', to: 'b', t0: b + .1, t1: b + .45 }, { from: 'm', to: 'c', t0: c + .1, t1: c + .45 }], focus: [960, 560] }; };
const FOUR = (t, s, add) => items([
  photo('p1', 420, 330, 'DARIO · DANIELA', { who: 'amodeis' }), photo('p2', 820, 330, '', { who: 'office' }), photo('p3', 1220, 330, '', { who: 'office2' }), ...(add.musk ? [photo('p4', 1560, 640, 'MUSK', { who: 'musk', t0: add.muskAt })] : []), ...(add.more || [])]);
export const BOARDS = {
  24: (d, s, t) => ({ items: items([photo('a', 420, 360, '', { who: 'musk' }), photo('b', 1500, 360, '', { who: 'dario' }), photo('c', 960, 760, '', { who: 'altman' }), on(t, ev(s, 0), photo('grok', 960, 330, 'GROK', { who: 'grok' })), on(t, ev(s, 0), label('tag', 1180, 520, '$$$', { color: '#e9d27a' }))]),
    strings: [{ from: 'a', to: 'grok', t0: ev(s, 0) + .1, t1: ev(s, 0) + .5 }, { from: 'b', to: 'grok', t0: ev(s, 0) + .2, t1: ev(s, 0) + .6 }, { from: 'c', to: 'grok', t0: ev(s, 0) + .3, t1: ev(s, 0) + .7 }], focus: [960, 420] }),
  40: (d, s, t) => ({ items: items([label('yr', 960, 200, '2017–2018', { color: '#e9d27a' }), photo('a', 520, 560, '', { who: 'musk' }), photo('b', 1400, 560, '', { who: 'altman' }), on(t, ev(s, 1), label('ceo', 960, 640, 'CEO?'))]),
    strings: [{ from: 'yr', to: 'a', t0: .05, t1: .6 }, { from: 'yr', to: 'b', t0: .2, t1: .8 }], circle: { id: 'ceo', t0: ev(s, 1) + .2, dur: .5, pad: 26 } }),
  42: (d, s, t) => ({ items: items([label('v', 600, 330, "OPENAI'S VERSION", { color: '#e9d27a' }) /* ревью 3 (#42): ниже — на панораме вниз заголовок в кадре */, on(t, ev(s, 1), note('mc', 560, 640, 'MAJORITY CONTROL')), on(t, ev(s, 2), label('ceo', 1320, 560, 'CEO'))]),
    strings: [{ from: 'v', to: 'mc', t0: ev(s, 1), t1: ev(s, 1) + .4 }, { from: 'mc', to: 'ceo', t0: ev(s, 2), t1: ev(s, 2) + .4 }], focus: [900, 480] }),
  44: (d, s, t) => ({ items: items([label('v', 1320, 220, "MUSK'S VERSION", { color: '#e9d27a' }), on(t, ev(s, 1), note('ms', 1260, 620, 'MISLED'))]),
    strings: [{ from: 'v', to: 'ms', t0: ev(s, 1), t1: ev(s, 1) + .4 }], circle: { id: 'ms', t0: ev(s, 1) + .5, dur: .5, pad: 24 } }),
  134: (d, s, t) => (FIN.on ? board134(d, s, t) : { items: items([on(t, ev(s, 0), label('a', 480, 420, 'BIAS?')), on(t, wt(s, 'revenge'), label('b', 960, 620, 'REVENGE?')), on(t, wt(s, 'both'), label('c', 1440, 420, 'BOTH?', { color: '#e9d27a' }))]),
    strings: [{ from: 'a', to: 'b', t0: wt(s, 'revenge'), t1: wt(s, 'revenge') + .3 }, { from: 'b', to: 'c', t0: wt(s, 'both'), t1: wt(s, 'both') + .3 }], focus: [960, 520] }),
  146: (d, s, t) => ({ items: items([photo('a', 520, 450, '', { who: 'musk' }), photo('b', 1400, 450, '', { who: 'dario' }), on(t, ev(s, 0), label('w', 960, 700, 'WHO PAYS?', { color: '#e9d27a' }))]), circle: { id: 'w', t0: ev(s, 0) + .25, dur: .45, pad: 24 } }),
  198: (d, s, t) => (FIN.on ? { items: items([photo('chat', 900, 540, '', { w: 680, h: 560, draw: drawChat2(99) }), on(t, ev(s, 1), label('usd', 1390, 360, '$', { color: '#e9d27a', w: 170, h: 120, size: 80 }))]), focus: [1000, 520] }
    : { items: items([photo('chat', 860, 520, '', { w: 520, h: 420, draw: drawChat(0) }), on(t, ev(s, 1), label('usd', 1300, 380, '$', { color: '#e9d27a', w: 140 }))]), focus: [960, 500] }),
  200: (d, s, t) => FIN.on ? { items: [photo('q', 560, 520, '', { w: 380, h: 340, draw: drawChat2(.15) }), photo('rack', 960, 520, '', { w: 250, h: 400, draw: drawRack(ev(s, 1)) }),
      photo('m', 1360, 520, '', { w: 320, h: 340, draw: drawMeter2(ev(s, 2)) })],
    strings: [{ from: 'q', to: 'rack', t0: ev(s, 1) - .3, t1: ev(s, 1) }, { from: 'rack', to: 'm', t0: ev(s, 2) - .3, t1: ev(s, 2) }], focus: [960, 520] } : ({ items: [photo('q', 420, 520, '', { w: 400, h: 340, draw: drawChat(0) }), photo('rack', 960, 520, '', { w: 300, h: 420, draw: drawRack(ev(s, 1)) }), photo('m', 1500, 520, '', { w: 340, h: 340, draw: drawMeter(ev(s, 2)) })],
    strings: [{ from: 'q', to: 'rack', t0: ev(s, 1) - .3, t1: ev(s, 1) }, { from: 'rack', to: 'm', t0: ev(s, 2) - .3, t1: ev(s, 2) }] }),
  284: (d, s, t) => ({ items: items([on(t, ev(s, 0), label('a', 640, 460, 'ANTHROPIC')), on(t, wt(s, 'google'), label('g', 1300, 600, 'GOOGLE'))]),
    strings: [{ from: 'a', to: 'g', t0: wt(s, 'google'), t1: wt(s, 'google') + .35 }], focus: [960, 520] }),
  292: (d, s, t) => ({ items: FOUR(t, s, {}).map(i => (i.id === 'p1' && t < ev(s, 0) ? { ...i, title: '' } : i)), circle: { id: 'p1', t0: ev(s, 0) + .2, dur: .5, pad: 24 } }),
  296: (d, s, t) => ({ items: FOUR(t, s, { more: [on(t, wt(s, 'amazon'), label('am', 820, 640, 'AMAZON')), on(t, wt(s, 'google'), label('go', 1220, 640, 'GOOGLE')), on(t, ev(s, 1), note('pc', 1020, 860, '~30%'))] }),
    circle: { id: 'pc', t0: ev(s, 1) + .2, dur: .5, pad: 20 }, focus: [1020, 640] }),
  301: (d, s, t) => ({ items: FOUR(t, s, { musk: t >= ev(s, 0), muskAt: ev(s, 0), more: [label('am', 820, 640, 'AMAZON'), label('go', 1220, 640, 'GOOGLE'), note('pc', 1020, 860, '~30%')] }), circle: { id: 'p4', t0: ev(s, 0) + .2, dur: .5, pad: 24 } }),
  332: (d, s, t) => { const g = wt(s, 'google'), a = wt(s, 'amazon'), m = wt(s, 'microsoft'), x = wt(s, 'musk');
    return { items: items([note('c', 960, 540, '~$900.9 BILLION'), on(t, g, label('g', 600, 320, 'GOOGLE')), on(t, a, label('a', 1340, 320, 'AMAZON')), on(t, m, label('m', 600, 760, 'MICROSOFT')), on(t, x, label('x', 1340, 760, 'SPACEX', { color: '#e9d27a' }))]),
      strings: [{ from: 'c', to: 'g', t0: g, t1: g + .3 }, { from: 'c', to: 'a', t0: a, t1: a + .3 }, { from: 'c', to: 'm', t0: m, t1: m + .3 }, { from: 'c', to: 'x', t0: x, t1: x + .3 }], circle: { id: 'x', t0: x + .3, dur: .5, pad: 24 }, focus: [960, 540] }; },
};

// ---------- T-split: окна слева направо; { plate, c, who, text, paper, lit } — плейт и центр кадрирования, табличка героя,
// надпись в окне, paper — лист бумаги с надписью вместо плейта, lit — окно загорается в это время ----------
// hero: { who — рисунок героя (musk, dario, altman, daniela, sbf; прочие — HEROES главы), act — 'talk' | 'nod' | 'phone' | 'exit' | 'keys' | 'check' |
//   'look' | 'headsetOff' | 'headset', at — время действия (с от начала плана), facing } — финал рисует героя по пояс в окне (film_core paneHero)
const MUSK = { plate: 'bg_starbase_office', c: [.32, .55], who: 'MUSK', hero: { who: 'musk' } }, AMODEI = { plate: 'bg_anthropic_office', c: [.5, .55], who: 'DARIO', hero: { who: 'dario', facing: -1 } };
export const SPLITS = {
  60: (d, s) => ({ panes: [{ plate: 'bg_openai_2015_office', c: [.5, .55], who: 'MUSK (2018, exits)', hero: { who: 'musk', act: 'exit', at: ev(s, 0, d * .5) - .9 } }, { plate: 'bg_openai_2020_night', c: [.55, .6], who: 'DARIO (2020, exits)', hero: { who: 'dario', act: 'exit', at: ev(s, 0, d * .5) - .9, facing: -1 } }], tag: 'TWO DOORS SLAM' }),
  62: () => ({ panes: [{ plate: 'bg_openai_2015_office', c: [.5, .55], who: 'MUSK', hero: { who: 'musk', act: 'look' } }, { plate: 'bg_openai_2020_night', c: [.55, .6], who: 'DARIO', hero: { who: 'dario', act: 'look', facing: -1 } }], tag: 'THE CRACK HEALS' }),
  68: () => ({ panes: [{ paper: true, text: 'PAUSE' }, { paper: true, text: '' }], tag: 'LETTER | REGISTRATION' }),
  95: () => ({ panes: [{ ...MUSK, who: 'MUSK (phone)', hero: { who: 'musk', act: 'phone' } }, { plate: 'bg_altman_window', c: [.55, .5], who: 'ALTMAN', hero: { who: 'altman', act: 'phone', facing: -1 } }], tag: 'THE CALL' }),
  123: () => ({ panes: [MUSK, AMODEI], tag: 'FACE TO FACE' }),
  135: (d, s) => ({ panes: [{ plate: 'bg_anthropic_office', c: [.5, .5] }, { plate: 'bg_openai_2020_night', c: [.5, .5] }, { plate: 'bg_xai_office_night', c: [.5, .5] }, { plate: 'bg_meeting_room', c: [.5, .5] }]
    .map((p, i) => (FIN.on ? { ...p, stamp: { text: 'BIAS COMPLAINT', at: ev(s, 1, d * .5) + i * .14 } } : p)), tag: 'FOUR LABS' }),   // финал: штамп в каждое окно по очереди
  161: () => ({ panes: [{ who: 'CUSTOMER (phone)', hero: { who: 'customer', act: 'phone' } }, { who: 'CLERK (headset)', hero: { who: 'clerkFtx', act: 'headset', facing: -1 } }], tag: 'PLEASE HOLD' }),
  163: (d, s, t) => ({ panes: [{ who: 'CUSTOMER (phone)', hero: { who: 'customer', act: 'phone' } }, { who: t < ev(s, 0) + .3 ? 'CLERK (takes off headset)' : '', hero: { who: 'clerkFtx', act: 'headsetOff', at: ev(s, 0), facing: -1 } }], tag: 'PLEASE HOLD' }),
  199: (d, s) => (FIN.on ? { panes: [{ paper: true, text: 'BUILD', pic: 'crane', stamp: { text: '$ ONCE', at: ev(s, 1, d * .45), y: .36 } },
      { paper: true, text: 'RUN', pic: 'rack', counter: { at: ev(s, 2, d * .8) } }], tag: 'BUILD | RUN' }
    : { panes: [{ paper: true, text: 'BUILD' }, { paper: true, text: 'RUN' }], tag: 'BUILD | RUN' }),
  237: (d, s) => (FIN.on ? { quotes: ['MACHINE · NOT ENOUGH CUSTOMERS', 'CUSTOMERS · NOT ENOUGH MACHINE'], panes: [{ plate: 'bg_colossus_interior', c: [.5, .55], label: 'MACHINE', stamp: { text: 'NOT ENOUGH CUSTOMERS', at: ev(s, 1, d * .4), y: .62 } },
      { plate: 'bg_anthropic_office', c: [.5, .55], label: 'CUSTOMERS', stamp: { text: 'NOT ENOUGH MACHINE', at: wt(s, 'machine', 1, d * .85), y: .62 } }], tag: 'TWO SIDES' }   // финал: Colossus | офис Anthropic, штампы на словах
    : { panes: [{ paper: true, text: 'MACHINE · NOT ENOUGH CUSTOMERS' }, { paper: true, text: 'CUSTOMERS · NOT ENOUGH MACHINE' }], tag: 'TWO SIDES' }),
  255: (d, s, t) => ({ panes: [{ paper: true, text: t >= ev(s, 1) ? 'RENT' : 'COST' }, { plate: 'bg_anthropic_office', c: [.5, .5], who: 'DARIO', hero: { who: 'dario', act: 'nod', at: ev(s, 1, d * .6), facing: -1 } }], tag: 'TWO SIDES' }),
  257: (d, s) => ({ panes: [{ ...MUSK, who: 'MUSK (nods)', hero: { who: 'musk', act: 'nod', at: ev(s, 0, d * .3) } }, { ...AMODEI, who: 'DARIO (nods)', hero: { who: 'dario', act: 'nod', at: ev(s, 0, d * .3), facing: -1 } }], tag: 'BOTH SIDES NOD' }),
  325: (d, s) => ({ panes: [{ ...MUSK, who: 'MUSK (keys)', hero: { who: 'musk', act: 'keys', at: ev(s, 1, d * .6) } }, { ...AMODEI, who: 'DARIO (Claude window)', hero: { who: 'dario', act: 'check', at: ev(s, 1, d * .6), facing: -1 } }], tag: 'THE TRADE' }),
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
  13: (d, s) => ({ date: 'FEB 12, 2026', text: P_FEB12, doneBy: Math.max(1, ev(s, 2) - .5), marks: [{ str: EVIL, at: ev(s, 2), kind: 'red' }], pushZ: 1.0 }),   // ревью 3 (#13): без наезда на строку — левый край текста в кадре
  116: (d, s) => ({ date: 'JAN 15, 2026', text: 'It was a helpful motivator that they cut us off and not good for their karma.', doneBy: Math.max(.8, ev(s, 1) - .3),
    marks: [{ str: 'motivator', at: ev(s, 1), kind: 'hi' }, { str: 'karma', at: ev(s, 2), kind: 'hi' }], pushZ: 1.0 }),   // ревью 3 (#116)
  129: () => ({ date: 'FEB 12, 2026', text: P_FEB12, at: .05, cps: 32, cursor: true }),
  131: () => ({ date: 'FEB 12, 2026', text: P_FEB12, at: -20, focus: EVIL, pushZ: 1.0 }),   // ревью 3 (#131)
  138: (d, s) => ({ date: 'FEB 27, 2026', text: 'Anthropic hates Western Civilization.', doneBy: Math.max(.8, ev(s, 1) - .4), marks: [{ str: 'Anthropic hates Western Civilization.', at: ev(s, 1), kind: 'hi' }] }),
  229: (d, s) => ({ date: 'NOV 1, 2026', text: 'The cost of serving Grok Bot was unsustainably high relative to revenue.', doneBy: Math.max(1, ev(s, 1) - .4),
    marks: [{ str: 'unsustainably high relative to revenue', at: ev(s, 1), kind: 'hi' }], pushZ: 1 }),   // ревью 3 (#229): без доп. наезда на строку — карточка целиком в кадре
  242: (d, s) => ({ date: 'MAY 2026', text: 'Everyone I met was highly competent and cared a great deal about doing the right thing… No one set off my evil detector',
    doneBy: Math.max(1, ev(s, 0) - .3), marks: [{ str: 'highly competent', at: ev(s, 0), kind: 'hi' }, { str: 'No one set off my evil detector', at: ev(s, 1), kind: 'hi' }] }),
  265: (d, s) => ({ date: 'MAY 2026', text: 'if compute gets super tight… we might need it back.', doneBy: Math.max(.8, ev(s, 1) - .4), marks: [{ str: 'we might need it back', at: ev(s, 1), kind: 'hi' }],
    push: [{ str: 'if compute gets super tight… we might need it', at: ev(s, 1) }] }),   // ревью 3 #265: наезд на всю первую строку (центр карточки) — карточка целиком в кадре
  268: (d, s) => ({ date: 'JUL 9, 2026', text: 'I was clearly wrong about Anthropic. They are obviously currently the leader in AI.', at: -20,
    marks: [{ str: 'I was clearly wrong about Anthropic', at: wt(s, 'wrong'), kind: 'hi' }] }),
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
  171: (d, s) => ({ left: { label: '$500M', w: 1, r: 110 }, right: { label: '$1.3B', w: 2.6, r: FIN.on ? 145 : 160, at: ev(s, 0) } }),
  215: (d, s) => (FIN.on ? { quotes: ['GROK: < $1B', 'CLAUDE: $40B+ A YEAR (RUN-RATE)'], slam: true, max: .3, left: { label: 'GROK:\n< $1B', w: 1, r: 105 }, right: { label: 'CLAUDE:\n$40B+ A YEAR\n(RUN-RATE)', w: 40, r: 165, at: ev(s, 0) } }   // финал: подписи по строкам, чаша падает до упора
    : { left: { label: 'GROK: < $1B', w: 1, r: 120 }, right: { label: 'CLAUDE: $40B+ A YEAR (RUN-RATE)', w: 40, r: 210, size: 40, at: ev(s, 0) } }),
};
// ---------- T-chart, T-year ----------
export const CHARTS = { 281: (d, s) => ({ at: ev(s, 1), title: "SPACEX AI BUSINESS — PROFIT" }) };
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

// финал: время подписи места (с от начала плана) вместо слова события — подпись держится >= 1.5 с (#309: «stage» за 0.85 с до склейки)
export const YEAR_AT = { 309: .3 };

// оформленные переходы на входе в план: white — засвет перед титром, flash — вспышка, zoom — наезд-удар, whip — вип со смазом
export const TRANS = {
  16: 'white', 28: 'white', 102: 'white', 148: 'white', 182: 'white', 239: 'white', 289: 'white',
  17: 'zoom', 342: 'zoom',
};
