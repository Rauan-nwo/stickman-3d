// film/chars_L4.js — герои L004 «How Intel Missed Everything» (assets_needed.md, раздел «Герои»). Каркас и одежда — помощники chars_L2.js
// (make, suit, hairHat …: руки с локтем, ноги с коленом, plantLegs .02), свет — noirShade в постановке (person(): light).
// Реальные люди узнаются одной-двумя деталями (причёска, очки, фирменная одежда) — без карикатуры лица, без унизительных черт.
// Голоса — по рисунку (память «Голос по рисунку героя»): пол и возраст рисунка заданы ниже, голосовой агент подбирает под них (SP_OF внизу).
// Правило L003: второстепенные не похожи ни на главных, ни друг на друга — у каждого своя причёска/цвет/аксессуар (lint_cast.mjs + лист).
//
// БЕРЁМ как есть (рисунки L001–L003, через chars_L3.js — библиотека L003):
//   jensenB (JENSEN, кожанка) · trump (немой, цитаты читает рассказчик) · cook (Тим Кук, WWDC 2020) · lisaSu · chang (Моррис Чанг) ·
//   intelBoard (BOARD Intel 2005, ж) + boardBg(i) (фон совета) · aide (AIDE, м, L001) · viewer (зритель: телефоны, $1000, «родитель») ·
//   trader, trader2 (биржа, Dow Jones) · congress(i) (CHIPS Act) · clerk (суд, иск акционеров) · reporter, editor (WSJ) · musk (L002, только фото/пост).
// ПРАВКА:
//   jobs06    — Стив Джобс 2006 (JOBS): рисунок jobs11 L003 (водолазка, круглые очки без оправы, щетина), но не исхудавший (2006, до болезни)
// НОВЫЕ:
//   otellini  — Пол Отеллини 2005–06 (OTELLINI, м, 55+): седеющие (соль с перцем) волосы на пробор, тёмные брови, широкий, угольный костюм, синий галстук Intel
//   swan      — Боб Свон 2017–19 (SWAN, м, 55+): лысый с короткими седыми висками, тонкие круглые очки в металлической оправе, светло-серый костюм без галстука
//   gelsinger — Пэт Гелсингер 2021–24 (GELSINGER, м, 60): белые волосы на пробор, без очков, тёмно-синий пиджак на голубой рубашке без галстука, улыбка
//   tan       — Лип-Бу Тан 2025–26 (TAN, м, 65): чёрные гладкие волосы на пробор с проседью у висков, прямоугольные очки без оправы, графитовый костюм, белая рубашка без галстука
//   intelExec — «Intel Inside», руководитель маркетинга 1991 (INTEL EXEC, м, 40, без имени): каштановая химия 90-х, усы, двубортный оливковый костюм, пёстрый галстук
//   tsmcEng   — инженер TSMC (TSMC ENGINEER, м, 30): белый комбинезон чистой комнаты с капюшоном, очки-маска на лбу, маска на подбородке
//   intelEng  — инженер Intel (INTEL ENGINEER, м, 35): взъерошенные тёмные, толстые чёрные очки, мешки под глазами, синее поло, бейдж
//   appleEng  — инженер Apple (APPLE ENGINEER, м, 30): серая шапка-бини, рыжая короткая борода, чёрная футболка
//   customer  — клиент фабрики, глава чип-компании (CUSTOMER, ж, 45): рыжее каре, угольный жакет, белый топ — папка с проектом (props постановки)
//   intelRep  — продавец Intel Foundry (INTEL, м, 30): светлые волосы на пробор, синий блейзер, бейдж на синем шнурке, широкая улыбка
//   investor4 — инвестор (INVESTOR, м, 30): песочные взъерошенные, стёганый жилет поверх голубой рубашки (рисунок — 'investor4': L003 investor — другой человек)
//   photographer4 — фотограф (пресс-конференция, Белый дом): рыжий ёжик, жилет цвета хаки (вместо photographer chars.js — тот похож на Тана)
//   uncleSam  — «Вашингтон» (аллегория, немой): дядя Сэм — цилиндр со звёздной лентой, белые волосы и бородка, синий фрак, красная бабочка
import { HATS, ell } from 'engine';
import { make, suit, shirtTie, polo, hairHat as H, rectGlasses, beard, both, SP_OF } from './chars_L2.js';
import { jobs11 } from './chars_L3.js';
export * from './chars_L3.js';                           // все герои L001–L003 (jensenB, trump, cook, lisaSu, chang, aide, viewer, intelBoard, boardBg …)

