// colossus/film.js — L002 «Стикман Нуар»: машинный зал Colossus в Мемфисе (3D, тип B — плейт L16 в глубине зала, стойки в 3D,
// Дженсен — 2D-герой в 3D, как dc_inspection L001). Вид держит утверждённый плейт assets/bg_colossus_interior.png.
// Режимы (--set shot=… v=…); время событий — из animatic/timing.json по ключу плана (timing.js), длительность — плана:
//   shot=dark v=first     #82  «…Musk needed a machine.»            тёмный цех; на «machine» загорается первый ряд стоек
//   shot=dark v=days      #85  «switched on in a hundred…days.»     ряды загораются по очереди, табло DAY 1 … DAY 122 на «days»
//   shot=leased v=leased  #14  «Today, they rent his computers.»    проезд вдоль стоек; на «rent» на ближней стойке табличка → LEASED
//   shot=leased v=all     #248 «Anthropic got all of Colossus 1.»   на «all» таблички на всех стойках разом → ANTHROPIC
//   shot=leased v=claude  #307 «…now runs in his building…rent»     на «runs» на стойках загораются табло CLAUDE; на «rent» щёлкает счётчик
//   shot=jensen           #194 «Its co-founder Jensen Huang…»       Дженсен в кожанке идёт с планшетом, встаёт; на «stepped» снимает бейдж CEO
//   shot=pullback         #231 «So there it was. Musk's giant…»     отъезд от одной горящей стойки на весь зал; на «machine» — рывок
//   shot=thousands v=on   #192 «Inside: Nvidia chips…thousands.»    дальние ряды тёмные; на «thousands» загораются волной вглубь
//   shot=thousands v=off  #328 «…nobody else could fill.»           на «fill» у дальних стоек гаснет свет волной вглубь
// Прочее: --set dur=<с> — длина клипа (фильм передаёт кадры плана); --set solo=k|w --set vig=0 — Дженсен один на чёрном/белом.
// Камера — грамматика шотлиста «проезд → стоп → рывок»: едет с ходу и тормозит до остановки, стоит, рывок-наезд ~15 % за 5 кадров
// на ударное слово (timing.snap), потом едва заметный дрейф. Мерцания нет: огоньки статичны, свет меняется только событием.
import { NOIR_FONT } from 'engine';
import { THREE, V, clamp, lerp, E, Actor, jensen, noirShade, blobShadow, blinkAt, restHand, shoulder, arcHand, ell } from 'engine';
import { glow, rbox, paint } from 'engine/sets/noirInteriors.js';
import { rigOf } from 'engine/chars/gaits.js';
import { camSpline } from 'engine/sets/noirInteriors.js';
import { buildHall, buildSigns, signTex, flapTex, dayBoard, meter, LINES, NM, MAIN, lineOf, rackZ, pillarZ, moduleMidZ, HALF, PER, CEIL, RH as RH_ } from './hall.js';
import { clipTimes } from './timing.js';
import plateFar from './assets/plate_far.jpg';

