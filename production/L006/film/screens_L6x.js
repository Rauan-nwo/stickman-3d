// L006 film/screens_L6x.js — шаблоны кодом, которых не хватало по шотлисту (2026-11-30). Язык тот же, что в screens_L6.js и рамке плеера:
// Verdana, кнопки с пиксельной фаской, тёплая приглушённая палитра «Garage 2005». Чужих логотипов и знаков сайтов нет — всё своя стилизация.
// Каждая функция рисует кадр 1920×1080 (o.rect = { x, y, w, h } — вписать в прямоугольник); чистые функции t, мерцаний нет.
//   promiseList(ctx, t, o)    №18–23  список-обещание «N/6»: o { n 1..6, done: [номера закрытых], items, t0, draw(ctx, rect) } -> rect сцены справа
//   streetMap(ctx, t, o)      №42, 44 одна улица, два офиса: o { lit 0..1, name, nameK, bolt 0..1, merge 0..1, split, splitK, labels }
//   splitVersions(ctx, t, o)  №62–68  сплит двух версий: o { left(ctx), right(ctx) — кадр 1920×1080 в окне, labels, grey: 'left' | 'right', greyK, stamp, stampK, q 0..1 }
//   searchTiles(ctx, t, o)    №66     плитки поиска NOT FOUND: o { query, tiles: [{ kind: 'tv' | 'phone', at }], results }
//   videoTiles(ctx, t, o)     №108, 129, 217 плитки-миниатюры: o { mode: 'grid' | 'stack', drift, blur px, glow: [col, row], zoom, n }
//   classifiedAd(ctx, t, o)   №78     объявление на доске объявлений (своя стилизация): o { price, priceAt, cities }
//   sharesPie(ctx, t, o)      №102    круг долей без цифр: o { k 0..1 — сектор Карима сжимается }
//   trafficChart(ctx, t, o)   №125    график трафика: o { u 0..1, label '+83%', days 3 }
//   cardBill(ctx, t, o)       №133    квитанция по кредитке длиной до пола: o { u 0..1, total, sub }
//   takedownLetter(ctx, t, o) №142    письмо-требование + полка плиток: o { title, gone — сколько плиток погасло (дробное) }
//   chadEmail(ctx, t, o)      №148    письмо Чада со смайликом: o { u 0..1 — строка допечатана, smiley 0..1 }
//   addressBars(ctx, t, o)    №152    адресные строки youtube / utube: o { u 0..1 — курсоры сворачивают не туда }
//   lawsuitQueue(ctx, t, o)   №156    очередь конвертов-исков: o { labels, drop: { label, u 0..1 } }
//   playButton(ctx, t, o)     №165    кнопка play и счёт: o { press 0..1, bill 0..1 }
//   commentsList(ctx, t, o)   №215    комментарии под видео: o { hi 0..1 — верхний подсвечен, avatarK 0..1 — аватар-слон }
//   priceBar(ctx, t, o)       №162    столбик цены: o { parts 5, filled 1, k 0..1 }
//   codeScreen(ctx, t, o)     №111    экран кода плеера: o { sel 0..1, fly 0..1 }
//   sitePage(ctx, t, o)       №9      страница сайта 2005 вокруг плеера: o { video(ctx, w, h), hi 0..1, crack 0..1, off 0..1 }
//   calendarLeaves(ctx, t, o) №10, 186, 204 календарь-листки: o { leaves: [{ text, at }], big }
//   giveawayStage(ctx, t, o)  №88     сцена розыгрыша: o { banner } (женихи ставятся на STAGE_FLOOR)
//   planeClip(ctx, t, o)      №83     ролик-самолёт на экране: o { u 0..1, land }
//   fortuneCard(ctx, t, o)    №37, 161, 201 карточка NEVER RICH: o { photo(ctx, w, h), textK, crossed 0..1, pin 0..1, fall 0..1 }
// Проверенные значения счётчиков (решения Рауана к шотлисту) — COUNTERS.
import { clamp, lerp, E } from 'engine';
import { UI } from './screens_L6.js';
import { envelope } from './props_L6x.js';
const { F, MONO, INK, W, H, TAU, tx, bevel, fit, inRect, heart, cached } = UI;
const C = { page: '#978b78', panel: '#b3a892', panelHi: '#c9bfaa', cream: '#e6dcc6', paper: '#f4ead2', red: '#b03c24', redDk: '#74241a', amber: '#ffc66e', dark: '#221c1a', dim: '#6f6657', line: '#4e463a', blue: '#1f3a72', green: '#3f7a5a', ink: '#1a1210' };
export const COUNTERS = { bit7: ['30,000 viewers / day', '20,000 uploads / day'], bit8: '100,000,000 views / day', finalViews: '449,000,000' };   // $43.99 на экран не ставим
const bgGrad = (c, a = '#5a4034', b = '#2a1c18') => { const g = c.createRadialGradient(W / 2, H * .42, 100, W / 2, H / 2, 1200); g.addColorStop(0, a); g.addColorStop(1, b); c.fillStyle = g; c.fillRect(0, 0, W, H); };
const rr = (c, x, y, w, h, r, fill, stroke = INK, lw = 4) => { c.beginPath(); c.roundRect(x, y, w, h, r); if (fill) { c.fillStyle = fill; c.fill(); } if (stroke) { c.lineWidth = lw; c.strokeStyle = stroke; c.stroke(); } };
const bars = (c, x, y, n, w, col = 'rgba(60,44,30,.38)', h = 12, gap = 30) => { c.fillStyle = col; for (let i = 0; i < n; i++) c.fillRect(x, y + i * gap, w * (1 - ((i * 37) % 5) * .07), h); };
const stamp = (c, s, x, y, k, size = 90, col = C.red, rot = -.1) => { if (k <= 0) return; const p = 1 + .5 * (1 - E.outCubic(clamp(k))); c.save(); c.translate(x, y); c.rotate(rot); c.scale(p, p); c.globalAlpha = clamp(k * 3);
  c.font = `bold ${size}px ${F}`; const w = c.measureText(s).width + size * .6; c.lineWidth = size * .09; c.strokeStyle = col; c.strokeRect(-w / 2, -size * .75, w, size * 1.3); c.fillStyle = 'rgba(244,234,210,.82)'; c.fillRect(-w / 2, -size * .75, w, size * 1.3); tx(c, s, 0, size * .3, `bold ${size}px ${F}`, col, 'center'); c.restore(); };
const windowBar = (c, x, y, w, title) => { const g = c.createLinearGradient(x, 0, x + w, 0); g.addColorStop(0, C.redDk); g.addColorStop(1, C.red); c.fillStyle = g; c.fillRect(x + 6, y + 6, w - 12, 58); tx(c, title, x + 28, y + 47, `bold 30px ${F}`, '#fff0cc');
  for (const [i, s] of ['_', '□', '×'].entries()) { bevel(c, x + w - 150 + i * 46, y + 14, 40, 40); tx(c, s, x + w - 130 + i * 46, y + 44, `bold 26px ${F}`, INK, 'center'); } };
const arrowCur = (c, x, y, k = 1, col = '#fff') => { c.save(); c.translate(x, y); c.scale(k, k); c.beginPath(); c.moveTo(0, 0); c.lineTo(0, 34); c.lineTo(9, 26); c.lineTo(16, 42); c.lineTo(22, 39); c.lineTo(15, 24); c.lineTo(26, 24); c.closePath(); c.fillStyle = col; c.fill(); c.lineWidth = 3; c.strokeStyle = INK; c.lineJoin = 'round'; c.stroke(); c.restore(); };
// абстрактная миниатюра видео (без узнаваемого): фон + простая фигура по номеру
const THUMB = [['#c8a070', '#9a6a44'], ['#9cc4dc', '#dcecf0'], ['#d8a8b0', '#a06a74'], ['#a8c08a', '#5e7c44'], ['#e0b860', '#a8742a'], ['#8e9cb0', '#4c5870'], ['#c8785a', '#7a3a24'], ['#b8a0d8', '#5a3a7e']];
function thumb(c, w, h, i) { const [a, b] = THUMB[((i % 8) + 8) % 8], g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, a); g.addColorStop(1, b); c.fillStyle = g; c.fillRect(0, 0, w, h);
  c.save(); c.translate(w / 2, h / 2); c.scale(h / 200, h / 200); c.lineJoin = 'round'; c.lineWidth = 6; c.strokeStyle = C.ink; const k = ((i % 6) + 6) % 6;
  if (k === 0) { c.fillStyle = '#6e6660'; for (const sd of [-1, 1]) { c.beginPath(); c.moveTo(sd * 18, -34); c.lineTo(sd * 48, -70); c.lineTo(sd * 54, -22); c.closePath(); c.fill(); c.stroke(); } c.beginPath(); c.ellipse(0, 6, 58, 48, 0, 0, TAU); c.fill(); c.stroke(); c.fillStyle = '#e8d87a'; for (const sd of [-1, 1]) { c.beginPath(); c.ellipse(sd * 22, 0, 10, 12, 0, 0, TAU); c.fill(); c.stroke(); } }                    // кот
  else if (k === 1) { c.fillStyle = '#f1ede4'; c.beginPath(); c.moveTo(-84, 0); c.quadraticCurveTo(-80, -14, -40, -14); c.lineTo(50, -14); c.quadraticCurveTo(92, -12, 96, 2); c.quadraticCurveTo(80, 14, 40, 14); c.lineTo(-60, 14); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#c8c0b0'; c.beginPath(); c.moveTo(-10, 4); c.lineTo(-44, 46); c.lineTo(-20, 46); c.lineTo(26, 6); c.closePath(); c.fill(); c.stroke(); }   // самолёт
  else if (k === 2) { heart(c, 0, 0, 1.6, '#c4384e'); }                                                                                                                                   // свадьба
  else if (k === 3) { c.fillStyle = '#8a8a8e'; c.beginPath(); c.ellipse(0, 4, 70, 50, 0, 0, TAU); c.fill(); c.stroke(); c.beginPath(); c.moveTo(60, -6); c.quadraticCurveTo(104, 10, 92, 66); c.lineWidth = 22; c.strokeStyle = C.ink; c.stroke(); c.lineWidth = 12; c.strokeStyle = '#8a8a8e'; c.stroke(); c.fillStyle = C.ink; c.beginPath(); c.arc(30, -14, 6, 0, TAU); c.fill(); }   // слон
  else if (k === 4) { c.fillStyle = '#f6f1e8'; c.beginPath(); c.arc(0, -20, 40, 0, TAU); c.fill(); c.stroke(); c.beginPath(); c.ellipse(0, 70, 52, 44, 0, 0, TAU); c.fillStyle = '#62708a'; c.fill(); c.stroke(); }   // человек
  else { c.fillStyle = '#fbf6ea'; c.beginPath(); c.arc(0, 0, 50, 0, TAU); c.fill(); c.stroke(); c.fillStyle = '#2a2228'; c.beginPath(); for (let j = 0; j < 5; j++) { const a = -Math.PI / 2 + j * TAU / 5; c[j ? 'lineTo' : 'moveTo'](Math.cos(a) * 18, Math.sin(a) * 18); } c.fill(); }   // мяч
  c.restore(); c.fillStyle = 'rgba(0,0,0,.72)'; c.fillRect(w - w * .26, h - h * .2, w * .26, h * .2); c.fillStyle = '#fff'; c.fillRect(w - w * .2, h - h * .12, w * .14, h * .05); }
