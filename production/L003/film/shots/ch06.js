// film/shots/ch06.js — постановка гл. 6 «Who Can Replace a Founder?» L003 (исполнитель гл. 5–8). Ключ — 'глава|начало текста'.
// Локации: L21 Apple 1985 (apple85), L22 Apple 2011 (apple11), L23 подкаст, L01 совет Nvidia, L24 ринг, L04 Конгресс (+ Капитолий — плейт L001
// bg_washington_cold, окно на купол), L25 Овальный кабинет. Реальные люди — только то, что в сценарии; реплики — только вымышленных ролей.
import { img, ok, plate, toS, lerpView } from '../../../L002/film/staging/common.js';
import * as A85 from '../staging/apple85.js';
import * as A11 from '../staging/apple11.js';
import * as POD from '../staging/podcast.js';
import * as BRD from '../staging/boardroom.js';
import * as RNG from '../staging/ring.js';
import * as CNG from '../staging/congress.js';
import * as OVL from '../staging/oval.js';
import * as PR from '../props.js';
import { jobs85, jobs11, cook11, appleBoard, appleBg, jensenB, podcastHost, boardChair, boardMember2, boardBg, headhunter, exec, aide, lisaSu, lisaSuRobe, congress, photographer, trump } from '../chars_L3.js';
import washington from '../../../L001/assets/bg_washington_cold.png';
import { templates } from 'engine';
import { W_, EV, hash01, whipU, freezeFrame } from './common.js';
import { V, stage, S, txt, plaque, box, apple, coin, framed, string, bow, tag, clamp, lerp, E, W, H, glowSpot, A, INK, u01, flashK, person, camView, splitScene, handshakeIcon } from './lib58.js';

const C = { J85: jobs85(), J11: jobs11(), CK: cook11(), AB: appleBoard(), BG: [appleBg(0), appleBg(1), appleBg(2)], JN: jensenB(), PH: podcastHost(), BC: boardChair(), B2: boardMember2(),
  NB: [boardBg(0), boardBg(1)], HH: headhunter(0), EX: exec(), AI: aide(), SU: lisaSu(), SUR: lisaSuRobe(), CG: congress(0), PG: photographer(), TR: trump() };
const legsOff = { legs: [] };
// ревью 2 #195: Кук 2011 — серебристый пробор и прямоугольные очки; с ревью 3 рисунок в chars_L3.js (HATS.L3_cook11)
// перерисовать часть плейта поверх героя (передний край стола без своей маски): poly — точки плейта
const plateOver = (L, v, poly) => ({ y: 5000, draw: c => { const a = L.A(); if (!a) return; c.save(); c.beginPath(); poly.forEach((p, i) => { const P = toS(v, p); i ? c.lineTo(...P) : c.moveTo(...P); }); c.closePath(); c.clip(); plate(c, a.plate, v); c.restore(); } });
// лист бумаги в кадре (вставка): центр, ширина, угол, рисовальщик содержимого (w×h)
function paper(c, P, w, a, draw, h = w * 1.3) { c.save(); c.translate(...P); c.rotate(a); c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(-w / 2 + 8, -h / 2 + 10, w, h); c.fillStyle = '#f4eedf'; c.fillRect(-w / 2, -h / 2, w, h);
  c.strokeStyle = INK; c.lineWidth = 3; c.strokeRect(-w / 2, -h / 2, w, h); c.translate(-w / 2, -h / 2); draw(c, w, h); c.restore(); }
// надпись «пишется»: k 0..1 — доля написанного (клип слева направо); возвращает кончик пера (локальные координаты)
function written(c, s, x, y, size, k, col = '#1c2a6a') { c.save(); c.font = `700 ${Math.round(size)}px 'Segoe Script', 'Comic Sans MS', cursive`; c.textBaseline = 'middle'; const w = c.measureText(s).width;
  c.beginPath(); c.rect(x, y - size, w * k, size * 2); c.clip(); c.fillStyle = col; c.fillText(s, x, y); c.restore(); return [x + w * k, y + size * .2]; }
// картонная коробка в кистях: между двумя кистями (экран)
const carton = (c, hl, hr, s) => { const P = [(hl[0] + hr[0]) / 2, (hl[1] + hr[1]) / 2 + 46 * s], w = Math.max(120 * s, Math.abs(hr[0] - hl[0]) + 10 * s); box(c, P, w, 92 * s, '', { col: '#b8884e' });
  for (const q of [hl, hr]) { c.fillStyle = INK; c.beginPath(); c.arc(q[0], q[1], 12 * s, 0, 7); c.fill(); } };
let J190 = null;   // ревью 3 #190: голова Джобса на экране (для своей подписи после вип-пана)
let WASH = typeof document !== 'undefined' ? img(washington) : null, LAST189 = null;   // ревью 1 #207: плейт грузится при импорте (иначе первые кадры — чёрные)
// касса (вставка): ящик выезжает пустым (k), из него вылетает моль (m — время с открытия)
function register(c, P, s, k, m) { c.save(); c.translate(...P); c.scale(s, s); c.lineJoin = 'round'; c.lineWidth = 5; c.strokeStyle = INK;
  c.fillStyle = '#6a5a4a'; c.fillRect(-260, -260, 520, 200); c.strokeRect(-260, -260, 520, 200); c.fillStyle = '#1c2a1c'; c.fillRect(-200, -330, 400, 80); c.strokeRect(-200, -330, 400, 80);
  txt(c, '$ 0.00', 0, -290, 46, { col: '#7cff9a', font: "'Courier New', monospace" });
  for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) { c.fillStyle = '#d8d0c0'; c.beginPath(); c.roundRect(-210 + i * 110, -235 + j * 55, 90, 40, 8); c.fill(); c.stroke(); }
  const dy = 120 * k; c.fillStyle = '#4a3a2c'; c.fillRect(-280, -60 + dy * .2, 560, 70 + dy); c.strokeRect(-280, -60 + dy * .2, 560, 70 + dy);
  if (k > .1) { c.fillStyle = '#2a2018'; c.fillRect(-250, -40, 500, dy); for (let i = 1; i < 5; i++) { c.beginPath(); c.moveTo(-250 + i * 100, -40); c.lineTo(-250 + i * 100, -40 + dy); c.stroke(); } }
  c.fillStyle = '#8a7a5a'; c.fillRect(-60, 0 + dy, 120, 14); c.restore();
  if (m > 0) { const mx = P[0] + Math.sin(m * 5) * 60 * s + m * 140 * s, my = P[1] - 40 * s - m * 320 * s, f = Math.sin(m * 40); c.save(); c.translate(mx, my); c.fillStyle = '#b8a888'; c.strokeStyle = INK; c.lineWidth = 2;
    for (const sd of [-1, 1]) { c.beginPath(); c.ellipse(sd * 30 * s, 0, 36 * s, (12 + 16 * Math.abs(f)) * s, sd * .4, 0, 7); c.fill(); c.stroke(); } c.fillStyle = '#5a4a3a'; c.beginPath(); c.ellipse(0, 0, 6 * s, 14 * s, 0, 0, 7); c.fill(); c.restore(); } }
