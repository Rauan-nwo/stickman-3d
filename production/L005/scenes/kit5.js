// kit5.js — общее для 3D-сцен L005 (comex, vault, spoon, derricks): время событий, камера, плоские герои chars_L5 внутри 3D.
//
// ВРЕМЯ   times(o, { dur, ev: { имя: секунды }, snap })  — параметры плана. Порядок: --set key='гл|начало текста' (timing.js:
//         dur, snap, ev[i] по порядку имён; --set w_<имя>=слово — время слова плана) → --set <имя>=секунды поверх всего.
//         Без key и без явных времён события масштабируются вместе с --set dur (стоят на тех же долях плана).
// КАМЕРА  camPath(keys, { dur, tStop, snaps }) — пролёт по сплайну (flight noirCity: ровная скорость, мягкий разгон/торможение)
//         → стоп в tStop с медленным дожимом (камера не замирает, QA D22) → рывки-наезды зумом на snaps (грамматика L004 kit.js).
// ГЕРОИ   figures(stage, { fog, light, warm }) — рисунок chars_L5 через person() фильма (тот же, что на листе героев и в 2D-главах):
//         «плейт» = экран 1:1 (как charsheet.mjs), ступни — проекция 3D-точки, масштаб — по глубине (рост 1.75 м = 860 ед.),
//         поворот по вертикали мира (на краю кадра при взгляде сверху фигура наклонена как колонны рядом). Фигура — всегда плоскость
//         к камере (2D-слой поверх 3D), ребра нет by design (QA D21). Дымка: дальние тонируются цветом тумана сцены (как 3D).
//         occlude: true — декорация перед героем закрывает его попиксельно (стойка ринга, прилавок, стеллаж).
//         Тени — 3D-пятна на полу (shadowPool), а не 2D-эллипсы: перспектива пола верная при любом ракурсе.
// ХОДЬБА  gaitPose(C, 'walk'|'run', пройдено_м, { view, facing }) — фаза шага = пройденный путь (ступня в опоре не скользит).
import { THREE, V, clamp, lerp, E } from 'engine';
import { shoulder, restHand } from 'engine';
import { GAITS, rigPose } from 'engine/chars/gaits.js';
import { blobShadow } from 'engine/chars/billboard.js';
import { flight } from 'engine/sets/noirCity.js';
import { person } from '../film/chars_L2.js';
import { clipTimes } from './timing.js';
export { grammar, flickOn, lightBoard, sstep, fovZoom } from '../../L004/scenes/kit.js';
export { paint, emit, inkHull, hullGeo, inked, rbox, rcyl, lathe, extrude, decal, glow, hazeCard, tex, setRes, camSpline, INK, edges } from 'engine/sets/noirInteriors.js';
import { fovZoom } from '../../L004/scenes/kit.js';

export const MPU = 1.75 / 860;                 // метров на единицу фигуры (рост 860 ед. = 1.75 м, staging/kit.js)
const VID = { cx: 960, cy: 540, k: 1 };        // «плейт» = экран 1:1
export const PI = Math.PI, TAU = PI * 2;

// ---------------------------------------------------------------- время плана
export function times(o, { dur = 5, ev = {}, snap = null } = {}) {
  const names = Object.keys(ev), T = o.key ? clipTimes(o.key) : null;
  const D = o.dur !== undefined && o.dur !== '' ? +o.dur : T ? T.dur : dur, k = T ? 1 : D / dur;
  const r = { dur: D, key: o.key || null, n: T ? T.n : null };
  names.forEach((n, i) => {
    let v = ev[n] * k;
    if (T && T.ev[i] != null) v = T.ev[i];
    if (T && o['w_' + n]) v = T.word(o['w_' + n]);
    if (o[n] !== undefined && o[n] !== '') v = +o[n];
    r[n] = v;
  });
  r.snap = o.snap !== undefined && o.snap !== '' ? +o.snap : T && T.snap != null ? T.snap : snap == null ? null : snap * k;
  return r;
}
export const num = (o, k, d) => (o[k] !== undefined && o[k] !== '' ? +o[k] : d);

