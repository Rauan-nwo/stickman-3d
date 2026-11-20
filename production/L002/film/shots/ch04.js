// film/shots/ch04.js — постановка гл. 4 «The Ghost Investor» (исполнитель A). Ключ плана — 'глава|начало текста' (film/keys.js).
// Рисовальщик плана: x => {...}, x = { ctx, s, t, d, T, cam, camAt, solo, API }. Время — только слова (W_/W0), s.snap, s.ev (EV), s.whip.
// Локации: L13 Багамы (staging/bahamas.js), L12 суд (court.js), L14 тюрьма (prison.js), L01 биржа (nasdaq.js, ведущий), L16 Colossus (colossus_int.js, B).
// Бэнкман-Фрид в тюрьме показан с лицом (sbfPrison, роба): осуждён, приговор подтверждён в апелляции (июнь 2026) — правило 3 не действует (решение координатора 2026-11-20).
import { clamp, lerp, E, templates as TPL } from 'engine';
import { W, H, camView, toS, lerpView, cover, soft, glowSpot } from '../staging/common.js';
import { inOutExpo, gauss, env, W_, W0, EV, shake, whipU, WHIP_DUR } from './common.js';
import { person, sbf, sbfPrison, dario, daniela } from '../chars_L2.js';
import { assistant, inmate, buyer, lawyer, judge, customer, clerkFtx, clerkFtxBare } from '../chars_A.js';
import * as O20 from '../staging/openai20.js';
import * as PR from '../props.js';
import * as PA from '../props_A.js';
import { finger, caption, ots, split, bust } from '../staging/kitA.js';
import * as BH from '../staging/bahamas.js';
import * as CT from '../staging/court.js';
import * as PZ from '../staging/prison.js';
import * as NQ from '../staging/nasdaq.js';
import * as CI from '../staging/colossus_int.js';

const C = { CUST: customer(), CLK: clerkFtx(), CLKB: clerkFtxBare(), SBF: sbf(), SBFP: sbfPrison(), AS: assistant(), INM: inmate(), BUY: buyer(), LAW: lawyer(), JUDGE: judge() };
const whipV = (x, va, vb, tw) => lerpView(camView(va, { ...x.cam, dx: 0 }, .2, .4), camView(vb, { ...x.cam, dx: 0 }, .2, .4), clamp(whipU(x.t, tw)));
// ---------- L13 ----------
const sbfC = (o = {}) => { const [x, y] = BH.CFG.sbf; return { C: C.SBF, at: BH.CFG.sbf, pin: 'seat', stance: 'sitR', view: 'threeQuarter', facing: 1, sp: 'SBF', keys: [[0, 'smile']], look: [.3, .2], y: 1100,
  L: { k: 1, to: [x + 120, y - 60] }, R: { k: 1, to: [x + 230, y - 70] }, heldR: (c, P, sc) => PA.laptop(c, P[0] - 50 * sc, P[1] + 6 * sc, 230 * sc, -.05, null, true), ...o }; };
const asC = (o = {}) => { const [x, y] = BH.CFG.assistant; return { C: C.AS, at: BH.CFG.assistant, fs: BH.CFG.assistantFs, view: 'threeQuarter', facing: -1, sp: 'ASSISTANT', keys: [[0, 'neutral']], look: [-.6, .1], y: 1000,
  L: { k: 1, to: [x - 40, y - 330] }, R: { k: 1, to: [x + 40, y - 320] }, heldL: (c, P, sc) => PA.folder(c, P[0] + 40 * sc, P[1] - 10 * sc, 150 * sc, 'FTX', .05, '#3a6aa8'), ...o }; };
