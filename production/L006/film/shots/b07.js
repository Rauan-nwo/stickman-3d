// film/shots/b07.js — бит 7 «Взлёт» (7:49.8–9:04.3), планы №112–127.
import { clamp, lerp, E, toS, W, H, hero, C3, sit, standAt, sitAt, onTable, person, loc, ev, after, sm, K, view, scaleV, cap, drawLoc, at, reFrame, zoomed, punch, stampAt, sleeveHand, miniPlayer, warmBg, vignette, TAU, INK, F, V1 } from './b05_09_lib.js';
import { glassRoom } from '../staging/extras.js';
import { anon, ANON, ratDraw, lawyer6, chairBack } from '../chars_L6.js';
import { teen, footballer, sketchGuy, passerby } from '../chars_L6x.js';
import { crt, keyboard, cup, ipod, flatBox, hexKey, serverRack, tray, PAL6 } from '../props_L6.js';
import { goal, soccerBall } from '../props_L6x.js';
import { embedPage } from '../screens_L6.js';
import { giveawayStage, calendarLeaves, trafficChart, COUNTERS } from '../screens_L6x.js';
import { ytPlayer } from 'engine/templates/ytplayer.js';
import { walkLine, climb } from '../walk_L6.js';

const DO = loc('dorm_pa'), SQ = loc('sequoia'), ST = loc('pizza_stairs'), PO = loc('pizza_office');
const CH = ['Hook & promise', 'PayPal', 'The push', 'First try', 'No return', 'Pause', 'Liftoff', 'Midpoint', 'Closing in', 'All lost', 'Decision', "Denny's", 'The price', 'Zoo'];
const player = (ctx, T, o) => ytPlayer(ctx, T, { theme: 'warm', chapters: CH, total: 950, site: 'ClipBox', ...o });
const PY = PO.meta.hands.C[0][1], px = s => PO.meta.seats[s].at[0];
const LAW = () => hero(lawyer6, 'lawyer6');
const ANONS = i => hero(() => anon(i), 'anon' + i);
// картонная коробка в руках (переезд)
const boxHeld = (ctx, P, s) => { ctx.save(); ctx.translate(P[0], P[1]); ctx.scale(s, s); ctx.lineJoin = 'round'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
  ctx.fillStyle = '#c89a5c'; ctx.fillRect(-110, -150, 220, 150); ctx.strokeRect(-110, -150, 220, 150); ctx.fillStyle = '#dcb276'; ctx.beginPath(); ctx.moveTo(-110, -150); ctx.lineTo(-80, -176); ctx.lineTo(140, -176); ctx.lineTo(110, -150); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#b08448'; ctx.fillRect(-20, -150, 40, 150); ctx.restore(); };
// бейдж на груди (SALES / PAYPAL)
function chestBadge(ctx, x, y, s, label, col = '#b03c24', k = 1) { if (k <= 0) return; const p = 1 + .5 * (1 - E.outCubic(clamp(k))); ctx.save(); ctx.translate(x, y); ctx.scale(s * p, s * p); ctx.rotate(.06); ctx.globalAlpha = clamp(k * 3);
  ctx.fillStyle = '#f4ead2'; ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.roundRect(-70, -48, 140, 96, 8); ctx.fill(); ctx.stroke(); ctx.fillStyle = col; ctx.fillRect(-66, -44, 132, 34);
  ctx.font = `bold 26px ${F}`; ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.fillText(label, 0, -18); ctx.fillStyle = 'rgba(40,30,24,.55)'; ctx.fillRect(-50, 10, 100, 7); ctx.fillRect(-50, 26, 64, 7); ctx.restore(); }

// FIX_1 (№115): удары по перекладине без пауз — каждые 1,1 с с 8:07.0 (8:08.3 и 8:08.9 — по шотлисту; второй — отскок-добивание)
const HITS = [487.0, 488.3, 488.9, 490.0, 491.1, 492.2, 493.3, 494.4];
export const SHOTS = [
  // №112 рамка плеера уменьшается и вклеивается в чужую страницу; 7:52.4 вклеен; 7:54.2 MY BLOG; 7:55.2 MY PROFILE
  { n: 112, a: 469.8, b: 476.4, draw(ctx, x) {
    const u = sm((x.T - 469.9) / 2.4), seed = x.T < 474.2 ? 0 : x.T < 475.2 ? 1 : 2, R = { x: 628, y: 300, w: 1000, h: 1000 * 585 / 1040 };
    const pull = lerp(1, .9, sm((x.T - 472.4) / 4));
    zoomed(ctx, pull, 1128, 580, () => {
      if (u >= 1) embedPage(ctx, x.T, { seed });
      else { ctx.save(); ctx.globalAlpha = u; embedPage(ctx, x.T, { seed: 0 }); ctx.restore();
        const s = lerp(1, R.w / 1040, u), ox = lerp(0, R.x - 60 * s, u), oy = lerp(0, R.y - 112 * s, u);
        ctx.save(); ctx.translate(ox, oy); ctx.scale(s, s); player(ctx, x.T, { progress: 6.05 / 14, video: (c, w, h) => { warmBg(c, '#6a4a34', '#2a1c18'); } }); ctx.restore(); } });
    cap(ctx, x, 474.2, 'MY BLOG', 'date'); if (x.T >= 475.2) cap(ctx, x, 475.2, 'MY PROFILE', 'date', { y: 170 }); } },
  // №113 комната/mid: подросток вставляет плеер в профиль, плееры размножаются; 7:58.9 бейдж SALES; 8:00.9 штамп $0
  { n: 113, a: 476.4, b: 482.2, draw(ctx, x) {
    const P0 = punch(x, 480.9, .06), v = scaleV(view(DO, 'mid', { cx: 1000, cy: 560, k: 1.55 }, x.t / 4.5), P0), C = hero(teen, 'teen'), y = DO.meta.hands.C[0][1];
    const r = drawLoc(ctx, DO, v, x, { cast: [sit(DO, C, 'C', { view: 'threeQuarter', facing: 1, look: [.6, .3], keys: [[0, 'smile'], [478.9, 'happy']], seed: 4,
      L: { k: 1, to: [DO.meta.seats.C.at[0] + 30 + Math.sin(x.T * 14) * 8, y - 4] }, R: { k: 1, to: [DO.meta.seats.C.at[0] + 120 + Math.cos(x.T * 12) * 8, y - 4] } })],
      items: [onTable(DO, v, [1080, y + 14], (c, X, Y, k) => keyboard(c, X, Y, k * .9)), onTable(DO, v, [1260, y + 30], (c, X, Y, k) => crt(c, X, Y, k * .95, {}))] });
    // экран ЭЛТ: плеер в профиле; плееры размножаются по стене
    const S = toS(v, [1260, y + 30]), k = v.k * .95; miniPlayer(ctx, S[0] - 70 * k, S[1] - 170 * k, 140 * k, 1);
    const spots = [[300, 250], [560, 200], [1500, 230], [1680, 420], [380, 470], [1460, 520], [700, 120], [1780, 160]];
    spots.forEach(([X, Y], i) => { const t0 = 477.6 + i * .32; if (x.T < t0) return; const Q = toS(v, [X, Y]); miniPlayer(ctx, Q[0], Q[1], 150 * v.k, E.outBack(clamp((x.T - t0) / .3))); });
    const H0 = r[0] && r[0].head; const bx = H0 ? H0[0] - 10 : toS(v, [1000, 700])[0], by = H0 ? H0[1] + 250 * v.k * .9 : toS(v, [1000, 700])[1];
    chestBadge(ctx, bx, by, v.k * .95, 'SALES', '#b03c24', clamp((x.T - 478.9) / .25));
    stampAt(ctx, x, 480.9, '$0', W / 2 + 420, 300, 150);
    cap(ctx, x, 480.9, 'MARKETING BUDGET: $0', 'big'); } },
  // №114 шаблон prize: баннер WIN A PLAYER, календарь; 8:03.0 плеер-приз в коробке; 8:03.3/8:04.1/8:04.8 листки
  { n: 114, a: 482.2, b: 486.0, draw(ctx, x) {
    const p = Math.max(punch(x, 483.3, .03), punch(x, 484.1, .03), punch(x, 484.8, .03));
    zoomed(ctx, p, 960, 540, () => { giveawayStage(ctx, x.T, { banner: 'WIN A PLAYER' });
      const k = E.outBack(clamp((x.T - 483.0) / .35)); if (k > 0) { ctx.save(); ctx.translate(560, 880); ctx.scale(k, k); ctx.fillStyle = '#c4472d'; ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.fillRect(-170, -120, 340, 120); ctx.strokeRect(-170, -120, 340, 120);
        ctx.fillStyle = '#e0b860'; ctx.fillRect(-20, -120, 40, 120); ctx.restore(); ipod(ctx, 560, 770 - 20 * k, 3.2 * k, {}); }
      calendarLeaves(ctx, x.T, { bg: false, big: false, rect: { x: 1000, y: 180, w: 800, h: 450 }, leaves: [{ text: 'DAY 1', at: 483.1 }, { text: 'DAY 2', at: 483.9 }, { text: 'DAY 3', at: 484.6 }] }); }); } },
  // №115 шаблон player: стикмен-футболист бьёт в перекладину; 8:08.3 мяч в перекладину; 8:08.9 ещё раз, ещё раз; 8:13.1 счётчик 1,000,000
  { n: 115, a: 486.0, b: 494.7, draw(ctx, x) {
    const z = lerp(.5, .72, sm(x.t / x.d));
    player(ctx, x.T, { zoom: z, progress: 6.4 / 14, title: 'crossbar crossbar crossbar', added: 'Nov 2005', from: 'soccerfan',
      counter: { label: 'Views', value: T => T < 493.1 ? Math.round(lerp(12000, 960000, clamp((T - 486.0) / 7.1) ** 1.6)) : 1000000 },
      video: (c, w, h) => { c.save(); c.scale(w / 1920, h / 1080); const g = c.createLinearGradient(0, 0, 0, 1080); g.addColorStop(0, '#8ab0c8'); g.addColorStop(.55, '#c8d8c0'); g.addColorStop(.56, '#5e8a44'); g.addColorStop(1, '#3e6a2c'); c.fillStyle = g; c.fillRect(0, 0, 1920, 1080);
        goal(c, 1220, 900, 1, { w: 900, h: 420 }); c.fillStyle = '#f4ead2'; c.strokeStyle = INK; c.lineWidth = 6; c.fillRect(760, 470, 920, 24); c.strokeRect(760, 470, 920, 24);
        // ближайший удар: мяч от ноги (580, 880) к перекладине (1100, 480) и отскок вниз
        const hk = HITS.filter(h => x.T >= h - .45).pop(), u = hk ? (x.T - (hk - .45)) / .45 : -1;
        const kick = hk && u < .35 ? Math.sin(Math.PI * clamp(u / .35)) : 0;   // замах и удар ногой
        person(c, V1, x.T, x.T, { C: hero(footballer, 'footballer'), at: [560, 940], fs: .8, view: 'threeQuarter', facing: 1, keys: K('happy'), sp: '', seed: 6, shadow: true, light: [.5, -1], warm: '#fff2c8',
          pose: kick > 0 ? { lean: -.1 * kick } : {}, R: { k: 1, fig: [lerp(60, 200, kick), lerp(-330, -470, kick)] }, L: { k: 1, fig: [lerp(-60, -200, kick), lerp(-330, -470, kick)] } });
        if (kick > 0) { c.save(); c.strokeStyle = INK; c.lineWidth = 22; c.lineCap = 'round'; c.beginPath(); c.moveTo(560, 940 - 300 * .8); c.lineTo(560 + 170 * kick, 940 - 40 - 60 * kick); c.stroke(); c.strokeStyle = '#c4472d'; c.lineWidth = 12; c.stroke(); c.restore(); }
        let B; if (!hk || u > 2.45) B = [600, 880]; else if (u <= 1) B = [lerp(600, 1100, u), lerp(880, 500, u) - Math.sin(Math.PI * u) * 120]; else { const v = (u - 1) / 1.3; B = [lerp(1100, 760, v), 500 + 380 * Math.min(1, v * v * 1.6)]; }
        soccerBall(c, B[0], B[1] + 44, .9, { air: true, spin: x.T * 6 });
        if (hk && u > 1 && u < 1.25) { c.strokeStyle = '#fff4c8'; c.lineWidth = 8; for (let i = 0; i < 5; i++) { const a = i * 1.25; c.beginPath(); c.moveTo(1100 + Math.cos(a) * 40, 470 + Math.sin(a) * 40); c.lineTo(1100 + Math.cos(a) * 80, 470 + Math.sin(a) * 80); c.stroke(); } }
        c.restore(); } });
    cap(ctx, x, 493.1, '1,000,000 VIEWS · REPORTEDLY', 'big'); } },
  // №116 Sequoia/wide: спины в пиджаках за столом, проезд вправо; 8:16.0 стикер «cute» с сердечком
  { n: 116, a: 494.7, b: 497.1, draw(ctx, x) {
    const v = view(SQ, { cx: 860, cy: 560, k: 1.08 }, { cx: 1060, cy: 560, k: 1.08 }, x.t / x.d);
    drawLoc(ctx, SQ, v, x, { cast: ['L', 'C', 'R'].map((s, i) => sit(SQ, ANONS(i), s, { view: 'back', facing: 1, seed: 3 + i, pose: { legs: [] }, fs: .8, chair: false })), back: c => glassRoom(c, v, x.T, SQ) });   // FIX_1: спины в цвете костюма (со спины лица нет)
    const k = E.outBack(clamp((x.T - 495.75) / .25)); if (k > 0) { const P = toS(v, [800, 760]); ctx.save(); ctx.translate(P[0], P[1]); ctx.rotate(-.08); ctx.scale(k, k);
      ctx.fillStyle = '#ffe88a'; ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.fillRect(-170, -110, 340, 220); ctx.strokeRect(-170, -110, 340, 220);
      ctx.font = `italic bold 76px Georgia, serif`; ctx.fillStyle = INK; ctx.textAlign = 'center'; ctx.fillText('cute', -20, 10); ctx.fillStyle = '#c4384e'; ctx.beginPath(); ctx.moveTo(110, 40); ctx.bezierCurveTo(70, 10, 80, -30, 110, -10); ctx.bezierCurveTo(140, -30, 150, 10, 110, 40); ctx.fill(); ctx.restore(); }
    cap(ctx, x, 496.0, '“cute”', 'low'); } },
  // №117 Sequoia/glass: одна спина поворачивает голову к стеклу; 8:18.5 SEQUOIA; 8:19.2 замирает; 8:20.6 наезд в стекло; 8:22.8 секретари хохочут, на мониторах плеер
  { n: 117, a: 497.1, b: 504.6, draw(ctx, x) {
    const v = view(SQ, view(SQ, 'mid', 'glass', clamp((x.T - 497.1) / 2)), { cx: 760, cy: 620, k: 2.0 }, clamp((x.T - 500.6) / 2.2)), turn = sm((x.T - 498.2) / .6);
    const laugh = x.T >= 502.8, face = laugh ? 'happy' : 'smile', bob = laugh ? Math.abs(Math.sin((x.T - 502.8) * 9)) * 6 : 0;
    drawLoc(ctx, SQ, v, x, { cast: ['L', 'C', 'R'].map((s, i) => sit(SQ, ANONS(i), s, { view: 'back', facing: i === 1 ? -1 : 1, look: i === 1 ? [lerp(0, -1, turn), 0] : [0, 0], tilt: i === 1 ? -.06 * turn : 0, seed: 3 + i, fs: .8, chair: false })),
      back: c => { glassRoom(c, v, x.T, SQ, [['s0', 0, face], ['s1', 1, face]].map(q => q)); for (const s of ['s0', 's1']) { const P = SQ.meta.secs[s].at, Q = toS(v, [P[0] + 110, P[1] - 130 - bob]); miniPlayer(c, Q[0], Q[1], 90 * v.k, clamp((x.T - 501.6) / .3)); } } });
    cap(ctx, x, 498.5, 'SEQUOIA', 'date'); } },
  // №118 Sequoia/mid деталь: по столу скользит чек; 8:25.8 итог $3.5M; 8:27.4 рука подписывает; 8:29.5 рука кладёт бейдж PAYPAL рядом
  { n: 118, a: 504.6, b: 510.9, draw(ctx, x) {
    const v = view(SQ, { cx: 820, cy: 800, k: 2.0 }, { cx: 900, cy: 830, k: 2.5 }, clamp((x.T - 506.6) / 4));
    drawLoc(ctx, SQ, v, x, { cast: [] });
    ctx.save(); ctx.fillStyle = 'rgba(20,10,8,.25)'; ctx.fillRect(0, 0, W, H); ctx.restore();
    const sl = sm((x.T - 504.7) / .9), C = toS(v, [lerp(1300, 860, sl), 870]), s = v.k * .5;
    ctx.save(); ctx.translate(C[0], C[1]); ctx.rotate(-.05 + (1 - sl) * .2); ctx.scale(s, s); ctx.fillStyle = '#e8f0e0'; ctx.strokeStyle = INK; ctx.lineWidth = 8; ctx.fillRect(-300, -130, 600, 260); ctx.strokeRect(-300, -130, 600, 260);
    ctx.fillStyle = '#3f7a5a'; ctx.fillRect(-300, -130, 600, 40); ctx.font = `bold 40px ${F}`; ctx.fillStyle = INK; ctx.textAlign = 'left'; ctx.fillText('PAY TO: ClipBox', -270, -40);
    if (x.T >= 505.8) { ctx.font = `bold 96px ${F}`; ctx.fillStyle = '#1f3a72'; ctx.textAlign = 'right'; ctx.fillText('$3.5M', 270, 60); }
    ctx.strokeStyle = 'rgba(40,30,24,.5)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-270, 100); ctx.lineTo(0, 100); ctx.stroke();
    const sg = clamp((x.T - 507.4) / 1.3); if (sg > 0) { ctx.strokeStyle = '#1f3a72'; ctx.lineWidth = 6; ctx.beginPath(); for (let i = 0; i <= 40 * sg; i++) { const q = i / 40; ctx.lineTo(-260 + q * 250, 90 - Math.sin(q * 26) * 18 - q * 10); } ctx.stroke(); }
    ctx.restore();
    // рука с ручкой — подписывает (от правого нижнего края); потом кладёт бейдж
    const sgP = toS(v, [lerp(1300, 860, sl), 870]), pen = [sgP[0] - 260 * s + 250 * s * sg, sgP[1] + 90 * s];
    if (x.T > 506.8 && x.T < 509.0) { const hin = sm((x.T - 506.8) / .5) * (1 - sm((x.T - 508.7) / .3)); const P = [lerp(W + 200, pen[0] + 40, hin), lerp(H + 200, pen[1] + 20, hin) + Math.sin(x.T * 30) * 4 * (sg > 0 && sg < 1)];
      sleeveHand(ctx, [P[0] + 500, P[1] + 400], P, .9, '#2e3440'); ctx.save(); ctx.strokeStyle = INK; ctx.lineWidth = 12; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(P[0] + 10, P[1] - 10); ctx.lineTo(P[0] - 40, P[1] + 10); ctx.stroke(); ctx.restore(); }
    const bp = sm((x.T - 509.0) / .5), B = [lerp(W + 100, C[0] + 560, bp), lerp(H - 300, C[1] + 20, bp)];
    if (x.T > 509.0) { chestBadge(ctx, B[0], B[1], v.k * 1.1, 'PAYPAL', '#1f3a72', 1); if (x.T < 510.2) sleeveHand(ctx, [B[0] + 520, B[1] + 300], [B[0] + 60, B[1] + 20], .9, '#2e3440'); }
    cap(ctx, x, 505.3, '$3.5M', 'big'); } },
  // №119 лестница/wide: трое поднимаются с коробками (тилт вверх -> пан на печь); 8:33.1 повар достаёт пиццу; 8:35.3 крыса с куском пробегает по ступени
  { n: 119, a: 510.9, b: 516.4, draw(ctx, x) {
    const m = ST.meta, c = C3(), panU = clamp((x.T - 512.4) / 1.4);
    const v = view(ST, view(ST, { cx: 960, cy: 620, k: 1.12 }, { cx: 960, cy: 540, k: 1.12 }, clamp(x.t / 1.5)), { cx: 700, cy: 560, k: 1.12 }, panU);   // FIX_1: голова в кадре на всём пути
    const cl = climb(x.t, { C: c.chad, steps: [{ at: m.spots.foot, fs: .75 }, ...m.steps.slice(0, 3)], t0: 0, t1: 5.5 });
    const w2 = walkLine(x.t, { C: c.steve, from: [700, 1070], to: [880, 1000], t0: 0, t1: 5.5, fs: y => .75 + (y - 985) * .002, view: 'threeQuarter', facing: 1 });
    const pull = sm((x.T - 512.7) / .5);
    drawLoc(ctx, ST, v, x, { cast: [
      { ...cl, C: c.chad, keys: K('smile'), sp: '', seed: 3, L: { k: 1, fig: [-80, -470] }, R: { k: 1, fig: [80, -470] }, heldR: boxHeld },
      { ...w2, C: c.steve, keys: K('calm'), sp: '', seed: 7, L: { k: 1, fig: [-80, -470] }, R: { k: 1, fig: [80, -470] }, heldR: boxHeld, swing: null },
      standAt(hero(() => passerby(2), 'pass2'), [430, 1052], .82, { facing: -1, look: [-.6, 0], keys: [[0, 'calm'], [513.1, 'smile']], seed: 5, R: { k: 1, fig: [lerp(-300, -140, pull), lerp(-380, -420, pull)] }, heldR: tray(-1) })] });
    // крыса пробегает по нижней ступени (справа налево)
    const ru = clamp((x.T - 514.9) / 1.0); if (ru > 0 && ru < 1) { const P = toS(v, [lerp(1150, 760, ru), 860]); ratDraw(ctx, P[0], P[1], v.k * .5, { f: -1, t: x.T }); } } },
  // №120 офис/wide: юрист входит, оглядывается; коробка DESK на полу; 8:39.9 коробка в центре кадра (проезд влево)
  { n: 120, a: 516.4, b: 521.9, draw(ctx, x) {
    const v = view(PO, { cx: 1160, cy: 580, k: 1.12 }, { cx: 900, cy: 580, k: 1.12 }, x.t / x.d), L = LAW();
    const w = walkLine(x.t, { C: L, from: [-150, 1075], to: [560, 1075], t0: 0, t1: 3.0, fs: .9, view: 'threeQuarter', facing: 1 });
    const look = x.t > 3.0 ? Math.sin((x.t - 3.0) * 2.4) * .8 : .5;
    drawLoc(ctx, PO, v, x, { cast: [{ ...w, C: L, keys: K('worried'), look: [look, 0], sp: '', seed: 5, R: { k: 1, fig: [-70, -330] }, heldR: null }], items: [at(PO, v, [940, 1040], (c, X, Y, k) => flatBox(c, X, Y, k * .7, {}), 9000)] }); } },
  // №121 ПРЕДСТАВИМ офис/mid: юрист у коробки оглядывается (8:42.2); вип-пан на Стива (8:43.0); 8:43.5 шестигранник в руке юриста. Рты: LAWYER, STEVE
  { n: 121, a: 521.8, b: 524.8, draw(ctx, x) {
    const tw = ev(x, 523.0), u = E.inOutExpo(clamp((x.t - tw + .16) / .32)), give = sm((x.T - 523.2) / .3), L = LAW(), c = C3();
    const v = { cx: lerp(700, 1000, u), cy: 600, k: lerp(1.5, 1.35, u) };
    drawLoc(ctx, PO, v, x, { cast: [
      standAt(L, [720, 1075], .9, { facing: 1, look: [x.T < 522.6 ? Math.sin((x.T - 521.8) * 5) * .7 : .6, 0], keys: K('worried'), sp: 'LAWYER', seed: 5,
        R: x.T >= 523.5 ? { k: 1, fig: [150, -420] } : { k: 1, fig: [120, -330] }, heldR: x.T >= 523.5 ? hexKey() : null }),
      standAt(c.steve, [1130, 1075], .9, { facing: -1, look: [-.6, 0], keys: K('smile'), sp: 'STEVE', seed: 7, R: x.T < 523.5 ? { k: 1, fig: [lerp(80, 250, give), lerp(-330, -440, give)] } : { k: 1, fig: [80, -330] }, heldR: x.T < 523.5 ? hexKey() : null })],
      items: [at(PO, v, [930, 1040], (cc, X, Y, k) => flatBox(cc, X, Y, k * .7, {}), 9000)] });
    if (u > 0 && u < 1) { const s = Math.sin(Math.PI * u); ctx.save(); ctx.globalAlpha = .35 * s; ctx.filter = `blur(${18 * s}px)`; ctx.drawImage(ctx.canvas, 0, 0); ctx.restore(); }
    reFrame(ctx, x); } },
  // №122 ПРЕДСТАВИМ офис/wide: крыса с пиццей идёт по столу, юрист показывает (8:45.2). Рот: LAWYER
  { n: 122, a: 524.8, b: 526.2, draw(ctx, x) {
    const v = view(PO, { cx: 860, cy: 600, k: 1.25 }, { cx: 760, cy: 600, k: 1.25 }, x.t / x.d), pt = sm((x.T - 525.0) / .25), ru = x.t / x.d;
    drawLoc(ctx, PO, v, x, { cast: [standAt(LAW(), [430, 1075], .9, { facing: 1, look: [.6, -.2], keys: K('surprised'), sp: 'LAWYER', seed: 5, R: { k: 1, fig: [lerp(100, 330, pt), lerp(-330, -560, pt)] } })],
      items: [at(PO, v, [lerp(1250, 820, ru), PY + 20], (c, X, Y, k) => ratDraw(c, X, Y, k * 1.5, { f: -1, t: x.T }), 9000)] });   // FIX_1: крыса крупно
    reFrame(ctx, x); } },
  // №123 ПРЕДСТАВИМ офис/mid крупно: Чад серьёзно; крыса за ним жуёт (8:46.5 откусывает). Рот: CHAD
  { n: 123, a: 526.2, b: 527.9, draw(ctx, x) {
    const v = { cx: 900, cy: 640, k: 1.75 }, bite = x.T > 526.35 && x.T < 526.85 ? Math.sin((x.T - 526.35) / .5 * Math.PI) : 0;
    drawLoc(ctx, PO, v, x, { cast: [sit(PO, C3().chad, 'C', { facing: 1, look: [.3, 0], keys: K('calm'), sp: 'CHAD', seed: 3 })],
      items: [at(PO, v, [1190, PY + 10], (c, X, Y, k) => { c.save(); c.translate(X, Y); c.rotate(-.25 * bite); c.translate(-X, -Y - bite * 30 * k); ratDraw(c, X, Y, k * 1.3, { f: -1, t: 0, walk: 0, pizza: true }); c.restore();
        if (bite > .5) { c.save(); c.fillStyle = '#e8c070'; c.strokeStyle = INK; c.lineWidth = 4; for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(X - 200 * k * .6 + i * 22, Y - 90 * k - bite * 40 * k - i * 14, 8, 0, TAU); c.fill(); c.stroke(); } c.restore(); } }, 9000)] });   // FIX_1: крыса крупно, укус — рывок головы и крошки
    reFrame(ctx, x); } },
  // №124 шаблон player: в плеере два стикмена в шапках поют, просмотры прыгают (8:52.1); 8:47.9 DEC 2005
  { n: 124, a: 527.9, b: 533.3, draw(ctx, x) {
    const z = lerp(.45, .7, sm(x.t / x.d));
    player(ctx, x.T, { zoom: z, progress: 6.6 / 14, title: 'two guys singing', added: 'Dec 2005', from: 'upload_2005',
      counter: { label: 'Views', value: T => (T < 532.1 ? 'climbing' : 'MILLIONS') },
      video: (c, w, h) => { c.save(); c.scale(w / 1920, h / 1080); const g = c.createLinearGradient(0, 0, 0, 1080); g.addColorStop(0, '#3a3046'); g.addColorStop(1, '#1a1420'); c.fillStyle = g; c.fillRect(0, 0, 1920, 1080);
        [[700, 0, 1], [1220, 1, -1]].forEach(([X, i, f]) => { const ph = Math.floor((x.T + i * .17) * 3.4) % 2;
          person(c, V1, x.T, x.T, { C: hero(() => sketchGuy(i), 'sk' + i), at: [X, 1240], fs: 1.25, view: 'threeQuarter', facing: f, keys: K('happy'), mouth: ph ? 'O' : 'open', sp: '', seed: 4 + i, shadow: false, light: [0, -1], warm: '#ffd9a0',
            pose: { dy: Math.abs(Math.sin(x.T * 5.3 + i)) * -10 } }); });
        c.restore(); } });
    if (x.T >= 532.1 && x.T < 532.5) { ctx.save(); ctx.globalAlpha = 1 - (x.T - 532.1) / .4; ctx.strokeStyle = '#ffc66e'; ctx.lineWidth = 10; ctx.strokeRect(1140, 100, 720, 140); ctx.restore(); }
    cap(ctx, x, 527.9, 'DEC 2005', 'date'); } },
  // №125 шаблон chart: линия делает прыжок; 8:54.3 календарь 3 дня; 8:55.7 метка +83%
  { n: 125, a: 533.3, b: 537.4, draw(ctx, x) {
    zoomed(ctx, 1.15, lerp(700, 1250, sm(x.t / x.d)), 540, () => trafficChart(ctx, x.T, { u: clamp((x.T - 533.4) / 2.3), days: x.T >= 534.3 ? 3 : 0, label: '+83%' }));
  } },
  // №126 офис/wide: трое у монитора, Чад вскидывает руки; 8:59.3 Стив обнимает монитор
  { n: 126, a: 537.4, b: 541.3, draw(ctx, x) {
    const v = view(PO, { cx: 880, cy: 590, k: 1.12 }, { cx: 880, cy: 600, k: 1.28 }, x.t / x.d), c = C3(), up = sm((x.T - 537.6) / .35), up2 = sm((x.T - 537.9) / .35), pump = x.T > 538.0 ? Math.sin((x.T - 538.0) * 8) * 30 * Math.max(0, 1 - (x.T - 538.0) / 2.5) : 0, hug = sm((x.T - 539.0) / .4), cx = px('C');
    drawLoc(ctx, PO, v, x, { cast: [
      // FIX_2: руки вверх у Чада и у Карима, рукава с контуром (lit), качаются «ура»
      sit(PO, c.chad, 'L', { facing: 1, look: [.4, -.3], keys: K('happy'), seed: 3, armK: 1.4, lit: true, pose: { legs: [], dy: -20 * up }, L: { k: 1, air: up > .2, to: [px('L') - lerp(60, 230, up), PY - lerp(0, 600, up) + pump] }, R: { k: 1, air: up > .2, to: [px('L') + lerp(60, 230, up), PY - lerp(0, 600, up) + pump] } }),   // FIX_1: руки вверх (to — точки плейта)
      sit(PO, c.steve, 'C', { facing: 1, look: [.2, .3], keys: K('happy'), seed: 7, L: { k: 1, to: [cx - lerp(60, 120, hug), PY - lerp(0, 120, hug)] }, R: { k: 1, to: [cx + lerp(60, 160, hug), PY - lerp(0, 120, hug)] } }),
      sit(PO, c.javed, 'R', { facing: -1, look: [-.6, -.1], keys: K('happy'), seed: 11, armK: 1.4, lit: true, R: { k: 1, air: up2 > .2, to: [px('R') + lerp(60, 200, up2), PY - lerp(0, 560, up2) - pump] } })],
      items: [onTable(PO, v, [cx + 30, PY + 34], (cc, X, Y, k) => crt(cc, X, Y, k * .95, {}))] }); } },
  // №127 офис/rack деталь (BUT): вентилятор крутится, лампа перегрева горит ровно красным (9:02.7)
  { n: 127, a: 541.3, b: 544.3, draw(ctx, x) {
    const v = view(PO, 'rack', { cx: 1500, cy: 520, k: 1.85 }, x.t / x.d);
    drawLoc(ctx, PO, v, x, { cast: [] });
    // FIX_1: стойка крупно (экранные координаты), вентилятор и лампа перегрева читаются; после лампы — жар (волны над стойкой)
    // FIX_2: наезд на лампу перегрева (1 -> 1.7 к концу плана)
    const zl = lerp(1, 1.7, sm((x.T - 541.6) / 2.4)); ctx.save(); ctx.translate(1274, 532); ctx.scale(zl, zl); ctx.translate(-1274, -532);
    const P = [1180, 1180], kk = 1.35; serverRack(ctx, P[0], P[1], kk, { h: 600, t: x.T * .4 });
    const F0 = [P[0] - 30 * kk, P[1] - 470 * kk], r = 44 * kk; ctx.save(); ctx.translate(F0[0], F0[1]); ctx.fillStyle = '#2a2428'; ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(0, 0, r * 1.25, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.rotate(x.T * 3.1); ctx.fillStyle = '#8a8e96'; for (let i = 0; i < 4; i++) { ctx.rotate(TAU / 4); ctx.beginPath(); ctx.ellipse(r * .5, 0, r * .5, r * .18, .3, 0, TAU); ctx.fill(); ctx.stroke(); } ctx.restore();
    const L0 = [P[0] + 70 * kk, P[1] - 480 * kk], on = sm((x.T - 542.5) / .2); ctx.save(); ctx.beginPath(); ctx.arc(L0[0], L0[1], 22 * kk, 0, TAU); ctx.fillStyle = on > 0 ? `rgb(${lerp(80, 240, on)},${lerp(30, 50, on)},30)` : '#502020'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
    if (on > 0) { const g = ctx.createRadialGradient(L0[0], L0[1], 0, L0[0], L0[1], 220); g.addColorStop(0, `rgba(255,60,40,${.6 * on})`); g.addColorStop(1, 'rgba(255,60,40,0)'); ctx.fillStyle = g; ctx.fillRect(L0[0] - 230, L0[1] - 230, 460, 460);
      ctx.font = `bold 44px ${F}`; ctx.fillStyle = `rgba(255,140,110,${on})`; ctx.textAlign = 'center'; ctx.fillText('HOT', L0[0], L0[1] - 50); }
    ctx.restore();
    const hz = sm((x.T - 542.9) / .6); if (hz > 0) { ctx.save(); ctx.strokeStyle = `rgba(255,170,120,${.5 * hz})`; ctx.lineWidth = 7; ctx.lineCap = 'round'; const top = P[1] - 600 * kk;
      for (let i = 0; i < 4; i++) { const X = P[0] - 120 + i * 80, ph = x.T * 3 + i; ctx.beginPath(); for (let j = 0; j <= 12; j++) { const q = j / 12; ctx.lineTo(X + Math.sin(ph + q * 6) * 14, top - 20 - q * 160); } ctx.stroke(); } ctx.restore(); }
    ctx.restore(); } },
];