// ---------------------------------------------------------------- камера
// keys: [{ p:[x,y,z], at:[x,y,z], fov }]; до tStop — пролёт, после — стоп с дожимом creep (доля зума в секунду); snaps — рывки
export function camPath(keys, { dur, tStop = dur, accel = .22, decel = .42, snaps = [], zoom = .1, zoom2 = .06, creep = .012 } = {}) {
  const fl = flight(keys, { dur: tStop, accel, decel });
  const f = t => {
    const c = fl(clamp(t, 0, tStop)); let z = 1;
    snaps.forEach((s, i) => { if (s != null && t > s) z *= 1 + (i ? zoom2 : zoom) * E.outCubic(clamp((t - s) / .17)); });
    if (t > tStop) z *= 1 + creep * (t - tStop);
    return { ...c, fov: fovZoom(c.fov, z) };
  };
  f.raw = fl; return f;
}
// точки пролёта (для проверки зазоров: камера не проходит сквозь декорацию и людей)
// обрезан ли человек краем кадра в состоянии камеры cs (QA B11): виден частично и крупнее frac высоты кадра -> true
export function edgeCut(stage, cs, pos, { h = 1.8, frac = .16 } = {}) {
  stage.setCamera(cs);
  const [x, y, d] = stage.project(pos), [, hy] = stage.project(pos.clone().add(new THREE.Vector3(0, h, 0)));
  if (d <= .3) return false;
  const hg = y - hy, W = stage.W, H = stage.H, half = hg * .28;
  const visible = x + half > 0 && x - half < W && y > 0 && hy < H;
  if (!visible) return false;
  const full = x - half > 0 && x + half < W && hy > 0 && y < H;
  return !full && hg > H * frac;
}
export function sampleCam(cam, dur, n = 120) { const a = []; for (let i = 0; i <= n; i++) a.push(cam(dur * i / n)); return a; }

// ---------------------------------------------------------------- ходьба / бег
// dist — пройденный путь, м (монотонно растёт со временем). w — вес шага (0 — стоит). Возвращает { pose, swing, face }
export function gaitPose(C, kind, dist, { view = 'side', facing = 1, w = 1, panic = false, stride = 150, lift = 55 } = {}) {
  const S = C.spec, run = kind === 'run', duty = run ? .36 : .56, Sfull = run ? 216 : stride;
  const ph = dist / MPU * duty / Sfull;
  const R = run ? GAITS.run(ph, { panic }) : GAITS.walk(ph, { stride, lift });
  R.bob = (R.bob || 0) * w; R.roll = (R.roll || 0) * w; R.tilt = (R.tilt || 0) * w; R.pitch = (R.pitch || 0) * w;
  if (w < 1) for (const L of R.legs) { L.f = (L.f || 0) * w; L.up = (L.up || 0) * w; }
  const P = rigPose(S, R, { view, facing });
  const sw = P.arms.map(a => a && a.to);
  return { pose: { legs: P.legs, bob: P.bob, lean: P.lean, tilt: P.tilt, dx: 0 }, swing: w > .02 ? [sw[0], sw[1]] : null, face: R.face || null };
}
// поднятая рука (знак рукой в яме, «крик»): цель кисти в единицах фигуры от плеча
export const handUp = (S, side, k = 1, out = 60, up = 330) => { const sh = shoulder(S, side); return { k, fig: [sh[0] + side * out, sh[1] - up] }; };
export const handOut = (S, side, k = 1, out = 210, up = 110) => { const sh = shoulder(S, side); return { k, fig: [sh[0] + side * out, sh[1] - up] }; };
export { shoulder, restHand };

