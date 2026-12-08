// film/entries/hook2/film.js — холодный хук L006 v2 (3D + 2D, ~13.4 с): значок 2006 года влетает 3D-плашкой, затем голос хука (сдвиг +1.0 с).
//   node production/L006/film/tools/build_test.mjs production/L006/film/entries/hook2
//   node engine/tools/render.mjs production/L006/film/entries/hook2/out/film.html production/L006/film/out/final/hook2_pic.mp4
// Значок «You|Tube» образца 2006 — намеренное исключение из правила «без логотипов» (решение владельца). Нарисован кодом.
// Последний кадр = кадр 0 фильма (план #1 при T = 0).
import { THREE } from 'engine';
import HW from '../../hook/hook_words.json';
import { fit, clamp, lerp, E, ramp, out, env, big, tally, darkBg, player, person, C3, K, W, H, INK, F, TAU, L, V, draw, toS, hash01 } from '../../shots/b00_lib.js';
import { SHOTS as S0 } from '../../shots/b00.js';
import TM from '../../../animatic/timing.json';
import { calendarLeaves } from '../../screens_L6x.js';
import { dealPapers } from '../../props_L6.js';
import { pen, armIn } from '../../shots/b01.js';

export const OFF = 1.0;                                    // голос хука начинается через 1.0 с (значок)
const WS = HW.words, DUR = Math.round((HW.dur + OFF) * 30) / 30, wt = (re, fb) => { const w = WS.find(x => re.test(x.w)); return (w ? w.s : fb) + OFF; };
const tYT = wt(/youtube/i, 1.7), tTw = wt(/^20|twenty/i, 2.98), tBroke = wt(/broke/i, 5.08), tAnd = wt(/^and$/i, 6.08), tNum = wt(/^\$|one/i, 7.94), tHere = wt(/here/i, 10.58);
const S1 = TM.shots[0], V0 = { cx: 960, cy: 540, k: 1 }, LT = { light: [.3, -1], warm: '#ffc070', shadow: false };
const LAND = .55, T_LOGO = 1.8, T_CRT = tTw - .35, T_CRT2 = tTw + 1.15, T_PARK = tAnd - .3, T_MONEY = tNum - .05, T_REW = tHere - .3;

// ---------------- 2D помощники ----------------
const warmBg = (ctx, k = 1) => { const g = ctx.createRadialGradient(960, 480, 80, 960, 540, 1150); g.addColorStop(0, `rgba(122,74,48,${k})`); g.addColorStop(1, '#1e1412'); ctx.fillStyle = '#1e1412'; ctx.fillRect(0, 0, W, H); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); };
const trio = (ctx, T, o = {}) => { const c = C3(), y = 1500, fs = 1.55, dx = 470;
  person(ctx, V0, T, T, { C: c.chad, at: [960 - dx, y + 20], fs, view: 'threeQuarter', facing: 1, keys: K(o.k || 'smile'), look: [.2, 0], sp: '', seed: 3, ...LT });
  person(ctx, V0, T, T, { C: c.javed, at: [960 + dx, y + 20], fs, view: 'threeQuarter', facing: -1, keys: K(o.k || 'smile'), look: [-.2, 0], sp: '', seed: 11, ...LT });
  person(ctx, V0, T, T, { C: c.steve, at: [960, y], fs: fs * 1.04, view: 'front', facing: 1, keys: K('calm'), look: [0, 0], sp: '', seed: 7, ...LT }); };
const flash = (ctx, T, t0, d = .1, a = .8) => { const f = T - t0; if (f >= 0 && f < d) { ctx.fillStyle = `rgba(255,240,210,${a * (1 - f / d)})`; ctx.fillRect(0, 0, W, H); } };
// хроматический сдвиг 2D-слоя на 2 кадра (только надписи/2D; 3D не трогает)
const chroma = (ctx, T, t0) => { const f = T - t0; if (f < 0 || f >= 2 / 30) return; const c = ctx.canvas; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = .16;
  ctx.filter = 'sepia(1) saturate(8) hue-rotate(-50deg)'; ctx.drawImage(c, 10, 0); ctx.filter = 'sepia(1) saturate(8) hue-rotate(170deg)'; ctx.drawImage(c, -10, 0); ctx.restore(); };
