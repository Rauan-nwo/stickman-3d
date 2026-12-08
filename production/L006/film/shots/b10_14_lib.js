// film/shots/b10_14_lib.js — общие помощники постановки битов 10–14 L006 (исполнитель битов 10–14; файл свой, соседи не используют).
// План = функция (ctx, T, s): T — секунды фильма (абсолютные, как в timing.json), s — запись плана из timing.json (start, end, events, texts).
// События и надписи берутся из timing.json (они уже стоят на словах words.json) — ev(s, i), tx(s, i).
import timing from '../../animatic/timing.json';
import { BY_NAME } from '../staging/locs.js';
import { hero, C3 } from '../staging/extras.js';
import { toS, glowSpot, W, H, cover } from '../staging/common.js';
import { toPlate } from '../staging/common.js';
import { person } from '../chars_L6.js';
import { reenactFrame } from 'engine/templates/ytplayer.js';
import { clamp, lerp, E } from 'engine';
import { shoulder } from 'engine/chars/arms.js';

export { cover, BY_NAME, hero, C3, toS, glowSpot, W, H, person, clamp, lerp, E, reenactFrame, toPlate, shoulder };
export const SH = Object.fromEntries(timing.shots.map(s => [s.n, s]));
export const INK = '#1a1210', TAU = Math.PI * 2, F = "Verdana, Tahoma, 'Segoe UI', Arial, sans-serif";
export const ev = (s, i = 0) => s.events[i].t;
export const tx = (s, i = 0) => s.texts[i].t;
export const u01 = (T, a, d) => clamp((T - a) / Math.max(1e-3, d));
export const sm = x => { x = clamp(x); return x * x * (3 - 2 * x); };
export const io = x => E.inOutSine(clamp(x));
// прогресс плана 0..1
export const P = (s, T) => clamp((T - s.start) / (s.end - s.start));
// вид камеры: плавный ход от a к b по плану (a, b — {cx, cy, k}); hold — доля плана в конце без движения
export const cam = (s, T, a, b, o = {}) => { const e = io((P(s, T) - (o.from || 0)) / Math.max(.01, 1 - (o.from || 0) - (o.hold || 0))); return { cx: lerp(a.cx, b.cx, e), cy: lerp(a.cy, b.cy, e), k: lerp(a.k, b.k, e) }; };
export const view = (loc, name) => BY_NAME[loc].views[name];
export const zoom = (v, f, dx = 0, dy = 0) => ({ cx: v.cx + dx, cy: v.cy + dy, k: v.k * f });
// падение предмета: y от y0 до y1, приземление ровно в tLand (длительность d), маленький отскок
export function fall(T, tLand, d = .45) { const u = (T - (tLand - d)) / d; if (u <= 0) return { k: 0, air: true, vis: false }; if (u >= 1) { const b = Math.max(0, Math.sin(Math.min(1, (T - tLand) / .18) * Math.PI)) * .05; return { k: 1 - b, air: T - tLand < .18, vis: true }; } return { k: u * u, air: true, vis: true }; }
// голова и плечи героя в координатах фигуры
export const headY = C => C.spec.head.y;
export const shPt = (C, side) => shoulder(C.spec, side);

// ---------- надписи ----------
function rr(c, x, y, w, h, r, fill, stroke, lw = 5) { c.beginPath(); c.roundRect(x, y, w, h, r); if (fill) { c.fillStyle = fill; c.fill(); } if (stroke) { c.lineWidth = lw; c.strokeStyle = stroke; c.stroke(); } }
export { rr };
export function text(c, s, x, y, size, col, o = {}) { c.font = `${o.wt || 'bold'} ${size}px ${o.f || F}`; c.textAlign = o.al || 'center'; c.textBaseline = 'middle'; if (o.max) { const w = c.measureText(s).width; if (w > o.max) { size = Math.floor(size * o.max / w); c.font = `${o.wt || 'bold'} ${size}px ${o.f || F}`; } } if (o.stroke) { c.lineJoin = 'round'; c.lineWidth = o.stroke; c.strokeStyle = o.sc || INK; c.strokeText(s, x, y); } c.fillStyle = col; c.fillText(s, x, y); return size; }
// подпись-плашка (нижняя треть или где скажут): появляется за 0.3 с с подъёмом, держится до конца плана
export function label(c, s, T, t0, o = {}) { const a = sm((T - t0 + .3) / .3); if (a <= 0) return; const x = o.x ?? 960, y = (o.y ?? 930) + (1 - a) * 18, size = o.size || 54;
  c.save(); c.globalAlpha = a; c.font = `bold ${size}px ${F}`; const w = Math.min(1800, c.measureText(s).width + size * 1.4), h = size * 1.7;
  rr(c, x - w / 2 + 6, y - h / 2 + 8, w, h, 14, 'rgba(0,0,0,.35)'); rr(c, x - w / 2, y - h / 2, w, h, 14, o.bg || '#221c1a', o.edge || '#ffc66e', 4);
  text(c, s, x, y + 2, size, o.col || '#f4ead2', { max: w - size }); c.restore(); }
