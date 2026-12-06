// POV kit / pov.js — каркас ролика «от первого лица»: рендер, камера-глаза, рука с телефоном, плашки и подписи, эффекты взгляда.
// Серия описывает ДАННЫЕ (ключи камеры, дорожки героев, состояния по времени), каркас делает остальное одинаково во всех роликах.
//
//   const F = createPov({ W, H, fps, dur, cuts, lines (timeline.lines), who: { RORY: ['RORY (YOU)', '#ffcf6b'], ... } });
//   F.scene, F.cam — three.js; F.camKeys([[t, [x,y,z], [lx,ly,lz]], ...]) — ключи «глаз»; между ключами плавно, склейки — в cuts
//   F.phone.screen(fn(g, w, h)) — нарисовать экран телефона; F.phone.pose('up' | 'down' | 'hidden' | 'torch')
//   F.left.show(fn(g)) / F.left.hide() — предмет в левой руке (холст 500×700)
//   F.hud(t, { plate: { hour, temp, note }, shelter: '+45°F', card: { title, a, b, k }, title: {...}, black: 0..1, endCards: [...] })
//   F.eyes({ smoke: 0..1 (дым перед глазами), scarfColor: '#…' (цвет шарфа/воротника), blink: 0..1 (веки), woozy: 0..1 (плывёт), frost: 0..1 (иней по краям), scarf: 0..1 (шарф снизу), breath: 0..1 (пар), cold: 0..1 })
//   F.torch(k) — фонарик телефона;  F.render(t) — кадр;  F.camAt(t) -> { x, y, z } для qa.js
// Правила формата — wiki/channel/pov-channel.md: выходов из глаз героя нет; голова поворачивается по причине; покачивание шага мало.
import * as THREE from 'three';
import { handsAt } from './hands.js';
import { loadHand, POSES3, mixPose } from './hand3d.js';
import HAND_L from './assets/hands/left.glb';
import HAND_R from './assets/hands/right.glb';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { fitText, wrapText, subtitle, bigSub, chunkOf, nameTag } from './hud.js';

const ease = x => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
const nz = (t, f, s) => Math.sin(t * f * 6.283 + s) * .6 + Math.sin(t * f * 2.31 * 6.283 + s * 2.7) * .4;

