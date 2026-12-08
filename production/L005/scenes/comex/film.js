// comex/film.js — L005 3D: торговый зал серебра COMEX, 27.03.1980 (гл. 0 хук, гл. 3 «Wall Street», гл. 9 четверг, гл. 10 пауза).
// Зал — hall.js; толпа — герои chars_L5 (broker80, clerk80, trader80 по одному + crowd80(0..5)) плоскими фигурами в 3D (kit5 figures).
// --set shot=… (параметры — секунды от начала клипа; --set key='гл|начало текста' берёт dur и события из animatic/timing.json):
//   hook   — пролёт «туда»: низко над толпой слева-направо, через яму RING1 к табло. Табло: SILVER загорается (tOn), цена 21.62
//            падает к 10.80 (tp0 → tp1, по 0.12 с на щелчок), строка «−50% ONE DAY» (tMsg); бумаги взлетают над ямой (tPapers);
//            стоп в tStop, рывок-наезд на snap.
//   crash  — тот же маршрут зеркально, с другой стороны (справа-налево); паника сильнее; табло уже 10.80 (tp1 < 0) или падает
//            (--set tp0=… tp1=…); бумаги (tPapers).
//   empty  — пустой зал вечером (пауза 4.8 с): одна лампа над RING1, тикеты на полу, табло притушено (10.80), медленный отъезд.
// Прочие: --set dur=… snap=… tStop=… p0=21.62 p1=10.80 msg='…' title='…' (подпись поверх, отладка) camT=… (стоп-кадр камеры).
//   node engine/tools/build.mjs production/L005/scenes/comex
//   node production/L001/film/slots.mjs -- node engine/tools/render.mjs production/L005/scenes/comex/out/film.html production/L005/scenes/comex/out/hook.mp4 --set shot=hook
import { THREE, V, clamp, lerp, E } from 'engine';
import { buildHall, RING1, RING2, ringLevels, BOOTH, Z_BOARD } from './hall.js';
import { handsetHand, handset1980, times, num, camPath, sampleCam, edgeCut, figures, shadowPool, gaitPose, handUp, handOut, rnd, caption, flickOn, sstep, PI, paint, emit, inkHull, hullGeo, rbox, rcyl, glow, canvasT } from '../kit5.js';
import { broker80, clerk80, trader80, crowd80 } from '../../film/chars_L5.js';
import { cigarette } from '../../film/props_L5.js';
import { crowdVariant, paperIn } from './crowd.js';
import { setupShot } from './shots.js';   // планы зала полностью в 3D (--set pre=…): вставки табло, двое у столика, телефон, бланки, толпа

const SHOTS = {
  hook: { dur: 6, ev: { tOn: .35, tp0: 1.3, tp1: 4.1, tMsg: 4.3, tPapers: 2.6, tStop: 4.9 }, snap: 5.2, panic: .75 },
  crash: { dur: 6, ev: { tp0: -1, tp1: -1, tMsg: -1, tPapers: .8, tStop: 4.9 }, snap: 5.1, panic: 1 },
  empty: { dur: 4.8, ev: { tStop: 4.8 }, snap: null, panic: 0 },
};
// маршрут «туда» (hook); crash — зеркало по x (та же линия с другой стороны зала, проезд влево)
const ROUTE = [
  { p: [-9.5, 3.75, 23], at: [-1.5, 2.5, -6], fov: 50 },
  { p: [-5.6, 3.4, 13.6], at: [-.2, 2.8, -14], fov: 49 },
  { p: [-1.7, 3.3, 4.6], at: [1.2, 3.4, -22], fov: 47 },
  { p: [.4, 3.5, -8], at: [0, 4.1, -30], fov: 50 },   // финал: табло целиком, панель SILVER по центру, буквы крупно (22 м)
];
const mirror = K => K.map(k => ({ p: [-k.p[0], k.p[1], k.p[2]], at: [-k.at[0], k.at[1], k.at[2]], fov: k.fov }));
const EMPTY = [{ p: [2.2, 2.6, 16.4], at: [-.2, 1.7, -2], fov: 44 }, { p: [2.5, 2.75, 18.0], at: [-.2, 1.8, -2.2], fov: 44.5 }, { p: [2.8, 2.9, 19.6], at: [-.2, 1.9, -2.4], fov: 45 }];
const MOUTH = ['open', 'O', 'open', 'flat', 'O', 'open'];
const h01 = (a, b = 0) => { const x = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return x - Math.floor(x); };

