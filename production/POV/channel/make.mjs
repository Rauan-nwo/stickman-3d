// Баннер и аватарка канала: кадры ролика (src/, чистые — film.html?clean=1) + надписи. node make.mjs [НАЗВАНИЕ] ["СЛОГАН"]
import { chromium } from '../../../engine/node_modules/playwright-core/index.mjs';
import { pathToFileURL } from 'node:url'; import { resolve } from 'node:path'; import { writeFileSync } from 'node:fs';
const NAME = process.argv[2] || 'HOLDOUT', TAG = process.argv[3] || "YOU'RE TRAPPED. EVERY CHOICE IS YOURS.";
const u = f => pathToFileURL(resolve('src', f)).href;
const css = `*{margin:0;box-sizing:border-box}body{font-family:'Segoe UI','Arial',sans-serif;background:#000;overflow:hidden}
.name{font-weight:900;letter-spacing:.06em;color:#f4f7fb;text-shadow:0 0 40px rgba(120,170,255,.55),0 6px 0 #0a1020}
.ab{display:inline-block;font-weight:800;border-radius:14px;padding:6px 26px;margin-right:18px}`;
const banner = (bg, size, pos, guides) => `<style>${css}</style><div style="position:relative;width:2560px;height:1440px;background:url('${u(bg)}') ${pos}/${size} no-repeat">
<div style="position:absolute;inset:0;background:linear-gradient(90deg,rgba(6,10,24,.15) 0%,rgba(6,10,24,.15) 30%,rgba(6,10,24,.82) 52%,rgba(6,10,24,.9) 100%)"></div>
<div style="position:absolute;inset:0;background:radial-gradient(ellipse at 50% 50%,rgba(0,0,0,0) 35%,rgba(0,0,10,.55) 100%)"></div>
<div style="position:absolute;left:1090px;top:548px;width:950px">
  <div class="name" style="font-size:158px;line-height:1">${NAME}</div>
  <div style="margin-top:20px;font-size:33px;font-weight:700;letter-spacing:.08em;white-space:nowrap;color:#cfe0ff">${TAG}</div>
  <div style="margin-top:34px;font-size:32px;color:#0a1020"><span class="ab" style="background:#f0d98a">A</span><span class="ab" style="background:#8fbcf5">B</span><span style="color:#e9eefc;font-weight:600;letter-spacing:.05em">WHAT WOULD YOU DO?</span></div>
</div>
${guides ? '<div style="position:absolute;left:507px;top:508px;width:1546px;height:423px;border:3px dashed #ff0"></div>' : ''}</div>`;
const avatarFace = (bg, size, pos) => `<style>${css}</style><div style="width:800px;height:800px;background:#1b2a4d url('${u(bg)}') ${pos}/${size} no-repeat;position:relative">
<div style="position:absolute;inset:0;background:radial-gradient(circle at 50% 45%,rgba(0,0,0,0) 45%,rgba(4,8,22,.7) 100%)"></div></div>`;
const avatarIcon = () => `<style>${css}</style><div style="width:800px;height:800px;position:relative;background:radial-gradient(circle at 50% 40%,#2c4a86 0%,#12203f 60%,#080f22 100%)">
${Array.from({ length: 70 }, (_, i) => { const x = (i * 137.5) % 800, y = (i * 91.3 + (i % 7) * 53) % 800, r = 3 + (i % 4) * 2; return `<div style="position:absolute;left:${x}px;top:${y}px;width:${r}px;height:${r}px;border-radius:50%;background:rgba(255,255,255,${.25 + (i % 5) * .12})"></div>`; }).join('')}
<div style="position:absolute;left:255px;top:170px;width:290px;height:460px;border-radius:10px;background:#0b1326;box-shadow:0 0 0 14px #c9d6ee"></div>
<div style="position:absolute;left:255px;top:170px;width:96px;height:460px;background:linear-gradient(90deg,#ffd27a,#ff9d3c);box-shadow:0 0 90px 30px rgba(255,170,70,.55)"></div>
<div style="position:absolute;left:351px;top:170px;width:194px;height:460px;background:#31456f;transform-origin:left;transform:perspective(900px) rotateY(-24deg);border-left:6px solid #0b1326"></div>
<div style="position:absolute;left:470px;top:385px;width:34px;height:34px;border-radius:50%;background:#d8343a;box-shadow:0 0 0 5px #0b1326"></div></div>`;
let b; try { b = await chromium.launch({ channel: 'chrome' }); } catch { b = await chromium.launch(); }
// страница пишется в файл, а не через setContent: с about:blank локальные картинки не грузятся
const shot = async (html, w, h, out) => { const p = await b.newPage({ viewport: { width: w, height: h } }); writeFileSync('src/_page.html', '<!doctype html><meta charset="utf-8">' + html); await p.goto(pathToFileURL(resolve('src/_page.html')).href, { waitUntil: 'load' }); await p.waitForTimeout(400); await p.screenshot({ path: out, type: out.endsWith('.png') ? 'png' : 'jpeg', quality: out.endsWith('.png') ? undefined : 93 }); await p.close(); console.log(out); };
await shot(banner('c-2970.png', '4200px auto', '-90px -573px'), 2560, 1440, 'banner_A.jpg');
await shot(banner('c-2970.png', '4200px auto', '-90px -573px', true), 2560, 1440, 'src/banner_A_guides.jpg');
await shot(banner('c-1350.png', '3800px auto', '-1089px -427px'), 2560, 1440, 'banner_B.jpg');
await shot(banner('c-1350.png', '3800px auto', '-1089px -427px', true), 2560, 1440, 'src/banner_B_guides.jpg');
await shot(avatarFace('c-8750.png', '2500px auto', '-163px -402px'), 800, 800, 'avatar_A_ray.png');
await shot(avatarFace('c-6870.png', '2300px auto', '-507px -487px'), 800, 800, 'avatar_B_dee.png');
await shot(avatarIcon(), 800, 800, 'avatar_C_door.png');
await b.close();
