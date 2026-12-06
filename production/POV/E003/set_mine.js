// E003 — декорация шахты, уровень 23 (700 м). buildMine(scene, renderer) → { update(t), set*(), points, obstacles, lamp, fitLog }
// Маршрут (вид сверху, ось −Z = «к выходу/к камере 7»):
//   клеть/ствол (0,0,+26) → доска жетонов → ЗАВАЛ (z≈+9) → забой 23-4 (0,0,0)… нет: забой в конце тупика у z=+4..0,
//   Кэл уходит от забоя по −Z: P0(0,0,0) → P1(0,0,-34) поворот → P2(14,0,-48) развилка (старые выработки налево, −X) →
//   P3(14,0,-96) склад-ромб → P4(14,0,-128) камера 7.
// Свет: рабочие лампы-гирлянды (смена), лампа на каске (spot у камеры), химсвет (зелёный), свет камеры 7 (белый).
import * as THREE from 'three';

const rnd = (() => { let s = 7; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
function noiseTex(size, base, spread, seed = 1, bump = false) {
  const c = document.createElement('canvas'); c.width = c.height = size; const g = c.getContext('2d'); const img = g.createImageData(size, size);
  const h = (x, y) => { const v = Math.sin(x * 12.9898 + y * 78.233 + seed * 3.1) * 43758.5453; return v - Math.floor(v); };
  const sm = (x, y, f) => { const X = x * f, Y = y * f, xi = Math.floor(X), yi = Math.floor(Y), xf = X - xi, yf = Y - yi, u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
    const a = h(xi % (f), yi % (f)), b = h((xi + 1) % f, yi % f), cc = h(xi % f, (yi + 1) % f), d = h((xi + 1) % f, (yi + 1) % f); return a + (b - a) * u + (cc - a) * v + (a - b - cc + d) * u * v; };
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) { const nx = x / size, ny = y / size;
    // порода гранями, а не «волосами» (замечание 2026-12-05): ячейки-сколы со своим тоном + мягкий шум; тонкие гребни убраны
    const cell = f => { const X = nx * f, Y = ny * f, xi = Math.floor(X), yi = Math.floor(Y); let d1 = 9, d2 = 9, id = 0;
      for (let oy = -1; oy <= 1; oy++) for (let ox = -1; ox <= 1; ox++) { const cx = xi + ox, cy = yi + oy, wx = ((cx % f) + f) % f, wy = ((cy % f) + f) % f, px = cx + h(wx, wy * 7.1), py = cy + h(wx * 3.3, wy), d = Math.hypot(px - X, py - Y);
        if (d < d1) { d2 = d1; d1 = d; id = h(wx * 1.7, wy * 2.9); } else if (d < d2) d2 = d; }
      return [id, Math.min(1, (d2 - d1) * 4)]; };
    const [c1, e1] = cell(9), [c2] = cell(23);
    let n = .5 + (c1 - .5) * .32 + (c2 - .5) * .16 + (sm(nx, ny, 8) - .5) * .3 + (sm(nx, ny, 32) - .5) * .14 + (sm(nx, ny, 128) - .5) * .08 - (1 - e1) * .12; 
    const i = (y * size + x) * 4; if (bump) { const v = Math.max(0, Math.min(255, n * 255)); img.data[i] = img.data[i + 1] = img.data[i + 2] = v; }
    else { const k = (n - .5) * spread; img.data[i] = Math.max(0, Math.min(255, base[0] + k * 255)); img.data[i + 1] = Math.max(0, Math.min(255, base[1] + k * 240)); img.data[i + 2] = Math.max(0, Math.min(255, base[2] + k * 220)); }
    img.data[i + 3] = 255; }
  g.putImageData(img, 0, 0); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; if (!bump) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
function textPlane(lines, { w = 1.2, h = .45, bg = '#e8c21a', fg = '#151515', font = 'bold 64px Arial', chalk = false } = {}, fitLog) {
  const c = document.createElement('canvas'); c.width = Math.round(512 * w / h); c.height = 512; const g = c.getContext('2d');
  if (chalk) { g.clearRect(0, 0, c.width, c.height); } else { g.fillStyle = bg; g.fillRect(0, 0, c.width, c.height); g.strokeStyle = fg; g.lineWidth = 14; g.strokeRect(14, 14, c.width - 28, c.height - 28); }
  g.fillStyle = chalk ? 'rgba(235,235,225,.92)' : fg; g.textAlign = 'center'; g.textBaseline = 'middle';
  lines.forEach((s, i) => { let size = parseInt(font.match(/(\d+)px/)[1]) * 2.2; g.font = font.replace(/\d+px/, size + 'px'); while (g.measureText(s).width > c.width * .86 && size > 20) { size -= 4; g.font = font.replace(/\d+px/, size + 'px'); }
    fitLog && fitLog.push({ t: s, ok: g.measureText(s).width <= c.width * .9 });
    if (chalk) { for (let k = 0; k < 3; k++) { g.globalAlpha = .45; g.fillText(s, c.width / 2 + (rnd() - .5) * 5, c.height * (i + .5) / lines.length + (rnd() - .5) * 5); } g.globalAlpha = 1; }
    else g.fillText(s, c.width / 2, c.height * (i + .5) / lines.length); });
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: t, transparent: chalk, roughness: .9, depthWrite: !chalk })); return m;
}

