// templates/gilded.js: приборы облика «Gilded 1869» (L007; 1920x1080) — табло цены, настенные часы, рамка газетной гравюры «мы представляем».
// Своя стилизация, без реальных логотипов и названий. Подключение: import { priceBoard, wallClock, engraving, GILDED } from 'engine/templates/gilded.js';
// (в templates/index.js и engine/src/index.js НЕ добавлен — существующие файлы движка не тронуты).
//
//   priceBoard(ctx, x, y, w, h, t, o) — грифельное табло в латунной раме, цена золота крупными кремовыми цифрами.
//     o.value  число | (t) => число       текущая цена (целая часть + дробь 1/8 рисуется «⅛»-строкой, если o.frac)
//     o.label  'GOLD'                     подпись над ценой (не бренд)
//     o.flip   0.35                       секунды «перекидки» таблички: при смене целого числа старая цифра уходит вверх, новая выходит снизу
//     o.prev   (t) => число               (необязательно) предыдущая цена — подпись мелким «was 145»
//     o.glow   0..1                       подсветка рамки (событие)
//   wallClock(ctx, x, y, r, hours, o) — латунные часы: hours — дробные часы (11.6667 = 11:40), стрелки, римские метки (штрихи, без цифр)
//   engraving(ctx, t, o, draw) — слой «мы представляем»: draw(ctx, w, h) рисует сцену в своё окно; окно тонируется в сепию,
//     накладываются штриховка гравюры (неподвижная), газетная рамка с двойной линейкой и подпись o.caption ('reenactment'), o.title (строка над окном)
//     o.zoom 0..1 — 0 вся газетная полоса, 1 окно во весь кадр; o.k 0..1 — сила сепии
//     o.figures(ctx, w, h) — слой героев поверх фона: тот же риг, что в цвете, только тон сепии в 4 ступени (без порога и штриха)
export const GILDED = { ink: '#1a1210', brass: '#c8a050', brassHi: '#f0d488', brassLo: '#7a5a26', slate: '#1e2a24', slateHi: '#2c3c34', chalk: '#f4e6c0',
  paper: '#efe2c2', paperLo: '#d8c39a', sepiaInk: '#3a2614' };
const TAU = Math.PI * 2, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), ease = u => .5 - .5 * Math.cos(Math.PI * clamp(u));

