// POV kit / actor.js — герой на штатном риге (engine Stickman) внутри three.js-сцены.
// Герой = плоскость с холстом, всегда повёрнута к камере по вертикальной оси; на холсте — риг в ВИДЕ, который
// выбирается сам из того, куда герой смотрит относительно камеры (анфас / 3/4 / профиль / спина + сторона).
// Декорация перекрывает героя по глубине сама (плоскость стоит в сцене) — «сквозь предметы» ловит qa.js по путям.
//
//   const ray = new PovActor(scene, rayPreset(), { name: 'RAY' });
//   ray.track([                                   // дорожка: отрезки по времени, без дыр
//     { t0: 0,  t1: 4,  stand: [x, z], look: 'camera' },
//     { t0: 4,  t1: 9,  walk: [[x, z], [x, z], ...] },          // по ломаной с постоянной скоростью, шаг без скольжения
//     { t0: 9,  t1: 20, sit: [x, z], seatY: .5, look: [x, z] }, // сидит на высоте сиденья
//     { t0: 20, t1: 30, lie: [x, z] | t => [x, z], head: рад, awake: false },   // лежит (под одеялом, на санках); hidden: true — героя нет
//   ]);
//   ray.say(words)            // [{ start, end }] — интервалы речи героя: рот двигается только на своих словах
//   ray.emote([[t, { eyes, brows, mouth }], ...])   ray.arms([[t0, t1, { L: [x,y]|'rest', R: ... , prop }], ...])
//   ray.update(t, camera)     // каждый кадр;  ray.pos(t) -> { x, z, moving, speed } (для qa.js)
// Правила, зашитые сюда кодом (ошибки приёмки 2026-12-03): вид тела = вид головы (gait stand под вид); при ходьбе вид — по курсу;
// вторая рука есть всегда; предмет в руке — у щеки со стороны взгляда, не на лице; рот один (рисует риг).
import * as THREE from 'three';
import { talkMouth, blinkAt } from 'engine';
import { gait } from 'engine/chars/gaits.js';
import { stepPose } from './step.js';
import { clampHand } from './rigcheck.js';

const CW = 1000, CH = 1400, FEET_Y = 1320;                       // холст героя: 1 px = 1 ед. рисунка
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const ease = x => { x = clamp(x); return x * x * (3 - 2 * x); };

// вид по углу между направлением взгляда героя и направлением на камеру
export function viewFor(faceDir, toCam, camRight) {
  const a = Math.acos(clamp(faceDir.x * toCam.x + faceDir.z * toCam.z, -1, 1));
  const facing = (faceDir.x * camRight.x + faceDir.z * camRight.z) >= 0 ? 1 : -1;
  return { view: a < .42 ? 'front' : a < 1.15 ? 'threeQuarter' : a < 2.2 ? 'side' : 'back', facing };
}
const polyLen = P => { let L = 0; for (let i = 1; i < P.length; i++) L += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); return L; };
function polyAt(P, d) { for (let i = 1; i < P.length; i++) { const s = Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); if (d <= s || i === P.length - 1) { const k = s ? clamp(d / s) : 0; return { x: P[i - 1][0] + (P[i][0] - P[i - 1][0]) * k, z: P[i - 1][1] + (P[i][1] - P[i - 1][1]) * k, dx: (P[i][0] - P[i - 1][0]) / (s || 1), dz: (P[i][1] - P[i - 1][1]) / (s || 1) }; } d -= s; } }

