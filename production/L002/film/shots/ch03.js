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
import { docShot } from '../props_A.js';
import { boxGlove, focusPad, padLying } from '../props_A.js';
import * as A from '../act.js';
import { speaking } from '../words.js';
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
const typing = (t, P, ph = 0) => [P[0] + 7 * Math.sin(t * 17 + ph), P[1] - 6 * Math.abs(Math.sin(t * 23 + ph))];
// Ревью 1 (S4): инженер СИДИТ В СВОЁМ кресле перед столом спиной к нам, лицом к своему монитору (A.seated), кисти на клавиатуре;
//   реплики — поворотом головы/корпуса в профиль (A.turn) к экрану или соседу; спинка кресла плейта — маска перед ним.
const MON_L = [595, 650], MON_R = [1342, 650];
const engL = (o = {}) => ({ ...A.seated({ C: C.ENG, seat: XA.CFG.deskL, fs: XA.CFG.fs, faceTo: MON_L, chair: false }), sp: 'ENGINEER', light: XA.CFG.lightL, keys: [[0, 'neutral']], look: [.5, -.2], ...o, lean: XA.CFG.leanK + (o.lean || 0) });
const engR = (o = {}) => ({ ...A.seated({ C: C.ENG2, seat: XA.CFG.deskR, fs: XA.CFG.fs, faceTo: MON_R, chair: false }), sp: 'ENGINEER 2', light: XA.CFG.lightR, keys: [[0, 'neutral']], look: [-.5, -.2], ...o, lean: -XA.CFG.leanK + (o.lean || 0) });
const cubeItem = (v, o = {}) => ({ y: 900, draw: c => { const [x, y, s] = XA.CFG.cube, P = toS(v, [x, y]); PA.grokCube(c, P[0], P[1], s * v.k, o); } });
// экраны мониторов: до #106 — обычный редактор кода без названия (раскрытие «Claude» — на своём слове); с #106 — окно чата CLAUDE (via CURSOR)
const editorScreen = (k, t) => PA.codeScreen({ k, t });
// окно чата Claude: ask 0..1 — запрос инженера печатается (пузырь справа), code 0..1 — ответ Claude с кодом (пузырь слева), alt — второй экран (другой запрос), hi — окно подсвечено (в него тычут)
function claudeChat(t, o = {}) { const { ask = 1, code = 1, alt = 0, hi = 0 } = o, q1 = alt ? 'fix this test' : 'write me a function';
  return (x, w, h) => { x.fillStyle = '#121722'; x.fillRect(0, 0, w, h); x.fillStyle = '#d4a27a'; x.fillRect(0, 0, w, h * .16);
    x.fillStyle = '#c8602a'; for (let i = 0; i < 4; i++) { x.save(); x.translate(w * .08, h * .08); x.rotate(i * Math.PI / 4); x.fillRect(-w * .022, -h * .01, w * .044, h * .02); x.restore(); }   // значок-звёздочка
    x.save(); x.font = `900 ${Math.round(h * .09)}px Bahnschrift, sans-serif`; x.fillStyle = '#1a120c'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('CLAUDE (via CURSOR)', w * .54, h * .085, w * .8); x.restore();
    const s1 = q1.slice(0, Math.ceil(q1.length * clamp(ask)));
    if (ask > 0) { x.save(); x.font = `700 ${Math.round(h * .075)}px Bahnschrift, sans-serif`; const tw = Math.max(w * .2, x.measureText(q1).width + w * .08); x.fillStyle = '#2f7bf0'; x.beginPath(); x.roundRect(w * .95 - tw, h * .22, tw, h * .13, h * .04); x.fill();
      x.fillStyle = '#fff'; x.textAlign = 'left'; x.textBaseline = 'middle'; x.fillText(s1 + (ask < 1 && Math.floor(t * 4) % 2 ? '|' : ''), w * .95 - tw + w * .04, h * .285); x.restore(); }
    if (code > 0) { x.fillStyle = '#232b3a'; x.beginPath(); x.roundRect(w * .05, h * .4, w * .78, h * .55, h * .04); x.fill(); const cols = ['#5fb7ff', '#9ad87a', '#e8c86a', '#c792ea', '#9aa4b2'], n = Math.ceil(8 * clamp(code));
      for (let i = 0; i < n; i++) { const ind = ((i * 7) % 4) * w * .04; x.fillStyle = cols[(i + alt) % cols.length]; x.fillRect(w * .09 + ind, h * (.46 + i * .058), w * (.2 + ((i * 37 + alt * 11) % 40) / 100), h * .03); } }
    if (hi > 0) { x.strokeStyle = `rgba(255,214,120,${.9 * hi})`; x.lineWidth = h * .025; x.strokeRect(w * .02, h * .02, w * .96, h * .96); } }; }
// кисти на клавиатуре (печатает): обе руки, разные фазы
const typeL = t => ({ L: { k: 1, to: typing(t, XA.CFG.kbL.l) }, R: { k: 1, to: typing(t, XA.CFG.kbL.r, 1.7) } });
const typeR = t => ({ L: { k: 1, to: typing(t, XA.CFG.kbR.l, .6) }, R: { k: 1, to: typing(t, XA.CFG.kbR.r, 2.3) } });


