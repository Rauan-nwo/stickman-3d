// film/props_A.js — реквизит глав 2–4 (исполнитель A). Правило хвата (props.js): кисть-точка рисуется ПОСЛЕ предмета и перекрывает его край,
// предмет уходит от кисти, масштаб реальный. Все надписи — на самой вещи (экран, лист, вывеска, штамп), шрифты документов движка.
// Координаты: (x, y) — экран; w — ширина предмета в пикселях экрана (из масштаба героя/плейта: s · ширина в единицах фигуры).
import { ell, NOIR_FONT, clamp } from 'engine';
const TAU = Math.PI * 2, INK = '#141014';
export const TYPE = NOIR_FONT.type, LABEL = NOIR_FONT.label;
const lg = (x, x0, y0, x1, y1, st) => { const g = x.createLinearGradient(x0, y0, x1, y1); st.forEach(([o, c]) => g.addColorStop(o, c)); return g; };
const txt = (x, s, px, py, size, col, o = {}) => { x.save(); x.font = `${o.wt || 800} ${Math.round(size)}px ${o.font || LABEL}`; x.fillStyle = col; x.textAlign = o.al || 'center'; x.textBaseline = o.bl || 'middle'; x.fillText(s, px, py, o.max || 1e5); x.restore(); };

// ---------- коробка (переезд) ----------
// картонная коробка: (x, y) — центр низа, w — ширина; open 0..1 — клапаны открыты; tape 0..1 — скотч поверх (заклеена); label — надпись маркером
export function box(ctx, x, y, w, o = {}) {
  const h = w * .62, d = w * .18, open = o.open ?? 1, tape = o.tape ?? 0;
  ctx.save(); ctx.translate(x, y); ctx.rotate(o.a || 0); ctx.lineJoin = 'round';
  ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.beginPath(); ctx.ellipse(0, 0, w * .56, w * .06, 0, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-w / 2, -h); ctx.lineTo(-w / 2 + d, -h - d * .7); ctx.lineTo(w / 2 + d, -h - d * .7); ctx.lineTo(w / 2, -h); ctx.closePath(); ctx.fillStyle = open > .5 ? '#5a3c1e' : '#c89a5e'; ctx.fill(); ctx.lineWidth = w * .012; ctx.strokeStyle = INK; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(w / 2, -h); ctx.lineTo(w / 2 + d, -h - d * .7); ctx.lineTo(w / 2 + d, -d * .7); ctx.lineTo(w / 2, 0); ctx.closePath(); ctx.fillStyle = '#9a7040'; ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.rect(-w / 2, -h, w, h); ctx.fillStyle = lg(ctx, 0, -h, 0, 0, [[0, '#d8aa6a'], [1, '#b8884a']]); ctx.fill(); ctx.stroke();
  if (open > .01) for (const sd of [-1, 1]) { const fx = sd * w / 2, a = (1 - open) * 1.5; ctx.save(); ctx.translate(fx * .98, -h); ctx.rotate(sd * (-.35 - a * 0) * open);
    ctx.beginPath(); ctx.rect(sd > 0 ? 0 : -w * .32, -h * .34 * open, w * .32, h * .34 * open); ctx.fillStyle = '#c8985a'; ctx.fill(); ctx.stroke(); ctx.restore(); }
  if (o.stuff === 'items') {   // ревью 3 (новая опция): узнаваемые вещи торчат из проёма — книги, рамка с фото, кружка (вместо ряда шаров)
    const y0 = -h - d * .15; ctx.lineWidth = w * .01; ctx.strokeStyle = INK;
    [['#7a2a2a', -.34, .26], ['#2a4a7a', -.27, .3], ['#3a6a3a', -.2, .24]].forEach(([c, x, hh]) => { ctx.fillStyle = c; ctx.beginPath(); ctx.rect(w * x, y0 - w * hh * .5, w * .065, w * hh * .5 + d * .2); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#e8dcc0'; ctx.fillRect(w * x + w * .01, y0 - w * hh * .5 + w * .03, w * .045, w * .012); });
    ctx.save(); ctx.translate(w * .02, y0); ctx.rotate(-.12); ctx.fillStyle = '#6a4a2a'; ctx.beginPath(); ctx.rect(-w * .1, -w * .2, w * .2, w * .2 + d * .2); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#9ab8d8'; ctx.fillRect(-w * .075, -w * .175, w * .15, w * .12); ctx.fillStyle = '#f2e6d0'; ctx.beginPath(); ctx.arc(0, -w * .13, w * .025, 0, TAU); ctx.fill(); ctx.restore();
    ctx.fillStyle = '#c8d4e8'; ctx.beginPath(); ctx.rect(w * .2, y0 - w * .13, w * .1, w * .13 + d * .2); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.arc(w * .315, y0 - w * .07, w * .03, -Math.PI / 2, Math.PI / 2); ctx.lineWidth = w * .014; ctx.stroke(); }
  else if (o.stuff) { ctx.fillStyle = '#efe9dc'; for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.arc(-w * .3 + i * w * .12, -h - d * .2, w * .06, 0, TAU); ctx.fill(); } }
  if (tape > 0) { ctx.fillStyle = 'rgba(214,190,130,.95)'; ctx.fillRect(-w * .06, -h - d * .7, w * .12, (h * .5 + d) * clamp(tape)); ctx.strokeStyle = 'rgba(0,0,0,.25)'; ctx.lineWidth = 1.5; ctx.strokeRect(-w * .06, -h - d * .7, w * .12, (h * .5 + d) * clamp(tape)); }
  if (o.label) txt(ctx, o.label, 0, -h * .45, w * .13, '#2a1c10', { font: "'Segoe Print', 'Comic Sans MS', cursive", wt: 700, max: w * .85 });
  ctx.restore();
}
// рулон скотча в кисти (диспенсер не нужен): (x, y) — центр, r — радиус
export function tapeRoll(ctx, x, y, r) { ctx.save(); ell(ctx, x, y, r, r, '#d6be82', INK, r * .1); ell(ctx, x, y, r * .55, r * .55, '#6a5030', INK, r * .08); ctx.restore(); }

// ---------- микрофон ----------
export function mic(ctx, x, y, s, a = 0) {   // (x, y) — кисть на ручке; s — пикселей на единицу фигуры; ручка 120 ед., шар ⌀ 56
  ctx.save(); ctx.translate(x, y); ctx.rotate(a);
  ctx.fillStyle = '#1a1a20'; ctx.beginPath(); ctx.roundRect(-11 * s, -120 * s, 22 * s, 140 * s, 8 * s); ctx.fill(); ctx.lineWidth = 3 * s; ctx.strokeStyle = INK; ctx.stroke();
  ctx.fillStyle = '#c83a2a'; ctx.fillRect(-16 * s, -132 * s, 32 * s, 26 * s); ctx.strokeRect(-16 * s, -132 * s, 32 * s, 26 * s);
  txt(ctx, 'NEWS', 0, -119 * s, 11 * s, '#fff', { wt: 900 });
  ell(ctx, 0, -160 * s, 30 * s, 30 * s, '#8a8a92', INK, 3 * s); ctx.strokeStyle = 'rgba(0,0,0,.35)'; ctx.lineWidth = 2 * s;
  for (let k = -2; k <= 2; k++) { ctx.beginPath(); ctx.moveTo(-28 * s, -160 * s + k * 10 * s); ctx.lineTo(28 * s, -160 * s + k * 10 * s); ctx.stroke(); }
  ctx.restore();
}

// ---------- ноутбук ----------
// ноутбук экраном к зрителю (стоит на столе / на предплечье): (x, y) — центр нижней кромки, w — ширина; screen(x, w, h)
export function laptop(ctx, x, y, w, a = 0, screen, back = false) {
  const h = w * .64;
  ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(-w * .56, 0); ctx.lineTo(w * .56, 0); ctx.lineTo(w * .5, w * .07); ctx.lineTo(-w * .5, w * .07); ctx.closePath(); ctx.fillStyle = '#9a9aa2'; ctx.fill(); ctx.lineWidth = w * .015; ctx.strokeStyle = INK; ctx.stroke();
  ctx.beginPath(); ctx.roundRect(-w / 2, -h, w, h, w * .03); ctx.fillStyle = back ? '#b4b4bc' : '#1a1a20'; ctx.fill(); ctx.stroke();
  if (back) ell(ctx, 0, -h / 2, w * .07, w * .07, 'rgba(255,255,255,.6)', null);
  else { const m = w * .04; ctx.save(); ctx.beginPath(); ctx.rect(-w / 2 + m, -h + m, w - 2 * m, h - 2 * m); ctx.clip(); ctx.translate(-w / 2 + m, -h + m); ctx.fillStyle = '#0d1420'; ctx.fillRect(0, 0, w - 2 * m, h - 2 * m); if (screen) screen(ctx, w - 2 * m, h - 2 * m); ctx.restore(); }
  ctx.restore();
}

// ---------- экраны (телефон, монитор, ноутбук): функции (x, w, h) ----------
// код: строки «льются» (k 0..1 — сколько строк); chat — шапка окна чата
export function codeScreen(o = {}) { const { k = 1, title = null, t = 0, grey = 0 } = o;
  return (x, w, h) => { x.fillStyle = '#0e1622'; x.fillRect(0, 0, w, h); let y0 = h * .08;
    if (title) { x.fillStyle = '#d4a27a'; x.fillRect(0, 0, w, h * .16); txt(x, title, w * .5, h * .08, h * .09, '#1a120c', { wt: 900, max: w * .92 }); y0 = h * .22; }
    const n = 14, rows = Math.floor(n * clamp(k)); const cols = ['#5fb7ff', '#9ad87a', '#e8c86a', '#c792ea', '#9aa4b2'];
    for (let i = 0; i < rows; i++) { const yy = y0 + i * h * .056; if (yy > h * .95) break; const ind = ((i * 7) % 4) * w * .05, ln = w * (.22 + ((i * 37) % 50) / 100);
      x.fillStyle = cols[i % cols.length]; x.fillRect(w * .05 + ind, yy, Math.min(ln, w * .9 - ind), h * .024); }
    if (k < 1 && rows < n) { const on = Math.floor(t * 4) % 2; if (on) { x.fillStyle = '#e8eef6'; x.fillRect(w * .05, y0 + rows * h * .056, w * .02, h * .03); } }
    if (grey > 0) { x.fillStyle = `rgba(120,124,130,${clamp(grey)})`; x.fillRect(0, 0, w, h); } }; }
// серый экран (доступ отозван): k — штамп ACCESS REVOKED (0..1)
export function greyScreen(o = {}) { const { stamp = 0 } = o;
  return (x, w, h) => { x.fillStyle = '#7e8288'; x.fillRect(0, 0, w, h); x.fillStyle = 'rgba(0,0,0,.08)'; for (let i = 0; i < 8; i++) x.fillRect(0, i * h / 8, w, 1);
    if (stamp > 0) stampText(x, w / 2, h / 2, w * .86, 'ACCESS REVOKED', stamp, -.12); }; }
// чат: пузыри (user справа, бот слева); typing 0..1 — набор последнего пузыря
export function chatScreen(o = {}) { const { lines = [], title = '', typing = 1, light = false } = o;
  return (x, w, h) => { x.fillStyle = light ? '#f2f2f0' : '#121722'; x.fillRect(0, 0, w, h);
    if (title) { x.fillStyle = light ? '#e0dcd4' : '#1e2636'; x.fillRect(0, 0, w, h * .12); txt(x, title, w / 2, h * .06, h * .055, light ? '#222' : '#e8eef6', { max: w * .9 }); }
    let y = h * .18; lines.forEach(([who, s], i) => { const last = i === lines.length - 1, str = last ? s.slice(0, Math.ceil(s.length * clamp(typing))) : s, me = who === 'me';
      x.save(); x.font = `600 ${Math.round(w * .055)}px ${LABEL}`; const tw = Math.min(w * .7, x.measureText(s).width + w * .08); x.restore();
      const bx = me ? w - tw - w * .05 : w * .05; x.fillStyle = me ? '#2f7bf0' : (light ? '#dcdcd8' : '#2a3242'); x.beginPath(); x.roundRect(bx, y, tw, h * .1, w * .04); x.fill();
      txt(x, str, bx + w * .04, y + h * .05, w * .055, me ? '#fff' : (light ? '#111' : '#e8eef6'), { al: 'left', wt: 600, max: tw - w * .06 }); y += h * .14; }); }; }
// тёмный экран X с ответом Маска (печатается слово за словом): k 0..1
export function replyScreen(o = {}) { const { k = 1, t = 0 } = o, text = 'Your AI hates Whites & Asians…';
  return (x, w, h) => { x.fillStyle = '#15181e'; x.fillRect(0, 0, w, h);
    x.fillStyle = '#5a6270'; x.beginPath(); x.arc(w * .14, h * .12, w * .07, 0, TAU); x.fill();
    txt(x, 'Elon Musk', w * .26, h * .1, w * .07, '#eef0f4', { al: 'left', max: w * .7 }); txt(x, 'replying to @AnthropicAI', w * .26, h * .16, w * .045, '#8a93a2', { al: 'left', wt: 600, max: w * .7 });
    const words = text.split(' '), n = Math.ceil(words.length * clamp(k)), s = words.slice(0, n).join(' ');
    x.save(); x.font = `700 ${Math.round(w * .085)}px ${LABEL}`; x.fillStyle = '#e4e6ea'; x.textAlign = 'left'; x.textBaseline = 'alphabetic';
    const lines = []; let ln = ''; for (const wd of s.split(' ')) { const tt = ln ? ln + ' ' + wd : wd; if (x.measureText(tt).width > w * .84 && ln) { lines.push(ln); ln = wd; } else ln = tt; } if (ln) lines.push(ln);
    lines.forEach((l, i) => x.fillText(l, w * .08, h * .32 + i * w * .11)); const last = lines[lines.length - 1] || '';
    if (k < 1 || Math.floor(t * 3) % 2) { x.fillStyle = '#5fb7ff'; x.fillRect(w * .08 + x.measureText(last).width + w * .02, h * .32 + (lines.length - 1) * w * .11 - w * .075, w * .02, w * .085); }
    x.restore(); }; }

// ---------- штамп / надписи ----------
export function stampText(x, cx, cy, w, s, k = 1, a = -.1, col = '#C8231F') {
  if (k <= 0) return; const sc = k < .5 ? 1.5 - k : 1; x.save(); x.translate(cx, cy); x.rotate(a); x.scale(sc, sc); x.globalAlpha = Math.min(1, k * 2) * .92;
  x.font = `900 ${Math.round(w * .14)}px Bahnschrift, 'Arial Black', sans-serif`; const tw = Math.min(w * .9, x.measureText(s).width), hh = w * .2;
  x.strokeStyle = col; x.lineWidth = w * .025; x.strokeRect(-tw / 2 - w * .04, -hh / 2, tw + w * .08, hh); x.fillStyle = col; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(s, 0, w * .008, w * .9); x.restore();
}

// ---------- чек ----------
// гигантский чек: (x, y) — центр, w — ширина; amount — строка суммы; unroll 0..1 — разворачивается (слева направо); drop — сколько нулей упало
export function bigCheck(ctx, x, y, w, o = {}) {
  const { amount = '$1,000,000,000', unroll = 1, a = 0, words = 'One billion dollars', box = true } = o, h = w * .42;
  if (unroll <= .01) return; ctx.save(); ctx.translate(x, y); ctx.rotate(a);
  ctx.beginPath(); ctx.rect(-w / 2, -h / 2, w * clamp(unroll), h); ctx.clip();
  ctx.shadowColor = 'rgba(0,0,0,.45)'; ctx.shadowBlur = w * .03; ctx.shadowOffsetY = w * .015; ctx.fillStyle = '#f2ecd6'; ctx.fillRect(-w / 2, -h / 2, w, h); ctx.shadowColor = 'transparent';
  ctx.lineWidth = w * .006; ctx.strokeStyle = '#3a6a4a'; ctx.strokeRect(-w / 2 + w * .015, -h / 2 + w * .015, w - w * .03, h - w * .03);
  ctx.fillStyle = 'rgba(80,140,100,.12)'; for (let i = 0; i < 12; i++) ctx.fillRect(-w / 2, -h / 2 + i * h / 12, w, h / 24);
  txt(ctx, 'PAY TO THE ORDER OF', -w * .44, -h * .26, w * .028, '#3a4a3a', { al: 'left', font: TYPE, wt: 700 });
  txt(ctx, 'OpenAI', -w * .1, -h * .27, w * .06, '#1c2a6a', { al: 'left', font: "'Segoe Print', cursive", wt: 700 });
  if (box) { ctx.fillStyle = '#fff'; ctx.fillRect(w * .16, -h * .1, w * .3, h * .2); ctx.strokeStyle = '#3a6a4a'; ctx.lineWidth = w * .004; ctx.strokeRect(w * .16, -h * .1, w * .3, h * .2);
  txt(ctx, amount, w * .31, 0, w * .045, '#111', { font: TYPE, wt: 900, max: w * .28 }); }
  txt(ctx, words, -w * .42, h * .02, w * .034, '#1c2a6a', { al: 'left', font: "'Segoe Print', cursive", wt: 700, max: w * .55 });
  ctx.strokeStyle = '#555'; ctx.lineWidth = w * .002; ctx.beginPath(); ctx.moveTo(w * .1, h * .3); ctx.lineTo(w * .44, h * .3); ctx.stroke();
  txt(ctx, 'E. Musk', w * .27, h * .24, w * .045, '#1c2a6a', { font: "'Segoe Print', cursive", wt: 700 });
  ctx.restore();
}

// ---------- табличка на столе / на двери ----------
// табличка-домик или накладная табличка: (x, y) — центр, w — ширина
export function nameplate(ctx, x, y, w, s, a = 0, o = {}) {
  const h = w * .26; ctx.save(); ctx.translate(x, y); ctx.rotate(a);
  ctx.shadowColor = 'rgba(0,0,0,.45)'; ctx.shadowBlur = w * .04; ctx.fillStyle = o.bg || '#2a2420'; ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, w * .03); ctx.fill(); ctx.shadowColor = 'transparent';
  ctx.lineWidth = w * .02; ctx.strokeStyle = o.rim || '#c8a24a'; ctx.stroke();
  txt(ctx, s, 0, h * .04, h * .46, o.col || '#e8c86a', { wt: 900, max: w * .88 }); ctx.restore();
}
// табличка-домик CAREFUL (картон на столе): (x, y) — центр низа, w — ширина
export function tent(ctx, x, y, w, s, k = 1) {
  if (k <= 0) return; const h = w * .42; ctx.save(); ctx.translate(x, y); ctx.scale(1, clamp(k));
  ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.beginPath(); ctx.ellipse(0, 0, w * .55, w * .05, 0, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-w / 2, 0); ctx.lineTo(-w * .46, -h); ctx.lineTo(w * .46, -h); ctx.lineTo(w / 2, 0); ctx.closePath(); ctx.fillStyle = '#f4efe2'; ctx.fill(); ctx.lineWidth = w * .015; ctx.strokeStyle = INK; ctx.stroke();
  txt(ctx, s, 0, -h * .5, h * .5, '#c8432a', { wt: 900, max: w * .85, font: "Bahnschrift, 'Arial Black', sans-serif" }); ctx.restore();
}
// кружка: (x, y) — центр низа, w
export function mug(ctx, x, y, w, col = '#e8e2d4') { ctx.save(); ctx.translate(x, y); const h = w * 1.05; ctx.lineWidth = w * .07; ctx.strokeStyle = INK;
  ctx.beginPath(); ctx.arc(w * .52, -h * .55, w * .22, -Math.PI / 2, Math.PI / 2); ctx.stroke();
  ctx.beginPath(); ctx.roundRect(-w / 2, -h, w, h, w * .08); ctx.fillStyle = col; ctx.fill(); ctx.stroke(); ell(ctx, 0, -h, w * .46, w * .1, '#3a2418', null); ctx.restore(); }

