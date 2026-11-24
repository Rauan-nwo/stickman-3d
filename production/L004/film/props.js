// film/props.js — реквизит L004 (копия L003) (владелец — ведущий агент; исполнители глав только читают, свой реквизит — props_<имя>.js).
// Все надписи — шрифтами документов движка (NOIR_FONT: type — пишмашинка, label — плашки). Правило хвата: кисть-точка рисуется ПОСЛЕ
// предмета и перекрывает его край (ручку, ушко, корпус), предмет уходит от кисти; масштаб реальный.
//   brassKey, polaroid, stampMark — копии production/L001/film/props.js (латунный ключ L001 в сейфе ведущего);
//   phone + tickerScreen/notifyBanner — телефон Маска с тикером ANT и уведомлением; tablet + postScreen — пост с красным «evil» у помощника;
//   printout — распечатка поста «evil» (лист, свечение насквозь, обвод красной ручкой, штамп PAID, сгиб); keyring — связка ключей с биркой
//   COLOSSUS / GROK (оборот); mallet — молоток колокола; pressCamera — фотоаппарат фотографа; invoice — листок-счёт из конфетти;
//   redPen — красная ручка; pushPin — кнопка.
import { ell, NOIR_FONT, clamp } from 'engine';
const TAU = Math.PI * 2, INK = '#141014';
const lg = (x, x0, y0, x1, y1, st) => { const g = x.createLinearGradient(x0, y0, x1, y1); st.forEach(([o, c]) => g.addColorStop(o, c)); return g; };
const rg = (x, cx, cy, r0, r1, st) => { const g = x.createRadialGradient(cx, cy, r0, cx, cy, r1); st.forEach(([o, c]) => g.addColorStop(o, c)); return g; };
const pathL = (x, pts, w, col) => { x.beginPath(); x.moveTo(pts[0][0], pts[0][1]); for (const p of pts.slice(1)) p.length === 4 ? x.quadraticCurveTo(...p) : x.lineTo(...p); x.lineWidth = w; x.lineCap = 'round'; x.lineJoin = 'round'; x.strokeStyle = col; x.stroke(); };
export const TYPE = NOIR_FONT.type, LABEL = NOIR_FONT.label;

