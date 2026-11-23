// film/shots/ch01.js — постановка гл. 1 (ведущий в кабинете). Ключ плана — 'глава|начало текста' (film/keys.js).
// Рисовальщик плана: x => {...}, x = { ctx, s, t, d, T, cam, camAt, solo, API }. Время — только слова (W_/W0), s.snap, s.ev (EV).
// Ревью раунда 1 (REVIEW_1_ch0-2_8.md #21–#34, S1–S4, S11, S15): распечатка и ключи ЛЕЖАТ на столешнице (host.js DESK — перспектива стола);
// во вставках — стол сверху (deskInsert) и та же рука-линия ведущего с пальцами (hostArm); предмет в кисти — act.held (щепоть);
// лампа загорается сама (абажур и пятно, без провала всего кадра — LAMP); лист к лампе — свет насквозь; прикалывает лист, повернувшись к доске.
import { clamp, lerp, E } from 'engine';
import { W, H, camView, toS, glowSpot } from '../staging/common.js';
import * as HO from '../staging/host.js';
import * as PZ from '../staging/prison.js';
import * as CX from '../staging/colossus_ext.js';
import * as PR from '../props.js';
import { gauss, W_, EV, shake } from './common.js';
import * as A from '../act.js';

const NEAR_LAMP = [880, 800], AT_BOARD = [1100, 762], FS = HO.CFG.fs;   // у доски — на шаг глубже (ступни за кадром): кисть достаёт до кнопки   // ревью 2: у доски ведущий стоит левее — лист прикалывается справа от головы и виден
const DSHEET = { x: 58, y: 46, a: -.1 };                         // распечатка на столе: левее ведущего, у лампы (на общем #17 видна, не за его рукой)
const KEYS_AT = [118, 56];                                       // связка падает на голое дерево у передней кромки, перед конвертом (как на вставке #22)
const SW = 168;                                                  // лист A4 в руке ведущего (ед. фигуры)
const SHADE_C = [736, 392];
export const PIN = [1212, 352, 56];                              // распечатка на пробковой доске: центр, ширина (плейт); кнопка — сверху
const PIN_TOP = [PIN[0], PIN[1] - PIN[2] * .58];
// лист в щепоти за правый край, лист слева от кисти (перед абажуром)
const sheetAtLamp = o => A.held(x => PR.printout(x, -SW / 2 + 6, 4, SW, 0, o), { abs: 0, id: 'sheet' });
// лист с карты printout (600×780, центр) -> экран через плоскость вставки: it — { x, y, w, h } (см), (lx, ly) — ед. листа
const onSheet = (pl, it, lx, ly) => pl.pt(it.x + lx / 600 * it.w, it.y + ly / 780 * it.h);