// ---------- бутылка, бокал, пробка ----------
export function bottle(ctx, x, y, s, a = 0, o = {}) {   // (x, y) — кисть у горлышка/корпуса; s — единица фигуры; бутылка 300 ед.
  ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(-14 * s, -150 * s); ctx.lineTo(-14 * s, -100 * s); ctx.quadraticCurveTo(-40 * s, -80 * s, -40 * s, -40 * s); ctx.lineTo(-40 * s, 150 * s); ctx.lineTo(40 * s, 150 * s); ctx.lineTo(40 * s, -40 * s); ctx.quadraticCurveTo(40 * s, -80 * s, 14 * s, -100 * s); ctx.lineTo(14 * s, -150 * s); ctx.closePath();
  ctx.fillStyle = lg(ctx, -40 * s, 0, 40 * s, 0, [[0, '#2a4a2a'], [.4, '#1a3a1c'], [1, '#081408']]); ctx.fill(); ctx.lineWidth = 4 * s; ctx.strokeStyle = INK; ctx.stroke();
  if (o.champagne) { ctx.fillStyle = '#d4b24a'; ctx.beginPath(); ctx.moveTo(-15 * s, -152 * s); ctx.lineTo(15 * s, -152 * s); ctx.lineTo(15 * s, -100 * s); ctx.quadraticCurveTo(36 * s, -84 * s, 38 * s, -62 * s); ctx.lineTo(-38 * s, -62 * s); ctx.quadraticCurveTo(-36 * s, -84 * s, -15 * s, -100 * s); ctx.closePath(); ctx.fill(); ctx.stroke();   // фольга шампанского до плеч
    ctx.fillStyle = '#f2ead2'; ctx.beginPath(); ctx.ellipse(0, 40 * s, 30 * s, 22 * s, 0, 0, TAU); ctx.fill(); ctx.stroke(); }
  else { ctx.fillStyle = '#d4b24a'; ctx.fillRect(-15 * s, -150 * s, 30 * s, 50 * s); ctx.fillStyle = '#f2ead2'; ctx.fillRect(-36 * s, 20 * s, 72 * s, 70 * s); ctx.strokeRect(-36 * s, 20 * s, 72 * s, 70 * s); }
  ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 6 * s; ctx.beginPath(); ctx.moveTo(-26 * s, -30 * s); ctx.lineTo(-26 * s, 130 * s); ctx.stroke();
  if (o.cork !== false) { ctx.fillStyle = '#c8a070'; ctx.fillRect(-10 * s, -172 * s, 20 * s, 24 * s); }
  ctx.restore(); }
