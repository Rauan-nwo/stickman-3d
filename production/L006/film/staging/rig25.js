// L006: копия production/L005/film/staging/rig25.js без изменений (кроме пути common.js).
// staging/rig25.js — 2,5D-локации L005 («2D в 3D-пространстве», тип B стиля нуар): плейт разрезан на слои, у каждого слоя — карта глубины
// (пол, потолок, стены, столешница — настоящие плоскости; предметы — карточки на своей глубине). Слои — сетки three.js в мировых координатах,
// камера — перспективная (PerspectiveCamera + setViewOffset = кадр плейта {cx, cy, k}), движение — настоящий сдвиг/поворот камеры в метрах и градусах.
// Текстура слоя проецируется из исходной камеры плейта (camera projection mapping): в покое (камера в нуле) слои складываются в плейт попиксельно
// при любой сетке; при движении каждый пиксель смещается по своей глубине — честный параллакс, пол «стелется», стены уходят в перспективу.
// Герои (2D, chars_L2.person) — карточки-билборды на глубине своих ступней (или сиденья): для каждого считается свой вид {cx, cy, k}, в котором
// точка at попадает в проекцию её 3D-точки, а масштаб — по глубине; рисуются между слоями по глубине (дальний → ближний).
// Данные слоёв — plates/25d/<имя>.json + PNG (пишет plates/make_25d.py; руками не править), подключение — makeLoc(…, { rig25 }) в kit.js.
// Мир: исходная камера в (0, 0, 0) смотрит в −Z; точка плейта (u, v) на глубине z: X = (u − 960)·z/F, Y = −(v − 540)·z/F, Z = −z (метры, F — фокус в px).
import * as THREE from 'three';
import { W, H, img, ok, canvas } from './common.js';

