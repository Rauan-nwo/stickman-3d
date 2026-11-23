// belt/film.js — L003, конвейер лаборатории (сцена L001 conveyor: плита стены plate_lab_v2, лента, борта, ноги, лампы, дымка —
// тот же набор noirInteriors; пресс и платы L001 убраны). Тип B: рисованная стена-плита + 3D-лента и груз.
//   --set shot=chips  #174 (гл. 5) «Those chips were designed, ordered and sold while Jensen was in charge.»
//        ящики с чипами едут по ленте; на «designed» на всех ящиках разом проступает штамп DESIGNED, на «ordered» — ORDERED,
//        на «sold» — SOLD (каждый новый штамп ложится ниже прежнего), на «Jensen» на каждом ящике — инициалы «J.H.»
//   --set shot=cash   #241 (гл. 8) «Nvidia will keep making money for years.»
//        тележки с пачками денег едут по ленте; на «years» над лентой загорается табло «2026 · 2027 · 2028»
// Камера: «проезд → стоп → рывок» (рывки — на «designed» и «sold» / на «years»). Время — L003 animatic (../timing.js).
import { THREE, V, clamp, E } from 'engine';
import { paint, emit, rbox, decal, hazeCard, lampLight, rcyl, noirLook, camSpline, platePlane, setRes, tex } from 'engine/sets/noirInteriors.js';
import plateLab from '../../../L001/scenes/conveyor/assets/plate_lab_v2.png';
import { clipTimes } from '../timing.js';

const PI = Math.PI, BELT = .86, P = 1.25, SPEED = .55;          // верх ленты; шаг груза; скорость ленты (м/с)
const KEYS = { chips: '5|Those chips were designed', cash: '8|Nvidia will keep making money' };
const sstep = (t, a, d) => { const k = clamp((t - a) / d); return k * k * (3 - 2 * k); };
const fovZoom = (fov, z) => 2 * Math.atan(Math.tan(fov * PI / 360) / z) * 180 / PI;
const STAMPS = [['DESIGNED', '#ff2b3c'], ['ORDERED', '#3a86ff'], ['SOLD', '#22d25a']];   // ревью 3 #174: ярче (были #b3121f/#1d4fa0/#1f7a3a — тёмные на картоне)

function stampTex(text, col, seed) {
  return tex(512, 160, (x, w, h) => {
    x.clearRect(0, 0, w, h); x.lineJoin = 'round';
    x.fillStyle = 'rgba(246,238,220,.88)'; x.beginPath(); x.roundRect(6, 6, w - 12, h - 12, 20); x.fill();   // ревью 3 #174: светлая подложка — читается на тёмном картоне
    x.strokeStyle = col; x.lineWidth = 14; x.beginPath(); x.roundRect(12, 12, w - 24, h - 24, 18); x.stroke();
    x.font = `900 ${text.length > 5 ? 96 : 116}px "Arial Black", Arial`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = col; x.fillText(text, w / 2, h / 2 + 4, w - 64);
    x.lineWidth = 3; x.strokeStyle = 'rgba(20,16,20,.55)'; x.strokeText(text, w / 2, h / 2 + 4, w - 64);
    x.globalCompositeOperation = 'destination-out'; let s = seed; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 90; i++) { x.globalAlpha = .15 + r() * .35; x.beginPath(); x.arc(r() * w, r() * h, 1 + r() * 4, 0, 7); x.fill(); }
  });
}

