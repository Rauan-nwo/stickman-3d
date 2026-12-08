// L006 film/chars_L6x.js — герои, которых не хватало по шотлисту (2026-11-30). Тот же риг и облик, что в chars_L6.js: карикатурные стикмены,
// у реальных людей портретного сходства нет (футболист и исполнители скетча обезличены: без номеров, эмблем и узнаваемых причёсок).
//   littleSteve   №37, 161, 201 — маленький Стив на карточке NEVER RICH (ставить с fs × KID_FS)
//   fortuneTeller №37 — гадалка (платок, шаль); в кадре карточки — только рука: props_L6x.tellerHand + crystalBall
//   grandma       №87 — бабушка с вязанием (анкета MATCH!)
//   groom(i)      №88 — женихи, 4 разных (i 0..3): смокинг, бабочка, цветок в петлице
//   teen          №113 — подросток с профилем (кепка козырьком назад, наушники на шее)
//   footballer    №115 — футболист в плеере: белая форма с диагональной полосой, повязка (без номера и эмблем)
//   sketchGuy(i)  №124 — двое исполнителей скетча (i 0..1): шапки, толстовки
//   steveOld      №162 — Стив-старик: те же пряди, седые, очки, кардиган
//   steveMom      №160 — мама Стива
//   reporter      №199 — репортёр с блокнотом, бейдж PRESS
//   passerby(i)   №135 — прохожие для очереди у киоска (i 0..5)
//   lawyerAnon(i) №141, 156 — юристы очереди: anon(i) из chars_L6.js (ставить силуэтом ...ANON) + портфель props_L6x.briefcaseHeld
// Очереди ставит staging/extras.js: queueLine(M | null, ...). Список CAST_X — для листа extra_chars.
import { HATS, ell } from 'engine';
import { make, tee, polo, suit, knit, plaid, dress, cardigan, hairHat as H, roundGlasses, rectGlasses, readers, both, SP_OF } from './chars_L2.js';
import { steveHat, anon, napeFix, TOP_FULL } from './chars_L6.js';
// со спины волосы закрывают затылок до шеи (светлая полоса под стрижкой читалась бы лицом) — тот же приём, что у Маска и anon в chars_L6.js
const NF = (st, extra) => { const base = napeFix(H(st), st.mid, st.dark, TOP_FULL); return (x, Hd, S, VW, p) => { base(x, Hd, S, VW, p); if (extra) extra(x, S, VW, p); }; };
import { notebook, cappuccino } from './props_L6.js';
import { knittingHeld, briefcaseHeld, soccerBallHeld, micHeld, keyHeld, lemonCupHeld } from './props_L6x.js';

const RX = 104, TAU = Math.PI * 2;
const poly = (x, pts, fill, stroke, lw) => { x.beginPath(); x.moveTo(pts[0][0], pts[0][1]); for (const p of pts.slice(1)) p.length === 4 ? x.quadraticCurveTo(p[0], p[1], p[2], p[3]) : x.lineTo(p[0], p[1]); x.closePath(); if (fill) { x.fillStyle = fill; x.fill(); } if (stroke) { x.lineWidth = lw; x.strokeStyle = stroke; x.lineJoin = 'round'; x.stroke(); } };
const path = (x, pts, w, col) => { x.beginPath(); x.moveTo(pts[0][0], pts[0][1]); for (const p of pts.slice(1)) p.length === 4 ? x.quadraticCurveTo(p[0], p[1], p[2], p[3]) : x.lineTo(p[0], p[1]); x.lineWidth = w; x.lineCap = 'round'; x.lineJoin = 'round'; x.strokeStyle = col; x.stroke(); };
const cloth = fn => (x, B, S, VW) => { x.save(); x.translate(B.cx, B.cy); x.scale(B.rx / RX, 1); fn(x, S, VW); x.restore(); };
const isBack = VW => !!VW && VW.view === 'back';
const VIEWS = { threeQuarter: .3, side: .5, back: 0 };
const offOf = (VW, p) => (VW && VIEWS[VW.view] != null ? VW.facing * VIEWS[VW.view] * 126 : 0) + ((p && p.turn) || 0) * 126;
export const KID_FS = .62;   // ребёнок: тот же риг, масштаб фигуры × KID_FS

