// L006 film/props_L6.js — реквизит лонга «основатели YouTube» (кодом; cel: 2–3 тона + тёмный контур #1a1210, палитра «Garage 2005»).
// Каждый предмет: fn(ctx, x, y, s, o) — (x, y) точка ОПОРЫ (середина низа: предмет стоит/лежит на поверхности в этой точке, с контактной тенью),
// s — пикселей на единицу фигуры (как fs героя рядом: размеры заданы в единицах фигуры, голова героя = 268 ед. в ширину).
// В кисть: held(fn, o, [dx, dy]) -> (ctx, P, s) для person({ heldR }) — точка хвата предмета совмещается с кистью (кисть-точка рисуется поверх).
// Готовые в кисть: cappuccino(), notebook(f), laptop(f), heldPhone(f), hexKey(), tray(f), palmHeld(), cardHeld(), ipodHeld(), papersHeld().
// Список PROPS — для листа реквизита (tools/sheets.mjs).
const INK = '#1a1210', TAU = Math.PI * 2;
export const PAL6 = { ink: INK, beige: '#e2d6ba', beigeMid: '#c8b998', beigeLo: '#9c8c6c', cream: '#f4ead2', crt: '#a8ecec', wood: '#c8763a', terracotta: '#b5532e', plum: '#3a2228', amber: '#ffc070' };
const rr = (c, x, y, w, h, r, fill, lw = 5) => { c.beginPath(); c.roundRect(x, y, w, h, r); if (fill) { c.fillStyle = fill; c.fill(); } if (lw) { c.lineWidth = lw; c.strokeStyle = INK; c.stroke(); } };
const pg = (c, pts, fill, lw = 5) => { c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); if (fill) { c.fillStyle = fill; c.fill(); } if (lw) { c.lineJoin = 'round'; c.lineWidth = lw; c.strokeStyle = INK; c.stroke(); } };
const el = (c, x, y, rx, ry, fill, lw = 5, rot = 0) => { c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, TAU); if (fill) { c.fillStyle = fill; c.fill(); } if (lw) { c.lineWidth = lw; c.strokeStyle = INK; c.stroke(); } };
const ln = (c, pts, w, col = INK) => { c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.lineWidth = w; c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = col; c.stroke(); };
const sh = (c, rx, ry = 10, dx = 0) => { c.fillStyle = 'rgba(40,14,10,.34)'; c.beginPath(); c.ellipse(dx, 2, rx, ry, 0, 0, TAU); c.fill(); };
const P = fn => (ctx, x, y, s = 1, o = {}) => { ctx.save(); ctx.translate(x, y); ctx.scale(s * (o.f || 1), s); ctx.lineJoin = 'round'; ctx.lineCap = 'round'; fn(ctx, o); ctx.restore(); };
// предмет в кисть: grip — точка хвата в координатах предмета (относительно опоры)
export const held = (fn, o = {}, grip = [0, 0]) => (ctx, Pt, s) => { ctx.save(); ctx.translate(Pt[0], Pt[1]); ctx.scale(s * (o.f || 1), s); ctx.translate(-grip[0], -grip[1]); ctx.lineJoin = 'round'; ctx.lineCap = 'round'; fn.raw(ctx, { ...o, held: true, f: 1 }); ctx.restore(); };
const def = raw => { const f = P(raw); f.raw = raw; return f; };

