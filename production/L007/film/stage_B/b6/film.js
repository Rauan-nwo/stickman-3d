// L007 группа B — бит 6 «передышка 1» (строки 88–91), 24.18 с = beat06.wav. Планы 6.01–6.05 по ../../storyboard.md; режутся по ../../../voice/words.json.
// Долина: камера медленная, тик 60 в минуту; свет на двери.
import * as K from '../common.js';
import { armIn, BROKER_SLEEVE } from '../../chars_L7.js';
const { sm, lerpV, lerp, clamp, goldRoom, golddoor, study, vignette, waveStd, shoutM, talk, crowdFig, view, E, inW, toS } = K;

// ---- 6.01 (0–7.15): зал, общий; табло 150, часы 11:00; толпа гуще, движется вполсилы; пыль в лучах; очень медленный проезд
function s601(ctx, t, T) { const v = lerpV({ cx: 900, cy: 580, k: 1.1 }, { cx: 1000, cy: 590, k: 1.14 }, sm(t, 0, 7.15));
  goldRoom(ctx, t, v, { T, board: { v: 150, glow: Math.max(0, 1 - Math.abs(T - 4.75) / .6) * .8 }, clock: 11 + T / 3600, dustK: 1.3, cr: { wave: (c, tt) => waveStd(c, tt * .5) * .45 },
    fiskF: { mouth: shoutM(T * .6), eyes: 'wide', brows: [18, 0], look: [-.6, -.2], L: { k: .6, to: [1250, 860] }, R: { k: 1, to: [1420, 720 + 30 * Math.sin(T * 2.5)] }, lean: -.04 } });
  vignette(ctx, .4); }
// ---- 6.02 (7.15–9.05): Фиск средним на подставке кричит, рука к табло; неподвижна
function s602(ctx, t, T) { const v = { cx: 1230, cy: 694, k: 1.4 };
  goldRoom(ctx, t, v, { T, board: { v: 150 }, clock: 11 + 1 / 60, cr: { wave: (c, tt) => waveStd(c, tt * .5) * .5 },
    fiskF: { mouth: shoutM(T), eyes: 'wide', brows: [30, -.05], look: [-.6, -.35], L: { k: 1, to: [1170, 640] }, R: { k: 1, to: [1420, 780 + 20 * Math.sin(T * 4)] }, lean: -.09 } });
  vignette(ctx, .4); }
// ---- 6.03 (9.05–14.10): дверь с матовым стеклом; свет за стеклом медленно разгорается, силуэт неподвижен; мимо проходят две спины; медленный наезд на стекло
function s603(ctx, t, T) { const v = lerpV({ cx: 962, cy: 520, k: 1.18 }, { cx: 962, cy: 420, k: 1.5 }, sm(t, 0, 5.05));
  golddoor(ctx, T, v, { light: lerp(.25, 1.15, sm(t, .3, 4.2)), sil: 1 });
  ctx.save(); view(ctx, v);
  for (const [x0, s, hat, i, t0] of [[-200, 1.0, 'top', 0, .6], [2100, .96, 'bowler', 1, 2.0]]) { const u = clamp((t - t0) / 2.4), x = lerp(x0, i ? -260 : 2160, u); if (u <= 0 || u >= 1) continue;
    crowdFig(ctx, x, 1010 + Math.abs(Math.sin(u * 12)) * 6, s, { hat, prof: 0, haze: .1, hk: 1, wk: 1, rim: 'rgba(255,214,150,.45)' }); }
  ctx.restore(); vignette(ctx, .45); }
// ---- 6.04 (14.10–19.90): Гулд у лампы (кадр 13 сцены 1), поднимает глаза в камеру на «If the President» (14.3), моргает один раз на «no» (16.8); ладонь на сложенной записке
const V13 = { cx: 880, cy: 560, k: 1.6 };
function s604(ctx, t, T) { const up = sm(T, 14.4, 14.9), blink = inW(T, 16.85, 17.0);
  study(ctx, t, { v: V13, T, door: 0, note: { x: 1010, y: 800, rot: -.04 }, br: null, g: { quillDown: true, eyes: blink ? 'closed' : up > .5 ? 'rest' : 'lid', look: [lerp(.2, 0, up), lerp(.75, 0, up)], tilt: -.02 * up, lean: .05 - .02 * up, blinkOff: true,
    L: { k: 1, to: [800, 830] }, R: { k: 1, to: [1010, 812] } } });
  vignette(ctx, .4); }
// ---- 6.05 (19.90–24.18): стол, деталь; «Most people would» — ладонь замирает на записке; пауза; на «kept buying» (22.56) двигает записку BUY к краю, рука брокера берёт
function s605(ctx, t, T) { const v = { cx: 1080, cy: 690, k: 1.6 };
  const push = sm(T, 22.5, 23.0), take = sm(T, 23.05, 23.4), lift = sm(T, 23.4, 23.9);
  const nx = lerp(1010, 1150, push);
  const HP = take < 1 ? [lerp(1700, nx + 60, sm(T, 22.75, 23.1)), lerp(960, 806, sm(T, 22.75, 23.1))] : [lerp(nx + 60, 1700, lift), lerp(806, 1000, lift)];
  study(ctx, t, { v, T, door: 0, note: take > .5 ? null : { x: nx, y: 800, rot: -.04, word: 'BUY' }, br: null,
    g: { quillDown: true, eyes: 'lid', look: [.6, .6], blinkOff: true, L: { k: 1, to: [800, 830] }, R: { k: 1, to: take < .5 ? [nx - 40, 810] : [lerp(nx - 40, 1000, sm(T, 23.2, 23.7)), 812] } } });
  if (T > 22.7) armIn(ctx, BROKER_SLEEVE, toS(v, HP), { from: [2100, 1300], bend: 1, heldDraw: take > .5 ? (c, P, s) => K.noteFold(c, P[0] - 20 * s, P[1] - 30 * s, s * .5, .6) : undefined });   // ревью: вместо крупного затылка брокера — только его рука (S1)
  vignette(ctx, .4); }

const SHOTS = [[0, 7.15, s601, '6.01'], [7.15, 9.05, s602, '6.02'], [9.05, 14.10, s603, '6.03'], [14.10, 19.90, s604, '6.04'], [19.90, 24.18, s605, '6.05']];
export default K.film(SHOTS, 24.18, []);
