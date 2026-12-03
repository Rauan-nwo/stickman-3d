// templates/ytplayer.js: рамка плеера «видеосайт 2005» как язык рассказа (облик «Garage 2005», L006; 1920x1080).
// Своя стилизация раннего видеосайта: серо-белая страница, кнопки с пиксельной фаской, Verdana. Реальных логотипов и названий нет —
// площадка задаётся текстом (site). Подключение: import { ytPlayer, ytVideoRect, camcorder2005, YT2005 } from 'engine/templates/ytplayer.js';
// (в templates/index.js и engine/src/index.js НЕ добавлен — существующие файлы движка не тронуты).
//
//   ytPlayer(ctx, t, o) — весь кадр: страница с окном видео. Соответствие «интерфейс -> рассказ»:
//     chapters  ['Garage', 'Upload', ...]      полоса прокрутки = шкала глав фильма (сегменты с подписями, текущая выделена)
//     progress  0..1 | t => 0..1               положение бегунка на шкале (доля всего фильма)
//     total     секунды                        длина «видео» для подписи времени (0:19 / 11:30)
//     counter   { label, value | (t) => число, from, to, at, dur }   счётчик просмотров = счётчик рассказа (время, деньги, просмотры)
//     comments  [{ user, text, at }]           комментарии под видео = реплики зрителей (появляются в at, подсветка новой строки гаснет)
//     related   [{ title, meta, at, kind | draw(ctx, w, h) }]   колонка «Related Videos» = отступления (kind: sunset | pizza | cam | server | zoo)
//     video     (ctx, w, h, t) => {}           что идёт в окне видео (координаты окна 0..w, 0..h, уже обрезано)
//     aspect    16/9 (по умолчанию) | 4/3      4:3 — видео с чёрными полями по бокам (архив)
//     zoom      0..1                           0 — вся страница, 1 — окно видео во весь кадр (плавный вход в сцену / выход из неё)
//     title, added, from, site                 подписи; paused: true — значок паузы вместо «играет»
//     theme     'light' (проба) | 'warm' (приглушённая) | 'reenact' (янтарная рамка «мы представляем»);  counter — объект или массив из двух
//   reenactFrame(ctx, t, o)                    янтарная рамка + плашка REENACTMENT поверх сцены во весь кадр
//   ytVideoRect(o)  -> { x, y, w, h }          окно видео на странице (для своих переходов)
//   camcorder2005(ctx, w, h, t, draw, o)       вид «камкордер 2005»: сцена рисуется в низком разрешении (320x240), мягко растягивается,
//                                              неподвижное зерно, редкие строки развёртки, штамп даты. draw(x, vw, vh) рисует в координатах vw x vh.
// Всё — чистые функции t. Мерцаний нет: зерно неподвижно, подсветка нового комментария гаснет один раз за 1.6 с.
import { clamp, lerp, E } from '../core/ease.js';
import { rng } from '../core/rng.js';
import { dims, cached, scratch, wrap } from './noir.js';

