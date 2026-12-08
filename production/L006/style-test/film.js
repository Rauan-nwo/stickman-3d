// L006 style-test/film.js — проба облика «Garage 2005» (история основателей YouTube). 1920x1080, 30 fps, без звука, ~27.5 с.
// Планы:  S1 0–10 с     гараж: длинный проезд по слоям параллакса (окно — дальний, комната и герои — средний, лампа и предметы у камеры — ближние)
//         S2 10–14.5 с  крупный план: Карим жмёт Upload (лицо в свете монитора, кисть на мыши, экран)
//         S3 14.5–20.5 с рамка плеера + вставка-«архив» 4:3 «камкордер 2005»: стикмен перед слонами
//         S4 20.5–27.5 с тройка у монитора во весь кадр -> камера выходит из окна видео: шкала глав, счётчик, комментарии
// Кадры-стиллы: still_garage — 9.7 с, still_closeup — 12.9 с, still_player — 27.2 с (make.mjs).
// Параметры (--set): solo=k|w — только герои на чёрном/белом (проверка непрозрачности), vig=0 — без виньетки.
// Свет живой, но медленный: лампа качается 0.19 Гц, монитор «дышит» 0.3 Гц (только у источника), фары за окном — одно событие на план.
import { E, clamp, lerp, talkMouth } from 'engine';
import { ytPlayer, camcorder2005 } from 'engine/templates/ytplayer.js';
import { W, H, toS, plate, img, ok, blurred, polyMask, masked, glowSpot, soft, armShadow, canvas } from '../film/staging/common.js';
import { person } from '../film/chars_L2.js';
import { chad, steve, javed, garageShade, camcorder } from '../film/chars_L6.js';
import garageSrc from './plates/bg_garage.png';
import zooSrc from './plates/bg_zoo.png';

// ---------- палитра облика (README.md) ----------
export const PAL = { ink: '#1a1210', amber: '#ffc070', lampRGB: '255,196,120', crtRGB: '160,232,236', crt: '#a8ecec', plum: '#3a2228', caramel: '#c8763a', wood: '#8e4a22',
  beige: '#e2d6ba', beigeMid: '#c8b998', beigeLo: '#9c8c6c', terracotta: '#b5532e', cream: '#f4ead2', dusk0: '#7c6a9a', dusk1: '#f2a060' };
const TAU = Math.PI * 2, V1 = { cx: 960, cy: 540, k: 1 };
const sm = (t, a, b) => E.inOutSine(clamp((t - a) / (b - a)));
const view = (ctx, v) => { ctx.translate(W / 2 - v.cx * v.k, H / 2 - v.cy * v.k); ctx.scale(v.k, v.k); };
const parView = (v, p) => ({ cx: 960 + (v.cx - 960) * p, cy: 540 + (v.cy - 540) * p, k: 1 + (v.k - 1) * p });
const lerpV = (a, b, u) => ({ cx: lerp(a.cx, b.cx, u), cy: lerp(a.cy, b.cy, u), k: Math.exp(lerp(Math.log(a.k), Math.log(b.k), u)) });
const rr = (ctx, x, y, w, h, r, fill, lw = 6, stroke = PAL.ink) => { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (lw) { ctx.lineWidth = lw; ctx.strokeStyle = stroke; ctx.stroke(); } };
const pg = (ctx, pts, fill, lw = 6, stroke = PAL.ink) => { ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (lw) { ctx.lineJoin = 'round'; ctx.lineWidth = lw; ctx.strokeStyle = stroke; ctx.stroke(); } };
function vignette(ctx, k = .34) { const g = ctx.createRadialGradient(W / 2, H / 2, H * .42, W / 2, H / 2, H * 1.05); g.addColorStop(0, 'rgba(30,12,8,0)'); g.addColorStop(1, `rgba(30,12,8,${k})`); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }

// ---------- плейты и маски ----------
const IM = { garage: img(garageSrc), zoo: img(zooSrc) };
// стол гаража (пиксели плейта 1920x1080): столешница y 770–885, ниже — фасад; маска закрывает сидящих ниже задней кромки
const DESK = [[150, 770], [1668, 770], [1905, 884], [1920, 890], [1920, 1080], [0, 1080], [0, 890], [8, 884]];
let A = null;
function assets() { if (A) return A; if (!ok(IM.garage) || !ok(IM.zoo)) return null;
  const b6 = blurred(IM.garage, 6); return (A = { plate: IM.garage, b6, desk: masked(IM.garage, polyMask([DESK])), zoo: IM.zoo }); }