const thumbCv = i => cached('thumbX' + i, 480, 270, (c, w, h) => thumb(c, w, h, i));

// ---------- список-обещание «N/6» ----------
export const PROMISE_ITEMS = ['A cake that wished a company dead', 'A dating site full of airplanes', 'Twenty free dollars nobody wanted', 'A credit card at 3× its limit', 'A pipe factory in Ohio', 'A deal signed in a parking lot'];
export const PROMISE_STAGE = { x: 800, y: 150, w: 1060, h: 780 };
export function promiseList(ctx, t, o = {}) {
  const { n = 1, total = 6, items = PROMISE_ITEMS, done = [], t0 = 0, title = 'IN THE NEXT 15 MINUTES' } = o, u = t - t0, S = PROMISE_STAGE;
  inRect(ctx, o, () => { bgGrad(ctx);
    bevel(ctx, 50, 50, 700, 980, { fill: C.panel, b: 4 }); ctx.fillStyle = C.red; ctx.fillRect(56, 56, 688, 70); tx(ctx, title, 400, 104, `bold ${fit(ctx, title, `bold %px ${F}`, 34, 640)}px ${F}`, '#fff0cc', 'center');
    for (let i = 0; i < total; i++) { const y = 150 + i * 144, cur = i === n - 1, dn = done.includes(i + 1), hi = cur ? E.outCubic(clamp(u / .25)) : 0;
      bevel(ctx, 74, y, 652, 124, { fill: cur ? '#ecd9a4' : C.cream, inset: !cur }); if (cur) { ctx.fillStyle = C.red; ctx.fillRect(74, y, 12 * hi, 124); }
      bevel(ctx, 98, y + 30, 64, 64, { fill: '#fbf6ea', inset: true }); tx(ctx, String(i + 1), 130, y + 76, `bold 36px ${F}`, dn ? 'rgba(60,44,30,.25)' : C.dim, 'center');
      if (dn) { ctx.beginPath(); ctx.moveTo(106, y + 62); ctx.lineTo(126, y + 84); ctx.lineTo(166, y + 28); ctx.lineWidth = 13; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = C.ink; ctx.stroke(); ctx.lineWidth = 8; ctx.strokeStyle = C.green; ctx.stroke(); }
      const s = items[i] || '', words = s.split(' '), half = Math.ceil(words.length / 2), l1 = words.slice(0, half).join(' '), l2 = words.slice(half).join(' '), fs = Math.min(fit(ctx, l1, `bold %px ${F}`, 40, 530), fit(ctx, l2, `bold %px ${F}`, 40, 530));
      const col = dn ? '#5a5044' : cur ? '#2a1408' : INK; tx(ctx, l1, 184, y + 54, `bold ${fs}px ${F}`, col); tx(ctx, l2, 184, y + 96, `bold ${fs}px ${F}`, col); }
    bevel(ctx, S.x - 8, S.y - 8, S.w + 16, S.h + 16, { fill: C.panel, b: 4 }); ctx.fillStyle = '#3a2a24'; ctx.fillRect(S.x, S.y, S.w, S.h);
    if (o.draw) { ctx.save(); ctx.beginPath(); ctx.rect(S.x, S.y, S.w, S.h); ctx.clip(); o.draw(ctx, S); ctx.restore(); }
    // наклейка N/6
    const p = 1 + .5 * (1 - E.outCubic(clamp(u / .22))); ctx.save(); ctx.translate(S.x + S.w - 110, S.y + 20); ctx.rotate(.09); ctx.scale(p, p); ctx.globalAlpha = clamp(u / .1);
    ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.beginPath(); ctx.roundRect(-144, -84, 300, 180, 22); ctx.fill(); rr(ctx, -150, -90, 300, 180, 22, C.amber, C.ink, 7); ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.fillRect(-136, -78, 272, 18);
    tx(ctx, `${n}/${total}`, 0, 52, `bold 130px ${F}`, '#2a1408', 'center'); ctx.restore(); });
  return S;
}

// ---------- карта одной улицы с двумя офисами ----------
export function streetMap(ctx, t, o = {}) {
  const { lit = 0, name = 'ELON MUSK', nameK = 0, bolt = 0, merge = 0, split = '50 / 50', splitK = 0, labels = ['PAYPAL', 'X.COM'], street = '' } = o, m = E.inOutCubic(clamp(merge)), GY = 800;
  const hs = (x, w, h, col, roof) => { rr(ctx, x - w / 2, GY - h, w, h, 4, col, C.ink, 6); ctx.fillStyle = roof; ctx.fillRect(x - w / 2 - 12, GY - h - 22, w + 24, 26); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.strokeRect(x - w / 2 - 12, GY - h - 22, w + 24, 26); };
  inRect(ctx, o, () => { const g = ctx.createLinearGradient(0, 0, 0, GY); g.addColorStop(0, '#e9b06a'); g.addColorStop(1, '#f4d9a0'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, GY);
    for (let i = 0; i < 9; i++) { const x = 40 + i * 230, h = 150 + (i * 97) % 130; ctx.fillStyle = 'rgba(150,96,60,.35)'; ctx.fillRect(x, GY - h - 140, 180, h + 140); }                       // дальние дома
    ctx.fillStyle = '#6a5a52'; ctx.fillRect(0, GY, W, H - GY); ctx.fillStyle = '#8a7a6e'; ctx.fillRect(0, GY, W, 40); ctx.fillStyle = C.ink; ctx.fillRect(0, GY - 3, W, 6); ctx.fillStyle = '#f4ead2'; for (let x = 40; x < W; x += 200) ctx.fillRect(x, GY + 150, 110, 12);
    for (const x of [140, 760, 1160, 1780]) hs(x, 220, 260 + (x % 90), '#c8a680', '#9a7450');                                                                                             // соседи
    const xa = lerp(480, 800, m), xb = lerp(1440, 1120, m), win = (x, y, on) => { ctx.fillStyle = on; ctx.fillRect(x, y, 56, 70); ctx.lineWidth = 5; ctx.strokeStyle = C.ink; ctx.strokeRect(x, y, 56, 70); };
    [[xa, '#d88a5c', '#a8502c', labels[0], 0], [xb, '#8e9cb0', '#4c5870', labels[1], 1]].forEach(([x, col, roof, lab, i]) => { const on = i ? lit : 1;
      if (i && lit > 0) { const gl = ctx.createRadialGradient(x, GY - 240, 40, x, GY - 240, 460); gl.addColorStop(0, `rgba(255,214,150,${.55 * lit})`); gl.addColorStop(1, 'rgba(255,214,150,0)'); ctx.fillStyle = gl; ctx.fillRect(x - 480, GY - 720, 960, 760); }
      hs(x, 330, 440, col, roof); for (let r = 0; r < 2; r++) for (let k = 0; k < 3; k++) win(x - 128 + k * 100, GY - 300 + r * 110, on > .5 ? '#ffe6a8' : '#5a5660');
      rr(ctx, x - 40, GY - 96, 80, 96, 4, '#6a3a22', C.ink, 5);
      rr(ctx, x - 150, GY - 410, 300, 78, 8, C.paper, C.ink, 6); tx(ctx, lab, x, GY - 354, `bold ${fit(ctx, lab, `bold %px ${F}`, 50, 270)}px ${F}`, i ? C.blue : C.red, 'center'); });
    if (nameK > 0) { ctx.globalAlpha = clamp(nameK); bevel(ctx, xb - 190, GY - 600, 380, 70, { fill: C.dark, hi: '#4e463a', lo: '#0c0a0a' }); tx(ctx, name, xb, GY - 551, `bold 40px ${F}`, C.amber, 'center'); ctx.fillStyle = C.dark; ctx.beginPath(); ctx.moveTo(xb - 20, GY - 530); ctx.lineTo(xb + 20, GY - 530); ctx.lineTo(xb, GY - 500); ctx.fill(); ctx.globalAlpha = 1; }
    if (bolt > 0 && m < .5) { const k = clamp(bolt), pts = [[xb - 150, GY - 470], [xb - 330, GY - 620], [xb - 420, GY - 520], [xa + 420, GY - 640], [xa + 330, GY - 520], [xa + 160, GY - 470]], n = Math.max(2, Math.ceil(k * pts.length));
      for (const [w, col] of [[26, C.ink], [15, '#ffd23a']]) { ctx.beginPath(); pts.slice(0, n).forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.lineWidth = w; ctx.lineJoin = 'miter'; ctx.lineCap = 'round'; ctx.strokeStyle = col; ctx.stroke(); } }
    if (splitK > 0) { ctx.globalAlpha = clamp(splitK * 3); bevel(ctx, 660, 120, 600, 150, { fill: C.dark, hi: '#4e463a', lo: '#0c0a0a', b: 5 }); ctx.fillStyle = '#d88a5c'; ctx.fillRect(680, 236, 280, 18); ctx.fillStyle = '#8e9cb0'; ctx.fillRect(960, 236, 280, 18); tx(ctx, split, 960, 216, `bold 96px ${F}`, C.amber, 'center'); ctx.globalAlpha = 1; }
    if (street) { bevel(ctx, 60, GY + 70, 60 + street.length * 26, 60, { fill: '#3f7a5a', hi: '#6aa082', lo: '#1e4e36' }); tx(ctx, street, 84, GY + 113, `bold 34px ${F}`, '#fff'); } });
}