// палитра интерфейса (тёплый серо-белый, чтобы страница не слепила рядом с янтарной сценой)
export const YT2005 = {
  page: '#e4e0d6', panel: '#f4f1ea', panelHi: '#fbf9f4', line: '#aaa498', lineDark: '#6e695f', ink: '#2a2622', dim: '#6f6a60',
  link: '#2b4f96', accent: '#c4472d', accentDark: '#8a2c1a', btn: '#d9d5ca', btnHi: '#f6f4ee', btnLo: '#8f8a7e', bar: '#c9c4b8', buffered: '#a9a497',
  hilite: '#fff1b0', video: '#0c0a0a',
};
// L006 (этап «герои и локации»): темы рамки. 'light' — как в пробе (по умолчанию, попиксельно прежняя); 'warm' — приглушённая кремово-серая
// (средняя яркость кадра не выше ~135, чтобы склейка «гараж -> страница» не слепила); 'reenact' — слой «мы представляем»: тёплая янтарная рамка
// и плашка REENACTMENT у окна видео. white — цвет «белых» полей (поиск), counterBg/counterInk — табло счётчика.
export const YT_THEMES = {
  light: { white: '#ffffff', counterBg: '#221c1a', counterInk: '#ffd28a', ph: '#aaaaaa' },
  warm: { page: '#978b78', panel: '#b3a892', panelHi: '#bfb49e', line: '#7c7262', lineDark: '#4e463a', ink: '#241e1a', dim: '#4c453a', link: '#1f3a72', accent: '#b03c24', accentDark: '#74241a',
    btn: '#a59a85', btnHi: '#c9bfaa', btnLo: '#6c6354', bar: '#857b69', buffered: '#6f6657', hilite: '#d9c27c', white: '#cfc5b0', counterBg: '#221c1a', counterInk: '#ffc66e', ph: '#857b69' },
  reenact: { page: '#6b4526', panel: '#d39a4c', panelHi: '#7a5230', line: '#4a2c14', lineDark: '#2e1a0c', ink: '#24140a', dim: '#4a2e16', link: '#5a2410', accent: '#a8341c', accentDark: '#6a1e10',
    btn: '#b98444', btnHi: '#e6b872', btnLo: '#6e4a24', bar: '#8e6230', buffered: '#74501f', hilite: '#f0c878', white: '#d8b27a', counterBg: '#24140a', counterInk: '#ffc66e', ph: '#8e6230',
    headInk: '#f4dcae', pageInk: '#f4dcae', pageDim: '#d8b27a', pageLink: '#ffd28a' },
};
let CUR = YT2005;   // палитра текущего вызова ytPlayer (bevel читает её)
const F = "Verdana, Tahoma, 'Segoe UI', Arial, sans-serif";
const VX = 60, VY = 112, VW = 1040, VH = 585, BAR = 50, LAB = 32;
export const ytVideoRect = () => ({ x: VX, y: VY, w: VW, h: VH });

// кнопка/плашка с пиксельной фаской (светлая кромка сверху-слева, тёмная снизу-справа), углы прямые
function bevel(ctx, x, y, w, h, { fill = CUR.btn, hi = CUR.btnHi, lo = CUR.btnLo, b = 3, inset = false } = {}) {
  ctx.fillStyle = fill; ctx.fillRect(x, y, w, h);
  ctx.fillStyle = inset ? lo : hi; ctx.fillRect(x, y, w, b); ctx.fillRect(x, y, b, h);
  ctx.fillStyle = inset ? hi : lo; ctx.fillRect(x, y + h - b, w, b); ctx.fillRect(x + w - b, y, b, h);
  ctx.strokeStyle = CUR.lineDark; ctx.lineWidth = 1.5; ctx.strokeRect(x - .75, y - .75, w + 1.5, h + 1.5);
}
const text = (ctx, s, x, y, font, col, align = 'left') => { ctx.font = font; ctx.textAlign = align; ctx.textBaseline = 'alphabetic'; ctx.fillStyle = col; ctx.fillText(s, x, y); };
const mmss = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const num = n => Math.round(n).toLocaleString('en-US');
const val = (v, t) => (typeof v === 'function' ? v(t) : v);

