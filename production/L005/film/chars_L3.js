// film/chars_L3.js — герои L003 «Nvidia без Дженсена» (assets_needed.md, раздел «Герои»). Каркас и одежда — помощники chars_L2.js
// (make, suit, hairHat …: руки с локтем, ноги с коленом, plantLegs .02), свет — noirShade в постановке (person(): light).
// Реальные люди узнаются одной-двумя деталями (причёска, очки, фирменная одежда) — без карикатуры лица, без унизительных черт.
// Каст по рисунку = по голосу (voice_fish/cast.json): пол и возраст рисунка совпадают с голосом роли (SP_OF внизу).
//
// БЕРЁМ как есть (рисунки L001/L002):
//   jensenB (2026, кожанка) — chars_B.js; jensen93 (1993: Denny's, Sega), jensen97 (2006/2012: тёмный свитер) — L001 chars_B;
//   chris, curtis (сооснователи, Denny's) — L001; waitress (Denny's) — L001; aide (AIDE, мужчина) — L001 chars.js (через chars.js);
//   engineer (ENGINEER) — L002 chars_A; boardMember (BOARD MEMBER, ж: серебристое каре, жемчуг) — chars_L2; clerk (суд) — L002 chars_A;
//   trader, trader2, photographer — chars.js; analyst1/2, editor — chars_L2; waiter (L001) — повар бургерной по assets_needed.md.
// ПРАВКА (от готовых):
//   engineer93   — ENGINEER в 1993–2006: та же стрижка, свитер с V-вырезом (вместо толстовки 2020-х)
//   exec         — EXEC (молодой, бодрый): от L002 staffer — рыжеватая стрижка; голубая рубашка, рукава закатаны, зелёный бейдж Nvidia
//   boardChair   — BOARD, председательствующая совета Nvidia (ж, зрелая): стальной пучок, очки для чтения, бордовый костюм
//   boardMember2 — BOARD MEMBER 2 (м, низкий, «дорогой»): лысый с тёмными висками, усы, тёмный костюм в полоску, золотой галстук
//   boardBg(i)   — фоновые члены совета Nvidia (i = 0..4, разные силуэты: кудри, хвост, венчик с очками, светлый взъерошенный, ёжик)
//   intelBoard   — BOARD у Intel (тот же голос BOARD, ж): тёмный пучок, круглые очки, тёмно-синий жакет
//   appleBoard   — BOARD у Apple 1985 (ж): светлые кудри 80-х, горчичный костюм; appleBg(i) — фон совета Apple 1985, тёплые 80-е
//   investor     — Thomas Ferguson (подпись, цитата): седой пробор, усы, коричневый костюм (от L001 investor)
//   congress(i)  — председатели комитетов Палаты (i = 0..2): седой с очками, лысый, каштановый зачёс (как L001 official)
//   jensenChef   — шеф-Дженсен: кожанка Дженсена + белый фартук (надпись NVIDIA по C.spec.apronK) + поварской колпак (C.spec.toqueOff — упал)
//   chefRival('GOOGLE'|'AMD') — конкуренты-шефы за стеклом: фартуки, бейдж с надписью; разные причёски
//   burgerCook   — повар бургерной: бумажная пилотка, фартук (L001 waiter — в официантской куртке — тоже есть: waiter)
// НОВЫЕ:
//   colette      — Колетт Кресс: светлое каре, тёмно-бирюзовый жакет, белая блуза, очки для чтения на цепочке (на груди)
//   jones        — Харви Джонс (первый председатель): густые белые волосы на пробор, без очков, тёмно-синий костюм, бордовый галстук
//   trump        — Дональд Трамп: светлая объёмная укладка, тёмно-синий костюм, белая рубашка, длинный красный галстук; шире в плечах; немой
//   jobs85       — Стив Джобс 1985: тёмные волосы до ушей с пробором, серый костюм, бабочка
//   jobs11       — Стив Джобс 2011: чёрная водолазка, круглые очки без оправы, короткие с проседью, щетина-борода; худой
//   cook11 / cook — Тим Кук 2011 / 2026: серебристый пробор и прямоугольные очки (2011) / белый ёжик (2026), прямоугольные очки без оправы, тёмная рубашка без галстука
//   lisaSu       — Лиза Су: чёрное каре с чёлкой, чёрный жакет поверх красной блузы; lisaSuRobe — красный боксёрский халат (AMD по C.spec.robeK)
//   chang        — Моррис Чанг (TSMC 2013): белый венчик, крупные очки в тёмной оправе, серый костюм, синий галстук
//   sega         — руководитель Sega 1993 (SEGA EXECUTIVE, без имени): чёрные с проседью на пробор, очки (снимает: pose.glassesOff 0..1), костюм
//   viewer       — VIEWER (молодой): каштановые взъерошенные, серо-синяя толстовка
//   cfoNv        — CFO Nvidia 2006: лысеющий с тёмными висками, круглые очки, голубая рубашка, зелёный галстук, жилет
//   cfoHp        — CFO HP 2010 (голос CFO — мужской): русые взъерошенные, светло-серый костюм, синий галстук. cfoHpF — тот же пост, женщина (факт: в 2010
//                  врио CEO HP стала финдиректор Кэти Лесьяк) — для неё нужен женский голос реплики #136 (решение Рауана, в отчёте)
//   cfoIntel     — CFO Intel 2018: тёмный пробор с проседью на висках, тёмно-синий костюм, голубой галстук
//   ceoOut('hp'|'intel') — уходящий CEO (снимается со спины, с коробкой — коробку несёт постановка): один рисунок, два костюма
//   actingAG     — исп. обязанности генпрокурора (без имени): тёмный ёжик, графитовый костюм, полосатый галстук
//   headhunter(0|1) — хедхантеры: серый тренч + тёмный ёжик (м) / угольный тренч + тёмный пучок (ж)
//   podcastHost  — ведущий подкаста: чёрный костюм, чёрный галстук, тёмный ёжик
//   gelsinger    — инженер, которого Intel вернул в 2021: белая каска с синей полосой, седина, очки без оправы, синяя рубашка
//   kimberly     — Kimberly Powell (только фото на доске): тёмно-каштановые каре, светлая блуза, серый жакет
//   alice        — Алиса Хуанг (только силуэт на фото; лицо не показываем) — рисунок движка alice(), на доске заливается тёмным
import { HATS, ell, alice as aliceEngine } from 'engine';
import { make, suit, tee, knit, shirtTie, polo, plaid, apron, dress, readers, hairHat as H, rectGlasses, roundGlasses, beard, both, SP_OF } from './chars_L2.js';
import { jensenB } from './chars_B.js';
import './chars_A.js';                                      // регистрирует HATS.LA_* (стрижка инженера)
import './chars_B.js';
export { jensenB, neighbor, accountant, staffer, googleBanker } from './chars_B.js';
export { engineer, clerk, lawyer, reporter, staffA, staffB, staffC } from './chars_A.js';
export { boardMember, editor, analyst1, analyst2, spokesman, fieldAgent1, fieldAgent2, person } from './chars_L2.js';
export { trader, trader2, photographer, aide } from './chars.js';
export { waiter, official } from '../../L001/film/chars.js';
import { official } from '../../L001/film/chars.js';