// ---------- тарелка с моцарелловыми палочками — часы фильма: n = 6 | 4 | 2 | 0 (соус остался) | 'crumbs' (пустая с крошками) ----------
const STICKS = [[-74, -30, -.5], [-30, -38, .12], [20, -40, -.2], [-56, -52, .35], [-6, -60, -.1], [46, -54, .42]];
export const sticksPlate = def((c, o) => { const n = o.n ?? 6, crumbs = n === 'crumbs', k = crumbs ? 0 : n;
  sh(c, 168, 15); el(c, 0, -10, 160, 34, '#d8d0c0'); el(c, 0, -16, 160, 34, '#f6f1e4'); el(c, 0, -17, 118, 23, '#ebe4d2', 2.5);
  // соусник с маринарой справа (в 'crumbs' — пустой, на боку)
  if (crumbs) { c.save(); c.translate(98, -26); c.rotate(.5); el(c, 0, 0, 34, 20, '#f6f1e4'); el(c, 4, 0, 24, 13, '#e6ccc0', 2.5); c.restore(); }
  else { pg(c, [[64, -36], [132, -36], [124, -8], [72, -8]], '#f6f1e4'); el(c, 98, -36, 34, 11, k ? '#c4472d' : '#d8a898', 4); if (k) { c.fillStyle = 'rgba(255,255,255,.4)'; c.beginPath(); c.ellipse(90, -38, 12, 3, 0, 0, TAU); c.fill(); } }
  // палочки: панировка, тупые концы; последние — в центре
  STICKS.slice(0, k).forEach(([x, y, a], i) => { c.save(); c.translate(x - 26, y + 14); c.rotate(a); rr(c, -50, -15, 100, 30, 14, '#e0a04a', 5); c.fillStyle = '#f0c070'; c.fillRect(-40, -11, 80, 7);
    c.fillStyle = 'rgba(120,60,20,.5)'; for (let j = 0; j < 7; j++) c.fillRect(-40 + j * 12 + (i * 5) % 7, -2 + (j * 7) % 9, 4, 3); c.restore(); });
  if (k > 0 && k < 6) { c.fillStyle = 'rgba(160,100,40,.55)'; for (let j = 0; j < (6 - k) * 4; j++) c.fillRect(-120 + (j * 53) % 150, -30 + (j * 17) % 20, 5, 3); }
  if (!k) { c.fillStyle = 'rgba(160,100,40,.7)'; for (let j = 0; j < (crumbs ? 26 : 12); j++) { c.beginPath(); c.ellipse(-120 + (j * 47) % 170, -30 + (j * 13) % 22, 4 + (j % 3), 2.5, j, 0, TAU); c.fill(); }
    if (crumbs) { ln(c, [[-90, -22], [-40, -14], [0, -24]], 6, 'rgba(196,71,45,.45)'); pg(c, [[-150, -4], [-120, -30], [-86, -22], [-80, 2], [-116, 10]], '#f4ead2', 4); ln(c, [[-120, -30], [-110, -6]], 2.5, 'rgba(60,40,30,.4)'); } }
});
// ---------- техника 2005 ----------
// ЭЛТ-монитор: o.back — со спины (экран от нас), o.on 0..1 — свечение экрана, o.screen(ctx, w, h) — что на экране (340×250), o.smoke — дымится (Огайо)
export const crt = def((c, o) => { const B = PAL6;
  sh(c, 150, 14, 6);
  if (o.back) { pg(c, [[-70, -14], [70, -14], [86, 0], [-86, 0]], B.beigeLo); rr(c, -118, -206, 236, 194, 22, B.beigeMid, 6); rr(c, -84, -182, 168, 146, 30, B.beige, 5);
    for (let i = 0; i < 5; i++) ln(c, [[-44, -156 + i * 14], [44, -156 + i * 14]], 4, 'rgba(60,40,24,.55)'); rr(c, -30, -70, 60, 22, 4, '#efe6cc', 3); ln(c, [[40, -44], [80, -12], [140, -4], [170, 4]], 7); return; }
  pg(c, [[-64, -22], [64, -22], [92, 0], [-92, 0]], B.beigeLo); rr(c, -46, -40, 92, 22, 4, B.beigeMid);
  rr(c, -150, -292, 300, 256, 22, B.beige, 6); c.fillStyle = B.beigeMid; c.beginPath(); c.roundRect(-147, -82, 294, 44, [0, 0, 20, 20]); c.fill();
  rr(c, -126, -270, 252, 186, 18, '#2a3436', 5);
  c.save(); c.beginPath(); c.roundRect(-122, -266, 244, 178, 15); c.clip(); const on = o.on ?? 1; c.fillStyle = `rgb(${Math.round(42 + 180 * on)},${Math.round(52 + 192 * on)},${Math.round(54 + 186 * on)})`; c.fillRect(-126, -270, 252, 186);
  if (o.screen) { c.translate(-122, -266); c.scale(244 / 340, 178 / 250); o.screen(c, 340, 250); } c.restore();
  ln(c, [[-112, -258], [-112, -110]], 5, 'rgba(255,255,255,.35)');
  for (let i = 0; i < 3; i++) el(c, 76 + i * 22, -60, 7, 7, B.beige, 3.5); el(c, -118, -60, 5.5, 5.5, on > .2 ? '#6ad08a' : '#5a6a5a', 0);
  if (o.smoke) for (let i = 0; i < 4; i++) { const u = ((o.t || 0) * .35 + i * .25) % 1; c.fillStyle = `rgba(90,80,78,${.5 * (1 - u)})`; c.beginPath(); c.arc(70 + Math.sin(i * 2 + u * 4) * 26, -300 - u * 190, 26 + u * 44, 0, TAU); c.fill(); }
});
export const keyboard = def(c => { const B = PAL6; sh(c, 112, 8); pg(c, [[-92, -34], [92, -34], [104, 0], [-104, 0]], B.beige); pg(c, [[-104, 0], [104, 0], [104, 8], [-104, 8]], B.beigeLo, 4);
  c.fillStyle = 'rgba(70,50,30,.5)'; for (let r = 0; r < 3; r++) for (let k = 0; k < 11; k++) c.fillRect(-84 + k * 15.6 + r * 2 - (r - 1) * k * .5, -29 + r * 9, 11, 5.5); });
