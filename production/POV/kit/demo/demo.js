// POV kit / demo — дымовой тест набора: Рэй идёт по магазину в обход касс, останавливается у витрины, поворачивается, говорит
// в рацию; камера — глаза Рори за кассой. ?bad=1 — нарочно плохой маршрут (сквозь кассу), QA обязан его поймать.
import * as THREE from 'three';
import { ray } from 'engine';
import { buildStore } from '../../E001/set_store.js';
import { PovActor, radioProp } from '../actor.js';
import { runQA } from '../qa.js';
import { FIT_LOG, subtitle } from '../hud.js';

const W = 1920, H = 1080, FPS = 30, DUR = 14, BAD = location.search.includes('bad') || window.__BAD;
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); renderer.setSize(W, H); renderer.setPixelRatio(1);
renderer.shadowMap.enabled = true; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = .95; document.body.style.margin = 0; document.body.appendChild(renderer.domElement);
const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(60, W / H, .03, 120); scene.add(cam);
const S = buildStore(scene, renderer); S.setLights({ hall: 1, fridges: 1, freezer: 1, outside: 1 });
const R = new PovActor(scene, ray(), { name: 'RAY', seed: 3 });
const good = [[-4.25, -6.2], [-4.25, -2.0], [-2.2, -1.6]], bad = [[-4.2, -6.2], [-2.5, -3.4], [-2.2, -1.5]];   // хороший — проходом между кассами
R.track([{ t0: 0, t1: 1.5, stand: [-4.2, -6.2], look: 'camera' }, { t0: 1.5, t1: 6.5, walk: BAD ? bad : good }, { t0: 6.5, t1: 9, stand: [-2.2, -1.6], look: [-2.2, 6] }, { t0: 9, t1: DUR, stand: [-2.2, -1.6], look: 'camera' }]);
R.say([{ start: 10, end: 12.5 }]); R.emote([[0, { mouth: 'flat' }], [9, { brows: [10, .3], mouth: 'flat' }]]);
R.arms([[9.6, 13.2, { R: [168, -790 + 86], prop: radioProp }]]);
const camAt = t => ({ x: 1.6, y: 1.58, z: -4.3 });
const hud = document.createElement('canvas'); hud.width = W; hud.height = H; const hg = hud.getContext('2d'), hudT = new THREE.CanvasTexture(hud); hudT.colorSpace = THREE.SRGBColorSpace;
const fh = 2 * Math.tan(THREE.MathUtils.degToRad(30)) * .5, ov = new THREE.Mesh(new THREE.PlaneGeometry(fh * W / H, fh), new THREE.MeshBasicMaterial({ map: hudT, transparent: true, depthTest: false, toneMapped: false })); ov.position.z = -.5; ov.renderOrder = 30; cam.add(ov);
function frame(f) { const t = f / FPS, c = camAt(t), p = R.pos(t); cam.position.set(c.x, c.y, c.z); cam.lookAt(p.x * .8, 1.3, p.z * .6 - 1); S.update(t); R.update(t, cam);
  hg.clearRect(0, 0, W, H); if (t >= 10 && t < 12.8) subtitle(hg, W, H, { name: 'RAY', color: '#8fc3ff', text: 'Dee, come up front. Something is wrong with the parking lot lights.' }); hudT.needsUpdate = true;
  renderer.render(scene, cam); }
window.OBST = S.obstacles; window.PTS = S.points; window.FPS = FPS; window.FRAMES = DUR * FPS; window.draw = frame;
window.QA = () => { for (let f = 300; f < 310; f++) frame(f); return runQA({ dur: DUR, obstacles: S.obstacles, camAt, actors: [R], texts: FIT_LOG }); };
if (!location.search.includes('render')) frame(120);
