// L007 film/props_L7.js — реквизит сцены 1 (облик «Gilded 1869»), кодом, в палитре README style-test. Все функции рисуют в координатах экрана:
// (x, y) — опорная точка (центр низа / центр), s — масштаб (1 = размер, под который подобраны числа), t — время для живых деталей.
//   ledger(ctx, x, y, s, o)        гроссбух разворотом: линовка, красные поля, готовые строки-каракули; o.text — строка, которую выводит перо,
//                                  o.u 0..1 — сколько строки уже написано (перо стоит у конца), o.pen false — без пера, o.lines — строк выше
//   telegraphKey(ctx, x, y, s, o)  телеграфный ключ на латунной базе (деревянное основание, рычаг, кнопка); o.press 0..1 — нажатие
//   tape(ctx, x, y, s, o)          бумажная лента: o.text — текст, o.u 0..1 — сколько ленты выползло (справа налево), o.len — длина
//   envelope(ctx, x, y, s, o)      конверт с сургучной печатью: o.seal 0..1 (0 — нет, .5 — капля, 1 — оттиск), o.flap 0..1 (1 — клапан закрыт), o.rot
//   greenbacks(ctx, x, y, s, o)    пачка гринбеков: зелёная рамка-гильош, овал без портрета, бандероль; o.n — листов в торце, o.fan 0..1 — верхние веером
//   pointCounter(ctx, x, y, w, h, o) латунная плашка под табло: o.text ('+$15,000 per point'), o.glow 0..1
//   dateTitle(ctx, t, o)           плашка-титр даты в нижней трети: o.text, o.at (появление), o.out (уход)
//   chapterTitle(ctx, t, o)        титр главы по центру: o.num ('I.'), o.name ('THE MARK'), o.at
// Шрифт табло — bold Georgia (как priceBoard в engine/templates/gilded.js); почерк — Segoe Script (есть в Windows-Chrome рендера), запасной — курсив Georgia.
const TAU = Math.PI * 2;
export const PROP = { ink: '#1a1210', brass: '#c8a050', brassHi: '#f0d488', brassLo: '#7a5a26', wood: '#6a2a1c', woodHi: '#8a4a2c', woodLo: '#3a140c',
  paper: '#efe2c2', paperLo: '#d8c39a', sepia: '#3a2614', chalk: '#f4e6c0', slate: '#1e2a24', green: '#4a6a4a', greenLo: '#2e4a34', wax: '#8a1c24' };
export const BOARD_FONT = (px, w = 'bold') => `${w} ${Math.round(px)}px Georgia, "Times New Roman", serif`;
export const HAND_FONT = px => `${Math.round(px)}px "Segoe Script", "Brush Script MT", "Lucida Handwriting", italic Georgia, cursive`;
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), ease = u => .5 - .5 * Math.cos(Math.PI * clamp(u));
const brassG = (ctx, x0, y0, x1, y1) => { const g = ctx.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, '#fff0b0'); g.addColorStop(.3, PROP.brassHi); g.addColorStop(.65, PROP.brass); g.addColorStop(1, PROP.brassLo); return g; };
const stroke = (ctx, w = 5, c = PROP.ink) => { ctx.lineWidth = w; ctx.strokeStyle = c; ctx.lineJoin = 'round'; ctx.stroke(); };
const rr = (ctx, x, y, w, h, r) => { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); };

// ---------- гроссбух ----------
export function ledger(ctx, x, y, s = 1, o = {}) { const { text = 'Gen. H. Porter — $500,000', u = 1, pen = true, lines = 4 } = o;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  ctx.fillStyle = 'rgba(30,12,6,.4)'; ctx.beginPath(); ctx.ellipse(10, 20, 720, 40, 0, 0, TAU); ctx.fill();
  rr(ctx, -700, -480, 1400, 500, 16); ctx.fillStyle = '#4a1c14'; ctx.fill(); stroke(ctx, 7);                         // переплёт (кожа)
  for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(0, -470); ctx.quadraticCurveTo(sd * 340, -490, sd * 670, -462); ctx.lineTo(sd * 670, -8); ctx.quadraticCurveTo(sd * 340, -24, 0, 4); ctx.closePath();
    const g = ctx.createLinearGradient(0, 0, sd * 670, 0); g.addColorStop(0, PROP.paperLo); g.addColorStop(.12, PROP.paper); g.addColorStop(1, '#e6d6b0'); ctx.fillStyle = g; ctx.fill(); stroke(ctx, 5);
    ctx.save(); ctx.clip();
    for (let k = 0; k < 15; k++) { const ly = -400 + k * 27; ctx.beginPath(); ctx.moveTo(sd * 30, ly); ctx.lineTo(sd * 660, ly + 6); ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(80,110,140,.35)'; ctx.stroke(); }
    for (const cx of [90, 520, 580]) { ctx.beginPath(); ctx.moveTo(sd * cx, -440); ctx.lineTo(sd * cx, -20); ctx.lineWidth = 2.5; ctx.strokeStyle = 'rgba(150,40,30,.45)'; ctx.stroke(); }
    ctx.restore(); }
  ctx.beginPath(); ctx.moveTo(0, -470); ctx.lineTo(0, 4); ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(60,30,10,.5)'; ctx.stroke();
  // прежние строки — каракули чернилами (не читаются), на правой странице; пишущаяся строка — следующая
  ctx.strokeStyle = 'rgba(40,24,16,.62)'; ctx.lineWidth = 3.5;
  for (let k = 0; k < lines; k++) { const ly = -373 + k * 54, L = 300 + ((k * 73) % 140); ctx.beginPath(); ctx.moveTo(130, ly);
    for (let i = 0; i <= 40; i++) { const xx = 130 + L * i / 40; ctx.lineTo(xx, ly - 6 - Math.abs(Math.sin(i * 1.7 + k)) * 12 + (i % 5 === 0 ? 4 : 0)); } ctx.stroke();
    ctx.beginPath(); ctx.moveTo(540, ly); for (let i = 0; i <= 8; i++) ctx.lineTo(540 + i * 12, ly - 4 - Math.abs(Math.sin(i * 2.3 + k)) * 12); ctx.stroke(); }
  const ly = -373 + lines * 54;
  ctx.font = HAND_FONT(40); ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'left'; ctx.fillStyle = '#2a1a10';
  const full = ctx.measureText(text).width, k = Math.min(1, 440 / full); ctx.save(); ctx.translate(120, ly); ctx.scale(k, 1);
  ctx.beginPath(); ctx.rect(-10, -60, full * clamp(u) + 10, 90); ctx.clip(); ctx.fillText(text, 0, 0); ctx.restore();
  ctx.restore();
  return [x + (120 + full * k * clamp(u)) * s, y + ly * s];   // где кончик пера (экран)
}
// перо отдельно (кончик в P): для крупного плана гроссбуха, где кисти нет
export function penAt(ctx, P, s = 1, t = 0) { ctx.save(); ctx.translate(P[0], P[1] + Math.sin(t * 22) * 2 * s); ctx.scale(s, s); ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(60, -120, 170, -330); ctx.quadraticCurveTo(110, -150, 22, 4); ctx.closePath(); ctx.fillStyle = '#f2ebdc'; ctx.fill(); stroke(ctx, 4);
  ctx.beginPath(); ctx.moveTo(6, -4); ctx.lineTo(150, -300); ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(60,40,30,.5)'; ctx.stroke();
  for (let i = 0; i < 9; i++) { const a = 40 + i * 28; ctx.beginPath(); ctx.moveTo(a * .52, -a); ctx.lineTo(a * .52 + 24, -a - 6); ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(120,100,80,.4)'; ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-4, 14); ctx.lineWidth = 5; ctx.strokeStyle = PROP.ink; ctx.stroke(); ctx.restore(); }

// ---------- телеграфный ключ + лента ----------
export function telegraphKey(ctx, x, y, s = 1, o = {}) { const p = clamp(o.press || 0);
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  ctx.fillStyle = 'rgba(30,12,6,.45)'; ctx.beginPath(); ctx.ellipse(0, 10, 380, 30, 0, 0, TAU); ctx.fill();
  rr(ctx, -360, -60, 720, 70, 14); const wg = ctx.createLinearGradient(0, -60, 0, 10); wg.addColorStop(0, PROP.woodHi); wg.addColorStop(1, PROP.woodLo); ctx.fillStyle = wg; ctx.fill(); stroke(ctx, 6);   // основание
  rr(ctx, -300, -96, 560, 40, 10); ctx.fillStyle = brassG(ctx, 0, -96, 0, -56); ctx.fill(); stroke(ctx, 5);                     // латунная база
  for (const bx of [-270, 230]) { ctx.beginPath(); ctx.arc(bx, -76, 11, 0, TAU); ctx.fillStyle = PROP.brassHi; ctx.fill(); stroke(ctx, 3); }
  // стойка-шарнир справа, контакт слева
  rr(ctx, 120, -170, 50, 80, 6); ctx.fillStyle = brassG(ctx, 120, 0, 170, 0); ctx.fill(); stroke(ctx, 5);
  ctx.beginPath(); ctx.arc(145, -146, 14, 0, TAU); ctx.fillStyle = PROP.brassLo; ctx.fill(); stroke(ctx, 3);
  rr(ctx, -190, -118, 40, 24, 4); ctx.fillStyle = PROP.brassLo; ctx.fill(); stroke(ctx, 4);
  // рычаг: поворачивается вокруг шарнира, кнопка слева опускается на p
  ctx.save(); ctx.translate(145, -146); ctx.rotate(-.12 + .1 * p);
  rr(ctx, -360, -14, 400, 28, 12); ctx.fillStyle = brassG(ctx, 0, -14, 0, 14); ctx.fill(); stroke(ctx, 5);
  ctx.beginPath(); ctx.moveTo(-340, 14); ctx.lineTo(-340, 34); ctx.lineWidth = 10; ctx.strokeStyle = PROP.brassLo; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(30, -16); ctx.lineTo(30, -40); ctx.lineWidth = 7; ctx.strokeStyle = PROP.ink; ctx.stroke();                       // регулировочный винт
  ctx.beginPath(); ctx.ellipse(-300, -34, 62, 22, 0, 0, TAU); ctx.fillStyle = '#1e1614'; ctx.fill(); stroke(ctx, 5);                          // кнопка (эбонит)
  rr(ctx, -340, -34, 80, 26, 6); ctx.fillStyle = '#1e1614'; ctx.fill(); stroke(ctx, 4);
  ctx.beginPath(); ctx.ellipse(-300, -36, 62, 20, 0, 0, TAU); ctx.fillStyle = '#2e2420'; ctx.fill(); stroke(ctx, 5);
  ctx.beginPath(); ctx.ellipse(-318, -42, 24, 6, 0, 0, TAU); ctx.fillStyle = 'rgba(255,230,190,.3)'; ctx.fill();
  ctx.beginPath(); ctx.moveTo(-250, -8); ctx.lineTo(0, -8); ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(255,250,220,.6)'; ctx.stroke();
  ctx.restore();
  if (p > .6) { ctx.beginPath(); ctx.arc(-170, -118, 10 + 8 * p, 0, TAU); ctx.fillStyle = `rgba(255,240,180,${.5 * p})`; ctx.fill(); }   // искра контакта
  ctx.restore();
  return [x - 300 * s, y - (146 + 40 - 30 * p) * s];   // точка для кисти — верх кнопки
}
export function tape(ctx, x, y, s = 1, o = {}) { const { text = '$4,000,000', u = 1, len = 900 } = o, L = len * clamp(u);
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(0, -30); for (let i = 0; i <= 20; i++) { const xx = -L * i / 20; ctx.lineTo(xx, -30 + Math.sin(i * .7) * 6 * (i / 20)); }
  for (let i = 20; i >= 0; i--) { const xx = -L * i / 20; ctx.lineTo(xx, 30 + Math.sin(i * .7) * 6 * (i / 20)); } ctx.closePath();
  const g = ctx.createLinearGradient(0, -30, 0, 30); g.addColorStop(0, PROP.paper); g.addColorStop(1, PROP.paperLo); ctx.fillStyle = g; ctx.fill(); stroke(ctx, 4);
  ctx.save(); ctx.clip(); ctx.font = BOARD_FONT(38); const tw = ctx.measureText(text).width;
  ctx.fillStyle = PROP.sepia; for (let i = 0; i < 60; i++) { const xx = -L + 50 + tw + i * 24; if (xx > -40) break; ctx.beginPath(); ctx.roundRect(xx, -18, (i * 7) % 3 === 0 ? 16 : 6, 6, 3); ctx.fill(); }   // точки-тире морзе: в полосе y −18…−12 (волна края до −24 их не режет), едут вместе с лентой
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#2a1a10'; ctx.fillText(text, -L + 30, 8);   // текст едет с концом ленты (напечатан первым)
  ctx.restore();
  rr(ctx, -10, -44, 70, 88, 10); ctx.fillStyle = brassG(ctx, -10, 0, 60, 0); ctx.fill(); stroke(ctx, 5);   // латунная катушка-прорезь, из которой выходит лента
  ctx.restore(); }

// ---------- конверт с сургучом ----------
export function envelope(ctx, x, y, s = 1, o = {}) { const { seal = 1, flap = 1, rot = -.04 } = o;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); ctx.lineJoin = 'round';
  ctx.fillStyle = 'rgba(30,12,6,.4)'; ctx.fillRect(-300 + 14, -180 + 16, 600, 360);
  rr(ctx, -300, -180, 600, 360, 6); const g = ctx.createLinearGradient(-300, -180, 300, 180); g.addColorStop(0, '#f4e8cc'); g.addColorStop(1, PROP.paperLo); ctx.fillStyle = g; ctx.fill(); stroke(ctx, 5);
  ctx.beginPath(); ctx.moveTo(-300, 180); ctx.lineTo(0, 10); ctx.lineTo(300, 180); ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(90,60,30,.4)'; ctx.stroke();
  const fy = -180 + 200 * flap; ctx.beginPath(); ctx.moveTo(-300, -180); ctx.lineTo(0, fy); ctx.lineTo(300, -180); ctx.closePath(); ctx.fillStyle = flap > .5 ? '#eadcbc' : '#e0d0ac'; ctx.fill(); stroke(ctx, 4);
  if (seal > 0 && flap > .9) { const k = Math.min(1, seal * 2), imp = clamp(seal * 2 - 1);
    ctx.save(); ctx.translate(0, fy - 6); ctx.beginPath();
    for (let i = 0; i <= 24; i++) { const a = i / 24 * TAU, r = (46 + Math.sin(i * 2.7) * 7) * k; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r * .92); } ctx.closePath();
    const wg = ctx.createRadialGradient(-12, -14, 4, 0, 0, 56); wg.addColorStop(0, '#d0444a'); wg.addColorStop(.6, PROP.wax); wg.addColorStop(1, '#4a0c10'); ctx.fillStyle = wg; ctx.fill(); stroke(ctx, 4);
    if (imp > 0) { ctx.globalAlpha = imp; ctx.beginPath(); ctx.arc(0, 0, 30, 0, TAU); ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(60,6,10,.8)'; ctx.stroke();
      for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; ctx.beginPath(); ctx.moveTo(Math.cos(a) * 8, Math.sin(a) * 8); ctx.lineTo(Math.cos(a) * 22, Math.sin(a) * 22); ctx.lineWidth = 4; ctx.stroke(); }   // оттиск-розетка, без букв
      ctx.beginPath(); ctx.arc(-14, -16, 8, 0, TAU); ctx.fillStyle = 'rgba(255,220,220,.35)'; ctx.fill(); }
    ctx.restore(); }
  ctx.strokeStyle = 'rgba(42,26,16,.55)'; ctx.lineWidth = 3.5; for (let k = 0; k < 3; k++) { ctx.beginPath(); const ly = 70 + k * 34; ctx.moveTo(-90, ly); for (let i = 0; i <= 24; i++) ctx.lineTo(-90 + i * (9 - k), ly - Math.abs(Math.sin(i * 1.9 + k)) * 10); ctx.stroke(); }   // адрес каракулями
  ctx.restore(); }

// ---------- пачка гринбеков ----------
function bill(ctx, w, h) { rr(ctx, -w / 2, -h / 2, w, h, 6); ctx.fillStyle = '#d8dcc0'; ctx.fill(); stroke(ctx, 4);
  rr(ctx, -w / 2 + 14, -h / 2 + 12, w - 28, h - 24, 4); ctx.lineWidth = 7; ctx.strokeStyle = PROP.green; ctx.stroke();
  ctx.save(); ctx.beginPath(); ctx.rect(-w / 2 + 18, -h / 2 + 16, w - 36, h - 32); ctx.clip();
  for (let i = -20; i < 20; i++) { ctx.beginPath(); for (let k = 0; k <= 30; k++) { const xx = -w / 2 + k * w / 30; ctx.lineTo(xx, i * 14 + Math.sin(k * .8 + i) * 6); } ctx.lineWidth = 1.5; ctx.strokeStyle = 'rgba(46,74,52,.25)'; ctx.stroke(); }   // гильош
  ctx.restore();
  ctx.beginPath(); ctx.ellipse(0, 0, h * .3, h * .36, 0, 0, TAU); ctx.fillStyle = '#c4caa6'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = PROP.greenLo; ctx.stroke();   // овал без портрета
  ctx.beginPath(); ctx.ellipse(0, 0, h * .2, h * .25, 0, 0, TAU); ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(46,74,52,.5)'; ctx.stroke();
  for (const sd of [-1, 1]) { ctx.beginPath(); ctx.arc(sd * w * .36, -h * .22, h * .14, 0, TAU); ctx.fillStyle = PROP.green; ctx.fill(); stroke(ctx, 3); ctx.beginPath(); ctx.arc(sd * w * .36, h * .22, h * .1, 0, TAU); ctx.fillStyle = '#9aa882'; ctx.fill(); stroke(ctx, 3); } }
export function greenbacks(ctx, x, y, s = 1, o = {}) { const { n = 14, fan = 0, rot = 0 } = o, w = 420, h = 190;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); ctx.lineJoin = 'round';
  ctx.fillStyle = 'rgba(30,12,6,.4)'; ctx.beginPath(); ctx.ellipse(10, h / 2 + 10, w * .58, 22, 0, 0, TAU); ctx.fill();
  for (let i = n; i > 0; i--) { rr(ctx, -w / 2 + (i % 3) - 1, -h / 2 + i * 3, w, h, 6); ctx.fillStyle = i % 2 ? '#c8ccae' : '#b8be9e'; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(26,18,16,.6)'; ctx.stroke(); }   // торец пачки
  for (let k = 2; k >= 0; k--) { ctx.save(); ctx.rotate(-fan * (k * .16)); ctx.translate(-fan * k * 30, -fan * k * 14); bill(ctx, w, h); ctx.restore(); if (!fan) break; }
  rr(ctx, -150, -h / 2 - 6, 46, h + n * 3 + 12, 4); ctx.fillStyle = '#a8784a'; ctx.fill(); stroke(ctx, 4);   // бумажная бандероль
  ctx.beginPath(); ctx.moveTo(-138, -h / 2 + 10); ctx.lineTo(-138, h / 2 + n * 3); ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(255,230,190,.3)'; ctx.stroke();
  ctx.restore(); }

