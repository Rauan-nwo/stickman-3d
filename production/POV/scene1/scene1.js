// Пробная сцена POV «Две Айви» (20 с). Камера = глаза Рори. 2D-герои (toon2dlib) на 3D-коридоре.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { setCtx, figure, CAST, solid, ell, limb, line, INK } from './toon2dlib.js';
import LIPS from './lips.json';

const W = 1920, H = 1080, FPS = 30, DUR = 20;
export const T = { click: .5, line1: 2.8, whisper: 7.6, panL: [7.9, 8.6], panR: [10.8, 11.4], line2: 11.6, flick: 13.9, dark: 14.1, on: 15.0, black: 15.9, card: 16.3 };
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setSize(W, H); renderer.setPixelRatio(1); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.1;
document.body.style.margin = 0; document.body.appendChild(renderer.domElement);

const ease = x => x < 0 ? 0 : x > 1 ? 1 : x * x * (3 - 2 * x);
const span = (t, a, b) => ease((t - a) / (b - a));
let seed = 1; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const nz = (t, f, s) => Math.sin(t * f * 6.283 + s) * .6 + Math.sin(t * f * 2.31 * 6.283 + s * 2.7) * .4;

// ---------- материалы «плоская заливка + контур» ----------
const grad = (() => { const t = new THREE.DataTexture(new Uint8Array([120, 255]), 2, 1, THREE.RedFormat); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t; })();
const paper = (() => { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, 256, 256); seed = 5;
  for (let i = 0; i < 4000; i++) { const v = 215 + rnd() * 40; g.fillStyle = `rgba(${v},${v},${v},.5)`; g.fillRect(rnd() * 256, rnd() * 256, 1 + rnd() * 3, 1 + rnd() * 3); }
  for (let i = 0; i < 40; i++) { g.strokeStyle = 'rgba(0,0,0,.05)'; g.lineWidth = 6 + rnd() * 10; g.beginPath(); const y = rnd() * 256; g.moveTo(0, y); g.bezierCurveTo(80, y + rnd() * 20, 170, y - rnd() * 20, 256, y); g.stroke(); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; return t; })();
const M = (c, map) => new THREE.MeshToonMaterial({ color: new THREE.Color(c), gradientMap: grad, map: map || paper });
const inkLine = new THREE.LineBasicMaterial({ color: 0x1e1519 });
const scene = new THREE.Scene(); scene.background = new THREE.Color('#05060c'); scene.fog = new THREE.FogExp2(0x070915, .055);
function box(w, h, d, mat, x, y, z, ry = 0, ink = true) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); m.rotation.y = ry; m.castShadow = m.receiveShadow = true; scene.add(m);
  if (ink) m.add(new THREE.LineSegments(new THREE.EdgesGeometry(m.geometry), inkLine)); return m;
}
const texRep = (fn, w, h, rep) => { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; if (rep) t.repeat.set(...rep); t.anisotropy = 8; return t; };

