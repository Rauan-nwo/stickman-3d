// film/props_B.js — реквизит глав 5–7 (исполнитель B). Правило хвата: (x, y) — точка кисти (кисть-точку рисует person() ПОСЛЕ предмета и
// она перекрывает край ручки/древка/корпуса), предмет уходит от кисти; масштаб реальный (s — пикселей экрана на единицу фигуры, как r.s у person()).
// Все надписи — на самих вещах (лист, табличка, экран, штамп), шрифты документов движка.
import { NOIR_FONT, clamp, lerp } from 'engine';
import { stampMark } from './props.js';
import { toS } from './staging/common.js';
import { templates as TPL } from 'engine';
import { hashS, kick, deskTexture } from 'engine/templates/noir.js';
import { insertArm as A_insertArm, held as A_held, PROP as A_PROP } from './act.js';
const TAU = Math.PI * 2, INK = '#141014', TYPE = NOIR_FONT.type, LABEL = NOIR_FONT.label;
const rr = (x, a, b, w, h, r) => { x.beginPath(); x.roundRect(a, b, w, h, r); };
const txt = (x, s, a, b, size, col, font = LABEL, wt = 900, align = 'center', maxW) => { x.fillStyle = col; x.font = `${wt} ${Math.round(size)}px ${font}`; x.textAlign = align; x.textBaseline = 'middle'; x.fillText(s, a, b, maxW); };

