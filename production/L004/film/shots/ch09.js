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
import { slide, bar, V, stage, S, txt, label, tag, hangSign, bill, piggy, beacon, callGrid, flashK, legsOff, u01, ease, oBack, oCub, clamp, lerp, E, W, H, toS, glowSpot, A, INK, person } from './lib710.js';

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
// коробка с вещами (уволенный): P — низ по центру (экран), w
function box(c, P, w, o = {}) { const h = w * .62, d = h * .2; c.save(); c.translate(P[0], P[1]); c.rotate(o.a || 0); c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = Math.max(2, w * .015);
  if (o.inside) o.inside(c, w, h); c.fillStyle = '#c09058'; c.fillRect(-w / 2, -h, w, h); c.strokeRect(-w / 2, -h, w, h); c.fillStyle = '#9a7444'; c.beginPath(); c.moveTo(-w / 2, -h); c.lineTo(-w / 2 - d, -h - d * 1.4); c.lineTo(-w / 2 + d * .3, -h - d * 1.2); c.closePath(); c.fill(); c.stroke();
  c.beginPath(); c.moveTo(w / 2, -h); c.lineTo(w / 2 + d, -h - d * 1.4); c.lineTo(w / 2 - d * .3, -h - d * 1.2); c.closePath(); c.fill(); c.stroke(); c.fillStyle = 'rgba(80,50,20,.35)'; c.fillRect(-w * .45, -h * .55, w * .9, h * .1); c.restore(); }
// бейдж INTEL: P — центр, w
function badge(c, P, w, a = 0) { const h = w * 1.35; c.save(); c.translate(P[0], P[1]); c.rotate(a); c.fillStyle = '#f4f6fa'; c.strokeStyle = INK; c.lineWidth = Math.max(1.5, w * .04); rr(c, -w / 2, -h / 2, w, h, w * .08); c.fill(); c.stroke();
  c.fillStyle = '#0068b5'; c.fillRect(-w / 2, -h / 2, w, h * .28); txt(c, 'INTEL', 0, -h * .36, h * .15, { col: '#fff' }); c.fillStyle = '#c8ccd8'; c.fillRect(-w * .3, -h * .12, w * .6, h * .4); c.fillStyle = '#5a5a6a'; c.fillRect(-w * .35, h * .34, w * .7, h * .06); c.restore(); }