// ---------- головные уборы и приметы (поверх причёски; голова — круг r≈134 в (0, 0)) ----------
// платок гадалки: закрывает свод, узел сбоку, монетки по краю
const kerchief = (col, dk) => (x, S, VW, p) => { const ink = S.colors.ink, o = offOf(VW, p) * .4;
  poly(x, [[-140, -34], [-152, -120, -84, -156], [0, -176, 84, -156], [152, -120, 140, -34], [o + 70, -78, o, -84], [o - 70, -78, -140, -34]], col, ink, S.lw);
  path(x, [[-120, -70], [o, -116, 120, -70]], 6, dk);
  if (isBack(VW)) { poly(x, [[-30, 60], [0, 30, 30, 60], [44, 150], [0, 120], [-44, 150]], col, ink, S.lw * .8); return; }
  poly(x, [[136, -40], [176, -20], [168, 40], [150, 0], [140, 46], [126, -8]], col, ink, S.lw * .8);
  for (let i = -2; i <= 2; i++) ell(x, o + i * 44, -74 + Math.abs(i) * 9, 9, 9, '#e0b860', ink, 2.5); };
// кепка козырьком назад (подросток)
const capBack = (col, dk) => (x, S, VW, p) => { const ink = S.colors.ink, f = VW && VW.view !== 'front' && VW.view !== 'back' ? VW.facing : 0;
  if (isBack(VW)) { poly(x, [[-136, -30], [-146, -120, -78, -152], [0, -168, 78, -152], [146, -120, 136, -30]], col, ink, S.lw); poly(x, [[-96, -30], [-110, 30, 0, 44], [110, 30, 96, -30]], dk, ink, S.lw * .8); return; }
  poly(x, [[-138, -52], [-148, -124, -80, -154], [0, -172, 80, -154], [148, -124, 138, -52], [60, -84, 0, -86], [-60, -84, -138, -52]], col, ink, S.lw);
  if (f) poly(x, [[-f * 120, -70], [-f * 210, -64, -f * 214, -40], [-f * 150, -34, -f * 124, -44]], dk, ink, S.lw * .8);   // козырёк торчит назад
  path(x, [[-40, -86], [0, -62, 40, -86]], 5, dk); ell(x, 0, -166, 11, 8, dk, ink, 3); };
// вязаная шапка с отворотом (исполнители скетча)
const beanie = (col, dk, pom) => (x, S, VW, p) => { const ink = S.colors.ink;
  poly(x, [[-140, -44], [-150, -130, -84, -170], [0, -196, 84, -170], [150, -130, 140, -44]], col, ink, S.lw);
  poly(x, [[-146, -34], [-146, -80], [0, -104, 146, -80], [146, -34], [0, -60, -146, -34]], dk, ink, S.lw * .85);
  for (let k = -110; k <= 110; k += 22) path(x, [[k, -84 - (1 - Math.abs(k) / 130) * 14], [k, -48 - (1 - Math.abs(k) / 130) * 14]], 2.5, 'rgba(0,0,0,.28)');
  if (pom) ell(x, 0, -200, 26, 24, pom, ink, S.lw * .8); };
// спортивная повязка на лоб
const sweatband = col => (x, S, VW) => { path(x, [[-130, -62], [0, -98, 130, -62]], 20, S.colors.ink); path(x, [[-130, -62], [0, -98, 130, -62]], 12, col); };
// морщинки и седые брови Стива-старика
const wrinkles = (x, S, VW, p) => { if (isBack(VW)) return; const o = offOf(VW, p); for (const sd of [-1, 1]) { path(x, [[o + sd * 74, 6], [o + sd * 94, -2]], 3, 'rgba(90,60,50,.55)'); path(x, [[o + sd * 76, 18], [o + sd * 96, 18]], 3, 'rgba(90,60,50,.55)'); }
  path(x, [[o - 40, -70], [o, -76, o + 40, -70]], 3, 'rgba(90,60,50,.4)'); };