export const mouse = def(c => { sh(c, 40, 7); el(c, 0, -14, 34, 18, PAL6.beige); c.fillStyle = PAL6.beigeMid; c.fillRect(-30, -22, 24, 12); ln(c, [[-6, -31], [-6, -10]], 3); ln(c, [[-32, -16], [-70, -24], [-110, -10]], 4); });
// серверная стойка: o.h — высота (ед.), o.t — мигание огней (медленно), o.cold — холодная (серверная) или бежевая (офис)
export const serverRack = def((c, o) => { const h = o.h ?? 620, t = o.t ?? 0, cold = o.cold; sh(c, 150, 16);
  rr(c, -130, -h, 260, h, 8, cold ? '#2a2c34' : '#4a4038', 7); rr(c, -116, -h + 14, 232, h - 28, 4, cold ? '#16181e' : '#2e2620', 4);
  const n = Math.floor((h - 40) / 46); for (let i = 0; i < n; i++) { const y = -h + 24 + i * 46; rr(c, -108, y, 216, 38, 4, cold ? '#3a3e4a' : (i % 3 ? '#d8ceb8' : '#b8ad94'), 3.5);
    for (let k = 0; k < 4; k++) { const onK = Math.sin(t * (1.1 + k * .37) + i * 1.7 + k) > -.2; c.fillStyle = onK ? (k === 3 && i % 4 === 1 ? '#f0b040' : k % 2 ? '#6ad08a' : '#7fe0e6') : 'rgba(0,0,0,.4)'; c.beginPath(); c.arc(-90 + k * 16, y + 19, 4.5, 0, TAU); c.fill(); }
    c.fillStyle = 'rgba(0,0,0,.3)'; for (let k = 0; k < 9; k++) c.fillRect(-8 + k * 12, y + 10, 6, 18); }
  ln(c, [[130, -h + 60], [164, -h + 150], [150, -120], [176, -10]], 8); ln(c, [[130, -h + 110], [150, -h + 240], [168, -30]], 6, '#b5532e');
});
// ---------- мелочь в руку и на стол ----------
// Palm Pilot (1999): o.beam 0..1 — «луч» денег из ИК-порта
export const palm = def((c, o) => { if (!o.held) sh(c, 46, 8); rr(c, -38, -118, 76, 118, 12, '#5a5e66'); rr(c, -29, -108, 58, 62, 4, '#b8c8a8', 3.5);
  c.fillStyle = 'rgba(40,60,40,.6)'; for (let i = 0; i < 4; i++) c.fillRect(-22, -100 + i * 13, 30 + (i * 11) % 14, 4); rr(c, -29, -42, 58, 16, 3, '#8a9a80', 2.5);
  for (const bx of [-24, -8, 8, 24]) el(c, bx, -14, 6, 6, '#3a3e46', 2.5); el(c, 0, -14, 9, 9, '#7a7e86', 2.5);
  if (o.beam) { c.globalAlpha = o.beam; for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(0, -122, 22 + i * 20, -2.3, -.84); c.lineWidth = 6; c.strokeStyle = '#e0392c'; c.stroke(); } c.globalAlpha = 1; } });
