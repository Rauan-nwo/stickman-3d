// film/shots/b08.js — бит 8 «Мидпойнт» (9:04.3–9:55.7), планы №128–139.
// Чисел, которых нет в сценарии, на экран не ставим: банк и «просмотры» в двух счётчиках — шкалой, а не суммой.
import { clamp, lerp, E, toS, W, H, hero, C3, sit, standAt, sitAt, onTable, person, loc, ev, after, sm, K, view, scaleV, cover, cap, drawLoc, at, reFrame, zoomed, punch, stampAt, warmBg, vignette, counterBox, coinFall, num, TAU, INK, F, V1 } from './b05_09_lib.js';
import { queueLine } from '../staging/extras.js';
import { passerby } from '../chars_L6x.js';
import { crt, keyboard, card, cardHeld, serverRack, laptop } from '../props_L6.js';
import { lemonadeStand } from '../props_L6x.js';
import { videoTiles, sitePage, COUNTERS } from '../screens_L6x.js';
import { ytPlayer } from 'engine/templates/ytplayer.js';

const SV = loc('server'), PO = loc('pizza_office');
const PY = PO.meta.hands.C[0][1], px = s => PO.meta.seats[s].at[0];
const CH = ['Hook & promise', 'PayPal', 'The push', 'First try', 'No return', 'Pause', 'Liftoff', 'Midpoint', 'Closing in', 'All lost', 'Decision', "Denny's", 'The price', 'Zoo'];
const bars = n => '█'.repeat(Math.max(0, Math.round(n))).padStart(6, '·');
// два счётчика рамки плеера: просмотры (вверх) и банк (вниз) — шкалы без сумм
const counter2 = (ctx, T, o) => ytPlayer(ctx, T, { theme: 'warm', chapters: CH, total: 950, progress: 7.5 / 14, title: 'every view costs money', added: '2006', from: 'ClipBox',
  video: (c, w, h) => { warmBg(c, '#3a4a5a', '#141a22'); c.save(); c.strokeStyle = '#ffc66e'; c.lineWidth = 8; c.beginPath(); for (let i = 0; i <= 60; i++) { const q = i / 60; c.lineTo(q * w, h * (.85 - .7 * q * q * (o.up ?? 1))); } c.stroke();
    if (o.down != null) { c.strokeStyle = '#ff6a4a'; c.beginPath(); for (let i = 0; i <= 60; i++) { const q = i / 60; c.lineTo(q * w, h * (.2 + .65 * q * (o.down))); } c.stroke(); } c.restore(); },
  counter: o.counter });
// широкая квитанция, разворачивается до пола (в руках Стива)
function receipt(ctx, x0, y0, w, len, k) { ctx.save(); ctx.fillStyle = '#f4ead2'; ctx.strokeStyle = INK; ctx.lineWidth = 5 * k; ctx.beginPath(); ctx.rect(x0, y0, w, len); ctx.fill(); ctx.stroke();
  ctx.fillStyle = 'rgba(60,40,30,.5)'; for (let y = y0 + 30 * k, i = 0; y < y0 + len - 20 * k; y += 26 * k, i++) ctx.fillRect(x0 + 16 * k, y, (w - 32 * k) * (.5 + ((i * 37) % 5) * .1), 6 * k);
  ctx.font = `bold ${22 * k}px ${F}`; ctx.fillStyle = INK; ctx.fillText('BANDWIDTH', x0 + 16 * k, y0 + 24 * k); ctx.restore(); }

