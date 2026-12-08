// L006 film/props_L6x.js — реквизит, которого не хватало по шотлисту (2026-11-30). Правила те же, что в props_L6.js:
// fn(ctx, x, y, s, o) — (x, y) точка ОПОРЫ (середина низа), s — пикселей на единицу фигуры; cel 2–3 тона, контур #1a1210; брендов и логотипов нет.
// В кисть: готовые *Held() -> person({ heldR }) (точка хвата совмещена с кистью).
//   signSheet     №28  лист со знаком (свой знак: две скрещённые дуги-стрелки и монета; o.drawn 0..1 — росчерк)
//   pizzaBox      №30  коробка пиццы (o.open 0..1, o.slices — сколько кусков осталось)
//   clayPot       №33  кривой глиняный горшок (o.sag 0..1 — оседает)
//   wristWatch    №57, 187  наручные часы на запястье крупно (o.h, o.m — время; o.glint 0..1 — блик)
//   crystalBall, tellerHand  №37  шар гадалки и её рука над ним (лица нет)
//   trashBin      №82  мусорный бак с педалью (o.lid 0..1 — крышка открыта; o.laptop — торчит ноутбук)
//   pancakeMenu   №180 ламинированное меню с блинами (o.open — разворот)
//   lemonadeStand №135–136 лимонадный киоск (o.sign 'FREE' | 'play' | текст; o.coins — монет в банке)
//   house         №160 дом с бантом (o.bow 0..1)
//   armchair      №162 кресло (рисовать ДО сидящего; сиденье — точка (0, −150))
//   goal, soccerBall  №115 перекладина и мяч
//   envelope      №156, 166 конверт-иск (o.label: 'TV' | 'MUSIC' | 'PIPES' …; заголовок COMPLAINT)
//   partyGlass, lemonCup, micP, knitting, briefcase, houseKey — мелочь в руку
import { held } from './props_L6.js';
const INK = '#1a1210', TAU = Math.PI * 2;
const rr = (c, x, y, w, h, r, fill, lw = 5) => { c.beginPath(); c.roundRect(x, y, w, h, r); if (fill) { c.fillStyle = fill; c.fill(); } if (lw) { c.lineWidth = lw; c.strokeStyle = INK; c.stroke(); } };
const pg = (c, pts, fill, lw = 5) => { c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); if (fill) { c.fillStyle = fill; c.fill(); } if (lw) { c.lineJoin = 'round'; c.lineWidth = lw; c.strokeStyle = INK; c.stroke(); } };
const el = (c, x, y, rx, ry, fill, lw = 5, rot = 0) => { c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, TAU); if (fill) { c.fillStyle = fill; c.fill(); } if (lw) { c.lineWidth = lw; c.strokeStyle = INK; c.stroke(); } };
const ln = (c, pts, w, col = INK) => { c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.lineWidth = w; c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = col; c.stroke(); };
const sh = (c, rx, ry = 10, dx = 0) => { c.fillStyle = 'rgba(40,14,10,.34)'; c.beginPath(); c.ellipse(dx, 2, rx, ry, 0, 0, TAU); c.fill(); };
const P = fn => (ctx, x, y, s = 1, o = {}) => { ctx.save(); ctx.translate(x, y); ctx.scale(s * (o.f || 1), s); ctx.lineJoin = 'round'; ctx.lineCap = 'round'; fn(ctx, o); ctx.restore(); };
const def = raw => { const f = P(raw); f.raw = raw; return f; };
const txt = (c, s, x, y, font, col, align = 'center') => { c.font = font; c.textAlign = align; c.textBaseline = 'alphabetic'; c.fillStyle = col; c.fillText(s, x, y); };
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));