export const SHOTS = {
  // ===== шаблоны-документы (ревью 1, S8): читаемые строки, маркер в кисти ведёт подсветку, подпись/шапка в кадре =====
  '3|And according to reporter Kylie Robison': x => { const { ctx, t } = x;   // ЗАМЕТКА репортёра: читаемые строки; на «unexpected» маркер в руке подчёркивает строку
    docShot(ctx, t, { head: 'letter', org: 'KYLIE ROBISON — REPORTER', title: 'NOTES', size: 46, lines: ['xAI engineers', 'are getting help', 'from an unexpected', 'place.'], hl: { line: 2, at: W_(x, 'unexpected', 3.7) } }); },
  '3|The Information later reported': x => { const { ctx, t } = x;   // ЗАГОЛОВОК THE INFORMATION: шапка издания целиком, крупный заголовок; на «months» маркер в руке подсвечивает «for months»
    docShot(ctx, t, { head: 'letter', org: 'THE INFORMATION', title: '(REPORTED)', size: 58, lines: ['xAI trained its', 'coding models on', "Claude's outputs", 'for months'], hl: { line: 3, at: W_(x, 'months', 4.6) } }); },

  // ===== сплит (вместо фигурок-заглушек шаблона) =====
  '3|So why would a company pick a fight': x => { const { ctx, t, T, cam, solo, s } = x, tr = W_(x, 'richest', EV(x, 1, 1.88)), MP = SB.CFG.muskNear, MF = SB.CFG.muskNearFs;   // СПЛИТ лицом к лицу: слева Маск (в профиль вправо), справа Даниэла и Дарио (в профиль влево); на «richest» над головой Маска на двух шнурах падает и качается табличка RICHEST MAN ON EARTH
    const drop = E.outBack(clamp((t - tr) / .4)), sw = t > tr + .45 ? .06 * Math.sin((t - tr) * 7) * Math.exp(-(t - tr - .45) * 2.5) : 0;
    split(ctx, [c => { const v = { cx: 640, cy: 690, k: 1.55 }; SB.office(c, v, t, T, { solo, blur: 3, musk: { at: MP, fs: MF, view: 'side', facing: 1, keys: [[0, 'smug']], look: [.8, 0] } });
        if (!solo && t > tr) { const H0 = toS(v, [MP[0] + 10, MP[1] - 712 * MF - 120]), y = lerp(-80, H0[1], drop); c.save(); c.translate(H0[0], y); c.rotate(sw); c.strokeStyle = '#2a2420'; c.lineWidth = 4; c.beginPath(); c.moveTo(-150, -40); c.lineTo(-150, -y - 60); c.moveTo(150, -40); c.lineTo(150, -y - 60); c.stroke();
          PA.nameplate(c, 0, 0, 520, 'RICHEST MAN ON EARTH', 0); c.restore(); A.track(c, 'plaque', [H0[0], y], drop < 1 ? 'air' : 'placed'); } },
      c => { const v = { cx: 1000, cy: 640, k: 1.4 }; AN.office(c, v, t, T, { solo, blur: 3, cast: [
        { C: C.DAN, at: [880, 930], view: 'side', facing: -1, keys: [[0, 'stone']], look: [-.8, 0] }, { C: C.DAR, at: [1110, 930], view: 'side', facing: -1, keys: [[0, 'stone'], [tr + .3, 'annoyed']], look: [-.8, 0] }] }); }]);
    },
  // ===== L22 спортзал (ревью 1, R6: настоящие перчатки и лапы, герои лицом друг к другу; удар — рука от плеча с перчаткой в лапу) =====
  "3|If the reports are right": x => { const { ctx, t, T, cam, solo, s } = x, v = camView({ cx: 945, cy: 585, k: 1.45 }, cam, .25, .4), tb = W_(x, 'boxing', EV(x, 1, 2.56));   // ОБЩИЙ ринг: боксёр бьёт по лапам тренера (тренер в профиль — надпись RIVAL откроется в #119); на «boxing» гонг
    ctx.save(); shake(ctx, cam);
    GY.ring(ctx, v, t, T, { solo, back: c => GY.gong(c, v, t - tb), cast: [coachC(t), boxerC(t, { view: 'side', at: [GB.boxer[0] + 22, GB.boxer[1]] })] });   // ревью 3 (#118): боксёр в профиль, лицом к тренеру (тренер — профиль)
    ctx.restore(); },
  "3|with your opponent's coach.": x => { const { ctx, t, T, cam, solo, s } = x, tc = W_(x, 'coach', s.snap ?? 1.08), push = E.inOutCubic(clamp((t - tc + .05) / .4));   // КРУПНО тренер держит лапы: на «coach» разворачивается к нам — на футболке надпись RIVAL (наезд на грудь)
    const [cx, cy] = GB.coach, v = camView(lerpView({ cx: cx - 40, cy: cy - 300, k: 2.7 }, { cx: cx + 10, cy: cy - 250, k: 3.5 }, push), cam, .2, .3);
    const tv = A.turn(t, tc - .12, { view: 'side', facing: -1 }, { view: 'threeQuarter', facing: -1 });
    ctx.save(); shake(ctx, cam);
    GY.ring(ctx, v, t, T, { solo, blur: 3, cast: [coachC(t, { ...tv, keys: [[0, 'neutral'], [tc, 'smirk']], look: t > tc ? [-.1, 0] : [-.6, 0] }), boxerC(t)] });
    ctx.restore(); },
  '3|Sooner or later, the coach notices.': x => { const { ctx, t, T, cam, solo, s } = x, v = camView({ cx: 1005, cy: 585, k: 1.9 }, cam, .2, .35), tn = W_(x, 'notices', s.snap ?? 1.22);   // СРЕДНИЙ на ринге: на «notices» тренер опускает лапы, боксёр замирает в стойке
    ctx.save(); shake(ctx, cam);
    GY.ring(ctx, v, t, T, { solo, cast: [coachC(t, { drop: E.inOutCubic(clamp((t - tn) / .35)), keys: [[0, 'neutral'], [tn, 'annoyed']] }), boxerC(t, { stop: tn + .1, keys: [[0, 'stone'], [tn + .25, 'worried']] })] });
    ctx.restore(); },
  '3|COACH: Who are you training for?': x => { const { ctx, t, T, cam, solo, s } = x, tw = s.whip?.t ?? 1.48, tf = W_(x, 'for', EV(x, 0, .66)), tn = W_(x, 'Nobody', tw + .02);   // КРУПНО тренер: на «for» щурится (держит прищур) -> вип-пан на BOXER: на «Nobody» боксёр отводит глаза, перчатки у груди
    const [cx, cy] = GB.coach, [bx, by] = GB.boxer, v = whipV(x, { cx: cx + 10, cy: cy - 285, k: 2.8 }, { cx: bx - 15, cy: by - 285, k: 2.8 }, tw), sq = E.inOutCubic(clamp((t - tf) / .15));
    const av = E.inOutCubic(clamp((t - tn) / .25));
    ctx.save(); shake(ctx, cam);
    GY.ring(ctx, v, t, T, { solo, blur: 3, cast: [coachC(t, { drop: 1, view: 'threeQuarter', keys: [[0, 'neutral'], [tf, 'annoyed']], look: [-.7, 0], pose: { squint: sq } }),
      boxerC(t, { stop: 0, guard: 1, keys: [[0, 'neutral'], [tn, 'worried']], look: [lerp(.7, -.9, av), lerp(0, .45, av)], turn: -.25 * av })] });
    ctx.restore(); },
  '3|COACH: Then why is your shirt on backwards?': x => { const { ctx, t, T, cam, solo, s } = x, tb = W_(x, 'backwards', s.snap ?? 1.26), push = E.inOutCubic(clamp((t - tb + .12) / .35));   // ВСТАВКА спина боксёра: тренер снимает лапы и бросает на настил (лежат), уходит шагами с ринга; на «backwards» наезд на бирку у ворота
    const [bx, by] = GB.boxer, [cx, cy] = GB.coach, v = camView(lerpView({ cx: bx + 90, cy: by - 250, k: 1.95 }, { cx: bx, cy: by - 312, k: 4.4 }, push), cam, .1, .3);
    const tt = .25, flyL = A.toss(t, { t0: tt, from: [cx - 40, cy - 250], to: [cx - 60, cy + 4], h: 40, dur: .4, spin: .4 }), flyR = A.toss(t, { t0: tt + .08, from: [cx - 30, cy - 220], to: [cx + 25, cy + 8], h: 30, dur: .38, spin: -.3 });
    const wk = A.walk(t, { C: C.COACH, path: [[cx, cy], [cx + 450, cy + 10]], t0: .62, t1: 2.3, fs: GY.CFG.fs, view: 'side', facing: 1 }), tv = A.turn(t, .5, { view: 'threeQuarter', facing: -1 }, { view: 'side', facing: 1 });
    ctx.save(); shake(ctx, cam);
    GY.ring(ctx, v, t, T, { solo, items: [{ y: 781, draw: c => { for (const [f, a] of [[flyL, .3], [flyR, -.4]]) { if (f.state === 'held') continue; const P = toS(v, f.P), sc = GY.CFG.fs * v.k;
        if (f.state === 'air') focusPad(c, P, f.a, sc * 1.25); else padLying(c, P, sc * 1.25, a * .2); A.track(c, 'pad', P, f.state === 'air' ? 'air' : 'lying'); } } }],
      cast: [{ C: C.COACH, at: wk.at, fs: GY.CFG.fs, ...tv, pose: wk.pose, swing: wk.swing, sp: 'COACH', keys: [[0, 'annoyed']], look: [-.5, 0],
          ...(t < tt ? { L: { k: 1, to: [cx - 40, cy - 250] }, R: { k: 1, to: [cx - 30, cy - 220] }, after: (c, o) => { focusPad(c, o.hl, Math.PI, o.s * 1.25); focusPad(c, o.hr, Math.PI, o.s * 1.25); } } : {}) },
        { C: C.BOXT, at: [bx, by], view: 'back', facing: 1, keys: [[0, 'neutral']], after: (c, o) => { boxGlove(c, o.hl, Math.PI / 2 + .15, o.s * 1.25); boxGlove(c, o.hr, Math.PI / 2 - .15, o.s * 1.25, { side: 1 }); } }] });
    ctx.restore(); },
  // ===== L04 Starbase (локация ведущего): ревью 1 — Маск у левого края стола (#115/#124/#136/#137 — одно место), телефон в кисти экраном к нему, кладёт на стол и берёт со стола =====
  "3|Musk's public reaction?": x => { const { ctx, t, T, cam, solo, s } = x, v = camView({ cx: MS.at[0] + 30, cy: 690, k: 1.95 }, cam, .2, .45), tr = W_(x, 'reaction', s.snap ?? .66);   // СРЕДНИЙ Маск с телефоном: на «reaction» поднимает телефон к груди (экран к себе), вторая кисть подходит — большие пальцы над экраном
    const R = A.hand(t, [[0, MS.waist], [tr - .28, MS.waist], [tr + .02, MS.chest]]), L = A.hand(t, [[tr - .05, null], [tr + .2, [MS.chest[0] - 16, MS.chest[1] + 4]]]), tap = t > tr + .25 ? 3 * Math.sin(t * 24) : 0;
    ctx.save(); shake(ctx, cam);
    const r = SB.office(ctx, v, t, T, { solo, blur: 3, musk: muskS({ keys: [[0, 'neutral'], [tr, 'smirk']], look: t > tr - .1 ? [.35, .85] : [.3, .2], R, L: L.k > .01 ? { k: L.k, to: [L.to[0], L.to[1] + tap] } : L, heldR: A.held(phoneBack, { abs: -Math.PI / 2 + .12, id: 'phone', scale: 1.45 }) }) });   // ревью 3 (#115): телефон крупнее
    if (!solo && r && r.M && L.k > .6) for (const P of [r.M.hl, r.M.hr]) A.handShape(ctx, P, 12 * r.M.s, -Math.PI / 2 + .25, 'point', '#1C1418');   // большие пальцы над экраном (над верхним краем корпуса)
    if (!solo && t > tr) { const r = toS(v, MS.chest); glowSpot(ctx, r[0] - 10, r[1] - 60 * v.k * .54, 110 * v.k * .54, '150,190,255', .18); }
    ctx.restore(); },
  '3|And what would he do about it?': x => { const { ctx, t, T, cam, solo, s } = x, v = camView({ cx: MS.at[0] + 50, cy: 650, k: 3.3 }, cam, .2, .3), ti = W_(x, 'it', s.snap ?? .88);   // ревью 3 (#124): крупно — голова и плечи (телефон уходит вниз из кадра на стол)   // КРУПНО Маск (голова-плечи, телефон в кадре): на «it» кладёт телефон экраном вниз на стол
    const R = A.hand(t, [[0, MS.chest], [ti - .35, MS.chest], [ti, MS.deskHand]]), down = t > ti;
    ctx.save(); shake(ctx, cam);
    SB.office(ctx, v, t, T, { solo, blur: 3, musk: muskS({ keys: [[0, 'smirk'], [ti, 'calm']], look: [.45, .6 + .3 * clamp((t - ti + .4) / .4)], R, heldR: down ? null : A.held(phoneBack, { abs: lerp(-Math.PI / 2 + .12, .1, E.inOutCubic(clamp((t - ti + .35) / .35))), id: 'phone' }) }) });
    if (!solo && down) phoneOnDesk(ctx, v, clamp((t - ti) / .12));
    ctx.restore(); },
  '3|Musk himself pointed to the bias.': x => { const { ctx, t, T, cam, solo, s } = x, v = camView({ cx: MS.at[0] + 30, cy: 690, k: 1.95 }, cam, .2, .45), tb = W_(x, 'bias', s.snap ?? 1.42);   // СРЕДНИЙ Маск держит телефон экраном к себе: на «bias» указательный палец другой руки бьёт по экрану (2 тычка)
    const P = [MS.chest[0] - 6, MS.chest[1] - 8], jab = t > tb - .08 ? Math.abs(Math.sin((t - tb + .08) * 13)) * Math.exp(-(t - tb) * 2.5) : 0, Lk = E.inOutCubic(clamp((t - tb + .4) / .3));
    ctx.save(); shake(ctx, cam);
    const td = Math.max(tb + .5, x.d - .55), R = A.hand(t, [[0, MS.chest], [td, MS.chest], [td + .35, MS.deskHand]]), down = t > td + .35, Lb = Lk * (1 - E.inOutCubic(clamp((t - td + .15) / .25)));   // ревью 2 (#136->#137): после тычка кладёт телефон на стол — в #137 он лежит там же
    SB.office(ctx, v, t, T, { solo, blur: 3, musk: muskS({ keys: [[0, 'neutral'], [tb, 'fury']], look: [.35, .85], R, heldR: down ? null : A.held(phoneBack, { abs: lerp(-Math.PI / 2 + .12, .1, E.inOutCubic(clamp((t - td) / .35))), id: 'phone' }),
      L: { k: Lb, to: [P[0] + 30 - 26 * jab, P[1] - 30 + 14 * jab] }, heldL: Lb > .05 ? (c, Q, sc) => finger(c, Q, sc, Math.PI * .8, 1) : null }) });
    if (!solo && down) phoneOnDesk(ctx, v, clamp((t - td - .35) / .12));
    ctx.restore(); },
  "3|Either way, he wasn't done.": x => { const { ctx, t, T, cam, solo, s } = x, v = camView({ cx: MS.at[0] + 60, cy: 690, k: 2.5 }, cam, .2, .3), td = W_(x, 'done', s.snap ?? 1.2);   // КРУПНО Маск: телефон лежит на столе, где он его оставил (#124); на «done» берёт его (кисть к телефону, поворот, подъём к груди)
    const pk = A.pick(t, { t0: td - .05, at: MS.deskHand, come: .35, then: [[td + .5, MS.chest]] });   // подъём 15 кадров (было 3)
    ctx.save(); shake(ctx, cam);
    SB.office(ctx, v, t, T, { solo, blur: 3, musk: muskS({ keys: [[0, 'calm'], [td, 'smug']], look: [.45, pk.inHand ? .8 : .9], R: { k: pk.k, to: pk.to }, heldR: pk.inHand ? A.held(phoneBack, { abs: lerp(.1, -Math.PI / 2 + .12, E.inOutCubic(clamp((t - td) / .45))), id: 'phone' }) : null }) });
    if (!solo && !pk.inHand) phoneOnDesk(ctx, v, 1);
    ctx.restore(); },
  // ===== L03 кабинет ведущего (локация ведущего): принтер на столе — лист выходит верхним краем вперёд, строки по порядку (A.printSheet) =====
  '3|Their AI, he said': x => { const { ctx, t, T, cam, solo, s } = x, v = camView({ cx: 1250, cy: 470, k: 5.4 }, cam, .1, .35), th = W_(x, 'hates', EV(x, 1, 1.78));   // ВСТАВКА принтер ведущего крупно: печатает пост Маска; лист выходит из щели верхним краем, текст появляется по мере печати; на «hates» лист ползёт наружу
    if (solo) return; const out = .06 + .3 * E.inOutSine(clamp(t / Math.max(.3, th - .3))) + .64 * E.inOutSine(clamp((t - th + .3) / Math.max(1, x.d - th - .3)));   // ревью 3 (#130): лист выходит с первого кадра (строки печатаются до «hates»), на «hates» ползёт дальше
    ctx.save(); shake(ctx, cam);
    HO.office(ctx, v, t, T, { host: false });
    printer2(ctx, v, t, out, 0, 0);
    ctx.restore(); },
  '3|Fix it."': x => { const { ctx, t, T, cam, solo, s } = x, v = camView({ cx: 1250, cy: 520, k: 4.6 }, cam, .1, .2), tf = Math.max(.1, W_(x, 'Fix', EV(x, 0, 0)));   // ревью 2 (#133): лист выходит из щели и за 16 кадров съезжает вперёд в лоток перед принтером (лежит перед ним, целиком в кадре)   // ВСТАВКА: на «Fix» напечатанный лист выпадает из щели и ложится в выходной лоток; последняя строка «Fix it.» становится красной, «evil» обведено
    if (solo) return;
    ctx.save(); shake(ctx, cam);
    HO.office(ctx, v, t, T, { host: false });
    printer2(ctx, v, t, 1, clamp((t - tf) / .55), clamp((t - tf - .5) / .45));
    ctx.restore(); },
  // ===== L16 Colossus внутри (локация B) =====
  '3|Which raises a question': x => { const { ctx, t, T, cam, solo, s } = x, tq = W_(x, 'question', EV(x, 1, .66)), push = E.inOutCubic(clamp((t - tq + .1) / .5)), v = camView(lerpView(CI.views.wide, { cx: 520, cy: 400, k: 2.6 }, push), cam, .2, .4);   // ОБЩИЙ проход гудит; на «question» наезд на электросчётчик на стене у прохода — его диск крутится быстрее
    if (solo) return; const sp = t < tq ? 2 : 2 + 14 * E.inCubic(clamp((t - tq) / .6));
    ctx.save(); shake(ctx, cam);
    CI.scene(ctx, v, t, T, { over: c => PA.kwhMeter(c, v, METER_Q, t * 2 + (t > tq ? (t - tq) * (sp - 2) * .5 : 0), sp) });
    ctx.restore(); },
  // ===== L14 тюрьма: тень у ТВ (тизер гл. 4) =====
  '3|Because first, meet the man': x => { const { ctx, t, T, cam, solo, s } = x, v = camView({ cx: 1130, cy: 470, k: 1.45 }, cam, .25, .4), tr = W_(x, 'richest', s.snap ?? 2.54);   // ОБЩИЙ комната с ТВ: на «richest» на экране ТВ проступает знак $; тень человека на стене под ТВ поворачивает голову к экрану (сам он за кадром)
    if (solo) return; ctx.save(); shake(ctx, cam);
    PZ.room(ctx, v, t, T, {});
    PZ.tvScreen(ctx, v, (q, w, h) => { tvNews(q, w, h, t); const k = E.outBack(clamp((t - tr) / .3)); if (k > 0) { q.fillStyle = 'rgba(8,20,16,.75)'; q.fillRect(0, 0, w, h); q.save(); q.translate(w / 2, h / 2); q.scale(k, k); q.font = `900 ${Math.round(h * .7)}px Bahnschrift, sans-serif`; q.textAlign = 'center'; q.textBaseline = 'middle'; q.shadowColor = '#7dffa6'; q.shadowBlur = 30; q.fillStyle = '#c8ffd8'; q.fillText('$', 0, h * .04); q.restore(); } });
    const tv = A.turn(t, tr - .05, { view: 'threeQuarter', facing: -1 }, { view: 'side', facing: 1 }, 8 / 30);
    PZ.wallShadow(ctx, v, t, T, 1, { ...tv, look: [tv.facing > 0 ? .8 : -.5, -.4] });
    glowSpot(ctx, ...toS(v, [1400, 300]), 520 * v.k, '150,255,220', .12 + .1 * clamp((t - tr) / .3));
    ctx.restore(); },
  // ===== L09 Anthropic =====
  '3|Anthropic never said publicly': x => { const { ctx, t, T, cam, solo, s } = x, v = camView(AN.views.socket, cam, .1, .4), tp = W_(x, 'plug', s.snap ?? 2.38);   // ВСТАВКА розетка: вилка утоплена в розетку; рука Дарио (рукав от края кадра) входит, пальцы обхватывают корпус вилки; на «plug» тянет на себя — кабель натягивается, искра
    if (solo) return; const [sx, sy] = AN.CFG.socket, S = toS(v, [sx, sy]), w = 34 * v.k, k = 7;   // ревью 3: рука толще кабеля (рукав с манжетой читается), рывок длиннее
    const grab = [S[0] + 4, S[1] - 14 * v.k + 6], yankU = E.inOutCubic(clamp((t - tp + .02) / .14)), P = [grab[0] + 420 * yankU, grab[1] + 150 * yankU];
    const hk = A.hand(t, [[tp - 1.25, [1700, 1150]], [tp - .8, grab], [tp - .02, grab], [tp + .12, P]]);
    ctx.save(); shake(ctx, cam);
    AN.office(ctx, v, t, T, { back: c => PA.socket(c, S[0], S[1], w * 1.2) });
    plugIn(ctx, hk.to && t > tp - .02 ? P : grab, w, yankU, [S[0], H + 80]);
    if (t > tp - 1.25) A.insertArm(ctx, { C: C.DAR, sh: [1560, 1230], hand: hk.to, k, grip: t > tp - .85 ? 'fist' : 'open', cuff: '#2c3a5c' });
    if (t > tp) PA.spark(ctx, S[0], S[1] - 12 * v.k, 70 * v.k, Math.exp(-(t - tp) * 7));
    ctx.restore(); },
  '3|About a month later, Anthropic announced': x => { const { ctx, t, T, cam, solo, s } = x, ta = W_(x, 'announced', s.snap ?? 1.84), push = E.inOutCubic(clamp((t - ta + .2) / .35)), v = camView(lerpView(AN.views.wide, { cx: 1200, cy: 600, k: 2.3 }, push), cam, .3, .45);   // ревью 2: наезд на бутылку — Даниэла чисто вне кадра (не срезана)   // ОБЩИЙ офис: Дарио с шампанским, Даниэла с бокалом; на «announced» короткий наезд — пробка вылетает, бутылка отдаёт в руке, струя пены (подпись FEB 12, 2026 — ядро)
    const pop = t > ta, u = t - ta, [dx, dy] = AN.CFG.dario, kick = pop ? Math.exp(-u * 9) * Math.sin(u * 40) * .12 : 0;
    ctx.save(); shake(ctx, cam);
    const r = AN.office(ctx, v, t, T, { solo, cast: [
      { C: C.DAR, at: AN.CFG.dario, keys: [[0, 'smile'], [ta, 'delight']], look: [-.3, -.4], facing: -1, R: { k: 1, to: [dx + 70, dy - 310] }, L: { k: 1, to: [dx - 20, dy - 270] },
        heldR: (c, P, sc) => PA.bottle(c, P[0], P[1] + 40 * sc, sc * .9, .55 + kick, { cork: !pop, champagne: true }) },
      { C: C.DAN, at: AN.CFG.daniela, keys: [[0, 'smile'], [ta, 'laugh']], look: [.5, -.3], facing: 1, R: { k: 1, to: [AN.CFG.daniela[0] + 60, dy - 320] }, heldR: (c, P, sc) => PA.flute(c, P[0], P[1] - 12 * sc, sc * .9, .1, .2 + .6 * clamp(u / .6)) }] });
    if (!solo && pop && r[0]) { const B = r[0].hr, k = r[0].s * .9, a = .55 + kick, nz = [B[0] + 190 * k * Math.sin(a), B[1] + 40 * r[0].s - 190 * k * Math.cos(a)];   // горлышко
      const cp = [nz[0] + u * 1100 * k, nz[1] - u * 1500 * k + u * u * 1800 * k]; PA.cork(ctx, cp[0], cp[1], k * 1.8, u * 14);
      ctx.save(); ctx.globalAlpha = Math.max(0, .9 - u * .7); ctx.fillStyle = '#f6ecc8'; for (let i = 0; i < 22; i++) { const aa = -1.15 + (i % 7) * .09, l = (30 + i * 16) * k * clamp(u * 2.5), dr = l * l * .0006; ctx.beginPath(); ctx.arc(nz[0] + Math.cos(aa) * l, nz[1] + Math.sin(aa) * l + dr, (8 - i * .25) * k, 0, Math.PI * 2); ctx.fill(); } ctx.restore();
      glowSpot(ctx, nz[0], nz[1], 140 * k, '255,240,190', .5 * Math.exp(-u * 5)); }
    ctx.restore(); },
  '3|raised thirty billion dollars more.': x => { const { ctx, t, T, cam, solo, s } = x, v = camView(AN.views.tv, cam, .1, .4), tt = W_(x, 'thirty', EV(x, 0, .22));   // ВСТАВКА экран на стене (по 4 углам): старый график гаснет, на «thirty» печатается SERIES G — $30 BILLION
    if (solo) return; ctx.save(); shake(ctx, cam);
    AN.office(ctx, v, t, T, { back: c => AN.tv(c, v, (q, w, h) => { const k = clamp((t - tt) / .9), s1 = 'SERIES G', s2 = '$30 BILLION'; barsScreen(q, w, h, 1 - clamp((t - tt + .3) / .3));
      q.fillStyle = `rgba(8,14,26,${clamp((t - tt + .3) / .3)})`; q.fillRect(0, 0, w, h); q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillStyle = '#f2e6c8';
      q.font = `800 ${Math.round(h * .15)}px Bahnschrift, sans-serif`; q.fillText(s1.slice(0, Math.ceil(s1.length * clamp(k * 2))), w / 2, h * .34);
      q.fillStyle = '#7dffa6'; q.font = `900 ${Math.round(h * .22)}px Bahnschrift, sans-serif`; q.fillText(s2.slice(0, Math.ceil(s2.length * clamp(k * 2 - .9))), w / 2, h * .62, w * .88); }) });
    ctx.restore(); },
  '3|DANIELA: Thirty billion.': x => { const { ctx, t, T, cam, solo, s } = x, tw = s.whip?.t ?? 1.37, tb = W_(x, 'billion', EV(x, 0, .32)), tc = W_(x, 'comments', tw + .5), wu = whipU(t, tw);   // СРЕДНИЙ Даниэла с бокалом говорит, на «billion» поднимает бокал по дуге -> вип-пан на DARIO: говорит, на «comments» убирает телефон в карман брюк
    const [dx, dy] = AN.CFG.dario, [nx, ny] = AN.CFG.daniela, f = AN.fsAt(ny);
    const v = lerpView(camView({ cx: nx + 40, cy: 600, k: 2.3 }, { ...cam, dx: 0 }, .2, .4), camView({ cx: dx + 40, cy: 600, k: 2.3 }, { ...cam, dx: 0 }, .2, .4), clamp(wu));
    const gl = A.hand(t, [[0, [nx + 62, ny - 250]], [tb - .15, [nx + 62, ny - 250]], [tb + .2, [nx + 80, ny - 345]]]);
    const POCKET = [dx + 40, ny - 205], ph = A.hand(t, [[0, [dx + 30, dy - 300]], [tc - .2, [dx + 30, dy - 300]], [tc + .15, [POCKET[0], POCKET[1] - 6]], [tc + .3, [POCKET[0], POCKET[1] + 10]], [tc + .6, null]]), sink = clamp((t - tc - .1) / .22);
    ctx.save(); shake(ctx, { ...cam, sh: softSh(x) });   // qa.py glitch F9954: дрожь толчка ядра после вип-пана давала кадр-сироту — толчок плавный
    AN.office(ctx, v, t, T, { solo, blur: 3, cast: [
      { C: C.DAN, at: AN.CFG.daniela, keys: [[0, 'smile'], [tb, 'grin']], look: [.4, -.2], facing: 1, R: gl, heldR: (c, P, sc) => PA.flute(c, P[0], P[1] - 12 * sc, sc * .9, .05, .7) },
      { C: C.DAR, at: AN.CFG.dario, keys: [[0, 'neutral'], [tw, 'smirk']], look: [-.4, .2], facing: -1, R: ph,
        heldR: sink < 1 ? (c, P, sc) => { const Pp = toS(v, POCKET); c.save(); c.beginPath(); c.rect(0, 0, W, Pp[1] + 40 * sc); c.clip(); PR.phone(c, P[0], P[1] + 28 * sc * (1 + sink), 60 * sc, .02, postFeed(0)); c.restore(); A.track(c, 'phone', P, 'held'); } : null,
        after: (c, o) => { const Pp = toS(v, POCKET), q = o.s; c.save(); if (sink >= 1) { c.fillStyle = '#16161c'; c.strokeStyle = '#141014'; c.lineWidth = 2 * q; c.beginPath(); c.roundRect(Pp[0] - 13 * q, Pp[1] - 9 * q, 26 * q, 12 * q, 3 * q); c.fill(); c.stroke(); }   // ревью 2: край телефона торчит из кармана
          c.fillStyle = '#1c2236'; c.beginPath(); c.moveTo(Pp[0] - 30 * q, Pp[1] - 4 * q); c.quadraticCurveTo(Pp[0], Pp[1] + 8 * q, Pp[0] + 30 * q, Pp[1] - 4 * q); c.lineTo(Pp[0] + 26 * q, Pp[1] + 40 * q); c.quadraticCurveTo(Pp[0], Pp[1] + 48 * q, Pp[0] - 26 * q, Pp[1] + 40 * q); c.closePath(); c.fill();   // передняя стенка кармана брюк: закрывает то, что внутри
          c.strokeStyle = 'rgba(0,0,0,.7)'; c.lineWidth = 3 * q; c.beginPath(); c.moveTo(Pp[0] - 30 * q, Pp[1] - 4 * q); c.quadraticCurveTo(Pp[0], Pp[1] + 8 * q, Pp[0] + 30 * q, Pp[1] - 4 * q); c.stroke();
          c.strokeStyle = 'rgba(200,190,170,.35)'; c.setLineDash([4 * q, 3 * q]); c.lineWidth = 1.6 * q; c.beginPath(); c.moveTo(Pp[0] - 26 * q, Pp[1] + 2 * q); c.quadraticCurveTo(Pp[0], Pp[1] + 13 * q, Pp[0] + 26 * q, Pp[1] + 2 * q); c.stroke(); c.restore(); } }] });
    ctx.restore(); },
  '3|DANIELA: Too late.': x => { const { ctx, t, T, cam, solo, s } = x, tl = W_(x, 'late', s.snap ?? .52);   // ВСТАВКА телефон Даниэлы в её кисти (рука от края кадра): лента X; на «late» сверху приходит уведомление — в ленте появляется готовый ответ Маска @AnthropicAI
    if (solo) return; const v = camView({ cx: 1000, cy: 560, k: 2.2 }, cam, .1, .4);
    ctx.save(); shake(ctx, cam);
    AN.office(ctx, v, t, T, { blur: 6 });
    PA.phoneShot(ctx, t, { noBg: true, cuff: '#7a3440', armSh: [40, 980], screen: postFeed(lerp(.55, 1, clamp((t - tl + .05) / .3))) });   // ревью 3 (#128): пост в ленте с первого кадра (без полос-заглушек), на «late» досылается уведомлением; рука снизу (почти вертикально), не палка из угла   // ревью 2 (#128): телефон в кисти сзади, пальцы на рёбрах — экран открыт, крупнее
    glowSpot(ctx, W / 2, H * .45, 360, '150,190,255', .12);
    ctx.restore(); },
  '3|DARIO: Do we answer him?': x => { const { ctx, t, T, cam, solo, s } = x, tw = s.whip?.t ?? .96, th = W_(x, 'him', EV(x, 0, .4)), wu = whipU(t, tw);   // СРЕДНИЙ Дарио: на «him» протягивает телефон (новый пост) к Даниэле -> вип-пан на DANIELA: на «No» не поднимает глаз от ноутбука
    const [dx, dy] = AN.CFG.dario, [nx, ny] = AN.CFG.daniela;
    const v = lerpView(camView({ cx: dx - 40, cy: 600, k: 2.3 }, { ...cam, dx: 0 }, .2, .4), camView({ cx: nx + 40, cy: 600, k: 2.3 }, { ...cam, dx: 0 }, .2, .4), clamp(wu));
    const R = A.hand(t, [[0, [dx - 40, dy - 300]], [th - .2, [dx - 40, dy - 300]], [th + .15, [dx - 105, dy - 330]]]);
    ctx.save(); shake(ctx, cam);
    AN.office(ctx, v, t, T, { solo, blur: 3, cast: [
      { C: C.DAR, at: AN.CFG.dario, keys: [[0, 'talk'], [tw, 'confused']], look: [-.6, -.1], facing: -1, R, heldR: (c, P, sc) => PR.phone(c, P[0] - 6 * sc, P[1] - 34 * sc, 64 * sc, .08, postFeed(1, 'civ')) }, lapDan(nx, ny, { mouth: talkOpen('DANIELA', T, .14) })] });
    ctx.restore(); },
  '3|DARIO: Why not?': x => { const { ctx, t, T, cam, solo, s } = x, tw = s.whip?.t ?? .71, tb = W_(x, 'busy', EV(x, 0, .93)), wu = whipU(t, tw);   // КРУПНО двое (оба в кадре): Дарио с телефоном «Why not?» -> вип-пан на DANIELA и переговорную за стеклом: на «busy» там звонят все телефоны на столе
    const [nx, ny] = AN.CFG.daniela, [dx, dy] = AN.CFG.dario;
    const v = lerpView(camView({ cx: 910, cy: 570, k: 2.5 }, { ...cam, dx: 0 }, .2, .4), camView({ cx: 470, cy: 590, k: 2.0 }, { ...cam, dx: 0 }, .2, .4), clamp(wu));   // ревью 2: до вип-пана — двое по грудь (не в рост)
    ctx.save(); shake(ctx, cam);
    AN.office(ctx, v, t, T, { solo, back: c => deskPhones(c, v, t - tb), cast: [
      { C: C.DAR, at: AN.CFG.dario, keys: [[0, 'talk']], look: [-.7, 0], facing: -1, R: { k: 1, to: [dx - 80, dy - 280] }, heldR: (c, P, sc) => PR.phone(c, P[0] - 4 * sc, P[1] - 34 * sc, 64 * sc, .08, postFeed(1, 'civ')) },
      lapDan(nx, ny, { keys: [[0, 'calm'], [tb + .25, 'smirk']], mouth: talkOpen('DANIELA', T) })] });
    ctx.restore(); },
  '3|They were busy.': x => { const { ctx, t, T, cam, solo, s } = x, v = camView(AN.views.stack, cam, .1, .4), tb = W_(x, 'busy', EV(x, 0, .2));   // ВСТАВКА журнальный столик: на «busy» сверху падает стопка контрактов CLAUDE — шлепок, отскок, листы приподнимаются
    if (solo) return; const [sx, sy] = AN.CFG.stack, fl = A.toss(t, { t0: tb - .2, from: [sx + 20, sy - 520], to: [sx, sy], h: 0, dur: .2, spin: 0, bounce: .0, flat: 1 }), land = t > tb, q = t - tb, bo = land && q < .2 ? Math.sin(q / .2 * Math.PI) * 14 : 0;
    ctx.save(); shake(ctx, cam);
    // ревью 3 (#141): стопка падает на РАБОЧИЙ стол (столешница сверху: ноутбук, ручка, блокнот) — не на журнальный столик со свечой
    { const g = ctx.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#6e4426'); g.addColorStop(1, '#3e2414'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = 'rgba(30,14,6,.25)'; ctx.lineWidth = 3; for (let i = 0; i < 14; i++) { const y = i * 82 + 30; ctx.beginPath(); ctx.moveTo(0, y); ctx.bezierCurveTo(W * .3, y + 16, W * .6, y - 12, W, y + 6); ctx.stroke(); }
      ctx.save(); ctx.translate(250, 330); ctx.rotate(-.08); ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(-300, -190, 560, 400); ctx.fillStyle = '#2a2d34'; ctx.strokeStyle = '#141014'; ctx.lineWidth = 6; ctx.beginPath(); ctx.roundRect(-320, -210, 560, 400, 18); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#1a1c22'; for (let r = 0; r < 4; r++) for (let k = 0; k < 9; k++) ctx.fillRect(-290 + k * 56, -170 + r * 58, 46, 44); ctx.fillStyle = '#3a3e48'; ctx.fillRect(-150, 80, 220, 90); ctx.restore();   // ноутбук
      ctx.save(); ctx.translate(1560, 300); ctx.rotate(.12); ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.fillRect(-150, -190, 320, 400); ctx.fillStyle = '#f2ead6'; ctx.strokeStyle = '#141014'; ctx.lineWidth = 5; ctx.fillRect(-170, -210, 320, 400); ctx.strokeRect(-170, -210, 320, 400);
      ctx.strokeStyle = 'rgba(60,90,160,.35)'; ctx.lineWidth = 3; for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.moveTo(-150, -160 + i * 40); ctx.lineTo(130, -160 + i * 40); ctx.stroke(); } ctx.restore();   // блокнот
      ctx.save(); ctx.translate(1520, 760); ctx.rotate(-.5); ctx.fillStyle = '#141014'; ctx.beginPath(); ctx.roundRect(-160, -11, 320, 22, 11); ctx.fill(); ctx.fillStyle = '#c9a04a'; ctx.fillRect(90, -11, 16, 22); ctx.restore(); }   // ручка
    [{ y: 1078, draw: c => { if (fl.state === 'held') return; const P = toS(v, [fl.P[0], fl.P[1] - bo]); PA.paperStack(c, P[0], P[1], 150 * v.k, { label: 'CLAUDE', sub: 'ENTERPRISE CONTRACTS', n: 14, a: -.04, puff: land ? clamp(q / .3) : 0 });
      A.track(c, 'stack', P, land ? 'lying' : 'air');
      if (land) { c.save(); c.globalAlpha = Math.max(0, .5 - q); c.fillStyle = '#f2e6d2'; for (let i = 0; i < 8; i++) { const a = Math.PI * (i / 7), l = (30 + q * 400) * v.k; c.beginPath(); c.arc(P[0] + Math.cos(a) * l * (i % 2 ? 1 : -1), P[1] - 6 * v.k - q * 30 * v.k, 5 * v.k, 0, Math.PI * 2); c.fill(); } c.restore(); } } }].forEach(it => it.draw(ctx));
    ctx.restore(); },
  '3|Businesses kept signing up': x => { const { ctx, t, T, cam, solo, s } = x, v = camView({ cx: 1430, cy: 520, k: 1.6 }, cam, .25, .45), tc = W_(x, 'climbing', s.snap ?? 3.02);   // ОБЩИЙ график на экране (по 4 углам): Дарио и Даниэла смотрят на экран; на «climbing» линия уходит за верх экрана, метки $9B · $14B · $30B A YEAR; герои оборачиваются друг к другу — восторг
    const k = clamp(t / tc) * .8 + .2 * E.outCubic(clamp((t - tc) / .4)), tvn = { view: 'side', facing: 1 }, tvd = { view: 'side', facing: 1 };   // ревью 3 (#142): оба до конца смотрят на график (в профиль к экрану), восторг — лицом
    ctx.save(); shake(ctx, cam);
    AN.office(ctx, v, t, T, { solo, back: c => AN.tv(c, v, (q, w, h) => climbChart(q, w, h, k, t - tc)), cast: [
      { C: C.DAN, at: [1150, 940], fs: AN.fsAt(940), ...tvn, keys: [[0, 'neutral'], [tc, 'smile']], look: [.7, -.8] },
      { C: C.DAR, at: [1360, 950], fs: AN.fsAt(950), ...tvd, keys: [[0, 'neutral'], [tc + .1, 'wow']], look: [.7, -.9] }] });
    ctx.restore(); },
  // ===== L10 xAI (ревью 1: S4 — инженеры в своих креслах спиной к нам, лицом к мониторам; кисти на клавиатурах; реплики — поворотом в профиль) =====
  '3|Now jump to January 2026.': x => { const { ctx, t, T, cam, solo } = x, v = camView(XA.views.wide, cam, .3, .15);   // ОБЩИЙ офис ночью: инженеры спиной к нам печатают (на экранах — обычный редактор, без названия Claude до #106); кубик Grok на столе
    ctx.save(); shake(ctx, cam);
    XA.office(ctx, v, t, T, { solo, back: c => { XA.screen(c, v, 'L', editorScreen(.55 + .4 * clamp(t / 2.4), t)); XA.screen(c, v, 'R', editorScreen(.35 + .5 * clamp(t / 2.4), t)); },
      items: [cubeItem(v, { t, expr: 'smug' })], cast: [engL(typeL(t)), engR(typeR(t))] });
    ctx.restore(); },
  "3|Musk's engineers are building Grok": x => { const { ctx, t, T, cam, solo, s } = x, v = camView({ cx: 1300, cy: 760, k: 2.5 }, cam, .2, .15)   /* ревью 2 (#104): другая точка — ближе, через плечо правого инженера на клавиатуру и экран (кисти печатают), кубик слева */, tf = W_(x, 'fast', EV(x, 0, 1.98));   // СРЕДНИЙ (другая точка, ближе): кисти бегают по клавиатурам; на «fast» кубик Grok подрастает рывком
    const g = t < tf ? 1 : 1 + .45 * E.outBack(clamp((t - tf) / .22));
    ctx.save(); shake(ctx, cam);
    XA.office(ctx, v, t, T, { solo, back: c => { XA.screen(c, v, 'L', editorScreen(.5 + .5 * clamp(t / 3), t)); XA.screen(c, v, 'R', editorScreen(.3 + .6 * clamp(t / 3), t)); },
      items: [cubeItem(v, { t, sq: g, expr: t > tf ? 'grin' : 'smug' })], cast: [engL(typeL(t * 1.4)), engR(typeR(t * 1.4))] });
    if (!solo && t > tf) { const [cx, cy] = XA.CFG.cube, P = toS(v, [cx, cy - 60]); glowSpot(ctx, P[0], P[1], 160 * v.k, '170,200,255', .35 * Math.exp(-(t - tf) * 4)); }
    ctx.restore(); },
  "3|Claude. Anthropic's AI.": x => { const { ctx, t, T, cam, solo } = x, v = camView(XA.views.monL, cam, .1, .4), tc = Math.max(.2, W_(x, 'Claude', .2));   // ВСТАВКА монитор: редактор кода; на «Claude» поверх открывается окно чата CLAUDE (via CURSOR) — запрос инженера и ответ с кодом
    if (solo) return; const k = E.outBack(clamp((t - tc) / .22));
    ctx.save(); shake(ctx, cam);
    XA.office(ctx, v, t, T, { back: c => XA.screen(c, v, 'L', (q, w, h) => { editorScreen(.8, t)(q, w, h); if (k <= 0) return; q.save(); q.translate(w * .5, h * .55); q.scale(.3 + .7 * k, .3 + .7 * k); q.translate(-w * .5, -h * .55);
      q.fillStyle = 'rgba(0,0,0,.4)'; q.fillRect(w * .07, h * .07, w * .9, h * .9); claudeChat(t, { ask: 0, code: 0 })(q, w, h);
      q.fillStyle = '#1c2230'; q.strokeStyle = 'rgba(212,162,122,.7)'; q.lineWidth = h * .008; q.beginPath(); q.roundRect(w * .06, h * .8, w * .88, h * .12, h * .03); q.fill(); q.stroke();   // ревью 3 (#106): поле ввода, в нём мигает курсор
      q.fillStyle = 'rgba(160,170,190,.55)'; q.font = `600 ${Math.round(h * .05)}px Bahnschrift, sans-serif`; q.textBaseline = 'middle'; q.fillText('Ask Claude…', w * .11, h * .86); if (Math.floor(t * 2.5) % 2 === 0) { q.fillStyle = '#e8ecf4'; q.fillRect(w * .095, h * .825, w * .008, h * .07); }
      q.restore(); }) });   // ревью 2 (#106->#107): окно чата пустое (только шапка) — запрос печатается в #107 на словах инженера
    ctx.restore(); },
  '3|ENGINEER: Claude, write me a function.': x => { const { ctx, t, T, cam, solo, s, d } = x, tw = s.whip?.t ?? 1.93, tf = W_(x, 'function', EV(x, 0, 1.2)), tl = W_(x, 'loud', tw + .5), wu = whipU(t, tw);   // КРУПНО инженер спиной к нам говорит в экран (запрос печатается в чате), на «function» льётся код ответа -> вип-пан на ENGINEER 2: она поворачивается к соседу, наклоняется, на «loud» палец к губам
    const v = lerpView(camView(XA.views.engL, { ...cam, dx: 0 }, .2, .4), camView({ cx: 1425, cy: 640, k: 2.1 }, { ...cam, dx: 0 }, .2, .4), clamp(wu));
    const tv = A.turn(t, tw + .05, { view: 'back', facing: -1 }, { view: 'side', facing: -1 }), sh = E.inOutCubic(clamp((t - tl + .3) / .3));
    const ask = clamp((t - W_(x, 'write', .68) + .1) / .6);
    ctx.save(); shake(ctx, cam);
    XA.office(ctx, v, t, T, { solo, blur: 3, back: c => { XA.screen(c, v, 'L', claudeChat(t, { ask, code: clamp((t - tf) / .8) })); XA.screen(c, v, 'R', claudeChat(t, { ask: 1, code: 1, alt: 1 })); },
      cast: [engL({ keys: [[0, 'talk'], [tf + .4, 'smile']], ...typeL(t * .6) }),
        engR({ ...tv, keys: [[0, 'neutral'], [tl - .3, 'stone']], look: [-.8, .1], lean: -.12 * E.inOutCubic(clamp((t - tw - .1) / .35))   /* 2026-11-23: к базовому наклону к клавиатуре (−leanK) — итог как был наклон к соседу */, L: { k: sh, fig: [-60, -622] }, heldL: sh > .05 ? (c, P, sc) => finger(c, P, sc, -Math.PI / 2, sh) : null, mouth: t > tl - .3 && !speaking('ENGINEER 2', T) ? 'flat' : undefined,   /* ревью 2: указательный прижат к губам (кисть у подбородка, палец вертикально через губы), лицо серьёзное */ R: { k: 1, to: XA.CFG.kbR.r } })] });
    ctx.restore(); },
  '3|ENGINEER: Why?': x => { const { ctx, t, T, cam, solo, s } = x, tw = s.whip?.t ?? .68, tt = W_(x, 'theirs', EV(x, 0, 1.24)), wu = whipU(t, tw);   // СРЕДНИЙ: инженер поворачивается к соседке и шепчет «Why?» -> вип-пан на ENGINEER 2: заговорщицки, на «theirs» тычет пальцем в окно чата на своём экране
    const v = lerpView(camView({ cx: 640, cy: 690, k: 1.9 }, { ...cam, dx: 0 }, .2, .4), camView({ cx: 1340, cy: 690, k: 1.9 }, { ...cam, dx: 0 }, .2, .4), clamp(wu)), pt = E.inOutCubic(clamp((t - tt + .3) / .3));
    const tl = A.turn(t, 0, { view: 'back', facing: 1 }, { view: 'side', facing: 1 }), tr = A.turn(t, tw - .1, { view: 'back', facing: -1 }, { view: 'side', facing: -1 });
    const tap = t > tt ? 6 * Math.abs(Math.sin((t - tt) * 18)) * Math.exp(-(t - tt) * 5) : 0;
    ctx.save(); shake(ctx, cam);
    const r = XA.office(ctx, v, t, T, { solo, back: c => { XA.screen(c, v, 'L', claudeChat(t, { ask: 1, code: 1 })); XA.screen(c, v, 'R', claudeChat(t, { ask: 1, code: 1, alt: 1, hi: pt > .9 ? 1 : 0 })); },
      cast: [engL({ ...tl, keys: [[0, 'worried']], lean: .1, look: [.6, 0], L: { k: 1, to: XA.CFG.kbL.l }, R: { k: 1, to: XA.CFG.kbL.r } }),
        engR({ ...tr, keys: [[0, 'neutral'], [tw, 'smirk']], look: [-.5, -.1], lean: .06, R: { k: 1, to: XA.CFG.kbR.r }, L: { k: pt, to: [1405 - tap, 672] }, heldL: pt > .05 ? (c, P, sc) => finger(c, P, sc, Math.PI * 1.1, pt) : null })] });
    if (!solo && r && r[1] && pt > .3) A.handShape(ctx, r[1].hl, 12 * r[1].s * 1.15, Math.PI * 1.08, 'pointF', '#1C1418');   // ревью 3 (#108): кисть с вытянутым пальцем к окну чата — поверх (видна)
    ctx.restore(); },
  '3|Then the screens went grey.': x => { const { ctx, t, T, cam, solo, s } = x, v = camView({ cx: 960, cy: 520, k: 1.04 }, cam, .2, .15), tg = W_(x, 'grey', s.snap ?? .94);   // ревью 2 (#109): общий всего зала (не тот же стол)   // ОБЩИЙ ряды мониторов зала (точка выше, другая крупность): на «grey» мониторы гаснут от дальних к ближним; инженеры замирают и отшатываются
    const k = clamp((t - tg + .25) / .6) * XA.CFG.SCREENS.length, rec = E.outBack(clamp((t - tg - .35) / .3));
    ctx.save(); shake(ctx, cam);
    XA.office(ctx, v, t, T, { solo, back: c => { XA.screen(c, v, 'L', claudeChat(t, { ask: 1, code: 1 })); XA.screen(c, v, 'R', claudeChat(t, { ask: 1, code: 1, alt: 1 })); XA.greyScreens(c, v, k); },
      items: [cubeItem(v, { t, expr: t > tg + .4 ? 'worried' : 'smug' })],
      cast: [engL({ ...(t < tg + .3 ? typeL(t) : { L: { k: 1, to: XA.CFG.kbL.l }, R: { k: 1, to: XA.CFG.kbL.r } }), lean: -.26 * rec, tilt: -.1 * rec }), engR({ ...(t < tg + .25 ? typeR(t) : { L: { k: 1, to: XA.CFG.kbR.l }, R: { k: 1, to: XA.CFG.kbR.r } }), lean: -.26 * rec, tilt: .1 * rec })] });
    ctx.restore(); },
  '3|Anthropic had cut them off.': x => { const { ctx, t, T, cam, solo, s } = x, v = camView(XA.views.monL, cam, .1, .4), to = W_(x, 'off', s.snap ?? 1.14);   // ВСТАВКА монитор: серый экран; на «off» на него падает штамп ACCESS REVOKED (остаётся в #111–#112)
    if (solo) return; ctx.save(); shake(ctx, cam);
    XA.office(ctx, v, t, T, { back: c => { XA.greyScreens(c, v, 9); XA.screen(c, v, 'L', PA.greyScreen({ stamp: clamp((t - to + .05) / .18) })); } });
    ctx.restore(); },
  '3|ENGINEER: Hello?': x => { const { ctx, t, T, cam, solo, s } = x, v = camView({ cx: 590, cy: 640, k: 2.1 }, cam, .2, .45), tg = W_(x, 'gone', EV(x, 1, .86));   // КРУПНО инженер спиной к нам у серого экрана: на «Hello» стучит костяшками по монитору (3 стука); на «gone» оборачивается к соседке — растерян
    const KN = [600, 655], back = [KN[0] - 30, KN[1] + 26], kt = [.12, .27, .42], keys = [[0, null], [.1, back]]; kt.forEach(q => keys.push([q, KN], [q + .07, back]));
    keys.push([.62, back], [.85, null]);
    // ревью 3: поворот был по факту за 1 кадр (сглаживание одного turn проскакивало профиль). Теперь два шага с паузой в профиль:
    // спина -> профиль (5 кадров), профиль держится 3 кадра, профиль -> 3/4 (5 кадров) — профиль виден ~8 кадров
    const t1 = tg - .1 + 8 / 30, SIDE = { view: 'side', facing: 1 };
    const hk = A.hand(t, keys), tv = t < t1 ? A.turn(t, tg - .1, { view: 'back', facing: 1 }, SIDE, 5 / 30) : A.turn(t, t1, SIDE, { view: 'threeQuarter', facing: 1 }, 5 / 30);
    ctx.save(); shake(ctx, cam);
    XA.office(ctx, v, t, T, { solo, back: c => { XA.greyScreens(c, v, 9); XA.screen(c, v, 'L', PA.greyScreen({ stamp: 1 })); XA.screen(c, v, 'R', PA.greyScreen()); },
      cast: [engL({ ...tv, keys: [[0, 'confused'], [tg, 'worried']], look: [.6, -.2], mouth: t > tg ? 'O' : undefined, R: hk, L: { k: 1, to: XA.CFG.kbL.l } })] });
    if (!solo) for (const q of kt) { const u = t - q; if (u > 0 && u < .12) { const P = toS(v, KN); glowSpot(ctx, P[0], P[1], 26 * v.k, '230,235,245', .5 * (1 - u / .12)); } }
    ctx.restore(); },
  '3|ENGINEER: All of it?': x => { const { ctx, t, T, cam, solo, s } = x, v = camView({ cx: 990, cy: 690, k: 1.5 }, cam, .2, .15);   // СРЕДНИЙ оба у серых экранов, повернулись друг к другу: на втором «All» кубик Grok на столе сжимается
    const tA = secondWord(x, 'All', .63), sq = 1 - .35 * E.outBack(clamp((t - tA) / .25));
    ctx.save(); shake(ctx, cam);
    XA.office(ctx, v, t, T, { solo, back: c => { XA.greyScreens(c, v, 9); XA.screen(c, v, 'L', PA.greyScreen({ stamp: 1 })); XA.screen(c, v, 'R', PA.greyScreen()); },
      items: [cubeItem(v, { t, sq, expr: 'worried' })], cast: [engL({ view: 'side', facing: 1, keys: [[0, 'worried']], look: [.9, 0], L: { k: 1, to: XA.CFG.kbL.l }, R: { k: 1, to: XA.CFG.kbL.r } }),
        engR({ view: 'side', facing: -1, keys: [[0, 'neutral'], [tA - .1, 'worried']], look: [-.9, 0], L: { k: 1, to: XA.CFG.kbR.l }, R: { k: 1, to: XA.CFG.kbR.r } })] });
    ctx.restore(); },
  "3|Grok's did not.": x => { const { ctx, t, T, cam, solo, s } = x, v = camView({ cx: 1200, cy: 740, k: 2.6 }, cam, .2, .45), tn = W_(x, 'not', EV(x, 1, .5));   // ВСТАВКА кубик с плоским графиком (на правом мониторе); на «not» кубик вздыхает — оседает, облачко изо рта
    if (solo) return; const sigh = E.inOutCubic(clamp((t - tn) / .3)) * (1 - .5 * E.inOutCubic(clamp((t - tn - .45) / .4)));
    ctx.save(); shake(ctx, cam);
    XA.office(ctx, v, t, T, { back: c => XA.screen(c, v, 'R', flatChart), items: [cubeItem(v, { t, sq: 1 - .2 * sigh, expr: t > tn ? 'worried' : 'smug', look: [.4, .3 + .5 * sigh] })] });
    if (t > tn) { const [cx, cy, sz] = XA.CFG.cube, S0 = toS(v, [cx, cy]), S = sz * v.k * (1 - .2 * sigh), P = [S0[0] + S * .05, S0[1] - S + S * .5], u = t - tn;   /* ревью 3 (#143): облачко изо рта (рот — на .45 стороны ниже центра грани) */ ctx.save(); ctx.globalAlpha = .55 * Math.max(0, 1 - u / .8); ctx.fillStyle = '#dfe8ff';   // вздох: облачко изо рта, уплывает вниз-вперёд
      for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(P[0] - u * 26 * v.k - i * 9 * v.k, P[1] + u * 8 * v.k + i * 2 * v.k, (5 + i * 2.5 + u * 8) * v.k, 0, Math.PI * 2); ctx.fill(); } ctx.restore(); }
    ctx.restore(); },
};
// мягкий толчок камеры (ворота мерцания / qa.py glitch): ядро даёт толчок 9·sin(55u) — на 30 к/с это дрожь через кадр (кадр-сирота, пила яркости);
// здесь — один плавный толчок той же длительности (0.25 с) на тех же временах: событие плана (s.ev) и посадка вип-пана (whip.t + 0.35)
const softSh = (x, extra = []) => { const s = x.s, ts = [...(s.ev || []).map(e => e.t), ...extra];
  if (s.whip && s.whip.t + .35 < s.dur - .15) ts.push(s.whip.t + .35);
  return ts.reduce((a, t0) => { const u = x.t - t0; return a + (u > 0 && u < .25 ? 10 * Math.sin(Math.PI * u / .25) * (1 - u / .25) : 0); }, 0); };