// наушники на шее (подросток), бабочка и цветок (жених), шаль (гадалка), форма футболиста, толстовка — одежда поверх корпуса
const teenTee = col => cloth((x, S, VW) => { const ink = S.colors.ink; path(x, [[-70, -146], [-84, -104, -40, -92], [0, -86, 40, -92], [84, -104, 70, -146]], 16, ink); path(x, [[-70, -146], [-84, -104, -40, -92], [0, -86, 40, -92], [84, -104, 70, -146]], 9, '#3a3436');
  for (const sd of [-1, 1]) ell(x, sd * 76, -132, 20, 26, '#c4472d', ink, 4); if (isBack(VW)) return;
  poly(x, [[-40, -20], [40, -20], [52, 60], [-52, 60]], null, 'rgba(0,0,0,.35)', 3); for (const k of [-26, 0, 26]) ell(x, k, 22, 9, 9, col, ink, 2.5); });   // абстрактный принт: три кружка в рамке
const tux = (lapel, bow, flower) => cloth((x, S, VW) => { const ink = S.colors.ink; if (isBack(VW)) { path(x, [[0, -150], [0, 160]], 3, 'rgba(0,0,0,.35)'); return; }
  poly(x, [[-34, -152], [34, -152], [0, -40]], '#f6f2ea', null); poly(x, [[-36, -152], [-96, -134], [-60, -60], [0, -36], [-10, -110]], lapel, ink, 4); poly(x, [[36, -152], [96, -134], [60, -60], [0, -36], [10, -110]], lapel, ink, 4);
  poly(x, [[0, -128], [-34, -146], [-34, -110]], bow, ink, 3.5); poly(x, [[0, -128], [34, -146], [34, -110]], bow, ink, 3.5); ell(x, 0, -128, 8, 9, bow, ink, 3);
  for (const py of [-80, -56]) ell(x, 0, py, 4, 4, '#2a2228', null);
  for (let i = 0; i < 5; i++) ell(x, -62 + Math.cos(i * 1.257) * 9, -92 + Math.sin(i * 1.257) * 9, 7, 7, flower, ink, 2); ell(x, -62, -92, 5, 5, '#e0b860', ink, 1.5);
  for (const py of [0, 46]) ell(x, 0, py, 6, 6, '#1a1210', null); });
const shawl = (col, fr) => cloth((x, S, VW) => { const ink = S.colors.ink; if (isBack(VW)) { poly(x, [[-104, -150], [104, -150], [0, 60]], col, ink, 4); return; }
  poly(x, [[-30, -152], [30, -152], [0, -110]], '#f4f1ea', null); poly(x, [[-34, -154], [-104, -140], [-110, 10], [-10, -70], [0, -112]], col, ink, 4); poly(x, [[34, -154], [104, -140], [110, 10], [10, -70], [0, -112]], col, ink, 4);
  for (let i = 0; i < 6; i++) for (const sd of [-1, 1]) path(x, [[sd * (104 - i * 17), -6 - i * 12.5], [sd * (110 - i * 17), 18 - i * 12.5]], 3.5, fr);
  ell(x, 0, -84, 13, 13, '#e0b860', ink, 3); ell(x, 0, -84, 5, 5, '#c4472d', null); });
const kit = (sash, trim) => cloth((x, S, VW) => { const ink = S.colors.ink; x.save(); x.beginPath(); x.rect(-120, -160, 240, 330); x.clip(); x.rotate(-.5); x.fillStyle = sash; x.fillRect(-200, -34, 400, 46); x.restore();
  if (isBack(VW)) { path(x, [[-40, -150], [0, -134, 40, -150]], 7, trim); return; } poly(x, [[-34, -154], [0, -104], [34, -154]], '#f4f1ea', null); path(x, [[-38, -154], [0, -100], [38, -154]], 9, trim);
  path(x, [[-104, 122], [104, 122]], 8, trim); });
const hoodieX = (col, dk) => cloth((x, S, VW) => { const ink = S.colors.ink; if (isBack(VW)) { poly(x, [[-92, -150], [-70, -40, 0, -24], [70, -40, 92, -150], [40, -164, -92, -150]], dk, ink, 3.5); return; }
  poly(x, [[-34, -154], [-92, -140], [-64, -104], [-8, -92], [0, -104]], dk, ink, 3.5); poly(x, [[34, -154], [92, -140], [64, -104], [8, -92], [0, -104]], dk, ink, 3.5);
  for (const sd of [-1, 1]) path(x, [[sd * 16, -96], [sd * 20, -40]], 4.5, '#f1ede4'); poly(x, [[-66, 60], [66, 60], [80, 132], [-80, 132]], null, 'rgba(0,0,0,.4)', 3); });