const TAU = Math.PI * 2, RX = 104;
const VIEWS = { threeQuarter: .3, side: .5, back: 0 };
const poly = (x, pts, fill, stroke, lw) => { x.beginPath(); x.moveTo(pts[0][0], pts[0][1]); for (const p of pts.slice(1)) p.length === 4 ? x.quadraticCurveTo(p[0], p[1], p[2], p[3]) : x.lineTo(p[0], p[1]); x.closePath(); if (fill) { x.fillStyle = fill; x.fill(); } if (stroke) { x.lineWidth = lw; x.strokeStyle = stroke; x.lineJoin = 'round'; x.stroke(); } };
const path = (x, pts, w, col) => { x.beginPath(); x.moveTo(pts[0][0], pts[0][1]); for (const p of pts.slice(1)) p.length === 4 ? x.quadraticCurveTo(p[0], p[1], p[2], p[3]) : x.lineTo(p[0], p[1]); x.lineWidth = w; x.lineCap = 'round'; x.lineJoin = 'round'; x.strokeStyle = col; x.stroke(); };
const lgrad = (x, x0, y0, x1, y1, stops) => { const g = x.createLinearGradient(x0, y0, x1, y1); stops.forEach(([o, c]) => g.addColorStop(o, c)); return g; };
const cloth = fn => (x, B, S, VW) => { x.save(); x.translate(B.cx, B.cy); x.scale(B.rx / RX, 1); fn(x, S, VW); x.restore(); };
const offOf = (VW, p) => (VW && VIEWS[VW.view] != null ? VW.facing * VIEWS[VW.view] * 126 : 0) + ((p && p.turn) || 0) * 126;
const isBack = VW => !!VW && VW.view === 'back';
const isSide = VW => !!VW && VW.view === 'side';
const capPath = (x, cap) => { x.beginPath(); x.moveTo(cap[0][0], cap[0][1]); for (const q of cap.slice(1)) q.length === 4 ? x.quadraticCurveTo(...q) : x.lineTo(...q); x.closePath(); };
const grad3 = (x, c) => lgrad(x, -130, -190, 120, -20, [[0, c[0]], [.5, c[1]], [1, c[2]]]);
// своя «шапка» волос: cap(o) — контур (o — сдвиг лица в 3/4), strands — пряди внутри, back — затылок
function capHair(x, S, VW, p, { cols, cap, strands, gloss = .3, back }) {
  const ink = S.colors.ink, o = offOf(VW, p) * .5;
  if (isBack(VW)) { const b = back || [[-136, 70], [-162, -112, -80, -170], [0, -192, 80, -170], [162, -112, 136, 70], [0, 130, -136, 70]]; poly(x, b, grad3(x, cols), ink, S.lw); return; }
  const c = cap(o); capPath(x, c); x.fillStyle = grad3(x, cols); x.fill(); x.lineWidth = S.lw; x.strokeStyle = ink; x.lineJoin = 'round'; x.stroke();
  if (strands) { x.save(); capPath(x, c); x.clip(); for (const s of strands(o)) path(x, s, 3.5, 'rgba(0,0,0,.3)'); x.restore(); }
  path(x, [[-84 + o * .3, -140], [-34 + o * .3, -164, 30 + o * .3, -160]], 7, `rgba(255,255,255,${gloss})`);
}
// глаза в кадре (как readers / rectGlasses chars_L2): центры с учётом 3/4
const eyesOf = (S, VW, p, dy = 2) => { const comp = VW ? (VW.view === 'side' ? .6 : .86) : 1, o = offOf(VW, p), ecx = (S.face.eyes[0].x + S.face.eyes[1].x) / 2; return S.face.eyes.map(e => [(e.x - ecx) * comp + ecx + o, e.y + dy]); };
// очки без оправы (Кук — прямоугольные, Джобс 2011 — круглые): тонкий контур линз, лёгкий блик, тонкая перемычка
function rimless(round) { return (x, S, VW, p) => { if (isBack(VW)) return; const E = eyesOf(S, VW, p);
  for (const [ex, ey] of E) { x.beginPath(); if (round) x.arc(ex, ey, 31, 0, TAU); else x.roundRect(ex - 36, ey - 20, 72, 40, 12); x.fillStyle = 'rgba(190,215,235,.14)'; x.fill(); x.lineWidth = 2.6; x.strokeStyle = 'rgba(40,40,50,.75)'; x.stroke(); path(x, [[ex - 16, ey - 6], [ex - 6, ey - 14]], 3, 'rgba(255,255,255,.45)'); }
  path(x, [[E[0][0] + (round ? 31 : 36), E[0][1] - 4], [(E[0][0] + E[1][0]) / 2, E[0][1] - 12, E[1][0] - (round ? 31 : 36), E[1][1] - 4]], 3.5, 'rgba(40,40,50,.85)'); }; }
// крупные очки в тёмной оправе (Моррис Чанг)
function bigGlasses(x, S, VW, p) { if (isBack(VW)) return; const ink = S.colors.ink, E = eyesOf(S, VW, p, 6);
  for (const [ex, ey] of E) { x.beginPath(); x.roundRect(ex - 42, ey - 30, 84, 58, [12, 12, 20, 20]); x.fillStyle = 'rgba(175,205,225,.18)'; x.fill(); x.lineWidth = 8; x.strokeStyle = ink; x.stroke(); path(x, [[ex - 24, ey - 12], [ex - 10, ey - 22]], 3.5, 'rgba(255,255,255,.4)'); }
  path(x, [[E[0][0] + 42, E[0][1] - 10], [(E[0][0] + E[1][0]) / 2, E[0][1] - 18, E[1][0] - 42, E[1][1] - 10]], 6, ink); }
// очки, которые снимают (Sega): pose.glassesOff 0..1 — очки уходят вниз и пропадают (кисть с очками рисует постановка: act.held)
function removable(fn) { return (x, S, VW, p) => { const k = (p && p.glassesOff) || 0; if (k >= .5) return; x.save(); x.translate(0, k * 60); x.globalAlpha = 1 - k * 2; fn(x, S, VW, p); x.restore(); }; }
// щетина-борода (Джобс 2011): короткая, седеющая, по линии челюсти и над губой (рот открыт)
function stubble(x, S, VW, p) { if (isBack(VW)) return; const o = offOf(VW, p), h = S.head, rx = h.rx, ry = h.ry, ix = o * .25;
  x.save(); x.beginPath(); x.ellipse(0, 0, rx - 3, ry - 3, 0, 0, TAU); x.clip();
  const g = x.createLinearGradient(0, 30, 0, 60); g.addColorStop(0, 'rgba(70,66,64,0)'); g.addColorStop(1, 'rgba(70,66,64,.55)');
  x.beginPath(); x.rect(-rx - 6, 30, rx * 2 + 12, ry + 12); x.ellipse(ix, 0, rx - 18, ry - 30, 0, 0, TAU); x.fillStyle = g; x.fill('evenodd');
  for (let i = 0; i < 26; i++) { const a = Math.PI * (.12 + i * .03), px = ix + Math.cos(a) * (rx - 12), py = Math.sin(a) * (ry - 18); if (py < 32) continue; x.fillStyle = 'rgba(40,38,36,.4)'; x.beginPath(); x.arc(px, py, 2.6, 0, TAU); x.fill(); }
  x.restore();
  x.beginPath(); x.moveTo(-30 + o, 40); x.quadraticCurveTo(o, 30, 30 + o, 40); x.lineWidth = 7; x.strokeStyle = 'rgba(70,66,64,.45)'; x.lineCap = 'round'; x.stroke(); }