// ---------- сплит двух версий ----------
export const SPLIT_RECTS = { left: { x: 50, y: 250, w: 890, h: 500 }, right: { x: 980, y: 250, w: 890, h: 500 } };
export function splitVersions(ctx, t, o = {}) {
  const { labels = ['VERSION 1 · OFFICIAL', 'VERSION 2 · JAWED'], grey = null, greyK = 1, stamp: st = 'DISPUTED', stampK = 0, q = 0 } = o;
  inRect(ctx, o, () => { bgGrad(ctx);
    for (const side of ['left', 'right']) { const R = SPLIT_RECTS[side], i = side === 'left' ? 0 : 1, fn = o[side], g = grey === side ? clamp(greyK) : 0;
      bevel(ctx, R.x - 12, R.y - 76, R.w + 24, R.h + 88, { fill: C.panel, b: 4 }); ctx.fillStyle = i ? C.blue : C.red; ctx.fillRect(R.x - 6, R.y - 70, R.w + 12, 60); tx(ctx, labels[i], R.x + R.w / 2, R.y - 27, `bold ${fit(ctx, labels[i], `bold %px ${F}`, 36, R.w - 40)}px ${F}`, '#fff0cc', 'center');
      ctx.fillStyle = '#2a1c18'; ctx.fillRect(R.x, R.y, R.w, R.h); ctx.save(); ctx.beginPath(); ctx.rect(R.x, R.y, R.w, R.h); ctx.clip();
      if (fn) { ctx.save(); ctx.translate(R.x, R.y); ctx.scale(R.w / W, R.h / H); fn(ctx); ctx.restore(); }
      if (g > 0) { ctx.globalCompositeOperation = 'saturation'; ctx.fillStyle = `rgba(128,128,128,${g})`; ctx.fillRect(R.x, R.y, R.w, R.h); ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = `rgba(60,52,48,${.35 * g})`; ctx.fillRect(R.x, R.y, R.w, R.h); }
      ctx.restore(); ctx.lineWidth = 4; ctx.strokeStyle = C.ink; ctx.strokeRect(R.x, R.y, R.w, R.h);
      if (grey === side) stamp(ctx, st, R.x + R.w / 2, R.y + R.h / 2, stampK, 96); }
    if (q > 0) { const p = 1 + .4 * (1 - E.outCubic(clamp(q))); ctx.save(); ctx.translate(W / 2, 890); ctx.scale(p, p); ctx.globalAlpha = clamp(q * 3); rr(ctx, -90, -100, 180, 190, 26, C.amber, C.ink, 7); tx(ctx, '?', 0, 56, `bold 170px ${F}`, '#2a1408', 'center'); ctx.restore(); } });
  return SPLIT_RECTS;
}

// ---------- плитки поиска NOT FOUND ----------
export function searchTiles(ctx, t, o = {}) {
  const { query = 'that video from last night', tiles = [{ kind: 'tv', at: 0 }, { kind: 'phone', at: 1 }], results = '', site = 'search' } = o;
  inRect(ctx, o, () => { ctx.fillStyle = C.cream; ctx.fillRect(0, 0, W, H); bevel(ctx, 0, 0, W, 150, { fill: C.panel }); rr(ctx, 60, 40, 70, 70, 35, C.blue, C.ink, 5); ctx.beginPath(); ctx.arc(90, 70, 16, 0, TAU); ctx.lineWidth = 7; ctx.strokeStyle = '#fff'; ctx.stroke(); ctx.beginPath(); ctx.moveTo(102, 82); ctx.lineTo(116, 98); ctx.stroke();
    tx(ctx, site, 150, 92, `bold 44px ${F}`, INK); bevel(ctx, 400, 40, 1100, 72, { fill: '#fbf6ea', inset: true }); tx(ctx, query, 424, 90, `34px ${F}`, INK); bevel(ctx, 1520, 40, 220, 72, { fill: C.panelHi }); tx(ctx, 'Search', 1630, 89, `bold 32px ${F}`, INK, 'center');
    if (results) tx(ctx, results, 1860, 220, `bold 40px ${F}`, C.red, 'right');
    tiles.forEach((T, i) => { const x = 150 + i * 860, y = 270, w = 760, h = 640, u = t - (T.at ?? 0); bevel(ctx, x, y, w, h, { fill: C.panel, b: 4 }); ctx.fillStyle = '#3a342e'; ctx.fillRect(x + 30, y + 30, w - 60, h - 190);
      ctx.save(); ctx.translate(x + w / 2, y + 30 + (h - 190) / 2); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
      if (T.kind === 'tv') { rr(ctx, -200, -150, 400, 290, 30, '#8a6a4a', C.ink, 8); rr(ctx, -170, -122, 270, 220, 22, '#b8b4ac', C.ink, 6); ctx.save(); ctx.beginPath(); ctx.roundRect(-166, -118, 262, 212, 18); ctx.clip(); for (let k = 0; k < 420; k++) { ctx.fillStyle = k % 3 ? 'rgba(40,36,34,.55)' : 'rgba(250,246,238,.6)'; ctx.fillRect(-166 + (k * 97) % 262, -118 + (k * 53) % 212, 10, 4); } ctx.restore();
        for (const yy of [-80, -20]) { ctx.beginPath(); ctx.arc(150, yy, 22, 0, TAU); ctx.fillStyle = '#4e3a2a'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = C.ink; ctx.stroke(); } for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sd * 20, -150); ctx.lineTo(sd * 110, -212); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke(); } }
      else { rr(ctx, -80, -190, 160, 380, 30, '#3a3e46', C.ink, 8); rr(ctx, -58, -160, 116, 150, 8, '#9ab8a8', C.ink, 5); ctx.beginPath(); for (let k = 0; k <= 20; k++) { const xx = -48 + k * 4.8, yy = -85 + Math.sin(k * 1.1) * 26 * Math.sin(k / 20 * Math.PI); k ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); } ctx.lineWidth = 6; ctx.strokeStyle = '#2a3a34'; ctx.stroke();
        for (let r = 0; r < 4; r++) for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.arc(-40 + k * 40, 30 + r * 40, 13, 0, TAU); ctx.fillStyle = '#c8ccd2'; ctx.fill(); } ctx.beginPath(); ctx.moveTo(56, -190); ctx.lineTo(56, -250); ctx.lineWidth = 10; ctx.strokeStyle = C.ink; ctx.stroke(); }
      ctx.restore(); bars(ctx, x + 40, y + h - 130, 2, w - 240, 'rgba(60,44,30,.35)', 16, 44);
      if (u > 0) stamp(ctx, 'NOT FOUND', x + w / 2, y + 250, u / .25, 84); }); });
}

// ---------- плитки-миниатюры (сетка плывёт / стопка сыплется) ----------
export function videoTiles(ctx, t, o = {}) {
  const { mode = 'grid', drift = 0, blur = 0, glow = null, zoom = 1, n = 24, glowK = 1 } = o, tw = 300, th = 169, gap = 22;
  inRect(ctx, o, () => { ctx.fillStyle = '#2a1c18'; ctx.fillRect(0, 0, W, H);
    if (mode === 'stack') { const fl = 1000; ctx.fillStyle = '#3a2822'; ctx.fillRect(0, fl, W, 80); for (let i = 0; i < n; i++) { const a = clamp(o.u != null ? o.u * n - i : 1); if (a <= 0) break; const col = i % 5, row = Math.floor(i / 5), x = 250 + col * 290 + ((i * 53) % 40), yT = fl - 40 - row * 46 - ((i * 31) % 16), y = lerp(-200, yT, E.outCubic(a));
        ctx.save(); ctx.translate(x + 140, y); ctx.rotate((((i * 37) % 9) - 4) * .012); ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(-134, -34, 280, 44); ctx.drawImage(thumbCv(i), -140, -40, 280, 44); ctx.lineWidth = 3; ctx.strokeStyle = C.ink; ctx.strokeRect(-140, -40, 280, 44); ctx.restore(); } return; }
    ctx.save(); ctx.translate(W / 2, H / 2); ctx.scale(zoom, zoom); ctx.translate(-W / 2, -H / 2); if (blur) ctx.filter = `blur(${blur}px)`;
    const cols = Math.ceil(W / zoom / (tw + gap)) + 4, rows = Math.ceil(H / zoom / (th + gap)) + 3, dx = ((drift % (tw + gap)) + tw + gap) % (tw + gap), c0 = Math.floor(drift / (tw + gap)), ox = W / 2 - cols / 2 * (tw + gap), oy = H / 2 - rows / 2 * (th + gap);
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { const x = ox + c * (tw + gap) - dx + (r % 2) * 60, y = oy + r * (th + gap), id = (c + c0) * 7 + r * 13, g = glow && glow[0] === c && glow[1] === r;
      ctx.drawImage(thumbCv(((id % 8) + 8) % 8), x, y, tw, th); ctx.lineWidth = 3; ctx.strokeStyle = C.ink; ctx.strokeRect(x, y, tw, th); if (glow && !g) { ctx.fillStyle = `rgba(30,20,16,${.62 * glowK})`; ctx.fillRect(x, y, tw, th); }
      if (g) { ctx.save(); ctx.shadowColor = C.amber; ctx.shadowBlur = 60 * glowK; ctx.lineWidth = 8; ctx.strokeStyle = C.amber; ctx.strokeRect(x - 4, y - 4, tw + 8, th + 8); ctx.restore(); } }
    ctx.restore(); ctx.filter = 'none'; });
}