const D2R = Math.PI / 180;
let GL = null;   // общий рендерер слоёв (свой канвас; кадр слоёв кладётся в 2D-канвас фильма drawImage между героями)
function gl() {
  if (GL) return GL;
  const c = canvas(W, H), r = new THREE.WebGLRenderer({ canvas: c, antialias: false, alpha: true, premultipliedAlpha: true, preserveDrawingBuffer: true });
  r.setPixelRatio(1); r.setSize(W, H, false); r.setClearColor(0x000000, 0); r.autoClear = false; r.sortObjects = true;
  return (GL = { r, c, scene: new THREE.Scene() });
}
const VS = `varying vec3 vW; void main() { vW = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;
// пиксель плейта = проекция мировой точки в исходную камеру; вне прямоугольника текстуры — прозрачно; альфа — предумноженная
const FS = `uniform sampler2D map; uniform vec4 rect; uniform float F; varying vec3 vW;
void main() { float d = -vW.z; vec2 p = vec2(960.0 + F * vW.x / d, 540.0 - F * vW.y / d); vec2 uv = (p - rect.xy) / rect.zw;
  if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) discard;
  vec4 c = texture2D(map, vec2(uv.x, 1.0 - uv.y)); gl_FragColor = vec4(c.rgb * c.a, c.a); }`;

const b64u16 = s => { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return new Uint16Array(u.buffer); };

// meta — plates/25d/<имя>.json; tex — { слой: url } (дневные), night — { слой: url } (ночной вариант, те же маски), trust — { слой: url } (карта доверия для QA)
export function makeRig(meta, tex, night = null, trust = null) {
  const F = meta.f, HC = meta.hc, VY = meta.vy, LAY = meta.layers;
  const floorZ = y => F * HC / Math.max(1, y - VY);                    // глубина точки пола на строке плейта y
  const depth = {};                                                    // слой -> Float32Array глубин сетки (м)
  for (const l of LAY) { const q = b64u16(l.depth), a = new Float32Array(q.length); for (let i = 0; i < q.length; i++) a[i] = q[i] / 100; depth[l.name] = a; }
  // глубина слоя в точке плейта (билинейно по сетке) — для плоскостей-надписей (quads) и предметов постановки
  const depthAt = (name, x, y) => { const l = LAY.find(q => q.name === name), g = l.grid, A = depth[name];
    const fx = Math.min(g.nx - 1.001, Math.max(0, (x - g.x0) / g.step)), fy = Math.min(g.ny - 1.001, Math.max(0, (y - g.y0) / g.step)), i = Math.floor(fx), j = Math.floor(fy), u = fx - i, v = fy - j;
    const at = (a, b) => A[b * g.nx + a]; return (at(i, j) * (1 - u) + at(i + 1, j) * u) * (1 - v) + (at(i, j + 1) * (1 - u) + at(i + 1, j + 1) * u) * v; };
  let built = null;
  const IM = {}, load = (set, key) => { if (!set) return; for (const [k, u] of Object.entries(set)) IM[key + k] = img(u); };
  const D = typeof document !== 'undefined';
  if (D) { load(tex, 'd:'); load(night, 'n:'); load(trust, 't:'); }
  function build() {   // сетки и материалы — при первом кадре (нужен DOM и загруженные картинки)
    if (built) return built;
    if (!Object.keys(IM).length) { load(tex, 'd:'); load(night, 'n:'); load(trust, 't:'); }
    if (!Object.values(IM).every(ok)) return null;
    const G = gl(), meshes = {};
    for (const l of LAY) {
      const g = l.grid, A = depth[l.name], pos = new Float32Array(g.nx * g.ny * 3), idx = [];
      for (let j = 0; j < g.ny; j++) for (let i = 0; i < g.nx; i++) { const u = g.x0 + i * g.step, v = g.y0 + j * g.step, z = A[j * g.nx + i], o = (j * g.nx + i) * 3;
        pos[o] = (u - 960) * z / F; pos[o + 1] = -(v - 540) * z / F; pos[o + 2] = -z; }
      for (let j = 0; j < g.ny - 1; j++) for (let i = 0; i < g.nx - 1; i++) { const a = j * g.nx + i, b = a + 1, c = a + g.nx, d = c + 1; idx.push(a, c, b, b, c, d); }
      const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setIndex(idx);
      const mk = im => { if (!im) return null; const t = new THREE.Texture(im); t.needsUpdate = true; t.colorSpace = THREE.NoColorSpace; t.generateMipmaps = true;
        t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; t.anisotropy = 4;
        return new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: FS, uniforms: { map: { value: t }, rect: { value: new THREE.Vector4(...l.rect) }, F: { value: F } },
          transparent: true, depthTest: false, depthWrite: false, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation,
          blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor }); };
      const mat = { d: mk(IM['d:' + l.name]), n: mk(IM['n:' + l.name]), t: mk(IM['t:' + l.name]) };
      const mesh = new THREE.Mesh(geo, mat.d); mesh.frustumCulled = false; mesh.visible = false; mesh.matrixAutoUpdate = false;
      mesh.renderOrder = LAY.indexOf(l);   // порядок — как в списке слоёв (дальний -> ближний); иначе three сортирует прозрачные по центру сетки и комната ложится поверх предметов
      G.scene.add(mesh);
      meshes[l.name] = { mesh, mat };
    }
    return (built = { G, meshes, cam: new THREE.PerspectiveCamera(2 * Math.atan(540 / F) / D2R, W / H, .05, 5000) });
  }
  // камера кадра: cam3 = { rig: true, view: {cx, cy, k}, x, y, z, yaw, pitch, roll, pivot? } — x/y/z — сдвиг от исходной камеры (м; z < 0 — вперёд),
  // yaw > 0 — поворот вправо, pitch > 0 — вверх (градусы); pivot = [u, v, z] — точка плейта на глубине z, которая остаётся на месте экрана
  // (как в базовом кадре view): объезд/кран «вокруг героя». Без pivot — чистый проезд.
  const tmp = new THREE.Vector3();
  function place(c3, cam) {
    const v = c3.view, k = v.k;
    cam.position.set(c3.x || 0, c3.y || 0, c3.z || 0); cam.rotation.set((c3.pitch || 0) * D2R, -(c3.yaw || 0) * D2R, (c3.roll || 0) * D2R, 'YXZ');
    let ox = v.cx * k - W / 2, oy = v.cy * k - H / 2;
    cam.setViewOffset(W * k, H * k, ox, oy, W, H); cam.updateMatrixWorld(true);
    if (c3.pivot) {   // поправка сдвигом объектива: точка pivot — там же, где в базовом кадре
      const [pu, pv, pz] = c3.pivot; tmp.set((pu - 960) * pz / F, -(pv - 540) * pz / F, -pz).project(cam);
      const sx = (tmp.x + 1) / 2 * W, sy = (1 - tmp.y) / 2 * H, want = [(pu - v.cx) * k + W / 2, (pv - v.cy) * k + H / 2];
      ox += sx - want[0]; oy += sy - want[1]; cam.setViewOffset(W * k, H * k, ox, oy, W, H); cam.updateMatrixWorld(true);
    }
    return cam;
  }
  let camK = null;
  const camOf = c3 => { const B = build(); const cam = B ? B.cam : (camK ||= new THREE.PerspectiveCamera(2 * Math.atan(540 / F) / D2R, W / H, .05, 5000)); return place(c3, cam); };
  // точка плейта P на глубине z -> экран; вид {cx, cy, k} для 2D-рисования у этой точки (герой, предмет, надпись): toS(вид, P) = проекция, k — масштаб по глубине
  const project = (cam, P, z) => { tmp.set((P[0] - 960) * z / F, -(P[1] - 540) * z / F, -z); const d = -tmp.clone().applyMatrix4(cam.matrixWorldInverse).z; tmp.project(cam);
    return { x: (tmp.x + 1) / 2 * W, y: (1 - tmp.y) / 2 * H, d }; };
  const viewAt = (c3, P, z, cam = camOf(c3)) => { const s = project(cam, P, z), kk = c3.view.k * z / s.d; return { cx: P[0] - (s.x - W / 2) / kk, cy: P[1] - (s.y - H / 2) / kk, k: kk }; };
  const R = { meta, F, HC, VY, floorZ, depthAt, project, viewAt, camOf, build, layers: LAY, hasNight: !!night };
  // глубина героя: сидящий — по сиденью (meta.seats: глубина столешницы у кистей), стоящий — пол под ступнями; c.z — явная
  // сиденье в данных: { z — глубина героя (за задней кромкой стола), front — глубина фасада стола } (старый формат — просто z)
  const seatOf = c => { const s = c.seat != null ? meta.seats?.[c.seat] : null; return s == null ? null : typeof s === 'number' ? { z: s } : s; };
  R.zOf = c => c.z ?? (c.pin === 'seat' ? (seatOf(c)?.z ?? floorZ(c.at[1] + 300 * c.fs)) : floorZ(c.y ?? c.at[1]));
  // сидящий за столом: руки/кисти (person only:'front') рисуются после стола — на глубине чуть ближе его фасада; null — без разделения
  // только если обе руки «заняты» над столом: кисть на столешнице (L/R k > 0), трубка у уха или рука скрыта; иначе свободная рука висит к коленям —
  // поверх стола она прошла бы «сквозь» столешницу и фасад (тест посадки: свидетель со спины). c.split = true/false — вручную
  const busy = (c, s) => (c[s] && c[s].k > 0) || c.handset === s || c.hideArm === s;
  R.frontZ = c => (c.pin === 'seat' && (c.split ?? (busy(c, 'L') && busy(c, 'R'))) ? seatOf(c)?.front ?? null : null);
  // картинка слоя (для плоского кадра: столы как маски-заслонки поверх героя); ночь — свой вариант, если есть
  R.img = (name, night) => IM[(night && IM['n:' + name] ? 'n:' : 'd:') + name];
  // кадр слоёв names (подряд по глубине) -> в ctx; blur — расфокус (px)
  R.flush = (ctx, c3, names, o = {}) => {
    const B = build(); if (!B || !names.length) return; const { G, meshes, cam } = B; place(c3, cam);
    for (const ch of G.scene.children) ch.visible = false;   // сцена общая для всех локаций: прячем и чужие слои
    for (const n of names) { const m = meshes[n]; m.mesh.visible = true; m.mesh.material = (o.trust && m.mat.t) || (o.night && m.mat.n) || m.mat.d; }
    G.r.setRenderTarget(null); G.r.clear(); G.r.render(G.scene, cam);
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    ctx.filter = o.blur ? `blur(${o.blur}px)` : 'none'; ctx.drawImage(G.c, 0, 0); ctx.restore();
  };
  R.ready = () => !!build();
  // наибольшее увеличение плейта в кадре (QA D27: ≤ 1.6): по вершинам сеток всех слоёв, попавшим в кадр, k·z/d
  R.maxScale = (c3, every = 3) => { const cam = camOf(c3); let mx = 0;
    for (const l of LAY) { const g = l.grid, A = depth[l.name];
      for (let j = 0; j < g.ny; j += every) for (let i = 0; i < g.nx; i += every) { const z = A[j * g.nx + i], s = project(cam, [g.x0 + i * g.step, g.y0 + j * g.step], z);
        if (s.d > .1 && s.x >= 0 && s.x <= W && s.y >= 0 && s.y <= H) mx = Math.max(mx, c3.view.k * z / s.d); } }
    return mx; };
  return R;
}

// ---------- движения камеры (данные — plates/25d/<имя>.json moves; пишет make_25d.py вместе с безопасными пределами) ----------
// move = { view, a: {x, y, z, yaw, pitch}, b: {…}, pivot?, note } — поза камеры в начале (a) и в конце (b);
// u 0..1 — доля хода (по умолчанию со сглаживанием inOutSine), amt 0..1 — доля безопасного хода (1 = предел, проверенный тестом).
// ease: по умолчанию 'sine' (плавно — спокойные главы, дрейф); 'snap' — резкий старт и мягкий тормоз (наезд/кран на пике, на ударном слове: u за 8–15 кадров);
// 'in' — разгон (уход в склейку); 'linear' / false — без сглаживания; или своя функция u -> 0..1
const cl = u => Math.min(1, Math.max(0, u));
export const EASE25 = { sine: u => .5 - .5 * Math.cos(Math.PI * cl(u)), snap: u => 1 - Math.pow(1 - cl(u), 4), in: u => Math.pow(cl(u), 3), linear: cl };
export function moveCam(m, u, o = {}) {
  const ef = o.ease === false ? cl : typeof o.ease === 'function' ? o.ease : EASE25[o.ease || 'sine'], e = ef(u), s = o.amt ?? 1, mid = (p, q) => p + (q - p) * e;
  const A = m.a || {}, B = m.b || {}, ch = k => s * mid(A[k] || 0, B[k] || 0);
  return { rig: true, view: o.view || m.view, x: ch('x'), y: ch('y'), z: ch('z'), yaw: ch('yaw'), pitch: ch('pitch'), roll: 0, pivot: m.pivot || null, move: m.name };
}