export class PovActor {
  constructor(scene, char, { name = char.spec.name, seed = 1 } = {}) {
    this.char = char; this.S = char.spec; this.name = name; this.seed = seed; this.segs = []; this.words = []; this.emo = []; this.armKeys = [];
    const c = document.createElement('canvas'); c.width = CW; c.height = CH; this.ctx = c.getContext('2d');
    this.tex = new THREE.CanvasTexture(c); this.tex.colorSpace = THREE.SRGBColorSpace;
    const u = this.S.unit;
    this.mesh = new THREE.Mesh(new THREE.PlaneGeometry(CW * u, CH * u), new THREE.MeshLambertMaterial({ map: this.tex, transparent: true, alphaTest: .35, side: THREE.DoubleSide, emissive: 0xffffff, emissiveMap: this.tex, emissiveIntensity: .62 }));
    // собственная яркость рисунка (свет сцены до плоскости почти не достаёт): actor.glow(k) — 0.62 при свете, ~0.18 в темноте (фонарик добавит своё)
    this.mesh.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: this.tex, alphaTest: .35 });
    this.mesh.castShadow = true; scene.add(this.mesh);
    this.shadow = new THREE.Mesh(new THREE.CircleGeometry(.32, 24), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: .28, depthWrite: false }));
    this.shadow.rotation.x = -Math.PI / 2; scene.add(this.shadow);
    this.lastView = null; this.viewT = -9;
  }
  glow(k) { this.mesh.material.emissiveIntensity = k; return this; }
  track(segs) { this.segs = segs.map(s => (s.walk ? { ...s, len: polyLen(s.walk) } : s)); return this; }
  say(words) { this.words = words; return this; }
  emote(keys) { this.emo = keys; return this; }
  arms(keys) { this.armKeys = keys; return this; }
  seg(t) { let s = this.segs[0]; for (const q of this.segs) if (t >= q.t0) s = q; return s; }
  // положение и курс на момент t
  pos(t) {
    const s = this.seg(t); if (!s) return { x: 0, z: 0, hidden: true };
    if (s.hidden) return { x: 0, z: 0, hidden: true, seg: s };
    if (s.walk) { const k = clamp((t - s.t0) / Math.max(.01, s.t1 - s.t0)), p = polyAt(s.walk, s.len * k); return { ...p, moving: k > 0 && k < 1, dist: s.len * k, speed: s.len / Math.max(.01, s.t1 - s.t0), seg: s }; }
    if (s.lie) { const at = typeof s.lie === 'function' ? s.lie(t) : s.lie; return { x: at[0], z: at[1], moving: false, speed: 0, seg: s, lying: true, sitting: true }; }   // lie: [x, z] или t => [x, z] (едет на санках)
    const at = s.stand || s.sit; return { x: at[0], z: at[1], moving: false, speed: 0, seg: s, sitting: !!s.sit };
  }
  update(t, cam) {
    const p = this.pos(t), S = this.S, u = S.unit, s = p.seg;
    this.mesh.visible = this.shadow.visible = !p.hidden; if (p.hidden) return;
    if (p.lying) {   // лежит: плоскость почти на полу, головой по s.head (рад, 0 = к −z); глаза закрыты, пока s.awake не true
      this.mesh.rotation.set(-Math.PI / 2 + .1, s.head ?? 0, 0, 'YXZ'); this.mesh.position.set(p.x, (s.y ?? .14), p.z); this.shadow.visible = false;
      const pose = { ...gait(this.char, 'stand', 0, { view: 'front', facing: 1 }), eyes: s.awake ? 'rest' : 'closed', mouth: 'flat', ...(s.pose || {}) };
      for (const [te, v] of this.emo) if (t >= te) Object.assign(pose, v);
      const x = this.ctx; x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, CW, CH); x.translate(CW / 2, FEET_Y); this.char.draw(x, pose); this.tex.needsUpdate = true; this.state = { view: 'lie' }; return; }
    const y0 = s.sit ? (s.seatY ?? .5) + S.pins.seat[1] * u : 0;                     // сидя: точка сиденья рига на высоте ящика
    this.mesh.position.set(p.x, (FEET_Y - CH / 2) * u + y0, p.z); this.mesh.rotation.set(0, Math.atan2(cam.position.x - p.x, cam.position.z - p.z), 0);
    this.shadow.position.set(p.x, .012, p.z);
    // куда смотрит герой: при ходьбе — по курсу; стоя/сидя — look: 'camera' | [x, z] | undefined (как пришёл)
    const toCam = new THREE.Vector3(cam.position.x - p.x, 0, cam.position.z - p.z).normalize(), right = new THREE.Vector3(1, 0, 0).applyQuaternion(cam.quaternion).setY(0).normalize();
    let face;
    if (p.moving) face = new THREE.Vector3(p.dx, 0, p.dz);
    else { const L = s.look ?? 'camera'; face = L === 'camera' ? toCam.clone() : new THREE.Vector3(L[0] - p.x, 0, L[1] - p.z).normalize(); }
    let { view, facing } = viewFor(face, toCam, right);
    const key = view + facing; if (key !== this.lastView) { this.lastView = key; this.viewT = t; }
    const turnSq = .05 * Math.sin(clamp((t - this.viewT) / .18) * Math.PI);          // перенос веса при смене вида
    // поза тела
    let pose;
    if (p.moving) { const st = stepPose(this.char, 0, { view, facing, stride: s.stride ?? 210 }), cyc = st.adv * u;   // длина цикла шага в метрах
      const sp = stepPose(this.char, p.dist / cyc, { view, facing, stride: s.stride ?? 210 }), g = gait(this.char, 'walk', p.dist / cyc, { view, facing });
      pose = { view, facing, ...sp.pose, arms: g.arms }; }
    else if (s.sit) { const f = facing || 1; pose = { view: view === 'front' || view === 'back' ? 'threeQuarter' : view, facing: f, stance: f > 0 ? 'sitR' : 'sitL', arms: [{ to: [-70 * f, S.rig.hipY - 20] }, { to: [130 * f, S.rig.hipY - 14] }] }; }
    else pose = { ...gait(this.char, 'stand', t * .25 + this.seed, { view, facing }), sq: turnSq };
    // руки/предмет по ключам (обе руки всегда остаются; null запрещён)
    for (const [a, b, o] of this.armKeys) if (t >= a && t < b) { const k = ease((t - a) / .35) * (1 - ease((t - (b - .3)) / .3)), base = pose.arms || [{}, {}];
      pose.arms = [0, 1].map(i => { const tgt = i ? o.R : o.L, A = base[i] || {}; if (!tgt || tgt === 'rest') return A;
        const from = A.from || S.rig.sh[i], rest = A.to || [from[0] + (i ? 1 : -1) * -15, from[1] + 215]; let to = [rest[0] + (tgt[0] - rest[0]) * k, rest[1] + (tgt[1] - rest[1]) * k];
        // кисть не ближе 0.5 длины руки к плечу: иначе локоть складывается «колечком» (приёмка 2026-12-04) — отодвигаем по тому же лучу
        to = clampHand(from, to, S.rig.armL);
        return { ...A, to, layer: 'front' }; });
      if (o.prop) { const h = pose.arms[o.propHand ?? 1].to; pose.held = [{ layer: 'front', draw: (c, S2) => o.prop(c, S2, h) }]; S.radioOut = k > .1; } }
    if (!this.armKeys.some(([a, b, o]) => t >= a && t < b && o.prop)) S.radioOut = false;
    // лицо: эмоция по ключам, речь только на своих словах, моргание
    let e = {}; for (const [te, v] of this.emo) if (t >= te) e = v;
    const speaking = this.words.some(w => t >= w.start - .03 && t < w.end + .03);
    Object.assign(pose, e); if (speaking) pose.mouth = talkMouth(t, ['open', 'O', 'smile', 'flat', 'open'], this.seed).mouth;
    pose.blink = blinkAt(t + this.seed * .7, this.seed) ? 1 : 0;
    // рисуем риг на холст
    const x = this.ctx; x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, CW, CH); x.translate(CW / 2, FEET_Y); this.char.draw(x, pose); this.tex.needsUpdate = true;
    this.state = { view, facing, speaking, moving: p.moving };
  }
}
// готовый предмет: рация у щеки (кисть держит снизу)
export const radioProp = (c, S, h) => { c.save(); c.translate(h[0], h[1]); c.fillStyle = '#2a2b33'; c.strokeStyle = S.colors.ink; c.lineWidth = 5; c.lineJoin = 'round'; c.beginPath(); c.roundRect(-19, -84, 38, 84, 7); c.fill(); c.stroke();
  c.beginPath(); c.moveTo(10, -84); c.lineTo(10, -128); c.lineWidth = 9; c.lineCap = 'round'; c.stroke(); c.fillStyle = '#58c08a'; c.fillRect(-11, -72, 22, 14); c.restore(); };