// ---------- объявление на доске объявлений (своя стилизация, без знаков реальных сайтов) ----------
export function classifiedAd(ctx, t, o = {}) {
  const { price = '$20', priceAt = 0, cities = ['LOS ANGELES', 'LAS VEGAS'], board = 'city board · classifieds', title = 'UPLOAD A VIDEO OF YOURSELF', sub = "we'll pay you" } = o;
  inRect(ctx, o, () => { ctx.fillStyle = '#ddd6c4'; ctx.fillRect(0, 0, W, H); ctx.fillStyle = '#5a4a7a'; ctx.fillRect(0, 0, W, 96); tx(ctx, board, 60, 64, `bold 42px ${F}`, '#f4ecff'); cities.forEach((s, i) => { bevel(ctx, 1240 + i * 330, 22, 300, 54, { fill: '#e6dcf2', hi: '#fff', lo: '#8a7aa8' }); tx(ctx, s, 1390 + i * 330, 60, `bold 28px ${F}`, '#3a2a5a', 'center'); });
    // левая колонка рубрик — серыми строками (текст не выдумываем)
    for (let i = 0; i < 14; i++) { ctx.fillStyle = 'rgba(70,50,120,.4)'; ctx.fillRect(60, 150 + i * 60, 220 + (i * 67) % 140, 16); } ctx.fillStyle = 'rgba(0,0,0,.2)'; ctx.fillRect(470, 130, 3, 900);
    for (let i = 0; i < 3; i++) { ctx.fillStyle = 'rgba(70,50,120,.4)'; ctx.fillRect(530, 150 + i * 52, 700 + (i * 97) % 400, 16); ctx.fillRect(530, 880 + i * 52, 640 + (i * 131) % 500, 16); }
    ctx.fillStyle = 'rgba(0,0,0,.28)'; ctx.fillRect(538, 330, 1320, 500); ctx.fillStyle = '#fbf6ea'; ctx.fillRect(526, 318, 1320, 500); ctx.lineWidth = 5; ctx.strokeStyle = C.ink; ctx.strokeRect(526, 318, 1320, 500); ctx.fillStyle = '#5a4a7a'; ctx.fillRect(526, 318, 16, 500);
    tx(ctx, title, 580, 430, `bold ${fit(ctx, title, `bold %px ${F}`, 76, 1220)}px ${F}`, '#2a1a4a'); tx(ctx, sub, 580, 560, `bold 64px ${F}`, INK); bars(ctx, 580, 640, 3, 620, 'rgba(60,44,30,.3)', 16, 44);
    tx(ctx, 'posted today', 580, 790, `26px ${F}`, C.dim);
    stamp(ctx, price, 1500, 600, (t - priceAt) / .25, 190, C.red, -.08); });
}

// ---------- круг долей (без цифр) ----------
export function sharesPie(ctx, t, o = {}) {
  const { k = 0, names = ['CHAD', 'STEVE', 'JAWED'], cols = ['#c0623a', '#62708a', '#70784a'], title = 'SHARES' } = o, j = lerp(1 / 3, .12, E.inOutCubic(clamp(k))), sz = [(1 - j) / 2, (1 - j) / 2, j], R = 360, cx = 760, cy = 570;
  inRect(ctx, o, () => { bgGrad(ctx); tx(ctx, title, 110, 140, `bold 60px ${F}`, C.amber); let a = -Math.PI / 2 - sz[2] * Math.PI;   // сектор Карима — сверху по центру
    ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.beginPath(); ctx.arc(cx + 12, cy + 16, R, 0, TAU); ctx.fill();
    [2, 0, 1].forEach(i => { const b = a + sz[i] * TAU, mid = (a + b) / 2, off = i === 2 ? 26 * clamp(k) : 0, x = cx + Math.cos(mid) * off, y = cy + Math.sin(mid) * off; ctx.beginPath(); ctx.moveTo(x, y); ctx.arc(x, y, R, a, b); ctx.closePath(); ctx.fillStyle = cols[i]; ctx.fill(); ctx.lineWidth = 8; ctx.lineJoin = 'round'; ctx.strokeStyle = C.ink; ctx.stroke();
      ctx.save(); ctx.clip(); ctx.beginPath(); ctx.arc(x - 60, y - 80, R, 0, TAU); ctx.fillStyle = 'rgba(255,255,255,.1)'; ctx.fill(); ctx.restore(); a = b; });
    names.forEach((s, i) => { const y = 400 + i * 150; rr(ctx, 1290, y - 50, 70, 70, 10, cols[i], C.ink, 6); tx(ctx, s, 1390, y + 6, `bold 58px ${F}`, i === 2 ? C.amber : '#f4ead2'); });
    if (k > .5) { ctx.globalAlpha = clamp((k - .5) * 4); const yy = 400 + 2 * 150; ctx.beginPath(); ctx.moveTo(1700, yy - 44); ctx.lineTo(1700, yy + 14); ctx.moveTo(1676, yy - 8); ctx.lineTo(1700, yy + 18); ctx.lineTo(1724, yy - 8); ctx.lineWidth = 12; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = '#ff8a6a'; ctx.stroke(); ctx.globalAlpha = 1; } });
}

// ---------- график трафика ----------
export function trafficChart(ctx, t, o = {}) {
  const { u = 1, label = '+83%', days = 3, title = 'SITE TRAFFIC' } = o, X0 = 200, X1 = 1760, Y0 = 880, Y1 = 220;
  const f = x => (x < .55 ? .18 + x * .12 + Math.sin(x * 40) * .012 : x < .8 ? lerp(.25, .78, E.inOutCubic((x - .55) / .25)) : .78 + (x - .8) * .3 + Math.sin(x * 40) * .012);
  inRect(ctx, o, () => { ctx.fillStyle = C.cream; ctx.fillRect(0, 0, W, H); bevel(ctx, 100, 60, 1720, 960, { fill: '#f6efdc', inset: true, b: 4 }); tx(ctx, title, 200, 160, `bold 54px ${F}`, INK);
    ctx.strokeStyle = 'rgba(60,44,30,.16)'; ctx.lineWidth = 3; for (let i = 0; i <= 5; i++) { const y = lerp(Y0, Y1, i / 5); ctx.beginPath(); ctx.moveTo(X0, y); ctx.lineTo(X1, y); ctx.stroke(); }
    const xa = lerp(X0, X1, .55), xb = lerp(X0, X1, .8); ctx.fillStyle = 'rgba(176,60,36,.12)'; ctx.fillRect(xa, Y1, xb - xa, Y0 - Y1);
    for (let d = 0; d < days; d++) { const x = xa + (xb - xa) * (d + .5) / days; rr(ctx, x - 44, Y0 + 24, 88, 76, 8, C.paper, C.ink, 4); ctx.fillStyle = C.red; ctx.fillRect(x - 42, Y0 + 26, 84, 22); tx(ctx, String(d + 1), x, Y0 + 88, `bold 38px ${F}`, INK, 'center'); }
    tx(ctx, days + ' DAYS', (xa + xb) / 2, Y0 + 142, `bold 34px ${F}`, C.red, 'center');
    ctx.beginPath(); ctx.moveTo(X0, Y1 - 20); ctx.lineTo(X0, Y0); ctx.lineTo(X1 + 20, Y0); ctx.lineWidth = 7; ctx.strokeStyle = C.ink; ctx.lineJoin = 'round'; ctx.stroke();
    const n = Math.round(240 * clamp(u)); ctx.beginPath(); for (let i = 0; i <= n; i++) { const x = i / 240, px = lerp(X0, X1, x), py = lerp(Y0, Y1, f(x)); i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } ctx.lineWidth = 18; ctx.lineCap = 'round'; ctx.strokeStyle = C.ink; ctx.stroke(); ctx.lineWidth = 10; ctx.strokeStyle = C.red; ctx.stroke();
    const hx = lerp(X0, X1, clamp(u)), hy = lerp(Y0, Y1, f(clamp(u))); ctx.beginPath(); ctx.arc(hx, hy, 18, 0, TAU); ctx.fillStyle = C.amber; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
    if (u > .8) { const k = (u - .8) / .08, p = 1 + .4 * (1 - E.outCubic(clamp(k))); ctx.save(); ctx.translate(X0 + 520, Y1 + 150); ctx.scale(p, p); ctx.globalAlpha = clamp(k * 3); rr(ctx, -220, -100, 440, 180, 20, C.dark, C.ink, 6); tx(ctx, label, 0, 42, `bold 130px ${F}`, C.amber, 'center'); ctx.restore(); } });
}

// ---------- квитанция по кредитке (длиной до пола) ----------
export function cardBill(ctx, t, o = {}) {
  const { u = 1, total = '≈ $1,000,000 / MONTH', sub = "BY FORBES'S ESTIMATE", title = 'CREDIT CARD STATEMENT', rows = ['BANDWIDTH', 'SERVERS', 'BANDWIDTH', 'BANDWIDTH', 'STORAGE', 'BANDWIDTH', 'BANDWIDTH', 'SERVERS'] } = o, x = 560, w = 800, len = lerp(260, 1010, E.outCubic(clamp(u)));
  inRect(ctx, o, () => { if (o.bg !== false) bgGrad(ctx, '#4a3a44', '#2a2028');
    ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(x + 16, 30, w, len + 16); ctx.beginPath(); ctx.moveTo(x, 20); ctx.lineTo(x + w, 20); ctx.lineTo(x + w, 20 + len); for (let i = 0; i <= 20; i++) ctx.lineTo(x + w - i * (w / 20), 20 + len + (i % 2 ? 18 : 0)); ctx.closePath(); ctx.fillStyle = '#fbf6ea'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = C.ink; ctx.lineJoin = 'round'; ctx.stroke();
    ctx.save(); ctx.beginPath(); ctx.rect(x, 20, w, len); ctx.clip();
    rr(ctx, x + 40, 50, 96, 62, 8, '#4a6a8a', C.ink, 4); rr(ctx, x + 52, 64, 26, 20, 3, '#e0b860', null); tx(ctx, title, x + 160, 94, `bold ${fit(ctx, title, `bold %px ${F}`, 40, w - 200)}px ${F}`, INK); ctx.fillStyle = C.ink; ctx.fillRect(x + 40, 132, w - 80, 5);
    rows.forEach((s, i) => { const y = 196 + i * 66; tx(ctx, s, x + 50, y, `bold 32px ${MONO}`, '#3a2e26'); ctx.fillStyle = 'rgba(60,44,30,.22)'; for (let d = 0; d < 9; d++) ctx.fillRect(x + 300 + d * 26, y - 8, 10, 5); ctx.fillStyle = 'rgba(60,44,30,.45)'; ctx.fillRect(x + w - 50 - (150 + (i * 53) % 90), y - 22, 150 + (i * 53) % 90, 22); });
    const ty = 196 + rows.length * 66 + 10; ctx.fillStyle = C.ink; ctx.fillRect(x + 40, ty, w - 80, 5); ctx.fillRect(x + 40, ty + 12, w - 80, 5); tx(ctx, 'TOTAL', x + 50, ty + 74, `bold 40px ${MONO}`, INK);
    ctx.restore();
    if (u > .85) { const k = (u - .85) / .1, p = 1 + .3 * (1 - E.outCubic(clamp(k))); ctx.save(); ctx.translate(x + w / 2, 20 + len - 82); ctx.scale(p, p); ctx.globalAlpha = clamp(k * 3); rr(ctx, -470, -74, 940, 150, 14, C.red, C.ink, 6); tx(ctx, total, 0, 8, `bold ${fit(ctx, total, `bold %px ${F}`, 70, 880)}px ${F}`, '#fff0cc', 'center'); if (sub) tx(ctx, sub, 0, 56, `bold 30px ${F}`, '#f4c890', 'center'); ctx.restore(); } });
}