// ---------- дальний слой: вечер за окном (рисуется кодом в проёмах стекла, отстаёт от камеры) ----------
const PANES = [[[1340, 287], [1518, 287], [1518, 502], [1340, 502]], [[1560, 287], [1770, 287], [1770, 466], [1668, 466], [1652, 480], [1646, 502], [1560, 502]]];
function palm(ctx, x, y, h, lean) { ctx.strokeStyle = '#4a3850'; ctx.lineCap = 'round'; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + lean * .2, y - h * .5, x + lean, y - h); ctx.stroke();
  ctx.fillStyle = '#4a3850'; for (let i = 0; i < 7; i++) { const a = -Math.PI * .5 + (i - 3) * .52; ctx.save(); ctx.translate(x + lean, y - h); ctx.rotate(a + Math.sign(i - 3) * .35); ctx.beginPath(); ctx.ellipse(26, 0, 30, 8, 0, 0, TAU); ctx.fill(); ctx.restore(); } }
function windowSky(ctx, v, t, car) {
  ctx.save();
  ctx.save(); view(ctx, v); ctx.beginPath(); for (const P of PANES) { P.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); } ctx.restore(); ctx.clip();
  view(ctx, parView(v, .55));
  const g = ctx.createLinearGradient(0, 250, 0, 520); g.addColorStop(0, '#75648f'); g.addColorStop(.45, '#b8789a'); g.addColorStop(.8, '#f29a5e'); g.addColorStop(1, '#f6b878'); ctx.fillStyle = g; ctx.fillRect(1100, 100, 900, 600);
  ctx.fillStyle = '#f7b987'; ctx.beginPath(); ctx.moveTo(1590, 392); ctx.arc(1612, 380, 20, Math.PI, TAU * .78); ctx.arc(1650, 364, 30, Math.PI * 1.1, TAU * .95); ctx.arc(1694, 378, 22, Math.PI * 1.3, TAU); ctx.lineTo(1722, 392); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#5a4a6e'; for (const [x, y, r] of [[1350, 492, 40], [1396, 500, 30], [1440, 506, 26], [1300, 500, 40]]) { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); }
  palm(ctx, 1412, 520, 150, 4); palm(ctx, 1468, 520, 215, 12);
  // фары: машина проходит по улице за окном (перед домом); мягкое тёплое пятно + две точки
  if (car > 0 && car < 1) { const cx = lerp(1250, 1900, car), cy = 500, a = Math.sin(Math.PI * car);
    const gl = ctx.createRadialGradient(cx, cy, 0, cx, cy, 130); gl.addColorStop(0, `rgba(255,236,190,${.85 * a})`); gl.addColorStop(.4, `rgba(255,214,150,${.35 * a})`); gl.addColorStop(1, 'rgba(255,214,150,0)'); ctx.fillStyle = gl; ctx.fillRect(cx - 130, cy - 130, 260, 260); }
  pg(ctx, [[1500, 520], [1500, 470], [1528, 458], [1690, 444], [1690, 428], [1760, 428], [1760, 444], [1960, 444], [1960, 520]], '#6e5f92', 3, '#4a3e66');
  ctx.fillStyle = '#4f446e'; ctx.fillRect(1600, 478, 44, 42); ctx.fillRect(1700, 478, 60, 42);
  if (car > 0 && car < 1) { const cx = lerp(1250, 1900, car); ctx.fillStyle = '#fff4d0'; ctx.beginPath(); ctx.arc(cx, 503, 5, 0, TAU); ctx.arc(cx + 16, 503, 5, 0, TAU); ctx.fill(); }
  ctx.restore();
  // шнур жалюзи (был на плейте поверх стекла) — на среднем слое
  ctx.save(); view(ctx, v); ctx.strokeStyle = PAL.ink; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(1740, 287); ctx.lineTo(1740, 352); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(1740, 364, 8, 14, 0, 0, TAU); ctx.fillStyle = '#d8a45a'; ctx.fill(); ctx.stroke();
  // отсвет фар на стене у окна (локально, одно событие)
  if (car > 0 && car < 1) { const a = Math.sin(Math.PI * car) * .16, x = lerp(1050, 1300, car); const gl = ctx.createLinearGradient(x - 90, 0, x + 90, 0); gl.addColorStop(0, 'rgba(255,226,170,0)'); gl.addColorStop(.5, `rgba(255,226,170,${a})`); gl.addColorStop(1, 'rgba(255,226,170,0)');
    ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = gl; ctx.beginPath(); ctx.moveTo(x - 90, 250); ctx.lineTo(x + 90, 250); ctx.lineTo(x + 40, 760); ctx.lineTo(x - 140, 760); ctx.closePath(); ctx.fill(); }
  ctx.restore();
}

