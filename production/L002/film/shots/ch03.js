// film/shots/ch03.js — постановка гл. 3 «Evil» (исполнитель A). Ключ плана — 'глава|начало текста' (film/keys.js).
// Рисовальщик плана: x => {...}, x = { ctx, s, t, d, T, cam, camAt, solo, API }. Время — только слова (W_/W0), s.snap, s.ev (EV), s.whip.
// Локации: L10 xAI (staging/xai.js), L09 Anthropic (ant.js), L22 спортзал (gym.js), L14 тюрьма (prison.js), L04 Starbase и L03 кабинет ведущего (ведущего, только импорт),
// L16 Colossus внутри (исполнитель B — gym/colossus_int). Шаблоны (T-*) — у аниматика.
import { clamp, lerp, E } from 'engine';
import { W, H, camView, toS, lerpView, cover, soft, glowSpot, sleeveIn } from '../staging/common.js';
import { inOutExpo, gauss, env, W_, W0, EV, shake, whipU, WHIP_DUR } from './common.js';
import { person, musk, dario, daniela } from '../chars_L2.js';
import { engineer, engineer2, coach, boxer } from '../chars_A.js';
import * as PR from '../props.js';
import * as PA from '../props_A.js';
import { finger, caption, sleeve, ots, split } from '../staging/kitA.js';
import * as XA from '../staging/xai.js';
import * as AN from '../staging/ant.js';
import * as GY from '../staging/gym.js';
import * as PZ from '../staging/prison.js';
import * as SB from '../staging/starbase.js';
import * as HO from '../staging/host.js';
import * as CI from '../staging/colossus_int.js';

const C = { ENG: engineer(), ENG2: engineer2(), DAR: dario(), DAN: daniela(), MUSK: musk(), COACH: coach(), BOXER: boxer(), BOXT: boxer(true) };
// ---------- L10 xAI: инженеры в креслах (pin seat, тело за спинкой кресла), кубик Grok на столе ----------
const typing = (t, P, ph = 0) => [P[0] + 12 * Math.sin(t * 17 + ph), P[1] - 4 * Math.abs(Math.sin(t * 23 + ph))];
const engL = (o = {}) => ({ C: C.ENG, at: XA.CFG.seatL, pin: 'seat', stance: 'sitR', view: 'threeQuarter', facing: 1, sp: 'ENGINEER', light: XA.CFG.lightL, keys: [[0, 'neutral']], look: [.5, -.2], ...o });
const engR = (o = {}) => ({ C: C.ENG2, at: XA.CFG.seatR, pin: 'seat', stance: 'sitL', view: 'threeQuarter', facing: -1, sp: 'ENGINEER 2', light: XA.CFG.lightR, keys: [[0, 'neutral']], look: [-.5, -.2], ...o });
const cubeItem = (v, o = {}) => ({ y: 900, draw: c => { const [x, y, s] = XA.CFG.cube, P = toS(v, [x, y]); PA.grokCube(c, P[0], P[1], s * v.k, o); } });
// экран монитора: левый — чат Claude (via Cursor) с кодом, правый — тоже чат (соседка)
const claudeScreen = (k, t, grey = 0) => PA.codeScreen({ k, t, title: 'CLAUDE (via CURSOR)', grey });

