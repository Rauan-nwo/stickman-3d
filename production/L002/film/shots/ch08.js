// film/shots/ch08.js — постановка гл. 8 (финал: ведущий в кабинете). Ключ плана — 'глава|начало текста' (film/keys.js).
// Рисовальщик плана: x => {...}, x = { ctx, s, t, d, T, cam, camAt, solo, API }. Время — только слова (W_/W0), s.snap, s.ev (EV).
// Ревью раунда 1 (REVIEW_1_ch0-2_8.md #120–#129, S1–S6, S10–S11): лист — в кисти (пальцы), в реальном масштабе и просвечивает у лампы (рифма с #19);
// во вставках рука ведущего — та же рука-линия с кистью, что на общем; ведущий идёт шагами и поворачивается; ОДИН векторный сейф (host.js safe():
// дверца на петлях слева, лимб и крестовина как на плейте, внутри полки с золотом, латунный ключ и снимок) — открывается и закрывается поворотом
// дверцы рукой ведущего; лампа гаснет сама (абажур и его пятно; окно и бра остаются) — LAMP, ядро кадр не темнит.
import { clamp, lerp, E } from 'engine';
import { W, H, camView, toS, lerpView, glowSpot } from '../staging/common.js';
import * as HO from '../staging/host.js';
import * as PR from '../props.js';
import * as A from '../act.js';
import { gauss, W_, EV, shake } from './common.js';

const NEAR_LAMP = [880, 800], AT_SAFE = [1415, 800], FS = HO.CFG.fs;
const SHEET = { circle: 1, paid: 1 };
const SW = 168, SHH = SW * 1.3;                          // лист A4 в руке ведущего: ширина в ед. фигуры (92 px плейта), высота
// ревью раунда 2: лист в щепоти за НИЖНИЙ правый угол (как на вставке #343) — «evil» открыт; лицевая сторона к нам во всех планах (без переворота за кадр)
const sheetAtLamp = o => A.held(x => PR.printout(x, -(SW / 2 - 10), -(SHH * .41), SW, 0, { ...SHEET, ...o }), { abs: 0, id: 'sheet' });
// сложенный лист (видна нижняя половина со штампом PAID) за линию сгиба
const foldedHeld = (w = SW * .74) => A.held(x => PR.printout(x, 0, 6, w, 0, { ...SHEET, fold: 1, foldBack: true }), { abs: 0, id: 'sheet' });
const SHADE_C = [736, 392];                              // центр абажура (плейт)
// сейф гл. 8: дверца открывается до .85 (видна справа от головы ведущего), ключ и лист — правее, дверца их не закрывает
const DOOR_OPEN = .85, IN = { keyAt: [1592, 532], sheetAt: [1652, 490], photoAt: [1600, 280] };

