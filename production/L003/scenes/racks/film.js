// racks/film.js — L003 #88 (гл. 2, «Today, analysts say roughly eight…»): машинный зал — сцена L002 Colossus (hall.js) как есть.
// Событие шотлиста: проезд вдоль стоек; на «eight» восемь рядов из десяти загораются зелёным, два дальних остаются тёмными.
// «Ряд» — группа стоек между пилонами поперёк зала (модуль k): в зале оставлено 10 модулей (за ними — тёмный торец), камера
// идёт по главному проходу на уровне глаз (как L002 #192), «проезд → стоп → рывок» на «eight». Вид сверху пробовали — балки,
// лотки и подвесы перекрывают кадр (листы s3d в STAGE_3d.md).
// Время — из L003 animatic/timing.json + words.json по ключу плана (../timing.js); длина клипа — плана (--set dur).
import { THREE, clamp, E } from 'engine';
import { camSpline } from 'engine/sets/noirInteriors.js';
import { buildHall, LINES, MAIN } from '../../../L002/scenes/colossus/hall.js';
import plateFar from '../../../L002/scenes/colossus/assets/plate_far.jpg';
import { clipTimes } from '../timing.js';

const PI = Math.PI;
const sstep = (t, a, d) => { const k = clamp((t - a) / d); return k * k * (3 - 2 * k); };
const decel = u => 1 - Math.pow(1 - clamp(u), 2.2);
const fovZoom = (fov, z) => 2 * Math.atan(Math.tan(fov * PI / 360) / z) * 180 / PI;
const ROWS = 10, LIT = 8;                               // модулей в зале; загораются ближние LIT

export default {
  fps: 30, size: [1920, 1080],
  options: { dur: '' },
  setup(stage, o) {
    const T = clipTimes('2|Today, analysts say roughly eight');
    const DUR = o.dur ? +o.dur : T.dur, tE = T.ev[0] ?? T.word('eight');
    stage.renderer.toneMapping = THREE.NoToneMapping;
    stage.setVignette({ alpha: .5, color: '3,8,14', inner: .42, outer: 1.05, cy: .5 });
    const hall = buildHall(stage, { plate: plateFar, rackFilter: r => r.k < ROWS, hideSconce: p => p.k === 0 && LINES[p.li].ai === MAIN });
    hall.setAmbient(.24); hall.hemi.intensity = .6; hall.key.intensity = .4;
    const look = { ...hall.look, fogColor: 0x0f2c33, bg: 0x0f2c33, fogDensity: .016 };
    // до «eight» зал в дежурном свете (огни стоек едва тлеют, лампы приглушены); на «eight» ряды 1–8 загораются волной от камеры
    // вглубь (~0.35 с, во всех проходах сразу); ряды 9–10 и всё за ними остаются тёмными
    // FIX_3 (REVIEW_3 #88): ряды загораются по одному с самого начала проезда (0.15 с … «eight»), чтобы «8 горят / 2 тёмные»
    // читалось большую часть плана; на «eight» — дожим яркости всех восьми (вспышка), ряды 9–10 гаснут почти в ноль
    const W0 = .15, onAt = k => W0 + k * Math.max(.1, (tE - .12 - W0) / (LIT - 1));
    const boost = t => .82 + .18 * sstep(t, tE - .03, .12);
    const lines = (t, li, k, j) => k >= LIT ? .02 : .04 + .96 * boost(t) * sstep(t, onAt(k) + j * .006, .14);
    const lamps = (t, li, k) => k >= ROWS ? 0 : k >= LIT ? .04 : .08 + .92 * boost(t) * sstep(t, onAt(k) + .03, .18);
    let curT = 0;
    hall.setLines((li, k, j) => lines(curT, li, k, j)); hall.setLamps((li, k) => lamps(curT, li, k));
    // проезд по главному проходу (уровень глаз), стоп чуть до слова, рывок-наезд на «eight»
    const K = [[0, [.08, 1.66, 1.4, 0, 1.4, -40, 44]], [1, [.06, 1.62, -.6, 0, 1.38, -40, 43]]];
    const tStop = tE - .2;
    const camera = t => {
      const c = camSpline(K, decel(t / tStop), u => u); let z = 1;
      if (t > tE) { z *= 1 + .12 * E.outCubic(clamp((t - tE) / .17)); if (t > tE + .17) z *= 1 + .012 * (t - tE - .17); }
      return { ...c, fov: fovZoom(c.fov, z) };
    };
    const set = { group: hall.group, look, tick() {} };
    return {
      duration: DUR,
      scenes: [{ id: 'racks', from: 0, to: DUR, set, camera,
        update(t, f) { curT = t; hall.setPlate(0); hall.apply(f); } }],
      transitions: [],
    };
  },
};
