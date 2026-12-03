// Проба стилей нового канала (POV-хоррор): 4 стиля × 2 кадра. draw(f): f = style*2 + shot.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { BokehPass } from 'three/addons/postprocessing/BokehPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const W = 1600, H = 900;
const STYLES = ['softtoy', 'inktoon', 'clay', 'graphic'];
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setSize(W, H); renderer.setPixelRatio(1);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
document.body.style.margin = 0; document.body.appendChild(renderer.domElement);
const pmrem = new THREE.PMREMGenerator(renderer);
const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

// ---------- детерминированный шум и холсты ----------
let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const canvasTex = (w, h, fn, rep) => {
  const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); } return t;
};
const noiseTex = (() => { seed = 11; return canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = '#808080'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 2600; i++) { const v = 100 + rnd() * 60; g.fillStyle = `rgba(${v},${v},${v},.35)`; g.beginPath(); g.arc(rnd() * w, rnd() * h, 1 + rnd() * 5, 0, 7); g.fill(); }
  for (let i = 0; i < 60; i++) { g.strokeStyle = 'rgba(60,60,60,.25)'; g.lineWidth = 1; g.beginPath(); const x = rnd() * w, y = rnd() * h; g.arc(x, y, 6 + rnd() * 10, rnd() * 6, rnd() * 6 + 2); g.stroke(); }
}, [3, 3]); })();

// ---------- материалы по стилю ----------
let STYLE = 'softtoy', NIGHT = false;
const toonGrad = (() => { const d = new Uint8Array([95, 255]); const t = new THREE.DataTexture(d, 2, 1, THREE.RedFormat); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t; })();
function M(color, o = {}) {
  const c = new THREE.Color(color);
  if (o.emissive) return new THREE.MeshBasicMaterial({ color: c, toneMapped: false });
  if (STYLE === 'inktoon' || STYLE === 'graphic') return new THREE.MeshToonMaterial({ color: c, gradientMap: toonGrad, map: o.map || null });
  if (STYLE === 'clay') return new THREE.MeshStandardMaterial({ color: c, roughness: .92, metalness: 0, bumpMap: noiseTex, bumpScale: o.flat ? .4 : 1.6, map: o.map || null, envMapIntensity: .35 });
  return new THREE.MeshPhysicalMaterial({ color: c, roughness: o.gloss ? .18 : .5, metalness: 0, sheen: o.cloth ? .8 : 0, sheenRoughness: .6, sheenColor: c.clone().offsetHSL(0, 0, .2), clearcoat: o.gloss ? 1 : 0, map: o.map || null, envMapIntensity: .6 });
}
const OUTLINE = () => STYLE === 'inktoon' || STYLE === 'graphic';
const inkMat = new THREE.MeshBasicMaterial({ color: 0x14101c, side: THREE.BackSide });
inkMat.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n vec3 nV = normalize(normalMatrix * normal); gl_Position.xy += nV.xy * 0.0045 * gl_Position.w;'); };
function mesh(geo, mat, parent, pos, scl, rot) {
  const m = new THREE.Mesh(geo, mat); m.castShadow = m.receiveShadow = true;
  if (pos) m.position.set(...pos); if (scl) m.scale.set(...scl); if (rot) m.rotation.set(...rot);
  parent.add(m);
  const tiny = (geo.parameters && geo.type !== 'SphereGeometry' && (geo.parameters.radius ?? 1) < .07) || (geo.type === 'SphereGeometry' && Math.max(...(scl || [1])) < .05);
  if (OUTLINE() && parent.userData.ink && !tiny) { const o = new THREE.Mesh(geo, inkMat); o.castShadow = false; m.add(o); }
  return m;
}
const SPH = new THREE.SphereGeometry(1, 48, 32), CAP = r => new THREE.CapsuleGeometry(r, 1, 8, 24);

