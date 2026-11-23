// memphis/film.js — L002 #183 «Follow the money to Memphis.» (гл. 5): ночной пролёт над Мемфисом к заводу Colossus.
// Ревью 2 (R7, REVIEW_2_ch4-7 №38–39): прежний вариант — плейт завода с земли и полоса коробок без улиц. Теперь всё в 3D, единый масштаб (метры):
//   - город — сетка улиц (кварталы 64 × 64 м, улицы 14/12 м с разметкой, тротуарами и пятнами фонарей на мокром асфальте), дома-коробки
//     8–24 м стоят по участкам кварталов рядами вдоль улиц, окна горят по-ночному; фонари-точки по периметру кварталов;
//   - край города (z −700): дальше пустырь (трава) и забор вдоль двора завода — как в #184 (забор перед заводом);
//   - завод Colossus (z −870 … −1030): длинный кирпичный корпус 400 × 160 × 24 м с бра и тёплыми конусами света на фасаде
//     (как на плейте L15), вентблоки на крыше; слева — ряд газовых турбин (корпуса + трубы 44 м), над трубами — пар;
//   - камера — грамматика шотлиста «пролёт → стоп → рывок на «Memphis»»: летит С ХОДУ почти отвесно над сеткой улиц (кварталы читаются
//     сверху), снижается и поднимает взгляд — впереди открывается завод на краю города; останавливается, на «Memphis» — рывок к заводу.
// Подпись «MEMPHIS, TN» делает фильм (ядро).   --set dur=<с> — длина клипа; --set camT=<с> — стоп-кадр камеры (отладка)
import { THREE, V, clamp, E } from 'engine';
import { noirCity, cityGrid, flight, paintedRow, NC } from 'engine/sets/noirCity.js';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { softTex } from 'engine/core/textures.js';
import { clipTimes } from '../colossus/timing.js';

const PI = Math.PI;
const fovZoom = (fov, z) => 2 * Math.atan(Math.tan(fov * PI / 360) / z) * 180 / PI;
const gauss = (x, z, cx, cz, r) => Math.exp(-((x - cx) ** 2 + (z - cz) ** 2) / (2 * r * r));

