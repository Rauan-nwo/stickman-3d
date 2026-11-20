// film/shots/ch01.js — постановка гл. 1 (ведущий в кабинете; владелец: ведущий агент). Ключ плана — 'глава|начало текста' (film/keys.js).
// Рисовальщик плана: x => {...}, x = { ctx, s, t, d, T, cam, camAt, solo, API }. Время — только слова (W_/W0), s.snap, s.ev (EV).
// Реквизит главы: распечатка поста «evil» (на столе под лампой -> к лампе -> обвод красной ручкой -> на пробковую доску), связка ключей
// с биркой COLOSSUS / GROK (падает на стол). Шаблон #24 (доска три фото) — у аниматика.
import { clamp, lerp, E, gesture } from 'engine';
import { W, H, camView, toS, lerpView, cover, glowSpot } from '../staging/common.js';
import * as HO from '../staging/host.js';
import * as PZ from '../staging/prison.js';
import * as CX from '../staging/colossus_ext.js';
import * as PR from '../props.js';
import { inOutExpo, gauss, env, W_, W0, EV, shake } from './common.js';

const NEAR_LAMP = [930, 800], AT_BOARD = [1060, 800];          // ступни ведущего: у лампы (лист к свету), у доски (прикалывает лист)
const SHEET_W = 74;                                              // лист в руке: ширина в пикселях плейта (A4 в масштабе ведущего)
// лист в кисти: кисть держит нижний край (кисть-точка поверх кромки), лист вверх от кисти
const sheetInHand = (o, w = SHEET_W) => (c, P, sc) => { const s = sc / HO.CFG.fs; PR.printout(c, P[0] + 6 * s, P[1] - w * .58 * s, w * s, (o.a ?? -.06), o); };