// ---------- персонажи ----------
// kid: { skin, hair, hairStyle, top, pants, shoes, h (рост, ~1), glasses, beanie, backpack, face: 'calm'|'scared'|'smirk' }
function kid(p) {
  const g = new THREE.Group(); g.userData.ink = true; const s = p.h || 1;
  const body = new THREE.Group(); body.userData.ink = true; body.scale.setScalar(s); g.add(body);
  const skin = M(p.skin), top = M(p.top, { cloth: true }), pants = M(p.pants, { cloth: true }), shoe = M(p.shoes || '#2b2b33', { gloss: true });
  // ноги и обувь
  for (const sx of [-1, 1]) {
    mesh(CAP(.075), pants, body, [sx * .1, .3, 0], [1, .28, 1]);
    mesh(SPH, M(p.shoes || '#e04848'), body, [sx * .1, .075, .04], [.085, .06, .13]); mesh(SPH, M('#f4f2ee'), body, [sx * .1, .035, .045], [.092, .03, .145]);
  }
  // туловище-худи
  mesh(SPH, top, body, [0, .66, 0], [.24, .3, .19]);
  mesh(new THREE.TorusGeometry(.13, .055, 12, 24), top, body, [0, .9, -.05], [1, 1, 1], [Math.PI / 2.3, 0, 0]);   // капюшон
  mesh(SPH, pants, body, [0, .45, 0], [.21, .09, .17]);
  mesh(new THREE.BoxGeometry(.24, .09, .02), M(new THREE.Color(p.top).multiplyScalar(.82)), body, [0, .58, .185], [1, 1, 1], [-.25, 0, 0]);
  for (const sx of [-1, 1]) mesh(CAP(.008), M('#f4f2ee'), body, [sx * .045, .8, .17], [1, .09, 1], [-.3, 0, 0]);
  if (p.backpack) mesh(new THREE.BoxGeometry(.3, .34, .14, 2, 2, 2), M(p.backpack, { cloth: true }), body, [0, .7, -.2], [1, 1, 1], [.05, 0, 0]);
  // руки на шарнирах
  const arm = (sx, ang, fwd) => {
    const piv = new THREE.Group(); piv.userData.ink = true; piv.position.set(sx * .24, .84, 0); piv.rotation.set(-(fwd || 0), 0, sx * (ang ?? .18)); body.add(piv);
    mesh(CAP(.06), top, piv, [0, -.17, 0], [1, .24, 1]);
    mesh(SPH, skin, piv, [0, -.36, 0], [.058, .065, .058]);
    return piv;
  };
  const armL = arm(-1, p.armL, p.fwdL), armR = arm(1, p.armR, p.fwdR);
  // голова
  const head = new THREE.Group(); head.userData.ink = true; head.position.set(0, 1.2, 0); head.rotation.set(p.tilt || 0, p.turn || 0, p.roll || 0); body.add(head);
  const R = .31; mesh(SPH, skin, head, [0, 0, 0], [R, R * .96, R * .94]);
  for (const sx of [-1, 1]) mesh(SPH, skin, head, [sx * R * .98, -.02, 0], [.05, .07, .04]);
  mesh(SPH, skin, head, [0, -.05, R * .95], [.035, .028, .03]);   // нос
  const blush = new THREE.MeshBasicMaterial({ color: '#ff8a8a', transparent: true, opacity: .28, depthWrite: false });
  const onFace = (x, y, d = 1) => { const v = new THREE.Vector3(x, y, 1).normalize(); return [v.x * R * d, v.y * R * .96 * d, v.z * R * .94 * d]; };
  const face = p.face || 'calm', eyeW = M('#ffffff', { gloss: true }), eyeI = M(p.iris || '#2a1c14', { gloss: true });
  for (const sx of [-1, 1]) {
    const big = face === 'scared' ? 1.15 : 1;
    const e = new THREE.Group(); e.position.set(...onFace(sx * .36, .08, .93)); e.lookAt(new THREE.Vector3(e.position.x * 2.2, e.position.y * 1.4, e.position.z * 3)); head.add(e); e.userData.ink = false;
    mesh(SPH, eyeW, e, [0, 0, 0], [.085 * big, .1 * big, .05]);
    mesh(SPH, eyeI, e, [0, -.005, .035], [.05 * (face === 'scared' ? .8 : 1), .058 * (face === 'scared' ? .8 : 1), .025]);
    mesh(SPH, M('#ffffff', { emissive: true }), e, [.018, .025, .058], [.015, .015, .008]);
    const lid = mesh(new THREE.SphereGeometry(1, 32, 16, 0, Math.PI * 2, 0, face === 'scared' ? .55 : face === 'smirk' ? 1.1 : .72), skin, e, [0, 0, .004], [.092 * big, .106 * big, .062], [.25, 0, 0]);
    const ck = new THREE.Mesh(SPH, blush); ck.scale.set(.06, .035, .01); ck.position.set(...onFace(sx * .5, -.22, 1.01)); ck.lookAt(ck.position.clone().multiplyScalar(2)); head.add(ck);
    // брови
    const browY = face === 'scared' ? .27 : .22, browR = face === 'scared' ? sx * -.35 : face === 'smirk' ? sx * .25 : sx * .1;
    mesh(CAP(.014), M(p.hair), head, onFace(sx * .36, browY, 1.0), [1, .06, 1], [0, 0, Math.PI / 2 + browR]);
  }
  // рот
  const mouthC = M('#5a2430');
  if (face === 'scared') mesh(SPH, mouthC, head, onFace(0, -.38, .97), [.04, .055, .02]);
  else { const m = mesh(new THREE.TorusGeometry(.055, .012, 8, 20, Math.PI), mouthC, head, onFace(face === 'smirk' ? .06 : 0, -.36, .985), [1, 1, 1], [0, 0, Math.PI + (face === 'smirk' ? .25 : 0)]); }
  if (p.glasses) for (const sx of [-1, 1]) mesh(new THREE.TorusGeometry(.085, .012, 8, 28), M(p.glasses, { gloss: true }), head, onFace(sx * .36, .08, 1.06), [1, 1.1, 1], [-.1, sx * .3, 0]);
  if (p.freckles) for (let i = 0; i < 6; i++) mesh(SPH, M('#b07050'), head, onFace((i % 3 - 1) * .06 + (i < 3 ? -.42 : .42), -.12 - (i % 2) * .04, 1.0), [.009, .009, .004]);
  // причёски
  const hair = M(p.hair, { gloss: STYLE === 'softtoy' });
  const cap = (k, th) => mesh(new THREE.SphereGeometry(1, 48, 24, 0, Math.PI * 2, 0, th), hair, head, [0, .01, -.02], [R * k, R * k, R * k * .98], [-.85, 0, 0]);
  if (p.hairStyle === 'messy') { cap(1.07, 1.75); seed = 3; for (let i = 0; i < 9; i++) { const a = i / 9 * 5.4 - 2.7; mesh(new THREE.ConeGeometry(.07, .18, 10), hair, head, [Math.sin(a) * .22, .26 + rnd() * .04, Math.cos(a) * .2 - .02], [1, 1, 1], [Math.cos(a) * .9, 0, -Math.sin(a) * .9]); } }
  if (p.hairStyle === 'puff') { cap(1.05, 1.8); seed = 5; for (let i = 0; i < 16; i++) { const a = rnd() * 6.28, b = rnd() * 1.1; mesh(SPH, hair, head, [Math.sin(b) * Math.cos(a) * .3, Math.cos(b) * .3 + .04, Math.sin(b) * Math.sin(a) * .3 - .03], [.11, .11, .11]); } }
  if (p.hairStyle === 'bowl') { cap(1.11, 1.85); }
  if (p.hairStyle === 'buzz') { cap(1.025, 1.7); }
  if (p.hairStyle === 'braids') { cap(1.06, 1.8); for (const sx of [-1, 1]) for (let i = 0; i < 4; i++) mesh(SPH, hair, head, [sx * .27, -.12 - i * .1, -.08], [.06, .065, .06]); }
  if (p.beanie) { mesh(new THREE.SphereGeometry(1, 40, 20, 0, Math.PI * 2, 0, 1.35), M(p.beanie, { cloth: true }), head, [0, .08, -.01], [R * 1.12, R * 1.15, R * 1.1]);
    mesh(new THREE.TorusGeometry(R * 1.03, .045, 12, 40), M(p.beanie, { cloth: true }), head, [0, .16, -.01], [1, 1, 1], [Math.PI / 2 + .15, 0, 0]);
    mesh(SPH, M('#f3efe6', { cloth: true }), head, [0, .44, -.03], [.07, .07, .07]); }
  return { g, head, armL, armR };
}