// ---------- причёски ----------
// Трамп: светлая объёмная укладка — высокий объём над лбом, прядь зачёсана вперёд-вбок, затылок короткий
const TRUMP_C = ['#f6e2a4', '#dcb862', '#9c7634'];
function trumpHair(x, S, VW, p) {
  const f = VW ? VW.facing : 0;
  capHair(x, S, VW, p, { cols: TRUMP_C, gloss: .45,
    back: [[-138, 30], [-164, -120, -84, -184], [0, -200, 84, -184], [164, -120, 138, 30], [0, 70, -138, 30]],
    cap: o => [[-138, -10], [-170, -110, -100, -176], [-40, -206, 40, -200], [130, -190, 160, -110], [142, -10], [128, -48],
      [118, -82, o + 70, -94], [o + 20, -100, o - 30, -88], [o - 80, -76, o - 112, -88], [o - 140, -96, -150, -56], [-140, -36]],
    strands: o => [[[o + 100, -120], [o + 20, -150, o - 110, -110]], [[o + 80, -150], [o - 10, -178, o - 120, -140]], [[o + 120, -96], [o + 40, -124, o - 60, -100]]] });
}
// Джобс 1985: тёмные волосы до ушей, пробор слева, прядь на лоб
const JOBS85_C = ['#6a4a34', '#3a2618', '#160c06'];
const jobs85Hair = (x, S, VW, p) => capHair(x, S, VW, p, { cols: JOBS85_C, gloss: .25,
  back: [[-140, 40], [-166, -112, -84, -176], [0, -196, 84, -176], [166, -112, 140, 40], [0, 80, -140, 40]],
  cap: o => [[-144, 20], [-174, -100, -100, -168], [-30, -196, 50, -186], [150, -160, 158, -60], [146, 20], [128, 22], [130, -40, 112, -70],
    [o + 70, -104, o + 10, -96], [o - 40, -84, o - 92, -60], [-118, -40, -126, 22]],
  strands: o => [[[o - 50, -150], [o - 10, -120, o + 60, -100]], [[o - 90, -140], [o - 60, -100, o - 20, -90]], [[o + 30, -170], [o + 70, -140, o + 110, -110]]] });
// Лиза Су: чёрное каре до подбородка с прямой чёлкой
const LISA_C = ['#3a3440', '#141016', '#040306'];
function lisaHair(x, S, VW, p) {
  capHair(x, S, VW, p, { cols: LISA_C, gloss: .4,
    back: [[-152, 70], [-176, -100, -96, -164], [0, -186, 96, -164], [176, -100, 152, 70], [0, 110, -152, 70]],
    cap: o => [[-156, 70], [-182, -96, -98, -164], [0, -190, 98, -164], [182, -96, 156, 70], [122, 74], [128, -10, 112, -54],
      [o + 70, -60], [o + 20, -56], [o - 30, -58], [o - 80, -56], [-114, -54], [-128, -10, -122, 74]],
    strands: o => [[[o - 60, -60], [o - 56, -120, o - 30, -168]], [[o + 10, -58], [o + 12, -120, o + 30, -172]], [[o + 70, -62], [o + 76, -120, o + 90, -160]]] });
}
HATS.L3_colette = H({ style: 'bob', light: '#f6e2b0', mid: '#d2b06c', dark: '#8e7038', gloss: .5 });
HATS.L3_jones = H({ style: 'part', light: '#ffffff', mid: '#e2e2e4', dark: '#a8a8ae', gloss: .55 });
HATS.L3_trump = (x, Hd, S, VW, p) => trumpHair(x, S, VW, p);
HATS.L3_jobs85 = (x, Hd, S, VW, p) => jobs85Hair(x, S, VW, p);
HATS.L3_jobs11 = H({ style: 'buzz', light: '#8a8684', mid: '#5c5856', dark: '#2e2c2a', gloss: .15 }, both(rimless(true), stubble));
HATS.L3_cook11 = H({ style: 'part', light: '#f2f2f4', mid: '#c2c2c8', dark: '#84848c', gloss: .45 }, rectGlasses);   // ревью 2 #195 (утв. 2026-11-23): серебристый пробор + прямоугольные очки — отличим от Джобса 2011
HATS.L3_cook = H({ style: 'buzz', light: '#f4f4f6', mid: '#d4d4d8', dark: '#9a9aa0', gloss: .3 }, rimless(false));
HATS.L3_lisa = (x, Hd, S, VW, p) => lisaHair(x, S, VW, p);
HATS.L3_chang = H({ style: 'fringeBald', light: '#ffffff', mid: '#dcdcde', dark: '#a0a0a6' }, bigGlasses);
HATS.L3_sega = H({ style: 'part', light: '#a8a6ac', mid: '#6a6870', dark: '#2e2c32', gloss: .35 }, removable(roundGlasses));   // проседь + круглые очки: не Дженсен 1993 (чёрный пробор, прямоугольные)
HATS.L3_viewer = H({ style: 'messy', light: '#9a7454', mid: '#6a4a30', dark: '#34220e', gloss: .2 });
HATS.L3_cfoNv = H({ style: 'bald', light: '#5a4a3e', mid: '#3a2c22', dark: '#1a120c' }, roundGlasses);
HATS.L3_cfoHp = H({ style: 'messy', light: '#b08a64', mid: '#7a5a3a', dark: '#3e2a16', gloss: .2 });   // не ёжик: ёжик с проседью — у Кука (lint_cast)
HATS.L3_cfoHpF = H({ style: 'bob', light: '#8a6a50', mid: '#5c4430', dark: '#2a1c10', gloss: .35 });
HATS.L3_cfoIntel = H({ style: 'part', light: '#5a5458', mid: '#2e2a2e', dark: '#0e0c0e', gloss: .3 });
HATS.L3_ceoOut = H({ style: 'part', light: '#4a4440', mid: '#26221e', dark: '#0c0a08', gloss: .3 });
HATS.L3_ag = H({ style: 'buzz', light: '#4a4038', mid: '#28201a', dark: '#0e0a08', gloss: .1 });
HATS.L3_hh0 = H({ style: 'buzz', light: '#3a3638', mid: '#1c1a1c', dark: '#080708', gloss: .1 });
HATS.L3_hh1 = H({ style: 'bun', light: '#3e3430', mid: '#1e1614', dark: '#0a0606', gloss: .35 });
HATS.L3_podcast = H({ style: 'buzz', light: '#2e2a2c', mid: '#141214', dark: '#040304', gloss: .1 });
HATS.L3_kim = H({ style: 'bob', light: '#9a6a48', mid: '#6a4428', dark: '#1e120a', gloss: .35 });
HATS.L3_chair = H({ style: 'bun', light: '#c8cacf', mid: '#8e9098', dark: '#54565e', gloss: .4 }, readers);
HATS.L3_bm2 = H({ style: 'bald', light: '#4a3a30', mid: '#2a201a', dark: '#0e0a08' });
HATS.L3_intelBoard = H({ style: 'bun', light: '#5a4034', mid: '#2e1e16', dark: '#0e0806', gloss: .3 }, roundGlasses);
HATS.L3_appleBoard = H({ style: 'curly', light: '#e8c890', mid: '#c09858', dark: '#7a5a2a', gloss: .25 });   // химия 80-х: пышная шапка светлых кудрей
HATS.L3_exec = HATS.LBB_staffer;
HATS.L3_eng93 = HATS.LA_eng;
HATS.L3_investor = H({ style: 'part', light: '#d8d8dc', mid: '#a8a8ae', dark: '#66666c', gloss: .4 });
HATS.L3_waitress = H({ style: 'bun', light: '#c8642a', mid: '#9a4a1c', dark: '#5a2a0c', gloss: .35 });
// фон совета Nvidia и Apple 1985: разные силуэты (ревью L002 S14: массовка не похожа на главных и друг на друга)
const BG = [
  ['L3_bg0', { style: 'curly', light: '#4a3a30', mid: '#261c16', dark: '#0e0a08', gloss: .15 }, null],
  ['L3_bg1', { style: 'bun', light: '#c87a4a', mid: '#9a4e24', dark: '#5a2a0c', gloss: .3 }, null],
  ['L3_bg2', { style: 'fringeBald', light: '#d8d8d8', mid: '#a8a8a8', dark: '#6a6a6a' }, roundGlasses],
  ['L3_bg3', { style: 'messy', light: '#f0dc9a', mid: '#c8aa5c', dark: '#7a6230', gloss: .3 }, null],
  ['L3_bg4', { style: 'buzz', light: '#3a3a3e', mid: '#1a1a1e', dark: '#08080a', gloss: .1 }, null],
  ['L3_a85_0', { style: 'messy', light: '#8a6a4a', mid: '#5a3e24', dark: '#2a1a0a', gloss: .2 }, null],
  ['L3_a85_1', { style: 'fringeBald', light: '#c8b8a0', mid: '#8a7a64', dark: '#4a3e30' }, rectGlasses],
  ['L3_a85_2', { style: 'bob', light: '#5a3a28', mid: '#3a2214', dark: '#1a0c06', gloss: .3 }, null],
];
for (const [k, st, ex] of BG) HATS[k] = H(st, ex);
// поварской колпак (шеф): высокий белый, складки; C.spec.toqueOff — колпак упал (не рисуется)
function toque(x, S, VW, p) { if (S.toqueOff) return; const ink = S.colors.ink, o = offOf(VW, p) * .25;
  x.save(); x.translate(o, 0);
  for (const [cx, cy, r] of [[-70, -250, 70], [0, -280, 78], [70, -250, 70], [-30, -300, 60], [40, -305, 60]]) { x.beginPath(); x.arc(cx, cy, r + 5, 0, TAU); x.fillStyle = ink; x.fill(); }
  for (const [cx, cy, r] of [[-70, -250, 70], [0, -280, 78], [70, -250, 70], [-30, -300, 60], [40, -305, 60]]) { x.beginPath(); x.arc(cx, cy, r, 0, TAU); x.fillStyle = '#f6f4ee'; x.fill(); }
  poly(x, [[-122, -110], [-118, -200], [118, -200], [122, -110]], '#ffffff', ink, S.lw);
  for (const k of [-60, 0, 60]) path(x, [[k, -196], [k * 1.05, -116]], 3, 'rgba(0,0,0,.14)');
  path(x, [[-90, -300], [-40, -350, 20, -340]], 7, 'rgba(255,255,255,.9)'); x.restore(); }
