// racks/film.js — L004, машинный зал: сцена L002 Colossus (hall.js + plate_far.jpg) как есть, поверх — свои слои L004.
//   --set shot=gpu     #102 (гл. 3) «A graphics chip does exactly that.»  — в стойках главного прохода видеокарты (по 6 на дверь,
//        с вентиляторами); до слова тёмные; на «exactly» ВСЕ разом загораются зелёным («millions at once» — не волной), над проходом
//        табло «GPU = MILLIONS AT ONCE». Проезд вдоль правого ряда → стоп → рывок на «exactly».
//   --set shot=agents  #247 (гл. 8) «AI gets a new trick "agents."» — зал в обычном свете; на «agents» над стойками загорается табло
//        «AI AGENTS», по огонькам стоек вглубь бежит волна «работы» (мерцание). Проезд по главному проходу → стоп → рывок.
//   --set shot=cpu     #249 (гл. 8) «And agents need lots of ordinary processors.» — стойка крупно: двери с 8 серверами «CPU»;
//        на «processors» ряды CPU загораются сине-белым сверху вниз (центральный модуль, затем соседние). Наезд → стоп → рывок.
//   --set shot=memory  #278 (гл. 9) «AI data centers are eating the memory,» — двери стоек с табличками «AI» и щелью-«ртом»;
//        на тележке в проходе плашки ОЗУ «MEMORY»; на «eating» плашки срываются и летят в щели стоек (втягиваются ускоряясь,
//        входят ребром и исчезают в корпусе), щель вспыхивает. Наезд → стоп → рывок на «eating».
// Время — из L004 animatic/timing.json + words.json по ключу плана (../timing.js); длина клипа — плана (--set dur).
import { THREE, V, clamp } from 'engine';
import { paint, rbox, decal, tex, camSpline } from 'engine/sets/noirInteriors.js';
import { buildHall, LINES, MAIN, RH, RW, rackZ, lineOf } from '../../../L002/scenes/colossus/hall.js';
import plateFar from '../../../L002/scenes/colossus/assets/plate_far.jpg';
import { clipTimes } from '../timing.js';
import { PI, sstep, flickOn, grammar, lightBoard } from '../kit.js';

const KEYS = { gpu: ['3|A graphics chip does exactly', 'exactly'], agents: ['8|AI gets a new trick', 'agents'],
  cpu: ['8|And agents need lots of ordinary', 'processors'], memory: ['9|AI data centers are eating', 'eating'] };
const RIGHT = lineOf(MAIN, 1), LEFT = lineOf(MAIN, -1);
const FW = RW - .07, FH = RH - .08;                      // лицо стойки (как в hall.js)
const ty = p => RH / 2 + FH * (.5 - p / 1024);           // y в мире по y пикселя текстуры лица (256×1024)

