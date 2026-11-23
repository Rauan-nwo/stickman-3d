// film/shots/ch03.js — постановка гл. 3 «Built Around One Man» L003. Ключ плана — 'глава|начало текста' (film/keys.js), рисовальщик x => {...} (README.md).
// Рисовальщик: x = { ctx, s, t, d, T, cam, camAt, solo, API }. Время событий — только по словам (W_ с запасным значением = s.ev / s.snap), вип-пан — s.whip.t.
// Локации: L02 кабинет CEO (ceo_office.js — вставки календарь/стопки/ящик), L23 подкаст (podcast.js), L01 совет (boardroom.js), L11 биржа (trading.js),
//   L12 кухня зрителя (kitchen.js). Шаблоны (T-*) и 3D #97 — у ядра/3D-агента. Помощники здесь же экспортируются для ch04.js (один исполнитель).
// Все надписи события («…» колонки «событие») рисует постановка на вещах в кадре — плашки ядра выключены (NOPROP; нижние трети ядра остаются).
import { clamp, lerp, E } from 'engine';
import { W, H, toS, plate, camView, lerpView, glowSpot } from '../staging/kit.js';
import { W_, shake, whipU, gauss, hash01 } from './common.js';
import { person } from '../chars_L2.js';
import * as L3 from '../chars_L3.js';
import * as A from '../act.js';
import * as CEO from '../staging/ceo_office.js';
import * as PC from '../staging/podcast.js';
import * as BR from '../staging/boardroom.js';
import * as TR from '../staging/trading.js';
import * as KT from '../staging/kitchen.js';

// ---------------------------------------------------------------- общие помощники гл. 3–4 ----------------------------------------------------------------
export const NOPROP = /^(?!lower:)/;                       // плашки событий ядра не рисуются (вещи — в кадре), нижние трети ядра — да
export const INK = '#18121a';
export const pop = (t, t0, d = .28) => E.outBack(clamp((t - t0) / d));
export const ez = (t, t0, d = .35) => E.inOutCubic(clamp((t - t0) / d));
export const whipV = (x, va, vb, tw) => lerpView(camView(va, { ...x.cam, dx: 0 }, .2, .4), camView(vb, { ...x.cam, dx: 0 }, .2, .4), clamp(whipU(x.t, tw)));
export function txt(c, s, x, y, size, col = '#f4ecd8', o = {}) {
  c.save(); c.font = `${o.w || 800} ${Math.round(size)}px ${o.f || 'Bahnschrift, Arial'}`; c.fillStyle = col; c.textAlign = o.al || 'center'; c.textBaseline = 'middle';
  if (o.stroke) { c.lineWidth = o.stroke; c.strokeStyle = o.sc || INK; c.lineJoin = 'round'; c.strokeText(s, x, y, o.max); } c.fillText(s, x, y, o.max); c.restore(); }
// табличка (экран): центр x, y, размеры w×h, поворот a
export function plaque(c, x, y, w, h, s, o = {}) {
  c.save(); c.translate(x, y); c.rotate(o.a || 0); c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(-w / 2 + 5, -h / 2 + 7, w, h);
  c.beginPath(); c.roundRect(-w / 2, -h / 2, w, h, h * .12); c.fillStyle = o.bg || '#efe6d2'; c.fill(); c.lineWidth = Math.max(2, h * .06); c.strokeStyle = INK; c.stroke();
  if (o.band) { c.fillStyle = o.band; c.fillRect(-w / 2 + h * .1, -h / 2 + h * .1, w - h * .2, h * .12); }
  txt(c, s, 0, h * .04, o.size || h * .5, o.col || '#1a1418', { max: w * .88, w: o.wt || 900 }); c.restore(); }
// настольная табличка-«домик» (экран): основание на y
export function tent(c, x, y, w, s, o = {}) { const h = w * .28; c.save(); c.translate(x, y); c.rotate(o.a || 0);
  c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.ellipse(0, 2, w * .55, h * .14, 0, 0, 7); c.fill();
  c.beginPath(); c.moveTo(-w / 2, 0); c.lineTo(-w / 2 + h * .12, -h); c.lineTo(w / 2 - h * .12, -h); c.lineTo(w / 2, 0); c.closePath(); c.fillStyle = o.bg || '#e9dfc6'; c.fill(); c.lineWidth = Math.max(2, w * .012); c.strokeStyle = INK; c.stroke();
  txt(c, s, 0, -h * .5, o.size || h * .5, o.col || '#1a1418', { max: w * .86, w: 900 }); c.restore(); }
// лист бумаги (экран): верх-лево x, y; draw(c, w, h)
export function paper(c, x, y, w, h, draw, a = 0, col = '#f4efe2') { c.save(); c.translate(x + w / 2, y + h / 2); c.rotate(a); c.translate(-w / 2, -h / 2);
  c.fillStyle = 'rgba(0,0,0,.28)'; c.fillRect(6, 9, w, h); c.fillStyle = col; c.fillRect(0, 0, w, h); c.lineWidth = Math.max(1.5, w * .005); c.strokeStyle = INK; c.strokeRect(0, 0, w, h); if (draw) draw(c, w, h); c.restore(); }
export const lines = (c, w, h, y0, n, gap, col = 'rgba(40,36,50,.35)', x0 = .1) => { c.fillStyle = col; for (let i = 0; i < n; i++) c.fillRect(w * x0, y0 + i * gap, w * ((i * 37) % 3 === 2 ? .5 : .78), Math.max(2, gap * .18)); };
// часть плейта поверх героя (стол, стойка — маски, которых нет в разметке локации): poly — плейт
export function fgPlate(ctx, Lc, v, poly, blur = 0) { const a = Lc.A(); if (!a) return; ctx.save(); ctx.beginPath(); poly.forEach((q, i) => { const P = toS(v, q); i ? ctx.lineTo(P[0], P[1]) : ctx.moveTo(P[0], P[1]); }); ctx.closePath(); ctx.clip();
  plate(ctx, blur >= 6 ? a.b6 : blur ? a.b3 : a.plate, v); ctx.restore(); }
// кадр локации: o.cast — герои (person), o.items, o.back, o.over; shake от ядра
export function scene(x, Lc, v, o = {}) { const { ctx, t, T, cam, solo } = x; ctx.save(); shake(ctx, cam); const r = Lc.draw(ctx, v, t, T, { solo, person, ...o }); ctx.restore(); return r; }
// кисть: точка плейта со сдвигом от ступней героя (fig-единицы -> плейт)
export const off = (at, fs, dx, dy) => [at[0] + dx * fs, at[1] + dy * fs];
// падение вещи сверху с отскоком: 0..1 -> y
export const drop = (t, t0, y1, h = 300, d = .4) => { const u = clamp((t - t0) / d); return y1 - h * (1 - bounce(u)); };
export const bounce = u => { const n = 7.5625, d = 2.75; return u < 1 / d ? n * u * u : u < 2 / d ? n * (u -= 1.5 / d) * u + .75 : u < 2.5 / d ? n * (u -= 2.25 / d) * u + .9375 : n * (u -= 2.625 / d) * u + .984375; };
// газета (экран): фото героя + заголовок
export function newspaper(c, w, h, o = {}) { c.fillStyle = '#ece6d6'; c.fillRect(0, 0, w, h); txt(c, 'THE DAILY LEDGER', w / 2, h * .08, h * .07, INK, { f: 'Georgia, serif', w: 900, max: w * .9 }); c.fillStyle = INK; c.fillRect(w * .05, h * .13, w * .9, 3);
  if (o.head) txt(c, o.head, w / 2, h * .22, h * .11, '#14101a', { w: 900, max: w * .9, f: 'Georgia, serif' });
  const px = w * .08, py = h * .32, pw = w * .4, ph = h * .44; c.save(); c.translate(px, py); A.portrait(c, pw, ph, (cc, at, fs) => person(cc, A.V1, 0, 0, { C: C.JEN, at, fs, view: 'front', mouth: 'flat', keys: [[0, 'neutral']], blinkOff: true, sp: '' }), { head: .3 }); c.restore();
  c.lineWidth = 2; c.strokeStyle = INK; c.strokeRect(px, py, pw, ph); lines(c, w, h, h * .34, 8, h * .055, 'rgba(40,36,50,.4)', .55); lines(c, w, h, h * .8, 3, h * .05); }

