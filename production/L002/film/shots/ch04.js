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
import { docShot, phoneShot, mapShot } from '../props_A.js';
import { finger, caption, ots, split, bust, makeLoc, scene as sceneA } from '../staging/kitA.js';
import prisonPlate from '../../assets/bg_prison_tv_room.png';
import * as A from '../act.js';
import * as BH from '../staging/bahamas.js';
import * as CT from '../staging/court.js';
import * as PZ from '../staging/prison.js';
import * as NQ from '../staging/nasdaq.js';
import * as CI from '../staging/colossus_int.js';

const C = { CUST: customer(), CLK: clerkFtx(), CLKB: clerkFtxBare(), SBF: sbf(), SBFP: sbfPrison(), AS: assistant(), INM: inmate(), BUY: buyer(), LAW: lawyer(), JUDGE: judge() };
// мягкий толчок камеры (ворота мерцания / qa.py glitch): ядро даёт толчок 9·sin(55u) — на 30 к/с это дрожь через кадр (кадр-сирота, пила яркости);
// здесь — один плавный толчок той же длительности (0.25 с) на тех же временах: событие плана (s.ev) и посадка вип-пана (whip.t + 0.35)
const softSh = (x, extra = []) => { const s = x.s, ts = [...(s.ev || []).map(e => e.t), ...extra];
  if (s.whip && s.whip.t + .35 < s.dur - .15) ts.push(s.whip.t + .35);
  return ts.reduce((a, t0) => { const u = x.t - t0; return a + (u > 0 && u < .25 ? 10 * Math.sin(Math.PI * u / .25) * (1 - u / .25) : 0); }, 0); };
const whipV = (x, va, vb, tw) => lerpView(camView(va, { ...x.cam, dx: 0 }, .2, .4), camView(vb, { ...x.cam, dx: 0 }, .2, .4), clamp(whipU(x.t, tw)));
// ---------- L13 (ревью 1) ----------
// Бэнкман-Фрид утонул в мешке: ноги скрыты (мешок их закрывает), ноутбук на коленях в двух кистях (ноутбук перед телом, кисти поверх краёв);
//   oneHand — ноутбук держит одна левая (правая свободна: большой палец), thumb 0..1 — кулак с поднятым большим пальцем
const sbfC = (o = {}, t = 0) => { const [x, y] = BH.CFG.sbf, typ = Math.sin(t * 15) * 3; const { oneHand, thumb, ...rest } = o;
  return { C: C.SBF, at: BH.CFG.sbf, pin: 'seat', stance: 'sitR', view: 'threeQuarter', facing: 1, sp: 'SBF', keys: [[0, 'smile']], look: [.3, .2], y: 1100, pose: { legs: [] },
    L: { k: 1, to: [x + 70, y - 95] }, R: { k: 1, to: [x + 145, y - 100 + typ] },
    after: (c, out) => { const a = out.hl, b = oneHand ? [out.hl[0] + 75 * out.s * .8, out.hl[1] - 4 * out.s] : out.hr, m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
      PA.laptop(c, m[0] + 6 * out.s, m[1] + 6 * out.s, 190 * out.s, -.06, null, true); c.fillStyle = '#141014'; for (const P of oneHand ? [a] : [a, b]) { c.beginPath(); c.arc(P[0], P[1], 12 * out.s, 0, Math.PI * 2); c.fill(); }
      A.track(c, 'laptop', m, 'held');
      if (oneHand && thumb > .05) { const P = out.hr, s = out.s; c.save(); c.translate(P[0], P[1]); c.fillStyle = '#141014'; c.lineCap = 'round';   // ревью 3 (#153): кулак (4 согнутых пальца — костяшки) + толстый большой палец вверх
        c.beginPath(); c.roundRect(-17 * s, -12 * s, 34 * s, 30 * s, 9 * s); c.fill();
        for (let i = 0; i < 4; i++) { c.beginPath(); c.ellipse(17 * s, (-7 + i * 7.5) * s, 6 * s, 4.2 * s, 0, 0, Math.PI * 2); c.fill(); }
        c.strokeStyle = 'rgba(255,214,150,.45)'; c.lineWidth = 1.6 * s; for (let i = 1; i < 4; i++) { c.beginPath(); c.moveTo(8 * s, (-10.5 + i * 7.5) * s); c.lineTo(20 * s, (-10.5 + i * 7.5) * s); c.stroke(); }
        c.strokeStyle = '#141014'; c.lineWidth = 11 * s; c.beginPath(); c.moveTo(-8 * s, -8 * s); c.lineTo(-9 * s, (-10 - 26 * thumb) * s); c.stroke(); c.restore(); } }, ...rest }; };
// ассистент стоит за столиком; hug 0..1 — прижимает папку FTX к груди (обе кисти на краях папки)
const asC = (o = {}) => { const [x, y] = BH.CFG.assistant, f = BH.CFG.assistantFs, h = o.hug || 0; const { hug, ...rest } = o;
  return { C: C.AS, at: BH.CFG.assistant, fs: f, view: 'threeQuarter', facing: -1, sp: 'ASSISTANT', keys: [[0, 'neutral']], look: [-.6, .1], y: 1000,
    L: { k: 1, to: [x - 62, lerp(y - 280, y - 350, h)] }, R: { k: 1, to: [x + 50, lerp(y - 276, y - 346, h)] },
    after: (c, out) => { const m = [(out.hl[0] + out.hr[0]) / 2, (out.hl[1] + out.hr[1]) / 2]; PA.folder(c, m[0], m[1] - 20 * out.s, 150 * out.s, 'FTX', .04 - .06 * h, '#3a6aa8');
      c.fillStyle = '#141014'; for (const P of [out.hl, out.hr]) { c.beginPath(); c.arc(P[0], P[1], 12 * out.s, 0, Math.PI * 2); c.fill(); } A.track(c, 'folder', m, 'held'); }, ...rest }; };
// окно на левом верхнем мониторе: AI LAB — FUNDING ROUND; курсор (постоянного размера) плавно идёт к INVEST за ~0.8 с и нажимает её ровно на «lab»
function investWin(x, w, h, t, tl) { x.fillStyle = '#1a2a40'; x.fillRect(0, 0, w, h); x.fillStyle = '#e8eef6'; x.fillRect(w * .06, h * .08, w * .88, h * .84); x.fillStyle = '#2a3a5a'; x.fillRect(w * .06, h * .08, w * .88, h * .16);
  x.font = `800 ${Math.round(h * .09)}px Bahnschrift, sans-serif`; x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('AI LAB — FUNDING ROUND', w / 2, h * .16, w * .84);
  x.fillStyle = '#556'; x.font = `600 ${Math.round(h * .07)}px Bahnschrift, sans-serif`; x.fillText('Series B · safety research', w / 2, h * .36, w * .8);
  const pr = t >= tl && t < tl + .12, done = t >= tl + .12; x.fillStyle = done ? '#1f8a4c' : pr ? '#16633a' : '#27ae60'; x.beginPath(); x.roundRect(w * .28 + (pr ? w * .01 : 0), h * .52 + (pr ? h * .01 : 0), w * .44 - (pr ? w * .02 : 0), h * .2 - (pr ? h * .02 : 0), h * .04); x.fill();
  x.fillStyle = '#fff'; x.font = `900 ${Math.round(h * .1)}px Bahnschrift, sans-serif`; x.fillText(done ? 'INVESTED ✓' : 'INVEST', w / 2, h * .62, w * .4);
  const u = E.inOutSine(clamp((t - tl + .85) / .8)), cx = lerp(w * .86, w * .52, u), cy = lerp(h * .9, h * .64, u), cs = h * .14;
  x.fillStyle = '#fff'; x.strokeStyle = '#111'; x.lineWidth = 2; x.beginPath(); x.moveTo(cx, cy); x.lineTo(cx, cy + cs); x.lineTo(cx + cs * .3, cy + cs * .72); x.lineTo(cx + cs * .62, cy + cs * .86); x.closePath(); x.fill(); x.stroke(); }
// мониторы краха: зелёный график; u — время от краха этого монитора: линия обрывается вниз и краснеет, затем экран гаснет (в рамке экрана — act.quad)
const MONQ = BH.CFG.MONS.map(([x0, y0, x1, y1]) => [[x0 + 3, y0 + 4], [x1 - 3, y0 + 4], [x1 - 3, y1 - 4], [x0 + 3, y1 - 4]]);   // ревью 2 (#158): по всей площади экрана — без синих полос плейта
function crashScreen(q, w, h, u, i) { const off = clamp((u - .45) / .2), red = clamp(u / .2), fall = clamp(u / .3);   // гаснут все шесть до конца плана q.fillStyle = '#0c1620'; q.fillRect(0, 0, w, h);
  q.strokeStyle = 'rgba(255,255,255,.08)'; q.lineWidth = 1; for (let k = 1; k < 4; k++) { q.beginPath(); q.moveTo(0, h * k / 4); q.lineTo(w, h * k / 4); q.stroke(); }
  q.lineWidth = h * .04; q.strokeStyle = red > 0 ? `rgb(${Math.round(lerp(93, 230, red))},${Math.round(lerp(240, 60, red))},${Math.round(lerp(138, 50, red))})` : '#5df08a'; q.beginPath();
  for (let j = 0; j <= 24; j++) { const p = j / 24, base = h * (.8 - .55 * p - .06 * Math.sin(p * 9 + i)), y = p > .7 ? lerp(base, h * (.95 + (p - .7) * .3), E.inCubic(fall)) : base; j ? q.lineTo(w * (.05 + .9 * p), y) : q.moveTo(w * .05, y); } q.stroke();
  if (off > 0) { q.fillStyle = `rgba(4,4,6,${off})`; q.fillRect(0, 0, w, h); } }
