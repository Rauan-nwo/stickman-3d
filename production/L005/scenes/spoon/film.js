// spoon/film.js — L005 3D: «одна серебряная ложка под лампой» (сквозной предмет: хук гл. 0, передышка гл. 6, финал гл. 14).
// Мир 1 — стол (метры, столешница y = 0): тёмное дерево, одна низкая лампа-купол (тёплый конус в дымке, мягкая тень предмета),
//   вокруг темнота (столешница 20 × 20 м — края не видно). Предметы — серебро (металл с отражениями) с контуром тушью:
//   ложка, кольцо, монета (без надписей и чужого рельефа), слитки (гора — InstancedMesh, 16 ярусов, ~1200 шт., кладка вперекрёст).
// Мир 2 — кухонный ящик (передышка moneyman): шкаф с ящиком, лоток со столовым серебром (ложки, вилки, ножи); рука ведущего —
//   insertArm из film/act.js (та же рука-рукав moneyman, что во вставках 2D), ложка в кисти — 3D-предмет под кистью.
// --set shot=… (секунды от начала клипа; --set key='гл|начало текста' — dur и события из animatic/timing.json):
//   hook    — предмет под лампой (obj=spoon|ring|coin), наезд → стоп (tStop) → рывок (snap); на tFlash лампа вспыхивает (одно событие);
//             --set obj2=coin tSwap=… — предмет сменяется другим (ложка → монета) со вспышкой-бликом.
//   all     — «ALL OF IT»: монета под лампой; с tAll слитки ложатся ярусами (по ярусу — от края к центру), монета едет на вершине,
//             камера отъезжает и поднимается (tStop), в конце видны гора целиком и лампа.
//   finale  — одна ложка под лампой, медленный отъезд; tFlash — вспышка лампы, tOut — свет медленно гаснет (без мигания).
//   drawer  — ящик выдвигается (tOpen), ложки блестят (tGlint), рука берёт ложку (tTake) и поднимает её.
//   put     — обратный вариант: рука кладёт ложку (tPut), уходит, ящик задвигается (tClose).
// Прочие: --set obj=…, title='ALL OF IT' (подпись поверх, по умолчанию нет), camT=…
import { THREE, V, clamp, lerp, E } from 'engine';
import { times, num, camPath, rnd, paint, emit, glow, setRes, canvasT, inkHull, hullGeo, caption, sstep, MPU, PI } from '../kit5.js';
import { softTex } from 'engine/core/textures.js';
import { lightCone } from 'engine';
import { moneyman } from '../../film/chars_L5.js';
import { insertArm, overShoulder } from '../../film/act.js';

const SHOTS = {
  hook: { dur: 3, ev: { tFlash: 1.6, tStop: 1.7, tSwap: -1 }, snap: 1.75 },
  all: { dur: 4.2, ev: { tAll: .45, tStop: 3.3 }, snap: null },
  finale: { dur: 5, ev: { tFlash: .5, tStop: 4.6, tOut: -1 }, snap: null },
  drawer: { dur: 4.5, ev: { tOpen: .3, tGlint: 1.1, tTake: 2.6, tStop: 4.2 }, snap: null },
  put: { dur: 4.5, ev: { tPut: 1.5, tClose: 2.9, tStop: 4.2 }, snap: null },
};
const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), S3 = new THREE.Vector3(), P3 = new THREE.Vector3(), E3 = new THREE.Euler();

