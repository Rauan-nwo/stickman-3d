// film/shots/ch04.js — постановка гл. 4 «The Accountant Takes the Wheel» L003. Ключ плана — 'глава|начало текста' (film/keys.js), рисовальщик x => {...}.
// Время — только по словам (W_ с запасным = s.ev / s.snap), вип-пан — s.whip.t. Помощники (scene, plaque, tent, paper, whipV, fgPlate, NOPROP …) — из ch03.js.
// Локации: L03 два стола (two_desks.js), L14 HP коридор/совет (hp.js, hp_board.js), L11 биржа, L15 Intel, L16 бургерная, L17 Мишлен (+ обратная),
//   L18 Google, L19 корабль, L01 совет Nvidia. Шаблоны (T-*) — у ядра. CFO HP — женщина (cfoHpF, факт 2010; голос CFO).
import { clamp, lerp, E } from 'engine';
import { W, H, toS, camView, glowSpot } from '../staging/kit.js';
import { W_, shake, gauss, hash01 } from './common.js';
import { person } from '../chars_L2.js';
import * as L3 from '../chars_L3.js';
import * as A from '../act.js';
import { NOPROP, INK, pop, ez, whipV, txt, plaque, tent, paper, lines, fgPlate, scene, drop, preload, bounce, scaleRig, ingot } from './ch03.js';
import { member, brSeat, brFs, brTable, jacket as jacketL } from './lib0_2.js';
import * as TD from '../staging/two_desks.js';
import * as HP from '../staging/hp.js';
const STAMP164 = A.held(q => { q.scale(2, 2); A.PROP.stamp()(q); }, { abs: Math.PI / 2, id: 'stamp' });   // #164: штамп в кисти Колетт
import * as HB from '../staging/hp_board.js';
import * as TR from '../staging/trading.js';
import * as IN from '../staging/intel.js';
import * as BU from '../staging/burger.js';
import * as MI from '../staging/michelin.js';
import * as MR from '../staging/michelin_rev.js';
import * as GO from '../staging/google.js';
import * as SH from '../staging/ship.js';
import * as BR from '../staging/boardroom.js';

preload(TD, HP, HB, TR, IN, BU, MI, MR, GO, SH, BR);
const C = { COL: L3.colette(), ENG: L3.engineer(), AIDE: L3.aide(), CFOH: L3.cfoHpF(), CEOH: L3.ceoOut('hp'), CEOI: L3.ceoOut('intel'), CFOI: L3.cfoIntel(), IB: L3.intelBoard(),
  GEL: L3.gelsinger(), BC: L3.burgerCook(), CHEF: L3.jensenChef(), RG: L3.chefRival('GOOGLE'), RA: L3.chefRival('AMD'), GB: L3.googleBanker(), TRD: L3.trader(), TRD2: L3.trader2(),
  BG: [0, 1, 2, 3, 4].map(i => L3.boardBg(i)), Q: [L3.staffA(), L3.staffB(), L3.staffC(), L3.reporter(), L3.clerk()] };

// ---------- L03 два стола: стол CEO (плейт, маски нет — своя), стол CFO (маска cfoDesk) ----------
const CEO_DESK = [[412, 742], [440, 690], [1640, 690], [1668, 742], [1640, 782], [1636, 996], [600, 996], [600, 782], [412, 782]];
const FS_TD = .86;                                                    // стоящий у переднего края кабинета (y ≈ 1065)
const ceoDesk = v => ({ y: 1000, draw: c => fgPlate(c, TD.L, v, CEO_DESK) });
const colSeatCeo = (o = {}) => ({ C: C.COL, at: [930, 700], fs: .53, pin: 'seat', view: 'front', facing: 1, pose: { legs: [] }, y: 900, light: [1, -.3], ...o });
const colSeatCfo = (o = {}) => ({ C: C.COL, at: [295, 792], fs: .55,   // ревью 2 #129: в кресле плейта за столом CFO (по замеру кресло — x ≈ 295), а не над ним
  pin: 'seat', view: 'threeQuarter', facing: 1, pose: { legs: [] }, y: 1040, light: [-1, -.4], ...o });
// конверт с ракетой (экран): w — ширина
function rocketEnv(c, x, y, w, a = 0) { const h = w * .62; c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = 'rgba(0,0,0,.3)'; c.fillRect(-w / 2 + 4, -h / 2 + 6, w, h);
  c.fillStyle = '#e8dcc0'; c.fillRect(-w / 2, -h / 2, w, h); c.lineWidth = Math.max(2, w * .025); c.strokeStyle = INK; c.strokeRect(-w / 2, -h / 2, w, h); c.beginPath(); c.moveTo(-w / 2, -h / 2); c.lineTo(0, 0); c.lineTo(w / 2, -h / 2); c.stroke();
  c.save(); c.translate(w * .1, h * .12); c.rotate(-.7); c.fillStyle = '#c8302a'; c.beginPath(); c.moveTo(0, -h * .32); c.quadraticCurveTo(h * .12, -h * .1, h * .1, h * .18); c.lineTo(-h * .1, h * .18); c.quadraticCurveTo(-h * .12, -h * .1, 0, -h * .32); c.fill(); c.stroke();
  c.fillStyle = '#f2a02a'; c.beginPath(); c.moveTo(-h * .07, h * .2); c.lineTo(0, h * .36); c.lineTo(h * .07, h * .2); c.fill(); c.restore(); c.restore(); }
// коробка на столе (экран): низ по центру x, y; text — надпись, sub — вторая строка
function box(c, x, y, w, text, sub, o = {}) { const h = w * .62, d = w * .22; c.save(); c.translate(x, y); c.rotate(o.a || 0); c.lineWidth = Math.max(2, w * .018); c.strokeStyle = INK; c.lineJoin = 'round';
  c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.ellipse(d * .3, 0, w * .6, w * .08, 0, 0, 7); c.fill();
  c.fillStyle = '#a8763e'; c.beginPath(); c.moveTo(w / 2, 0); c.lineTo(w / 2 + d, -d * .6); c.lineTo(w / 2 + d, -h - d * .6); c.lineTo(w / 2, -h); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = '#d2a060'; c.beginPath(); c.moveTo(-w / 2, -h); c.lineTo(-w / 2 + d, -h - d * .6); c.lineTo(w / 2 + d, -h - d * .6); c.lineTo(w / 2, -h); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = '#c48c4c'; c.fillRect(-w / 2, -h, w, h); c.strokeRect(-w / 2, -h, w, h);
  txt(c, text, 0, -h * .66, w * .13, INK, { w: 900, max: w * .9 }); if (sub) txt(c, sub, 0, -h * .32, w * .085, '#7a1a1a', { w: 900, max: w * .9 });
  if (o.stamp) { c.save(); c.translate(0, -h * .45); c.rotate(-.14); c.globalAlpha = .92; c.strokeStyle = '#b0242a'; c.lineWidth = w * .02; c.strokeRect(-w * .42, -h * .16, w * .84, h * .32); txt(c, o.stamp, 0, 0, w * .14, '#b0242a', { w: 900 }); c.restore(); }
  c.restore(); }
// калькулятор в кисти
const calc = (x) => { x.save(); x.rotate(Math.PI / 2); x.fillStyle = '#2a2a30'; x.beginPath(); x.roundRect(-24, -60, 48, 70, 6); x.fill(); x.lineWidth = 2; x.strokeStyle = INK; x.stroke(); x.fillStyle = '#9ad87a'; x.fillRect(-18, -54, 36, 14);
  x.fillStyle = '#d8d0c0'; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) x.fillRect(-17 + i * 12, -34 + j * 13, 9, 9); x.restore(); };
const boxHeld = (text, sub) => (c, P, s) => box(c, P[0], P[1] + 40 * s, 150 * s, text, sub);
// член совета сидит за столом лицом к нам (совет HP / Intel): legs скрыты маской стола
const sitFront = (Lc, seat, Cc, o = {}) => { const S = Lc.L.seat(seat); return { C: Cc, at: S.at, fs: S.fs, pin: 'seat', view: 'front', facing: 1, pose: { legs: [] }, sp: '', keys: [[0, 'stone']],
  L: { k: 0 }, R: { k: 0 }, ...o }; };

