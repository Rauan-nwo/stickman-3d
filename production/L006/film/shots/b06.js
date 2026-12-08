// film/shots/b06.js — бит 6 «Передышка 1» (7:19.9–7:49.8), планы №106–111. Долина: медленная камера, тёплый свет, ведущий moneyman.
// Ведущий молчит (рот закрыт): реплики бита — рассказчика (NARRATOR), рот только у говорящего героя. Открытый вопрос — в STAGE_ch5-9.md.
import { clamp, lerp, E, toS, W, H, hero, person, loc, ev, after, sm, K, view, cap, drawLoc, zoomed, warmBg, vignette, counterBox, TAU, INK, F, V1 } from './b05_09_lib.js';
import { garageLamp } from '../staging/extras.js';
import { moneyman } from '../chars_L6.js';
import { serverRack } from '../props_L6.js';
import { videoTiles, codeScreen } from '../screens_L6x.js';
import { ytPlayer } from 'engine/templates/ytplayer.js';

const G = loc('garage'), SV = loc('server');
const CH = ['Hook & promise', 'PayPal', 'The push', 'First try', 'No return', 'Pause', 'Liftoff', 'Midpoint', 'Closing in', 'All lost', 'Decision', "Denny's", 'The price', 'Zoo'];
const MM = () => hero(moneyman, 'moneyman');
// пустая рамка плеера (пауза), тёплая; q — «?» на экране 0..1
const emptyPlayer = (ctx, T, q = 0) => ytPlayer(ctx, T, { theme: 'warm', paused: true, chapters: CH, progress: 5.2 / 14, total: 950, title: '', added: '', from: '',
  video: (c, w, h) => { const g = c.createRadialGradient(w * .45, h * .4, 20, w / 2, h / 2, w * .75); g.addColorStop(0, '#b0763e'); g.addColorStop(.6, '#6a4228'); g.addColorStop(1, '#2a1a14'); c.fillStyle = g; c.fillRect(0, 0, w, h);   // FIX_3: тёплый экран (лампа)
    const L = c.createRadialGradient(w * .2, -h * .1, 10, w * .2, -h * .1, h * 1.1); L.addColorStop(0, 'rgba(255,210,140,.35)'); L.addColorStop(1, 'rgba(255,210,140,0)'); c.fillStyle = L; c.fillRect(0, 0, w, h);
    if (q > 0) { c.save(); c.globalAlpha = q * .9; c.font = `bold ${h * .55}px Georgia, serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#ffc66e'; c.fillText('?', w / 2, h / 2 + 10); c.restore(); } } });
// ведущий сидит на нижнем краю окна видео (справа), тёплый свет
const host = (ctx, T, o = {}) => person(ctx, V1, T, T, { C: MM(), at: [960, 760], fs: .78, pin: 'seat', view: 'threeQuarter', facing: -1, keys: K('calm'), sp: '', seed: 5, light: [-.6, -1], warm: '#ffd9a0', look: [-.4, .1], ...o });

export const SHOTS = [
  // №106 пустая рамка плеера, медленный наезд; 7:20.0 значок паузы; ведущий садится на край
  { n: 106, a: 439.9, b: 442.0, draw(ctx, x) {
    // FIX_2: окно плеера во весь кадр (без серой страницы); ведущий садится на нижний край окна справа
    const s = lerp(1.84, 1.9, sm(x.t / x.d)), sitK = sm((x.T - 440.0) / 1.1);
    ctx.save(); ctx.translate(960, 540); ctx.scale(s, s); ctx.translate(-580, -405); emptyPlayer(ctx, x.T); host(ctx, x.T, { at: [820, 720], fs: .72, pose: { dy: lerp(-90, 0, sitK) }, look: [lerp(-.8, -.2, sitK), .1], sp: '' }); ctx.restore();
    vignette(ctx, .3); } },
  // №107 ведущий средним планом, медленный наезд; поворачивается к зрителю; 7:22.6 «?» на пустом экране; 7:28.0 поднимает палец
  { n: 107, a: 442.0, b: 449.7, draw(ctx, x) {
    const s = lerp(1.9, 2.05, sm(x.t / x.d)), turn = sm((x.T - 442.3) / .8), fin = sm((x.T - 447.8) / .45), cxz = lerp(600, 640, sm(x.t / x.d));
    ctx.save(); ctx.translate(960, 540); ctx.scale(s, s); ctx.translate(-cxz, -420); (() => { emptyPlayer(ctx, x.T, sm((x.T - 442.6) / .8));
      host(ctx, x.T, { at: [820, 720], fs: .72, view: turn > .5 ? 'front' : 'threeQuarter', look: [lerp(-.5, 0, turn), 0], keys: [[0, 'calm'], [447.9, 'smile']],
        R: fin > 0 ? { k: fin, fig: [lerp(120, 230, fin), lerp(-300, -640, fin)] } : undefined }); })(); ctx.restore();
    vignette(ctx, .3); } },
  // №108 размытые плитки видео медленно плывут; 7:32.4 останавливаются
  { n: 108, a: 449.7, b: 456.5, draw(ctx, x) {
    const stop = 452.4, dr = x.T < stop ? (x.T - 449.7) * 40 : 108 + 40 * .8 * (1 - Math.exp(-(x.T - stop) / .8));
    videoTiles(ctx, x.T, { mode: 'grid', drift: dr, blur: lerp(6, 2, sm((x.T - stop) / 1)), zoom: lerp(1.05, 1.12, sm(x.t / x.d)) }); vignette(ctx, .45); } },
  // №109 пустой гараж ночью, одна лампа, медленный наезд; 7:36.7 плитки растворяются над гаражом
  { n: 109, a: 456.5, b: 458.0, draw(ctx, x) {
    const v = view(G, { cx: 960, cy: 540, k: 1.0 }, { cx: 960, cy: 530, k: 1.04 }, x.t / x.d);
    drawLoc(ctx, G, v, x, { night: true, cast: [], over: c => garageLamp(c, v, x.T) });
    const a = 1 - sm((x.T - 456.5) / .5); if (a > 0) { ctx.save(); ctx.globalAlpha = a * .7; videoTiles(ctx, x.T, { mode: 'grid', drift: 110, blur: 3 }); ctx.restore(); } } },
  // №110 серверная, медленный проезд; одна маленькая стойка с ценником; 7:42.5 $100 / MONTH; 7:44.1 счётчик внизу 1 -> 2
  { n: 110, a: 458.0, b: 466.5, draw(ctx, x) {
    const v = view(SV, { cx: 900, cy: 700, k: 1.45 }, { cx: 1000, cy: 720, k: 1.75 }, x.t / x.d);   // FIX_1: наезд на стойку, она крупно
    drawLoc(ctx, SV, v, x, { cast: [] });
    ctx.save(); ctx.fillStyle = 'rgba(12,8,14,.72)'; ctx.fillRect(0, 0, W, H); ctx.restore();   // пусто: остальные стойки в темноте
    const P = toS(v, [960, 1000]); const g = ctx.createRadialGradient(P[0], P[1] - 200, 40, P[0], P[1] - 200, 520); g.addColorStop(0, 'rgba(255,210,150,.35)'); g.addColorStop(1, 'rgba(255,210,150,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    serverRack(ctx, P[0], P[1], v.k * .8, { h: 420, t: x.T * .3 });
    const top = P[1] - 420 * v.k * .8, u = after(x, 462.5, .25); if (u > 0) { const sw = Math.sin((x.T - 462.3) * 2.2) * .05 * Math.max(0, 1 - (x.T - 462.3) / 2), Q = [70, top - 60];
      ctx.save(); ctx.translate(Q[0], Q[1]); ctx.rotate(.04 + sw); ctx.globalAlpha = u; ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(60, 70); ctx.stroke();
      ctx.fillStyle = '#f4ead2'; ctx.lineWidth = 8; ctx.beginPath(); ctx.roundRect(10, 70, 700, 170, 18); ctx.fill(); ctx.stroke(); ctx.font = `bold 70px ${F}`; ctx.fillStyle = '#b03c24'; ctx.textAlign = 'center'; ctx.fillText('$100 / MONTH', 360, 180); ctx.restore(); }
    counterBox(ctx, 70, 820, 560, 'VIEWS', x.T < 464.1 ? '1' : '2', { h: 210, size: 110 });
    if (x.T >= 464.1 && x.T < 464.5) { ctx.save(); ctx.globalAlpha = 1 - (x.T - 464.1) / .4; ctx.strokeStyle = '#ffc66e'; ctx.lineWidth = 8; ctx.strokeRect(60, 810, 580, 230); ctx.restore(); } } },
  // №111 экран кода плеера, медленный наезд; курсор выделяет; 7:47.2 фрагмент отрывается и летит вправо
  { n: 111, a: 466.5, b: 469.8, draw(ctx, x) { zoomed(ctx, lerp(1, 1.08, sm(x.t / x.d)), 900, 500, () => codeScreen(ctx, x.T, { sel: sm((x.T - 466.6) / .5), fly: sm((x.T - 467.2) / 1.6) })); } },
];
