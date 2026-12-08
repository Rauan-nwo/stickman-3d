// L006 film/screens_L6.js — экраны и шаблоны кодом (доделка перед постановкой, 2026-11-30). Язык тот же, что у рамки плеера
// engine/src/templates/ytplayer.js: Verdana, кнопки с пиксельной фаской, приглушённая тёплая палитра «Garage 2005». Реальных логотипов и названий
// сайтов нет: площадка — текстом (site, по умолчанию ClipBox), знак — сердечко/треугольник на плашке. Всё — чистые функции t, мерцаний нет.
// Каждая функция рисует кадр 1920×1080; o.rect = { x, y, w, h } — вписать в прямоугольник (экран монитора в сцене, окно видео плеера).
//   accent(ctx, t, o)        [АКЦЕНТ …] — цифра/слово крупно на 1–2 с: o { text, label, sub, t0, dur 1.6, tone 'amber' | 'dark' | 'red' }
//   yearCounter(ctx, t, o)   [СЧЁТЧИК год …] — табло-одометр года (бит 2): o { keys: [[t, год], …] | value, label 'YEAR', big, x, y, k }
//   yearValue(t, keys)       строка года для counter рамки плеера: ytPlayer({ counter: { label: 'Year', value: t => yearValue(t, keys) } })
//   datingPage(ctx, t, o)    бит 4 — сайт знакомств: o { state: 'empty' | 'planes' | 'full', site, slogan, views }
//   serverLog(ctx, t, o)     бит 4 — экран лога сервера: строки появляются по одной (o.t0, o.step), итог «0 visits»
//   chatWindow(ctx, t, o)    бит 9 — окно мессенджера Чена: o { me, buddy, msgs: [{ from, text, at }], typing }
//   embedPage(ctx, t, o)     бит 7 — чужой блог со «вклеенным» плеером: o { seed 0..5, site, plays }
//   embedSpread(ctx, t, o)   бит 7 — размножение таких страниц: o { u 0..1 } — одна страница -> десять -> сто (счётчик страниц)
// Остальные шаблоны шотлиста (список N/6, карта улицы, сплит, плитки, объявление, круг долей, график, квитанция, письма, адресные строки и др.) — screens_L6x.js.
import { clamp, lerp, E } from 'engine';

const F = "Verdana, Tahoma, 'Segoe UI', Arial, sans-serif", MONO = "'Courier New', Courier, monospace", TAU = Math.PI * 2, INK = '#241e1a';
const W = 1920, H = 1080;
const tx = (c, s, x, y, font, col, align = 'left') => { c.font = font; c.textAlign = align; c.textBaseline = 'alphabetic'; c.fillStyle = col; c.fillText(s, x, y); };
function bevel(c, x, y, w, h, { fill = '#a59a85', hi = '#c9bfaa', lo = '#6c6354', line = '#4e463a', b = 3, inset = false } = {}) {
  c.fillStyle = fill; c.fillRect(x, y, w, h); c.fillStyle = inset ? lo : hi; c.fillRect(x, y, w, b); c.fillRect(x, y, b, h);
  c.fillStyle = inset ? hi : lo; c.fillRect(x, y + h - b, w, b); c.fillRect(x + w - b, y, b, h); c.strokeStyle = line; c.lineWidth = 1.5; c.strokeRect(x - .75, y - .75, w + 1.5, h + 1.5); }
const fit = (c, s, font, size, maxW) => { c.font = font.replace('%', size); const w = c.measureText(s).width; return w > maxW ? Math.floor(size * maxW / w) : size; };
const inRect = (c, o, fn) => { c.save(); if (o && o.rect) { const r = o.rect; c.beginPath(); c.rect(r.x, r.y, r.w, r.h); c.clip(); c.translate(r.x, r.y); c.scale(r.w / W, r.h / H); } fn(); c.restore(); };
const heart = (c, x, y, s, col) => { c.save(); c.translate(x, y); c.scale(s, s); c.beginPath(); c.moveTo(0, 30); c.bezierCurveTo(-52, -6, -30, -46, 0, -20); c.bezierCurveTo(30, -46, 52, -6, 0, 30); c.closePath(); c.fillStyle = col; c.fill(); c.restore(); };
const cache = new Map(), cached = (key, w, h, paint) => { if (!cache.has(key)) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; paint(cv.getContext('2d'), w, h); cache.set(key, cv); } return cache.get(key); };