// маленькие картинки-превью колонки «Related Videos» (плоские, 2–3 тона, тёмный контур)
const THUMBS = {
  sunset(x, w, h) { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#6a5a8a'); g.addColorStop(.7, '#f0a060'); g.addColorStop(1, '#f6c880'); x.fillStyle = g; x.fillRect(0, 0, w, h);
    x.fillStyle = '#3a2a3a'; x.fillRect(0, h * .78, w, h * .22); for (const [px, ph] of [[.3, .55], [.62, .4]]) { x.fillRect(w * px - 3, h * (1 - ph), 6, h * ph); for (let i = 0; i < 5; i++) { x.beginPath(); x.ellipse(w * px + Math.cos(i * 1.3 + 3.4) * 20, h * (1 - ph) + Math.sin(i * 1.3 + 3.4) * 9, 22, 6, i * 1.3 + 3.4, 0, 6.283); x.fill(); } } },
  pizza(x, w, h) { x.fillStyle = '#7a3a24'; x.fillRect(0, 0, w, h); x.fillStyle = '#e8c070'; x.beginPath(); x.arc(w / 2, h / 2, h * .4, 0, 6.283); x.fill(); x.lineWidth = 4; x.strokeStyle = '#3a1a10'; x.stroke();
    x.fillStyle = '#d85a30'; x.beginPath(); x.arc(w / 2, h / 2, h * .33, 0, 6.283); x.fill(); x.fillStyle = '#8a2a1a'; for (const [a, b] of [[-.14, -.1], [.1, -.14], [.02, .12], [-.12, .1], [.16, .06]]) { x.beginPath(); x.arc(w / 2 + a * w, h / 2 + b * w, 8, 0, 6.283); x.fill(); } },
  cam(x, w, h) { x.fillStyle = '#5a6a7a'; x.fillRect(0, 0, w, h); x.fillStyle = '#c4beb4'; x.strokeStyle = '#1a1210'; x.lineWidth = 4; x.beginPath(); x.roundRect(w * .22, h * .34, w * .42, h * .36, 6); x.fill(); x.stroke();
    x.fillStyle = '#3a3436'; x.beginPath(); x.roundRect(w * .64, h * .38, w * .16, h * .28, 4); x.fill(); x.stroke(); x.fillStyle = '#e0392c'; x.beginPath(); x.arc(w * .32, h * .44, 5, 0, 6.283); x.fill(); },
  server(x, w, h) { x.fillStyle = '#3a2a22'; x.fillRect(0, 0, w, h); x.strokeStyle = '#1a1210'; x.lineWidth = 4; for (let i = 0; i < 3; i++) { x.fillStyle = '#d8ceb8'; x.beginPath(); x.roundRect(w * .2, h * (.16 + i * .25), w * .6, h * .19, 4); x.fill(); x.stroke();
      x.fillStyle = i === 1 ? '#f0b040' : '#6ac87a'; x.beginPath(); x.arc(w * .3, h * (.255 + i * .25), 5, 0, 6.283); x.fill(); } },
  zoo(x, w, h) { x.fillStyle = '#b8d4e0'; x.fillRect(0, 0, w, h); x.fillStyle = '#c8b48a'; x.fillRect(0, h * .7, w, h * .3); x.fillStyle = '#8a8e96'; x.strokeStyle = '#1a1210'; x.lineWidth = 4;
    x.beginPath(); x.ellipse(w * .55, h * .5, w * .24, h * .22, 0, 0, 6.283); x.fill(); x.stroke(); x.beginPath(); x.ellipse(w * .3, h * .44, w * .12, h * .15, 0, 0, 6.283); x.fill(); x.stroke();
    x.lineWidth = 12; x.strokeStyle = '#8a8e96'; x.lineCap = 'round'; x.beginPath(); x.moveTo(w * .22, h * .5); x.quadraticCurveTo(w * .16, h * .7, w * .24, h * .78); x.stroke(); x.fillStyle = '#8a8e96'; x.fillRect(w * .4, h * .6, 14, h * .2); x.fillRect(w * .64, h * .6, 14, h * .2); },
};

