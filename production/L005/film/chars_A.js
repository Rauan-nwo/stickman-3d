// film/chars_A.js — второстепенные герои глав 2–4 (исполнитель A) на каркасе make() из chars_L2.js (руки с локтем, ноги с коленом, plantLegs .02).
// Каст по рисунку = по голосу (voice_fish/cast.json): пол и возраст рисунка совпадают с голосом роли. Никто не похож на главных героев
// (у Маска — зачёс назад и чёрный костюм, у Дарио — кудри и очки, у Даниэлы — каре и бордовый жакет, у Альтмана — серый свитер).
//   student   — STUDENT (жен., молодая): тёмный хвост, бордовая толстовка
//   reporter  — REPORTER (муж., молодой): рыжеватый пробор, бежевый пиджак, синий галстук (микрофон — props_A.mic)
//   engineer  — ENGINEER (муж., молодой): взъерошенные чёрные волосы, тёмно-серая толстовка
//   engineer2 — ENGINEER 2 (жен., молодая): чёрное каре, зелёная рубашка поверх футболки
//   user      — USER, инженер ночной смены 2023 (муж., молодой): светлые взъерошенные, оливковая толстовка
//   worker    — WORKER (муж., молодой): короткие тёмные, оранжевый жилет со светоотражающими полосами
//   foreman   — FOREMAN (муж., зрелый): венчик с проседью, усы, жёлтый жилет поверх клетчатой рубашки
//   coach     — COACH (муж., низкий голос): лысина с венчиком, усы, чёрная футболка с надписью RIVAL на груди
//   boxer     — BOXER (муж., молодой): тёмная взъерошенная, красная майка; в #122 футболка задом наперёд — бирка наружу (tagOut)
//   assistant — ASSISTANT (жен.): тёмный пучок, бирюзовый жакет — ассистент Бэнкман-Фрида (та же роль у Альтмана — гл. 7, исполнитель B)
//   inmate    — INMATE (муж., низкий): бритый тёмный, оранжевая тюремная рубашка (у Бэнкман-Фрида — хаки)
//   buyer     — BUYER (муж., «дорогой»): гладко зачёсанные с проседью, тёмно-синий костюм в полоску, золотой галстук
//   lawyer    — LAWYER (жен., зрелая): седой пучок, чёрный костюм, белая блуза
//   clerk     — секретарь суда (без реплик): короткая стрижка, серый жилет поверх голубой рубашки
//   judge     — судья (без реплик): белый венчик, чёрная мантия с белым воротником
//   staffA/B/C — сотрудники OpenAI 2020 с коробками (без реплик, в глубине)
import { HATS, ell } from 'engine';
import { make, suit, tee, knit, shirtTie, hairHat, roundGlasses, beard, both } from './chars_L2.js';

const RX = 104;
const cloth = fn => (x, B, S, VW) => { x.save(); x.translate(B.cx, B.cy); x.scale(B.rx / RX, 1); fn(x, S, VW); x.restore(); };
const isBack = VW => !!VW && VW.view === 'back';
const path = (x, pts, w, col) => { x.beginPath(); x.moveTo(pts[0][0], pts[0][1]); for (const p of pts.slice(1)) p.length === 4 ? x.quadraticCurveTo(p[0], p[1], p[2], p[3]) : x.lineTo(p[0], p[1]); x.lineWidth = w; x.lineCap = 'round'; x.lineJoin = 'round'; x.strokeStyle = col; x.stroke(); };
const poly = (x, pts, fill, stroke, lw) => { x.beginPath(); x.moveTo(pts[0][0], pts[0][1]); for (const p of pts.slice(1)) p.length === 4 ? x.quadraticCurveTo(p[0], p[1], p[2], p[3]) : x.lineTo(p[0], p[1]); x.closePath(); if (fill) { x.fillStyle = fill; x.fill(); } if (stroke) { x.lineWidth = lw; x.strokeStyle = stroke; x.lineJoin = 'round'; x.stroke(); } };

// толстовка: капюшон на плечах, шнурки, карман-кенгуру
const hoodie = (hood, string = '#e8e4dc') => cloth((x, S, VW) => { const ink = S.colors.ink;
  if (isBack(VW)) { poly(x, [[-70, -150], [0, -110], [70, -150], [60, -90], [-60, -90]], hood, ink, 4); return; }
  poly(x, [[-80, -150], [-30, -112], [0, -104], [30, -112], [80, -150], [60, -160], [-60, -160]], hood, ink, 4);
  for (const sd of [-1, 1]) path(x, [[sd * 16, -110], [sd * 18, -50]], 4, string);
  poly(x, [[-60, 40], [60, 40], [72, 120], [-72, 120]], null, 'rgba(0,0,0,.35)', 3); path(x, [[-80, -60], [-90, 0, -80, 60]], 9, 'rgba(255,255,255,.12)'); });
