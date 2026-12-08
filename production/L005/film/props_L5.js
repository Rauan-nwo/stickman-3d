// film/props_L5.js — реквизит героев L005 (по эпохе сцены). Все heldX — формат person({ heldR }): (ctx, P экран кисти, s пикс./ед. фигуры, info{a, side}):
// предмет рисуется ОТ кисти (кисть-точка поверх перекрывает край ручки/ушка), масштаб реальный: рост фигуры ≈ 860 ед. = 1,75 м → 1 ед. ≈ 2 мм.
//   calculator  — карманный калькулятор Херберта (~75×140 мм, 1979: красные цифры, без надписей марки)
//   paperBag    — бумажный пакет с обедом Х. Л. Ханта (держит за свёрнутый верх)
//   briefcase   — портфель юриста (держит за ручку, висит вниз)
//   newspaper   — сложенная газета мужа 1971 (колонки — штрихи, без текста)
//   teapot      — серебряный чайник бабушки (держит за ручку)
//   cigarette   — сигарета трейдера между пальцами, дымок
//   rifle       — ружьё ковбоя (рычажное, ствол вверх на плечо)
//   heldFolder  — папка мексиканского чиновника (без герба: тёмно-зелёная, шнурок)
//   heldGavel   — молоток аукциониста (props_A.gavel)
//   heldBox     — коробка рабочего фабрики (props_A.box, плёнка)
//   heldSpoon   — одна серебряная ложка (сквозной предмет, assets_needed.md: «Not even a spoon?»)
import { ell } from 'engine';
import { gavel, box } from './props_A.js';
const INK = '#141014', TAU = Math.PI * 2;
const lg = (x, x0, y0, x1, y1, st) => { const g = x.createLinearGradient(x0, y0, x1, y1); st.forEach(([o, c]) => g.addColorStop(o, c)); return g; };
const rr = (x, a, b, w, h, r, fill, lw, stroke = INK) => { x.beginPath(); x.roundRect(a, b, w, h, r); if (fill) { x.fillStyle = fill; x.fill(); } if (lw) { x.lineWidth = lw; x.strokeStyle = stroke; x.stroke(); } };
const at = (ctx, P, s, fn, rot = 0) => { ctx.save(); ctx.translate(P[0], P[1]); ctx.rotate(rot); ctx.scale(s, s); ctx.lineJoin = 'round'; fn(ctx); ctx.restore(); };