// лист со знаком: Чад рисует знак одним росчерком (o.drawn 0..1). Знак свой: монета и две дуги-стрелки навстречу («деньги туда-сюда»), не чей-то логотип
export const signSheet = def((c, o) => { const d = o.drawn ?? 1; if (!o.held) sh(c, 150, 9);
  pg(c, [[-140, -196], [140, -196], [140, 0], [-140, 0]], '#fbf4e2', 5); c.fillStyle = 'rgba(60,40,30,.12)'; c.fillRect(-136, -30, 272, 26);
  c.save(); c.beginPath(); c.rect(-140, -196, 280 * clamp(d * 1.05), 196); c.clip();
  el(c, 0, -104, 34, 34, '#e0b860', 6); ln(c, [[0, -122], [0, -86]], 6, '#7a5a14');
  for (const sd of [-1, 1]) { c.beginPath(); c.arc(0, -104, 66, sd > 0 ? -2.5 : .64, sd > 0 ? -.64 : 2.5); c.lineWidth = 11; c.strokeStyle = '#2b4f96'; c.stroke();
    const a = sd > 0 ? -.64 : 2.5, ax = Math.cos(a) * 66, ay = -104 + Math.sin(a) * 66; pg(c, [[ax - sd * 6, ay - 22], [ax + sd * 20, ay + 6], [ax - sd * 20, ay + 12]], '#2b4f96', 0); }
  c.restore(); });
// коробка пиццы: плоская, пиктограмма-кусок на крышке (без названий); open 0..1 — крышка откинута, видны куски
export const pizzaBox = def((c, o) => { const op = o.open ?? 0, n = o.slices ?? 2; sh(c, 170, 12);
  pg(c, [[-150, -30], [150, -30], [164, 0], [-164, 0]], '#c89a5c', 5); pg(c, [[-164, 0], [164, 0], [164, 18], [-164, 18]], '#a87a40', 4);
  if (op > .3) { el(c, 0, -15, 118, 11, '#e8dcc0', 3); for (let i = 0; i < n; i++) { c.save(); c.translate(-60 + i * 70, -15); pg(c, [[-34, 6], [34, 6], [0, -8]], '#e8c070', 3.5); el(c, -6, 2, 5, 3, '#8a2a1a', 0); el(c, 12, 3, 5, 3, '#8a2a1a', 0); c.restore(); }
    pg(c, [[-150, -30], [150, -30], [140, -30 - 150 * op], [-140, -30 - 150 * op]], '#dcb276', 5); ln(c, [[-110, -56], [110, -56]], 3, 'rgba(0,0,0,.2)'); return; }
  pg(c, [[-150, -30], [150, -30], [136, -58], [-136, -58]], '#dcb276', 5);
  pg(c, [[-36, -36], [36, -36], [0, -54]], '#c4472d', 3); for (const x of [-12, 10]) el(c, x, -41, 4, 2.5, '#f4ead2', 0); ln(c, [[-120, -44], [-60, -44]], 3, 'rgba(60,34,14,.5)'); ln(c, [[60, -44], [120, -44]], 3, 'rgba(60,34,14,.5)'); });
// кривой глиняный горшок: sag 0..1 — кренится и оседает
export const clayPot = def((c, o) => { const s = o.sag ?? 0; sh(c, 78, 10); c.rotate(.06 + s * .16); c.scale(1 + s * .16, 1 - s * .3);
  pg(c, [[-52, 0], [-70, -50], [-58, -104], [-30, -138], [-40, -160], [44, -152], [30, -130], [62, -92], [72, -44], [50, 0]], '#b5532e', 6);
  c.fillStyle = '#d0683a'; c.beginPath(); c.ellipse(-28, -70, 16, 44, .2, 0, TAU); c.fill(); el(c, 2, -156, 42, 10, '#7a321c', 5, .08);
  ln(c, [[-60, -104], [-20, -96], [30, -110], [60, -96]], 4, 'rgba(60,20,10,.45)'); ln(c, [[-66, -50], [0, -38], [70, -48]], 4, 'rgba(60,20,10,.45)');
  ln(c, [[38, -128], [50, -108], [40, -84]], 3.5, 'rgba(40,14,10,.7)'); });   // трещина