// окно на левом верхнем мониторе: AI LAB — FUNDING ROUND, кнопка INVEST, курсор (k 0..1 — нажата)
function investWin(x, w, h, k, t) { x.fillStyle = '#1a2a40'; x.fillRect(0, 0, w, h); x.fillStyle = '#e8eef6'; x.fillRect(w * .06, h * .08, w * .88, h * .84); x.fillStyle = '#2a3a5a'; x.fillRect(w * .06, h * .08, w * .88, h * .16);
  x.font = `800 ${Math.round(h * .09)}px Bahnschrift, sans-serif`; x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('AI LAB — FUNDING ROUND', w / 2, h * .16, w * .84);
  x.fillStyle = '#556'; x.font = `600 ${Math.round(h * .07)}px Bahnschrift, sans-serif`; x.fillText('Series B · safety research', w / 2, h * .36, w * .8);
  const pr = k > 0 && k < .4; x.fillStyle = k >= .4 ? '#1f8a4c' : pr ? '#1a6a3a' : '#27ae60'; x.beginPath(); x.roundRect(w * .28, h * .52, w * .44, h * .2, h * .04); x.fill();
  x.fillStyle = '#fff'; x.font = `900 ${Math.round(h * .1)}px Bahnschrift, sans-serif`; x.fillText(k >= .4 ? 'INVESTED ✓' : 'INVEST', w / 2, h * .62, w * .4);
  const cx = lerp(w * .85, w * .52, E.inOutCubic(clamp(k * 3))), cy = lerp(h * .9, h * .66, E.inOutCubic(clamp(k * 3))); x.fillStyle = '#fff'; x.strokeStyle = '#111'; x.lineWidth = 2; x.beginPath(); x.moveTo(cx, cy); x.lineTo(cx, cy + h * .14); x.lineTo(cx + h * .04, cy + h * .1); x.lineTo(cx + h * .09, cy + h * .12); x.closePath(); x.fill(); x.stroke(); }
// ---------- L12 ----------
const judgeC = (o = {}) => ({ C: C.JUDGE, at: CT.CFG.judge, fs: CT.CFG.judgeFs, pin: 'seat', stance: 'sitR', view: 'threeQuarter', facing: 1, keys: [[0, 'stone']], look: [.3, .3], y: 700, ...o });
function gavelSwing(t, ts) { const [bx, by] = CT.CFG.bench, up = [bx - 30, by - 110, .9], hit = [bx - 40, by - 22, 1.45];
  const u = t < ts - .2 ? 0 : t < ts ? E.inCubic((t - ts + .2) / .2) : 1, b = t > ts ? E.outCubic(clamp((t - ts) / .4)) : 0;
  const q = t <= ts ? up.map((v, i) => lerp(v, hit[i], u)) : hit.map((v, i) => lerp(v, lerp(hit[i], up[i], .4), b));
  return { hand: [q[0], q[1]], a: q[2], hit: t > ts ? t - ts : -1 }; }
const buyC = (o = {}) => { const [x, y] = CT.CFG.buyer; return { C: C.BUY, at: CT.CFG.buyer, fs: CT.fsAt(y), view: 'threeQuarter', facing: 1, sp: 'BUYER', keys: [[0, 'smirk']], look: [.3, .7], L: { k: 1, to: [x + 40, y - 175] }, R: { k: 1, to: [x + 105, y - 180] },
  heldL: (c, P, sc) => PA.folder(c, P[0] + 40 * sc, P[1] - 30 * sc, 150 * sc, '', .1, '#2a2a30'), ...o }; };
const lawC = (o = {}) => { const [x, y] = CT.CFG.lawyer; return { C: C.LAW, at: CT.CFG.lawyer, fs: CT.fsAt(y), view: 'threeQuarter', facing: -1, sp: 'LAWYER', keys: [[0, 'stone']], look: [-.6, 0], ...o }; };
// ---------- L14 ----------
const inmC = (o = {}) => ({ C: C.INM, at: PZ.CFG.inmate, fs: PZ.CFG.fs, pin: 'seat', stance: 'sitR', view: 'threeQuarter', facing: 1, sp: 'INMATE', keys: [[0, 'neutral']], look: [.6, -.5], light: PZ.CFG.light, warm: PZ.CFG.warm, y: 1150, ...o });
const lowerThird = (ctx, t, at) => { if (t >= at) TPL.lowerThird(ctx, t, { name: 'SAM BANKMAN-FRIED', role: 'SERVING 25 YEARS', at, x: 110 }); };

