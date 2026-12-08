// film/shots/b13.js — бит 13 «Цена» (планы 195–212, 13:48.8–15:00.7). Окна, общежитие, суд, WHAT IF #3, цифры.
import { cover, BY_NAME, C3, hero, toS, glowSpot, person, clamp, lerp, E, ev, tx, u01, sm, io, P, cam, view, zoom, fall, headY, shPt, label, bigNum, text, rr, bg, camT, whipIn, reenact, scene, seatAt, standAt, desk, item, sheet, INK, TAU, W, H } from './b10_14_lib.js';
import { inWindows, fortunePhoto, hero as heroX } from '../staging/extras.js';
import { anon, ANON, camcorder, garageShade } from '../chars_L6.js';
import { reporter } from '../chars_L6x.js';
import { notebook, crt } from '../props_L6.js';
import { envelope } from '../props_L6x.js';
import { calendarLeaves, fortuneCard } from '../screens_L6x.js';
import { ytPlayer } from 'engine/templates/ytplayer.js';
import { bankScreen } from './b10.js';

const WI = 'windows3', K = n => [[0, n]];
// три окна: o.lit[i] 0..1 — окно освещено; who — кто в каких окнах
function wins(c, v, T, o = {}) { v = cover(v); const M = BY_NAME[WI], ch = C3(), lit = o.lit || [1, 1, 1];
  const who = [['chad', ch.chad, { keys: K('smile'), seed: 3, ...(o.chad || {}) }], ['steve', ch.steve, { keys: K('worried'), seed: 7, facing: -1, ...(o.steve || {}) }], ['javed', ch.javed, { keys: K('calm'), seed: 11, facing: -1, ...(o.javed || {}) }]];
  scene(c, WI, v, T, { over: () => { inWindows(c, v, T, M, who); ['chad', 'steve', 'javed'].forEach((k, i) => { const w = M.meta.wins[k], A = toS(v, w.clip[0]), B = toS(v, w.clip[2]); c.fillStyle = `rgba(16,10,20,${.75 * (1 - lit[i])})`; c.fillRect(A[0], A[1], B[0] - A[0], B[1] - A[1]); }); if (o.over) o.over(); } }); }
const boxHeld = (cc, Pt, sc) => { cc.save(); cc.translate(Pt[0], Pt[1]); cc.scale(sc, sc); rr(cc, -110, -60, 220, 150, 8, '#c8905a', INK, 6); cc.fillStyle = 'rgba(60,30,10,.4)'; cc.fillRect(-110, -10, 220, 8); cc.restore(); };
// большой лист-документ (иск) и т.п. поверх кадра
const doc = (c, T, t0, o) => { const u = E.outCubic(clamp((T - t0 + .4) / .4)); if (u <= 0) return; sheet(c, o.x ?? 1480, lerp(1400, o.y ?? 560, u), o.s ?? 1.1, { rot: .05, ...o }); };