// ---------- коридор ----------
const floorT = texRep((g) => { g.fillStyle = '#e8dfca'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#4f7f7a'; g.fillRect(0, 0, 128, 128); g.fillRect(128, 128, 128, 128); g.strokeStyle = 'rgba(30,20,25,.55)'; g.lineWidth = 3; g.strokeRect(0, 0, 128, 128); g.strokeRect(128, 128, 128, 128); }, 256, 256, [3, 20]);
const floor = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 36), M('#ffffff', floorT)); floor.rotation.x = -Math.PI / 2; floor.position.z = -14; floor.receiveShadow = true; scene.add(floor);
for (const sx of [-1, 1]) { box(.2, 1.3, 36, M('#5e8f8f'), sx * 2.3, .65, -14); box(.2, 1.9, 36, M('#e9dcbf'), sx * 2.3, 2.25, -14); box(.24, .08, 36, M('#2f3f57'), sx * 2.28, 1.3, -14); }
box(4.6, .2, 36, M('#cfc6b4'), 0, 3.2, -14);
const lockT = texRep((g) => { g.fillStyle = '#fff'; g.fillRect(0, 0, 128, 256); g.fillStyle = 'rgba(30,20,25,.6)'; for (let i = 0; i < 4; i++) { g.fillRect(36, 24 + i * 10, 56, 4); g.fillRect(36, 206 + i * 10, 56, 4); } g.fillRect(98, 118, 8, 26); g.strokeStyle = 'rgba(30,20,25,.9)'; g.lineWidth = 5; g.strokeRect(3, 3, 122, 250); }, 128, 256);
const lockA = M('#d9a83a', lockT), lockB = M('#c8574a', lockT);
for (const sx of [-1, 1]) for (let z = 1.5; z > -26; z -= .5) {
  if (sx < 0 && z < -3.2 && z > -4.4) continue;            // ниша, где прячется настоящая Айви
  box(.42, 1.9, .48, Math.floor(-z / 3) % 3 === 1 ? lockB : lockA, sx * 2.0, .95, z, 0);
}
const door = box(.05, 1.9, .5, M('#c99a34', lockT), -1.6, .95, -3.3, -1.0);   // распахнутая дверца шкафчика
box(4.6, 3.3, .2, M('#e3d6ba'), 0, 1.6, -28); box(1.8, 2.4, .1, M('#6f7d8c'), 0, 1.2, -27.85);
const exitT = texRep((g) => { g.fillStyle = '#1e9d55'; g.fillRect(0, 0, 128, 48); g.fillStyle = '#fff'; g.font = 'bold 34px Arial'; g.textAlign = 'center'; g.fillText('EXIT', 64, 37); }, 128, 48);
const exitS = new THREE.Mesh(new THREE.PlaneGeometry(.6, .22), new THREE.MeshBasicMaterial({ map: exitT, color: new THREE.Color(2, 2, 2), toneMapped: false })); exitS.position.set(0, 2.6, -27.8); scene.add(exitS);
for (let z = 1; z > -27; z -= 3.2) box(1.2, .05, .5, M('#8a8f96'), 0, 3.08, z);
const poster = texRep((g) => { g.fillStyle = '#3f6fa6'; g.fillRect(0, 0, 256, 360); g.fillStyle = '#fff'; g.font = 'bold 40px Arial'; g.textAlign = 'center'; ['COUNT', 'YOUR', 'FRIENDS'].forEach((t, i) => g.fillText(t, 128, 80 + i * 52)); g.strokeStyle = '#fff'; g.lineWidth = 6; g.strokeRect(14, 14, 228, 332); }, 256, 360);
const pst = new THREE.Mesh(new THREE.PlaneGeometry(.55, .78), M('#ffffff', poster)); pst.position.set(2.19, 2.15, -6.5); pst.rotation.y = -Math.PI / 2; scene.add(pst);

// ---------- свет ----------
const hemi = new THREE.HemisphereLight(0x3b4f8f, 0x0b0b14, .55); scene.add(hemi);
const exitL = new THREE.PointLight(0x40ff90, 6, 9, 2); exitL.position.set(0, 2.4, -27.3); scene.add(exitL);
const redL = new THREE.PointLight(0xff3a28, 2.5, 6, 2); redL.position.set(1.8, 2.7, -16); scene.add(redL);
const cam = new THREE.PerspectiveCamera(58, W / H, .03, 80); scene.add(cam);
const torch = new THREE.SpotLight(0xfff0d2, 0, 26, .38, .7, 2); torch.castShadow = true; torch.shadow.mapSize.set(2048, 2048); torch.shadow.bias = -.0004;
torch.position.set(.28, -.32, -.2); cam.add(torch); const tgt = new THREE.Object3D(); tgt.position.set(.05, -.1, -5); cam.add(tgt); torch.target = tgt;
const fill = new THREE.PointLight(0xfff0d2, 0, 3, 2); fill.position.set(.25, -.3, -.6); cam.add(fill);