// ---------- письмо-требование + полка плиток ----------
export function takedownLetter(ctx, t, o = {}) {
  const { title = 'TAKEDOWN NOTICE', gone = 0, n = 8, from = 'LEGAL DEPARTMENT' } = o;
  inRect(ctx, o, () => { bgGrad(ctx);
    ctx.save(); ctx.translate(480, 550); ctx.rotate(-.03); ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(-384, -464, 800, 960); ctx.fillStyle = '#fbf6ea'; ctx.fillRect(-400, -480, 800, 960); ctx.lineWidth = 5; ctx.strokeStyle = C.ink; ctx.strokeRect(-400, -480, 800, 960);
    ctx.fillStyle = C.dark; ctx.fillRect(-400, -480, 800, 26); tx(ctx, from, -350, -396, `bold 30px ${F}`, C.dim); tx(ctx, title, 0, -280, `bold ${fit(ctx, title, `bold %px ${F}`, 76, 700)}px ${F}`, C.red, 'center'); ctx.fillStyle = C.red; ctx.fillRect(-350, -250, 700, 8);
    bars(ctx, -350, -190, 12, 700, 'rgba(60,44,30,.4)', 14, 40); bars(ctx, -350, 320, 2, 300, 'rgba(60,44,30,.4)', 14, 40);
    ctx.beginPath(); ctx.arc(230, 360, 84, 0, TAU); ctx.lineWidth = 10; ctx.strokeStyle = 'rgba(176,60,36,.8)'; ctx.stroke(); ctx.beginPath(); ctx.arc(230, 360, 62, 0, TAU); ctx.lineWidth = 5; ctx.stroke(); ctx.beginPath(); ctx.moveTo(190, 384); ctx.lineTo(224, 330); ctx.lineTo(240, 372); ctx.lineTo(272, 336); ctx.lineWidth = 8; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke(); ctx.restore();
    bevel(ctx, 990, 130, 860, 830, { fill: C.panel, b: 4 }); tx(ctx, 'VIDEOS', 1030, 196, `bold 40px ${F}`, INK);
    for (let i = 0; i < n; i++) { const x = 1030 + (i % 2) * 400, y = 230 + Math.floor(i / 2) * 178, a = clamp(gone - i); ctx.drawImage(thumbCv(i + 1), x, y, 380, 158); ctx.fillStyle = `rgba(34,28,26,${a})`; ctx.fillRect(x, y, 380, 158); ctx.lineWidth = 4; ctx.strokeStyle = C.ink; ctx.strokeRect(x, y, 380, 158);
      if (a > .5) { ctx.globalAlpha = clamp((a - .5) * 2); ctx.beginPath(); ctx.moveTo(x + 150, y + 40); ctx.lineTo(x + 230, y + 118); ctx.moveTo(x + 230, y + 40); ctx.lineTo(x + 150, y + 118); ctx.lineWidth = 14; ctx.lineCap = 'round'; ctx.strokeStyle = '#8a8076'; ctx.stroke(); ctx.globalAlpha = 1; } } });
}

// ---------- письмо Чада со смайликом ----------
export function chadEmail(ctx, t, o = {}) {
  const { u = 1, smiley = 1, quote = 'save your meal money for some lawsuits', from = 'chad' } = o, x = 210, y = 80, w = 1500, h = 920, s = quote.slice(0, Math.round(quote.length * clamp(u)));
  inRect(ctx, o, () => { if (o.bg !== false) bgGrad(ctx, '#4a3a44', '#2a2028'); ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(x + 14, y + 16, w, h); bevel(ctx, x, y, w, h, { fill: C.panel, b: 4 }); windowBar(ctx, x, y, w, 'New Message');
    for (const [i, lab] of ['From:', 'To:', 'Subject:'].entries()) { const yy = y + 90 + i * 70; tx(ctx, lab, x + 40, yy + 42, `bold 32px ${F}`, INK); bevel(ctx, x + 230, yy, w - 270, 56, { fill: '#fbf6ea', inset: true }); if (i === 0) tx(ctx, from, x + 250, yy + 40, `bold 32px ${F}`, C.red); else { ctx.fillStyle = 'rgba(60,44,30,.38)'; ctx.fillRect(x + 250, yy + 20, 300 + i * 160, 16); } }
    bevel(ctx, x + 30, y + 310, w - 60, h - 420, { fill: '#fbf6ea', inset: true }); bars(ctx, x + 70, y + 360, 3, 1100, 'rgba(60,44,30,.32)', 16, 48);
    const fs = fit(ctx, '“' + quote + '”', `bold %px ${F}`, 60, w - 330), ty = y + 600; ctx.fillStyle = 'rgba(255,198,110,.4)'; ctx.fillRect(x + 56, ty - fs, w - 112, fs * 1.5);
    tx(ctx, '“' + s + (u >= 1 ? '”' : ''), x + 70, ty, `bold ${fs}px ${F}`, INK); const tw = ctx.measureText('“' + s + (u >= 1 ? '”' : '')).width; if (u < 1) { ctx.fillStyle = INK; ctx.fillRect(x + 76 + tw, ty - fs * .85, 5, fs); }
    if (smiley > 0 && u >= 1) { const p = 1 + .6 * (1 - E.outCubic(clamp(smiley))); ctx.save(); ctx.translate(x + 110 + tw + 70, ty - fs * .3); ctx.scale(p, p); ctx.globalAlpha = clamp(smiley * 3); tx(ctx, ';)', 0, fs * .42, `bold ${Math.round(fs * 1.5)}px ${F}`, C.red, 'center'); ctx.restore(); }
    bevel(ctx, x + w - 250, y + h - 92, 210, 66, { fill: C.panelHi }); tx(ctx, 'Send', x + w - 145, y + h - 46, `bold 34px ${F}`, INK, 'center'); });
}

// ---------- адресные строки youtube / utube ----------
export function addressBars(ctx, t, o = {}) {
  const { u = 0, a = 'www.youtube.com', b = 'www.utube.com', la = 'the video site', lb = 'the pipe-machine company, Ohio · since 1996', n = 26 } = o;
  const bar = (y, url, lab, col, hiN) => { bevel(ctx, 160, y, 1600, 250, { fill: C.panel, b: 4 }); tx(ctx, lab, 200, y + 56, `bold 34px ${F}`, col); for (const [i, s] of ['←', '→', '↻'].entries()) { bevel(ctx, 200 + i * 84, y + 96, 72, 104, { fill: C.panelHi }); tx(ctx, s, 236 + i * 84, y + 166, `bold 44px ${F}`, INK, 'center'); }
    bevel(ctx, 470, y + 96, 1250, 104, { fill: '#fbf6ea', inset: true }); tx(ctx, 'http://', 500, y + 170, `64px ${F}`, C.dim); const x0 = 500 + ctx.measureText('http://').width, pre = url.slice(0, hiN[0]), mid = url.slice(hiN[0], hiN[1]);
    ctx.font = `bold 64px ${F}`; const wp = ctx.measureText(pre).width, wm = ctx.measureText(mid).width; ctx.fillStyle = 'rgba(255,198,110,.75)'; ctx.fillRect(x0 + wp - 4, y + 108, wm + 8, 80); tx(ctx, url, x0, y + 170, `bold 64px ${F}`, INK); return [x0 + ctx.measureText(url).width + 40, y + 150]; };
  inRect(ctx, o, () => { bgGrad(ctx); const A = bar(150, a, la, C.amber, [4, 7]), B = bar(680, b, lb, '#a8ecec', [4, 5]);
    for (let i = 0; i < n; i++) { const wrong = (i * 7) % 10 < 10 * clamp(u) * .95, ph = ((t * .35 + i / n) % 1 + 1) % 1, sx = -60 - (i % 5) * 30, sy = 470 + ((i * 53) % 90), T = wrong ? B : A, k = E.inOutSine(ph), x = lerp(sx, T[0] + (i % 6) * 34, k), y = lerp(sy, T[1] + ((i * 31) % 40) - 20, k * k);
      ctx.globalAlpha = clamp(ph * 8) * clamp((1 - ph) * 6 + .25); arrowCur(ctx, x, y, 1.15, wrong ? '#bdeef2' : '#fff'); } ctx.globalAlpha = 1; });
}