// бумажная пилотка (повар бургерной)
function paperCap(x, S, VW, p) { const ink = S.colors.ink, o = offOf(VW, p) * .2; poly(x, [[-128 + o, -100], [-100 + o, -170], [110 + o, -170], [130 + o, -100]], '#f4f2ec', ink, S.lw); path(x, [[-120 + o, -118], [122 + o, -118]], 10, '#c8342a'); }
// каска (инженер Intel 2021): белая, синяя полоса, козырёк
function hardHat(x, S, VW, p) { const ink = S.colors.ink, o = offOf(VW, p) * .3;
  x.beginPath(); x.moveTo(-150 + o, -84); x.quadraticCurveTo(-150 + o, -232, o, -236); x.quadraticCurveTo(150 + o, -232, 150 + o, -84); x.closePath(); x.fillStyle = lgrad(x, -120, -230, 120, -90, [[0, '#ffffff'], [.6, '#e4e6ea'], [1, '#a8acb4']]); x.fill(); x.lineWidth = S.lw; x.strokeStyle = ink; x.stroke();
  path(x, [[o, -232], [o, -90]], 16, '#2a5aa8'); poly(x, [[-176 + o, -96], [176 + o, -96], [168 + o, -74], [-168 + o, -74]], '#f0f0f2', ink, S.lw * .8); }
HATS.L3_chef = (x, Hd, S, VW, p) => { HATS.L_jensen(x, Hd, S, VW, p); toque(x, S, VW, p); };
HATS.L3_rivalG = (x, Hd, S, VW, p) => { H({ style: 'part', light: '#5a4636', mid: '#33261c', dark: '#140e0a' })(x, Hd, S, VW, p); toque(x, S, VW, p); };
HATS.L3_rivalA = (x, Hd, S, VW, p) => { H({ style: 'bun', light: '#2e2a2c', mid: '#141214', dark: '#040304' })(x, Hd, S, VW, p); toque(x, S, VW, p); };
HATS.L3_burger = (x, Hd, S, VW, p) => { H({ style: 'messy', light: '#e0a066', mid: '#b0642e', dark: '#5e3016', gloss: .2 })(x, Hd, S, VW, p); paperCap(x, S, VW, p); };
HATS.L3_gelsinger = (x, Hd, S, VW, p) => { H({ style: 'buzz', light: '#d8d8dc', mid: '#a8a8ae', dark: '#6a6a70' }, rimless(false))(x, Hd, S, VW, p); hardHat(x, S, VW, p); };

// ---------- одежда ----------
// жакет поверх блузы + очки для чтения на цепочке (Колетт)
const jacketChain = (lapel, blouse) => cloth((x, S, VW) => { const ink = S.colors.ink;
  if (isBack(VW)) { path(x, [[0, -150], [0, 160]], 3, 'rgba(0,0,0,.45)'); path(x, [[-40, -150], [0, -142], [40, -150]], 2, '#d8c070'); return; }
  poly(x, [[-36, -150], [36, -150], [0, -30]], blouse, null); path(x, [[-26, -150], [0, -126], [26, -150]], 4, 'rgba(0,0,0,.18)');
  poly(x, [[-36, -150], [-88, -136], [-62, -92], [-30, 10], [0, -30]], lapel, ink, 4); poly(x, [[36, -150], [88, -136], [62, -92], [30, 10], [0, -30]], lapel, ink, 4);
  for (const py of [40, 90]) ell(x, 0, py, 6.5, 6.5, '#121218', ink, 2.5);
  if (isSide(VW)) return;
  path(x, [[-30, -150], [-20, -110, -14, -72]], 2.2, '#d8c070'); path(x, [[30, -150], [20, -110, 14, -72]], 2.2, '#d8c070');   // цепочка
  for (const sd of [-1, 1]) { x.beginPath(); x.roundRect(sd * 16 - 15, -76, 30, 18, [3, 3, 8, 8]); x.fillStyle = 'rgba(190,215,235,.35)'; x.fill(); x.lineWidth = 3.5; x.strokeStyle = ink; x.stroke(); }
  path(x, [[-1, -70], [1, -70]], 3, ink); path(x, [[-90, -60], [-100, 0, -90, 60]], 10, 'rgba(210,220,240,.12)'); });
