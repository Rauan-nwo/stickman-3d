// belt/film.js — L004, конвейер: окружение сцены L001 conveyor (плита стены plate_lab_v2, лента, борта, ноги, лампы, дымка — набор
// noirInteriors, как в L003 belt), груз и табло — свои. Тип B: рисованная стена-плита + 3D-лента и груз.
//   --set shot=pcs       #42 (гл. 1) «For thirty years, that was basically true.» — по ленте едут бежевые ПК 90-х (корпус-«десктоп»
//        + ЭЛТ-монитор) со стикером INTEL INSIDE; на «thirty» над лентой включается табло: счётчик бежит 1 → 30 и встаёт на «30 YEARS».
//   --set shot=chips10   #133 (гл. 4) «It finally shipped in volume at the end of 2019.» — лента стоит/ползёт; на «finally» трогается
//        и разгоняется (чипы «10 NM» в лотках поехали), на табло загорается «ICE LAKE ·»; на «2019» дозагорается «LATE 2019».
//   --set shot=intelcpu  #250 (гл. 8) «The kind Intel makes.» — едут процессоры в лотках с чистыми крышками; на «Intel» на всех крышках
//        разом проступает «INTEL CPU» (синяя вспышка, потом печать).
// Камера: «проезд → стоп → рывок»; рывок — на T.snap из timing.json (make_timing переносит рывок со слишком раннего слова
// на ударное слово ≥ 40 % плана: #42 «thirty» 0.12 с → «basically», #133 «finally» 0.10 с → «2019», #250 «Intel» → «makes»);
// событие — ровно на слове плана. Время — L004 animatic (../timing.js).
import { THREE, V, clamp } from 'engine';
import { paint, emit, rbox, decal, hazeCard, lampLight, rcyl, noirLook, platePlane, setRes, tex } from 'engine/sets/noirInteriors.js';
import plateLab from '../../../L001/scenes/conveyor/assets/plate_lab_v2.png';
import { clipTimes } from '../timing.js';
import { PI, sstep, flickOn, grammar, lightBoard } from '../kit.js';

const BELT = .86, P = 1.25, SPEED = .55;                 // верх ленты; шаг груза; скорость ленты (м/с)
const KEYS = { pcs: ['1|For thirty years', 'thirty'], chips10: ['4|It finally shipped in volume', 'finally'], intelcpu: ['8|The kind Intel makes', 'intel'] };