const TAU = Math.PI * 2, RX = 104;
const VIEWS = { threeQuarter: .3, side: .5, back: 0 };
const poly = (x, pts, fill, stroke, lw) => { x.beginPath(); x.moveTo(pts[0][0], pts[0][1]); for (const p of pts.slice(1)) p.length === 4 ? x.quadraticCurveTo(p[0], p[1], p[2], p[3]) : x.lineTo(p[0], p[1]); x.closePath(); if (fill) { x.fillStyle = fill; x.fill(); } if (stroke) { x.lineWidth = lw; x.strokeStyle = stroke; x.lineJoin = 'round'; x.stroke(); } };
const path = (x, pts, w, col) => { x.beginPath(); x.moveTo(pts[0][0], pts[0][1]); for (const p of pts.slice(1)) p.length === 4 ? x.quadraticCurveTo(p[0], p[1], p[2], p[3]) : x.lineTo(p[0], p[1]); x.lineWidth = w; x.lineCap = 'round'; x.lineJoin = 'round'; x.strokeStyle = col; x.stroke(); };
const lgrad = (x, x0, y0, x1, y1, stops) => { const g = x.createLinearGradient(x0, y0, x1, y1); stops.forEach(([o, c]) => g.addColorStop(o, c)); return g; };
const cloth = fn => (x, B, S, VW) => { x.save(); x.translate(B.cx, B.cy); x.scale(B.rx / RX, 1); fn(x, S, VW); x.restore(); };
const offOf = (VW, p) => (VW && VIEWS[VW.view] != null ? VW.facing * VIEWS[VW.view] * 126 : 0) + ((p && p.turn) || 0) * 126;
const isBack = VW => !!VW && VW.view === 'back';
const isSide = VW => !!VW && VW.view === 'side';
const eyesOf = (S, VW, p, dy = 2) => { const comp = VW ? (VW.view === 'side' ? .6 : .86) : 1, o = offOf(VW, p), ecx = (S.face.eyes[0].x + S.face.eyes[1].x) / 2; return S.face.eyes.map(e => [(e.x - ecx) * comp + ecx + o, e.y + dy]); };

// ---------- очки ----------
// Ревью 1 (#149, #151, #174): в профиль глаза сближаются (comp .6, ~55 ед.), а линзы оставались шириной 72–76 — обе линзы сливались в одну
//   («оIо»). lensFit: в 3/4 и профиль ширина линзы — под расстояние между глазами, дальняя (у края головы) уже — ракурс; в профиль дужка
//   от ближней линзы назад к уху. Анфас — как было.
const lensFit = (E, VW, w) => {
  if (!VW || (VW.view !== 'side' && VW.view !== 'threeQuarter')) return [w, w];
  const gap = Math.abs(E[1][0] - E[0][0]), fit = Math.min(w, gap * (VW.view === 'side' ? .88 : .96)), far = (VW.facing ?? 1) > 0 ? 1 : 0;
  return E.map((_, i) => (VW.view === 'side' && i === far ? fit * .74 : fit));
};
const temple = (x, E, VW, W2, col, lw) => { if (!isSide(VW)) return; const f = VW.facing ?? 1, near = f > 0 ? 0 : 1, [ex, ey] = E[near];
  path(x, [[ex - f * W2[near] / 2, ey - 4], [ex - f * (W2[near] / 2 + 60), ey - 10, ex - f * (W2[near] / 2 + 92), ey + 2]], lw, col); };
const bridge = (x, E, W2, lw, col, dy = -4, lift = 12) => { if (E[1][0] - W2[1] / 2 - (E[0][0] + W2[0] / 2) < 2) return;
  path(x, [[E[0][0] + W2[0] / 2, E[0][1] + dy], [(E[0][0] + E[1][0]) / 2, E[0][1] + dy - lift * .67, E[1][0] - W2[1] / 2, E[1][1] + dy]], lw, col); };
// тонкая металлическая оправа: round — круглые (Свон), иначе прямоугольные без оправы (Тан); col — цвет металла
const wire = (round, col = 'rgba(40,40,50,.8)', lw = 2.6) => (x, S, VW, p) => { if (isBack(VW)) return; const E = eyesOf(S, VW, p), W2 = lensFit(E, VW, round ? 60 : 72);
  E.forEach(([ex, ey], i) => { const hw = W2[i] / 2; x.beginPath(); if (round) x.ellipse(ex, ey, hw, 30, 0, 0, TAU); else x.roundRect(ex - hw, ey - 19, hw * 2, 38, Math.min(10, hw * .4)); x.fillStyle = 'rgba(190,215,235,.14)'; x.fill(); x.lineWidth = lw; x.strokeStyle = col; x.stroke(); path(x, [[ex - hw * .44, ey - 6], [ex - hw * .17, ey - 14]], 3, 'rgba(255,255,255,.55)'); });
  bridge(x, E, W2, lw + .8, col); temple(x, E, VW, W2, col, lw); };