// наручные часы на запястье, крупно: (x, y) — центр циферблата; рука идёт слева направо (o.f −1 — зеркально). h, m — время; glint 0..1 — один блик
export const wristWatch = def((c, o) => { const h = o.h ?? 3, m = o.m ?? 0, gl = o.glint ?? 0;
  if (o.arm !== false) { ln(c, [[-330, 30], [250, 0]], 122, INK); ln(c, [[-330, 30], [250, 0]], 108, o.sleeve || '#62708a'); ln(c, [[60, 8], [210, 0]], 104, INK); ln(c, [[60, 8], [210, 0]], 90, '#f7f4ef'); ln(c, [[150, -56], [200, -74]], 40, INK); ln(c, [[150, -56], [200, -74]], 27, '#f7f4ef');
    rr(c, 30, -52, 44, 116, 8, '#4c5870', 5); }
  rr(c, -46, -64, 92, 128, 10, '#3a2a22', 5); for (const y of [-52, 40]) ln(c, [[-30, y], [30, y]], 3, 'rgba(255,255,255,.18)');
  el(c, 0, 0, 62, 62, '#c8ccd2', 6); el(c, 0, 0, 50, 50, '#fbf6ea', 4); rr(c, 60, -9, 14, 18, 3, '#c8ccd2', 3.5);
  for (let i = 0; i < 12; i++) { const a = i * TAU / 12; ln(c, [[Math.sin(a) * 40, -Math.cos(a) * 40], [Math.sin(a) * (i % 3 ? 45 : 47), -Math.cos(a) * (i % 3 ? 45 : 47)]], i % 3 ? 2.5 : 5); }
  const am = m / 60 * TAU, ah = (h % 12 + m / 60) / 12 * TAU; ln(c, [[0, 0], [Math.sin(ah) * 24, -Math.cos(ah) * 24]], 7); ln(c, [[0, 0], [Math.sin(am) * 36, -Math.cos(am) * 36]], 4.5); el(c, 0, 0, 5, 5, '#c4472d', 0);
  if (gl) { c.globalAlpha = gl; c.fillStyle = '#fff'; c.beginPath(); c.moveTo(-34, -30); c.lineTo(-18, -40); c.lineTo(6, 34); c.lineTo(-10, 40); c.closePath(); c.fill();
    for (const a of [0, 1, 2, 3]) ln(c, [[44, -44], [44 + Math.cos(a * TAU / 4) * 30, -44 + Math.sin(a * TAU / 4) * 30]], 5, '#fff'); c.globalAlpha = 1; } });
// шар гадалки на подставке (o.glow 0..1) и её рука над шаром (o.f — с какой стороны; рукав с браслетами, лица нет)
export const crystalBall = def((c, o) => { const g = o.glow ?? .7; sh(c, 96, 11); pg(c, [[-70, 0], [70, 0], [48, -34], [-48, -34]], '#5a3a2a', 5); el(c, 0, -34, 48, 10, '#8a5a34', 4.5);
  const gr = c.createRadialGradient(-22, -120, 8, 0, -100, 84); gr.addColorStop(0, '#f4ecff'); gr.addColorStop(.5, '#b8a0d8'); gr.addColorStop(1, '#5a3a7e'); el(c, 0, -100, 78, 78, gr, 6);
  c.globalAlpha = g; c.fillStyle = 'rgba(255,214,150,.5)'; c.beginPath(); c.ellipse(8, -92, 34, 22, .5, 0, TAU); c.fill(); c.globalAlpha = 1;
  ln(c, [[-52, -128], [-38, -150]], 7, 'rgba(255,255,255,.7)'); });