// ---------------------------------------------------------------- предметы
function silverMat(stage, o = {}) { return new THREE.MeshStandardMaterial({ color: 0xd8dce4, metalness: 1, roughness: .24, envMap: stage.envTex, envMapIntensity: .55, ...o }); }
const withInk = (m, px = 2.2) => { m.add(new THREE.Mesh(hullGeo(m.geometry), inkHull(px))); return m; };
// ложка лежит на столе: черпало (низ полусферы касается стола) + ручка-полоса, поднятая у шейки, кончик на столе. Длина 0.18 м, ось — +z
// столовая ложка ≈ 17 см (ревью Рауана: «плоский диск с планкой» — переделано):
//   черпало — оболочка-тело вращения с толщиной ~1.2 мм (овал 4.2 × 6.6 см, глубина 9.5 мм): выпуклое снаружи, вогнутое внутри, ободок;
//   ручка — протяжка скруглённого сечения вдоль изогнутой оси: тонкая шейка поднимается от черпала, ручка к концу шире (1.35 см)
//   и скруглена, кончик касается стола; контактная тень под ложкой. Ось ложки — +z (черпало в начале координат).
function bowlGeo() {
  const prof = [[0, 0], [.3, .0006], [.55, .0022], [.75, .0045], [.9, .007], [.98, .0088], [1, .0095], [.985, .0103], [.95, .0096], [.85, .0074], [.68, .005], [.45, .003], [.2, .0018], [0, .0015]];
  const g = new THREE.LatheGeometry(prof.map(([r, y]) => new THREE.Vector2(r, y)), 56); g.scale(.021, 1, .033); g.computeVertexNormals(); return g;
}
function handleGeo() {
  const S = 60, N = 18, L = .135, z0 = .029;
  const bez = (p0, p1, p2, p3, u) => { const a = 1 - u; return a * a * a * p0 + 3 * a * a * u * p1 + 3 * a * u * u * p2 + u * u * u * p3; };
  const Y = u => bez(.0088, .0175, .011, .0024, u), Z = u => z0 + L * u;
  const Wd = u => { let w = u < .2 ? lerp(.0068, .0058, u / .2) : lerp(.0058, .0135, E.inOutSine(clamp((u - .2) / .62))); if (u > .86) w *= Math.sqrt(Math.max(.02, 1 - Math.pow((u - .86) / .14, 2))); return w; };
  const Ht = u => lerp(.0019, .0026, clamp(u / .5));
  const pos = [], idx = [];
  for (let i = 0; i <= S; i++) { const u = i / S, du = 1e-3, ty = Y(Math.min(1, u + du)) - Y(Math.max(0, u - du)), tz = Z(Math.min(1, u + du)) - Z(Math.max(0, u - du)), tl = Math.hypot(ty, tz) || 1;
    const ny = tz / tl, nz = -ty / tl, w = Wd(u), h = Ht(u);                          // нормаль к оси в плоскости yz (вверх)
    for (let k = 0; k < N; k++) { const a = k / N * 2 * PI, c = Math.cos(a), sn = Math.sin(a), cx = Math.sign(c) * Math.pow(Math.abs(c), .55), sy = Math.sign(sn) * Math.pow(Math.abs(sn), .8);
      pos.push(cx * w / 2, Y(u) + ny * sy * h / 2, Z(u) + nz * sy * h / 2); } }
  for (let i = 0; i < S; i++) for (let k = 0; k < N; k++) { const a = i * N + k, b = i * N + (k + 1) % N, c = (i + 1) * N + k, d = (i + 1) * N + (k + 1) % N; idx.push(a, c, b, b, c, d); }
  const c0 = pos.length / 3; pos.push(0, Y(0), Z(0)); for (let k = 0; k < N; k++) idx.push(c0, k, (k + 1) % N);           // торец шейки (внутри черпала)
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
let _bowlG = null, _handleG = null;
function makeSpoon(stage, mat, sc = 1) {
  const g = new THREE.Group(); g.scale.setScalar(sc);
  const m = silverMat(stage, { color: 0xaab0bc, roughness: .42, metalness: .85, envMapIntensity: .32, side: THREE.DoubleSide });   // мягкие блики, без выжженного пятна
  const bowl = new THREE.Mesh(_bowlG ||= bowlGeo(), m); g.add(bowl);
  { const og = new THREE.LatheGeometry([[0, 0], [.3, .0006], [.55, .0022], [.75, .0045], [.9, .007], [.98, .0088], [1, .0098], [0, .0098]].map(([r, y]) => new THREE.Vector2(r, y)), 56); og.scale(.021, 1, .033);
    bowl.add(new THREE.Mesh(hullGeo(og), inkHull(1.7))); }   // контур — по внешней (сплошной) форме черпала: у тонкой оболочки контур изнутри давал бы пятна
  const handle = new THREE.Mesh(_handleG ||= handleGeo(), m); g.add(withInk(handle, 1.5));
  bowl.castShadow = handle.castShadow = true;
  const sh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: softTex(), color: 0x000000, transparent: true, opacity: .42, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 }));
  sh.rotation.x = -PI / 2; sh.position.set(0, .0006, .07); sh.scale.set(.05, .2, 1); sh.renderOrder = 1; g.add(sh);   // контактная тень
  g.userData.grip = V(0, .004, .152);                   // точка хвата (конец ручки), в осях ложки
  g.userData.bowl = V(0, .007, 0);
  return g;
}
function makeCoin(stage, mat) {
  const face = canvasT(256, 256, (x, w, h) => { const gr = x.createRadialGradient(110, 100, 10, 128, 128, 128); gr.addColorStop(0, '#ffffff'); gr.addColorStop(1, '#a8adb8'); x.fillStyle = gr; x.fillRect(0, 0, w, h);
    x.strokeStyle = 'rgba(60,64,74,.65)'; x.lineWidth = 6; x.beginPath(); x.arc(128, 128, 118, 0, 7); x.stroke(); x.lineWidth = 3; x.beginPath(); x.arc(128, 128, 100, 0, 7); x.stroke();
    x.fillStyle = 'rgba(60,64,74,.55)'; for (let i = 0; i < 13; i++) { const a = i / 13 * 2 * PI - PI / 2; x.beginPath(); x.arc(128 + Math.cos(a) * 110, 128 + Math.sin(a) * 110, 4, 0, 7); x.fill(); }
    x.beginPath(); for (let i = 0; i < 10; i++) { const a = i / 10 * 2 * PI - PI / 2, r = i % 2 ? 26 : 58; i ? x.lineTo(128 + Math.cos(a) * r, 128 + Math.sin(a) * r) : x.moveTo(128 + Math.cos(a) * r, 128 + Math.sin(a) * r); } x.closePath(); x.lineWidth = 5; x.stroke(); });
  const m = new THREE.Mesh(new THREE.CylinderGeometry(.019, .019, .0028, 56), [mat, silverMat(stage, { map: face, roughness: .3 }), mat]); m.position.y = .0014; withInk(m, 1.8);
  const g = new THREE.Group(); g.add(m); return g;
}
function makeRing(stage, mat) {
  const g = new THREE.Group(), r = new THREE.Mesh(new THREE.TorusGeometry(.0105, .0028, 18, 48), silverMat(stage, { roughness: .38, envMapIntensity: .35 })); r.rotation.set(-.12, .35, 0); r.position.y = .0133; g.add(withInk(r, 1.6)); return g;   // кольцо стоит на ребре — читается кольцом, а не бликом
}
function ingotGeo(w = .12, h = .06, l = .26) {
  const g = new THREE.BoxGeometry(w, h, l), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) if (p.getY(i) > 0) { p.setX(i, p.getX(i) * .74); p.setZ(i, p.getZ(i) * .88); }
  g.computeVertexNormals(); return g;
}

