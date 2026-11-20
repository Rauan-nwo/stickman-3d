// film/chars_B.js — второстепенные герои глав 5–7 (исполнитель B). Каркас и одежда — помощники chars_L2.js (make, suit, …): руки с локтем,
// ноги с коленом, plantLegs .02. Роли, общие с гл. 2–4 (COACH, LAWYER, ASSISTANT — одна роль и один голос), берутся рисунком исполнителя A
// (chars_A.js: coach, lawyer, assistant) — здесь их нет. Каст по рисунку = по голосу (voice_fish/cast.json): пол и возраст рисунка совпадают с голосом.
//   jensenB      — Дженсен Хуанг (рисунок движка jensen(): седина, прямоугольные очки, кожанка) + plantLegs, руки спереди, hairFit
//   neighbor     — NEIGHBOR (пожилая, тёплый голос): седой пучок, вязаный кардиган цвета горчицы
//   neighbor2    — NEIGHBOR 2 (пожилой мужчина): венчик седины, клетчатая фланелевая рубашка
//   protester    — протестующая у забора (без реплик): тёмные кудри, зелёная куртка
//   suitLawyer   — юрист NAACP у забора (без реплик): короткая тёмная стрижка, синий костюм
//   guard        — GUARD (низкий мужской): форменная кепка, тёмно-синяя форма
//   usher        — USHER (молодая женщина): рыжий хвост, бордовый жилет-форма
//   player       — футболист в майке GROK (без реплик)
//   accountant   — ACCOUNTANT (спокойный мужчина): лысеющий, прямоугольные очки, рубашка с жилетом
//   accountant2  — ACCOUNTANT 2 (бодрая женщина): тёмное каре, горчичный жакет
//   staffer      — STAFFER (молодой мужчина): рыжеватая стрижка, зелёный свитер
//   staffer2     — STAFFER 2 (женщина): рыжевато-русые кудри, сиреневый свитер (не каре — каре у Даниэлы)
//   amazonBanker — AMAZON BANKER (зрелый мужчина): седина с пробором, серый костюм, оранжевый галстук (без логотипа)
//   googleBanker — GOOGLE BANKER (женщина): тёмный хвост, синий жакет
//   interviewer  — INTERVIEWER (женщина, безымянная, не узнаваема): тёмное каре, серый жакет
//   miner        — старатель (без реплик): шляпа с полями, клетчатая рубаха, усы
//   miner2       — второй старатель (без реплик): светлые волосы, соломенная шляпа, синяя рубаха, без усов
//   shovelMan    — человек в цилиндре, сдаёт лопаты (без реплик): цилиндр, жилет
import { HATS, jensen } from 'engine';
import { make, suit, tee, knit, shirtTie, polo, hairHat } from './chars_L2.js';

const path = (x, pts, w, col) => { x.beginPath(); x.moveTo(pts[0][0], pts[0][1]); for (const p of pts.slice(1)) p.length === 4 ? x.quadraticCurveTo(p[0], p[1], p[2], p[3]) : x.lineTo(p[0], p[1]); x.lineWidth = w; x.lineCap = 'round'; x.lineJoin = 'round'; x.strokeStyle = col; x.stroke(); };
const poly = (x, pts, fill, stroke, lw) => { x.beginPath(); x.moveTo(pts[0][0], pts[0][1]); for (const p of pts.slice(1)) p.length === 4 ? x.quadraticCurveTo(p[0], p[1], p[2], p[3]) : x.lineTo(p[0], p[1]); x.closePath(); if (fill) { x.fillStyle = fill; x.fill(); } if (stroke) { x.lineWidth = lw; x.strokeStyle = stroke; x.lineJoin = 'round'; x.stroke(); } };
const isBack = VW => !!VW && VW.view === 'back';
const offOf = (VW, p) => (VW && VW.view === 'threeQuarter' ? VW.facing * .3 * 126 : VW && VW.view === 'side' ? VW.facing * .5 * 126 : 0) + ((p && p.turn) || 0) * 126;
const cloth = fn => (x, B, S, VW) => { x.save(); x.translate(B.cx, B.cy); x.scale(B.rx / 104, 1); fn(x, S, VW); x.restore(); };