const kidTee = (a, b) => cloth((x, S, VW) => { for (let y = -130; y < 160; y += 52) { x.fillStyle = b; x.fillRect(-124, y, 248, 24); } if (isBack(VW)) return; path(x, [[-36, -150], [0, -128, 36, -150]], 7, 'rgba(0,0,0,.35)'); });
const coat = (lapel, badgeCol) => cloth((x, S, VW) => { const ink = S.colors.ink; if (isBack(VW)) { path(x, [[0, -150], [0, 160]], 3, 'rgba(0,0,0,.3)'); path(x, [[-100, 40], [100, 40]], 12, lapel); return; }
  poly(x, [[-30, -152], [30, -152], [0, -90]], '#f4f1ea', null); poly(x, [[-34, -152], [-98, -132], [-70, -70], [0, -70], [-8, -110]], lapel, ink, 4); poly(x, [[34, -152], [98, -132], [70, -70], [0, -70], [8, -110]], lapel, ink, 4);
  path(x, [[0, -70], [0, 160]], 3, 'rgba(0,0,0,.35)'); for (const py of [-30, 80]) for (const sd of [-1, 1]) ell(x, sd * 22, py, 6, 6, '#5a3a2a', ink, 2);
  path(x, [[-104, 34], [104, 34]], 16, ink); path(x, [[-104, 34], [104, 34]], 10, lapel); x.fillStyle = '#e0b860'; x.fillRect(-12, 24, 24, 20); x.strokeStyle = ink; x.lineWidth = 3; x.strokeRect(-12, 24, 24, 20);
  x.save(); x.translate(58, -50); x.rotate(.05); x.beginPath(); x.roundRect(-30, 0, 60, 40, 5); x.fillStyle = '#f4ead2'; x.fill(); x.lineWidth = 3.5; x.strokeStyle = ink; x.stroke(); x.fillStyle = badgeCol; x.fillRect(-28, 2, 56, 14);
  x.fillStyle = '#fff'; x.font = 'bold 12px Verdana, Arial'; x.textAlign = 'center'; x.fillText('PRESS', 0, 13); x.fillStyle = 'rgba(40,30,24,.55)'; x.fillRect(-20, 23, 40, 4); x.fillRect(-20, 31, 26, 4); x.restore(); });