// ---------------------------------------------------------------- мир 1: стол и лампа
function buildTable(stage, LAMP_Y = 1.45) {
  setRes(stage.W, stage.H);
  const G = new THREE.Group(); stage.add(G); const R = rnd(5);
  const woodT = canvasT(1024, 1024, (x, w, h) => { x.fillStyle = '#4a2818'; x.fillRect(0, 0, w, h); const r = rnd(8);
    for (let i = 0; i < 260; i++) { const y = r() * h; x.strokeStyle = `rgba(${r() < .5 ? '30,14,6' : '120,70,36'},${.12 + r() * .14})`; x.lineWidth = 1 + r() * 4; x.beginPath(); x.moveTo(0, y); for (let k = 1; k <= 8; k++) x.lineTo(k * w / 8, y + Math.sin(k * 1.3 + i) * 6 + (r() - .5) * 4); x.stroke(); }
    for (let k = 0; k < 4; k++) { x.fillStyle = 'rgba(20,8,2,.35)'; x.fillRect(0, k * h / 4, w, 3); } });
  woodT.wrapS = woodT.wrapT = THREE.RepeatWrapping; woodT.repeat.set(10, 10);
  const top = new THREE.Mesh(new THREE.PlaneGeometry(20, 20), new THREE.MeshStandardMaterial({ map: woodT, roughness: .5, metalness: 0, envMap: stage.envTex, envMapIntensity: .04 }));
  top.rotation.x = -PI / 2; top.receiveShadow = true; G.add(top);
  // лампа-купол: эмаль снаружи тёмно-зелёная, внутри светлая; лампочка; шнур вверх
  const L = new THREE.Group(); L.position.set(0, LAMP_Y, 0); G.add(L);
  const prof = [[.27, 0], [.26, .03], [.21, .1], [.13, .17], [.05, .21], [.03, .24]].map(([r, y]) => new THREE.Vector2(r, y));
  const shade = new THREE.Mesh(new THREE.LatheGeometry(prof, 48), paint(0x23402e, { amp: .04, side: THREE.FrontSide })); L.add(shade); withInk(shade, 3);
  const inner = new THREE.Mesh(new THREE.LatheGeometry(prof.map(v => new THREE.Vector2(v.x * .985, v.y + .004)), 48), new THREE.MeshBasicMaterial({ color: 0xfff0d0, side: THREE.BackSide, toneMapped: false })); L.add(inner);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(.055, 18, 12), new THREE.MeshBasicMaterial({ color: 0xfff6dc, toneMapped: false })); bulb.position.y = .06; L.add(bulb);
  const cord = new THREE.Mesh(new THREE.CylinderGeometry(.006, .006, 3, 6), new THREE.MeshBasicMaterial({ color: 0x0a0a0c })); cord.position.y = 1.74; L.add(cord);
  const halo = glow(L, V(0, .02, 0), { size: .5, color: 0xffc070, opacity: .5 });
  const spot = new THREE.SpotLight(0xffd0a0, 2.0, 6, .8, .7, 1.2); spot.position.set(0, LAMP_Y + .04, 0); spot.target.position.set(0, 0, 0); spot.castShadow = true;
  spot.shadow.mapSize.set(2048, 2048); spot.shadow.bias = -.0004; spot.shadow.normalBias = .01; spot.shadow.camera.near = .2; spot.shadow.camera.far = 3; spot.shadow.radius = 3; G.add(spot, spot.target);
  const cone = lightCone(G, { top: V(0, LAMP_Y - .02, 0), floorY: 0, r0: .24, r1: .45 + .42 * LAMP_Y, color: [1, .82, .55], aTop: .05, aBottom: .03 }); cone.material.side = THREE.DoubleSide;
  const hemi = new THREE.HemisphereLight(0x5a6a9a, 0x1a0e08, .22); G.add(hemi);
  // светлое пятно на столе (усиление круга света: мягкий край, как на рисованных плейтах)
  const pool = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 2.6), new THREE.MeshBasicMaterial({ map: canvasT(128, 128, (x, w, h) => { const g = x.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); g.addColorStop(0, 'rgba(255,190,120,.12)'); g.addColorStop(.6, 'rgba(255,160,90,.04)'); g.addColorStop(1, 'rgba(255,160,80,0)'); x.fillStyle = g; x.fillRect(0, 0, w, h); }), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  pool.rotation.x = -PI / 2; pool.position.y = .002; G.add(pool);
  // пылинки в луче — ровные (без мерцания), медленный дрейф задаётся временем
  const dN = 70, dust = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 6, 4), new THREE.MeshBasicMaterial({ color: 0xffe0b0, transparent: true, opacity: .55, toneMapped: false, depthWrite: false }), dN); dust.frustumCulled = false; G.add(dust);
  const dP = Array.from({ length: dN }, () => ({ a: R() * 2 * PI, r: Math.sqrt(R()) * Math.min(.55, LAMP_Y * .5), y: .2 + R() * Math.max(.3, LAMP_Y - .35),   // пылинки — в луче под лампой (не у объектива)
    s: .0025 + R() * .002, w: .2 + R() * .3, ph: R() * 6 }));
  const look = { bg: 0x05060a, fogColor: 0x0a0b12, fogDensity: .09, exposure: 1, bloom: .35, bloomRadius: .45, bloomThreshold: .9, dof: false, vignette: 1, near: .01, far: 60,
    grade: { sat: .98, tint: [1.03, 1, .95], lift: [.012, .01, .016], contrast: 1.06 } };
  return {
    group: G, look, spot,
    setLamp(k) { spot.intensity = 2.0 * Math.pow(LAMP_Y / 1.45, 1.2) * k; inner.material.color.setRGB(Math.min(1.6, k), Math.min(1.5, .94 * k), Math.min(1.4, .82 * k)); bulb.material.color.setRGB(Math.min(2, k), Math.min(2, .96 * k), Math.min(2, .86 * k)); halo.material.opacity = .5 * clamp(k); cone.setAlpha(clamp(k, 0, 1.6)); pool.material.opacity = clamp(k); hemi.intensity = .22 * (.35 + .65 * clamp(k)); dust.material.opacity = .55 * clamp(k); },   // пылинки видны только в луче
    tick(t) { for (let i = 0; i < dN; i++) { const p = dP[i], a = p.a + t * .08 * p.w; M4.makeScale(p.s, p.s, p.s).setPosition(Math.cos(a) * p.r, p.y + .03 * Math.sin(t * .4 + p.ph), Math.sin(a) * p.r); dust.setMatrixAt(i, M4); } dust.instanceMatrix.needsUpdate = true; },
  };
}
// гора слитков: ярусы вперекрёст, от края к центру; slots[i] = { M (итог), t0 (появление), layer }; centerT[k] — когда лёг центр яруса k
function buildPile(G, stage, { S0 = 2.6, inset = .07, H = .06 } = {}) {
  const geo = ingotGeo(.12, H, .26), slots = [], R = rnd(23);
  let k = 0;
  for (let S = S0; S > .34; S -= 2 * inset, k++) {
    const nl = Math.floor(S / .27), na = Math.floor(S / .126), rot = k % 2 ? PI / 2 : 0, layer = [];
    for (let i = 0; i < nl; i++) for (let j = 0; j < na; j++) {
      const u = (i - (nl - 1) / 2) * .27, v = (j - (na - 1) / 2) * .126, [x, z] = rot ? [u, v] : [v, u];
      layer.push({ x: x + (R() - .5) * .008, z: z + (R() - .5) * .008, y: k * H + H / 2, ry: rot + (R() - .5) * .04, d: Math.hypot(x, z) });
    }
    layer.sort((a, b) => a.d - b.d + (R() - .5) * .25);     // от центра к краю (у объектива слитки появляются последними, камера уже отъехала)
    layer.forEach(s => { s.layer = k; slots.push(s); });
  }
  const N = slots.length, nLayers = k;
  const mesh = new THREE.InstancedMesh(geo, paint(0xc4cad6, { amp: .03, emissive: 0x10141c }), N)   // слитки — cel, как в хранилище (металл давал белую засветку горы)
  , hull = new THREE.InstancedMesh(hullGeo(geo), inkHull(1.6), N);
  mesh.frustumCulled = hull.frustumCulled = false; mesh.castShadow = true; mesh.receiveShadow = true; G.add(mesh, hull);
  return {
    N, nLayers, H, slots,
    set(t, tAll, D = 2.3) {
      const centerT = new Array(nLayers).fill(1e9);
      for (let i = 0; i < N; i++) {
        const s = slots[i], t0 = tAll + D * Math.pow(i / N, .9), q = t - t0;
        if (tAll == null || q <= 0) { M4.makeScale(0, 0, 0); mesh.setMatrixAt(i, M4); hull.setMatrixAt(i, M4); continue; }
        const f = clamp(q / .14), y = s.y + .22 * (1 - E.inCubic(f)), sc = clamp(q / .05) * .7 + .3 * clamp(q / .14);
        E3.set(0, s.ry, 0); Q.setFromEuler(E3); M4.compose(P3.set(s.x, y, s.z), Q, S3.set(sc, sc, sc)); mesh.setMatrixAt(i, M4); hull.setMatrixAt(i, M4);
      }
      mesh.instanceMatrix.needsUpdate = true; hull.instanceMatrix.needsUpdate = true;
    },
    // высота вершины в центре к моменту t (когда лёг центр яруса — монета поднимается на него)
    topAt(t, tAll, D = 2.3) { if (tAll == null) return 0; let h = 0; for (let i = 0; i < N; i++) { const s = slots[i]; if (s.d < .16) { const t0 = tAll + D * Math.pow(i / N, .9) + .14; h = Math.max(h, (s.layer + 1) * H * sstep(t, t0, .08)); } } return h; },
  };
}