export const SHOTS = {
  // ===== L03 два стола =====
  // ОБЩИЙ кабинет CEO (панорама влево): Колетт входит справа и останавливается у пустого кресла CEO (подпись COLETTE KRESS — ядро, под ней)
  "4|Nvidia's new boss is Colette Kress.": x => { const { t } = x, wk = A.walk(t, { C: C.COL, path: [[1820, 1066], [1180, 1066]], t0: 0, t1: 1.7, fs: FS_TD, view: 'side', facing: -1 });
    const tv = A.turn(t, 1.75, { view: 'side', facing: -1 }, { view: 'threeQuarter', facing: -1 }, 6 / 30), v = camView({ cx: 1060, cy: 560, k: 1.15 }, x.cam, .45, .5);
    scene(x, TD.L, v, { cast: [{ C: C.COL, at: wk.at, fs: FS_TD, view: t < 1.75 ? 'side' : tv.view, facing: -1, turn: tv.turn, pose: wk.pose, swing: wk.swing, sp: '', keys: [[0, 'calm']], look: [-.6, -.1] }],
      items: [ceoDesk(v)] }); },

  // ВСТАВКА шкаф с папками: на «Thirteen» папки 2013 … 2026 встают на полки одна за другой (13 лет)
  '4|Thirteen years running its money.': x => { const { ctx, t, T, cam, solo } = x, t13 = W_(x, 'Thirteen', 0);
    const v = camView({ cx: 1760, cy: 420, k: 2.4 }, cam, .2, .45);
    ctx.save(); shake(ctx, cam); TD.draw(ctx, v, t, T, { solo, blur: 6, person });
    if (!solo) { const x0 = 300, x1 = 1620, y0 = 90, y1 = 1040; ctx.fillStyle = '#3a2618'; ctx.fillRect(x0 - 30, y0 - 30, x1 - x0 + 60, y1 - y0 + 60); ctx.lineWidth = 8; ctx.strokeStyle = INK; ctx.strokeRect(x0 - 30, y0 - 30, x1 - x0 + 60, y1 - y0 + 60);
      ctx.fillStyle = '#1e140c'; ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
      const rows = 2, rh = (y1 - y0) / rows, cols = ['#2a4a8a', '#7a1e2c', '#1f6a3a', '#5a4a2a'];
      for (let r = 0; r < rows; r++) { const sy = y0 + rh * (r + 1) - 16; ctx.fillStyle = '#5a3a22'; ctx.fillRect(x0, sy, x1 - x0, 22); ctx.strokeRect(x0, sy, x1 - x0, 22); }
      for (let i = 0; i < 14; i++) { const r = i < 7 ? 0 : 1, j = i % 7, bw = 150, bx = x0 + 40 + j * (bw + 30), by = y0 + rh * (r + 1) - 16, bh = rh - 70, u = clamp((t - t13 - i * .085) / .2);
        // ревью 1 #126: папка не висит — её низ всегда на доске полки; папку вдвигают на место сбоку (сдвиг справа, без подскока)
        if (u <= 0) continue; const ox = (1 - E.outCubic(u)) * 260, tp = by - bh, X = bx + ox; ctx.save(); ctx.beginPath(); ctx.rect(bx - 4, y0 + rh * r, x1 - bx + 4, rh - 16); ctx.clip();
        ctx.fillStyle = cols[i % 4]; ctx.fillRect(X, tp, bw, bh); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.strokeRect(X, tp, bw, bh);
        ctx.fillStyle = '#efe6d2'; ctx.fillRect(X + 22, tp + 40, bw - 44, 110); ctx.strokeRect(X + 22, tp + 40, bw - 44, 110);
        txt(ctx, String(2013 + i), X + bw / 2, tp + 95, 40, INK, { w: 900 }); ctx.beginPath(); ctx.arc(X + bw / 2, tp + bh - 70, 18, 0, 7); ctx.fillStyle = '#111'; ctx.fill(); ctx.restore(); } }
    ctx.restore(); },

  // СРЕДНИЙ два стола: Колетт у переднего края; на «CEO» на стол CEO падает табличка CEO (INTERIM), на «CFO» на стол CFO — CFO; она смотрит на каждую
  '4|Now interim CEO and still CFO.': x => { const { ctx, t } = x, tc = W_(x, 'CEO', .56), tf = W_(x, 'CFO', 2.08);
    const v = camView({ cx: 760, cy: 600, k: 1.4 }, x.cam, .3, .5), at = [1060, 1068];
    scene(x, TD.L, v, { cast: [{ C: C.COL, at, fs: FS_TD, view: 'threeQuarter', facing: -1, sp: '', keys: [[0, 'calm'], [tf + .2, 'smug']], look: t < tf - .2 ? [-.2, -.4] : [-.9, 0],
        L: { k: 1, to: [at[0] - 70, at[1] - 360] }, R: { k: 1, to: [at[0] + 40, at[1] - 360] } }],
      items: [ceoDesk(v), { y: 1001, draw: () => { if (t > tc - .05) { const P = toS(v, [820, 740]); tent(ctx, P[0], drop(t, tc - .05, P[1], 220 * v.k), 330 * v.k * .7, 'CEO (INTERIM)', { size: 32 * v.k }); }
        if (t > tf - .05) { const P = toS(v, [430, 806]); tent(ctx, P[0], drop(t, tf - .05, P[1], 220 * v.k), 220 * v.k * .7, 'CFO', { size: 44 * v.k }); } } }] }); },

  // СРЕДНИЙ инженер у стола CEO: на «bold» кладёт на стол конверт с ракетой -> вип-пан на стол CFO: Колетт перебегает и садится за него («Show me the numbers»)
  "4|ENGINEER: I'd like money for something bold.": x => { const { ctx, t, s } = x, tw = s.whip?.t ?? 1.83, tb = W_(x, 'bold', .98);
    const v = whipV(x, { cx: 1060, cy: 560, k: 1.5 }, { cx: 360, cy: 640, k: 1.9 }, tw), EA = [1110, 1068], ENV = [960, 748];
    const R = A.hand(t, [[0, [EA[0] - 70, EA[1] - 420]], [tb - .3, [EA[0] - 70, EA[1] - 420]], [tb, [ENV[0] + 30, ENV[1] - 10]], [tb + .35, null]]), placed = t >= tb;
    const dash = 1 - E.outCubic(clamp((t - tw - .05) / .35));
    const cast = [{ C: C.ENG, at: EA, fs: FS_TD, view: 'threeQuarter', facing: -1, keys: [[0, 'smile']], look: [-.5, -.1], L: R, heldL: !placed ? (c, P, sc) => rocketEnv(c, P[0] - 25 * sc, P[1], 120 * sc, -.2) : null }];
    if (t < tw + .05) cast.push(colSeatCeo({ keys: [[0, 'neutral']], look: [.5, .2], L: { k: 1, to: [880, 700] }, R: { k: 1, to: [980, 700] } }));
    else if (t < tw + .55) { const wk = A.walk(t, { C: C.COL, path: [[760, 815], [320, 800]], t0: tw + .02, t1: tw + .5, fs: .55, view: 'side', facing: -1 });   // ревью 2 #129: перебегает за столом CFO (ноги под маской стола) к креслу
      cast.push({ C: C.COL, at: wk.at, fs: wk.fs, view: 'side', facing: -1, pose: wk.pose, swing: wk.swing, sp: '', keys: [[0, 'stone']], look: [-.6, 0], y: 1030 }); }
    else { const sk = E.outCubic(clamp((t - tw - .55) / .25)); cast.push(colSeatCfo({ pose: { legs: [], dy: -60 * (1 - sk) }, keys: [[0, 'stone']], look: [.6, 0], L: { k: sk, to: [268, 795] }, R: { k: sk, to: [335, 795] } })); }
    scene(x, TD.L, v, { cast, items: [ceoDesk(v), { y: 1001, draw: () => { if (placed) { const P = toS(v, ENV); rocketEnv(ctx, P[0], P[1], 120 * v.k * .7, .15); A.track(ctx, 'env', P, 'lying'); } } }] }); },

  // СРЕДНИЙ инженер пожимает плечами («There aren't any yet») -> вип-пан на Колетт за столом CFO: на «come» ладонью отталкивает конверт-ракету по столу обратно к нему
  "4|ENGINEER: There aren't any yet.": x => { const { ctx, t, s } = x, tw = s.whip?.t ?? 1.12, tc = W_(x, 'come', 1.36);
    const v = whipV(x, { cx: 760, cy: 540, k: 1.35 }, { cx: 380, cy: 640, k: 1.9 }, tw), EA = [800, 1068], sh = gauss(t, .55, .22);
    // ревью 2 #130: на «come» ладонь толкает конверт — он скользит по столу к краю, к инженеру (кисть провожает до вытянутой руки)
    const e0 = [350, 806], e1 = [590, 800], u = E.outCubic(clamp((t - tc) / .55)), EP = [lerp(e0[0], e1[0], u), lerp(e0[1], e1[1], u)];
    const R = A.hand(t, [[tc - .4, null], [tc - .1, [e0[0] - 34, e0[1] - 4]], [tc, [e0[0] - 34, e0[1] - 4]], [tc + .16, [e0[0] + 50, e0[1] - 4]], [tc + .6, null]]);
    scene(x, TD.L, v, { cast: [{ C: C.ENG, at: EA, fs: FS_TD, view: 'threeQuarter', facing: -1, keys: [[0, 'question']], look: [-.6, 0], pose: { dy: -18 * sh },
        L: { k: sh, to: [EA[0] - 230, EA[1] - 520] }, R: { k: sh, to: [EA[0] + 200, EA[1] - 520] } },
      colSeatCfo({ keys: [[0, 'stone'], [tc, 'smug']], look: [.7, .2], L: { k: 1, to: [268, 795] }, R })],
      items: [{ y: 1079, draw: () => { const P = toS(v, EP); rocketEnv(ctx, P[0], P[1], 120 * v.k * .8, .1 + u * .3); A.track(ctx, 'env', P, 'lying'); } }] }); },

  // ===== L14 HP 2010 =====
  // ОБЩИЙ коридор HP (панорама вправо): CEO идёт к нам с коробкой вещей; на «resigns» табличка CEO с двери в торце срывается и падает на пол (подпись HP · 2010 — ядро)
  "4|HP's CEO resigns": x => { const { ctx, t } = x, tr = W_(x, 'resigns', .86), v = camView({ cx: 960, cy: 600, k: 1.55 }, x.cam, .4, .5);
    const wk = A.walk(t, { C: C.CEOH, path: [[985, 700], [905, 905]], t0: 0, t1: 1.9, fs: HP.fsAt, view: 'threeQuarter', facing: -1 }), Q = HP.L.quad('doorPlaque'), u = clamp((t - tr) / .45);
    scene(x, HP.L, v, { back: () => { const P = toS(v, [962, 510 + 150 * E.inCubic(u)]); ctx.save(); ctx.translate(P[0], P[1]); ctx.rotate(u * .6); plaque(ctx, 0, 0, 50 * v.k, 24 * v.k, 'CEO', { bg: '#c9c2b0', size: 15 * v.k }); ctx.restore(); A.track(ctx, 'plaque', P, u < 1 ? 'air' : 'lying'); },
      cast: [{ C: C.CEOH, at: wk.at, fs: wk.fs, view: 'threeQuarter', facing: -1, pose: wk.pose, sp: '', keys: [[0, 'stone']], look: [-.2, .3],
        L: { k: 1, to: [wk.at[0] - 70 * wk.fs * 2, wk.at[1] - 470 * wk.fs] }, R: { k: 1, to: [wk.at[0] + 70 * wk.fs * 2, wk.at[1] - 470 * wk.fs] },
        after: (c, out) => { const m = [(out.hl[0] + out.hr[0]) / 2, (out.hl[1] + out.hr[1]) / 2]; box(c, m[0], m[1] + 40 * out.s, 230 * out.s, 'HP', ''); c.fillStyle = INK; for (const P of [out.hl, out.hr]) { c.beginPath(); c.arc(P[0], P[1] - 30 * out.s, 12 * out.s, 0, 7); c.fill(); } } }] }); },

  // ОБЩИЙ совет HP: на «now» все за столом поворачиваются к пустому креслу CEO в центре (вопрос задаёт помощник слева)
  '4|AIDE: So who runs HP now?': x => { const { t } = x, tn = W_(x, 'now', .9), v = camView({ cx: 900, cy: 560, k: 1.15 }, x.cam, .35, .5), look = q => (t > tn ? [q, .1] : [0, 0]);
    const AA = HB.L.spot('standL');
    scene(x, HB.L, v, { cast: [sitFront(HB, 'b0', C.BG[0], { look: look(.9), view: t > tn + .1 ? 'threeQuarter' : 'front' }), sitFront(HB, 'b1', C.BG[1], { look: look(.9) }),
      sitFront(HB, 'b3', C.CFOH, { look: look(-.9), keys: [[0, 'neutral']] }), sitFront(HB, 'b4', C.BG[2], { look: look(-.9), view: t > tn + .1 ? 'threeQuarter' : 'front', facing: -1 }),
      { C: C.AIDE, at: AA, fs: HB.fsAt(AA[1]) * .9, view: 'threeQuarter', facing: 1, keys: [[0, 'question']], look: [.6, -.1] }] }); },

  // КРУПНО финдиректор HP (женщина, факт 2010): «Me.» — у кресла CEO; на «Temporarily» садится в него (подпись HP CFO · INTERIM CEO — ядро)
  // ревью 2 #136: она встала со своего кресла b3 (оно пустое), на «Me.» шагает к центральному креслу CEO (b2) и на «Temporarily» садится в него
  '4|CFO: Me. Temporarily.': x => { const { t } = x, tt = W_(x, 'Temporarily', .26), v = camView({ cx: 1080, cy: 400, k: 2.1 }, x.cam, .2, .45), S2 = HB.L.seat('b2'), S3 = HB.L.seat('b3');
    // стоит за столом (ступни под маской стола), идёт шагами от своего кресла b3 к b2, на «Temporarily» опускается в кресло
    const t1 = Math.max(.45, tt + .2), FY = 665, wk = A.walk(t, { C: C.CFOH, path: [[S3.at[0] - 40, FY], [S2.at[0], FY]], t0: .05, t1, fs: .45, view: 'side', facing: -1 }), sit = ez(t, t1, .35);
    const me = t < t1 ? { C: C.CFOH, at: wk.at, fs: .45, view: t > .05 ? 'side' : 'threeQuarter', facing: -1, pose: wk.pose, swing: wk.swing, keys: [[0, 'calm']], look: [-.5, 0] }
      : { ...sitFront(HB, 'b2', C.CFOH), pose: { legs: [], dy: SIT_DY * (1 - sit) }, keys: [[0, 'calm'], [tt + .5, 'smug']], look: [0, 0],
        L: { k: sit, to: [S2.at[0] - 50, S2.at[1] + 40] }, R: { k: sit, to: [S2.at[0] + 50, S2.at[1] + 40] } };
    delete me.sp; void S3;
    scene(x, HB.L, v, { cast: [sitFront(HB, 'b1', C.BG[1], { look: [.6, 0] }), sitFront(HB, 'b4', C.BG[2], { look: [-.6, 0] }), me],
 }); },

  // ===== #137 весы HP (был шаблон T-scale: гиря падала НА чашу — HP «тяжелел», смысл наоборот) =====
  // ревью 2 #137 (крит.): на левой чаше шар HP и гиря $15 BILLION — чаша внизу; на «weeks» — листок календаря 2 WEEKS;
  // на «fifteen» гиря слетает с чаши HP (дугой вниз за кадр), чаша HP ПОДНИМАЕТСЯ — HP стал легче; красная подпись −$15 BILLION
  '4|In two weeks, HP was fifteen': x => { const { ctx, t, cam } = x, tw = W_(x, 'weeks', .34), tf = W_(x, 'fifteen', 1.7);
    const fly = clamp((t - tf) / .8), a = t < tf ? .2 : lerp(.2, -.2, E.outBack(clamp((t - tf - .04) / .55)));
    ctx.save(); shake(ctx, cam);
    const ends = scaleRig(ctx, a, [(c, x0, y) => { ingot(c, x0 - 70, y, 250, ['HP'], { size: 80, hk: .62, col: '#2a3a6a' }); if (t < tf) ingot(c, x0 + 130, y, 170, ['$15', 'BILLION'], { size: 34, col: '#8a6a1e', tc: '#fff4d8' }); }],
      [(c, x0, y) => ingot(c, x0, y, 210, [''], { col: '#5a5a62' })]);
    if (t >= tf) { const S = [411 + 130, 741], P = [S[0] - 900 * fly, S[1] - 420 * fly + 1500 * fly * fly]; ingot(ctx, P[0], P[1], 170, ['−$15', 'BILLION'], { size: 34, col: '#8a1e1e', tc: '#fff', a: -2.2 * fly });
      A.track(ctx, 'weight', P, fly >= 1 ? 'gone' : 'air');
      const k = pop(t, tf, .3); ctx.save(); ctx.translate(560, 150); ctx.scale(k, k); txt(ctx, '−$15 BILLION', 0, 0, 96, '#ff5a4a', { w: 900, stroke: 10 }); ctx.restore(); }
    if (t > tw - .05) { const k = pop(t, tw - .05, .3); ctx.save(); ctx.translate(1750, 115); ctx.scale(k, k); ctx.rotate(.04); ctx.fillStyle = '#f2ecdc'; ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.beginPath(); ctx.roundRect(-150, -90, 300, 190, 12); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#b0242a'; ctx.fillRect(-150, -90, 300, 50); ctx.strokeRect(-150, -90, 300, 50); txt(ctx, 'HP · 2010', 0, -65, 30, '#fff', { w: 900 }); txt(ctx, '2 WEEKS', 0, 25, 62, INK, { w: 900 }); ctx.restore(); }
    void ends; ctx.restore(); },

  // ===== L11 биржа =====
  // СРЕДНИЙ трейдеры у табло: на «up» табло рынка зеленеет S&P 500 +6.8%, внизу красная строка HP; трейдеры вскидывают руки
  '4|The market, meanwhile, went up.': x => { const { ctx, t } = x, tu = W_(x, 'up', 1.22), v = camView({ cx: 985, cy: 470, k: 1.5 }, x.cam, .3, .5), k = clamp((t - tu) / .25), ra = ez(t, tu, .3);
    const tr = (Cc, at, f) => ({ C: Cc, at, fs: TR.fsAt(at[1]), view: 'threeQuarter', facing: f, sp: '', keys: [[0, 'neutral'], [tu, 'smile']], look: [f * .2, -.7], /* ревью 1 #139: вполоборота — лица и взмах рук читаются */ L: { k: ra, to: [at[0] - 170 * TR.fsAt(at[1]), at[1] - 820 * TR.fsAt(at[1])] }, R: { k: ra, to: [at[0] + 170 * TR.fsAt(at[1]), at[1] - 820 * TR.fsAt(at[1])] } });
    scene(x, TR.L, v, { cast: [tr(C.TRD2, [800, 905], 1), tr(C.TRD, [1170, 905], -1)],
      over: () => { const P = toS(v, [985, 260]), w = 760 * v.k * .55, h = 300 * v.k * .55; ctx.save(); ctx.translate(P[0], P[1]); ctx.fillStyle = '#0c1014'; ctx.strokeStyle = INK; ctx.lineWidth = 8; ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, 12); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = '#2a2a30'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-w * .35, -h / 2); ctx.lineTo(-w * .35, -h * 1.4); ctx.moveTo(w * .35, -h / 2); ctx.lineTo(w * .35, -h * 1.4); ctx.stroke();
        txt(ctx, 'S&P 500', -w * .2, -h * .2, h * .2, '#e8e8f0', { w: 900 }); txt(ctx, k > 0 ? '+6.8%' : '+0.0%', w * .25, -h * .2, h * .22, k > 0 ? '#5fe07a' : '#8a8a92', { w: 900 });
        if (k > 0) { ctx.save(); ctx.globalCompositeOperation = 'screen'; glowSpot(ctx, w * .25, -h * .2, h * .6, '95,224,122', .35 * k); ctx.restore(); }
        ctx.fillStyle = '#5a1414'; ctx.fillRect(-w * .45, h * .1, w * .9, h * .26); txt(ctx, 'HP', -w * .25, h * .23, h * .16, '#ff6a6a', { w: 900 }); txt(ctx, '▼ −29.5%', w * .2, h * .23, h * .16, '#ff6a6a', { w: 900 }); ctx.restore(); } }); },

  // ===== L15 Intel 2018 =====
  // ОБЩИЙ переговорная Intel (панорама влево): CEO с коробкой идёт к двери; на «resigns» табличка CEO с двери срывается и падает (подпись INTEL · 2018 — ядро)
  "4|Intel's CEO resigns": x => { const { ctx, t } = x, tr = W_(x, 'resigns', .86), v = camView({ cx: 620, cy: 560, k: 1.3 }, x.cam, .45, .5);
    const wk = A.walk(t, { C: C.CEOI, path: [[900, 900], [300, 800]], t0: 0, t1: 3.2, fs: IN.fsAt, view: 'side', facing: -1 }), u = clamp((t - tr) / .5), Q = IN.L.quad('doorPlaque');
    const pl = [lerp(104, 150, u), lerp(352, 800, E.inCubic(u))];
    scene(x, IN.L, v, { back: () => { A.quad(ctx, v, Q, 80, 40, (q, w, h) => { q.fillStyle = '#2a2e3a'; q.fillRect(0, 0, w, h); }); const P = toS(v, pl); ctx.save(); ctx.translate(P[0], P[1]); ctx.rotate(u * 1.2); plaque(ctx, 0, 0, 80 * v.k, 38 * v.k, 'CEO', { bg: '#c9c2b0', size: 24 * v.k }); ctx.restore(); A.track(ctx, 'plaque', P, u < 1 ? 'air' : 'lying'); },
      cast: [{ C: C.CEOI, at: wk.at, fs: wk.fs, view: 'side', facing: -1, pose: wk.pose, sp: '', keys: [[0, 'stone']], look: [-.6, .2],
        L: { k: 1, to: [wk.at[0] - 90 * wk.fs * 2, wk.at[1] - 470 * wk.fs] }, R: { k: 1, to: [wk.at[0] - 30 * wk.fs * 2, wk.at[1] - 460 * wk.fs] },
        after: (c, out) => { const m = [(out.hl[0] + out.hr[0]) / 2, (out.hl[1] + out.hr[1]) / 2]; box(c, m[0], m[1] + 40 * out.s, 200 * out.s, 'INTEL', ''); c.fillStyle = INK; for (const P of [out.hl, out.hr]) { c.beginPath(); c.arc(P[0], P[1] - 30 * out.s, 12 * out.s, 0, 7); c.fill(); } } }] }); },

  // СРЕДНИЙ совет Intel: помощник спрашивает; на «now» все смотрят на пустое кресло CEO -> вип-пан на финдиректора: на «Temporarily» поднимает руку
  '4|AIDE: So who runs Intel now?': x => { const { t, s } = x, tw = s.whip?.t ?? 2.09, tn = W_(x, 'now', 1.1), tt = W_(x, 'Temporarily', 2.35);
    const v = whipV(x, { cx: 760, cy: 560, k: 1.3 }, { cx: 1250, cy: 440, k: 2.5 }, tw), look = q => (t > tn ? [q, .1] : [0, 0]), AA = [330, 950], S3 = IN.L.seat('b3'), up = ez(t, tt - .1, .3);
    scene(x, IN.L, v, { cast: [sitFront(IN, 'b0', C.BG[0], { look: look(.9) }), sitFront(IN, 'b1', C.BG[1], { look: look(.9) }),
      sitFront(IN, 'b3', C.CFOI, { look: look(-.9), sp: 'CFO', keys: [[0, 'neutral'], [tt, 'calm']], R: { k: up, to: [S3.at[0] + 50, S3.at[1] - 330] } }),   // ревью 2 #142: рука поднята выше головы
      sitFront(IN, 'b4', C.IB, { look: look(-.9) }),
      { C: C.AIDE, at: AA, fs: IN.fsAt(950) * .92, view: 'threeQuarter', facing: 1, keys: [[0, 'question']], look: [.6, -.1] }] }); },

  // КРУПНО член совета Intel протягивает табличку CEO на «permanent» -> вип-пан на финдиректора: на «Sure» берёт её из её руки
  '4|BOARD: Want to make it permanent?': x => { const { t, s } = x, tw = s.whip?.t ?? 1.07, tp = W_(x, 'permanent', .42), ts = W_(x, 'Sure', tw);
    const v = whipV(x, { cx: 1460, cy: 430, k: 2.4 }, { cx: 1330, cy: 430, k: 2.4 }, tw), MID = [1370, 445], ext = ez(t, tp - .25, .35), take = t > ts + .15;   // ревью 2 #143: член совета в своём кресле b4
    const S3 = IN.L.seat('b3'), S4 = IN.L.seat('b4'), rest4 = [S4.at[0] - 40, S4.at[1] - 90], rest3 = [S3.at[0] + 50, S3.at[1] - 90];
    const bL = take ? A.hand(t, [[ts + .15, MID], [ts + .5, rest4]]) : { k: 1, to: [lerp(rest4[0], MID[0] + 8, ext), lerp(rest4[1], MID[1], ext)] };
    const cR = A.hand(t, [[ts - .25, rest3], [ts + .1, [MID[0] - 8, MID[1]]], [ts + .3, [MID[0] - 8, MID[1]]], [ts + .7, [S3.at[0] + 40, S3.at[1] - 60]]]);
    const pl = (c, P, sc) => plaque(c, P[0], P[1] - 26 * sc, 180 * sc, 64 * sc, 'CEO', { bg: '#d8ccb0', size: 40 * sc });
    scene(x, IN.L, v, { cast: [sitFront(IN, 'b3', C.CFOI, { look: [.8, .2], keys: [[0, 'neutral'], [ts, 'smile']], R: cR, heldR: take ? pl : null }),
      sitFront(IN, 'b4', C.IB, { at: S4.at, view: 'threeQuarter', facing: -1, sp: 'BOARD', keys: [[0, 'calm']], look: [-.8, 0], L: bL, heldL: !take && ext > .02 ? pl : null })] }); },

  // ВСТАВКА лестница техпроцессов на стене: синие ступени 2014 … ; на «step» ступень NEXT NODE сползает вниз
  "4|Under its former finance chief, Intel's next": x => { const { ctx, t, T, cam, solo } = x, ts = W_(x, 'step', 3.04), tsl = W_(x, 'slipped', 3.78);
    const v = camView({ cx: 960, cy: 380, k: 1.8 }, cam, .2, .45);
    ctx.save(); shake(ctx, cam); IN.draw(ctx, v, t, T, { solo, blur: 6, person }); if (!solo) stairs(ctx, t, ts, 1e9, 1); ctx.restore(); },   // ревью 2 #144: трещины ещё нет (она — событие #145)
  // СВЕРХКРУПНО ступень NEXT NODE: на «again» соскальзывает ещё раз и трескается
  '4|and slipped again.': x => { const { ctx, t, T, cam, solo } = x, ta = W_(x, 'again', .76);
    const v = camView({ cx: 960, cy: 380, k: 1.8 }, cam, .15, .45);
    ctx.save(); shake(ctx, cam); IN.draw(ctx, v, t, T, { solo, blur: 6, person }); if (!solo) { ctx.save(); ctx.translate(W / 2, H / 2); ctx.scale(1.9, 1.9); ctx.translate(-1260, -420); stairs(ctx, t, -10, ta, 2); ctx.restore(); } ctx.restore(); },

  // ОБЩИЙ переговорная Intel (отъезд): на «engineer» в дверь входит инженер в каске и идёт к столу (подпись 2021 — ядро)
  '4|In twenty twenty-one, it brought back an engineer': x => { const { t } = x, te = W_(x, 'engineer', 2.22), v = camView({ cx: 620, cy: 560, k: 1.5 }, x.cam, .3, .5);
    const wk = A.walk(t, { C: C.GEL, path: [[175, 770], [560, 880]], t0: te - .5, t1: te + 1.3, fs: IN.fsAt, view: 'side', facing: 1 }), vis = t > te - .5;
    scene(x, IN.L, v, { cast: [sitFront(IN, 'b0', C.BG[0], { look: [t > te ? -.8 : 0, .1] }), sitFront(IN, 'b1', C.BG[1], { look: [t > te ? -.8 : 0, .1] }),
      vis ? { C: C.GEL, at: wk.at, fs: wk.fs, view: 'side', facing: 1, pose: wk.pose, swing: wk.swing, sp: '', keys: [[0, 'smile']], look: [.6, 0] } : null] }); },

  // ===== L16 бургерная =====
  // ОБЩИЙ бургерная (панорама вправо): повар у мойки, по грилю на переднем плане едут котлеты; на «spreadsheet» над поваром на шнурах опускается таблица EXCEL
  '4|A burger chain can run on a spreadsheet.': x => { const { ctx, t } = x, ts = W_(x, 'spreadsheet', 1.34), v = camView({ cx: 1150, cy: 560, k: 1.3 }, x.cam, .45, .5), at = [1150, 905];
    // правка Рауана: мойка стоит вплотную к стене (стать «за» неё некуда), а маска фасада (верх 612 — середина фартука мойки) резала тело в воздухе.
    //   Повар стоит ПЕРЕД мойкой на полу (ступни 905 ниже ножек мойки ~860), без маски; таблица слева от головы; котлеты едут по грилю в кадре
    const flip = gauss(t, .8, .15) + gauss(t, 1.9, .15);
    scene(x, BU.L, v, { cast: [{ C: C.BC, at, view: 'threeQuarter', facing: -1, sp: '', keys: [[0, 'neutral'], [ts + .2, 'smile']], look: [t > ts ? -.7 : .5, t > ts ? -.4 : .4],
        L: { k: 1, to: [at[0] - 60, at[1] - 220] }, R: { k: 1, to: [at[0] + 90, at[1] - 230 - 60 * flip] }, heldR: A.held(A.PROP.pen('#555', 90), { abs: -.2 }) }],
      over: () => { for (let i = 0; i < 6; i++) { const px = ((t * 260 + i * 140) % 840) + 1440, P = toS(v, [px, 900]); ctx.fillStyle = '#5a2e18'; ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(P[0], P[1], 46 * v.k * .6, 16 * v.k * .6, 0, 0, 7); ctx.fill(); ctx.stroke(); }
        const P = toS(v, [835, 470]), y = P[1] - (1 - E.outBack(clamp((t - ts + .1) / .45))) * 700, w = 560 * v.k * .62, h = 300 * v.k * .62;   // FIX_3 #150: таблица целиком в кадре и левее лица
        ctx.strokeStyle = '#2a2420'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(P[0] - w * .4, y - h / 2); ctx.lineTo(P[0] - w * .4, y - h / 2 - 900); ctx.moveTo(P[0] + w * .4, y - h / 2); ctx.lineTo(P[0] + w * .4, y - h / 2 - 900); ctx.stroke();
        paper(ctx, P[0] - w / 2, y - h / 2, w, h, (c, ww, hh) => { c.fillStyle = '#1f7a3a'; c.fillRect(0, 0, ww, hh * .16); txt(c, 'EXCEL', ww / 2, hh * .08, hh * .11, '#fff', { w: 900 });
          c.strokeStyle = 'rgba(40,40,50,.5)'; c.lineWidth = 1.5; for (let i = 1; i < 6; i++) { c.beginPath(); c.moveTo(0, hh * (.16 + i * .14)); c.lineTo(ww, hh * (.16 + i * .14)); c.stroke(); } for (let j = 1; j < 4; j++) { c.beginPath(); c.moveTo(ww * j / 4, hh * .16); c.lineTo(ww * j / 4, hh); c.stroke(); }
          [['PATTIES', '1,200'], ['BUNS', '1,200'], ['COST', '$0.42'], ['MARGIN', '31%']].forEach(([a, b], i) => { txt(c, a, ww * .13, hh * (.23 + i * .14), hh * .07, INK, { w: 800 }); txt(c, b, ww * .62, hh * (.23 + i * .14), hh * .07, INK, { w: 800 }); }); }); } }); },

  // ===== L17 Мишлен =====
  // ОБЩИЙ кухня Мишлен: шеф-Дженсен за раздачей; на «three» над кухней загораются ★★★; на «can't» из сковороды пламя до потолка
  "4|A kitchen with three Michelin stars can't.": x => { const { ctx, t } = x, t3 = W_(x, 'three', .64), tc = W_(x, "can't", 1.7), v = camView({ cx: 1000, cy: 480, k: 2.3 }, x.cam, .3, .5);
    // ревью 2 #151: сковорода поднята над раздачей; язык пламени растёт ИЗ сковороды (точка — по нарисованной кисти), а не из тарелки на стойке
    C.CHEF.spec.apronK = 0; C.CHEF.spec.toqueOff = false; const at = MI.L.spot('chef'), PAN = [1060, 470]; let panP = null;
    scene(x, MI.L, v, { cast: [{ C: C.CHEF, at, view: 'threeQuarter', facing: 1, sp: '', keys: [[0, 'calm'], [tc, 'surprised']], look: [.6, .3],
        R: { k: 1, to: [PAN[0] - 40, PAN[1] - 10] }, heldR: A.held((c) => { c.fillStyle = '#2a2a30'; c.strokeStyle = INK; c.lineWidth = 3; c.fillRect(-10, -5, 70, 10); c.beginPath(); c.ellipse(90, 0, 34, 12, 0, 0, 7); c.fill(); c.stroke(); const m = c.getTransform(); panP = [m.transformPoint(new DOMPoint(90, -12)), Math.hypot(m.a, m.b)]; }, { abs: 0 }) }],
      over: () => { for (let i = 0; i < 3; i++) { const k = pop(t, t3 + i * .12), P = toS(v, [890 + i * 110, 345]); if (k <= 0) continue; ctx.save(); ctx.globalCompositeOperation = 'screen'; glowSpot(ctx, P[0], P[1], 150 * k, '255,210,90', .45); ctx.restore(); txt(ctx, '★', P[0], P[1], 140 * k, '#ffd84a', { w: 900, stroke: 6 }); }
        const u = clamp((t - tc) / .3); if (u > 0 && panP) { const cm = ctx.getTransform(), q = cm.inverse().transformPoint(panP[0]), B = [q.x, q.y], sc = panP[1] / Math.hypot(cm.a, cm.b), hgt = 420 * sc * E.outBack(u) * (1 + .06 * Math.sin(t * 23)), wd = 75 * sc;
          ctx.save(); glowSpot(ctx, B[0], B[1] - hgt * .4, 320 * sc, '255,160,60', .45 * u);
          for (const [kk, col] of [[1, '#f26a1e'], [.68, '#ffb42a'], [.38, '#fff0a0']]) { const h2 = hgt * kk, w2 = wd * kk, sw = Math.sin(t * 17) * 10 * sc; ctx.fillStyle = col; ctx.strokeStyle = INK; ctx.lineWidth = kk === 1 ? 4 : 0;
            ctx.beginPath(); ctx.moveTo(B[0] - w2, B[1]); ctx.bezierCurveTo(B[0] - w2 * 1.2, B[1] - h2 * .45, B[0] - w2 * .2 + sw, B[1] - h2 * .7, B[0] + sw * 2, B[1] - h2); ctx.bezierCurveTo(B[0] + w2 * .5 + sw, B[1] - h2 * .6, B[0] + w2 * 1.2, B[1] - h2 * .4, B[0] + w2, B[1]); ctx.closePath(); ctx.fill(); if (kk === 1) ctx.stroke(); }
          ctx.restore(); A.track(ctx, 'flame', B, 'placed'); } } }); },

  // СРЕДНИЙ шеф в кожанке под фартуком пробует соус ложкой; на «kitchen» на фартуке проступает NVIDIA
  '4|Nvidia is that kitchen.': x => { const { t } = x, tk = W_(x, 'kitchen', 1.14), v = camView({ cx: 960, cy: 460, k: 3.0 }, x.cam, .2, .45), at = MI.L.spot('chef');
    C.CHEF.spec.apronK = ez(t, tk, .35); C.CHEF.spec.toqueOff = false; const taste = gauss(t, .55, .3);
    scene(x, MI.L, v, { cast: [{ C: C.CHEF, at, view: 'front', facing: 1, sp: '', keys: [[0, 'calm'], [.7, 'smile']], look: [0, .1 - .3 * taste], L: { k: 1, to: [at[0] - 50, at[1] - 95] },
      R: { k: 1, to: [lerp(at[0] + 55, at[0] + 22, taste), lerp(at[1] - 100, at[1] - 175, taste)] }, heldR: A.held(c => { c.fillStyle = '#c8c8d0'; c.strokeStyle = INK; c.lineWidth = 2; c.fillRect(-6, -3, 52, 6); c.beginPath(); c.ellipse(54, 0, 12, 8, 0, 0, 7); c.fill(); c.stroke(); c.fillStyle = '#8a2a18'; c.beginPath(); c.ellipse(54, 0, 7, 4, 0, 0, 7); c.fill(); }, { abs: -2.2 }) }] }); },

  // ОБЩИЙ кухня (отъезд): шеф уходит вправо; на «walked» дверь хлопает (толчок), колпак шефа падает на раздачу — кухня пустая
  '4|And the chef just walked out.': x => { const { ctx, t } = x, tw = W_(x, 'walked', .98), v = camView({ cx: 1330, cy: 450, k: 1.55 }, x.cam, .3, .5);   // FIX_3 (REVIEW_3 #153): кадр ближе, дверь KITCHEN целиком, шеф крупнее
    // ревью 2 #153: справа за раздачей — дверь кухни (DR); шеф уходит в неё, колпак задевает косяк и падает на раздачу (на столешницу, не сквозь неё); на «walked» дверь захлопывается
    const DR = [1700, 1840, 250, 640], tq0 = tw - .4, shut = ez(t, tw - .12, .14);
    // ревью 1 #153: шеф не исчезает — уходит шагами за правый край кадра; на «walked» колпак слетает с его головы и падает на пол позади него
    const W0 = { C: C.CHEF, path: [[1000, 640], [1800, 640]], t0: 0, t1: tw - .1, fs: MI.fsAt, view: 'side', facing: 1 }, wk = A.walk(t, W0), wT = A.walk(tq0, W0);
    C.CHEF.spec.apronK = 1; C.CHEF.spec.toqueOff = t >= tq0; const H0 = [wT.at[0] - 10, wT.at[1] - 800 * wT.fs], TQ = [1560, 586], u = clamp((t - tq0) / .5);
    const door = c => { const P0 = toS(v, [DR[0], DR[2]]), P1 = toS(v, [DR[1], DR[3]]), w = P1[0] - P0[0], h = P1[1] - P0[1], op = 1 - shut;
      c.save(); c.lineWidth = 6; c.strokeStyle = INK; const gd = c.createLinearGradient(P0[0], P0[1], P0[0], P0[1] + h); gd.addColorStop(0, '#6a5038'); gd.addColorStop(1, '#2a2018'); c.fillStyle = gd; c.fillRect(P0[0], P0[1], w, h);   // FIX_3 #153: проём — освещённый коридор, не чёрный прямоугольник
       c.strokeRect(P0[0], P0[1], w, h); c.restore(); return () => {
      const lw = w * (1 - .85 * op); c.save(); c.fillStyle = '#9aa0a8'; c.strokeStyle = INK; c.lineWidth = 6; c.beginPath(); c.rect(P0[0], P0[1], lw, h); c.fill(); c.stroke(); c.fillStyle = '#20242a'; c.fillRect(P0[0] + lw * .25, P0[1] + h * .12, lw * .5, h * .2); txt(c, 'KITCHEN', P0[0] + lw / 2, P0[1] + h * .45, Math.max(8, lw * .16), INK, { w: 900 }); c.restore(); }; };
    let leaf = null;
    scene(x, MI.L, v, { back: () => { leaf = door(ctx); }, cast: [t < tw + .05 ? { C: C.CHEF, at: wk.at, fs: wk.fs, view: 'side', facing: 1, pose: wk.pose, swing: wk.swing, sp: '', keys: [[0, 'stone']] } : null],
      over: () => { if (leaf) leaf(); if (t < tq0) return; const P = toS(v, [lerp(H0[0], TQ[0], u), lerp(H0[1], TQ[1], bounce(u)) - Math.sin(u * Math.PI) * 30]); ctx.save(); ctx.translate(P[0], P[1]); ctx.rotate(lerp(0, -1.35, u)); ctx.scale(v.k * wT.fs * 1.6, v.k * wT.fs * 1.6);
        ctx.fillStyle = '#f6f2ea'; ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.roundRect(-40, -30, 80, 30, 6); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.ellipse(0, -70, 60, 50, 0, 0, 7); ctx.fill(); ctx.stroke(); ctx.restore(); A.track(ctx, 'toque', P, u < 1 ? 'air' : 'lying'); } }); },

  // ОБРАТНАЯ окно кухни: за стеклом в зале двое в фартуках принюхиваются; на «smell» на бейджах читается GOOGLE и AMD (подсветка), от кухни к ним вьётся запах
  '4|Rivals can smell it.': x => { const { ctx, t } = x, ts = W_(x, 'smell', .7), v = camView({ cx: 975, cy: 440, k: 2.0 }, x.cam, .2, .45), sn = gauss(t, ts + .1, .2) + gauss(t, ts + .45, .2);
    const r = (Cc, sp, f) => ({ C: Cc, at: MR.L.spot(sp), fs: MR.L.stand(sp).fs, view: 'threeQuarter', facing: f, sp: '', keys: [[0, 'smirk']], look: [-f * .2, .3], tilt: f * .12 * sn, pose: { dy: 6 * sn } });
    scene(x, MR.L, v, { cast: [r(C.RG, 'outL', 1), r(C.RA, 'outR', -1)],
      over: () => { if (t < ts - .3) return; const a = clamp((t - ts + .3) / .4); ctx.save(); ctx.strokeStyle = `rgba(250,240,220,${.6 * a})`; ctx.lineWidth = 5; ctx.lineCap = 'round';
        for (let i = 0; i < 3; i++) { ctx.beginPath(); for (let k = 0; k <= 20; k++) { const u = k / 20, X = lerp(960, 760 + i * 200, u) + Math.sin(u * 9 + t * 5 + i) * 26, Y = lerp(1080, 380, u); k ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y); } ctx.stroke(); } ctx.restore();
        for (const [sp, s] of [['outL', 'GOOGLE'], ['outR', 'AMD']]) { const S = MR.L.stand(sp), P = toS(v, [S.at[0], S.at[1] - 480 * S.fs]); if (t > ts) plaque(ctx, P[0], P[1] - 30 * v.k * S.fs * 4, 150 * v.k * S.fs * 4, 40 * v.k * S.fs * 4, s, { bg: '#f4f0e6', size: 26 * v.k * S.fs * 4, a: 0 }); } } }); },

  // ===== L18 Google =====
  // ОБЩИЙ сцена Google: на сцене постамент под тканью, ведущая у трибуны; на «unveiled» ткань слетает — под ней чип; вспышки камер — ядро
  '4|Google unveiled a new AI chip system': x => { const { ctx, t } = x, tu = W_(x, 'unveiled', .16), v = camView({ cx: 1150, cy: 560, k: 1.3 }, x.cam, .3, .5), u = clamp((t - tu) / .55), pd = GO.L.stand('podium');
    scene(x, GO.L, v, { back: () => chipOnStage(ctx, v, t, u, 0, 0),
      cast: [{ C: C.GB, at: pd.at, fs: pd.fs, view: 'threeQuarter', facing: -1, sp: '', keys: [[0, 'smile']], look: [-.7, -.1], R: { k: 0 }, L: A.hand(t, [[tu - .3, null], [tu, [pd.at[0] - 120, pd.at[1] - 560]], [tu + .9, [pd.at[0] - 120, pd.at[1] - 560]], [tu + 1.3, null]]) }],
      items: [{ y: 2000, draw: () => fgPlate(ctx, GO.L, v, [[1520, 830], [1700, 830], [1720, 870], [1690, 1080], [1540, 1080], [1505, 870]]) }] }); },
  // ВСТАВКА чип на сцене: на «governments» над ним спускается табличка GOVERNMENTS, на «regulated» — REGULATED INDUSTRIES
  '4|built for governments and regulated industries.': x => { const { ctx, t } = x, tg = W_(x, 'governments', .58), tr = W_(x, 'regulated', 1.24), v = camView({ cx: 960, cy: 560, k: 2.8 }, x.cam, .2, .45);
    scene(x, GO.L, v, { blur: 3, back: () => chipOnStage(ctx, v, t, 1, tg, tr) }); },
  // СРЕДНИЙ стенды выставки: на «easier» к стенду Google выстраивается очередь; стенд Nvidia пуст, на нём табличка CEO: —
  "4|a rival's sales pitch gets easier.": x => { const { ctx, t, T, cam, solo } = x, te = W_(x, 'easier', 1.32), v = camView({ cx: 960, cy: 560, k: 1 }, cam, .2, .4);
    ctx.save(); shake(ctx, cam); GO.draw(ctx, camView({ cx: 960, cy: 600, k: 1.3 }, cam, .2, .4), t, T, { solo, blur: 6, person });
    if (!solo) { booth(ctx, 470, 'GOOGLE', '#3a6ad8', t); booth(ctx, 1450, 'NVIDIA', '#76b900', t, 'CEO: —'); }
    // ревью 2 #159: очередь стоит ПЕРЕД стойкой Google (ступни на 50 px ниже её низа — на полу перед ней, а не на стойке), приходит справа мимо пустого стенда Nvidia
    C.Q.forEach((Cc, i) => { const x1 = 700 - i * 135, wk = A.walk(t, { C: Cc, path: [[2050 + i * 135, 1062], [x1, 1062]], t0: te - .95, t1: te + .15, fs: .5, view: 'side', facing: -1 });
      person(ctx, A.V1, t, T, { C: Cc, at: wk.at, fs: .5, view: 'side', facing: -1, pose: wk.pose, swing: wk.swing, sp: '', keys: [[0, 'neutral']], light: [-.3, -1], shadow: true }); });
    ctx.restore(); },

  // ===== L19 корабль =====
  // ОБЩИЙ палуба в шторм (панорама влево): Колетт у штурвала держит его обеими руками, на рукояти висит кожанка; на «ship» волна бьёт в борт (брызги, крен штурвала)
  '4|Steadying the ship is the job.': x => { const { ctx, t } = x, ts = W_(x, 'ship', .7), v = camView({ cx: 960, cy: 450, k: 1.45 }, x.cam, .45, .5), hit = clamp((t - ts) / .6), rot = .25 * Math.sin(hit * Math.PI) * (1 - hit * .5);
    const at = SH.L.spot('helm'), gL = SH.grip(-2.5, rot), gR = SH.grip(-.64, rot);
    scene(x, SH.L, v, { cast: [{ C: C.COL, at, fs: .74, view: 'front', facing: 1, sp: '', keys: [[0, 'stone'], [ts, 'worried'], [ts + .8, 'stone']], look: [0, -.1], tilt: rot * .4, L: { k: 1, to: gL }, R: { k: 1, to: gR }, light: [.6, -.8] }],
      over: () => { SH.wheel(ctx, v, rot); const S = toS(v, SH.grip(-.64 + 1.57 * 0 + Math.PI, rot)), J = toS(v, SH.grip(-.12, rot)); ctx.save(); ctx.translate(J[0], J[1]); ctx.scale(v.k * .5, v.k * .5); jacketL(ctx, 'hang', { sway: -rot * 1.5 + Math.sin(t * 3) * .05 }); ctx.restore(); A.track(ctx, 'jacket', J, 'placed');   // ревью 1 #160: кожанка Дженсена висит на рукояти штурвала — крупно, коричневая кожа с бликами
        for (const P of [gL, gR]) { const Q = toS(v, P); ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(Q[0], Q[1], 11 * v.k * .5, 0, 7); ctx.fill(); } void S;
        if (hit > 0 && hit < 1) { ctx.save(); for (let i = 0; i < 40; i++) { const a = hash01(i) * Math.PI, r = hit * (300 + hash01(i + 9) * 500), X = 1900 - Math.cos(a) * r * .6, Y = 760 - Math.sin(a) * r * 1.1 + hit * hit * 500;
          ctx.fillStyle = `rgba(200,230,255,${.8 * (1 - hit)})`; ctx.beginPath(); ctx.arc(X, Y, 6 + hash01(i + 3) * 14, 0, 7); ctx.fill(); } ctx.restore(); } } }); },

  // ===== L01 совет Nvidia =====
  // ОБЩИЙ совет (ревью 1 #162, S6): все СИДЯТ в креслах, кисти на столе; Колетт — ближнее левое кресло. Инженер идёт вдоль стола с коробкой
  // в обеих руках и на «profits» ставит её на стол перед Колетт (низ коробки — на столешнице); на «years» на ней проступает NO CUSTOMERS FOR YEARS
  '4|ENGINEER: Colette would you bet our profits on': x => { const { ctx, t } = x, tp = W_(x, 'profits', 1.56), ty = W_(x, 'years', 3.72), v = camView({ cx: 860, cy: 560, k: 1.45 }, x.cam, .35, .5);
    const put = tp - .1, wk0 = A.walk(t, { C: C.ENG, path: [[1420, 880], [ENGP[0], ENGP[1]]], t0: 0, t1: put - .35, fs: BR.fsAt, view: 'side', facing: -1 });
    const back = t > put + .45, wk = back ? A.walk(t, { C: C.ENG, path: [ENGP, ENGP2], t0: put + .45, t1: put + 1.3, fs: BR.fsAt, view: 'side', facing: 1 }) : wk0;   // отходит, открывая коробку
    const carry = [wk.at[0] - 150 * wk.fs, wk.at[1] - 470 * wk.fs], u = ez(t, put - .35, .35), hold = t < put ? [lerp(carry[0], BOXP[0], u), lerp(carry[1], BOXP[1] - 40, u)] : null;
    const hands = hold || [BOXP[0], BOXP[1] - 40], rel = A.hand(t, [[put, hands], [put + .4, null]]);
    scene(x, BR.L, v, { cast: [colette(t, { look: t > put - .5 ? [.6, .35] : [.8, 0] }), ...bgMembers(t),
      { C: C.ENG, at: wk.at, fs: wk.fs, view: t < put - .35 || (back && t < put + 1.3) ? 'side' : 'threeQuarter', facing: back && t < put + 1.3 ? 1 : -1, pose: wk.pose, swing: t < put - .35 || back ? wk.swing : null, keys: [[0, 'smile']], look: [-.7, .1], sp: 'ENGINEER', y: 905,
        L: hold ? { k: 1, to: at2(hands, -70 * wk.fs, -10) } : rel.k ? { k: rel.k, to: at2(rel.to, -70 * wk.fs, -10) } : rel, R: hold ? { k: 1, to: at2(hands, 70 * wk.fs, -10) } : rel.k ? { k: rel.k, to: at2(rel.to, 70 * wk.fs, -10) } : rel,
        after: (c) => { if (!hold) return; const P = toS(v, [hold[0], hold[1] + 40]); box(c, P[0], P[1], 190 * wk.fs * v.k, 'NEXT BIG BET', ''); A.track(c, 'box', P, 'held'); } }],
      items: [{ y: 830, draw: () => { if (hold) return; const P = toS(v, BOXP); box(ctx, P[0], P[1], 190 * ENGFS * v.k, 'NEXT BIG BET', t > ty ? 'NO CUSTOMERS FOR YEARS' : ''); A.track(ctx, 'box', P, 'lying'); } }] }); },
  // КРУПНО Колетт (в кресле): на «return» поднимает калькулятор -> вип-пан на инженера у стола: на «knows» пожимает плечами
  "4|COLETTE: What's the return?": x => { const { t, s } = x, tw = s.whip?.t ?? 1.4, tr = W_(x, 'return', .52), tk = W_(x, 'knows', 1.6);
    const v = whipV(x, { cx: 580, cy: 470, k: 2.6 }, { cx: 900, cy: 450, k: 2.1 }, tw), EA = ENGP2, fE = BR.fsAt(EA[1]), sh = gauss(t, tk + .1, .22), S = brSeat('L', 0), fs = brFs(S[1]), up = ez(t, tr - .25, .3);
    scene(x, BR.L, v, { cast: [colette(t, { keys: [[0, 'stone']], look: [.6, -.1], R: { k: 1, to: [S[0] + lerp(80, 70, up) * fs / .47, S[1] - lerp(30, 150, up) * fs / .47] }, heldR: A.held(calc, { abs: -1.4 }) }), ...bgMembers(t),
      { C: C.ENG, at: EA, fs: fE, view: 'threeQuarter', facing: -1, keys: [[0, 'neutral'], [tk, 'question']], look: [-.6, 0], pose: { dy: -14 * sh }, y: 905, L: { k: sh, to: [EA[0] - 170, EA[1] - 380] }, R: { k: sh, to: [EA[0] + 150, EA[1] - 380] } }],
      items: [{ y: 830, draw: c => { const P = toS(v, BOXP); box(c, P[0], P[1], 190 * ENGFS * v.k, 'NEXT BIG BET', 'NO CUSTOMERS FOR YEARS'); } }] }); },
  // СРЕДНЕ-КРУПНО Колетт: на «no» её рука ставит на коробку штамп — оттиск DECLINED (рука приносит штамп, прижимает, уносит); на «Perfect» члены совета кивают
  '4|COLETTE: Then no. Perfect answer.': x => { const { ctx, t } = x, tn = W_(x, 'no', .28), tp = W_(x, 'Perfect', .95), v = camView({ cx: 640, cy: 500, k: 2.1 }, x.cam, .2, .45);
    const nod = t > tp ? gauss(t, tp + .15, .14) + gauss(t, tp + .5, .14) : 0, S = brSeat('L', 0), fs = brFs(S[1]);
    const top = [BOXP[0] - 6, BOXP[1] - 190 * ENGFS * .62 - 6], rest = at2(top, -40, -30), lift = at2(top, 0, -40);
    const R = A.hand(t, [[0, rest], [tn - .25, lift], [tn, top], [tn + .14, top], [tn + .42, lift], [tn + .75, rest]]);   // правка Рауана: покой — штамп в поднятой кисти над коробкой (был перед стенкой коробки, рука терялась)
    scene(x, BR.L, v, { cast: [colette(t, { keys: [[0, 'stone'], [tn, 'smug']], look: [.5, .3], R, y: 840, heldR: (c, P, sc, info) => { STAMP164(c, P, sc, info); A.handShape(c, P, 22 * sc, Math.PI / 2, 'fist'); } }), ...bgMembers(t, nod)],   // правка Рауана: кулак Колетт на рукояти штампа — видно, что штамп в её руке
      items: [{ y: 830, draw: c => { const P = toS(v, BOXP); box(c, P[0], P[1], 190 * ENGFS * v.k, 'NEXT BIG BET', 'NO CUSTOMERS FOR YEARS', { stamp: t > tn ? 'DECLINED' : '' }); } }] }); },
  // ВСТАВКА шредер у стола: рука Колетт проталкивает коробку CUDA в щель; на «killed» коробка уходит внутрь, снизу лентами выходит C-U-D-A
  "4|It's also the answer that would have killed CUDA.": x => { const { ctx, t, T, cam, solo } = x, tk = W_(x, 'killed', 1.44), v = camView({ cx: 700, cy: 600, k: 2.6 }, cam, .15, .4);
    ctx.save(); shake(ctx, cam); BR.draw(ctx, v, t, T, { solo, blur: 6, person });
    if (!solo) { const sx = 960, sy = 560, u = ez(t, tk - .5, .55), out = clamp((t - tk) / .7);
      ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, sy); ctx.clip(); box(ctx, sx, sy + 40 + 420 * u, 520, 'CUDA', '', { a: 0 }); ctx.restore();
      ctx.fillStyle = '#2a2c34'; ctx.strokeStyle = INK; ctx.lineWidth = 8; ctx.beginPath(); ctx.roundRect(sx - 380, sy - 30, 760, 140, 16); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#0a0a0e'; ctx.fillRect(sx - 300, sy - 6, 600, 18);
      ctx.fillStyle = '#3a3c46'; ctx.beginPath(); ctx.roundRect(sx - 340, sy + 110, 680, 420, 12); ctx.fill(); ctx.stroke(); txt(ctx, 'SHRED', sx, sy + 60, 40, '#c8c8d0', { w: 900 });
      ctx.fillStyle = out > 0 ? '#d8302a' : '#5a1a1a'; ctx.beginPath(); ctx.arc(sx + 300, sy + 40, 14, 0, 7); ctx.fill();
      if (out > 0) { ctx.save(); ctx.beginPath(); ctx.rect(sx - 340, sy + 110, 680, 420); ctx.clip(); ['C', 'U', 'D', 'A'].forEach((ch, i) => { const X = sx - 210 + i * 140, L = 360 * out; ctx.fillStyle = '#c48c4c'; ctx.fillRect(X - 46, sy + 110, 92, L); ctx.strokeRect(X - 46, sy + 110, 92, L); txt(ctx, ch, X, sy + 110 + L - 60, 80, INK, { w: 900 }); }); ctx.restore(); }
      const hp = t < tk + .1 ? [sx + 140, sy - 40 + 420 * u - 280] : [lerp(sx + 140, sx + 500, ez(t, tk + .1, .4)), lerp(sy - 40 + 420 - 280, sy - 400, ez(t, tk + .1, .4))];
      if (hp[1] < sy - 20) A.insertArm(ctx, { C: C.COL, sh: [hp[0] + 520, hp[1] - 420], hand: hp, k: 2.6, grip: 'open', cuff: '#17585a' }); }
    ctx.restore(); },
};
// ревью 1 (S6, #162–164): совет сидит в креслах плейта (lib0_2.member); коробка стоит на ближнем крае столешницы перед Колетт (левое переднее кресло)
const BOXP = [668, 626], ENGP = [770, 868], ENGP2 = [990, 880], ENGFS = BR.fsAt(868);
const SIT_DY = -18;   // #136: подъём сидящей в момент перехода «стоит -> садится» (сверено по голове в телеметрии)
const at2 = (P, dx, dy) => [P[0] + dx, P[1] + dy];
const colette = (t, o = {}) => member(C.COL, 'L', 0, { light: [0, -1], keys: [[0, 'stone']], sp: 'COLETTE', ...o });
const bgMembers = (t, nod = 0) => [['L', 1, 0], ['L', 2, 1], ['L', 3, 3], ['R', 0, 2], ['R', 1, 3], ['R', 2, 4]].map(([sd, k, i]) =>
  member(C.BG[i], sd, k, { pose: { legs: [], dy: 8 * nod }, keys: [[0, nod > .1 ? 'smile' : 'stone']], look: [sd === 'L' ? .6 : -.6, .2 + .4 * nod] }));