// толстая чёрная оправа (инженер Intel): квадратные линзы, жирный контур
function thickGlasses(x, S, VW, p) { if (isBack(VW)) return; const ink = S.colors.ink, E = eyesOf(S, VW, p, 4), W2 = lensFit(E, VW, 76);
  E.forEach(([ex, ey], i) => { const hw = W2[i] / 2; x.beginPath(); x.roundRect(ex - hw, ey - 27, hw * 2, 50, 6); x.fillStyle = 'rgba(175,205,225,.16)'; x.fill(); x.lineWidth = isSide(VW) ? 8 : 10; x.strokeStyle = '#0c0c10'; x.stroke(); path(x, [[ex - hw * .58, ey - 10], [ex - hw * .26, ey - 18]], 3.5, 'rgba(255,255,255,.5)'); });
  bridge(x, E, W2, 8, ink, -8, 0); temple(x, E, VW, W2, '#0c0c10', 7); }
// Кук (chars_L3 rimless(false)) — те же линзы без оправы, но по глазам в профиль; Джобс 2011 (rimless(true)) — так же
const rimlessFit = round => (x, S, VW, p) => { if (isBack(VW)) return; const E = eyesOf(S, VW, p), W2 = lensFit(E, VW, round ? 62 : 72), col = 'rgba(40,40,50,.75)';
  E.forEach(([ex, ey], i) => { const hw = W2[i] / 2; x.beginPath(); if (round) x.ellipse(ex, ey, hw, 31, 0, 0, TAU); else x.roundRect(ex - hw, ey - 20, hw * 2, 40, Math.min(12, hw * .45)); x.fillStyle = 'rgba(190,215,235,.14)'; x.fill(); x.lineWidth = 2.6; x.strokeStyle = col; x.stroke(); path(x, [[ex - hw * .44, ey - 6], [ex - hw * .17, ey - 14]], 3, 'rgba(255,255,255,.55)'); });
  bridge(x, E, W2, 3.5, 'rgba(40,40,50,.85)'); temple(x, E, VW, W2, col, 2.6); };
// мешки под глазами (усталость): две мягкие дуги под линзами
function eyeBags(x, S, VW, p) { if (isBack(VW)) return; for (const [ex, ey] of eyesOf(S, VW, p, 30)) path(x, [[ex - 20, ey], [ex, ey + 8, ex + 20, ey]], 4, 'rgba(90,60,70,.45)'); }

// ---------- головные уборы и особые причёски ----------
// капюшон комбинезона чистой комнаты (TSMC): кольцо вокруг лица, очки-маска на лбу, маска спущена на подбородок
function cleanHood(x, S, VW, p) { const ink = S.colors.ink, o = offOf(VW, p) * .45;
  if (isBack(VW)) { x.beginPath(); x.ellipse(0, -6, 166, 182, 0, 0, TAU); x.fillStyle = lgrad(x, -150, -180, 150, 160, [[0, '#ffffff'], [.6, '#e6eaf0'], [1, '#b4bcc8']]); x.fill(); x.lineWidth = S.lw; x.strokeStyle = ink; x.stroke(); path(x, [[0, -180], [0, 170]], 3, 'rgba(0,0,0,.14)'); return; }
  x.save(); x.beginPath(); x.ellipse(0, -6, 166, 182, 0, 0, TAU); x.ellipse(o, 16, 112, 124, 0, 0, TAU);
  x.fillStyle = lgrad(x, -150, -180, 150, 160, [[0, '#ffffff'], [.6, '#e6eaf0'], [1, '#b4bcc8']]); x.fill('evenodd'); x.lineWidth = S.lw; x.strokeStyle = ink; x.stroke(); x.restore();
  for (const k of [-1, 1]) path(x, [[k * 150 + o * .2, -90], [k * 158 + o * .2, 0, k * 140 + o * .2, 110]], 3, 'rgba(0,0,0,.12)');   // складки
  if (isSide(VW)) return;
  path(x, [[-150, -96], [-60 + o, -112, o, -114], [60 + o, -112, 150, -96]], 12, '#3a4a5a');                           // ремешок
  x.beginPath(); x.roundRect(-92 + o, -138, 184, 50, 22); x.fillStyle = 'rgba(150,200,235,.75)'; x.fill(); x.lineWidth = 7; x.strokeStyle = ink; x.stroke();   // очки-маска на лбу
  path(x, [[-70 + o, -124], [-30 + o, -130]], 5, 'rgba(255,255,255,.7)');
  poly(x, [[-70 + o, 116], [70 + o, 116], [58 + o, 152], [-58 + o, 152]], '#a8d0ea', ink, 4); path(x, [[-56 + o, 132], [56 + o, 132]], 2.5, 'rgba(0,0,0,.18)'); }