// плакат на древке: кисть держит древко (x, y); s — масштаб фигуры; доска над кистью, text — строки через '\n'
export function sign(ctx, x, y, s, text, a = 0, col = '#f2ece0') {
  const w = 300 * s, h = 190 * s; ctx.save(); ctx.translate(x, y); ctx.rotate(a);
  ctx.fillStyle = '#8a6a44'; ctx.strokeStyle = INK; ctx.lineWidth = 4 * s; rr(ctx, -9 * s, -330 * s, 18 * s, 420 * s, 4 * s); ctx.fill(); ctx.stroke();
  ctx.shadowColor = 'rgba(0,0,0,.4)'; ctx.shadowBlur = 10 * s; rr(ctx, -w / 2, -330 * s - h, w, h, 6 * s); ctx.fillStyle = col; ctx.fill(); ctx.shadowColor = 'transparent'; ctx.lineWidth = 5 * s; ctx.stroke();
  const L = text.split('\n'); L.forEach((l, i) => txt(ctx, l, 0, -330 * s - h / 2 + (i - (L.length - 1) / 2) * 62 * s, 54 * s, '#1c1a20', LABEL, 900, 'center', w * .9));
  ctx.restore();
}
// лист/документ: (x, y) — центр, w — ширина, a — наклон; o = { title, sub, lines, stamp: [текст, k], hl: [строка, k] (маркер), tabs: [k…] — закладки SIGN HERE справа, sig: k — подпись }
export function paper(ctx, x, y, w, a = 0, o = {}) {
  const h = w * 1.3, s = w / 600; ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.scale(s, s);
  ctx.shadowColor = 'rgba(0,0,0,.45)'; ctx.shadowBlur = 24; ctx.shadowOffsetY = 8; ctx.fillStyle = o.col || '#f3eee2'; ctx.fillRect(-300, -390, 600, 780); ctx.shadowColor = 'transparent';
  ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(60,40,30,.55)'; ctx.strokeRect(-300, -390, 600, 780);
  if (o.title) txt(ctx, o.title, 0, -310, o.tsize || 54, '#1c1a20', TYPE, 800, 'center', 540);
  if (o.sub) txt(ctx, o.sub, 0, -250, 30, '#5a5560', TYPE, 600, 'center', 540);
  const lines = o.lines || 7; for (let i = 0; i < lines; i++) { ctx.fillStyle = 'rgba(28,26,32,.28)'; ctx.fillRect(-250, -190 + i * 52, i % 3 === 2 ? 300 : 500, 13); }
  if (o.rows) o.rows.forEach(([l, r, col], i) => { txt(ctx, l, -250, -170 + i * 64, 34, '#1c1a20', TYPE, 700, 'left', 330); if (r != null) txt(ctx, r, 250, -170 + i * 64, 34, col || '#1c1a20', TYPE, 800, 'right', 220); });
  if (o.hl && o.hl[1] > 0) { const [row, k] = o.hl; ctx.fillStyle = 'rgba(255,214,40,.55)'; ctx.fillRect(-262, -170 + row * 64 - 26, 524 * clamp(k), 52); }
  if (o.sig > 0) { ctx.strokeStyle = '#1a2a6a'; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.beginPath(); const n = Math.floor(30 * clamp(o.sig)); for (let i = 0; i <= n; i++) { const u = i / 30, px = -220 + u * 380, py = 300 + Math.sin(u * 19) * 26 - u * 20; i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } ctx.stroke(); }
  if (o.sigLine) { ctx.fillStyle = '#1c1a20'; ctx.fillRect(-240, 330, 420, 4); txt(ctx, 'SIGNATURE', -240, 352, 22, '#6a6570', LABEL, 700, 'left'); }
  if (o.tabs) o.tabs.forEach((k, i) => { if (k <= 0) return; ctx.save(); ctx.translate(300, -250 + i * 150); ctx.scale(clamp(k * 1.2), 1); ctx.fillStyle = '#f0c63a'; ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-20, -40); ctx.lineTo(190, -40); ctx.lineTo(220, 0); ctx.lineTo(190, 40); ctx.lineTo(-20, 40); ctx.closePath(); ctx.fill(); ctx.stroke(); txt(ctx, 'SIGN HERE', 95, 2, 34, '#1c1a20', LABEL, 900, 'center', 190); ctx.restore(); });
  if (o.stamp && o.stamp[1] > 0) stampMark(ctx, o.stampAt ? o.stampAt[0] : 0, o.stampAt ? o.stampAt[1] : 120, o.stampW || 480, o.stamp[0], o.stamp[1], -.14);
  if (o.sticker && o.sticker[1] > 0) { const k = o.sticker[1], sc = k < .5 ? 1.5 - k : 1; ctx.save(); ctx.translate(120, 160); ctx.rotate(.18); ctx.scale(sc, sc); ctx.globalAlpha = clamp(k * 3);
    ctx.shadowColor = 'rgba(0,0,0,.4)'; ctx.shadowBlur = 12; ctx.fillStyle = '#ffd23a'; ctx.fillRect(-170, -110, 340, 220); ctx.shadowColor = 'transparent'; txt(ctx, o.sticker[0], 0, 4, 96, '#1c1a20', LABEL, 900, 'center', 310); ctx.restore(); }
  ctx.restore();
}
// фонарь: кисть (x, y) держит корпус сзади, луч в сторону ang; beam 0..1 — луч горит
export function flashlight(ctx, x, y, s, ang, beam = 1, len = 900) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
  if (beam > .01) { ctx.save(); ctx.globalCompositeOperation = 'screen'; const g = ctx.createLinearGradient(60 * s, 0, len * s, 0); g.addColorStop(0, `rgba(255,246,210,${.55 * beam})`); g.addColorStop(1, 'rgba(255,240,200,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(60 * s, -14 * s); ctx.lineTo(len * s, -150 * s); ctx.lineTo(len * s, 150 * s); ctx.lineTo(60 * s, 14 * s); ctx.closePath(); ctx.fill(); ctx.restore(); }
  rr(ctx, -20 * s, -11 * s, 70 * s, 22 * s, 5 * s); ctx.fillStyle = '#2a2a30'; ctx.fill(); ctx.lineWidth = 3 * s; ctx.strokeStyle = INK; ctx.stroke();
  rr(ctx, 46 * s, -17 * s, 22 * s, 34 * s, 4 * s); ctx.fillStyle = '#3a3a44'; ctx.fill(); ctx.stroke();
  ctx.fillStyle = `rgba(255,250,220,${.4 + .6 * beam})`; ctx.fillRect(66 * s, -13 * s, 5 * s, 26 * s);
  ctx.restore();
}
// бейдж CEO (как в 3D-сцене colossus #194): (x, y) — центр, w — ширина
export function badge(ctx, x, y, w, a = 0, text = 'CEO') { const s = w / 92; ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.scale(s, s);
  rr(ctx, -46, -30, 92, 62, 8); ctx.fillStyle = '#efe7d2'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke();
  ctx.fillStyle = '#76b0a0'; ctx.fillRect(-40, -24, 80, 10); ctx.font = `bold 40px 'Courier New', Courier, monospace`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#16131a'; ctx.fillText(text, 0, 12);
  ctx.restore(); }
// модуль-ускоритель в слоте стойки (вид спереди): (x, y) — центр, w — ширина; o = { stripe (зелёная полоса), eyes, look:[x,y], talk 0..1, blink, glow }
export function chip(ctx, x, y, w, o = {}) { const s = w / 600; ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.shadowColor = 'rgba(0,0,0,.6)'; ctx.shadowBlur = 30; rr(ctx, -300, -150, 600, 300, 18); ctx.fillStyle = '#23272e'; ctx.fill(); ctx.shadowColor = 'transparent'; ctx.lineWidth = 8; ctx.strokeStyle = INK; ctx.stroke();
  for (let i = 0; i < 14; i++) { ctx.fillStyle = i % 2 ? '#2e333c' : '#3a404a'; ctx.fillRect(-270 + i * 30, -120, 22, 170); }   // рёбра радиатора
  if (o.stripe !== false) { ctx.fillStyle = '#76b900'; ctx.fillRect(-300, 70, 600, 34); ctx.fillStyle = 'rgba(255,255,255,.25)'; ctx.fillRect(-300, 70, 600, 8); }
  ctx.fillStyle = '#c9a54a'; for (let i = 0; i < 20; i++) ctx.fillRect(-280 + i * 29, 132, 16, 18);                            // контакты
  ctx.fillStyle = `rgba(110,255,160,${o.glow ?? .9})`; ctx.beginPath(); ctx.arc(250, -110, 12, 0, TAU); ctx.fill();
  if (o.eyes) { const [lx, ly] = o.look || [0, 0], bl = o.blink ? .15 : 1;
    for (const sd of [-1, 1]) { ctx.save(); ctx.translate(sd * 90, -30); ctx.scale(1, bl); ctx.beginPath(); ctx.ellipse(0, 0, 52, 60, 0, 0, TAU); ctx.fillStyle = '#f4f2ea'; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.stroke();
      ctx.beginPath(); ctx.arc(lx * 20, ly * 20, 22, 0, TAU); ctx.fillStyle = INK; ctx.fill(); ctx.restore(); }
    const t = o.talk || 0; ctx.beginPath(); ctx.ellipse(0, 50, 50, 8 + 22 * t, 0, 0, TAU); ctx.fillStyle = t > .05 ? '#3a0c10' : INK; ctx.fill(); }
  ctx.restore(); }
// бирка на шнурке: (x, y) — точка подвеса, w — ширина, swing — угол качания
export function tag(ctx, x, y, w, swing = 0, text = 'PROPERTY OF GROK') { const s = w / 300; ctx.save(); ctx.translate(x, y); ctx.rotate(swing); ctx.scale(s, s);
  ctx.strokeStyle = '#d8d0b8'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 90); ctx.stroke();
  ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = 16; ctx.beginPath(); ctx.moveTo(-40, 90); ctx.lineTo(40, 90); ctx.lineTo(150, 130); ctx.lineTo(150, 290); ctx.lineTo(-150, 290); ctx.lineTo(-150, 130); ctx.closePath(); ctx.fillStyle = '#e8d8a8'; ctx.fill(); ctx.shadowColor = 'transparent'; ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 112, 12, 0, TAU); ctx.fillStyle = '#2a2a30'; ctx.fill();
  const L = text.split(' '), l1 = L.slice(0, 2).join(' '), l2 = L.slice(2).join(' '); txt(ctx, l1, 0, 175, 40, '#5a4a30', LABEL, 800, 'center', 280); txt(ctx, l2, 0, 238, 78, '#1c1a20', LABEL, 900, 'center', 280);
  ctx.restore(); }
