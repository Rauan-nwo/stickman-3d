// film/shots/ch02.js — постановка гл. 2 «Miss #1: The iPhone» L004 (ведущий). Ключ — 'глава|начало текста', рисовальщик x => {...}; время — слова (W_).
// Локации: L04 офис Apple 2006 (apple11, ночь), L03 кабинет CEO Intel 2006 (intel_ceo, вечер — как гл. 0), L05 кухня зрителя, L02 магазин ПК.
// Отеллини за столом — помощники гл. 0 (otDesk, OT_SEAT, ceoEvening, earOf): кисти на столе — lib.armsOver после маски стола.
// Всё из «КАПСА» события нарисовано в кадре (SKIP_PROPS); подписи нижней трети — ядро.
import { W_ } from './common.js';
import { clamp, lerp, E, W, H, toS, camView, glowSpot, person, A, INK, RED, BLUE, NV, CREAM, FONT, MONO, hero, preload, scene, drift, off,
  pop, ez, drop, wob, txt, plaque, paper, paperFace, noThanks, stampMark, stampStrike, stampTool, handsetHeld, handsetAt2, insideSticker, bigNum, skipAll, armsOver, streak, hash01 } from './lib.js';
import { otDesk, OT_SEAT, ceoEvening, earOf, intcScreen, iphoneBox } from './ch00.js';
import * as CEO from '../staging/intel_ceo.js';
import * as AP from '../staging/apple11.js';
import * as KT from '../staging/kitchen.js';
import * as PC from '../staging/pcstore.js';
preload(CEO, AP, KT, PC);

const C = { get JOBS() { return hero('jobs06'); }, get OT() { return hero('otellini'); }, get VIEW() { return hero('viewer'); } };
// Джобс за столом Apple: ближе к столу и крупнее (как Отеллини), кисти на столе; аппарат на столе слева
export const JB_SEAT = { at: [980, 612], fs: .56, pin: 'seat' }, AP_PHONE = [865, 592];
export const jobsDesk = (o = {}) => ({ C: C.JOBS, ...JB_SEAT, view: 'front', facing: 1, pose: { legs: [] }, keys: [[0, 'calm']], light: [-1, -.4], L: { k: 1, to: [890, 594] }, R: { k: 1, to: [1070, 594] }, ...o });
// настольный телефон (экран): центр низа S, ширина w; ring 0..1 — дрожит со штрихами звонка; noHandset — трубка снята
export function deskPhone(c, S, w, ring = 0, noHandset = false) { const h = w * .5, j = ring > 0 ? Math.sin(ring * 60) * w * .02 : 0; c.save(); c.translate(S[0] + j, S[1]); c.lineWidth = Math.max(2, w * .02); c.strokeStyle = INK;
  c.fillStyle = '#2a2830'; c.beginPath(); c.moveTo(-w / 2, 0); c.lineTo(w / 2, 0); c.lineTo(w * .38, -h * .7); c.lineTo(-w * .38, -h * .7); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = '#c8ccd4'; for (let r = 0; r < 3; r++) for (let i = 0; i < 3; i++) c.fillRect(-w * .16 + i * w * .12, -h * .58 + r * h * .16, w * .08, h * .1);
  if (!noHandset) { c.save(); c.translate(0, -h * .78); c.rotate(Math.PI / 2); handsetHeld()(c, [0, 0], w / 150, {}); c.restore(); }
  if (ring > 0) { c.strokeStyle = `rgba(255,236,170,${.8 * Math.abs(Math.sin(ring * 20))})`; c.lineWidth = w * .03; for (const sd of [-1, 1]) for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(0, -h * .7, w * (.55 + i * .14), sd > 0 ? -.5 : Math.PI - .7, sd > 0 ? .7 - 1 + .5 : Math.PI + .5); c.stroke(); } }
  c.restore(); }