export function ytPlayer(ctx, t, o = {}) {
  const [W, H] = dims(ctx, o), C = (CUR = { ...YT2005, ...YT_THEMES.light, ...(YT_THEMES[o.theme] || {}) }), re = o.theme === 'reenact';
  const pInk = C.pageInk || C.ink, pDim = C.pageDim || C.dim, pLink = C.pageLink || C.link;
  const { title = '', added = '', from = '', site = 'ClipBox', chapters = [], total = 690, comments = [], related = [], aspect = 16 / 9, paused = false } = o;
  const z = E.inOutSine(clamp(o.zoom ?? 0)), prog = clamp(val(o.progress ?? 0, t));
  ctx.save();
  // вход в окно видео: масштаб растёт в логарифме (ровная скорость наезда), центр уходит к центру окна
  const sMax = W / VW, s = Math.exp(Math.log(sMax) * z), m = (s - 1) / (sMax - 1), cx = lerp(W / 2, VX + VW / 2, m), cy = lerp(H / 2, VY + VH / 2, m);
  ctx.translate(W / 2, H / 2); ctx.scale(s, s); ctx.translate(-cx, -cy);
  if (z < .999) {
    // ---------- страница ----------
    ctx.fillStyle = C.page; ctx.fillRect(-200, -200, W + 400, H + 400);
    ctx.fillStyle = C.panelHi; ctx.fillRect(-200, 0, W + 400, 88); ctx.fillStyle = C.line; ctx.fillRect(-200, 88, W + 400, 3);
    // знак площадки: красная плашка с треугольником + название текстом (не логотип реального сайта)
    ctx.fillStyle = C.accent; ctx.beginPath(); ctx.roundRect(60, 20, 62, 50, 8); ctx.fill(); ctx.strokeStyle = C.accentDark; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(82, 32); ctx.lineTo(82, 58); ctx.lineTo(104, 45); ctx.closePath(); ctx.fill();
    text(ctx, site, 136, 60, `bold 42px ${F}`, C.headInk || C.ink);
    const tabs = ['Videos', 'Channels', 'Upload']; let tx = 420;
    for (const [i, tb] of tabs.entries()) { bevel(ctx, tx, 28, 150, 44, { fill: i === 0 ? C.panelHi : C.btn }); text(ctx, tb, tx + 75, 59, `${i === 0 ? 'bold ' : ''}24px ${F}`, i === 0 ? C.ink : C.link, 'center'); tx += 162; }
    bevel(ctx, 1290, 28, 410, 44, { fill: C.white, inset: true }); text(ctx, 'search videos', 1304, 58, `22px ${F}`, C.ph);
    bevel(ctx, 1712, 28, 148, 44); text(ctx, 'Search', 1786, 59, `bold 24px ${F}`, C.ink, 'center');
    // рамка окна видео
    bevel(ctx, VX - 8, VY - 8, VW + 16, VH + BAR + LAB + 16, { fill: C.panel });
  }
  // ---------- окно видео ----------
  ctx.save(); ctx.beginPath(); ctx.rect(VX, VY, VW, VH); ctx.clip(); ctx.fillStyle = C.video; ctx.fillRect(VX, VY, VW, VH);
  const vw = Math.min(VW, VH * aspect), vx = VX + (VW - vw) / 2;
  if (o.video) { ctx.save(); ctx.beginPath(); ctx.rect(vx, VY, vw, VH); ctx.clip(); ctx.translate(vx, VY); o.video(ctx, vw, VH, t); ctx.restore(); }
  ctx.restore();
  if (z < .999) {
    ctx.strokeStyle = C.lineDark; ctx.lineWidth = 2; ctx.strokeRect(VX - 1, VY - 1, VW + 2, VH + 2);
    if (re) { ctx.save(); ctx.beginPath(); ctx.rect(VX, VY, VW, VH); ctx.clip(); reenactFrame(ctx, t, { x: VX, y: VY, w: VW, h: VH, k: VW / 1920 * 1.5, label: o.reLabel }); ctx.restore(); }
    // ---------- панель управления: кнопка, шкала глав, время, громкость ----------
    const by = VY + VH + 6, bh = BAR - 10;
    bevel(ctx, VX, by, 56, bh); ctx.fillStyle = C.ink;
    if (paused) { ctx.beginPath(); ctx.moveTo(VX + 21, by + 9); ctx.lineTo(VX + 21, by + bh - 9); ctx.lineTo(VX + 40, by + bh / 2); ctx.closePath(); ctx.fill(); }
    else { ctx.fillRect(VX + 19, by + 10, 7, bh - 20); ctx.fillRect(VX + 31, by + 10, 7, bh - 20); }
    const sx = VX + 72, sw = VW - 72 - 296, sy = by + bh / 2, n = Math.max(1, chapters.length), gap = 5, segW = (sw - gap * (n - 1)) / n, px = sx + sw * prog;
    const cur = Math.min(n - 1, Math.floor(prog * n));
    for (let i = 0; i < n; i++) { const x0 = sx + i * (segW + gap);
      ctx.fillStyle = C.lineDark; ctx.fillRect(x0 - 1.5, sy - 8.5, segW + 3, 17); ctx.fillStyle = C.bar; ctx.fillRect(x0, sy - 7, segW, 14);
      const buf = clamp((sx + sw * Math.min(1, prog + .12) - x0) / segW); if (buf > 0) { ctx.fillStyle = C.buffered; ctx.fillRect(x0, sy - 7, segW * buf, 14); }
      const pl = clamp((px - x0) / segW); if (pl > 0) { ctx.fillStyle = C.accent; ctx.fillRect(x0, sy - 7, segW * pl, 14); ctx.fillStyle = 'rgba(255,255,255,.3)'; ctx.fillRect(x0, sy - 7, segW * pl, 4); }
      if (chapters[i] && n <= 8) text(ctx, chapters[i], x0 + segW / 2, by + bh + 27, `${i === cur ? 'bold ' : ''}20px ${F}`, i === cur ? C.ink : C.dim, 'center');
      else if (chapters[i] && i === cur) { ctx.font = `bold 20px ${F}`; const s2 = `${i + 1}/${n} · ${chapters[i]}`, hw = ctx.measureText(s2).width / 2; text(ctx, s2, clamp((x0 + segW / 2 - sx - hw) / Math.max(1, sw - 2 * hw)) * (sw - 2 * hw) + sx + hw, by + bh + 27, `bold 20px ${F}`, C.ink, 'center'); }   // L006: глав больше 8 — подпись только у текущей
      if (i === cur) { ctx.fillStyle = C.accent; ctx.fillRect(x0, by + bh + 4, segW, 3); } }
    bevel(ctx, px - 8, sy - 16, 16, 32, { b: 2 });                                              // бегунок
    text(ctx, `${mmss(prog * total)} / ${mmss(total)}`, VX + VW - 96, sy + 9, `bold 24px ${F}`, C.ink, 'right');
    const qx = VX + VW - 78; ctx.fillStyle = C.ink; ctx.beginPath(); ctx.moveTo(qx, sy - 6); ctx.lineTo(qx + 8, sy - 6); ctx.lineTo(qx + 18, sy - 15); ctx.lineTo(qx + 18, sy + 15); ctx.lineTo(qx + 8, sy + 6); ctx.lineTo(qx, sy + 6); ctx.closePath(); ctx.fill();
    for (let i = 0; i < 4; i++) { ctx.fillStyle = i < 3 ? C.ink : C.line; ctx.fillRect(qx + 28 + i * 11, sy + 10 - (6 + i * 5), 7, 6 + i * 5); }
    // ---------- под видео: название, строка «добавлено», комментарии ----------
    const ty = VY + VH + BAR + LAB + 44;
    text(ctx, title, VX, ty, `bold 34px ${F}`, pInk);
    text(ctx, 'Added: ', VX, ty + 36, `22px ${F}`, pDim); let ax = VX + ctx.measureText('Added: ').width; text(ctx, added, ax, ty + 36, `22px ${F}`, pInk); ax += ctx.measureText(added).width + 28;
    text(ctx, 'From: ', ax, ty + 36, `22px ${F}`, pDim); ax += ctx.measureText('From: ').width; text(ctx, from, ax, ty + 36, `bold 22px ${F}`, pLink);
    const shown = comments.filter(c => t >= (c.at ?? 0));
    text(ctx, `Comments (${shown.length})`, VX + VW, ty + 36, `bold 22px ${F}`, pDim, 'right');
    const cy0 = ty + 56, ch = 58;
    shown.slice(-3).forEach((c, i) => { const u = t - (c.at ?? 0), k = E.outCubic(clamp(u / .35)), y = cy0 + i * ch + (1 - k) * 14;
      ctx.save(); ctx.globalAlpha = k;
      ctx.fillStyle = C.panel; ctx.fillRect(VX, y, VW, ch - 8);
      const hl = clamp(1 - u / 1.6); if (hl > 0) { ctx.globalAlpha = k * hl; ctx.fillStyle = C.hilite; ctx.fillRect(VX, y, VW, ch - 8); ctx.globalAlpha = k; }
      ctx.strokeStyle = C.line; ctx.lineWidth = 1.5; ctx.strokeRect(VX, y, VW, ch - 8);
      const hue = ['#c4472d', '#3f7a5a', '#2b4f96', '#a07a2a'][(c.user || '').length % 4]; ctx.fillStyle = hue; ctx.fillRect(VX + 8, y + 7, 36, 36);
      ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.beginPath(); ctx.arc(VX + 26, y + 20, 7, 0, 6.283); ctx.fill(); ctx.fillRect(VX + 15, y + 30, 22, 13);
      text(ctx, c.user, VX + 58, y + 34, `bold 24px ${F}`, C.link); const uw = ctx.measureText(c.user).width;
      text(ctx, c.text, VX + 58 + uw + 16, y + 34, `24px ${F}`, C.ink);
      ctx.restore(); });
    // ---------- правая колонка: счётчик + Related Videos ----------
    const RX = VX + VW + 40, RW = W - 60 - RX;
    let ry = VY - 8;
    // счётчик: объект или массив из двух (L006: «просмотры в день» растут, «деньги на счёте» падают; down: true — красные цифры и стрелка вниз)
    for (const c of [].concat(o.counter || [])) { const v = c.value != null ? val(c.value, t) : lerp(c.from ?? 0, c.to ?? 0, E.outCubic(clamp((t - (c.at ?? 0)) / (c.dur ?? 2)))), two = Array.isArray(o.counter), hh = two ? 116 : 138;
      bevel(ctx, RX, ry, RW, hh, { fill: C.panel });
      text(ctx, (c.label || 'Views').toUpperCase(), RX + 20, ry + (two ? 32 : 38), `bold 22px ${F}`, C.dim);
      if (c.down) { ctx.fillStyle = C.accent; ctx.beginPath(); ctx.moveTo(RX + RW - 52, ry + 16); ctx.lineTo(RX + RW - 24, ry + 16); ctx.lineTo(RX + RW - 38, ry + 34); ctx.closePath(); ctx.fill(); }
      else if (two) { ctx.fillStyle = '#3f7a5a'; ctx.beginPath(); ctx.moveTo(RX + RW - 52, ry + 34); ctx.lineTo(RX + RW - 24, ry + 34); ctx.lineTo(RX + RW - 38, ry + 16); ctx.closePath(); ctx.fill(); }
      bevel(ctx, RX + 18, ry + (two ? 42 : 52), RW - 36, two ? 60 : 70, { fill: C.counterBg, inset: true });
      text(ctx, typeof v === 'string' ? v : num(v), RX + RW - 36, ry + (two ? 88 : 105), `bold ${two ? 46 : 52}px 'Courier New', Courier, monospace`, c.down ? '#ff8a6a' : C.counterInk, 'right');
      ry += hh + (two ? 10 : 16); }
    bevel(ctx, RX, ry, RW, 44, { fill: C.btn }); text(ctx, o.relatedTitle || 'Related Videos', RX + 16, ry + 31, `bold 24px ${F}`, C.ink);
    ry += 54;
    const ih = 142, tw = 168, th = 126, maxN = Math.floor((H - 16 - ry) / ih);
    related.slice(0, maxN).forEach((r, i) => { const u = t - (r.at ?? -9); if (u < 0) return; const k = E.outCubic(clamp(u / .4)), y = ry + i * ih;
      ctx.save(); ctx.globalAlpha = k; ctx.translate((1 - k) * 24, 0);
      const hl = r.at != null ? clamp(1 - u / 1.6) : 0; if (hl > 0) { ctx.globalAlpha = k * hl; ctx.fillStyle = C.hilite; ctx.fillRect(RX, y - 4, RW, ih - 6); ctx.globalAlpha = k; }
      ctx.save(); ctx.beginPath(); ctx.rect(RX + 8, y + 4, tw, th); ctx.clip(); ctx.translate(RX + 8, y + 4); ctx.lineCap = 'butt';
      (r.draw || THUMBS[r.kind] || THUMBS.sunset)(ctx, tw, th); ctx.restore();
      ctx.strokeStyle = C.ink; ctx.lineWidth = 2.5; ctx.strokeRect(RX + 8, y + 4, tw, th);
      ctx.fillStyle = 'rgba(0,0,0,.75)'; ctx.fillRect(RX + 8 + tw - 62, y + 4 + th - 28, 62, 28); text(ctx, r.len || '0:19', RX + 8 + tw - 6, y + th - 2, `bold 19px ${F}`, '#fff', 'right');
      ctx.font = `bold 23px ${F}`; const ls = wrap(ctx, r.title || '', RW - tw - 40).slice(0, 2);
      ls.forEach((ln, j) => text(ctx, ln, RX + tw + 26, y + 34 + j * 30, `bold 23px ${F}`, pLink));
      text(ctx, r.meta || '', RX + tw + 26, y + 34 + ls.length * 30 + 4, `20px ${F}`, pDim);
      ctx.restore(); });
  }
  ctx.restore();
}

