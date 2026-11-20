// film/shots/ch02.js — постановка гл. 2 «Two Exits» (исполнитель A). Ключ плана — 'глава|начало текста' (film/keys.js).
// Рисовальщик плана: x => {...}, x = { ctx, s, t, d, T, cam, camAt, solo, API }. Время — только слова (W_/W0), s.snap, s.ev (EV), s.whip.
// Локации: L05 MIT (staging/mit.js), L06 OpenAI-2015 (openai15.js), L07 OpenAI-2020 (openai20.js), L08 Anthropic-2021 (ant21.js), L11 ТВ-студия (tvstudio.js),
// L10 xAI (xai.js), L12 суд (court.js); L15 завод снаружи и L16 Colossus внутри (исполнитель B — только импорт), L21 кабинет Альтмана (B).
// Шаблоны (T-*) и 3D-планы (#82, #85 — scenes3d.js) — у аниматика / 3D-агента.
import { clamp, lerp, E } from 'engine';
import { W, H, camView, toS, lerpView, cover, soft, glowSpot, plate, polyMask, masked, blurred } from '../staging/common.js';
import { inOutExpo, gauss, env, W_, W0, EV, shake, whipU, WHIP_DUR } from './common.js';
import { person, musk, dario, daniela, altman, analyst1, aide2, guest } from '../chars_L2.js';
import { student, reporter, user, worker, foreman, clerk, judge, staffA, staffB, staffC } from '../chars_A.js';
import * as PR from '../props.js';
import * as PA from '../props_A.js';
import { finger, caption, sleeve, marker, ots, split, doorSlam } from '../staging/kitA.js';
import * as SB from '../staging/starbase.js';
import * as MI from '../staging/mit.js';
import * as O15 from '../staging/openai15.js';
import * as O20 from '../staging/openai20.js';
import * as A21 from '../staging/ant21.js';
import * as TV from '../staging/tvstudio.js';
import * as XA from '../staging/xai.js';
import * as CT from '../staging/court.js';
import * as CX from '../staging/colossus_ext.js';
import * as CI from '../staging/colossus_int.js';
import * as AL from '../staging/altman.js';

const C = { MUSK: musk(), ALT: altman(), DAR: dario(), DAN: daniela(), STU: student(), REP: reporter(), USER: user(), WORK: worker(), FORE: foreman(), CLERK: clerk(), JUDGE: judge(),
  SA: staffA(), SB: staffB(), SC: staffC(), AU1: analyst1(), AU2: aide2(), AU3: guest() };
const whipV = (x, va, vb, tw) => lerpView(camView(va, { ...x.cam, dx: 0 }, .2, .4), camView(vb, { ...x.cam, dx: 0 }, .2, .4), clamp(whipU(x.t, tw)));
const at = (P, dx, dy) => [P[0] + dx, P[1] + dy];
const mk = (c, P, sc, a = .3) => { c.save(); c.translate(P[0], P[1]); c.rotate(a); c.fillStyle = '#1c2a6a'; c.fillRect(-6 * sc, -70 * sc, 12 * sc, 80 * sc); c.fillStyle = '#e8e4da'; c.fillRect(-7 * sc, -10 * sc, 14 * sc, 40 * sc); c.restore(); };   // маркер в кисти

// ---------- L05 MIT ----------
const audience = (o = {}) => MI.CFG.seats.map((P, i) => i === 2 && o.noStudent ? null : ({ C: [C.AU1, C.SA, C.STU, C.AU3, C.SC][i], at: P, fs: MI.CFG.seatFs, pin: 'seat', stance: 'sitR', view: 'back', facing: 1, keys: [[0, 'neutral']], mouth: 'flat', sp: i === 2 ? 'STUDENT' : '', y: 1000, ...(i === 2 ? o.student || {} : {}) }));
const muskMIT = (o = {}) => ({ C: C.MUSK, at: MI.CFG.musk, view: 'threeQuarter', facing: -1, sp: 'MUSK', keys: [[0, 'talk']], look: [-.3, .2], L: { k: 1, to: [790, 525] }, ...o });
// мультяшный чертёнок на слайде: k — проявление, wink 0..1
function imp(x, cx, cy, r, k, wink) { if (k <= 0) return; x.save(); x.globalAlpha = clamp(k); x.translate(cx, cy); x.scale(.6 + .4 * k, .6 + .4 * k); x.lineJoin = 'round'; x.lineWidth = r * .06; x.strokeStyle = '#2a0a0a';
  for (const sd of [-1, 1]) { x.beginPath(); x.moveTo(sd * r * .55, -r * .6); x.quadraticCurveTo(sd * r * .95, -r * 1.2, sd * r * .75, -r * 1.45); x.quadraticCurveTo(sd * r * .5, -r * 1.0, sd * r * .25, -r * .85); x.closePath(); x.fillStyle = '#f2e6d0'; x.fill(); x.stroke(); }
  x.beginPath(); x.arc(0, 0, r, 0, Math.PI * 2); x.fillStyle = '#d83a2a'; x.fill(); x.stroke();
  for (const sd of [-1, 1]) { if (sd > 0 && wink > .5) { x.beginPath(); x.moveTo(r * .2, -r * .15); x.quadraticCurveTo(r * .38, -r * .28, r * .56, -r * .15); x.stroke(); continue; }
    x.beginPath(); x.ellipse(sd * r * .38, -r * .15, r * .14, r * .2, 0, 0, Math.PI * 2); x.fillStyle = '#fff'; x.fill(); x.stroke(); x.beginPath(); x.arc(sd * r * .38 + r * .04, -r * .12, r * .07, 0, 7); x.fillStyle = '#111'; x.fill(); }
  x.beginPath(); x.moveTo(-r * .5, r * .3); x.quadraticCurveTo(0, r * .75, r * .5, r * .3); x.quadraticCurveTo(0, r * .5, -r * .5, r * .3); x.fillStyle = '#fff'; x.fill(); x.stroke(); x.restore(); }
function slideTitle(x, w, h) { x.fillStyle = '#f6f0e2'; x.fillRect(0, 0, w, h); x.fillStyle = '#7a1e1e'; x.fillRect(0, 0, w, h * .03);
  x.font = `800 ${Math.round(h * .085)}px Georgia, serif`; x.fillStyle = '#2a1a10'; x.textAlign = 'center'; x.fillText('ARTIFICIAL INTELLIGENCE', w / 2, h * .17, w * .9);
  x.font = `italic 600 ${Math.round(h * .07)}px Georgia, serif`; x.fillStyle = '#7a1e1e'; x.fillText('"summoning the demon"', w / 2, h * .9, w * .9); x.fillStyle = 'rgba(40,30,20,.3)'; x.fillRect(w * .2, h * .22, w * .6, 2); }

// ---------- L06 OpenAI 2015 ----------
const muskO = (o = {}) => ({ C: C.MUSK, at: O15.CFG.musk, fs: O15.fsAt(O15.CFG.musk[1]), view: 'threeQuarter', facing: 1, sp: 'MUSK', keys: [[0, 'neutral']], ...o });
const altO = (o = {}) => ({ C: C.ALT, at: O15.CFG.altman, fs: O15.fsAt(O15.CFG.altman[1]), view: 'threeQuarter', facing: -1, sp: 'ALTMAN', keys: [[0, 'neutral']], ...o });
// надписи на доске (плоскость 433 × 260): k1 — «OpenAI — nonprofit», k2 — стрелка и TESLA, zero — жирный ноль (0..1, 1..2 — второй обвод)
function boardText(x, w, h, o = {}) { const { k1 = 1, k2 = 0, zero = 0 } = o;
  marker(x, 'OpenAI — nonprofit', w * .06, h * .2, h * .12, k1);
  if (k2 > 0) { x.save(); x.strokeStyle = '#b02020'; x.lineWidth = h * .025; x.lineCap = 'round'; const u = clamp(k2 * 1.6); x.beginPath(); x.moveTo(w * .22, h * .3); x.lineTo(w * .22 + w * .14 * u, h * .3 + h * .3 * u); x.stroke();
    if (u >= 1) { x.beginPath(); x.moveTo(w * .36, h * .6); x.lineTo(w * .31, h * .57); x.moveTo(w * .36, h * .6); x.lineTo(w * .345, h * .54); x.stroke(); } x.restore(); marker(x, 'TESLA', w * .38, h * .7, h * .14, clamp((k2 - .55) / .45), '#b02020'); }
  if (zero > 0) { x.save(); x.strokeStyle = '#141414'; x.lineCap = 'round'; x.lineWidth = h * .05; x.beginPath(); x.ellipse(w * .72, h * .55, w * .1, h * .3, 0, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * clamp(zero)); x.stroke();
    if (zero > 1) { x.strokeStyle = '#b02020'; x.lineWidth = h * .025; x.beginPath(); x.ellipse(w * .72, h * .55, w * .15, h * .38, .1, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * clamp(zero - 1)); x.stroke(); } x.restore(); } }
const BOARD_ZERO = [1062 + 433 * .72, 285 + 260 * .55];   // ноль на доске (пиксели плейта)

// ---------- L07 OpenAI 2020 ----------
const darioBox = (o = {}) => ({ C: C.DAR, at: O20.CFG.dario, fs: O20.fsAt(O20.CFG.dario[1]), view: 'threeQuarter', facing: -1, sp: 'DARIO', keys: [[0, 'neutral']], look: [-.2, .8], y: 900, ...o });
const boxIn = (sc, label) => (c, P) => PA.box(c, P[0], P[1] + 60 * sc, 230 * sc, { open: 0, label });
const danBox = (P, o = {}) => ({ C: C.DAN, at: P, fs: O20.fsAt(P[1]), view: 'threeQuarter', facing: 1, sp: 'DANIELA', keys: [[0, 'neutral']], L: { k: 1, to: [P[0] - 70, P[1] - 330] }, R: { k: 1, to: [P[0] + 70, P[1] - 330] },
  under: (c, r) => {}, heldR: (c, Q, sc) => PA.box(c, Q[0] - 70 * sc, Q[1] + 70 * sc, 200 * sc, { open: 0, tape: 1, label: 'D.A.' }), ...o });

// ---------- L08 Anthropic 2021 ----------
const seated = (Cx, P, o = {}) => ({ C: Cx, at: P, pin: 'seat', stance: 'sitR', fs: A21.CFG.fs, view: 'threeQuarter', y: 900, ...o });

