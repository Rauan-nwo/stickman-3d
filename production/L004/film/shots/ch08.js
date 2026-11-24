// film/shots/ch08.js — постановка гл. 8 «The Rocket» L004 (исполнитель C). Ключ — 'глава|начало текста'.
// Локации: L21 звонок с инвесторами (earnings_call), L18 пресс-зал (press), L20 редакция WSJ (newsroom), L05 кухня (kitchen), L19 Овальный (oval), L17 биржа (trading).
// 3D (#247, #249, #250) — у 3D-агента (clips3d/ch08.js). Реплики: INVESTOR «Intel is back!», «The chart!»; AIDE «What changed?».
import * as ERN from '../staging/earnings_call.js';
import * as PRS from '../staging/press.js';
import * as NWS from '../staging/newsroom.js';
import * as KIT from '../staging/kitchen.js';
import * as OVL from '../staging/oval.js';
import * as TRD from '../staging/trading.js';
import { tan, uncleSam, viewer, investor4, aide, editor } from '../chars_L4.js';
import { W_, EV } from './common.js';
import { slide, bar, intc, aim, V, stage, S, txt, label, bill, piggy, calc, flashK, u01, ease, oBack, oCub, clamp, lerp, E, W, H, toS, glowSpot, A, INK, LABEL } from './lib710.js';

const C = { TAN: tan(), US: uncleSam(), VW: viewer(), INV: investor4(), AI: aide(), ED: editor() };
const rr = (c, x, y, w, h, r) => { c.beginPath(); c.roundRect(x, y, w, h, r); };
// пульт-кликер (в кисти)
const clicker = () => x => { x.fillStyle = '#1a1a20'; x.strokeStyle = INK; x.lineWidth = 2; rr(x, -6, -6, 40, 12, 5); x.fill(); x.stroke(); x.fillStyle = '#c83a2a'; x.beginPath(); x.arc(28, 0, 3.4, 0, 7); x.fill(); };
// табличка-домик на столе: P — низ по центру (экран), w
function plaque(c, P, w, text, k = 1) { if (k <= 0) return; const h = w * .26; c.save(); c.translate(P[0], P[1] - (1 - k) * h * 3); c.globalAlpha = clamp(k * 3);
  c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.ellipse(0, 0, w * .55, h * .14, 0, 0, 7); c.fill();
  c.beginPath(); c.moveTo(-w / 2, 0); c.lineTo(-w / 2 + h * .12, -h); c.lineTo(w / 2 - h * .12, -h); c.lineTo(w / 2, 0); c.closePath(); c.fillStyle = '#efe6cf'; c.fill(); c.lineWidth = Math.max(2, w * .012); c.strokeStyle = INK; c.stroke();
  c.fillStyle = '#b0202a'; c.fillRect(-w / 2 + h * .1, -h * .14, w - h * .2, h * .08); txt(c, text, 0, -h * .56, h * .5, { max: w * .88 }); c.restore(); }
// газетная полоса WSJ (лист w×h)
export const wsjPage = (q, w, h) => { q.fillStyle = '#f2eee2'; q.fillRect(0, 0, w, h); txt(q, 'THE WALL STREET JOURNAL.', w / 2, h * .07, h * .055, { col: INK, font: "Georgia, 'Times New Roman', serif", w: 800, max: w * .92 });
  q.fillStyle = INK; q.fillRect(w * .05, h * .11, w * .9, 2); q.fillRect(w * .05, h * .125, w * .9, 1); txt(q, 'APPLE → INTEL: SOME CHIPS', w / 2, h * .2, h * .05, { col: INK, font: "Georgia, serif", w: 900, max: w * .9 });
  q.fillStyle = 'rgba(40,40,50,.45)'; for (let c = 0; c < 3; c++) for (let i = 0; i < 12; i++) q.fillRect(w * (.06 + c * .31), h * (.28 + i * .055), w * (i % 4 === 3 ? .18 : .27), h * .012); };