// ---------- счётчик под табло, титры ----------
export function pointCounter(ctx, x, y, w, h, o = {}) { const { text = '+$15,000 per point', glow = 0 } = o, lw = Math.max(10, h * .14);
  ctx.save(); ctx.lineJoin = 'round';
  rr(ctx, x - lw, y - lw, w + lw * 2, h + lw * 2, 10 + lw); ctx.fillStyle = brassG(ctx, x, y - lw, x, y + h + lw); ctx.fill(); stroke(ctx, 6);
  if (glow > 0) { ctx.save(); ctx.shadowColor = `rgba(255,214,140,${.8 * glow})`; ctx.shadowBlur = 36; ctx.lineWidth = 4; ctx.strokeStyle = `rgba(255,230,170,${glow})`; ctx.stroke(); ctx.restore(); }
  rr(ctx, x, y, w, h, 8); const g = ctx.createLinearGradient(x, y, x + w * .3, y + h); g.addColorStop(0, '#2c3c34'); g.addColorStop(1, PROP.slate); ctx.fillStyle = g; ctx.fill(); stroke(ctx, 4);
  ctx.font = BOARD_FONT(h * .5); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = PROP.chalk;
  const tw = ctx.measureText(text).width, k = Math.min(1, (w * .9) / tw); ctx.save(); ctx.translate(x + w / 2, y + h * .54); ctx.scale(k, 1); ctx.fillText(text, 0, 0); ctx.restore();
  ctx.restore(); }
// плашка-титр даты: латунная планка с грифельным полем, слева в нижней трети (безопасная зона 5 %), выезжает и гаснет
export function dateTitle(ctx, t, o = {}) { const { text = 'NEW YORK · FRIDAY, SEPTEMBER 24, 1869', at = 0, out = 99, x = 130, y = 880, h = 72 } = o;
  const a = ease((t - at) / .5) * (1 - ease((t - out) / .5)); if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = a; ctx.font = BOARD_FONT(h * .46); const w = ctx.measureText(text).width + h * 1.2;
  ctx.translate(-40 * (1 - a), 0); pointCounter(ctx, x, y, Math.min(w, 1920 - 2 * x), h, { text }); ctx.restore(); }
// титр главы: римская цифра и название шрифтом табло, кремовым по тёмному, тонкая латунная линейка; по центру
export function chapterTitle(ctx, t, o = {}) { const { num = 'I.', name = 'THE MARK', at = 0, W = 1920, H = 1080 } = o; const a = ease((t - at) / .6); if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = a; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = 'rgba(14,8,6,.55)'; ctx.fillRect(0, H / 2 - 150, W, 300);
  ctx.font = BOARD_FONT(70); ctx.fillStyle = PROP.brassHi; ctx.fillText(num, W / 2, H / 2 - 50);
  ctx.font = BOARD_FONT(130); ctx.fillStyle = PROP.chalk; ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.6)'; ctx.shadowBlur = 12; ctx.fillText(name, W / 2, H / 2 + 90); ctx.restore();
  const lw = 520 * ease((t - at - .2) / .6); ctx.fillStyle = PROP.brass; ctx.fillRect(W / 2 - lw / 2, H / 2 - 30, lw, 5); ctx.fillRect(W / 2 - lw / 2, H / 2 + 116, lw, 5);
  ctx.restore(); }


// =====================================================================================================
// ---------- фильм (биты 2–13): реквизит и графика (film/assets/README.md — список и вызовы) ----------
// Стиль: латунь + грифель + мел (как priceBoard / pointCounter), шрифт табло BOARD_FONT; бумага — PROP.paper, тушь — PROP.sepia.
// Тексты по умолчанию — ровно из раскадровки (storyboard.md); всё, что ставится в кадр целиком, держится в безопасной зоне 96 / 54 px.
// Общие: (ctx, x, y, s, o) — x, y — центр (если не сказано иное), s — масштаб; t — время.
export const SAFE = { x0: 96, y0: 54, x1: 1824, y1: 1026 };
const ell2 = (ctx, x, y, rx, ry, fill, w = 4, rot = 0) => { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot, 0, TAU); if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (w) stroke(ctx, w); };
const polyP = (ctx, pts, fill, w = 4, col = PROP.ink) => { ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); for (const q of pts.slice(1)) q.length === 4 ? ctx.quadraticCurveTo(...q) : ctx.lineTo(...q); ctx.closePath(); if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (w) stroke(ctx, w, col); };
const line = (ctx, pts, w, col, cap = 'round') => { ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); for (const q of pts.slice(1)) q.length === 4 ? ctx.quadraticCurveTo(...q) : ctx.lineTo(...q); ctx.lineWidth = w; ctx.strokeStyle = col; ctx.lineCap = cap; ctx.lineJoin = 'round'; ctx.stroke(); };
const fitText = (ctx, text, x, y, maxW, px, font = BOARD_FONT, col = PROP.chalk, align = 'center') => { ctx.font = font(px); const w = ctx.measureText(text).width, k = Math.min(1, maxW / w); ctx.save(); ctx.translate(x, y); ctx.scale(k, 1); ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.fillStyle = col; ctx.fillText(text, 0, 0); ctx.restore(); return w * k; };
const shadowE = (ctx, x, y, rx, ry, a = .4) => { ctx.fillStyle = `rgba(30,12,6,${a})`; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, TAU); ctx.fill(); };
const paperG = (ctx, x0, y0, x1, y1) => { const g = ctx.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, '#f6ead0'); g.addColorStop(1, PROP.paperLo); return g; };
const scribble = (ctx, x, y, L, k = 0, col = 'rgba(42,26,16,.6)', h = 10) => { ctx.beginPath(); ctx.moveTo(x, y); for (let i = 0; i <= Math.round(L / 9); i++) ctx.lineTo(x + i * 9, y - Math.abs(Math.sin(i * 1.9 + k)) * h); ctx.lineWidth = 3; ctx.strokeStyle = col; ctx.stroke(); };
const SERIF = (px, w = '') => `${w} ${Math.round(px)}px Georgia, "Times New Roman", serif`;

// ======== ГРАФИКА-УСТРОЙСТВА ========
// латунная доска с грифельным полем (x, y — левый верх поля), o.title — строка мелом сверху, o.glow
export function brassBoard(ctx, x, y, w, h, o = {}) { const lw = Math.max(16, w * .022); ctx.save(); ctx.lineJoin = 'round';
  rr(ctx, x - lw, y - lw, w + lw * 2, h + lw * 2, 12 + lw); ctx.fillStyle = brassG(ctx, x, y - lw, x, y + h + lw); ctx.fill(); stroke(ctx, 6);
  if (o.glow) { ctx.save(); ctx.shadowColor = `rgba(255,214,140,${.8 * o.glow})`; ctx.shadowBlur = 40; ctx.lineWidth = 4; ctx.strokeStyle = `rgba(255,230,170,${o.glow})`; ctx.stroke(); ctx.restore(); }
  for (const [cx, cy] of [[x - lw / 2, y - lw / 2], [x + w + lw / 2, y - lw / 2], [x - lw / 2, y + h + lw / 2], [x + w + lw / 2, y + h + lw / 2]]) ell2(ctx, cx, cy, lw * .32, lw * .32, PROP.brassHi, 3);
  rr(ctx, x, y, w, h, 8); const g = ctx.createLinearGradient(x, y, x + w * .3, y + h); g.addColorStop(0, '#2c3c34'); g.addColorStop(1, PROP.slate); ctx.fillStyle = g; ctx.fill(); stroke(ctx, 4);
  ctx.save(); rr(ctx, x, y, w, h, 8); ctx.clip(); ctx.fillStyle = 'rgba(244,230,192,.04)'; for (let i = 0; i < 14; i++) { ctx.beginPath(); ctx.ellipse(x + ((i * 397) % w), y + ((i * 211) % h), 120, 30, i, 0, TAU); ctx.fill(); }   // меловые разводы
  ctx.restore();
  if (o.title) fitText(ctx, o.title, x + w / 2, y + h * .1 + 10, w * .86, Math.min(64, h * .1));
  ctx.restore(); }
// меловая линия по точкам: o.u 0..1 — сколько прочерчено, o.dash, o.red, o.cross (перечёркнута посередине), o.arrow, o.w
export function chalkLine(ctx, pts, o = {}) { const u = clamp(o.u ?? 1); if (u <= 0) return; const col = o.red ? 'rgba(220,70,60,.95)' : `rgba(244,230,192,${o.a ?? .9})`;
  const seg = []; let tot = 0; for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(d); tot += d; }
  let left = tot * u; const out = [pts[0]]; for (let i = 1; i < pts.length && left > 0; i++) { const k = Math.min(1, left / seg[i - 1]); out.push([pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * k, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * k]); left -= seg[i - 1]; }
  ctx.save(); ctx.setLineDash(o.dash ? [22, 16] : []); line(ctx, out, o.w || 7, col); ctx.setLineDash([]);
  const E = out[out.length - 1], P = out[out.length - 2] || pts[0];
  if (o.arrow && u > .98) { const a = Math.atan2(E[1] - P[1], E[0] - P[0]); line(ctx, [[E[0] - Math.cos(a - .5) * 30, E[1] - Math.sin(a - .5) * 30], E, [E[0] - Math.cos(a + .5) * 30, E[1] - Math.sin(a + .5) * 30]], o.w || 7, col); }
  if (o.cross && u > .98) { const M = [(pts[0][0] + pts[pts.length - 1][0]) / 2, (pts[0][1] + pts[pts.length - 1][1]) / 2], c = clamp(o.cross); line(ctx, [[M[0] - 34, M[1] - 34], [M[0] - 34 + 68 * c, M[1] - 34 + 68 * c]], 9, 'rgba(220,70,60,.95)'); if (c > .5) line(ctx, [[M[0] + 34, M[1] - 34], [M[0] + 34 - 68 * (c * 2 - 1), M[1] - 34 + 68 * (c * 2 - 1)]], 9, 'rgba(220,70,60,.95)'); }
  ctx.restore(); }
// текст мелом шрифтом табло: o.u 0..1 — проявление слева направо, o.col, o.align, o.maxW, o.italic
export function chalkText(ctx, text, x, y, px, o = {}) { const u = clamp(o.u ?? 1); if (u <= 0) return; ctx.save(); ctx.font = o.italic ? SERIF(px, 'italic bold') : BOARD_FONT(px); const w = ctx.measureText(text).width, k = o.maxW ? Math.min(1, o.maxW / w) : 1;
  const al = o.align || 'center', x0 = al === 'center' ? x - w * k / 2 : al === 'right' ? x - w * k : x; ctx.beginPath(); ctx.rect(x0 - 10, y - px, (w * k + 20) * u, px * 2); ctx.clip();
  ctx.translate(x, y); ctx.scale(k, 1); ctx.textAlign = al; ctx.textBaseline = 'middle'; ctx.fillStyle = o.col || PROP.chalk; ctx.shadowColor = 'rgba(244,230,192,.35)'; ctx.shadowBlur = 6; ctx.fillText(text, 0, 0); ctx.restore(); }
// значки мелом: 'man' | 'house' | 'sack' | 'press' | 'umbrella' | 'boat' | 'sheriff' | 'hotel' | 'pin' (s = 1 → ~120 px)
export function chalkIcon(ctx, kind, x, y, s = 1, o = {}) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); const C = o.red ? 'rgba(220,70,60,.95)' : `rgba(244,230,192,${o.a ?? .9})`, F = 'rgba(244,230,192,.15)';
  const st = (w = 6) => { ctx.lineWidth = w; ctx.strokeStyle = C; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.stroke(); };
  ctx.beginPath();
  if (kind === 'man') { ctx.arc(0, -40, 18, 0, TAU); ctx.fillStyle = F; ctx.fill(); st(); ctx.beginPath(); ctx.moveTo(-30, 60); ctx.lineTo(-30, 10); ctx.quadraticCurveTo(0, -24, 30, 10); ctx.lineTo(30, 60); st(); }
  else if (kind === 'house') { ctx.moveTo(-50, 50); ctx.lineTo(-50, -10); ctx.lineTo(0, -55); ctx.lineTo(50, -10); ctx.lineTo(50, 50); ctx.closePath(); ctx.fillStyle = F; ctx.fill(); st(); ctx.beginPath(); ctx.rect(-14, 14, 28, 36); st(4); }
  else if (kind === 'sack') { ctx.moveTo(-20, -40); ctx.quadraticCurveTo(-56, 0, -44, 50); ctx.lineTo(44, 50); ctx.quadraticCurveTo(56, 0, 20, -40); ctx.closePath(); ctx.fillStyle = F; ctx.fill(); st(); ctx.beginPath(); ctx.moveTo(-24, -40); ctx.lineTo(24, -40); st(8); fitText(ctx, '$', 0, 12, 60, 50, BOARD_FONT, C); }
  else if (kind === 'press') { ctx.rect(-50, 10, 100, 40); st(); ctx.beginPath(); ctx.moveTo(-40, 10); ctx.lineTo(-40, -50); ctx.lineTo(40, -50); ctx.lineTo(40, 10); st(); ctx.beginPath(); ctx.moveTo(0, -50); ctx.lineTo(0, -10); st(); ctx.beginPath(); ctx.moveTo(-34, -10); ctx.lineTo(34, -10); st(8); ctx.beginPath(); ctx.moveTo(-50, -66); ctx.lineTo(50, -66); st(); }
  else if (kind === 'umbrella') { ctx.moveTo(-56, 0); ctx.quadraticCurveTo(0, -80, 56, 0); for (let i = 0; i < 4; i++) ctx.quadraticCurveTo(42 - i * 28, -14, 28 - i * 28, 0); ctx.fillStyle = F; ctx.fill(); st(); ctx.beginPath(); ctx.moveTo(0, -2); ctx.lineTo(0, 56); ctx.quadraticCurveTo(0, 70, -14, 62); st(); }
  else if (kind === 'boat') { ctx.moveTo(-60, 0); ctx.lineTo(60, 0); ctx.lineTo(40, 26); ctx.lineTo(-40, 26); ctx.closePath(); ctx.fillStyle = F; ctx.fill(); st(); ctx.beginPath(); ctx.moveTo(-20, 0); ctx.lineTo(-50, -30); ctx.moveTo(20, 0); ctx.lineTo(50, -30); st(4); }
  else if (kind === 'sheriff') { for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 22 : 52; i ? ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r) : ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r); } ctx.closePath(); ctx.fillStyle = F; ctx.fill(); st(); }
  else if (kind === 'hotel') { ctx.rect(-46, -56, 92, 112); ctx.fillStyle = F; ctx.fill(); st(); for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) { ctx.beginPath(); ctx.rect(-34 + c * 26, -44 + r * 30, 16, 18); st(3); } }
  else if (kind === 'pin') { ctx.arc(0, -30, 22, 0, TAU); ctx.fillStyle = o.red ? 'rgba(220,70,60,.9)' : F; ctx.fill(); st(); ctx.beginPath(); ctx.moveTo(-10, -10); ctx.lineTo(0, 40); ctx.lineTo(10, -10); st(5); }
  ctx.restore(); }
// плашка-узел схемы: латунная рамка, грифель, имя; o.dim (тусклая), o.red (красная кайма), o.hi (подсвечена)
export function nodePlate(ctx, x, y, w, h, text, o = {}) { ctx.save(); ctx.globalAlpha = o.dim ? .45 : 1; const lw = 8;
  rr(ctx, x - w / 2 - lw, y - h / 2 - lw, w + lw * 2, h + lw * 2, 10); ctx.fillStyle = o.red ? '#a8382c' : brassG(ctx, 0, y - h / 2, 0, y + h / 2); ctx.fill(); stroke(ctx, 4);
  if (o.hi) { ctx.save(); ctx.shadowColor = 'rgba(255,214,140,.9)'; ctx.shadowBlur = 30; stroke(ctx, 3, 'rgba(255,230,170,.9)'); ctx.restore(); }
  rr(ctx, x - w / 2, y - h / 2, w, h, 6); ctx.fillStyle = PROP.slate; ctx.fill(); stroke(ctx, 3);
  fitText(ctx, text, x, y + 2, w * .88, h * .5); ctx.restore(); }
// схема «кольцо»: узлы-плашки и камеи; o.u — сколько линий прочерчено (0..1), o.cleared 0..1 — обводка вокруг камеи Гранта и «CLEARED»,
// o.header — шапка («REPORT · MARCH 1870»), o.red [индексы рёбер] — красные (condemns), o.dashed, o.crossed — свои наборы рёбер
const RING_N = [['JAY GOULD', 960, 300], ['JIM FISK', 600, 300], ['ABEL CORBIN', 1320, 460], ['GEN. DANIEL BUTTERFIELD', 560, 640], ['HORACE PORTER', 1360, 760]];
export const RING_EDGES = [[0, 1], [0, 2], [2, 'jennie'], ['jennie', 'grant'], [0, 3], [0, 4], [4, 'grant']];
export function ringDiagram(ctx, t, o = {}) { const u = o.u ?? 1, red = new Set(o.red || []), dashed = new Set(o.dashed ?? [3, 5]), crossed = new Set(o.crossed || []);
  brassBoard(ctx, 150, 110, 1620, 860, { title: o.header });
  const P = i => i === 'grant' ? [960, 760] : i === 'jennie' ? [1180, 640] : [RING_N[i][1], RING_N[i][2]];
  RING_EDGES.forEach(([a, b], k) => chalkLine(ctx, [P(a), P(b)], { u: clamp(u * RING_EDGES.length - k), red: red.has(k), dash: dashed.has(k), cross: crossed.has(k) ? 1 : 0, w: 6 }));
  RING_N.forEach(([n, x, y], i) => nodePlate(ctx, x, y, Math.max(240, n.length * 26), 64, n, { dim: (o.dim || []).includes(i), red: (o.redNodes || []).includes(i) }));
  ctx.save(); cameoMini(ctx, ...P('jennie'), .62, 'jennie'); cameoMini(ctx, ...P('grant'), .7, 'grant'); ctx.restore();
  const c = clamp(o.cleared || 0); if (c > 0) { const [gx, gy] = P('grant'); ctx.save(); ctx.beginPath(); ctx.ellipse(gx, gy, 120, 140, 0, -Math.PI / 2, -Math.PI / 2 + TAU * c); ctx.lineWidth = 9; ctx.strokeStyle = 'rgba(244,230,192,.95)'; ctx.stroke();
    if (c > .8) chalkText(ctx, 'CLEARED', gx - 300, gy + 10, 58, { u: (c - .8) * 5 }); ctx.restore(); } }