// ревью 2 (#118, #137): свои весы вместо шаблона T-scale (подписи крупно, гиря слетает с чаши). a > 0 — левая чаша ниже; L/R — что лежит на чаше: f(c, x, y) (y — дно чаши)
export function scaleRig(c, a, L, R) { const P = [960, 330], hl = 560, dr = 300;
  const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#2c2e40'); g.addColorStop(1, '#15151d'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.fillStyle = '#2a1e16'; c.fillRect(0, 930, W, 150); c.save(); c.globalCompositeOperation = 'screen'; glowSpot(c, 960, 260, 760, '255,220,160', .16); c.restore();
  c.lineWidth = 6; c.strokeStyle = INK; c.fillStyle = '#c9a24a'; c.fillRect(942, P[1], 36, 950 - P[1]); c.strokeRect(942, P[1], 36, 950 - P[1]); c.beginPath(); c.roundRect(740, 940, 440, 36, 8); c.fill(); c.stroke();
  const ends = [-1, 1].map(s => [P[0] + s * hl * Math.cos(a), P[1] - s * hl * Math.sin(a)]);
  c.save(); c.translate(P[0], P[1]); c.rotate(-a); c.fillStyle = '#d8b25a'; c.beginPath(); c.roundRect(-hl - 14, -14, 2 * hl + 28, 28, 10); c.fill(); c.stroke(); c.restore();
  c.fillStyle = '#e0c070'; c.beginPath(); c.arc(P[0], P[1], 26, 0, 7); c.fill(); c.stroke();
  ends.forEach((E0, i) => { const x = E0[0], y = E0[1] + dr; c.strokeStyle = '#8a6a2a'; c.lineWidth = 4; c.beginPath(); c.moveTo(x, E0[1]); c.lineTo(x - 210, y); c.moveTo(x, E0[1]); c.lineTo(x + 210, y); c.stroke();
    c.fillStyle = '#c9a24a'; c.strokeStyle = INK; c.lineWidth = 6; c.beginPath(); c.ellipse(x, y, 230, 28, 0, 0, Math.PI); c.fill(); c.stroke(); c.beginPath(); c.moveTo(x - 230, y); c.lineTo(x + 230, y); c.stroke();
    (i ? R : L).forEach(f => f(c, x, y)); }); return ends.map(E0 => [E0[0], E0[1] + dr]); }
// гиря-слиток: низ по центру x, y; lines — подписи (1–2 строки)
export function ingot(c, x, y, w, lines2, o = {}) { const h = w * (o.hk || .55); c.save(); c.translate(x, y); c.rotate(o.a || 0); c.lineWidth = 6; c.strokeStyle = INK; c.fillStyle = o.col || '#3a4a78';
  c.beginPath(); c.moveTo(-w / 2, 0); c.lineTo(-w * .4, -h); c.lineTo(w * .4, -h); c.lineTo(w / 2, 0); c.closePath(); c.fill(); c.stroke();
  c.beginPath(); c.arc(0, -h - 18, 20, Math.PI, 0); c.lineWidth = 9; c.stroke();
  const fs = o.size || 40; lines2.forEach((s, i) => txt(c, s, 0, -h / 2 + (i - (lines2.length - 1) / 2) * fs * 1.1, fs, o.tc || '#f4ecd8', { w: 900, max: w * .8 })); c.restore(); }

// плейты локаций — заранее (ленивая загрузка kit.js: первый кадр новой локации был бы пустым)
export const preload = (...M) => { if (typeof document !== 'undefined') M.forEach(m => { try { m.L.A(); } catch (e) { /* без DOM */ } }); };
preload(CEO, PC, BR, TR, KT);
export const C = { JEN: L3.jensenB(), HOST: L3.podcastHost(), EXEC: L3.exec(), AIDE: L3.aide(), INV: L3.investor(), VIEW: L3.viewer(), CHAIR: L3.boardChair(), BM2: L3.boardMember2(),
  BG: [0, 1, 2, 3, 4].map(i => L3.boardBg(i)), TRD: L3.trader(), TRD2: L3.trader2() };

// ---------------------------------------------------------------- L02 кабинет CEO: вставки ----------------------------------------------------------------
// планер недели (экран A.V1 по 4 углам): ячейки 1:1 — зачёркиваются по очереди с ts
function planner(q, w, h, t, ts) { q.fillStyle = '#f2ecdc'; q.fillRect(0, 0, w, h); q.fillStyle = '#2a4a3a'; q.fillRect(0, 0, w, h * .13);
  txt(q, 'JENSEN — WEEK 46', w / 2, h * .066, h * .075, '#f2ecdc', { w: 900 });
  const days = ['MON', 'TUE', 'WED', 'THU', 'FRI'], cw = w / 5; q.strokeStyle = 'rgba(30,26,34,.55)'; q.lineWidth = 2;
  days.forEach((d, i) => { txt(q, d, cw * (i + .5), h * .19, h * .05, '#2a2430', { w: 800 }); q.beginPath(); q.moveTo(cw * i, h * .13); q.lineTo(cw * i, h); q.stroke(); });
  for (let r = 0; r < 6; r++) { q.beginPath(); q.moveTo(0, h * (.24 + r * .127)); q.lineTo(w, h * (.24 + r * .127)); q.stroke(); }
  return CELLS.map(([i, r], k) => { const cx = cw * (i + .5), cy = h * (.30 + r * .127), u = clamp((t - ts - k * .09) / .16);
    txt(q, '1:1', cx, cy, h * .07, '#1c2a6a', { w: 800, f: 'Segoe Script, Comic Sans MS, cursive' });
    if (u > 0) { q.strokeStyle = '#b0242a'; q.lineWidth = h * .014; q.lineCap = 'round'; q.beginPath(); q.moveTo(cx - cw * .3, cy + h * .02); q.lineTo(cx - cw * .3 + cw * .6 * u, cy - h * .02); q.stroke(); }
    return [cx, cy]; }); }
const CELLS = [[0, 1], [1, 3], [2, 0], [3, 2], [4, 4]];
const PQ = [[420, 180], [1500, 180], [1650, 960], [270, 960]];          // планер лежит на столе (экран)
// стопка листов PAY REVIEW (сверху): n — листов видно, k рост
function payStack(c, cx, cy, w, h, n, tick) { for (let i = n - 1; i >= 0; i--) { const dx = Math.sin(i * 2.3) * 9, dy = -i * 3.2;
    c.save(); c.translate(cx + dx, cy + dy); c.rotate(Math.sin(i * 1.7) * .03); c.fillStyle = 'rgba(0,0,0,.22)'; c.fillRect(-w / 2 + 6, -h / 2 + 8, w, h);
    c.fillStyle = i ? '#e8e2d2' : '#f6f1e4'; c.fillRect(-w / 2, -h / 2, w, h); c.lineWidth = 2; c.strokeStyle = INK; c.strokeRect(-w / 2, -h / 2, w, h);
    if (!i) { txt(c, 'PAY REVIEW', 0, -h * .36, h * .08, '#1a1418', { w: 900 }); c.fillStyle = INK; c.fillRect(-w * .4, -h * .29, w * .8, 3);
      ['EMPLOYEE', 'SALARY', 'OK'].forEach((s, j) => txt(c, s, -w * .3 + j * w * .3, -h * .22, h * .04, '#3a3440', { w: 800 }));
      for (let r = 0; r < 7; r++) { c.fillStyle = 'rgba(40,36,50,.4)'; c.fillRect(-w * .4, -h * .14 + r * h * .075, w * .32, 4); c.fillRect(-w * .05, -h * .14 + r * h * .075, w * .18, 4); c.strokeStyle = 'rgba(30,26,34,.6)'; c.strokeRect(w * .24, -h * .16 + r * h * .075, h * .045, h * .045); }
      if (tick) tick(c, w, h); }
    c.restore(); } }

