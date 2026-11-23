// film/shots/ch02.js — постановка гл. 2 «Two Exits» (исполнитель A). Ключ плана — 'глава|начало текста' (film/keys.js).
// Рисовальщик плана: x => {...}, x = { ctx, s, t, d, T, cam, camAt, solo, API }. Время — только слова (W_/W0), s.snap, s.ev (EV), s.whip.
// Локации: L05 MIT (staging/mit.js), L06 OpenAI-2015 (openai15.js), L07 OpenAI-2020 (openai20.js), L08 Anthropic-2021 (ant21.js), L11 ТВ-студия (tvstudio.js),
// L10 xAI (xai.js), L12 суд (court.js); L15 завод снаружи и L16 Colossus внутри (исполнитель B — только импорт), L21 кабинет Альтмана (B).
// Шаблоны (T-*) и 3D-планы (#82, #85 — scenes3d.js) — у аниматика / 3D-агента.
import { clamp, lerp, E, templates as TT, NOIR_FONT } from 'engine';
import { W, H, camView, toS, lerpView, cover, soft, glowSpot, plate, polyMask, masked, blurred, silhouette } from '../staging/common.js';
import { inOutExpo, gauss, env, W_, W0, EV, shake, whipU, WHIP_DUR } from './common.js';
import * as A from '../act.js';   // общие действия (ведущий): хват, письмо, рукопожатие, ходьба — README «Хват, действия…»
import { person, musk, dario, daniela, altman, analyst1, aide2, guest, grokDraw } from '../chars_L2.js';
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
// мягкий толчок камеры (ворота мерцания / qa.py glitch): ядро даёт толчок 9·sin(55u) — на 30 к/с это дрожь через кадр (кадр-сирота, пила яркости);
// здесь — один плавный толчок той же длительности (0.25 с) на тех же временах: событие плана (s.ev) и посадка вип-пана (whip.t + 0.35)
const softSh = (x, extra = []) => { const s = x.s, ts = [...(s.ev || []).map(e => e.t), ...extra];
  if (s.whip && s.whip.t + .35 < s.dur - .15) ts.push(s.whip.t + .35);
  return ts.reduce((a, t0) => { const u = x.t - t0; return a + (u > 0 && u < .25 ? 10 * Math.sin(Math.PI * u / .25) * (1 - u / .25) : 0); }, 0); };
const whipV = (x, va, vb, tw) => lerpView(camView(va, { ...x.cam, dx: 0 }, .2, .4), camView(vb, { ...x.cam, dx: 0 }, .2, .4), clamp(whipU(x.t, tw)));
const at = (P, dx, dy) => [P[0] + dx, P[1] + dy];
const INK = '#141014', RED = '#b02020';
// ---------- шаблоны документов своей постановкой (лист без въезда; координаты листа -> экран) ----------
const DOC = { pw: 820, ph: 1060, k: .8, rot: -.025 };
const docPt = (x, y) => { const c = Math.cos(DOC.rot), s = Math.sin(DOC.rot), u = (x - DOC.pw / 2) * DOC.k, w = (y - DOC.ph / 2) * DOC.k; return [W / 2 + u * c - w * s, H * .52 + u * s + w * c]; };
const docLineY = (i, size, nf = 0) => 300 + (nf + i) * size * 1.6;
// fan — ещё n листов веером ПОД листом (видны их края; рисуются вне контура верхнего листа)
function docA(ctx, t, o, fan = 0) { TT.document(ctx, t, { dur: 1e6, slideIn: .001, stampAt: 1e6, stamp: null, page: DOC.k, redact: 'faint', safe: true, hlAt: 1e6, ...o });
  if (!fan) return; const Pg = [[0, 0], [DOC.pw, 0], [DOC.pw, DOC.ph], [0, DOC.ph]].map(q => docPt(...q));
  ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, H); Pg.forEach((q, i) => (i ? ctx.lineTo(...q) : ctx.moveTo(...q))); ctx.closePath(); ctx.clip('evenodd');
  for (let i = fan; i >= 1; i--) { ctx.save(); ctx.translate(W / 2 + i * 26, H * .52 + i * 6); ctx.rotate(DOC.rot + i * .07); ctx.scale(DOC.k, DOC.k); ctx.translate(-DOC.pw / 2, -DOC.ph / 2);
    ctx.fillStyle = 'rgba(4,6,16,.5)'; ctx.fillRect(14, 18, DOC.pw, DOC.ph); ctx.fillStyle = '#e9e1cc'; ctx.fillRect(0, 0, DOC.pw, DOC.ph); ctx.lineWidth = 5; ctx.strokeStyle = '#1a1418'; ctx.strokeRect(0, 0, DOC.pw, DOC.ph);
    ctx.fillStyle = 'rgba(35,26,20,.3)'; for (let k = 0; k < 12; k++) ctx.fillRect(70, 120 + k * 64, k % 3 === 2 ? 380 : 640, 10); ctx.restore(); }
  ctx.restore(); }
// штамп-оттиск: центр P, ширина w, k — удар (1.8 -> 1)
function stampAt(ctx, P, w, text, k, a = -.12, col = '#c22a24') { if (k <= 0) return; const sc = lerp(1.8, 1, E.inCubic(clamp(k))), h = w * .3;
  ctx.save(); ctx.translate(P[0], P[1]); ctx.rotate(a); ctx.scale(sc, sc); ctx.globalAlpha = clamp(k * 3) * .92; ctx.strokeStyle = col; ctx.lineWidth = w * .022; ctx.strokeRect(-w / 2, -h / 2, w, h);
  ctx.lineWidth = w * .01; ctx.strokeRect(-w / 2 + w * .035, -h / 2 + w * .035, w - w * .07, h - w * .07); ctx.fillStyle = col; ctx.font = `900 ${Math.round(h * .42)}px Bahnschrift, 'Arial Black', sans-serif`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 0, h * .04, w * .86); ctx.restore(); }
// ---------- L05: кафедра (маска плейта — перед Маском), обратная точка «со сцены в зал» ----------
const MUSK_LECT = [675, 698];
let LECT = null;
const lectern = v => ({ y: 705, draw: c => { const a = MI.L.A(); if (!a) return; if (!LECT) LECT = masked(a.plate, polyMask([[[553, 513], [797, 513], [797, 549], [783, 551], [784, 753], [561, 753], [565, 551], [553, 549]], [[596, 480], [690, 478], [696, 515], [600, 515]]]));
  plate(c, LECT, v); } });