// ---------- предметы (кодом, cel: 2–3 тона + тёмный контур) ----------
// подвесная лампа над столом: качается медленно (0.19 Гц); возвращает точку лампочки (плейт)
const lampA = t => .05 * Math.sin(TAU * t / 5.2) + .014 * Math.sin(TAU * t / 3.1 + 1);
function lamp(ctx, v, t) { const a = lampA(t), ax = 900, ay = -60, L = 190;
  ctx.save(); view(ctx, v); ctx.translate(ax, ay); ctx.rotate(a);
  ctx.strokeStyle = PAL.ink; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, L); ctx.stroke();
  rr(ctx, -14, L - 6, 28, 22, 5, '#5a3a2a', 5);
  const g = ctx.createLinearGradient(-90, 0, 90, 0); g.addColorStop(0, '#d0683a'); g.addColorStop(.55, PAL.terracotta); g.addColorStop(1, '#7a321c');
  pg(ctx, [[-30, L + 14], [30, L + 14], [92, L + 84], [-92, L + 84]], g, 6);
  ctx.beginPath(); ctx.ellipse(0, L + 84, 92, 12, 0, 0, TAU); ctx.fillStyle = '#ffe6a8'; ctx.fill(); ctx.lineWidth = 5; ctx.stroke();
  ctx.strokeStyle = 'rgba(255,220,170,.55)'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-34, L + 26); ctx.lineTo(-72, L + 70); ctx.stroke();
  ctx.restore();
  return [ax - Math.sin(a) * (L + 84), ay + Math.cos(a) * (L + 84)];
}
// ЭЛТ-монитор со спины (экран к героям): x — центр, yb — низ на столешнице (плейт)
function crtBack(ctx, x, yb) {
  ctx.save(); ctx.translate(x, yb); ctx.lineJoin = 'round';
  ctx.fillStyle = 'rgba(40,14,10,.4)'; ctx.beginPath(); ctx.ellipse(6, 2, 132, 13, 0, 0, TAU); ctx.fill();
  pg(ctx, [[-70, -14], [70, -14], [86, 0], [-86, 0]], PAL.beigeLo, 5);
  rr(ctx, -118, -206, 236, 194, 22, PAL.beigeMid, 6);
  const g = ctx.createLinearGradient(-80, -190, 80, -40); g.addColorStop(0, PAL.beige); g.addColorStop(1, PAL.beigeMid);
  rr(ctx, -84, -182, 168, 146, 30, g, 5);
  ctx.strokeStyle = 'rgba(60,40,24,.55)'; ctx.lineWidth = 4; ctx.lineCap = 'round'; for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.moveTo(-44, -156 + i * 14); ctx.lineTo(44, -156 + i * 14); ctx.stroke(); }
  rr(ctx, -30, -70, 60, 22, 4, '#efe6cc', 3, 'rgba(60,40,24,.6)');
  ctx.strokeStyle = PAL.ink; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(40, -44); ctx.bezierCurveTo(70, -10, 130, -6, 170, 6); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,240,210,.55)'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-108, -190); ctx.lineTo(-108, -60); ctx.stroke();
  ctx.restore();
}
function keyboard(ctx, x, y) { ctx.save(); ctx.translate(x, y);
  pg(ctx, [[-92, -18], [92, -18], [104, 16], [-104, 16]], PAL.beige, 5); pg(ctx, [[-104, 16], [104, 16], [104, 24], [-104, 24]], PAL.beigeLo, 4);
  ctx.fillStyle = 'rgba(70,50,30,.5)'; for (let r = 0; r < 3; r++) for (let c = 0; c < 11; c++) ctx.fillRect(-84 + c * 15.6 + r * 2 - (r - 1) * c * .5, -13 + r * 9, 11, 5.5); ctx.restore(); }
function chairBack(ctx, x, y0, y1, w) { rr(ctx, x - w / 2, y0, w, y1 - y0, 34, PAL.plum, 6); rr(ctx, x - w / 2 + 16, y0 + 16, w - 32, y1 - y0 - 10, 22, '#4c2c30', 0);
  ctx.strokeStyle = 'rgba(255,190,130,.22)'; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x - w / 2 + 14, y0 + 40); ctx.lineTo(x - w / 2 + 14, y1 - 60); ctx.stroke(); }