// ---------- 2D-герои на плоскостях ----------
const CW = 700, CH = 1300, PPU = 760;           // пикселей холста на метр
function cardChar(draw) {
  const c = document.createElement('canvas'); c.width = CW; c.height = CH; const g = c.getContext('2d'); const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.MeshLambertMaterial({ map: tex, transparent: true, alphaTest: .4, side: THREE.DoubleSide });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(CW / PPU, CH / PPU), mat); m.castShadow = true; scene.add(m);
  m.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: tex, alphaTest: .4 });
  let last = '';
  return { m, set(key, ...a) { if (key === last) return; last = key; g.clearRect(0, 0, CW, CH); setCtx(g); draw(g, ...a); tex.needsUpdate = true; } };
}
const FY = CH - 30, S = 1.55 * PPU;              // рост ~1.55 м * h
const mimic = cardChar((g, ex, talk) => figure(CAST.ivy, CW / 2, FY, S, ex, { mimic: true, armL: 'down', armR: 'down', talk }));
const real = cardChar((g, talk, blink) => figure(CAST.ivy, CW / 2, FY, S, 'scared', { armL: 'face', armR: 'face', turn: .55, talk, blink }));
const placeChar = (ch, x, z, ry = 0) => { ch.m.position.set(x, CH / PPU / 2 - 30 / PPU, z); ch.m.rotation.y = ry; };
// глаза мимика светятся в луче (неправильная деталь)
const P0 = CAST.ivy, sH = S * P0.h, rH = sH * P0.head, eyeYpx = FY - sH + rH - rH * .02;
const eyeGlow = []; for (const sx of [-1, 1]) { const e = new THREE.Mesh(new THREE.CircleGeometry(rH * .035 / PPU, 16), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.6, 1.5, 1.1), toneMapped: false, transparent: true })); e.position.set(sx * rH * .29 / PPU, (CH - eyeYpx) / PPU - CH / PPU / 2, .004); mimic.m.add(e); eyeGlow.push(e); }

// рука Рори с телефоном — плоскость у камеры
const hc = document.createElement('canvas'); hc.width = 900; hc.height = 900; const hg = hc.getContext('2d'); setCtx(hg);
limb([[930, 1050], [800, 820], [640, 700]], 170, CAST.rory.top, 6);
solid(ell(600, 640, 120, 105, -.4), CAST.rory.skin, { size: 220, lw: 6 });
for (let i = 0; i < 3; i++) solid(() => hg.roundRect(655, 360 + i * 78, 70, 62, 30), CAST.rory.skin, { size: 90, lw: 5 });
solid(() => hg.roundRect(400, 220, 260, 440, 36), '#2b2e3b', { size: 300, lw: 7 });
hg.fillStyle = '#3d4256'; hg.beginPath(); hg.roundRect(422, 246, 216, 388, 22); hg.fill();
solid(() => { hg.moveTo(470, 700); hg.quadraticCurveTo(410, 560, 455, 470); hg.quadraticCurveTo(500, 450, 515, 480); hg.quadraticCurveTo(520, 600, 560, 700); }, CAST.rory.skin, { size: 160, lw: 6 });
const handT = new THREE.CanvasTexture(hc); handT.colorSpace = THREE.SRGBColorSpace;
const hand = new THREE.Mesh(new THREE.PlaneGeometry(.3, .3), new THREE.MeshBasicMaterial({ map: handT, transparent: true, alphaTest: .3, depthTest: false })); hand.renderOrder = 10; cam.add(hand);

// карточка выбора
const cc = document.createElement('canvas'); cc.width = W; cc.height = H; const cg = cc.getContext('2d');
const cardT = new THREE.CanvasTexture(cc); cardT.colorSpace = THREE.SRGBColorSpace;
const card = new THREE.Mesh(new THREE.PlaneGeometry(2 * Math.tan(THREE.MathUtils.degToRad(29)) * W / H * .5, 2 * Math.tan(THREE.MathUtils.degToRad(29)) * .5), new THREE.MeshBasicMaterial({ map: cardT, transparent: true, depthTest: false, toneMapped: false }));
card.position.z = -.5; card.renderOrder = 20; cam.add(card);
function drawCard(a) {
  cg.clearRect(0, 0, W, H); cg.fillStyle = `rgba(4,4,10,${a})`; cg.fillRect(0, 0, W, H); if (a < .99) return;
  cg.textAlign = 'center'; cg.fillStyle = '#e9e2d0'; cg.font = 'bold 54px "Segoe UI", Arial'; cg.fillText('WHICH ONE IS THE REAL IVY?', W / 2, 420);
  cg.font = 'bold 46px "Segoe UI", Arial';
  cg.fillStyle = '#e8b54a'; cg.fillText('A  —  the one in the hall', W / 2, 560);
  cg.fillStyle = '#7fc3d8'; cg.fillText('B  —  the one in the locker', W / 2, 650);
  cg.fillStyle = '#8a8296'; cg.font = '32px "Segoe UI", Arial'; cg.fillText('vote in the comments · the next episode follows your choice', W / 2, 790);
}