// ---------- текстуры дверей (256×1024, рама как у hall.js) ----------
const door = (x, w, h) => {
  x.fillStyle = '#22324a'; x.fillRect(0, 0, w, h); x.fillStyle = '#121e2f'; x.fillRect(20, 22, w - 40, h - 44);
  x.strokeStyle = '#0b0d17'; x.lineWidth = 6; x.strokeRect(20, 22, w - 40, h - 44); x.lineWidth = 8; x.strokeRect(3, 3, w - 6, h - 6);
};
// видеокарты: 6 кожухов с двумя вентиляторами; световая полоса по верху кожуха (горит в слое glow)
const GY = i => 70 + i * 148, GH = 128;
const gpuTex = () => tex(256, 1024, (x, w, h) => {
  door(x, w, h);
  for (let i = 0; i < 6; i++) {
    const y = GY(i);
    x.fillStyle = '#2b3447'; x.beginPath(); x.roundRect(30, y, w - 60, GH, 10); x.fill(); x.strokeStyle = '#0b0d17'; x.lineWidth = 4; x.stroke();
    x.fillStyle = '#1a2130'; x.fillRect(36, y + 6, w - 72, 12);                                 // полоса (не горит)
    for (const cx of [84, 172]) {
      x.fillStyle = '#0d121c'; x.beginPath(); x.arc(cx, y + 74, 44, 0, 7); x.fill();
      x.strokeStyle = '#3d4a62'; x.lineWidth = 6; for (let b = 0; b < 7; b++) { const a = b * 2 * PI / 7; x.beginPath(); x.moveTo(cx + 10 * Math.cos(a), y + 74 + 10 * Math.sin(a)); x.quadraticCurveTo(cx + 30 * Math.cos(a + .5), y + 74 + 30 * Math.sin(a + .5), cx + 40 * Math.cos(a + .2), y + 74 + 40 * Math.sin(a + .2)); x.stroke(); }
      x.fillStyle = '#4a5a76'; x.beginPath(); x.arc(cx, y + 74, 11, 0, 7); x.fill();
      x.strokeStyle = '#0b0d17'; x.lineWidth = 4; x.beginPath(); x.arc(cx, y + 74, 44, 0, 7); x.stroke();
    }
  }
});
const gpuGlow = () => tex(256, 1024, (x, w, h) => {
  x.fillStyle = '#000'; x.fillRect(0, 0, w, h); x.shadowColor = 'rgba(90,255,120,1)'; x.shadowBlur = 14;
  for (let i = 0; i < 6; i++) { const y = GY(i);
    x.fillStyle = '#8dff9c'; x.fillRect(38, y + 8, w - 76, 8);
    x.strokeStyle = '#46e86a'; x.lineWidth = 5; for (const cx of [84, 172]) { x.beginPath(); x.arc(cx, y + 74, 44, 0, 7); x.stroke(); }
    x.fillStyle = '#b8ffc2'; x.font = 'bold 22px Bahnschrift, Arial'; x.textAlign = 'center'; x.fillText('GPU', w / 2, y + GH - 4); }
  x.shadowBlur = 0;
});
// серверы CPU: 8 юнитов; на каждом — квадрат процессора и крупное «CPU»; огни ряда — в слое glow
const CY = i => 64 + i * 112, CH = 98;
const cpuTex = () => tex(256, 1024, (x, w, h) => {
  door(x, w, h);
  for (let i = 0; i < 8; i++) {
    const y = CY(i);
    x.fillStyle = '#26364e'; x.fillRect(30, y, w - 60, CH); x.fillStyle = '#34496a'; x.fillRect(30, y, w - 60, 5);
    x.strokeStyle = '#0b0d17'; x.lineWidth = 4; x.strokeRect(30, y, w - 60, CH);
    x.fillStyle = '#9aa6b8'; x.fillRect(42, y + 22, 54, 54); x.strokeStyle = '#0b0d17'; x.lineWidth = 3; x.strokeRect(42, y + 22, 54, 54);
    x.fillStyle = '#6b7788'; x.fillRect(52, y + 32, 34, 34);
    x.fillStyle = '#c8d2e0'; x.font = 'bold 50px Bahnschrift, Arial'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('CPU', 160, y + 52);
    x.fillStyle = '#101a28'; for (let k = 0; k < 6; k++) x.fillRect(112 + k * 16, y + 82, 8, 8);
  }
});
// стойка «AI»: табличка AI вверху двери, щель-«рот» посередине (в неё входят плашки), огни ниже
const AI_Y = 150, SLOT_Y = 520;
const aiTex = () => tex(256, 1024, (x, w, h) => {
  door(x, w, h);
  x.fillStyle = '#0c0f16'; x.beginPath(); x.roundRect(40, AI_Y - 70, w - 80, 140, 12); x.fill(); x.strokeStyle = '#3a4252'; x.lineWidth = 6; x.stroke();
  x.fillStyle = '#2a1416'; x.font = 'bold 112px Bahnschrift, Arial'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('AI', w / 2, AI_Y + 6);
  x.fillStyle = '#05070b'; x.beginPath(); x.roundRect(36, SLOT_Y - 22, w - 72, 44, 10); x.fill(); x.strokeStyle = '#4a5466'; x.lineWidth = 6; x.stroke();
  for (let i = 0; i < 5; i++) { const y = 640 + i * 66; x.fillStyle = '#1c2d43'; x.fillRect(34, y, w - 68, 54); x.strokeStyle = '#0b0d17'; x.lineWidth = 3; x.strokeRect(34, y, w - 68, 54); }
});
const aiGlow = () => tex(256, 1024, (x, w, h) => {
  x.fillStyle = '#000'; x.fillRect(0, 0, w, h); x.shadowColor = 'rgba(255,80,60,1)'; x.shadowBlur = 18;
  x.fillStyle = '#ff6a50'; x.font = 'bold 112px Bahnschrift, Arial'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('AI', w / 2, AI_Y + 6);
  x.shadowColor = 'rgba(90,255,120,.9)'; x.shadowBlur = 8; x.fillStyle = '#7dff8e';
  for (let i = 0; i < 5; i++) { const y = 640 + i * 66 + 27; for (let k = 0; k < 3; k++) { x.beginPath(); x.arc(56 + k * 22, y, 6, 0, 7); x.fill(); } x.fillRect(140, y - 5, 50, 10); }
  x.shadowBlur = 0;
});
const slotGlow = () => tex(256, 64, (x, w, h) => {
  x.fillStyle = '#000'; x.fillRect(0, 0, w, h); x.shadowColor = 'rgba(255,150,80,1)'; x.shadowBlur = 16; x.strokeStyle = '#ffb070'; x.lineWidth = 8;
  x.beginPath(); x.roundRect(36, 10, w - 72, 44, 10); x.stroke(); x.shadowBlur = 0;
});