export const tellerHand = def((c, o) => { ln(c, [[-330, -110], [-150, -30], [-60, -10]], 92, INK); ln(c, [[-330, -110], [-150, -30], [-60, -10]], 78, '#8a3a6a');
  for (let i = 0; i < 5; i++) ln(c, [[-300 + i * 44, -64 + i * 22], [-290 + i * 44, -36 + i * 22]], 4, '#e0b860');   // бахрома рукава
  for (const x of [-92, -72]) { ln(c, [[x, -52], [x + 12, 22]], 11, INK); ln(c, [[x, -52], [x + 12, 22]], 5.5, '#e0b860'); }
  rr(c, -60, -34, 82, 56, 24, '#f7f4ef', 5); for (const [dx, dy, l] of [[14, -30, 40], [20, -14, 52], [20, 4, 50], [12, 20, 36]]) { ln(c, [[dx, dy], [dx + l, dy + 6]], 19, INK); ln(c, [[dx, dy], [dx + l, dy + 6]], 11, '#f7f4ef'); } });
// мусорный бак с педалью: lid 0..1 — крышка откинута; laptop — из бака торчит ноутбук
export const trashBin = def((c, o) => { const lid = o.lid ?? 0; sh(c, 92, 12);
  if (o.laptop) { c.save(); c.translate(10, -226); c.rotate(-.3); rr(c, -78, -80, 156, 100, 8, '#b8bcc4', 5); rr(c, -64, -68, 128, 60, 4, '#8a8e96', 3); c.restore(); }
  pg(c, [[-74, -226], [74, -226], [62, 0], [-62, 0]], '#8e9aa2', 6); c.fillStyle = '#aab6be'; c.fillRect(-58, -214, 20, 204); for (const y of [-160, -90]) ln(c, [[-70 + (y + 226) * .05, y], [70 - (y + 226) * .05, y]], 3.5, 'rgba(0,0,0,.3)');
  rr(c, -30, -10, 60, 16, 5, '#3a3436', 4);
  c.save(); c.translate(-80, -230); c.rotate(-lid * 1.25); rr(c, 0, -22, 160, 24, 10, '#6e7a82', 5); rr(c, 60, -34, 40, 14, 6, '#3a3436', 4); c.restore(); });
// ламинированное меню: open — разворот (две страницы), иначе обложка; блины — стопка с маслом и сиропом
const pancakes = (c, x, y, k) => { c.save(); c.translate(x, y); c.scale(k, k); el(c, 0, 22, 70, 14, '#f6f1e4', 4); for (let i = 0; i < 4; i++) { el(c, (i % 2) * 4 - 2, 10 - i * 13, 54, 13, i === 3 ? '#e8b060' : '#d89a48', 4); }
  c.fillStyle = '#a85a1c'; c.beginPath(); c.ellipse(0, -30, 44, 9, 0, 0, TAU); c.fill(); for (const [dx, l] of [[-36, 26], [22, 34], [42, 18]]) ln(c, [[dx, -28], [dx, -28 + l]], 9, '#a85a1c'); rr(c, -13, -44, 26, 14, 3, '#ffe9a0', 3); c.restore(); };
export const pancakeMenu = def((c, o) => { if (!o.held) sh(c, o.open ? 250 : 130, 10);
  if (!o.open) { rr(c, -120, -330, 240, 330, 14, '#b03c24', 6); rr(c, -102, -312, 204, 294, 8, '#f4ead2', 3.5); txt(c, 'MENU', 0, -256, 'bold 44px Georgia, serif', '#7a2414'); pancakes(c, 0, -150, 1.25); txt(c, 'BREAKFAST · ALL DAY', 0, -44, 'bold 15px Verdana, Arial', '#7a2414');
    ln(c, [[-96, -322], [-96, -30]], 6, 'rgba(255,255,255,.3)'); return; }
  rr(c, -240, -330, 480, 330, 14, '#b03c24', 6); for (const sd of [-1, 1]) rr(c, sd > 0 ? 8 : -228, -316, 220, 302, 8, '#fbf4e2', 3.5); ln(c, [[0, -328], [0, -2]], 5);
  txt(c, 'PANCAKES', -118, -274, 'bold 30px Georgia, serif', '#7a2414'); pancakes(c, -118, -170, 1.7); c.fillStyle = 'rgba(60,40,30,.45)'; for (let i = 0; i < 3; i++) c.fillRect(-196, -84 + i * 22, 156 - i * 30, 7);
  txt(c, 'ALL NIGHT', 118, -274, 'bold 30px Georgia, serif', '#7a2414'); for (let i = 0; i < 6; i++) { c.fillStyle = 'rgba(60,40,30,.45)'; c.fillRect(30, -236 + i * 36, 120 - (i * 37) % 50, 8); c.fillStyle = 'rgba(176,60,36,.6)'; c.fillRect(176, -236 + i * 36, 32, 8); }
  ln(c, [[-216, -306], [-216, -30]], 6, 'rgba(255,255,255,.45)'); ln(c, [[20, -306], [20, -30]], 6, 'rgba(255,255,255,.45)'); });