const PI = Math.PI;
const KEYS = {
  'dark:first': '2|And to make Grok smarter', 'dark:days': '2|switched on in a hundred',
  'leased:leased': '0|Today, they rent', 'leased:all': '6|Anthropic got all of Colossus', 'leased:claude': '7|The AI he called misanthropic',
  'jensen:': '5|Its co-founder Jensen Huang', 'pullback:': '5|So there it was',
  'thousands:on': '5|Inside: Nvidia chips', 'thousands:off': '7|The other built the machine',
};
// варианты пути отъезда #231 (ключи [u, [x, y, z, tx, ty, tz, fov]]); 'b' — основной
const PULLBACK = {
  b: zr => [[0, [-.55, 1.35, zr + .9, -1.25, 1.3, zr - 1.4, 40]], [.5, [-.15, 2.05, zr + 1.7, -.75, 1.2, zr - 9, 44]], [1, [.3, 3.1, zr + 2.4, 0, .95, zr - 34, 50]]],
  // c (ревью 1, #231): проход 4.6 (короткие пилоны — ничего не заслоняет), стойка правого ряда (x 5.8) крупно -> назад и вверх над рядами
  // (между лотками, ниже балок) — открывается весь зал: ряды проходов до дымки
  c: zr => [[0, [5.12, 1.38, zr + .95, 5.86, 1.3, zr - 1.3, 40]], [.45, [4.95, 2.55, zr + 2.6, 5.7, 1.25, zr - 10, 46]], [1, [5.4, 3.35, zr + 4.6, 5.0, .5, zr - 40, 54]]],
  // d (ревью 2, #231 №96): камера по оси прохода 4.6 (до пилонов правого ряда ≥ 1.2 м — у края кадра ничего не проезжает вплотную),
  // в начале ниже и ближе к горящей стойке; к середине уже над стойками (выше коротких пилонов) — открывается зал
  d: zr => [[0, [4.45, 1.45, zr + 1.25, 5.86, 1.3, zr - 1.2, 40]], [.4, [4.5, 2.85, zr + 2.0, 5.6, .6, zr - 10, 46]], [1, [4.45, 3.35, zr + 4.8, 5.0, -2.2, zr - 40, 54]]],
};
const DEFV = { dark: 'first', leased: 'leased', thousands: 'on', jensen: '', pullback: '' };
const LMAIN0 = lineOf(MAIN, -1);
const sstep = (t, a, d) => { const k = clamp((t - a) / d); return k * k * (3 - 2 * k); };
const decel = u => 1 - Math.pow(1 - clamp(u), 2.2);                      // едет с ходу, тормозит до полной остановки
const fovZoom = (fov, z) => 2 * Math.atan(Math.tan(fov * PI / 360) / z) * 180 / PI;
// путь камеры по ключам [u, [x,y,z, tx,ty,tz, fov]] (u 0..1), ease — своя кривая хода
const path = K => e => camSpline(K, e, u => u);
// «проезд → стоп → рывок»: base(e) — путь, tStop — остановка, snap — рывок (zoom — сила, sd — длительность), creep — дрейф/с после
function grammar(base, { tStop, snap = null, zoom = .15, sd = .17, creep = .012, ease = decel }) {
  return t => {
    const c = base(ease(t / tStop)); let z = 1;
    if (snap != null && t > snap) { z *= 1 + zoom * E.outCubic(clamp((t - snap) / sd)); if (t > snap + sd) z *= 1 + creep * (t - snap - sd); }
    return { ...c, fov: fovZoom(c.fov, z) };
  };
}

