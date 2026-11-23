// sound/cues_extra.mjs — добавочный звук L003 по планам: то, что видно на картинке, но не ловится словарём событий и не поставлено
// постановкой (manual/*.mjs). Ключ — 'глава|начало текста'; 'глава|текст#N' — N-й план с таким текстом; 'глава|#title' — титр главы.
// Время: w: 'слово' (k, dt, fb) | p: N (часть события, dt) | f: доля плана (dt) | t: секунды. Остальное — как у звука листа.
// Части — manual/extra_ch00-02.mjs, extra_ch03-04.mjs, extra_ch05-08.mjs. Образец L002 — manual/_l002/cues_extra_l002.mjs.
import { EXTRA as E02 } from './manual/extra_ch00-02.mjs';
import { EXTRA as E34 } from './manual/extra_ch03-04.mjs';
import { EXTRA as E58 } from './manual/extra_ch05-08.mjs';
import { EXTRA as EVIS } from './manual/extra_vis.mjs';
export const EXTRA = [...E02, ...E34, ...E58, ...EVIS];