const CAST = {
  max:  { skin: '#f2c7a5', hair: '#6b3e22', hairStyle: 'messy', top: '#e8703a', pants: '#3b4a6b', freckles: true },
  ivy:  { skin: '#8d5a3b', hair: '#1d1512', hairStyle: 'puff', top: '#7b5cc4', pants: '#2e2e3a', glasses: '#e3b23c', h: .97 },
  june: { skin: '#f5d6bd', hair: '#c2362e', hairStyle: 'braids', top: '#f2c230', pants: '#4b6a8c', beanie: '#d94a3d', h: .95 },
  theo: { skin: '#c99772', hair: '#121212', hairStyle: 'buzz', top: '#3f8f6a', pants: '#5b4636', backpack: '#2f5d8a', h: 1.12 },
  pip:  { skin: '#ffd9c2', hair: '#f0d27a', hairStyle: 'bowl', top: '#5aa7e0', pants: '#33507a', h: .86, iris: '#3a6ea8' },
};

// мимик: слишком высокий, тонкий, белые глаза без зрачков, слишком широкая улыбка
function mimic() {
  const g = new THREE.Group(); g.userData.ink = true;
  const dark = STYLE === 'clay' ? M('#15131a') : M('#0d0b12');
  mesh(CAP(.07), dark, g, [0, .75, 0], [1, .85, 1]);
  mesh(SPH, dark, g, [0, 1.6, 0], [.2, .42, .16]);
  for (const sx of [-1, 1]) { mesh(CAP(.04), dark, g, [sx * .12, .55, 0], [1, .9, 1]); mesh(CAP(.035), dark, g, [sx * .25, 1.25, .02], [1, 1.05, 1], [0, 0, sx * .12]); }
  mesh(SPH, dark, g, [0, 2.25, 0], [.26, .3, .24]);
  const glow = M('#f4f1e8', { emissive: true });
  for (const sx of [-1, 1]) mesh(SPH, glow, g, [sx * .095, 2.3, .2], [.06, .07, .03]);
  mesh(new THREE.TorusGeometry(.13, .016, 8, 32, Math.PI), glow, g, [0, 2.2, .215], [1, .6, 1], [0, 0, Math.PI]);
  g.scale.setScalar(1.05); return g;
}

