// film/shots/common.js — общие помощники постановки планов L002 (владелец — ведущий агент; исполнители глав только читают).
// Время событий — по словам (W_ / W0, words.json), не по доле плана: перетайминг и склейка/разрезка планов не ломают постановку.
import { clamp, lerp, E } from 'engine';
import { W, H } from '../staging/common.js';
import { wordAt, lineSpan, WORDS } from '../words.js';
import { WHIP_DUR } from '../../animatic/core.js';
export { WHIP_DUR, wordAt, lineSpan };
export const inOutExpo = k => (k <= 0 ? 0 : k >= 1 ? 1 : k < .5 ? Math.pow(2, 20 * k - 10) / 2 : (2 - Math.pow(2, -20 * k + 10)) / 2);
export const gauss = (t, t0, w) => Math.exp(-Math.pow((t - t0) / w, 2));
// огибающая «держит»: 0 до t0, подъём rise, 1 до t1, спад fall
export const holdEnv = (t, t0, t1, rise = .3, fall = .3) => t < t0 - rise ? 0 : t < t0 ? E.inOutCubic(clamp((t - t0 + rise) / rise)) : t < t1 ? 1 : 1 - E.inOutCubic(clamp((t - t1) / fall));
export const env = (t, t0, t1, rise = .3, fall = .3) => holdEnv(t, t0 + rise, t1, rise, fall);
// время слова в плане (локальное); нет слова — запасное значение
export const W_ = (x, re, fb) => { const a = wordAt(re, x.s.start, x.s.end); return a == null ? fb : a - x.s.start; };
export const W0 = (x, re) => W_(x, re, null);                     // время слова в плане или null — если план склеили/разрезали иначе
// событие колонки «событие» (s.ev, make_timing): часть p -> время в плане; нет — запасное
export const EV = (x, p, fb) => { const e = (x.s.ev || []).find(e => e.p === p); return e ? e.t : fb; };
export const shake = (ctx, cam) => ctx.translate(cam.sh, cam.sh * .5);
// вип со смазом между двумя рисовальщиками на РАЗНЫХ плейтах (как переход 'whip' аниматика): A уезжает влево, B въезжает справа
export function whipPlates(ctx, t, tw, drawA, drawB) {   // смаз делает ядро (core.js shot → smearInto) по всему кадру — здесь только лента без копий
  const u = inOutExpo((t - (tw - .1)) / WHIP_DUR);
  if (u <= 0) return drawA(); if (u >= 1) return drawB();
  ctx.save(); ctx.translate(-W * u, 0); drawA(); ctx.restore();
  ctx.save(); ctx.translate(W * (1 - u), 0); drawB(); ctx.restore();
}
// фаза вип-пана внутри плана (0 — первый говорящий, 1 — второй): та же кривая, что у смаза ядра
export const whipU = (t, tw) => inOutExpo((t - tw + .1) / WHIP_DUR);
// стоп-кадр снимка: белая рамка и лёгкое выцветание
export function freezeFrame(ctx, u) { if (u <= 0) return; const k = clamp(u / .12); ctx.save(); ctx.fillStyle = `rgba(250,246,236,${.16 * k})`; ctx.fillRect(0, 0, W, H); ctx.lineWidth = 34 * k; ctx.strokeStyle = 'rgba(250,246,236,.95)'; ctx.strokeRect(17, 17, W - 34, H - 34); ctx.restore(); }
// детерминированный шум 0..1 по целому (конфетти, частицы)
export const hash01 = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
export { clamp, lerp, E, WORDS };