export function cork(ctx, x, y, s, a = 0) { ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.fillStyle = '#c8a070'; ctx.strokeStyle = INK; ctx.lineWidth = 3 * s; ctx.beginPath(); ctx.roundRect(-11 * s, -14 * s, 22 * s, 28 * s, 5 * s); ctx.fill(); ctx.stroke(); ctx.restore(); }
export function flute(ctx, x, y, s, a = 0, fill = .7) {   // бокал: (x, y) — кисть на ножке
  ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.lineJoin = 'round'; ctx.strokeStyle = INK; ctx.lineWidth = 3 * s;
  ctx.beginPath(); ctx.moveTo(-26 * s, 40 * s); ctx.lineTo(26 * s, 40 * s); ctx.stroke(); ctx.beginPath(); ctx.moveTo(0, 40 * s); ctx.lineTo(0, -30 * s); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-18 * s, -150 * s); ctx.lineTo(18 * s, -150 * s); ctx.lineTo(12 * s, -36 * s); ctx.quadraticCurveTo(0, -26 * s, -12 * s, -36 * s); ctx.closePath(); ctx.fillStyle = 'rgba(220,235,245,.35)'; ctx.fill(); ctx.stroke();
  ctx.save(); ctx.clip(); ctx.fillStyle = 'rgba(240,200,90,.85)'; ctx.fillRect(-20 * s, -150 * s + 114 * s * (1 - fill), 40 * s, 120 * s); ctx.restore();
  ctx.fillStyle = 'rgba(255,255,255,.7)'; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc((i - 1) * 6 * s, (-60 - i * 20) * s, 2.5 * s, 0, TAU); ctx.fill(); }
  ctx.restore(); }

// ---------- бумаги ----------
// стопка листов/контрактов: (x, y) — центр низа, w; label — надпись на верхнем листе; n — листов
export function paperStack(ctx, x, y, w, o = {}) {
  const { label = '', n = 10, a = 0, col = '#f4f0e6', sub = '' } = o, th = w * .018;
  ctx.save(); ctx.translate(x, y); ctx.rotate(a);
  ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.beginPath(); ctx.ellipse(0, 0, w * .62, w * .08, 0, 0, TAU); ctx.fill();
  for (let i = 0; i < n; i++) { const dx = Math.sin(i * 2.1) * w * .012; ctx.fillStyle = i % 2 ? '#e8e2d2' : col; ctx.fillRect(-w / 2 + dx, -th * (i + 1), w, th); ctx.strokeStyle = 'rgba(0,0,0,.25)'; ctx.lineWidth = 1; ctx.strokeRect(-w / 2 + dx, -th * (i + 1), w, th); }
  const top = -th * n; ctx.beginPath(); ctx.moveTo(-w / 2, top); ctx.lineTo(-w * .44, top - w * .3); ctx.lineTo(w * .44, top - w * .3); ctx.lineTo(w / 2, top); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); ctx.lineWidth = w * .008; ctx.strokeStyle = INK; ctx.stroke();
  if (label) { ctx.save(); ctx.translate(0, top - w * .15); ctx.scale(1, .55); txt(ctx, label, 0, 0, w * .16, '#1c1c24', { wt: 900, max: w * .8, font: TYPE }); if (sub) txt(ctx, sub, 0, w * .16, w * .07, '#555', { wt: 700, max: w * .8, font: TYPE }); ctx.restore(); }
  ctx.restore();
}
// лист бумаги лицом к зрителю: (x, y) — центр, w; draw(x, w, h) — содержимое
export function sheet(ctx, x, y, w, a = 0, draw, col = '#f6f2e8') { const h = w * 1.3; ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.shadowColor = 'rgba(0,0,0,.4)'; ctx.shadowBlur = w * .05; ctx.shadowOffsetY = w * .02;
  ctx.fillStyle = col; ctx.fillRect(-w / 2, -h / 2, w, h); ctx.shadowColor = 'transparent'; ctx.lineWidth = Math.max(1, w * .006); ctx.strokeStyle = 'rgba(0,0,0,.35)'; ctx.strokeRect(-w / 2, -h / 2, w, h);
  ctx.translate(-w / 2, -h / 2); if (draw) draw(ctx, w, h); ctx.restore(); }