export const UI = { F, MONO, INK, W, H, TAU, tx, bevel, fit, inRect, heart, cached };   // общие примитивы для screens_L6x.js
// ---------- акцент: цифра/слово крупно ----------
const TONES = { amber: { a: '#e9b25e', b: '#b9662e', ink: '#2a1408', sub: '#5a2c12', bar: '#a8341c' }, dark: { a: '#4a2c20', b: '#1e1210', ink: '#ffc66e', sub: '#d8a868', bar: '#c4472d' }, red: { a: '#c4553a', b: '#6e2014', ink: '#fff0cc', sub: '#f4c890', bar: '#2a1408' } };
export function accent(ctx, t, o = {}) {
  const { text = '', label = '', sub = '', t0 = 0, dur = 1.6, tone = 'amber' } = o, u = t - t0; if (u < 0 || u > dur) return false;
  const T = TONES[tone] || TONES.amber, a = clamp(u / .12) * clamp((dur - u) / .18), pop = 1 + .16 * (1 - E.outCubic(clamp(u / .22))) + .012 * clamp(u / dur);
  inRect(ctx, o, () => { ctx.globalAlpha = a;
    const g = ctx.createRadialGradient(W / 2, H * .46, 80, W / 2, H / 2, 1150); g.addColorStop(0, T.a); g.addColorStop(1, T.b); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = 'rgba(40,16,6,.10)'; for (let y = 0; y < H; y += 6) ctx.fillRect(0, y, W, 2);                                   // строки, как у окна видео
    ctx.translate(W / 2, H / 2); ctx.scale(pop, pop);
    const fs = fit(ctx, text, `bold %px ${F}`, 300, 1640), cy = label ? 70 : 40;
    tx(ctx, text, 6, cy + fs * .34 + 7, `bold ${fs}px ${F}`, 'rgba(40,16,6,.28)', 'center'); tx(ctx, text, 0, cy + fs * .34, `bold ${fs}px ${F}`, T.ink, 'center');
    const bw = Math.min(1640, ctx.measureText(text).width), by = cy + fs * .34 + 46, k = E.outCubic(clamp((u - .1) / .5));
    ctx.fillStyle = 'rgba(40,16,6,.35)'; ctx.fillRect(-bw / 2, by, bw, 14); ctx.fillStyle = T.bar; ctx.fillRect(-bw / 2, by, bw * k, 14); ctx.fillStyle = 'rgba(255,255,255,.3)'; ctx.fillRect(-bw / 2, by, bw * k, 4);   // полоса прокрутки
    if (label) tx(ctx, label.toUpperCase(), 0, cy - fs * .46 - 30, `bold 46px ${F}`, T.sub, 'center');
    if (sub) tx(ctx, sub, 0, by + 86, `bold 50px ${F}`, T.sub, 'center'); });
  return true;
}

// ---------- счётчик «год» ----------
const yearAt = (t, keys) => { if (!keys || !keys.length) return 0; if (t <= keys[0][0]) return keys[0][1]; for (let i = 1; i < keys.length; i++) if (t < keys[i][0]) { const [t0, a] = keys[i - 1], [t1, b] = keys[i], d = Math.min(1.1, t1 - t0);
  return a + (b - a) * E.inOutCubic(clamp((t - (t1 - d)) / d)); } return keys[keys.length - 1][1]; };   // держит год, за ≤1.1 с до ключа прокручивает к следующему
export const yearValue = (t, keys) => String(Math.round(yearAt(t, keys)));
export function yearCounter(ctx, t, o = {}) {
  const v = o.value ?? yearAt(t, o.keys || [[0, 1999]]), big = !!o.big, k = o.k ?? (big ? 2.2 : 1), w = 388, h = 150, x = o.x ?? (big ? (W - w * k) / 2 : W - 60 - w), y = o.y ?? (big ? (H - h * k) / 2 : 104);
  inRect(ctx, o, () => { ctx.translate(x, y); ctx.scale(k, k);
    bevel(ctx, 0, 0, w, h, { fill: '#b3a892' }); tx(ctx, (o.label || 'Year').toUpperCase(), 20, 38, `bold 24px ${F}`, '#4c453a');
    ctx.fillStyle = '#b03c24'; ctx.fillRect(w - 62, 20, 42, 6); ctx.fillRect(w - 62, 30, 28, 6);
    bevel(ctx, 18, 52, w - 36, 80, { fill: '#221c1a', inset: true });
    // одометр: каждая цифра — барабан; младшая крутится плавно, старшие проворачиваются на последней десятой предыдущей
    const cw = (w - 36 - 16) / 4; ctx.save(); ctx.beginPath(); ctx.rect(22, 56, w - 44, 72); ctx.clip();
    for (let i = 0; i < 4; i++) { const p = Math.pow(10, 3 - i), d = Math.floor(v / p + 1e-9) % 10, roll = clamp((v % p) - (p - 1)), cx = 26 + cw * i + cw / 2, yy = 112;
      ctx.fillStyle = 'rgba(255,198,110,.07)'; ctx.fillRect(26 + cw * i + 3, 58, cw - 6, 68);
      tx(ctx, String(d), cx, yy + roll * 72, `bold 66px ${MONO}`, '#ffc66e', 'center'); tx(ctx, String((d + 1) % 10), cx, yy - 72 + roll * 72, `bold 66px ${MONO}`, '#ffc66e', 'center'); }
    ctx.restore(); const sg = ctx.createLinearGradient(0, 56, 0, 128); sg.addColorStop(0, 'rgba(20,14,12,.75)'); sg.addColorStop(.22, 'rgba(20,14,12,0)'); sg.addColorStop(.78, 'rgba(20,14,12,0)'); sg.addColorStop(1, 'rgba(20,14,12,.75)'); ctx.fillStyle = sg; ctx.fillRect(22, 56, w - 44, 72); });
}

