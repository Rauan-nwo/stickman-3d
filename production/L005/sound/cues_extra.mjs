// sound/cues_extra.mjs — добавочный звук L004 по планам: то, что видно на картинке, но не ловится словарём событий и не поставлено
// постановкой (manual/*.mjs). Ключ — 'глава|начало текста'; 'глава|текст#N' — N-й план с таким текстом; 'глава|#title' — титр главы.
// Время: w: 'слово' (k, dt, fb) | p: N (часть события, dt) | f: доля плана (dt) | t: секунды. Остальное — как у звука листа.
// Части: manual/extra_story.mjs — сюжетные акценты L004 (BUT-акценты, обвалы, ралли, гэги, штампы); manual/extra_ch*.mjs — добавки по частям;
// manual/extra_vis.mjs — события картинки без звука по vis_audit (после рендера).
import { existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const HERE = dirname(fileURLToPath(import.meta.url));
const part = async f => existsSync(join(HERE, 'manual', f)) ? (await import(pathToFileURL(join(HERE, 'manual', f)).href)).EXTRA : [];
export const EXTRA = [...await part('extra_story.mjs'), ...await part('extra_ch00-03.mjs'), ...await part('extra_ch04-06.mjs'), ...await part('extra_ch07-10.mjs'), ...await part('extra_vis.mjs')];