// ---------- очередь конвертов-исков ----------
export function lawsuitQueue(ctx, t, o = {}) {
  const { labels = ['TV', 'MUSIC'], drop = null, title = 'WAITING LINE' } = o, FL = 820, x0 = 430, step = 330;
  inRect(ctx, o, () => { const g = ctx.createLinearGradient(0, 0, 0, FL); g.addColorStop(0, '#4a3a44'); g.addColorStop(1, '#6a4a44'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, FL); ctx.fillStyle = '#3a2822'; ctx.fillRect(0, FL, W, H - FL); ctx.fillStyle = C.ink; ctx.fillRect(0, FL - 3, W, 6);
    // дверь слева: к ней очередь; столбики с лентой
    rr(ctx, 60, FL - 560, 250, 560, 6, '#8a4a24', C.ink, 7); rr(ctx, 86, FL - 530, 198, 240, 4, '#a85e34', C.ink, 4); ctx.beginPath(); ctx.arc(276, FL - 270, 12, 0, TAU); ctx.fillStyle = '#e0b860'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = C.ink; ctx.stroke();
    rr(ctx, 60, FL - 650, 250, 70, 6, C.dark, C.ink, 5); tx(ctx, 'LEGAL', 185, FL - 600, `bold 44px ${F}`, C.amber, 'center');
    const nAll = labels.length + (drop ? 1 : 0); for (let i = 0; i <= nAll; i++) { const x = x0 - 150 + i * step; ctx.fillStyle = C.ink; ctx.fillRect(x - 7, FL - 150, 14, 150); ctx.beginPath(); ctx.arc(x, FL - 156, 16, 0, TAU); ctx.fillStyle = '#e0b860'; ctx.fill(); ctx.lineWidth = 4; ctx.stroke(); if (i < nAll) { ctx.fillStyle = C.red; ctx.fillRect(x, FL - 140, step, 16); } }
    labels.forEach((s, i) => { const x = x0 + i * step, bob = Math.sin(t * 1.3 + i * 1.7) * 4; ctx.save(); ctx.translate(x, FL - 8 + 0); ctx.rotate(-.05 + (i % 2) * .1); envelope(ctx, 0, bob * 0, 1.15, { label: s }); ctx.restore();
      for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(x + sd * 50, FL - 10); ctx.lineTo(x + sd * 56, FL + 34); ctx.lineTo(x + sd * 84, FL + 34); ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = C.ink; ctx.stroke(); } });   // ножки
    if (drop) { const k = clamp(drop.u ?? 1), x = lerp(1700, x0 + labels.length * step, E.inOutCubic(clamp((k - .5) * 2))), y = lerp(-240, FL - 8, E.outCubic(clamp(k * 2))); ctx.save(); ctx.translate(x, y); ctx.rotate(lerp(.5, .04, clamp(k * 2))); envelope(ctx, 0, 0, 1.15, { label: drop.label, air: k < .5 }); ctx.restore();
      if (k >= .5) for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(x + sd * 50, FL - 10); ctx.lineTo(x + sd * 56, FL + 34); ctx.lineTo(x + sd * 84, FL + 34); ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = C.ink; ctx.stroke(); } }
    tx(ctx, title, 1860, 120, `bold 50px ${F}`, 'rgba(255,198,110,.85)', 'right'); });
}

// ---------- кнопка play и счёт ----------
export function playButton(ctx, t, o = {}) {
  const { press = 0, bill = 0, label = 'EVERY PLAY COSTS', plus = '+$' } = o, p = Math.sin(clamp(press) * Math.PI), bx = 620, by = 540;
  inRect(ctx, o, () => { bgGrad(ctx, '#3a2c34', '#1e1620');
    ctx.fillStyle = 'rgba(0,0,0,.4)'; ctx.beginPath(); ctx.roundRect(bx - 300, by - 190 + 26, 600, 420, 70); ctx.fill(); rr(ctx, bx - 300, by - 190 + 40, 600, 380, 70, '#a8742a', C.ink, 8); rr(ctx, bx - 300, by - 190 + p * 30, 600, 380, 70, C.amber, C.ink, 8);   // своя кнопка: янтарная, тёмный треугольник (не красная плашка с белым)
    ctx.fillStyle = 'rgba(255,255,255,.3)'; ctx.beginPath(); ctx.roundRect(bx - 270, by - 164 + p * 30, 540, 60, 40); ctx.fill(); ctx.beginPath(); ctx.moveTo(bx - 70, by - 100 + p * 30); ctx.lineTo(bx - 70, by + 100 + p * 30); ctx.lineTo(bx + 110, by + p * 30); ctx.closePath(); ctx.fillStyle = '#3a2228'; ctx.fill(); ctx.lineWidth = 7; ctx.lineJoin = 'round'; ctx.strokeStyle = C.ink; ctx.stroke();
    // палец: кисть-варежка стикмена сверху справа, кончик на кнопке
    const fx = bx + 150, fy = by - 40 + p * 30 - (1 - p) * 110; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(fx + 430, fy - 560); ctx.lineTo(fx + 150, fy - 190); ctx.lineWidth = 60; ctx.strokeStyle = C.ink; ctx.stroke(); ctx.lineWidth = 46; ctx.strokeStyle = '#62708a'; ctx.stroke();
    rr(ctx, fx + 40, fy - 250, 170, 150, 60, '#f7f4ef', C.ink, 7); ctx.beginPath(); ctx.moveTo(fx + 80, fy - 130); ctx.lineTo(fx, fy); ctx.lineWidth = 58; ctx.strokeStyle = C.ink; ctx.stroke(); ctx.lineWidth = 44; ctx.strokeStyle = '#f7f4ef'; ctx.stroke();
    // счёт: шкала растёт, «+$» всплывает на нажатии
    bevel(ctx, 1150, 250, 620, 580, { fill: C.panel, b: 4 }); tx(ctx, label, 1460, 322, `bold ${fit(ctx, label, `bold %px ${F}`, 40, 560)}px ${F}`, INK, 'center'); bevel(ctx, 1190, 350, 540, 440, { fill: C.dark, inset: true });
    const bh = 400 * clamp(bill); ctx.fillStyle = '#ff8a6a'; ctx.fillRect(1230, 770 - bh, 180, bh); ctx.fillStyle = 'rgba(255,255,255,.2)'; ctx.fillRect(1230, 770 - bh, 40, bh); for (let i = 1; i < 8; i++) { ctx.fillStyle = 'rgba(255,198,110,.25)'; ctx.fillRect(1220, 770 - i * 50, 200, 3); }
    tx(ctx, 'BILL', 1320, Math.max(410, 770 - bh - 18), `bold 40px ${F}`, '#ff8a6a', 'center');
    if (press > 0) { const k = clamp(press); ctx.globalAlpha = clamp(k * 4) * clamp((1 - k) * 3 + .5); tx(ctx, plus, 1570, 640 - k * 120, `bold 150px ${F}`, C.amber, 'center'); ctx.globalAlpha = 1; } else tx(ctx, plus, 1570, 640, `bold 150px ${F}`, 'rgba(255,198,110,.3)', 'center'); });
}

// ---------- комментарии под видео ----------
const elephantAv = (c, x, y, s) => { c.save(); c.translate(x, y); c.scale(s, s); c.lineJoin = 'round'; c.lineCap = 'round'; rr(c, -50, -50, 100, 100, 12, '#e8c890', C.ink, 5); c.save(); c.beginPath(); c.roundRect(-48, -48, 96, 96, 10); c.clip();
  for (const sd of [-1, 1]) { c.beginPath(); c.ellipse(sd * 34, -4, 22, 30, 0, 0, TAU); c.fillStyle = '#7e7e84'; c.fill(); c.lineWidth = 4; c.strokeStyle = C.ink; c.stroke(); } c.beginPath(); c.ellipse(0, 0, 30, 32, 0, 0, TAU); c.fillStyle = '#9a9aa0'; c.fill(); c.stroke();
  c.beginPath(); c.moveTo(0, 14); c.quadraticCurveTo(-4, 44, 18, 46); c.lineWidth = 17; c.strokeStyle = C.ink; c.stroke(); c.lineWidth = 10; c.strokeStyle = '#9a9aa0'; c.stroke(); c.fillStyle = C.ink; for (const sd of [-1, 1]) { c.beginPath(); c.arc(sd * 12, -8, 4, 0, TAU); c.fill(); } c.restore(); c.restore(); };
export function commentsList(ctx, t, o = {}) {
  const { hi = 1, avatarK = 1, scroll = 0, top = 'the zoo', users = ['skater_dan', 'mia84', 'lena_k', 'pizzaguy', 'bob2005'], title = 'Comments' } = o;
  inRect(ctx, o, () => { ctx.fillStyle = C.page; ctx.fillRect(0, 0, W, H); ctx.save(); ctx.translate(0, -scroll); bevel(ctx, 160, 40, 1600, 1400, { fill: C.cream, b: 4 }); tx(ctx, title, 210, 124, `bold 54px ${F}`, INK); ctx.fillStyle = C.line; ctx.fillRect(200, 150, 1520, 4);
    const h = clamp(hi); ctx.fillStyle = `rgba(255,198,110,${.55 * h})`; ctx.fillRect(190, 176, 1540, 250); if (h > 0) { ctx.globalAlpha = h; ctx.lineWidth = 6; ctx.strokeStyle = C.red; ctx.strokeRect(190, 176, 1540, 250); rr(ctx, 1370, 196, 330, 56, 8, C.red, null); tx(ctx, 'TOP COMMENT', 1535, 236, `bold 32px ${F}`, '#fff0cc', 'center'); ctx.globalAlpha = 1; }
    rr(ctx, 220, 200, 130, 130, 14, '#b8ad94', C.ink, 5); if (avatarK > 0) { const p = 1 + .5 * (1 - E.outCubic(clamp(avatarK))); ctx.globalAlpha = clamp(avatarK * 3); elephantAv(ctx, 285, 265, 1.3 * p); ctx.globalAlpha = 1; }
    tx(ctx, top, 380, 248, `bold 44px ${F}`, C.blue); bars(ctx, 380, 284, 2, 1150, 'rgba(60,44,30,.5)', 20, 46); heart(ctx, 400, 388, .5, C.red); ctx.fillStyle = 'rgba(60,44,30,.5)'; ctx.fillRect(436, 378, 200, 18);
    users.forEach((s, i) => { const y = 460 + i * 190; ctx.fillStyle = 'rgba(0,0,0,.12)'; ctx.fillRect(200, y - 12, 1520, 3); rr(ctx, 230, y + 14, 110, 110, 12, ['#d8a8b0', '#9cc4dc', '#a8c08a', '#e0b860', '#b8a0d8'][i % 5], C.ink, 5); ctx.beginPath(); ctx.arc(285, y + 56, 24, 0, TAU); ctx.fillStyle = '#f6f1e8'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = C.ink; ctx.stroke();
      tx(ctx, s, 380, y + 56, `bold 38px ${F}`, C.blue); bars(ctx, 380, y + 84, 2, 900 - i * 90, 'rgba(60,44,30,.36)', 18, 40); });
    ctx.restore(); });
}