// ---------- из L001 ----------
export function polaroid(ctx, x, y, w, a, mini, dev = 1) {        // горизонтальный снимок: картинка 16:10, широкое поле снизу
  const pw = w * .9, ph = pw / 1.6, h = ph + w * .2;
  ctx.save(); ctx.translate(x, y); ctx.rotate(a);
  ctx.shadowColor = 'rgba(0,0,0,.45)'; ctx.shadowBlur = w * .08; ctx.shadowOffsetY = w * .03;
  ctx.fillStyle = '#F4EFE2'; ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, w * .015); ctx.fill(); ctx.shadowColor = 'transparent';
  ctx.lineWidth = w * .012; ctx.strokeStyle = 'rgba(60,40,30,.6)'; ctx.stroke();
  ctx.save(); ctx.beginPath(); ctx.rect(-pw / 2, -h / 2 + w * .05, pw, ph); ctx.clip(); ctx.translate(-pw / 2, -h / 2 + w * .05);
  if (mini) mini(ctx, pw, ph); ctx.fillStyle = `rgba(30,24,40,${1 - dev})`; ctx.fillRect(0, 0, pw, ph);
  ctx.restore();
  ctx.restore();
}
// снимок «Дженсен + Алиса за ужином» (финал L001: лежит в сейфе ведущего рядом с ключом) — силуэты двоих за столом со свечой
export function dinnerPic(x, w, h) {
  x.fillStyle = lg(x, 0, 0, 0, h, [[0, '#3a2430'], [1, '#160e14']]); x.fillRect(0, 0, w, h);
  x.fillStyle = rg(x, w * .5, h * .62, 0, w * .45, [[0, 'rgba(255,190,110,.55)'], [1, 'rgba(255,150,70,0)']]); x.fillRect(0, 0, w, h);
  x.fillStyle = '#0c080c';
  for (const [cx, hr] of [[.3, .13], [.7, .12]]) { x.beginPath(); x.arc(w * cx, h * .4, h * hr, 0, TAU); x.fill(); x.beginPath(); x.ellipse(w * cx, h * .78, w * .13, h * .26, 0, Math.PI, 0); x.fill(); }
  x.fillStyle = '#e8d8c0'; x.fillRect(w * .18, h * .74, w * .64, h * .05);                                     // скатерть
  x.fillStyle = '#f4e4c0'; x.fillRect(w * .49, h * .6, w * .02, h * .14); x.fillStyle = '#ffd890'; x.beginPath(); x.arc(w * .5, h * .58, h * .03, 0, TAU); x.fill();
}
export function brassKey(ctx, x, y, s, a, glint = 0) {   // длина рисунка 334 ед.: головка-кольцо (r 62), стержень толщиной 40, бородка с двумя зубцами
  ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.scale(s, s); ctx.lineJoin = 'round';
  const gold = lg(ctx, 0, -62, 0, 78, [[0, '#F7DC8A'], [.45, '#D2A244'], [1, '#7E5618']]), OUT = '#2e1c06';
  const shape = () => { ctx.beginPath();
    ctx.moveTo(52, -20); ctx.lineTo(262, -20); ctx.quadraticCurveTo(272, -20, 272, -10); ctx.lineTo(272, 78); ctx.lineTo(250, 78); ctx.lineTo(250, 52); ctx.lineTo(236, 52); ctx.lineTo(236, 78); ctx.lineTo(206, 78); ctx.lineTo(206, 20); ctx.lineTo(52, 20); ctx.closePath(); };
  shape(); ctx.lineWidth = 12; ctx.strokeStyle = OUT; ctx.stroke(); ctx.fillStyle = gold; ctx.fill();
  ctx.beginPath(); ctx.arc(0, 0, 62, 0, TAU); ctx.lineWidth = 12; ctx.strokeStyle = OUT; ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 0, 62, 0, TAU); ctx.arc(0, 0, 27, 0, TAU, true); ctx.fillStyle = gold; ctx.fill('evenodd');
  ctx.beginPath(); ctx.arc(0, 0, 27, 0, TAU); ctx.lineWidth = 8; ctx.strokeStyle = OUT; ctx.stroke();
  for (const cx of [72, 92]) { ctx.beginPath(); ctx.moveTo(cx, -20); ctx.lineTo(cx, 20); ctx.lineWidth = 6; ctx.strokeStyle = 'rgba(70,44,10,.7)'; ctx.stroke(); }
  pathL(ctx, [[-36, -38], [-10, -52]], 9, 'rgba(255,250,220,.8)'); pathL(ctx, [[104, -10], [256, -10]], 6, 'rgba(255,250,220,.5)'); pathL(ctx, [[212, 30], [212, 68]], 5, 'rgba(255,250,220,.35)');
  if (glint > .01) { ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = rg(ctx, 250, 40, 0, 100, [[0, `rgba(255,255,235,${glint})`], [.35, `rgba(255,230,160,${.45 * glint})`], [1, 'rgba(255,220,150,0)']]); ctx.fillRect(150, -60, 200, 200);
    ctx.fillStyle = `rgba(255,255,245,${glint})`; for (let i = 0; i < 4; i++) { ctx.save(); ctx.translate(250, 40); ctx.rotate(i * Math.PI / 2 + .4); ctx.beginPath(); ctx.moveTo(0, -70 * glint); ctx.lineTo(6, 0); ctx.lineTo(-6, 0); ctx.closePath(); ctx.fill(); ctx.restore(); } }
  ctx.restore();
}
export function stampMark(ctx, x, y, w, text, k = 1, a = -.1) {   // оттиск штампа: k 0..1 — проявление (удар)
  if (k <= 0) return; const s = k < .5 ? 1.4 - .8 * k : 1;
  ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.scale(s, s); ctx.globalAlpha = Math.min(1, k * 2) * .9;
  ctx.strokeStyle = '#C8231F'; ctx.lineWidth = w * .05; ctx.strokeRect(-w / 2, -w * .2, w, w * .4);
  ctx.fillStyle = '#C8231F'; ctx.font = `900 ${Math.round(w * .2)}px Bahnschrift, 'Arial Black', sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 0, w * .015, w * .9);
  ctx.restore();
}

// ---------- телефон ----------
// телефон экраном к зрителю: (x, y) — центр, w — ширина корпуса, a — наклон; screen(x, sw, sh) рисует экран в его координатах (0..sw, 0..sh)
export function phone(ctx, x, y, w, a, screen) {
  const h = w * 2.05, r = w * .14;
  ctx.save(); ctx.translate(x, y); ctx.rotate(a);
  ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = w * .12; ctx.shadowOffsetY = w * .05;
  ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, r); ctx.fillStyle = '#0e0e12'; ctx.fill(); ctx.shadowColor = 'transparent';
  ctx.lineWidth = Math.max(1.5, w * .025); ctx.strokeStyle = '#3a3a44'; ctx.stroke();
  const m = w * .055, sw = w - 2 * m, sh = h - 2 * m;
  ctx.save(); ctx.beginPath(); ctx.roundRect(-w / 2 + m, -h / 2 + m, sw, sh, r * .7); ctx.clip(); ctx.translate(-w / 2 + m, -h / 2 + m);
  ctx.fillStyle = '#0b1220'; ctx.fillRect(0, 0, sw, sh); if (screen) screen(ctx, sw, sh);
  ctx.restore();
  ctx.beginPath(); ctx.roundRect(-w * .14, -h / 2 + m * 1.3, w * .28, w * .07, w * .035); ctx.fillStyle = '#050507'; ctx.fill();   // вырез камеры
  ctx.restore();
}
// экран: тикер ANT — цена, проценты, растущий график; k — прыжок (0 -> 1 на слове), price/pct — строки
export function tickerScreen(o = {}) {
  const { k = 1, from = '$83.00', to = '$111.50', pct = '+34%' } = o;
  return (x, w, h) => {
    x.fillStyle = lg(x, 0, 0, 0, h, [[0, '#0f1a2a'], [1, '#07101a']]); x.fillRect(0, 0, w, h);
    x.textAlign = 'left'; x.textBaseline = 'alphabetic';
    x.fillStyle = '#9fb3c8'; x.font = `700 ${Math.round(w * .09)}px ${LABEL}`; x.fillText('STOCKS', w * .08, h * .1);
    x.fillStyle = '#f2f2f2'; x.font = `800 ${Math.round(w * .2)}px ${LABEL}`; x.fillText('ANT', w * .08, h * .23);
    const up = k > .5, bump = k > 0 && k < 1 ? Math.sin(Math.PI * k) * .04 : 0;
    x.fillStyle = up ? '#5df08a' : '#e8e8e8'; x.font = `800 ${Math.round(w * .15)}px ${LABEL}`; x.fillText(up ? to : from, w * .08, h * (.36 - bump));
    if (up) { const s = 1 + .25 * Math.max(0, 1 - (k - .5) * 4); x.save(); x.translate(w * .08, h * .47); x.scale(s, s); x.fillStyle = '#1f6e3c'; x.beginPath(); x.roundRect(0, -w * .12, w * .5, w * .16, w * .04); x.fill();
      x.fillStyle = '#7dffa6'; x.font = `800 ${Math.round(w * .12)}px ${LABEL}`; x.fillText('▲ ' + pct, w * .04, 0); x.restore(); }
    const pts = [], n = 24; for (let i = 0; i <= n; i++) { const u = i / n, base = .86 - .18 * u - .05 * Math.sin(u * 13), jump = up && u > .72 ? -.26 * Math.min(1, (u - .72) / .1) * Math.min(1, k * 2 - 1 + .3) : 0; pts.push([w * (.06 + .88 * u), h * (base + jump)]); }
    x.beginPath(); pts.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b))); x.lineWidth = w * .025; x.lineJoin = 'round'; x.strokeStyle = up ? '#5df08a' : '#9fb3c8'; x.stroke();
    x.lineTo(w * .94, h * .95); x.lineTo(w * .06, h * .95); x.closePath(); x.fillStyle = up ? 'rgba(93,240,138,.14)' : 'rgba(159,179,200,.1)'; x.fill();
  };
}
// баннер уведомления сверху экрана: k 0..1 — выезд; text — строка (КАПС)
export function notifyBanner(x, w, h, text, k, sub = 'ANTHROPIC, PBC') {   // крупная плашка (читается на наезде): иконка $, текст в две строки, отправитель
  if (k <= 0) return; const bh = h * .3, y = -bh + (bh + h * .12) * Math.min(1, k * 1.15), lines = text.split(' ');
  x.save(); x.shadowColor = 'rgba(0,0,0,.6)'; x.shadowBlur = w * .06; x.fillStyle = '#e9edf2'; x.beginPath(); x.roundRect(w * .04, y, w * .92, bh, w * .06); x.fill(); x.shadowColor = 'transparent';
  x.fillStyle = '#27ae60'; x.beginPath(); x.arc(w * .18, y + bh * .38, w * .1, 0, TAU); x.fill(); x.fillStyle = '#fff'; x.font = `900 ${Math.round(w * .13)}px ${LABEL}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('$', w * .18, y + bh * .4);
  x.textAlign = 'left'; x.fillStyle = '#111'; x.font = `900 ${Math.round(w * .135)}px ${LABEL}`; lines.forEach((l, i) => x.fillText(l, w * .33, y + bh * (.26 + i * .3), w * .6));
  x.fillStyle = '#555'; x.font = `700 ${Math.round(w * .07)}px ${LABEL}`; x.fillText(sub, w * .1, y + bh * .86, w * .8); x.restore();
}

