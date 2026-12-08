// film/shots/ch10.js — постановка гл. 10 «Pause» L005 (исполнитель гл. 10–14). Ключ — 'глава|начало текста'.
// Единственный план — немая пауза после краха (зона вне порога): пустой зал COMEX вечером. В финале — нативная 3D-сцена comex `empty`
// с тёплой настольной лампой (clips3d/ch10.js, --set lamp=desk); здесь — запасной 2D-кадр для проверочных сборок без 3D: вечерний плейт
// bg_comex_floor_empty (тикеты на полу, одна лампа на столе кабинки слева), очень медленный отъезд.
import { LOC } from '../staging/index.js';
import { scene, NOPROP, A, clamp, lerp, sine, VF } from './lib1014.js';

const CF = LOC['L15-comex-floor'], cfL = CF.L;
export const SHOTS = {
  '10|— (без голоса)': x => { const { t, d } = x, u = sine(clamp(t / d));   // ОБЩИЙ пустой зал вечером: тикеты на полу, одна лампа; тишина; очень медленный отъезд
    const v = VF(x, { cx: lerp(900, 960, u), cy: lerp(590, 560, u), k: lerp(1.22, 1.06, u) }, 0, 0);
    scene(x, cfL, v, { night: true }); },
};
export const OVER = {};
export const SKIP_PROPS = Object.fromEntries(Object.keys(SHOTS).map(k => [k, NOPROP]));