// фототекстуры CC0 (Poly Haven, assets/tex/<id>/{diff,nor,rough,ao}.jpg) — цвет, рельеф, шероховатость; рендер ждёт загрузки (window.READY)
const TEXL = new THREE.TextureLoader(), TEXP = [];
function pbr(id, rep = [1, 1], o = {}) {
  const ld = (n, srgb) => { const t = TEXL.load(`../assets/tex/${id}/${n}.jpg`); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); t.anisotropy = 8; if (srgb) t.colorSpace = THREE.SRGBColorSpace;
    TEXP.push(new Promise(r => { const f = () => (t.image && t.image.complete ? r() : setTimeout(f, 30)); f(); })); return t; };
  const m = new THREE.MeshStandardMaterial({ map: ld('diff', true), normalMap: ld('nor'), roughnessMap: ld('rough'), aoMap: ld('ao'), roughness: o.roughness ?? 1, metalness: o.metalness ?? 0, color: o.color ?? '#ffffff', side: o.side ?? THREE.FrontSide });
  m.normalScale.set(o.ns ?? 1.4, o.ns ?? 1.4); if (o.gain) m.color.multiplyScalar(o.gain); return m; }   /* gain: фототекстура темнее старой заливки — поднять альбедо, не экспозицию */
export function buildMine(scene, renderer) {
  const fitLog = [], obstacles = [], points = {};
  const W = 4.4, HT = 3.5; // ширина и высота выработки
  const rockMap = noiseTex(1024, [96, 86, 74], .55, 3), rockBump = noiseTex(1024, 0, 0, 3, true);
  rockMap.repeat.set(1.3, 1.3); rockBump.repeat.set(1.3, 1.3);
  const rock = pbr('dark_rock_02', [1.1, 1.4], { side: THREE.BackSide, ns: 2.0, color: '#e6d8c6', gain: 2.1 });   /* порода: трещины, слои */
  const floorMap = noiseTex(512, [70, 62, 52], .7, 9), floorBump = noiseTex(512, 0, 0, 9, true); floorMap.repeat.set(2, 8); floorBump.repeat.set(2, 8);
  const floorMat = pbr('gravelly_sand', [1.4, 5.5], { ns: 1.8, roughness: .95, color: '#d8c8b4', gain: 1.6 });   /* влажная грязь с камнями */

  // выработка = сечение-арка, вытянутое по отрезку, вершины смещены шумом (неровная порода)
  function drift(a, b) {
    const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), L = A.distanceTo(B) + W * .9, dir = B.clone().sub(A).normalize();
    const seg = Math.max(8, Math.round(L * 3)), geo = new THREE.CylinderGeometry(1, 1, L, 48, seg, true); geo.rotateX(Math.PI / 2);
    const p = geo.attributes.position, uv = geo.attributes.uv;
    for (let i = 0; i < p.count; i++) { let x = p.getX(i), y = p.getY(i), z = p.getZ(i); // круг → арка с плоским полом
      const ang = Math.atan2(y, x); let X = Math.cos(ang) * W / 2, Y = ang >= 0 ? 1.6 + Math.sin(ang) * (HT - 1.6) : 1.6 + Math.sin(ang) * 1.72;
      if (ang < 0) X = Math.sign(Math.cos(ang) || 1) * W / 2 * (.93 + .07 * Math.abs(Math.cos(ang)));   // низ стены почти отвесно до пола: раньше стена уходила под пол клином и давала чёрные треугольники (замечание Рауана 2026-12-05)
      const j = Math.sin(z * 1.7 + ang * 3) * .12 + Math.sin(z * .53 + ang * 7.1) * .1 + Math.sin(z * 4.3 + ang * 13) * .03; X *= 1 + j * .5; Y += ang > 0 ? j * .45 : 0; p.setXYZ(i, X, Y, z); uv.setXY(i, uv.getX(i) * 4.5, z / 3); }
    geo.computeVertexNormals();
    SEGS.push([A.x, A.z, B.x, B.z]);
    const m = new THREE.Mesh(geo, rock); m.position.copy(A.clone().add(B).multiplyScalar(.5)); m.lookAt(B.x, m.position.y, B.z); m.receiveShadow = true; scene.add(m);
    const yaw = Math.atan2(dir.x, dir.z), fl = new THREE.Mesh(new THREE.PlaneGeometry(W * .98, L), floorMat); fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true;
    const g2 = new THREE.Group(); g2.add(fl); g2.position.copy(m.position); g2.position.y = 0; g2.rotation.y = yaw; scene.add(g2);
    return { A, B, dir, yaw };
  }
  const SEGS = [];
  rock.onBeforeCompile = sh => { sh.uniforms.uSeg = { value: Array.from({ length: 8 }, (_, k) => SEGS[k] ? new THREE.Vector4(...SEGS[k]) : new THREE.Vector4()) }; sh.uniforms.uN = { value: SEGS.length };
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;').replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvW = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vW; uniform vec4 uSeg[8]; uniform int uN;')
      .replace('void main() {', `void main() {
  for (int k = 0; k < 8; k++) { if (k >= uN) break; vec2 a = uSeg[k].xy, b = uSeg[k].zw, ab = b - a; float L = length(ab); vec2 d = ab / L; vec2 q = vW.xz - a; float s = dot(q, d);
    if (s > 0.3 && s < L - 0.3) { float lat = abs(q.x * d.y - q.y * d.x) / ${(4.4 / 2).toFixed(2)}; float h = max(0.0, vW.y - 1.6) / 1.9; if (sqrt(lat * lat + h * h) < 0.8) discard; } }`); };
  const P = { shaft: [0, 0, 30], fall: [0, 0, 9], face: [0, 0, 0], p1: [0, 0, -34], p2: [14, 0, -48], cache: [14, 0, -96], ch: [14, 0, -128] };
  const D = [drift(P.shaft, [0, 0, -2]), drift([0, 0, -2], P.p1), drift(P.p1, P.p2), drift(P.p2, [14, 0, -124]), drift(P.p2, [-6, 0, -66])]; // последний — старые выработки
  points.P = P;
  { const cap = new THREE.Mesh(new THREE.CircleGeometry(W * .7, 24), new THREE.MeshStandardMaterial({ map: rockMap, color: '#6a6055', roughness: 1 })); cap.position.set(0, 1.6, 34.5); cap.rotation.y = Math.PI; scene.add(cap); }

  // ---- рельсы и шпалы
  const steel = pbr('rusty_painted_metal', [1, 1], { metalness: .7, roughness: .9, ns: 1, color: '#8a8580' });
  const wood = pbr('rough_wood', [1, .4], { ns: 1.6, color: '#b09880', gain: 1.6 });
  const rusty = pbr('rust_coarse_01', [1, 1], { metalness: .4 });
  function along(d, from, to, step, fn) { const L = d.A.distanceTo(d.B); for (let s = from; s <= L - to; s += step) { const pos = d.A.clone().addScaledVector(d.dir, s); fn(pos, d.yaw, s); } }
  function put(mesh, pos, yaw, off = [0, 0, 0]) { const g = new THREE.Group(); g.position.copy(pos); g.rotation.y = yaw; mesh.position.set(...off); g.add(mesh); scene.add(g); return g; }
  for (const d of D.slice(0, 4)) {
    along(d, 0, 0, .8, (pos, yaw) => { const sl = new THREE.Mesh(new THREE.BoxGeometry(1.5, .08, .2), wood); sl.receiveShadow = true; put(sl, pos, yaw, [.6, .04, 0]); });
    const L = d.A.distanceTo(d.B); for (const x of [.15, 1.05]) { const r = new THREE.Mesh(new THREE.BoxGeometry(.07, .1, L), steel); put(r, d.A.clone().add(d.B).multiplyScalar(.5), d.yaw, [x, .13, 0]); }
  }
  // ---- воздушная труба (справа вверху) с фланцами, трос с конусами (слева на высоте 1.3), анкеры кровли
  const pipeMat = pbr('rusty_painted_metal', [6, 1], { metalness: .6, ns: 1 });
  const ropeMat = new THREE.MeshStandardMaterial({ color: '#e0b21a', roughness: .6, emissive: '#2a2000' });
  const coneMat = new THREE.MeshStandardMaterial({ color: '#f2c21b', roughness: .4, emissive: '#3a2a00' });
  const reflMat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: .2, emissive: '#555555' });
  const plateMat = new THREE.MeshStandardMaterial({ color: '#6d6a66', roughness: .6, metalness: .6 });
  points.cones = [];
  D.slice(0, 4).forEach((d, di) => { const L = d.A.distanceTo(d.B);
    const pipe = new THREE.Mesh(new THREE.CylinderGeometry(.11, .11, L, 14), pipeMat); pipe.rotation.x = Math.PI / 2; pipe.castShadow = true; put(pipe, d.A.clone().add(d.B).multiplyScalar(.5), d.yaw, [-W / 2 + .45, 2.55, 0]);
    along(d, 0, 0, 6, (pos, yaw) => { const f = new THREE.Mesh(new THREE.CylinderGeometry(.16, .16, .08, 14), pipeMat); f.rotation.x = Math.PI / 2; put(f, pos, yaw, [-W / 2 + .45, 2.55, 0]); });
    // трос — по всей выработке от ствола
    const rope = new THREE.Mesh(new THREE.CylinderGeometry(.012, .012, L, 6), ropeMat); rope.rotation.x = Math.PI / 2; put(rope, d.A.clone().add(d.B).multiplyScalar(.5), d.yaw, [W / 2 - .3, 1.3, 0]);
    along(d, 2, 2, 7, (pos, yaw, s) => { // конус: широкий конец к выходу (к камере 7 = вдоль dir)
      const c = new THREE.Mesh(new THREE.ConeGeometry(.1, .3, 14), coneMat); c.rotation.x = -Math.PI / 2; c.castShadow = true; put(c, pos, yaw, [W / 2 - .3, 1.3, 0]);
      const rf = new THREE.Mesh(new THREE.BoxGeometry(.05, .12, .01), reflMat); put(rf, pos, yaw, [W / 2 - .05, 1.55, .3]); points.cones.push(pos.clone()); });
    along(d, 1, 1, 1.6, (pos, yaw) => { const b = new THREE.Mesh(new THREE.BoxGeometry(.16, .02, .16), plateMat); put(b, pos, yaw, [(rnd() - .5) * 2.4, HT - .02 - .05, 0]); });
  });
  // ---- деревянная крепь (стойки + верхняк), силовой кабель на крюках, россыпь камней у стен — детали настоящей выработки
  { const postG = new THREE.BoxGeometry(.2, 2.45, .2), capG = new THREE.BoxGeometry(W - .1, .22, .24), wedgeG = new THREE.BoxGeometry(.3, .08, .26);
    const cableM = new THREE.MeshStandardMaterial({ color: '#141414', roughness: .55 }), hookM = new THREE.MeshStandardMaterial({ color: '#3a3a3a', roughness: .5, metalness: .7 });
    const rockG = new THREE.DodecahedronGeometry(1, 0), stoneM = new THREE.MeshStandardMaterial({ map: rockMap, color: '#7a6e62', roughness: 1 });
    let cnt = 0; const stones = new THREE.InstancedMesh(rockG, stoneM, 900); stones.castShadow = stones.receiveShadow = true; const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), S3 = new THREE.Vector3();
    D.slice(0, 4).forEach((d, di) => { const L = d.A.distanceTo(d.B);
      along(d, 1.2, 1.2, 2.6, (pos, yaw, s0) => { if (di === 3 && s0 > L - 6) return;   /* у камеры 7 — без крепи */
        for (const sx of [-1, 1]) { const p1 = new THREE.Mesh(postG, wood); p1.castShadow = true; put(p1, pos, yaw, [sx * (W / 2 - .1), 1.22, 0]); }
        const cap = new THREE.Mesh(capG, wood); cap.castShadow = true; put(cap, pos, yaw, [0, 2.5, 0]);
        for (const sx of [-1, 1]) { const w2 = new THREE.Mesh(wedgeG, wood); put(w2, pos, yaw, [sx * .9, 2.66, 0]); } });
      // кабель: провисает между крюками (на стене напротив троса)
      const pts = []; for (let k = 0; k <= Math.ceil(L / 3); k++) { const sA = Math.min(L, k * 3); for (let f = 0; f < 1; f += .25) { const sm = Math.min(L, sA + f * 3), sag = Math.sin(Math.PI * f) * .18; const q = d.A.clone().addScaledVector(d.dir, sm); const off = new THREE.Vector3(-(W / 2 - .14), 2.15 - sag, 0).applyAxisAngle(new THREE.Vector3(0, 1, 0), d.yaw); pts.push(q.add(off)); } }
      if (pts.length > 3) { const tube = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), pts.length * 3, .018, 6), cableM); tube.castShadow = true; scene.add(tube); }
      along(d, 0, 0, 3, (pos, yaw) => { const h = new THREE.Mesh(new THREE.TorusGeometry(.03, .006, 6, 10, Math.PI), hookM); put(h, pos, yaw, [-(W / 2 - .12), 2.17, 0]); });
      // россыпь камней у стен (не на рельсах, не на тропе у троса)
      for (let s0 = 1; s0 < L - 1; s0 += .55) for (const sx of [-1, 1]) { if (cnt >= 900) break; const n = 1 + Math.floor(rnd() * 3);
        for (let k = 0; k < n && cnt < 900; k++) { const lat = sx * (W / 2 - .12 - rnd() * .35), r = .03 + rnd() * rnd() * .14; const q = d.A.clone().addScaledVector(d.dir, s0 + rnd() * .5);
          const off = new THREE.Vector3(lat, r * .55, 0).applyAxisAngle(new THREE.Vector3(0, 1, 0), d.yaw); q.add(off); Q.setFromEuler(new THREE.Euler(rnd() * 3, rnd() * 3, rnd() * 3)); S3.set(r, r * (.6 + rnd() * .5), r * (.8 + rnd() * .4)); M4.compose(q, Q, S3); stones.setMatrixAt(cnt++, M4); } } });
    stones.count = cnt; scene.add(stones); }
  // ромб (две пары конусов) + ящик самоспасателей у склада
  { const d = D[3], pos = new THREE.Vector3(...P.cache);
    for (const s of [-.25, .25]) for (const sg of [1, -1]) { const c = new THREE.Mesh(new THREE.ConeGeometry(.1, .3, 14), coneMat); c.rotation.x = sg * Math.PI / 2; put(c, pos.clone().addScaledVector(d.dir, s + sg * .11), d.yaw, [W / 2 - .3, 1.3, 0]); }
    const box = new THREE.Mesh(new THREE.BoxGeometry(.9, .6, .4), new THREE.MeshStandardMaterial({ color: '#1f5fa8', roughness: .5 })); box.castShadow = true; put(box, pos, d.yaw, [W / 2 - .35, .9, .9]);
    const lab = textPlane(['SCSR CACHE'], { w: .8, h: .22, bg: '#ffffff', fg: '#123a7a', font: 'bold 50px Arial' }, fitLog); lab.rotation.y = -Math.PI / 2; put(lab, pos, d.yaw, [W / 2 - .57, 1.05, .9]);
    const chalk = textPlane(['C7  →', 'H.B. 1991'], { w: 1.1, h: .7, chalk: true, font: 'bold 70px Comic Sans MS' }, fitLog); chalk.rotation.y = -Math.PI / 2; put(chalk, pos, d.yaw, [W / 2 - .08, 1.75, -1.4]);
    points.cache = pos; }
  // ---- забой 23-4: тупик, мел Дева, телефон на стене, погрузчик
  { const d = D[1]; const face = new THREE.Vector3(...P.face);
    const ch = textPlane(['☺  HANK 41 YRS'], { w: 1.5, h: .45, chalk: true, font: 'bold 70px Comic Sans MS' }, fitLog); ch.rotation.y = Math.PI / 2; put(ch, face, d.yaw, [-W / 2 + .1, 1.6, -3]);
    const ph = new THREE.Group(); const body = new THREE.Mesh(new THREE.BoxGeometry(.28, .4, .14), new THREE.MeshStandardMaterial({ color: '#d4a11a', roughness: .5 })); ph.add(body);
    const hs = new THREE.Mesh(new THREE.CapsuleGeometry(.04, .2, 4, 8), new THREE.MeshStandardMaterial({ color: '#111', roughness: .4 })); hs.rotation.z = Math.PI / 2; hs.position.set(0, .1, .09); ph.add(hs); ph.rotation.y = -Math.PI / 2; put(ph, face, d.yaw, [W / 2 - .15, 1.5, -6]);
    const sg = textPlane(['23-4 FACE'], { w: 1, h: .3 }, fitLog); sg.rotation.y = -Math.PI / 2; put(sg, face, d.yaw, [W / 2 - .1, 2.2, -7.5]);
    points.phone = face.clone().add(new THREE.Vector3(W / 2 - .15, 1.5, -6)); points.face = face;
    // плита на ноге Дева
    const slab = new THREE.Mesh(new THREE.DodecahedronGeometry(.6, 0), pbr('dark_rock_02', [.6, .6], { ns: 2, gain: 1.6 })); slab.scale.set(1.4, .5, 1); slab.castShadow = true; put(slab, face, d.yaw, [-.6, .25, -2.2]); points.slab = slab;
  }
  // ---- завал (между забоем и стволом) — две версии: до (обычная кровля) и после (куча породы)
  const fall = new THREE.Group(); scene.add(fall);
  for (let i = 0; i < 260; i++) { const r = .2 + rnd() * .9; const m = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 0), new THREE.MeshStandardMaterial({ color: new THREE.Color().setHSL(.08, .12, .22 + rnd() * .12), roughness: 1, map: rockMap })); const x = (rnd() - .5) * W, y = Math.max(r * .6, Math.min(HT - r * .4, (1 - Math.abs(x) / W * .7) * HT * Math.sqrt(rnd()) * 1.15)), z = P.fall[2] + (rnd() - .5) * 3.5 * (1 - y / HT * .5); m.position.set(x, y, z); m.rotation.set(rnd() * 3, rnd() * 3, rnd() * 3); m.castShadow = m.receiveShadow = true; fall.add(m); }
  fall.visible = false; obstacles.push({ x: 0, z: P.fall[2], r: 2.5, when: 'fall' });
  // ---- ствол: доска жетонов, клеть
  { const pos = new THREE.Vector3(0, 0, 26);
    const board = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1, .05), new THREE.MeshStandardMaterial({ color: '#3b2d20', roughness: .9 })); board.rotation.y = -Math.PI / 2; put(board, pos, 0, [W / 2 - .1, 1.6, 0]);
    const brass = new THREE.MeshStandardMaterial({ color: '#c89a3c', roughness: .3, metalness: .9 }); for (let i = 0; i < 24; i++) { const tg = new THREE.Mesh(new THREE.CylinderGeometry(.045, .045, .01, 16), brass); tg.rotation.z = Math.PI / 2; put(tg, pos, 0, [W / 2 - .14, 1.3 + Math.floor(i / 8) * .25, -.55 + (i % 8) * .15]); }
    const sg = textPlane(['LEVEL 23 · 700 m'], { w: 1.6, h: .35 }, fitLog); sg.rotation.y = -Math.PI / 2; put(sg, pos, 0, [W / 2 - .1, 2.5, 0]); points.board = pos.clone().add(new THREE.Vector3(W / 2 - .1, 1.6, 0));
    const cage = new THREE.Group(); const bar = new THREE.MeshStandardMaterial({ color: '#2d2f31', roughness: .5, metalness: .8 });
    // клеть целиком: пол, крыша, стенки из прутьев; передняя дверь-решётка поднимается (замечание Рауана 2026-12-05: решётка пропадала резко)
    const bx = (w, h, d, x, y, z, m = bar) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.castShadow = true; cage.add(b); return b; };
    bx(2.8, .06, 2.8, 0, .03, 0); bx(2.8, .06, 2.8, 0, 3.0, 0);
    for (let i = 0; i < 12; i++) { bx(.03, 3, .03, -1.3 + i * .24, 1.5, 1.3); bx(.03, 3, .03, -1.38, 1.5, -1.3 + i * .24); bx(.03, 3, .03, 1.38, 1.5, -1.3 + i * .24); }
    for (const y of [.9, 2.1]) { bx(2.8, .04, .04, 0, y, 1.3); bx(.04, .04, 2.8, -1.38, y, 0); bx(.04, .04, 2.8, 1.38, y, 0); }
    const gate = new THREE.Group(); cage.add(gate);
    for (let i = 0; i < 12; i++) { const b = new THREE.Mesh(new THREE.BoxGeometry(.03, 2.9, .03), bar); b.position.set(-1.3 + i * .24, 1.5, -1.32); gate.add(b); }
    for (const y of [.5, 1.5, 2.5]) { const b = new THREE.Mesh(new THREE.BoxGeometry(2.7, .05, .04), bar); b.position.set(0, y, -1.32); gate.add(b); }
    cage.position.set(0, 0, 31.5); scene.add(cage); points.cage = cage.position.clone(); points.cageG = cage; points.gate = gate; }
  // ---- старые выработки: табличка
  { const d = D[4]; const s = textPlane(['OLD WORKINGS', 'NO ENTRY'], { w: 1.2, h: .6, bg: '#c21d1d', fg: '#ffffff' }, fitLog); put(s, d.A.clone().addScaledVector(d.dir, 4), d.yaw + Math.PI, [0, 1.9, 0]);
    const x1 = new THREE.Mesh(new THREE.BoxGeometry(3.6, .12, .12), wood); x1.rotation.z = .5; put(x1, d.A.clone().addScaledVector(d.dir, 4.3), d.yaw, [0, 1.1, 0]); const x2 = x1.clone(); x2.rotation.z = -.5; put(x2, d.A.clone().addScaledVector(d.dir, 4.3), d.yaw, [0, 1.1, 0]); }
  // ---- вагонетка поперёк пути
  { const d = D[2]; const pos = d.A.clone().addScaledVector(d.dir, 9); const cart = new THREE.Group();
    const rustMap = noiseTex(256, [110, 62, 34], 1.1, 21); const rust = pbr('rust_coarse_01', [1, 1], { metalness: .45 });
    const tg = new THREE.CylinderGeometry(.82, .6, .75, 4, 1, true); tg.rotateY(Math.PI / 4); tg.scale(1, 1, 1.45); const tub = new THREE.Mesh(tg, new THREE.MeshStandardMaterial({ map: rustMap, roughness: .8, metalness: .45, side: THREE.DoubleSide })); tub.position.y = .78; tub.castShadow = true; cart.add(tub);
    const bot = new THREE.Mesh(new THREE.BoxGeometry(.85, .05, 1.25), rust); bot.position.y = .42; cart.add(bot);
    for (const z of [-.55, .55]) { const fr = new THREE.Mesh(new THREE.BoxGeometry(1.0, .1, .1), steel); fr.position.set(0, .34, z); cart.add(fr); }
    for (const x of [-.48, .48]) { const fr = new THREE.Mesh(new THREE.BoxGeometry(.08, .1, 1.5), steel); fr.position.set(x, .34, 0); cart.add(fr); }
    for (const z of [-.8, .8]) { const cp = new THREE.Mesh(new THREE.BoxGeometry(.12, .1, .25), steel); cp.position.set(0, .34, z); cart.add(cp); }
    for (const x of [-.45, .45]) for (const z of [-.45, .45]) { const wh = new THREE.Mesh(new THREE.CylinderGeometry(.17, .17, .08, 20), steel); wh.rotation.z = Math.PI / 2; wh.position.set(x, .17, z); cart.add(wh); const hb = new THREE.Mesh(new THREE.CylinderGeometry(.05, .05, .1, 10), rust); hb.rotation.z = Math.PI / 2; hb.position.copy(wh.position); cart.add(hb); }
    cart.rotation.z = .25; const g = put(cart, pos, d.yaw + 1.2, [.3, 0, 0]); points.cartG = g; points.cart = pos; obstacles.push({ x: pos.x, z: pos.z, r: 1.1 }); }
  // ---- вода: низина на P1→P2 и дальше
  const water = new THREE.Mesh(new THREE.PlaneGeometry(W * .97, 60), new THREE.MeshStandardMaterial({ color: '#0d1418', roughness: .05, metalness: .3, transparent: true, opacity: .85 }));
  { const d = D[2], g = new THREE.Group(); water.rotation.x = -Math.PI / 2; g.add(water); g.position.copy(d.A.clone().add(d.B).multiplyScalar(.5)); g.position.y = .35; g.rotation.y = d.yaw; scene.add(g); points.waterY = .35; }
  // ---- камера-убежище 7
  const chamber = new THREE.Group(); scene.add(chamber);
  { const pos = new THREE.Vector3(...P.ch); const grime = noiseTex(512, [120, 118, 108], .5, 33); grime.repeat.set(2, 1); const steelW = pbr('metal_plate_02', [3, 1.2], { side: THREE.BackSide, metalness: .4, ns: 1.2, gain: 1.5 });
    const room = new THREE.Mesh(new THREE.BoxGeometry(3.6, 2.6, 7), steelW); room.position.set(pos.x, 1.3, pos.z - 2.05); chamber.add(room);
    const wm = pbr('metal_plate_02', [1, 1.2], { metalness: .4, ns: 1.2, gain: 1.4 });
    for (const [w, x, y, h] of [[(W - 1.1) / 2, -(W + 1.1) / 4, HT / 2, HT], [(W - 1.1) / 2, (W + 1.1) / 4, HT / 2, HT], [1.1, 0, 2.05 + (HT - 2.1) / 2, HT - 2.1]]) { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, .3), wm); b.position.set(pos.x + x, y, pos.z + 1.55); chamber.add(b); }
    const door = new THREE.Mesh(new THREE.BoxGeometry(1.1, 2, .1), new THREE.MeshStandardMaterial({ color: '#2f6b3b', roughness: .5, metalness: .5 })); door.geometry.translate(.55, 0, 0); door.position.set(pos.x - .55, 1.05, pos.z + 1.72); chamber.add(door); points.chDoor = door;
    const sg = textPlane(['REFUGE CHAMBER 7'], { w: 1.8, h: .35, bg: '#1d7a33', fg: '#ffffff' }, fitLog); sg.position.set(pos.x, 2.55, pos.z + 1.72); chamber.add(sg);
    for (const x of [-1.4, 1.4]) { const b = new THREE.Mesh(new THREE.BoxGeometry(.5, .45, 5), new THREE.MeshStandardMaterial({ color: '#4f5a63', roughness: .6 })); b.position.set(pos.x + x, .23, pos.z - 2.2); chamber.add(b); }
    const gauge = new THREE.Group(); const dial = new THREE.Mesh(new THREE.CylinderGeometry(.16, .16, .05, 32), new THREE.MeshStandardMaterial({ color: '#f4f1e8', roughness: .4 })); dial.rotation.x = Math.PI / 2; gauge.add(dial);
    const needle = new THREE.Mesh(new THREE.BoxGeometry(.012, .13, .01), new THREE.MeshStandardMaterial({ color: '#c01010' })); needle.geometry.translate(0, .055, 0); needle.position.z = .03; gauge.add(needle);
    const gl = textPlane(['CHAMBER AIR RESERVE'], { w: .7, h: .12, bg: '#ffffff', fg: '#111', font: 'bold 44px Arial' }, fitLog); gl.position.set(0, -.25, .03); gauge.add(gl);
    gauge.position.set(pos.x - .2, 1.6, pos.z - 5.45); chamber.add(gauge); points.needle = needle; points.gauge = gauge.position.clone();
    const valve = new THREE.Mesh(new THREE.TorusGeometry(.12, .02, 8, 24), new THREE.MeshStandardMaterial({ color: '#b51c1c', roughness: .4, metalness: .5 })); valve.position.set(pos.x + .5, 1.3, pos.z - 5.4); chamber.add(valve); points.valve = valve;
    { const vm = valve.material; for (const r of [0, Math.PI / 3, -Math.PI / 3]) { const sp = new THREE.Mesh(new THREE.BoxGeometry(.23, .016, .016), vm); sp.rotation.z = r; valve.add(sp); } const hub = new THREE.Mesh(new THREE.CylinderGeometry(.028, .028, .05, 12), new THREE.MeshStandardMaterial({ color: '#6b6b6b', metalness: .7, roughness: .4 })); hub.rotation.x = Math.PI / 2; valve.add(hub); }   /* спицы: видно, что маховик крутится */
    const ph = new THREE.Mesh(new THREE.BoxGeometry(.25, .35, .12), new THREE.MeshStandardMaterial({ color: '#d4a11a' })); ph.position.set(pos.x - 1.7, 1.5, pos.z - 1); chamber.add(ph); points.chPhone = ph.position.clone();
    const tube = new THREE.Mesh(new THREE.CylinderGeometry(.11, .11, 7, 12), pipeMat); tube.rotation.x = Math.PI / 2; tube.position.set(pos.x + .5, 2.2, pos.z - 2); chamber.add(tube);
    const cyl = new THREE.MeshStandardMaterial({ color: '#2f7d3e', roughness: .4, metalness: .5 });
    for (let i = 0; i < 6; i++) { const c = new THREE.Mesh(new THREE.CylinderGeometry(.11, .11, 1.3, 16), cyl); c.position.set(pos.x + 1.55, .65, pos.z - .8 - i * .26); c.castShadow = true; chamber.add(c); const cap = new THREE.Mesh(new THREE.SphereGeometry(.11, 12, 8, 0, 6.3, 0, 1.6), cyl); cap.position.set(c.position.x, 1.3, c.position.z); chamber.add(cap); }
    const crate = pbr('weathered_planks', [1, 1], { ns: 1.3, color: '#b9a588', gain: 1.4 });
    for (const [x, z, y] of [[-1.35, -4.6, .25], [-1.35, -4.0, .25], [-1.35, -4.3, .72]]) { const b = new THREE.Mesh(new THREE.BoxGeometry(.6, .45, .55), crate); b.position.set(pos.x + x, y, pos.z + z); b.castShadow = true; chamber.add(b); }
    const jug = new THREE.MeshStandardMaterial({ color: '#9fc6e6', roughness: .15, transparent: true, opacity: .75 });
    for (let i = 0; i < 4; i++) { const j = new THREE.Mesh(new THREE.CylinderGeometry(.13, .13, .4, 14), jug); j.position.set(pos.x - 1.45, .66, pos.z - 2.2 - i * .3); chamber.add(j); }
    const kit = textPlane(['FIRST AID'], { w: .45, h: .3, bg: '#ffffff', fg: '#c01010', font: 'bold 60px Arial' }, fitLog); kit.position.set(pos.x - 1.78, 1.55, pos.z - 3.2); kit.rotation.y = Math.PI / 2; chamber.add(kit);
    const strip = new THREE.Mesh(new THREE.BoxGeometry(.12, .04, 1.6), new THREE.MeshStandardMaterial({ color: '#fff', emissive: '#e8f0ff', emissiveIntensity: .45 })); strip.position.set(pos.x, 2.57, pos.z - 2.5); chamber.add(strip);
    const rules = textPlane(['STAY INSIDE', 'TAP 3 TIMES', 'ON THE PIPE'], { w: .7, h: .6, bg: '#f3e9c8', fg: '#222', font: 'bold 50px Arial' }, fitLog); rules.position.set(pos.x + .35, 1.65, pos.z - 5.5); chamber.add(rules);
    points.ch = pos; }
  const chLight = new THREE.PointLight(0xdfe8f5, 0, 8, 1.8); chLight.position.set(P.ch[0], 1.9, P.ch[2] - 2.4); scene.add(chLight);

  // ---- свет: рабочие лампы под кровлей (тёплые, смена), лампа на каске — у камеры снаружи (см. lamp), химсвет
  const workLights = [], bulbMat = new THREE.MeshStandardMaterial({ color: '#ffd58a', emissive: '#ffb347', emissiveIntensity: 3 });
  for (const d of [D[0], D[1]]) along(d, 2, 2, 7, pos => { const b = new THREE.Mesh(new THREE.SphereGeometry(.06, 10, 8), bulbMat); put(b, pos, d.yaw, [0, HT - .25, 0]);
    const l = new THREE.PointLight(0xffb45a, 4, 9, 1.8); put(l, pos, d.yaw, [0, HT - .4, 0]); workLights.push(l); });
  const chem = new THREE.PointLight(0x3dff6a, 0, 7, 1.7); scene.add(chem);
  const amb = new THREE.HemisphereLight(0x3a3630, 0x0a0806, .05); scene.add(amb);
  // ---- пыль в луче
  const N = 1800, dg = new THREE.BufferGeometry(), dp = new Float32Array(N * 3); for (let i = 0; i < N; i++) { dp[i * 3] = (rnd() - .5) * 8; dp[i * 3 + 1] = rnd() * 3.4; dp[i * 3 + 2] = (rnd() - .5) * 8; }
  dg.setAttribute('position', new THREE.BufferAttribute(dp, 3));
  const dust = new THREE.Points(dg, new THREE.PointsMaterial({ color: '#c8b89a', size: .007, transparent: true, opacity: .35, map: (() => { const c = document.createElement('canvas'); c.width = c.height = 32; const g = c.getContext('2d'); const gr = g.createRadialGradient(16, 16, 0, 16, 16, 16); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 32, 32); return new THREE.CanvasTexture(c); })(), depthWrite: false })); scene.add(dust);
  let dustAmt = .3; const dustAt = new THREE.Vector3();

  const fog = new THREE.FogExp2('#050403', .06); scene.fog = fog; scene.background = new THREE.Color('#020202');
  window.READY = Promise.all([window.READY, Promise.all(TEXP)].filter(Boolean));
  return {
    fitLog, obstacles, points, D, W, HT,
    setFall(on) { fall.visible = on; },
    setWork(k) { workLights.forEach(l => { l.intensity = 4 * k; }); bulbMat.emissiveIntensity = 3 * k; },
    setChem(k, at) { chem.intensity = 3.2 * k; if (at) chem.position.set(...at); },
    setChamber(k) { chLight.intensity = 2.2 * k; },
    setDust(k, at) { dustAmt = k; if (at) dustAt.set(...at); },
    setFog(color, den) { fog.color.set(color); fog.density = den; },
    setNeedle(k) { points.needle.rotation.z = 2.2 - 4.4 * k; },
    setDoor(k) { points.chDoor.rotation.y = -1.7 * k; },
    update(t) { dust.position.copy(dustAt); dust.material.opacity = .6 * dustAmt; const a = dust.geometry.attributes.position; for (let i = 0; i < N; i++) { const y = a.getY(i) - .002 * (1 + (i % 5)); a.setY(i, y < 0 ? 3.4 : y); a.setX(i, a.getX(i) + Math.sin(t * .7 + i) * .0007); } a.needsUpdate = true; },
  };
}

export { textPlane };
