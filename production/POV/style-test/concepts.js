// Концепты героев: лепка SDF -> marching cubes, стиль 2 (тун + контур). draw(f): f = концепт 0..2
import * as THREE from 'three';
import { MarchingCubes } from 'three/addons/objects/MarchingCubes.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

const W = 1800, H = 820;
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setSize(W, H); renderer.setPixelRatio(1); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0;
document.body.style.margin = 0; document.body.appendChild(renderer.domElement);

// ---------- SDF ----------
const v3 = (x, y, z) => new THREE.Vector3(x, y, z);
const smin = (a, b, k) => { if (k <= 0) return Math.min(a, b); const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * .25; };
function prim(t, o) { return { t, ...o }; }
function evalPrim(q, x, y, z) {
  if (q.t === 'sph') { const dx = x - q.c[0], dy = y - q.c[1], dz = z - q.c[2]; return Math.hypot(dx, dy, dz) - q.r; }
  if (q.t === 'ell') { const px = (x - q.c[0]), py = (y - q.c[1]), pz = (z - q.c[2]);
    const k0 = Math.hypot(px / q.r[0], py / q.r[1], pz / q.r[2]), k1 = Math.hypot(px / (q.r[0] * q.r[0]), py / (q.r[1] * q.r[1]), pz / (q.r[2] * q.r[2])); return k1 === 0 ? -Math.min(...q.r) : k0 * (k0 - 1) / k1; }
  if (q.t === 'cap' || q.t === 'cone') { // round cone a->b, r1->r2
    const ax = q.a[0], ay = q.a[1], az = q.a[2], bx = q.b[0] - ax, by = q.b[1] - ay, bz = q.b[2] - az, px = x - ax, py = y - ay, pz = z - az;
    const h = Math.min(1, Math.max(0, (px * bx + py * by + pz * bz) / (bx * bx + by * by + bz * bz)));
    const r = q.t === 'cap' ? q.r : q.r1 + (q.r2 - q.r1) * h; return Math.hypot(px - bx * h, py - by * h, pz - bz * h) - r; }
  if (q.t === 'tor') { // тор в плоскости XZ, повёрнутый на q.rx вокруг X
    let px = x - q.c[0], py = y - q.c[1], pz = z - q.c[2]; const c = Math.cos(q.rx || 0), s = Math.sin(q.rx || 0); const ty = py * c - pz * s, tz = py * s + pz * c;
    const qx = Math.hypot(px, tz) - q.R; return Math.hypot(qx, ty) - q.r; }
  if (q.t === 'plane') return (x * q.n[0] + y * q.n[1] + z * q.n[2]) - q.d;   // >0 снаружи
  return 1e9;
}
function bbox(q) {
  const m = .02;
  if (q.t === 'sph') return [q.c.map(v => v - q.r - m), q.c.map(v => v + q.r + m)];
  if (q.t === 'ell') return [q.c.map((v, i) => v - q.r[i] - m), q.c.map((v, i) => v + q.r[i] + m)];
  if (q.t === 'cap' || q.t === 'cone') { const r = (q.r ?? Math.max(q.r1, q.r2)) + m; return [[0, 1, 2].map(i => Math.min(q.a[i], q.b[i]) - r), [0, 1, 2].map(i => Math.max(q.a[i], q.b[i]) + r)]; }
  if (q.t === 'tor') { const r = q.R + q.r + m; return [q.c.map(v => v - r), q.c.map(v => v + r)]; }
  return null;
}
// часть: { add: [prim+k], cut: [prim] (вычитание), keep: [prim] (пересечение) }
function sculpt(part, mat, res = 84) {
  const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
  for (const q of part.add) { const b = bbox(q); for (let i = 0; i < 3; i++) { lo[i] = Math.min(lo[i], b[0][i]); hi[i] = Math.max(hi[i], b[1][i]); } }
  const ctr = lo.map((v, i) => (v + hi[i]) / 2), half = Math.max(...hi.map((v, i) => v - lo[i])) / 2 * 1.12;
  const mc = new MarchingCubes(res, mat, false, false, 200000); mc.isolation = 0;
  const f = mc.field, n = res, K = 60;
  for (let z = 0; z < n; z++) for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const px = ctr[0] + ((x - n / 2) / (n / 2)) * half, py = ctr[1] + ((y - n / 2) / (n / 2)) * half, pz = ctr[2] + ((z - n / 2) / (n / 2)) * half;
    let d = 1e9; for (const q of part.add) d = smin(d, evalPrim(q, px, py, pz), q.k ?? .03);
    if (part.cut) for (const q of part.cut) d = Math.max(d, -evalPrim(q, px, py, pz));
    if (part.keep) for (const q of part.keep) d = Math.max(d, evalPrim(q, px, py, pz));
    f[z * n * n + y * n + x] = -d * K;
  }
  mc.update();
  const g = new THREE.BufferGeometry(), cnt = mc.count;
  g.setAttribute('position', new THREE.BufferAttribute(mc.geometry.getAttribute('position').array.slice(0, cnt * 3), 3));
  g.setAttribute('normal', new THREE.BufferAttribute(mc.geometry.getAttribute('normal').array.slice(0, cnt * 3), 3));
  const m = new THREE.Mesh(g, mat); m.scale.setScalar(half); m.position.set(...ctr); m.castShadow = m.receiveShadow = true;
  return m;
}