// --set lamp=desk (только empty; по умолчанию выкл. — прежний вид): «одна лампа» пустого зала — настольная лампа на столике у кабинки слева
// в ближнем плане (как на плейте bg_comex_floor_empty): тёплый абажур, тёплый свет на столешнице и пятно на полу; люминесцентная панель над RING1 гаснет
// почти полностью (остаётся дежурный холодный свет). Добавлено исполнителем гл. 10–14 L005 (SHARED_CHANGES.md).
function deskLamp(hall) {
  const G = hall.group, X = -1.75, Z = 11.0, wood = paint(0x4a2c18, { amp: .05 }), dark = paint(0x2a1a10, { amp: .04 }), brass = paint(0xb08a3a, { amp: .06 }), shadeM = paint(0x2a4a34, { amp: .04, side: THREE.DoubleSide });
  rbox(G, 1.3, .06, .7, wood, X, .76, Z); for (const [dx, dz] of [[-.6, -.3], [.6, -.3], [-.6, .3], [.6, .3]]) rbox(G, .06, .74, .06, dark, X + dx, .37, Z + dz);
  rbox(G, 1.22, .3, .04, dark, X, .58, Z + .33);                                                            // царга спереди
  rcyl(G, .11, .13, .03, brass, X - .35, .8, Z - .12); rcyl(G, .015, .015, .42, brass, X - .35, 1.0, Z - .12);   // основание и стойка
  const arm = new THREE.Mesh(new THREE.CylinderGeometry(.013, .013, .34, 8), brass); arm.position.set(X - .27, 1.24, Z - .1); arm.rotation.z = -1.0; G.add(arm);
  const shade = new THREE.Mesh(new THREE.ConeGeometry(.17, .2, 20, 1, true), shadeM); shade.position.set(X - .14, 1.28, Z - .08); shade.rotation.z = .35; shade.scale.setScalar(1.35); G.add(shade);
  shade.add(new THREE.Mesh(hullGeo(new THREE.ConeGeometry(.17, .2, 20, 1, true)), inkHull(2)));
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(.05, 10, 8), emit(0xffc070, 1.3)); bulb.position.set(X - .12, 1.2, Z - .08); G.add(bulb);
  glow(G, V(X - .12, 1.2, Z - .08), { size: .9, color: 0xffa850, opacity: .3 });
  const L = new THREE.PointLight(0xffb060, 6, 7, 1.4); L.position.set(X - .1, 1.15, Z - .05); G.add(L);
  // бумаги и телефон на столике
  rbox(G, .3, .015, .22, paint(0xeee4c6, { amp: .04 }), X + .25, .8, Z + .05); rbox(G, .22, .08, .2, paint(0xd8ccb0, { amp: .04 }), X + .42, .83, Z - .15);
  const pool = new THREE.MeshBasicMaterial({ map: canvasT(64, 64, (x, w, h) => { const g = x.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); g.addColorStop(0, 'rgba(255,190,110,.6)'); g.addColorStop(1, 'rgba(255,170,90,0)'); x.fillStyle = g; x.fillRect(0, 0, w, h); }), transparent: true, depthWrite: false });
  const top = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), pool); top.rotation.x = -PI / 2; top.scale.set(1.3, .8, 1); top.position.set(X - .05, .795, Z); top.renderOrder = 3; G.add(top);
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), pool.clone()); fl.rotation.x = -PI / 2; fl.scale.set(4.2, 3, 1); fl.position.set(X + .2, .013, Z + .3); fl.renderOrder = 2; G.add(fl);
  hall.setLights({ onlyPanel: -1, panels: 0, booths: .22, ambient: .42 });                                   // панель над ямой не горит: свет — от лампы и дежурный
}
export default {
  fps: 30, size: [1920, 1080],
  options: { near: '', calm: '', shot: 'hook', dur: '', key: '', camT: '', title: '', restAll: '', bz: '', lamp: '', pre: '', T0: '' },
  setup(stage, o) {
    if (o.pre) return setupShot(stage, o);
    const shot = SHOTS[o.shot] ? o.shot : 'hook', SP = SHOTS[shot];
    const T = times(o, SP), DUR = T.dur, panic = num(o, 'panic', SP.panic);
    stage.renderer.toneMapping = THREE.NoToneMapping;
    stage.setVignette({ alpha: .5, color: '4,10,12', inner: .42, outer: 1.05, cy: .5 });
    const hall = buildHall(stage);
    const look = { ...hall.look };
    stage.__solo = o.solo || ''; if (o.solo) look.vignette = 0;   // QA: непрозрачность героев
    const p0 = num(o, 'p0', 21.62), p1 = num(o, 'p1', 10.80), msg = o.msg !== undefined && o.msg !== '' ? o.msg : '−50% ONE DAY';

    // ---------------- камера ----------------
    let keys = shot === 'empty' ? EMPTY : shot === 'crash' ? mirror(ROUTE) : ROUTE;
    if (o.calm === '1') keys = keys.slice(2);
    if (o.near === '0') keys = keys.map((k, i) => (i < keys.length - 1 ? { ...k, p: [k.p[0], k.p[1] - .5, k.p[2]], at: [k.at[0], k.at[1] - 1.6, k.at[2]] } : k));   // ниже и взгляд вниз: потолочные панели и балки не «мигают» верхом кадра   // --set calm=1: спокойная панорама (#108) — короткий высокий отрезок пути, без ближней толпы и пробегающих (без «пилы» яркости)
    const cam0 = camPath(keys, shot === 'empty' ? { dur: DUR, tStop: T.tStop, accel: .35, decel: .45, creep: 0 } : { dur: DUR, tStop: T.tStop, snaps: [T.snap], zoom: .07 });
    const camera = t => cam0(o.camT !== '' ? +o.camT : t);

    // ---------------- свет и табло ----------------
    if (shot === 'empty') {
      const only = hall.panelNear(RING1.c);
      hall.setLights({ panels: 0, onlyPanel: only, booths: .18, crt: .08, board: .3, ambient: .32 });
      Object.assign(look, { exposure: .9, fogColor: 0x0d1e20, bg: 0x08100f, fogDensity: .02, bloom: .5 });
      if (o.lamp === 'desk') deskLamp(hall);   // L005 гл. 10 (#297): «одна лампа» — тёплая настольная лампа, как на плейте bg_comex_floor_empty (добавлено исполнителем гл. 10–14)
    } else hall.setLights({ panels: 1, booths: 1, crt: 1, board: 1, ambient: 1 });
    const priceAt = t => {
      if (T.tp1 != null && T.tp1 < 0) return p1;
      if (t < T.tp0) return p0;
      const u = clamp((t - T.tp0) / Math.max(.1, T.tp1 - T.tp0)), q = Math.floor(u * (T.tp1 - T.tp0) / .12) / Math.max(1, Math.floor((T.tp1 - T.tp0) / .12));
      return lerp(p0, p1, E.inOutSine(clamp(q)));
    };
    const boardAt = t => {
      const p = shot === 'empty' ? p1 : priceAt(t), d = p0 - p;
      const on = shot === 'hook' ? (T.tOn != null ? clamp(flickOn(t, T.tOn)) : 1) : 1;
      const mk = shot === 'empty' ? 1 : T.tMsg != null && T.tMsg < 0 ? 1 : T.tMsg != null ? clamp(flickOn(t, T.tMsg)) : 0;
      hall.board.set({ price: p.toFixed(2), ch: d > .004 ? '▼ ' + d.toFixed(2) : '', on, msg, msgK: mk });
    };

    // ---------------- толпа ----------------
    const R = rnd(31), agents = [];
    const RV = rnd(77), crowdC = i => crowdVariant(i, RV);   // 6 причёсок crowd80, пиджаки/бейджи/волосы — свои у каждого
    const samples = sampleCam(cam0, DUR, 90).map((c, i) => ({ ...c, t: DUR * i / 90 }));
    const camMid = cam0(DUR * .6), cp = V(...camMid.pos), ct = V(...camMid.target), fwd = ct.clone().sub(cp).setY(0).normalize(), right = V(-fwd.z, 0, fwd.x);
    // вид фигуры из камеры середины плана: лицом к цели dir (мир xz) -> { view, facing }; не меняется по ходу плана (без «картонки»)
    const viewOf = (pos, dir) => { const toCam = cp.clone().sub(pos).setY(0).normalize(), c = dir.dot(toCam), f = Math.sign(dir.dot(right)) || 1;
      return c > .8 ? { view: 'front', facing: f } : c > .15 ? { view: 'threeQuarter', facing: f } : c > -.55 ? { view: 'side', facing: f } : { view: 'back', facing: f }; };
    // зазор с камерой: статичные — по горизонтали и высоте, бегущие — в тот же момент времени
    const clearStatic = (pos, head = 1.85) => samples.every(s => { const dx = s.pos[0] - pos.x, dz = s.pos[2] - pos.z, dh = s.pos[1] - (pos.y + head); return Math.hypot(dx, dz) > 3.4 || dh > 2.1; });
    if (shot !== 'empty') {
      // в ямах: лицом к центру (крик, знаки руками)
      for (const ring of [RING1, RING2]) {
        const L = ringLevels(ring.R), counts = ring === RING1 ? [16, 11, 6] : [11, 7, 3];
        L.forEach((lv, li) => { for (let i = 0; i < counts[li]; i++) {
          const a = (i + .5 * li + R() * .35) / counts[li] * 2 * PI, rr = lv.r + (R() - .5) * (li === 2 ? 1.4 : .3);
          const pos = V(ring.c.x + Math.cos(a) * rr, lv.y, ring.c.z + Math.sin(a) * rr);
          const to = ring.c.clone().sub(pos).setY(0).normalize().applyAxisAngle(V(0, 1, 0), (R() - .5) * .9);
          agents.push({ kind: 'pit', pos, dir: to, ring, seed: R() * 100, occlude: true }); } });
      }
      // на полу у рингов и у кабинок — группы по 2–3
      const groups = [[-12.5, -12.6], [-6, -16.4], [.5, -17.6], [-1.5, -21.6], [-10, -20.5], [3.5, -28], [-12.5, -28], [2, -27.8], [12.5, -27.8], [-16, -27.6], [-4, -18.4], [-8.6, 7], [8.4, 5.5], [-8, -1.5], [4.5, -11.2], [16.5, -9.9], [-13, -16], [-15.5, 8.5], [14.5, 9.2], [15.5, -1.5], [-16, 1]];
      for (const [gx, gz] of groups) { const n = 2 + (R() < .5 ? 1 : 0); for (let i = 0; i < n; i++) {
        const pos = V(gx + (R() - .5) * 1.6, 0, gz + (R() - .5) * 1.4), c = V(gx, 0, gz), to = c.clone().sub(pos).setY(0); if (to.length() < .2) to.set(R() - .5, 0, R() - .5);
        agents.push({ kind: 'floor', pos, dir: to.normalize(), seed: R() * 100, occlude: true }); } }
      // ближний и средний план вдоль трассы: группы по 1–2 в 3.8–5.6 м сбоку от пути камеры, на 4–6 м впереди (крупно, кричат, машут тикетами)
      const inRingZone = (x, z) => [RING1, RING2].some(r => Math.hypot(x - r.c.x, z - r.c.z) < r.R + 1.1) || Math.abs(x) > BOOTH.front - .8;
      const pathAt = u => { const a = cam0(u * T.tStop), b = cam0(Math.min(u * T.tStop + .1, T.tStop)), d = V(b.pos[0] - a.pos[0], 0, b.pos[2] - a.pos[2]); if (d.length() < 1e-4) d.set(0, 0, -1); d.normalize(); return { p: V(a.pos[0], 0, a.pos[2]), d, l: V(-d.z, 0, d.x) }; };
      if (o.calm !== '1' && o.near !== '0') [.06, .16, .27, .38, .5, .62, .72].forEach((u, k) => { const P = pathAt(u), side = k % 2 ? 1 : -1;
        for (let tries = 0; tries < 4; tries++) { const off = 3.9 + R() * 1.7 + tries * 1.2, c = P.p.clone().addScaledVector(P.d, 4 + R() * 2).addScaledVector(P.l, side * off);
          if (inRingZone(c.x, c.z)) continue; const n = R() < .55 ? 2 : 1;
          for (let i = 0; i < n; i++) { const pos = c.clone().add(V((R() - .5) * 1.2, 0, (R() - .5) * 1.0)), to = n > 1 ? c.clone().sub(pos).setY(0) : P.p.clone().sub(pos).setY(0); if (to.length() < .2) to.set(-side, 0, 0);
            agents.push({ kind: 'floor', near: true, paper: R() < .6, pos, dir: to.normalize(), seed: R() * 100, occlude: true }); }
          break; } });
      // пробегают поперёк трассы впереди камеры (крупно, на 6–8 м впереди)
      if (o.calm !== '1' && o.near !== '0') [.22, .48, .7].forEach((u, k) => { const P = pathAt(u), tu = u * T.tStop, c = P.p.clone().addScaledVector(P.d, 7), dir = k % 2 ? 1 : -1, v = 3.9;
        const a = c.clone().addScaledVector(P.l, -dir * 9), b = c.clone().addScaledVector(P.l, dir * 9);
        if ([a, b, c].some(q => inRingZone(q.x, q.z)) || [0, .25, .75].some(f => { const q = a.clone().lerp(b, f); return inRingZone(q.x, q.z); })) return;
        agents.push({ kind: 'run', a, b, v, t0: tu - 9 / v, seed: R() * 100, occlude: true, paper: k === 1 }); });
      // клерки за стойками с трубкой
      for (const s of [-1, 1]) for (let z = BOOTH.z0 + 1.6; z < BOOTH.z1 - .5; z += 3.3) {
        const pos = V(s * BOOTH.clerkX, 0, z + (R() - .5) * .8); agents.push({ kind: 'clerk', pos, dir: V(-s, 0, (R() - .5) * .4).normalize(), seed: R() * 100, occlude: true, side: s }); }
      // бегущие: поперёк зала по свободным полосам (мимо рингов), разные старты; broker80 — через финальный кадр
      const lanes = [15.6, 12.2, -5.6, -7.6, -3.8];
      for (let i = 0; i < (o.near === '0' ? 5 : 14); i++) { const z = lanes[i % lanes.length] + (R() - .5) * .8, dir = R() < .5 ? 1 : -1, x0 = -dir * (14 + R() * 4), x1 = dir * (14 + R() * 4);
        agents.push({ kind: 'run', a: V(x0, 0, z), b: V(x1, 0, z), v: 3.4 + R() * 1.2, t0: -1.5 + R() * (DUR + 1), seed: R() * 100, occlude: true }); }
      // главные (по одному): broker80 бежит через финальный кадр, clerk80 — в правой кабинке, trader80 — в яме RING2 с сигаретой
      const bz = o.bz !== undefined && o.bz !== '' ? +o.bz : -12.6, bdir = shot === 'crash' ? -1 : 1;   // L005 гл. 5–9 (добавлено): --set bz=… — глубина бегущего брокера
      agents.push({ kind: 'run', C: broker80(), a: V(bdir > 0 ? -5 : 5.5, 0, bz), b: V(bdir > 0 ? 6 : -6, 0, bz), v: 3.6, t0: DUR * .42, seed: 7, occlude: true, main: true });   // мимо RING2 и групп
      agents.push({ kind: 'clerk', C: clerk80(), pos: V((shot === 'crash' ? -1 : 1) * BOOTH.clerkX, 0, -9.8), dir: V(shot === 'crash' ? 1 : -1, 0, .15).normalize(), seed: 11, occlude: true, main: true, side: shot === 'crash' ? -1 : 1 });
      { const lv = ringLevels(RING2.R)[0], a = PI * .78, pos = V(RING2.c.x + Math.cos(a) * lv.r, lv.y, RING2.c.z + Math.sin(a) * lv.r);
        agents.push({ kind: 'pit', C: trader80(), pos, dir: RING2.c.clone().sub(pos).setY(0).normalize(), ring: RING2, seed: 13, occlude: true, main: true, cig: true }); }
    }
    // фильтр зазора (камера не проходит сквозь людей) и края кадра в покое (первый кадр, стоп, последний — никого не режет край, QA B11)
    let ci = 0;
    const runPos = (ag, t) => ag.a.clone().lerp(ag.b, clamp((t - ag.t0) * ag.v / ag.a.distanceTo(ag.b)));
    // L005 гл. 5–9 (добавлено): --set restAll=1 — край кадра проверяется на всём стопе (каждые .2 с от tStop до конца): длинный стоп после
    //   сжатого пролёта — бегущие не проходят «головой у нижней кромки»; без флага — как было
    const restT = [0, T.tStop, DUR]; if (o.restAll === '1' && T.tStop != null) for (let q = T.tStop; q < DUR; q += .2) restT.push(q);
    const rest = restT.filter(t => t != null).map(t => ({ t, cs: cam0(t) }));
    // ближние: не срезаны краем и в последние ~1.3 с до стопа (подход к табло — почти стоп-кадр)
    const late = [T.tStop - 1.3, T.tStop - .9, T.tStop - .5].map(t => ({ t, cs: cam0(t) }));
    // общие запреты: никто не стоит в ринге (кроме ямы) и в кабинке (кроме клерков); бегущие не бегут сквозь ринги и стоящих
    const zoneR = (x, z, pad) => [RING1, RING2].some(r => Math.hypot(x - r.c.x, z - r.c.z) < r.R + pad);
    const runs = agents.filter(a => a.kind === 'run');
    const crossesRun = p => runs.some(r => { const ab = r.b.clone().sub(r.a), L = ab.length(), q = clamp(p.clone().sub(r.a).dot(ab) / (L * L)); return r.a.clone().lerp(r.b, q).distanceTo(V(p.x, 0, p.z)) < 1.1; });
    for (const ag of agents) {
      if (ag.kind === 'floor' && (zoneR(ag.pos.x, ag.pos.z, .7) || Math.abs(ag.pos.x) > BOOTH.front - .5 || crossesRun(ag.pos))) ag.drop = true;
      if (ag.kind === 'run' && !ag.main) for (let f = 0; f <= 1; f += .05) { const q = ag.a.clone().lerp(ag.b, f); if (zoneR(q.x, q.z, .5)) { ag.drop = true; break; } }
    }
    const list = agents.filter(ag => {
      if (ag.drop) return false;
      if (ag.kind === 'run') { if (!samples.every(s => { const p = runPos(ag, s.t); return Math.hypot(s.pos[0] - p.x, s.pos[1] - 1.2, s.pos[2] - p.z) > 3.2; })) return false;
        return ag.main || rest.every(r => !edgeCut(stage, r.cs, runPos(ag, r.t))); }
      return clearStatic(ag.pos) && rest.every(r => !edgeCut(stage, r.cs, ag.pos)) && (!ag.near || late.every(r => !edgeCut(stage, r.cs, ag.pos)));
    });
    for (const ag of list) {
      if (!ag.C) ag.C = crowdC(ci++);
      if (ag.kind !== 'run') Object.assign(ag, viewOf(ag.pos, ag.dir));
    }
    const SH = shadowPool(hall.group, list.length, { size: [.85, .5], opacity: .5 });
    const figs = figures(stage, { fog: { color: [23, 47, 48], density: look.fogDensity, max: .7 }, light: [-.35, -1], warm: '#ffd59a' });

    // ---------------- поза на кадр ----------------
    let cache = { t: -1, items: [] };
    const cast = t => {
      if (cache.t === t) return cache.items;
      const items = [];
      list.forEach((ag, i) => {
        const S = ag.C.spec, s = ag.seed, f = 1.6 + h01(s) * 1.4, ph = h01(s, 1) * 6;
        const shout = MOUTH[Math.floor(t * (5 + 3 * h01(s, 2)) + s) % MOUTH.length];
        const face = panic > .85 ? (h01(s, 3) < .5 ? 'scared' : 'shock') : h01(s, 3) < .4 ? 'worried' : h01(s, 3) < .7 ? 'shock' : 'annoyed';
        let pos = ag.pos, o = {};
        if (ag.kind === 'pit') {
          const kR = .55 + .45 * Math.sin(t * f * 2 * PI + ph), kL = .5 + .5 * Math.sin(t * f * 1.3 * 2 * PI + ph + 2);
          o = { view: ag.view, facing: ag.facing, keys: [[0, face]], mouth: shout, R: handUp(S, 1, .35 + .65 * kR, 40 + 50 * kL, 260 + 90 * kR), L: h01(s, 4) < .5 ? handUp(S, -1, .2 + .8 * kL, 70, 200 + 120 * kL) : handOut(S, -1, kL),
            pose: { bob: 10 * Math.abs(Math.sin(t * f * PI + ph)) } };
          if (ag.cig) { o.L = undefined; o.heldL = (c, P, sc) => cigarette(c, P, sc); o.L = handOut(S, -1, .8, 150, 60); o.mouth = shout; }
        } else if (ag.kind === 'floor') {
          const k = .5 + .5 * Math.sin(t * f * 2 * PI * .7 + ph);
          o = { view: ag.view, facing: ag.facing, keys: [[0, face]], mouth: ag.near || h01(s, 5) < .6 ? shout : undefined, R: h01(s, 6) < .5 ? handOut(S, 1, k) : handUp(S, 1, k * .8), pose: { bob: 4 * Math.sin(t * 2 + ph) } };
          if (ag.paper) { o.R = handUp(S, 1, .55 + .45 * k, 50, 230 + 90 * k); o.heldR = paperIn(t, ph); }   // машет тикетом над головой
        } else if (ag.kind === 'clerk') {
          const talkM = MOUTH[Math.floor(t * 7 + s) % MOUTH.length];
          o = { view: ag.view, facing: ag.facing, keys: [[0, ag.main ? 'worried' : face]], mouth: talkM, ...(ag.side > 0 ? { L: handsetHand(S, -1), heldL: handset1980(h01(s, 9) < .5 ? '#e4d2a6' : '#23232a', -1), R: handOut(S, 1, .5 + .5 * Math.sin(t * 3 + ph)) } : { R: handsetHand(S, 1), heldR: handset1980(h01(s, 9) < .5 ? '#e4d2a6' : '#23232a', 1), L: handOut(S, -1, .5 + .5 * Math.sin(t * 3 + ph)) }) };   // трубка 1980 (наушник у уха, микрофон у рта)
        } else if (ag.kind === 'run') {
          const L = ag.a.distanceTo(ag.b), dist = clamp((t - ag.t0) * ag.v, 0, L), q = dist / L, moving = q > 0 && q < 1;
          pos = ag.a.clone().lerp(ag.b, q);
          const [sx] = stage.project(pos), [sx2] = stage.project(pos.clone().add(ag.b.clone().sub(ag.a).normalize())), facing = Math.sign(sx2 - sx) || 1;
          const g = gaitPose(ag.C, 'run', dist, { view: 'side', facing, w: moving ? 1 : 0, panic: panic > .9 && h01(s, 7) < .45 });
          o = { view: 'side', facing, keys: [[0, ag.main ? 'shock' : face]], mouth: shout, pose: g.pose, swing: g.swing, ...(g.face && moving ? { eyes: g.face.eyes, brows: g.face.brows } : {}) };
          if (ag.paper && g.swing) o.heldR = paperIn(t, ph);   // бежит с тикетом в руке
        }
        items.push({ i, C: ag.C, pos, o, occlude: ag.occlude, seed: 3 + (i % 7) });
      });
      cache = { t, items }; return items;
    };

    const title = o.title || '';
    return {
      duration: DUR,
      scenes: [{
        id: 'comex:' + shot, from: 0, to: DUR, set: hall, camera, look,
        update(t) {
          boardAt(t);
          hall.setPapers(t, shot === 'empty' || o.near === '0' || T.tPapers == null ? null : T.tPapers, RING1, camera(t).pos);
          SH.hideAll(); for (const it of cast(t)) SH.set(it.i, it.pos, [.85, .5], .5);
        },
        chars(t) { figs.draw(cast(t), t); },
        over(t, f) { if (title) caption(f.ctx, title, { y: 960 }); },
      }],
      transitions: [],
    };
  },
};