export const SHOTS = {
  // ===== сплит (вместо фигурок-заглушек шаблона) =====
  '3|So why would a company pick a fight': x => { const { ctx, t, T, cam, solo, s } = x, tr = W_(x, 'richest', EV(x, 1, 1.88)), drop = clamp((t - tr) / .3), MP = SB.CFG.muskNear, MF = SB.CFG.muskNearFs;   // СПЛИТ лицом к лицу: слева Маск, справа Амодеи; на «richest» перед Маском на стол падает табличка RICHEST MAN ON EARTH
    split(ctx, [c => { const v = { cx: 600, cy: 640, k: 1.55 }; SB.office(c, v, t, T, { solo, blur: 3, musk: { at: MP, fs: MF, view: 'threeQuarter', facing: 1, keys: [[0, 'smug']], look: [.8, 0] } });
        if (!solo && t > tr) { const P = toS(v, [790, lerp(560, 838, E.inCubic(drop))]), b = t > tr + .3 ? Math.abs(Math.sin((t - tr - .3) * 16)) * Math.exp(-(t - tr - .3) * 6) * 10 : 0; PA.nameplate(c, P[0], P[1] - b, 330, 'RICHEST MAN ON EARTH', drop < 1 ? .3 * (1 - drop) : 0); } },
      c => { const v = { cx: 990, cy: 610, k: 1.4 }; AN.office(c, v, t, T, { solo, blur: 3, cast: [
        { C: C.DAN, at: [880, 930], view: 'threeQuarter', facing: -1, keys: [[0, 'stone']], look: [-.8, 0] }, { C: C.DAR, at: [1100, 930], view: 'threeQuarter', facing: -1, keys: [[0, 'stone']], look: [-.8, 0] }] }); }]);
    },
  // ===== L22 спортзал =====
  "3|If the reports are right": x => { const { ctx, t, T, cam, solo, s } = x, v = camView(GY.views.wide, cam, .25, .4), tb = W_(x, 'boxing', EV(x, 1, 2.56));   // ОБЩИЙ ринг: боксёр бьёт по лапам тренера; на «boxing» гонг
    ctx.save(); shake(ctx, cam);
    GY.ring(ctx, v, t, T, { solo, back: c => GY.gong(c, v, t - tb), cast: [coachC(t), boxerC(t)] });
    ctx.restore(); },
  "3|with your opponent's coach.": x => { const { ctx, t, T, cam, solo, s } = x, tc = W_(x, 'coach', s.snap ?? 1.08), push = E.inOutCubic(clamp((t - tc + .1) / .4)), [cx, cy] = GY.CFG.coach;   // КРУПНО тренер: на «coach» видна надпись RIVAL на его футболке (наезд на грудь)
    const v = camView(lerpView(GY.views.coach, { cx, cy: cy - 260, k: 3.6 }, push), cam, .2, .3);
    ctx.save(); shake(ctx, cam);
    GY.ring(ctx, v, t, T, { solo, blur: 3, cast: [coachC(t, { keys: [[0, 'smirk']], view: 'threeQuarter', facing: -1, look: [-.2, 0] }), boxerC(t)] });
    ctx.restore(); },
  '3|Sooner or later, the coach notices.': x => { const { ctx, t, T, cam, solo, s } = x, v = camView(GY.views.two, cam, .2, .35), tn = W_(x, 'notices', s.snap ?? 1.22);   // СРЕДНИЙ на ринге: на «notices» тренер опускает лапы, боксёр замирает
    ctx.save(); shake(ctx, cam);
    GY.ring(ctx, v, t, T, { solo, cast: [coachC(t, { drop: E.inOutCubic(clamp((t - tn) / .35)), keys: [[0, 'neutral'], [tn, 'annoyed']] }), boxerC(t, { stop: tn + .1 })] });
    ctx.restore(); },
  '3|COACH: Who are you training for?': x => { const { ctx, t, T, cam, solo, s } = x, tw = s.whip?.t ?? 1.48, tf = W_(x, 'for', EV(x, 0, .66)), tn = W_(x, 'Nobody', tw + .02);   // КРУПНО тренер: на «for» щурится -> вип-пан на BOXER: на «Nobody» боксёр отводит глаза
    const v = whipV(x, GY.views.coach, GY.views.boxer, tw);
    ctx.save(); shake(ctx, cam);
    GY.ring(ctx, v, t, T, { solo, blur: 3, cast: [coachC(t, { drop: 1, keys: [[0, 'neutral'], [tf, 'annoyed']], look: [-.6, 0] }), boxerC(t, { stop: 0, keys: [[0, 'neutral'], [tn, 'worried']], look: t > tn ? [-.9, .4] : [.7, 0] })] });
    ctx.restore(); },
  '3|COACH: Then why is your shirt on backwards?': x => { const { ctx, t, T, cam, solo, s } = x, tb = W_(x, 'backwards', s.snap ?? 1.26), push = E.inOutCubic(clamp((t - tb + .15) / .35));   // ВСТАВКА спина боксёра: на «backwards» видна бирка футболки наружу; тренер уходит с ринга, лапы падают на пол
    const [bx, by] = GY.CFG.boxer, v = camView(lerpView({ cx: bx + 60, cy: by - 320, k: 2.4 }, { cx: bx, cy: by - 260, k: 3.4 }, push), cam, .1, .3), go = clamp((t - tb - .1) / 1.2), [cx, cy] = GY.CFG.coach, fall = E.inCubic(clamp((t - tb) / .3));
    ctx.save(); shake(ctx, cam);
    GY.ring(ctx, v, t, T, { solo, items: [{ y: 781, draw: c => { if (t < tb) return; for (const [dx, a] of [[-40, .4], [50, -.3]]) { const P = toS(v, [cx + dx, lerp(cy - 330, cy - 4, fall)]); PA.mitt(c, P[0], P[1], GY.CFG.fs * v.k * 1.3, a + fall * 1.2); } } }],
      cast: [{ C: C.COACH, at: [lerp(cx, cx + 420, go), cy], view: 'threeQuarter', facing: go > 0 ? 1 : -1, sp: 'COACH', keys: [[0, 'annoyed']], look: [-.5, 0], pose: { dy: -6 * Math.abs(Math.sin(go * 20)) } },
        { C: C.BOXT, at: [bx, by], view: 'back', facing: 1, keys: [[0, 'neutral']], L: { k: 1, to: [bx - 60, by - 260] }, R: { k: 1, to: [bx + 60, by - 260] }, heldL: (c, P, sc) => PA.glove(c, P[0], P[1], sc), heldR: (c, P, sc) => PA.glove(c, P[0], P[1], sc) }] });
    ctx.restore(); },
  // ===== L04 Starbase (локация ведущего) =====
  "3|Musk's public reaction?": x => { const { ctx, t, T, cam, solo, s } = x, v = camView(SB.views.muskMid, cam, .2, .45), tr = W_(x, 'reaction', s.snap ?? .66), op = E.outBack(clamp((t - tr + .1) / .3));   // СРЕДНИЙ Маск с телефоном у окна: на «reaction» открывает телефон, большие пальцы над экраном
    const [mx, my] = SB.CFG.musk, PH = [mx + 38, my - 175 - 20 * op];   // телефон у груди (fs .35: грудь ≈ 170 px над ступнями)
    ctx.save(); shake(ctx, cam);
    SB.office(ctx, v, t, T, { solo, blur: 3, musk: { view: 'threeQuarter', facing: 1, keys: [[0, 'neutral'], [tr, 'smirk']], look: [.4, .9], R: { k: 1, to: PH }, L: { k: op, to: [PH[0] - 12, PH[1] - 6 + 6 * Math.sin(t * 22)] },
      heldR: (c, P, sc) => PR.phone(c, P[0], P[1] - 40 * sc, 70 * sc, -.1, (q, w, h) => { q.fillStyle = op > .3 ? '#15181e' : '#06070a'; q.fillRect(0, 0, w, h); if (op > .3) { q.fillStyle = 'rgba(220,226,236,.6)'; for (let i = 0; i < 5; i++) q.fillRect(w * .1, h * (.25 + i * .1), w * (i % 2 ? .5 : .8), h * .04); } }) } });
    ctx.restore(); },
  '3|And what would he do about it?': x => { const { ctx, t, T, cam, solo, s } = x, v = camView(SB.views.muskCu, cam, .2, .45), ti = W_(x, 'it', s.snap ?? .88), dn = E.inOutCubic(clamp((t - ti + .35) / .35));   // КРУПНО Маск: на «it» кладёт телефон экраном вниз на подоконник
    const [mx, my] = SB.CFG.musk, SILL = [mx + 100, 748], hand = [lerp(mx + 38, SILL[0], dn), lerp(my - 180, SILL[1] - 6, dn)];
    ctx.save(); shake(ctx, cam);
    SB.office(ctx, v, t, T, { solo, blur: 3, musk: { view: 'threeQuarter', facing: 1, keys: [[0, 'smirk'], [ti, 'calm']], look: [.6, .4 + .3 * dn], R: { k: 1, to: hand },
      heldR: (c, P, sc) => { if (dn < .95) PR.phone(c, P[0], P[1] - 40 * sc, 70 * sc, -.1 + 1.45 * dn, (q, w, h) => { q.fillStyle = '#15181e'; q.fillRect(0, 0, w, h); }); else { c.save(); c.fillStyle = '#0e0e12'; c.beginPath(); c.roundRect(P[0] - 40 * sc, P[1] - 10 * sc, 140 * sc, 22 * sc, 6 * sc); c.fill(); c.restore(); } } } });
    ctx.restore(); },
  '3|Musk himself pointed to the bias.': x => { const { ctx, t, T, cam, solo, s } = x, v = camView(SB.views.muskMid, cam, .2, .45), tb = W_(x, 'bias', s.snap ?? 1.42), jab = t > tb ? Math.abs(Math.sin((t - tb) * 14)) * Math.exp(-(t - tb) * 2) : 0;   // СРЕДНИЙ Маск у окна: на «bias» тычет пальцем в экран телефона
    const [mx, my] = SB.CFG.musk, PH = [mx + 38, my - 185];
    ctx.save(); shake(ctx, cam);
    SB.office(ctx, v, t, T, { solo, blur: 3, musk: { view: 'threeQuarter', facing: 1, keys: [[0, 'neutral'], [tb, 'fury']], look: [.4, .9], R: { k: 1, to: PH }, L: { k: E.outCubic(clamp((t - tb + .2) / .2)), to: [PH[0] - 4, PH[1] - 30 + 10 * jab] },
      heldL: (c, P, sc) => finger(c, P, sc, Math.PI * .45, 1), heldR: (c, P, sc) => PR.phone(c, P[0], P[1] - 40 * sc, 70 * sc, -.1, PR.postScreen({ evilK: 1 })) } });
    ctx.restore(); },
  "3|Either way, he wasn't done.": x => { const { ctx, t, T, cam, solo, s } = x, v = camView(SB.views.muskCu, cam, .2, .45), td = W_(x, 'done', s.snap ?? 1.2), up = E.inOutCubic(clamp((t - td + .1) / .4));   // КРУПНО Маск: на «done» снова берёт телефон с подоконника
    const [mx, my] = SB.CFG.musk, SILL = [mx + 100, 748], hand = [lerp(SILL[0], mx + 38, up), lerp(SILL[1] - 6, my - 180, up)], reach = E.outCubic(clamp((t - td + .45) / .3));
    ctx.save(); shake(ctx, cam);
    SB.office(ctx, v, t, T, { solo, blur: 3, musk: { view: 'threeQuarter', facing: 1, keys: [[0, 'calm'], [td, 'smug']], look: [.5, .6], R: { k: reach, to: hand },
      heldR: (c, P, sc) => { if (t > td - .05) PR.phone(c, P[0], P[1] - 40 * sc, 70 * sc, 1.35 * (1 - up) - .1, (q, w, h) => { q.fillStyle = '#15181e'; q.fillRect(0, 0, w, h); q.fillStyle = 'rgba(220,226,236,.6)'; for (let i = 0; i < 5; i++) q.fillRect(w * .1, h * (.25 + i * .1), w * .7, h * .04); }); } },
      under: null });
    if (!solo && t < td - .05) { const P = toS(v, [SILL[0] + 30, SILL[1] - 4]); ctx.save(); ctx.fillStyle = '#0e0e12'; ctx.beginPath(); ctx.roundRect(P[0] - 40 * v.k * .35, P[1] - 6 * v.k * .35, 140 * v.k * .35, 22 * v.k * .35, 6); ctx.fill(); ctx.restore(); }
    ctx.restore(); },
  // ===== L03 кабинет ведущего (локация ведущего): принтер на столе =====
  '3|Their AI, he said': x => { const { ctx, t, T, cam, solo, s } = x, v = camView({ cx: 1250, cy: 500, k: 4.2 }, cam, .1, .35), th = W_(x, 'hates', EV(x, 1, 1.78));   // ВСТАВКА принтер ведущего: принтер печатает пост; на «hates» лист ползёт наружу
    if (solo) return; const out = clamp((t - th + .2) / Math.max(1, x.d - th)), P = toS(v, [1250, 548]);
    ctx.save(); shake(ctx, cam);
    HO.office(ctx, v, t, T, { host: false });
    printOut(ctx, P, 52 * v.k, out, t, 0);
    ctx.restore(); },
  '3|Fix it."': x => { const { ctx, t, T, cam, solo, s } = x, v = camView({ cx: 1250, cy: 505, k: 4.2 }, cam, .1, .35), tf = W_(x, 'Fix', EV(x, 0, 0));   // ВСТАВКА лист из принтера: на «Fix» лист падает в лоток — строка с evil обведена красным
    if (solo) return; const P = toS(v, [1250, 548]), drop = E.inCubic(clamp((t - tf) / .25));
    ctx.save(); shake(ctx, cam);
    HO.office(ctx, v, t, T, { host: false });
    printOut(ctx, P, 52 * v.k, 1, t, drop, clamp((t - tf - .15) / .5));
    ctx.restore(); },
  // ===== L16 Colossus внутри (локация B) =====
  '3|Which raises a question': x => { const { ctx, t, T, cam, solo, s } = x, v = camView(CI.views.wide, cam, .2, .4), tq = W_(x, 'question', EV(x, 1, .66));   // ОБЩИЙ проход гудит: на «question» счётчик электричества на стойке крутится быстрее
    if (solo) return; const sp = t < tq ? 2 : 2 + 14 * E.inCubic(clamp((t - tq) / .6));
    ctx.save(); shake(ctx, cam);
    CI.scene(ctx, v, t, T, { over: c => meter(c, v, t * 2 + (t > tq ? (t - tq) * (sp - 2) * .5 : 0), sp) });
    ctx.restore(); },
  // ===== L14 тюрьма =====
  '3|Because first, meet the man': x => { const { ctx, t, T, cam, solo, s } = x, v = camView({ cx: 1130, cy: 470, k: 1.45 }, cam, .25, .4), tr = W_(x, 'richest', s.snap ?? 2.54), turn = E.inOutCubic(clamp((t - tr - .1) / .4));   // ОБЩИЙ комната с ТВ: на «richest» на экране ТВ проступает знак $; тень у ТВ поворачивается (правило 3 — только тень)
    if (solo) return; ctx.save(); shake(ctx, cam);
    PZ.room(ctx, v, t, T, {});
    PZ.tvScreen(ctx, v, (q, w, h) => { tvNews(q, w, h, t); const k = E.outBack(clamp((t - tr) / .3)); if (k > 0) { q.fillStyle = 'rgba(8,20,16,.75)'; q.fillRect(0, 0, w, h); q.save(); q.translate(w / 2, h / 2); q.scale(k, k); q.font = `900 ${Math.round(h * .7)}px Bahnschrift, sans-serif`; q.textAlign = 'center'; q.textBaseline = 'middle'; q.shadowColor = '#7dffa6'; q.shadowBlur = 30; q.fillStyle = '#c8ffd8'; q.fillText('$', 0, h * .04); q.restore(); } });
    PZ.wallShadow(ctx, v, t, T, 1, { facing: turn > .5 ? -1 : 1, view: turn > .2 && turn < .8 ? 'side' : 'threeQuarter', look: [turn > .5 ? -.6 : .6, -.3] });
    glowSpot(ctx, ...toS(v, [1400, 300]), 520 * v.k, '150,255,220', .12);
    ctx.restore(); },
  // ===== L09 Anthropic =====
  '3|Anthropic never said publicly': x => { const { ctx, t, T, cam, solo, s } = x, v = camView(AN.views.socket, cam, .1, .4), tp = W_(x, 'plug', s.snap ?? 2.38);   // ВСТАВКА кабель: на «plug» рука (рукав Дарио) выдёргивает вилку из розетки — искра
    if (solo) return; const [sx, sy] = AN.CFG.socket, hin = E.outCubic(clamp((t - tp + 1.1) / .5)), yank = E.outCubic(clamp((t - tp) / .18)), w = 34 * v.k;
    ctx.save(); shake(ctx, cam);
    AN.office(ctx, v, t, T, { back: c => { const S = toS(v, [sx, sy]); PA.socket(c, S[0], S[1], w * 1.2); } });
    const S = toS(v, [sx, sy]), P = [S[0] + 6 * v.k + yank * 230, S[1] - 14 * v.k + yank * 60];
    if (yank <= 0) PA.plug(ctx, S[0], S[1] - 10 * v.k, w * .8, 0, [[S[0], S[1] + 40 * v.k], [S[0] - 10 * v.k, H + 60]]);
    else PA.plug(ctx, P[0], P[1], w * .8, .5 * yank, [[P[0] + 10, P[1] + 60 * v.k], [P[0] - 80 * v.k, H + 60]]);
    if (hin > 0) { const hp = yank > 0 ? [P[0] + 6, P[1] + 4] : [S[0] + 6 + (1 - hin) * 400, S[1] - 6 + (1 - hin) * 300]; ots(ctx, t, T, { C: C.DAR, who: 'dario', side: 'R', hand: hp, light: AN.CFG.light, dy: 80 * (1 - hin) }); }
    if (t > tp) PA.spark(ctx, S[0], S[1] - 12 * v.k, 70 * v.k, Math.exp(-(t - tp) * 7));
    ctx.restore(); },
  '3|About a month later, Anthropic announced': x => { const { ctx, t, T, cam, solo, s } = x, v = camView(AN.views.wide, cam, .3, .45), ta = W_(x, 'announced', s.snap ?? 1.84);   // ОБЩИЙ офис: Дарио с бутылкой, Даниэла с бокалом; на «announced» из бутылки вылетает пробка (подпись FEB 12, 2026 — ядро)
    const pop = t > ta, u = t - ta, [dx, dy] = AN.CFG.dario;
    ctx.save(); shake(ctx, cam);
    const r = AN.office(ctx, v, t, T, { solo, cast: [
      { C: C.DAR, at: AN.CFG.dario, keys: [[0, 'smile'], [ta, 'delight']], look: [-.3, -.4], facing: -1, R: { k: 1, to: [dx + 90, dy - 330] }, L: { k: 1, to: [dx - 30, dy - 290] },
        heldR: (c, P, sc) => PA.bottle(c, P[0], P[1] + 40 * sc, sc * .9, .55, { cork: !pop }) },
      { C: C.DAN, at: AN.CFG.daniela, keys: [[0, 'smile'], [ta, 'laugh']], look: [.5, -.3], facing: 1, R: { k: 1, to: [AN.CFG.daniela[0] + 60, dy - 330] }, heldR: (c, P, sc) => PA.flute(c, P[0], P[1] + 10 * sc, sc * .9, .1, .2 + .6 * clamp(u / .6)) }] });
    if (!solo && pop && r[0]) { const B = r[0].hr, k = r[0].s * .9, nz = [B[0] + 190 * k * Math.sin(.55), B[1] + 40 * r[0].s - 190 * k * Math.cos(.55)];   // горлышко бутылки (наклон .55 — от лица вправо)
      const cp = [nz[0] + u * 900 * k, nz[1] - u * 1300 * k + u * u * 1600 * k]; PA.cork(ctx, cp[0], cp[1], k * 1.1, u * 14);
      ctx.save(); ctx.globalAlpha = Math.max(0, .8 - u * .8); ctx.fillStyle = '#f6ecc8'; for (let i = 0; i < 14; i++) { const a = -1.0 + (i % 5) * .12, l = (40 + i * 22) * k * clamp(u * 3); ctx.beginPath(); ctx.arc(nz[0] + Math.cos(a) * l, nz[1] + Math.sin(a) * l, (6 - i * .25) * k, 0, Math.PI * 2); ctx.fill(); } ctx.restore();
      glowSpot(ctx, nz[0], nz[1], 120 * k, '255,240,190', .5 * Math.exp(-u * 5)); }
    ctx.restore(); },
  '3|raised thirty billion dollars more.': x => { const { ctx, t, T, cam, solo, s } = x, v = camView(AN.views.tv, cam, .1, .4), tt = W_(x, 'thirty', EV(x, 0, .22));   // ВСТАВКА экран на стене: на «thirty» печатается SERIES G — $30 BILLION
    if (solo) return; ctx.save(); shake(ctx, cam);
    AN.office(ctx, v, t, T, { back: c => AN.tv(c, v, (q, w, h) => { barsScreen(q, w, h, .35); const k = clamp((t - tt) / .9), s1 = 'SERIES G', s2 = '$30 BILLION';
      q.fillStyle = 'rgba(8,14,26,.82)'; q.fillRect(w * .06, h * .2, w * .88, h * .56); q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillStyle = '#f2e6c8';
      q.font = `800 ${Math.round(h * .13)}px Bahnschrift, sans-serif`; q.fillText(s1.slice(0, Math.ceil(s1.length * clamp(k * 2))), w / 2, h * .36);
      q.fillStyle = '#7dffa6'; q.font = `900 ${Math.round(h * .2)}px Bahnschrift, sans-serif`; q.fillText(s2.slice(0, Math.ceil(s2.length * clamp(k * 2 - .9))), w / 2, h * .6, w * .84); }) });
    ctx.restore(); },
  '3|DANIELA: Thirty billion.': x => { const { ctx, t, T, cam, solo, s } = x, tw = s.whip?.t ?? 1.37, tb = W_(x, 'billion', EV(x, 0, .32)), tc = W_(x, 'comments', tw + .5), wu = whipU(t, tw);   // СРЕДНИЙ Даниэла с бокалом: на «billion» поднимает бокал -> вип-пан на DARIO: на «comments» прячет телефон в карман
    const v = lerpView(camView(AN.views.daniela, { ...cam, dx: 0 }, .2, .4), camView(AN.views.dario, { ...cam, dx: 0 }, .2, .4), clamp(wu)), up = E.outBack(clamp((t - tb + .1) / .3)), pk = E.inOutCubic(clamp((t - tc + .1) / .4));
    const [dx, dy] = AN.CFG.dario, [nx, ny] = AN.CFG.daniela;
    ctx.save(); shake(ctx, cam);
    AN.office(ctx, v, t, T, { solo, blur: 3, cast: [
      { C: C.DAN, at: AN.CFG.daniela, keys: [[0, 'smile'], [tb, 'grin']], look: [.4, -.4], facing: 1, R: { k: 1, to: [nx + 70 + 10 * up, ny - 330 - 140 * up] }, heldR: (c, P, sc) => PA.flute(c, P[0], P[1] + 10 * sc, sc * .9, .1 * (1 - up), .7) },
      { C: C.DAR, at: AN.CFG.dario, keys: [[0, 'neutral'], [tw, 'smirk']], look: [-.4, .2], facing: -1, R: { k: 1, to: [lerp(dx - 50, dx + 70, pk), lerp(dy - 290, dy - 240, pk)] },
        heldR: pk < .85 ? (c, P, sc) => PR.phone(c, P[0], P[1] - 30 * sc, 60 * sc, .1, (q, w, h) => { q.fillStyle = '#15181e'; q.fillRect(0, 0, w, h); q.fillStyle = 'rgba(220,220,230,.5)'; for (let i = 0; i < 6; i++) q.fillRect(w * .1, h * (.2 + i * .1), w * (i % 2 ? .5 : .8), h * .04); }) : null }] });
    ctx.restore(); },
  '3|DANIELA: Too late.': x => { const { ctx, t, T, cam, solo, s } = x, tl = W_(x, 'late', s.snap ?? .52);   // ВСТАВКА телефон Даниэлы (через плечо): на «late» на экране начинает печататься ответ Маска
    if (solo) return; const v = camView({ cx: 1000, cy: 560, k: 2.2 }, cam, .1, .4);
    ctx.save(); shake(ctx, cam);
    AN.office(ctx, v, t, T, { blur: 6 });
    const HAND = [1180, 700]; let R = null;
    soft(ctx, 2.5, c => { R = person(c, { cx: W / 2, cy: H / 2, k: 1 }, t, T, { C: C.DAN, at: [1820, 2200], fs: 2.2, view: 'back', facing: -1, keys: [[0, 'neutral']], light: AN.CFG.light, mouth: 'flat' });
      sleeve(c, 'daniela', [HAND[0] + 22, HAND[1] + 18], [R.head[0] - 160 * R.s, R.head[1] + 210 * R.s], 4.4); }, 1, .5);
    PR.phone(ctx, HAND[0] - 40, HAND[1] - 170, 230, -.05, PA.replyScreen({ k: clamp((t - tl) / 1.0), t }));
    ctx.fillStyle = '#141014'; ctx.beginPath(); ctx.arc(HAND[0], HAND[1], 26, 0, Math.PI * 2); ctx.fill();
    glowSpot(ctx, HAND[0] - 40, HAND[1] - 170, 300, '150,190,255', .15);
    ctx.restore(); },
  '3|DARIO: Do we answer him?': x => { const { ctx, t, T, cam, solo, s } = x, tw = s.whip?.t ?? .96, th = W_(x, 'him', EV(x, 0, .4)), wu = whipU(t, tw);   // СРЕДНИЙ Дарио с телефоном: на «him» показывает телефон Даниэле -> вип-пан на DANIELA: на «No» она не поднимает глаз от ноутбука
    const v = lerpView(camView(AN.views.dario, { ...cam, dx: 0 }, .2, .4), camView(AN.views.daniela, { ...cam, dx: 0 }, .2, .4), clamp(wu)), sh = E.outBack(clamp((t - th + .2) / .3));
    const [dx, dy] = AN.CFG.dario, [nx, ny] = AN.CFG.daniela;
    ctx.save(); shake(ctx, cam);
    AN.office(ctx, v, t, T, { solo, blur: 3, cast: [
      { C: C.DAR, at: AN.CFG.dario, keys: [[0, 'talk'], [tw, 'confused']], look: [-.6, -.1], facing: -1, R: { k: 1, to: [lerp(dx - 30, dx - 115, sh), lerp(dy - 240, dy - 270, sh)] },
        heldR: (c, P, sc) => PR.phone(c, P[0], P[1] - 34 * sc, 64 * sc, -.15 * sh, PR.postScreen({ evilK: 1 })) }, lapDan(nx, ny)] });
    ctx.restore(); },
  '3|DARIO: Why not?': x => { const { ctx, t, T, cam, solo, s } = x, tw = s.whip?.t ?? .71, tb = W_(x, 'busy', EV(x, 0, .93)), wu = whipU(t, tw);   // КРУПНО двое: Дарио «Why not?» -> вип-пан на DANIELA: на «busy» за стеклом переговорной звонят все телефоны
    const v = lerpView(camView({ cx: 1180, cy: 600, k: 2.6 }, { ...cam, dx: 0 }, .2, .4), camView({ cx: 560, cy: 600, k: 2.4 }, { ...cam, dx: 0 }, .2, .4), clamp(wu));
    const [nx, ny] = AN.CFG.daniela;
    ctx.save(); shake(ctx, cam);
    AN.office(ctx, v, t, T, { solo, back: c => AN.rings(c, v, t - tb), cast: [
      { C: C.DAR, at: AN.CFG.dario, keys: [[0, 'talk']], look: [-.7, 0], facing: -1, R: { k: 1, to: [AN.CFG.dario[0] - 40, AN.CFG.dario[1] - 330] }, heldR: (c, P, sc) => PR.phone(c, P[0], P[1] - 34 * sc, 64 * sc, 0, PR.postScreen({ evilK: 1 })) },
      lapDan(nx, ny, { keys: [[0, 'neutral'], [tb + .1, 'smirk']] })] });
    ctx.restore(); },
  '3|They were busy.': x => { const { ctx, t, T, cam, solo, s } = x, v = camView(AN.views.stack, cam, .1, .4), tb = W_(x, 'busy', EV(x, 0, .2));   // ВСТАВКА журнальный столик: на «busy» на стол шлёпается стопка контрактов CLAUDE
    if (solo) return; const u = clamp((t - tb + .14) / .14), [sx, sy] = AN.CFG.stack, land = t > tb;
    ctx.save(); shake(ctx, cam);
    AN.office(ctx, v, t, T, { items: [{ y: 1078, draw: c => { const P = toS(v, [sx, sy - (1 - E.inCubic(u)) * 420]); PA.paperStack(c, P[0], P[1], 150 * v.k, { label: 'CLAUDE', sub: 'ENTERPRISE CONTRACTS', n: 14, a: -.04 });
      if (land) { const q = t - tb; c.save(); c.globalAlpha = Math.max(0, .5 - q); c.fillStyle = '#f2e6d2'; for (let i = 0; i < 8; i++) { const a = Math.PI * (i / 7), l = (30 + q * 400) * v.k; c.beginPath(); c.arc(P[0] + Math.cos(a) * l * (i % 2 ? 1 : -1), P[1] - 6 * v.k - q * 30 * v.k, 5 * v.k, 0, Math.PI * 2); c.fill(); } c.restore(); } } }] });
    ctx.restore(); },
  '3|Businesses kept signing up': x => { const { ctx, t, T, cam, solo, s } = x, v = camView({ cx: 1340, cy: 500, k: 1.55 }, cam, .25, .45), tc = W_(x, 'climbing', s.snap ?? 3.02);   // ОБЩИЙ график на стене: Дарио и Даниэла смотрят; на «climbing» линия уходит за верх экрана, метки $9B · $14B · $30B A YEAR
    const k = clamp(t / tc) * .8 + .2 * E.outCubic(clamp((t - tc) / .4));
    ctx.save(); shake(ctx, cam);
    AN.office(ctx, v, t, T, { solo, back: c => AN.tv(c, v, (q, w, h) => climbChart(q, w, h, k, t - tc)), cast: [
      { C: C.DAN, at: [1150, 940], fs: AN.fsAt(940), view: 'threeQuarter', facing: 1, keys: [[0, 'neutral'], [tc, 'smile']], look: [.6, -.8] },
      { C: C.DAR, at: [1400, 950], fs: AN.fsAt(950), view: 'threeQuarter', facing: 1, keys: [[0, 'neutral'], [tc + .1, 'wow']], look: [.5, -.9] }] });
    ctx.restore(); },
  // ===== L10 xAI =====
  '3|Now jump to January 2026.': x => { const { ctx, t, T, cam, solo } = x, v = camView(XA.views.wide, cam, .3, .15);   // ОБЩИЙ офис ночью: инженеры за ближним столом печатают, кубик Grok на столе; подпись xAI · JANUARY 2026 — ядро
    ctx.save(); shake(ctx, cam);
    XA.office(ctx, v, t, T, { solo, back: c => { XA.screen(c, v, 'L', claudeScreen(.6 + .4 * clamp(t / 2), t)); XA.screen(c, v, 'R', claudeScreen(.4 + .5 * clamp(t / 2), t)); },
      items: [cubeItem(v, { t, expr: 'smug' })], cast: [engL({ R: { k: 1, to: typing(t, XA.CFG.keyL) } }), engR({ L: { k: 1, to: typing(t, XA.CFG.keyR, 1) } })] });
    ctx.restore(); },
  "3|Musk's engineers are building Grok": x => { const { ctx, t, T, cam, solo, s } = x, v = camView(XA.views.desk, cam, .2, .15), tf = W_(x, 'fast', EV(x, 0, 1.98));   // СРЕДНИЙ инженеры печатают; на «fast» кубик Grok подрастает рывком
    const g = t < tf ? 1 : 1 + .45 * E.outBack(clamp((t - tf) / .22));
    ctx.save(); shake(ctx, cam);
    XA.office(ctx, v, t, T, { solo, back: c => { XA.screen(c, v, 'L', claudeScreen(.5 + .5 * clamp(t / 3), t)); XA.screen(c, v, 'R', claudeScreen(.3 + .6 * clamp(t / 3), t)); },
      items: [cubeItem(v, { t, sq: g, expr: t > tf ? 'grin' : 'smug' })], cast: [engL({ R: { k: 1, to: typing(t * 1.4, XA.CFG.keyL) } }), engR({ L: { k: 1, to: typing(t * 1.4, XA.CFG.keyR, 1) } })] });
    if (!solo && t > tf) { const [cx, cy] = XA.CFG.cube, P = toS(v, [cx, cy - 60]); glowSpot(ctx, P[0], P[1], 160 * v.k, '170,200,255', .35 * Math.exp(-(t - tf) * 4)); }
    ctx.restore(); },
  "3|Claude. Anthropic's AI.": x => { const { ctx, t, T, cam, solo } = x, v = camView(XA.views.monL, cam, .1, .4);   // ВСТАВКА монитор: на «Claude» на экране — окно чата CLAUDE (via CURSOR)
    if (solo) return; const k = E.outCubic(clamp(t / .3));
    ctx.save(); shake(ctx, cam);
    XA.office(ctx, v, t, T, { back: c => XA.screen(c, v, 'L', (q, w, h) => { PA.codeScreen({ k: .2 })(q, w, h); q.save(); q.translate(w / 2, h / 2); q.scale(.6 + .4 * k, .6 + .4 * k); q.globalAlpha = k; q.translate(-w / 2, -h / 2); PA.codeScreen({ k: clamp((t - .3) / 1.4), t, title: 'CLAUDE (via CURSOR)' })(q, w, h); q.restore(); }) });
    ctx.restore(); },
  '3|ENGINEER: Claude, write me a function.': x => { const { ctx, t, T, cam, solo, s, d } = x, tw = s.whip?.t ?? 1.93, tf = W_(x, 'function', EV(x, 0, 1.2)), tl = W_(x, 'loud', tw + .5), wu = whipU(t, tw);   // КРУПНО инженер: на «function» по экрану льётся код -> вип-пан на ENGINEER 2: на «loud» соседка наклоняется, палец к губам
    const v = lerpView(camView(XA.views.engL, { ...cam, dx: 0 }, .2, .4), camView(XA.views.engR, { ...cam, dx: 0 }, .2, .4), clamp(wu)), sh = E.inOutCubic(clamp((t - tl + .35) / .3));
    ctx.save(); shake(ctx, cam);
    XA.office(ctx, v, t, T, { solo, blur: 3, back: c => { XA.screen(c, v, 'L', claudeScreen(t < tf ? .15 : clamp(.15 + (t - tf) / .8), t)); XA.screen(c, v, 'R', claudeScreen(.7, t)); },
      cast: [engL({ keys: [[0, 'talk'], [tf + .4, 'smile']], look: [.6, -.3], R: { k: 1, to: typing(t, XA.CFG.keyL) } }),
        engR({ keys: [[0, 'neutral'], [tl - .3, 'annoyed']], look: [-.8, 0], lean: -.14 * sh, L: { k: sh, to: [1468, 714] }, heldL: (c, P, sc) => finger(c, P, sc, -Math.PI / 2, sh) })] });
    ctx.restore(); },
  '3|ENGINEER: Why?': x => { const { ctx, t, T, cam, solo, s } = x, tw = s.whip?.t ?? .68, tt = W_(x, 'theirs', EV(x, 0, 1.24)), wu = whipU(t, tw);   // СРЕДНИЙ: инженер шепчет «Why?» (наклон к соседке) -> вип-пан на ENGINEER 2: на «theirs» она тычет в окно чата на своём экране
    const v = lerpView(camView({ cx: 640, cy: 700, k: 1.9 }, { ...cam, dx: 0 }, .2, .4), camView({ cx: 1360, cy: 700, k: 1.9 }, { ...cam, dx: 0 }, .2, .4), clamp(wu)), pt = E.outBack(clamp((t - tt + .15) / .25));
    ctx.save(); shake(ctx, cam);
    XA.office(ctx, v, t, T, { solo, back: c => { XA.screen(c, v, 'L', claudeScreen(.8, t)); XA.screen(c, v, 'R', claudeScreen(.8, t)); },
      cast: [engL({ keys: [[0, 'worried']], lean: .1, look: [.8, 0], R: { k: 1, to: XA.CFG.keyL } }),
        engR({ keys: [[0, 'talk'], [tt + .2, 'annoyed']], look: [-.6, -.3], L: { k: pt, to: [1330, 650] }, heldL: (c, P, sc) => finger(c, P, sc, Math.PI * 1.05, pt) })] });
    if (!solo && pt > .5) { const P = toS(v, [1300, 600]); glowSpot(ctx, P[0], P[1], 120 * v.k, '210,160,120', .25 * Math.exp(-(t - tt) * 3)); }
    ctx.restore(); },
  '3|Then the screens went grey.': x => { const { ctx, t, T, cam, solo, s } = x, v = camView(XA.views.rows, cam, .2, .15), tg = W_(x, 'grey', s.snap ?? .94);   // ОБЩИЙ ряды мониторов: на «grey» мониторы гаснут один за другим от дальнего к ближнему
    const k = clamp((t - tg + .25) / .6) * XA.CFG.SCREENS.length;
    ctx.save(); shake(ctx, cam);
    XA.office(ctx, v, t, T, { solo, back: c => { XA.screen(c, v, 'L', claudeScreen(.9, t)); XA.screen(c, v, 'R', claudeScreen(.9, t)); XA.greyScreens(c, v, k); },
      cast: [engL({ keys: [[0, 'neutral'], [tg + .5, 'confused']], R: { k: 1, to: t < tg + .4 ? typing(t, XA.CFG.keyL) : XA.CFG.keyL } }), engR({ keys: [[0, 'neutral'], [tg + .5, 'worried']], L: { k: 1, to: t < tg + .3 ? typing(t, XA.CFG.keyR, 1) : XA.CFG.keyR } })] });
    ctx.restore(); },
  '3|Anthropic had cut them off.': x => { const { ctx, t, T, cam, solo, s } = x, v = camView(XA.views.monL, cam, .1, .4), to = W_(x, 'off', s.snap ?? 1.14);   // ВСТАВКА монитор: серый экран; на «off» на него падает штамп ACCESS REVOKED
    if (solo) return; ctx.save(); shake(ctx, cam);
    XA.office(ctx, v, t, T, { back: c => XA.screen(c, v, 'L', PA.greyScreen({ stamp: clamp((t - to + .05) / .18) })) });
    ctx.restore(); },
  '3|ENGINEER: Hello?': x => { const { ctx, t, T, cam, solo, s } = x, v = camView(XA.views.engL, cam, .2, .45), tg = W_(x, 'gone', EV(x, 1, .86));   // КРУПНО инженер: на «Hello» стучит по монитору; на «gone» экран остаётся серым
    const knock = t < tg ? Math.abs(Math.sin(t * 14)) : 0, reach = E.outCubic(clamp(t / .15)) * (1 - E.inOutCubic(clamp((t - tg) / .3)));
    ctx.save(); shake(ctx, cam);
    XA.office(ctx, v, t, T, { solo, back: c => { XA.screen(c, v, 'L', PA.greyScreen()); XA.screen(c, v, 'R', PA.greyScreen()); },
      cast: [engL({ keys: [[0, 'confused'], [tg, 'worried']], look: [.7, -.4], R: { k: reach, to: [700 - 14 * knock, 640] } })] });
    if (!solo && knock > .9) { const P = toS(v, [700, 640]); glowSpot(ctx, P[0], P[1], 40 * v.k, '230,235,245', .3); }
    ctx.restore(); },
  '3|ENGINEER: All of it?': x => { const { ctx, t, T, cam, solo, s } = x, v = camView(XA.views.desk, cam, .2, .15);   // СРЕДНИЙ оба у серых экранов: на втором «All» кубик Grok на столе сжимается
    const tA = secondWord(x, 'All', .63), sq = 1 - .35 * E.outBack(clamp((t - tA) / .25));
    ctx.save(); shake(ctx, cam);
    XA.office(ctx, v, t, T, { solo, back: c => { XA.screen(c, v, 'L', PA.greyScreen()); XA.screen(c, v, 'R', PA.greyScreen()); XA.greyScreens(c, v, 9); },
      items: [cubeItem(v, { t, sq, expr: 'worried' })], cast: [engL({ keys: [[0, 'worried']], look: [.9, 0] }), engR({ keys: [[0, 'neutral'], [tA - .1, 'worried']], look: [-.9, 0] })] });
    ctx.restore(); },
  "3|Grok's did not.": x => { const { ctx, t, T, cam, solo, s } = x, v = camView({ cx: 1200, cy: 740, k: 2.6 }, cam, .2, .45), tn = W_(x, 'not', EV(x, 1, .5));   // ВСТАВКА кубик с плоским графиком (на правом мониторе); на «not» кубик вздыхает
    if (solo) return; const sigh = E.inOutCubic(clamp((t - tn) / .35)) * (1 - .4 * E.inOutCubic(clamp((t - tn - .5) / .4)));
    ctx.save(); shake(ctx, cam);
    XA.office(ctx, v, t, T, { back: c => XA.screen(c, v, 'R', flatChart), items: [cubeItem(v, { t, sq: 1 - .1 * sigh, expr: t > tn ? 'worried' : 'smug', look: [.4, .3] })] });
    if (t > tn) { const [cx, cy, sz] = XA.CFG.cube, P = toS(v, [cx - sz * 1.2, cy - sz * 1.4]); ctx.save(); ctx.globalAlpha = .6 * Math.max(0, 1 - (t - tn) / .7); ctx.fillStyle = '#dfe8ff';   // вздох: облачко пара
      for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(P[0] - (t - tn) * 60 * v.k - i * 14 * v.k, P[1] - i * 6 * v.k, (8 + i * 4) * v.k, 0, Math.PI * 2); ctx.fill(); } ctx.restore(); }
    ctx.restore(); },
};
const whipV = (x, va, vb, tw) => lerpView(camView(va, { ...x.cam, dx: 0 }, .2, .4), camView(vb, { ...x.cam, dx: 0 }, .2, .4), clamp(whipU(x.t, tw)));
// ---------- L22: тренер с лапами, боксёр в перчатках; удары ~3 в секунду (левая-правая), drop — тренер опускает лапы, stop — боксёр замирает ----------
function coachC(t, o = {}) { const [cx, cy] = GY.CFG.coach, d = o.drop || 0, ml = [cx - 70, lerp(cy - 330, cy - 200, d)], mr = [cx - 50, lerp(cy - 250, cy - 190, d)];
  return { C: C.COACH, at: GY.CFG.coach, view: 'threeQuarter', facing: -1, sp: 'COACH', keys: [[0, 'neutral']], look: [-.6, 0], L: { k: 1, to: ml }, R: { k: 1, to: mr },
    heldL: (c, P, sc) => PA.mitt(c, P[0], P[1], sc, .3), heldR: (c, P, sc) => PA.mitt(c, P[0], P[1], sc, .5), ...o }; }