// шапка-бини (инженер Apple): купол до бровей, подворот с рубчиком
function beanie(x, S, VW, p) { const ink = S.colors.ink, o = offOf(VW, p) * .3, col = ['#8a8e96', '#62666e', '#3a3e46'];
  poly(x, [[-146 + o * .2, -66], [-160, -150, -80, -200], [0 + o * .2, -222, 80, -200], [160, -150, 146 + o * .2, -66]], lgrad(x, -130, -220, 120, -60, [[0, col[0]], [.5, col[1]], [1, col[2]]]), ink, S.lw);
  x.save(); x.beginPath(); x.rect(-170, -230, 340, 160); x.clip(); for (let k = -140; k <= 140; k += 22) path(x, [[k + o * .2, -70], [k * .7 + o * .2, -205]], 3, 'rgba(0,0,0,.18)'); x.restore();
  poly(x, [[-150 + o * .2, -110], [150 + o * .2, -110], [148 + o * .2, -62], [-148 + o * .2, -62]], col[1], ink, S.lw * .8);
  for (let k = -136; k <= 136; k += 14) path(x, [[k + o * .2, -106], [k + o * .2, -66]], 2.5, 'rgba(0,0,0,.25)'); }
// химия 90-х (Intel Inside): пышная шапка кудрей до затылка, по бокам ниже ушей — поверх обычных кудрей
function perm(x, S, VW, p) { const ink = S.colors.ink, o = offOf(VW, p) * .4, g = lgrad(x, -150, -200, 150, 40, [[0, '#9a6a40'], [.5, '#6a4426'], [1, '#341e0e']]), C = [];
  for (let i = 0; i < 15; i++) { const a = Math.PI * (.94 + i * .08), r = 150 + (i % 2) * 10; C.push([Math.cos(a) * r + o * (i > 3 && i < 11 ? 1 : .3), Math.sin(a) * r * .9 - 30, 34 + (i % 3) * 4]); }
  if (!isBack(VW)) for (const sd of [-1, 1]) C.push([sd * 150, 40, 32], [sd * 146, 80, 28]);
  for (const [cx, cy, r] of C) { x.beginPath(); x.arc(cx, cy, r + 4.5, 0, TAU); x.fillStyle = ink; x.fill(); }
  for (const [cx, cy, r] of C) { x.beginPath(); x.arc(cx, cy, r, 0, TAU); x.fillStyle = g; x.fill(); }
  if (isBack(VW)) { x.beginPath(); x.ellipse(0, -40, 150, 150, 0, 0, TAU); x.fillStyle = g; x.fill(); }
  for (const [cx, cy, r] of C) { x.beginPath(); x.arc(cx - r * .2, cy - r * .25, r * .5, Math.PI * 1.1, Math.PI * 1.6); x.lineWidth = 4; x.strokeStyle = 'rgba(255,230,200,.2)'; x.stroke(); } }
// цилиндр дяди Сэма: белый в красную полоску, синяя лента со звёздами
function unclesHat(x, S, VW, p) { const ink = S.colors.ink, o = offOf(VW, p) * .3;
  x.save(); x.translate(o, 0); x.rotate(-.05);
  poly(x, [[-104, -150], [-112, -390], [112, -390], [104, -150]], '#f6f2ea', ink, S.lw);
  x.save(); x.beginPath(); x.moveTo(-104, -150); x.lineTo(-112, -390); x.lineTo(112, -390); x.lineTo(104, -150); x.closePath(); x.clip();
  for (let k = -96; k <= 96; k += 48) { x.fillStyle = '#c8202a'; x.fillRect(k - 12, -392, 24, 250); } x.restore();
  poly(x, [[-106, -150], [-108, -212], [108, -212], [106, -150]], '#1e2e6a', ink, S.lw * .8);
  for (let k = -84; k <= 84; k += 34) { x.save(); x.translate(k, -181); x.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 6 : 14; x.lineTo(Math.cos(a) * r, Math.sin(a) * r); } x.closePath(); x.fillStyle = '#ffffff'; x.fill(); x.restore(); }
  x.beginPath(); x.ellipse(0, -390, 112, 18, 0, 0, TAU); x.fillStyle = '#e8e2d8'; x.fill(); x.lineWidth = S.lw * .8; x.strokeStyle = ink; x.stroke();
  x.beginPath(); x.ellipse(0, -150, 150, 26, 0, 0, TAU); x.fillStyle = '#f6f2ea'; x.fill(); x.lineWidth = S.lw; x.strokeStyle = ink; x.stroke();
  x.restore(); }
// бородка-клин (дядя Сэм): белая, от подбородка вниз
function goatee(x, S, VW, p) { if (isBack(VW)) return; const ink = S.colors.ink, o = offOf(VW, p) * .9, h = S.head;
  poly(x, [[-34 + o, h.ry - 22], [o, h.ry + 34], [34 + o, h.ry - 22], [o, h.ry - 8]], '#f2f2f4', ink, S.lw * .7);
  path(x, [[o - 6, h.ry - 6], [o, h.ry + 22]], 3, 'rgba(0,0,0,.15)'); }

