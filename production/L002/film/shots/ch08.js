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
const SW = 168;                                         // лист A4 в руке ведущего: ширина в ед. фигуры (92 px плейта)
// лист в щепоти за правый край (лист слева от кисти — перед абажуром); back — видна обратная сторона (свет насквозь)
const sheetAtLamp = o => A.held(x => PR.printout(x, -SW / 2 + 6, 4, SW, 0, { ...SHEET, ...o }), { abs: 0, id: 'sheet' });
// сложенный лист (видна нижняя половина со штампом PAID) за линию сгиба
const foldedHeld = (w = SW * .74) => A.held(x => PR.printout(x, 0, 6, w, 0, { ...SHEET, fold: 1, foldBack: true }), { abs: 0, id: 'sheet' });
const SHADE_C = [736, 392];                              // центр абажура (плейт)

export const SHOTS = {
  '8|HOST: Evil, in February.': x => { const { ctx, t, T, cam, solo, s } = x, v = camView({ cx: 860, cy: 470, k: 1.85 }, cam, .4), te = EV(x, 0, W_(x, 'Evil', 0));   // СРЕДНИЙ ведущий: на «Evil» поднимает распечатку к самой лампе — свет насквозь (рифма с #19): красный круг, штамп PAID, «evil» проступает
    const up = E.inOutCubic(clamp((t - te - .02) / .45)), from = [NEAR_LAMP[0] - 52, 600], to = [SHADE_C[0] + SW * FS / 2 - 2, SHADE_C[1] + 14];
    ctx.save(); shake(ctx, cam);
    HO.office(ctx, v, t, T, { solo, host: { feet: NEAR_LAMP, keys: [[0, 'talk']], look: [-.7, -.3 * up], L: { k: 1, to: [lerp(from[0], to[0], up), lerp(from[1], to[1], up)] }, grip: { L: 'pinch' },
      heldL: sheetAtLamp({ back: up > .55, glow: up }) } });
    if (!solo) { glowSpot(ctx, ...toS(v, SHADE_C), 230 * v.k, '255,214,140', .3 * up); glowSpot(ctx, ...toS(v, [SHADE_C[0] + 4, SHADE_C[1] + 8]), 90 * v.k, '255,226,170', .45 * up); }   // бумага светится
    ctx.restore(); },
  '8|Paid, by May.': x => { const { ctx, t, T, cam, solo, s } = x, tp = EV(x, 0, W_(x, 'Paid', 0));   // ВСТАВКА штамп PAID: тот же лист в щепоти ведущего у лампы; на «Paid» по красному штампу проходит блик; наезд не срезает штамп
    if (solo) return; const z = 1 + (cam.z - 1) * .35, v = camView(HO.views.lampCu, cam, .2), sc = 1.04 * z, C = [W * .47, H * .43];   // лист целиком; наезд мягкий — PAID и evil в кадре
    ctx.save(); shake(ctx, cam);
    HO.office(ctx, v, t, T, { blur: true, host: false });
    ctx.fillStyle = 'rgba(10,6,4,.4)'; ctx.fillRect(0, 0, W, H);
    glowSpot(ctx, C[0] - 120, C[1] - 40, 900, '255,206,130', .35);                                 // абажур за листом
    PR.printout(ctx, C[0], C[1], 600 * sc, .03, { ...SHEET, glow: .4 });
    const k = 4.6 * sc, edge = [C[0] + 300 * sc, C[1] + 318 * sc];                                    // кисть ведущего держит правый край листа (щепоть)
    HO.hostArm(ctx, { sh: [edge[0] + 330, H + 420], hand: [edge[0] + 6, edge[1]], k, grip: 'pinch', a: Math.PI });
    const g = clamp((t - tp) / .7), sp = [C[0] + (40 - 190 + 380 * g) * sc, C[1] + (200 - 30) * sc];   // блик идёт по штампу слева направо
    if (t > tp && g < 1) { HO.sparkle(ctx, sp, 110 * sc, Math.sin(Math.PI * g)); glowSpot(ctx, sp[0], sp[1], 240 * sc, '255,220,170', .3 * Math.sin(Math.PI * g)); }
    ctx.restore(); },
  '8|HOST: And the receipt goes': x => { const { ctx, t, T, cam, solo, s, d } = x, v = camView(HO.views.wide, cam, .5), tr = W_(x, 'receipt', EV(x, 0, .2));   // ОБЩИЙ ведущий идёт к сейфу (шаги); на «receipt» складывает лист пополам двумя руками (верхняя половина уходит назад, PAID к нам)
    const fold = E.inOutCubic(clamp((t - tr) / .4)), wk = A.walk(t, { C: HO.CAST.M, path: [NEAR_LAMP, [1290, 800]], t0: 0, t1: d + .45, fs: FS, view: 'threeQuarter', facing: 1 });
    const F = wk.at, cy = 552, w = SW * FS * lerp(1, .74, fold);
    ctx.save(); shake(ctx, cam);
    HO.office(ctx, v, t, T, { solo, host: { feet: F, view: 'threeQuarter', facing: 1, keys: [[0, 'talk']], look: [.6, .2], pose: wk.pose,
      L: { k: 1, to: [F[0] - w / 2 + 4, cy] }, R: { k: 1, to: [F[0] + w / 2 - 4, cy] }, grip: { L: 'pinch', R: 'pinch' },
      heldL: A.held(q => PR.printout(q, SW * lerp(1, .74, fold) / 2 - 6, 10, SW * lerp(1, .74, fold), 0, { ...SHEET, fold, foldBack: true }), { abs: 0, id: 'sheet' }) } });
    ctx.restore(); },
  '8|where all good receipts go.': x => { const { ctx, t, T, cam, solo, s } = x, tg = W_(x, 'go', s.snap ?? EV(x, 0, 1.28));   // СРЕДНИЙ сейф (лампа в кадре): ведущий доходит до сейфа со сложенным листом; на «go» поворачивается к сейфу и шагает; абажур качается
    const v = camView({ cx: 1170, cy: 450, k: 1.55 }, cam, .2);
    const arr = A.walk(t, { C: HO.CAST.M, path: [[1290, 800], [1330, 800]], t0: -.3, t1: .3, fs: FS, view: 'threeQuarter', facing: 1 });
    const st = A.walk(t, { C: HO.CAST.M, path: [[1330, 800], AT_SAFE], t0: tg + .12, t1: tg + .7, fs: FS, view: 'side', facing: 1 });
    const F = t < tg ? arr.at : st.at, tv = A.turn(t, tg - .05, { view: 'threeQuarter', facing: 1 }, { view: 'side', facing: 1 }, 6 / 30);
    const sw = .055 * Math.sin(t * 3.1) * Math.exp(-t * .45);                                        // абажур качается (затухает)
    ctx.save(); shake(ctx, cam);
    HO.office(ctx, v, t, T, { solo, shadeA: sw, host: { feet: F, ...tv, keys: [[0, 'talk']], look: [lerp(.3, .9, clamp((t - tg) / .3)), .1], pose: (t < tg ? arr : st).pose,
      L: { k: 1, to: [F[0] - 30, 590] }, grip: { L: 'pinch' }, heldL: foldedHeld() } });
    ctx.restore(); },
  '8|HOST: Some words get deleted.': x => { const { ctx, t, T, cam, solo, s } = x, td = W_(x, 'deleted', s.snap ?? EV(x, 0, .74));   // ВСТАВКА сейф открывается: рука ведущего берётся за крестовину; на «deleted» тянет — дверца поворачивается на петлях; внутри полки с золотом, латунный ключ (блик)
    const v = camView({ cx: 1505, cy: 385, k: 2.5 }, cam, .1), pull = E.inOutSine(clamp((t - td + .05) / .45)), rel = td + .4;
    const open = t < rel ? .42 * pull : lerp(.42, 1, E.outCubic(clamp((t - rel) / .5)));
    const grab = A.hand(t, [[0, null], [.4, HO.doorPt(0, .5, .64)]]), HP = t < .4 ? grab.to : t < rel ? HO.doorPt(open, .5, .64) : HO.doorPt(.42, .5, .64);
    const R = t < rel ? { k: grab.k, to: HP } : A.hand(t, [[rel, HP], [rel + .45, null]]);
    ctx.save(); shake(ctx, cam);
    HO.office(ctx, v, t, T, { solo, blur: true, safe: { open, glint: gauss(t, td + .6, .2) }, host: { feet: AT_SAFE, view: 'side', facing: 1, keys: [[0, 'neutral'], [td + .5, 'smug']], look: [.9, .1], R,
      L: { k: 1, to: [AT_SAFE[0] - 30, 590] }, grip: { L: 'pinch', R: t < rel && t > .3 ? 'fist' : undefined }, heldL: foldedHeld() } });
    ctx.restore(); },
  '8|These ones got invoiced.': x => { const { ctx, t, T, cam, solo, s } = x, ti = W_(x, 'invoiced', s.snap ?? EV(x, 0, .62));   // КРУПНО внутри сейфа: рука ведущего ставит сложенный лист (PAID к нам) вплотную к латунному ключу, отпускает и уходит
    const v = camView({ cx: 1580, cy: 490, k: 5.4 }, cam, .1), placed = t >= ti, P = toS(v, HO.SAFE.sheet), ks = FS * v.k;
    const hold = [P[0], P[1] - 8 * ks], hk = A.hand(t, [[0, [hold[0] - 380, H + 260]], [ti - .12, hold], [ti + .06, hold], [ti + .55, [hold[0] - 420, H + 320]]]);
    ctx.save(); shake(ctx, cam);
    HO.office(ctx, v, t, T, { solo, safe: { open: 1, sheet: placed ? 1 : 0, glint: gauss(t, ti + .15, .18) }, host: false });
    if (!solo && t < ti + .55) HO.hostArm(ctx, { sh: [hold[0] - 560, H + 560], hand: hk.to, k: ks, grip: 'pinch', a: -Math.PI / 2,
      held: placed ? null : A.held(q => PR.printout(q, 0, 8 / FS, 68 / FS, .04, { ...SHEET, fold: 1, foldBack: true }), { abs: 0, id: 'sheet' }) });
    A.track(ctx, 'sheet', placed ? P : hk.to, placed ? 'placed' : 'held');
    ctx.restore(); },
  '8|— (без голоса': x => { const { ctx, t, T, cam, solo, s, d } = x, v = camView(HO.views.wide, cam, .3);   // ОБЩИЙ сейф закрывается: ведущий у сейфа толкает дверцу — она поворачивается на петлях и захлопывается, он поворачивает крестовину; лампа гаснет (сама лампа)
    const push = E.inOutSine(clamp((t - .12) / .45)), shut = t < .57 ? lerp(1, .55, push) : lerp(.55, 0, E.inCubic(clamp((t - .57) / .22))), slam = t > .79 ? Math.exp(-(t - .79) * 9) : 0;
    const turn = E.inOutCubic(clamp((t - 1.0) / .4)), off = A.lampK(t, 1.55, { off: true, dur: .35 });
    const edge = HO.doorPt(t < .57 ? shut : .55, .97, .55), HC = HO.doorPt(0, .5, .64), sp = [HC[0] + Math.cos(-2.4 + turn * Math.PI / 2) * 15, HC[1] + Math.sin(-2.4 + turn * Math.PI / 2) * 15];
    const R = A.hand(t, [[0, null], [.12, edge], [.57, edge], [.8, null], [.85, null], [1.0, sp], [1.4, sp], [1.75, null]]);
    const Rto = t > .12 && t < .57 ? edge : t > 1.0 && t < 1.4 ? sp : R.to;
    ctx.save(); ctx.translate(0, 3 * slam * Math.sin((t - .79) * 70)); shake(ctx, cam);
    HO.office(ctx, v, t, T, { solo, lampOn: off, safe: { open: shut, turn }, host: { feet: AT_SAFE, view: 'side', facing: 1, keys: [[0, 'neutral'], [.9, 'smug']], look: [.9, 0], R: { k: R.k, to: Rto || HC },
      grip: { R: t > .1 && t < 1.45 ? (t < .6 ? 'open' : 'fist') : undefined } } });
    ctx.restore(); },
};
export const OVER = {};
export const SKIP_PROPS = {};
export const FLASH = {};
// лампа гаснет — у постановки (#348: абажур и его пятно, окно и бра остаются); ядро кадр не темнит
export const LAMP = { '8|— (без голоса': true };