function cameoMini(ctx, x, y, s, who) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); const g = ctx.createLinearGradient(-110, -140, 110, 140); g.addColorStop(0, PROP.brassHi); g.addColorStop(1, PROP.brassLo);
  ctx.beginPath(); ctx.ellipse(0, 0, 110, 140, 0, 0, TAU); ctx.fillStyle = g; ctx.fill(); stroke(ctx, 6); ctx.beginPath(); ctx.ellipse(0, 0, 90, 118, 0, 0, TAU); ctx.fillStyle = PROP.paper; ctx.fill(); stroke(ctx, 4); ctx.clip();
  ctx.fillStyle = '#2a1a14'; ctx.beginPath(); ctx.moveTo(-40, 130); ctx.quadraticCurveTo(-40, 70, -30, 50); ctx.quadraticCurveTo(-60, 20, -56, -30); ctx.quadraticCurveTo(-50, -86, 0, -90); ctx.quadraticCurveTo(40, -88, 46, -50); ctx.lineTo(44, -26); ctx.lineTo(60, -6); ctx.lineTo(46, 0); ctx.lineTo(48, 12); ctx.quadraticCurveTo(44, 24, 34, 30);
  if (who === 'grant') { ctx.quadraticCurveTo(44, 56, 22, 68); ctx.quadraticCurveTo(0, 74, -10, 60); } else ctx.quadraticCurveTo(30, 46, 12, 48); ctx.lineTo(6, 60); ctx.quadraticCurveTo(20, 100, 60, 130); ctx.closePath(); ctx.fill();
  if (who !== 'grant') { ctx.beginPath(); ctx.ellipse(-50, -52, 30, 26, 0, 0, TAU); ctx.fill(); } ctx.restore(); }
// схема «цепочка» (8.13): шесть рукавов передают конверт слева направо; o.u 0..1 — где конверт (0 — у первой руки, 1 — у шестой)
// рукава по порядку текста: Грант (синий, золотая пуговица) → Джулия (зелёный) → Дженни (кружево) → Корбин (серо-сиреневый) → Гулд (чёрный) → Фиск (лиловый, бриллиант-запонка)
export const CHAIN_SLEEVES = [['#2c3a58', '#c8a050'], ['#2c4a3e', '#f4efe4'], ['#3e2a44', '#f4efe4'], ['#7e7088', '#f4efe4'], ['#1e1a1c', '#f4efe4'], ['#5e4064', '#cfeefc']];
export function chainDiagram(ctx, t, o = {}) { const u = clamp(o.u ?? 0); brassBoard(ctx, 150, 200, 1620, 680, { title: o.title });
  CHAIN_SLEEVES.forEach(([c, cuff], i) => { const x = 330 + i * 252, up = i % 2, y = up ? 420 : 660; ctx.save(); ctx.translate(x, y); ctx.rotate(up ? .5 : -.5);
    polyP(ctx, [[-30, up ? -260 : 260], [30, up ? -260 : 260], [24, 0], [-24, 0]], c, 5); polyP(ctx, [[-26, up ? -24 : 0], [26, up ? -24 : 0], [26, up ? 0 : 24], [-26, up ? 0 : 24]], cuff === '#cfeefc' ? '#f4efe4' : cuff, 4);
    if (cuff === '#cfeefc') ell2(ctx, 0, up ? -12 : 12, 7, 7, cuff, 2); ell2(ctx, 0, up ? 26 : -26, 26, 26, '#f2e6d8', 4); ctx.restore(); });
  const k = u * 5, i0 = Math.floor(Math.min(4.999, k)), f = ease(k - i0), xA = 330 + i0 * 252, xB = xA + 252, yA = i0 % 2 ? 470 : 610, yB = i0 % 2 ? 610 : 470;
  envelope(ctx, xA + (xB - xA) * f + (i0 % 2 ? 10 : -10), yA + (yB - yA) * f, .22, { seal: 1, flap: 1, rot: -.1 + .2 * f });
  for (let i = 0; i < 5; i++) chalkLine(ctx, [[360 + i * 252, 540], [450 + i * 252, 540]], { arrow: true, w: 5, a: i < k ? .9 : .3 }); }
// доска «два дома в разрезе»: слева контора (опера), справа квартира; окно (o.win 0..1 — светится), крытый переход между ними (o.pass 0..1 — прорисовка)
export function twoHouses(ctx, x, y, s = 1, o = {}) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); const C = PROP.chalk, F = 'rgba(244,230,192,.12)';
  const box = (bx, by, w, h) => { ctx.beginPath(); ctx.rect(bx, by, w, h); ctx.fillStyle = F; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = C; ctx.stroke(); };
  box(-560, -300, 380, 560); line(ctx, [[-590, -300], [-370, -440], [-150, -300]], 7, C);   // контора / опера
  for (let r = 0; r < 3; r++) line(ctx, [[-560, -120 + r * 140], [-180, -120 + r * 140]], 4, 'rgba(244,230,192,.6)');
  box(180, -200, 340, 460); line(ctx, [[150, -200], [350, -330], [550, -200]], 7, C);   // квартира
  line(ctx, [[180, 40], [520, 40]], 4, 'rgba(244,230,192,.6)');
  const w = clamp(o.win ?? 1); ctx.beginPath(); ctx.rect(300, -110, 110, 120); ctx.fillStyle = `rgba(255,210,130,${.15 + .7 * w})`; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C; ctx.stroke(); line(ctx, [[355, -110], [355, 10]], 4, C); line(ctx, [[300, -50], [410, -50]], 4, C);
  const p = clamp(o.pass ?? 1); if (p > 0) { ctx.save(); ctx.beginPath(); ctx.rect(-180, -120, 360 * p, 120); ctx.clip(); ctx.beginPath(); ctx.moveTo(-180, -40); ctx.lineTo(180, -40); ctx.moveTo(-180, 40); ctx.lineTo(180, 40); ctx.lineWidth = 8; ctx.strokeStyle = C; ctx.stroke();
    line(ctx, [[-180, -40], [0, -90], [180, -40]], 7, C); for (let i = 0; i < 6; i++) line(ctx, [[-150 + i * 60, -40], [-150 + i * 60, 40]], 3, 'rgba(244,230,192,.5)'); ctx.restore(); }
  ctx.restore(); }
// доска-карта Гудзона: берег NEW YORK справа, JERSEY CITY слева, река посередине; o.u — пунктир маршрута лодки, o.labels false — без подписей
export function hudsonMap(ctx, x, y, w, h, o = {}) { brassBoard(ctx, x, y, w, h, {}); const C = PROP.chalk;
  line(ctx, [[x + w * .42, y + 30], [x + w * .38, y + h * .5, x + w * .44, y + h - 30]], 8, C); line(ctx, [[x + w * .58, y + 30], [x + w * .62, y + h * .5, x + w * .56, y + h - 30]], 8, C);
  for (let i = 0; i < 7; i++) line(ctx, [[x + w * .45, y + 90 + i * (h - 180) / 6], [x + w * .5, y + 80 + i * (h - 180) / 6, x + w * .55, y + 90 + i * (h - 180) / 6]], 3, 'rgba(244,230,192,.35)');
  if (o.labels !== false) { chalkText(ctx, o.left || 'JERSEY CITY', x + w * .2, y + h * .2, 52, { maxW: w * .32 }); chalkText(ctx, o.right || 'NEW YORK', x + w * .8, y + h * .2, 52, { maxW: w * .32 }); }
  chalkIcon(ctx, 'hotel', x + w * .2, y + h * .55, 1.1); chalkIcon(ctx, 'house', x + w * .8, y + h * .55, 1.1);
  chalkLine(ctx, [[x + w * .74, y + h * .62], [x + w * .5, y + h * .72], [x + w * .26, y + h * .64]], { u: o.u ?? 1, dash: true, arrow: true });
  if ((o.u ?? 1) > .05) { const k = clamp(o.u ?? 1), bx = x + w * (.74 - .48 * k), by = y + h * (.62 + .1 * Math.sin(Math.PI * k)); chalkIcon(ctx, 'boat', bx, by - 20, .7); } }
// доска-карта побережья с булавками: o.pins [[fx, fy, red]] в долях поля
export function coastMap(ctx, x, y, w, h, o = {}) { brassBoard(ctx, x, y, w, h, {}); const C = PROP.chalk;
  line(ctx, [[x + w * .1, y + h * .9], [x + w * .25, y + h * .7, x + w * .4, y + h * .66], [x + w * .55, y + h * .62, x + w * .62, y + h * .45], [x + w * .7, y + h * .3, x + w * .9, y + h * .2]], 8, C);
  for (let i = 0; i < 5; i++) line(ctx, [[x + w * (.3 + i * .12), y + h * (.82 - i * .1)], [x + w * (.36 + i * .12), y + h * (.84 - i * .1)]], 3, 'rgba(244,230,192,.35)');
  (o.pins || [[.3, .66], [.55, .55], [.78, .3]]).forEach(([fx, fy, red], i) => chalkIcon(ctx, 'pin', x + w * fx, y + h * fy, 1, { red })); }
// весы: o.tilt −1..1 (вниз правая чаша при +), o.left / o.right — подписи чаш (табло), o.mid — знак между ('='), o.counter — плашка под правой чашей
export function balanceScales(ctx, x, y, s = 1, o = {}) { const a = (o.tilt ?? 0) * .22; ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineJoin = 'round';
  rr(ctx, -160, 330, 320, 40, 10); ctx.fillStyle = brassG(ctx, 0, 330, 0, 370); ctx.fill(); stroke(ctx, 5); rr(ctx, -20, -40, 40, 380, 8); ctx.fill(); stroke(ctx, 5);
  ell2(ctx, 0, -50, 26, 26, PROP.brassHi, 5); ctx.save(); ctx.translate(0, -50); ctx.rotate(a); rr(ctx, -420, -12, 840, 24, 10); ctx.fillStyle = brassG(ctx, 0, -12, 0, 12); ctx.fill(); stroke(ctx, 5); ctx.restore();
  for (const sd of [-1, 1]) { const px = Math.cos(a) * 400 * sd, py = -50 + Math.sin(a) * 400 * sd; line(ctx, [[px, py], [px - 130, py + 200]], 3, PROP.ink); line(ctx, [[px, py], [px + 130, py + 200]], 3, PROP.ink);
    ctx.beginPath(); ctx.moveTo(px - 170, py + 200); ctx.quadraticCurveTo(px, py + 290, px + 170, py + 200); ctx.closePath(); ctx.fillStyle = brassG(ctx, 0, py + 200, 0, py + 260); ctx.fill(); stroke(ctx, 5);
    const txt = sd < 0 ? o.left : o.right; if (txt) { nodePlate(ctx, px, py + 150, Math.max(260, txt.length * 30), 70, txt); }
    if (sd > 0 && o.counter) pointCounter(ctx, px - 170, py + 300, 340, 80, { text: o.counter }); }
  if (o.mid) fitText(ctx, o.mid, 0, -170, 120, 110, BOARD_FONT, PROP.brassHi);
  ctx.restore(); }
// два столбика на доске: o.a / o.b — высоты (0..1), подписи o.la / o.lb, скобка с o.mult ('×3'), блок o.block ('TREASURY') справа, o.u — рост
export function twoColumns(ctx, x, y, w, h, o = {}) { const u = ease(o.u ?? 1), base = y + h - 90, H0 = h - 220; brassBoard(ctx, x, y, w, h, { title: o.title });
  const col = (cx, k, lab, c) => { const hh = H0 * k * u; rr(ctx, cx - 110, base - hh, 220, hh, 6); ctx.fillStyle = c; ctx.fill(); stroke(ctx, 4); for (let yy = base - 30; yy > base - hh; yy -= 36) line(ctx, [[cx - 100, yy], [cx + 100, yy]], 2, 'rgba(26,18,16,.35)'); chalkText(ctx, lab, cx, base + 44, 44, { maxW: 330 }); };
  const ax = x + w * (o.block ? .25 : .32), bx = x + w * (o.block ? .5 : .68); col(ax, o.a ?? 1, o.la || 'CLAIMS', o.ca || PROP.paper); col(bx, o.b ?? .33, o.lb || 'GOLD IN TOWN', o.cb || PROP.brass);
  if (o.mult && u > .95) { const top = base - H0 * (o.a ?? 1), bt = base - H0 * (o.b ?? .33); line(ctx, [[ax - 150, top], [ax - 180, top], [ax - 180, base], [ax - 150, base]], 6, PROP.chalk); chalkText(ctx, o.mult, ax - 250, (top + base) / 2, 76); line(ctx, [[bx + 130, bt], [bx + 170, bt]], 4, 'rgba(244,230,192,.6)'); }
  if (o.block) { const bk = x + w * .8; rr(ctx, bk - 150, base - H0 * (o.bk ?? .9), 300, H0 * (o.bk ?? .9), 8); ctx.fillStyle = 'rgba(200,160,80,.35)'; ctx.fill(); stroke(ctx, 5, PROP.chalk); chalkText(ctx, o.block, bk, base + 44, 44, { maxW: 320 }); } }
// ступенька «STOCKS −20%»: столбик падает ступенькой; o.u
export function stocksStep(ctx, x, y, w, h, o = {}) { const u = ease(o.u ?? 1); brassBoard(ctx, x, y, w, h, {}); const b = y + h - 80, t0 = y + 140;
  line(ctx, [[x + 80, t0], [x + w * .45, t0], [x + w * .45, t0 + (b - t0) * .2 * u], [x + w - 80, t0 + (b - t0) * .2 * u]], 9, PROP.chalk); line(ctx, [[x + 80, b], [x + w - 80, b]], 4, 'rgba(244,230,192,.5)');
  if (u > .6) chalkText(ctx, o.text || 'STOCKS −20%', x + w * .72, t0 - 50, 60, { u: (u - .6) * 2.5, col: 'rgba(240,120,100,.95)' }); }
// два столбца мнений: o.left / o.right — заголовки; o.k 0..1 — проявление
export function opinionColumns(ctx, x, y, w, h, o = {}) { brassBoard(ctx, x, y, w, h, {}); line(ctx, [[x + w / 2, y + 40], [x + w / 2, y + h - 40]], 5, 'rgba(244,230,192,.6)');
  chalkText(ctx, o.left || 'SECRET SELLING — later accounts', x + w * .25, y + 110, 46, { maxW: w * .44, u: o.k ?? 1 }); chalkText(ctx, o.right || 'PLAIN HEDGING — some historians', x + w * .75, y + 110, 46, { maxW: w * .44, u: o.k ?? 1 });
  for (let i = 0; i < 4; i++) for (const cx of [.25, .75]) line(ctx, [[x + w * (cx - .17), y + 220 + i * 70], [x + w * (cx + .17 - (i % 2) * .06), y + 220 + i * 70]], 5, 'rgba(244,230,192,.28)'); }
// аналогия с зонтами (3.12): «Imagine:», улица штрихом, дождь (t), навес, зонты с бирками, очередь людей-значков
export function umbrellaAnalogy(ctx, t, o = {}) { brassBoard(ctx, 150, 120, 1620, 840, {}); chalkText(ctx, o.title || 'Imagine:', 330, 200, 64, { italic: true, align: 'left' });
  line(ctx, [[200, 840], [1720, 840]], 6, PROP.chalk);
  ctx.save(); ctx.beginPath(); ctx.rect(170, 260, 1580, 580); ctx.clip(); for (let i = 0; i < 80; i++) { const rx = 180 + ((i * 197) % 1560), ry = 260 + ((i * 131 + t * 600) % 600); line(ctx, [[rx, ry], [rx - 10, ry + 34]], 3, 'rgba(244,230,192,.35)'); } ctx.restore();
  polyP(ctx, [[1180, 420], [1700, 420], [1660, 500], [1220, 500]], 'rgba(244,230,192,.15)', 7, PROP.chalk); line(ctx, [[1240, 500], [1240, 840]], 6, PROP.chalk); line(ctx, [[1640, 500], [1640, 840]], 6, PROP.chalk);
  for (let i = 0; i < (o.n ?? 6); i++) { const ux = 1290 + i * 62; chalkIcon(ctx, 'umbrella', ux, 700, .7); rr(ctx, ux + 8, 734, 26, 18, 3); stroke(ctx, 3, PROP.chalk); }
  for (let i = 0; i < (o.queue ?? 6); i++) chalkIcon(ctx, 'man', 1120 - i * 120, 790, 1, { a: .9 - i * .08 }); }
// счётчик партнёра: латунь + грифель, имя сверху; o.state 'grow'|'red'|'stopped'|'off'|'dim'|'total', o.value — текст на табло, o.q — тусклый текст-вопрос (при 'dim')
export function partnerCounter(ctx, x, y, w, h, who = 'FISK', o = {}) { const st = o.state || 'grow'; ctx.save();
  const lw = Math.max(12, h * .1); rr(ctx, x - lw, y - lw, w + lw * 2, h + lw * 2, 10 + lw); ctx.fillStyle = st === 'off' ? '#5a4a32' : brassG(ctx, x, y - lw, x, y + h + lw); ctx.fill(); stroke(ctx, 6);
  if (st === 'grow' || st === 'total') { ctx.save(); ctx.shadowColor = 'rgba(255,214,140,.8)'; ctx.shadowBlur = 30; stroke(ctx, 3, 'rgba(255,230,170,.8)'); ctx.restore(); }
  rr(ctx, x, y, w, h, 8); ctx.fillStyle = st === 'red' ? '#3a1612' : st === 'off' ? '#0e1210' : PROP.slate; ctx.fill(); stroke(ctx, 4);
  fitText(ctx, who, x + w / 2, y + h * .2, w * .8, h * .2, BOARD_FONT, st === 'off' ? 'rgba(244,230,192,.25)' : PROP.brassHi);
  line(ctx, [[x + w * .15, y + h * .34], [x + w * .85, y + h * .34]], 3, st === 'off' ? 'rgba(244,230,192,.15)' : 'rgba(244,230,192,.5)');
  const val = st === 'dim' ? (o.q || '?') : o.value; const col = st === 'red' ? '#ff7a64' : st === 'off' ? 'rgba(244,230,192,.12)' : st === 'dim' ? 'rgba(244,230,192,.35)' : st === 'stopped' ? 'rgba(244,230,192,.7)' : PROP.chalk;
  if (val) fitText(ctx, val, x + w / 2 - (st === 'grow' || st === 'red' || st === 'stopped' ? 24 : 0), y + h * .66, w * .72, h * .36, st === 'dim' ? (px => SERIF(px, 'italic')) : BOARD_FONT, col);
  if (st === 'grow' || st === 'red') { const up = st === 'grow'; polyP(ctx, up ? [[x + w - 46, y + h * .78], [x + w - 26, y + h * .52], [x + w - 6, y + h * .78]] : [[x + w - 46, y + h * .52], [x + w - 26, y + h * .78], [x + w - 6, y + h * .52]], up ? '#9ad08a' : '#ff7a64', 2); }
  if (st === 'stopped') { rr(ctx, x + w - 52, y + h * .52, 14, h * .28, 3); ctx.fillStyle = PROP.chalk; ctx.fill(); rr(ctx, x + w - 30, y + h * .52, 14, h * .28, 3); ctx.fill(); }
  ctx.restore(); }
