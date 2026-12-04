// Лист приёмки трёхмерной руки: f — номер вида. Позы × ракурсы; знаки сгиба задаются через ?sc=±1&ss=±1&st=±1 для подбора.
import * as THREE from 'three';
import { loadHand, POSES3, mixPose } from '../hand3d.js';
import LB from '../assets/hands/left.glb';
import RB from '../assets/hands/right.glb';
const W = 1920, H = 1080, renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); renderer.setSize(W, H); renderer.setPixelRatio(1); document.body.style.margin = 0; document.body.appendChild(renderer.domElement);
const scene = new THREE.Scene(); scene.background = new THREE.Color('#22304a');
scene.add(new THREE.HemisphereLight(0xffffff, 0x554a44, 1.1)); const dl = new THREE.DirectionalLight(0xffffff, 1.6); dl.position.set(-1, 2, 2); scene.add(dl);
const cam = new THREE.PerspectiveCamera(30, W / H, .01, 20);
const q = new URLSearchParams(location.search), sg = { curl: Number(q.get('sc') || 1), spread: Number(q.get('ss') || 1), thumb: Number(q.get('st') || 1), tk: Number(q.get('tk') || .75) };
const NAMES = Object.keys(POSES3); let hands = [];
window.READY = Promise.all([loadHand(LB, 'left'), loadHand(RB, 'right')]).then(([L, R]) => {
  for (const n of NAMES) for (const h of [L, R]) { /* клоны нельзя (скелет) — рисуем по одному виду за кадр */ }
  hands = [L, R]; scene.add(L.group); scene.add(R.group); L.sign = { ...sg }; R.sign = { ...sg };
  for (const h of [L, R]) for (const k of ['os', 'osL', 'fs', 'bs', 'oa', 'fa']) if (q.get(k)) h.th[k] = Number(q.get(k));
  window.INFO = { palmNL: L.palmN.toArray(), palmNR: R.palmN.toArray(), wrist: L.wrist.getWorldPosition(new THREE.Vector3()).toArray(), tip: L.bones['middle-finger-tip'].getWorldPosition(new THREE.Vector3()).toArray() }; });
// вид от первого лица: камера в нуле смотрит в −Z. Нечётные кадры — ладони к себе, чётные — тыльной стороной (руки «от нас»)
const V = (x, y, z) => new THREE.Vector3(x, y, z);
window.FPS = 30; window.FRAMES = 100 + 360;
const ease = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); }, lerpV = (a, b, k) => a.clone().lerp(b, k);
// движение (кадры от 100): ключи [t, поза, ладонью к себе 0/1, подъём рук]
const KEYS = [[0, 'relax', 0, 0], [1.2, 'open', 0, .05], [2.6, 'grip', 0, .03], [4.0, 'point', 0, .05], [5.4, 'open', 1, .04], [6.8, 'cup', 1, .02], [8.2, 'fist', 0, .0], [9.6, 'claw', 0, .06], [11, 'relax', 0, 0]];
function setHands(pose, k, lift, t) { const [L, R] = hands; L.pose(pose); R.pose(pose);
  cam.fov = 52; cam.updateProjectionMatrix(); cam.position.set(0, 0, 0); cam.up.set(0, 1, 0); cam.lookAt(0, 0, -1);
  const fwd = lerpV(V(0, .7, -.71), V(0, .82, -.57), k), palm = lerpV(V(0, -.5, -1), V(0, .45, 1), k); if (Math.abs(k - .5) < .49) palm.add(V(0, 0, 0)).add(V(1, 0, 0).multiplyScalar(Math.sin(k * Math.PI) * 1.2));   // поворот кисти через ребро
  const br = Math.sin(t * 1.6) * .004, pl = palm.clone(), pr = palm.clone(); pr.x *= -1;
  L.place(V(-.1, -.15 + lift + br, -.33), fwd.clone().add(V(.1, 0, 0)), pl); R.place(V(.1, -.15 + lift + br * .8, -.33), fwd.clone().add(V(-.1, 0, 0)), pr); }
window.draw = f => { if (!hands[0]) return;
  if (f < 100) { setHands(POSES3[NAMES[Math.floor(f / 2) % NAMES.length]], f % 2, 0, 0); }
  else { const t = (f - 100) / 30; let i = 0; while (i < KEYS.length - 2 && KEYS[i + 1][0] <= t) i++; const a = KEYS[i], b = KEYS[i + 1], k = ease((t - a[0]) / .5); setHands(mixPose(POSES3[a[1]], POSES3[b[1]], k), a[2] + (b[2] - a[2]) * k, a[3] + (b[3] - a[3]) * k, t); }
  renderer.render(scene, cam); };
window.NAMES = NAMES;