export const SHOTS = {
  '1|HOST: Evening.': x => { const { ctx, t, T, cam, solo, s } = x, v = camView(HO.views.wide, cam, .6), t0 = EV(x, 0, W_(x, 'Evening', 0));   // ОБЩИЙ кабинет: на «Evening» лампа щёлкает и загорается; ведущий приподнимает котелок; распечатка лежит под лампой
    const q = t - t0, lamp = q < .1 ? 0 : q < .16 ? 1 : q < .22 ? .2 : q < .28 ? 1 : q < .34 ? .35 : 1, tip = gesture(t, t0 + .45, { lead: .15, rise: .28, hold: .3, fall: .3, lagFrames: 3 });
    ctx.save(); shake(ctx, cam);
    HO.office(ctx, v, t, T, { solo, lamp, sheet: {}, host: { keys: [[0, 'neutral']], tilt: -.05 * tip.body, hatTip: clamp(tip.hand) * 1.1, R: { k: tip.hand, to: [1108, 362] } } });
    if (!solo) HO.lampFlare(ctx, v, q > .1 ? gauss(q, .16, .07) + .7 * gauss(q, .28, .07) : 0);
    ctx.restore(); },
  '1|Careful with that page.': x => { const { ctx, t, T, cam, solo, s } = x, v = camView(HO.views.sheet, cam, .06), tp = W_(x, 'page', s.snap ?? EV(x, 0, .6));   // ВСТАВКА распечатка под лампой: лист сползает к краю стола; на «page» палец ведущего (зелёный рукав) придавливает его
    if (solo) return; const u = E.inCubic(clamp(t / tp)), [x0, y0] = HO.CFG.sheet, at = [x0 - 6 * u, y0 - 12 + 22 * u], a = lerp(-.08, -.2, u);
    ctx.save(); shake(ctx, cam);
    HO.office(ctx, v, t, T, { sheet: { at, a }, host: false });
    const hin = E.outCubic(clamp((t - tp + .32) / .32)), hx = at[0] + 28 + 70 * (1 - hin), hy = at[1] + 4 + 40 * (1 - hin), HP = toS(v, [hx, hy]);
    HO.insertHand(ctx, v, [hx, hy], [HP[0] + 1200, HP[1] + 700]);
    if (t > tp) { const P = toS(v, [hx, hy]); glowSpot(ctx, P[0], P[1], 60, '255,230,180', .25 * Math.exp(-(t - tp) * 6)); }
    ctx.restore(); },
  "1|It's worth more than it looks.": x => { const { ctx, t, T, cam, solo, s } = x, v = camView(HO.views.lampCu, cam, .3), tw = W_(x, 'worth', EV(x, 0, .12));   // КРУПНО ведущий у лампы: на «worth» поднимает лист к лампе — сквозь бумагу светится красное «evil»
    const up = E.inOutCubic(clamp((t - tw + .05) / .45));
    ctx.save(); shake(ctx, cam);
    HO.office(ctx, v, t, T, { solo, blur: true, host: { feet: NEAR_LAMP, keys: [[0, 'talk']], look: [-.6, -.25 * up], L: { k: 1, to: [lerp(872, 772, up), lerp(590, 458, up)] }, heldL: sheetInHand({ glow: up, a: lerp(-.1, .04, up) }) } });   // лист перед абажуром: лампа светит сквозь него
    if (!solo) glowSpot(ctx, ...toS(v, [760, 420]), 200 * v.k, '255,214,140', .35 * up);
    ctx.restore(); },
  '1|HOST: One man calls a company evil.': x => { const { ctx, t, T, cam, solo, s } = x, te = W_(x, 'evil', EV(x, 0, s.snap ?? 1.2));   // СВЕРХКРУПНО слово evil: лист на столе во весь кадр; на «evil» красная ручка в руке ведущего обводит слово кругом
    if (solo) return; const ev = PR.evilAt(), sc = 4.2 * (1 + (cam.z - 1) * .5), C = [W * .5, H * .5], org = [C[0] - ev[0] * sc, C[1] - ev[1] * sc];
    ctx.save(); shake(ctx, cam);
    ctx.fillStyle = '#2a1610'; ctx.fillRect(0, 0, W, H);
    const k = clamp((t - te + .05) / .5);
    PR.printout(ctx, org[0], org[1], 600 * sc, 0, { circle: k });
    ctx.save(); ctx.globalCompositeOperation = 'multiply'; const g = ctx.createRadialGradient(W * .3, H * .3, 0, W * .3, H * .3, W); g.addColorStop(0, 'rgb(255,236,200)'); g.addColorStop(1, 'rgb(150,110,80)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.restore();   // свет лампы слева сверху
    const a = -2.4 + clamp(k) * Math.PI * 2 * 1.12, tip = [org[0] + (ev[0] + Math.cos(a) * ev[2] * .8) * sc, org[1] + (ev[1] + Math.sin(a) * 34) * sc];
    const hin = E.outCubic(clamp((t - te + .5) / .4)), off = [(1 - hin) * 500, (1 - hin) * 300], grip = [tip[0] + 190 + off[0], tip[1] + 150 + off[1]];
    HO.insertHand(ctx, { cx: W / 2, cy: H / 2, k: 1 }, grip, [grip[0] + 900, grip[1] + 700], 4.2, c => PR.redPen(c, tip[0] + off[0], tip[1] + off[1], 330, Math.atan2(150, 190)));
    ctx.restore(); },
  '1|Three months later, he hands it the keys': x => { const { ctx, t, T, cam, solo, s } = x, v = camView(HO.views.mid, cam, .4), th = W_(x, 'hands', 1.0), tk = W_(x, 'keys', s.snap ?? EV(x, 0, 1.56));   // СРЕДНИЙ ведущий со связкой ключей: держит связку на весу, на «hands» протягивает; на «keys» отпускает — связка с биркой COLOSSUS падает на стол
    const fw = E.inOutCubic(clamp((t - th + .1) / .35)), drop = t > tk, hand = [lerp(1150, 1206, fw), lerp(470, 452, fw)], K = HO.CFG.keys;
    const fu = clamp((t - tk) / .2), fall = [lerp(hand[0], K[0], fu), lerp(hand[1] + 6, K[1], fu * fu)], bounce = t > tk + .2 ? Math.abs(Math.sin((t - tk - .2) * 18)) * Math.exp(-(t - tk - .2) * 9) * 6 : 0;
    const back = E.inOutCubic(clamp((t - tk - .1) / .4));
    ctx.save(); shake(ctx, cam);
    HO.office(ctx, v, t, T, { solo, sheet: { circle: 1 }, keys: drop && fu >= 1 ? { at: [K[0], K[1] - bounce], a: .25 } : null,
      host: { keys: [[0, 'talk']], look: [.45, drop ? .5 : -.1], R: { k: 1, to: drop ? [lerp(hand[0], 1160, back), lerp(hand[1], 520, back)] : hand },
        heldR: drop ? null : (c, P, sc) => PR.keyring(c, P[0], P[1] + 4 * sc, .36 * v.k, Math.sin(t * 3) * .12, { lie: 0, swing: Math.sin(t * 4.2) * .15 }) } });
    if (!solo && drop && fu < 1) { const P = toS(v, fall); PR.keyring(ctx, P[0], P[1], .36 * v.k, fu * .25, { lie: fu, swing: .3 * fu }); }
    ctx.restore(); },
  '1|to the machine he built for his own AI.': x => { const { ctx, t, T, cam, solo, s } = x, v = camView(HO.views.keys, cam, .06), ta = W_(x, 'AI', s.snap ?? EV(x, 0, 1.76));   // ВСТАВКА бирка: связка лежит на столе; на «AI» бирка переворачивается — на обороте «GROK»
    if (solo) return; const f = E.inOutCubic(clamp((t - ta) / .3));
    ctx.save(); shake(ctx, cam);
    HO.office(ctx, v, t, T, { sheet: { circle: 1 }, keys: { a: -2.52, lie: .3, flip: f, s: .5 }, host: false });
    if (t > ta + .25) HO.sparkle(ctx, toS(v, [HO.CFG.keys[0] + 6, HO.CFG.keys[1] - 2]), 40 * v.k, .6 * Math.exp(-(t - ta - .25) * 4));
    ctx.restore(); },
  '1|So what changed?': x => { const { ctx, t, T, cam, solo, s } = x, v = camView(HO.views.board, cam, .3), tc = W_(x, 'changed', s.snap ?? EV(x, 0, .42));   // КРУПНО ведущий у доски: на «changed» прикалывает распечатку «evil» к пробковой доске за спиной
    const reach = E.inOutCubic(clamp((t - tc + .35) / .35)), pinned = t >= tc, ret = E.inOutCubic(clamp((t - tc - .12) / .35)), P = HO.CFG.pin;
    const hand = pinned ? [lerp(P[0], 1120, ret), lerp(P[1] + 10, 560, ret)] : [lerp(1130, P[0], reach), lerp(560, P[1] + 10, reach)];
    ctx.save(); shake(ctx, cam);
    HO.office(ctx, v, t, T, { solo, blur: true, pinned: pinned ? { circle: 1 } : null, sheet: null,
      host: { feet: AT_BOARD, keys: [[0, 'talk']], look: [.6, -.5 * reach * (1 - ret)], R: { k: 1, to: hand }, heldR: pinned ? null : (c, Q, sc) => { const k = sc / HO.CFG.fs; PR.printout(c, Q[0], Q[1] - 10 * k, P[2] * k, .05, { circle: 1 }); } } });
    if (!solo && pinned) HO.sparkle(ctx, toS(v, [P[0], P[1] - P[2] * .55]), 30 * v.k, .7 * Math.exp(-(t - tc) * 6));
    ctx.restore(); },
  '1|a ghost in a prison cell,': x => { const { ctx, t, T, cam, solo, s } = x, v = camView(PZ.views.tv, cam, .3), tg = W_(x, 'ghost', EV(x, 0, .1));   // СРЕДНИЙ ТВ и тень (тюрьма): на «ghost» на стене у ТВ проступает тень человека в робе с копной кудрей — самого человека не видно
    ctx.save(); shake(ctx, cam);
    PZ.room(ctx, v, t, T, { solo, ghost: E.outCubic(clamp((t - tg) / .55)) });
    ctx.restore(); },
  '1|and a factory in Memphis.': x => { const { ctx, t, cam, solo, s } = x, v = camView(CX.views.wide, cam, .3), tm = W_(x, 'Memphis', EV(x, 0, .76));   // ОБЩИЙ завод ночью: турбины выдыхают пар (на «Memphis» — гуще); подпись MEMPHIS, TN — ядро
    if (solo) return; ctx.save(); shake(ctx, cam); CX.factory(ctx, v, t, { puff: tm }); ctx.restore(); },
  '1|But it starts with a warning.': x => { const { ctx, t, T, cam, solo, s } = x, v = camView({ cx: 920, cy: 400, k: 2.3 }, cam, .3), tw = W_(x, 'warning', EV(x, 0, 1.14));   // КРУПНО ведущий у лампы: на «warning» поднимает палец — тень пальца ложится на приколотую распечатку «evil» за ним
    const up = E.outBack(clamp((t - tw + .12) / .3)), L = HO.CFG.lamp;
    ctx.save(); shake(ctx, cam);
    const Hh = [1030, 360], fk = clamp((up - .3) / .7);
    const wall = c => { if (up < .05) return; const S = [L[0] + (Hh[0] - L[0]) * 1.42, L[1] + (Hh[1] - L[1]) * 1.42], P = toS(v, S), k = 2.4 * HO.CFG.fs * v.k;   // тень кисти с пальцем: от лампы через кисть — ложится на приколотый лист «evil» (на тёмной доске не читалась)
      c.save(); c.globalAlpha = .62 * clamp(up); c.filter = `blur(${(1.5 * v.k).toFixed(1)}px)`; c.fillStyle = 'rgb(20,8,4)'; c.beginPath(); c.arc(P[0], P[1], 13 * k, 0, Math.PI * 2); c.fill();
      c.lineCap = 'round'; c.strokeStyle = 'rgb(20,8,4)'; c.lineWidth = 8 * k; c.beginPath(); c.moveTo(P[0], P[1] - 6 * k); c.lineTo(P[0] + 2 * k, P[1] - (6 + 26 * fk) * k); c.stroke(); c.restore(); };
    HO.office(ctx, v, t, T, { solo, pinned: { circle: 1 }, wall, host: { feet: NEAR_LAMP, keys: [[0, 'talk'], [tw, 'smug']], look: [.4, -.2], R: { k: up, to: Hh }, finger: up > .3 ? 'R' : null, fingerK: fk } });
    ctx.restore(); },
};
export const OVER = {
};
// связка с биркой COLOSSUS и бирка GROK нарисованы в кадре — таблички ядра не нужны
export const SKIP_PROPS = { '1|Three months later, he hands it the keys': /COLOSSUS/, '1|to the machine he built for his own AI.': /GROK/ };
export const FLASH = {};
