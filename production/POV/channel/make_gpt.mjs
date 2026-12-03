// Айдентика канала (не серии): фоны и знаки из gpt/ (GPT Image, без текста) + надписи кодом. node make_gpt.mjs [НАЗВАНИЕ] ["СЛОГАН"]
import { chromium } from '../../../engine/node_modules/playwright-core/index.mjs';
import { pathToFileURL } from 'node:url'; import { resolve } from 'node:path'; import { writeFileSync } from 'node:fs';
const NAME = process.argv[2] || 'HOLDOUT', TAG = process.argv[3] || "YOU'RE TRAPPED. EVERY CHOICE IS YOURS.";
const u = f => pathToFileURL(resolve('gpt', f)).href;
const css = `*{margin:0;box-sizing:border-box}body{font-family:'Segoe UI','Arial',sans-serif;background:#0b1326;overflow:hidden}
.name{font-weight:900;letter-spacing:.06em;color:#f4f7fb;text-shadow:0 0 40px rgba(255,180,90,.45),0 6px 0 #0a1020;line-height:1}
.ab{display:inline-block;font-weight:800;border-radius:12px;padding:4px 22px;margin-right:14px;color:#0a1020}`;
const banner = ({ bg, size, pos, left, top, fs, guides }) => `<style>${css}</style><div style="position:relative;width:2560px;height:1440px;background:#0b1326 url('${u(bg)}') ${pos}/${size} no-repeat">
<div style="position:absolute;left:${left}px;top:${top}px;white-space:nowrap">
  <div class="name" style="font-size:${fs}px">${NAME}</div>
  <div style="margin-top:${fs * .13}px;font-size:${fs * .208}px;font-weight:700;letter-spacing:.08em;color:#ffd9a0">${TAG}</div>
  <div style="margin-top:${fs * .2}px;font-size:${fs * .2}px"><span class="ab" style="background:#f0d98a">A</span><span class="ab" style="background:#8fbcf5">B</span><span style="color:#e9eefc;font-weight:600;letter-spacing:.05em">WHAT WOULD YOU DO?</span></div>
</div>
${guides ? '<div style="position:absolute;left:507px;top:508px;width:1546px;height:423px;border:3px dashed #ff0"></div>' : ''}</div>`;
const avatar = (bg, size, pos) => `<style>${css}</style><div style="width:800px;height:800px;background:#0f1a36 url('${u(bg)}') ${pos}/${size} no-repeat"></div>`;
let b; try { b = await chromium.launch({ channel: 'chrome' }); } catch { b = await chromium.launch(); }
// страница пишется в файл: с about:blank локальные картинки не грузятся
const shot = async (html, w, h, out) => { const p = await b.newPage({ viewport: { width: w, height: h } }); writeFileSync('gpt/_page.html', '<!doctype html><meta charset="utf-8">' + html); await p.goto(pathToFileURL(resolve('gpt/_page.html')).href, { waitUntil: 'load' }); await p.waitForTimeout(400); await p.screenshot({ path: out, type: out.endsWith('.png') ? 'png' : 'jpeg', quality: out.endsWith('.png') ? undefined : 94 }); await p.close(); console.log(out); };
const B1 = { bg: 'banner_bg_1_doors.png', size: '2560px 1440px', pos: '0 0', left: 1190, top: 566, fs: 150 };
const B2 = { bg: 'banner_bg_2_window.png', size: '2560px 1440px', pos: '0 0', left: 1420, top: 590, fs: 114 };
await shot(banner(B1), 2560, 1440, 'channel_banner_1_doors.jpg'); await shot(banner({ ...B1, guides: 1 }), 2560, 1440, 'gpt/_g1.jpg');
await shot(banner(B2), 2560, 1440, 'channel_banner_2_window.jpg'); await shot(banner({ ...B2, guides: 1 }), 2560, 1440, 'gpt/_g2.jpg');
await shot(avatar('avatar_1_keyhole.png', '800px 800px', '0 0'), 800, 800, 'channel_avatar_1_keyhole.png');
await shot(avatar('avatar_2_hand.png', 'auto 800px', '50% 0'), 800, 800, 'channel_avatar_2_hand.png');
await shot(avatar('avatar_3_door.png', '800px 800px', '0 0'), 800, 800, 'channel_avatar_3_door.png');
await b.close();
