// POV kit / hand3d.js — руки героя-зрителя как трёхмерная модель человеческой кисти с суставами (замечание Рауана 2026-12-04:
// рисованная кисть анатомически неверна — нужна рука, построенная как у человека). Модель — generic-hand из @webxr-input-profiles/assets
// (assets/hands/left.glb, right.glb): 25 суставов, скиннинг. Мультяшный вид: тоновая заливка в две ступени + контур «вывернутой оболочкой».
// Суставы в файле лежат плоским списком — здесь они собираются в цепочки (запястье → пясть → фаланги), поэтому сгиб основания ведёт весь палец.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const FINGERS = { thumb: ['thumb-metacarpal', 'thumb-phalanx-proximal', 'thumb-phalanx-distal', 'thumb-tip'],
  index: ['index-finger-metacarpal', 'index-finger-phalanx-proximal', 'index-finger-phalanx-intermediate', 'index-finger-phalanx-distal', 'index-finger-tip'],
  middle: ['middle-finger-metacarpal', 'middle-finger-phalanx-proximal', 'middle-finger-phalanx-intermediate', 'middle-finger-phalanx-distal', 'middle-finger-tip'],
  ring: ['ring-finger-metacarpal', 'ring-finger-phalanx-proximal', 'ring-finger-phalanx-intermediate', 'ring-finger-phalanx-distal', 'ring-finger-tip'],
  pinky: ['pinky-finger-metacarpal', 'pinky-finger-phalanx-proximal', 'pinky-finger-phalanx-intermediate', 'pinky-finger-phalanx-distal', 'pinky-finger-tip'] };
const ORDER = ['index', 'middle', 'ring', 'pinky'];
const grad = (() => { const t = new THREE.DataTexture(new Uint8Array([150, 255]), 2, 1, THREE.RedFormat); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t; })();

// позы: curl — сгиб четырёх пальцев 0…1 (указательный … мизинец), spread — разведение −1…1, thumb: [сгиб 0…1, приведение к ладони 0…1]
export const POSES3 = {
  relax: { curl: [.18, .22, .26, .3], spread: .15, thumb: [.15, .25] },
  open:  { curl: [0, 0, 0, 0], spread: .7, thumb: [0, 0] },
  grip:  { curl: [.7, .74, .76, .78], spread: 0, thumb: [.55, .6] },
  fist:  { curl: [1, 1, 1, 1], spread: 0, thumb: [.9, 1] },
  point: { curl: [0, 1, 1, 1], spread: 0, thumb: [.75, .85] },
  pinch: { curl: [.5, .9, .95, .95], spread: 0, thumb: [.45, .7] },
  claw:  { curl: [.45, .45, .48, .5], spread: .6, thumb: [.3, .2] },
  write: { curl: [.42, .55, .78, .85], spread: -.1, thumb: [.55, .75] },   // карандаш: большой+указательный у грифеля, лежит на среднем, безымянный и мизинец поджаты
  chalk: { curl: [.22, .26, .34, .42], spread: .05, thumb: [.5, .85] },     // мел: пальцы почти вытянуты, мел зажат между ними и большим
  cup:   { curl: [.35, .36, .38, .42], spread: .1, thumb: [.2, .3] },
};