// лимонадный киоск: стойка, навес-вывеска, кувшин, стаканы, банка для монет. sign: 'FREE' | 'play' (значок плеера) | текст; coins — монет в банке
export const lemonadeStand = def((c, o) => { const sign = o.sign ?? 'FREE', coins = o.coins ?? 1; sh(c, 300, 16);
  for (const sd of [-1, 1]) { ln(c, [[sd * 250, -230], [sd * 250, -620]], 22); ln(c, [[sd * 250, -230], [sd * 250, -620]], 12, '#c8763a'); }
  pg(c, [[-290, -620], [290, -620], [290, -500], [-290, -500]], '#f4ead2', 7); for (let i = 0; i < 7; i++) pg(c, [[-290 + i * 83, -500], [-290 + (i + 1) * 83, -500], [-290 + (i + .5) * 83, -462]], i % 2 ? '#e0b860' : '#f4ead2', 5);
  if (sign === 'play') { el(c, 0, -560, 46, 46, '#3a2228', 6); pg(c, [[-14, -584], [-14, -536], [26, -560]], '#ffc66e', 0); }   // свой знак: тёмный круг с янтарным треугольником (не красная плашка)
  else { c.font = 'bold 84px Verdana, Arial'; const w = c.measureText(sign).width, k = Math.min(1, 520 / w); c.save(); c.translate(0, -530); c.scale(k, 1); txt(c, sign, 0, 0, 'bold 84px Verdana, Arial', '#c4472d'); c.restore(); }
  pg(c, [[-280, -230], [280, -230], [280, 0], [-280, 0]], '#e0b860', 7); for (let i = 0; i < 6; i++) { c.fillStyle = i % 2 ? '#f4d98a' : '#d8a84a'; c.fillRect(-276 + i * 92, -226, 92, 222); } c.lineWidth = 7; c.strokeStyle = INK; c.strokeRect(-280, -230, 560, 230);
  rr(c, -300, -258, 600, 34, 8, '#c8763a', 6);
  txt(c, 'LEMONADE', 0, -96, 'bold 62px Verdana, Arial', '#7a3a1c');
  // на стойке: кувшин, два стакана, банка для монет (справа — к ней тянется кисть продавца)
  c.save(); c.translate(-170, -258); pg(c, [[-44, 0], [44, 0], [52, -120], [-52, -120]], 'rgba(244,234,210,.85)', 5); pg(c, [[-42, -6], [42, -6], [48, -92], [-48, -92]], '#f0d060', 0); ln(c, [[52, -100], [84, -86], [80, -40], [50, -30]], 9);
  el(c, -14, -60, 15, 15, '#f8e890', 3); c.restore();
  for (const x of [-70, -10]) { c.save(); c.translate(x, -258); pg(c, [[-20, 0], [20, 0], [24, -58], [-24, -58]], '#f4ead2', 4.5); c.fillStyle = '#f0d060'; c.fillRect(-19, -50, 38, 10); c.restore(); }
  c.save(); c.translate(180, -258); rr(c, -40, -96, 80, 96, 12, 'rgba(210,232,236,.75)', 5); rr(c, -44, -108, 88, 16, 5, '#8a8e96', 4); c.fillStyle = INK; c.fillRect(-18, -104, 36, 5);
  for (let i = 0; i < Math.min(coins, 8); i++) el(c, -20 + (i % 3) * 20, -10 - Math.floor(i / 3) * 12, 13, 5, '#e0b860', 2.5); c.restore(); });