export const SHOTS = {
  // ===== L05 MIT =====
  '2|In 2014, Musk stood up at MIT': x => { const { ctx, t, T, cam, solo } = x, v = camView(MI.views.wide, cam, .25, .4);   // ОБЩИЙ аудитория: Маск у кафедры говорит в зал, зрители спиной в первом ряду (подпись MIT · 2014 — ядро)
    const g = Math.sin(t * 2.2);
    ctx.save(); shake(ctx, cam);
    MI.stage(ctx, v, t, T, { solo, back: c => MI.slide(c, v, slideTitle), cast: [muskMIT({ R: { k: .8 + .2 * g, to: [960, 560 + 20 * g] } }), ...audience()] });
    ctx.restore(); },
  '2|"summoning the demon."': x => { const { ctx, t, T, cam, solo, s } = x, v = camView(MI.views.slide, cam, .1, .4), td = W_(x, 'demon', s.snap ?? .7);   // ВСТАВКА экран слайда: на «demon» на слайде проявляется мультяшный чертёнок и подмигивает
    if (solo) return; ctx.save(); shake(ctx, cam);
    MI.stage(ctx, v, t, T, { back: c => MI.slide(c, v, (q, w, h) => { slideTitle(q, w, h); imp(q, w * .5, h * .52, h * .22, E.outBack(clamp((t - td) / .3)), gauss(t, td + .45, .12) > .3 ? 1 : 0); }) });
    ctx.restore(); },
  "2|STUDENT: So you're against AI?": x => { const { ctx, t, T, cam, solo, s } = x, tw = s.whip?.t ?? 1.5, ta = W_(x, 'AI', EV(x, 1, .64)), tb = W_(x, 'badly', tw + 1.4);   // ОБРАТНАЯ: студентка в первом ряду (спиной) тянет руку, на «AI» встаёт -> вип-пан на MUSK: на «badly» разводит руками и показывает в зал
    const v = whipV(x, MI.views.over, MI.views.musk, tw), hand = E.outBack(clamp(t / .35)), up = E.inOutCubic(clamp((t - ta) / .4)), sp = E.outBack(clamp((t - tb + .1) / .3)), [mx, my] = MI.CFG.musk;
    ctx.save(); shake(ctx, cam);
    MI.stage(ctx, v, t, T, { solo, back: c => MI.slide(c, v, slideTitle), cast: [
      muskMIT({ keys: [[0, 'neutral'], [tw, 'talk'], [tb, 'smirk']], look: t < tw ? [.2, .3] : [-.2, .3], L: { k: 1, to: lerp(0, 1, sp) > .5 ? [mx - 170, my - 330] : [790, 525] }, R: { k: sp, to: [mx + 160, my - 300] } }),
      ...audience({ student: { pose: { dy: -150 * up }, R: { k: hand, to: [MI.CFG.student[0] + 60, MI.CFG.student[1] - 420] } } })] });
    ctx.restore(); },
  // ===== L06 OpenAI 2015 =====
  '2|In 2015 he co-founded a lab called OpenAI,': x => { const { ctx, t, T, cam, solo, s } = x, v = camView(O15.views.wide, cam, .25, .4), to = W_(x, 'OpenAI', s.snap ?? 2.38);   // ОБЩИЙ лофт: Маск у доски; на «OpenAI» маркер пишет «OpenAI — nonprofit»
    const k1 = clamp((t - to + .5) / .9), hx = 1062 + 433 * (.08 + .5 * k1), hy = 285 + 260 * .22;
    ctx.save(); shake(ctx, cam);
    O15.loft(ctx, v, t, T, { solo, back: c => O15.board(c, v, (q, w, h) => boardText(q, w, h, { k1 })), cast: [muskO({ keys: [[0, 'neutral'], [to, 'smirk']], look: [.8, -.3], R: { k: 1, to: t > to - .6 ? [hx + 4 * Math.sin(t * 20), hy + 6] : [hx - 40, hy + 60] }, heldR: mk })] });
    ctx.restore(); },
  '2|with Sam Altman.': x => { const { ctx, t, T, cam, solo, s } = x, v = camView(O15.views.altman, cam, .2, .4), ta = W_(x, 'Altman', s.snap ?? .94), [ax, ay] = O15.CFG.altman;   // КРУПНО Альтман: на «Altman» входит в кадр справа (подпись SAM ALTMAN — ядро)
    const inn = E.outCubic(clamp((t - ta + .45) / .5));
    ctx.save(); shake(ctx, cam);
    O15.loft(ctx, v, t, T, { solo, blur: 3, back: c => O15.board(c, v, (q, w, h) => boardText(q, w, h)), cast: [altO({ at: [lerp(ax + 520, ax, inn), ay], keys: [[0, 'neutral'], [ta + .2, 'smile']], look: [-.4, -.1], pose: { dy: -6 * Math.abs(Math.sin(t * 9)) * (1 - inn) } })] });
    ctx.restore(); },
  '2|Musk pledged up to a billion dollars.': x => { const { ctx, t, T, cam, solo, s } = x, v = camView(O15.views.two, cam, .2, .35), tb = W_(x, 'billion', s.snap ?? 1.22);   // СРЕДНИЙ рукопожатие над чеком: Маск и Альтман жмут руки; на «billion» разворачивается гигантский чек $1,000,000,000 (держат за края)
    const M = [1000, 735], A = [1300, 738], un = E.outCubic(clamp((t - tb) / .35)), shk = Math.sin(t * 10) * 6, HS = [1150, 470 + shk];
    ctx.save(); shake(ctx, cam);
    const r = O15.loft(ctx, v, t, T, { solo, back: c => O15.board(c, v, (q, w, h) => boardText(q, w, h)), cast: [
      muskO({ at: M, fs: O15.fsAt(M[1]), keys: [[0, 'smile'], [tb, 'smug']], look: [.6, 0], R: { k: 1, to: HS }, L: { k: 1, to: [1020, 600] } }),
      altO({ at: A, fs: O15.fsAt(A[1]), keys: [[0, 'smile'], [tb, 'wow']], look: [-.6, 0], L: { k: 1, to: [HS[0] + 6, HS[1] + 4] }, R: { k: 1, to: [1290, 600] } })] });
    if (r[0] && r[1] && un > 0) { const L = r[0].hl, R = r[1].hr, w = (R[0] - L[0]) * 1.06;   // чек держат за края: левая кисть Маска, правая — Альтмана
      PA.bigCheck(ctx, (L[0] + R[0]) / 2, L[1] + w * .2, w, { unroll: un, amount: '$1,000,000,000' });
      for (const P of [L, R]) { ctx.fillStyle = '#141014'; ctx.beginPath(); ctx.arc(P[0], P[1], 12 * r[0].s, 0, Math.PI * 2); ctx.fill(); } }
    ctx.restore(); },
  '2|ALTMAN: A billion?': x => { const { ctx, t, T, cam, solo, s } = x, tw = s.whip?.t ?? 1.0, te = W_(x, 'Eventually', tw + .05);   // КРУПНО Альтман поднимает бровь -> вип-пан на MUSK: на «Eventually» Маск подмигивает
    const v = whipV(x, { cx: 1330, cy: 390, k: 2.6 }, { cx: 990, cy: 390, k: 2.6 }, tw);
    ctx.save(); shake(ctx, cam);
    O15.loft(ctx, v, t, T, { solo, blur: 3, back: c => O15.board(c, v, (q, w, h) => boardText(q, w, h)), cast: [muskO({ keys: [[0, 'neutral'], [te + .1, 'wink']], look: [.5, 0] }), altO({ keys: [[0, 'question']], look: [-.6, -.1] })] });
    ctx.restore(); },
  '2|Under oath this year': x => { const { ctx, t, T, cam, solo, s } = x, t38 = W_(x, 'thirty-eight', s.snap ?? 2.88);   // ВСТАВКА гигантский чек: нули падают по одному со стуком; на «thirty-eight» остаётся $38,000,000 (подпись MUSK TESTIMONY, 2026 — ядро)
    if (solo) return; const v = camView(O15.views.board, cam, .1, .3);
    ctx.save(); shake(ctx, cam);
    O15.loft(ctx, v, t, T, { blur: 6 });
    const cx = W / 2, cy = H * .52, w = 1500;   // чек лежит на столе (снизу — край столешницы)
    ctx.fillStyle = '#7a4a26'; ctx.fillRect(0, H * .8, W, H * .2); ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(0, H * .8, W, 10);
    PA.bigCheck(ctx, cx, cy, w, { amount: ' ', words: '', box: false, a: -.02 });
    // сумма: «$1,000,000,000» -> символы 1..5 («1,000») падают по одному -> на «thirty-eight» вписывается «38» = «$38,000,000»
    const A0 = '$1,000,000,000', fall = i => { const t0 = .7 + (i - 1) * ((t38 - .9) / 5); return t - t0; };
    ctx.save(); ctx.font = `900 120px 'Courier New', monospace`; ctx.textBaseline = 'middle'; ctx.textAlign = 'center'; const cw = 72, x0 = cx - cw * (A0.length - 1) / 2 + 40, ay = cy - 40;
    const sh = E.inOutCubic(clamp((t - t38 + .25) / .25)), shift = sh * cw * 3, g = sh * cw * 1.5;   // «,000,000» сдвигается на место, вся сумма — к центру
    for (let i = 0; i < A0.length; i++) { let X = x0 + i * cw + g, Y = ay, a = 0, al = 1;
      if (i >= 1 && i <= 5) { const u = fall(i); if (u > 0) { Y += 900 * u * u; a = u * 2.5 * (i % 2 ? 1 : -1); al = clamp(1 - u * 1.2); } }
      else if (i > 5) X -= shift;
      if (al <= 0) continue; ctx.save(); ctx.globalAlpha = al; ctx.translate(X, Y); ctx.rotate(a); ctx.fillStyle = '#141414'; ctx.fillText(A0[i], 0, 0); ctx.restore(); }
    const k38 = E.outBack(clamp((t - t38) / .2)); if (k38 > 0) { ctx.save(); ctx.translate(x0 + cw * 1.5 + g, ay); ctx.scale(k38, k38); ctx.fillStyle = '#a01818'; ctx.fillText('38', 0, 0); ctx.restore(); }
    ctx.restore(); ctx.restore(); },
  '2|then suggested folding the lab into Tesla.': x => { const { ctx, t, T, cam, solo, s } = x, v = camView({ cx: 1200, cy: 420, k: 3.0 }, cam, .1, .35), tt = W_(x, 'Tesla', s.snap ?? 1.68);   // ВСТАВКА доска: на «Tesla» маркер рисует стрелку от «OpenAI» к надписи TESLA (рука Маска с маркером)
    if (solo) return; const k2 = clamp((t - tt + .55) / .9);
    ctx.save(); shake(ctx, cam);
    O15.loft(ctx, v, t, T, { back: c => O15.board(c, v, (q, w, h) => boardText(q, w, h, { k2 })) });
    const u = clamp(k2 * 1.6), tip = k2 < .55 ? [1062 + 433 * (.22 + .14 * u), 285 + 260 * (.3 + .3 * u)] : [1062 + 433 * (.38 + .25 * clamp((k2 - .55) / .45)), 285 + 260 * .7], P = toS(v, tip);
    ots(ctx, t, T, { C: C.MUSK, who: 'musk', side: 'R', hand: [P[0] + 30, P[1] + 70], light: O15.CFG.light, held: (c, Q, k) => mk(c, [Q[0] - 26, Q[1] - 64], k * 1.4, -.4) });
    ctx.restore(); },
  '2|MUSK: Merge with Tesla.': x => { const { ctx, t, T, cam, solo, s } = x, tw = s.whip?.t ?? 1.07, tt = W_(x, 'Tesla', EV(x, 1, .4)), tn = W_(x, 'No', tw + .05);   // СРЕДНИЙ двое у доски (вечер): на «Tesla» Маск хлопает ладонью по доске -> вип-пан на ALTMAN: на «No» качает головой, руки на груди
    const v = whipV(x, { cx: 1060, cy: 400, k: 2.3 }, { cx: 1330, cy: 400, k: 2.3 }, tw), slap = E.outBack(clamp((t - tt + .15) / .15)), no = t > tn ? Math.sin((t - tn) * 18) * Math.exp(-(t - tn) * 2) : 0, [ax, ay] = O15.CFG.altman;
    ctx.save(); shake(ctx, cam);
    O15.loft(ctx, v, t, T, { solo, evening: 1, back: c => O15.board(c, v, (q, w, h) => boardText(q, w, h, { k2: 1 })), cast: [
      muskO({ keys: [[0, 'talk'], [tt, 'fury']], look: [.8, -.2], R: { k: slap, to: [1150, 450] } }),
      altO({ keys: [[0, 'stone'], [tn, 'annoyed']], look: [-.5, 0], turn: .12 * no, L: { k: 1, to: [ax + 40, ay - 360] }, R: { k: 1, to: [ax - 40, ay - 350] } })] });
    if (!solo && t > tt && t < tt + .3) { const P = toS(v, [1150, 440]); glowSpot(ctx, P[0], P[1], 90 * v.k, '255,230,190', .4 * (1 - (t - tt) / .3)); }
    ctx.restore(); },
  '2|MUSK: Then your odds are zero.': x => { const { ctx, t, T, cam, solo, s } = x, v = camView({ cx: 1110, cy: 395, k: 2.5 }, cam, .2, .4), tz = W_(x, 'zero', s.snap ?? .5);   // КРУПНО Маск у доски: на «zero» рисует на доске жирный ноль
    const z = clamp((t - tz + .25) / .5), a = -Math.PI / 2 + Math.PI * 2 * z, hp = [BOARD_ZERO[0] + Math.cos(a) * 43, BOARD_ZERO[1] + Math.sin(a) * 78];
    ctx.save(); shake(ctx, cam);
    O15.loft(ctx, v, t, T, { solo, evening: 1, back: c => O15.board(c, v, (q, w, h) => boardText(q, w, h, { k2: 1, zero: z })), cast: [muskO({ keys: [[0, 'talk'], [tz + .5, 'smug']], look: [.9, -.1], R: { k: 1, to: z > 0 && z < 1 ? hp : [BOARD_ZERO[0] - 60, BOARD_ZERO[1] + 60] }, heldR: mk })] });
    ctx.restore(); },
  '2|ALTMAN: Zero?': x => { const { ctx, t, T, cam, solo, s } = x, tw = s.whip?.t ?? .82, tz = W_(x, /^Zero/, null) ?? 0, t2 = tw + .02, z = 1 + clamp((t - t2) / .5);   // СВЕРХКРУПНО ноль на доске -> вип-пан: на втором «Zero» Маск обводит его ещё раз (красным)
    const v = whipV(x, { cx: BOARD_ZERO[0], cy: BOARD_ZERO[1], k: 4.2 }, { cx: 1120, cy: 395, k: 2.6 }, tw), a = -Math.PI / 2 + Math.PI * 2 * clamp(z - 1), hp = [BOARD_ZERO[0] + Math.cos(a) * 65, BOARD_ZERO[1] + Math.sin(a) * 99];
    ctx.save(); shake(ctx, cam);
    O15.loft(ctx, v, t, T, { solo, evening: 1, back: c => O15.board(c, v, (q, w, h) => boardText(q, w, h, { k2: 1, zero: t > t2 ? z : 1 })), cast: [muskO({ keys: [[0, 'smug']], look: [.9, -.1], R: { k: 1, to: t > t2 && z < 2 ? hp : [BOARD_ZERO[0] - 150, BOARD_ZERO[1] + 210] }, heldR: (c, P, sc) => mk(c, P, sc) })] });
    ctx.restore(); },
  '2|In 2018 he left the board.': x => { const { ctx, t, T, cam, solo, s } = x, v = camView(O15.views.box, cam, .1, .35), tl = W_(x, 'left', s.snap ?? 1.14);   // ВСТАВКА табличка в коробку: на «left» табличка E. MUSK — CO-CHAIR падает в картонную коробку (её отпускает рука Маска)
    if (solo) return; const [bx, by] = O15.CFG.box, B = toS(v, [bx, by]), u = clamp((t - tl) / .35), BW = 130 * v.k;
    ctx.save(); shake(ctx, cam);
    O15.loft(ctx, v, t, T, {});
    PA.box(ctx, B[0], B[1], BW, { open: 1 });
    const hold = [B[0] + 20, B[1] - 420], P = [hold[0], hold[1] + 300 * E.inCubic(u)], vis = u < .95;
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, B[1] - BW * .62 + (u > .6 ? 0 : 400)); ctx.clip();
    if (vis) PA.nameplate(ctx, P[0], P[1], 300, 'E. MUSK — CO-CHAIR', u * .5); ctx.restore();
    ots(ctx, t, T, { C: C.MUSK, who: 'musk', side: 'R', hand: t < tl + .05 ? [hold[0] + 130, hold[1] + 10] : [hold[0] + 200, hold[1] - 30], light: O15.CFG.light, dy: -120 });
    if (u >= 1) { ctx.save(); ctx.globalAlpha = Math.max(0, .5 - (t - tl - .35)); ctx.fillStyle = '#e8d8b8'; for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.arc(B[0] + (i - 2.5) * 40, B[1] - BW * .7 - (t - tl) * 80, 6, 0, 7); ctx.fill(); } ctx.restore(); }
    ctx.restore(); },
  "2|He wasn't the last one": x => { const { ctx, t, T, cam, solo, s } = x, tl = W_(x, 'last', EV(x, 1, .48)), tk = W_(x, 'walk', s.snap ?? 1.16);   // СРЕДНИЙ дверь закрывается за Маском (силуэт за матовым стеклом уходит); на «last» в стекле проступают другие силуэты
    if (solo) return; const v = camView({ cx: 900, cy: 500, k: 1.6 }, cam, .1, .3), close = E.inOutCubic(clamp((t - .1) / Math.max(.4, tk - .1))), ghosts = E.outCubic(clamp((t - tl) / .5));
    ctx.save(); shake(ctx, cam);
    O15.loft(ctx, v, t, T, { blur: 6 });
    O15.glassDoor(ctx, close, (c, gx, gy, gw, gh) => { const sil = (cx, sc, a, kind) => { c.save(); c.globalAlpha = a; c.fillStyle = '#4a4440'; c.filter = 'blur(6px)'; c.translate(cx, gy + gh * .62); c.scale(sc, sc);
        c.beginPath(); c.ellipse(0, -120, 46, 54, 0, 0, 7); c.fill(); if (kind === 'curl') for (let i = 0; i < 7; i++) { c.beginPath(); c.arc(-40 + i * 13, -165 + (i % 2) * 8, 16, 0, 7); c.fill(); }
        if (kind === 'bob') { c.beginPath(); c.ellipse(0, -128, 56, 58, 0, Math.PI, 0); c.fill(); c.fillRect(-56, -128, 18, 50); c.fillRect(38, -128, 18, 50); }
        c.beginPath(); c.ellipse(0, 40, 70, 110, 0, 0, 7); c.fill(); c.restore(); };
      sil(gx + gw * .5, lerp(1.2, .6, clamp(t / 1.2)), clamp(1 - t / 1.6) * .9, 'musk');
      if (ghosts > 0) { sil(gx + gw * .3, .8, .7 * ghosts, 'curl'); sil(gx + gw * .7, .75, .7 * ghosts, 'bob'); sil(gx + gw * .5, .55, .45 * ghosts, ''); } });
    ctx.restore(); },
  // ===== L07 OpenAI 2020 =====
  "2|Two years later, one of OpenAI's": x => { const { ctx, t, T, cam, solo } = x, v = camView(O20.views.wide, cam, .25, .4);   // ОБЩИЙ офис ночью: Дарио за столом пакует коробку — кладёт вещи (подпись DARIO AMODEI — ядро)
    const ph = (t * .9) % 1, reach = Math.sin(Math.PI * ph), [bx, by] = O20.CFG.boxTop;
    ctx.save(); shake(ctx, cam);
    O20.office(ctx, v, t, T, { solo, cast: [darioBox({ look: [-.2, .9], R: { k: 1, to: [bx + 50 + 60 * (1 - reach), by - 20 + 40 * reach] }, L: { k: 1, to: [bx - 70, by + 10] },
      heldR: reach < .5 ? (c, P, sc) => PA.mug(c, P[0], P[1] + 26 * sc, 46 * sc, '#c8d4e8') : null })] });
    ctx.restore(); },
  '2|left with his sister Daniela': x => { const { ctx, t, T, cam, solo, s } = x, v = camView(O20.views.daniela, cam, .2, .35), tc = W_(x, 'colleagues', EV(x, 1, 2.32));   // СРЕДНИЙ Даниэла с коробкой (подпись DANIELA AMODEI — ядро); на «colleagues» за ней встают ещё трое с коробками
    const rise = i => E.outCubic(clamp((t - tc - i * .12 + .1) / .35));
    const col = (Cx, P, i) => ({ C: Cx, at: P, fs: O20.fsAt(P[1]), view: 'threeQuarter', facing: i === 1 ? -1 : 1, keys: [[0, 'neutral']], pose: { dy: 260 * (1 - rise(i)) }, mouth: 'flat', y: 880,
      L: { k: 1, to: [P[0] - 50, P[1] - 250] }, R: { k: 1, to: [P[0] + 50, P[1] - 250] }, heldR: (c, Q, sc) => PA.box(c, Q[0] - 50 * sc, Q[1] + 60 * sc, 180 * sc, { open: 0, tape: 1 }) });
    ctx.save(); shake(ctx, cam);
    O20.office(ctx, v, t, T, { solo, cast: [rise(0) > 0 ? col(C.SA, [650, 830], 0) : null, rise(1) > 0 ? col(C.SB, [820, 820], 1) : null, rise(2) > 0 ? col(C.SC, [930, 840], 2) : null,
      danBox(O20.CFG.daniela, { keys: [[0, 'neutral']], look: [.3, -.1] })] });
    ctx.restore(); },
  '2|Why?': x => { const { ctx, t, T, cam, solo, s } = x, v = camView(O20.views.dario, cam, .2, .45), tw = W_(x, 'Why', EV(x, 0, 0)), up = E.inOutCubic(clamp((t - tw - .05) / .3)), [bx, by] = O20.CFG.boxTop;   // КРУПНО Дарио: на «Why» поднимает голову от коробки
    ctx.save(); shake(ctx, cam);
    O20.office(ctx, v, t, T, { solo, cast: [darioBox({ keys: [[0, 'neutral'], [tw + .2, 'stone']], look: [lerp(-.2, -.1, up), lerp(.9, -.1, up)], tilt: .12 * (1 - up), R: { k: 1, to: [bx + 40, by + 10] }, L: { k: 1, to: [bx - 60, by + 10] } })] });
    ctx.restore(); },
  '2|DANIELA: Where do we go?': x => { const { ctx, t, T, cam, solo, s } = x, tw = s.whip?.t ?? 1.31, tg = W_(x, 'go', EV(x, 0, .38)), tn = W_(x, 'no', tw + .9);   // СРЕДНИЙ Даниэла с коробкой: на «go» перехватывает коробку -> вип-пан на DARIO: на «no» заклеивает коробку скотчем — треск
    const v = whipV(x, O20.views.daniela, O20.views.dario, tw), hop = gauss(t, tg + .1, .1), tp = clamp((t - tn + .35) / .45), [bx, by] = O20.CFG.boxTop;
    ctx.save(); shake(ctx, cam);
    O20.office(ctx, v, t, T, { solo, cast: [danBox(O20.CFG.daniela, { keys: [[0, 'talk']], look: [.4, -.2], pose: { dy: -10 * hop } }),
      darioBox({ keys: [[0, 'neutral'], [tw, 'talk']], look: [-.1, .7], R: { k: 1, to: [lerp(bx - 110, bx + 110, tp), by - 18] }, heldR: (c, P, sc) => PA.tapeRoll(c, P[0], P[1] + 10 * sc, 24 * sc), L: { k: 1, to: [bx - 120, by - 10] } })],
      items: [{ y: 1001, draw: c => { if (tp <= 0) return; const P0 = toS(v, [bx - 110, by - 14]), P1 = toS(v, [lerp(bx - 110, bx + 110, tp), by - 14]); c.save(); c.strokeStyle = 'rgba(214,190,130,.95)'; c.lineWidth = 16 * v.k * .53; c.beginPath(); c.moveTo(P0[0], P0[1]); c.lineTo(P1[0], P1[1]); c.stroke(); c.restore(); } }] });
    ctx.restore(); },
  '2|DANIELA: To what?': x => { const { ctx, t, T, cam, solo, s } = x, tw = s.whip?.t ?? .83, to = W_(x, 'out', EV(x, 0, 1.18));   // КРУПНО двое уходят с коробками к выходу -> вип-пан на DARIO: на «out» щёлкает выключателем, офис гаснет
    const v = whipV(x, { cx: 560, cy: 640, k: 2.2 }, { cx: 330, cy: 620, k: 2.2 }, tw), walk = clamp(t / 1.2), off = E.outCubic(clamp((t - to) / .12));
    const DP = [270, 960], SW = [150, 590];
    ctx.save(); shake(ctx, cam);
    O20.office(ctx, v, t, T, { solo, dark: off * .9, back: c => { const P = toS(v, SW); c.fillStyle = '#e8e2d4'; c.fillRect(P[0] - 14 * v.k, P[1] - 22 * v.k, 28 * v.k, 44 * v.k); c.fillStyle = '#9a948a'; c.fillRect(P[0] - 5 * v.k, P[1] - (off > .5 ? -2 : 14) * v.k, 10 * v.k, 14 * v.k); },
      cast: [danBox([lerp(650, 570, walk), 960], { keys: [[0, 'talk']], look: [-.3, -.1], facing: -1, pose: { dy: -5 * Math.abs(Math.sin(t * 8)) } }),
        { C: C.DAR, at: DP, fs: O20.fsAt(DP[1]), view: 'threeQuarter', facing: -1, sp: 'DARIO', keys: [[0, 'neutral'], [tw, 'talk']], look: [-.4, -.2], L: { k: E.outCubic(clamp((t - to + .3) / .25)), to: SW },
          R: { k: 1, to: [DP[0] + 60, DP[1] - 320] }, heldR: (c, P, sc) => PA.box(c, P[0] - 60 * sc, P[1] + 70 * sc, 200 * sc, { open: 0, tape: 1, label: 'LAB' }) }] });
    ctx.restore(); },
  '2|Both had left OpenAI.': x => { const { ctx, t, T, cam, solo, s } = x, v = camView({ cx: 760, cy: 600, k: 1.35 }, cam, .2, .3), tl = W_(x, 'left', EV(x, 0, .44)), tt = W_(x, 'trusting', EV(x, 1, 2.4));   // ОБЩИЙ пустой офис: на «left» гаснет последняя лампа; на «trusting» доска сама стирается
    if (solo) return; const lamp = E.outCubic(clamp((t - tl) / .1)), wipe = clamp((t - tt) / .6);
    ctx.save(); shake(ctx, cam);
    O20.office(ctx, v, t, T, { back: c => onBoard(c, v, wipe) });
    const L = toS(v, [1380, 640]); if (lamp > 0) { ctx.save(); ctx.globalCompositeOperation = 'multiply'; const g = ctx.createRadialGradient(L[0], L[1], 0, L[0], L[1], 700 * v.k); g.addColorStop(0, `rgba(${255 - 200 * lamp},${255 - 190 * lamp},${255 - 160 * lamp},1)`); g.addColorStop(1, `rgba(${255 - 60 * lamp},${255 - 60 * lamp},${255 - 40 * lamp},1)`); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.restore(); }
    ctx.restore(); },
  // ===== сплиты (вместо фигурок-заглушек шаблона) =====
  '2|So now there were two sets of exiles': x => { const { ctx, t, T, cam, solo, s } = x, te = W_(x, 'exiles', EV(x, 1, 1.46)), sl = E.inCubic(clamp((t - te + .15) / .15)), hit = t > te ? Math.exp(-(t - te) * 10) : 0;   // СПЛИТ: слева Маск с коробкой уходит из OpenAI (2018), справа Амодеи с коробками (2020); на «exiles» обе двери хлопают одновременно
    const walk = clamp(t / Math.max(.5, te)), M = [lerp(1060, 1240, walk), 700], DN = [lerp(470, 560, walk), 960], DR = [lerp(690, 780, walk), 960];
    ctx.save(); ctx.translate(0, 8 * hit * Math.sin((t - te) * 70));
    split(ctx, [c => { const v = { cx: 1150, cy: 470, k: 1.55 }; O15.loft(c, v, t, T, { solo, cast: [muskO({ at: M, fs: O15.fsAt(M[1]), keys: [[0, 'stone']], look: [.8, 0], pose: { dy: -5 * Math.abs(Math.sin(t * 9)) },
        L: { k: 1, to: [M[0] - 55, M[1] - 210] }, R: { k: 1, to: [M[0] + 55, M[1] - 210] }, heldR: (q, P, sc) => PA.box(q, P[0] - 55 * sc, P[1] + 70 * sc, 190 * sc, { open: 1, stuff: true }) })] }); if (!solo) doorSlam(c, sl, 'OpenAI', '2018'); },
      c => { const v = { cx: 640, cy: 640, k: 1.5 }; O20.office(c, v, t, T, { solo, cast: [danBox(DN, { keys: [[0, 'stone']], look: [.8, 0], pose: { dy: -5 * Math.abs(Math.sin(t * 9 + 1)) } }),
        { C: C.DAR, at: DR, fs: O20.fsAt(DR[1]), view: 'threeQuarter', facing: 1, sp: 'DARIO', keys: [[0, 'stone']], look: [.8, 0], pose: { dy: -5 * Math.abs(Math.sin(t * 9)) }, L: { k: 1, to: [DR[0] - 60, DR[1] - 330] }, R: { k: 1, to: [DR[0] + 60, DR[1] - 330] },
          heldR: (q, P, sc) => PA.box(q, P[0] - 60 * sc, P[1] + 70 * sc, 200 * sc, { open: 0, tape: 1, label: 'LAB' }) }] }); if (!solo) doorSlam(c, sl, 'OpenAI', '2020'); }]);
    ctx.restore(); },
  "2|You'd think that would make them allies.": x => { const { ctx, t, T, cam, solo, s } = x, ta = W_(x, 'allies', EV(x, 1, 1.06)), heal = E.inOutCubic(clamp((t - ta) / .8));   // СПЛИТ: Маск и Дарио лицом друг к другу через трещину; на «allies» трещина начинает срастаться
    const gap = lerp(46, 10, heal);
    split(ctx, [c => { O15.loft(c, { cx: 1000, cy: 400, k: 2.2 }, t, T, { solo, blur: 3, cast: [muskO({ keys: [[0, 'stone'], [ta, 'calm']], look: [.9, 0], facing: 1 })] }); },
      c => { O20.office(c, { cx: 1075, cy: 600, k: 2.4 }, t, T, { solo, blur: 3, cast: [darioBox({ keys: [[0, 'stone'], [ta, 'calm']], look: [-.9, 0] })] }); }], 8,
      solo ? null : (c, X) => { c.save(); c.fillStyle = '#000'; c.beginPath(); for (let y = 0; y <= H; y += 60) c.lineTo(X + (Math.sin(y * .05) + (y / 60) % 2 - .5) * gap * .6 - gap / 2, y); for (let y = H; y >= 0; y -= 60) c.lineTo(X + (Math.sin(y * .05) + (y / 60) % 2 - .5) * gap * .6 + gap / 2, y); c.closePath(); c.fill();
        if (heal > 0) glowSpot(c, X, H / 2, 420, '255,214,140', .25 * Math.sin(Math.PI * heal)); c.restore(); });
    },
  '2|MUSK: Ninety-seven point four billion.': x => { const { ctx, t, T, cam, solo, s } = x, tb = W_(x, 'billion', EV(x, 1, .96)), up = E.outBack(clamp((t - tb + .1) / .3));   // СПЛИТ звонок: слева Маск с телефоном у уха у окна с ракетой, на «billion» поднимает ценник $97.4B; справа Альтман слушает у окна с мостом
    const MP = SB.CFG.muskNear, MF = SB.CFG.muskNearFs, AP = AL.CFG.altman;
    split(ctx, [c => { SB.office(c, { cx: 560, cy: 640, k: 1.6 }, t, T, { solo, blur: 3, musk: { at: MP, fs: MF, view: 'threeQuarter', facing: 1, keys: [[0, 'smug']], look: [.6, -.1], handset: 'L',
        R: { k: up, to: [MP[0] + 110, MP[1] - 300] }, heldR: up > .05 ? (q, P, sc) => PA.priceTag(q, P[0], P[1], 230 * sc, '$97.4B') : null } }); },
      c => { AL.scene(c, { cx: 1420, cy: 420, k: 1.5 }, t, T, { solo, blur: 3, cast: [{ id: 'a', C: C.ALT, at: AP, view: 'threeQuarter', facing: -1, sp: 'ALTMAN', keys: [[0, 'neutral'], [tb + .2, 'question']], look: [-.5, 0], handset: 'R' }] }); }]);
    },
  // ===== L08 Anthropic 2021 =====
  '2|In 2021, they started their own company.': x => { const { ctx, t, T, cam, solo } = x, v = camView(A21.views.wide, cam, .3, .5);   // ОБЩИЙ пустой офис: тёплый день, семь стульев, пыль в луче (подпись SAN FRANCISCO · 2021 — ядро)
    if (solo) return; ctx.save(); shake(ctx, cam); A21.room(ctx, v, t, T, { over: c => dust(c, v, t) }); ctx.restore(); },
  '2|Anthropic.': x => { const { ctx, t, T, cam, solo, s } = x, v = camView(A21.views.sign, cam, .1, .4), ta = W_(x, 'Anthropic', EV(x, 0, 0));   // ВСТАВКА вывеска: на «Anthropic» на деревянной вывеске проступает выжженное ANTHROPIC — 2021
    if (solo) return; const k = clamp((t - ta) / .7);
    ctx.save(); shake(ctx, cam);
    A21.room(ctx, v, t, T, { back: c => A21.sign(c, v, (q, w, h) => { q.textAlign = 'center'; q.textBaseline = 'middle'; q.font = `900 ${Math.round(h * .3)}px Georgia, serif`;
      q.save(); q.beginPath(); q.rect(0, 0, w * k, h); q.clip(); q.fillStyle = 'rgba(52,26,10,.88)'; q.fillText('ANTHROPIC', w / 2, h * .42, w * .86); q.font = `700 ${Math.round(h * .16)}px Georgia, serif`; q.fillText('— 2021 —', w / 2, h * .74); q.restore();
      if (k > 0 && k < 1) { q.fillStyle = 'rgba(255,170,60,.6)'; q.beginPath(); q.arc(w * k, h * .45, h * .1, 0, 7); q.fill(); } }) });
    ctx.restore(); },
  '2|The pitch was simple': x => { const { ctx, t, T, cam, solo, s } = x, v = camView(A21.views.coffee, cam, .2, .4), tc = W_(x, 'careful', s.snap ?? 1.48), [tx, ty] = A21.CFG.tent;   // СРЕДНИЙ двое у кофемашины: на «careful» Даниэла ставит на стол табличку CAREFUL; кофемашина пищит
    const put = E.inOutCubic(clamp((t - tc + .45) / .45)), placed = t >= tc, beep = EV(x, 1, 2.3), DP = [1470, 1050], RP = A21.CFG.coffeeDario, fs = A21.CFG.coffeeFs;
    ctx.save(); shake(ctx, cam);
    A21.room(ctx, v, t, T, { solo, items: [{ y: 1050, draw: c => { if (placed) { const P = toS(v, [tx, ty]); PA.tent(c, P[0], P[1], 120 * v.k * .55, 'CAREFUL', E.outBack(clamp((t - tc) / .2))); } } }], back: c => {
        if (t > beep) { const P = toS(v, A21.CFG.machine); glowSpot(c, P[0], P[1], 40 * v.k, '120,255,140', .6 * Math.min(1, (t - beep) / .1)); } }, cast: [
      { C: C.DAR, at: RP, fs, view: 'threeQuarter', facing: -1, sp: 'DARIO', keys: [[0, 'smile']], look: [-.6, .2], R: { k: 1, to: [RP[0] - 30, RP[1] - 250] }, heldR: (c, P, sc) => PA.mug(c, P[0], P[1] + 30 * sc, 60 * sc) },
      { C: C.DAN, at: DP, fs: .62, y: 1110, view: 'threeQuarter', facing: -1, sp: 'DANIELA', keys: [[0, 'smile'], [tc, 'calm']], look: [-.6, .4], R: { k: 1, to: placed ? [lerp(tx + 30, DP[0] + 60, E.inOutCubic(clamp((t - tc) / .4))), lerp(ty - 30, DP[1] - 400, E.inOutCubic(clamp((t - tc) / .4)))] : [lerp(DP[0] + 60, tx + 30, put), lerp(DP[1] - 420, ty - 30, put)] },
        heldR: placed ? null : (c, P, sc) => PA.tent(c, P[0] - 50 * sc, P[1] + 60 * sc, 120 * sc, 'CAREFUL') }] });
    ctx.restore(); },
  '2|DARIO: Have you met him?': x => { const { ctx, t, T, cam, solo, s } = x, tw = s.whip?.t ?? .86;   // СРЕДНИЙ двое за столом: Дарио спрашивает -> вип-пан к Даниэле на «Once»
    const v = whipV(x, A21.views.dario, A21.views.daniela, tw), [sx, sy] = A21.CFG.seatDario, [nx, ny] = A21.CFG.seatDaniela;
    ctx.save(); shake(ctx, cam);
    A21.room(ctx, v, t, T, { solo, blur: 3, cast: [seated(C.DAR, A21.CFG.seatDario, { facing: 1, sp: 'DARIO', keys: [[0, 'talk']], look: [.7, 0], R: { k: 1, to: [sx + 110, sy - 80] } }),
      seated(C.DAN, A21.CFG.seatDaniela, { stance: 'sitL', facing: -1, sp: 'DANIELA', keys: [[0, 'neutral'], [tw, 'calm']], look: [-.7, .1], L: { k: 1, to: [nx - 70, sy - 70] }, heldL: (c, P, sc) => PA.mug(c, P[0], P[1] + 28 * sc, 60 * sc) })] });
    ctx.restore(); },
  '2|DARIO: And?': x => { const { ctx, t, T, cam, solo, s } = x, v = camView(A21.views.daniela, cam, .2, .4), te = W_(x, 'enough', s.snap ?? 1.09), [nx, ny] = A21.CFG.seatDaniela, [mx, my] = A21.CFG.mug;   // КРУПНО Даниэла: на «enough» ставит кружку на стол — стук
    const dn = E.inCubic(clamp((t - te + .25) / .25)), hit = t > te ? Math.exp(-(t - te) * 10) : 0;
    ctx.save(); ctx.translate(0, 4 * hit * Math.sin((t - te) * 60)); shake(ctx, cam);
    A21.room(ctx, v, t, T, { solo, blur: 3, cast: [seated(C.DAN, A21.CFG.seatDaniela, { stance: 'sitL', facing: -1, sp: 'DANIELA', keys: [[0, 'calm'], [te, 'smirk']], look: [-.3, 0], L: { k: 1, to: [lerp(nx - 60, mx, dn), lerp(ny - 120, my - 2, dn)] }, heldL: (c, P, sc) => PA.mug(c, P[0], P[1] + 28 * sc, 60 * sc) })] });
    ctx.restore(); },
  // ===== L11 ТВ-студия =====
  '2|REPORTER: You asked everyone to pause.': x => { const { ctx, t, T, cam, solo, s } = x, tw = s.whip?.t ?? 1.89, tp = W_(x, 'pause', EV(x, 0, 1.12)), te = W_(x, 'else', tw + .35);   // СРЕДНИЙ репортёр с микрофоном: на «pause» тянет микрофон к Маску -> вип-пан на MUSK: на «else» Маск улыбается в камеру
    const v = whipV(x, TV.views.reporter, TV.views.musk, tw), ext = E.outBack(clamp((t - tp + .2) / .35)), [rx, ry] = TV.CFG.reporter;
    ctx.save(); shake(ctx, cam);
    TV.set(ctx, v, t, T, { solo, blur: 3, back: c => TV.videoWall(c, v, 0), cast: [
      { C: C.MUSK, at: TV.CFG.musk, pin: 'seat', stance: 'sitR', view: 'threeQuarter', facing: 1, sp: 'MUSK', keys: [[0, 'neutral'], [te, 'smirk']], look: t > te ? [0, 0] : [.7, 0], y: 960 },
      { C: C.REP, at: TV.CFG.reporter, fs: TV.CFG.reporterFs, view: 'threeQuarter', facing: -1, sp: 'REPORTER', keys: [[0, 'talk']], look: [-.7, .1], R: { k: 1, to: [lerp(rx - 60, rx - 235, ext), lerp(ry - 400, ry - 420, ext)] },
        heldR: (c, P, sc) => PA.mic(c, P[0], P[1], sc, lerp(-.3, -1.25, ext)) }] });
    ctx.restore(); },
  '2|On TV he promised': x => { const { ctx, t, T, cam, solo, s } = x, v = camView(TV.views.wide, cam, .25, .4), tt = W_(x, 'truth-seeking', s.snap ?? 1.78);   // ОБЩИЙ ток-шоу: Маск на диване говорит; на «truth-seeking» на экране за ним загорается TRUTHGPT
    const [rx, ry] = TV.CFG.reporter;
    ctx.save(); shake(ctx, cam);
    TV.set(ctx, v, t, T, { solo, back: c => TV.videoWall(c, v, E.outCubic(clamp((t - tt) / .25)), t), cast: [
      { C: C.MUSK, at: TV.CFG.musk, pin: 'seat', stance: 'sitR', view: 'threeQuarter', facing: 1, sp: 'MUSK', keys: [[0, 'smug']], look: [.6, -.1], R: { k: .8, to: [610, 600 + 10 * Math.sin(t * 2)] }, y: 960 },
      { C: C.REP, at: TV.CFG.reporter, fs: TV.CFG.reporterFs, view: 'threeQuarter', facing: -1, sp: 'REPORTER', keys: [[0, 'neutral']], look: [-.7, 0], R: { k: 1, to: [rx - 40, ry - 380] }, heldR: (c, P, sc) => PA.mic(c, P[0], P[1], sc, -.2) }] });
    ctx.restore(); },
  // ===== L10 xAI (2023) =====
  '2|Fast, cheeky': x => { const { ctx, t, T, cam, solo, s } = x, v = camView(XA.views.desk, cam, .2, .15), tf = W_(x, 'Fast', EV(x, 0, 0)), tsc = W_(x, 'science', EV(x, 1, 2.62));   // ОБЩИЙ офис ночью: на «Fast» на столе включается чёрный кубик; на «science» на нём проступают очки и ухмылка (подпись GROK — NOV 2023 — ядро)
    if (solo) return; const on = E.outCubic(clamp((t - tf - .05) / .25)), face = E.outCubic(clamp((t - tsc) / .35));
    ctx.save(); shake(ctx, cam);
    XA.office(ctx, v, t, T, { items: [cubeItem(v, { t, on, face, expr: 'smug' })], back: c => { XA.screen(c, v, 'L', PA.codeScreen({ k: .6 })); XA.screen(c, v, 'R', PA.codeScreen({ k: .4 })); } });
    if (on > 0) { const [cx, cy] = XA.CFG.cube, P = toS(v, [cx, cy - 50]); glowSpot(ctx, P[0], P[1], 200 * v.k, '170,200,255', .35 * on * Math.exp(-(t - tf) * 2) + .08 * on); }
    ctx.restore(); },
  '2|GROK: Hello, humans.': x => { const { ctx, t, T, cam, solo, s } = x, tw = s.whip?.t ?? 1.32, th = W_(x, 'humans', EV(x, 1, .46)), tf = W_(x, 'funny', tw + .1);   // КРУПНО Grok говорит, на «humans» подмигивает -> вип-пан на MUSK: на «funny» Маск стучит пальцем по кубику
    const v = whipV(x, XA.views.cube, XA.views.musk, tw), tap = t > tf ? Math.abs(Math.sin((t - tf) * 16)) * Math.exp(-(t - tf) * 3) : 0, reach = E.outCubic(clamp((t - tf + .3) / .3)), [cx, cy, sz] = XA.CFG.cube;
    ctx.save(); shake(ctx, cam);
    XA.office(ctx, v, t, T, { solo, blur: 3, items: [cubeItem(v, { t, talk: t < tw ? Math.abs(Math.sin(t * 14)) : 0, wink: gauss(t, th + .15, .14) > .3 ? 1 : 0, sq: 1 - .05 * tap })],
      cast: [muskX({ keys: [[0, 'neutral'], [tw, 'talk']], look: [-.6, .6], L: { k: reach, to: [cx + 10, cy - sz * 2.2 + 18 * tap] }, heldL: (c, P, sc) => finger(c, P, sc, Math.PI * .6, reach) })] });
    ctx.restore(); },
  '2|GROK: Define funny.': x => { const { ctx, t, T, cam, solo, s } = x, tw = s.whip?.t ?? 1.38, tm = W_(x, 'Me', tw + .02);   // СВЕРХКРУПНО Grok щурится -> вип-пан на MUSK: на «Me» Маск показывает на себя
    const v = whipV(x, { cx: 1040, cy: 790, k: 5.4 }, XA.views.musk, tw), pt = E.outBack(clamp((t - tm + .1) / .25)), [mx, my] = XA.CFG.muskAt, fs = XA.CFG.muskFs;
    ctx.save(); shake(ctx, cam);
    XA.office(ctx, v, t, T, { solo, blur: 3, items: [cubeItem(v, { t, talk: t < tw ? Math.abs(Math.sin(t * 12)) : 0, squint: clamp(t / .3), expr: 'smug' })],
      cast: [muskX({ keys: [[0, 'neutral'], [tm, 'smug']], look: [-.3, .2], R: { k: pt, to: [mx - 20 * fs, my - 520 * fs] }, heldR: (c, P, sc) => finger(c, P, sc, Math.PI * 1.15, pt) })] });
    ctx.restore(); },
  '2|USER: Grok, tell me a joke.': x => { const { ctx, t, T, cam, solo, s } = x, v = camView({ cx: 560, cy: 680, k: 2.0 }, cam, .2, .4), tj = W_(x, 'joke', s.snap ?? .74);   // СРЕДНИЙ инженер ночной смены печатает в телефон; на «joke» отправляет — свист
    const sent = E.outCubic(clamp((t - tj) / .3)), [sx, sy] = XA.CFG.seatL;
    ctx.save(); shake(ctx, cam);
    XA.office(ctx, v, t, T, { solo, blur: 3, back: c => { XA.screen(c, v, 'L', PA.codeScreen({ k: .7 })); }, cast: [{ C: C.USER, at: XA.CFG.seatL, pin: 'seat', stance: 'sitR', view: 'threeQuarter', facing: 1, sp: 'USER', light: XA.CFG.lightL,
      keys: [[0, 'talk'], [tj + .2, 'smile']], look: [.3, .9], L: { k: 1, to: [sx + 40, sy - 150] }, R: { k: 1, to: [sx + 100, sy - 150] },
      heldR: (c, P, sc) => PR.phone(c, P[0] - 30 * sc, P[1] - 50 * sc, 70 * sc, .1, PA.chatScreen({ title: 'GROK', lines: [['me', 'Grok, tell me a joke']], typing: t < tj ? clamp(t / tj) : 1 })) }] });
    if (!solo && sent > 0 && sent < 1) { const P = toS(v, [sx + 75, sy - 240 - 300 * sent]); ctx.save(); ctx.globalAlpha = 1 - sent; ctx.fillStyle = '#2f7bf0'; ctx.beginPath(); ctx.roundRect(P[0] - 30, P[1] - 12, 60, 24, 10); ctx.fill(); ctx.restore(); }
    ctx.restore(); },
  "2|USER: That's not a joke.": x => { const { ctx, t, T, cam, solo, s } = x, tw = s.whip?.t ?? .9, tm = W_(x, 'me', EV(x, 0, 1.36)), [sx, sy] = XA.CFG.seatL;   // КРУПНО инженер хмурится -> вип-пан к кубику Grok, который хихикает на «me»
    const v = whipV(x, { cx: 520, cy: 650, k: 2.6 }, { cx: 1000, cy: 790, k: 4.0 }, tw), gig = t > tm ? Math.abs(Math.sin((t - tm) * 22)) * Math.exp(-(t - tm) * 1.5) : 0;
    ctx.save(); shake(ctx, cam);
    XA.office(ctx, v, t, T, { solo, blur: 3, items: [cubeItem(v, { t, expr: 'grin', talk: t > tw ? Math.abs(Math.sin(t * 14)) * .6 + gig * .4 : 0, sq: 1 + .06 * gig })],
      cast: [{ C: C.USER, at: XA.CFG.seatL, pin: 'seat', stance: 'sitR', view: 'threeQuarter', facing: 1, sp: 'USER', light: XA.CFG.lightL, keys: [[0, 'annoyed']], look: [.2, .7], L: { k: 1, to: [sx + 40, sy - 150] }, R: { k: 1, to: [sx + 100, sy - 150] },
        heldR: (c, P, sc) => PR.phone(c, P[0] - 30 * sc, P[1] - 50 * sc, 70 * sc, .1, PA.chatScreen({ title: 'GROK', lines: [['me', 'tell me a joke'], ['bot', 'Your subscription renewed.']] })) }] });
    ctx.restore(); },
  '2|Its name was Grok.': x => { const { ctx, t, T, cam, solo, s } = x, v = camView(XA.views.cube, cam, .1, .4), tg = W_(x, 'Grok', s.snap ?? .84);   // ВСТАВКА кубик на столе: на «Grok» на кубике печатаются буквы GROK
    if (solo) return; ctx.save(); shake(ctx, cam);
    XA.office(ctx, v, t, T, { items: [cubeItem(v, { t, expr: 'smug', letters: clamp((t - tg) / .45), look: [.3, .2] })] });
    ctx.restore(); },
  // ===== L15 завод снаружи (локация B) =====
  '2|He built one in Memphis': x => { const { ctx, t, T, cam, solo, s } = x, v = camView(CX.views.wide, cam, .25, .4), tm = W_(x, 'Memphis', EV(x, 0, .64)), tf = W_(x, 'factory', s.snap ?? 2.16);   // ОБЩИЙ завод ночью: на «Memphis» подпись MEMPHIS, TN; на «factory» окна старого цеха загораются
    if (solo) return; ctx.save(); shake(ctx, cam);
    CX.factory(ctx, v, t, { puff: tm });
    for (let i = 0; i < 9; i++) { const u = E.outCubic(clamp((t - tf - i * .05) / .15)); if (u <= 0) continue; const P = toS(v, [1090 + i * 88, 395]), w = 46 * v.k, h = 30 * v.k;   // ряд верхних окон цеха
      ctx.fillStyle = `rgba(255,214,140,${.9 * u})`; ctx.fillRect(P[0] - w / 2, P[1] - h / 2, w, h); ctx.strokeStyle = 'rgba(30,20,14,.9)'; ctx.lineWidth = 3 * v.k; ctx.strokeRect(P[0] - w / 2, P[1] - h / 2, w, h); ctx.beginPath(); ctx.moveTo(P[0], P[1] - h / 2); ctx.lineTo(P[0], P[1] + h / 2); ctx.stroke(); glowSpot(ctx, P[0], P[1], 60 * v.k, '255,200,120', .3 * u); }
    ctx.restore(); caption(ctx, 'MEMPHIS, TN', t - tm); },
  // ===== L16 Colossus внутри (локация B) =====
  '2|He called it Colossus.': x => { const { ctx, t, T, cam, solo, s } = x, v = camView(CI.views.wide, cam, .2, .4), tc = W_(x, 'Colossus', s.snap ?? .46);   // ОБЩИЙ проход: на «Colossus» над проходом загорается надпись COLOSSUS (короб на подвесах)
    if (solo) return; ctx.save(); shake(ctx, cam);
    CI.scene(ctx, v, t, T, { over: c => neonSign(c, v, E.outCubic(clamp((t - tc) / .15)) * (t > tc && t < tc + .12 ? .6 : 1), t) });
    ctx.restore(); },
  '2|WORKER: Where does this one go?': x => { const { ctx, t, T, cam, solo, s } = x, v = camView({ cx: 960, cy: 560, k: 1.9 }, cam, .2, .4), tg = W_(x, 'go', EV(x, 1, .54)), P = [960, 800], fs = CI.fsAt(800);   // СРЕДНИЙ рабочий с сервером: озирается; на «go» ставит ящик на пол
    const dn = E.inOutCubic(clamp((t - tg) / .35)), hy = lerp(P[1] - 210, P[1] - 50, dn);
    ctx.save(); shake(ctx, cam);
    const r = CI.scene(ctx, v, t, T, { solo, cast: [{ id: 'w', C: C.WORK, at: P, fs, view: 'threeQuarter', facing: Math.sin(t * 3) > 0 ? 1 : -1, sp: 'WORKER', keys: [[0, 'worried'], [tg + .3, 'neutral']], look: [Math.sin(t * 3), -.2],
      pose: { dy: 40 * dn }, L: { k: 1, to: [P[0] - 80, hy] }, R: { k: 1, to: [P[0] + 80, hy] }, heldR: (c, Q, sc) => server(c, Q[0] - 80 * sc, Q[1] + 30 * sc, 170 * sc, t) }] });
    ctx.restore(); },
  "2|FOREMAN: Wherever there's room.": x => { const { ctx, t, T, cam, solo, s } = x, tw = s.whip?.t ?? 1.61, P = [830, 790], WP = [1600, 820];   // КРУПНО бригадир машет рукой -> вип-пан на WORKER: на «no room» рабочий зажат между стойками
    const v = whipV(x, { cx: 830, cy: 520, k: 2.6 }, { cx: 1560, cy: 560, k: 2.2 }, tw), wave = Math.sin(t * 9);
    ctx.save(); shake(ctx, cam);
    CI.scene(ctx, v, t, T, { solo, cast: [{ id: 'f', C: C.FORE, at: P, fs: CI.fsAt(P[1]), view: 'threeQuarter', facing: 1, sp: 'FOREMAN', keys: [[0, 'order']], look: [.6, 0], R: { k: 1, to: [P[0] + 120 + 40 * wave, P[1] - 380] } },
      { id: 'w', C: C.WORK, at: WP, fs: CI.fsAt(WP[1]), view: 'threeQuarter', facing: -1, sp: 'WORKER', keys: [[0, 'scared']], look: [-.6, -.2], L: { k: 1, to: [WP[0] - 50, WP[1] - 240] }, R: { k: 1, to: [WP[0] + 40, WP[1] - 250] }, heldR: (c, Q, sc) => server(c, Q[0] - 45 * sc, Q[1] + 20 * sc, 150 * sc, t) }],
      over: c => rackEdge(c, v) });
    ctx.restore(); },
  '2|FOREMAN: Make room.': x => { const { ctx, t, T, cam, solo, s } = x, tr = W_(x, 'room', EV(x, 0, .2)), v = camView({ cx: 1430, cy: 700, k: 3.6 }, cam, .1, .4);   // ВСТАВКА стойка: на «room» бригадир пинком задвигает стойку — искра (сапог в кадре)
    if (solo) return; const kick = t < tr ? E.inCubic(clamp((t - tr + .25) / .25)) : 1 - E.outCubic(clamp((t - tr) / .4)), hit = t > tr ? Math.exp(-(t - tr) * 6) : 0;
    ctx.save(); ctx.translate(hit * 10 * Math.sin((t - tr) * 70), 0); shake(ctx, cam);
    CI.scene(ctx, v, t, T, {});
    const B = toS(v, [1380, 785]), foot = [lerp(B[0] - 520, B[0] - 40, kick), B[1] - 30];
    ctx.save(); ctx.lineCap = 'round'; ctx.strokeStyle = '#141014'; ctx.lineWidth = 128; ctx.beginPath(); ctx.moveTo(-200, H + 120); ctx.lineTo(foot[0] - 150, foot[1] - 40); ctx.stroke(); ctx.strokeStyle = '#3c3a2c'; ctx.lineWidth = 116; ctx.stroke();   // штанина рабочих брюк бригадира
    ctx.beginPath(); ctx.moveTo(foot[0] - 190, foot[1] - 70); ctx.lineTo(foot[0] - 40, foot[1] - 80); ctx.quadraticCurveTo(foot[0] + 90, foot[1] - 60, foot[0] + 110, foot[1] + 10); ctx.lineTo(foot[0] + 110, foot[1] + 42); ctx.lineTo(foot[0] - 190, foot[1] + 42); ctx.closePath();
    ctx.fillStyle = '#5a3a1e'; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = '#141014'; ctx.stroke(); ctx.fillStyle = '#1c1410'; ctx.fillRect(foot[0] - 190, foot[1] + 26, 300, 20);   // рабочий ботинок с подошвой
    ctx.strokeStyle = '#d8c8a0'; ctx.lineWidth = 5; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(foot[0] - 60 + i * 30, foot[1] - 74); ctx.lineTo(foot[0] - 40 + i * 30, foot[1] - 50); ctx.stroke(); } ctx.restore();
    if (hit > 0) PA.spark(ctx, B[0] - 20, B[1] - 40, 160, hit);
    ctx.restore(); },
  '2|Colossus. Built for Grok.': x => { const { ctx, t, T, cam, solo, s } = x, v = camView({ cx: 1470, cy: 470, k: 4.2 }, cam, .1, .4), tg = W_(x, 'Grok', s.snap ?? 1.5);   // СВЕРХКРУПНО бирка на стойке: на «Grok» на стойку клеится бирка PROPERTY OF GROK
    if (solo) return; const k = E.outBack(clamp((t - tg) / .2)), P = toS(v, [1470, 470]);
    ctx.save(); shake(ctx, cam);
    CI.scene(ctx, v, t, T, {});
    if (k > 0) { ctx.save(); ctx.translate(P[0], P[1]); ctx.rotate(-.05); ctx.scale(1 + .4 * (1 - k), 1 + .4 * (1 - k)); ctx.globalAlpha = clamp(k * 2); ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = 20;
      ctx.fillStyle = '#f2ead0'; ctx.fillRect(-300, -95, 600, 190); ctx.shadowColor = 'transparent'; ctx.strokeStyle = '#141014'; ctx.lineWidth = 6; ctx.strokeRect(-300, -95, 600, 190);
      ctx.fillStyle = '#141014'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = `700 46px 'Courier New', monospace`; ctx.fillText('PROPERTY OF', 0, -38); ctx.font = `900 92px Bahnschrift, 'Arial Black', sans-serif`; ctx.fillText('GROK', 0, 40);
      ctx.fillStyle = 'rgba(200,190,170,.6)'; ctx.fillRect(-300, -95, 60, 190); ctx.restore(); }
    ctx.restore(); },
  // ===== L21 кабинет Альтмана (локация B) =====
  "2|to buy OpenAI's nonprofit outright.": x => { const { ctx, t, T, cam, solo, s } = x, v = camView({ cx: 1300, cy: 540, k: 1.15 }, cam, .2, .3), to = W_(x, 'outright', s.snap ?? 2.16);   // ОБЩИЙ кабинет Альтмана ночью: на «outright» по полу к его ногам въезжает толстый конверт OFFER (просунули из-за кадра)
    const sl = E.outCubic(clamp((t - to + .35) / .4)), P = AL.CFG.altman;
    ctx.save(); shake(ctx, cam);
    AL.scene(ctx, v, t, T, { solo, cast: [{ id: 'a', C: C.ALT, at: P, view: 'threeQuarter', facing: 1, sp: 'ALTMAN', keys: [[0, 'neutral'], [to + .2, 'question']], look: t > to ? [.5, .9] : [-.4, -.2] }],
      over: (c, vv) => { if (sl <= 0) return; const Q = toS(v, [lerp(2050, P[0] + 220, sl), 930]); c.save(); c.translate(Q[0], Q[1]); c.scale(1, .5); PA.envelope(c, 0, 0, 300 * v.k, 'OFFER', .02, { thick: true }); c.restore(); } });
    ctx.restore(); },
  '2|ALTMAN: No thank you.': x => { const { ctx, t, T, cam, solo, s } = x, v = camView(AL.views.cu, cam, .2, .4), tt = W_(x, 'Twitter', s.snap ?? 1.72), [ax, ay] = AL.CFG.altman, fs = AL.fsAt(ay);   // КРУПНО Альтман улыбается и печатает ответ; на «Twitter» на телефоне — $9.74 BILLION
    const PH = [ax + 60, ay - 470 * fs];
    ctx.save(); shake(ctx, cam);
    AL.scene(ctx, v, t, T, { solo, blur: 3, cast: [{ id: 'a', C: C.ALT, at: [ax, ay], view: 'threeQuarter', facing: 1, sp: 'ALTMAN', keys: [[0, 'smile'], [tt, 'smirk']], look: [.4, .8],
      R: { k: 1, to: PH }, L: { k: 1, to: [PH[0] - 14, PH[1] - 6 + 5 * Math.sin(t * 20)] },
      heldR: (c, P, sc) => PR.phone(c, P[0], P[1] - 46 * sc, 80 * sc, -.08, (q, w, h) => { q.fillStyle = '#15181e'; q.fillRect(0, 0, w, h); q.textAlign = 'center'; q.textBaseline = 'middle';
        q.fillStyle = '#e8eef6'; q.font = `700 ${Math.round(w * .12)}px Bahnschrift, sans-serif`; q.fillText('Reply:', w / 2, h * .16);
        const typed = 'No thank you'.slice(0, Math.ceil(12 * clamp(t / 1))); q.font = `600 ${Math.round(w * .11)}px Bahnschrift, sans-serif`; q.fillText(typed, w / 2, h * .28, w * .9);
        const k = E.outBack(clamp((t - tt) / .25)); if (k > 0) { q.save(); q.translate(w / 2, h * .58); q.scale(k, k); q.fillStyle = '#1f6e3c'; q.beginPath(); q.roundRect(-w * .46, -h * .16, w * .92, h * .32, w * .06); q.fill();
          q.fillStyle = '#7dffa6'; q.font = `900 ${Math.round(w * .22)}px Bahnschrift, sans-serif`; q.fillText('$9.74', 0, -h * .055, w * .86); q.font = `900 ${Math.round(w * .15)}px Bahnschrift, sans-serif`; q.fillText('BILLION', 0, h * .08, w * .86); q.restore(); } }) }] });
    ctx.restore(); },
  // ===== L12 суд =====
  '2|Meanwhile, Musk sued OpenAI and Altman': x => { const { ctx, t, T, cam, solo, s } = x, v = camView(CT.views.wide, cam, .2, .35), ts = W_(x, 'sued', EV(x, 1, .88)), tb = W_(x, 'business', EV(x, 2, 5.24));   // ОБЩИЙ зал суда: Маск передаёт толстый иск секретарю; на «sued» штамп MUSK v. ALTMAN; на «business» на копилке NONPROFIT -> FOR PROFIT
    const M = CT.CFG.musk, K = CT.CFG.clerk, hand = E.inOutCubic(clamp((t - ts + .6) / .5)), stamp = E.outCubic(clamp((t - ts) / .15)), flip = clamp((t - tb) / .3);
    const mid = [lerp(M[0] + 90, (M[0] + K[0]) / 2, hand), M[1] - 270];
    ctx.save(); shake(ctx, cam);
    const r = CT.court(ctx, v, t, T, { solo, items: [{ y: 740, draw: c => { const P = toS(v, CT.CFG.ledge); PA.piggy(c, P[0], P[1], 80 * v.k, 'NONPROFIT', 'FOR PROFIT', flip); } }],
      cast: [{ C: C.MUSK, at: M, fs: CT.fsAt(M[1]), view: 'threeQuarter', facing: 1, sp: 'MUSK', keys: [[0, 'smug']], look: [.6, 0], R: { k: 1, to: [mid[0] - 30, mid[1] + 10] }, L: { k: 1, to: [mid[0] - 80, mid[1] + 20] } },
        { C: C.CLERK, at: K, fs: CT.fsAt(K[1]), view: 'threeQuarter', facing: -1, keys: [[0, 'stone']], look: [-.5, .3], L: { k: hand, to: [mid[0] + 50, mid[1] + 20] }, R: { k: 1, to: t > ts - .1 && t < ts + .4 ? [mid[0] + 10, mid[1] - 50 + 30 * stamp] : [K[0] + 60, K[1] - 330] },
          heldR: (c, P, sc) => stampTool(c, P, sc) }] });
    if (r[0]) { const sc = r[0].s, P = [(r[0].hr[0] + (r[1] ? r[1].hl[0] : r[0].hr[0])) / 2, r[0].hr[1] + 30 * sc];
      PA.lawsuit(ctx, P[0], P[1], 230 * sc, 0); if (stamp > 0) PA.stampText(ctx, P[0], P[1] - 230 * sc * .3, 170 * sc, 'MUSK v. ALTMAN', stamp, -.1);
      for (const Q of [r[0].hr, r[0].hl, r[1]?.hl].filter(Boolean)) { ctx.fillStyle = '#141014'; ctx.beginPath(); ctx.arc(Q[0], Q[1], 12 * sc, 0, 7); ctx.fill(); } }
    ctx.restore(); },
  '2|And this May, a jury threw out his lawsuit.': x => { const { ctx, t, T, cam, solo, s } = x, v = camView({ cx: 1060, cy: 520, k: 2.1 }, cam, .2, .4), tt = W_(x, 'threw', s.snap ?? 1.28);   // ОБЩИЙ зал суда: на «threw» молоток бьёт, иск соскальзывает со стола секретаря
    const st = gavelSwing(t, tt), slide = E.inCubic(clamp((t - tt - .05) / .45)), L = CT.CFG.ledge;
    ctx.save(); ctx.translate(0, st.hit > 0 ? 6 * Math.exp(-st.hit * 12) * Math.sin(st.hit * 80) : 0); shake(ctx, cam);
    CT.court(ctx, v, t, T, { solo, items: [{ y: 735, draw: c => { const P = toS(v, [L[0] - 40 + 140 * slide, L[1] + 380 * slide * slide]); c.save(); c.translate(P[0], P[1]); c.rotate(.9 * slide); PA.lawsuit(c, 0, 0, 70 * v.k, 0); c.restore(); } }],
      cast: [judgeC({ R: { k: 1, to: st.hand }, heldR: (c, P, sc) => PA.gavel(c, P[0], P[1], sc * 1.1, st.a) })] });
    if (!solo && st.hit >= 0 && st.hit < .3) { const P = toS(v, CT.CFG.bench); glowSpot(ctx, P[0] - 50, P[1], 80 * v.k, '255,240,200', .6 * (1 - st.hit / .3)); }
    ctx.restore(); },
  '2|Not on the merits.': x => { const { ctx, t, T, cam, solo, s } = x, v = camView({ cx: 960, cy: 540, k: 1 }, cam, .1, .3), tl = W_(x, 'long', s.snap ?? 2.47);   // ВСТАВКА календарь на столе: листки облетают (2018 -> 2024); на «long» штамп TOO LATE
    if (solo) return; ctx.save(); shake(ctx, cam);
    CT.court(ctx, camView(CT.views.ledge, cam, .1, .3), t, T, { blur: 6 });
    const pages = ['MARCH|2018', '2019|JAN', '2020|JAN', '2021|JAN', '2022|JAN', '2023|JAN', '2024|FEB'].map(p => p.includes('|20') ? p : p.split('|').reverse().join('|'));
    ctx.fillStyle = '#2a1a10'; ctx.fillRect(W / 2 - 280, H * .52 + 250, 560, 40); ctx.fillStyle = 'rgba(0,0,0,.4)'; ctx.fillRect(W / 2 - 300, H * .52 + 288, 600, 14);   // подставка на столе
    PA.calendarPad(ctx, W / 2, H * .52, 440, pages, Math.min(pages.length - 1, Math.max(0, (t - .2) / Math.max(.3, tl - .5) * (pages.length - 1))));
    PA.stampText(ctx, W / 2, H * .6, 620, 'TOO LATE', E.outCubic(clamp((t - tl) / .15)), -.14);
    ctx.restore(); },
  '2|Musk called it "a calendar technicality"': x => { const { ctx, t, T, cam, solo, s } = x, v = camView(CT.views.exit, cam, .2, .4), tt = W_(x, 'technicality', EV(x, 0, 1.44)), ta = W_(x, 'appeal', EV(x, 1, 3.26));   // КРУПНО Маск у выхода: на «technicality» закатывает глаза; на «appeal» поднимает папку APPEAL
    const roll = gauss(t, tt + .3, .35), up = E.outBack(clamp((t - ta + .1) / .3)), P = CT.CFG.exitMusk, fs = CT.CFG.exitFs;
    ctx.save(); shake(ctx, cam);
    CT.court(ctx, v, t, T, { solo, cast: [{ C: C.MUSK, at: P, fs, view: 'threeQuarter', facing: 1, sp: 'MUSK', keys: [[0, 'annoyed'], [ta, 'smug']], look: roll > .2 ? [.1, -1] : [-.3, .1], tilt: -.08 * roll,
      R: { k: 1, to: [lerp(P[0] + 60, P[0] + 150, up), lerp(P[1] - 120, P[1] - 470, up)] }, heldR: (c, Q, sc) => PA.folder(c, Q[0] + 40 * sc, Q[1] - 70 * sc, 170 * sc, 'APPEAL', .05) }] });
    ctx.restore(); },
};
// ---------- помощники ----------
const cubeItem = (v, o = {}) => ({ y: 900, draw: c => { const [x, y, s] = XA.CFG.cube, P = toS(v, [x, y]); PA.grokCube(c, P[0], P[1], s * v.k, o); } });
const muskX = (o = {}) => ({ C: C.MUSK, at: XA.CFG.muskAt, fs: XA.CFG.muskFs, y: XA.CFG.muskY, view: 'threeQuarter', facing: -1, sp: 'MUSK', light: XA.CFG.lightR, ...o });
const judgeC = (o = {}) => ({ C: C.JUDGE, at: CT.CFG.judge, fs: CT.CFG.judgeFs, pin: 'seat', stance: 'sitR', view: 'threeQuarter', facing: 1, keys: [[0, 'stone']], look: [.3, .3], y: 700, ...o });
// замах молотка судьи: кисть над скамьёй, удар в ts
function gavelSwing(t, ts) { const [bx, by] = CT.CFG.bench, up = [bx - 30, by - 110, .9], hit = [bx - 40, by - 22, 1.45];
  const u = t < ts - .2 ? 0 : t < ts ? E.inCubic((t - ts + .2) / .2) : 1, b = t > ts ? E.outCubic(clamp((t - ts) / .4)) : 0;
  const q = t <= ts ? up.map((v, i) => lerp(v, hit[i], u)) : hit.map((v, i) => lerp(v, lerp(hit[i], up[i], .4), b));
  return { hand: [q[0], q[1]], a: q[2], hit: t > ts ? t - ts : -1 }; }