// калькулятор (экран): центр, ширина, текст на табло
function calculator(c, P, w, text, a = 0) { const h = w * 1.4; c.save(); c.translate(P[0], P[1]); c.rotate(a); c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(-w / 2 + 12, -h / 2 + 16, w, h);
  c.fillStyle = '#3a3a42'; c.beginPath(); c.roundRect(-w / 2, -h / 2, w, h, w * .06); c.fill(); c.lineWidth = 6; c.strokeStyle = INK; c.stroke();
  c.fillStyle = '#b8c8a0'; c.fillRect(-w * .42, -h * .44, w * .84, h * .2); c.strokeRect(-w * .42, -h * .44, w * .84, h * .2); txt(c, text, w * .38, -h * .34, h * .11, '#1a2410', { font: MONO, align: 'right', max: w * .8 });
  for (let r = 0; r < 4; r++) for (let i = 0; i < 4; i++) { c.fillStyle = i === 3 ? '#c86a3a' : '#e8e4da'; c.beginPath(); c.roundRect(-w * .42 + i * w * .215, -h * .18 + r * h * .155, w * .18, h * .12, 8); c.fill(); c.stroke(); }
  c.restore(); }
// смартфон-«кирпичик» (экран): центр, ширина, поворот, экран draw(c, w, h)
function slab(c, P, w, a = 0, draw = null, back = false) { const h = w * 1.95; c.save(); c.translate(P[0], P[1]); c.rotate(a); c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(-w / 2 + 10, -h / 2 + 14, w, h);
  c.fillStyle = back ? '#8a8e98' : '#141418'; c.beginPath(); c.roundRect(-w / 2, -h / 2, w, h, w * .14); c.fill(); c.lineWidth = Math.max(3, w * .03); c.strokeStyle = INK; c.stroke();
  if (back) { c.fillStyle = '#2a2a30'; c.beginPath(); c.roundRect(-w * .38, -h * .44, w * .3, w * .3, w * .06); c.fill(); c.fillStyle = '#5a6a8a'; c.beginPath(); c.arc(-w * .23, -h * .44 + w * .15, w * .08, 0, 7); c.fill(); }
  else { c.save(); c.beginPath(); c.roundRect(-w * .44, -h * .45, w * .88, h * .9, w * .08); c.clip(); c.translate(-w * .44, -h * .45); if (draw) draw(c, w * .88, h * .9); else { c.fillStyle = '#1a2440'; c.fillRect(0, 0, w, h); } c.restore(); }
  c.restore(); }
const homeScreen = (x, w, h) => { const g = x.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#2a6ac8'); g.addColorStop(1, '#0c2a5a'); x.fillStyle = g; x.fillRect(0, 0, w, h);
  for (let i = 0; i < 16; i++) { x.fillStyle = ['#5ac85a', '#e8c04a', '#e85a4a', '#4aa8e8'][i % 4]; x.beginPath(); x.roundRect(w * (.08 + (i % 4) * .23), h * (.06 + Math.floor(i / 4) * .14), w * .16, w * .16, w * .04); x.fill(); } };

