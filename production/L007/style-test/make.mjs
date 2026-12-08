#!/usr/bin/env node
// make.mjs — пересборка пробы «Gilded 1869»: сборка страницы -> ролик -> три стилла -> контрольный лист.
//   node production/L007/style-test/make.mjs [--no-video]
import { execFileSync } from 'node:child_process';
import { renameSync, rmSync, existsSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
const HERE = dirname(fileURLToPath(import.meta.url)), ROOT = resolve(HERE, '..', '..', '..'), T = join(ROOT, 'engine', 'tools'), OUT = join(HERE, 'out'), html = join(OUT, 'film.html');
const node = (...a) => execFileSync(process.execPath, a, { stdio: 'inherit' });
const STILLS = { still_goldroom: 4.0, still_study: 11.8, still_engraving: 22.3 };   // секунды ролика
node(join(T, 'build.mjs'), HERE);
if (!process.argv.includes('--no-video')) node(join(T, 'render.mjs'), html, join(OUT, 'test_gilded1869.mp4'));
node(join(T, 'render.mjs'), html, join(OUT, 'st'), '--stills', Object.values(STILLS).map(s => s + 's').join(','), '--png');
for (const [name, s] of Object.entries(STILLS)) { const f = join(OUT, `st-${String(Math.round(s * 30)).padStart(4, '0')}.png`), to = join(OUT, name + '.png'); if (existsSync(to)) rmSync(to); renameSync(f, to); }
node(join(T, 'render.mjs'), html, join(OUT, 'sheet.jpg'), '--sheet', '2.5');
console.log('готово:', OUT);




