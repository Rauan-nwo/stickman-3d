// templates/social.js: пост соцсети и экран телефона (стиль «Стикман Нуар», 1920x1080). Добавлено для L002; без логотипов —
// площадка и бренды только текстовыми плашками.
//   xPost(ctx, t, { author, date, text, at, cps, doneBy, marks, focus, cursor, bg })
//     text     текст поста; печатается сам буква за буквой с at (cps — не медленнее; doneBy — доля шота, к которой допечатан)
//     marks    [{ str, at, kind: 'red'|'hi' }] — событие на слове: подстрока str загорается красным (kind 'red': красный текст,
//              свечение и подчёркивание маркером) или подсвечивается янтарным маркером (kind 'hi')
//     focus    подстрока, к строке которой едет камера (по умолчанию — первая из marks)
//     cursor   true — мигающий курсор после последней набранной буквы (пост «собирается»)
//   phoneScreen(ctx, t, { header, feed, insert, banner, bubbles, button, spinner, bar, image, stamp, bg, x, y, s })
//     header   строка в шапке экрана (текстовая плашка вместо логотипа приложения)
//     feed     число карточек ленты (серые строки-заглушки, лента медленно ползёт вверх); insert { label, at } — на слове
//              в ленту запрыгивает карточка-кубик с подписью
//     banner   { text, at } — уведомление выпадает сверху
//     bubbles  [{ text, side: 'l'|'r', at, from }] — пузыри чата
//     button   { label, at } — кнопка внизу, в at нажимается; spinner { at } — колесо загрузки крутится с at
//     bar      { label, from, to, at } — полоска (лимит) укорачивается from -> to (доли) в at
//     image    { blur: true } — размытая картинка во весь экран; stamp { text, at } — штамп на экране
//     bg       false — только телефон (поверх плейта), x/y/s — центр и масштаб
import { clamp, lerp, E } from '../core/ease.js';
import { rng } from '../core/rng.js';
import { NOIR, FONT, dims, camPush, kick, vignette, grain, motes, lampPool, coldShade, wrap, marker, wobble, partial, hashS } from './noir.js';

// тёмная стена под лампой (общий фон обоих шаблонов)
function wallBg(ctx, W, H, t, dur, seed) {
  ctx.save(); camPush(ctx, W, H, t, { dur, to: 1.03, drift: 3, seed });
  ctx.fillStyle = '#0b0e1a'; ctx.fillRect(-80, -80, W + 160, H + 160);
  const g = ctx.createRadialGradient(W * .5, H * .45, 0, W * .5, H * .45, W * .7);
  g.addColorStop(0, 'rgba(36,52,90,.55)'); g.addColorStop(1, 'rgba(36,52,90,0)'); ctx.fillStyle = g; ctx.fillRect(-80, -80, W + 160, H + 160);
  lampPool(ctx, W * .35, -H * .1, H * 1.1, 1.0); coldShade(ctx, W, H, .7);
  ctx.restore();
  motes(ctx, W, H, t, { n: 26, k: .2, seed });
}

// раскладка текста: строки + индекс первого символа каждой строки в исходном тексте
function layout(ctx, text, maxW) {
  const lines = wrap(ctx, text, maxW), out = []; let pos = 0;
  for (const ln of lines) { const i = text.indexOf(ln, pos); const s = i < 0 ? pos : i; out.push({ ln, s }); pos = s + ln.length; }
  return out;
}