export const SHOTS = {
  '8|HOST: Evil, in February.': x => { const { ctx, t, T, cam, solo, s } = x, v = camView({ cx: 860, cy: 470, k: 1.85 }, cam, .4), te = EV(x, 0, W_(x, 'Evil', 0));   // СРЕДНИЙ ведущий: на «Evil» поднимает распечатку к самой лампе — лист перед абажуром, свет насквозь (лицевая сторона к нам, щепоть за нижний правый угол — «evil» открыт)
    const up = E.inOutCubic(clamp((t - te - .02) / .5)), from = [828, 640], to = [784, 424];
    ctx.save(); shake(ctx, cam);
    HO.office(ctx, v, t, T, { solo, host: { feet: NEAR_LAMP, keys: [[0, 'talk']], look: [-.7, -.3 * up], L: { k: 1, to: [lerp(from[0], to[0], up), lerp(from[1], to[1], up)] }, grip: { L: 'pinch' },
      heldL: sheetAtLamp({ glow: up }) } });
    if (!solo) { glowSpot(ctx, ...toS(v, SHADE_C), 230 * v.k, '255,214,140', .3 * up); glowSpot(ctx, ...toS(v, [SHADE_C[0] + 4, SHADE_C[1] + 8]), 90 * v.k, '255,226,170', .45 * up); }   // бумага светится
    ctx.restore(); },
  '8|Paid, by May.': x => { const { ctx, t, T, cam, solo, s } = x, tp = EV(x, 0, W_(x, 'Paid', 0));   // ВСТАВКА штамп PAID: тот же лист (лицом к нам) в щепоти ведущего перед лампой; на «Paid» по красному штампу проходит блик; наезд мягкий — шапка поста и штамп в кадре
    if (solo) return; const z = Math.min(1.07, 1 + (cam.z - 1) * .15), v = camView({ cx: 761, cy: 420, k: 2.35 }, cam, .2), sc = 1.04 * z, C = [W * .47, Math.max(H * .43, 52 + 390 * sc)];   // лампа плейта — прямо за листом (как в #342)
    ctx.save(); shake(ctx, cam);
    HO.office(ctx, v, t, T, { blur: true, host: false });
    ctx.fillStyle = 'rgba(10,6,4,.4)'; ctx.fillRect(0, 0, W, H);
    glowSpot(ctx, C[0] - 10, C[1] - 120 * sc, 900, '255,206,130', .35);                            // абажур прямо за листом (как в #342)
    const k = 4.6 * sc, edge = [C[0] + 300 * sc, C[1] + 318 * sc], hand = [edge[0] + 14 * k, edge[1] + 2 * k];   // щепоть за нижний правый угол: ладонь и пальцы ЗА листом, большой палец спереди на поле
    HO.hostArm(ctx, { sh: [hand[0] + 330, H + 420], hand, k, grip: 'open', a: Math.PI * .92 });
    PR.printout(ctx, C[0], C[1], 600 * sc, .03, { ...SHEET, glow: .4 });
    ctx.save(); ctx.lineCap = 'round'; ctx.strokeStyle = '#1b151a'; ctx.lineWidth = 10 * k; ctx.beginPath(); ctx.moveTo(hand[0] - 4 * k, hand[1] - 2 * k); ctx.lineTo(hand[0] - 22 * k, hand[1] - 12 * k); ctx.stroke();   // большой палец на поле листа
    ctx.strokeStyle = 'rgba(255,214,150,.5)'; ctx.lineWidth = 2.2 * k; ctx.beginPath(); ctx.moveTo(hand[0] - 6 * k, hand[1] - 7 * k); ctx.lineTo(hand[0] - 21 * k, hand[1] - 15 * k); ctx.stroke(); ctx.restore();
    A.track(ctx, 'sheet', edge, 'held');
    const g = clamp((t - tp) / .7), sp = [C[0] + (40 - 190 + 380 * g) * sc, C[1] + (200 - 30) * sc];   // блик идёт по штампу слева направо
    if (t > tp && g < 1) { HO.sparkle(ctx, sp, 110 * sc, Math.sin(Math.PI * g)); glowSpot(ctx, sp[0], sp[1], 240 * sc, '255,220,170', .3 * Math.sin(Math.PI * g)); }
    ctx.restore(); },
  '8|HOST: And the receipt goes': x => { const { ctx, t, T, cam, solo, s, d } = x, v = camView(HO.views.wide, cam, .5), tr = W_(x, 'receipt', EV(x, 0, .2));   // ОБЩИЙ ведущий идёт к сейфу (шаги); на «receipt» складывает лист пополам двумя руками: верхняя половина плавно перекидывается назад (сжатие по высоте за ~0,6 с — видно ребро сгиба), PAID к нам
    const fold = Math.acos(1 - 2 * E.inOutSine(clamp((t - tr + .1) / .66))) / Math.PI,   // высота верхней половины (cos) убывает равномерно — перекидывание читается ~10 кадров
      wk = A.walk(t, { C: HO.CAST.M, path: [NEAR_LAMP, [1290, 800]], t0: 0, t1: d + .45, fs: FS, view: 'threeQuarter', facing: 1 });
    const F = wk.at, cy = 552, w = SW * FS * lerp(1, .74, fold);
    ctx.save(); shake(ctx, cam);
    HO.office(ctx, v, t, T, { solo, host: { feet: F, view: 'threeQuarter', facing: 1, keys: [[0, 'talk']], look: [.6, .2], pose: wk.pose,
      L: { k: 1, to: [F[0] - w / 2 + 4, cy] }, R: { k: 1, to: [F[0] + w / 2 - 4, cy] }, grip: { L: 'pinch', R: 'pinch' },
      heldL: A.held(q => PR.printout(q, SW * lerp(1, .74, fold) / 2 - 6, 10, SW * lerp(1, .74, fold), 0, { ...SHEET, fold, foldBack: true }), { abs: 0, id: 'sheet' }) } });
    ctx.restore(); },
  '8|where all good receipts go.': x => { const { ctx, t, T, cam, solo, s } = x, tg = W_(x, 'go', s.snap ?? EV(x, 0, 1.28));   // СРЕДНИЙ сейф и лампа в кадре (камера без рывков): ведущий доходит со сложенным листом, говорит в камеру; на «go» разворачивается к сейфу в профиль и шагает к нему; абажур качается
    const push = E.inOutCubic(clamp((t - tg) / .3)), v = lerpView({ cx: 1120, cy: 452, k: 1.5 }, { cx: 1250, cy: 440, k: 1.68 }, push);   // один рывок к сейфу на «go», без возврата (удары ядра по словам здесь сняты)
    const arr = A.walk(t, { C: HO.CAST.M, path: [[1290, 800], [1330, 800]], t0: -.3, t1: .3, fs: FS, view: 'threeQuarter', facing: 1 });
    const st = A.walk(t, { C: HO.CAST.M, path: [[1330, 800], AT_SAFE], t0: tg + .1, t1: tg + .75, fs: FS, view: 'side', facing: 1 });
    const F = t < tg ? arr.at : st.at;
    const tv = t < tg ? A.turn(t, .32, { view: 'threeQuarter', facing: 1 }, { view: 'front', facing: 1 }, 6 / 30) : A.turn(t, tg - .04, { view: 'front', facing: 1 }, { view: 'side', facing: 1 }, 7 / 30);
    const sw = t > tg ? .075 * Math.sin((t - tg) * 7.5) * Math.exp(-(t - tg) * 1.6) : 0;           // на «go» абажур качается (затухает)
    ctx.save(); const dpr = ctx.canvas.width / W; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    HO.office(ctx, v, t, T, { solo, shadeA: sw, sway: Math.abs(sw) * 8, host: { feet: F, ...tv, keys: [[0, 'talk']], look: t < tg ? [0, .05] : [.9, .1], pose: (t < tg ? arr : st).pose,
      L: { k: 1, to: [F[0] - 30, 590] }, grip: { L: 'pinch' }, heldL: foldedHeld() } });
    ctx.restore(); },
  '8|HOST: Some words get deleted.': x => { const { ctx, t, T, cam, solo, s } = x, td = W_(x, 'deleted', s.snap ?? EV(x, 0, .74));   // ВСТАВКА сейф открывается: рука ведущего берётся за крестовину; на «deleted» тянет — дверца поворачивается на петлях, кисть идёт с ней, отпускает, дверца по инерции доходит до упора (видна справа от головы); внутри полки с золотом, латунный ключ (блик)
    const v = camView({ cx: 1505, cy: 385, k: 2.5 }, cam, .1), t0 = td - .05, rel = td + .42, OPEN_REL = .6;
    const pull = E.inOutSine(clamp((t - t0) / (rel - t0))), open = t < rel ? OPEN_REL * pull : lerp(OPEN_REL, DOOR_OPEN, E.outCubic(clamp((t - rel) / .45)));
    const HP = t < rel ? HO.doorPt(open, .5, .64) : HO.doorPt(OPEN_REL, .5, .64);
    const R = t < rel ? A.hand(t, [[0, null], [.4, HO.doorPt(0, .5, .64)]]) : A.hand(t, [[rel, HP], [rel + .45, null]]);
    if (t < rel && t >= .4) R.to = HP;
    ctx.save(); shake(ctx, cam);
    HO.office(ctx, v, t, T, { solo, blur: true, safe: { open, glint: gauss(t, td + .6, .2), ...IN }, host: { feet: AT_SAFE, view: 'side', facing: 1, keys: [[0, 'neutral'], [td + .5, 'smug']], look: [.9, .1], R,
      L: { k: 1, to: [AT_SAFE[0] - 30, 590] }, grip: { L: 'pinch', R: t < rel + .05 && t > .3 ? 'fist' : undefined }, heldL: foldedHeld() } });
    ctx.restore(); },
  '8|These ones got invoiced.': x => { const { ctx, t, T, cam, solo, s } = x, ti = W_(x, 'invoiced', s.snap ?? EV(x, 0, .62));   // КРУПНО внутри сейфа: рука ведущего вносит сложенный лист (щепоть за сгиб, PAID к нам), опускает к латунному ключу, ставит к задней стенке, отпускает и уходит вниз-влево
    const v = camView({ cx: 1612, cy: 470, k: 5.4 }, { ...cam, dx: 0, dy: 0 }, 0, .1), P = toS(v, IN.sheetAt), ks = FS * v.k;
    const off = [34 * v.k - 6, -22 * v.k], Hp = [P[0] - off[0], P[1] - off[1]];                    // щепоть за левый край сложенного листа (середина половины с PAID), рука снизу-слева — лист не закрывает
    const sh = [Hp[0] - 250, H + 120], above = [Hp[0] - 40, Hp[1] - 250], tp = ti - .02, tr = ti + .22;   // плечо за нижним краем кадра; лист опускается сверху за 0,4 с, ставится, кисть отпускает и уходит
    const hk = A.hand(t, [[0, above], [tp, Hp], [tr, Hp], [tr + .4, [Hp[0] - 300, H + 220]]]);
    const placed = t >= tp, hand = hk.to;
    const sheetP = placed ? P : [hand[0] + off[0], hand[1] + off[1]];
    ctx.save(); shake(ctx, cam);
    HO.office(ctx, v, t, T, { solo, safe: { open: DOOR_OPEN, sheet: 0, glint: gauss(t, ti + .15, .18), ...IN }, host: false });
    if (!solo) { HO.sheetInSafe(ctx, sheetP, v.k); if (t < tr + .4) HO.hostArm(ctx, { sh, hand, k: ks, grip: 'pinch', a: -.15 }); }
    A.track(ctx, 'sheet', sheetP, placed ? 'placed' : 'held');
    ctx.restore(); },
  '8|— (без голоса': x => { const { ctx, t, T, cam, solo, s, d } = x, v = camView(HO.views.safeWide, { ...cam, dx: 0, dy: 0 }, 0, 0);   // ОБЩИЙ сейф и лампа: лист PAID стоит у ключа; ведущий кладёт ладонь на дверцу (ниже головы) и, шагнув, ведёт её до щелчка; поворачивает крестовину; лампа щёлкает и гаснет первой, потом общий уход в чёрное
    const tc0 = .3, tc1 = .9, shut = t < tc0 ? DOOR_OPEN : lerp(DOOR_OPEN, 0, E.inOutSine(clamp((t - tc0) / (tc1 - tc0)))), slam = t > tc1 ? Math.exp(-(t - tc1) * 9) : 0;
    const wk = A.walk(t, { C: HO.CAST.M, path: [AT_SAFE, [1442, 800]], t0: tc0, t1: tc1 + .05, fs: FS, view: 'side', facing: 1 });
    const turn = E.inOutCubic(clamp((t - 1.0) / .3)), off = A.lampK(t, 1.27, { off: true, dur: .12 });
    const push = HO.doorPt(shut, .45, .85), HC = HO.doorPt(0, .5, .64), sp = [HC[0] + Math.cos(-2.4 + turn * Math.PI / 2) * 15, HC[1] + Math.sin(-2.4 + turn * Math.PI / 2) * 15];
    const R = A.hand(t, [[0, null], [tc0, HO.doorPt(DOOR_OPEN, .45, .85)], [tc1, push], [1.0, sp], [1.3, sp], [1.6, null]]);
    const Rto = t >= tc0 && t <= tc1 ? push : t > 1.0 && t < 1.3 ? sp : R.to;
    ctx.save(); ctx.translate(0, 3 * slam * Math.sin((t - tc1) * 70)); shake(ctx, cam);
    HO.office(ctx, v, t, T, { solo, lampOn: off, safe: { open: shut, turn, sheet: 1, ...IN }, host: { feet: wk.at, pose: wk.pose, view: 'side', facing: 1, keys: [[0, 'neutral'], [.95, 'smug']], look: [.9, .1], R: { k: R.k, to: Rto || HC },
      grip: { R: t > .15 && t < 1.4 ? (t < tc1 + .02 ? 'open' : 'fist') : undefined } } });
    ctx.restore(); },
};
export const OVER = {};
export const SKIP_PROPS = {};
export const FLASH = {};
// лампа гаснет — у постановки (#348: абажур и его пятно, окно и бра остаются); ядро кадр не темнит
export const LAMP = { '8|— (без голоса': true };
