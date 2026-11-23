// film/shots/ch02.js — постановка гл. 2 «The Bets Only He Would Sign» L003. Ключ плана — 'глава|начало текста' (film/keys.js), рисовальщик x => {...}.
// Помощники глав 0–2 — shots/lib0_2.js. 1993: Дженсен — jensen93 (поло), 2006: jensen97 (тёмный свитер); сооснователи chris, curtis; Sega — sega.
// Руки фигур короче человеческих (228 ед. ≈ 0.46 м): всё, что берут стоя, — на высоте пояса и выше (лента CUDA натянута от коробки к доске).
import { W_, EV, shake, hash01, gauss } from './common.js';
import { templates as T } from 'engine';
import { clamp, lerp, E, W, H, toS, camView, glowSpot, L3, A, INK, RED, NV, FONT, SERIF, NOSKIP, whipV, at, headP, chestP, waistP,
  fgItem, txt, stamp, paperFace, sheetHeld, signOn, neonK, night, coinAt, billAt, person } from './lib0_2.js';
import { BOX, cudaBox, calPage } from './ch00.js';
import * as DN from '../staging/dennys.js';
import * as DT from '../staging/dennys_top.js';
import * as SG from '../staging/sega.js';
import * as N90 from '../staging/nvidia90s.js';
import * as TO from '../staging/toronto.js';

for (const m of [DN, DT, SG, N90, TO]) try { m.L.A(); } catch (e) {}
const C = { J93: L3.jensen93(), J97: L3.jensen97(), CH: L3.chris(), CU: L3.curtis(), SEGA: L3.sega(), ENG: L3.engineer93(), CFO: L3.cfoNv(), GAM: [L3.viewer(), L3.staffer()], TOR: [L3.viewer(), L3.headhunter(1), L3.staffer()] };

// ---------- Denny's: стол (маски нет в разметке) ----------
const DN_TABLE = [[[520, 766], [1404, 766], [1572, 958], [1572, 1040], [346, 1040], [346, 958]], [[862, 600], [1098, 600], [1098, 790], [862, 790]]];   // стол + салфетница/кетчуп
const DN_SIGN = [[385, 236], [612, 284], [610, 344], [392, 340]];
const NAPKIN = A.plane([[786, 354], [1134, 354], [1134, 633], [786, 633]], 300, 240);
// ---------- Sega: стол — плоскость desktop (1100 × 50 ед.) ----------
const DESK = A.plane(SG.L.quad('desktop'), 1100, 50);
// ---------- офис 90-х: доска — плоскость board (492 × 252), календарь — calendar (200 × 160) ----------
const BOARD = A.plane(N90.L.quad('board'), 492, 252), CAL = N90.L.quad('calendar');
const RIBBON = [[1030, 610], [1196, 420]];                                   // лента «CUDA» от верхней коробки к углу доски (плейт)
const ribbonPt = u => [lerp(RIBBON[0][0], RIBBON[1][0], u), lerp(RIBBON[0][1], RIBBON[1][1], u) + Math.sin(u * Math.PI) * 18];