const PALM_TO_ME = new Set(['palm', 'cup', 'count1', 'count2', 'count3', 'count4', 'count5']);
const palmK = p => (typeof p === 'string' ? (PALM_TO_ME.has(p) ? 1 : 0) : (p && p.view === 'palm' ? 1 : 0));
const NAME3 = { palm: 'open', count5: 'open', count4: 'open', count1: 'point', count2: 'point', count3: 'point', thumbUp: 'fist', edge: 'relax', edgeGrip: 'grip' };
function toPose3(p) { if (!p) return POSES3.relax; if (p.curl && p.thumb !== undefined && !Array.isArray(p.thumb)) return { curl: p.curl, spread: Math.max(0, (p.spread ?? .5) - .3), thumb: [Math.max(0, p.thumb) * .8, Math.max(0, p.thumb)] }; return POSES3[NAME3[p] || p] || POSES3.relax; }
export function createPov({ W = 1920, H = 1080, fps = 30, dur, cuts = [], lines = {}, who = {}, fov = 60, skin = '#f2c6a0', sleeve = '#c9473b', realHands = false, handLightK = 1.2, grade = 0, exposure = .95 }) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); renderer.setSize(W, H); renderer.setPixelRatio(1);
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = exposure;
  document.body.style.margin = 0; document.body.appendChild(renderer.domElement);
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(fov, W / H, .03, 140); scene.add(cam);
  // фонарик телефона
  // ---- руки героя-зрителя: трёхмерные кисти с суставами (kit/hand3d.js), дети камеры. Пока не загрузились — не рисуются.
  const H3 = {}; const handLight = new THREE.PointLight(0xfff2e0, handLightK, 1.2, 2); handLight.position.set(0, .15, .1); cam.add(handLight);
  const ready = Promise.all([loadHand(HAND_L, 'left', { skin, sleeve, real: realHands }), loadHand(HAND_R, 'right', { skin, sleeve, real: realHands })]).then(([L, R]) => { H3.L = L; H3.R = R; for (const h of [L, R]) { h.group.visible = false; cam.add(h.group); h.group.traverse(o => { o.renderOrder = 9; }); } });
  window.READY = Promise.all([window.READY, ready].filter(Boolean));
  const torch = new THREE.SpotLight(0xfff0d2, 0, 24, .42, .7, 2); torch.castShadow = true; torch.shadow.mapSize.set(1024, 1024); torch.position.set(.25, -.3, -.1); cam.add(torch);
  const tgt = new THREE.Object3D(); tgt.position.set(0, -.15, -5); cam.add(tgt); torch.target = tgt;
  // ---- камера
  let KEYS = [];
  const V = a => new THREE.Vector3(...a);
  let SPEAKERPOS = null, LOOKHOOK = null, CAMCUTS = [], DOWNOK = () => false, UPOK = () => false;
  // взгляд «как у человека» (приёмка 2026-12-04): направление сглажено по 0.5 с (без рывков и «через голову»), после склейки — с нуля;
  // наклон не круче 35° вниз и 40° вверх; глубже вниз — только в разрешённых местах (DOWNOK: «смотрит в пролёт», «рука на ручке»)
  // голова не крутится быстрее MAXW (рад/с): таблица направлений с шагом 1/60 с, считается один раз; на склейке — сразу новое направление
  let DT = null; const STEP = 1 / 60, MAXW = 2.0, MAXA = 7;
  function buildDT() { const end = KEYS.length ? KEYS[KEYS.length - 1][0] + 2 : 1, n = Math.ceil(end / STEP) + 2, out = new Array(n); let cur = null, w = 0, ci = 0; const cuts = CAMCUTS.slice().sort((a, b) => a - b);
    for (let i = 0; i < n; i++) { const t = i * STEP, r = camKey(t), want = clampPitch(r.l.clone().sub(r.p).normalize(), t); let cut = false; while (ci < cuts.length && cuts[ci] <= t + 1e-6) { cut = true; ci++; }
      if (!cur || cut) { cur = want.clone(); w = 0; } else { const ang = cur.angleTo(want); const wNeed = Math.min(MAXW, Math.sqrt(2 * MAXA * ang)); w = Math.min(wNeed, w + MAXA * STEP); const st = Math.min(ang, w * STEP);
        if (ang > 1e-5) { const ax = cur.clone().cross(want); if (ax.lengthSq() < 1e-10) ax.set(0, 1, 0); cur.applyAxisAngle(ax.normalize(), st).normalize(); } else w = 0; }
      out[i] = cur.clone(); } DT = out; }
  function clampPitch(d, t) { const h = Math.hypot(d.x, d.z) || 1e-4, dk = [-.9, -.6, -.3, 0, .3, .6, .9].reduce((q, o) => q + (DOWNOK(t + o) ? 1 : 0), 0) / 7, maxDown = .38 + (1.2 - .38) * dk * dk * (3 - 2 * dk), uk = [-.6, -.3, 0, .3, .6].reduce((q, o) => q + (UPOK(t + o) ? 1 : 0), 0) / 5, maxUp = .21 + .5 * uk;
    const pitch = Math.max(-maxDown, Math.min(maxUp, Math.atan2(d.y, h))); return new THREE.Vector3(d.x / h * Math.cos(pitch), Math.sin(pitch), d.z / h * Math.cos(pitch)); }
  function camRaw(t) { const r = camKey(t); if (!DT) buildDT(); const i = Math.max(0, Math.min(DT.length - 2, Math.floor(t / STEP))), f = t / STEP - i, d = DT[i].clone().lerp(DT[i + 1], Math.max(0, Math.min(1, f))).normalize();
    const dist = r.l.distanceTo(r.p) || 1, nd = d;
    return { p: r.p, l: r.p.clone().addScaledVector(nd, dist), speed: r.speed }; }
  function camKey(t) { let i = 0; while (i < KEYS.length - 2 && KEYS[i + 1][0] <= t) i++; const [t0, p0, l0] = KEYS[i], [t1, p1, l1, mode] = KEYS[i + 1] || KEYS[i], u = Math.max(0, Math.min(1, (t - t0) / Math.max(1e-3, t1 - t0))), k = mode === 'lin' ? u : ease(u);   // 'lin' — ровный шаг без разгона (ключи вдоль пути)
    const P = V(p0).lerp(V(p1), k), slerpDir = (a, b, f) => { const qa = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, -1), a), qb = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, -1), b); return new THREE.Vector3(0, 0, -1).applyQuaternion(qa.slerp(qb, f)); };
    // направление взгляда поворачивается по дуге (точка взгляда по прямой проходила «сквозь голову» — переворот камеры)
    const d0 = V(l0).sub(V(p0)), d1 = V(l1).sub(V(p1)), dl = d0.length() + (d1.length() - d0.length()) * k; let dir = slerpDir(d0.normalize(), d1.normalize(), k);
    if (LOOKHOOK) { const h = LOOKHOOK(t, P); if (h && h[3] > 0) dir = slerpDir(dir, V(h).sub(P).normalize(), Math.min(1, h[3])); }
    const L = P.clone().addScaledVector(dir, Math.max(.5, dl));   // повернуть взгляд к говорящему
    return { p: P, l: L, speed: V(p0).distanceTo(V(p1)) / Math.max(.1, t1 - t0) * (k > 0 && k < 1 ? 1 : 0) }; }
  // ---- холсты у камеры: телефон (правая рука), предмет (левая), HUD
  const mkPlane = (cw, ch, w, h, order) => { const c = document.createElement('canvas'); c.width = cw; c.height = ch; const g = c.getContext('2d'), tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthTest: false, toneMapped: false })); m.renderOrder = order; cam.add(m); return { c, g, tex, m }; };
  const PH = mkPlane(600, 1000, .21, .35, 10), LF = mkPlane(4, 4, .2, .28, 11);   // рука поверх телефона всегда: одинаковый порядок на одной глубине = мерцание (ошибка 2026-12-04)
  const fh = 2 * Math.tan(THREE.MathUtils.degToRad(fov / 2)) * .5, HUD = mkPlane(W, H, fh * W / H, fh, 30), HN = mkPlane(W, H, fh * W / H, fh, 11); HUD.m.position.z = -.5; HN.m.position.z = -.5; HN.m.visible = false;
  let phPose = 'hidden', phKey = '';
  const ink = '#231a20';
  const tube = (g, pts, w, col) => { const path = () => { g.beginPath(); g.moveTo(...pts[0]); g.quadraticCurveTo(...pts[1], ...pts[2]); }; g.lineCap = 'round'; path(); g.lineWidth = w + 12; g.strokeStyle = ink; g.stroke(); path(); g.lineWidth = w; g.strokeStyle = sleeve; g.stroke(); };
  const blob = (g, x, y, rx, ry, rot = 0, col = skin) => { g.beginPath(); g.ellipse(x, y, rx, ry, rot, 0, 7); g.fillStyle = col; g.fill(); g.lineWidth = 6; g.strokeStyle = ink; g.stroke(); };
  // ---- кисть героя: ладонь, четыре пальца веером и большой палец одним силуэтом с толстым контуром; рукав с манжетой
  // (замечание Рауана 2026-12-04: руки-«кружочки» неестественные; образец — обложка E001). Рисуется тыльной стороной к зрителю, пальцы вверх.
  // pose: 'open' — раскрытая ладонь, 'point' — указательный вытянут, 'grip' — пальцы согнуты (держит ручку, перила, ткань)
  const dk = (hex, k) => { const n = parseInt(hex.slice(1), 16); return `rgb(${Math.round((n >> 16) * k)},${Math.round(((n >> 8) & 255) * k)},${Math.round((n & 255) * k)})`; };
  function drawHand(g, cx, cy, sc, { pose = 'open', col = skin, rot = -.1, thumb = 1, wrist = true } = {}) {
    const F = pose === 'grip' ? [[-66, 40, -16], [-22, 46, -5], [22, 44, 6], [64, 36, 16]] : pose === 'point' ? [[-66, 128, -8], [-22, 40, -5], [22, 38, 6], [64, 32, 16]] : [[-68, 108, -17], [-23, 130, -6], [22, 124, 6], [66, 94, 18]];
    const caps = F.map(([bx, len, a]) => { const r = a * Math.PI / 180; return [[bx, -70], [bx + Math.sin(r) * len, -70 - Math.cos(r) * len], 58]; });
    const tl = pose === 'grip' ? 52 : 78, ta = (pose === 'grip' ? 42 : 56) * Math.PI / 180; caps.push([[thumb * 74, 10], [thumb * (74 + Math.sin(ta) * tl), 10 - Math.cos(ta) * tl], 60]);
    g.save(); g.translate(cx, cy); g.rotate(rot); g.scale(sc, sc); g.lineCap = 'round'; g.lineJoin = 'round';
    const OL = 20, palm = () => { g.beginPath(); g.roundRect(-102, -96, 204, 196, 80); }, seg = (a, b, w, c) => { g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.lineWidth = w; g.strokeStyle = c; g.stroke(); };
    if (wrist) { seg([-8, 60], [18, 190], 118, ink); seg([-8, 60], [18, 190], 96, col); }
    palm(); g.lineWidth = OL; g.strokeStyle = ink; g.stroke(); palm(); g.fillStyle = col; g.fill();
    // каждый палец со своим контуром: между соседними пальцами остаётся тёмная линия до самой ладони, как на образце
    const th = caps[caps.length - 1]; seg(th[0], th[1], th[2] + OL, ink); seg(th[0], th[1], th[2], col);
    for (const [a, b, w] of caps.slice(0, 4)) { seg(a, b, w + OL, ink); seg(a, b, w, col); }
    g.beginPath(); g.roundRect(-92, -58, 184, 150, 70); g.fillStyle = col; g.fill();                                          // ладонь закрывает основания пальцев
    g.beginPath(); g.ellipse(thumb * 62, 22, 34, 40, 0, 0, 7); g.fill();                                                    // основание большого пальца
    g.strokeStyle = dk(col.startsWith('#') ? col : '#f2c6a0', .78); g.lineWidth = 6;
    for (const [bx] of F.slice(0, 3)) { g.beginPath(); g.moveTo(bx + 22, -62); g.lineTo(bx + 22, -40); g.stroke(); }          // складки между пальцами
    g.beginPath(); g.moveTo(thumb * 40, 44); g.quadraticCurveTo(thumb * 8, 30, thumb * -6, -6); g.stroke();                 // линия ладони у большого пальца
    for (const [a, b, w] of caps.slice(0, 4)) { g.beginPath(); g.ellipse(b[0] - 9, b[1] + 4, w * .16, w * .3, 0, 0, 7); g.fillStyle = 'rgba(255,255,255,.22)'; g.fill(); }   // блик на кончиках
    g.restore(); }
  // рукав с манжетой: от нижнего края к запястью
  function drawSleeve(g, x0, y0, x1, y1, w) { g.lineCap = 'butt'; const seg = (lw, c) => { g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.lineWidth = lw; g.strokeStyle = c; g.stroke(); }; seg(w + 22, ink); seg(w, sleeve);
    const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L, cx = x1 - ux * 6, cy = y1 - uy * 6; g.lineCap = 'round';
    g.beginPath(); g.moveTo(cx - uy * w * .56, cy + ux * w * .56); g.lineTo(cx + uy * w * .56, cy - ux * w * .56); g.lineWidth = 50; g.strokeStyle = ink; g.stroke(); g.lineWidth = 30; g.strokeStyle = sleeve; g.stroke();
    g.lineWidth = 6; g.strokeStyle = dk(sleeve, .72); for (const k of [-.3, 0, .3]) { g.beginPath(); g.moveTo(cx + uy * w * k - ux * 30, cy - ux * w * k - uy * 30); g.lineTo(cx + uy * w * k * 1.15 - ux * 110, cy - ux * w * k * 1.15 - uy * 110); g.stroke(); } }   // складки рукава
  const phone = {
    pose(p) { phPose = p; },
    // key — строка состояния экрана (перерисовка только при смене); fn(g, x, y, w, h) рисует содержимое экрана
    screen(key, fn, { glove = false } = {}) { if (key === phKey) return; phKey = key; const g = PH.g; g.clearRect(0, 0, 600, 1000);
      // рука, держащая телефон, — трёхмерная кисть (H3.R) позади экрана; на холсте только корпус телефона

      g.beginPath(); g.roundRect(110, 60, 380, 760, 44); g.fillStyle = '#1d1f27'; g.fill(); g.lineWidth = 7; g.strokeStyle = ink; g.stroke();
      g.save(); g.beginPath(); g.roundRect(130, 82, 340, 716, 30); g.clip(); fn(g, 130, 82, 340, 716); g.restore();

      PH.tex.needsUpdate = true; },
  };
  // ---- руки героя-зрителя (kit/hands.js): полноэкранный холст поверх сцены. Два способа задать:
  //   F.handKeys([[t, { L: { pose, at: [x, y], rot, s, tremble } | null, R: … }], …])   — по времени, позы и места перетекают сами;
  //   F.hands({ L: …, R: … })                                                          — прямо на этот кадр.
  // at — запястье в долях кадра (0…1, y вниз). Пока телефон в руке, правая рука не рисуется (она держит телефон).
  let handKeys = null, handNow = {}, handDrawn = false, ARMS = null, ARMS_LEAN = null;
  const left = { hide() { handNow = {}; },
    // старый вызов (E001, E002 v1): кисть у центра кадра; x, y — смещение от центра
    reach(x = -.02, y = -.06, { glove = false, finger = false, pose = finger ? 'point' : 'open', both = false } = {}) { const p = [.5 + x * 1.1 - (both ? .0 : .06), .9 - y * 1.5]; handNow = both ? { L: { pose, at: [p[0] - .05, p[1]] }, R: { pose, at: [1 - p[0] + .05, p[1]] } } : { L: { pose, at: p } }; handNow.glove = glove; } };
  // ---- пост: виньетка, зерно, холодный тон, веки, «плывёт», иней по краям
  const fin = new ShaderPass({ uniforms: { tDiffuse: { value: null }, uT: { value: 0 }, uCold: { value: 0 }, uBlink: { value: 0 }, uWoozy: { value: 0 }, uFrost: { value: 0 }, uGrade: { value: grade } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `uniform sampler2D tDiffuse; uniform float uT, uCold, uBlink, uWoozy, uFrost, uGrade; varying vec2 vUv; float h(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
      void main(){ vec2 uv=vUv; uv += uWoozy*vec2(sin(uv.y*9.+uT*.11), cos(uv.x*7.+uT*.09))*.012; vec3 c=texture2D(tDiffuse,uv).rgb;
        if(uWoozy>0.){ c=mix(c,(texture2D(tDiffuse,uv+vec2(.006*uWoozy,0.)).rgb+texture2D(tDiffuse,uv-vec2(.006*uWoozy,0.)).rgb)*.5,.5*uWoozy); c*=1.-.25*uWoozy; }
        vec2 q=vUv-.5; float r2=dot(q,q);
        if(uGrade>0.){ vec2 ca=q*r2*.012*uGrade; c.r=texture2D(tDiffuse,uv+ca).r; c.b=texture2D(tDiffuse,uv-ca).b;   /* края кадра: хроматизм объектива */
          float l=dot(c,vec3(.2126,.7152,.0722)); c=mix(vec3(l),c,1.-.1*uGrade);                                     /* чуть меньше насыщенность */
          c+=uGrade*(vec3(-.012,.0,.016)*(1.-smoothstep(0.,.35,l))+vec3(.02,.008,-.018)*smoothstep(.35,1.,l));     /* тени в холод, света в тепло */
          c=mix(c,c*c*(3.-2.*c),.18*uGrade); }                                                                       /* мягкая S-кривая */
        c*=mix(.5,1.,1.-r2*1.5); c=mix(c,c*vec3(.86,.94,1.12),uCold);
        float fr=smoothstep(.16,.5,r2+ (h(floor(vUv*90.))-.5)*.08)*uFrost; c=mix(c,vec3(.93,.96,1.),fr*.85);
        c+=(h(gl_FragCoord.xy+uT)-.5)*.04;
        float lid=smoothstep(0.,.08,abs(vUv.y-.5)-(.5-uBlink*.52)); c*=1.-lid; gl_FragColor=vec4(c,1.); }` });
  const rt = new THREE.WebGLRenderTarget(W, H, { samples: 4, type: THREE.HalfFloatType });
  const comp = new EffectComposer(renderer, rt); comp.setSize(W, H); comp.addPass(new RenderPass(scene, cam)); const ao = new GTAOPass(scene, cam, W, H); ao.updateGtaoMaterial({ radius: .6, distanceExponent: 1.4, thickness: 1.2, scale: 1.1, samples: 16 }); ao.blendIntensity = .9; ao.enabled = false; comp.addPass(ao)   /* GTAO выключен 2026-12-04: у близких поверхностей давал чёрные клинья на пол-кадра */; comp.addPass(new UnrealBloomPass(new THREE.Vector2(W, H), .35, .4, .96)); comp.addPass(new OutputPass()); comp.addPass(fin);
  let EY = { blink: 0, woozy: 0, frost: 0, scarf: 0, breath: 0, cold: 0, smoke: 0, scarfColor: '#7d3a34' };   // smoke: 0..1 — дым перед глазами (сверху гуще, у пола просвет)
  // ---- HUD
  function hud(t, o = {}) {
    const g = HUD.g; g.clearRect(0, 0, W, H); g.textBaseline = 'alphabetic';
    if (EY.breath > .02) { const ph = (t * .42) % 1, a = Math.sin(ph * Math.PI) * .22 * EY.breath; const gr = g.createRadialGradient(W / 2, H * (.86 - ph * .2), 10, W / 2, H * (.86 - ph * .2), 260 + ph * 240); gr.addColorStop(0, `rgba(235,242,250,${a})`); gr.addColorStop(1, 'rgba(235,242,250,0)'); g.fillStyle = gr; g.fillRect(0, 0, W, H); }
    if (EY.smoke > .02) { const k = EY.smoke, gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, `rgba(58,54,50,${Math.min(.985, k * 1.05)})`); gr.addColorStop(.62, `rgba(70,66,61,${Math.min(.97, k * .98)})`); gr.addColorStop(1, `rgba(86,82,76,${k * k * .86})`); g.fillStyle = gr; g.fillRect(0, 0, W, H);
      for (let i = 0; i < 9; i++) { const x = ((i * 397 + t * (26 + i * 7)) % (W + 600)) - 300, y = H * (.12 + .09 * i) + Math.sin(t * .6 + i) * 40, r = 260 + (i % 3) * 120, b = g.createRadialGradient(x, y, 0, x, y, r); b.addColorStop(0, `rgba(${i % 2 ? '120,114,106' : '34,31,29'},${.3 * k})`); b.addColorStop(1, 'rgba(60,56,52,0)'); g.fillStyle = b; g.fillRect(x - r, y - r, r * 2, r * 2); } }
    if (EY.scarf > .02) { const y = H * (1 - .2 * EY.scarf); g.fillStyle = EY.scarfColor; g.beginPath(); g.moveTo(0, H); g.lineTo(0, y + 30); g.bezierCurveTo(W * .25, y - 30, W * .75, y + 40, W, y); g.lineTo(W, H); g.closePath(); g.fill(); g.strokeStyle = ink; g.lineWidth = 8; g.stroke();
      g.strokeStyle = 'rgba(0,0,0,.18)'; g.lineWidth = 5; for (let i = 0; i < 26; i++) { g.beginPath(); g.moveTo(i * 78, H); g.lineTo(i * 78 + 40, y + 40); g.stroke(); } }
    if (o.black) { g.fillStyle = `rgba(5,6,11,${o.black})`; g.fillRect(0, 0, W, H); }
    if (o.plate) { const P = o.plate, txt = P.text ?? `HOUR ${P.hour} · ${P.temp}°F`;   // P.text — своя плашка серии (E002: «FLOOR 80 · 03:10»)
      const { size } = fitText(g, txt, { maxW: 560, size: 54, where: 'плашка часа' }); g.font = `bold ${size}px "Segoe UI", Arial`; const w = g.measureText(txt).width + 56, a = P.k ?? 1;
      g.globalAlpha = a; g.fillStyle = 'rgba(8,10,18,.72)'; g.beginPath(); g.roundRect(60, 54, w, P.note ? 124 : 84, 14); g.fill(); g.fillStyle = '#eaf2ff'; g.textAlign = 'left'; g.fillText(txt, 88, 54 + 58);
      if (P.note) { const n = fitText(g, P.note, { maxW: w - 56, size: 28, weight: '600', where: 'подпись плашки' }); g.font = `600 ${n.size}px "Segoe UI", Arial`; g.fillStyle = '#9fc0e8'; g.fillText(P.note, 88, 54 + 100); } g.globalAlpha = 1; }
    if (o.corner && !o.shelter) { o.shelter = o.corner; o.shelterRaw = true; }   // corner — свой текст в углу (E002: «FIRE: 60»)
    if (o.shelter) { const txt = o.shelterRaw ? o.shelter : `SHELTER ${o.shelter}`; g.font = 'bold 40px "Segoe UI", Arial'; const w = g.measureText(txt).width + 44; g.fillStyle = 'rgba(8,10,18,.72)'; g.beginPath(); g.roundRect(W - 60 - w, 54, w, 70, 14); g.fill(); g.fillStyle = o.shelterColor || '#ffd9a0'; g.textAlign = 'left'; g.fillText(txt, W - 60 - w + 22, 54 + 49); }
    if (o.title) { g.globalAlpha = o.title.k ?? 1; g.textAlign = 'center'; g.fillStyle = '#e8f1ff'; const f = fitText(g, o.title.text, { maxW: W - 300, size: 170, where: 'титр' }); g.font = `bold ${f.size}px "Segoe UI", Arial`; g.shadowColor = '#9cc4ff'; g.shadowBlur = 30; g.fillText(o.title.text, W / 2, H / 2 + 50); g.shadowBlur = 0;
      if (o.title.sub) { g.font = '600 40px "Segoe UI", Arial'; g.fillStyle = '#8ea6c8'; g.fillText(o.title.sub, W / 2, H / 2 + 130); } g.globalAlpha = 1; }
    if (o.card) { const C = o.card; g.fillStyle = 'rgba(5,6,11,.62)'; g.fillRect(0, 0, W, H); g.textAlign = 'center'; g.fillStyle = '#f1ead8'; g.font = 'bold 84px "Segoe UI", Arial'; g.fillText(C.title || 'WHAT WOULD YOU DO?', W / 2, 330);
      const row = (y, s, col) => { const f = wrapText(g, s, { maxW: W - 420, size: 56, minSize: 42, maxLines: 2, where: 'карточка выбора' }); g.font = `bold ${f.size}px "Segoe UI", Arial`; g.fillStyle = col; f.lines.forEach((l, i) => g.fillText(l, W / 2, y + i * f.size * 1.2)); };
      row(480, C.a, '#ffcf6b'); row(640, C.b, '#8fc3ff'); g.fillStyle = '#9a93a6'; g.font = '34px "Segoe UI", Arial'; g.fillText(C.foot || 'Comment A or B', W / 2, 830);
      g.fillStyle = 'rgba(255,255,255,.18)'; g.fillRect(W / 2 - 300, 880, 600, 10); g.fillStyle = '#f1ead8'; g.fillRect(W / 2 - 300, 880, 600 * Math.max(0, 1 - (C.k ?? 0)), 10); }
    // карточка правила (E002): ламинированная карточка выезжает слева под плашкой. o.rule = { head: "THEO'S RULE 1", text, k: 0…1 }
    if (o.rule) { const R = o.rule, k = Math.max(0, Math.min(1, R.k ?? 1)), x0 = -620 + 680 * (1 - (1 - k) ** 3), y0 = 190, w = 600;
      const f = wrapText(g, R.text, { maxW: w - 60, size: 40, minSize: 28, maxLines: 3, where: 'карточка правила' }), h = 96 + f.lines.length * f.size * 1.18;
      g.save(); g.globalAlpha = Math.min(1, k * 2); g.translate(x0, y0); g.rotate(-.025); g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.roundRect(8, 10, w, h, 16); g.fill();
      g.fillStyle = '#f7f4ea'; g.beginPath(); g.roundRect(0, 0, w, h, 16); g.fill(); g.strokeStyle = ink; g.lineWidth = 5; g.stroke(); g.fillStyle = '#c8322e'; g.beginPath(); g.roundRect(0, 0, w, 62, [16, 16, 0, 0]); g.fill();
      g.fillStyle = '#fff'; g.font = 'bold 34px "Segoe UI", Arial'; g.textAlign = 'left'; g.fillText(R.head || 'RULE', 26, 44); g.fillStyle = '#231a20'; g.font = `bold ${f.size}px "Segoe UI", Arial`;
      f.lines.forEach((l, i) => g.fillText(l, 28, 62 + 22 + (i + .8) * f.size * 1.18)); g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(w - 120, 6, 90, 8); g.restore(); }
    // выбор без остановки (E002): две плашки над субтитрами и полоса времени. o.choice = { a, b, k: 0…1 прошло, pick: 'a' | 'b' — подсветить выбранный }
    if (o.choice) { const C = o.choice, y = 190, w = 760, gap = 40, k = Math.max(0, Math.min(1, C.k ?? 0));
      g.textAlign = 'center'; g.fillStyle = '#f1ead8'; g.font = 'bold 44px "Segoe UI", Arial'; g.shadowColor = '#000'; g.shadowBlur = 12; g.fillText(C.title || 'WHAT WOULD YOU DO?', W / 2, y - 26); g.shadowBlur = 0;
      [['a', C.a, '#ffcf6b', W / 2 - gap / 2 - w], ['b', C.b, '#8fc3ff', W / 2 + gap / 2]].forEach(([key, s, col, x]) => { const on = C.pick === key, f = wrapText(g, s, { maxW: w - 50, size: 38, minSize: 28, maxLines: 2, where: 'выбор в действии' });
        g.fillStyle = on ? 'rgba(20,22,32,.92)' : 'rgba(8,10,18,.74)'; g.beginPath(); g.roundRect(x, y, w, 120, 18); g.fill(); g.lineWidth = on ? 7 : 4; g.strokeStyle = col; g.stroke();
        g.fillStyle = col; g.font = `bold ${f.size}px "Segoe UI", Arial`; f.lines.forEach((l, i) => g.fillText(l, x + w / 2, y + 60 - (f.lines.length - 1) * f.size * .6 + i * f.size * 1.2 + f.size * .35)); });
      g.fillStyle = 'rgba(255,255,255,.2)'; g.fillRect(W / 2 - 400, y + 140, 800, 8); g.fillStyle = '#f1ead8'; g.fillRect(W / 2 - 400, y + 140, 800 * (1 - k), 8);
      g.fillStyle = '#c9c3d6'; g.font = '30px "Segoe UI", Arial'; g.fillText(C.foot || 'Comment A or B', W / 2, y + 190); }
    // финальный вопрос: o.endQ = { q, foot, next }
    if (o.endQ) { const Q = o.endQ; g.fillStyle = '#05060b'; g.fillRect(0, 0, W, H); g.textAlign = 'center'; const f = fitText(g, Q.q, { maxW: W - 300, size: 96, where: 'финальный вопрос' }); g.font = `bold ${f.size}px "Segoe UI", Arial`; g.fillStyle = '#f1ead8'; g.fillText(Q.q, W / 2, 470);
      g.font = '600 44px "Segoe UI", Arial'; g.fillStyle = '#ffcf6b'; g.fillText(Q.foot || '', W / 2, 580); if (Q.next) { const n = fitText(g, Q.next, { maxW: W - 400, size: 40, where: 'анонс' }); g.font = `600 ${n.size}px "Segoe UI", Arial`; g.fillStyle = '#8ea6c8'; g.fillText(Q.next, W / 2, 800); } }
    if (o.endCards) { g.fillStyle = '#05060b'; g.fillRect(0, 0, W, H); g.textAlign = 'center'; g.fillStyle = '#f1ead8'; g.font = 'bold 76px "Segoe UI", Arial'; g.fillText(o.endCards.title, W / 2, 300);
      o.endCards.items.forEach((s, i) => { const f = fitText(g, s, { maxW: W - 500, size: 52, where: 'финальные карточки' }); g.font = `bold ${f.size}px "Segoe UI", Arial`; g.fillStyle = ['#ffcf6b', '#8fc3ff', '#ff9b6b'][i % 3]; g.fillText(s, W / 2, 460 + i * 110); }); }
    if (!o.noSubs) { let cur = null; for (const l of Object.values(lines)) if (t >= l.t - .05 && t < l.t + l.dur + .2) cur = l; if (cur && who[cur.who]) { const [name, color] = who[cur.who], u = Math.max(0, Math.min(.999, (t - cur.t) / Math.max(.3, cur.dur))); let tagged = false;
      const hp = SPEAKERPOS ? SPEAKERPOS(cur.who, t) : null;   // голова говорящего в мире → плашка имени над ней
      if (hp) { const cc = cam.clone(), ca = (() => { const { p, l } = camRaw(t); return { x: p.x, y: p.y, z: p.z, lx: l.x, ly: l.y, lz: l.z }; })(); cc.position.set(ca.x, ca.y, ca.z); cc.lookAt(ca.lx, ca.ly ?? ca.y, ca.lz); cc.updateMatrixWorld(); cc.updateProjectionMatrix(); const v = new THREE.Vector3(hp[0], hp[1] + .08, hp[2]).project(cc); if (v.z < 1 && Math.abs(v.x) < .85 && v.y < .9 && v.y > -.5) { nameTag(g, (v.x + 1) / 2 * W, Math.max(70, (1 - v.y) / 2 * H), name.replace(' (YOU)', ''), color, 1.45); tagged = true; } }
      bigSub(g, W, H, { name, color, text: chunkOf(cur.text, u), showName: !tagged }); } }
    HUD.tex.needsUpdate = true;
  }
  function render(t) {
    let { p, l, speed } = camRaw(t); const walk = Math.min(1, speed / 1.2);
    const bob = .018 * walk * Math.sin(t * 9.5) + .005 * nz(t, .3, 1), sway = .008 * walk * Math.sin(t * 4.75) + .004 * nz(t, .23, 4), wz = EY.woozy * .05;
    cam.position.set(p.x + sway, p.y + bob, p.z); cam.lookAt(l.x + wz * nz(t, .2, 2), l.y + bob * .3 + wz * nz(t, .17, 5), l.z); cam.rotateZ(wz * .6 * nz(t, .13, 9));
    const up = phPose === 'up', tor = phPose === 'torch';
    PH.m.visible = phPose !== 'hidden'; PH.m.position.set(up ? .03 : .17, (up ? -.13 : -.24) + .004 * nz(t, .5, 7) + EY.cold * .003 * nz(t, 7, 1), -.42); PH.m.rotation.set(up ? -.15 : 0, 0, up ? .02 : -.12);
    LF.m.visible = false; HN.m.visible = false;
    { const st0 = handKeys ? handsAt(handKeys, t) : handNow, st = { ...st0 }; if (PH.m.visible) delete st.R;
      const q = camRaw(Math.max(0, t - .12)), yaw = v => Math.atan2(v.l.x - v.p.x, v.l.z - v.p.z); let dy = yaw({ p, l }) - yaw(q); if (dy > Math.PI) dy -= 2 * Math.PI; if (dy < -Math.PI) dy += 2 * Math.PI;
      const swayX = Math.max(-.035, Math.min(.035, dy * .22)), th = Math.tan(THREE.MathUtils.degToRad(cam.fov / 2)), D = .34;
      if (PH.m.visible && H3.R) { const h = H3.R, pp = PH.m.position, up = phPose === 'up'; h.group.visible = true; h.pose(POSES3.grip);   // правая рука держит телефон: ладонь к себе, пальцы обхватывают корпус позади экрана
        h.place(new THREE.Vector3(pp.x + .055, pp.y - .085, pp.z + .03), new THREE.Vector3(-.28, 1, up ? .15 : .05), new THREE.Vector3(.15, .1, 1)); h.group.scale.setScalar(.95); }
      if (ARMS) { cam.updateMatrixWorld(true); if (ARMS_LEAN) { cam.position.add(ARMS_LEAN(t, cam)); cam.updateMatrixWorld(true); } const A = ARMS(t, cam);   // тело подаётся к цели рук   // arms.js: руки по действиям в мире
        for (const sd of ['L', 'R']) { const h = H3[sd]; if (!h) continue; if (sd === 'R' && PH.m.visible) continue; const a = A[sd]; h.group.visible = !!a; if (!a) continue; h.pose(a.pose); h.place(a.w, a.fwd, a.palm); h.group.scale.setScalar(1); } }
      else for (const sd of ['L', 'R']) { const h = H3[sd], s0 = st[sd]; if (!h) continue; if (sd === 'R' && PH.m.visible) continue; h.group.visible = !!s0; if (!s0) continue;
        h.pose(typeof s0.pose === 'string' ? toPose3(s0.pose) : (s0.pose && s0.pose.curl && Array.isArray(s0.pose.thumb) ? s0.pose : toPose3(s0.pose)));
        const side = sd === 'L' ? -1 : 1, kp = palmK(s0.pose), br = Math.sin(t * Math.PI * 2 * .25 + side) * .003, tr = s0.tremble ? [Math.sin(t * 71 + side) * .0025 * s0.tremble, Math.sin(t * 83 + side) * .0025 * s0.tremble] : [0, 0];
        const x = ((s0.at[0] + swayX) * 2 - 1) * th * cam.aspect * D + tr[0], y = -(s0.at[1] * 2 - 1) * th * D - .02 + br + tr[1];   // запястье чуть выше точки at: в кадре видна манжета   // at — запястье в долях кадра
        const fwd = new THREE.Vector3(-side * .12 + (s0.rot || 0) * .6, .72 + .1 * kp, -.68 + .1 * kp), palm = new THREE.Vector3(side * (s0.pose === 'edge' || s0.pose === 'edgeGrip' ? -1 : 0), -.5 + .95 * kp, -1 + 2 * kp);
        h.place(new THREE.Vector3(x, y, -D), fwd, palm); h.group.scale.setScalar(s0.s || 1); } }
    fin.uniforms.uT.value = t * fps; fin.uniforms.uCold.value = EY.cold; fin.uniforms.uBlink.value = EY.blink; fin.uniforms.uWoozy.value = EY.woozy; fin.uniforms.uFrost.value = EY.frost;
    comp.render();
  }
  return { W, H, fps, dur, cuts, renderer, scene, cam, phone, left, hud, render, ready,
    camKeys(k) { KEYS = k.slice().sort((a, b) => a[0] - b[0]); DT = null; }, lookHook(fn) { LOOKHOOK = fn; }, speakerPos(fn) { SPEAKERPOS = fn; }, camCuts(c) { CAMCUTS = c.slice(); DT = null; }, downOK(fn) { DOWNOK = fn; DT = null; }, upOK(fn) { UPOK = fn; DT = null; }, camKeyRaw: t => camKey(t), /* ключи сортируются */ camAt(t) { const { p, l } = camRaw(t); return { x: p.x, y: p.y, z: p.z, lx: l.x, ly: l.y, lz: l.z }; },   // lx, lz — куда смотрит (для qa: кто в кадре)
    handGroup(sd) { return H3[sd] ? H3[sd].group : null; },
    // точка между кончиками пальцев в позе pose — в координатах группы кисти (куда вставлять карандаш/мел)
    pinchLocal(sd, pose, fingers = ['thumb-tip', 'index-finger-tip']) { const h = H3[sd]; if (!h) return null; const save = h.group.matrixWorld.clone();
      h.pose(typeof pose === 'string' ? POSES3[pose] : pose); h.group.updateMatrixWorld(true); const v = new THREE.Vector3(); for (const n of fingers) v.add(h.bones[n].getWorldPosition(new THREE.Vector3())); v.multiplyScalar(1 / fingers.length);
      return h.group.worldToLocal(v); }, eyes(o) { EY = { ...EY, ...o }; }, handKeys(k) { handKeys = k; }, arms(fn, lean) { ARMS = fn; ARMS_LEAN = lean || null; }, hands(st) { handNow = st || {}; }, torch(k) { torch.intensity = k; }, ease };
}