export const calculator = (ctx, P, s) => at(ctx, P, s, x => {
  rr(x, -20, -78, 44, 74, 6, lg(x, -20, 0, 24, 0, [[0, '#3a3a40'], [1, '#18181c']]), 4);
  rr(x, -14, -72, 32, 16, 3, '#1a0a0a', 2); x.fillStyle = '#ff3a2a'; for (let i = 0; i < 4; i++) x.fillRect(-10 + i * 7, -68, 5, 8);
  for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) rr(x, -14 + c * 11, -50 + r * 11, 8, 8, 2, r === 3 && c === 2 ? '#c87a2a' : '#c8c8cc', 0);
}, -.12);
export const paperBag = (ctx, P, s) => at(ctx, P, s, x => {
  x.beginPath(); x.moveTo(-28, -4); x.lineTo(28, -4); x.lineTo(36, 30); x.lineTo(40, 120); x.lineTo(-40, 120); x.lineTo(-36, 30); x.closePath();
  x.fillStyle = lg(x, -40, 0, 40, 0, [[0, '#d8b880'], [.6, '#c09a5e'], [1, '#8a6a3a']]); x.fill(); x.lineWidth = 4; x.strokeStyle = INK; x.stroke();
  for (const k of [-14, 0, 14]) { x.beginPath(); x.moveTo(-30, k * .3 - 6 + 6); x.lineTo(30, k * .3 - 6 + 6); }
  x.beginPath(); x.moveTo(-30, 10); x.lineTo(30, 10); x.lineWidth = 3; x.strokeStyle = 'rgba(0,0,0,.35)'; x.stroke();
  x.beginPath(); x.moveTo(-20, 50); x.lineTo(-24, 110); x.moveTo(18, 40); x.lineTo(22, 110); x.lineWidth = 2.5; x.strokeStyle = 'rgba(0,0,0,.18)'; x.stroke();
});
export const briefcase = (ctx, P, s) => at(ctx, P, s, x => {
  x.beginPath(); x.moveTo(-22, 10); x.quadraticCurveTo(-22, -12, 0, -12); x.quadraticCurveTo(22, -12, 22, 10); x.lineWidth = 9; x.strokeStyle = INK; x.stroke(); x.lineWidth = 5; x.strokeStyle = '#5a3418'; x.stroke();
  rr(x, -96, 10, 192, 130, 12, lg(x, 0, 10, 0, 140, [[0, '#7a4a24'], [1, '#4a2a12']]), 5);
  x.fillStyle = '#d8b04a'; x.fillRect(-60, 20, 16, 14); x.fillRect(44, 20, 16, 14); x.beginPath(); x.moveTo(-96, 50); x.lineTo(96, 50); x.lineWidth = 3; x.strokeStyle = 'rgba(0,0,0,.35)'; x.stroke();
});
export const newspaper = (ctx, P, s) => at(ctx, P, s, x => {
  rr(x, -70, -30, 120, 160, 3, '#ece6d6', 4);
  x.fillStyle = '#2a2a2a'; x.fillRect(-60, -20, 100, 14);
  x.fillStyle = 'rgba(40,40,40,.4)'; for (let c = 0; c < 3; c++) for (let r = 0; r < 9; r++) x.fillRect(-60 + c * 34, 2 + r * 12, 28, 4);
  rr(x, -26, 30, 30, 30, 2, 'rgba(60,60,60,.45)', 0);
}, .25);
export const teapot = (ctx, P, s) => at(ctx, P, s, x => {
  x.beginPath(); x.moveTo(-16, -6); x.bezierCurveTo(-34, 0, -30, 50, -10, 54); x.lineWidth = 9; x.strokeStyle = INK; x.stroke(); x.lineWidth = 5; x.strokeStyle = '#d8dce4'; x.stroke();   // ручка — в кисти
  const g = lg(x, 0, 0, 110, 0, [[0, '#f8faff'], [.35, '#c8ccd6'], [.7, '#8a90a0'], [1, '#d8dce4']]);
  x.beginPath(); x.ellipse(50, 30, 54, 44, 0, 0, TAU); x.fillStyle = g; x.fill(); x.lineWidth = 4; x.strokeStyle = INK; x.stroke();
  x.beginPath(); x.moveTo(96, 34); x.quadraticCurveTo(124, 20, 138, -10); x.lineTo(146, -6); x.quadraticCurveTo(130, 36, 100, 56); x.closePath(); x.fillStyle = '#b8bcc8'; x.fill(); x.stroke();
  x.beginPath(); x.ellipse(50, -12, 30, 10, 0, 0, TAU); x.fillStyle = '#c8ccd6'; x.fill(); x.stroke(); ell(x, 50, -24, 8, 8, '#e8ecf2', INK, 3);
  x.beginPath(); x.ellipse(30, 70, 30, 6, 0, 0, TAU); x.fillStyle = '#9aa0ac'; x.fill(); x.stroke();
  x.beginPath(); x.moveTo(22, 4); x.quadraticCurveTo(10, 30, 20, 56); x.lineWidth = 6; x.strokeStyle = 'rgba(255,255,255,.75)'; x.stroke();
});
export const cigarette = (ctx, P, s) => at(ctx, P, s, x => {
  rr(x, 2, -6, 56, 12, 4, '#f4f0e6', 3); x.fillStyle = '#d8a060'; x.fillRect(2, -6, 14, 12); ell(x, 58, 0, 5, 6, '#ff7a2a', null);
  x.beginPath(); x.moveTo(60, -6); x.bezierCurveTo(80, -40, 50, -60, 70, -100); x.lineWidth = 5; x.strokeStyle = 'rgba(220,220,230,.4)'; x.stroke();
}, -.35);
// ружьё: кисть на шейке приклада, ствол вверх к плечу (rot — наклон; по умолчанию почти вертикально)
export const rifle = (ctx, P, s, info = {}) => at(ctx, P, s, x => {
  x.beginPath(); x.moveTo(-10, 10); x.lineTo(-24, 120); x.lineTo(10, 126); x.lineTo(14, 20); x.closePath(); x.fillStyle = lg(x, -24, 0, 14, 0, [[0, '#8a5a2a'], [1, '#5a3414']]); x.fill(); x.lineWidth = 4; x.strokeStyle = INK; x.stroke();
  rr(x, -8, -40, 18, 56, 3, '#3a3a40', 3); x.beginPath(); x.arc(10, 6, 16, -.5, 1.6); x.lineWidth = 4; x.strokeStyle = INK; x.stroke();
  rr(x, -5, -330, 9, 296, 3, lg(x, -5, 0, 4, 0, [[0, '#6a6a74'], [1, '#26262c']]), 3); rr(x, -9, -250, 7, 190, 3, '#6a4220', 2.5);
}, (info.side || 1) * -.18);
export const heldFolder = (ctx, P, s) => at(ctx, P, s, x => {
  rr(x, -10, -40, 150, 110, 6, lg(x, 0, -40, 0, 70, [[0, '#2a5a3a'], [1, '#163a22']]), 4);
  x.beginPath(); x.moveTo(60, -40); x.lineTo(60, 70); x.lineWidth = 2.5; x.strokeStyle = 'rgba(255,255,255,.15)'; x.stroke();
  rr(x, 20, -6, 80, 26, 3, '#ece6d6', 2.5); ell(x, 130, 14, 6, 6, '#c8a850', INK, 2); x.beginPath(); x.moveTo(130, 14); x.quadraticCurveTo(150, 40, 132, 60); x.lineWidth = 2.5; x.strokeStyle = '#c8a850'; x.stroke();
}, .1);
export const heldGavel = (ctx, P, s) => gavel(ctx, P[0], P[1], s, -.5);
export const heldBox = (ctx, P, s) => box(ctx, P[0] + 60 * s, P[1] + 40 * s, 200 * s, { open: 0, label: '' });
// серебряная ложка: кисть на черенке, черпало вверх
export const heldSpoon = (ctx, P, s) => at(ctx, P, s, x => {
  const g = lg(x, -10, 0, 12, 0, [[0, '#f8faff'], [.5, '#b8bcc8'], [1, '#e8ecf2']]);
  x.beginPath(); x.moveTo(-5, 30); x.quadraticCurveTo(-7, -40, -4, -78); x.lineTo(4, -78); x.quadraticCurveTo(7, -40, 5, 30); x.quadraticCurveTo(0, 38, -5, 30); x.fillStyle = g; x.fill(); x.lineWidth = 3; x.strokeStyle = INK; x.stroke();
  x.beginPath(); x.ellipse(0, -102, 17, 27, 0, 0, TAU); x.fillStyle = g; x.fill(); x.stroke();
  x.beginPath(); x.ellipse(-5, -108, 5, 12, -.2, 0, TAU); x.fillStyle = 'rgba(255,255,255,.85)'; x.fill();
}, -.15);
