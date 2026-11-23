// ГОТОВО: L16 зал Colossus внутри (гл. 5–6, исполнитель B): плейт прохода, стойка в проходе, масштаб, свет, ворота в торце, дальние ряды.
// staging/colossus_int.js — L16 (assets/bg_colossus_interior.png): бесконечный проход между стойками, точка схода ≈ (960, 640).
// Точки плейта: пол прохода — между основаниями стоек (у y 760: x ≈ 590–1330; у y 900: x ≈ 330–1580); ближние стойки слева 0–300 и справа
//   1660–1920 (ручки дверец ≈ (75, 515) и (1845, 515)); вторые стойки 330–590 (лицевая сторона до y ≈ 800) и 1340–1600; бра на колоннах (320, 260), (1590, 260).
// Масштаб: стойка ~2.2 м = 280 px у ступней y 720 -> fs = .0032·(y − 640): у y 770 рост фигуры ≈ 360 px. Герои стоят в проходе (ступни y 740–800).
// Свет — потолочные лампы и зелёные огни: noirShade([.3, -1]). Переднего плана нет (герои в проходе, стойки по бокам).
import { W, H, toS, glowSpot, plate as plateAt } from './common.js';
import { makeLoc } from './B_kit.js';
const lerp = (a, b, k) => a + (b - a) * k;
import intPlate from '../../assets/bg_colossus_interior.png';
export const CFG = { horizon: 640, fsK: .0032, light: [.3, -1], warm: '#ffd9a0',
  jensen: [880, 770], guard: [1080, 780], rackL: [735, 560], handleR: [1845, 515],
  far: { L: [[800, 560, 720], [850, 585, 700], [885, 600, 690]], R: [[1120, 560, 720], [1075, 585, 700], [1040, 600, 690]] },   // дальние стойки: x, верх, низ
  views: { wide: { cx: 960, cy: 560, k: 1.15 }, far: { cx: 960, cy: 600, k: 1.9 }, jensen: { cx: 860, cy: 560, k: 2.4 }, guard: { cx: 1080, cy: 560, k: 2.6 } } };
export const views = CFG.views;
const LOC = makeLoc(intPlate, CFG);
export const A = LOC.A, fsAt = LOC.fsAt, scene = LOC.draw;
const c01 = u => Math.max(0, Math.min(1, u));
// дальние ряды загораются: k 0..1 — по очереди от ближних к дальним (огни-точки на лицевых сторонах дальних стоек)
export function farRows(ctx, v, t, k) { if (k <= 0) return; ctx.save(); ctx.globalCompositeOperation = 'screen';
  ['L', 'R'].forEach(sd => CFG.far[sd].forEach(([x, y0, y1], i) => { const q = c01(k * 3.2 - i * .7); if (q <= 0) return;
    for (let j = 0; j < 7; j++) { const P = toS(v, [x + (sd === 'L' ? -1 : 1) * (j % 2) * 6, y0 + (y1 - y0) * j / 7]), r = (7 - i * 1.5) * v.k;
      ctx.fillStyle = `rgba(120,255,160,${.85 * q})`; ctx.beginPath(); ctx.arc(P[0], P[1], Math.max(1.2, r * .5), 0, 7); ctx.fill(); }
    const C = toS(v, [x, (y0 + y1) / 2]); glowSpot(ctx, C[0], C[1], 60 * v.k, '90,255,140', .35 * q); })); ctx.restore(); }
