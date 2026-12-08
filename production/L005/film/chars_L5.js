// film/chars_L5.js — герои L005 «Братья Ханты и серебро» (assets_needed.md, раздел «Герои»). Каркас и одежда — помощники chars_L2.js
// (make, suit, hairHat …: руки с локтем, ноги с коленом, plantLegs .02), свет — noirShade в постановке (person(): light).
// Реальные люди (Банкер и Херберт Ханты, Х. Л. Хант, Каддафи 1969, Никсон 1971, Бриммер, Волкер) узнаются одной-двумя деталями
// (силуэт, причёска, очки, фирменная одежда) — без карикатуры лица и без унизительных черт. Саудовские партнёры — уважительно:
// аккуратная тоба, гутра с икалем, ухоженная борода, спокойное лицо.
// Голоса уже подобраны по описаниям assets_needed.md (voice_fish/cast.json) — рисунок строго по ним: пол, возраст, сложение, характер.
// Эпоха — по сцене: 1930 (Техас), 1961–1974 (Ливия, Никсон), 1979–1980 (биржа, лихорадка), 1988 (суд, аукцион).
// Правило L003: второстепенные не похожи ни на главных, ни друг на друга — своя причёска/цвет/аксессуар (lint_cast.mjs + лист out/charsheet*.png).
// Головы — белые круги, как у всех героев канала (стиль «Стикман Нуар»: Хуанг, Лиза Су, Тан тоже); человека узнают по деталям.
//
// НОВЫЕ (главные):
//   bunker     — Нельсон Банкер Хант 1979–80 (BUNKER, м, 47–54): очень крупный (корпус ×1.95, живот круглее, плечи разведены; рост ×1.05), редеющие светлые волосы зачёсаны назад,
//                мешковатый дешёвый коричневый костюм, широкий галстук 70-х в полоску
//   bunker61   — он же в Ливии 1961 (35): светлая шляпа с широкими полями, рубашка хаки с расстёгнутым воротом и карманами, крупный (×1.55)
//   herbert    — Уильям Херберт Хант (HERBERT, м, 44–51): худощавый (×.86), лысеющий — тёмные пряди зачёсаны поперёк макушки, овальные очки в тонкой оправе,
//                аккуратный тёмно-синий костюм; реквизит — калькулятор (props_L5.calculator)
//   hl30       — Х. Л. Хант 1930 (HUNT, м, 41): тёмно-коричневая федора, мятый костюм-тройка цвета табака, хитрый прищур, игральные карты в нагрудном кармане
//   hl60       — Х. Л. Хант 1960-е (немой): белые волосы зачёсаны назад, те же брови, старомодный двубортный серый костюм; реквизит — бумажный пакет с обедом
// НОВЫЕ (второстепенные, с репликами):
//   joiner     — «Дэд» Джойнер 1930 (JOINER, м, ~70): белые взъерошенные волосы, белые усы, потёртый пиджак поверх рабочей рубашки, подтяжки, пятна нефти
//   lawyer5    — юрист Хантов 1973 (LAWYER, м, 50): очки в толстой роговой оправе, седеющий пробор, серый костюм; реквизит — портфель
//   wife71     — жена 1971 (WIFE, ж, 40): каштановый начёс 70-х, платье в цветочек
//   husband71  — муж 1971 (HUSBAND, м, 45): русый пробор с длинными бакенбардами, рубашка-поло горчичного цвета; реквизит — газета
//   broker80   — брокер биржи 1980 (BROKER, м, 35): ярко-красный торговый пиджак биржи с бейджем-номером, ослабленный галстук, тёмные кудри, капли пота
//   clerk80    — клерк биржи 1980 (CLERK, м, 25): светлый ёжик, круглые очки, жилет поверх белой рубашки, бейдж на груди, невозмутимый
//   sheikh     — саудовский партнёр (SHEIKH, м, 50): белая тоба, белая гутра с чёрным икалем, ухоженная чёрная борода, спокойный
//   mexOfficial— мексиканский чиновник 1974 (MEXICO OFFICIAL, м, 55): чёрные гладкие волосы с проседью, густые усы, тёмно-оливковый костюм; реквизит — папка
//   grandma80  — бабушка 1980 (GRANDMA, ж, 75): седой пучок, очки на цепочке, сиреневый кардиган; реквизит — серебряный чайник
//   grandson80 — внук 1980 (GRANDSON, м, 20): каштановые «перья» 80-го до ушей, бордовая куртка-бомбер, ухмылка
//   trader80   — трейдер 1980 (TRADER, м, 40): рыжеватые волосы ёжиком, рубашка в синюю полоску, красные подтяжки, ослабленный галстук; реквизит — сигарета
//   referee    — рефери-метафора (REFEREE, м, 45): совсем лысый, белая рубашка, чёрная бабочка
//   banker     — банкир 1980 (BANKER, м, 60): гладкие тёмные волосы с белыми висками, синий костюм, белый платок в кармане
// НОВЫЕ (немые, «просто»):
//   gaddafi69  — Каддафи 1969: молодой, хаки-китель с погонами, фуражка, тёмные курчавые волосы из-под неё (без карикатуры)
//   nixon71    — Никсон 1971 (в рамке ТВ, ч/б — постановка): тёмные волнистые волосы зачёсаны назад, густые брови, тёмный костюм
//   sheikh2    — второй саудовский партнёр: красно-белая клетчатая шемаг с икалем, седеющая борода, бежевый бишт с золотой каймой поверх тобы
//   brimmer    — Эндрю Бриммер 1979: коротко стриженные тёмные с проседью, усы, круглые очки в тёмной оправе, угольный костюм-тройка
//   volcker    — Пол Волкер 1980: очень высокий (ноги и корпус длиннее — ~×1.2 до головы, голова прежняя: stretch()), лысеющий (седой венчик), крупные очки, сигара во рту, мятый серый костюм;
//   volckerPj  — он же в Бока-Ратоне: белая рубашка нараспашку поверх полосатой пижамы (шутка TIME)
//   bacheBoss  — глава Bache 1980: волнистые седые волосы, угольный костюм в полоску, бордовый галстук; трубка у уха — person({ handset: 'R' })
//   auctioneer — аукционист 1988: рыжеватый пробор и усы, пиджак в клетку; реквизит — молоток (props_A.gavel)
//   cowboy(i)  — ковбои с ружьями (i = 0..2, разные силуэты: высокий в чёрной шляпе и бородой / плотный в бежевой с усами / в коричневой с банданой); ружьё — props_L5.rifle
//   worker5(i) — рабочие фабрики плёнки (i = 0..1): серые халаты; мужчина в кепке-восьмиклинке / женщина с короткой химией; коробки — props_A.box
// ПРАВКА (от готовых):
//   aide80     — AIDE (L001 aide, тот же голос News reporter): тёмный зачёс, рубашка с закатанными рукавами, но широкий галстук 80-го цвета ржавчины
//   congress80(i) — конгрессмены 1980 (L003 congress, i = 0..2): те же причёски, костюмы коричневых и табачных тонов 1980
//   juror88(i) — присяжные 1988 (i = 0..3): объёмная химия, усы и свитер, седое каре, кудри с крупными очками; судья — L002 judge (как есть)
//   crowd80(i) — брокеры/толпа зала COMEX 1980 (i = 0..5): торговые пиджаки разных цветов с бейджами-номерами, разные причёски (от trader/trader2)
//   queue80(i) — очередь к скупщику 1980 (i = 0..4): пальто, кардиганы, кепки, химия
// БЕРЁМ:
//   moneyman   — ведущий (engine presetsLong.moneyman: ноги-палочки, котелок, монокль) · judge (L002 судья, 1988 — как есть)
import { HATS, ell, moneyman as moneymanEngine } from 'engine';
import { make, suit, shirtTie, polo, hairHat as H, roundGlasses, both, readers, SP_OF } from './chars_L2.js';
import { congress } from './chars_L3.js';
import { judge } from './chars_A.js';
export * from './chars_L4.js';                           // все герои L001–L004 (библиотека)

const TAU = Math.PI * 2, RX = 104;
const VIEWS = { threeQuarter: .3, side: .5, back: 0 };
const poly = (x, pts, fill, stroke, lw) => { x.beginPath(); x.moveTo(pts[0][0], pts[0][1]); for (const p of pts.slice(1)) p.length === 4 ? x.quadraticCurveTo(p[0], p[1], p[2], p[3]) : x.lineTo(p[0], p[1]); x.closePath(); if (fill) { x.fillStyle = fill; x.fill(); } if (stroke) { x.lineWidth = lw; x.strokeStyle = stroke; x.lineJoin = 'round'; x.stroke(); } };
const path = (x, pts, w, col) => { x.beginPath(); x.moveTo(pts[0][0], pts[0][1]); for (const p of pts.slice(1)) p.length === 4 ? x.quadraticCurveTo(p[0], p[1], p[2], p[3]) : x.lineTo(p[0], p[1]); x.lineWidth = w; x.lineCap = 'round'; x.lineJoin = 'round'; x.strokeStyle = col; x.stroke(); };
const lgrad = (x, x0, y0, x1, y1, stops) => { const g = x.createLinearGradient(x0, y0, x1, y1); stops.forEach(([o, c]) => g.addColorStop(o, c)); return g; };
const cloth = fn => (x, B, S, VW) => { x.save(); x.translate(B.cx, B.cy); x.scale(B.rx / RX, 1); fn(x, S, VW); x.restore(); };
const offOf = (VW, p) => (VW && VIEWS[VW.view] != null ? VW.facing * VIEWS[VW.view] * 126 : 0) + ((p && p.turn) || 0) * 126;
const isBack = VW => !!VW && VW.view === 'back';
const isSide = VW => !!VW && VW.view === 'side';
const facingOf = VW => (VW && VW.facing) || 1;
const eyesOf = (S, VW, p, dy = 2) => { const comp = VW ? (VW.view === 'side' ? .6 : .86) : 1, o = offOf(VW, p), ecx = (S.face.eyes[0].x + S.face.eyes[1].x) / 2; return S.face.eyes.map(e => [(e.x - ecx) * comp + ecx + o, e.y + dy]); };
const g3 = (x, st, y0 = -170, y1 = -20) => lgrad(x, -130, y0, 120, y1, [[0, st.light], [.5, st.mid], [1, st.dark]]);
const capPath = (x, cap) => { x.beginPath(); x.moveTo(cap[0][0], cap[0][1]); for (const q of cap.slice(1)) q.length === 4 ? x.quadraticCurveTo(...q) : x.lineTo(...q); x.closePath(); };
const backHair = (x, S, st, low = 92) => poly(x, [[-136, low], [-162, -112, -80, -168], [0, -190, 80, -168], [162, -112, 136, low], [0, low + 60, -136, low]], g3(x, st), S.colors.ink, S.lw);

// ---------- очки (по глазам, как chars_L4: в профиль линзы сужаются, дужка к уху) ----------
const lensFit = (E, VW, w) => {
  if (!VW || (VW.view !== 'side' && VW.view !== 'threeQuarter')) return [w, w];
  const gap = Math.abs(E[1][0] - E[0][0]), fit = Math.min(w, gap * (VW.view === 'side' ? .88 : .96)), far = (VW.facing ?? 1) > 0 ? 1 : 0;
  return E.map((_, i) => (VW.view === 'side' && i === far ? fit * .74 : fit));
};
const temple = (x, E, VW, W2, col, lw) => { if (!isSide(VW)) return; const f = VW.facing ?? 1, near = f > 0 ? 0 : 1, [ex, ey] = E[near];
  path(x, [[ex - f * W2[near] / 2, ey - 4], [ex - f * (W2[near] / 2 + 60), ey - 10, ex - f * (W2[near] / 2 + 92), ey + 2]], lw, col); };
const bridge = (x, E, W2, lw, col, dy = -4, lift = 12) => { if (E[1][0] - W2[1] / 2 - (E[0][0] + W2[0] / 2) < 2) return;
  path(x, [[E[0][0] + W2[0] / 2, E[0][1] + dy], [(E[0][0] + E[1][0]) / 2, E[0][1] + dy - lift * .67, E[1][0] - W2[1] / 2, E[1][1] + dy]], lw, col); };