// ---------- причёски (hairHat: стиль + цвет) ----------
HATS.L4_otellini = H({ style: 'part', light: '#c4c0c4', mid: '#86828a', dark: '#3a3438', gloss: .4 });   // тёмные брови — цветом brow (не плашкой: брови двигаются с выражением)
HATS.L4_swan = H({ style: 'bald', light: '#d0d0d4', mid: '#a8a8ae', dark: '#6a6a70' }, wire(true, 'rgba(120,110,90,.95)', 3));
HATS.L4_gelsinger = H({ style: 'part', light: '#ffffff', mid: '#e8e8ea', dark: '#b2b2b8', gloss: .5 });
HATS.L4_tan = H({ style: 'part', light: '#4a4650', mid: '#18161c', dark: '#040306', gloss: .55 }, wire(false, 'rgba(150,150,160,.95)', 3));
HATS.L4_intelExec = (x, Hd, S, VW, p) => perm(x, S, VW, p);
HATS.L4_tsmcEng = (x, Hd, S, VW, p) => cleanHood(x, S, VW, p);
HATS.L4_intelEng = H({ style: 'messy', light: '#5a4636', mid: '#2e2018', dark: '#100a06', gloss: .2 }, both(thickGlasses, eyeBags));
HATS.L3_cook = H({ style: 'buzz', light: '#f4f4f6', mid: '#d4d4d8', dark: '#9a9aa0', gloss: .3 }, rimlessFit(false));   // ревью 1 #151: Кук (chars_L3) — линзы по глазам в профиль
// вид со спины: затылок — короткие рыжие волосы до шеи под шапкой (иначе виден голый затылок с пятнами бороды)
const gingerBack = (x, S) => poly(x, [[-136, 92], [-162, -112, -80, -168], [0, -190, 80, -168], [162, -112, 136, 92], [0, 140, -136, 92]], lgrad(x, -130, -170, 120, 60, [[0, '#c86a3a'], [.5, '#a8522a'], [1, '#5e2a10']]), S.colors.ink, S.lw);
HATS.L4_appleEng = (x, Hd, S, VW, p) => { if (isBack(VW)) gingerBack(x, S); beanie(x, S, VW, p); beard(x, S, VW, p); };
HATS.L4_customer = H({ style: 'bob', light: '#e0884a', mid: '#b05a24', dark: '#5e2a0c', gloss: .4 });
HATS.L4_intelRep = H({ style: 'part', light: '#f4dc9a', mid: '#d8b060', dark: '#8a6a2a', gloss: .5 });
HATS.L4_investor = H({ style: 'messy', light: '#d6b484', mid: '#a88452', dark: '#5e4420', gloss: .3 });
HATS.L4_photo = H({ style: 'buzz', light: '#e0a066', mid: '#b0642e', dark: '#5e3016', gloss: .15 });   // фотограф L004: рыжий ёжик (фотограф chars.js — тёмный пробор, как у Тана)
HATS.L4_uncleSam = (x, Hd, S, VW, p) => { H({ style: 'part', light: '#ffffff', mid: '#ececee', dark: '#b8b8be' })(x, Hd, S, VW, p); goatee(x, S, VW, p); unclesHat(x, S, VW, p); };

// ---------- одежда ----------
// двубортный костюм 90-х: широкие лацканы, 4 пуговицы в два ряда, пёстрый галстук (ромбы)
const doubleBreasted = (lapel, tieA, tieB) => cloth((x, S, VW) => { const ink = S.colors.ink;
  if (isBack(VW)) { path(x, [[0, -150], [0, 160]], 3, 'rgba(0,0,0,.45)'); return; }
  poly(x, [[-34, -150], [34, -150], [0, -40]], '#f2efe6', null);
  poly(x, [[-11, -142], [11, -142], [13, -122], [-13, -122]], tieA, ink, 2.5); poly(x, [[-13, -122], [13, -122], [10, -46], [0, -36], [-10, -46]], tieA, ink, 2.5);
  for (let k = 0; k < 4; k++) { const yy = -108 + k * 18; poly(x, [[0, yy - 7], [7, yy], [0, yy + 7], [-7, yy]], tieB, null); }
  poly(x, [[-34, -150], [-100, -130], [-74, -92], [-20, 20], [10, -36]], lapel, ink, 4); poly(x, [[34, -150], [100, -130], [74, -92], [40, 4], [10, -36]], lapel, ink, 4);
  for (const [px, py] of [[-26, 34], [36, 34], [-26, 84], [36, 84]]) ell(x, px, py, 7, 7, '#1a1a14', ink, 2.5);
  path(x, [[-92, -60], [-102, 0, -92, 60]], 10, 'rgba(230,230,200,.12)'); });