function boxerC(t, o = {}) { const [bx, by] = GY.CFG.boxer, [cx, cy] = GY.CFG.coach, run = o.stop == null || t < o.stop, ph = t * 3, a = run ? Math.max(0, Math.sin(ph * Math.PI)) : 0, b = run ? Math.max(0, -Math.sin(ph * Math.PI)) : 0;
  const guardL = [bx + 50, by - 300], guardR = [bx + 70, by - 270], hitL = [cx - 110, cy - 330], hitR = [cx - 90, cy - 250];
  return { C: C.BOXER, at: GY.CFG.boxer, view: 'threeQuarter', facing: 1, sp: 'BOXER', keys: [[0, 'stone']], look: [.6, 0], L: { k: 1, to: [lerp(guardL[0], hitL[0], a), lerp(guardL[1], hitL[1], a)] }, R: { k: 1, to: [lerp(guardR[0], hitR[0], b), lerp(guardR[1], hitR[1], b)] },
    heldL: (c, P, sc) => PA.glove(c, P[0], P[1], sc, -.3), heldR: (c, P, sc) => PA.glove(c, P[0], P[1], sc, -.3), ...o }; }
// ---------- L03: принтер на столе ведущего, лист с постом выползает (out 0..1), падает в лоток (drop), обвод evil (circle) ----------
function printOut(ctx, P, w, out, t, drop = 0, circle = 0) {   // P — низ принтера (экран), w — ширина листа
  const W2 = w * 2.6; ctx.save(); PA.printer(ctx, P[0], P[1] + 8, W2, { led: 1 });
  const slotY = P[1] - W2 * .42 * .46, sheetH = w * 1.3, y = slotY - sheetH / 2 + sheetH * .9 * clamp(out) + drop * w * .5;
  ctx.save(); if (drop < .5) { ctx.beginPath(); ctx.rect(0, slotY, W, H); ctx.clip(); }
  PR.printout(ctx, P[0], y, w, drop * .05, { circle, flat: drop * .6 }); ctx.restore(); ctx.restore(); }