// штамп в кисти секретаря
function stampTool(c, P, sc) { c.save(); c.translate(P[0], P[1]); c.fillStyle = '#4a2a1a'; c.beginPath(); c.roundRect(-14 * sc, -60 * sc, 28 * sc, 50 * sc, 8 * sc); c.fill(); c.fillStyle = '#2a2a30'; c.fillRect(-30 * sc, -10 * sc, 60 * sc, 22 * sc); c.fillStyle = '#c8231f'; c.fillRect(-30 * sc, 12 * sc, 60 * sc, 6 * sc); c.restore(); }
// сервер (ящик) в руках: (x, y) — левый верх
function server(c, x, y, w, t) { const h = w * .42; c.save(); c.fillStyle = '#1c1e24'; c.beginPath(); c.roundRect(x, y, w, h, w * .03); c.fill(); c.lineWidth = w * .015; c.strokeStyle = '#08080a'; c.stroke();
  for (let i = 0; i < 6; i++) { c.fillStyle = (Math.floor(t * 5 + i) % 3) ? '#5dff8a' : '#1e5a30'; c.beginPath(); c.arc(x + w * (.1 + i * .06), y + h * .3, w * .015, 0, 7); c.fill(); } c.fillStyle = '#2c3038'; for (let i = 0; i < 4; i++) c.fillRect(x + w * .5, y + h * (.2 + i * .17), w * .42, h * .08); c.restore(); }
