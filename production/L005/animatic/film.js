// animatic/film.js: полный аниматик L005 (все планы шотлиста, 1920x1080, 30 к/с) — проверка ритма, кадра и кто где до дорогой покадровой анимации.
// Ядро — core.js (шаблоны, камера, события по словам, переходы); планы на плейтах — stage.js (настоящий плейт + настоящие герои chars_L5 по stage.json).
// Параметры (--set): debug=0 — без отладочной полосы; f0, f1 — диапазон кадров (рендер кусками); sheet=1 — подписи для листов.
// Перед сборкой: pwsh prep_assets.ps1 (кадры 3D-derricks в tmp/); сборка — node production/L005/animatic/build.mjs.
import { animatic, OPTIONS, FPS, W, H } from './core.js';
import { stagePlate, stageSplitPane, stageSkipProp } from './stage.js';

export default {
  fps: FPS, size: [W, H],
  options: OPTIONS,
  // FIX_1: шаблоны — в финальном виде ядра (final: цифры без счёта от нуля, документ целиком в кадре, весы с грузом в чаше, без заметок-заглушек)
  setup(stage, opt) { return animatic(stage, opt, { final: true, plate: stagePlate, splitPane: stageSplitPane, skipProp: stageSkipProp }); },
};