// костюм с длинным галстуком (Трамп): галстук ниже пояса
const longTie = (lapel, tie) => cloth((x, S, VW) => { const ink = S.colors.ink;
  if (isBack(VW)) { path(x, [[0, -150], [0, 160]], 3, 'rgba(0,0,0,.45)'); return; }
  poly(x, [[-34, -150], [34, -150], [0, -10]], '#f8f6f2', null);
  poly(x, [[-10, -142], [10, -142], [12, -124], [-12, -124]], '#a81c24', ink, 2.5); poly(x, [[-13, -124], [13, -124], [10, 96], [0, 112], [-10, 96]], tie, ink, 2.5); path(x, [[-3, -118], [-2, 80]], 3, 'rgba(255,255,255,.18)');
  poly(x, [[-34, -150], [-88, -134], [-64, -90], [-26, 30], [-12, -10]], lapel, ink, 4); poly(x, [[34, -150], [88, -134], [64, -90], [26, 30], [12, -10]], lapel, ink, 4);
  path(x, [[-80, -128], [-52, -40]], 3, 'rgba(220,220,235,.22)'); for (const py of [50, 100]) ell(x, 22, py, 6.5, 6.5, '#121218', ink, 2.5);
  path(x, [[-90, -60], [-100, 0, -90, 60]], 10, 'rgba(210,220,240,.12)'); });
// костюм с бабочкой (Джобс 1985)
const bowSuit = (lapel, bow) => cloth((x, S, VW) => { const ink = S.colors.ink;
  if (isBack(VW)) { path(x, [[0, -150], [0, 160]], 3, 'rgba(0,0,0,.45)'); return; }
  poly(x, [[-34, -150], [34, -150], [0, -40]], '#f6f4ee', null);
  poly(x, [[-4, -136], [-36, -150], [-36, -120]], bow, ink, 2.5); poly(x, [[4, -136], [36, -150], [36, -120]], bow, ink, 2.5); ell(x, 0, -135, 7, 7, bow, ink, 2.5);
  poly(x, [[-34, -150], [-84, -136], [-60, -92], [-30, 0], [0, -40]], lapel, ink, 4); poly(x, [[34, -150], [84, -136], [60, -92], [30, 0], [0, -40]], lapel, ink, 4);
  for (const py of [24, 74]) ell(x, 0, py, 6.5, 6.5, '#121218', ink, 2.5); path(x, [[-90, -60], [-100, 0, -90, 60]], 10, 'rgba(210,220,240,.12)'); });
// водолазка (Джобс 2011): высокий ворот, рубчик
const turtleneck = cloth((x, S, VW) => { const ink = S.colors.ink;
  poly(x, [[-46, -160], [46, -160], [42, -122], [-42, -122]], '#16161a', ink, 3.5);
  for (const yy of [-150, -140, -130]) path(x, [[-40, yy], [40, yy]], 1.6, 'rgba(255,255,255,.1)');
  if (isBack(VW)) return; path(x, [[-84, -60], [-94, 0, -84, 60]], 9, 'rgba(255,255,255,.08)'); });
// рубашка без галстука, расстёгнутый ворот (Кук)
const openShirt = (col, dark) => cloth((x, S, VW) => { const ink = S.colors.ink; if (isBack(VW)) { path(x, [[0, -150], [0, 160]], 3, 'rgba(0,0,0,.35)'); return; }
  poly(x, [[-34, -152], [-6, -152], [0, -122], [-26, -130]], col, ink, 3); poly(x, [[34, -152], [6, -152], [0, -122], [26, -130]], col, ink, 3);
  poly(x, [[-10, -150], [10, -150], [0, -116]], '#e8e2da', null);
  path(x, [[0, -116], [0, 160]], 2.5, dark); for (const py of [-80, -20, 40, 100]) ell(x, 0, py, 4.5, 4.5, dark, null);
  path(x, [[-80, -60], [-90, 0, -80, 60]], 9, 'rgba(255,255,255,.12)'); });
