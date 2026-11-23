// film/shots/ch05.js — постановка гл. 5 «Tuesday Happened» L003 (исполнитель гл. 5–8). Ключ плана — 'глава|начало текста' (film/keys.js).
// Рисовальщик: x => {...}, x = { ctx, s, t, d, T, cam, camAt, solo, API }. Время — по словам (W_, EV), без секунд руками.
// Локации: L20 пресс-конференция (press), L11 биржа (trading), L12 кухня (kitchen), L02 кабинет Дженсена (ceo_office).
// Шаблоны (T-*) — ядро. Все надписи события рисует постановка на плоскостях кадра -> SKIP_PROPS (подписи нижней трети и места — ядро).
import * as PRS from '../staging/press.js';
import * as TRD from '../staging/trading.js';
import * as KIT from '../staging/kitchen.js';
import * as CEO from '../staging/ceo_office.js';
import { trader, trader2, analyst1, analyst2, staffA, viewer } from '../chars_L3.js';
import { W_, EV, hash01, gauss } from './common.js';
import { V, stage, S, txt, jacket, tag, chip, coin, plaque, clamp, lerp, E, W, H, glowSpot, A, INK, LABEL, u01, splitScene, moneyBag, crown } from './lib58.js';

const C = { T1: trader(), T2: trader2(), A1: analyst1(), A2: analyst2(), SA: staffA(), VW: viewer() };
// L20: кресло в луче, кожанка на спинке (воротник — верх спинки плейта)
const COLLAR = [960, 418], JW = 132;
// ряд микрофонов перед пустым креслом (плюс два на плейте)
function mics(c, v) { for (const X of [610, 820, 1100, 1310]) { const b = S(v, [X, 545]), k = v.k; c.save(); c.strokeStyle = INK; c.lineWidth = 3 * k; c.fillStyle = '#26242c';
  c.beginPath(); c.ellipse(b[0], b[1], 22 * k, 6 * k, 0, 0, 7); c.fill(); c.stroke(); c.lineWidth = 4 * k; c.beginPath(); c.moveTo(b[0], b[1]); c.quadraticCurveTo(b[0], b[1] - 60 * k, b[0] + (X < 960 ? 18 : -18) * k, b[1] - 78 * k); c.stroke();
  c.fillStyle = '#3a3640'; c.beginPath(); c.ellipse(b[0] + (X < 960 ? 22 : -22) * k, b[1] - 84 * k, 11 * k, 8 * k, X < 960 ? .6 : -.6, 0, 7); c.fill(); c.stroke(); c.restore(); } }
// луч прожектора на кресло: on 0..1
function beam(c, v, on) { if (on <= 0) return; const top = S(v, [960, 95]), L = S(v, [800, 560]), R = S(v, [1120, 560]);
  c.save(); c.globalCompositeOperation = 'screen'; const g = c.createLinearGradient(top[0], top[1], top[0], L[1]); g.addColorStop(0, `rgba(255,210,130,${.5 * on})`); g.addColorStop(1, `rgba(255,200,120,${.12 * on})`);
  c.fillStyle = g; c.beginPath(); c.moveTo(top[0] - 18 * v.k, top[1]); c.lineTo(top[0] + 18 * v.k, top[1]); c.lineTo(R[0], R[1]); c.lineTo(L[0], L[1]); c.closePath(); c.fill(); c.restore();
  glowSpot(c, ...S(v, [960, 470]), 170 * v.k, '255,214,150', .32 * on); }