// ---------- материалы стиля 2 ----------
const grad = (() => { const t = new THREE.DataTexture(new Uint8Array([105, 255]), 2, 1, THREE.RedFormat); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t; })();
const toon = (c, o = {}) => new THREE.MeshToonMaterial({ color: new THREE.Color(c), gradientMap: grad, map: o.map || null });
const inkMat = (w = .0042) => { const m = new THREE.MeshBasicMaterial({ color: 0x16111f, side: THREE.BackSide });
  m.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n vec3 nV = normalize(normalMatrix * normal); gl_Position.xy += nV.xy * ' + w.toFixed(4) + ' * gl_Position.w;'); }; return m; };
const INK = inkMat(), INK_THIN = inkMat(.0022);
function add(parent, mesh, ink = INK) { parent.add(mesh); if (ink) { const o = new THREE.Mesh(mesh.geometry, ink); mesh.add(o); } return mesh; }
const irisTex = (col, mimic) => { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
  g.fillStyle = '#fbfbf8'; g.fillRect(0, 0, 256, 256);
  const gr = g.createRadialGradient(128, 128, 20, 128, 128, 92); gr.addColorStop(0, new THREE.Color(col).offsetHSL(0, 0, .2).getStyle()); gr.addColorStop(.75, col); gr.addColorStop(1, '#120c14');
  g.fillStyle = gr; g.beginPath(); g.arc(128, 128, 92, 0, 7); g.fill();
  g.strokeStyle = 'rgba(255,255,255,.18)'; g.lineWidth = 2; for (let a = 0; a < 6.28; a += .26) { g.beginPath(); g.moveTo(128 + Math.cos(a) * 46, 128 + Math.sin(a) * 46); g.lineTo(128 + Math.cos(a) * 84, 128 + Math.sin(a) * 84); g.stroke(); }
  g.fillStyle = '#0b070d'; g.beginPath(); if (mimic) g.ellipse(128, 128, 14, 52, 0, 0, 7); else g.arc(128, 128, 44, 0, 7); g.fill();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };

// ---------- пропорции ----------
const BODY = {
  chibi: { headR: .3, headY: 1.08, neckY: .8, shY: .74, shW: .19, hipY: .42, hipW: .085, kneeY: .23, footY: .05, chest: .19, waist: .15, limb: .06, eye: 1.25 },
  lanky: { headR: .2, headY: 1.5, neckY: 1.28, shY: 1.22, shW: .19, hipY: .8, hipW: .085, kneeY: .43, footY: .05, chest: .15, waist: .11, limb: .045, eye: .95 },
  mid:   { headR: .25, headY: 1.24, neckY: .97, shY: .92, shW: .18, hipY: .56, hipW: .085, kneeY: .3, footY: .05, chest: .17, waist: .13, limb: .052, eye: 1.08 },
};
const POSE = {   // смещения локтя и кисти от плеча (в долях длины руки), для правой руки; левая зеркалится
  down: [[.06, -.5, 0], [.08, -1, .05]], hips: [[.35, -.4, -.05], [.12, -.75, .05]], up: [[.2, -.15, .35], [.05, .25, .55]],
  face: [[.12, -.3, .38], [-.1, .1, .62]], point: [[.15, -.05, .5], [.2, .05, 1.0]], phone: [[.05, -.45, .3], [-.05, -.3, .72]], wave: [[.45, -.05, 0], [.55, .45, .05]],
};

// ---------- персонаж ----------
function character(p) {
  const B = BODY[p.body], g = new THREE.Group(), R = B.headR, hy = B.headY, hs = p.headScale || 1;
  const armLen = (B.shY - B.hipY) * 1.25;
  const skin = toon(p.skin), top = toon(p.top), pants = toon(p.pants), hairM = toon(p.hair);
  // голова + шея + уши + нос + щёки (одна форма)
  const head = { add: [
    prim('ell', { c: [0, hy, 0], r: [R * 1.0, R * .97, R * .93], k: 0 }),
    prim('ell', { c: [0, hy - R * .38, R * .12], r: [R * .72, R * .55, R * .7], k: R * .3 }),   // щёки-челюсть
    prim('sph', { c: [0, hy - R * .1, R * .95], r: R * .1, k: R * .12 }),                       // нос
    prim('ell', { c: [-R * .98, hy - R * .05, -R * .05], r: [R * .12, R * .2, R * .1], k: R * .1 }),
    prim('ell', { c: [R * .98, hy - R * .05, -R * .05], r: [R * .12, R * .2, R * .1], k: R * .1 }),
    prim('cap', { a: [0, hy - R * .8, -R * .05], b: [0, B.neckY - .03, 0], r: R * .27, k: R * .15 }),
  ] };
  // глазницы чуть утоплены, чтобы глаза сидели в лице
  const eyeX = R * .36 * B.eye, eyeY = hy + R * .06, eyeR = R * .23 * B.eye * (p.bigEyes ? 1.25 : 1);
  head.cut = [prim('sph', { c: [-eyeX, eyeY, R * .98], r: eyeR * .8 }), prim('sph', { c: [eyeX, eyeY, R * .98], r: eyeR * .8 })];
  add(g, sculpt(head, skin, 96));
  // кисти
  const arm = sx => { const [e, w] = POSE[sx < 0 ? (p.armL || 'down') : (p.armR || 'down')]; const S = [sx * B.shW, B.shY, 0];
    return { S, E: [S[0] + sx * e[0] * armLen, S[1] + e[1] * armLen, S[2] + e[2] * armLen], W: [S[0] + sx * w[0] * armLen, S[1] + w[1] * armLen, S[2] + w[2] * armLen] }; };
  const arms = [arm(-1), arm(1)];
  for (const a of arms) add(g, sculpt({ add: [prim('sph', { c: a.W.map((v, i) => v + [0, -.035, .01][i]), r: B.limb * 1.05, k: .02 }), prim('cap', { a: a.W.map((v, i) => v + [0, -.03, .02][i]), b: a.W.map((v, i) => v + [0, -.055, .07][i]), r: B.limb * .38, k: .02 })] }, skin, 48));
  // худи: торс + рукава + капюшон + манжеты + карман
  const hoodie = { add: [
    prim('cone', { a: [0, B.hipY - .06, 0], b: [0, B.shY - .02, 0], r1: B.waist * 1.18, r2: B.chest, k: 0 }),
    prim('cap', { a: [-B.shW, B.shY, 0], b: [B.shW, B.shY, 0], r: B.limb * 1.25, k: .08 }),
    prim('tor', { c: [0, B.neckY - .015, -.02], R: R * .42, r: B.limb * .85, rx: .35, k: .05 }),
    ...arms.flatMap(a => [prim('cap', { a: a.S, b: a.E, r: B.limb * 1.15, k: .05 }), prim('cone', { a: a.E, b: a.W, r1: B.limb * 1.1, r2: B.limb * 1.05, k: .04 })]),
    prim('ell', { c: [0, B.hipY + .02, 0], r: [B.waist * 1.25, .055, B.waist * 1.05], k: .05 }),
  ], cut: [prim('cap', { a: [0, B.neckY + .2, 0], b: [0, B.neckY - .02, 0], r: R * .26 }), prim('plane', { n: [0, 1, 0], d: B.hipY - .03 })] };
  add(g, sculpt(hoodie, top, 100));
  const cuffC = toon(new THREE.Color(p.top).multiplyScalar(.75));
  for (const a of arms) { const d = new THREE.Vector3(...a.W).sub(new THREE.Vector3(...a.E)).normalize(); const c = new THREE.Vector3(...a.W).addScaledVector(d, -.02);
    add(g, sculpt({ add: [prim('cap', { a: c.toArray(), b: c.clone().addScaledVector(d, -.035).toArray(), r: B.limb * 1.12 })] }, cuffC, 40), INK_THIN); }
  if (0) add(g, sculpt({ add: [prim('ell', { c: [0, B.hipY + (B.shY - B.hipY) * .25, B.waist * .92], r: [B.waist * .8, (B.shY - B.hipY) * .14, .025] })] }, cuffC, 48), INK_THIN);
  if (0) for (const sx of [-1, 1]) add(g, sculpt({ add: [prim('cap', { a: [sx * .04, B.neckY - .04, B.chest * .9], b: [sx * .045, B.neckY - .04 - (B.shY - B.hipY) * .3, B.chest * .95], r: .008 }), prim('sph', { c: [sx * .045, B.neckY - .04 - (B.shY - B.hipY) * .3, B.chest * .95], r: .016 })] }, toon('#f6f3ec'), 40), null);
  // штаны + кроссовки
  const legs = [-1, 1].map(sx => ({ H: [sx * B.hipW, B.hipY, 0], K: [sx * B.hipW * 1.05, B.kneeY, .02], A: [sx * B.hipW * 1.05, B.footY + .07, 0] }));
  add(g, sculpt({ add: [prim('ell', { c: [0, B.hipY, 0], r: [B.waist * 1.05, .08, B.waist * .9], k: 0 }), ...legs.flatMap(l => [prim('cap', { a: l.H, b: l.K, r: B.limb * 1.25, k: .05 }), prim('cone', { a: l.K, b: l.A, r1: B.limb * 1.2, r2: B.limb * 1.3, k: .03 })])] }, pants, 90));
  const shoeC = toon(p.shoes || '#e2483f'), sole = toon('#f5f2ea');
  for (const l of legs) {
    add(g, sculpt({ add: [prim('ell', { c: [l.A[0], B.footY + .03, .05], r: [B.limb * 1.25, .05, B.limb * 2.4], k: 0 }), prim('sph', { c: [l.A[0], B.footY + .06, -.01], r: B.limb * 1.15, k: .04 })] }, shoeC, 56));
    add(g, sculpt({ add: [prim('ell', { c: [l.A[0], B.footY - .01, .05], r: [B.limb * 1.35, .022, B.limb * 2.55] })] }, sole, 56), INK_THIN);
  }
  // волосы
  const mir = p.mirrorHair ? -1 : 1;
  const hc = (dx, dy, dz) => [mir * dx * R, hy + dy * R, dz * R];
  const scalpCut = prim('ell', { c: [0, hy, 0], r: [R * 1.0, R * .97, R * .93] });
  const faceCut = prim('plane', { n: [0, -.55, .83], d: (hy + R * .42) * -.55 + 0 });   // спереди ниже линии лба волос нет
  let hair = null;
  if (p.hairStyle === 'messy') hair = { add: [prim('ell', { c: hc(0, .12, -.08), r: [R * 1.1, R * 1.0, R * 1.05], k: 0 }),
    ...[[-.5, .9, .5], [0, 1.05, .55], [.5, .95, .45], [.85, .55, .2], [-.85, .6, .1], [-.3, .9, -.6], [.35, .85, -.7], [0, .5, -1.0]].map(([x, y, z]) => prim('cone', { a: hc(x * .6, y * .6, z * .6), b: hc(x * 1.05, y * 1.12 + .08, z * 1.1 + .1), r1: R * .22, r2: R * .03, k: R * .12 })),
    prim('cone', { a: hc(.1, .55, .7), b: hc(-.35, .38, 1.05), r1: R * .18, r2: R * .03, k: R * .1 })], cut: [scalpCut, prim('ell', { c: [0, hy - R * .3, R * .9], r: [R * .85, R * .62, R * .62] })], keep: [prim('plane', { n: [0, -1, 0], d: -(hy - R * .2) })] };
  if (p.hairStyle === 'puff') hair = { add: [prim('ell', { c: hc(0, .15, -.1), r: [R * 1.1, R * 1.0, R * 1.05], k: 0 }),
    ...Array.from({ length: 22 }, (_, i) => { const a = i * 2.4, b = .3 + (i % 5) * .22; return prim('sph', { c: hc(Math.sin(b) * Math.cos(a) * 1.02, Math.cos(b) * 1.0 + .25, Math.sin(b) * Math.sin(a) * 1.0 - .1), r: R * .34, k: R * .08 }); })], cut: [scalpCut], keep: [prim('plane', { n: [0, -1, 0], d: -(hy - R * .1) })] };
  if (p.hairStyle === 'braids') hair = { add: [prim('ell', { c: hc(0, .1, -.06), r: [R * 1.07, R * 1.02, R * 1.03], k: 0 }), prim('cap', { a: hc(0, 1.0, .3), b: hc(0, .92, -.4), r: R * .07, k: .01 }),
    ...[-1, 1].flatMap(sx => Array.from({ length: 5 }, (_, i) => prim('ell', { c: hc(sx * 1.0, -.25 - i * .3, -.2), r: [R * .17, R * .2, R * .17], k: R * .06 })))], cut: [scalpCut], keep: [prim('plane', { n: [0, -1, 0], d: -(hy - R * 2) })] };
  if (p.hairStyle === 'bowl') hair = { add: [prim('ell', { c: hc(0, .12, -.04), r: [R * 1.16, R * 1.06, R * 1.12], k: 0 })], cut: [scalpCut, prim('plane', { n: [0, 1, 0], d: hy + R * .0 }), prim('ell', { c: [0, hy - R * .3, R * .9], r: [R * .8, R * .55, R * .5] })] };
  if (p.hairStyle === 'long') hair = { add: [prim('ell', { c: hc(0, .12, -.06), r: [R * 1.1, R * 1.03, R * 1.06], k: 0 }), prim('ell', { c: hc(0, -.7, -.55), r: [R * 1.0, R * 1.2, R * .45], k: R * .3 }),
    prim('cone', { a: hc(.2, .8, .6), b: hc(.85, .25, .72), r1: R * .25, r2: R * .06, k: R * .15 })], cut: [scalpCut, prim('ell', { c: [0, hy - R * .25, R * .9], r: [R * .78, R * .62, R * .6] })] };
  if (p.hairStyle === 'buzz') hair = { add: [prim('ell', { c: hc(0, .06, -.03), r: [R * 1.03, R * 1.0, R * .98], k: 0 })], cut: [scalpCut, prim('plane', { n: [0, 1, 0], d: hy - R * .15 }), prim('ell', { c: [0, hy, R * .85], r: [R * .9, R * .45, R * .5] })] };
  if (hair) add(g, sculpt(hair, hairM, 110));
  // аксессуары
  if (p.beanie) { add(g, sculpt({ add: [prim('ell', { c: [0, hy + R * .28, -R * .04], r: [R * 1.1, R * .9, R * 1.06], k: 0 }), prim('tor', { c: [0, hy + R * .32, -R * .03], R: R * .98, r: R * .13, rx: .2, k: R * .05 }), prim('sph', { c: [0, hy + R * 1.2, -R * .1], r: R * .2, k: R * .03 })], cut: [prim('plane', { n: [0, 1, .25], d: hy + R * .2 })] }, toon(p.beanie), 96)); }
  if (p.headphones) { add(g, sculpt({ add: [prim('tor', { c: [0, hy + R * .1, -R * .05], R: R * 1.08, r: R * .07, rx: Math.PI / 2, k: 0 }), prim('ell', { c: [-R * 1.05, hy - R * .1, 0], r: [R * .16, R * .3, R * .28], k: R * .05 }), prim('ell', { c: [R * 1.05, hy - R * .1, 0], r: [R * .16, R * .3, R * .28], k: R * .05 })], keep: [prim('plane', { n: [0, -1, 0], d: -(hy - R * .45) })] }, toon(p.headphones), 96)); }
  if (p.backpack) { const z = -B.chest - .02; add(g, sculpt({ add: [prim('ell', { c: [0, (B.shY + B.hipY) / 2 + .03, z - .06], r: [B.chest * .9, (B.shY - B.hipY) * .5, .09], k: 0 }), prim('ell', { c: [0, (B.shY + B.hipY) / 2 - .05, z - .14], r: [B.chest * .6, (B.shY - B.hipY) * .22, .04], k: .02 })] }, toon(p.backpack), 72));
    for (const sx of [-1, 1]) add(g, sculpt({ add: [prim('cap', { a: [sx * B.shW * .7, B.shY + .03, .0], b: [sx * B.shW * .8, B.hipY + .1, B.chest * .85], r: .018 })] }, toon(p.backpack), 48), INK_THIN); }
  // глаза, веки, брови, рот — отдельные гладкие детали
  const face = p.face || 'calm';
  for (const sx of [-1, 1]) {
    const e = new THREE.Group(); e.position.set(sx * eyeX, eyeY, R * .78); e.rotation.y = sx * .28; g.add(e);
    const big = face === 'scared' || face === 'scream' ? 1.08 : 1;
    const ball = new THREE.Mesh(new THREE.SphereGeometry(eyeR * big, 48, 32), new THREE.MeshToonMaterial({ map: irisTex(p.iris || '#5b3a24', p.mimic), gradientMap: grad }));
    ball.rotation.y = -Math.PI / 2 + (p.look || 0); ball.rotation.x = (p.lookY || 0); ball.scale.z = .9; add(e, ball, INK_THIN);
    if (!p.mimic) { const hl = new THREE.MeshBasicMaterial({ color: 0xffffff }); const h1 = new THREE.Mesh(new THREE.SphereGeometry(eyeR * .2, 16, 12), hl); h1.position.set(eyeR * .3, eyeR * .35, eyeR * .85); e.add(h1);
      const h2 = new THREE.Mesh(new THREE.SphereGeometry(eyeR * .09, 12, 8), hl); h2.position.set(-eyeR * .3, -eyeR * .3, eyeR * .9); e.add(h2); }
    const lidOpen = { calm: .62, smirk: .95, scared: .35, scream: .3 }[face];
    const lid = new THREE.Mesh(new THREE.SphereGeometry(eyeR * big * 1.07, 40, 20, 0, Math.PI * 2, 0, lidOpen), skin); lid.rotation.x = -.15; add(e, lid, INK_THIN);
    // бровь
    const by = eyeY + eyeR * (face === 'scared' || face === 'scream' ? 1.55 : 1.3), tilt = { calm: -.08, smirk: .3, scared: -.45, scream: -.5 }[face] * sx;
    const bx = sx * eyeX, bz = R * .95;
    add(g, sculpt({ add: [prim('cone', { a: [bx - sx * eyeR * .75, by + tilt * eyeR * .4, bz - .01], b: [bx + sx * eyeR * .8, by - tilt * eyeR * .4, bz - .03], r1: R * .055, r2: R * .03 })] }, hairM, 40), null);
  }
  const mouthY = hy - R * .45, mouthZ = R * .9;
  if (face === 'calm' || face === 'smirk') {
    const wide = p.mimic ? 1.9 : 1; const m = new THREE.Mesh(new THREE.TorusGeometry(R * .16 * wide, R * .028, 10, 32, Math.PI * (p.mimic ? 1.05 : .8)), toon('#4a1d2a'));
    m.position.set(face === 'smirk' ? R * .05 : 0, mouthY + R * .08, mouthZ + .01); m.rotation.z = Math.PI + (p.mimic ? -.03 : .3) + (face === 'smirk' ? .25 : 0); g.add(m);
  } else {
    const s = face === 'scream' ? 1.7 : 1;
    const inner = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 16), toon('#3a1420')); inner.scale.set(R * .13 * s, R * .17 * s, R * .06); inner.position.set(0, mouthY - R * .05 * s, mouthZ + .005); add(g, inner, INK_THIN);
    const tongue = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 12), toon('#d9667a')); tongue.scale.set(R * .09 * s, R * .06 * s, R * .05); tongue.position.set(0, mouthY - R * .15 * s, mouthZ + .02); g.add(tongue);
    if (face === 'scream') { const teeth = new THREE.Mesh(new THREE.BoxGeometry(R * .2, R * .05, R * .03), toon('#ffffff')); teeth.position.set(0, mouthY + R * .08, mouthZ + .025); g.add(teeth); }
  }
  // румянец
  for (const sx of [-1, 1]) { const b = new THREE.Mesh(new THREE.CircleGeometry(R * .13, 24), new THREE.MeshBasicMaterial({ color: '#ff7f86', transparent: true, opacity: .35, depthWrite: false })); b.position.set(sx * R * .55, hy - R * .25, R * .83); b.rotation.y = sx * .55; g.add(b); }
  if (p.glasses) { add(g, sculpt({ add: [prim('tor', { c: [-eyeX, eyeY, R * .98 + eyeR * .55], R: eyeR * 1.15, r: R * .035, rx: Math.PI / 2, k: 0 }), prim('tor', { c: [eyeX, eyeY, R * .98 + eyeR * .55], R: eyeR * 1.15, r: R * .035, rx: Math.PI / 2, k: 0 }), prim('cap', { a: [-eyeX + eyeR, eyeY + .01, R * .98 + eyeR * .55], b: [eyeX - eyeR, eyeY + .01, R * .98 + eyeR * .55], r: R * .025, k: .01 })] }, toon(p.glasses), 96), INK_THIN); }
  if (p.freckles) for (let i = 0; i < 7; i++) { const f = new THREE.Mesh(new THREE.CircleGeometry(R * .022, 10), new THREE.MeshBasicMaterial({ color: '#a7623f' })); const sx = i < 4 ? -1 : 1; f.position.set(sx * R * (.42 + (i % 3) * .09), hy - R * (.15 + (i % 2) * .08), R * .9); f.rotation.y = sx * .45; g.add(f); }
  if (p.mimic) g.scale.set(1, 1.05, 1);
  return g;
}