// ---------- текстуры груза ----------
// стикер INTEL INSIDE (без фирменного логотипа: синий овал, белый текст в две строки)
const stickerTex = () => tex(256, 160, (x, w, h) => {
  x.fillStyle = '#f2efe6'; x.beginPath(); x.roundRect(4, 4, w - 8, h - 8, 14); x.fill(); x.strokeStyle = '#141018'; x.lineWidth = 6; x.stroke();
  x.fillStyle = '#1f4fa8'; x.beginPath(); x.ellipse(w / 2, h / 2, w / 2 - 18, h / 2 - 18, 0, 0, 7); x.fill();
  x.fillStyle = '#ffffff'; x.textAlign = 'center'; x.textBaseline = 'middle';
  x.font = 'bold 46px Bahnschrift, Arial'; x.fillText('INTEL', w / 2, h / 2 - 20); x.font = 'bold 34px Bahnschrift, Arial'; x.fillText('INSIDE', w / 2, h / 2 + 22);
});
// лицо корпуса ПК: дисковод 3.5", 5.25", кнопка, решётка
const pcFrontTex = () => tex(512, 160, (x, w, h) => {
  x.fillStyle = '#d6cbb0'; x.fillRect(0, 0, w, h); x.fillStyle = 'rgba(120,100,70,.12)'; x.fillRect(0, h - 26, w, 26);
  x.fillStyle = '#bfb396'; x.fillRect(24, 26, 170, 40); x.fillStyle = '#2a2620'; x.fillRect(40, 42, 138, 8);
  x.fillStyle = '#bfb396'; x.fillRect(24, 86, 170, 40); x.fillStyle = '#2a2620'; x.fillRect(70, 102, 80, 6);
  x.fillStyle = '#8e8470'; x.beginPath(); x.arc(470, 110, 14, 0, 7); x.fill(); x.fillStyle = '#5fd06a'; x.beginPath(); x.arc(430, 112, 5, 0, 7); x.fill();
  x.strokeStyle = '#141018'; x.lineWidth = 5; x.strokeRect(3, 3, w - 6, h - 6);
});
// экран ЭЛТ: тёмно-бирюзовый, скругление, блик, строка приглашения DOS
const crtTex = () => tex(256, 200, (x, w, h) => {
  x.fillStyle = '#0c1d22'; x.fillRect(0, 0, w, h);
  const g = x.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, w * .7); g.addColorStop(0, 'rgba(60,150,140,.55)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, w, h);
  x.fillStyle = '#8af0c0'; x.font = 'bold 22px "Courier New", monospace'; x.fillText('C:\\>_', 24, 40);
  x.fillStyle = 'rgba(255,255,255,.12)'; x.beginPath(); x.ellipse(70, 50, 50, 22, -.4, 0, 7); x.fill();
});
// крышка процессора (IHS): серебро, надпись по желанию; text — печать (чёрная) или пусто
const ihsTex = (text, sub) => tex(512, 512, (x, w, h) => {
  const g = x.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#b9c0c9'); g.addColorStop(1, '#7c8591'); x.fillStyle = g; x.fillRect(0, 0, w, h);
  x.strokeStyle = '#141018'; x.lineWidth = 10; x.strokeRect(5, 5, w - 10, h - 10);
  x.fillStyle = 'rgba(255,255,255,.18)'; x.fillRect(30, 30, w - 60, 18);
  if (text) { x.fillStyle = '#16141c'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `bold ${text.length > 6 ? 118 : 150}px Bahnschrift, Arial`; x.fillText(text, w / 2, sub ? h / 2 - 40 : h / 2 + 6, w - 60);
    if (sub) { x.font = 'bold 120px Bahnschrift, Arial'; x.fillText(sub, w / 2, h / 2 + 90, w - 60); } }
});
// печать INTEL CPU поверх чистой крышки (прозрачный фон) и её синее свечение
const printTex = (glow) => tex(512, 512, (x, w, h) => {
  x.clearRect(0, 0, w, h); x.textAlign = 'center'; x.textBaseline = 'middle';
  if (glow) { x.shadowColor = 'rgba(90,170,255,1)'; x.shadowBlur = 30; x.fillStyle = '#9fd0ff'; } else x.fillStyle = '#16141c';
  x.font = 'bold 150px Bahnschrift, Arial'; x.fillText('INTEL', w / 2, h / 2 - 60, w - 60); x.font = 'bold 132px Bahnschrift, Arial'; x.fillText('CPU', w / 2, h / 2 + 90, w - 60);
});