// три циферблата: MONTHS · DAYS · MINUTES; o.active 0|1|2 — подсвечен, o.leaf — листок даты под DAYS (текст), o.corner — маленький угловой вариант (s ≈ .4)
export function threeClocks(ctx, x, y, s = 1, o = {}) { const L = o.labels || ['MONTHS', 'DAYS', 'MINUTES'], act = o.active ?? -1; ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  rr(ctx, -760, -260, 1520, 560, 30); ctx.fillStyle = 'rgba(14,8,6,.55)'; ctx.fill();
  L.forEach((lab, i) => { const cx = -480 + i * 480, a = i === act; ctx.save(); ctx.globalAlpha = act < 0 || a ? 1 : .5;
    if (a) { ctx.save(); ctx.shadowColor = 'rgba(255,214,140,.9)'; ctx.shadowBlur = 50; ell2(ctx, cx, 0, 210, 210, 'rgba(255,214,140,.25)', 0); ctx.restore(); }
    const g = ctx.createLinearGradient(cx - 200, -200, cx + 200, 200); g.addColorStop(0, PROP.brassHi); g.addColorStop(.5, PROP.brass); g.addColorStop(1, PROP.brassLo); ell2(ctx, cx, 0, 200, 200, g, 6); ell2(ctx, cx, 0, 170, 170, '#f2e6c8', 5);
    for (let k = 0; k < 12; k++) { const an = k / 12 * TAU, Lk = k % 3 ? 18 : 34; line(ctx, [[cx + Math.sin(an) * 150, -Math.cos(an) * 150], [cx + Math.sin(an) * (150 - Lk), -Math.cos(an) * (150 - Lk)]], k % 3 ? 5 : 9, PROP.ink, 'butt'); }
    const hand = (i === 0 ? (o.t ?? 0) * .05 : i === 1 ? (o.t ?? 0) * .5 : (o.t ?? 0) * 4) + i; line(ctx, [[cx, 0], [cx + Math.sin(hand) * 120, -Math.cos(hand) * 120]], 10, PROP.ink); line(ctx, [[cx, 0], [cx + Math.sin(hand * 12) * 70, -Math.cos(hand * 12) * 70]], 14, PROP.ink); ell2(ctx, cx, 0, 12, 12, PROP.brass, 3);
    fitText(ctx, lab, cx, 245, 380, 52, BOARD_FONT, a ? PROP.brassHi : PROP.chalk); ctx.restore(); });
  if (o.leaf) { ctx.save(); ctx.translate(0, 330); ctx.rotate(-.03); rr(ctx, -110, -40, 220, 150, 6); ctx.fillStyle = paperG(ctx, 0, -40, 0, 110); ctx.fill(); stroke(ctx, 4); ctx.fillStyle = '#8a1c24'; ctx.fillRect(-110, -40, 220, 34); stroke(ctx, 3);
    fitText(ctx, o.leaf, 0, 50, 190, 56, BOARD_FONT, PROP.sepia); ctx.restore(); }
  ctx.restore(); }
// маршрут конверта: WASHINGTON → NEW YORK, пунктир с конвертом в позиции o.u
export function envelopeRoute(ctx, x, y, w, h, o = {}) { const u = clamp(o.u ?? 1); brassBoard(ctx, x, y, w, h, {});
  const A = [x + w * .18, y + h * .7], B = [x + w * .82, y + h * .32]; chalkText(ctx, o.from || 'WASHINGTON', A[0], A[1] + 90, 50, { maxW: w * .32 }); chalkText(ctx, o.to || 'NEW YORK', B[0], B[1] - 90, 50, { maxW: w * .32 });
  ell2(ctx, ...A, 16, 16, PROP.chalk, 0); ell2(ctx, ...B, 16, 16, PROP.chalk, 0); chalkLine(ctx, [A, [x + w * .5, y + h * .38], B], { dash: true, u, arrow: true });
  const k = u, P = k < .5 ? [A[0] + (x + w * .5 - A[0]) * k * 2, A[1] + (y + h * .38 - A[1]) * k * 2] : [x + w * .5 + (B[0] - x - w * .5) * (k - .5) * 2, y + h * .38 + (B[1] - y - h * .38) * (k - .5) * 2]; envelope(ctx, P[0], P[1] - 40, .16, { seal: 1, flap: 1 }); }
// таймер «60» (бит 3): латунный секундомер, o.sec — сколько показывает стрелка (0..60), o.text — цифра в центре
export function timer60(ctx, x, y, r = 160, o = {}) { const sec = o.sec ?? 60; ctx.save(); ctx.translate(x, y); ell2(ctx, 0, -r * 1.22, r * .14, r * .1, PROP.brass, 5); rr(ctx, -r * .08, -r * 1.16, r * .16, r * .2, 4); ctx.fillStyle = PROP.brass; ctx.fill(); stroke(ctx, 4);
  const g = ctx.createLinearGradient(-r, -r, r, r); g.addColorStop(0, PROP.brassHi); g.addColorStop(1, PROP.brassLo); ell2(ctx, 0, 0, r * 1.1, r * 1.1, g, 6); ell2(ctx, 0, 0, r, r, '#f2e6c8', 5);
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, r * .9, -Math.PI / 2, -Math.PI / 2 + TAU * sec / 60); ctx.closePath(); ctx.fillStyle = 'rgba(200,60,40,.18)'; ctx.fill();
  for (let k = 0; k < 60; k++) { const an = k / 60 * TAU, L = k % 5 ? .06 : .14; line(ctx, [[Math.sin(an) * r * .92, -Math.cos(an) * r * .92], [Math.sin(an) * r * (.92 - L), -Math.cos(an) * r * (.92 - L)]], k % 5 ? 2 : 5, PROP.ink, 'butt'); }
  const an = TAU * sec / 60; line(ctx, [[0, 0], [Math.sin(an) * r * .8, -Math.cos(an) * r * .8]], 6, '#8a1c24'); ell2(ctx, 0, 0, 10, 10, PROP.brass, 3);
  fitText(ctx, o.text ?? '60', 0, r * .4, r, r * .42, BOARD_FONT, PROP.sepia); ctx.restore(); }
// угол-закладка: загнутый уголок бумаги в правом верхнем углу кадра (o.k 0..1 — насколько загнут), o.text — подпись на изнанке
export function cornerTab(ctx, o = {}) { const k = ease(o.k ?? 1), S0 = 220 * k, X = 1920 - (o.mx ?? 0), Y = o.my ?? 0; if (S0 < 2) return; ctx.save();
  polyP(ctx, [[X - S0, Y], [X, Y], [X, Y + S0]], 'rgba(14,8,6,.85)', 0); polyP(ctx, [[X - S0, Y], [X - S0 * .08, Y + S0 * .92], [X, Y + S0]], paperG(ctx, X - S0, Y, X, Y + S0), 4);
  ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = 20; line(ctx, [[X - S0, Y], [X, Y + S0]], 2, 'rgba(26,18,16,.4)'); ctx.restore();
  if (o.text && k > .8) { ctx.save(); ctx.translate(X - S0 * .42, Y + S0 * .56); ctx.rotate(Math.PI / 4); fitText(ctx, o.text, 0, 0, S0 * .8, 22, px => SERIF(px, 'italic'), PROP.sepia); ctx.restore(); } ctx.restore(); }
// перелистывание газетного листа (выход из what-if): drawUnder(ctx) — следующий кадр, drawOver(ctx) — уходящий; o.u 0..1
export function pageTurn(ctx, u, drawOver, drawUnder) { const k = ease(u), X = 1920 * (1 - k); ctx.save(); drawUnder(ctx);
  ctx.save(); ctx.beginPath(); ctx.rect(0, 0, X, 1080); ctx.clip(); drawOver(ctx); ctx.restore();
  if (k > 0 && k < 1) { const fw = Math.min(X, 1920 - X) * .9 + 40; const g = ctx.createLinearGradient(X, 0, X + fw, 0); g.addColorStop(0, '#d8c39a'); g.addColorStop(.6, PROP.paper); g.addColorStop(1, '#c8b088'); ctx.fillStyle = g; ctx.fillRect(X, 0, fw, 1080);
    ctx.fillStyle = 'rgba(58,38,20,.3)'; for (let r = 0; r < 30; r++) ctx.fillRect(X + 30, 80 + r * 32, fw - 60 - (r % 3) * 30, 6); const sg = ctx.createLinearGradient(X + fw, 0, X + fw + 80, 0); sg.addColorStop(0, 'rgba(0,0,0,.45)'); sg.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = sg; ctx.fillRect(X + fw, 0, 80, 1080); line(ctx, [[X, 0], [X, 1080]], 4, PROP.ink); }
  ctx.restore(); }
// полиэкран на три окна: draws[i](ctx, w, h) — содержимое окна (клип), o.clocks — подписи циферблатов в углу каждого окна (MONTHS / DAYS / MINUTES), o.active
export function splitScreen3(ctx, t, draws, o = {}) { const gap = 18, w = (1920 - 96 * 2 - gap * 2) / 3, h = w * 1.4, y = (1080 - h) / 2; ctx.save(); ctx.fillStyle = '#140c08'; ctx.fillRect(0, 0, 1920, 1080);
  draws.forEach((d, i) => { const x = 96 + i * (w + gap); ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip(); ctx.translate(x, y); d(ctx, w, h, i); ctx.restore();
    ctx.lineWidth = 10; ctx.strokeStyle = brassG(ctx, x, y, x, y + h); ctx.strokeRect(x, y, w, h); ctx.lineWidth = 3; ctx.strokeStyle = PROP.ink; ctx.strokeRect(x - 5, y - 5, w + 10, h + 10);
    if (o.clocks) { ctx.save(); ctx.translate(x + w - 90, y + 90); ctx.globalAlpha = o.active == null || o.active === i ? 1 : .55; const g = ctx.createLinearGradient(-60, -60, 60, 60); g.addColorStop(0, PROP.brassHi); g.addColorStop(1, PROP.brassLo); ell2(ctx, 0, 0, 62, 62, g, 4); ell2(ctx, 0, 0, 50, 50, '#f2e6c8', 3);
      const hh = t * [0.05, .5, 4][i] + i; line(ctx, [[0, 0], [Math.sin(hh) * 40, -Math.cos(hh) * 40]], 5, PROP.ink); fitText(ctx, o.clocks[i], 0, 86, 170, 26, BOARD_FONT, PROP.chalk); ctx.restore(); } });
  ctx.restore(); }
// газетная полоса с двумя окнами гравюры: o.left / o.right — шапки окон, drawL / drawR (ctx, w, h) — содержимое (тонируется сепией фильтром), o.quote — подпись-цитата под окном, o.which 'L'|'R'|null — какое окно ярче
export function newspaperVersions(ctx, t, o = {}) { ctx.save(); const pg = ctx.createLinearGradient(0, 0, 0, 1080); pg.addColorStop(0, PROP.paper); pg.addColorStop(1, PROP.paperLo); ctx.fillStyle = pg; ctx.fillRect(0, 0, 1920, 1080);
  ctx.fillStyle = PROP.sepia; ctx.fillRect(120, 70, 1680, 6); ctx.fillRect(120, 84, 1680, 2); if (o.title) fitText(ctx, o.title, 960, 135, 1500, 60, px => SERIF(px, 'bold'), PROP.sepia);
  const W2 = 800, H2 = 560, Y = 220; [['L', 120, o.left || "GOULD'S VERSION · as he told Congress", o.drawL], ['R', 1000, o.right || 'WHAT GRANT SAW · as we imagine it', o.drawR]].forEach(([k, x, head, d]) => {
    if (!head && !d) return; ctx.save(); ctx.globalAlpha = o.which && o.which !== k ? .45 : 1; fitText(ctx, head, x + W2 / 2, Y - 30, W2, 34, px => SERIF(px, 'bold'), PROP.sepia);
    ctx.save(); ctx.beginPath(); ctx.rect(x, Y, W2, H2); ctx.clip(); ctx.translate(x, Y); ctx.filter = 'sepia(.85) contrast(1.05)'; if (d) d(ctx, W2, H2); else { ctx.fillStyle = '#c8b088'; ctx.fillRect(0, 0, W2, H2); } ctx.filter = 'none'; ctx.restore();
    ctx.save(); ctx.beginPath(); ctx.rect(x, Y, W2, H2); ctx.clip(); ctx.strokeStyle = 'rgba(58,38,20,.13)'; ctx.lineWidth = 1.6; for (let q = -H2; q < W2; q += 7) { ctx.beginPath(); ctx.moveTo(x + q, Y); ctx.lineTo(x + q + H2, Y + H2); ctx.stroke(); } ctx.restore();
    ctx.lineWidth = 6; ctx.strokeStyle = PROP.sepia; ctx.strokeRect(x, Y, W2, H2); ctx.lineWidth = 2; ctx.strokeRect(x - 10, Y - 10, W2 + 20, H2 + 20);
    if (o.quote && o.quoteSide === k) fitText(ctx, o.quote, x + W2 / 2, Y + H2 + 50, W2, 34, px => SERIF(px, 'italic'), PROP.sepia);
    ctx.fillStyle = 'rgba(58,38,20,.3)'; for (let r = 0; r < 3; r++) ctx.fillRect(x, Y + H2 + 100 + r * 22, W2 - (r % 2) * 120, 7); ctx.restore(); });
  ctx.restore(); }
// листок календаря: o.top (месяц/день недели, красная шапка), o.big (число/год), o.bottom; (x, y) — центр
export function calendarLeaf(ctx, x, y, s = 1, o = {}) { ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot ?? -.03); ctx.scale(s, s); ctx.fillStyle = 'rgba(20,10,6,.4)'; ctx.fillRect(-150, -170, 320, 380);
  rr(ctx, -160, -190, 320, 380, 8); ctx.fillStyle = paperG(ctx, 0, -190, 0, 190); ctx.fill(); stroke(ctx, 5); ctx.fillStyle = '#8a1c24'; ctx.fillRect(-160, -190, 320, 90); stroke(ctx, 4);
  for (let i = 0; i < 6; i++) ell2(ctx, -120 + i * 48, -190, 8, 8, PROP.brass, 3);
  if (o.top) fitText(ctx, o.top, 0, -145, 280, 50, BOARD_FONT, PROP.paper); if (o.big) fitText(ctx, o.big, 0, 30, 280, 150, BOARD_FONT, PROP.sepia); if (o.bottom) fitText(ctx, o.bottom, 0, 145, 280, 36, BOARD_FONT, PROP.sepia); ctx.restore(); }
// подпись-атрибуция в углу: курсив на полоске бумаги; o.corner 'br'|'bl'|'tr'|'tl', o.at — появление
export function attribution(ctx, t, text = 'by one estimate', o = {}) { const a = ease((t - (o.at ?? 0)) / .4) * (1 - ease((t - (o.out ?? 99)) / .4)); if (a <= 0) return; const c = o.corner || 'br';
  ctx.save(); ctx.globalAlpha = a; ctx.font = SERIF(o.px || 38, 'italic'); const w = ctx.measureText(text).width + 60, h = (o.px || 38) * 1.7, x = c[1] === 'r' ? SAFE.x1 - w : SAFE.x0, y = c[0] === 'b' ? SAFE.y1 - h - 20 : SAFE.y0 + 20;
  rr(ctx, x, y, w, h, 4); ctx.fillStyle = 'rgba(239,226,194,.92)'; ctx.fill(); stroke(ctx, 3, PROP.sepia); ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillStyle = PROP.sepia; ctx.fillText(text, x + 30, y + h / 2 + 2); ctx.restore(); }