// афиша боя на ринге (L24): строки появляются (k по строкам)
function card(c, v, ks) { const P = toS(v, [965, 330]), w = 460 * v.k, h = 330 * v.k; c.save(); c.translate(...P); c.strokeStyle = '#3a2a1a'; c.lineWidth = 3 * v.k; c.beginPath(); c.moveTo(-w * .35, -h / 2); c.lineTo(-w * .2, -h); c.moveTo(w * .35, -h / 2); c.lineTo(w * .2, -h); c.stroke();
  c.fillStyle = '#f0e2c0'; c.fillRect(-w / 2, -h / 2, w, h); c.strokeStyle = INK; c.lineWidth = 4 * v.k; c.strokeRect(-w / 2, -h / 2, w, h); c.fillStyle = '#b0202a'; c.fillRect(-w / 2, -h / 2, w, h * .2);
  txt(c, "TONIGHT'S CARD", 0, -h / 2 + h * .1, h * .1, { col: '#f8f0dc', ls: .05 });
  ['KRESS', 'ENGINEERS', 'LISA SU'].forEach((s, i) => { const k = ks[i] || 0; if (k <= 0) return; const sc = lerp(1.6, 1, E.outCubic(clamp(k))); c.save(); c.translate(0, -h / 2 + h * (.36 + i * .22)); c.scale(sc, sc); c.globalAlpha = clamp(k * 2);
    txt(c, s, 0, 0, h * .14, { col: INK }); c.restore(); }); c.restore(); }
// часы на стене-плейте не трогаем; три таблички комитетов см. гл. 7