// нотки музыки ожидания: крупные, контрастные, плывут из гарнитуры вправо-вверх
function bigNotes(c, x, y, u) { if (u < 0) return; c.save(); c.font = "900 64px 'Segoe UI Symbol', 'Arial Unicode MS', sans-serif"; c.textAlign = 'center'; c.textBaseline = 'middle';
  for (let i = 0; i < 5; i++) { const q = (u * .7 + i / 5) % 1; c.globalAlpha = Math.sin(Math.PI * q); c.fillStyle = '#ffe9a8'; c.strokeStyle = '#141014'; c.lineWidth = 6; const P = [x - 60 - q * 260 + 30 * Math.sin(q * 8 + i), y - q * 300];
    c.strokeText(i % 2 ? '♪' : '♫', P[0], P[1]); c.fillText(i % 2 ? '♪' : '♫', P[0], P[1]); } c.restore(); }
// ---------- L12 ----------
const judgeC = (o = {}) => ({ C: C.JUDGE, at: CT.CFG.judge, fs: CT.CFG.judgeFs, pin: 'seat', stance: 'sitR', view: 'threeQuarter', facing: 1, keys: [[0, 'stone']], look: [.3, .3], y: 700, ...o });
// ревью 2 (#164): молоток был без руки (кисть за скамьёй), «удар» вставал вертикально (угол считался по +x, а молоток рисуется по −y), молотков было два.
// Теперь: кисть над верхом скамьи (y 438), молоток рисуется по −y — угол a: голова в направлении (sin a, −cos a); ручка+голова ≈ 190 ед. = 61 px плейта;
// нарисованный на плейте молоток с подставкой (858–1000 × 395–439) закрыт стеной с того же x на 46 px выше — молоток в кадре один, подставка — своя у кисти.
const BLOCK = [1162, 431];   // верх своей подставки на скамье справа от судьи
function gavelSwing(t, ts) { const hand = [1108, 405], up = 1.05, hit = Math.atan2(BLOCK[0] - hand[0], -(BLOCK[1] - hand[1]));
  const a = t < ts - .3 ? up : t < ts - .12 ? lerp(up, .5, E.inOutSine((t - ts + .3) / .18)) : t < ts ? lerp(.5, hit, E.inCubic((t - ts + .12) / .12)) : lerp(hit, lerp(hit, up, .35), E.outCubic(clamp((t - ts - .06) / .4)));   // замах назад и резкий удар
  return { hand, a, hit: t > ts ? t - ts : -1 }; }
function plateGavelOff(c, v) { const a = CT.L.A(); if (!a) return; const P = toS(v, [0, 0]); c.save(); c.translate(P[0], P[1]); c.scale(v.k, v.k); c.drawImage(a.plate, 858, 349, 142, 46, 858, 395, 142, 46); c.restore(); }
function soundBlock(c, v, sq = 0) { const P = toS(v, BLOCK), s = v.k; c.save(); c.translate(P[0], P[1]); c.fillStyle = '#5a3a20'; c.strokeStyle = '#141014'; c.lineWidth = 1.6 * s;
  c.beginPath(); c.ellipse(0, 4 * s, 22 * s, 4 * s, 0, 0, 7); c.fill(); c.stroke(); c.beginPath(); c.roundRect(-20 * s, (sq * 1.5) * s, 40 * s, (7 - sq * 1.5) * s, 2 * s); c.fill(); c.stroke(); c.restore(); }
// ревью 2 (#167 -> #169 -> #170): один конверт одного размера по одной линии: в #167 рука юриста кладёт его на стол секретаря (плавно ложится плашмя,
//   без роста и переворота), в #169 покупатель и юрист стоят у этого стола, на «leave» ладонь юриста пододвигает конверт по столешнице к покупателю,
//   в #170 покупатель берёт его со стола и держит. Конверт ~34 см: 40 × 7 px плейта лёжа на столешнице (верх стола y 590–600).
const ENVW = 40, ENVH = 24, ENV0 = [1130, 596], ENV1 = [1098, 596];                 // где лёг (#167) и куда пододвинут (#169)
const envLie = P => [[P[0] - ENVW / 2 + 2, P[1] - 7], [P[0] + ENVW / 2 - 2, P[1] - 7], [P[0] + ENVW / 2 + 2, P[1] + 6], [P[0] - ENVW / 2 - 2, P[1] + 6]];   // ревью 3 (#167): глубже по столешнице — надпись читается
const BUY_AT = [1042, 738], LAW_AT = [1188, 738], DESK_FS = CT.fsAt(738);       // стоят у стола секретаря (столешница на уровне пояса)
// ревью 3 (#169): раскрытая папка A4 (манила, разворот: два листа с текстом), листы перелистываются через корешок; fl — время листания (0 — не листает)
function openFolder(c, m, s, fl) { const w = 92 * s, h = 120 * s, y0 = m[1] - h * .62; c.save(); c.lineJoin = 'round'; c.strokeStyle = '#141014'; c.lineWidth = 2.4 * s;
  c.fillStyle = '#c8a050'; c.beginPath(); c.roundRect(m[0] - w - 6 * s, y0 - 5 * s, 2 * w + 12 * s, h + 10 * s, 4 * s); c.fill(); c.stroke();   // обложка
  const page = (x0, dir, k = 1) => { c.fillStyle = '#f4f0e6'; c.beginPath(); c.moveTo(m[0], y0); c.lineTo(m[0] + dir * w * k, y0 - 4 * s * (1 - k)); c.lineTo(m[0] + dir * w * k, y0 + h - 4 * s * (1 - k)); c.lineTo(m[0], y0 + h); c.closePath(); c.fill(); c.stroke();
    if (Math.abs(k) > .35) { c.fillStyle = 'rgba(40,40,50,.45)'; for (let i = 0; i < 7; i++) { const a = m[0] + dir * w * k * .14, b = m[0] + dir * w * k * (i % 3 === 2 ? .6 : .86); c.fillRect(Math.min(a, b), y0 + h * (.14 + i * .11), Math.abs(b - a), 2.4 * s); } } };
  page(0, -1); page(0, 1); if (fl) { const p = (fl * 1.6) % 1; page(0, 1, Math.cos(p * Math.PI)); }
  c.strokeStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.moveTo(m[0], y0); c.lineTo(m[0], y0 + h); c.stroke(); c.restore(); }
// покупатель листает папку A4 в двух кистях (flip — время: страницы перелистываются); env — без папки (держит конверт)
const buyC = (o = {}) => { const [x, y] = BUY_AT, f = DESK_FS, fl = o.flip; const { flip, env, ...rest } = o;
  return { C: C.BUY, at: BUY_AT, fs: f, view: 'threeQuarter', facing: 1, sp: 'BUYER', keys: [[0, 'smirk']], look: [.3, .7], L: { k: 1, to: [x - 26, y - 118] }, R: { k: 1, to: [x + 46, y - 120] }, y: 738,
    after: (c, out) => { const m = [(out.hl[0] + out.hr[0]) / 2, (out.hl[1] + out.hr[1]) / 2], s = out.s; if (env) return; openFolder(c, m, s, fl);
      c.fillStyle = '#141014'; for (const P of [out.hl, out.hr]) { c.beginPath(); c.arc(P[0], P[1], 12 * s, 0, Math.PI * 2); c.fill(); } A.track(c, 'folder', m, 'held'); }, ...rest }; };
const lawC = (o = {}) => ({ C: C.LAW, at: LAW_AT, fs: DESK_FS, view: 'threeQuarter', facing: -1, sp: 'LAWYER', keys: [[0, 'stone']], look: [-.6, 0], y: 738, ...o });
// конверт ANTHROPIC SHARES: лицевая сторона w×h (для act.quad / held)
function envFace(q, w, h) { q.fillStyle = '#d8b878'; q.fillRect(0, 0, w, h); q.strokeStyle = '#141014'; q.lineWidth = Math.max(2, w * .012); q.strokeRect(0, 0, w, h); q.strokeStyle = 'rgba(0,0,0,.3)'; q.beginPath(); q.moveTo(0, 0); q.lineTo(w / 2, h * .55); q.lineTo(w, 0); q.stroke();
  q.fillStyle = '#141014'; q.font = `900 ${Math.round(h * .17)}px Bahnschrift, sans-serif`; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText('ANTHROPIC', w / 2, h * .66, w * .86); q.fillText('SHARES', w / 2, h * .85, w * .86); }
