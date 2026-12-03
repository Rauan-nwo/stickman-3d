// E001 «Locked In the Store When the Cold Hit». POV: камера = глаза Рори. 2D-герои (toon2dlib) в 3D-магазине.
// Время — из timeline.json (реплики и события). Кадр = чистая функция номера кадра.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { setCtx, figure, CAST, solid, ell, limb, INK } from './toon2dlib.js';
import TL from './timeline.json';
import LIPS from './lips.json';

const W = 1920, H = 1080, FPS = 30, DUR = TL.dur;
const E = TL.ev, LN = TL.lines;
const ls = id => LN[id].t, le = id => LN[id].t + LN[id].dur;
const ease = x => x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x);
const span = (t, a, b) => ease((t - a) / Math.max(1e-3, b - a));
const nz = (t, f, s) => Math.sin(t * f * 6.283 + s) * .6 + Math.sin(t * f * 2.31 * 6.283 + s * 2.7) * .4;
let seed = 1; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const V = (x, y, z) => new THREE.Vector3(x, y, z);

const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setSize(W, H); renderer.setPixelRatio(1); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = .95;
document.body.style.margin = 0; document.body.appendChild(renderer.domElement);

// ---------- материалы ----------
const grad = (() => { const t = new THREE.DataTexture(new Uint8Array([120, 255]), 2, 1, THREE.RedFormat); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t; })();
const cTex = (w, h, fn, rep) => { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); } return t; };
const paper = cTex(256, 256, (g) => { g.fillStyle = '#fff'; g.fillRect(0, 0, 256, 256); seed = 5; for (let i = 0; i < 4000; i++) { const v = 215 + rnd() * 40; g.fillStyle = `rgba(${v},${v},${v},.5)`; g.fillRect(rnd() * 256, rnd() * 256, 1 + rnd() * 3, 1 + rnd() * 3); } }, [1, 1]);
paper.wrapS = paper.wrapT = THREE.RepeatWrapping;
const M = (c, map) => new THREE.MeshToonMaterial({ color: new THREE.Color(c), gradientMap: grad, map: map || paper });
const inkLine = new THREE.LineBasicMaterial({ color: 0x1e1519 });
const scene = new THREE.Scene(); scene.background = new THREE.Color('#0b1022');
function box(w, h, d, mat, x, y, z, ry = 0, ink = true, parent = scene) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); m.rotation.y = ry; m.castShadow = m.receiveShadow = true; parent.add(m);
  if (ink) m.add(new THREE.LineSegments(new THREE.EdgesGeometry(m.geometry), inkLine)); return m;
}
function plane(w, h, mat, x, y, z, rx = 0, ry = 0) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); m.position.set(x, y, z); m.rotation.set(rx, ry, 0); m.receiveShadow = true; scene.add(m); return m; }