// перекати-поле: (x, y) — центр, r — радиус, rot — поворот
export function tumbleweed(ctx, x, y, r, rot) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.strokeStyle = '#8a6a3a'; ctx.lineWidth = Math.max(1.5, r * .05);
  for (let i = 0; i < 14; i++) { ctx.beginPath(); ctx.ellipse(0, 0, r * (.6 + .4 * ((i * 7) % 5) / 5), r * (.5 + .5 * ((i * 3) % 4) / 4), i * .45, 0, TAU); ctx.stroke(); }
  ctx.strokeStyle = '#5a4020'; ctx.lineWidth = Math.max(1, r * .03); for (let i = 0; i < 8; i++) { ctx.beginPath(); ctx.arc(0, 0, r * .7, i * .8, i * .8 + 1.2); ctx.stroke(); } ctx.restore(); }
// касса-будка у прохода трибуны: (x, y) — низ по центру, w — ширина; open — окошко (закрыто шторкой CLOSED, если false)
export function booth(ctx, x, y, w) { const s = w / 400; ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = '#7a2a30'; ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.fillRect(-200, -420, 400, 420); ctx.strokeRect(-200, -420, 400, 420);
  ctx.fillStyle = '#e8dcc0'; ctx.fillRect(-220, -500, 440, 90); ctx.strokeRect(-220, -500, 440, 90); txt(ctx, 'TICKETS', 0, -454, 64, '#7a1a20', LABEL, 900, 'center', 400);
  ctx.fillStyle = '#121218'; ctx.fillRect(-140, -360, 280, 170); ctx.strokeRect(-140, -360, 280, 170);
  ctx.fillStyle = 'rgba(160,190,220,.12)'; ctx.fillRect(-130, -350, 120, 150);
  ctx.fillStyle = '#c8b890'; ctx.fillRect(-150, -190, 300, 22); ctx.strokeRect(-150, -190, 300, 22);
  ctx.fillStyle = '#5a1e24'; ctx.fillRect(-200, -120, 400, 8); ctx.restore(); }
// стопка бумаг (счета): (x, y) — низ по центру на столе, w — ширина, n — листов, k — высота (0..1 — набирается)
export function billStack(ctx, x, y, w, n = 14, top = 'INVOICE') { const s = w / 300; ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  for (let i = 0; i < n; i++) { const dx = Math.sin(i * 2.3) * 10, yy = -i * 9; ctx.fillStyle = i % 2 ? '#efe8d8' : '#f6f0e2'; ctx.strokeStyle = 'rgba(60,40,30,.6)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-150 + dx, yy); ctx.lineTo(150 + dx, yy); ctx.lineTo(130 + dx, yy - 40); ctx.lineTo(-130 + dx, yy - 40); ctx.closePath(); ctx.fill(); ctx.stroke(); }
  const ty = -n * 9; ctx.save(); ctx.translate(0, ty - 20); ctx.scale(1, .3); txt(ctx, top, 0, 0, 70, '#9a2a24', LABEL, 900, 'center', 240); ctx.restore(); ctx.restore(); }
// календарь-перекидной в руке: (x, y) — кисть у нижнего края, w — ширина, label — месяц, mark — красный кружок числа 0..1
export function calendar(ctx, x, y, w, a = 0, label = 'MONTHLY', mark = 0) { const s = w / 300; ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.scale(s, s);
  ctx.shadowColor = 'rgba(0,0,0,.4)'; ctx.shadowBlur = 14; ctx.fillStyle = '#f6f2e8'; ctx.fillRect(-150, -330, 300, 320); ctx.shadowColor = 'transparent'; ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.strokeRect(-150, -330, 300, 320);
  ctx.fillStyle = '#c0322a'; ctx.fillRect(-150, -330, 300, 70); txt(ctx, label, 0, -295, 40, '#fff', LABEL, 900, 'center', 280);
  ctx.fillStyle = '#9a968e'; for (let r = 0; r < 4; r++) for (let c = 0; c < 6; c++) ctx.fillRect(-130 + c * 44, -235 + r * 52, 30, 30);
  for (let i = -2; i <= 2; i++) { ctx.fillStyle = '#3a3a40'; ctx.fillRect(i * 50 - 6, -346, 12, 30); }
  if (mark > 0) { ctx.strokeStyle = '#d0201a'; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(-130 + 15, -235 + 15, 34, 0, TAU * clamp(mark)); ctx.stroke(); }
  ctx.restore(); }
// лупа «EVIL DETECTOR» со стрелкой-индикатором на ручке: (x, y) — кисть на ручке, s — масштаб фигуры, a — угол (ручка вниз), needle -1..1 (1 = OK),
// lens(ctx, r) — что видно сквозь линзу (рисуется в координатах центра линзы)
export function detector(ctx, x, y, s, a = 0, needle = 0, lens = null) { ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.scale(s, s);
  rr(ctx, -16, -200, 32, 230, 10); ctx.fillStyle = '#3a2418'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke();
  ctx.save(); ctx.translate(0, -120); rr(ctx, -46, -40, 92, 80, 10); ctx.fillStyle = '#e8dcc0'; ctx.fill(); ctx.stroke();                       // шкала на ручке
  ctx.strokeStyle = '#c0322a'; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(0, 26, 46, Math.PI * 1.15, Math.PI * 1.45); ctx.stroke(); ctx.strokeStyle = '#2a8a3a'; ctx.beginPath(); ctx.arc(0, 26, 46, Math.PI * 1.55, Math.PI * 1.85); ctx.stroke();
  txt(ctx, 'OK', 26, -26, 18, '#2a8a3a', LABEL, 900); const na = -Math.PI / 2 + needle * .85; ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(0, 26); ctx.lineTo(Math.cos(na) * 50, 26 + Math.sin(na) * 50); ctx.stroke(); ctx.restore();
  // оправа — кольцо (не диск): сквозь стекло видно, что за линзой (ревью: «сплошной золотой диск»)
  ctx.save(); ctx.translate(0, -330); ctx.beginPath(); ctx.arc(0, 0, 130, 0, TAU); ctx.arc(0, 0, 108, 0, TAU, true); ctx.fillStyle = '#c9a54a'; ctx.fill('evenodd'); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.beginPath(); ctx.arc(0, 0, 130, 0, TAU); ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 0, 108, 0, TAU); ctx.fillStyle = 'rgba(190,220,240,.16)'; ctx.fill(); if (lens) { ctx.save(); ctx.clip(); lens(ctx, 108); ctx.restore(); } ctx.lineWidth = 4; ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(0, 0, 84, Math.PI * 1.1, Math.PI * 1.45); ctx.stroke(); ctx.restore();
  ctx.save(); ctx.translate(0, -175); rr(ctx, -100, -20, 200, 40, 6); ctx.fillStyle = '#1c1a20'; ctx.fill(); txt(ctx, 'EVIL DETECTOR', 0, 2, 26, '#f0d070', LABEL, 900, 'center', 190); ctx.restore();
  ctx.restore(); }
