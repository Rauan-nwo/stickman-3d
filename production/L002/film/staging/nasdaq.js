// ГОТОВО: L01 студия биржи (гл. 0) — плейт, стойка, масштаб, свет, конфетти, фотографы, базовые кадры.
// staging/nasdaq.js — L01 студия биржи в Нью-Йорке (assets/bg_nasdaq_stage.png). Ночь, синие прожекторы сверху, видеостена, колокол на подставке.
// Точки плейта: трибуна — верх 750–985 × 565, основание 775–955 × 800; колокол — купол 1225–1355 × 545–640 (край юбки слева ≈ (1232, 625)),
//   подставка-постамент 1000–1460 × 725–800; верхний ярус сцены — пол y 720–815 (передняя кромка ≈ 825).
// Масштаб: трибуна ≈ 1.1 м = 235 px -> фигура ростом ~360 px (fs .42) — трибуна по грудь, колокол — по плечо.
// Герои стоят на верхнем ярусе ПЕРЕД постаментом и сбоку от трибуны (ступни на полу, контактная тень); никто не заходит за трибуну.
// Свет — прожекторы сверху: noirShade([.35, -1]), холодный отсвет; фотографы на переднем плане — силуэты спиной (контровой свет сцены).
import { W, H, toS, plate, img, lazy, silhouette, glowSpot, blurred } from './common.js';
import { person } from '../chars_L2.js';
import { dario, daniela } from '../chars_L2.js';
import { photographer } from '../chars.js';
import { pressCamera } from '../props.js';
import { clamp, lerp } from 'engine';
import stagePlate from '../../assets/bg_nasdaq_stage.png';

export const CFG = {
  fs: .42, light: [.35, -1], warm: '#dfe8ff',
  dario: [1078, 812], daniela: [672, 812],          // ступни
  bellRim: [1234, 622], bellC: [1290, 595], bellMouth: [1290, 642],
  photogs: [{ at: [430, 1150], fs: .52, side: 1 }, { at: [1500, 1160], fs: .54, side: -1 }],   // ступни за нижним краем кадра (общий k 1.55): видны голова, плечи и фотоаппарат у лица, спиной (ревью #1)
  views: { wide: { cx: 960, cy: 600, k: 1.55 },   // общий #1 — сцена кадрирована по героям: Дарио и Даниэла ~1/3 высоты кадра (замечание координатора)
    stage: { cx: 960, cy: 560, k: 1.0 }, bell: { cx: 1290, cy: 600, k: 3.0 }, mid: { cx: 880, cy: 600, k: 1.75 } },
};
export const views = CFG.views;
const I = { plate: img(stagePlate) };
export const A = lazy([I.plate], () => ({ plate: I.plate, plateB3: blurred(I.plate, 3) }));
export const CAST = { D: dario(), N: daniela(), P1: photographer(), P2: photographer() };