// ворота в торце зала: створки расходятся, из щели — полоса света по полу к камере; open 0..1
export function gate(ctx, v, open) { const G = [900, 535, 1020, 690], gap = 34 * open, P0 = toS(v, [G[0], G[1]]), P1 = toS(v, [G[2], G[3]]), mx = (P0[0] + P1[0]) / 2, gp = gap * v.k;
  ctx.save(); const w = P1[0] - P0[0], h = P1[1] - P0[1];
  if (open > 0) { ctx.save(); ctx.globalCompositeOperation = 'screen'; const B = toS(v, [960, 1080]), g = ctx.createLinearGradient(0, P1[1], 0, B[1]); g.addColorStop(0, `rgba(255,236,190,${.55 * open})`); g.addColorStop(1, 'rgba(255,230,180,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(mx - gp / 2, P1[1]); ctx.lineTo(mx + gp / 2, P1[1]); ctx.lineTo(mx + gp * 9, B[1]); ctx.lineTo(mx - gp * 9, B[1]); ctx.closePath(); ctx.fill();
    ctx.fillStyle = `rgba(255,246,220,${.95 * open})`; ctx.fillRect(mx - gp / 2, P0[1], gp, h); glowSpot(ctx, mx, P0[1] + h * .5, 120 * v.k, '255,236,190', .5 * open); ctx.restore(); }
  for (const sd of [-1, 1]) { const x0 = sd < 0 ? P0[0] : mx + gp / 2, x1 = sd < 0 ? mx - gp / 2 : P1[0];
    ctx.fillStyle = '#1c2a2e'; ctx.fillRect(x0, P0[1], x1 - x0, h); ctx.strokeStyle = '#0a1012'; ctx.lineWidth = 2 * v.k; ctx.strokeRect(x0, P0[1], x1 - x0, h);
    ctx.strokeStyle = 'rgba(120,200,190,.25)'; for (let i = 1; i < 5; i++) { ctx.beginPath(); ctx.moveTo(x0, P0[1] + h * i / 5); ctx.lineTo(x1, P0[1] + h * i / 5); ctx.stroke(); } }
  ctx.fillStyle = '#e8c040'; ctx.fillRect(P0[0], P0[1] - 6 * v.k, w, 5 * v.k); ctx.restore(); }
export { W, H };
// торцевая стена зала с воротами (ревью #50: ворота висели плоским прямоугольником посреди прохода): стена перекрывает проход в глубине
//   (между стойками, от потолка до пола на глубине дальних ламп), ворота — в стене; open 0..1 — створки расходятся, из щели свет по полу
export function endGate(ctx, v, open) { const P = q => toS(v, q), s = v.k, o = c01(open);
  const wall = [[886, 545], [1036, 545], [1040, 676], [882, 676]].map(P), G0 = P([922, 584]), G1 = P([1000, 674]), mx = (G0[0] + G1[0]) / 2, gw = G1[0] - G0[0], gh = G1[1] - G0[1], gp = gw * .45 * o;
  ctx.save(); ctx.lineJoin = 'round';
  ctx.beginPath(); wall.forEach((q, i) => (i ? ctx.lineTo(...q) : ctx.moveTo(...q))); ctx.closePath(); const g = ctx.createLinearGradient(0, wall[0][1], 0, wall[2][1]); g.addColorStop(0, '#16262a'); g.addColorStop(1, '#22383a');
  ctx.fillStyle = g; ctx.fill(); ctx.lineWidth = 2.5 * s; ctx.strokeStyle = '#081012'; ctx.stroke();
  ctx.strokeStyle = 'rgba(120,200,190,.18)'; ctx.lineWidth = 1.2 * s; for (let i = 1; i < 6; i++) { const x = lerp(wall[0][0], wall[1][0], i / 6); ctx.beginPath(); ctx.moveTo(x, wall[0][1]); ctx.lineTo(x, G0[1] - 4 * s); ctx.stroke(); }
  ctx.fillStyle = '#e8c040'; ctx.fillRect(G0[0] - 3 * s, G0[1] - 6 * s, gw + 6 * s, 3.5 * s);                                     // жёлтая окантовка проёма
  if (o > 0) { ctx.fillStyle = `rgba(255,246,220,${.95 * o})`; ctx.fillRect(mx - gp, G0[1], gp * 2, gh);
    ctx.save(); ctx.globalCompositeOperation = 'screen'; const B = P([960, 1080]), g2 = ctx.createLinearGradient(0, G1[1], 0, B[1]); g2.addColorStop(0, `rgba(255,236,190,${.55 * o})`); g2.addColorStop(1, 'rgba(255,230,180,0)');
    ctx.fillStyle = g2; ctx.beginPath(); ctx.moveTo(mx - gp, G1[1]); ctx.lineTo(mx + gp, G1[1]); ctx.lineTo(mx + gp * 14, B[1]); ctx.lineTo(mx - gp * 14, B[1]); ctx.closePath(); ctx.fill(); ctx.restore();
    glowSpot(ctx, mx, G0[1] + gh * .5, 90 * s, '255,236,190', .5 * o); }
  for (const sd of [-1, 1]) { const x0 = sd < 0 ? G0[0] : mx + gp, x1 = sd < 0 ? mx - gp : G1[0]; if (x1 - x0 < .5) continue;
    ctx.fillStyle = '#2a3c40'; ctx.fillRect(x0, G0[1], x1 - x0, gh); ctx.strokeStyle = '#081012'; ctx.lineWidth = 2 * s; ctx.strokeRect(x0, G0[1], x1 - x0, gh);
    ctx.strokeStyle = 'rgba(160,220,210,.22)'; ctx.lineWidth = 1 * s; for (let i = 1; i < 6; i++) { ctx.beginPath(); ctx.moveTo(x0, G0[1] + gh * i / 6); ctx.lineTo(x1, G0[1] + gh * i / 6); ctx.stroke(); } }
  ctx.restore(); }
// дальние ряды тёмные и загораются волной от ближних к дальним (k 0..1) — огни самого плейта (ревью #70: круглые точки чужого стиля):
//   темнота — мягкий эллипс вокруг точки схода; граница света уходит в глубину (радиус сжимается), на границе — зелёная волна
export function farDark(ctx, v, k) { const VP = toS(v, [960, 622]), R0 = 560 * v.k, r = R0 * (1 - c01(k)); if (r <= 2) return;
  ctx.save(); const g = ctx.createRadialGradient(VP[0], VP[1], 0, VP[0], VP[1], r); g.addColorStop(0, 'rgba(3,8,10,.86)'); g.addColorStop(.4, 'rgba(3,8,10,.74)'); g.addColorStop(.75, 'rgba(3,8,10,.32)'); g.addColorStop(1, 'rgba(3,8,10,0)');
  ctx.translate(VP[0], VP[1]); ctx.scale(1, .62); ctx.translate(-VP[0], -VP[1]); ctx.fillStyle = g; ctx.fillRect(VP[0] - r, VP[1] - r, 2 * r, 2 * r); ctx.restore();
  if (k > 0 && k < 1) { ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.translate(VP[0], VP[1]); ctx.scale(1, .5); ctx.strokeStyle = 'rgba(110,255,160,' + (.25 * Math.sin(Math.PI * k)).toFixed(3) + ')'; ctx.lineWidth = 26 * v.k; ctx.filter = 'blur(' + (10 * v.k).toFixed(1) + 'px)'; ctx.beginPath(); ctx.arc(0, 0, r * .9, 0, 7); ctx.stroke(); ctx.restore(); } }
// погасание дальних рядов (обратная волна): k 0..1 — от дальних к ближним темнеет (ряды пусты)
export function farOff(ctx, v, k) { farDark(ctx, v, 1 - k); }
// ревью 2 №124: торцевая стена во всю ширину прохода — за рамой «колонны x 742/1172 + балка y 392» (их рисует плейт, стена встаёт сразу за ними):
//   прямоугольник x 750–1170, y 396–714 перекрывает всё, что дальше (стойки, лампы, трубы); в стене — откатные ворота; open 0..1 — створки
//   расходятся, из щели свет на пол прохода. Стена освещена потолочной лампой перед ней (светлее сверху по центру), пол у стены отражает её тёмным.
export function endWall(ctx, v, open) { const P = q => toS(v, q), s = v.k, o = c01(open);
  const X0 = 748, X1 = 1172, Y0 = 400, Y1 = 714, a = P([X0, Y0]), b = P([X1, Y1]), w = b[0] - a[0], h = b[1] - a[1];
  ctx.save(); ctx.lineJoin = 'round';
  const g = ctx.createLinearGradient(0, a[1], 0, b[1]); g.addColorStop(0, '#2c4a4c'); g.addColorStop(.5, '#22393c'); g.addColorStop(1, '#1a2c2e'); ctx.fillStyle = g; ctx.fillRect(a[0], a[1], w, h);
  const r = ctx.createRadialGradient(a[0] + w / 2, a[1], 10 * s, a[0] + w / 2, a[1], w * .55); r.addColorStop(0, 'rgba(255,214,150,.22)'); r.addColorStop(1, 'rgba(255,214,150,0)'); ctx.fillStyle = r; ctx.fillRect(a[0], a[1], w, h);
  ctx.strokeStyle = 'rgba(8,16,18,.55)'; ctx.lineWidth = 1.6 * s;                                                          // бетонные панели
  for (let i = 1; i < 6; i++) { const x = a[0] + w * i / 6; ctx.beginPath(); ctx.moveTo(x, a[1]); ctx.lineTo(x, b[1]); ctx.stroke(); }
  for (let j = 1; j < 3; j++) { const y = a[1] + h * j / 3 - 30 * s; ctx.beginPath(); ctx.moveTo(a[0], y); ctx.lineTo(b[0], y); ctx.stroke(); }
  ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(a[0], a[1], w, 6 * s); ctx.fillRect(a[0], a[1], 5 * s, h); ctx.fillRect(b[0] - 5 * s, a[1], 5 * s, h);   // тень от балки и колонн
  // надпись по трафарету над воротами
  ctx.fillStyle = 'rgba(210,225,220,.55)'; ctx.font = `900 ${Math.round(26 * s)}px Bahnschrift, 'Arial Black', sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('COLOSSUS 1 — HALL B', a[0] + w / 2, a[1] + h * .17);
  // ворота: проём 120×150 по центру, жёлто-чёрная окантовка
  const G0 = P([900, 556]), G1 = P([1020, 714]), gw = G1[0] - G0[0], gh = G1[1] - G0[1], mx = (G0[0] + G1[0]) / 2, gp = gw * .5 * o;
  ctx.fillStyle = '#e8c040'; ctx.fillRect(G0[0] - 7 * s, G0[1] - 7 * s, gw + 14 * s, gh + 7 * s); ctx.save(); ctx.beginPath(); ctx.rect(G0[0] - 7 * s, G0[1] - 7 * s, gw + 14 * s, gh + 7 * s); ctx.rect(G0[0], G0[1], gw, gh + 2); ctx.clip('evenodd'); ctx.strokeStyle = '#141414'; ctx.lineWidth = 4 * s;
  for (let x = G0[0] - gh; x < G1[0] + 20 * s; x += 12 * s) { ctx.beginPath(); ctx.moveTo(x, G1[1]); ctx.lineTo(x + gh, G0[1] - 7 * s); ctx.stroke(); } ctx.restore();
  if (o > 0) { ctx.fillStyle = `rgba(255,246,220,${.95 * o})`; ctx.fillRect(mx - gp, G0[1], gp * 2, gh);
    ctx.save(); ctx.globalCompositeOperation = 'screen'; const B = P([960, 1080]), g2 = ctx.createLinearGradient(0, G1[1], 0, B[1]); g2.addColorStop(0, `rgba(255,236,190,${.38 * o})`); g2.addColorStop(1, 'rgba(255,230,180,0)');
    ctx.fillStyle = g2; ctx.beginPath(); ctx.moveTo(mx - gp, G1[1]); ctx.lineTo(mx + gp, G1[1]); ctx.lineTo(mx + gp * 3.2, B[1]); ctx.lineTo(mx - gp * 3.2, B[1]); ctx.closePath(); ctx.fill(); ctx.restore();
    glowSpot(ctx, mx, G0[1] + gh * .5, 80 * s, '255,236,190', .45 * o); }
  for (const sd of [-1, 1]) { const x0 = sd < 0 ? G0[0] : mx + gp, x1 = sd < 0 ? mx - gp : G1[0]; if (x1 - x0 < .5) continue;
    ctx.fillStyle = '#3a4c50'; ctx.fillRect(x0, G0[1], x1 - x0, gh); ctx.strokeStyle = '#081012'; ctx.lineWidth = 2 * s; ctx.strokeRect(x0, G0[1], x1 - x0, gh);
    ctx.strokeStyle = 'rgba(170,220,210,.25)'; ctx.lineWidth = 1 * s; for (let i = 1; i < 7; i++) { ctx.beginPath(); ctx.moveTo(x0, G0[1] + gh * i / 7); ctx.lineTo(x1, G0[1] + gh * i / 7); ctx.stroke(); } }
  ctx.strokeStyle = '#081012'; ctx.lineWidth = 2.5 * s; ctx.strokeRect(a[0], a[1], w, h);
  // отражение стены на мокром полу прохода
  const fl = ctx.createLinearGradient(0, b[1], 0, b[1] + 70 * s); fl.addColorStop(0, 'rgba(10,22,24,.55)'); fl.addColorStop(1, 'rgba(10,22,24,0)'); ctx.fillStyle = fl;
  ctx.beginPath(); ctx.moveTo(a[0], b[1]); ctx.lineTo(b[0], b[1]); ctx.lineTo(b[0] + 40 * s, b[1] + 70 * s); ctx.lineTo(a[0] - 40 * s, b[1] + 70 * s); ctx.closePath(); ctx.fill();
  // колонны рамы с бра — перед стеной (тот же плейт поверх)
  const pa = A(); if (pa) for (const [x0, x1] of [[734, 764], [1156, 1186]]) { const c0 = P([x0, 370]), c1 = P([x1, 730]); ctx.save(); ctx.beginPath(); ctx.rect(c0[0], c0[1], c1[0] - c0[0], c1[1] - c0[1]); ctx.clip(); plateAt(ctx, pa.plate, v); ctx.restore(); }
  ctx.restore(); }
// ревью 2 №140: «вдали загораются новые ряды» — без масок-пятен: тот же плейт с погашенными зелёными огнями стоек (LED off) лежит поверх
//   всего, что дальше рамы глубины s (сечение прохода вокруг точки схода (958, 625): x ± s, верх −1.08 s, пол +0.41 s); k 0..1 — рамы
//   по очереди уходят вглубь (ряды загораются по одному, от ближних к дальним), у только что загоревшегося ряда — короткое мигание LED.
const VPX = 958, VPY = 625, ROWS = [300, 216, 150, 106, 76, 54, 38, 26, 0];
let DARK = null;
function darkPlate() { if (DARK) return DARK; const a = A(); if (!a) return null; const im = a.plate, w = im.naturalWidth || im.width, h = im.naturalHeight || im.height;
  const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.drawImage(im, 0, 0, w, h); const d = x.getImageData(0, 0, w, h), p = d.data;
  for (let i = 0; i < p.length; i += 4) { const r = p[i], g = p[i + 1], b = p[i + 2], led = Math.max(0, Math.min(1, (g - Math.max(r + 25, b + 5)) / 60)) * Math.max(0, Math.min(1, (g - 90) / 60));
    const m = 1 - .72 * led; p[i] = r * m; p[i + 1] = g * (m - .08 * led); p[i + 2] = b * (m + .04 * led); }
  x.putImageData(d, 0, 0); return (DARK = c); }
const rowRect = (v, s) => { const a = toS(v, [VPX - s, VPY - 1.08 * s]), b = toS(v, [VPX + s, VPY + .41 * s]); return [a[0], a[1], b[0] - a[0], b[1] - a[1]]; };
export function farRowsOn(ctx, v, t, k) { const dk = darkPlate(); if (!dk) return; const n = ROWS.length - 1, q = Math.max(0, Math.min(1, k)) * n, i = Math.floor(q), f = q - i;
  if (i >= n) return; ctx.save();
  // ряд i+1 (между рамами i и i+1) загорается: мигание первые 40 % шага
  const flick = f < .4 && Math.sin(f * 60) > 0;
  const s0 = ROWS[i], s1 = ROWS[i + 1], R0 = rowRect(v, flick || f < .15 ? s0 : s1);
  ctx.beginPath(); ctx.rect(...R0); ctx.clip(); plateAt(ctx, dk, v); ctx.restore();
  // ревью 3 #277: ещё не загоревшаяся глубина заметно темнее (не только LED) — граница волны читается без звука; край затемнения мягкий (размытие), без рамки
  ctx.save(); ctx.filter = `blur(${Math.max(4, R0[2] * .06).toFixed(1)}px)`; ctx.fillStyle = 'rgba(2,10,12,.6)'; ctx.fillRect(R0[0] + R0[2] * .03, R0[1] + R0[3] * .03, R0[2] * .94, R0[3] * .94); ctx.restore(); }