export const SHOTS = {
  '6|The first time, it nearly went broke.': x => { const { ctx, t } = x, tb = W_(x, 'broke', EV(x, 0, 1.74)), rot = E.inOutSine(u01(t, tb - .1, .55));   // ВСТАВКА яблоко на столе совета 1985 (табличка «1985»): на «broke» чернеет и сморщивается
    const v = V(x, { cx: 960, cy: 470, k: 3.4 }, .12);
    stage(x, A85.L, v, { blur: 3, items: [{ y: 800, draw: c => { const P = S(v, [930, 528]); c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.ellipse(P[0], P[1] + 34 * v.k, 52 * v.k, 9 * v.k, 0, 0, 7); c.fill();
      apple(c, [P[0], P[1] + 8 * v.k * rot], 40 * v.k, { rot }); plaque(c, S(v, [1035, 560]), 62 * v.k, '1985', { h: .34 }); } }] });
    A.track(ctx, 'apple', S(v, [930, 528]), 'lying'); },
  '6|The second time, it became one of the richest': x => { const { ctx, t } = x, tr = W_(x, 'richest', EV(x, 0, 1.98)), g = E.inOutSine(u01(t, tr - .1, .5));   // ВСТАВКА яблоко «2011» под лампой: на «richest» наливается золотом, вокруг сыплются монеты
    const v = V(x, { cx: 1120, cy: 520, k: 3.0 }, .12);
    stage(x, A11.L, v, { blur: 3, items: [{ y: 900, draw: c => { const P = S(v, [1110, 572]); glowSpot(c, P[0], P[1] - 30 * v.k, 140 * v.k, '255,220,150', .3);
      for (let i = 0; i < 14; i++) { const t0 = tr + .05 + i * .08; if (t < t0) continue; const u = t - t0, X = 1040 + 150 * hash01(i), Yl = 586 + 14 * hash01(i + 5), y = Math.min(Yl, 380 + 900 * u * u), bounce = y >= Yl ? Math.max(0, 6 * Math.sin((u - .3) * 20) * Math.exp(-(u - .3) * 6)) : 0;
        coin(c, S(v, [X, y - bounce]), 9 * v.k, { a: u * 10, sy: y >= Yl ? .35 : .9 }); }
      c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.ellipse(P[0], P[1] + 30 * v.k, 44 * v.k, 8 * v.k, 0, 0, 7); c.fill(); apple(c, P, 36 * v.k, { gold: g });
      plaque(c, S(v, [1010, 600]), 56 * v.k, '2011', { h: .34 }); } }] });
    A.track(ctx, 'apple', S(v, [1110, 572]), 'lying'); },
  "6|Apple's board strips Jobs of his duties.": x => { const { ctx, t } = x, ts = W_(x, 'strips', EV(x, 0, .58));   // ОБЩИЙ совет Apple 1985 (панорама вправо): Джобс в центре, перед ним табличка «STEVE JOBS»; на «strips» соседка по столу забирает табличку и убирает к себе
    const v = V(x, { cx: 960, cy: 500, k: 1.3 }, .4), PL0 = [1005, 518], PL1 = [1150, 515];   // ревью 3 #189: табличка ровно перед Джобсом (b2 968), её забирает сосед справа (b3, наклон глубже)
    const pk = A.hand(t, [[ts - .35, null], [ts, [PL0[0] + 40, PL0[1] - 34]], [ts + .55, [PL1[0] + 40, PL1[1] - 34]], [ts + .95, null]]), held = t >= ts && t < ts + .55;
    if (t < ts) LAST189 = null; const P = t < ts ? PL0 : held ? [pk.to[0] - 40, pk.to[1] + 16] : PL1;
    const seat = (n, Cc, f, o = {}) => ({ C: Cc, ...A85.L.seat(n), stance: f > 0 ? 'sitR' : 'sitL', view: 'threeQuarter', facing: f, keys: [[0, 'neutral']], sp: '', pose: legsOff, ...o });
    stage(x, A85.L, v, { cast: [seat('b0', C.BG[0], 1, { look: [.6, 0] }), seat('b1', C.BG[1], 1, { look: [.6, 0] }), seat('b2', C.J85, 1, { keys: [[0, 'neutral'], [ts + .2, 'worried']], look: t > ts ? [.5, .3] : [0, 0] }),
      seat('b3', C.AB, -1, { look: [-.5, .2], y: 719, pose: legsOff, lean: -.3 * pk.k, L: pk.k > 0 ? pk : undefined, after: (c, o) => { if (held) LAST189 = [o.hl[0] - 40 * v.k, o.hl[1] + 34 * v.k]; } }), seat('b4', C.BG[2], -1, { look: [-.6, 0] })],
      items: [{ y: 720, draw: c => { const Q = t < ts ? toS(v, P) : LAST189 || toS(v, P); plaque(c, Q, 210 * v.k, 'STEVE JOBS', { h: .3 }); A.track(c, 'plaque', Q, held ? 'held' : 'lying'); } }] }); },
  "6|BOARD: We're backing the professional, Steve.": x => { const { ctx, t, s, d } = x, tw = s.whip?.t ?? 2.78, tp = W_(x, 'professional', EV(x, 0, .62)), tsu = W_(x, 'Sure', tw), wu = whipU(t, tw);   // СРЕДНИЙ член совета протягивает Джобсу картонную коробку -> вип-пан со смазом на JOBS: на «Sure» он берёт коробку
    const va = V(x, { cx: 840, cy: 430, k: 1.6 }, .1, .1), vb = V(x, { cx: 1120, cy: 430, k: 1.6 }, .1, .1), v = lerpView(va, vb, clamp(wu));
    const BA = [860, 880], JA = [1110, 880], f = A85.fsAt(880), Y = 880 - 455 * f, out = E.inOutCubic(u01(t, tp - .2, .5)), take = E.inOutCubic(u01(t, tsu, .45));
    const bx = lerp(lerp(BA[0] + 60 * f, 985, out), JA[0] - 70 * f, take), hw = 62 * f;
    const R = [];
    stage(x, A85.L, v, { cast: [
      { C: C.AB, at: BA, view: 'threeQuarter', facing: 1, keys: [[0, 'calm']], look: [.6, 0], L: { k: 1, to: [bx - hw, Y] }, R: { k: 1, to: [bx + hw, Y] }, ...(take > .5 ? { L: undefined, R: undefined } : {}),
        after: (c, o) => { R[0] = o; } },
      { C: C.J85, at: JA, view: 'threeQuarter', facing: -1, keys: [[0, 'neutral'], [tsu, 'smug']], look: [-.5, .3 * (1 - take)], ...(t > tsu - .2 ? { L: { k: clamp((t - tsu + .2) / .2), to: [bx - hw, Y] }, R: { k: clamp((t - tsu + .2) / .2), to: [bx + hw, Y] } } : {}),
        after: (c, o) => { R[1] = o; if (o.head) J190 = o.head; } }],
      over: c => { const s = f * v.k; carton(c, toS(v, [bx - hw, Y]), toS(v, [bx + hw, Y]), s); } });
    A.track(ctx, 'box', toS(v, [bx, Y]), 'held'); },
  '6|Apple goes through three CEOs in twelve years,': x => { const { ctx, t } = x, t3 = W_(x, 'three', EV(x, 0, .8)), t12 = W_(x, 'twelve', EV(x, 1, 2.02));   // ОБЩИЙ пустое кресло под яблоком-логотипом: на «three» табличка «CEO» на спинке меняется трижды (кресло каждый раз поворачивается)
    const v = V(x, { cx: 968, cy: 430, k: 2.2 }, .2), sw = [t3, t3 + .4, t3 + .8].map(q => clamp((t - q) / .18));
    const n = sw.filter(k => k >= .5).length, spin = sw.reduce((a, k) => a + Math.sin(Math.PI * k) * .25, 0), cols = ['#efe6cf', '#d8e4f0', '#f0d8d0', '#e0f0d8'];
    stage(x, A85.L, v, { back: c => {},
      items: [{ y: 2000, draw: c => { const P = toS(v, [968, 420]); c.save(); c.translate(P[0], P[1]); c.scale(Math.cos(spin * 3) * .9 + .1, 1); plaque(c, [0, 0], 120 * v.k, 'CEO', { h: .32, col: cols[n] }); c.restore();
        for (let i = 0; i < n; i++) txt(c, '✕', toS(v, [930 + i * 38, 468])[0], toS(v, [0, 468])[1], 40 * v.k, { col: 'rgba(210,40,40,.92)' });
        const Pa = toS(v, [1090, 520]); c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.ellipse(Pa[0], Pa[1] + 14 * v.k, 22 * v.k, 4 * v.k, 0, 0, 7); c.fill(); apple(c, [Pa[0], Pa[1]], 16 * v.k, { rot: 0 }); } }] }); },   // ревью 1 #191: яблоко лежит на столе (не висит в небе), крестики крупнее
  '6|and nearly runs out of money.': x => { const { ctx, t } = x, tm = W_(x, 'money', EV(x, 0, 1.58)), k = E.outBack(u01(t, tm - .05, .3));   // ВСТАВКА касса 80-х: на «money» ящик выезжает пустым, из него вылетает моль
    const v = V(x, { cx: 1740, cy: 400, k: 2.4 }, .12);
    stage(x, A85.L, v, { blur: 6, over: c => { c.fillStyle = 'rgba(10,6,4,.25)'; c.fillRect(0, 0, W, H); register(c, [W * .5, H * .78], 1.7, k, t > tm + .1 ? t - tm - .1 : 0); } });
    A.track(ctx, 'drawer', [W * .5, H * .72], 'lying'); },
  '6|Jobs picks his successor himself: Tim Cook.': x => { const { ctx, t } = x, ts = W_(x, 'successor', EV(x, 0, .72)), tc = W_(x, 'Tim', 2.3), k = clamp((t - ts) / Math.max(.6, tc + .5 - ts));   // ВСТАВКА лист на столе 2011: на «successor» рука Джобса пишет «TIM COOK»; рядом связка ключей
    const v = V(x, { cx: 980, cy: 595, k: 3.2 }, .1), Pp = [W * .5, H * .56];
    stage(x, A11.L, v, { blur: 6, over: c => { c.fillStyle = 'rgba(14,8,6,.3)'; c.fillRect(0, 0, W, H);
      c.save(); c.translate(W * .8, H * .72); c.rotate(.4); c.scale(3.2, 3.2); A.PROP.keys()(c); c.restore();
      let tip = [0, 0]; paper(c, Pp, 560, -.04, (q, w, h) => { txt(q, 'APPLE INC. — SUCCESSOR', w / 2, h * .12, 26, { col: '#3a3a44' }); q.fillStyle = '#c8c0b0'; for (let i = 0; i < 4; i++) q.fillRect(w * .1, h * (.62 + i * .08), w * .8, 3);
        tip = written(q, 'TIM COOK', w * .14, h * .38, 84, k); }, 380);
      const a = -.04, lp = [Pp[0] - 280 + tip[0], Pp[1] - 190 + tip[1]], TP = [Pp[0] + (lp[0] - Pp[0]) * Math.cos(a) - (lp[1] - Pp[1]) * Math.sin(a), Pp[1] + (lp[0] - Pp[0]) * Math.sin(a) + (lp[1] - Pp[1]) * Math.cos(a)];
      const hp = [TP[0] + 40, TP[1] + 30 + 6 * Math.sin(t * 30) * (k > 0 && k < 1 ? 1 : 0)];
      A.insertArm(c, { C: C.J11, sh: [hp[0] + 380, H + 140], hand: hp, k: 4.4, cuff: '#141418', grip: 'fist', held: A.held(A.PROP.pen(), { abs: Math.PI * 1.22, scale: 1 }) }); } });
    A.track(ctx, 'pen', [W * .5, H * .5], 'held'); },
  "6|JOBS: It's yours, Tim.": x => { const { ctx, t } = x, ty = W_(x, 'yours', EV(x, 0, .18)), te = W_(x, 'everything', EV(x, 1, 2.06));   // СРЕДНИЙ Джобс и Кук: на «yours» наезд на кисти — Джобс протягивает ключи, Кук берёт (кисть к кисти); на «everything» отъезд, Кук оглядывает кабинет
    const JA = [860, 900], CA = [1110, 900], f = A11.fsAt(900), P = [985, 900 - 520 * f];   // ревью 2 #195: крупнее в момент передачи, ключи ×2.5, головы в кадре
    const pin = E.inOutCubic(u01(t, ty - .45, .4)) * (1 - E.inOutCubic(u01(t, Math.max(ty + 1.0, te - .45), .45)));
    const v = V(x, lerpView({ cx: 990, cy: 500, k: 1.35 }, { cx: 985, cy: P[1] - 70, k: 2.3 }, pin), .1, .1);
    const give = A.hand(t, [[ty - .3, null], [ty + .1, P], [ty + .7, P], [ty + 1.0, null]]), got = t > ty + .55;
    const ck = A.hand(t, [[ty, null], [ty + .3, P], [ty + .6, P], [ty + 1.1, [CA[0] - 115 * f, CA[1] - 480 * f]]]);
    const look = t > te ? [Math.sin((t - te) * 3.2) * .9, -.2] : [-.6, .3];
    stage(x, A11.L, v, { cast: [{ C: C.J11, at: JA, view: 'threeQuarter', facing: 1, keys: [[0, 'calm']], look: [.6, .3], R: give.k > 0 ? give : undefined, heldR: !got && give.k > .05 ? A.held(A.PROP.keys(), { a: .3, id: 'keys', scale: 2.5 }) : null },
      { C: C.CK, at: CA, view: 'threeQuarter', facing: -1, keys: [[0, 'neutral'], [ty + .7, 'smile']], look, L: ck.k > 0 ? ck : undefined, heldL: got ? A.held(A.PROP.keys(), { a: -.3, id: 'keys', scale: 2.5 }) : null }] }); },
  '6|In March, on a podcast,': x => { const { ctx, t } = x, tp = W_(x, 'podcast', EV(x, 1, 1.06)), on = t >= tp ? 1 : 0;   // ОБЩИЙ подкаст-студия (панорама влево): Дженсен на диване у стойки микрофона, ведущий за столом; на «podcast» загорается ON AIR
    const v = V(x, { cx: 960, cy: 560, k: 1.1 }, .4), G = POD.L.seat('guest'), Hs = POD.L.seat('host');
    stage(x, POD.L, v, { back: c => { const P = toS(v, [960, 335]);   // ревью 2 #199: вывеска «PODCAST» с первого кадра (одна вещь, не меняется); на «podcast» только вспыхивает ярче
      glowSpot(c, P[0], P[1], 200 * v.k, '255,60,50', on ? .45 * Math.max(.6, 1 - (t - tp) * 2) : .27); c.fillStyle = '#2a0608'; c.fillRect(P[0] - 96 * v.k, P[1] - 30 * v.k, 192 * v.k, 60 * v.k); txt(c, 'PODCAST', P[0], P[1], 40 * v.k, { col: '#ff5a48', glow: 'rgba(255,40,30,.9)' }); },
      cast: [{ C: C.JN, ...G, stance: 'sitR', view: 'threeQuarter', facing: 1, keys: [[0, 'smile']], look: [.6, 0], sp: '' },
        { C: C.PH, ...Hs, stance: 'sitL', view: 'threeQuarter', facing: -1, keys: [[0, 'neutral']], look: [-.7, 0], pose: legsOff, sp: '' }],
      items: [plateOver(POD.L, v, [[992, 668], [1800, 668], [1800, 980], [992, 980]]), { y: 900, draw: c => micStand(c, v, [700, 900]) }] }); },
  '6|Jensen waved off classic succession plans.': x => { const { ctx, t } = x, tw = W_(x, 'waved', EV(x, 0, .78)), tp = W_(x, 'plans', EV(x, 1, 2.36));   // КРУПНО Дженсен на диване: на «waved» отмахивается; на «plans» тыльной стороной кисти сталкивает папку «SUCCESSION PLAN» с подлокотника — она падает на пол
    // ревью 1 #200: папка лежит на подлокотнике в пределах руки; кисть доходит до её края, папка едет только после касания; папка крупнее ×1.5
    const v = V(x, { cx: 600, cy: 530, k: 1.85 }, .04, .1), G = POD.L.seat('guest'), wv = t > tw && t < tw + .7 ? Math.sin((t - tw) / .7 * Math.PI) : 0;
    const F0 = [650, 688], tc = tp - .05, sl = E.inOutCubic(u01(t, tc, .3)), fall = u01(t, tc + .3, .4), X = F0[0] + 120 * sl + 40 * fall, Y = F0[1] + 210 * E.inCubic(fall);
    const push = A.hand(t, [[tc - .4, null], [tc, [F0[0] - 105, F0[1] - 30]], [tc + .3, [F0[0] - 30, F0[1] - 30]], [tc + .7, null]]);
    stage(x, POD.L, v, { back: c => { const P = toS(v, [960, 335]); c.fillStyle = '#2a0608'; c.fillRect(P[0] - 96 * v.k, P[1] - 30 * v.k, 192 * v.k, 60 * v.k); txt(c, 'PODCAST', P[0], P[1], 40 * v.k, { col: '#ff5a48', glow: 'rgba(255,40,30,.9)' }); },
      cast: [{ C: C.JN, ...G, stance: 'sitR', view: 'threeQuarter', facing: 1, keys: [[0, 'neutral'], [tw, 'smug']], look: t > tc - .4 ? [.6, .5] : [.5, 0], sp: '',
      R: push.k > 0 ? push : { k: wv, to: [G.at[0] + 210 * G.fs + 60 * Math.sin((t - tw) * 18) * G.fs, G.at[1] - 330 * G.fs] } }],
      items: [{ y: 900, draw: c => micStand(c, v, [700, 900]) }, { y: 960, draw: c => { const a = .25 * sl + 1.3 * fall;
        const P = toS(v, [X, Y]), k = v.k * 1.5; c.save(); c.translate(...P); c.rotate(a); c.scale(1, lerp(.55, .9, fall)); c.fillStyle = '#c8a050'; c.strokeStyle = INK; c.lineWidth = 3; c.fillRect(-70 * k, -46 * k, 140 * k, 92 * k); c.strokeRect(-70 * k, -46 * k, 140 * k, 92 * k);
        txt(c, 'SUCCESSION', 0, -12 * k, 18 * k, { col: INK }); txt(c, 'PLAN', 0, 16 * k, 18 * k, { col: INK }); c.restore(); A.track(c, 'folder', P, fall > 0 && fall < 1 ? 'air' : 'lying'); } }] }); },
  "6|And the real list of candidates didn't exist.": x => { const { ctx, t } = x, te = W_(x, 'exist', EV(x, 0, 1.82)), op = E.inOutCubic(u01(t, te - .3, .4));   // ВСТАВКА папка «CANDIDATES» на столе совета: рука открывает обложку — внутри пусто
    const v = V(x, { cx: 960, cy: 600, k: 2.6 }, .1), P = [W * .5, H * .58], w = 640, h = 440;
    stage(x, BRD.L, v, { blur: 6, over: c => { c.fillStyle = 'rgba(10,6,4,.3)'; c.fillRect(0, 0, W, H); c.save(); c.translate(...P);
      c.fillStyle = 'rgba(0,0,0,.4)'; c.fillRect(-w / 2 + 12, -h / 2 + 14, w, h); c.fillStyle = '#d8b46a'; c.fillRect(-w / 2, -h / 2, w, h); c.strokeStyle = INK; c.lineWidth = 4; c.strokeRect(-w / 2, -h / 2, w, h);
      if (op > .02) { c.fillStyle = '#f2ecdc'; c.fillRect(-w / 2 + 24, -h / 2 + 24, w - 48, h - 48); c.strokeRect(-w / 2 + 24, -h / 2 + 24, w - 48, h - 48); }
      const cw = w * Math.cos(op * Math.PI); c.fillStyle = op < .5 ? '#e0bc72' : '#c8a058'; c.fillRect(-w / 2, -h / 2, cw, h); c.strokeRect(-w / 2, -h / 2, cw, h);
      if (op < .45) { c.fillStyle = '#f4ecd8'; c.fillRect(-w / 2 + 60 * Math.cos(op * Math.PI), -40, 360 * Math.cos(op * Math.PI), 80); txt(c, 'CANDIDATES', -w / 2 + 240 * Math.cos(op * Math.PI), 0, 52, { col: INK, max: 340 * Math.cos(op * Math.PI) }); }
      c.restore(); const hand = [P[0] - w / 2 + cw, P[1] + h * .3];
      A.insertArm(c, { C: C.BC, sh: [W * .3, H + 120], hand, k: 4.2, cuff: '#621a26', grip: 'pinch' }); } });
    A.track(ctx, 'folder', P, 'lying'); },
  '6|The board had to hire an outside firm to write it.': x => { const { ctx, t } = x, tf = W_(x, 'firm', EV(x, 0, 1.26));   // СРЕДНИЙ совет за столом; на «firm» справа входит человек с портфелем «SEARCH FIRM», члены совета оборачиваются
    const v = V(x, { cx: 1200, cy: 530, k: 1.4 }, .2, .25), wk = A.walk(t, { C: C.HH, path: [[1880, 885], [1430, 875]], t0: tf - .55, t1: tf + .45, fs: BRD.fsAt, view: 'side', facing: -1 });
    const r = [];
    stage(x, BRD.L, v, { cast: [{ C: C.B2, ...BRD.L.seat('R1.9'), stance: 'sitL', view: 'threeQuarter', facing: -1, keys: [[0, 'neutral'], [tf, 'worried']], look: t > tf ? [.8, 0] : [-.6, 0], sp: '' },
      { C: C.NB[0], ...BRD.L.seat('R1.55'), stance: 'sitL', view: 'threeQuarter', facing: -1, keys: [[0, 'neutral']], look: t > tf + .1 ? [.8, 0] : [-.6, 0], sp: '' },
      { C: C.BC, ...BRD.L.seat('L1.55'), stance: 'sitR', view: 'threeQuarter', facing: 1, keys: [[0, 'neutral']], look: [.7, 0], sp: '' },
      { C: C.HH, at: wk.at, fs: wk.fs, view: t < tf + .45 ? 'side' : 'threeQuarter', facing: -1, pose: wk.pose, swing: wk.swing, keys: [[0, 'smug']], look: [-.4, 0], sp: '',
        R: { k: 1, to: [wk.at[0] - 120 * wk.fs, wk.at[1] - 520 * wk.fs] }, after: (c, o) => { const P = o.hr, s = o.s; c.save(); c.translate(P[0], P[1] + 10 * s); c.fillStyle = '#3a2418'; c.strokeStyle = INK; c.lineWidth = 3 * s;   // ревью 1 #203: портфель у груди
          c.fillRect(-90 * s, 0, 180 * s, 120 * s); c.strokeRect(-90 * s, 0, 180 * s, 120 * s); c.strokeRect(-26 * s, -22 * s, 52 * s, 22 * s); c.fillStyle = '#f0e6cc'; c.fillRect(-72 * s, 36 * s, 144 * s, 46 * s); txt(c, 'SEARCH FIRM', 0, 59 * s, 22 * s, { max: 136 * s }); c.restore();
          c.fillStyle = INK; c.beginPath(); c.arc(P[0], P[1], 12 * s, 0, 7); c.fill(); A.track(c, 'briefcase', P, 'held'); } }] }); },
  "6|EXEC: So who's on it?": x => { const { ctx, t } = x, tc = W_(x, 'Colette', EV(x, 0, .87)), te = W_(x, 'engineers', EV(x, 1, 2.69)), ts = W_(x, 'Su', 4.35);   // ОБЩИЙ ринг: над ним афиша «TONIGHT'S CARD»; EXEC спрашивает, AIDE отвечает — на «Colette» встаёт «KRESS», на «engineers» — «ENGINEERS», на «Su» — «LISA SU»
    const v = V(x, { cx: 965, cy: 540, k: 1.2 }, .25, .15), EA = [600, 1010], AA = [1360, 1010], up = q => clamp((t - q + .05) / .3);
    stage(x, RNG.L, v, { back: c => card(c, v, [up(tc), up(te), up(ts)]),
      cast: [{ C: C.EX, at: EA, view: 'threeQuarter', facing: 1, keys: [[0, 'neutral']], look: t > tc ? [.4, -.5] : [.7, 0] },
        { C: C.AI, at: AA, view: 'threeQuarter', facing: -1, keys: [[0, 'neutral']], look: [-.5, -.3], R: { k: E.inOutCubic(u01(t, tc - .3, .3)), to: [AA[0] - 140 * RNG.fsAt(1010), AA[1] - 540 * RNG.fsAt(1010)] } }] }); },
  "6|EXEC: Doesn't she run AMD? The rival?": x => { const { ctx, t } = x, ta = W_(x, 'AMD', EV(x, 0, .58));   // СРЕДНИЙ Лиза Су в красном халате выходит на ринг: на «AMD» на халате проступает «AMD»
    const v = V(x, { cx: 1050, cy: 540, k: 1.9 }, .15), wk = A.walk(t, { C: C.SUR, path: [[1480, 790], [1080, 785]], t0: 0, t1: Math.max(.6, ta - .1), fs: RNG.fsAt, view: 'side', facing: -1 });
    C.SUR.spec.robeK = E.inOutCubic(u01(t, ta, .3)); const tv = A.turn(t, ta - .05, { view: 'side', facing: -1 }, { view: 'front', facing: -1 }, 6 / 30);
    stage(x, RNG.L, v, { cast: [{ C: C.SUR, at: wk.at, fs: wk.fs, view: t < ta - .05 ? 'side' : tv.view, facing: -1, pose: wk.pose, swing: wk.swing, keys: [[0, 'calm']], look: [0, 0], sp: '' }] }); },
  "6|AIDE: Yes. She's also a distant relative of": x => { const { ctx, t } = x, tr = W_(x, 'relative', EV(x, 0, 1.7));   // КРУПНО два портрета у ринга (Су и Дженсен на угловых стойках): на «relative» между ними натягивается красная нить «DISTANT RELATIVES»
    const v = V(x, { cx: 970, cy: 560, k: 1.6 }, .12), k = E.outCubic(u01(t, tr - .1, .45));
    stage(x, RNG.L, v, { blur: 3, over: c => { const L0 = [W * .28, H * .46], R0 = [W * .72, H * .46];
      framed(c, L0, 360, 430, C.SU, { label: 'LISA SU', a: -.03 }); framed(c, R0, 360, 430, C.JN, { label: 'JENSEN HUANG', a: .03 });
      string(c, [L0[0] + 170, L0[1] - 120], [R0[0] - 170, R0[1] - 120], k); if (k > .6) tag(c, [W / 2, H * .36 + 40 * (1 - k)], 240, 'DISTANT RELATIVES', { a: .04, k: (k - .6) / .4, ink: '#b0202a' }); } }); },
  '6|Whoever gets the job also inherits Washington': x => { const { ctx, t } = x, tw = W_(x, 'Washington', EV(x, 0, 1.82));   // ОБЩИЙ Капитолий в окне (подъём): на «Washington» на купол ложится красная лента-бант с биркой «TO WHOEVER»
    const rise = E.inOutSine(clamp(t / Math.max(.5, tw))), v = camView({ cx: 1290, cy: lerp(560, 440, rise), k: 2.4 }, x.cam, .1, .35), k = u01(t, tw - .05, .35);
    if (!WASH) WASH = img(washington); ctx.save(); if (!x.solo && ok(WASH)) plate(ctx, WASH, v);
    if (!x.solo && k > 0) { const D = toS(v, [1292, 400]), w = 130 * v.k; ctx.save(); ctx.strokeStyle = '#c8202a'; ctx.lineWidth = 9 * v.k / 2.4; ctx.beginPath(); ctx.moveTo(D[0] - w * k, D[1] + 10); ctx.quadraticCurveTo(D[0], D[1] - 60 * v.k / 2.4, D[0] + w * k, D[1] + 10); ctx.stroke(); ctx.restore();
      bow(ctx, [D[0], D[1] - 70 * v.k / 2.4], 130, k, 'TO WHOEVER'); }
    ctx.restore(); },
  '6|where Jensen did the talking himself.': x => { const { ctx, t } = x, tt = W_(x, 'talking', EV(x, 0, .9));   // СРЕДНИЙ зал слушаний: Дженсен жмёт руку конгрессмену; на «talking» вспышка фотографа (его фотоаппарат справа)
    const v = V(x, { cx: 1010, cy: 590, k: 1.5 }, .1, .15), JA = [870, 940], GA = [1110, 940], f = CNG.fsAt(940), P = [985, 940 - 430 * f];
    const hs = A.handshake(t, { P, t0: 0, t1: .2, t2: x.d + 1, pumps: 3, amp: 9 });
    const fl = Math.max(flashK(t, tt), flashK(t, tt + .55)), r = [];
    stage(x, CNG.L, v, { cast: [{ C: C.JN, at: JA, view: 'threeQuarter', facing: 1, keys: [[0, 'smile']], look: [.6, 0], sp: '', R: hs, after: (c, o) => { r[0] = o; } },
      { C: C.TR, at: GA, view: 'threeQuarter', facing: -1, keys: [[0, 'smile']], look: [-.6, 0], sp: '', L: hs },   // ревью 2 #208: собеседник — Трамп (рисунок #210), не второй седой в очках
      { C: C.PG, at: [1420, 905], view: 'threeQuarter', facing: -1, keys: [[0, 'neutral']], look: [-.6, 0], sp: '', R: { k: 1, to: [1380, 905 - 650 * CNG.fsAt(905)] }, L: { k: 1, to: [1340, 905 - 640 * CNG.fsAt(905)] },
        after: (c, o) => { PR.pressCamera(c, o.hr[0] - 30 * o.s, o.hr[1], o.s * 1.1, fl, -1); } }],
      over: c => { if (hs.clasp && r[0]) A.clasp(c, r[0].hr, r[0].s); } }); },
  '6|A new boss inherits the hearings, not the': x => { const { ctx, t } = x, th = W_(x, 'hearings', EV(x, 0, 1.56)), tf = W_(x, 'friendship', EV(x, 1, 2.92));   // СПЛИТ (своя отрисовка, ревью 1 #212): слева на «hearings» на стол падает коробка «HEARINGS»; справа на «friendship» рамка с рукопожатием трескается
    const fb = u01(t, th - .25, .3), by = E.inCubic(fb), bnc = t > th + .05 ? 12 * Math.exp(-(t - th) * 10) * Math.abs(Math.sin((t - th) * 24)) : 0, cr = E.outCubic(u01(t, tf, .25)), sh = t > tf && t < tf + .2 ? 5 * Math.sin((t - tf) * 90) : 0;
    splitScene(ctx, t, [{ lit: th, draw: (c, cx, y, w, h) => { const base = y + h - 30; c.fillStyle = '#5a3a1a'; c.strokeStyle = INK; c.lineWidth = 4; c.fillRect(cx - w * .42, base - 26, w * .84, 26); c.strokeRect(cx - w * .42, base - 26, w * .84, 26);
        if (fb > 0) box(c, [cx, lerp(y - 60, base - 26, by) - bnc], 300, 170, 'HEARINGS'); A.track(c, 'box', [cx, base], fb < 1 ? 'air' : 'lying'); } },
      { lit: tf, draw: (c, cx, y, w, h) => { framed(c, [cx + sh, y + h * .5], 420, 330, null, { draw: (q, fw, fh) => { q.fillStyle = '#3a3446'; q.fillRect(0, 0, fw, fh); handshakeIcon(q, [fw / 2, fh * .5], fw * .9); }, crack: cr }); } }]); },
  '6|Jensen talked him down to fifteen.': x => { const { ctx, t } = x, tf = W_(x, 'fifteen', EV(x, 0, 1.28));   // СРЕДНИЙ Трамп за столом, Дженсен перед столом; на «fifteen» Трамп зачёркивает на листе «20%» и пишет «15%» (наезд на лист)
    const push = E.inOutCubic(u01(t, tf - .5, .5)), v = camView(lerpView({ cx: 1000, cy: 520, k: 1.35 }, { cx: 905, cy: 505, k: 2.8 }, push), x.cam, .05, 0);   // ревью 2 #210: наезд-вставка на лист, Дженсен уходит за кадр целиком
    const SP = [935, 574], st = u01(t, tf - .2, .2), wr = u01(t, tf, .45), seat = { ...OVL.L.seat('desk'), at: [960, 615] };   // ревью 2: сидит ниже к столу — перо достаёт лист
    const tip = [SP[0] - 25 + 50 * (t < tf ? st : wr), SP[1] + (t < tf ? -4 : 12)];
    let HR = null;   // ревью 2 #210: лист рисуется поверх героя и стола (over), перо — в кисти поверх листа
    stage(x, OVL.L, v, { cast: [{ C: C.TR, ...seat, stance: 'sitR', view: 'threeQuarter', facing: 1, keys: [[0, 'calm']], look: [-.2, .6], y: 731, pose: legsOff,
        R: { k: E.inOutCubic(u01(t, tf - .6, .3)), to: [tip[0] + 6, tip[1] + 4] }, after: (c, o) => { HR = o; } },
      { C: C.JN, at: [1340, 850], view: 'threeQuarter', facing: -1, keys: [[0, 'neutral'], [tf + .3, 'smile']], look: [-.6, .2], sp: '' }],
      over: c => { const P = toS(v, SP), s = v.k * 1.8; c.save(); c.translate(...P); c.scale(1, .55); c.fillStyle = '#f4eedf'; c.strokeStyle = INK; c.lineWidth = 2; c.fillRect(-36 * s, -22 * s, 72 * s, 44 * s); c.strokeRect(-36 * s, -22 * s, 72 * s, 44 * s); c.restore();
        txt(c, '20%', P[0], P[1] - 4 * s, 11 * s, { col: '#1c1a22' }); if (st > 0) { c.strokeStyle = '#b0202a'; c.lineWidth = 1.6 * s; c.beginPath(); c.moveTo(P[0] - 14 * s, P[1] - 4 * s); c.lineTo(P[0] - 14 * s + 28 * s * st, P[1] - 4 * s); c.stroke(); }
        if (wr > 0) { c.save(); c.beginPath(); c.rect(P[0] - 16 * s, P[1], 32 * s * wr, 14 * s); c.clip(); txt(c, '15%', P[0], P[1] + 7 * s, 11 * s, { col: '#b0202a' }); c.restore(); }
        if (HR) { A.held(A.PROP.pen(), { abs: -2.4, id: 'pen' })(c, HR.hr, HR.s, { a: HR.aR }); c.fillStyle = INK; c.beginPath(); c.arc(HR.hr[0], HR.hr[1], 12 * HR.s, 0, 7); c.fill(); } } }); },
  '6|That deal was personal.': x => { const { ctx, t } = x, tp = W_(x, 'personal', EV(x, 0, .66)), fr = E.inOutCubic(u01(t, tp, .45));   // ВСТАВКА рукопожатие Трампа и Дженсена у стола; на «personal» кадр застывает фотографией и уменьшается в рамку на столе
    const v = V(x, { cx: 960, cy: 515, k: 1.9 }, .05, .1), TA = [870, 880]   /* ревью 2: головы не у кромки */, JA = [1070, 880], f = OVL.fsAt(880), P = [970, 880 - 430 * f], tt = Math.min(t, tp);
    const hs = A.handshake(tt, { P, t0: -1, t1: -.5, t2: 99, pumps: 6, amp: 8 }); const r = [];
    const draw = () => stage({ ...x, t: tt, T: x.T - t + tt }, OVL.L, v, { cast: [{ C: C.TR, at: TA, view: 'threeQuarter', facing: 1, keys: [[0, 'smile']], look: [.6, 0], R: hs, after: (c, o) => { r[0] = o; } },
      { C: C.JN, at: JA, view: 'threeQuarter', facing: -1, keys: [[0, 'smile']], look: [-.6, 0], sp: '', L: hs }], over: c => { if (r[0]) A.clasp(c, r[0].hr, r[0].s); } });
    if (fr <= 0) { draw(); return; }
    ctx.save(); OVL.draw(ctx, V(x, { cx: 960, cy: 560, k: 2.6 }, .1), t, x.T, { solo: x.solo, blur: 6 }); ctx.fillStyle = 'rgba(30,18,8,.35)'; ctx.fillRect(0, 0, W, H);
    const sc = lerp(1, .62, fr); ctx.translate(W / 2, H / 2); ctx.rotate(-.04 * fr); ctx.scale(sc, sc); ctx.translate(-W / 2, -H / 2);
    ctx.fillStyle = '#7a5a20'; ctx.fillRect(-60, -60, W + 120, H + 120); ctx.fillStyle = '#c89a3a'; ctx.fillRect(-40, -40, W + 80, H + 80); ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.clip(); draw(); ctx.restore();
    freezeFrame(ctx, 1); ctx.restore(); },
};
// стойка микрофона подкаста у дивана (плейт): P — основание
function micStand(c, v, P) { const B = toS(v, P), k = v.k / 1.1, top = toS(v, [P[0], P[1] - 300]), m = toS(v, [P[0] - 120, P[1] - 330]); c.save(); c.strokeStyle = INK; c.lineWidth = 6 * k; c.lineCap = 'round';
  c.beginPath(); c.moveTo(B[0] - 40 * k, B[1]); c.lineTo(B[0] + 40 * k, B[1]); c.moveTo(...B); c.lineTo(...top); c.lineTo(...m); c.stroke(); c.fillStyle = '#2a2a30'; c.beginPath(); c.roundRect(m[0] - 18 * k, m[1] - 34 * k, 36 * k, 60 * k, 16 * k); c.fill(); c.stroke(); c.restore(); }