// чековая книжка (раскрыта): кисть (x, y) у корешка
export function checkbook(ctx, x, y, s, a = 0) { ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.scale(s, s);
  rr(ctx, -10, -70, 230, 120, 6); ctx.fillStyle = '#2a4a3a'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke();
  rr(ctx, 4, -62, 206, 104, 4); ctx.fillStyle = '#e8eedc'; ctx.fill(); txt(ctx, 'PAY TO', 20, -38, 18, '#4a5a4a', LABEL, 800, 'left'); ctx.fillStyle = '#4a5a4a'; ctx.fillRect(20, -10, 170, 4); ctx.fillRect(20, 16, 120, 4);
  ctx.restore(); }
// калькулятор: кисть (x, y) у нижнего края
export function calculator(ctx, x, y, s, a = 0, shown = '') { ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.scale(s, s);
  rr(ctx, -60, -190, 120, 190, 12); ctx.fillStyle = '#2a2a32'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke();
  ctx.fillStyle = '#a8c0a0'; ctx.fillRect(-48, -176, 96, 40); txt(ctx, shown, 42, -155, 26, '#1c2a1c', TYPE, 800, 'right', 92);
  for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) { ctx.fillStyle = c === 2 && r === 3 ? '#e07a2a' : '#5a5a66'; rr(ctx, -46 + c * 33, -126 + r * 30, 26, 22, 4); ctx.fill(); }
  ctx.restore(); }
// газета, летящая по ветру: (x, y) — центр, w, a, flap 0..1
export function newspaper(ctx, x, y, w, a = 0, flap = 0, head = 'GOLD!') { const s = w / 400; ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.scale(s, s * (1 - .25 * Math.abs(Math.sin(flap * 6))));
  ctx.shadowColor = 'rgba(0,0,0,.35)'; ctx.shadowBlur = 14; ctx.fillStyle = '#efe6cc'; ctx.fillRect(-200, -260, 400, 520); ctx.shadowColor = 'transparent'; ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(60,40,30,.7)'; ctx.strokeRect(-200, -260, 400, 520);
  txt(ctx, 'THE DAILY ALTA', 0, -222, 30, '#2a2420', TYPE, 800, 'center', 370); ctx.fillStyle = '#2a2420'; ctx.fillRect(-180, -198, 360, 4);
  txt(ctx, head, 0, -110, 150, '#1c1a20', "'Bodoni Moda', Georgia, serif", 900, 'center', 370);
  for (let i = 0; i < 8; i++) { ctx.fillStyle = 'rgba(40,30,20,.3)'; ctx.fillRect(-180 + (i % 2) * 190, 10 + Math.floor(i / 2) * 50, 170, 12); }
  ctx.restore(); }
// мешок с монетами: (x, y) — низ, w; fill 0..1
export function coinSack(ctx, x, y, w, fill = 1) { const s = w / 200; ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.moveTo(-90, 0); ctx.quadraticCurveTo(-110, -120, -40, -160 - 20 * fill); ctx.lineTo(40, -160 - 20 * fill); ctx.quadraticCurveTo(110, -120, 90, 0); ctx.closePath(); ctx.fillStyle = '#b8945a'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
  ctx.fillStyle = '#e8b830'; for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.ellipse(-30 + i * 15, -160 - 20 * fill - 4, 16, 6, 0, 0, TAU); ctx.fill(); }
  txt(ctx, '$', 0, -70, 80, '#5a3a14', LABEL, 900); ctx.restore(); }
export function coin(ctx, x, y, r, rot = 0) { ctx.save(); ctx.translate(x, y); ctx.scale(Math.abs(Math.cos(rot)) * .9 + .1, 1); ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fillStyle = '#f0c040'; ctx.fill(); ctx.lineWidth = Math.max(1, r * .15); ctx.strokeStyle = '#8a6010'; ctx.stroke(); ctx.restore(); }
// лопата в руке: кисть (x, y) на черенке, s, a — наклон (0 — вниз), len — длина черенка
export function shovel(ctx, x, y, s, a = 0) { ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.scale(s, s);
  rr(ctx, -9, -120, 18, 420, 6); ctx.fillStyle = '#a0784a'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-55, 290); ctx.lineTo(55, 290); ctx.lineTo(48, 400); ctx.quadraticCurveTo(0, 450, -48, 400); ctx.closePath(); ctx.fillStyle = '#9aa0a8'; ctx.fill(); ctx.stroke(); ctx.restore(); }
// ноутбук экраном к зрителю (стоит на столе): (x, y) — середина петли, w — ширина, open 0..1, screen(ctx, w, h)
export function laptop(ctx, x, y, w, open = 1, screen = null, lid = null) { const h = w * .64; ctx.save(); ctx.translate(x, y);
  ctx.fillStyle = '#4a4e58'; ctx.strokeStyle = INK; ctx.lineWidth = Math.max(2, w * .012); ctx.beginPath(); ctx.moveTo(-w * .56, 0); ctx.lineTo(w * .56, 0); ctx.lineTo(w * .62, w * .06); ctx.lineTo(-w * .62, w * .06); ctx.closePath(); ctx.fill(); ctx.stroke();
  const hh = h * clamp(open); if (hh > 1) { rr(ctx, -w / 2, -hh, w, hh, w * .02); ctx.fillStyle = '#2a2e36'; ctx.fill(); ctx.stroke();
    if (open > .6) { ctx.save(); rr(ctx, -w / 2 + w * .035, -hh + w * .035, w - w * .07, hh - w * .06, 2); ctx.clip(); ctx.translate(-w / 2 + w * .035, -hh + w * .035); ctx.fillStyle = '#0e1622'; ctx.fillRect(0, 0, w, hh); if (screen) screen(ctx, w - w * .07, hh - w * .06); ctx.restore(); } }
  ctx.restore(); }