// торт «Die, X.com, die» (надпись — факт сценария [атриб. 1.20]); o.text — строки
export const cake = def((c, o) => { const tx = o.text || ['DIE,', 'X.COM,', 'DIE']; sh(c, 176, 15);
  el(c, 0, -8, 168, 30, '#e8e0d0'); pg(c, [[-138, -112], [138, -112], [138, -22], [-138, -22]], '#f1d6c0', 0); el(c, 0, -22, 138, 26, '#e6c0a4'); c.fillStyle = '#f1d6c0'; c.fillRect(-138, -112, 276, 90);
  ln(c, [[-138, -112], [-138, -22]], 5); ln(c, [[138, -112], [138, -22]], 5); c.beginPath(); c.ellipse(0, -22, 138, 26, 0, 0, Math.PI); c.lineWidth = 5; c.strokeStyle = INK; c.stroke();
  c.strokeStyle = '#c4472d'; c.lineWidth = 9; c.beginPath(); for (let i = 0; i <= 12; i++) { const a = Math.PI * i / 12, x = Math.cos(a) * -138, y = -62 + Math.sin(a) * 26; i ? c.quadraticCurveTo(x + 11, y + 20, x, y) : c.moveTo(x, y); } c.stroke();
  el(c, 0, -112, 138, 26, '#fff6ea'); c.fillStyle = '#c4472d'; c.textAlign = 'center'; c.font = "bold italic 24px Georgia, 'Times New Roman', serif"; tx.forEach((s2, i) => c.fillText(s2, 0, -116 + (i - (tx.length - 1) / 2) * 15 + 6));
  for (const [x, y] of [[-96, -116], [96, -116], [-70, -98], [70, -98]]) { ln(c, [[x, y], [x, y - 40]], 7); ln(c, [[x, y], [x, y - 40]], 3.5, '#7fb6c8'); el(c, x, y - 50, 6, 10, '#ffc070', 2.5); } });
// кредитка без бренда (o.hot 0..1 — раскалена: три лимита)
export const card = def((c, o) => { if (!o.held) sh(c, 60, 6); const hot = o.hot || 0; rr(c, -56, -72, 112, 72, 9, hot > .5 ? '#d8482c' : '#4a6a8a'); c.fillStyle = 'rgba(255,255,255,.14)'; c.fillRect(-52, -68, 104, 16);
  rr(c, -44, -50, 24, 18, 3, '#e0b860', 2.5); c.fillStyle = '#f4ead2'; for (let i = 0; i < 4; i++) c.fillRect(-44 + i * 24, -22, 18, 5); c.fillRect(-44, -12, 46, 4);
  if (hot) { c.globalAlpha = hot; for (const [x, a] of [[-30, -.2], [4, .1], [36, -.1]]) ln(c, [[x, -80], [x + a * 40, -100], [x - a * 30, -120]], 4, '#ff9a5a'); c.globalAlpha = 1; } });
// плоская коробка со столом в разобранном виде (без бренда: пиктограмма стола + надпись DESK) и шестигранник
export const flatBox = def((c, o) => { sh(c, 240, 14); const a = o.lean ?? 0; c.rotate(-a);
  pg(c, [[-220, -300], [220, -300], [220, 0], [-220, 0]], '#c89a5c', 6); pg(c, [[-220, -300], [-190, -326], [250, -326], [220, -300]], '#dcb276', 5); pg(c, [[220, -300], [250, -326], [250, -26], [220, 0]], '#a87a40', 5);
  c.fillStyle = '#b08448'; c.fillRect(-217, -168, 434, 30); ln(c, [[-217, -168], [217, -168]], 2.5, 'rgba(0,0,0,.3)'); ln(c, [[-217, -138], [217, -138]], 2.5, 'rgba(0,0,0,.3)');
  // пиктограмма: столик из линий + стрелка сборки
  c.strokeStyle = 'rgba(60,34,14,.75)'; c.lineWidth = 6; c.strokeRect(-160, -262, 120, 14); ln(c, [[-150, -248], [-150, -200]], 6, 'rgba(60,34,14,.75)'); ln(c, [[-50, -248], [-50, -200]], 6, 'rgba(60,34,14,.75)');
  c.fillStyle = 'rgba(60,34,14,.75)'; c.textAlign = 'left'; c.font = 'bold 46px Verdana, Arial'; c.fillText('DESK', 10, -214); c.font = 'bold 20px Verdana, Arial'; c.fillText('some assembly required', -160, -70);
  for (const x of [-196, 196]) ln(c, [[x, -120], [x, -30]], 3, 'rgba(0,0,0,.2)'); });
