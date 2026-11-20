// film/shots/ch08.js — постановка гл. 8 (финал: ведущий в кабинете; владелец: ведущий агент). Ключ плана — 'глава|начало текста' (film/keys.js).
// Рисовальщик плана: x => {...}, x = { ctx, s, t, d, T, cam, camAt, solo, API }. Время — только слова (W_/W0), s.snap, s.ev (EV).
// Распечатка к финалу — с красным кругом вокруг evil и штампом PAID. Сейф — как в финале L001: закрыт, внутри латунный ключ и снимок.
// Порядок: лист к лампе (#342) -> блик на штампе (#343) -> складывает лист, идёт к сейфу (#344) -> поворачивается к сейфу, лампа качается (#345)
//   -> дверца открывается, внутри ключ (#346) -> лист ложится рядом с ключом (#347) -> дверца закрывается, ручка поворачивается, лампа гаснет — ядро (#348).
import { clamp, lerp, E } from 'engine';
import { gait } from 'engine/chars/gaits.js';   // походка движка (не экспортируется из index — берём модуль напрямую, движок не меняется)
import { W, H, camView, toS, lerpView, cover, glowSpot } from '../staging/common.js';
import * as HO from '../staging/host.js';
import * as PR from '../props.js';
import { inOutExpo, gauss, env, W_, W0, EV, shake } from './common.js';

const NEAR_LAMP = [930, 800], AT_SAFE = [1330, 800], SHEET = { circle: 1, paid: 1 }, SHEET_W = 74;
const sheetUp = (o, w = SHEET_W) => (c, P, sc) => { const s = sc / HO.CFG.fs; PR.printout(c, P[0] + 6 * s, P[1] - w * .58 * s, w * s, (o.a ?? -.06), { ...SHEET, ...o }); };
// сложенный лист (сгиб назад: видна нижняя половина со штампом PAID) в кисти
const folded = (fold, w = SHEET_W) => (c, P, sc) => { const s = sc / HO.CFG.fs; PR.printout(c, P[0] + 4 * s, P[1] - w * .4 * s, w * s, .04, { ...SHEET, fold, foldBack: true }); };

