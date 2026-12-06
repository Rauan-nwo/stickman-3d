// POV kit / actor.js — герой на штатном риге (engine Stickman) внутри three.js-сцены.
// Герой = плоскость с холстом, всегда повёрнута к камере по вертикальной оси; на холсте — риг в ВИДЕ, который
// выбирается сам из того, куда герой смотрит относительно камеры (анфас / 3/4 / профиль / спина + сторона).
// Декорация перекрывает героя по глубине сама (плоскость стоит в сцене) — «сквозь предметы» ловит qa.js по путям.
//
//   const ray = new PovActor(scene, rayPreset(), { name: 'RAY' });
//   ray.track([                                   // дорожка: отрезки по времени, без дыр
//     { t0: 0,  t1: 4,  stand: [x, z], look: 'camera' },
//     { t0: 4,  t1: 9,  walk: [[x, z], [x, z], ...] },          // по ломаной с постоянной скоростью, шаг без скольжения
//        точки могут быть [x, z, y] — высота пола (лестница, другой этаж); stand/sit/lie тоже [x, z, y]
//     { t0: 9,  t1: 20, sit: [x, z], seatY: .5, look: [x, z] }, // сидит на высоте сиденья
//     { t0: 20, t1: 30, lie: [x, z] | t => [x, z], head: рад | t => рад, len: 1.8, awake: false },   // лежит: lie — ЦЕНТР опоры (лежак, санки), len — её длина,
//                              head — куда головой (0 = к −z); макушка ставится у края опоры. Опоры сверяет qa.js (lieSpots). hidden: true — героя нет
//     сидит с seatY < .35 (пол, лежак) — поза «на полу» сама; ящик (front: м) — герой у переднего края, ноги перед ящиком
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
function polyAt(P, d) { for (let i = 1; i < P.length; i++) { const s = Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); if (d <= s || i === P.length - 1) { const k = s ? clamp(d / s) : 0; return { x: P[i - 1][0] + (P[i][0] - P[i - 1][0]) * k, z: P[i - 1][1] + (P[i][1] - P[i - 1][1]) * k, y: (P[i - 1][2] ?? 0) + ((P[i][2] ?? 0) - (P[i - 1][2] ?? 0)) * k, dx: (P[i][0] - P[i - 1][0]) / (s || 1), dz: (P[i][1] - P[i - 1][1]) / (s || 1) }; } d -= s; } }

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
    this.figTop = -this.S.pins.head[1] + this.S.head.ry + 24;                          // рост рисунка, ед. (макушка с причёской)
  }
  // лампа на каске: настоящий свет вперёд по взгляду героя + светящееся пятно на каске (E003). capLamp({ k }) — включить, lampK(k) — яркость
  capLamp({ k = 1, color = 0xfff1d6, h } = {}) { const sc = this.mesh.parent; this.lampH = h ?? this.S.unit * 925;
    this.lamp = new THREE.SpotLight(color, 0, 22, .5, .95, 1.4); this.lamp.target = new THREE.Object3D(); sc.add(this.lamp, this.lamp.target);
    const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,250,225,1)'); gr.addColorStop(.25, 'rgba(255,240,200,.8)'); gr.addColorStop(1, 'rgba(255,230,180,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
    this.lampSpr = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); this.lampSpr.scale.set(.15, .15, 1); sc.add(this.lampSpr); this.lampK(k); return this; }
  lampK(k) { this.lampOn = k; if (this.lamp) { this.lamp.intensity = 13 * k; this.lampSpr.material.opacity = k; } this.S.lampOn = k > .05; return this; }
  _lampUpdate(cam) { if (!this.lamp || !this.lastPos) return; const p = this.lastPos, f = this.faceDir || new THREE.Vector3(0, 0, -1), y = this.lampH;
    this.lamp.position.set(p.x + f.x * .12, y, p.z + f.z * .12); this.lamp.target.position.set(p.x + f.x * 6, y - .9, p.z + f.z * 6); this.lamp.target.updateMatrixWorld();
    this.lampSpr.position.set(p.x + f.x * .16, y - .02, p.z + f.z * .16); const toCam = cam.position.clone().sub(this.lampSpr.position).setY(0).normalize(); const front = f.x * toCam.x + f.z * toCam.z;
    const dc = cam.position.distanceTo(this.lampSpr.position), near = Math.max(0, Math.min(1, (dc - 1.2) / 2.5)); this.lampSpr.scale.setScalar(.06 + .09 * near);   // вблизи блик не закрывает лицо
    this.lampSpr.material.opacity = (this.lampOn || 0) * Math.max(0, Math.min(1, front * 2 + .3)) * (.35 + .65 * near) * (this.mesh.visible ? 1 : 0); }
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
    if (s.lie) { const at = typeof s.lie === 'function' ? s.lie(t) : s.lie; return { x: at[0], z: at[1], y: at[2] ?? 0, moving: false, speed: 0, seg: s, lying: true, sitting: true, head: typeof s.head === 'function' ? s.head(t) : (s.head ?? 0), figLen: this.figTop * this.S.unit, len: s.len ?? 1.8 }; }   // lie: [x, z] или t => [x, z] (едет на санках)
    const at = s.stand || s.sit; return { x: at[0], z: at[1], y: at[2] ?? 0, moving: false, speed: 0, seg: s, sitting: !!s.sit, floor: !!s.sit && (s.seatY ?? .5) < .35 };
  }
  update(t, cam) {
    const p = this.pos(t), S = this.S, u = S.unit, s = p.seg;
    this.mesh.visible = this.shadow.visible = !p.hidden; if (this.lampSpr) this.lampSpr.visible = !p.hidden; if (this.lamp) this.lamp.visible = !p.hidden; if (p.hidden) return;   // спрятан — и блик лампы с ним
    if (p.lying) {   // лежит лицом вверх на опоре длиной len с центром в p: макушка у края опоры со стороны head, ноги к другому краю; глаза закрыты, пока s.awake не true
      const off = p.len / 2 - .03 - (this.figTop - (FEET_Y - CH / 2)) * u;             // от центра опоры до центра плоскости вдоль «к голове»
      this.mesh.rotation.set(-Math.PI / 2 + .05, p.head, 0, 'YXZ'); this.mesh.position.set(p.x - Math.sin(p.head) * off, (p.y || 0) + (typeof s.y === 'function' ? s.y(t) : (s.y ?? .12)), p.z - Math.cos(p.head) * off); this.shadow.visible = false;
      const pose = { ...gait(this.char, 'stand', 0, { view: 'front', facing: 1 }), eyes: s.awake ? 'rest' : 'closed', mouth: 'flat', ...(s.pose || {}) };
      for (const [te, v] of this.emo) if (t >= te) Object.assign(pose, v);
      if (!s.awake) pose.eyes = 'closed';                                              // спит/без сознания — глаза закрыты, что бы ни стояло в эмоциях
      // плавный поворот (2026-12-05): смена вида — наплыв со старого кадра за .25 с и лёгкое сжатие по ширине, как разворот карточки
    const x = this.ctx;
    const contiguous = this.lastDrawT !== undefined && t - this.lastDrawT > 0 && t - this.lastDrawT < .1;   // перескок времени или склейка — без наплыва (иначе всплывал кадр из другой сцены)
    if (!contiguous) { this.hasPrev = false; this.lastV = null; }
    if (this.viewT === t && contiguous) { if (!this.prevC) { this.prevC = document.createElement('canvas'); this.prevC.width = CW; this.prevC.height = CH; } const pc = this.prevC.getContext('2d'); pc.clearRect(0, 0, CW, CH); pc.drawImage(x.canvas, 0, 0); this.hasPrev = true; }
    const kv = clamp((t - (this.viewT ?? -9)) / .14), squash = 1;   // короткий наплыв без сжатия
    x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, CW, CH);
    if (this.hasPrev && kv < 1) { x.globalAlpha = 1 - ease(kv); x.drawImage(this.prevC, 0, 0); x.globalAlpha = ease(kv); }
    x.translate(CW / 2, FEET_Y); x.scale(squash, 1); this.char.draw(x, pose); x.globalAlpha = 1; this.tex.needsUpdate = true; this.lastDrawT = t; this.state = { view: 'lie' }; return; }
    const floorSit = p.floor && S.stances.floorR;                                    // сиденье ниже .35 м — поза «на полу» (ноги не уходят под пол)
    const y0 = s.sit ? (floorSit ? (s.seatY ?? .5) + S.pins.seat[1] * u : Math.max(0, (s.seatY ?? .5) + S.pins.seat[1] * u)) : 0;   // сидя: точка сиденья рига на высоте ящика; ступни не ниже пола
    const fr = s.sit && s.front ? s.front / (Math.hypot(cam.position.x - p.x, cam.position.z - p.z) || 1) : 0;   // у переднего края ящика: ноги перед ящиком, а не внутри
    this.mesh.position.set(p.x + (cam.position.x - p.x) * fr, (FEET_Y - CH / 2) * u + y0 + (p.y || 0), p.z + (cam.position.z - p.z) * fr); this.mesh.rotation.set(0, Math.atan2(cam.position.x - p.x, cam.position.z - p.z), 0);
    this.shadow.position.set(p.x, .012 + (p.y || 0), p.z); if (s.walk && s.walk.some(q => q.length > 2 && q[2] !== s.walk[0][2])) this.shadow.visible = false;   // на лестнице плоская тень не ложится на ступени
    // куда смотрит герой: при ходьбе — по курсу; стоя/сидя — look: 'camera' | [x, z] | undefined (как пришёл)
    const toCam = new THREE.Vector3(cam.position.x - p.x, 0, cam.position.z - p.z).normalize(), right = new THREE.Vector3(1, 0, 0).applyQuaternion(cam.quaternion).setY(0).normalize();
    let face;
    if (p.moving) face = new THREE.Vector3(p.dx, 0, p.dz);
    else { const L = s.look ?? 'camera'; face = L === 'camera' ? toCam.clone() : new THREE.Vector3(L[0] - p.x, 0, L[1] - p.z).normalize(); }
    // говорящий поворачивается к собеседнику (замечание Рауана 2026-12-05: «говорят спиной»): во время своей реплики лицо — к камере на 75 %, если отрезок не запрещает (talk: false)
    { let tk = 0; if (!p.moving && s.talk !== false) for (const w of this.words) if (t > w.start - .5 && t < w.end + .8) tk = Math.max(tk, ease((t - w.start + .5) / .4) * (1 - ease((t - w.end - .3) / .5))); this.talkK = tk;   // детерминированно от времени, без памяти кадров
      if (this.talkK > .01) face = face.clone().lerp(toCam, .75 * this.talkK).normalize(); }
    this.faceDir = face.clone(); this.lastPos = p;
    let { view, facing } = viewFor(face, toCam, right);
    { const B = { front: [-1, .42], threeQuarter: [.42, 1.15], side: [1.15, 2.2], back: [2.2, 9] }, a0 = Math.acos(clamp(face.x * toCam.x + face.z * toCam.z, -1, 1));   // гистерезис вида: не переключать у самой границы
      if (!(this.lastDrawT !== undefined && t - this.lastDrawT > 0 && t - this.lastDrawT < .1)) { this.lastV = null; this.lastFacing = null; }
      if (this.lastV && !p.moving && a0 > B[this.lastV][0] - .12 && a0 < B[this.lastV][1] + .12) view = this.lastV; this.lastV = view; }
    // гистерезис стороны (приёмка 2026-12-04: сидящий «дёргается то влево, то вправо»): сторону меняем, только если герой ясно повернулся (> 15° от камеры) и не раньше чем через 1.2 с
    { const dr = face.x * right.x + face.z * right.z; if (this.lastFacing && (Math.abs(dr) < .34 || t - (this.facingT ?? -9) < 2.0) && !p.moving) facing = this.lastFacing; if (facing !== this.lastFacing) { this.lastFacing = facing; this.facingT = t; } }
    const key = view + facing; if (key !== this.lastView) { this.lastView = key; this.viewT = t; }
    const turnSq = .02 * Math.sin(clamp((t - this.viewT) / .25) * Math.PI);          // перенос веса при смене вида (мягче)
    // лицо доворачивается плавно внутри вида (замечание 2026-12-05: смена вида «бьёт по глазам»): к границе вида лицо уже почти там, где будет в соседнем — скачок мал
    const faceAng = Math.acos(clamp(face.x * toCam.x + face.z * toCam.z, -1, 1)), fs = facing || 1;
    const turnC = view === 'front' ? fs * .28 * clamp(faceAng / .42) : view === 'threeQuarter' ? fs * .22 * ((faceAng - .78) / .73) : 0;
    // поза тела
    let pose;
    if (p.moving) { const st = stepPose(this.char, 0, { view, facing, stride: s.stride ?? 210 }), cyc = st.adv * u;   // длина цикла шага в метрах
      const sp = stepPose(this.char, p.dist / cyc, { view, facing, stride: s.stride ?? 210 }), g = gait(this.char, 'walk', p.dist / cyc, { view, facing });
      pose = { view, facing, ...sp.pose, arms: g.arms }; }
    else if (s.sit) { const f = facing || 1, hy = S.rig.hipY, hx = (floorSit ? [40 * f, 168 * f] : [-70 * f, 130 * f]).sort((a, b) => a - b);   // кисти: левому плечу — левая цель (иначе руки крест-накрест)
      pose = { view: view === 'front' || view === 'back' ? 'threeQuarter' : view, facing: f, stance: (floorSit ? 'floor' : 'sit') + (f > 0 ? 'R' : 'L'), arms: floorSit ? [{ to: [hx[0], hy - 60] }, { to: [hx[1], hy - 66] }] : [{ to: [hx[0], hy - 20] }, { to: [hx[1], hy - 14] }] }; }
    else pose = { ...gait(this.char, 'stand', t * .25 + this.seed, { view, facing }), sq: turnSq };
    pose.turn = (pose.turn || 0) + turnC;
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
    // эмоции перетекают (ресёрч поз 2026-12-05: мгновенная смена ключа — главная причина «деревянности»): числа и брови смешиваются за .3 с, глаза/рот меняются в середине перехода
    let e = {}, ePrev = {}, te0 = -9; for (const [te, v] of this.emo) if (t >= te) { ePrev = e; e = v; te0 = te; }
    const kb = ease((t - te0) / .3), NUM = ['lean', 'tilt', 'rot', 'headDy', 'sq', 'bob', 'turn', 'flush', 'sweat', 'tears', 'crouch', 'shrug', 'hipDx', 'hunch'];
    const em = { ...(kb < .5 ? ePrev : {}), ...(kb < .5 ? {} : e) }; for (const f of NUM) if (f in e || f in ePrev) em[f] = (ePrev[f] ?? 0) + ((e[f] ?? 0) - (ePrev[f] ?? 0)) * kb;
    if (e.brows || ePrev.brows) { const a = ePrev.brows || [0, 0], b = e.brows || [0, 0]; em.brows = [a[0] + (b[0] - a[0]) * kb, a[1] + (b[1] - a[1]) * kb]; }
    const speaking = this.words.some(w => t >= w.start - .03 && t < w.end + .03);
    Object.assign(pose, em); if (speaking) pose.mouth = talkMouth(t, ['open', 'O', 'smile', 'flat', 'open'], this.seed).mouth;
    // живость (ресёрч поз): дыхание 0.25 Гц (1 Гц после усилия — breath в эмоции), микронаклон головы, кивки на ударных словах, жест рукой во время речи
    if (this.life !== false && !p.moving) { const br = em.breath ?? .25, nz = (f, o) => Math.sin(t * f + this.seed * o) * .6 + Math.sin(t * f * 2.3 + this.seed * o * 1.7) * .4;
      pose.sq = (pose.sq || 0) + .012 * Math.sin(t * Math.PI * 2 * br) * (br > .5 ? 2 : 1);
      pose.tilt = (pose.tilt || 0) + .035 * nz(.7, 3);
      if (!s.sit) pose.hipDx = (pose.hipDx || 0) + 9 * Math.tanh(2.5 * Math.sin(t * .31 + this.seed * 2.1));   // перенос веса с ноги на ногу, медленно
      if (speaking) { const w = this.words.find(w => t >= w.start - .03 && t < w.end + .03), u = w ? clamp((t - w.start) / Math.max(.12, w.end - w.start)) : 0; pose.headDy = (pose.headDy || 0) + 6 * Math.sin(u * Math.PI); pose.tilt += .04 * Math.sin(u * Math.PI) * (this.seed % 2 ? 1 : -1); }
      const armBusy = this.armKeys.some(([a, b]) => t >= a - .3 && t < b + .3);
      if (!armBusy && !s.sit && this.gesture !== false) { let g = 0; for (const w of this.words) { const d = t - w.start; if (d > -.35 && d < (w.end - w.start) + .6) g = Math.max(g, ease((d + .35) / .35) * (1 - ease((d - (w.end - w.start) - .2) / .4))); }
        if (g > .01) { const i = this.seed % 2, base = pose.arms || [{}, {}], A = base[i] || {}, from = A.from || S.rig.sh[i], rest = A.to || [from[0] + (i ? 1 : -1) * -15, from[1] + 215];
          const beat = Math.sin(t * 7.5 + this.seed) * 10 * g, tgt = [from[0] + (i ? 1 : -1) * 70, from[1] + 120 + beat];
          const arms = [...base]; arms[i] = { ...A, to: clampHand(from, [rest[0] + (tgt[0] - rest[0]) * g, rest[1] + (tgt[1] - rest[1]) * g], S.rig.armL), layer: 'front' }; pose.arms = arms; } } }
    pose.blink = blinkAt(t + this.seed * .7, this.seed) ? 1 : 0;
    // рисуем риг на холст
    // плавный поворот (2026-12-05): смена вида — наплыв со старого кадра за .25 с и лёгкое сжатие по ширине, как разворот карточки
    const x = this.ctx;
    const contiguous = this.lastDrawT !== undefined && t - this.lastDrawT > 0 && t - this.lastDrawT < .1;   // перескок времени или склейка — без наплыва (иначе всплывал кадр из другой сцены)
    if (!contiguous) { this.hasPrev = false; this.lastV = null; }
    if (this.viewT === t && contiguous) { if (!this.prevC) { this.prevC = document.createElement('canvas'); this.prevC.width = CW; this.prevC.height = CH; } const pc = this.prevC.getContext('2d'); pc.clearRect(0, 0, CW, CH); pc.drawImage(x.canvas, 0, 0); this.hasPrev = true; }
    const kv = clamp((t - (this.viewT ?? -9)) / .14), squash = 1;   // короткий наплыв без сжатия
    x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, CW, CH);
    if (this.hasPrev && kv < 1) { x.globalAlpha = 1 - ease(kv); x.drawImage(this.prevC, 0, 0); x.globalAlpha = ease(kv); }
    x.translate(CW / 2, FEET_Y); x.scale(squash, 1); this.char.draw(x, pose); x.globalAlpha = 1; this.tex.needsUpdate = true; this.lastDrawT = t;
    this.state = { view, facing, speaking, moving: p.moving };
    this._lampUpdate(cam);
  }
}
// готовый предмет: рация у щеки (кисть держит снизу)
export const radioProp = (c, S, h) => { c.save(); c.translate(h[0], h[1]); c.fillStyle = '#2a2b33'; c.strokeStyle = S.colors.ink; c.lineWidth = 5; c.lineJoin = 'round'; c.beginPath(); c.roundRect(-19, -84, 38, 84, 7); c.fill(); c.stroke();
  c.beginPath(); c.moveTo(10, -84); c.lineTo(10, -128); c.lineWidth = 9; c.lineCap = 'round'; c.stroke(); c.fillStyle = '#58c08a'; c.fillRect(-11, -72, 22, 14); c.restore(); };
