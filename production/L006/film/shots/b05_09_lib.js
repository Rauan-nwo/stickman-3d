// film/shots/b05_09_lib.js — помощники постановки битов 5–9 L006 (исполнитель битов 5–9; общие файлы не трогает).
// План: { n, a, b, draw(ctx, x) } — a, b — секунды фильма (шотлист по voice_vg_en); x = { t — секунды от начала плана, T — секунды фильма, d — длительность }.
// События ставятся на абсолютное время слова (words.json): ev(x, 431.8) -> локальное время события.
import { clamp, lerp, E } from 'engine';
import { BY_NAME } from '../staging/locs.js';
import { toS, W, H, glowSpot } from '../staging/common.js';
import { hero, C3, sit, stand, onTable } from '../staging/extras.js';
import { person } from '../chars_L6.js';
import { reenactFrame } from 'engine/templates/ytplayer.js';
export { clamp, lerp, E, BY_NAME, toS, W, H, glowSpot, hero, C3, sit, stand, onTable, person, reenactFrame };

export const TAU = Math.PI * 2, INK = '#1a1210', F = "Verdana, Tahoma, 'Segoe UI', Arial, sans-serif";
export const V1 = { cx: 960, cy: 540, k: 1 };
export const loc = n => BY_NAME[n];
export const ev = (x, T) => T - (x.T - x.t);                  // абсолютное время -> локальное
export const after = (x, T, dur = .2) => clamp((x.T - T + dur) / dur);   // FIX_1: 1 ровно на событии (появление за dur до него)
export const sm = u => E.inOutSine(clamp(u));
export const K = n => [[0, n]];
// стоящий в произвольной точке плейта (у плейта нет именной точки): ключи эмоций keys — по АБСОЛЮТНОМУ времени фильма
export const standAt = (C, P, fs, o = {}) => ({ C, at: P, fs, view: 'threeQuarter', facing: 1, keys: [[0, 'calm']], sp: '', ...o });
export const sitAt = (C, P, fs, o = {}) => ({ C, at: P, fs, pin: 'seat', chair: true, view: 'threeQuarter', facing: 1, pose: { legs: [] }, keys: [[0, 'calm']], sp: '', ...o });
// вид камеры: a, b — имя кадра плейта или { cx, cy, k }; u — доля хода (плавная)
export const view = (M, a, b, u, ease = sm) => { const A = typeof a === 'string' ? M.views[a] : a, B = b == null ? A : typeof b === 'string' ? M.views[b] : b, k = ease(u);
  return cover({ cx: lerp(A.cx, B.cx, k), cy: lerp(A.cy, B.cy, k), k: lerp(A.k, B.k, k) }); };
// вид не выходит за край плейта (иначе чёрные поля)
export const cover = v => { const k = Math.max(1, v.k); return { cx: clamp(v.cx, 960 / k, 1920 - 960 / k), cy: clamp(v.cy, 540 / k, 1080 - 540 / k), k }; };
export const scaleV = (v, s, dx = 0, dy = 0) => cover({ cx: v.cx + dx, cy: v.cy + dy, k: v.k * s });
// вип-пан: быстрый ход вида с ускорением/торможением (0.32 с), центр — tw
export const whipK = (x, tw, dur = .32) => E.inOutExpo ? E.inOutExpo(clamp((x.t - tw + dur / 2) / dur)) : sm((x.t - tw + dur / 2) / dur);
// смаз на вип-пане: полупрозрачные копии кадра вдоль хода (рисуем заново со сдвигом)
export function whipBlur(ctx, x, tw, drawFn, dir = 1, dur = .32) { const u = (x.t - tw + dur / 2) / dur; if (u <= 0 || u >= 1) return drawFn(0);
  const s = Math.sin(Math.PI * u); drawFn(0); for (const o of [-1, 1]) { ctx.save(); ctx.globalAlpha = .28 * s; ctx.translate(o * dir * 60 * s, 0); drawFn(1); ctx.restore(); } }
// наезд по шаблону (полный кадр 1920×1080 рисует fn): масштаб s вокруг точки (px, py)
export function zoomed(ctx, s, px, py, fn) { ctx.save(); ctx.translate(px, py); ctx.scale(s, s); ctx.translate(-px, -py); fn(); ctx.restore(); }
// толчок кадра (удар на слове): затухающий масштаб
export const punch = (x, T, amp = .045) => { const u = x.T - T; return u < 0 || u > .5 ? 1 : 1 + amp * Math.sin(Math.PI * clamp(u / .5)) * (1 - u / .5 * .3); };
// тряска (не чаще раза в минуту; шотлист — тряска 2 в бите 9): затухает за 0.45 с, 9 Гц
export const shakeAt = (x, T, amp = 14) => { const u = x.T - T; if (u < 0 || u > .45) return [0, 0]; const d = (1 - u / .45); return [Math.sin(u * 57) * amp * d, Math.cos(u * 43) * amp * .5 * d]; };

