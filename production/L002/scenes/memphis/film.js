// memphis/film.js — L002 #183 «Follow the money to Memphis.» (гл. 5): ночной пролёт над Мемфисом к заводу Colossus.
// База — пролёты L001 production/L001/scenes/city (набор engine/sets/noirCity.js: рисованные ряды домов paintedRow, мокрые
// улицы-отражатель, фонари-точки, дымка слоями, полёт по сплайну). Тип B: цель — утверждённый плейт L15
// assets/bg_colossus_exterior.png (кадрирован без фонаря и забора: assets/factory.jpg) плитой в глубине, перед ним — 3D-крыши
// низкого Мемфиса; над трубами турбин — живой пар (спрайты, медленно поднимаются и тают; свет не мигает).
// Камера — грамматика шотлиста «пролёт → стоп → рывок на «Memphis»»: полёт с ходу и торможение до остановки, стоит,
// рывок-наезд ~15 % за 5 кадров на ударное слово (timing.snap), дальше едва заметный дрейф. Подпись «MEMPHIS, TN» делает фильм.
//   --set dur=<с>   длина клипа (фильм передаёт кадры плана; по умолчанию — длительность плана из animatic/timing.json)
import { THREE, V, clamp, E } from 'engine';
import { noirCity, flight, paintedRow, coverage, NC } from 'engine/sets/noirCity.js';
import { softTex } from 'engine/core/textures.js';
import { clipTimes } from '../colossus/timing.js';
import factory from './assets/factory.jpg';

const PI = Math.PI, FW = 1590, FH = 690;                // кадр плейта (px)
const gauss = (x, c, r) => Math.exp(-((x - c) ** 2) / (2 * r * r));
const fovZoom = (fov, z) => 2 * Math.atan(Math.tan(fov * PI / 360) / z) * 180 / PI;