function brassFrame(ctx, x, y, w, h, r, lw, glow = 0) {
  const g = ctx.createLinearGradient(x, y, x, y + h); g.addColorStop(0, GILDED.brassHi); g.addColorStop(.45, GILDED.brass); g.addColorStop(1, GILDED.brassLo);
  ctx.beginPath(); ctx.roundRect(x - lw, y - lw, w + lw * 2, h + lw * 2, r + lw); ctx.fillStyle = g; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = GILDED.ink; ctx.stroke();
  if (glow > 0) { ctx.save(); ctx.shadowColor = `rgba(255,214,140,${.8 * glow})`; ctx.shadowBlur = 40; ctx.lineWidth = 4; ctx.strokeStyle = `rgba(255,230,170,${glow})`; ctx.stroke(); ctx.restore(); }
  for (const [cx, cy] of [[x - lw / 2, y - lw / 2], [x + w + lw / 2, y - lw / 2], [x - lw / 2, y + h + lw / 2], [x + w + lw / 2, y + h + lw / 2]]) {
    ctx.beginPath(); ctx.arc(cx, cy, lw * .32, 0, TAU); ctx.fillStyle = GILDED.brassHi; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = GILDED.ink; ctx.stroke(); }
}
export function priceBoard(ctx, x, y, w, h, t, o = {}) {
  const val = typeof o.value === 'function' ? o.value(t) : o.value ?? 145, flip = o.flip ?? .35, lw = Math.max(14, w * .035);
  ctx.save(); ctx.lineJoin = 'round';
  brassFrame(ctx, x, y, w, h, 10, lw, o.glow || 0);
  const g = ctx.createLinearGradient(x, y, x + w * .3, y + h); g.addColorStop(0, GILDED.slateHi); g.addColorStop(1, GILDED.slate);
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 8); ctx.fillStyle = g; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = GILDED.ink; ctx.stroke();
  ctx.save(); ctx.beginPath(); ctx.roundRect(x, y, w, h, 8); ctx.clip();
  ctx.fillStyle = 'rgba(255,255,255,.05)'; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + w * .55, y); ctx.lineTo(x + w * .25, y + h); ctx.lineTo(x, y + h); ctx.closePath(); ctx.fill();   // блик стекла
  ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic'; ctx.fillStyle = GILDED.chalk;
  ctx.font = `bold ${Math.round(h * .17)}px Georgia, "Times New Roman", serif`; ctx.fillText(o.label ?? 'GOLD', x + w / 2, y + h * .24);
  ctx.fillStyle = 'rgba(244,230,192,.5)'; ctx.fillRect(x + w * .18, y + h * .3, w * .64, Math.max(3, h * .012));
  // цена: смена целого — табличка уезжает вверх, новая выходит снизу (за flip секунд от момента смены, o.changedAt)
  const cur = Math.floor(val), ch = o.changedAt != null ? clamp((t - o.changedAt) / flip) : 1, old = o.was ?? cur;
  const fs = Math.round(h * .5), cy = y + h * .78;
  ctx.font = `bold ${fs}px Georgia, "Times New Roman", serif`;
  const drawNum = (n, dy, a) => { ctx.globalAlpha = a; ctx.fillStyle = GILDED.chalk; ctx.fillText(String(n), x + w / 2, cy + dy); ctx.globalAlpha = 1; };
  ctx.save(); ctx.beginPath(); ctx.rect(x, y + h * .33, w, h * .53); ctx.clip();   // окно цифр: перекидка не заезжает на заголовок и подпись
  if (ch < 1 && old !== cur) { const u = ease(ch); drawNum(old, -u * h * .55, 1 - u); drawNum(cur, (1 - u) * h * .55, u); }
  else drawNum(cur, 0, 1);
  ctx.restore();
  if (o.sub) { ctx.font = `${Math.round(h * .085)}px Georgia, serif`; ctx.fillStyle = 'rgba(244,230,192,.75)'; ctx.fillText(o.sub, x + w / 2, y + h * .95); }
  ctx.restore(); ctx.restore();
}
export function wallClock(ctx, x, y, r, hours, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  const g = ctx.createLinearGradient(-r, -r, r, r); g.addColorStop(0, GILDED.brassHi); g.addColorStop(.5, GILDED.brass); g.addColorStop(1, GILDED.brassLo);
  ctx.beginPath(); ctx.arc(0, 0, r * 1.16, 0, TAU); ctx.fillStyle = g; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = GILDED.ink; ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fillStyle = o.face || '#f2e6c8'; ctx.fill(); ctx.lineWidth = 5; ctx.stroke();
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, L = i % 3 ? .1 : .2; ctx.beginPath(); ctx.moveTo(Math.sin(a) * r * .86, -Math.cos(a) * r * .86); ctx.lineTo(Math.sin(a) * r * (.86 - L), -Math.cos(a) * r * (.86 - L)); ctx.lineWidth = i % 3 ? r * .035 : r * .07; ctx.strokeStyle = GILDED.ink; ctx.stroke(); }
  const hA = (hours % 12) / 12 * TAU, mA = (hours % 1) * TAU;
  const hand = (a, L, w) => { ctx.beginPath(); ctx.moveTo(-Math.sin(a) * L * .18, Math.cos(a) * L * .18); ctx.lineTo(Math.sin(a) * L, -Math.cos(a) * L); ctx.lineWidth = w; ctx.strokeStyle = GILDED.ink; ctx.stroke(); };
  hand(hA, r * .5, r * .09); hand(mA, r * .78, r * .055);
  ctx.beginPath(); ctx.arc(0, 0, r * .07, 0, TAU); ctx.fillStyle = GILDED.brass; ctx.fill(); ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,.18)'; ctx.beginPath(); ctx.arc(0, 0, r * .96, Math.PI * 1.1, Math.PI * 1.6); ctx.arc(0, 0, r * .7, Math.PI * 1.6, Math.PI * 1.1, true); ctx.closePath(); ctx.fill();   // блик стекла
  ctx.restore();
}
// ---------- слой «мы представляем»: газетная гравюра ----------
let HATCH = null, WIN = null;
const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
function hatch(w, h) {   // неподвижная штриховка гравюры (диагональные линии разной плотности + крап бумаги) — один раз
  if (HATCH && HATCH.width === w && HATCH.height === h) return HATCH; HATCH = mk(w, h); const x = HATCH.getContext('2d');
  x.strokeStyle = 'rgba(58,38,20,.13)'; x.lineWidth = 1.6; for (let k = -h; k < w; k += 7) { x.beginPath(); x.moveTo(k, 0); x.lineTo(k + h, h); x.stroke(); }
  let s = 7; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 2400; i++) { x.fillStyle = `rgba(58,38,20,${.05 + rnd() * .12})`; x.fillRect(rnd() * w, rnd() * h, 1 + rnd() * 2, 1 + rnd() * 2); }
  return HATCH;
}
// печать 1860-х: тон -> штриховка. Светлое — бумага; средние тона — диагональные линии; тени — перекрёстные; глубокие — третий слой и заливка.
// 35 % исходного тона сепией остаётся под штрихом (герои читаются), крап бумаги неподвижен.
function engrave(x, w, h, k) {
  const im = x.getImageData(0, 0, w, h), d = im.data, P = [239, 226, 194], I = [52, 34, 18];
  let s = 11; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  for (let y = 0, i = 0; y < h; y++) for (let X = 0; X < w; X++, i += 4) {
    const l = (d[i] * .3 + d[i + 1] * .59 + d[i + 2] * .11) / 255;
    let ink = 0; if (l < .5 && (X + y) % 7 === 0) ink = .6; if (l < .32 && (X - y + 7000) % 7 === 0) ink = .75; if (l < .16) ink = .85;   // светлое (лица) без штриха
    const tone = .6 * (1 - l), a = Math.min(1, (Math.max(ink, tone) + ink * .2) * k);
    d[i] = P[0] + (I[0] - P[0]) * a; d[i + 1] = P[1] + (I[1] - P[1]) * a; d[i + 2] = P[2] + (I[2] - P[2]) * a; d[i + 3] = 255; }
  x.putImageData(im, 0, 0);
}
// герои слоя «мы представляем»: БЕЗ порога и штриха — только перевод в сепию. Альфа сохраняется (контур и края не трогаются).
// «Тёплый фильтр» (красный канал весомее) разводит каштановые волосы/бороду и чёрный сюртук; гамма .7 раскрывает тени;
// мягкая постеризация в 4 ступени (тон собирается в ступени, градиенты не рвутся); лёгкое зерно бумаги по тону.
const F_INK = [40, 24, 12], F_MID = [146, 112, 78], F_PAPER = [248, 239, 216];
function toneFigures(x, w, h) {
  const im = x.getImageData(0, 0, w, h), d = im.data, N = 4;
  for (let y = 0, i = 0; y < h; y++) for (let X = 0; X < w; X++, i += 4) { if (!d[i + 3]) continue;
    let l = Math.pow((d[i] * .5 + d[i + 1] * .44 + d[i + 2] * .06) / 255, .7);
    const q = l * N, f = Math.floor(q), u = clamp((q - f - .2) / .6); l = (f + u * u * (3 - 2 * u)) / N;
    l = clamp((l - .12) / .88 + ((((X * 73856093) ^ (y * 19349663)) >>> 0) % 255 / 255 - .5) * .03);
    const A = l < .5 ? F_INK : F_MID, B = l < .5 ? F_MID : F_PAPER, k = l < .5 ? l * 2 : l * 2 - 1;
    d[i] = A[0] + (B[0] - A[0]) * k; d[i + 1] = A[1] + (B[1] - A[1]) * k; d[i + 2] = A[2] + (B[2] - A[2]) * k; }
  x.putImageData(im, 0, 0);
}
let FIG = null;
// o.figures(ctx, w, h) — (необязательно) слой героев: рисуется отдельно от фона, НЕ проходит порог/штриховку engrave(), только toneFigures()
export function engraving(ctx, t, o, draw) {
  const W = 1920, H = 1080, z = ease(o.zoom ?? 0), k = o.k ?? 1;
  // газетная полоса: окно гравюры 1440x810 в (240, 170); при zoom → 1 окно растягивается во весь кадр
  const fx = 240, fy = 176, fw = 1440, fh = 810, sc = 1 + (W / fw - 1) * z;
  ctx.save();
  ctx.translate(W / 2, H / 2); ctx.scale(sc, sc); ctx.translate(-(fx + fw / 2) * z - (W / 2) * (1 - z), -(fy + fh / 2) * z - (H / 2) * (1 - z));
  const pg = ctx.createLinearGradient(0, 0, 0, H); pg.addColorStop(0, GILDED.paper); pg.addColorStop(1, GILDED.paperLo);
  ctx.fillStyle = pg; ctx.fillRect(-200, -200, W + 400, H + 400);
  ctx.drawImage(hatch(W, H), 0, 0); ctx.fillStyle = 'rgba(58,38,20,.05)'; ctx.fillRect(-200, -200, W + 400, H + 400);
  // шапка полосы: двойная линейка и строка-заголовок (своя, без названия газеты)
  const hA = 1 - clamp(z / .3); ctx.save(); ctx.globalAlpha = hA;
  ctx.fillStyle = GILDED.sepiaInk; ctx.fillRect(fx, 60, fw, 6); ctx.fillRect(fx, 74, fw, 2);
  ctx.textAlign = 'center'; ctx.font = 'bold 64px Georgia, "Times New Roman", serif'; ctx.fillText(o.title || '', W / 2, 140);
  ctx.font = 'italic 28px Georgia, serif'; ctx.textAlign = 'left'; ctx.fillText(o.dateline || '', fx, 160); ctx.textAlign = 'right'; ctx.fillText(o.right || '', fx + fw, 160); ctx.restore();
  // окно сцены
  WIN ||= mk(fw, fh); const wx = WIN.getContext('2d'); wx.setTransform(1, 0, 0, 1, 0, 0); wx.filter = 'none'; wx.globalAlpha = 1; wx.globalCompositeOperation = 'source-over'; wx.clearRect(0, 0, fw, fh);
  wx.save(); draw(wx, fw, fh); wx.restore();
  engrave(wx, fw, fh, k); ctx.drawImage(WIN, fx, fy);
  ctx.save(); ctx.beginPath(); ctx.rect(fx, fy, fw, fh); ctx.clip(); ctx.globalCompositeOperation = 'multiply'; ctx.drawImage(hatch(W, H), 0, 0); ctx.globalCompositeOperation = 'source-over';
  if (o.figures) { FIG ||= mk(fw, fh); const gx = FIG.getContext('2d', { willReadFrequently: true }); gx.setTransform(1, 0, 0, 1, 0, 0); gx.filter = 'none'; gx.globalAlpha = 1; gx.globalCompositeOperation = 'source-over'; gx.clearRect(0, 0, fw, fh);
    gx.save(); o.figures(gx, fw, fh); gx.restore(); toneFigures(gx, fw, fh); ctx.drawImage(FIG, fx, fy); }
  const vg = ctx.createRadialGradient(fx + fw / 2, fy + fh / 2, fh * .35, fx + fw / 2, fy + fh / 2, fw * .62); vg.addColorStop(0, 'rgba(58,38,20,0)'); vg.addColorStop(1, 'rgba(58,38,20,.45)'); ctx.fillStyle = vg; ctx.fillRect(fx, fy, fw, fh); ctx.restore();
  ctx.lineWidth = 8; ctx.strokeStyle = GILDED.sepiaInk; ctx.strokeRect(fx, fy, fw, fh); ctx.lineWidth = 2.5; ctx.strokeRect(fx - 14, fy - 14, fw + 28, fh + 28);
  // подпись-плашка «reenactment» — ВНУТРИ окна (видна и при zoom 1)
  const cap = o.caption ?? 'reenactment', a = clamp((t - (o.capAt ?? .3)) / .4);
  if (cap && a > 0) { ctx.globalAlpha = a; ctx.font = 'italic bold 40px Georgia, serif'; const tw = ctx.measureText(cap).width;
    const bx = fx + 36, by = fy + fh - 96; ctx.fillStyle = 'rgba(239,226,194,.92)'; ctx.fillRect(bx, by, tw + 56, 64); ctx.lineWidth = 3; ctx.strokeStyle = GILDED.sepiaInk; ctx.strokeRect(bx, by, tw + 56, 64);
    ctx.fillStyle = GILDED.sepiaInk; ctx.textAlign = 'left'; ctx.fillText(cap, bx + 28, by + 45); ctx.globalAlpha = 1; }
  // текстовые колонки под окном (строки-штрихи, не читаемый текст)
  ctx.fillStyle = 'rgba(58,38,20,.35)'; for (let c = 0; c < 4; c++) for (let r = 0; r < 3; r++) ctx.fillRect(fx + c * 366, fy + fh + 30 + r * 18, 340 - ((c + r) % 3) * 40, 7);
  ctx.restore();
}