// glasses({ w, h, r, lw, col, lens }) — оправа: r — скругление (h/2 = овал); col — цвет оправы; толщина lw
const specs = ({ w = 64, h = 40, r = 12, lw = 3, col = 'rgba(40,40,50,.85)', dy = 2 } = {}) => (x, S, VW, p) => { if (isBack(VW)) return; const E = eyesOf(S, VW, p, dy), W2 = lensFit(E, VW, w);
  E.forEach(([ex, ey], i) => { const hw = W2[i] / 2; x.beginPath(); x.roundRect(ex - hw, ey - h / 2, hw * 2, h, Math.min(r, hw)); x.fillStyle = 'rgba(190,215,235,.14)'; x.fill(); x.lineWidth = lw; x.strokeStyle = col; x.stroke(); path(x, [[ex - hw * .44, ey - h * .18], [ex - hw * .17, ey - h * .38]], 3, 'rgba(255,255,255,.5)'); });
  bridge(x, E, W2, lw + .8, col); temple(x, E, VW, W2, col, lw); };
const herbertSpecs = specs({ w: 60, h: 40, r: 20, lw: 2.8, col: 'rgba(150,130,90,.95)' });       // овальные, тонкая золотистая оправа
const hornRims = specs({ w: 74, h: 48, r: 10, lw: 9, col: '#3a2416' });                           // толстая роговая (юрист)
const volckerSpecs = specs({ w: 78, h: 54, r: 14, lw: 4.5, col: '#2a2a30' });                     // крупные, тёмная оправа (Волкер)
const clerkSpecs = specs({ w: 58, h: 58, r: 29, lw: 4, col: '#202024' });                         // круглые (клерк)
const brimmerSpecs = specs({ w: 62, h: 52, r: 24, lw: 6, col: '#141218' });                       // круглые, тёмная оправа (Бриммер)
const bigSpecs = specs({ w: 84, h: 62, r: 16, lw: 5, col: '#5a3a58' });                           // огромные очки 80-х (присяжная)
// очки на цепочке (бабушка): линзы для чтения + цепочка от дужек вниз за уши
const chainReaders = (x, S, VW, p) => { if (isBack(VW)) return; readers(x, S, VW, p); const E = eyesOf(S, VW, p, 8);
  for (const [i, sd] of [[0, -1], [1, 1]]) path(x, [[E[i][0] + sd * 34, E[i][1] - 4], [E[i][0] + sd * 70, E[i][1] + 90, E[i][0] + sd * 40, 150]], 2.5, '#c8a850'); };

// ---------- борода / усы / сигара / пот ----------
// ухоженная борода по контуру челюсти (рот открыт), цвет — col; усы — над ртом. Как beard() chars_L2, но с цветом и плотнее.
// Правка (ревью листа p2): прежняя заливка evenodd «прямоугольник минус эллипс» с клипом давала тонкий горизонтальный шов поперёк лица на уровне y0 —
// теперь борода — один серп без прямых краёв: дуга контура головы (с подбородком) туда и дуга внутреннего края обратно.
const neatBeard = (col, dk) => (x, S, VW, p) => { if (isBack(VW)) return; const o = offOf(VW, p), h = S.head, ix = o * .25, y0 = 22;
  const OR = [h.rx - 2, h.ry + 10, 12], IR = [h.rx - 26, h.ry - 40, -2];                         // внешний (с подбородком) и внутренний эллипсы: [rx, ry, cy]
  const ang = ([rx, ry, cy]) => Math.asin(Math.max(-1, Math.min(1, (y0 - cy) / ry)));            // угол, где эллипс пересекает y0
  const ao = ang(OR), ai = ang(IR);
  x.beginPath(); x.ellipse(0, OR[2], OR[0], OR[1], 0, ao, Math.PI - ao, false); x.ellipse(ix, IR[2], IR[0], IR[1], 0, Math.PI - ai, ai, true); x.closePath();
  x.fillStyle = col; x.fill();
  x.beginPath(); x.ellipse(0, OR[2], OR[0], OR[1], 0, Math.PI * .12, Math.PI * .88); x.lineWidth = 4; x.strokeStyle = dk; x.stroke();
  x.beginPath(); x.moveTo(-38 + o, 40); x.quadraticCurveTo(-14 + o, 26, o, 32); x.quadraticCurveTo(14 + o, 26, 38 + o, 40); x.quadraticCurveTo(o, 46, -38 + o, 40); x.closePath();
  x.fillStyle = col; x.fill(); x.lineWidth = 2.5; x.strokeStyle = dk; x.stroke(); };
// сигара в углу рта (Волкер): тёмно-коричневая, тлеющий кончик, тонкий дымок
const cigar = (x, S, VW, p) => { if (isBack(VW)) return; const f = facingOf(VW), o = offOf(VW, p), mx = o + f * 34, my = 58;
  x.save(); x.translate(mx, my); x.rotate(f * .32);
  x.beginPath(); x.roundRect(f > 0 ? 0 : -120, -11, 120, 22, 10); x.fillStyle = '#6a4024'; x.fill(); x.lineWidth = 4; x.strokeStyle = S.colors.ink; x.stroke();
  x.fillStyle = '#c8a070'; x.fillRect(f > 0 ? 26 : -46, -11, 20, 22);
  ell(x, f * 118, 0, 9, 10, '#ff8a3a', null); x.restore();
  path(x, [[mx + f * 120, my + f * 36 - 10], [mx + f * 140, my - 60, mx + f * 120, my - 110]], 5, 'rgba(220,220,230,.35)'); };
// капли пота на лбу и виске (брокер)
const sweat = (x, S, VW, p) => { if (isBack(VW)) return; const o = offOf(VW, p);
  for (const [dx, dy, r] of [[-70, -96, 9], [92, -70, 11], [110, -14, 8]]) { x.beginPath(); x.moveTo(dx + o * .6, dy - r * 2); x.quadraticCurveTo(dx + o * .6 + r, dy, dx + o * .6, dy + r); x.quadraticCurveTo(dx + o * .6 - r, dy, dx + o * .6, dy - r * 2); x.fillStyle = 'rgba(170,215,245,.95)'; x.fill(); x.lineWidth = 2; x.strokeStyle = 'rgba(40,70,100,.7)'; x.stroke(); } };

// ---------- причёски L005 (свой рисунок формы, цвет — st) ----------
// recede — редеющие, зачёсаны назад: линия роста высоко, в просвет видна кожа, пряди назад (Банкер)
function recede(x, S, VW, p, st) { const ink = S.colors.ink, o = offOf(VW, p) * .5;
  if (isBack(VW)) { backHair(x, S, st); return; }
  // ревью листа 1: линия роста выше лба (−146) рисовала «берет» поверх головы — теперь шапка по своду черепа, залысины у висков, прядь по центру
  // ревью теста (крупно): шапка выше свода читалась кепкой — свод не выше −146, линия роста у висков ниже, по центру высокий лоб
  const cap = [[-134, -10], [-142, -104, -92, -138], [-30, -148, 30, -148], [92, -138, 142, -104], [134, -10], [124, -40], [118, -84, 96, -104], [o + 50, -112, o, -116], [o - 50, -112, -96, -104], [-118, -84, -124, -40]];
  capPath(x, cap); x.fillStyle = g3(x, st, -170, -40); x.fill(); x.lineWidth = S.lw; x.strokeStyle = ink; x.stroke();
  x.save(); capPath(x, cap); x.clip(); for (const a of [-80, -40, 0, 40, 80]) path(x, [[a + o * .5, -112], [a * 1.15 + o * .3, -160]], 3, 'rgba(0,0,0,.3)'); x.restore();
  path(x, [[-70, -138], [-20, -156, 40, -152]], 6, `rgba(255,255,255,${st.gloss ?? .35})`); }
// combOver — лысеющий: виски и затылок + 4 тонкие пряди поперёк макушки (Херберт)
function combOver(x, S, VW, p, st) { const ink = S.colors.ink, o = offOf(VW, p) * .4;
  for (const sd of [-1, 1]) poly(x, [[sd * 136, -10], [sd * 148, -76, sd * 118, -112], [sd * 96, -90], [sd * 110, -50, sd * 116, 10]], g3(x, st), ink, S.lw * .8);
  if (isBack(VW)) { poly(x, [[-136, -10], [-120, -76, 0, -84], [120, -76, 136, -10], [0, 24, -136, -10]], g3(x, st), ink, S.lw * .8); return; }
  path(x, [[-60, -118], [-20, -128, 30, -124]], 7, 'rgba(255,255,255,.35)');
  for (const [k, y] of [[0, -84], [1, -96], [2, -106]]) path(x, [[-116 + k * 8, y + 10], [o - 10, y - 14, 106 - k * 8, y + 8]], 3, st.mid); }   // ревью теста: пряди лежат на своде (выше −120 торчали над головой)   // редкие пряди поперёк лысины — кожа видна
// wavyBack — густые тёмные волнистые, зачёсаны назад, мысок посередине лба (Никсон)
function wavyBack(x, S, VW, p, st) { const ink = S.colors.ink, o = offOf(VW, p) * .5;
  if (isBack(VW)) { backHair(x, S, st); return; }
  const cap = [[-136, -24], [-156, -124, -92, -176], [-24, -200, 40, -188], [112, -180, 152, -112], [136, -24], [124, -60], [114, -92, o + 50, -104], [o + 8, -90], [o - 40, -108, -112, -94], [-126, -58]];
  capPath(x, cap); x.fillStyle = g3(x, st, -200); x.fill(); x.lineWidth = S.lw; x.strokeStyle = ink; x.stroke();
  x.save(); capPath(x, cap); x.clip(); for (const yy of [-124, -152]) path(x, [[-120, yy + 14], [-80, yy - 12, -40, yy + 6], [0, yy - 14, 40, yy + 4], [80, yy - 12, 124, yy + 10]], 3.5, 'rgba(0,0,0,.35)'); x.restore();
  path(x, [[-84, -150], [-34, -176, 30, -172]], 7, `rgba(255,255,255,${st.gloss ?? .3})`); }
// bouffant — начёс 70-х: высокий объём и завиток наружу у плеч (жена 1971)
function bouffant(x, S, VW, p, st) { const ink = S.colors.ink, o = offOf(VW, p) * .4;
  const back = [[-176, 60], [-196, -150, -100, -236], [0, -262, 100, -236], [196, -150, 176, 60], [210, 92, 168, 96], [0, 120, -168, 96], [-210, 92, -176, 60]];
  if (isBack(VW)) { poly(x, back, g3(x, st, -260, 80), ink, S.lw); return; }
  // ревью листа 1: объём начёса рисовался поверх лица — вырез под лицо (evenodd), как капюшон tsmcEng L004
  capPath(x, back); x.moveTo(o * 1.2 + 124, 24); x.ellipse(o * 1.2, 24, 124, 112, 0, 0, TAU); x.fillStyle = g3(x, st, -260, 80); x.fill('evenodd'); x.lineWidth = S.lw; x.strokeStyle = ink; x.stroke();
  poly(x, [[-150, 50], [-160, -100, -104, -150], [o - 40, -170, o + 60, -150], [o + 20, -110, o - 30, -100], [-112, -80, -124, 0], [-126, 52]], g3(x, st, -200, 40), ink, S.lw * .8);   // прядь со лба набок
  path(x, [[-120, -190], [-40, -236, 60, -226]], 9, `rgba(255,255,255,${st.gloss ?? .35})`); }
// feather — «перья» 1980: пробор посередине, крылья назад и на уши (внук)
function feather(x, S, VW, p, st) { const ink = S.colors.ink, o = offOf(VW, p) * .5;
  if (isBack(VW)) { backHair(x, S, st, 110); return; }
  for (const sd of [-1, 1]) poly(x, [[o, -168], [sd * 70 + o, -186, sd * 150, -130], [sd * 176, -40, sd * 156, 40], [sd * 136, 52], [sd * 124, -20, sd * 100, -70], [sd * 60 + o, -110, o, -126]], g3(x, st), ink, S.lw);
  for (const sd of [-1, 1]) for (const k of [0, 1, 2]) path(x, [[sd * (40 + k * 30) + o, -150 + k * 10], [sd * (130 + k * 10), -120 + k * 40, sd * (150 + k * 4), -40 + k * 40]], 3, 'rgba(0,0,0,.28)');
  path(x, [[-90, -150], [-50, -170, 0, -166]], 6, `rgba(255,255,255,${st.gloss ?? .3})`); }