export const mixPose = (A, B, k) => ({ curl: A.curl.map((v, i) => v + (B.curl[i] - v) * k), spread: A.spread + (B.spread - A.spread) * k, thumb: [A.thumb[0] + (B.thumb[0] - A.thumb[0]) * k, A.thumb[1] + (B.thumb[1] - A.thumb[1]) * k] });
export function loadHand(buffer, side, { skin = '#f0a070', sleeve = '#e8731c', outline = .0042, real = false } = {}) {
  return new Promise((res, rej) => new GLTFLoader().parse(buffer.buffer.slice(buffer.byteOffset, buffer.byteOffset + buffer.byteLength), '', (gltf) => {
    const root = gltf.scene; root.updateMatrixWorld(true);
    const B = {}; root.traverse(o => { if (o.isBone || /wrist|finger|thumb/.test(o.name)) B[o.name] = o; });
    let mesh = null; root.traverse(o => { if (o.isSkinnedMesh) mesh = o; });
    const wrist = B.wrist, P = n => B[n].getWorldPosition(new THREE.Vector3());
    // цепочки: запястье → пясть → фаланги
    for (const chain of Object.values(FINGERS)) { let par = wrist; for (const n of chain) { par.attach(B[n]); par = B[n]; } }
    root.updateMatrixWorld(true);
    // нормаль ладони и оси сгиба в покое
    const v1 = P('index-finger-phalanx-proximal').sub(P('wrist')), v2 = P('pinky-finger-phalanx-proximal').sub(P('wrist')), palmN = v1.clone().cross(v2).normalize().multiplyScalar(side === 'left' ? -1 : 1);   // куда смотрит ладонь: у зеркальной левой руки векторное произведение даёт обратный знак
    const rest = {}, axis = {}, sprAxis = {};
    for (const [f, chain] of Object.entries(FINGERS)) for (let i = 0; i < chain.length - 1; i++) { const b = B[chain[i]], d = P(chain[i + 1]).sub(P(chain[i])).normalize(), wq = b.getWorldQuaternion(new THREE.Quaternion()).invert();
      rest[chain[i]] = b.quaternion.clone(); const ax = d.clone().cross(palmN).normalize(); axis[chain[i]] = ax.clone().applyQuaternion(wq); sprAxis[chain[i]] = palmN.clone().applyQuaternion(wq); b.userData.dir = d.clone().applyQuaternion(wq); }
    // real — кожа вместо мультяшной заливки (замечание Рауана 2026-12-05: руки засвечены и мультяшные): неровный тон, грязь шахтёра в складках, кончики пальцев теплее, без толстого контура
    const NZ = `float h3(vec3 p){ return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
      float n3(vec3 p){ vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(mix(h3(i), h3(i + vec3(1,0,0)), f.x), mix(h3(i + vec3(0,1,0)), h3(i + vec3(1,1,0)), f.x), f.y), mix(mix(h3(i + vec3(0,0,1)), h3(i + vec3(1,0,1)), f.x), mix(h3(i + vec3(0,1,1)), h3(i + vec3(1,1,1)), f.x), f.y), f.z); }`;
    const mat = real ? new THREE.MeshStandardMaterial({ color: new THREE.Color(skin), roughness: .58, metalness: 0 }) : new THREE.MeshToonMaterial({ color: new THREE.Color(skin), gradientMap: grad }); mesh.material = mat; mesh.frustumCulled = false;
    if (real) mat.onBeforeCompile = sh => {
      sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>
varying vec3 vP;`).replace('#include <begin_vertex>', `#include <begin_vertex>
vP = position;`);
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vP;
` + NZ).replace('#include <color_fragment>', `#include <color_fragment>
        vec3 q = vP * 60.; float mott = n3(q) * .6 + n3(q * 3.1) * .4, pore = n3(q * 14.);
        float dirt = smoothstep(.55, .85, n3(vP * 22. + 3.) * .7 + n3(vP * 90.) * .3);
        diffuseColor.rgb *= .86 + .2 * mott - .06 * pore;
        diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(1.06, .9, .86), smoothstep(.04, .11, length(vP)) * .5);
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.16, .13, .11), dirt * .55);`)
        .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
roughnessFactor = clamp(roughnessFactor + .25 * n3(vP * 40.) - .1, .3, 1.);`); };
    const ol = new THREE.SkinnedMesh(mesh.geometry, new THREE.MeshBasicMaterial({ color: 0x231a20, side: THREE.BackSide })); ol.bind(mesh.skeleton, mesh.bindMatrix); ol.frustumCulled = false;
    ol.material.onBeforeCompile = sh => { sh.vertexShader = sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>\n transformed += normalize(normal) * ${outline.toFixed(5)};`); };
    if (!real) mesh.parent.add(ol);
    // оси кисти в покое: F — от запястья к пальцам, palmN — куда смотрит ладонь; рукав — вдоль −F от запястья
    const Fdir = P('middle-finger-phalanx-proximal').sub(P('wrist')).normalize(), wp = P('wrist');
    const pivot = new THREE.Group(); pivot.position.copy(wp).multiplyScalar(-1); pivot.add(root);                      // запястье в начале координат
    const inner = new THREE.Group(); inner.add(pivot);
    // приводим модель к каноническим осям: пальцы вдоль +Y, ладонь смотрит в +Z
    { const y = Fdir.clone(), z = palmN.clone().sub(y.clone().multiplyScalar(palmN.dot(y))).normalize(), x = y.clone().cross(z); inner.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z)).invert(); }
    const group = new THREE.Group(); group.add(inner);
    const slM = real ? new THREE.MeshStandardMaterial({ color: new THREE.Color(sleeve), roughness: .95 }) : new THREE.MeshToonMaterial({ color: new THREE.Color(sleeve), gradientMap: grad }), inkM = new THREE.MeshBasicMaterial({ color: 0x231a20, side: THREE.BackSide, visible: !real });
    const arm = new THREE.Group(); group.add(arm); const mk = (geo, m) => { const o = new THREE.Mesh(geo, m); arm.add(o); const e = new THREE.Mesh(geo, inkM); e.scale.setScalar(1.06); o.add(e); return o; };
    const fore = mk(new THREE.CylinderGeometry(.036, .052, .42, 20, 1, true), slM); fore.position.set(0, -.235, 0); fore.scale.set(1, 1, .82);
    const cuff = mk(new THREE.CylinderGeometry(.042, .042, .03, 20), slM); cuff.position.set(0, -.02, 0); cuff.scale.set(1, 1, .82);
    const q = new THREE.Quaternion(), setRot = (name, ax, ang) => { B[name].quaternion.copy(rest[name]).multiply(q.setFromAxisAngle(ax, ang)); };
    const api = { group, root, bones: B, wrist, side, palmN, mesh, arm,
      // ставит кисть: pos — запястье, fwd — куда смотрят пальцы, palm — куда смотрит ладонь (в координатах родителя, например камеры)
      place(pos, fwd, palm) { const y = fwd.clone().normalize(), z = palm.clone().sub(y.clone().multiplyScalar(palm.dot(y))).normalize(), x = y.clone().cross(z); group.position.copy(pos); group.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z)); },
      // curl > 0 — пальцы к ладони. k — знак для этой руки (подбирается в setSigns)
      sign: { curl: 1, spread: 1, thumb: 1 },
      pose(Pz) { const S = api.sign, m = side === 'left' ? -1 : 1;   // повороты вокруг нормали ладони у левой руки зеркальны
        ORDER.forEach((f, i) => { const c = Pz.curl[i], ch = FINGERS[f]; setRot(ch[0], axis[ch[0]], 0);
          const base = new THREE.Quaternion().copy(rest[ch[1]]).multiply(new THREE.Quaternion().setFromAxisAngle(sprAxis[ch[1]], m * S.spread * Pz.spread * (i - 1.3) * .14)).multiply(new THREE.Quaternion().setFromAxisAngle(axis[ch[1]], S.curl * c * 1.45)); B[ch[1]].quaternion.copy(base);
          setRot(ch[2], axis[ch[2]], S.curl * c * 1.7); setRot(ch[3], axis[ch[3]], S.curl * c * 1.15); });
        const [tc, ta] = Pz.thumb, th = FINGERS.thumb;
        // большой палец: пясть поворачивается к ладони (противопоставление) вокруг оси вдоль пясти указательного, фаланги сгибаются к ладони
        const T = api.th; B[th[0]].quaternion.copy(rest[th[0]]).multiply(new THREE.Quaternion().setFromAxisAngle(T.oppAx, (side === 'left' ? T.osL ?? T.os : T.os) * ta * T.oa)).multiply(new THREE.Quaternion().setFromAxisAngle(axis[th[0]], T.fs * ta * T.fa));
        setRot(th[1], T.bendAx1, T.bs * tc * .85); setRot(th[2], T.bendAx2, T.bs * tc * 1.0); } };
    // оси большого пальца в локальных координатах его костей: сгиб фаланг — вокруг оси «направление пальца × нормаль ладони», как у остальных,
    // противопоставление — вокруг направления пясти указательного. Знаки подбираются на листе приёмки (api.th), по умолчанию — проверенные.
    const lq = n => B[n].getWorldQuaternion(new THREE.Quaternion()).invert(), idxDir = P('index-finger-phalanx-proximal').sub(P('index-finger-metacarpal')).normalize();
    api.th = { oppAx: idxDir.clone().applyQuaternion(lq('thumb-metacarpal')).normalize(), bendAx1: axis['thumb-phalanx-proximal'], bendAx2: axis['thumb-phalanx-distal'], oa: .9, fs: 1, fa: .3, bs: 1, os: -1, osL: 1 };   // знаки проверены на листе приёмки 2026-12-04: щепоть — большой палец к указательному, кулак — палец поперёк
    res(api); }, rej));
}
