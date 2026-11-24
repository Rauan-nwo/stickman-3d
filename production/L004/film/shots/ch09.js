// film/shots/ch09.js — постановка гл. 9 «The Crash» L004 (исполнитель C). Ключ — 'глава|начало текста'.
// Локации: L21 звонок (earnings_call), L02 магазин ПК (pcstore), L22 фабрика в Израиле (fab_israel), L05 кухня (kitchen), L16 коридор (corridor),
// L18 пресс-зал (press), L17 биржа (trading). 3D #278 — у 3D-агента. Реплики: TAN «Good news and bad news.», «That was the good news.»; INVESTOR «Good news first.».
import * as ERN from '../staging/earnings_call.js';
import * as PCS from '../staging/pcstore.js';
import * as ISR from '../staging/fab_israel.js';
import * as KIT from '../staging/kitchen.js';
import * as COR from '../staging/corridor.js';
import * as PRS from '../staging/press.js';
import * as TRD from '../staging/trading.js';
import { tan, investor4, viewer, staffer, photographer4, trader, trader2 } from '../chars_L4.js';
import { staffer2 } from '../chars_B.js';
import { tanNoGl } from '../chars_C.js';
import { pressCamera } from '../props.js';
import { W_, EV } from './common.js';
import { slide, bar, aim, V, stage, S, txt, label, tag, hangSign, armsLit, glumMouth, bill, piggy, beacon, callGrid, flashK, legsOff, u01, ease, oBack, oCub, clamp, lerp, E, W, H, toS, glowSpot, A, INK, person } from './lib710.js';