export const hexKeyP = def((c, o) => { if (!o.held) sh(c, 30, 4); ln(c, [[-34, -6], [20, -6], [20, -46]], 12); ln(c, [[-34, -6], [20, -6], [20, -46]], 6, '#c8ccd2'); });
// бумажный стакан капучино: крышка, манжета, пар (o.steam 0..1, o.t)
export const cup = def((c, o) => { if (!o.held) sh(c, 40, 7); pg(c, [[-32, -104], [32, -104], [25, 0], [-25, 0]], '#f4ead2'); pg(c, [[-30, -74], [30, -74], [27, -30], [-27, -30]], '#b5532e', 4);
  c.fillStyle = 'rgba(255,255,255,.3)'; c.fillRect(-22, -70, 6, 36); rr(c, -37, -116, 74, 16, 6, '#fbf6ea', 4.5); rr(c, -28, -124, 56, 10, 4, '#f4ead2', 4); el(c, 12, -121, 6, 2.5, '#3a2228', 0);
  const st = o.steam ?? .7, t = o.t ?? 0; if (st) for (let i = 0; i < 2; i++) { const u = (t * .25 + i * .5) % 1; c.globalAlpha = st * .5 * Math.sin(Math.PI * u); ln(c, [[-8 + i * 16, -130 - u * 40], [-14 + i * 16, -150 - u * 40], [-4 + i * 16, -168 - u * 40]], 5, '#fff6ea'); } c.globalAlpha = 1; });
// бумаги сделки: стопка в перспективе столешницы, линии подписей, ручка; o.signed 0..2 — подписи
// тарелка СВЕРХУ (крупный план стола, плейт dennys_table_cu: камера смотрит вниз ~50°) — те же состояния n, что у sticksPlate; (x, y) — центр тарелки
const STICKS_TOP = [[-96, -34, -.5], [-40, -58, .14], [18, -52, -.22], [-78, 34, .36], [-14, 22, -.1], [44, 50, .4]];
export const sticksPlateTop = def((c, o) => { const n = o.n ?? 6, crumbs = n === 'crumbs', k = crumbs ? 0 : n;
  c.fillStyle = 'rgba(40,14,10,.3)'; c.beginPath(); c.ellipse(10, 22, 236, 150, 0, 0, TAU); c.fill();
  el(c, 0, 8, 230, 142, '#d8d0c0'); el(c, 0, 0, 230, 142, '#f6f1e4'); el(c, 0, 2, 176, 104, '#ebe4d2', 2.5);
  if (crumbs) { c.save(); c.translate(130, -20); c.rotate(.5); el(c, 0, 0, 52, 40, '#f6f1e4'); el(c, 6, 2, 36, 26, '#e6ccc0', 2.5); c.restore(); }
  else { el(c, 122, -30, 56, 40, '#f6f1e4'); el(c, 122, -32, 44, 30, k ? '#c4472d' : '#d8a898', 4); if (k) { c.fillStyle = 'rgba(255,255,255,.4)'; c.beginPath(); c.ellipse(108, -40, 14, 6, -.3, 0, TAU); c.fill(); } }
  STICKS_TOP.slice(0, k).forEach(([x, y, a], i) => { c.save(); c.translate(x - 20, y); c.rotate(a); c.fillStyle = 'rgba(40,14,10,.22)'; c.beginPath(); c.roundRect(-56, -14, 116, 40, 18); c.fill(); rr(c, -58, -19, 116, 38, 18, '#e0a04a', 5); c.fillStyle = '#f0c070'; c.fillRect(-46, -14, 92, 9);
    c.fillStyle = 'rgba(120,60,20,.5)'; for (let j = 0; j < 8; j++) c.fillRect(-46 + j * 12 + (i * 5) % 7, -2 + (j * 7) % 11, 4, 3); c.restore(); });
  if (k < 6) { c.fillStyle = 'rgba(160,100,40,.6)'; for (let j = 0; j < (crumbs ? 30 : (6 - k) * 4); j++) { c.beginPath(); c.ellipse(-150 + (j * 53) % 250, -70 + (j * 37) % 140, 4 + (j % 3), 3, j, 0, TAU); c.fill(); } } });