// ---------- L16: счётчик электричества на ближней левой стойке: ph — угол диска, sp — скорость ----------
function meter(c, v, ph, sp) { const P = toS(v, [470, 380]), r = 40 * v.k; c.save(); c.fillStyle = '#d8d4c8'; c.beginPath(); c.roundRect(P[0] - r * 1.1, P[1] - r * 1.5, r * 2.2, r * 3, r * .2); c.fill(); c.lineWidth = 3 * v.k; c.strokeStyle = '#141014'; c.stroke();
  c.fillStyle = '#1c1e24'; c.beginPath(); c.arc(P[0], P[1] - r * .4, r * .8, 0, 7); c.fill(); c.strokeStyle = '#e8e4da'; c.lineWidth = 2 * v.k; c.beginPath(); c.arc(P[0], P[1] - r * .4, r * .8, 0, 7); c.stroke();
  c.save(); c.translate(P[0], P[1] - r * .4); c.rotate(ph * sp * .3); c.fillStyle = '#c8302a'; c.fillRect(-r * .7, -r * .06, r * 1.4, r * .12); c.restore();
  c.fillStyle = '#0a0a0c'; c.fillRect(P[0] - r * .8, P[1] + r * .6, r * 1.6, r * .45); c.font = `700 ${Math.round(r * .34)}px 'Courier New', monospace`; c.fillStyle = '#7dffa6'; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillText(String(Math.floor(48210 + ph * sp * 3)).padStart(6, '0'), P[0], P[1] + r * .83); c.fillStyle = '#141014'; c.font = `800 ${Math.round(r * .22)}px Bahnschrift, sans-serif`; c.fillText('kWh', P[0], P[1] + r * 1.25); c.restore();
  if (sp > 3) glowSpot(c, P[0], P[1], r * 3, '255,80,60', .1 * Math.min(1, (sp - 3) / 10)); }
