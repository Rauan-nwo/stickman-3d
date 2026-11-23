// templates/gauges.js: весы, линия прибыли и листок календаря (стиль «Стикман Нуар», 1920x1080). Добавлено для L002.
//   scaleShot(ctx, t, { left: { label, w, r }, right: { label, w, at }, dur })
//     весы на стойке под лампой; на левой чаше груз-шар с надписью (r — радиус), правый груз падает в чашу в right.at —
//     коромысло качается с перелётом к новому равновесию (наклон — по разнице весов w); без right.at правый груз стоит с начала
//   profitChart(ctx, t, { at, dur, from, to })
//     красная зона снизу, зелёная сверху, линия рисуется слева направо и пересекает ноль ровно в at — зелёная зона вспыхивает,
//     линия становится зелёной; from/to — уровни начала и конца (доли высоты от нуля, по умолчанию −0.8 и +0.45)
//   calendarPage(ctx, t, { pages: ['2014', '2015'], tearAt: [t1], dropAt, sub })
//     отрывной календарь на стене: в tearAt[i] листок i отрывается и улетает, под ним — следующий; dropAt — первый листок
//     падает на гвоздь в это время (до него — пустой гвоздь)
import { clamp, lerp, E } from '../core/ease.js';
import { NOIR, FONT, dims, camPush, kick, vignette, grain, motes, lampPool, coldShade, paperTexture, wrap, hashS } from './noir.js';