// вип вправо внутри плейта: камера приходит из соседнего окна за 0.3 с со смазом (без полей за краем)
const wu = (s, T) => E.outCubic(clamp((T - s.start) / .3));
const wp = (c, s, T, fn) => { const b = Math.round(20 * (1 - wu(s, T))); if (b > 1) c.filter = `blur(${b}px)`; fn(); c.filter = 'none'; };
export const S = {
  195: (c, T, s) => { const e = ev(s), v = cam(s, T, zoom(view(WI, 'wide'), 1.1), view(WI, 'wide')); wins(c, v, T, { lit: [0, 1, 2].map(i => sm((T - (e - .5 + i * .4)) / .45)) }); },
  196: (c, T, s) => { const v = cam(s, T, view(WI, 'left'), zoom(view(WI, 'left'), 1.1, 0, -20)); wins(c, v, T, { chad: { keys: [[0, 'smile'], [ev(s), 'happy']] } }); bigNum(c, '$345M', T, tx(s), { y: 880, size: 160 }); },
  197: (c, T, s) => wp(c, s, T, () => { const v = zoom(cam(s, T, view(WI, 'centre'), zoom(view(WI, 'centre'), 1.06)), 1, -560 * (1 - wu(s, T))); wins(c, v, T, { steve: { keys: K('calm'), look: [-.3, 0] } }); bigNum(c, '$326M', T, tx(s), { y: 900, size: 160 }); }),
  198: (c, T, s) => wp(c, s, T, () => { const v = zoom(cam(s, T, view(WI, 'right'), zoom(view(WI, 'right'), 1.06)), 1, -600 * (1 - wu(s, T))); wins(c, v, T, { javed: { keys: K('smile'), look: [-.4, .3] } }); bigNum(c, '$64M', T, tx(s), { y: 300, size: 160 }); }),
  // 199 Карим за столом общежития, в дверях репортёр; поднимает блокнот
  199: (c, T, s) => { const DM = 'stanford_dorm', v = cam(s, T, { cx: 980, cy: 600, k: 1.15 }, { cx: 1020, cy: 610, k: 1.24 }), e = ev(s), up = sm((T - (e - .5)) / .5), ch = C3();
    scene(c, DM, v, T, { cast: [seatAt(DM, ch.javed, 'L', { facing: 1, look: [.8, 0], keys: [[0, 'calm'], [e, 'surprised']], seed: 11 }),
      standAt(DM, heroX(reporter), [1640, 1150], { facing: -1, seed: 9, keys: K('smile'), R: { k: 1, fig: [lerp(150, 170, up), lerp(-330, -600, up)] }, heldR: notebook(1) })] }); },
  // 200 Карим пожимает плечами; цитата
  200: (c, T, s) => { const DM = 'stanford_dorm', v = { cx: 640, cy: 640, k: 1.8 }, e = ev(s), sh = Math.sin(Math.PI * clamp((T - e) / .7)), ch = C3(), C = ch.javed, L = shPt(C, -1), R = shPt(C, 1);
    scene(c, DM, v, T, { cast: [seatAt(DM, C, 'L', { view: 'front', look: [0, 0], keys: [[0, 'calm'], [e, 'question']], seed: 11, pose: { legs: [], bob: -40 * sh }, L: { k: 1, fig: [L[0] - 90 - 40 * sh, L[1] + 160 - 70 * sh] }, R: { k: 1, fig: [R[0] + 90 + 40 * sh, R[1] + 160 - 70 * sh] } })] });
    label(c, '“It sounded good to me.”', T, tx(s), { y: 960 }); },
  201: (c, T, s) => { const e = ev(s); camT(c, 1 + .06 * io(P(s, T)), 960, 540, () => fortuneCard(c, T, { photo: (x, w, h) => fortunePhoto(x, w, h, T), fall: clamp((T - e + .15) / .8) })); },
  // 202 Стив в особняке оглядывается на дверь, прижимает коробку к себе
  202: (c, T, s) => { const v = cam(s, T, zoom(view(WI, 'centre'), 1.2, 0, 40), zoom(view(WI, 'centre'), 1.32, 0, 40)), e = ev(s), hug = sm((T - (e - .5)) / .5), lk = Math.sin(Math.PI * clamp((T - s.start - .6) / 2.2));
    wins(c, v, T, { steve: { keys: [[0, 'worried'], [e - .3, 'scared']], view: lk > .5 ? 'side' : 'threeQuarter', look: [-1 * lk, 0], facing: lk > .5 ? -1 : 1, L: { k: 1, fig: [lerp(-130, -100, hug), lerp(-460, -520, hug)] }, R: { k: 1, fig: [lerp(130, 100, hug), lerp(-460, -520, hug)] }, heldR: (cc, Pt, sc) => boxHeld(cc, [Pt[0] - lerp(130, 100, hug) * sc, Pt[1] + 20 * sc], sc * 1.25) } }); },
  // 203 зал суда силуэтами; документ COMPLAINT $1B
  203: (c, T, s) => { const v = cam(s, T, { cx: 960, cy: 560, k: 1.05 }, { cx: 960, cy: 580, k: 1.18 });
    scene(c, 'courtroom', v, T, { cast: [standAt('courtroom', hero(() => anon(0), 'anon0'), [800, 1000], { view: 'back', seed: 3, ...ANON }), standAt('courtroom', hero(() => anon(1), 'anon1'), [1120, 1000], { view: 'back', facing: -1, seed: 5, ...ANON })] });
    doc(c, T, ev(s), { w: 420, h: 540, head: 'COMPLAINT', big: '$1B', bigSize: 140, bigCol: '#b03c24' }); },
  204: (c, T, s) => { const e = ev(s), leaves = [2007, 2008, 2009, 2010, 2011, 2012, 2013, 2014].map((y, i) => ({ text: String(y), at: i ? lerp(s.start - .9, e, i / 7) - .35 : s.start - 2 }));
    calendarLeaves(c, T, { leaves }); label(c, '7 YEARS', T, tx(s), { y: 980, size: 70 }); },
  // 205 молоток опускается; пустой конверт; SETTLED
  205: (c, T, s) => { const v = cover(cam(s, T, { cx: 640, cy: 480, k: 1.9 }, { cx: 640, cy: 500, k: 2.0 })), a = ev(s, 0), b = ev(s, 1);
    scene(c, 'courtroom', v, T, {}); const hit = T < a ? -1.1 * sm((T - s.start) / .4) : -1.1 * (1 - sm((T - a + .25) / .25) * 0) ; const g = T < a - .2 ? -1.1 : T < a ? lerp(-1.1, 0, sm((T - a + .2) / .2)) : 0;
    c.save(); c.translate(820, 640); c.scale(1.6, 1.6); rr(c, -80, 0, 160, 40, 8, '#6a3e1e', INK, 5); c.translate(140, -20); c.rotate(g); c.fillStyle = '#5a3418'; c.lineWidth = 6; c.strokeStyle = INK; c.beginPath(); c.roundRect(-200, -14, 200, 28, 8); c.fill(); c.stroke(); c.beginPath(); c.roundRect(-250, -50, 90, 100, 14); c.fill(); c.stroke(); c.restore();
    if (T > a && T < a + .4) { c.strokeStyle = `rgba(255,230,160,${1 - (T - a) / .4})`; c.lineWidth = 6; for (let i = 0; i < 5; i++) { const an = -Math.PI * (.15 + i * .17); c.beginPath(); c.moveTo(640 + Math.cos(an) * 60, 640 + Math.sin(an) * 60); c.lineTo(640 + Math.cos(an) * 120, 640 + Math.sin(an) * 120); c.stroke(); } }
    const u = E.outCubic(clamp((T - b + .6) / .5)); if (u > 0) envelope(c, lerp(1900, 1400, u), 780, 1.4, { open: T > b }); label(c, 'SETTLED · NO MONEY, REPORTEDLY', T, tx(s), { y: 960, size: 50 }); },
  // 206 WHAT IF #3: офис в паутине; Чад рвёт бумаги сделки
  206: (c, T, s) => { const v = cam(s, T, { cx: 900, cy: 560, k: 1.2 }, { cx: 900, cy: 580, k: 1.32 }), e = ev(s), r = sm((T - e) / .35), ch = C3(), M = BY_NAME.pizza_office_web;
    scene(c, 'pizza_office_web', v, T, { cast: [standAt('pizza_office_web', ch.chad, [900, 1060], { view: 'front', fsK: 1, seed: 3, keys: [[0, 'annoyed'], [e, 'smirk']], L: { k: 1, fig: [lerp(-70, -260, r), -470 + 60 * r] }, R: { k: 1, fig: [lerp(70, 260, r), -470 + 60 * r] } })],
      over: () => { const fs = M.fsAt(1060); const tear = (sd, dy) => { const H0 = toS(v, [900 + sd * lerp(35, 220, r) * fs * 1.1, 1060 + (-470 + 60 * r + dy) * fs]); c.save(); const fd = Math.max(0, T - e - .5); c.translate(H0[0] + sd * 90 * fd, H0[1] + 900 * fd * fd); c.rotate(sd * (.3 * r + 2 * fd)); c.scale(v.k * fs * 1.4, v.k * fs * 1.4); rr(c, sd > 0 ? 0 : -90, -60, 90, 120, 4, '#fbf4e2', INK, 4); c.fillStyle = 'rgba(60,40,30,.5)'; for (let i = 0; i < 4; i++) c.fillRect(sd > 0 ? 10 : -80, -40 + i * 22, 70, 5); c.restore(); }; tear(-1, 0); tear(1, 0); } });
    reenact(c, T, 'WHAT IF #3'); },
  // 207 Чад и Стив смотрят на столбик, растущий над монитором; тилт вверх
  207: (c, T, s) => { const e = ev(s), v = cam(s, T, { cx: 900, cy: 640, k: 1.35 }, { cx: 960, cy: 380, k: 1.25 }), g = sm((T - s.start) / (e - s.start + .2)), ch = C3(), WB = 'pizza_office_web';
    scene(c, WB, v, T, { cast: [seatAt(WB, ch.chad, 'L', { at: [640, 908], facing: 1, look: [.5, -.8], keys: K('surprised'), seed: 3 }), seatAt(WB, ch.steve, 'C', { at: [1300, 908], facing: -1, look: [-.5, -.8], keys: K('wow'), seed: 7 })],
      items: [desk(v, [960, 880], (cc, x, y, k) => crt(cc, x, y, k * .9, { screen: (x2, w, h) => { x2.fillStyle = '#2a3436'; x2.fillRect(0, 0, w, h); } }))], over: () => { const B = toS(v, [960, 600]), hgt = 900 * g * v.k; c.fillStyle = '#ffc66e'; c.lineWidth = 6; c.strokeStyle = INK; c.fillRect(B[0] - 70 * v.k, B[1] - hgt, 140 * v.k, hgt); c.strokeRect(B[0] - 70 * v.k, B[1] - hgt, 140 * v.k, hgt); } });
    label(c, "~$500B · ANALYSTS' ESTIMATE", T, tx(s), { y: 150, size: 60 }); reenact(c, T, 'WHAT IF #3'); },
  // 208 счёт за трафик падает в паутину
  208: (c, T, s) => { const v = cam(s, T, view('pizza_office_web', 'web'), zoom(view('pizza_office_web', 'web'), 1.08)), e = ev(s), f = fall(T, e, .7);
    scene(c, 'pizza_office_web', v, T, {}); if (f.vis) { const p = toS(v, [lerp(600, 520, f.k), lerp(-100, 330, f.k)]); envelope(c, p[0], p[1], v.k * .7, { label: 'BANDWIDTH', air: true }); c.strokeStyle = 'rgba(240,236,230,.75)'; c.lineWidth = 3; if (!f.air || f.k > .95) for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(p[0], p[1] - 60 * v.k); c.lineTo(p[0] + Math.cos(i) * 260, p[1] - 60 * v.k + Math.sin(i) * 200); c.stroke(); } }
    reenact(c, T, 'WHAT IF #3'); },
  209: (c, T, s) => { const e = ev(s); ytPlayer(c, T, { theme: 'reenact', site: T > e ? 'GOOGLE VIDEO' : 'Video', title: 'Me at the zoo', aspect: 4 / 3, zoom: lerp(.85, 0, io(P(s, T))), video: (x, w, h) => { const im = BY_NAME.zoo.L.A()?.plate; if (im) x.drawImage(im, 0, 0, w, h); } });
    label(c, 'GOOGLE VIDEO', T, tx(s), { y: 140 }); },
  // 210 счёт рекламной выручки, удар на итоге $11B
  210: (c, T, s) => { bg(c); const e = ev(s), u = sm((T - s.start) / (e - s.start)); text(c, 'AD REVENUE', 960, 300, 56, '#c9bfaa');
    if (T < e) text(c, '$' + (u * 11).toFixed(1) + 'B', 960, 520, 170, 'rgba(255,198,110,.6)', { stroke: 10 }); else bigNum(c, '$11B', T, e, { y: 520, size: 220 }); },
  211: (c, T, s) => { const e = ev(s); calendarLeaves(c, T, { leaves: ['JAN', 'FEB', 'MAR'].map((m, i) => ({ text: m, at: lerp(s.start + .05, e - .35, i / 2) })), head: 'QUARTER' }); label(c, '$11B / QUARTER', T, tx(s), { y: 980, size: 64 }); },
  // 212 стопка $1.65B заполняется за 2 недели
  212: (c, T, s) => { bg(c); const e = ev(s), u = sm((T - s.start) / (e - s.start)); camT(c, 1 + .05 * io(P(s, T)), 960, 600, () => {
      const n = Math.floor(u * 14); for (let i = 0; i < 14; i++) { rr(c, 230 + i * 106, 140, 90, 90, 8, i < n ? '#ffc66e' : '#5a4a44', INK, 4); text(c, String(i + 1), 275 + i * 106, 187, 36, INK); }
      c.strokeStyle = '#f4ead2'; c.lineWidth = 6; c.strokeRect(760, 330, 400, 600); for (let i = 0; i < Math.floor(u * 30); i++) rr(c, 770, 900 - i * 19.6, 380, 18, 3, '#7fae6a', INK, 3); });
    label(c, '$1.65B ≈ 2 WEEKS', T, tx(s), { y: 990, size: 64 }); },
};