// рабочий жилет со светоотражающими полосами поверх футболки/рубашки
const vest = (col, under, plaid) => cloth((x, S, VW) => { const ink = S.colors.ink;
  if (plaid) for (let k = -120; k < 120; k += 40) { x.fillStyle = plaid; x.fillRect(k, -160, 10, 320); x.fillRect(-120, k, 240, 10); }
  if (isBack(VW)) { x.fillStyle = col; x.fillRect(-104, -150, 208, 300); for (const y of [-10, 60]) { x.fillStyle = '#e8eef2'; x.fillRect(-104, y, 208, 16); } return; }
  poly(x, [[-30, -150], [30, -150], [0, -100]], under, null);
  for (const sd of [-1, 1]) { poly(x, [[sd * 30, -150], [sd * 104, -140], [sd * 104, 160], [sd * 14, 160], [sd * 14, -80]], col, ink, 4);
    for (const y of [-10, 60]) { x.fillStyle = '#e8eef2'; x.fillRect(sd > 0 ? 16 : -104, y, 88, 16); x.strokeStyle = 'rgba(0,0,0,.25)'; x.lineWidth = 2; x.strokeRect(sd > 0 ? 16 : -104, y, 88, 16); } } });
// футболка с надписью на груди (тренер: RIVAL)
const printTee = (word, ink2 = '#e8e4dc') => cloth((x, S, VW) => { if (isBack(VW)) { path(x, [[-50, -150], [0, -140], [50, -150]], 4, 'rgba(0,0,0,.35)'); return; }
  path(x, [[-38, -150], [0, -118], [38, -150]], 7, 'rgba(0,0,0,.4)');
  if (VW && VW.view === 'side') return;   // в профиль надпись на груди не видна (ревью 1, #118–#119: RIVAL открывается разворотом на «coach»)
  x.save(); x.font = "900 64px Bahnschrift, 'Arial Black', sans-serif"; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = ink2; x.fillText(word, 0, -40, 180); x.restore();
  path(x, [[-80, -60], [-90, 0, -80, 60]], 9, 'rgba(255,255,255,.12)'); });
// майка; tagOut — футболка задом наперёд: на спине у ворота торчит белая бирка (видна со спины)
const tank = (col, tagOut) => cloth((x, S, VW) => { const ink = S.colors.ink;
  if (isBack(VW)) { path(x, [[-40, -150], [0, -112], [40, -150]], 7, 'rgba(0,0,0,.4)');   // задом наперёд: вырез ворота спереди оказался сзади
    if (tagOut) { poly(x, [[-17, -146], [17, -146], [15, -104], [-15, -104]], '#f6f4ee', ink, 3.5); path(x, [[-9, -134], [9, -134]], 4, '#c0392b'); path(x, [[-9, -122], [7, -122]], 3, '#999'); path(x, [[-9, -113], [8, -113]], 3, '#999'); } return; }   // ревью 1 (#122): маленькая бирка у ворота, не «записка» на спине
  if (!tagOut) path(x, [[-38, -150], [0, -112], [38, -150]], 7, 'rgba(0,0,0,.4)'); else path(x, [[-40, -150], [0, -140], [40, -150]], 4, 'rgba(0,0,0,.4)');
  path(x, [[-80, -60], [-90, 0, -80, 60]], 9, 'rgba(255,255,255,.16)'); });
// тюремная рубашка (оранжевая) с номером на кармане
const jumpsuit = col => cloth((x, S, VW) => { const ink = S.colors.ink; if (isBack(VW)) { path(x, [[0, -150], [0, 160]], 3, 'rgba(0,0,0,.3)'); return; }
  poly(x, [[-34, -152], [-4, -152], [0, -118], [-26, -126]], col, ink, 3); poly(x, [[34, -152], [4, -152], [0, -118], [26, -126]], col, ink, 3);
  path(x, [[0, -118], [0, 160]], 2.5, 'rgba(0,0,0,.35)'); poly(x, [[30, -110], [76, -110], [76, -74], [30, -74]], null, 'rgba(0,0,0,.35)', 3);
  x.save(); x.font = "700 20px 'Courier New', monospace"; x.fillStyle = 'rgba(0,0,0,.55)'; x.textAlign = 'center'; x.fillText('4471', 53, -86); x.restore(); });
