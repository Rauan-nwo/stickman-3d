// Обложки E001: фоны GPT Image (bg_*.png, без текста) + надписи кодом. node make.mjs
import { chromium } from '../../../../../../engine/node_modules/playwright-core/index.mjs';
import { pathToFileURL } from 'node:url'; import { resolve } from 'node:path'; import { writeFileSync } from 'node:fs';
const u = f => pathToFileURL(resolve(f)).href;
const css = `*{margin:0;box-sizing:border-box}body{font-family:Impact,'Arial Black','Segoe UI',sans-serif;overflow:hidden}
.big{color:#fff;-webkit-text-stroke:14px #06122e;paint-order:stroke fill;letter-spacing:.01em;line-height:1;text-shadow:0 10px 0 #06122e,0 0 50px rgba(120,190,255,.9)}
.chip{position:absolute;display:flex;align-items:center;height:92px;border-radius:18px;border:7px solid #06122e;font-size:58px;color:#06122e;padding:0 26px 0 0;box-shadow:0 8px 0 #06122e;white-space:nowrap;letter-spacing:.02em}
.chip b{display:flex;align-items:center;justify-content:center;width:86px;height:100%;background:#06122e;color:#fff;margin-right:20px;border-radius:9px 0 0 9px;font-weight:400}
.a{background:#ffd23f}.b{background:#62b6ff}`;
const page = (bg, inner) => `<style>${css}</style><div style="position:relative;width:1280px;height:720px;background:url('${u(bg)}') center/cover">${inner}</div>`;
const T1 = page('bg_1_door.png', `<div class="big" style="position:absolute;left:34px;top:22px;font-size:190px">−148°F</div>
<div class="chip a" style="left:34px;bottom:26px"><b>A</b>SAVE HIM</div><div class="chip b" style="left:440px;bottom:26px"><b>B</b>LOCK THE DOOR</div>`);
const T2 = page('bg_2_split.png', `<div style="position:absolute;left:0;top:0;width:1280px;height:112px;background:#ffe500;border-bottom:8px solid #06122e"></div>
<div style="position:absolute;left:0;top:0;height:112px;line-height:108px;width:1280px;text-align:center;font-size:96px;color:#06122e;letter-spacing:.02em;white-space:nowrap">−148°F · STAY OR GO?</div>
<div class="chip a" style="left:30px;bottom:26px"><b>A</b>STAY INSIDE</div><div class="chip b" style="right:30px;bottom:96px"><b>B</b>GO OUT</div>`);
const T3 = page('bg_3_face.png', `<div class="big" style="position:absolute;left:30px;top:60px;font-size:200px">−148°F</div>
<div class="chip a" style="left:34px;top:330px"><b>A</b>OPEN IT</div><div class="chip b" style="left:34px;top:452px"><b>B</b>STAY IN</div>`);
let b; try { b = await chromium.launch({ channel: 'chrome' }); } catch { b = await chromium.launch(); }
// правый нижний угол обложки YouTube закрывает длительностью ролика — плашки туда не ставим
// страница пишется в файл: с about:blank локальные картинки не грузятся
for (const [html, out] of [[T1, 'thumb_1_door.jpg'], [T2, 'thumb_2_split.jpg'], [T3, 'thumb_3_face.jpg']]) { const p = await b.newPage({ viewport: { width: 1280, height: 720 } }); writeFileSync('_page.html', '<!doctype html><meta charset="utf-8">' + html); await p.goto(pathToFileURL(resolve('_page.html')).href, { waitUntil: 'load' }); await p.waitForTimeout(400); await p.screenshot({ path: out, type: 'jpeg', quality: 92 }); await p.close(); console.log(out); }
await b.close();