// слой на лица выбранных стоек (InstancedMesh): d — отступ от лица в проход; additive — светящийся слой
function faceLayer(G, list, map, { d = .014, additive = false, order = 3, h = FH, y = RH / 2 } = {}) {
  const mat = additive ? new THREE.MeshBasicMaterial({ map, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, toneMapped: false })
    : new THREE.MeshBasicMaterial({ map, fog: true });
  const m = new THREE.InstancedMesh(new THREE.PlaneGeometry(FW, h), mat, list.length); m.frustumCulled = false; m.renderOrder = order;
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), up = V(0, 1, 0), S = V(1, 1, 1);
  list.forEach((r, i) => { Q.setFromAxisAngle(up, -r.s * PI / 2); M.compose(V(r.x - r.s * d, y, r.z), Q, S); m.setMatrixAt(i, M); m.setColorAt(i, new THREE.Color(additive ? 0 : 1, additive ? 0 : 1, additive ? 0 : 1)); });
  m.instanceMatrix.needsUpdate = true; G.add(m);
  return { mesh: m, set(fn) { const c = new THREE.Color(); list.forEach((r, i) => m.setColorAt(i, c.setScalar(fn(r, i)))); m.instanceColor.needsUpdate = true; } };
}

// плашка ОЗУ: зелёная плата, 8 чёрных чипов, золотые контакты, белая наклейка MEMORY (по обе стороны)
const ramTex = () => tex(512, 136, (x, w, h) => {
  x.fillStyle = '#2f7a4a'; x.fillRect(0, 0, w, h); x.strokeStyle = '#0b0d17'; x.lineWidth = 6; x.strokeRect(3, 3, w - 6, h - 6);
  for (let i = 0; i < 8; i++) { x.fillStyle = '#12151c'; x.fillRect(18 + i * 61, 14, 48, 64); x.fillStyle = '#2b303a'; x.fillRect(22 + i * 61, 18, 40, 4); }
  x.fillStyle = '#f1ead6'; x.fillRect(150, 30, 212, 52); x.strokeStyle = '#0b0d17'; x.lineWidth = 3; x.strokeRect(150, 30, 212, 52);
  x.fillStyle = '#141018'; x.font = 'bold 40px Bahnschrift, Arial'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('MEMORY', 256, 58);
  x.fillStyle = '#d9ad3c'; for (let i = 0; i < 44; i++) x.fillRect(12 + i * 11, h - 26, 7, 20);
  x.fillStyle = '#2f7a4a'; x.fillRect(236, h - 28, 12, 24);                                     // ключ-вырез
});