const whipV = (x, va, vb, tw) => lerpView(camView(va, { ...x.cam, dx: 0 }, .2, .4), camView(vb, { ...x.cam, dx: 0 }, .2, .4), clamp(whipU(x.t, tw)));
// ---------- L22 (ревью 1, R6): боксёр и тренер стоят ближе и лицом друг к другу (удар достаёт до лапы); перчатки и лапы — объёмные, кисть внутри.
// Боксёр бьёт джеб-кросс ~3 удара в секунду по дуге от плеча в лицевую сторону лапы, лапа отдаёт назад; drop — тренер опускает лапы, stop — боксёр замирает в стойке.
const GB = { boxer: [925, 780], coach: [1092, 780] };
function coachC(t, o = {}) { const [cx, cy] = GB.coach, d = o.drop || 0, ml = [cx - 52, lerp(cy - 262, cy - 175, d)], mr = [cx - 44, lerp(cy - 226, cy - 160, d)];
  const hit = boxerHit(t, o.stopB), kl = hit.side < 0 ? hit.k : 0, kr = hit.side > 0 ? hit.k : 0;
  return { C: C.COACH, at: GB.coach, view: 'side', facing: -1, sp: 'COACH', keys: [[0, 'neutral']], look: [-.6, 0], L: { k: 1, to: [ml[0] + 5 * kl * (1 - d), ml[1]] }, R: { k: 1, to: [mr[0] + 5 * kr * (1 - d), mr[1]] },
    after: (c, out) => { focusPad(c, out.hl, Math.PI + lerp(0, -1.2, d), out.s * 1.25, kl * (1 - d)); focusPad(c, out.hr, Math.PI + lerp(0, -1.2, d), out.s * 1.25, kr * (1 - d)); A.track(c, 'padL', out.hl, 'held'); A.track(c, 'padR', out.hr, 'held'); }, ...o }; }
