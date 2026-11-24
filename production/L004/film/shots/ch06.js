// film/shots/ch06.js — постановка гл. 6 «The Savior» L004 (исполнитель B, гл. 4–6). Ключ плана — 'глава|начало текста' (film/keys.js).
// Рисовальщик: x => {...}, x = { ctx, s, t, d, T, cam, camAt, solo, API }. Время — по словам (W_, EV), без секунд руками.
// Локации: L03 кабинет CEO (intel_ceo), L01 лаборатория 1971 (intel71), L09 цех Intel (intel_fab), L13 студия IDM (idm_studio), L14 стройка (fab_site),
// L15 Конгресс (congress), L17 биржа (trading), L06 переговорная Intel (intel), L16 коридор (corridor), L18 пресс-центр (press).
// Шаблоны (T-*) — ядро. Надписи события — постановка -> SKIP_PROPS (подписи нижней трети и места — ядро).
// Клиентка и продавец (#200–#205): высокий столик между ними (столешница ~1.05 м — в пределах руки стоящего), shot / reverse-shot.
import * as CEO from '../staging/intel_ceo.js';
import * as I71 from '../staging/intel71.js';
import * as FAB from '../staging/intel_fab.js';
import * as IDM from '../staging/idm_studio.js';
import * as SITE from '../staging/fab_site.js';
import * as CNG from '../staging/congress.js';
import * as TRD from '../staging/trading.js';
import * as BRD from '../staging/intel.js';
import * as COR from '../staging/corridor.js';
import * as PRS from '../staging/press.js';
import { gelsinger, intelEng, intelRep, customer, congress, trader, trader2, engineer, staffA, staffB, staffC, accountant, staffer } from '../chars_L4.js';
import { engineer2 } from '../chars_A.js';
import { W_, EV, hash01 } from './common.js';
import { talkK } from '../words.js';
import { V, stage, S, txt, INK, clamp, lerp, E, W, H, glowSpot, A, u01, ease, dim, sign, label, ticker, mugProp, cpu, onAir, folderFlat, folderProp, hangTag, crown, box, fgPoly, clap, tweezers, flashAt } from './lib46.js';

const C = { G: gelsinger(), IE: intelEng(), IR: intelRep(), CU: customer(), E1: engineer(), E2: engineer2(), SC: staffC(), T1: trader(), T2: trader2(), K0: congress(0), K1: congress(1), K2: congress(2),
  SA: staffA(), SB: staffB(), AC: accountant(), SF: staffer() };
const chest = (at, fs, dx = 0) => [at[0] + dx * fs, at[1] - 520 * fs], face = (at, fs, dx = 0) => [at[0] + dx * fs, at[1] - 720 * fs];
// пиджак, висящий на спинке кресла: P — точка подвеса (экран), w
function blazerHang(c, P, w, col = '#1e2848') { const h = w * 1.05; c.save(); c.translate(P[0], P[1]); c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = Math.max(2, w * .025);
  c.fillStyle = col; c.beginPath(); c.moveTo(-w * .2, 0); c.quadraticCurveTo(-w * .5, w * .02, -w * .52, w * .15); c.lineTo(-w * .46, h); c.lineTo(w * .46, h); c.lineTo(w * .52, w * .15); c.quadraticCurveTo(w * .5, w * .02, w * .2, 0); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = '#121a32'; for (const sd of [-1, 1]) { c.beginPath(); c.moveTo(sd * w * .2, 0); c.lineTo(sd * w * .04, h * .45); c.lineTo(sd * w * .02, h * .2); c.closePath(); c.fill(); c.stroke(); }
  c.fillStyle = '#a8c8ec'; c.beginPath(); c.moveTo(-w * .1, 0); c.lineTo(0, h * .18); c.lineTo(w * .1, 0); c.closePath(); c.fill(); c.restore(); }
// ревью 1 #179: бежевый плащ (а не второй такой же пиджак): плечи по спинке кресла, рукава свисают, пояс, лацканы
function trenchHang(c, P, w) { const h = w * 1.25; c.save(); c.translate(P[0], P[1]); c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = Math.max(2, w * .025);
  c.fillStyle = '#a8844e'; for (const sd of [-1, 1]) { c.beginPath(); c.moveTo(sd * w * .42, w * .06); c.quadraticCurveTo(sd * w * .64, h * .4, sd * w * .57, h * .86); c.lineTo(sd * w * .43, h * .87); c.quadraticCurveTo(sd * w * .45, h * .42, sd * w * .3, w * .12); c.closePath(); c.fill(); c.stroke(); }
  c.fillStyle = '#c4a066'; c.beginPath(); c.moveTo(-w * .2, 0); c.quadraticCurveTo(-w * .48, -w * .02, -w * .5, w * .14); c.quadraticCurveTo(-w * .5, h * .6, -w * .46, h); c.lineTo(w * .46, h); c.quadraticCurveTo(w * .5, h * .6, w * .5, w * .14); c.quadraticCurveTo(w * .48, -w * .02, w * .2, 0); c.closePath(); c.fill(); c.stroke();
  c.strokeStyle = 'rgba(60,40,10,.35)'; c.lineWidth = w * .02; for (const q of [-.26, -.09, .12, .3]) { c.beginPath(); c.moveTo(q * w, h * .58); c.quadraticCurveTo(q * w + w * .03, h * .8, q * w - w * .02, h * .98); c.stroke(); }
  c.fillStyle = '#8a6a38'; c.strokeStyle = INK; c.lineWidth = Math.max(2, w * .02); c.fillRect(-w * .49, h * .48, w * .98, h * .07); c.strokeRect(-w * .49, h * .48, w * .98, h * .07); c.fillStyle = '#d8c090'; c.fillRect(-w * .05, h * .465, w * .1, h * .1); c.strokeRect(-w * .05, h * .465, w * .1, h * .1);
  c.fillStyle = '#b08a52'; for (const sd of [-1, 1]) { c.beginPath(); c.moveTo(sd * w * .2, 0); c.lineTo(sd * w * .06, h * .42); c.lineTo(sd * w * .02, h * .12); c.lineTo(sd * w * .13, -w * .07); c.closePath(); c.fill(); c.stroke(); }
  c.fillStyle = '#3a2a14'; for (const sd of [-1, 1]) for (const y of [.25, .38]) { c.beginPath(); c.arc(sd * w * .13, h * y, w * .025, 0, 7); c.fill(); }
  c.restore(); }