// плашка reenactment/WHAT IF поверх цветного кадра (как подпись гравюры): o.at
export function capPlate(ctx, t, text = 'reenactment', o = {}) { const a = ease((t - (o.at ?? 0)) / .4); if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; ctx.font = SERIF(40, 'italic bold'); const tw = ctx.measureText(text).width, x = o.x ?? SAFE.x0 + 20, y = o.y ?? SAFE.y1 - 90;
  ctx.fillStyle = 'rgba(239,226,194,.92)'; ctx.fillRect(x, y, tw + 56, 64); ctx.lineWidth = 3; ctx.strokeStyle = PROP.sepia; ctx.strokeRect(x, y, tw + 56, 64); ctx.fillStyle = PROP.sepia; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'; ctx.fillText(text, x + 28, y + 45); ctx.restore(); }

// табло: варианты поверх priceBoard (engine/templates/gilded.js) — mode 'word' (o.word, напр. 'CORNER'), 'empty', 'edge' (табличка застряла на ребре),
// 'cascade' (o.seq [160, 138, 133], o.u 0..1 — шаг каскада), 'torn' (табличка сорвана, торчит гвоздь), 'hinge' (табло на одной петле, o.swing)
export function boardVariant(ctx, priceBoard, x, y, w, h, t, o = {}) { const m = o.mode || 'word'; ctx.save();
  if (m === 'hinge') { ctx.translate(x + w * .08, y); ctx.rotate(.32 + Math.sin(t * 2.2) * (o.swing ?? .04)); ctx.translate(-x - w * .08, -y); }
  const v = m === 'cascade' ? (o.seq || [160, 138, 133])[Math.min((o.seq || [0, 0, 0]).length - 1, Math.floor(clamp(o.u ?? 1) * 2.999))] : (o.value ?? 150);
  priceBoard(ctx, x, y, w, h, t, { value: v, label: o.label ?? 'GOLD', glow: o.glow });
  const cx = x + w / 2, cy = y + h * .62;
  if (m === 'word' || m === 'empty' || m === 'edge' || m === 'torn') { rr(ctx, x + 6, y + h * .34, w - 12, h * .54, 6); ctx.fillStyle = PROP.slate; ctx.fill(); }
  if (m === 'word') fitText(ctx, o.word || 'CORNER', cx, cy + 6, w * .86, h * .34, BOARD_FONT, PROP.chalk);
  if (m === 'edge') { ctx.save(); ctx.translate(cx, cy); ctx.transform(1, 0, 0, .14, 0, 0); rr(ctx, -w * .3, -h * .3, w * .6, h * .6, 8); ctx.fillStyle = '#2c3c34'; ctx.fill(); stroke(ctx, 8); ctx.restore(); line(ctx, [[cx - w * .3, cy - 4], [cx + w * .3, cy - 4]], 3, 'rgba(244,230,192,.5)'); }
  if (m === 'torn') { ell2(ctx, cx, y + h * .4, 7, 7, '#8a8a8a', 3); line(ctx, [[cx - 40, y + h * .42], [cx - 10, y + h * .48], [cx + 20, y + h * .44]], 3, 'rgba(244,230,192,.4)'); for (const [a, b] of [[-.3, .7], [.25, .82]]) { rr(ctx, cx + w * a - 20, y + h * b - 6, 40, 12, 3); ctx.fillStyle = '#5a4a3a'; ctx.fill(); } }
  if (m === 'cascade') { const seq = o.seq || [160, 138, 133], k = Math.floor(clamp(o.u ?? 1) * 2.999); for (let i = 0; i < k; i++) { ctx.save(); ctx.globalAlpha = .35 - i * .1; fitText(ctx, String(seq[i]), cx + w * .62, y + h * (.3 + i * .22), w * .4, h * .18, BOARD_FONT, PROP.chalk); ctx.restore(); } }
  ctx.restore(); }
// ночные часы с маятником (wallClock + корпус и маятник), o.swing — амплитуда; hours — дробные часы
export function pendulumClock(ctx, wallClock, x, y, r, hours, t, o = {}) { ctx.save(); rr(ctx, x - r * 1.4, y - r * 1.4, r * 2.8, r * 6.2, 20); const g = ctx.createLinearGradient(x - r, 0, x + r, 0); g.addColorStop(0, '#3a140c'); g.addColorStop(.5, PROP.wood); g.addColorStop(1, '#2a0e08'); ctx.fillStyle = g; ctx.fill(); stroke(ctx, 6);
  rr(ctx, x - r * .9, y + r * 1.5, r * 1.8, r * 3.1, 10); ctx.fillStyle = 'rgba(20,24,30,.8)'; ctx.fill(); stroke(ctx, 4); ctx.save(); ctx.beginPath(); ctx.rect(x - r * .9, y + r * 1.5, r * 1.8, r * 3.1); ctx.clip();
  const a = Math.sin(t * Math.PI) * (o.swing ?? .22); ctx.translate(x, y + r * 1.45); ctx.rotate(a); line(ctx, [[0, 0], [0, r * 2.4]], 6, PROP.brassLo); ell2(ctx, 0, r * 2.5, r * .36, r * .36, brassG(ctx, 0, r * 2.2, 0, r * 2.8), 4); ctx.restore();
  wallClock(ctx, x, y, r, hours, { face: o.face || '#c8c0b0' }); ctx.restore(); }

// ======== ПРЕДМЕТЫ ========
// грифельная дощечка с именем: o.text ('JASON GOULD'), o.cross — зачёркнуто 0..1, o.text2 — новая строка (напр. 'JAY GOULD'); дощечка скупщика — o.text 'WHEAT · $1.40', o.text2 '77¢', o.cross 1
export function slateTablet(ctx, x, y, s = 1, o = {}) { ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot ?? -.04); ctx.scale(s, s); shadowE(ctx, 10, 230, 330, 22);
  rr(ctx, -320, -220, 640, 440, 14); const g = ctx.createLinearGradient(0, -220, 0, 220); g.addColorStop(0, '#b07a48'); g.addColorStop(1, '#6a4020'); ctx.fillStyle = g; ctx.fill(); stroke(ctx, 6);
  rr(ctx, -280, -180, 560, 360, 6); ctx.fillStyle = PROP.slate; ctx.fill(); stroke(ctx, 4); ell2(ctx, 0, -205, 10, 10, '#3a2010', 3);
  const y1 = o.text2 ? -60 : 0; chalkText(ctx, o.text || 'JASON GOULD', 0, y1, 76, { maxW: 500, u: o.u ?? 1 });
  if (o.cross) { ctx.font = BOARD_FONT(76); const w = Math.min(500, ctx.measureText(o.text || 'JASON GOULD').width); line(ctx, [[-w / 2 - 10, y1 + 4], [-w / 2 - 10 + (w + 20) * clamp(o.cross), y1 - 2]], 8, 'rgba(244,230,192,.95)'); }
  if (o.text2) chalkText(ctx, o.text2, 0, 80, 84, { maxW: 500, u: o.u2 ?? 1 }); ctx.restore(); }
// кузница: anvil(ctx, x, y, s) — наковальня (x, y — низ), hammer(ctx, x, y, s, a) — молот (рукоять к x, y), sparks(ctx, x, y, s, t, k) — искры, forgeGlow(ctx, x, y, r, t)
export function anvil(ctx, x, y, s = 1) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); shadowE(ctx, 0, 0, 260, 24, .5);
  polyP(ctx, [[-110, 0], [110, 0], [80, -60], [60, -150], [-60, -150], [-80, -60]], '#2a2a2e', 6); polyP(ctx, [[-260, -150], [200, -150], [200, -210], [-160, -210], [-260, -180]], '#3a3a40', 6); line(ctx, [[-150, -204], [190, -204]], 6, 'rgba(255,200,150,.35)'); ctx.restore(); }
export function hammer(ctx, x, y, s = 1, a = 0) { ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.scale(s, s); rr(ctx, -12, -300, 24, 300, 8); ctx.fillStyle = '#7a4a26'; ctx.fill(); stroke(ctx, 5); rr(ctx, -70, -350, 140, 60, 8); ctx.fillStyle = '#3a3a40'; ctx.fill(); stroke(ctx, 5); ctx.restore(); }
export function sparks(ctx, x, y, s = 1, t = 0, k = 1) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 26; i++) { const a = -Math.PI * (.1 + .8 * ((i * 37 % 26) / 26)), sp = 120 + (i * 53 % 200), u = (t * 2 + i * .13) % 1; if (u > k) continue;
  const px = Math.cos(a) * sp * u * 2, py = Math.sin(a) * sp * u * 2 + 300 * u * u; line(ctx, [[px, py], [px - Math.cos(a) * 18, py - Math.sin(a) * 18]], 5, `rgba(255,${180 + (i % 4) * 15},90,${1 - u})`); } ctx.restore(); }
export function forgeGlow(ctx, x, y, r = 500, t = 0) { const k = .85 + .15 * Math.sin(t * 7) * Math.sin(t * 3.1); const g = ctx.createRadialGradient(x, y, 10, x, y, r); g.addColorStop(0, `rgba(255,210,120,${.95 * k})`); g.addColorStop(.25, `rgba(255,120,40,${.7 * k})`); g.addColorStop(1, 'rgba(120,20,0,0)'); ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2); ctx.restore(); }
// свёрток-младенец (2.0x): пелёнка, личико без черт (кружок), лента
export function babyBundle(ctx, x, y, s = 1, o = {}) { ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot ?? -.3); ctx.scale(s, s); ell2(ctx, 0, 0, 150, 80, '#efe4cc', 6); ell2(ctx, 90, -6, 44, 46, '#e8dcc8', 5); ell2(ctx, 98, -4, 30, 30, '#f2dcc8', 3);
  line(ctx, [[-20, -76], [10, 76]], 10, '#8a9ab8'); for (let i = 0; i < 4; i++) line(ctx, [[-130 + i * 30, -30], [-110 + i * 30, 40]], 3, 'rgba(120,100,80,.3)'); ctx.restore(); }
// латунная табличка на двери / у входа: text ('GOULD', 'LEUPP'); (x, y) — центр
export function doorPlate(ctx, x, y, s = 1, text = 'GOULD', o = {}) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.font = BOARD_FONT(64); const w = Math.max(260, ctx.measureText(text).width + 90);
  rr(ctx, -w / 2, -56, w, 112, 10); ctx.fillStyle = brassG(ctx, 0, -56, 0, 56); ctx.fill(); stroke(ctx, 5); rr(ctx, -w / 2 + 12, -44, w - 24, 88, 6); stroke(ctx, 2.5, 'rgba(122,90,38,.8)');
  for (const sd of [-1, 1]) { ell2(ctx, sd * (w / 2 - 26), 0, 8, 8, PROP.brassLo, 2); line(ctx, [[sd * (w / 2 - 32), 0], [sd * (w / 2 - 20), 0]], 2, PROP.ink); }
  ctx.save(); ctx.globalAlpha = o.a ?? 1; fitText(ctx, text, 0, 4, w - 100, 60, BOARD_FONT, '#2a1a10'); ctx.restore(); ctx.restore(); }
// связка ключей (кольцо + 4 ключа), кошелёк (o.open — монеты видны)
export function keyRing(ctx, x, y, s = 1, o = {}) { ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot || 0); ctx.scale(s, s); ell2(ctx, 0, 0, 50, 50, null, 0); ctx.lineWidth = 10; ctx.strokeStyle = '#8a8a90'; ctx.stroke(); stroke(ctx, 3);
  for (let i = 0; i < 4; i++) { ctx.save(); ctx.rotate(.5 + i * .4); ctx.translate(0, 50); ell2(ctx, 0, 30, 20, 20, i % 2 ? PROP.brass : '#9a9aa2', 4); rr(ctx, -7, 46, 14, 120, 4); ctx.fillStyle = i % 2 ? PROP.brass : '#9a9aa2'; ctx.fill(); stroke(ctx, 4); rr(ctx, 7, 130, 22, 12, 2); ctx.fill(); stroke(ctx, 3); rr(ctx, 7, 150, 16, 10, 2); ctx.fill(); stroke(ctx, 3); ctx.restore(); } ctx.restore(); }
export function purse(ctx, x, y, s = 1, o = {}) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); shadowE(ctx, 0, 90, 170, 16); polyP(ctx, [[-150, -20], [150, -20], [170, 80, 0, 90], [-170, 80, -150, -20]], '#5a2a1c', 6); rr(ctx, -150, -40, 300, 30, 10); ctx.fillStyle = brassG(ctx, 0, -40, 0, -10); ctx.fill(); stroke(ctx, 5);
  ell2(ctx, -20, -50, 14, 14, PROP.brassHi, 4); ell2(ctx, 20, -50, 14, 14, PROP.brassHi, 4); if (o.open) for (let i = 0; i < 3; i++) ell2(ctx, -50 + i * 50, -24, 30, 10, PROP.brassHi, 3); ctx.restore(); }
// настольная табличка: латунный брусок с текстом ('PRESIDENT · ERIE RAILWAY', 'ASST. TREASURER · NEW YORK', 'WESTERN UNION', 'UNION PACIFIC', 'ERIE RAILWAY · OFFICES', 'J. FISK, Jr.'); (x, y) — низ-центр
export function deskSign(ctx, x, y, s = 1, text = 'PRESIDENT · ERIE RAILWAY') { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.font = BOARD_FONT(50); const w = ctx.measureText(text).width + 90;
  shadowE(ctx, 0, 0, w / 2 + 20, 14); polyP(ctx, [[-w / 2 - 10, 0], [w / 2 + 10, 0], [w / 2, -24], [-w / 2, -24]], PROP.woodLo, 5); rr(ctx, -w / 2, -110, w, 90, 8); ctx.fillStyle = brassG(ctx, 0, -110, 0, -20); ctx.fill(); stroke(ctx, 5);
  fitText(ctx, text, 0, -63, w - 60, 48, BOARD_FONT, '#2a1a10'); ctx.restore(); }
// сертификат акции: рамка-гильош, шапка o.title ('ERIE RAILWAY · SHARE'), пустая печать, номер-каракули; o.n — сколько листов в стопке позади
export function shareCert(ctx, x, y, s = 1, o = {}) { ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot ?? .02); ctx.scale(s, s); for (let i = o.n ?? 0; i > 0; i--) { rr(ctx, -400 + i * 6, -260 + i * 8, 800, 520, 6); ctx.fillStyle = i % 2 ? '#e4d4b0' : '#d8c8a0'; ctx.fill(); stroke(ctx, 2); }
  rr(ctx, -400, -260, 800, 520, 6); ctx.fillStyle = paperG(ctx, -400, -260, 400, 260); ctx.fill(); stroke(ctx, 5); rr(ctx, -370, -230, 740, 460, 4); ctx.lineWidth = 10; ctx.strokeStyle = '#6a7a5a'; ctx.stroke();
  for (let i = 0; i < 46; i++) { const a = i / 46 * TAU; line(ctx, [[Math.cos(a) * 330 * 1.05, Math.sin(a) * 200], [Math.cos(a + .2) * 340 * 1.05, Math.sin(a + .2) * 210]], 1.5, 'rgba(70,90,60,.35)'); }
  fitText(ctx, o.title || 'ERIE RAILWAY · SHARE', 0, -150, 620, 54, BOARD_FONT, PROP.sepia); line(ctx, [[-260, -100], [260, -100]], 3, PROP.sepia);
  ell2(ctx, 230, 120, 70, 70, 'rgba(160,40,40,.25)', 3); for (let k = 0; k < 3; k++) scribble(ctx, -300, -20 + k * 50, 380 - k * 60, k); scribble(ctx, -300, 170, 200, 4); ctx.restore(); }
// ручной пресс: станина, винт, плита; o.u 0..1 — плита опущена; из-под пресса выходит лист
export function handPress(ctx, x, y, s = 1, o = {}) { const u = ease(o.u ?? 0); ctx.save(); ctx.translate(x, y); ctx.scale(s, s); shadowE(ctx, 0, 0, 340, 26, .5);
  rr(ctx, -300, -60, 600, 60, 8); ctx.fillStyle = '#2a2a2e'; ctx.fill(); stroke(ctx, 6); for (const sd of [-1, 1]) { rr(ctx, sd * 240 - 30, -560, 60, 520, 8); ctx.fillStyle = '#2e2e34'; ctx.fill(); stroke(ctx, 6); }
  rr(ctx, -270, -600, 540, 70, 10); ctx.fillStyle = '#3a3a40'; ctx.fill(); stroke(ctx, 6); rr(ctx, -20, -560, 40, 200 + u * 120, 4); ctx.fillStyle = '#9a9aa2'; ctx.fill(); stroke(ctx, 4); for (let k = 0; k < 8; k++) line(ctx, [[-18, -540 + k * 24], [18, -530 + k * 24]], 3, PROP.ink);
  rr(ctx, -200, -360 + u * 120, 400, 50, 6); ctx.fillStyle = '#4a4a52'; ctx.fill(); stroke(ctx, 5); line(ctx, [[-180, -630], [180, -570]], 16, PROP.brass); stroke(ctx, 0); ell2(ctx, -180, -630, 22, 22, PROP.brassHi, 4); ell2(ctx, 180, -570, 22, 22, PROP.brassHi, 4);
  rr(ctx, -190, -100, 380, 40, 3); ctx.fillStyle = PROP.paper; ctx.fill(); stroke(ctx, 3); ctx.restore(); }
// штамп с ручкой: o.text ('LEGAL'), o.down 0..1 — опускается, o.imprint 0..1 — оттиск на бумаге под ним
export function rubberStamp(ctx, x, y, s = 1, o = {}) { const d = ease(o.down ?? 0), text = o.text || 'LEGAL'; ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  if (o.imprint) { ctx.save(); ctx.globalAlpha = clamp(o.imprint) * .9; ctx.rotate(-.08); rr(ctx, -190, -60, 380, 120, 10); ctx.lineWidth = 9; ctx.strokeStyle = '#a8302a'; ctx.stroke(); fitText(ctx, text, 0, 4, 330, 84, BOARD_FONT, '#a8302a'); ctx.restore(); }
  ctx.translate(0, -220 * (1 - d) - 20); rr(ctx, -200, -50, 400, 50, 6); ctx.fillStyle = '#3a2a20'; ctx.fill(); stroke(ctx, 5); rr(ctx, -170, -150, 340, 100, 10); ctx.fillStyle = PROP.wood; ctx.fill(); stroke(ctx, 5);
  rr(ctx, -40, -330, 80, 180, 20); ctx.fill(); stroke(ctx, 5); ell2(ctx, 0, -340, 70, 50, PROP.woodHi, 5); ctx.restore(); }
// лист-документ: o.title (шапка шрифтом табло), o.lines — строк каракулями, o.text — строка крупно (табло), o.sig — подпись-каракуля, o.smear — строки смазаны (письмо Джулии),
// o.hand — первая строка почерком ('Dear General,'), o.under ['GOLD'] — слово крупно почерком, дважды подчёркнутое; o.w / o.h; o.seal — красная печать в углу
export function docSheet(ctx, x, y, s = 1, o = {}) { const w = o.w || 600, h = o.h || 800; ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot ?? .02); ctx.scale(s, s); ctx.fillStyle = 'rgba(20,10,6,.35)'; ctx.fillRect(-w / 2 + 14, -h / 2 + 16, w, h);
  rr(ctx, -w / 2, -h / 2, w, h, 4); ctx.fillStyle = paperG(ctx, -w / 2, -h / 2, w / 2, h / 2); ctx.fill(); stroke(ctx, 4); let yy = -h / 2 + 90;
  if (o.title) { fitText(ctx, o.title, 0, yy, w - 80, o.titlePx || 58, BOARD_FONT, PROP.sepia); yy += 50; line(ctx, [[-w / 2 + 50, yy], [w / 2 - 50, yy]], 3, PROP.sepia); yy += 60; }
  if (o.hand) { ctx.font = HAND_FONT(46); ctx.fillStyle = '#2a1a10'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText(o.hand, -w / 2 + 50, yy); yy += 70; }
  if (o.text) { fitText(ctx, o.text, 0, yy + 10, w - 80, o.textPx || 52, BOARD_FONT, '#2a1a10'); yy += 90; }
  for (let k = 0; k < (o.lines ?? 5); k++) { if (o.smear) { ctx.save(); ctx.filter = 'blur(5px)'; scribble(ctx, -w / 2 + 50, yy, w - 120 - (k % 3) * 60, k, 'rgba(42,26,16,.55)', 12); ctx.restore(); } else scribble(ctx, -w / 2 + 50, yy, w - 120 - (k % 3) * 60, k); yy += 48;
    if (o.under && k === 1) { ctx.font = HAND_FONT(64); ctx.fillStyle = '#2a1a10'; ctx.textAlign = 'left'; const tw = ctx.measureText(o.under).width; ctx.fillText(o.under, -w / 2 + 120, yy + 14); line(ctx, [[-w / 2 + 116, yy + 44], [-w / 2 + 124 + tw, yy + 40]], 4, '#2a1a10'); line(ctx, [[-w / 2 + 112, yy + 56], [-w / 2 + 130 + tw, yy + 54]], 4, '#2a1a10'); yy += 90; } }
  if (o.big) fitText(ctx, o.big, 0, yy + 40, w - 80, o.bigPx || 120, BOARD_FONT, o.bigCol || '#2a1a10');
  if (o.sig) scribble(ctx, w / 2 - 260, h / 2 - 80, 200, 3, '#2a1a10', 22);
  if (o.seal) ell2(ctx, -w / 2 + 110, h / 2 - 110, 54, 54, 'rgba(168,48,42,.85)', 4);
  ctx.restore(); }