// ---------- сайт знакомств (стилизация раннего плеера: розовая, сердечко; без реальных логотипов) ----------
const PINK = { page: '#d9a3ab', head: '#f0cdd2', panel: '#ecc4ca', panelHi: '#f6dcdf', line: '#a8707a', lineDark: '#6e3c48', ink: '#3a1a24', dim: '#7a4a56', link: '#8a2444', accent: '#c4384e', accentDark: '#84202e', btn: '#dcaab2', btnHi: '#f4d4d8', btnLo: '#a06a74', white: '#f8e8ea' };
const pb = (c, x, y, w, h, o = {}) => bevel(c, x, y, w, h, { fill: PINK.btn, hi: PINK.btnHi, lo: PINK.btnLo, line: PINK.lineDark, ...o });
const plane = (c, w, h, i) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, ['#9cc4dc', '#c8b4d0', '#e8c090'][i % 3]); g.addColorStop(1, ['#dcecf0', '#f0d0c0', '#f4dcb0'][i % 3]); c.fillStyle = g; c.fillRect(0, 0, w, h);
  c.fillStyle = '#6a6460'; c.fillRect(0, h * .82, w, h * .18); c.fillStyle = '#e8e2d0'; for (let k = 0; k < 4; k++) c.fillRect(w * (.08 + k * .26), h * .9, w * .12, 4);
  c.save(); c.translate(w * .5, h * (i % 2 ? .5 : .4)); c.rotate(i % 2 ? .16 : -.2); c.scale(w / 220, w / 220); c.lineJoin = 'round'; c.strokeStyle = '#1a1210'; c.lineWidth = 4; c.fillStyle = '#f1ede4';
  c.beginPath(); c.moveTo(-70, -6); c.lineTo(-96, -44); c.lineTo(-74, -44); c.lineTo(-46, -8); c.closePath(); c.fill(); c.stroke();                      // киль
  c.beginPath(); c.moveTo(-84, 0); c.quadraticCurveTo(-80, -14, -40, -14); c.lineTo(50, -14); c.quadraticCurveTo(92, -12, 96, 2); c.quadraticCurveTo(80, 14, 40, 14); c.lineTo(-60, 14); c.quadraticCurveTo(-82, 10, -84, 0); c.fill(); c.stroke();
  c.fillStyle = '#c8c0b0'; c.beginPath(); c.moveTo(-10, 4); c.lineTo(-44, 44); c.lineTo(-22, 44); c.lineTo(26, 6); c.closePath(); c.fill(); c.stroke();       // крыло
  c.fillStyle = '#5a6a7a'; for (let k = 0; k < 6; k++) c.fillRect(-30 + k * 14, -8, 7, 6); c.fillRect(70, -8, 14, 7); c.restore(); };
const cat = (c, w, h) => { c.fillStyle = '#c8a070'; c.fillRect(0, 0, w, h); c.fillStyle = '#9a6a44'; c.fillRect(0, h * .72, w, h * .28);
  c.save(); c.translate(w / 2, h * .56); c.scale(w / 230, w / 230); c.lineJoin = 'round'; c.strokeStyle = '#1a1210'; c.lineWidth = 5; c.fillStyle = '#6e6660';
  for (const sd of [-1, 1]) { c.beginPath(); c.moveTo(sd * 22, -44); c.lineTo(sd * 60, -84); c.lineTo(sd * 66, -28); c.closePath(); c.fill(); c.stroke(); }
  c.beginPath(); c.ellipse(0, 0, 70, 56, 0, 0, TAU); c.fill(); c.stroke(); c.fillStyle = '#e8d87a'; for (const sd of [-1, 1]) { c.beginPath(); c.ellipse(sd * 28, -8, 13, 15, 0, 0, TAU); c.fill(); c.stroke(); c.fillStyle = '#1a1210'; c.fillRect(sd * 28 - 2, -20, 4, 24); c.fillStyle = '#e8d87a'; }
  c.fillStyle = '#d89a8a'; c.beginPath(); c.moveTo(-8, 16); c.lineTo(8, 16); c.lineTo(0, 26); c.closePath(); c.fill(); c.stroke();
  c.lineWidth = 2.5; for (const sd of [-1, 1]) for (const dy of [-4, 8]) { c.beginPath(); c.moveTo(sd * 22, 24); c.lineTo(sd * 84, 24 + dy); c.stroke(); } c.restore(); };
