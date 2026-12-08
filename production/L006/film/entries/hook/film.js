// film/entries/hook/film.js — холодный хук L006 перед фильмом (~12.4 с), приклеивается в начало L006_full_sound.mp4.
//   node production/L006/film/tools/build_test.mjs production/L006/film/entries/hook
//   node engine/tools/render.mjs production/L006/film/entries/hook/out/film.html production/L006/film/out/final/hook_pic.mp4
// Время событий — слова голоса хука (film/hook/hook_words.json, faster-whisper). Последний кадр = кадр 0 фильма (план #1 при T = 0).
import HW from '../../hook/hook_words.json';
import { fit, clamp, lerp, E, ramp, out, big, tally, darkBg, player, person, C3, K, hero, W, H, INK, F, TAU, L, V, draw, toS } from '../../shots/b00_lib.js';
import { SHOTS as S0 } from '../../shots/b00.js';
import TM from '../../../animatic/timing.json';
import { calendarLeaves } from '../../screens_L6x.js';
import { dealPapers } from '../../props_L6.js';
import { pen } from '../../shots/b01.js';

const WS = HW.words, DUR = HW.dur, wt = (re, fb) => { const w = WS.find(x => re.test(x.w)); return w ? w.s : fb; };
const tYT = wt(/youtube/i, 1.7), tTw = wt(/^20|twenty/i, 2.98), tBroke = wt(/broke/i, 5.08), tAnd = wt(/^and$/i, 6.08), tNum = wt(/^\$|one/i, 7.94), tHere = wt(/here/i, 10.58), tStart = wt(/start/i, 11.5);
const S1 = TM.shots[0], look = { bloom: 0, dof: false, fogDensity: 0, vignette: 0, bg: 0x000000 };
const V0 = { cx: 960, cy: 540, k: 1 }, LT = { light: [.3, -1], warm: '#ffc070', shadow: false };
// тёплый тёмный фон с полосой света
const warmBg = (ctx, k = 1) => { const g = ctx.createRadialGradient(960, 480, 80, 960, 540, 1150); g.addColorStop(0, `rgba(122,74,48,${k})`); g.addColorStop(1, '#1e1412'); ctx.fillStyle = '#1e1412'; ctx.fillRect(0, 0, W, H); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); };
const trio = (ctx, T, o = {}) => { const c = C3(), y = o.y ?? 1500, fs = o.fs ?? 1.55, dx = o.dx ?? 470;
  person(ctx, V0, T, T, { C: c.chad, at: [960 - dx, y + 20], fs, view: 'threeQuarter', facing: 1, keys: K(o.chadK || 'smile'), look: [.2, 0], sp: '', seed: 3, ...LT });
  person(ctx, V0, T, T, { C: c.javed, at: [960 + dx, y + 20], fs, view: 'threeQuarter', facing: -1, keys: K(o.javK || 'smile'), look: [-.2, 0], sp: '', seed: 11, ...LT });
  person(ctx, V0, T, T, { C: c.steve, at: [960, y], fs: fs * 1.04, view: 'front', facing: 1, keys: K(o.steveK || 'calm'), look: [0, 0], sp: '', seed: 7, ...LT, ...(o.steve || {}) }); };
const flash = (ctx, T, t0, d = .1, a = .8) => { const f = T - t0; if (f >= 0 && f < d) { ctx.fillStyle = `rgba(255,240,210,${a * (1 - f / d)})`; ctx.fillRect(0, 0, W, H); } };

