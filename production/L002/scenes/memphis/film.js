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
    // плейт-цель: ширина WM метров, низ (двор завода у верха забора) на уровне земли, z = ZF
    const ZF = -1100, WM = 820, HM = WM * FH / FW, SC = WM / 290;   // плейт всегда шире кадра: края не видны ни в одном кадре
    const P = (px, py) => V((px / FW - .5) * WM, (1 - py / FH) * HM, ZF + .5);   // пиксель плейта -> мир
    const camKeys = [
      { p: [-20, 108, -290], at: [0, 72, ZF], fov: 30 },
      { p: [-8, 72, -400], at: [5, 64, ZF], fov: 35 },
      { p: [0, 46, -500], at: [10, 62, ZF], fov: 40 },
    ];
    const fl = flight(camKeys, { dur: TSTOP, accel: .02, decel: .55 });
    const camBase = t => fl(Math.min(t, TSTOP));
    const camera = t => {
      if (o.camT !== '') t = +o.camT;
      const c = camBase(t); let z = 1;
      if (t > SNAP) { z *= 1 + .15 * E.outCubic(clamp((t - SNAP) / .17)); if (t > SNAP + .17) z *= 1 + .012 * (t - SNAP - .17); }
      // рывок — к трубам турбин (центр кадра смещается к пару), не в пустое небо
      const k = clamp((t - SNAP) / .17), tg = c.target; const aim = P(560, 380);
      return { ...c, target: [tg[0] + (aim.x - tg[0]) * .25 * E.outCubic(k), tg[1] + (aim.y - tg[1]) * .25 * E.outCubic(k), tg[2]], fov: fovZoom(c.fov, z) };
    };
    // земля: мокрый асфальт кварталов, река слева у плейта не нужна (она в плейте)
    C.makeGround({ water: [0, 0, 0, 0], grid: [0, ZF + 20, 64, 64], streetW: [14, 12], wetStreet: .3, streak: .06, lampK: .45, asphalt: 0x172030 });
    const L = [];
    const row = (z, opt) => { const cv = coverage(camBase, TSTOP, z, { margin: .14, maxPpm: opt.maxPpm ?? 24 });
      const R = paintedRow(C, { z, x0: cv.x0, x1: cv.x1, ppm: cv.ppm * 1.1, ...opt }); L.push(...R.lamps); return R; };
    const pal = [0x22324a, 0x283a52, 0x1e2c42, 0x2c3a50, 0x263448], brick = [0x3a2a30, 0x34262e, 0x2e2630, 0x40303a];
    // высота камеры над рядом в момент пролёта (ряды ниже камеры — крыши проносятся под ней)
    const camAt = z => { let best = 1e9, y = 0; for (let i = 0; i <= 80; i++) { const q = camBase(TSTOP * i / 80); const d = Math.abs(q.pos[2] - z); if (d < best) { best = d; y = q.pos[1]; } } return y; };
    // дальние кварталы за заводом не нужны — их закрывает плейт; ближние низкие ряды — склады и дома
    // ряды под камерой (крыши проносятся ниже неё) и впереди — ниже линии взгляда на низ плейта; последний закрывает низ плейта
    [[-1060, 40, 15], [-980, 41, 13], [-880, 42, 13], [-780, 43, 16], [-680, 44, 20], [-600, 45, 24], [-530, 46, 26], [-460, 47, 30], [-390, 48, 34], [-320, 49, 40]].forEach(([z, sd, hMax], i) => {
      const cy = z > -560 ? camAt(z) - 9 : 1e9;
      row(z, { seed: sd, heightAt: x => Math.min(cy, hMax * (.6 + .4 * gauss(x, 60 - i * 25, 120)) + Math.min(8, Math.abs(x) * .01)), w: [16, 34], step: [.9, 1.05],
        palette: i % 2 ? brick : pal, lit: .3, neon: [0xffb24a], neonShare: .05 });
    });
    C.card(factory, { pos: V(0, -.5, ZF), height: HM, aspect: FW / FH, bb: false, boost: .32, fogK: .25, fadeTop: .1, renderOrder: 1 });
    // фонари улиц: натрий
    for (let z = -260; z > ZF + 40; z -= 26) for (const x of [-128, -64, 0, 64, 128]) L.push([x + 7, 5, z, 0xffb050, .9]);
    C.lamps(L, { k: 1000 });
    C.hazeSheets([{ z: -560, alpha: .14, h: 22, width: 3000 }, { z: -850, alpha: .18, h: 30, width: 4000 }, { z: ZF + 30, alpha: .16, h: 40, width: 5000 }]);

    // пар над трубами турбин: облачка поднимаются, растут и тают; у каждой трубы свой сдвиг фазы (детерминированно от t)
    const stacks = [[235, 405, .0], [338, 378, .33], [467, 346, .66]];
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