// фасад корпуса завода: кирпич, пилястры через 25 м, бра над каждым пролётом с тёплым конусом света вниз, карниз, цоколь
function facadeTex(Wm, Hm, ppm = 10) {
  const w = Math.round(Wm * ppm), h = Math.round(Hm * ppm), c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#4a2a26'); gr.addColorStop(.5, '#6b3a2a'); gr.addColorStop(1, '#5a3024'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  const bay = 25 * ppm, n = Math.round(w / bay);
  for (let i = 0; i < n; i++) {
    const x0 = i * bay, cx = x0 + bay / 2, ly = h * .3;
    const cone = g.createRadialGradient(cx, ly, 4, cx, ly + h * .25, h * .75);           // конус света бра вниз по стене
    cone.addColorStop(0, 'rgba(255,190,90,.95)'); cone.addColorStop(.35, 'rgba(240,140,50,.55)'); cone.addColorStop(1, 'rgba(200,90,30,0)');
    g.save(); g.beginPath(); g.moveTo(cx - 8, ly); g.lineTo(cx + 8, ly); g.lineTo(cx + bay * .42, h); g.lineTo(cx - bay * .42, h); g.closePath(); g.fillStyle = cone; g.fill(); g.restore();
    const up = g.createLinearGradient(0, h, 0, h * .6); up.addColorStop(0, 'rgba(255,170,70,.55)'); up.addColorStop(1, 'rgba(255,170,70,0)');   // подсветка от цоколя
    g.fillStyle = up; g.fillRect(cx - bay * .3, h * .6, bay * .6, h * .4);
    g.fillStyle = '#ffd9a0'; g.fillRect(cx - 9, ly - 4, 18, 8); g.fillStyle = '#1a1214'; g.fillRect(cx - 12, ly - 12, 24, 8);   // бра
    g.fillStyle = '#3e2420'; g.fillRect(x0, 0, 2.2 * ppm, h);                              // пилястра
    g.fillStyle = 'rgba(255,170,110,.12)'; g.fillRect(x0 + 2.2 * ppm, 0, 3, h);
    g.strokeStyle = '#140c10'; g.lineWidth = 3; g.beginPath(); g.moveTo(x0 + 2.2 * ppm, 0); g.lineTo(x0 + 2.2 * ppm, h); g.stroke();
  }
  g.fillStyle = '#2a1a1c'; g.fillRect(0, 0, w, 1.6 * ppm); g.fillStyle = '#d07a3a'; g.fillRect(0, 1.6 * ppm, w, 3);   // карниз + тёплая кромка
  g.fillStyle = '#2c1c1c'; g.fillRect(0, h - 1.2 * ppm, w, 1.2 * ppm);                     // цоколь
  g.strokeStyle = '#0c080c'; g.lineWidth = 6; g.strokeRect(0, 0, w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.userData.ready = true;
  return t;
}

export default {
  fps: 30, size: [1920, 1080],
  options: { dur: '', camT: '' },
  setup(stage, o) {
    const T = clipTimes('5|Follow the money to Memphis');
    const DUR = o.dur ? +o.dur : T.dur, SNAP = T.snap ?? T.word('memphis'), TSTOP = Math.max(.45, SNAP - .1);
    stage.setVignette({ alpha: .5, color: '3,5,14', inner: .42, outer: 1.05, cy: .5 });
    const C = noirCity(stage, {
      fog: .00052, fogStart: 120, haze: .32, hazeH: 26, fogHi: 0x0c2240, fogLo: 0x174a5c,
      skyTop: 0x071d39, skyMid: 0x0b2a48, skyLow: 0x125470, clouds: .35, bloom: .55, light: [-.5, .7, .6],
      grade: { sat: .95, tint: [.96, 1, 1.04], lift: [.006, .01, .022], contrast: 1.06 },
    });
    // ---- геометрия (метры): полёт к −z; ось главной улицы x = 0 ----
    const CELL = 64, SW = [14, 12], GZ = 0;                      // сетка улиц: оси улиц x = k·64, z = k·64
    const ZE = -704, ZY = -846, ZF = -870, HD = 160, HH = 24;     // край города (ось последней улицы), забор двора, фасад, глубина/высота корпуса
    const HX0 = -50, HX1 = 350;                                  // корпус по x
    const ZW = -1190, ZB = -1900;                                // за заводом — полоса деревьев и река (Миссисипи) до дальнего берега ZB
    // ревью 3 (#183 крит): одна панорама с плейтом L15 (#184–#188) — за рекой слева от завода даунтаун с пирамидой и арочный мост;
    //   за даунтауном — берег (суша), поэтому горизонт = силуэт города на фоне неба, а не вода до верха кадра
    C.makeGround({ water: [-6000, ZB, 6000, ZW], waterCol: 0x0b1a2a, wetWater: .8, city: [-6000, ZY, 6000, 6000], lawn: [-6000, ZY, 6000, ZE - SW[1] / 2], grass: 0x1a2a24,
      grid: [0, GZ, CELL, CELL], streetW: SW, wetStreet: .32, streak: .06, lampK: .7, lampR: 5, asphalt: 0x18212f, walk: 0x2a3446 });
    // ---- город: кварталы до края (последний квартал кончается у улицы ZE) ----
    const g = cityGrid({ x0: -1500, x1: 1500, z0: ZE + 4, z1: 420, grid: [0, GZ, CELL, CELL], streetW: SW, seed: 23, lampStep: 30, lampY: 6,
      heightAt: (x, z) => 11 + 4 * Math.sin(x * .013 + z * .007) + 46 * gauss(x, z, -820, -380, 170) + 22 * gauss(x, z, 760, -120, 220),
      styleAt: (x, z, h, r) => (h > 40 ? (r() < .4 ? 1 : 0) : (r() < .5 ? 2 : 0)), tiers: true, roofStuff: true,
      palette: [0x2a3a56, 0x31435e, 0x3a2e38, 0x26384a, 0x44403e, 0x3c3a4c, 0x4a3a34, 0x2e3e4e], lit: [.25, .55], warm: [.6, .9] });
    for (const s of g.specs) if (s.style === 2) { s.cell = [3.6, 3.4]; s.shop = s.h < 16 && (s.seed > .5); }
    // ---- завод: корпус, вентблоки, турбины, трансформаторы, забор ----
    const brick = 0x6a3a2a, steel = 0x5e5c58, dark = 0x2c2a30;
    const plant = [];
    plant.push({ x: (HX0 + HX1) / 2, z: ZF - HD / 2, w: HX1 - HX0, d: HD, h: HH, color: brick, style: 3, cell: [0, 0], seed: .31, wob: 0 });
    plant.push({ x: (HX0 + HX1) / 2, z: ZF - HD / 2, y: HH, w: HX1 - HX0 - 2, d: HD - 2, h: .8, color: 0x3a3a44, style: 3, cell: [0, 0], seed: .32, wob: 0 });   // крыша — тёмный рубероид, не кирпич
    for (let i = 0; i < 7; i++) for (let j = 0; j < 2; j++)                                    // вентблоки на крыше (как на плейте — ряды)
      plant.push({ x: HX0 + 40 + i * 50, z: ZF - 40 - j * 70, y: HH, w: 30, d: 22, h: 7, color: 0x56606e, style: 3, cell: [0, 0], seed: .5 + i * .03, wob: 0 });
    const TX = [-170, -138, -106, -74];   // ревью 3: четыре турбины у стены корпуса, как на плейте L15                                                 // турбины слева от корпуса
    for (const x of TX) {
      plant.push({ x, z: ZF - 22, w: 24, d: 34, h: 12, color: steel, style: 3, cell: [0, 0], seed: .7, wob: 0 });   // корпус турбины
      plant.push({ x, z: ZF - 2, w: 18, d: 6, h: 4, color: 0x8a6a40, style: 3, cell: [0, 0], seed: .72, wob: 0 });     // площадка с перилами
    }
    for (let i = 0; i < 6; i++) plant.push({ x: HX0 + 20 + i * 14, z: ZF + 8, w: 10, d: 6, h: 6, color: 0x6e737c, style: 3, cell: [0, 0], seed: .8, wob: 0 });   // трансформаторы у фасада
    plant.push({ x: (TX[0] + HX1) / 2 - 20, z: ZY, w: HX1 - TX[0] + 120, d: .5, h: 2.6, color: dark, style: 3, cell: [0, 0], seed: .9, wob: 0 });     // забор (сетка — тёмная лента)
    for (let x = TX[0] - 70; x <= HX1 + 40; x += 12) plant.push({ x, z: ZY, w: .5, d: .5, h: 3.4, color: 0x1a1a20, style: 3, cell: [0, 0], seed: .91, wob: 0 });   // столбы забора
    // опоры ЛЭП за корпусом (как на плейте): ствол + две траверсы
    const PYL = [[-120, -1080], [60, -1095], [240, -1080], [420, -1070]];
    for (const [x, z] of PYL) { plant.push({ x, z, w: 3, d: 3, h: 46, color: 0x1c2230, style: 3, cell: [0, 0], seed: .95, wob: 0 });
      for (const y of [34, 42]) plant.push({ x, z, y, w: 22, d: 1.2, h: 1.2, color: 0x1c2230, style: 3, cell: [0, 0], seed: .96, wob: 0 }); }
    // полоса деревьев между заводом и рекой, рощи на пустыре по краям
    const tr = (() => { let a = 7; return () => (a = (a * 16807) % 2147483647) / 2147483647; })(), trees = [];
    for (let i = 0; i < 260; i++) { const x = -1400 + tr() * 2800, z = ZW + 20 + tr() * 120; if (z > ZF - HD - 15 && x > -280 && x < HX1 + 30) continue;
      const r = 9 + tr() * 9; trees.push({ x, z, w: r * 2, d: r * 2, h: r * 1.6, color: [0x15261f, 0x1a2c24, 0x122019][i % 3], style: -1, seed: tr() }); }
    for (let i = 0; i < 70; i++) { const x = (tr() < .5 ? -1 : 1) * (480 + tr() * 900), z = ZE - 20 - tr() * 110; const r = 7 + tr() * 7;
      trees.push({ x, z, w: r * 2, d: r * 2, h: r * 1.5, color: 0x18291f, style: -1, seed: tr() }); }
    C.buildings(trees, { blob: true });
    C.buildings([...g.specs, ...plant]);
    // трубы турбин: цилиндры тем же «рисованным» шейдером (3 тона + контур)
    const stacks = TX.map(x => ({ x, z: ZF - 34, r: 3.4, h: 44 }));
    {
      const geo = new THREE.CylinderGeometry(.5, .5, 1, 20, 6); geo.translate(0, .5, 0);
      let hull = new THREE.BufferGeometry(); hull.setAttribute('position', geo.getAttribute('position').clone()); hull.setIndex(geo.index.clone()); hull = mergeVertices(hull, 1e-4); hull.computeVertexNormals();
      const n = stacks.length, aC = new Float32Array(n * 3), aW = new Float32Array(n * 4), aS = new Float32Array(n * 4), aE = new Float32Array(n * 4), col = new THREE.Color(0x6e6a62);
      stacks.forEach((s, i) => { aC.set([col.r, col.g, col.b], i * 3); aW.set([0, 0, 0, 0], i * 4); aS.set([.4 + i * .1, -1, 0, 0], i * 4); aE.set([0, 0, 0, 0], i * 4); });
      for (const q of [geo, hull]) { q.setAttribute('aColor', new THREE.InstancedBufferAttribute(aC, 3)); q.setAttribute('aWin', new THREE.InstancedBufferAttribute(aW, 4));
        q.setAttribute('aSeed', new THREE.InstancedBufferAttribute(aS, 4)); q.setAttribute('aExtra', new THREE.InstancedBufferAttribute(aE, 4)); }
      const M = stacks.map(s => new THREE.Matrix4().compose(V(s.x, 0, s.z), new THREE.Quaternion(), V(s.r * 2, s.h, s.r * 2)));
      const m = new THREE.InstancedMesh(geo, C.buildMat, n), hm = new THREE.InstancedMesh(hull, C.inkMat, n);
      M.forEach((x, i) => { m.setMatrixAt(i, x); hm.setMatrixAt(i, x); }); m.frustumCulled = hm.frustumCulled = false; C.group.add(m); C.group.add(hm);
    }
    // фасад корпуса — рисованная плита в плоскости передней грани (тёплые конусы бра, как на плейте L15)
    C.card(facadeTex(HX1 - HX0, HH), { pos: V((HX0 + HX1) / 2, 0, ZF + .3), height: HH, aspect: (HX1 - HX0) / HH, bb: false, boost: .25, fogK: 1 });
    // ---- свет: фонари города, бра фасада, огни турбин и двора, красные огни на трубах ----
    const L = g.lamps.map(l => [l[0], l[1], l[2], 0xffb050, .8]);
    for (let x = HX0 + 12.5; x < HX1; x += 25) L.push([x, HH * .7, ZF + 1, 0xffc070, 1.3]);
    for (const x of TX) { L.push([x - 8, 6, ZF - 4, 0xffb24a, 1]); L.push([x + 8, 6, ZF - 4, 0xffb24a, 1]); }
    for (const s of stacks) L.push([s.x, s.h + .5, s.z, 0xff4a3a, 1.1]);
    for (let x = TX[0] - 60; x <= HX1 + 30; x += 48) L.push([x, 7, ZY + 2, 0xffd9a0, .9]);              // прожекторы забора
    for (const [x, z] of PYL) L.push([x, 47, z, 0xff4a3a, .9]);
    for (let i = 0; i < 160; i++) L.push([-2500 + tr() * 5000, 3 + tr() * 10, -2300 - tr() * 900, tr() < .7 ? 0xffb050 : 0xcfe6ff, .7]);   // огни дальнего берега
    // ---- дальний берег: даунтаун (башни 60–150 м) левее завода, пирамида, арочный мост через реку (как на плейте L15) ----
    { const DT = paintedRow(C, { z: ZB - 40, x0: -1500, x1: -150, ppm: 3, kind: 'tower', seed: 41, w: [26, 60], step: [.7, 1], base: -2,
        heightAt: x => 28 + 120 * gauss(x, 0, -900, 0, 260) + 40 * gauss(x, 0, -420, 0, 160), lit: .5, spireH: 110, fogK: .55, boost: .45 });
      L.push(...DT.lamps);
      const low = paintedRow(C, { z: ZB - 25, x0: -2600, x1: 2600, ppm: 2, kind: 'tower', seed: 43, w: [30, 70], step: [.8, 1.1], base: -2,
        heightAt: x => 62 + 14 * Math.sin(x * .01), lit: .35, fogK: .55, boost: .4 });
      L.push(...low.lamps);
      // пирамида (Bass Pro Pyramid): стеклянная, рёбра светятся сиренево-розовым; правее даунтауна у воды
      const pc = document.createElement('canvas'); pc.width = 1024; pc.height = 620; const q = pc.getContext('2d');
      const gr = q.createLinearGradient(0, 0, 0, 620); gr.addColorStop(0, '#6a4a9a'); gr.addColorStop(1, '#2a2a5a');
      q.beginPath(); q.moveTo(512, 10); q.lineTo(1014, 610); q.lineTo(10, 610); q.closePath(); q.fillStyle = gr; q.fill();
      q.beginPath(); q.moveTo(512, 10); q.lineTo(600, 610); q.lineTo(1014, 610); q.closePath(); q.fillStyle = 'rgba(20,16,50,.45)'; q.fill();
      q.shadowColor = '#ff7ae0'; q.shadowBlur = 24; q.strokeStyle = '#ff9ae8'; q.lineWidth = 10; q.beginPath(); q.moveTo(10, 610); q.lineTo(512, 10); q.lineTo(1014, 610); q.moveTo(512, 10); q.lineTo(600, 610); q.stroke();
      q.shadowBlur = 0; q.strokeStyle = '#0b0910'; q.lineWidth = 6; q.beginPath(); q.moveTo(10, 610); q.lineTo(512, 10); q.lineTo(1014, 610); q.closePath(); q.stroke();
      const pt = new THREE.CanvasTexture(pc); pt.colorSpace = THREE.SRGBColorSpace; pt.userData.ready = true;
      C.card(pt, { pos: V(-330, -1, ZB - 10), height: 98, aspect: 1024 / 620, bb: false, boost: .5, fogK: .5 });
      L.push([-330, 98, ZB - 8, 0xff8ae0, 1.6]);
      // арочный мост через реку: пролёты с арками, огни по настилу
      const bc = document.createElement('canvas'); bc.width = 2400; bc.height = 300; const b = bc.getContext('2d');
      b.strokeStyle = '#e8a050'; b.lineWidth = 7; b.shadowColor = '#ffb050'; b.shadowBlur = 14;
      for (let i = 0; i < 3; i++) { const x0 = 100 + i * 740, x1 = x0 + 700; b.beginPath(); b.moveTo(x0, 230); b.quadraticCurveTo((x0 + x1) / 2, -60, x1, 230); b.stroke();
        for (let k = 1; k < 12; k++) { const u = k / 12, xx = x0 + (x1 - x0) * u, yy = 230 - 4 * 290 / 2 * u * (1 - u) * 1.0; b.beginPath(); b.moveTo(xx, yy); b.lineTo(xx, 230); b.stroke(); } }
      b.shadowBlur = 0; b.fillStyle = '#1a1620'; b.fillRect(40, 226, 2320, 22); b.fillStyle = '#ffd08a'; for (let x = 60; x < 2360; x += 60) b.fillRect(x, 222, 10, 6);
      b.fillStyle = '#141018'; for (let i = 0; i <= 3; i++) b.fillRect(80 + i * 740, 240, 40, 60);
      const bt = new THREE.CanvasTexture(bc); bt.colorSpace = THREE.SRGBColorSpace; bt.userData.ready = true;
      C.card(bt, { pos: V(-760, -2, (ZW + ZB) / 2), height: 40, aspect: 2400 / 300, bb: false, ry: Math.PI / 2 - .35, boost: .5, fogK: .6 }); }
    C.lamps(L, { k: 1100 });
    C.hazeSheets([{ z: ZE - 60, alpha: .08, h: 16, width: 3000 }, { z: ZF - HD - 40, alpha: .12, h: 30, width: 4000 }]);
    // пар над трубами: облачка поднимаются, растут, тают; снизу подсвечены тёплым (как на плейте)
    const puffs = [];
    stacks.forEach((s, si) => { for (let i = 0; i < 7; i++) {
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: softTex(), color: 0xc8a888, transparent: true, opacity: 0, depthWrite: false, fog: false }));
      sp.renderOrder = 4; C.group.add(sp); puffs.push({ sp, base: V(s.x, s.h + 1, s.z), ph: (si * .21 + i / 7) % 1, s: .8 + .4 * ((i * 37 + si * 11) % 10) / 10 });
    } });
    const PERIOD = 3.2;
    const update = t => {
      for (const q of puffs) {
        const a = (t / PERIOD + q.ph) % 1;
        q.sp.position.copy(q.base).add(V(a * 26 + 4 * Math.sin(a * 5 + q.ph * 9), a * 46, -a * 6));
        q.sp.scale.setScalar((7 + a * 30) * q.s);
        q.sp.material.opacity = .4 * Math.min(1, a * 5) * (1 - a) ** 1.4;
      }
    };
    // ---- камера: с ходу почти отвесно над улицами -> ниже и взгляд вперёд -> стоп перед заводом -> рывок на «Memphis» ----
    const keys = [
      { p: [-6, 250, 300], at: [0, 0, 150], fov: 50 },
      { p: [8, 205, -20], at: [30, 0, -420], fov: 47 },
      { p: [10, 118, -455], at: [-60, 40, ZF - 60], fov: 50 },   // ревью 3: взгляд выше и левее — в кадре даунтаун за рекой и небо над ним
    ];
    const fl = flight(keys, { dur: TSTOP, accel: .02, decel: .62 });
    const AIM = [10, 18, ZF - 10];
    const camera = t => {
      if (o.camT !== '') t = +o.camT;
      const c = fl(Math.min(t, TSTOP)); let z = 1;
      const k = clamp((t - SNAP) / .17);
      if (t > SNAP) { z *= 1 + .14 * E.outCubic(k); if (t > SNAP + .17) z *= 1 + .012 * (t - SNAP - .17); }
      const tg = c.target, e = .3 * E.outCubic(k);
      return { ...c, target: [tg[0] + (AIM[0] - tg[0]) * e, tg[1] + (AIM[1] - tg[1]) * e, tg[2] + (AIM[2] - tg[2]) * e], fov: fovZoom(c.fov, z) };
    };
    return {
      duration: DUR,
      scenes: [{ id: 'memphis', from: 0, to: DUR, set: C, camera, update }],
    };
  },
};