// ревью 1 #184/#185: маска столика в плейте IDM — прямоугольник с куском старого голубого экрана; экран перекрашиваем и в этом прямоугольнике,
//   а столешницу и стакан кладём обратно по контуру (точки плейта сняты сеткой)
const IDM_RECT = [[838, 458], [1090, 458], [1090, 548], [838, 548]];
const IDM_TABLE = [...Array.from({ length: 25 }, (_, i) => { const a = Math.PI + Math.PI * i / 24; return [963.5 + 120 * Math.cos(a), 525 + 21 * Math.sin(a)]; }),
  ...Array.from({ length: 25 }, (_, i) => { const a = Math.PI * i / 24; return [963.5 + 120 * Math.cos(a), 528 + 20 * Math.sin(a)]; })];
const IDM_GLASS = [[981, 466], [1028, 466], [1030, 490], [1025, 517], [1013, 524], [995, 524], [984, 517], [979, 490]];
function idmTableFix(c, v, scr) { c.save(); c.beginPath(); IDM_RECT.forEach((p, i) => { const q = S(v, p); i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]); }); c.closePath(); c.clip(); IDM.plane(c, v, 'screen', scr); c.restore();
  fgPoly(c, IDM.L, v, IDM_TABLE); fgPoly(c, IDM.L, v, IDM_GLASS); }
// ревью 1 #200/#204: папка в кисти за боковой край (dir 1 — тянется вправо от кисти, -1 — влево), вторая кисть держит другой край: прижата к груди, не «табличка на шее»
const FW = 180;
const folderSide = (lbl, dir = 1, a = -.1) => (x) => { x.save(); x.rotate(Math.PI / 2 + a); const w = FW, h = 140, x0 = dir > 0 ? -10 : -w + 10; x.lineJoin = 'round';
  x.fillStyle = 'rgba(0,0,0,.25)'; x.fillRect(x0 + 5, -h / 2 + 6, w, h); x.beginPath(); x.roundRect(x0, -h / 2, w, h, 6); x.fillStyle = '#c8302a'; x.fill(); x.lineWidth = 3; x.strokeStyle = INK; x.stroke();
  x.fillStyle = '#f4ecd8'; x.fillRect(x0 + w * .12, -h * .2, w * .76, h * .4); x.fillStyle = '#c8202a'; x.font = `900 ${Math.round(h * .15)}px Bahnschrift, Arial`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(lbl, x0 + w / 2, 0, w * .7); x.restore(); };
// высокий столик (переговорная): центр столешницы TOP (плейт), радиус R (плейт)
const TOP = [1000, 548], TR = 175;
function pitchTable(c, v) { const P = S(v, TOP), r = TR * v.k, k = v.k; c.save(); c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = 4;
  c.fillStyle = '#2a2a30'; c.fillRect(P[0] - 9 * k, P[1], 18 * k, 330 * k); c.strokeRect(P[0] - 9 * k, P[1], 18 * k, 330 * k); c.beginPath(); c.ellipse(P[0], P[1] + 330 * k, 80 * k, 16 * k, 0, 0, 7); c.fill(); c.stroke();
  c.fillStyle = '#e8e2d6'; c.beginPath(); c.ellipse(P[0], P[1], r, r * .2, 0, 0, 7); c.fill(); c.stroke(); c.fillStyle = '#bfb8aa'; c.beginPath(); c.ellipse(P[0], P[1] + 6 * k, r, r * .2, 0, 0, Math.PI); c.fill(); c.stroke(); c.restore(); }
const CU_AT = [770, 905], IR_AT = [1235, 905], HUG_Y = 385;   // ревью 2 Н12: высота папки «прижимает к себе» (ед. от ступней)
// папка на столике: x — плейт (по столешнице)
const folderOn = (c, v, X) => folderFlat(c, S(v, [X, TOP[1] - 4]), 130 * v.k, 'SECRET|DESIGN', { sy: .32, ly: 1.9 });   // ревью 1 #202: надпись ×1.5