// телефон экраном к нам (кисть) — график INTC вверх
const phoneChart = A.PROP.phone((q, w, h) => { q.fillStyle = '#0c1a12'; q.fillRect(0, 0, w, h); intc(q, 2, h * .2, w - 4, h * .7, 'ралли', 1, { lw: 3, grid: false, dot: false });
  txt(q, 'INTC', w / 2, h * .1, w * .22, { col: '#5dff9a' }); }, 36, 74);

export const SHOTS = {
  '8|Tan says demand for data-center CPUs': x => { const { ctx, t } = x, td = W_(x, 'demand', EV(x, 0, .46)), gr = oCub(u01(t, td, .8)), pt = ease(u01(t, td - .3, .3));   // СРЕДНИЙ Тан у экрана: щёлкает пультом — на «demand» столбик «DEMAND» растёт выше рамки
    // ревью 1: кадр выше и шире (заголовок и столбик в кадре, наезд ядра слабее), столбик растёт до верха экрана; Тан показывает рукой с пультом на столбик
    const v = V(x, { cx: 800, cy: 410, k: 1.5 }, .2, .12), A0 = [480, 955], f = ERN.fsAt(955);
    stage(x, ERN.L, v, { back: c => slide(c, v, (q, w, h) => { txt(q, 'DATA-CENTER CPUs', 30, 32, 26, { col: '#e8eef8', align: 'left' }); q.strokeStyle = 'rgba(255,255,255,.3)'; q.beginPath(); q.moveTo(40, 270); q.lineTo(w - 40, 270); q.stroke();
        bar(q, 340, 270, 110, 60 + 160 * gr, '#3ac0a0', 'DEMAND'); bar(q, 510, 270, 110, 100, '#5a6a8a', 'SUPPLY'); if (gr > .5) txt(q, '▲', 340, 270 - 60 - 160 * gr - 22, 34, { col: '#fff' }); }),
      cast: [{ C: C.TAN, at: A0, fs: f, view: 'threeQuarter', facing: 1, keys: [[0, 'calm'], [td + .3, 'smile']], look: [.55, -.55], sp: '', R: { k: lerp(.35, 1, pt), to: aim(A0, f, [960, 250]) }, heldR: A.held(clicker(), { a: 0, id: 'clicker', scale: 2.4 }) }] }); },
  '8|Intel itself says nothing.': x => { const { ctx, t } = x, tn = W_(x, 'nothing', EV(x, 1, .9)), dr = clamp((t - (tn - .25)) / .25), bnc = t > tn ? 10 * Math.exp(-(t - tn) * 9) * Math.abs(Math.sin((t - tn) * 22)) : 0;   // ОБЩИЙ пустая трибуна: микрофоны, никого; на «nothing» на стол падает табличка «NO COMMENT»
    const v = V(x, { cx: 960, cy: 455, k: 1.9 }, .15, .5);
    stage(x, PRS.L, v, { items: [{ y: 720, draw: c => { const P = S(v, [960, 548]); if (dr > 0) { const y = lerp(P[1] - 500, P[1], E.inCubic(dr)) - bnc; plaque(c, [P[0], y], 230 * v.k * .95, 'NO COMMENT'); A.track(c, 'plaque', [P[0], y], dr < 1 ? 'air' : 'placed'); } } }],
      over: c => { const fl = flashK(t, tn + .12); if (fl > 0) glowSpot(c, W * .2, H * .8, 600, '255,255,255', .8 * fl); } }); },
  '8|The Wall Street Journal reports': x => { const { ctx, t } = x, tj = W_(x, 'Journal', EV(x, 0, .4)), pr = clamp((t - .05) / Math.max(.4, x.d - .2));   // ОБЩИЙ редакция: на «Journal» принтер выдаёт полосу «THE WALL STREET JOURNAL»; редактор склоняется к листу
    const v = V(x, { cx: 1260, cy: 540, k: 1.7 }, .2, .5), lean = ease(u01(t, tj, .4));
    stage(x, NWS.L, v, { cast: [{ C: C.ED, at: [1530, 960], view: 'threeQuarter', facing: -1, keys: [[0, 'stone'], [tj + .1, 'surprised']], look: [-.6, .35], sp: '', mouth: 'flat', lean: -.08 * lean }],   // ревью 1: рот закрыт (говорит не он); принтер крупнее и стоит на столе
      items: [{ y: 700, draw: c => { const P = S(v, [1095, 690]), w = 150 * v.k * .84; c.save(); c.fillStyle = 'rgba(0,0,0,.4)'; c.beginPath(); c.ellipse(P[0] + 8, P[1] + 2, w * .78, w * .07, 0, 0, 7); c.fill(); c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = 3; c.fillStyle = '#d8d4cc'; rr(c, P[0] - w * .7, P[1] - w * .45, w * 1.4, w * .45, 8); c.fill(); c.stroke();
        c.fillStyle = '#4a4a52'; c.fillRect(P[0] - w * .55, P[1] - w * .47, w * 1.1, 8); c.fillStyle = '#5dff9a'; c.beginPath(); c.arc(P[0] + w * .55, P[1] - w * .2, 5, 0, 7); c.fill(); c.restore();
        A.printSheet(c, [P[0] - w * .5, P[1] - w * .47, w], pr, w * 1.3, wsjPage, 'up'); A.track(c, 'page', [P[0], P[1] - w * .47 - w * 1.3 * pr], 'held'); } }] }); },
  '8|If you had put a thousand dollars into Intel in': x => { const { ctx, t } = x, tt = W_(x, 'thousand', EV(x, 0, .41));   // СРЕДНИЙ зритель с копилкой «INTC»: на «thousand» опускает в прорезь купюры «$1,000», потом вторую
    const v = V(x, { cx: 860, cy: 520, k: 1.75 }, .2, .5), PG = [905, 600];
    const drops = [tt, tt + 1.0], hk = A.hand(t, [[0, [800, 520]], [tt - .05, [905, 532]], [tt + .35, [890, 520]], [tt + .95, [905, 532]], [tt + 1.3, [820, 545]]]);
    let slot = null; const nb = drops.filter(q => t > q + .25).length;
    stage(x, KIT.L, v, { cast: [{ C: C.VW, ...KIT.L.seat('seatL'), stance: 'sitR', view: 'threeQuarter', facing: 1, keys: [[0, 'smile'], [tt + .2, 'happy']], look: [.6, .45], sp: '', R: hk,
        heldR: nb < 2 ? A.held(q => { bill(q, [30, 4], 64, { a: .1, text: '1000' }); }, { abs: 1.4, id: 'bill' }) : null }],
      items: [{ y: 880, draw: c => { const P = S(v, PG), r = 54 * v.k * .9; slot = piggy(c, P, r, { label: 'INTC', facing: -1 });
        for (const q of drops) { const u = (t - q) / .25; if (u > 0 && u < 1) { c.save(); c.beginPath(); c.rect(0, 0, W, slot.top); c.clip(); bill(c, [slot.slot[0], slot.slot[1] - 10 + u * 50], 64 * v.k * .55, { a: 1.5, text: '1000' }); c.restore(); } }
        if (t > tt) label(c, [P[0] + r * 1.1, P[1] - r * 2.8], '$1,000', 34, u01(t, tt, .3), { edge: '#5dff9a' }); A.track(c, 'piggy', P, 'lying'); } }] }); },
  "8|by June you'd have almost four thousand.": x => { const { ctx, t } = x, tf = W_(x, 'four', EV(x, 0, 1.38)), inf = 1 + .55 * oBack(u01(t, tf - .15, .45), 2.2);   // ВСТАВКА копилка: на «four» раздувается, ярлык «≈ $4,000», монеты искрят
    const v = V(x, { cx: 905, cy: 560, k: 3.2 }, .1, .4), wob = t > tf ? .04 * Math.exp(-(t - tf) * 3) * Math.sin((t - tf) * 20) : 0;
    stage(x, KIT.L, v, { blur: 6, over: c => { const P = [W / 2, H * .86]; c.save(); c.translate(P[0], P[1]); c.rotate(wob); c.translate(-P[0], -P[1]); const o = piggy(c, P, 190, { label: 'INTC', inflate: inf, facing: -1 }); c.restore();
      if (t > tf) { for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2 + t, rr0 = 330 + 30 * Math.sin(t * 6 + i); glowSpot(c, P[0] + Math.cos(a) * rr0, o.body[1] + Math.sin(a) * rr0 * .55, 50, '255,226,120', .55 * u01(t, tf, .3)); }
        label(c, [P[0] + 520, H * .3], '≈ $4,000', 78, u01(t, tf + .05, .35), { edge: '#5dff9a' }); }
      const pk = clamp((t - .2) / 1); if (pk > 0 && t < tf) { const hp = [P[0] - 420 + 60 * Math.sin(t * 4), P[1] - 330]; A.insertArm(c, { C: C.VW, sh: [hp[0] - 250, H + 120], hand: hp, k: 3.2, cuff: '#56647c', grip: 'open' }); } } }); },
  "8|The government's stake was suddenly worth several": x => { const { ctx, t } = x, ts = W_(x, 'several', EV(x, 0, 1.3)), up = ease(u01(t, 0, .35)), cnt = clamp((t - ts + .2) / .9);   // СРЕДНИЙ дядя Сэм в Овальном с калькулятором: на «several» на табло растёт «STAKE ▲» (delight)
    const v = V(x, { cx: 840, cy: 440, k: 1.35 }, .2, .12), f = OVL.fsAt(860), A0 = [800, 860], HP = [A0[0] + 130 * f, A0[1] - 430 * f];   // ревью 1: цилиндр в кадре (кадр выше, наезд слабее), калькулятор ×2 экраном к нам
    const disp = t < ts - .2 ? 'STAKE' : 'STAKE ' + '▲'.repeat(1 + Math.floor(cnt * 2.99));
    stage(x, OVL.L, v, { cast: [{ C: C.US, at: A0, fs: f, view: 'threeQuarter', facing: 1, keys: [[0, 'smug'], [ts + .15, 'delight']], look: t < ts + .4 ? [.4, .55] : [.1, 0], sp: '',
      R: { k: up, to: [HP[0] + 25 * f, HP[1]] }, L: { k: up, to: [HP[0] - 60 * f, HP[1] + 10 * f] },
      after: (c, o) => { if (up > .2) { const P = [(o.hl[0] + o.hr[0]) / 2, (o.hl[1] + o.hr[1]) / 2 - 30 * o.s]; calc(c, P, 240 * o.s, disp, { a: -.06, dcol: t > ts - .2 ? '#0c5a1a' : '#1a2a1a' }); A.track(c, 'calc', P, 'held');
        if (t > ts - .2) glowSpot(c, P[0], P[1] - 50 * o.s, 200 * o.s, '120,255,150', .35 * cnt); } } }] }); },
  '8|INVESTOR: Intel is back!': x => { const { ctx, t } = x, tb = W_(x, 'back', EV(x, 0, .68)), A0 = [960, 1050], f = TRD.fsAt(1050);   // СРЕДНИЙ инвестор на бирже: на «back» подбрасывает телефон и ловит (delight)
    const v = V(x, { cx: 960, cy: 640, k: 1.6 }, .2, .4), HP = [A0[0] + 100 * f, A0[1] - 470 * f], u = (t - tb) / .7, fly = u > 0 && u < 1;
    const throwK = ease(u01(t, tb - .25, .2)) * (1 - ease(u01(t, tb + .7, .2))), hand = [HP[0], HP[1] - 120 * f * throwK];
    stage(x, TRD.L, v, { cast: [{ C: C.INV, at: A0, fs: f, view: 'threeQuarter', facing: 1, keys: [[0, 'happy'], [tb, 'delight']], look: fly ? [.2, -.7] : [.3, .2], R: { k: 1, to: hand },
      heldR: fly ? null : A.held(phoneChart, { abs: -Math.PI / 2 + .15, id: 'phone', scale: 1.6 }), L: { k: .6, to: [A0[0] - 160 * f, A0[1] - 600 * f] }, pose: { dy: -18 * Math.max(0, Math.sin(Math.PI * clamp((t - tb) / .5))) } }],
      over: c => { if (fly) { const P = S(v, [hand[0] + 20 * f, hand[1] - 50 * f - 330 * f * 4 * u * (1 - u)]); c.save(); c.translate(P[0], P[1]); c.rotate(u * Math.PI * 4); c.scale(f * v.k * 1.6, f * v.k * 1.6); phoneChart(c); c.restore(); A.track(c, 'phone', P, 'air'); } } }); },
  '8|AIDE: What changed?': x => { const { ctx, t } = x, A0 = [1180, 960], f = TRD.fsAt(960), sc = t > .15 ? Math.sin((t - .15) * 16) : 0, up = ease(u01(t, 0, .25));   // КРУПНО помощник: чешет затылок (question)
    const v = V(x, { cx: 1175, cy: 600, k: 2.6 }, .1, .4);
    stage(x, TRD.L, v, { blur: 3, cast: [{ C: C.AI, at: A0, fs: f, view: 'threeQuarter', facing: -1, keys: [[0, 'question']], look: [-.4, -.1], R: { k: up, to: [A0[0] + 70 * f + 10 * sc * f, A0[1] - 765 * f] }, tilt: .08 }] }); },
  '8|INVESTOR: The chart!': x => { const { ctx, t } = x, d = x.d;   // ВСТАВКА табло: палец инвестора тычет в монитор «INTC ▲▲▲»
    // ревью 2: на среднем плане рука не доставала до табло («взмах») -> крупно монитор, рука инвестора (клетчатый рукав) входит снизу-слева,
    //   указательный палец два раза тычет в линию графика; в точке касания — кольцо-всплеск. Голос «The chart!» — за кадром
    const v = V(x, { cx: 1660, cy: 558, k: 3.8 }, .1, .15), MQ = [[1614, 512], [1756, 505], [1756, 598], [1614, 603]], TP = S(v, [1690, 552]);
    const jab = q => Math.max(0, Math.sin(Math.PI * clamp((t - q) / .22))), taps = [.28, .62], push = Math.max(...taps.map(jab)), come = ease(u01(t, 0, .26));
    const off = [-150, 95], HP = [lerp(TP[0] - 520, TP[0] + off[0], come) + 40 * push, lerp(H + 260, TP[1] + off[1], come) - 26 * push];   // кисть (палец — к TP)
    stage(x, TRD.L, v, { blur: 3, back: c => { A.quad(c, v, MQ, 160, 100, (q, w, h) => { q.fillStyle = '#06160c'; q.fillRect(0, 0, w, h); intc(q, 6, h * .38, w - 12, h * .56, 'ралли', clamp(t / .6), { lw: 4, glow: 'rgba(93,255,154,.8)' });
        txt(q, 'INTC ▲▲▲', w / 2, h * .24, h * .28, { col: '#b8ffd0', glow: 'rgba(93,255,154,.8)' }); }, { glow: '93,255,154', glowA: .3 }); },
      over: c => { for (const q of taps) { const u = (t - q - .11) / .4; if (u > 0 && u < 1) { c.save(); c.strokeStyle = `rgba(150,255,190,${(1 - u).toFixed(3)})`; c.lineWidth = 8; c.beginPath(); c.arc(TP[0], TP[1], 20 + 90 * u, 0, 7); c.stroke(); c.restore(); } }
        const r = A.insertArm(c, { C: C.INV, sh: [HP[0] - 360, HP[1] + 640], hand: HP, k: 4.2, cuff: '#e8e4da', grip: 'pointF', a: Math.atan2(TP[1] - HP[1], TP[0] - HP[0]) });
        A.track(c, 'finger', r.hand, 'held'); } }); },
};
export const OVER = {};
const ALL = /^(?!lower:)/;
export const SKIP_PROPS = Object.fromEntries(Object.keys(SHOTS).map(k => [k, ALL]));
export const FLASH = { '8|Intel itself says nothing.': false };