export const SHOTS = {
  // ===== L13 Багамы 2022 =====
  '4|Go back to April 2022.': x => { const { ctx, t, T, cam, solo } = x, v = camView(BH.views.wide, cam, .25, .35);   // ОБЩИЙ офис: тёплый день, море за окном; Бэнкман-Фрид на мешке с ноутбуком (подпись BAHAMAS · APRIL 2022 — ядро)
    ctx.save(); shake(ctx, cam);
    BH.office(ctx, v, t, T, { solo, cast: [sbfC({ keys: [[0, 'smile']], look: [.4, .7] })] });
    ctx.restore(); },
  '4|A young crypto billionaire named': x => { const { ctx, t, T, cam, solo } = x, v = camView(BH.views.sbf, cam, .2, .4);   // СРЕДНИЙ Бэнкман-Фрид на мешке: футболка, ноутбук, шесть мониторов (подпись SAM BANKMAN-FRIED — ядро)
    ctx.save(); shake(ctx, cam);
    BH.office(ctx, v, t, T, { solo, blur: 3, cast: [sbfC({ keys: [[0, 'smile']], look: [.2, .6], L: { k: 1, to: [BH.CFG.sbf[0] + 150, BH.CFG.sbf[1] - 80 + 6 * Math.sin(t * 16)] } })] });
    ctx.restore(); },
  '4|leads a funding round': x => { const { ctx, t, T, cam, solo, s } = x, v = camView(BH.views.mon0, cam, .1, .4), tl = W_(x, 'lab', s.snap ?? 2.46);   // ВСТАВКА монитор: на «lab» курсор нажимает INVEST в окне AI LAB — FUNDING ROUND
    if (solo) return; ctx.save(); shake(ctx, cam);
    BH.office(ctx, v, t, T, { back: c => BH.mon0(c, v, (q, w, h) => investWin(q, w, h, clamp((t - tl + .35) / .9), t)) });
    ctx.restore(); },
  '4|SBF: AI safety.': x => { const { ctx, t, T, cam, solo, s } = x, tw = s.whip?.t ?? 2.29, tc = W_(x, 'cause', EV(x, 0, 1.54)), to = W_(x, 'off', tw + 1);   // КРУПНО Бэнкман-Фрид: на «cause» показывает большой палец -> вип-пан на ASSISTANT: на «off» прижимает папку
    const v = whipV(x, BH.views.sbf, BH.views.assistant, tw), th = E.outBack(clamp((t - tc + .1) / .25)), [ax, ay] = BH.CFG.assistant, cl = E.inOutCubic(clamp((t - to + .1) / .3)), [sx, sy] = BH.CFG.sbf;
    ctx.save(); shake(ctx, cam);
    BH.office(ctx, v, t, T, { solo, blur: 3, cast: [sbfC({ keys: [[0, 'talk'], [tc, 'smile']], look: [.6, -.1], L: { k: 1, to: th > .05 ? [sx + 160, sy - 260] : [sx + 120, sy - 60] }, heldL: th > .05 ? (c, P, sc) => finger(c, P, sc, -Math.PI / 2, th) : null }),
      asC({ keys: [[0, 'neutral'], [tw, 'worried']], L: { k: 1, to: [lerp(ax - 40, ax - 10, cl), lerp(ay - 330, ay - 380, cl)] }, R: { k: 1, to: [lerp(ax + 40, ax + 20, cl), lerp(ay - 320, ay - 360, cl)] } })] });
    ctx.restore(); },
  '4|SBF: Everything pays off.': x => { const { ctx, t, T, cam, solo, s } = x, tw = s.whip?.t ?? 1.31;   // СРЕДНИЙ Бэнкман-Фрид -> вип-пан к ассистенту на «Everything?»
    const v = whipV(x, { cx: 470, cy: 560, k: 1.9 }, { cx: 820, cy: 540, k: 2.0 }, tw);
    ctx.save(); shake(ctx, cam);
    BH.office(ctx, v, t, T, { solo, blur: 3, cast: [sbfC({ keys: [[0, 'talk'], [tw, 'smile']], look: [.6, -.1] }), asC({ keys: [[0, 'neutral'], [tw, 'question']] })] });
    ctx.restore(); },
  '4|SBF: Eventually.': x => { const { ctx, t, T, cam, solo, s } = x, v = camView(BH.views.wide, cam, .2, .35), te = W_(x, 'Eventually', EV(x, 0, 0)), turn = t > te + .45;   // ОБЩИЙ к мониторам: на «Eventually» отворачивается к мониторам — все графики зелёные
    ctx.save(); shake(ctx, cam);
    BH.office(ctx, v, t, T, { solo, back: c => BH.monitors(c, v, 'g', clamp((t - te - .3) / .5) * 6), cast: [sbfC({ keys: [[0, 'smug']], view: turn ? 'side' : 'threeQuarter', look: turn ? [1, -.4] : [.2, -.1] })] });
    ctx.restore(); },
  '4|Seven months later, it collapsed.': x => { const { ctx, t, T, cam, solo, s } = x, v = camView(BH.views.mons, cam, .2, .4), tc = W_(x, 'collapsed', s.snap ?? 1.3);   // ОБЩИЙ мониторы: на «collapsed» краснеют один за другим и гаснут (подпись NOV 2022 — ядро)
    if (solo) return; ctx.save(); shake(ctx, cam);
    BH.office(ctx, v, t, T, { back: c => { BH.monitors(c, v, 'r', clamp((t - tc + .1) / .5) * 6); BH.monitors(c, v, 'o', clamp((t - tc - .45) / .4) * 6); } });
    ctx.restore(); },
  // ===== сплиты клиент / оператор FTX (вместо фигурок-заглушек шаблона): реплика CLERK звучит дважды — ключи «#1», «#2» (keys.js) =====
  '4|CLERK: Please hold.#1': x => { const { ctx, t, T, cam, solo, s } = x, th = W_(x, 'hold', EV(x, 1, .28));   // СПЛИТ: слева клиент крупно с телефоном у уха, тревожный; справа оператор FTX в гарнитуре; на «hold» из гарнитуры играет музыка ожидания — нотки
    split(ctx, [c => custPane(c, x), c => { if (!solo) BH.office(c, { cx: 1300, cy: 480, k: 1.6 }, t, T, { blur: 6 }); const r = bust(c, t, T, { C: C.CLK, sp: 'CLERK', headY: 420, view: 'threeQuarter', facing: -1, keys: [[0, 'calm']], look: [-.3, .2], light: BH.CFG.light });
      if (!solo) PA.notes(c, r.head[0] - 260, r.head[1] + 140, 60, t - th); }]); },
  '4|CLERK: Please hold.#2': x => { const { ctx, t, T, cam, solo, s } = x, th = W_(x, 'hold', EV(x, 0, .28)), off = E.inOutCubic(clamp((t - th) / .3)), go = E.inCubic(clamp((t - th - .35) / .7));   // СПЛИТ: на «hold» оператор снимает гарнитуру и уходит из окна; клиент ждёт с телефоном у уха
    split(ctx, [c => custPane(c, x), c => { if (!solo) BH.office(c, { cx: 1300, cy: 480, k: 1.6 }, t, T, { blur: 6 }); const X = W / 2 + 900 * go, HS = [X - 120, 360];
      const r = bust(c, t, T, { C: t < th + .15 ? C.CLK : C.CLKB, x: X, sp: 'CLERK', headY: 420, view: 'threeQuarter', facing: go > 0 ? 1 : -1, keys: [[0, 'calm'], [th, 'annoyed']], look: [-.3, .2], light: BH.CFG.light,
        pose: { dy: -12 * Math.abs(Math.sin(go * 14)) }, L: { k: E.outCubic(clamp((t - th + .35) / .35)), fig: [-150, -820 + 380 * off] }, heldL: t >= th + .15 ? (q, P, sc) => headsetProp(q, P, sc) : null }); }]); },
  // ===== L12 суд =====
  '4|He was convicted of fraud and': x => { const { ctx, t, T, cam, solo, s } = x, v = camView({ cx: 1060, cy: 520, k: 2.1 }, cam, .2, .4), tc = W_(x, 'convicted', EV(x, 0, .16)), st = gavelSwing(t, tc + .05);   // ОБЩИЙ зал суда: на «convicted» молоток бьёт
    ctx.save(); ctx.translate(0, st.hit > 0 ? 6 * Math.exp(-st.hit * 12) * Math.sin(st.hit * 80) : 0); shake(ctx, cam);
    CT.court(ctx, v, t, T, { solo, cast: [judgeC({ keys: [[0, 'stone']], R: { k: 1, to: st.hand }, heldR: (c, P, sc) => PA.gavel(c, P[0], P[1], sc * 1.1, st.a) })] });
    if (!solo && st.hit >= 0 && st.hit < .3) { const P = toS(v, CT.CFG.bench); glowSpot(ctx, P[0] - 50, P[1], 80 * v.k, '255,240,200', .6 * (1 - st.hit / .3)); }
    ctx.restore(); },
  '4|Including that slice of Anthropic.': x => { const { ctx, t, T, cam, solo, s } = x, v = camView(CT.views.ledge, cam, .1, .35), ta = W_(x, 'Anthropic', s.snap ?? 1.16);   // ВСТАВКА конверт: на «Anthropic» на стол ложится конверт ANTHROPIC SHARES (кладёт юрист — через плечо)
    if (solo) return; const dn = E.inOutCubic(clamp((t - ta + .45) / .45)), L = toS(v, [CT.CFG.ledge[0] - 30, CT.CFG.ledge[1] - 6]), P = [lerp(L[0] + 220, L[0], dn), lerp(L[1] - 360, L[1], dn)];
    ctx.save(); shake(ctx, cam);
    CT.court(ctx, v, t, T, {});
    PA.envelope(ctx, P[0], P[1], 520, 'ANTHROPIC SHARES', lerp(-.25, -.04, dn), { thick: true });
    ots(ctx, t, T, { C: C.LAW, who: 'lawyer', side: 'R', hand: t < ta + .1 ? [P[0] + 230, P[1] + 40] : [P[0] + 330, P[1] - 120], light: CT.CFG.light });
    if (t > ta) glowSpot(ctx, P[0], P[1], 300, '255,240,210', .25 * Math.exp(-(t - ta) * 5));
    ctx.restore(); },
  '4|BUYER: One point three?': x => { const { ctx, t, T, cam, solo, s } = x, tw = s.whip?.t ?? 1.29, t3 = W_(x, 'three', EV(x, 1, .54)), tl = W_(x, 'leave', tw + .6);   // СРЕДНИЙ покупатель листает папку; на «three» поднимает глаза -> вип-пан на LAWYER: на «leave» юрист пододвигает конверт
    const v = whipV(x, CT.views.buyer, CT.views.lawyer, tw), push = E.inOutCubic(clamp((t - tl + .2) / .35)), [lx, ly] = CT.CFG.lawyer;
    ctx.save(); shake(ctx, cam);
    CT.court(ctx, v, t, T, { solo, blur: 3, cast: [buyC({ look: t > t3 ? [.7, -.1] : [.3, .8], L: { k: 1, to: [CT.CFG.buyer[0] + 40, CT.CFG.buyer[1] - 175 + 6 * Math.sin(t * 12) * (t < t3 ? 1 : 0)] } }),
      lawC({ keys: [[0, 'stone'], [tw, 'smirk']], R: { k: 1, to: [lerp(lx - 60, lx - 150, push), ly - 185] }, heldR: (c, P, sc) => PA.envelope(c, P[0] - 60 * sc, P[1] - 10 * sc, 150 * sc, 'ANTHROPIC SHARES', .05, { thick: true }) })] });
    ctx.restore(); },
  '4|BUYER: Will he mind?': x => { const { ctx, t, T, cam, solo, s } = x, tw = s.whip?.t ?? 1.13, tp = W_(x, 'prison', EV(x, 0, 1.47));   // ОБЩИЙ оба: покупатель «Will he mind?» -> вип-пан: на «prison» юрист кивает на пустую скамью подсудимых
    const v = whipV(x, { cx: 900, cy: 620, k: 1.8 }, { cx: 820, cy: 600, k: 1.6 }, tw), nod = gauss(t, tp + .15, .15), pt = E.outBack(clamp((t - tp + .1) / .3)), [lx, ly] = CT.CFG.lawyer;
    ctx.save(); shake(ctx, cam);
    CT.court(ctx, v, t, T, { solo, cast: [buyC({ keys: [[0, 'question']], look: [.6, 0] }), lawC({ keys: [[0, 'stone'], [tp, 'calm']], tilt: -.12 * nod, look: t > tp ? [-1, .1] : [-.6, 0], L: { k: pt, to: [lx - 170, ly - 250] }, heldL: (c, P, sc) => finger(c, P, sc, Math.PI * 1.05, pt) })] });
    ctx.restore(); },
  // ===== L01 биржа (локация ведущего) =====
  '4|So what are those same shares': x => { const { ctx, t, T, cam, solo, s } = x, v = camView(NQ.views.wide, cam, .25, .35), td = W_(x, 'today', s.snap ?? 1.56);   // ОБЩИЙ конфетти: на «today» на видеостене над сценой загорается ANT
    const k = E.outCubic(clamp((t - td) / .25));
    ctx.save(); shake(ctx, cam);
    NQ.stage(ctx, v, t, T, { solo, dario: { keys: [[0, 'smile']], look: [-.2, -.4] }, daniela: { keys: [[0, 'smile']], look: [.4, -.5] }, confetti: { size: 1.2, dens: 1.1 } });
    if (!solo && k > 0) { const P = toS(v, [960, 430]); ctx.save(); ctx.globalAlpha = k; ctx.font = `900 ${Math.round(120 * v.k)}px Bahnschrift, 'Arial Black', sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.shadowColor = '#9fd0ff'; ctx.shadowBlur = 40 * v.k; ctx.fillStyle = '#f2f8ff'; ctx.fillText('ANT', P[0], P[1]); ctx.restore(); glowSpot(ctx, P[0], P[1], 500 * v.k, '160,210,255', .35 * k * (1 - .5 * clamp(t - td))); }
    ctx.restore(); },
  // ===== L14 тюрьма =====
  "4|INMATE: Hey. Didn't you own that?": x => { const { ctx, t, T, cam, solo, s } = x, tw = s.whip?.t ?? 2.23, th = W_(x, 'that', EV(x, 1, 1.56));   // ОБЩИЙ комната с ТВ: эфир биржи; на «that» заключённый показывает на экран -> вип-пан на SBF (в робе, у ТВ, подпись); на «while» не отводит глаз от ТВ
    const v = whipV(x, { cx: 940, cy: 540, k: 1.18 }, PZ.views.sbf, tw), pt = E.outBack(clamp((t - th + .1) / .3));
    ctx.save(); shake(ctx, cam);
    PZ.hall(ctx, v, t, T, { solo, back: c => { PZ.tvScreen(c, v, (q, w, h) => PZ.tvNews(q, w, h, t)); glowSpot(c, ...toS(v, [1400, 300]), 520 * v.k, '150,255,220', .12); },
      cast: [inmC({ keys: [[0, 'talk']], look: t < th ? [.5, -.6] : [.8, -.8], R: { k: pt, to: [700, 560] }, heldR: (c, P, sc) => finger(c, P, sc, -Math.PI * .3, pt) }),
        sbfC2({ keys: [[0, 'stone'], [tw + .3, 'calm']] })], over: c => tvGlow(c, v, 0) });
    ctx.restore(); lowerThird(ctx, t, tw + .25); },
  '4|INMATE: What happened?': x => { const { ctx, t, T, cam, solo, s } = x, tw = s.whip?.t ?? 1.07, th = W_(x, 'happened', EV(x, 0, .18)), jump = E.outBack(clamp((t - tw - .3) / .3));   // СРЕДНИЙ сокамерник поворачивается к нему -> вип-пан на SBF: цифра на ТВ снова прыгает вверх, в стекле экрана — отражение Бэнкман-Фрида
    const v = whipV(x, PZ.views.inmate, { cx: 1340, cy: 470, k: 1.9 }, tw), turn = E.inOutCubic(clamp((t - th) / .3));
    ctx.save(); shake(ctx, cam);
    PZ.hall(ctx, v, t, T, { solo, back: c => { PZ.tvScreen(c, v, (q, w, h) => { PZ.tvNews(q, w, h, t, jump); reflection(q, w, h); }); glowSpot(c, ...toS(v, [1400, 300]), 520 * v.k, '150,255,220', .12 + .1 * jump); },
      cast: [inmC({ keys: [[0, 'talk']], look: [lerp(.6, 1, turn), lerp(-.6, -.1, turn)], turn: .1 * turn }), sbfC2({ keys: [[0, 'stone'], [tw, 'calm']] })], over: c => tvGlow(c, v, jump) });
    ctx.restore(); },
  '4|He has asked for a presidential pardon.': x => { const { ctx, t, T, cam, solo, s } = x, tp = W_(x, 'pardon', s.snap ?? 1.22), k = clamp((t + .3) / (tp + .3));   // СРЕДНИЙ Бэнкман-Фрид пишет: лист на колене, ручка; на «pardon» дописывает REQUEST FOR PARDON
    const v = camView({ cx: 1330, cy: 640, k: 2.0 }, cam, .15, .15), [sx, sy] = PZ.CFG.sbfSeat, wr = Math.sin(t * 14);
    ctx.save(); shake(ctx, cam);
    PZ.hall(ctx, v, t, T, { solo, back: c => PZ.tvScreen(c, v, (q, w, h) => PZ.tvNews(q, w, h, t)),
      cast: [sbfC2({ keys: [[0, 'stone']], look: [-.2, .9], view: 'threeQuarter', facing: -1, L: { k: 1, to: [sx - 70, sy - 40] }, R: { k: 1, to: [sx - 10 + 18 * wr * (1 - Math.floor(k)), sy - 70 + 6 * Math.abs(wr)] },
        heldL: (c, P, sc) => PA.sheet(c, P[0] + 60 * sc, P[1] - 40 * sc, 190 * sc, .08, (q, w, h) => pardonText(q, w, h, k)),
        heldR: (c, P, sc) => { c.save(); c.translate(P[0], P[1]); c.rotate(-.5); c.fillStyle = '#1c1c24'; c.fillRect(-4 * sc, -70 * sc, 8 * sc, 70 * sc); c.restore(); } })], over: c => tvGlow(c, v, 0) });
    if (!solo && t > tp) glowSpot(ctx, ...toS(v, [sx - 50, sy - 200]), 140 * v.k, '255,250,230', .2 * Math.exp(-(t - tp) * 4));
    ctx.restore(); },
  '4|And on Thursday, he could only watch.': x => { const { ctx, t, T, cam, solo, s } = x, tw = W_(x, 'watch', s.snap ?? 1.54), g = E.inOutCubic(clamp((t - tw) / .35));   // СВЕРХКРУПНО лицо Бэнкман-Фрида в свете ТВ; на «watch» цифра на экране за кадром прыгает — свет на лице зеленеет
    const [sx, sy] = PZ.CFG.sbfSeat, head = [sx + 20, sy - 330], v = camView({ cx: head[0] - 10, cy: head[1] - 25, k: 2.8 }, cam, .1, .25);
    ctx.save(); shake(ctx, cam);
    PZ.hall(ctx, v, t, T, { solo, blur: 6, cast: [sbfC2({ keys: [[0, 'stone'], [tw + .2, 'calm']], look: [.6, -.7], tilt: -.04 })], over: c => tvGlow(c, v, g, 1) });
    ctx.restore(); },
  // ===== L16 Colossus (локация B) =====
  "4|Let's go back to the machine.": x => { const { ctx, t, T, cam, solo, s } = x, tm = W_(x, 'machine', s.snap ?? .94), v = camView({ cx: 470, cy: 520, k: 3.2 }, cam, .1, .4);   // ВСТАВКА стойка: на «machine» стойка загорается зелёным рядом огоньков
    if (solo) return; ctx.save(); shake(ctx, cam);
    CI.scene(ctx, v, t, T, {});
    for (let i = 0; i < 12; i++) { const u = E.outCubic(clamp((t - tm - i * .03) / .12)); if (u <= 0) continue; const P = toS(v, [452 + (i % 2) * 22, 390 + Math.floor(i / 2) * 42]); ctx.fillStyle = `rgba(120,255,160,${u})`; ctx.beginPath(); ctx.arc(P[0], P[1], 5 * v.k, 0, 7); ctx.fill(); glowSpot(ctx, P[0], P[1], 26 * v.k, '90,255,140', .5 * u); }
    ctx.restore(); },
};
// окно клиента: ночная комната (размытый плейт L07), клиент по грудь, телефон у уха, тревожный
function custPane(c, x) { const { t, T, solo } = x; if (!solo) O20.office(c, { cx: 760, cy: 420, k: 1.5 }, t, T, { blur: 6 });
  bust(c, t, T, { C: C.CUST, sp: 'CUSTOMER', headY: 420, view: 'threeQuarter', facing: 1, keys: [[0, 'worried']], look: [.4, -.1], handset: 'R', light: [1, -.4] }); }
// гарнитура в кисти (снята): дуга и наушник
function headsetProp(q, P, sc) { q.save(); q.translate(P[0], P[1]); q.lineCap = 'round'; q.strokeStyle = '#141014'; q.lineWidth = 12 * sc; q.beginPath(); q.arc(0, 100 * sc, 90 * sc, Math.PI * 1.05, Math.PI * 1.95); q.stroke();   // дуга свисает из кисти вниз
  q.fillStyle = '#26262e'; q.beginPath(); q.ellipse(-86 * sc, 130 * sc, 24 * sc, 36 * sc, 0, 0, Math.PI * 2); q.fill(); q.lineWidth = 5 * sc; q.stroke(); q.restore(); }
// Бэнкман-Фрид в тюрьме (роба, sbfPrison) на правом табурете у ТВ, лицом к экрану; свет — от ТВ сверху справа
const sbfC2 = (o = {}) => ({ C: C.SBFP, at: PZ.CFG.sbfSeat, fs: PZ.CFG.fs, pin: 'seat', stance: 'sitR', view: 'threeQuarter', facing: 1, sp: 'SBF', keys: [[0, 'stone']], look: [.6, -.7], rest: 'flat',
  light: [1, -1], warm: '#bfffe8', y: 1150, ...o });
// свет экрана ТВ на героях (холодный, g 0..1 — зеленеет), k — сила
function tvGlow(c, v, g = 0, k = .6) { const [sx, sy] = PZ.CFG.sbfSeat, P = toS(v, [sx + 40, sy - 330]), rgb = `${Math.round(150 - 70 * g)},255,${Math.round(220 - 110 * g)}`;
  glowSpot(c, P[0], P[1], 260 * v.k, rgb, .22 * k + .12 * g); }
// письмо о помиловании (дописывается, k 0..1)
function pardonText(q, w, h, k) { q.font = `900 ${Math.round(w * .085)}px 'Courier New', monospace`; q.fillStyle = '#141014'; q.textAlign = 'center'; q.fillText('REQUEST FOR PARDON', w / 2, h * .1, w * .9);
  q.font = `700 ${Math.round(w * .07)}px 'Segoe Print', cursive`; q.fillStyle = '#1c2a6a'; q.textAlign = 'left'; const L = ['Dear Mr. President,', 'I respectfully ask', 'for clemency...', '', '— S.B.F.']; const n = Math.ceil(L.join('').length * k); let c = 0;
  L.forEach((ln, i) => { const part = ln.slice(0, Math.max(0, n - c)); c += ln.length; q.fillText(part, w * .1, h * (.24 + i * .12), w * .8); }); }
// отражение Бэнкман-Фрида в стекле экрана ТВ: бледный силуэт с копной кудрей
function reflection(x, w, h) { x.save(); x.globalAlpha = .28; x.fillStyle = '#d8fff0'; x.filter = 'blur(3px)'; const cx = w * .72, cy = h * .55;
  x.beginPath(); x.ellipse(cx, cy, w * .07, h * .12, 0, 0, 7); x.fill(); for (let i = 0; i < 9; i++) { x.beginPath(); x.arc(cx - w * .08 + i * w * .02, cy - h * .12 + (i % 2) * h * .02, w * .025, 0, 7); x.fill(); }
  x.beginPath(); x.ellipse(cx, cy + h * .3, w * .12, h * .16, 0, Math.PI, 0); x.fill(); x.restore(); }
export const OVER = {
};
// вещи нарисованы в кадре (экран монитора, конверт, письмо, видеостена) — таблички ядра не нужны; подпись SBF в тюрьме — нижняя плашка (lowerThird)
export const SKIP_PROPS = { '4|leads a funding round': /INVEST|AI LAB/, '4|Including that slice of Anthropic.': /ANTHROPIC/, '4|So what are those same shares': /ANT/,
  "4|INMATE: Hey. Didn't you own that?": /BANKMAN/, '4|He has asked for a presidential pardon.': /PARDON/ };
export const FLASH = {};