// мантия судьи: чёрная, белый воротник-жабо
const robe = cloth((x, S, VW) => { const ink = S.colors.ink; if (isBack(VW)) return; poly(x, [[-30, -152], [30, -152], [16, -96], [-16, -96]], '#f4f2ee', ink, 3); path(x, [[0, -96], [0, 160]], 3, 'rgba(255,255,255,.08)');
  for (const sd of [-1, 1]) path(x, [[sd * 50, -140], [sd * 60, 150]], 3, 'rgba(255,255,255,.07)'); });
// жилет поверх рубашки (секретарь суда)
const waistcoat = (col, shirt) => cloth((x, S, VW) => { const ink = S.colors.ink; if (isBack(VW)) return;
  poly(x, [[-30, -152], [30, -152], [0, -60]], shirt, ink, 3); for (const sd of [-1, 1]) poly(x, [[sd * 30, -150], [sd * 100, -130], [sd * 100, 150], [sd * 4, 150], [sd * 4, -60]], col, ink, 4);
  for (const py of [-30, 20, 70]) ell(x, 10, py, 5, 5, '#d8c8a0', ink, 2); });
// пиджак в полоску (покупатель)
const pinstripe = (base) => cloth((x, S, VW) => { x.save(); x.strokeStyle = 'rgba(220,220,240,.13)'; x.lineWidth = 2; for (let k = -100; k <= 100; k += 18) { x.beginPath(); x.moveTo(k, -160); x.lineTo(k, 160); x.stroke(); } x.restore(); base(x, { cx: 0, cy: 0, rx: RX }, S, VW); });

HATS.LA_student = hairHat({ style: 'pony', light: '#4a3a34', mid: '#2a1e1a', dark: '#100a08' });
HATS.LA_reporter = hairHat({ style: 'buzz', light: '#4a3426', mid: '#2a1c14', dark: '#100a06', gloss: .1 }, roundGlasses);   // ревью 2 (гл. 2, #70–#71): «шапка-гриб» afro читалась шлемом — короткий тёмный ёжик по своду черепа + круглые очки (≠ Маск, Альтман, Дарио); репортёр только в гл. 2   // ведущий (S14): репортёр ≠ Маск — тёмная пышная шевелюра и круглые очки (было: русый пробор, как у Маска)
HATS.LA_eng = hairHat({ style: 'messy', light: '#3a3640', mid: '#18161c', dark: '#08070a', gloss: .2 });
HATS.LA_eng2 = hairHat({ style: 'bob', light: '#3a3440', mid: '#16121a', dark: '#060508', gloss: .4 });
HATS.LA_user = hairHat({ style: 'messy', light: '#f0dc9a', mid: '#c8aa5c', dark: '#7a6230', gloss: .3 });
HATS.LA_worker = hairHat({ style: 'part', light: '#5a4636', mid: '#33261c', dark: '#140e0a', gloss: .1 });
HATS.LA_foreman = hairHat({ style: 'fringeBald', light: '#c8c4bc', mid: '#8e8a84', dark: '#55524e' });
HATS.LA_coach = hairHat({ style: 'fringeBald', light: '#4a3e36', mid: '#2a201a', dark: '#0e0a08' });
HATS.LA_tcoach = hairHat({ style: 'messy', light: '#e07a3a', mid: '#b8521c', dark: '#6a2a0a', gloss: .2 });   // тренер команды Grok (гл. 5) ≠ тренер-соперник из бокса
HATS.LA_boxer = hairHat({ style: 'messy', light: '#4a3a30', mid: '#241a14', dark: '#0a0806', gloss: .2 });
HATS.LA_assist = hairHat({ style: 'bun', light: '#4a3630', mid: '#26181a', dark: '#0a0608', gloss: .35 });
HATS.LA_inmate = hairHat({ style: 'part', light: '#3a3436', mid: '#1c181a', dark: '#080708', gloss: .05 });
HATS.LA_buyer = hairHat({ style: 'part', light: '#d8d8dc', mid: '#9a9aa0', dark: '#55555c', gloss: .5 });
HATS.LA_lawyer = hairHat({ style: 'bun', light: '#e4e2de', mid: '#b4b0aa', dark: '#76726c', gloss: .4 });
HATS.LA_clerk = hairHat({ style: 'bald', light: '#5a4a3a', mid: '#3e3226', dark: '#1a140e' }, beard);   // ведущий (S14): клерк ≠ Альтман — лысый с бородой (было: короткий пробор, как у Альтмана)
HATS.LA_judge = hairHat({ style: 'fringeBald', light: '#f4f4f2', mid: '#ccccc8', dark: '#8e8e8a' });
HATS.LA_staffA = hairHat({ style: 'curly', light: '#8a5a3a', mid: '#5a3620', dark: '#2a160a', gloss: .15 });
HATS.LA_staffB = hairHat({ style: 'pony', light: '#e0c48a', mid: '#b09050', dark: '#6a5428' });
HATS.LA_staffC = hairHat({ style: 'part', light: '#3a3a3e', mid: '#1a1a1e', dark: '#08080a' });