// sideburns — короткий пробор + длинные бакенбарды до мочки (муж 1971)
const sideburns = st => (x, S, VW, p) => { if (isBack(VW)) return; const o = offOf(VW, p);
  for (const sd of [-1, 1]) { if (isSide(VW) && sd === -facingOf(VW)) continue; poly(x, [[sd * 132 + o * .15, -70], [sd * 114 + o * .2, -70], [sd * 116 + o * .2, 22], [sd * 130 + o * .15, 26]], st.mid, null); } };   // узкие, вплотную к контуру (широкие читались наушниками)
// crop — коротко стриженные (Бриммер), с проседью у висков
const greyTemples = col => (x, S, VW, p) => { if (isBack(VW)) return; for (const sd of [-1, 1]) poly(x, [[sd * 130, -30], [sd * 124, -66], [sd * 112, -40], [sd * 118, 0]], col, null); };
const wrapHair = fn => st => (x, Hd, S, VW, p) => fn(x, S, VW, p, st);

// ---------- шляпы ----------
// федора (как L_detective движка): поля, тулья с заломом, лента; o.col/dk/lt/band; o.wide — широкие поля (Ливия)
function fedora(x, S, VW, p, { col, dk, lt, band, wide = 1, tilt = -.06 }) {
  const ink = S.colors.ink, lw = S.lw, o = offOf(VW, p) * .25, w = 196 * wide, w2 = 150 * wide;
  x.save(); x.translate(o, 0); x.rotate(tilt);
  poly(x, [[-w, -82], [-w * .87, -110, 0, -116], [w * .87, -110, w, -82], [w2, -66, 0, -70], [-w2, -66, -w, -82]], lgrad(x, -w, 0, w, 0, [[0, lt], [.5, col], [1, dk]]), ink, lw);
  poly(x, [[-116, -96], [-128, -170, -92, -214], [-40, -196, 0, -222], [40, -196, 92, -214], [128, -170, 116, -96], [0, -84, -116, -96]], lgrad(x, -120, 0, 120, 0, [[0, lt], [.55, col], [1, dk]]), ink, lw);
  path(x, [[0, -214], [-6, -170, 4, -140]], 4, 'rgba(0,0,0,.35)');
  poly(x, [[-118, -98], [-121, -128], [0, -118, 121, -128], [118, -98], [0, -86, -118, -98]], band, null);
  path(x, [[-96, -186], [-60, -205]], 6, 'rgba(255,255,255,.28)'); path(x, [[-w * .9, -86], [-w * .6, -100]], 4, 'rgba(255,255,255,.22)');
  x.restore();
}
// ковбойская шляпа: поля загнуты вверх по краям, тулья с вмятиной «каплей»
function cowboyHat(x, S, VW, p, { col, dk, lt, band, tall = 1 }) {
  const ink = S.colors.ink, lw = S.lw, o = offOf(VW, p) * .25, t = tall;
  x.save(); x.translate(o, 0);
  poly(x, [[-214, -136], [-196, -86, -120, -84], [0, -76, 120, -84], [196, -86, 214, -136], [170, -100, 120, -104], [0, -110, -120, -104], [-170, -100, -214, -136]], lgrad(x, -214, 0, 214, 0, [[0, lt], [.5, col], [1, dk]]), ink, lw);
  poly(x, [[-112, -98], [-124, -170 * t, -86, -222 * t], [-30, -206 * t, 0, -186 * t], [30, -206 * t, 86, -222 * t], [124, -170 * t, 112, -98], [0, -90, -112, -98]], lgrad(x, -120, 0, 120, 0, [[0, lt], [.55, col], [1, dk]]), ink, lw);
  poly(x, [[-114, -100], [-117, -128], [0, -120, 117, -128], [114, -100], [0, -90, -114, -100]], band, null);
  path(x, [[-80, -196 * t], [-50, -210 * t]], 6, 'rgba(255,255,255,.25)');
  x.restore();
}
// фуражка (Каддафи 1969): высокая тулья хаки, тёмный козырёк, кокарда — простой золотой круг (без реальной символики)
function peakedCap(x, S, VW, p) { const ink = S.colors.ink, o = offOf(VW, p) * .3, f = facingOf(VW);
  if (isBack(VW)) { poly(x, [[-150, -90], [-160, -170, 0, -200], [160, -170, 150, -90], [0, -80]], '#7a7448', ink, S.lw); return; }
  poly(x, [[-150, -96], [-176, -176, 0 + o, -212], [176, -176, 150, -96], [0, -86, -150, -96]], lgrad(x, -170, -210, 170, -90, [[0, '#a8a070'], [.5, '#7e7650'], [1, '#4a4630']]), ink, S.lw);
  poly(x, [[-142, -100], [142, -100], [140, -128], [-140, -128]], '#3a3624', null);
  const vx = isSide(VW) ? f * 70 : o * .6; poly(x, [[-120 + vx, -96], [120 + vx, -96], [100 + vx + f * 20, -66], [-100 + vx + f * 20, -66]], '#141410', ink, S.lw * .8);
  ell(x, o * .7, -146, 20, 22, '#d8b04a', ink, 4); ell(x, o * .7, -146, 8, 9, '#a8802a', null); }
// гутра с икалем: ткань покрывает голову и падает на плечи, лицо открыто; check — красно-белая клетка (шемаг)
const ghutra = ({ check = false } = {}) => (x, Hd, S, VW, p) => { const ink = S.colors.ink, o = offOf(VW, p) * .3, base = check ? '#f4eeea' : '#f6f4ef';
  const fillCloth = pts => { poly(x, pts, lgrad(x, -170, -200, 170, 260, [[0, base], [.7, check ? '#e8dcd8' : '#e8e4dc'], [1, '#b8b2a8']]), ink, S.lw);
    if (check) { x.save(); capPath(x, pts); x.clip(); for (let k = -260; k < 260; k += 34) { path(x, [[k, -260], [k + 220, 300]], 7, 'rgba(180,30,40,.55)'); path(x, [[k, -260], [k - 220, 300]], 7, 'rgba(180,30,40,.55)'); } x.restore(); } };
  // ревью p2: со спины гутра читалась открытым абажуром — теперь закрытый купол по затылку, ткань ложится на плечи и спину, края мягко скруглены
  if (isBack(VW)) { fillCloth([[-150, -120], [-164, -236, 0, -240], [164, -236, 150, -120], [176, 80, 214, 300], [110, 334, 0, 330], [-110, 334, -214, 300], [-176, 80, -150, -120]]);
    for (const k of [-90, 0, 90]) path(x, [[k * .5, -150], [k * 1.1, 80, k * 1.4, 300]], 3, 'rgba(0,0,0,.08)'); }
  else {
    fillCloth([[-150, -110], [-170, -200, 0 + o, -214], [170, -200, 150, -110], [200, 210], [150, 240], [128, 60], [126, -60, o + 80, -108], [o, -118], [o - 80, -108, -126, -60], [-128, 60], [-150, 240], [-200, 210]]);
    path(x, [[-126, -60], [o - 70, -114, o, -120], [o + 70, -114, 126, -60]], 4, 'rgba(0,0,0,.25)');
  }
  for (const dy of [0, 22]) { x.beginPath(); x.ellipse(o * .4, -168 + dy, 152, 30, 0, Math.PI * 1.02, Math.PI * 1.98); if (isBack(VW)) x.ellipse(o * .4, -168 + dy, 152, 30, 0, 0, Math.PI, false);   // со спины — кольцо целиком по куполу
    x.lineWidth = 15; x.strokeStyle = '#121014'; x.stroke(); x.lineWidth = 3; x.strokeStyle = 'rgba(255,255,255,.18)'; x.stroke(); }
};

// борода — часть лица, а не шляпы: при «подскоке» шляпы (shock: hatDy/hatLag/hatRot) рисуется без сдвига (как face в overlay движка)
const onFace = fn => (x, S, VW, p = {}) => { const fs = S.face.fs ?? 1, hd = (p.hatDy || 0) * fs + (p.hatLag || 0) * -10 * fs, hr = (p.hatLag || 0) * .06 - (p.hatTip || 0) * .16 + (p.hatRot || 0), hx = (p.hatDx || 0) * fs;
  x.save(); x.rotate(-hr); x.translate(-hx, -hd); fn(x, S, VW, p); x.restore(); };
// ---------- регистрация HATS ----------
HATS.L5_bunker = wrapHair(recede)({ light: '#f0d8a4', mid: '#c8a468', dark: '#8a6a3a', gloss: .4 });
HATS.L5_bunker61 = (x, Hd, S, VW, p) => { H({ style: 'part', light: '#f0d8a4', mid: '#c8a468', dark: '#8a6a3a' })(x, Hd, S, VW, p); fedora(x, S, VW, p, { col: '#d8c8a0', dk: '#a89670', lt: '#f2e8cc', band: '#6a4a2a', wide: 1.18 }); };
HATS.L5_herbert = (x, Hd, S, VW, p) => { combOver(x, S, VW, p, { light: '#5a4636', mid: '#3a2a1e', dark: '#1a120c' }); herbertSpecs(x, S, VW, p); };
HATS.L5_hl30 = (x, Hd, S, VW, p) => { H({ style: 'part', light: '#5a4030', mid: '#3a281a', dark: '#1a120a' })(x, Hd, S, VW, p); fedora(x, S, VW, p, { col: '#5a4028', dk: '#2e2014', lt: '#7a5a3a', band: '#1a120a' }); };
HATS.L5_hl60 = wrapHair(recede)({ light: '#ffffff', mid: '#e2e2e4', dark: '#a8a8ae', gloss: .5 });
HATS.L5_joiner = H({ style: 'messy', light: '#ffffff', mid: '#e4e2de', dark: '#a8a49c', gloss: .2 });
HATS.L5_lawyer = H({ style: 'part', light: '#a8a6a4', mid: '#7a7672', dark: '#3e3a38', gloss: .3 }, hornRims);
HATS.L5_gaddafi = (x, Hd, S, VW, p) => { H({ style: 'curly', light: '#3a2c22', mid: '#1c140e', dark: '#0a0604' })(x, Hd, S, VW, p); peakedCap(x, S, VW, p); };
HATS.L5_nixon = wrapHair(wavyBack)({ light: '#4a3c34', mid: '#241a16', dark: '#0c0806', gloss: .35 });
HATS.L5_wife71 = wrapHair(bouffant)({ light: '#c87a44', mid: '#8a4a22', dark: '#4a220c', gloss: .4 });
HATS.L5_husband71 = H({ style: 'part', light: '#c8a46c', mid: '#9a7440', dark: '#5a3e1a', gloss: .3 }, sideburns({ mid: '#9a7440' }));
HATS.L5_broker = H({ style: 'curly', light: '#4a3426', mid: '#2a1a10', dark: '#0e0804', gloss: .2 }, sweat);
HATS.L5_clerk = H({ style: 'buzz', light: '#f4e4b0', mid: '#d8c080', dark: '#a08848' }, clerkSpecs);
HATS.L5_sheikh = (x, Hd, S, VW, p) => { onFace(neatBeard('#1e1612', '#0a0604'))(x, S, VW, p); ghutra()(x, Hd, S, VW, p); };
HATS.L5_sheikh2 = (x, Hd, S, VW, p) => { onFace(neatBeard('#9a9894', '#4a4844'))(x, S, VW, p); ghutra({ check: true })(x, Hd, S, VW, p); };
HATS.L5_mex = H({ style: 'part', light: '#4a4650', mid: '#1e1a20', dark: '#08060a', gloss: .5 }, greyTemples('#b8b8bc'));
HATS.L5_grandma = H({ style: 'bun', light: '#f4f4f6', mid: '#cfcfd4', dark: '#8a8a92', gloss: .4 }, chainReaders);
HATS.L5_grandson = wrapHair(feather)({ light: '#a86a3a', mid: '#7a4620', dark: '#3e2210', gloss: .35 });
HATS.L5_trader = H({ style: 'buzz', light: '#e8a070', mid: '#c0703a', dark: '#6a3416' });
HATS.L5_brimmer = H({ style: 'buzz', light: '#4a4448', mid: '#262226', dark: '#0e0c0e' }, both(greyTemples('#c8c8cc'), brimmerSpecs));
HATS.L5_referee = H({ style: 'bald', light: '#d8c8b0', mid: '#b09a80', dark: '#7a6650' });
HATS.L5_volcker = H({ style: 'fringeBald', light: '#f0f0f2', mid: '#c4c4ca', dark: '#86868e' }, both(volckerSpecs, cigar));
HATS.L5_bache = H({ style: 'buzz', light: '#f4f4f6', mid: '#d0d0d6', dark: '#9a9aa2', gloss: .45 });   // седой ёжик (lint: белые взъерошенные — у Джойнера)
HATS.L5_banker = H({ style: 'part', light: '#3a3640', mid: '#18161c', dark: '#060508', gloss: .6 }, greyTemples('#e8e8ec'));
HATS.L5_auction = H({ style: 'part', light: '#e0a066', mid: '#b86a32', dark: '#6a3416', gloss: .3 });
HATS.L5_cowboy0 = (x, Hd, S, VW, p) => { H({ style: 'part', light: '#3a2c24', mid: '#1c1410', dark: '#080604' })(x, Hd, S, VW, p); onFace(neatBeard('#2a1c14', '#0e0804'))(x, S, VW, p); cowboyHat(x, S, VW, p, { col: '#2a2626', dk: '#0e0c0c', lt: '#4a4444', band: '#8a6a3a', tall: 1.06 }); };
HATS.L5_cowboy1 = (x, Hd, S, VW, p) => { H({ style: 'part', light: '#c8a070', mid: '#9a7444', dark: '#5a401e' })(x, Hd, S, VW, p); cowboyHat(x, S, VW, p, { col: '#d8c098', dk: '#a08860', lt: '#f0e0c0', band: '#3a2a1a', tall: .92 }); };
HATS.L5_cowboy2 = (x, Hd, S, VW, p) => { H({ style: 'messy', light: '#8a5a34', mid: '#5a3618', dark: '#2a160a' })(x, Hd, S, VW, p); cowboyHat(x, S, VW, p, { col: '#7a4a26', dk: '#4a2a12', lt: '#9a6a40', band: '#c8a050', tall: 1 }); };
HATS.L5_worker0 = (x, Hd, S, VW, p) => { H({ style: 'part', light: '#6a5a4a', mid: '#4a3a2c', dark: '#241a12' })(x, Hd, S, VW, p); flatCap(x, S, VW, p); };
HATS.L5_worker1 = H({ style: 'curly', light: '#e8c890', mid: '#c8a060', dark: '#8a6a30', gloss: .3 });
HATS.L5_aide80 = H({ style: 'part', light: '#5a4c48', mid: '#33282a', dark: '#1a1416', gloss: .3 });
// кепка-восьмиклинка (рабочий фабрики): плоская, с коротким козырьком
function flatCap(x, S, VW, p) { const ink = S.colors.ink, o = offOf(VW, p) * .3, f = facingOf(VW);
  poly(x, [[-150, -96], [-156, -150, -40 + o, -180], [100 + o, -184, 158, -130], [150, -96], [0, -88]], lgrad(x, -150, -180, 150, -90, [[0, '#8a8a84'], [.5, '#64645e'], [1, '#3a3a36']]), ink, S.lw);
  if (!isBack(VW)) poly(x, [[-110 + o * .6 + f * 20, -98], [110 + o * .6 + f * 20, -98], [96 + o * .6 + f * 40, -72], [-96 + o * .6 + f * 40, -72]], '#4a4a44', ink, S.lw * .8);
  ell(x, o * .2 - 20, -176, 10, 7, '#4a4a44', null); }