export const SHOTS = {
  '8|HOST: Evil, in February.': x => { const { ctx, t, T, cam, solo, s } = x, v = camView({ cx: 900, cy: 470, k: 1.85 }, cam, .4), te = EV(x, 0, W_(x, 'Evil', 0));   // СРЕДНИЙ ведущий с распечаткой: на «Evil» поднимает её к лампе — свет насквозь, красный круг и штамп PAID
    const up = E.inOutCubic(clamp((t - te + .02) / .4));
    ctx.save(); shake(ctx, cam);
    HO.office(ctx, v, t, T, { solo, host: { feet: NEAR_LAMP, keys: [[0, 'talk']], look: [-.6, -.25 * up], L: { k: 1, to: [lerp(872, 772, up), lerp(590, 458, up)] }, heldL: sheetUp({ glow: up, a: lerp(-.1, .04, up) }) } });   // лист перед абажуром
    if (!solo) glowSpot(ctx, ...toS(v, [760, 420]), 200 * v.k, '255,214,140', .35 * up);
    ctx.restore(); },
  '8|Paid, by May.': x => { const { ctx, t, T, cam, solo, s } = x, tp = EV(x, 0, W_(x, 'Paid', 0));   // ВСТАВКА штамп PAID: лист в руке ведущего у лампы во весь кадр; на «Paid» по красному штампу пробегает блик лампы
    if (solo) return; const v = camView(HO.views.lampCu, cam, .2), sc = 1.15 * (1 + (cam.z - 1) * .5), C = [W * .5, H * .5 + 40];
    ctx.save(); shake(ctx, cam);
    HO.office(ctx, v, t, T, { blur: true, host: false });
    ctx.fillStyle = 'rgba(10,6,4,.35)'; ctx.fillRect(0, 0, W, H);
    PR.printout(ctx, C[0], C[1], 600 * sc, .03, { ...SHEET, glow: .45 });
    HO.insertHand(ctx, { cx: W / 2, cy: H / 2, k: 1 }, [C[0] + 292 * sc, C[1] + 60 * sc], [W + 300, C[1] + 420 * sc], 3.2);   // кисть держит правый край листа (в кадре и при ударах камеры)
    const g = clamp((t - tp) / .6), sp = [C[0] + (40 - 190 + 380 * g) * sc, C[1] + (200 - 30) * sc];   // блик идёт по штампу слева направо
    if (t > tp && g < 1) { HO.sparkle(ctx, sp, 120 * sc, Math.sin(Math.PI * g)); glowSpot(ctx, sp[0], sp[1], 260 * sc, '255,220,170', .35 * Math.sin(Math.PI * g)); }
    ctx.restore(); },
  '8|HOST: And the receipt goes': x => { const { ctx, t, T, cam, solo, s, d } = x, v = camView(HO.views.wide, cam, .5), tr = W_(x, 'receipt', EV(x, 0, .2));   // ОБЩИЙ ведущий идёт к сейфу: шаг в сторону сейфа; на «receipt» складывает лист пополам
    const fold = E.inOutCubic(clamp((t - tr) / .35)), wk = clamp(t / d), feet = [lerp(NEAR_LAMP[0], 1010, E.inOutCubic(wk)), 800];
    const legs = gait(HO.CAST.M, 'walk', t * 1.4, { view: 'threeQuarter', facing: 1 }).legs;
    ctx.save(); shake(ctx, cam);
    HO.office(ctx, v, t, T, { solo, host: { feet, view: 'threeQuarter', facing: 1, keys: [[0, 'talk']], look: [.7, .3], legs, L: { k: 1, to: [feet[0] - 20, 560] }, heldL: folded(fold) } });
    ctx.restore(); },
  '8|where all good receipts go.': x => { const { ctx, t, T, cam, solo, s } = x, v = camView(HO.views.safeMid, cam, .2), tg = W_(x, 'go', s.snap ?? EV(x, 0, 1.28));   // СРЕДНИЙ сейф: ведущий у сейфа со сложенным листом; на «go» поворачивается к сейфу, свет лампы качается
    const turn = E.inOutCubic(clamp((t - tg + .1) / .3)), sway = clamp((t - tg) / .3);
    ctx.save(); shake(ctx, cam);
    HO.office(ctx, v, t, T, { solo, sway: 0, host: { feet: AT_SAFE, view: turn > .5 ? 'threeQuarter' : undefined, facing: 1, keys: [[0, 'talk']], look: [lerp(.2, .9, turn), .1], L: { k: 1, to: [AT_SAFE[0] - 30, 560] }, heldL: folded(1) } });
    if (!solo && sway > 0) { const P = toS(v, [1360 + 180 * Math.sin((t - tg) * 2.4), 470]); glowSpot(ctx, P[0], P[1], 380 * v.k, '255,206,130', .16 * sway); }   // лампа качается: тёплое пятно ходит по кабинету (≤0.4 Гц), яркость кадра почти та же
    ctx.restore(); },
  '8|HOST: Some words get deleted.': x => { const { ctx, t, cam, solo, s } = x, td = W_(x, 'deleted', s.snap ?? EV(x, 0, .74));   // ВСТАВКА сейф открывается: на «deleted» дверца уходит — внутри латунный ключ из прошлой серии (блик)
    if (solo) return; const op = E.inOutCubic(clamp((t - td) / .4)), z = 1 + (cam.z - 1) * .5;
    ctx.save(); shake(ctx, cam); ctx.translate(W / 2, H / 2); ctx.scale(z, z); ctx.translate(-W / 2, -H / 2);
    HO.safeInside(ctx, t, { key: { glint: gauss(t, td + .55, .2) } });
    HO.safeDoor(ctx, 1 - op, 0);
    ctx.restore(); },
  '8|These ones got invoiced.': x => { const { ctx, t, cam, solo, s } = x, ti = W_(x, 'invoiced', s.snap ?? EV(x, 0, .62));   // КРУПНО лист рядом с ключом: рука ведущего кладёт сложенный лист (виден штамп PAID) рядом с латунным ключом
    if (solo) return; const z = 1.25 * (1 + (cam.z - 1) * .5), lay = E.inOutCubic(clamp((t - ti + .4) / .45)), out = E.inOutCubic(clamp((t - ti - .15) / .4));
    const at = [lerp(1420, 1240, lay), lerp(520, 815, lay)], fl = lerp(0, 1, lay);
    ctx.save(); shake(ctx, cam); ctx.translate(1120, 760); ctx.scale(z, z); ctx.translate(-1120, -760);
    HO.safeInside(ctx, t, { key: { glint: gauss(t, ti + .1, .18) }, sheet: { ...SHEET, fold: 1, foldBack: true, at, w: 300, a: lerp(.3, .08, lay), flat: fl } });
    if (out < 1) HO.insertHand(ctx, { cx: W / 2, cy: H / 2, k: 1 }, [at[0] + 150 + 500 * out, at[1] - 60 + 300 * out], [W + 400, -200], 3.0);
    ctx.restore(); },
  '8|— (без голоса': x => { const { ctx, t, T, cam, solo, s, d } = x, v = camView(HO.views.wide, cam, .3);   // ОБЩИЙ сейф закрывается: дверца захлопывается, ручка поворачивается; ведущий у сейфа; лампа гаснет — ядро
    const cl = E.inCubic(clamp((t - .15) / .4)), turn = E.outBack(clamp((t - .8) / .4));
    ctx.save(); shake(ctx, cam);
    HO.office(ctx, v, t, T, { solo, safe: { open: 1 - cl, turn }, host: { feet: [1250, 800], keys: [[0, 'neutral'], [.7, 'smug']], look: [.5, .1], R: { k: env(t, .1, .7, .2, .3), to: [1440, 470] } } });
    ctx.restore(); },
};
export const OVER = {
};
export const SKIP_PROPS = {};
export const FLASH = {};