// зал со сцены: тёплая стена, ряды кресел уступами, зрители лицом к нам; up — студентка встаёт, hand — тянет руку
function reverseHall(ctx, t, T, o) {
  if (!o.solo) { const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#6a3e22'); g.addColorStop(.6, '#3a2216'); g.addColorStop(1, '#1e120c'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.save(); ctx.globalCompositeOperation = 'screen'; const L = ctx.createRadialGradient(W * .2, -100, 0, W * .2, -100, W); L.addColorStop(0, 'rgba(255,200,120,.35)'); L.addColorStop(1, 'rgba(255,200,120,0)'); ctx.fillStyle = L; ctx.fillRect(0, 0, W, H); ctx.restore(); }
  const V = A.V1, rows = [{ y: 520, fs: .32, n: 8, dx: 70 }, { y: 760, fs: .42, n: 6, dx: 0 }, { y: 1040, fs: .56, n: 5, dx: 40 }], who = [C.AU1, C.SA, C.SB, C.AU3, C.SC, C.AU2];
  rows.forEach((r, ri) => { const gap = W / r.n;
    for (let i = 0; i < r.n; i++) { const X = r.dx + gap * (i + .5), stu = ri === 2 && i === 1, seatTop = r.y - 330 * r.fs;
      if (!o.solo) { ctx.fillStyle = '#7a1e26'; ctx.strokeStyle = INK; ctx.lineWidth = 4 * r.fs; ctx.beginPath(); ctx.roundRect(X - 150 * r.fs, seatTop - 260 * r.fs, 300 * r.fs, 300 * r.fs, 40 * r.fs); ctx.fill(); ctx.stroke(); }
      const dy = stu ? -260 * o.up : 0;
      // ревью 2: у героев с хвостом (студентка, блондинка) вид 3/4 — в анфас хвост рисовался полосой через лицо; рука студентки — вверх СБОКУ от головы (лицо открыто)
      const Cx = stu ? C.STU : who[(i + ri * 2) % who.length], pony = Cx === C.STU || Cx === C.SB, fc = X < W / 2 ? 1 : -1, base = seatTop + 260 * r.fs;
      person(ctx, V, t, T, { C: Cx, at: [X, base], fs: r.fs, view: pony ? 'threeQuarter' : 'front', facing: pony ? fc : 1, keys: [[0, 'neutral']], sp: stu ? 'STUDENT' : '', mouth: stu ? undefined : 'flat', seed: i + ri * 3,
        pose: { dy, legs: [] }, look: [0, 0], ...(stu ? { R: { k: o.hand, to: [X + fc * 250 * r.fs, base + dy - 700 * r.fs] } } : {}) });
      if (!o.solo) { ctx.fillStyle = '#5a141a'; ctx.fillRect(X - 160 * r.fs, seatTop + 10 * r.fs, 320 * r.fs, 70 * r.fs); } }   // спинки ряда впереди закрывают колени
    if (!o.solo) { ctx.fillStyle = 'rgba(20,10,8,.55)'; ctx.fillRect(0, r.y - 60 * r.fs, W, 400); } });
  if (!o.solo) { ctx.fillStyle = '#2a1810'; ctx.fillRect(0, H - 70, W, 70); ctx.fillStyle = 'rgba(255,190,110,.35)'; ctx.fillRect(0, H - 70, W, 3); }   // край сцены на переднем плане
}
// ---------- L06: доска — стрелка к TESLA (как в boardText), ноль на свободном месте ----------
const ARROW = [[433 * .22, 260 * .3], [433 * .36, 260 * .6], [433 * .31, 260 * .57], [433 * .36, 260 * .6], [433 * .345, 260 * .54]];
const ZERO = [433 * .79, 260 * .5, 433 * .06, 260 * .19];          // ревью 3: ноль левее, на свободном месте доски рядом с TESLA (было .85 — за корпусом Маска)          // ноль: центр и радиусы (координаты доски) — ниже/правее надписей
const MUSK_Z = [1540, 718];   // ревью 3: Маск правее края доски — ноль ни в одном кадре не за его корпусом   // ревью 2: Маск справа от доски (за её краем), лицом к ней — стрелка и TESLA не закрыты
const FACADE_WIN = [1040, 1160, 1285, 1340, 1395, 1580, 1680, 1800, 1860];   // ревью 2: окна не под кронштейнами фонарей (1230 -> 1285, 1430 -> 1395)   // окна-фрамуги цеха L15: между пилястрами, под карнизом (на плейте окон нет — #101)                                          // Маск у правой части доски (#46, #47)
// ---------- L07: коробка Дарио (своя, поверх нарисованной на плейте: клапаны открываются/закрываются), вещи на столе, Даниэла держит коробку снизу ----------
const PACK_BOX = [1075, 893];   // ревью 2: коробка — на месте нарисованной на плейте (905–1245 × 700–890): Дарио за ней виден по грудь, кисти над проёмом
const packBox = (v, o = {}) => ({ y: 1005, draw: c => { const P = toS(v, PACK_BOX); PA.box(c, P[0], P[1], 330 * v.k, { open: o.open ?? 1, stuff: (o.open ?? 1) > .5 ? 'items' : false }); } });   // ревью 3 (#51/#53): в коробке узнаваемые вещи (кружка, рамка, книги)
const PACK = [{ at: [1418, 696], draw: (c, P, s) => PA.mug(c, P[0], P[1] + 26 * s, 46 * s, '#c8d4e8') },
  { at: [1445, 704], draw: (c, P, s) => { c.save(); c.translate(P[0], P[1]); c.fillStyle = '#6a4a2a'; c.fillRect(-28 * s, -36 * s, 56 * s, 44 * s); c.fillStyle = '#9ab8d8'; c.fillRect(-20 * s, -28 * s, 40 * s, 28 * s); c.restore(); } },
  { at: [1395, 708], draw: (c, P, s) => { c.save(); c.translate(P[0], P[1]); c.fillStyle = '#7a2a2a'; c.fillRect(-34 * s, -12 * s, 68 * s, 20 * s); c.fillStyle = '#f0e8d4'; c.fillRect(-30 * s, -8 * s, 60 * s, 4 * s); c.restore(); } }];
const danHold = (P, o = {}) => { const fs = O20.fsAt(P[1]), hy = P[1] - 400 * fs, hw = 92 * fs, hop = o.hop || 0;
  return { C: C.DAN, at: P, fs, view: 'threeQuarter', facing: 1, sp: 'DANIELA', keys: [[0, 'neutral']], L: { k: 1, to: [P[0] - hw, hy - 30 * hop * fs] }, R: { k: 1, to: [P[0] + hw, hy - 30 * hop * fs] },
    after: (c, out) => { const w = 190 * out.s, mx = (out.hl[0] + out.hr[0]) / 2, my = (out.hl[1] + out.hr[1]) / 2 - 60 * hop * out.s; PA.box(c, mx, my + w * .31, w, { open: 0, tape: 1, label: 'D.A.' });
      for (const q of [out.hl, out.hr]) { c.fillStyle = INK; c.beginPath(); c.arc(q[0], q[1], 12 * out.s, 0, 7); c.fill(); } A.track(c, 'boxDA', [mx, my], 'held'); }, ...o }; };
// дверной проём в окне сплита (экран): тёмный проём с наличником — из него к нам выходят герои, потом дверь захлопывается
function doorway(c) { c.fillStyle = '#3a2418'; c.fillRect(W / 2 - 300, 40, 600, H); c.fillStyle = '#0e0a0a'; c.fillRect(W / 2 - 250, 90, 500, H); c.fillStyle = 'rgba(255,214,150,.12)'; c.fillRect(W / 2 - 250, 90, 500, H); }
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
function slideTitle(x, w, h, q = 1) { x.fillStyle = '#f6f0e2'; x.fillRect(0, 0, w, h); x.fillStyle = '#7a1e1e'; x.fillRect(0, 0, w, h * .03);
  x.font = `800 ${Math.round(h * .085)}px Georgia, serif`; x.fillStyle = '#2a1a10'; x.textAlign = 'center'; x.fillText('ARTIFICIAL INTELLIGENCE', w / 2, h * .17, w * .9);
  if (q > 0) { x.save(); x.globalAlpha = clamp(q); x.font = `italic 600 ${Math.round(h * .07)}px Georgia, serif`; x.fillStyle = '#7a1e1e'; x.fillText('"summoning the demon"', w / 2, h * .9, w * .9); x.restore(); } x.fillStyle = 'rgba(40,30,20,.3)'; x.fillRect(w * .2, h * .22, w * .6, 2); }

// ---------- L06 OpenAI 2015 ----------
const muskO = (o = {}) => ({ C: C.MUSK, at: O15.CFG.musk, fs: O15.fsAt(O15.CFG.musk[1]), view: 'threeQuarter', facing: 1, sp: 'MUSK', keys: [[0, 'neutral']], ...o });
const altO = (o = {}) => ({ C: C.ALT, at: O15.CFG.altman, fs: O15.fsAt(O15.CFG.altman[1]), view: 'threeQuarter', facing: -1, sp: 'ALTMAN', keys: [[0, 'neutral']], ...o });
// надписи на доске (плоскость 433 × 260): k1 — «OpenAI — nonprofit», k2 — стрелка и TESLA, zero — жирный ноль (0..1, 1..2 — второй обвод)
function boardText(x, w, h, o = {}) { const { k1 = 1, k2 = 0, zero = 0 } = o;
  marker(x, 'OpenAI — nonprofit', w * .06, h * .2, h * .12, k1);
  if (k2 > 0) { x.save(); x.strokeStyle = '#b02020'; x.lineWidth = h * .025; x.lineCap = 'round'; const u = clamp(k2 * 1.6); x.beginPath(); x.moveTo(w * .22, h * .3); x.lineTo(w * .22 + w * .14 * u, h * .3 + h * .3 * u); x.stroke();
    if (u >= 1) { x.beginPath(); x.moveTo(w * .36, h * .6); x.lineTo(w * .31, h * .57); x.moveTo(w * .36, h * .6); x.lineTo(w * .345, h * .54); x.stroke(); } x.restore(); marker(x, 'TESLA', w * .38, h * .7, h * .14, clamp((k2 - .55) / .45), '#b02020'); }
  if (zero > 0) { x.save(); x.strokeStyle = '#b02020'; x.lineCap = 'round'; x.lineWidth = h * .05; x.beginPath(); x.ellipse(ZERO[0], ZERO[1], ZERO[2], ZERO[3], 0, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * clamp(zero)); x.stroke();
    if (zero > 1) { x.lineWidth = h * .03; x.beginPath(); x.ellipse(ZERO[0], ZERO[1] + 6, ZERO[2] * 1.45, ZERO[3] * 1.08, .1, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * clamp(zero - 1)); x.stroke(); } x.restore(); } }
const BOARD_ZERO = [1062 + 433 * .85, 285 + 260 * .62];   // ноль на доске (пиксели плейта)

// ---------- L07 OpenAI 2020 ----------
const darioBox = (o = {}) => ({ C: C.DAR, at: O20.CFG.dario, fs: O20.fsAt(O20.CFG.dario[1]), view: 'threeQuarter', facing: -1, sp: 'DARIO', keys: [[0, 'neutral']], look: [-.2, .8], y: 900, ...o });
const boxIn = (sc, label) => (c, P) => PA.box(c, P[0], P[1] + 60 * sc, 230 * sc, { open: 0, label });
const danBox = (P, o = {}) => ({ C: C.DAN, at: P, fs: O20.fsAt(P[1]), view: 'threeQuarter', facing: 1, sp: 'DANIELA', keys: [[0, 'neutral']], L: { k: 1, to: [P[0] - 70, P[1] - 330] }, R: { k: 1, to: [P[0] + 70, P[1] - 330] },
  under: (c, r) => {}, heldR: (c, Q, sc) => PA.box(c, Q[0] - 70 * sc, Q[1] + 70 * sc, 200 * sc, { open: 0, tape: 1, label: 'D.A.' }), ...o });

// ---------- L08 Anthropic 2021 ----------
const seated = (Cx, P, o = {}) => ({ C: Cx, at: P, pin: 'seat', stance: 'sitR', fs: A21.CFG.fs, view: 'threeQuarter', y: 900, ...o });

// гигантский чек #37–#38: Маск (левая кисть) и Альтман (правая) держат его за верхние углы; un — развёрнут вниз (0 — рулон у верхнего края)
const CHK_M = [936, 528], CHK_A = [1364, 530], CHK_AT = { M: [1000, 735], AL: [1300, 738] };
function checkHeld(ctx, L, Rr, s, un = 1) {
  const w = Rr[0] - L[0], hh = w * .42, top = (L[1] + Rr[1]) / 2 + 4 * s, a = Math.atan2(Rr[1] - L[1], w), vis = Math.max(.02, clamp(un)), yb = top + hh * vis;
  ctx.save(); ctx.beginPath(); ctx.rect(L[0] - 40, top - 20, w + 80, hh * vis + 20); ctx.clip(); ctx.translate((L[0] + Rr[0]) / 2, top + hh / 2); ctx.rotate(a); PA.bigCheck(ctx, 0, 0, w, { amount: '$1,000,000,000' }); ctx.restore();
  if (un < .995) { const rw = 18 * s, g = ctx.createLinearGradient(0, yb - rw, 0, yb + rw); g.addColorStop(0, '#cfc8b0'); g.addColorStop(.5, '#f6f0dc'); g.addColorStop(1, '#a8a088');   // рулон — горизонтально, внизу развёрнутой части
    ctx.fillStyle = g; ctx.strokeStyle = '#141014'; ctx.lineWidth = 3 * s; ctx.beginPath(); ctx.roundRect(L[0] - 8 * s, yb - rw, w + 16 * s, rw * 2, rw); ctx.fill(); ctx.stroke(); }
  for (const P of [L, Rr]) { ctx.fillStyle = '#141014'; ctx.beginPath(); ctx.arc(P[0], P[1], 12 * s, 0, Math.PI * 2); ctx.fill(); }   // кисти на углах
  A.track(ctx, 'check', [(L[0] + Rr[0]) / 2, top], 'held');
}
export const SHOTS = {
  // ===== L05 MIT =====
  '2|In 2014, Musk stood up at MIT': x => { const { ctx, t, T, cam, solo } = x, v = camView({ cx: 1000, cy: 395, k: 1.55 }, { ...cam, dy: 0 }, .25, .15);   // ревью 3 (#29): средний — Маск крупнее, головы зрителей ниже края кадра   // ревью 2: заголовок слайда целиком в кадре   // ОБЩИЙ аудитория: Маск ЗА кафедрой у микрофона (кафедра закрывает ноги, кисти на её крышке), зрители спиной; на слайде пока только заголовок (подпись MIT · 2014 — ядро, на подложке)
    const g = Math.sin(t * 2.2), [mx, my] = MUSK_LECT;
    ctx.save(); shake(ctx, cam);
    MI.stage(ctx, v, t, T, { solo, back: c => MI.slide(c, v, (q, w, h) => slideTitle(q, w, h, 0)), items: [lectern(v)], cast: [muskMIT({ at: MUSK_LECT, y: 690, view: 'threeQuarter', facing: -1, L: { k: 1, to: [mx - 52, 512] }, R: { k: .85 + .15 * g, to: [mx + 40 + 30 * g, 470 + 12 * g] } }), ...audience()] });
    ctx.restore(); },
  '2|"summoning the demon."': x => { const { ctx, t, T, cam, solo, s } = x, v = camView(MI.views.slide, cam, .1, .4), td = W_(x, 'demon', s.snap ?? .7);   // ВСТАВКА экран слайда: на «demon» проявляется цитата и мультяшный чертёнок, он подмигивает
    if (solo) return; ctx.save(); shake(ctx, cam);
    MI.stage(ctx, v, t, T, { back: c => MI.slide(c, v, (q, w, h) => { slideTitle(q, w, h, clamp((t - td) / .3)); imp(q, w * .5, h * .52, h * .22, E.outBack(clamp((t - td) / .3)), gauss(t, td + .45, .12) > .3 ? 1 : 0); }) });
    ctx.restore(); },
  "2|STUDENT: So you're against AI?": x => { const { ctx, t, T, cam, solo, s } = x, tw = s.whip?.t ?? 1.5, ta = W_(x, 'AI', EV(x, 1, .64)), tb = W_(x, 'badly', tw + 1.4), wu = whipU(t, tw);   // ОБРАТНАЯ (со сцены в зал): студентка в первом ряду лицом к нам тянет руку, на «AI» встаёт -> вип-пан на MUSK за кафедрой: на «badly» разводит руками ладонями вверх к залу
    const hand = E.inOutCubic(clamp(t / .35)), up = E.inOutCubic(clamp((t - ta) / .45)), sp = E.inOutCubic(clamp((t - tb + .12) / .3)), [mx, my] = MUSK_LECT;
    ctx.save(); shake(ctx, cam);
    if (wu < 1) { ctx.save(); ctx.translate(-W * clamp(wu), 0); reverseHall(ctx, t, T, { solo, up, hand }); ctx.restore(); }
    if (wu > 0) { ctx.save(); ctx.translate(W * (1 - clamp(wu)), 0); const v = camView({ cx: 760, cy: 470, k: 2.5 }, { ...cam, dx: 0 }, .2, .4);
      const r = MI.stage(ctx, v, t, T, { solo, back: c => MI.slide(c, v, (q, w, h) => slideTitle(q, w, h, 1)), items: [lectern(v)], cast: [muskMIT({ at: MUSK_LECT, y: 690, keys: [[0, 'neutral'], [tw, 'talk'], [tb, 'smirk']], look: [-.2, .2],
        L: { k: 1, to: [lerp(mx - 52, mx - 125, sp), lerp(512, my - 238, sp)] }, R: { k: 1, to: [lerp(mx + 40, mx + 125, sp), lerp(500, my - 238, sp)] } })] });
      if (r[0] && sp > .4) for (const [P, a] of [[r[0].hl, r[0].aL], [r[0].hr, r[0].aR]]) A.handShape(ctx, P, 12 * r[0].s, a, 'open', INK);
      ctx.restore(); }
    ctx.restore(); },
  // ===== L06 OpenAI 2015 =====
  '2|In 2015 he co-founded a lab called OpenAI,': x => { const { ctx, t, T, cam, solo, s } = x, v = camView({ ...O15.views.wide, cy: 505 }, cam, .25, .4),   /* ревью 3 (#34): кадр выше — запас над головой у доски */ to = W_(x, 'OpenAI', s.snap ?? 2.38);   // ОБЩИЙ лофт: Маск подходит к доске (шаги), берёт маркер; на «OpenAI» строка «OpenAI — nonprofit» дописывается маркером в кисти
    // ПРИМЕР ВЕДУЩЕГО (act.js) + подход: с начала плана Маск идёт к доске (шаги), разворачивается к ней и пишет; строка длиннее руки — пятится вдоль доски
    const Q = O15.CFG.board, surf = q => [Q[0][0] + q[0], Q[0][1] + q[1]];
    const pen = A.pen({ text: 'OpenAI — nonprofit', x: 433 * .06, y: 260 * .2, size: 260 * .12, col: '#1c2a6a', t0: to - 1.15, dur: 1.2 });
    const ap = A.walk(t, { C: C.MUSK, path: [[850, 700], [1185, 700]], t0: 0, t1: pen.t0 - .3, fs: O15.fsAt, view: 'side', facing: 1 });
    const wk = t < pen.t0 - .3 ? ap : A.walk(t, { C: C.MUSK, path: [[1185, 700], [1505, 700]], t0: pen.t0 - .1, t1: pen.t1 + .02, fs: O15.fsAt, view: 'side', facing: -1 });
    const fs = O15.fsAt(wk.at[1]), wr = A.writeHand(t, pen, surf, fs, { grip: [18, 40], approach: .3, retreat: .4 });
    const tv = t < to - .02 ? A.turn(t, pen.t0 - .3, { view: 'side', facing: 1 }, { view: 'side', facing: -1 }, 6 / 30) : A.turn(t, to - .02, { view: 'side', facing: -1 }, { view: 'threeQuarter', facing: -1 });
    ctx.save(); shake(ctx, cam);
    O15.loft(ctx, v, t, T, { solo, back: c => O15.board(c, v, (q, w, h) => (t < pen.t1 ? pen.draw(q, t) : boardText(q, w, h))), cast: [
      muskO({ at: wk.at, fs, ...tv, pose: wk.pose, swing: t < pen.t0 - .3 ? ap.swing : null, keys: [[0, 'neutral'], [to, 'smirk']], look: t < to ? [-.9, -.2] : [.2, -.1], L: { k: wr.k, to: wr.to }, heldL: wr.hold })] });
    ctx.restore(); },
  '2|with Sam Altman.': x => { const { ctx, t, T, cam, solo, s } = x, v = camView(O15.views.altman, cam, .2, .4), ta = W_(x, 'Altman', s.snap ?? .94), [ax, ay] = O15.CFG.altman;   // КРУПНО Альтман входит в кадр справа ШАГАМИ и встаёт до своего имени (подпись SAM ALTMAN — ядро, под ним)
    const wk = A.walk(t, { C: C.ALT, path: [[ax + 660, ay], [ax + 230, ay]], t0: 0, t1: Math.max(.5, ta - .1), fs: O15.fsAt, view: 'threeQuarter', facing: -1 });   // ревью 3 (#35): встаёт правее — «nonprofit» на доске открыт
    ctx.save(); shake(ctx, cam);
    O15.loft(ctx, v, t, T, { solo, blur: 3, back: c => O15.board(c, v, (q, w, h) => boardText(q, w, h)), cast: [altO({ at: wk.at, pose: wk.pose, swing: wk.swing, keys: [[0, 'neutral'], [ta + .2, 'smile']], look: [-.4, -.1] })] });
    ctx.restore(); },
  '2|Musk pledged up to a billion dollars.': x => { const { ctx, t, T, cam, solo, s } = x, v = camView(O15.views.two, cam, .2, .35), tb = W_(x, 'billion', s.snap ?? 1.22);   // СРЕДНИЙ рукопожатие над чеком: Маск и Альтман жмут руки; на «billion» разворачивается гигантский чек $1,000,000,000 (держат за края)
    // ПРИМЕР ВЕДУЩЕГО (act.js): ближние кисти сходятся плавно в ОДНУ точку, сцепляются, 3 качания, отпуск; дальние кисти держат края чека у бёдер
    const M = [1000, 735], AL = [1300, 738], un = E.inOutSine(clamp((t - tb + .08) / .55));   // ревью 3: разворот читается — ~16 кадров (было .35 с outCubic: за 2–3 кадра)
    const hs = A.handshake(t, { P: [1150, 478], t0: 0, t1: .32, t2: Math.min(s.dur - .5, tb + .7), pumps: 3, amp: 30 });   // ревью 2: качания заметные (ход ~30), разжатие до склейки
    // чек свёрнут в рулон в левой кисти Маска с первого кадра; на «billion» разворачивается вправо, Альтман подхватывает край рулона
    const cm = CHK_M, ca = CHK_A;   // ревью 2: оба держат свёрнутый чек за концы с первого кадра (дальние кисти), на «billion» он разворачивается ВНИЗ, как баннер
    ctx.save(); shake(ctx, cam);
    const r = O15.loft(ctx, v, t, T, { solo, back: c => O15.board(c, v, (q, w, h) => boardText(q, w, h)), cast: [
      muskO({ at: M, fs: O15.fsAt(M[1]), keys: [[0, 'smile'], [tb, 'smug']], look: [.6, 0], R: { k: hs.k, to: hs.to }, L: { k: 1, to: cm } }),
      altO({ at: AL, fs: O15.fsAt(AL[1]), keys: [[0, 'smile'], [tb, 'wow']], look: [-.6, 0], L: { k: hs.k, to: hs.to }, R: { k: 1, to: ca } })] });
    if (r[0] && r[1]) {
      checkHeld(ctx, r[0].hl, r[1].hr, r[0].s, un);
      if (hs.clasp) A.clasp(ctx, r[0].hr, r[0].s); }                                  // сцепленные кисти — поверх обоих
    ctx.restore(); },
  '2|ALTMAN: A billion?': x => { const { ctx, t, T, cam, solo, s } = x, tw = s.whip?.t ?? 1.0, te = W_(x, 'Eventually', tw + .05), tb = W_(x, 'billion', .45);   // КРУПНО Альтман на «billion» поднимает брови -> вип-пан на MUSK: на «Eventually» Маск подмигивает
    const v = whipV(x, { cx: 1330, cy: 390, k: 2.6 }, { cx: 990, cy: 390, k: 2.6 }, tw), br = E.outBack(clamp((t - tb + .1) / .25)) * (1 - clamp((t - tb - .7) / .3));
    ctx.save(); shake(ctx, cam);
    const r = O15.loft(ctx, v, t, T, { solo, blur: 3, back: c => O15.board(c, v, (q, w, h) => boardText(q, w, h)), cast: [muskO({ at: CHK_AT.M, fs: O15.fsAt(CHK_AT.M[1]), keys: [[0, 'neutral'], [te + .1, 'wink']], look: [.5, 0], L: { k: 1, to: CHK_M } }),
      altO({ at: CHK_AT.AL, fs: O15.fsAt(CHK_AT.AL[1]), keys: [[0, 'question']], look: [-.6, -.1], brows: [40 * br, .7 * br], R: { k: 1, to: CHK_A } })] });
    if (r[0] && r[1]) checkHeld(ctx, r[0].hl, r[1].hr, r[0].s, 1);   // ревью 2: тот же развёрнутый чек в руках через склейку #37→#38
    ctx.restore(); },
  '2|Under oath this year': x => { const { ctx, t, T, cam, solo, s } = x, t38 = W_(x, 'thirty-eight', s.snap ?? 2.88);   // ВСТАВКА тот же чек, что в #37, лежит на столе: цифры «1,000,» по одной соскальзывают с чека и падают на стол (лежат); на «thirty-eight» в пустое место проступает «38,» — $38,000,000 (подпись MUSK TESTIMONY, 2026 — ядро, на подложке)
    if (solo) return; const v = camView(O15.views.board, cam, .1, .3);
    ctx.save(); shake(ctx, cam);
    const cx = W / 2, cy = H * .46, w = 1500, h = w * .42, tableY = H * .8;
    // ревью 3 (#39): вид на стол сверху — столешница во весь кадр, чек ЛЕЖИТ на ней (тень под чеком), цифры падают на ту же столешницу
    { const g = ctx.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#8a5630'); g.addColorStop(1, '#5e3519'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = 'rgba(40,20,8,.25)'; ctx.lineWidth = 3; for (let i = 0; i < 14; i++) { const y = i * 82 + 20; ctx.beginPath(); ctx.moveTo(0, y); ctx.bezierCurveTo(W * .3, y + 18, W * .6, y - 14, W, y + 8); ctx.stroke(); }
      const L = ctx.createRadialGradient(W * .3, H * .1, 0, W * .3, H * .1, W); L.addColorStop(0, 'rgba(255,210,150,.22)'); L.addColorStop(1, 'rgba(0,0,0,.25)'); ctx.fillStyle = L; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(cx - w / 2 + 16, cy - h / 2 + 22, w, h); }
    PA.bigCheck(ctx, cx, cy, w, { amount: '' });
    const A0 = '$1,000,000,000', fz = w * .034, ax = cx + w * .31, ay = cy, out = [6, 5, 4, 3, 2, 1];   // по одному справа налево: «,», «0», «0», «0», «,», «1»
    ctx.save(); ctx.font = `900 ${Math.round(fz)}px ${PA.TYPE}`; ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
    const cw = ctx.measureText('0').width, x0 = ax - cw * A0.length / 2, sh = E.inOutCubic(clamp((t - t38 + .3) / .3));
    const step = (t38 - .9) / out.length;
    for (let i = 0; i < A0.length; i++) { const k = out.indexOf(i); let X = x0 + i * cw, Y = ay, a = 0;
      if (k >= 0) { const u = t - (.5 + k * step); if (u > 0) { const fall = Math.min(1, u / .5); X += 30 * fall * (i % 2 ? 1 : -1) + i * 6 * fall; Y = lerp(ay, tableY + 40 + (i % 3) * 14, fall * fall); a = fall * (1.2 + i * .3) * (i % 2 ? 1 : -1); if (fall >= 1) { const b = u - .5; Y -= b < .2 ? 20 * Math.sin(b / .2 * Math.PI) : 0; } } }   // упал на стол и лежит
      else if (i > 6) X -= sh * cw * 3;                                                               // «000,000» сдвигается к «$» (место под «38,»)
      ctx.save(); ctx.translate(X + cw / 2, Y); ctx.rotate(a); ctx.fillStyle = '#111'; ctx.fillText(A0[i], -cw / 2, 0); ctx.restore(); }
    const k38 = clamp((t - t38) / .35); if (k38 > 0) { ctx.save(); ctx.beginPath(); ctx.rect(x0 + cw, ay - fz, cw * 3 * k38, fz * 2); ctx.clip(); ctx.fillStyle = '#a01818'; ctx.fillText('38,', x0 + cw, ay); ctx.restore();
      // ревью 2: словесная строка тоже меняется — «One billion dollars» зачёркнута, над ней красным «Thirty-eight million»
      const wy = cy + h * .02, wx = cx - w * .42, ww = w * .36; ctx.save(); ctx.strokeStyle = '#a01818'; ctx.lineWidth = w * .005; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(wx - 6, wy); ctx.lineTo(wx + (ww + 12) * k38, wy - 4); ctx.stroke();
      ctx.globalAlpha = k38; ctx.fillStyle = '#a01818'; ctx.font = `700 ${Math.round(w * .03)}px 'Segoe Print', cursive`; ctx.textAlign = 'left'; ctx.fillText('Thirty-eight million', wx, wy - h * .11); ctx.restore(); }
    ctx.restore(); ctx.restore(); },
  '2|then suggested folding the lab into Tesla.': x => { const { ctx, t, T, cam, solo, s } = x, v = camView({ cx: 1200, cy: 420, k: 3.0 }, cam, .1, .35), tt = W_(x, 'Tesla', s.snap ?? 1.68);   // ВСТАВКА доска через плечо Маска: КРАСНЫЙ маркер в его кисти ведёт стрелку от «OpenAI» и на «Tesla» пишет TESLA (цвет линии = цвет маркера)
    if (solo) return; const Q = O15.CFG.board, surf = q => toS(v, [Q[0][0] + q[0], Q[0][1] + q[1]]);
    const arrow = A.penPath({ pts: ARROW, t0: tt - .62, dur: .45, col: RED, w: 260 * .025 }), word = A.pen({ text: 'TESLA', x: 433 * .38, y: 260 * .7, size: 260 * .14, col: RED, t0: tt - .1, dur: .55 });
    const cur = t < word.t0 ? arrow : word, tip = surf(cur.tip(clamp(t, cur.t0, cur.t1))), ang = -2.25, AK = 3.4, len = 64 * AK, hand = [tip[0] - Math.cos(ang) * len, tip[1] - Math.sin(ang) * len];
    ctx.save(); shake(ctx, cam);
    O15.loft(ctx, v, t, T, { back: c => O15.board(c, v, (q, w, h) => { boardText(q, w, h); arrow.draw(q, t); if (t > word.t0) word.draw(q, t); }) });
    // ревью 2: без затылка «через плечо» (читался шлемом и закрывал TESLA) — рука Маска входит в кадр снизу справа (рукав пиджака от края кадра), кисть с маркером снаружи надписи
    A.insertArm(ctx, { C: C.MUSK, sh: [hand[0] + 380, hand[1] + 640], hand, k: AK, grip: 'fist', cuff: '#f4f2ee',   /* ревью 3 (#43): плечо дальше — рука почти прямая, сгиб в локте за кадром (не «штанга» с изломом) */ held: A.held(A.PROP.marker(RED, 64), { abs: ang, id: 'marker' }) });
    ctx.restore(); },
  '2|MUSK: Merge with Tesla.': x => { const { ctx, t, T, cam, solo, s } = x, tw = s.whip?.t ?? 1.07, tt = W_(x, 'Tesla', EV(x, 1, .4)), tn = W_(x, 'No', tw + .05);   // СРЕДНИЙ двое у доски (вечер): замах — на «Tesla» Маск шлёпает ладонью по доске (доска вздрагивает) -> вип-пан на ALTMAN: руки скрещены на груди, на «No» дважды качает головой
    const ALT45 = [1470, 730], v = whipV(x, { cx: 1150, cy: 400, k: 2.1 }, { cx: 1470, cy: 400, k: 2.3 }, tw), [ax, ay] = ALT45, af = O15.fsAt(ay);   // ревью 2: Альтман правее — TESLA на доске открыта
    const R = A.hand(t, [[Math.max(0, tt - .5), null], [tt - .14, [1205, 392]], [tt, [1250, 458]], [tt + .25, [1250, 458]], [tt + .6, null]]), hit = t > tt ? Math.exp(-(t - tt) * 14) : 0;
    const no = t > tn && t < tn + .7 ? Math.sin((t - tn) / .7 * Math.PI * 4) * Math.sin((t - tn) / .7 * Math.PI) : 0;
    ctx.save(); shake(ctx, cam);
    const r = O15.loft(ctx, v, t, T, { solo, evening: 1, back: c => { c.save(); c.translate(6 * hit * Math.sin((t - tt) * 90), 0); O15.board(c, v, (q, w, h) => boardText(q, w, h, { k2: 1 })); c.restore(); }, cast: [
      muskO({ keys: [[0, 'talk'], [tt, 'fury']], look: [.8, -.2], R, blinkOff: true }),   // ревью 2: хлопок ладонью по надписи TESLA (стрелка и TESLA с #43 на доске)
      altO({ at: ALT45, fs: af, keys: [[0, 'stone'], [tn, 'annoyed']], look: [-.5 + .6 * no, 0], turn: .3 * no, L: { k: 1, to: [ax + 40 * af / .6, ay - 300 * af / .6] }, R: { k: 1, to: [ax - 40 * af / .6, ay - 290 * af / .6] } })] });
    if (r[0] && t > tt - .02 && t < tt + .3) A.handShape(ctx, r[0].hr, 12 * r[0].s, r[0].aR, 'open', INK);
    if (!solo && t > tt && t < tt + .3) { const P = toS(v, [1250, 452]); glowSpot(ctx, P[0], P[1], 90 * v.k, '255,230,190', .4 * (1 - (t - tt) / .3)); }
    ctx.restore(); },
  '2|MUSK: Then your odds are zero.': x => { const { ctx, t, T, cam, solo, s } = x, v = camView({ cx: 1440, cy: 405, k: 2.4 }, { ...cam, dy: 0 }, .2, .1), tz = W_(x, 'zero', s.snap ?? .5);   // ревью 2: голова с запасом сверху (наезд слабый), Маск в профиль к доске — смотрит на ноль   // КРУПНО Маск у правой части доски: на «zero» маркер в его кисти рисует жирный ноль на СВОБОДНОМ месте доски (кончик ведёт линию)
    const Q = O15.CFG.board, surf = q => [Q[0][0] + q[0], Q[0][1] + q[1]], P0 = MUSK_Z, fs = O15.fsAt(P0[1]);
    const z = A.penPath({ pts: A.ellipsePts(ZERO[0], ZERO[1], ZERO[2], ZERO[3]), t0: tz - .3, dur: .55, col: '#b02020', w: 260 * .05 }), wr = A.writeHand(t, z, surf, fs, { grip: [20, 44], approach: .25, retreat: .35, stay: true });
    ctx.save(); shake(ctx, cam);
    O15.loft(ctx, v, t, T, { solo, evening: 1, back: c => O15.board(c, v, (q, w, h) => { boardText(q, w, h, { k2: 1 }); z.draw(q, t); }), cast: [muskO({ at: P0, fs, view: 'side', facing: -1, keys: [[0, 'talk'], [tz + .5, 'smug']], look: [-.9, -.3], L: { k: wr.k, to: wr.to }, heldL: wr.hold })] });
    ctx.restore(); },
  '2|ALTMAN: Zero?': x => { const { ctx, t, T, cam, solo, s } = x, tw = s.whip?.t ?? .82;   // КРУПНО Альтман: «Zero?» (рот на слове) -> вип-пан на ноль на доске: на втором «Zero» Маск тем же маркером обводит его ещё раз
    const v = whipV(x, { cx: 1700, cy: 400, k: 2.8 }, { cx: 1460, cy: 415, k: 2.6 }, tw),   // ревью 2: после вип-пана — ноль и рука, лицо Маска целиком
      Q = O15.CFG.board, surf = q => [Q[0][0] + q[0], Q[0][1] + q[1]], P0 = [MUSK_Z[0] - 30, MUSK_Z[1]], fs = O15.fsAt(P0[1]);   // на второй (больший) обвод — на полшага ближе к доске
    const z2 = A.penPath({ pts: A.ellipsePts(ZERO[0], ZERO[1] + 6, ZERO[2] * 1.45, ZERO[3] * 1.08, -Math.PI / 2, 1, 48, .1), t0: tw + .12, dur: .45, col: '#b02020', w: 260 * .03 }), wr = A.writeHand(t, z2, surf, fs, { grip: [20, 44], approach: .2, retreat: .3, stay: true });
    ctx.save(); shake(ctx, cam);
    O15.loft(ctx, v, t, T, { solo, evening: 1, back: c => O15.board(c, v, (q, w, h) => { boardText(q, w, h, { k2: 1, zero: 1 }); z2.draw(q, t); }), cast: [
      altO({ at: [1740, 735], fs: O15.fsAt(735), keys: [[0, 'question']], look: [-.7, -.1] }),
      muskO({ at: P0, fs, view: 'side', facing: -1, keys: [[0, 'smug']], look: [-.9, -.3], L: { k: wr.k, to: wr.to }, heldL: wr.hold })] });
    ctx.restore(); },
  '2|In 2018 he left the board.': x => { const { ctx, t, T, cam, solo, s } = x, v = camView(O15.views.box, cam, .1, .35), tl = W_(x, 'left', s.snap ?? 1.14);   // ВСТАВКА коробка: рука Маска (рукав от края кадра) держит табличку E. MUSK — CO-CHAIR НАД проёмом коробки; на «left» пальцы разжимаются — табличка падает вниз в коробку
    // ревью 2: без затылка «через плечо»; табличка в кисти и падающая — одна и та же точка (без скачка), падение строго вниз в проём за ~6 кадров
    if (solo) return; const [bx, by] = O15.CFG.box, B = toS(v, [bx, by]), BW = 130 * v.k, NW = 300, hold = [B[0] + 4, B[1] - BW * .62 - 150], OFF = 34, AK = 3.4;
    const hk = A.hand(t, [[0, [hold[0] + 260, hold[1] - 260]], [.5, hold], [tl + .05, hold], [tl + .55, [hold[0] + 220, hold[1] - 300]]]), SH = [hold[0] + 200, -350];   // Маск стоит за столом: рука сверху
    const P0 = [hold[0], hold[1] + OFF], q = A.toss(t, { t0: tl, from: P0, to: [B[0], B[1] - BW * .45], h: 0, dur: .2, spin: 0, flat: 1, bounce: .05 });
    ctx.save(); shake(ctx, cam);
    O15.loft(ctx, v, t, T, {});
    PA.box(ctx, B[0], B[1], BW, { open: 1 });
    const arm = c => A.insertArm(c, { C: C.MUSK, sh: SH, hand: hk.to, k: AK, grip: 'pinch', a: Math.PI * .5, cuff: '#f4f2ee' });
    let hp = hk.to; if (q.state === 'held') { const m = ctx.getTransform(); ctx.save(); ctx.globalAlpha = 0; const rr = arm(ctx); ctx.restore(); ctx.setTransform(m); hp = rr.hand; }   // кисть — там, где её реально рисует рука (без недотяга)
    const plateAt = q.state === 'held' ? [hp[0], hp[1] + OFF] : q.P;
    ctx.save(); if (q.state !== 'held') { ctx.beginPath(); ctx.rect(0, 0, W, B[1] - BW * .62 + (q.P[1] < B[1] - BW * .62 ? 2000 : 0)); ctx.clip(); }
    PA.nameplate(ctx, plateAt[0], plateAt[1], NW, 'E. MUSK — CO-CHAIR', 0); ctx.restore(); A.track(ctx, 'plate', plateAt, q.state === 'held' ? 'held' : q.state === 'landed' ? 'placed' : 'air');
    arm(ctx);
    ctx.restore(); },
  "2|He wasn't the last one": x => { const { ctx, t, T, cam, solo, s } = x, tl = W_(x, 'last', EV(x, 1, .48)), tk = W_(x, 'walk', s.snap ?? 1.16);   // СРЕДНИЙ дверь: Маск с коробкой уходит в тёмный проём (силуэт против света, шаги, уменьшается), дверь плавно закрывается за ним; на «last» в матовом стекле проступают силуэты Дарио (кудри), Даниэлы (каре) и третьего
    // ревью 2: Маск — тёмный силуэт со спины (без «каски и полумесяца»), идёт шагами вглубь и уменьшается; дверь поворачивается плавно, без скачка; силуэты в стекле — с причёсками, одного роста
    if (solo) return; const v = camView({ cx: 900, cy: 500, k: 1.6 }, cam, .1, .3), close = E.inOutSine(clamp((t - .25) / Math.max(.4, tk - .3))), ghosts = E.outCubic(clamp((t - tl) / .5));
    const fx = 560, fw = 800, lw = fw * (.08 + .92 * (1 - (1 - close) * .82));
    const wk = A.walk(t, { C: C.MUSK, path: [[1000, 1090], [1080, 900]], t0: 0, t1: Math.max(.8, tk - .1), fs: y => lerp(.95, .62, clamp((1090 - y) / 190)), view: 'back', facing: 1 }), mf = wk.fs, M = wk.at;
    ctx.save(); shake(ctx, cam);
    O15.loft(ctx, v, t, T, { blur: 6 });
    O15.glassDoor(ctx, close, (c, gx, gy, gw, gh) => { if (ghosts <= 0) return; c.save(); c.globalAlpha = .6 * ghosts; c.filter = 'blur(2px)';
      for (const [Cx, dx] of [[C.DAR, .2], [C.DAN, .8], [C.SC, .5]]) silhouette(c, q => person(q, A.V1, t, T, { C: Cx, at: [gx + gw * dx, gy + gh * 1.32], fs: .46, view: 'front', keys: [[0, 'neutral']], mouth: 'flat', sp: '' }), '#3a3430');
      c.restore(); });
    if (close < .98) { ctx.save(); ctx.beginPath(); ctx.rect(fx + lw, 60, fw - lw, 1020); ctx.clip();   // Маск в проёме за дверью (видна только незакрытая часть проёма)
      silhouette(ctx, q => person(q, A.V1, t, T, { C: C.MUSK, at: M, fs: mf, view: 'back', facing: 1, keys: [[0, 'neutral']], mouth: 'flat', sp: '', pose: wk.pose, L: { k: 1, to: [M[0] - 95 * mf, M[1] - 330 * mf] }, R: { k: 1, to: [M[0] + 95 * mf, M[1] - 330 * mf] },
        before: (c, out) => PA.box(c, M[0], M[1] - 250 * mf, 230 * mf, { open: 1, stuff: true }) }), '#120c0a', { dx: 3, dy: 2, col: 'rgba(255,200,140,.55)' });
      ctx.restore(); }
    ctx.restore(); },
  // ===== L07 OpenAI 2020 =====
  "2|Two years later, one of OpenAI's": x => { const { ctx, t, T, cam, solo } = x, v = camView(O20.views.wide, cam, .25, .4);   // ОБЩИЙ офис ночью: Дарио ЗА открытой коробкой (ноги закрыты коробкой и столом); стопка вещей (кружка, рамка, книга) у него на левом предплечье — правой кистью он берёт верхнюю и опускает в коробку, по одной (подпись DARIO AMODEI — ядро)
    // ревью 2: Дарио больше не стоит на столе (стоял на диспенсере скотча) — встал за коробку, как в разметке локации; вещи не висят в воздухе: стопка в левой кисти, верхняя — в правой
    const cyc = 1.35, i = Math.min(2, Math.floor(t / cyc)), u = (t - i * cyc) / cyc, DP = O20.CFG.dario, dfs = O20.fsAt(DP[1]), drop = [1100, 690], STK = [DP[0] - 70, 668];
    const top = [STK[0], STK[1] - (2 - i) * 14 - 6];
    const R = A.hand(u, [[0, null], [.25, top], [.36, top], [.7, drop], [.8, drop], [1, null]]), held = u > .36 && u < .78, fall = u >= .78 ? clamp((u - .78) / .06) : 0;
    ctx.save(); shake(ctx, cam);
    O20.office(ctx, v, t, T, { solo, cast: [darioBox({ at: DP, fs: dfs, look: [-.3, .7], L: { k: 1, to: STK }, R })], items: [packBox(v, { open: 1 }), { y: 1006, draw: c => { if (u < .78 || u > .9) return; const P = toS(v, [drop[0], drop[1] + 40 * fall]); c.save(); c.beginPath(); c.rect(0, 0, W, toS(v, [0, 740])[1]); c.clip(); PACK[i].draw(c, P, v.k * .53); c.restore(); A.track(c, 'pack' + i, P, 'gone'); } }],   // отпущенная вещь падает в проём коробки
      over: (c, res) => { if (!res[0]) return; const Hl = res[0].hl, sc = res[0].s;
        for (let k = 2; k >= 0; k--) { if (k < i || (k === i && u > .36)) continue; const P = [Hl[0], Hl[1] - (2 - k) * 14 * sc - 6 * sc]; PACK[k].draw(c, P, sc); A.track(c, 'pack' + k, P, 'held'); }   // стопка на левой кисти
        c.fillStyle = INK; c.beginPath(); c.arc(Hl[0], Hl[1], 12 * sc, 0, 7); c.fill();
        if (held) { const P = res[0].hr; PACK[i].draw(c, [P[0], P[1] + 10 * sc], sc); c.fillStyle = INK; c.beginPath(); c.arc(P[0], P[1], 12 * sc, 0, 7); c.fill(); A.track(c, 'pack' + i, P, 'held'); } } });
    ctx.restore(); },
  '2|left with his sister Daniela': x => { const { ctx, t, T, cam, solo, s } = x, v = camView(O20.views.daniela, cam, .2, .35), tc = W_(x, 'colleagues', EV(x, 1, 2.32));   // СРЕДНИЙ Даниэла держит коробку двумя руками снизу (подпись DANIELA AMODEI — ядро); на «colleagues» в глубине трое поднимаются из-за столов и берут со столов коробки
    const rise = i => E.inOutCubic(clamp((t - tc - i * .15 + .1) / .45)), DESK_Y = toS(v, [0, 812])[1];
    const col = (Cx, P, i) => ({ C: Cx, at: P, fs: O20.fsAt(P[1]), view: 'threeQuarter', facing: 1, /* ревью 3: 3/4 — хвост блондинки не режет лицо (как в #31) */ keys: [[0, 'neutral']], pose: { dy: 230 * (1 - rise(i)) }, mouth: 'flat', sp: '', y: 880 });
    ctx.save(); shake(ctx, cam);
    O20.office(ctx, v, t, T, { solo, items: [{ y: 870, draw: c => { if (solo) return; c.save(); c.beginPath(); c.rect(0, 0, W, DESK_Y); c.clip();   // встают из-за столов: ниже кромки стола их не видно
        [[C.AU3, [610, 830]], [C.SB, [735, 820]], [C.SC, [850, 840]]].forEach   /* ревью 2: без клона Дарио (кудри), трое в кадре */(([Cx, P], i) => { if (rise(i) <= 0) return; const lift = 1; /* ревью 3: коробка в руках с самого начала (было: лежит «на полу», потом прыгает к груди — удвоение) */
          const dyP = 230 * (1 - rise(i)) * O20.fsAt(P[1]), r = person(c, v, t, T, { ...col(Cx, P, i), L: { k: lift, to: [P[0] - 40, P[1] - 210 + dyP] }, R: { k: lift, to: [P[0] + 40, P[1] - 210 + dyP] } });   // кисти поднимаются вместе с корпусом
          const bx = lerp(toS(v, [P[0], 812])[1] - 4, (r.hl[1] + r.hr[1]) / 2 + 40 * r.s, lift); PA.box(c, (r.hl[0] + r.hr[0]) / 2, bx, 150 * r.s, { open: 0, tape: 1 }); }); c.restore(); } }],
      cast: [danHold(O20.CFG.daniela, { keys: [[0, 'neutral']], look: [.3, -.1] })] });
    ctx.restore(); },
  '2|Why?': x => { const { ctx, t, T, cam, solo, s } = x, v = camView({ cx: 1070, cy: 545, k: 3.4 }, cam, .2, .45), tw = W_(x, 'Why', EV(x, 0, 0)), up = E.inOutCubic(clamp((t - tw - .12) / .35));   // КРУПНО Дарио (голова и плечи): склонился над коробкой — на «Why» поднимает голову
    ctx.save(); shake(ctx, cam);
    O20.office(ctx, v, t, T, { solo, cast: [darioBox({ keys: [[0, 'neutral'], [tw + .3, 'stone']], look: [lerp(-.1, -.1, up), lerp(1, -.15, up)], tilt: .16 * (1 - up), lean: .05 * (1 - up), R: { k: 1, to: [1150, 676] }, L: { k: 1, to: [1000, 676] } })], items: [packBox(v, { open: 1 })],
      over: (c, res) => { const q = res && res[0]; if (!q) return; for (const [P, a] of [[q.hl, q.aL], [q.hr, q.aR]]) A.handShape(c, P, 12 * q.s, a ?? Math.PI / 2, 'fist', INK); } });   // ревью 3 (#53): кисти на кромке коробки (над передней стенкой — видны)
    ctx.restore(); },
  '2|DANIELA: Where do we go?': x => { const { ctx, t, T, cam, solo, s } = x, tw = s.whip?.t ?? 1.31, tg = W_(x, 'go', EV(x, 0, .38)), tn = W_(x, 'no', tw + .9);   // СРЕДНИЙ Даниэла: на «go» перехватывает коробку (подбрасывает, кисти снова снизу) -> вип-пан на DARIO: закрывает клапаны и на «no» ведёт скотч катушкой по шву — лента выходит из-под катушки
    const v = whipV(x, O20.views.daniela, { cx: 1080, cy: 590, k: 2.0 }, tw), hop = gauss(t, tg + .12, .09), cl = E.inOutCubic(clamp((t - tw - .1) / .4)), tp = E.inOutSine(clamp((t - tn + .35) / .5));
    const B = PACK_BOX, sx0 = B[0] - 140, sx1 = B[0] + 140, sy = B[1] - 330 * .62 - 52, ty = B[1] - 330 * .62 - 22, hx = lerp(sx0, sx1, tp);   // кисти — над задней кромкой крышки (видны), лента — по шву крышки
    const R = t < tn - .45 ? A.hand(t, [[tw, [B[0] + 120, sy - 6]], [tn - .45, [sx0, sy - 8]]]) : { k: 1, to: [hx, sy - 8] }, L = A.hand(t, [[tw, null], [tw + .12, [B[0] - 120, sy - 30]], [tw + .5, [B[0] - 20, sy - 2]], [tn - .35, [B[0] - 130, sy + 2]]]);   // ревью 2: левая кисть закрывает клапаны (ведёт их вниз), правая с катушкой — к началу шва
    ctx.save(); shake(ctx, cam);
    O20.office(ctx, v, t, T, { solo, cast: [danHold(O20.CFG.daniela, { keys: [[0, 'talk']], look: [.4, -.2], hop }),
      darioBox({ keys: [[0, 'neutral'], [tw, 'talk']], look: [-.1, .7], R, L, heldR: A.held(q => PA.tapeRoll(q, 0, 8, 24), { abs: 0, id: 'tape' }) })],
      items: [packBox(v, { open: 1 - cl }), { y: 1006, draw: c => { if (tp <= 0) return; const P0 = toS(v, [sx0, ty]), P1 = toS(v, [hx, ty]); c.save(); c.lineCap = 'butt'; c.strokeStyle = '#141014'; c.lineWidth = 40 * v.k * .53; c.beginPath(); c.moveTo(P0[0], P0[1]); c.lineTo(P1[0], P1[1]); c.stroke(); c.strokeStyle = '#e8cf8a'; c.lineWidth = 34 * v.k * .53; c.stroke(); c.strokeStyle = 'rgba(255,255,255,.45)'; c.lineWidth = 6 * v.k * .53; c.beginPath(); c.moveTo(P0[0], P0[1] - 8 * v.k * .53); c.lineTo(P1[0], P1[1] - 8 * v.k * .53); c.stroke(); c.restore(); } }] });   // ревью 3 (#55): лента шире, светлее, с контуром и бликом — читается
    ctx.restore(); },
  '2|DANIELA: To what?': x => { const { ctx, t, T, cam, solo, s } = x, tw = s.whip?.t ?? .83, to = W_(x, 'out', EV(x, 0, 1.18));   // КРУПНО двое с коробками идут к выходу -> вип-пан на DARIO: коробка LAB на предплечье, другой рукой на «out» щёлкает выключателем на стене — офис гаснет
    const v = whipV(x, { cx: 560, cy: 640, k: 2.2 }, { cx: 330, cy: 610, k: 2.3 }, tw), off = E.outCubic(clamp((t - to) / .12)), DP = [150, 960], SW = [62, 650];   // ревью 2: выключатель на стене у плеча Дарио (в кадре), кисть жмёт его сбоку — рука не идёт через лицо
    const wk = A.walk(t, { C: C.DAN, path: [[700, 960], [520, 960]], t0: 0, t1: 1.3, fs: O20.fsAt, view: 'threeQuarter', facing: -1 });
    const Lsw = A.hand(t, [[to - .35, null], [to - .05, [SW[0] + 8, SW[1] + 10]], [to + .2, [SW[0] + 8, SW[1] + 10]], [to + .5, null]]);
    ctx.save(); shake(ctx, cam);
    O20.office(ctx, v, t, T, { solo, dark: off * .9, back: c => { const P = toS(v, SW); c.fillStyle = '#e8e2d4'; c.strokeStyle = INK; c.lineWidth = 2 * v.k; c.fillRect(P[0] - 12 * v.k, P[1] - 20 * v.k, 24 * v.k, 40 * v.k); c.strokeRect(P[0] - 12 * v.k, P[1] - 20 * v.k, 24 * v.k, 40 * v.k); c.fillStyle = '#9a948a'; c.fillRect(P[0] - 4 * v.k, P[1] - (off > .5 ? -2 : 12) * v.k, 8 * v.k, 12 * v.k); },
      cast: [danHold(wk.at, { keys: [[0, 'talk']], look: [-.3, -.1], facing: -1, pose: wk.pose }),
        { C: C.DAR, at: DP, fs: O20.fsAt(DP[1]), view: 'threeQuarter', facing: -1, sp: 'DARIO', keys: [[0, 'neutral'], [tw, 'talk']], look: [-.4, -.4], L: Lsw, R: { k: 1, to: [DP[0] + 40, DP[1] - 255] },
          before: (c, out) => {}, after: (c, out) => { PA.box(c, out.hr[0] - 10 * out.s, out.hr[1] + 30 * out.s, 180 * out.s, { open: 0, tape: 1, label: 'LAB' }); c.fillStyle = INK; c.beginPath(); c.arc(out.hr[0], out.hr[1] + 30 * out.s, 12 * out.s, 0, 7); c.fill(); } }] });
    ctx.restore(); },
  '2|Both had left OpenAI.': x => { const { ctx, t, T, cam, solo, s } = x, v = camView({ cx: 430, cy: 570, k: 2.0 }, cam, .2, .3), tl = W_(x, 'left', EV(x, 0, .44)), tt = W_(x, 'trusting', EV(x, 1, 2.4));   // ОБЩИЙ пустой тёмный офис (коробок нет, свет уже выключен): на «left» гаснет последний ночник; на «trusting» губка-стиралка сама проходит по строкам доски — текст исчезает за ней
    if (solo) return; const lamp = A.lampK(t, tl, { off: true, dur: .25 }), wipe = clamp((t - tt) / .9);
    ctx.save(); shake(ctx, cam);
    O20.office(ctx, v, t, T, { dark: .78, back: c => onBoard(c, v, wipe) });
    const Lp = toS(v, [470, 590]); if (lamp > .01) { glowSpot(ctx, Lp[0], Lp[1], 220 * v.k, '255,206,130', .55 * lamp); glowSpot(ctx, Lp[0], Lp[1] + 40 * v.k, 420 * v.k, '255,190,110', .25 * lamp); }
    else { ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = 'rgb(150,150,175)'; ctx.beginPath(); ctx.ellipse(Lp[0], Lp[1], 40 * v.k, 50 * v.k, 0, 0, 7); ctx.fill(); ctx.restore(); }
    ctx.restore(); },
  // ===== сплиты (вместо фигурок-заглушек шаблона) =====
  '2|So now there were two sets of exiles': x => { const { ctx, t, T, cam, solo, s } = x, te = W_(x, 'exiles', EV(x, 1, 1.46)), sl = E.inCubic(clamp((t - te + .15) / .15)), hit = t > te ? Math.exp(-(t - te) * 10) : 0;   // СПЛИТ: слева Маск с коробкой выходит из двери OpenAI к нам (2018), справа Дарио и Даниэла с коробками (2020); на «exiles» обе двери за их спинами захлопываются разом
    const wk = clamp(t / Math.max(.6, te - .1)), V = A.V1, step = q => -8 * Math.abs(Math.sin(q * 9));
    const out = (c, who) => who.forEach(([Cx, dx, lab]) => { const fs = lerp(.55, 1.15, E.inOutSine(wk)), P = [W / 2 + dx * fs, lerp(760, 1260, E.inOutSine(wk))];
      person(c, V, t, T, { C: Cx, at: P, fs, view: 'front', facing: 1, keys: [[0, 'stone']], mouth: 'flat', sp: '', pose: { dy: step(t) }, L: { k: 1, to: [P[0] - 70 * fs, P[1] - 330 * fs] }, R: { k: 1, to: [P[0] + 70 * fs, P[1] - 330 * fs] },
        after: (q, o) => { PA.box(q, (o.hl[0] + o.hr[0]) / 2, o.hl[1] + 70 * o.s, 190 * o.s, { open: 0, tape: 1, label: lab }); for (const h of [o.hl, o.hr]) { q.fillStyle = INK; q.beginPath(); q.arc(h[0], h[1], 12 * o.s, 0, 7); q.fill(); } } }); });
    ctx.save(); ctx.translate(0, 8 * hit * Math.sin((t - te) * 70));
    split(ctx, [c => { O15.loft(c, { cx: 1150, cy: 470, k: 1.55 }, t, T, { solo, blur: 3 }); if (!solo) { doorway(c); doorSlam(c, sl, 'OpenAI', '2018'); } out(c, [[C.MUSK, 0, 'MUSK']]); },
      c => { O20.office(c, { cx: 640, cy: 640, k: 1.5 }, t, T, { solo, blur: 3 }); if (!solo) { doorway(c); doorSlam(c, sl, 'OpenAI', '2020'); } out(c, [[C.DAR, -120, 'LAB'], [C.DAN, 130, 'D.A.']]); }]);
    ctx.restore(); },
  "2|You'd think that would make them allies.": x => { const { ctx, t, T, cam, solo, s } = x, ta = W_(x, 'allies', EV(x, 1, 1.06)), heal = E.inOutCubic(clamp((t - ta + .1) / .6));   // СПЛИТ: слева Маск, справа Дарио и Даниэла — лицом друг к другу через трещину; на «allies» зигзаг трещины сходится к центру
    const gap = lerp(80, 6, heal);
    split(ctx, [c => { O15.loft(c, { cx: 1000, cy: 400, k: 2.2 }, t, T, { solo, blur: 3, cast: [muskO({ keys: [[0, 'stone'], [ta, 'calm']], look: [.9, 0], facing: 1 })] }); },
      c => { O20.office(c, { cx: 980, cy: 600, k: 2.0 }, t, T, { solo, blur: 3, cast: [darioBox({ at: [1120, 900], fs: O20.fsAt(900), keys: [[0, 'stone'], [ta, 'calm']], look: [-.9, 0] }), { C: C.DAN, at: [880, 940], fs: O20.fsAt(940), view: 'threeQuarter', facing: -1, keys: [[0, 'stone'], [ta, 'calm']], look: [-.8, 0], sp: '' }] }); }], 8,
      solo ? null : (c, X) => { c.save(); c.fillStyle = '#000'; c.beginPath(); for (let y = 0; y <= H; y += 60) c.lineTo(X + (Math.sin(y * .05) + (y / 60) % 2 - .5) * gap * .6 - gap / 2, y); for (let y = H; y >= 0; y -= 60) c.lineTo(X + (Math.sin(y * .05) + (y / 60) % 2 - .5) * gap * .6 + gap / 2, y); c.closePath(); c.fill();
        if (heal > 0) glowSpot(c, X, H / 2, 420, '255,214,140', .25 * Math.sin(Math.PI * heal)); c.restore(); });
    },
  '2|MUSK: Ninety-seven point four billion.': x => { const { ctx, t, T, cam, solo, s } = x, tb = W_(x, 'billion', EV(x, 1, .96)), up = E.outBack(clamp((t - tb + .1) / .3));   // СПЛИТ звонок: одинаковая крупность (по пояс, головы на одной высоте): слева Маск с телефоном у уха у окна с ракетой, на «billion» поднимает ценник $97.4B; справа Альтман слушает у окна с мостом
    const MP = SB.CFG.muskNear, MF = SB.CFG.muskNearFs, AP = AL.CFG.altman;
    split(ctx, [c => { const r = SB.office(c, { cx: 560, cy: 704, k: 1.6 }, t, T, { solo, blur: 3, musk: { at: MP, fs: MF, view: 'threeQuarter', facing: 1, keys: [[0, 'smug']], look: [.6, -.1], handset: 'L',
        R: { k: up, to: [MP[0] + 110, MP[1] - 300] } } });   // ревью 3 (#95): ценник не висит в воздухе — сумма плашкой-титром, Маск поднимает указательный палец
        if (r && r.M && up > .3) A.handShape(c, r.M.hr, 12 * r.M.s, -Math.PI / 2 + .2, 'point', INK);
        if (!solo) A.caption(c, '$97.4B', t - tb, 'OFFER FOR OPENAI', { x: W / 2 - 330, y: H - 210, size: 72 }); },
      c => { AL.scene(c, { cx: 1420, cy: 448, k: 1.0 }, t, T, { solo, blur: 3, cast: [{ id: 'a', C: C.ALT, at: AP, view: 'threeQuarter', facing: -1, sp: 'ALTMAN', keys: [[0, 'neutral'], [tb + .2, 'question']], look: [-.5, 0], handset: 'R' }] }); }]);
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
  '2|The pitch was simple': x => { const { ctx, t, T, cam, solo, s } = x, v = camView(A21.views.coffee, cam, .2, .4), tc = W_(x, 'careful', s.snap ?? 1.48), [tx, ty] = A21.CFG.tent;   // СРЕДНИЙ двое у кофемашины: Даниэла несёт табличку CAREFUL у груди и на «careful» ставит её домиком на стол (тот же размер), рука отходит; у Дарио кружка с ручкой; кофемашина пищит — мигает зелёный огонёк
    const DP = [1470, 1050], RP = A21.CFG.coffeeDario, fs = A21.CFG.coffeeFs, TW = 175 * .55, beep = EV(x, 1, 2.3);
    const R = A.hand(t, [[0, [DP[0] - 40, DP[1] - 330]], [tc - .45, [DP[0] - 40, DP[1] - 330]], [tc, [tx, ty - TW * .42 - 4]], [tc + .12, [tx, ty - TW * .42 - 4]], [tc + .55, null]]), placed = t >= tc;
    ctx.save(); shake(ctx, cam);
    A21.room(ctx, v, t, T, { solo, items: [{ y: 1050, draw: c => { if (placed) { const P = toS(v, [tx, ty]); PA.tent(c, P[0], P[1], TW * v.k, 'CAREFUL'); A.track(c, 'tent', P, 'placed'); } } }], back: c => {
        if (t > beep) { const P = toS(v, A21.CFG.machine), on = Math.floor((t - beep) / .18) % 2 === 0 ? 1 : .25; glowSpot(c, P[0], P[1], 46 * v.k, '120,255,140', .75 * on); c.fillStyle = on > .5 ? '#7dff9a' : '#2a5a34'; c.beginPath(); c.arc(P[0], P[1], 5 * v.k, 0, 7); c.fill(); } }, cast: [
      { C: C.DAR, at: RP, fs, view: 'threeQuarter', facing: -1, sp: 'DARIO', keys: [[0, 'smile']], look: [-.6, .2], R: { k: 1, to: [RP[0] - 30, RP[1] - 250] }, heldR: (c, P, sc) => { const w = 50 * sc; PA.mug(c, P[0] - .74 * w, P[1] + .58 * w, w); } },   // кружка за ручку
      { C: C.DAN, at: DP, fs: .62, y: 1110, view: 'threeQuarter', facing: -1, sp: 'DANIELA', keys: [[0, 'smile'], [tc, 'calm']], look: [-.6, .4], R, heldR: placed ? null : A.held(q => PA.tent(q, 0, TW * .42 / .62 + 4 / .62, TW / .62 * (v.k / v.k), 'CAREFUL'), { abs: 0, id: 'tent' }) }] });
    ctx.restore(); },
  '2|DARIO: Have you met him?': x => { const { ctx, t, T, cam, solo, s } = x, tw = s.whip?.t ?? .86;   // СРЕДНИЙ двое за столом: Дарио спрашивает -> вип-пан к Даниэле на «Once»
    const v = whipV(x, A21.views.dario, A21.views.daniela, tw), [sx, sy] = A21.CFG.seatDario, [nx, ny] = A21.CFG.seatDaniela;
    ctx.save(); shake(ctx, cam);
    A21.room(ctx, v, t, T, { solo, blur: 3, cast: [seated(C.DAR, A21.CFG.seatDario, { facing: 1, sp: 'DARIO', keys: [[0, 'talk']], look: [.7, 0], R: { k: 1, to: [sx + 110, sy - 80] } }),
      seated(C.DAN, A21.CFG.seatDaniela, { stance: 'sitL', facing: -1, sp: 'DANIELA', keys: [[0, 'neutral'], [tw - .1, 'talk']], look: [-.7, .1], L: { k: 1, to: [nx - 70, sy - 70] }, heldL: (c, P, sc) => { const w = 60 * sc; PA.mug(c, P[0] - .74 * w, P[1] + .58 * w, w); } })] });   // кружка за ручку (как в #65)
    ctx.restore(); },
  '2|DARIO: And?': x => { const { ctx, t, T, cam, solo, s } = x, v = camView({ cx: 1255, cy: 610, k: 2.5 }, cam, .2, .2), te = W_(x, 'enough', s.snap ?? 1.09), [nx, ny] = A21.CFG.seatDaniela, [mx, my] = A21.CFG.mug;   // КРУПНО Даниэла за столом (стол в кадре): на «enough» ставит кружку на столешницу — стук, кружка подскакивает и стоит; рука отпускает её в кадре
    const MW = 60 * A21.CFG.fs, HG = [mx + .74 * MW, my - .58 * MW];   // ревью 2: кисть держит кружку за ручку; опускает её за 0,3 с, ставит в ту же точку, где она потом стоит, отпускает в кадре
    const L = A.hand(t, [[0, [HG[0] - 10, HG[1] - 34]], [te - .4, [HG[0] - 10, HG[1] - 34]], [te, HG], [te + .22, HG], [te + .6, [nx - 70, ny - 60]]]),   /* ревью 3 (#65): кружка у груди (ниже лица), опускание 12 кадров */ down = t >= te, hit = t > te ? Math.exp(-(t - te) * 10) : 0;
    ctx.save(); ctx.translate(0, 4 * hit * Math.sin((t - te) * 60)); shake(ctx, cam);
    A21.room(ctx, v, t, T, { solo, blur: 3, items: [{ y: 1001, draw: c => { if (!down) { if (L.k > .5 && L.to) { const Q = toS(v, L.to), w = MW * v.k; PA.mug(c, Q[0] - .74 * w, Q[1] + .58 * w, w); A.handShape(c, Q, 12 * A21.CFG.fs * v.k, Math.PI * .5, 'fist', INK); A.track(c, 'mug', Q, 'held'); } return; }   // ревью 3: кисть сжата на ручке сбоку (не «когти» сверху)   // ревью 2: кружка в кисти — поверх кромки стола (не пропадает за ней при опускании)
       const P = toS(v, [mx, my]), b = t - te < .15 ? 6 * Math.sin((t - te) / .15 * Math.PI) : 0; PA.mug(c, P[0], P[1] - b * v.k, MW * v.k); A.track(c, 'mug', P, 'placed'); } }],
      cast: [seated(C.DAN, A21.CFG.seatDaniela, { stance: 'sitL', facing: -1, sp: 'DANIELA', keys: [[0, 'calm'], [te, 'smirk']], look: [-.3, .1], L, heldL: null })] });
    ctx.restore(); },
  // ===== L11 ТВ-студия =====
  '2|REPORTER: You asked everyone to pause.': x => { const { ctx, t, T, cam, solo, s } = x, tw = s.whip?.t ?? 1.89, tp = W_(x, 'pause', EV(x, 0, 1.12)), te = W_(x, 'else', tw + .35);   // СРЕДНИЙ репортёр (тёмная шевелюра, очки) и Маск целиком в кадре: на «pause» репортёр тянет микрофон к Маску -> вип-пан на MUSK: на «else» Маск улыбается в камеру
    // ПРИМЕР ВЕДУЩЕГО (act.js): микрофон в БЛИЖНЕЙ к Маску кисти, сначала у своего рта, на «pause» — вперёд к Маску; кадр шире — Маск не срезан краем (#89)
    const v = whipV(x, { cx: 740, cy: 528, k: 2.0 }, { ...TV.views.musk, cx: 425 }, tw), [rx, ry] = TV.CFG.reporter,   /* ревью 3 (#70): после наезда репортёр вне кадра целиком, в кадре только его рука с микрофоном */ fs = TV.CFG.reporterFs;   // ревью 2: голова репортёра с запасом сверху
    const mouthP = [rx - 48, ry - 418], toMusk = [rx - 205, ry - 405];
    const hk = A.hand(t, [[0, mouthP], [tp - .2, mouthP], [tp + .22, toMusk]], { over: .05 }), ext = clamp((t - tp + .2) / .42);
    ctx.save(); shake(ctx, cam);
    TV.set(ctx, v, t, T, { solo, blur: 3, back: c => TV.videoWall(c, v, 0), cast: [
      { C: C.MUSK, at: TV.CFG.musk, pin: 'seat', stance: 'sitR', view: 'threeQuarter', facing: 1, sp: 'MUSK', keys: [[0, 'neutral'], [te, 'smirk']], look: t > te ? [0, 0] : [.7, 0], y: 960 },
      { C: C.REP, at: TV.CFG.reporter, fs, view: 'threeQuarter', facing: -1, sp: 'REPORTER', keys: [[0, 'neutral']], look: [-.7, .1], L: hk,
        heldL: A.held(A.PROP.mic('NEWS'), { abs: lerp(-1.75, -3.0, E.inOutCubic(ext)), id: 'mic' }) }] });
    ctx.restore(); },
  '2|On TV he promised': x => { const { ctx, t, T, cam, solo, s } = x, v = camView(TV.views.wide, cam, .25, .4), tt = W_(x, 'truth-seeking', s.snap ?? 1.78);   // ОБЩИЙ ток-шоу: Маск на диване (рука на спинке), репортёр рядом с тумбой (не за ней), микрофон у рта; на «truth-seeking» на экране за ними загорается TRUTHGPT
    const RP = [985, 990], rf = TV.CFG.reporterFs;
    ctx.save(); shake(ctx, cam);
    TV.set(ctx, v, t, T, { solo, back: c => TV.videoWall(c, v, E.outCubic(clamp((t - tt) / .25)), t), cast: [
      { ...A.seated({ C: C.MUSK, seat: TV.CFG.musk, fs: TV.CFG.fs ?? .62, view: 'side', facing: 1, chair: false }), sp: 'MUSK', keys: [[0, 'smug']], look: [.6, -.1], R: { k: 1, to: [590, 665] }, y: 960 },   // ревью 2: сидит — бёдра на подушке, колени согнуты (профиль)
      { C: C.REP, at: RP, fs: rf, view: 'threeQuarter', facing: -1, sp: 'REPORTER', keys: [[0, 'neutral']], look: [-.7, 0], R: { k: 1, to: [RP[0] - 30, RP[1] - 455 * rf / .7 * .7] }, heldR: A.held(A.PROP.mic('NEWS'), { abs: -1.75, id: 'mic' }) }] });
    ctx.restore(); },
  // ===== L10 xAI (2023) =====
  '2|Fast, cheeky': x => { const { ctx, t, T, cam, solo, s } = x, tf = W_(x, 'Fast', EV(x, 0, 0)), tsc = W_(x, 'science', EV(x, 1, 2.62)), v = camView(lerpView(XA.views.desk, { cx: XA.CFG.cube[0], cy: XA.CFG.cube[1] - 70, k: 3.2 }, E.inOutCubic(clamp((t - tsc + .4) / .5))), cam, .2, .15);   // ревью 2: к «science» короткий наезд на кубик   // ОБЩИЙ офис ночью: на «Fast» чёрный кубик на столе включается — вспышка и голубое свечение; на «science» на нём проступают очки и ухмылка (подпись GROK — ядро, на подложке)
    if (solo) return; const on = E.outCubic(clamp((t - tf - .05) / .2)), face = E.outCubic(clamp((t - tsc) / .35));
    ctx.save(); shake(ctx, cam);
    XA.office(ctx, v, t, T, { items: [cubeItem(v, { t, on, face, expr: 'smug' })], back: c => { XA.screen(c, v, 'L', PA.codeScreen({ k: .6 })); XA.screen(c, v, 'R', PA.codeScreen({ k: .4 })); } });
    if (on > 0) { const [cx, cy] = XA.CFG.cube, P = toS(v, [cx, cy - 50]); glowSpot(ctx, P[0], P[1], 260 * v.k, '170,200,255', .75 * on * Math.exp(-(t - tf) * 3) + .14 * on); glowSpot(ctx, P[0], P[1], 90 * v.k, '230,240,255', .9 * Math.exp(-(t - tf - .05) * 8)); }
    ctx.restore(); },
  '2|GROK: Hello, humans.': x => { const { ctx, t, T, cam, solo, s } = x, tw = s.whip?.t ?? 1.32, th = W_(x, 'humans', EV(x, 1, .46)), tf = W_(x, 'funny', tw + .1);   // КРУПНО Grok говорит (рот открывается на его словах), на «humans» подмигивает -> вип-пан на MUSK (кубик в кадре целиком): на «funny» Маск дважды стучит указательным пальцем по кубику
    // ревью 2: чистый крупный Grok (торс Маска за кадром), рот — открытый овал на словах; после вип-пана кубик целиком в кадре, два стука с ходом кисти (подъём–удар ~5 кадров)
    const v = whipV(x, { cx: 915, cy: 800, k: 4.8 }, { cx: 1110, cy: 625, k: 1.75 }, tw), [cx, cy, sz] = XA.CFG.cube, t1 = Math.min(tf - .05, tw + .12), reach = E.outCubic(clamp((t - t1 + .3) / .3));   // «funny» звучит в самом конце плана: стук начинается сразу после вип-пана и успевает дважды до склейки
    const ph = clamp((t - t1) / .44), tap = ph > 0 && ph < 1 ? .5 - .5 * Math.cos(Math.PI * 4 * ph) : 0, hit = ph > 0 && ph < 1 ? Math.max(gauss(ph, .25, .05), gauss(ph, .75, .05)) : 0;
    ctx.save(); shake(ctx, { ...cam, sh: softSh(x) });   // толчок после вип-пана — плавный (ворота мерцания, пила 2.8/с)
    const r = XA.office(ctx, v, t, T, { solo, blur: 3, items: [cubeItem(v, { t, expr: 'smug', wink: gauss(t, th + .15, .14) > .3 ? 1 : 0, sq: 1 - .06 * hit })],
      cast: whipU(t, tw) < .35 ? [] : [muskX({ keys: [[0, 'neutral'], [tw, 'talk']], look: [-.6, .6], L: { k: reach, to: [cx + 10, cy - sz * 2.1 - 34 * (1 - tap) * (ph > 0 ? 1 : 0)] } })] });   // ревью 3 (#74): на крупном — чистый кубик (Маск входит в кадр на размытии вип-пана)
    if (r[0] && reach > .3) A.handShape(ctx, r[0].hl, 12 * r[0].s, r[0].aL, 'point', INK);
    ctx.restore(); },
  '2|GROK: Define funny.': x => { const { ctx, t, T, cam, solo, s } = x, tw = s.whip?.t ?? 1.38, tm = W_(x, 'Me', tw + .02);   // СВЕРХКРУПНО очки Grok (щурится, рот на его словах) -> вип-пан на MUSK крупно: на «Me» показывает пальцем на себя
    const v = whipV(x, { cx: 1030, cy: 800, k: 7.5 }, { cx: XA.CFG.muskAt[0] - 30, cy: 600, k: 1.9 }, tw), pt = E.outBack(clamp((t - tm + .1) / .25)), [mx, my] = XA.CFG.muskAt, fs = XA.CFG.muskFs;
    ctx.save(); shake(ctx, cam);
    const r = XA.office(ctx, v, t, T, { solo, blur: 3, items: [cubeItem(v, { t, squint: clamp(t / .3), expr: 'smug' })],
      cast: whipU(t, tw) < .35 ? [] : [muskX({ keys: [[0, 'neutral'], [tm, 'smug']], look: [-.3, .2], R: { k: pt, to: [mx - 20 * fs, my - 520 * fs] } })] });   // ревью 3 (#75): на сверхкрупном — только очки Grok, без руки-шеста и пятна корпуса
    if (r[0] && pt > .3) A.handShape(ctx, r[0].hr, 12 * r[0].s, Math.PI * 1.1, 'point', INK);
    ctx.restore(); },
  '2|USER: Grok, tell me a joke.': x => { const { ctx, t, T, cam, solo, s } = x, v = camView({ cx: 560, cy: 680, k: 2.0 }, cam, .2, .4), tj = W_(x, 'joke', s.snap ?? .74);   // СРЕДНИЙ инженер ночной смены сидит в профиль к своему монитору, телефон в левой кисти: большой палец правой стучит по экрану; на «joke» — смахивает «отправить», пузырь улетает
    const sent = E.outCubic(clamp((t - tj) / .3)), [sx, sy] = XA.CFG.seatL, fsU = XA.CFG.fs, ph = [sx + 92, sy - 142],   /* ревью 3 (#78): телефон у груди (не у подбородка) */ tap = t < tj ? 6 * Math.abs(Math.sin(t * 22)) : 0, sw = t > tj && t < tj + .25 ? (t - tj) / .25 : 0;
    ctx.save(); shake(ctx, cam);
    const r = XA.office(ctx, v, t, T, { solo, blur: 3, back: c => { XA.screen(c, v, 'L', PA.codeScreen({ k: .7 })); }, cast: [{ C: C.USER, at: XA.CFG.seatL, pin: 'seat', stance: 'sitR', view: 'side', facing: 1, sp: 'USER', light: XA.CFG.lightL,
      keys: [[0, 'talk'], [tj + .2, 'smile']], look: [.6, .8], L: { k: 1, to: ph }, R: { k: 1, to: [ph[0] + 2, ph[1] - 8 - tap - 30 * sw] },
      heldL: A.held(A.PROP.phone(PA.chatScreen({ title: 'GROK', lines: [['me', 'Grok, tell me a joke']], typing: t < tj ? clamp(t / tj) : 1 }), 44, 92), { abs: -Math.PI / 2 - .2, id: 'phone', scale: 1.3 }) }] });
    if (r[0] && !solo) A.handShape(ctx, r[0].hr, 12 * r[0].s, -Math.PI / 2 - .5, 'pointF', INK);   // ревью 3 (#78): большой палец правой кисти — на экране (поверх телефона)
    if (!solo && sent > 0 && sent < 1) { const P = toS(v, [ph[0], ph[1] - 120 - 300 * sent]); ctx.save(); ctx.globalAlpha = 1 - sent; ctx.fillStyle = '#2f7bf0'; ctx.beginPath(); ctx.roundRect(P[0] - 30, P[1] - 12, 60, 24, 10); ctx.fill(); ctx.restore(); }
    ctx.restore(); },
  "2|USER: That's not a joke.": x => { const { ctx, t, T, cam, solo, s } = x, tw = s.whip?.t ?? .9, tm = W_(x, 'me', EV(x, 0, 1.36)), [sx, sy] = XA.CFG.seatL;   // КРУПНО инженер хмурится (брови сведены, рот на его словах) -> вип-пан к кубику Grok: на «me» он трясётся от смеха 2–3 раза, рот на словах
    const v = whipV(x, { cx: 520, cy: 650, k: 2.6 }, { cx: 1000, cy: 790, k: 4.0 }, tw), gig = t > tm ? Math.abs(Math.sin((t - tm) * 14)) * Math.exp(-(t - tm) * 1.4) * 2.2 : 0, ph = [sx + 95, sy - 175];
    ctx.save(); shake(ctx, cam);
    XA.office(ctx, v, t, T, { solo, blur: 3, items: [{ y: 900, draw: c => { const [x0, y0, sz] = XA.CFG.cube, P = toS(v, [x0, y0]); c.save(); c.translate(10 * gig * Math.sin((t - tm) * 60), -14 * gig * v.k / 4); PA.grokCube(c, P[0], P[1], sz * v.k, { t, expr: 'smug', sq: 1 + .06 * gig }); c.restore(); } }],
      cast: [{ C: C.USER, at: XA.CFG.seatL, pin: 'seat', stance: 'sitR', view: 'threeQuarter', facing: 1, sp: 'USER', light: XA.CFG.lightL, keys: [[0, 'annoyed']], brows: [-6, -.8], look: [.2, .5], L: { k: 1, to: ph },
        heldL: A.held(A.PROP.phone(PA.chatScreen({ title: 'GROK', lines: [['me', 'tell me a joke'], ['bot', 'Your subscription renewed.']] }), 44, 92), { abs: -Math.PI / 2 - .2, id: 'phone', scale: 1.3 }) }] });
    ctx.restore(); },
  '2|Its name was Grok.': x => { const { ctx, t, T, cam, solo, s } = x, v = camView(XA.views.cube, cam, .1, .4), tg = W_(x, 'Grok', s.snap ?? .84);   // ВСТАВКА кубик на столе: на «Grok» на кубике печатаются буквы GROK
    if (solo) return; ctx.save(); shake(ctx, cam);
    XA.office(ctx, v, t, T, { items: [cubeItem(v, { t, expr: 'smug', letters: clamp((t - tg) / .45), look: [.3, .2] })] });
    ctx.restore(); },
  // ===== L15 завод снаружи (локация B) =====
  '2|He built one in Memphis': x => { const { ctx, t, T, cam, solo, s } = x, v = camView(CX.views.wide, cam, .25, .4), tm = W_(x, 'Memphis', EV(x, 0, .64)), tf = W_(x, 'factory', s.snap ?? 2.16);   // ОБЩИЙ завод ночью: на «factory» загораются окна-фрамуги цеха — в перспективе стены, между пилястрами, под карнизом (подпись MEMPHIS, TN — на подложке)
    if (solo) return; ctx.save(); shake(ctx, cam);
    CX.factory(ctx, v, t, { puff: tm });
    const trim = X => 418 - .12 * (X - 1000);
    FACADE_WIN.forEach((X, i) => { const u = E.outCubic(clamp((t - tf - i * .05) / .15)); if (u <= 0) return; const a = trim(X - 20) + 34, b = trim(X + 20) + 34, Q = [[X - 20, a], [X + 20, b], [X + 20, b + 48], [X - 20, a + 48]].map(q => toS(v, q));
      ctx.beginPath(); Q.forEach((q, j) => (j ? ctx.lineTo(...q) : ctx.moveTo(...q))); ctx.closePath(); ctx.fillStyle = `rgba(255,214,140,${.92 * u})`; ctx.fill(); ctx.strokeStyle = 'rgba(30,20,14,.9)'; ctx.lineWidth = 3 * v.k; ctx.stroke();
      const m0 = [(Q[0][0] + Q[1][0]) / 2, (Q[0][1] + Q[1][1]) / 2], m1 = [(Q[3][0] + Q[2][0]) / 2, (Q[3][1] + Q[2][1]) / 2]; ctx.beginPath(); ctx.moveTo(...m0); ctx.lineTo(...m1); ctx.stroke();
      glowSpot(ctx, (m0[0] + m1[0]) / 2, (m0[1] + m1[1]) / 2, 60 * v.k, '255,200,120', .3 * u); });
    ctx.restore(); A.caption(ctx, 'MEMPHIS, TN', t - tm); },
  // ===== L16 Colossus внутри (локация B) =====
  '2|He called it Colossus.': x => { const { ctx, t, T, cam, solo, s } = x, v = camView(CI.views.wide, cam, .2, .4), tc = W_(x, 'Colossus', s.snap ?? .46);   // ОБЩИЙ проход: на «Colossus» над проходом загорается надпись COLOSSUS (короб на подвесах)
    if (solo) return; ctx.save(); shake(ctx, cam);
    CI.scene(ctx, v, t, T, { over: c => neonSign(c, v, E.outCubic(clamp((t - tc) / .15)) * (t > tc && t < tc + .12 ? .6 : 1), t) });
    ctx.restore(); },
  '2|WORKER: Where does this one go?': x => { const { ctx, t, T, cam, solo, s } = x, v = camView({ cx: 1020, cy: 468, k: 2.5 }, { ...cam, dy: 0 }, .2, .1), tg = W_(x, 'go', EV(x, 1, .54)), P = [1080, 800], fs = CI.fsAt(800);   /* ревью 3 (#87): рабочий правее — потолочная лампа не над его головой (не «нимб») */   // ревью 2: средний по пояс — на «go» рабочий приседает и кисти уносят ящик вниз, за нижний край кадра (на пол), пустые кисти возвращаются   // СРЕДНИЙ рабочий держит ящик сервера двумя руками перед собой, озирается (голова влево-вправо); на «go» приседает, ставит ящик на пол, кисти отпускают, выпрямляется
    const dn = E.inOutCubic(clamp((t - tg) / .35)), up = E.inOutCubic(clamp((t - tg - .45) / .3)), sq = dn * (1 - up), hy = lerp(P[1] - 520 * fs, P[1] - 150 * fs, dn), rel = t > tg + .38;
    const look = t < tg ? Math.sin(t * 6) : .2, SV = 200;
    ctx.save(); shake(ctx, cam);
    CI.scene(ctx, v, t, T, { solo, top: (c) => { if (!rel) return; const B = toS(v, [P[0], P[1] + 6]); server(c, B[0] - SV * fs * v.k / 2, B[1] - SV * .42 * fs * v.k, SV * fs * v.k, t); A.track(c, 'server', B, 'placed'); },
      cast: [{ id: 'w', C: C.WORK, at: P, fs, view: 'threeQuarter', facing: look > 0 ? 1 : -1, sp: 'WORKER', keys: [[0, 'worried'], [tg + .3, 'neutral']], look: [look, -.1], turn: .15 * look,
        pose: { dy: 120 * sq * fs / .5 }, L: rel ? A.hand(t, [[tg + .38, [P[0] - 95 * fs, hy]], [tg + .7, null]]) : { k: 1, to: [P[0] - 95 * fs, hy] }, R: rel ? A.hand(t, [[tg + .38, [P[0] + 95 * fs, hy]], [tg + .7, null]]) : { k: 1, to: [P[0] + 95 * fs, hy] },
        after: (c, out) => { if (rel) return; const w = SV * out.s, mx = (out.hl[0] + out.hr[0]) / 2, my = (out.hl[1] + out.hr[1]) / 2; server(c, mx - w / 2, my - w * .21, w, t); for (const q of [out.hl, out.hr]) { c.fillStyle = INK; c.beginPath(); c.arc(q[0], q[1], 12 * out.s, 0, 7); c.fill(); } A.track(c, 'server', [mx, my], 'held'); } }] });
    ctx.restore(); },
  "2|FOREMAN: Wherever there's room.": x => { const { ctx, t, T, cam, solo, s } = x, tw = s.whip?.t ?? 1.61, P = [830, 790], WP = [1648, 820];   // КРУПНО бригадир по грудь машет рукой -> вип-пан: на «no room» рабочий втиснут боком в щель между стойками (ящик у его ног), плечи сжаты
    const v = whipV(x, { cx: 830, cy: 450, k: 3.1 }, { cx: 1580, cy: 560, k: 2.2 }, tw), wave = Math.sin(t * 11), wf = CI.fsAt(WP[1]);
    ctx.save(); shake(ctx, cam);
    CI.scene(ctx, v, t, T, { solo, top: c => { const B = toS(v, [WP[0] - 120, WP[1]]); server(c, B[0] - 100 * wf * v.k, B[1] - 84 * wf * v.k, 200 * wf * v.k, t); },
      cast: [{ id: 'f', C: C.FORE, at: P, fs: CI.fsAt(P[1]), view: 'threeQuarter', facing: 1, sp: 'FOREMAN', keys: [[0, 'order']], look: [.6, 0], R: { k: 1, to: [P[0] + 90 + 70 * wave, P[1] - 290 + 20 * Math.abs(wave)] } },   // ревью 2: взмахи кистью заметные
        { id: 'w', C: C.WORK, at: WP, fs: wf, view: 'side', facing: -1, sp: 'WORKER', keys: [[0, 'scared']], look: [-.6, -.2], pose: { sq: .25 }, L: { k: 1, to: [WP[0] - 20, WP[1] - 300 * wf] }, R: { k: 1, to: [WP[0] + 10, WP[1] - 310 * wf] } }],
      over: c => rackEdge(c, v) });
    ctx.restore(); },
  '2|FOREMAN: Make room.': x => { const { ctx, t, T, cam, solo, s } = x, tr = W_(x, 'room', EV(x, 0, .2)), v = camView({ cx: 1300, cy: 600, k: 2.1 }, cam, .1, .4);   // СРЕДНИЙ бригадир у стойки (по колено): на «room» пинает стойку — замах ногой назад, удар носком в низ стойки (искра в точке удара), отдача; стойка задвигается
    // ревью 2: пинок — своя нога (бедро–колено–стопа): замах назад 0,2 с, удар вперёд 0,12 с носком в стойку, отдача; руки вдоль тела (не крест-накрест); стойка сдвигается без чёрного шва
    const F = [1290, 800], fs = CI.fsAt(800), hit = t > tr ? Math.exp(-(t - tr) * 6) : 0, push = E.outCubic(clamp((t - tr) / .2)) * 14;
    const back = E.inOutSine(clamp((t - tr + .34) / .2)), fwd = E.inCubic(clamp((t - tr + .12) / .12)), rec = E.inOutSine(clamp((t - tr - .05) / .35));
    const ang = t < tr - .12 ? -.55 * back : t < tr + .05 ? lerp(-.55, .74, fwd) : lerp(.74, 0, rec), Lg = 335 * fs, hipP = [F[0] + 6, F[1] - Lg];
    const footP = [hipP[0] + Lg * Math.sin(ang), hipP[1] + Lg * Math.cos(ang)], kneeP = [hipP[0] + Lg * .5 * Math.sin(ang + .25 * Math.abs(ang)), hipP[1] + Lg * .5 * Math.cos(ang + .25 * Math.abs(ang))];
    const legs = c => { const ink = C.FORE.spec.colors.ink, sk = fs * v.k, P = q => toS(v, q); c.save(); c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = ink; c.lineWidth = 11 * sk;
      c.beginPath(); c.moveTo(...P([hipP[0] - 12, hipP[1]])); c.lineTo(...P([F[0] - 8, F[1]])); c.stroke(); c.beginPath(); c.moveTo(...P(hipP)); c.lineTo(...P(kneeP)); c.lineTo(...P(footP)); c.stroke();
      c.fillStyle = '#2a201a'; for (const [q, a] of [[[F[0] - 8, F[1]], 0], [footP, ang]]) { const Q = P(q); c.save(); c.translate(Q[0], Q[1]); c.rotate(-a * .6); c.beginPath(); c.ellipse(14 * sk, 0, 30 * sk, 13 * sk, 0, 0, 7); c.fill(); c.lineWidth = 3 * sk; c.stroke(); c.restore(); } c.restore(); };
    ctx.save(); ctx.translate(hit * 6 * Math.sin((t - tr) * 70), 0); shake(ctx, cam);
    CI.scene(ctx, v, t, T, { solo, under: c => { if (solo || push <= 0) return; const a = CI.A(); if (!a) return; const S0 = toS(v, [1400, 250]), S1 = toS(v, [1700, 830]);
        c.drawImage(a.plate, 1400, 250, 300, 580, S0[0] + push * v.k, S0[1], S1[0] - S0[0], S1[1] - S0[1]); },   // стойка сдвинулась вглубь (без чёрного зазора)
      cast: [{ id: 'f', C: C.FORE, at: F, fs, view: 'side', facing: 1, sp: 'FOREMAN', keys: [[0, 'order']], look: [.5, .3], pose: { legs: [], lean: -.04 * back * (1 - fwd) - .1 * hit }, before: legs }] });
    if (hit > 0) { const B = toS(v, [footP[0] + 22, footP[1]]); PA.spark(ctx, B[0], B[1], 110, hit); }
    ctx.restore(); },
  '2|Colossus. Built for Grok.': x => { const { ctx, t, T, cam, solo, s } = x, v = camView({ cx: 1470, cy: 470, k: 4.2 }, cam, .1, .4), tg = W_(x, 'Grok', s.snap ?? 1.5);   // СВЕРХКРУПНО дверца стойки: на «Grok» ладонь шлёпает бирку PROPERTY OF GROK — она ложится в плоскость дверцы (по 4 углам) и остаётся
    if (solo) return; const k = clamp((t - tg) / .08), Q = [[1424, 418], [1522, 410], [1524, 512], [1426, 520]];
    const Pc = toS(v, [1474, 466]), hk = A.hand(t, [[tg - .45, [Pc[0] + 500, H + 300]], [tg, Pc], [tg + .15, Pc], [tg + .55, [Pc[0] + 600, H + 400]]]);
    ctx.save(); shake(ctx, cam);
    CI.scene(ctx, v, t, T, {});
    if (k > 0) { A.quad(ctx, v, Q, 600, 330, (q, w, h) => { q.fillStyle = '#f2ead0'; q.fillRect(0, 0, w, h); q.strokeStyle = '#141014'; q.lineWidth = 12; q.strokeRect(6, 6, w - 12, h - 12);
        q.fillStyle = '#141014'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.font = "700 64px 'Courier New', monospace"; q.fillText('PROPERTY OF', w / 2, h * .3); q.font = "900 140px Bahnschrift, 'Arial Black', sans-serif"; q.fillText('GROK', w / 2, h * .68); }); A.track(ctx, 'tag', Pc, 'placed'); }
    if (t > tg - .45 && t < tg + .55) A.insertArm(ctx, { C: C.FORE, sh: [hk.to[0] + 520, hk.to[1] + 800], hand: hk.to, k: 4.6, grip: 'open', a: -2.4 });
    ctx.restore(); },
  // ===== L21 кабинет Альтмана (локация B) =====
  "2|to buy OpenAI's nonprofit outright.": x => { const { ctx, t, T, cam, solo, s } = x, v = camView({ cx: 1300, cy: 560, k: 1.15 }, { ...cam, dy: 0 }, .2, .15), to = W_(x, 'outright', s.snap ?? 2.16);   // ревью 3 (#94): кадр выше — запас над головой Альтмана   // ОБЩИЙ кабинет Альтмана ночью: справа дверь; на «outright» из щели под дверью вползает толстый конверт OFFER; Альтман на шорох поворачивает голову
    const sl = E.outCubic(clamp((t - to + .35) / .5)), P = AL.CFG.altman, turnK = E.inOutCubic(clamp((t - to - .15) / .3));
    ctx.save(); shake(ctx, cam);
    AL.scene(ctx, v, t, T, { solo, cast: [{ id: 'a', C: C.ALT, at: P, ...A.turn(t, to + .15, { view: 'threeQuarter', facing: -1 }, { view: 'threeQuarter', facing: 1 }, 6 / 30), sp: 'ALTMAN', keys: [[0, 'neutral'], [to + .2, 'question']], look: turnK > .5 ? [.6, .7] : [-.4, -.2] }],
      over: (c, vv) => { if (solo) return; const D0 = toS(v, [1760, 360]), D1 = toS(v, [2000, 945]); c.fillStyle = '#4a2c1a'; c.fillRect(D0[0], D0[1], D1[0] - D0[0], D1[1] - D0[1]); c.strokeStyle = '#1a0e08'; c.lineWidth = 8 * v.k; c.strokeRect(D0[0], D0[1], D1[0] - D0[0], D1[1] - D0[1]);
        c.fillStyle = '#c8a050'; c.beginPath(); c.arc(D0[0] + 30 * v.k, (D0[1] + D1[1]) / 2, 12 * v.k, 0, 7); c.fill(); c.fillStyle = 'rgba(255,220,160,.55)'; c.fillRect(D0[0], D1[1] - 6 * v.k, D1[0] - D0[0], 6 * v.k);   // дверь и полоска света в щели
        if (sl <= 0) return; const Q = toS(v, [1776, lerp(905, 1000, sl)]); c.save(); c.beginPath(); c.rect(0, D1[1], W, H); c.clip(); c.translate(Q[0], Q[1]); c.scale(1, .5); PA.envelope(c, 0, 0, 330 * v.k, 'OFFER', .02, { thick: true });   /* ревью 3 (#94): конверт крупнее */ c.restore(); A.track(c, 'envelope', Q, 'placed'); } });   // ревью 2: конверт вползает из щели ПОД дверью к нам (виден ниже кромки двери), целиком в кадре
    ctx.restore(); },
  '2|ALTMAN: No thank you.': x => { const { ctx, t, T, cam, solo, s } = x, tt = W_(x, 'Twitter', s.snap ?? 1.72), [ax, ay] = AL.CFG.altman, fs = AL.fsAt(ay);   // КРУПНО Альтман улыбается, смотрит вниз в телефон и печатает большим пальцем ответ; на «Twitter» кадр наезжает на экран — $9.74 BILLION крупно
    const PH = [ax + 40, ay - 470 * fs], push = E.inOutCubic(clamp((t - tt + .05) / .4)), v = camView(lerpView(AL.views.cu, { cx: PH[0] - 30, cy: ay - 700 * fs, k: 3.0 }, push), { ...cam, dy: 0 }, .2, .1),   // ревью 2: наезд держит голову Альтмана и телефон
      tap = Math.abs(Math.sin(t * 18)) * (t < tt ? 1 : 0);
    ctx.save(); shake(ctx, cam);
    AL.scene(ctx, v, t, T, { solo, blur: 3, cast: [{ id: 'a', C: C.ALT, at: [ax, ay], view: 'threeQuarter', facing: 1, sp: 'ALTMAN', keys: [[0, 'smile'], [tt, 'smirk']], look: [.3, .9],
      L: { k: 1, to: PH }, R: { k: 1, to: [PH[0] + 14, PH[1] - 34 * fs - 8 * tap] },
      heldL: A.held(A.PROP.phone((q, w, h) => { q.fillStyle = '#15181e'; q.fillRect(0, 0, w, h); q.textAlign = 'center'; q.textBaseline = 'middle';
        q.fillStyle = '#e8eef6'; q.font = `700 ${Math.round(w * .13)}px Bahnschrift, sans-serif`; q.fillText('Reply:', w / 2, h * .14);
        const typed = 'No thank you'.slice(0, Math.ceil(12 * clamp(t / 1))); q.font = `600 ${Math.round(w * .12)}px Bahnschrift, sans-serif`; q.fillText(typed, w / 2, h * .27, w * .9);
        const k = E.outBack(clamp((t - tt) / .25)); if (k > 0) { q.save(); q.translate(w / 2, h * .58); q.scale(k, k); q.fillStyle = '#1f6e3c'; q.beginPath(); q.roundRect(-w * .46, -h * .16, w * .92, h * .32, w * .06); q.fill();
          q.fillStyle = '#7dffa6'; q.font = `900 ${Math.round(w * .24)}px Bahnschrift, sans-serif`; q.fillText('$9.74', 0, -h * .055, w * .86); q.font = `900 ${Math.round(w * .16)}px Bahnschrift, sans-serif`; q.fillText('BILLION', 0, h * .08, w * .86); q.restore(); } }, 44, 92), { abs: -Math.PI / 2, id: 'phone', scale: 1.6 }) }] });
    ctx.restore(); },
  // ===== L12 суд =====
  '2|Meanwhile, Musk sued OpenAI and Altman': x => { const { ctx, t, T, cam, solo, s } = x, v = camView(CT.views.wide, cam, .2, .35), ts = W_(x, 'sued', EV(x, 1, .88)), tb = W_(x, 'business', EV(x, 2, 5.24));   // ОБЩИЙ зал суда: Маск передаёт толстый иск клерку (лысый, с бородой); на «sued» клерк штампует MUSK v. ALTMAN; на «business» на копилке (справа, на свободном краю стола) NONPROFIT -> FOR PROFIT
    const M = CT.CFG.musk, K = CT.CFG.clerk, hand = E.inOutCubic(clamp((t - ts + .7) / .5)), flip = clamp((t - tb) / .3), mid = [lerp(M[0] + 90, (M[0] + K[0]) / 2, hand), M[1] - 270];
    const st = A.press(t, { t0: ts, at: [mid[0] + 10, mid[1] - 26], fs: CT.fsAt(K[1]), from: [K[0] + 50, K[1] - 300], to: [K[0] + 50, K[1] - 300] });
    ctx.save(); shake(ctx, cam);
    const r = CT.court(ctx, v, t, T, { solo, items: [{ y: 740, draw: c => { const P = toS(v, [1330, 594]); PA.piggy(c, P[0], P[1], 92 * v.k, 'NONPROFIT', 'FOR PROFIT', flip); } }],
      cast: [{ C: C.MUSK, at: M, fs: CT.fsAt(M[1]), view: 'threeQuarter', facing: 1, sp: 'MUSK', keys: [[0, 'smug']], look: [.6, 0], R: { k: 1, to: [mid[0] - 30, mid[1] + 10] }, L: { k: 1, to: [mid[0] - 80, mid[1] + 20] } },
        { C: C.CLERK, at: K, fs: CT.fsAt(K[1]), view: 'threeQuarter', facing: -1, keys: [[0, 'stone']], look: [-.5, .3], L: { k: hand, to: [mid[0] + 50, mid[1] + 20] }, R: { k: st.k, to: st.to },
          heldR: A.held(A.PROP.stamp(), { abs: Math.PI / 2, id: 'stamp' }) }] });
    if (r[0]) { const sc = r[0].s, P = [(r[0].hr[0] + (r[1] ? r[1].hl[0] : r[0].hr[0])) / 2, r[0].hr[1] + 30 * sc];
      PA.lawsuit(ctx, P[0], P[1], 230 * sc, 0); if (st.mark) PA.stampText(ctx, P[0], P[1] - 230 * sc * .3, 170 * sc, 'MUSK v. ALTMAN', 1, -.1);
      for (const Q of [r[0].hr, r[0].hl, r[1]?.hl].filter(Boolean)) { ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(Q[0], Q[1], 12 * sc, 0, 7); ctx.fill(); } A.track(ctx, 'lawsuit', P, 'held'); }
    ctx.restore(); },
  '2|And this May, a jury threw out his lawsuit.': x => { const { ctx, t, T, cam, solo, s } = x, v = camView({ cx: 1060, cy: 560, k: 1.9 }, cam, .2, .4), tt = W_(x, 'threw', s.snap ?? 1.28);   // ОБЩИЙ суд: на «threw» молоток судьи бьёт по подставке (отскок); иск MUSK v. ALTMAN соскальзывает со стола секретаря, падает на пол — листы разлетаются и лежат
    const st = gavelSwing(t, tt), L = CT.CFG.ledge, u = clamp((t - tt - .05) / .5), fallY = 700, land = u >= 1;
    ctx.save(); ctx.translate(0, st.hit > 0 ? 6 * Math.exp(-st.hit * 12) * Math.sin(st.hit * 80) : 0); shake(ctx, cam);
    CT.court(ctx, v, t, T, { solo, back: c => plateGavelOff99(c, v), items: [{ y: 731, draw: c => soundBlock99(c, v, st.hit >= 0 && st.hit < .1 ? 1 : 0) }, { y: 735, draw: c => { const P = toS(v, [L[0] - 40 + 150 * Math.min(u, 1), lerp(L[1], fallY, E.inQuad ? u * u : u * u)]); c.save(); c.translate(P[0], P[1]); c.rotate(1.2 * Math.min(u, 1)); c.scale(1, land ? .45 : 1); PA.lawsuit(c, 0, 0, 70 * v.k, 0, 'COMPLAINT'); c.restore();
        if (u > .9) { for (let i = 0; i < 5; i++) { const q = clamp((t - tt - .5 - i * .03) / .35), a = -1.2 + i * .6, d = 30 + i * 18; const Q = toS(v, [L[0] + 110 + Math.cos(a) * d * q, fallY + 4 + Math.sin(a) * 6 * q]); c.save(); c.translate(Q[0], Q[1]); c.rotate(a * .4); c.scale(1, .45); c.fillStyle = '#f4f0e6'; c.fillRect(-18 * v.k, -24 * v.k, 36 * v.k, 48 * v.k); c.strokeStyle = 'rgba(0,0,0,.4)'; c.strokeRect(-18 * v.k, -24 * v.k, 36 * v.k, 48 * v.k); c.restore(); } }
        A.track(c, 'lawsuit', P, land ? 'lying' : 'air'); } }],
      cast: [judgeC({ R: { k: 1, to: st.hand }, heldR: A.held((q) => PA.gavel(q, 0, 0, 1, 0), { abs: st.a, id: 'gavel' }) })] });
    if (!solo && st.hit >= 0 && st.hit < .3) { const P = toS(v, [BLOCK99[0] + 50, BLOCK99[1]]); glowSpot(ctx, P[0] - 50, P[1], 80 * v.k, '255,240,200', .6 * (1 - st.hit / .3)); }
    ctx.restore(); },
  '2|Not on the merits.': x => { const { ctx, t, T, cam, solo, s } = x, v = camView({ cx: 960, cy: 540, k: 1 }, cam, .1, .3), tl = W_(x, 'long', s.snap ?? 2.47);   // ВСТАВКА календарь на столе: листки облетают по одному (2018 -> 2024); на «long» штамп TOO LATE
    // ворота мерцания (ch2_4, #100): было 6 листков по 0.3 с, каждый вылетал вбок белым за 3 кадра — пила яркости 3.1/с. Теперь 3 листка, по одному:
    // отрывается от корешка, плавно падает вниз с покачиванием и уходит из света лампы в тень (темнеет до тона стола) — средняя яркость кадра без скачков
    if (solo) return; ctx.save(); shake(ctx, cam);
    CT.court(ctx, camView(CT.views.ledge, cam, .1, .3), t, T, { blur: 6 });
    const pages = ['MARCH|2018', 'JAN|2020', 'JAN|2022', 'FEB|2024'], n = pages.length - 1, cw = 440, cx = W / 2, cy = H * .52, top = cw * 1.1 * (.5 - .16);
    const t0 = .25, step = Math.max(.3, tl - .3 - t0) / n, D = step * 1.12;
    ctx.fillStyle = '#2a1a10'; ctx.fillRect(cx - 280, cy + 250, 560, 40); ctx.fillStyle = 'rgba(0,0,0,.4)'; ctx.fillRect(cx - 300, cy + 288, 600, 14);   // подставка на столе
    const torn = Math.min(n, Math.max(0, Math.floor((t - t0) / step) + 1));   // сколько листков уже оторвано (верхний на блоке — следующий)
    PA.calendarPad(ctx, cx, cy, cw, pages, torn);
    for (let i = 0; i < n; i++) { const u = clamp((t - t0 - i * step) / D); if (u <= 0 || u >= 1) continue;
      const dir = i % 2 ? -1 : 1, lift = E.outCubic(clamp(u / .25)), q = clamp((u - .18) / .82), fall = Math.pow(q, 1.8);
      const dx = dir * (150 * q + 30 * Math.sin(q * Math.PI * 2)), dy = -14 * lift + 960 * fall, rot = dir * (.06 * lift + .45 * q + .08 * Math.sin(q * Math.PI * 2));
      // тень по доле листка, вышедшей за блок (e): над блоком листок белый, как листок под ним; вне блока — тон стола (бумага 242, стол ~63, тень 15):
      // 242·(1−s) + 15·s = 63 на вышедшей части и потеря яркости над блоком уравновешивают друг друга — средняя яркость кадра почти не меняется
      const e = 1 - Math.max(0, 1 - Math.abs(dx) / cw) * Math.max(0, 1 - Math.max(0, dy) / (cw * 1.1 * .84)), shade = .79 * e;
      ctx.save(); ctx.translate(cx + dx, cy - top + dy); ctx.rotate(rot); PA.calendarLeaf(ctx, 0, top, cw, pages[i], shade); ctx.restore(); }
    PA.stampText(ctx, W / 2, H * .6, 620, 'TOO LATE', E.outCubic(clamp((t - tl) / .15)), -.14);
    ctx.restore(); },
  '2|Musk called it "a calendar technicality"': x => { const { ctx, t, T, cam, solo, s } = x, v = camView(CT.views.exit, cam, .2, .4), tt = W_(x, 'technicality', EV(x, 0, 1.44)), ta = W_(x, 'appeal', EV(x, 1, 3.26));   // КРУПНО Маск у выхода (табличка EXIT над калиткой): на «technicality» закатывает глаза (зрачки вверх-вбок); на «appeal» поднимает папку APPEAL — кисть держит её за корешок
    const roll = gauss(t, tt + .3, .35), up = E.outBack(clamp((t - ta + .1) / .3)), P = CT.CFG.exitMusk, fs = CT.CFG.exitFs;
    ctx.save(); shake(ctx, cam);
    CT.court(ctx, v, t, T, { solo, back: c => { const E0 = toS(v, [1395, 640]); c.save(); c.fillStyle = '#0e3a1e'; c.strokeStyle = INK; c.lineWidth = 3 * v.k; c.beginPath(); c.roundRect(E0[0], E0[1], 90 * v.k, 34 * v.k, 4 * v.k); c.fill(); c.stroke();
        c.fillStyle = '#7dff9a'; c.shadowColor = '#7dff9a'; c.shadowBlur = 10 * v.k; c.font = `900 ${Math.round(24 * v.k)}px Bahnschrift, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('EXIT', E0[0] + 45 * v.k, E0[1] + 18 * v.k); c.restore(); },
      cast: [{ C: C.MUSK, at: P, fs, view: 'threeQuarter', facing: 1, sp: 'MUSK', keys: [[0, 'annoyed'], [ta, 'smug']], look: roll > .2 ? [.7, -1] : [-.3, .1], blinkOff: roll > .2, tilt: -.08 * roll,
        R: { k: 1, to: [lerp(P[0] + 60, P[0] + 100, up), lerp(P[1] - 230, P[1] - 390, up)] }, heldR: A.held(c => PA.folder(c, 0, -60, 170, 'APPEAL', .05), { abs: 0, id: 'folder' }) }] });
    ctx.restore(); },
  '2|A year later, he decided to do it himself.': x => { const { ctx, t, s } = x, tl = W_(x, 'later', EV(x, 0, .26)), th = W_(x, 'himself', EV(x, 1, 1.84));   // ШАБЛОН календарь: на «later» листок 2014 надрывается, к «himself» отрывается и, не теряя цвета, падает вниз из кадра с поворотом — под ним 2015
    TT.year(ctx, t, { dur: 1e6, pages: ['2015'] });
    const pull = clamp((t - tl) / .25) * .06, u = clamp((t - th + .3) / .7), cx = W / 2, cy = H * .53, pw = 640, ph = 720;
    if (u < 1) { ctx.save(); ctx.translate(cx - pw / 2, cy - ph / 2); ctx.rotate(pull + u * u * 1.1); ctx.translate(u * 60, u * u * 1400);
      ctx.fillStyle = 'rgba(2,3,8,.55)'; ctx.fillRect(16, 22, pw, ph); ctx.fillStyle = '#efe6d2'; ctx.fillRect(0, 0, pw, ph); ctx.lineWidth = 5; ctx.strokeStyle = '#1a1418'; ctx.strokeRect(0, 0, pw, ph);
      ctx.fillStyle = '#9a2a24'; ctx.fillRect(0, 0, pw, 150); ctx.strokeRect(0, 0, pw, 150); for (const dx of [-200, -70, 70, 200]) { ctx.fillStyle = '#16121a'; ctx.beginPath(); ctx.arc(pw / 2 + dx, 36, 13, 0, 6.283); ctx.fill(); }
      ctx.font = `800 230px ${NOIR_FONT.display}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = 'rgba(16,26,62,.25)'; ctx.fillText('2014', pw / 2 + 8, ph / 2 + 90, pw - 60); ctx.fillStyle = '#231a14'; ctx.fillText('2014', pw / 2, ph / 2 + 80, pw - 60);
      ctx.restore(); A.track(ctx, 'page2014', [cx + u * 60, cy + u * u * 1400], u > .9 ? 'gone' : 'held'); } },
  '2|A nonprofit, built as a counterweight to Google.': x => { const { ctx, t, s, d } = x, tc = EV(x, 1, W_(x, 'counterweight', 1.46));   // ШАБЛОН весы: шар GOOGLE тянет чашу вниз; на «counterweight» на правую чашу прыгает OpenAI — коромысло заметно качается и затухает
    TT.scale(ctx, t, { dur: d, max: .32, left: { label: 'GOOGLE', w: 10, r: 170 }, right: { label: 'OpenAI', w: 5, r: 80, at: tc } }); },
  '2|OpenAI later published his old emails.': x => { const { ctx, t, s } = x, te = EV(x, 1, W_(x, 'emails', 1.76));   // ШАБЛОН письма веером: 3 распечатки e-mail веером, на верхней — шапка From / To / Subject; на «emails» штамп PUBLISHED BY OPENAI целиком на бумаге
    docA(ctx, t, { head: 'letter', org: 'E-MAIL · 2017', title: 'RE: OPENAI', size: 36, fields: [['FROM', 'Elon Musk'], ['TO', 'Sam Altman, Greg Brockman'], ['SUBJECT', 'OpenAI']],
      lines: ['[[xxxxx xxx xxxxxxxx xx xxxxx]]', '[[xxxx xxxxxxx xxx xxxx xxxx]]', '[[xxxxxxx xxx xxxxx]]'], }, 2); stampAt(ctx, docPt(410, 900), 440, 'PUBLISHED BY OPENAI', clamp((t - te + .04) / .12), -.12); },
  "2|It didn't.": x => { const { ctx, t, d } = x;   // КАРТОЧКА «It didn't.»: трещина из #62 за текстом с хрустом лопается обратно — расходится, летят крошки
    const g = ctx.createRadialGradient(W / 2, H * .45, 0, W / 2, H * .45, W * .7); g.addColorStop(0, '#1c1e2a'); g.addColorStop(1, '#07080c'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    const sn = E.outBack(clamp((t - .2) / .18)), gap = lerp(6, 70, sn), X = W / 2, jit = t > .2 && t < .45 ? 6 * Math.sin(t * 120) : 0;
    ctx.save(); ctx.translate(jit, 0); ctx.fillStyle = '#000'; ctx.strokeStyle = 'rgba(255,214,140,.35)'; ctx.lineWidth = 3; ctx.beginPath();
    for (let y = 0; y <= H; y += 60) ctx.lineTo(X + (Math.sin(y * .05) + (y / 60) % 2 - .5) * gap * .6 - gap / 2, y); for (let y = H; y >= 0; y -= 60) ctx.lineTo(X + (Math.sin(y * .05) + (y / 60) % 2 - .5) * gap * .6 + gap / 2, y); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
    if (t > .2 && t < .9) { const u = t - .2; ctx.fillStyle = '#cfc6b4'; for (let i = 0; i < 14; i++) { const a = i * 2.39, r = 40 + 600 * u * (.5 + (i % 4) * .2); ctx.globalAlpha = 1; ctx.fillRect(X + Math.cos(a) * r, H * .5 + Math.sin(a) * r * .6 + 400 * u * u, 6, 6); } }
    const txt = "It didn't.", n = Math.ceil(txt.length * clamp((t - .3) / .35)); ctx.font = "700 110px 'Segoe Print', 'Comic Sans MS', cursive"; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = 'rgba(0,0,0,.6)'; ctx.fillText(txt.slice(0, n), W / 2 + 5, H * .47 + 6); ctx.fillStyle = '#f1e6cc'; ctx.fillText(txt.slice(0, n), W / 2, H * .47);
    const ul = E.outCubic(clamp((t - .75) / .3)); if (ul > 0) { const w = ctx.measureText("didn't.").width, x0 = W / 2 + ctx.measureText(txt).width / 2 - w; ctx.strokeStyle = '#c8231f'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(x0, H * .55); ctx.lineTo(x0 + w * ul, H * .55 + 4); ctx.stroke(); } },
  '2|In March 2023, Musk signed an open letter': x => { const { ctx, t, s } = x, tl = W_(x, 'letter', EV(x, 1, 2.94));   // ШАБЛОН открытое письмо: 2–3 читаемые строки; на «letter» рука Маска (рукав, манжета) ведёт ручкой подпись «Elon Musk» внизу письма — подпись в кадре
    docA(ctx, t, { head: 'letter', org: 'OPEN LETTER', title: 'PAUSE GIANT AI EXPERIMENTS', size: 32, lines: ['MARCH 2023', 'We call on all AI labs to immediately', 'pause for at least 6 months the training', 'of AI systems more powerful than GPT-4.', '', 'Signed:'] });
    const sig = A.pen({ text: 'Elon Musk', x: 330, y: 860, size: 60, col: '#1b2a5a', t0: tl - .55, dur: .7 });
    ctx.save(); ctx.translate(W / 2, H * .52); ctx.rotate(DOC.rot); ctx.scale(DOC.k, DOC.k); ctx.translate(-DOC.pw / 2, -DOC.ph / 2); sig.draw(ctx, t); ctx.restore();
    const tip = docPt(...sig.tip(clamp(t, sig.t0, sig.t1))), ks = 4.2, ang = -2.2, len = 68 * ks, g = [tip[0] - Math.cos(ang) * len, tip[1] - Math.sin(ang) * len];
    const hk = A.hand(t, [[sig.t0 - .5, [g[0] + 700, H + 300]], [sig.t0, g], [sig.t1, g], [sig.t1 + .45, [g[0] + 800, H + 400]]]), hp = t > sig.t0 && t < sig.t1 ? g : hk.to;
    if (t > sig.t0 - .5 && t < sig.t1 + .45) A.insertArm(ctx, { C: C.MUSK, sh: [hp[0] + 500, hp[1] + 760], hand: hp, k: ks, grip: 'fist', cuff: '#f6f4f0', held: A.held(A.PROP.pen('#141018', 66), { abs: ang, id: 'pen' }) }); },
  '2|asking the whole industry to pause training': x => { const { ctx, t, s } = x, ts = EV(x, 1, W_(x, 'six', 4.26));   // ШАБЛОН песочные часы с табличкой PAUSE: песок сыплется; на «six» струйка замирает, под часами встаёт «6 MONTHS»
    const g = ctx.createRadialGradient(W / 2, H * .2, 0, W / 2, H * .4, W * .7); g.addColorStop(0, '#2c2a30'); g.addColorStop(1, '#0a0a0e'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#2a1a10'; ctx.fillRect(0, H * .8, W, H * .2); ctx.fillStyle = 'rgba(255,190,110,.18)'; ctx.fillRect(0, H * .8, W, 3);
    const cx = W / 2, cy = H * .42, hh = 300, bw = 170, fr = clamp(Math.min(t, ts) / 6.5), frozen = t >= ts;
    ctx.save(); ctx.translate(cx, cy); ctx.lineJoin = 'round';
    const glass = () => { ctx.beginPath(); ctx.moveTo(-bw, -hh); ctx.bezierCurveTo(-bw, -40, -14, -30, -14, 0); ctx.bezierCurveTo(-14, 30, -bw, 40, -bw, hh); ctx.lineTo(bw, hh); ctx.bezierCurveTo(bw, 40, 14, 30, 14, 0); ctx.bezierCurveTo(14, -30, bw, -40, bw, -hh); ctx.closePath(); };
    glass(); ctx.fillStyle = 'rgba(200,220,240,.08)'; ctx.fill();
    ctx.save(); glass(); ctx.clip(); ctx.fillStyle = '#e0b866';
    const top = lerp(-hh * .78, -40, fr); ctx.fillRect(-bw, top, bw * 2, -top + 0); ctx.beginPath(); ctx.moveTo(-bw, hh); ctx.lineTo(bw, hh); ctx.lineTo(bw * .9, hh - 240 * fr); ctx.quadraticCurveTo(0, hh - 330 * fr, -bw * .9, hh - 240 * fr); ctx.closePath(); ctx.fill();
    if (!frozen || t < ts + .05) { ctx.fillRect(-3, 0, 6, hh - 240 * fr); } else { for (let i = 0; i < 6; i++) ctx.fillRect(-3, 30 + i * 32, 6, 10); }   // струйка; замерла — повисшие крупинки
    ctx.restore();
    glass(); ctx.lineWidth = 8; ctx.strokeStyle = '#141014'; ctx.stroke(); ctx.strokeStyle = 'rgba(255,255,255,.25)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-bw + 22, -hh + 30); ctx.lineTo(-bw + 22, -80); ctx.stroke();
    for (const y of [-hh - 26, hh]) { ctx.fillStyle = '#7a4a22'; ctx.fillRect(-bw - 40, y, (bw + 40) * 2, 26); ctx.strokeStyle = '#141014'; ctx.lineWidth = 5; ctx.strokeRect(-bw - 40, y, (bw + 40) * 2, 26); }
    for (const sx of [-1, 1]) { ctx.fillStyle = '#c9a04a'; ctx.fillRect(sx * (bw + 26) - 8, -hh, 16, hh * 2); ctx.strokeRect(sx * (bw + 26) - 8, -hh, 16, hh * 2); }
    ctx.fillStyle = '#f2ead6'; ctx.strokeStyle = '#141014'; ctx.lineWidth = 4; ctx.beginPath(); ctx.roundRect(-120, -32 - 8, 240, 64, 8); ctx.fill(); ctx.stroke();   // табличка PAUSE на перемычке
    ctx.fillStyle = '#a01818'; ctx.font = "900 44px Bahnschrift, 'Arial Black', sans-serif"; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('PAUSE', 0, -6); ctx.restore();
    const k = E.outBack(clamp((t - ts) / .35)); if (k > 0) { ctx.save(); ctx.translate(cx, cy + hh + 78); ctx.scale(k, k);   // ревью 3 (#67): «6 MONTHS» — на латунной табличке у подножия часов (не на полосе стола в углу)
      ctx.fillStyle = '#c9a04a'; ctx.strokeStyle = '#141014'; ctx.lineWidth = 5; ctx.beginPath(); ctx.roundRect(-230, -48, 460, 96, 10); ctx.fill(); ctx.stroke(); ctx.strokeStyle = 'rgba(255,240,200,.5)'; ctx.lineWidth = 3; ctx.strokeRect(-214, -34, 428, 68);
      ctx.font = `700 64px ${NOIR_FONT.display}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#2a1a0c'; ctx.fillText('6 MONTHS', 0, 3, 400); ctx.restore(); } },
  '2|That same month, his own AI company': x => { const { ctx, t, s } = x, tx = EV(x, 1, W_(x, 'X.AI', 2.76));   // СПЛИТ письмо / регистрация: слева письмо PAUSE, справа бланк STATE OF NEVADA — ARTICLES OF INCORPORATION; на «X.AI» штамп X.AI CORP — MARCH 2023 целиком на правом бланке
    const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#26201c'); g.addColorStop(1, '#120e0c'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    const sheet = (cx, a, head, title, lines) => { ctx.save(); ctx.translate(cx, H * .52); ctx.rotate(a); const w = 640, h = 820; ctx.fillStyle = 'rgba(0,0,0,.5)'; ctx.fillRect(-w / 2 + 14, -h / 2 + 18, w, h); ctx.fillStyle = '#f0e8d4'; ctx.fillRect(-w / 2, -h / 2, w, h); ctx.lineWidth = 4; ctx.strokeStyle = '#1a1418'; ctx.strokeRect(-w / 2, -h / 2, w, h);
      ctx.fillStyle = '#231a14'; ctx.textAlign = 'center'; ctx.font = `bold 26px ${NOIR_FONT.type}`; ctx.fillText(head, 0, -h / 2 + 70, w - 60); ctx.font = `bold 40px ${NOIR_FONT.type}`; ctx.fillText(title, 0, -h / 2 + 130, w - 60); ctx.fillRect(-w / 2 + 50, -h / 2 + 156, w - 100, 3);
      ctx.textAlign = 'left'; ctx.font = `bold 26px ${NOIR_FONT.type}`; lines.forEach((l, i) => { if (l === '~') { ctx.fillStyle = 'rgba(35,26,20,.28)'; ctx.fillRect(-w / 2 + 50, -h / 2 + 222 + i * 52, w - 140, 10); ctx.fillStyle = '#231a14'; } else ctx.fillText(l, -w / 2 + 50, -h / 2 + 230 + i * 52, w - 100); }); ctx.restore(); };
    sheet(W * .25, -.03, 'OPEN LETTER', 'PAUSE GIANT AI', ['EXPERIMENTS', 'MARCH 2023', '~', '~', '~', 'Signed: Elon Musk']);
    sheet(W * .75, .02, 'STATE OF NEVADA', 'ARTICLES OF', ['INCORPORATION', 'Name: X.AI CORP', 'Filed: MARCH 9, 2023', '~', '~', 'Director: E. MUSK']);
    ctx.fillStyle = '#000'; ctx.fillRect(W / 2 - 4, 0, 8, H);
    stampAt(ctx, [W * .75, H * .74], 470, 'X.AI CORP — MARCH 2023', clamp((t - tx + .04) / .12), -.1); },
  '2|And he gave Grok a home': x => { const { ctx, t, s } = x, tx = EV(x, 1, 2.2), to = EV(x, 2, 4.48);   // ШАБЛОН телефон X: лента X (логотип 𝕏 в шапке); на «X» кубик Grok (очки, ухмылка) запрыгивает карточкой в ленту; на «owned» в шапке экрана печатается OWNER: E. MUSK — не поверх постов
    const g = ctx.createRadialGradient(W / 2, H * .3, 0, W / 2, H * .5, W * .7); g.addColorStop(0, '#22242e'); g.addColorStop(1, '#08090c'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    const pw = 470, ph = 900, px = W / 2 - pw / 2, py = H / 2 - ph / 2 + 20;
    ctx.save(); ctx.fillStyle = 'rgba(0,0,0,.5)'; ctx.beginPath(); ctx.roundRect(px + 16, py + 22, pw, ph, 56); ctx.fill(); ctx.fillStyle = '#121216'; ctx.beginPath(); ctx.roundRect(px, py, pw, ph, 56); ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = '#000'; ctx.stroke();
    ctx.beginPath(); ctx.roundRect(px + 18, py + 18, pw - 36, ph - 36, 40); ctx.clip(); ctx.fillStyle = '#0b0c10'; ctx.fillRect(px, py, pw, ph);
    const hy = py + 18, hh = 130, ok = clamp((t - to) / .4);
    // ревью 2: лента прокручивается ПОД шапкой (раньше посты наезжали на шапку и закрывали «OWNER: E. MUSK»); посты — читаемые строки, не серые полосы
    const scroll = (t * 18) % 160, ins = E.outBack(clamp((t - tx) / .35), 1.6);
    const POSTS = [['Tech Daily', 'New model drops today.', 'Benchmarks inside'], ['Market Watch', 'Stocks close higher', 'on AI optimism'], ['Space Fan', 'Launch window opens', 'at dawn tomorrow'], ['Dev Notes', 'Shipping v2 tonight', 'wish us luck'], ['Night Owl', 'Who else is up?', ''], ['News Wire', 'Breaking: deal talks', 'continue']];
    ctx.save(); ctx.beginPath(); ctx.rect(px, hy + hh, pw, ph); ctx.clip();
    for (let i = 0; i < 6; i++) { const cy = hy + hh + 20 + i * 160 - scroll + (i >= 2 ? 170 * ins : 0); if (cy > py + ph) break; const [nm, l1, l2] = POSTS[i];
      ctx.fillStyle = '#1a1d24'; ctx.beginPath(); ctx.roundRect(px + 30, cy, pw - 60, 140, 14); ctx.fill(); ctx.fillStyle = ['#5a7ab8', '#b8785a', '#6ab88a', '#a86ab8', '#b8a85a', '#5ab0b8'][i]; ctx.beginPath(); ctx.arc(px + 80, cy + 40, 24, 0, 7); ctx.fill();
      ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#f2f2f2'; ctx.font = "800 24px Bahnschrift, sans-serif"; ctx.fillText(nm, px + 118, cy + 34);
      ctx.fillStyle = '#c4c8d2'; ctx.font = "500 24px Bahnschrift, sans-serif"; ctx.fillText(l1, px + 118, cy + 72, pw - 170); if (l2) ctx.fillText(l2, px + 118, cy + 104, pw - 170); }
    ctx.restore();
    ctx.fillStyle = '#16181e'; ctx.fillRect(px, hy, pw, hh); ctx.fillStyle = '#f2f2f2'; ctx.font = "900 64px 'Segoe UI Symbol', Arial"; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('𝕏', W / 2, hy + 48);
    if (ok > 0) { ctx.font = "800 30px Bahnschrift, sans-serif"; ctx.fillStyle = '#e8c86a'; ctx.fillText('OWNER: E. MUSK'.slice(0, Math.ceil(14 * ok)), W / 2, hy + 104); }
    if (ins > 0) { const cy = hy + hh + 20 + 2 * 160 - scroll; ctx.save(); ctx.translate(W / 2, cy + 80); ctx.scale(ins, ins); ctx.fillStyle = '#20242e'; ctx.strokeStyle = '#d4a548'; ctx.lineWidth = 4; ctx.beginPath(); ctx.roundRect(-pw / 2 + 30, -80, pw - 60, 160, 14); ctx.fill(); ctx.stroke();
      ctx.save(); ctx.translate(-pw / 2 + 110, 6); grokDraw(ctx, 48, { t, expr: 'smug', talk: 0 }); ctx.restore(); ctx.fillStyle = '#f2f2f2'; ctx.font = "800 40px Bahnschrift, sans-serif"; ctx.textAlign = 'left'; ctx.fillText('Grok', -pw / 2 + 190, -14); ctx.fillStyle = '#8a8f9a'; ctx.font = "600 24px Bahnschrift, sans-serif"; ctx.fillText('@grok · on X', -pw / 2 + 190, 26); ctx.restore(); }
    ctx.restore();
    A.insertArm(ctx, { sh: [px + pw + 420, H + 520], hand: [px + pw - 4, py + ph * .66], k: 4.2, grip: 'fist', a: Math.PI });   // телефон в руке: кисть держит правое ребро корпуса (рука снизу справа)
  },
  '2|GROK: Your subscription renewed.': x => { const { ctx, t, s } = x, tr = EV(x, 1, .48);   // ШАБЛОН чат на том же телефоне инженера: сначала синий пузырь вопроса «Grok, tell me a joke», затем ответ Grok; на «renewed» плашка SUBSCRIPTION RENEWED внутри экрана
    TT.phone(ctx, t, { header: 'GROK', bubbles: [{ from: 'YOU', side: 'r', text: 'Grok, tell me a joke', at: -1 }, { from: 'GROK', side: 'l', text: 'Your subscription renewed.', at: .05 }], banner: { text: 'SUBSCRIPTION RENEWED ✓', at: tr } }); },
  '2|Unanimously.': x => { const { ctx, t, s } = x, tu = EV(x, 0, .02) + .15;   // ШАБЛОН решение совета: 2–3 читаемые строки; в ряду подписей — имена членов совета; на «Unanimously» во все клетки разом падают галочки
    docA(ctx, t, { head: 'letter', org: 'OPENAI BOARD', title: 'RESOLUTION', size: 30, lines: ['The Board of Directors has reviewed', 'the unsolicited offer of $97.4 billion', 'and votes to REJECT it.', '', 'VOTE:'] });
    const names = ['B. Taylor', 'S. Altman', 'A. DAngelo', 'L. Summers', 'S. Desmond-H.', 'F. Simo'], y0 = 720;
    ctx.save(); ctx.translate(W / 2, H * .52); ctx.rotate(DOC.rot); ctx.scale(DOC.k, DOC.k); ctx.translate(-DOC.pw / 2, -DOC.ph / 2);
    names.forEach((n, i) => { const x = 80 + (i % 3) * 230, y = y0 + Math.floor(i / 3) * 120, k = E.outBack(clamp((t - tu) / .2));
      ctx.strokeStyle = '#231a14'; ctx.lineWidth = 3; ctx.strokeRect(x, y - 40, 44, 44); ctx.fillStyle = '#231a14'; ctx.font = `bold 24px ${NOIR_FONT.type}`; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText(n, x + 56, y - 18, 160);
      if (k > 0) { ctx.save(); ctx.translate(x + 22, y - 18 - 60 * (1 - k)); ctx.strokeStyle = '#1b6a2a'; ctx.lineWidth = 8; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-14, 0); ctx.lineTo(-3, 13); ctx.lineTo(20, -22); ctx.stroke(); ctx.restore(); } });
    ctx.restore(); },
};
// ---------- помощники ----------
const cubeItem = (v, o = {}) => ({ y: 900, draw: c => { const [x, y, s] = XA.CFG.cube, P = toS(v, [x, y]); PA.grokCube(c, P[0], P[1], s * v.k, o); } });
const muskX = (o = {}) => ({ C: C.MUSK, at: XA.CFG.muskAt, fs: XA.CFG.muskFs, y: XA.CFG.muskY, view: 'threeQuarter', facing: -1, sp: 'MUSK', light: XA.CFG.lightR, ...o });
const judgeC = (o = {}) => ({ C: C.JUDGE, at: CT.CFG.judge, fs: CT.CFG.judgeFs, pin: 'seat', stance: 'sitR', view: 'threeQuarter', facing: 1, keys: [[0, 'stone']], look: [.3, .3], y: 700, ...o });
// замах молотка судьи: кисть над скамьёй, удар в ts
// ревью 3 (#99): молоток «летал у плеча» (угол считался так, что голова уходила вбок в воздух, удар — мимо скамьи). Как в ch04 #164: кисть над верхом
// скамьи, молоток рисуется по −y (голова в направлении (sin a, −cos a)), замах назад и удар головой по своей подставке; нарисованный на плейте молоток закрыт.
const BLOCK99 = [1162, 431];
function gavelSwing(t, ts) { const hand = [1108, 405], up = 1.05, hit = Math.atan2(BLOCK99[0] - hand[0], -(BLOCK99[1] - hand[1]));
  const a = t < ts - .3 ? up : t < ts - .12 ? lerp(up, .5, E.inOutSine((t - ts + .3) / .18)) : t < ts ? lerp(.5, hit, E.inCubic((t - ts + .12) / .12)) : lerp(hit, lerp(hit, up, .35), E.outCubic(clamp((t - ts - .06) / .4)));
  return { hand, a, hit: t > ts ? t - ts : -1 }; }
function plateGavelOff99(c, v) { const a = CT.L.A(); if (!a) return; const P = toS(v, [0, 0]); c.save(); c.translate(P[0], P[1]); c.scale(v.k, v.k); c.drawImage(a.plate, 858, 349, 142, 46, 858, 395, 142, 46); c.restore(); }
function soundBlock99(c, v, sq = 0) { const P = toS(v, BLOCK99), s = v.k; c.save(); c.translate(P[0], P[1]); c.fillStyle = '#5a3a20'; c.strokeStyle = '#141014'; c.lineWidth = 1.6 * s;
  c.beginPath(); c.ellipse(0, 4 * s, 22 * s, 4 * s, 0, 0, 7); c.fill(); c.stroke(); c.beginPath(); c.roundRect(-20 * s, (sq * 1.5) * s, 40 * s, (7 - sq * 1.5) * s, 2 * s); c.fill(); c.stroke(); c.restore(); }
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
function onBoard(c, v, wipe) { const P = toS(v, [130, 400]), w = 255 * v.k, h = 300 * v.k, rows = ['SCALING →', 'GPT-3 ✓', 'safety?', 'trust?'], n = rows.length, q = wipe * n, cur = Math.floor(q), f = q - cur;
  c.save(); c.font = `700 ${Math.round(h * .1)}px 'Segoe Print', cursive`; c.fillStyle = '#1c2a6a'; c.textAlign = 'left';
  rows.forEach((s, i) => { const y = P[1] + h * (.18 + i * .2); if (i < cur) return; c.save(); if (i === cur && wipe > 0) { c.beginPath(); c.rect(P[0] + w * (.08 + .84 * f), y - h * .12, w, h * .2); c.clip(); } c.fillText(s, P[0] + w * .1, y, w * .8); c.restore(); });
  c.restore();
  if (wipe > 0 && wipe < 1) { const y = P[1] + h * (.16 + cur * .2), x = P[0] + w * (.08 + .84 * f), ew = 46 * v.k, eh = 20 * v.k;   // губка-стиралка
    c.save(); c.translate(x, y); c.rotate(-.06); c.fillStyle = '#3a3a42'; c.fillRect(-ew / 2, -eh / 2, ew, eh * .6); c.fillStyle = '#c8b48a'; c.fillRect(-ew / 2, eh * .1, ew, eh * .4); c.strokeStyle = INK; c.lineWidth = 2 * v.k; c.strokeRect(-ew / 2, -eh / 2, ew, eh); c.restore(); A.track(c, 'eraser', [x, y], 'held'); } }
// пыль в солнечном луче
function dust(c, v, t) { c.save(); c.globalCompositeOperation = 'screen'; for (let i = 0; i < 40; i++) { const h = (Math.sin(i * 91.7) * 43758.5) % 1, g = (Math.sin(i * 17.3) * 1234.5) % 1, x = (Math.abs(h) * 900 + 200 + Math.sin(t * .4 + i) * 30), y = (Math.abs(g) * 600 + 200 - t * 12 * (1 + i % 3)) % 800 + 150;
  const P = toS(v, [x, y]); c.fillStyle = 'rgba(255,240,200,.35)'; c.beginPath(); c.arc(P[0], P[1], (1.5 + i % 3) * v.k, 0, 7); c.fill(); } c.restore(); }

export const OVER = {
};
// вещи нарисованы в кадре (на доске, чеке, табличке, вывеске, экране, стойке, иске) — таблички ядра не нужны
export const SKIP_PROPS = { '2|Fast, cheeky': /GROK/, '2|In 2015 he co-founded a lab called OpenAI,': /OpenAI/, '2|Musk pledged up to a billion dollars.': /\$1,000/, '2|Under oath this year': /\$38/,
  '2|then suggested folding the lab into Tesla.': /OpenAI|TESLA/, '2|In 2018 he left the board.': /CO-CHAIR/, '2|Anthropic.': /ANTHROPIC/, '2|The pitch was simple': /CAREFUL/,
  '2|On TV he promised': /TRUTHGPT/, '2|Its name was Grok.': /GROK/, '2|He built one in Memphis': /MEMPHIS/, '2|He called it Colossus.': /COLOSSUS/,
  '2|Colossus. Built for Grok.': /PROPERTY/, '2|Meanwhile, Musk sued OpenAI and Altman': /MUSK v|NONPROFIT|FOR PROFIT/, '2|Not on the merits.': /TOO LATE/, "2|to buy OpenAI's nonprofit outright.": /OFFER/, '2|ALTMAN: No thank you.': /\$9\.74/, '2|Musk called it "a calendar technicality"': /APPEAL/,
  '2|OpenAI later published his old emails.': /PUBLISHED/, '2|That same month, his own AI company': /X\.AI/, '2|In March 2023, Musk signed an open letter': /Elon|PAUSE/, '2|And he gave Grok a home': /OWNER|GROK/ };
export const FLASH = {};
