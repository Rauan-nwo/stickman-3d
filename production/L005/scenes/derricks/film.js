// derricks/film.js — L005 3D-derricks: длинный пролёт над нефтяным полем Восточного Техаса, 1930, закат (запасная 3D-сцена к плейту L01:
// рисованная панорама — только для коротких сдвигов, долгий пролёт — здесь; решение Рауана 2026-11-25). Мир кодом, единый масштаб (метры):
//   - деревянные буровые вышки 1930-х (решётка из брусьев: 4 стойки с сужением, пояса через ~3.2 м, крестовые раскосы на гранях, площадка,
//     кронблок наверху, рядом дощатый сарай-машинное отделение) — 70 штук группами по полю, ближе к трассе камеры гуще;
//   - красная земля с пятнами нефти и травой, извилистая грунтовая дорога с колеями, сосны группами (Восточный Техас — сосновые леса),
//     деревянные резервуары, хижины; низкое солнце над горизонтом, пыльная дымка;
//   - стиль «Стикман Нуар» 3D: плоская заливка в 3 тона (toon), чёрный контур (оболочка BackSide), тёплый закатный свет, туман.
//   - хижина Джойнера (SHACK) у дороги и герои hl30 + joiner (2D в 3D, kit5 figures); --set shot=shack — план у хижины, tPat — хлопок по карману;
//   - горизонт без шва: туман земли = цвет низа неба; плоскость земли 16 км (край не виден);
//   - камера: с высоты ~70 м над краем поля летит вперёд и снижается до ~28 м между вышками, в конце поднимает взгляд к солнцу (flight noirCity).
// --set dur=<с> — длина клипа (по умолчанию 10 с); --set camT=<с> — стоп-кадр камеры (отладка, проверочные кадры).
//   node engine/tools/build.mjs production/L005/scenes/derricks
//   node production/L001/film/slots.mjs -- node engine/tools/render.mjs production/L005/scenes/derricks/out/film.html production/L005/scenes/derricks/out/s --stills 15,150,285
import { THREE, V, clamp, E } from 'engine';
import { noirCity, flight } from 'engine/sets/noirCity.js';
import { times, figures, shadowPool, sstep, camPath, gaitPose, lerp, PI } from '../kit5.js';
import { hl30, joiner } from '../../film/chars_L5.js';

const rnd = (() => { let a = 1234567; return () => (a = (a * 16807) % 2147483647) / 2147483647; })();
// 3 тона toon (тень / полутон / свет) — как плоская заливка рисованных плейтов
function toonMap() { const d = new Uint8Array([70, 150, 255]); const t = new THREE.DataTexture(d, 3, 1, THREE.RedFormat); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t; }
const TOON = toonMap();
const toon = (col, o = {}) => new THREE.MeshToonMaterial({ color: col, gradientMap: TOON, ...o });
const INK = new THREE.MeshBasicMaterial({ color: 0x1a0e10, side: THREE.BackSide, fog: true });

