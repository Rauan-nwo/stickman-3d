// film/shots/ch00.js — постановка гл. 0 «Hook» L003. Ключ плана — 'глава|начало текста' (film/keys.js), рисовальщик x => {...} (README.md).
// x = { ctx, s, t, d, T, cam, camAt, solo, API }. Время — только слова (W_/W0), s.snap, s.ev (EV), s.whip. Локации — staging/*.js (kit.js),
// помощники глав 0–2 — shots/lib0_2.js (кожанка, листы, штампы, маски столов, которых нет в разметке).
// Подписи нижней трети и места — ядро (conf.js LOWER/YEAR, под своим героем); всё, что в «КАПСЕ» события, нарисовано в кадре (SKIP_PROPS).
import { W_, EV, shake, hash01 } from './common.js';
import { templates as T } from 'engine';
import { clamp, lerp, E, W, H, toS, camView, lerpView, glowSpot, soft, L3, A, INK, RED, NV, FONT, SERIF, NOSKIP, jensenTee, whipV, at, headP, chestP, waistP,
  fgItem, txt, stamp, paperFace, jacket, jacketHeld, jacketHang, sheetHeld, signOn, night, coinAt, person, member, brSeat, brFs, brTable } from './lib0_2.js';
import * as CEO from '../staging/ceo_office.js';
import * as REV from '../staging/ceo_office_rev.js';
import * as N90 from '../staging/nvidia90s.js';
import * as BR from '../staging/boardroom.js';
import * as TR from '../staging/trading.js';
import * as TD from '../staging/two_desks.js';
import * as OV from '../staging/oval.js';
import * as PA from '../props_A.js';

// плейты грузятся заранее (иначе первый кадр локации — пустой: картинка ещё не декодирована)
for (const m of [CEO, REV, N90, BR, TR, TD, OV]) try { m.L.A(); } catch (e) {}
const C = { J: L3.jensenB(), JT: jensenTee(), J93: L3.jensen93(), CHAIR: L3.boardChair(), BM: L3.boardMember(), BM2: L3.boardMember2(), BG: [0, 1, 2, 3, 4].map(i => L3.boardBg(i)),
  TRD: L3.trader(), TRD2: L3.trader2(), AIDE: L3.aide(), COL: L3.colette(), TRUMP: L3.trump(), J97: L3.jensen97(), ENG: L3.engineer93(), CFO: L3.cfoNv() };

// ---------- L02 кабинет CEO: стол (маски нет в разметке) и кресло ----------
export const CEO_DESK = [[[408, 702], [440, 686], [1655, 686], [1672, 728], [1640, 760], [1640, 1004], [444, 1004], [444, 760], [410, 744]],
  [[868, 668], [1152, 668], [1156, 704], [864, 704]]];                                                  // столешница + ноутбук
export const CHAIR_BACK = [1005, 470];                                                                  // верх спинки кресла CEO (плейт)
export const ceoDesk = v => fgItem(CEO.L, 'desk', CEO_DESK, 1000, v);
// L09 офис 90-х: коробка-стопка в центре (плейт) — фасад нижней коробки, верх верхней
export const BOX = { front: [[858, 642], [1036, 642], [1036, 744], [858, 744]], top: [948, 566], floor: 748 };
// L01 совет: столешница как плоскость (400 × 160 ед. стола) — лист лежит в перспективе
const TOP = A.plane(BR.L.quad('tabletop'), 400, 160);
// L11 биржа: табло-строка на кольце тикера (плейт)
export const TICKER = [[700, 168], [1340, 158], [1340, 250], [700, 260]];   // ревью 1 (#12/#56): табло подвешено ниже кольца — при наезде остаётся в кадре
export function tickerBoard(ctx, v, o = {}) {   // табло: NVDA и цена; red/green 0..1 — заливка; big — строка крупно (вставка)
  A.quad(ctx, v, TICKER, 640, 90, (x, w, h) => { x.fillStyle = '#0a0d12'; x.fillRect(0, 0, w, h); x.lineWidth = 4; x.strokeStyle = '#2a3040'; x.strokeRect(2, 2, w - 4, h - 4);
    const col = o.red > .5 ? '#ff4a3a' : o.green > .5 ? '#5aff7a' : '#e8e2c8';
    if (o.red) { x.fillStyle = `rgba(200,30,20,${.35 * o.red})`; x.fillRect(0, 0, w, h); } if (o.green) { x.fillStyle = `rgba(30,170,60,${.35 * o.green})`; x.fillRect(0, 0, w, h); }
    x.shadowColor = col; x.shadowBlur = 10; txt(x, 'NVDA', 70, h / 2, 46, col, { font: "'Courier New', monospace" });
    txt(x, o.text || '', w * .62, h / 2, o.size || 46, col, { font: "'Courier New', monospace", max: w * .7 }); }, { glow: o.red > .5 ? '255,60,40' : o.green > .5 ? '80,255,120' : null, glowA: .25 });
}
// кожанка на спинке кресла CEO (плейт, масштаб кресла): slide 0..1 — сползает
export function jacketOnChair(ctx, v, slide = 0, sway = 0) { const P = toS(v, [CHAIR_BACK[0] + 6, CHAIR_BACK[1] - 4 + 120 * E.inCubic(slide)]), s = .52 * v.k;
  ctx.save(); ctx.translate(P[0], P[1]); ctx.rotate(.06 * slide); ctx.scale(s, s); jacket(ctx, 'hang', { sway }); ctx.restore(); }

// часы-счётчик лет: n — сколько лет (1..10), flip — фаза щелчка
function yearClock(ctx, P, w, n, flip) { const h = w * .42; ctx.save(); ctx.translate(P[0], P[1]);
  ctx.fillStyle = '#1a1614'; ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, h * .12); ctx.fill(); ctx.lineWidth = w * .02; ctx.strokeStyle = INK; ctx.stroke();
  ctx.fillStyle = '#2a2420'; ctx.fillRect(-w * .44, -h * .36, w * .36, h * .72); ctx.fillRect(-w * .04, -h * .36, w * .48, h * .72);
  ctx.save(); ctx.translate(-w * .26, 0); ctx.scale(1, 1 - .9 * Math.sin(Math.PI * clamp(flip))); txt(ctx, String(n), 0, h * .03, h * .62, '#f2e8c8', { font: "'Courier New', monospace" }); ctx.restore();
  txt(ctx, n === 1 ? 'YEAR' : 'YEARS', w * .2, h * .03, h * .3, '#f2e8c8', { max: w * .44 });
  ctx.fillStyle = 'rgba(0,0,0,.6)'; ctx.fillRect(-w * .44, -1, w * .88, 2); ctx.restore(); }