// пиджак на рубашке без галстука (Гелсингер, Свон, Тан): открытый ворот рубашки
const blazerOpen = (lapel, shirt) => cloth((x, S, VW) => { const ink = S.colors.ink;
  if (isBack(VW)) { path(x, [[0, -150], [0, 160]], 3, 'rgba(0,0,0,.45)'); return; }
  poly(x, [[-36, -150], [36, -150], [0, -40]], shirt, null);
  poly(x, [[-34, -152], [-8, -152], [0, -124], [-28, -130]], shirt, ink, 3); poly(x, [[34, -152], [8, -152], [0, -124], [28, -130]], shirt, ink, 3);
  path(x, [[0, -122], [0, -50]], 2.5, 'rgba(0,0,0,.25)');
  poly(x, [[-36, -150], [-88, -136], [-62, -92], [-28, 20], [-8, -40]], lapel, ink, 4); poly(x, [[36, -150], [88, -136], [62, -92], [28, 20], [8, -40]], lapel, ink, 4);
  for (const py of [44, 94]) ell(x, 0, py, 6.5, 6.5, '#121218', ink, 2.5);
  path(x, [[-80, -128], [-52, -42]], 3, 'rgba(220,220,235,.2)'); path(x, [[-90, -60], [-100, 0, -90, 60]], 10, 'rgba(210,220,240,.12)'); });
// блейзер + бейдж на шнурке (продавец Intel Foundry)
const blazerBadge = (lapel, shirt, cord) => cloth((x, S, VW) => { const ink = S.colors.ink;
  if (isBack(VW)) { path(x, [[-30, -150], [0, -140], [30, -150]], 4, cord); path(x, [[0, -150], [0, 160]], 3, 'rgba(0,0,0,.4)'); return; }
  poly(x, [[-36, -150], [36, -150], [0, -40]], shirt, null);
  poly(x, [[-36, -150], [-88, -136], [-62, -92], [-28, 20], [-8, -40]], lapel, ink, 4); poly(x, [[36, -150], [88, -136], [62, -92], [28, 20], [8, -40]], lapel, ink, 4);
  path(x, [[-24, -150], [-6, -30]], 4, cord); path(x, [[24, -150], [6, -30]], 4, cord);
  x.beginPath(); x.roundRect(-20, -34, 40, 52, 5); x.fillStyle = '#f2f2ee'; x.fill(); x.lineWidth = 3; x.strokeStyle = ink; x.stroke(); x.fillStyle = cord; x.fillRect(-20, -34, 40, 12);
  for (const py of [54, 104]) ell(x, 0, py, 6.5, 6.5, '#121218', ink, 2.5); path(x, [[-90, -60], [-100, 0, -90, 60]], 10, 'rgba(210,220,240,.14)'); });
// поло + бейдж на клипсе (инженер Intel): воротник, планка, бейдж на груди
const poloBadge = (col, collar, badge) => cloth((x, S, VW) => { const ink = S.colors.ink; if (isBack(VW)) { path(x, [[-40, -150], [0, -140], [40, -150]], 6, collar); return; }
  poly(x, [[-36, -152], [-4, -152], [0, -118], [-28, -126]], collar, ink, 3); poly(x, [[36, -152], [4, -152], [0, -118], [28, -126]], collar, ink, 3);
  path(x, [[0, -120], [0, -64]], 3, 'rgba(0,0,0,.4)'); for (const py of [-104, -80]) ell(x, 0, py, 4, 4, '#f4f4f4', ink, 1.5);
  x.beginPath(); x.roundRect(30, -100, 40, 50, 4); x.fillStyle = '#f2f2ee'; x.fill(); x.lineWidth = 3; x.strokeStyle = ink; x.stroke(); x.fillStyle = badge; x.fillRect(30, -100, 40, 12);
  path(x, [[-80, -60], [-90, 0, -80, 60]], 9, 'rgba(255,255,255,.22)'); });
// чёрная футболка (инженер Apple): круглый ворот
const blackTee = cloth((x, S, VW) => { if (isBack(VW)) { path(x, [[-50, -150], [0, -140], [50, -150]], 4, 'rgba(255,255,255,.12)'); return; }
  path(x, [[-38, -150], [0, -120], [38, -150]], 7, 'rgba(255,255,255,.14)'); path(x, [[-80, -60], [-90, 0, -80, 60]], 9, 'rgba(255,255,255,.1)'); });
// комбинезон чистой комнаты: молния, манжеты, без одежды под ним
const bunnySuit = cloth((x, S, VW) => { const ink = S.colors.ink; path(x, [[0, -150], [0, 150]], 4, 'rgba(0,0,0,.25)');
  if (isBack(VW)) return; ell(x, 0, -140, 6, 6, '#c8ccd4', ink, 2);
  poly(x, [[30, -96], [76, -96], [76, -62], [30, -62]], null, 'rgba(0,0,0,.25)', 3); path(x, [[-80, -60], [-90, 0, -80, 60]], 9, 'rgba(255,255,255,.4)'); });