// ---------- причёски ----------
HATS.L6_teller = H({ style: 'bob', light: '#4a3440', mid: '#2a1a24', dark: '#100a10', gloss: .3 }, kerchief('#8a3a6a', '#e0b860'));
HATS.L6_grandma = H({ style: 'bun', light: '#f4f2ee', mid: '#c8c6c8', dark: '#8e8c92', gloss: .35 }, readers);
HATS.L6_groom1 = NF({ style: 'buzz', light: '#e0a066', mid: '#b0642e', dark: '#5e3016', gloss: .15 });
HATS.L6_groom2 = NF({ style: 'curly', light: '#4a3a30', mid: '#261c16', dark: '#0e0a08', gloss: .15 }, roundGlasses);
HATS.L6_groom3 = NF({ style: 'fringeBald', light: '#8a7a6a', mid: '#5a4a3a', dark: '#2a2018' });
HATS.L6_groom0 = H({ style: 'part', light: '#f1d9a0', mid: '#cfae6c', dark: '#8c6d36', gloss: .3 });
HATS.L6_teen = H({ style: 'messy', light: '#c88a54', mid: '#9a5a2c', dark: '#5a3014', gloss: .2 }, capBack('#3f8a84', '#1e4e4a'));
HATS.L6_striker = NF({ style: 'buzz', light: '#5e4a3c', mid: '#2a1c14', dark: '#120a06' }, sweatband('#3f8a84'));
HATS.L6_sk0 = NF({ style: 'buzz', light: '#5a4a3a', mid: '#3a2c20', dark: '#1a120c' }, beanie('#b5532e', '#7c2c1c', '#f4ead2'));
HATS.L6_sk1 = NF({ style: 'buzz', light: '#3c3a44', mid: '#16141a', dark: '#060508' }, both(beanie('#4a6a8a', '#2c3e66'), rectGlasses));
const OLD = { light: '#f4f2ee', mid: '#b8b5b8', dark: '#7c7a80' };
HATS.L6_steveOld = (x, Hd, S, VW, p) => { steveHat(OLD)(x, Hd, S, VW, p); roundGlasses(x, S, VW, p); wrinkles(x, S, VW, p); };
HATS.L6_mom = H({ style: 'bob', light: '#5a4a52', mid: '#2a2028', dark: '#0e0a0e', gloss: .45 });
HATS.L6_reporter = NF({ style: 'messy', light: '#e89a54', mid: '#c0622a', dark: '#6a2e10', gloss: .3 }, rectGlasses);   // не 'pony': в анфас хвост ложится на лицо
HATS.L6_pass0 = NF({ style: 'afro', light: '#4a3a30', mid: '#261c16', dark: '#0e0a08' });
HATS.L6_pass1 = H({ style: 'pony', light: '#f1d9a0', mid: '#cfae6c', dark: '#8c6d36', gloss: .4 });
HATS.L6_pass2 = NF({ style: 'bald', light: '#5a4a3a', mid: '#3a2c20', dark: '#1a120c' });
HATS.L6_pass3 = H({ style: 'curly', light: '#c8642a', mid: '#9a4a1c', dark: '#5a2a0c', gloss: .25 });
HATS.L6_pass4 = H({ style: 'part', light: '#3c3a44', mid: '#16141a', dark: '#060508', gloss: .4 }, rectGlasses);
HATS.L6_pass5 = H({ style: 'bob', light: '#b0603a', mid: '#7e3a1e', dark: '#3e1a0c', gloss: .35 });

// ---------- герои ----------
export const littleSteve = () => make('littleSteve', 'L6_steve', { hair: '#1c161c', brow: '#1c161c', eye: 'dot', mouth: 'smile', body: ['#f0c860', '#d8a030', '#8a5e14'], inside: kidTee('#d8a030', 'rgba(196,71,45,.75)'), shoe: '#c4472d' });
export const fortuneTeller = () => make('fortuneTeller', 'L6_teller', { hair: '#2a1a24', eye: 'lid', mouth: 'smirk', body: ['#7a5a8e', '#4e3462', '#241630'], inside: shawl('#8a3a6a', '#e0b860'), shoe: '#241630' });
export const grandma = () => make('grandma', 'L6_grandma', { hair: '#c8c6c8', brow: '#8e8c92', eye: 'dot', mouth: 'smile', body: ['#c8a8d8', '#9a78b0', '#4e3a60'], inside: cardigan, shoe: '#6a4a3a' });
const GROOMS = [[['#a8c8d8', '#7aa0b8', '#3a5668'], '#5a8098', '#c4472d', '#e8a0a0'], [['#e8d8a8', '#c8b078', '#7a6638'], '#a89058', '#3f8a84', '#f4ead2'], [['#c8a8b8', '#a07890', '#583a4c'], '#80586e', '#2c3e66', '#ffd27a'], [['#b0c8a0', '#86a274', '#445a38'], '#688458', '#8a3a6a', '#f4ead2']];
export const groom = (i = 0) => { const [b, lap, bow, fl] = GROOMS[i % 4]; return make('groom' + (i % 4), 'L6_groom' + (i % 4), { hair: '#5a4a3a', eye: 'dot', mouth: i % 2 ? 'flat' : 'smile', body: b, inside: tux(lap, bow, fl), shoe: '#2a1c14' }); };
export const teen = () => make('teen', 'L6_teen', { hair: '#9a5a2c', brow: '#6a3a18', eye: 'dot', mouth: 'smile', body: ['#c8d870', '#9cb040', '#506018'], inside: teenTee('#f4ead2'), shoe: '#e8e2d8' });
export const footballer = () => make('footballer', 'L6_striker', { hair: '#2a1c14', eye: 'dot', mouth: 'smile', body: ['#fbf8f0', '#e6e0d2', '#a8a090'], inside: kit('#3f8a84', '#c4472d'), shoe: '#c4472d' });
export const sketchGuy = (i = 0) => (i % 2 ? make('sketchGuy1', 'L6_sk1', { hair: '#16141a', eye: 'dot', mouth: 'flat', body: ['#a8a4b0', '#7a7684', '#3e3a46'], inside: hoodieX('#7a7684', '#5a5664'), shoe: '#e8e2d8' })
  : make('sketchGuy0', 'L6_sk0', { hair: '#3a2c20', eye: 'lid', mouth: 'smirk', body: ['#d8b070', '#b08a44', '#5e4820'], inside: hoodieX('#b08a44', '#8a6a30'), shoe: '#3a2a22' }));