// ---------- вид «камкордер 2005» ----------
// draw(x, vw, vh) рисует сцену в координатах vw x vh (по умолчанию 1440x1080, 4:3); сцена уходит в буфер 320x240 и мягко растягивается в w x h.
export function camcorder2005(ctx, w, h, t, draw, o = {}) {
  const { vw = 1440, vh = 1080, lw = 320, lh = 240, date = 'APR 23 2005', grainK = .1, name = 'cam' } = o;
  const [c, x] = scratch('camcorder:' + name, lw, lh);
  x.save(); x.scale(lw / vw, lh / vh); draw(x, vw, vh); x.restore();
  ctx.save();
  ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'low'; ctx.filter = 'saturate(.78) contrast(1.06) brightness(1.03)';
  ctx.drawImage(c, 0, 0, w, h); ctx.filter = 'none';
  ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = '#f2f0dc'; ctx.fillRect(0, 0, w, h);                       // лёгкий жёлто-зелёный баланс белого дешёвой матрицы
  ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = 'rgba(20,14,10,.07)'; for (let y = 0; y < h; y += 5) ctx.fillRect(0, y, w, 1.5);   // строки
  const S = 256, tile = cached('camgrain', S, S, (g, gw, gh) => { const im = g.createImageData(gw, gh), r = rng(2005);
    for (let i = 0; i < gw * gh; i++) { const v = 128 + (r() + r() - 1) * 110; im.data[i * 4] = im.data[i * 4 + 1] = im.data[i * 4 + 2] = v; im.data[i * 4 + 3] = 255; } g.putImageData(im, 0, 0); });
  ctx.globalCompositeOperation = 'overlay'; ctx.globalAlpha = grainK;                                                    // зерно неподвижно (правило «без мерцания»)
  for (let y = 0; y < h; y += S * 2) for (let gx = 0; gx < w; gx += S * 2) ctx.drawImage(tile, gx, y, S * 2, S * 2);
  ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  const g = ctx.createRadialGradient(w / 2, h / 2, h * .45, w / 2, h / 2, h * .95); g.addColorStop(0, 'rgba(10,6,4,0)'); g.addColorStop(1, 'rgba(10,6,4,.42)'); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  if (date) { ctx.font = `bold ${Math.round(h * .052)}px 'Courier New', Courier, monospace`; ctx.textAlign = 'right'; ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = 'rgba(0,0,0,.6)'; ctx.fillText(date, w - h * .045 + 2, h - h * .05 + 2); ctx.fillStyle = '#f4ecd0'; ctx.fillText(date, w - h * .045, h - h * .05); }
  ctx.restore();
}