// ---------- столбик цены: закрашена 1/5 ----------
export function priceBar(ctx, t, o = {}) {
  const { parts = 5, filled = 1, k = 1, x = 1280, y = 150, w = 260, h = 780, label = 'THE PRICE' } = o, d = E.outCubic(clamp(k));
  inRect(ctx, o, () => { ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(x + 12, y + 14, w, h); rr(ctx, x, y, w, h, 10, '#3a2c34', C.ink, 7);
    for (let i = 0; i < parts; i++) { const ph = h / parts, yy = y + h - (i + 1) * ph, on = i < filled; ctx.fillStyle = on ? C.amber : `rgba(255,198,110,${.14 * d})`; ctx.fillRect(x + 8, yy + 6, w - 16, ph - 12); if (on) { ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.fillRect(x + 18, yy + 14, 30, ph - 28); }
      if (i && d > 0) { ctx.globalAlpha = d; ctx.fillStyle = C.ink; ctx.fillRect(x, yy + ph - 3, w, 6); ctx.globalAlpha = 1; } }
    if (d > .5) { ctx.globalAlpha = clamp((d - .5) * 4); tx(ctx, `${filled}/${parts}`, x + w + 40, y + h - h / parts / 2 + 30, `bold 96px ${F}`, C.amber); ctx.globalAlpha = 1; }
    if (label) tx(ctx, label, x + w / 2, y - 26, `bold 40px ${F}`, '#f4ead2', 'center'); });
}

// ---------- экран кода плеера ----------
const CODE = ['<html>', ' <body>', '  <div id="page">', '   <object width="425" height="350">', '    <embed src="player.swf"', '      type="application/x-shockwave-flash">', '    </embed>', '   </object>', '  </div>', ' </body>', '</html>'];
export function codeScreen(ctx, t, o = {}) {
  const { sel = 1, fly = 0 } = o, y0 = 170, lh = 76, a = 3, b = 7, k = E.inOutCubic(clamp(fly));
  inRect(ctx, o, () => { ctx.fillStyle = '#141016'; ctx.fillRect(0, 0, W, H); bevel(ctx, 0, 0, W, 64, { fill: '#857b69', hi: '#a59a85', lo: '#4e463a' }); tx(ctx, 'player.html — source', 28, 43, `bold 28px ${F}`, INK);
    const line = (s, i, dx = 0, dy = 0, al = 1, num = true) => { ctx.globalAlpha = al; if (num) tx(ctx, String(i + 1).padStart(2, ' '), 60 + dx, y0 + i * lh + dy, `bold 40px ${MONO}`, '#5a6a6a'); tx(ctx, s, 160 + dx, y0 + i * lh + dy, `bold 44px ${MONO}`, i >= a && i <= b ? '#ffc66e' : '#a8ecec'); ctx.globalAlpha = 1; };
    CODE.forEach((s, i) => { if (i < a || i > b) line(s, i); else if (k > 0) line(s, i, 0, 0, .18); });
    const sw = 1280 * clamp(sel), dx = k * 900, dy = -k * 60; ctx.save(); ctx.translate(dx, dy); ctx.translate(800, y0 + (a + 2) * lh); ctx.rotate(k * .12); ctx.translate(-800, -(y0 + (a + 2) * lh));
    if (k > 0) { ctx.fillStyle = 'rgba(0,0,0,.4)'; ctx.fillRect(152, y0 + a * lh - 46, 1280, (b - a + 1) * lh + 10); ctx.fillStyle = '#2a2430'; ctx.fillRect(140, y0 + a * lh - 58, 1280, (b - a + 1) * lh + 10); ctx.lineWidth = 5; ctx.strokeStyle = '#ffc66e'; ctx.strokeRect(140, y0 + a * lh - 58, 1280, (b - a + 1) * lh + 10); }
    ctx.fillStyle = 'rgba(255,198,110,.22)'; ctx.fillRect(140, y0 + a * lh - 58, sw, (b - a + 1) * lh + 10); for (let i = a; i <= b; i++) line(CODE[i], i, 0, 0, 1, k === 0); ctx.restore();
    if (sel > 0 && k === 0) arrowCur(ctx, 140 + sw, y0 + b * lh + 10, 1.6);
    ctx.fillStyle = 'rgba(0,0,0,.16)'; for (let y = 64; y < H; y += 6) ctx.fillRect(0, y, W, 2); });
}

// ---------- страница сайта 2005 вокруг плеера ----------
export function sitePage(ctx, t, o = {}) {
  const { site = 'ClipBox', hi = 0, crack = 0, off = 0, url = 'http://www.clipbox.example/' } = o, V = { x: 150, y: 290, w: 1050, h: 590 };
  inRect(ctx, o, () => { bevel(ctx, 0, 0, W, H, { fill: C.panel, b: 5 }); windowBar(ctx, 0, 0, W, site + ' — Web Browser');
    for (const [i, s] of ['←', '→', '↻'].entries()) { bevel(ctx, 20 + i * 70, 78, 60, 60, { fill: C.panelHi }); tx(ctx, s, 50 + i * 70, 122, `bold 34px ${F}`, INK, 'center'); } bevel(ctx, 250, 78, 1640, 60, { fill: '#fbf6ea', inset: true }); tx(ctx, url, 270, 121, `30px ${F}`, C.dim);
    ctx.fillStyle = C.cream; ctx.fillRect(12, 152, W - 24, H - 164);
    ctx.fillStyle = `rgba(255,198,110,${.6 * clamp(hi)})`; ctx.fillRect(12, 152, W - 24, 112); rr(ctx, 60, 172, 84, 70, 12, C.red, C.redDk, 3); ctx.beginPath(); ctx.moveTo(90, 188); ctx.lineTo(90, 226); ctx.lineTo(122, 207); ctx.closePath(); ctx.fillStyle = '#fff'; ctx.fill();
    tx(ctx, site, 164, 230, `bold 60px ${F}`, INK); let x0 = 760; for (const [i, s] of ['Home', 'Videos', 'Upload', 'My Account'].entries()) { bevel(ctx, x0, 180, 230, 56, { fill: i ? C.panel : C.panelHi }); tx(ctx, s, x0 + 115, 219, `bold 28px ${F}`, i ? C.blue : INK, 'center'); x0 += 244; } ctx.fillStyle = C.line; ctx.fillRect(12, 264, W - 24, 4);
    bevel(ctx, V.x - 10, V.y - 10, V.w + 20, V.h + 90, { fill: C.panel }); ctx.fillStyle = '#0c0a0a'; ctx.fillRect(V.x, V.y, V.w, V.h); if (o.video) { ctx.save(); ctx.beginPath(); ctx.rect(V.x, V.y, V.w, V.h); ctx.clip(); ctx.translate(V.x, V.y); o.video(ctx, V.w, V.h); ctx.restore(); }
    rr(ctx, V.x + 8, V.y + V.h + 14, 60, 50, 6, C.red, null); ctx.beginPath(); ctx.moveTo(V.x + 28, V.y + V.h + 26); ctx.lineTo(V.x + 28, V.y + V.h + 52); ctx.lineTo(V.x + 52, V.y + V.h + 39); ctx.closePath(); ctx.fillStyle = '#fff'; ctx.fill(); ctx.fillStyle = '#857b69'; ctx.fillRect(V.x + 90, V.y + V.h + 30, V.w - 240, 16); ctx.fillStyle = C.red; ctx.fillRect(V.x + 90, V.y + V.h + 30, (V.w - 240) * .3, 16); tx(ctx, '0:19', V.x + V.w - 14, V.y + V.h + 52, `bold 32px ${F}`, INK, 'right');
    tx(ctx, 'Me at the zoo', V.x, V.y + V.h + 140, `bold 46px ${F}`, INK); bars(ctx, V.x, V.y + V.h + 166, 1, 520, 'rgba(60,44,30,.35)', 16);
    tx(ctx, 'Related videos', 1280, 330, `bold 36px ${F}`, INK); for (let i = 0; i < 4; i++) { const y = 360 + i * 168; ctx.drawImage(thumbCv(i + 2), 1280, y, 250, 141); ctx.lineWidth = 3; ctx.strokeStyle = C.ink; ctx.strokeRect(1280, y, 250, 141); bars(ctx, 1550, y + 24, 3, 300, 'rgba(60,44,30,.35)', 14, 34); }
    if (hi > 0) arrowCur(ctx, 430 + hi * 60, 236, 1.7);
    if (crack > 0) { const pts = [[1020, 152], [960, 330], [1060, 470], [930, 640], [1010, 800], [900, 940], [960, 1080]], n = Math.max(2, Math.ceil(clamp(crack) * pts.length)); for (const [w, col] of [[16, 'rgba(255,255,255,.75)'], [7, C.ink]]) { ctx.beginPath(); pts.slice(0, n).forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.lineWidth = w; ctx.lineJoin = 'miter'; ctx.strokeStyle = col; ctx.stroke(); }
      for (const [i, d] of [[1, [-150, 60]], [2, [170, 40]], [3, [-190, 30]], [4, [160, 80]]]) if (i < n) { ctx.beginPath(); ctx.moveTo(pts[i][0], pts[i][1]); ctx.lineTo(pts[i][0] + d[0], pts[i][1] + d[1]); ctx.lineWidth = 5; ctx.strokeStyle = C.ink; ctx.stroke(); } }
    if (off > 0) { ctx.fillStyle = `rgba(12,8,8,${clamp(off)})`; ctx.fillRect(0, 0, W, H); } });
}