// ---------- L14: эфир на тюремном ТВ (биржа: тикер ANT) ----------
const tvNews = PZ.tvNews;
// Даниэла с открытым ноутбуком на левом предплечье (смотрит в экран, крышка к нам)
const lapDan = (nx, ny, o = {}) => ({ C: C.DAN, at: [nx, ny], keys: [[0, 'neutral']], look: [.25, .9], facing: 1, L: { k: 1, to: [nx + 10, ny - 300] }, R: { k: 1, to: [nx + 120, ny - 330] },
  heldL: (c, P, sc) => PA.laptop(c, P[0] + 60 * sc, P[1] - 4 * sc, 150 * sc, -.08, null, true), ...o });
// столбики (как на плейте) и линия роста на экране L09
function barsScreen(x, w, h, a = 1) { x.fillStyle = '#12233a'; x.fillRect(0, 0, w, h); x.globalAlpha = a; x.fillStyle = '#3ab8d0'; [.12, .2, .34, .5, .7].forEach((v, i) => x.fillRect(w * (.18 + i * .14), h * (.85 - v), w * .08, h * v)); x.globalAlpha = 1; }
function climbChart(x, w, h, k, u) { x.fillStyle = '#10213a'; x.fillRect(0, 0, w, h); x.strokeStyle = 'rgba(255,255,255,.12)'; x.lineWidth = 1.5; for (let i = 1; i < 5; i++) { x.beginPath(); x.moveTo(w * .06, h * i / 5); x.lineTo(w * .96, h * i / 5); x.stroke(); }
  const Y = q => h * (.88 - .35 * q - 1.1 * Math.pow(q, 3.2)), pts = []; const n = 40; for (let i = 0; i <= n * k; i++) { const q = i / n; pts.push([w * (.08 + .86 * q), Y(q)]); }
  x.lineWidth = 7; x.strokeStyle = '#7dffa6'; x.lineJoin = 'round'; x.beginPath(); pts.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b))); x.stroke();
  x.font = `900 ${Math.round(h * .085)}px Bahnschrift, sans-serif`; x.textBaseline = 'middle';
  [['$9B', .3, 0, -1], ['$14B', .62, 0, -1], ['$30B A YEAR', .8, 1, 1]].forEach(([s, q, al, dy]) => { if (k < q) return; const P = [w * (.08 + .86 * q), Y(q)]; x.fillStyle = '#7dffa6'; x.beginPath(); x.arc(P[0], P[1], 7, 0, 7); x.fill();
    x.fillStyle = '#f2f6ff'; x.textAlign = al ? 'right' : 'center'; x.fillText(s, al ? P[0] - 14 : P[0], P[1] + dy * h * .08); });
  if (u > 0) { x.fillStyle = `rgba(125,255,166,${.5 * Math.exp(-u * 3)})`; x.beginPath(); x.moveTo(w * .8, 0); x.lineTo(w * .86, -h * .1); x.lineTo(w * .92, 0); x.fill(); } }