// ---------- коридор ----------
function corridor(scene) {
  const set = new THREE.Group(); scene.add(set);
  const floorTex = canvasTex(256, 256, (g) => { g.fillStyle = '#e9e4d6'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#5c8f8c'; g.fillRect(0, 0, 128, 128); g.fillRect(128, 128, 128, 128); g.strokeStyle = 'rgba(0,0,0,.12)'; g.strokeRect(0, 0, 256, 256); }, [3, 18]);
  const floor = mesh(new THREE.PlaneGeometry(4.4, 34), M('#ffffff', { map: floorTex, gloss: STYLE === 'softtoy', flat: true }), set, [0, 0, -12], null, [-Math.PI / 2, 0, 0]);
  const wallLow = M(NIGHT ? '#3f6f7a' : '#4f8f9b', { flat: true }), wallHi = M('#efe6d2', { flat: true }), trim = M('#2f3f57');
  for (const sx of [-1, 1]) {
    mesh(new THREE.BoxGeometry(.2, 1.2, 34), wallLow, set, [sx * 2.2, .6, -12]);
    mesh(new THREE.BoxGeometry(.2, 1.9, 34), wallHi, set, [sx * 2.2, 2.15, -12]);
    mesh(new THREE.BoxGeometry(.24, .08, 34), trim, set, [sx * 2.18, 1.22, -12]);
  }
  mesh(new THREE.BoxGeometry(4.4, .2, 34), M('#d9d3c3', { flat: true }), set, [0, 3.1, -12]);
  // шкафчики
  const lockTex = canvasTex(128, 256, (g) => { g.fillStyle = '#fff'; g.fillRect(0, 0, 128, 256); g.fillStyle = 'rgba(0,0,0,.28)'; for (let i = 0; i < 5; i++) g.fillRect(34, 22 + i * 9, 60, 4); for (let i = 0; i < 5; i++) g.fillRect(34, 200 + i * 9, 60, 4); g.fillStyle = 'rgba(0,0,0,.5)'; g.fillRect(96, 120, 10, 26); g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 6; g.strokeRect(3, 3, 122, 250); });
  const lockMat = M(NIGHT ? '#c79a2e' : '#e8b53a', { map: lockTex, gloss: STYLE === 'softtoy' });
  const lockMat2 = M('#d85c4a', { map: lockTex, gloss: STYLE === 'softtoy' });
  seed = 21;
  for (const sx of [-1, 1]) for (let z = 1; z > -24; z -= .5) {
    if (Math.abs(z + 6) < 1.1 || Math.abs(z + 15) < 1.1) continue;
    const open = rnd() < .05;
    mesh(new THREE.BoxGeometry(.4, 1.85, .46), (Math.floor(-z / 4) % 3 === 1) ? lockMat2 : lockMat, set, [sx * 1.88, .95, z], null, [0, sx * -Math.PI / 2 + (open ? sx * .5 : 0), 0]);
  }
  // двери классов с окном и номером
  for (const [sx, z, n] of [[-1, -6, '14'], [1, -6, '15'], [-1, -15, '16'], [1, -15, '17']]) {
    mesh(new THREE.BoxGeometry(.1, 2.3, 1.2), M('#9b5d34'), set, [sx * 2.08, 1.15, z]);
    mesh(new THREE.BoxGeometry(.12, .7, .4), M(NIGHT ? '#1b2a3a' : '#bfe3ee', { gloss: true }), set, [sx * 2.06, 1.6, z + .25]);
    const sign = canvasTex(128, 64, g => { g.fillStyle = '#2f3f57'; g.fillRect(0, 0, 128, 64); g.fillStyle = '#fff'; g.font = 'bold 40px Arial'; g.textAlign = 'center'; g.fillText(n, 64, 48); });
    mesh(new THREE.PlaneGeometry(.4, .2), M('#ffffff', { map: sign }), set, [sx * 2.07, 2.55, z], null, [0, -sx * Math.PI / 2, 0]);
  }
  // плакаты
  const poster = (txt, col) => canvasTex(256, 360, g => { g.fillStyle = col; g.fillRect(0, 0, 256, 360); g.fillStyle = '#fff'; g.font = 'bold 34px Arial'; g.textAlign = 'center'; txt.split('|').forEach((t, i) => g.fillText(t, 128, 70 + i * 46)); g.fillStyle = 'rgba(255,255,255,.85)'; g.beginPath(); g.arc(128, 270, 48, 0, 7); g.fill(); g.fillStyle = col; g.beginPath(); g.arc(110, 260, 8, 0, 7); g.arc(146, 260, 8, 0, 7); g.fill(); });
  mesh(new THREE.PlaneGeometry(.55, .78), M('#ffffff', { map: poster('STAY|IN|LINE', '#3a6fb0') }), set, [-2.09, 2.1, -3.5], null, [0, Math.PI / 2, 0]);
  mesh(new THREE.PlaneGeometry(.55, .78), M('#ffffff', { map: poster('COUNT|YOUR|FRIENDS', '#c4473a') }), set, [2.09, 2.1, -10.5], null, [0, -Math.PI / 2, 0]);
  // торцевая стена с дверью и EXIT
  mesh(new THREE.BoxGeometry(4.4, 3.2, .2), wallHi, set, [0, 1.6, -28]);
  mesh(new THREE.BoxGeometry(1.8, 2.4, .1), M('#6c7a8c'), set, [0, 1.2, -27.85]);
  const exitT = canvasTex(128, 48, g => { g.fillStyle = '#1e9d55'; g.fillRect(0, 0, 128, 48); g.fillStyle = '#fff'; g.font = 'bold 34px Arial'; g.textAlign = 'center'; g.fillText('EXIT', 64, 37); });
  mesh(new THREE.PlaneGeometry(.6, .22), new THREE.MeshBasicMaterial({ map: exitT, toneMapped: false, color: new THREE.Color(1.6, 1.6, 1.6) }), set, [0, 2.6, -27.8]);
  // потолочные светильники
  const lamps = [];
  for (let z = 1; z > -26; z -= 3.2) lamps.push(mesh(new THREE.BoxGeometry(1.2, .05, .5), NIGHT ? M('#8a8f96') : M('#ffffff', { emissive: true }), set, [0, 3.0, z]));
  if (OUTLINE()) set.traverse(o => { if (o.isMesh && o.geometry.type === 'BoxGeometry') o.add(new THREE.LineSegments(new THREE.EdgesGeometry(o.geometry), new THREE.LineBasicMaterial({ color: 0x14101c }))); });
  return set;
}

// ---------- свет ----------
function lightDay(scene) {
  scene.background = new THREE.Color(STYLE === 'clay' ? '#d8cbb4' : '#cfe3ea');
  scene.add(new THREE.HemisphereLight(0xfff4e0, 0x6a7d8c, STYLE === 'softtoy' ? .9 : 1.4));
  const sun = new THREE.DirectionalLight(0xfff0dd, STYLE === 'clay' ? 2.2 : 2.6); sun.position.set(3, 6, 5); sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, far: 30 }); sun.shadow.bias = -.0004; sun.shadow.radius = 6; scene.add(sun);
  for (let z = 0; z > -24; z -= 6.4) { const p = new THREE.PointLight(0xfff6e8, 6, 9, 2); p.position.set(0, 2.8, z); scene.add(p); }
  const rim = new THREE.DirectionalLight(0xbfe0ff, 1.4); rim.position.set(-3, 3, -6); scene.add(rim);
  if (STYLE === 'softtoy') { scene.environment = envTex; scene.environmentIntensity = .45; }
}
function lightNight(scene, hero) {
  scene.background = new THREE.Color('#05070d');
  scene.fog = new THREE.FogExp2(0x070b16, .04);
  scene.add(new THREE.HemisphereLight(0x3a5a9a, 0x0a0a12, STYLE === 'softtoy' ? .45 : .9));
  const moon = new THREE.DirectionalLight(0x6f8fd8, .5); moon.position.set(-4, 5, 2); scene.add(moon);
  const exit = new THREE.PointLight(0x30ff80, 5, 7, 2); exit.position.set(0, 2.4, -27.2); scene.add(exit);
  const red = new THREE.PointLight(0xff3020, 3, 6, 2); red.position.set(1.6, 2.6, -18); scene.add(red);
  // фонарик телефона
  const torch = new THREE.SpotLight(0xfff2d8, 90, 30, .33, .55, 1.6); torch.castShadow = true; torch.shadow.mapSize.set(2048, 2048); torch.shadow.bias = -.0003;
  torch.position.set(.7, 1.0, .1); torch.target.position.set(-.3, 1.0, -10);
  const fill = new THREE.PointLight(0x7090ff, 3, 7, 2); fill.position.set(.4, 2.3, 4); scene.add(fill);
  const ivl = new THREE.PointLight(0xffd8a0, .9, 3, 2); ivl.position.set(-.6, 1.9, -1.2); scene.add(ivl); scene.add(torch, torch.target);
  if (STYLE === 'softtoy') { scene.environment = envTex; scene.environmentIntensity = .08; }
}

