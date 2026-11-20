// staging/kitA.js — каркас локаций исполнителя A (гл. 2–4; владелец — исполнитель A, остальные только импортируют).
// Локация = плейт + CFG (fs, light, warm, fg — маски переднего плана, views) -> makeLoc(); кадр рисует scene():
//   плейт (резкий / размытый 3 / 6) -> back (вещи на стене и мебели за героями) -> герои, маски переднего плана и предметы
//   ПО ГЛУБИНЕ (y ступней / передней кромки предмета на плейте: что ближе к камере — рисуется позже) -> over (вспышки, свет).
// Маска переднего плана — вырезка самого плейта по полигону (стол, кресло, перила): герой за ней закрыт ею, а не стоит поверх мебели.
import { W, H, toS, plate, img, lazy, blurred, polyMask, masked, glowSpot, contact, soft, silhouette, castShadow, sleeveIn } from './common.js';
import { person } from '../chars_L2.js';
import { clamp, lerp } from 'engine';

// CFG.fg = { имя: { poly: [[x, y]…] | polys: [[…]…], y: глубина (передняя кромка предмета на плейте) } }
export function makeLoc(src, CFG) {
  const I = { plate: img(src) };
  const A = lazy([I.plate], () => {
    const a = { plate: I.plate, b3: blurred(I.plate, 3), b6: blurred(I.plate, 6), fg: {} };
    for (const [k, f] of Object.entries(CFG.fg || {})) { const m = polyMask(f.polys || [f.poly]); a.fg[k] = { sharp: masked(I.plate, m), b3: masked(a.b3, m), b6: masked(a.b6, m), y: f.y }; }
    return a;
  });
  return { A, CFG, views: CFG.views };
}
const pick = (a, blur) => (blur >= 6 ? a.b6 : blur ? a.b3 : a.plate);
// глубина героя: стоящий — y ступней; сидящий (pin 'seat') — y сиденья + 300·fs (ступни на полу); можно задать явно (c.y)
const depthOf = c => c.y ?? (c.pin === 'seat' ? c.at[1] + 300 * c.fs : c.at[1]);

// кадр: o = { solo, blur 0|3|6, back(ctx), cast: [{...person, y?}], items: [{ y, draw(ctx, res) }], hide: ['имя маски'], over(ctx, res) }
// возвращает res[i] — результат person() i-го героя (кисти hl/hr, голова head, масштаб s)
export function scene(ctx, L, v, t, T, o = {}) {
  const a = L.A(); if (!a) return [];
  if (!o.solo) { plate(ctx, pick(a, o.blur), v); if (o.back) o.back(ctx); }
  const list = [];
  (o.cast || []).forEach((c, i) => { if (c) list.push({ y: depthOf(c), k: 0, c, i }); });
  if (!o.solo) for (const [name, f] of Object.entries(a.fg)) if (!(o.hide || []).includes(name)) list.push({ y: f.y, k: 1, f });
  (o.items || []).forEach(it => { if (it) list.push({ y: it.y, k: 2, it }); });
  list.sort((p, q) => p.y - q.y || p.k - q.k);
  const res = [];
  for (const e of list) {
    if (e.k === 0) res[e.i] = person(ctx, v, t, T, { light: L.CFG.light, warm: L.CFG.warm, fs: L.CFG.fs, shadow: e.c.pin !== 'seat', ...e.c });
    else if (e.k === 1) plate(ctx, o.blur >= 6 ? e.f.b6 : o.blur ? e.f.b3 : e.f.sharp, v);
    else if (!o.solo || e.it.solo) e.it.draw(ctx, res);
  }
  if (o.over && !o.solo) o.over(ctx, res);
  return res;
}
// вставка: рука героя из-за края кадра (рукав его одежды): cols — [свет, середина, тень]; cuff — манжета (null — трикотаж)
export const SLEEVE = { dario: [['#4c5e86', '#2c3a5c', '#141c30'], null], daniela: [['#a85a64', '#7a3440', '#3e1820'], '#f4ece4'], musk: [['#4a4a52', '#26262e', '#0c0c10'], '#f6f4f0'],
  altman: [['#9a9aa2', '#6e6e76', '#3a3a42'], null], sbf: [['#a8a8ae', '#7e7e86', '#4a4a52'], null], judge: [['#2a2a30', '#16161a', '#060608'], null],
  engineer: [['#3a3e48', '#22252c', '#0e1014'], null], lawyer: [['#3a3a40', '#1e1e24', '#0a0a0e'], '#f4f2ee'] };