export const SHOTS = {
  '1|HOST: Evening.': x => { const { ctx, t, T, cam, solo, s } = x, v = camView(HO.views.wide, cam, .6), t0 = EV(x, 0, W_(x, 'Evening', 0));   // ОБЩИЙ кабинет: на «Evening» щёлкает и загорается сама лампа (абажур и пятно); ведущий приподнимает котелок; распечатка лежит на столе
    const on = A.lampK(t, t0 + .1, { dur: .18 }), tip = E.inOutCubic(clamp((t - t0 - .35) / .25)) * (1 - E.inOutCubic(clamp((t - t0 - .8) / .25)));
    ctx.save(); shake(ctx, cam);
    HO.office(ctx, v, t, T, { solo, lampOn: on, deskSheet: { ...DSHEET }, host: { keys: [[0, 'neutral'], [t0 + .3, 'smile']], tilt: -.04 * tip, hatTip: tip * 1.1, R: { k: tip, to: [1108, 362] } } });
    if (!solo && t > t0 + .1) HO.lampFlare(ctx, v, .55 * Math.exp(-(t - t0 - .1) * 9));   // вспышка — только после щелчка (без «предсвечения»)
    ctx.restore(); },
  '1|Careful with that page.': x => { const { ctx, t, T, cam, solo, s } = x, tp = W_(x, 'page', s.snap ?? EV(x, 0, .6));   // ВСТАВКА стол сверху: распечатка сползает к краю столешницы; на «page» указательный палец ведущего придавливает её
    if (solo) return; const z = 1 + (cam.z - 1) * .4, Q = [[170 - 60 * z, 30], [W - 170 + 60 * z, 30], [W + 120, 870], [-120, 870]];
    ctx.save(); shake(ctx, cam);
    const pl = HO.deskInsert(ctx, { Q, w: 60, h: 50, watch: [330, 150, 70] });
    const u = E.inCubic(clamp(t / tp)), it = { id: 'sheet', x: lerp(27, 31, u), y: lerp(17, 36, u), w: 21, h: 29.7, a: lerp(-.1, -.2, u), state: 'lying' };
    pl.item(ctx, A.V1, it, (q, w, h) => PR.printout(q, w / 2, h / 2, w, 0, {}), { res: 40 });
    const tipP = pl.pt(it.x + 2, it.y + 4), k = 7.2, a = -2.35,   /* ревью 3 (#18): палец ближе к середине листа, кисть с поджатыми пальцами (pointF) */ r = 12 * k, palm = [tipP[0] - Math.cos(a) * r * 2, tipP[1] - Math.sin(a) * r * 2];
    const hk = A.hand(t, [[tp - .5, [palm[0] + 700, H + 400]], [tp, palm], [9, palm]]);
    if (t > tp - .5) HO.hostArm(ctx, { sh: [hk.to[0] + 900, hk.to[1] + 1100], hand: hk.to, k, grip: 'pointF', a });
    if (t > tp) glowSpot(ctx, tipP[0], tipP[1], 70, '255,230,180', .25 * Math.exp(-(t - tp) * 6));
    ctx.restore(); },
  "1|It's worth more than it looks.": x => { const { ctx, t, T, cam, solo, s } = x, v = camView(HO.views.lampCu, cam, .3), tw = W_(x, 'worth', EV(x, 0, .12));   // КРУПНО ведущий у лампы: на «worth» поднимает лист к самому абажуру — бумага светится насквозь, «evil» проступает красным с обратной стороны
    const up = E.inOutCubic(clamp((t - tw + .05) / .45)), from = [NEAR_LAMP[0] - 52, 600], to = [SHADE_C[0] + SW * FS / 2 - 2, SHADE_C[1] + 14];
    // ревью 2: лист поворачивается обратной стороной к нам за ~8 кадров вокруг вертикальной оси (видно ребро), кисть держит тот же край
    const rot = E.inOutSine(clamp((t - tw - .22) / .27)), cs = Math.cos(Math.PI * rot), half = (SW / 2 - 6) * FS;
    const C0 = [lerp(from[0], to[0], up) - half, lerp(from[1], to[1], up)], HP = [C0[0] + half * cs, C0[1]];
    ctx.save(); shake(ctx, cam);
    HO.office(ctx, v, t, T, { solo, blur: true, host: { feet: NEAR_LAMP, keys: [[0, 'talk']], look: [-.7, -.3 * up], L: { k: 1, to: HP }, grip: { L: 'pinch' },
      heldL: A.held(q => { q.save(); q.translate(-(SW / 2 - 6) * cs, 4); q.scale(Math.max(.035, Math.abs(cs)), 1); PR.printout(q, 0, 0, SW, 0, { back: cs < 0, glow: up * (cs < 0 ? 1 : .5) }); q.restore(); }, { abs: 0, id: 'sheet' }) } });
    if (!solo) { glowSpot(ctx, ...toS(v, SHADE_C), 230 * v.k, '255,214,140', .3 * up); glowSpot(ctx, ...toS(v, [SHADE_C[0] + 4, SHADE_C[1] + 8]), 90 * v.k, '255,226,170', .45 * up); }
    ctx.restore(); },
  '1|HOST: One man calls a company evil.': x => { const { ctx, t, T, cam, solo, s } = x, te = W_(x, 'evil', EV(x, 0, s.snap ?? 1.2));   // СВЕРХКРУПНО лист на столе: на «evil» красная ручка в кисти ведущего обводит слово кругом; рука уходит — слово в круге видно целиком
    if (solo) return; const ev = PR.evilAt(), z = 1 + (cam.z - 1) * .4;
    const it = { id: 'sheet', x: 15, y: 13, w: 21, h: 29.7, a: 0, state: 'lying' };
    // плоскость стола (30 × 22 см) так, чтобы слово evil было в центре кадра
    const c = 64 * z, ex = it.x + ev[0] / 600 * it.w, ey = it.y + ev[1] / 780 * it.h, Q = [[W / 2 - ex * c * .94, H / 2 - ey * c * .92], [W / 2 + (30 - ex) * c * .94, H / 2 - ey * c * .92], [W / 2 + (30 - ex) * c * 1.06, H / 2 + (22 - ey) * c * 1.06], [W / 2 - ex * c * 1.06, H / 2 + (22 - ey) * c * 1.06]];
    ctx.save(); shake(ctx, cam);
    const pl = HO.deskInsert(ctx, { Q, w: 30, h: 22, edgeH: 0 });
    const k = clamp((t - te + .05) / .5);
    pl.item(ctx, A.V1, it, (q, w, h) => PR.printout(q, w / 2, h / 2, w, 0, { circle: k }), { res: 70 });
    const a = -2.4 + k * Math.PI * 2 * 1.12, tip = onSheet(pl, it, ev[0] + Math.cos(a) * ev[2] * .8, ev[1] + Math.sin(a) * 34);
    const ks = 9 * z, ang = -2.5, len = 68 * ks, grip = [tip[0] - Math.cos(ang) * len, tip[1] - Math.sin(ang) * len];
    const off = A.hand(t, [[te - .55, [grip[0] + 900, grip[1] + 700]], [te - .08, grip], [te + .5, grip], [te + .95, [grip[0] + 900, grip[1] + 800]]]);
    const hp = t > te - .08 && t < te + .5 ? grip : off.to;   // ревью 3: плечо ближе (было +1500/+1700 — длиннее руки, кисть не дотягивалась, кончик ручки уходил с линии обвода)
    if (t > te - .55 && t < te + .95) HO.hostArm(ctx, { sh: [hp[0] + 1000, hp[1] + 1050], hand: hp, k: ks, grip: 'fist', held: A.held(A.PROP.pen('#c8231f', 66), { abs: ang, id: 'pen' }) });
    ctx.save(); ctx.globalCompositeOperation = 'multiply'; const g = ctx.createRadialGradient(W * .25, H * .2, 0, W * .25, H * .2, W * 1.1); g.addColorStop(0, 'rgb(255,240,214)'); g.addColorStop(1, 'rgb(150,112,84)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.restore();   // свет лампы слева сверху
    ctx.restore(); },
  '1|Three months later, he hands it the keys': x => { const { ctx, t, T, cam, solo, s } = x, v = camView(HO.views.mid, cam, .4), th = W_(x, 'hands', 1.0), tk = W_(x, 'keys', s.snap ?? EV(x, 0, 1.56));   // СРЕДНИЙ ведущий держит связку за кольцо; на «hands» протягивает её над столом; на «keys» пальцы разжимаются — связка падает на столешницу (звон, подскок) и лежит
    const fw = E.inOutCubic(clamp((t - th + .1) / .4)), hand = [lerp(1135, 1196, fw), lerp(478, 470, fw)];
    const ringAt = HO.deskPt(KEYS_AT[0], KEYS_AT[1]), tr = tk - .16;   // пальцы разжимаются чуть до слова: на «keys» связка уже ударилась и подскочила, лежит ≥ 6 кадров до склейки
    const ts = A.toss(t, { t0: tr, from: [hand[0], hand[1] + 6], to: ringAt, h: 4, dur: .17, spin: 0, bounce: .9 }), down = A.hand(t, [[tr + .05, hand], [tr + .55, null]]);
    ctx.save(); shake(ctx, cam);
    HO.office(ctx, v, t, T, { solo, deskSheet: { ...DSHEET, circle: 1 }, deskKeys: ts.state === 'landed' ? { x: KEYS_AT[0], y: KEYS_AT[1] } : null,
      host: { keys: [[0, 'talk']], look: [.45, ts.state === 'held' ? -.1 : .5], R: t < tr ? { k: 1, to: hand } : down, grip: { R: t < tr ? 'pinch' : 'open' },
        heldR: ts.state === 'held' ? A.held(q => PR.keyring(q, 0, 50, .5, 0, { lie: 0, swing: Math.sin(t * 4.2) * .12 }), { abs: Math.sin(t * 3) * .1, id: 'keys' }) : null } });
    if (ts.state === 'held') A.track(ctx, 'keys', toS(v, hand), 'held');
    if (!solo && ts.state === 'air') { const P = toS(v, ts.P); PR.keyring(ctx, P[0], P[1] + 50 * .5 * FS * v.k, .5 * FS * v.k, 0, { lie: .3, swing: .3 }); A.track(ctx, 'keys', P, 'air'); }
    if (!solo && ts.state === 'landed' && t < tr + .5) HO.sparkle(ctx, toS(v, ringAt), 36 * v.k, .6 * Math.exp(-(t - tr - .2) * 8));
    ctx.restore(); },
  '1|to the machine he built for his own AI.': x => { const { ctx, t, T, cam, solo, s } = x, ta = W_(x, 'AI', s.snap ?? EV(x, 0, 1.76));   // ВСТАВКА стол сверху: связка лежит; на «AI» пальцы ведущего переворачивают бирку — на обороте «GROK»
    if (solo) return; const z = 1 + (cam.z - 1) * .12, Q = [[-260 * z, -60], [W + 260 * z, -60], [W + 40, 900], [-40, 900]];   // наезд мягкий — бирка целиком в кадре
    ctx.save(); shake(ctx, cam);
    const pl = HO.deskInsert(ctx, { Q, w: 56, h: 34 });
    const f = E.inOutSine(clamp((t - ta + .05) / .42)), it = { id: 'keys', x: 44, y: 12, w: 50, h: 50, a: .5, state: 'lying' };   // ревью 2: правее — бирка COLOSSUS целиком в кадре
    pl.item(ctx, A.V1, it, (q, w, h) => PR.keyring(q, w / 2, h / 2, .1, 0, { lie: 0, flip: f }), { res: 40 });
    // бирка: от кольца — по повороту .95 рад, 194 ед. (рисунок keyring) -> см предмета -> экран
    const ca = Math.cos(it.a), sa = Math.sin(it.a), lx = -194 * Math.sin(.95) * .1, ly = 194 * Math.cos(.95) * .1;
    const tag = pl.pt(it.x + lx * ca - ly * sa, it.y + lx * sa + ly * ca), k = 6.2, P = [tag[0] + 30, tag[1] + 12];   // ревью 3 (#22): рука толще, кисть — щепоть с пальцами (pinchF)
    const hk = A.hand(t, [[ta - .6, [P[0] + 600, H + 300]], [ta - .1, P], [ta + .4, [P[0] - 6, P[1] - 4]], [ta + .85, [P[0] + 700, H + 400]]]);
    if (t > ta - .6 && t < ta + .85) HO.hostArm(ctx, { sh: [hk.to[0] + 560, hk.to[1] + 1300], hand: hk.to, k, grip: 'pinchF', a: -2.6, elbow: 1 });
    if (t > ta + .45) HO.sparkle(ctx, tag, 60, .5 * Math.exp(-(t - ta - .45) * 4));
    ctx.restore(); },
  '1|So what changed?': x => { const { ctx, t, T, cam, solo, s } = x, v = camView(HO.views.board, cam, .3), tc = W_(x, 'changed', s.snap ?? EV(x, 0, .42));   // КРУПНО ведущий поворачивается к пробковой доске, тянется и на «changed» прикалывает распечатку кнопкой; поворачивается к нам
    // ревью 2: без вида со спины — ведущий в профиль к доске (лицо видно), тянется вправо-вверх, лист прикалывается справа от головы и остаётся на виду
    const tv = t < tc + .35 ? A.turn(t, 0, { view: 'threeQuarter', facing: 1 }, { view: 'side', facing: 1 }, 6 / 30) : A.turn(t, tc + .35, { view: 'side', facing: 1 }, { view: 'threeQuarter', facing: 1 }, 6 / 30);
    const pinned = t >= tc, R = A.hand(t, [[0, [AT_BOARD[0] + 60, 560]], [tc, PIN_TOP], [tc + .15, PIN_TOP], [tc + .55, null]]);
    ctx.save(); shake(ctx, cam);
    HO.office(ctx, v, t, T, { solo, pinned: pinned ? { circle: 1 } : null, pinAt: PIN, host: { feet: AT_BOARD, ...tv, keys: [[0, 'talk']], look: [.6, -.4], R, grip: { R: t < tc + .15 ? 'pinch' : undefined },
      heldR: pinned ? null : A.held(q => PR.printout(q, 0, PIN[2] * .58 / FS, PIN[2] / FS, .03, { circle: 1 }), { abs: 0, id: 'sheet' }) } });
    if (!solo && pinned) HO.sparkle(ctx, toS(v, PIN_TOP), 30 * v.k, .7 * Math.exp(-(t - tc) * 6));
    if (pinned) A.track(ctx, 'sheet', toS(v, PIN), 'placed');
    ctx.restore(); },
  '1|a ghost in a prison cell,': x => { const { ctx, t, T, cam, solo, s } = x, v = camView({ cx: 1060, cy: 410, k: 1.42 }, cam, .3), tg = W_(x, 'ghost', EV(x, 0, .1));   // СРЕДНИЙ тюрьма: окно с решёткой, ТВ с биржей; на «ghost» на стене у ТВ проступает тень человека в тюремной рубахе с копной кудрей — самого человека не видно
    ctx.save(); shake(ctx, cam);
    PZ.room(ctx, v, t, T, { solo });
    if (!solo) PZ.tvScreen(ctx, v, (q, w, h) => PZ.tvNews(q, w, h, t, 0));
    // тень: SBF (копна кудрей) + воротник рубахи-робы — в силуэте
    PZ.wallShadow(ctx, v, t, T, E.outCubic(clamp((t - tg) / .55)), { after: (c, out) => { const s = out.s, P = [out.head[0], out.head[1] + 150 * s]; c.fillStyle = '#000';
      for (const sd of [-1, 1]) { c.beginPath(); c.moveTo(P[0] + sd * 14 * s, P[1] - 20 * s); c.lineTo(P[0] + sd * 120 * s, P[1] - 6 * s); c.lineTo(P[0] + sd * 40 * s, P[1] + 70 * s); c.closePath(); c.fill(); } } });
    ctx.restore(); },
  '1|and a factory in Memphis.': x => { const { ctx, t, cam, solo, s } = x, v = camView(CX.views.wide, cam, .3), tm = W_(x, 'Memphis', EV(x, 0, .76));   // ОБЩИЙ завод ночью: турбины выдыхают пар (на «Memphis» — гуще); подпись MEMPHIS, TN — на тёмной подложке
    if (solo) return; ctx.save(); shake(ctx, cam); CX.factory(ctx, v, t, { puff: tm }); ctx.restore(); A.caption(ctx, 'MEMPHIS, TN', t - tm); },
  '1|But it starts with a warning.': x => { const { ctx, t, T, cam, solo, s } = x, v = camView({ cx: 960, cy: 400, k: 2.3 }, cam, .3), tw = W_(x, 'warning', EV(x, 0, 1.14));   // КРУПНО ведущий у лампы: на «warning» поднимает указательный палец у плеча — увеличенная тень пальца ложится на приколотую распечатку «evil»
    // ревью 2: кисть с поднятым указательным (крупно, палец вверх); от лампы на стену/доску ложится чёткая увеличенная тень кисти с пальцем — палец тени указывает на «evil» на приколотом листе
    const up = E.outBack(clamp((t - tw + .12) / .3)), L = HO.CFG.lamp, Hh = [985, 402], M = 1.95, MS = 1.6;   // ревью 3 (#27): тень пальца крупнее (×1.6), место тени то же
    const wall = c => { if (up < .05) return; const S = [L[0] + (Hh[0] - L[0]) * M, L[1] + (Hh[1] - L[1]) * M], P = toS(v, S), r = 12 * FS * v.k * M * MS;   // тень кисти с пальцем от лампы через кисть
      c.save(); c.globalAlpha = .7 * clamp(up); c.filter = `blur(${(.25 * v.k).toFixed(1)}px)`; A.handShape(c, P, r, -Math.PI / 2 + .3, 'pointF', 'rgb(24,10,6)'); c.restore(); };
    const r = HO.office(ctx, v, t, T, { solo, pinned: { circle: 1 }, pinAt: PIN, wall, host: { feet: NEAR_LAMP, keys: [[0, 'talk'], [tw, 'smug']], look: [.4, -.2], R: { k: up, to: Hh } } });
    if (r.hr && up > .3) A.handShape(ctx, r.hr, 12 * r.s * 1.15, -Math.PI / 2 + .1, 'point', '#1C1418');   // кисть ведущего: указательный вверх
    ctx.restore(); },
};
export const OVER = {};
// связка с биркой COLOSSUS и бирка GROK нарисованы в кадре — таблички ядра не нужны; MEMPHIS — подпись на подложке (act.caption)
export const SKIP_PROPS = { '1|Three months later, he hands it the keys': /COLOSSUS/, '1|to the machine he built for his own AI.': /GROK/, '1|and a factory in Memphis.': /MEMPHIS/ };
export const FLASH = {};
// лампа загорается у постановки (#17): абажур и его пятно, без провала яркости всего кадра (S11)
export const LAMP = { '1|HOST: Evening.': true };