export default {
  fps: 30, size: [1920, 1080],
  options: { shot: 'leased', v: '', dur: '' },
  setup(stage, o) {
    const shot = DEFV[o.shot] !== undefined ? o.shot : 'leased', v = o.v || DEFV[shot], solo = o.solo;
    const T = clipTimes(KEYS[shot + ':' + (shot === 'jensen' || shot === 'pullback' ? '' : v)]);
    const DUR = o.dur ? +o.dur : T.dur;
    stage.renderer.toneMapping = THREE.NoToneMapping;
    stage.setVignette({ alpha: .5, color: '3,8,14', inner: .42, outer: 1.05, cy: .5 });
    // #82 (ревью 1): пустой цех — стоит только первый ряд (левый ряд главного прохода), остальное — пол и колонны
    // камера внутри зала (#82 #192 #248 #307 #328): бра первых пилонов главного прохода убраны — не влезают в угол кадра
    const inside = (shot === 'dark' && v === 'first') || shot === 'thousands' || (shot === 'leased' && v !== 'leased');
    const hall = buildHall(stage, { plate: plateFar, rackFilter: shot === 'dark' && v === 'first' ? (r => r.li === LMAIN0) : undefined,
      hideSconce: inside ? (p => p.k === 0 && LINES[p.li].ai === MAIN) : undefined });
    const look = { ...hall.look };
    if (solo) Object.assign(look, { bg: solo === 'w' ? 0xffffff : 0x000000, fogDensity: 0, bloom: 0, grade: null, vignette: 0 });
    if (o.vig === '0') look.vignette = 0;
    const set = { group: hall.group, look, tick() { if (solo) hall.group.visible = false; } };
    const ML_ = 3.08, LMAIN = lineOf(MAIN, -1), RMAIN = lineOf(MAIN, 1);
    let lines = () => 1, lamps = () => 1, extra = () => {}, pre = () => {};
    let camera, chars = null, over = null;

    // ===================== dark: тёмный цех, ряды загораются =====================
    if (shot === 'dark') {
      hall.setAmbient(.2); hall.hemi.intensity = .55; hall.key.intensity = .35; hall.floor.material.uniforms.uBase.value = .5;
      Object.assign(look, { fogColor: 0x0f2c33, bg: 0x0f2c33, fogDensity: .034 });
      if (v === 'first') {
        // на «machine» (ev) загорается левый ряд главного прохода: волна от ближней стойки к дальней ~0.4 с
        const tOn = T.ev[0] ?? T.word('machine');
        const onAt = (k, j) => tOn + (k * PER + j) * .0034;
        lines = (t, li, k, j) => li === LMAIN ? sstep(t, onAt(k, j), .2) : 0;
        lamps = (t, li, k) => li === LMAIN ? sstep(t, onAt(k, 0) + .03, .24) : 0;
        // ревью 1: камера внутри зала (у входа по краям были чёрные провалы), пилоны первого модуля — за кадром
        camera = grammar(path([[0, [.3, 1.62, .45, -.35, 1.35, -30, 42]], [1, [.25, 1.6, -.55, -.4, 1.35, -30, 41]]]), { tStop: T.snap - .25, snap: T.snap, zoom: .14 });
      } else {
        // ряды поперёк зала загораются по очереди от входа вглубь (во всех проходах сразу, лампы над ними — тоже), последний
        // видимый — на «days»; табло над проходом считает DAY 1 … DAY 122 и встаёт на 122 ровно на «days»
        const t0 = .1, t1 = T.snap, KV = 16, rowAt = k => t0 + (t1 - t0) * Math.pow(Math.min(k, KV) / KV, .8) + Math.max(0, k - KV) * .02;
        lines = (t, li, k, j) => sstep(t, rowAt(k) + j * .006, .22);
        lamps = (t, li, k) => sstep(t, rowAt(k) + .03, .26);
        // ревью 1 (#85): табло висит на подвесах до потолочной балки над проходом 4.6; камера выше и вдоль рядов (без коричневых колонн главного прохода)
        const BY = 3.05, board = dayBoard(hall.group, V(4.6, BY, pillarZ(0)), { w: 1.2, h: .4, rod: CEIL - .34 - BY - .2 });
        extra = t => { const u2 = clamp((t - .05) / (T.snap - .05)); board.set(u2 >= 1 ? 122 : 1 + Math.floor(121 * E.inOutSine(u2)), 1); };
        camera = grammar(path([[0, [4.6, 3.3, 2.7, 4.6, 1.5, -36, 50]], [1, [4.6, 3.25, .9, 4.6, 1.5, -36, 49]]]), { tStop: T.snap - .22, snap: T.snap, zoom: .13 });
      }
    }
    // ===================== leased: таблички на стойках главного прохода =====================
    if (shot === 'leased') {
      if (v === 'leased') {
        const S = buildSigns(hall, { front: signTex('', { sub: 'BAY 4 · R-07' }), back: signTex('LEASED', { red: true }) });
        // ближняя табличка: правый ряд главного прохода, модуль 2, первая стойка — к ней едет камера
        const tg = S.list.find(r => r.li === RMAIN && r.k === 2 && r.j === 0), tFlip = T.ev[0] ?? T.word('rent');
        extra = t => S.set(r => r === tg ? PI * E.inOutCubic(clamp((t - tFlip) / .3)) : 0);
        const Y = 2.05;
        camera = grammar(path([[0, [-.3, 1.78, tg.sz + 4.6, tg.sx + .1, Y - .1, tg.sz - 1.6, 40]], [1, [-.38, 1.76, tg.sz + 1.75, tg.sx - .05, Y - .14, tg.sz - .7, 39]]]),
          { tStop: Math.max(.35, T.snap - .17), snap: T.snap, zoom: .17 });
      } else if (v === 'all') {
        // ревью 1 (#248): таблички лежат на дверях стоек (без кронштейнов — не пересекаются), на «all» все разом перекидываются LEASED -> ANTHROPIC
        // как перекидное табло; камера внутри зала — пилон с бра у камеры за кадром (была «болванка» в углу)
        const F = flapTex('LEASED', 'ANTHROPIC'); buildSigns(hall, { front: F.tex, flat: true });
        const tFlip = T.ev[0] ?? T.word('all');
        extra = t => F.set(E.inOutSine(clamp((t - tFlip) / .3)));
        camera = grammar(path([[0, [.15, 1.72, .35, -.05, 1.62, -30, 42]], [1, [.12, 1.7, -.8, -.05, 1.62, -30, 41]]]), { tStop: Math.max(.4, T.snap - .2), snap: T.snap, zoom: .14 });
      } else {
        // табло на стойках: тёмное стекло, на «runs» загорается CLAUDE волной от входа вглубь; у входа счётчик, на «rent» щёлкает
        // ревью 1 (#307): табло CLAUDE — на дверях стоек (в их плоскости); счётчик крупно на пилоне модуля 1, на кронштейне, развёрнут к входу
        // ревью 2 (#307 №171–172): табло — только за воротами (модули ≥ 1): у ближних стоек модуля 0 таблички срезались краями кадра;
        //   ворота зала поперёк главного прохода (рама, табличка HALL 1, турникет, откатная створка), счётчик — на правой стойке ворот лицом
        //   к камере; щелчок заканчивается к «rent» и держится ≥ 0.5 с
        const S = buildSigns(hall, { front: signTex('', { kind: 'display' }), display: signTex('CLAUDE', { kind: 'display' }), flat: true, yaw: .45, filter: r => LINES[r.li].ai === MAIN && r.k >= 1 && r.j === 1 });   // по одному табло на группу стоек — повёрнутые табло не заслоняют друг друга
        const tRun = T.ev[0] ?? T.word('runs'), tRent = T.ev[1] ?? T.word('rent');
        const zg = pillarZ(1) + .32, steel = paint(0x4a5262, { amp: .1 }), yel = paint(0xc8a040, { amp: .1 });
        for (const sx of [-1, 1]) rbox(hall.group, .16, 2.5, .16, steel, sx * (HALF - .1), 1.25, zg, { r: .02 });
        rbox(hall.group, 2 * HALF + .1, .24, .18, steel, 0, 2.56, zg, { r: .02 });
        for (let i = 0; i < 6; i++) rbox(hall.group, .2, .06, .185, i % 2 ? steel : yel, -HALF + .25 + i * .42, 2.56, zg + .002, { r: .01 });   // жёлто-серые полосы на балке
        const gs = document.createElement('canvas'); gs.width = 512; gs.height = 96; { const x = gs.getContext('2d'); x.fillStyle = '#e8e0c8'; x.fillRect(0, 0, 512, 96);
          x.strokeStyle = '#1b1a22'; x.lineWidth = 8; x.strokeRect(4, 4, 504, 88); x.fillStyle = '#16131a'; x.font = `bold 54px ${NOIR_FONT.type}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('HALL 1 · ENTRY', 256, 52); }
        for (const sx of [-.45, .62]) rbox(hall.group, .02, .2, .02, steel, sx, 2.34, zg + .1, { r: .005 });   // подвесы табличек к балке
        const gt = new THREE.CanvasTexture(gs); gt.colorSpace = THREE.SRGBColorSpace;
        const gp = new THREE.Mesh(new THREE.PlaneGeometry(1.3, .244), new THREE.MeshBasicMaterial({ map: gt, fog: true })); gp.position.set(-.45, 2.2, zg + .1); hall.group.add(gp);
        // откатная створка ворот (решётка), отъехавшая вдоль правого ряда
        const lt = document.createElement('canvas'); lt.width = 256; lt.height = 256; { const x = lt.getContext('2d'); x.clearRect(0, 0, 256, 256); x.strokeStyle = '#3a4252'; x.lineWidth = 10; x.strokeRect(5, 5, 246, 246);
          for (let i = 1; i < 8; i++) { x.beginPath(); x.moveTo(i * 32, 0); x.lineTo(i * 32, 256); x.stroke(); } x.beginPath(); x.moveTo(0, 128); x.lineTo(256, 128); x.stroke(); }
        const ltex = new THREE.CanvasTexture(lt); ltex.colorSpace = THREE.SRGBColorSpace;
        const leaf = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 2.2), new THREE.MeshBasicMaterial({ map: ltex, fog: true, transparent: true, side: THREE.DoubleSide, depthWrite: false }));
        leaf.rotation.y = -PI / 2; leaf.position.set(HALF - .16, 1.12, zg - .75); hall.group.add(leaf);
        const m = meter(hall.group, V(.62, 2.02, zg + .12), { ry: 0, w: .78, h: .35 });   // висит под балкой ворот, лицом к входу
        const tc = tRent - .3;
        extra = t => { S.set(null, r => sstep(t, tRun + (r.k * PER + r.j) * .0045, .12)); m.set(127449 + E.inOutCubic(clamp((t - tc) / .22))); };
        camera = grammar(path([[0, [-.3, 1.66, .4, .3, 1.7, -26, 42]], [1, [-.28, 1.64, -.75, .32, 1.7, -26, 41]]]), { tStop: T.snap - .25, snap: T.snap, zoom: .13 });
      }
    }
    // ===================== thousands: дальние ряды загораются / гаснут =====================
    if (shot === 'thousands') {
      // ревью 2 (#192, №49): прежняя волна шла только с модуля 4 у самой точки схода и начиналась до слова — на ленте «огни те же».
      //   on: тёмная уже половина прохода (с модуля 2: огни стоек, бра, потолочные лампы и плейт в глубине погашены); на «thousands» ряды
      //   загораются волной ОТ камеры к горизонту (~0.8 с), последним — плейт в глубине.
      // ревью 2 (#328, №192): off — с ~f40 дальние ряды гаснут волной К камере (от плейта в глубине к модулю 3), ближние горят;
      //   камера — в соседнем проходе 4.6, выше стоек (видны крыши рядов в глубину) — другая точка и крупность, чем #307 (главный проход, уровень глаз).
      const tE = v === 'on' ? (T.snap ?? T.word('thousands')) : (T.ev[0] ?? T.word('fill'));
      if (v === 'on') {
        const KN = 2, atOn = k => tE - .04 + (k - KN) * .03, tPl = atOn(NM) + .05;
        lines = (t, li, k, j) => k < KN ? 1 : sstep(t, atOn(k) + j * .006, .22);
        lamps = (t, li, k) => k < KN ? 1 : sstep(t, atOn(k) + .03, .25);
        extra = t => hall.setPlate(sstep(t, tPl, .3));
        camera = grammar(path([[0, [.08, 1.62, .35, 0, 1.42, -40, 41]], [1, [.06, 1.6, -1.5, 0, 1.42, -40, 40]]]), { tStop: tE - .15, snap: tE, zoom: .08, sd: .2, ease: u => { u = clamp(u); return 1 - (1 - u) * (1 - u); } });
      } else {
        const KN = 3, t0 = Math.min(36 / 30, tE - .5), offAt = k => t0 + (NM - 1 - k) * .02;
        lines = (t, li, k, j) => k < KN ? 1 : 1 - sstep(t, offAt(k) + (PER - 1 - j) * .005, .2);
        lamps = (t, li, k) => k < KN ? 1 : 1 - sstep(t, offAt(k) + .02, .24);
        extra = t => hall.setPlate(1 - sstep(t, t0 - .12, .25));
        camera = grammar(path([[0, [4.6, 2.72, -.9, 3.4, 1.15, -36, 50]], [1, [4.6, 2.7, -2.1, 3.4, 1.15, -36, 49]]]), { tStop: tE - .25, snap: tE, zoom: .1 });
      }
    }
    // ===================== pullback: от одной стойки на весь зал =====================
    if (shot === 'pullback') {
      // отъезд от горящей стойки левого ряда назад-вправо-вверх: стойка с самого начала видна под углом вдоль прохода (камера почти не
      // поворачивается — ряды огней не «метут» поперёк кадра), ход — одной плавной кривой без пика скорости; над стойками (y 3.1)
      // открывается весь зал вглубь. Камера не проходит под лампой (лампа, влетая в кадр сверху, давала скачок яркости).
      const zr = moduleMidZ(4) + .35, PBV = o.pbv || 'd', PB = PULLBACK[PBV];
      // ревью 1 (#231): одна стойка горит (ярко), соседи и зал приглушены; по ходу отъезда зал загорается волной от неё во все стороны —
      // к «machine» горит весь зал (яркость кадра растёт монотонно, без ступенек)
      if (PBV === 'c' || PBV === 'd') {
        // ревью 2 (#231 №96): в начале горит ТОЛЬКО эта стойка (соседи почти тёмные, взгляд ниже: лампа над проходом не входит в кадр), зал загорается волной от неё
        const HL = lineOf(3, 1), HK = 4, HJ = 1, tw = T.snap - .15, dist = (li, k, j) => Math.hypot((LINES[li].x - LINES[HL].x) * .35, ((k - HK) * PER + (j - HJ)) * .62 * .35);
        const onAt = (li, k, j) => .6 + (tw - .6) * clamp(dist(li, k, j) / 9);
        lines = (t, li, k, j) => (li === HL && k === HK && j === HJ ? 1 : .05 + .95 * sstep(t, onAt(li, k, j), .45));
        lamps = (t, li, k) => .14 + .86 * sstep(t, onAt(li, k, 0) + .05, .5);
      }
      camera = grammar(path(PB(zr)), { tStop: T.snap - .1, snap: T.snap, zoom: .08, sd: .2, ease: u => { u = clamp(u); return u * u * (3 - 2 * u); } });
    }
    // ===================== jensen: идёт по проходу с планшетом, снимает бейдж CEO =====================
    if (shot === 'jensen') {
      const C = jensen(), Sp = C.spec; Sp.shade = noirShade([1, -.55]);
      const A = new Actor(stage, C, { pin: 'feet', occlude: false });
      const g = rigOf(Sp), u = Sp.u ?? 1, unit = A.unit;
      const xJ = -.22, zStop = -8.05, D = 1.05, tStop = 1.38, a = .5;
      const STRIDE = 260, DUTY = .56, CYC = STRIDE / DUTY * unit * u;   // метров на цикл (два шага) — ступня в опоре не скользит
      const v0 = D / (tStop * (a + (1 - a) / 2));
      const dist = t => { const tt = clamp(t, 0, tStop), ta = a * tStop; return tt < ta ? v0 * tt : v0 * (ta + (tt - ta) - (tt - ta) * (tt - ta) / (2 * (tStop - ta))); };
      const PH_END = 2.53, ph = t => PH_END - (D - dist(t)) / CYC;     // кончает в двойной опоре (обе ступни на полу)
      const zBody = t => zStop - D + dist(t);
      // след ступни i в цикле m: середина опоры (ступня под телом), в мире; не дальше точки остановки (последний шаг короче)
      const plantZ = (i, m) => Math.min(zBody(0) + ((m + DUTY / 2 - .5 * i) - ph(0)) * CYC, zStop);
      const lastPlant = i => plantZ(i, Math.floor(ph(tStop) + .5 * i)), BACK = lastPlant(0) < lastPlant(1) ? 0 : 1, TCLOSE = .34;
      const footW = (t, i) => {
        const side = i ? 1 : -1, x = xJ + side * .1;
        if (t >= tStop && i === BACK) {                                   // встал: задняя ступня приставляется к передней
          const s2 = E.inOutSine(clamp((t - tStop) / TCLOSE)); return [V(x, .07 * Math.sin(PI * s2), lerp(lastPlant(i), zStop, s2)), s2];
        }
        const q = ph(t) + .5 * i, m = Math.floor(q), fr = q - m;
        if (fr < DUTY) return [V(x, 0, plantZ(i, m)), 0];
        const s2 = E.inOutSine((fr - DUTY) / (1 - DUTY));
        return [V(x, .1 * Math.sin(PI * s2), lerp(plantZ(i, m), plantZ(i, m + 1), s2)), s2];
      };
      // тени: мягкое пятно под телом + плотные контактные под каждой ступнёй (ставятся до рендера кадра — без отставания)
      const shBody = blobShadow(hall.group, { pos: V(xJ, .006, zStop), size: [.8, .46], opacity: .85 });
      const shFoot = [0, 1].map(() => blobShadow(hall.group, { pos: V(xJ, .007, zStop), size: [.32, .2], opacity: 1 }));
      pre = t => { const p0 = V(xJ, 0, zBody(t)); A.at(p0); shBody.position.set(p0.x, .006, p0.z - .03);
        for (const i of [0, 1]) { const [fw] = footW(t, i), k = 1 - clamp(fw.y / .12) * .6; shFoot[i].position.set(fw.x, .007, fw.z); shFoot[i].material.opacity = k; } };
      const tBadge = T.ev[1] ?? T.word('stepped');
      const tablet = (x, h, ang) => { x.save(); x.translate(h[0], h[1]); x.rotate(ang);
        x.beginPath(); x.roundRect(-30, -8, 118, 168, 12); x.fillStyle = '#1d222c'; x.fill(); x.lineWidth = 6; x.strokeStyle = '#141014'; x.stroke();
        x.beginPath(); x.roundRect(-20, 4, 98, 140, 6); x.fillStyle = '#2c4b5c'; x.fill();
        x.fillStyle = 'rgba(160,230,200,.35)'; for (let i = 0; i < 5; i++) x.fillRect(-12, 16 + i * 24, 60 + (i * 17 % 25), 7);
        x.restore(); };
      const badge = (x, c, ang) => { x.save(); x.translate(c[0], c[1]); x.rotate(ang);
        x.beginPath(); x.roundRect(-46, -30, 92, 62, 8); x.fillStyle = '#efe7d2'; x.fill(); x.lineWidth = 5; x.strokeStyle = '#141014'; x.stroke();
        x.fillStyle = '#76b0a0'; x.fillRect(-40, -24, 80, 10);
        x.font = `bold 40px 'Courier New', Courier, monospace`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#16131a'; x.fillText('CEO', 0, 12);
        x.restore(); };
      // отражение в глянцевом полу: та же фигура в черновом холсте, переворот по линии пола, гаснет вверх, слегка размыта
      let refC = null;
      const reflect = (draw, xf) => {
        if (!refC) { refC = document.createElement('canvas'); refC.width = stage.W; refC.height = stage.H; }
        const x = refC.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1; x.clearRect(0, 0, stage.W, stage.H);
        const saved = stage.ctx; stage.ctx = x; draw(); stage.ctx = saved;
        const fy = xf.y, L = 520 * xf.s, gr = x.createLinearGradient(0, fy, 0, fy - L); gr.addColorStop(0, 'rgba(0,0,0,.9)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
        x.globalCompositeOperation = 'destination-in'; x.fillStyle = gr; x.fillRect(0, 0, stage.W, stage.H); x.globalCompositeOperation = 'source-over';
        const c = stage.ctx; c.save(); c.globalAlpha = .26; c.filter = 'blur(2.5px)'; c.translate(0, 2 * fy); c.scale(1, -1); c.drawImage(refC, 0, 0); c.restore();
      };
      chars = (t) => {
        const walkK = 1 - sstep(t, tStop - .25, .35), phase = ph(t);
        const P = { view: 'threeQuarter', facing: -1, stance: 'stand', blink: blinkAt(t, 3.2), mouth: 'smile',
          bob: -(4 + 4 * Math.sin(phase * 2 * PI * 2 - PI / 2)) * u * walkK, tilt: -.015 * Math.sin(phase * 2 * PI) * walkK, lean: .02 * walkK,
          look: t > tBadge + .1 ? [.15, .38] : [-.25, -.02] };
        // ноги: ступни — проекции следов в мире (без скольжения), бёдра — от рига
        const xf = A.xf(), legs = [];
        for (const i of [0, 1]) {
          const [fw, sw] = footW(t, i), b = A.toLocal(fw, xf), sd = i ? 1 : -1, hip = [g.cx + sd * g.hipX * .8, g.hipY];
          const fl = g.footL, toe = [sd * fl * .5, fl * .42 + fl * .5 * Math.sin(PI * sw) * .6];
          legs.push({ d: fw.distanceTo(V(...stage.camera.position.toArray())), limbs: [
            { layer: 'back', hip: true, a: hip, b, L: g.legL, bend: -sd, sag: .5, min: 1 },
            { layer: 'back', pts: [b, [b[0] + toe[0], b[1] + toe[1]]], w: g.limbW * 1.25 }] });
        }
        legs.sort((p, q) => q.d - p.d); P.legs = legs.flatMap(l => l.limbs);
        // руки: правая (экран слева) несёт планшет у бедра; левая — мах на ходу, на «stepped» снимает бейдж с груди
        const sw0 = Math.sin(phase * 2 * PI) * walkK;
        const handT = [-112 + 6 * sw0, -318 - 4 * sw0], sh1 = shoulder(Sp, 1), rest1 = restHand(Sp, 1);
        const swing1 = [rest1[0] - 4, rest1[1] - 10 + 14 * sw0];
        const BADGE = [40, -506], HOLD = [58, -392];
        const kReach = sstep(t, tBadge, .28), kPull = sstep(t, tBadge + .3, .38);
        let hand1 = arcHand(sh1, swing1, [BADGE[0] + 6, BADGE[1] - 26], kReach);
        if (kPull > 0) hand1 = [lerp(BADGE[0] + 6, HOLD[0], kPull), lerp(BADGE[1] - 26, HOLD[1], kPull) - 30 * Math.sin(PI * kPull)];
        P.arms = [{ to: handT, w: 11 }, { to: hand1, w: 11 }];
        const held = kPull > 0 || kReach >= 1;
        const bc = held ? [hand1[0] + 2, hand1[1] + 26] : BADGE, bAng = held ? lerp(.04, -.18, kPull) : .04;
        // ревью 1 (R9, #194): планшет и бейдж — в кистях (кисть на верхнем крае предмета), кисти поверх чёрной кожанки читаются по светлому ободку
        const rim = (x, h) => { x.beginPath(); x.arc(h[0], h[1], 13, 0, 2 * PI); x.fillStyle = '#141014'; x.fill(); x.lineWidth = 3; x.strokeStyle = 'rgba(210,225,240,.75)'; x.stroke(); };
        // ревью 2 (#194 №50): кисть обхватывает верхний край предмета — ладонь за краем, четыре пальца лежат на лицевой стороне,
        //   большой палец сзади; светлый ободок — чтобы кисть читалась на чёрной кожанке и тёмном планшете
        const grip = (x, h, ang, wF = 34) => { x.save(); x.translate(h[0], h[1]); x.rotate(ang); x.lineCap = 'round';
          x.beginPath(); x.ellipse(0, -6, wF * .5 + 3, 12, 0, 0, 2 * PI); x.fillStyle = '#141014'; x.fill(); x.lineWidth = 3; x.strokeStyle = 'rgba(210,225,240,.7)'; x.stroke();
          for (let i = 0; i < 4; i++) { const fx = -wF / 2 + 4 + i * (wF - 8) / 3, L = i === 0 || i === 3 ? 15 : 19;
            x.lineWidth = 11; x.strokeStyle = 'rgba(210,225,240,.7)'; x.beginPath(); x.moveTo(fx, -4); x.lineTo(fx, L); x.stroke();
            x.lineWidth = 7.5; x.strokeStyle = '#141014'; x.beginPath(); x.moveTo(fx, -4); x.lineTo(fx, L); x.stroke(); }
          x.restore(); };
        const drawAll = () => { A.draw(P, { only: 'base' }, xf); A.draw(P, { only: 'front' }, xf); A.with(x => { tablet(x, [handT[0] - 29, handT[1] + 2], .12); badge(x, bc, bAng);
          grip(x, [handT[0] + .9, handT[1] - 5.6], .12, 36); if (held) grip(x, [hand1[0] + 2, hand1[1] - 3], bAng, 30); else rim(x, hand1); }, xf); };
        if (!solo) reflect(drawAll, xf);
        drawAll();
      };
      camera = grammar(path([[0, [.62, 1.5, zStop + 3.25, -.12, 1.02, zStop - .4, 40]], [1, [.55, 1.48, zStop + 3.75, -.18, 1.0, zStop, 39]]]),
        { tStop: tStop + .05, snap: T.snap, zoom: .17 });
    }

    hall.setLines((li, k, j) => lines(curT, li, k, j)); hall.setLamps((li, k) => lamps(curT, li, k));
    let curT = 0;
    return {
      duration: DUR,
      scenes: [{ id: shot + (v ? ':' + v : ''), from: 0, to: DUR, set, camera,
        update(t, f) { curT = t; pre(t); extra(t); if (!solo) hall.apply(f); },
        chars: chars ? (t => chars(t)) : undefined, over }],
      transitions: [],
    };
  },
};