// ---------------------------------------------------------------- мир 2: кухонный ящик
function buildDrawer(stage, smat) {
  setRes(stage.W, stage.H);
  const G = new THREE.Group(); G.position.set(40, 0, 0); stage.add(G);
  const cream = paint(0xd8c49a, { amp: .05 }), dark = paint(0x3a2a1e, { amp: .05 }), trayM = paint(0xc89a62, { amp: .06 });
  const counter = new THREE.Mesh(new THREE.BoxGeometry(3.2, .04, .7), paint(0x2e4a3c, { amp: .05 })); counter.position.set(0, .02, -.05); G.add(withInk(counter, 2.4));
  // фасад шкафа с проёмом под ящик (проём: x −.32….32, y −.22…−.05)
  const face = (w, h, x, y) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, .03), cream); m.position.set(x, y, .3); G.add(withInk(m, 2.2)); };
  face(1.28, .17, -.96, -.135); face(1.28, .17, .96, -.135); face(3.2, .03, 0, -.025 + .0); face(3.2, .7, 0, -.57);
  for (const x of [-1.6, -.33, .33, 1.6]) { const m = new THREE.Mesh(new THREE.BoxGeometry(.02, .9, .02), dark); m.position.set(x, -.45, .316); G.add(m); }
  const back = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 1.4), paint(0x5a6a5a, { amp: .06 })); back.position.set(0, .7, -.4); G.add(back);          // стена с плиткой
  const tileT = canvasT(256, 256, (x, w, h) => { x.fillStyle = '#7a8a74'; x.fillRect(0, 0, w, h); x.strokeStyle = '#4a5646'; x.lineWidth = 4; for (let i = 0; i <= 4; i++) { x.beginPath(); x.moveTo(i * 64, 0); x.lineTo(i * 64, h); x.stroke(); x.beginPath(); x.moveTo(0, i * 64); x.lineTo(w, i * 64); x.stroke(); } });
  tileT.wrapS = tileT.wrapT = THREE.RepeatWrapping; tileT.repeat.set(10, 4.4); back.material = paint(0xffffff, { map: tileT, amp: .04 });
  // ящик: передняя панель с латунной ручкой, короб, лоток с отделениями; всё в группе drawer (выдвигается по +z)
  const D = new THREE.Group(); D.position.set(0, -.135, 0); G.add(D);
  const front = new THREE.Mesh(new THREE.BoxGeometry(.64, .17, .03), cream); front.position.set(0, 0, .315); D.add(withInk(front, 2.4));
  const knob = new THREE.Mesh(new THREE.SphereGeometry(.018, 16, 12), paint(0xe0b04a, { emissive: 0x2a1a04 })); knob.position.set(0, .01, .345); D.add(withInk(knob, 1.6));
  const box = (w, h, d, x, y, z, m = trayM) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); D.add(withInk(b, 1.6)); };
  box(.6, .012, .56, 0, -.07, .02); box(.012, .12, .56, -.3, -.015, .02); box(.012, .12, .56, .3, -.015, .02); box(.6, .12, .012, 0, -.015, -.26);
  for (const x of [-.155, 0, .15]) box(.01, .05, .5, x, -.04, .02, paint(0xb88a52));
  // столовое серебро: ложки (левое отделение), вилки, ножи, чайные ложки
  const spoons = [];
  const put = (obj, x, y, z, ry = 0) => { obj.position.set(x, y, z); obj.rotation.y = ry; D.add(obj); return obj; };
  for (let i = 0; i < 4; i++) spoons.push(put(makeSpoon(stage, smat, 1.2), -.225 + (i % 2) * .03 - .015, -.063 + i * .005, -.07 + (i % 2) * .01, (i % 2 ? .04 : -.04)));
  const fork = () => { const g = new THREE.Group(), sh = new THREE.Shape(); sh.moveTo(-.0035, 0); sh.lineTo(-.0045, .12); sh.lineTo(-.011, .13); sh.lineTo(-.011, .175); sh.lineTo(-.007, .175); sh.lineTo(-.007, .145); sh.lineTo(-.003, .145); sh.lineTo(-.003, .178); sh.lineTo(.001, .178); sh.lineTo(.001, .145); sh.lineTo(.005, .145); sh.lineTo(.005, .178); sh.lineTo(.009, .178); sh.lineTo(.011, .13); sh.lineTo(.0045, .12); sh.lineTo(.0035, 0); sh.closePath();
    const geo = new THREE.ExtrudeGeometry(sh, { depth: .002, bevelEnabled: false }); geo.rotateX(-PI / 2); const m = new THREE.Mesh(geo, smat); g.add(withInk(m, 1.4)); return g; };
  const knife = () => { const g = new THREE.Group(), sh = new THREE.Shape(); sh.moveTo(-.006, 0); sh.lineTo(-.007, .09); sh.lineTo(-.009, .2); sh.quadraticCurveTo(0, .215, .006, .19); sh.lineTo(.006, .09); sh.lineTo(.006, 0); sh.closePath();
    const geo = new THREE.ExtrudeGeometry(sh, { depth: .003, bevelEnabled: false }); geo.rotateX(-PI / 2); const m = new THREE.Mesh(geo, smat); g.add(withInk(m, 1.4)); return g; };
  for (let i = 0; i < 4; i++) put(fork(), -.078 + (i % 2) * .028 - .012, -.063 + i * .004, .12, PI + (i % 2 ? .03 : -.03));
  for (let i = 0; i < 3; i++) put(knife(), .075 + i * .02 - .02, -.063 + i * .004, .12, PI);
  for (let i = 0; i < 4; i++) { const s = makeSpoon(stage, smat); s.scale.setScalar(.75); put(s, .225 + (i % 2) * .025 - .012, -.063 + i * .004, -.04, .05); }
  // свет кухни: тёплая лампа сверху слева (нуар: одно направление)
  const key = new THREE.SpotLight(0xffd8a8, 3.2, 5, .7, .6, 1.2); key.position.set(-.6, 1.4, .9); key.target.position.set(0, -.15, .2); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -.0004; G.add(key, key.target);
  const fill = new THREE.HemisphereLight(0x6a7aa8, 0x1a120a, .45); G.add(fill);
  const look = { bg: 0x07080c, fogColor: 0x0a0b12, fogDensity: .06, exposure: 1, bloom: .4, bloomRadius: .45, bloomThreshold: .85, dof: false, vignette: 1, near: .01, far: 40,
    grade: { sat: .98, tint: [1.03, 1, .95], lift: [.012, .01, .016], contrast: 1.06 } };
  return { group: G, look, drawer: D, spoons, origin: G.position.clone() };
}