// чек: o.amount ('$10,000' | '$100,000'), каракули-получатель, подпись
export function cheque(ctx, x, y, s = 1, o = {}) { ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot ?? -.03); ctx.scale(s, s); ctx.fillStyle = 'rgba(20,10,6,.35)'; ctx.fillRect(-420 + 12, -170 + 14, 840, 340);
  rr(ctx, -420, -170, 840, 340, 6); ctx.fillStyle = '#e8e4cc'; ctx.fill(); stroke(ctx, 4); rr(ctx, -400, -150, 800, 300, 4); ctx.lineWidth = 4; ctx.strokeStyle = '#7a8a6a'; ctx.stroke();
  for (let i = 0; i < 20; i++) line(ctx, [[-400 + i * 40, -150], [-380 + i * 40, 150]], 1, 'rgba(90,110,80,.18)');
  scribble(ctx, -360, -60, 380, 1); line(ctx, [[-360, -50], [100, -50]], 2, 'rgba(42,26,16,.4)'); rr(ctx, 120, -100, 260, 90, 6); ctx.fillStyle = '#f4efe0'; ctx.fill(); stroke(ctx, 3);
  fitText(ctx, o.amount || '$10,000', 250, -54, 230, 56, BOARD_FONT, '#2a1a10'); scribble(ctx, -360, 40, 440, 3); scribble(ctx, 100, 110, 240, 5, '#2a1a10', 18); ctx.restore(); }
// пачка облигаций: перевязанная стопка, верхний лист с шапкой o.title ('BONDS · $250,000')
export function bondStack(ctx, x, y, s = 1, o = {}) { ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot ?? .03); ctx.scale(s, s); for (let i = 12; i > 0; i--) { rr(ctx, -360 + (i % 2) * 3, -230 + i * 5, 720, 460, 4); ctx.fillStyle = i % 2 ? '#e4d8b4' : '#d4c49c'; ctx.fill(); stroke(ctx, 1.5); }
  rr(ctx, -360, -230, 720, 460, 4); ctx.fillStyle = paperG(ctx, -360, -230, 360, 230); ctx.fill(); stroke(ctx, 4); rr(ctx, -330, -200, 660, 400, 4); ctx.lineWidth = 8; ctx.strokeStyle = '#8a6a3a'; ctx.stroke();
  fitText(ctx, o.title || 'BONDS · $250,000', 0, -110, 580, 60, BOARD_FONT, PROP.sepia); for (let k = 0; k < 3; k++) scribble(ctx, -260, 0 + k * 46, 500 - k * 80, k);
  rr(ctx, -30, -240, 60, 540, 4); ctx.fillStyle = '#8a1c24'; ctx.fill(); stroke(ctx, 4); ctx.restore(); }
// записка: o.text ('BUY', 'SELL', 'SELL / ALL', 'No.', 'Yes.'), почерком (o.hand) или шрифтом табло; o.torn 0..1 — порвана пополам (12.05)
export function note(ctx, x, y, s = 1, o = {}) { const text = o.text || 'BUY', tr = clamp(o.torn || 0); ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot ?? -.05); ctx.scale(s, s);
  const half = (sd) => { ctx.save(); ctx.translate(sd * tr * 90, tr * 40 * sd); ctx.rotate(sd * tr * .25); ctx.beginPath(); ctx.rect(sd < 0 ? -300 : sd > 0 ? 0 : -300, -200, sd ? 300 : 600, 400); ctx.clip();
    ctx.fillStyle = 'rgba(20,10,6,.35)'; ctx.fillRect(-260 + 10, -170 + 12, 520, 340); rr(ctx, -260, -170, 520, 340, 4); ctx.fillStyle = paperG(ctx, -260, -170, 260, 170); ctx.fill(); stroke(ctx, 4);
    if (o.hand) { ctx.font = HAND_FONT(o.px || 120); ctx.fillStyle = '#2a1a10'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; const w = ctx.measureText(text).width, k = Math.min(1, 440 / w); ctx.save(); ctx.scale(k, 1); ctx.fillText(text, 0, 0); ctx.restore(); }
    else fitText(ctx, text, 0, 4, 440, o.px || 130, BOARD_FONT, '#2a1a10'); if (o.sig !== false) scribble(ctx, 60, 130, 140, 2, '#2a1a10', 14); ctx.restore(); };
  if (tr > 0) { half(-1); half(1); line(ctx, [[0, -170], [12, -100], [-8, -20], [10, 60], [0, 170]], 0, 'rgba(0,0,0,0)'); } else half(0);
  ctx.restore(); }
// свиток-список Фиска: o.count ('250') — счётчик строк в углу, o.marks — сколько пометок «160» на полях, o.u — развёрнутость
export function scrollList(ctx, x, y, s = 1, o = {}) { const u = ease(o.u ?? 1), H0 = 160 + 760 * u; ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = 'rgba(20,10,6,.35)'; ctx.fillRect(-240, -H0 / 2 + 20, 500, H0);
  rr(ctx, -250, -H0 / 2, 500, H0, 4); ctx.fillStyle = paperG(ctx, 0, -H0 / 2, 0, H0 / 2); ctx.fill(); stroke(ctx, 4); ctx.save(); ctx.beginPath(); ctx.rect(-250, -H0 / 2, 500, H0); ctx.clip();
  for (let k = 0; k < 40; k++) { const yy = -H0 / 2 + 60 + k * 34; if (yy > H0 / 2 - 40) break; scribble(ctx, -200, yy, 260 - (k % 4) * 30, k, 'rgba(42,26,16,.55)', 8); if (k < (o.marks ?? 6)) fitText(ctx, o.mark || '160', 170, yy - 6, 90, 30, BOARD_FONT, '#8a1c24'); } ctx.restore();
  for (const sd of [-1, 1]) { rr(ctx, -270, sd * H0 / 2 - 30, 540, 60, 30); ctx.fillStyle = '#c8b088'; ctx.fill(); stroke(ctx, 4); }
  if (o.count) { rr(ctx, 120, -H0 / 2 - 140, 220, 100, 8); ctx.fillStyle = brassG(ctx, 0, -H0 / 2 - 140, 0, -H0 / 2 - 40); ctx.fill(); stroke(ctx, 4); rr(ctx, 134, -H0 / 2 - 128, 192, 76, 6); ctx.fillStyle = PROP.slate; ctx.fill(); fitText(ctx, o.count, 230, -H0 / 2 - 88, 170, 56, BOARD_FONT, PROP.chalk); }
  ctx.restore(); }
// расписка: o.text ('135' — крупно), o.stamp ('SETTLE AT 148') — красный штамп поперёк, o.label (мелко сверху, напр. 'claims')
export function receipt(ctx, x, y, s = 1, o = {}) { ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot ?? .04); ctx.scale(s, s); ctx.fillStyle = 'rgba(20,10,6,.35)'; ctx.fillRect(-220 + 10, -280 + 12, 440, 560);
  rr(ctx, -220, -280, 440, 560, 4); ctx.fillStyle = paperG(ctx, 0, -280, 0, 280); ctx.fill(); stroke(ctx, 4); for (let i = 0; i < 12; i++) line(ctx, [[-220 + i * 40, 280], [-200 + i * 40, 268]], 3, PROP.ink);
  if (o.label) fitText(ctx, o.label, 0, -220, 360, 40, px => SERIF(px, 'italic'), PROP.sepia); scribble(ctx, -170, -150, 300, 1); fitText(ctx, o.text || '135', 0, -20, 360, 150, BOARD_FONT, '#2a1a10'); scribble(ctx, -170, 120, 260, 3);
  if (o.stamp) { ctx.save(); ctx.globalAlpha = clamp(o.k ?? 1); ctx.rotate(-.18); rr(ctx, -200, 140, 400, 90, 8); ctx.lineWidth = 7; ctx.strokeStyle = '#a8302a'; ctx.stroke(); fitText(ctx, o.stamp, 0, 186, 360, 52, BOARD_FONT, '#a8302a'); ctx.restore(); } ctx.restore(); }
// саквояж: кожа, латунные застёжки, o.open — раскрыт, внутри пачки гринбеков
export function satchel(ctx, x, y, s = 1, o = {}) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); shadowE(ctx, 0, 6, 300, 24, .5);
  if (o.open) { polyP(ctx, [[-260, -220], [260, -220], [300, -330], [-300, -330]], '#4a2a1a', 6); for (let i = 0; i < 4; i++) greenbacks(ctx, -180 + i * 120, -240, .5, { n: 4, rot: (i - 1.5) * .12 }); }
  polyP(ctx, [[-280, 0], [280, 0], [300, -220], [-300, -220]], '#6a3a20', 6); line(ctx, [[-280, -110], [280, -110]], 3, 'rgba(255,220,180,.2)'); line(ctx, [[-140, -230], [-120, -330, 0, -340], [120, -330, 140, -230]], 22, PROP.ink); line(ctx, [[-140, -230], [-120, -330, 0, -340], [120, -330, 140, -230]], 14, '#5a2a14');
  for (const sd of [-1, 1]) { rr(ctx, sd * 150 - 26, -240, 52, 44, 6); ctx.fillStyle = brassG(ctx, 0, -240, 0, -196); ctx.fill(); stroke(ctx, 4); } ctx.restore(); }
// лодка с фонарём на шесте, вёсла (o.row — фаза гребли); (x, y) — ватерлиния-центр
export function rowboat(ctx, x, y, s = 1, t = 0, o = {}) { ctx.save(); ctx.translate(x, y); ctx.scale(s * (o.facing || 1), s); const r = Math.sin((o.row ?? t) * 3);
  for (const sd of [-1, 1]) line(ctx, [[sd * 40, -60], [sd * 60 + r * 60, 50]], 12, '#6a4a2a');
  polyP(ctx, [[-320, -70], [320, -70], [260, 10, 160, 30], [-200, 30, -300, 10]], '#5a3a22', 6); line(ctx, [[-300, -60], [300, -60]], 8, '#8a5a32'); line(ctx, [[260, -70], [270, -300]], 8, PROP.ink);
  rr(ctx, 248, -340, 50, 60, 8); ctx.fillStyle = 'rgba(255,210,120,.95)'; ctx.fill(); stroke(ctx, 4); const g = ctx.createRadialGradient(272, -310, 5, 272, -310, 220); g.addColorStop(0, 'rgba(255,200,120,.5)'); g.addColorStop(1, 'rgba(255,200,120,0)'); ctx.fillStyle = g; ctx.fillRect(40, -530, 460, 440);
  ctx.globalAlpha = .4; for (let i = 0; i < 3; i++) line(ctx, [[-260 + i * 40, 50 + i * 10], [260 - i * 30, 52 + i * 10]], 4, 'rgba(255,210,150,.6)'); ctx.restore(); }
// сходни с доской-указателем: o.text ('TO FALL RIVER'); (x, y) — нижний край сходней
export function gangplank(ctx, x, y, s = 1, o = {}) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); polyP(ctx, [[-120, 0], [120, 0], [80, -400], [-80, -400]], '#7a5232', 6); for (let k = 0; k < 9; k++) line(ctx, [[-110 + k * 4.4, -k * 44], [110 - k * 4.4, -k * 44]], 4, PROP.ink);
  for (const sd of [-1, 1]) { line(ctx, [[sd * 130, 0], [sd * 90, -400]], 8, '#5a3a22'); line(ctx, [[sd * 130, -150], [sd * 90, -560]], 6, '#c8a878'); }
  line(ctx, [[-220, 0], [-220, -300]], 14, '#5a3a22'); rr(ctx, -420, -400, 400, 110, 8); ctx.fillStyle = '#e8dcc0'; ctx.fill(); stroke(ctx, 5); fitText(ctx, o.text || 'TO FALL RIVER', -220, -344, 350, 54, BOARD_FONT, '#2a1a10'); ctx.restore(); }
// медаль на ленте; песочные часы (o.u — сколько пересыпалось); цилиндр (o.rot, o.roll — катится); веер (o.open 0..1); кепка; модель кораблика
export function medal(ctx, x, y, s = 1) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); polyP(ctx, [[-50, -200], [50, -200], [40, -40], [0, -10], [-40, -40]], '#2a3a6a', 5); for (const k of [-16, 16]) line(ctx, [[k, -196], [k * .8, -40]], 8, '#8a1c24');
  ell2(ctx, 0, 70, 90, 90, brassG(ctx, -90, -20, 90, 160), 6); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU - Math.PI / 2, r = i % 2 ? 30 : 64; i ? ctx.lineTo(Math.cos(a) * r, 70 + Math.sin(a) * r) : (ctx.beginPath(), ctx.moveTo(Math.cos(a) * r, 70 + Math.sin(a) * r)); } ctx.closePath(); ctx.fillStyle = PROP.brassHi; ctx.fill(); stroke(ctx, 3); ctx.restore(); }
export function hourglass(ctx, x, y, s = 1, o = {}) { const u = clamp(o.u ?? .4); ctx.save(); ctx.translate(x, y); ctx.scale(s, s); for (const sd of [-1, 1]) { rr(ctx, -150, sd * 240 - 20, 300, 40, 8); ctx.fillStyle = PROP.wood; ctx.fill(); stroke(ctx, 5); }
  for (const sd of [-1, 1]) line(ctx, [[sd * 130, -220], [sd * 130, 220]], 12, PROP.woodLo);
  polyP(ctx, [[-100, -220], [100, -220], [20, -10], [20, 10], [100, 220], [-100, 220], [-20, 10], [-20, -10]], 'rgba(220,235,240,.25)', 5);
  polyP(ctx, [[-100 + 80 * u, -220 + 210 * u], [100 - 80 * u, -220 + 210 * u], [20, -10], [-20, -10]], '#d8b878', 0); polyP(ctx, [[-100, 220], [100, 220], [0, 220 - 200 * u]], '#d8b878', 0); line(ctx, [[0, -10], [0, 220 - 200 * u]], 3, '#d8b878'); ctx.restore(); }
export function topHatProp(ctx, x, y, s = 1, o = {}) { ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot || 0); ctx.scale(s, s); shadowE(ctx, 0, 10, 160, 16);
  polyP(ctx, [[-90, 0], [-84, -220], [84, -220], [90, 0]], '#1a1618', 6); ell2(ctx, 0, -220, 84, 22, '#2a2428', 5); rr(ctx, -90, -60, 180, 36, 2); ctx.fillStyle = '#4a2e50'; ctx.fill(); ell2(ctx, 0, 0, 150, 30, '#141012', 6); line(ctx, [[-50, -200], [-46, -80]], 9, 'rgba(255,255,255,.18)'); ctx.restore(); }
export function fanProp(ctx, x, y, s = 1, o = {}) { const op = ease(o.open ?? 1); ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot || 0); ctx.scale(s, s); const a0 = -Math.PI / 2 - 1.2 * op, a1 = -Math.PI / 2 + 1.2 * op;
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, 220, a0, a1); ctx.closePath(); ctx.fillStyle = o.col || '#6a3a4a'; ctx.fill(); stroke(ctx, 5); for (let i = 0; i <= 10; i++) { const a = a0 + (a1 - a0) * i / 10; line(ctx, [[0, 0], [Math.cos(a) * 220, Math.sin(a) * 220]], 3, 'rgba(255,230,200,.4)'); }
  ctx.beginPath(); ctx.arc(0, 0, 220, a0, a1); ctx.lineWidth = 12; ctx.strokeStyle = '#f2ebdc'; ctx.stroke(); ell2(ctx, 0, 0, 14, 14, PROP.brass, 3); ctx.restore(); }
export function capProp(ctx, x, y, s = 1, o = {}) { ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot || 0); ctx.scale(s, s); ctx.beginPath(); ctx.ellipse(0, 0, 130, 80, 0, Math.PI, TAU); ctx.closePath(); ctx.fillStyle = o.col || '#4a4038'; ctx.fill(); stroke(ctx, 6); polyP(ctx, [[-20, 0], [150, 0], [170, 24], [-10, 20]], '#141010', 5); ell2(ctx, 0, -78, 12, 8, '#141010', 3); ctx.restore(); }
export function shipModel(ctx, x, y, s = 1) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); rr(ctx, -260, -20, 520, 40, 6); ctx.fillStyle = PROP.woodLo; ctx.fill(); stroke(ctx, 5); polyP(ctx, [[-240, -120], [240, -120], [180, -40], [-200, -40]], '#3a2a1e', 5);
  for (const mx of [-120, 0, 120]) { line(ctx, [[mx, -120], [mx, -440]], 7, PROP.ink); for (let k = 0; k < 3; k++) polyP(ctx, [[mx - 70 + k * 10, -400 + k * 90], [mx + 70 - k * 10, -400 + k * 90], [mx + 60 - k * 10, -330 + k * 90], [mx - 60 + k * 10, -330 + k * 90]], '#efe4cc', 3); }
  line(ctx, [[-240, -120], [-360, -260]], 5, PROP.ink); ctx.restore(); }
// шампанское: бутылка (o.pop 0..1 — пробка вылетает, пена), бокал (o.fill 0..1), пробка отдельно
export function champagne(ctx, x, y, s = 1, o = {}) { const p = clamp(o.pop || 0); ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot || 0); ctx.scale(s, s); shadowE(ctx, 0, 0, 80, 12);
  polyP(ctx, [[-70, 0], [-70, -300], [-30, -360], [-24, -470], [24, -470], [30, -360], [70, -300], [70, 0]], '#1e3a26', 6); polyP(ctx, [[-28, -400], [28, -400], [24, -480], [-24, -480]], '#d8b25a', 4); rr(ctx, -66, -240, 132, 110, 6); ctx.fillStyle = '#efe4cc'; ctx.fill(); stroke(ctx, 4);
  line(ctx, [[-46, -290], [-46, -40]], 10, 'rgba(255,255,255,.2)');
  if (p > 0) { ctx.save(); ctx.translate(0, -480 - 300 * p); ctx.rotate(p * 6); rr(ctx, -20, -30, 40, 50, 8); ctx.fillStyle = '#c8a878'; ctx.fill(); stroke(ctx, 4); ctx.restore(); for (let i = 0; i < 10; i++) ell2(ctx, Math.sin(i * 2.1) * 40 * p, -490 - i * 22 * p, 14 - i, 12 - i, 'rgba(250,246,230,.9)', 2); }
  else { rr(ctx, -22, -520, 44, 46, 8); ctx.fillStyle = '#c8a878'; ctx.fill(); stroke(ctx, 4); } ctx.restore(); }
export function glassProp(ctx, x, y, s = 1, o = {}) { const f = clamp(o.fill ?? .7); ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ell2(ctx, 0, 0, 60, 12, 'rgba(220,235,240,.3)', 4); line(ctx, [[0, 0], [0, -120]], 6, PROP.ink); line(ctx, [[0, 0], [0, -120]], 3, 'rgba(220,235,240,.7)');
  polyP(ctx, [[-50, -320], [50, -320], [30, -140], [0, -120], [-30, -140]], 'rgba(220,235,240,.25)', 5); if (f > 0) polyP(ctx, [[-50 + 20 * (1 - f), -140 - 180 * f], [50 - 20 * (1 - f), -140 - 180 * f], [30, -140], [0, -122], [-30, -140]], o.col || 'rgba(240,210,120,.85)', 0);
  if (o.col == null) for (let i = 0; i < 4; i++) ell2(ctx, -10 + i * 8, -170 - i * 30, 3, 3, 'rgba(255,255,255,.8)', 0); line(ctx, [[-30, -300], [-20, -170]], 5, 'rgba(255,255,255,.5)'); ctx.restore(); }