export const SHOTS = [
  // №128 серверная до потолка, холодный свет, проезд вдоль стоек; 9:07.1 счётчик разгоняется; 9:09.3 удар: итог
  { n: 128, a: 544.3, b: 550.2, draw(ctx, x) {
    const p = punch(x, 549.3, .05), v = scaleV(view(SV, { cx: 860, cy: 560, k: 1.12 }, { cx: 1060, cy: 560, k: 1.12 }, x.t / x.d), p);
    drawLoc(ctx, SV, v, x, { cast: [] }); ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = '#b8c8e8'; ctx.fillRect(0, 0, W, H); ctx.restore();
    const r = x.T < 547.1 ? .05 * (x.T - 544.3) / 2.8 : Math.min(1, .05 + .95 * ((x.T - 547.1) / 2.2) ** 2), val = x.T >= 549.3 ? '100,000,000 / DAY' : num(r * 1e8);
    { const hit = x.T >= 549.1 ? 1 + .12 * Math.sin(Math.PI * clamp((x.T - 549.1) / .4)) : 1; ctx.save(); ctx.translate(960, 640); ctx.scale(hit, hit); ctx.translate(-960, -640);
      counterBox(ctx, 210, 500, 1500, 'VIEWS / DAY', val, { h: 280, size: 150 }); ctx.restore(); }   // FIX_1: табло крупно по центру, удар на итоге
    cap(ctx, x, 544.4, 'SUMMER 2006', 'date'); } },
  // №129 плитки видео сыплются стопкой (тилт вниз); 9:11.0 подпись; 9:11.9 стопка растёт
  { n: 129, a: 550.2, b: 553.9, draw(ctx, x) {
    { const z = lerp(2.2, 2.0, sm(x.t / x.d)); ctx.save(); ctx.translate(960, 560); ctx.scale(z, z); ctx.translate(-960, lerp(-900, -940, sm(x.t / x.d)));   // FIX_2: стопка по центру кадра, крупно (тилт вниз)
      videoTiles(ctx, x.T, { mode: 'stack', drift: (x.T - 550.2) * 220 + Math.max(0, x.T - 551.9) * 380, blur: 0 }); ctx.restore(); }
    cap(ctx, x, 551.0, '65,000 NEW VIDEOS / DAY', 'big'); } },
  // №130 тесный офис: сотрудники локоть к локтю (проезд вправо); 9:15.2 < 70 PEOPLE; 9:17.0 за окном точки сети (ровные)
  { n: 130, a: 553.9, b: 559.6, draw(ctx, x) {
    const v = view(PO, { cx: 820, cy: 545, k: 1.3 }, { cx: 1100, cy: 545, k: 1.3 }, x.t / x.d), xs = [180, 400, 620, 840, 1060, 1280, 1500, 1720];
    const cast = xs.map((X, i) => i === 3 ? sit(PO, C3().steve, 'C', { at: [X, 908], look: [.3, .3], keys: K('happy'), seed: 7, L: { k: 1, to: [X - 50, PY] }, R: { k: 1, to: [X + 50, PY] } })
      : sitAt(hero(() => passerby(i), 'pass' + (i % 6)), [X, 908], .92, { deskMask: 'desk', facing: i % 2 ? -1 : 1, look: [(i % 2 ? -1 : 1) * .4, .3], keys: K(i % 3 ? 'calm' : 'smile'), seed: 3 + i, L: { k: 1, to: [X - 50 + Math.sin(x.T * 11 + i) * 10, PY + 4] }, R: { k: 1, to: [X + 50 + Math.cos(x.T * 9 + i * 2) * 10, PY + 4] }, pose: { legs: [], dx: Math.sin(x.T * 1.7 + i * 1.3) * 6 } }));   // печатают, толкаются локтями
    // окно: точки сети проступают и горят ровно
    const dk = sm((x.T - 557.0) / .8);
    drawLoc(ctx, PO, v, x, { cast, back: c => { if (dk <= 0) return; for (let i = 0; i < 26; i++) { const P = toS(v, [1205 + (i * 97) % 300, 120 + (i * 53) % 170]); c.save(); c.globalAlpha = dk * .9; c.fillStyle = i % 3 ? '#ffd28a' : '#a8ecec'; c.beginPath(); c.arc(P[0], P[1], 5 * v.k, 0, TAU); c.fill(); c.restore(); } } });
    cap(ctx, x, 555.2, '< 70 PEOPLE', 'big'); } },
  // №131 рамка плеера с двумя счётчиками, наезд на второй; 9:20.4 появляется красный BANK ↓
  { n: 131, a: 559.6, b: 561.7, draw(ctx, x) {
    const zb = lerp(2.5, 2.7, sm(x.t / x.d)); ctx.save(); ctx.translate(960, 540); ctx.scale(zb, zb); ctx.translate(-1500, -225);   // FIX_2: два счётчика на весь кадр, BANK — половина высоты
    (() => counter2(ctx, x.T, { up: 1, counter: x.T < 560.4 ? [{ label: 'Views / day', value: 'MILLIONS' }] : [{ label: 'Views / day', value: 'MILLIONS' }, { label: 'Bank', value: bars(5), down: true }] }))(); ctx.restore(); } },
  // №132 серверная/racks: по кабелю бегут светлые точки-просмотры; 9:23.9 бегут; 9:25.4 на кабель вешается ценник
  { n: 132, a: 561.7, b: 567.1, draw(ctx, x) {
    const v = view(SV, 'racks', { cx: 640, cy: 480, k: 1.4 }, x.t / x.d);
    drawLoc(ctx, SV, v, x, { cast: [] }); ctx.save(); ctx.fillStyle = 'rgba(10,12,24,.35)'; ctx.fillRect(0, 0, W, H); ctx.restore();
    const y = 640, path = q => [q * (W + 200) - 100, y + Math.sin(q * 3.2) * 60];
    ctx.save(); ctx.lineCap = 'round'; ctx.strokeStyle = INK; ctx.lineWidth = 44; ctx.beginPath(); for (let i = 0; i <= 40; i++) ctx.lineTo(...path(i / 40)); ctx.stroke(); ctx.strokeStyle = '#3a3e4a'; ctx.lineWidth = 32; ctx.stroke(); ctx.restore();
    const on = clamp((x.T - 562.6) / 1.3); for (let i = 0; i < 18; i++) { const q = ((i / 18) + (x.T - 561.7) * .18) % 1, P = path(q); ctx.save(); ctx.globalAlpha = on; const g = ctx.createRadialGradient(P[0], P[1], 0, P[0], P[1], 30); g.addColorStop(0, 'rgba(255,240,200,1)'); g.addColorStop(1, 'rgba(255,200,120,0)'); ctx.fillStyle = g; ctx.fillRect(P[0] - 30, P[1] - 30, 60, 60); ctx.restore(); }
    const u = sm((x.T - 565.0) / .4); if (u > 0) { const P = path(.5), sw = Math.sin((x.T - 565.4) * 3) * .08 * clamp(1 - (x.T - 565.4) / 1.5); ctx.save(); ctx.translate(P[0], lerp(P[1] - 400, P[1], u)); ctx.rotate(sw); ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 70); ctx.stroke();
      ctx.scale(2, 2); ctx.fillStyle = '#f4ead2'; ctx.lineWidth = 6; ctx.beginPath(); ctx.roundRect(-130, 35, 260, 120, 14); ctx.fill(); ctx.stroke(); ctx.font = `bold 84px ${F}`; ctx.fillStyle = '#b03c24'; ctx.textAlign = 'center'; ctx.fillText('$', 0, 127); ctx.restore(); } } },
  // №133 офис/mid ×1.3 ночь крупно: Стив разворачивает квитанцию за трафик до пола; 9:29.5 итог
  { n: 133, a: 567.1, b: 571.3, draw(ctx, x) {
    const v = view(PO, { cx: 880, cy: 560, k: 1.45 }, { cx: 880, cy: 600, k: 1.6 }, x.t / x.d), c = C3(), un = sm((x.T - 567.4) / 1.8);
    const r = drawLoc(ctx, PO, v, x, { night: true, cast: [standAt(c.steve, [880, 1075], .9, { view: 'front', look: [0, .6], keys: [[0, 'worried'], [569.5, 'surprised']], seed: 7, L: { k: 1, fig: [-120, -470] }, R: { k: 1, fig: [120, -470] } })] });
    const P = toS(v, [880, 1075 - 470 * .9]), k = v.k * .9, w = 300 * k; receipt(ctx, P[0] - w / 2, P[1], w, lerp(40, H - P[1] + 60, un), k * 1.2);
    if (un > .9) { ctx.save(); ctx.fillStyle = '#f4ead2'; ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.ellipse(P[0], H - 10, w * .7, 40, 0, Math.PI, TAU); ctx.fill(); ctx.stroke(); ctx.restore(); }   // FIX_1: лента ложится на пол
    cap(ctx, x, 569.5, '≈ $1,000,000 / MONTH · BY FORBES’S ESTIMATE', 'big', { size: 58 }); } },
  // №134 страница с двумя крошечными баннерами (отъезд); 9:33.0 баннеры выезжают; 9:33.4 монетка падает в копилку
  { n: 134, a: 571.3, b: 574.8, draw(ctx, x) {
    zoomed(ctx, lerp(1.12, 1, sm(x.t / x.d)), 960, 540, () => { sitePage(ctx, x.T, { video: (c, w, h) => warmBg(c, '#6a4a34', '#2a1c18') });
      const b = sm((x.T - 572.8) / .35); ctx.save(); ctx.strokeStyle = INK; ctx.lineWidth = 5; for (const [X, Y] of [[1260, 300], [1260, 420]]) { const X1 = lerp(W, X, b); ctx.shadowColor = 'rgba(255,198,110,.9)'; ctx.shadowBlur = 30; ctx.fillStyle = '#e0b860'; ctx.fillRect(X1, Y, 260, 90); ctx.shadowBlur = 0; ctx.strokeRect(X1, Y, 260, 90); ctx.font = `bold 46px ${F}`; ctx.fillStyle = INK; ctx.fillText('AD', X1 + 100, Y + 62); } ctx.restore();
      // копилка (FIX_1: целиком в кадре)
      ctx.save(); ctx.translate(1500, 800); ctx.scale(.85, .85); ctx.fillStyle = '#e0a098'; ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.beginPath(); ctx.ellipse(0, 0, 170, 120, 0, 0, TAU); ctx.fill(); ctx.stroke(); ctx.fillStyle = INK; ctx.fillRect(-40, -122, 80, 12);
      for (const lx of [-90, 70]) { ctx.fillStyle = '#e0a098'; ctx.fillRect(lx, 90, 40, 60); ctx.strokeRect(lx, 90, 40, 60); } ctx.beginPath(); ctx.arc(-60, -30, 8, 0, TAU); ctx.fillStyle = INK; ctx.fill(); ctx.restore();
      if (x.T < 573.6) coinFall(ctx, x, 573.0, [1500, 450], [1500, 690], 26, .4); }); } },
  // №135 ПРЕДСТАВИМ: Стив за лимонадным киоском FREE, очередь до горизонта (отъезд по очереди); 9:37.5 табличка FREE; 9:38.5 очередь вытягивается
  { n: 135, a: 574.8, b: 579.8, draw(ctx, x) {
    const s = lerp(1.25, 1, sm(x.t / x.d)), n = Math.round(lerp(6, 16, sm((x.T - 578.3) / 1.2)));
    zoomed(ctx, s, 700, 760, () => { const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#f0b070'); g.addColorStop(.55, '#f6d8a0'); g.addColorStop(.56, '#c8a070'); g.addColorStop(1, '#a87a48'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      queueLine(ctx, V1, x.T, { from: [1080, 1040], to: [1860, 640], n, fs0: .8, fs1: .25 });
      person(ctx, V1, x.T, x.T, { C: C3().steve, at: [300, 1050], fs: .8, view: 'threeQuarter', facing: 1, keys: K('smile'), sp: '', seed: 7, light: [.5, -1], warm: '#ffc070', R: { k: 1, fig: [200, -470] } });
      lemonadeStand(ctx, 760, 1050, 1.0, { sign: x.T >= 577.3 ? 'FREE' : '', coins: 0 }); });
    reFrame(ctx, x); } },
  // №136 ПРЕДСТАВИМ: деталь киоска — Стив кладёт монету в банку (9:40.9); 9:42.2 вывеска киоска — значок плеера
  { n: 136, a: 579.8, b: 583.3, draw(ctx, x) {
    zoomed(ctx, lerp(1.45, 1.55, sm(x.t / x.d)), 720, 640, () => { const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#f0b070'); g.addColorStop(.55, '#f6d8a0'); g.addColorStop(.56, '#c8a070'); g.addColorStop(1, '#a87a48'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      lemonadeStand(ctx, 880, 1050, 1.0, { sign: x.T >= 582.0 ? 'play' : 'FREE', coins: x.T >= 580.9 ? 2 : 1 });
      person(ctx, V1, x.T, x.T, { C: C3().steve, at: [430, 1050], fs: .8, view: 'threeQuarter', facing: 1, keys: K('worried'), look: [.6, .3], sp: '', seed: 7, light: [.5, -1], warm: '#ffc070', R: { k: 1, fig: [lerp(160, 330, sm((x.T - 580.0) / .5)), lerp(-420, -470, sm((x.T - 580.0) / .5))] } });   // FIX_1: Стив сбоку от киоска, лицо открыто
      coinFall(ctx, x, 580.5, [700, 700], [950, 830], 16, .4); });
    reFrame(ctx, x); } },
  // №137 офис/mid ночь: Стив за столом достаёт кредитку (9:45.1)
  { n: 137, a: 583.3, b: 586.3, draw(ctx, x) {
    const v = view(PO, { cx: 900, cy: 600, k: 1.45 }, { cx: 900, cy: 600, k: 1.6 }, x.t / x.d), u = sm((x.T - 584.6) / .5), cx = px('C');
    drawLoc(ctx, PO, v, x, { night: true, cast: [sit(PO, C3().steve, 'C', { facing: 1, look: [.3, .4], keys: K('worried'), seed: 7, L: { k: 1, to: [cx - 60, PY] },
      R: u > 0 ? { k: 1, to: [cx + lerp(150, 80, u), PY - lerp(0, 160, u)] } : { k: 1, to: [cx + 150, PY] }, heldR: x.T >= 584.8 ? (c, P, s) => cardHeld()(c, P, s * 1.6) : null })],
      items: [onTable(PO, v, [cx + 330, PY + 30], (c, X, Y, k) => crt(c, X, Y, k * .9, {}))] }); } },
  // №138 шаблон card: шкала лимита ×1 -> ×2 -> ×3, карта раскаляется; 9:47.5 ×2; 9:49.7 ×3
  { n: 138, a: 586.3, b: 591.6, draw(ctx, x) {
    const lv = x.T < 587.3 ? 1 : x.T < 589.5 ? 2 : 3, p = Math.max(punch(x, 587.5, .04), punch(x, 589.7, .06)), hot = sm((x.T - 589.7) / .6);
    zoomed(ctx, p, 960, 540, () => { warmBg(ctx); card(ctx, 640, 760, 4.2, { hot: hot > 0 ? .51 + hot * .49 : sm((x.T - 587.5) / 2) * .45 });
      const X = 1200, Y0 = 860, hh = 600; ctx.save(); ctx.fillStyle = '#221c1a'; ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.fillRect(X, Y0 - hh, 200, hh); ctx.strokeRect(X, Y0 - hh, 200, hh);
      const f = lerp((lv - 1) / 3, lv / 3, E.outCubic(clamp((x.T - (lv === 1 ? 586.3 : lv === 2 ? 587.5 : 589.7)) / .4))); ctx.fillStyle = lv === 3 ? '#d8482c' : '#e0b860'; ctx.fillRect(X + 10, Y0 - hh * f, 180, hh * f - 6);
      ctx.font = `bold 44px ${F}`; ctx.fillStyle = '#ffd28a'; for (let i = 1; i <= 3; i++) { ctx.fillText('×' + i, X + 230, Y0 - hh * i / 3 + 16); ctx.fillRect(X - 10, Y0 - hh * i / 3, 220, 4); } ctx.restore(); });
    cap(ctx, x, 589.7, '3× LIMIT', 'big', { red: true }); } },
  // №139 два счётчика: просмотры ↑, банк ↓, линии скрещиваются; 9:52.1 VIEWS ↑; 9:54.2 BANK ↓ краснеет
  { n: 139, a: 591.6, b: 595.7, draw(ctx, x) {
    const b = clamp((x.T - 591.6) / 3.6);
    zoomed(ctx, lerp(1.45, 1.6, sm(x.t / x.d)), 1700, 260, () => counter2(ctx, x.T, { up: 1, down: b, counter: [{ label: 'Views / day', value: x.T >= 592.1 ? 'MILLIONS ↑' : 'MILLIONS' }, { label: 'Bank', value: bars(lerp(4, 1, b)), down: true }] }));
    if (x.T >= 594.2) { ctx.save(); ctx.globalAlpha = .25 * sm((x.T - 594.2) / .4); ctx.fillStyle = '#d8482c'; ctx.fillRect(0, 0, W, H); ctx.restore(); } } },
];