// лист, лежащий на столе (в кадре v): P — точка плейта (центр листа), w — ширина в пикселях плейта; перспектива — сжатие по вертикали
export function flatDoc(ctx, v, P, w, o = {}, flat = .5) { const S = toS(v, P); ctx.save(); ctx.translate(S[0], S[1]); ctx.scale(1, flat); paper(ctx, 0, 0, w * v.k, o.a || 0, o); ctx.restore(); }
// часы на запястье у кисти: P — кисть, sc — масштаб фигуры
export function wristWatch(ctx, P, sc) { ctx.save(); ctx.fillStyle = '#2a2a30'; ctx.fillRect(P[0] + 6 * sc, P[1] - 16 * sc, 20 * sc, 32 * sc); ctx.beginPath(); ctx.arc(P[0] + 16 * sc, P[1], 12 * sc, 0, TAU); ctx.fillStyle = '#e8e2d0'; ctx.fill();
  ctx.lineWidth = 3 * sc; ctx.strokeStyle = INK; ctx.stroke(); ctx.beginPath(); ctx.moveTo(P[0] + 16 * sc, P[1]); ctx.lineTo(P[0] + 16 * sc, P[1] - 8 * sc); ctx.moveTo(P[0] + 16 * sc, P[1]); ctx.lineTo(P[0] + 22 * sc, P[1] + 2 * sc); ctx.lineWidth = 2 * sc; ctx.stroke(); ctx.restore(); }
