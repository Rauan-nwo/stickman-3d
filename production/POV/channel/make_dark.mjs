// Айдентика канала (не серии): фоны и знаки из gpt/ (GPT Image, без текста) + надписи кодом. node make_gpt.mjs [НАЗВАНИЕ] ["СЛОГАН"]
import { chromium } from '../../../engine/node_modules/playwright-core/index.mjs';
import { pathToFileURL } from 'node:url'; import { resolve } from 'node:path'; import { writeFileSync } from 'node:fs';
const NAME = process.argv[2] || 'HOLDOUT', TAG = process.argv[3] || "YOU'RE TRAPPED. EVERY CHOICE IS YOURS.";
const u = f => pathToFileURL(resolve('gpt3', f)).href;
const css = `*{margin:0;box-sizing:border-box}body{font-family:'Segoe UI','Arial',sans-serif;background:#0b1326;overflow:hidden}
.name{font-weight:900;letter-spacing:.06em;color:#f4f7fb;text-shadow:0 0 36px rgba(255,60,50,.35),0 5px 0 #000;line-height:1}
.ab{display:inline-block;font-weight:800;border-radius:12px;padding:4px 22px;margin-right:14px;color:#0a1020}`;
const banner = ({ bg, size, pos, left, top, fs, guides }) => `<style>${css}</style><div style="position:relative;width:2560px;height:1440px;background:#030304 url('${u(bg)}') ${pos}/${size} no-repeat">
<div style="position:absolute;left:${left}px;top:${top}px;white-space:nowrap">
  <div class="name" style="font-size:${fs}px">${NAME}</div>
  <div style="margin-top:${fs * .13}px;font-size:${fs * .208}px;font-weight:700;letter-spacing:.08em;color:#ff5a4d">${TAG}</div>
  <div style="margin-top:${fs * .2}px;font-size:${fs * .2}px"><span class="ab" style="background:#f0d98a">A</span><span class="ab" style="background:#8fbcf5">B</span><span style="color:#e9eefc;font-weight:600;letter-spacing:.05em">WHAT WOULD YOU DO?</span></div>
</div>
${guides ? '<div style="position:absolute;left:507px;top:508px;width:1546px;height:423px;border:3px dashed #ff0"></div>' : ''}</div>`;
const avatar = (bg, size, pos) => `<style>${css}</style><div style="width:800px;height:800px;background:#050506 url('${u(bg)}') ${pos}/${size} no-repeat"></div>`;
let b; try { b = await chromium.launch({ channel: 'chrome' }); } catch { b = await chromium.launch(); }
// страница пишется в файл: с about:blank локальные картинки не грузятся
const shot = async (html, w, h, out) => { const p = await b.newPage({ viewport: { width: w, height: h } }); writeFileSync('gpt3/_page.html', '<!doctype html><meta charset="utf-8">' + html); await p.goto(pathToFileURL(resolve('gpt3/_page.html')).href, { waitUntil: 'load' }); await p.waitForTimeout(400); await p.screenshot({ path: out, type: out.endsWith('.png') ? 'png' : 'jpeg', quality: out.endsWith('.png') ? undefined : 94 }); await p.close(); console.log(out); };
const { existsSync } = await import('node:fs');
const B1 = { bg: 'banner_bg_1_corridor.png', size: '2560px 1440px', pos: '0 0', left: 1410, top: 592, fs: 114 };
const B2 = { bg: 'banner_bg_2_triptych.png', size: '2560px 1440px', pos: '0 0', left: 1480, top: 606, fs: 102 };
await shot(banner(B1), 2560, 1440, 'dark_banner_1_corridor.jpg'); await shot(banner({ ...B1, guides: 1 }), 2560, 1440, 'gpt3/_g1.jpg');
await shot(banner(B2), 2560, 1440, 'dark_banner_2_three_traps.jpg'); await shot(banner({ ...B2, guides: 1 }), 2560, 1440, 'gpt3/_g2.jpg');
for (const [f, o] of [['avatar_1_reach.png', 'dark_avatar_1_reach.png'], ['avatar_3_elevator.png', 'dark_avatar_2_elevator.png'], ['avatar_2_eye.png', 'dark_avatar_3_eye.png']]) if (existsSync('gpt3/' + f)) await shot(avatar(f, 'cover', '50% 50%'), 800, 800, o);
await b.close();