// стёганый жилет поверх рубашки (инвестор)
const pufferVest = (vest, shirt) => cloth((x, S, VW) => { const ink = S.colors.ink;
  if (isBack(VW)) { x.fillStyle = vest; x.fillRect(-104, -150, 208, 300); for (let y = -110; y < 150; y += 46) path(x, [[-104, y], [104, y]], 3, 'rgba(0,0,0,.3)'); return; }
  poly(x, [[-34, -152], [-6, -152], [0, -124], [-26, -130]], shirt, ink, 3); poly(x, [[34, -152], [6, -152], [0, -124], [26, -130]], shirt, ink, 3);
  for (const sd of [-1, 1]) { poly(x, [[sd * 30, -150], [sd * 100, -134], [sd * 100, 150], [sd * 6, 150], [sd * 6, -100]], vest, ink, 4);
    for (let y = -100; y < 150; y += 46) path(x, [[sd * 8, y], [sd * 98, y + 6]], 3, 'rgba(0,0,0,.3)');
    path(x, [[sd * 70, -120], [sd * 74, 120]], 6, 'rgba(255,255,255,.12)'); }
  path(x, [[0, -100], [0, 150]], 3, '#c8ccd4'); });
// синий фрак, белая рубашка, красная бабочка (дядя Сэм)
const tailcoat = cloth((x, S, VW) => { const ink = S.colors.ink;
  if (isBack(VW)) { path(x, [[0, -150], [0, 160]], 3, 'rgba(0,0,0,.45)'); return; }
  poly(x, [[-34, -150], [34, -150], [24, 40], [-24, 40]], '#f6f4ee', null);
  poly(x, [[-4, -136], [-38, -152], [-38, -118]], '#c8202a', ink, 2.5); poly(x, [[4, -136], [38, -152], [38, -118]], '#c8202a', ink, 2.5); ell(x, 0, -135, 8, 8, '#c8202a', ink, 2.5);
  for (const py of [-80, -30, 10]) ell(x, 0, py, 4.5, 4.5, '#d8c8a0', 'rgba(0,0,0,.3)', 1.5);
  poly(x, [[-34, -150], [-86, -136], [-64, -90], [-40, 40], [-26, 40]], '#16245a', ink, 4); poly(x, [[34, -150], [86, -136], [64, -90], [40, 40], [26, 40]], '#16245a', ink, 4);
  path(x, [[-90, -60], [-100, 0, -90, 60]], 10, 'rgba(210,220,240,.14)'); });

// ---------- герои ----------
const fat = (c, k) => { c.spec.body.rx *= k; return c; };
export const otellini = () => fat(make('otellini', 'L4_otellini', { hair: '#86828a', brow: '#1e1a18', eye: 'lid', mouth: 'flat', body: ['#55555e', '#34343c', '#16161c'], inside: suit({ lapel: '#2a2a32', tie: '#1f62c8', tieKnot: '#174ea0' }) }), 1.08);
export const swan = () => make('swan', 'L4_swan', { hair: '#a8a8ae', brow: '#8a8a90', eye: 'dot', mouth: 'flat', body: ['#b8bcc4', '#8c9098', '#4c5058'], inside: blazerOpen('#7a7e86', '#dbe6f2') });
export const gelsinger = () => make('gelsinger', 'L4_gelsinger', { hair: '#e8e8ea', brow: '#c8c8cc', eye: 'dot', mouth: 'smile', body: ['#34406a', '#1e2848', '#0c1226'], inside: blazerOpen('#18203c', '#a8c8ec') });
export const tan = () => { const c = make('tan', 'L4_tan', { hair: '#18161c', brow: '#18161c', eye: 'lid', mouth: 'flat', body: ['#4a4c52', '#2c2e34', '#121318'], inside: blazerOpen('#24262c', '#f6f4f0') }); return fat(c, .94); };
export const intelExec = () => make('intelExec', 'L4_intelExec', { hair: '#6a4426', stache: '#4a2e18', moustache: true, stacheK: .9, eye: 'dot', mouth: 'smile', body: ['#7a7a52', '#56563a', '#2c2c1c'], inside: doubleBreasted('#48482e', '#b02a5a', '#f0c040') });
export const tsmcEng = () => make('tsmcEng', 'L4_tsmcEng', { hair: '#18161c', brow: '#18161c', eye: 'dot', mouth: 'smile', body: ['#ffffff', '#e2e6ee', '#a8b0bc'], inside: bunnySuit, shoe: '#e8ecf2' });
export const intelEng = () => make('intelEng', 'L4_intelEng', { hair: '#2e2018', eye: 'lid', mouth: 'flat', body: ['#3a78c8', '#245aa0', '#10305e'], inside: poloBadge('#245aa0', '#1a4a88', '#0068b5'), shoe: '#2a2a30' });
export const appleEng = () => make('appleEng', 'L4_appleEng', { hair: '#a8522a', brow: '#8a4020', eye: 'dot', mouth: 'smirk', body: ['#2e2e34', '#18181c', '#060608'], inside: blackTee, shoe: '#e8e4dc' });
export const customer = () => { const c = make('customer', 'L4_customer', { hair: '#b05a24', brow: '#7a3a14', eye: 'lid', mouth: 'flat', body: ['#4a4a50', '#2e2e34', '#121216'], inside: suit({ lapel: '#26262c', tie: null, shirt: '#f6f4f0' }), shoe: '#1a1012' }); c.spec.hat.shadeCutY = -40; return c; };   // каре: тень не выкусывает прядь у щеки (как Колетт L003)
export const intelRep = () => make('intelRep', 'L4_intelRep', { hair: '#d8b060', brow: '#a8803a', eye: 'dot', mouth: 'smile', body: ['#2e6ac8', '#1e4e9c', '#0c2a5a'], inside: blazerBadge('#173f80', '#f4f6fa', '#0068b5') });
export const investor4 = () => make('investor4', 'L4_investor', { hair: '#a88452', brow: '#7a5a30', eye: 'dot', mouth: 'smile', body: ['#cfe0f2', '#9fb8d6', '#5e7896'], inside: pufferVest('#2c3a4e', '#d4e4f4'), shoe: '#6a4a2a' });
export const uncleSam = () => make('uncleSam', 'L4_uncleSam', { hair: '#ececee', brow: '#d8d8dc', eye: 'lid', mouth: 'smirk', body: ['#2a3a7a', '#1a2658', '#0a1230'], inside: tailcoat });
export const photographer4 = () => make('photographer4', 'L4_photo', { hair: '#b0642e', eye: 'dot', mouth: 'flat', body: ['#6a6a52', '#4a4a38', '#24241a'], inside: pufferVest('#5a5a40', '#e8e4dc'), shoe: '#2a1c14' });
// ПРАВКА: Джобс 2006 — рисунок 2011 (водолазка, круглые очки, щетина), но обычной комплекции
export const jobs06 = () => { const c = jobs11(); c.spec.name = 'jobs06'; c.spec.body.rx /= .9; return c; };