// удар: фаза 0..1 каждой руки (вынос 40 % такта, возврат 60 %), side — какая рука сейчас бьёт, k — касание лапы
function boxerHit(t, stop) { if (stop != null && t > stop) return { a: 0, b: 0, side: 0, k: 0 }; const ph = (t * 3) % 2, u = ph % 1, ext = u < .4 ? E.outCubic(u / .4) : 1 - E.inOutCubic((u - .4) / .6);
  return ph < 1 ? { a: ext, b: 0, side: -1, k: u > .3 && u < .55 ? 1 : 0 } : { a: 0, b: ext, side: 1, k: u > .3 && u < .55 ? 1 : 0 }; }
function boxerC(t, o = {}) { const [bx, by] = GB.boxer, [cx, cy] = GB.coach, h = boxerHit(t, o.stop), g = o.guard || 0;
  const guardL = [bx + 38, by - (g ? 230 : 262)], guardR = [bx + 52, by - (g ? 218 : 240)], hitL = [cx - 72, cy - 262], hitR = [cx - 64, cy - 226];
  return { C: C.BOXER, at: GB.boxer, view: 'threeQuarter', facing: 1, sp: 'BOXER', keys: [[0, 'stone']], look: [.6, 0], L: { k: 1, to: [lerp(guardL[0], hitL[0], h.a), lerp(guardL[1], hitL[1], h.a)] }, R: { k: 1, to: [lerp(guardR[0], hitR[0], h.b), lerp(guardR[1], hitR[1], h.b)] },
    after: (c, out) => { boxGlove(c, out.hl, out.aL, out.s * 1.25); boxGlove(c, out.hr, out.aR, out.s * 1.25, { side: 1 }); A.track(c, 'gloveL', out.hl, 'held'); A.track(c, 'gloveR', out.hr, 'held'); }, ...o }; }