// ---------- пост X (планшет помощника, распечатка) ----------
export const POST_FEB12 = 'Your AI hates Whites & Asians, especially Chinese, heterosexuals and men. This is misanthropic and evil. Fix it.';
// раскладка текста поста по строкам (ширина maxW в текущем шрифте ctx); слово evil помечается для красного цвета
function postLines(x, text, maxW) { const out = []; let line = []; for (const wd of text.split(' ')) { const tt = [...line, wd].join(' '); if (x.measureText(tt).width > maxW && line.length) { out.push(line); line = [wd]; } else line.push(wd); } if (line.length) out.push(line); return out; }
// экран с постом: шапка (аватар, имя, дата), текст; evilK — красное слово (0..1)
export function postScreen(o = {}) {
  const { evilK = 1, dark = true } = o;
  return (x, w, h) => {
    x.fillStyle = dark ? '#15181e' : '#f6f6f4'; x.fillRect(0, 0, w, h);
    x.fillStyle = '#5a6270'; x.beginPath(); x.arc(w * .12, h * .14, w * .06, 0, TAU); x.fill();
    x.textAlign = 'left'; x.textBaseline = 'alphabetic'; x.fillStyle = dark ? '#eef0f4' : '#111'; x.font = `800 ${Math.round(w * .055)}px ${LABEL}`; x.fillText('Elon Musk', w * .22, h * .13);
    x.fillStyle = '#8a93a2'; x.font = `600 ${Math.round(w * .042)}px ${LABEL}`; x.fillText('@elonmusk · Feb 12, 2026', w * .22, h * .19);
    x.font = `600 ${Math.round(w * .062)}px ${LABEL}`; x.fillStyle = dark ? '#e4e6ea' : '#1c1a20';
    const lines = postLines(x, POST_FEB12, w * .84); x.fillStyle = dark ? '#e4e6ea' : '#1c1a20';
    let cy = h * .32; const lh = w * .085;
    lines.forEach((ln, i) => { let cx = w * .08; for (const wd of ln) { const red = /^evil/.test(wd) && evilK > 0; x.fillStyle = red ? `rgba(240,64,56,${.4 + .6 * evilK})` : dark ? '#e4e6ea' : '#1c1a20';
      if (red && evilK > .5) { x.save(); x.font = `900 ${Math.round(w * .075)}px ${LABEL}`; x.fillText(wd + ' ', cx, cy + i * lh); cx += x.measureText(wd + ' ').width; x.restore(); continue; }
      x.fillText(wd + ' ', cx, cy + i * lh); cx += x.measureText(wd + ' ').width; } });
  };
}
// планшет: (x, y) — центр, w — ширина (альбомный), a — наклон; screen — как у телефона
export function tablet(ctx, x, y, w, a, screen) {
  const h = w * .7, r = w * .06;
  ctx.save(); ctx.translate(x, y); ctx.rotate(a);
  ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = w * .06; ctx.shadowOffsetY = w * .03;
  ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, r); ctx.fillStyle = '#1a1a20'; ctx.fill(); ctx.shadowColor = 'transparent'; ctx.lineWidth = Math.max(1.5, w * .012); ctx.strokeStyle = INK; ctx.stroke();
  const m = w * .045; ctx.save(); ctx.beginPath(); ctx.rect(-w / 2 + m, -h / 2 + m, w - 2 * m, h - 2 * m); ctx.clip(); ctx.translate(-w / 2 + m, -h / 2 + m); if (screen) screen(ctx, w - 2 * m, h - 2 * m); ctx.restore();
  ctx.restore();
}