// дом с бантом: bow 0..1 — бант завязан
export const house = def((c, o) => { const b = o.bow ?? 1; sh(c, 330, 18);
  pg(c, [[-280, -330], [280, -330], [280, 0], [-280, 0]], '#f1d6a8', 7); c.fillStyle = '#e2c08a'; c.fillRect(-276, -60, 552, 56);
  pg(c, [[-330, -320], [0, -560], [330, -320]], '#b5532e', 7); pg(c, [[150, -470], [150, -560], [210, -560], [210, -426]], '#9a4a34', 6);
  rr(c, -56, -200, 112, 200, 6, '#8a4a24', 6); el(c, 30, -100, 8, 8, '#e0b860', 3);
  for (const x of [-200, 120]) { rr(c, x, -250, 100, 110, 4, '#ffe6a8', 6); ln(c, [[x + 50, -250], [x + 50, -140]], 4); ln(c, [[x, -195], [x + 100, -195]], 4); }
  if (b > 0) { c.globalAlpha = clamp(b * 2); c.fillStyle = '#c4472d'; c.fillRect(-282, -180, 564, 44); c.fillRect(-22, -540, 44, 540); c.strokeStyle = INK; c.lineWidth = 4; c.strokeRect(-282, -180, 564, 44);
    c.save(); c.translate(0, -550); c.scale(clamp(b), clamp(b)); for (const sd of [-1, 1]) { pg(c, [[0, 0], [sd * 120, -70], [sd * 130, 40]], '#d8482c', 6); pg(c, [[0, 0], [sd * 50, 110], [sd * 90, 90]], '#c4472d', 6); } el(c, 0, 0, 30, 26, '#c4472d', 6); c.restore(); c.globalAlpha = 1; } });
// кресло: рисуется ДО сидящего (он сидит в точке (0, −150)); подлокотники — отдельным проходом o.front (после героя)
export const armchair = def((c, o) => { const A = '#8a5a44', B = '#a8745a', D = '#5e3a2c';
  if (o.front) { for (const sd of [-1, 1]) rr(c, sd > 0 ? 118 : -178, -250, 60, 250, 22, B, 6); return; }
  sh(c, 220, 16); rr(c, -150, -520, 300, 400, 60, A, 7); for (const x of [-60, 60]) el(c, x, -380, 9, 9, D, 3); rr(c, -160, -170, 320, 150, 24, B, 7); rr(c, -150, -30, 300, 30, 8, D, 5);
  for (const sd of [-1, 1]) rr(c, sd > 0 ? 118 : -178, -250, 60, 250, 22, B, 6); });
// ворота (перекладина крупно) и мяч: мяч без фирменного рисунка — простые пятиугольники
export const goal = def((c, o) => { const w = o.w ?? 900, h = o.h ?? 420; c.strokeStyle = 'rgba(244,234,210,.35)'; c.lineWidth = 3; for (let x = -w / 2 + 40; x < w / 2; x += 40) { c.beginPath(); c.moveTo(x, -h); c.lineTo(x, 0); c.stroke(); } for (let y = -h + 40; y < 0; y += 40) { c.beginPath(); c.moveTo(-w / 2, y); c.lineTo(w / 2, y); c.stroke(); }
  ln(c, [[-w / 2, 0], [-w / 2, -h], [w / 2, -h], [w / 2, 0]], 30); ln(c, [[-w / 2, 0], [-w / 2, -h], [w / 2, -h], [w / 2, 0]], 18, '#fbf6ea'); });