// ---------------------------------------------------------------- герои в 3D
// item = { C, pos: V (ступни), o: {…опции person()}, occlude, bias, light, fogK, scale }
export function figures(stage, { fog = null, light = [-.5, -1], warm = '#ffc47a', bias = .15 } = {}) {
  const W = stage.W, H = stage.H, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const x = cv.getContext('2d');
  const up = new THREE.Vector3();
  function one(it, t) {
    const [sx, sy, d] = stage.project(it.pos); if (d < .5) return;
    up.copy(it.pos); up.y += .5; const [ux, uy] = stage.project(up), rot = Math.atan2(ux - sx, -(uy - sy));
    const fs = stage.pxs() / d * MPU * (it.scale || 1), S = it.C.spec, hPx = 1000 * fs * (S.tallK || 1), wPx = 760 * fs;
    const X0 = Math.max(0, Math.floor(sx - wPx)), X1 = Math.min(W, Math.ceil(sx + wPx)), Y0 = Math.max(0, Math.floor(sy - hPx * 1.35)), Y1 = Math.min(H, Math.ceil(sy + hPx * .12));
    if (X1 <= X0 || Y1 <= Y0) return;
    const fa = it.haze != null ? it.haze : fog ? Math.min(fog.max ?? .8, 1 - Math.exp(-Math.pow(fog.density * Math.max(0, d - (fog.start || 0)), 2))) * (it.fogK ?? 1) : 0;
    const opts = { C: it.C, at: [sx, sy], fs, pin: 'feet', light: it.light || light, warm, shadow: false, sp: '', seed: it.seed ?? 3, ...(it.o || {}) };
    // it.cut — [[V…]] коробки-препятствия (8 вершин): фигура не рисуется в их экранной выпуклой оболочке (герой за столиком/стойкой)
    const cutClip = c => { if (!it.cut) return; c.beginPath(); c.rect(0, 0, W, H);
      for (const box of it.cut) { const pts = box.map(v => stage.project(v)).filter(q => q[2] > .05).map(q => [q[0], q[1]]); if (pts.length < 3) continue; const hull = convexHull(pts);
        c.moveTo(hull[0][0], hull[0][1]); for (const q of hull.slice(1)) c.lineTo(q[0], q[1]); c.closePath(); }
      c.clip('evenodd'); };
    const paint1 = c => { c.save(); cutClip(c); if (Math.abs(rot) > .002) { c.translate(sx, sy); c.rotate(rot); c.translate(-sx, -sy); } it.res = person(c, VID, t, it.T ?? -1e3, opts); c.restore(); };   // it.T — время фильма (рот по своим словам), it.res — точки фигуры на экране
    if (!it.occlude && fa < .01) { paint1(stage.ctx); return; }
    const w = X1 - X0, h = Y1 - Y0;
    x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.filter = 'none'; x.globalCompositeOperation = 'source-over'; x.clearRect(X0, Y0, w, h);
    paint1(x);
    x.setTransform(1, 0, 0, 1, 0, 0);
    if (fa >= .01) { x.globalCompositeOperation = 'source-atop'; x.fillStyle = `rgba(${(it.hazeCol || fog.color).join(',')},${fa.toFixed(3)})`; x.fillRect(X0, Y0, w, h); }
    if (it.occlude) { x.globalCompositeOperation = 'destination-in'; x.drawImage(stage.occlusionMask(it.pos, it.bias ?? bias), X0, Y0, w, h, X0, Y0, w, h); }
    x.globalCompositeOperation = 'source-over';
    stage.resetCtx(); stage.ctx.drawImage(cv, X0, Y0, w, h, X0, Y0, w, h);
  }
  return {
    draw(list, t) {
      // проверка непрозрачности (QA F2): --set solo=k|w — герои одни на чёрном / белом поверх кадра
      if (stage.__solo) { stage.resetCtx(); stage.ctx.fillStyle = stage.__solo === 'w' ? '#fff' : '#000'; stage.ctx.fillRect(0, 0, W, H); }
      const L = list.filter(Boolean).map(it => ({ it, d: stage.camera.position.distanceTo(it.pos) })).sort((a, b) => b.d - a.d);
      for (const { it } of L) one(it, t);
    },
  };
}
// пул мягких теней на полу (3D, часть окружения): set(i, pos, [вдоль, поперёк], opacity) — ставится в update() до рендера кадра
function convexHull(P) { const p = P.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]), cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), lo = [], up = [];
  for (const q of p) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); }
  for (const q of p.reverse()) { while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q); }
  return lo.slice(0, -1).concat(up.slice(0, -1)); }