// ---------- распечатка поста «evil» ----------
// лист (бумага A4, локально 600×780 ед., центр — (0,0)) с распечатанным постом. o = { glow 0..1 — лампа за листом (свет насквозь),
// circle 0..1 — красная ручка обводит evil, paid 0..1 — штамп PAID, fold 0..1 — сложен пополам (верх ложится на низ), back — оборот (зеркально, сквозь),
// foldBack — сгиб назад (видна нижняя половина со штампом), flat 0..1 — лежит на столе (сжатие по вертикали), shade 0..1 — притемнение }. Возвращает центр слова evil в локальных ед.
const SW = 600, SH = 780;
let EVIL_AT = null;
function sheetFace(x, o) {
  x.fillStyle = '#f3eee2'; x.fillRect(-SW / 2, -SH / 2, SW, SH);
  x.fillStyle = 'rgba(160,140,110,.12)'; for (let i = 0; i < 9; i++) x.fillRect(-SW / 2, -SH / 2 + i * 87, SW, 1.5);
  x.textAlign = 'left'; x.textBaseline = 'alphabetic';
  x.fillStyle = '#5a5f68'; x.beginPath(); x.arc(-SW / 2 + 70, -SH / 2 + 80, 28, 0, TAU); x.fill();
  x.fillStyle = '#1c1a20'; x.font = `800 30px ${LABEL}`; x.fillText('Elon Musk', -SW / 2 + 116, -SH / 2 + 78);
  x.fillStyle = '#6a6f78'; x.font = `600 22px ${LABEL}`; x.fillText('@elonmusk · Feb 12, 2026', -SW / 2 + 116, -SH / 2 + 108);
  x.font = `600 36px ${TYPE}`; x.fillStyle = '#1c1a20';
  const lines = postLines(x, POST_FEB12, SW - 110), lh = 50, y0 = -SH / 2 + 190; let ev = null;
  lines.forEach((ln, i) => { let cx = -SW / 2 + 55; for (const wd of ln) { const isE = /^evil/.test(wd);
    if (isE) { x.save(); x.fillStyle = '#c8231f'; x.font = `900 40px ${TYPE}`; const ew = x.measureText('evil').width; ev = [cx + ew / 2, y0 + i * lh - 13, ew]; x.fillText(wd + ' ', cx, y0 + i * lh); cx += x.measureText(wd + ' ').width; x.restore(); }
    else { x.fillText(wd + ' ', cx, y0 + i * lh); cx += x.measureText(wd + ' ').width; } } });
  x.fillStyle = 'rgba(28,26,32,.25)'; for (let i = 0; i < 4; i++) x.fillRect(-SW / 2 + 55, y0 + lines.length * lh + 40 + i * 44, i === 3 ? 220 : SW - 110, 12);   // мелкие строки (ответы, ссылка)
  x.fillStyle = '#8a8f98'; x.font = `600 20px ${LABEL}`; x.fillText('x.com/elonmusk · printed', -SW / 2 + 55, SH / 2 - 40);
  EVIL_AT = ev;
  if (o.circle > 0 && ev) { const k = clamp(o.circle), a0 = -2.4; x.save(); x.strokeStyle = '#d0201a'; x.lineWidth = 7; x.lineCap = 'round'; x.beginPath();
    for (let i = 0; i <= 40 * k; i++) { const a = a0 + (i / 40) * TAU * 1.12, r = 1 + .04 * Math.sin(i * .9); const px = ev[0] + Math.cos(a) * (ev[2] * .8) * r, py = ev[1] + Math.sin(a) * 34 * r; i ? x.lineTo(px, py) : x.moveTo(px, py); } x.stroke(); x.restore(); }
  if (o.paid > 0) stampMark(x, 40, 200, 380, 'PAID', o.paid, -.16);
  return ev;
}
export function evilAt() { if (!EVIL_AT) { const c = document.createElement('canvas').getContext('2d'); sheetFace(c, {}); } return EVIL_AT; }
export function printout(ctx, x, y, w, a = 0, o = {}) {
  const s = w / SW, fold = clamp(o.fold || 0), flat = o.flat || 0;
  ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.scale(s, s * (1 - .62 * flat));
  ctx.shadowColor = 'rgba(0,0,0,.45)'; ctx.shadowBlur = 26; ctx.shadowOffsetY = 10;
  if (fold < .02) {
    ctx.beginPath(); ctx.rect(-SW / 2, -SH / 2, SW, SH); ctx.fillStyle = '#f3eee2'; ctx.fill(); ctx.shadowColor = 'transparent';
    ctx.save(); ctx.beginPath(); ctx.rect(-SW / 2, -SH / 2, SW, SH); ctx.clip(); if (o.back) ctx.scale(-1, 1); sheetFace(ctx, o);
    if (o.back) { ctx.fillStyle = 'rgba(243,238,226,.62)'; ctx.fillRect(-SW / 2, -SH / 2, SW, SH); }
    ctx.restore();
  } else {                                                      // сгиб по середине: верхняя половина опрокидывается вниз (сжатие по вертикали)
    const hy = SH / 2, c = Math.cos(Math.PI * fold);
    ctx.save(); ctx.beginPath(); ctx.rect(-SW / 2, 0, SW, hy); ctx.fillStyle = '#f3eee2'; ctx.fill(); ctx.shadowColor = 'transparent'; ctx.clip(); sheetFace(ctx, o); ctx.restore();
    ctx.save(); ctx.scale(1, c); ctx.beginPath(); ctx.rect(-SW / 2, -hy, SW, hy); ctx.clip();
    if (c > 0) sheetFace(ctx, o); else if (o.foldBack) { /* сгиб назад: верхняя половина ушла за лист */ } else { ctx.fillStyle = '#e6dfcf'; ctx.fillRect(-SW / 2, -hy, SW, hy); ctx.fillStyle = 'rgba(28,26,32,.08)'; ctx.fillRect(-SW / 2, -hy, SW, hy); }
    ctx.restore();
    ctx.strokeStyle = 'rgba(80,60,40,.5)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-SW / 2, 0); ctx.lineTo(SW / 2, 0); ctx.stroke();
  }
  ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(60,40,30,.55)'; ctx.strokeRect(-SW / 2, fold > .02 ? -SH / 2 * Math.max(0, Math.cos(Math.PI * fold)) : -SH / 2, SW, fold > .02 ? SH / 2 * (1 + Math.max(0, Math.cos(Math.PI * fold))) : SH);
  if (o.glow > .01) { ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = rg(ctx, -60, -60, 0, 520, [[0, `rgba(255,214,140,${.55 * o.glow})`], [1, 'rgba(255,190,110,0)']]); ctx.fillRect(-SW / 2, -SH / 2, SW, SH);
    const e = EVIL_AT; if (e) { ctx.fillStyle = rg(ctx, e[0], e[1], 0, 120, [[0, `rgba(255,70,50,${.5 * o.glow})`], [1, 'rgba(255,60,40,0)']]); ctx.fillRect(e[0] - 140, e[1] - 140, 280, 280); } ctx.restore(); }
  if (o.shade > .01) { ctx.fillStyle = `rgba(20,10,8,${o.shade})`; ctx.fillRect(-SW / 2, -SH / 2, SW, SH); }
  ctx.restore();
}
// красная ручка: (x, y) — кончик, len — длина, a — направление от кончика к колпачку
export function redPen(ctx, x, y, len, a) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(a); const w = len * .11;
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(len * .14, -w / 2); ctx.lineTo(len, -w / 2); ctx.lineTo(len, w / 2); ctx.lineTo(len * .14, w / 2); ctx.closePath();
  ctx.fillStyle = lg(ctx, 0, -w / 2, 0, w / 2, [[0, '#ff5a4a'], [.5, '#c8231f'], [1, '#7a120e']]); ctx.fill(); ctx.lineWidth = Math.max(1, w * .14); ctx.strokeStyle = INK; ctx.stroke();
  ctx.fillStyle = '#d8d0c0'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(len * .14, -w / 2); ctx.lineTo(len * .14, w / 2); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#7a120e'; ctx.fillRect(len * .72, -w / 2, len * .04, w);
  ctx.restore();
}
// кнопка-гвоздик на пробковой доске
export function pushPin(ctx, x, y, r, col = '#c8312b') { ctx.save(); ctx.fillStyle = 'rgba(0,0,0,.4)'; ctx.beginPath(); ctx.ellipse(x + r * .5, y + r * .7, r, r * .6, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = rg(ctx, x - r * .3, y - r * .3, 0, r * 1.2, [[0, '#ff8a7a'], [.5, col], [1, '#5a0e0a']]); ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); ctx.lineWidth = Math.max(1, r * .2); ctx.strokeStyle = INK; ctx.stroke(); ctx.restore(); }