const SC = [
  // 1 · трое основателей плечом к плечу; на «YouTube» вокруг них щёлкает рамка плеера ClipBox (отъезд в окно)
  [0, tTw - .35, (ctx, T) => { const z = 1 - .55 * E.outCubic(clamp((T - tYT + .2) / .35)), push = 1 + .04 * T;
    if (T < tYT - .2) { ctx.save(); ctx.translate(960, 540); ctx.scale(push, push); ctx.translate(-960, -540); warmBg(ctx); trio(ctx, T); ctx.restore(); }
    else player(ctx, T, { zoom: z, title: 'Three guys and a garage', added: '2005', from: 'chad', progress: .02, video: (c, w, h) => { c.save(); c.scale(w / 1920, h / 1080); warmBg(c); trio(c, T, { chadK: 'happy', javK: 'happy' }); c.restore(); } });
    flash(ctx, T, tYT - .2, .1, .7); }],
  // 2 · «almost broke»: счётчик BANK летит вниз красным, Стив хватается за голову
  [tTw - .35, tAnd - .3, (ctx, T) => { const t0 = tTw - .35; warmBg(ctx, .8); const grab = ramp(T, tBroke - .5, .3), c = C3();
    person(ctx, V0, T, T, { C: c.steve, at: [620, 1560], fs: 1.7, view: 'front', facing: 1, keys: K(grab > .5 ? 'scared' : 'worried'), look: [.2, -.2], sp: '', seed: 7, ...LT,
      R: { k: grab, fig: [150, -760] }, L: { k: grab, fig: [-150, -760] } });
    const u = E.inCubic(clamp((T - t0 - .2) / (tBroke - t0 + .2))), h = lerp(560, 26, u); ctx.save(); ctx.translate(1380, 900); ctx.fillStyle = '#221c1a'; ctx.beginPath(); ctx.roundRect(-150, -640, 300, 680, 20); ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = '#ffc66e'; ctx.stroke();
      ctx.fillStyle = u > .6 ? '#d8482c' : '#ffc66e'; ctx.fillRect(-110, -h - 30, 220, h); ctx.fillStyle = '#ffc66e'; ctx.font = `bold 64px ${F}`; ctx.textAlign = 'center'; ctx.fillText('BANK', 0, -660);
      ctx.fillStyle = '#d8482c'; ctx.beginPath(); ctx.moveTo(-60, -720 + 0); ctx.restore();
    if (T > tBroke - .3) { ctx.save(); ctx.translate(1660, 620 + 80 * out(T, tBroke - .3, .3)); ctx.fillStyle = '#d8482c'; ctx.beginPath(); ctx.moveTo(-50, -60); ctx.lineTo(50, -60); ctx.lineTo(0, 30); ctx.closePath(); ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke(); ctx.restore(); }
    big(ctx, T, 'ALMOST BROKE', tBroke, { x: 1380, y: 1000, size: 64, bg: '#d8482c', ink: '#fff0cc' }); }],
  // 3 · «and about to sell it for…»: ручка над бумагами на капоте, стоп-пауза
  [tAnd - .3, tNum - .05, (ctx, T) => { const M = L('dennys_parking'), v = fit(V(M, 'hood', 1.25 + .03 * (T - tAnd), 0, 20)); draw(ctx, 'dennys_parking', v, T, {}); const P = toS(v, M.meta.spots.hood);
    dealPapers(ctx, P[0], P[1] + 30 * v.k, v.k * 1.3, { signed: 0 }); }],
  // 4 · удар на цифре: $1,650,000,000
  [tNum - .05, tHere - .3, (ctx, T) => { darkBg(ctx); const k = out(T, tNum - .05, .2), p = 1 + .18 * (1 - E.outCubic(clamp((T - tNum + .05) / .35)));
    ctx.save(); ctx.translate(960, 520); ctx.scale(p, p); ctx.translate(-960, -520); tally(ctx, '$1,650,000,000', 960, 520, 1, 150); ctx.restore(); big(ctx, T, '$1.65B', tNum + .25, { x: 960, y: 820, size: 130 }); flash(ctx, T, tNum - .05, .1, .6); }],
  // 5 · «Here's how it all started»: перемотка REW ◀◀ — календарь 2006 -> 2005, затем стоп на первом кадре фильма
  [tHere - .3, DUR, (ctx, T) => { const t0 = tHere - .3, tEnd = DUR - .45;
    if (T < tEnd) { const u = clamp((T - t0) / (tEnd - t0)); darkBg(ctx); const lv = ['DEC 2006', 'OCT 2006', 'AUG 2006', 'MAY 2006', 'FEB 2006', 'DEC 2005', 'SEP 2005', 'MAY 2005', 'APR 2005'].map((text, i) => ({ text, at: t0 + i * (tEnd - t0) / 9 }));
      calendarLeaves(ctx, T, { leaves: lv, bg: false, big: true });
      ctx.fillStyle = 'rgba(255,255,255,.08)'; for (let y = (T * 900) % 60; y < H; y += 60) ctx.fillRect(0, y, W, 6);
      ctx.save(); ctx.fillStyle = 'rgba(0,0,0,.55)'; ctx.beginPath(); ctx.roundRect(60, 60, 380, 120, 16); ctx.fill(); ctx.fillStyle = '#fff'; ctx.font = `bold 80px ${F}`; ctx.fillText('◀◀ REW', 90, 150); ctx.restore(); }
    else { S0[1](ctx, 0, S1); const a = clamp((DUR - 1 / 30 - T) / .3); if (a > 0) { ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = 'rgba(0,0,0,.55)'; ctx.beginPath(); ctx.roundRect(60, 60, 380, 120, 16); ctx.fill(); ctx.fillStyle = '#fff'; ctx.font = `bold 80px ${F}`; ctx.fillText('▶ PLAY', 90, 150); ctx.restore(); } } }],
];
export default {
  fps: 30, size: [1920, 1080], options: {},
  setup() {
    const N = Math.round(DUR * 30), sc = SC.map(([a, b, fn], i) => ({ id: 'h' + i, from: a, to: i === SC.length - 1 ? N / 30 : b, look, over: (t, f) => { const c = f.ctx; c.save(); c.fillStyle = '#000'; c.fillRect(0, 0, W, H); fn(c, t); c.restore(); } }));
    if (typeof window !== 'undefined') window.CUES = sc.map(x => x.from).slice(1);
    return { duration: N / 30, frames: N, scenes: sc };
  },
};
