#!/usr/bin/env node
// tools/probe25.mjs — безопасные пределы 2,5D-движений (QA D18/D19/D27/D29): для каждого движения каждого плейта — наибольшая доля номинального хода,
// при которой ни в одном кадре движения (9 точек хода) не видно края плейта / недорисованного дальнего слоя (красное в карте доверия, кадр шире
// на margin px с каждой стороны — запас на тряску и рывки ядра) и увеличение плейта ≤ 1.6. Пишет staging/plates/25d/safe.json (доля × 0.92).
//   node production/L005/film/tools/build_test.mjs production/L005/film/entries/test25d
//   node production/L005/film/tools/probe25.mjs [плейт ...]      затем  python -X utf8 staging/plates/make_25d.py --moves-only
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { chromium } from '../../../../engine/node_modules/playwright-core/index.mjs';
import { acquire } from '../../../L001/film/slots.mjs';
const D = dirname(fileURLToPath(import.meta.url)), HTML = resolve(D, '../entries/test25d/out/film.html'), OUT = resolve(D, '../staging/plates/25d/safe.json');
const LOCS = { hunt_office: 'L06-hunt-office', bache: 'L18-bache', comex_board: 'L16-comex-board', boca: 'L20-boca', town80: 'L11-town80', smelter: 'L12-smelter', living71: 'L05-living71', congress: 'L21-congress80' };
const names = process.argv.slice(2).filter(a => !a.startsWith('--')), list = names.length ? names : Object.keys(LOCS);
const MARGIN = 24, SMAX = 1.6, KEEP = .92, US = [0, .125, .25, .375, .5, .625, .75, .875, 1];
const release = await acquire('probe25');
let browser; try { browser = await chromium.launch({ channel: 'chrome' }); } catch { browser = await chromium.launch(); }
const page = await browser.newPage(); page.on('pageerror', e => console.log('pageerror', e.message));
await page.goto(pathToFileURL(HTML).href + '?render&label=0', { timeout: 180000 });
const safe = existsSync(OUT) ? JSON.parse(readFileSync(OUT, 'utf8')) : {}, info = {};
for (const n of list) {
  const id = LOCS[n]; for (let i = 0; i < 200 && !(await page.evaluate(id => window.__ready25(id), id)); i++) await page.waitForTimeout(100);
  const moves = await page.evaluate(id => window.__moves25(id), id); safe[n] = {}; info[n] = {};
  for (const mv of moves) {
    const test = async a => { const r = await page.evaluate(([id, mv, a, us, m]) => window.__probe25(id, mv, a, us, m), [id, mv, a, US, MARGIN]);
      return { ok: r.every(q => q.red === 0 && q.scale <= SMAX), red: Math.max(...r.map(q => q.red)), smear: Math.max(...r.map(q => q.smear || 0)), scale: Math.max(...r.map(q => q.scale)) }; };
    let best = 0, r1 = await test(1), why = '';
    if (r1.ok) best = 1; else {
      why = r1.red ? `край/дыра ${r1.red} px` : `увеличение ${r1.scale}`;
      let lo = 0, hi = 1; if (!(await test(0)).ok) { console.log(`${n} ${mv}: НЕ ГОДИТСЯ уже в начале (базовый кадр)`); safe[n][mv] = 0; continue; }
      for (let k = 0; k < 8; k++) { const m = (lo + hi) / 2; if ((await test(m)).ok) lo = m; else hi = m; } best = lo;
    }
    const s = best >= 1 ? 1 : +(best * KEEP).toFixed(3); safe[n][mv] = s; const fin = await test(s);
    info[n][mv] = { safe: s, limitedBy: best < 1 ? why : '', scale: fin.scale, smear: fin.smear };
    console.log(`${n.padEnd(12)} ${mv.padEnd(9)} предел ${String(Math.round(s * 100)).padStart(3)} %  увелич. ${fin.scale}  смаз ${fin.smear} px${best < 1 ? '  (ограничено: ' + why + ')' : ''}`);
  }
}
writeFileSync(OUT, JSON.stringify(safe, null, 1)); writeFileSync(OUT.replace('safe.json', 'safe_info.json'), JSON.stringify(info, null, 1));
await browser.close(); release(); console.log('->', OUT);