// копилка-свинка: (x, y) — низ (копыта на столе), w — длина; flip 0..1 — переворачивается вверх ногами (пустая: ничего не выпадает)
export function piggyBank(ctx, x, y, w, flip = 0) { const s = w / 200; ctx.save(); ctx.translate(x, y - 70 * s); ctx.rotate(Math.PI * flip); ctx.scale(s, s);
  ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.fillStyle = '#e8a0b0';
  for (const lx of [-50, 40]) { ctx.fillRect(lx - 12, 40, 24, 32); ctx.strokeRect(lx - 12, 40, 24, 32); }
  ctx.beginPath(); ctx.ellipse(0, 0, 100, 66, 0, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(96, 6, 20, 26, 0, 0, TAU); ctx.fillStyle = '#f0b4c2'; ctx.fill(); ctx.stroke(); ctx.fillStyle = INK; for (const d of [-8, 10]) { ctx.beginPath(); ctx.arc(100, 6 + d, 4, 0, TAU); ctx.fill(); }
  ctx.fillStyle = '#e8a0b0'; ctx.beginPath(); ctx.moveTo(40, -50); ctx.lineTo(62, -86); ctx.lineTo(72, -44); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(60, -16, 6, 0, TAU); ctx.fill(); ctx.fillRect(-30, -66, 50, 8);   // глаз, прорезь для монет
  ctx.strokeStyle = '#c87a8c'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(-108, -6, 12, 0, 5); ctx.stroke();
  ctx.restore(); }
// бумажная корона (на кубике Grok): (x, y) — низ по центру, w — ширина, a — наклон
export function paperCrown(ctx, x, y, w, a = 0) { const s = w / 200; ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.scale(s, s);
  ctx.beginPath(); ctx.moveTo(-100, 0); ctx.lineTo(-100, -60); ctx.lineTo(-60, -20); ctx.lineTo(-30, -80); ctx.lineTo(0, -24); ctx.lineTo(30, -80); ctx.lineTo(60, -20); ctx.lineTo(100, -60); ctx.lineTo(100, 0); ctx.closePath();
  ctx.fillStyle = '#f0c63a'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke(); ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.fillRect(-96, -14, 192, 6);
  for (const cx of [-60, 0, 60]) { ctx.beginPath(); ctx.arc(cx, -8, 7, 0, TAU); ctx.fillStyle = '#c8312b'; ctx.fill(); } ctx.restore(); }
// бумажный самолётик с надписью на крыле: (x, y) — центр, w — размах, a — курс
export function paperPlane(ctx, x, y, w, a = 0, text = '') { const s = w / 300; ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.scale(s, s);
  ctx.lineJoin = 'round'; ctx.lineWidth = 5; ctx.strokeStyle = INK;
  ctx.beginPath(); ctx.moveTo(150, 0); ctx.lineTo(-150, -70); ctx.lineTo(-90, 0); ctx.closePath(); ctx.fillStyle = '#f4efe2'; ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(150, 0); ctx.lineTo(-150, 50); ctx.lineTo(-90, 0); ctx.closePath(); ctx.fillStyle = '#d8d2c2'; ctx.fill(); ctx.stroke();
  if (text) { ctx.save(); ctx.rotate(.115); const L = text.split('\n'); L.forEach((l, i) => txt(ctx, l, -40, -38 + i * 26 - (L.length - 1) * 13, 24, '#1c1a20', TYPE, 800, 'center', 210)); ctx.restore(); }
  ctx.restore(); }
// кружка донышком вверх (накрывает кубик): (x, y) — край (низ) по центру, w — ширина
export function mugDown(ctx, x, y, w) { const h = w * 1.05; ctx.save(); ctx.translate(x, y); ctx.lineWidth = w * .05; ctx.strokeStyle = INK; ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.arc(w * .5, -h * .45, w * .22, -Math.PI / 2, Math.PI / 2); ctx.lineWidth = w * .09; ctx.stroke(); ctx.lineWidth = w * .05;
  ctx.beginPath(); ctx.moveTo(-w / 2, 0); ctx.lineTo(-w * .46, -h); ctx.lineTo(w * .46, -h); ctx.lineTo(w / 2, 0); ctx.closePath(); ctx.fillStyle = '#e8e2d4'; ctx.fill(); ctx.stroke();
  txt(ctx, '#1 BOSS', 0, -h * .5, w * .16, '#c8312b', LABEL, 900, 'center', w * .8); ctx.restore(); }
// свиток заказов: верх в кисти (x, y), низ на полу y1 (экран), развёрнут на k
export function scroll(ctx, x, y, y1, w, k = 1, title = 'ORDERS') { const L = (y1 - y) * k; if (L <= 0) return; ctx.save();
  ctx.fillStyle = '#f2ead8'; ctx.strokeStyle = 'rgba(60,40,30,.7)'; ctx.lineWidth = Math.max(1.5, w * .02); ctx.fillRect(x - w / 2, y, w, L); ctx.strokeRect(x - w / 2, y, w, L);
  txt(ctx, title, x, y + w * .22, w * .2, '#1c1a20', TYPE, 800, 'center', w * .9); ctx.fillStyle = 'rgba(40,30,20,.35)'; for (let yy = y + w * .45; yy < y + L - 6; yy += w * .14) ctx.fillRect(x - w * .38, yy, w * (yy % 3 < 1.5 ? .5 : .76), w * .04);
  ctx.beginPath(); ctx.ellipse(x, y + L, w * .55, w * .12, 0, 0, TAU); ctx.fillStyle = '#e4dcc8'; ctx.fill(); ctx.stroke(); ctx.restore(); }
// пустая коробка (открыта, донышком вверх при flip): (x, y) — центр, w
export function emptyBox(ctx, x, y, w, flip = 0, label = 'CHIPS') { const s = w / 200; ctx.save(); ctx.translate(x, y); ctx.rotate(Math.PI * flip); ctx.scale(s, s);
  ctx.fillStyle = '#c8a062'; ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.fillRect(-100, -70, 200, 140); ctx.strokeRect(-100, -70, 200, 140);
  ctx.beginPath(); ctx.moveTo(-100, -70); ctx.lineTo(-150, -120); ctx.lineTo(-60, -110); ctx.lineTo(-40, -70); ctx.closePath(); ctx.fillStyle = '#b08850'; ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(100, -70); ctx.lineTo(150, -120); ctx.lineTo(60, -110); ctx.lineTo(40, -70); ctx.closePath(); ctx.fill(); ctx.stroke();
  txt(ctx, label, 0, 4, 46, '#3a2410', LABEL, 900, 'center', 180); ctx.restore(); }
// маленький грузовик с ящиками (вид сбоку): (x, y) — низ колёс по центру, w
export function truck(ctx, x, y, w) { const s = w / 300; ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineWidth = 6; ctx.strokeStyle = INK;
  ctx.fillStyle = '#d8d4cc'; ctx.fillRect(-150, -130, 190, 100); ctx.strokeRect(-150, -130, 190, 100);
  ctx.fillStyle = '#c8a062'; for (const [bx, by] of [[-140, -180], [-90, -180], [-40, -180], [-115, -225], [-65, -225]]) { ctx.fillRect(bx, by, 46, 46); ctx.strokeRect(bx, by, 46, 46); }
  ctx.fillStyle = '#3a6ea8'; ctx.beginPath(); ctx.moveTo(40, -30); ctx.lineTo(40, -110); ctx.lineTo(110, -110); ctx.lineTo(150, -60); ctx.lineTo(150, -30); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#9fd0ff'; ctx.fillRect(56, -100, 44, 34); ctx.fillStyle = '#ffe9a0'; ctx.fillRect(140, -56, 12, 12);
  for (const wx of [-100, 100]) { ctx.beginPath(); ctx.arc(wx, -22, 24, 0, TAU); ctx.fillStyle = '#1c1c22'; ctx.fill(); ctx.stroke(); } ctx.restore(); }
// счёт (летящий листок): (x, y), w, a
export function billSheet(ctx, x, y, w, a = 0, label = 'BILL') { const s = w / 120; ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.scale(s, s);
  ctx.shadowColor = 'rgba(0,0,0,.35)'; ctx.shadowBlur = 8; ctx.fillStyle = '#f4eee0'; ctx.fillRect(-60, -78, 120, 156); ctx.shadowColor = 'transparent'; ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(60,40,30,.6)'; ctx.strokeRect(-60, -78, 120, 156);
  txt(ctx, label, 0, -52, 24, '#9a2a24', LABEL, 900, 'center', 110); ctx.fillStyle = 'rgba(40,30,20,.3)'; for (let i = 0; i < 4; i++) ctx.fillRect(-44, -24 + i * 22, 88, 6); txt(ctx, '$$$', 30, 60, 22, '#1c1a20', TYPE, 800, 'center'); ctx.restore(); }
export { stampMark };

// ============================================================================================================================
// ДОКУМЕНТ ШАБЛОНА В ФИНАЛЕ (гл. 6–7): тот же лист, что рисует ядро (T.document: page .8, faint, size 40, safe), + геометрия листа,
// чтобы рука с ручкой/маркером/штампом действовала на нём (ревью С4: «подпись, штамп, маркер делает сам предмет»).
// tdoc(ctx, t, d, o) -> { M — DOMMatrix: лист 820×1060 -> координаты текущего ctx, pt(x, y) — точка листа -> экран, lineY(i), on(fn) — рисовать в координатах листа }
// ============================================================================================================================
const E_ = { inOutSine: x => -(Math.cos(Math.PI * x) - 1) / 2, outCubic: x => 1 - Math.pow(1 - x, 3), inOutCubic: x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2 };
export const DOC_PW = 820, DOC_PH = 1060;
export function docM(t, o) {
  const W = 1920, H = 1080, pw = DOC_PW, ph = DOC_PH, pk = o.page ?? 1, px = W * .5, py = H * (o.page ? .52 : .56), size = o.size ?? 30, lh = size * 1.6;
  const title = o.title ?? 'MEMORANDUM', lines = o.lines || [], seed = o.seed ?? hashS(title + lines.join()), stampAt = o.stampAt ?? 1.0, slideIn = o.slideIn ?? .7, dur = o.dur ?? 3;
  const hl = o.highlight || [], l0y = py - ph / 2 + 330 + (o.fields || []).length * lh, hy = hl.length ? l0y + hl[0] * lh : py;
  const k = lerp(1, o.safe ? 1.05 : 1.12, E_.inOutSine(clamp(t / dur))), fx = px, fy = o.safe ? py : Math.min(hy, H * .75);
  const dx = Math.sin(t * .63 + seed) * 3, dy = Math.cos(t * .51 + seed * 2.1) * 3 * .6, sk = kick(t, stampAt, 6);
  const kk = E_.outCubic(clamp(t / slideIn)), rot = lerp(.22, -.025, kk) + (t > stampAt ? -.006 * Math.exp(-(t - stampAt) * 8) * Math.sin((t - stampAt) * 40) : 0);
  return new DOMMatrix().translate(W / 2 + dx, H / 2 + dy).scale(k).translate(-fx + (fx - W / 2) / k, -fy + (fy - H / 2) / k).translate(sk * .3, sk * .5)
    .translate(px + lerp(W * .45, 0, kk), py + lerp(H * .7, 0, kk)).rotate(rot * 180 / Math.PI).scale(pk).translate(-pw / 2, -ph / 2);
}
export function tdoc(ctx, t, d, o = {}) {
  const opt = { dur: Math.min(1.2, Math.max(.4, d * .35)), page: .8, redact: 'faint', size: 40, safe: true, title: '', org: '', fields: [], lines: [], highlight: [], stamp: null, slideIn: .01, hlAt: 99, hlStep: .2, ...o };
  t = Math.max(t, opt.slideIn);   // ревью 2: на кадре 0 лист шаблона стоял в позиции «въезда» (снизу справа) — 1 кадр-вспышка; лист с первого кадра на месте
  TPL.document(ctx, t, opt);
  const M = docM(t, opt), lh = opt.size * 1.6, y0 = (opt.head ? 300 : 330) + opt.fields.length * lh;
  return { M, opt, pt: (x, y) => { const q = M.transformPoint({ x, y }); return [q.x, q.y]; }, lineY: i => y0 + i * lh, scale: Math.hypot(M.a, M.b),
    on: fn => { ctx.save(); ctx.transform(M.a, M.b, M.c, M.d, M.e, M.f); fn(ctx); ctx.restore(); } };
}
// ширина строки документа (как её меряет шаблон: [[…]] — по ширине внутреннего текста)
const MEAS = (() => { let c = null; return () => (c ||= document.createElement('canvas').getContext('2d')); })();
export function docLineW(s, size) { const m = MEAS(); m.font = `bold ${size}px ${TYPE}`; let w = 0; for (const part of s.split(/(\[\[.*?\]\])/)) if (part) w += m.measureText(part.startsWith('[[') ? part.slice(2, -2) : part).width; return w; }
// кончик маркера шаблона на строке i (маркер идёт слева направо за .38 с, строки — через hlStep) -> [x, y] листа | null
export function docMarkerTip(t, D, i) { const o = D.opt, hi = o.highlight.indexOf(i); if (hi < 0) return null; const hk = E_.inOutSine(clamp((t - o.hlAt - hi * o.hlStep) / .38));
  return [62 + (docLineW(o.lines[i], o.size) + 18) * hk, D.lineY(i) - o.size * .3]; }
// рука с инструментом (маркер, ручка, штамп) во вставке: кончик инструмента в точке tip(t) (экран); кисть ниже-правее кончика на g (ед. фигуры),
//   k — пикселей экрана на ед. фигуры; come = [t0, t1] — рука входит в кадр от плеча, leave = [t0, t1] — уходит; sh — плечо за краем кадра
export function toolHand(ctx, t, o) {
  const { k = 5.2, g = [26, 44], come, leave, sh = [2140, 1500], C } = o, len = Math.hypot(g[0], g[1]), ang = Math.atan2(-g[1], -g[0]);
  const tip = o.tip(t); if (!tip) return null;
  const H0 = [tip[0] + g[0] * k, tip[1] + g[1] * k], L = 228 * k * .9, dd = Math.hypot(sh[0] - H0[0], sh[1] - H0[1]) || 1, S = [H0[0] + (sh[0] - H0[0]) / dd * L, H0[1] + (sh[1] - H0[1]) / dd * L], off = [lerp(H0[0], S[0], .75), lerp(H0[1], S[1], .75)];   // плечо — на 0.9 длины руки от кисти в сторону sh
  const u = come ? clamp((t - come[0]) / (come[1] - come[0])) : 1, v = leave ? clamp((t - leave[0]) / (leave[1] - leave[0])) : 0, a = E_.inOutCubic(u) * (1 - E_.inOutCubic(v));
  if (a <= .001) return null;
  const hand = [lerp(off[0], H0[0], a), lerp(off[1], H0[1], a)];
  const tool = o.tool === 'pen' ? A_PROP.pen(o.col || '#141018', len) : o.tool === 'stamp' ? A_PROP.stamp() : o.tool === 'none' ? null : A_PROP.marker(o.col || '#f7be3c', len);
  return A_insertArm(ctx, { C, sh: S, hand, k, side: o.side ?? 1, elbow: o.elbow, cuff: o.cuff, held: tool ? A_held(tool, { abs: o.tool === 'stamp' ? Math.PI / 2 : ang, id: o.id || o.tool || 'marker' }) : null, grip: o.grip });
}
// стол вид сверху (вставки с листом): доски + зелёное сукно, как у документа ядра
export function deskTop(ctx, W = 1920, H = 1080) { ctx.drawImage(deskTexture(W, H), -100, -100); ctx.fillStyle = 'rgba(4,6,16,.5)'; ctx.fillRect(W * .2 + 14, -20, W * .6, H + 60);
  ctx.fillStyle = '#2c4a3a'; ctx.fillRect(W * .2, -40, W * .6, H + 80); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.strokeRect(W * .2, -40, W * .6, H + 80); }
// круговая диаграмма выручки: (x, y) — центр, r; part 0..1 — закрашенная доля (от 12 часов по часовой)
export function pie(ctx, x, y, r, part, col = '#e8b04a') { ctx.save(); ctx.translate(x, y);
  ctx.fillStyle = 'rgba(4,6,16,.55)'; ctx.beginPath(); ctx.arc(14, 18, r, 0, TAU); ctx.fill();
  ctx.fillStyle = '#e8dbbb'; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fill();
  if (part > 0) { ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, r, -Math.PI / 2, -Math.PI / 2 + TAU * part); ctx.closePath(); ctx.fill(); }
  ctx.strokeStyle = INK; ctx.lineWidth = Math.max(3, r * .03); ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -r); if (part > 0) { ctx.moveTo(0, 0); ctx.lineTo(Math.cos(-Math.PI / 2 + TAU * part) * r, Math.sin(-Math.PI / 2 + TAU * part) * r); } ctx.stroke(); ctx.restore(); }