// паутина в углу (экран): P — угол, r — размер, dir — куда раскрыта
function web(ctx, P, r, a0 = 0, al = .55) { ctx.save(); ctx.translate(P[0], P[1]); ctx.rotate(a0); ctx.strokeStyle = `rgba(235,230,220,${al})`; ctx.lineWidth = Math.max(1, r * .012);
  for (let i = 0; i <= 5; i++) { const a = i / 5 * Math.PI / 2; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); ctx.stroke(); }
  for (let k = 1; k <= 4; k++) { ctx.beginPath(); for (let i = 0; i <= 5; i++) { const a = i / 5 * Math.PI / 2, rr = r * k / 4.4; const q = [Math.cos(a) * rr, Math.sin(a) * rr]; i ? ctx.quadraticCurveTo(Math.cos(a - .16) * rr * .8, Math.sin(a - .16) * rr * .8, ...q) : ctx.moveTo(...q); } ctx.stroke(); }
  ctx.restore(); }
function spider(ctx, top, P, s) { ctx.save(); ctx.strokeStyle = 'rgba(230,226,215,.8)'; ctx.lineWidth = Math.max(1, s * .6); ctx.beginPath(); ctx.moveTo(P[0], top); ctx.lineTo(P[0], P[1]); ctx.stroke();
  ctx.fillStyle = '#141014'; ctx.strokeStyle = '#141014'; ctx.lineWidth = Math.max(1.2, s * 1.2); for (const sd of [-1, 1]) for (let i = 0; i < 4; i++) { const a = -.9 + i * .55; ctx.beginPath(); ctx.moveTo(P[0], P[1]); ctx.quadraticCurveTo(P[0] + sd * 9 * s, P[1] + (a - .5) * 6 * s, P[0] + sd * 14 * s, P[1] + a * 10 * s); ctx.stroke(); }
  ctx.beginPath(); ctx.ellipse(P[0], P[1] + 2 * s, 5 * s, 6 * s, 0, 0, Math.PI * 2); ctx.fill(); ctx.beginPath(); ctx.arc(P[0], P[1] - 4 * s, 3 * s, 0, Math.PI * 2); ctx.fill(); ctx.restore(); }
// «CUDA» по трафарету на фасаде коробки (плейт): k — проступает
export function cudaBox(ctx, v, k = 1, o = {}) { if (k <= 0) return; A.quad(ctx, v, BOX.front, 360, 200, (x, w, h) => {
  x.globalAlpha = clamp(k); txt(x, 'CUDA', w / 2, h * .52, h * .5, o.col || '#1d2a14', { ls: 10 }); x.strokeStyle = o.col || '#1d2a14'; x.lineWidth = 5; x.strokeRect(w * .14, h * .22, w * .72, h * .6); }, { n: 4 }); }