// кто говорит (words.json) по рисунку героя — дополнение SP_OF chars_L2 (person() берёт sp отсюда, если постановка не задала sp)
// Имена ролей — из script.md L004 (OTELLINI, JOBS, INTEL EXEC, AIDE, BOARD, SWAN, TSMC ENGINEER, INTEL ENGINEER, APPLE ENGINEER, GELSINGER,
// CUSTOMER, INTEL, INVESTOR, JENSEN, TAN). Немые: Трамп, Маск, Кук, Лиза Су, Чанг, дядя Сэм.
Object.assign(SP_OF, { otellini: 'OTELLINI', jobs06: 'JOBS', jobs11: 'JOBS', intelExec: 'INTEL EXEC', aide: 'AIDE', intelBoard: 'BOARD', swan: 'SWAN', tsmcEng: 'TSMC ENGINEER',
  intelEng: 'INTEL ENGINEER', appleEng: 'APPLE ENGINEER', gelsinger: 'GELSINGER', customer: 'CUSTOMER', intelRep: 'INTEL', investor4: 'INVESTOR', jensen: 'JENSEN', tan: 'TAN',
  trump: '', musk: '', cook: '', lisaSu: '', chang: '', uncleSam: '', viewer: 'VIEWER' });

// все герои L004 по группам — для листа (tools/charsheet.mjs) и окон сплитов / фото на доске (film_core BASE_HEROES)
import { jensenB, trump, cook, lisaSu, chang, intelBoard, boardBg, aide, viewer, trader, trader2 } from './chars_L3.js';
import { musk } from './chars_L2.js';
export { musk };
export const CAST = {
  'новые': { otellini: ['Пол Отеллини 2006', otellini], swan: ['Боб Свон 2019', swan], gelsinger: ['Пэт Гелсингер 2021–24', gelsinger], tan: ['Лип-Бу Тан 2025–26', tan],
    intelExec: ['INTEL EXEC 1991 (Intel Inside)', intelExec], tsmcEng: ['TSMC ENGINEER', tsmcEng], intelEng: ['INTEL ENGINEER', intelEng], appleEng: ['APPLE ENGINEER', appleEng],
    customer: ['CUSTOMER (клиент фабрики)', customer], intelRep: ['INTEL (продавец Foundry)', intelRep], investor4: ['INVESTOR', investor4], uncleSam: ['дядя Сэм («Вашингтон»)', uncleSam], photographer4: ['фотограф', photographer4] },
  'правка': { jobs06: ['Стив Джобс 2006', jobs06] },
  'берём': { jensenB: ['Дженсен Хуанг 2025', jensenB], trump: ['Дональд Трамп', trump], musk: ['Илон Маск (L002)', musk], cook: ['Тим Кук 2020', cook], lisaSu: ['Лиза Су', lisaSu],
    chang: ['Моррис Чанг', chang], intelBoard: ['BOARD Intel 2005', intelBoard], boardBg0: ['совет (фон) 0', () => boardBg(0)], boardBg3: ['совет (фон) 3', () => boardBg(3)],
    aide: ['AIDE', aide], viewer: ['VIEWER (зритель)', viewer], trader: ['трейдер 1', trader], trader2: ['трейдер 2', trader2] },
};