export const OVER = {
  // ревью 3 #190: подпись ядра печаталась под членом совета до вип-пана и не успевала. Своя (тот же шаблон ядра) — сразу после пана, под Джобсом
  "6|BOARD: We're backing the professional, Steve.": (ctx, s, t) => { const a0 = (s.whip?.t ?? 2.78) + .08; if (t < a0) return;   // после пана ~0.9 с: шаблон вдвое быстрее — допечатан за ~0.47 с, держится до конца плана
    templates.lowerThird(ctx, a0 + (t - a0) * 2, { name: 'STEVE JOBS', role: 'APPLE CO-FOUNDER', at: a0, x: clamp((J190 ? J190[0] : 944) - 260, 60, W - 980), point: null }); },
};
export const FLASH = { '6|where Jensen did the talking himself.': false };
const ALL = /^(?!lower:)/;
export const SKIP_PROPS = {
  '6|The first time, it nearly went broke.': ALL, '6|The second time, it became one of the richest': ALL, "6|Apple's board strips Jobs of his duties.": ALL, "6|BOARD: We're backing the professional, Steve.": /./,
  '6|Apple goes through three CEOs in twelve years,': ALL, '6|and nearly runs out of money.': ALL, '6|Jobs picks his successor himself: Tim Cook.': ALL, "6|JOBS: It's yours, Tim.": ALL, '6|In March, on a podcast,': ALL,
  '6|Jensen waved off classic succession plans.': ALL, "6|And the real list of candidates didn't exist.": ALL, '6|The board had to hire an outside firm to write it.': ALL, "6|EXEC: So who's on it?": ALL,
  "6|EXEC: Doesn't she run AMD? The rival?": ALL, "6|AIDE: Yes. She's also a distant relative of": ALL, '6|Whoever gets the job also inherits Washington': ALL, '6|where Jensen did the talking himself.': ALL,
  '6|Jensen talked him down to fifteen.': ALL, '6|That deal was personal.': ALL, '6|A new boss inherits the hearings, not the': ALL,
};