export const sleeve = (ctx, who, P, from, k, held) => { const [c, cuff] = SLEEVE[who]; sleeveIn(ctx, P, from, k, c, cuff, held); };
// текст на плоскости плейта (доска, вывеска, экран): четырёхугольник Q (4 точки плейта, по часовой с левого верхнего) — draw(x, w, h) в его координатах
export function onQuad(ctx, v, Q, w, h, draw, alpha = 1) {
  const P = Q.map(q => toS(v, q)), [a, b, , d] = P;
  ctx.save(); ctx.globalAlpha = alpha; ctx.beginPath(); P.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); ctx.clip();
  ctx.transform((b[0] - a[0]) / w, (b[1] - a[1]) / w, (d[0] - a[0]) / h, (d[1] - a[1]) / h, a[0], a[1]); draw(ctx, w, h); ctx.restore();
}
// маркерная надпись: текст проявляется слева направо (k 0..1)
export function marker(x, text, px, py, size, k, col = '#1c2a6a', font = "'Segoe Print', 'Comic Sans MS', cursive") {
  if (k <= 0) return; x.save(); x.font = `700 ${size}px ${font}`; x.textBaseline = 'middle'; x.textAlign = 'left'; const w = x.measureText(text).width;
  x.beginPath(); x.rect(px - 4, py - size, (w + 8) * clamp(k), size * 2); x.clip(); x.fillStyle = col; x.fillText(text, px, py); x.restore();
}
export { W, H, toS, plate, glowSpot, contact, soft, silhouette, castShadow, clamp, lerp, person };
// палец кисти: P — кисть-точка (экран), s — масштаб героя, a — направление (рад, 0 — вправо, −π/2 — вверх), k 0..1 — вытянут
export function finger(ctx, P, s, a, k = 1, ink = '#141014') { if (k <= 0) return; const l = 30 * k * s; ctx.save(); ctx.lineCap = 'round'; ctx.strokeStyle = ink; ctx.lineWidth = 9 * s;
  ctx.beginPath(); ctx.moveTo(P[0], P[1]); ctx.lineTo(P[0] + Math.cos(a) * l, P[1] + Math.sin(a) * l); ctx.stroke(); ctx.restore(); }
// подпись места/даты в левом верхнем углу (как подписи ядра YEAR: пишмашинка, печатается по буквам с u = t − начало)
export function caption(ctx, text, u, sub = '') { if (u < 0) return; ctx.save(); ctx.font = `bold 60px 'Courier New', monospace`; ctx.fillStyle = 'rgba(241,230,204,.92)'; ctx.shadowColor = '#000'; ctx.shadowBlur = 12;
  const n = Math.ceil(text.length * clamp(u / .35)); ctx.fillText(text.slice(0, n), 90, 140, W - 180);
  if (sub && u > .35) { ctx.font = `italic bold 40px 'Courier New', monospace`; const m = Math.ceil(sub.length * clamp((u - .35) / .4)); ctx.fillText(sub.slice(0, m), 90, 200, W - 180); } ctx.restore(); }