// ---------- связка ключей с биркой ----------
// (x, y) — кольцо, s — масштаб (кольцо r 40 ед.), a — поворот всей связки, flip 0..1 — бирка поворачивается (0 COLOSSUS, 1 — оборот GROK),
// lie 0..1 — лежит на столе (связка сплющена по вертикали), swing — качание бирки (рад)
export function keyring(ctx, x, y, s, a = 0, o = {}) {
  const { flip = 0, lie = 0, swing = 0 } = o;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s * (1 - .55 * lie)); ctx.rotate(a);
  ctx.lineWidth = 9; ctx.strokeStyle = '#9aa0a8'; ctx.beginPath(); ctx.arc(0, 0, 40, 0, TAU); ctx.stroke(); ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.beginPath(); ctx.arc(0, 0, 45, 0, TAU); ctx.stroke(); ctx.beginPath(); ctx.arc(0, 0, 35, 0, TAU); ctx.stroke();
  const key = (ang, len, col) => { ctx.save(); ctx.rotate(ang); ctx.translate(0, 40); ctx.fillStyle = col; ctx.strokeStyle = INK; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.roundRect(-22, 0, 44, 46, 14); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.arc(0, 14, 7, 0, TAU); ctx.fillStyle = '#1a1418'; ctx.fill();
    ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(-8, 44); ctx.lineTo(8, 44); ctx.lineTo(8, 44 + len); ctx.lineTo(-2, 44 + len + 8); ctx.lineTo(-8, 44 + len); ctx.closePath(); ctx.fill(); ctx.stroke();
    for (let i = 0; i < 3; i++) { ctx.fillStyle = col; ctx.fillRect(8, 60 + len * .2 + i * len * .22, 12, len * .12); ctx.strokeRect(8, 60 + len * .2 + i * len * .22, 12, len * .12); } ctx.restore(); };
  key(-.55, 90, '#b8bec8'); key(-.15, 110, '#d2a244'); key(.3, 80, '#9aa0a8');
  // бирка на колечке: картонная, с дырочкой и ниткой; поворот flip — сжатие по ширине до ребра и оборот
  ctx.save(); ctx.rotate(.95 + swing); ctx.translate(0, 44); pathL(ctx, [[0, 0], [0, 40]], 4, '#5a4a3a'); ctx.translate(0, 40);
  const c = Math.cos(Math.PI * clamp(flip)), back = c < 0; ctx.scale(Math.max(.04, Math.abs(c)), 1);
  ctx.shadowColor = 'rgba(0,0,0,.4)'; ctx.shadowBlur = 10; ctx.beginPath(); ctx.moveTo(-60, 14); ctx.lineTo(-40, 0); ctx.lineTo(40, 0); ctx.lineTo(60, 14); ctx.lineTo(60, 210); ctx.lineTo(-60, 210); ctx.closePath();
  ctx.fillStyle = back ? '#e9dfc4' : '#efe4c8'; ctx.fill(); ctx.shadowColor = 'transparent'; ctx.lineWidth = 4; ctx.strokeStyle = '#3a2a18'; ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 20, 8, 0, TAU); ctx.fillStyle = '#3a2a18'; ctx.fill();
  const tot = a + .95 + swing + Math.PI / 2;                                    // направление текста на экране: не вверх ногами
  ctx.save(); ctx.translate(0, 115); ctx.rotate(Math.cos(tot) < 0 ? -Math.PI / 2 : Math.PI / 2); ctx.fillStyle = back ? '#c8231f' : '#1c140c'; ctx.font = `900 ${back ? 64 : 44}px ${TYPE}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(back ? 'GROK' : 'COLOSSUS', 0, 0, 180); ctx.restore();
  ctx.restore();
  ctx.restore();
}

// ---------- биржа ----------
// молоток колокола: (x, y) — точка хвата (кисть), s — масштаб (рукоять 120 ед.), a — направление от кисти к головке
export function mallet(ctx, x, y, s, a) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.scale(s, s); ctx.lineJoin = 'round';
  ctx.fillStyle = lg(ctx, 0, -6, 0, 6, [[0, '#c48a52'], [1, '#6a3e1c']]); ctx.beginPath(); ctx.roundRect(-14, -6, 134, 12, 6); ctx.fill(); ctx.lineWidth = 3.5; ctx.strokeStyle = INK; ctx.stroke();
  ctx.fillStyle = lg(ctx, 0, -24, 0, 24, [[0, '#f0d8a8'], [1, '#9a7448']]); ctx.beginPath(); ctx.roundRect(110, -24, 34, 48, 8); ctx.fill(); ctx.stroke();
  ctx.restore();
}
// фотоаппарат (вид сзади-сбоку у лица фотографа): (x, y) — центр, s — масштаб (корпус 120 ед.), flash 0..1 — вспышка
export function pressCamera(ctx, x, y, s, flash = 0, side = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s * side, s);
  ctx.fillStyle = '#16161a'; ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.beginPath(); ctx.roundRect(-60, -40, 120, 80, 12); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#26262c'; ctx.beginPath(); ctx.roundRect(-30, -70, 60, 34, 6); ctx.fill(); ctx.stroke();                      // вспышка-башенка
  ctx.fillStyle = flash > .05 ? `rgba(255,255,255,${.6 + .4 * flash})` : '#3a3a44'; ctx.fillRect(-24, -66, 48, 18);
  if (flash > .02) { ctx.restore(); ctx.save(); ctx.translate(x, y); ctx.scale(s * side, s); ctx.fillStyle = `rgba(255,255,255,${flash})`; ctx.fillRect(-24, -66, 48, 18); }
  ctx.fillStyle = '#0a0a0c'; ctx.beginPath(); ctx.arc(10, 4, 30, 0, TAU); ctx.fill(); ctx.strokeStyle = '#4a4a56'; ctx.lineWidth = 5; ctx.stroke();
  ctx.restore();
  if (flash > .02) { ctx.save(); ctx.globalCompositeOperation = 'screen'; const r = 260 * s * (1 + flash); const g = ctx.createRadialGradient(x, y - 57 * s, 0, x, y - 57 * s, r);
    g.addColorStop(0, `rgba(255,255,255,${.95 * flash})`); g.addColorStop(.25, `rgba(230,240,255,${.45 * flash})`); g.addColorStop(1, 'rgba(220,230,255,0)'); ctx.fillStyle = g; ctx.fillRect(x - r, y - 57 * s - r, r * 2, r * 2); ctx.restore(); }
}
// листок-счёт: (x, y) — центр, w — ширина, a — поворот, flip 0..1 — переворот (0 — чистая сторона, 1 — счёт), tilt — наклон плоскости (кувырок)
export function invoice(ctx, x, y, w, a = 0, flip = 1, tilt = 1) {
  const h = w * .62, c = Math.cos(Math.PI * clamp(flip)), face = c < 0;
  ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.scale(Math.max(.03, Math.abs(c)), Math.max(.05, tilt));
  ctx.shadowColor = 'rgba(0,0,0,.4)'; ctx.shadowBlur = w * .05; ctx.shadowOffsetY = w * .02;
  ctx.fillStyle = face ? '#f4efe2' : '#e8c24a'; ctx.fillRect(-w / 2, -h / 2, w, h); ctx.shadowColor = 'transparent'; ctx.lineWidth = w * .008; ctx.strokeStyle = 'rgba(60,40,20,.6)'; ctx.strokeRect(-w / 2, -h / 2, w, h);
  if (face) { ctx.fillStyle = '#1c140c'; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
    ctx.font = `900 ${Math.round(w * .085)}px ${TYPE}`; ctx.fillText('INVOICE', -w * .44, -h * .26);
    ctx.font = `700 ${Math.round(w * .042)}px ${TYPE}`; ctx.fillStyle = '#5a4a38'; ctx.fillText('BILL TO: ANTHROPIC, PBC', -w * .44, -h * .1);
    ctx.fillText('PAY TO:', -w * .44, h * .04); ctx.fillStyle = '#0c0a0c'; ctx.fillRect(-w * .23, h * .04 - w * .04, w * .5, w * .05);   // получатель закрыт полосой
    ctx.fillStyle = '#c8231f'; ctx.font = `900 ${Math.round(w * .075)}px ${TYPE}`; ctx.fillText('$1,250,000,000', -w * .44, h * .27, w * .62);
    ctx.fillStyle = '#1c140c'; ctx.font = `800 ${Math.round(w * .06)}px ${TYPE}`; ctx.fillText('/ MONTH', w * .2, h * .27);
    ctx.strokeStyle = 'rgba(28,20,12,.4)'; ctx.lineWidth = w * .006; ctx.beginPath(); ctx.moveTo(-w * .44, h * .34); ctx.lineTo(w * .44, h * .34); ctx.stroke(); }
  ctx.restore();
}