function wall(ctx, W, H, t, dur, seed) {
  ctx.save(); camPush(ctx, W, H, t, { dur, to: 1.03, drift: 3, seed });
  ctx.fillStyle = '#1a1424'; ctx.fillRect(-80, -80, W + 160, H + 160);
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#1b1d2e'); g.addColorStop(.7, '#141626'); g.addColorStop(.71, '#2a1a14'); g.addColorStop(1, '#170d09');
  ctx.fillStyle = g; ctx.fillRect(-80, -80, W + 160, H + 160); ctx.fillStyle = NOIR.ink; ctx.fillRect(-80, H * .705, W + 160, 8);
  lampPool(ctx, W * .5, H * .1, H * 1.0, 1.15); coldShade(ctx, W, H, .75);
  ctx.restore();
  motes(ctx, W, H, t, { n: 28, x0: W * .2, x1: W * .8, y1: H * .7, k: .25, seed });
}
// подпись: кремовая надпись с контуром тушью, переносится по ширине maxW
function label(ctx, text, x, y, size, maxW, fill = NOIR.cream) {
  ctx.font = `800 ${size}px ${FONT.label}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const lines = wrap(ctx, text, maxW);
  lines.forEach((l, i) => { const yy = y + (i - (lines.length - 1) / 2) * size * 1.15;
    ctx.lineJoin = 'round'; ctx.lineWidth = size * .14; ctx.strokeStyle = NOIR.ink; ctx.strokeText(l, x, yy); ctx.fillStyle = fill; ctx.fillText(l, x, yy); });
  return lines.length;
}

export function scaleShot(ctx, t, o = {}) {
  const [W, H] = dims(ctx, o);
  const { left = {}, right = {}, dur = 3, max = .3, seed = hashS((left.label || '') + (right.label || '')) } = o;
  const wL = left.w ?? 1, wR = right.w ?? 1, tR = right.at ?? -1;
  const ang = w2 => clamp((w2 - wL) / Math.max(1e-6, w2 + wL), -1, 1) * max;      // >0 — правая чаша ниже
  const a0 = ang(0), a1 = ang(wR), u = t - tR;
  // L002 slam: тяжёлый груз роняет чашу до упора — удар и короткий отскок, коромысло не перелетает упор
  const th = tR < 0 || u >= 0 ? (tR < 0 ? a1 : o.slam ? a1 - (a1 - a0) * (u < .12 ? 1 - E.inCubic(u / .12) : .12 * Math.exp(-(u - .12) * 7) * Math.abs(Math.sin((u - .12) * 14))) : a1 + (a0 - a1) * Math.exp(-u * 3.2) * Math.cos(u * 9)) : a0;
  if (o.cradle) return scaleCradle(ctx, t, o, W, H, th, tR, dur, seed);
  ctx.save();
  wall(ctx, W, H, t, dur, seed);
  camPush(ctx, W, H, t, { dur, from: 1.0, to: 1.07, fx: W / 2, fy: H * .5, drift: 3, seed: 2 });
  const sk = kick(t, tR, 8); ctx.translate(sk * .5, sk * .3);
  const px = W / 2, py = H * .3, L = 440;
  // стойка и основание
  ctx.fillStyle = 'rgba(2,3,8,.5)'; ctx.fillRect(px - 12 + 16, py + 20, 24, H * .62 - py + 10);
  ctx.fillStyle = '#b8892e'; ctx.strokeStyle = NOIR.ink; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.rect(px - 14, py, 28, H * .66 - py); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.roundRect(px - 200, H * .66, 400, 46, 12); ctx.fill(); ctx.stroke();
  // коромысло
  const ends = [-1, 1].map(sd => [px + Math.cos(th) * L * sd, py + Math.sin(th) * L * sd]);
  ctx.save(); ctx.translate(px, py); ctx.rotate(th); ctx.fillStyle = '#d4a548'; ctx.beginPath(); ctx.roundRect(-L - 20, -14, 2 * L + 40, 28, 14); ctx.fill(); ctx.stroke(); ctx.restore();
  ctx.fillStyle = '#e9c66a'; ctx.beginPath(); ctx.arc(px, py, 26, 0, 6.283); ctx.fill(); ctx.stroke();
  // чаши: висят вертикально на трёх нитях; грузы
  ends.forEach(([ex, ey], i) => {
    const cy = ey + 230, side = i ? right : left;
    ctx.strokeStyle = '#8a6a2a'; ctx.lineWidth = 4; for (const dx of [-140, 0, 140]) { ctx.beginPath(); ctx.moveTo(ex, ey); ctx.lineTo(ex + dx, cy); ctx.stroke(); }
    // груз (до чаши — чтобы чаша перекрывала низ)
    const fall = i && tR >= 0 ? clamp((t - (tR - .3)) / .3) : 1;
    if (fall > 0 && side.label) {
      const r = Math.min(170, side.r ?? 120), gy = lerp(cy - r - 700, cy - r + 10, E.inCubic(fall));
      ctx.save(); ctx.fillStyle = 'rgba(2,3,8,.45)'; ctx.beginPath(); ctx.arc(ex + 14, gy + 18, r, 0, 6.283); ctx.fill();
      const g = ctx.createRadialGradient(ex - r * .35, gy - r * .4, 0, ex, gy, r); g.addColorStop(0, side.col?.[0] ?? '#4a5878'); g.addColorStop(1, side.col?.[1] ?? '#1d2438');   // col: [свет, тень] шара (L002)
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(ex, gy, r, 0, 6.283); ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = NOIR.ink; ctx.stroke();
      label(ctx, side.label, ex, gy, side.size ?? Math.max(30, Math.min(72, r * .42)), Math.max(r * 1.7, 260));
      ctx.restore();
    }
    ctx.fillStyle = '#c99a3c'; ctx.strokeStyle = NOIR.ink; ctx.lineWidth = 5; ctx.beginPath(); ctx.ellipse(ex, cy, 170, 34, 0, 0, Math.PI); ctx.lineTo(ex - 170, cy); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(ex, cy, 170, 16, 0, 0, 6.283); ctx.fillStyle = '#e9c66a'; ctx.fill(); ctx.stroke();
  });
  ctx.restore();
  vignette(ctx, W, H, .62); grain(ctx, W, H, t, .07);
}

// L002 cradle: весы-«люлька» — длинные подвесы сходятся к крюку высоко над грузом, груз лежит В чаше между стропами
// (стропы перед грузом), чаша ниже груза; основание на полу; подпись груза — в шаре одной строкой, кегль под ширину
function scaleCradle(ctx, t, o, W, H, th, tR, dur, seed) {
  const { left = {}, right = {} } = o, rL = Math.min(170, left.r ?? 120), rR = Math.min(170, right.r ?? 120);
  const px = W / 2, py = H * .21, L = o.L ?? 360, hang = 2 * Math.max(rL, rR) + 70, PW = Math.max(rL, rR) + 40, fy = H * .8;
  ctx.save();
  wall(ctx, W, H, t, dur, seed);
  camPush(ctx, W, H, t, { dur, from: 1.0, to: 1.05, fx: W / 2, fy: H * .5, drift: 3, seed: 2 });
  const sk = kick(t, tR + .1, 10); ctx.translate(sk * .5, sk * .3);
  ctx.fillStyle = 'rgba(2,3,8,.5)'; ctx.fillRect(px - 12 + 16, py + 20, 24, fy - py);
  ctx.fillStyle = '#b8892e'; ctx.strokeStyle = NOIR.ink; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.rect(px - 14, py, 28, fy - py); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.roundRect(px - 220, fy, 440, 46, 12); ctx.fill(); ctx.stroke();
  const ends = [-1, 1].map(sd => [px + Math.cos(th) * L * sd, py + Math.sin(th) * L * sd]);
  ctx.save(); ctx.translate(px, py); ctx.rotate(th); ctx.fillStyle = '#d4a548'; ctx.beginPath(); ctx.roundRect(-L - 20, -14, 2 * L + 40, 28, 14); ctx.fill(); ctx.stroke(); ctx.restore();
  ctx.fillStyle = '#e9c66a'; ctx.beginPath(); ctx.arc(px, py, 26, 0, 6.283); ctx.fill(); ctx.stroke();
  ends.forEach(([ex, ey], i) => {
    const side = i ? right : left, r = i ? rR : rL, cy = ey + hang;
    // крюк на конце коромысла
    ctx.strokeStyle = NOIR.ink; ctx.lineWidth = 5; ctx.fillStyle = '#e9c66a'; ctx.beginPath(); ctx.arc(ex, ey, 11, 0, 6.283); ctx.fill(); ctx.stroke();
    // груз: падает сверху в чашу (до чаши и строп — стропы и кромка чаши перед ним)
    const fall = i && tR >= 0 ? clamp((t - (tR - .3)) / .3) : 1;
    if (fall > 0 && side.label) {
      const gy = lerp(cy - r - 700, cy - r + 6, E.inCubic(fall));
      ctx.save(); ctx.beginPath(); ctx.rect(ex - 400, cy - 900, 800, 900 + 6); ctx.clip();
      ctx.fillStyle = 'rgba(2,3,8,.45)'; ctx.beginPath(); ctx.arc(ex + 14, gy + 18, r, 0, 6.283); ctx.fill();
      const g = ctx.createRadialGradient(ex - r * .35, gy - r * .4, 0, ex, gy, r); g.addColorStop(0, side.col?.[0] ?? '#4a5878'); g.addColorStop(1, side.col?.[1] ?? '#1d2438');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(ex, gy, r, 0, 6.283); ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = NOIR.ink; ctx.stroke();
      const lines = String(side.label).split(/\n/), fz0 = side.size ?? Math.max(30, Math.min(64, r * .42));
      ctx.font = `800 ${fz0}px ${FONT.label}`; const mw = Math.max(...lines.map(l => ctx.measureText(l).width)), fz = Math.min(fz0, fz0 * r * 1.62 / mw);
      lines.forEach((l, j) => label(ctx, l, ex, gy + (j - (lines.length - 1) / 2) * fz * 1.12, fz, 4000));
      ctx.restore();
    }
    // стропы: от крюка к кромке чаши — перед грузом
    ctx.strokeStyle = '#8a6a2a'; ctx.lineWidth = 4; for (const dx of [-PW, PW]) { ctx.beginPath(); ctx.moveTo(ex, ey); ctx.lineTo(ex + dx, cy); ctx.stroke(); }
    ctx.fillStyle = '#c99a3c'; ctx.strokeStyle = NOIR.ink; ctx.lineWidth = 5; ctx.beginPath(); ctx.ellipse(ex, cy, PW, 34, 0, 0, Math.PI); ctx.lineTo(ex - PW, cy); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(ex, cy, PW, 10, 0, 0, Math.PI); ctx.fillStyle = '#e9c66a'; ctx.fill(); ctx.stroke();
  });
  ctx.restore();
  vignette(ctx, W, H, .62); grain(ctx, W, H, t, .07);
}

export function profitChart(ctx, t, o = {}) {
  if (o.seq || o.bars) return seqChart(ctx, t, o);   // L003 (FIX_2, опция): ряд от базовой линии, цвет каждого участка по его наклону; столбики
  const [W, H] = dims(ctx, o);
  const { at = 1.5, dur = 3, from = -.8, to = .45, mid = 0, seed = 17 } = o;   // L003 (аддитивно): mid — значение в точке перелома (по умолчанию 0, как было)
  const x0 = W * .14, x1 = W * .86, y0 = H * .14, y1 = H * .86, zy = lerp(y0, y1, .45), cross = .74;
  const yOf = v => (v >= 0 ? lerp(zy, y0, v) : lerp(zy, y1, -v));
  // кривая: глубоко в красном, ползёт вверх рывками, ноль — на доле cross ширины
  const N = 60, pts = [];
  for (let i = 0; i <= N; i++) { const u = i / N, base = u < cross ? lerp(from, mid, Math.pow(u / cross, 1.6)) : lerp(mid, to, (u - cross) / (1 - cross));
    pts.push([lerp(x0, x1, u), yOf(base + .05 * Math.sin(u * 23 + 1) * (1 - u))]); }
  const prog = t < at ? cross * clamp(t / Math.max(.05, at)) : cross + (1 - cross) * E.outCubic(clamp((t - at) / .6));
  const down = to < mid, won = t >= at && !down, gk = down ? 0 : E.outCubic(clamp((t - at) / .4));
  // L003: цвет участков по направлению — падение красным, рост зелёным; до перелома: падает/в минусе — красный, иначе кремовый
  const cA = from > mid || from < 0 ? NOIR.redHi : NOIR.cream, cB = down ? NOIR.redHi : '#6fcf7a';
  ctx.save();
  wall(ctx, W, H, t, dur, seed);
  camPush(ctx, W, H, t, { dur, from: 1.0, to: 1.08, fx: lerp(x0, x1, cross), fy: zy, drift: 3, seed: 4 });
  const sk = kick(t, at, 8); ctx.translate(sk * .5, sk * .3);
  // доска графика
  ctx.fillStyle = 'rgba(2,3,8,.55)'; ctx.fillRect(x0 - 60 + 18, y0 - 60 + 24, x1 - x0 + 120, y1 - y0 + 120);
  ctx.fillStyle = '#0f1420'; ctx.fillRect(x0 - 60, y0 - 60, x1 - x0 + 120, y1 - y0 + 120); ctx.lineWidth = 5; ctx.strokeStyle = NOIR.ink; ctx.strokeRect(x0 - 60, y0 - 60, x1 - x0 + 120, y1 - y0 + 120);
  ctx.fillStyle = `rgba(${NOIR.redRGB},.22)`; ctx.fillRect(x0, zy, x1 - x0, y1 - zy);
  ctx.fillStyle = `rgba(80,200,110,${(.1 + .22 * gk).toFixed(3)})`; ctx.fillRect(x0, y0, x1 - x0, zy - y0);
  ctx.strokeStyle = 'rgba(241,230,204,.12)'; ctx.lineWidth = 2; for (let i = 1; i < 8; i++) { const x = lerp(x0, x1, i / 8); ctx.beginPath(); ctx.moveTo(x, y0); ctx.lineTo(x, y1); ctx.stroke(); }
  ctx.strokeStyle = 'rgba(241,230,204,.7)'; ctx.lineWidth = 4; ctx.setLineDash([18, 12]); ctx.beginPath(); ctx.moveTo(x0, zy); ctx.lineTo(x1, zy); ctx.stroke(); ctx.setLineDash([]);
  ctx.fillStyle = 'rgba(241,230,204,.8)'; ctx.font = `bold 44px ${FONT.type}`; ctx.textAlign = 'right'; ctx.textBaseline = 'middle'; ctx.fillText('0', x0 - 18, zy);
  // линия
  const n = Math.max(2, Math.round(prog * N) + 1), pp = pts.slice(0, n);
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  ctx.beginPath(); pp.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.strokeStyle = NOIR.ink; ctx.lineWidth = 18; ctx.stroke();
  // цвет по участкам (ревью L002 С15): до перелома (ноль) — красный, после — зелёный; прошлый участок не перекрашивается
  const ic = Math.round(cross * N), red = pp.slice(0, Math.min(pp.length, ic + 1)), grn = pp.length > ic ? pp.slice(ic) : [];
  ctx.beginPath(); red.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.strokeStyle = cA; ctx.lineWidth = 10; ctx.stroke();
  if (grn.length > 1) { ctx.beginPath(); grn.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.strokeStyle = cB; ctx.lineWidth = 10; ctx.stroke(); }
  if (o.title) { ctx.save(); ctx.font = `bold 46px ${FONT.type}`; ctx.letterSpacing = '6px'; ctx.textAlign = o.titleIn ? 'right' : 'left'; ctx.textBaseline = 'middle'; ctx.fillStyle = NOIR.amber; ctx.fillText(o.title, o.titleIn ? x1 - 20 : x0, o.titleIn ? y0 + 40 : y0 - 24, x1 - x0); ctx.restore(); }   // L003: titleIn — внутри рамки   // подпись: чей график
  const hd = pp[pp.length - 1]; ctx.fillStyle = pp.length > Math.round(cross * N) + 1 ? cB : cA; ctx.strokeStyle = NOIR.ink; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(hd[0], hd[1], 16, 0, 6.283); ctx.fill(); ctx.stroke();
  // L003: флажок у конца линии (o.flag = { text, at }) — стоит с начала, линия доходит до него; tag — табличка у конца линии на своём слове
  const end = pts[N];
  if (o.flag) { const fx = end[0], fy = end[1]; ctx.strokeStyle = NOIR.cream; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(fx, fy); ctx.lineTo(fx, fy - 190); ctx.stroke();
    ctx.fillStyle = NOIR.redHi; ctx.strokeStyle = NOIR.ink; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(fx, fy - 190); ctx.lineTo(fx - 170, fy - 150); ctx.lineTo(fx, fy - 110); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.font = `bold 44px ${FONT.type}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = NOIR.cream; ctx.fillText(o.flag.text, fx - 70, fy - 150, 150); }
  if (o.tag && t >= o.tag.at) { const u = E.outCubic(clamp((t - o.tag.at) / .3)), tx = Math.min(end[0] - 40, x1 - 40), ty = down ? lerp(zy, end[1], .5) - 80 * (1 - u) : end[1] + 90;
    ctx.save(); ctx.globalAlpha = clamp((t - o.tag.at) / .1); ctx.font = `bold 56px ${FONT.type}`; const tw = ctx.measureText(o.tag.text).width + 50;
    ctx.fillStyle = down ? '#3a0f0c' : '#0f2a16'; ctx.strokeStyle = down ? NOIR.redHi : '#6fcf7a'; ctx.lineWidth = 5; ctx.beginPath(); ctx.roundRect(tx - tw, ty - 40, tw, 80, 8); ctx.fill(); ctx.stroke();
    ctx.fillStyle = NOIR.cream; ctx.textAlign = 'right'; ctx.textBaseline = 'middle'; ctx.fillText(o.tag.text, tx - 25, ty + 2); ctx.restore(); }
  if (won) { const u = clamp((t - at) / .5); ctx.strokeStyle = `rgba(111,207,122,${(1 - u).toFixed(3)})`; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(lerp(x0, x1, cross), zy, 30 + 160 * u, 0, 6.283); ctx.stroke(); }
  ctx.restore();
  vignette(ctx, W, H, .62); grain(ctx, W, H, t, .07);
}