// ---------- одежда ----------
// костюм 70-х: широкие лацканы и широкий галстук в полоску; baggy — мешковатый (складки); stripe — полоса галстука
const suit70 = ({ lapel, tie, stripe, shirt = '#f2ece0', baggy = false, pocketSq }) => cloth((x, S, VW) => { const ink = S.colors.ink;
  if (isBack(VW)) { path(x, [[0, -150], [0, 160]], 3, 'rgba(0,0,0,.45)'); if (baggy) for (const sd of [-1, 1]) path(x, [[sd * 60, -60], [sd * 70, 40, sd * 56, 140]], 3, 'rgba(0,0,0,.25)'); return; }
  poly(x, [[-40, -150], [40, -150], [0, -30]], shirt, null);
  poly(x, [[-14, -142], [14, -142], [17, -120], [-17, -120]], tie, ink, 2.5);
  poly(x, [[-17, -120], [17, -120], [26, -40], [0, -20], [-26, -40]], tie, ink, 2.5);
  if (stripe) { x.save(); poly(x, [[-17, -120], [17, -120], [26, -40], [0, -20], [-26, -40]], null, null); x.clip(); for (let k = -130; k < 0; k += 22) path(x, [[-40, k], [40, k + 30]], 6, stripe); x.restore(); }
  poly(x, [[-40, -150], [-104, -128], [-80, -84], [-26, 10], [-6, -30]], lapel, ink, 4); poly(x, [[40, -150], [104, -128], [80, -84], [26, 10], [6, -30]], lapel, ink, 4);
  path(x, [[-96, -122], [-62, -40]], 3, 'rgba(230,225,210,.22)');
  for (const py of [40, 96]) ell(x, 0, py, 7, 7, '#1a1410', ink, 2.5);
  path(x, [[0, -30], [0, 160]], 2.5, 'rgba(0,0,0,.4)');
  if (baggy) { for (const sd of [-1, 1]) { path(x, [[sd * 58, 10], [sd * 72, 70, sd * 52, 150]], 3.5, 'rgba(0,0,0,.28)'); path(x, [[sd * 30, 120], [sd * 60, 130]], 3, 'rgba(0,0,0,.22)'); } path(x, [[-80, 0], [-40, 20]], 3, 'rgba(0,0,0,.2)'); }
  if (pocketSq) { poly(x, [[50, -70], [86, -76], [84, -60], [50, -56]], null, 'rgba(0,0,0,.3)', 3); poly(x, [[56, -70], [64, -88], [72, -74], [80, -90], [84, -72]], pocketSq, ink, 2.5); }
  path(x, [[-90, -60], [-100, 0, -90, 60]], 10, 'rgba(230,220,200,.12)'); });
// костюм-тройка: жилет с пуговицами под пиджаком; rumpled — мятый (складки); cards — карты в нагрудном кармане (Х. Л. Хант 1930); chain — часы на цепочке
const threePiece = ({ lapel, vest, tie, shirt = '#f2ece0', rumpled = false, cards = false, chain = false, stripe }) => cloth((x, S, VW) => { const ink = S.colors.ink;
  if (isBack(VW)) { path(x, [[0, -150], [0, 160]], 3, 'rgba(0,0,0,.45)'); return; }
  poly(x, [[-36, -150], [36, -150], [0, -60]], shirt, null);
  poly(x, [[-9, -140], [9, -140], [11, -124], [-11, -124]], tie, ink, 2.5); poly(x, [[-11, -124], [11, -124], [8, -62], [0, -52], [-8, -62]], tie, ink, 2.5);
  poly(x, [[-36, -150], [36, -150], [52, 70], [0, 96], [-52, 70]], vest, ink, 3.5); poly(x, [[-30, -150], [30, -150], [0, -60]], shirt, null);
  poly(x, [[-9, -140], [9, -140], [11, -124], [-11, -124]], tie, ink, 2.5); poly(x, [[-11, -124], [11, -124], [8, -62], [0, -52], [-8, -62]], tie, ink, 2.5);
  for (const py of [-30, 6, 42]) ell(x, 0, py, 5, 5, '#d8c8a0', ink, 1.8);
  if (stripe) { x.save(); poly(x, [[-104, -150], [104, -150], [104, 160], [-104, 160]], null, null); x.clip(); for (let k = -96; k <= 96; k += 24) if (Math.abs(k) > 50) path(x, [[k, -140], [k, 160]], 2, stripe); x.restore(); }
  if (chain) { path(x, [[-30, 20], [0, 40, 34, 18]], 3.5, '#d8b04a'); ell(x, 36, 18, 6, 6, '#d8b04a', ink, 1.5); }
  poly(x, [[-36, -150], [-90, -134], [-66, -92], [-52, -10], [-30, -50]], lapel, ink, 4); poly(x, [[36, -150], [90, -134], [66, -92], [52, -10], [30, -50]], lapel, ink, 4);
  if (cards) { for (const [dx, a, c] of [[60, -.25, '#f6f2ea'], [70, .05, '#f6f2ea'], [80, .3, '#f6f2ea']]) { x.save(); x.translate(dx, -82); x.rotate(a); x.beginPath(); x.roundRect(-11, -26, 22, 30, 3); x.fillStyle = c; x.fill(); x.lineWidth = 2.5; x.strokeStyle = ink; x.stroke(); ell(x, 0, -14, 4, 4, dx === 70 ? '#c8202a' : '#141014', null); x.restore(); }
    poly(x, [[46, -80], [94, -84], [94, -62], [46, -58]], lapel, ink, 3); }
  if (rumpled) for (const [a, b] of [[[-80, 20], [-60, 50]], [[70, -10], [86, 30]], [[-70, 100], [-40, 120]], [[60, 110], [84, 130]]]) path(x, [a, [(a[0] + b[0]) / 2 + 8, (a[1] + b[1]) / 2 - 6, b[0], b[1]]], 3, 'rgba(0,0,0,.28)');
  path(x, [[-90, -60], [-100, 0, -90, 60]], 10, 'rgba(230,220,200,.12)'); });
// рубашка с открытым воротом и карманами (Банкер 1961, Ливия)
const fieldShirt = (col, dk) => cloth((x, S, VW) => { const ink = S.colors.ink;
  if (isBack(VW)) { path(x, [[-90, -110], [90, -110]], 3, 'rgba(0,0,0,.25)'); return; }
  poly(x, [[-30, -152], [30, -152], [0, -100]], '#e8c8a0', null);
  poly(x, [[-40, -152], [-4, -152], [0, -110], [-30, -124]], col, ink, 3); poly(x, [[40, -152], [4, -152], [0, -110], [30, -124]], col, ink, 3);
  path(x, [[0, -104], [0, 160]], 3, 'rgba(0,0,0,.35)'); for (const py of [-60, 0, 60, 120]) ell(x, 0, py, 4.5, 4.5, '#efe4cc', 'rgba(0,0,0,.4)', 1.5);
  for (const sd of [-1, 1]) { poly(x, [[sd * 24, -84], [sd * 78, -84], [sd * 78, -30], [sd * 24, -30]], null, dk, 3); path(x, [[sd * 24, -72], [sd * 78, -72]], 3, dk); }
  for (const [a, b] of [[[-70, 60], [-40, 80]], [[50, 90], [80, 110]]]) path(x, [a, b], 3, 'rgba(0,0,0,.2)');   // пятна пота / складки
  path(x, [[-80, -60], [-90, 0, -80, 60]], 9, 'rgba(255,255,255,.25)'); });
// потёртый пиджак нараспашку поверх рабочей рубашки, подтяжки, пятна нефти (Джойнер)
const oldJacket = cloth((x, S, VW) => { const ink = S.colors.ink;
  if (isBack(VW)) { path(x, [[0, -150], [0, 160]], 3, 'rgba(0,0,0,.35)'); return; }
  poly(x, [[-46, -150], [46, -150], [40, 160], [-40, 160]], '#c8b088', null);
  for (const sd of [-1, 1]) path(x, [[sd * 30, -146], [sd * 26, 160]], 10, '#5a3a22');
  poly(x, [[-24, -152], [-4, -152], [0, -130], [-20, -136]], '#c8b088', ink, 2.5); poly(x, [[24, -152], [4, -152], [0, -130], [20, -136]], '#c8b088', ink, 2.5);
  for (const [px, py, r] of [[-10, 40, 14], [14, 90, 10], [-18, 120, 8]]) ell(x, px, py, r, r * .8, 'rgba(20,14,10,.75)', null);   // нефть
  poly(x, [[-46, -150], [-104, -128], [-104, 160], [-40, 160]], null, ink, 4); poly(x, [[46, -150], [104, -128], [104, 160], [40, 160]], null, ink, 4);
  for (const [a, b] of [[[-90, 0], [-60, 24]], [[66, 60], [92, 40]]]) path(x, [a, b], 4, 'rgba(255,240,210,.18)');   // потёртости
  poly(x, [[-96, 70], [-58, 70], [-58, 110], [-96, 110]], null, 'rgba(0,0,0,.35)', 3); });