// ---------- слой «мы представляем» ----------
// reenactFrame(ctx, t, o): тёплая янтарная рамка поверх сцены + плашка REENACTMENT (слева сверху). Для сцен во весь кадр (zoom = 1) и внутри окна видео
// (ytPlayer theme: 'reenact' рисует её сам). o: { x, y, w, h — прямоугольник (по умолчанию весь кадр), k — масштаб толщин, label, a — 0..1 появление }.
export function reenactFrame(ctx, t, o = {}) {
  const [W, H] = dims(ctx, o), { x = 0, y = 0, w = W, h = H, label = 'REENACTMENT', a = 1 } = o, k = o.k ?? w / 1920, b = 18 * k, r = 34 * k;
  if (a <= 0) return; ctx.save(); ctx.globalAlpha = clamp(a);
  const g = ctx.createRadialGradient(x + w / 2, y + h / 2, h * .46, x + w / 2, y + h / 2, h * 1.02); g.addColorStop(0, 'rgba(255,170,70,0)'); g.addColorStop(1, 'rgba(120,56,10,.42)'); ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
  ctx.beginPath(); ctx.rect(x - 2, y - 2, w + 4, h + 4); ctx.roundRect(x + b, y + b, w - 2 * b, h - 2 * b, r); ctx.fillStyle = '#e09a3c'; ctx.fill('evenodd');
  ctx.beginPath(); ctx.roundRect(x + b, y + b, w - 2 * b, h - 2 * b, r); ctx.lineWidth = 5 * k; ctx.strokeStyle = '#3a1e0a'; ctx.stroke();
  ctx.beginPath(); ctx.roundRect(x + b * .45, y + b * .45, w - b * .9, h - b * .9, r * 1.2); ctx.lineWidth = 2.5 * k; ctx.strokeStyle = 'rgba(255,232,170,.75)'; ctx.stroke();
  ctx.font = `bold ${Math.round(30 * k)}px ${F}`; const tw = ctx.measureText(label).width, pw = tw + 86 * k, ph = 54 * k, px = x + b + 26 * k, py = y + b + 22 * k;
  ctx.beginPath(); ctx.roundRect(px, py, pw, ph, 10 * k); ctx.fillStyle = '#e09a3c'; ctx.fill(); ctx.lineWidth = 4 * k; ctx.strokeStyle = '#3a1e0a'; ctx.stroke();
  ctx.fillStyle = '#3a1e0a'; ctx.beginPath(); ctx.arc(px + 30 * k, py + ph / 2, 11 * k, 0, 6.283); ctx.fill(); ctx.fillStyle = '#ffe6a8'; ctx.beginPath(); ctx.moveTo(px + 26 * k, py + ph / 2 - 6 * k); ctx.lineTo(px + 26 * k, py + ph / 2 + 6 * k); ctx.lineTo(px + 36 * k, py + ph / 2); ctx.closePath(); ctx.fill();
  ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'; ctx.fillStyle = '#2a1408'; ctx.fillText(label, px + 56 * k, py + ph / 2 + 11 * k);
  ctx.restore();
}