export const SHOTS = {
  // #58 СРЕДНИЙ Джобс у телефона (Apple, ночь): на «calls» набирает номер и подносит трубку к уху; подпись — ядро
  "2|Steve Jobs calls Intel's CEO,": x => { const { t } = x, tc = W_(x, 'calls', .6);
    const v = drift({ cx: 960, cy: 450, k: 1.75 }, x, 20, 0, .06), tap = i => [AP_PHONE[0] + (i % 3 - 1) * 10, AP_PHONE[1] - 26 + 4 * Math.abs(Math.sin((t - tc) * 18))];
    const up = t > tc + .55, R = t < tc - .3 ? { k: 1, to: [1070, 594] } : t < tc + .5 ? { k: 1, to: tap(Math.floor((t - tc) * 8)) } : { k: 1, to: [1070, 594] };
    const L = up ? A.hand(t, [[tc + .55, [AP_PHONE[0] + 40, AP_PHONE[1] - 30]], [tc + .9, earOf(JB_SEAT, -1)]]) : { k: 1, to: [890, 594] };
    scene(x, AP.L, v, { cast: [jobsDesk({ keys: [[0, 'calm'], [tc + .9, 'smile']], look: up ? [.1, 0] : [-.5, .5], R, L, heldL: up ? handsetHeld() : null })],
      items: [{ y: 830, draw: c => deskPhone(c, toS(v, AP_PHONE), 130 * v.k / 1.75 * 1.2, 0, up) }],
      over: (c, r) => armsOver(c, r[0], { heldL: up ? handsetHeld() : null }) }); },

  // #59 СРЕДНИЙ Отеллини берёт трубку: аппарат звонит; на «Otellini» он хватает трубку к уху; подпись — ядро
  '2|Paul Otellini.': x => { const { t } = x, to = W_(x, 'Otellini', .2), PH = [1130, 572];
    const v = drift({ cx: 1040, cy: 480, k: 1.9 }, x, -30, 0, .05), got = t > to + .1;
    const L = A.hand(t, [[0, [885, 592]], [to - .05, [885, 592]], [to + .1, [PH[0] - 20, PH[1] - 10]], [to + .45, earOf(OT_SEAT, 1)]]);
    scene(x, CEO.L, v, { cast: [otDesk({ keys: [[0, 'calm'], [to + .1, 'surprised'], [to + .5, 'smile']], look: got ? [.1, .05] : [.6, .4], R: got ? L : { k: 1, to: [1055, 592] } })],
      items: [{ y: 830, draw: c => deskPhone(c, toS(v, [PH[0], PH[1] + 20]), 130 * v.k / 1.9 * 1.15, got ? 0 : (t + .01), got) }],
      over: (c, r) => { armsOver(c, r[0], { heldR: got ? handsetHeld() : null }); ceoEvening(c, v); } }); },

  // #60 ВСТАВКА прототип под тканью на столе Apple: на «secret» рука Джобса бьёт штамп «TOP SECRET» по папке рядом
  '2|Apple is building a secret phone.': x => { const { t } = x, ts = W_(x, 'secret', .94);
    const v = drift({ cx: 980, cy: 560, k: 3.4 }, x, -14, 0, .05);
    scene(x, AP.L, v, { blur: 3, over: c => { const z = 1 + .04 * ez(t, 0, x.d); c.save(); c.translate(W / 2, H / 2 + 80); c.scale(z, z);
      c.fillStyle = 'rgba(0,0,0,.4)'; c.beginPath(); c.ellipse(-260, 230, 300, 50, 0, 0, 7); c.fill();
      c.fillStyle = '#6a2a2a'; c.beginPath(); c.moveTo(-480, 220); c.quadraticCurveTo(-420, -110, -260, -150); c.quadraticCurveTo(-100, -110, -40, 220); c.closePath(); c.fill(); c.lineWidth = 7; c.strokeStyle = INK; c.stroke();
      c.strokeStyle = 'rgba(255,190,170,.3)'; c.lineWidth = 6; c.beginPath(); c.moveTo(-360, -60); c.quadraticCurveTo(-340, 80, -380, 200); c.stroke();
      paper(c, 80, -90, 430, 300, (q, w, h) => { q.fillStyle = '#c8a050'; q.fillRect(0, 0, w, h); q.fillStyle = '#f4ecd8'; q.fillRect(w * .1, h * .12, w * .8, h * .76); txt(q, 'PROJECT PURPLE', w / 2, h * .3, h * .1, INK); }, -.05, '#c8a050');
      c.restore(); stampStrike(c, t, { C: C.JOBS, at: [W / 2 + 300, H / 2 + 140], t0: ts, k: 3, side: 1, w: 380, a: -.12, text: 'TOP SECRET' }); } }); },

  // #61 СВЕРХКРУПНО плата прототипа: на «chip» пустое гнездо подсвечивается «CHIP ?»
  '2|It needs a chip.': x => { const { ctx, t } = x, tc = W_(x, 'chip', .4), u = ez(t, tc - .05, .2);
    const z = 1 + .05 * ez(t, 0, x.d) + (x.cam.z - 1) * .4; ctx.save(); ctx.translate(W / 2, H / 2); ctx.scale(z, z); ctx.translate(-W / 2, -H / 2);
    ctx.fillStyle = '#1e5a2a'; ctx.fillRect(-40, -40, W + 80, H + 80); ctx.strokeStyle = '#c9a54a'; ctx.lineWidth = 6;
    for (let i = 0; i < 26; i++) { const y = 60 + i * 40, x0 = (i * 97) % 600; ctx.beginPath(); ctx.moveTo(x0 - 100, y); ctx.lineTo(x0 + 300, y); ctx.lineTo(x0 + 340, y + 30); ctx.lineTo(W + 60, y + 30); ctx.stroke(); }
    for (const [x0, y0, w0, h0] of [[180, 160, 260, 180], [1460, 200, 300, 140], [240, 760, 200, 200], [1500, 720, 240, 220]]) { ctx.fillStyle = '#1a1a20'; ctx.fillRect(x0, y0, w0, h0); ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.strokeRect(x0, y0, w0, h0); }
    const S = [W / 2, H / 2]; ctx.fillStyle = '#0c2a14'; ctx.fillRect(S[0] - 230, S[1] - 230, 460, 460); ctx.strokeStyle = `rgba(255,226,122,${.5 + .5 * u})`; ctx.lineWidth = 10; ctx.setLineDash([30, 18]); ctx.strokeRect(S[0] - 230, S[1] - 230, 460, 460); ctx.setLineDash([]);
    if (u > 0) { glowSpot(ctx, S[0], S[1], 520, '255,226,122', .5 * u); bigNum(ctx, 'CHIP ?', S[0], S[1], 150, u, '#ffe27a'); }
    ctx.restore(); },

  // #62 КРУПНО Отеллини с трубкой: поднимает бровь (question)
  '2|Would Intel make it?': x => { const { t } = x;
    const v = drift({ cx: 975, cy: 440, k: 2.9 }, x, 0, 4, .05);
    scene(x, CEO.L, v, { cast: [otDesk({ keys: [[0, 'calm'], [.35, 'question']], look: [.25, -.05], tilt: .08 * ez(t, .35, .3), R: { k: 1, to: earOf(OT_SEAT, 1) } })],
      over: (c, r) => { armsOver(c, r[0], { heldR: handsetHeld(), L: true }); ceoEvening(c, v); } }); },

  // #63 ВСТАВКА калькулятор: рука Отеллини считает; на «math» на табло бегут «$ − $$ = ?»
  '2|Otellini does the math.': x => { const { t } = x, tm = W_(x, 'math', .78);
    const v = drift({ cx: 1000, cy: 590, k: 3.6 }, x, 12, 0, .05), seq = ['0', '$', '$ −', '$ − $$', '$ − $$ =', '$ − $$ = ?'], i = t < tm - .3 ? 0 : Math.min(5, 1 + Math.floor((t - tm + .3) / .12));
    scene(x, CEO.L, v, { blur: 3, over: c => { ceoEvening(c, v); const P = [W / 2 - 60, H / 2 + 60]; calculator(c, P, 520, seq[i], -.06);
      const key = [P[0] - 120 + (i % 4) * 110, P[1] + 40 + (i % 3) * 110], press = Math.abs(Math.sin(t * 16));
      A.insertArm(c, { C: C.OT, sh: [W * .86, H + 160], hand: [key[0] + 60, key[1] + 50 - 22 * press], k: 3.2, grip: 'point', side: -1, a: Math.PI + .9 });
      if (i === 5) glowSpot(c, P[0], P[1] - 280, 300, '255,226,122', .3); } }); },

  // #66 СРЕДНИЙ Отеллини в трубку: откидывается в кресле (smug)
  '2|OTELLINI: How many phones could you possibly sell?': x => { const { t } = x, back = ez(t, .1, .7);
    const v = drift({ cx: 975, cy: 470, k: 2.1 }, x, 0, 0, .06);
    scene(x, CEO.L, v, { cast: [otDesk({ keys: [[0, 'calm'], [.4, 'smug']], look: [.2, -.1], lean: -.07 * back, tilt: -.06 * back, R: { k: 1, to: earOf(OT_SEAT, 1) }, L: A.hand(t, [[0, [885, 592]], [.8, [885, 592]], [1.2, [905, 520]]]) })],
      over: (c, r) => { armsOver(c, r[0], { heldR: handsetHeld() }); ceoEvening(c, v); } }); },

  // #67 КРУПНО Джобс: поправляет очки (calm)
  '2|JOBS: Trust me.': x => { const { t } = x, hd = [JB_SEAT.at[0] + 30 * JB_SEAT.fs, JB_SEAT.at[1] - 440 * JB_SEAT.fs];
    const v = drift({ cx: 985, cy: 400, k: 3 }, x, 0, 0, .05);
    scene(x, AP.L, v, { cast: [jobsDesk({ keys: [[0, 'calm']], look: [0, 0], L: { k: 1, to: earOf(JB_SEAT, -1) }, R: A.hand(t, [[0, [1070, 594]], [.12, hd], [.45, hd], [.68, [1070, 594]]]) })],
      over: (c, r) => armsOver(c, r[0], { heldL: handsetHeld() }) }); },

  // #68 СВЕРХКРУПНО штамп на листе «APPLE — PHONE CHIP»: на «passes» — «NO, THANKS»
  '2|Intel passes.': x => { const { t } = x, tp = W_(x, 'passes', .3);
    const v = drift({ cx: 1000, cy: 590, k: 4.2 }, x, 0, 0, .04);
    scene(x, CEO.L, v, { blur: 3, over: c => { ceoEvening(c, v); paper(c, W / 2 - 330, H / 2 - 300, 660, 560, (q, w, h) => { txt(q, 'APPLE — PHONE CHIP', w / 2, h * .14, h * .08, INK); q.fillStyle = 'rgba(40,40,50,.3)'; for (let i = 0; i < 7; i++) q.fillRect(w * .1, h * (.3 + i * .08), w * (i % 3 === 2 ? .5 : .8), 6); }, -.04);
      stampStrike(c, t, { C: C.OT, at: [W / 2 + 10, H / 2 + 40], t0: tp, k: 3.3, side: 1, w: 470, a: -.1, from: [W / 2 + 260, H / 2 - 240] }); } }); },

  // #74 ВСТАВКА чип на ладони Отеллини: на «chips» на чипе проступает «INTEL CHIP · 2006»
  "2|To be fair, Intel's chips back then": x => { const { t } = x, tc = W_(x, 'chips', 1.1);
    const v = drift({ cx: 1000, cy: 560, k: 3.2 }, x, 0, 0, .05), up = ez(t, 0, .6);
    scene(x, CEO.L, v, { blur: 6, over: c => { ceoEvening(c, v); const hp = [W / 2 - 40, lerp(H * .9, H * .66, up)];
      A.insertArm(c, { C: C.OT, sh: [W * .2, H + 500], hand: hp, k: 5, grip: 'open', side: 1, a: -Math.PI / 2 - .3 });
      const P = [hp[0] + 40, hp[1] - 120]; c.save(); c.translate(P[0], P[1]); c.rotate(-.08); c.fillStyle = '#2a6a30'; c.fillRect(-170, -170, 340, 340); c.lineWidth = 6; c.strokeStyle = INK; c.strokeRect(-170, -170, 340, 340);
      c.fillStyle = '#c8ccd4'; c.fillRect(-120, -120, 240, 240); c.strokeRect(-120, -120, 240, 240); const k2 = ez(t, tc - .05, .3); c.globalAlpha = k2; txt(c, 'INTEL CHIP', 0, -26, 40, BLUE); txt(c, '2006', 0, 30, 46, INK); c.restore(); } }); },

  // #75 ВСТАВКА телефон и коробка пиццы на столе зрителя: на «battery» батарея 100% → 3%; на «pizza» рука уносит пиццу по куску
  '2|ate battery like a teenager eats pizza.': x => { const { t } = x, tb = W_(x, 'battery', .3), tp = W_(x, 'pizza', 1.98), tt = W_(x, 'teenager', 1.38);
    const v = drift({ cx: 950, cy: 590, k: 3 }, x, 10, 0, .05), bat = Math.round(lerp(100, 3, ez(t, tb, .6))), PZA = [W * .64, H * .6];
    scene(x, KT.L, v, { blur: 3, over: c => { c.save(); c.translate(...PZA); c.fillStyle = '#e8d8b8'; c.fillRect(-330, -230, 660, 460); c.lineWidth = 6; c.strokeStyle = INK; c.strokeRect(-330, -230, 660, 460);
      const gone = [tt, tt + .3, tt + .6, tp, tp + .2, tp + .35].filter(g => t > g + .15).length;
      for (let i = gone; i < 8; i++) { const a0 = i / 8 * Math.PI * 2; c.fillStyle = '#e8a040'; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, 200, a0, a0 + Math.PI / 4); c.closePath(); c.fill(); c.stroke();
        c.fillStyle = '#c83a2a'; c.beginPath(); c.arc(Math.cos(a0 + .4) * 120, Math.sin(a0 + .4) * 120, 20, 0, 7); c.fill(); } c.restore();
      const g = [tt, tt + .3, tt + .6, tp, tp + .2, tp + .35].find(g0 => t > g0 - .2 && t < g0 + .3);
      if (g != null) { const u = (t - g + .2) / .5, j = [tt, tt + .3, tt + .6, tp, tp + .2, tp + .35].indexOf(g), a0 = (j + .5) / 8 * Math.PI * 2, tip = [PZA[0] + Math.cos(a0) * 130, PZA[1] + Math.sin(a0) * 130];
        const hp = u < .4 ? [lerp(W + 100, tip[0], u / .4), lerp(H * .3, tip[1], u / .4)] : [lerp(tip[0], W + 200, (u - .4) / .6), lerp(tip[1], H * .2, (u - .4) / .6)];
        A.insertArm(c, { C: C.VIEW, sh: [W + 380, -60], hand: hp, k: 3, grip: u < .4 ? 'open' : 'fist', side: -1 }); }
      slab(c, [W * .24, H * .55], 260, -.12, (q, w, h) => { q.fillStyle = '#0c1420'; q.fillRect(0, 0, w, h); const col = bat < 20 ? '#ff4a3a' : '#5aff7a'; q.strokeStyle = '#e8e4da'; q.lineWidth = 6; q.strokeRect(w * .2, h * .3, w * .56, h * .2); q.fillRect(w * .76, h * .36, w * .06, h * .08);
        q.fillStyle = col; q.fillRect(w * .23, h * .32, w * .5 * bat / 100, h * .16); txt(q, bat + '%', w / 2, h * .65, h * .1, col); }); } }); },

  // #76 СРЕДНИЙ Отеллини разводит руками: на «never» пожимает плечами (calm)
  '2|Maybe it would never have worked anyway.': x => { const { t } = x, tn = W_(x, 'never', .54), u = Math.sin(Math.PI * clamp((t - tn + .15) / .9));
    const v = drift({ cx: 975, cy: 470, k: 2.1 }, x, 0, 0, .06), S = OT_SEAT;
    scene(x, CEO.L, v, { cast: [otDesk({ keys: [[0, 'calm'], [tn, 'worried'], [tn + .9, 'calm']], look: [.15 * u, -.1 * u], tilt: .08 * u, pose: { legs: [], dy: -10 * u },
      L: { k: 1, to: [lerp(885, S.at[0] - 210 * S.fs, u), lerp(592, S.at[1] - 300 * S.fs, u)] }, R: { k: 1, to: [lerp(1055, S.at[0] + 210 * S.fs, u), lerp(592, S.at[1] - 300 * S.fs, u)] } })],
      over: (c, r) => { armsOver(c, r[0]); ceoEvening(c, v); } }); },

  // #77 ВСТАВКА один телефон на столе: на «one» он падает на бок (BUT-акцент)
  "2|But Intel didn't just lose one phone.": x => { const { t } = x, to = W_(x, 'one', 1.26), u = clamp((t - to + .05) / .32);
    const v = drift({ cx: 980, cy: 560, k: 3.2 }, x, 0, 0, .05);
    scene(x, AP.L, v, { blur: 6, over: c => { const base = [W / 2 + 140, H * .82], a = lerp(0, Math.PI / 2, (u * u)) + (u >= 1 ? Math.sin((t - to - .27) * 30) * .04 * Math.max(0, 1 - (t - to - .27) * 3) : 0);
      c.save(); c.fillStyle = 'rgba(0,0,0,.4)'; c.beginPath(); c.ellipse(W / 2 + 200, H * .83, 360, 46, 0, 0, 7); c.fill(); c.translate(...base); c.rotate(a); slab(c, [-150, -290], 300, 0, homeScreen); c.restore(); } }); },

  // #79 ВСТАВКА витрина телефонов: на «copied» в витрине выстраивается ряд одинаковых чёрных прямоугольников «COPY · COPY · COPY»
  '2|Every phone after the iPhone copied it.': x => { const { t } = x, tc = W_(x, 'copied', 1.16);
    const v = drift(PC.views.counter, x, -30, 0, .05);
    scene(x, PC.L, v, { blur: 6, over: c => { c.save(); c.fillStyle = 'rgba(20,24,34,.55)'; c.fillRect(120, 300, W - 240, 620); c.strokeStyle = 'rgba(200,230,255,.6)'; c.lineWidth = 8; c.strokeRect(120, 300, W - 240, 620); c.restore();
      slab(c, [360, 600], 200, 0, homeScreen);
      for (let i = 0; i < 5; i++) { const k = clamp((t - tc - i * .1) / .15); if (k <= 0) continue; const P = [620 + i * 250, 600 + (1 - E.outBack(k)) * 80]; slab(c, P, 200, 0, homeScreen); plaque(c, P[0], 860, 190, 60, 'COPY', { size: 36, a: (i % 2 ? .05 : -.05) }); }
      c.save(); c.globalCompositeOperation = 'screen'; c.fillStyle = 'rgba(255,255,255,.08)'; c.beginPath(); c.moveTo(200, 300); c.lineTo(520, 300); c.lineTo(260, 920); c.lineTo(120, 920); c.closePath(); c.fill(); c.restore(); } }); },

  // #80 СВЕРХКРУПНО задняя крышка телефона: на «none» стикер «INTEL INSIDE» отклеивается и падает
  '2|And almost none of them had Intel inside.': x => { const { t } = x, tn = W_(x, 'none', .28), u = clamp((t - tn) / .9);
    const v = drift(PC.views.counter, x, 0, 0, .04);
    scene(x, PC.L, v, { blur: 6, over: c => { const z = 1 + .05 * ez(t, 0, x.d); c.save(); c.translate(W / 2, H / 2); c.scale(z, z); slab(c, [0, 30], 520, .05, null, true);
      const peel = clamp(u * 3), fall = clamp(u * 1.5 - .4), P = [60 + 120 * fall, 160 + 900 * fall * fall]; insideSticker(c, P, 230, 1, .1 + fall * 2.4, peel); c.restore(); } }); },

  // #81 ОБЩИЙ кухня зрителя: на «phones» по дому один за другим загораются экраны «1 · 2 · 3 · 4»
  '2|Think about how many phones are in your house': x => { const { t } = x, tp = W_(x, 'phones', .78);
    const v = drift(KT.views.wide, x, 0, -20, .08), SP = [[880, 572], [1300, 480], [1210, 590], [620, 488]];
    scene(x, KT.L, v, { over: c => SP.forEach((P, i) => { const k = clamp((t - tp - i * .16) / .12); const S = toS(v, P), w = 34 * v.k;
      c.save(); c.translate(...S); c.fillStyle = '#141418'; c.beginPath(); c.roundRect(-w / 2, -w, w, w * 2, w * .2); c.fill(); c.lineWidth = 3; c.strokeStyle = INK; c.stroke(); c.restore();
      if (k > 0) { c.save(); c.fillStyle = `rgba(150,200,255,${k})`; c.fillRect(S[0] - w * .4, S[1] - w * .85, w * .8, w * 1.7); c.restore(); glowSpot(c, S[0], S[1], 110 * v.k, '150,200,255', .45 * k); bigNum(c, String(i + 1), S[0], S[1] - 90 * v.k, 80, k / .9 + .1, '#ffe9b8'); } }) }); },

  // #83 ОБЩИЙ кабинет Отеллини: на «bigger» за окном разгорается огромный зелёный свет; Отеллини оборачивается (BUT-акцент)
  '2|And the next miss was even bigger.': x => { const { t } = x, tb = W_(x, 'bigger', 1.32), g = ez(t, tb - .25, .5);
    const v = drift({ cx: 975, cy: 470, k: 1.45 }, x, 0, -10, .08);
    const green = c => { if (g <= 0) return; const Y = toS(v, [0, 420])[1], gr = c.createLinearGradient(0, 0, 0, Y); gr.addColorStop(0, `rgba(118,200,0,${(.7 * g).toFixed(3)})`); gr.addColorStop(.6, `rgba(118,200,0,${(.35 * g).toFixed(3)})`); gr.addColorStop(1, 'rgba(118,200,0,0)');
      c.save(); c.globalCompositeOperation = 'screen'; c.fillStyle = gr; c.fillRect(0, 0, W, Y); c.restore(); };
    scene(x, CEO.L, v, {
      cast: [otDesk({ keys: [[0, 'calm'], [tb, 'surprised']], look: t > tb - .1 ? [.7, -.4] : [0, .3], turn: t > tb ? .25 * ez(t, tb, .3) : 0 })],
      over: (c, r) => { armsOver(c, r[0]); ceoEvening(c, v, 1, .3); green(c); } }); },
};

export const OVER = {};
export const FLASH = {};
export const SKIP_PROPS = skipAll(Object.keys(SHOTS));