// ноутбук с клавиатурой (3/4 сверху, стоит на столе): (x, y) — середина передней кромки основания, w; open 0..1 — крышка; screen(x, w, h); tint — притемнение
export function laptopKB(ctx, x, y, w, open = 1, screen = null) { const d = w * .42; ctx.save(); ctx.translate(x, y); ctx.lineJoin = 'round'; ctx.lineWidth = Math.max(2, w * .012); ctx.strokeStyle = INK;
  ctx.fillStyle = 'rgba(0,0,0,.4)'; ctx.beginPath(); ctx.ellipse(0, w * .015, w * .6, w * .045, 0, 0, TAU); ctx.fill();                                // тень на столе
  ctx.beginPath(); ctx.moveTo(-w / 2, 0); ctx.lineTo(w / 2, 0); ctx.lineTo(w * .44, -d * .55); ctx.lineTo(-w * .44, -d * .55); ctx.closePath(); ctx.fillStyle = '#5a5e68'; ctx.fill(); ctx.stroke();   // основание
  ctx.fillStyle = '#1c1e24'; for (let r = 0; r < 4; r++) for (let c = 0; c < 12; c++) { const yy = -d * (.1 + r * .1), sx = lerp(w * .44, w * .4, (r + .5) / 4), kw = sx * 2 / 12; ctx.fillRect(-sx + c * kw + kw * .12, yy - d * .06, kw * .76, d * .06); }
  const hh = w * .62 * clamp(open); ctx.save(); ctx.translate(0, -d * .55);
  if (hh > 1) { ctx.beginPath(); ctx.moveTo(-w * .44, 0); ctx.lineTo(w * .44, 0); ctx.lineTo(w * .45, -hh); ctx.lineTo(-w * .45, -hh); ctx.closePath(); ctx.fillStyle = open > .5 ? '#2a2e36' : '#6a6e78'; ctx.fill(); ctx.stroke();
    if (open > .55) { const m = w * .03; ctx.save(); ctx.beginPath(); ctx.rect(-w * .44 + m, -hh + m, w * .88 - 2 * m, hh - 2 * m); ctx.clip(); ctx.translate(-w * .44 + m, -hh + m); ctx.fillStyle = '#0e1622'; ctx.fillRect(0, 0, w, hh); if (screen) screen(ctx, w * .88 - 2 * m, hh - 2 * m); ctx.restore(); } }
  ctx.restore(); ctx.restore(); }
