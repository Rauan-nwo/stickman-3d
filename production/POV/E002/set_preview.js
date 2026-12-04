// Проверка декорации E002 (set_tower.js): каждый кадр — ракурс со своим состоянием. node build_set.mjs; render.mjs out/set_preview.html out/set --stills 0,1,…
import * as THREE from 'three';
import { buildTower } from './set_tower.js';
const W = 1920, H = 1080;
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); renderer.setSize(W, H); renderer.setPixelRatio(1); renderer.shadowMap.enabled = true;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = .95; document.body.style.margin = 0; document.body.appendChild(renderer.domElement);
const scene = new THREE.Scene(); scene.background = new THREE.Color('#070a16');
const cam = new THREE.PerspectiveCamera(60, W / H, .03, 900); scene.add(cam);
const S = buildTower(scene, renderer); const SX = S.SX, FH = S.FH;
function reset() { S.setFloor(80); S.setStairTop(79); S.setPower(1); S.setPlume(0); S.setSmoke(0); S.setStairSmoke(0); S.setStairLight(1); S.setStairWater(0); S.setBurnt(null); S.setSeal(0, 0, false); S.setArchiveBlocked(false); S.setFog('#0c1020', .012);
  for (const k of ['A', 'B', 'archive', 'room']) S.doors[k].set(0); S.doors.stair.forEach(d => d.set(0)); S.shoe.visible = false; }
const VIEWS = [
  ['0 офис 80: от стола к окну', [-.35, 1.58, -7.4], [3, 1.3, -12], () => {}],
  ['1 стол Тео: телефон, карточки, жилет', [-4.2, 1.5, -8.0], [-4.1, .8, -9.4], () => {}],
  ['2 окно: дым снизу', [.5, 1.6, -10.6], [1.5, -.6, -13.5], () => { S.setPlume(1); }],
  ['3 холл лифтов', [1, 1.58, -2.2], [-1.9, 1.5, 2.1], () => {}],
  ['4 план и дверь лестницы A', [3.6, 1.58, -2.7], [6, 1.5, -1], () => { S.doors.A.set(.25); }],
  ['5 коридор к лестнице B', [10, 1.58, -2], [-18, 1.5, -2], () => {}],
  ['6 этаж 70: темно, дымка', [-10, 1.58, -3.2], [8, 1.3, -9], () => { S.setFloor(70); S.setPower(0); S.setSmoke(.35, 2.5); }],
  ['7 этаж 65: коридор, указатель', [9, 1.58, -2], [-10, 1.6, -2], () => { S.setFloor(65); }],
  ['8 дверь архива, дым под потолком', [-4.6, 1.5, -2.6], [-7, 1.3, -1], () => { S.setFloor(65); S.setSmoke(.7, 2.1); S.setArchiveBlocked(true); S.doors.archive.set(.12); }],
  ['9 комната отдыха изнутри', [-5.0, 1.55, -.4], [-8.2, .7, 3.6], () => { S.setFloor(65); S.setArchiveBlocked(false); S.doors.archive.set(.9); }],
  ['10 переговорка: дверь заделана', [14.6, 1.3, -8.9], [12, .9, -8], () => { S.setFloor(65); S.setSeal(1, 1, true); S.setSmoke(.6, 1.9); }],
  ['11 переговорка: окно и кулер', [13.2, 1.5, -7], [17, 1.1, -11.5], () => { S.setFloor(65); }],
  ['12 лестница: площадка и табличка', [SX + 2.8, 1.58, 1.3], [SX + 1.75, 1.7, 0], () => { S.setStairTop(72); }],
  ['13 колодец: взгляд вниз через перила', [SX + .95, 1.58, 1.0], [SX + 1.7, -12, 3.2], () => { S.setStairTop(77); S.setWellGlow(1); S.setStairSmoke(.6, -7); }],
  ['14 лестница: дым поднимается', [SX + .6, 1.5, 1.0], [SX + .7, -2.2, 4.6], () => { S.setStairTop(67); S.setStairSmoke(1, -.4); S.setFog('#2a2826', .1); }],
  ['15 лестница: 60-й выгорел', [SX + 1.7, -FH + 1.58, 1.3], [SX + 2.05, -FH + 1.0, -3], () => { S.setStairTop(61); S.setBurnt(1); S.doors.stair[1].set(1); S.setStairWater(1, 1); S.shoe.visible = true; S.shoe.position.set(SX + 1.2, -FH + .02, .9); }],
  ['16 улица: башня', [S.STX + 1, 1.6, 6], [S.STX, 30, -18], () => {}],
  ['17 улица: машины', [S.STX - 1, 1.6, 5], [S.STX + 4, 1.4, -8], () => {}],
];
window.FPS = 30; window.FRAMES = VIEWS.length;
window.draw = f => { const [name, p, l, fn] = VIEWS[Math.min(VIEWS.length - 1, f)]; reset(); fn(); cam.position.set(...p); cam.lookAt(...l); S.update(3 + f * .7); renderer.render(scene, cam); };
window.QA = () => S.fitLog.filter(q => !q.ok).map(q => `НАДПИСЬ не влезла: «${q.t}»`);
if (!location.search.includes('render')) window.draw(Number(new URLSearchParams(location.search).get('f') || 0));