export function xPost(ctx, t, o = {}) {
  const [W, H] = dims(ctx, o);
  const { author = '', date = '', text = '', dur = 3, at = .15, cps = 30, marks = [], cursor = false, bg = true, size = 56, seed = hashS(text) } = o;
  const doneBy = o.doneBy ?? null;
  const cpsE = doneBy != null ? Math.max(cps, text.length / Math.max(.05, doneBy - at)) : cps;
  const n = Math.max(0, (t - at) * cpsE);
  ctx.save();
  if (bg) wallBg(ctx, W, H, t, dur, seed);
  // раскладка карточки
  const cw = 1300, pad = 70;
  ctx.font = `600 ${size}px ${FONT.label}`;
  const L = layout(ctx, text, cw - pad * 2), lh = size * 1.32, ch = 230 + L.length * lh + 90;
  const cx = W / 2 - cw / 2, cy = H / 2 - ch / 2 + 10;
  const fstr = o.focus ?? marks[0]?.str, fi = fstr ? text.indexOf(fstr) : -1;
  const fl = fi < 0 ? 0 : Math.max(0, L.findIndex((l, i) => fi >= l.s && (i === L.length - 1 || fi < L[i + 1].s)));
  const fy = fi < 0 ? H / 2 : cy + 230 + fl * lh;
  const hit = marks.length ? Math.min(...marks.map(m => m.at)) : 99;
  camPush(ctx, W, H, t, { dur, from: 1.0, to: 1.1, fx: W / 2, fy: Math.min(H * .7, Math.max(H * .3, fy)), drift: 3, seed: seed % 5 });
  const sk = kick(t, hit, 6); ctx.translate(sk * .4, sk * .3);
  // push (L002): на ударном слове камера наезжает на строку с отметкой — [{ str, at }] или true (= marks); pushZ — крупность
  if (o.push) {
    const P = (o.push === true ? marks : o.push).map(m => { const i = text.indexOf(m.str); if (i < 0) return null;
      const li = Math.max(0, L.findIndex((l, j) => i >= l.s && (j === L.length - 1 || i < L[j + 1].s))), l = L[li];
      ctx.font = `600 ${size}px ${FONT.label}`; const e = Math.min(l.ln.length, i - l.s + m.str.length), xa = ctx.measureText(l.ln.slice(0, i - l.s)).width, xb = ctx.measureText(l.ln.slice(0, e)).width;
      return { at: m.at, x: cx + pad + (xa + xb) / 2, y: cy + 230 + li * lh, z: m.z ?? o.pushZ ?? 1.12 }; }).filter(Boolean).sort((a, b) => a.at - b.at);
    let q = [W / 2, H / 2], z = 1;
    for (const p of P) { const k = E.inOutCubic(clamp((t - p.at) / .45)); if (k <= 0) break;
      const px = o.pushSafe != null ? W / 2 : lerp(W / 2, p.x, .3);        // по горизонтали — к центру карточки (строка целиком в кадре); L003 pushSafe — строго по центру
      q = [lerp(q[0], px, k), lerp(q[1], p.y, k)]; z = lerp(z, p.z, k); }
    if (o.pushSafe != null) z = Math.min(z, (W - 2 * o.pushSafe) / (cw * 1.1));   // L003: карточка целиком в кадре с полем pushSafe (с учётом camPush 1.1)
    if (z !== 1) { ctx.translate(W / 2, H / 2); ctx.scale(z, z); ctx.translate(-q[0], -q[1]); }
  }
  // карточка: тёмная плита с тонкой янтарной кромкой, жёсткая тень
  ctx.fillStyle = 'rgba(2,3,8,.6)'; ctx.beginPath(); ctx.roundRect(cx + 18, cy + 24, cw, ch, 34); ctx.fill();
  ctx.fillStyle = '#121624'; ctx.beginPath(); ctx.roundRect(cx, cy, cw, ch, 34); ctx.fill();
  ctx.lineWidth = 4; ctx.strokeStyle = NOIR.ink; ctx.stroke();
  ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(242,169,78,.35)'; ctx.beginPath(); ctx.roundRect(cx + 8, cy + 8, cw - 16, ch - 16, 28); ctx.stroke();
  // шапка: кружок-аватар с инициалами, имя, дата
  const ini = author.split(/\s+/).filter(Boolean).map(w => w[0]).join('').slice(0, 2).toUpperCase();
  ctx.fillStyle = '#2a3554'; ctx.beginPath(); ctx.arc(cx + pad + 54, cy + 110, 54, 0, 6.283); ctx.fill();
  if (o.avatar) { ctx.save(); ctx.beginPath(); ctx.arc(cx + pad + 54, cy + 110, 52, 0, 6.283); ctx.clip(); o.avatar(ctx, cx + pad + 54, cy + 110, 54, t); ctx.restore(); }   // L002: рисунок героя вместо инициалов
  ctx.lineWidth = 4; ctx.strokeStyle = NOIR.ink; ctx.beginPath(); ctx.arc(cx + pad + 54, cy + 110, 54, 0, 6.283); ctx.stroke();
  if (!o.avatar) { ctx.fillStyle = NOIR.cream; ctx.font = `700 40px ${FONT.label}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(ini, cx + pad + 54, cy + 112); }
  const tag = o.tag ?? 'POST';                                         // L002: tag: '' — без служебной метки, имя по центру аватара
  ctx.fillStyle = NOIR.cream; ctx.textBaseline = 'middle'; ctx.textAlign = 'left'; ctx.font = `700 46px ${FONT.label}`; ctx.letterSpacing = '3px'; ctx.fillText(author, cx + pad + 136, tag ? cy + 96 : cy + 112); ctx.letterSpacing = '0px';
  if (tag) { ctx.font = `bold 30px ${FONT.type}`; ctx.fillStyle = 'rgba(241,230,204,.6)'; ctx.fillText(tag, cx + pad + 136, cy + 142); }
  if (date) { ctx.textAlign = 'right'; ctx.font = `bold 36px ${FONT.type}`; ctx.fillStyle = NOIR.amber; ctx.letterSpacing = '4px'; ctx.fillText(date, cx + cw - pad, cy + 100); ctx.letterSpacing = '0px'; ctx.textAlign = 'left'; }
  ctx.fillStyle = 'rgba(241,230,204,.15)'; ctx.fillRect(cx + pad, cy + 186, cw - pad * 2, 3);
  // текст: пословные пробеги с подсветкой; печатается по символам
  ctx.font = `600 ${size}px ${FONT.label}`; ctx.textBaseline = 'alphabetic';
  const range = m => { const i = text.indexOf(m.str); return i < 0 ? null : [i, i + m.str.length, m]; };
  const R = marks.map(range).filter(Boolean);
  let caret = null;
  L.forEach(({ ln, s }, li) => {
    const y = cy + 230 + li * lh + size * .35, x0 = cx + pad;
    const shown = clamp(n - s, 0, ln.length) | 0; if (shown <= 0) return;
    // границы пробегов: начала и концы отметок внутри строки
    const cuts = new Set([0, shown]); for (const [a, b] of R) { if (a - s > 0 && a - s < shown) cuts.add(a - s); if (b - s > 0 && b - s < shown) cuts.add(b - s); }
    const cs = [...cuts].sort((a, b) => a - b);
    for (let k = 0; k < cs.length - 1; k++) {
      const a = cs[k], b = cs[k + 1], seg = ln.slice(a, b), xa = x0 + ctx.measureText(ln.slice(0, a)).width, wseg = ctx.measureText(seg).width;
      const m = R.find(([ra, rb]) => s + a >= ra && s + a < rb), mk = m ? E.outCubic(clamp((t - m[2].at) / .3)) : 0;
      if (m && mk > 0 && m[2].kind === 'hi') {                       // янтарный маркер ведёт под словами
        const hx = xa - 6 + (wseg + 12) * mk;
        ctx.save(); ctx.fillStyle = 'rgba(247,190,60,.85)'; ctx.fillRect(xa - 6, y - size * .86, (wseg + 12) * mk, size * 1.08); ctx.restore();
        // под маркером — тёмный текст, впереди маркера — прежний кремовый (не гаснет во время «вайпа», ревью L002 С14)
        ctx.save(); ctx.beginPath(); ctx.rect(xa - 8, y - size * 1.2, hx - xa + 8, size * 1.8); ctx.clip(); ctx.fillStyle = '#1a120a'; ctx.fillText(seg, xa, y); ctx.restore();
        if (mk < 1) { ctx.save(); ctx.beginPath(); ctx.rect(hx, y - size * 1.2, wseg + 20, size * 1.8); ctx.clip(); ctx.fillStyle = NOIR.cream; ctx.fillText(seg, xa, y); ctx.restore(); }
      } else if (m && mk > 0 && m[2].kind === 'red') {               // красный текст со свечением и подчёркиванием
        ctx.save(); ctx.shadowColor = `rgba(${NOIR.redRGB},${(.9 * mk).toFixed(3)})`; ctx.shadowBlur = 26 * mk;
        ctx.fillStyle = mk >= 1 ? NOIR.redHi : `rgb(${Math.round(lerp(241, 236, mk))},${Math.round(lerp(230, 88, mk))},${Math.round(lerp(204, 68, mk))})`; ctx.fillText(seg, xa, y); ctx.restore();
        const uk = E.outCubic(clamp((t - m[2].at - .15) / .35));
        if (uk > 0 && seg.trim()) marker(ctx, partial(wobble([[xa, y + 14], [xa + wseg, y + 10]], 2.5, li * 7 + k, 10), uk), { w: 8 });
      } else { ctx.fillStyle = NOIR.cream; ctx.fillText(seg, xa, y); }
    }
    caret = [x0 + ctx.measureText(ln.slice(0, shown)).width + 6, y];
  });
  if (cursor && caret && Math.floor(t * 2.2) % 2 === 0) { ctx.fillStyle = NOIR.amber; ctx.fillRect(caret[0], caret[1] - size * .8, 6, size * .95); }
  ctx.restore();
  vignette(ctx, W, H, .62); grain(ctx, W, H, t, .07);
}

// ---------- телефон ----------
function stampOn(ctx, text, x, y, u, w0 = 380) {
  if (u <= 0) return;
  const k = u < .15 ? lerp(1.8, 1, E.outCubic(u / .15)) : 1;
  ctx.save(); ctx.translate(x, y); ctx.rotate(-.12); ctx.scale(k, k); ctx.globalAlpha = clamp(u / .06);
  ctx.font = `900 64px ${FONT.label}`; ctx.letterSpacing = '6px'; const w = Math.min(w0, ctx.measureText(text).width + 50);
  ctx.strokeStyle = NOIR.redHi; ctx.lineWidth = 8; ctx.strokeRect(-w / 2, -50, w, 100);
  ctx.fillStyle = NOIR.redHi; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 0, 4, w - 30); ctx.restore();
}
export function phoneScreen(ctx, t, o = {}) {
  const [W, H] = dims(ctx, o);
  const { header = '', feed = 0, insert = null, banner = null, bubbles = [], button = null, spinner = null, bar = null, image = null, stamp = null,
    dur = 3, bg = true, x = W / 2, y = H / 2 + 10, s = bg ? .84 : 1, seed = hashS(header + (insert?.label || '') + (button?.label || '')) } = o;
  ctx.save();
  if (bg) {
    wallBg(ctx, W, H, t, dur, seed);
    const hit = Math.min(insert?.at ?? 99, banner?.at ?? 99, button?.at ?? 99, stamp?.at ?? 99, bar?.at ?? 99, ...bubbles.map(b => b.at ?? 99));
    camPush(ctx, W, H, t, { dur, from: 1.0, to: 1.08, fx: x, fy: y, drift: 3, seed: seed % 7 });
    const sk = kick(t, hit, 5); ctx.translate(sk * .4, sk * .3);
  }
  const pw = 540, ph = 1000;
  ctx.translate(x, y); ctx.scale(s, s); ctx.translate(-pw / 2, -ph / 2);
  // корпус: чёрный с кромкой, жёсткая тень; экран
  ctx.fillStyle = 'rgba(2,3,8,.6)'; ctx.beginPath(); ctx.roundRect(22, 28, pw, ph, 70); ctx.fill();
  ctx.fillStyle = '#08090d'; ctx.beginPath(); ctx.roundRect(0, 0, pw, ph, 70); ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = '#2b2f3c'; ctx.stroke();
  const sx = 26, sy = 26, sw = pw - 52, sh = ph - 52;
  ctx.save(); ctx.beginPath(); ctx.roundRect(sx, sy, sw, sh, 50); ctx.clip();
  ctx.fillStyle = '#10141f'; ctx.fillRect(sx, sy, sw, sh);
  // шапка приложения: текстовая плашка
  ctx.fillStyle = '#1a2032'; ctx.fillRect(sx, sy, sw, 120);
  if (header) { ctx.fillStyle = NOIR.cream; ctx.font = `700 40px ${FONT.label}`; ctx.letterSpacing = '4px'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(header, sx + sw / 2, sy + 72, sw - 40); ctx.letterSpacing = '0px'; }
  ctx.fillStyle = '#05060a'; ctx.beginPath(); ctx.roundRect(sx + sw / 2 - 70, sy + 10, 140, 30, 15); ctx.fill();   // вырез камеры
  const top = sy + 140;
  if (image) {                                                       // размытая картинка: мягкие пятна без деталей
    const r = rng(seed); ctx.save(); ctx.filter = image.blur === false ? 'none' : 'blur(26px)';
    for (let i = 0; i < 14; i++) { ctx.fillStyle = `hsl(${(r() * 360) | 0},35%,${30 + r() * 30}%)`; ctx.beginPath(); ctx.arc(sx + r() * sw, top + r() * (sh - 160), 60 + r() * 120, 0, 6.283); ctx.fill(); }
    ctx.restore();
  }
  if (feed) {                                                        // лента: карточки-заглушки ползут вверх; вставка раздвигает ленту
    const ik = insert ? E.outBack(clamp((t - insert.at) / .35), 1.6) : 0, ih = 230, scroll = (t * 14) % 1000;
    let yy = top + 10 - (scroll % 260);
    for (let i = 0; i < feed + 2; i++) {
      if (insert && i === 1 && ik > 0) {                             // кубик-карточка
        const hh = ih * Math.min(1, ik);
        ctx.save(); ctx.translate(sx + sw / 2, yy + hh / 2); ctx.scale(Math.max(.01, ik), Math.max(.01, ik));
        ctx.fillStyle = '#20283e'; ctx.beginPath(); ctx.roundRect(-sw / 2 + 20, -ih / 2 + 8, sw - 40, ih - 16, 18); ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = NOIR.amber; ctx.stroke();
        ctx.fillStyle = '#05060a'; ctx.fillRect(-sw / 2 + 50, -60, 120, 120); ctx.strokeStyle = '#6a7392'; ctx.lineWidth = 4; ctx.strokeRect(-sw / 2 + 50, -60, 120, 120);
        ctx.fillStyle = NOIR.cream; ctx.font = `800 44px ${FONT.label}`; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText(insert.label, -sw / 2 + 200, 0, sw - 260);
        ctx.restore(); yy += hh;
      }
      ctx.fillStyle = '#181e2e'; ctx.beginPath(); ctx.roundRect(sx + 20, yy + 8, sw - 40, 244, 18); ctx.fill();
      ctx.fillStyle = '#2b3348'; ctx.beginPath(); ctx.arc(sx + 70, yy + 60, 30, 0, 6.283); ctx.fill();
      for (let j = 0; j < 4; j++) { ctx.fillStyle = j ? '#262d42' : '#3a4360'; ctx.fillRect(sx + 120, yy + 42 + j * 44, (sw - 180) * (j === 3 ? .55 : .9 - j * .07), 18); }
      yy += 260;
    }
  }
  bubbles.forEach((b, i) => {                                        // пузыри чата
    const k = E.outBack(clamp((t - (b.at ?? 0)) / .3), 1.7); if (k <= 0) return;
    ctx.font = `600 34px ${FONT.label}`; const lines = wrap(ctx, b.text, sw - 160), bw = Math.max(...lines.map(l => ctx.measureText(l).width)) + 50, bh = 30 + lines.length * 44 + (b.from ? 40 : 0);
    const bx = b.side === 'r' ? sx + sw - 30 - bw : sx + 30, by = top + 200 + i * 230;
    ctx.save(); ctx.translate(bx + (b.side === 'r' ? bw : 0), by); ctx.scale(k, k); ctx.translate(-(b.side === 'r' ? bw : 0), 0);
    ctx.fillStyle = b.side === 'r' ? '#3b5d8f' : '#252c40'; ctx.beginPath(); ctx.roundRect(0, 0, bw, bh, 26); ctx.fill();
    ctx.textAlign = 'left'; ctx.textBaseline = 'top';
    if (b.from) { ctx.fillStyle = NOIR.amber; ctx.font = `700 26px ${FONT.label}`; ctx.fillText(b.from, 25, 16); }
    ctx.fillStyle = NOIR.cream; ctx.font = `600 34px ${FONT.label}`; lines.forEach((l, j) => ctx.fillText(l, 25, 18 + (b.from ? 40 : 0) + j * 44));
    ctx.restore();
  });
  if (bar) {                                                          // полоска лимита
    const k = E.inOutCubic(clamp((t - bar.at) / .5)), f = lerp(bar.from ?? 1, bar.to ?? .5, k), by = top + 260;
    if (bar.label) { ctx.fillStyle = NOIR.cream; ctx.font = `700 34px ${FONT.label}`; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'; ctx.fillText(bar.label, sx + 40, by - 30, sw - 80); }
    ctx.fillStyle = '#232a3d'; ctx.beginPath(); ctx.roundRect(sx + 40, by, sw - 80, 50, 25); ctx.fill();
    ctx.fillStyle = k > 0 ? NOIR.amber : '#6fcf7a'; ctx.beginPath(); ctx.roundRect(sx + 40, by, (sw - 80) * f, 50, 25); ctx.fill();
  }
  if (spinner && t >= spinner.at) {                                  // колесо загрузки
    const cxs = sx + sw / 2, cys = top + (sh - 140) * .42, a = (t - spinner.at) * 7;
    ctx.save(); ctx.lineCap = 'round'; ctx.lineWidth = 16; ctx.strokeStyle = '#2b3348'; ctx.beginPath(); ctx.arc(cxs, cys, 80, 0, 6.283); ctx.stroke();
    ctx.strokeStyle = NOIR.cream; ctx.beginPath(); ctx.arc(cxs, cys, 80, a, a + 1.9); ctx.stroke(); ctx.restore();
  }
  if (button) {                                                       // кнопка внизу: нажатие в at
    const pr = t >= button.at && t < button.at + .25 ? .94 : 1, bx = sx + 50, by = sy + sh - 200, bw = sw - 100, bh = 120;
    ctx.save(); ctx.translate(bx + bw / 2, by + bh / 2); ctx.scale(pr, pr);
    ctx.fillStyle = t >= button.at ? '#4a5470' : NOIR.amber; ctx.beginPath(); ctx.roundRect(-bw / 2, -bh / 2, bw, bh, 30); ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = NOIR.ink; ctx.stroke();
    ctx.fillStyle = '#120c06'; ctx.font = `800 46px ${FONT.label}`; ctx.letterSpacing = '4px'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(button.label, 0, 2, bw - 40); ctx.restore();
    if (t >= button.at && t < button.at + .6) { const u = (t - button.at) / .6; ctx.save(); ctx.globalAlpha = .5 * (1 - u); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(bx + bw / 2, by + bh / 2, 40 + 120 * u, 0, 6.283); ctx.fill(); ctx.restore(); }
  }
  if (banner) {                                                       // уведомление выпадает сверху
    const k = E.outBack(clamp((t - banner.at) / .35), 1.5);
    if (k > 0) { const by = lerp(sy - 180, sy + 140, k);
      ctx.fillStyle = 'rgba(232,219,187,.97)'; ctx.beginPath(); ctx.roundRect(sx + 20, by, sw - 40, 130, 24); ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = NOIR.ink; ctx.stroke();
      ctx.fillStyle = '#1a120a'; ctx.font = `800 38px ${FONT.label}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(banner.text, sx + sw / 2, by + 66, sw - 90); }
  }
  if (stamp) stampOn(ctx, stamp.text, sx + sw / 2, top + (sh - 140) * .42, t - stamp.at);
  ctx.restore();
  // блик на стекле
  const gl = ctx.createLinearGradient(0, 0, pw, ph); gl.addColorStop(0, 'rgba(255,255,255,.07)'); gl.addColorStop(.4, 'rgba(255,255,255,0)'); ctx.fillStyle = gl; ctx.beginPath(); ctx.roundRect(sx, sy, sw, sh, 50); ctx.fill();
  ctx.restore();
  if (bg) { vignette(ctx, W, H, .62); grain(ctx, W, H, t, .07); }
}