// табло на тикер-ленте зала (L11): панель под лентой
function board(c, v, text, o = {}) { const P = S(v, [o.x ?? 1010, o.y ?? 300]), w = (o.w ?? 560) * v.k, h = (o.h ?? 150) * v.k, on = o.on ?? 1;
  c.save(); c.fillStyle = '#0c0e12'; c.strokeStyle = INK; c.lineWidth = 6 * v.k / 1.5; c.fillRect(P[0] - w / 2, P[1] - h / 2, w, h); c.strokeRect(P[0] - w / 2, P[1] - h / 2, w, h);
  c.strokeStyle = '#3a3e48'; c.lineWidth = 2; c.beginPath(); c.moveTo(P[0] - w * .3, P[1] - h / 2); c.lineTo(P[0] - w * .3, P[1] - h * 1.4); c.moveTo(P[0] + w * .3, P[1] - h / 2); c.lineTo(P[0] + w * .3, P[1] - h * 1.4); c.stroke();
  c.fillStyle = 'rgba(255,190,60,.06)'; for (let i = 0; i < 24; i++) for (let j = 0; j < 5; j++) c.fillRect(P[0] - w * .46 + i * w * .04, P[1] - h * .36 + j * h * .16, w * .025, h * .08);
  if (on > 0 && text) txt(c, text, P[0], P[1] + h * .04, h * .5, { col: o.col || `rgba(255,196,70,${on})`, glow: o.glow || 'rgba(255,150,30,.9)', font: "'Courier New', monospace", w: 900, max: w * .9 });
  c.restore(); if (on > 0) glowSpot(c, P[0], P[1], w * .6, o.rgb || '255,180,60', .18 * on); }
// хлопки (ревью 2 #170: на уровне груди, размах шире): кисти у груди сходятся-расходятся
const clap = (at, fs, t, k = 1, ph = 0) => { const sep = (22 + 40 * Math.abs(Math.sin(t * 9 + ph))) * fs * 1.6, cx = at[0], cy = at[1] - 500 * fs; return { L: { k, to: [cx - sep, cy] }, R: { k, to: [cx + sep, cy] } }; };
// мел на полу: линия от a к b, k 0..1 — проведена
function chalk(c, v, a, b, k) { if (k <= 0) return; const A0 = S(v, a), B0 = S(v, b), e = [lerp(A0[0], B0[0], k), lerp(A0[1], B0[1], k)]; c.save(); c.lineCap = 'round';
  c.strokeStyle = 'rgba(240,236,226,.88)'; c.lineWidth = 9 * v.k; c.setLineDash([46 * v.k, 9 * v.k]); c.beginPath(); c.moveTo(...A0); c.lineTo(...e); c.stroke(); c.restore(); }
// ТВ кухни: выпуск новостей — квартальный отчёт
const news = (q, w, h) => { q.fillStyle = '#0e1a2e'; q.fillRect(0, 0, w, h); q.fillStyle = '#c8202a'; q.fillRect(0, h * .74, w, h * .26); txt(q, 'NVIDIA Q3', w * .5, h * .25, h * .16, { col: '#e8eef8' });
  txt(q, '$115.8B', w * .46, h * .5, h * .25, { col: '#7cff9a' }); q.fillStyle = '#7cff9a'; q.beginPath(); q.moveTo(w * .82, h * .58); q.lineTo(w * .9, h * .4); q.lineTo(w * .98, h * .58); q.closePath(); q.fill();
  txt(q, 'BREAKING · EARNINGS', w * .5, h * .87, h * .1, { col: '#fff' }); };