export const dealPapers = def((c, o) => { const sg = o.signed ?? 0; sh(c, 150, 9);
  pg(c, [[-128, -66], [108, -74], [142, -4], [-112, 6]], '#e8dcc0', 4); pg(c, [[-120, -72], [116, -80], [148, -12], [-104, -2]], '#fbf4e2', 4.5);
  c.fillStyle = 'rgba(60,40,30,.5)'; for (let i = 0; i < 4; i++) c.fillRect(-90 + i * 5, -64 + i * 9, 150 + (i * 23) % 40, 3.5);
  for (const [i, x] of [[0, -74], [1, 34]]) { ln(c, [[x, -18 + i * -2], [x + 84, -21 + i * -2]], 2.5, 'rgba(60,40,30,.7)'); if (sg > i) ln(c, [[x + 4, -24], [x + 20, -36], [x + 28, -22], [x + 44, -34], [x + 58, -24], [x + 76, -30]], 3.5, '#2b4f96'); }
  c.save(); c.translate(150, -30); c.rotate(-.5); rr(c, -52, -6, 104, 12, 5, '#24345a', 3.5); pg(c, [[52, -6], [70, 0], [52, 6]], '#d8b25a', 3); c.restore(); });
// музыкальный плеер 2005 (белый, колесо; без логотипа) — приз «каждый день»
export const ipod = def((c, o) => { if (!o.held) sh(c, 40, 6); rr(c, -34, -112, 68, 112, 10, '#f6f4ee'); rr(c, -25, -103, 50, 40, 4, '#9ab8c8', 3.5); c.fillStyle = 'rgba(255,255,255,.5)'; c.fillRect(-21, -99, 18, 5);
  el(c, 0, -32, 24, 24, '#e6e2d8', 3.5); el(c, 0, -32, 8.5, 8.5, '#f6f4ee', 2.5); if (o.buds) { ln(c, [[0, -112], [-10, -150], [-40, -176]], 3, '#f6f4ee'); ln(c, [[0, -112], [12, -152], [44, -172]], 3, '#f6f4ee'); } });