const rew = (ctx, a = 1, label = '◀◀ REW') => { ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = 'rgba(0,0,0,.55)'; ctx.beginPath(); ctx.roundRect(60, 60, 400, 120, 16); ctx.fill(); ctx.fillStyle = '#fff'; ctx.font = `bold 80px ${F}`; ctx.fillText(label, 90, 150); ctx.restore(); };

// ---------------- значок 2006 года кодом: белая плашка, чёрное «You», красная плашка с белым «Tube» ----------------
function logoCanvas() { const c = document.createElement('canvas'); c.width = 1024; c.height = 1024; const x = c.getContext('2d');
  const g0 = x.createLinearGradient(0, 0, 0, 1024); g0.addColorStop(0, '#ffffff'); g0.addColorStop(1, '#dcdcdc'); x.fillStyle = g0; x.beginPath(); x.roundRect(12, 12, 1000, 1000, 150); x.fill();
  x.textAlign = 'center'; x.textBaseline = 'alphabetic'; const FONT = s => `bold ${s}px "Arial Narrow", "Helvetica Neue Condensed", Arial, sans-serif`;
  x.save(); x.translate(512, 0); x.scale(.86, 1); x.font = FONT(400); x.fillStyle = '#111'; x.fillText('You', 0, 470); x.restore();
  const g = x.createLinearGradient(0, 540, 0, 960); g.addColorStop(0, '#d0302a'); g.addColorStop(1, '#8e1a14'); x.fillStyle = g; x.beginPath(); x.roundRect(70, 545, 884, 420, 90); x.fill();
  x.fillStyle = 'rgba(255,255,255,.14)'; x.beginPath(); x.roundRect(86, 560, 852, 160, 80); x.fill();
  x.save(); x.translate(512, 0); x.scale(.86, 1); x.font = FONT(370); x.fillStyle = '#ffffff'; x.fillText('Tube', 0, 890); x.restore(); return c; }
function roundShape(w, h, r) { const s = new THREE.Shape(), x = -w / 2, y = -h / 2; s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y); return s; }
function lights(g, warm = 0xffd6a0) { g.add(new THREE.HemisphereLight(0xfff2e0, 0x2a1610, 1.1)); const d = new THREE.DirectionalLight(warm, 2.2); d.position.set(3, 5, 6); g.add(d); const r = new THREE.DirectionalLight(0x9ab8ff, .8); r.position.set(-5, 2, -3); g.add(r); }
function buildLogo(stage) { const g = new THREE.Group(); lights(g); const plate = new THREE.Group(); g.add(plate);
  const body = new THREE.Mesh(new THREE.ExtrudeGeometry(roundShape(2.0, 2.0, .29), { depth: .16, bevelEnabled: true, bevelThickness: .04, bevelSize: .04, bevelSegments: 4, curveSegments: 16 }),
    new THREE.MeshStandardMaterial({ color: 0xb8b2a6, roughness: .45, metalness: .05 })); body.position.z = -.2; plate.add(body);
  const tex = new THREE.CanvasTexture(logoCanvas()); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const face = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 2.0), new THREE.MeshBasicMaterial({ map: tex, transparent: true, toneMapped: false })); face.position.z = .002; plate.add(face);
  stage.add(g); return { group: g, plate, look: { bg: 0x140c08, fogDensity: 0, bloom: .08, bloomThreshold: .98, dof: false, vignette: .6 } }; }
// ---------------- ЭЛТ 2005 с экраном BANK ----------------
function buildCrt(stage) { const g = new THREE.Group(); lights(g); const mat = c => new THREE.MeshStandardMaterial({ color: c, roughness: .55, metalness: .02 });
  const body = new THREE.Mesh(new THREE.ExtrudeGeometry(roundShape(1.6, 1.3, .12), { depth: .9, bevelEnabled: true, bevelThickness: .05, bevelSize: .05, bevelSegments: 3 }), mat(0xd8cba8)); body.position.z = -1.0; g.add(body);
  const back = new THREE.Mesh(new THREE.BoxGeometry(1.0, .8, .7), mat(0xc0b28e)); back.position.z = -1.4; g.add(back);
  const stand = new THREE.Mesh(new THREE.BoxGeometry(.9, .12, .7), mat(0xbfb08a)); stand.position.set(0, -.75, -.6); g.add(stand);
  const desk = new THREE.Mesh(new THREE.BoxGeometry(8, .2, 4), mat(0x8a5530)); desk.position.set(0, -.91, -.6); g.add(desk);
  const cv = document.createElement('canvas'); cv.width = 680; cv.height = 500; const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 1.0), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false })); scr.position.z = .0; g.add(scr);
  stage.add(g); return { group: g, cv, tex, scr, look: { bg: 0x1a100a, fogDensity: 0, bloom: .35, bloomThreshold: .7, dof: false, vignette: .7 } }; }