export const SHOTS = {
  '6|Pat Gelsinger becomes CEO.': x => { const { ctx, t } = x, tc = W_(x, 'CEO', EV(x, 0, 1.02));   // СРЕДНИЙ Гелсингер входит за стол; на «CEO» вешает пиджак на спинку кресла (happy); подпись — ядро
    const v = V(x, { cx: 740, cy: 480, k: 1.6 }, .25), fs = CEO.fsAt(700), wk = A.walk(t, { C: C.G, path: [[200, 700], [865, 700]], t0: 0, t1: tc - .3, fs, view: 'side', facing: 1 });
    // ревью 1: плащ одного размера в руке и на кресле (120 px плейта); спинка кресла выше головы и за столом — не дотянуться: на «CEO» он закидывает плащ на спинку (дуга A.toss)
    const tv = t < tc - .3 ? { view: 'side', facing: 1 } : A.turn(t, tc + .25, { view: 'side', facing: 1 }, { view: 'threeQuarter', facing: -1 }, 5 / 30);
    const carry = [wk.at[0] + 60 * fs, wk.at[1] - 470 * fs], HP0 = [865 + 120 * fs, 700 - 600 * fs], t0 = tc - .12, q = A.toss(t, { t0, from: HP0, to: [955, 368], h: 45, dur: .32, spin: 0, flat: 1, bounce: .04 }), hung = q.state !== 'held';
    const hk = A.hand(t, [[0, carry], [tc - .3, carry], [t0, HP0], [t0 + .45, null]]);
    stage(x, CEO.L, v, { back: c => { if (hung) trenchHang(c, S(v, q.P), 120 * v.k); A.track(c, 'coat', S(v, q.P), q.state === 'air' ? 'air' : hung ? 'placed' : 'held'); },
      cast: [{ C: C.G, at: wk.at, fs, view: tv.view, facing: tv.facing, turn: tv.turn, pose: wk.pose, swing: t < tc - .3 ? wk.swing : null, keys: [[0, 'smile'], [tc, 'happy']], sp: '', look: [.3, 0],
        R: hk, heldR: hung ? null : A.held((g) => { g.save(); g.rotate(Math.PI / 2); trenchHang(g, [0, -6], 120 / fs); g.restore(); }, { abs: -Math.PI / 2, id: 'coat' }) }] }); },
  '6|and led the design of the legendary 486 chip.': x => { const { ctx, t } = x, t4 = W_(x, '486', EV(x, 0, 1.72));   // ВСТАВКА лаборатория: пинцет кладёт чип на верстак; на «486» на чипе проступает «INTEL 486»
    const v = V(x, { cx: 1080, cy: 540, k: 3.0 }, .15), CP = S(v, [1030, 590]), lay = E.inOutCubic(u01(t, .2, .55)), n = clamp((t - t4 + .05) / .5) * 9, gl = t >= t4 ? Math.exp(-(t - t4) * 2.5) : 0;
    const hold = t < .8, hp = hold ? [lerp(CP[0] + 60, CP[0], lay), lerp(CP[1] - 300, CP[1] - 20, lay)] : A.hand(t, [[.8, [CP[0], CP[1] - 20]], [1.3, [CP[0] + 400, CP[1] - 520]]]).to;
    stage(x, I71.L, v, { items: [{ y: 900, draw: c => { const P = hold ? [hp[0], hp[1] + 20] : CP;
      cpu(c, P, 360, 'INTEL 486', { sy: .5, n, col: '#3a3a40', core: '#7a7464', fz: .2, ink: '#fff6dc', glow: gl > .05 ? 'rgba(255,214,120,.9)' : null }); if (gl > 0) glowSpot(c, P[0], P[1], 300, '255,214,120', .5 * gl);
      A.insertArm(c, { C: C.G, sh: [1400, -30], hand: hp, k: 4.5, side: 1, grip: 'fist', held: (q, Pp, s, info) => tweezers(q, [Pp[0] - 6, Pp[1] + 22], 230, info.a + Math.PI, .03) });
      A.track(c, 'chip486', P, hold ? 'held' : 'lying'); } }] }); },
  '6|Engineers loved him.': x => { const { ctx, t } = x, tl = W_(x, 'loved', EV(x, 0, .28));   // ОБЩИЙ цех: инженеры поднимают кружки (happy)
    const v = V(x, { cx: 960, cy: 545, k: 1.25 }, .25), list = [[C.IE, [555, 905], 1], [C.E1, [815, 885], -1], [C.E2, [1105, 885], 1], [C.SC, [1365, 905], -1]];   // ревью 2: две пары лицом друг к другу
    // ревью 1: кружки ×1.8; поднимает рука той стороны, куда герой смотрит (не через грудь), кружка над плечом — тост; искра на «loved»
    // ревью 2: кружка была у виска («говорит по телефону») -> две пары лицом друг к другу чокаются: кружки идут вперёд к соседу и сходятся
    //   посередине между ними на высоте груди (ниже подбородков, в просвете между головами), на «loved» — «клинк» (искра в точке встречи), потом чуть расходятся
    const clink = ease(u01(t, tl - .14, .2)) * (1 - .3 * ease(u01(t, tl + .22, .3)));
    stage(x, FAB.L, v, { cast: list.map(([Cc, at, f], i) => { const fs = FAB.fsAt(at[1]), up = E.outBack(u01(t, Math.max(.02, tl - .3) + (i % 2) * .04, .24)), sd = f > 0 ? 'R' : 'L', pr = list[i ^ 1][1], mx = (at[0] + pr[0]) / 2;
      const hi = [lerp(at[0] + f * 150 * fs, mx - f * 16 * fs, clink), at[1] - lerp(500, 545, clink) * fs];
      return { C: Cc, at, fs, view: 'threeQuarter', facing: f, keys: [[0, 'smile'], [tl, 'happy']], sp: '', look: [f * .6, -.1], [sd]: { k: 1, to: [lerp(at[0] + f * 110 * fs, hi[0], up), lerp(at[1] - 430 * fs, hi[1], up)] },
        ['held' + sd]: A.held(mugProp('INTEL'), { abs: -Math.PI / 2, id: 'mug' + i, scale: 1.8 }) }; }),
      over: (c, r) => { if (t >= tl && t < tl + .16) (r || []).forEach((o, i) => { const h = list[i][2] > 0 ? o.hr : o.hl; if (h) flashAt(c, [h[0], h[1] - 70 * o.s], 100, 1 - (t - tl) / .16); }); } }); },
  '6|A month later, he goes on camera': x => { const { ctx, t } = x, tc = W_(x, 'camera', EV(x, 1, 1.18)), on = t >= tc ? 1 : 0;   // ОБЩИЙ студия (панорама влево): Гелсингер встаёт на метку, камера и свет; на «camera» загорается «ON AIR» и красный огонёк камеры
    const v = V(x, { cx: 900, cy: 470, k: 1.25 }, .45), at = [740, 712], fs = IDM.fsAt(712);
    stage(x, IDM.L, v, { back: c => { onAir(c, S(v, [960, 160]), 230 * v.k, on); if (on) { const P = S(v, [118, 430]); glowSpot(c, P[0], P[1], 60, '255,40,30', .9); c.save(); c.fillStyle = '#ff2a1a'; c.beginPath(); c.arc(P[0], P[1], 9, 0, 7); c.fill(); c.restore(); } },
      cast: [{ C: C.G, at, fs, view: 'front', facing: 1, keys: [[0, 'calm'], [tc, 'smile']], sp: '', L: A.hand(t, [[0, chest(at, fs, -40)], [.6, chest(at, fs, -40)], [1, null]]), R: A.hand(t, [[0, chest(at, fs, 30)], [.6, chest(at, fs, 30)], [1, null]]) }] }); },
  '6|with a giant plan.': x => { const { ctx, t } = x, tp = W_(x, 'plan', EV(x, 0, .58)), up = E.outBack(u01(t, tp - .1, .4));   // ВСТАВКА экраны студии: чертёж рисуется линиями; на «plan» на центральном экране встаёт «IDM 2.0»
    const v = V(x, { cx: 960, cy: 360, k: 1.6 }, .2), dr = clamp(t / .9);
    const blue = (q, w, h) => { q.fillStyle = '#0a2a6a'; q.fillRect(0, 0, w, h); q.strokeStyle = 'rgba(160,210,255,.35)'; q.lineWidth = 2; for (let i = 0; i < 12; i++) { q.beginPath(); q.moveTo(w * i / 12, 0); q.lineTo(w * i / 12, h); q.stroke(); }
      for (let j = 0; j < 6; j++) { q.beginPath(); q.moveTo(0, h * j / 6); q.lineTo(w, h * j / 6); q.stroke(); } q.strokeStyle = 'rgba(220,240,255,.8)'; q.lineWidth = 4; q.strokeRect(w * .15, h * .3, w * .7 * dr, h * .45); };
    const scr = (q, w, h) => { blue(q, w, h); if (up > 0) { q.save(); q.translate(w / 2, lerp(h * 1.1, h * .52, up)); txt(q, 'IDM 2.0', 0, 0, h * .32, { col: '#f4f8ff', glow: 'rgba(120,180,255,1)', ls: .04 }); q.restore(); } };
    stage(x, IDM.L, v, { back: c => { IDM.plane(c, v, 'screenL', blue); IDM.plane(c, v, 'screenR', blue); IDM.plane(c, v, 'screen', scr); }, over: c => idmTableFix(c, v, scr) }); },
  '6|GELSINGER: We will build chips for everyone.': x => { const { ctx, t } = x, te = W_(x, 'everyone', EV(x, 0, 1.46)), op = E.outBack(u01(t, te - .2, .35));   // СРЕДНИЙ Гелсингер к камере: на «everyone» разводит руки, на экранах «FOR EVERYONE» (happy)
    const v = V(x, { cx: 860, cy: 470, k: 2.0 }, .15), at = [740, 712], fs = IDM.fsAt(712);
    // ревью 1: «FOR EVERYONE» по центру видимой части экрана и меньше (не упирается в край), «IDM 2.0» под ней (верх экрана срезан кадром)
    const scr = (q, w, h) => { q.fillStyle = '#0a2a6a'; q.fillRect(0, 0, w, h); txt(q, 'IDM 2.0', w * .5, h * .68, h * .1, { col: '#cfe2ff' });
        if (op > 0) { q.globalAlpha = clamp(op); txt(q, 'FOR EVERYONE', w * .5, h * .46, h * .14, { col: '#ffffff', glow: 'rgba(120,180,255,1)', max: w * .8 }); q.globalAlpha = 1; } };
    stage(x, IDM.L, v, { back: c => IDM.plane(c, v, 'screen', scr), over: c => idmTableFix(c, v, scr),
      cast: [{ C: C.G, at, fs, view: 'front', facing: 1, keys: [[0, 'smile'], [te, 'happy']], look: [0, 0],
        L: { k: 1, to: [lerp(at[0] - 60 * fs, at[0] - 230 * fs, op), lerp(at[1] - 500 * fs, at[1] - 660 * fs, op)] }, R: { k: 1, to: [lerp(at[0] + 60 * fs, at[0] + 230 * fs, op), lerp(at[1] - 500 * fs, at[1] - 660 * fs, op)] } }] }); },
  '6|Even for our rivals.': x => { const { ctx, t } = x, tr = W_(x, 'rivals', EV(x, 0, .8)), on = u01(t, tr - .05, .25);   // КРУПНО Гелсингер: на «rivals» показывает на боковой экран — там «RIVALS TOO» (smile)
    const v = V(x, { cx: 640, cy: 440, k: 2.4 }, .12), at = [760, 712], fs = IDM.fsAt(712);
    stage(x, IDM.L, v, { back: c => IDM.plane(c, v, 'screenL', (q, w, h) => { q.fillStyle = '#0a2a6a'; q.fillRect(0, 0, w, h); if (on > 0) { q.globalAlpha = on; txt(q, 'RIVALS', w / 2, h * .4, h * .17, { col: '#fff', glow: 'rgba(255,140,120,1)' }); txt(q, 'TOO', w / 2, h * .62, h * .17, { col: '#ffd0c0', glow: 'rgba(255,140,120,1)' }); q.globalAlpha = 1; } }),
      cast: [{ C: C.G, at, fs, view: 'threeQuarter', facing: -1, keys: [[0, 'smile'], [tr + .1, 'smug']], look: [-.3, 0], L: A.hand(t, [[0, null], [tr - .25, null], [tr + .05, [at[0] - 200 * fs, at[1] - 640 * fs]]]) }] }); },
  '6|Intel would become a factory for hire,': x => { const { ctx, t } = x, th = W_(x, 'hire', EV(x, 0, 1.42)), on = u01(t, th - .1, .4);   // ОБЩИЙ ворота фабрики: продавец Intel зазывает; на «hire» над воротами загорается вывеска «FOUNDRY — FOR HIRE»
    const v = V(x, { cx: 960, cy: 500, k: 1.3 }, .3), at = [960, 860], fs = FAB.fsAt(860), op = E.outBack(u01(t, th - .2, .35));
    stage(x, FAB.L, v, { over: c => sign(c, S(v, [1000, 330]), 560 * v.k, 'FOUNDRY — FOR HIRE', { on, h: .17, hang: 60 * v.k }),
      cast: [{ C: C.IR, at, fs, view: 'front', facing: 1, keys: [[0, 'smile'], [th, 'happy']], sp: '', L: { k: 1, to: [lerp(at[0] - 70 * fs, at[0] - 240 * fs, op), lerp(at[1] - 480 * fs, at[1] - 600 * fs, op)] },
        R: { k: 1, to: [lerp(at[0] + 70 * fs, at[0] + 240 * fs, op), lerp(at[1] - 480 * fs, at[1] - 600 * fs, op)] } }] }); },
  '6|Twenty billion for new fabs in Arizona.': x => { const { ctx, t } = x;   // ОБЩИЙ стройка в Аризоне (проезд): кран опускает на тросе транспарант «$20 BILLION»; подпись «ARIZONA» — ядро
    const v = V(x, { cx: 960, cy: 400, k: 1.4 }, .45), dn = E.outCubic(u01(t, 0, .7)), sw = .06 * Math.sin(t * 2.4);
    stage(x, SITE.L, v, { over: c => { const hook = S(v, [1040, 246]); const len = lerp(20, 120, dn) * v.k; c.save(); c.translate(hook[0], hook[1]); c.rotate(sw); c.strokeStyle = '#2a2a30'; c.lineWidth = 3; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, len); c.stroke(); c.restore();
      const P = [hook[0] + Math.sin(sw) * -len, hook[1] + len]; hangTag(c, P, 300 * v.k, [['$20 BILLION', .15, '#1e5a2a']], { len: 20 * v.k, h: .3, sw, paper: '#f4ecd2' });
      for (let i = 0; i < 6; i++) { const u = (t * .7 + hash01(i)) % 1, Pd = S(v, [300 + 1300 * hash01(i + 3), 690 - 40 * u]); c.fillStyle = `rgba(230,190,140,${.35 * (1 - u)})`; c.beginPath(); c.arc(Pd[0], Pd[1], (20 + 50 * u) * v.k * .6, 0, 7); c.fill(); } } }); },
  '6|In total, Intel said it planned to invest': x => { const { ctx, t } = x, tp = W_(x, 'planned', EV(x, 0, 1.2)), up = E.inOutCubic(u01(t, tp - .5, .6));   // ВСТАВКА кран: на «planned» кран поднимает на тросе табличку «PLAN»
    const v = V(x, { cx: 1500, cy: 340, k: 2.6 }, .12), hk = S(v, [1545, lerp(380, 320, up)]), sw = .05 * Math.sin(t * 3);
    stage(x, SITE.L, v, { over: c => { const top = S(v, [1545, 300]); c.save(); c.strokeStyle = '#2a2a30'; c.lineWidth = 4; c.beginPath(); c.moveTo(top[0], top[1]); c.lineTo(hk[0], hk[1] + lerp(260, 40, up)); c.stroke(); c.restore();
      hangTag(c, [hk[0], hk[1] + lerp(260, 40, up)], 380, [['PLAN', .22, '#1e3a8a']], { len: 50, h: .4, sw, paper: '#f2d24a' }); A.track(c, 'plan', [hk[0], hk[1] + lerp(260, 40, up) + 80], up > 0 && up < 1 ? 'air' : 'lying'); } }); },
  '6|Washington loved it.': x => { const { ctx, t } = x, tl = W_(x, 'loved', EV(x, 0, .36));   // ОБЩИЙ президиум Конгресса: на «loved» конгрессмены за кафедрой встают и аплодируют
    const v = V(x, { cx: 965, cy: 430, k: 2.2 }, .2), up = E.outCubic(u01(t, tl - .1, .3)), mem = [[C.K0, 770, 1], [C.K1, 960, 1], [C.K2, 1160, -1]];
    stage(x, CNG.L, v, { cast: mem.map(([Cc, X, f], i) => { const at = [X, lerp(645, 605, up)], fs = .34; /* ревью 1: с первого кадра плечи над столом */ return { C: Cc, at, fs, view: 'threeQuarter', facing: f, keys: [[0, 'smile'], [tl, 'happy']], sp: '', ...clap(at, fs, t + i * .3, up, i) }; }),
      over: c => fgPoly(c, CNG.L, v, [[40, 488], [1880, 488], [1880, 900], [40, 900]]) }); },
  '6|Investors loved it.': x => { const { ctx, t } = x, tl = W_(x, 'loved', EV(x, 0, .38));   // СРЕДНИЙ трейдеры у табло: на «loved» табло зеленеет «INTC ▲», трейдеры вскидывают руки (happy)
    // ревью 1: не тот же кадр, что #148/#210 — ниже и ближе, табло крупно над головами, трейдеры ближе друг к другу; радость — руки вверх-в стороны (V) и кулаки качаются
    //   (паника в #148 — кисти у висков); конфетти
    const v = V(x, { cx: 985, cy: 500, k: 1.65 }, .2), P1 = [865, 985], P2 = [1110, 985], f = TRD.fsAt(985), up = E.outBack(u01(t, tl - .05, .3)), gr = t >= tl;
    const arms = (at, ph) => { const lift = up * (1 - .22 * Math.abs(Math.sin((t - tl) * 10 + ph)) * clamp((t - tl) / .2)), dx = lerp(70, 205, up) * f, y = lerp(at[1] - 430 * f, at[1] - 720 * f, lift);
      return { L: { k: 1, to: [at[0] - dx, y] }, R: { k: 1, to: [at[0] + dx, y] } }; };
    stage(x, TRD.L, v, { back: c => ticker(c, S(v, [985, 330]), 560 * v.k, 120 * v.k, gr ? 'INTC ▲' : 'INTC', gr ? { col: '#5dff7a', glow: 'rgba(40,220,90,.9)', rgb: '80,255,120' } : {}),
      cast: [{ C: C.T2, at: P1, fs: f, view: 'threeQuarter', facing: 1, keys: [[0, 'neutral'], [tl, 'happy']], look: [.2, -.7], ...arms(P1, 0) }, { C: C.T1, at: P2, fs: f, view: 'threeQuarter', facing: -1, keys: [[0, 'neutral'], [tl + .05, 'happy']], look: [-.2, -.7], ...arms(P2, 1.4) }],
      over: c => { if (!gr) return; for (let i = 0; i < 36; i++) { const u = t - tl, X = hash01(i) * W + Math.sin(u * 3 + i) * 30, Y = -40 - hash01(i + 40) * 380 + u * (360 + 260 * hash01(i + 80)); if (Y < -20 || Y > H) continue;
        c.save(); c.translate(X, Y); c.rotate(u * 6 * (hash01(i + 7) - .5) + i); c.fillStyle = ['#5dff7a', '#ffd36a', '#ffffff', '#6ab0ff'][i % 4]; c.fillRect(-9, -5, 18, 10); c.restore(); } } }); },
  '6|For a moment, it looked like the king was back on …': x => { const { ctx, t } = x, tt = W_(x, 'throne', EV(x, 1, 2.08));   // ОБЩИЙ Гелсингер садится в кресло CEO; на «throne» на голову опускается корона (happy)
    const v = V(x, { cx: 970, cy: 460, k: 2.0 }, .2), sit = E.inOutCubic(u01(t, .05, .45)), cd = E.outBounce ? E.outBounce(u01(t, tt - .16, .45)) : E.outCubic(u01(t, tt - .16, .45));   // ревью 1: садится из стойки; первое касание короны — на «throne»
    stage(x, CEO.L, v, { cast: [{ C: C.G, ...CEO.L.seat('desk'), view: 'front', facing: 1, pose: { legs: [], dy: -190 * (1 - sit) }, keys: [[0, 'smile'], [tt, 'happy']], sp: '', look: [0, -.2 * cd] }],
      over: (c, r) => { const o = r[0]; if (!o) return; const top = [o.head[0], o.head[1] - 120 * o.s], P = [top[0], lerp(-140, top[1], cd)]; if (t > tt - .2) { crown(c, P, 150 * o.s, 0); if (cd >= 1) glowSpot(c, P[0], P[1] - 40 * o.s, 160 * o.s, '255,214,110', .35); }
        A.track(c, 'crown', P, cd > 0 && cd < 1 ? 'air' : 'placed'); } }); },
  '6|But a factory for hire needs one thing.': x => { const { ctx, t } = x, th = W_(x, 'hire', EV(x, 0, .84));   // ОБЩИЙ пустой цех в полутьме: вывеска «FOR HIRE» качается на цепях. BUT-акцент — камера ядра
    const v = V(x, { cx: 1000, cy: 420, k: 1.6 }, .2), sw = .09 * Math.sin(t * 2.6) + (t > th ? .05 * Math.sin((t - th) * 9) * Math.exp(-(t - th) * 2) : 0);
    stage(x, FAB.L, v, { back: c => { dim(c, .45); for (let i = 0; i < 14; i++) { const u = (t * .12 + hash01(i)) % 1, P = [W * hash01(i + 4), H * (1 - u)]; c.fillStyle = `rgba(255,236,190,${.35 * Math.sin(u * Math.PI)})`; c.beginPath(); c.arc(P[0], P[1], 2.5, 0, 7); c.fill(); } },
      over: c => sign(c, S(v, [1000, 330]), 440 * v.k, 'FOR HIRE', { on: 1, h: .2, hang: 70 * v.k, swing: sw, glow: .6 }) }); },
  '6|And customers were nervous.': x => { const { ctx, t } = x;   // СРЕДНИЙ клиентка у столика прижимает папку к груди (worried)
    const v = V(x, { cx: 820, cy: 520, k: 1.8 }, .15), at = CU_AT, fs = BRD.fsAt(at[1]), sq = .5 + .5 * Math.sin(t * 5);
    stage(x, BRD.L, v, { items: [{ y: 880, draw: c => pitchTable(c, v) }],
      // ревью 2 Н12: «штанга» (кисти на уровне плеч, локти в стороны) -> папка ниже, у груди-живота: кисти на боковых кромках папки, руки почти прямые, локти вниз
      cast: [{ C: C.CU, at, fs, view: 'threeQuarter', facing: 1, keys: [[0, 'worried']], look: [.4, .2 + .05 * sq], sp: '', L: { k: 1, to: [at[0] + (-84 + 3 * sq) * fs, at[1] - HUG_Y * fs] }, heldL: A.held(folderSide('SECRET DESIGN', 1), { abs: -Math.PI / 2, id: 'folder' }),
        R: { k: 1, to: [at[0] + (-84 + 3 * sq + FW - 20) * fs * Math.cos(-.1), at[1] - HUG_Y * fs + (FW - 20) * fs * Math.sin(-.1)] } }] }); },
  '6|Would you hand your secret designs to the company …': x => { const { ctx, t } = x, th = W_(x, 'hand', EV(x, 0, .26)), tc = W_(x, 'competes', EV(x, 1, 2.32));   // ВСТАВКА столик: на «hand» рука клиентки кладёт папку «SECRET DESIGN»; на «competes» с другой стороны тянется рука с бейджем «INTEL»
    const v = V(x, { cx: 1000, cy: 560, k: 2.6 }, .12), F = S(v, [960, TOP[1] - 4]), down = t >= th + .1;
    const cuH = A.hand(t, [[0, [F[0] - 60, F[1] - 220]], [th + .1, [F[0] - 40, F[1] - 10]], [th + .4, [F[0] - 40, F[1] - 10]], [th + .9, [380, F[1] + 420]]]).to;
    const inH = A.hand(t, [[0, [1880, F[1] + 60]], [tc - .35, [1880, F[1] + 60]], [tc + .15, [F[0] + 190, F[1] - 30]]]).to;
    stage(x, BRD.L, v, { items: [{ y: 880, draw: c => { pitchTable(c, v); if (down) folderOn(c, v, 960);
      if (t < th + .9) A.insertArm(c, { C: C.CU, sh: [260, 1120], hand: cuH, k: 4.6, side: -1, grip: down ? 'open' : 'fist', held: down ? null : A.held(folderProp('SECRET DESIGN'), { abs: -.1, id: 'folder', scale: .37 }) });
      if (t > tc - .4) { const r = A.insertArm(c, { C: C.IR, sh: [1750, 1095], hand: inH, k: 4.6, side: 1, grip: 'open' }); const B = [lerp(r.elbow[0], r.hand[0], .7), lerp(r.elbow[1], r.hand[1], .7) + 34];
        c.save(); c.translate(B[0], B[1]); c.rotate(.1); c.scale(1.35, 1.35); c.fillStyle = '#f2f2ee'; c.strokeStyle = INK; c.lineWidth = 3; c.fillRect(-48, -30, 96, 60); c.strokeRect(-48, -30, 96, 60); c.fillStyle = '#0068b5'; c.fillRect(-48, -30, 96, 18); txt(c, 'INTEL', 0, 10, 26, { col: '#0068b5' }); c.restore(); }
      A.track(c, 'folder', down ? F : cuH, down ? 'lying' : 'held'); } }] }); },
  "6|CUSTOMER: So you'll make my chip…": x => { const { ctx, t } = x;   // КРУПНО клиентка двигает папку по столику к продавцу (question -> surprised)
    const v = V(x, { cx: 860, cy: 470, k: 2.3 }, .12), at = CU_AT, fs = BRD.fsAt(at[1]), X = lerp(880, 915, E.inOutCubic(u01(t, .15, .6)));
    stage(x, BRD.L, v, { items: [{ y: 880, draw: c => { pitchTable(c, v); folderOn(c, v, X); A.track(c, 'folder', S(v, [X, TOP[1]]), 'lying'); } }],
      cast: [{ C: C.CU, at, fs, view: 'threeQuarter', facing: 1, keys: [[0, 'question'], [W_(x, 'chip', .75) + .32, 'worried']], look: [.5, .1], R: A.hand(t, [[0, null], [.15, [880 - 30, TOP[1] - 8]], [.75, [915 - 30, TOP[1] - 8]], [1.2, null]]) }] }); },   // ревью 1: в паузе рот закрыт
  '6|INTEL: Yes!': x => { const { ctx, t } = x;   // СРЕДНИЙ продавец Intel тянется к папке (happy)
    const v = V(x, { cx: 1140, cy: 480, k: 2.2 }, .1), at = IR_AT, fs = BRD.fsAt(at[1]);
    stage(x, BRD.L, v, { items: [{ y: 880, draw: c => { pitchTable(c, v); folderOn(c, v, 915); } }],
      cast: [{ C: C.IR, at, fs, view: 'threeQuarter', facing: -1, keys: [[0, 'happy']], look: [-.5, .2], pose: { lean: -.05 }, L: A.hand(t, [[0, null], [.35, [1085, TOP[1] - 30]]]) }] }); },
  '6|CUSTOMER: …and also sell a chip against it?': x => { const { ctx, t } = x, tp = .95;   // КРУПНО клиентка щурится и забирает папку к груди (annoyed)
    const v = V(x, { cx: 860, cy: 470, k: 2.3 }, .12), at = CU_AT, fs = BRD.fsAt(at[1]), got = t >= tp;
    // ревью 1: подозрение без улыбки (annoyed, без прищура-«лукавства»); папку забирает и прижимает к груди двумя руками
    const cR = [at[0] + 76 * fs, at[1] - HUG_Y * fs], hk = A.hand(t, [[0, null], [tp, [915 - 30 + 70, TOP[1] - 8]], [tp + .5, cR]]), dxL = (FW - 20) * fs;
    stage(x, BRD.L, v, { items: [{ y: 880, draw: c => { pitchTable(c, v); if (!got) folderOn(c, v, 915); } }],
      // ревью 2: на «chip» рот «D» с прищуром читался ухмылкой -> подозрение: annoyed (веки), рот без улыбки: в речи «o»/flat, в паузе frown
      cast: [{ C: C.CU, at, fs, view: 'threeQuarter', facing: 1, keys: [[0, 'surprised'], [.4, 'annoyed']], look: [.5, 0], mouth: t > .4 ? (k => k >= 1 ? 'o' : k > 0 ? 'flat' : 'frown')(talkK('CUSTOMER')) : undefined, R: hk, heldR: got ? A.held(folderSide('SECRET DESIGN', -1), { abs: -Math.PI / 2, id: 'folder' }) : null,
        L: A.hand(t, [[0, null], [tp + .35, null], [tp + .6, [cR[0] - dxL, cR[1]]]]) }] });
    A.track(ctx, 'folder', S(v, [915, TOP[1]]), got ? 'gone' : 'lying'); },
  '6|INTEL: …Yes.': x => { const { ctx, t } = x;   // СРЕДНИЙ продавец Intel: улыбка застывает, рука медленно опускается (worried); папки на столике уже нет
    const v = V(x, { cx: 1140, cy: 480, k: 2.2 }, .1), at = IR_AT, fs = BRD.fsAt(at[1]);
    stage(x, BRD.L, v, { items: [{ y: 880, draw: c => pitchTable(c, v) }],
      cast: [{ C: C.IR, at, fs, view: 'threeQuarter', facing: -1, keys: [[0, 'smile'], [.3, 'worried']], look: [-.4, .1], L: A.hand(t, [[0, [1085, TOP[1] - 30]], [.9, null]]) }] }); },
  '6|Fifteen thousand people.': x => { const { ctx, t } = x, tt = W_(x, 'thousand', EV(x, 1, .476));   // ОБЩИЙ коридор: сотрудники с коробками на плече уходят к двери; на «thousand» ярлык «15,000»
    const v = V(x, { cx: 960, cy: 560, k: 1.3 }, .3), crew = [[C.SA, [520, 1060], [800, 780]], [C.SB, [1240, 1000], [1060, 740]], [C.SC, [870, 940], [930, 700]], [C.SF, [1500, 1080], [1180, 800]]];
    stage(x, COR.L, v, { cast: crew.map(([Cc, a, b], i) => { const wk = A.walk(t, { C: Cc, path: [a, b], t0: -.4 + i * .1, t1: x.d + 1.2, fs: COR.fsAt, view: 'back', facing: b[0] >= a[0] ? 1 : -1 }), f = wk.fs, sd = i % 2 ? -1 : 1;
        // ревью 1: коробка перед собой двумя руками (рисуется ДО героя — со спины её закрывает тело, видны края и кисти на них), а не у головы
        return { C: Cc, at: wk.at, fs: f, view: 'back', facing: wk.facing, pose: wk.pose, keys: [[0, 'sad']], sp: '', L: { k: 1, to: [wk.at[0] - 128 * f, wk.at[1] - 455 * f] }, R: { k: 1, to: [wk.at[0] + 128 * f, wk.at[1] - 455 * f] },
          before: c => box(c, S(v, [wk.at[0] - 8 * f, wk.at[1] - 380 * f]), 270 * f * v.k, 150 * f * v.k, '', { col: '#c09058' }) }; }),
      over: c => label(c, [W / 2, 160], 420, '15,000', t - tt, { h: .3, fz: .62 }) }); },
  '6|Its worst day in fifty years.': x => { const { ctx, t } = x, tw = W_(x, 'worst', EV(x, 0, .18)), tf = W_(x, 'fifty', EV(x, 1, .92));   // ОБЩИЙ биржа: на «worst» табло красное «INTC ▼», трейдеры роняют головы; на «fifty» ярлык «WORST DAY IN 50 YEARS»
    // ревью 1: не тот же кадр, что #148/#196 — общий план зала, трейдеры в другой расстановке; горе — поникли (не кисти у головы, как паника в #148)
    const v = V(x, { cx: 960, cy: 545, k: 1.08 }, .3), red = t >= tw, f = TRD.fsAt(930), f2 = TRD.fsAt(895), dn = E.inOutCubic(u01(t, tw, .5));
    stage(x, TRD.L, v, { back: c => ticker(c, S(v, [985, 330]), 560 * v.k, 120 * v.k, red ? 'INTC ▼' : 'INTC', red ? { col: '#ff4a3a', glow: 'rgba(255,40,20,.9)', rgb: '255,60,40', on: Math.sin(t * 16) > -.4 ? 1 : .6 } : {}),
      cast: [{ C: C.T2, at: [700, 930], fs: f, view: 'threeQuarter', facing: 1, keys: [[0, 'worried'], [tw, 'sad']], look: [.2, -.3 + .9 * dn], pose: { lean: .07 * dn, dy: 16 * dn } },
        { C: C.T1, at: [1290, 895], fs: f2, view: 'threeQuarter', facing: -1, keys: [[0, 'worried'], [tw + .1, 'shock']], look: [-.4, -.5], R: { k: dn, to: [1290 - 30 * f2, 895 - 600 * f2] } }],
      over: c => label(c, [W / 2, H - 150], 760, 'WORST DAY IN 50 YEARS', t - tf, { h: .15, paper: '#c8202a', ink: '#fff', fz: .6 }) }); },
  '6|Its replacement?': x => { const { ctx, t } = x, tr = W_(x, 'replacement', EV(x, 0, .16));   // ВСТАВКА табло Dow: на «replacement» мигает «DOW: ?»
    const v = V(x, { cx: 985, cy: 330, k: 2.2 }, .15), bl = t >= tr ? (Math.floor((t - tr) * 6) % 2 ? .55 : 1) : 1;
    stage(x, TRD.L, v, { blur: 3, back: c => ticker(c, S(v, [985, 330]), 560 * v.k, 120 * v.k, t >= tr ? 'DOW: ?' : 'DOW: —', { on: bl, col: '#ffbf3a' }) }); },
  '6|In December, Gelsinger is out.': x => { const { ctx, t } = x, to = W_(x, 'out', EV(x, 1, 1.46));   // ОБЩИЙ пресс-центр: пустое кресло, табличка «PAT GELSINGER» на столе; на «out» рука сверху снимает табличку; подпись даты — ядро
    const v = V(x, { cx: 960, cy: 470, k: 2.2 }, .2), NP = S(v, [960, 548]), lift = t > to;
    // ревью 1 (блокер): плечо вставки выше кисти на всём пути (сверху справа за кадром), кисть приходит и уходит по линии руки — локоть не провисает через кадр;
    //   табличку уносит вверх-вправо за край за 0.6 с (видно, куда ушла)
    const SH = [NP[0] + 420, NP[1] - 82 - 889], dir = [420 / 983, -889 / 983], G0 = [NP[0], NP[1] - 82], along = d => [G0[0] + dir[0] * d, G0[1] + dir[1] * d];
    const hk = A.hand(t, [[0, along(830)], [to - .45, along(830)], [to, G0], [to + .1, G0], [to + .85, along(820)]]).to;
    const P = lift ? [hk[0], hk[1] + 82] : NP, gone = t > to + .85;
    stage(x, PRS.L, v, { items: [{ y: 900, draw: c => { if (!gone) plaqueTxt(c, P, 300, 'PAT GELSINGER', lift ? (hk[0] - NP[0]) * .0008 : 0);
      if (t > to - .5 && !gone) A.insertArm(c, { C: C.SF, sh: SH, hand: hk, k: 4.5, side: 1, grip: 'fist' }); A.track(c, 'nameplate', P, gone ? 'gone' : lift ? 'held' : 'lying'); } }] }); },
};
// табличка-домик (крупно): P — низ по центру (экран), w; a — наклон
function plaqueTxt(c, P, w, s, a = 0) { const h = w * .26; c.save(); c.translate(P[0], P[1]); c.rotate(a); c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.ellipse(0, 0, w * .55, h * .14, 0, 0, 7); c.fill();
  c.beginPath(); c.moveTo(-w / 2, 0); c.lineTo(-w / 2 + h * .12, -h); c.lineTo(w / 2 - h * .12, -h); c.lineTo(w / 2, 0); c.closePath(); c.fillStyle = '#efe6cf'; c.fill(); c.lineWidth = 3; c.strokeStyle = INK; c.stroke();
  c.fillStyle = '#0068b5'; c.fillRect(-w / 2 + h * .1, -h * .14, w - h * .2, h * .08); txt(c, s, 0, -h * .56, h * .42, { col: INK, max: w * .88 }); c.restore(); }

export const OVER = {};
const ALL = /^(?!lower:)/;
export const SKIP_PROPS = Object.fromEntries(Object.keys(SHOTS).map(k => [k, ALL]));