// кот (кот Стива, P. J.): сидит; o.look −1..1 — куда смотрит, o.tail — фаза хвоста
export const cat = def((c, o) => { const lk = (o.look ?? 0) * 8, tl = Math.sin((o.tail ?? 0) * 2) * 14; sh(c, 96, 12);
  ln(c, [[66, -18], [118, -22], [130 + tl, -74]], 26); ln(c, [[66, -18], [118, -22], [130 + tl, -74]], 16, '#8e8a84');
  pg(c, [[-64, 0], [-74, -70], [-44, -150], [34, -150], [70, -66], [76, 0]], '#a8a49c', 6); c.fillStyle = '#f4ead2'; c.beginPath(); c.ellipse(-2, -44, 30, 46, 0, 0, TAU); c.fill();
  for (const x of [-38, 26]) { el(c, x, -6, 22, 12, '#f4ead2', 4.5); }
  for (const i of [0, 1, 2]) ln(c, [[40 + i * 9, -120 + i * 22], [62 + i * 5, -112 + i * 22]], 5, '#6e6a64');
  pg(c, [[-78, -196], [-70, -262], [-30, -226]], '#a8a49c', 6); pg(c, [[66, -196], [60, -262], [20, -226]], '#a8a49c', 6); pg(c, [[-66, -214], [-64, -244], [-44, -226]], '#e8a8a0', 0); pg(c, [[56, -214], [54, -244], [34, -226]], '#e8a8a0', 0);
  el(c, -6, -178, 78, 62, '#a8a49c', 6); for (const i of [-1, 0, 1]) ln(c, [[-6 + i * 16, -236], [-6 + i * 13, -216]], 5, '#6e6a64');
  for (const sd of [-1, 1]) { el(c, -6 + sd * 30 + lk, -184, 11, 13, '#e8d070', 3); el(c, -6 + sd * 30 + lk * 1.3, -184, 4, 10, INK, 0); ln(c, [[-6 + sd * 40, -160], [-6 + sd * 96, -168]], 2, 'rgba(26,18,16,.6)'); ln(c, [[-6 + sd * 40, -154], [-6 + sd * 94, -146]], 2, 'rgba(26,18,16,.6)'); }
  pg(c, [[-12 + lk * .5, -166], [0 + lk * .5, -166], [-6 + lk * .5, -158]], '#e8a8a0', 2.5); ln(c, [[-6 + lk * .5, -158], [-16 + lk * .5, -148]], 2.5); ln(c, [[-6 + lk * .5, -158], [4 + lk * .5, -148]], 2.5); });
// блокнот Чада (эскиз логотипа — абстрактные плашки), ноутбук 2005, телефон, поднос, письмо с печатью, бейдж
export const notebookP = def((c, o) => { if (!o.held) sh(c, 60, 6); c.rotate(o.held ? -.12 : 0); rr(c, -52, -132, 104, 132, 6, '#f4ead2'); for (let i = 0; i < 6; i++) el(c, -40 + i * 16, -132, 4.5, 7, '#9c8c6c', 2.5);
  c.strokeStyle = 'rgba(60,40,30,.65)'; c.lineWidth = 3.5; c.strokeRect(-32, -100, 64, 30); pg(c, [[-8, -93], [-8, -77], [8, -85]], null, 3); c.fillStyle = 'rgba(60,40,30,.4)'; for (let i = 0; i < 3; i++) c.fillRect(-32, -54 + i * 13, 50 - i * 12, 4); });
export const laptopP = def((c, o) => { if (!o.held) sh(c, 120, 8); const cl = o.closed ?? 0; pg(c, [[-108, -14], [108, -14], [122, 0], [-122, 0]], '#8a8e96');
  if (cl > .9) { rr(c, -110, -26, 220, 14, 5, '#b8bcc4'); return; }
  pg(c, [[-102, -156], [102, -156], [108, -14], [-108, -14]], '#b8bcc4', 5); pg(c, [[-90, -146], [90, -146], [94, -26], [-94, -26]], PAL6.crt, 3.5);
  c.fillStyle = 'rgba(40,60,70,.45)'; for (let i = 0; i < 5; i++) c.fillRect(-78, -134 + i * 20, 90 + (i * 31) % 60, 6); });
export const phone = def((c, o) => { if (!o.held) sh(c, 30, 5); rr(c, -22, -96, 44, 96, 10, '#3a3e46'); rr(c, -15, -86, 30, 30, 3, '#9ab8a8', 2.5); for (let r = 0; r < 3; r++) for (let k = 0; k < 3; k++) el(c, -11 + k * 11, -44 + r * 12, 3.5, 3.5, '#c8ccd2', 0); ln(c, [[14, -96], [14, -116]], 5); });
// трубка настольного телефона с витым шнуром (Огайо)
export const handsetP = def((c, o) => { c.rotate(-.5); rr(c, -22, -120, 44, 120, 18, PAL6.beige); rr(c, -26, -128, 52, 34, 12, PAL6.beigeMid, 4.5); rr(c, -26, -26, 52, 34, 12, PAL6.beigeMid, 4.5);
  c.beginPath(); c.moveTo(0, 8); for (let i = 0; i < 9; i++) c.quadraticCurveTo(14 * (i % 2 ? 1 : -1), 16 + i * 12, 0, 22 + i * 12); c.lineWidth = 4; c.strokeStyle = INK; c.stroke(); });