export default {
  fps: 30, size: [1920, 1080],
  options: { dur: '', camT: '' },
  setup(stage, o) {
    const T = clipTimes('5|Follow the money to Memphis');
    const DUR = o.dur ? +o.dur : T.dur, SNAP = T.snap ?? T.word('memphis'), TSTOP = Math.max(.4, SNAP - .16);
    stage.setVignette({ alpha: .55, color: '3,5,14', inner: .4, outer: 1.05, cy: .5 });
    const C = noirCity(stage, {
      fog: .00045, fogStart: 80, haze: .4, hazeH: 30, fogHi: 0x0c2240, fogLo: 0x174a5c,
      skyTop: 0x071d39, skyMid: 0x0b2a48, skyLow: 0x125470, clouds: .35, bloom: .5,
      grade: { sat: .95, tint: [.96, 1, 1.04], lift: [.006, .01, .022], contrast: 1.05 },
    });
    // ревью 1 (R7): город по сетке улиц — кварталы 64 × 64 м, улицы 14/12 м; дома низкие (8–22 м, единый масштаб с заводом), стоят рядами
    // вдоль улиц с разрывами на перекрёстках; завод (плейт L15 в реальном масштабе ~420 м) — на окраине, перед ним пустырь без домов.
    // Камера летит НАД крышами (высота 150 -> 62 м), смотрит вниз-вперёд, тормозит перед заводом; рывок на «Memphis».
    const ZF = -1100, WM = 600, HM = WM * FH / FW, SC = WM / 290;
    const P = (px, py) => V((px / FW - .5) * WM, (1 - py / FH) * HM, ZF + .5);   // пиксель плейта -> мир
    const camKeys = [
      { p: [-30, 150, -120], at: [0, 20, -520], fov: 42 },
      { p: [-14, 104, -380], at: [4, 30, ZF], fov: 40 },
      { p: [0, 66, -700], at: [8, 50, ZF], fov: 38 },
    ];
    const fl = flight(camKeys, { dur: TSTOP, accel: .02, decel: .55 });
    const camBase = t => fl(Math.min(t, TSTOP));
    const camera = t => {
      if (o.camT !== '') t = +o.camT;
      const c = camBase(t); let z = 1;
      if (t > SNAP) { z *= 1 + .15 * E.outCubic(clamp((t - SNAP) / .17)); if (t > SNAP + .17) z *= 1 + .012 * (t - SNAP - .17); }
      const k = clamp((t - SNAP) / .17), tg = c.target; const aim = P(560, 380);
      return { ...c, target: [tg[0] + (aim.x - tg[0]) * .25 * E.outCubic(k), tg[1] + (aim.y - tg[1]) * .25 * E.outCubic(k), tg[2]], fov: fovZoom(c.fov, z) };
    };
    const CELL = 64, Z0 = ZF + 20;
    C.makeGround({ water: [0, 0, 0, 0], grid: [0, Z0, CELL, CELL], streetW: [14, 12], wetStreet: .3, streak: .06, lampK: .55, asphalt: 0x172030 });
    const L = [];
    const pal = [0x22324a, 0x283a52, 0x1e2c42, 0x2c3a50, 0x263448], brick = [0x3a2a30, 0x34262e, 0x2e2630, 0x40303a];
    // перекрёстки: разрывы в рядах по линиям улиц x = j·64 (ширина улицы 14 м)
    const gaps = []; for (let j = -12; j <= 12; j++) gaps.push([j * CELL - 9, j * CELL + 9]);
    // ряды домов — по фасадам кварталов (сразу за улицей), от камеры до пустыря перед заводом (последний ряд в 190 м от завода)
    for (let k = 1, i = 0; ; k++, i++) { const z = Z0 + k * CELL - 10; if (z < ZF + 190) continue; if (z > -60) break;
      const cv = coverage(camBase, TSTOP, z, { margin: .2, maxPpm: 20 });
      const R = paintedRow(C, { z, x0: cv.x0, x1: cv.x1, ppm: cv.ppm * 1.1, seed: 40 + i, keep: gaps, heightAt: x => 9 + 9 * (.5 + .5 * Math.sin(x * .02 + i)) + (Math.abs(x) < 120 ? 4 : 0), w: [12, 20], step: [.98, 1.08],
        palette: i % 2 ? brick : pal, lit: .3, neon: [0xffb24a], neonShare: .04 });
      L.push(...R.lamps);
      if (z - 32 > ZF + 190) { const cv2 = coverage(camBase, TSTOP, z - 32, { margin: .2, maxPpm: 20 }); const R2 = paintedRow(C, { z: z - 32, x0: cv2.x0, x1: cv2.x1, ppm: cv2.ppm * 1.1, seed: 140 + i, keep: gaps, heightAt: x => 12 + 8 * (.5 + .5 * Math.cos(x * .017 + i)), w: [14, 24], step: [.98, 1.08], palette: i % 2 ? pal : brick, lit: .3 }); L.push(...R2.lamps); } }   // второй ряд — задние дома квартала
    // плейт без «коробки» неба: края неба (верх-лево-право) уходят в прозрачность, завод и двор остаются как есть
    const cv = document.createElement('canvas'); cv.width = FW; cv.height = FH; const ftex = new THREE.CanvasTexture(cv); ftex.colorSpace = THREE.SRGBColorSpace;
    const fimg = new Image(); fimg.onload = () => { const g = cv.getContext('2d'); g.drawImage(fimg, 0, 0, FW, FH); g.globalCompositeOperation = 'destination-out';
      const sky = 300; for (const [x0, x1] of [[0, 160], [FW, FW - 160]]) { const gr = g.createLinearGradient(x0, 0, x1, 0); gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
        const gv = g.createLinearGradient(0, 0, 0, FH); gv.addColorStop(0, 'rgba(0,0,0,1)'); gv.addColorStop(sky / FH, 'rgba(0,0,0,1)'); gv.addColorStop(.75, 'rgba(0,0,0,0)'); g.save(); g.beginPath(); g.rect(Math.min(x0, x1), 0, 160, FH); g.clip(); g.fillStyle = gr; g.fillRect(0, 0, FW, FH); g.restore(); }
      ftex.needsUpdate = true; }; fimg.src = factory;
    C.card(ftex, { pos: V(0, 0, ZF), height: HM, aspect: FW / FH, bb: false, boost: .32, fogK: .25, fadeTop: .42, renderOrder: 1 });
    // фонари улиц (натрий) — вдоль продольных улиц сетки
    for (let z = -80; z > ZF + 200; z -= 32) for (let j = -6; j <= 6; j++) L.push([j * CELL + 8, 5, z, 0xffb050, .9]);
    C.lamps(L, { k: 1000 });
    C.hazeSheets([{ z: -700, alpha: .1, h: 18, width: 3000 }, { z: ZF + 30, alpha: .14, h: 30, width: 4000 }]);

    // пар над трубами турбин: облачка поднимаются, растут и тают; у каждой трубы свой сдвиг фазы (детерминированно от t)
    const stacks = [[235, 405, .0], [338, 378, .33], [467, 346, .66]];   // пиксели плейта factory.jpg (масштаб — через P)
    const puffs = [];
    for (const [px, py, ph] of stacks) for (let i = 0; i < 7; i++) {
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: softTex(), color: 0xc8ae92, transparent: true, opacity: 0, depthWrite: false, fog: false }));
      sp.renderOrder = 4; C.group.add(sp); puffs.push({ sp, base: P(px, py), ph: (ph + i / 7) % 1, s: .8 + .4 * ((i * 37) % 10) / 10 });
    }
    const PERIOD = 3.2;
    const update = t => {
      for (const q of puffs) {
        const a = (t / PERIOD + q.ph) % 1;                                            // возраст облачка 0..1
        q.sp.position.copy(q.base).add(V((a * 9 + 2 * Math.sin(a * 5 + q.ph * 9)) * SC, a * 30 * SC, 0));
        q.sp.scale.setScalar((5 + a * 20) * q.s * SC);
        q.sp.material.opacity = .32 * Math.min(1, a * 5) * (1 - a) ** 1.4;
      }
    };
    return {
      duration: DUR,
      scenes: [{ id: 'memphis', from: 0, to: DUR, set: C, camera, update }],
    };
  },
};