// ---------- магазин ----------
// фасад: стеклянная стена z=0 (снаружи — парковка z>0); зал z 0…-24; подсобка за задней стеной z -24…-32; морозилка z -32…-36 (x 6…11)
const tileT = cTex(256, 256, (g) => { g.fillStyle = '#ece5d4'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#d9cfba'; g.fillRect(0, 0, 128, 128); g.fillRect(128, 128, 128, 128); g.strokeStyle = 'rgba(40,30,30,.35)'; g.lineWidth = 2; g.strokeRect(0, 0, 256, 256); }, [12, 13]);
plane(26, 26, M('#ffffff', tileT), 0, 0, -12, -Math.PI / 2);
plane(26, 26, M('#d9d4c8'), 0, 4, -12, Math.PI / 2);
for (const [x0, x1] of [[-13, -7.6], [-4.4, 5], [7, 13]]) box(x1 - x0, 4, .3, M('#c9c0ac'), (x0 + x1) / 2, 2, -24.15);   // задняя стена с проёмами
box(3.2, .8, .3, M('#c9c0ac'), -6, 3.6, -24.15); box(2, 1.4, .3, M('#c9c0ac'), 6, 3.3, -24.15);
for (const sx of [-1, 1]) box(.3, 4, 24, M('#bfb6a2'), sx * 13, 2, -12);
// витрина: рамы + стекло + двери
const frameM = M('#3a4252');
for (let x = -13; x <= 13; x += 3.25) box(.18, 4, .18, frameM, x, 2, 0);
box(26, .25, .25, frameM, 0, 3.9, 0); box(26, .35, .25, frameM, 0, .17, 0); box(26, .12, .2, frameM, 0, 2.8, 0);
const glassM = new THREE.MeshPhysicalMaterial({ color: 0x9fb8cc, transparent: true, opacity: .14, roughness: .05 });
plane(26, 4, glassM, 0, 2, .02);
const doorL = box(1.5, 2.5, .08, new THREE.MeshPhysicalMaterial({ color: 0xa8c2d6, transparent: true, opacity: .22 }), -.76, 1.25, .12);
const doorR = box(1.5, 2.5, .08, new THREE.MeshPhysicalMaterial({ color: 0xa8c2d6, transparent: true, opacity: .22 }), .76, 1.25, .12);
const handle = box(.06, .5, .06, M('#9aa3ad'), -.1, 1.15, -.05);
const signT = cTex(512, 128, (g) => { g.fillStyle = '#c9473b'; g.fillRect(0, 0, 512, 128); g.fillStyle = '#fff6e4'; g.font = 'bold 74px "Segoe UI", Arial'; g.textAlign = 'center'; g.fillText('HOLLIS MARKET', 256, 92); });
plane(5, 1.25, new THREE.MeshBasicMaterial({ map: signT }), 0, 3.35, -.2, 0, Math.PI);
// иней на стекле — холст поверх витрины, прогресс 0..1, плюс круг таяния
const FR = document.createElement('canvas'); FR.width = 2048; FR.height = 320; const fg = FR.getContext('2d'); const frostT = new THREE.CanvasTexture(FR); frostT.colorSpace = THREE.SRGBColorSpace;
const frostP = plane(26, 4, new THREE.MeshBasicMaterial({ map: frostT, transparent: true, depthWrite: false }), 0, 2, -.04);
seed = 77; const CRYST = Array.from({ length: 900 }, () => ({ x: rnd() * 2048, y: 320 - Math.pow(rnd(), .6) * 320, a: rnd() * 6.28, l: 6 + rnd() * 28, k: rnd() }));
let frostKey = '';
function drawFrost(p, melt) {
  const key = (p * 40 | 0) + '_' + (melt * 30 | 0); if (key === frostKey) return; frostKey = key;
  fg.clearRect(0, 0, 2048, 320); if (p <= 0) { frostT.needsUpdate = true; return; }
  const g = fg.createLinearGradient(0, 320, 0, 0); g.addColorStop(0, `rgba(230,240,250,${.55 * p + .3 * p * p})`); g.addColorStop(Math.min(1, p), `rgba(220,235,248,${.4 * p + .35 * p * p})`); g.addColorStop(Math.min(1, p + .01), 'rgba(220,235,248,0)');
  fg.fillStyle = g; fg.fillRect(0, 0, 2048, 320);
  fg.strokeStyle = 'rgba(250,253,255,.85)'; fg.lineWidth = 1.5;
  for (const c of CRYST) { if ((320 - c.y) / 320 > p * 1.05) continue; fg.beginPath(); for (let b = 0; b < 3; b++) { const a = c.a + b * 2.094; fg.moveTo(c.x, c.y); fg.lineTo(c.x + Math.cos(a) * c.l, c.y + Math.sin(a) * c.l * .5); } fg.stroke(); }
  if (melt > 0) { fg.globalCompositeOperation = 'destination-out'; const r = 30 + 40 * melt, gr = fg.createRadialGradient(1060, 150, 0, 1060, 150, r); gr.addColorStop(0, 'rgba(0,0,0,.95)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); fg.fillStyle = gr; fg.fillRect(0, 0, 2048, 320); fg.globalCompositeOperation = 'source-over'; }
  frostT.needsUpdate = true;
}
// касса и стойки
for (const x of [-6, -2.5, 1.5, 5.5]) { box(2.6, 1.0, .9, M('#7d5a42'), x, .5, -3.4); box(2.6, .08, 1.0, M('#cfc7b6'), x, 1.04, -3.4); box(.5, .4, .4, M('#2b2e38'), x + .6, 1.3, -3.6); }
const regScreen = box(.45, .3, .05, new THREE.MeshBasicMaterial({ color: 0x5fd4a8 }), 2.1, 1.38, -3.38, Math.PI, false);
// стеллажи с товарами (инстансы коробок)
const shelfM = M('#e6e1d6'), cols = ['#d9a83a', '#c8574a', '#4f7f7a', '#3e6fa6', '#e8d9b0', '#7a5b9f', '#e07a2f', '#5d8a46'];
const prodGeo = new THREE.BoxGeometry(.32, .36, .28); const prods = new THREE.InstancedMesh(prodGeo, M('#ffffff'), 2600); prods.castShadow = true; let pi = 0; const mtx = new THREE.Matrix4(), col = new THREE.Color();
seed = 31;
for (const x of [-9, -5, -1, 3, 7]) {
  box(1.1, 1.9, 11, shelfM, x, .95, -13.5);
  for (const sx of [-1, 1]) for (let lvl = 0; lvl < 4; lvl++) { box(.06, .04, 11, shelfM, x + sx * .55, .25 + lvl * .45, -13.5, 0, false);
    for (let z = -8.3; z > -18.8 && pi < 2600; z -= .34) { if (rnd() < .12) continue; mtx.makeTranslation(x + sx * .4, .45 + lvl * .45, z); prods.setMatrixAt(pi, mtx); prods.setColorAt(pi++, col.set(cols[(rnd() * cols.length) | 0])); } }
}
prods.count = pi; scene.add(prods);
// лампы зала: ряды панелей; гаснут по одной во время погони
const lampOn = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.6, 1.6, 1.5), toneMapped: false }), lampOff = M('#8a8f96');
const LAMPS = []; for (let z = -1.5; z > -23; z -= 2.7) for (const x of [-8, -3, 2, 7]) { const m = box(2.2, .06, .5, lampOn, x, 3.95, z, 0, true); LAMPS.push({ m, z, x }); }
LAMPS.sort((a, b) => b.z - a.z);           // от фасада к задней стене
const roomL = []; for (const [x, z] of [[-6, -3], [4, -3], [-6, -11], [4, -11], [-6, -19], [4, -19]]) { const p = new THREE.PointLight(0xfff4e0, 4.5, 14, 1.6); p.position.set(x, 3.6, z); scene.add(p); roomL.push({ p, z }); }
// задняя стена: ворота погрузки (x -6), проём в подсобку (x 6)
const gateM = M('#8b9099', cTex(64, 256, (g) => { g.fillStyle = '#fff'; g.fillRect(0, 0, 64, 256); g.fillStyle = 'rgba(30,30,40,.35)'; for (let y = 0; y < 256; y += 16) g.fillRect(0, y, 64, 3); }, [6, 3]));
const gate = box(3.2, 3.2, .12, gateM, -6, 1.6, -23.9);
box(3.6, .4, .3, M('#c9a12e'), -6, 3.35, -23.9);
// проём в подсобку + подсобка
const back = new THREE.Group(); scene.add(back);
box(12, .05, 9, M('#cfc6b4'), 7, 0, -28.5, 0, false, back); box(12, 3, .3, M('#b8ae98'), 7, 1.5, -36.2, 0, true, back);
for (const [x, z] of [[2.6, -26.5], [3.4, -29], [11, -27], [10.6, -30]]) box(1.2, .9 + rnd() * .8, 1.0, M('#b9894f'), x, .6, z, rnd(), true, back);
const fz = box(4.6, 3, .2, M('#c7ccd3'), 8.5, 1.5, -31.6, 0, true, back);        // стена морозилки
const fDoor = box(1.4, 2.3, .14, M('#dfe3e8'), 7.3, 1.15, -31.45, 0, true, back);   // дверь морозилки
box(.1, .9, .1, M('#555b66'), 7.9, 1.2, -31.35, 0, false, back);
const fLight = new THREE.PointLight(0xffc977, 0, 7, 1.6); fLight.position.set(8.5, 2.5, -33.9); scene.add(fLight);
for (let i = 0; i < 6; i++) box(1.2, .4, .5, M(cols[i % cols.length]), 6.8 + (i % 2) * 2.6, .4 + (i >> 1) * .5, -35.6, 0, true, back);
const crate = box(.8, .5, .6, M('#4f7f7a'), 9.8, .25, -35.2, .3, true, back);
// подсобка и морозилка: стены, потолки
box(.3, 3.2, 12, M('#b8ae98'), 1, 1.6, -30, 0, true, back); box(.3, 3.2, 12, M('#b8ae98'), 13, 1.6, -30, 0, true, back);
box(12.4, .2, 12.4, M('#9d9686'), 7, 3.25, -30, 0, false, back);
const iceT = cTex(256, 256, (g) => { g.fillStyle = '#dfe8f2'; g.fillRect(0, 0, 256, 256); seed = 12; g.strokeStyle = 'rgba(255,255,255,.9)'; for (let i = 0; i < 160; i++) { const x = rnd() * 256, y = rnd() * 256, l = 4 + rnd() * 14; g.beginPath(); for (let b = 0; b < 3; b++) { const a = rnd() * 6.28; g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); } g.stroke(); } }, [2, 1]);
const iceM = M('#ffffff', iceT);
box(.15, 3, 4.6, iceM, 6.15, 1.5, -33.9, 0, true, back); box(.15, 3, 4.6, iceM, 10.85, 1.5, -33.9, 0, true, back); box(4.8, .15, 4.8, iceM, 8.5, 2.95, -33.9, 0, true, back);
box(4.6, .1, 4.6, M('#c9d3dc'), 8.5, .02, -33.9, 0, false, back);
for (const x of [6.5, 10.5]) for (let lv = 0; lv < 3; lv++) { box(.6, .05, 3.8, M('#aab4bf'), x, .5 + lv * .7, -33.9, 0, true, back); for (let z = -32.4; z > -35.6; z -= .55) box(.45, .35, .4, M(cols[((z * 7 + lv * 3 + x) | 0) % cols.length]), x, .7 + lv * .7, z, 0, true, back); }
const fLamp = box(.8, .08, .3, new THREE.MeshBasicMaterial({ color: new THREE.Color(2, 1.6, .9), toneMapped: false }), 8.5, 2.85, -33.9, 0, false, back);
const deeRadio = box(.1, .22, .06, M('#2a2b33'), 7.6, .04, -29.6, 0, true, back); deeRadio.rotation.x = -Math.PI / 2;
// улица: снег, фонари, машина, дома
plane(80, 40, M('#dfe6ef'), 0, -.01, 20, -Math.PI / 2);
for (const [x, z] of [[-8, 9], [6, 14], [-2, 22]]) { box(.15, 5, .15, M('#3a3f4a'), x, 2.5, z); const g = plane(1.4, 1.4, new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 1.5, .8), transparent: true, opacity: .85, toneMapped: false, map: cTex(64, 64, (c) => { const r = c.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, '#fff'); r.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = r; c.fillRect(0, 0, 64, 64); }) }), x, 5, z, 0, Math.PI); const p = new THREE.PointLight(0xffb066, 14, 16, 1.6); p.position.set(x, 4.8, z); scene.add(p); }
const car = new THREE.Group(); scene.add(car); car.position.set(-3, 0, 8); car.rotation.y = .3;
box(1.9, .7, 4.2, M('#6c2f36'), 0, .6, 0, 0, true, car); box(1.6, .6, 2.2, M('#7a3a42'), 0, 1.2, -.2, 0, true, car);
for (const [x, z] of [[-.85, 1.3], [.85, 1.3], [-.85, -1.3], [.85, -1.3]]) box(.25, .55, .55, M('#1a1a20'), x, .27, z, 0, false, car);
for (const x of [-14, -6, 4, 12]) box(5, 4 + (x % 3), 4, M('#384157'), x, 2, 30);
const snowGeo = new THREE.BufferGeometry(); const SN = 3000, snP = new Float32Array(SN * 3); seed = 9; for (let i = 0; i < SN; i++) { snP[i * 3] = rnd() * 40 - 20; snP[i * 3 + 1] = rnd() * 8; snP[i * 3 + 2] = rnd() * 26 + .5; }
snowGeo.setAttribute('position', new THREE.BufferAttribute(snP, 3)); const snow = new THREE.Points(snowGeo, new THREE.PointsMaterial({ color: 0xffffff, size: .05, transparent: true, opacity: .8 })); scene.add(snow); const snBase = snP.slice();
// пар из-под ворот + дорожка инея на полу
const FOG = new THREE.Group(); scene.add(FOG); const fogTex = cTex(64, 64, (c) => { const r = c.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,255,.8)'); r.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = r; c.fillRect(0, 0, 64, 64); });
const puffs = Array.from({ length: 40 }, (_, i) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: fogTex, transparent: true, depthWrite: false, opacity: 0 })); FOG.add(s); return { s, k: i / 40 }; });
const trailT = cTex(64, 512, (g) => { g.clearRect(0, 0, 64, 512); seed = 4; for (let i = 0; i < 600; i++) { g.fillStyle = `rgba(235,245,255,${.3 + rnd() * .5})`; const y = rnd() * 512, w = 30 * (1 - y / 512) + 4; g.fillRect(32 - w / 2 + (rnd() - .5) * w, y, 2 + rnd() * 3, 2 + rnd() * 3); } });
const trail = plane(1.4, 8, new THREE.MeshBasicMaterial({ map: trailT, transparent: true, depthWrite: false }), -6, .015, -19.8, -Math.PI / 2);