// жакет поверх блузы без галстука (Лиза Су, Kimberly)
const jacketTop = (lapel, top) => suit({ lapel, tie: null, shirt: top });
// боксёрский халат (Лиза Су на ринге): шалевый ворот, пояс; надпись AMD на груди появляется по C.spec.robeK (0..1), на спине — всегда
const boxRobe = cloth((x, S, VW) => { const ink = S.colors.ink, k = S.robeK ?? 1;
  if (isBack(VW)) { x.save(); x.font = "900 76px Bahnschrift, 'Arial Black', sans-serif"; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#f4f0e8'; x.fillText('AMD', 0, -40, 190); x.restore(); return; }
  poly(x, [[-30, -152], [30, -152], [0, -30]], '#e8e2da', null);
  poly(x, [[-30, -152], [-70, -140], [-24, 20], [0, -30]], '#5e0a10', ink, 3.5); poly(x, [[30, -152], [70, -140], [24, 20], [0, -30]], '#5e0a10', ink, 3.5);
  poly(x, [[-110, 40], [110, 40], [110, 66], [-110, 66]], '#5e0a10', ink, 3); poly(x, [[10, 60], [34, 60], [44, 130], [22, 128]], '#5e0a10', ink, 3);
  if (k > 0 && !isSide(VW)) { x.save(); x.globalAlpha = Math.min(1, k); x.font = "900 34px Bahnschrift, 'Arial Black', sans-serif"; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#f4f0e8'; x.fillText('AMD', 60, -84, 70); x.restore(); }
  path(x, [[-84, -60], [-94, 0, -84, 60]], 10, 'rgba(255,255,255,.22)'); });
// толстовка (зритель)
const hoodie = (hood, string = '#e8e4dc') => cloth((x, S, VW) => { const ink = S.colors.ink;
  if (isBack(VW)) { poly(x, [[-70, -150], [0, -110], [70, -150], [60, -90], [-60, -90]], hood, ink, 4); return; }
  poly(x, [[-80, -150], [-30, -112], [0, -104], [30, -112], [80, -150], [60, -160], [-60, -160]], hood, ink, 4);
  for (const sd of [-1, 1]) path(x, [[sd * 16, -110], [sd * 18, -50]], 4, string);
  poly(x, [[-60, 40], [60, 40], [72, 120], [-72, 120]], null, 'rgba(0,0,0,.35)', 3); path(x, [[-80, -60], [-90, 0, -80, 60]], 9, 'rgba(255,255,255,.12)'); });
// рубашка + жилет + галстук (CFO Nvidia 2006)
const vestTie = (vestCol, shirt, tie) => cloth((x, S, VW) => { const ink = S.colors.ink; if (isBack(VW)) { x.fillStyle = vestCol; x.fillRect(-104, -150, 208, 300); return; }
  poly(x, [[-30, -152], [30, -152], [0, -60]], shirt, ink, 3);
  poly(x, [[-9, -140], [9, -140], [11, -124], [-11, -124]], tie, ink, 2.5); poly(x, [[-11, -124], [11, -124], [8, -60], [0, -50], [-8, -60]], tie, ink, 2.5);
  for (const sd of [-1, 1]) poly(x, [[sd * 30, -150], [sd * 100, -130], [sd * 100, 150], [sd * 4, 150], [sd * 4, -60]], vestCol, ink, 4);
  for (const py of [-30, 20, 70]) ell(x, 10, py, 5, 5, '#d8c8a0', ink, 2); });
// тренч (хедхантеры): широкие лацканы, пояс, двубортные пуговицы — без федоры (федора — у ведущего-детектива)
const trench = (col, dark) => cloth((x, S, VW) => { const ink = S.colors.ink;
  if (isBack(VW)) { path(x, [[0, -150], [0, 160]], 3, 'rgba(0,0,0,.35)'); poly(x, [[-110, 60], [110, 60], [110, 86], [-110, 86]], dark, null); return; }
  poly(x, [[-34, -150], [34, -150], [0, -50]], '#e8e4dc', null); poly(x, [[-9, -140], [9, -140], [8, -60], [0, -50], [-8, -60]], '#2a2a30', ink, 2.5);
  poly(x, [[-34, -150], [-94, -132], [-72, -100], [-50, -26], [0, -50]], col, ink, 4); poly(x, [[34, -150], [94, -132], [72, -100], [50, -26], [0, -50]], col, ink, 4);
  for (const [px, py] of [[-28, -4], [28, -4], [-30, 36], [30, 36]]) ell(x, px, py, 7, 7, dark, ink, 2.5);
  poly(x, [[-110, 60], [110, 60], [110, 86], [-110, 86]], dark, null); path(x, [[-110, 60], [110, 60]], 3, ink); path(x, [[-110, 86], [110, 86]], 3, ink);
  x.beginPath(); x.roundRect(-16, 56, 32, 34, 4); x.lineWidth = 4; x.strokeStyle = '#a08a5a'; x.stroke(); });
// фартук с надписью (шеф-Дженсен: NVIDIA по C.spec.apronK; конкуренты: бейдж GOOGLE / AMD на груди)
const apronWord = (word, opt = {}) => cloth((x, S, VW) => { const ink = S.colors.ink;
  if (isBack(VW)) { path(x, [[-60, -40], [60, -40]], 6, '#f4f2ee'); path(x, [[-40, -150], [0, -120], [40, -150]], 5, '#f4f2ee'); return; }
  poly(x, [[-64, -126], [64, -126], [76, 160], [-76, 160]], '#f6f3ec', ink, 3.5); path(x, [[-62, -126], [-30, -152]], 5, '#f6f3ec'); path(x, [[62, -126], [30, -152]], 5, '#f6f3ec');
  path(x, [[-104, -20], [-64, -20]], 6, '#f6f3ec'); path(x, [[104, -20], [64, -20]], 6, '#f6f3ec');
  if (isSide(VW)) return;
  const k = opt.apron ? (S.apronK ?? 1) : 1;
  if (word && opt.apron && k > 0) { x.save(); x.globalAlpha = Math.min(1, k); x.font = "900 34px Bahnschrift, 'Arial Black', sans-serif"; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#5a9a1a'; x.fillText(word, 0, 10, 120); x.restore(); }
  if (word && opt.badge) { x.beginPath(); x.roundRect(10, -110, 64, 26, 4); x.fillStyle = opt.badge; x.fill(); x.lineWidth = 2.5; x.strokeStyle = ink; x.stroke();
    x.save(); x.font = "800 16px Arial, sans-serif"; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#ffffff'; x.fillText(word, 42, -97, 58); x.restore(); }
  poly(x, [[-40, 40], [40, 40], [40, 90], [-40, 90]], null, 'rgba(0,0,0,.25)', 3); });
// рубашка с закатанными рукавами + бейдж на шнурке (EXEC)
const shirtBadge = (shirt, badge) => cloth((x, S, VW) => { const ink = S.colors.ink; if (isBack(VW)) { path(x, [[-30, -150], [0, -140], [30, -150]], 4, badge); return; }
  poly(x, [[-30, -152], [-6, -152], [0, -126], [-24, -132]], shirt, ink, 3); poly(x, [[30, -152], [6, -152], [0, -126], [24, -132]], shirt, ink, 3);
  for (const py of [-60, 0, 60, 120]) ell(x, 0, py, 4.5, 4.5, '#f4f4f4', 'rgba(0,0,0,.35)', 1.5);
  path(x, [[-30, -150], [-12, -40]], 4, badge); path(x, [[30, -150], [12, -40]], 4, badge);
  x.beginPath(); x.roundRect(-22, -44, 44, 56, 5); x.fillStyle = '#f2f2ee'; x.fill(); x.lineWidth = 3; x.strokeStyle = ink; x.stroke(); x.fillStyle = badge; x.fillRect(-22, -44, 44, 13);
  path(x, [[-80, -60], [-90, 0, -80, 60]], 9, 'rgba(255,255,255,.35)'); });
// свитер с V-вырезом поверх рубашки (инженер 1993–2006)
const vneck = (col, shirt) => cloth((x, S, VW) => { for (let k = -100; k <= 100; k += 14) path(x, [[k, -150], [k, 150]], 1.6, 'rgba(0,0,0,.1)'); if (isBack(VW)) return;
  poly(x, [[-40, -152], [40, -152], [0, -60]], shirt, S.colors.ink, 3); path(x, [[-40, -152], [0, -60], [40, -152]], 8, col); });

// ---------- герои ----------
const fat = (c, k) => { c.spec.body.rx *= k; return c; };
export const jensen93 = () => make('jensen93', 'LB_j93', { hair: '#16141a', eye: 'dot', mouth: 'smile', body: ['#5f8a74', '#3a6050', '#1c3428'], inside: polo('#4a7a62', '#6a9a82') });
export const jensen97 = () => make('jensen97', 'LB_j93', { hair: '#16141a', eye: 'dot', mouth: 'flat', body: ['#4a4a5a', '#2c2c38', '#14141c'], inside: knit('#5a5a6a') });
export const chris = () => make('chris', 'LB_chris', { hair: '#4a3220', eye: 'dot', mouth: 'flat', body: ['#9a6a4a', '#6a4a30', '#3a2818'], inside: plaid('rgba(40,24,14,.35)', '#c8a070') });
export const curtis = () => make('curtis', 'LB_curtis', { hair: '#6e5a3c', eye: 'dot', mouth: 'smile', body: ['#6a7a9a', '#4a5a7a', '#24304a'], inside: knit('#8a9aba') });
export const waitress = () => make('waitress', 'L3_waitress', { hair: '#9a4a1c', brow: '#5a2a0c', eye: 'lid', mouth: 'smile', body: ['#f0b040', '#d08a20', '#8a5a10'], inside: dress('#d08a20', true), shoe: '#2a1c14' });

export const colette = () => { const c = make('colette', 'L3_colette', { hair: '#d2b06c', brow: '#8e7038', eye: 'lid', mouth: 'flat', body: ['#3a8a8a', '#1e6466', '#0c3436'], inside: jacketChain('#17585a', '#f6f2ea'), shoe: '#1a1416' }); c.spec.hat.shadeCutY = -40; return c; };
export const jones = () => make('jones', 'L3_jones', { hair: '#e2e2e4', brow: '#c8c8cc', eye: 'lid', mouth: 'flat', body: ['#3a4a6e', '#22304e', '#0e1426'], inside: suit({ lapel: '#1c2846', tie: '#7a1e2c', tieKnot: '#5e1520' }) });
export const trump = () => fat(make('trump', 'L3_trump', { hair: '#dcb862', brow: '#c9a452', eye: 'lid', mouth: 'flat', body: ['#3a4670', '#222c50', '#0e1428'], inside: longTie('#1a2244', '#c8202a') }), 1.14);
export const jobs85 = () => make('jobs85', 'L3_jobs85', { hair: '#3a2618', eye: 'dot', mouth: 'smile', body: ['#8a8a92', '#5e5e66', '#2e2e36'], inside: bowSuit('#4e4e56', '#1a1a20') });
export const jobs11 = () => fat(make('jobs11', 'L3_jobs11', { hair: '#5c5856', brow: '#4a4644', eye: 'dot', mouth: 'flat', body: ['#3a3a40', '#1c1c22', '#08080c'], inside: turtleneck, shoe: '#3a3a40' }), .9);
export const cook11 = () => make('cook11', 'L3_cook11', { hair: '#86868c', brow: '#5a5a60', eye: 'dot', mouth: 'smile', body: ['#4a5670', '#2c3650', '#141a2c'], inside: openShirt('#2c3650', '#1a2036') });
export const cook = () => make('cook', 'L3_cook', { hair: '#d4d4d8', brow: '#9a9aa0', eye: 'dot', mouth: 'smile', body: ['#4a5670', '#2c3650', '#141a2c'], inside: openShirt('#2c3650', '#1a2036') });
export const lisaSu = () => { const c = make('lisaSu', 'L3_lisa', { hair: '#141016', brow: '#141016', eye: 'lid', mouth: 'smile', body: ['#3a3a40', '#1e1e24', '#0a0a0e'], inside: jacketTop('#141418', '#b0202a'), shoe: '#141012' }); c.spec.hat.shadeCutY = -40; return c; };
export const lisaSuRobe = () => { const c = make('lisaSuRobe', 'L3_lisa', { hair: '#141016', brow: '#141016', eye: 'lid', mouth: 'smile', body: ['#d8343a', '#a81c24', '#4e0a0e'], inside: boxRobe, shoe: '#f0ece4' }); c.spec.hat.shadeCutY = -40; return c; };
export const chang = () => make('chang', 'L3_chang', { hair: '#dcdcde', brow: '#b8b8bc', eye: 'lid', mouth: 'flat', body: ['#7a7a82', '#55555c', '#2a2a30'], inside: suit({ lapel: '#46464e', tie: '#2a4a8a', tieKnot: '#1e3a6e' }) });
export const sega = () => make('sega', 'L3_sega', { hair: '#2e2c32', eye: 'lid', mouth: 'flat', body: ['#4a4a52', '#2c2c34', '#121218'], inside: suit({ lapel: '#24242c', tie: '#3a3e6a', tieKnot: '#2a2e52' }) });
export const viewer = () => make('viewer', 'L3_viewer', { hair: '#6a4a30', eye: 'dot', mouth: 'smile', body: ['#6a7a92', '#4a5870', '#24303e'], inside: hoodie('#56647c'), shoe: '#e8e4dc' });
export const cfoNv = () => make('cfoNv', 'L3_cfoNv', { hair: '#3a2c22', eye: 'dot', mouth: 'flat', body: ['#cfe0f2', '#9fb8d6', '#5e7896'], inside: vestTie('#4a5a4a', '#dbe8f6', '#3a7a2a'), shoe: '#2a1c14' });
export const cfoHp = () => make('cfoHp', 'L3_cfoHp', { hair: '#7a5a3a', eye: 'lid', mouth: 'flat', body: ['#a8acb4', '#7e828a', '#44484e'], inside: suit({ lapel: '#6a6e76', tie: '#2a5aa8', tieKnot: '#1e4a8a' }) });
export const cfoHpF = () => make('cfoHpF', 'L3_cfoHpF', { hair: '#5c4430', brow: '#3a2a1c', eye: 'lid', mouth: 'flat', body: ['#a8acb4', '#7e828a', '#44484e'], inside: suit({ lapel: '#6a6e76', tie: null, shirt: '#eef0f4' }), shoe: '#1a1416' });
export const cfoIntel = () => make('cfoIntel', 'L3_cfoIntel', { hair: '#2e2a2e', eye: 'dot', mouth: 'flat', body: ['#3a4a7a', '#22305a', '#0e1630'], inside: suit({ lapel: '#1c2850', tie: '#7ab0e0', tieKnot: '#5a90c8' }) });
export const ceoOut = (co = 'hp') => make('ceoOut' + (co === 'intel' ? 'Intel' : 'Hp'), 'L3_ceoOut', { hair: '#26221e', eye: 'lid', mouth: 'flat', body: co === 'intel' ? ['#2c3450', '#1a2038', '#0a0e1c'] : ['#5a5e66', '#3a3e46', '#1a1c22'], inside: suit({ lapel: co === 'intel' ? '#161c32' : '#30343c', tie: co === 'intel' ? '#3a5a9a' : '#6a1e28' }) });
export const actingAG = () => make('actingAG', 'L3_ag', { hair: '#28201a', eye: 'lid', mouth: 'flat', body: ['#55555c', '#35353c', '#16161a'], inside: suit({ lapel: '#2a2a30', tie: '#3a4a7a', tieKnot: '#2a3a62' }) });
export const headhunter = (i = 0) => i ? make('headhunter1', 'L3_hh1', { hair: '#1e1614', brow: '#1e1614', eye: 'lid', mouth: 'smirk', body: ['#4a4a50', '#2e2e34', '#121216'], inside: trench('#3a3a40', '#1c1c20'), shoe: '#141012' })
  : make('headhunter0', 'L3_hh0', { hair: '#1c1a1c', eye: 'lid', mouth: 'flat', body: ['#a4a098', '#7a766e', '#3e3a34'], inside: trench('#8a8478', '#4a463e'), shoe: '#2a1c14' });
export const podcastHost = () => make('podcastHost', 'L3_podcast', { hair: '#141214', eye: 'dot', mouth: 'flat', body: ['#3a3a40', '#1c1c22', '#08080c'], inside: suit({ lapel: '#141418', tie: '#0a0a0e', tieKnot: '#060608' }) });
export const gelsinger = () => make('gelsinger', 'L3_gelsinger', { hair: '#a8a8ae', eye: 'dot', mouth: 'smile', body: ['#6a8ac8', '#4a6aa8', '#24386a'], inside: shirtTie('#24386a'), shoe: '#2a1c14' });
export const kimberly = () => make('kimberly', 'L3_kim', { hair: '#4a3020', brow: '#3a2418', eye: 'lid', mouth: 'smile', body: ['#8a8c94', '#5e6068', '#2e3036'], inside: jacketTop('#4e5058', '#f4f0ea') });
export const alice = () => { const c = aliceEngine(); c.spec.rig = { ...c.spec.rig, plantLegs: .02, armLayer: 'front' }; return c; };
export const engineer93 = () => make('engineer93', 'L3_eng93', { hair: '#18161c', eye: 'dot', mouth: 'flat', body: ['#7a6a5a', '#5a4a3c', '#2a2018'], inside: vneck('#4a3a2c', '#e8e2d4') });
export const exec = () => make('exec', 'L3_exec', { hair: '#a05a28', eye: 'dot', mouth: 'smile', body: ['#dbe8f6', '#a8bcd6', '#62789a'], inside: shirtBadge('#dbe8f6', '#76b900') });
export const boardChair = () => make('boardChair', 'L3_chair', { hair: '#8e9098', brow: '#6a6c74', eye: 'lid', mouth: 'flat', body: ['#8a2a38', '#621a26', '#300a10'], inside: suit({ lapel: '#4e1420', tie: null, shirt: '#f4efe8' }), shoe: '#1a1012' });
export const boardMember2 = () => { const c = make('boardMember2', 'L3_bm2', { hair: '#2a201a', stache: '#2a201a', moustache: true, stacheK: .9, eye: 'lid', mouth: 'flat', body: ['#44444c', '#28282e', '#101014'], inside: suit({ lapel: '#1e1e24', tie: '#c8a040', tieKnot: '#a08030' }) }); return fat(c, 1.06); };
const BG_NV = [['#3a6a5a', '#244a3c', '#0e2418', '#d8d0c0'], ['#55555c', '#35353c', '#16161a', '#f4f2ee'], ['#2c3c62', '#1c2846', '#0c1428', '#7a1e28'], ['#a08a64', '#7a6646', '#3e3220', '#2a4a6a'], ['#6a6a72', '#46464e', '#1e1e24', '#5a2a2a']];
export const boardBg = (i = 0) => { const [a, b, c, t] = BG_NV[i % 5]; return make('boardBg' + (i % 5), 'L3_bg' + (i % 5), { hair: '#555', eye: i % 2 ? 'lid' : 'dot', mouth: 'flat', body: [a, b, c], inside: suit({ lapel: b, tie: i === 1 ? null : t, shirt: '#f4f2ee' }), shoe: '#141012' }); };
export const intelBoard = () => make('intelBoard', 'L3_intelBoard', { hair: '#2e1e16', brow: '#2e1e16', eye: 'lid', mouth: 'flat', body: ['#3a4a7a', '#22305a', '#0e1630'], inside: suit({ lapel: '#1c2850', tie: null, shirt: '#eef0f4' }), shoe: '#141012' });
export const appleBoard = () => make('appleBoard', 'L3_appleBoard', { hair: '#c09858', brow: '#7a5a2a', eye: 'lid', mouth: 'flat', body: ['#d8a84a', '#b0802a', '#6a4a14'], inside: suit({ lapel: '#9a6a20', tie: null, shirt: '#f4ece0' }), shoe: '#3a2418' });
const BG_85 = [['L3_a85_0', ['#9a6a4a', '#6a4a30', '#3a2818'], '#c8a040', true], ['L3_a85_1', ['#7a6a50', '#5a4a34', '#2e2418'], '#8a2a20', false], ['L3_a85_2', ['#a85a3a', '#7e3a24', '#401a0c'], null, false]];
export const appleBg = (i = 0) => { const [h, b, t, st] = BG_85[i % 3]; return make('appleBg' + (i % 3), h, { hair: '#5a3e24', stache: '#5a3e24', moustache: st, eye: 'dot', mouth: 'flat', body: b, inside: suit({ lapel: b[1], tie: t, tieKnot: t, shirt: '#f4ece0' }), shoe: '#3a2418' }); };
export const investor = () => make('investor', 'L3_investor', { hair: '#a8a8ae', stache: '#9a9aa0', moustache: true, stacheK: .85, eye: 'lid', mouth: 'flat', body: ['#7a6a5a', '#4a3e34', '#241c16'], inside: suit({ lapel: '#3a3028', tie: '#8a6a2a', tieKnot: '#6a4e1a' }) });
const CONG = [{ hair: 'grey', glasses: true, suit: ['#5e6472', '#383d49', '#1b1e26'], tie: ['#7A1B28', '#5E1520'] }, { hair: 'bald', glasses: false, suit: ['#4d5f8c', '#2a3658', '#141a2e'], tie: ['#c8a040', '#a08030'] }, { hair: 'brown', glasses: false, suit: ['#6a6a72', '#46464e', '#1e1e24'], tie: ['#2a5a3a', '#1e4a2a'] }];
export const congress = (i = 0) => official({ name: 'congress' + (i % 3), ...CONG[i % 3] });
export const jensenChef = () => { const c = jensenB(); c.spec.name = 'jensen'; c.spec.hat = { ...c.spec.hat, type: 'L3_chef' }; c.spec.body.inside = [...c.spec.body.inside, apronWord('NVIDIA', { apron: true })]; return c; };
export const chefRival = (co = 'GOOGLE') => co === 'AMD' ? make('chefAmd', 'L3_rivalA', { hair: '#141214', eye: 'lid', mouth: 'smirk', body: ['#f4f0e6', '#d8d0c0', '#a89c88'], inside: apronWord('AMD', { badge: '#b0202a' }), shoe: '#141012' })
  : make('chefGoogle', 'L3_rivalG', { hair: '#33261c', eye: 'dot', mouth: 'smirk', body: ['#f4f0e6', '#d8d0c0', '#a89c88'], inside: apronWord('GOOGLE', { badge: '#2a5aa8' }), shoe: '#141012' });
export const burgerCook = () => make('burgerCook', 'L3_burger', { hair: '#b0642e', eye: 'dot', mouth: 'flat', body: ['#f4f0e6', '#d8d0c0', '#a89c88'], inside: apronWord(null, {}), shoe: '#2a1c14' });

// кто говорит (words.json) по рисунку героя — дополнение SP_OF chars_L2 (person() берёт sp отсюда, если постановка не задала sp)
Object.assign(SP_OF, { jensen: 'JENSEN', jensen93: 'JENSEN', jensen97: 'JENSEN', colette: 'COLETTE', aide: 'AIDE', exec: 'EXEC', engineer: 'ENGINEER', engineer93: 'ENGINEER',
  boardChair: 'BOARD', intelBoard: 'BOARD', appleBoard: 'BOARD', boardMember: 'BOARD MEMBER', boardMember2: 'BOARD MEMBER 2', jones: 'JONES', sega: 'SEGA', viewer: 'VIEWER',
  cfoNv: 'CFO', cfoHp: 'CFO', cfoHpF: 'CFO', cfoIntel: 'CFO', jobs85: 'JOBS', jobs11: 'JOBS', trump: '', cook: '', cook11: '', lisaSu: '', lisaSuRobe: '', chang: '' });

// все герои L003 по группам — для листа (tools/charsheet.mjs) и окон сплитов / фото на доске (film_core HEROES)
export const CAST = {
  'берём': { jensenB: ['Дженсен Хуанг 2026', null], jensen93: ['Дженсен 1993', jensen93], jensen97: ['Дженсен 2006/2012', jensen97], chris: ['Крис Малаковски', chris], curtis: ['Кёртис Прим', curtis], waitress: ['официантка Denny\'s', waitress] },
  'правка': { engineer93: ['ENGINEER 1993–2006', engineer93], exec: ['EXEC', exec], boardChair: ['BOARD (председ.)', boardChair], boardMember2: ['BOARD MEMBER 2', boardMember2], intelBoard: ['BOARD Intel', intelBoard], appleBoard: ['BOARD Apple 1985', appleBoard], investor: ['Thomas Ferguson', investor], jensenChef: ['шеф-Дженсен', jensenChef], burgerCook: ['повар бургерной', burgerCook] },
  'новые': { colette: ['Колетт Кресс', colette], jones: ['Харви Джонс', jones], trump: ['Дональд Трамп', trump], jobs85: ['Стив Джобс 1985', jobs85], jobs11: ['Стив Джобс 2011', jobs11], cook11: ['Тим Кук 2011', cook11], cook: ['Тим Кук 2026', cook], lisaSu: ['Лиза Су', lisaSu], lisaSuRobe: ['Лиза Су (ринг)', lisaSuRobe], chang: ['Моррис Чанг', chang], sega: ['босс Sega 1993', sega], viewer: ['VIEWER', viewer],
    cfoNv: ['CFO Nvidia 2006', cfoNv], cfoHp: ['CFO HP 2010 (м)', cfoHp], cfoHpF: ['CFO HP 2010 (ж, факт)', cfoHpF], cfoIntel: ['CFO Intel 2018', cfoIntel], ceoOutHp: ['уходящий CEO HP', () => ceoOut('hp')], ceoOutIntel: ['уходящий CEO Intel', () => ceoOut('intel')],
    actingAG: ['и.о. генпрокурора', actingAG], headhunter0: ['хедхантер 1', () => headhunter(0)], headhunter1: ['хедхантер 2', () => headhunter(1)], podcastHost: ['ведущий подкаста', podcastHost], gelsinger: ['инженер Intel 2021', gelsinger], kimberly: ['Kimberly Powell (фото)', kimberly], chefGoogle: ['шеф GOOGLE', () => chefRival('GOOGLE')], chefAmd: ['шеф AMD', () => chefRival('AMD')] },
};
CAST['берём'].jensenB[1] = jensenB;