export const student = () => make('student', 'LA_student', { hair: '#2a1e1a', eye: 'dot', mouth: 'smile', body: ['#a8343e', '#7c1e28', '#3e0c12'], inside: hoodie('#8c2630') });
export const reporter = () => make('reporter', 'LA_reporter', { hair: '#2a1c14', eye: 'dot', mouth: 'smile', body: ['#d8c4a0', '#b09a74', '#6a5a40'], inside: suit({ lapel: '#a08a64', tie: '#2a4a8a', tieKnot: '#1e3a6e' }), shoe: '#3a2618' });
export const engineer = () => make('engineer', 'LA_eng', { hair: '#18161c', eye: 'dot', mouth: 'flat', body: ['#4a4e58', '#2c3038', '#121418'], inside: hoodie('#3a3e48') });
export const engineer2 = () => make('engineer2', 'LA_eng2', { hair: '#16121a', eye: 'lid', mouth: 'flat', body: ['#5e9a7a', '#3a7056', '#1a3a2a'], inside: shirtTie('#3a7056') });
export const user = () => make('user', 'LA_user', { hair: '#c8aa5c', eye: 'dot', mouth: 'smile', body: ['#7a8450', '#545c34', '#2a3018'], inside: hoodie('#646c40') });
export const worker = () => make('worker', 'LA_worker', { hair: '#33261c', eye: 'dot', mouth: 'flat', body: ['#ff9a3a', '#e0701a', '#8a3a08'], inside: vest('#f07a1e', '#3a4a6a'), shoe: '#3a2a1a' });
export const foreman = () => make('foreman', 'LA_foreman', { hair: '#8e8a84', stache: '#8e8a84', moustache: true, stacheK: 1, eye: 'lid', mouth: 'flat', body: ['#e8d84a', '#c8b82a', '#6a5e10'], inside: vest('#e0d030', '#8a3a30', 'rgba(120,30,30,.35)'), shoe: '#3a2a1a' });
export const coach = () => make('coach', 'LA_coach', { hair: '#2a201a', stache: '#2a201a', moustache: true, stacheK: 1, eye: 'lid', mouth: 'flat', body: ['#3a3a40', '#1e1e24', '#0a0a0e'], inside: printTee('RIVAL', '#e8443a') });
// ревью 1 (#207): тренер команды Grok на стадионе — свой герой (рыжеватый пробор, без усов, синяя футболка GROK), не тренер RIVAL из бокса
export const teamCoach = () => make('teamCoach', 'LA_tcoach', { hair: '#b8521c', eye: 'dot', mouth: 'flat', body: ['#3a5a9a', '#24407a', '#0e1e44'], inside: printTee('GROK', '#cfe0ff') });
export const boxer = (tagOut = false) => make('boxer' + (tagOut ? 'Tag' : ''), 'LA_boxer', { hair: '#241a14', eye: 'dot', mouth: 'flat', body: ['#d8463e', '#a82a24', '#4a0e0c'], inside: tank('#a82a24', tagOut), shoe: '#e8e4dc' });
export const assistant = () => make('assistant', 'LA_assist', { hair: '#26181a', brow: '#26181a', eye: 'lid', mouth: 'flat', body: ['#3aa0a0', '#1e7474', '#0a3a3a'], inside: suit({ lapel: '#1a6464', tie: null, shirt: '#f4f2ee' }) });
export const inmate = () => make('inmate', 'LA_inmate', { hair: '#1c181a', eye: 'lid', mouth: 'flat', body: ['#f08a3a', '#c8621a', '#6a2e08'], inside: jumpsuit('#e07a2a'), shoe: '#2a2620' });
export const buyer = () => make('buyer', 'LA_buyer', { hair: '#9a9aa0', eye: 'lid', mouth: 'smirk', body: ['#3a4a6e', '#22304e', '#0e1426'], inside: pinstripe(suit({ lapel: '#1c2846', tie: '#d4a63a', tieKnot: '#b08420' })) });
export const lawyer = () => make('lawyer', 'LA_lawyer', { hair: '#b4b0aa', brow: '#8a8680', eye: 'lid', mouth: 'flat', body: ['#3a3a40', '#1e1e24', '#0a0a0e'], inside: suit({ lapel: '#16161a', tie: null, shirt: '#f4f2ee' }) });
export const clerk = () => make('clerk', 'LA_clerk', { hair: '#3e3226', moustache: false, eye: 'dot', mouth: 'flat', body: ['#cfe0f2', '#9fb8d6', '#5e7896'], inside: waistcoat('#5a5a62', '#dbe8f6') });
export const judge = () => make('judge', 'LA_judge', { hair: '#ccccc8', eye: 'lid', mouth: 'flat', body: ['#2a2a30', '#16161a', '#060608'], inside: robe });
export const staffA = () => make('staffA', 'LA_staffA', { hair: '#5a3620', eye: 'dot', mouth: 'flat', body: ['#8aa070', '#5e7448', '#2e3a20'], inside: knit('#6a8050') });
export const staffB = () => make('staffB', 'LA_staffB', { hair: '#b09050', eye: 'lid', mouth: 'flat', body: ['#6a6aa8', '#44447a', '#20203e'], inside: tee('#55558a') });
export const staffC = () => make('staffC', 'LA_staffC', { hair: '#1a1a1e', eye: 'dot', mouth: 'flat', body: ['#c8a070', '#9a7448', '#4a3820'], inside: shirtTie('#5a2a2a') });