function bankScreen(S, T, u, crack) { const x = S.cv.getContext('2d'), w = 680, h = 500; x.fillStyle = '#0e1a1c'; x.fillRect(0, 0, w, h);
  x.fillStyle = '#a8ecec'; x.font = 'bold 64px Verdana, Arial'; x.fillText('BANK', 40, 90); x.strokeStyle = '#a8ecec'; x.lineWidth = 6; x.strokeRect(420, 40, 200, 420);
  const hh = lerp(400, 14, u); x.fillStyle = u > .6 ? '#ff4a2a' : '#ffc66e'; x.fillRect(430, 450 - hh, 180, hh);
  x.fillStyle = u > .6 ? '#ff6a4a' : '#ffc66e'; x.font = 'bold 120px "Courier New", monospace'; x.fillText(u > .97 ? '$ 0' : '▼', 50, 300);
  x.fillStyle = 'rgba(0,0,0,.18)'; for (let y = 0; y < h; y += 6) x.fillRect(0, y, w, 2);
  if (crack > 0) { x.strokeStyle = '#f0f8f8'; x.lineWidth = 5; x.beginPath(); const P = [[340, 0], [300, 120], [380, 210], [260, 330], [330, 500]], n = Math.max(2, Math.ceil(crack * P.length)); P.slice(0, n).forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b))); x.stroke();
    x.beginPath(); x.moveTo(300, 120); x.lineTo(160, 160); x.moveTo(380, 210); x.lineTo(560, 260); x.stroke(); }
  S.tex.needsUpdate = true; }
// ---------------- деньги: пачки падают и растут башней, монеты рассыпаются ----------------
function buildMoney(stage) { const g = new THREE.Group(); lights(g, 0xffe2b0);
  const floor = new THREE.Mesh(new THREE.BoxGeometry(20, .2, 20), new THREE.MeshStandardMaterial({ color: 0x5a3a24, roughness: .8 })); floor.position.y = -.1; g.add(floor);
  const NB = 60, bills = new THREE.InstancedMesh(new THREE.BoxGeometry(.62, .12, .28), new THREE.MeshStandardMaterial({ color: 0x8fbf74, roughness: .6 }), NB);
  const NC = 50, coins = new THREE.InstancedMesh(new THREE.CylinderGeometry(.09, .09, .02, 24), new THREE.MeshStandardMaterial({ color: 0xe0b860, metalness: .9, roughness: .3, envMap: stage.envTex, envMapIntensity: 1 }), NC);
  const band = new THREE.InstancedMesh(new THREE.BoxGeometry(.12, .125, .285), new THREE.MeshStandardMaterial({ color: 0xf4ead2, roughness: .7 }), NB);
  for (const m of [bills, coins, band]) m.frustumCulled = false; g.add(bills, coins, band); stage.add(g); return { group: g, bills, coins, band, NB, NC, look: { bg: 0x1a100a, fogDensity: 0, bloom: .3, bloomThreshold: .8, dof: false, vignette: .7 } }; }