// ---------- головные уборы ----------
function guardCap(x, S, VW, p) { const ink = S.colors.ink, o = offOf(VW, p) * .5;   // форменная кепка: тулья, околыш, козырёк, кокарда
  poly(x, [[-134, -112], [-128, -196, 0, -208], [128, -196, 134, -112]], '#1e2a44', ink, S.lw);
  path(x, [[-132, -116], [132, -116]], 16, '#121a2c');
  if (!isBack(VW)) { poly(x, [[o - 118, -118], [o + 118, -118], [o + 92, -88], [o - 92, -88]], '#0c1220', ink, 5); poly(x, [[o - 18, -184], [o + 18, -184], [o + 14, -146], [o - 14, -146]], '#d8b84a', ink, 3); } }
function ballCap(x, S, VW, p) { const ink = S.colors.ink, o = offOf(VW, p) * .6;      // бейсболка тренера
  poly(x, [[-136, -96], [-130, -204, 0, -214], [130, -204, 136, -96]], '#2a2e3a', ink, S.lw);
  if (!isBack(VW)) { poly(x, [[o - 104, -100], [o + 104, -100], [o + 84, -66], [o - 84, -66]], '#1c1f28', ink, 5); x.fillStyle = '#e8e2d0'; x.font = '900 52px Bahnschrift, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('C', o, -150); } }
function brimHat(x, S, VW, p) { const ink = S.colors.ink, o = offOf(VW, p) * .3;    // шляпа старателя: высокая тулья, широкие поля
  poly(x, [[-110, -120], [-104, -230, -40, -244], [0, -226, 40, -244], [104, -230, 110, -120]], '#8a6a44', ink, S.lw);
  path(x, [[-108, -136], [108, -136]], 16, '#4a3420');
  x.beginPath(); x.ellipse(o * .3, -118, 196, 30, 0, 0, Math.PI * 2); x.fillStyle = '#7a5c38'; x.fill(); x.lineWidth = S.lw; x.strokeStyle = ink; x.stroke(); }
function strawHat(x, S, VW, p) { const ink = S.colors.ink;                            // соломенная шляпа второго старателя (другое лицо, ревью #141)
  poly(x, [[-104, -120], [-96, -200, 0, -212], [96, -200, 104, -120]], '#e0c070', ink, S.lw); path(x, [[-104, -134], [104, -134]], 14, '#a0402a');
  x.beginPath(); x.ellipse(0, -118, 176, 24, 0, 0, Math.PI * 2); x.fillStyle = '#d8b460'; x.fill(); x.lineWidth = S.lw; x.strokeStyle = ink; x.stroke(); }
function topHat(x, S, VW, p) { const ink = S.colors.ink;                              // цилиндр
  poly(x, [[-96, -120], [-104, -330], [104, -330], [96, -120]], '#18161c', ink, S.lw);
  path(x, [[-98, -150], [98, -150]], 22, '#7a1e24');
  x.beginPath(); x.ellipse(0, -120, 170, 26, 0, 0, Math.PI * 2); x.fillStyle = '#121014'; x.fill(); x.lineWidth = S.lw; x.strokeStyle = ink; x.stroke();
  path(x, [[-70, -300], [-60, -180]], 8, 'rgba(255,255,255,.18)'); }
function whiteStache(x, S, VW, p) { if (isBack(VW)) return; const o = offOf(VW, p);   // усы (человек в цилиндре)
  poly(x, [[o - 50, 44], [o - 10, 26, o, 34], [o + 10, 26, o + 50, 44], [o, 50, o - 50, 44]], '#3a2a1c', 'rgba(0,0,0,.4)', 2.5); }
function glassesRect(x, S, VW, p) { if (isBack(VW)) return; const ink = S.colors.ink, comp = VW ? (VW.view === 'side' ? .6 : .86) : 1, o = offOf(VW, p);
  const ecx = (S.face.eyes[0].x + S.face.eyes[1].x) / 2, E = S.face.eyes.map(e => [(e.x - ecx) * comp + ecx + o, e.y + 2]);
  for (const [ex, ey] of E) { x.beginPath(); x.roundRect(ex - 34, ey - 20, 68, 40, 8); x.fillStyle = 'rgba(175,205,225,.16)'; x.fill(); x.lineWidth = 6; x.strokeStyle = ink; x.stroke(); }
  path(x, [[E[0][0] + 34, E[0][1] - 4], [E[1][0] - 34, E[1][1] - 4]], 5, ink); }
const both = (...fns) => (x, S, VW, p) => fns.forEach(f => f && f(x, S, VW, p));

HATS.LBB_neighbor = hairHat({ style: 'bun', light: '#f2f2f2', mid: '#c8c8cc', dark: '#8a8a90', gloss: .4 });
HATS.LBB_neighbor2 = hairHat({ style: 'fringeBald', light: '#eeeeee', mid: '#bcbcbc', dark: '#808080' });
HATS.LBB_protest = hairHat({ style: 'curly', light: '#3a2a20', mid: '#1c140e', dark: '#0a0806', gloss: .1 });
HATS.LBB_suitLaw = hairHat({ style: 'part', light: '#2a2420', mid: '#141010', dark: '#060404' });
HATS.LBB_guard = (x, Hd, S, VW, p) => { hairHat({ style: 'part', light: '#3a3028', mid: '#1e1814', dark: '#0a0806' })(x, Hd, S, VW, p); guardCap(x, S, VW, p); };
HATS.LBB_usher = hairHat({ style: 'pony', light: '#e0884a', mid: '#b05a24', dark: '#5e2a0c', gloss: .3 });
HATS.LBB_player = hairHat({ style: 'messy', light: '#4a3a30', mid: '#241a14', dark: '#0e0a08' });
HATS.LBB_acct = hairHat({ style: 'fringeBald', light: '#7a6a5a', mid: '#4a3c30', dark: '#201810' }, glassesRect);
HATS.LBB_acct2 = hairHat({ style: 'bob', light: '#3a2c26', mid: '#1c1410', dark: '#080604', gloss: .35 });
HATS.LBB_staffer = hairHat({ style: 'messy', light: '#d08a50', mid: '#a05a28', dark: '#50280c', gloss: .2 });
HATS.LBB_staffer2 = hairHat({ style: 'curly', light: '#d8a050', mid: '#a86a28', dark: '#5a3410', gloss: .2 });   // кудри, рыжевато-русые: каре — только у Даниэлы (ревью #3)
HATS.LBB_amazon = hairHat({ style: 'part', light: '#d8d8d8', mid: '#a0a0a4', dark: '#606064', gloss: .45 });
HATS.LBB_google = hairHat({ style: 'bun', light: '#4a3020', mid: '#24160e', dark: '#0a0604', gloss: .3 });   // пучок (у хвоста за головой торчала прядь, ревью #94)
HATS.LBB_interv = hairHat({ style: 'bob', light: '#3a3036', mid: '#1c161a', dark: '#080608', gloss: .3 });
HATS.LBB_miner = (x, Hd, S, VW, p) => { hairHat({ style: 'messy', light: '#6a4a2a', mid: '#3e2a16', dark: '#1a1008' })(x, Hd, S, VW, p); brimHat(x, S, VW, p); };
HATS.LBB_miner2 = (x, Hd, S, VW, p) => { hairHat({ style: 'part', light: '#c8a060', mid: '#9a7438', dark: '#4a3414' })(x, Hd, S, VW, p); strawHat(x, S, VW, p); };
HATS.LBB_shovel = (x, Hd, S, VW, p) => { hairHat({ style: 'part', light: '#4a3a30', mid: '#241a14', dark: '#0e0a08' })(x, Hd, S, VW, p); topHat(x, S, VW, p); whiteStache(x, S, VW, p); };

// ---------- одежда ----------
const uniform = cloth((x, S, VW) => { const ink = S.colors.ink;   // форма охранника: рубашка с карманами, нашивка SECURITY, галстук
  if (isBack(VW)) { path(x, [[0, -150], [0, 160]], 3, 'rgba(0,0,0,.35)'); return; }
  poly(x, [[-30, -152], [-4, -152], [0, -124], [-24, -130]], '#2a3a5c', ink, 3); poly(x, [[30, -152], [4, -152], [0, -124], [24, -130]], '#2a3a5c', ink, 3);
  poly(x, [[-9, -124], [9, -124], [7, -50], [0, -42], [-7, -50]], '#0e1424', ink, 2.5);
  for (const sd of [-1, 1]) poly(x, [[sd * 30, -100], [sd * 76, -100], [sd * 76, -56], [sd * 30, -56]], null, 'rgba(0,0,0,.4)', 3);
  poly(x, [[46, -96], [74, -96], [74, -80], [46, -80]], '#d8b84a', null);
  path(x, [[-80, -60], [-90, 0, -80, 60]], 9, 'rgba(255,255,255,.12)'); });
const tracktop = cloth((x, S, VW) => { const ink = S.colors.ink;  // олимпийка с молнией и белыми полосами
  for (const sd of [-1, 1]) path(x, [[sd * 92, -130], [sd * 100, 150]], 9, '#f0ece4');
  if (isBack(VW)) return; path(x, [[0, -150], [0, 160]], 4, ink); path(x, [[-36, -150], [0, -128], [36, -150]], 8, '#f0ece4');
  path(x, [[-30, -110], [-6, -40]], 3, '#c8c4bc'); path(x, [[-16, -40], [-6, 20]], 3, '#c8c4bc'); });
const vest = (col, shirt = '#f4f2ee', tie = null) => cloth((x, S, VW) => { const ink = S.colors.ink;   // рубашка + жилет (бухгалтер, капельдинер, человек в цилиндре)
  if (isBack(VW)) { path(x, [[0, -150], [0, 160]], 3, 'rgba(0,0,0,.3)'); return; }
  poly(x, [[-40, -152], [40, -152], [36, 160], [-36, 160]], shirt, null);
  if (tie) poly(x, [[-9, -140], [9, -140], [8, -50], [0, -40], [-8, -50]], tie, ink, 2.5);
  poly(x, [[-40, -150], [-98, -120], [-100, 160], [-14, 160], [-10, -40]], col, ink, 4); poly(x, [[40, -150], [98, -120], [100, 160], [14, 160], [10, -40]], col, ink, 4);
  for (const py of [0, 50, 100]) { x.beginPath(); x.arc(-18, py, 6, 0, Math.PI * 2); x.fillStyle = '#d8c070'; x.fill(); } });
const jersey = (txt, col) => cloth((x, S, VW) => {                // майка с надписью (команда GROK)
  if (isBack(VW)) { x.fillStyle = '#f4f2ee'; x.font = '900 70px Bahnschrift, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('9', 0, 0); return; }
  path(x, [[-36, -150], [0, -124], [36, -150]], 8, 'rgba(0,0,0,.4)');
  x.fillStyle = '#f4f2ee'; x.font = '900 56px Bahnschrift, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(txt, 0, -50, 170); });
const plaidShirt = (a, b) => cloth((x, S, VW) => { for (let k = -120; k < 120; k += 40) { x.fillStyle = a; x.fillRect(k, -160, 14, 320); x.fillRect(-120, k, 240, 14); }
  if (isBack(VW)) return; poly(x, [[-30, -152], [-4, -152], [0, -124], [-24, -130]], b, S.colors.ink, 3); poly(x, [[30, -152], [4, -152], [0, -124], [24, -130]], b, S.colors.ink, 3);
  for (const py of [-80, -20, 40, 100]) { x.beginPath(); x.arc(0, py, 4.5, 0, Math.PI * 2); x.fillStyle = '#e8e0d0'; x.fill(); } });
const cardi = col => cloth((x, S, VW) => { const ink = S.colors.ink;   // кардиган поверх блузы
  if (isBack(VW)) return; poly(x, [[-40, -150], [40, -150], [34, 160], [-34, 160]], '#f2ece0', null); path(x, [[-30, -146], [0, -126, 30, -146]], 5, '#d8d0c0');
  poly(x, [[-40, -150], [-104, -120], [-104, 160], [-30, 160]], null, ink, 4); poly(x, [[40, -150], [104, -120], [104, 160], [30, 160]], null, ink, 4);
  for (const py of [-40, 20, 80]) { x.beginPath(); x.arc(36, py, 6, 0, Math.PI * 2); x.fillStyle = '#5a3a1a'; x.fill(); }
  for (let k = -100; k <= 100; k += 12) path(x, [[k, -110], [k, 150]], 1.4, 'rgba(0,0,0,.1)'); });

// ---------- герои ----------
export const jensenB = () => { const c = jensen(); c.spec.rig = { ...c.spec.rig, plantLegs: .02, armLayer: 'front' }; c.spec.hairFit = true; return c; };
export const neighbor = () => make('neighbor', 'LBB_neighbor', { hair: '#c8c8cc', brow: '#8a8a90', eye: 'dot', mouth: 'smile', body: ['#d8a84a', '#b0802a', '#6a4a14'], inside: cardi('#b0802a'), shoe: '#3a2a20' });
export const neighbor2 = () => make('neighbor2', 'LBB_neighbor2', { hair: '#bcbcbc', eye: 'dot', mouth: 'flat', body: ['#a8443a', '#7e2a24', '#401410'], inside: plaidShirt('rgba(30,20,20,.35)', '#7e2a24'), shoe: '#2a1c14' });
export const protester = () => make('protester', 'LBB_protest', { hair: '#1c140e', eye: 'dot', mouth: 'flat', body: ['#5e8a5a', '#3a6038', '#1a3018'], inside: tee('#3a6038'), shoe: '#2a2a2e' });
export const suitLawyer = () => make('suitLawyer', 'LBB_suitLaw', { hair: '#141010', eye: 'dot', mouth: 'flat', body: ['#4d5f8c', '#2a3658', '#141a2e'], inside: suit({ lapel: '#25304e', tie: '#c8a040', tieKnot: '#a08030' }) });
export const guard = () => make('guard', 'LBB_guard', { hair: '#1e1814', eye: 'lid', mouth: 'flat', body: ['#3a4a6e', '#22304e', '#0e1626'], inside: uniform, shoe: '#0c0c10' });
export const usher = () => make('usher', 'LBB_usher', { hair: '#b05a24', eye: 'dot', mouth: 'smile', body: ['#f4f2ee', '#d8d4cc', '#9a968e'], inside: vest('#7a1e2c', '#f4f2ee', '#1a1418'), shoe: '#1a1418' });
export const player = () => make('player', 'LBB_player', { hair: '#241a14', eye: 'dot', mouth: 'open', body: ['#3a3a44', '#1e1e26', '#0a0a10'], inside: jersey('GROK'), shoe: '#f0ece4' });
export const accountant = () => make('accountant', 'LBB_acct', { hair: '#4a3c30', eye: 'dot', mouth: 'flat', body: ['#f4f2ee', '#d8d4cc', '#9a968e'], inside: vest('#5a5e66', '#f4f2ee', '#2a3f6e'), shoe: '#2a1c14' });
export const accountant2 = () => make('accountant2', 'LBB_acct2', { hair: '#1c1410', eye: 'lid', mouth: 'smile', body: ['#d8a84a', '#b0802a', '#6a4a14'], inside: suit({ lapel: '#9a6a20', tie: null, shirt: '#f4f2ee' }), shoe: '#2a1c14' });
export const staffer = () => make('staffer', 'LBB_staffer', { hair: '#a05a28', eye: 'dot', mouth: 'smile', body: ['#5a8a6a', '#3a6a4a', '#1a3a24'], inside: knit('#3a6a4a') });
export const staffer2 = () => make('staffer2', 'LBB_staffer2', { hair: '#80381c', eye: 'lid', mouth: 'smile', body: ['#8a6ab8', '#644890', '#2e2048'], inside: knit('#644890'), shoe: '#1a1418' });
export const amazonBanker = () => make('amazonBanker', 'LBB_amazon', { hair: '#a0a0a4', eye: 'lid', mouth: 'flat', body: ['#7a7a82', '#55555c', '#2a2a30'], inside: suit({ lapel: '#46464e', tie: '#e08a2a', tieKnot: '#b86a18' }), moustache: true, stacheK: .7 });
export const googleBanker = () => make('googleBanker', 'LBB_google', { hair: '#24160e', eye: 'dot', mouth: 'smile', body: ['#4a7ac8', '#2a58a0', '#14305a'], inside: suit({ lapel: '#1e4a8a', tie: null, shirt: '#f4f2ee' }), shoe: '#1a1418' });
export const interviewer = () => make('interviewer', 'LBB_interv', { hair: '#1c161a', eye: 'lid', mouth: 'smile', body: ['#8a8c94', '#5e6068', '#2e3036'], inside: suit({ lapel: '#4e5058', tie: null, shirt: '#2a2a30' }), shoe: '#1a1418' });
export const miner = () => make('miner', 'LBB_miner', { hair: '#3e2a16', eye: 'dot', mouth: 'flat', body: ['#b0563a', '#8a3a24', '#4a1a0c'], inside: plaidShirt('rgba(30,10,4,.35)', '#8a3a24'), shoe: '#3a2414', moustache: true, stacheK: 1 });
export const miner2 = () => make('miner2', 'LBB_miner2', { hair: '#9a7438', eye: 'dot', mouth: 'smile', body: ['#4a7ab0', '#2a5a90', '#143058'], inside: plaidShirt('rgba(10,20,40,.35)', '#2a5a90'), shoe: '#3a2414' });   // второй старатель: светлый, без усов, синяя рубаха, соломенная шляпа
export const shovelMan = () => make('shovelMan', 'LBB_shovel', { hair: '#241a14', eye: 'lid', mouth: 'smirk', body: ['#f4f2ee', '#d8d4cc', '#9a968e'], inside: vest('#3a2a4a', '#f4f2ee', '#7a1e24'), shoe: '#1a1012' });