function pcb(ctx, P, w, a = 0, fan = 0) { const h = w * .38; ctx.save(); ctx.translate(...P); ctx.rotate(a);
  ctx.fillStyle = '#2a6a30'; ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, w * .02); ctx.fill(); ctx.lineWidth = w * .012; ctx.strokeStyle = INK; ctx.stroke();
  ctx.fillStyle = '#26262c'; ctx.beginPath(); ctx.roundRect(-w * .46, -h * .44, w * .62, h * .8, w * .03); ctx.fill(); ctx.stroke();
  ctx.save(); ctx.translate(-w * .15, -h * .04); ctx.rotate(fan); ctx.fillStyle = '#5a5a66'; for (let i = 0; i < 6; i++) { ctx.rotate(Math.PI / 3); ctx.beginPath(); ctx.ellipse(w * .08, 0, w * .08, w * .025, 0, 0, Math.PI * 2); ctx.fill(); } ctx.restore();
  ctx.fillStyle = NV; ctx.beginPath(); ctx.arc(-w * .15, -h * .04, w * .03, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#c9a54a'; for (let i = 0; i < 16; i++) ctx.fillRect(-w * .38 + i * w * .045, h * .5, w * .03, h * .08); ctx.restore(); }
function ribbon(ctx, v, cut = 0) { const n = 20, pts = Array.from({ length: n + 1 }, (_, i) => toS(v, ribbonPt(i / n))); ctx.save(); ctx.lineCap = 'round';
  ctx.strokeStyle = '#c22a24'; ctx.lineWidth = 12 * v.k / 2; ctx.beginPath(); pts.forEach((p, i) => (i ? ctx.lineTo(...p) : ctx.moveTo(...p))); ctx.stroke();
  const M = toS(v, ribbonPt(.45)); ctx.translate(M[0], M[1]); ctx.rotate(-.85); const s = v.k / 2; ctx.fillStyle = '#f4f0e4'; ctx.fillRect(-60 * s, -18 * s, 120 * s, 36 * s); ctx.lineWidth = 2 * s; ctx.strokeStyle = INK; ctx.strokeRect(-60 * s, -18 * s, 120 * s, 36 * s);
  txt(ctx, 'CUDA', 0, 1, 26 * s, '#1d3a10'); ctx.restore(); }
// N90 офис с коробкой CUDA и лентой; o.night 0..1
function office90(ctx, v, t, T, o = {}) { const r = N90.draw(ctx, v, t, T, { ...o, back: () => { if (o.solo) return; if (o.cuda !== false) cudaBox(ctx, v, 1); if (o.ribbon) ribbon(ctx, v); if (o.back) o.back(); } }); if (!o.solo && o.night) night(ctx, o.night, '30,26,60'); return r; }

export const SHOTS = {
  // #64 ОБЩИЙ кабинка Denny's 1993, тёплый день: трое за столиком; на «Denny's» загорается неон «DENNY'S» на вывеске за окном (подпись места — ядро)
  "2|Three engineers, a booth at Denny's,": x => { const { ctx, t, T, cam, solo } = x, td = W_(x, "Denny's", 1.82);
    const v = camView({ cx: 960, cy: 540, k: 1 }, cam, .05), on = neonK(t, td - .04);   // ревью 2 #64: без наезда к краю — трое и вывеска в кадре
    const tb = [fgItem(DN.L, 'table', DN_TABLE, 1300, v)];
    ctx.save(); shake(ctx, cam);
    DN.draw(ctx, v, t, T, { solo, back: () => signOn(ctx, v, DN_SIGN, "DENNY'S", { bg: null, col: on > .5 ? '#ffde70' : '#b08a3a', neon: on > .5 ? '#ffb030' : null, on, size: .7, glow: on > .5 ? '255,190,80' : null, glowA: .35 * on }),
      items: tb, cast: [{ C: C.CU, ...DN.L.seat('L2'), view: 'threeQuarter', facing: 1, keys: [[0, 'smile']], look: [.5, .1], pose: { legs: [] }, sp: '' },
        { C: C.J93, ...DN.L.seat('L1'), view: 'threeQuarter', facing: 1, keys: [[0, 'smile']], look: [.6, 0], pose: { legs: [] }, sp: '', R: { k: 1, to: [440, 850] } },
        { C: C.CH, ...DN.L.seat('R1'), view: 'threeQuarter', facing: -1, keys: [[0, 'smile']], look: [-.6, 0], pose: { legs: [] }, sp: '', L: { k: 1, to: [1490, 850] } }] });
    ctx.restore(); },

  // #65 СВЕРХУ салфетка у кофе: на «chip» ручка рисует квадрат чипа; на «Nvidia» пишет под ним «NVIDIA»
  '2|and a graphics chip company called Nvidia.': x => { const { ctx, t, T, cam, solo } = x, tc = W_(x, 'chip', .64), tn = W_(x, 'Nvidia', 1.76);
    if (solo) return; const v = camView({ cx: 960, cy: 500, k: 1.5 }, cam, .25);
    const sq = A.penPath({ pts: [[110, 30], [190, 30], [190, 110], [110, 110], [110, 30]], t0: tc - .1, dur: .5, col: '#1a2a6a', w: 5 });
    const pins = A.penPath({ pts: [[120, 30], [120, 18], [140, 18], [140, 30], [160, 30], [160, 18], [180, 18], [180, 30]], t0: sq.t1, dur: .2, col: '#1a2a6a', w: 4 });
    const word = A.pen({ text: 'NVIDIA', x: 78, y: 160, size: 42, col: '#1a2a6a', t0: tn - .15, dur: .55 });
    const tip = t < pins.t1 + .05 ? (t < sq.t1 ? sq.tip(t) : pins.tip(t)) : word.tip(t);
    ctx.save(); shake(ctx, cam); DT.draw(ctx, v, t, T, {});
    NAPKIN.draw(ctx, v, q => { sq.draw(q, t); pins.draw(q, t); word.draw(q, t); });
    const P = toS(v, NAPKIN.pt(...tip)), wr = A.hand(t, [[tc - .45, null], [tc - .1, P], [9, P]]);
    if (wr.k > .01) { const hp = [lerp(P[0] + 600, P[0] + 40, wr.k), lerp(H + 300, P[1] + 70, wr.k)]; A.insertArm(ctx, { C: C.J93, sh: [hp[0] + 330, hp[1] + 400], hand: hp, k: 2.4, grip: 'fist', held: A.held(A.PROP.pen('#1a1a20', 66), { abs: Math.atan2(P[1] - hp[1], P[0] - hp[0]), id: 'pen' }) }); }
    ctx.restore(); },

  // #67 ОБЩИЙ офис Sega 1993: на «Sega» загорается вывеска «SEGA» над окном; руководитель за столом (подпись места — ядро)
  '2|Its biggest customer, Sega,': x => { const { ctx, t, T, cam, solo } = x, ts = W_(x, 'Sega', 1.12);
    const v = camView({ cx: 960, cy: 470, k: 1.25 }, cam, .4), on = neonK(t, ts - .04);
    ctx.save(); shake(ctx, cam);
    SG.draw(ctx, v, t, T, { solo, back: () => signOn(ctx, v, [[790, 130], [1130, 130], [1130, 200], [790, 200]], 'SEGA', { bg: '#0c1020', col: on > .5 ? '#5ab0ff' : '#2a3a5a', neon: on > .5 ? '#2a8aff' : null, on, frame: '#2a3a6a', glow: on > .5 ? '60,150,255' : null, glowA: .35 * on, size: .7, ls: 10 }),
      cast: [{ C: C.SEGA, ...SG.L.seat('exec'), view: 'front', facing: 1, keys: [[0, 'stone']], sp: '', pose: { legs: [] }, L: { k: 1, to: [925, 552] }, R: { k: 1, to: [995, 552] } }] });
    ctx.restore(); },

  // #68 ВСТАВКА контракт Sega × Nvidia: сверху чертёж следующего чипа («NEXT CHIP»: тот же квадратный чип на кривых поверхностях); на «paying» внизу
  //     зелёный штамп «NEXT CHIP — PAID»; на «wrong» красный крест — ПО ЧЕРТЕЖУ (не по «PAID»), под чертежом штамп «SAME DESIGN»
  //     (ревью 2 #68: крест поверх «PAID» читался как «не оплачено»; штамп резался низом)
  '2|was paying for the next one built the same wrong': x => { const { ctx, t, T: TT, cam, solo } = x, tp = W_(x, 'paying', .1), tw = W_(x, 'wrong', 2);
    if (solo) return; const z = 1 + (cam.z - 1) * .3; ctx.save(); shake(ctx, cam);
    const v = camView({ cx: 960, cy: 560, k: 3 }, cam, .2); SG.draw(ctx, v, t, TT, { blur: 6 });
    const Q = [[580, 40], [1340, 40], [1440, 1040], [480, 1040]].map(([a, b]) => [W / 2 + (a - W / 2) * z, H / 2 + (b - H / 2) * z]);
    A.quad(ctx, null, Q, 800, 1000, (q, w, h) => { paperFace(q, w, h, 'CONTRACT', { size: 64, ty: .065, lines: 0 }); txt(q, 'SEGA × NVIDIA · 1993', w / 2, h * .12, 30, '#3a3030');
      // чертёж: рамка, чип с выпуклой «кривой» крышкой, подпись
      const bx = w * .18, by = h * .17, bw = w * .64, bh = h * .33; q.strokeStyle = '#2a4a8a'; q.lineWidth = 4; q.setLineDash([14, 8]); q.strokeRect(bx, by, bw, bh); q.setLineDash([]);
      q.fillStyle = '#e8eef8'; q.fillRect(bx + 2, by + 2, bw - 4, bh - 4); q.strokeStyle = '#2a4a8a'; q.lineWidth = 5;
      q.strokeRect(bx + bw * .3, by + bh * .22, bw * .4, bh * .5); q.beginPath(); q.moveTo(bx + bw * .3, by + bh * .47); q.quadraticCurveTo(bx + bw * .5, by + bh * .1, bx + bw * .7, by + bh * .47); q.stroke();
      q.beginPath(); q.moveTo(bx + bw * .3, by + bh * .6); q.quadraticCurveTo(bx + bw * .5, by + bh * .36, bx + bw * .7, by + bh * .6); q.stroke();
      for (let i = 0; i < 6; i++) { q.beginPath(); q.moveTo(bx + bw * (.33 + i * .068), by + bh * .72); q.lineTo(bx + bw * (.33 + i * .068), by + bh * .82); q.stroke(); }
      txt(q, 'NEXT CHIP', bx + bw / 2, by + bh * .92, 34, '#2a4a8a');
      q.fillStyle = 'rgba(40,40,50,.32)'; for (let i = 0; i < 3; i++) q.fillRect(w * .1, h * (.53 + i * .035), w * (i === 2 ? .5 : .8), 6);
      if (t >= tp + .15) stamp(q, [w / 2, h * .82], 600, 'NEXT CHIP — PAID', clamp((t - tp - .15) / .12), -.05, '#2a6a3a');
      if (t >= tw) { const k = clamp((t - tw) / .2), k2 = clamp((t - tw - .2) / .15); q.save(); q.strokeStyle = RED; q.lineWidth = 24; q.lineCap = 'round'; q.globalAlpha = .9;
        q.beginPath(); q.moveTo(bx - 10, by - 10); q.lineTo(bx - 10 + (bw + 20) * k, by - 10 + (bh + 20) * k); q.stroke();
        if (k2 > 0) { q.beginPath(); q.moveTo(bx + bw + 10, by - 10); q.lineTo(bx + bw + 10 - (bw + 20) * k2, by - 10 + (bh + 20) * k2); q.stroke(); } q.restore();
        if (t > tw + .35) stamp(q, [w / 2, h * .6], 500, 'SAME DESIGN', clamp((t - tw - .35) / .12), .04); } });
    const pr = A.press(t, { t0: tp + .15, at: [W / 2, H * .82], fs: 3, tip: [0, 40], come: .25 });
    if (pr.k > .01) { const hp = [lerp(W + 200, pr.to[0], pr.k), lerp(-300, pr.to[1], pr.k)]; A.insertArm(ctx, { C: C.SEGA, sh: [hp[0] + 330, hp[1] - 560], hand: hp, k: 3, grip: 'fist', a: Math.PI / 2, held: A.held(A.PROP.stamp(), { abs: Math.PI / 2, id: 'stamp' }) }); }
    ctx.restore(); },

  // #70 СРЕДНИЙ Дженсен у стола босса Sega: на «dead» кладёт чип на стол и отодвигает от себя к боссу
  '2|JENSEN: Our chip is a dead end.': x => { const { ctx, t, T, cam, solo } = x, td = W_(x, 'dead', .86);
    const v = camView({ cx: 860, cy: 520, k: 1.7 }, cam, .35), JP = [700, 840], fJ = SG.fsAt(840), seat = SG.L.seat('exec');
    const put = DESK.pt(360, 38), push = DESK.pt(470, 22), hold = [775, 520], chipP = t < td ? null : t < td + .35 ? [lerp(put[0], push[0], E.inOutCubic((t - td) / .35)), lerp(put[1], push[1], E.inOutCubic((t - td) / .35))] : push;
    const R = A.hand(t, [[0, hold], [td - .3, hold], [td, put], [td + .35, push], [td + .7, null]]);   // ревью 2 #70: чип протянут над столом, кладёт и двигает к боссу
    ctx.save(); shake(ctx, cam);
    SG.draw(ctx, v, t, T, { solo, items: [{ y: 806, draw: c => { if (!chipP) return; const P = toS(v, chipP); c.save(); c.translate(...P); c.scale(1, .6); pcbChip(c, 120 * v.k * fJ / .55); c.restore(); A.track(c, 'chip', P, 'lying'); } }],
      cast: [{ C: C.SEGA, ...seat, view: 'threeQuarter', facing: -1, keys: [[0, 'stone']], look: [-.5, .3], sp: '', pose: { legs: [] } },
        { C: C.J93, at: JP, fs: fJ, view: 'threeQuarter', facing: 1, lean: .12, keys: [[0, 'neutral', { eyes: 'dot', brows: [10, .5], mouth: 'flat' }]], look: [.5, .3], R, heldR: t < td ? A.held(q => { q.scale(1, .9); pcbChip(q, 150); }, { abs: 0, id: 'chip' }) : null }] });
    ctx.restore(); },

  // #71 ВСТАВКА контракт: на «Cancel» Дженсен сам рвёт контракт пополам; на «else» пододвигает чужую визитку
  '2|Cancel our contract. Hire someone else.': x => { const { ctx, t, T, cam, solo } = x, tc = W_(x, 'Cancel', 0), te = W_(x, 'else', 2);
    if (solo) return; const z = 1 + (cam.z - 1) * .4; ctx.save(); shake(ctx, cam);
    const v = camView({ cx: 960, cy: 560, k: 3 }, cam, .2); SG.draw(ctx, v, t, T, { blur: 6 });
    const tear = E.outCubic(clamp((t - tc - .1) / .45)), cx = W / 2, cy = H * .5, pw = 520 * z, ph = 660 * z;
    for (const sd of [-1, 1]) { ctx.save(); ctx.translate(cx + sd * (6 + 230 * tear) * z, cy + 40 * tear * z); ctx.rotate(sd * .22 * tear); ctx.beginPath(); ctx.moveTo(-pw / 2 * (sd < 0 ? 1 : 0), -ph / 2);
      if (sd < 0) { ctx.rect(-pw / 2, -ph / 2, pw / 2, ph); } else ctx.rect(0, -ph / 2, pw / 2, ph); ctx.clip(); ctx.translate(-pw / 2, -ph / 2); paperFace(ctx, pw, ph, 'CONTRACT', { size: 60 * z, ty: .1, lines: 5 }); txt(ctx, 'SEGA × NVIDIA', pw / 2, ph * .2, 30 * z, '#3a3030'); ctx.restore(); }
    // кисти держат края листа и тянут в стороны
    const yH = cy - ph * .38 + 40 * tear * z;
    A.insertArm(ctx, { C: C.J93, sh: [cx - (60 + 230 * tear) * z - 260, yH + 480], hand: [cx - (60 + 230 * tear) * z, yH], k: 2.6 * z, grip: 'pinch', a: -.3 });
    const card = te - .35, cw = 300 * z, cardP = [lerp(W + 300, cx + 360 * z, E.outCubic(clamp((t - card) / .4))), cy + 260 * z];
    if (t > card) { ctx.save(); ctx.translate(...cardP); ctx.rotate(-.06); ctx.fillStyle = '#f8f6ee'; ctx.fillRect(-cw / 2, -cw * .29, cw, cw * .58); ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.strokeRect(-cw / 2, -cw * .29, cw, cw * .58);
      ctx.fillStyle = '#2a4a8a'; ctx.fillRect(-cw * .4, -cw * .18, cw * .2, cw * .2); ctx.fillStyle = 'rgba(40,40,50,.4)'; for (let i = 0; i < 3; i++) ctx.fillRect(-cw * .12, -cw * .16 + i * cw * .1, cw * .5, cw * .03); ctx.restore(); A.track(ctx, 'card', cardP, 'lying'); }
    const rh = t < card ? [cx + (60 + 230 * tear) * z, yH] : [cardP[0] - 120 * z, cardP[1] + 20 * z];
    A.insertArm(ctx, { C: C.J93, sh: [rh[0] + 260, rh[1] + 480], hand: rh, k: 2.6 * z, grip: t < card ? 'pinch' : 'open', a: t < card ? -2.8 : -2.4 });
    ctx.restore(); },

  // #72 КРУПНО босс Sega: на «yourself» снимает очки (подпись «SEGA EXECUTIVE» — ядро)
  '2|SEGA: You flew here to fire yourself?': x => { const { ctx, t, T, cam, solo } = x, ty = W_(x, 'yourself', 1.28);
    const seat = SG.L.seat('exec'), fs = seat.fs, v = camView({ cx: 960, cy: 420, k: 2.6 }, cam, .25), head = [seat.at[0], seat.at[1] - 470 * fs];
    const off = E.inOutCubic(clamp((t - ty + .05) / .4)), R = A.hand(t, [[ty - .35, null], [ty - .02, at(head, 90 * fs, 0)], [ty + .4, at(head, 160 * fs, 220 * fs)], [9, at(head, 160 * fs, 220 * fs)]]);
    ctx.save(); shake(ctx, cam);
    SG.draw(ctx, v, t, T, { solo, blur: 3, cast: [{ C: C.SEGA, ...seat, view: 'front', facing: 1, keys: [[0, 'question'], [ty + .2, 'stone']], look: [-.15, 0], pose: { legs: [], glassesOff: off }, R,
      heldR: off > .3 ? A.held(q => { q.lineWidth = 3; q.strokeStyle = '#141014'; q.beginPath(); q.ellipse(14, -18, 20, 14, 0, 0, Math.PI * 2); q.stroke(); q.beginPath(); q.ellipse(14, 18, 20, 14, 0, 0, Math.PI * 2); q.stroke(); }, { abs: -.3, id: 'glasses' }) : null }] });
    ctx.restore(); },

  // #73 СРЕДНИЙ оба у стола: на переднем крае стола крупная карточка-расписка «OWED» (красным); на «payment» Дженсен переворачивает её —
  //     «SHARES IN NVIDIA» (зелёным); босс Sega поднимает брови (ревью 2 #73: расписки не было видно, сделка без слов не читалась)
  '2|JENSEN: Yes. And turn your last payment': x => { const { ctx, t, T, cam, solo } = x, tp = W_(x, 'payment', 1.52);
    const v = camView({ cx: 930, cy: 500, k: 1.6 }, cam, .25), JP = [760, 840], fJ = SG.fsAt(840), seat = SG.L.seat('exec');
    const f = E.inOutCubic(clamp((t - tp + .15) / .4)), CARD = [[872, 548], [1212, 548], [1226, 606], [858, 606]], edge = [884, 600];
    const R = A.hand(t, [[tp - .6, null], [tp - .2, edge], [tp + .25, at(edge, 0, -18)], [tp + .6, null]]);
    ctx.save(); shake(ctx, cam);
    SG.draw(ctx, v, t, T, { solo, items: [{ y: 806, draw: c => { if (solo) return; A.quad(c, v, CARD, 680, 200, (q, w, h) => { q.save(); q.translate(0, h / 2); q.scale(1, Math.max(.04, Math.abs(Math.cos(Math.PI * f)))); q.translate(0, -h / 2);
        const back = f > .5; q.fillStyle = back ? '#e8f0dc' : '#f4f0e4'; q.fillRect(0, 0, w, h); q.lineWidth = 6; q.strokeStyle = INK; q.strokeRect(3, 3, w - 6, h - 6);
        txt(q, back ? 'SHARES IN NVIDIA' : 'OWED: $5,000,000', w / 2, h / 2, back ? 86 : 78, back ? '#1d5a2a' : RED, { max: w * .9 }); q.restore(); }); A.track(c, 'note', toS(v, [1040, 577]), 'lying'); } }],
      cast: [{ C: C.SEGA, ...seat, view: 'threeQuarter', facing: -1, keys: [[0, 'neutral', { eyes: 'dot', mouth: 'flat' }], [tp + .4, 'neutral', { eyes: 'wide', brows: [22, .2], mouth: 'o' }]], look: [-.3, .45], sp: '', pose: { legs: [] } },
        { C: C.J93, at: JP, fs: fJ, view: 'threeQuarter', facing: 1, lean: .12, keys: [[0, 'talk'], [tp + .3, 'smug']], look: [.5, .3], R, grip: { R: 'pinch' } }] });
    ctx.restore(); },

  // #76 ОБЩИЙ офис 90-х ночью: инженер за столом и Дженсен у доски работают в темноте; на «alive» лампы загораются одна за другой — люди в свету
  '2|and it kept Nvidia alive.': x => { const { ctx, t, T, cam, solo } = x, ta = W_(x, 'alive', .82);
    const v = camView({ cx: 960, cy: 520, k: 1.12 }, cam, .4), l1 = A.lampK(t, ta - .06, { dur: .12, flicker: .5 }), l2 = A.lampK(t, ta + .22, { dur: .12, flicker: .5 }), B = N90.L.seat('bench');
    const JP = [1140, 880], fJ = N90.fsAt(880), wr = Math.sin(t * 9) * 6;
    ctx.save(); shake(ctx, cam); office90(ctx, v, t, T, { solo, cuda: false, night: .85 - .38 * l1 - .37 * l2,
      cast: [{ ...A.seated({ C: C.ENG, seat: B.at, fs: B.fs, view: 'threeQuarter', facing: 1, chair: false }), pose: { legs: [] }, keys: [[0, 'neutral'], [ta + .1, 'smile']], look: [.5, .3], sp: '',
          L: { k: 1, to: [B.at[0] + 120 * B.fs, B.at[1] - 60 * B.fs + wr * .5] }, R: { k: 1, to: [B.at[0] + 170 * B.fs, B.at[1] - 70 * B.fs - wr * .5] } },
        { C: C.J93, at: JP, fs: fJ, view: 'threeQuarter', facing: -1, keys: [[0, 'calm'], [ta + .2, 'smile']], look: [-.5, -.2], sp: '', R: { k: 1, to: chestP(JP, fJ, -120) } }] });
    if (!solo) for (const [P, k] of [[[580, 48], l1], [[1310, 48], l2]]) if (k > 0) { const S = toS(v, P); glowSpot(ctx, S[0], S[1] + 20, 520 * v.k, '255,226,160', .35 * k); }
    ctx.restore(); },

  // #77 СРЕДНИЙ инженер с кружкой -> вип-пан к Дженсену: на «Thirty» Дженсен стучит пальцем по календарю «30 DAYS LEFT»
  '2|ENGINEER: How long have we got?': x => { const { ctx, t, T, cam, solo, s } = x, tw = s.whip?.t ?? 1.111, t30 = W_(x, 'Thirty', 1.11);
    // ревью 2 #77: Дженсен левее календаря, кисть стучит по левому краю листа (не через лицо, «30 DAYS LEFT» открыт)
    const v = whipV(x, { cx: 600, cy: 560, k: 2 }, { cx: 1330, cy: 470, k: 2 }, tw), EP = [580, 880], fE = N90.fsAt(880), JP = [1196, 735], fJ = N90.fsAt(735);
    const tapP = [1296, 338], taps = [t30, t30 + .22, t30 + .44], tap = taps.reduce((a, q) => a + gauss(t, q, .05), 0), grip = [1222, 452];
    const R = A.hand(t, [[t30 - .45, null], [t30 - .1, grip], [9, grip]]), tip = at(tapP, -10 + 10 * tap, 4 - 4 * tap), hp = R.to || grip, ang = Math.atan2(tip[1] - hp[1], tip[0] - hp[0]), plen = Math.hypot(tip[0] - hp[0], tip[1] - hp[1]) / fJ;
    ctx.save(); shake(ctx, cam);
    office90(ctx, v, t, T, { solo, cuda: false, night: .35, back: () => A.quad(ctx, v, CAL, 200, 160, (q, w, h) => calPage(q, w, h, 30)),
      cast: [{ C: C.ENG, at: EP, fs: fE, view: 'threeQuarter', facing: 1, keys: [[0, 'worried']], look: [.6, -.1], R: { k: 1, to: chestP(EP, fE, 70) }, heldR: A.held(A.PROP.mug(), { abs: -Math.PI / 2, id: 'mug' }) },
        { C: C.J93, at: JP, fs: fJ, view: 'threeQuarter', facing: 1, keys: [[0, 'calm']], look: [.5, -.5], R, grip: { R: 'fist' }, heldR: R.k > .6 ? A.held(q => { q.lineCap = 'round'; q.beginPath(); q.moveTo(-14, 0); q.lineTo(plen, 0); q.lineWidth = 17; q.strokeStyle = INK; q.stroke(); q.lineWidth = 10; q.strokeStyle = '#b8864a'; q.stroke(); }, { abs: ang, id: 'pointer' }) : null }] });
    if (!solo && t > t30) glowSpot(ctx, ...toS(v, tapP), 40 * v.k, '255,240,200', .25 * tap);
    ctx.restore(); },

  // #78 ШАБЛОН календарь: листок «1993» висит с первого кадра; к «six» он срывается — под ним «2006» (ревью 2 #78, S9: 0.9 с пустой стены)
  '2|In two thousand six,': x => { const { ctx, t, s, solo } = x; if (solo) return; const t6 = W_(x, 'six', 1.03);
    T.year(ctx, t, { dur: s.dur, pages: ['1993', '2006'], tearAt: [Math.max(.2, t6 - .4)] }); },

  // #79 ОБЩИЙ офис 2006: Дженсен слева от коробок с полной тачкой денег (колесо у коробки); на «fortune» опрокидывает тачку — купюры дугой
  //     летят в верхнюю коробку «CUDA», над её краем растёт зелёная куча, тачка пустеет; на «never» за окном проходят геймеры, не глядя
  //     (ревью 2 #79: Дженсен стоял «в кресле», тачка была пустой, деньги появлялись в коробке сами)
  '2|he spent a fortune on something gamers would never': x => { const { ctx, t, T, cam, solo } = x, tf = W_(x, 'fortune', .48), tn = W_(x, 'never', 2.12);
    const v = camView({ cx: 900, cy: 560, k: 1.45 }, cam, .25), fJ = N90.fsAt(850), tip = E.inOutCubic(clamp((t - tf + .2) / .4)) * (1 - .25 * clamp((t - tf - 1.4) / .5));
    const wheel = [800, 800], s = fJ * 1.25, a = .38 * tip, M = q => { const x0 = -q[0] * s, y0 = q[1] * s; return [wheel[0] + x0 * Math.cos(a) - y0 * Math.sin(a), wheel[1] + x0 * Math.sin(a) + y0 * Math.cos(a)]; };
    const hand = M([300, -300]), JP = [M([300, -300])[0] - 135, 850], lip = M([-60, -130]), TOPB = [940, 566], pour = clamp((t - tf) / 1.1), load = 1 - pour;
    const pile = clamp((t - tf - .15) / 1);
    ctx.save(); shake(ctx, cam);
    office90(ctx, v, t, T, { solo, back: () => {
      // геймеры за окном: идут влево, не поворачивая головы (клип по стеклу)
      const S0 = toS(v, [1640, 140]), S1 = toS(v, [1910, 520]); ctx.save(); ctx.beginPath(); ctx.rect(S0[0], S0[1], S1[0] - S0[0], S1[1] - S0[1]); ctx.clip();
      [0, 1].forEach(i => { const t0 = tn - .5 + i * .25, wk = A.walk(t, { C: C.GAM[i], path: [[2000 + i * 70, 560], [1560 + i * 70, 560]], t0, t1: t0 + 1.6, fs: .26, view: 'side', facing: -1 });
        if (t > t0) person(ctx, v, t, T, { C: C.GAM[i], at: wk.at, fs: wk.fs, view: wk.view, facing: wk.facing, pose: wk.pose, swing: wk.swing, keys: [[0, 'neutral']], sp: '', look: [-.4, .2], light: [0, -1] }); });
      ctx.restore();
      // куча денег над краем верхней коробки (растёт по мере высыпания)
      if (!solo && pile > 0) { const P = toS(v, TOPB), k = v.k; ctx.save(); ctx.fillStyle = '#7fb06a'; ctx.strokeStyle = '#2e5a2a'; ctx.lineWidth = 2 * k; ctx.beginPath(); ctx.ellipse(P[0], P[1] + 2 * k, 58 * k, 26 * k * pile, 0, Math.PI, 0); ctx.fill(); ctx.stroke();
        for (let i = 0; i < 7; i++) if (pile > i / 8) billAt(ctx, [P[0] + (hash01(i + 40) - .5) * 90 * k, P[1] - 4 * k - hash01(i + 60) * 18 * k * pile], 34 * k, (hash01(i) - .5) * 1.6); ctx.restore(); } },
      items: [{ y: 830, draw: c => { if (solo) return; const W0 = toS(v, wheel), k = v.k * s; c.save(); c.translate(...W0); c.rotate(a); c.scale(-k, k);   // тачка: колесо у коробки, ручки у Дженсена (зеркально)
          c.lineWidth = 6; c.strokeStyle = INK; c.fillStyle = '#5a6a7a'; c.beginPath(); c.moveTo(-60, -130); c.lineTo(170, -160); c.lineTo(150, -40); c.lineTo(-20, -30); c.closePath(); c.fill(); c.stroke();
          if (load > .02) { c.fillStyle = '#7fb06a'; c.beginPath(); c.ellipse(55, -150, 110, 14 + 30 * load, -.12, Math.PI, 0); c.fill(); c.stroke(); for (let i = 0; i < 5; i++) if (load > i / 6) billAt(c, [-10 + i * 32, -160 - 18 * load], 54, -.3 + i * .2); }
          c.beginPath(); c.moveTo(150, -60); c.lineTo(300, -300); c.moveTo(130, -110); c.lineTo(290, -292); c.stroke(); c.fillStyle = '#2a2a30'; c.beginPath(); c.arc(-30, 0, 38, 0, Math.PI * 2); c.fill(); c.stroke(); c.restore();
          // купюры: дугой от кромки тачки в верхнюю коробку, ниже края коробки — не видны (упали внутрь)
          if (tip > .5 && pour < 1) { const B = toS(v, TOPB), L0 = toS(v, lip); c.save(); c.beginPath(); c.rect(-W, -H, 3 * W, B[1] + H); c.clip();
            for (let i = 0; i < 18; i++) { const u = ((t - tf) * 1.6 + hash01(i)) % 1, tx = B[0] + (hash01(i + 9) - .5) * 80 * v.k; if ((t - tf) * 1.6 + hash01(i) > 1.6 + pour) continue;
              billAt(c, [lerp(L0[0], tx, u), lerp(L0[1], B[1] + 20 * v.k, u) - 130 * v.k * Math.sin(Math.PI * u)], 30 * v.k, u * 6 + i); } c.restore(); }
          A.track(c, 'barrow', W0, 'placed'); } }],
      cast: [{ C: C.J97, at: JP, fs: fJ, view: 'threeQuarter', facing: 1, lean: .18, keys: [[0, 'calm'], [tf + .3, 'smile']], look: [.6, .2], R: { k: 1, to: at(hand, 4, -2) }, grip: { R: 'fist' } }] });
    ctx.restore(); },

  // #80 СРЕДНИЙ финдиректор у доски с графиком: на «flat» указка ведёт по плоской линии «CUDA REVENUE» (подпись «3 YEARS» — ядро)
  '2|CFO: Three years. Still flat.': x => { const { ctx, t, T, cam, solo } = x, tf = W_(x, 'flat', 1.82);
    const v = camView({ cx: 1020, cy: 430, k: 1.8 }, cam, .35), CP = [1290, 820], fC = N90.fsAt(820);
    const u = clamp((t - tf + .1) / .7), tipB = [lerp(80, 420, E.inOutSine(u)), 196], tipP = BOARD.pt(...tipB), hand = [1200, 470], ang = Math.atan2(tipP[1] - hand[1], tipP[0] - hand[0]);
    ctx.save(); shake(ctx, cam);
    office90(ctx, v, t, T, { solo, back: () => BOARD.draw(ctx, v, (q, w, h) => { q.strokeStyle = '#1c2a6a'; q.lineWidth = 3; q.beginPath(); q.moveTo(60, 30); q.lineTo(60, 210); q.lineTo(460, 210); q.stroke();
        q.strokeStyle = '#2a7a2a'; q.lineWidth = 5; q.beginPath(); q.moveTo(64, 196); q.lineTo(450, 194); q.stroke(); txt(q, 'CUDA REVENUE', 250, 60, 30, '#1c2a6a', { font: "'Segoe Print', 'Comic Sans MS', cursive", wt: 700 });
        ['2006', '2007', '2008', '2009'].forEach((y, i) => txt(q, y, 80 + i * 120, 232, 16, '#1c2a6a', { wt: 700 })); }),
      cast: [{ C: C.CFO, at: CP, fs: fC, view: 'threeQuarter', facing: -1, keys: [[0, 'worried'], [tf, 'annoyed']], look: [-.7, -.2], R: { k: 1, to: hand },
        heldR: A.held(q => { q.lineWidth = 4; q.strokeStyle = '#6a4a2a'; q.lineCap = 'round'; const L = Math.hypot(tipP[0] - hand[0], tipP[1] - hand[1]) / fC; q.beginPath(); q.moveTo(-10, 0); q.lineTo(L, 0); q.stroke(); }, { abs: ang, id: 'pointer' }) }] });
    ctx.restore(); },

  // #82 КРУПНО Дженсен: на «forecast» вырывает лист «FORECAST» из папки финдиректора
  '2|JENSEN: Then leave it out of the forecast.': x => { const { ctx, t, T, cam, solo } = x, tf = W_(x, 'forecast', 1);
    const v = camView({ cx: 1150, cy: 500, k: 2.1 }, cam, .3), CP = [985, 880], fC = N90.fsAt(880), JP = [1255, 880], fJ = N90.fsAt(880);
    const fold = chestP(CP, fC, 180), grab = tf - .15, out = t > grab;
    const R = A.hand(t, [[grab - .4, null], [grab, at(fold, 30, -50 * fC)], [grab + .35, at(chestP(JP, fJ, -110), 0, 70 * fJ)], [9, at(chestP(JP, fJ, -110), 0, 70 * fJ)]]);
    ctx.save(); shake(ctx, cam);
    office90(ctx, v, t, T, { solo, night: .25,
      cast: [{ C: C.CFO, at: CP, fs: fC, view: 'threeQuarter', facing: 1, keys: [[0, 'worried'], [tf + .1, 'surprised']], look: [.6, 0], sp: '', L: { k: 1, to: at(fold, -40, 10) }, R: { k: 1, to: at(fold, 40, 10) },
          after: (c, o) => { const P = [(o.hl[0] + o.hr[0]) / 2, (o.hl[1] + o.hr[1]) / 2 - 40 * o.s]; c.save(); c.translate(...P); c.scale(o.s, o.s); c.fillStyle = '#c8a050'; c.fillRect(-80, -50, 160, 110); c.lineWidth = 3; c.strokeStyle = INK; c.strokeRect(-80, -50, 160, 110);
            if (!out) { c.fillStyle = '#f4f0e4'; c.fillRect(-60, -90, 120, 70); c.strokeRect(-60, -90, 120, 70); txt(c, 'FORECAST', 0, -72, 18, INK); } c.restore();
            for (const q of [o.hl, o.hr]) { c.fillStyle = INK; c.beginPath(); c.arc(q[0], q[1], 12 * o.s, 0, Math.PI * 2); c.fill(); } } },
        { C: C.J97, at: JP, fs: fJ, view: 'threeQuarter', facing: -1, keys: [[0, 'calm'], [tf, 'smug']], look: [-.6, .1], R, grip: { R: 'pinch' }, heldR: out ? sheetHeld('FORECAST', { w: 120, abs: -.2, dx: -60, dy: -20 }) : null }] });
    ctx.restore(); },

  // #83 ВСТАВКА коробка CUDA: на «company» Дженсен кладёт лист в коробку и закрывает крышку
  '2|Keep it in the company.': x => { const { ctx, t, cam, solo } = x, tc = W_(x, 'company', .68);
    if (solo) return; const z = 1 + (cam.z - 1) * .4; ctx.save(); shake(ctx, cam); ctx.translate(W / 2, H / 2); ctx.scale(z, z); ctx.translate(-W / 2, -H / 2);
    ctx.fillStyle = '#c8a07a'; ctx.fillRect(-200, -200, W + 400, H + 400); ctx.fillStyle = '#a8805a'; ctx.fillRect(-200, 820, W + 400, 500);
    const drop = tc - .45, lid = E.inOutCubic(clamp((t - tc + .2) / .35));
    // коробка: фасад с CUDA, внутренность, лист падает внутрь
    ctx.fillStyle = '#5a3a1c'; ctx.beginPath(); ctx.moveTo(560, 420); ctx.lineTo(1360, 420); ctx.lineTo(1300, 520); ctx.lineTo(620, 520); ctx.closePath(); ctx.fill();
    const sy = t < drop ? 0 : E.inCubic(clamp((t - drop) / .25)); if (t >= drop && t < drop + .25) {   // ревью 2 #83: до отпуска лист только в кисти
      ctx.save(); ctx.beginPath(); ctx.rect(400, 0, 1100, 500); ctx.clip(); ctx.save(); ctx.translate(lerp(1000, 960, sy), lerp(300, 520, sy)); ctx.rotate(.1); paperFace(ctx, 220, 160, 'FORECAST', { size: 28, ty: .2, lines: 4 }); ctx.restore(); ctx.restore(); }
    ctx.fillStyle = '#c8945a'; ctx.fillRect(620, 520, 680, 420); ctx.lineWidth = 8; ctx.strokeStyle = INK; ctx.strokeRect(620, 520, 680, 420); txt(ctx, 'CUDA', 960, 730, 150, '#1d2a14', { ls: 12 });
    for (const sd of [-1, 1]) { const a = lerp(sd * -2.3, 0, lid), hx = sd < 0 ? 620 : 1300; ctx.save(); ctx.translate(hx, 520); ctx.scale(1, Math.cos(a) * -1 || -.01); ctx.fillStyle = '#b8844a'; ctx.fillRect(sd < 0 ? 0 : -340, 0, 340, 200 * .5 + 2); ctx.strokeRect(sd < 0 ? 0 : -340, 0, 340, 102); ctx.restore(); }
    const hp = A.hand(t, [[drop - .4, [1700, -200]], [drop, [1060, 300]], [drop + .2, [1080, 280]], [tc - .2, [1250, 380]], [tc + .15, [1150, 500]], [tc + .5, [1700, -200]]]).to || [1700, -200];
    A.insertArm(ctx, { C: C.J97, sh: [hp[0] + 380, hp[1] - 430], hand: hp, k: 2.6, grip: t < drop ? 'pinch' : 'open', a: 2.2,
      held: t < drop ? A.held(q => { q.rotate(-2.2 + .1); q.translate(-90, -10); paperFace(q, 85, 62, 'FORECAST', { size: 11, ty: .2, lines: 3 }); }, { abs: 0, id: 'sheet' }) : null });
    ctx.restore(); },

  // #84 ОБЩИЙ зал конкурса Торонто 2012: на экране «CAT? DOG?» с картинками (подпись места — ядро)
  '2|In twenty twelve, a team in Toronto': x => { const { ctx, t, T, cam, solo } = x, tt = W_(x, 'Toronto', 1.72);
    if (solo) return; const v = camView({ cx: 960, cy: 500, k: 1.15 }, cam, .4), k = E.outBack(clamp((t - .3) / .4));
    ctx.save(); shake(ctx, cam); TO.draw(ctx, v, t, T, {});
    TO.screen(ctx, v, (q, w, h) => { q.fillStyle = '#10141c'; q.fillRect(0, 0, w, h);
      [['CAT?', '#e8a040', .27], ['DOG?', '#7ab0e0', .73]].forEach(([s, col, fx], i) => { q.save(); q.translate(w * fx, h * .45); q.scale(k, k);
        q.fillStyle = '#2a3040'; q.fillRect(-w * .18, -h * .32, w * .36, h * .5); q.strokeStyle = col; q.lineWidth = 6; q.strokeRect(-w * .18, -h * .32, w * .36, h * .5);
        q.fillStyle = col; q.beginPath(); q.ellipse(0, -h * .04, w * .07, h * .12, 0, 0, Math.PI * 2); q.fill();
        if (i === 0) { q.beginPath(); q.moveTo(-w * .06, -h * .12); q.lineTo(-w * .045, -h * .22); q.lineTo(-w * .02, -h * .14); q.moveTo(w * .06, -h * .12); q.lineTo(w * .045, -h * .22); q.lineTo(w * .02, -h * .14); q.fill(); }
        else { q.beginPath(); q.ellipse(-w * .07, -h * .06, w * .025, h * .08, .3, 0, Math.PI * 2); q.ellipse(w * .07, -h * .06, w * .025, h * .08, -.3, 0, Math.PI * 2); q.fill(); }
        txt(q, s, 0, h * .34, h * .14, '#f4ecd8'); q.restore(); }); }, 1);
    // ревью 1 #84: команда из Торонто — трое в первом ряду зала (со спины), смотрят на экран; на «Toronto» один вскидывает кулак, у соседа раскрытый ноутбук на коленях
    const team = [[660, 900, 0], [775, 905, 1], [890, 900, 2]].map(([x0, y0, i]) => { const P = [x0, y0], fs = TO.fsAt(y0) * .9;
      return { ...A.seated({ C: C.TOR[i], seat: P, fs, view: 'back', facing: 1, chair: false }), pose: { legs: [] }, keys: [[0, 'neutral']], sp: '', light: [0, -1],
        ...(i === 1 ? { L: { k: 1, to: [x0 - 60 * fs, y0 - 150 * fs] }, R: { k: 1, to: [x0 + 60 * fs, y0 - 150 * fs] } } : {}),
        ...(i === 2 ? { R: A.hand(t, [[tt - .3, null], [tt, [x0 + 70 * fs, y0 - 640 * fs]], [9, [x0 + 70 * fs, y0 - 640 * fs]]]) } : {}) }; });
    for (const c of team.sort((a, b) => a.at[1] - b.at[1])) person(ctx, v, t, T, c);
    ctx.restore(); },

  // #86 ВСТАВКА две игровые видеокарты на подиуме: на «two» обе карты на подиуме; на «cards» на них ложится медаль «1»
  '2|on two Nvidia gaming cards.': x => { const { ctx, t, T, cam, solo } = x, t2 = W_(x, 'two', .52), tc = W_(x, 'cards', 1.7);
    if (solo) return; const z = 1 + (cam.z - 1) * .4; ctx.save(); shake(ctx, cam);
    TO.draw(ctx, camView({ cx: 960, cy: 470, k: 1.7 }, { ...cam, dx: 0 }, .2), t, T, { blur: 3 });   // ревью 1 #86: сцена зала ImageNet (L10) за подиумом, не звёзды
    ctx.translate(W / 2, H / 2); ctx.scale(z, z); ctx.translate(-W / 2, -H / 2);
    ctx.save(); ctx.globalCompositeOperation = 'screen'; const sp = ctx.createRadialGradient(960, 300, 0, 960, 300, 900); sp.addColorStop(0, 'rgba(255,240,210,.35)'); sp.addColorStop(1, 'rgba(255,240,210,0)'); ctx.fillStyle = sp; ctx.fillRect(0, 0, W, H); ctx.restore();
    ctx.fillStyle = '#4a3a2c'; ctx.beginPath(); ctx.moveTo(260, 640); ctx.lineTo(1660, 640); ctx.lineTo(1760, 1080); ctx.lineTo(160, 1080); ctx.closePath(); ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = INK; ctx.stroke();   // подиум
    ctx.fillStyle = '#6a5440'; ctx.fillRect(160, 1000, 1600, 80);
    [[640, -1], [1280, 1]].forEach(([cx, sd], i) => { const k = 1 + .04 * Math.sin(Math.PI * clamp((t - t2 + .05 - i * .08) / .25));   /* ревью 2 #86: карты с первого кадра, на «two» — лёгкий подскок */ ctx.save(); ctx.translate(cx, 640 - 120 * (1 - k)); ctx.globalAlpha = clamp(k * 2); ctx.scale(1, .75); pcb(ctx, [0, 0], 560, sd * .04, t * 6); ctx.restore(); });
    const m = A.toss(t, { t0: tc - .4, from: [960, -200], to: [960, 600], h: 0, dur: .38, spin: 0, flat: 1, bounce: .2 });
    if (t > tc - .4) { const P = m.P; ctx.save(); ctx.strokeStyle = '#2a5ab0'; ctx.lineWidth = 18; ctx.beginPath(); ctx.moveTo(P[0] - 70, P[1] - 200); ctx.lineTo(P[0], P[1] - 60); ctx.lineTo(P[0] + 70, P[1] - 200); ctx.stroke();
      ctx.fillStyle = '#e8c04a'; ctx.beginPath(); ctx.arc(P[0], P[1], 90, 0, Math.PI * 2); ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = '#7a5a14'; ctx.stroke(); txt(ctx, '1', P[0], P[1] + 6, 110, '#7a5a14'); ctx.restore(); A.track(ctx, 'medal', P, m.state === 'landed' ? 'lying' : 'air');
      if (m.state === 'landed') glowSpot(ctx, P[0], P[1], 300, '255,230,150', .35 * Math.exp(-(t - tc + .02) * 5)); }
    ctx.restore(); },

  // #87 ШАБЛОН карта мира: на «Every» на суше загораются булавки лабораторий (Северная Америка, Китай, Корея, Япония, Тайвань, Сингапур, Индия),
  //     от них пунктиры тянутся к «SANTA CLARA» (ревью 2 #87: булавки висели в Тихом океане, ярлык срезался)
  '2|Every AI lab on Earth noticed.': x => { const { ctx, t, s, cam, solo } = x; if (solo) return; const te = W_(x, 'Every', 0);
    const CA = [-121.95, 37.35], labs = [[-122.3, 47.6], [-74, 40.7], [-79.4, 43.7], [-71.1, 42.4], [-97.7, 30.3], [-123.1, 49.3], [116.4, 39.9], [121.5, 31.2], [114.1, 22.5], [126.98, 37.57], [139.7, 35.7], [135.5, 34.7], [121.5, 25], [103.8, 1.35]];
    const z = 1 + (cam.z - 1) * .25; ctx.save(); ctx.translate(W / 2, H / 2); ctx.scale(z, z); ctx.translate(-W / 2, -H / 2);
    T.map(ctx, t, { dur: s.dur, view: { c: [-165, 30], span: 245 }, focus: [-165, 32], zoom: 1.04, labels: [{ text: 'USA', at: [-100, 40], size: 30 }, { text: 'CHINA', at: [104, 33], size: 30 }, { text: 'JAPAN', at: [138, 39], size: 22 }],
      pins: [{ id: 'ca', label: 'SANTA CLARA', at: CA, t0: .02, side: -1 }, ...labs.map((p, i) => ({ id: 'l' + i, label: '', at: p, t0: te + .05 + i * .05 }))],
      routes: labs.map((p, i) => ({ from: p, to: CA, t0: te + .3 + i * .05, t1: te + .9 + i * .05, bend: .12 * (i % 2 ? 1 : -1), arrow: true })) });
    ctx.restore(); },

  // #90 ВСТАВКА коробка CUDA в паутине: на «money» из щели коробки сыплются монеты
  '2|Every year CUDA lost money,': x => { const { ctx, t, T, cam, solo } = x, tm = W_(x, 'money', 1.06);
    if (solo) return; const v = camView({ cx: 948, cy: 640, k: 2.8 }, cam, .25);
    ctx.save(); shake(ctx, cam); office90(ctx, v, t, T, { night: .45 });
    const slot = toS(v, [948, 655]); ctx.fillStyle = '#140c06'; ctx.fillRect(slot[0] - 60 * v.k / 2.8 * 2, slot[1] - 6, 120 * v.k / 2.8 * 2, 12);
    // ревью 1 #90: деньги УХОДЯТ в коробку (CUDA ест деньги): монеты падают сверху в щель и пропадают в ней; над щелью — «−$»
    for (let i = 0; i < 16; i++) { const t0 = tm - .5 + i * .07, u = (t - t0) / .45, lid = toS(v, [948, 572])[1]; if (u <= 0 || u >= 1) continue; const P = [slot[0] + (hash01(i + 3) - .5) * 60 * (1 - u), lerp(lid - 620, lid + 30, u * u)];
      ctx.save(); ctx.beginPath(); ctx.rect(-500, -500, W + 1000, lid + 500);   /* монета исчезает в щели крышки */ ctx.clip(); coinAt(ctx, P, 22 * v.k / 2.8 * 1.6, u * 8 + i); ctx.restore(); }
    if (t > tm) txt(ctx, '−$', slot[0] + 230 * v.k / 2.8, slot[1] - 150 * v.k / 2.8, 90 * v.k / 2.8 * E.outBack(clamp((t - tm) / .25)), '#d0453a');
    ctx.restore(); },

  // #91 СРЕДНИЙ коробка «CUDA», перевязанная красной лентой с бантом, на столе; финдиректор (слева) на «sensible» подносит к ленте
  //     КРУПНЫЕ ножницы, лезвия раскрываются вокруг ленты (ревью 2 #91: ножниц не было, лента висела в воздухе)
  '2|cutting it was the sensible call.': x => { const { ctx, t, T, cam, solo } = x, ts = W_(x, 'sensible', .76);
    const v = camView({ cx: 1150, cy: 540, k: 1.9 }, cam, .2), CP = [990, 860], fC = N90.fsAt(860);
    const rest = chestP(CP, fC, 40), near = SNIP.grip, g = A.hand(t, [[0, rest], [ts - .35, rest], [ts + .05, near], [9, near]]);
    const sc = g.to || rest, open = t < ts ? .25 : .55 + .35 * Math.sin(clamp((t - ts) / .6) * Math.PI * 3);
    ctx.save(); shake(ctx, cam);
    office90(ctx, v, t, T, { solo, cuda: false, night: .2, items: deskBox(v, solo, [{ y: 2000, draw: c => { if (!solo) scissorsAt(c, v, sc, t < ts - .3 ? -.9 : lerp(-.9, 0, clamp((t - ts + .3) / .35)), open); } }]),
      cast: [{ C: C.CFO, at: CP, fs: fC, view: 'threeQuarter', facing: 1, keys: [[0, 'neutral', { eyes: 'dot', mouth: 'flat' }]], look: [.6, .1], sp: '', R: { k: 1, to: at(sc, -6, 4) }, grip: { R: 'fist' } }] });
    ctx.restore(); },

  // #92 КРУПНО: на «wouldn't» ладонь Дженсена (справа от коробки) накрывает лезвия у самой ленты, он забирает ножницы у финдиректора и
  //     поднимает их к себе — лента цела (ревью 2 #92: ножниц не было, «останавливает разрез» не читался)
  "2|Only one man wouldn't make it.": x => { const { ctx, t, T, cam, solo } = x, tw = W_(x, "wouldn't", .8);
    const v = camView({ cx: 1160, cy: 520, k: 2.1 }, cam, .15), CP = [990, 860], fC = N90.fsAt(860), JP = [1322, 870], fJ = N90.fsAt(870);
    const near = SNIP.grip, blade = SNIP.blade, mine = [1262, 452], take = E.inOutCubic(clamp((t - tw - .15) / .45));
    const sc = [lerp(near[0], mine[0], take), lerp(near[1], mine[1], take)], ang = lerp(0, -1.9, take), mine0 = t >= tw + .15;
    const J = A.hand(t, [[tw - .35, null], [tw, blade], [tw + .15, blade], [tw + .6, at(mine, 40, 0)], [9, at(mine, 40, 0)]]);
    const CR = mine0 ? A.hand(t, [[tw + .15, at(near, -6, 4)], [tw + .5, null]]) : { k: 1, to: at(near, -6, 4) };
    ctx.save(); shake(ctx, cam);
    office90(ctx, v, t, T, { solo, cuda: false, night: .2, items: deskBox(v, solo, [{ y: 2000, draw: c => { if (!solo) scissorsAt(c, v, sc, ang, mine0 ? .05 : .55); } }]),
      cast: [{ C: C.CFO, at: CP, fs: fC, view: 'threeQuarter', facing: 1, keys: [[0, 'neutral', { eyes: 'dot', mouth: 'flat' }], [tw + .2, 'neutral', { eyes: 'wide', brows: [22, .2], mouth: 'o' }]], look: [.6, .1], sp: '', R: CR, grip: { R: 'fist' } },
        { C: C.J97, at: JP, fs: fJ, view: 'threeQuarter', facing: -1, keys: [[0, 'calm']], look: [-.6, .1], sp: '', L: J.k ? J : { k: 0 }, grip: { L: 'open' } }] });
    ctx.restore(); },
};
// ---------- #91–#92: коробка «CUDA» с лентой на левом краю стола (плейт), спинка кресла плейта — маска поверх; ножницы ----------
const DBOX = { x0: 1146, x1: 1244, top: 450, face: 466, bot: 568 }, SNIP = { grip: [1072, 520], blade: [1150, 516] };
const CHAIR_BACK90 = [[[1210, 540], [1226, 522], [1300, 519], [1326, 538], [1330, 620], [1300, 642], [1232, 642], [1210, 620]]];
function deskBox(v, solo, extra = []) { if (solo) return extra; return [{ y: 700, draw: c => { const { x0, x1, top, face, bot } = DBOX, P = q => toS(v, q), k = v.k;
    c.save(); c.lineJoin = 'round'; c.lineWidth = 3 * k; c.strokeStyle = INK;
    const poly = (pts, f) => { c.beginPath(); pts.map(P).forEach((p, i) => (i ? c.lineTo(...p) : c.moveTo(...p))); c.closePath(); c.fillStyle = f; c.fill(); c.stroke(); };
    poly([[x0, face], [x0 + 10, top], [x1 + 10, top], [x1, face]], '#d8a868'); poly([[x0, face], [x1, face], [x1, bot], [x0, bot]], '#c8945a'); poly([[x1, face], [x1 + 10, top], [x1 + 10, bot - 10], [x1, bot]], '#9a6a3a');
    const S = P([(x0 + x1) / 2 - 22, face + 28]); txt(c, 'CUDA', S[0], S[1], 19 * k, '#1d2a14', { ls: 2 });
    // лента: вертикальная полоса, горизонтальная полоса, бант
    c.strokeStyle = RED; c.lineWidth = 5 * k; c.lineCap = 'butt'; const L = (a, b) => { c.beginPath(); c.moveTo(...P(a)); c.lineTo(...P(b)); c.stroke(); };
    L([x0 + 66, face], [x0 + 66, bot]); L([x0, face + 50], [x1, face + 50]); L([x0 + 71, top + 7], [x0 + 66, face]);
    const B = P([x0 + 71, top + 4]); c.fillStyle = RED; c.strokeStyle = INK; c.lineWidth = 1.5 * k; for (const sd of [-1, 1]) { c.beginPath(); c.ellipse(B[0] + sd * 9 * k, B[1] - 3 * k, 9 * k, 5 * k, sd * .4, 0, Math.PI * 2); c.fill(); c.stroke(); }
    c.restore(); A.track(c, 'box', P([(x0 + x1) / 2, face]), 'placed'); } }, ...extra]; }
// ножницы (плейт): P — кольца в кисти, ang — направление лезвий (0 — вправо), open 0..1
function scissorsAt(c, v, P, ang, open) { const S = toS(v, P), s = v.k * 1.05; c.save(); c.translate(...S); c.rotate(ang); c.scale(s, s); c.lineWidth = 3; c.strokeStyle = INK;
  for (const sd of [-1, 1]) { c.save(); c.translate(14, 0); c.rotate(sd * open * .32); c.fillStyle = '#d4d8e0'; c.beginPath(); c.moveTo(0, -4); c.lineTo(78, sd * 2); c.lineTo(0, 5); c.closePath(); c.fill(); c.stroke(); c.restore();
    c.save(); c.translate(14, 0); c.rotate(sd * open * .32); c.fillStyle = '#c22a24'; c.beginPath(); c.ellipse(-14, sd * 8, 11, 7, 0, 0, Math.PI * 2); c.fill(); c.stroke(); c.restore(); }
  c.fillStyle = '#8a8e96'; c.beginPath(); c.arc(14, 0, 3.5, 0, Math.PI * 2); c.fill(); c.stroke(); c.restore(); A.track(c, 'scissors', S, 'held'); }
function scissorsDraw(q, open) { q.lineWidth = 3; q.strokeStyle = INK; for (const sd of [-1, 1]) { q.save(); q.rotate(sd * open * .25); q.fillStyle = '#c8ccd4'; q.beginPath(); q.moveTo(8, -3); q.lineTo(70, 0); q.lineTo(8, 4); q.closePath(); q.fill(); q.stroke();
  q.fillStyle = '#c22a24'; q.beginPath(); q.ellipse(-6, sd * 9, 9, 6, 0, 0, Math.PI * 2); q.fill(); q.stroke(); q.restore(); } }
function pcbChip(c, w) { const h = w * .8; c.fillStyle = '#2a2a30'; c.fillRect(-w / 2, -h / 2, w, h); c.lineWidth = Math.max(1, w * .04); c.strokeStyle = INK; c.strokeRect(-w / 2, -h / 2, w, h);
  c.fillStyle = '#c9a54a'; for (let i = 0; i < 6; i++) { c.fillRect(-w / 2 - w * .08, -h / 2 + h * (.1 + i * .15), w * .08, h * .06); c.fillRect(w / 2, -h / 2 + h * (.1 + i * .15), w * .08, h * .06); }
  c.fillStyle = NV; c.fillRect(-w * .3, -h * .1, w * .6, h * .2); }

export const OVER = {};
export const SKIP_PROPS = Object.fromEntries(Object.keys(SHOTS).map(k => [k, NOSKIP]));
export const FLASH = {};