// L003 seqChart: значения ≥ 0 от базовой линии внизу (никакой красной «минусовой» зоны). o.seq = { pts: [[u, v]…], seg: [[t0, t1]…] } —
//   участок i (от узла i к i+1) рисуется за [t0, t1]; рост — зелёный, падение — красный, ровно — кремовый. o.tags = [{ text, i, at }] — табличка
//   у узла i на своём слове (над узлом при росте, под ним при падении); o.pin = { text, i, at } — флажок, воткнутый в узел.
//   o.bars = { items: [{ v, v0, at }], tag: { text, i, at } } — столбики: столбик растёт от v0 к v в at (зелёный), остальные — кремовые.
function seqChart(ctx, t, o) {
  const [W, H] = dims(ctx, o);
  const { dur = 3, seed = 17 } = o;
  const x0 = W * .14, x1 = W * .86, y0 = H * .14, y1 = H * .86, GR = '#6fcf7a', RD = NOIR.redHi;
  const P = ([u, v]) => [lerp(x0, x1, u), lerp(y1, y0, v)];
  ctx.save();
  wall(ctx, W, H, t, dur, seed);
  camPush(ctx, W, H, t, { dur, from: 1.0, to: 1.05, fx: W / 2, fy: H / 2, drift: 3, seed: 4 });
  ctx.fillStyle = 'rgba(2,3,8,.55)'; ctx.fillRect(x0 - 60 + 18, y0 - 60 + 24, x1 - x0 + 120, y1 - y0 + 120);
  ctx.fillStyle = '#0f1420'; ctx.fillRect(x0 - 60, y0 - 60, x1 - x0 + 120, y1 - y0 + 120); ctx.lineWidth = 5; ctx.strokeStyle = NOIR.ink; ctx.strokeRect(x0 - 60, y0 - 60, x1 - x0 + 120, y1 - y0 + 120);
  ctx.strokeStyle = 'rgba(241,230,204,.1)'; ctx.lineWidth = 2;
  for (let i = 1; i < 8; i++) { const x = lerp(x0, x1, i / 8); ctx.beginPath(); ctx.moveTo(x, y0); ctx.lineTo(x, y1); ctx.stroke(); }
  for (let i = 1; i < 4; i++) { const y = lerp(y0, y1, i / 4); ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x1, y); ctx.stroke(); }
  ctx.strokeStyle = 'rgba(241,230,204,.7)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x0, y1); ctx.lineTo(x1, y1); ctx.stroke();   // базовая линия
  if (o.title) { ctx.save(); ctx.font = `bold 46px ${FONT.type}`; ctx.letterSpacing = '6px'; ctx.textAlign = 'right'; ctx.textBaseline = 'middle'; ctx.fillStyle = NOIR.amber; ctx.fillText(o.title, x1 - 20, y0 + 40); ctx.restore(); }
  const box = (text, x, y, col, bg, a) => { ctx.save(); ctx.globalAlpha = a; ctx.font = `bold 56px ${FONT.type}`; const tw = ctx.measureText(text).width + 50;
    const bx = clamp(x - tw / 2, x0 - 40, x1 + 40 - tw), by = clamp(y - 40, y0 - 40, y1 - 40);
    ctx.fillStyle = bg; ctx.strokeStyle = col; ctx.lineWidth = 5; ctx.beginPath(); ctx.roundRect(bx, by, tw, 80, 8); ctx.fill(); ctx.stroke();
    ctx.fillStyle = NOIR.cream; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, bx + tw / 2, by + 42); ctx.restore(); };
  const colOf = dv => (dv > .03 ? GR : dv < -.03 ? RD : NOIR.cream), bgOf = dv => (dv < -.03 ? '#3a0f0c' : '#0f2a16');
  if (o.bars) {
    const B = o.bars.items, n = B.length, bw = (x1 - x0) / (n * 1.6);
    B.forEach((b, i) => { const k = b.at == null ? 1 : E.outBack(clamp((t - b.at) / .5), 1.2), v = b.at == null ? b.v : lerp(b.v0 ?? 0, b.v, k);
      const cx = lerp(x0, x1, (i + .5) / n), yt = lerp(y1, y0, Math.max(0, v));
      ctx.fillStyle = b.at != null && t >= b.at ? GR : 'rgba(241,230,204,.75)'; ctx.strokeStyle = NOIR.ink; ctx.lineWidth = 5; ctx.fillRect(cx - bw / 2, yt, bw, y1 - yt); ctx.strokeRect(cx - bw / 2, yt, bw, y1 - yt); });
    const g = o.bars.tag; if (g && t >= g.at) { const b = B[g.i], cx = lerp(x0, x1, (g.i + .5) / n); box(g.text, cx, lerp(y1, y0, b.v) - 70, GR, '#0f2a16', clamp((t - g.at) / .15)); }
  } else {
    const { pts, seg } = o.seq, line = [], cols = [];
    for (let i = 0; i < seg.length; i++) {
      const [ta, tb] = seg[i], k = t <= ta ? 0 : t >= tb ? 1 : (i ? E.outCubic : (x => x))((t - ta) / Math.max(.05, tb - ta)); if (k <= 0) break;
      const A = pts[i], Bp = pts[i + 1], m = Math.max(2, Math.ceil(24 * k)), sub = [];
      for (let j = 0; j <= m; j++) { const q = k * j / m, ys = (1 - Math.cos(Math.PI * q)) / 2; sub.push(P([lerp(A[0], Bp[0], q), lerp(A[1], Bp[1], ys)])); }
      line.push(sub); cols.push(colOf(Bp[1] - A[1]));
    }
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    line.forEach(sub => { ctx.beginPath(); sub.forEach(([x, y], j) => (j ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.strokeStyle = NOIR.ink; ctx.lineWidth = 18; ctx.stroke(); });
    line.forEach((sub, i) => { ctx.beginPath(); sub.forEach(([x, y], j) => (j ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.strokeStyle = cols[i]; ctx.lineWidth = 10; ctx.stroke(); });
    if (line.length) { const sub = line[line.length - 1], hd = sub[sub.length - 1]; ctx.fillStyle = cols[cols.length - 1]; ctx.strokeStyle = NOIR.ink; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(hd[0], hd[1], 16, 0, 6.283); ctx.fill(); ctx.stroke(); }
    const pin = o.pin; if (pin && t >= pin.at) { const u = E.outBack(clamp((t - pin.at) / .3), 1.4), [px, py] = P(pts[pin.i]), top = py - 200 + (1 - u) * -160;
      ctx.globalAlpha = clamp((t - pin.at) / .1); ctx.strokeStyle = NOIR.cream; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(px, py - (1 - u) * 160); ctx.lineTo(px, top); ctx.stroke();
      ctx.font = `bold 50px ${FONT.type}`; const fw = ctx.measureText(pin.text).width + 40; ctx.fillStyle = '#0f2a16'; ctx.strokeStyle = GR; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.rect(px, top, fw, 70); ctx.fill(); ctx.stroke(); ctx.fillStyle = NOIR.cream; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(pin.text, px + fw / 2, top + 37); ctx.globalAlpha = 1; }
    for (const g of o.tags || []) { if (t < g.at) continue; const [px, py] = P(pts[g.i]), dv = pts[g.i][1] - pts[Math.max(0, g.i - 1)][1];
      const u = clamp((t - g.at) / .5); ctx.strokeStyle = dv < -.03 ? `rgba(240,90,70,${(1 - u).toFixed(3)})` : `rgba(111,207,122,${(1 - u).toFixed(3)})`; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(px, py, 30 + 120 * u, 0, 6.283); ctx.stroke();
      box(g.text, px - 120, dv < -.03 ? py + 90 : py - 90, colOf(dv) === NOIR.cream ? GR : colOf(dv), bgOf(dv), clamp((t - g.at) / .12)); }
  }
  ctx.restore();
  vignette(ctx, W, H, .62); grain(ctx, W, H, t, .07);
}

export function calendarPage(ctx, t, o = {}) {
  const [W, H] = dims(ctx, o);
  const { pages = [''], tearAt = [], dropAt = null, sub = '', dur = 3, seed = hashS(pages.join()) } = o;
  const pw = 640, ph = 720, cx = W / 2, cy = H * .53;
  let cur = 0; tearAt.forEach(ta => { if (t >= ta + .4) cur++; });
  cur = Math.min(cur, pages.length - 1);
  const hit = Math.min(dropAt ?? 99, ...tearAt);
  ctx.save();
  wall(ctx, W, H, t, dur, seed);
  camPush(ctx, W, H, t, { dur, from: 1.0, to: 1.07, fx: cx, fy: cy, drift: 3, seed: 3 });
  const sk = kick(t, hit, 6); ctx.translate(sk * .5, sk * .3);
  ctx.fillStyle = '#6a6f80'; ctx.beginPath(); ctx.arc(cx, cy - ph / 2 - 40, 10, 0, 6.283); ctx.fill();          // гвоздь
  const page = (txt, x, y, rot, a) => {
    ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.rotate(rot);
    ctx.fillStyle = 'rgba(2,3,8,.55)'; ctx.fillRect(-pw / 2 + 16, -ph / 2 + 22, pw, ph);
    ctx.drawImage(paperTexture(pw, ph, seed % 97), -pw / 2, -ph / 2); ctx.lineWidth = 5; ctx.strokeStyle = NOIR.ink; ctx.strokeRect(-pw / 2, -ph / 2, pw, ph);
    ctx.fillStyle = NOIR.red; ctx.fillRect(-pw / 2, -ph / 2, pw, 150); ctx.strokeRect(-pw / 2, -ph / 2, pw, 150);
    for (const dx of [-200, -70, 70, 200]) { ctx.fillStyle = '#16121a'; ctx.beginPath(); ctx.arc(dx, -ph / 2 + 36, 13, 0, 6.283); ctx.fill(); }
    if (sub) { ctx.fillStyle = NOIR.cream; ctx.font = `bold 46px ${FONT.type}`; ctx.letterSpacing = '8px'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(sub, 0, -ph / 2 + 100); ctx.letterSpacing = '0px'; }
    ctx.font = `800 ${txt.length > 5 ? 150 : 230}px ${FONT.display}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = 'rgba(16,26,62,.25)'; ctx.fillText(txt, 8, 90, pw - 60); ctx.fillStyle = '#231a14'; ctx.fillText(txt, 0, 80, pw - 60);
    ctx.restore();
  };
  const dk = dropAt == null ? 1 : E.outBack(clamp((t - dropAt) / .35), 1.4);
  if (dk > 0) {
    if (cur + 1 < pages.length) page(pages[cur + 1], cx, cy, 0, 1);                                              // следующий листок под текущим
    const ta = tearAt[cur], u = ta == null ? 0 : clamp((t - ta) / .4);
    const yy = lerp(cy - 600, cy, dk);
    page(pages[cur], cx + u * u * 900, yy - u * 320 + u * u * 500, u * .9, 1 - u * u);
  }
  ctx.restore();
  vignette(ctx, W, H, .62); grain(ctx, W, H, t, .07);
}