// конфетти: детерминированные листочки; depth 0 — дальние (мелкие, медленные), 1 — ближние. Экранные координаты, параллакс от камеры.
const NC = 140, COLS = ['#f2c14e', '#f6d77a', '#9fd0ff', '#ffffff', '#e8a93a', '#7ab8ff'];
const h01 = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
// blow: { t0, at:[x,y] экрана } — волна звука от колокола: листочки отлетают от точки и растут к камере; avoid: [[x, y, r]] — круги (лица), куда ближний слой не ложится
export function confetti(ctx, t, v, o = {}) {
  const k = v.k, blow = o.blow, dens = o.dens ?? 1;
  for (let i = 0; i < NC * dens; i++) {
    const d = h01(i * 3.1), x0 = h01(i * 7.7) * (W + 200) - 100, sp = 60 + 120 * d, y = ((h01(i * 1.3) * (H + 200) + t * sp * k) % (H + 200)) - 100;
    let x = x0 + Math.sin(t * (1 + d) + i) * 30 * k, yy = y, sz = (6 + 12 * d) * k * (o.size || 1), a = 1;
    if (blow && t > blow.t0) { const u = t - blow.t0, dx = x - blow.at[0], dy = yy - blow.at[1], l = Math.hypot(dx, dy) || 1, f = 900 * u * (1 - Math.min(1, l / 1400)) * (1.4 - d);
      x += dx / l * f; yy += dy / l * f; sz *= 1 + 2.2 * u * (1 - Math.min(1, l / 1600)); a = Math.max(0, 1 - u * .25); }
    if (o.avoid && o.avoid.some(([hx, hy, hr]) => Math.hypot(x - hx, yy - hy) < hr + sz)) continue;   // передний слой не ложится на лица героев
    ctx.save(); ctx.globalAlpha = a; ctx.translate(x, yy); ctx.rotate(t * (2 + 3 * d) + i); ctx.scale(1, Math.cos(t * (4 + 5 * d) + i * 2));
    ctx.fillStyle = COLS[i % COLS.length]; ctx.fillRect(-sz / 2, -sz * .35, sz, sz * .7); ctx.restore();
  }
}
// фотографы на переднем плане спиной, силуэтами; flash(i, t) -> 0..1 вспышка камеры i
// o.camUp (новая опция, ревью 3 #1): кисти держат фотоаппарат у лица, сам фотоаппарат рисуется поверх силуэта всегда (объектив и вспышка читаются)
export function photogs(ctx, v, t, T, flash = () => 0, o = {}) {
  CFG.photogs.forEach((g, i) => {
    const C = i ? CAST.P2 : CAST.P1, f = flash(i, t);
    let head = null;
    const hy = o.camUp ? -760 : -640, hx = o.camUp ? 50 : 70;
    silhouette(ctx, x => { const r = person(x, v, t, T, { C, at: g.at, fs: g.fs, view: 'back', facing: g.side, light: CFG.light, keys: [[0, 'neutral']],
      L: { k: 1, fig: [g.side * (o.camUp ? 105 : 150) - hx, hy] }, R: { k: 1, fig: [g.side * (o.camUp ? 105 : 150) + hx, hy] } }); head = r.head;
      pressCamera(x, r.head[0] + g.side * 150 * g.fs * v.k, r.head[1] - 40 * g.fs * v.k, 1.25 * g.fs * v.k, 0, g.side); }, '#0e0c18', { dx: -4 * g.side, dy: 5, col: 'rgba(170,190,255,.6)' });
    if (head && (f > .02 || o.camUp)) pressCamera(ctx, head[0] + g.side * 150 * g.fs * v.k, head[1] - 40 * g.fs * v.k, 1.25 * g.fs * v.k, f, g.side);   // вспышка поверх силуэта
  });
}
// сцена биржи: o = { blur, solo, dario: {...person}, daniela: {...person}, photogs: flash fn | false, confetti: {…} | false }
export function stage(ctx, v, t, T, o = {}) {
  const a = A(); if (!a) return {};
  if (!o.solo) plate(ctx, o.blur ? a.plateB3 : a.plate, v);
  if (!o.solo && o.bellA) bellSwing(ctx, v, o.bellA);
  if (!o.solo && o.confettiBack !== false) confetti(ctx, t, v, { dens: .5, size: .7 });
  const res = {};
  if (o.daniela) res.N = person(ctx, v, t, T, { C: CAST.N, at: CFG.daniela, fs: CFG.fs, sp: 'DANIELA', light: CFG.light, warm: CFG.warm, shadow: true, ...o.daniela });
  if (o.dario) res.D = person(ctx, v, t, T, { C: CAST.D, at: CFG.dario, fs: CFG.fs, sp: 'DARIO', light: CFG.light, warm: CFG.warm, shadow: true, ...o.dario });
  const avoid = [res.N, res.D].filter(Boolean).map(r => [r.head[0], r.head[1], 190 * r.s]);
  if (!o.solo && o.confetti !== false) confetti(ctx, t, v, { avoid, ...(o.confetti || {}) });
  if (!o.solo && o.photogs) photogs(ctx, v, t, T, o.photogs, { camUp: o.photogCam });
  return res;
}
// колокол качается после удара: тот же колокол с плейта, повёрнутый вокруг подвеса (между стойками рамы); ang — рад
export function bellSwing(ctx, v, ang) {
  const a = A(); if (!a || Math.abs(ang) < 1e-4) return; const piv = toS(v, [1290, 533]), box = [1225, 527, 130, 146], C0 = toS(v, [1225, 470]), C1 = toS(v, [1355, 690]);
  ctx.save(); ctx.beginPath(); ctx.rect(C0[0], C0[1], C1[0] - C0[0], C1[1] - C0[1]); ctx.clip(); ctx.translate(piv[0], piv[1]); ctx.rotate(ang); ctx.scale(1.04, 1.02); ctx.translate(-piv[0], -piv[1]);
  const Q0 = toS(v, [box[0], box[1]]), Q1 = toS(v, [box[0] + box[2], box[1] + box[3]]); ctx.drawImage(a.plate, box[0], box[1], box[2], box[3], Q0[0], Q0[1], Q1[0] - Q0[0], Q1[1] - Q0[1]); ctx.restore();
}
// звуковая волна от колокола: кольца расходятся (u — время от удара, с)
export function bellWave(ctx, P, u, R0 = 80) {
  if (u < 0 || u > 1.2) return; ctx.save(); ctx.globalCompositeOperation = 'screen';
  for (let i = 0; i < 3; i++) { const q = u - i * .12; if (q <= 0) continue; const r = R0 + q * 1600, al = Math.max(0, .55 * (1 - q / 1.1));
    ctx.strokeStyle = `rgba(255,236,180,${al})`; ctx.lineWidth = 10 * (1 - q * .6); ctx.beginPath(); ctx.arc(P[0], P[1], r, 0, Math.PI * 2); ctx.stroke(); }
  ctx.restore();
}
export { glowSpot, clamp, lerp };