// ---------------------------------------------------------------- мир 2, вариант v2 (--set drawer=v2; гл. 6 L005, ревью ведущего S11: «плоский ящик, ложки-палочки,
//   огромная зелёная рука»): деревянный кухонный ящик — фасад с филёнкой и латунной скобой, бортики, лоток с бархатной (тёмно-синей) выстилкой
//   и деревянными перегородками; столовые ложки новой модели крупно (5 штук в левом отделении), вилки, ножи; камера ближе.
//   Рука — moneyman через плечо (act.overShoulder: затылок с котелком и плечо в правом нижнем углу, рукав его пиджака, кисть с пальцами).
function buildDrawerV2(stage, smat) {
  setRes(stage.W, stage.H);
  const G = new THREE.Group(); G.position.set(40, 0, 0); stage.add(G);
  const woodT = (base, dark) => canvasT(256, 256, (x, w, h) => { x.fillStyle = base; x.fillRect(0, 0, w, h); const r = rnd(5);
    for (let i = 0; i < 46; i++) { x.strokeStyle = `rgba(${dark},${(.08 + r() * .12).toFixed(3)})`; x.lineWidth = 1 + r() * 3; x.beginPath(); const y0 = r() * h; x.moveTo(0, y0); x.bezierCurveTo(w * .3, y0 + (r() - .5) * 20, w * .7, y0 + (r() - .5) * 20, w, y0 + (r() - .5) * 10); x.stroke(); } });
  const wood = (base, dark, amp = .05) => paint(0xffffff, { map: woodT(base, dark), amp });
  const cabM = wood('#6a4a30', '30,18,8'), frontM = wood('#8a6038', '40,22,10'), sideM = wood('#a87c4e', '60,36,16'), feltM = paint(0x26344c, { amp: .1 }), divM = wood('#9a6e42', '50,30,12');
  const brass = paint(0xe0b04a, { emissive: 0x2a1a04 });
  const counter = new THREE.Mesh(new THREE.BoxGeometry(3.2, .04, .72), paint(0x2a2622, { amp: .06 })); counter.position.set(0, .02, -.04); G.add(withInk(counter, 2.4));
  const face = (w, h, x, y, m = cabM) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, .03), m); b.position.set(x, y, .3); G.add(withInk(b, 2.2)); return b; };
  face(1.28, .19, -.96, -.135); face(1.28, .19, .96, -.135); face(3.2, .03, 0, -.022); face(3.2, .7, 0, -.57);
  for (const x of [-.75, .75]) { const pn = new THREE.Mesh(new THREE.BoxGeometry(.5, .5, .012), wood('#5e4029', '30,18,8')); pn.position.set(x, -.58, .32); G.add(withInk(pn, 1.8));
    const hk = new THREE.Mesh(new THREE.CylinderGeometry(.008, .008, .09, 12), brass); hk.position.set(x + (x < 0 ? .22 : -.22), -.46, .335); G.add(withInk(hk, 1.4)); }
  const back = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 1.4), paint(0xffffff, { amp: .04 })); back.position.set(0, .7, -.4); G.add(back);
  const tileT = canvasT(256, 256, (x, w, h) => { x.fillStyle = '#6e7c6a'; x.fillRect(0, 0, w, h); x.strokeStyle = '#3e4a3c'; x.lineWidth = 4; for (let i = 0; i <= 4; i++) { x.beginPath(); x.moveTo(i * 64, 0); x.lineTo(i * 64, h); x.stroke(); x.beginPath(); x.moveTo(0, i * 64); x.lineTo(w, i * 64); x.stroke(); } });
  tileT.wrapS = tileT.wrapT = THREE.RepeatWrapping; tileT.repeat.set(10, 4.4); back.material = paint(0xffffff, { map: tileT, amp: .04 });
  const D = new THREE.Group(); D.position.set(0, -.135, 0); G.add(D);
  const front = new THREE.Mesh(new THREE.BoxGeometry(.64, .17, .03), frontM); front.position.set(0, 0, .315); D.add(withInk(front, 2.4));
  const fil = new THREE.Mesh(new THREE.BoxGeometry(.52, .1, .008), wood('#7a5432', '40,22,10')); fil.position.set(0, 0, .333); D.add(withInk(fil, 1.6));
  const bar = new THREE.Mesh(new THREE.CylinderGeometry(.007, .007, .16, 14), brass); bar.rotation.z = PI / 2; bar.position.set(0, .012, .362); D.add(withInk(bar, 1.5));
  for (const x of [-.075, .075]) { const post = new THREE.Mesh(new THREE.CylinderGeometry(.006, .006, .03, 10), brass); post.rotation.x = PI / 2; post.position.set(x, .012, .348); D.add(withInk(post, 1.2)); }
  const box = (w, h, d, x, y, z, m) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); D.add(withInk(b, 1.6)); return b; };
  box(.6, .012, .56, 0, -.07, .02, feltM);
  box(.014, .12, .56, -.3, -.015, .02, sideM); box(.014, .12, .56, .3, -.015, .02, sideM); box(.6, .12, .014, 0, -.015, -.26, sideM);
  for (const x of [-.12, .02, .15]) box(.012, .055, .52, x, -.037, .02, divM);
  const spoons = [], put = (obj, x, y, z, ry = 0) => { obj.position.set(x, y, z); obj.rotation.y = ry; D.add(obj); return obj; };
  for (let i = 0; i < 5; i++) spoons.push(put(makeSpoon(stage, smat, 1.12), .178 + i * .024, -.0625 + i * .0028, -.11 + (i % 2) * .012, (i % 2 ? .04 : -.03)));   // столовые ложки — в правом отделении (ближе к руке)
  const fork = () => { const g = new THREE.Group(), sh = new THREE.Shape(); sh.moveTo(-.0035, 0); sh.lineTo(-.0045, .12); sh.lineTo(-.011, .13); sh.lineTo(-.011, .175); sh.lineTo(-.007, .175); sh.lineTo(-.007, .145); sh.lineTo(-.003, .145); sh.lineTo(-.003, .178); sh.lineTo(.001, .178); sh.lineTo(.001, .145); sh.lineTo(.005, .145); sh.lineTo(.005, .178); sh.lineTo(.009, .178); sh.lineTo(.009, .13); sh.lineTo(.0045, .12); sh.lineTo(.0035, 0); sh.closePath();
    const geo = new THREE.ExtrudeGeometry(sh, { depth: .0025, bevelEnabled: false }); geo.rotateX(-PI / 2); const m = new THREE.Mesh(geo, smat); g.add(withInk(m, 1.4)); return g; };
  const knife = () => { const g = new THREE.Group(), sh = new THREE.Shape(); sh.moveTo(-.007, 0); sh.lineTo(-.008, .09); sh.lineTo(-.01, .2); sh.quadraticCurveTo(0, .218, .007, .19); sh.lineTo(.007, .09); sh.lineTo(.007, 0); sh.closePath();
    const geo = new THREE.ExtrudeGeometry(sh, { depth: .003, bevelEnabled: false }); geo.rotateX(-PI / 2); const m = new THREE.Mesh(geo, smat); g.add(withInk(m, 1.4)); return g; };
  for (let i = 0; i < 4; i++) put(fork(), -.07 + i * .026, -.063 + i * .003, .1, PI + (i % 2 ? .03 : -.03));
  for (let i = 0; i < 3; i++) put(knife(), .055 + i * .024, -.063 + i * .003, .1, PI);
  for (let i = 0; i < 3; i++) { const s2 = makeSpoon(stage, smat); s2.scale.setScalar(.8); put(s2, -.26 + i * .03, -.063 + i * .003, -.05, .04); }   // чайные — в левом
  const key = new THREE.SpotLight(0xffd8a8, 3.4, 5, .7, .6, 1.2); key.position.set(-.6, 1.4, .9); key.target.position.set(-.1, -.15, .2); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -.0004; G.add(key, key.target);
  G.add(new THREE.HemisphereLight(0x6a7aa8, 0x1a120a, .5));
  const look = { bg: 0x07080c, fogColor: 0x0a0b12, fogDensity: .06, exposure: 1, bloom: .35, bloomRadius: .45, bloomThreshold: .88, dof: false, vignette: 1, near: .01, far: 40,
    grade: { sat: .98, tint: [1.03, 1, .95], lift: [.012, .01, .016], contrast: 1.06 } };
  return { group: G, look, drawer: D, spoons, origin: G.position.clone(), v2: true };
}