// конверт лёжа на столешнице в точке P (плейт)
const envOnDesk = (c, v, P) => { A.quad(c, v, envLie(P), 260, 156, (q, w, h) => envFace(q, w, h)); A.track(c, 'envelope', toS(v, P), 'lying'); };
// конверт в кисти: стоймя, тот же размер (ENVW плейта по ширине), P — кисть (экран), k — масштаб плейт->экран
const envHeld = (c, P, k, a = .12) => { c.save(); c.translate(P[0], P[1]); c.rotate(a); c.translate(-ENVW * k / 2, -ENVH * k * .85); envFace(c, ENVW * k, ENVH * k); c.restore(); A.track(c, 'envelope', P, 'held'); };
// ---------- L14 ----------
const SBF_SEAT = [950, 885];   // средний табурет: ТВ справа-вверху — сидит боком к нам, лицом к экрану
// ревью 2 (#175–#179): табурет, на котором сидят, не закрывает тело целиком (тело «висело» над сиденьем) — маска только передней половины сиденья,
//   обода и стойки (сиденье видно под ним, тело стоит на нём); табурет без седока — маской целиком. Точки сняты сеткой по плейту (средний: верх 858,
//   центр сиденья 882, обод 925–945, стойка 912–990, опора 890–1015 × 1035–1075); левый и правый — тот же рисунок со сдвигом.
const seatFront = dx => [[832, 880], [1070, 880], [1070, 925], [1040, 936], [990, 945], [988, 1040], [1015, 1050], [1015, 1078], [890, 1078], [890, 1050], [914, 1040], [912, 945], [862, 936], [832, 925]].map(([x, y]) => [x + dx, y]);
const PLOC = makeLoc(prisonPlate, { ...PZ.CFG, fg: { table: PZ.CFG.fg.table, stoolR: { y: 1200, poly: PZ.CFG.fg.stools.polys[2] }, seatL: { y: 1300, poly: seatFront(-434) }, seatM: { y: 1300, poly: seatFront(0) } } });
const hallS = (ctx, v, t, T, o) => sceneA(ctx, PLOC, v, t, T, o);
const LETTER_Q = [[1010, 712], [1200, 712], [1214, 790], [996, 790]];   // письмо лежит на столе справа от него (столешница y 680–800)
const inmC = (o = {}) => ({ C: C.INM, at: PZ.CFG.inmate, fs: PZ.CFG.fs, pin: 'seat', stance: 'sitR', view: 'side', facing: 1, sp: 'INMATE', keys: [[0, 'neutral']], look: [.6, -.5], light: PZ.CFG.light, warm: PZ.CFG.warm, y: 1150, ...o });
// Бэнкман-Фрид: профиль вправо к ТВ (side + turn — лицо уходит к краю головы, анфас не читается), взгляд вверх-вправо на экран, сидит на табурете (ноги согнуты к ТВ)
const sbfC2 = (o = {}) => ({ C: C.SBFP, at: SBF_SEAT, fs: PZ.CFG.fs, pin: 'seat', stance: 'sitR', view: 'side', facing: 1, turn: .16, sp: 'SBF', keys: [[0, 'stone']], look: [1, -.9], rest: 'flat',
  light: [1, -.6], warm: '#3a9a78', y: 1150, ...o });
// плашка под ним (после вип-пана, один раз, обе строки сразу целиком): u — время от появления
function sbfPlate(ctx, v, u) { if (u < 0) return; const P = toS(v, [SBF_SEAT[0], SBF_SEAT[1] + 60]), a = clamp(u / .15); ctx.save(); ctx.globalAlpha = a; const x0 = Math.min(W - 720, Math.max(60, P[0] - 330)), y0 = Math.min(H - 180, P[1]);
  ctx.fillStyle = 'rgba(8,6,12,.82)'; ctx.fillRect(x0, y0, 660, 130); ctx.fillStyle = '#f2a94e'; ctx.fillRect(x0, y0, 10, 130);
  ctx.font = "bold 52px 'Courier New', monospace"; ctx.fillStyle = '#f1e6cc'; ctx.textBaseline = 'middle'; ctx.fillText('SAM BANKMAN-FRIED', x0 + 30, y0 + 42, 610);
  ctx.font = "italic bold 34px 'Courier New', monospace"; ctx.fillStyle = '#d8c8a8'; ctx.fillText('SERVING 25 YEARS', x0 + 30, y0 + 98, 610); ctx.restore(); }
// экран ТВ по 4 углам стекла (сняты сеткой по плейту; прямоугольник CFG.screen вылезал за наклонную рамку): эфир биржи, refl — тёмное отражение его головы в стекле
const TVQ = [[1231, 214], [1549, 174], [1551, 395], [1235, 411]];
const tvOn = (c, v, t, jump = 0, refl = false) => A.quad(c, v, TVQ, 350, 260, (q, w, h) => { PZ.tvNews(q, w, h, t, jump); if (refl) reflection(q, w, h); });
// свет экрана на коже лица: зелёный тон умножением внутри круга головы (белая кожа зеленеет, черты остаются тёмными), сильнее со стороны ТВ (справа-сверху)
function faceTint(c, r, g, a0 = .14) { if (!r || !r.head) return; const P = r.head, R = 134 * r.s; c.save(); c.beginPath(); c.ellipse(P[0], P[1], R * .97, 126 * r.s * .97, 0, 0, 7); c.clip(); c.globalCompositeOperation = 'multiply';
  const L = c.createRadialGradient(P[0] + R * .9, P[1] - R * .6, R * .1, P[0] + R * .9, P[1] - R * .6, R * 2.3), rgb = `${Math.round(lerp(190, 95, g))},255,${Math.round(lerp(225, 150, g))}`;
  L.addColorStop(0, `rgba(${rgb},${(a0 + .62 * g).toFixed(3)})`); L.addColorStop(1, `rgba(${rgb},${(a0 * .3 + .25 * g).toFixed(3)})`); c.fillStyle = L; c.fillRect(P[0] - R * 1.1, P[1] - R * 1.1, R * 2.2, R * 2.2); c.restore(); }
// свет экрана ТВ на героях (холодный, g 0..1 — зеленеет)
function tvGlow(c, v, g = 0, k = .6) { const P = toS(v, [SBF_SEAT[0] + 40, SBF_SEAT[1] - 470]), rgb = `${Math.round(150 - 70 * g)},255,${Math.round(220 - 110 * g)}`; glowSpot(c, P[0], P[1], 230 * v.k, rgb, .2 * k + .12 * g); }
// сверхкрупно: свет на лице со стороны ТВ (справа-сверху), зеленеет на «watch»; только на лице (не на волосах — они остаются непрозрачными)
function faceGlow(c, v, head, g) { const P = toS(v, [head[0] + 50, head[1] + 45]), rgb = `${Math.round(170 - 100 * g)},255,${Math.round(220 - 120 * g)}`; glowSpot(c, P[0], P[1], 110 * v.k, rgb, .22 + .25 * g); }
// письмо: шапка и первые строки (уже написаны), k — шапка REQUEST FOR PARDON проявилась (дописал)
function letterHead(q, w, h, k) { q.fillStyle = '#f4f0e6'; q.fillRect(0, 0, w, h); q.strokeStyle = 'rgba(0,0,0,.4)'; q.lineWidth = 1.5; q.strokeRect(0, 0, w, h);
  q.font = "700 13px 'Segoe Print', cursive"; q.fillStyle = '#1c2a6a'; q.textAlign = 'left'; q.textBaseline = 'middle'; q.fillText('Dear Mr. President,', 14, 52); q.fillText('I respectfully ask', 14, 82);
  if (k > 0) { q.save(); q.globalAlpha = k; q.font = "900 16px 'Courier New', monospace"; q.fillStyle = '#141014'; q.textAlign = 'center'; q.fillText('REQUEST FOR PARDON', w / 2, 22, w * .9); q.restore(); } }
// отражение в стекле ТВ: тёмный силуэт его головы с кудрями (он сидит лицом к экрану), внутри стекла
function reflection(x, w, h) { x.save(); x.globalAlpha = .3; x.fillStyle = '#04100c'; const cx = w * .3, cy = h * .58; x.beginPath(); x.ellipse(cx, cy, w * .075, h * .13, 0, 0, 7); x.fill();
  for (let i = 0; i < 10; i++) { x.beginPath(); x.arc(cx - w * .08 + i * w * .018, cy - h * .12 + (i % 2) * h * .02, w * .026, 0, 7); x.fill(); } x.beginPath(); x.ellipse(cx, cy + h * .32, w * .13, h * .16, 0, Math.PI, 0); x.fill(); x.restore(); }
// ---------- L16: огни одной стойки погашены, на «machine» загораются ряд за рядом (u — время от слова) ----------
function rackWake(ctx, v, u) { const R = [[392, 250], [560, 262], [560, 780], [392, 800]].map(q => toS(v, q));
  const k = clamp((u + .05) / .5); ctx.save(); ctx.beginPath(); R.forEach((p, i) => (i ? ctx.lineTo(...p) : ctx.moveTo(...p))); ctx.closePath(); ctx.clip();
  ctx.fillStyle = 'rgba(6,10,12,.78)'; ctx.fillRect(0, 0, W, H);
  ctx.restore(); }
