// film/shots/ch05.js — постановка гл. 5 «Miss #4: Apple Walks Out» L004 (исполнитель B, гл. 4–6). Ключ плана — 'глава|начало текста' (film/keys.js).
// Рисовальщик: x => {...}, x = { ctx, s, t, d, T, cam, camAt, solo, API }. Время — по словам (W_, EV), без секунд руками.
// Локации: L04 кабинет Apple (apple11), L12 WWDC (wwdc), L10 TSMC (tsmc_fab), L05 кухня (kitchen), L20 редакция (newsroom), L09 цех Intel (intel_fab),
// L07 SIGGRAPH (event_hall), L03 кабинет CEO Intel (intel_ceo). Шаблоны (T-*) — ядро. Надписи события — постановка -> SKIP_PROPS (подписи — ядро).
// Сквозной штамп: оттиск ложится на плоскость предмета (stampMark), на #172 — печать в руке.
import * as APL from '../staging/apple11.js';
import * as WW from '../staging/wwdc.js';
import * as TS from '../staging/tsmc_fab.js';
import * as KIT from '../staging/kitchen.js';
import * as NR from '../staging/newsroom.js';
import * as FAB from '../staging/intel_fab.js';
import * as EVH from '../staging/event_hall.js';
import * as CEO from '../staging/intel_ceo.js';
import { cook, tsmcEng, intelEng, appleEng, reporter, editor, trader, trader2, aide, viewer, staffA, staffB, photographer4, investor4 } from '../chars_L4.js';
import { W_, EV, hash01 } from './common.js';
import * as SL from './lib.js';
import { V, stage, S, txt, INK, LABEL, clamp, lerp, E, W, H, glowSpot, A, u01, dim, label, stampMark, stampTool, laptop, intelSticker, cpu, deskPhone, cape, jar, jarProp, chipProp, stickerProp,
  laptopProp, box, clap, flashAt, silhouetteLayer, person, jarOnPalm, bigStamp, openBox, platePatch } from './lib46.js';

const C = { CK: cook(), TE: tsmcEng(), IE: intelEng(), AE: appleEng(), RP: reporter(), ED: editor(), a1: trader(), a2: trader2(), a3: aide(), a4: viewer(), a5: staffA(), a6: staffB(), a7: photographer4(), a8: investor4() };
const chest = (at, fs, dx = 0) => [at[0] + dx * fs, at[1] - 520 * fs], face = (at, fs, dx = 0) => [at[0] + dx * fs, at[1] - 720 * fs];
const STAGE_FS = WW.L.stand('stageC').fs;
// экран WWDC: тёмная заставка с мягким градиентом (поверх плейта, чтобы надписи читались)
const wwScreen = (q, w, h, k = 1) => { const g = q.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#0e1630'); g.addColorStop(1, '#1c2c5a'); q.globalAlpha = k; q.fillStyle = g; q.fillRect(0, 0, w, h); q.globalAlpha = 1; };
// прожектор сверху на точку сцены: P — ступни (экран), w — ширина пятна
function spot(c, top, P, w, k) { if (k <= 0) return; c.save(); c.globalCompositeOperation = 'screen'; const g = c.createLinearGradient(top[0], top[1], P[0], P[1]); g.addColorStop(0, `rgba(255,236,190,${.45 * k})`); g.addColorStop(1, `rgba(255,226,170,${.12 * k})`);
  c.fillStyle = g; c.beginPath(); c.moveTo(top[0] - w * .08, top[1]); c.lineTo(top[0] + w * .08, top[1]); c.lineTo(P[0] + w / 2, P[1]); c.lineTo(P[0] - w / 2, P[1]); c.closePath(); c.fill(); c.restore();
  c.save(); c.globalCompositeOperation = 'screen'; c.fillStyle = `rgba(255,230,180,${.25 * k})`; c.beginPath(); c.ellipse(P[0], P[1], w / 2, w * .12, 0, 0, 7); c.fill(); c.restore(); }
// iPhone 2007, лежит на столе (перспектива sy): P — центр, w
function iphoneFlat(c, P, w, sy = .5) { const h = w * 1.9; c.save(); c.translate(P[0], P[1]); c.scale(1, sy); c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(-w / 2 + 8, -h / 2 + 10, w, h);
  c.fillStyle = '#1a1a1e'; c.strokeStyle = INK; c.lineWidth = 5 / sy; c.beginPath(); c.roundRect(-w / 2, -h / 2, w, h, w * .16); c.fill(); c.stroke();
  const g = c.createLinearGradient(0, -h * .4, 0, h * .4); g.addColorStop(0, '#2a4a8a'); g.addColorStop(1, '#6a9ad0'); c.fillStyle = g; c.fillRect(-w * .42, -h * .36, w * .84, h * .7);
  for (let i = 0; i < 4; i++) for (let j = 0; j < 5; j++) { c.fillStyle = ['#e8a03a', '#4ac06a', '#3a8ae8', '#e84a4a'][(i + j) % 4]; c.beginPath(); c.roundRect(-w * .36 + i * w * .19, -h * .3 + j * h * .12, w * .13, w * .13, w * .03); c.fill(); }
  c.fillStyle = '#3a3a40'; c.beginPath(); c.arc(0, h * .43, w * .07, 0, 7); c.fill(); c.restore(); }
// слайд Larrabee: видеокарта и надпись
const larrabee = (q, w, h) => { q.fillStyle = '#1a2030'; q.fillRect(0, 0, w, h); txt(q, 'LARRABEE', w / 2, h * .2, h * .16, { col: '#f4ecd8', ls: .08 });
  q.fillStyle = '#3a4a6a'; q.strokeStyle = '#0b0910'; q.lineWidth = 5; q.beginPath(); q.roundRect(w * .22, h * .38, w * .56, h * .4, 10); q.fill(); q.stroke();
  for (const cx of [.38, .62]) { q.fillStyle = '#20283a'; q.beginPath(); q.arc(w * cx, h * .58, h * .13, 0, 7); q.fill(); q.stroke(); q.strokeStyle = '#6a7a9a'; q.lineWidth = 3; for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283; q.beginPath(); q.moveTo(w * cx, h * .58); q.lineTo(w * cx + Math.cos(a) * h * .12, h * .58 + Math.sin(a) * h * .12); q.stroke(); } q.strokeStyle = '#0b0910'; q.lineWidth = 5; }
  q.fillStyle = '#c8a040'; q.fillRect(w * .26, h * .78, w * .4, h * .04); txt(q, 'INTEL GRAPHICS · 2008', w / 2, h * .9, h * .06, { col: '#a8b0c8' }); };