// крупная цифра: встаёт с удара (масштаб 1.18 -> 1 за 0.3 с), подпись sub — своим временем
export function bigNum(c, s, T, t0, o = {}) { const a = sm((T - t0 + .22) / .22); if (a <= 0) return; const k = 1 + .18 * (1 - E.outBack(clamp((T - t0 + .22) / .35))), x = o.x ?? 960, y = o.y ?? 470, size = o.size || 190;
  c.save(); c.globalAlpha = a; c.translate(x, y); c.scale(k, k); text(c, s, 8, 10, size, 'rgba(0,0,0,.4)'); text(c, s, 0, 0, size, o.col || '#ffc66e', { stroke: size * .09, sc: INK }); c.restore(); }
// лёгкое затемнение под надписью
export function scrim(c, a = .35, y0 = 700) { const g = c.createLinearGradient(0, y0, 0, H); g.addColorStop(0, 'rgba(20,12,10,0)'); g.addColorStop(1, `rgba(20,12,10,${a})`); c.fillStyle = g; c.fillRect(0, y0, W, H - y0); }
// фон шаблонов (тёплый тёмный)
export function bg(c, a = '#3a2c28', b = '#1e1614') { const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, a); g.addColorStop(1, b); c.fillStyle = g; c.fillRect(0, 0, W, H); }
// шаблон с камерой: весь кадр масштабом k вокруг (cx, cy)
export function camT(c, k, cx = 960, cy = 540, fn) { c.save(); c.translate(960, 540); c.scale(k, k); c.translate(-cx, -cy); fn(); c.restore(); }
// вип (смаз) на входе плана: первые d с кадр въезжает сбоку с размытием
export function whipIn(c, s, T, fn, dir = 1, d = .28) { const u = (T - s.start) / d; if (u >= 1) return fn(); const e = E.outCubic(clamp(u)), bl = Math.round(22 * (1 - e));
  c.save(); c.translate(dir * W * .5 * (1 - e), 0); if (bl > 1) c.filter = `blur(${bl}px)`; fn(); c.restore(); c.filter = 'none'; }
// янтарная рамка «мы представляем»
export const reenact = (c, T, label = 'REENACTMENT') => reenactFrame(c, T, { label });
// локация: o — опции M.draw; night; v — вид
export const scene = (c, loc, v, T, o = {}) => BY_NAME[loc].draw(c, v, T, T, o);
// персонаж в точке плейта: стоит
export const standAt = (loc, C, at, o = {}) => ({ C, at, fs: BY_NAME[loc].fsAt(at[1]) * (o.fsK || 1), view: 'threeQuarter', facing: 1, keys: [[0, 'calm']], sp: '', ...o });
// сидит на сиденье разметки (кисти на столешнице)
export const seatAt = (loc, C, seat, o = {}) => { const M = BY_NAME[loc]; return { C, ...M.L.seat(seat), ...(M.meta.hands[seat] ? M.L.hands(seat) : {}), view: 'threeQuarter', facing: 1, pose: { legs: [] }, keys: [[0, 'calm']], sp: '', ...o }; };
// предмет поверх кадра на точке плейта P (масштаб по виду)
export const item = (v, P, y, fn, z) => ({ y, ...(z != null ? { z } : {}), draw: ctx => { const S = toS(v, P); fn(ctx, S[0], S[1], v.k); } });
// предмет на столешнице (y 5000.5, z столешницы — работает и в плоском кадре, и в локациях со слоями 2,5D)
export const desk = (v, P, fn) => ({ y: 5000.5, z: 2.195, draw: ctx => { const S = toS(v, P); fn(ctx, S[0], S[1], v.k); } });
// бумажный листок (вид сверху/спереди), текст крупно
export function sheet(c, x, y, s, o = {}) { c.save(); c.translate(x, y); c.rotate(o.rot || 0); c.scale(s, s); c.lineJoin = 'round'; const w = o.w || 300, h = o.h || 380;
  c.fillStyle = 'rgba(30,14,10,.3)'; c.fillRect(-w / 2 + 10, -h / 2 + 12, w, h); rr(c, -w / 2, -h / 2, w, h, 6, o.col || '#fbf4e2', INK, 5);
  if (o.head) { c.fillStyle = o.headCol || '#b03c24'; c.fillRect(-w / 2 + 3, -h / 2 + 3, w - 6, h * .2); text(c, o.head, 0, -h / 2 + h * .1 + 2, h * .1, '#fff4de', { max: w - 30 }); }
  if (o.big) text(c, o.big, 0, o.head ? h * .08 : 0, o.bigSize || h * .22, o.bigCol || INK, { max: w - 30 });
  if (o.lines) { c.fillStyle = 'rgba(60,40,30,.45)'; for (let i = 0; i < o.lines; i++) c.fillRect(-w / 2 + 30, -h / 2 + h * (o.head ? .3 : .14) + i * h * .1, (w - 60) * (i % 3 === 2 ? .6 : 1), h * .035); }
  if (o.draw) o.draw(c, w, h); c.restore(); }