// ---------- L04 (ревью 1): Маск стоит у левого торца стола (ближе к камере: рука достаёт до столешницы); телефон — экраном к нему (к нам — задняя крышка) ----------
const MS = { at: [640, 1060], fs: .61 }; MS.chest = [688, 748]; MS.waist = [668, 806]; MS.deskHand = [722, 826]; MS.deskPhone = [732, 842];
const muskS = o => ({ at: MS.at, fs: MS.fs, view: 'threeQuarter', facing: 1, ...o });
const phoneBack = A.PROP.phone((q, w, h) => { q.fillStyle = '#2a2b33'; q.fillRect(0, 0, w, h); q.fillStyle = '#121216'; q.beginPath(); q.roundRect(w * .08, h * .05, w * .4, h * .22, w * .1); q.fill();
  q.fillStyle = '#3a4250'; for (const [a, b] of [[.2, .1], [.36, .1], [.2, .2]]) { q.beginPath(); q.arc(w * a, h * b, w * .07, 0, Math.PI * 2); q.fill(); } q.fillStyle = 'rgba(255,255,255,.08)'; q.fillRect(w * .7, 0, w * .12, h); });
// телефон лежит на столе экраном вниз (сплющен по перспективе столешницы); k 0..1 — опускается последние сантиметры
function phoneOnDesk(ctx, v, k = 1) { const P = toS(v, [MS.deskPhone[0], MS.deskPhone[1] - 14 * (1 - k)]), s = MS.fs * v.k, w = 74 * s, h = 36 * s * .42;
  ctx.save(); ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.beginPath(); ctx.ellipse(P[0] + 4 * s, P[1] + h * .4, w * .6, h * .7, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.roundRect(P[0] - w / 2, P[1] - h / 2, w, h, h * .3); ctx.fillStyle = '#2a2b33'; ctx.fill(); ctx.lineWidth = 2 * s; ctx.strokeStyle = '#141014'; ctx.stroke(); ctx.restore(); A.track(ctx, 'phone', P, 'lying'); }
// ---------- L03: принтер ведущего; лист поднимается из верхней щели верхним краем вперёд (строки по порядку), на «Fix» падает плашмя на стол слева от принтера ----------
const POST = ['Your AI hates Whites & Asians,', 'especially Chinese, heterosexuals', 'and men. This is misanthropic', 'and evil. Fix it.'];
function postPage(c, w, h, circle = 0, red = 0) { c.fillStyle = '#f4efe2'; c.fillRect(0, 0, w, h); c.fillStyle = '#5a5f68'; c.beginPath(); c.arc(w * .12, h * .09, w * .055, 0, Math.PI * 2); c.fill();
  c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillStyle = '#1c1a20'; c.font = `800 ${Math.round(w * .065)}px Bahnschrift, sans-serif`; c.fillText('Elon Musk', w * .21, h * .075);
  c.fillStyle = '#6a6f78'; c.font = `600 ${Math.round(w * .045)}px Bahnschrift, sans-serif`; c.fillText('@elonmusk · Feb 12, 2026', w * .21, h * .12);
  c.font = `700 ${Math.round(w * .058)}px 'Courier New', monospace`; POST.forEach((ln, i) => { const y = h * (.24 + i * .075);
    if (i === 3) { c.fillStyle = '#1c1a20'; c.fillText('and ', w * .07, y); const x1 = w * .07 + c.measureText('and ').width; c.fillStyle = red > 0 ? '#c8231f' : '#1c1a20'; c.fillText('evil.', x1, y); const ew = c.measureText('evil.').width;
      c.fillStyle = `rgb(${Math.round(lerp(28, 200, red))},${Math.round(lerp(26, 35, red))},${Math.round(lerp(32, 31, red))})`; c.fillText(' Fix it.', x1 + ew, y);
      if (circle > 0) { c.save(); c.strokeStyle = '#c8231f'; c.lineWidth = w * .012; c.beginPath(); c.ellipse(x1 + ew / 2, y, ew * .7, h * .03, -.05, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * clamp(circle)); c.stroke(); c.restore(); } }
    else { c.fillStyle = '#1c1a20'; c.fillText(ln, w * .07, y, w * .88); } });
  // ревью 3 (#130): без серых полос-заглушек под текстом
  c.fillStyle = '#8a8f98'; c.font = `600 ${Math.round(w * .035)}px Bahnschrift, sans-serif`; c.fillText('x.com/elonmusk · printed', w * .07, h * .93); }
function printer2(ctx, v, t, out, drop, red) { const P = toS(v, [1250, 548]), W2 = 52 * 2.6 * v.k, h = W2 * .42, sw = W2 * .62, sh = sw * 1.3, top = P[1] + 8 - h * .8;
  const up = [[P[0] - sw / 2, top - sh * out], [P[0] + sw / 2, top - sh * out], [P[0] + sw / 2, top], [P[0] - sw / 2, top]];
  const L4 = [[1062, 560], [1166, 560], [1176, 600], [1052, 600]].map(q => toS(v, q)), u = E.inOutCubic(clamp(drop));   // ревью 3 (#133): лист ложится на стол СЛЕВА от принтера — дуга вверх-влево, не поверх корпуса
  if (drop <= 0) { A.printSheet(ctx, [P[0] - sw / 2, top + sh * .02, sw], out, sh, (c, w, hh) => postPage(c, w, hh, 0, 0), 'up'); A.track(ctx, 'printout', [P[0], top - sh * out / 2], 'held'); }
  PA.printer(ctx, P[0], P[1] + 8, W2, { led: 1 });
  if (drop > 0) { const Q = up.map((q, i) => [lerp(q[0], L4[i][0], u), lerp(q[1], L4[i][1], u) - 60 * v.k * Math.sin(Math.PI * Math.min(1, u * 1.3)) * (i < 2 ? 1 : .6)]);
    A.quad(ctx, null, Q, 300, 390, (c, w, hh) => { postPage(c, w, hh, red, red); c.lineWidth = 3; c.strokeStyle = '#141014'; c.strokeRect(0, 0, w, hh); }); A.track(ctx, 'printout', [(Q[0][0] + Q[2][0]) / 2, (Q[0][1] + Q[2][1]) / 2], drop >= 1 ? 'lying' : 'air'); } }
// ---------- L16: электросчётчик на колонне у прохода (короб, окошко с барабаном kWh, вращающийся диск) — тот же рисунок в #144, #200, #203 ----------
const METER_Q = [[272, 372], [334, 376], [334, 470], [272, 466]];
// ---------- L09 ----------
// вилка в розетке / выдернутая: P — корпус (экран), w — масштаб, out 0..1 — выдернута (штыри видны), cable — куда уходит провод
function plugIn(ctx, P, w, out, cableTo) { ctx.save(); ctx.lineCap = 'round'; ctx.strokeStyle = '#141014'; ctx.lineWidth = w * .2;
  ctx.beginPath(); ctx.moveTo(P[0], P[1] + w * .5); ctx.quadraticCurveTo(P[0] + (cableTo[0] - P[0]) * (out > .3 ? .8 : .2), lerp(P[1] + w * 1.6, P[1] + w * .9, out), cableTo[0], cableTo[1]); ctx.stroke();
  if (out > .05) { ctx.fillStyle = '#c8c4b8'; ctx.fillRect(P[0] - w * .22, P[1] - w * .7, w * .1, w * .32); ctx.fillRect(P[0] + w * .12, P[1] - w * .7, w * .1, w * .32); }
  ctx.fillStyle = '#26262c'; ctx.beginPath(); ctx.roundRect(P[0] - w * .38, P[1] - w * .42, w * .76, w * .95, w * .14); ctx.fill(); ctx.lineWidth = w * .05; ctx.stroke(); ctx.restore(); A.track(ctx, 'plug', P, out > .05 ? 'held' : 'placed'); }
// экран телефона — лента X: пост Маска (готовый, не набирается); k 0..1 — уведомление пришло и пост появился; kind 'civ' — пост FEB 27
function postFeed(k = 1, kind = 'feb12') { return (q, w, h) => { q.fillStyle = '#0e1116'; q.fillRect(0, 0, w, h); q.fillStyle = '#e8ecf2'; q.font = `900 ${Math.round(w * .12)}px Bahnschrift, sans-serif`; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText('𝕏', w / 2, h * .06);
  const y0 = h * .14 - (1 - E.outCubic(clamp(k))) * h * .5, a = clamp(k * 2); if (k <= 0) { q.fillStyle = 'rgba(200,210,225,.18)'; for (let i = 0; i < 6; i++) q.fillRect(w * .08, h * (.2 + i * .12), w * .8, h * .05); return; }
  q.save(); q.globalAlpha = a; { const ax = w * .14, ay = y0 + h * .06, ar = w * .08; q.fillStyle = '#3a4250'; q.beginPath(); q.arc(ax, ay, ar, 0, Math.PI * 2); q.fill(); q.fillStyle = '#f4efe6'; q.beginPath(); q.arc(ax, ay + ar * .18, ar * .62, 0, Math.PI * 2); q.fill();   // аватар-рисунок: лицо и зачёс (не серая заглушка)
    q.fillStyle = '#7a5636'; q.beginPath(); q.ellipse(ax + ar * .05, ay - ar * .32, ar * .62, ar * .32, -.15, Math.PI, 0); q.fill(); q.fillStyle = '#141014'; q.fillRect(ax - ar * .25, ay + ar * .12, ar * .1, ar * .1); q.fillRect(ax + ar * .15, ay + ar * .12, ar * .1, ar * .1); } q.textAlign = 'left';
  q.fillStyle = '#eef0f4'; q.font = `800 ${Math.round(w * .085)}px Bahnschrift, sans-serif`; q.fillText('Elon Musk', w * .27, y0 + h * .045);
  q.fillStyle = '#8a93a2'; q.font = `600 ${Math.round(w * .06)}px Bahnschrift, sans-serif`; q.fillText(kind === 'civ' ? 'Feb 27, 2026' : '→ @AnthropicAI', w * .27, y0 + h * .09);
  q.fillStyle = '#e4e6ea'; q.font = `700 ${Math.round(w * .1)}px Bahnschrift, sans-serif`; const L = kind === 'civ' ? ['Anthropic hates', 'Western', 'Civilization.'] : ['Your AI hates', 'Whites & Asians…', '…misanthropic', 'and evil.'];
  L.forEach((s, i) => { if (kind !== 'civ' && i === 3) q.fillStyle = '#ff6a5a'; q.fillText(s, w * .08, y0 + h * (.2 + i * .1), w * .86); }); q.restore();
  if (k < 1) { q.fillStyle = `rgba(47,123,240,${.9 * (1 - k)})`; q.beginPath(); q.roundRect(w * .05, h * .03, w * .9, h * .1, w * .04); q.fill(); } }; }
// телефоны на столе переговорной за стеклом: звонят (u — время с начала)
function deskPhones(ctx, v, u) { for (const [x, y] of [[165, 584], [250, 590], [330, 584]]) { const P = toS(v, [x, y]), s = v.k * 1.9;   // ревью 3 (#140): телефоны крупнее (видны на столешнице), кольца — вокруг них
  ctx.save(); ctx.fillStyle = '#1c1c22'; ctx.beginPath(); ctx.roundRect(P[0] - 14 * s, P[1] - 7 * s, 28 * s, 10 * s, 3 * s); ctx.fill(); ctx.fillRect(P[0] - 12 * s, P[1] - 12 * s, 24 * s, 5 * s); if (u > 0) { ctx.fillStyle = 'rgba(160,220,255,.85)'; ctx.fillRect(P[0] - 9 * s, P[1] - 5 * s, 18 * s, 5 * s); } ctx.restore(); }
  AN.rings(ctx, v, u, [[165, 578], [250, 584], [330, 578]]); }
// ---------- L14: эфир на тюремном ТВ (биржа: тикер ANT) ----------
const tvNews = PZ.tvNews;
// Даниэла с открытым ноутбуком на левом предплечье (смотрит в экран, крышка к нам)
// Даниэла держит раскрытый ноутбук двумя руками у пояса и смотрит в экран (крышка к нам); ноутбук перед телом, кисти поверх его краёв
// ревью 2 (#139/#140): ноутбук выше (у груди), голова наклонена к экрану, взгляд вниз в ноутбук; рот на её коротких репликах — открыт/«О» (talkMouth давал «улыбку»)
const talkOpen = (sp, T, tail = 0) => (speaking(sp, T) || speaking(sp, T - tail) ? (Math.floor(T * 12) % 2 ? 'O' : 'open') : undefined);
const lapDan = (nx, ny, o = {}) => ({ C: C.DAN, at: [nx, ny], keys: [[0, 'calm']], look: [.1, 1], tilt: .14, facing: 1, L: { k: 1, to: [nx - 4, ny - 285] }, R: { k: 1, to: [nx + 88, ny - 280] },
  after: (c, out) => { const m = [(out.hl[0] + out.hr[0]) / 2, (out.hl[1] + out.hr[1]) / 2]; PA.laptop(c, m[0], m[1] + 8 * out.s, 170 * out.s, -.04, null, true);
    c.fillStyle = '#141014'; for (const P of [out.hl, out.hr]) { c.beginPath(); c.arc(P[0], P[1], 12 * out.s, 0, Math.PI * 2); c.fill(); } A.track(c, 'laptop', m, 'held'); }, ...o });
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
export const SKIP_PROPS = { '3|And according to reporter Kylie Robison': /KYLIE|ROBISON|NOTES/, '3|The Information later reported': /INFORMATION|xAI trained/, '3|So why would a company pick a fight': /RICHEST/, '3|Because first, meet the man': /\$/, "3|with your opponent's coach.": /RIVAL/, "3|Claude. Anthropic's AI.": /CLAUDE/, '3|Anthropic had cut them off.': /ACCESS/, '3|raised thirty billion dollars more.': /SERIES/, '3|They were busy.': /CLAUDE/,
  '3|Businesses kept signing up': /\$9B/ };
export const FLASH = {};