const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), EU = new THREE.Euler(), P3 = new THREE.Vector3(), S3 = new THREE.Vector3(1, 1, 1);
function moneyPose(MS, t) {   // t — секунды от удара
  for (let i = 0; i < MS.NB; i++) { const lay = Math.floor(i / 2), side = i % 2, t0 = i * .028, u = clamp((t - t0) / .32), y = lay * .125 + .06, fall = (1 - u * u) * 6;
    const rot = (hash01(i) - .5) * .25 + (side ? Math.PI / 2 * 0 : 0); P3.set((side ? .17 : -.17) + (hash01(i + 9) - .5) * .04, y + fall, (hash01(i + 3) - .5) * .05); EU.set(0, rot + (1 - u) * 2, 0); Q.setFromEuler(EU);
    S3.setScalar(u > 0 ? 1 : 0); M4.compose(P3, Q, S3); MS.bills.setMatrixAt(i, M4); MS.band.setMatrixAt(i, M4); }
  for (let i = 0; i < MS.NC; i++) { const t0 = .15 + i * .012, d = Math.max(0, t - t0), a = hash01(i * 7) * TAU, sp = .6 + hash01(i * 5) * 1.6, vy = 2.2 + hash01(i * 3) * 2;
    let y = .5 + vy * d - 4.9 * d * d, rx = Math.cos(a) * sp * d, rz = Math.sin(a) * sp * d; if (y < .01) { y = .01; } P3.set(rx, y, rz + .3); EU.set(d * 9 + i, 0, d * 6); Q.setFromEuler(EU); S3.setScalar(t > t0 ? 1 : 0); M4.compose(P3, Q, S3); MS.coins.setMatrixAt(i, M4); }
  MS.bills.instanceMatrix.needsUpdate = MS.band.instanceMatrix.needsUpdate = MS.coins.instanceMatrix.needsUpdate = true; }

// бумаги сделки без лежащей ручки (как props_L6.dealPapers, но ручка только в руке)
function papers(c, x, y, s, sg) { const P = (pts, fill, lw) => { c.beginPath(); pts.forEach(([a, b], i) => (i ? c.lineTo(a, b) : c.moveTo(a, b))); c.closePath(); c.fillStyle = fill; c.fill(); c.lineWidth = lw; c.strokeStyle = INK; c.lineJoin = 'round'; c.stroke(); };
  const Ln = (pts, w, col) => { c.beginPath(); pts.forEach(([a, b], i) => (i ? c.lineTo(a, b) : c.moveTo(a, b))); c.lineWidth = w; c.strokeStyle = col; c.lineCap = 'round'; c.stroke(); };
  c.save(); c.translate(x, y); c.scale(s, s); c.fillStyle = 'rgba(40,14,10,.34)'; c.beginPath(); c.ellipse(0, 2, 150, 9, 0, 0, TAU); c.fill();
  P([[-128, -66], [108, -74], [142, -4], [-112, 6]], '#e8dcc0', 4); P([[-120, -72], [116, -80], [148, -12], [-104, -2]], '#fbf4e2', 4.5);
  c.fillStyle = 'rgba(60,40,30,.5)'; for (let i = 0; i < 4; i++) c.fillRect(-90 + i * 5, -64 + i * 9, 150 + (i * 23) % 40, 3.5);
  for (const [i, xx] of [[0, -74], [1, 34]]) { Ln([[xx, -18 - 2 * i], [xx + 84, -21 - 2 * i]], 2.5, 'rgba(60,40,30,.7)'); if (sg > i) Ln([[xx + 4, -24], [xx + 20, -36], [xx + 28, -22], [xx + 44, -34], [xx + 58, -24], [xx + 76, -30]], 3.5, '#2b4f96'); }
  c.restore(); }