// военный китель хаки (Каддафи 1969): погоны, накладные карманы, ремень
const uniform = cloth((x, S, VW) => { const ink = S.colors.ink;
  for (const sd of [-1, 1]) poly(x, [[sd * 56, -150], [sd * 100, -140], [sd * 100, -124], [sd * 56, -132]], '#5a5432', ink, 3);
  if (isBack(VW)) { path(x, [[-104, 70], [104, 70]], 16, '#3a2a1a'); return; }
  poly(x, [[-34, -152], [-4, -152], [0, -120], [-26, -128]], '#8a8458', ink, 3); poly(x, [[34, -152], [4, -152], [0, -120], [26, -128]], '#8a8458', ink, 3);
  path(x, [[0, -120], [0, 160]], 3, 'rgba(0,0,0,.35)'); for (const py of [-80, -30, 20]) ell(x, 0, py, 5.5, 5.5, '#c8a850', ink, 1.8);
  for (const sd of [-1, 1]) { poly(x, [[sd * 24, -100], [sd * 78, -100], [sd * 78, -48], [sd * 24, -48]], null, 'rgba(0,0,0,.35)', 3); path(x, [[sd * 24, -88], [sd * 78, -88]], 3, 'rgba(0,0,0,.35)'); }
  poly(x, [[-104, 62], [104, 62], [104, 84], [-104, 84]], '#3a2a1a', ink, 3); x.beginPath(); x.roundRect(-16, 58, 32, 30, 4); x.lineWidth = 5; x.strokeStyle = '#c8a850'; x.stroke(); });
// платье в цветочек с круглым воротником (жена 1971)
const floral = (col, a, b) => cloth((x, S, VW) => { const ink = S.colors.ink;
  for (let i = 0; i < 14; i++) { const px = -88 + (i * 53) % 176, py = -126 + ((i * 37) % 9) * 32; for (let k = 0; k < 5; k++) ell(x, px + Math.cos(k * 1.257) * 9, py + Math.sin(k * 1.257) * 9, 6, 6, i % 2 ? a : b, null); ell(x, px, py, 4, 4, '#f4e070', null); }
  if (isBack(VW)) return;
  poly(x, [[-40, -152], [0, -126], [40, -152], [30, -134], [0, -112], [-30, -134]], '#f6f2ea', ink, 3);
  path(x, [[-104, 40], [104, 40]], 8, 'rgba(0,0,0,.2)'); });
// торговый пиджак биржи 1980: яркий, без лацканов, бейдж-номер на груди; рубашка и ослабленный галстук
const tradingJacket = (col, dk, num, tie = '#2a3a6a', shirt = '#eef2f8') => cloth((x, S, VW) => { const ink = S.colors.ink;
  if (isBack(VW)) { path(x, [[0, -150], [0, 160]], 3, 'rgba(0,0,0,.35)'); x.save(); x.font = '700 64px Arial'; x.textAlign = 'center'; x.fillStyle = 'rgba(255,255,255,.85)'; x.fillText(num, 0, 10); x.restore(); return; }
  poly(x, [[-40, -152], [40, -152], [30, 160], [-30, 160]], shirt, null);
  poly(x, [[-12, -126], [10, -128], [14, -112], [-10, -110]], tie, ink, 2.5); poly(x, [[-10, -110], [14, -112], [20, -30], [6, -18], [-6, -32]], tie, ink, 2.5);
  path(x, [[-30, -150], [-8, -132]], 4, ink); path(x, [[30, -150], [10, -130]], 4, ink);
  poly(x, [[-40, -152], [-104, -130], [-104, 160], [-34, 160], [-28, -40]], col, ink, 4); poly(x, [[40, -152], [104, -130], [104, 160], [34, 160], [28, -40]], col, ink, 4);
  for (const sd of [-1, 1]) poly(x, [[sd * 52, 70], [sd * 92, 70], [sd * 92, 110], [sd * 52, 110]], null, dk, 3);
  x.beginPath(); x.roundRect(-96, -96, 54, 42, 5); x.fillStyle = '#f8f4e8'; x.fill(); x.lineWidth = 3; x.strokeStyle = ink; x.stroke();
  x.save(); x.font = '700 30px Arial'; x.textAlign = 'center'; x.fillStyle = '#141014'; x.fillText(num, -69, -64); x.restore();
  path(x, [[-88, -30], [-98, 30, -88, 90]], 9, 'rgba(255,255,255,.22)'); });
// жилет поверх белой рубашки, бейдж (клерк биржи)
const clerkVest = (vest, badge) => cloth((x, S, VW) => { const ink = S.colors.ink;
  if (isBack(VW)) { x.fillStyle = vest; x.fillRect(-104, -150, 208, 300); path(x, [[-104, 60], [104, 60]], 4, 'rgba(0,0,0,.3)'); return; }
  poly(x, [[-30, -152], [-6, -152], [0, -128], [-24, -134]], '#ffffff', ink, 3); poly(x, [[30, -152], [6, -152], [0, -128], [24, -134]], '#ffffff', ink, 3);
  poly(x, [[-10, -126], [10, -126], [11, -112], [-11, -112]], '#3a3a44', ink, 2.5); poly(x, [[-11, -112], [11, -112], [8, -50], [0, -40], [-8, -50]], '#3a3a44', ink, 2.5);
  for (const sd of [-1, 1]) poly(x, [[sd * 26, -150], [sd * 104, -132], [sd * 104, 160], [sd * 8, 160], [sd * 6, -60]], vest, ink, 4);
  for (const py of [-40, 0, 40, 80]) ell(x, 10, py, 5, 5, '#d8d0b8', ink, 1.8);
  x.beginPath(); x.roundRect(36, -100, 46, 34, 4); x.fillStyle = '#f2f2ee'; x.fill(); x.lineWidth = 3; x.strokeStyle = ink; x.stroke(); x.fillStyle = badge; x.fillRect(36, -100, 46, 10); });
// тоба (белая) и бишт поверх (sheikh2): ворот-стойка, планка
const thobe = (col = '#f8f6f0', bisht) => cloth((x, S, VW) => { const ink = S.colors.ink;
  if (bisht) { const [bc, trim] = bisht; for (const sd of [-1, 1]) { poly(x, [[sd * 36, -152], [sd * 110, -134], [sd * 116, 160], [sd * 46, 160], [sd * 30, -40]], bc, ink, 4); path(x, [[sd * 36, -150], [sd * 30, -40], [sd * 46, 160]], 7, trim); } }
  if (isBack(VW)) return;
  path(x, [[-34, -146], [0, -132, 34, -146]], 4, 'rgba(0,0,0,.3)');
  path(x, [[0, -134], [0, -40]], 3, 'rgba(0,0,0,.28)'); for (const py of [-114, -90, -66]) ell(x, 0, py, 3.5, 3.5, '#e8e4d8', 'rgba(0,0,0,.4)', 1.2);
  if (!bisht) path(x, [[-84, -60], [-94, 0, -84, 60]], 10, 'rgba(255,255,255,.5)'); });
// подол тобы до щиколоток (рисуется снаружи корпуса — поверх ног): sheikh, sheikh2.
// Правка Рауана 2026-11-25: подол читался коробкой — теперь плавное продолжение корпуса: от бёдер (ширина корпуса) мягко расширяется к щиколоткам,
// подол — пологая дуга, складки сходятся к поясу; верхняя кромка без контура (сливается с корпусом). Сидя не рисуется (ноги согнуты — видно, что сидит).
const thobeSkirt = (col = '#f4f2ec', bisht) => cloth((x, S, VW) => { const ink = S.colors.ink; if (S.stanceNow && S.stanceNow !== 'stand') return;
  const y0 = 40, y1 = 428, w0 = 103, w1 = 126, side = isSide(VW) ? .78 : 1;
  const P = () => { x.beginPath(); x.moveTo(-w0 * side, y0); x.bezierCurveTo(-w0 * side, 180, -w1 * side, 300, -w1 * side, y1 - 6); x.quadraticCurveTo(0, y1 + 16, w1 * side, y1 - 6);
    x.bezierCurveTo(w1 * side, 300, w0 * side, 180, w0 * side, y0); x.closePath(); };
  // ревью p2: верх подола — без жёсткой кромки: первые 70 ед. сходят на нет по прозрачности (подол сливается с корпусом)
  const g = x.createLinearGradient(-w1, 0, w1, 0); g.addColorStop(0, '#ffffff'); g.addColorStop(.55, col); g.addColorStop(1, '#bdb8ae'); x.fillStyle = g;
  x.save(); P(); x.clip(); for (let k = 0; k < 14; k++) { x.globalAlpha = (k + 1) / 14; x.fillRect(-w1 - 10, y0 + k * 5, w1 * 2 + 20, 5.5); } x.globalAlpha = 1; x.fillRect(-w1 - 10, y0 + 70, w1 * 2 + 20, y1); x.restore();
  x.save(); P(); x.clip(); for (const k of [-.55, -.15, .25, .6]) path(x, [[k * w0 * .7, y0 + 60], [k * w1 * .95, y1]], 3, 'rgba(0,0,0,.09)');   // складки к поясу
  const sh = x.createLinearGradient(0, y1 - 60, 0, y1 + 10); sh.addColorStop(0, 'rgba(0,0,0,0)'); sh.addColorStop(1, 'rgba(0,0,0,.12)'); x.fillStyle = sh; x.fillRect(-w1 - 10, y1 - 60, w1 * 2 + 20, 80); x.restore();
  x.beginPath(); x.moveTo(-w0 * side, y0 + 20); x.bezierCurveTo(-w0 * side, 180, -w1 * side, 300, -w1 * side, y1 - 6); x.quadraticCurveTo(0, y1 + 16, w1 * side, y1 - 6);
  x.bezierCurveTo(w1 * side, 300, w0 * side, 180, w0 * side, y0 + 20); x.lineWidth = S.lw * .8; x.strokeStyle = ink;
  { const sg = x.createLinearGradient(0, y0, 0, y0 + 90); sg.addColorStop(0, 'rgba(28,20,24,0)'); sg.addColorStop(1, ink); x.strokeStyle = sg; } x.stroke();   // контур боков проявляется ниже бёдер
  if (bisht) for (const sd of [-1, 1]) { x.beginPath(); x.moveTo(sd * 60, y0); x.bezierCurveTo(sd * 66, 160, sd * 92, 280, sd * 104, 382); x.lineTo(sd * (w1 + 6) * side, 382);
    x.bezierCurveTo(sd * (w1 + 6) * side, 280, sd * (w0 + 8) * side, 160, sd * (w0 + 8) * side, y0); x.closePath(); x.fillStyle = bisht[0]; x.fill(); x.lineWidth = S.lw * .7; x.strokeStyle = ink; x.stroke();
    path(x, [[sd * 60, y0], [sd * 66, 160, sd * 92, 280], [sd * 104, 382]], 7, bisht[1]); } });
// кардиган поверх блузы (бабушка): цвет, пуговицы
const granCardigan = (col, blouse) => cloth((x, S, VW) => { const ink = S.colors.ink;
  if (isBack(VW)) { path(x, [[0, -150], [0, 160]], 3, 'rgba(0,0,0,.25)'); return; }
  poly(x, [[-40, -150], [40, -150], [32, 160], [-32, 160]], blouse, null); path(x, [[-34, -146], [0, -126, 34, -146]], 6, '#f4f0ea');
  for (const sd of [-1, 1]) poly(x, [[sd * 40, -150], [sd * 104, -128], [sd * 104, 160], [sd * 32, 160]], col, ink, 4);
  for (const py of [-80, -30, 20, 70]) ell(x, 30, py, 6, 6, '#f4f0ea', ink, 2);
  for (let k = -96; k <= -50; k += 12) path(x, [[k, -100], [k, 150]], 1.6, 'rgba(255,255,255,.1)'); });
// куртка-бомбер (внук 1980): атласная, трикотажный ворот и низ, молния, футболка
const bomber = (col, rib) => cloth((x, S, VW) => { const ink = S.colors.ink;
  if (isBack(VW)) { path(x, [[-104, 140], [104, 140]], 22, rib); path(x, [[-50, -150], [0, -140], [50, -150]], 10, rib); return; }
  poly(x, [[-30, -150], [30, -150], [24, 130], [-24, 130]], '#f2f0ea', null); path(x, [[-26, -146], [0, -126, 26, -146]], 5, '#d8d4ca');
  for (const sd of [-1, 1]) { poly(x, [[sd * 30, -150], [sd * 104, -130], [sd * 104, 150], [sd * 26, 150]], col, ink, 4); path(x, [[sd * 30, -150], [sd * 60, -156], [sd * 96, -136]], 12, rib); }
  path(x, [[-104, 140], [-26, 140]], 20, rib); path(x, [[26, 140], [104, 140]], 20, rib);
  path(x, [[-26, -146], [-26, 130]], 3, '#c8c8c8'); path(x, [[-80, -60], [-90, 0, -80, 60]], 12, 'rgba(255,255,255,.3)'); });
