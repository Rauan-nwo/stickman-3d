// Проверка декорации E003 (set_mine.js): node build_set.mjs; node ../../../engine/tools/render.mjs out/set_preview.html out/set --stills 0,1,...
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { buildMine } from './set_mine.js';
import { PovActor } from '../kit/actor.js';
import { hank, dev } from 'engine';
const W = 1920, H = 1080;
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); renderer.setSize(W, H); renderer.setPixelRatio(1); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = .95; document.body.style.margin = 0; document.body.appendChild(renderer.domElement);
const scene = new THREE.Scene(); const cam = new THREE.PerspectiveCamera(62, W / H, .03, 200); scene.add(cam);
const S = buildMine(scene, renderer);
// лампа на каске: тёплый узкий луч чуть выше глаз
const lamp = new THREE.SpotLight(0xfff1d6, 0, 40, .55, .8, 1.2); lamp.castShadow = true; lamp.shadow.mapSize.set(1024, 1024); lamp.position.set(.05, .12, 0); cam.add(lamp);
const bounce = new THREE.PointLight(0xffe2b8, .35, 6, 1.5); bounce.position.set(0, 0, -1.5); cam.add(bounce);
const lt = new THREE.Object3D(); lt.position.set(0, -.25, -5); cam.add(lt); lamp.target = lt;
const comp = new EffectComposer(renderer); comp.addPass(new RenderPass(scene, cam)); comp.addPass(new UnrealBloomPass(new THREE.Vector2(W, H), .55, .6, .75));
const grain = new ShaderPass({ uniforms: { tDiffuse: { value: null }, t: { value: 0 } }, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: 'uniform sampler2D tDiffuse;uniform float t;varying vec2 v;float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233))+t)*43758.5453);}void main(){vec4 c=texture2D(tDiffuse,v);float d=distance(v,vec2(.5));c.rgb*=smoothstep(.85,.25,d)*.85+.15;c.rgb+=(h(v*1000.)-.5)*.045;gl_FragColor=c;}' });
comp.addPass(grain); comp.addPass(new OutputPass());
const P = S.points.P;
const HK = new PovActor(scene, hank(), { name: 'HANK' }), DV = new PovActor(scene, dev(), { name: 'DEV', seed: 2 });
for (const a of [HK, DV]) a.mesh.material.color.set('#6e6a66');
HK.capLamp({ k: 0 }); DV.capLamp({ k: 0 });
HK.track([{ t0: 0, t1: 99, stand: [.5, -4.2], look: 'camera' }]); DV.track([{ t0: 0, t1: 99, stand: [-.7, -5.4], look: [.5, -4.2] }]);
let actorsOn = false; const ACT = () => { for (const a of [HK, DV]) { a.mesh.visible = actorsOn; if (a.shadow) a.shadow.visible = actorsOn; } };
function reset() { actorsOn = false; HK.lampK(0); DV.lampK(0); HK.track([{ t0: 0, t1: 99, stand: [.5, -4.2], look: 'camera' }]); if (S.points.cartG) S.points.cartG.visible = true; S.setFall(false); S.setWork(1); S.setChem(0); S.setChamber(0); S.setDust(.25); S.setFog('#0a0705', .05); S.setNeedle(1); S.setDoor(0); lamp.intensity = 30; bounce.intensity = .6; }
const V = [
  ['0 смена: ствол и доска жетонов', [-.6, 1.62, 22], [2.2, 1.6, 26.5], () => {}],
  ['1 смена: тоннель к забою, трос, труба', [.3, 1.62, 6], [.2, 1.4, -10], () => {}],
  ['2 забой: мел Дева, телефон', [.4, 1.62, -1.5], [-2.2, 1.5, -3], () => {}],
  ['3 после обвала: пыль, только лампа', [.2, 1.5, 4.5], [0, 1.2, 9], () => { S.setWork(0); S.setFall(true); S.setDust(1, [0, 0, 5]); S.setFog('#3b342c', .1); }],
  ['4 трос в темноте: конусы', [1.2, 1.62, -12], [1.9, 1.2, -22], () => { S.setWork(0); S.setFall(true); S.setDust(.4, [0, 0, -14]); S.setFog('#070605', .07); }],
  ['5 вагонетка поперёк', [1.5, 1.62, -35.5], [6.4, 1, -40.4], () => { S.setWork(0); S.setFog('#070605', .06); }],
  ['6 развилка: NO ENTRY', [13.6, 1.62, -45.2], [11, 1.8, -50.7], () => { S.setWork(0); }],
  ['7 тьма: только блик', [14.8, 1.5, -80], [15.8, 1.2, -86], () => { S.setWork(0); lamp.intensity = 0; bounce.intensity = 0; S.setChem(.08, [15.6, 1.0, -80.4]); }],
  ['8 склад: химсвет, ромб, H.B. 1991', [14.8, 1.55, -92.5], [12, 1.5, -97.5], () => { S.setWork(0); lamp.intensity = 0; bounce.intensity = 0; S.setChem(.7, [13.5, 1.2, -94]); S.setFog('#041006', .05); }],
  ['9 камера 7 вдали через тоннель', [14, 1.62, -108], [14, 1.5, -130], () => { S.setWork(0); S.setChamber(1); S.setDoor(1); }],
  ['10 камера внутри: манометр, клапан', [13.6, 1.55, -127.6], [13.9, 1.4, -133.5], () => { S.setWork(0); S.setChamber(1); S.setDoor(1); lamp.intensity = 3; }],
  ['11 герои при рабочем свете', [.2, 1.62, -.6], [-.1, 1.25, -5], () => { actorsOn = true; HK.glow(.12); DV.glow(.12); }],
  ['12 герои только под лампой каски', [.2, 1.62, -.6], [-.1, 1.25, -5], () => { actorsOn = true; S.setWork(0); HK.glow(.02); DV.glow(.02); HK.lampK(1); DV.lampK(1); S.setDust(.6, [0, 0, -3]); }],
  ['13 после обвала: лампа Хэнка в пыли', [.2, 1.0, 5.5], [0, 1.4, -3], () => { actorsOn = true; S.setWork(0); S.setFall(true); HK.glow(.02); DV.glow(.02); HK.lampK(1); DV.lampK(0); HK.track([{ t0: 0, t1: 99, stand: [.3, -1], look: [0, 6] }]); DV.track([{ t0: 0, t1: 99, stand: [-.7, -5.4], look: [.5, -4.2] }]); S.setDust(1, [0, 0, 2]); S.setFog('#2a241e', .09); lamp.intensity = 6; }],
  ['14 Хэнк светит вперёд, вид сбоку', [-1.4, 1.62, -1], [.4, 1.3, -6], () => { actorsOn = true; S.setWork(0); HK.glow(.02); DV.glow(.02); HK.lampK(1); DV.lampK(1); HK.track([{ t0: 0, t1: 99, stand: [.5, -3.2], look: [.2, -12] }]); lamp.intensity = 0; bounce.intensity = 0; }],
];
window.FPS = 30; window.FRAMES = V.length;
window.draw = f => { const [, p, l, fn] = V[Math.min(V.length - 1, f)]; reset(); fn(); cam.position.set(...p); cam.lookAt(...l); cam.updateMatrixWorld(); ACT(); for (const a of [HK, DV]) a.update(2 + f * .1, cam); for (let i = 0; i < 40; i++) S.update(i * .03); grain.uniforms.t.value = f; comp.render(); };
window.QA = () => S.fitLog.filter(q => !q.ok).map(q => `НАДПИСЬ не влезла: «${q.t}»`);
if (!location.search.includes('render')) window.draw(Number(new URLSearchParams(location.search).get('f') || 0));