const LOOK2D = { bloom: 0, dof: false, fogDensity: 0, vignette: 0, bg: 0x000000 };
export default {
  fps: 30, size: [1920, 1080], options: {},
  setup(stage) {
    stage.renderer.toneMapping = THREE.NoToneMapping;
    const LG = buildLogo(stage), CR = buildCrt(stage), MS = buildMoney(stage), N = Math.round(DUR * 30);
    const sc = [
      // 1 · значок 2006 влетает из глубины с вращением, касание (удар), блик-развёртка по грани
      { id: 'logo', from: 0, to: T_LOGO, set: LG, camera: t => ({ pos: [0, .05, 4.4 - .15 * t], target: [0, 0, 0], fov: 40 }),
        update: t => { const u = E.outCubic(clamp(t / LAND)), b = t > LAND ? Math.exp(-(t - LAND) * 7) * Math.sin((t - LAND) * 30) * .04 : 0;
          LG.plate.position.set(0, 0, lerp(-28, 0, u)); LG.plate.rotation.set(lerp(.5, 0, u), lerp(TAU * 1.5, 0, u), lerp(-.3, 0, u)); LG.plate.scale.setScalar(1 + b); },
        over: (t, f) => { const c = f.ctx; const s = t - LAND - .05; if (s > 0 && s < .35) { const x = lerp(500, 1450, s / .35); c.save(); c.globalCompositeOperation = 'screen'; const g = c.createLinearGradient(x - 140, 0, x + 140, 0);
            g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(.5, 'rgba(255,250,235,.55)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.setTransform(1, 0, -.35, 1, 190, 0); c.fillRect(x - 140, 140, 280, 800); c.restore(); }
          flash(c, t, LAND, .1, .5); } },
      // 2 · трое основателей; на «YouTube» — рамка плеера ClipBox вокруг них
      { id: 'trio', from: T_LOGO, to: T_CRT, look: LOOK2D, over: (t, f) => { const c = f.ctx, z = 1 - .55 * E.outCubic(clamp((t - tYT + .2) / .35)), push = 1 + .05 * (t - T_LOGO);
          c.fillStyle = '#000'; c.fillRect(0, 0, W, H);
          if (t < tYT - .2) { c.save(); c.translate(960, 540); c.scale(push, push); c.translate(-960, -540); warmBg(c); trio(c, t); c.restore(); }
          else player(c, t, { zoom: z, title: 'Three guys and a garage', added: '2005', from: 'chad', progress: .02, video: (x, w, h) => { x.save(); x.scale(w / 1920, h / 1080); warmBg(x); trio(x, t, { k: 'happy' }); x.restore(); } });
          flash(c, t, tYT - .2, .1, .3); chroma(c, t, tYT - .2); } },
      // 3 · 3D-ЭЛТ: BANK летит вниз; Стив хватается за голову (2D поверх); на «broke» — трещина и искры
      { id: 'crt', from: T_CRT, to: T_PARK, set: CR,
        camera: t => { const a = t < T_CRT2 ? clamp((t - T_CRT) / (T_CRT2 - T_CRT)) : clamp((t - T_CRT2) / (T_PARK - T_CRT2)); return t < T_CRT2 ? { pos: [lerp(-1.6, -.6, E.outCubic(a)), lerp(.5, .1, a), lerp(3.2, 2.4, E.outCubic(a))], target: [0, 0, 0], fov: 38 } : { pos: [lerp(.9, .6, a), .05, lerp(2.0, 1.7, a)], target: [-.2, 0, 0], fov: 36 }; },
        update: t => { bankScreen(CR, t, E.inCubic(clamp((t - T_CRT - .15) / (tBroke - T_CRT - .1))), clamp((t - tBroke) / .25)); },
        over: (t, f) => { const c = f.ctx; if (t >= T_CRT2) { const grab = ramp(t, tBroke - .45, .3); person(c, V0, t, t, { C: C3().steve, at: [420, 1700], fs: 1.9, view: 'threeQuarter', facing: 1, keys: K(grab > .5 ? 'scared' : 'worried'), look: [.6, -.1], sp: '', seed: 7, ...LT, R: { k: grab, fig: [150, -760] }, L: { k: grab, fig: [-150, -760] } }); }
          if (t > tBroke) { const [sx, sy] = f.stage.project(new THREE.Vector3(.0, .2, .01)); for (let i = 0; i < 26; i++) { const d = t - tBroke, a = hash01(i) * TAU, v = 300 + hash01(i + 5) * 700, x = sx + Math.cos(a) * v * d, y = sy + Math.sin(a) * v * d + 900 * d * d, al = 1 - d / .6; if (al <= 0) continue;
              c.strokeStyle = `rgba(255,${200 + 50 * hash01(i)},120,${al})`; c.lineWidth = 4; c.beginPath(); c.moveTo(x, y); c.lineTo(x - Math.cos(a) * 26, y - Math.sin(a) * 26); c.stroke(); } }
          big(c, t, 'ALMOST BROKE', tBroke, { x: 1380, y: 960, size: 70, bg: '#d8482c', ink: '#fff0cc' }); flash(c, t, tBroke, .08, .4); chroma(c, t, tBroke); } },
      // 4 · «and about to sell it for…»: бумаги на капоте, стоп-пауза
      { id: 'park', from: T_PARK, to: T_MONEY, look: LOOK2D, over: (t, f) => { const c = f.ctx, M = L('dennys_parking'), v = fit(V(M, 'hood', 1.2 + .14 * E.inOutSine(clamp((t - T_PARK) / (T_MONEY - T_PARK))), 0, 20)); c.fillStyle = '#000'; c.fillRect(0, 0, W, H); draw(c, 'dennys_parking', v, t, {});
          const P = toS(v, M.meta.spots.hood), sg = clamp((t - T_PARK - .2) / 1.3); papers(c, P[0], P[1] + 30 * v.k, v.k * 1.3, sg);
          const hx = P[0] - 60 * v.k + sg * 130 * v.k + Math.sin(sg * 22) * 9 * v.k, hy = P[1] - 18 * v.k + Math.cos(sg * 17) * 6 * v.k; pen(c, hx + 50 * v.k, hy - 30 * v.k, -.9, v.k * 1.1); armIn(c, hx + 420, hy + 380, hx, hy, '#c0623a', 1.3); } },
      // 5 · удар на цифре: 3D-пачки падают башней, монеты рассыпаются; $1.65B
      { id: 'money', from: T_MONEY, to: T_REW, set: MS, camera: t => { const d = t - T_MONEY, a = clamp(d / (T_REW - T_MONEY)); return { pos: [Math.sin(a * 1.2) * 2.6, lerp(.9, 2.6, E.inOutSine(a)), Math.cos(a * 1.2) * 2.6], target: [0, lerp(.6, 2.4, E.inOutSine(a)), 0], fov: 42 }; },
        update: t => moneyPose(MS, t - T_MONEY),
        over: (t, f) => { const c = f.ctx; flash(c, t, T_MONEY, .1, .6); const k = out(t, T_MONEY + .1, .25), p = 1 + .2 * (1 - E.outCubic(clamp((t - T_MONEY) / .35))); c.save(); c.translate(960, 180); c.scale(p, p); c.translate(-960, -180); tally(c, '$1,650,000,000', 960, 180, k, 110); c.restore();
          big(c, t, '$1.65B', T_MONEY + .35, { x: 960, y: 950, size: 130 }); chroma(c, t, T_MONEY); } },
      // 6 · «Here's how it all started»: whip-pan со смазом, плёночный REW по календарю 2006 -> 2005, стоп на первом кадре фильма
      { id: 'rew', from: T_REW, to: N / 30, look: LOOK2D, over: (t, f) => { const c = f.ctx, tEnd = DUR - .45; c.fillStyle = '#000'; c.fillRect(0, 0, W, H);
          if (t < tEnd) { const u = clamp((t - T_REW) / (tEnd - T_REW)), wp = clamp((t - T_REW) / .3), sm = (1 - wp) * 26 + 6;
            c.save(); c.translate((1 - E.outCubic(wp)) * -1400, 0); c.filter = `blur(${sm.toFixed(1)}px)`; darkBg(c);
            const lv = ['DEC 2006', 'OCT 2006', 'AUG 2006', 'MAY 2006', 'FEB 2006', 'DEC 2005', 'SEP 2005', 'MAY 2005', 'APR 2005'].map((text, i) => ({ text, at: T_REW + .1 + i * (tEnd - T_REW - .1) / 9 }));
            calendarLeaves(c, t, { leaves: lv, bg: false, big: true }); c.filter = 'none'; c.restore();
            c.fillStyle = 'rgba(255,255,255,.08)'; for (let y = (t * 900) % 60; y < H; y += 60) c.fillRect(0, y, W, 6); c.fillStyle = 'rgba(20,10,4,.25)'; c.fillRect(0, 0, W, H); rew(c); }
          else { S0[1](c, 0, S1); const a = clamp((DUR - 1 / 30 - t) / .3); if (a > 0) rew(c, a, '▶ PLAY'); } } },
    ];
    if (typeof window !== 'undefined') window.CUES = sc.map(x => x.from).slice(1);
    return { duration: N / 30, frames: N, scenes: sc };
  },
};