// лестница техпроцессов (экран): синие ступени; slip — время сползания NEXT NODE, ag — второе сползание и трещина; sc — масштаб надписей
function stairs(ctx, t, slip, ag, sc) { const steps = ['22nm', '14nm', '10nm', 'NEXT NODE'], x0 = 360, y0 = 900, sw = 300, sh = 150;
  ctx.save(); ctx.fillStyle = 'rgba(10,14,30,.55)'; ctx.fillRect(260, 120, 1400, 880); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.strokeRect(260, 120, 1400, 880); txt(ctx, 'INTEL — PROCESS ROADMAP', 960, 175, 46, '#cfe0ff', { w: 900 });
  steps.forEach((s, i) => { let dx = 0, dy = 0, crack = 0; if (i === 3) { const u1 = ez(t, slip, .45), u2 = ez(t, ag, .35); dy = u1 * sh * .9 + u2 * sh * .7; dx = -u1 * 30 - u2 * 30; crack = clamp((t - ag - .25) / .2); }
    const X = x0 + i * sw + dx, Y = y0 - (i + 1) * sh + dy; ctx.fillStyle = i === 3 ? '#4a8ae8' : '#2a5ab8'; ctx.fillRect(X, Y, sw, (i + 1) * sh - dy); ctx.strokeRect(X, Y, sw, (i + 1) * sh - dy);
    txt(ctx, s, X + sw / 2, Y + 50, i === 3 ? 40 : 46, '#f0f4ff', { w: 900, max: sw * .9 });
    if (crack > 0) { ctx.strokeStyle = '#0a0a14'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(X + sw * .55, Y); const pts = [[.5, .2], [.62, .38], [.48, .55], [.6, .8]]; pts.slice(0, Math.ceil(pts.length * crack)).forEach(([a, b]) => ctx.lineTo(X + sw * a, Y + (i + 1) * sh * b)); ctx.stroke(); ctx.strokeStyle = INK; }
    if (i === 3 && (t > slip)) A.track(ctx, 'step', [X + sw / 2, Y], 'placed'); });
  void sc; ctx.restore(); }