// второе вхождение слова в плане (локальное время) или запасное
function secondWord(x, w, fb) { const a = W0(x, w); if (a == null) return fb; const b = W_({ s: { ...x.s, start: x.s.start + a + .05 } }, w, null); return b == null ? fb : a + .05 + b; }
// плоский график продаж Grok на экране: линия у дна, подпись
function flatChart(x, w, h) { x.fillStyle = '#0e1622'; x.fillRect(0, 0, w, h); x.strokeStyle = 'rgba(255,255,255,.12)'; x.lineWidth = 1; for (let i = 1; i < 5; i++) { x.beginPath(); x.moveTo(w * .08, h * i / 5); x.lineTo(w * .95, h * i / 5); x.stroke(); }
  x.strokeStyle = '#9aa4b2'; x.lineWidth = 4; x.beginPath(); for (let i = 0; i <= 20; i++) { const u = i / 20, y = h * (.8 - .02 * Math.sin(u * 9)); i ? x.lineTo(w * (.08 + .87 * u), y) : x.moveTo(w * .08, y); } x.stroke();
  x.font = `800 ${Math.round(h * .1)}px Bahnschrift, sans-serif`; x.fillStyle = '#9aa4b2'; x.textAlign = 'left'; x.fillText('GROK · REVENUE', w * .08, h * .14); }
export const OVER = {
};
export const SKIP_PROPS = { '3|So why would a company pick a fight': /RICHEST/, '3|Because first, meet the man': /\$/, "3|with your opponent's coach.": /RIVAL/, "3|Claude. Anthropic's AI.": /CLAUDE/, '3|Anthropic had cut them off.': /ACCESS/, '3|raised thirty billion dollars more.': /SERIES/, '3|They were busy.': /CLAUDE/,
  '3|Businesses kept signing up': /\$9B/ };
export const FLASH = {};