export const boxCorners = (x0, x1, y0, y1, z0, z1) => [x0, x1].flatMap(x => [y0, y1].flatMap(y => [z0, z1].map(z => new THREE.Vector3(x, y, z))));
export function shadowPool(parent, n, { size = [.8, .5], opacity = .5 } = {}) {
  const S = []; for (let i = 0; i < n; i++) { const m = blobShadow(parent, { pos: V(0, -50, 0), size, opacity }); m.renderOrder = 1; S.push(m); }
  return {
    list: S,
    hideAll() { for (const m of S) m.visible = false; },
    set(i, p, sz = size, op = opacity, y = .012) { const m = S[i]; if (!m) return; m.visible = true; m.position.set(p.x, p.y + y, p.z); m.scale.set(sz[0], sz[1], 1); m.material.opacity = op; },
  };
}

// ---------------------------------------------------------------- трубка настольного телефона 1980
// Для person({ R: handsetHand(S, 1), heldR: handset1980(...) }): кисть держит середину ручки у щеки, наушник — у уха (верх), микрофон — у рта (низ),
// изогнутая ручка между ними; цвет — как у аппарата на стойке. info.out — сюда пишется экранная точка низа микрофона (для витого шнура).
export const handsetHand = (S, side = 1) => ({ k: 1, fig: [side * (S.head.rx * .92 + 26), S.head.y + 64] });
export function handset1980(col = '#e4d2a6', side = 1, store = null) {
  const dk = col === '#e4d2a6' ? '#b8a478' : '#0e0e12', hi = col === '#e4d2a6' ? '#f6ecd2' : '#4a4a54', INKc = '#141014';
  return (c, P, s) => { c.save(); c.translate(P[0], P[1]); c.scale(s * side, s); c.lineCap = 'round'; c.lineJoin = 'round';
    // ось трубки: от наушника (у уха, выше и ближе к голове) через кисть к микрофону (у рта, ниже и к лицу)
    const E = [-20, -84], M = [-52, 40], C1 = [6, -40], C2 = [-8, 14];
    const bar = w => { c.beginPath(); c.moveTo(E[0], E[1]); c.bezierCurveTo(C1[0], C1[1], C2[0], C2[1], M[0], M[1]); c.lineWidth = w; c.stroke(); };
    c.strokeStyle = INKc; bar(30); c.strokeStyle = col; bar(22); c.strokeStyle = hi; c.globalAlpha = .55; c.lineWidth = 5; c.beginPath(); c.moveTo(E[0] + 8, E[1] + 14); c.bezierCurveTo(C1[0] + 8, C1[1], C2[0] + 6, C2[1] - 6, M[0] + 14, M[1] - 12); c.stroke(); c.globalAlpha = 1;
    const cup = (Q, rx, ry, a) => { c.save(); c.translate(Q[0], Q[1]); c.rotate(a); c.beginPath(); c.ellipse(0, 0, rx, ry, 0, 0, 7); c.fillStyle = col; c.fill(); c.lineWidth = 4; c.strokeStyle = INKc; c.stroke();
      c.beginPath(); c.ellipse(-rx * .45, 0, rx * .32, ry * .7, 0, 0, 7); c.fillStyle = dk; c.fill(); c.restore(); };
    cup(E, 26, 19, -.25); cup(M, 25, 18, .55);                                                   // наушник и микрофон — утолщения на концах
    c.restore();
    if (store) store.mouth = [P[0] + M[0] * s * side, P[1] + M[1] * s]; };
}
// витой шнур от точки a до точки b (экран), s — пикселей на ед. фигуры: спираль поверх провисающей кривой
export function coiledCord(c, a, b, s, col = '#3a3a42') {
  const n = 64, dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, amp = Math.max(2.5, 7 * s), turns = Math.max(6, L / Math.max(4, 14 * s));
  const pt = u => { const sag = Math.sin(Math.PI * u) * L * .22, env = Math.sin(Math.PI * Math.min(1, u * 1.15)), off = amp * env * Math.sin(u * 2 * Math.PI * turns);
    return [a[0] + dx * u + nx * off, a[1] + dy * u + sag + ny * off]; };
  c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
  for (const [w, cl] of [[Math.max(2.4, 4.2 * s), '#141014'], [Math.max(1.3, 2.4 * s), col]]) { c.beginPath(); for (let i = 0; i <= n * 3; i++) { const q = pt(i / (n * 3)); i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]); } c.lineWidth = w; c.strokeStyle = cl; c.stroke(); }
  c.restore();
}