// рубашка в полоску, подтяжки, ослабленный галстук (трейдер 1980)
const stripedBraces = (stripe, braces, tie) => cloth((x, S, VW) => { const ink = S.colors.ink;
  for (let k = -100; k <= 100; k += 16) path(x, [[k, -150], [k, 160]], 3, stripe);
  for (const sd of [-1, 1]) path(x, [[sd * 52, -150], [sd * 46, 160]], 13, braces);
  if (isBack(VW)) { path(x, [[-52, -150], [0, -40], [52, -150]], 13, braces); return; }
  poly(x, [[-30, -152], [-6, -152], [0, -126], [-24, -132]], '#ffffff', ink, 3); poly(x, [[30, -152], [6, -152], [0, -126], [24, -132]], '#ffffff', ink, 3);
  poly(x, [[-6, -118], [14, -120], [18, -104], [-2, -102]], tie, ink, 2.5); poly(x, [[-2, -102], [18, -104], [24, -30], [12, -18], [2, -30]], tie, ink, 2.5);
  path(x, [[-80, -60], [-90, 0, -80, 60]], 9, 'rgba(255,255,255,.35)'); });
// белая рубашка + чёрная бабочка (рефери)
const refShirt = cloth((x, S, VW) => { const ink = S.colors.ink; if (isBack(VW)) return;
  poly(x, [[-30, -152], [-6, -152], [0, -128], [-24, -134]], '#ffffff', ink, 3); poly(x, [[30, -152], [6, -152], [0, -128], [24, -134]], '#ffffff', ink, 3);
  poly(x, [[-4, -132], [-40, -150], [-40, -114]], '#0e0e10', ink, 2.5); poly(x, [[4, -132], [40, -150], [40, -114]], '#0e0e10', ink, 2.5); ell(x, 0, -132, 9, 9, '#0e0e10', ink, 2.5);
  for (const py of [-80, -20, 40, 100]) ell(x, 0, py, 4.5, 4.5, '#e8e4dc', 'rgba(0,0,0,.35)', 1.5);
  path(x, [[-80, -60], [-90, 0, -80, 60]], 9, 'rgba(255,255,255,.45)'); });
// белая рубашка нараспашку поверх полосатой пижамы (Волкер в Бока-Ратоне)
const pajamaShirt = cloth((x, S, VW) => { const ink = S.colors.ink;
  if (isBack(VW)) { path(x, [[-104, 120], [104, 120]], 3, 'rgba(0,0,0,.3)'); return; }
  poly(x, [[-46, -150], [46, -150], [40, 160], [-40, 160]], '#cfe0f4', null);
  x.save(); poly(x, [[-46, -150], [46, -150], [40, 160], [-40, 160]], null, null); x.clip(); for (let k = -46; k <= 46; k += 15) path(x, [[k, -150], [k, 160]], 6, '#3a5a9a'); x.restore();
  poly(x, [[-36, -152], [-6, -150], [0, -124], [-28, -132]], '#cfe0f4', ink, 3); poly(x, [[36, -152], [6, -150], [0, -124], [28, -132]], '#cfe0f4', ink, 3);
  for (const sd of [-1, 1]) { poly(x, [[sd * 46, -150], [sd * 104, -130], [sd * 104, 160], [sd * 40, 160]], null, ink, 4); poly(x, [[sd * 46, -152], [sd * 82, -168], [sd * 84, -132]], '#ffffff', ink, 3); }
  path(x, [[-80, -60], [-90, 0, -80, 60]], 9, 'rgba(255,255,255,.4)'); });
// пиджак в крупную клетку + галстук (аукционист 1988)
const checkJacket = (a, b, tie) => cloth((x, S, VW) => { const ink = S.colors.ink;
  for (let k = -110; k < 110; k += 40) { x.fillStyle = a; x.fillRect(k, -160, 10, 320); x.fillRect(-120, k, 240, 10); }
  for (let k = -90; k < 110; k += 40) { x.fillStyle = b; x.fillRect(k, -160, 4, 320); x.fillRect(-120, k, 240, 4); }
  if (isBack(VW)) return;
  poly(x, [[-34, -150], [34, -150], [0, -40]], '#f2ece0', null);
  poly(x, [[-10, -140], [10, -140], [12, -124], [-12, -124]], tie, ink, 2.5); poly(x, [[-12, -124], [12, -124], [10, -50], [0, -38], [-10, -50]], tie, ink, 2.5);
  poly(x, [[-34, -150], [-88, -134], [-64, -92], [-30, 0], [0, -40]], null, ink, 4); poly(x, [[34, -150], [88, -134], [64, -92], [30, 0], [0, -40]], null, ink, 4);
  for (const py of [24, 74]) ell(x, 0, py, 6.5, 6.5, '#2a1c14', ink, 2.5); });
// ковбойский жилет поверх рубашки; bandana — шейный платок
const cowboyVest = (vest, shirt, bandana) => cloth((x, S, VW) => { const ink = S.colors.ink;
  if (isBack(VW)) { x.fillStyle = vest; x.fillRect(-104, -150, 208, 260); return; }
  poly(x, [[-30, -152], [-6, -152], [0, -126], [-24, -132]], shirt, ink, 3); poly(x, [[30, -152], [6, -152], [0, -126], [24, -132]], shirt, ink, 3);
  if (bandana) poly(x, [[-40, -150], [40, -150], [0, -84]], bandana, ink, 3);
  for (const sd of [-1, 1]) { poly(x, [[sd * 24, -150], [sd * 104, -132], [sd * 104, 110], [sd * 10, 110], [sd * 10, -50]], vest, ink, 4); path(x, [[sd * 40, 20], [sd * 84, 20]], 3, 'rgba(0,0,0,.3)'); }
  path(x, [[-104, 120], [104, 120]], 14, '#3a2414'); x.beginPath(); x.roundRect(-14, 110, 28, 22, 3); x.lineWidth = 4; x.strokeStyle = '#c8a850'; x.stroke(); });
// серый рабочий халат (фабрика плёнки): пуговицы, карман с ручкой
const smock = (col, dk) => cloth((x, S, VW) => { const ink = S.colors.ink;
  if (isBack(VW)) { path(x, [[0, -150], [0, 160]], 3, 'rgba(0,0,0,.25)'); return; }
  poly(x, [[-34, -152], [-4, -152], [0, -120], [-26, -128]], col, ink, 3); poly(x, [[34, -152], [4, -152], [0, -120], [26, -128]], col, ink, 3);
  path(x, [[6, -120], [6, 160]], 3, dk); for (const py of [-80, -20, 40, 100]) ell(x, 12, py, 5, 5, '#2a2a2a', ink, 1.6);
  poly(x, [[34, -90], [80, -90], [80, -50], [34, -50]], null, dk, 3); path(x, [[50, -100], [50, -80]], 5, '#2a4a8a');
  path(x, [[-80, -60], [-90, 0, -80, 60]], 9, 'rgba(255,255,255,.25)'); });
// пальто 1980 (очередь): воротник, пуговицы, пояс
const coat80 = (col, collar) => cloth((x, S, VW) => { const ink = S.colors.ink;
  if (isBack(VW)) { path(x, [[0, -150], [0, 160]], 3, 'rgba(0,0,0,.3)'); return; }
  poly(x, [[-30, -150], [30, -150], [0, -100]], '#ece6d8', null);
  for (const sd of [-1, 1]) poly(x, [[sd * 30, -150], [sd * 96, -150], [sd * 74, -96], [sd * 12, -60]], collar, ink, 3.5);
  for (const py of [-20, 40, 100]) ell(x, 22, py, 6, 6, '#1a1410', ink, 2);
  path(x, [[-104, 50], [104, 50]], 10, 'rgba(0,0,0,.22)'); });
// свитер с узором (присяжный 1988)
const sweater88 = (col, band) => cloth((x, S, VW) => { const ink = S.colors.ink;
  for (let k = -100; k <= 100; k += 14) path(x, [[k, -150], [k, 150]], 1.6, 'rgba(0,0,0,.1)');
  for (const yy of [-40, 0]) for (let k = -100; k <= 100; k += 24) poly(x, [[k, yy], [k + 12, yy - 12], [k + 24, yy], [k + 12, yy + 12]], band, null);
  if (isBack(VW)) return; poly(x, [[-30, -152], [-6, -152], [0, -126], [-24, -132]], '#f2f0ea', ink, 3); poly(x, [[30, -152], [6, -152], [0, -126], [24, -132]], '#f2f0ea', ink, 3); });
// рубашка с закатанными рукавами и широким галстуком (AIDE 1980)
const aideShirt80 = cloth((x, S, VW) => { if (isBack(VW)) return; const ink = S.colors.ink;
  poly(x, [[-14, -140], [14, -140], [16, -122], [-16, -122]], '#8a3a1a', ink, 2.5); poly(x, [[-16, -122], [16, -122], [22, -40], [0, -22], [-22, -40]], '#a8481e', ink, 2.5);
  path(x, [[-34, -150], [0, -128], [34, -150]], 5, ink); for (const py of [-20, 40, 100]) ell(x, 30, py, 5, 5, '#e8ebf0', ink, 2);
  path(x, [[-90, -60], [-100, 0, -90, 60]], 10, 'rgba(255,255,255,.35)'); });