// ---------- три концепта ----------
const CONCEPTS = [
  { name: 'A', body: 'chibi', bigEyes: true, cast: [
    { skin: '#f3c9a6', hair: '#6a3a1f', hairStyle: 'messy', top: '#ea6f33', pants: '#33476b', freckles: true, iris: '#3f7a4a' },
    { skin: '#8a5636', hair: '#1c1411', hairStyle: 'puff', top: '#7a5ad0', pants: '#2b2a38', glasses: '#e5b33a', iris: '#6a3d20' },
    { skin: '#f6d9c0', hair: '#c4362c', hairStyle: 'braids', top: '#f1c22e', pants: '#46658a', beanie: '#d7493d', iris: '#3b6fa8' } ] },
  { name: 'B', body: 'lanky', cast: [
    { skin: '#f0c4a0', hair: '#2a1d16', hairStyle: 'messy', top: '#2f6f9e', pants: '#2d2d36', shoes: '#f0f0f0', headphones: '#e24a3b', iris: '#5b3a24' },
    { skin: '#c6936c', hair: '#0f0d0d', hairStyle: 'long', top: '#d65a7a', pants: '#3a4256', iris: '#3c2a1c' },
    { skin: '#7a4a30', hair: '#141010', hairStyle: 'buzz', top: '#3f8a5c', pants: '#5a4434', backpack: '#e8a23a', iris: '#2f1f16' } ] },
  { name: 'C', body: 'mid', cast: [
    { skin: '#ffd8bf', hair: '#efce72', hairStyle: 'bowl', top: '#4fa3df', pants: '#2f4a72', iris: '#3a6ea8' },
    { skin: '#e0ab86', hair: '#7a2f1e', hairStyle: 'long', top: '#8fbf3a', pants: '#3b3550', beanie: '#4b3b8f', iris: '#4a7a3a' },
    { skin: '#9b6747', hair: '#1a1210', hairStyle: 'puff', top: '#e0503a', pants: '#26304a', headphones: '#2b2b33', backpack: '#2f6fb0', iris: '#5a3a1e' } ] },
];