export default {
  fps: 30, size: [1920, 1080],
  options: { shot: 'hook', dur: '', key: '', camT: '', obj: '', obj2: '', title: '', drawer: '', osx: '', osy: '' },   // drawer=v2 — новый ящик (по умолчанию прежний); osx/osy — сдвиг фигуры «через плечо»
  setup(stage, o) {
    const shot = SHOTS[o.shot] ? o.shot : 'hook', SP = SHOTS[shot], T = times(o, SP), DUR = T.dur;
    stage.renderer.toneMapping = THREE.NoToneMapping;
    stage.setVignette({ alpha: .62, color: '2,2,6', inner: .3, outer: .95, cy: .5 });
    const smat = silverMat(stage);
    let set, camera, update = () => {}, over = () => {};
    const title = o.title || '';
    if (shot !== 'drawer' && shot !== 'put') {
      const TB = buildTable(stage, shot === 'finale' ? .6 : 1.45); set = TB;   // финал: лампа ниже — ложка и абажур целиком в последнем кадре, ложка ≥ 12 % ширины
      TB.group.traverse(c => { if (c.isMesh && c.material && c.material.isMeshStandardMaterial) c.castShadow = true; });
      const objs = { spoon: makeSpoon(stage, smat), coin: makeCoin(stage, smat), ring: makeRing(stage, smat) };
      for (const [k, g] of Object.entries(objs)) { g.traverse(c => { if (c.isMesh && !c.material.isMeshBasicMaterial) c.castShadow = true; }); g.rotation.y = k === 'spoon' ? PI / 2 + .42 : 0; g.visible = false; TB.group.add(g); }   // ложка: ручка вбок, не на камеру (иначе черпало читается диском)
      objs.spoon.position.set(-.02, 0, -.06);
      if (shot === 'finale') objs.spoon.scale.setScalar(1.12);   // столовая ложка ~19 см
      const obj = objs[o.obj] ? o.obj : shot === 'all' ? 'coin' : 'spoon', obj2 = objs[o.obj2] ? o.obj2 : null;
      const pile = shot === 'all' ? buildPile(TB.group, stage) : null;
      const flare = t => (T.tFlash != null && T.tFlash >= 0 ? .85 * (t < T.tFlash ? 0 : t < T.tFlash + .06 ? (t - T.tFlash) / .06 : Math.exp(-(t - T.tFlash - .06) / .22)) : 0);
      const out = t => (T.tOut != null && T.tOut >= 0 ? 1 - .62 * E.inOutSine(clamp((t - T.tOut) / 1.1)) : 1);   // свет садится до ~40 %, не до черноты: последний кадр — ложка в тусклом круге
      update = t => {
        TB.setLamp((1 + flare(t)) * out(t));
        const sw = obj2 && T.tSwap >= 0 ? sstep(t, T.tSwap, .16) : 0;
        for (const k in objs) objs[k].visible = false;
        const a = objs[obj]; a.visible = sw < 1; a.scale.setScalar(1 - sw);
        if (obj2) { const b = objs[obj2]; b.visible = sw > 0; b.scale.setScalar(E.outBack(sw)); b.position.set(.035, 0, -.08); }   // в центре кадра ложки
        if (pile) { const t0 = T.tAll + .3; pile.set(t, t0, 2.1); a.position.y = pile.topAt(t, t0, 2.1); }   // слитки — когда камера уже отъехала от монеты (в упор слиток больше кадра)
      };
      // камеры
      if (shot === 'hook') {
        const K = { spoon: [{ p: [.085, .17, .29], at: [.035, 0, -.08], fov: 32 }, { p: [.075, .13, .2], at: [.035, .003, -.08], fov: 31 }],   // центр ложки (черпало + ручка)
          coin: [{ p: [.015, .1, .22], at: [0, .0, 0], fov: 28 }, { p: [.01, .08, .16], at: [0, .001, 0], fov: 28 }],
          ring: [{ p: [.01, .07, .16], at: [0, .003, 0], fov: 26 }, { p: [.005, .055, .12], at: [0, .004, 0], fov: 26 }] }[obj2 ? 'spoon' : obj];
        camera = camPath(K, { dur: DUR, tStop: T.tStop, snaps: [T.snap], zoom: .1, accel: .05, decel: .6 });
      } else if (shot === 'all') {
        // камера вне подножия горы (|z| > 1.4): монета крупно длинным фокусом, затем отъезд вверх-назад с раскрытием угла — слитки не растут вокруг объектива
        const K = [{ p: [.04, .45, 1.65], at: [0, .006, 0], fov: 7.5 }, { p: [.03, .8, 2.9], at: [0, .32, 0], fov: 24 }, { p: [0, 1.45, 4.7], at: [0, .62, 0], fov: 40 }];
        const fl = camPath(K, { dur: T.tStop - T.tAll, tStop: T.tStop - T.tAll, accel: .05, decel: .7, creep: .01 });
        camera = t => { const tt = t - T.tAll; if (tt < 0) { const c = fl(0); const z = 1 + .03 * (t / Math.max(.1, T.tAll)); return { ...c, fov: c.fov / z }; } return fl(tt); };
      } else {
        const K = [{ p: [.08, .15, .22], at: [.035, .003, -.08], fov: 32 }, { p: [.06, .3, .62], at: [.035, .1, -.08], fov: 36 }, { p: [.04, .44, 1.02], at: [.035, .27, -.08], fov: 40 }];   // конец пути: ложка ≥ 12 % ширины, абажур целиком
        camera = camPath(K, { dur: DUR, tStop: T.tStop, accel: .3, decel: .5, creep: 0 });
      }
      over = (t, f) => { if (title) caption(f.ctx, title, { y: 960, size: 72, k: shot === 'all' ? sstep(t, T.tAll + .2, .25) : 1 }); };
    } else {
      const DW = o.drawer === 'v2' ? buildDrawerV2(stage, smat) : buildDrawer(stage, smat); set = DW;
      const O = DW.origin, C = moneyman();
      const openAt = shot === 'drawer' ? t => E.outCubic(clamp((t - T.tOpen) / .5)) : t => 1 - E.inOutCubic(clamp((t - T.tClose) / .55));
      const taken = DW.v2 ? DW.spoons[4] : DW.spoons[3];                                       // верхняя ложка левого отделения
      const home = taken.position.clone(), homeR = taken.rotation.y;
      const W3 = p => p.clone().add(O);
      // путь кисти (мир): из-за правого нижнего края кадра -> к концу ручки -> вверх и к камере (drawer); обратный — put
      const gripLocal = () => taken.userData.grip.clone().multiplyScalar(taken.scale.x).applyAxisAngle(V(0, 1, 0), homeR).add(home);
      const offscreen = DW.v2 ? V(.55, .12, .78) : V(.62, -.02, .62), lifted = DW.v2 ? V(.3, .16, .62) : V(.0, .14, .56);
      let handW = null, holding = false;
      const pose = t => {
        const dz = .36 * openAt(t); DW.drawer.position.z = dz;
        const grip = W3(gripLocal().add(V(0, -.135, dz)));
        let hand, hold = false, tilt = 0;
        if (shot === 'drawer') {
          const a = sstep(t, T.tTake - .75, .75), b = sstep(t, T.tTake + .12, .55);
          hand = W3(offscreen).lerp(grip, a); if (b > 0) hand = grip.clone().lerp(W3(lifted), b); hold = t >= T.tTake; tilt = -1.0 * b;
        } else {
          const a = sstep(t, T.tPut - .7, .7), b = sstep(t, T.tPut + .15, .5);
          hand = t < T.tPut ? W3(lifted).lerp(grip, a) : grip.clone().lerp(W3(offscreen), b); hold = t < T.tPut; tilt = -1.0 * (1 - a);
        }
        // ложка: в кисти — точка хвата у кисти; иначе — на месте в лотке
        if (hold) { const g = taken.userData.grip.clone().multiplyScalar(taken.scale.x); const local = hand.clone().sub(O).sub(V(0, -.135, dz));
          taken.rotation.set(tilt, homeR, 0); const gr = g.clone().applyEuler(taken.rotation); taken.position.copy(local.sub(gr)); }
        else { taken.position.copy(home); taken.rotation.set(0, homeR, 0); }
        handW = hand; holding = hold;
      };
      update = t => pose(t);
      const K = DW.v2 ? [{ p: [40.1, .5, .98], at: [40.04, -.17, .3], fov: 36 }, { p: [40.09, .47, .93], at: [40.04, -.175, .3], fov: 35 }]
        : [{ p: [40.04, .66, 1.0], at: [40, -.16, .38], fov: 40 }, { p: [40.03, .62, .94], at: [40, -.17, .38], fov: 39 }];
      camera = camPath(K, { dur: DUR, tStop: T.tStop, accel: .3, decel: .5 });
      over = (t, f) => {
        const st = f.stage, [hx, hy, d] = st.project(handW);
        if (d > .05 && hx > -st.W * .1 && hx < st.W * 1.25 && hy > -st.H * .1 && hy < st.H * 1.3) {
          const k = st.pxs() / d * MPU;
          // плечо — по линии к правому нижнему углу на .9 длины руки (рука дотягивается; рукав продлевается за край кадра — insertArm)
          const L = C.spec.rig.armL * k, dx = st.W * 1.08 - hx, dy = st.H * 1.25 - hy, dl = Math.hypot(dx, dy) || 1;
          if (DW.v2) { const ob = overShoulder(f.ctx, t, t, { C, side: 'R', hand: [hx, hy], fs: 2.3, dx: o.osx !== '' && o.osx != null ? +o.osx : 60, dy: o.osy !== '' && o.osy != null ? +o.osy : 330, blur: 3, dark: .45, noArm: true });
            const sh = ob.body && ob.body.sh ? ob.body.sh[0] : [st.W * 1.02, st.H * .95];   // рука — от его плеча: рукав пиджака, светлая манжета и кисть с пальцами (lit)
            insertArm(f.ctx, { C, k: 2.3, sh, hand: [hx, hy], grip: holding ? 'pinch' : 'open', side: -1, noExt: true, lit: true }); }
          else insertArm(f.ctx, { C, k, sh: [hx + dx / dl * L * .9, hy + dy / dl * L * .9], hand: [hx, hy], grip: holding ? 'fist' : 'open', elbow: 1, lit: 'auto' });
        }
        // блеск ложек: четырёхлучевые звёздочки на черпалах (одно событие, по очереди)
        if (shot === 'drawer' && T.tGlint >= 0) DW.spoons.forEach((s, i) => { const q = t - T.tGlint - i * .09; if (q < 0 || q > .45) return;
          const wp = s.localToWorld(s.userData.bowl.clone()), [x, y, dd] = st.project(wp); if (dd <= 0) return; const a = Math.sin(PI * q / .45), r = 34 * a;
          const c = f.ctx; c.save(); c.globalCompositeOperation = 'screen'; c.translate(x, y); c.rotate(.3); c.fillStyle = `rgba(255,248,225,${.9 * a})`;
          c.beginPath(); for (let j = 0; j < 8; j++) { const rr = j % 2 ? r * .16 : r, an = j * PI / 4; c.lineTo(Math.cos(an) * rr, Math.sin(an) * rr); } c.closePath(); c.fill(); c.restore(); });
      };
    }
    const cam = t => camera(o.camT !== '' ? +o.camT : t);
    return {
      duration: DUR,
      scenes: [{ id: 'spoon:' + shot, from: 0, to: DUR, set, camera: cam, look: set.look, update: (t, f) => update(t, f), over: (t, f) => over(t, f) }],
      transitions: [],
    };
  },
};