// кадр «через плечо» (правило Рауана: рука с вещью — от плеча героя в кадре, не палка из-за края): затылок и плечо героя в углу кадра
// (крупно, размыт и притемнён — передний план), рукав от его плеча к кисти hand (экран); held(ctx, P, k) — вещь в кисти (рисуется после, резко).
// o = { C, who — ключ SLEEVE, side 'R'|'L' — угол, hand: [x, y], fs (2.2), dy — сдвиг фигуры вниз, keys, light, held, k — толщина рукава }
export function ots(ctx, t, T, o) {
  const side = o.side === 'L' ? -1 : 1, fs = o.fs ?? 2.2, AT = [W / 2 + side * (900 + (o.dx ?? 0)), 2186 + (o.dy ?? 0)], [cols, cuff] = SLEEVE[o.who]; let R = null;
  soft(ctx, o.blur ?? 2.5, c => { R = person(c, { cx: W / 2, cy: H / 2, k: 1 }, t, T, { C: o.C, at: AT, fs, view: 'back', facing: -side, keys: [[0, 'neutral']], light: o.light || [-1, -.5], mouth: 'flat' });
    const sh = [R.head[0] - side * 150 * R.s, R.head[1] + 200 * R.s]; sleeveIn(c, [o.hand[0] + side * 20, o.hand[1] + 14], sh, o.k ?? 4.6, cols, cuff); }, 1, o.dark ?? .5);
  if (o.held) o.held(ctx, o.hand, (o.k ?? 4.6) / 4.6 * 2.2);
  ctx.fillStyle = '#141014'; ctx.beginPath(); ctx.arc(o.hand[0], o.hand[1], 12 * (o.k ?? 4.6) * .55, 0, Math.PI * 2); ctx.fill();
  return R;
}
// сплит-экран (замена шаблона T-split ядра настоящими героями): fns[i](ctx) рисует окно i как полный кадр 1920×1080 с центром окна в x = W/2
// (видна средняя полоса шириной W/n); gap — ширина чёрного разделителя; crack(ctx, x) — свой разделитель вместо прямого
export function split(ctx, fns, gap = 8, crack = null) {
  const n = fns.length, pw = W / n;
  fns.forEach((fn, i) => { ctx.save(); ctx.beginPath(); ctx.rect(i * pw + gap / 2, 0, pw - gap, H); ctx.clip(); ctx.translate(i * pw + pw / 2 - W / 2, 0); fn(ctx); ctx.restore(); });
  for (let i = 1; i < n; i++) { if (crack) crack(ctx, i * pw); else { ctx.fillStyle = '#000'; ctx.fillRect(i * pw - gap / 2, 0, gap, H); } }
}
// бюст героя крупно в окне сплита (экранные координаты полного кадра): голова в (x, headY), fs — масштаб; o — опции person()
export function bust(ctx, t, T, o) { const fs = o.fs ?? 1.4; return person(ctx, { cx: W / 2, cy: H / 2, k: 1 }, t, T, { at: [o.x ?? W / 2, (o.headY ?? 400) + 712 * fs], fs, light: [-1, -.5], ...o }); }
// дверь захлопывается в окне сплита (экран): k 0..1 — створка от правого края закрывает окно; label — надпись на матовом стекле
export function doorSlam(ctx, k, label = '', sub = '') { if (k <= 0) return; const x1 = W / 2 + 500, w = 1000 * clamp(k), x0 = x1 - w;
  ctx.save(); ctx.fillStyle = '#5a3a22'; ctx.fillRect(x0, 0, w, H); ctx.strokeStyle = '#1a0e08'; ctx.lineWidth = 10; ctx.strokeRect(x0, -10, w, H + 20);
  if (k > .6) { const gx = x0 + w * .2, gw = w * .6; ctx.fillStyle = '#d8d2c4'; ctx.fillRect(gx, 160, gw, 460); ctx.strokeStyle = '#2a1a10'; ctx.lineWidth = 12; ctx.strokeRect(gx, 160, gw, 460);
    ctx.fillStyle = 'rgba(40,24,14,.85)'; ctx.textAlign = 'center'; ctx.font = `800 ${Math.round(gw * .16)}px Bahnschrift, sans-serif`; ctx.fillText(label, gx + gw / 2, 300, gw * .85);
    ctx.font = `700 ${Math.round(gw * .1)}px 'Courier New', monospace`; ctx.fillText(sub, gx + gw / 2, 400, gw * .85);
    ctx.fillStyle = '#c8a050'; ctx.beginPath(); ctx.arc(x0 + 70, 640, 22, 0, Math.PI * 2); ctx.fill(); }
  ctx.restore(); }