// стол сверху (скатерть): o.items — массив { k: 'salt'|'bread'|'crumbs'|'glass'|'plate'|'coin', x, y } в координатах скатерти (центр 0,0; поле ±800 × ±440)
export function tableTop(ctx, x, y, s = 1, o = {}) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); rr(ctx, -880, -500, 1760, 1000, 20); ctx.fillStyle = '#efe6d2'; ctx.fill(); stroke(ctx, 6);
  for (let i = -7; i <= 7; i++) line(ctx, [[i * 120, -500], [i * 120, 500]], 2, 'rgba(160,140,110,.18)'); for (let j = -4; j <= 4; j++) line(ctx, [[-880, j * 120], [880, j * 120]], 2, 'rgba(160,140,110,.18)');
  for (const it of o.items || []) { const X = it.x, Y = it.y;
    if (it.k === 'plate') { ell2(ctx, X, Y, 150, 150, '#f8f4ea', 5); ell2(ctx, X, Y, 100, 100, null, 3); }
    if (it.k === 'salt') { ell2(ctx, X, Y, 46, 46, '#c8ccd0', 5); ell2(ctx, X, Y, 30, 30, '#f8f8f4', 3); for (let i = 0; i < 6; i++) ell2(ctx, X - 10 + i * 4, Y - 6 + (i % 2) * 8, 2, 2, '#a8a8a8', 0); }
    if (it.k === 'bread') { ell2(ctx, X, Y, 170, 110, '#8a5a2a', 6); for (let i = 0; i < 6; i++) line(ctx, [[X - 150 + i * 50, Y - 90], [X - 130 + i * 50, Y + 90]], 4, 'rgba(40,20,8,.4)'); ell2(ctx, X - 40, Y - 10, 70, 44, '#d8a060', 4); ell2(ctx, X + 50, Y + 20, 60, 40, '#c89050', 4); }
    if (it.k === 'crumbs') for (let i = 0; i < 18; i++) ell2(ctx, X + Math.sin(i * 2.7) * 90, Y + Math.cos(i * 1.9) * 60, 5 + (i % 3) * 2, 4 + (i % 2) * 2, '#c89050', 1.5);
    if (it.k === 'glass') { ell2(ctx, X, Y, 54, 54, 'rgba(220,235,240,.3)', 5); ell2(ctx, X, Y, 40, 40, it.wine ? 'rgba(120,20,30,.7)' : 'rgba(240,210,120,.6)', 2); }
    if (it.k === 'coin') coin(ctx, X, Y, .5, { flat: 1 }); }
  ctx.restore(); }
// монета: o.rot 0..1 — оборот вокруг вертикали (ребро при .25/.75), o.silver — серебряный двойник, o.flat — вид сверху; блик
export function coin(ctx, x, y, s = 1, o = {}) { const ph = (o.rot ?? 0) * TAU, sx = o.flat ? 1 : Math.cos(ph), w = Math.abs(sx); ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const C0 = o.silver ? ['#f4f4f8', '#c8c8d0', '#7a7a86'] : ['#fff0b0', PROP.brass, PROP.brassLo]; const edgeW = 24 * Math.abs(Math.sin(ph)) * (o.flat ? 0 : 1);
  if (edgeW > 1) { rr(ctx, -120 * w - edgeW / 2, -120, 240 * w + edgeW, 240, 120 * w + 2); ctx.fillStyle = C0[2]; ctx.fill(); stroke(ctx, 5); for (let k = -110; k < 110; k += 12) line(ctx, [[sx > 0 ? 120 * w : -120 * w, k], [(sx > 0 ? 120 * w : -120 * w) + Math.sign(sx || 1) * edgeW / 2, k]], 2, 'rgba(26,18,16,.5)'); }
  const g = ctx.createLinearGradient(-120, -120, 120, 120); g.addColorStop(0, C0[0]); g.addColorStop(.5, C0[1]); g.addColorStop(1, C0[2]); ell2(ctx, 0, 0, Math.max(2, 120 * w), 120, g, 6);
  if (w > .3) { ell2(ctx, 0, 0, 96 * w, 96, null, 3); for (let i = 0; i < 13; i++) { const a = i / 13 * TAU; ell2(ctx, Math.cos(a) * 80 * w, Math.sin(a) * 80, 5 * w, 5, C0[0], 0); } ell2(ctx, -8 * w, -4, 40 * w, 46, 'rgba(26,18,16,.12)', 0); }
  ctx.globalCompositeOperation = 'lighter'; line(ctx, [[-60 * w, -80], [-20 * w, -96]], 10, 'rgba(255,255,255,.4)'); ctx.restore(); }
// монета на нитке (качается); o.broken 0..1 — нитка оборвана, монета падает; (x, y) — точка подвеса
export function coinOnThread(ctx, x, y, s = 1, t = 0, o = {}) { const b = clamp(o.broken || 0), a = Math.sin(t * 2) * .12, L = 360; ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const ex = Math.sin(a) * L, ey = Math.cos(a) * L; if (b <= 0) { line(ctx, [[0, 0], [ex, ey]], 3, '#e8dcc0'); coin(ctx, ex, ey + 110, .9, { rot: (t * .3) % 1 }); }
  else { line(ctx, [[0, 0], [ex * .5, ey * .5 + 10]], 3, '#e8dcc0'); line(ctx, [[ex * .5 + 6, ey * .5 + 14], [ex * .5 + 12, ey * .5 + 26]], 2, '#e8dcc0'); line(ctx, [[ex, ey + 400 * b * b - 40], [ex + 8, ey + 400 * b * b]], 3, '#e8dcc0'); coin(ctx, ex, ey + 110 + 400 * b * b, .9, { rot: b * 2 }); }
  ctx.restore(); }
// окошко кассы с заслонкой: o.shut 0..1 — заслонка опущена; рамка латунь/дерево, решётка
export function cashWindow(ctx, x, y, s = 1, o = {}) { const sh = ease(o.shut ?? 0); ctx.save(); ctx.translate(x, y); ctx.scale(s, s); rr(ctx, -420, -320, 840, 640, 10); ctx.fillStyle = PROP.wood; ctx.fill(); stroke(ctx, 6);
  rr(ctx, -260, -220, 520, 360, 8); ctx.fillStyle = '#2a1a10'; ctx.fill(); stroke(ctx, 5); const g = ctx.createRadialGradient(0, -40, 10, 0, -40, 300); g.addColorStop(0, 'rgba(255,210,140,.6)'); g.addColorStop(1, 'rgba(255,210,140,0)'); ctx.fillStyle = g; ctx.fillRect(-260, -220, 520, 360);
  ctx.save(); ctx.beginPath(); ctx.rect(-260, -220, 520, 360); ctx.clip(); rr(ctx, -260, -220, 520, 360 * sh, 0); ctx.fillStyle = PROP.woodHi; ctx.fill(); stroke(ctx, 5); for (let k = 0; k < 6; k++) line(ctx, [[-260, -220 + k * 60 * sh], [260, -220 + k * 60 * sh]], 3, 'rgba(26,18,16,.4)'); ctx.restore();
  for (let k = -5; k <= 5; k++) line(ctx, [[k * 46, -220], [k * 46, 140]], 6, PROP.brass); polyP(ctx, [[-340, 140], [340, 140], [380, 220], [-380, 220]], PROP.woodHi, 5); ctx.restore(); }
// решётка хранилища: бирка o.text ('U.S. TREASURY · $100,000,000'), крупный ключ (bigKey), тележка со слитками (bullionCart, o.n — слитков)
export function grilleTag(ctx, x, y, s = 1, text = 'U.S. TREASURY · $100,000,000') { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.font = BOARD_FONT(48); const w = ctx.measureText(text).width + 90; for (const sd of [-1, 1]) line(ctx, [[sd * (w / 2 - 40), -60], [sd * (w / 2 - 80), -140]], 5, '#6a6a70');
  rr(ctx, -w / 2, -60, w, 120, 10); ctx.fillStyle = brassG(ctx, 0, -60, 0, 60); ctx.fill(); stroke(ctx, 5); for (const sd of [-1, 1]) ell2(ctx, sd * (w / 2 - 30), -30, 8, 8, PROP.brassLo, 3); fitText(ctx, text, 0, 6, w - 70, 48, BOARD_FONT, '#2a1a10'); ctx.restore(); }
export function bigKey(ctx, x, y, s = 1, o = {}) { ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot || 0); ctx.scale(s, s); ell2(ctx, -220, 0, 70, 70, brassG(ctx, -290, -70, -150, 70), 6); ell2(ctx, -220, 0, 34, 34, '#2a1a10', 4);
  rr(ctx, -160, -16, 380, 32, 8); ctx.fillStyle = brassG(ctx, 0, -16, 0, 16); ctx.fill(); stroke(ctx, 5); polyP(ctx, [[150, 16], [220, 16], [220, 90], [190, 90], [190, 60], [170, 60], [170, 90], [150, 90]], PROP.brass, 5); ctx.restore(); }
export function bullionCart(ctx, x, y, s = 1, o = {}) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); shadowE(ctx, 0, 0, 340, 22, .5); for (const sd of [-1, 1]) { ell2(ctx, sd * 220, -50, 50, 50, '#2a2a2e', 6); ell2(ctx, sd * 220, -50, 14, 14, '#6a6a70', 3); }
  rr(ctx, -320, -180, 640, 110, 8); ctx.fillStyle = '#4a3a2a'; ctx.fill(); stroke(ctx, 6); line(ctx, [[320, -160], [440, -320]], 14, '#2a2a2e');
  const n = o.n ?? 9; for (let i = 0; i < n; i++) { const r = Math.floor(i / 4), c = i % 4, bx = -240 + c * 140 + r * 70, by = -200 - r * 50; polyP(ctx, [[bx - 60, by], [bx + 60, by], [bx + 44, by - 46], [bx - 44, by - 46]], brassG(ctx, 0, by - 46, 0, by), 4); line(ctx, [[bx - 36, by - 40], [bx + 10, by - 40]], 4, 'rgba(255,255,255,.4)'); } ctx.restore(); }
// графин и рюмка; серебряный поднос (o.items — 'card' визитка); нож для бумаг; пресс-папье; ящик стола с монетами (o.open 0..1)
export function decanter(ctx, x, y, s = 1, o = {}) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); shadowE(ctx, 0, 0, 110, 14); polyP(ctx, [[-110, 0], [-130, -150, -40, -230], [-30, -330], [30, -330], [40, -230], [130, -150, 110, 0]], 'rgba(220,235,240,.28)', 6);
  polyP(ctx, [[-118, -10], [-126, -110, -60, -150], [60, -150], [126, -110, 118, -10]], o.col || 'rgba(150,70,30,.75)', 0); ell2(ctx, 0, -360, 34, 34, 'rgba(220,235,240,.5)', 5); line(ctx, [[-70, -200], [-90, -40]], 8, 'rgba(255,255,255,.45)');
  if (o.glass !== false) glassProp(ctx, 260, 0, .55, { fill: .5, col: o.col || 'rgba(150,70,30,.75)' }); ctx.restore(); }
export function silverTray(ctx, x, y, s = 1, o = {}) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ell2(ctx, 0, 20, 330, 90, 'rgba(30,12,6,.4)', 0); const g = ctx.createLinearGradient(-320, -80, 320, 80); g.addColorStop(0, '#f4f4f8'); g.addColorStop(.5, '#b8b8c4'); g.addColorStop(1, '#6a6a76');
  ell2(ctx, 0, 0, 320, 86, g, 6); ell2(ctx, 0, -4, 270, 66, 'rgba(255,255,255,.15)', 3); if (o.card) { ctx.save(); ctx.rotate(-.1); rr(ctx, -110, -40, 220, 70, 4); ctx.fillStyle = '#f8f4ea'; ctx.fill(); stroke(ctx, 3); scribble(ctx, -80, -4, 150, 2); ctx.restore(); }
  if (o.envelope) envelope(ctx, 30, -14, .32, { seal: 1, flap: 1, rot: .08 }); ctx.restore(); }
export function paperKnife(ctx, x, y, s = 1, o = {}) { ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot ?? -.2); ctx.scale(s, s); polyP(ctx, [[-60, -14], [380, -6], [420, 0], [380, 6], [-60, 14]], '#d8d8e0', 4); rr(ctx, -220, -22, 170, 44, 14); ctx.fillStyle = brassG(ctx, 0, -22, 0, 22); ctx.fill(); stroke(ctx, 4); line(ctx, [[-40, -6], [360, -2]], 3, 'rgba(255,255,255,.7)'); ctx.restore(); }
export function paperweight(ctx, x, y, s = 1) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); shadowE(ctx, 0, 6, 120, 18); ctx.beginPath(); ctx.ellipse(0, -60, 110, 70, 0, Math.PI, TAU); ctx.lineTo(110, -10); ctx.quadraticCurveTo(0, 14, -110, -10); ctx.closePath(); ctx.fillStyle = 'rgba(200,220,230,.4)'; ctx.fill(); stroke(ctx, 5);
  ell2(ctx, 0, -50, 50, 30, 'rgba(160,40,50,.6)', 0); line(ctx, [[-60, -110], [-20, -124]], 8, 'rgba(255,255,255,.6)'); ctx.restore(); }
export function coinDrawer(ctx, x, y, s = 1, o = {}) { const op = ease(o.open ?? 1); ctx.save(); ctx.translate(x, y); ctx.scale(s, s); rr(ctx, -480, -300, 960, 200, 8); ctx.fillStyle = PROP.wood; ctx.fill(); stroke(ctx, 6);
  ctx.translate(0, 240 * op); polyP(ctx, [[-400, -260], [400, -260], [440, -100], [-440, -100]], '#3a1a10', 6); for (let i = 0; i < 26; i++) coin(ctx, -330 + (i * 97 % 660), -200 + (i * 53 % 80), .22, { flat: 1 });
  rr(ctx, -440, -100, 880, 120, 6); ctx.fillStyle = PROP.woodHi; ctx.fill(); stroke(ctx, 6); rr(ctx, -60, -60, 120, 36, 10); ctx.fillStyle = brassG(ctx, 0, -60, 0, -24); ctx.fill(); stroke(ctx, 4); ctx.restore(); }
// стол у перил под зелёным сукном до пола (фронт) и его изнанка (o.under — вид из-под стола: ножки, край сукна, ботинки — кодом в постановке)
export function baizeTable(ctx, x, y, s = 1, o = {}) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  if (o.under) { ctx.fillStyle = '#1a2a1a'; ctx.fillRect(-960, -540, 1920, 1080); const g = ctx.createLinearGradient(0, -540, 0, 540); g.addColorStop(0, 'rgba(60,90,50,.6)'); g.addColorStop(1, 'rgba(10,16,10,.95)'); ctx.fillStyle = g; ctx.fillRect(-960, -540, 1920, 1080);
    for (const sd of [-1, 1]) { rr(ctx, sd * 600 - 40, -540, 80, 1080, 8); ctx.fillStyle = PROP.woodLo; ctx.fill(); stroke(ctx, 6); } rr(ctx, -960, -540, 1920, 90, 0); ctx.fillStyle = '#2e4a2c'; ctx.fill();
    for (let i = 0; i < 24; i++) line(ctx, [[-960 + i * 84, 400], [-940 + i * 84, 540]], 8, 'rgba(46,74,44,.9)'); ctx.fillStyle = 'rgba(255,220,150,.12)'; ctx.fillRect(-960, 420, 1920, 120); ctx.restore(); return; }
  shadowE(ctx, 0, 0, 520, 30, .5); polyP(ctx, [[-480, -360], [480, -360], [500, 0], [-500, 0]], '#2e4a2c', 6); for (let i = -9; i <= 9; i++) line(ctx, [[i * 50, -340], [i * 52, -10]], 3, 'rgba(0,0,0,.18)');
  polyP(ctx, [[-500, -400], [500, -400], [480, -360], [-480, -360]], '#3e5a36', 5); rr(ctx, -500, -420, 1000, 30, 6); ctx.fillStyle = PROP.woodHi; ctx.fill(); stroke(ctx, 5); ctx.restore(); }
// книга (Эндрюса — без названия на обложке), пепельница с сигарой (cigarIn: true)
export function bookProp(ctx, x, y, s = 1, o = {}) { ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot ?? -.05); ctx.scale(s, s); shadowE(ctx, 0, 10, 300, 20);
  if (o.open) { for (const sd of [-1, 1]) { polyP(ctx, [[0, -10], [sd * 300, -30], [sd * 300, -400], [0, -380]], paperG(ctx, 0, -400, sd * 300, 0), 5); for (let k = 0; k < 9; k++) scribble(ctx, sd < 0 ? -270 : 30, -330 + k * 34, 230, k, 'rgba(42,26,16,.45)', 6); } ctx.restore(); return; }
  rr(ctx, -260, -380, 520, 380, 8); ctx.fillStyle = '#5a1c14'; ctx.fill(); stroke(ctx, 6); rr(ctx, -260, -380, 50, 380, 6); ctx.fillStyle = '#3a100a'; ctx.fill(); stroke(ctx, 4); rr(ctx, -150, -300, 330, 200, 6); stroke(ctx, 4, PROP.brass);
  for (let k = 0; k < 5; k++) line(ctx, [[260, -370 + k * 8], [266, -10]], 2, '#e8dcc0'); ctx.restore(); }
export function ashtray(ctx, x, y, s = 1, o = {}) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ell2(ctx, 0, 10, 200, 60, 'rgba(30,12,6,.4)', 0); ell2(ctx, 0, 0, 190, 56, brassG(ctx, 0, -56, 0, 56), 6); ell2(ctx, 0, -4, 140, 36, '#4a3a2a', 4);
  for (let i = 0; i < 5; i++) ell2(ctx, -60 + i * 30, -6, 16, 7, '#9a9a96', 2); if (o.cigarIn) { ctx.save(); ctx.rotate(-.15); rr(ctx, 40, -30, 220, 34, 16); ctx.fillStyle = '#7a4a26'; ctx.fill(); stroke(ctx, 4); ctx.fillStyle = '#c8a050'; ctx.fillRect(90, -30, 22, 34); ctx.restore(); } ctx.restore(); }