// балки: [p0, p1, w] -> InstancedMesh коробок вдоль отрезка + чёрная оболочка (контур) чуть толще
function beams(list, mat, ink = .16) {
  const geo = new THREE.BoxGeometry(1, 1, 1), n = list.length, m = new THREE.InstancedMesh(geo, mat, n), h = new THREE.InstancedMesh(geo, INK, n);
  const up = V(0, 1, 0), M = new THREE.Matrix4(), q = new THREE.Quaternion();
  list.forEach(([a, b, w, d = w], i) => { const dir = b.clone().sub(a), L = dir.length(); q.setFromUnitVectors(up, dir.normalize()); const c = a.clone().add(b).multiplyScalar(.5);
    M.compose(c, q, V(w, L, d)); m.setMatrixAt(i, M); M.compose(c, q, V(w + ink, L + ink, d + ink)); h.setMatrixAt(i, M); });
  m.frustumCulled = h.frustumCulled = false; return [m, h];
}
// одна вышка: основание base м, верх top м, высота H; поворот ry; возвращает балки
function derrick(x, z, H = 25, base = 7.5, top = 1.7, ry = 0) {
  const out = [], c = Math.cos(ry), s = Math.sin(ry), P = (u, v, y) => { const k = y / H, hw = (base + (top - base) * k) / 2; const px = u * hw, pz = v * hw; return V(x + px * c - pz * s, y, z + px * s + pz * c); };
  const C4 = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
  for (const [u, v] of C4) out.push([P(u, v, 0), P(u, v, H), .42]);                                   // стойки
  const lv = []; for (let y = 2.2; y < H - .5; y += 3.2) lv.push(y); lv.push(H - .3);
  for (const y of lv) for (let i = 0; i < 4; i++) { const [u0, v0] = C4[i], [u1, v1] = C4[(i + 1) % 4]; out.push([P(u0, v0, y), P(u1, v1, y), .26]); }   // пояса
  for (let j = 0; j < lv.length - 1; j++) for (let i = 0; i < 4; i++) { const [u0, v0] = C4[i], [u1, v1] = C4[(i + 1) % 4], y0 = lv[j], y1 = lv[j + 1];
    out.push([P(u0, v0, y0), P(u1, v1, y1), .16]); out.push([P(u1, v1, y0), P(u0, v0, y1), .16]); }   // крестовые раскосы
  out.push([P(0, 0, H - .1), P(0, 0, H + 1.6), 2.2, 2.2]);                                            // кронблок
  out.push([V(x, -.2, z), V(x, .7, z), base + 2.4, base + 2.4]);                                      // деревянная площадка
  return out;
}