export default {
  fps: 30, size: [1920, 1080],
  options: { shot: 'pcs', dur: '' },
  setup(stage, o) {
    const shot = KEYS[o.shot] ? o.shot : 'pcs', [KEY, WORD] = KEYS[shot], T = clipTimes(KEY);
    const DUR = o.dur ? +o.dur : T.dur, tE = T.ev[0] ?? T.word(WORD), tSnap = T.snap ?? tE; setRes(stage.W, stage.H);
    stage.renderer.toneMapping = THREE.NoToneMapping;
    stage.setVignette({ alpha: .56, color: '4,7,16', inner: .38, outer: 1.0, cy: .48 });
    const G = new THREE.Group(); stage.add(G);

    // ---------- свет, стена, пол (как L001 conveyor / L003 belt) ----------
    G.add(new THREE.HemisphereLight(0x4f6f9e, 0x111827, 1.3));
    const rim = new THREE.DirectionalLight(0x5fd2cc, .85); rim.position.set(-1, 3, -4); G.add(rim, rim.target);
    const key = new THREE.DirectionalLight(0xbcd2ff, .45); key.position.set(1.5, 4, 2.5); key.castShadow = true; key.shadow.mapSize.set(2048, 2048);
    key.shadow.bias = -.0005; key.shadow.normalBias = .01; Object.assign(key.shadow.camera, { left: -6, right: 6, top: 3, bottom: -3, near: .5, far: 12 }); key.shadow.camera.updateProjectionMatrix(); G.add(key, key.target);
    const fill = new THREE.DirectionalLight(0xffe6c4, 1.1); fill.position.set(-.6, 3.2, 3.2); G.add(fill, fill.target);   // как L003 #174: свет на ближние бока груза
    const wall = platePlane(G, plateLab, 12.4, 12.4 * 9 / 16, V(.3, 1.81, -4.6), { blur: .6, tint: '#5f7090' });
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(30, 12), paint(0x1d2838, { amp: .2, freq: .7 })); floor.rotation.x = -PI / 2; floor.position.set(0, 0, -1); floor.receiveShadow = true; G.add(floor);
    for (const z of [.95, -.95]) decal(G, 20, .07, paint(0xc9a23a, { amp: .12 }), 0, .003, z, { rx: -PI / 2 });

    // ---------- конвейер ----------
    const metal = paint(0x3a4558, { amp: .14, freq: 2.4 }), metalDk = paint(0x232a38, { amp: .1 });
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
    let extra = () => {}, pos = t => -4.6 + SPEED * t, CAM;
    if (shot === 'pcs') {
      // бежевый «десктоп» (корпус лёжа) + ЭЛТ-монитор сверху; стикер INTEL INSIDE на лице корпуса справа
      const beige = paint(0xcfc3a5, { amp: .12, freq: 3 }), beigeDk = paint(0xb3a684, { amp: .1 });
      const frontM = new THREE.MeshBasicMaterial({ map: pcFrontTex() }), crtM = new THREE.MeshBasicMaterial({ map: crtTex(), toneMapped: false }), stM = new THREE.MeshBasicMaterial({ map: stickerTex() });
      for (let i = 0; i < N; i++) {
        const g = new THREE.Group(); G.add(g);
        rbox(g, .66, .17, .5, beige, 0, .085, 0, { r: .015, px: 3 });
        decal(g, .64, .15, frontM, 0, .085, .251, { ink: false });
        decal(g, .2, .125, stM, .2, .088, .254, { ink: 1 });
        rbox(g, .3, .03, .22, beigeDk, 0, .185, -.02, { r: .01, px: 2 });                               // подставка монитора
        rbox(g, .5, .42, .26, beige, 0, .41, .04, { r: .03, px: 3 });                                    // лицо-рамка ЭЛТ
        rbox(g, .36, .32, .26, beigeDk, 0, .4, -.18, { r: .05, px: 2.5 });                               // «колба» сзади
        decal(g, .4, .31, crtM, 0, .415, .172, { ink: 1.4 });
        items.push({ g });
      }
      // табло «30 YEARS»: на «thirty» включается, число бежит 1 → 30 (≈ .5 с, к концу «years»), потом держится
      const B = lightBoard(G, V(.05, 2.0, -.2), { w: 2.0, h: .5, rod: .55, col: '255,206,120' });
      extra = t => { const k = flickOn(t, tE), n = Math.max(1, Math.round(30 * Math.pow(sstep(t, tE, .5), .8)));
        B.set([{ segs: [{ text: String(t < tE ? 30 : n), k }, { text: ' YEARS', k: k * sstep(t, tE + .12, .15) }], size: .66 }]); };
      CAM = [[0, [-1.7, 1.72, 3.1, -.6, 1.4, 0, 40]], [1, [-.3, 1.62, 2.55, .1, 1.45, 0, 38]]];
    } else {
      // процессор в чёрном лотке: зелёная подложка, серебряная крышка, лежит на клине 28° к камере (крышка читается)
      const trayM = paint(0x1b1e26, { amp: .08 }), subM = paint(0x2f7a4a, { amp: .1 }), goldM = paint(0xcfa23c, { amp: .08 });
      const ihs = new THREE.MeshBasicMaterial({ map: ihsTex(shot === 'chips10' ? '10 NM' : '') });
      const prM = new THREE.MeshBasicMaterial({ map: printTex(false), transparent: true, opacity: 0, depthWrite: false });
      const glM = new THREE.MeshBasicMaterial({ map: printTex(true), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, fog: false });
      for (let i = 0; i < N; i++) {
        const g = new THREE.Group(); G.add(g);
        rbox(g, .6, .06, .52, trayM, 0, .03, 0, { r: .012, px: 2.5 });
        const c = new THREE.Group(); c.position.set(0, .1, .02); c.rotation.x = .49; g.add(c);
        rbox(c, .46, .03, .46, subM, 0, 0, 0, { r: .008, px: 2.2 });
        for (let k = 0; k < 9; k++) rbox(c, .025, .006, .01, goldM, -.2 + k * .05, .017, .225, { r: .002, ink: false });
        rbox(c, .36, .03, .36, paint(0xa8b0ba, { amp: .06 }), 0, .03, 0, { r: .01, px: 2 });
        decal(c, .34, .34, ihs, 0, .0455, 0, { rx: -PI / 2 });
        const pr = decal(c, .34, .34, prM, 0, .047, 0, { rx: -PI / 2, receive: false }), gl = decal(c, .4, .4, glM, 0, .049, 0, { rx: -PI / 2, receive: false, order: 3 });
        rbox(g, .05, .14, .4, trayM, -.27, .1, 0, { r: .01, px: 2 }); rbox(g, .05, .14, .4, trayM, .27, .1, 0, { r: .01, px: 2 });   // клин-упоры
        items.push({ g, pr, gl });
      }
      if (shot === 'chips10') {
        // лента ползёт (12 % хода) и на «finally» разгоняется до полного за .4 с; табло: «ICE LAKE ·» на «finally», «LATE 2019» на «2019»
        const v = t => .8 * (.12 + .88 * sstep(t, tE, .4)), H = 1 / 240;                              // м/с: ползёт → полный ход (быстрее, чем #42)
        pos = t => { let s = 0; for (let q = 0; q < t; q += H) s += v(q) * Math.min(H, t - q); return -4.9 + s; };
        const t19 = T.word('2019');
        // табличка на стойках за лентой, чуть наклонена к камере (камера смотрит сверху на крышки — подвесное табло не влезает в кадр)
        const B = lightBoard(G, V(.05, 1.3, -.75), { w: 2.4, h: .42, rx: -.3, col: '170,215,255' });
        for (const sx of [-1, 1]) rbox(G, .05, 1.1, .05, metalDk, .05 + sx * 1.0, .55, -.82, { r: .01, px: 2 });
        extra = t => B.set([{ segs: [{ text: 'ICE LAKE · ', k: flickOn(t, tE) }, { text: 'LATE 2019', k: flickOn(t, t19) }], size: .62 }]);
      } else {
        // на «Intel» на всех крышках разом: синяя вспышка печати (2 кадра) → чёрная печать, свечение садится до слабого
        extra = t => items.forEach(it => { it.pr.material.opacity = sstep(t, tE + .03, .1); it.gl.material.opacity = .75 * flickOn(t, tE) * (1 - .75 * sstep(t, tE + .1, .25)); });
      }
      CAM = shot === 'chips10' ? [[0, [-1.6, 2.35, 2.75, -.5, 1.05, 0, 37]], [1, [-.35, 2.15, 2.3, .1, 1.05, 0, 35]]]
        : [[0, [-1.35, 2.25, 2.6, -.45, .95, 0, 36]], [1, [-.3, 2.1, 2.2, .15, .95, 0, 34]]];
    }
    const camera = grammar(CAM, { tStop: tSnap - .16, snaps: [tSnap], zoom: .12, creep: .01 });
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