// ---------- герои ----------
const fat = (c, k) => { c.spec.body.rx *= k; return c; };
const tall = (c, k) => { c.spec.tallK = k; return c; };           // chars_L2 person(): fs × tallK (рост фигуры; ступни/сиденье на месте)
const nm = (c, n) => { c.spec.name = n; return c; };
// правка Рауана 2026-11-25: Банкер «большой и тяжёлый» — корпус шире и круглее (живот), плечи разведены (руки снаружи корпуса), рост тот же
const heavy = (c, k, n = 2.4) => { const b = c.spec.body; b.rx *= k; b.n = n; const sh = c.spec.rig.sh; c.spec.rig = { ...c.spec.rig, sh: sh.map(([x, y]) => [Math.sign(x) * b.rx * .8, y]) }; return c; };
// правка Рауана: Волкер (2,01 м) — самый высокий в любом кадре: ноги и корпус длиннее (~×1.2 до головы), голова того же размера.
//   dLeg — удлинение ног (бедро выше, пин сиденья выше), dTorso — удлинение корпуса (голова, плечи, грудь выше); руки длиннее пропорционально
function stretch(c, dLeg, dTorso) {
  const S = c.spec, r = S.rig, hy = r.hipY - dLeg, b = S.body, top0 = b.y - b.ry, shOff = r.sh[0][1] - top0;
  b.ry += dTorso / 2; b.y = b.y - dLeg - dTorso / 2; S.head.y -= dLeg + dTorso; const top = b.y - b.ry;
  S.rig = { ...r, hipY: hy, legL: (r.legL ?? 314) + dLeg, armL: r.armL * (1 + (dLeg + dTorso) / 712 * .8), sh: r.sh.map(([x]) => [x, top + shOff]) };
  for (const k of Object.keys(S.pins)) if (k !== 'feet') S.pins[k] = [S.pins[k][0], S.pins[k][1] - (k === 'seat' ? dLeg : dLeg + dTorso / (k === 'chest' ? 2 : 1))];
  const st = S.stances.stand.limbs; for (const L of st) if (L.hip) { L.a = [L.a[0], hy]; L.L += dLeg; }
  for (const k of ['sitR', 'sitL']) { const f = k === 'sitR' ? 1 : -1, sh = c.spec.shoe;
    S.stances[k].limbs = [{ layer: 'back', pts: [[-f * 14, hy + 8], [f * 118, hy + 20]] }, { layer: 'back', pts: [[f * 118, hy + 20], [f * 128, -12]] }, { layer: 'back', pts: [[f * 126, -11], [f * 154, -9]], w: 22, col: sh },
      { layer: 'mid', pts: [[f * 16, hy + 4], [f * 152, hy + 16]] }, { layer: 'mid', pts: [[f * 152, hy + 16], [f * 164, -6]] }, { layer: 'mid', pts: [[f * 162, -5], [f * 192, -3]], w: 22, col: sh }]; }
  return c;
}
export const bunker = () => tall(heavy(make('bunker', 'L5_bunker', { hair: '#c8a468', brow: '#a8844a', eye: 'dot', mouth: 'flat', body: ['#a88a62', '#7e6440', '#3e301c'], inside: suit70({ lapel: '#6a5434', tie: '#8a2a20', stripe: '#d8a040', shirt: '#f0eadc', baggy: true }), shoe: '#2a1c10' }), 1.95), 1.05);   // ×1.95 к стандарту (было ×1.5; правка Рауана: ещё ×1.3), живот круглее (n 2.4)
export const bunker61 = () => tall(heavy(make('bunker61', 'L5_bunker61', { hair: '#c8a468', brow: '#a8844a', eye: 'dot', mouth: 'smile', body: ['#d8c49a', '#b09a70', '#6a5a3a'], inside: fieldShirt('#c8b48a', '#8a7650'), shoe: '#5a3a1e' }), 1.55), 1.04);   // молодой, но уже крупный (было ×1.18)
export const herbert = () => fat(make('herbert', 'L5_herbert', { hair: '#3a2a1e', brow: '#2a1c12', eye: 'dot', mouth: 'flat', body: ['#3a4260', '#222a44', '#0c1020'], inside: suit({ lapel: '#1a2038', tie: '#2a3a6a', tieKnot: '#1e2c54' }) }), .86);
export const hl30 = () => make('hl30', 'L5_hl30', { hair: '#3a281a', brow: '#2a1a0e', eye: 'lid', mouth: 'smirk', body: ['#8a6a44', '#6a4e30', '#34261a'], inside: threePiece({ lapel: '#5a4228', vest: '#7a5c3a', tie: '#3a2a4a', rumpled: true, cards: true, chain: true }), shoe: '#2a1a10' });
export const hl60 = () => fat(make('hl60', 'L5_hl60', { hair: '#e2e2e4', brow: '#5a4a3a', eye: 'lid', mouth: 'flat', body: ['#8a8a86', '#62625e', '#30302c'], inside: suit70({ lapel: '#52524e', tie: '#2a2a3a', shirt: '#f2efe6' }), shoe: '#1a1410' }), 1.06);
export const joiner = () => make('joiner', 'L5_joiner', { hair: '#e4e2de', stache: '#f0eeea', moustache: true, stacheK: 1.05, brow: '#c8c4bc', eye: 'lid', mouth: 'flat', body: ['#8a7a5a', '#64563c', '#30281a'], inside: oldJacket, shoe: '#3a2614' });
export const lawyer5 = () => make('lawyer5', 'L5_lawyer', { hair: '#7a7672', brow: '#4a4642', eye: 'dot', mouth: 'flat', body: ['#9a9ca2', '#70727a', '#3a3c42'], inside: suit({ lapel: '#5a5c64', tie: '#5a1e2a', tieKnot: '#441620' }) });
export const gaddafi69 = () => make('gaddafi69', 'L5_gaddafi', { hair: '#1c140e', brow: '#1c140e', eye: 'dot', mouth: 'flat', body: ['#9a9468', '#747048', '#3a3822'], inside: uniform, shoe: '#141010' });
export const nixon71 = () => make('nixon71', 'L5_nixon', { hair: '#241a16', brow: '#0e0a08', eye: 'lid', mouth: 'flat', body: ['#3e4456', '#262a38', '#0e1018'], inside: suit70({ lapel: '#1e2230', tie: '#5a1a26', shirt: '#f4f4f2' }) });
export const wife71 = () => { const c = make('wife71', 'L5_wife71', { hair: '#8a4a22', brow: '#5a2a10', eye: 'lid', mouth: 'flat', body: ['#f0c870', '#d8a040', '#8a6018'], inside: floral('#d8a040', '#e8603a', '#f4f0e8'), shoe: '#6a2a1a' }); c.spec.hat.shadeCutY = -30; return c; };
export const husband71 = () => make('husband71', 'L5_husband71', { hair: '#9a7440', brow: '#6a4a24', eye: 'lid', mouth: 'flat', body: ['#d8b040', '#b08a24', '#6a5010'], inside: polo('#b08a24', '#8a6a14'), shoe: '#3a2614' });
export const broker80 = () => make('broker80', 'L5_broker', { hair: '#2a1a10', brow: '#1e120a', eye: 'dot', mouth: 'flat', body: ['#e8483a', '#c02a22', '#64100c'], inside: tradingJacket('#c02a22', '#7a160e', '214', '#2a3a6a'), shoe: '#1a1210' });
export const clerk80 = () => make('clerk80', 'L5_clerk', { hair: '#d8c080', brow: '#a88a48', eye: 'dot', mouth: 'flat', body: ['#f4f4f2', '#d8d8d4', '#9a9a96'], inside: clerkVest('#4a5a4a', '#3a7a4a'), shoe: '#1a1410' });
export const sheikh = () => { const c = make('sheikh', 'L5_sheikh', { hair: '#1e1612', brow: '#1e1612', eye: 'lid', mouth: 'flat', body: ['#ffffff', '#ecebe6', '#b8b6ae'], inside: thobe(), shoe: '#5a3a22' }); c.spec.hat.shadeCutY = 999; c.spec.body.outside = [thobeSkirt()]; c.spec.body.views = true; return c; };   // views: подол и со спины
export const sheikh2 = () => { const c = make('sheikh2', 'L5_sheikh2', { hair: '#7a7874', brow: '#6a6864', eye: 'dot', mouth: 'flat', body: ['#fbfaf6', '#ecebe6', '#b8b6ae'], inside: thobe('#f8f6f0', ['#c8a878', '#d8b048']), shoe: '#3a2614' }); c.spec.hat.shadeCutY = 999; c.spec.body.outside = [thobeSkirt('#f4f2ec', ['#c8a878', '#d8b048'])]; c.spec.body.views = true; return c; };
export const mexOfficial = () => make('mexOfficial', 'L5_mex', { hair: '#1e1a20', stache: '#141016', moustache: true, stacheK: 1.15, brow: '#141016', eye: 'lid', mouth: 'flat', body: ['#5e604a', '#3e4030', '#1c1e14'], inside: suit({ lapel: '#34362a', tie: '#7a1a20', tieKnot: '#5e1418' }) });
export const grandma80 = () => { const c = make('grandma80', 'L5_grandma', { hair: '#cfcfd4', brow: '#a8a8ae', eye: 'lid', mouth: 'flat', body: ['#b89ac8', '#8e6aa4', '#4a3058'], inside: granCardigan('#8e6aa4', '#f2eef4'), shoe: '#3a2a2a' }); return fat(c, .96); };
export const grandson80 = () => make('grandson80', 'L5_grandson', { hair: '#7a4620', brow: '#5a3010', eye: 'dot', mouth: 'smirk', body: ['#a83a4a', '#7e2232', '#3e0c16'], inside: bomber('#7e2232', '#2a2a30'), shoe: '#e8e4dc' });
export const trader80 = () => make('trader80', 'L5_trader', { hair: '#c0703a', brow: '#8a4a20', eye: 'lid', mouth: 'flat', body: ['#e4ecf6', '#b8c8de', '#6a7e9a'], inside: stripedBraces('rgba(40,70,150,.45)', '#b02a2a', '#2a2a3a'), shoe: '#2a1c14' });
export const brimmer = () => make('brimmer', 'L5_brimmer', { hair: '#262226', stache: '#2a2628', moustache: true, stacheK: .95, brow: '#1a1618', eye: 'dot', mouth: 'flat', body: ['#4a4a50', '#2c2c32', '#121216'], inside: threePiece({ lapel: '#24242a', vest: '#34343a', tie: '#6a5a2a', shirt: '#f4f4f2', stripe: 'rgba(255,255,255,.08)' }) });
export const referee = () => make('referee', 'L5_referee', { hair: '#b09a80', brow: '#5a4a3a', eye: 'lid', mouth: 'smirk', body: ['#ffffff', '#ecebe8', '#b4b2ac'], inside: refShirt, shoe: '#101010' });
export const volcker = () => stretch(fat(make('volcker', 'L5_volcker', { hair: '#c4c4ca', brow: '#6a6a70', eye: 'dot', mouth: 'flat', body: ['#7a7c84', '#55575e', '#2a2b30'], inside: suit({ lapel: '#47494f', tie: '#3a4a6a', tieKnot: '#2a3a56' }) }), .95), 90, 50);
export const volckerPj = () => nm(stretch(fat(make('volcker', 'L5_volcker', { hair: '#c4c4ca', brow: '#6a6a70', eye: 'dot', mouth: 'flat', body: ['#ffffff', '#eef0f4', '#b8bcc6'], inside: pajamaShirt }), .95), 90, 50), 'volckerPj');
export const bacheBoss = () => make('bacheBoss', 'L5_bache', { hair: '#d0d0d6', brow: '#8a8a92', eye: 'lid', mouth: 'flat', body: ['#4a4a52', '#2e2e36', '#121216'], inside: threePiece({ lapel: '#26262e', vest: '#2e2e36', tie: '#7a1a2a', shirt: '#f4f2ee', stripe: 'rgba(255,255,255,.14)' }) });
export const banker = () => make('banker', 'L5_banker', { hair: '#18161c', brow: '#18161c', eye: 'lid', mouth: 'smile', body: ['#3a4a7e', '#22305e', '#0c1430'], inside: suit70({ lapel: '#1a2654', tie: '#2a2a40', shirt: '#eef0f6', pocketSq: '#ffffff' }) });
export const auctioneer = () => make('auctioneer', 'L5_auction', { hair: '#b86a32', stache: '#a85a28', moustache: true, stacheK: .9, brow: '#8a4a1e', eye: 'dot', mouth: 'smile', body: ['#c8b48a', '#a08a60', '#5a4a2e'], inside: checkJacket('rgba(90,40,30,.55)', 'rgba(40,70,40,.5)', '#2a4a2a'), shoe: '#2a1a10' });
const COW = [['L5_cowboy0', '#1c1410', ['#6a5a4a', '#4a3e30', '#241c14'], ['#2a2420', '#d8d0c0', null], 1.0, 1.06], ['L5_cowboy1', '#9a7444', ['#a8b8c8', '#7e90a4', '#3e4a5a'], ['#6a4a2a', '#c8d4e0', null], 1.22, .98],
  ['L5_cowboy2', '#5a3618', ['#c88a5a', '#a06a3e', '#5a3a1e'], ['#3a2a1e', '#e8d8b8', '#b02a2a'], .96, 1.0]];
export const cowboy = (i = 0) => { const [h, hair, b, [v, sh, ban], w, t] = COW[i % 3]; const c = make('cowboy' + (i % 3), h, { hair, eye: i === 1 ? 'lid' : 'dot', mouth: 'flat', stache: '#5a3a1a', moustache: i === 1, stacheK: 1.1, body: b, inside: cowboyVest(v, sh, ban), shoe: '#3a2210' }); return tall(fat(c, w), t); };
export const worker5 = (i = 0) => i % 2 ? make('worker51', 'L5_worker1', { hair: '#c8a060', brow: '#8a6a30', eye: 'lid', mouth: 'flat', body: ['#b4b8bc', '#8a8e94', '#4a4e54'], inside: smock('#9a9ea4', 'rgba(0,0,0,.3)'), shoe: '#2a2420' })
  : make('worker50', 'L5_worker0', { hair: '#4a3a2c', eye: 'dot', mouth: 'flat', body: ['#9ca0a4', '#74787e', '#3a3e44'], inside: smock('#84888e', 'rgba(0,0,0,.3)'), shoe: '#2a2420' });