function sheet(f) {
  const ci = Math.floor(f / 2), heads = f % 2 === 1;
  const C = CONCEPTS[ci], scene = new THREE.Scene();
  const bg = document.createElement('canvas'); bg.width = 2; bg.height = 256; const gg = bg.getContext('2d'); const gr = gg.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#f3eadb'); gr.addColorStop(1, '#d6c7b0'); gg.fillStyle = gr; gg.fillRect(0, 0, 2, 256);
  const bt = new THREE.CanvasTexture(bg); bt.colorSpace = THREE.SRGBColorSpace; scene.background = bt;
  scene.add(new THREE.HemisphereLight(0xfff6e8, 0x9a8a78, 1.5));
  const key = new THREE.DirectionalLight(0xfff1de, 2.4); key.position.set(3, 5, 6); key.castShadow = true; key.shadow.mapSize.set(4096, 4096); Object.assign(key.shadow.camera, { left: -6, right: 6, top: 4, bottom: -2 }); key.shadow.bias = -.0005; scene.add(key);
  const rim = new THREE.DirectionalLight(0xcfe4ff, 1.6); rim.position.set(-4, 3, -4); scene.add(rim);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(30, 10), new THREE.ShadowMaterial({ opacity: .18 })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
  const H0 = BODY[C.body].headY + BODY[C.body].headR;
  // слоты: герой1 спокоен, герой1 страх (3/4), герой2 улыбка, герой3 крик, герой1-мимик
  const slots = [
    { p: { ...C.cast[0], armR: 'wave' }, face: 'calm', ry: .25 },
    { p: { ...C.cast[0], armL: 'face', armR: 'face' }, face: 'scared', ry: -.55 },
    { p: { ...C.cast[1], armL: 'hips', armR: 'phone' }, face: 'smirk', ry: .15 },
    { p: { ...C.cast[2], armL: 'up', armR: 'up' }, face: 'scream', ry: -.1 },
    { p: { ...C.cast[0], mimic: true, mirrorHair: true }, face: 'calm', ry: 0 },
  ];
  const B0 = BODY[C.body], gap = heads ? B0.headR * 2.45 : (C.body === 'chibi' ? 1.0 : .78);
  slots.forEach((s, i) => { const ch = character({ ...s.p, body: C.body, bigEyes: C.bigEyes, face: s.face }); ch.position.x = (i - 2) * gap + (i === 4 ? gap * .25 : 0); ch.rotation.y = s.ry; scene.add(ch); });
  const cam = new THREE.PerspectiveCamera(24, W / H, .1, 100);
  const t2 = 2 * Math.tan(THREE.MathUtils.degToRad(24) / 2);
  if (heads) { const d = Math.max(gap * 5.3 / (t2 * W / H), B0.headR * 3.2 / t2); cam.position.set(0, B0.headY + B0.headR * .1, d); cam.lookAt(0, B0.headY - B0.headR * .15, 0); }
  else { const d = Math.max(gap * 5.3 / (t2 * W / H), H0 * 1.3 / t2); cam.position.set(0, H0 * .55, d); cam.lookAt(0, H0 * .5, 0); }
  const rt = new THREE.WebGLRenderTarget(W, H, { samples: 4, type: THREE.HalfFloatType });
  const comp = new EffectComposer(renderer, rt); comp.setSize(W, H); comp.addPass(new RenderPass(scene, cam)); comp.addPass(new OutputPass()); comp.render();
}

window.FPS = 30; window.FRAMES = CONCEPTS.length * 2;
window.draw = f => sheet(f);
if (!location.search.includes('render')) window.draw(Number(new URLSearchParams(location.search).get('f') || 0));