// мешок зерна с прорехой (o.spill 0..1 — зерно сыплется), весы у ворот (платформенные)
export function grainSack(ctx, x, y, s = 1, o = {}) { const sp = clamp(o.spill ?? .5); ctx.save(); ctx.translate(x, y); ctx.scale(s, s); shadowE(ctx, 0, 0, 220, 24);
  polyP(ctx, [[-180, 0], [-210, -200, -140, -330], [-40, -360], [60, -380, 140, -330], [210, -200, 180, 0]], '#c8b088', 6); line(ctx, [[-120, -340], [120, -350]], 12, '#8a6a3a'); polyP(ctx, [[-100, -400], [100, -400], [60, -350], [-60, -350]], '#c8b088', 5);
  polyP(ctx, [[60, -120], [110, -140], [120, -90], [70, -80]], '#3a2a1a', 3); for (let i = 0; i < 30 * sp; i++) ell2(ctx, 100 + Math.sin(i) * 20 + i * 3, -100 + i * 4, 6, 4, '#d8b860', 1.5);
  if (sp > .2) ell2(ctx, 190, -4, 90 * sp, 20 * sp, '#d8b860', 3); for (let k = 0; k < 5; k++) line(ctx, [[-140 + k * 60, -300], [-150 + k * 66, -30]], 2, 'rgba(90,60,30,.3)'); ctx.restore(); }
export function platformScale(ctx, x, y, s = 1, o = {}) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); shadowE(ctx, 0, 0, 360, 24); rr(ctx, -340, -60, 680, 60, 6); ctx.fillStyle = '#5a4a3a'; ctx.fill(); stroke(ctx, 6);
  line(ctx, [[260, -60], [260, -560]], 18, '#2a2a2e'); line(ctx, [[160, -520], [420, -520]], 10, '#2a2a2e'); ell2(ctx, 200 + (o.k ?? .5) * 180, -520, 18, 24, PROP.brass, 4); ell2(ctx, 420, -470, 30, 40, '#3a3a40', 4); ctx.restore(); }
// том доклада и полка: o.n — томов, o.out — индекс тома, выдвинутого на o.u
export function reportShelf(ctx, x, y, s = 1, o = {}) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); rr(ctx, -560, 0, 1120, 40, 4); ctx.fillStyle = PROP.wood; ctx.fill(); stroke(ctx, 6);
  const n = o.n ?? 9; for (let i = 0; i < n; i++) { const bx = -520 + i * 116, out = i === o.out ? -ease(o.u ?? 0) * 60 : 0, h = 340 + (i % 3) * 20; ctx.save(); ctx.translate(0, out); rr(ctx, bx, -h, 100, h, 4); ctx.fillStyle = ['#5a1c14', '#2e3a2a', '#3a2a1a'][i % 3]; ctx.fill(); stroke(ctx, 5);
    for (const yy of [-h + 40, -60]) line(ctx, [[bx + 10, yy], [bx + 90, yy]], 6, PROP.brass); ctx.restore(); } ctx.restore(); }
// две вспышки выстрела (тень на стене, 13.03): o.k 0..1, o.n 1|2; (x, y) — дуло
export function muzzleFlash(ctx, x, y, s = 1, o = {}) { const k = clamp(o.k ?? 1); if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createRadialGradient(0, 0, 4, 0, 0, 260 * k); g.addColorStop(0, `rgba(255,250,220,${k})`); g.addColorStop(.3, `rgba(255,200,120,${.7 * k})`); g.addColorStop(1, 'rgba(255,160,60,0)'); ctx.fillStyle = g; ctx.fillRect(-300, -300, 600, 600);
  for (let i = 0; i < 7; i++) { const a = i / 7 * TAU; line(ctx, [[0, 0], [Math.cos(a) * 120 * k, Math.sin(a) * 120 * k]], 8, `rgba(255,240,200,${k})`); } ctx.restore(); }
// лиловый сюртук на спинке стула с бриллиантовой булавкой
export function coatOnChair(ctx, x, y, s = 1) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); shadowE(ctx, 0, 0, 260, 20); for (const sd of [-1, 1]) line(ctx, [[sd * 180, 0], [sd * 170, -360]], 18, PROP.woodLo); line(ctx, [[-200, -360], [200, -360]], 18, PROP.woodLo);
  rr(ctx, -190, -760, 380, 400, 40); ctx.fillStyle = PROP.wood; ctx.fill(); stroke(ctx, 6); polyP(ctx, [[-230, -740], [230, -740], [250, -300], [140, -250], [-140, -250], [-250, -300]], '#5e4064', 6);
  polyP(ctx, [[-60, -740], [0, -560], [60, -740]], '#4a2e50', 5); line(ctx, [[0, -560], [0, -260]], 3, 'rgba(0,0,0,.35)'); polyP(ctx, [[60, -640], [74, -622], [60, -604], [46, -622]], '#cfeefc', 3); for (const [a, b] of [[-14, -18], [14, -18], [0, -24]]) line(ctx, [[60 + a * .5, -622 + b * .5], [60 + a, -622 + b]], 2, 'rgba(255,255,255,.8)'); ctx.restore(); }
// закрытый гроб с цветами и полковничьей шляпой (двууголка с плюмажем) — без тела
export function coffin(ctx, x, y, s = 1) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); shadowE(ctx, 0, 0, 700, 30, .5); polyP(ctx, [[-680, -40], [-560, -180], [600, -170], [680, -40], [600, 0], [-600, 0]], '#2a1410', 6); polyP(ctx, [[-640, -100], [-540, -230], [580, -220], [640, -100]], '#3a1c14', 6);
  for (const hx of [-400, 0, 400]) { rr(ctx, hx - 40, -70, 80, 20, 6); ctx.fillStyle = brassG(ctx, 0, -70, 0, -50); ctx.fill(); stroke(ctx, 3); }
  for (let i = 0; i < 14; i++) ell2(ctx, -380 + i * 20 + Math.sin(i) * 20, -250 - (i % 3) * 18, 22, 18, ['#f2ebdc', '#d8c0c8', '#8a1c24'][i % 3], 3); for (let i = 0; i < 6; i++) polyP(ctx, [[-400 + i * 50, -230], [-380 + i * 50, -280], [-360 + i * 50, -230]], '#3e5a36', 2);
  ctx.save(); ctx.translate(260, -250); ctx.beginPath(); ctx.moveTo(-160, 10); ctx.quadraticCurveTo(0, -110, 160, 10); ctx.quadraticCurveTo(0, -20, -160, 10); ctx.fillStyle = '#141012'; ctx.fill(); stroke(ctx, 5); line(ctx, [[-120, 0], [120, 0]], 6, PROP.brass);
  for (let i = 0; i < 6; i++) line(ctx, [[0, -60], [-40 + i * 16, -130 - (i % 2) * 14]], 12, '#f2ebdc'); ell2(ctx, 0, -50, 16, 16, '#8a1c24', 3); ctx.restore(); ctx.restore(); }
// платок (Гулда — белый, сложенный; o.wave — развевается), платок Корбина в руке — hanky (heldDraw)
export function handkerchief(ctx, x, y, s = 1, t = 0, o = {}) { const w = o.wave ?? 0; ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.beginPath(); ctx.moveTo(-120, -120); for (let i = 0; i <= 8; i++) ctx.lineTo(-120 + i * 30, -120 + Math.sin(t * 6 + i) * 10 * w);
  ctx.lineTo(130, 120); for (let i = 8; i >= 0; i--) ctx.lineTo(-120 + i * 30, 120 + Math.sin(t * 6 + i + 1) * 14 * w); ctx.closePath(); ctx.fillStyle = o.col || '#f4f0e8'; ctx.fill(); stroke(ctx, 5); line(ctx, [[-100, -100], [110, 100]], 3, 'rgba(120,100,80,.25)'); rr(ctx, -100, -100, 200, 200, 4); stroke(ctx, 2, 'rgba(120,100,80,.3)'); ctx.restore(); }
export const hanky = (col = '#f4f0e8') => (ctx, P, s) => { ctx.save(); ctx.translate(P[0], P[1] + 10 * s); ctx.scale(s, s); polyP(ctx, [[-10, 0], [30, 10], [44, 110], [20, 140], [-6, 120], [-20, 40]], col, 4); line(ctx, [[6, 20], [20, 120]], 2, 'rgba(120,100,80,.3)'); ctx.restore(); };
// тени двух ковбойских шляп (мост к L005) — мягкие тени на полу/стене; (x, y) — между ними
export function cowboyShadows(ctx, x, y, s = 1, o = {}) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalAlpha = o.a ?? .7; ctx.filter = `blur(${o.blur ?? 4}px)`; ctx.fillStyle = '#140c0a';
  for (const [dx, k] of [[-260, 1], [260, .94]]) { ctx.save(); ctx.translate(dx, 0); ctx.scale(k, k); ctx.beginPath(); ctx.ellipse(0, 0, 260, 50, 0, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.moveTo(-120, -10); ctx.quadraticCurveTo(-130, -170, -40, -160); ctx.quadraticCurveTo(0, -120, 40, -160); ctx.quadraticCurveTo(130, -170, 120, -10); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-260, 0); ctx.quadraticCurveTo(-300, -60, -240, -50); ctx.lineTo(-200, -20); ctx.fill(); ctx.beginPath(); ctx.moveTo(260, 0); ctx.quadraticCurveTo(300, -60, 240, -50); ctx.lineTo(200, -20); ctx.fill(); ctx.restore(); } ctx.restore(); }
// held-предметы для героев (heldDraw): папка Бутвелла, бумага Гарфилда, мешок фермера на плече
export const folder = (f = 1) => (ctx, P, s) => { ctx.save(); ctx.translate(P[0], P[1]); ctx.scale(s * f, s); ctx.rotate(-.2); rr(ctx, -40, -170, 240, 300, 8); ctx.fillStyle = '#4a3a2a'; ctx.fill(); stroke(ctx, 5); rr(ctx, -30, -160, 220, 280, 6); stroke(ctx, 2, 'rgba(255,230,190,.2)'); line(ctx, [[60, -170], [60, 130]], 4, '#8a1c24'); ctx.restore(); };
export const paperHeld = (f = 1, rot = -.15) => (ctx, P, s) => { ctx.save(); ctx.translate(P[0], P[1]); ctx.scale(s * f, s); ctx.rotate(rot); rr(ctx, -20, -280, 200, 270, 3); ctx.fillStyle = paperG(ctx, 0, -280, 0, 0); ctx.fill(); stroke(ctx, 4); for (let k = 0; k < 5; k++) scribble(ctx, 10, -230 + k * 40, 140 - (k % 2) * 30, k, 'rgba(42,26,16,.5)', 6); ctx.restore(); };
export const sack = (f = 1) => (ctx, P, s) => { ctx.save(); ctx.translate(P[0], P[1]); ctx.scale(s * f, s); polyP(ctx, [[-30, 20], [-120, -40, -170, -200], [-120, -300, 0, -300], [80, -260, 60, -100], [40, 20]], '#c8b088', 5); line(ctx, [[-150, -230], [-60, -290]], 10, '#8a6a3a'); for (let k = 0; k < 3; k++) line(ctx, [[-120 + k * 50, -240], [-80 + k * 40, -40]], 2, 'rgba(90,60,30,.3)'); ctx.restore(); };
export const fanHeld = (col = '#6a3a4a') => (ctx, P, s) => fanProp(ctx, P[0], P[1] - 10 * s, s * .5, { col, rot: -.3 });
// механизм часов под рукой часовщика: шестерни (t — вращение)
export function clockwork(ctx, x, y, s = 1, t = 0) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ell2(ctx, 0, 0, 320, 320, '#2a2420', 6); for (const [gx, gy, r, sp] of [[-80, -40, 120, 1], [100, 60, 80, -1.5], [40, -150, 60, 2], [-60, 160, 70, -1.7]]) { ctx.save(); ctx.translate(gx, gy); ctx.rotate(t * sp * .5);
  ctx.beginPath(); for (let i = 0; i < 24; i++) { const a = i / 24 * TAU, rr2 = i % 2 ? r : r + 14; ctx.lineTo(Math.cos(a) * rr2, Math.sin(a) * rr2); } ctx.closePath(); ctx.fillStyle = brassG(ctx, -r, -r, r, r); ctx.fill(); stroke(ctx, 3); ell2(ctx, 0, 0, r * .3, r * .3, '#8a1c24', 3); ctx.restore(); } ctx.restore(); }

// ревью S5: картина в раме — масляная живопись эпохи в духе плейтов (речной пейзаж Гудзонской школы: тёплое небо, облака, дальние холмы в дымке,
// река с отблеском, тёмные деревья первого плана, лак и патина), золочёная резная рама. (x, y) — центр, w×h — холст.
export function oilPainting(ctx, x, y, w = 300, h = 220, o = {}) { const T2 = Math.PI * 2; let sd = o.seed ?? 7; const rnd = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
  ctx.save(); ctx.translate(x, y); ctx.lineJoin = 'round';
  const fw = Math.max(18, w * .07), fg = ctx.createLinearGradient(-w / 2 - fw, -h / 2 - fw, w / 2 + fw, h / 2 + fw); fg.addColorStop(0, '#f0cf7a'); fg.addColorStop(.35, '#b8862e'); fg.addColorStop(.7, '#7a5418'); fg.addColorStop(1, '#4a300c');
  ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(-w / 2 - fw + 10, -h / 2 - fw + 14, w + fw * 2, h + fw * 2);
  ctx.fillStyle = fg; ctx.fillRect(-w / 2 - fw, -h / 2 - fw, w + fw * 2, h + fw * 2); ctx.lineWidth = 4; ctx.strokeStyle = '#1a1210'; ctx.strokeRect(-w / 2 - fw, -h / 2 - fw, w + fw * 2, h + fw * 2);
  for (let i = 0; i < 2 * (w + h) / 18; i++) { const t = i * 18; let px, py; if (t < w) { px = -w / 2 + t; py = -h / 2 - fw * .5; } else if (t < w + h) { px = w / 2 + fw * .5; py = -h / 2 + t - w; } else if (t < 2 * w + h) { px = w / 2 - (t - w - h); py = h / 2 + fw * .5; } else { px = -w / 2 - fw * .5; py = h / 2 - (t - 2 * w - h); }
    ctx.beginPath(); ctx.arc(px, py, fw * .18, 0, T2); ctx.fillStyle = i % 2 ? 'rgba(255,236,170,.5)' : 'rgba(60,36,8,.45)'; ctx.fill(); }   // резьба рамы
  ctx.strokeStyle = '#3a2408'; ctx.lineWidth = 3; ctx.strokeRect(-w / 2 - 3, -h / 2 - 3, w + 6, h + 6);
  ctx.save(); ctx.beginPath(); ctx.rect(-w / 2, -h / 2, w, h); ctx.clip();
  const sky = ctx.createLinearGradient(0, -h / 2, 0, h * .1); sky.addColorStop(0, '#6a7a86'); sky.addColorStop(.45, '#d8b57a'); sky.addColorStop(1, '#f2d49a'); ctx.fillStyle = sky; ctx.fillRect(-w / 2, -h / 2, w, h);
  ctx.save(); ctx.filter = `blur(${Math.max(2, w * .012)}px)`; for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.ellipse(-w / 2 + rnd() * w, -h / 2 + rnd() * h * .3, w * (.08 + rnd() * .1), h * (.03 + rnd() * .04), 0, 0, T2); ctx.fillStyle = `rgba(${240 + rnd() * 15 | 0},${220 + rnd() * 20 | 0},${190 + rnd() * 20 | 0},.55)`; ctx.fill(); }
  const sun = ctx.createRadialGradient(w * .18, -h * .02, 2, w * .18, -h * .02, w * .35); sun.addColorStop(0, 'rgba(255,244,210,.95)'); sun.addColorStop(1, 'rgba(255,230,170,0)'); ctx.fillStyle = sun; ctx.fillRect(-w / 2, -h / 2, w, h);
  const hill = (y0, amp, col, k) => { ctx.beginPath(); ctx.moveTo(-w / 2, h / 2); for (let i = 0; i <= 20; i++) { const xx = -w / 2 + i * w / 20; ctx.lineTo(xx, y0 - amp * (Math.sin(i * k + sd % 5) * .5 + .5) - amp * .3 * Math.sin(i * 2.3 * k)); } ctx.lineTo(w / 2, h / 2); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); };
  hill(h * .04, h * .16, 'rgba(150,142,150,.85)', .45); hill(h * .1, h * .12, 'rgba(110,104,92,.9)', .7); ctx.restore();
  const riv = ctx.createLinearGradient(0, h * .1, 0, h / 2); riv.addColorStop(0, '#e8cc90'); riv.addColorStop(1, '#7a6a50'); ctx.fillStyle = riv; ctx.beginPath(); ctx.moveTo(-w * .2, h * .1); ctx.lineTo(w * .35, h * .1); ctx.lineTo(w * .5, h / 2); ctx.lineTo(-w * .5, h / 2); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(255,240,200,.6)'; ctx.lineWidth = Math.max(1.5, w * .006); for (let i = 0; i < 10; i++) { const yy = h * .14 + i * h * .035, xx = w * .18 + (rnd() - .5) * w * .2; ctx.beginPath(); ctx.moveTo(xx - w * .04, yy); ctx.lineTo(xx + w * .04, yy); ctx.stroke(); }
  ctx.fillStyle = '#3e3a26'; ctx.beginPath(); ctx.moveTo(-w / 2, h * .06); ctx.quadraticCurveTo(-w * .2, h * .12, -w * .05, h / 2); ctx.lineTo(-w / 2, h / 2); ctx.closePath(); ctx.fill();
  for (let i = 0; i < 7; i++) { const tx = -w * .46 + i * w * .055, ty = h * (.0 + rnd() * .08), tr = w * (.04 + rnd() * .03); ctx.beginPath(); ctx.ellipse(tx, ty, tr, tr * 1.5, 0, 0, T2); ctx.fillStyle = i % 2 ? '#2e3220' : '#454a2c'; ctx.fill(); ctx.fillStyle = 'rgba(230,200,120,.25)'; ctx.beginPath(); ctx.ellipse(tx + tr * .3, ty - tr * .4, tr * .45, tr * .6, 0, 0, T2); ctx.fill(); }
  for (let i = 0; i < w * .6; i++) { const px = -w / 2 + rnd() * w, py = -h / 2 + rnd() * h; ctx.strokeStyle = `rgba(${rnd() < .5 ? '255,236,200' : '40,30,20'},${.06 + rnd() * .08})`; ctx.lineWidth = Math.max(1, w * .008); ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px + w * .02 * (rnd() + .3), py + (rnd() - .5) * h * .01); ctx.stroke(); }   // мазки
  const vn = ctx.createRadialGradient(0, 0, Math.min(w, h) * .3, 0, 0, Math.max(w, h) * .7); vn.addColorStop(0, 'rgba(120,80,20,0)'); vn.addColorStop(1, 'rgba(70,40,10,.45)'); ctx.fillStyle = vn; ctx.fillRect(-w / 2, -h / 2, w, h);   // лак
  ctx.restore(); ctx.restore(); }