const C = { TAN: tan(), TNG: tanNoGl(), INV: investor4(), VW: viewer(), CLK: staffer(), ST: staffer2(), PH: photographer4(), TR1: trader(), TR2: trader2() };
const rr = (c, x, y, w, h, r) => { c.beginPath(); c.roundRect(x, y, w, h, r); };
// Тан за столом переговорной у спикерфона (сиденье b2)
const tanCall = (o = {}) => ({ C: C.TAN, ...ERN.L.seat('b2'), stance: 'sitR', view: 'front', facing: 1, pose: legsOff, keys: [[0, 'calm']], ...o });
// Тан за столом пресс-конференции
const PSY = 548;   // сиденье ниже разметки: корпус уходит за край стола (иначе «парит» над скатертью)
const tanPress = (o = {}) => ({ C: C.TAN, ...PRS.L.seat('chair'), at: [960, PSY], stance: 'sitR', view: 'front', facing: 1, pose: legsOff, keys: [[0, 'calm']], sp: '', ...o });
// окно видеосвязи: живой герой бюстом (рот по своим словам)
const tile = (Cc, x, o = {}) => (q, w, h) => A.portrait(q, w, h, (c, at, fs) => person(c, A.V1, x.t, x.T, { C: Cc, at, fs, view: 'front', keys: o.keys || [[0, 'smile']], sp: o.sp ?? '', light: [-1, -.5] }), { head: o.head ?? .3, bg0: o.bg0 || '#3a4660', bg1: '#141a28' });
// экран пресс-зала (панель за столом): draw(q, w, h)
const PSQ = [[332, 246], [1588, 246], [1588, 562], [332, 562]];
const pressScreen = (c, v, draw) => A.quad(c, v, PSQ, 1256, 316, (q, w, h) => { const g = q.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#0a2a3a'); g.addColorStop(1, '#06141e'); q.fillStyle = g; q.fillRect(0, 0, w, h); draw(q, w, h); }, { glow: '120,200,255', glowA: .1 });
const intelLogo = (q, w, h, a = .6) => txt(q, 'intel', w * .8, h / 2, h * .3, { col: `rgba(120,180,255,${a})`, w: 800 });
// ревью 1: надписи экрана на одних местах в #293 и #295; «?» справа от стаканов и микрофонов (экран за столом — над ними не рисуем)
const firstCustomer = (q, w, h, k = 1) => { txt(q, 'MOST ADVANCED', w * .27, h * .4, h * .1, { col: '#8ab8e8' }); txt(q, 'PROCESS', w * .27, h * .56, h * .12, { col: '#8ab8e8' });
  if (k <= 0) return; txt(q, 'FIRST', w * .78, h * .12, h * .1, { col: '#e8eef8' }); txt(q, 'CUSTOMER:', w * .78, h * .25, h * .1, { col: '#e8eef8' });
  q.save(); q.translate(w * .78, h * .5); q.scale(k, k); txt(q, '?', 0, 0, h * .34, { col: '#ffd24a', glow: 'rgba(255,210,74,.8)' }); q.restore(); };
// коробка с вещами (уволенный): P — низ по центру (экран), w
function box(c, P, w, o = {}) { const h = w * .62, d = h * .2; c.save(); c.translate(P[0], P[1]); c.rotate(o.a || 0); c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = Math.max(2, w * .015);
  if (o.inside) o.inside(c, w, h); c.fillStyle = '#c09058'; c.fillRect(-w / 2, -h, w, h); c.strokeRect(-w / 2, -h, w, h); c.fillStyle = '#9a7444'; c.beginPath(); c.moveTo(-w / 2, -h); c.lineTo(-w / 2 - d, -h - d * 1.4); c.lineTo(-w / 2 + d * .3, -h - d * 1.2); c.closePath(); c.fill(); c.stroke();
  c.beginPath(); c.moveTo(w / 2, -h); c.lineTo(w / 2 + d, -h - d * 1.4); c.lineTo(w / 2 - d * .3, -h - d * 1.2); c.closePath(); c.fill(); c.stroke(); c.fillStyle = 'rgba(80,50,20,.35)'; c.fillRect(-w * .45, -h * .55, w * .9, h * .1); c.restore(); }
// бейдж INTEL: P — центр, w
// ревью 2 (#277): «полупустой магазин» без новой генерации — коробки на стеллажах плейта закрашены задником полок, остались редкие (плейт-координаты).
//   Ряды 1–2 боковых секций и верхний ряд средней (ниже — продавец, касса и цветы плейта; третий ряд закрыт компьютерами)
const SHELF_BAYS = [[289, 438], [461, 603], [624, 747], [787, 1144], [1181, 1322], [1331, 1482], [1491, 1642]], SHELF_ROWS = [[397, 442], [462, 507]];
const SHELF_KEEP = [[.15, .32], [.62, .7], [.05, .18], [.8, .92], [.4, .52], [.0, .1], [.55, .68], [.86, 1], [.3, .4], [.7, .78], [.1, .22], [.64, .74], [.45, .6], [.9, 1]];   // что остаётся на полке (доли ширины)
function emptyShelves(c, v) { c.save(); let n = 0;
  SHELF_BAYS.forEach(([x0, x1], b) => SHELF_ROWS.forEach(([y0, y1], r) => { if (b === 3 && r === 1) return; const keep = SHELF_KEEP[n++ % SHELF_KEEP.length], segs = [[0, keep[0]], [keep[1], 1]];
    for (const [a, z] of segs) { if (z - a < .02) continue; const P0 = S(v, [lerp(x0, x1, a), y0]), P1 = S(v, [lerp(x0, x1, z), y1]), g = c.createLinearGradient(0, P0[1], 0, P1[1]);
      g.addColorStop(0, 'rgb(96,66,61)'); g.addColorStop(.45, 'rgb(70,52,61)'); g.addColorStop(1, 'rgb(58,46,61)'); c.fillStyle = g; c.fillRect(P0[0], P0[1], P1[0] - P0[0], P1[1] - P0[1]); } }));
  c.restore(); }
function badge(c, P, w, a = 0) { const h = w * 1.35; c.save(); c.translate(P[0], P[1]); c.rotate(a); c.fillStyle = '#f4f6fa'; c.strokeStyle = INK; c.lineWidth = Math.max(1.5, w * .04); rr(c, -w / 2, -h / 2, w, h, w * .08); c.fill(); c.stroke();
  c.fillStyle = '#0068b5'; c.fillRect(-w / 2, -h / 2, w, h * .28); txt(c, 'INTEL', 0, -h * .36, h * .15, { col: '#fff' }); c.fillStyle = '#c8ccd8'; c.fillRect(-w * .3, -h * .12, w * .6, h * .4); c.fillStyle = '#5a5a6a'; c.fillRect(-w * .35, h * .34, w * .7, h * .06); c.restore(); }

export const SHOTS = {
  "9|Intel's quarter is actually good.": x => { const { ctx, t } = x, tg = W_(x, 'good', EV(x, 1, 1.04)), ok = oBack(u01(t, tg, .35));   // ОБЩИЙ звонок с инвесторами: Тан у спикерфона, на экране окна инвесторов; на «good» на экране «Q3 2026 ✓»
    const v = V(x, { cx: 960, cy: 430, k: 1.3 }, .25, .12);   // ревью 1: наезд слабее (верхний ряд окон не срезается), в окнах четыре разных рисунка
    stage(x, ERN.L, v, { back: c => A.quad(c, v, ERN.L.quad('screen'), 680, 320, (q, w, h) => { q.fillStyle = '#0c1018'; q.fillRect(0, 0, w, h);
        q.save(); q.translate(0, 0); callGrid(q, w * .5, h, [tile(C.INV, x, { keys: [[0, 'neutral'], [tg, 'smile']] }), tile(C.PH, x, { keys: [[0, 'stone']] }), tile(C.ST, x, { keys: [[0, 'calm']], bg0: '#4a3a5a' }), tile(C.CLK, x, { keys: [[0, 'question']], bg0: '#3a5a4a' })], { active: 0 }); q.restore();
        q.fillStyle = '#0e1a34'; q.fillRect(w * .52, 8, w * .46, h - 16); txt(q, 'Q3 2026', w * .75, h * .36, 50, { col: '#e8eef8' });
        if (ok > 0) { q.save(); q.translate(w * .75, h * .66); q.scale(ok, ok); txt(q, '✓', 0, 0, 110, { col: '#5dff9a', glow: 'rgba(93,255,154,.8)' }); q.restore(); } }, { glow: '120,170,255', glowA: .12 }),
      cast: [tanCall({ keys: [[0, 'calm'], [tg + .1, 'smile']], look: [0, -.2], L: { k: 1, to: [925, 572] }, R: { k: 1, to: [1005, 572] } })] }); },
  '9|And then Intel tells investors what comes next.': x => { const { ctx, t } = x, tn = W_(x, 'next', EV(x, 0, 1.88)), pt = ease(u01(t, tn - .3, .3)), sw = oCub(u01(t, tn, .35));   // СРЕДНИЙ Тан у экрана: на «next» щёлкает пультом — слайд «NEXT QUARTER ▼» (worried)
    // ревью 1: кадр выше и левее (голова не у кромки), пульт ×1.5 в вытянутой к экрану руке, щелчок на «next» — огонёк пульта и толчок кисти
    const v = V(x, { cx: 760, cy: 418, k: 1.5 }, .2, .2), A0 = [480, 955], f = ERN.fsAt(955), jab = t > tn - .05 && t < tn + .2 ? Math.sin(Math.PI * (t - tn + .05) / .25) : 0;
    stage(x, ERN.L, v, { back: c => slide(c, v, (q, w, h) => { const dx = -w * sw;
        q.save(); q.translate(dx, 0); txt(q, 'DATA-CENTER  +80%', w / 2, h * .4, 44, { col: '#5dff9a' }); txt(q, 'THIS QUARTER', w / 2, h * .62, 24, { col: '#e8eef8' }); q.restore();
        if (sw > 0) { q.save(); q.translate(dx + w, 0); txt(q, 'NEXT QUARTER', w / 2, h * .45, 46, { col: '#e8eef8' }); txt(q, '▼', w / 2, h * .74, 90, { col: '#ff5a4a', glow: 'rgba(255,80,60,.7)' }); q.restore(); } }),
      cast: [{ C: C.TAN, at: A0, fs: f, view: 'threeQuarter', facing: 1, keys: [[0, 'calm'], [tn + .15, 'worried']], look: t < tn + .2 ? [.5, -.3] : [.2, 0], sp: '', R: { k: lerp(.35, 1, pt), to: aim(A0, f, [880, 260], 190 + 14 * jab) }, heldR: A.held(x2 => { x2.fillStyle = '#1a1a20'; x2.strokeStyle = INK; x2.lineWidth = 2; rr(x2, -6, -6, 40, 12, 5); x2.fill(); x2.stroke(); x2.fillStyle = jab > 0 ? '#ff6a4a' : '#c83a2a'; x2.beginPath(); x2.arc(28, 0, jab > 0 ? 5 : 3.4, 0, 7); x2.fill(); }, { a: 0, id: 'clicker', scale: 2.4 }) }],
      over: (c, r) => { if (jab > 0 && r[0]) { const P = r[0].hr; glowSpot(c, P[0] + 40 * r[0].s, P[1] - 10 * r[0].s, 90, '255,110,80', .8 * jab); } } }); },
  '9|PC sales are shrinking': x => { const { ctx, t } = x, ts = W_(x, 'shrinking', EV(x, 0, .7)), dr = u01(t, ts - .15, .45), sw = t > ts ? .08 * Math.exp(-(t - ts) * 2.5) * Math.sin((t - ts) * 8) : 0;   // ОБЩИЙ полупустой магазин: продавец скучает за стойкой; на «shrinking» сверху опускается табличка «PC SALES ▼»
    const v = V(x, { cx: 960, cy: 500, k: 1.2 }, .5, .5);
    stage(x, PCS.L, v, { back: c => emptyShelves(c, v), cast: [{ C: C.CLK, ...PCS.L.stand('clerk'), view: 'front', facing: 1, keys: [[0, 'sad']], look: [0, .3], sp: '', L: { k: .8, to: [915, 560] }, R: { k: .8, to: [1005, 560] } }],
      over: c => { hangSign(c, S(v, [960, 230]), 360 * v.k, 120 * v.k, 'PC SALES ▼', { k: dr, sw, len: 40, from: 700, band: '#b0202a', size: .5 }); A.track(c, 'sign', S(v, [960, 230]), dr < 1 ? 'air' : 'placed'); } }); },
  '9|so PCs get pricier.': x => { const { ctx, t } = x, tp = W_(x, 'pricier', EV(x, 0, .68)), cr = u01(t, tp - .1, .2), nw = u01(t, tp + .12, .35);   // ВСТАВКА ценник на ПК: «$999» перечёркивается, рядом качается новый «$$$»
    const v = V(x, { cx: 1690, cy: 560, k: 2.6 }, .12, .4), sw = nw > 0 ? .25 * Math.exp(-(t - tp) * 2.5) * Math.sin((t - tp) * 9) : 0;
    // ревью 1: новый ценник на той же нитке (тот же гвоздик), непрозрачный: съезжает по нитке и качается поверх старого
    stage(x, PCS.L, v, { over: c => { const P = S(v, [1600, 520]); tag(c, P, 150, '$999', { a: .15 + (nw > 0 ? .25 * oCub(nw) : 0), cross: cr });
      if (nw > 0) { c.save(); c.beginPath(); c.rect(0, P[1] + 4, W, H); c.clip(); c.translate(0, -(1 - oCub(nw)) * 160); tag(c, P, 170, '$$$', { a: -.18 + sw, k: 1, ink: '#b0202a', col: '#ffe08a' }); c.restore(); }
      c.fillStyle = '#8a8a92'; c.strokeStyle = INK; c.lineWidth = 2; c.beginPath(); c.arc(P[0], P[1], 6, 0, 7); c.fill(); c.stroke();
      A.track(c, 'tag', P, 'lying'); } }); },
  '9|And an accident at a factory in Israel': x => { const { ctx, t } = x;   // ОБЩИЙ фабрика ночью: мигают маячки у ворот и на крышах; у шлагбаума — две машины аварийной службы с мигалками
    const v = V(x, { cx: 960, cy: 520, k: 1.2 }, .3, .6);
    // ревью 1: «авария» читается — дым столбом над корпусом, оранжевое зарево под ним; мигалки машин красно-синие и крупнее
    stage(x, ISR.L, v, { back: c => { const B = S(v, [1120, 420]); glowSpot(c, B[0], B[1], 520 * v.k, '255,120,40', .55 + .12 * Math.sin(t * 9) + .08 * Math.sin(t * 23)); },
      over: c => { const s = v.k, B = S(v, [1120, 425]);
      c.save(); for (let i = 0; i < 16; i++) { const u = ((t * .32 + i / 16) % 1), x0 = B[0] + (u * 170 + Math.sin(i * 2.3 + t * 1.4) * 26) * s, y0 = B[1] - u * 470 * s, r = (26 + u * 95) * s;
        const g = c.createRadialGradient(x0, y0 + r * .4, r * .1, x0, y0, r); g.addColorStop(0, `rgba(150,90,60,${(.55 * (1 - u)).toFixed(3)})`); g.addColorStop(.6, `rgba(52,48,56,${(.62 * (1 - u * .8)).toFixed(3)})`); g.addColorStop(1, 'rgba(40,38,46,0)');
        c.fillStyle = g; c.beginPath(); c.arc(x0, y0, r, 0, 7); c.fill(); } c.restore();
      glowSpot(c, B[0], B[1] + 10 * s, 160 * s, '255,170,60', .5 + .2 * Math.sin(t * 13));
      for (const [P, w] of [[[820, 760], 1], [[1150, 770], -1]]) { const Q = S(v, P), sw = 150 * s; c.save(); c.translate(Q[0], Q[1]); c.scale(w, 1); c.fillStyle = '#d8dce4'; c.strokeStyle = INK; c.lineWidth = 3; rr(c, -sw / 2, -sw * .42, sw, sw * .3, 10 * s); c.fill(); c.stroke();
        rr(c, -sw * .25, -sw * .58, sw * .45, sw * .2, 6 * s); c.fillStyle = '#9ab0c8'; c.fill(); c.stroke(); c.fillStyle = '#c8202a'; c.fillRect(-sw / 2, -sw * .26, sw, sw * .05);
        for (const dx of [-.3, .3]) { c.fillStyle = '#141418'; c.beginPath(); c.arc(dx * sw, -sw * .1, sw * .09, 0, 7); c.fill(); } c.restore();
        beacon(c, [Q[0] - 16 * s, Q[1] - 92 * s], 13 * s, t, w > 0 ? 0 : 1.7, '255,40,40'); beacon(c, [Q[0] + 16 * s, Q[1] - 92 * s], 13 * s, t + .5, w > 0 ? 3 : 2.2, '60,120,255'); }
      [[202, 472], [634, 467], [960, 457], [1738, 486]].forEach((p, i) => { const Q = S(v, p); beacon(c, Q, 8 * s, t, i * 1.3); }); } }); },
  '9|TAN: Good news and bad news.': x => { const { ctx, t } = x, fid = Math.sin(t * 9) * 4;   // СРЕДНИЙ Тан у спикерфона: нервничает, пальцы теребят край стола (nervous)
    const v = V(x, { cx: 965, cy: 470, k: 2.3 }, .15, .4);
    stage(x, ERN.L, v, { cast: [tanCall({ keys: [[0, 'nervous']], look: [0, .2], mouth: glumMouth('TAN', x.T, 'wavy'), L: { k: 1, to: [925 + fid, 572] }, R: { k: 1, to: [1005 - fid, 572] } })],   // ревью 1: липфлап без улыбки
      over: (c, r) => armsLit(c, r[0], { forearm: true }) }); },
  '9|INVESTOR: Good news first.': x => { const { ctx, t } = x;   // КРУПНО инвестор в окне видеосвязи на экране переговорной (smile), говорит
    const v = V(x, { cx: 960, cy: 285, k: 2.65 }, .1, .4);
    stage(x, ERN.L, v, { back: c => A.quad(c, v, ERN.L.quad('screen'), 680, 320, (q, w, h) => { callGrid(q, w, h, [tile(C.INV, x, { keys: [[0, 'smile']], sp: 'INVESTOR', head: .1 })], { active: 0 });
      q.fillStyle = 'rgba(0,0,0,.55)'; q.fillRect(12, h - 44, 150, 32); txt(q, 'INVESTOR', 20, h - 28, 18, { col: '#fff', align: 'left' }); q.fillStyle = '#ff3a3a'; q.beginPath(); q.arc(w - 30, 30, 8, 0, 7); q.fill(); }, { glow: '120,170,255', glowA: .15 }) }); },
  '9|TAN: That was the good news.': x => { const { ctx, t } = x, tu = .2, tr = .5, h = ease(u01(t, tu, .3)), dn = ease(u01(t, tr + .1, .35)), off = t > tr;   // СРЕДНИЙ Тан: снимает очки (рука к дужке у виска — очки в кисти — опускает), sad
    // ревью 1: лицо sad с первого кадра, липфлап без улыбки, без моргания (кисть у виска, а не на глазу — «подмигивал»); очки крупнее, видны в кисти у груди
    const v = V(x, { cx: 965, cy: 450, k: 2.5 }, .1, .4), face = [965, 580 - 470 * .4], TP = [face[0] + 56, face[1] - 4], HP = off ? [lerp(TP[0], 1000, dn), lerp(TP[1], 530, dn)] : [lerp(1005, TP[0], h), lerp(572, TP[1], h)];
    const glasses = A.held(q => { q.save(); q.translate(-56, 8); q.strokeStyle = 'rgba(200,204,214,.98)'; q.lineWidth = 4; q.fillStyle = 'rgba(200,225,245,.35)'; for (const dx of [-24, 24]) { rr(q, dx - 20, -12, 40, 24, 7); q.fill(); q.stroke(); } q.beginPath(); q.moveTo(-4, -4); q.lineTo(4, -4); q.moveTo(44, -4); q.lineTo(56, -8); q.stroke(); q.restore(); }, { abs: 0, id: 'glasses' });
    stage(x, ERN.L, v, { cast: [tanCall({ C: off ? C.TNG : C.TAN, keys: [[0, 'sad']], blinkOff: true, mouth: glumMouth('TAN', x.T, 'frown'), look: [0, off ? .35 : .1], L: { k: 1, to: [925, 572] }, R: { k: 1, to: HP }, heldR: off ? glasses : null })],
      over: (c, r) => armsLit(c, r[0], { forearm: true }) }); },
  '9|That thousand dollars from June?': x => { const { ctx, t } = x, hug = ease(u01(t, .1, .5));   // СРЕДНИЙ зритель с раздутой копилкой «≈ $4,000» обнимает её (worried)
    // ревью 1: копилка того же объёма, что в конце #266 (≈ 1.55 × копилка #265)
    const v = V(x, { cx: 880, cy: 500, k: 1.6 }, .25, .3), PG = [925, 600];
    stage(x, KIT.L, v, { cast: [{ C: C.VW, ...KIT.L.seat('seatL'), stance: 'sitR', view: 'threeQuarter', facing: 1, keys: [[0, 'worried']], look: [.6, .4], sp: '', R: { k: hug, to: [842, 468] }, L: { k: hug, to: [836, 540] } }],
      over: (c, r) => armsLit(c, r[0], { forearm: true, cuff: false, rim: 0 }),   // кисти обнимают копилку поверх её бока
      items: [{ y: 880, draw: c => { const P = S(v, PG), r = 60 * v.k; piggy(c, P, r, { label: 'INTC', inflate: 1.5, facing: -1 }); label(c, [P[0] + r * 1.5, P[1] - r * 3.5], '≈ $4,000', 34, 1, { edge: '#5dff9a' }); A.track(c, 'piggy', P, 'lying'); } }] }); },
  "9|By late November, it's worth less than four hundre": x => { const { ctx, t } = x, tf = W_(x, 'four', EV(x, 0, 2.22)), df = ease(u01(t, tf - .25, .7)), inf = lerp(1.5, .78, df);   // ВСТАВКА копилка сдувается: на «four» купюры вылетают из прорези и улетают, ярлык «< $400»
    const v = V(x, { cx: 905, cy: 560, k: 3.2 }, .1, .4), wob = df > 0 && df < 1 ? .05 * Math.sin(t * 40) : 0;
    stage(x, KIT.L, v, { blur: 6, over: c => { const P = [W / 2, H * .86]; c.save(); c.translate(P[0], P[1]); c.rotate(wob); c.translate(-P[0], -P[1]); const o = piggy(c, P, 190, { label: 'INTC', inflate: inf, facing: -1, sad: df }); c.restore();
      for (let i = 0; i < 9; i++) { const u = (t - (tf - .2 + i * .09)) / 1.1; if (u <= 0 || u > 1) continue; const a = -Math.PI / 2 + (i % 2 ? 1 : -1) * (.25 + i * .08); bill(c, [o.slot[0] + Math.cos(a) * 900 * u, o.slot[1] + Math.sin(a) * 700 * u + 300 * u * u], 140, { a: u * 6 * (i % 2 ? 1 : -1), text: '100' }); }
      if (t < tf - .25) label(c, [P[0] + 520, H * .3], '≈ $4,000', 78, 1, { edge: '#5dff9a' }); else label(c, [P[0] + 520, H * .3], '< $400', 92, u01(t, tf + .3, .35), { edge: '#ff5a4a', col: '#ffd8d0' }); } }); },
  '9|New layoffs.': x => { const { ctx, t } = x, tl = W_(x, 'layoffs', EV(x, 0, .2)), A0 = [820, 985], f = COR.fsAt(985), drop = (t - tl - .05) / .3;   // СРЕДНИЙ коридор: сотрудник с коробкой; на «layoffs» роняет свой бейдж «INTEL» в коробку (sad)
    // ревью 1: коробку держат обе кисти за бока (кисти поверх коробки); бейдж на шнурке висит из кисти и падает в коробку вместе со шнурком; потом кисть берёт коробку
    const v = V(x, { cx: 830, cy: 610, k: 1.75 }, .2, .5), BB = [A0[0] - 20 * f, A0[1] - 335 * f], bw = 250 * f, bh = bw * .62;
    const SL = [BB[0] - bw / 2 - 4 * f, BB[1] - bh * .45], SR = [BB[0] + bw / 2 + 4 * f, BB[1] - bh * .45], HB = [A0[0] + 110 * f, A0[1] - 560 * f], back = ease(u01(t, tl + .4, .3));
    const lanyard = (q, P, sc, a) => { q.save(); q.translate(P[0], P[1]); q.rotate(a); q.strokeStyle = '#1f62c8'; q.lineWidth = 3.2 * sc; q.lineJoin = 'round'; q.beginPath(); q.moveTo(-10 * sc, -30 * sc); q.lineTo(0, -88 * sc); q.lineTo(10 * sc, -30 * sc); q.stroke(); q.restore(); };
    stage(x, COR.L, v, { cast: [{ C: C.ST, at: A0, fs: f, view: 'threeQuarter', facing: 1, keys: [[0, 'sad']], look: drop > 0 ? [-.1, .7] : [.2, .4], sp: '', L: { k: 1, to: SL }, R: { k: 1, to: drop > 0 ? [lerp(HB[0], SR[0], back), lerp(HB[1], SR[1], back)] : HB },
      after: (c, o) => { const B = S(v, BB), w = bw * v.k, s = o.s, bs = 46 * s * 1.6, hang = [o.hr[0], o.hr[1] + 88 * s];
        if (drop <= 0) { lanyard(c, hang, s, .06 * Math.sin(t * 5)); badge(c, hang, bs, .06 * Math.sin(t * 5)); }
        box(c, B, w, { inside: (q, w2, h2) => { if (drop > 0) { const u = clamp(drop), bp = [lerp(hang[0] - B[0], 10, u), lerp(hang[1] - B[1], -h2 * .55, u * u)], a = .1 + u * 1.1; lanyard(q, bp, s, a); badge(q, bp, bs, a); } } });
        for (const [h, on] of [[o.hl, true], [o.hr, drop > 0 && back > .9]]) if (on) { c.fillStyle = INK; c.beginPath(); c.arc(h[0], h[1], 12 * s, 0, 7); c.fill(); }
        const fall = drop > 0 ? [B[0] + lerp(hang[0] - B[0], 10, clamp(drop)), B[1] + lerp(hang[1] - B[1], -bh * v.k * .55, clamp(drop) ** 2)] : hang;
        A.track(c, 'badge', fall, drop > 0 ? (drop >= 1 ? 'placed' : 'air') : 'held'); } }] }); },
  '9|Then Tan announces the first customer': x => { const { ctx, t } = x, tf = W_(x, 'first', EV(x, 1, 1.36)), up = ease(u01(t, tf - .25, .25));   // СРЕДНИЙ Тан за столом пресс-конференции: вспышки; на «first» поднимает указательный палец
    const v = V(x, { cx: 960, cy: 430, k: 1.85 }, .2, .5), fl = [.15, .6, tf + .05, tf + .22, tf + .42].map((q, i) => [flashK(t, q), i]);   // ревью 1: на «first» три вспышки подряд, ярче
    stage(x, PRS.L, v, { back: c => pressScreen(c, v, (q, w, h) => intelLogo(q, w, h)),
      cast: [tanPress({ keys: [[0, 'calm'], [tf, 'smug']], look: [0, 0], L: { k: 1, to: [930, PSY - 10] }, R: { k: 1, to: [lerp(1000, 1040, up), lerp(PSY - 8, PSY - 200, up)] },
        after: (c, o) => { if (up > .6) { c.save(); c.strokeStyle = INK; c.lineCap = 'round'; c.lineWidth = 9 * o.s; c.beginPath(); c.moveTo(o.hr[0], o.hr[1]); c.lineTo(o.hr[0] + 2 * o.s, o.hr[1] - 34 * o.s * up); c.stroke(); c.restore(); } } })],
      over: c => { for (const [k, i] of fl) if (k > 0) { glowSpot(c, [300, 1600, 700, 1300, 420][i], H * .8, 800, '255,255,255', .95 * k); c.save(); c.fillStyle = `rgba(255,255,255,${(.18 * k).toFixed(3)})`; c.fillRect(0, 0, W, H); c.restore(); } } }); },
  "9|for Intel's most advanced factory process.": x => { const { ctx, t } = x, tp = W_(x, 'process', EV(x, 0, 1.58)), q = oBack(u01(t, tp, .35));   // ВСТАВКА экран за столом: «MOST ADVANCED PROCESS», на «process» — «FIRST CUSTOMER: ?»
    const v = V(x, { cx: 960, cy: 400, k: 1.55 }, .15, .15);
    stage(x, PRS.L, v, { back: c => pressScreen(c, v, (qq, w, h) => firstCustomer(qq, w, h, t >= tp ? Math.max(.01, q) : 0)),
      cast: [tanPress({ keys: [[0, 'smug']], look: [0, -.4], L: { k: 1, to: [930, PSY - 10] }, R: { k: 1, to: [1000, PSY - 8] } })] }); },
  '9|Who is it?': x => { const { ctx, t } = x, A0 = [620, 1065], f = PRS.fsAt(1065), dn = ease(u01(t, .15, .35));   // КРУПНО фотограф в зале: опускает камеру от лица (question)
    const v = V(x, { cx: 640, cy: 470, k: 2.3 }, .1, .4), hy = lerp(A0[1] - 650 * f, A0[1] - 470 * f, dn);
    stage(x, PRS.L, v, { blur: 3, cast: [{ C: C.PH, at: A0, fs: f, view: 'threeQuarter', facing: 1, keys: [[0, 'stone'], [.3, 'question']], look: [.6, -.25], sp: '', R: { k: 1, to: [A0[0] + 95 * f, hy] }, L: { k: 1, to: [A0[0] + 40 * f, hy + 15 * f] },
      after: (c, o) => { pressCamera(c, o.hr[0] + 10 * o.s, o.hr[1], o.s * 1.1, 0, 1); A.track(c, 'camera', o.hr, 'held'); } }] }); },
  "9|He won't say.": x => { const { ctx, t } = x, up = ease(u01(t, 0, .25));   // СРЕДНИЙ Тан: палец к губам (smug)
    // ревью 1: кадр шире (надписи экрана на тех же местах, что в #293), кисть у подбородка, палец вертикально к губам
    // ревью 2 Н2: «MOST ADVANCED» срезалось левой кромкой -> кадр левее; палец — светлый (как кисть, с контуром), вертикально поперёк губ
    const v = V(x, { cx: 962, cy: 395, k: 2.05 }, .1, .2);
    stage(x, PRS.L, v, { back: c => pressScreen(c, v, (q, w, h) => firstCustomer(q, w, h, 1)),
      cast: [tanPress({ keys: [[0, 'smug']], look: [.1, 0], mouth: 'o', L: { k: 1, to: [930, PSY - 10] }, R: { k: up, to: [955, PSY - 128] },
        after: (c, o) => { if (up > .7) { const L = 58 * o.s * clamp((up - .7) / .3), fw = 13 * o.s; c.save(); c.lineJoin = 'round'; c.fillStyle = '#f7f4ef'; c.strokeStyle = INK; c.lineWidth = Math.max(1.5, 2.6 * o.s);
          c.beginPath(); c.roundRect(o.hr[0] - fw / 2, o.hr[1] - 8 * o.s - L, fw, L + 8 * o.s, fw / 2); c.fill(); c.stroke(); c.restore(); } } })] }); },
  '9|The stock jumps sixteen percent in a day.': x => { const { ctx, t } = x, tj = W_(x, 'jumps', EV(x, 0, .32)), g = ease(u01(t, tj, .3)), jp = Math.max(0, Math.sin(Math.PI * clamp((t - tj - .05) / .45)));   // ОБЩИЙ трейдеры: на «jumps» табло зеленеет «INTC +16%», трейдер подпрыгивает (surprised)
    const v = V(x, { cx: 985, cy: 450, k: 1.12 }, .25, .12), f2 = TRD.fsAt(905);   // ревью 1: наезд слабее — табло не срезается
    stage(x, TRD.L, v, { back: c => { const a = S(v, [640, 52]), b = S(v, [1560, 150]); c.save(); c.fillStyle = g > 0 ? `rgba(10,40,20,${(.9 * g).toFixed(2)})` : 'rgba(0,0,0,0)'; rr(c, a[0], a[1], b[0] - a[0], b[1] - a[1], 12); c.fill();
        if (g > 0) { txt(c, 'INTC +16% ▲', (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (b[1] - a[1]) * .7, { col: '#b8ffd0', glow: 'rgba(93,255,154,.9)', max: b[0] - a[0] - 20 }); glowSpot(c, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 500, '93,255,154', .4 * g); } c.restore(); },
      cast: [{ C: C.TR2, ...TRD.L.stand('trader2'), view: 'threeQuarter', facing: 1, keys: [[0, 'stone'], [tj + .05, 'surprised']], look: [.2, -.8], sp: '', R: { k: g, to: [790 + 80 * f2, 905 - 800 * f2] } },
        { C: C.TR1, ...TRD.L.stand('trader'), view: 'threeQuarter', facing: -1, keys: [[0, 'stone'], [tj + .05, 'delight']], look: [-.2, -.8], sp: '', pose: { dy: -140 * jp }, L: { k: g, to: [1180 - 120 * f2, 905 - 760 * f2 - 140 * jp * f2] }, R: { k: g, to: [1180 + 120 * f2, 905 - 760 * f2 - 140 * jp * f2] } }] }); },
};
export const OVER = {};
const ALL = /^(?!lower:)/;
export const SKIP_PROPS = Object.fromEntries(Object.keys(SHOTS).map(k => [k, ALL]));
export const FLASH = { '9|Then Tan announces the first customer': false };