export const trayP = def((c, o) => { el(c, 0, -6, 120, 20, '#8a5a34'); el(c, 0, -12, 120, 20, '#b07a48'); if (o.load !== false) { pg(c, [[-60, -70], [-22, -70], [-26, -16], [-56, -16]], '#f4ead2', 4); el(c, -41, -70, 19, 6, '#6a3a22', 3); el(c, 44, -22, 46, 11, '#f6f1e4', 4); } });
export const letter = def((c, o) => { if (!o.held) sh(c, 80, 6); pg(c, [[-76, -104], [76, -104], [76, 0], [-76, 0]], '#fbf4e2'); c.fillStyle = 'rgba(60,40,30,.5)'; for (let i = 0; i < 5; i++) c.fillRect(-58, -86 + i * 13, 100 - (i * 29) % 40, 3.5);
  el(c, 40, -24, 19, 19, '#c4472d', 3.5); el(c, 40, -24, 11, 11, null, 2); });
export const badge = def((c, o) => { rr(c, -52, -74, 104, 74, 8, '#f4ead2'); c.fillStyle = o.col || '#3f6ea8'; c.fillRect(-49, -71, 98, 22); c.fillStyle = '#fff'; c.font = 'bold 15px Verdana, Arial'; c.textAlign = 'center'; c.fillText(o.label || 'VISITOR', 0, -54);
  c.fillStyle = 'rgba(40,30,24,.55)'; c.fillRect(-36, -36, 72, 6); c.fillRect(-36, -22, 48, 6); });

// ---------- готовые предметы в кисть (person({ heldR })) ----------
export const cappuccino = (o = {}) => held(cup, o, [0, -46]);            // кисть обхватывает стакан у манжеты
export const notebook = (f = 1) => held(notebookP, { f }, [0, -8]);      // держит за нижний край
export const laptop = (f = 1, closed = 0) => held(laptopP, { f, closed }, [0, 0]);   // несёт снизу
export const heldPhone = (f = 1) => held(phone, { f }, [0, -30]);
export const hexKey = () => held(hexKeyP, {}, [-30, -6]);
export const tray = (f = 1) => held(trayP, { f }, [0, -4]);             // поднос на ладони
export const palmHeld = (o = {}) => held(palm, o, [0, -30]);
export const cardHeld = (o = {}) => held(card, o, [-40, -10]);
export const ipodHeld = (o = {}) => held(ipod, o, [0, -30]);
export const letterHeld = () => held(letter, {}, [-60, -10]);

// лист реквизита: [подпись, функция, параметры, масштаб]
export const PROPS = [
  ['палочки: 6', sticksPlate, { n: 6 }, 1], ['палочки: 4', sticksPlate, { n: 4 }, 1], ['палочки: 2', sticksPlate, { n: 2 }, 1], ['палочки: 0 (соус)', sticksPlate, { n: 0 }, 1], ['пустая, крошки', sticksPlate, { n: 'crumbs' }, 1],
  ['ЭЛТ-монитор', crt, {}, .8], ['ЭЛТ со спины', crt, { back: true }, .8], ['ЭЛТ дымится (Огайо)', crt, { smoke: true, t: 1.3, on: .3 }, .8], ['клавиатура + мышь', keyboard, {}, 1], ['серверная стойка', serverRack, { h: 420 }, .62],
  ['камкордер', null, {}, 1.5], ['Palm Pilot', palm, { beam: 1 }, 1.5], ['торт', cake, {}, .95], ['кредитка', card, {}, 1.7], ['кредитка ×3 лимита', card, { hot: 1 }, 1.7],
  ['коробка «DESK»', flatBox, {}, .62], ['шестигранник', hexKeyP, {}, 2.4], ['капучино', cup, { t: .8 }, 1.5], ['бумаги сделки', dealPapers, { signed: 1 }, 1.05], ['плеер-приз', ipod, { buds: true }, 1.5],
  ['кот', cat, { look: .4 }, .8], ['блокнот Чада', notebookP, {}, 1.5], ['ноутбук 2005', laptopP, {}, 1], ['письмо с печатью', letter, {}, 1.4], ['бейдж посетителя', badge, {}, 1.6],
];