// ---------- гл. 4, сплиты #161/#163 (CUSTOMER — муж., молодой, нетерпеливый; CLERK — жен., молодая, скучающая) ----------
//   customer — клиент FTX: взъерошенные каштановые, серая худи; clerkFtx / clerkFtxBare — оператор поддержки FTX: рыжий хвост, тёмно-синее поло, гарнитура (Bare — без гарнитуры)
function headsetA(x, S, VW) { const ink = S.colors.ink, f = VW ? VW.facing : 1;
  path(x, [[-142, 0], [0, -236, 142, 0]], 12, ink); if (isBack(VW)) return;
  const cx = -f * 134; x.beginPath(); x.ellipse(cx, 6, 26, 40, 0, 0, Math.PI * 2); x.fillStyle = '#26262e'; x.fill(); x.lineWidth = 5; x.strokeStyle = ink; x.stroke();
  path(x, [[cx, 30], [cx + f * 40, 90, cx + f * 120, 92]], 6, ink); ell(x, cx + f * 124, 92, 12, 10, '#3a3a44', ink, 3); }
HATS.LA_customer = hairHat({ style: 'messy', light: '#9a6a44', mid: '#6a4428', dark: '#341e10', gloss: .2 });
HATS.LA_clerkH = hairHat({ style: 'pony', light: '#e0884a', mid: '#b0582a', dark: '#5a2a10' }, headsetA);
HATS.LA_clerkB = hairHat({ style: 'pony', light: '#e0884a', mid: '#b0582a', dark: '#5a2a10' });
const poloFtx = cloth((x, S, VW) => { const ink = S.colors.ink; if (isBack(VW)) return; poly(x, [[-34, -152], [-4, -152], [0, -120], [-26, -128]], '#2a3a6a', ink, 3); poly(x, [[34, -152], [4, -152], [0, -120], [26, -128]], '#2a3a6a', ink, 3);
  x.save(); x.font = "900 34px Bahnschrift, sans-serif"; x.fillStyle = '#5fd0ff'; x.textAlign = 'center'; x.fillText('FTX', 50, -78); x.restore(); path(x, [[-80, -60], [-90, 0, -80, 60]], 9, 'rgba(255,255,255,.14)'); });
export const customer = () => make('customer', 'LA_customer', { hair: '#6a4428', eye: 'dot', mouth: 'flat', body: ['#8a8a92', '#5e5e66', '#2e2e36'], inside: hoodie('#6e6e76') });
export const clerkFtx = () => make('clerkFtx', 'LA_clerkH', { hair: '#b0582a', eye: 'lid', mouth: 'flat', body: ['#3a4a7a', '#22305a', '#0e1630'], inside: poloFtx });
export const clerkFtxBare = () => make('clerkFtxB', 'LA_clerkB', { hair: '#b0582a', eye: 'lid', mouth: 'flat', body: ['#3a4a7a', '#22305a', '#0e1630'], inside: poloFtx });