// лучи из коробки (зелёные): k 0..1
export function rays(ctx, P, R, k, t) { if (k <= 0) return; ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.translate(P[0], P[1]);
  for (let i = 0; i < 14; i++) { const a = -Math.PI + (i + .5) / 14 * Math.PI + Math.sin(t * 2 + i) * .03, w = .07; const g = ctx.createLinearGradient(0, 0, Math.cos(a) * R, Math.sin(a) * R);
    g.addColorStop(0, `rgba(140,255,90,${.55 * k})`); g.addColorStop(1, 'rgba(140,255,90,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a - w) * R, Math.sin(a - w) * R); ctx.lineTo(Math.cos(a + w) * R, Math.sin(a + w) * R); ctx.closePath(); ctx.fill(); }
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, R * .4); g.addColorStop(0, `rgba(190,255,140,${.6 * k})`); g.addColorStop(1, 'rgba(190,255,140,0)'); ctx.fillStyle = g; ctx.fillRect(-R, -R, 2 * R, 2 * R); ctx.restore(); }

// отрывной календарь на стене офиса 90-х (плоскость calendar 200×160): лист с числом n, подпись «DAYS LEFT»; tear — срываемый лист (0..1)
export function calPage(x, w, h, n, sub = 'DAYS LEFT', o = {}) { x.fillStyle = '#f4efe0'; x.fillRect(0, 0, w, h); x.fillStyle = '#b8322a'; x.fillRect(0, 0, w, h * .2);
  txt(x, o.head || '1993', w / 2, h * .1, h * .14, '#f4efe0'); txt(x, String(n), w / 2, h * .54, h * .5, o.col || INK, { font: "'Courier New', monospace" }); txt(x, sub, w / 2, h * .88, h * .13, '#3a3030', { max: w * .9 });
  x.lineWidth = 3; x.strokeStyle = INK; x.strokeRect(0, 0, w, h); }

// видеокарта в корпусе ПК (вставка): ph — фаза вентилятора, on — огоньки
function gpuInsert(ctx, t, spin, on, cam) { const z = 1 + (cam.z - 1) * .5;
  ctx.save(); ctx.translate(W / 2, H / 2); ctx.scale(z, z); ctx.translate(-W / 2, -H / 2);
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#2a2a30'); g.addColorStop(1, '#141418'); ctx.fillStyle = g; ctx.fillRect(-200, -200, W + 400, H + 400);
  ctx.fillStyle = '#3a3a42'; for (let i = 0; i < 9; i++) ctx.fillRect(140, 120 + i * 100, 40, 60);                                  // отверстия корпуса
  ctx.fillStyle = '#1e5a2a'; ctx.beginPath(); ctx.roundRect(260, 600, 1560, 360, 18); ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = INK; ctx.stroke();   // материнская плата
  ctx.fillStyle = '#c9a54a'; for (let i = 0; i < 40; i++) ctx.fillRect(460 + i * 28, 588, 16, 20);
  // карта: плата, кулер-кожух, вентилятор
  ctx.fillStyle = '#2a6a30'; ctx.beginPath(); ctx.roundRect(380, 300, 1160, 300, 14); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#c9a54a'; for (let i = 0; i < 30; i++) ctx.fillRect(520 + i * 26, 600, 14, 26);
  ctx.fillStyle = '#26262c'; ctx.beginPath(); ctx.roundRect(420, 250, 760, 330, 30); ctx.fill(); ctx.stroke();
  const F = [800, 415]; ctx.fillStyle = '#121216'; ctx.beginPath(); ctx.arc(...F, 140, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.save(); ctx.translate(...F); ctx.rotate(spin); ctx.fillStyle = '#5a5a66'; for (let i = 0; i < 7; i++) { ctx.rotate(Math.PI * 2 / 7); ctx.beginPath(); ctx.moveTo(18, -10); ctx.quadraticCurveTo(90, -60, 128, -14); ctx.lineTo(120, 16); ctx.quadraticCurveTo(70, 0, 18, 10); ctx.closePath(); ctx.fill(); ctx.lineWidth = 4; ctx.stroke(); }
  ctx.restore(); ctx.fillStyle = NV; ctx.beginPath(); ctx.arc(...F, 30, 0, Math.PI * 2); ctx.fill(); ctx.lineWidth = 6; ctx.stroke();
  if (spin > 1) { ctx.save(); ctx.globalAlpha = clamp((spin - 1) / 6) * .5; ctx.fillStyle = '#8a8a96'; ctx.beginPath(); ctx.arc(...F, 128, 0, Math.PI * 2); ctx.fill(); ctx.restore(); }   // смаз лопастей
  ctx.fillStyle = '#9aa0a8'; ctx.fillRect(1220, 290, 280, 260); ctx.strokeRect(1220, 290, 280, 260); for (let i = 0; i < 12; i++) { ctx.fillStyle = '#6a7078'; ctx.fillRect(1232 + i * 22, 300, 10, 240); }   // радиатор
  for (let i = 0; i < 8; i++) { const k = on > 0 ? clamp(Math.sin(t * 9 - i * .7) * .5 + .5) * on : 0; ctx.fillStyle = `rgba(${90 + 150 * k},${255 * (0.3 + .7 * k)},${90},1)`; ctx.beginPath(); ctx.arc(460 + i * 90, 560, 11, 0, Math.PI * 2); ctx.fill();
    if (k > .4) glowSpot(ctx, 460 + i * 90, 560, 40, '120,255,120', .4 * k); }
  ctx.restore(); }

// стол Овального кабинета (маска есть: desk), телефон Трампа (экран — пост Truth Social)
const POST = 'I hope the Board of Nvidia rehires Jensen Huang.';
function truthScreen(sent) { return (x, w, h) => { x.fillStyle = '#f4f6fa'; x.fillRect(0, 0, w, h); x.fillStyle = '#5448ee'; x.fillRect(0, 0, w, h * .14);
  txt(x, 'TRUTH SOCIAL', w / 2, h * .07, h * .06, '#fff', { max: w * .9 }); x.fillStyle = INK; x.font = `700 ${Math.round(h * .055)}px Arial`; x.textAlign = 'left'; x.textBaseline = 'top';
  const words = POST.split(' '); let ln = '', y = h * .2; for (const wd of words) { if (x.measureText(ln + wd).width > w * .84) { x.fillText(ln, w * .08, y); y += h * .07; ln = ''; } ln += wd + ' '; } x.fillText(ln, w * .08, y);
  x.fillStyle = sent ? '#2aa84a' : '#5448ee'; x.beginPath(); x.roundRect(w * .2, h * .78, w * .6, h * .1, h * .05); x.fill(); txt(x, sent ? 'POSTED' : 'POST', w / 2, h * .83, h * .055, '#fff'); }; }

export const SHOTS = {
  // #1 ОБЩИЙ Дженсен у окна штаба: ночь, кампус за окном; на «Jensen» разводит руки над городом (подпись нижней трети — ядро, под ним)
  '0|This is Jensen.': x => { const { ctx, t, T, cam, solo } = x, tj = W_(x, 'Jensen', .56);
    const v = camView({ cx: 700, cy: 600, k: 1.3 }, cam, .3), P = [330, 1010], fs = .64, k = E.outBack(clamp((t - tj + .2) / .42));
    ctx.save(); shake(ctx, cam);
    CEO.draw(ctx, v, t, T, { solo, cast: [{ C: C.J, at: P, fs, view: 'threeQuarter', facing: 1, keys: [[0, 'neutral'], [tj - .1, 'smile']], look: [.25, -.05],
      L: { k, to: [P[0] - 270 * fs, P[1] - 690 * fs] }, R: { k, to: [P[0] + 280 * fs, P[1] - 700 * fs] } }] });
    ctx.restore(); },

  // #3 ВСТАВКА отрывной календарь «30 DAYS LEFT»: рука Дженсена (рукав поло 1993) срывает листки 33, 32, 31 за правый верхний угол;
  //     на «broke» ладонь прихлопывает лист «30» СБОКУ (по правому краю) и уходит — «30 DAYS LEFT» открыт до склейки (ревью 2 #3)
  '0|He saved it from going broke.': x => { const { ctx, t, T: TT, cam, solo } = x, tb = W_(x, 'broke', 1.06);
    if (solo) return; const v = camView({ cx: 1342, cy: 340, k: 3.6 }, cam, .25), Q = N90.L.quad('calendar');
    ctx.save(); shake(ctx, cam); N90.draw(ctx, v, t, TT, {});
    const tears = [.1, .34, .58], n = 33 - tears.filter(q => t >= q).length;
    const sheetC = u => toS(v, [1342 + 160 * u + 40 * u * u, 330 - 60 * u + 380 * u * u]);
    const cornerS = u => { const P = sheetC(u), s = v.k * .9, a = u * 2.4, lx = 100 * s * (1 - .5 * u), ly = -80 * s; return [P[0] + lx * Math.cos(a) - ly * Math.sin(a), P[1] + lx * Math.sin(a) + ly * Math.cos(a)]; };
    A.quad(ctx, v, Q, 200, 160, (q, w, h) => calPage(q, w, h, Math.max(30, n)));
    tears.forEach((q, i) => { const u = (t - q) / .45; if (u <= 0 || u >= 1) return; const P = sheetC(u);   // сорванный лист летит вправо-вниз, кувыркаясь
      ctx.save(); ctx.translate(...P); ctx.rotate(u * 2.4); const s = v.k * .9; ctx.scale(s * (1 - .5 * u), s); ctx.translate(-100, -80); calPage(ctx, 200, 160, 33 - i); ctx.restore(); });
    // рука: срывает листки за правый верхний угол (кисть ведёт угол листа 0.16 с), потом ладонь бьёт по правому краю листа «30» и уходит вниз-вправо
    const rest = cornerS(0), hit = toS(v, [1426, 352]), off = [hit[0] + 520, H + 260], ez = E.inOutCubic;
    let hp = null, grip = 'open';
    if (t < tears[0] - .14) { const e = ez(clamp((t + .25) / (tears[0] + .11))); hp = [lerp(off[0], rest[0], e), lerp(off[1], rest[1], e)]; }
    for (const q of tears) { if (t >= q - .14 && t < q) { hp = rest; grip = 'pinch'; } else if (t >= q && t < q + .16) { hp = cornerS((t - q) / .45); grip = 'pinch'; }
      else if (t >= q + .16 && t < q + .24) { const e = ez((t - q - .16) / .08), a = cornerS(.16 / .45); hp = [lerp(a[0], rest[0], e), lerp(a[1], rest[1], e)]; } }
    if (!hp) { const last = tears[2] + .24, up = [hit[0] + 60, hit[1] - 90];
      const hk = A.hand(t, [[last, rest], [Math.max(last + .05, tb - .14), up], [tb, hit], [tb + .22, hit], [tb + .55, off]]); hp = hk.to || off; }
    if (t < tb + .55) A.insertArm(ctx, { C: C.J93, sh: [hp[0] + 420, hp[1] + 520], hand: hp, k: 1.9 * v.k / 3.6 * 3.2, grip, a: -2.3 });
    if (t > tb) { const u = t - tb; glowSpot(ctx, hit[0], hit[1], 160, '255,240,200', .35 * Math.exp(-u * 8)); }
    ctx.restore(); },

  // #4 ОБЩИЙ офис-склад: в центре коробки; на «software» на нижней проступает «CUDA»; на «nobody» с потолка спускается паук на нитке
  '0|He bet on software nobody wanted,': x => { const { ctx, t, T, cam, solo } = x, ts = W_(x, 'software', .48), tn = W_(x, 'nobody', .86);
    // ревью 1 #4: ставка видна — Дженсен указывает на коробку — на ней проступает «CUDA»; коллеги отворачиваются и уходят от коробки
    const v = camView({ cx: 960, cy: 560, k: 1.2 }, cam, .4), JP = [1090, 780], fJ = N90.fsAt(780), tapP = [1018, 540];
    const R = A.hand(t, [[ts - .4, chestP(JP, fJ, -60)], [ts - .05, tapP], [9, tapP]]);
    const w1 = A.walk(t, { C: C.ENG, path: [[740, 800], [420, 810]], t0: tn - .5, t1: tn + 1.1, fs: N90.fsAt, view: 'side', facing: -1 });
    ctx.save(); shake(ctx, cam);
    N90.draw(ctx, v, t, T, { solo, back: () => { if (!solo) cudaBox(ctx, v, E.outCubic(clamp((t - ts + .05) / .3))); },
      cast: [{ C: C.J97, at: JP, fs: fJ, view: 'threeQuarter', facing: -1, keys: [[0, 'calm'], [ts, 'smile']], look: [-.6, .3], sp: '', R, grip: { R: 'point' } },
        { C: C.ENG, at: w1.at, fs: w1.fs, view: t < tn - .5 ? 'threeQuarter' : w1.view, facing: t < tn - .5 ? 1 : -1, pose: w1.pose, swing: w1.swing, keys: [[0, 'neutral'], [ts, 'annoyed']], look: [.4, 0], sp: '' },
        { C: C.CFO, at: [610, 830], fs: N90.fsAt(830), view: t < ts + .1 ? 'threeQuarter' : 'back', facing: -1, keys: [[0, 'question']], look: [.5, 0], sp: '' }] });
    if (solo) { ctx.restore(); return; }
    night(ctx, .25, '40,30,50');
    const d = E.outCubic(clamp((t - tn + .1) / .6)), sp = toS(v, [990, lerp(40, 470, d) + Math.sin(t * 5) * 4 * d]);
    if (d > 0) spider(ctx, toS(v, [990, 40])[1], sp, 1.4 * v.k);
    ctx.restore(); },

  // #5 КРУПНО коробка в паутине: над ней счётчик щёлкает годы до «10 YEARS»; на «right» коробка вспыхивает зелёными лучами
  '0|and waited ten years to be right.': x => { const { ctx, t, T, cam, solo } = x, tt = W_(x, 'ten', .78), tr = W_(x, 'right', 1.9);
    if (solo) return; const v = camView({ cx: 948, cy: 600, k: 2.6 }, cam, .3);
    ctx.save(); shake(ctx, cam); N90.draw(ctx, v, t, T, {}); night(ctx, .3, '40,30,50');
    cudaBox(ctx, v, 1);
    const r = E.outCubic(clamp((t - tr + .04) / .35)); rays(ctx, toS(v, [948, 566]), 900 * v.k / 2.6, r * (1 - .25 * clamp((t - tr - .6) / 1)), t);
    web(ctx, toS(v, [858, 566]), 120 * v.k / 2.6 * 1.6, 0, .5); web(ctx, toS(v, [1038, 642]), 110 * v.k / 2.6 * 1.6, Math.PI / 2, .45);
    // счётчик: от 1 до 10 к слову «ten», каждый щелчок — переворот цифры
    const n = Math.min(10, 1 + Math.floor(clamp((t - .05) / Math.max(.2, tt - .05)) * 9.999)), ph = ((t - .05) / Math.max(.2, tt - .05) * 9) % 1;
    yearClock(ctx, toS(v, [948, 528]), 150 * v.k, n, n < 10 ? ph : 0);
    ctx.restore(); },

  // #6 ВСТАВКА игровая видеокарта в старом корпусе: на «gaming-chip» вентилятор раскручивается, огоньки бегут
  '0|He turned a gaming-chip maker': x => { const { ctx, t, cam, solo } = x, tg = W_(x, 'gaming', .52);
    if (solo) return; const u = Math.max(0, t - tg + .05), spin = u * u * 9 + u * 3; ctx.save(); shake(ctx, cam); gpuInsert(ctx, t, spin, clamp(u / .2), cam); ctx.restore(); },

  // #9 ОБЩИЙ кабинет с обратной точки (дверь, на переднем плане — кресло CEO): Дженсен в кожанке стоит за креслом; на «walked» снимает
  //     кожанку с плеч и бросает её на спинку кресла CEO (кожанка повисает на кресле), сам в светлой футболке уходит к двери
  '0|he walked out of it.': x => { const { ctx, t, T, cam, solo } = x, tw = W_(x, 'walked', .12);
    const v = camView({ cx: 960, cy: 560, k: 1.6 }, cam, .35), tg = Math.max(.32, tw + .3);
    const wk = A.walk(t, { C: C.JT, path: [[1030, 668], [700, 606]], t0: tg, t1: tg + 1.3, fs: REV.fsAt, view: 'side', facing: -1 });
    const fJ = wk.fs, SH = [1030 - 10 * fJ, 668 - 610 * fJ], TOPC = [905, 706], toff = Math.max(.02, tw - .06);
    const ts = A.toss(t, { t0: toff, from: SH, to: TOPC, h: 50, dur: .34, spin: 0, flat: 0 }), u = ts.state === 'held' ? 0 : ts.state === 'air' ? clamp((t - toff) / .34) : 1;
    const fg = [fgItem(REV.L, 'chair', [[[598, 704], [640, 690], [1160, 690], [1196, 712], [1200, 1080], [596, 1080]]], 1060, v),
      fgItem(REV.L, 'desk', [[[80, 800], [120, 784], [1700, 784], [1730, 800], [1730, 1080], [80, 1080]]], 1070, v)];
    const standing = t < tg, reach = A.hand(t, [[0, null], [toff - .12, chestP([1030, 668], fJ, -60)], [toff + .12, at(TOPC, 60, -110)], [toff + .4, null]]);
    ctx.save(); shake(ctx, cam);
    REV.draw(ctx, v, t, T, { solo, items: [...fg, { y: 1080, draw: c => { if (ts.state === 'held') return; const P = toS(v, ts.P), s = lerp(fJ, .78, E.inCubic(u)) * v.k;
        c.save(); c.translate(...P); c.rotate(ts.state === 'air' ? .25 * (1 - u) : 0); c.scale(s, s); jacket(c, 'hang', { sway: ts.state === 'air' ? .2 * (1 - u) : Math.sin((t - toff - .34) * 10) * .08 * Math.exp(-(t - toff - .34) * 4) }); c.restore();
        A.track(c, 'jacket', P, ts.state === 'air' ? 'air' : 'placed'); } }],
      cast: [{ C: C.JT, at: wk.at, fs: wk.fs, view: standing ? 'threeQuarter' : wk.view, facing: -1, pose: wk.pose, swing: standing ? null : wk.swing, keys: [[0, 'stone']], look: standing ? [-.2, .3] : [-.5, 0], sp: '',
        ...(standing ? { R: reach, L: reach } : {}),
        after: ts.state === 'held' ? (c, out) => { const P = [(out.sh[0][0] + out.sh[1][0]) / 2, (out.sh[0][1] + out.sh[1][1]) / 2]; c.save(); c.translate(P[0], P[1] - 6 * out.s); c.scale(out.s, out.s); jacket(c, 'shoulders', { sway: Math.sin(t * 7) * .05 }); c.restore(); A.track(c, 'jacket', P, 'held'); } : null }] });
    ctx.restore(); },

  // #10 ОБЩИЙ совет за длинным столом: члены совета СИДЯТ в креслах, кисти на столе; Дженсен (без кожанки) стоит у переднего кресла;
  //     на «resignation» председательница ладонью толкает по столу лист «RESIGNATION» — лист скользит к Дженсену и остаётся лежать
  '0|BOARD: We accept your resignation.': x => { const { ctx, t, T, cam, solo } = x, tr = W_(x, 'resignation', .58);
    const v = camView({ cx: 880, cy: 560, k: 1.25 }, cam, .2);
    const p0 = tr - .38, p1 = p0 + .22, sx = t < p0 ? 382 : t < p1 ? lerp(382, 364, E.inOutSine((t - p0) / .22)) : lerp(364, 60, E.outCubic(clamp((t - p1) / .6)));
    const hand = TOP.pt(Math.max(sx, 364) + 22, 152), R = t < p1 + .05 ? { k: 1, to: hand } : A.hand(t, [[p1 + .05, hand], [p1 + .35, brTable('R', 0, 0, 0)]]);
    const JP = [372, 800], fJ = BR.fsAt(JP[1]);
    ctx.save(); shake(ctx, cam);
    BR.draw(ctx, v, t, T, { solo, items: [{ y: 815, draw: c => TOP.item(c, v, { id: 'sheet', x: sx, y: 140, w: 46, h: 30, a: .04, state: t < p1 ? 'held' : 'lying' }, (q, w, h) => { q.fillStyle = '#f4f0e4'; q.fillRect(0, 0, w, h); q.lineWidth = 1; q.strokeStyle = INK; q.strokeRect(0, 0, w, h); txt(q, 'RESIGNATION', w / 2, h * .3, h * .22, INK, { max: w * .9 }); q.fillStyle = 'rgba(40,40,50,.3)'; for (let i = 0; i < 4; i++) q.fillRect(w * .12, h * (.5 + i * .11), w * .76, h * .04); }) }],
      cast: [member(C.BG[0], 'H'), member(C.BG[1], 'L', 1), member(C.BM, 'L', 2, { keys: [[0, 'annoyed']] }), member(C.BG[3], 'L', 3),
        member(C.BM2, 'R', 1), member(C.BG[2], 'R', 2, { keys: [[0, 'worried']] }),
        member(C.CHAIR, 'R', 0, { keys: [[0, 'stone']], look: [-.7, .3], L: R }),
        { C: C.JT, at: JP, fs: fJ, view: 'threeQuarter', facing: 1, keys: [[0, 'worried']], look: [.6, .35], sp: '', y: 900 }] });
    ctx.restore(); },

  // #11 КРУПНО Дженсен (светлая футболка) у угла стола прижимает к груди кожанку -> вип-пан на ДРУГОЙ кадр: председательница в кресле;
  //     на «No» её рука забирает кожанку из рук Дженсена и прижимает к себе (кисти Дженсена пустые остаются в кадре слева)
  '0|JENSEN: Can I keep the jacket? BOARD: No.': x => { const { ctx, t, T, cam, solo, s } = x, tw = s.whip?.t ?? 1.217, tn = W_(x, 'No', 1.3);
    const J = [1190, 870], fJ = BR.fsAt(J[1]), seat = brSeat('R', 0);
    const v = whipV(x, { cx: 1150, cy: 470, k: 2.8 }, { cx: 1390, cy: 500, k: 2.2 }, tw);
    const HOLD = [1290, 520], grab = Math.max(tw + .08, tn - .1), MINE = [1395, 575], u = E.inOutSine(clamp((t - grab - .06) / .3));
    const has = t < grab + .06, jP = has ? HOLD : [lerp(HOLD[0], MINE[0], u), lerp(HOLD[1], MINE[1], u)];
    const herL = A.hand(t, [[grab - .3, brTable('R', 0, 0, 0)], [grab, at(HOLD, 30, 0)], [grab + .06, at(HOLD, 30, 0)], [grab + .36, at(MINE, 0, 0)]]);
    ctx.save(); shake(ctx, cam);
    BR.draw(ctx, v, t, T, { solo, cast: [member(C.BM2, 'R', 1), member(C.BG[2], 'R', 2),
      member(C.CHAIR, 'R', 0, { keys: [[0, 'stone'], [tn, 'annoyed']], look: [-.8, .1], sp: 'BOARD', L: herL, heldL: has ? null : jacketHang() }),
      { C: C.JT, at: J, fs: fJ, view: 'threeQuarter', facing: 1, keys: [[0, 'worried'], [tn + .1, 'sad']], look: t < grab ? [.2, .35] : [.7, .1], y: 900,
        L: has ? { k: 1, to: at(HOLD, -40, 10) } : A.hand(t, [[grab + .06, at(HOLD, -40, 10)], [grab + .45, chestP(J, fJ, 40)]]),
        R: has ? { k: 1, to: at(HOLD, 0, -8) } : A.hand(t, [[grab + .06, at(HOLD, 10, -8)], [grab + .45, chestP(J, fJ, 90)]]),
        heldR: has ? jacketHang() : null }] });
    ctx.restore(); },

  // #12 СРЕДНИЙ трейдеры у табло: на «morning» табло NVDA разом краснеет; на «stock» трейдер хватается за голову
  "0|In one morning, Nvidia's stock": x => { const { ctx, t, T, cam, solo } = x, tm = W_(x, 'morning', .28), ts = W_(x, 'stock', 1.52);
    const v = camView({ cx: 1010, cy: 455, k: 1.12 }, cam, .35), P1 = [1150, 1000], P2 = [830, 1030], f1 = TR.fsAt(P1[1]), f2 = TR.fsAt(P2[1]);
    const red = clamp((t - tm) / .08), grab = E.outBack(clamp((t - ts + .15) / .3));
    ctx.save(); shake(ctx, cam);
    TR.draw(ctx, v, t, T, { solo, back: () => tickerBoard(ctx, v, { red, text: red > .5 ? '▼ 14.0%' : '▲ 0.4%' }),
      cast: [{ C: C.TRD2, at: P2, fs: f2, view: 'threeQuarter', facing: 1, keys: [[0, 'neutral'], [tm + .1, 'shock']], sp: '', look: [.3, -.6] },
        { C: C.TRD, at: P1, fs: f1, view: 'threeQuarter', facing: -1, keys: [[0, 'neutral'], [tm + .1, 'nervous'], [ts - .1, 'shock']], look: [-.2, -.6], sp: '',
          L: { k: grab, to: headP(P1, f1, -120) }, R: { k: grab, to: headP(P1, f1, 120) } }] });
    ctx.restore(); },

  // #17 СРЕДНИЙ помощник у пустого кресла CEO -> вип-пан к Колетт у вешалки: на «now» показывает на кресло; на «Temporarily» она вешает кожанку на крючок
  '0|AIDE: So who runs Nvidia now? COLETTE: Me.': x => { const { ctx, t, T, cam, solo, s } = x, tw = s.whip?.t ?? 1.973, tn = W_(x, 'now', 1.14), tT = W_(x, 'Temporarily', 2.59);
    const v = whipV(x, { cx: 840, cy: 600, k: 1.55 }, { cx: 1660, cy: 620, k: 1.75 }, tw);
    const AP = [640, 1000], fA = TD.fsAt(AP[1]), CP = [1640, 1030], fC = TD.fsAt(CP[1]), HOOK = TD.coatHook;
    const point = E.outBack(clamp((t - tn + .2) / .35));
    const hk = A.hand(t, [[tT - .45, chestP(CP, fC, 90)], [tT, at(HOOK, 0, 10)], [tT + .2, at(HOOK, 0, 10)], [tT + .6, null]]), hung = t >= tT + .12;
    ctx.save(); shake(ctx, cam);
    TD.draw(ctx, v, t, T, { solo, back: () => { if (hung) { const P = toS(v, at(HOOK, 0, 6)), sc = fC * v.k; ctx.save(); ctx.translate(...P); ctx.scale(sc, sc); jacket(ctx, 'hang', { sway: Math.sin((t - tT) * 9) * .1 * Math.exp(-(t - tT) * 3) }); ctx.restore(); A.track(ctx, 'jacket', P, 'placed'); } },
      cast: [{ C: C.AIDE, at: AP, fs: fA, view: 'threeQuarter', facing: 1, keys: [[0, 'worried']], look: [.6, -.3], R: { k: point, to: [790, 566] } },
        { C: C.COL, at: CP, fs: fC, view: 'threeQuarter', facing: 1, keys: [[0, 'neutral'], [tw + .3, 'calm']], look: t < tT - .3 ? [-.5, 0] : [.5, -.5], R: hk, heldR: hung ? null : jacketHang() }] });
    ctx.restore(); },

  // #19 ВСТАВКА табло: на «best» зеленеет «$115.8B»; на «history» штамп «RECORD»
  '0|Nvidia posted the best quarter in its history.': x => { const { ctx, t, T, cam, solo } = x, tb = W_(x, 'best', .96), th = W_(x, 'history', 2.02);
    if (solo) return; const v = camView({ cx: 1030, cy: 236, k: 2.4 }, cam, .1), g = clamp((t - tb) / .1);
    ctx.save(); shake(ctx, cam); TR.draw(ctx, v, t, T, {}); tickerBoard(ctx, v, { green: g, text: g > .5 ? 'Q3 REV $115.8B' : 'Q3 REV  ...', size: 40 });
    stamp(ctx, toS(v, [1150, 318]), 560, 'RECORD', clamp((t - th + .06) / .12), -.08);   // ревью 2 #19: «RECORD» крупно под суммой
    ctx.restore(); },

  // #20 ОБЩИЙ Овальный кабинет: Трамп за столом с телефоном; на «President» подпись (ядро); на «board» большой палец жмёт «отправить»
  '0|And yesterday, the President of the United States': x => { const { ctx, t, T, cam, solo } = x, tb = W_(x, 'board', 3.22);
    const v = camView({ cx: 960, cy: 500, k: 1.7 }, cam, .35), seat = { ...OV.L.seat('desk'), at: [960, 590] }, fs = seat.fs;   // правка Рауана: Трамп сидит В кресле (был выше сиденья — «висел»), как #218
    const ph = [seat.at[0] + 40 * fs * 0 + 20, seat.at[1] - 190 * fs], press = Math.sin(Math.PI * clamp((t - tb + .1) / .2)), sent = t >= tb;
    ctx.save(); shake(ctx, cam);
    OV.draw(ctx, v, t, T, { solo, cast: [{ C: C.TRUMP, ...seat, view: 'front', facing: 1, keys: [[0, 'neutral'], [tb + .1, 'smug']], look: [0, .55], pose: { legs: [] },
      L: { k: 1, to: at(ph, -14, 6) }, R: { k: 1, to: at(ph, 16, 10 - 6 * press) },
      after: (c, out) => { const P = [(out.hl[0] + out.hr[0]) / 2, (out.hl[1] + out.hr[1]) / 2 - 30 * out.s]; PR_phone(c, P, out.s, sent); A.track(c, 'phone', P, 'held');
        for (const q of [out.hl, out.hr]) { c.fillStyle = INK; c.beginPath(); c.arc(q[0], q[1], 12 * out.s, 0, Math.PI * 2); c.fill(); } } }] });
    ctx.restore(); },

  // #22 КРУПНО председатель совета за столом: на «no» молоток бьёт по столу; левая кисть шлёпает на лежащий телефон лист «NO» (ревью 2: стол ниже —
  //     обе кисти, молоток и лист в кадре над столешницей; лицо не срезано)
  '0|The board says no.': x => { const { ctx, t, T: TT, cam, solo } = x, tn = W_(x, 'no', .58);
    const v = camView({ cx: 1410, cy: 520, k: 2.15 }, cam, .08), ch = BR.L.seat('R1.9'), fs = ch.fs;
    const SLAB = [[1150, 600], [1730, 600], [1770, 780], [1110, 780]], SL = A.plane(SLAB, 300, 90), hit = SL.pt(172, 3), up = [hit[0] + 20, hit[1] - 90];
    const u = t < tn - .2 ? 0 : t < tn ? E.inCubic((t - tn + .2) / .2) : 1, b = t > tn ? E.outCubic(clamp((t - tn) / .3)) : 0;
    const hand = t <= tn ? [lerp(up[0], hit[0] + 26, u), lerp(up[1], hit[1] - 34, u)] : [lerp(hit[0] + 26, up[0], b * .5), lerp(hit[1] - 34, up[1], b * .5)], ga = t <= tn ? lerp(-2.4, -1.75, u) : lerp(-1.75, -2.2, b * .5);
    const PH = SL.pt(116, 22), drop = A.toss(t, { t0: tn - .05, from: SL.pt(116, 3), to: PH, h: 14, dur: .2, flat: .55 });
    ctx.save(); shake(ctx, cam);
    BR.draw(ctx, v, t, TT, { solo, items: [{ y: 1000, draw: c => { if (!solo) A.quad(c, v, SLAB, 300, 90, (q, w, h) => { const g = q.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#7a4a28'); g.addColorStop(1, '#4a2a16'); q.fillStyle = g; q.fillRect(0, 0, w, h); q.fillStyle = 'rgba(255,200,140,.25)'; q.fillRect(0, 0, w, 3); });
        SL.item(c, v, { id: 'phone', x: 116, y: 22, w: 30, h: 15, a: .2, state: 'lying' }, (q, w, h) => { q.fillStyle = '#16161c'; q.fillRect(0, 0, w, h); q.fillStyle = '#5448ee'; q.fillRect(w * .06, h * .1, w * .88, h * .8); });
        if (drop.state !== 'held') { const P = toS(v, drop.P), s = fs * v.k * 1.5; c.save(); c.translate(...P); c.scale(s, s * drop.sy * 1.3); c.rotate(.12); c.translate(-60, -45); paperFace(c, 120, 90, 'NO', { size: 62, ty: .52, lines: 0 }); c.restore(); A.track(c, 'sheet', P, drop.state === 'air' ? 'air' : 'lying'); } } }],
      cast: [{ C: C.CHAIR, ...ch, view: 'threeQuarter', facing: -1, keys: [[0, 'stone'], [tn, 'annoyed']], look: [-.4, .4], sp: '', R: { k: 1, to: hand }, heldR: A.held(q => PA.gavel(q, 0, 0, 1, 0), { abs: ga, id: 'gavel' }),
        L: A.hand(t, [[0, SL.pt(116, 1)], [tn - .05, SL.pt(116, 1)], [tn + .35, SL.pt(104, 0)]]), heldL: t < tn - .05 ? sheetHeld('NO', { w: 150, abs: .06, dx: -75, dy: -205, face: { ty: .5, lines: 0, size: 70 } }) : null }] });
    if (!solo && t > tn) glowSpot(ctx, ...toS(v, hit), 120 * v.k / 2.6, '255,230,190', .4 * Math.exp(-(t - tn) * 10));
    ctx.restore(); },

  // #2 ШАБЛОН цифра «1993 → 2026»: на «thirty-three» под ней встаёт «33 YEARS» (крупно), на «company» — «ONE COMPANY» (ревью 2 #2: ярлыки ≈10 px)
  '0|For thirty-three years, he ran one company.': x => { const { ctx, t, s, solo } = x; if (solo) return; const t33 = W_(x, 'thirty', .12), tc = W_(x, 'company', 1.96);
    T.bigNumber(ctx, t, { to: '1993 → 2026', dur: s.dur, at: .03, countDur: .08, hold: true, showAt: 0, maxW: W * .64, cy: H * .4, strike: false });
    bigLine(ctx, '33 YEARS', W / 2, H * .64, 118, E.outBack(clamp((t - t33 + .04) / .3)), '#f2e8c8');
    bigLine(ctx, 'ONE COMPANY', W / 2, H * .8, 84, E.outBack(clamp((t - tc + .06) / .3)), '#e8b04a'); },

  // #18 ШАБЛОН календарь: листок «NOV 12» срывается (в полёте — «NOV 12»), под ним «NOV 17» — встаёт к «later» (ревью 2 #18: в полёте был «NOV 17»)
  '0|Five days later,': x => { const { ctx, t, s, solo } = x; if (solo) return; const tl = W_(x, 'later', .54);
    T.year(ctx, t, { dur: s.dur, pages: ['NOV 12', 'NOV 17'], tearAt: [Math.max(.12, tl - .4)] }); },

  // #21 ШАБЛОН телефон Truth Social: на «back» сверху выпадает КРУПНОЕ уведомление «"…REHIRES JENSEN HUANG." — NOV 23» (ревью 2 #21: было ≈10 px)
  '0|to take him back.': x => { const { ctx, t, s, solo } = x; if (solo) return; const tb = W_(x, 'back', .62);
    T.phone(ctx, t, { dur: s.dur, header: 'TRUTH SOCIAL', feed: 3 });
    const k = E.outBack(clamp((t - tb + .1) / .3)); if (k <= 0) return; const w = 1240, h = 250, y = lerp(-h - 40, 150, k);
    ctx.save(); ctx.fillStyle = 'rgba(2,3,8,.55)'; ctx.beginPath(); ctx.roundRect(W / 2 - w / 2 + 18, y + 22, w, h, 40); ctx.fill();
    ctx.fillStyle = '#f4ecd8'; ctx.beginPath(); ctx.roundRect(W / 2 - w / 2, y, w, h, 40); ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
    ctx.fillStyle = '#5448ee'; ctx.beginPath(); ctx.roundRect(W / 2 - w / 2 + 34, y + 34, 74, 74, 18); ctx.fill(); txt(ctx, 'T', W / 2 - w / 2 + 71, y + 72, 52, '#fff');
    txt(ctx, 'TRUTH SOCIAL · NOV 23', W / 2 - w / 2 + 134, y + 70, 38, '#3a3440', { align: 'left' });
    txt(ctx, '"…REHIRES JENSEN HUANG."', W / 2, y + 170, 76, INK, { max: w - 80 }); ctx.restore(); },

  // #23 ОБЩИЙ пустое кресло CEO в луче, кожанка на спинке, ценник «MOST VALUABLE COMPANY ON EARTH»; на «one» кожанка медленно сползает
  '0|So how does the most valuable company on Earth': x => { const { ctx, t, T, cam, solo } = x, to = W_(x, 'one', 3.06);
    if (solo) return; const v = camView({ cx: 1000, cy: 560, k: 1.9 }, cam, .35), sl = E.inOutSine(clamp((t - to) / 1.2)) * .55;
    ctx.save(); shake(ctx, cam);
    CEO.draw(ctx, v, t, T, { back: () => { jacketOnChair(ctx, v, sl, Math.sin(t * 1.3) * .02);
      // ценник на шнурке у подлокотника
      const hookP = toS(v, [1110, 560]), sw = Math.sin(t * 1.7) * .06; ctx.save(); ctx.translate(...hookP); ctx.rotate(sw); ctx.strokeStyle = '#d8d2c4'; ctx.lineWidth = 2 * v.k; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 40 * v.k); ctx.stroke();
      ctx.translate(0, 40 * v.k); const w = 150 * v.k, h = 70 * v.k; ctx.fillStyle = '#efe6cc'; ctx.beginPath(); ctx.moveTo(-w / 2 + h * .3, 0); ctx.lineTo(w / 2, 0); ctx.lineTo(w / 2, h); ctx.lineTo(-w / 2 + h * .3, h); ctx.lineTo(-w / 2, h / 2); ctx.closePath(); ctx.fill(); ctx.lineWidth = 2 * v.k; ctx.strokeStyle = INK; ctx.stroke();
      txt(ctx, 'MOST VALUABLE', h * .15, h * .24, h * .2, INK, { max: w * .78 }); txt(ctx, 'COMPANY', h * .15, h * .5, h * .2, INK, { max: w * .78 }); txt(ctx, 'ON EARTH', h * .15, h * .76, h * .2, INK, { max: w * .78 }); ctx.restore();
      // луч сверху на кресло
      ctx.save(); ctx.globalCompositeOperation = 'screen'; const B = toS(v, [1005, 0]), F = toS(v, [1005, 700]), g = ctx.createLinearGradient(B[0], B[1], F[0], F[1]); g.addColorStop(0, 'rgba(255,226,170,.28)'); g.addColorStop(1, 'rgba(255,226,170,.05)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(B[0] - 60 * v.k, B[1]); ctx.lineTo(B[0] + 60 * v.k, B[1]); ctx.lineTo(F[0] + 230 * v.k, F[1]); ctx.lineTo(F[0] - 230 * v.k, F[1]); ctx.closePath(); ctx.fill(); ctx.restore(); },
      items: [ceoDesk(v)] });
    ctx.restore(); },
};

// крупная строка с тенью (k — выскок 0..1)
function bigLine(ctx, s, x, y, size, k, col) { if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.shadowColor = 'rgba(0,0,0,.85)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 6;
  txt(ctx, s, 0, 0, size, col, { ls: 6 }); ctx.restore(); }

// телефон в двух кистях экраном к зрителю (Трамп, #20)
function PR_phone(c, P, s, sent) { c.save(); c.translate(...P); const w = 70 * s, h = w * 2.05; c.fillStyle = '#0e0e12'; c.beginPath(); c.roundRect(-w / 2, -h / 2, w, h, w * .14); c.fill();
  c.save(); c.beginPath(); c.roundRect(-w / 2 + w * .06, -h / 2 + w * .06, w * .88, h - w * .12, w * .1); c.clip(); c.translate(-w / 2 + w * .06, -h / 2 + w * .06); truthScreen(sent)(c, w * .88, h - w * .12); c.restore(); c.restore(); }

export const OVER = {};
// всё из «КАПСА» событий нарисовано в кадре — таблички ядра не нужны (подписи нижней трети и места — ядро)
export const SKIP_PROPS = Object.fromEntries(['0|This is Jensen.', '0|He saved it from going broke.', '0|He bet on software nobody wanted,', '0|and waited ten years to be right.', '0|He turned a gaming-chip maker',
  '0|he walked out of it.', '0|BOARD: We accept your resignation.', '0|JENSEN: Can I keep the jacket? BOARD: No.', "0|In one morning, Nvidia's stock", '0|AIDE: So who runs Nvidia now? COLETTE: Me.',
  '0|Nvidia posted the best quarter in its history.', '0|And yesterday, the President of the United States', '0|The board says no.', '0|So how does the most valuable company on Earth',
  '0|For thirty-three years, he ran one company.', '0|Five days later,', '0|to take him back.'].map(k => [k, NOSKIP]));
export const FLASH = {};