export default {
  fps: 30, size: [1920, 1080],
  options: { shot: 'chips', dur: '' },
  setup(stage, o) {
    const shot = o.shot === 'cash' ? 'cash' : 'chips', T = clipTimes(KEYS[shot]);
    const DUR = o.dur ? +o.dur : T.dur; setRes(stage.W, stage.H);
    stage.renderer.toneMapping = THREE.NoToneMapping;
    stage.setVignette({ alpha: .56, color: '4,7,16', inner: .38, outer: 1.0, cy: .48 });
    const G = new THREE.Group(); stage.add(G);

    // ---------- свет, стена, пол (как L001 conveyor) ----------
    G.add(new THREE.HemisphereLight(0x4f6f9e, 0x111827, 1.3));
    const rim = new THREE.DirectionalLight(0x5fd2cc, .85); rim.position.set(-1, 3, -4); G.add(rim, rim.target);
    const key = new THREE.DirectionalLight(0xbcd2ff, .45); key.position.set(1.5, 4, 2.5); key.castShadow = true; key.shadow.mapSize.set(2048, 2048);
    key.shadow.bias = -.0005; key.shadow.normalBias = .01; Object.assign(key.shadow.camera, { left: -6, right: 6, top: 3, bottom: -3, near: .5, far: 12 }); key.shadow.camera.updateProjectionMatrix(); G.add(key, key.target);
    const wall = platePlane(G, plateLab, 12.4, 12.4 * 9 / 16, V(.3, 1.81, -4.6), { blur: .6, tint: '#5f7090' });
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(30, 12), paint(0x1d2838, { amp: .2, freq: .7 })); floor.rotation.x = -PI / 2; floor.position.set(0, 0, -1); floor.receiveShadow = true; G.add(floor);
    for (const z of [.95, -.95]) decal(G, 20, .07, paint(0xc9a23a, { amp: .12 }), 0, .003, z, { rx: -PI / 2 });

    // ---------- конвейер ----------
    const metal = paint(0x3a4558, { amp: .14, freq: 2.4 }), metalDk = paint(0x232a38, { amp: .1 }), steel = paint(0x8a96a8, { amp: .08, freq: 5 });
    const L = 16, W = .78;
    for (const z of [W / 2 + .05, -W / 2 - .05]) rbox(G, L, .12, .07, metal, 0, BELT - .04, z, { r: .02, px: 3.5 });
    for (let x = -7.5; x <= 7.5; x += 1.5) for (const z of [W / 2 + .04, -W / 2 - .04]) rbox(G, .07, BELT - .1, .07, metalDk, x, (BELT - .1) / 2, z, { r: .015, px: 3 });
    for (let x = -7.5; x <= 7.5; x += 1.5) rbox(G, .05, .05, W + .1, metalDk, x, .25, 0, { r: .01, px: 2.5 });
    const beltT = tex(64, 512, (x, w, h) => { x.fillStyle = '#ffffff'; x.fillRect(0, 0, w, h); x.fillStyle = 'rgba(0,0,0,.38)'; for (let i = 0; i < 8; i++) x.fillRect(0, i * 64, w, 6); x.fillStyle = 'rgba(0,0,0,.08)'; for (let i = 0; i < 8; i++) x.fillRect(0, i * 64 + 30, w, 3); });
    beltT.wrapS = beltT.wrapT = THREE.RepeatWrapping; beltT.repeat.set(1, L / 1.0); beltT.rotation = PI / 2;
    const belt = new THREE.Mesh(new THREE.BoxGeometry(L, .04, W), paint(0x2a2f3b, { amp: .1, map: beltT })); belt.position.set(0, BELT - .02, 0); belt.receiveShadow = true; G.add(belt);
    const hz = tex(512, 64, (x, w, h) => { for (let i = -2; i < 20; i++) { x.fillStyle = i % 2 ? '#141414' : '#e2b23a'; x.beginPath(); x.moveTo(i * 32, h); x.lineTo(i * 32 + 32, h); x.lineTo(i * 32 + 64, 0); x.lineTo(i * 32 + 32, 0); x.fill(); } });
    hz.wrapS = THREE.RepeatWrapping; hz.repeat.set(14, 1); hz.needsUpdate = true;
    decal(G, L, .045, paint(0xffffff, { map: hz, amp: .06 }), 0, BELT - .04, W / 2 + .05 + .0365, { ink: 1.2 });
    for (const [x, y, z, k] of [[0, 2.62, .62, 1], [-3.6, 3.15, .1, .55], [3.6, 3.15, .1, .55]]) {
      const sh = new THREE.Group(); sh.position.set(x, y + .07, z); G.add(sh);
      rcyl(sh, .05, .24, .16, paint(0x2b3140), 0, 0, 0, { px: 3, open: true, seg: 24 }); rcyl(sh, .006, .006, 1.6, metalDk, 0, .82, 0, { ink: false });
      lampLight(G, V(x, y, z), { color: 0xffad55, intensity: 3.4 * k, dist: 4.5, decay: 1.3, glowSize: .55, glowOp: .75 * k, cone: { floorY: BELT, r0: .16, r1: .85, a: .055 * k } });
    }
    hazeCard(G, V(0, 1.6, -2.5), { w: 14, h: 4, color: 0x24486a, opacity: .16 });

    // ---------- груз ----------
    const items = [], N = 9;
    let extra = () => {}, snaps = [], tStop, CAM;
    if (shot === 'chips') {
      // картонный ящик с наклейкой «чип» на боку (зелёная плата с кристаллом); штампы — на ближнем боку и на крышке
      const boxM = paint(0xb08a5a, { amp: .16, freq: 3 }), tape = paint(0xd8c08a, { amp: .08 });
      const label = tex(256, 256, (x, w) => { x.fillStyle = '#efe6cf'; x.fillRect(0, 0, w, w); x.strokeStyle = '#141014'; x.lineWidth = 10; x.strokeRect(5, 5, w - 10, w - 10);
        x.fillStyle = '#2f8a52'; x.fillRect(46, 46, 164, 164); x.fillStyle = '#0c131c'; x.fillRect(92, 92, 72, 72); x.fillStyle = '#58dcc4'; for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) x.fillRect(98 + a * 22, 98 + b * 22, 16, 16);
        x.fillStyle = '#e0b24a'; for (let i = 0; i < 8; i++) x.fillRect(56 + i * 19, 196, 10, 12); });
      const st = STAMPS.map(([s, c], i) => stampTex(s, c, 7 + i)), jh = tex(256, 160, (x, w, h) => { x.clearRect(0, 0, w, h); x.fillStyle = '#141014'; x.font = 'italic 900 104px Georgia, serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('J.H.', w / 2, h / 2 + 6); });
      const BW = .62, BH = .44, BD = .5;
      for (let i = 0; i < N; i++) {
        const g = new THREE.Group(); G.add(g);
        rbox(g, BW, BH, BD, boxM, 0, BH / 2, 0, { r: .012, px: 3 }); rbox(g, BW + .004, .012, .09, tape, 0, BH + .001, 0, { r: .004, px: 1.5 });
        decal(g, .15, .15, paint(0xffffff, { map: label, amp: .03 }), -BW / 2 + .1, BH * .55, BD / 2 + .002, { ink: 1 });
        // три штампа на боку: по высоте ящика, справа от наклейки; J.H. — на крышке
        const sm = st.map((tx, k) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(.46, .143), new THREE.MeshBasicMaterial({ map: tx, transparent: true, opacity: 0, depthWrite: false, toneMapped: false, fog: false }));
          m.position.set(.05, BH - .085 - k * .128, BD / 2 + .004 + k * .0015); m.rotation.z = (k - 1) * .04 + (i % 3 - 1) * .025; g.add(m); return m; });   // ревью 3 #174: ×1.4, на весь бок (поверх наклейки)
        const jm = new THREE.Mesh(new THREE.PlaneGeometry(.42, .26), new THREE.MeshBasicMaterial({ map: jh, transparent: true, opacity: 0, depthWrite: false, toneMapped: false, fog: false }));
        jm.rotation.x = -PI / 2; jm.rotation.z = .08; jm.position.set(0, BH + .009, .06); g.add(jm);
        items.push({ g, sm, jm });
      }
      const fill = new THREE.DirectionalLight(0xffe6c4, 1.1); fill.position.set(-.6, 3.2, 3.2); G.add(fill, fill.target);   // ревью 3 #174: свет на ленту и ближние бока ящиков
      const tS = [T.ev[0] ?? T.word('designed'), T.ev[1] ?? T.word('ordered'), T.ev[2] ?? T.word('sold')], tJ = T.ev[3] ?? T.word('jensen');
      // штамп проступает за 2 кадра (удар), чуть «проседает» ящик; от ближних к дальним — без задержки (разом)
      extra = t => items.forEach(it => { it.sm.forEach((m, k) => { m.material.opacity = .95 * clamp((t - tS[k]) / .066); });
        it.jm.material.opacity = clamp((t - tJ) / .1);
        let d = 0; for (const s of [...tS, tJ]) { const q = t - s; if (q > 0 && q < .2) d = Math.max(d, .012 * Math.sin(q / .2 * PI)); } it.g.scale.y = 1 - d * 3; });
      snaps = [tS[0], tS[2]]; tStop = tS[0] - .15;
      CAM = [[0, [-1.4, 2.3, 2.9, -.5, .95, 0, 36]], [1, [-.35, 2.15, 2.5, .05, .95, 0, 34]]];   // сверху-сбоку: видны и бок, и крышка (J.H.)
    } else {
      // тележка: низкая платформа на колёсиках, на ней пачки купюр (зелёные с бандеролью), ручка сзади
      const cartM = paint(0x4a5262, { amp: .1 }), billM = paint(0x5f9a62, { amp: .14, freq: 4 }), band = paint(0xe8dcb8, { amp: .05 }), wheel = paint(0x15181f, { amp: .05 });
      const bill = tex(256, 128, (x, w, h) => { x.fillStyle = '#7fb07a'; x.fillRect(0, 0, w, h); x.strokeStyle = '#2e5a34'; x.lineWidth = 8; x.strokeRect(8, 8, w - 16, h - 16);
        x.fillStyle = '#2e5a34'; x.beginPath(); x.ellipse(w / 2, h / 2, 26, 34, 0, 0, 7); x.fill(); x.font = 'bold 40px Georgia, serif'; x.fillStyle = '#244a2a'; x.fillText('100', 20, 52); x.fillText('100', w - 92, h - 20); });
      const billTop = paint(0xffffff, { map: bill, amp: .03 });
      for (let i = 0; i < N; i++) {
        const g = new THREE.Group(); G.add(g);
        rbox(g, .66, .04, .5, cartM, 0, .07, 0, { r: .01, px: 2.5 });
        for (const sx of [-.27, .27]) for (const sz of [-.19, .19]) rcyl(g, .045, .045, .04, wheel, sx, .045, sz, { px: 2, rx: PI / 2 });
        rbox(g, .025, .38, .025, cartM, -.31, .28, -.2, { r: .006, px: 2 }); rbox(g, .025, .38, .025, cartM, -.31, .28, .2, { r: .006, px: 2 }); rbox(g, .025, .025, .42, cartM, -.31, .46, 0, { r: .006, px: 2 });
        for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) { const hgt = .12 + ((i + a + b) % 3) * .05, x0 = -.12 + a * .26, z0 = -.11 + b * .22;
          rbox(g, .24, hgt, .2, billM, x0, .09 + hgt / 2, z0, { r: .006, px: 2 }); rbox(g, .06, hgt + .006, .205, band, x0, .09 + hgt / 2, z0, { r: .003, px: 1.2 });
          decal(g, .23, .19, billTop, x0, .09 + hgt + .002, z0, { rx: -PI / 2, receive: false }); }
        items.push({ g });
      }
      // табло над лентой на подвесах: три года, загораются по очереди слева направо на «years» (последний — ровно на слове + 0.2 с)
      const tY = T.ev[0] ?? T.word('years');
      const bg = new THREE.Group(); bg.position.set(.05, 1.98, -.15); G.add(bg);
      rbox(bg, 2.3, .5, .1, paint(0x1a1f2a, { amp: .08 }), 0, 0, 0, { r: .03, px: 3 });
      for (const sx of [-.95, .95]) rbox(bg, .02, .9, .02, metalDk, sx, .7, 0, { r: .005, px: 1.5 });
      const yrs = ['2026', '2027', '2028'].map((y, i) => { const tx = tex(256, 128, (x, w, h) => { x.fillStyle = '#0b0e14'; x.fillRect(0, 0, w, h); x.fillStyle = '#ffd27a'; x.font = 'bold 92px "Courier New", monospace'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(y, w / 2, h / 2 + 4); });
        const m = new THREE.Mesh(new THREE.PlaneGeometry(.62, .31), new THREE.MeshBasicMaterial({ map: tx, toneMapped: false, fog: false })); m.position.set(-.74 + i * .74, 0, .052); bg.add(m);
        m.material.color.setScalar(.03); return m; });
      for (const dx of [-.37, .37]) { const d = new THREE.Mesh(new THREE.CircleGeometry(.025, 12), emit(0xffd27a, 1)); d.position.set(dx, 0, .053); bg.add(d); }
      extra = t => yrs.forEach((m, i) => m.material.color.setScalar(.03 + 1.07 * sstep(t, tY - .06 + i * .1, .08)));
      snaps = [tY]; tStop = tY - .15;
      CAM = [[0, [-1.5, 1.75, 3.6, -.4, 1.35, 0, 38]], [1, [-.4, 1.65, 3.25, .05, 1.4, 0, 37]]];
    }
    // лента едет всё время: груз въезжает слева, шаг P, проходит центр кадра
    const pos = t => -4.6 + SPEED * t;

    const camera = t => {
      const u = clamp(t / tStop), e = 1 - Math.pow(1 - u, 2.2), c = camSpline(CAM, e, x => x); let z = 1;
      snaps.forEach((s, i) => { if (t > s) z *= 1 + (i ? .1 : .12) * E.outCubic(clamp((t - s) / .17)); });
      if (t > snaps[0] + .17) z *= 1 + .01 * (t - snaps[0] - .17);
      return { ...c, fov: fovZoom(c.fov, z) };
    };
    const LOOK = noirLook({ bg: 0x070b16, fogColor: 0x0f2032, fogDensity: .045, bloom: .5, bloomThreshold: .86, bloomRadius: .55,
      grade: { sat: .95, tint: [.94, .99, 1.07], lift: [.012, .02, .038], contrast: 1.06 } });
    const set = { group: G, look: LOOK, tick() { wall.ready(); } };
    return {
      duration: DUR,
      scenes: [{ id: 'belt:' + shot, from: 0, to: DUR, set, camera,
        update(t) { const b = pos(t); beltT.offset.y = -b; items.forEach((it, i) => it.g.position.set(b + i * P - (N - 1) * P / 2 + 4.6 - 1.2, BELT, 0)); extra(t); } }],
      transitions: [],
    };
  },
};