export const soccerBall = def((c, o) => { const r = 44, a0 = o.spin ?? 0; if (!o.held && !o.air) sh(c, 46, 8); c.translate(0, -r); el(c, 0, 0, r, r, '#fbf6ea', 5); c.save(); c.beginPath(); c.arc(0, 0, r - 2, 0, TAU); c.clip(); c.rotate(a0);
  const pent = (x, y, k) => { c.beginPath(); for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + i * TAU / 5; c[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * k, y + Math.sin(a) * k); } c.closePath(); c.fillStyle = '#2a2228'; c.fill(); };
  pent(0, 0, 15); for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + i * TAU / 5; pent(Math.cos(a) * 40, Math.sin(a) * 40, 14); ln(c, [[Math.cos(a) * 15, Math.sin(a) * 15], [Math.cos(a) * 28, Math.sin(a) * 28]], 2.5, '#2a2228'); } c.restore(); });
// конверт-иск: заголовок COMPLAINT и ярлык истца (TV / MUSIC / PIPES); o.open — пустой раскрытый
export const envelope = def((c, o) => { const lab = o.label || ''; if (!o.held && !o.air) sh(c, 130, 8);
  rr(c, -124, -160, 248, 160, 6, '#e8d8b0', 5); if (o.open) { pg(c, [[-124, -160], [0, -250], [124, -160]], '#d8c498', 5); pg(c, [[-124, -160], [0, -90], [124, -160]], '#c8b488', 4); return; }
  pg(c, [[-124, -160], [0, -78], [124, -160]], '#d8c498', 4.5); rr(c, -92, -70, 184, 30, 4, '#b03c24', 3.5); txt(c, 'COMPLAINT', 0, -47, 'bold 22px Verdana, Arial', '#fff');
  if (lab) { rr(c, -56, -34, 112, 26, 4, '#fbf4e2', 3); txt(c, lab, 0, -14, 'bold 19px Verdana, Arial', '#2a1408'); } });
// мелочь в руку
export const partyGlass = def((c, o) => { if (!o.held) sh(c, 22, 5); pg(c, [[-18, -64], [18, -64], [14, 0], [-14, 0]], 'rgba(244,234,210,.8)', 4); c.fillStyle = o.col || '#e0a04a'; c.beginPath(); c.moveTo(-16, -44); c.lineTo(16, -44); c.lineTo(13, -3); c.lineTo(-13, -3); c.closePath(); c.fill(); c.fillStyle = 'rgba(255,255,255,.5)'; c.fillRect(-11, -58, 4, 44); });
export const lemonCupP = def((c, o) => { if (!o.held) sh(c, 22, 5); pg(c, [[-20, -58], [20, -58], [15, 0], [-15, 0]], '#f4ead2', 4.5); c.fillStyle = '#f0d060'; c.fillRect(-18, -52, 36, 9); ln(c, [[6, -58], [16, -96]], 5, '#c4472d'); });
export const micP = def((c, o) => { ln(c, [[0, 0], [0, -64]], 17); ln(c, [[0, 0], [0, -64]], 9, '#3a3436'); el(c, 0, -80, 22, 24, '#8a8e96', 5); ln(c, [[-14, -86], [14, -86]], 2.5, 'rgba(0,0,0,.4)'); ln(c, [[-16, -74], [16, -74]], 2.5, 'rgba(0,0,0,.4)'); });
export const knittingP = def((c, o) => { el(c, 0, -34, 44, 40, '#c4472d', 5); for (const a of [-.5, .2, .9]) { c.beginPath(); c.ellipse(0, -34, 40, 16, a, 0, TAU); c.lineWidth = 3; c.strokeStyle = 'rgba(60,10,6,.45)'; c.stroke(); }
  ln(c, [[-70, -110], [30, -10]], 9); ln(c, [[-70, -110], [30, -10]], 4, '#e8e2d8'); ln(c, [[70, -110], [-30, -10]], 9); ln(c, [[70, -110], [-30, -10]], 4, '#e8e2d8');
  pg(c, [[-40, 0], [40, 0], [50, 90], [-50, 90]], '#d8704c', 5); for (let y = 16; y < 90; y += 18) ln(c, [[-42 - y * .1, y], [42 + y * .1, y]], 3, 'rgba(60,10,6,.35)'); });