export const steveOld = () => make('steveOld', 'L6_steveOld', { hair: '#b8b5b8', brow: '#9a989c', eye: 'lid', mouth: 'flat', body: ['#8e9cb0', '#62708a', '#303a4e'], inside: cardigan, shoe: '#5a4a44' });
export const steveMom = () => make('steveMom', 'L6_mom', { hair: '#2a2028', eye: 'dot', mouth: 'smile', body: ['#e0a098', '#b86a64', '#6a3430'], inside: knit('#b86a64'), shoe: '#6a3430' });
export const reporter = () => make('reporter', 'L6_reporter', { hair: '#c0622a', brow: '#8a4418', eye: 'dot', mouth: 'smile', body: ['#e0cca0', '#bca470', '#6e5c34'], inside: coat('#a89058', '#2b4f96'), shoe: '#3a2a22' });
const PASS = [[['#e08a5c', '#c0623a', '#74321c'], tee('#c0623a')], [['#a8c08a', '#7a9a5c', '#3c5228'], polo('#7a9a5c', '#5e7c44')], [['#8e9cb0', '#62708a', '#303a4e'], plaid('rgba(20,30,60,.3)', '#62708a')],
  [['#e0b860', '#b88a34', '#6a4c18'], dress('#b88a34', false)], [['#b8b4ac', '#8e8a84', '#4e4a46'], knit('#8e8a84')], [['#c8a8d8', '#9a78b0', '#4e3a60'], tee('#9a78b0')]];
export const passerby = (i = 0) => { const k = ((i % 6) + 6) % 6, [b, ins] = PASS[k]; return make('passerby' + k, 'L6_pass' + k, { hair: '#3a2c20', eye: 'dot', mouth: k % 2 ? 'flat' : 'smile', body: b, inside: ins, shoe: '#3a2a22' }); };
export const lawyerAnon = (i = 0) => anon(i);
Object.assign(SP_OF, { littleSteve: '', fortuneTeller: '', grandma: '', groom0: '', groom1: '', groom2: '', groom3: '', teen: '', footballer: '', sketchGuy0: '', sketchGuy1: '', steveOld: '', steveMom: '', reporter: '',
  passerby0: '', passerby1: '', passerby2: '', passerby3: '', passerby4: '', passerby5: '' });

// лист extra_chars: id -> [подпись, рисунок, предмет в правой кисти, масштаб фигуры]
export const CAST_X = {
  littleSteve: ['маленький Стив (№37)', littleSteve, null, KID_FS], fortuneTeller: ['гадалка (№37)', fortuneTeller, null, 1], grandma: ['бабушка (№87)', grandma, knittingHeld(), 1],
  groom0: ['жених 1 (№88)', () => groom(0), null, 1], groom1: ['жених 2', () => groom(1), null, 1], groom2: ['жених 3', () => groom(2), null, 1], groom3: ['жених 4', () => groom(3), null, 1],
  teen: ['подросток с профилем (№113)', teen, null, .9], footballer: ['футболист (№115)', footballer, soccerBallHeld(), 1], sketchGuy0: ['скетч, первый (№124)', () => sketchGuy(0), micHeld(), 1], sketchGuy1: ['скетч, второй', () => sketchGuy(1), micHeld(), 1],
  steveOld: ['Стив-старик (№162)', steveOld, cappuccino(), 1], steveMom: ['мама Стива (№160)', steveMom, keyHeld(), 1], reporter: ['репортёр (№199)', reporter, notebook(1), 1],
  passerby0: ['прохожий 1 (№135)', () => passerby(0), lemonCupHeld(), 1], passerby3: ['прохожий 4', () => passerby(3), null, 1],
};