// чек RENT (в руке, уходит в конверт и т.п.): (x, y) — центр, w
export function rentCheck(c, x, y, w) { const h = w * .45; c.save(); c.translate(x, y); c.fillStyle = '#e8f0dc'; c.strokeStyle = INK; c.lineWidth = w * .02; c.fillRect(-w / 2, -h / 2, w, h); c.strokeRect(-w / 2, -h / 2, w, h);
  c.fillStyle = '#2a5a3a'; c.font = `900 ${Math.round(h * .38)}px Bahnschrift, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('RENT', 0, -h * .08, w * .8); c.fillStyle = 'rgba(40,60,40,.5)'; c.fillRect(-w * .4, h * .22, w * .8, h * .06); c.restore(); }
// ============================================================================================================================
// ДОСКА ШАБЛОНА В ФИНАЛЕ (свои раскладки гл. 6–7): фото — с лицами героев (who: musk | dario | daniela | amodeis | office), новые предметы падают
// и прикалываются (t0), как у ядра (film_core boardItem); метки — крупнее, кнопки — на нижней кромке, если нитка приходит снизу (pin)
// ============================================================================================================================
import { portrait as A_portrait, V1 as A_V1 } from './act.js';
import { person as P_person, musk as P_musk, dario as P_dario, daniela as P_daniela } from './chars_L2.js';
const HEROB = {}; const heroB = w => (HEROB[w] ||= ({ musk: P_musk, dario: P_dario, daniela: P_daniela })[w]());
const officePic = (x, w, h, alt) => { x.fillStyle = alt ? '#2c3a52' : '#3a3046'; x.fillRect(0, 0, w, h); x.fillStyle = '#141a28'; x.fillRect(w * .16, h * .22, w * .68, h * .78);
  for (let r = 0; r < 6; r++) for (let c = 0; c < 4; c++) { x.fillStyle = (r * 3 + c * 7) % 5 ? 'rgba(255,214,140,.55)' : 'rgba(80,90,120,.6)'; x.fillRect(w * (.22 + c * .15), h * (.28 + r * .11), w * .09, h * .06); } };
export function boardPhoto(it) { if (it.kind !== 'photo' || !it.who) return it;
  if (it.who === 'office' || it.who === 'office2') return { ...it, draw: (x, w, h) => officePic(x, w, h, it.who === 'office2') };
  const who = it.who === 'amodeis' ? ['dario', 'daniela'] : [it.who];
  return { ...it, draw: (x, w, h) => who.forEach((nm, j) => { const C = heroB(nm), n = who.length, ww = w / n; x.save(); x.translate(j * ww, 0);
    A_portrait(x, ww, h, (c, at, fs) => P_person(c, A_V1, 0, 0, { C, at, fs, view: n > 1 ? 'threeQuarter' : 'front', facing: j ? -1 : 1, mouth: 'flat', keys: [[0, 'neutral']], blinkOff: true, sp: '' }), { head: n > 1 ? .36 : .3 }); x.restore(); }) }; }
export function boardShot(ctx, t, d, c) { const items = (c.items || []).filter(it => it.t0 == null || t >= it.t0).map(it => { let r = boardPhoto(it);
    if (r.t0 != null) { const u = clamp((t - r.t0) / .3); if (u < 1) { const e = 1 - Math.pow(1 - u, 3); r = { ...r, y: r.y - (1 - e) * 300, rot: (r.rot || 0) + (1 - e) * .3 * (r.x > 960 ? 1 : -1) }; } } return r; });
  TPL.board(ctx, t, { dur: d, ...c, items }); }