// ревью 3 (#181): свои огни — это диоды плейта: затемнение стойки снимается полосами сверху вниз (ряд за рядом), над рядом — короткий зелёный ореол
function rackWake2(ctx, v, u) { const R = [[392, 250], [560, 262], [560, 780], [392, 800]].map(q => toS(v, q)); ctx.save(); ctx.beginPath(); R.forEach((p, i) => (i ? ctx.lineTo(...p) : ctx.moveTo(...p))); ctx.closePath(); ctx.clip();
  for (let i = 0; i < 14; i++) { const on = E.outCubic(clamp((u - i * .04) / .1)), y0 = 250 + i * 39, A0 = toS(v, [392, y0]), A1 = toS(v, [560, y0 + 39]);
    if (on < 1) { ctx.fillStyle = `rgba(6,10,12,${(.78 * (1 - on)).toFixed(3)})`; ctx.fillRect(A0[0], A0[1], A1[0] - A0[0], A1[1] - A0[1] + 1); }
    const fl = on * (1 - clamp((u - i * .04 - .12) / .5)); if (fl > .01) { ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = `rgba(60,200,110,${(.12 * fl).toFixed(3)})`; ctx.fillRect(A0[0], A0[1], A1[0] - A0[0], A1[1] - A0[1]); ctx.restore(); } }
  ctx.restore(); }
// ---------- карта Багам (ревью 1, S8 #157/#159): острова нарисованы, на Нассау — башня биржи FTX; точки-люди стекаются, на «gone» башня рассыпается ----------
const BAHAMAS_IS = [[-78.4, 26.62, .55, .1, -.1], [-77.2, 26.45, .2, .35, .3], [-78.0, 24.6, .3, .5, .2], [-77.36, 24.98, .75, .4, 0], [-76.25, 25.0, .1, .45, -.5], [-75.6, 24.2, .07, .35, -.4], [-75.25, 23.3, .08, .35, -.6], [-76.0, 23.6, .1, .3, -.7], [-73.4, 21.1, .3, .2, 0], [-74.0, 22.5, .12, .15, .3]];
function bahamas(c, P) { c.save(); for (const [lon, lat, rx, ry, a] of BAHAMAS_IS) { const Q = P([lon, lat]), R = P([lon + rx, lat]), S2 = P([lon, lat + ry]); c.save(); c.translate(Q[0], Q[1]); c.rotate(a); c.beginPath(); c.ellipse(0, 0, Math.max(5, R[0] - Q[0]), Math.max(4, Q[1] - S2[1]), 0, 0, Math.PI * 2);
  c.fillStyle = '#8c7448'; c.fill(); c.lineWidth = 3; c.strokeStyle = '#141014'; c.stroke(); c.restore(); } c.restore(); }
function ftxTower(c, B, k = 1, crumble = 0) { if (k <= 0) return; c.save(); c.translate(B[0], B[1]); const h = 120 * k;
  if (crumble > 0) {   // ревью 3 (#159): башня распадается на куски (падают с разлётом и вращением), облако пыли расползается и оседает
    for (let i = 0; i < 22; i++) { const r = Math.sin(i * 91.7) * .5 + .5, hy = (i % 11) / 11, dx = (i % 2 ? 1 : -1) * (6 + 34 * r) * crumble, fall = Math.min(h * (1 - hy), (crumble * 1.6) ** 2 * 160);
      const y = -h * (1 - hy) + fall, sz = 7 + 6 * r; c.save(); c.translate((i % 4 - 1.5) * 10 + dx, Math.min(0, y)); c.rotate(crumble * (3 + 4 * r) * (i % 2 ? 1 : -1)); c.globalAlpha = 1 - clamp((crumble - .75) / .25);
      c.fillStyle = i % 3 ? '#2a3a5a' : '#ffd27a'; c.strokeStyle = '#141014'; c.lineWidth = 2; c.fillRect(-sz / 2, -sz / 2, sz, sz); c.strokeRect(-sz / 2, -sz / 2, sz, sz); c.restore(); }
    for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2, R = 18 + 70 * E.outCubic(crumble) * (.6 + .4 * Math.sin(i * 3.1)), up = 60 * Math.sin(Math.PI * Math.min(1, crumble * 1.3)) * (.5 + .5 * Math.cos(i));
      c.fillStyle = `rgba(206,196,176,${(.55 * Math.sin(Math.PI * Math.min(1, crumble * 1.15))).toFixed(3)})`; c.beginPath(); c.arc(Math.cos(a) * R, -10 - up * .6 + Math.sin(a) * R * .25, 16 + 18 * crumble, 0, Math.PI * 2); c.fill(); } }
  const hh = h * (1 - crumble); if (hh > 2) { c.fillStyle = '#2a3a5a'; c.strokeStyle = '#141014'; c.lineWidth = 3; c.beginPath(); c.rect(-22, -hh, 44, hh); c.fill(); c.stroke(); c.fillStyle = '#ffd27a'; for (let y = 10; y < hh - 8; y += 16) for (const x of [-14, 4]) c.fillRect(x, -hh + y, 8, 7);
    if (crumble < .3) { c.fillStyle = '#0e1626'; c.beginPath(); c.roundRect(-36, -hh - 34, 72, 30, 6); c.fill(); c.stroke(); c.fillStyle = '#5fb7ff'; c.font = "900 22px Bahnschrift, sans-serif"; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('FTX', 0, -hh - 19); } }
  c.restore(); }
const FROM = [[-90, 38], [-80, 40], [-97, 31.5], [-84, 34], [-86, 41], [-77, 39.5]];
// ревью 3 (#157/#159): точки рождаются в городах на суше и идут по суше: город -> север Флориды -> Майами -> короткий прыжок на Нассау
const VIA = [[-82.6, 30.2], [-81.3, 27.6], [-80.3, 25.9]];
const polyAt = (pts, e) => { const L = []; let tot = 0; for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); L.push(l); tot += l; }
  let d = e * tot, i = 0; while (i < L.length - 1 && d > L[i]) d -= L[i++]; const u = L[i] ? Math.min(1, d / L[i]) : 0; return [lerp(pts[i][0], pts[i + 1][0], u), lerp(pts[i][1], pts[i + 1][1], u)]; };
// ревью 2 (#157): точки-люди не возникают разом по всей карте — каждая рождается в своём городе (по одной, с разбросом) и за ~1.2 с видимо
//   течёт по дуге к башне, где гаснет («влилась»); у башни растёт ореол — сколько уже пришло. gone — #159: всё гаснет.
function flowDots(c, P, u, gone = 0) { if (u <= 0) return; const B = P([-77.35, 25.05]); let arrived = 0;
  for (let n = 0; n < 90; n++) { const st = n * .045, q = (u - st) / 1.2; if (q < 0) break; if (q >= 1) { arrived++; continue; }
    const f = FROM[(n * 5) % FROM.length], jx = Math.sin(n * 12.9898) * .8, jy = Math.cos(n * 7.233) * .6, e = q * q * (3 - 2 * q);
    const [X, Y] = P(polyAt([[f[0] + jx, f[1] + jy], ...VIA, [-77.35, 25.05]], e)), a = Math.min(1, q * 6) * (1 - gone) * (q > .9 ? (1 - q) * 10 : 1);
    c.fillStyle = `rgba(240,226,180,${(.92 * a).toFixed(3)})`; c.beginPath(); c.arc(X, Y, 6, 0, Math.PI * 2); c.fill(); }
  const k = Math.min(1, arrived / 40) * (1 - gone); if (k > 0) { c.save(); const g = c.createRadialGradient(B[0], B[1] - 50, 4, B[0], B[1] - 50, 70 + 50 * k); g.addColorStop(0, `rgba(255,236,170,${(.55 * k).toFixed(3)})`); g.addColorStop(1, 'rgba(255,236,170,0)'); c.fillStyle = g; c.fillRect(B[0] - 130, B[1] - 180, 260, 260); c.restore(); } }
