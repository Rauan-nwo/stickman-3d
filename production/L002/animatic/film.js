// animatic/film.js: полный аниматик L002 (345 планов шотлиста, 1920x1080, 30 к/с) — проверка ритма до дорогой покадровой анимации.
// Весь код — в core.js; герои — таблички-заглушки, шаблоны — настоящие.
// Параметры (--set): debug=0 — без отладочной полосы; f0, f1 — диапазон кадров (рендер кусками); sheet=1 — подписи для листов.
// Перед сборкой: pwsh prep_assets.ps1 (JPG-плейты в tmp/).
import { animatic, OPTIONS, FPS, W, H } from './core.js';

export default {
  fps: FPS, size: [W, H],
  options: OPTIONS,
  setup(stage, opt) { return animatic(stage, opt); },
};