// строки текста на листе (серые полосы) — фон документа
export function lines(x, w, h, y0 = .3, n = 9, col = 'rgba(40,40,50,.35)') { x.fillStyle = col; for (let i = 0; i < n; i++) x.fillRect(w * .1, h * (y0 + i * .065), w * (i % 3 === 2 ? .55 : .8), h * .018); }
// конверт: (x, y) — центр, w; label — надпись; flap 0..1
export function envelope(ctx, x, y, w, label, a = 0, o = {}) { const h = w * .6; ctx.save(); ctx.translate(x, y); ctx.rotate(a);
  ctx.shadowColor = 'rgba(0,0,0,.45)'; ctx.shadowBlur = w * .05; ctx.shadowOffsetY = w * .02; ctx.fillStyle = o.col || '#d8b878'; ctx.fillRect(-w / 2, -h / 2, w, h); ctx.shadowColor = 'transparent';
  ctx.lineWidth = w * .008; ctx.strokeStyle = INK; ctx.strokeRect(-w / 2, -h / 2, w, h); ctx.beginPath(); ctx.moveTo(-w / 2, -h / 2); ctx.lineTo(0, h * .05); ctx.lineTo(w / 2, -h / 2); ctx.strokeStyle = 'rgba(0,0,0,.35)'; ctx.stroke();
  if (o.thick) { ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.fillRect(-w / 2, h / 2, w, w * .04); }
  if (label) txt(ctx, label, 0, h * .22, h * .2, '#2a1a10', { wt: 900, font: TYPE, max: w * .9 }); ctx.restore(); }
// папка: (x, y) — центр, w; label
export function folder(ctx, x, y, w, label, a = 0, col = '#c8a050') { const h = w * .78; ctx.save(); ctx.translate(x, y); ctx.rotate(a);
  ctx.shadowColor = 'rgba(0,0,0,.45)'; ctx.shadowBlur = w * .05; ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(-w / 2, -h / 2); ctx.lineTo(-w * .1, -h / 2); ctx.lineTo(-w * .04, -h / 2 + w * .06); ctx.lineTo(w / 2, -h / 2 + w * .06); ctx.lineTo(w / 2, h / 2); ctx.lineTo(-w / 2, h / 2); ctx.closePath(); ctx.fill(); ctx.shadowColor = 'transparent';
  ctx.lineWidth = w * .01; ctx.strokeStyle = INK; ctx.stroke(); ctx.fillStyle = '#f4f0e2'; ctx.fillRect(-w * .36, -h * .12, w * .72, h * .3); ctx.strokeRect(-w * .36, -h * .12, w * .72, h * .3);
  if (label) txt(ctx, label, 0, h * .03, h * .2, '#a01818', { wt: 900, max: w * .66, font: "Bahnschrift, 'Arial Black', sans-serif" }); ctx.restore(); }
// толстый иск: стопка, перетянутая резинкой, с титулом
export function lawsuit(ctx, x, y, w, a = 0, title = 'COMPLAINT') { paperStack(ctx, x, y, w, { a, n: 16, label: title, sub: 'MUSK v. ALTMAN' }); }   // как штамп в #92 (ревью #116)