// неоновая вывеска COLOSSUS на подвесах над проходом (L16): k — горит
function neonSign(c, v, k, t) { const P = toS(v, [960, 300]), w = 520 * v.k, h = 110 * v.k; c.save(); c.strokeStyle = '#2a2a30'; c.lineWidth = 3 * v.k;
  for (const sd of [-1, 1]) { c.beginPath(); c.moveTo(P[0] + sd * w * .4, P[1] - h / 2); c.lineTo(P[0] + sd * w * .4, P[1] - 600 * v.k); c.stroke(); }
  c.fillStyle = '#121418'; c.fillRect(P[0] - w / 2, P[1] - h / 2, w, h); c.strokeStyle = '#3a3e46'; c.strokeRect(P[0] - w / 2, P[1] - h / 2, w, h);
  c.font = `900 ${Math.round(h * .62)}px Bahnschrift, 'Arial Black', sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle';
  if (k > 0) { c.shadowColor = '#7dffa6'; c.shadowBlur = 30 * v.k * k; c.fillStyle = `rgba(200,255,215,${k})`; } else c.fillStyle = '#2a3a30'; c.fillText('COLOSSUS', P[0], P[1] + 3 * v.k, w * .9); c.restore();
  if (k > 0) glowSpot(c, P[0], P[1] + h, w * .7, '90,255,140', .25 * k); }
// ближняя правая стойка поверх зажатого рабочего (его плечо заходит за её край)
let RACK = null;
function rackEdge(c, v) { const a = CI.A(); if (!a) return; if (!RACK) RACK = masked(a.plate, polyMask([[[1655, 0], [1920, 0], [1920, 1080], [1655, 1080]]])); plate(c, RACK, v); }
// доска L07: надписи и стирание (wipe 0..1 — губка проходит сверху вниз)
function onBoard(c, v, wipe) { const P = toS(v, [130, 400]), w = 255 * v.k, h = 300 * v.k; c.save(); c.beginPath(); c.rect(P[0], P[1] + h * wipe, w, h * (1 - wipe)); c.clip();
  c.font = `700 ${Math.round(h * .1)}px 'Segoe Print', cursive`; c.fillStyle = '#1c2a6a'; c.textAlign = 'left'; ['SCALING →', 'GPT-3 ✓', 'safety?', 'trust?'].forEach((s, i) => c.fillText(s, P[0] + w * .1, P[1] + h * (.18 + i * .2), w * .8)); c.restore();
  if (wipe > 0 && wipe < 1) { c.fillStyle = '#3a6ad0'; c.fillRect(P[0] + w * .1, P[1] + h * wipe - 10 * v.k, w * .8, 20 * v.k); } }
// пыль в солнечном луче
function dust(c, v, t) { c.save(); c.globalCompositeOperation = 'screen'; for (let i = 0; i < 40; i++) { const h = (Math.sin(i * 91.7) * 43758.5) % 1, g = (Math.sin(i * 17.3) * 1234.5) % 1, x = (Math.abs(h) * 900 + 200 + Math.sin(t * .4 + i) * 30), y = (Math.abs(g) * 600 + 200 - t * 12 * (1 + i % 3)) % 800 + 150;
  const P = toS(v, [x, y]); c.fillStyle = 'rgba(255,240,200,.35)'; c.beginPath(); c.arc(P[0], P[1], (1.5 + i % 3) * v.k, 0, 7); c.fill(); } c.restore(); }

export const OVER = {
};
// вещи нарисованы в кадре (на доске, чеке, табличке, вывеске, экране, стойке, иске) — таблички ядра не нужны
export const SKIP_PROPS = { '2|Fast, cheeky': /GROK/, '2|In 2015 he co-founded a lab called OpenAI,': /OpenAI/, '2|Musk pledged up to a billion dollars.': /\$1,000/, '2|Under oath this year': /\$38/,
  '2|then suggested folding the lab into Tesla.': /OpenAI|TESLA/, '2|In 2018 he left the board.': /CO-CHAIR/, '2|Anthropic.': /ANTHROPIC/, '2|The pitch was simple': /CAREFUL/,
  '2|On TV he promised': /TRUTHGPT/, '2|Its name was Grok.': /GROK/, '2|He built one in Memphis': /MEMPHIS/, '2|He called it Colossus.': /COLOSSUS/,
  '2|Colossus. Built for Grok.': /PROPERTY/, '2|Meanwhile, Musk sued OpenAI and Altman': /MUSK v|NONPROFIT|FOR PROFIT/, '2|Not on the merits.': /TOO LATE/, "2|to buy OpenAI's nonprofit outright.": /OFFER/, '2|ALTMAN: No thank you.': /\$9\.74/, '2|Musk called it "a calendar technicality"': /APPEAL/ };
export const FLASH = {};
