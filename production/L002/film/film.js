// film/film.js — финальный рендер L002, ВСЕ главы (итоговая сборка). Сборка: node engine/tools/build.mjs production/L002/film
// Исполнители собирают свои главы через entries/<имя>/film.js (README.md, «Работа по главам») — ошибка в чужой главе не ломает их сборку.
import { filmDef } from './film_core.js';
import { ALL } from './shots/index.js';
export default filmDef(ALL);