// ---------- суд ----------
export function gavel(ctx, x, y, s, a = 0) {   // (x, y) — кисть на ручке; голова — на конце ручки (180 ед.)
  ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.lineJoin = 'round';
  ctx.fillStyle = '#6a3a1c'; ctx.beginPath(); ctx.roundRect(-8 * s, -180 * s, 16 * s, 200 * s, 6 * s); ctx.fill(); ctx.lineWidth = 3 * s; ctx.strokeStyle = INK; ctx.stroke();
  ctx.fillStyle = lg(ctx, 0, -230 * s, 0, -170 * s, [[0, '#9a5a2a'], [1, '#5a2a10']]); ctx.beginPath(); ctx.roundRect(-60 * s, -214 * s, 120 * s, 50 * s, 10 * s); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#d4a63a'; ctx.fillRect(-46 * s, -214 * s, 10 * s, 50 * s); ctx.fillRect(36 * s, -214 * s, 10 * s, 50 * s); ctx.restore(); }
// копилка: (x, y) — центр низа, w; label — надпись на боку (k — смена надписи: 0 — a, 1 — b)
export function piggy(ctx, x, y, w, a = 'NONPROFIT', b = 'FOR PROFIT', k = 0) { const h = w * .62; ctx.save(); ctx.translate(x, y); ctx.lineJoin = 'round';
  ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.beginPath(); ctx.ellipse(0, 0, w * .5, w * .06, 0, 0, TAU); ctx.fill();
  for (const lx of [-.3, -.12, .14, .3]) { ctx.fillStyle = '#b08458'; ctx.fillRect(w * lx - w * .05, -h * .25, w * .1, h * .25); ctx.strokeStyle = INK; ctx.lineWidth = w * .012; ctx.strokeRect(w * lx - w * .05, -h * .25, w * .1, h * .25); }
  ell(ctx, 0, -h * .58, w * .48, h * .42, '#c89a68', INK, w * .014); ell(ctx, w * .47, -h * .6, w * .08, h * .13, '#b08458', INK, w * .012);
  ctx.fillStyle = INK; ctx.fillRect(-w * .1, -h * .98, w * .2, w * .02); ell(ctx, w * .28, -h * .76, w * .025, w * .025, INK, null);
  ctx.beginPath(); ctx.moveTo(w * .12, -h * .95); ctx.lineTo(w * .2, -h * 1.12); ctx.lineTo(w * .28, -h * .93); ctx.fillStyle = '#b08458'; ctx.fill(); ctx.stroke();
  const lab = k < .5 ? a : b, sc = Math.abs(Math.cos(Math.PI * clamp(k)));
  ctx.save(); ctx.translate(-w * .04, -h * .55); ctx.scale(1, Math.max(.05, sc)); ctx.fillStyle = '#f4efe2'; ctx.fillRect(-w * .32, -h * .14, w * .64, h * .28); ctx.strokeStyle = INK; ctx.strokeRect(-w * .32, -h * .14, w * .64, h * .28);
  txt(ctx, lab, 0, 0, h * .16, k < .5 ? '#1c2a6a' : '#a01818', { wt: 900, max: w * .58, font: "Bahnschrift, 'Arial Black', sans-serif" }); ctx.restore();
  ctx.restore(); }
// отрывной календарь: (x, y) — центр, w; pages — листки (строки), k — сколько оторвано (дробное — летит)
export function calendarPad(ctx, x, y, w, pages, k) { const h = w * 1.1; ctx.save(); ctx.translate(x, y);
  ctx.fillStyle = '#2a2a30'; ctx.fillRect(-w / 2, -h / 2, w, h * .16); const i0 = Math.min(pages.length - 1, Math.floor(k));
  for (let i = pages.length - 1; i >= i0; i--) { const fly = i === i0 ? k - i0 : 0; ctx.save(); if (fly > 0) { ctx.translate(fly * fly * w * 3.4, -fly * h * 1.2 + fly * fly * h * 2.6); ctx.rotate(fly * 2.2); }   // непрозрачный листок отрывается и улетает за кадр с поворотом (ревью #118)
    calendarLeaf(ctx, 0, 0, w, pages[i]); ctx.restore(); }
  ctx.restore(); }
// один листок календаря (как в calendarPad): (x, y) — центр всего блока календаря, w — его ширина; shade 0..1 — листок в тени (вышел из света лампы)
export function calendarLeaf(ctx, x, y, w, page, shade = 0) { const h = w * 1.1; ctx.save(); ctx.translate(x, y);
  ctx.fillStyle = '#f6f2e8'; ctx.fillRect(-w / 2, -h / 2 + h * .16, w, h * .84); ctx.strokeStyle = 'rgba(0,0,0,.4)'; ctx.lineWidth = 2; ctx.strokeRect(-w / 2, -h / 2 + h * .16, w, h * .84);
  const [m, d] = page.split('|'); txt(ctx, m, 0, -h * .14, h * .12, '#a01818', { wt: 900, font: TYPE, max: w * .9 }); txt(ctx, d, 0, h * .16, h * .34, '#1c1c24', { wt: 900, font: TYPE, max: w * .9 });
  if (shade > 0) { ctx.fillStyle = `rgba(22,14,10,${clamp(shade).toFixed(3)})`; ctx.fillRect(-w / 2 - 1, -h / 2 + h * .16 - 1, w + 2, h * .84 + 2); }
  ctx.restore(); }

// ---------- бокс ----------
export function mitt(ctx, x, y, s, a = 0) { ctx.save(); ctx.translate(x, y); ctx.rotate(a); ell(ctx, 0, -22 * s, 44 * s, 52 * s, '#e8d24a', INK, 4 * s); ell(ctx, 0, -28 * s, 26 * s, 30 * s, '#c83a2a', INK, 3 * s); ctx.restore(); }
export function glove(ctx, x, y, s, a = 0, col = '#c8302a') { ctx.save(); ctx.translate(x, y); ctx.rotate(a); ell(ctx, 0, -10 * s, 40 * s, 46 * s, col, INK, 4 * s); ell(ctx, -26 * s, -2 * s, 16 * s, 22 * s, col, INK, 3 * s);
  ctx.fillStyle = '#f4f0e8'; ctx.fillRect(-30 * s, 26 * s, 60 * s, 16 * s); ctx.strokeStyle = INK; ctx.lineWidth = 3 * s; ctx.strokeRect(-30 * s, 26 * s, 60 * s, 16 * s); ctx.restore(); }

// ---------- провод, розетка ----------
export function socket(ctx, x, y, w) { ctx.save(); ctx.translate(x, y); ctx.fillStyle = '#e8e4da'; ctx.beginPath(); ctx.roundRect(-w / 2, -w * .65, w, w * 1.3, w * .1); ctx.fill(); ctx.lineWidth = w * .04; ctx.strokeStyle = INK; ctx.stroke();
  for (const dy of [-.3, .3]) { ell(ctx, 0, w * dy, w * .28, w * .22, '#d4d0c6', 'rgba(0,0,0,.4)', w * .02); ctx.fillStyle = INK; ctx.fillRect(-w * .1, w * dy - w * .08, w * .05, w * .14); ctx.fillRect(w * .05, w * dy - w * .08, w * .05, w * .14); } ctx.restore(); }
export function plug(ctx, x, y, w, a = 0, cable = null) {   // вилка: (x, y) — корпус; cable — точки провода (экран) от вилки
  if (cable) { ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = INK; ctx.lineWidth = w * .3; ctx.beginPath(); ctx.moveTo(x, y); for (const q of cable) ctx.lineTo(q[0], q[1]); ctx.stroke(); ctx.strokeStyle = '#3a3a42'; ctx.lineWidth = w * .18; ctx.stroke(); ctx.restore(); }
  ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.fillStyle = '#2a2a30'; ctx.beginPath(); ctx.roundRect(-w * .35, -w * .4, w * .7, w * .8, w * .1); ctx.fill(); ctx.lineWidth = w * .05; ctx.strokeStyle = INK; ctx.stroke();
  ctx.fillStyle = '#c8c4b8'; ctx.fillRect(-w * .2, -w * .7, w * .1, w * .3); ctx.fillRect(w * .1, -w * .7, w * .1, w * .3); ctx.restore(); }
export function spark(ctx, x, y, r, k) { if (k <= 0) return; ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.strokeStyle = `rgba(255,230,140,${k})`; ctx.lineCap = 'round';
  for (let i = 0; i < 9; i++) { const a = i * 2.4 + 0.3, l = r * (.5 + (i % 3) * .3) * (1.2 - k * .4); ctx.lineWidth = r * .07; ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * r * .15, y + Math.sin(a) * r * .15); ctx.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); ctx.stroke(); }
  const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(255,250,220,${k})`); g.addColorStop(1, 'rgba(255,200,100,0)'); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, 2 * r, 2 * r); ctx.restore(); }

// ---------- принтер (кабинет ведущего) ----------
// принтер: (x, y) — центр низа, w; out 0..1 — лист выползает (draw — его содержимое); tray — лист лежит в лотке
export function printer(ctx, x, y, w, o = {}) { const h = w * .42; ctx.save(); ctx.translate(x, y); ctx.lineJoin = 'round';
  ctx.fillStyle = 'rgba(0,0,0,.4)'; ctx.beginPath(); ctx.ellipse(0, 0, w * .6, w * .06, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = '#3a3a40'; ctx.beginPath(); ctx.roundRect(-w * .38, -h * 1.02, w * .76, h * .3, w * .02); ctx.fill(); ctx.lineWidth = w * .012; ctx.strokeStyle = INK; ctx.stroke();   // лоток подачи сзади
  ctx.fillStyle = lg(ctx, 0, -h, 0, 0, [[0, '#5a5a62'], [1, '#2a2a30']]); ctx.beginPath(); ctx.roundRect(-w / 2, -h * .8, w, h * .8, w * .04); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#18181c'; ctx.fillRect(-w * .36, -h * .5, w * .72, h * .08); ell(ctx, w * .4, -h * .64, w * .025, w * .025, o.led ? '#6dff9a' : '#2a4a30', null);
  ctx.restore(); }

// ---------- кубик Grok (персонаж, рисунок grokDraw из chars_L2.js) ----------
// (x, y) — центр нижней грани (стоит на столе), s — полусторона (экранные пиксели). o = { on 0..1 — включён (тёмный -> подсвечен), face 0..1 — проступают очки
// и ухмылка, expr 'grin'|'worried'|'smug', talk 0..1, look, wink 0..1 — подмигивает (правая линза закрыта), squint 0..1 — щурится, letters 0..1 — буквы GROK
// на боку, sq — сжатие/рост (масштаб), t }
import { grokDraw } from './chars_L2.js';
export function grokCube(ctx, x, y, s, o = {}) {
  const { on = 1, face = 1, expr = 'grin', talk, look = [0, 0], wink = 0, squint = 0, letters = 0, sq = 1, t = 0 } = o, S = s * sq;   // talk не задан — рот по словам GROK (ведущий, S13)
  ctx.save(); ctx.translate(x, y - S); ctx.fillStyle = 'rgba(0,0,0,.45)'; ctx.beginPath(); ctx.ellipse(S * .2, S * 1.02, S * 1.35, S * .16, 0, 0, TAU); ctx.fill();
  if (on > .01) { const g = ctx.createRadialGradient(0, 0, S * .5, 0, 0, S * 2.6); g.addColorStop(0, `rgba(170,200,255,${.16 * on})`); g.addColorStop(1, 'rgba(170,200,255,0)'); ctx.fillStyle = g; ctx.fillRect(-S * 3, -S * 3, S * 6, S * 6); }
  grokDraw(ctx, S, { expr, t, talk: face < .5 ? 0 : talk, look, wink, squint });   // подмигивание и прищур — в grokDraw: оправа остаётся (ведущий, S13)
  const bob = Math.sin(t * 2.2) * S * .03;
  if (face < 1) { ctx.save(); ctx.translate(0, bob); ctx.globalAlpha = 1 - face; ctx.beginPath(); ctx.roundRect(-S * .92, -S * .92, S * 1.84, S * 1.84, S * .1); const g = ctx.createLinearGradient(-S, -S, S, S); g.addColorStop(0, '#2c2c34'); g.addColorStop(1, '#0e0e12'); ctx.fillStyle = g; ctx.fill(); ctx.restore(); }
  if (letters > 0) { ctx.save(); ctx.translate(0, bob); ctx.globalAlpha = clamp(letters * 3); ctx.font = `900 ${Math.round(S * .3)}px Bahnschrift, 'Arial Black', sans-serif`; ctx.fillStyle = '#e8f0ff';   // буквы печатаются по одной на нижней кромке лицевой грани
    ctx.shadowColor = '#9fc0ff'; ctx.shadowBlur = S * .15; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.letterSpacing = `${(S * .08).toFixed(1)}px`; ctx.fillText('GROK'.slice(0, Math.ceil(4 * clamp(letters))).padEnd(4, ' '), 0, S * .78, S * 1.7); ctx.restore(); }
  if (on < 1) { ctx.save(); ctx.globalAlpha = .55 * (1 - on); ctx.fillStyle = '#000'; ctx.beginPath(); ctx.moveTo(-S, -S); ctx.lineTo(-S * .62, -S * 1.32); ctx.lineTo(S * 1.38, -S * 1.32); ctx.lineTo(S * 1.38, S * .68); ctx.lineTo(S, S); ctx.lineTo(-S, S); ctx.closePath(); ctx.fill(); ctx.restore(); }
  ctx.restore();
}
// ценник на нитке в кисти: (x, y) — кисть, w — ширина бирки; text — цена
export function priceTag(ctx, x, y, w, text, a = .15) { ctx.save(); ctx.translate(x, y); ctx.strokeStyle = '#d8d2c4'; ctx.lineWidth = Math.max(2, w * .02); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(w * .1, -w * .35); ctx.stroke();
  ctx.translate(w * .1, -w * .35); ctx.rotate(a); const h = w * .5; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(w * .2, -h / 2); ctx.lineTo(w, -h / 2); ctx.lineTo(w, h / 2); ctx.lineTo(w * .2, h / 2); ctx.closePath();
  ctx.fillStyle = '#f2e6c0'; ctx.fill(); ctx.lineWidth = w * .02; ctx.strokeStyle = INK; ctx.stroke(); ell(ctx, w * .16, 0, w * .035, w * .035, '#3a2a1a', null);
  txt(ctx, text, w * .6, h * .02, h * .42, '#a01818', { wt: 900, max: w * .74, font: "Bahnschrift, 'Arial Black', sans-serif" }); ctx.restore(); }
// нотки музыки ожидания (u — время от начала, x, y — источник, s — размер)
export function notes(ctx, x, y, s, u) { if (u < 0) return; ctx.save(); for (let i = 0; i < 5; i++) { const q = (u * .9 + i / 5) % 1, px = x + s * (1.2 * q + .4 * Math.sin(q * 9 + i)), py = y - s * 2.4 * q; ctx.globalAlpha = Math.min(1, u * 3) * (1 - q);
  ctx.fillStyle = '#f2e6a0'; ctx.strokeStyle = '#f2e6a0'; ctx.lineWidth = s * .08; ctx.beginPath(); ctx.ellipse(px, py, s * .18, s * .13, -.4, 0, Math.PI * 2); ctx.fill(); ctx.beginPath(); ctx.moveTo(px + s * .16, py); ctx.lineTo(px + s * .16, py - s * .6); ctx.lineTo(px + s * .38, py - s * .45); ctx.stroke(); } ctx.restore(); }

// ---------- бокс (ревью 1, R6): настоящая перчатка и лапа-макивара, рисуются ВОКРУГ кисти (кисть внутри) ----------
// P — кисть (экран), a — угол предплечья (от локтя к кисти), s — пикселей экрана на ед. фигуры. Перчатка: манжета на запястье (к локтю),
// объёмный кулак впереди, большой палец сверху, шов на костяшках. side: 1 | -1 — с какой стороны большой палец.
export function boxGlove(ctx, P, a, s, o = {}) { const col = o.col || '#c8302a', dk = o.dark || '#7a1a16', side = o.side ?? -1;
  ctx.save(); ctx.translate(P[0], P[1]); ctx.rotate(a); ctx.scale(s, s * side); ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.roundRect(-58, -27, 46, 54, 10); ctx.fillStyle = '#f2eee6'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke();      // манжета
  ctx.fillStyle = col; ctx.fillRect(-46, -27, 9, 54);
  ctx.beginPath(); ctx.moveTo(-16, -30); ctx.bezierCurveTo(10, -50, 62, -44, 66, -6); ctx.bezierCurveTo(68, 30, 34, 46, 2, 40); ctx.bezierCurveTo(-18, 36, -22, 18, -18, 0); ctx.closePath();
  ctx.fillStyle = lg(ctx, 0, -40, 0, 44, [[0, col], [1, dk]]); ctx.fill(); ctx.lineWidth = 4.5; ctx.stroke();                                          // кулак
  ctx.beginPath(); ctx.moveTo(-10, -26); ctx.bezierCurveTo(-2, -48, 28, -50, 34, -34); ctx.bezierCurveTo(30, -24, 8, -20, -6, -18); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); ctx.lineWidth = 3.5; ctx.stroke();   // большой палец
  ctx.beginPath(); ctx.moveTo(48, -30); ctx.quadraticCurveTo(60, 4, 44, 34); ctx.lineWidth = 2.5; ctx.strokeStyle = 'rgba(0,0,0,.35)'; ctx.stroke();       // шов костяшек
  ctx.beginPath(); ctx.ellipse(24, -18, 18, 7, -.3, 0, TAU); ctx.fillStyle = 'rgba(255,255,255,.28)'; ctx.fill();                                        // блик
  ctx.restore(); }
// лапа: подушка на кисти, лицевая сторона (жёлтая, красная мишень) смотрит по +x (к боксёру); k — отдача после удара (0..1)
export function focusPad(ctx, P, a, s, k = 0) { ctx.save(); ctx.translate(P[0], P[1]); ctx.rotate(a); ctx.scale(s, s); ctx.translate(-4 * k, 0); ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.ellipse(-4, 0, 26, 58, 0, 0, TAU); ctx.fillStyle = '#1e1e24'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke();             // кожаная тыльная сторона
  ctx.beginPath(); ctx.ellipse(14, 0, 17, 54, 0, 0, TAU); ctx.fillStyle = '#e8d24a'; ctx.fill(); ctx.stroke();                                                   // лицевая подушка
  ctx.beginPath(); ctx.ellipse(18, 0, 9, 24, 0, 0, TAU); ctx.fillStyle = '#c83a2a'; ctx.fill(); ctx.lineWidth = 2.5; ctx.stroke();                                // мишень
  ctx.beginPath(); ctx.moveTo(-26, -20); ctx.lineTo(-10, -20); ctx.moveTo(-26, 20); ctx.lineTo(-10, 20); ctx.lineWidth = 5; ctx.strokeStyle = '#3a3a44'; ctx.stroke();  // ремень на кисти
  ctx.restore(); }
// лапа лежит на полу (сплющена по перспективе): P — точка на полу (экран), w — ширина
export function padLying(ctx, P, s, a = 0) { ctx.save(); ctx.translate(P[0], P[1]); ctx.rotate(a); ctx.scale(s, s * .42);
  ctx.beginPath(); ctx.ellipse(0, 0, 58, 30, 0, 0, TAU); ctx.fillStyle = '#1e1e24'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke();
  ctx.beginPath(); ctx.ellipse(0, -10, 50, 22, 0, 0, TAU); ctx.fillStyle = '#e8d24a'; ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.ellipse(0, -10, 22, 9, 0, 0, TAU); ctx.fillStyle = '#c83a2a'; ctx.fill(); ctx.restore(); }

// электросчётчик (ревью 1: #144, #200, #203 — один рисунок): короб со стеклом, барабан цифр kWh, вращающийся диск с меткой; Q — 4 угла на стене/колонне
// (плейт, v) или экран (v = null); ph — угол диска, sp — скорость (свечение при разгоне), broke 0..1 — стекло выбито
export function kwhMeterFace(x, w, h, ph, sp = 2, broke = 0) { x.fillStyle = '#d8d4c8'; x.beginPath(); x.roundRect(0, 0, w, h, w * .08); x.fill(); x.lineWidth = w * .04; x.strokeStyle = INK; x.stroke();
  x.fillStyle = '#20242c'; x.beginPath(); x.roundRect(w * .1, h * .08, w * .8, h * .62, w * .06); x.fill();
  x.fillStyle = '#0a0a0c'; x.fillRect(w * .18, h * .14, w * .64, h * .16); x.font = `700 ${Math.round(h * .12)}px 'Courier New', monospace`; x.fillStyle = '#e8e4da'; x.textAlign = 'center'; x.textBaseline = 'middle';
  x.fillText(String(Math.floor(48210 + ph * sp * 3) % 1e6).padStart(6, '0'), w / 2, h * .225, w * .6);
  x.fillStyle = '#d8d4c8'; x.font = `800 ${Math.round(h * .07)}px Bahnschrift, sans-serif`; x.fillText('kWh', w / 2, h * .37);
  const cy = h * .55, rx = w * .32, ry = h * .05; x.fillStyle = '#9aa0aa'; x.beginPath(); x.ellipse(w / 2, cy, rx, ry, 0, 0, TAU); x.fill(); x.lineWidth = w * .02; x.stroke();       // диск (видим с ребра)
  const m = Math.sin(ph * sp * .6); x.fillStyle = '#c8302a'; x.fillRect(w / 2 + m * rx * .9 - w * .03, cy - ry, w * .06, ry * 2);
  x.fillStyle = 'rgba(255,255,255,.14)'; x.beginPath(); x.moveTo(w * .14, h * .1); x.lineTo(w * .4, h * .1); x.lineTo(w * .2, h * .66); x.lineTo(w * .12, h * .66); x.closePath(); x.fill();   // блик стекла
  x.fillStyle = INK; for (const [a, b] of [[.2, .84], [.8, .84]]) { x.beginPath(); x.arc(w * a, h * b, w * .05, 0, TAU); x.fill(); }
  x.font = `800 ${Math.round(h * .055)}px Bahnschrift, sans-serif`; x.fillText('ELECTRIC METER', w / 2, h * .84, w * .5);
  if (broke > 0) { x.strokeStyle = 'rgba(240,240,255,.8)'; x.lineWidth = w * .015; for (let i = 0; i < 6; i++) { const a = i * 1.1; x.beginPath(); x.moveTo(w * .5, h * .4); x.lineTo(w * .5 + Math.cos(a) * w * .35, h * .4 + Math.sin(a) * h * .3); x.stroke(); } } }
export function kwhMeter(ctx, v, Q, ph, sp = 2) { quadDraw(ctx, v, Q, 120, 190, (x, w, h) => kwhMeterFace(x, w, h, ph, sp));
  if (sp > 3) { const P = Q.reduce((a, q) => [a[0] + q[0] / 4, a[1] + q[1] / 4], [0, 0]), S = v ? toSc(v, P) : P; glow2(ctx, S, 60 * (v ? v.k : 1), Math.min(1, (sp - 3) / 10)); } }
import { quad as quadDraw } from './act.js';
import { toS as toSc } from './staging/common.js';
function glow2(ctx, P, r, k) { ctx.save(); ctx.globalCompositeOperation = 'screen'; const g = ctx.createRadialGradient(P[0], P[1], 0, P[0], P[1], r * 2.5); g.addColorStop(0, `rgba(255,90,60,${.18 * k})`); g.addColorStop(1, 'rgba(255,90,60,0)'); ctx.fillStyle = g; ctx.fillRect(P[0] - r * 3, P[1] - r * 3, r * 6, r * 6); ctx.restore(); }

// ---------- гл. 5 (ревью 1) ----------
// бумажный самолётик-заголовок: dir 1 — летит вправо, -1 — влево (зеркалится только корпус; надпись на крыле всегда читается), a — наклон курса,
// lie 0..1 — лежит на столе (сплющен по перспективе), w — размах; надпись — внутри контура крыла, по направлению полёта
export function plane2(ctx, x, y, w, o = {}) { const { dir = 1, a = 0, lie = 0, text = '' } = o, s = w / 300; ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.scale(s, s * (1 - .55 * lie)); ctx.lineJoin = 'round'; ctx.lineWidth = 5; ctx.strokeStyle = INK;
  if (lie > .5) { ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.beginPath(); ctx.ellipse(0, 46, 150, 22, 0, 0, TAU); ctx.fill(); }
  ctx.save(); ctx.scale(dir, 1); ctx.beginPath(); ctx.moveTo(150, 0); ctx.lineTo(-150, 40); ctx.lineTo(-100, 4); ctx.closePath(); ctx.fillStyle = '#cfc8b6'; ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(150, 0); ctx.lineTo(-150, -86); ctx.lineTo(-110, 0); ctx.closePath(); ctx.fillStyle = '#f4efe2'; ctx.fill(); ctx.stroke(); ctx.restore();
  if (text) { ctx.save(); ctx.beginPath(); ctx.moveTo(150 * dir, 0); ctx.lineTo(-150 * dir, -86); ctx.lineTo(-110 * dir, 0); ctx.closePath(); ctx.clip(); ctx.translate(-40 * dir, -26); ctx.rotate(dir * .27);
    const L = text.split('\n'); ctx.font = `900 ${L.length > 1 ? 24 : 30}px Bahnschrift, 'Arial Black', sans-serif`; ctx.fillStyle = '#1c1a20'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; L.forEach((l, i) => ctx.fillText(l, 0, (i - (L.length - 1) / 2) * 26, 190)); ctx.restore(); }
  ctx.restore(); }
// маскот: кубик Grok в костюме (поролоновые лапы, шарф), сидит в кресле трибуны; wave 0..1 — машет флажком на древке; s — полусторона кубика (экран)
export function mascotCube(ctx, s, t, o = {}) { const wave = o.wave || 0; ctx.save(); ctx.lineJoin = 'round';
  ctx.fillStyle = '#c8312b'; ctx.strokeStyle = INK; ctx.lineWidth = s * .06; ctx.beginPath(); ctx.roundRect(-s * .9, s * .8, s * 1.8, s * .9, s * .3); ctx.fill(); ctx.stroke();   // туловище-костюм
  for (const sd of [-1, 1]) { ctx.fillStyle = '#e8d24a'; ctx.beginPath(); ctx.ellipse(sd * s * .55, s * 1.75, s * .32, s * .2, 0, 0, TAU); ctx.fill(); ctx.stroke(); }                   // поролоновые ступни
  grokDraw(ctx, s, { expr: o.expr || 'grin', t, look: o.look || [0, 0] });
  ctx.fillStyle = '#f4f0e6'; ctx.fillRect(-s * 1.0, s * .78, s * 2.0, s * .22); ctx.strokeRect(-s * 1.0, s * .78, s * 2.0, s * .22);                                                     // шарф
  const aa = -1.2 + (wave ? .45 * Math.sin(t * 9) : 0), sh = [s * .9, s * 1.0], hp = [sh[0] + Math.cos(aa) * s * 1.1, sh[1] + Math.sin(aa) * s * 1.1];
  ctx.strokeStyle = '#c8312b'; ctx.lineWidth = s * .3; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(...sh); ctx.lineTo(...hp); ctx.stroke();                                         // лапа
  ctx.strokeStyle = '#5a3a20'; ctx.lineWidth = s * .07; ctx.beginPath(); ctx.moveTo(hp[0], hp[1] + s * .2); ctx.lineTo(hp[0] + s * .2, hp[1] - s * 1.3); ctx.stroke();                       // древко
  const tp = [hp[0] + s * .2, hp[1] - s * 1.3], fl = Math.sin(t * 12) * s * .1; ctx.fillStyle = '#e8f0ff'; ctx.strokeStyle = INK; ctx.lineWidth = s * .04; ctx.beginPath(); ctx.moveTo(...tp); ctx.lineTo(tp[0] + s * .95, tp[1] + s * .2 + fl); ctx.lineTo(tp[0] + s * .05, tp[1] + s * .55); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#e8d24a'; ctx.beginPath(); ctx.arc(hp[0], hp[1], s * .22, 0, TAU); ctx.fill(); ctx.lineWidth = s * .05; ctx.stroke(); ctx.restore(); }
// перекати-поле: шар из сухих веток (несколько петель-дуг), r — радиус, rot — поворот
export function tumble2(ctx, x, y, r, rot) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.lineCap = 'round'; ctx.strokeStyle = '#a07a44'; ctx.lineWidth = Math.max(1.5, r * .06);
  for (let i = 0; i < 14; i++) { const a = i * 2.39; ctx.beginPath(); ctx.ellipse(Math.cos(a) * r * .2, Math.sin(a) * r * .2, r * (.75 + .25 * Math.sin(i)), r * (.35 + .3 * Math.cos(i * 1.7)), a, 0, TAU * .8); ctx.stroke(); }
  ctx.strokeStyle = '#6a4a20'; ctx.lineWidth = Math.max(1, r * .04); for (let i = 0; i < 8; i++) { const a = i * .8; ctx.beginPath(); ctx.moveTo(Math.cos(a) * r * .9, Math.sin(a) * r * .9); ctx.lineTo(Math.cos(a) * r * 1.1, Math.sin(a) * r * 1.1); ctx.stroke(); } ctx.restore(); }

// ---------- шаблон «документ» в финале (ревью 1, S8): читаемый текст, штамп целиком на листе, маркер в руке ведёт подсветку ----------
// docShot(ctx, t, o): o = { head, org, title, lines: [строки текста], size, hl: { line, at, dur } — маркер в кисти проводит по строке,
//   stamp, stampAt, stampX, stampY, stampScale — штамп на листе (в его плоскости), big: { text, at, line, col } — крупная строка-цифра (вырастает),
//   margin: { text, at } — пометка на полях от руки, push — наезд камеры (1 -> push) к центру листа; settle — лист въезжает }
import { templates as TPLx, NOIR_FONT as NFx, mapProjection as mapProjX } from 'engine';
import { W as Wx, H as Hx } from './staging/common.js';
import * as ACTx from './act.js';
export function docShot(ctx, t, o = {}) { const size = o.size || 44, lh = size * 1.6, pw = 820, ph = 1060, r = -.025, pk = .8, cx = Wx / 2, cy = Hx * .52, head = o.head || 'report';
  const settle = o.settle ?? .7, push = 1 + ((o.push ?? 1.06) - 1) * E2(Math.min(1, Math.max(0, (t - settle) / 3)));
  const S = (x, y) => { const dx = (x - pw / 2) * pk, dy = (y - ph / 2) * pk; return [cx + Math.cos(r) * dx - Math.sin(r) * dy, cy + Math.sin(r) * dx + Math.cos(r) * dy]; };
  const hl = o.hl, lineY = i => 300 + i * lh;
  ctx.save(); ctx.translate(cx, cy); ctx.scale(push, push); ctx.translate(-cx, -cy);
  TPLx.document(ctx, t, { dur: 1e6, slideIn: settle, page: pk, redact: 'faint', size, head, org: o.org || '', title: o.title || '', lines: o.lines || [], highlight: hl ? [hl.line] : [], hlAt: hl ? hl.at : 99, hlStep: .2,
    stamp: o.stamp || null, stampAt: o.stampAt ?? 99, stampX: o.stampX, stampY: o.stampY, stampScale: o.stampScale });
  // ревью 3 (#168/#177, опция stampArm): штамп в кисти — рука от правого нижнего края приносит штамп, бьёт ровно в stampAt (оттиск шаблона появляется в момент касания), уносит
  if (o.stampArm && o.stamp) { const P = S((o.stampX ?? .5) * pw, (o.stampY ?? .5) * ph), k = 5, pr = ACTx.press(t, { t0: o.stampAt, at: P, from: [Wx + 220, Hx + 300], to: [Wx + 260, Hx + 320], fs: k, tip: [0, 31], hold: .14, come: .4, away: .45, lift: 90 });
    if (pr.k > .01 && pr.to && t > o.stampAt - .55 && t < o.stampAt + .8) ACTx.insertArm(ctx, { sh: [Wx - 100, Hx + 150], hand: pr.to, k, held: ACTx.held(ACTx.PROP.stamp(), { abs: Math.PI / 2, id: 'stamp' }) }); }
  // пометка на полях (ревью 2, #166): пишет РУЧКА в кисти — буквы только из-под кончика, строка за строкой, дописана целиком; рука с локтем от правого нижнего края
  if (o.margin) { const m = o.margin, lines = m.text.split('\n'), fz = 40, dur = m.dur ?? .8; ctx.save(); ctx.font = `700 ${fz}px 'Segoe Print', cursive`;
    const wd = lines.map(l => ctx.measureText(l).width), tot = wd.reduce((a2, b2) => a2 + b2, 0), mw = Math.max(...wd), x0 = pw - 34 - mw, y0 = m.y ?? 600, gap = 50;
    const pr = Math.max(0, Math.min(1, (t - m.at) / dur)) * tot; let acc = 0, tipD = [x0, y0];
    const O = S(0, 0); ctx.translate(O[0], O[1]); ctx.rotate(r); ctx.scale(pk, pk); ctx.fillStyle = '#1c2a6a'; ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
    lines.forEach((ln, i) => { const w = Math.max(0, Math.min(wd[i], pr - acc)); if (w > 0) { ctx.save(); ctx.beginPath(); ctx.rect(x0 - 6, y0 + i * gap - fz, w + 6, fz * 2); ctx.clip(); ctx.fillText(ln, x0, y0 + i * gap); ctx.restore(); }
      if (pr >= acc && (pr <= acc + wd[i] || i === lines.length - 1)) tipD = [x0 + Math.min(w, wd[i]), y0 + i * gap + (pr < tot && t > m.at ? 9 * Math.sin(pr * .35) : 0)]; acc += wd[i]; });
    ctx.restore();
    const tip = S(tipD[0], tipD[1]), a = -2.25, L = 66 * 4.4, hand = [tip[0] - Math.cos(a) * L, tip[1] - Math.sin(a) * L], t1 = m.at + dur;
    const hh = ACTx.hand(t, [[m.at - .4, [Wx + 160, Hx + 260]], [m.at, hand], [t1, hand], [t1 + .5, [Wx + 220, Hx + 300]]]), H2 = t >= m.at && t <= t1 ? hand : hh.to;
    if (t > m.at - .4 && t < t1 + .5 && H2) ACTx.insertArm(ctx, { sh: [Wx - 120, Hx + 120], hand: H2, k: 4.4, elbow: -1, held: ACTx.held(ACTx.PROP.pen('#1c2a6a'), { abs: a, id: 'pen' }) }); }
  if (o.big && t > o.big.at - .05) { const k = Math.min(1, (t - o.big.at + .05) / .25), sc = .6 + .4 * (1 - Math.pow(1 - k, 3)) + .08 * Math.sin(Math.PI * k), P = S(pw / 2, lineY(o.big.line));
    ctx.save(); ctx.translate(P[0], P[1]); ctx.rotate(r); ctx.scale(sc, sc); ctx.globalAlpha = Math.min(1, k * 2); ctx.font = `900 ${Math.round(o.big.size || 96)}px Bahnschrift, 'Arial Black', sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = o.big.col || '#c8231f'; ctx.fillText(o.big.text, 0, 0, pw * pk * .9); ctx.restore(); }
  // маркер в кисти (рука от правого нижнего края кадра): кончик идёт по строке вместе с подсветкой; до и после — подход и уход руки
  if (hl) { ctx.font = `bold ${size}px ${NFx.type}`; const w = ctx.measureText(o.lines[hl.line].replace(/\[\[|\]\]/g, '')).width + 18, y = lineY(hl.line) - size * .3;
    const hk = Math.max(0, Math.min(1, (t - hl.at) / .38)), u = hk * hk * (3 - 2 * hk), tip = S(62 + w * u, y), a = -2.35, L = 64 * 5, hand = [tip[0] - Math.cos(a) * L, tip[1] - Math.sin(a) * L];
    const keys = [[hl.at - .45, [Wx + 200, Hx + 200]], [hl.at, hand], [hl.at + .38, hand], [hl.at + .85, [Wx + 260, Hx + 260]]], hh = ACTx.hand(t, keys);
    const H2 = t < hl.at ? hh.to : t <= hl.at + .38 ? hand : hh.to;
    if (t > hl.at - .45 && t < hl.at + .85 && H2) ACTx.insertArm(ctx, { sh: [Wx - 420, Hx + 260], hand: H2, k: 5, held: ACTx.held(ACTx.PROP.marker('#d8a020'), { abs: a, id: 'marker' }) }); }
  ctx.restore(); }
