// sound/tools/act_scan.mjs — действия героев постановки (film/act.js) по кадрам фильма -> sound/act_events.json (для сверки звука).
// Собирает film/film.js в отдельную страницу sound/out/act_spy.html, где act.js подменён шпионом (tools/act_scan/act_spy.js:
// те же функции + запись вызова: план, место в коде, время действия). Файлы фильма не меняются — подмена только в памяти сборщика.
// Прогоняет все кадры (браузер — через общие слоты production/L001/film/slots.mjs), пишет:
//   act: [{ n, key, fn, site, info, off }] — press/toss/pick/handshake/walk/turn/pen/penPath/writeHand/lampK; info — времена в секундах плана
//   items: { n: [{ id, state, t, F }] } — смены состояния предметов телеметрии (held/air/landed/lying/placed/gone)
//   node production/L003/sound/tools/act_scan.mjs [--step 1]          (~5 мин на весь фильм)
import { build } from '../../../../engine/node_modules/esbuild/lib/main.js';
import { chromium } from '../../../../engine/node_modules/playwright-core/index.mjs';
import { acquire } from '../../../L001/film/slots.mjs';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join, resolve, dirname, basename } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const D = dirname(fileURLToPath(import.meta.url)), L = resolve(D, '../..'), ROOT = resolve(L, '../..'), ENGINE = join(ROOT, 'engine'), FILM = join(L, 'film');
const args = process.argv.slice(2), STEP = +(args[args.indexOf('--step') + 1] || 1) || 1;
const timing = JSON.parse(readFileSync(join(L, 'animatic/timing.json'), 'utf8')), S = {}; for (const s of timing.shots) S[s.n] = s;
const REAL = { REAL_ACT: join(FILM, 'act.js'), REAL_WORDS: join(FILM, 'words.js'), REAL_TIMING: join(L, 'animatic/timing.json') };
const norm = p => resolve(p).toLowerCase(), ACT = norm(join(FILM, 'act.js')), SPYF = join(D, 'act_scan', 'act_spy.js');
const FN = 'press|toss|pick|handshake|walk|turn|pen|penPath|writeHand|lampK';
const plugin = { name: 'spy', setup(b) {
  b.onResolve({ filter: /^REAL_/ }, a => ({ path: REAL[a.path] }));
  b.onResolve({ filter: /act\.js$/ }, a => { if (!a.importer || norm(a.importer) === norm(SPYF)) return; if (norm(join(a.resolveDir, a.path)) === ACT) return { path: SPYF }; });
  b.onLoad({ filter: /production[\\/]L002[\\/]film[\\/].*\.js$/ }, a => {   // место вызова: (__S('файл:строка'), A.press)(…)
    if (norm(a.path) === ACT) return;
    const dir = basename(dirname(a.path)), tag = (dir === 'film' ? '' : dir + '/') + basename(a.path);
    const out = readFileSync(a.path, 'utf8').split('\n').map((ln, i) => ln.replace(new RegExp(`\\b(A|ACT|ACTx|act)\\.(${FN})\\(`, 'g'), (m, ns, fn) => `(__S('${tag}:${i + 1}'),${ns}.${fn})(`)).join('\n');
    return { contents: out, loader: 'js', resolveDir: dirname(a.path) };
  });
} };
const entry = `import film from ${JSON.stringify(join(FILM, 'film.js').replace(/\\/g, '/'))};\nimport { runFilm } from 'engine';\nrunFilm(film);\n`;
const r = await build({ stdin: { contents: entry, resolveDir: FILM, sourcefile: 'entry.js', loader: 'js' }, bundle: true, format: 'iife', minify: false, write: false, target: 'chrome120', legalComments: 'none',
  alias: { engine: join(ENGINE, 'src') }, nodePaths: [join(ENGINE, 'node_modules')], loader: { '.json': 'json', '.png': 'dataurl', '.jpg': 'dataurl' }, logLevel: 'warning',
  banner: { js: 'window.__S = s => { window.__SITE = s; };' }, plugins: [plugin] });
mkdirSync(join(L, 'sound/out'), { recursive: true });
const HTML = join(L, 'sound/out/act_spy.html');
writeFileSync(HTML, `<!doctype html><html><head><meta charset="utf-8"><title>act spy</title></head><body><canvas id="c" width="720" height="1280"></canvas><script>${r.outputFiles[0].text.replace(/<\/script/gi, '<\\/script')}</script></body></html>`);

const rel = await acquire('sound act_scan');
let browser; try { browser = await chromium.launch({ channel: 'chrome', args: ['--allow-file-access-from-files'] }); } catch { browser = await chromium.launch({ args: ['--allow-file-access-from-files'] }); }
const page = await browser.newPage(), errs = [];
page.on('pageerror', e => errs.push(e.message));
await page.goto(pathToFileURL(HTML).href + '?render&tl=1', { timeout: 300000 });
const items = {}, last = {}, FN_ = Math.round(timing.total * 30), t00 = Date.now();
for (let F = 0; F < FN_; F += STEP) {
  const q = await page.evaluate(F => { window.__TLON = true; window.__TL = []; try { window.draw(F); } catch (e) { return { err: String(e) }; }
    return { i: (window.__TL || []).filter(q => q.k === 'i' || q.k === 'h').map(q => [q.n, q.id, q.state || 'held']) }; }, F);
  if (q.err) { errs.push(F + ': ' + q.err); continue; }
  for (const [n, id, st] of q.i) { const s = S[n]; if (!s) continue; const k = n + '|' + id; if (last[k] !== st) { (items[n] ||= []).push({ id, state: st, t: +(F / 30 - s.start).toFixed(3), F }); last[k] = st; } }
  if (F % 3000 === 0) console.log(F, '/', FN_, ((Date.now() - t00) / 1000).toFixed(0) + ' с');
}
const raw = await page.evaluate(() => [...(window.__ACT || new Map()).values()]);
await browser.close(); rel();
const act = raw.map(a => ({ n: a.n, key: S[a.n] ? `${S[a.n].ch}|${S[a.n].text.slice(0, 40)}` : '?', fn: a.fn, site: a.site, info: a.info, off: a.off })).sort((a, b) => a.n - b.n);
writeFileSync(join(L, 'sound/act_events.json'), JSON.stringify({ note: 'sound/tools/act_scan.mjs — действия act.js по кадрам фильма (не править руками). t — секунды плана; off — сдвиг времени, переданного в act, от времени плана', act, items }, null, 1));
console.log(`act ${act.length}, планов с предметами ${Object.keys(items).length}, ошибок страницы ${errs.length}`);
