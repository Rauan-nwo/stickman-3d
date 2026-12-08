// film/shots/b00.js — бит 0 «Хук» (планы 1–10). Помощники — b00_lib.js.
import { clamp, lerp, E, ev, tt, ramp, out, u01, player, zooVideo, big, strike, heart, shake, hash01, INK, F, TAU, W, H } from './b00_lib.js';
import { sitePage, calendarLeaves } from '../screens_L6x.js';

// бирка-ценник на нитке: (x, y) — точка подвеса, a — угол, text
function tag(ctx, x, y, a, text, s = 1, note = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.scale(s, s); ctx.lineJoin = 'round';
  ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 120); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-90, 150); ctx.lineTo(-40, 110); ctx.lineTo(90, 110); ctx.lineTo(90, 300); ctx.lineTo(-90, 300); ctx.closePath(); ctx.fillStyle = '#f4ead2'; ctx.fill(); ctx.lineWidth = 7; ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 128, 9, 0, TAU); ctx.fillStyle = '#3a342e'; ctx.fill();
  if (note > 0) bill(ctx, lerp(500, 0, E.outCubic(clamp(note))), lerp(-260, 215, E.outCubic(clamp(note))), lerp(-.9, .08, clamp(note)), 1);
  ctx.fillStyle = INK; ctx.font = `bold 78px ${F}`; ctx.textAlign = 'center'; if (!note || note < .9) ctx.fillText(text, 0, 236);
  ctx.restore();
}
function bill(ctx, x, y, a, s) { ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.scale(s, s); ctx.fillStyle = '#9cc48a'; ctx.fillRect(-120, -55, 240, 110); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.strokeRect(-120, -55, 240, 110);
  ctx.strokeStyle = '#4e7a40'; ctx.lineWidth = 4; ctx.strokeRect(-104, -41, 208, 82); ctx.beginPath(); ctx.ellipse(0, 0, 34, 34, 0, 0, TAU); ctx.fillStyle = '#c8e0b0'; ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#24401c'; ctx.font = `bold 40px ${F}`; ctx.textAlign = 'center'; ctx.fillText('$20', 0, 15); ctx.restore(); }
function thumbsUp(ctx, x, y, s, col = '#2b4f96') { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineJoin = 'round'; ctx.fillStyle = col; ctx.strokeStyle = INK; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.roundRect(-70, -10, 34, 90, 6); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-28, -6); ctx.lineTo(0, -60); ctx.quadraticCurveTo(14, -86, 22, -50); ctx.lineTo(14, -14); ctx.lineTo(62, -14); ctx.quadraticCurveTo(80, -8, 70, 14);
  ctx.lineTo(60, 70); ctx.quadraticCurveTo(54, 84, 36, 84); ctx.lineTo(-28, 84); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore(); }
const zoomAt = (ctx, cx, cy, k) => { ctx.translate(cx, cy); ctx.scale(k, k); ctx.translate(-cx, -cy); };