// ПРАВКА
export const aide80 = () => make('aide80', 'L5_aide80', { hair: '#33282a', brow: '#2A2024', eye: 'dot', mouth: 'flat', body: ['#f4f0e6', '#dcd4c2', '#9a9080'], inside: aideShirt80, shoe: '#121010' });
const CONG80 = [['#8a7a5e', '#64563e', '#30281a'], ['#6a5a4a', '#4a3e30', '#221a12'], ['#7a6a52', '#56483a', '#28201a']], CTIE80 = ['#8a2a20', '#c8902a', '#2a4a3a'];
export const congress80 = (i = 0) => { const c = congress(i); c.spec.name = 'congress80' + (i % 3); c.spec.body.fillRadial = { ...c.spec.body.fillRadial, stops: [[0, CONG80[i % 3][0]], [.45, CONG80[i % 3][1]], [1, CONG80[i % 3][2]]] };
  c.spec.body.inside = [suit70({ lapel: CONG80[i % 3][1], tie: CTIE80[i % 3], shirt: '#f2ece0' })]; return c; };
// присяжные 1988: химия (ж), усы + свитер (м), седое каре (ж), кудри + крупные очки (ж)
HATS.L5_j0 = H({ style: 'afro', light: '#c89a5a', mid: '#9a6a30', dark: '#5a3a12', gloss: .2 });
HATS.L5_j1 = H({ style: 'messy', light: '#5a4a3c', mid: '#3a2c20', dark: '#1a120c' });
HATS.L5_j2 = H({ style: 'bob', light: '#f0f0f2', mid: '#c8c8ce', dark: '#8a8a92', gloss: .4 });
HATS.L5_j3 = H({ style: 'curly', light: '#3a2a3a', mid: '#1e141e', dark: '#0a060a' }, bigSpecs);
const J88 = [['L5_j0', '#9a6a30', ['#2aa0a8', '#1a7a82', '#0a3a40'], () => suit({ lapel: '#16686e', tie: null, shirt: '#f4eef4' }), false], ['L5_j1', '#3a2c20', ['#7a8a5a', '#56643a', '#2a321a'], () => sweater88('#56643a', '#c8b060'), true],
  ['L5_j2', '#c8c8ce', ['#a84a6a', '#7e2e4c', '#3e1022'], () => suit({ lapel: '#6a2440', tie: null, shirt: '#f4f0f2', pearls: true }), false], ['L5_j3', '#1e141e', ['#e8b84a', '#c8962a', '#6a4a10'], () => sweater88('#c8962a', '#7a3a8a'), false]];
export const juror88 = (i = 0) => { const [h, hair, b, inside, st] = J88[i % 4]; return make('juror88' + (i % 4), h, { hair, eye: i % 2 ? 'dot' : 'lid', mouth: 'flat', stache: hair, moustache: st, stacheK: 1, body: b, inside: inside(), shoe: '#1a1410' }); };
// толпа зала COMEX 1980: торговые пиджаки разных цветов, номера, разные причёски
HATS.L5_c0 = H({ style: 'messy', light: '#e0a066', mid: '#b0642e', dark: '#5e3016', gloss: .2 });
HATS.L5_c1 = H({ style: 'part', light: '#a8804e', mid: '#7a5a3a', dark: '#3a2814', gloss: .3 });   // каштановый пробор (lint: тёмный — у AIDE 1980)
HATS.L5_c2 = H({ style: 'fringeBald', light: '#a8a8ae', mid: '#7a7a82', dark: '#4a4a52' });
HATS.L5_c3 = H({ style: 'afro', light: '#3a2a22', mid: '#1e1410', dark: '#0a0604' });
HATS.L5_c4 = H({ style: 'bob', light: '#f0d8a0', mid: '#c8a060', dark: '#8a6a30', gloss: .4 });   // не 'pony': хвост анфас рисуется поперёк лица (chars_L2)
HATS.L5_c5 = H({ style: 'buzz', light: '#4a4038', mid: '#2a221c', dark: '#100c0a' }, roundGlasses);
const CR = [['L5_c0', '#b0642e', ['#58a8e8', '#2a7ac8', '#0e3a6a'], '#2a7ac8', '#0e3a6a', '107'], ['L5_c1', '#33282a', ['#f0d040', '#d0a818', '#6a5008'], '#d0a818', '#6a5008', '331'],
  ['L5_c2', '#7a7a82', ['#5ac878', '#2a9a4a', '#0e4a20'], '#2a9a4a', '#0e4a20', '58'], ['L5_c3', '#1e1410', ['#f08a3a', '#c8621a', '#6a2e08'], '#c8621a', '#6a2e08', '412'],
  ['L5_c4', '#c8a060', ['#b07ad8', '#8a4ab8', '#3e1a5a'], '#8a4ab8', '#3e1a5a', '96'], ['L5_c5', '#2a221c', ['#e8e4d8', '#c8c2b0', '#7a7464'], '#c8c2b0', '#7a7464', '265']];
export const crowd80 = (i = 0) => { const [h, hair, b, col, dk, num] = CR[i % 6]; return make('crowd80' + (i % 6), h, { hair, eye: i % 2 ? 'lid' : 'dot', mouth: 'flat', stache: hair, moustache: i === 2, body: b, inside: tradingJacket(col, dk, num, ['#6a1a20', '#1a3a6a', '#3a3a3a'][i % 3]), shoe: '#1a1410' }); };
// очередь к скупщику 1980
HATS.L5_q0 = H({ style: 'bun', light: '#9a7454', mid: '#6a4a30', dark: '#34200e', gloss: .3 });   // каштановый пучок (lint: светлые кудри — у рабочей фабрики)
HATS.L5_q1 = (x, Hd, S, VW, p) => { H({ style: 'part', light: '#8a8a8a', mid: '#5a5a5a', dark: '#2a2a2a' })(x, Hd, S, VW, p); flatCap(x, S, VW, p); };
HATS.L5_q2 = H({ style: 'bob', light: '#2a2228', mid: '#141014', dark: '#060406', gloss: .45 });
HATS.L5_q3 = H({ style: 'fringeBald', light: '#d88a4a', mid: '#a85a2a', dark: '#6a3014' });   // рыжий венчик без очков (lint: седой венчик + очки — Волкер; тёмный — Херберт)
HATS.L5_q4 = H({ style: 'buzz', light: '#3a3640', mid: '#141216', dark: '#060508' });   // чёрный ёжик (lint: рыжие взъерошенные — у брокера зала)
const QU = [['L5_q0', '#c8b080', ['#c8a08a', '#a07a62', '#5a4030'], () => coat80('#a07a62', '#7a5a44'), 'lid'], ['L5_q1', '#5a5a5a', ['#6a6e5a', '#4a4e3c', '#24261c'], () => coat80('#4a4e3c', '#34362a'), 'dot'],
  ['L5_q2', '#141014', ['#5a7aa8', '#3a5a88', '#1a2a48'], () => granCardigan('#3a5a88', '#f4f0ea'), 'lid'], ['L5_q3', '#a85a2a', ['#8a6a4a', '#6a4e34', '#34261a'], () => sweater88('#6a4e34', '#c8a060'), 'dot'],
  ['L5_q4', '#9a4a1c', ['#4a8a6a', '#2e6a4e', '#123a26'], () => bomber('#2e6a4e', '#d8c070'), 'dot']];
export const queue80 = (i = 0) => { const [h, hair, b, inside, eye] = QU[i % 5]; return make('queue80' + (i % 5), h, { hair, eye, mouth: 'flat', body: b, inside: inside(), shoe: '#2a1c14' }); };
// БЕРЁМ: ведущий (engine presetsLong) — без правок
export const moneyman = () => moneymanEngine();
export { judge };

// кто говорит (words.json) по рисунку героя — дополнение SP_OF chars_L2 (person() берёт sp отсюда, если постановка не задала sp)
// Имена ролей — из script.md L005. Немые: Каддафи, Никсон, второй шейх, Бриммер, Волкер, глава Bache, аукционист, массовка; RADIO — без героя.
Object.assign(SP_OF, { bunker: 'BUNKER', bunker61: 'BUNKER', herbert: 'HERBERT', hl30: 'HUNT', hl60: '', joiner: 'JOINER', lawyer5: 'LAWYER', wife71: 'WIFE', husband71: 'HUSBAND',
  broker80: 'BROKER', clerk80: 'CLERK', sheikh: 'SHEIKH', sheikh2: '', mexOfficial: 'MEXICO OFFICIAL', grandma80: 'GRANDMA', grandson80: 'GRANDSON', trader80: 'TRADER', aide80: 'AIDE',
  referee: 'REFEREE', banker: 'BANKER', moneyman: 'MONEYMAN', gaddafi69: '', nixon71: '', brimmer: '', volcker: '', volckerPj: '', bacheBoss: '', auctioneer: '' });

// реквизит в руке на листе героев (charsheet: колонка «анфас», правая кисть) — props_L5.js
import { calculator, paperBag, briefcase, newspaper, teapot, cigarette, rifle, heldFolder, heldGavel, heldBox, heldSpoon } from './props_L5.js';
// все герои L005 по группам — для листа (tools/charsheet.mjs) и окон сплитов / фото на доске (film_core BASE_HEROES).
// Запись: [подпись, рисунок, реквизит в правой руке (необяз.)]
export const CAST = {
  'новые': { bunker: ['Банкер Хант 1979–80', bunker, heldSpoon], bunker61: ['Банкер Хант 1961 (Ливия)', bunker61], herbert: ['Херберт Хант', herbert, calculator],
    hl30: ['Х. Л. Хант 1930', hl30], hl60: ['Х. Л. Хант 1960-е', hl60, paperBag], joiner: ['«Дэд» Джойнер 1930', joiner], lawyer5: ['LAWYER (юрист Хантов)', lawyer5, briefcase],
    gaddafi69: ['Каддафи 1969 (немой)', gaddafi69], nixon71: ['Никсон 1971 (ТВ, немой)', nixon71], wife71: ['WIFE 1971', wife71], husband71: ['HUSBAND 1971', husband71, newspaper],
    broker80: ['BROKER (биржа 1980)', broker80], clerk80: ['CLERK (биржа 1980)', clerk80], sheikh: ['SHEIKH (саудовский партнёр)', sheikh], sheikh2: ['второй партнёр (немой)', sheikh2],
    mexOfficial: ['MEXICO OFFICIAL 1974', mexOfficial, heldFolder], grandma80: ['GRANDMA 1980', grandma80, teapot], grandson80: ['GRANDSON 1980', grandson80],
    trader80: ['TRADER 1980', trader80, cigarette], brimmer: ['Эндрю Бриммер (немой)', brimmer], referee: ['REFEREE (метафора)', referee], volcker: ['Пол Волкер 1980 (немой)', volcker],
    volckerPj: ['Волкер в пижаме (Бока-Ратон)', volckerPj], bacheBoss: ['глава Bache (немой)', bacheBoss], banker: ['BANKER 1980', banker], auctioneer: ['аукционист 1988', auctioneer, heldGavel],
    cowboy0: ['ковбой 1', () => cowboy(0), rifle], cowboy1: ['ковбой 2', () => cowboy(1), rifle], cowboy2: ['ковбой 3', () => cowboy(2), rifle],
    worker50: ['рабочий фабрики 1', () => worker5(0), heldBox], worker51: ['рабочая фабрики 2', () => worker5(1), heldBox] },
  'правка': { aide80: ['AIDE 1980 (от L001 aide)', aide80], congress800: ['конгрессмен 1980 · 1', () => congress80(0)], congress801: ['конгрессмен 1980 · 2', () => congress80(1)], congress802: ['конгрессмен 1980 · 3', () => congress80(2)],
    juror880: ['присяжная 1988 · 1', () => juror88(0)], juror881: ['присяжный 1988 · 2', () => juror88(1)], juror882: ['присяжная 1988 · 3', () => juror88(2)], juror883: ['присяжная 1988 · 4', () => juror88(3)],
    crowd800: ['зал COMEX · 1', () => crowd80(0)], crowd801: ['зал COMEX · 2', () => crowd80(1)], crowd802: ['зал COMEX · 3', () => crowd80(2)], crowd803: ['зал COMEX · 4', () => crowd80(3)], crowd804: ['зал COMEX · 5', () => crowd80(4)], crowd805: ['зал COMEX · 6', () => crowd80(5)],
    queue800: ['очередь 1980 · 1', () => queue80(0)], queue801: ['очередь 1980 · 2', () => queue80(1)], queue802: ['очередь 1980 · 3', () => queue80(2)], queue803: ['очередь 1980 · 4', () => queue80(3)], queue804: ['очередь 1980 · 5', () => queue80(4)] },
  'берём': { moneyman: ['moneyman (ведущий)', moneyman], judge: ['судья (L002) — 1988', judge] },
};
