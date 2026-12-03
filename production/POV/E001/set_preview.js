// Страница проверки декорации E001 (set_store.js): 6 ракурсов × 2 режима света (горит / погас + фонарик).
import * as THREE from 'three';
import { buildStore } from './set_store.js';
const W = 1920, H = 1080;
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setSize(W, H); renderer.setPixelRatio(1); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = .95;
document.body.style.margin = 0; document.body.appendChild(renderer.domElement);
const scene = new THREE.Scene(); scene.background = new THREE.Color('#0b1022');
const cam = new THREE.PerspectiveCamera(60, W / H, .03, 140); scene.add(cam);
const torch = new THREE.SpotLight(0xfff0d2, 0, 24, .42, .7, 2); torch.castShadow = true; torch.shadow.mapSize.set(1024, 1024);
torch.position.set(.25, -.3, -.1); cam.add(torch); const tgt = new THREE.Object3D(); tgt.position.set(0, -.15, -5); cam.add(tgt); torch.target = tgt;
const S = buildStore(scene, renderer);
const VIEWS = [
  ['фасад от кассы', [1.6, 1.58, -4.3], [.3, 1.45, 6]],
  ['ряд у ворот', [-7.0, 1.6, -11], [-6, 1.0, -24]],
  ['подсобка', [6, 1.6, -24.6], [8.5, 1.0, -32]],
  ['морозилка', [8.0, 1.5, -32.1], [9.6, .6, -36]],
  ['парковка', [-1.0, 1.6, -1.8], [-2, 1.3, 10]],
  ['зал с середины', [10.2, 2.3, -21.5], [-8, 1.0, -7]],
];
const bad = S.fitLog.filter(r => !r.ok); if (bad.length) console.warn('текст не влез:', bad);
window.FIT = S.fitLog; window.FIT_BAD = bad.length;
window.draw = (f) => {
  const v = VIEWS[f % VIEWS.length], dark = f >= VIEWS.length, t = 3 + f * .7;
  cam.position.set(...v[1]); cam.lookAt(...v[2]);
  S.lamps.forEach(L => L.setOn(!dark));
  S.setLights({ hall: dark ? 0 : 1, fridges: dark ? 0 : 1, freezer: 1, outside: 1 });
  torch.intensity = dark ? 12 : 0;
  S.setGate(dark && v[0] === 'ряд у ворот' ? 1 : 0); S.setFreezerDoor(v[0] === 'подсобка' ? (dark ? 1 : .3) : 1);
  S.setFrost(dark ? .65 : .12, dark ? .6 : 0); S.setDoorsGrind(dark ? 1 : 0);
  S.update(t); renderer.render(scene, cam);
};
window.FRAMES = VIEWS.length * 2; window.FPS = 30;