const E2 = x => 1 - Math.pow(1 - x, 3);

// ---------- шаблон «телефон» в финале (ревью 1, S8): телефон в кисти (рука от нижнего края кадра), палец другой руки жмёт кнопку ----------
// phoneShot(ctx, t, { screen(q, w, h), press: { at, u, v } — палец касается точки экрана (доли) в момент at, k — масштаб руки, bg — цвет фона })
// ревью 2 (#160 #162 #220 #228): телефон висел над кулаком — теперь кисть держит его сзади: предплечье из-под низа, ладонь за корпусом,
//   кончики трёх пальцев загибаются через правый край, большой палец лежит на левом; экран открыт. press — палец другой руки жмёт кнопку (u, v — доли экрана).
export function phoneShot(ctx, t, o = {}) { const k = 8.6, sway = Math.sin(t * 1.3) * 6, pw = 370, ph = 760, cx = Wx / 2 + sway, cy = Hx * .48, x0 = cx - pw / 2, y0 = cy - ph / 2, INKx = '#141014';
  if (!o.noBg) { const g = ctx.createRadialGradient(Wx * .5, Hx * .45, 50, Wx * .5, Hx * .5, Wx * .7); g.addColorStop(0, o.bg || '#2a2f3c'); g.addColorStop(1, '#0a0b10'); ctx.fillStyle = g; ctx.fillRect(0, 0, Wx, Hx); }   // noBg — фон рисует постановка (вставка в локации)
  const HP = [cx + 10, y0 + ph * .72];
  const r = ACTx.insertArm(ctx, { sh: o.armSh ? [cx + o.armSh[0], Hx + o.armSh[1]] : [cx + 330, Hx + 640], hand: HP, k, grip: 'fist', cuff: o.cuff });   // armSh (новая опция): плечо относительно (центр телефона, низ кадра)                 // кисть за телефоном (корпус перекроет ладонь)
  ctx.save(); ctx.lineJoin = 'round'; ctx.beginPath(); ctx.roundRect(x0, y0, pw, ph, 38); ctx.fillStyle = '#16161c'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INKx; ctx.stroke();
  const sx = x0 + 14, sy = y0 + 46, sw = pw - 28, sh = ph - 92; ctx.save(); ctx.beginPath(); ctx.roundRect(sx, sy, sw, sh, 14); ctx.clip(); ctx.translate(sx, sy);
  if (o.screen) o.screen(ctx, sw, sh); else { ctx.fillStyle = '#3a5a8a'; ctx.fillRect(0, 0, sw, sh); } ctx.restore();
  ctx.fillStyle = '#0a0a0e'; ctx.beginPath(); ctx.roundRect(cx - 34, y0 + 18, 68, 12, 6); ctx.fill(); ctx.restore();                   // динамик
  ctx.save(); ctx.fillStyle = INKx; ctx.strokeStyle = 'rgba(255,214,150,.28)'; ctx.lineWidth = 3;                               // пальцы через правый край, большой палец — на левом
  for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.ellipse(x0 + pw + 2, y0 + ph * (.6 + i * .085), 34, 27, -.25, 0, Math.PI * 2); ctx.fill(); ctx.beginPath(); ctx.arc(x0 + pw - 8, y0 + ph * (.6 + i * .085), 16, Math.PI * .6, Math.PI * 1.3); ctx.stroke(); }
  ctx.beginPath(); ctx.ellipse(x0 + 4, y0 + ph * .66, 26, 66, .25, 0, Math.PI * 2); ctx.fill(); ctx.restore();
  ACTx.track(ctx, 'phone', [cx, cy], 'held');
  if (o.press) { const p = o.press, X = sx + sw * p.u, Y = sy + sh * p.v, tap = ACTx.hand(t, [[p.at - .45, [Wx + 300, Y + 360]], [p.at - .06, [X + 100, Y + 40]], [p.at, [X + 70, Y + 80]], [p.at + .12, [X + 70, Y + 80]], [p.at + .4, [X + 140, Y + 30]], [p.at + .9, [Wx + 320, Y + 360]]]);   // кончик пальца (2.1 r от кисти по a) — на кнопке
    if (t > p.at - .45 && t < p.at + .9) ACTx.insertArm(ctx, { sh: [Wx + 40, Hx + 220], hand: tap.to, k: k * (p.hk ?? .6), grip: p.grip || 'point', a: -2.3 }); }   // p.grip / p.hk — новые опции (ревью 3 #160), по умолчанию как было
  return { hand: r.hand, top: [cx, y0] }; }

// ---------- шаблон «карта» в финале (ревью 1, S8): карта ядра без собственного наезда + вещи на карте в той же проекции ----------
// mapShot(ctx, t, { view, labels, pins, routes, push: [fx, fy, k] — наезд (lon/lat, кратность), draw(ctx, P) — вещи: P([lon, lat]) -> экран })
export function mapShot(ctx, t, o = {}) { const P = mapProjX(Wx, Hx, o.view); const pk = o.push || null;
  ctx.save(); if (pk && P) { const F = P([pk[0], pk[1]]), k = 1 + (pk[2] - 1) * (1 - Math.pow(1 - Math.min(1, t / (pk[3] || 3)), 2)); ctx.translate(Wx / 2, Hx / 2); ctx.scale(k, k); ctx.translate(-Wx / 2 - (F[0] - Wx / 2) * (1 - 1 / k), -Hx / 2 - (F[1] - Hx / 2) * (1 - 1 / k)); }
  TPLx.map(ctx, t, { dur: 1e6, zoom: 1, view: o.view, labels: o.labels || [], pins: o.pins || [], routes: o.routes || [] });
  if (o.draw && P) o.draw(ctx, P); ctx.restore(); }