export const SHOTS = {
  // 1 · рамка плеера -> наезд в окно 4:3; Карим тянет руку к вольеру; на «elephants» слон за спиной поднимает хобот
  1: (ctx, T, s) => { const e = ev(s, 0); player(ctx, T, { zoom: E.inOutSine(clamp((T - .4) / 2.6)), progress: (T / 19) * (19 / 950), paused: false,
    video: (c, w, h) => zooVideo(c, w, h, T, { trunk: t => ramp(t, e - .15, .6), point: t => ramp(t, .5, .6) }) }); },
  // 2 · полоса плеера бежит 0:00 -> 0:19, «0:19» впечатывается
  2: (ctx, T, s) => { const t0 = tt(s, 0), back = ramp(T, s.start, .45); ctx.save(); zoomAt(ctx, 560, 722, lerp(1, 1.7, E.inOutSine(clamp((T - s.start - .35) / (s.dur - .35)))));
    player(ctx, T, { zoom: 1 - back, chapters: [], total: 19, progress: clamp((T - s.start) / (t0 - s.start)), video: (c, w, h) => zooVideo(c, w, h, T, { point: () => 1, trunk: () => 1 }) }); ctx.restore();
    big(ctx, T, '0:19', t0, { x: 1380, y: 300, size: 150 }); },
  // 3 · крупно: Карим разводит руки «длинный хобот» (второй раз шире), слон машет хоботом
  3: (ctx, T, s) => { const a = ev(s, 0), b = ev(s, 1), z = lerp(1.35, 1.6, E.inOutSine(u01(T, s)));
    zooVideo(ctx, W, H, T, { zoom: z, fx: .3, fy: .62, oy: .7, arms: t => .65 * ramp(t, s.start + .2, .5) + .35 * ramp(t, a - .2, .3), trunk: t => .35 + .65 * Math.abs(Math.sin((t - b) * 4)) * ramp(t, b - .1, .2) }); },
  // 4 · видео кончается: кадр застывает, на окне значок повтора
  4: (ctx, T, s) => { const e = ev(s, 0); zooVideo(ctx, W, H, T, { zoom: 1.2, fx: .35, fy: .6, oy: .7, freeze: e, arms: () => .55, trunk: () => .3 });
    const k = out(T, e, .3); if (k > 0) { ctx.fillStyle = `rgba(20,14,12,${.45 * k})`; ctx.fillRect(0, 0, W, H); ctx.save(); ctx.translate(960, 540); ctx.scale(.6 + .4 * k, .6 + .4 * k); ctx.globalAlpha = k;
      ctx.beginPath(); ctx.arc(0, 0, 140, 0, TAU); ctx.fillStyle = 'rgba(244,234,210,.9)'; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = INK; ctx.stroke();
      ctx.beginPath(); ctx.arc(0, 0, 80, -.3, 4.6); ctx.lineWidth = 26; ctx.stroke(); ctx.beginPath(); ctx.moveTo(60, -100); ctx.lineTo(110, -40); ctx.lineTo(40, -30); ctx.closePath(); ctx.fillStyle = INK; ctx.fill(); ctx.restore(); } },
  // 5 · отъезд от плеера: под ним на нитке бирка «$ ?», на «price» бирка падает и раскачивается
  5: (ctx, T, s) => { const e = ev(s, 0), z = lerp(1.95, 1.8, E.inOutSine(u01(T, s))); ctx.save(); zoomAt(ctx, 600, 420, z);
    player(ctx, T, { progress: 1 / 14 * .3, paused: true, video: (c, w, h) => zooVideo(c, w, h, T, { freeze: s.start, arms: () => .55 }) });
    const d = T - e, drop = d < 0 ? 0 : E.outBack ? clamp(d / .35) : clamp(d / .35), y = lerp(560, 700, E.outCubic(drop)), sw = d < 0 ? .03 * Math.sin(T * 2.2) : .3 * Math.sin(d * 6) * Math.exp(-d * 1.4);
    tag(ctx, 900, y - 380, sw, '$ ?', 1.0); ctx.restore(); },
  // 6 · деталь: на бирку шлёпается купюра $20
  6: (ctx, T, s) => { const t0 = tt(s, 0); ctx.fillStyle = '#4a342a'; ctx.fillRect(0, 0, W, H); const g = ctx.createRadialGradient(960, 540, 100, 960, 540, 1100); g.addColorStop(0, 'rgba(255,200,140,.25)'); g.addColorStop(1, 'rgba(0,0,0,.4)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    const d = T - t0, push = 1 + .05 * out(T, t0, .3); ctx.save(); zoomAt(ctx, 960, 540, push); tag(ctx, 960, -40, d > 0 ? .12 * Math.sin(d * 9) * Math.exp(-d * 2.5) : 0, '$ ?', 2.4, clamp((d + .12) / .22)); ctx.restore();
    big(ctx, T, '$20?', t0 + .12, { x: 1560, y: 860, size: 110 }); },
  // 7 · под плеером: лайк +1 и жалостливый комментарий
  7: (ctx, T, s) => { const a = ev(s, 0), b = ev(s, 1); ctx.save(); ctx.translate(-lerp(0, 60, E.inOutSine(u01(T, s))), 0); zoomAt(ctx, 600, 840, 1.85);
    player(ctx, T, { progress: .02, paused: true, comments: [{ user: 'kim_88', text: 'aw :( poor guy', at: b - .3 }], video: (c, w, h) => zooVideo(c, w, h, T, { freeze: s.start, arms: () => .55 }) });
    const k = out(T, a - .2, .25); thumbsUp(ctx, 840, 760, .7); ctx.font = `bold 80px ${F}`; ctx.fillStyle = INK; ctx.fillText(k > .5 ? '1' : '0', 910, 790);
    if (k > 0 && k < 1) { ctx.globalAlpha = 1 - k; ctx.fillStyle = '#3f7a5a'; ctx.fillText('+1', 910, 790 - 50 * k); ctx.globalAlpha = 1; } ctx.restore(); },
  // 8 · догадки перечёркнуты; счёт с разгоном -> $1,650,000,000; удар камеры (тряска 1 за минуту)
  8: (ctx, T, s) => { const a = ev(s, 0), t0 = tt(s, 0), b = ev(s, 1); ctx.fillStyle = '#2a1c18'; ctx.fillRect(0, 0, W, H); const g = ctx.createRadialGradient(960, 520, 100, 960, 540, 1100); g.addColorStop(0, '#5a4034'); g.addColorStop(1, '#2a1c18'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.save(); shake(ctx, T, b, 16); const up = out(T, t0 - .9, .5);
    ctx.save(); ctx.translate(0, -130 * up); ctx.globalAlpha = 1 - .4 * up;
    bill(ctx, 640, 420, -.08, 1.6); thumbsUp(ctx, 1280, 420, 1.3); strike(ctx, T, a, 470, 330, 820, 520); strike(ctx, T, a + .15, 1170, 320, 1400, 540); ctx.restore();
    if (T > t0 - 1.2) { const v = Math.round(1650000000 * E.outCubic(clamp((T - (t0 - 1.2)) / 1.2))), str = '$' + v.toLocaleString('en-US'), p = 1 + .12 * (1 - out(T, b, .3)) * (T > b ? 1 : 0);
      ctx.save(); ctx.translate(960, 700); ctx.scale(p, p); ctx.fillStyle = '#221c1a'; ctx.beginPath(); ctx.roundRect(-760, -130, 1520, 240, 22); ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = '#ffc66e'; ctx.stroke();
      ctx.fillStyle = '#ffc66e'; ctx.font = `bold 150px 'Courier New', Courier, monospace`; ctx.textAlign = 'center'; ctx.fillText(str, 0, 50); ctx.restore(); }
    ctx.restore(); },
  // 9 · отъезд: плеер оказывается окном страницы сайта 2005; курсор подсвечивает шапку
  9: (ctx, T, s) => { const e = ev(s, 0), z = lerp(1.8, 1.15, E.inOutCubic(clamp((T - s.start) / 2.2))); ctx.save(); zoomAt(ctx, 675, 585, z);
    sitePage(ctx, T, { hi: ramp(T, e - .3, .4), video: (c, w, h) => zooVideo(c, w, h, T, { freeze: s.start, arms: () => .55 }) }); ctx.restore(); },
  // 10 · листки календаря летят — 20 MONTHS; по странице идёт трещина, экран плавно гаснет
  10: (ctx, T, s) => { const t0 = tt(s, 0), c = ev(s, 1), z = lerp(1.15, 1.25, E.inOutSine(u01(T, s))); ctx.save(); zoomAt(ctx, 900, 560, z);
    sitePage(ctx, T, { crack: clamp((T - c) / .8), off: clamp((T - c - .7) / 1.2) * .85, video: (c2, w, h) => zooVideo(c2, w, h, T, { freeze: s.start, arms: () => .55 }) });
    const lv = ['MAY 05', 'SEP 05', 'JAN 06', 'MAY 06', '20 MONTHS'].map((text, i) => ({ text, at: lerp(s.start + .05, t0 - .35, i / 4) }));
    ctx.globalAlpha = 1 - clamp((T - c - .4) / .8); calendarLeaves(ctx, T, { leaves: lv, bg: false, big: false, rect: { x: 500, y: 180, w: 1180, h: 664 } }); ctx.globalAlpha = 1; ctx.restore(); },
};