// ---------------------------------------------------------------- мелочи
export const rnd = seed => { let a = seed >>> 0 || 1; return () => ((a = Math.imul(a ^ (a >>> 15), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909), (a ^= a >>> 16) >>> 0) / 4294967296); };
// канвас-текстура
export function canvasT(w, h, fn, { srgb = true, mip = true } = {}) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (!mip) { t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; }
  t.userData.canvas = c; return t;
}
// дым/дымка-спрайт (всегда к камере — без рёбер): мягкие завитки, очень слабо, медленный дрейф задаёт сцена
let _wisp = null;
export function wispTex() {
  if (_wisp) return _wisp;
  _wisp = canvasT(256, 256, (x, w, h) => {
    const r = rnd(77); x.clearRect(0, 0, w, h); x.lineCap = 'round';
    for (let k = 0; k < 7; k++) {
      x.beginPath(); let px = w * (.2 + .6 * r()), py = h * .92; x.moveTo(px, py);
      for (let s = 0; s < 6; s++) { const nx = px + (r() - .5) * 90, ny = py - 34 - r() * 10; x.quadraticCurveTo(px + (r() - .5) * 120, (py + ny) / 2, nx, ny); px = nx; py = ny; }
      x.strokeStyle = `rgba(255,255,255,${.10 + .08 * r()})`; x.lineWidth = 10 + r() * 18; x.filter = 'blur(5px)'; x.stroke();
    }
    x.filter = 'none';
    const g = x.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(.7, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,1)');
    x.globalCompositeOperation = 'destination-out'; x.fillStyle = g; x.fillRect(0, 0, w, h);
  });
  return _wisp;
}
export function wisp(parent, pos, { size = 4, color = 0xbfe0d8, opacity = .12, rot = 0 } = {}) {
  const m = new THREE.SpriteMaterial({ map: wispTex(), color, transparent: true, opacity, depthWrite: false, fog: true, rotation: rot });
  const s = new THREE.Sprite(m); s.position.copy(pos); s.scale.setScalar(size); parent.add(s); return s;
}
// подпись-титр поверх кадра (2D, в безопасной зоне): шрифт нуара, тёмная плашка; k — проявление 0..1
export function caption(ctx, text, { x = 960, y = 940, size = 64, k = 1, font = "Bahnschrift, 'Segoe UI', Arial, sans-serif", color = '#f4e6c4', W = 1920 } = {}) {
  if (k <= .003 || !text) return;
  ctx.save(); ctx.globalAlpha = clamp(k); ctx.font = `700 ${size}px ${font}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const w = Math.min(W * .9, ctx.measureText(text).width + size * 1.1), h = size * 1.45;
  ctx.fillStyle = 'rgba(8,10,16,.72)'; ctx.beginPath(); ctx.roundRect(x - w / 2, y - h / 2, w, h, size * .18); ctx.fill();
  ctx.strokeStyle = 'rgba(244,230,196,.55)'; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = color; ctx.fillText(text, x, y + size * .04); ctx.restore();
}
export { V, clamp, lerp, E, THREE };