export const SHOTS = {
  '5|Intel chips in every Mac since 2006.': x => { const { ctx, t } = x, tm = W_(x, 'Mac', EV(x, 0, 1.2));   // ВСТАВКА MacBook на столе (крышкой к нам): на «Mac» рука клеит на крышку стикер «INTEL INSIDE»; подпись «2006–2020» — ядро
    const v = V(x, { cx: 980, cy: 520, k: 2.6 }, .15), P = S(v, [980, 606]), w = 200 * v.k, lh = w * .55, sw = w * .22, SP = [P[0] + w * .26, P[1] - sw - lh * .3];
    const hk = A.hand(t, [[0, [1650, 1250]], [Math.max(.2, tm - .5), [SP[0] + 120, SP[1] + 160]], [tm, SP], [tm + .2, SP], [tm + .7, [1700, 1250]]]), on = t >= tm;
    stage(x, APL.L, v, { items: [{ y: 830, draw: c => { laptop(c, P, w, { back: true, open: 1 }); if (on) intelSticker(c, SP, w * .1, { a: -.06 });
      A.insertArm(c, { C: C.AE, sh: [1760, 1380], hand: hk.to, k: 5, side: 1, grip: on ? 'open' : 'pinch', held: on ? null : A.held(stickerProp(14), { abs: -Math.PI / 2, id: 'sticker' }) });
      A.track(c, 'sticker', SP, on ? 'placed' : 'held'); } }] }); },
  "5|Apple took the stage and said: we're leaving.": x => { const { ctx, t } = x, tl = W_(x, 'leaving', EV(x, 1, 2.06));   // ОБЩИЙ сцена WWDC (панорама): Кук выходит в луч прожектора к центру; на «leaving» на экране «APPLE SILICON»; подпись места — ядро
    const v = V(x, { cx: 900, cy: 470, k: 1.45 }, .4), wk = A.walk(t, { C: C.CK, path: [[520, 700], [880, 700]], t0: 0, t1: Math.min(x.d - .2, tl - .2), fs: STAGE_FS, view: 'side', facing: 1 });
    const tv = t < tl - .2 ? { view: wk.view, facing: 1 } : A.turn(t, tl - .2, { view: 'side', facing: 1 }, { view: 'front', facing: 1 }, 5 / 30), on = u01(t, tl - .05, .3);
    stage(x, WW.L, v, { back: c => { WW.plane(c, v, 'screen', (q, w, h) => { wwScreen(q, w, h, .55 + .45 * on); if (on > 0) { q.globalAlpha = on; txt(q, 'APPLE SILICON', w / 2, h * .48, h * .2, { col: '#f4f6fa', glow: 'rgba(140,190,255,.9)', ls: .06 }); q.globalAlpha = 1; } });
        spot(c, S(v, [wk.at[0] + 40, 80]), S(v, wk.at), 170 * v.k, 1); },
      cast: [{ C: C.CK, at: wk.at, fs: STAGE_FS, view: tv.view, facing: tv.facing, turn: tv.turn, pose: wk.pose, swing: wk.swing, keys: [[0, 'calm']], look: [.3, 0],
        R: A.hand(t, [[0, null], [tl, null], [tl + .3, [wk.at[0] - 120 * STAGE_FS, wk.at[1] - 640 * STAGE_FS]]]) }] }); },
  "5|In November came the M1 Apple's own chip.": x => { const { ctx, t } = x, tm = W_(x, 'M1', EV(x, 0, .96));   // ВСТАВКА экран: Кук внизу смотрит на экран; на «M1» на экране поднимается чип «M1» и вспыхивает; подпись «NOV 10, 2020» — ядро
    const v = V(x, { cx: 960, cy: 430, k: 1.7 }, .2), up = E.outBack(u01(t, tm - .15, .45)), at = [640, 700];
    stage(x, WW.L, v, { back: c => { WW.plane(c, v, 'screen', (q, w, h) => { wwScreen(q, w, h); if (up > 0) { glowSpot(q, w / 2, h * .5, h * .7 * up, '160,200,255', .5 * up);
        cpu(q, [w / 2, lerp(h * 1.2, h * .5, up)], h * .5, 'M1', { col: '#1c1c22', core: '#2e2e36', fz: .34, ink: '#f4f6fa', a: (1 - up) * .3, glow: 'rgba(160,200,255,.9)' }); } });
        spot(c, S(v, [at[0] + 40, 80]), S(v, at), 170 * v.k, 1); },   // ревью 1: луч, как в #155
      cast: [{ C: C.CK, at, fs: STAGE_FS, view: 'threeQuarter', facing: 1, keys: [[0, 'calm'], [tm + .2, 'smile']], look: [.5, -.8], R: A.hand(t, [[0, null], [tm - .1, null], [tm + .25, [at[0] + 210 * STAGE_FS, at[1] - 640 * STAGE_FS]]]) }] }); },
  '5|Built by… TSMC.': x => { const { ctx, t } = x, tt = W_(x, 'TSMC', EV(x, 0, .66));   // СРЕДНИЙ инженер TSMC: на «TSMC» кладёт чип «M1» в коробку «APPLE» на столике (smug)
    // ревью 1: коробка открыта (клапаны откинуты), чип опускается в проём и скрывается за передней стенкой — не сквозь крышку
    const v = V(x, { cx: 1020, cy: 560, k: 1.7 }, .2), at = [925, 900], fs = TS.fsAt(900), BX = [1075, 642], inH = t < tt + .12;
    const hk = A.hand(t, [[0, chest(at, fs, 60)], [Math.max(.1, tt - .4), [BX[0] - 4, 532]], [tt, [BX[0] + 2, 580]], [tt + .2, [BX[0] + 2, 580]], [tt + .45, [BX[0] - 4, 536]], [tt + .8, chest(at, fs, 40)]]);
    const BOX = { col: '#f2f2f4', top: '#ffffff', side: '#c8ccd6', ink: '#1c1c22' };
    stage(x, TS.L, v, { items: [{ y: 880, draw: c => { const k = v.k, T0 = S(v, [1000, 642]), T1 = S(v, [1230, 642]);
        c.save(); c.fillStyle = '#c8ccd6'; c.strokeStyle = INK; c.lineWidth = 4; c.fillRect(T0[0], T0[1], T1[0] - T0[0], 14 * k); c.strokeRect(T0[0], T0[1], T1[0] - T0[0], 14 * k);
        c.fillStyle = '#9aa0ac'; c.fillRect(T0[0] + 10 * k, T0[1] + 14 * k, 8 * k, 250 * k); c.fillRect(T1[0] - 18 * k, T0[1] + 14 * k, 8 * k, 250 * k); c.restore();
        openBox(c, S(v, BX), 150 * k, 80 * k, 'back', '', BOX);
        if (!inH) { const P = S(v, [BX[0] + 14, BX[1] - 92]); glowSpot(c, P[0], P[1], 90 * k, '160,200,255', .4 * clamp(1 - (t - tt) / .6)); } } },
      { y: 905, draw: c => openBox(c, S(v, BX), 150 * v.k, 80 * v.k, 'front', 'APPLE', BOX) }],
      cast: [{ C: C.TE, at, fs, view: 'threeQuarter', facing: 1, keys: [[0, 'smile'], [tt, 'smug']], look: [.6, .3], R: hk, heldR: inH ? A.held(chipProp('M1', 90), { abs: 0, id: 'chip' }) : null }] });
    if (!inH) A.track(ctx, 'chip', S(v, [BX[0] + 2, 600]), 'gone'); },
  '5|Way longer battery.': x => { const { ctx, t } = x, tb = W_(x, 'battery', EV(x, 0, .56));   // ВСТАВКА ноутбук на кухонном столе: часы на экране бегут до «10 H», батарея «100%» не убывает
    const v = V(x, { cx: 960, cy: 500, k: 3.0 }, .1), P = S(v, [960, 612]), hrs = Math.min(10, Math.floor(1 + 9 * clamp(t / Math.max(.3, tb + .3))));
    stage(x, KIT.L, v, { items: [{ y: 880, draw: c => laptop(c, P, 230 * v.k, { open: 1, flat: .16, scr: (q, w, h) => { q.fillStyle = '#0e1a2e'; q.fillRect(0, 0, w, h);
      const bw = w * .42, bh = h * .3, bx = w * .1, by = h * .2; q.strokeStyle = '#e8f0f8'; q.lineWidth = 6; q.strokeRect(bx, by, bw, bh); q.fillStyle = '#e8f0f8'; q.fillRect(bx + bw, by + bh * .3, bw * .06, bh * .4);
      q.fillStyle = '#5adf6a'; q.fillRect(bx + 8, by + 8, bw - 16, bh - 16); txt(q, '100%', bx + bw / 2, by + bh / 2, bh * .5, { col: '#0e1a2e' });
      const cx = w * .76, cy = by + bh / 2, r = bh * .62; q.strokeStyle = '#e8f0f8'; q.lineWidth = 5; q.beginPath(); q.arc(cx, cy, r, 0, 7); q.stroke(); const a = t * 14 - 1.57;
      q.beginPath(); q.moveTo(cx, cy); q.lineTo(cx + Math.cos(a) * r * .8, cy + Math.sin(a) * r * .8); q.moveTo(cx, cy); q.lineTo(cx + Math.cos(a / 12) * r * .5, cy + Math.sin(a / 12) * r * .5); q.stroke();
      txt(q, hrs + ' H', w / 2, h * .76, h * .22, { col: t >= tb ? '#ffd36a' : '#e8f0f8' }); } }) }] }); },
  '5|But in reputation?': x => { const { ctx, t } = x, tr = W_(x, 'reputation', EV(x, 0, .7));   // ОБЩИЙ зал WWDC: Кук на сцене в луче; на «reputation» зрители по краям встают и хлопают, вспышки камер. BUT-акцент — камера ядра
    const v = V(x, { cx: 960, cy: 560, k: 1.15 }, .25), up = E.outCubic(u01(t, tr - .05, .4)), aud = [[C.a1, 230], [C.a3, 420], [C.a7, 1500], [C.a4, 1700], [C.a5, 1880]];
    stage(x, WW.L, v, { back: c => { WW.plane(c, v, 'screen', (q, w, h) => { wwScreen(q, w, h, .6); txt(q, 'M1', w / 2, h * .5, h * .3, { col: '#f4f6fa', glow: 'rgba(140,190,255,.9)' }); });
        spot(c, S(v, [920, 80]), S(v, [900, 700]), 170 * v.k, 1); },
      cast: [{ C: C.CK, ...WW.L.stand('stageC'), view: 'front', facing: 1, keys: [[0, 'calm'], [tr, 'smile']], R: A.hand(t, [[0, null], [tr, null], [tr + .3, [945, 500]]]) },
],
      over: c => { const f = WW.fsAt(1225) * .8; silhouetteLayer(c, q => aud.forEach(([Cc, X], i) => { const at = [X, lerp(1400, 1235, up)]; person(q, v, t, x.T, { C: Cc, at, fs: f, view: 'back', facing: i % 2 ? -1 : 1, keys: [[0, 'neutral']], sp: '', ...clap([X, 1235], f, t + i, up, i) }); }));
        // ревью 1: силуэты сплошные и на 20 % меньше; вспышки камер у голов зала, по 2–3 кадра, чаще
        if (t > tr - .05) for (let i = 0; i < 12; i++) { const tf = tr + i * .1 + hash01(i) * .08, X = aud[i % aud.length][1] + (hash01(i + 9) - .5) * 160; if (t >= tf && t < tf + .09) flashAt(c, S(v, [X, 1235 - 820 * f - hash01(i + 2) * 60]), 110, 1 - (t - tf) / .12); } } }); },
  '5|Everyone saw it.': x => { const { ctx, t } = x, ts = W_(x, 'saw', EV(x, 0, .34)), on = u01(t, ts - .03, .12);   // ОБЩИЙ редакция: на «saw» все мониторы разом показывают «M1», журналисты оборачиваются к экранам
    const v = V(x, { cx: 960, cy: 560, k: 1.1 }, .2), Q = [[[212, 700], [398, 696], [400, 868], [214, 874]], [[316, 576], [406, 574], [406, 642], [316, 644]], [[768, 558], [836, 558], [836, 604], [768, 604]], [[1303, 568], [1398, 568], [1398, 640], [1303, 640]], [[1487, 316], [1626, 302], [1630, 404], [1491, 410]]];
    const m1 = (q, w, h) => { q.fillStyle = '#0e1a2e'; q.fillRect(0, 0, w, h); glowSpot(q, w / 2, h / 2, w * .6, '160,200,255', .5); txt(q, 'M1', w / 2, h * .52, h * .56, { col: '#f4f6fa', glow: 'rgba(160,200,255,.9)' }); };
    const tv = i => A.turn(t, ts + .02 + i * .06, { view: 'threeQuarter', facing: i ? -1 : 1 }, { view: 'threeQuarter', facing: i ? 1 : -1 }, 5 / 30);
    stage(x, NR.L, v, { back: c => { if (on > 0) Q.forEach(q => A.quad(c, v, q, 200, 150, m1, { alpha: on, glow: '160,200,255' })); },
      cast: [{ C: C.RP, at: [1000, 968], view: tv(0).view, facing: tv(0).facing, turn: tv(0).turn, keys: [[0, 'neutral'], [ts + .1, 'surprised']], sp: '' },
        { C: C.ED, at: [1470, 985], view: tv(1).view, facing: tv(1).facing, turn: tv(1).turn, keys: [[0, 'neutral'], [ts + .15, 'shock']], sp: '' }] }); },
  '5|The coolest computer company on Earth said:': x => { const { ctx, t } = x, tc = W_(x, 'coolest', EV(x, 0, .14));   // СРЕДНИЙ Кук на сцене поднимает MacBook; на «coolest» прожектор вспыхивает (calm)
    const v = V(x, { cx: 900, cy: 540, k: 2.4 }, .15), at = WW.L.stand('stageC').at, fs = STAGE_FS, fl = t >= tc ? Math.exp(-(t - tc) * 4) : 0;
    const scr = (q, w, h) => { q.fillStyle = '#0e1a2e'; q.fillRect(0, 0, w, h); txt(q, 'M1', w / 2, h / 2, h * .5, { col: '#f4f6fa' }); };
    stage(x, WW.L, v, { back: c => { WW.plane(c, v, 'screen', (q, w, h) => wwScreen(q, w, h, .9)); spot(c, S(v, [940, 80]), S(v, at), 170 * v.k, .8 + 1.2 * fl); if (fl > 0) glowSpot(c, ...S(v, [900, 560]), 420, '255,240,200', .5 * fl); },
      cast: [{ C: C.CK, at, fs, view: 'threeQuarter', facing: 1, keys: [[0, 'calm']], look: [.3, -.1], R: A.hand(t, [[0, chest(at, fs, 110)], [.5, [at[0] + 200 * fs, at[1] - 420 * fs]]]),
        heldR: A.held(laptopProp(scr, 300), { abs: -Math.PI / 2, id: 'macbook' }) }] }); },
  '5|we can do better without you.': x => { const { ctx, t } = x, tw = W_(x, 'without', EV(x, 0, 1.22));   // ВСТАВКА экран сцены: крышка MacBook во весь экран; на «without» стикер «INTEL INSIDE» отклеивается и падает за край экрана
    const v = V(x, { cx: 960, cy: 410, k: 1.7 }, .15), pe = u01(t, tw - .1, .25), fa = Math.max(0, t - tw - .15);
    stage(x, WW.L, v, { back: c => WW.plane(c, v, 'screen', (q, w, h) => { const g = q.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#d8dce6'); g.addColorStop(1, '#a8aeba'); q.fillStyle = g; q.fillRect(0, 0, w, h);
      q.fillStyle = '#eef0f4'; q.beginPath(); q.arc(w / 2, h * .48, h * .16, 0, 7); q.fill(); q.strokeStyle = 'rgba(0,0,0,.25)'; q.lineWidth = 3; q.stroke();
      const P = [w * .8 + fa * 90, h * .7 + 900 * fa * fa], r = h * .14; intelSticker(q, P, r, { peel: fa > 0 ? 1 : pe, a: fa * 6, sx: fa > 0 ? Math.cos(fa * 9) : 1 });
      A.track(q, 'sticker', P, fa > 0 ? 'air' : 'placed'); }) }); },
  '5|APPLE ENGINEER: Found another bug.': x => { const { ctx, t } = x, tb = W_(x, 'bug', EV(x, 1, .58));   // СРЕДНИЙ инженер Apple с банкой (жук внутри); на «bug» наклеивает ярлык «BUG #…» (annoyed)
    const v = V(x, { cx: 600, cy: 470, k: 2.3 }, .15), at = [600, 905], fs = APL.fsAt(905), J = chest(at, fs, 60), u = t - tb;
    stage(x, APL.L, v, { cast: [{ C: C.AE, at, fs, view: 'threeQuarter', facing: 1, keys: [[0, 'annoyed']], look: [.2, .3],
      L: { k: 1, to: [J[0], J[1] + 100 * fs] }, heldL: A.held(jarOnPalm(t, 'BUG #…', u, 110), { abs: -Math.PI / 2, id: 'jar' }),   // ревью 1: кисть под донышком, не внутри стекла
      R: A.hand(t, [[0, null], [Math.max(.05, tb - .35), [J[0] + 120 * fs, J[1] + 50 * fs]], [tb, [J[0] + 14 * fs, J[1] + 64 * fs]], [tb + .2, [J[0] + 14 * fs, J[1] + 64 * fs]], [tb + .55, null]]) }] }); },
  '5|INTEL ENGINEER: Thanks!': x => { const { ctx, t } = x;   // КРУПНО инженер Intel принимает банку с жуком из руки слева (smile)
    // ревью 1 (блокер): банка одного экранного размера в обеих руках (рука вставки ближе к камере — крупнее, банка в ней в масштабе героя);
    //   передача в одной точке: банка с ладони вставки встаёт на ладонь героя (сдвиг dx гаснет за .2 с), рука вставки разжимается и уходит за левый край
    const v = V(x, { cx: 760, cy: 520, k: 2.6 }, .1), at = [820, 905], fs = FAB.fsAt(905), G = [at[0] - 285 * fs, at[1] - 420 * fs], tg = .32, got = t > tg, JW = 110, kA = 4, sH = fs * v.k;
    const off = 30, Gh = [G[0] + off * fs, G[1]], Gs = S(v, G), wJ = JW * sH / kA;
    const Jp = got ? A.hand(t, [[tg, Gh], [.75, [at[0] - 245 * fs, at[1] - 410 * fs]]]).to : Gh, dxJ = got ? -off * clamp(1 - (t - tg) / .2) : -off;
    const SHI = [-150, Gs[1] + 260], aw = E.inCubic(u01(t, tg + .03, .2)), ih = !got ? [lerp(Gs[0] - 260, Gs[0], E.outCubic(u01(t, 0, tg))), Gs[1]] : [lerp(Gs[0], SHI[0] + (Gs[0] - SHI[0]) * .06, aw), lerp(Gs[1], SHI[1] + (Gs[1] - SHI[1]) * .06, aw)];   // уходит по своей оси к плечу за краем кадра (рукав не перечёркивает кадр)
    stage(x, FAB.L, v, { over: c => { if (aw < 1) A.insertArm(c, { C: C.AE, sh: SHI, hand: ih, k: kA, side: -1, grip: got ? 'open' : 'fist', held: got ? null : A.held(jarOnPalm(t, null, -1, wJ, 10 * sH / kA), { abs: -Math.PI / 2, id: 'jar' }) }); },
      cast: [{ C: C.IE, at, fs, view: 'threeQuarter', facing: -1, keys: [[0, 'smile']], look: [-.6, .2], L: { k: got ? 1 : E.outCubic(u01(t, 0, .3)), to: Jp }, heldL: got ? A.held(jarOnPalm(t, null, -1, JW, 10, dxJ), { abs: -Math.PI / 2, id: 'jar' }) : null }] }); },
  "5|APPLE ENGINEER: That's the last one. We're out.": x => { const { ctx, t } = x, to = W_(x, 'out', EV(x, 0, 1.96));   // СРЕДНИЙ инженер Apple за столом: на «out» захлопывает ноутбук, встаёт и уходит вправо (smug)
    const v = V(x, { cx: 1000, cy: 480, k: 1.9 }, .15), seat = APL.L.seat('desk'), LP = [990, 600], cl = E.inCubic(u01(t, to - .12, .14)), up = t > to + .08;
    const wk = A.walk(t, { C: C.AE, path: [[980, 712], [1240, 712]], t0: to + .1, t1: Math.max(to + .5, x.d - .05), fs: .5, view: 'side', facing: 1 });   // ревью 1: уходит до конца плана
    const lidTop = S(v, [LP[0], LP[1] - 80]);
    stage(x, APL.L, v, { items: [{ y: 830, draw: c => { laptop(c, S(v, LP), 125 * v.k, { back: true, open: 1 - cl }); A.track(c, 'laptop', S(v, LP), 'lying'); } }],
      cast: [up ? { C: C.AE, at: wk.at, fs: .5, view: wk.view, facing: 1, pose: wk.pose, swing: wk.swing, keys: [[0, 'smug']] }
        : { C: C.AE, ...seat, view: 'front', facing: 1, pose: { legs: [] }, keys: [[0, 'annoyed'], [to - .4, 'smug']], look: [.4, .2], R: A.hand(t, [[0, null], [to - .5, null], [to - .12, [LP[0] + 25, LP[1] - 72]], [to + .05, [LP[0] + 25, LP[1] - 35]]]) }] }); },
  '5|The phone missed.': x => { const { ctx, t } = x, tm = W_(x, 'missed', EV(x, 0, .38));   // ВСТАВКА iPhone на столе Apple: на «missed» рука с печатью сверху ставит оттиск «MISSED»
    const v = V(x, { cx: 980, cy: 560, k: 3.0 }, .1), P = S(v, [980, 605]), hit = [P[0] + 6, P[1] - 4];
    const hk = A.hand(t, [[0, [hit[0] + 330, hit[1] - 520]], [Math.max(.05, tm - .1), [hit[0] + 20, hit[1] - 60]], [tm, [hit[0], hit[1] - 10]], [tm + .12, [hit[0], hit[1] - 10]], [tm + .45, [hit[0] + 280, hit[1] - 560]]]);
    // ревью 1 (блокер): плечо высоко справа за кадром, кисть ходит сверху вниз по линии руки (локоть не переламывается); печать ×1.5, оттиск = ширина резины
    stage(x, APL.L, v, { items: [{ y: 830, draw: c => { iphoneFlat(c, P, 70 * v.k, .5); const k = 3.2, L = 228 * k, SC = 1.5, tip = [0, 36 * SC], from = [hit[0] + 150, hit[1] - 477];
      const pr = A.press(t, { t0: tm, at: hit, fs: k, tip, lift: 60 * k, from, to: from, come: .35, hold: .12, away: .3 });
      if (pr.mark) stampMark(c, hit, 46 * SC * k, 'MISSED', t - tm);   // как SL.stampStrike, но оттиск через буфер (зерно не пробивает кадр)
      const HP = pr.to || [from[0] - tip[0] * k, from[1] - tip[1] * k], AL = ((C.IE.spec && C.IE.spec.rig.armL) || 228) * k * .984, DR = [.4, -.917];   // ревью 2 Н5: плечо всегда на одном направлении и расстоянии от кисти (рука почти прямая — локоть не «вылезает» из-за кромки на ударе) —
      A.insertArm(c, { C: C.IE, sh: [HP[0] + DR[0] * AL, HP[1] + DR[1] * AL], hand: HP, k, held: bigStamp(SC), grip: 'fist', side: -1, noExt: true }); A.track(c, 'phone', P, 'lying'); } }] }); },   //   форма руки одна на всём пути (раньше рукав «вытягивался» до .86L и на ударе выскакивал локоть)
  '5|Graphics and AI missed.': x => { const { ctx, t } = x, tm = W_(x, 'missed', EV(x, 1, .82));   // ВСТАВКА экран SIGGRAPH «LARRABEE»: на «missed» поверх слайда ложится оттиск «MISSED»
    const v = V(x, { cx: 965, cy: 430, k: 1.9 }, .15);
    stage(x, EVH.L, v, { back: c => EVH.plane(c, v, 'screen', (q, w, h) => { larrabee(q, w, h); stampMark(q, [w / 2, h * .55], w * .55, 'MISSED', t - tm, { a: -.14 }); }) }); },
  '5|Factories behind.': x => { const { ctx, t } = x, tb = W_(x, 'behind', EV(x, 0, .5));   // ОБЩИЙ цех: инженер бредёт по проходу; на «behind» на стеклянные ворота ложится оттиск «BEHIND»
    // ревью 1: оттиск — на передней стенке машины справа (а не в воздухе посреди цеха); инженер идёт в 3/4 (очки в профиль — SHARED_CHANGES)
    const v = V(x, { cx: 1150, cy: 500, k: 1.4 }, .25), wk = A.walk(t, { C: C.IE, path: [[700, 930], [850, 915]], t0: 0, t1: x.d + .6, fs: FAB.fsAt, view: 'threeQuarter' });
    stage(x, FAB.L, v, { back: c => { dim(c, .15); const Q = [[1172, 300], [1356, 292], [1356, 566], [1172, 572]]; A.quad(c, v, Q, 300, 330, (q, w, h) => stampMark(q, [w / 2, h / 2], w * .94, 'BEHIND', t - tb, { a: -.08 })); },
      cast: [{ C: C.IE, ...wk, keys: [[0, 'sad']], look: [.5, .3] }] }); },
  '5|Apple gone.': x => { const { ctx, t } = x, tg = W_(x, 'gone', EV(x, 0, .3));   // ОБЩИЙ пустая сцена WWDC: пятно прожектора без Кука; на «gone» на экране оттиск «GONE»
    const v = V(x, { cx: 960, cy: 470, k: 1.3 }, .25);
    stage(x, WW.L, v, { back: c => { dim(c, .3); WW.plane(c, v, 'screen', (q, w, h) => { wwScreen(q, w, h, .85); stampMark(q, [w / 2, h / 2], w * .45, 'GONE', t - tg, { a: -.1 }); }); spot(c, S(v, [920, 80]), S(v, [900, 700]), 170 * v.k, .9); } }); },
  '5|Intel needed a hero.': x => { const { ctx, t } = x, th = W_(x, 'hero', EV(x, 1, .82));   // ОБЩИЙ пустое кресло CEO в луче; на «hero» сверху на спинку падает красный плащ
    const v = V(x, { cx: 970, cy: 450, k: 2.0 }, .2), k = u01(t, th - .1, .4);
    stage(x, CEO.L, v, { back: c => { dim(c, .55, '4,6,16'); const top = S(v, [970, 40]); c.save(); c.globalCompositeOperation = 'screen'; const g = c.createLinearGradient(top[0], top[1], top[0], S(v, [0, 600])[1]);
        g.addColorStop(0, 'rgba(255,220,160,.5)'); g.addColorStop(1, 'rgba(255,220,160,.12)'); c.fillStyle = g; const a = S(v, [880, 600]), b = S(v, [1060, 600]); c.beginPath(); c.moveTo(top[0] - 20, top[1]); c.lineTo(top[0] + 20, top[1]); c.lineTo(b[0], b[1]); c.lineTo(a[0], a[1]); c.closePath(); c.fill(); c.restore();
        glowSpot(c, ...S(v, [970, 450]), 260 * v.k, '255,214,150', .35); cape(c, S(v, [968, 372]), 180 * v.k, k, t); A.track(c, 'cape', S(v, [968, 372]), k > 0 && k < 1 ? 'air' : 'placed'); } }); },
  '5|And it called back an old one.': x => { const { ctx, t } = x, to = W_(x, 'old', EV(x, 0, .84));   // ВСТАВКА настольный телефон звонит: на «old» на экранчике «CALLING: PAT». BUT-акцент — камера ядра
    // ревью 1: свой телефон стоял поверх телефона плейта (два аппарата) -> надпись на экранчике телефона плейта (A.quad), трубка плейта подпрыгивает
    const v = V(x, { cx: 1268, cy: 545, k: 5.4 }, .1), LCD = [[1272, 533], [1307.5, 535], [1302.5, 548.5], [1268, 545.6]], HS = [[1235, 508], [1265, 511], [1268, 519], [1252, 530], [1238, 570], [1229, 591], [1205, 588], [1202, 570], [1219, 530]];
    stage(x, CEO.L, v, { items: [{ y: 900, draw: c => { const jig = Math.abs(Math.sin(t * 38)) * 1.6 * v.k, tw = Math.sin(t * 40) * .6 * v.k; platePatch(c, CEO.L, v, HS, tw, -jig);
      A.quad(c, v, LCD, 240, 92, (q, w, h) => { q.fillStyle = t >= to ? '#c8f0b0' : '#9ec8a4'; q.fillRect(0, 0, w, h);
        if (t >= to) { txt(q, 'CALLING:', w / 2, h * .3, h * .3, { col: '#122012', font: "'Courier New', monospace" }); txt(q, 'PAT', w / 2, h * .7, h * .42, { col: '#122012', font: "'Courier New', monospace" }); }
        else txt(q, 'CALLING…', w / 2, h * .5, h * .32, { col: '#2a3a2a', font: "'Courier New', monospace" }); });
      const R = S(v, [1236, 506]); c.save(); c.strokeStyle = 'rgba(255,214,140,.85)'; c.lineWidth = 6; for (let i = 0; i < 3; i++) { const ph = (t * 3 + i / 3) % 1; c.globalAlpha = 1 - ph; c.beginPath(); c.arc(R[0], R[1] + 40, 60 + ph * 150, -2.5, -.65); c.stroke(); } c.restore();
      if (t >= to) glowSpot(c, ...S(v, [1288, 541]), 150, '180,240,160', .45); A.track(c, 'phone', S(v, [1262, 560]), 'lying'); } }] }); },
};

export const OVER = {};
// вспышки камер в зале рисует постановка (#162) — ядро свою не кладёт
export const FLASH = { '5|But in reputation?': false };
const ALL = /^(?!lower:)/;
export const SKIP_PROPS = Object.fromEntries(Object.keys(SHOTS).map(k => [k, ALL]));