// чип на постаменте сцены Google (плейт): u — ткань слетела (0..1); tg, tr — таблички спускаются
function chipOnStage(ctx, v, t, u, tg, tr) { const B = toS(v, [960, 690]), k = v.k;
  ctx.save(); ctx.translate(B[0], B[1]); ctx.scale(k, k); ctx.fillStyle = '#1c1c24'; ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.fillRect(-90, -120, 180, 120); ctx.strokeRect(-90, -120, 180, 120);
  ctx.fillStyle = '#3a6ad8'; ctx.fillRect(-80, -200, 160, 80); ctx.strokeRect(-80, -200, 160, 80); ctx.fillStyle = '#c8c8d0'; for (let i = 0; i < 7; i++) { ctx.fillRect(-76 + i * 24, -124, 8, 8); ctx.fillRect(-76 + i * 24, -204, 8, 8); }
  txt(ctx, 'TPU', 0, -160, 46, '#fff', { w: 900 }); ctx.save(); ctx.globalCompositeOperation = 'screen'; glowSpot(ctx, 0, -160, 160, '120,170,255', .35 * u); ctx.restore();
  if (u < 1) { const a = 1 - u; ctx.save(); ctx.translate(60 * u, -300 * E.inCubic(u)); ctx.rotate(.5 * u); ctx.globalAlpha = a; ctx.fillStyle = '#7a1e2c'; ctx.beginPath(); ctx.moveTo(-110, 0); ctx.quadraticCurveTo(-100, -230, 0, -230); ctx.quadraticCurveTo(100, -230, 110, 0); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore(); }
  // ревью 2 #157: таблички рядом над чипом (обе в кадре вставки), не стопкой вверх за край
  [[tg, 'GOVERNMENTS', -150], [tr, 'REGULATED INDUSTRIES', 150]].forEach(([t0, s, px]) => { if (!t0 || t < t0) return; const y = -262 - (1 - E.outBack(clamp((t - t0) / .35))) * 300;
    ctx.strokeStyle = '#2a2420'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(px - 80, y - 22); ctx.lineTo(px - 80, -900); ctx.moveTo(px + 80, y - 22); ctx.lineTo(px + 80, -900); ctx.stroke(); plaque(ctx, px, y, 280, 46, s, { size: 22 }); });
  ctx.restore(); }