export const SHOTS = {
  "9|Intel's quarter is actually good.": x => { const { ctx, t } = x, tg = W_(x, 'good', EV(x, 1, 1.04)), ok = oBack(u01(t, tg, .35));   // ОБЩИЙ звонок с инвесторами: Тан у спикерфона, на экране окна инвесторов; на «good» на экране «Q3 2026 ✓»
    const v = V(x, { cx: 960, cy: 430, k: 1.3 }, .25, .5);
    stage(x, ERN.L, v, { back: c => A.quad(c, v, ERN.L.quad('screen'), 680, 320, (q, w, h) => { q.fillStyle = '#0c1018'; q.fillRect(0, 0, w, h);
        q.save(); q.translate(0, 0); callGrid(q, w * .5, h, [tile(C.INV, x, { keys: [[0, 'neutral'], [tg, 'smile']] }), tile(C.PH, x, { keys: [[0, 'stone']] }), tile(C.TR1, x, { keys: [[0, 'calm']] }), tile(C.CLK, x, { keys: [[0, 'question']] })], { active: 0 }); q.restore();
        q.fillStyle = '#0e1a34'; q.fillRect(w * .52, 8, w * .46, h - 16); txt(q, 'Q3 2026', w * .75, h * .36, 50, { col: '#e8eef8' });
        if (ok > 0) { q.save(); q.translate(w * .75, h * .66); q.scale(ok, ok); txt(q, '✓', 0, 0, 110, { col: '#5dff9a', glow: 'rgba(93,255,154,.8)' }); q.restore(); } }, { glow: '120,170,255', glowA: .12 }),
      cast: [tanCall({ keys: [[0, 'calm'], [tg + .1, 'smile']], look: [0, -.2], L: { k: 1, to: [925, 572] }, R: { k: 1, to: [1005, 572] } })] }); },
  '9|And then Intel tells investors what comes next.': x => { const { ctx, t } = x, tn = W_(x, 'next', EV(x, 0, 1.88)), pt = ease(u01(t, tn - .3, .3)), sw = oCub(u01(t, tn, .35));   // СРЕДНИЙ Тан у экрана: на «next» щёлкает пультом — слайд «NEXT QUARTER ▼» (worried)
    const v = V(x, { cx: 820, cy: 470, k: 1.6 }, .2, .5), A0 = [480, 955], f = ERN.fsAt(955);
    stage(x, ERN.L, v, { back: c => slide(c, v, (q, w, h) => { const dx = -w * sw;
        q.save(); q.translate(dx, 0); txt(q, 'DATA-CENTER  +80%', w / 2, h * .4, 44, { col: '#5dff9a' }); txt(q, 'THIS QUARTER', w / 2, h * .62, 24, { col: '#e8eef8' }); q.restore();
        if (sw > 0) { q.save(); q.translate(dx + w, 0); txt(q, 'NEXT QUARTER', w / 2, h * .45, 46, { col: '#e8eef8' }); txt(q, '▼', w / 2, h * .74, 90, { col: '#ff5a4a', glow: 'rgba(255,80,60,.7)' }); q.restore(); } }),
      cast: [{ C: C.TAN, at: A0, fs: f, view: 'threeQuarter', facing: 1, keys: [[0, 'calm'], [tn + .15, 'worried']], look: t < tn + .2 ? [.5, -.3] : [.2, 0], sp: '', R: { k: lerp(.55, 1, pt), to: [A0[0] + 150 * f, A0[1] - 560 * f - 40 * pt * f] }, heldR: A.held(x2 => { x2.fillStyle = '#1a1a20'; x2.strokeStyle = INK; x2.lineWidth = 2; rr(x2, -6, -6, 40, 12, 5); x2.fill(); x2.stroke(); x2.fillStyle = '#c83a2a'; x2.beginPath(); x2.arc(28, 0, 3.4, 0, 7); x2.fill(); }, { a: 0, id: 'clicker' }) }] }); },
  '9|PC sales are shrinking': x => { const { ctx, t } = x, ts = W_(x, 'shrinking', EV(x, 0, .7)), dr = u01(t, ts - .15, .45), sw = t > ts ? .08 * Math.exp(-(t - ts) * 2.5) * Math.sin((t - ts) * 8) : 0;   // ОБЩИЙ полупустой магазин: продавец скучает за стойкой; на «shrinking» сверху опускается табличка «PC SALES ▼»
    const v = V(x, { cx: 960, cy: 500, k: 1.2 }, .5, .5);
    stage(x, PCS.L, v, { cast: [{ C: C.CLK, ...PCS.L.stand('clerk'), view: 'front', facing: 1, keys: [[0, 'sad']], look: [0, .3], sp: '', L: { k: .8, to: [915, 560] }, R: { k: .8, to: [1005, 560] } }],
      over: c => { hangSign(c, S(v, [960, 230]), 360 * v.k, 120 * v.k, 'PC SALES ▼', { k: dr, sw, len: 40, from: 700, band: '#b0202a', size: .5 }); A.track(c, 'sign', S(v, [960, 230]), dr < 1 ? 'air' : 'placed'); } }); },
  '9|so PCs get pricier.': x => { const { ctx, t } = x, tp = W_(x, 'pricier', EV(x, 0, .68)), cr = u01(t, tp - .1, .2), nw = u01(t, tp + .12, .35);   // ВСТАВКА ценник на ПК: «$999» перечёркивается, рядом качается новый «$$$»
    const v = V(x, { cx: 1690, cy: 560, k: 2.6 }, .12, .4), sw = nw > 0 ? .25 * Math.exp(-(t - tp) * 2.5) * Math.sin((t - tp) * 9) : 0;
    stage(x, PCS.L, v, { over: c => { const P = S(v, [1600, 520]); tag(c, P, 150, '$999', { a: .15, cross: cr }); tag(c, [P[0] + 210, P[1] - 10], 170, '$$$', { a: -.1 + sw, k: nw, ink: '#b0202a', col: '#ffe08a' });
      A.track(c, 'tag', P, 'lying'); } }); },
  '9|And an accident at a factory in Israel': x => { const { ctx, t } = x;   // ОБЩИЙ фабрика ночью: мигают маячки у ворот и на крышах; у шлагбаума — две машины аварийной службы с мигалками
    const v = V(x, { cx: 960, cy: 520, k: 1.2 }, .3, .6);
    stage(x, ISR.L, v, { over: c => { const s = v.k;
      for (const [P, w] of [[[820, 760], 1], [[1150, 770], -1]]) { const Q = S(v, P), sw = 150 * s; c.save(); c.translate(Q[0], Q[1]); c.scale(w, 1); c.fillStyle = '#d8dce4'; c.strokeStyle = INK; c.lineWidth = 3; rr(c, -sw / 2, -sw * .42, sw, sw * .3, 10 * s); c.fill(); c.stroke();
        rr(c, -sw * .25, -sw * .58, sw * .45, sw * .2, 6 * s); c.fillStyle = '#9ab0c8'; c.fill(); c.stroke(); c.fillStyle = '#c8202a'; c.fillRect(-sw / 2, -sw * .26, sw, sw * .05);
        for (const dx of [-.3, .3]) { c.fillStyle = '#141418'; c.beginPath(); c.arc(dx * sw, -sw * .1, sw * .09, 0, 7); c.fill(); } c.restore();
        beacon(c, [Q[0] - 14 * s, Q[1] - 90 * s], 9 * s, t, w > 0 ? 0 : 1.7); beacon(c, [Q[0] + 14 * s, Q[1] - 90 * s], 9 * s, t + .5, w > 0 ? 3 : 2.2); }
      [[202, 472], [634, 467], [960, 457], [1738, 486]].forEach((p, i) => { const Q = S(v, p); beacon(c, Q, 8 * s, t, i * 1.3); }); } }); },
  '9|TAN: Good news and bad news.': x => { const { ctx, t } = x, fid = Math.sin(t * 9) * 4;   // СРЕДНИЙ Тан у спикерфона: нервничает, пальцы теребят край стола (nervous)
    const v = V(x, { cx: 965, cy: 470, k: 2.3 }, .15, .4);
    stage(x, ERN.L, v, { cast: [tanCall({ keys: [[0, 'nervous']], look: [0, .2], L: { k: 1, to: [925 + fid, 572] }, R: { k: 1, to: [1005 - fid, 572] } })] }); },
  '9|INVESTOR: Good news first.': x => { const { ctx, t } = x;   // КРУПНО инвестор в окне видеосвязи на экране переговорной (smile), говорит
    const v = V(x, { cx: 960, cy: 285, k: 2.65 }, .1, .4);
    stage(x, ERN.L, v, { back: c => A.quad(c, v, ERN.L.quad('screen'), 680, 320, (q, w, h) => { callGrid(q, w, h, [tile(C.INV, x, { keys: [[0, 'smile']], sp: 'INVESTOR', head: .1 })], { active: 0 });
      q.fillStyle = 'rgba(0,0,0,.55)'; q.fillRect(12, h - 44, 150, 32); txt(q, 'INVESTOR', 20, h - 28, 18, { col: '#fff', align: 'left' }); q.fillStyle = '#ff3a3a'; q.beginPath(); q.arc(w - 30, 30, 8, 0, 7); q.fill(); }, { glow: '120,170,255', glowA: .15 }) }); },
  '9|TAN: That was the good news.': x => { const { ctx, t } = x, tu = .25, tr = .55, h = ease(u01(t, tu, .3)), dn = ease(u01(t, tr + .1, .35)), off = t > tr;   // СРЕДНИЙ Тан: снимает очки (рука к лицу — очки в кисти — опускает), sad
    const v = V(x, { cx: 965, cy: 450, k: 2.5 }, .1, .4), face = [965, 580 - 470 * .4], HP = off ? [lerp(face[0] + 18, 1010, dn), lerp(face[1] + 6, 568, dn)] : [lerp(1005, face[0] + 18, h), lerp(572, face[1] + 6, h)];
    const glasses = A.held(q => { q.save(); q.rotate(Math.PI / 2 - .3); q.strokeStyle = 'rgba(150,150,160,.95)'; q.lineWidth = 3; q.fillStyle = 'rgba(190,215,235,.18)'; for (const dx of [-22, 22]) { rr(q, dx - 18, -10, 36, 20, 6); q.fill(); q.stroke(); } q.beginPath(); q.moveTo(-4, -3); q.lineTo(4, -3); q.stroke(); q.restore(); }, { abs: 0, id: 'glasses' });
    stage(x, ERN.L, v, { cast: [tanCall({ C: off ? C.TNG : C.TAN, keys: [[0, 'worried'], [tr, 'sad']], look: [0, off ? .35 : 0], L: { k: 1, to: [925, 572] }, R: { k: 1, to: HP }, heldR: off ? glasses : null })] }); },
  '9|That thousand dollars from June?': x => { const { ctx, t } = x, hug = ease(u01(t, .1, .5));   // СРЕДНИЙ зритель с раздутой копилкой «≈ $4,000» обнимает её (worried)
    const v = V(x, { cx: 860, cy: 520, k: 1.75 }, .25, .6), PG = [905, 600];
    stage(x, KIT.L, v, { cast: [{ C: C.VW, ...KIT.L.seat('seatL'), stance: 'sitR', view: 'threeQuarter', facing: 1, keys: [[0, 'worried']], look: [.6, .4], sp: '', R: { k: hug, to: [870, 525] }, L: { k: hug, to: [800, 560] } }],
      items: [{ y: 880, draw: c => { const P = S(v, PG), r = 54 * v.k * .9; piggy(c, P, r, { label: 'INTC', inflate: 1.5, facing: -1 }); label(c, [P[0] + r * 1.5, P[1] - r * 3.5], '≈ $4,000', 34, 1, { edge: '#5dff9a' }); A.track(c, 'piggy', P, 'lying'); } }] }); },
  "9|By late November, it's worth less than four hundre": x => { const { ctx, t } = x, tf = W_(x, 'four', EV(x, 0, 2.22)), df = ease(u01(t, tf - .25, .7)), inf = lerp(1.5, .78, df);   // ВСТАВКА копилка сдувается: на «four» купюры вылетают из прорези и улетают, ярлык «< $400»
    const v = V(x, { cx: 905, cy: 560, k: 3.2 }, .1, .4), wob = df > 0 && df < 1 ? .05 * Math.sin(t * 40) : 0;
    stage(x, KIT.L, v, { blur: 6, over: c => { const P = [W / 2, H * .86]; c.save(); c.translate(P[0], P[1]); c.rotate(wob); c.translate(-P[0], -P[1]); const o = piggy(c, P, 190, { label: 'INTC', inflate: inf, facing: -1, sad: df }); c.restore();
      for (let i = 0; i < 9; i++) { const u = (t - (tf - .2 + i * .09)) / 1.1; if (u <= 0 || u > 1) continue; const a = -Math.PI / 2 + (i % 2 ? 1 : -1) * (.25 + i * .08); bill(c, [o.slot[0] + Math.cos(a) * 900 * u, o.slot[1] + Math.sin(a) * 700 * u + 300 * u * u], 140, { a: u * 6 * (i % 2 ? 1 : -1), text: '100' }); }
      if (t < tf - .25) label(c, [P[0] + 520, H * .3], '≈ $4,000', 78, 1, { edge: '#5dff9a' }); else label(c, [P[0] + 520, H * .3], '< $400', 92, u01(t, tf + .3, .35), { edge: '#ff5a4a', col: '#ffd8d0' }); } }); },
  '9|New layoffs.': x => { const { ctx, t } = x, tl = W_(x, 'layoffs', EV(x, 0, .2)), A0 = [820, 985], f = COR.fsAt(985), drop = (t - tl - .05) / .3;   // СРЕДНИЙ коридор: сотрудник с коробкой; на «layoffs» роняет свой бейдж «INTEL» в коробку (sad)
    const v = V(x, { cx: 830, cy: 640, k: 1.75 }, .2, .5), BX = [A0[0] - 60 * f, A0[1] - 330 * f], HB = [A0[0] + 120 * f, A0[1] - 520 * f];
    stage(x, COR.L, v, { cast: [{ C: C.ST, at: A0, fs: f, view: 'threeQuarter', facing: 1, keys: [[0, 'sad']], look: drop > 0 ? [-.1, .7] : [.2, .4], sp: '', L: { k: 1, to: [BX[0] - 40 * f, BX[1] + 10 * f] }, R: { k: 1, to: HB },
      after: (c, o) => { const B = S(v, [BX[0] + 20 * f, BX[1] + 60 * f]), w = 260 * f * v.k; if (drop <= 0) badge(c, [o.hr[0], o.hr[1] + 30 * o.s], 46 * o.s * 1.6, .1);
        box(c, B, w, { inside: (q, w2, h2) => { if (drop > 0) { const u = clamp(drop), bp = [lerp(o.hr[0] - B[0], 10, u), lerp(o.hr[1] + 30 * o.s - B[1], -h2 * .9, u * u)]; badge(q, bp, 46 * o.s * 1.6, .1 + u * 1.2); } } }); A.track(c, 'badge', o.hr, drop > 0 ? 'placed' : 'held'); } }] }); },
  '9|Then Tan announces the first customer': x => { const { ctx, t } = x, tf = W_(x, 'first', EV(x, 1, 1.36)), up = ease(u01(t, tf - .25, .25));   // СРЕДНИЙ Тан за столом пресс-конференции: вспышки; на «first» поднимает указательный палец
    const v = V(x, { cx: 960, cy: 430, k: 1.85 }, .2, .5), fl = [.15, .6, tf + .05, tf + .3].map((q, i) => [flashK(t, q), i]);
    stage(x, PRS.L, v, { back: c => pressScreen(c, v, (q, w, h) => intelLogo(q, w, h)),
      cast: [tanPress({ keys: [[0, 'calm'], [tf, 'smug']], look: [0, 0], L: { k: 1, to: [930, PSY - 10] }, R: { k: 1, to: [lerp(1000, 1040, up), lerp(PSY - 8, PSY - 200, up)] },
        after: (c, o) => { if (up > .6) { c.save(); c.strokeStyle = INK; c.lineCap = 'round'; c.lineWidth = 9 * o.s; c.beginPath(); c.moveTo(o.hr[0], o.hr[1]); c.lineTo(o.hr[0] + 2 * o.s, o.hr[1] - 34 * o.s * up); c.stroke(); c.restore(); } } })],
      over: c => { for (const [k, i] of fl) if (k > 0) glowSpot(c, [300, 1600, 700, 1300][i], H * .92, 520, '255,255,255', .85 * k); } }); },
  "9|for Intel's most advanced factory process.": x => { const { ctx, t } = x, tp = W_(x, 'process', EV(x, 0, 1.58)), q = oBack(u01(t, tp, .35));   // ВСТАВКА экран за столом: «MOST ADVANCED PROCESS», на «process» — «FIRST CUSTOMER: ?»
    const v = V(x, { cx: 960, cy: 400, k: 1.55 }, .15, .4);
    stage(x, PRS.L, v, { back: c => pressScreen(c, v, (qq, w, h) => { txt(qq, 'MOST ADVANCED', w * .27, h * .4, h * .1, { col: '#8ab8e8' }); txt(qq, 'PROCESS', w * .27, h * .56, h * .12, { col: '#8ab8e8' });
        if (t >= tp) { txt(qq, 'FIRST', w * .73, h * .2, h * .1, { col: '#e8eef8' }); txt(qq, 'CUSTOMER:', w * .73, h * .34, h * .1, { col: '#e8eef8' }); qq.save(); qq.translate(w * .73, h * .66); qq.scale(q, q); txt(qq, '?', 0, 0, h * .5, { col: '#ffd24a', glow: 'rgba(255,210,74,.8)' }); qq.restore(); } }),
      cast: [tanPress({ keys: [[0, 'smug']], look: [0, -.4], L: { k: 1, to: [930, PSY - 10] }, R: { k: 1, to: [1000, PSY - 8] } })] }); },
  '9|Who is it?': x => { const { ctx, t } = x, A0 = [620, 1065], f = PRS.fsAt(1065), dn = ease(u01(t, .15, .35));   // КРУПНО фотограф в зале: опускает камеру от лица (question)
    const v = V(x, { cx: 640, cy: 470, k: 2.3 }, .1, .4), hy = lerp(A0[1] - 650 * f, A0[1] - 470 * f, dn);
    stage(x, PRS.L, v, { blur: 3, cast: [{ C: C.PH, at: A0, fs: f, view: 'threeQuarter', facing: 1, keys: [[0, 'stone'], [.3, 'question']], look: [.6, -.25], sp: '', R: { k: 1, to: [A0[0] + 95 * f, hy] }, L: { k: 1, to: [A0[0] + 40 * f, hy + 15 * f] },
      after: (c, o) => { pressCamera(c, o.hr[0] + 10 * o.s, o.hr[1], o.s * 1.1, 0, 1); A.track(c, 'camera', o.hr, 'held'); } }] }); },
  "9|He won't say.": x => { const { ctx, t } = x, up = ease(u01(t, 0, .25));   // СРЕДНИЙ Тан: палец к губам (smug)
    const v = V(x, { cx: 960, cy: 400, k: 2.6 }, .1, .4);
    stage(x, PRS.L, v, { back: c => pressScreen(c, v, (q, w, h) => { txt(q, 'FIRST CUSTOMER:', w * .2, h * .5, h * .1, { col: '#e8eef8' }); txt(q, '?', w * .8, h * .5, h * .6, { col: '#ffd24a', glow: 'rgba(255,210,74,.8)' }); }),
      cast: [tanPress({ keys: [[0, 'smug']], look: [0, 0], L: { k: 1, to: [930, PSY - 10] }, R: { k: up, to: [968, PSY - 158] },
        after: (c, o) => { if (up > .7) { c.save(); c.strokeStyle = INK; c.lineCap = 'round'; c.lineWidth = 8 * o.s; c.beginPath(); c.moveTo(o.hr[0], o.hr[1]); c.lineTo(o.hr[0], o.hr[1] - 30 * o.s); c.stroke(); c.restore(); } } })] }); },
  '9|The stock jumps sixteen percent in a day.': x => { const { ctx, t } = x, tj = W_(x, 'jumps', EV(x, 0, .32)), g = ease(u01(t, tj, .3)), jp = Math.max(0, Math.sin(Math.PI * clamp((t - tj - .05) / .45)));   // ОБЩИЙ трейдеры: на «jumps» табло зеленеет «INTC +16%», трейдер подпрыгивает (surprised)
    const v = V(x, { cx: 985, cy: 450, k: 1.12 }, .25, .4), f2 = TRD.fsAt(905);
    stage(x, TRD.L, v, { back: c => { const a = S(v, [640, 52]), b = S(v, [1560, 150]); c.save(); c.fillStyle = g > 0 ? `rgba(10,40,20,${(.9 * g).toFixed(2)})` : 'rgba(0,0,0,0)'; rr(c, a[0], a[1], b[0] - a[0], b[1] - a[1], 12); c.fill();
        if (g > 0) { txt(c, 'INTC +16% ▲', (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (b[1] - a[1]) * .7, { col: '#b8ffd0', glow: 'rgba(93,255,154,.9)', max: b[0] - a[0] - 20 }); glowSpot(c, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 500, '93,255,154', .4 * g); } c.restore(); },
      cast: [{ C: C.TR2, ...TRD.L.stand('trader2'), view: 'threeQuarter', facing: 1, keys: [[0, 'stone'], [tj + .05, 'surprised']], look: [.2, -.8], sp: '', R: { k: g, to: [790 + 80 * f2, 905 - 800 * f2] } },
        { C: C.TR1, ...TRD.L.stand('trader'), view: 'threeQuarter', facing: -1, keys: [[0, 'stone'], [tj + .05, 'delight']], look: [-.2, -.8], sp: '', pose: { dy: -140 * jp }, L: { k: g, to: [1180 - 120 * f2, 905 - 760 * f2 - 140 * jp * f2] }, R: { k: g, to: [1180 + 120 * f2, 905 - 760 * f2 - 140 * jp * f2] } }] }); },
};
export const OVER = {};
const ALL = /^(?!lower:)/;
export const SKIP_PROPS = Object.fromEntries(Object.keys(SHOTS).map(k => [k, ALL]));
export const FLASH = { '9|Then Tan announces the first customer': false };