export default {
  fps: 30, size: [1920, 1080],
  options: { shot: 'gpu', dur: '' },
  setup(stage, o) {
    const shot = KEYS[o.shot] ? o.shot : 'gpu', [KEY, WORD] = KEYS[shot], T = clipTimes(KEY);
    const DUR = o.dur ? +o.dur : T.dur, tE = T.ev[0] ?? T.word(WORD), tSnap = T.snap ?? tE;
    stage.renderer.toneMapping = THREE.NoToneMapping;
    stage.setVignette({ alpha: .5, color: '3,8,14', inner: .42, outer: 1.05, cy: .5 });
    const hall = buildHall(stage, { plate: plateFar, hideSconce: p => p.k === 0 && LINES[p.li].ai === MAIN });
    const G = hall.group, look = { ...hall.look, fogColor: 0x0f2c33, bg: 0x0f2c33, fogDensity: .02 };
    const main = hall.racks.filter(r => (r.li === RIGHT || r.li === LEFT) && r.k < 9);
    let lines = () => 1, lamps = () => 1, extra = () => {}, camera;
    let curT = 0;

    if (shot === 'gpu') {
      // до «exactly» зал в дежурном свете, карты тёмные; на слове все карты разом — зелёным (вспышка 1.35 → 1), огни стоек и лампы — тоже
      hall.setAmbient(.3);
      const base = faceLayer(G, main, gpuTex(), { d: .013 }), glw = faceLayer(G, main, gpuGlow(), { d: .016, additive: true, order: 4 });
      const on = t => flickOn(t, tE);
      lines = (t) => .05 + .95 * on(t); lamps = (t) => .3 + .55 * sstep(t, tE, .12);
      // ревью 1: табло ближе и крупнее (было z −8.6, буквы ≈ 25 px); камера по оси прохода — ближние двери справа не тёмной плитой на треть кадра
      const B = lightBoard(G, V(0, 2.4, -5.4), { w: 2.7, h: .62, rod: 2.2, col: '120,255,150' });
      extra = t => { const k = on(t); glw.set(() => .95 * k); base.set(() => .84 + .12 * k); B.set([{ text: 'GPU = MILLIONS AT ONCE', k: flickOn(t, tE + .1), size: .6 }]); };
      camera = grammar([[0, [-.12, 1.5, .2, .04, 1.62, -8, 42]], [1, [-.05, 1.48, -1.6, .02, 1.7, -9, 41]]], { tStop: tSnap - .18, snaps: [tSnap], zoom: .13 });
    } else if (shot === 'agents') {
      // зал работает; на «agents» табло AI AGENTS над проходом + волна «работы» вглубь: огоньки рядов вспыхивают и мерцают
      hall.setAmbient(.26);
      const flick = (li, k, j, t) => .75 + .25 * Math.sin(t * 31 + li * 1.7 + k * 2.3 + j * 3.1);
      lines = (t, li, k, j) => { const wave = sstep(t, tE + k * .045, .1); return .45 + .55 * wave * flick(li, k, j, t); };
      lamps = (t, li, k) => .55 + .45 * sstep(t, tE + k * .045, .12);
      // ревью 1: другой ракурс, чем #102 (там — по оси прохода): камера у правого ряда, проезд ВДОЛЬ ряда, смотрим на левый ряд по диагонали
      //   (стена стоек уходит вглубь кадра слева направо); табло над проходом развёрнуто к камере
      const B = lightBoard(G, V(-.15, 2.55, -10.4), { w: 2.1, h: .62, rod: 2.1, ry: .24, col: '140,225,255' });
      extra = t => B.set([{ text: 'AI AGENTS', k: flickOn(t, tE), size: .66 }]);
      camera = grammar([[0, [.78, 1.45, -4.4, -1.2, 1.55, -8.6, 46]], [1, [.72, 1.5, -6.4, -1.2, 1.6, -10.9, 45]]], { tStop: tSnap - .18, snaps: [tSnap], zoom: .13 });
    } else if (shot === 'cpu') {
      // стойка крупно: модуль k=1 правого ряда (центр — между 2-й и 3-й стойкой); соседние модули — тоже CPU, загораются позже и слабее
      hall.setAmbient(.32);
      const cpuL = hall.racks.filter(r => r.li === RIGHT && r.k <= 3);
      faceLayer(G, cpuL, cpuTex(), { d: .013 }).set(() => .85);
      // ряд i (сверху) стойки r загорается в tE + задержка: центральный модуль — сверху вниз за ~.3 с, соседние — с запаздыванием и слабее
      const at = (r, i) => tE + Math.abs(r.k - 1) * .12 + i * .04 + (r.j % 2) * .015;
      lines = () => .22; lamps = t => .45 + .2 * sstep(t, tE, .2);
      // огни — 8 полос-слоёв (по ряду): ряды включаются по одному, каждый со своим «миганием»
      const strips = Array.from({ length: 8 }, (_, i) => faceLayer(G, cpuL, cpuGlowRow(), { d: .016 + i * .0002, additive: true, order: 5, h: (CH + 14) * FH / 1024, y: ty(CY(i) + CH / 2) }));
      extra = t => {
        strips.forEach((s, i) => s.set(r => .62 * flickOn(t, at(r, i)) * (r.k === 1 ? 1 : .8)));
      };
      camera = grammar([[0, [-.95, 1.55, -2.2, 1.2, 1.2, -5.5, 42]], [1, [-.5, 1.28, -4.45, 1.2, 1.18, -5.95, 40]]], { tStop: tSnap - .18, snaps: [tSnap], zoom: .12, pw: 2 });
    } else {
      // стойки «AI» правого ряда (модули 0–2); тележка с плашками ОЗУ у левого ряда; на «eating» плашки по одной втягиваются в щели
      hall.setAmbient(.28);
      const aiL = hall.racks.filter(r => r.li === RIGHT && r.k <= 2);
      faceLayer(G, aiL, aiTex(), { d: .013 });
      const glw = faceLayer(G, aiL, aiGlow(), { d: .016, additive: true, order: 4 });
      const slots = faceLayer(G, aiL, slotGlow(), { d: .019, additive: true, order: 5, h: FH * 64 / 1024, y: ty(SLOT_Y) });
      lines = (t, li, k) => li === RIGHT ? .1 : .5; lamps = t => .55;
      // тележка-стеллаж: 2 колонки × 5 рядов плашек лицом к камере
      // ревью 1: после последнего пуска тележка откатывается влево-вглубь (разворачиваясь вдоль прохода), камера уходит на стойки AI —
      //   пустая решётка тележки не стоит поперёк нижней трети; плашки летят в щели ближних стоек AI справа (видимые в конце плана)
      const cart = new THREE.Group(); cart.position.set(-.35, 0, -4.2); cart.rotation.y = .38; G.add(cart);
      const tR = tE + .36, cartAt = t => { const k = sstep(t, tR, .45); cart.position.set(-.35 - .45 * k, 0, -4.2 - 1.1 * k); cart.rotation.y = .38 + .85 * k; };
      const cM = paint(0x4a5262, { amp: .1 }), wh = paint(0x15181f, { amp: .05 });
      rbox(cart, 1.48, .04, .4, cM, 0, .16, 0, { r: .01, px: 2.5 });
      for (const sx of [-.72, .72]) for (const sz of [-.17, .17]) { rbox(cart, .03, 1.5, .03, cM, sx, .9, sz, { r: .006, px: 2 }); rbox(cart, .07, .07, .07, wh, sx, .05, sz, { r: .02, px: 2 }); }
      for (let i = 0; i < 5; i++) for (const sz of [-.17, .17]) rbox(cart, 1.46, .015, .015, cM, 0, .4 + i * .25, sz, { r: .004, px: 1.5 });
      const rt = ramTex(), ramM = new THREE.MeshBasicMaterial({ map: rt, fog: true }), edgeM = paint(0x24603a, { amp: .06 });
      const sticks = [];
      for (let i = 0; i < 10; i++) {
        const col = i % 2, row = Math.floor(i / 2), g = new THREE.Group();
        const L0 = V(-.36 + col * .72, .5 + row * .25, 0);
        rbox(g, .66, .175, .014, edgeM, 0, 0, 0, { r: .004, px: 1.8 });
        for (const z of [.0075, -.0075]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(.65, .172), ramM); m.position.z = z; if (z < 0) m.rotation.y = PI; g.add(m); }
        g.position.copy(L0); cart.add(g); cart.updateMatrixWorld();
        // цель: щель стойки (по очереди по ближним стойкам), конец пути — в корпусе стойки (там её прячет корпус)
        const near = aiL.filter(q => q.k * 4 + q.j >= 1 && q.k * 4 + q.j <= 4), r = near[(i * 3 + (i >> 2)) % near.length];   // 4 ближние стойки AI справа
        sticks.push({ g, L0, r, t0: tE + i * .035 + (i % 3) * .008, P0: g.getWorldPosition(V(0, 0, 0)) });
      }
      const qa = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, .38, 0)), qb = new THREE.Quaternion().setFromEuler(new THREE.Euler(PI / 2, -PI / 2, 0, 'YXZ'));
      const q = new THREE.Quaternion(), FL = .48;
      const sY = ty(SLOT_Y), hit = new Map();
      extra = t => {
        cartAt(t); hit.clear();
        for (const s of sticks) {
          const u = clamp((t - s.t0) / FL);
          // вспышка щели: разгорается на последней пятой пути, гаснет .3 с после входа
          const h = t - s.t0 > FL ? Math.max(0, 1 - (t - s.t0 - FL) / .3) : clamp((u - .8) / .2);
          hit.set(s.r, Math.max(hit.get(s.r) || 0, h));
          if (u <= 0) { if (s.g.parent !== cart) cart.add(s.g); s.g.position.copy(s.L0); s.g.quaternion.identity(); s.g.scale.setScalar(1); s.g.visible = true;
            // перед словом плашки «тянет»: дрожь на месте за .25 с до слова
            s.g.position.x += sstep(t, tE - .25, .2) * .006 * Math.sin(t * 90 + s.L0.y * 40); continue; }
          if (s.g.parent !== G) G.add(s.g);
          const e = u * u * (1.6 - .6 * u);                                                                 // втягивание с ускорением
          const P1 = V(s.r.x + .35, sY, s.r.z), M = V((s.P0.x + P1.x) / 2 + .15, Math.max(s.P0.y, sY) + .22, (s.P0.z + P1.z) / 2 + .35);
          const a = (1 - e) * (1 - e), b = 2 * (1 - e) * e, c = e * e;
          s.g.position.set(a * s.P0.x + b * M.x + c * P1.x, a * s.P0.y + b * M.y + c * P1.y, a * s.P0.z + b * M.z + c * P1.z);
          s.g.quaternion.slerpQuaternions(qa, qb, sstep(u, .1, .7)); s.g.rotateZ(.5 * Math.sin(u * PI));
          s.g.scale.setScalar(1 - .35 * e); s.g.visible = u < 1;
        }
        slots.set(r => .25 + 1.1 * (hit.get(r) || 0));
        glw.set(r => .95 + .35 * (hit.get(r) || 0));
      };
      const K1 = [[0, [-.3, 1.62, .7, .95, 1.15, -5.8, 43]], [1, [-.12, 1.5, -1.1, 1.0, 1.15, -5.6, 41]]], camA = grammar(K1, { tStop: tSnap - .18, snaps: [tSnap], zoom: .12, pw: 2 });
      // после рывка — доворот на стойки AI справа (плавно, smootherstep): к концу плана в кадре щели и таблички AI, тележка ушла за левый край
      const tP = Math.max(tSnap + .2, tE + .3), KB = [[0, K1[1][1]], [1, [-.5, 1.5, -1.3, 1.2, 1.3, -3.1, 41]]];
      camera = t => (t <= tP ? camA(t) : { ...camSpline(KB, (t - tP) / Math.max(.3, DUR - tP)), fov: camA(t).fov });
    }

    hall.setLines((li, k, j) => lines(curT, li, k, j)); hall.setLamps((li, k) => lamps(curT, li, k));
    const set = { group: G, look, tick() {} };
    return {
      duration: DUR,
      scenes: [{ id: 'racks:' + shot, from: 0, to: DUR, set, camera,
        update(t, f) { curT = t; hall.setPlate(1); extra(t); hall.apply(f); } }],
      transitions: [],
    };
  },
};

// полоса одного ряда CPU (тот же рисунок, что ряд cpuTex, только огни): 256 × (CH + 14), ряд по центру
function cpuGlowRow() {
  return tex(256, CH + 14, (x, w, h) => {
    x.fillStyle = '#000'; x.fillRect(0, 0, w, h); x.shadowColor = 'rgba(90,160,255,1)'; x.shadowBlur = 7;
    const y = 7;
    x.fillStyle = '#a9d4ff'; x.font = 'bold 50px Bahnschrift, Arial'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('CPU', 160, y + 52);
    x.fillStyle = '#7cc0ff'; for (let k = 0; k < 6; k++) x.fillRect(112 + k * 16, y + 82, 8, 8);
    x.strokeStyle = '#8fd0ff'; x.lineWidth = 3; x.strokeRect(42, y + 22, 54, 54);
    x.fillStyle = 'rgba(120,190,255,.5)'; x.fillRect(32, y, w - 64, 4);
  });
}