const FACES = [['#f6dc98', '#e08a5c'], ['#2a1c14', '#7ab0aa'], ['#c0622a', '#8a5a78'], ['#34201a', '#e0b860'], ['#cfae6c', '#5068a0'], ['#1c161c', '#c06a6a'], ['#7a5c34', '#70784a'], ['#b8b5b0', '#9a4a34'], ['#5a3a2c', '#7e6ea6'], ['#e89a54', '#3f8a84'], ['#3a2c20', '#b88a34'], ['#8c6d36', '#62708a']];
const avatar = (c, w, h, i) => { const [hair, shirt] = FACES[i % FACES.length]; c.fillStyle = ['#e8c8b0', '#d8c0d0', '#c8d4c0', '#e8d8a8'][i % 4]; c.fillRect(0, 0, w, h);
  c.save(); c.translate(w / 2, h * .5); c.scale(w / 220, w / 220); c.lineJoin = 'round'; c.strokeStyle = '#1a1210'; c.lineWidth = 5;
  c.fillStyle = shirt; c.beginPath(); c.ellipse(0, 108, 74, 60, 0, 0, TAU); c.fill(); c.stroke(); c.fillStyle = '#f6f1e8'; c.beginPath(); c.arc(0, 0, 58, 0, TAU); c.fill(); c.stroke();
  c.fillStyle = hair; c.beginPath(); if (i % 3 === 0) { c.moveTo(-62, 50); c.quadraticCurveTo(-78, -70, 0, -72); c.quadraticCurveTo(78, -70, 62, 50); c.lineTo(46, 40); c.quadraticCurveTo(52, -34, 0, -40); c.quadraticCurveTo(-52, -34, -46, 40); }
  else if (i % 3 === 1) { c.moveTo(-58, -6); c.quadraticCurveTo(-64, -70, 0, -70); c.quadraticCurveTo(64, -70, 58, -6); c.quadraticCurveTo(30, -40, -58, -6); } else { c.moveTo(-60, 0); c.lineTo(-70, -40); c.lineTo(-44, -44); c.lineTo(-40, -78); c.lineTo(-8, -56); c.lineTo(16, -82); c.lineTo(34, -52); c.lineTo(66, -56); c.lineTo(60, 0); c.quadraticCurveTo(0, -44, -60, 0); }
  c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#1a1210'; for (const sd of [-1, 1]) { c.beginPath(); c.arc(sd * 20, 2, 5, 0, TAU); c.fill(); } c.lineWidth = 4; c.beginPath(); c.arc(0, 16, 18, .2 * Math.PI, .8 * Math.PI); c.stroke(); c.restore(); };
const NAMES = ['Amy, 24', 'Dan, 27', 'Rosa, 31', 'Mike, 22', 'Grandma Jo, 71', 'Lena, 26', 'Tom, 35', 'Walt, 68', 'Priya, 29', 'Ben, 23', 'Kate, 33', 'Sam, 25'];
const PLANES = ['747 takeoff', '747 landing', '747 takeoff 2', 'landing (windy)', '747 taxiing', 'takeoff again', 'my cat', '747, evening'];
export function datingPage(ctx, t, o = {}) {
  const { state = 'empty', site = 'ClipBox', slogan = 'Tune in, hook up' } = o, C = PINK, n = state === 'empty' ? 0 : state === 'planes' ? 8 : 12;
  inRect(ctx, o, () => {
    ctx.fillStyle = C.page; ctx.fillRect(0, 0, W, H); ctx.fillStyle = C.head; ctx.fillRect(0, 0, W, 96); ctx.fillStyle = C.line; ctx.fillRect(0, 96, W, 3);
    ctx.fillStyle = C.accent; ctx.beginPath(); ctx.roundRect(60, 22, 62, 52, 8); ctx.fill(); ctx.strokeStyle = C.accentDark; ctx.lineWidth = 3; ctx.stroke(); heart(ctx, 91, 50, .56, '#fff');
    tx(ctx, site, 136, 64, `bold 42px ${F}`, C.ink); ctx.font = `bold 42px ${F}`; const sw = ctx.measureText(site).width; tx(ctx, slogan, 136 + sw + 26, 62, `italic 26px ${F}`, C.link);
    let x0 = 1010; for (const [i, tb] of ['Browse', 'Upload', 'My Profile'].entries()) { pb(ctx, x0, 28, 180, 44, { fill: i === 0 ? C.panelHi : C.btn }); tx(ctx, tb, x0 + 90, 59, `${i === 0 ? 'bold ' : ''}24px ${F}`, i === 0 ? C.ink : C.link, 'center'); x0 += 192; }
    pb(ctx, 1612, 28, 248, 44, { fill: C.accent, hi: '#e06a7a', lo: C.accentDark }); tx(ctx, 'Sign up — free', 1736, 59, `bold 24px ${F}`, '#fff', 'center');
    // строка поиска пары
    pb(ctx, 60, 122, 1800, 64, { fill: C.panel }); let sx = 84; const sel = (lab, val, w) => { tx(ctx, lab, sx, 164, `26px ${F}`, C.ink); sx += ctx.measureText(lab).width + 12; pb(ctx, sx, 134, w, 40, { fill: C.white, inset: true }); tx(ctx, val, sx + 12, 163, `bold 24px ${F}`, C.ink);
      ctx.fillStyle = C.dim; ctx.beginPath(); ctx.moveTo(sx + w - 26, 148); ctx.lineTo(sx + w - 10, 148); ctx.lineTo(sx + w - 18, 160); ctx.closePath(); ctx.fill(); sx += w + 22; };
    sel('I am a', 'Guy', 130); sel('seeking', 'Anyone', 170); sel('between', '18', 90); sel('and', '99', 90); pb(ctx, sx + 10, 132, 150, 44); tx(ctx, 'Search', sx + 85, 163, `bold 24px ${F}`, C.ink, 'center');
    tx(ctx, state === 'empty' ? 'Videos: 0' : state === 'planes' ? 'Videos: 8' : 'Videos: 61,204', 1836, 164, `bold 26px ${F}`, C.dim, 'right');
    // сетка анкет 4×3
    const gx = 60, gy = 212, cw = 438, chh = 274, gap = 16;
    for (let i = 0; i < 12; i++) { const x = gx + (i % 4) * (cw + gap), y = gy + Math.floor(i / 4) * (chh + gap), has = i < n; pb(ctx, x, y, cw, chh, { fill: has ? C.panelHi : C.panel });
      const tw = 250, th = 188; ctx.save(); ctx.beginPath(); ctx.rect(x + 14, y + 14, tw, th); ctx.clip(); ctx.translate(x + 14, y + 14);
      if (!has) { ctx.fillStyle = '#cf9aa4'; ctx.fillRect(0, 0, tw, th); ctx.setLineDash([12, 10]); ctx.strokeStyle = C.line; ctx.lineWidth = 4; ctx.strokeRect(10, 10, tw - 20, th - 20); ctx.setLineDash([]); heart(ctx, tw / 2, th / 2 - 4, 1.2, 'rgba(255,255,255,.4)'); }
      else if (state === 'planes') (i === 6 ? cat : plane)(ctx, tw, th, i); else avatar(ctx, tw, th, i);
      ctx.restore(); ctx.strokeStyle = C.ink; ctx.lineWidth = 2.5; ctx.strokeRect(x + 14, y + 14, tw, th);
      if (has) { ctx.fillStyle = 'rgba(0,0,0,.72)'; ctx.fillRect(x + 14 + tw - 66, y + 14 + th - 30, 66, 30); tx(ctx, state === 'planes' ? ['0:12', '0:09', '0:14', '0:08', '0:21', '0:11', '0:07', '0:10'][i] : '0:' + (15 + i * 3), x + 14 + tw - 8, y + 14 + th - 7, `bold 20px ${F}`, '#fff', 'right'); }
      const rx = x + 14 + tw + 16;
      if (!has) { tx(ctx, 'No video', rx, y + 60, `bold 24px ${F}`, C.dim); tx(ctx, 'yet', rx, y + 90, `bold 24px ${F}`, C.dim); }
      else if (state === 'planes') { tx(ctx, 'from:', rx, y + 50, `22px ${F}`, C.dim); tx(ctx, i === 6 ? 'steve' : 'jawed', rx, y + 80, `bold 26px ${F}`, C.link); tx(ctx, 'seeking:', rx, y + 126, `22px ${F}`, C.dim); tx(ctx, i === 6 ? 'tuna' : 'a runway', rx, y + 156, `bold 24px ${F}`, C.ink); }
      else { heart(ctx, rx + 22, y + 58, .6, C.accent); tx(ctx, String(120 + (i * 137) % 860), rx + 52, y + 68, `bold 28px ${F}`, C.ink); tx(ctx, 'online', rx, y + 116, `bold 22px ${F}`, '#3f7a5a'); pb(ctx, rx, y + 140, 140, 44, { fill: C.accent, hi: '#e06a7a', lo: C.accentDark }); tx(ctx, 'Say hi', rx + 70, y + 170, `bold 22px ${F}`, '#fff', 'center'); }
      tx(ctx, !has ? 'Be the first to upload!' : state === 'planes' ? PLANES[i] : NAMES[i], x + 16, y + chh - 26, `bold 28px ${F}`, has ? C.ink : C.dim); }
  });
}

// ---------- лог сервера ----------
const LOG = [['$ tail -f /var/log/clipbox/daily.log', 0], ['[03:00:01] daily report ..................... start', 1], ['[03:00:02] new uploads today ................ 0', 1],
  ['[03:00:02] new sign-ups today ............... 0', 1], ['[03:00:03] visits from the team (3 known) ... 0', 1], ['[03:00:03] visits from anyone else .......... 0', 1], ['[03:00:04] daily report ..................... done', 1]];
export function serverLog(ctx, t, o = {}) {
  const { t0 = 0, step = .45, lines = LOG, total = '0 visits', label = 'TODAY' } = o;
  inRect(ctx, o, () => { ctx.fillStyle = '#141016'; ctx.fillRect(0, 0, W, H);
    const g = ctx.createRadialGradient(W / 2, H / 2, 200, W / 2, H / 2, 1200); g.addColorStop(0, 'rgba(120,236,236,.07)'); g.addColorStop(1, 'rgba(0,0,0,.35)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    bevel(ctx, 0, 0, W, 64, { fill: '#857b69', hi: '#a59a85', lo: '#4e463a' }); tx(ctx, 'server-01 — terminal', 28, 43, `bold 28px ${F}`, INK);
    lines.forEach(([s, lvl], i) => { const u = t - t0 - i * step; if (u < 0) return; const zero = /\s0$/.test(s), k = clamp(u / .12);
      ctx.globalAlpha = k; if (zero) { ctx.fillStyle = 'rgba(255,138,106,.12)'; ctx.fillRect(40, 108 + i * 74, 1400, 62); }
      tx(ctx, s, 60, 152 + i * 74, `bold 40px ${MONO}`, lvl === 0 ? '#ffc66e' : zero ? '#ff9a7a' : '#a8ecec'); ctx.globalAlpha = 1; });
    const u = t - t0 - lines.length * step, k = E.outCubic(clamp(u / .3)); if (u > 0) { ctx.globalAlpha = k; bevel(ctx, 1010, 742, 850, 290, { fill: '#221c1a', hi: '#4e463a', lo: '#0c0a0a', line: '#a8ecec', b: 4 });
      tx(ctx, label, 1050, 808, `bold 40px ${F}`, '#a8ecec'); tx(ctx, total, 1820, 984, `bold 150px ${MONO}`, '#ff8a6a', 'right'); ctx.globalAlpha = 1; }
    const ly = Math.min(lines.length, Math.max(0, Math.floor((t - t0) / step) + 1)); ctx.fillStyle = '#a8ecec'; ctx.fillRect(60, 118 + ly * 74, 24, 42);        // курсор (не мигает)
    ctx.fillStyle = 'rgba(0,0,0,.16)'; for (let y = 64; y < H; y += 6) ctx.fillRect(0, y, W, 2); });
}

// ---------- мессенджер (2006; своя стилизация, без знаков реальных программ) ----------
const CHAT = [{ from: 'steve', text: 'I think we can sell for somewhere', at: 0 }, { from: 'steve', text: 'between $250m – $500m.', at: .9 }];
export function chatWindow(ctx, t, o = {}) {
  const { me = 'steve', buddy = '', msgs = CHAT, typing = '', date = 'Jan 25, 2006' } = o, x = 360, y = 90, w = 1200, h = 900;
  inRect(ctx, o, () => { if (o.bg !== false) { const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#4a3a44'); g.addColorStop(1, '#2a2028'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
    ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(x + 14, y + 16, w, h); bevel(ctx, x, y, w, h, { fill: '#b3a892', b: 4 });
    const tg = ctx.createLinearGradient(x, 0, x + w, 0); tg.addColorStop(0, '#74241a'); tg.addColorStop(1, '#b03c24'); ctx.fillStyle = tg; ctx.fillRect(x + 6, y + 6, w - 12, 58);
    ctx.fillStyle = '#ffc66e'; ctx.beginPath(); ctx.arc(x + 40, y + 35, 14, 0, TAU); ctx.fill(); ctx.fillStyle = '#74241a'; ctx.beginPath(); ctx.arc(x + 40, y + 31, 5, 0, TAU); ctx.fill(); ctx.fillRect(x + 32, y + 38, 16, 7);
    tx(ctx, `Instant Message${buddy ? ' — ' + buddy : ''}`, x + 68, y + 47, `bold 30px ${F}`, '#fff0cc'); for (const [i, s] of ['_', '□', '×'].entries()) { bevel(ctx, x + w - 150 + i * 46, y + 14, 40, 40); tx(ctx, s, x + w - 130 + i * 46, y + 44, `bold 26px ${F}`, INK, 'center'); }
    tx(ctx, 'File    Edit    People', x + 22, y + 104, `24px ${F}`, INK); ctx.fillStyle = '#7c7262'; ctx.fillRect(x + 6, y + 118, w - 12, 2);
    bevel(ctx, x + 20, y + 136, w - 40, 560, { fill: '#e6dcc6', inset: true }); tx(ctx, date, x + w / 2, y + 180, `22px ${F}`, '#6f6657', 'center');
    let yy = y + 250; for (const m of msgs) { const u = t - (m.at ?? 0); if (u < 0) continue; ctx.globalAlpha = clamp(u / .15); const mine = m.from === me;
      tx(ctx, m.from + ':', x + 46, yy, `bold 38px ${F}`, mine ? '#b03c24' : '#1f3a72'); ctx.font = `bold 38px ${F}`; const nw = ctx.measureText(m.from + ': ').width; tx(ctx, m.text, x + 46 + nw, yy, `38px ${F}`, INK); ctx.globalAlpha = 1; yy += 74; }
    bevel(ctx, x + 20, y + 716, w - 190, 150, { fill: '#f2ead8', inset: true }); if (typing) { tx(ctx, typing, x + 44, y + 776, `36px ${F}`, INK); const cw = ctx.measureText(typing).width; ctx.fillStyle = INK; ctx.fillRect(x + 48 + cw, y + 744, 4, 42); }
    bevel(ctx, x + w - 156, y + 716, 136, 150, { fill: '#a59a85' }); tx(ctx, 'Send', x + w - 88, y + 804, `bold 34px ${F}`, INK, 'center'); });
}

// ---------- чужая страница со «вклеенным» плеером ----------
const BLOGS = [{ bg: '#3f6a6a', card: '#d8e4d8', ink: '#1a2a2a', acc: '#c4472d', name: "kayla's page", post: 'ok you HAVE to see this' }, { bg: '#5a4a7a', card: '#e2d8ec', ink: '#221a30', acc: '#c08a2a', name: 'skater_dan', post: 'best trick ever lol' },
  { bg: '#2a2228', card: '#f0c8d0', ink: '#2a1420', acc: '#c4384e', name: 'xX_mia_Xx', post: 'omg omg omg' }, { bg: '#7a8a4a', card: '#f0ecd0', ink: '#2a2c14', acc: '#8a2c1a', name: 'band news', post: 'our new video!!' },
  { bg: '#8a5a3a', card: '#f4e4c8', ink: '#2a1a0c', acc: '#2b4f96', name: "tom's blog", post: 'watch till the end' }, { bg: '#3a4a7a', card: '#d8dcec', ink: '#141a30', acc: '#c4472d', name: 'pizza fans', post: 'this guy. this pizza.' }];
function miniPlayer(c, x, y, w, site, plays, acc) { const h = w * 9 / 16; bevel(c, x - 8, y - 8, w + 16, h + 62, { fill: '#b3a892' }); c.fillStyle = '#0c0a0a'; c.fillRect(x, y, w, h);
  const g = c.createRadialGradient(x + w / 2, y + h / 2, 10, x + w / 2, y + h / 2, w * .6); g.addColorStop(0, '#6a4a34'); g.addColorStop(1, '#1e1412'); c.fillStyle = g; c.fillRect(x, y, w, h);
  c.fillStyle = 'rgba(0,0,0,.45)'; c.beginPath(); c.arc(x + w / 2, y + h / 2, w * .11, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.moveTo(x + w / 2 - w * .035, y + h / 2 - w * .055); c.lineTo(x + w / 2 - w * .035, y + h / 2 + w * .055); c.lineTo(x + w / 2 + w * .06, y + h / 2); c.closePath(); c.fill();
  c.fillStyle = '#b03c24'; c.beginPath(); c.roundRect(x + 10, y + h + 10, 46, 36, 6); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.moveTo(x + 26, y + h + 19); c.lineTo(x + 26, y + h + 37); c.lineTo(x + 42, y + h + 28); c.closePath(); c.fill();
  tx(c, site, x + 66, y + h + 38, `bold 28px ${F}`, INK); c.fillStyle = '#857b69'; c.fillRect(x + 250, y + h + 22, w - 420, 12); c.fillStyle = '#b03c24'; c.fillRect(x + 250, y + h + 22, (w - 420) * .3, 12);
  if (plays != null) tx(c, plays, x + w - 10, y + h + 38, `bold 24px ${F}`, '#4c453a', 'right'); }
export function embedPage(ctx, t, o = {}) {
  const B = BLOGS[(o.seed ?? 0) % BLOGS.length], site = o.site || 'ClipBox';
  inRect(ctx, o, () => { ctx.fillStyle = B.bg; ctx.fillRect(0, 0, W, H); ctx.fillStyle = 'rgba(255,255,255,.06)'; for (let i = 0; i < 40; i++) { ctx.beginPath(); ctx.arc((i * 397) % W, (i * 263) % H, 26 + (i * 7) % 30, 0, TAU); ctx.fill(); }   // «обои» страницы
    ctx.fillStyle = B.card; ctx.fillRect(140, 0, 1640, H); ctx.fillStyle = B.acc; ctx.fillRect(140, 0, 1640, 120); tx(ctx, B.name, 180, 82, `bold 62px ${F}`, '#fff');
    tx(ctx, 'home  |  pics  |  friends  |  guestbook', 1740, 78, `bold 28px ${F}`, 'rgba(255,255,255,.85)', 'right');
    // левая колонка: «обо мне», друзья
    ctx.fillStyle = 'rgba(0,0,0,.08)'; ctx.fillRect(170, 150, 400, 900); ctx.fillStyle = B.acc; ctx.fillRect(190, 172, 360, 300); ctx.save(); ctx.beginPath(); ctx.rect(190, 172, 360, 300); ctx.clip(); ctx.translate(190, 172); avatar(ctx, 360, 300, (o.seed ?? 0) * 5 + 2); ctx.restore();
    ctx.strokeStyle = B.ink; ctx.lineWidth = 4; ctx.strokeRect(190, 172, 360, 300); tx(ctx, 'about me', 190, 530, `bold 36px ${F}`, B.ink); for (let i = 0; i < 4; i++) { ctx.fillStyle = 'rgba(0,0,0,.22)'; ctx.fillRect(190, 556 + i * 34, 360 - (i * 67) % 150, 14); }
    tx(ctx, 'my top friends', 190, 742, `bold 36px ${F}`, B.ink); for (let i = 0; i < 6; i++) { const fx = 190 + (i % 3) * 124, fy = 766 + Math.floor(i / 3) * 130; ctx.save(); ctx.beginPath(); ctx.rect(fx, fy, 112, 112); ctx.clip(); ctx.translate(fx, fy); avatar(ctx, 112, 112, i + (o.seed ?? 0)); ctx.restore(); ctx.strokeRect(fx, fy, 112, 112); }
    // пост со вклейкой
    tx(ctx, B.post, 620, 216, `bold 56px ${F}`, B.ink); tx(ctx, 'posted today · 14 comments', 620, 262, `28px ${F}`, 'rgba(0,0,0,.5)');
    miniPlayer(ctx, 628, 300, 1000, site, o.plays ?? null, B.acc);
    // «код вклейки» — маленькая строка под плеером (то самое, что копировали)
    bevel(ctx, 620, 940, 1016, 54, { fill: '#f6f1e4', inset: true }); tx(ctx, '<embed src="clipbox/v/…">   copy & paste', 640, 977, `bold 28px ${MONO}`, '#4c453a'); });
}
export function embedSpread(ctx, t, o = {}) {
  const u = clamp(o.u ?? 0), COLS = 13, ROWS = 9, tw = 480, th = 270, gap = 24;
  const tiles = [0, 1, 2, 3, 4, 5].map(i => cached('embed' + i + (o.site || ''), tw * 2, th * 2, (c, w, h) => { c.scale(w / W, h / H); embedPage(c, 0, { seed: i, site: o.site }); }));
  // порядок появления — от центра наружу; число страниц растёт по показателю: 1 -> 10 -> 100
  const order = cached.order ||= (() => { const a = []; for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) a.push([c, r, Math.hypot(c - 6, (r - 4) * 1.5) + ((c * 7 + r * 13) % 5) * .12]); return a.sort((p, q) => p[2] - q[2]); })();
  const n = Math.min(100, Math.pow(100, u)), k = lerp(W / tw, W / (COLS * (tw + gap)), E.inOutSine(clamp(u * 1.15)));
  inRect(ctx, o, () => { ctx.fillStyle = '#2a1c18'; ctx.fillRect(0, 0, W, H); ctx.save(); ctx.translate(W / 2, H / 2); ctx.scale(k, k);
    order.forEach(([c, r], i) => { const a = clamp(n - i); if (a <= 0) return; const x = (c - order[0][0]) * (tw + gap) - tw / 2, y = (r - order[0][1]) * (th + gap) - th / 2, s = .86 + .14 * E.outCubic(a);
      ctx.save(); ctx.globalAlpha = a; ctx.translate(x + tw / 2, y + th / 2); ctx.scale(s, s); ctx.fillStyle = 'rgba(0,0,0,.4)'; ctx.fillRect(-tw / 2 + 8, -th / 2 + 10, tw, th); ctx.drawImage(tiles[(c * 5 + r * 3) % 6], -tw / 2, -th / 2, tw, th); ctx.strokeStyle = '#1a1210'; ctx.lineWidth = 3; ctx.strokeRect(-tw / 2, -th / 2, tw, th); ctx.restore(); });
    ctx.restore();
    if (o.counter !== false) { bevel(ctx, W - 500, H - 160, 440, 116, { fill: '#b3a892' }); tx(ctx, 'PAGES WITH THE VIDEO', W - 480, H - 124, `bold 22px ${F}`, '#4c453a'); bevel(ctx, W - 482, H - 114, 404, 58, { fill: '#221c1a', inset: true }); tx(ctx, Math.round(n).toLocaleString('en-US'), W - 96, H - 68, `bold 46px ${MONO}`, '#ffc66e', 'right'); } });
}