// ---------- свет ----------
const hemi = new THREE.HemisphereLight(0xdfe8ff, 0x403a36, 1.0); scene.add(hemi);
const moon = new THREE.DirectionalLight(0x8fb0ff, .6); moon.position.set(-6, 10, 20); scene.add(moon);
const cam = new THREE.PerspectiveCamera(60, W / H, .03, 120); scene.add(cam);
const torch = new THREE.SpotLight(0xfff0d2, 0, 24, .42, .7, 2); torch.castShadow = true; torch.shadow.mapSize.set(1024, 1024); torch.position.set(.25, -.3, -.1); cam.add(torch); const tgt = new THREE.Object3D(); tgt.position.set(0, -.15, -5); cam.add(tgt); torch.target = tgt;

// ---------- 2D-герои ----------
const CW = 700, CH = 1300, PPU = 760, FY = CH - 30, S = 1.55 * PPU;
function cardChar(draw) {
  const c = document.createElement('canvas'); c.width = CW; c.height = CH; const g = c.getContext('2d'); const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.MeshLambertMaterial({ map: tex, transparent: true, alphaTest: .4, side: THREE.DoubleSide });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(CW / PPU, CH / PPU), mat); m.castShadow = true; scene.add(m);
  m.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: tex, alphaTest: .4 });
  let last = ''; return { m, set(key, ...a) { if (key === last) return; last = key; g.clearRect(0, 0, CW, CH); setCtx(g); draw(g, ...a); tex.needsUpdate = true; } };
}
const ray = cardChar((g, ex, o) => figure(CAST.ray, CW / 2, FY, S, ex, o));
const man = cardChar((g) => figure({ ...CAST.ray, top: '#4a3b33', pants: '#2b2b30', cap: null, hair: '#3a2a20', hairStyle: 'flat', mustache: false, badge: false, skin: '#c89a7c' }, CW / 2, FY, S, 'calm', { armR: 'phone', turn: -.5 }));
const deeSil = cardChar((g) => { figure(CAST.dee, CW / 2, FY, S, 'calm', { mimic: true }); g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(12,16,28,.92)'; g.fillRect(0, 0, CW, CH); g.globalCompositeOperation = 'source-over'; });
deeSil.set('s'); man.set('m');
// иней на «замёрзшем» человеке
const manFrost = new THREE.Mesh(new THREE.PlaneGeometry(CW / PPU, CH / PPU), new THREE.MeshBasicMaterial({ color: 0xeef5ff, transparent: true, opacity: 0, depthWrite: false })); man.m.add(manFrost); manFrost.position.z = .003;
const face = (ch, p) => { ch.m.lookAt(p.x, ch.m.position.y, p.z); };
const put = (ch, x, z, y = 0) => ch.m.position.set(x, CH / PPU / 2 - 30 / PPU + y, z);

// руки Рори: телефон (правая) и рация Ди (левая)
const PH = document.createElement('canvas'); PH.width = 600; PH.height = 1000; const pg = PH.getContext('2d'); const phT = new THREE.CanvasTexture(PH); phT.colorSpace = THREE.SRGBColorSpace;
const phone = new THREE.Mesh(new THREE.PlaneGeometry(.21, .35), new THREE.MeshBasicMaterial({ map: phT, transparent: true, depthTest: false, toneMapped: false })); phone.renderOrder = 10; cam.add(phone);
const RD = document.createElement('canvas'); RD.width = 500; RD.height = 700; const rg = RD.getContext('2d'); setCtx(rg);
limb([[20, 760], [140, 560], [240, 470]], 120, CAST.rory.top, 6); solid(() => rg.roundRect(200, 120, 150, 380, 26), '#2a2b33', { size: 200, lw: 6 }); solid(() => rg.roundRect(300, 40, 26, 120, 10), '#2a2b33', { size: 60, lw: 5 });
rg.fillStyle = '#58c08a'; rg.fillRect(232, 160, 86, 50); for (let i = 0; i < 6; i++) { rg.fillStyle = '#16171c'; rg.fillRect(230, 260 + i * 22, 90, 8); }
solid(ell(225, 420, 85, 75, -.3), CAST.rory.skin, { size: 160, lw: 6 });
const radioT = new THREE.CanvasTexture(RD); radioT.colorSpace = THREE.SRGBColorSpace;
const radio = new THREE.Mesh(new THREE.PlaneGeometry(.2, .28), new THREE.MeshBasicMaterial({ map: radioT, transparent: true, alphaTest: .3, depthTest: false })); radio.renderOrder = 10; cam.add(radio);
let phKey = '';
function drawPhone(mode, t, a = {}) {
  const key = mode + '|' + (a.k ?? '') ; if (key === phKey) return; phKey = key; const g = pg; setCtx(g); g.clearRect(0, 0, 600, 1000);
  limb([[600, 1100], [520, 900], [430, 820]], 150, CAST.rory.top, 6);
  solid(ell(360, 860, 120, 100, -.3), CAST.rory.skin, { size: 220, lw: 6 });
  solid(() => g.roundRect(110, 60, 380, 760, 44), '#1d1f27', { size: 300, lw: 7 });
  const sx = 130, sy = 82, sw = 340, sh = 716; g.save(); g.beginPath(); g.roundRect(sx, sy, sw, sh, 30); g.clip();
  const bgc = mode === 'alert' || mode === 'fail' ? '#3a0f14' : mode === 'call' || mode === 'callfail' ? '#13261d' : '#101624'; g.fillStyle = bgc; g.fillRect(sx, sy, sw, sh);
  g.fillStyle = '#cfd6e4'; g.font = '600 22px "Segoe UI", Arial'; g.textAlign = 'left'; g.fillText('11:58', sx + 22, sy + 34);
  g.textAlign = 'right'; g.fillText((a.bars ?? 1) > 0 ? '▂▄▆' : 'No service', sx + sw - 70, sy + 34); g.fillText((a.bat ?? 38) + '%', sx + sw - 16, sy + 34);
  g.textAlign = 'center';
  if (mode === 'temp') { g.fillStyle = '#8fb5ff'; g.font = '600 26px "Segoe UI"'; g.fillText('Hollis · now', 300, sy + 150); g.fillStyle = '#ffffff'; g.font = 'bold 120px "Segoe UI"'; g.fillText(a.k + '°', 300, sy + 300); g.font = '26px "Segoe UI"'; g.fillStyle = '#9fb0c8'; g.fillText('Feels like ' + (a.k - 14) + '°', 300, sy + 350);
    if (a.alert) { g.fillStyle = '#c23a3a'; g.beginPath(); g.roundRect(sx + 14, sy + 420, sw - 28, 150, 20); g.fill(); g.fillStyle = '#fff'; g.font = 'bold 24px "Segoe UI"'; g.fillText('⚠ EMERGENCY ALERT', 300, sy + 460); g.font = '22px "Segoe UI"'; g.fillText('Extreme cold warning.', 300, sy + 500); g.fillText('Temperatures are falling…', 300, sy + 532); } }
  if (mode === 'msg') { g.fillStyle = '#e6e9f0'; g.font = 'bold 26px "Segoe UI"'; g.fillText('Mom', 300, sy + 90); g.fillStyle = '#2b3242'; g.beginPath(); g.roundRect(sx + 18, sy + 140, 260, 90, 22); g.fill(); g.fillStyle = '#fff'; g.textAlign = 'left'; g.font = '23px "Segoe UI"'; g.fillText('home by 7? i\'ll', sx + 38, sy + 178); g.fillText('make pancakes 🥞', sx + 38, sy + 210);
    const typed = 'yes. save me the burnt ones'.slice(0, a.k || 0); if (typed) { g.fillStyle = '#2f7cf6'; g.beginPath(); g.roundRect(sx + 60, sy + 260, 262, 90, 22); g.fill(); g.fillStyle = '#fff'; g.fillText(typed.slice(0, 16), sx + 80, sy + 298); g.fillText(typed.slice(16), sx + 80, sy + 330); } }
  if (mode === 'dial' || mode === 'nosvc') { g.fillStyle = '#fff'; g.font = 'bold 64px "Segoe UI"'; g.fillText('911', 300, sy + 220); g.font = '28px "Segoe UI"'; g.fillStyle = mode === 'nosvc' ? '#ff7a7a' : '#9fb0c8'; g.fillText(mode === 'nosvc' ? 'No service' : 'Calling…', 300, sy + 280); }
  if (mode === 'alert' || mode === 'fail') { g.fillStyle = '#ffdede'; g.font = 'bold 28px "Segoe UI"'; g.fillText('⚠ EMERGENCY ALERT', 300, sy + 140); g.fillStyle = '#fff'; g.font = '24px "Segoe UI"'; ['Shelter in place.', 'Do not open doors', 'or windows. Do not go', 'outside for any reason.', 'Do not answer'].slice(0, a.k ?? 5).forEach((s, i) => g.fillText(s, 300, sy + 220 + i * 40));
    if (mode === 'fail') { g.fillStyle = '#ff8a8a'; g.fillText('Message could not be loaded', 300, sy + 560); } }
  if (mode === 'battery') { g.fillStyle = '#fff'; g.font = 'bold 110px "Segoe UI"'; g.fillText('31%', 300, sy + 320); g.font = '26px "Segoe UI"'; g.fillStyle = '#ffb36b'; g.fillText('Low power mode?', 300, sy + 380); }
  if (mode === 'call' || mode === 'callfail') { g.fillStyle = '#fff'; g.font = 'bold 48px "Segoe UI"'; g.fillText('Mom', 300, sy + 220); g.font = '26px "Segoe UI"'; g.fillStyle = mode === 'callfail' ? '#ff8a8a' : '#9fe0b8'; g.fillText(mode === 'callfail' ? 'Call failed' : '00:0' + (a.k || 0), 300, sy + 270); }
  if (mode === 'torch') { g.fillStyle = '#0c0f16'; g.fillRect(sx, sy, sw, sh); }
  g.restore();
  solid(ell(140, 520, 55, 120, .2), CAST.rory.skin, { size: 160, lw: 6 });
  phT.needsUpdate = true;
}

// ---------- оверлей: субтитры, логотип, карточка выбора ----------
const OV = document.createElement('canvas'); OV.width = W; OV.height = H; const og = OV.getContext('2d'); const ovT = new THREE.CanvasTexture(OV); ovT.colorSpace = THREE.SRGBColorSpace;
const fovH = 2 * Math.tan(THREE.MathUtils.degToRad(30)) * .5;
const ov = new THREE.Mesh(new THREE.PlaneGeometry(fovH * W / H, fovH), new THREE.MeshBasicMaterial({ map: ovT, transparent: true, depthTest: false, toneMapped: false })); ov.position.z = -.5; ov.renderOrder = 30; cam.add(ov);
const WHO = { RORY: ['RORY (YOU)', '#ffcf6b'], RAY: ['RAY', '#8fc3ff'], DEE: ['DEE', '#ff9b6b'], MOM: ['MOM', '#c9a3ff'], ALERT: ['ALERT', '#ff6b6b'] };
let ovKey = '';
function drawOverlay(t) {
  let cur = null; for (const [id, l] of Object.entries(LN)) if (t >= l.t - .05 && t < l.t + l.dur + .25) cur = [id, l];
  const black = (t < E.phone_on) ? 1 : (t >= E.logo && t < E.logo_end) ? 1 : (t >= E.end_black) ? 1 : 0;
  const logoA = t >= E.logo && t < E.logo_end ? Math.min(1, (t - E.logo) / .6, (E.logo_end - t) / .5) : 0;
  const card = t >= E.choice ? Math.min(1, (t - E.choice) / .5) : 0;
  const key = (cur ? cur[0] : '-') + black + (logoA * 10 | 0) + (card * 10 | 0); if (key === ovKey) return; ovKey = key;
  og.clearRect(0, 0, W, H);
  if (black) { og.fillStyle = '#05060b'; og.fillRect(0, 0, W, H); }
  if (logoA) { og.globalAlpha = logoA; og.textAlign = 'center'; og.fillStyle = '#e8f1ff'; og.font = 'bold 150px "Segoe UI", Arial'; og.shadowColor = '#9cc4ff'; og.shadowBlur = 30; og.fillText('WHITEOUT', W / 2, H / 2 + 40); og.shadowBlur = 0; og.font = '600 30px "Segoe UI"'; og.fillStyle = '#8ea6c8'; og.fillText('EPISODE 1 · LOCKED IN', W / 2, H / 2 + 110); og.globalAlpha = 1; }
  if (card) { og.globalAlpha = card; og.textAlign = 'center'; og.fillStyle = '#e9e2d0'; og.font = 'bold 80px "Segoe UI"'; og.fillText('WHAT DO YOU DO?', W / 2, 380); og.font = 'bold 54px "Segoe UI"'; og.fillStyle = '#ffcf6b'; og.fillText('A  —  Run home to Mom', W / 2, 530); og.fillStyle = '#8fc3ff'; og.fillText('B  —  Stay and barricade with Ray', W / 2, 630); og.fillStyle = '#8a8296'; og.font = '34px "Segoe UI"'; og.fillText('Vote in the comments · Episode 2 follows the most-liked answer', W / 2, 780); og.globalAlpha = 1; }
  if (cur && !black) { const [nm, c] = WHO[cur[1].who]; const txt = cur[1].text; og.textAlign = 'center'; og.font = 'bold 46px "Segoe UI", Arial';
    const w = Math.min(W - 200, og.measureText(txt).width + 60); og.fillStyle = 'rgba(8,10,18,.62)'; og.beginPath(); og.roundRect(W / 2 - w / 2, H - 190, w, 120, 18); og.fill();
    og.fillStyle = c; og.font = 'bold 26px "Segoe UI"'; og.fillText(nm, W / 2, H - 152); og.fillStyle = '#ffffff'; og.font = 'bold 44px "Segoe UI"'; og.fillText(txt, W / 2, H - 98, W - 240); }
  ovT.needsUpdate = true;
}

// ---------- камера: ключи [t, pos, look], между ключами — плавно ----------
const REG = V(1.6, 1.58, -4.3), LOOK_PHONE = V(1.7, .7, -3.2);
const KEYS = [
  [0, REG, LOOK_PHONE], [E.logo_end, REG, LOOK_PHONE],
  [E.store, REG, V(-2, 1.4, -1)], [ls('r02'), REG, V(-1.5, 1.45, -1.2)], [E.mom_text, REG, LOOK_PHONE], [E.typing + 2.6, REG, LOOK_PHONE],
  [ls('d01'), REG, V(0, 1.6, -12)], [le('d06'), REG, V(-.5, 1.5, -8)], [E.ray_window + .6, REG, V(-1.6, 1.5, 0)],
  [E.look_lot, REG, V(-2.2, 1.5, 4)], [E.look_lot + 2, V(1.4, 1.58, -3.9), V(-3, 1.1, 8)], [E.frost_covers + 3, V(1.3, 1.58, -3.8), V(-3, 1.1, 8)],
  [ls('r06') + .4, V(1.3, 1.58, -3.8), V(1.4, .7, -2.8)], [le('r07'), V(1.3, 1.58, -3.8), V(1.4, .7, -2.8)],
  [E.doors_grind + .8, V(.9, 1.58, -2.4), V(0, 1.3, 0)], [E.ray_grab + .5, V(.7, 1.58, -1.9), V(-.1, 1.05, 0)], [le('y10'), V(.7, 1.58, -1.9), V(-.6, 1.45, -1)],
  [ls('r20'), V(.7, 1.58, -1.9), V(-.3, 1.1, -.4)], [le('y26'), V(.7, 1.58, -1.9), V(-.8, 1.45, -1)],
  [E.alert2 + .5, V(.7, 1.58, -1.9), V(.8, .7, -1)], [E.alert2_fail + 1.2, V(.7, 1.58, -1.9), V(.8, .7, -1)], [le('y11'), V(.7, 1.58, -1.9), V(-.8, 1.45, -1)],
  [E.go_dock + 2.6, V(-6, 1.58, -14), V(-6, 1.3, -24)], [E.gate_open + .4, V(-6, 1.58, -18.2), V(-6, 1.0, -24)], [E.gate_slam, V(-6, 1.58, -18.2), V(-6, .2, -21)],
  [E.silence4 + 2.5, V(-6, 1.58, -18.2), V(-6, 0, -18.9)], [ls('y12'), V(-6, 1.58, -18.2), V(-5.2, 1.5, -21.5)], [le('y13'), V(-6, 1.58, -18.2), V(-5.2, 1.5, -21.5)],
  [E.phone_check + .4, V(-6, 1.58, -18.2), V(-5.6, .7, -17.4)], [le('r24'), V(-6, 1.58, -18.2), V(-5.6, .7, -17.4)], [le('y30'), V(-6, 1.58, -18.2), V(-5.3, 1.45, -21)],
  [E.static2, V(-6, 1.58, -18.2), V(-5.3, 1.45, -21)], [le('r11'), V(-6, 1.58, -18.2), V(4, 1.6, -26)],
  [E.lamps_start + 1, V(-1.5, 1.58, -21.6), V(-1.5, 2.6, -6)], [le('r12'), V(2.5, 1.58, -22), V(6, 1.4, -26)],
  [E.backroom + 2.2, V(6, 1.58, -26.6), V(7.4, 1.2, -31.4)], [E.radio_pick + 1.2, V(7, 1.58, -28.4), V(7.6, .05, -29.6)], [ls('d03'), V(7, 1.58, -28.6), V(7.4, .8, -29.8)],
  [le('y18'), V(7, 1.58, -28.6), V(6.6, 1.45, -28.2)], [E.last_lamp + .5, V(7, 1.58, -28.6), V(6, 1.5, -24)], [ls('y19'), V(7, 1.58, -28.6), V(6, 1.5, -24)],
  [E.into_freezer + 1.4, V(8.6, 1.58, -33.2), V(7.3, 1.2, -31.4)], [E.freezer_silence + 6, V(8.6, 1.58, -33.2), V(7.3, 1.2, -31.4)],
  [E.exhale, V(9.4, .95, -33.0), V(7.1, .85, -35.2)], [le('y22'), V(9.4, .95, -33.0), V(7.1, .85, -35.2)], [ls('r21'), V(9.4, .95, -33.0), V(7.1, .9, -35.2)],
  [le('y29') + .3, V(9.4, .95, -33.0), V(7.1, .9, -35.2)], [E.call, V(9.4, .95, -33.0), V(9.5, .2, -32.3)], [E.call_fail + 1.5, V(9.4, .95, -33.0), V(9.5, .2, -32.3)],
  [E.back_front - .01, V(9.4, .95, -33.0), V(9.5, .2, -32.3)], [E.back_front, V(.8, 1.58, -3.0), V(0, 1.4, 0)],              // склейка
  [E.knock1, V(.8, 1.58, -2.3), V(.3, 1.4, 0)], [le('d04'), V(.8, 1.58, -2.3), V(.3, 1.4, 0)], [E.radio_echo + .3, V(.8, 1.58, -2.3), V(.4, .9, -1.8)],
  [le('d05') + .2, V(.8, 1.58, -2.3), V(2.6, 1.45, -2.9)], [E.melt + 1.5, V(.8, 1.58, -1.8), V(.3, 1.6, 0)], [ls('y24'), V(.8, 1.58, -1.8), V(2.6, 1.45, -2.9)],
  [ls('r19'), V(.8, 1.58, -1.8), V(.3, 1.5, 0)], [ls('y25'), V(.8, 1.58, -1.8), V(2.6, 1.45, -2.9)], [E.knock2, V(.8, 1.58, -1.8), V(.3, 1.5, 0)], [DUR, V(.8, 1.58, -1.8), V(.3, 1.5, 0)],
];
function camAt(t) {
  let i = 0; while (i < KEYS.length - 2 && KEYS[i + 1][0] <= t) i++;
  const [t0, p0, l0] = KEYS[i], [t1, p1, l1] = KEYS[i + 1], k = span(t, t0, t1);
  return [p0.clone().lerp(p1, k), l0.clone().lerp(l1, k), p0.distanceTo(p1) / Math.max(.1, t1 - t0)];
}
// Рэй: ключи [t, x, z, вид, поза L, поза R, выражение]
const RK = [
  [0, -7, -9, 'front', 'down', 'down', 'calm'], [E.store, -6, -5, 'front', 'down', 'down', 'calm'], [ls('y01') + 2.5, -2.6, -2.2, 'front', 'down', 'hips', 'calm'],
  [E.ray_window, -2.6, -2.2, 'front', 'down', 'hips', 'calm'], [E.ray_window + 1.6, -1.6, -.9, 'back', 'down', 'down', 'suspicious'],
  [E.doors_grind + .6, -.9, -.8, 'front', 'down', 'down', 'suspicious'], [E.ray_grab, -.5, -.55, 'back', 'down', 'point', 'determined'], [E.glove_tear + .8, -1.3, -.9, 'front', 'down', 'face', 'scared'],
  [le('y11'), -1.6, -.8, 'front', 'hips', 'down', 'suspicious'], [E.go_dock + 2.4, -5.6, -15.5, 'back', 'down', 'down', 'suspicious'], [E.gate_open, -5.4, -22.8, 'back', 'down', 'up', 'determined'],
  [E.gate_slam + .6, -5.3, -21.6, 'front', 'face', 'face', 'scared'], [le('y13'), -5.3, -21.4, 'front', 'down', 'down', 'determined'], [E.chase, -5.3, -21.2, 'front', 'down', 'phone', 'suspicious'],
  [E.walk_back + .8, -3.2, -23.1, 'back', 'down', 'down', 'determined'], [E.lamps_start + 1.2, 2.2, -23.0, 'back', 'down', 'down', 'determined'], [E.backroom + 2, 5.6, -26.8, 'back', 'down', 'down', 'suspicious'], [le('r12'), 5.8, -27.2, 'front', 'down', 'down', 'determined'],
  [E.into_freezer + 1.2, 6.9, -33.9, 'front', 'down', 'down', 'scared'], [E.exhale - .01, 6.9, -33.9, 'front', 'down', 'down', 'scared'], [E.exhale, 7.1, -35.2, 'sit', 'down', 'hips', 'calm'],
  [E.back_front - .01, 7.1, -35.2, 'sit', 'down', 'hips', 'calm'], [E.back_front, 2.7, -2.9, 'front', 'down', 'down', 'suspicious'], [DUR, 2.7, -2.9, 'front', 'down', 'down', 'determined'],
];
function rayAt(t) { let i = 0; while (i < RK.length - 2 && RK[i + 1][0] <= t) i++; const a = RK[i], b = RK[i + 1], k = span(t, a[0], b[0]); const p = k < .5 ? a : b;
  return { x: a[1] + (b[1] - a[1]) * k, z: a[2] + (b[2] - a[2]) * k, view: p[3], al: p[4], ar: p[5], ex: p[6], moving: Math.hypot(b[1] - a[1], b[2] - a[2]) > .3 && k > 0 && k < 1 }; }

// ---------- пост ----------
const fin = new ShaderPass({ uniforms: { tDiffuse: { value: null }, uT: { value: 0 }, uCold: { value: 0 } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
  fragmentShader: `uniform sampler2D tDiffuse; uniform float uT, uCold; varying vec2 vUv; float h(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
    void main(){ vec3 c=texture2D(tDiffuse,vUv).rgb; vec2 q=vUv-.5; c*=mix(.5,1.,1.-dot(q,q)*1.5); c=mix(c, c*vec3(.86,.94,1.12), uCold); c+=(h(gl_FragCoord.xy+uT)-.5)*.04; gl_FragColor=vec4(c,1.); }` });
const rt = new THREE.WebGLRenderTarget(W, H, { samples: 4, type: THREE.HalfFloatType });
const comp = new EffectComposer(renderer, rt); comp.setSize(W, H); comp.addPass(new RenderPass(scene, cam));
comp.addPass(new UnrealBloomPass(new THREE.Vector2(W, H), .35, .4, .96)); comp.addPass(new OutputPass()); comp.addPass(fin);

// ---------- кадр ----------
function frame(f) {
  const t = f / FPS;
  // камера
  const [p, l, speed] = camAt(t); const walk = Math.min(1, speed / 1.2);
  const bob = .025 * walk * Math.sin(t * 9.5) + .006 * nz(t, .3, 1), sway = .01 * walk * Math.sin(t * 4.75) + .005 * nz(t, .23, 4);
  const shake = (t > E.gate_slam && t < E.gate_slam + .5) || (t > E.knock1 && t < E.knock1 + .4) ? .012 * nz(t, 11, 2) : 0;
  cam.position.set(p.x + sway, p.y + bob, p.z); cam.lookAt(l.x, l.y + bob * .3 + shake, l.z);
  // свет зала: лампы гаснут от фасада к задней стене
  const nL = LAMPS.length, offAt = i => E.lamps_start + (E.last_lamp - E.lamps_start) * i / (nL - 1);
  let onCount = 0; LAMPS.forEach((L, i) => { const on = t < offAt(i) || t >= E.back_front + 999; L.m.material = on ? lampOn : lampOff; if (on) onCount++; });
  for (const r of roomL) { const near = LAMPS.filter(L => Math.abs(L.z - r.z) < 4 && t < offAt(LAMPS.indexOf(L))).length; r.p.intensity = 4.5 * Math.min(1, near / 4); }
  const dark = 1 - onCount / nL; hemi.intensity = .12 + .45 * (1 - dark);
  const torchOn = t >= E.lamps_start - .3 && !(t >= E.exhale && t < E.back_front); torch.intensity = torchOn ? (t >= E.into_freezer && t < E.back_front ? 4 : 13) : 0;
  fLight.intensity = t >= E.into_freezer - 2 && t < E.back_front ? 7 : 0;
  scene.background.set(t < E.lamps_start ? '#0b1022' : '#05070f');
  // ворота: щель на ладонь
  const gOpen = (span(t, E.gate_open, E.gate_open + .35) - span(t, E.gate_slam - .15, E.gate_slam)) * .35; gate.position.y = 1.6 + gOpen;
  puffs.forEach(({ s, k }) => { const age = t - E.gate_open - k * .8; const on = age > 0 && age < 3.5; s.material.opacity = on ? .55 * (1 - age / 3.5) : 0; s.position.set(-6 + (k - .5) * 3 + Math.sin(k * 30) * .3, .15 + age * .25, -23.6 + age * 1.6); s.scale.setScalar(.6 + age * .7); });
  trail.material.opacity = span(t, E.gate_open + .2, E.gate_slam + .5) * (1 - span(t, E.silence4 + 2, E.chase));
  trail.scale.y = .2 + .8 * span(t, E.gate_open, E.gate_slam + .6); trail.position.z = -23.8 + 4 * trail.scale.y;
  // иней на витрине
  const frost = t < E.ray_window ? 0 : t < E.back_front ? .15 + .65 * span(t, E.ray_window, E.frost_covers + 3) : 1;
  drawFrost(frost, t > E.melt ? span(t, E.melt, E.melt + 2.5) : 0);
  // снег за окном
  const sp = snowGeo.attributes.position; for (let i = 0; i < SN; i++) { sp.array[i * 3 + 1] = ((snBase[i * 3 + 1] - t * (.6 + (i % 7) * .12)) % 8 + 8) % 8; sp.array[i * 3] = snBase[i * 3] + Math.sin(t * .7 + i) * .3; } sp.needsUpdate = true;
  // двери дрожат
  const grind = t > E.doors_grind && t < E.ray_grab ? .015 * Math.sin(t * 60) : 0; doorL.position.x = -.76 + grind; doorR.position.x = .76 - grind;
  // человек на парковке
  put(man, -1.6, 7.6); face(man, cam.position); manFrost.material.opacity = .85 * span(t, ls('y07'), E.frost_covers + 2.5); man.m.visible = t < E.back_front;
  // силуэт Ди за стеклом
  deeSil.m.visible = t >= E.silhouette; put(deeSil, .3, .7); face(deeSil, cam.position);
  // Рэй
  const r = rayAt(t); const talk = Math.round((LIPS.RAY?.[f] || 0) * 6) / 6, sit = r.view === 'sit';
  put(ray, r.x, r.z, sit ? -.45 : (r.moving ? .02 * Math.abs(Math.sin(t * 9)) : 0)); face(ray, cam.position);
  const blink = Math.max(0, 1 - Math.abs(((t + .7) % 4.1) - 2) / .07);
  ray.set([r.view, r.al, r.ar, r.ex, talk, blink.toFixed(1)].join(), r.ex, { view: r.view === 'back' ? 'back' : undefined, armL: r.al, armR: r.ar, talk, blink: +blink.toFixed(1), phone: r.ar === 'phone' });
  ray.m.visible = !(t >= E.exhale - 4 && t < E.exhale && false);
  // телефон в руке
  const phoneModes = [[0, E.phone_on, 'temp', 0], [E.phone_on, ls('a01'), 'temp', 1], [ls('a01'), E.logo, 'tempA', 1], [E.mom_text, E.typing + 2.8, 'msg', 1], [ls('r06') - .2, E.no_service + .2, 'dial', 1], [E.no_service + .2, le('r07') + .5, 'nosvc', 1],
    [E.alert2, E.alert2_fail, 'alert', 1], [E.alert2_fail, le('y11') - .4, 'fail', 1], [E.phone_check - .2, le('r24') + .6, 'battery', 1], [E.call - .3, E.call_fail, 'call', 1], [E.call_fail, E.back_front - .5, 'callfail', 1]];
  let pm = null; for (const [a, b, m] of phoneModes) if (t >= a && t < b) pm = m;
  const up = pm ? 1 : 0;
  const temps = [-4, -12, -19, -27, -33, -41], tk = temps[Math.min(5, Math.max(0, Math.floor((t - E.temp_drop) / (ls('a01') - E.temp_drop) * 6)))];
  if (pm === 'temp' || pm === 'tempA') drawPhone('temp', t, { k: t < E.temp_drop ? -4 : tk, alert: pm === 'tempA', bars: 1 });
  else if (pm === 'msg') drawPhone('msg', t, { k: Math.max(0, Math.floor((t - E.typing) * 11)) });
  else if (pm === 'alert') drawPhone('alert', t, { k: 1 + Math.floor((t - E.alert2) / 1.5), bars: 0 });
  else if (pm) drawPhone(pm, t, { k: pm === 'call' ? Math.floor(t - E.call) : '', bars: pm === 'call' ? 1 : 0, bat: pm === 'battery' ? 31 : 34 });
  else drawPhone('torch', t, { bars: 0 });
  const showPhone = up || torchOn;
  phone.visible = showPhone && !(t >= E.logo && t < E.logo_end) && t < E.end_black;
  phone.position.set(up ? .03 : .17, up ? -.13 : -.24, -.42); phone.rotation.set(up ? -.15 : 0, 0, up ? .02 : -.12);
  // рация Ди в левой руке
  radio.visible = (t >= E.radio_pick + 1.2 && t < E.into_freezer + .5) || (t >= E.knock1 && t < E.end_black);
  radio.position.set(t >= E.radio_echo && t < le('d05') + .5 ? -.08 : -.19, t >= E.radio_echo && t < le('d05') + .5 ? -.14 : -.23, -.42);
  // пост, оверлей
  fin.uniforms.uT.value = f; fin.uniforms.uCold.value = .25 + .5 * frost;
  drawOverlay(t);
  comp.render();
}
window.FPS = FPS; window.FRAMES = Math.round(DUR * FPS); window.CUES = [E.logo, E.logo_end, E.back_front, E.end_black];
window.draw = frame;
if (!location.search.includes('render')) frame(Number(new URLSearchParams(location.search).get('f') || 900));
