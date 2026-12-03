// Айдентика канала (не серии): фоны и знаки из gpt/ (GPT Image, без текста) + надписи кодом. node make_gpt.mjs [НАЗВАНИЕ] ["СЛОГАН"]
import { chromium } from '../../../engine/node_modules/playwright-core/index.mjs';
import { pathToFileURL } from 'node:url'; import { resolve } from 'node:path'; import { writeFileSync } from 'node:fs';
const NAME = process.argv[2] || 'MAKE IT OUT', TAG = process.argv[3] || "YOU'RE TRAPPED. EVERY CHOICE IS YOURS.";
const u = f => pathToFileURL(resolve('gpt2', f)).href;
const css = `*{margin:0;box-sizing:border-box}body{font-family:'Segoe UI','Arial',sans-serif;background:#0b1326;overflow:hidden}
.name{font-weight:900;letter-spacing:.06em;color:#f4f7fb;text-shadow:0 6px 0 #05082a;line-height:1}
.ab{display:inline-block;font-weight:800;border-radius:12px;padding:4px 22px;margin-right:14px;color:#0a1020}`;
const banner = ({ bg, size, pos, left, top, fs, guides, tf = fs }) => `<style>${css}</style><div style="position:relative;width:2560px;height:1440px;background:#0b1326 url('${u(bg)}') ${pos}/${size} no-repeat">
<div style="position:absolute;left:${left}px;top:${top}px;white-space:nowrap">
  <div class="name" style="font-size:${fs}px">${NAME}</div>
  <div style="margin-top:${tf * .13}px;font-size:${tf * .208}px;font-weight:700;letter-spacing:.08em;color:#ffd9a0">${TAG}</div>
  <div style="margin-top:${tf * .2}px;font-size:${tf * .2}px"><span class="ab" style="background:#f0d98a">A</span><span class="ab" style="background:#8fbcf5">B</span><span style="color:#e9eefc;font-weight:600;letter-spacing:.05em">WHAT WOULD YOU DO?</span></div>
</div>
${guides ? '<div style="position:absolute;left:507px;top:508px;width:1546px;height:423px;border:3px dashed #ff0"></div>' : ''}</div>`;
const avatar = (bg, size, pos) => `<style>${css}</style><div style="width:800px;height:800px;background:#030b40 url('${u(bg)}') ${pos}/${size} no-repeat"></div>`;
let b; try { b = await chromium.launch({ channel: 'chrome' }); } catch { b = await chromium.launch(); }
// страница пишется в файл: с about:blank локальные картинки не грузятся
const shot = async (html, w, h, out) => { const p = await b.newPage({ viewport: { width: w, height: h } }); writeFileSync('gpt2/_page.html', '<!doctype html><meta charset="utf-8">' + html); await p.goto(pathToFileURL(resolve('gpt2/_page.html')).href, { waitUntil: 'load' }); await p.waitForTimeout(400); await p.screenshot({ path: out, type: out.endsWith('.png') ? 'png' : 'jpeg', quality: out.endsWith('.png') ? undefined : 94 }); await p.close(); console.log(out); };
const { existsSync } = await import('node:fs');
const B1 = { bg: 'banner_bg_1_twodoors.png', size: '2560px 1440px', pos: '0 0', left: 1140, top: 580, fs: 122, tf: 150 };
const B2 = { bg: 'banner_bg_2_maze.png', size: '2560px 1440px', pos: '0 0', left: 1330, top: 590, fs: 96, tf: 128 };
await shot(banner(B1), 2560, 1440, 'brand_banner_1_two_doors.jpg'); await shot(banner({ ...B1, guides: 1 }), 2560, 1440, 'gpt2/_g1.jpg');
await shot(banner(B2), 2560, 1440, 'brand_banner_2_maze.jpg'); await shot(banner({ ...B2, guides: 1 }), 2560, 1440, 'gpt2/_g2.jpg');
await shot(avatar('avatar_1_eye.png', 'auto 700px', '50% 50%'), 800, 800, 'brand_avatar_1_eye.png');
await shot(avatar('avatar_2_twodoors.png', '800px 800px', '0 0'), 800, 800, 'brand_avatar_2_two_doors.png');
if (existsSync('gpt2/avatar_3_latch.png')) await shot(avatar('avatar_3_latch.png', '800px 800px', '0 0'), 800, 800, 'brand_avatar_3_latch.png');
await b.close();