export const SHOTS = {
  '4|FTX was a crypto exchange': x => { const { ctx, t } = x, tm = W_(x, 'millions', 2);   // КАРТА: острова Багам к востоку от Флориды, на Нассау — башня биржи FTX; на «millions» к башне со всей Америки стекаются точки-люди; подпись BAHAMAS целиком в кадре
    mapShot(ctx, t, { view: { c: [-82, 31], span: 34 }, push: [-79, 28, 1.08, 4], labels: [{ text: 'BAHAMAS', at: [-73.6, 26.2], size: 30 }], draw: (c, P) => { bahamas(c, P); flowDots(c, P, t - tm); ftxTower(c, P([-77.35, 25.05]), E.outBack(clamp(t / .4))); } }); },
  '4|Billions of dollars belonging': x => { const { ctx, t } = x, tg = W_(x, 'gone', 2);   // КАРТА: башня FTX на Нассау; на «gone» рассыпается в пыль, точки-деньги гаснут
    mapShot(ctx, t, { view: { c: [-82, 31], span: 34 }, push: [-77.35, 25.6, 1.15, 2.6], labels: [{ text: 'BAHAMAS', at: [-73.6, 26.2], size: 30 }], draw: (c, P) => { bahamas(c, P); flowDots(c, P, t + 3, clamp((t - tg) / .4)); ftxTower(c, P([-77.35, 25.05]), 1, E.outCubic(clamp((t - tg) / .7))); } }); },

  // ===== шаблоны «телефон» (ревью 1, S8): телефон в руке клиента, палец жмёт WITHDRAW =====
  '4|CUSTOMER: Can I withdraw?': x => { const { ctx, t } = x, tw = W_(x, 'withdraw', .6);   // ПРИЛОЖЕНИЕ БИРЖИ в руке клиента: на «withdraw» палец другой руки жмёт WITHDRAW — крутится колесо загрузки
    phoneShot(ctx, t, { screen: ftxScreen(t, tw), press: { at: tw, u: .5, v: .86, grip: 'pointF', hk: .62 } }); },   // ревью 3 (#160): кисть с вытянутым указательным
  '4|CUSTOMER: For how long?': x => { const { ctx, t } = x;   // ПРИЛОЖЕНИЕ БИРЖИ: колесо всё крутится; большой палец нетерпеливо постукивает по краю
    phoneShot(ctx, t, { screen: ftxScreen(t, -5) }); },

  // ===== шаблоны-документы (ревью 1, S8) =====
  '4|To pay customers back': x => { const { ctx, t } = x, ts = W_(x, 'sold', 2.94);   // ПОСТАНОВЛЕНИЕ СУДА О БАНКРОТСТВЕ: читаемый текст; на «sold» на полях от руки — опись (ANTHROPIC SHARES …)
    docShot(ctx, t, { head: 'court', org: 'U.S. BANKRUPTCY COURT', title: 'ORDER', size: 42, lines: ['IN RE: FTX TRADING LTD.', 'Debtors may sell', 'assets to repay', 'customers.'], hl: { line: 1, at: ts }, margin: { text: 'ANTHROPIC\nSHARES', at: ts + .95, dur: .72 } }); },
  '4|In 2024, it went for': x => { const { ctx, t } = x, t4 = W_(x, '2024', .12), tb = W_(x, 'billion', 3.02);   // ОПИСЬ: на «2024» штамп SOLD — 2024 целиком на листе; на «billion» крупно вырастает ~$1.3 BILLION
    docShot(ctx, t, { head: 'contract', title: 'SCHEDULE OF ASSETS', size: 46, lines: ['ANTHROPIC SHARES', '', ''], stamp: 'SOLD — 2024', stampAt: Math.max(.75, t4), stampX: .6, stampY: .72, stampScale: .8, stampArm: true, big: { text: '~$1.3 BILLION', at: tb, line: 2, col: '#1c1a20', size: 92 } }); },
  '4|An appeals court upheld': x => { const { ctx, t } = x, tu = W_(x, 'upheld', .78);   // РЕШЕНИЕ АПЕЛЛЯЦИИ: заголовок суда и строка дела; на «upheld» штамп AFFIRMED — JUNE 2026 целиком на листе
    docShot(ctx, t, { head: 'court', org: 'U.S. COURT OF APPEALS', title: 'OPINION', size: 44, lines: ['UNITED STATES', 'v. BANKMAN-FRIED', '', 'Conviction:'], stamp: 'AFFIRMED', stampAt: Math.max(.75, tu), stampX: .55, stampY: .6, stampScale: .85, stampArm: true, margin: { text: 'JUNE 2026', at: Math.max(.75, tu) + .35, dur: .5, y: 840 } }); },

  // ===== L13 Багамы 2022 (ревью 1: Бэнкман-Фрид утонул в мешке — ноги скрыты мешком, ноутбук на коленях в двух руках; ассистент в комнате до общего плана) =====
  '4|Go back to April 2022.': x => { const { ctx, t, T, cam, solo } = x, v = camView(BH.views.wide, cam, .25, .35);   // ОБЩИЙ офис: тёплый день, море за окном; Бэнкман-Фрид в мешке с ноутбуком на коленях (подпись BAHAMAS · APRIL 2022 — ядро)
    ctx.save(); shake(ctx, cam);
    BH.office(ctx, v, t, T, { solo, cast: [sbfC({ keys: [[0, 'smile']], look: [.4, .7] }, t)] });
    ctx.restore(); },
  '4|A young crypto billionaire named': x => { const { ctx, t, T, cam, solo } = x, v = camView({ cx: 470, cy: 535, k: 1.7 }, cam, .2, .4);   // ревью 2 (#150): герой в центре кадра (рывок ядра на «Bankman-Fried» не срезает голову), ноутбук выше плашки нижней трети. СРЕДНИЙ Бэнкман-Фрид в мешке: футболка, ноутбук; за ним стена из шести мониторов (подпись SAM BANKMAN-FRIED — ядро)
    ctx.save(); shake(ctx, cam);
    BH.office(ctx, v, t, T, { solo, blur: 3, cast: [sbfC({ keys: [[0, 'smile']], look: [.3, .6] }, t)] });
    ctx.restore(); },
  '4|leads a funding round': x => { const { ctx, t, T, cam, solo, s } = x, v = camView(BH.views.mon0, cam, .1, .4), tl = W_(x, 'lab', s.snap ?? 2.46);   // ВСТАВКА монитор: курсор плавно идёт к кнопке INVEST (размер постоянный) и на «lab» нажимает её
    if (solo) return; ctx.save(); shake(ctx, cam);
    BH.office(ctx, v, t, T, { back: c => BH.mon0(c, v, (q, w, h) => investWin(q, w, h, t, tl)) });
    ctx.restore(); },
  '4|SBF: AI safety.': x => { const { ctx, t, T, cam, solo, s } = x, tw = s.whip?.t ?? 2.29, tc = W_(x, 'cause', EV(x, 0, 1.54)), to = W_(x, 'off', tw + 1);   // КРУПНО Бэнкман-Фрид: на «cause» большой палец вверх (кулак ближней руки) -> вип-пан на ASSISTANT: на «off» прижимает папку к груди
    const v = whipV(x, { cx: 470, cy: 520, k: 2.2 }, { cx: 930, cy: 440, k: 2.3 }, tw), [sx, sy] = BH.CFG.sbf;   // ревью 2 (#153): после вип-пана запас над головой ассистента
    const th = A.hand(t, [[tc - .35, null], [tc, [sx + 110, sy - 250]]]), cl = E.inOutCubic(clamp((t - to + .3) / .35));
    ctx.save(); shake(ctx, cam);
    BH.office(ctx, v, t, T, { solo, blur: 3, cast: [sbfC({ keys: [[0, 'talk'], [tc, 'smile']], look: [.6, -.1], oneHand: true, R: th.k > .01 ? th : null, thumb: th.k }, t), whipU(t, tw) > .25 && asC({ keys: [[0, 'neutral'], [tw, 'worried']], hug: cl })] });   // ревью 3 (#153): ассистент до вип-пана не торчит у правого края
    ctx.restore(); },
  '4|SBF: Everything pays off.': x => { const { ctx, t, T, cam, solo, s } = x, tw = s.whip?.t ?? 1.31;   // СРЕДНИЙ Бэнкман-Фрид -> вип-пан к ассистенту на «Everything?» (у левого края — плечо и ноутбук Бэнкман-Фрида)
    const v = whipV(x, { cx: 400, cy: 470, k: 2.7 }, { cx: 920, cy: 440, k: 2.1 }, tw);   // ревью 2 (#154): начало — крупно SBF (не тот же кадр, что конец #153), после вип-пана — чистый план ассистента (SBF целиком вне кадра)
    ctx.save(); shake(ctx, cam);
    BH.office(ctx, v, t, T, { solo, blur: 3, cast: [sbfC({ keys: [[0, 'talk'], [tw, 'smile']], look: [.6, -.1] }, t), asC({ keys: [[0, 'neutral'], [tw, 'question']], hug: 1 })] });
    ctx.restore(); },
  '4|SBF: Eventually.': x => { const { ctx, t, T, cam, solo, s } = x, v = camView(BH.views.wide, cam, .2, .35), te = W_(x, 'Eventually', EV(x, 0, 0)), tv = A.turn(t, te + .3, { view: 'threeQuarter', facing: 1 }, { view: 'side', facing: 1 }, 6 / 30);   // ОБЩИЙ: «Eventually» — и отворачивается к мониторам; все графики зелёные; ассистент у столика с папкой
    ctx.save(); shake(ctx, cam);
    BH.office(ctx, v, t, T, { solo, back: c => BH.monitors(c, v, 'g', clamp((t - te - .3) / .5) * 6), cast: [sbfC({ ...tv, turn: tv.view === 'side' && t > te + .3 + 6 / 30 ? .3 * E.inOutCubic(clamp((t - te - .5) / .2)) : tv.turn, keys: [[0, 'smug']], look: tv.view === 'side' ? [1, -.4] : [.2, -.1], mouth: t < te + .3 ? (Math.floor(t * 12) % 2 ? 'O' : 'open') : undefined }, t), asC({ keys: [[0, 'worried']], hug: 1, look: [-.7, .1] })] });
    ctx.restore(); },
  '4|Seven months later, it collapsed.': x => { const { ctx, t, T, cam, solo, s } = x, v = camView(BH.views.mons, cam, .2, .4), tc = W_(x, 'collapsed', s.snap ?? 1.3);   // ОБЩИЙ мониторы: на «collapsed» линии графиков обрываются вниз и краснеют, экраны гаснут по одному (всё — в рамке каждого экрана)
    if (solo) return; ctx.save(); shake(ctx, cam);
    BH.office(ctx, v, t, T, { back: c => MONQ.forEach((Q, i) => A.quad(c, v, Q, 200, 120, (q, w, h) => crashScreen(q, w, h, t - tc - i * .06, i))) });
    ctx.restore(); },
  // ===== сплиты клиент / оператор FTX: реплика CLERK звучит дважды — ключи «#1», «#2» (keys.js) =====
  '4|CLERK: Please hold.#1': x => { const { ctx, t, T, cam, solo, s } = x, th = W_(x, 'hold', EV(x, 1, .28));   // СПЛИТ: слева клиент с телефоном у уха — встревожен; справа оператор FTX в гарнитуре; на «hold» из гарнитуры плывут крупные нотки
    split(ctx, [c => custPane(c, x), c => { if (!solo) BH.office(c, { cx: 1300, cy: 480, k: 1.6 }, t, T, { blur: 6 }); const r = bust(c, t, T, { C: C.CLK, sp: 'CLERK', headY: 420, view: 'threeQuarter', facing: -1, keys: [[0, 'calm']], look: [-.3, .2], light: BH.CFG.light });
      if (!solo) bigNotes(c, r.head[0] - 200, r.head[1] + 60, t - th); }]); },
  '4|CLERK: Please hold.#2': x => { const { ctx, t, T, cam, solo, s } = x, th = W_(x, 'hold', EV(x, 0, .28));   // СПЛИТ: на «hold» оператор снимает гарнитуру (рука по дуге к голове, гарнитура в кисти) и уходит из окна шагами
    const dsh = softSh(x) - (cam.sh || 0); ctx.save(); ctx.translate(dsh, dsh * .5);   // ядро уже сдвинуло сплит на cam.sh (дрожь толчка, пила 3.1/с) — заменяем плавным толчком
    split(ctx, [c => custPane(c, x), c => { if (!solo) BH.office(c, { cx: 1300, cy: 480, k: 1.6 }, t, T, { blur: 6 }); const fs = 1.4, Y = 420 + 712 * fs;
      const wk = A.walk(t, { C: C.CLK, path: [[W / 2, Y], [W / 2 + 760, Y]], t0: th + .42, t1: Math.max(th + 1.0, x.d - .02), fs, view: 'side', facing: 1 }), tv0 = A.turn(t, th + .35, { view: 'threeQuarter', facing: -1 }, { view: 'side', facing: 1 }), tv = tv0.view === 'front' ? { view: 'threeQuarter', facing: 1, turn: 0 } : tv0;   // поворот без фаса: фас этой причёски на 1 кадр клал прядь поперёк лица (мелькание) -> 3/4 влево, 3/4 вправо, профиль
      const off = t >= th, hk = A.hand(t, [[th - .35, null], [th - .02, [-.0, 0]], [th + .3, [0, 0]], [th + .55, null]]);
      const HEAD = [-125, -760], DOWN = [60, -420], fig = hk.k > 0 && t < th + .3 ? (t < th - .02 ? HEAD : [lerp(HEAD[0], DOWN[0], E.inOutCubic(clamp((t - th) / .3))), lerp(HEAD[1], DOWN[1], E.inOutCubic(clamp((t - th) / .3)))].map((q, j) => q + (j ? 0 : -110 * Math.sin(Math.PI * clamp((t - th) / .3))))) : DOWN;   // ревью 3 (#163): гарнитура в кисти с первого кадра снятия, кисть идёт по дуге (вбок от лица) 9 кадров
      person(c, { cx: W / 2, cy: H / 2, k: 1 }, t, T, { C: off ? C.CLKB : C.CLK, at: wk.at, fs, sp: 'CLERK', ...tv, pose: { ...wk.pose, dy: (wk.pose?.dy || 0) - (wk.moving ? 14 * Math.abs(Math.sin((t - th - .42) * Math.PI * 3.2)) : 0) },   /* ревью 3 (#163): ноги за низом окна — шаг читается покачиванием корпуса */ swing: wk.swing, keys: [[0, 'calm'], [th, 'annoyed']], look: [-.3, .2], light: BH.CFG.light,
        L: t < th - .35 ? null : { k: t > th + .3 ? 1 : hk.k, fig }, heldL: off ? A.held((q) => headsetProp(q, [0, 0], .5), { abs: Math.PI / 2, id: 'headset' }) : null }); }]); ctx.restore(); },
  // ===== L12 суд =====
  '4|He was convicted of fraud and': x => { const { ctx, t, T, cam, solo, s } = x, v = camView({ cx: 1110, cy: 430, k: 3.0 }, cam, .2, .4), tc = W_(x, 'convicted', EV(x, 0, .16)), st = gavelSwing(t, tc + .05);   // СРЕДНИЙ судья за скамьёй: молоток в кисти над скамьёй; на «convicted» замах и удар головой по подставке, отскок
    ctx.save(); ctx.translate(0, st.hit > 0 ? 6 * Math.exp(-st.hit * 12) * Math.sin(st.hit * 80) : 0); shake(ctx, cam);
    CT.court(ctx, v, t, T, { solo, back: c => plateGavelOff(c, v), cast: [judgeC({ keys: [[0, 'stone'], [tc, 'annoyed']], look: [.5, .5], R: { k: 1, to: st.hand }, heldR: A.held((q) => PA.gavel(q, 0, 0, 1, 0), { abs: st.a, id: 'gavel' }) })],
      items: [{ y: 731, draw: c => soundBlock(c, v, st.hit >= 0 && st.hit < .1 ? 1 : 0) }] });
    if (!solo && st.hit >= 0 && st.hit < .25) { const P = toS(v, BLOCK); glowSpot(ctx, P[0], P[1] - 4 * v.k, 40 * v.k, '255,240,200', .5 * (1 - st.hit / .25)); }
    ctx.restore(); },
  '4|Including that slice of Anthropic.': x => { const { ctx, t, T, cam, solo, s } = x, v = camView({ cx: 1130, cy: 560, k: 4.0 }, cam, .1, .35), ta = W_(x, 'Anthropic', s.snap ?? 1.16);   // ВСТАВКА стол секретаря: рука юриста (через плечо) несёт конверт и на «Anthropic» кладёт его плашмя на столешницу (8 кадров: стоймя -> лёжа, размер тот же), рука уходит
    if (solo) return; const L0 = envLie(ENV0).map(q => toS(v, q)), mid = toS(v, ENV0), k = v.k, lay = E.inOutCubic(clamp((t - ta + .27) / .27));
    const up = [[mid[0] - ENVW * k / 2, mid[1] - ENVH * k - 10], [mid[0] + ENVW * k / 2, mid[1] - ENVH * k - 10], [mid[0] + ENVW * k / 2, mid[1] - 10], [mid[0] - ENVW * k / 2, mid[1] - 10]];   // стоймя над местом
    const Q = t < ta - .27 ? null : up.map((p, i) => [lerp(p[0], L0[i][0], lay), lerp(p[1], L0[i][1], lay)]);
    const hk = A.hand(t, [[0, [mid[0] + 700, mid[1] - 60]], [ta - .3, [mid[0] + 10, mid[1] - 18]], [ta, [mid[0] + 6, mid[1] - 2]], [ta + .2, [mid[0] + 6, mid[1] - 2]], [ta + .65, [mid[0] + 460, mid[1] + 140]], [ta + .95, [W + 420, H + 520]]]);   // ревью 3 (#167): рука уходит за правый нижний край
    ctx.save(); shake(ctx, cam);
    CT.court(ctx, v, t, T, {});
    if (Q) { if (lay < 1) A.quad(ctx, null, Q, 260, 156, (q, w, h) => envFace(q, w, h)); else envOnDesk(ctx, v, ENV0); }
    A.insertArm(ctx, { C: C.LAW, sh: [W - 40, 1180], hand: hk.to, k: 4.8, grip: t > ta + .05 ? 'open' : 'fist', cuff: '#f4f2ee', held: Q ? null : (c, P) => envHeld(c, [P[0], P[1] + 8], k) });   // ревью 2: рука юриста из-за правого края (рукав с манжетой) достаёт до стола; затылок-«пятно» убран
    ctx.restore(); },
  '4|BUYER: One point three?': x => { const { ctx, t, T, cam, solo, s } = x, tw = s.whip?.t ?? 1.29, t3 = W_(x, 'three', EV(x, 1, .54)), tl = W_(x, 'leave', tw + .6);   // СРЕДНИЙ покупатель у стола листает папку; на «three» поднимает глаза -> вип-пан на LAWYER (покупатель — плечом у края): на «leave» ладонь юриста пододвигает конверт по столешнице к покупателю
    const v = whipV(x, { cx: 1000, cy: 560, k: 3.6 }, { cx: 1180, cy: 585, k: 4.6 }, tw), HIP = [LAW_AT[0] - 22, LAW_AT[1] - 84], sl = E.inOutCubic(clamp((t - tl) / .45)), EP = [lerp(ENV0[0], ENV1[0], sl), ENV0[1]];
    const hk = A.hand(t, [[0, HIP], [tl - .45, HIP], [tl - .2, [ENV0[0] + 16, ENV0[1] + 22]], [tl, [ENV0[0] + 4, ENV0[1] - 3]], [tl + .45, [ENV1[0] + 4, ENV1[1] - 3]], [tl + .8, [ENV1[0] + 4, ENV1[1] - 3]], [tl + 1, [ENV1[0] + 20, ENV1[1] + 24]], [tl + 1.25, HIP]]);   // ладонь от бедра к конверту и обратно (без дуги через голову)
    ctx.save(); shake(ctx, cam);
    CT.court(ctx, v, t, T, { solo, blur: 3, items: [{ y: 735, draw: c => envOnDesk(c, v, EP) }], cast: [buyC({ look: t > t3 ? [.7, -.1] : [.3, .8], flip: t < t3 ? t : 0 }),
      lawC({ keys: [[0, 'stone'], [tw, 'calm']], look: t > tl - .4 ? [-.6, .7] : [-.6, 0], L: hk })] });
    ctx.restore(); },
  '4|BUYER: Will he mind?': x => { const { ctx, t, T, cam, solo, s } = x, tw = s.whip?.t ?? 1.13, tp = W_(x, 'prison', EV(x, 0, 1.47));   // КРУПНО покупатель берёт конверт со стола (кисть приходит, конверт в кисти) «Will he mind?» -> вип-пан на общий: юрист на «prison» кивает и показывает на пустую скамью подсудимых слева
    const v = whipV(x, { cx: 1050, cy: 560, k: 3.6 }, { cx: 760, cy: 610, k: 1.85 }, tw), [bx, by] = BUY_AT;   // ревью 3 (#170): средний — юрист и покупатель крупнее, пустая скамья подсудимых слева в кадре
    const pk = A.pick(t, { t0: .35, at: [ENV1[0] - 2, ENV1[1] - 3], come: .3, then: [[.75, [bx + 30, by - 150]]] });
    const pt = A.hand(t, [[tp - .3, null], [tp + .05, [LAW_AT[0] - 84, LAW_AT[1] - 180]]]), nod = gauss(t, tp + .15, .15) + gauss(t, tp + .5, .15);   // ревью 3 (#170): рука вытянута к скамье, два кивка
    ctx.save(); shake(ctx, cam);
    CT.court(ctx, v, t, T, { solo, items: [{ y: 735, draw: c => { if (!pk.inHand) envOnDesk(c, v, ENV1); } }],
      cast: [buyC({ keys: [[0, 'question']], look: t < .7 ? [.5, .8] : [.6, 0], env: true, L: { k: 0 }, R: pk, heldR: pk.inHand ? (c, P) => envHeld(c, P, v.k, -.15) : null }),
        lawC({ keys: [[0, 'stone'], [tp, 'calm']], tilt: -.2 * nod, turn: t > tp ? -.25 : 0, look: t > tp ? [-1, .1] : [-.6, 0], L: pt, heldL: pt.k > .3 ? (c, P, sc) => finger(c, P, sc, Math.PI * 1.08, 1) : null })] });
    if (!solo && t > tp) { const P = toS(v, CT.CFG.defense); ctx.save(); ctx.globalAlpha = .5 * clamp((t - tp) / .3); glowSpot(ctx, P[0], P[1] - 40 * v.k, 160 * v.k, '255,240,210', .3); ctx.restore(); }
    ctx.restore(); },
  // ===== L01 биржа (локация ведущего) =====
  '4|So what are those same shares': x => { const { ctx, t, T, cam, solo, s } = x, v = camView(NQ.views.wide, cam, .25, .35), td = W_(x, 'today', s.snap ?? 1.56);   // ОБЩИЙ конфетти: на «today» на видеостене над сценой (ЗА героями) загорается ANT
    const k = E.outCubic(clamp((t - td) / .25));
    ctx.save(); shake(ctx, cam);
    NQ.stage(ctx, v, t, T, { solo, confetti: false });
    if (!solo && k > 0) { const P = toS(v, [960, 372]); ctx.save(); ctx.globalAlpha = k;   /* ревью 3 (#172): ANT на табло (тёмная плашка на видеостене), целиком в кадре, над головами */
      ctx.fillStyle = 'rgba(6,14,30,.88)'; ctx.strokeStyle = '#9fd0ff'; ctx.lineWidth = 3 * v.k; ctx.beginPath(); ctx.roundRect(P[0] - 150 * v.k, P[1] - 40 * v.k, 300 * v.k, 80 * v.k, 8 * v.k); ctx.fill(); ctx.stroke();
      ctx.font = `900 ${Math.round(64 * v.k)}px Bahnschrift, 'Arial Black', sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.shadowColor = '#9fd0ff'; ctx.shadowBlur = 40 * v.k; ctx.fillStyle = '#f2f8ff'; ctx.fillText('ANT', P[0], P[1]); ctx.restore(); glowSpot(ctx, P[0], P[1], 500 * v.k, '160,210,255', .35 * k * (1 - .5 * clamp(t - td))); }
    const r = [person(ctx, v, t, T, { C: NQ.CAST.N, at: NQ.CFG.daniela, fs: NQ.CFG.fs, sp: 'DANIELA', light: NQ.CFG.light, warm: NQ.CFG.warm, shadow: true, keys: [[0, 'smile']], look: [.4, -.5] }),
      person(ctx, v, t, T, { C: NQ.CAST.D, at: NQ.CFG.dario, fs: NQ.CFG.fs, sp: 'DARIO', light: NQ.CFG.light, warm: NQ.CFG.warm, shadow: true, keys: [[0, 'smile']], look: [-.2, -.4] })];
    if (!solo) NQ.confetti(ctx, t, v, { size: 1.2, dens: 1.1, avoid: r.map(q => [q.head[0], q.head[1], 190 * q.s]) });
    ctx.restore(); },
  // ===== L14 тюрьма (ревью 1, S15): Бэнкман-Фрид на среднем табурете боком к нам, лицом к ТВ (в профиль вправо-вверх), свет экрана на лице; плашка — под ним, после вип-пана =====
  "4|INMATE: Hey. Didn't you own that?": x => { const { ctx, t, T, cam, solo, s } = x, tw = s.whip?.t ?? 2.23, th = W_(x, 'that', EV(x, 1, 1.56));   // ОБЩИЙ комната с ТВ: оба на табуретах смотрят эфир; на «that» заключённый показывает на экран -> вип-пан на SBF (профиль к ТВ, не отводит глаз); ОДНА плашка — после вип-пана (плашку ядра прячет SKIP_PROPS «lower:»)
    const v = whipV(x, { cx: 940, cy: 560, k: 1.18 }, { cx: 1080, cy: 520, k: 2.0 }, tw), pt = A.hand(t, [[th - .3, null], [th, [782, 582]], [tw - .25, [782, 582]], [tw + .05, null]]);   // рука опущена до смаза: после вип-пана из-за края не торчит
    ctx.save(); shake(ctx, cam);
    hallS(ctx, v, t, T, { solo, back: c => { tvOn(c, v, t); glowSpot(c, ...toS(v, [1400, 300]), 520 * v.k, '150,255,220', .12); },
      cast: [inmC({ keys: [[0, 'talk']], look: t < th ? [.5, -.6] : [.8, -.8], R: pt, heldR: pt.k > .3 ? (c, P, sc) => finger(c, P, sc, -Math.PI * .25, 1) : null }), sbfC2({ keys: [[0, 'stone'], [tw + .3, 'calm']] })],
      over: (c, r) => { tvGlow(c, v, 0); faceTint(c, r[1], 0); } });
    ctx.restore(); if (!solo) sbfPlate(ctx, v, t - tw - .22); },
  '4|INMATE: What happened?': x => { const { ctx, t, T, cam, solo, s } = x, tw = s.whip?.t ?? 1.07, th = W_(x, 'happened', EV(x, 0, .18)), jump = E.outBack(clamp((t - tw - .3) / .3));   // СРЕДНИЙ сокамерник смотрит ТВ (3/4), на «happened» поворачивается к SBF корпусом и головой (профиль, наклон к нему) -> вип-пан на SBF и ТВ: цифра снова прыгает, в стекле — тёмное отражение его головы (он лицом к экрану)
    const v = whipV(x, { cx: 700, cy: 560, k: 2.0 }, { cx: 1180, cy: 430, k: 1.7 }, tw), tv = A.turn(t, th - .05, { view: 'threeQuarter', facing: 1 }, { view: 'side', facing: 1 }, 7 / 30), lk = E.inOutCubic(clamp((t - th + .05) / .3));
    ctx.save(); shake(ctx, cam);
    hallS(ctx, v, t, T, { solo, back: c => { tvOn(c, v, t, jump, true); glowSpot(c, ...toS(v, [1400, 300]), 520 * v.k, '150,255,220', .12 + .1 * jump); },
      cast: [inmC({ ...tv, keys: [[0, 'talk']], lean: .12 * lk, look: [lerp(.5, 1, lk), lerp(-.7, .15, lk)] }), sbfC2({ keys: [[0, 'stone'], [tw, 'calm']] })], over: (c, r) => { tvGlow(c, v, jump); faceTint(c, r[1], .4 * jump); } });
    ctx.restore(); },
  '4|He has asked for a presidential pardon.': x => { const { ctx, t, T, cam, solo, s } = x, tp = W_(x, 'pardon', s.snap ?? 1.22);   // СРЕДНИЙ Бэнкман-Фрид пишет: шапка REQUEST FOR PARDON и обращение уже на листе, лист лежит на столе справа, он наклонён к нему и смотрит на лист; ручка кончиком к бумаге ведёт строку, к «pardon» дописывает подпись
    const v = camView({ cx: 1040, cy: 690, k: 2.1 }, cam, .15, .15), pl = A.plane(LETTER_Q, 190, 150);
    const pen = A.pen({ text: 'for clemency... — S.B.F.', x: 14, y: 112, size: 13, col: '#1c2a6a', t0: .2, dur: Math.max(.6, tp - .05), font: "'Segoe Print', cursive" });
    const wr = A.writeHand(t, pen, q => pl.pt(q[0], q[1]), PZ.CFG.fs, { grip: [-34, -30], approach: .2, retreat: .3, stay: true });   // кисть выше-левее кончика: ручка наклонена к бумаге кончиком вниз
    ctx.save(); shake(ctx, cam);
    hallS(ctx, v, t, T, { solo, back: c => tvOn(c, v, t),
      items: [{ y: 1100, draw: c => { pl.item(c, v, { x: 95, y: 75, w: 180, h: 140, id: 'letter' }, (q, w, h) => { letterHead(q, w, h, 1); pen.draw(q, t); }); } }],
      cast: [sbfC2({ view: 'side', facing: 1, turn: .1, keys: [[0, 'stone']], look: [.9, 1], tilt: .1, lean: .2, y: 1150, R: { k: wr.k, to: wr.to }, heldR: A.held(A.PROP.pen('#1c2a6a', wr.len), { abs: wr.ang, id: 'pen' }), hideArm: 'L' })],
      over: (c, r) => { tvGlow(c, v, 0); faceTint(c, r[0], 0); } });
    ctx.restore(); },
  '4|And on Thursday, he could only watch.': x => { const { ctx, t, T, cam, solo, s } = x, tw = W_(x, 'watch', s.snap ?? 1.54), g = E.inOutCubic(clamp((t - tw) / .35));   // СВЕРХКРУПНО лицо Бэнкман-Фрида в 3/4 вправо (ТВ за кадром справа-сверху, взгляд на него): на «watch» свет экрана на коже лица зеленеет (тон по коже, не по чертам)
    const [sx, sy] = SBF_SEAT, head = [sx + 10, sy - 712 * PZ.CFG.fs * .62], v = camView({ cx: head[0] + 30, cy: head[1] - 14, k: 3.7 }, cam, .1, .25);   // ревью 3 (#179): запас над волосами
    ctx.save(); shake(ctx, cam);
    hallS(ctx, v, t, T, { solo, blur: 6, cast: [sbfC2({ view: 'threeQuarter', turn: .05, keys: [[0, 'stone'], [tw + .2, 'calm']], look: [1, -.75], tilt: -.04 })], over: (c, r) => { faceTint(c, r[0], g); faceGlow(c, v, head, g * .5); } });
    ctx.restore(); },
  // ===== L16 Colossus (локация B) =====
  "4|Let's go back to the machine.": x => { const { ctx, t, T, cam, solo, s } = x, tm = W_(x, 'machine', s.snap ?? .94), v = camView({ cx: 470, cy: 520, k: 3.2 }, cam, .1, .4);   // ВСТАВКА стойка: огни одной стойки погашены; на «machine» загораются ряд за рядом
    if (solo) return; ctx.save(); shake(ctx, cam);
    CI.scene(ctx, v, t, T, {});
    rackWake2(ctx, v, t - tm);
    ctx.restore(); },
};
// экран приложения FTX: баланс, кнопка WITHDRAW; после нажатия (tp) — кнопка серая, колесо загрузки крутится без конца
const ftxScreen = (t, tp) => (q, w, h) => { q.fillStyle = '#10141c'; q.fillRect(0, 0, w, h); q.fillStyle = '#1e2636'; q.fillRect(0, 0, w, h * .1); q.fillStyle = '#e8eef6'; q.font = `900 ${Math.round(w * .12)}px Bahnschrift, sans-serif`; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText('FTX', w / 2, h * .05);
  q.fillStyle = '#8a93a2'; q.font = `700 ${Math.round(w * .07)}px Bahnschrift, sans-serif`; q.fillText('BALANCE', w / 2, h * .2); q.fillStyle = '#e8eef6'; q.font = `900 ${Math.round(w * .13)}px Bahnschrift, sans-serif`; q.fillText('$12,480.00', w / 2, h * .27, w * .9);
  const on = t >= tp; if (on) { q.save(); q.translate(w / 2, h * .52); q.rotate(t * 7); q.lineWidth = w * .03; q.lineCap = 'round'; q.strokeStyle = '#3a4250'; q.beginPath(); q.arc(0, 0, w * .14, 0, 7); q.stroke(); q.strokeStyle = '#e8e4da'; q.beginPath(); q.arc(0, 0, w * .14, 0, 1.6); q.stroke(); q.restore();
    q.fillStyle = '#8a93a2'; q.font = `700 ${Math.round(w * .06)}px Bahnschrift, sans-serif`; q.fillText('PROCESSING…', w / 2, h * .66); }
  q.fillStyle = on ? '#4a5268' : '#f2a94e'; q.beginPath(); q.roundRect(w * .12, h * .8, w * .76, h * .1, w * .05); q.fill(); q.fillStyle = on ? '#c8ccd6' : '#1a1208'; q.font = `900 ${Math.round(w * .09)}px Bahnschrift, sans-serif`; q.fillText('WITHDRAW', w / 2, h * .85); };
// окно клиента: ночная комната (размытый плейт L07), клиент по грудь, телефон у уха, тревожный
function custPane(c, x) { const { t, T, solo } = x; if (!solo) O20.office(c, { cx: 760, cy: 420, k: 1.5 }, t, T, { blur: 6 });
  bust(c, t, T, { C: C.CUST, sp: 'CUSTOMER', headY: 420, view: 'threeQuarter', facing: 1, keys: [[0, 'nervous']], mouth: undefined, rest: 'flat', look: [.4, -.1], handset: 'R', light: [1, -.4] }); }
// гарнитура в кисти (снята): дуга и наушник
function headsetProp(q, P, sc) { q.save(); q.translate(P[0], P[1]); q.lineCap = 'round'; q.strokeStyle = '#141014'; q.lineWidth = 12 * sc; q.beginPath(); q.arc(0, 100 * sc, 90 * sc, Math.PI * 1.05, Math.PI * 1.95); q.stroke();   // дуга свисает из кисти вниз
  q.fillStyle = '#26262e'; q.beginPath(); q.ellipse(-86 * sc, 130 * sc, 24 * sc, 36 * sc, 0, 0, Math.PI * 2); q.fill(); q.lineWidth = 5 * sc; q.stroke(); q.restore(); }
export const OVER = {
};
// вещи нарисованы в кадре (экран монитора, конверт, письмо, видеостена) — таблички ядра не нужны; подпись SBF в тюрьме — нижняя плашка (lowerThird)
export const SKIP_PROPS = { '4|FTX was a crypto exchange': /FTX|BAHAMAS/, '4|Billions of dollars belonging': /FTX/, '4|CUSTOMER: Can I withdraw?': /WITHDRAW|FTX/, '4|CUSTOMER: For how long?': /WITHDRAW|FTX/, '4|To pay customers back': /ORDER|BANKRUPT|SOLD/, '4|In 2024, it went for': /SOLD|BILLION|SCHEDULE/, '4|An appeals court upheld': /AFFIRMED/, '4|leads a funding round': /INVEST|AI LAB/, '4|Including that slice of Anthropic.': /ANTHROPIC/, '4|So what are those same shares': /ANT/,
  "4|INMATE: Hey. Didn't you own that?": /BANKMAN|SERVING|^lower:/, '4|He has asked for a presidential pardon.': /PARDON/ };
export const FLASH = {};