export const briefcase = def((c, o) => { if (!o.held) sh(c, 96, 9); ln(c, [[-28, -150], [-28, -176], [28, -176], [28, -150]], 12); ln(c, [[-28, -150], [-28, -176], [28, -176], [28, -150]], 5, '#3a2a22'); rr(c, -92, -150, 184, 150, 12, o.col || '#5e3a2c', 6);
  c.fillStyle = 'rgba(255,255,255,.1)'; c.fillRect(-86, -144, 172, 22); for (const x of [-52, 52]) rr(c, x - 12, -112, 24, 30, 4, '#e0b860', 3.5); ln(c, [[-92, -98], [92, -98]], 3, 'rgba(0,0,0,.35)'); });
export const houseKey = def((c, o) => { el(c, 0, -20, 20, 20, '#e0b860', 5); el(c, 0, -20, 7, 7, '#7a5a14', 0); ln(c, [[0, 0], [0, 74]], 12); ln(c, [[0, 0], [0, 74]], 5.5, '#e0b860'); for (const y of [48, 66]) { ln(c, [[0, y], [18, y]], 10); ln(c, [[0, y], [18, y]], 4.5, '#e0b860'); } pg(c, [[-22, -52], [0, -70], [22, -52], [10, -44], [-10, -44]], '#c4472d', 3.5); });

export const knittingHeld = () => held(knittingP, {}, [0, -30]);
export const briefcaseHeld = (o = {}) => held(briefcase, o, [0, -176]);     // несёт за ручку: портфель висит под кистью
export const soccerBallHeld = () => held(soccerBall, {}, [0, -88]);         // мяч под ладонью (прижат к боку)
export const micHeld = () => held(micP, {}, [0, -30]);
export const keyHeld = () => held(houseKey, {}, [0, -20]);
export const lemonCupHeld = () => held(lemonCupP, {}, [0, -28]);
export const partyGlassHeld = (o = {}) => held(partyGlass, o, [0, -30]);
export const signSheetHeld = (o = {}) => held(signSheet, o, [-120, -20]);
export const menuHeld = (o = {}) => held(pancakeMenu, o, [-100, -40]);
export const envelopeHeld = (o = {}) => held(envelope, o, [-100, -20]);
export const pizzaBoxHeld = (o = {}) => held(pizzaBox, o, [0, 14]);

// лист extra_props: [подпись, функция, параметры, масштаб, сдвиг по y (ед. листа)]
export const PROPS_X = [
  ['лист со знаком (№28)', signSheet, {}, 1.5], ['коробка пиццы (№30)', pizzaBox, {}, 1.3], ['коробка открыта', pizzaBox, { open: 1 }, 1.3], ['глиняный горшок (№33)', clayPot, {}, 1.5], ['горшок осел', clayPot, { sag: 1 }, 1.5],
  ['часы на запястье, блик (№57)', wristWatch, { h: 3, m: 0, glint: 1 }, .78, -150], ['шар и рука гадалки (№37)', crystalBall, { hand: true }, 1], ['мусорный бак (№82)', trashBin, {}, 1.1], ['бак: ноутбук летит', trashBin, { lid: 1, laptop: true }, 1.1], ['меню с блинами (№180)', pancakeMenu, {}, .8],
  ['меню, разворот', pancakeMenu, { open: true }, .8], ['лимонадный киоск (№135)', lemonadeStand, { coins: 3 }, .44], ['киоск: вывеска-плеер (№136)', lemonadeStand, { sign: 'play', coins: 7 }, .44], ['дом с бантом (№160)', house, {}, .46], ['кресло (№162)', armchair, {}, .5],
  ['ворота и мяч (№115)', goal, { w: 440, h: 220, ball: true }, .9], ['конверты-иски (№156, 166)', envelope, { label: 'TV', trio: true }, .8], ['портфель юриста (№141)', briefcase, {}, 1.3], ['бокал, стакан лимонада, микрофон', partyGlass, { set: true }, 2], ['вязание, ключ от дома', knittingP, { set2: true }, 1.4, -120],
];