// ---------- пост ----------
const FinalShader = (mode) => ({
  uniforms: { tDiffuse: { value: null }, uTime: { value: 0 }, uMode: { value: mode } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
  fragmentShader: `uniform sampler2D tDiffuse; uniform float uMode; varying vec2 vUv;
    float h(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
    void main(){ vec3 c = texture2D(tDiffuse,vUv).rgb; vec2 q=vUv-.5; float vig=1.-dot(q,q)*1.25;
      if(uMode>2.5){ // graphic: ограниченная палитра + полутон в тенях
        float l=dot(c,vec3(.299,.587,.114)); vec3 sh=vec3(.09,.07,.18), mid=vec3(.95,.42,.28), hi=vec3(1.,.93,.78);
        vec3 g = l<.5 ? mix(sh,mid,smoothstep(.05,.5,l)) : mix(mid,hi,smoothstep(.5,.9,l));
        c = mix(c, g, .55); vec2 px=gl_FragCoord.xy/7.; float d=length(fract(px)-.5); float dot_=step(d, (1.-l)*.55);
        c = mix(c, c*.55, dot_*step(l,.45)); }
      if(uMode>1.5 && uMode<2.5){ c = pow(c, vec3(.95,1.,1.08)); c += (h(gl_FragCoord.xy)-.5)*.035; } // clay: тёплый + плёночное зерно
      if(uMode<.5){ c += (h(gl_FragCoord.xy)-.5)*.015; }
      c *= mix(.72,1.,vig); gl_FragColor=vec4(c,1.); }`,
});

function shot(style, n) {
  STYLE = style; NIGHT = n === 1; seed = 1;
  const scene = new THREE.Scene(); corridor(scene);
  const cam = new THREE.PerspectiveCamera(n === 0 ? 30 : 34, W / H, .05, 80);
  const place = (k, x, z, ry, extra = {}) => { const c = kid({ ...CAST[k], ...extra }); c.g.position.set(x, 0, z); c.g.rotation.y = ry; scene.add(c.g); return c; };
  if (n === 0) {
    lightDay(scene);
    place('theo', -1.5, -.5, .25, { face: 'calm', armL: .12, armR: .3 });
    place('ivy', -.75, .1, .12, { face: 'smirk', armR: 1.2, fwdR: .5, tilt: .05 });
    place('max', .05, .35, 0, { face: 'calm', armL: .5, armR: .25, turn: -.1 });
    place('june', .78, .05, -.15, { face: 'calm', armL: -.1, fwdL: 1.1, armR: .6, roll: .08 });
    place('pip', 1.45, -.3, -.3, { face: 'scared', armL: .9, armR: .9, fwdL: .6, fwdR: .6 });
    cam.position.set(.0, 1.1, 6.2); cam.lookAt(0, .8, 0);
  } else {
    const hero = place('max', .55, .9, Math.PI - .25, { face: 'scared', armR: -.1, fwdR: 1.35, armL: .25 });
    // телефон в руке
    const ph = new THREE.Group(); ph.position.set(.47, 1.0, .55); scene.add(ph);
    mesh(new THREE.BoxGeometry(.08, .15, .012), M('#1a1a22', { gloss: true }), ph);
    mesh(new THREE.SphereGeometry(.008, 12, 8), M('#ffffff', { emissive: true }), ph, [.02, .05, -.008]);
    lightNight(scene, hero);
    const iv = place('ivy', -1.35, -2.6, .55, { face: 'scared', armL: .2, armR: 1.4, fwdR: 1.2, turn: .4 });
    const m = mimic(); m.position.set(-.35, 0, -9.5); m.rotation.y = .1; scene.add(m);
    cam.position.set(1.2, 1.45, 3.4); cam.lookAt(-.4, 1.15, -9);
  }
  // композер
  const rt = new THREE.WebGLRenderTarget(W, H, { samples: 4, type: THREE.HalfFloatType });
  const comp = new EffectComposer(renderer, rt); comp.setSize(W, H);
  comp.addPass(new RenderPass(scene, cam));
  renderer.toneMappingExposure = NIGHT ? 1.15 : (STYLE === 'softtoy' ? .8 : .95);
  if (NIGHT) comp.addPass(new UnrealBloomPass(new THREE.Vector2(W, H), NIGHT ? .9 : .25, .6, NIGHT ? .55 : .9));
  if (STYLE === 'clay') comp.addPass(new BokehPass(scene, cam, { focus: n === 0 ? 5.2 : 1.6, aperture: n === 0 ? .004 : .002, maxblur: .008 }));
  comp.addPass(new OutputPass());
  comp.addPass(new ShaderPass(FinalShader(STYLES.indexOf(style))));
  comp.render();
}

window.FPS = 30; window.FRAMES = STYLES.length * 2;
window.draw = f => shot(STYLES[Math.floor(f / 2)], f % 2);
if (!location.search.includes('render')) window.draw(Number(new URLSearchParams(location.search).get('f') || 0));