// ---------- пост: виньетка + зерно + контраст ----------
const fin = new ShaderPass({ uniforms: { tDiffuse: { value: null }, uT: { value: 0 }, uDark: { value: 0 } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
  fragmentShader: `uniform sampler2D tDiffuse; uniform float uT, uDark; varying vec2 vUv; float h(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
    void main(){ vec3 c=texture2D(tDiffuse,vUv).rgb; vec2 q=vUv-.5; c*=mix(.45,1.,1.-dot(q,q)*1.6); c+=(h(gl_FragCoord.xy+uT)-.5)*.05; c*=1.-uDark; gl_FragColor=vec4(c,1.); }` });
const rt = new THREE.WebGLRenderTarget(W, H, { samples: 4, type: THREE.HalfFloatType });
const comp = new EffectComposer(renderer, rt); comp.setSize(W, H); comp.addPass(new RenderPass(scene, cam));
comp.addPass(new UnrealBloomPass(new THREE.Vector2(W, H), .45, .4, .92)); comp.addPass(new OutputPass()); comp.addPass(fin);

// ---------- кадр ----------
function frame(f) {
  const t = f / FPS;
  // фонарь: щелчок, мерцание, темнота
  let on = t >= T.click ? 1 : 0;
  if (t >= T.flick && t < T.on) on = (t < T.flick + .06 || (t > T.flick + .12 && t < T.dark)) ? 0 : (t < T.dark ? 1 : 0);
  if (t >= T.dark && t < T.on) on = 0;
  torch.intensity = on * (t > T.on ? 24 : 42); fill.intensity = on * 1.2;
  // камера: глаза Рори; шаг-покачивание, обзор
  const yaw0 = -.32 * (1 - span(t, .6, 2.4));
  const yaw = yaw0 + .36 * (span(t, ...T.panL) - span(t, ...T.panR)) - (t > T.on ? .02 : 0);
  const bob = .012 * nz(t, .35, 1), sway = .008 * nz(t, .27, 4);
  const shake = t > T.on && t < T.black ? .02 * nz(t, 9, 2) : 0;
  const push = t > T.on ? -.25 * span(t, T.on, T.black) : 0;
  cam.position.set(.3 + sway, 1.48 + bob, 2.2 + push - .25 * span(t, 2.5, 7.0));
  cam.rotation.set(-.03 + bob * .5 + shake, yaw + shake * .5, sway * .6, 'YXZ');
  hand.position.set(.2 + .01 * nz(t, .4, 3), -.21 + .008 * nz(t, .5, 7) - (t > T.on ? .04 : 0), -.42); hand.rotation.set(0, 0, -.08);
  // мимик подходит ближе, пока мы смотрим влево
  const mz = t < T.panR[0] ? -6.2 : t < T.on ? -4.6 : .45;
  placeChar(mimic, .15, mz, 0); const mt = Math.round((LIPS.mimic[f] || 0) * 6) / 6; mimic.set('m' + mt, 'calm', mt);   // мимик не моргает и не дышит
  for (const e of eyeGlow) e.material.opacity = t > T.on ? .12 : on && t > T.line2 ? .9 : on ? .3 : .9;
  placeChar(real, -2.25 + .95 * span(t, T.whisper - .1, T.whisper + .6), -4.05, .4);
  const rt_ = Math.round((LIPS.real[f] || 0) * 6) / 6, bl = Math.max(0, ...[9.1, 10.25, 12.7, 13.5].map(b => 1 - Math.abs(t - b) / .07));
  real.set('r' + rt_ + '_' + bl.toFixed(1), rt_, +bl.toFixed(1)); real.m.scale.set(1, 1 + .012 * Math.sin(t * 7), 1);
  door.rotation.y = -1.0 - .12 * span(t, T.whisper, T.whisper + .5);
  fin.uniforms.uT.value = f; fin.uniforms.uDark.value = t < .45 ? 1 - t / .45 * .2 : 0;
  drawCard(t < T.black ? 0 : t < T.card ? 1 : 1); cardT.needsUpdate = true; card.visible = t >= T.black;
  comp.render();
}
window.FPS = FPS; window.FRAMES = DUR * FPS; window.CUES = [T.black];
window.draw = frame;
if (!location.search.includes('render')) frame(Number(new URLSearchParams(location.search).get('f') || 120));