import { member } from './lib0_2.js';
export const SHOTS = {
  // ВСТАВКА календарь: планер недели на столе Дженсена, в каждом дне «1:1»; на «one-on-ones» рука Дженсена (рукав кожанки) ручкой зачёркивает их по очереди
  "3|He didn't even hold one-on-ones.": x => { const { ctx, t, T, cam, solo } = x, te = W_(x, 'one-on-ones', .68);
    const v = camView({ cx: 1100, cy: 760, k: 3.2 }, cam, .15, .4);
    ctx.save(); shake(ctx, cam); CEO.draw(ctx, v, t, T, { solo, blur: 6, person });
    if (!solo) { let cells = []; A.quad(ctx, null, PQ, 1000, 640, (q, w, h) => { cells = planner(q, w, h, t, te - .05); });
      const map = A.homography(PQ), k = clamp((t - te + .05) / (.09 * CELLS.length + .16)), i = Math.min(CELLS.length - 1, Math.floor(k * CELLS.length)), [ci, cr] = CELLS[i], u = clamp(k * CELLS.length - i);
      const tip = map((ci + .5 - .3 + .6 * u) / 5, (.30 + cr * .127 + .02 - .04 * u) * 640 / 640), rest = map(.8, 1.05);
      const hp = t < te - .35 ? [lerp(2000, rest[0], ez(t, 0, .4)), lerp(1200, rest[1], ez(t, 0, .4))] : t < te ? [lerp(rest[0], tip[0], ez(t, te - .35, .3)), lerp(rest[1], tip[1], ez(t, te - .35, .3))] : tip;
      const pen = (c, P, s, info) => { c.save(); c.translate(P[0], P[1]); c.rotate(-2.3); c.scale(s, s); A.PROP.pen('#141018', 70)(c); c.restore(); };
      A.insertArm(ctx, { C: C.JEN, sh: [hp[0] + 420, hp[1] + 520], hand: [hp[0] + 40, hp[1] + 46], k: 3.4, held: (c, P, s) => pen(c, [P[0] - 40, P[1] - 46], s), grip: 'pinchF', cuff: '#1a1416' }); }
    ctx.restore(); },

  // ОБЩИЙ подкаст: Дженсен за столом ведущего у микрофона, ведущий на диване слушает; ON AIR горит; цитата — рот Дженсена (голос рассказчика читает его слова);
  // на «impossible» над ним плашка-цитата. Подпись LEX FRIDMAN PODCAST · MARCH 2026 — ядро (YEAR)
  '3|In his words:': x => { const { ctx, t, T, cam, solo } = x, tq = W_(x, 'I', 1.08), ti = W_(x, 'impossible', 3.6);
    const v = camView({ cx: 1000, cy: 520, k: 1.3 }, cam, .4, .5), seat = PC.L.seat('host'), g = seat.at, gest = gauss(t, ti + .1, .35);
    const desk = [[995, 672], [1010, 662], [1792, 662], [1797, 700], [1782, 955], [1015, 958], [1004, 700]];
    scene(x, PC.L, v, { cast: [
      { ...A.seated({ C: C.HOST, seat: PC.L.seat('guest').at, fs: .55, view: 'threeQuarter', facing: 1, chair: false }), sp: '', keys: [[0, 'neutral'], [ti, 'smile']], look: [.9, -.1], light: [1, -.6],
        L: { k: 1, to: [470 + 60, 790 - 120] }, R: { k: 1, to: [470 + 150, 790 - 118] } },
      { ...A.seated({ C: C.JEN, seat: g, fs: .5, view: 'threeQuarter', facing: -1, chair: false }), pose: { legs: [] }, sp: t > tq - .1 ? 'NARRATOR' : '', keys: [[0, 'neutral'], [tq, 'calm'], [ti, 'smile']], look: [-.6, 0], light: [-1, -.5],
        L: { k: 1, to: [lerp(1330, 1300, gest), lerp(668, 560, gest)] }, R: { k: 1, to: [1530, 668] } }],
      items: [{ y: 1000, draw: () => fgPlate(ctx, PC.L, v, desk) }],
      over: () => { const P = toS(v, [960, 335]); ctx.save(); ctx.globalCompositeOperation = 'screen'; glowSpot(ctx, P[0], P[1], 170 * v.k, '255,60,50', .22 + .04 * Math.sin(t * 3)); ctx.restore();
        if (t > ti) { const k = pop(t, ti), Q = toS(v, [1440, 360]); ctx.save(); ctx.translate(Q[0], Q[1]); ctx.scale(k, k); plaque(ctx, 0, 0, 760, 120, '"…BECAUSE IT\'S IMPOSSIBLE."', { bg: '#f2ead4', size: 46 });
          ctx.fillStyle = '#f2ead4'; ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(40, 58); ctx.lineTo(80, 130); ctx.lineTo(100, 58); ctx.fill(); ctx.stroke(); ctx.restore(); } } }); },

  // СВЕРХУ стол: стопка PAY REVIEW на «pay» растёт до края кадра; на «every» рука Дженсена ручкой ставит галочку
  '3|He personally reviewed the pay of every employee.': x => { const { ctx, t, T, cam, solo } = x, tp = W_(x, 'pay', 1.22), te = W_(x, 'every', 1.62);
    const v = camView({ cx: 960, cy: 540, k: 1 }, cam, .15, .35);
    ctx.save(); shake(ctx, cam);
    if (!solo) { ctx.save(); ctx.translate(W / 2, H / 2); ctx.scale(v.k, v.k); ctx.translate(-v.cx, -v.cy);
      const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#5a3a24'); g.addColorStop(1, '#3a2416'); ctx.fillStyle = g; ctx.fillRect(-200, -200, W + 400, H + 400);   // столешница сверху (дерево плейта L02)
      ctx.strokeStyle = 'rgba(20,10,6,.25)'; ctx.lineWidth = 3; for (let i = 0; i < 14; i++) { ctx.beginPath(); ctx.moveTo(-200, i * 90 + 20); ctx.bezierCurveTo(500, i * 90 + 50, 1300, i * 90 - 10, W + 200, i * 90 + 30); ctx.stroke(); }
      ctx.save(); ctx.globalCompositeOperation = 'screen'; glowSpot(ctx, 1500, 260, 520, '255,190,120', .35); ctx.restore();
      // кружка и ноутбук (как на столе плейта L02), сверху
      ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.beginPath(); ctx.ellipse(1640, 820, 95, 95, 0, 0, 7); ctx.fill(); ctx.fillStyle = '#efe6d2'; ctx.beginPath(); ctx.arc(1630, 810, 82, 0, 7); ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke(); ctx.fillStyle = '#3a2214'; ctx.beginPath(); ctx.arc(1630, 810, 62, 0, 7); ctx.fill();
      // ревью 2 #101: ноутбук (корпус + экран), не серый пустой прямоугольник
      ctx.fillStyle = '#2a2c32'; ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.beginPath(); ctx.roundRect(170, 120, 420, 290, 14); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#3a4a5e'; ctx.fillRect(196, 144, 368, 200); ctx.fillStyle = '#4a4c54'; ctx.fillRect(196, 356, 368, 36);
      // стопки PAY REVIEW вокруг: на «pay» одна за другой падают на стол
      [[300, 640], [1600, 300], [330, 960], [1280, 1000], [620, 420]].forEach(([sx, sy], i) => { const t0 = tp + .05 + i * .1; if (t < t0) return; const kk = E.outBack(clamp((t - t0) / .22));
        ctx.save(); ctx.translate(sx, sy); ctx.scale(.55 * (1.4 - .4 * kk), .55 * (1.4 - .4 * kk)); ctx.globalAlpha = clamp((t - t0) / .06); payStack(ctx, 0, 0, 560, 720, 14 + i * 4, null); ctx.restore(); });
      const n =Math.round(lerp(3, 46, ez(t, tp - .1, .5))), sc = lerp(1, 1.5, ez(t, tp - .1, .5));
      const tick = (c, w, h) => { const u = clamp((t - te) / .22); if (u <= 0) return; c.strokeStyle = '#1f7a3a'; c.lineWidth = 7; c.lineCap = 'round'; c.beginPath(); const x0 = w * .24, y0 = -h * .14;
        c.moveTo(x0, y0); if (u < .4) c.lineTo(x0 + h * .02 * u / .4, y0 + h * .03 * u / .4); else { c.lineTo(x0 + h * .02, y0 + h * .03); c.lineTo(x0 + h * .02 + h * .05 * (u - .4) / .6, y0 + h * .03 - h * .07 * (u - .4) / .6); } c.stroke(); };
      ctx.save(); ctx.translate(960, 560); ctx.scale(sc, sc); payStack(ctx, 0, 0, 560, 720, n, tick); ctx.restore();
      ctx.restore();
      // рука Дженсена с ручкой: от правого нижнего угла к клетке OK первой строки (экран; лист масштабирован sc)
      const box = [W / 2 + (560 * .24 + 12) * sc, H / 2 + 20 - 3.2 * 0 + (-720 * .14 + 14) * sc], rest = [1500, 1000];
      const hp = t < te - .4 ? [lerp(2050, rest[0], ez(t, 0, .5)), lerp(1250, rest[1], ez(t, 0, .5))] : [lerp(rest[0], box[0], ez(t, te - .4, .38)), lerp(rest[1], box[1], ez(t, te - .4, .38))];
      const wig = t > te ? [14 * Math.sin(clamp((t - te) / .22) * 3), -10 * clamp((t - te) / .22)] : [0, 0];
      A.insertArm(ctx, { C: C.JEN, sh: [hp[0] + 520, hp[1] + 560], hand: [hp[0] + 34 + wig[0], hp[1] + 40 + wig[1]], k: 3.2, grip: 'pinchF', cuff: '#1a1416',
        held: (c, P, s) => { c.save(); c.translate(P[0] - 34, P[1] - 40); c.rotate(-2.35); c.scale(s, s); A.PROP.pen('#141018', 70)(c); c.restore(); } }); }
    ctx.restore(); },

  // ВСТАВКА ящик стола: рука Дженсена берётся за ручку ящика и на «plan» выдвигает его — внутри пусто, на дне табличка PLAN B
  '3|It also meant there was no plan B.': x => { const { ctx, t, T, cam, solo } = x, tp = W_(x, 'plan', 1.3);
    const v = camView({ cx: 1180, cy: 860, k: 3.4 }, cam, .15, .4), k = ez(t, tp - .15, .45);
    ctx.save(); shake(ctx, cam); CEO.draw(ctx, v, t, T, { solo, blur: 6, person });
    if (!solo) { ctx.fillStyle = '#3a2618'; ctx.fillRect(0, 380, W, H - 380); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.strokeRect(-10, 380, W + 20, H);   // передняя стенка стола
      ctx.fillStyle = 'rgba(255,200,130,.12)'; ctx.fillRect(0, 380, W, 26);
      // ревью 2 #105: на лицевой панели ящика — табличка PLAN B (чей ящик); на «plan» ящик выдвигается глубоко — дно пустое (пыль, паутинка в углу)
      const dw = 980, dh = 230, cx = 960, y0 = 430, ex = 330 * k;                       // ящик: выдвигается к нам (вниз и шире)
      ctx.fillStyle = '#120a08'; ctx.fillRect(cx - dw / 2, y0, dw, dh);                        // проём
      const s = 1 + .22 * k, w2 = dw * s, Fy = k > 0 ? y0 + 18 + ex : y0;
      if (k > 0) { const h2 = ex;                                                              // дно ящика (видно сверху)
        ctx.fillStyle = '#6a4a30'; ctx.beginPath(); ctx.moveTo(cx - dw / 2 + 12, y0 + 18); ctx.lineTo(cx + dw / 2 - 12, y0 + 18); ctx.lineTo(cx + w2 / 2, y0 + 18 + h2); ctx.lineTo(cx - w2 / 2, y0 + 18 + h2); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.save(); ctx.clip(); ctx.fillStyle = 'rgba(220,200,170,.18)'; for (let i = 0; i < 26; i++) { ctx.beginPath(); ctx.arc(cx - dw * .45 + hash01(i) * dw * .9, y0 + 30 + hash01(i + 40) * h2, 3 + hash01(i + 7) * 5, 0, 7); ctx.fill(); }
        ctx.strokeStyle = 'rgba(235,235,240,.5)'; ctx.lineWidth = 1.5; const wc = [cx - dw / 2 + 14, y0 + 20]; for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.moveTo(wc[0], wc[1]); ctx.lineTo(wc[0] + Math.cos(i * .3) * 140 * k, wc[1] + Math.sin(i * .3) * 140 * k); ctx.stroke(); }
        for (let j = 1; j < 4; j++) { ctx.beginPath(); for (let i = 0; i < 6; i++) ctx.lineTo(wc[0] + Math.cos(i * .3) * 35 * j * k, wc[1] + Math.sin(i * .3) * 35 * j * k); ctx.stroke(); } ctx.restore(); }
      ctx.fillStyle = '#4a3020'; ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.fillRect(cx - w2 / 2, Fy, w2, dh * s); ctx.strokeRect(cx - w2 / 2, Fy, w2, dh * s);
      plaque(ctx, cx, Fy + 62 * s, 300 * s, 70 * s, 'PLAN B', { bg: '#d8ccb0', size: 46 * s });
      const hy = Fy + dh * s * .68, hx = cx;                                                 // ручка ящика
      ctx.fillStyle = '#c9a24a'; ctx.beginPath(); ctx.roundRect(hx - 120 * s, hy - 14 * s, 240 * s, 28 * s, 12 * s); ctx.fill(); ctx.lineWidth = 4; ctx.stroke();
      const hp = t < tp - .5 ? [lerp(1900, hx + 40, ez(t, .1, .55)), lerp(1250, hy + 40, ez(t, .1, .55))] : [hx + 20, hy + 6];
      A.insertArm(ctx, { C: C.JEN, sh: [hp[0] + 560, hp[1] + 520], hand: hp, k: 3.4, grip: 'fist', cuff: '#1a1416' }); }
    ctx.restore(); },

  // СРЕДНИЙ совет: EXEC у стола на «two» показывает на пустое кресло с табличкой No. 2 -> вип-пан на AIDE: на «one» поднимает табличку — под ней пусто, кресло пустое
  "3|EXEC: So who's number two?": x => { const { ctx, t, T, s } = x, tw = s.whip?.t ?? 1.0, t2 = W_(x, 'two', .48), t1 = W_(x, 'one', 1.52);
    const v = whipV(x, { cx: 860, cy: 520, k: 1.9 }, { cx: 1300, cy: 520, k: 1.9 }, tw), EA = [700, 800], AA = [1440, 800], fE = BR.fsAt(800);   // ревью 2 #106: помощник ближе к креслу — табличка в его кисти, не в воздухе
    const NP = [1335, 600], lift = ez(t, t1 - .25, .35), pt = A.hand(t, [[t2 - .35, null], [t2, [870, 560]], [tw + .4, [870, 560]], [tw + .8, null]]);
    const ah = A.hand(t, [[t1 - .5, null], [t1 - .25, [NP[0] + 10, NP[1] - 6]], [t1 + .1, [NP[0] + 30, NP[1] - 130]]]);
    scene(x, BR.L, v, { cast: [
      { C: C.EXEC, at: EA, fs: fE, view: 'threeQuarter', facing: 1, keys: [[0, 'question']], look: [.8, 0], R: pt, heldR: pt.k > .5 ? (c, P, sc) => A.handShape(c, P, 12 * sc, -.5, 'pointF') : null },
      { C: C.AIDE, at: AA, fs: fE, view: 'threeQuarter', facing: -1, keys: [[0, 'neutral'], [t1, 'smug']], look: [-.7, .3], L: ah,
        heldL: lift > .02 ? (c, P, sc) => tent(c, P[0] - 62 * v.k, P[1] + 30 * sc, 150 * v.k, 'NO. 2', { size: 22 * v.k }) : null }],
      items: [{ y: 900, draw: () => { if (lift <= .02) { const P = toS(v, NP); tent(ctx, P[0], P[1], 150 * v.k, 'NO. 2', { size: 22 * v.k }); } } }] }); },

  // КРУПНО EXEC разводит руками «And who did they deal with?» -> вип-пан на AIDE у доски: на «Guess» кивает на портрет Дженсена на доске
  '3|EXEC: And who did they deal with?': x => { const { ctx, t, s } = x, tw = s.whip?.t ?? 1.14, tg = W_(x, 'Guess', tw);
    const v = whipV(x, { cx: 1150, cy: 430, k: 2.6 }, { cx: 400, cy: 430, k: 1.9 }, tw), EA = [1150, 800], AA = [470, 800], fE = BR.fsAt(800), spread = ez(t, .1, .4) * (1 - ez(t, 1.6, .3));
    const nod = gauss(t, tg + .15, .12), pt = A.hand(t, [[tg - .1, null], [tg + .2, [300, 400]]]);
    scene(x, BR.L, v, { back: () => BR.board(ctx, v, (q, w, h) => { const pw = 150, ph = 190; q.save(); q.translate(w / 2 - pw / 2, 28); q.rotate(.02);
        A.portrait(q, pw, ph, (cc, at, fs) => person(cc, A.V1, 0, 0, { C: C.JEN, at, fs, view: 'front', mouth: 'flat', keys: [[0, 'neutral']], blinkOff: true, sp: '' }), { head: .32 });
        q.lineWidth = 6; q.strokeStyle = '#6a4a2a'; q.strokeRect(0, 0, pw, ph); q.restore(); txt(q, 'CEO', w / 2, 240, 30, INK, { w: 900 }); }),
      cast: [{ C: C.EXEC, at: EA, fs: fE, view: 'threeQuarter', facing: -1, keys: [[0, 'question']], look: [-.4, -.1],
          L: { k: spread, to: [EA[0] - 190, EA[1] - 330] }, R: { k: spread, to: [EA[0] + 190, EA[1] - 330] } },
        { C: C.AIDE, at: AA, fs: fE, view: 'threeQuarter', facing: 1, keys: [[0, 'neutral'], [tg, 'smug']], look: [t > tg ? -.6 : .5, -.1 + .5 * nod], R: { k: 0 }, L: pt,
          heldL: pt.k > .5 ? (c, P, sc) => A.handShape(c, P, 12 * sc, -2.4, 'pointF') : null }] }); },

  // СРЕДНИЙ инвестор у мониторов (подпись THOMAS FERGUSON — ядро, под ним): поворачивается от мониторов к нам на «investor»
  '3|One investor put it this way:': x => { const { ctx, t } = x, ti = W_(x, 'investor', .14), tv = A.turn(t, ti + .1, { view: 'side', facing: -1 }, { view: 'threeQuarter', facing: -1 }, 6 / 30);
    const v = camView({ cx: 1060, cy: 560, k: 1.9 }, x.cam, .3, .5), at = [1180, 905];
    scene(x, TR.L, v, { cast: [{ C: C.INV, at, fs: TR.fsAt(905), view: tv.view, facing: tv.facing, turn: tv.turn, sp: '', keys: [[0, 'stone'], [ti + .3, 'calm']], look: [-.3, -.1],
      L: { k: 1, to: [at[0] - 60, at[1] - 190] }, R: { k: 1, to: [at[0] + 70, at[1] - 185] } }] }); },

  // ОБЩИЙ стол совета (панорама вправо): во главе пустое кресло в паутине, на столе табличка CHAIR OF THE BOARD: —; на «thirty-three» подпись 33 YEARS;
  // на «chair» паук перебегает по табличке; члены совета сидят по бокам и смотрят на пустое кресло
  '3|For thirty-three years, a company worth trillions': x => { const { ctx, t } = x, t33 = W_(x, 'thirty-three', .1), tc = W_(x, 'chair', 3.42);
    const v = camView({ cx: 960, cy: 520, k: 1.75 }, x.cam, .45, .5), HEAD = [960, 470];
    const sit = (seat, i, f) => { const S = BR.L.seat(seat); return { ...A.seated({ C: C.BG[i], seat: S.at, fs: S.fs, faceTo: HEAD, chair: false }), pose: { legs: [] }, sp: '', keys: [[0, 'stone']], look: [f * .7, -.2], light: [0, -1],
      L: { k: 0 }, R: { k: 0 } }; };
    // ревью 1 #113 (S6): совет сидит в креслах плейта лицом к столу, кисти на столешнице (lib0_2.member)
    const m = (i, side, k) => member(C.BG[i % 5], side, k, { look: [side === 'L' ? .6 : -.6, -.25] });
    scene(x, BR.L, v, { cast: [m(0, 'L', 0), m(1, 'L', 1), m(2, 'L', 2), m(3, 'R', 0), m(4, 'R', 1), m(0, 'R', 2)],
      items: [{ y: 900, draw: () => { const P = toS(v, [960, 450]), r = 60 * v.k; ctx.save(); ctx.strokeStyle = 'rgba(235,235,240,.55)'; ctx.lineWidth = 1.6;   // паутина на спинке кресла
          for (let i = 0; i < 9; i++) { const a = -Math.PI + i * Math.PI / 8; ctx.beginPath(); ctx.moveTo(P[0], P[1]); ctx.lineTo(P[0] + Math.cos(a) * r, P[1] + Math.sin(a) * r * .9); ctx.stroke(); }
          for (let j = 1; j < 5; j++) { ctx.beginPath(); for (let i = 0; i < 9; i++) { const a = -Math.PI + i * Math.PI / 8, rr = r * j / 5; ctx.lineTo(P[0] + Math.cos(a) * rr, P[1] + Math.sin(a) * rr * .9); } ctx.stroke(); } ctx.restore();
          const Q = toS(v, [960, 532]); tent(ctx, Q[0], Q[1], 150 * v.k, 'CHAIR OF THE BOARD: —', { size: 15 * v.k });
          const u = clamp((t - tc) / .7), sp = [lerp(Q[0] - 90 * v.k, Q[0] + 95 * v.k, u), Q[1] - 14 * v.k - 6 * Math.abs(Math.sin(u * 20))], sr = 5 * v.k;   // паук
          if (t > tc - .4) { ctx.save(); ctx.translate(sp[0], sp[1]); ctx.fillStyle = '#0e0a0c'; ctx.strokeStyle = '#0e0a0c'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(0, 0, sr, 0, 7); ctx.fill(); ctx.beginPath(); ctx.arc(sr * 1.3, -sr * .2, sr * .6, 0, 7); ctx.fill();
            for (let k = 0; k < 4; k++) for (const sg of [-1, 1]) { const ph = Math.sin(u * 40 + k) * .3; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo((k - 1.5) * sr * .8 + ph * sr, sg * sr * 1.2); ctx.lineTo((k - 1.5) * sr * 1.1, sg * sr * 2); ctx.stroke(); } ctx.restore();
            if (u <= 0) { ctx.strokeStyle = 'rgba(235,235,240,.5)'; ctx.beginPath(); ctx.moveTo(sp[0], sp[1]); ctx.lineTo(sp[0], sp[1] - 120 * v.k); ctx.stroke(); } } } }] }); },

  // СРЕДНИЙ зритель на кухне с кружкой: на «own» машет свободной рукой; на «fund» прикладывает выписку S&P 500 FUND магнитом к холодильнику (рука доносит, лист остаётся)
  "3|VIEWER: I don't own Nvidia.": x => { const { ctx, t } = x, to = W_(x, 'own', .28), tf = W_(x, 'fund', 2.88);
    const v = camView({ cx: 1430, cy: 500, k: 1.55 }, x.cam, .35, .5), at = [1580, 990], fs = KT.fsAt(990), FR = [1745, 470];
    const wave = gauss(t, to + .25, .35), wv = Math.sin((t - to) * 16) * 22 * wave;
    const R = A.hand(t, [[tf - .75, null], [tf - .35, [1660, 600]], [tf, FR], [tf + .25, FR], [tf + .55, null]]), on = t >= tf;
    scene(x, KT.L, v, { cast: [{ C: C.VIEW, at, fs, view: 'threeQuarter', facing: -1, keys: [[0, 'smile'], [to, 'annoyed'], [1.4, 'neutral'], [tf, 'calm']], look: [t > tf - .7 && t < tf + .4 ? .9 : -.3, 0],
        L: { k: 1, to: [at[0] - 120, at[1] - 470 + 0] }, heldL: A.held(A.PROP.mug('#e8e2d4'), { abs: -Math.PI / 2 }),
        R: t < tf - .75 ? { k: wave, to: [at[0] + 150 + wv, at[1] - 690] } : R,
        heldR: !on && t > tf - .75 ? A.held(A.PROP.sheet(stmt(false), 130, 170), { a: 0, id: 'stmt' }) : null }],
      over: () => { if (on) { const P = toS(v, FR); paper(ctx, P[0] - 65 * v.k, P[1] - 85 * v.k, 130 * v.k, 170 * v.k, stmt(false), .03); ctx.fillStyle = '#c8302a'; ctx.beginPath(); ctx.arc(P[0] + 52 * v.k, P[1] - 88 * v.k, 7 * v.k, 0, 7); ctx.fill(); A.track(ctx, 'stmt', P, 'placed'); } } }); },

  // КРУПНО зритель у холодильника: на «Yes» кивает; на «own» в выписке на холодильнике загорается строка NVIDIA
  '3|VIEWER: Yes. Then you own Nvidia.': x => { const { ctx, t } = x, ty = W_(x, 'Yes', 0), to = W_(x, 'own', 1.15);
    const v = camView({ cx: 1640, cy: 400, k: 1.9 }, x.cam, .2, .45), at = [1490, 990], FR = [1745, 470], nod = gauss(t, ty + .2, .15) + gauss(t, ty + .5, .15);
    scene(x, KT.L, v, { cast: [{ C: C.VIEW, at, fs: KT.fsAt(990), view: 'threeQuarter', facing: 1, keys: [[0, 'neutral'], [to + .1, 'surprised']], look: [.7, .2 + .5 * nod], tilt: .1 * nod,
        L: { k: 1, to: [at[0] - 60, at[1] - 470] }, heldL: A.held(A.PROP.mug('#e8e2d4'), { abs: -Math.PI / 2 }) }],
      over: () => { const P = toS(v, FR), k = clamp((t - to) / .2); paper(ctx, P[0] - 65 * v.k, P[1] - 85 * v.k, 130 * v.k, 170 * v.k, stmt(k), .03); ctx.fillStyle = '#c8302a'; ctx.beginPath(); ctx.arc(P[0] + 52 * v.k, P[1] - 88 * v.k, 7 * v.k, 0, 7); ctx.fill(); } }); },

  // ВСТАВКА на столе кухни: копилка RETIREMENT стоит на одной плате; на «one» на чипе платы загорается NVIDIA
  '3|Your retirement rides on one company.': x => { const { ctx, t, T, cam, solo } = x, to = W_(x, 'one', 1.3), k = clamp((t - to) / .2);
    const v = camView({ cx: 960, cy: 590, k: 3.4 }, cam, .15, .4);
    ctx.save(); shake(ctx, cam); KT.draw(ctx, v, t, T, { solo, blur: 6, person });
    if (!solo) { const cx = 960, cy = 800; ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.beginPath(); ctx.ellipse(cx, cy + 90, 560, 70, 0, 0, 7); ctx.fill();
      ctx.save(); ctx.translate(cx, cy); ctx.transform(1, 0, -.35, .42, 0, 0); ctx.fillStyle = '#1f5a34'; ctx.fillRect(-560, -260, 1120, 520); ctx.lineWidth = 10; ctx.strokeStyle = INK; ctx.strokeRect(-560, -260, 1120, 520);
      ctx.strokeStyle = '#c8a040'; ctx.lineWidth = 6; for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.moveTo(-520, -220 + i * 55); ctx.lineTo(-200, -220 + i * 55); ctx.lineTo(-160, -170 + i * 40); ctx.stroke(); ctx.beginPath(); ctx.moveTo(520, -220 + i * 55); ctx.lineTo(200, -200 + i * 45); ctx.stroke(); }
      ctx.fillStyle = k > 0 ? `rgb(${lerp(30, 118, k)},${lerp(30, 185, k)},${lerp(34, 0, k)})` : '#1e1e22'; ctx.fillRect(-170, -170, 340, 340); ctx.lineWidth = 8; ctx.strokeStyle = INK; ctx.strokeRect(-170, -170, 340, 340); ctx.restore();
      if (k > 0) { ctx.save(); ctx.globalCompositeOperation = 'screen'; glowSpot(ctx, cx, cy, 420, '118,185,0', .5 * k); ctx.restore(); }
      txt(ctx, 'NVIDIA', cx - 330, cy + 150, 64, k > 0 ? '#f4ffe0' : '#3a3a40', { w: 900, stroke: k > 0 ? 6 : 0, sc: '#0a2a00' });
      // копилка (розовая свинка) стоит на чипе
      const px = cx + 40, py = cy - 70; ctx.save(); ctx.translate(px, py); ctx.lineWidth = 9; ctx.strokeStyle = INK; ctx.fillStyle = '#f0a0b4';
      for (const lx of [-150, -60, 70, 150]) { ctx.beginPath(); ctx.roundRect(lx - 28, 70, 56, 90, 14); ctx.fill(); ctx.stroke(); }
      ctx.beginPath(); ctx.ellipse(0, 0, 250, 170, 0, 0, 7); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.ellipse(250, 10, 50, 60, 0, 0, 7); ctx.fill(); ctx.stroke();
      ctx.fillStyle = INK; ctx.beginPath(); ctx.ellipse(240, 0, 9, 14, 0, 0, 7); ctx.ellipse(265, 0, 9, 14, 0, 0, 7); ctx.fill(); ctx.beginPath(); ctx.arc(170, -60, 12, 0, 7); ctx.fill();
      ctx.fillStyle = '#f0a0b4'; ctx.beginPath(); ctx.moveTo(130, -140); ctx.lineTo(190, -210); ctx.lineTo(200, -120); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = INK; ctx.fillRect(-70, -172, 140, 14); txt(ctx, 'RETIREMENT', -20, 30, 54, '#5a1a2a', { w: 900 }); ctx.restore(); }
    ctx.restore(); },

  // СРЕДНИЙ зритель за столом кухни: газета лежит перед ним; на «guy» тычет пальцем в фото Дженсена
  '3|VIEWER: I never picked this guy.': x => { const { ctx, t } = x, tg = W_(x, 'guy', .7);   // СРЕДНИЙ зритель за столом держит газету левой рукой перед собой; на «guy» тычет пальцем в фото Дженсена
    const v = camView({ cx: 820, cy: 460, k: 2.1 }, x.cam, .25, .45), S = KT.L.seat('seatL');
    scene(x, KT.L, v, { cast: [heldPaper(S, t, { tg, keys: [[0, 'annoyed']] })] }); },
  // ВСТАВКА пенсионная выписка на столе: на «retirement» рука опускает штамп AUTO-ENROLLED (оттиск — с касания)
  // FIX_3 (REVIEW_3 #108): своя пробковая доска вместо шаблона T-board — фото Дженсена и три покупателя в кадре с 0.3 с, никто не срезан;
  //   на «three» прикалываются булавки и натягиваются нити от Дженсена к каждому
  '3|In the first half of this year, just three direct': x => { const { ctx, t, d } = x, t3 = W_(x, 'three', 1.94), z = 1 + .05 * clamp(t / d);
    ctx.save(); shake(ctx, x.cam); ctx.translate(W / 2, H / 2); ctx.scale(z, z); ctx.translate(-W / 2, -H / 2);
    ctx.fillStyle = '#3a2618'; ctx.fillRect(-40, -40, W + 80, H + 80); ctx.fillStyle = '#9a7650'; ctx.fillRect(70, 60, W - 140, H - 120);
    for (let i = 0; i < 900; i++) { ctx.fillStyle = hash01(i * 3.1) > .5 ? 'rgba(60,36,18,.35)' : 'rgba(200,160,110,.25)'; ctx.fillRect(70 + hash01(i * 1.7) * (W - 146), 60 + hash01(i * 2.3) * (H - 126), 5, 4); }
    ctx.lineWidth = 10; ctx.strokeStyle = '#24160c'; ctx.strokeRect(70, 60, W - 140, H - 120);
    const J = [330, 470], B = [[800, 420, 'DIRECT BUYER A'], [1180, 560, 'DIRECT BUYER B'], [1560, 420, 'DIRECT BUYER C']], pinU = clamp((t - t3) / .35);
    const card = (cx, cy, w, h, a, drawIn, cap) => { ctx.save(); ctx.translate(cx, cy); ctx.rotate(a); ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(-w / 2 + 8, -h / 2 + 10, w, h); ctx.fillStyle = '#f2ede0'; ctx.fillRect(-w / 2, -h / 2, w, h);
      ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.strokeRect(-w / 2, -h / 2, w, h); ctx.save(); ctx.translate(-w / 2 + w * .08, -h / 2 + w * .08); drawIn(w * .84, h * .7); ctx.restore(); txt(ctx, cap, 0, h * .4, h * .065, '#2a2228', { max: w * .9 }); ctx.restore(); };
    // нити — под карточками, на «three»
    if (pinU > 0) { ctx.strokeStyle = '#b0242a'; ctx.lineWidth = 5; for (const [bx, by] of B) { ctx.beginPath(); ctx.moveTo(J[0] + 60, J[1] - 150); ctx.lineTo(lerp(J[0] + 60, bx, pinU), lerp(J[1] - 150, by - 170, pinU)); ctx.stroke(); } }
    card(J[0], J[1], 280, 360, -.03, (w, h) => A.portrait(ctx, w, h, (cc, at, fs) => person(cc, A.V1, 0, 0, { C: C.JEN, at, fs, view: 'front', mouth: 'flat', keys: [[0, 'neutral']], blinkOff: true, sp: '' }), { head: .32 }), 'JENSEN HUANG');
    B.forEach(([bx, by, cap], i) => { const u = E.outBack(clamp((t - .3 - i * .12) / .3)); if (u <= 0) return; ctx.save(); ctx.globalAlpha = clamp((t - .3 - i * .12) / .12); ctx.translate(bx, by); ctx.scale(u, u); ctx.translate(-bx, -by);
      card(bx, by, 300, 380, [.04, -.02, .03][i], (w, h) => { ctx.fillStyle = '#2c3448'; ctx.fillRect(0, 0, w, h); ctx.fillStyle = '#5a6a8a'; ctx.fillRect(w * .28, h * .22, w * .44, h * .78);
        ctx.fillStyle = '#e8d890'; for (let r = 0; r < 6; r++) for (let c2 = 0; c2 < 4; c2++) if (hash01(i * 50 + r * 7 + c2) > .35) ctx.fillRect(w * .32 + c2 * w * .1, h * .28 + r * h * .11, w * .06, h * .06); }, cap); ctx.restore();
      if (pinU > 0) { ctx.fillStyle = '#c8302a'; ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(bx, by - 170, 14 * E.outBack(pinU), 0, 7); ctx.fill(); ctx.stroke(); } });
    ctx.fillStyle = '#c8302a'; ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(J[0] + 60, J[1] - 150, 14, 0, 7); ctx.fill(); ctx.stroke();
    ctx.restore(); },

  // FIX_3 (REVIEW_3 #114): колесо-оргсхема рисуется здесь (тот же вид, что шаблон T-wheel), на «chips» на спицах повисают нарисованные копилки «401(k)»
  '3|And this wheel holds more than chips.': x => { const { ctx, t, d } = x, tc = W_(x, 'chips', 1.46), z = 1 + .08 * clamp(t / d);
    ctx.save(); shake(ctx, x.cam); const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#36302e'); g.addColorStop(1, '#1a1c2a'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#160e0a'; ctx.fillRect(0, H * .85, W, H * .15);
    ctx.translate(W / 2, H * .5); ctx.scale(z, z); const R = H * .4, ang = t * .05;
    ctx.save(); ctx.rotate(ang); ctx.strokeStyle = '#8a7a5a'; ctx.lineWidth = 16; ctx.beginPath(); ctx.arc(0, 0, R, 0, 6.283); ctx.stroke();
    for (let i = 0; i < 60; i++) { const a = i / 60 * 6.283, cx = Math.cos(a) * R, cy = Math.sin(a) * R; ctx.strokeStyle = 'rgba(190,175,140,.35)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(cx * .94, cy * .94); ctx.stroke();
      ctx.fillStyle = '#3a3428'; ctx.beginPath(); ctx.arc(cx, cy, 13, 0, 6.283); ctx.fill(); }
    ctx.restore();
    // копилки: висят на нитях с обода (рисунок не крутится — нить держит его вертикально)
    for (let k = 0; k < 8; k++) { const a = ang + (k + .5) / 8 * 6.283, P = [Math.cos(a) * R, Math.sin(a) * R], u = E.outBack(clamp((t - tc + .1 - k * .04) / .3)); if (u <= 0 || Math.sin(a) > .5) continue;   // нижние ушли бы за край кадра
      const hang = 70, Q = [P[0], P[1] + hang * u]; ctx.strokeStyle = '#d8c8a0'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(...P); ctx.lineTo(...Q); ctx.stroke();
      ctx.save(); ctx.translate(Q[0], Q[1] + 44 * u); ctx.scale(u, u); ctx.rotate(Math.sin(t * 3 + k) * .06);
      ctx.fillStyle = '#e8a6b6'; ctx.strokeStyle = INK; ctx.lineWidth = 4;
      for (const lx of [-34, -12, 14, 34]) { ctx.fillRect(lx - 7, 22, 14, 22); ctx.strokeRect(lx - 7, 22, 14, 22); }                     // ноги
      ctx.beginPath(); ctx.moveTo(-26, -34); ctx.lineTo(-16, -58); ctx.lineTo(-6, -36); ctx.closePath(); ctx.fill(); ctx.stroke();            // ухо
      ctx.beginPath(); ctx.ellipse(0, 0, 62, 44, 0, 0, 6.283); ctx.fill(); ctx.stroke();                                                     // тело
      ctx.beginPath(); ctx.ellipse(-62, 4, 12, 16, 0, 0, 6.283); ctx.fill(); ctx.stroke(); ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(-64, 0, 2.5, 0, 7); ctx.arc(-60, 9, 2.5, 0, 7); ctx.fill();   // пятачок
      ctx.beginPath(); ctx.arc(-38, -12, 4, 0, 7); ctx.fill(); ctx.fillRect(-14, -42, 28, 6);                                                // глаз, прорезь
      txt(ctx, '401(k)', 8, 8, 26, '#2a1418', { w: 900 }); ctx.restore(); }
    // ступица
    ctx.fillStyle = '#141018'; ctx.strokeStyle = '#d8a040'; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(0, 0, H * .125, 0, 7); ctx.fill(); ctx.stroke(); txt(ctx, 'JENSEN', 0, 4, 64, '#f1e6cc', { w: 800 });
    ctx.restore(); },

  "3|You didn't have to. You just had to save for": x => { const { ctx, t, T, cam, solo } = x, tr = W_(x, 'retirement', 2.3);
    const v = camView({ cx: 960, cy: 600, k: 3.6 }, cam, .15, .4);
    ctx.save(); shake(ctx, cam); KT.draw(ctx, v, t, T, { solo, blur: 6, person });
    if (!solo) { const Q = [[520, 230], [1400, 230], [1520, 1000], [400, 1000]];
      A.quad(ctx, null, Q, 800, 700, (q, w, h) => { q.fillStyle = '#f4efe2'; q.fillRect(0, 0, w, h); q.fillStyle = '#2a3a5a'; q.fillRect(0, 0, w, h * .12); txt(q, 'RETIREMENT ACCOUNT — STATEMENT', w / 2, h * .06, h * .045, '#f4efe2', { w: 900, max: w * .9 });
        [['401(k) PLAN', 'S&P 500 INDEX FUND'], ['CONTRIBUTION', 'AUTO · EVERY PAYCHECK'], ['BALANCE', '$10,000']].forEach(([a, b], i) => { txt(q, a, w * .08, h * (.22 + i * .09), h * .04, '#3a3440', { al: 'left', w: 800 }); txt(q, b, w * .92, h * (.22 + i * .09), h * .04, '#1a1418', { al: 'right', w: 900 }); });
        lines(q, w, h, h * .52, 5, h * .05);
        if (t >= tr) { q.save(); q.translate(w * .5, h * .78); q.rotate(-.12); q.globalAlpha = .9; q.strokeStyle = '#b0242a'; q.lineWidth = 8; q.strokeRect(-w * .36, -h * .07, w * .72, h * .14); txt(q, 'AUTO-ENROLLED', 0, 0, h * .085, '#b0242a', { w: 900 }); q.restore(); } });
      // FIX_3 (REVIEW_3 #122): штамп висит низко (не закрывает строки «S&P 500 INDEX FUND / $10,000»), рука снизу справа;
      //   после оттиска штамп с рукой уходит вниз-вправо из кадра
      const map = A.homography(Q), hit = map(.5, .78), up = 1 - ez(t, tr - .3, .3) + ez(t, tr + .18, .3), gone = ez(t, tr + .4, .5), sy = hit[1] - 110 * up + 700 * gone;
      const sx = hit[0] + 40 * up + 1100 * (1 - ez(t, tr - .85, .5)) + 900 * gone;   // ревью 2 #122: штамп приносится к «retirement», до того выписка открыта
      ctx.save(); ctx.translate(sx, sy); ctx.fillStyle = '#2a2a30'; ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.beginPath(); ctx.roundRect(-190, -40, 380, 60, 10); ctx.fill(); ctx.stroke();   // штамп: подушка, колодка, рукоять
      ctx.fillStyle = '#8a5a30'; ctx.beginPath(); ctx.roundRect(-150, -110, 300, 74, 14); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.roundRect(-40, -250, 80, 150, 30); ctx.fill(); ctx.stroke(); ctx.restore();
      A.insertArm(ctx, { C: C.VIEW, sh: [sx + 620, sy + 420], hand: [sx + 50, sy - 175], k: 3.6, grip: 'fist', cuff: '#56647c' }); }
    ctx.restore(); },

  // КРУПНО зритель за столом: на «private» в газете проступает заголовок NVIDIA CEO RESIGNS (он смотрит в неё); на «vote» бюллетень SHAREHOLDER VOTE сдувает со стола
  '3|VIEWER: So my retirement rode on his private life.': x => { const { ctx, t } = x, tp = W_(x, 'private', 1.7), tv = W_(x, 'vote', 3.84);   // КРУПНО зритель с газетой: на «private» в ней проступает заголовок NVIDIA CEO RESIGNS; на «vote» бюллетень SHAREHOLDER VOTE сдувает со стола
    const v = camView({ cx: 820, cy: 400, k: 2.3 }, x.cam, .2, .45), S = KT.L.seat('seatL'), u = clamp((t - tv + .12) / .45);   // ревью 2 #123: голова в кадре, бюллетень крупно, слёт к «vote»
    scene(x, KT.L, v, { cast: [heldPaper(S, t, { head: t > tp ? 'NVIDIA CEO RESIGNS' : '', keys: [[0, 'worried'], [tp, 'annoyed']] })],
      items: [{ y: 870, draw: () => { if (u < 1) { const P = toS(v, [lerp(1075, 1400, E.inCubic(u)), lerp(598, 470, u) - 30 * Math.sin(u * 7)]); ctx.save(); ctx.globalAlpha = 1 - clamp((u - .7) / .3); paper(ctx, P[0] - 75 * v.k, P[1] - 22 * v.k, 150 * v.k, 48 * v.k * (1 + .8 * u), (c, w, h) => txt(c, 'SHAREHOLDER VOTE', w / 2, h / 2, Math.min(h * .42, w * .085), INK, { w: 900, max: w * .9 }), u * 2.5); ctx.restore(); A.track(ctx, 'ballot', P, u > .9 ? 'gone' : 'air'); } } }] }); },

  // ревью 2 #118 (был шаблон T-scale, подпись ≈ 6 px): весы; на левой чаше три гири «499 OTHERS»; на «Nvidia» на правую чашу падает гиря NVIDIA / SEVERAL HUNDRED (крупно, 2 строки)
  '3|and several hundred of it is Nvidia.': x => { const { ctx, t, cam } = x, tn = W_(x, 'Nvidia', 1.84), u = clamp((t - tn + .12) / .25), a = lerp(.26, .14, E.outBack(clamp((t - tn - .13) / .4)));
    ctx.save(); shake(ctx, cam);
    scaleRig(ctx, a, [(c, x0, y) => { ingot(c, x0 - 110, y, 200, [''], {}); ingot(c, x0 + 110, y, 200, [''], {}); ingot(c, x0, y - 112, 260, ['499', 'OTHERS'], { size: 44, hk: .6 }); }],
      [(c, x0, y) => { if (t < tn - .12) return; const yy = y - 700 + 700 * u * u; ingot(c, x0, yy, 400, ['NVIDIA', 'SEVERAL HUNDRED'], { col: '#1f5a14', tc: '#e8ffd0', size: 40, hk: .42 }); }]);
    ctx.restore(); },
};
// зритель сидит за столом (стул seatL) и держит газету: левая кисть — за левый край у груди, газета перед корпусом; o.tg — тычок правым пальцем в фото
function heldPaper(S, t, o = {}) { const P0 = [S.at[0] + 95, S.at[1] - 175], tg = o.tg ?? -9, photo = [P0[0] + 45, P0[1] + 30];
  const R = o.tg != null ? A.hand(t, [[tg - .45, null], [tg - .12, [photo[0] + 30, photo[1] - 8]], [tg, photo], [tg + .12, [photo[0] + 6, photo[1] - 6]], [tg + .22, photo]]) : { k: 1, to: [P0[0] + 120, P0[1] + 10] };
  return { ...A.seated({ C: C.VIEW, seat: S.at, fs: S.fs, view: 'threeQuarter', facing: 1, chair: false }), pose: { legs: [] }, keys: o.keys, look: [.6, .45], light: [.5, -1],
    L: { k: 1, to: P0 }, R, after: (c, out) => { const s = out.s, w = 300 * s, h = 200 * s, X = out.hl[0] - 10 * s, Y = out.hl[1] - h * .45;
      c.save(); c.translate(X, Y); c.transform(1, -.06, 0, 1, 0, 0); c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(5, 6, w, h); c.save(); c.scale(w / 300, h / 200); newspaper(c, 300, 200, { head: o.head }); c.restore(); c.lineWidth = 2; c.strokeStyle = INK; c.strokeRect(0, 0, w, h); c.restore();
      c.fillStyle = INK; c.beginPath(); c.arc(out.hl[0], out.hl[1], 12 * s, 0, 7); c.fill(); if (R.k > .6 && o.tg != null) A.handShape(c, out.hr, 12 * s, .9, 'pointF'); A.track(c, 'paper', [X, Y], 'held'); } }; }
// выписка S&P 500 FUND: k — строка NVIDIA подсвечена
function stmt(k) { return (c, w, h) => { c.fillStyle = '#2a3a5a'; c.fillRect(0, 0, w, h * .16); txt(c, 'S&P 500 FUND', w / 2, h * .08, h * .085, '#f4efe2', { w: 900, max: w * .9 });
  ['APPLE', 'MICROSOFT', 'NVIDIA', 'AMAZON', '…'].forEach((s, i) => { const y = h * (.27 + i * .14); if (s === 'NVIDIA' && k) { c.fillStyle = `rgba(118,185,0,${.85 * k})`; c.fillRect(w * .05, y - h * .06, w * .9, h * .12); }
    txt(c, s, w * .1, y, h * .07, '#1a1418', { al: 'left', w: 800 }); }); }; }

export const OVER = {
};
export const SKIP_PROPS = Object.fromEntries(Object.keys(SHOTS).map(k => [k, NOPROP]));