// ближний слой: коробки и ЭЛТ у самой камеры (не в фокусе, проходят быстрее комнаты)
function nearStuff(ctx, v) { const nv = parView(v, 1.6);
  soft(ctx, 5, x => { x.save(); view(x, nv); x.translate(-150, 0);
    rr(x, -30, 640, 300, 190, 10, '#8a5a34', 7); rr(x, 10, 480, 230, 165, 10, '#9a6a3e', 7); x.fillStyle = '#5a3820'; x.fillRect(60, 520, 90, 16); x.fillRect(40, 690, 110, 18); rr(x, -40, 825, 330, 300, 10, '#7a4a2a', 7);
    x.restore(); }, 1, .36);
}

// ---------- герои гаража ----------
const C = { chad: chad(), steve: steve(), javed: javed() };
const SEAT = { chad: [560, 860], steve: [940, 860], javed: [1480, 860] }, FS = .9, MON = [1215, 866];
const TALK = ['open', 'O', 'smile', 'flat', 'open', 'smileS'];
// сцена гаража в виде v. e — «состояние игры»: { chadLook, chadPoint 0..1, chadDraw, type 0..1 (Стив печатает), steveUp 0..1, camUp 0..1, rec, car, glow, faces: { chad, steve, javed } }
function garage(ctx, v, t, e, opt = {}) {
  const a = assets(); if (!a) return; const solo = opt.solo;
  let bulb = [900, 214];
  if (solo) { ctx.fillStyle = solo === 'w' ? '#fff' : '#000'; ctx.fillRect(0, 0, W, H); }
  else { plate(ctx, a.plate, v); windowSky(ctx, v, t, e.car ?? -1);
    // свечение фонового монитора «дышит» (0.3 Гц, только у источника)
    const P = toS(v, [1716, 575]); glowSpot(ctx, P[0], P[1], 150 * v.k, PAL.crtRGB, .1 + .035 * Math.sin(TAU * .3 * t));
    ctx.save(); view(ctx, v); for (const k of ['chad', 'steve', 'javed']) chairBack(ctx, SEAT[k][0], 610, 900, 232); ctx.restore(); }
  const gl = (e.glow ?? 1) * (1 + .05 * Math.sin(TAU * .3 * t + 1));
  // кисти: на столешнице (плейт), жесты — смещением цели
  const pt = (p, q, u, lift = 0) => [lerp(p[0], q[0], u), lerp(p[1], q[1], u) - lift * Math.sin(Math.PI * u)];
  const dr = e.chadDraw ? [Math.sin(t * 2.1) * 9, Math.cos(t * 1.7) * 4] : [0, 0];
  const ty = k => (e.type ? Math.max(0, Math.sin(t * 9 + k * 2.4)) * 5 * e.type : 0), tx = k => (e.type ? Math.sin(t * 2.3 + k * 1.9) * 12 * e.type : 0);
  const cast = [
    { C: C.chad, at: SEAT.chad, view: 'threeQuarter', facing: 1, look: e.chadLook ?? [.7, .2], keys: e.faces?.chad || [[0, 'calm']], shade: garageShade([.55, -1]), seed: 3,
      L: { k: 1, to: [458 + dr[0], 832 + dr[1]] }, R: { k: 1, to: pt([655, 836], [742, 690], e.chadPoint ?? 0, 30) }, tilt: .04 * (e.chadPoint ?? 0) },
    { C: C.steve, at: SEAT.steve, view: 'threeQuarter', facing: 1, look: e.steveLook ?? [.5, .45], keys: e.faces?.steve || [[0, 'calm']], shade: garageShade([-.3, -1]), seed: 7,
      L: { k: 1, to: [882 + tx(0), 836 - ty(0)] }, R: { k: 1, to: pt([992 + tx(1), 836 - ty(1)], [1082, 438], e.steveUp ?? 0, 0) }, lean: -.03 * (e.steveUp ?? 0) },
    { C: C.javed, at: SEAT.javed, view: 'threeQuarter', facing: -1, look: e.javedLook ?? [-.7, .3], keys: e.faces?.javed || [[0, 'calm']], shade: garageShade([-.6, -1]), seed: 11,
      L: { k: 1, to: [1392, 836] }, R: { k: 1, to: pt([1592, 838], [1584, 668], e.camUp ?? 0, 0) }, heldR: camcorder(-1, e.rec ?? 0) },
  ].map(c => ({ ...c, fs: FS, pin: 'seat', sp: '', shadow: false, lit: false }));
  const res = cast.map(c => person(ctx, v, t, t, { ...c, only: 'base' }));
  if (!solo) {
    plate(ctx, a.desk, v);
    const M = toS(v, [MON[0], MON[1] - 120]); glowSpot(ctx, M[0], M[1] - 60 * v.k, 380 * v.k, PAL.crtRGB, .3 * gl);   // холодный контр-свет монитора на лицах и столе
    ctx.save(); view(ctx, v);
    // лист с эскизом и карандаш у Чада, клавиатура Стива, монитор
    pg(ctx, [[392, 806], [520, 802], [536, 856], [396, 862]], PAL.cream, 4); ctx.strokeStyle = 'rgba(60,40,30,.6)'; ctx.lineWidth = 3; ctx.strokeRect(420, 816, 76, 30); ctx.beginPath(); ctx.moveTo(452, 825); ctx.lineTo(452, 838); ctx.lineTo(466, 831); ctx.closePath(); ctx.stroke();
    keyboard(ctx, 936, 834); crtBack(ctx, MON[0], MON[1]);
    ctx.restore();
    // тени предплечий на столешнице
    const up = [e.chadPoint ?? 0, e.steveUp ?? 0, e.camUp ?? 0];
    res.forEach((r, i) => { armShadow(ctx, r.el, r.hl, .8, r.s, null); armShadow(ctx, r.er, r.hr, .8 * (1 - clamp(up[i] * 3)), r.s, null); });
  }
  for (const c of cast) person(ctx, v, t, t, { ...c, only: 'front' });
  if (!solo) {
    bulb = lamp(ctx, parView(v, 1.12), t);
    const B = toS(parView(v, 1.12), bulb); glowSpot(ctx, B[0], B[1] + 30 * v.k, 300 * v.k, PAL.lampRGB, .3);
    if (opt.near !== false) nearStuff(ctx, v);
  }
}
// ---------- S2: крупный план — Карим жмёт Upload ----------
const CLICK = 1.7;
function crtFront(ctx, t) {                                  // монитор слева, экран к зрителю и к герою (скос)
  const up = clamp((t - CLICK) / 2.4), pressed = t > CLICK && t < CLICK + .22;
  ctx.save(); ctx.translate(190, 462); ctx.transform(1, -.07, 0, 1, 0, 0); ctx.lineJoin = 'round';
  pg(ctx, [[150, 432], [330, 432], [372, 486], [110, 486]], PAL.beigeLo, 7);
  pg(ctx, [[4, 14], [-120, 60], [-120, 372], [4, 424]], PAL.beigeLo, 7);
  rr(ctx, 0, 0, 480, 436, 28, PAL.beige, 8); ctx.fillStyle = PAL.beigeMid; ctx.beginPath(); ctx.roundRect(4, 356, 472, 76, [0, 0, 24, 24]); ctx.fill();
  rr(ctx, 38, 34, 404, 312, 20, '#dff4f0', 7);
  ctx.save(); ctx.beginPath(); ctx.roundRect(42, 38, 396, 304, 16); ctx.clip(); ctx.translate(42, 38);
  ctx.fillStyle = '#eef6f2'; ctx.fillRect(0, 0, 396, 304); ctx.fillStyle = '#c4472d'; ctx.fillRect(0, 0, 396, 40);
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(14, 10); ctx.lineTo(14, 30); ctx.lineTo(31, 20); ctx.closePath(); ctx.fill();
  ctx.font = 'bold 24px Verdana, Arial'; ctx.textAlign = 'left'; ctx.fillText('ClipBox', 42, 29);
  ctx.fillStyle = '#2a2622'; ctx.font = 'bold 26px Verdana, Arial'; ctx.fillText('Upload a video', 20, 82);
  ctx.fillStyle = '#fff'; ctx.fillRect(20, 100, 356, 42); ctx.strokeStyle = '#6e695f'; ctx.lineWidth = 2; ctx.strokeRect(20, 100, 356, 42);
  ctx.fillStyle = '#2b4f96'; ctx.font = '22px Verdana, Arial'; ctx.fillText('me_at_the_zoo.avi', 30, 129);
  // кнопка Upload (фаска; в момент щелчка — вдавлена)
  const bx = 96, by = 166, bw = 204, bh = 62; ctx.fillStyle = pressed ? '#b9b4a8' : '#d9d5ca'; ctx.fillRect(bx, by, bw, bh);
  ctx.fillStyle = pressed ? '#8f8a7e' : '#f6f4ee'; ctx.fillRect(bx, by, bw, 4); ctx.fillRect(bx, by, 4, bh); ctx.fillStyle = pressed ? '#f6f4ee' : '#8f8a7e'; ctx.fillRect(bx, by + bh - 4, bw, 4); ctx.fillRect(bx + bw - 4, by, 4, bh);
  ctx.strokeStyle = '#2a2622'; ctx.lineWidth = 2.5; ctx.strokeRect(bx, by, bw, bh);
  ctx.fillStyle = '#2a2622'; ctx.font = 'bold 34px Verdana, Arial'; ctx.textAlign = 'center'; ctx.fillText('Upload', bx + bw / 2 + (pressed ? 2 : 0), by + 43 + (pressed ? 2 : 0));
  // полоса загрузки после щелчка
  if (t > CLICK + .2) { ctx.fillStyle = '#fff'; ctx.fillRect(20, 250, 356, 26); ctx.strokeStyle = '#6e695f'; ctx.strokeRect(20, 250, 356, 26); ctx.fillStyle = '#c4472d'; ctx.fillRect(23, 253, 350 * E.outCubic(up), 20);
    ctx.fillStyle = '#2a2622'; ctx.font = 'bold 20px Verdana, Arial'; ctx.textAlign = 'left'; ctx.fillText(`Uploading… ${Math.round(100 * E.outCubic(up))}%`, 20, 298); }
  // курсор едет к кнопке
  const cu = E.inOutCubic(clamp((t - .35) / 1.0)), cx = lerp(330, 236, cu), cy = lerp(260, 206, cu);
  ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx, cy + 30); ctx.lineTo(cx + 8, cy + 23); ctx.lineTo(cx + 14, cy + 36); ctx.lineTo(cx + 20, cy + 33); ctx.lineTo(cx + 14, cy + 21); ctx.lineTo(cx + 24, cy + 21); ctx.closePath();
  ctx.fillStyle = '#fff'; ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = '#111'; ctx.stroke();
  ctx.restore();
  for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(330 + i * 34, 394, 9, 0, TAU); ctx.fillStyle = PAL.beige; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = PAL.ink; ctx.stroke(); }
  ctx.beginPath(); ctx.arc(60, 394, 7, 0, TAU); ctx.fillStyle = '#6ad08a'; ctx.fill();
  ctx.strokeStyle = 'rgba(255,248,224,.6)'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(14, 30); ctx.lineTo(14, 330); ctx.stroke();
  ctx.restore();
}
const Cj = javed();
function closeup(ctx, t, solo) {
  const a = assets(); if (!a) return;
  const z = lerp(1, 1.07, sm(t, 0, 4.5)), fx = 900, fy = 640;
  ctx.save(); ctx.translate(W / 2, H / 2); ctx.scale(z, z); ctx.translate(-lerp(W / 2, fx, (z - 1) * 3), -lerp(H / 2, fy, (z - 1) * 3));
  const breathe = 1 + .05 * Math.sin(TAU * .3 * t), boost = 1 + .18 * sm(t, CLICK, CLICK + .6), press = t > CLICK && t < CLICK + .22 ? 1 : 0;
  if (solo) { ctx.fillStyle = solo === 'w' ? '#fff' : '#000'; ctx.fillRect(-100, -100, W + 200, H + 200); }
  else { plate(ctx, a.b6, { cx: 700, cy: 520, k: 2.15 }); ctx.fillStyle = 'rgba(46,20,12,.3)'; ctx.fillRect(-100, -100, W + 200, H + 200);
    glowSpot(ctx, 1500, 80, 760, PAL.lampRGB, .22);
    chairBack(ctx, 1206, 520, 1200, 400); }
  const o = { C: Cj, at: [1196, 1078], fs: 1.6, pin: 'seat', view: 'threeQuarter', facing: -1, sp: '', shadow: false, lit: false, seed: 5,
    look: [-.75, t < CLICK + .5 ? .3 : .12], keys: [[0, 'neutral'], [CLICK + .45, 'surprised'], [CLICK + 1.5, 'smile']], ...(t < CLICK + .4 ? { mouth: 'flat' } : {}), shade: garageShade([-1, -.15], { warm: '#bdeef2' }),
    L: { k: 1, to: [852, 962 + press * 6] }, R: { k: 1, to: [1420, 992] }, tilt: -.02 * sm(t, CLICK + .4, CLICK + 1.2) };
  const r = person(ctx, V1, t, t, { ...o, only: 'base' });
  if (!solo) {
    glowSpot(ctx, 640, 630, 720, PAL.crtRGB, .2 * breathe * boost);                                   // монитор светит на лицо (контр-свет к янтарю комнаты)
    // столешница
    const g = ctx.createLinearGradient(0, 890, 0, 1090); g.addColorStop(0, '#d08040'); g.addColorStop(1, '#93481f'); ctx.fillStyle = g; ctx.fillRect(-100, 892, W + 200, 300);
    ctx.fillStyle = PAL.ink; ctx.fillRect(-100, 888, W + 200, 7); ctx.fillStyle = 'rgba(255,214,150,.35)'; ctx.fillRect(-100, 897, W + 200, 5);
    glowSpot(ctx, 700, 990, 520, PAL.crtRGB, .16 * breathe * boost); glowSpot(ctx, 1560, 1000, 420, PAL.lampRGB, .25);
    crtFront(ctx, t);
    // мышь и провод
    ctx.strokeStyle = PAL.ink; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(812, 958); ctx.bezierCurveTo(770, 940, 740, 968, 690, 950); ctx.stroke();
    ctx.fillStyle = 'rgba(40,14,10,.4)'; ctx.beginPath(); ctx.ellipse(858, 990, 62, 12, 0, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.ellipse(852, 968, 54, 30, -.08, 0, TAU); ctx.fillStyle = PAL.beige; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = PAL.ink; ctx.stroke();
    ctx.save(); ctx.beginPath(); ctx.ellipse(852, 968, 54, 30, -.08, 0, TAU); ctx.clip(); ctx.fillStyle = press ? '#a89a7a' : PAL.beigeMid; ctx.fillRect(790, 930, 46, 80); ctx.fillStyle = PAL.ink; ctx.fillRect(834, 930, 4, 80); ctx.restore();
    armShadow(ctx, r.er, r.hr, .8, r.s, null);
  }
  person(ctx, V1, t, t, { ...o, only: 'front' });
  ctx.restore();
}

// ---------- S3: архив «камкордер 2005» — стикмен перед слонами ----------
const Cz = javed();
function zoo(x, vw, vh, t) {
  const a = assets(); if (!a) return;
  const sx = Math.sin(TAU * .27 * t) * 9 + Math.sin(TAU * .11 * t + 1) * 6, sy = Math.cos(TAU * .21 * t) * 6;        // рука с камерой: медленное покачивание
  x.save(); x.translate(vw / 2 + sx, vh / 2 + sy); x.scale(1.05, 1.05); x.translate(-vw / 2, -vh / 2);
  x.drawImage(a.zoo, 0, 0, vw, vh);
  const g = sm(t, 2.5, 3.0) * (1 - sm(t, 4.4, 4.9)), talking = t > .9 && t < 5.4;
  person(x, V1, t, t, { C: Cz, at: [410, 1236], fs: 1.28, pin: 'feet', view: 'front', facing: 1, sp: '', shadow: false, lit: false, seed: 9,
    look: [.55 * g, -.1 * g], keys: [[0, 'smile'], [.9, 'talk']], mouth: talking ? talkMouth(t, TALK, 4).mouth.replace(/^teeth.*/, 'open') : 'smile',
    shade: garageShade([-.6, -1], { warm: '#fff2c8' }), R: { k: g, to: [650, 560] }, tilt: .03 * g });
  x.restore();
}
const CHAPTERS = ['PayPal', 'Garage', 'First video', 'Viral', 'Lawsuits', 'Google'];
const RELATED = [{ title: 'The pizzeria downstairs', meta: 'San Mateo · 2005', kind: 'pizza', len: '0:42' }, { title: 'Who paid for the servers?', meta: 'the PayPal money', kind: 'server', len: '1:10' },
  { title: 'A $400 camcorder', meta: 'what people filmed with', kind: 'cam', len: '0:35' }, { title: 'California, spring 2005', meta: 'before broadband video', kind: 'sunset', len: '0:58' }];
function archive(ctx, t) {
  ytPlayer(ctx, t, { site: 'ClipBox', title: 'Me at the zoo', added: 'April 23, 2005', from: 'jawed', chapters: CHAPTERS, total: 690, progress: .385 + t * .0016, aspect: 4 / 3,
    zoom: .1 * sm(t, 0, 6),
    counter: { label: 'Views', value: tt => Math.floor(1 + 36 * E.inOutSine(clamp((tt - .8) / 4.8))) },
    comments: [{ user: 'skater_dan', text: 'wait... anyone can upload here?', at: 2.2 }, { user: 'mia84', text: 'cool elephants :)', at: 4.1 }],
    related: RELATED.map((r, i) => ({ ...r, at: i < 2 ? -9 : undefined })).slice(0, 2).concat([{ ...RELATED[2], at: 3.2 }]),
    video: (x, w, h) => camcorder2005(x, w, h, t, (c, vw, vh) => zoo(c, vw, vh, t)) });
}

// ---------- S1 и S4: гараж ----------
const VA = { cx: 640, cy: 548, k: 1.5 }, VB = { cx: 1012, cy: 552, k: 1.14 }, VC = { cx: 1016, cy: 566, k: 1.3 };
function s1(ctx, t, solo) {
  const u = E.inOutSine(clamp(t / 9.4)), v = lerpV(VA, VB, u);
  const turn = sm(t, 2.3, 2.9), pnt = sm(t, 8.3, 8.9), stop = sm(t, 6.2, 6.6);
  garage(ctx, v, t, { chadDraw: t < 2.2, chadLook: [lerp(-.2, .75, turn), lerp(.75, .2, turn)], chadPoint: pnt, type: 1 - stop, steveLook: [.5, lerp(.5, .2, stop)],
    car: (t - 4.6) / 2.4, glow: 1 + .25 * sm(t, 6.1, 6.7), camUp: sm(t, 7.1, 7.8), rec: t > 7.9 ? 1 : 0, javedLook: [-.7, lerp(.3, .05, sm(t, 7.1, 7.8))],
    faces: { chad: [[0, 'neutral'], [8.4, 'smile']], steve: [[0, 'neutral'], [6.5, 'smile']], javed: [[0, 'neutral'], [7.4, 'smile']] } }, { solo });
}
let OFF = null;
function s4(ctx, t, solo) {
  if (!OFF) OFF = canvas(W, H); const x = OFF.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.filter = 'none'; x.globalCompositeOperation = 'source-over'; x.clearRect(0, 0, W, H);
  const v = lerpV(VC, { cx: 1010, cy: 560, k: 1.22 }, sm(t, 0, 7)), up = sm(t, .9, 1.3) * (1 - sm(t, 2.3, 2.9));
  garage(x, v, t + 30, { chadLook: [.75, .15], chadPoint: sm(t, 3.4, 3.9) * (1 - sm(t, 5, 5.6)), type: 0, steveUp: up, steveLook: [.5, .1], car: (t - .3) / 2.4, glow: 1.25, camUp: 1 - sm(t, 1.4, 2.1), rec: t < 1.4 ? 1 : 0,
    javedLook: [-.7, .15], faces: { chad: [[0, 'smile'], [1.1, 'happy'], [2.8, 'smile']], steve: [[0, 'smile'], [.95, 'happy'], [3, 'smile']], javed: [[0, 'smile'], [1.8, 'happy'], [3.4, 'smile']] } }, { solo });
  if (solo) { ctx.drawImage(OFF, 0, 0); return; }
  vignette(x, .3);
  ytPlayer(ctx, t, { site: 'ClipBox', title: 'Three guys and a garage', added: 'May 2005', from: 'chad', chapters: CHAPTERS, total: 690, progress: .405 + t * .0016, zoom: 1 - sm(t, 2.4, 5.2),
    counter: { label: 'Views', value: tt => Math.floor(37 + 1167 * E.inOutSine(clamp((tt - 2.6) / 4.2))) },
    comments: [{ user: 'pizzaguy', text: 'this site is going to be huge', at: 4.5 }, { user: 'lena_k', text: 'showing this to my whole dorm', at: 5.3 }, { user: 'bob2005', text: 'how is this free??', at: 6.1 }],
    related: [{ ...RELATED[0] }, { ...RELATED[1] }, { ...RELATED[2] }, { ...RELATED[3], at: 5.7 }],
    video: (c, w, h) => c.drawImage(OFF, 0, 0, w, h) });
}

const SHOTS = [[0, 10, s1], [10, 14.5, closeup], [14.5, 20.5, archive], [20.5, 27.5, s4]];
export default {
  fps: 30, size: [W, H], options: { solo: '', vig: '1' },
  setup(stage, opt) {
    const solo = opt.solo === 'k' || opt.solo === 'w' ? opt.solo : '';
    return { duration: 27.5, scenes: SHOTS.map(([from, to, fn], i) => ({ id: 's' + (i + 1), from, to, look: { bloom: 0, dof: false, fogDensity: 0, vignette: 0, bg: 0x000000 },
      over: (t, f) => { const c = f.ctx; c.save(); fn(c, t - from, solo); c.restore(); if (!solo && opt.vig !== '0' && fn !== archive && fn !== s4) { c.save(); vignette(c); c.restore(); } } })) };
  },
};
