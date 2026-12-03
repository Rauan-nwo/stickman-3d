// Страница проверки декорации E001 (set_store.js) под сценарий v3: каждый кадр — ракурс со своим состоянием декорации.
// Сборка: node build_set.mjs; кадры: node ../../../engine/tools/render.mjs out/set_preview.html out/set --stills 0,1,… --png
import * as THREE from 'three';
import { buildStore } from './set_store.js';
const W = 1920, H = 1080;
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setSize(W, H); renderer.setPixelRatio(1); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = .95;
document.body.style.margin = 0; document.body.appendChild(renderer.domElement);
const scene = new THREE.Scene(); scene.background = new THREE.Color('#0b1022');
const cam = new THREE.PerspectiveCamera(60, W / H, .03, 140); scene.add(cam);
const torch = new THREE.SpotLight(0xfff0d2, 0, 24, .42, .7, 2); torch.castShadow = true; torch.shadow.mapSize.set(1024, 1024);
torch.position.set(.25, -.3, -.1); cam.add(torch); const tgt = new THREE.Object3D(); tgt.position.set(0, -.15, -5); cam.add(tgt); torch.target = tgt;
const S = buildStore(scene, renderer);
// болванка «человек сидит под фонарём» — только для проверки видимости точки frozen_man
const dummy = new THREE.Group(); dummy.position.set(...S.points.frozen_man); scene.add(dummy);
{ const m = new THREE.MeshToonMaterial({ color: 0x3a4660 }); const b = new THREE.Mesh(new THREE.CapsuleGeometry(.22, .45, 4, 10), m); b.position.y = .5; dummy.add(b); const h = new THREE.Mesh(new THREE.SphereGeometry(.13, 12, 8), new THREE.MeshToonMaterial({ color: 0xd9b89a })); h.position.y = 1.02; dummy.add(h); }
const HOME = { sled: S.sled.position.clone(), sledR: S.sled.rotation.y };
function reset() {
  S.lamps.forEach(L => L.setOn(true)); S.setLights({ hall: 1, fridges: 1, freezer: 1, outside: 1 }); S.setEmergency(0); torch.intensity = 0;
  S.setGate(0); S.setFreezerDoor(0); S.setFrost(.12, 0); S.setFrostBreath(0); S.setFrostFinger(0); S.setDoorsGrind(0); S.setDoorOpen(0); S.setDoorLever(0);
  S.takeCharcoal(false); S.takeSleepingBags(0); S.takeFilmRoll(false); S.takePropaneFromCage(false); S.setWaterFrozen(0); S.setPipeFrost(0); S.setSprinkler(0); S.setIce(0);
  S.setHallTemp(68); S.setTruckTemp('−41°F'); S.setPharmacyTemp('−27°F'); S.setCandles(0, 0); S.setCharcoalPan(0); S.setCharcoalBagAtDoor(false); S.setBedding(0);
  S.propaneTank.visible = false; S.curtain.visible = true; dummy.visible = false; S.sled.position.copy(HOME.sled); S.sled.rotation.y = HOME.sledR;
}
const dark = (torchI = 0) => { S.lamps.forEach(L => L.setOn(false)); S.setLights({ hall: 0, fridges: 0, freezer: 0, outside: 1 }); torch.intensity = torchI; };
const VIEWS = [
  ['0 фасад от кассы', [1.6, 1.58, -4.3], [.3, 1.45, 6], () => {}],
  ['1 стенд угля и вход', [1.0, 1.6, -4.9], [3.7, 1.1, -1.0], () => {}],
  ['2 стенд угля: мешок взят', [3.0, 1.6, -3.1], [4.0, 1.0, -1.0], () => { S.takeCharcoal(true); }],
  ['3 пост охраны', [8.7, 1.6, -4.7], [10.5, 1.2, -2.0], () => {}],
  ['4 ряд 4: свечи', [-2.6, 1.6, -8.4], [-4.7, 1.1, -10.2], () => {}],
  ['5 ряд 5: шарфы, варежки', [1.7, 1.6, -8.5], [-.7, 1.1, -10.9], () => {}],
  ['6 ряд 5: вода', [.4, 1.55, -9.2], [2.7, .8, -12.6], () => { S.setWaterFrozen(.1); S.setHallTemp(41); }],
  ['7 вода замёрзла, трубы в изморози', [.6, 1.55, -10.6], [2.7, .6, -12.4], () => { dark(10); S.setEmergency(1); S.setWaterFrozen(1); S.setPipeFrost(1); }],
  ['8 ряд 9: спальники, плёнка', [4.6, 1.6, -13.4], [6.8, 1.4, -16.4], () => {}],
  ['9 ряд 9: два спальника сняты', [4.7, 1.6, -15.9], [6.8, 1.45, -16.0], () => { dark(9); S.setEmergency(1); S.takeSleepingBags(2); S.takeFilmRoll(true); }],
  ['10 зал: таблички рядов и трубы', [1.0, 1.7, -4.6], [1.0, 2.9, -12], () => {}],
  ['11 термометр зала', [5.0, 1.6, -20.6], [4.3, 1.9, -24], () => { S.setHallTemp(52); }],
  ['12 авария + лёд + спринклер бьёт', [1.2, 1.6, -7.2], [-.3, 1.3, -1.4], () => { dark(); S.setEmergency(1); S.setIce(1); S.setSprinkler(.45); S.setHallTemp(36); }],
  ['13 спринклер застыл', [-2.6, 1.6, -5.2], [.2, 2.3, -1.3], () => { dark(6); S.setEmergency(1); S.setIce(1); S.setSprinkler(1); }],
  ['14 авария: вид от подсобки на зал', [6, 1.7, -22.5], [-2, 1.2, -4], () => { dark(); S.setEmergency(1); S.setIce(1); S.setSprinkler(1); S.setHallTemp(36); }],
  ['15 пикап и человек через витрину', [-1.25, 1.58, -.9], [-2.3, 1.0, 7.6], () => { S.setFrost(.5, 0); S.setFrostBreath(1); S.setFrostFinger(1); dummy.visible = true; }],
  ['16 пикап ближе (табло)', [-1.9, 1.6, 2.6], [-3.4, 1.4, 7.0], () => { dummy.visible = true; }],
  ['17 дверь: рычаг, створка сдвинута', [.9, 1.6, -2.8], [-.5, 1.75, 0], () => { S.setDoorOpen(1); S.setDoorLever(1); S.setFrost(.6, 0); }],
  ['18 окошко в инее (melt)', [.3, 1.6, -1.5], [.3, 1.55, 0], () => { dark(); S.setFrost(.65, .7); }],
  ['19 улица: клетка баллонов', [3.6, 1.6, 2.1], [5.9, 1.05, 1.0], () => {}],
  ['20 аптека через дорогу', [-.8, 1.6, -.7], [-8, 4.6, 28], () => { S.setFrost(.1, 0); }],
  ['21 подсобка: санки, тележки, баллон', [5.4, 1.7, -29.6], [9.6, .5, -24.8], () => { S.propaneTank.visible = true; }],
  ['22 морозилка снаружи', [6, 1.6, -24.6], [8.5, 1.0, -32], () => { S.setFreezerDoor(.3); }],
  ['23 морозилка изнутри: свечи, лежаки, уголь', [7.5, 1.65, -32.05], [8.3, .2, -35.0], () => { dark(); S.setCandles(3); S.setBedding(4, 2); S.setCharcoalPan(1); }],
  ['24 морозилка: ручка изнутри, одна свеча', [8.7, 1.5, -33.9], [7.75, 1.1, -31.6], () => { dark(); S.setCandles(1); S.setBedding(4); S.setCharcoalBagAtDoor(true); }],
  ['25 морозилка: угол с противнем', [8.3, 1.5, -34.3], [7.3, .1, -35.8], () => { dark(); S.setCandles(2); S.setCharcoalPan(1); S.setBedding(4, 4); }],
  ['26 зал с середины', [10.2, 2.3, -21.5], [-8, 1.0, -7], () => {}],
  ['27 ряд у ворот (темно, фонарик)', [-7.0, 1.6, -11], [-6, 1.0, -24], () => { dark(12); S.setGate(1); }],
];
const bad = S.fitLog.filter(r => !r.ok); if (bad.length) console.warn('текст не влез:', JSON.stringify(bad));
window.SET = S; window.FIT = S.fitLog;
window.draw = (f) => {
  const v = VIEWS[f % VIEWS.length], t = 3 + f * .7;
  reset(); v[3](); cam.position.set(...v[1]); cam.lookAt(...v[2]);
  S.update(t); renderer.render(scene, cam);
  window.FIT_BAD = S.fitLog.filter(r => !r.ok).length;
};
window.VIEW_NAMES = VIEWS.map(v => v[0]);
window.FRAMES = VIEWS.length; window.FPS = 30;
