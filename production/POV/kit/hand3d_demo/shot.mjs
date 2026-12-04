// node shot.mjs "<query>" out.jpg f1,f2,…  — кадры страницы после загрузки моделей, склеенные в ряд
import { chromium } from '../../../../engine/node_modules/playwright-core/index.mjs';
import { pathToFileURL } from 'node:url'; import { resolve } from 'node:path'; import { writeFileSync } from 'node:fs'; import { execFileSync } from 'node:child_process';
const [qs, out, fr] = process.argv.slice(2); let b; try { b = await chromium.launch({ channel: 'chrome' }); } catch { b = await chromium.launch(); }
const p = await b.newPage({ viewport: { width: 1920, height: 1080 } }); const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
await p.goto(pathToFileURL(resolve('out/demo.html')).href + '?render&' + qs); await p.evaluate(() => window.READY); console.log(JSON.stringify(await p.evaluate(() => window.INFO)), errs.join(' | '));
const files = []; for (const f of fr.split(',').map(Number)) { const d = await p.evaluate(f => { window.draw(f); return document.querySelector('canvas').toDataURL('image/jpeg', .92).split(',')[1]; }, f); const fn = `out/_f${f}.jpg`; writeFileSync(fn, Buffer.from(d, 'base64')); files.push(fn); }
await b.close(); const n = files.length, cols = Math.min(4, n);
execFileSync('ffmpeg', ['-v', '0', '-y', ...files.flatMap(f => ['-i', f]), '-filter_complex', files.map((_, i) => `[${i}]scale=640:360[v${i}]`).join(';') + ';' + files.map((_, i) => `[v${i}]`).join('') + `xstack=inputs=${n}:layout=` + files.map((_, i) => `${(i % cols) * 640}_${Math.floor(i / cols) * 360}`).join('|'), out]);