// ---------- подписи (текст на экране): плашка Verdana, проявление 0.25 с ----------
// kind: 'date' — слева сверху; 'low' — снизу по центру; 'big' — крупно по центру снизу; 'quote' — цитата внизу
export function cap(ctx, x, T, text, kind = 'low', o = {}) {
  const u = x.T - T + .25; if (u < 0) return; const k = E.outCubic(clamp(u / .2)), sz = o.size || ({ date: 66, low: 72, big: 100, quote: 62 }[kind]);   // FIX_1: плашка видна целиком на слове (появление за 0,25 с)
  ctx.save(); ctx.globalAlpha = k * (o.alpha ?? 1); ctx.font = `bold ${sz}px ${F}`; let w = ctx.measureText(text).width; const maxW = W - 200;
  let fsz = sz; if (w > maxW) { fsz = Math.floor(sz * maxW / w); ctx.font = `bold ${fsz}px ${F}`; w = ctx.measureText(text).width; }
  const ph = fsz * 1.55, pw = w + fsz * 1.2;
  let X = kind === 'date' ? 70 : (W - pw) / 2, Y = kind === 'date' ? 70 : kind === 'big' ? H - ph - 120 : H - ph - 70;
  if (o.x != null) X = o.x; if (o.y != null) Y = o.y;
  Y += (1 - k) * 18;
  ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.beginPath(); ctx.roundRect(X + 8, Y + 10, pw, ph, 12); ctx.fill();
  ctx.fillStyle = kind === 'quote' ? 'rgba(244,234,210,.95)' : o.red ? '#b03c24' : 'rgba(34,28,26,.9)'; ctx.beginPath(); ctx.roundRect(X, Y, pw, ph, 12); ctx.fill();
  ctx.lineWidth = 4; ctx.strokeStyle = kind === 'quote' ? INK : '#ffc66e'; ctx.stroke();
  ctx.fillStyle = kind === 'quote' ? INK : o.red ? '#fff0cc' : '#ffd28a'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText(text, X + fsz * .6, Y + ph / 2 + 2);
  ctx.restore();
}
// штамп (удар): рамка с текстом, падает с увеличения
export function stampAt(ctx, x, T, text, px, py, size = 110, col = '#b03c24', rot = -.12) {
  const u = x.T - T + .2; if (u < 0) return; const k = E.outCubic(clamp(u / .18)), p = 1 + .6 * (1 - k);
  ctx.save(); ctx.translate(px, py); ctx.rotate(rot); ctx.scale(p, p); ctx.globalAlpha = clamp(u / .1);
  ctx.font = `bold ${size}px ${F}`; const w = ctx.measureText(text).width + size * .7, h = size * 1.35;
  ctx.fillStyle = 'rgba(244,234,210,.9)'; ctx.fillRect(-w / 2, -h / 2, w, h); ctx.lineWidth = size * .1; ctx.strokeStyle = col; ctx.strokeRect(-w / 2, -h / 2, w, h);
  ctx.fillStyle = col; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 0, 6); ctx.restore();
}
// янтарная рамка «мы представляем» поверх сцены во весь кадр (a — появление)
export const reFrame = (ctx, x, a = 1, label) => reenactFrame(ctx, x.T, { a, label });
// кадр локации: M.draw с ночным вариантом
export const drawLoc = (ctx, M, v, x, o = {}) => M.draw(ctx, v, x.T, x.T, o);
// предмет в точке плейта (экран по виду v): fn(ctx, sx, sy, s)
export const at = (M, v, P, fn, y) => ({ y: y ?? P[1], draw: ctx => { const S = toS(v, P); fn(ctx, S[0], S[1], v.k); } });
// тёмная виньетка (ночь / акцент)
export function vignette(ctx, a = .35) { const g = ctx.createRadialGradient(W / 2, H / 2, H * .35, W / 2, H / 2, H * 1.05); g.addColorStop(0, 'rgba(10,6,4,0)'); g.addColorStop(1, `rgba(10,6,4,${a})`); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
// фон-шаблон: тёплый радиальный
export function warmBg(ctx, a = '#5a4034', b = '#2a1c18') { const g = ctx.createRadialGradient(W / 2, H * .42, 100, W / 2, H / 2, 1200); g.addColorStop(0, a); g.addColorStop(1, b); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
// рука в рукаве из-за кадра (крупный план кисти): от точки from к кисти P; suit — цвет рукава
export function sleeveHand(ctx, from, P, s = 1, suit = '#3a4252', cuff = '#e8eef6', skin = '#f4ece4') {
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const a = Math.atan2(P[1] - from[1], P[0] - from[0]), C = [P[0] - Math.cos(a) * 46 * s, P[1] - Math.sin(a) * 46 * s];
  ctx.strokeStyle = INK; ctx.lineWidth = 96 * s; ctx.beginPath(); ctx.moveTo(from[0], from[1]); ctx.lineTo(C[0], C[1]); ctx.stroke();
  ctx.strokeStyle = suit; ctx.lineWidth = 82 * s; ctx.stroke();
  ctx.save(); ctx.translate(C[0], C[1]); ctx.rotate(a); ctx.fillStyle = cuff; ctx.strokeStyle = INK; ctx.lineWidth = 6 * s; ctx.beginPath(); ctx.roundRect(-14 * s, -40 * s, 26 * s, 80 * s, 6 * s); ctx.fill(); ctx.stroke();
  ctx.fillStyle = skin; ctx.beginPath(); ctx.roundRect(8 * s, -34 * s, 74 * s, 68 * s, 28 * s); ctx.fill(); ctx.stroke(); ctx.restore(); ctx.restore();
}
// маленькая рамка плеера на мониторе (секретари, размножение плееров)
export function miniPlayer(ctx, x0, y0, w, k = 1) { if (k <= 0) return; ctx.save(); ctx.globalAlpha = clamp(k); const h = w * .62;
  ctx.fillStyle = '#b3a892'; ctx.fillRect(x0, y0, w, h); ctx.fillStyle = '#0c0a0a'; ctx.fillRect(x0 + w * .06, y0 + w * .06, w * .88, h * .68); ctx.strokeStyle = INK; ctx.lineWidth = Math.max(2, w * .03); ctx.strokeRect(x0, y0, w, h);
  ctx.fillStyle = '#ffc66e'; const cx = x0 + w / 2, cy = y0 + w * .06 + h * .34, r = w * .13; ctx.beginPath(); ctx.moveTo(cx - r * .6, cy - r); ctx.lineTo(cx - r * .6, cy + r); ctx.lineTo(cx + r, cy); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#b03c24'; ctx.fillRect(x0 + w * .06, y0 + h * .84, w * .5, h * .07); ctx.restore(); }
// летящая монета (падает в банку/копилку): от A к B за dur от T0, после — лежит
export function coinFall(ctx, x, T0, A, B, r = 22, dur = .45) { const u = clamp((x.T - T0) / dur); if (x.T < T0 - .3) return; const P = [lerp(A[0], B[0], u), lerp(A[1], B[1], u * u)];
  ctx.save(); ctx.translate(P[0], P[1]); ctx.scale(1, u < 1 ? .6 + .4 * Math.abs(Math.cos(u * 9)) : 1); ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fillStyle = '#e0b860'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke();
  ctx.fillStyle = '#7a5a14'; ctx.font = `bold ${r * 1.1}px ${F}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('$', 0, 2); ctx.restore(); }
// счётчик-табло (Courier, янтарь) в рамке: в точке (x, y), ширина w
export function counterBox(ctx, px, py, w, label, value, o = {}) { const h = o.h || 150; ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,.4)'; ctx.fillRect(px + 10, py + 12, w, h); ctx.fillStyle = '#b3a892'; ctx.fillRect(px, py, w, h); ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.strokeRect(px, py, w, h);
  ctx.font = `bold 28px ${F}`; ctx.fillStyle = '#4e463a'; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'; ctx.fillText(label, px + 22, py + 40);
  ctx.fillStyle = '#221c1a'; ctx.fillRect(px + 18, py + 54, w - 36, h - 72);
  ctx.font = `bold ${o.size || 64}px 'Courier New', Courier, monospace`; ctx.fillStyle = o.red ? '#ff8a6a' : '#ffc66e'; ctx.textAlign = 'right'; ctx.fillText(value, px + w - 36, py + h - 34); ctx.restore(); }
export const num = n => Math.round(n).toLocaleString('en-US');