export default {
  fps: 30, size: [1920, 1080],
  options: { shot: 'flyover', dur: '', key: '', camT: '' },
  setup(stage, o) {
    const shot = ['shack', 'gusher', 'dust'].includes(o.shot) ? o.shot : 'flyover';
    // L005 3D-агент (ревью 1): gusher — из вышки бьёт фонтан нефти на tGush (#26 общий, --set close=1 — крупно #36); dust — по дороге из пыли
    //   проступает фигура в шляпе (Х. Л. Хант) на tFig (#33)
    const T = times(o, shot === 'shack' ? { dur: 5, ev: { tPat: 3.2, tStop: 4.4 }, snap: null } : shot === 'gusher' ? { dur: 2, ev: { tGush: 1.1, tStop: 1.8 }, snap: null }
      : shot === 'dust' ? { dur: 2.9, ev: { tFig: 1.4, tStop: 2.6 }, snap: 1.4 } : { dur: 10, ev: {} }), DUR = T.dur;
    stage.setVignette({ alpha: .45, color: '30,10,8', inner: .42, outer: 1.05, cy: .5 });
    const C = noirCity(stage, {
      fog: .0011, fogStart: 60, haze: .35, hazeH: 18, fogHi: 0xb8645a, fogLo: 0xe09a6a,
      skyTop: 0x4a2c5c, skyMid: 0xc05a52, skyLow: 0xf2a464, clouds: .55, bloom: .55, light: [.3, .25, -.9],
      grade: { sat: 1.04, tint: [1.05, 1, .93], lift: [.012, .006, .004], contrast: 1.06 },
    });
    // горизонт без шва: туман земли = цвет низа неба (было 0xd0806a против неба 0xf2a464 — светлая черта по горизонту)
    C.look.fogColor = 0xf0a262; C.look.fogDensity = .00075; C.look.bg = 0xf2a464;
    const G = C.group;
    G.add(new THREE.HemisphereLight(0xffc49a, 0x5a2a34, 1.25));
    const sun = new THREE.DirectionalLight(0xffb070, 2.1); sun.position.set(300, 160, -900); G.add(sun);

    // ---- земля: красная глина, трава, пятна нефти (холст с повтором) ----
    const gc = document.createElement('canvas'); gc.width = gc.height = 512; const g = gc.getContext('2d');
    g.fillStyle = '#9a4a2c'; g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 260; i++) { g.fillStyle = ['#a8583a', '#8a3e26', '#7a5a2a', '#6a6a2e'][i % 4]; g.globalAlpha = .35; g.beginPath(); g.ellipse(rnd() * 512, rnd() * 512, 8 + rnd() * 40, 4 + rnd() * 16, rnd() * 3, 0, 7); g.fill(); }
    g.globalAlpha = 1;   // пятна нефти — не в повторяющейся текстуре (давали ровную «сыпь»), а лужами у вышек (ниже)
    const gt = new THREE.CanvasTexture(gc); gt.wrapS = gt.wrapT = THREE.RepeatWrapping; gt.repeat.set(160, 160); gt.colorSpace = THREE.SRGBColorSpace; gt.anisotropy = 8;
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(16000, 16000), new THREE.MeshLambertMaterial({ map: gt })); ground.rotation.x = -Math.PI / 2; G.add(ground);

    // ---- грунтовая дорога: лента вдоль кривой, колеи ----
    const road = new THREE.CatmullRomCurve3([V(-40, 0, 200), V(10, 0, 0), V(-30, 0, -250), V(40, 0, -520), V(-20, 0, -820), V(60, 0, -1200), V(20, 0, -1700)]);
    const RP = road.getSpacedPoints(400), pos = [], idx = [];
    RP.forEach((p, i) => { const t = road.getTangentAt(i / 400), nx = -t.z, nz = t.x, w = 6; pos.push(p.x + nx * w, .12, p.z + nz * w, p.x - nx * w, .12, p.z - nz * w); if (i) { const a = (i - 1) * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } });
    const rg = new THREE.BufferGeometry(); rg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); rg.setIndex(idx); rg.computeVertexNormals();
    G.add(new THREE.Mesh(rg, new THREE.MeshLambertMaterial({ color: 0xd89060, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2 })));
    { const R2 = road.getSpacedPoints(400); for (const off of [-2.2, 2.2]) { const pts = R2.map((p, i) => { const t = road.getTangentAt(i / 400); return V(p.x - t.z * off, .2, p.z + t.x * off); });
      G.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: 0x7a3a22 }))); } }   // колеи
    const nearRoad = (x, z, d) => RP.some(p => Math.hypot(p.x - x, p.z - z) < d);

    // ---- вышки: группами, у трассы гуще; рядом сарай машинного отделения ----
    const keys = [
      { p: [-30, 72, 210], at: [0, 0, 20], fov: 46 },
      { p: [-10, 46, -120], at: [20, 12, -420], fov: 46 },
      { p: [12, 30, -480], at: [80, 26, -900], fov: 48 },
      { p: [26, 34, -760], at: [300, 120, -2600], fov: 50 },
    ];
    // зазор с трассой пролёта: высокие вышки и сосны не ближе 34 м по горизонтали к точкам пути, где камера ниже их верха + 10 м (QA D18)
    const PATH = (() => { const P = new THREE.CatmullRomCurve3(keys.map(k => V(...k.p)), false, 'centripetal'); return P.getSpacedPoints(160); })();
    const nearPath = (x, z, top) => PATH.some(p => p.y < top + 10 && Math.hypot(p.x - x, p.z - z) < 34);
    const SHACK = V(-19, 0, -62), nearShack = (x, z, d) => Math.hypot(x - SHACK.x, z - SHACK.z) < d;
    const spots = [], tryAdd = (x, z, min = 30) => { if (nearRoad(x, z, 16) || nearShack(x, z, 30) || nearPath(x, z, 30) || spots.some(s => Math.hypot(s[0] - x, s[1] - z) < min)) return false; spots.push([x, z]); return true; };
    for (let i = 0; i < 4000 && spots.length < 150; i++) { const z = 120 - rnd() * 1900, x = (rnd() - .5) * (z < -900 ? 1400 : 480); tryAdd(x, z, 22); }   // бум 1930-х: вышки стояли тесно
    const W = [], houses = [];
    spots.forEach(([x, z], i) => { const H = 22 + rnd() * 6, ry = rnd() * .6; W.push(...derrick(x, z, H, 7 + rnd(), 1.6, ry)); houses.push({ x: x + 7, z: z + 3 + rnd() * 3, w: 5, d: 4, h: 3, ry }); });
    beams(W, toon(0x9a5c30), .3).forEach(m => G.add(m));
    for (const [x, z] of spots) if (rnd() < .6) { const m = new THREE.Mesh(new THREE.CircleGeometry(1, 20), new THREE.MeshBasicMaterial({ color: 0x1e1012, fog: true, polygonOffset: true, polygonOffsetFactor: -3 }));
      m.rotation.x = -Math.PI / 2; m.position.set(x + (rnd() - .5) * 10, .15, z + 6 + rnd() * 6); m.scale.set(4 + rnd() * 5, 2 + rnd() * 3, 1); G.add(m); }   // лужи нефти у вышек
    // сараи, хижины, деревянные резервуары
    const box = (list, col) => beams(list.map(b => [V(b.x, 0, b.z), V(b.x, b.h, b.z), b.w, b.d]), toon(col)).forEach(m => G.add(m));
    for (let i = 0; i < 9; i++) { let x, z; do { x = (rnd() - .5) * 500; z = 60 - rnd() * 1300; } while (nearRoad(x, z, 14) || nearShack(x, z, 25)); houses.push({ x, z, w: 9, d: 7, h: 4.2 }); }
    box(houses, 0xb89a74);
    beams(houses.map(b => [V(b.x, b.h, b.z), V(b.x, b.h + 1.4, b.z), b.w + 1, b.d + 1]), toon(0x6a4a3a)).forEach(m => G.add(m));   // крыши
    const tanks = []; for (let i = 0; i < 10; i++) { const x = (rnd() - .5) * 600, z = 40 - rnd() * 1400; if (!nearRoad(x, z, 18) && !nearShack(x, z, 25)) tanks.push([x, z]); }
    for (const [x, z] of tanks) { const m = new THREE.Mesh(new THREE.CylinderGeometry(5, 5, 6, 20), toon(0x9a5a30)); m.position.set(x, 3, z); G.add(m);
      const h = new THREE.Mesh(new THREE.CylinderGeometry(5.15, 5.15, 6.2, 20), INK); h.position.copy(m.position); G.add(h); }
    // ---- сосны: группы (Восточный Техас), не на дороге и не вплотную к вышкам ----
    const pines = []; for (let c = 0; c < 96; c++) { const cx = (rnd() - .5) * 1300, cz = 180 - rnd() * 2000;   // сосны гуще, как на плейте L01 (Восточный Техас)
      for (let k = 0; k < 11; k++) { const x = cx + (rnd() - .5) * 70, z = cz + (rnd() - .5) * 70; if (!nearRoad(x, z, 12) && !nearShack(x, z, 22) && !nearPath(x, z, 27) && !spots.some(s => Math.hypot(s[0] - x, s[1] - z) < 10)) pines.push([x, z, 15 + rnd() * 12]); } }
    const cone = new THREE.ConeGeometry(1, 1, 7), coneM = new THREE.InstancedMesh(cone, toon(0x2e4a2a), pines.length * 3), coneH = new THREE.InstancedMesh(cone, INK, pines.length * 3);
    const M4 = new THREE.Matrix4(), I = new THREE.Quaternion();
    pines.forEach(([x, z, h], i) => { for (let k = 0; k < 3; k++) { const r = h * (.32 - k * .07), y = h * (.45 + k * .2); M4.compose(V(x, y, z), I, V(r, h * .38, r)); coneM.setMatrixAt(i * 3 + k, M4); M4.compose(V(x, y, z), I, V(r + .25, h * .38 + .25, r + .25)); coneH.setMatrixAt(i * 3 + k, M4); } });
    coneM.frustumCulled = coneH.frustumCulled = false; G.add(coneM, coneH);
    beams(pines.map(([x, z, h]) => [V(x, 0, z), V(x, h * .4, z), .7]), toon(0x4a2a1a)).forEach(m => G.add(m));   // стволы

    // ---- солнце: диск над горизонтом (свечение через bloom) ----
    const sc = document.createElement('canvas'); sc.width = sc.height = 256; const s2 = sc.getContext('2d'), gr = s2.createRadialGradient(128, 128, 30, 128, 128, 128);
    gr.addColorStop(0, '#fff2b0'); gr.addColorStop(.42, '#ffd070'); gr.addColorStop(.5, 'rgba(255,160,80,.45)'); gr.addColorStop(1, 'rgba(255,120,60,0)'); s2.fillStyle = gr; s2.fillRect(0, 0, 256, 256);
    const st = new THREE.CanvasTexture(sc); st.colorSpace = THREE.SRGBColorSpace;
    const sunSp = new THREE.Sprite(new THREE.SpriteMaterial({ map: st, fog: false, depthWrite: false, transparent: true })); sunSp.position.set(420, 150, -3200); sunSp.scale.setScalar(620); G.add(sunSp);

    // ---- камера: высоко над краем поля -> вперёд и ниже между вышками -> взгляд к солнцу ----
    // ---- хижина Джойнера у дороги: дощатый сруб, двускатная крыша, дверь и окно; позади — одна вышка (композиция плана shack) ----
    {
      const wood = toon(0x9a7450), roof = toon(0x5e3a2a), dark = new THREE.MeshBasicMaterial({ color: 0x1a0e0c, fog: true });
      const add = (geo, mat, x, y, z, ry = 0, rz = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(SHACK.x + x, y, SHACK.z + z); m.rotation.set(0, ry, rz); G.add(m);
        const h = new THREE.Mesh(geo, INK); h.position.copy(m.position); h.rotation.copy(m.rotation); h.scale.setScalar(1.04); G.add(h); return m; };
      add(new THREE.BoxGeometry(4, 2.8, 5.4), wood, 0, 1.4, 0);
      for (const s2 of [-1, 1]) add(new THREE.BoxGeometry(2.6, .14, 6.0), roof, s2 * 1.05, 3.35, 0, 0, -s2 * .62);
      const door = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 2.0), dark); door.position.set(SHACK.x + 2.02, 1.0, SHACK.z + .9); door.rotation.y = PI / 2; G.add(door);
      const win = new THREE.Mesh(new THREE.PlaneGeometry(.9, .7), new THREE.MeshBasicMaterial({ color: 0xffb860, fog: true })); win.position.set(SHACK.x + 2.02, 1.65, SHACK.z - 1.3); win.rotation.y = PI / 2; G.add(win);
      for (const zz of [-1.75, -.85]) { const b = new THREE.Mesh(new THREE.BoxGeometry(.06, .8, .06), dark); b.position.set(SHACK.x + 2.04, 1.65, SHACK.z + zz + .45); G.add(b); }
      beams(derrick(SHACK.x - 22, SHACK.z - 52, 25, 7.5, 1.6, .3), toon(0x9a5c30), .3).forEach(m => G.add(m));
      beams([[V(SHACK.x + 3.2, 0, SHACK.z - 2.4), V(SHACK.x + 3.2, 1.1, SHACK.z - 2.4), .12], [V(SHACK.x + 3.2, 0, SHACK.z + 2.6), V(SHACK.x + 3.2, 1.1, SHACK.z + 2.6), .12],
        [V(SHACK.x + 3.2, .95, SHACK.z - 2.4), V(SHACK.x + 3.2, .95, SHACK.z + 2.6), .08]], toon(0x7a5434), .1).forEach(m => G.add(m));   // жердь коновязи
    }
    // ---- герои: Х. Л. Хант 1930 и Джойнер у хижины (лицом друг к другу); на tPat Хант хлопает по нагрудному карману с картами ----
    const HL = hl30(), JO = joiner(), pHL = V(SHACK.x + 5.4, 0, SHACK.z + .2), pJO = V(SHACK.x + 3.9, 0, SHACK.z + 1.9);
    const SH = shadowPool(G, 2, { size: [.9, .5], opacity: .5 });
    const figs = figures(stage, { fog: { color: [240, 162, 98], density: .00075, max: .6 }, light: [1, -.25], warm: '#ffb878' });
    const cast = t => {
      const S = HL.spec, ch = S.pins.chest || [0, -520];
      let R; if (T.tPat != null && T.tPat >= 0) { const k = sstep(t, T.tPat - .3, .25) * (1 - sstep(t, T.tPat + .7, .3)), tap = t > T.tPat && t < T.tPat + .6 ? 14 * Math.abs(Math.sin((t - T.tPat) * PI * 5)) : 0;
        if (k > 0) R = { k, fig: [ch[0] + 34, ch[1] - 10 - tap] }; }
      return [
        { C: HL, pos: pHL, o: { view: 'threeQuarter', facing: -1, keys: [[0, 'smirk']], R }, seed: 5 },
        { C: JO, pos: pJO, o: { view: 'threeQuarter', facing: 1, keys: [[0, 'calm']], R: { k: sstep(t, .5, .4) * (1 - sstep(t, 2.4, .5)), fig: [JO.spec.pins.chest ? JO.spec.pins.chest[0] + 150 : 150, (JO.spec.pins.chest ? JO.spec.pins.chest[1] : -520) + 40 + 18 * Math.sin(t * 5)] } }, seed: 9 },   // Джойнер показывает рукой (не «мёртвый план»)
      ];
    };
    // ---- фонтан нефти из вышки за хижиной ----
    const DR = V(SHACK.x - 22, 0, SHACK.z - 52), TOP = DR.y + 26, GN = 260, LIFE = 2.3;
    const gushM = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), toon(0x241210), GN), gushH = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), INK, GN);
    gushM.frustumCulled = gushH.frustumCulled = false; if (shot === 'gusher') G.add(gushM, gushH);
    const gP = Array.from({ length: GN }, (_, i) => ({ ph: i / GN, vy: 15 + rnd() * 7, vx: (rnd() - .5) * 3.6, vz: (rnd() - .5) * 3.6, s: .7 + rnd() * .8 }));
    const pool = new THREE.Mesh(new THREE.CircleGeometry(1, 28), new THREE.MeshBasicMaterial({ color: 0x1a0c0a, fog: true, polygonOffset: true, polygonOffsetFactor: -4 })); pool.rotation.x = -PI / 2; pool.position.set(DR.x + 3, .2, DR.z + 3); if (shot === 'gusher') G.add(pool);
    const M4g = new THREE.Matrix4();
    const gush = t => { const tg = T.tGush ?? 1e9; pool.scale.setScalar(Math.max(.01, 9 * clamp((t - tg) / 3)));
      gP.forEach((p, i) => { const a = t - tg - p.ph * LIFE;   // струя за 0.3 с пробивает вверх (первые частицы — самые быстрые)
        if (t - tg < .3 && p.ph > (t - tg) / .3 * .25) { M4g.makeScale(0, 0, 0); gushM.setMatrixAt(i, M4g); gushH.setMatrixAt(i, M4g); return; } let sc = 0, x = 0, y = -9, z = 0;
        if (a >= 0) { const q = a % LIFE; x = DR.x + p.vx * q + 1.2 * q; y = TOP + p.vy * q - 4.9 * q * q; z = DR.z + p.vz * q; sc = y > .3 ? p.s * (1 + .6 * q) * clamp(q / .08) : 0; }
        M4g.makeScale(sc, sc * 1.3, sc).setPosition(x, y, z); gushM.setMatrixAt(i, M4g); M4g.makeScale(sc * 1.12, sc * 1.3 * 1.1, sc * 1.12).setPosition(x, y, z); gushH.setMatrixAt(i, M4g); });
      gushM.instanceMatrix.needsUpdate = gushH.instanceMatrix.needsUpdate = true; };
    // ---- пыль на дороге (спрайты), из которой выходит фигура в шляпе ----
    const RPn = road.getSpacedPoints(400), near = z => RPn.reduce((b, p) => (Math.abs(p.z - z) < Math.abs(b.z - z) ? p : b), RPn[0]);
    const camRoad = near(48), figA = near(22), figB = near(36), dustSp = [];
    if (shot === 'dust') { const dt = new THREE.CanvasTexture((() => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
        g.addColorStop(0, 'rgba(255,255,255,.9)'); g.addColorStop(.6, 'rgba(255,255,255,.35)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); return c; })());
      for (let i = 0; i < 46; i++) { const p = near(10 + rnd() * 26), sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: dt, color: 0xd89a6a, transparent: true, opacity: .32 + rnd() * .2, depthWrite: false, fog: true }));
        sp.position.set(p.x + (rnd() - .5) * 9, .8 + rnd() * 2.6, p.z); sp.scale.setScalar(4 + rnd() * 4); G.add(sp); dustSp.push({ sp, x0: sp.position.x, ph: rnd() * 6, o0: sp.material.opacity }); } }
    // кто в кадре по плану: shack — оба; gusher — Хант смотрит на фонтан (спиной, у дороги); dust — Хант выходит из пыли к камере; flyover — никого
    const castX = t => {
      if (shot === 'shack') return cast(t);
      if (shot === 'gusher') return [];   // фонтан — без героя: камера смотрит вверх на вышку, человек целиком в кадр входит только мелким вдали (QA F39)
      if (shot === 'dust') { const tf = T.tFig ?? 1.4, u = clamp((t - tf + .9) / 2.2), p = V(lerp(figA.x, figB.x, u), 0, lerp(figA.z, figB.z, u)), w = u > 0 && u < 1 ? 1 : 0;
        const g = gaitPose(HL, 'walk', u * figA.distanceTo(figB), { view: 'front', facing: 1, w, stride: 150 });
        return [{ C: HL, pos: p, o: { view: 'front', facing: 1, keys: [[0, 'smirk']], pose: g.pose, swing: g.swing }, haze: .92 * (1 - sstep(t, tf - .25, .7)), hazeCol: [216, 150, 106], seed: 5 }]; }
      return [];
    };
    let camera;
    if (shot === 'gusher') {
      const K = o.close === '1' ? [{ p: [DR.x + 22, 2.4, DR.z + 34], at: [DR.x, 24, DR.z], fov: 50 }, { p: [DR.x + 20, 2.3, DR.z + 31], at: [DR.x, 24.5, DR.z], fov: 49.5 }]
        : [{ p: [DR.x + 30, 2.1, DR.z + 50], at: [DR.x, 17, DR.z], fov: 46 }, { p: [DR.x + 27.5, 2.05, DR.z + 46], at: [DR.x, 17.5, DR.z], fov: 45.5 }];
      const cp = camPath(K, { dur: DUR, tStop: T.tStop, snaps: [T.snap], zoom: .08, accel: .15, decel: .55, creep: .01 }); camera = t => cp(o.camT !== '' ? +o.camT : t);
    } else if (shot === 'dust') {
      const K = [{ p: [camRoad.x + 1.2, 1.7, camRoad.z], at: [figB.x, 1.4, figB.z - 20], fov: 40 }, { p: [camRoad.x + 1.1, 1.68, camRoad.z - 2.5], at: [figB.x, 1.4, figB.z - 20], fov: 39.5 }];
      const cp = camPath(K, { dur: DUR, tStop: T.tStop, snaps: [T.snap], zoom: .1, accel: .1, decel: .5, creep: .01 }); camera = t => cp(o.camT !== '' ? +o.camT : t);
    } else if (shot === 'shack') {
      const K = [{ p: [SHACK.x + 8.0, 1.6, SHACK.z + 4.2], at: [SHACK.x + 4.5, 1.2, SHACK.z + .9], fov: 40 }, { p: [SHACK.x + 7.4, 1.58, SHACK.z + 3.6], at: [SHACK.x + 4.5, 1.2, SHACK.z + .95], fov: 40 }];   // средний план: герои ~половина высоты кадра
      const cp = camPath(K, { dur: DUR, tStop: T.tStop, accel: .2, decel: .5, creep: .01 }); camera = t => cp(o.camT !== '' ? +o.camT : t);
    } else {
      const fl = flight(keys, { dur: DUR, accel: .15, decel: .35 }); camera = t => fl(o.camT !== '' ? +o.camT : clamp(t, 0, DUR));
    }
    return { duration: DUR, scenes: [{ id: 'derricks:' + shot, from: 0, to: DUR, set: C, camera,
      update(t) { SH.hideAll(); if (shot === 'gusher') gush(t); for (const d of dustSp) { d.sp.position.x = d.x0 + .8 * t + .3 * Math.sin(t * .7 + d.ph); d.sp.material.opacity = d.o0 * (1 - .45 * sstep(t, (T.tFig ?? 9) - .3, .9)); }
        castX(t).forEach((it, i) => SH.set(i, it.pos, [.95, .5], shot === 'dust' ? .5 * (1 - (it.haze ?? 0)) : .5)); },
      chars(t) { figs.draw(castX(t), t); } }] };
  },
};