export const SHOTS = {
  '5|The first report without Jensen.': x => { const { ctx, t } = x, tw = W_(x, 'without', EV(x, 1, .76)), on = E.outCubic(u01(t, tw - .04, .12));   // ОБЩИЙ стол пресс-конференции: ряд микрофонов, кресло в полутьме; на «without» прожектор бьёт в центр — пустое кресло, на спинке кожанка
    const v = V(x, { cx: 960, cy: 470, k: 1.35 }, .25);
    stage(x, PRS.L, v, { back: c => { c.save(); c.fillStyle = `rgba(6,4,14,${.45 * (1 - on)})`; c.fillRect(0, 0, W, H); c.restore(); beam(c, v, on); jacket(c, S(v, COLLAR), JW * v.k); }, items: [{ y: 713, draw: c => mics(c, v) }] });
    A.track(ctx, 'jacket', S(v, COLLAR), 'lying'); },
  '5|More than a billion dollars a day.': x => { const { ctx, t, T } = x, td = W_(x, 'day', EV(x, 0, 1.26)), on = u01(t, td - .05, .1);   // ВСТАВКА табло под тикер-лентой: на «day» загорается «$1B+ A DAY»; трейдеры внизу кадра аплодируют
    const v = V(x, { cx: 1000, cy: 560, k: 1.42 }, .1, .1), P1 = [820, 1000], P2 = [1190, 1000]   /* ревью 2 #170: камера ниже — видны плечи и хлопающие руки */, f = TRD.fsAt(1000), cl = E.inOutCubic(u01(t, .05, .3));   // ревью 2 #170: аплодируют весь план (на «day» — сильнее, лица happy)
    stage(x, TRD.L, v, { blur: 3, back: c => board(c, v, t < td ? 'NVDA ▲ Q3' : '$1B+ A DAY', { on: t < td ? .55 : 1, y: 395 }),
      cast: [{ C: C.T2, at: P1, fs: f, view: 'threeQuarter', facing: 1, keys: [[0, 'neutral'], [td, 'happy']], look: [.2, -.9], ...clap(P1, f, t, cl) },
        { C: C.T1, at: P2, fs: f, view: 'threeQuarter', facing: -1, keys: [[0, 'neutral'], [td + .1, 'happy']], look: [-.2, -.9], ...clap(P2, f, t, cl, 1.3) }] }); },
  "5|VIEWER: So it's fine.": x => { const { ctx, t } = x, tf = W_(x, 'fine', EV(x, 0, .66)), up = E.outBack(u01(t, tf - .22, .25));   // СРЕДНИЙ зритель у ТВ (новости: NVIDIA Q3 $115.8B): «So it's fine» — на «fine» показывает телевизору большой палец
    const v = V(x, { cx: 470, cy: 470, k: 1.45 }, .2), at = [470, 930], f = KIT.fsAt(930);
    stage(x, KIT.L, v, { back: c => { KIT.tv(c, v, news); glowSpot(c, ...S(v, [140, 280]), 260 * v.k, '120,170,255', .22); },
      cast: [{ C: C.VW, at, fs: f, view: 'threeQuarter', facing: -1, keys: [[0, 'smile']], look: [-.8, -.2], R: { k: up, to: [at[0] - 150 * f, at[1] - 600 * f] }, L: { k: .6, to: [at[0] + 40 * f, at[1] - 390 * f] },
        heldL: A.held(A.PROP.mug(), { abs: 0, id: 'mug' }),
        after: (c, o) => { if (up > .3) { const P = o.hr, r = 12 * o.s; c.save(); c.strokeStyle = INK; c.lineCap = 'round'; c.lineWidth = 8 * o.s; c.beginPath(); c.moveTo(P[0], P[1] - r * .4); c.lineTo(P[0] + r * .25, P[1] - r * 2.1); c.stroke(); c.restore(); } } }] }); },
  "5|The first report after a founder leaves is the": x => { const { ctx, t } = x, tb = W_(x, 'bets', EV(x, 1, 3.3));   // ВСТАВКА стол Дженсена: стопки фишек и табличка «JENSEN'S LAST BETS»; на «bets» фишки превращаются в монеты и катятся по столу
    const v = V(x, { cx: 1000, cy: 690, k: 2.7 }, .15), stacks = [[880, 712, '#2a7a3a'], [960, 716, '#b0202a'], [1040, 712, '#1c3a8a'], [1110, 716, '#2a7a3a']];
    stage(x, CEO.L, v, { items: [{ y: 2000, draw: c => {
      plaque(c, S(v, [995, 768]), 190 * v.k, "JENSEN'S LAST BETS", { h: .22, col: '#1a1a1e', ink: '#76b900', band: '#76b900' });
      stacks.forEach(([X, Y, col], i) => { const n = 7 - i % 3; for (let j = 0; j < n; j++) { const id = i * 10 + j, tk = tb + j * .05 + i * .03, u = clamp((t - tk) / .9);
        if (t < tk) chip(c, S(v, [X, Y - j * 5.2]), 15 * v.k, col);
        else { const dir = (hash01(id) - .5) * 2, X1 = X + dir * (90 + 160 * hash01(id + 7)), Y1 = Y + 6 + 14 * hash01(id + 3), hop = Math.max(0, 40 * (1 - u) * Math.abs(Math.sin(u * 9)) * (1 - u));
          const P = S(v, [lerp(X, X1, E.outCubic(u)), lerp(Y - j * 5.2, Y1, clamp(u * 3)) - hop]); coin(c, P, 12 * v.k, { a: u * 12 * dir, sy: lerp(.9, .35, u) }); } } });
      if (t > tb && t < tb + .4) glowSpot(c, ...S(v, [990, 700]), 220 * v.k, '255,214,110', .4 * (1 - (t - tb) / .4)); } }] });
    A.track(ctx, 'chips', S(v, [990, 712]), 'lying'); },
  '5|Intel kept making money for years while': x => { const { ctx, t } = x, tm = W_(x, 'money', EV(x, 0, .92)), tl = W_(x, 'lead', EV(x, 1, 2.7));   // СПЛИТ (своя отрисовка, ревью 1 #176): слева на «money» мешок «PROFIT ↑» растёт; справа на «lead» корона падает со стопки — «LEAD ↓»
    const g = E.outBack(u01(t, tm - .05, .45)), fall = u01(t, tl - .1, .45), fy = E.inCubic(fall), bnc = t > tl + .35 ? 14 * Math.exp(-(t - tl - .35) * 9) * Math.abs(Math.sin((t - tl - .35) * 22)) : 0;
    splitScene(ctx, t, [{ lit: tm, draw: (c, cx, y, w, h) => { txt(c, 'PROFIT ↑', cx, y + 80, 76, { col: '#231a14', max: w - 40 });
        moneyBag(c, [cx, y + h - 40], 120 * lerp(.62, 1.15, g), ''); if (g > 0) for (let i = 0; i < 3; i++) { const u = clamp((t - tm - i * .2) / .5); if (u > 0 && u < 1) txt(c, '$', cx + (i - 1) * 120, y + h - 220 - 140 * u, 54, { col: `rgba(40,110,30,${1 - u})` }); } } },
      { lit: tl, draw: (c, cx, y, w, h) => { const base = y + h - 40; c.fillStyle = '#6a5a4a'; c.strokeStyle = INK; c.lineWidth = 4; c.fillRect(cx - 90, base - 150, 180, 150); c.strokeRect(cx - 90, base - 150, 180, 150);   // пьедестал
        txt(c, 'INTEL', cx, base - 75, 40, { col: '#e8dbbb' });
        const P = fall <= 0 ? [cx, base - 150] : [cx + 70 * E.outCubic(fall), lerp(base - 150, base, fy) - bnc]; crown(c, P, 170, fall * 1.9);   // ревью 3 #176: откат короче — корона в панели
        txt(c, 'LEAD ↓', cx, y + 80, 76, { col: `rgba(176,32,42,${clamp((t - tl) / .2)})`, max: w - 40 }); A.track(c, 'crown', P, fall > 0 && fall < 1 ? 'air' : 'lying'); } }]); },
  '5|Before the report, Wall Street was split three': x => { const { ctx, t } = x, t3 = W_(x, 'three', EV(x, 0, 2.28));   // ОБЩИЙ зал: трейдеры толпой в центре; на «three» мелом по полу проводятся две линии — трейдеры расходятся в три лагеря по двое (SELL · HOLD · BUY мелом на полу)
    const v = V(x, { cx: 990, cy: 640, k: 1.15 }, .35, .25), ck = E.inOutSine(u01(t, t3 - .5, .45)), lab = u01(t, t3 + .3, .4);
    // ревью 1 #177: группы разведены по трём точкам с зазором ≥150 px, у каждой — свой знак мелом; в начале толпа без перекрытий лиц
    const crowd = [[C.T1, [800, 905], [600, 930]], [C.A1, [890, 945], [735, 965]], [C.T2, [975, 905], [955, 925]], [C.SA, [1060, 945], [1060, 965]], [C.A2, [1145, 905], [1290, 930]], [C.T1b || (C.T1b = trader()), [1230, 945], [1420, 965]]];
    stage(x, TRD.L, v, { back: c => { chalk(c, v, [850, 800], [800, 1080], ck); chalk(c, v, [1180, 800], [1230, 1080], clamp(ck * 1.15 - .15)); },
      items: [{ y: 1200, draw: c => { if (lab > 0) [['SELL', 660], ['HOLD', 1010], ['BUY', 1360]].forEach(([w, X]) => { const P = S(v, [X, 985]); c.save(); c.translate(...P); c.scale(1, .5); txt(c, w, 0, 0, 60 * v.k, { col: `rgba(240,236,226,${.92 * lab})`, w: 800 }); c.restore(); }); } }],
      cast: crowd.map(([Cc, a, b], i) => { const t0 = t3 - .35 + i * .04, t1 = t0 + .85, wk = A.walk(t, { C: Cc, path: [a, b], t0, t1, fs: TRD.fsAt, view: Math.abs(b[0] - a[0]) > 40 ? 'side' : 'threeQuarter' });
        const side = Math.abs(b[0] - a[0]) > 40, fc = Math.sign(b[0] - a[0]) || 1, q = { view: 'threeQuarter', facing: fc }, sd = { view: side ? 'side' : 'threeQuarter', facing: fc }, tv = t < (t0 + t1) / 2 ? A.turn(t, t0 - .18, q, sd) : A.turn(t, t1 - .05, sd, q);
        return { C: Cc, at: wk.at, fs: wk.fs, view: tv.view, facing: tv.facing, pose: wk.pose, swing: wk.swing, keys: [[0, 'neutral']], look: t < t3 ? [(i % 2 ? -.5 : .5), 0] : [b[0] < 900 ? .6 : b[0] > 1100 ? -.6 : 0, 0], sp: '' }; }) }); },
  "5|Wall Street wasn't pricing the quarter.": x => { const { ctx, t } = x, tq = W_(x, 'quarter', EV(x, 0, 1.5)), off = u01(t, tq, .12);   // СРЕДНИЙ трейдеры лицом к нам, спиной к табло «$115.8B»; на «quarter» табло гаснет — все оборачиваются к пустому экрану
    const v = V(x, { cx: 1000, cy: 470, k: 1.5 }, .2), list = [[C.T2, [770, 960]], [C.A1, [1000, 990]], [C.T1, [1230, 960]]];
    stage(x, TRD.L, v, { back: c => board(c, v, '$115.8B', { on: 1 - off, y: 330, w: 620, h: 170, col: `rgba(124,255,154,${1 - off})`, glow: 'rgba(40,200,90,.9)', rgb: '90,255,140' }),
      cast: list.map(([Cc, at], i) => { const tv = A.turn(t, tq + .15 + i * .06, { view: 'threeQuarter', facing: i ? -1 : 1 }, { view: 'back', facing: i ? -1 : 1 }, 6 / 30);
        return { C: Cc, at, view: tv.view, facing: tv.facing, keys: [[0, 'smug'], [tq, 'neutral']], look: [i ? -.3 : .3, 0], sp: '' }; }) }); },
  '5|It was pricing the empty chair.': x => { const { ctx, t } = x, tc = W_(x, 'chair', EV(x, 0, 1.34));   // ОБЩИЙ пустое кресло в луче (отъезд): на «chair» на кожанку опускается на нитке ценник «?» и качается
    const v = V(x, { cx: 960, cy: 455, k: 2.0 }, .2), dn = E.outCubic(u01(t, tc - .3, .3)), sw = t > tc ? .35 * Math.sin((t - tc) * 7) * Math.exp(-(t - tc) * 2.2) : 0;
    stage(x, PRS.L, v, { back: c => { beam(c, v, 1); jacket(c, S(v, COLLAR), JW * v.k);
      const hook = S(v, [985, 422]), P = [hook[0], lerp(-160, hook[1], dn)];   // ревью 1 #183: ценник падает и цепляется петлёй за ворот (нитки к верху кадра нет) 
      tag(c, P, 110 * v.k, '?', { a: .1 + sw, k: dn }); }, items: [{ y: 713, draw: c => mics(c, v) }] });
    A.track(ctx, 'tag', S(v, [985, 470]), t > tc ? 'placed' : 'air'); },
};
export const OVER = {
};
// вещи события нарисованы постановкой (табло, ценник, табличка); подписи нижней трети и места — ядро
const ALL = /^(?!lower:)/;
export const SKIP_PROPS = {
  '5|The first report without Jensen.': ALL, '5|More than a billion dollars a day.': ALL, "5|VIEWER: So it's fine.": ALL, '5|The first report after a founder leaves is the': ALL,
  '5|Before the report, Wall Street was split three': ALL, "5|Wall Street wasn't pricing the quarter.": ALL, '5|It was pricing the empty chair.': ALL, '5|Intel kept making money for years while': ALL,
};