// ---------- календарь-листки ----------
export function calendarLeaves(ctx, t, o = {}) {
  const { leaves = [{ text: '20 MONTHS', at: 0 }], big = true, head = '' } = o, cx = 960, cy = 560, w = big ? 760 : 520, h = big ? 620 : 430;
  inRect(ctx, o, () => { if (o.bg !== false) bgGrad(ctx); ctx.save(); ctx.translate(cx, cy);
    const leaf = (text, k, i) => { const fall = E.outCubic(clamp(k)), y = lerp(-900, -i * 5, fall), rot = lerp(((i * 37) % 7 - 3) * .16, ((i * 53) % 5 - 2) * .012, fall); ctx.save(); ctx.translate(lerp(((i * 97) % 500) - 250, 0, fall), y); ctx.rotate(rot);
      ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.fillRect(-w / 2 + 10, -h / 2 + 12, w, h); ctx.fillStyle = '#fbf6ea'; ctx.fillRect(-w / 2, -h / 2, w, h); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.strokeRect(-w / 2, -h / 2, w, h); ctx.fillStyle = C.red; ctx.fillRect(-w / 2 + 3, -h / 2 + 3, w - 6, h * .2);
      for (const sd of [-1, 1]) { ctx.beginPath(); ctx.arc(sd * w * .3, -h / 2 + 6, 16, 0, TAU); ctx.fillStyle = '#3a342e'; ctx.fill(); } if (head) tx(ctx, head, 0, -h / 2 + h * .145, `bold ${Math.round(h * .1)}px ${F}`, '#fff0cc', 'center');
      const parts = String(text).split(' '), two = parts.length > 1 && String(text).length > 6, l1 = two ? parts[0] : text, l2 = two ? parts.slice(1).join(' ') : '', f1 = fit(ctx, l1, `bold %px ${F}`, two ? h * .46 : h * .36, w - 80);
      tx(ctx, l1, 0, two ? h * .12 : h * .22, `bold ${f1}px ${F}`, INK, 'center'); if (l2) tx(ctx, l2, 0, h * .36, `bold ${fit(ctx, l2, `bold %px ${F}`, h * .2, w - 80)}px ${F}`, C.red, 'center'); ctx.restore(); };
    for (let i = 0; i < 5; i++) { ctx.fillStyle = i % 2 ? '#e6dcc6' : '#d8ceb8'; ctx.fillRect(-w / 2 + (5 - i) * 4, -h / 2 + (5 - i) * 5, w, h); }
    leaves.forEach((L, i) => { const k = (t - (L.at ?? 0)) / .35; if (k > 0) leaf(L.text, k, i); }); ctx.restore(); });
}

// ---------- сцена розыгрыша ----------
export const STAGE_FLOOR = 880;
export function giveawayStage(ctx, t, o = {}) {
  const { banner = 'GIVEAWAY: HUSBANDS', bannerK = 1 } = o;
  inRect(ctx, o, () => { const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#3a2030'); g.addColorStop(1, '#6a3a40'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    for (const [x, a] of [[420, .18], [960, 0], [1500, -.18]]) { ctx.save(); ctx.translate(x, -40); ctx.rotate(a); const sg = ctx.createLinearGradient(0, 0, 0, 1000); sg.addColorStop(0, 'rgba(255,224,160,.34)'); sg.addColorStop(1, 'rgba(255,224,160,0)'); ctx.fillStyle = sg; ctx.beginPath(); ctx.moveTo(-40, 0); ctx.lineTo(40, 0); ctx.lineTo(300, 1000); ctx.lineTo(-300, 1000); ctx.closePath(); ctx.fill(); ctx.restore(); }
    for (const sd of [0, 1]) { ctx.save(); if (sd) { ctx.translate(W, 0); ctx.scale(-1, 1); } ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(330, 0); ctx.quadraticCurveTo(300, 420, 170, 640); ctx.quadraticCurveTo(120, 760, 150, STAGE_FLOOR + 10); ctx.lineTo(0, STAGE_FLOOR + 10); ctx.closePath(); ctx.fillStyle = C.red; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = C.ink; ctx.stroke();
      for (const x of [70, 150, 230]) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.quadraticCurveTo(x - 10, 420, x * .55, STAGE_FLOOR); ctx.lineWidth = 6; ctx.strokeStyle = 'rgba(60,10,6,.45)'; ctx.stroke(); } ctx.restore(); }
    ctx.fillStyle = C.redDk; ctx.fillRect(0, 0, W, 90); for (let x = 0; x < W; x += 120) { ctx.beginPath(); ctx.moveTo(x, 90); ctx.quadraticCurveTo(x + 60, 170, x + 120, 90); ctx.fillStyle = C.red; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke(); }
    ctx.fillStyle = '#8a5a34'; ctx.fillRect(0, STAGE_FLOOR, W, H - STAGE_FLOOR); ctx.fillStyle = '#b07a48'; ctx.fillRect(0, STAGE_FLOOR, W, 30); ctx.fillStyle = C.ink; ctx.fillRect(0, STAGE_FLOOR - 3, W, 6); for (let x = 60; x < W; x += 150) { ctx.beginPath(); ctx.arc(x, H - 60, 22, 0, TAU); ctx.fillStyle = '#ffe6a8'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = C.ink; ctx.stroke(); }
    const p = 1 + .3 * (1 - E.outCubic(clamp(bannerK))); ctx.save(); ctx.translate(W / 2, 250); ctx.scale(p, p); ctx.globalAlpha = clamp(bannerK * 3); for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sd * 540, -70); ctx.lineTo(sd * 560, -230); ctx.lineWidth = 7; ctx.strokeStyle = C.ink; ctx.stroke(); }
    rr(ctx, -620, -80, 1240, 170, 18, C.amber, C.ink, 8); ctx.fillStyle = 'rgba(255,255,255,.3)'; ctx.fillRect(-600, -66, 1200, 20); tx(ctx, banner, 0, 44, `bold ${fit(ctx, banner, `bold %px ${F}`, 96, 1160)}px ${F}`, '#2a1408', 'center'); ctx.restore(); });
}

// ---------- ролик-самолёт на экране ----------
export function planeClip(ctx, t, o = {}) {
  const { u = .5, land = false } = o, k = clamp(u), x = land ? lerp(-200, 1300, k) : lerp(300, 2100, k * k), y = land ? lerp(260, 800, E.outCubic(k)) : lerp(800, 240, k * k), rot = land ? lerp(.16, 0, k) : -lerp(0, .28, clamp(k * 2));
  inRect(ctx, o, () => { const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#9cc4dc'); g.addColorStop(1, '#f0d8b0'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); for (const [cx, cy, s] of [[380, 240, 1], [1300, 160, 1.3], [1700, 380, .8]]) { ctx.fillStyle = 'rgba(255,255,255,.75)'; for (const [dx, r] of [[-70, 50], [0, 70], [80, 54]]) { ctx.beginPath(); ctx.arc(cx + dx * s, cy, r * s, 0, TAU); ctx.fill(); } }
    ctx.fillStyle = '#6a6460'; ctx.fillRect(0, 860, W, 220); ctx.fillStyle = C.ink; ctx.fillRect(0, 857, W, 6); ctx.fillStyle = '#e8e2d0'; for (let i = 0; i < 9; i++) ctx.fillRect(60 + i * 220, 950, 130, 16);
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(3.2, 3.2); ctx.lineJoin = 'round'; ctx.strokeStyle = C.ink; ctx.lineWidth = 4; ctx.fillStyle = '#f1ede4';
    ctx.beginPath(); ctx.moveTo(-70, -6); ctx.lineTo(-96, -44); ctx.lineTo(-74, -44); ctx.lineTo(-46, -8); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-84, 0); ctx.quadraticCurveTo(-80, -14, -40, -14); ctx.lineTo(50, -14); ctx.quadraticCurveTo(92, -12, 96, 2); ctx.quadraticCurveTo(80, 14, 40, 14); ctx.lineTo(-60, 14); ctx.quadraticCurveTo(-82, 10, -84, 0); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#c8c0b0'; ctx.beginPath(); ctx.moveTo(-10, 4); ctx.lineTo(-44, 44); ctx.lineTo(-22, 44); ctx.lineTo(26, 6); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#5a6a7a'; for (let i = 0; i < 6; i++) ctx.fillRect(-30 + i * 14, -8, 7, 6); ctx.fillRect(70, -8, 14, 7); ctx.restore();
    ctx.fillStyle = 'rgba(0,0,0,.72)'; ctx.fillRect(W - 250, H - 110, 250, 110); tx(ctx, land ? '0:09' : '0:12', W - 30, H - 34, `bold 70px ${F}`, '#fff', 'right'); });
}

// ---------- карточка-воспоминание NEVER RICH ----------
export function fortuneCard(ctx, t, o = {}) {
  const { text = 'NEVER RICH', textK = 1, crossed = 0, pin = 1, fall = 0, board = true } = o, f = E.inCubic(clamp(fall));
  inRect(ctx, o, () => { if (board) { ctx.fillStyle = '#a8703c'; ctx.fillRect(0, 0, W, H); for (let i = 0; i < 500; i++) { ctx.fillStyle = i % 2 ? 'rgba(90,50,20,.2)' : 'rgba(230,180,120,.18)'; ctx.fillRect((i * 397) % W, (i * 263) % H, 9, 5); } ctx.lineWidth = 40; ctx.strokeStyle = '#6a3e1e'; ctx.strokeRect(20, 20, W - 40, H - 40); }
    ctx.save(); ctx.translate(960, 540 + f * 900); ctx.rotate(-.04 + f * .5); ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.fillRect(-496, -386, 1020, 800); ctx.fillStyle = '#f4ead2'; ctx.fillRect(-510, -400, 1020, 800); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.strokeRect(-510, -400, 1020, 800);
    ctx.fillStyle = '#5a4a6a'; ctx.fillRect(-470, -360, 940, 530); if (o.photo) { ctx.save(); ctx.beginPath(); ctx.rect(-470, -360, 940, 530); ctx.clip(); ctx.translate(-470, -360); o.photo(ctx, 940, 530); ctx.restore(); } ctx.lineWidth = 5; ctx.strokeRect(-470, -360, 940, 530);
    if (textK > 0) { ctx.globalAlpha = clamp(textK * 3); const fs = fit(ctx, text, `bold %px ${F}`, 130, 900); tx(ctx, text, 0, 330, `bold ${fs}px ${F}`, C.red, 'center'); const tw = ctx.measureText(text).width; ctx.globalAlpha = 1;
      if (crossed > 0) { ctx.beginPath(); ctx.moveTo(-tw / 2 - 30, 290); ctx.lineTo(-tw / 2 - 30 + (tw + 60) * clamp(crossed), 280); ctx.lineWidth = 26; ctx.lineCap = 'round'; ctx.strokeStyle = C.ink; ctx.stroke(); ctx.lineWidth = 15; ctx.strokeStyle = '#3f7a5a'; ctx.stroke(); } }
    if (pin > 0 && f === 0) { const p = 1 + 1.2 * (1 - E.outCubic(clamp(pin))); ctx.save(); ctx.translate(0, -400); ctx.scale(p, p); ctx.globalAlpha = clamp(pin * 3); ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.beginPath(); ctx.ellipse(10, 14, 34, 18, 0, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.arc(0, 0, 34, 0, TAU); ctx.fillStyle = C.red; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke(); ctx.beginPath(); ctx.arc(-10, -10, 10, 0, TAU); ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.fill(); ctx.restore(); }
    ctx.restore(); });
}