// стенд выставки (экран): x — центр, name — компания, sign — табличка на стойке
function booth(ctx, x, name, col, t, sign) { const y = 1010; ctx.save(); ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.beginPath(); ctx.ellipse(x, y, 330, 30, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#2a2e38'; ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.fillRect(x - 300, y - 560, 600, 420); ctx.strokeRect(x - 300, y - 560, 600, 420); ctx.fillStyle = col; ctx.fillRect(x - 300, y - 560, 600, 110); ctx.strokeRect(x - 300, y - 560, 600, 110);
  txt(ctx, name, x, y - 505, 70, '#fff', { w: 900 }); ctx.fillStyle = '#d8d0c0'; ctx.fillRect(x - 260, y - 200, 520, 200); ctx.strokeRect(x - 260, y - 200, 520, 200);
  if (sign) tent(ctx, x, y - 200, 380, sign, { size: 64 }); ctx.restore(); void t; }
// кожанка Дженсена висит на рукояти штурвала (экран): P — рукоять
function jacket(ctx, P, k) { ctx.save(); ctx.translate(P[0], P[1]); ctx.scale(k * .55, k * .55); ctx.fillStyle = '#1a1416'; ctx.strokeStyle = '#000'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(-10, 0); ctx.lineTo(-80, 30); ctx.lineTo(-95, 200); ctx.lineTo(-40, 205); ctx.lineTo(-30, 80); ctx.lineTo(30, 80); ctx.lineTo(40, 205); ctx.lineTo(95, 200); ctx.lineTo(80, 30); ctx.lineTo(10, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = 'rgba(200,200,220,.35)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-6, 6); ctx.lineTo(-6, 80); ctx.stroke(); ctx.restore(); }

export const OVER = {
};
export const SKIP_PROPS = Object.fromEntries(Object.keys(SHOTS).map(k => [k, NOPROP]));
