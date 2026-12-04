// POV kit / hud.js — надписи без обрезки. Любой текст в серии (вывески, экран телефона, субтитры, карточка выбора) идёт
// через fitText/drawLines: шрифт уменьшается до minSize, потом текст переносится по словам; если и так не влез — запись
// в FIT_LOG с ok:false, и qa.js не даст запустить рендер (ошибка «HOLLIS MARKE…» 2026-12-03).
export const FIT_LOG = [];
export function fitText(g, text, { maxW, size, minSize = size * .6, font = '"Segoe UI", Arial', weight = 'bold', where = '?' }) {
  let s = size; const set = () => { g.font = `${weight} ${s}px ${font}`; };
  for (set(); s > minSize && g.measureText(text).width > maxW; s -= 1, set());
  const w = g.measureText(text).width, ok = w <= maxW + .5;
  if (!ok) FIT_LOG.push({ text, where, w, max: maxW, ok: false }); else if (!FIT_LOG.some(f => f.text === text && f.where === where)) FIT_LOG.push({ text, where, w, max: maxW, ok: true });
  return { size: s, w, ok };
}
// перенос по словам под ширину; возвращает строки и размер шрифта
export function wrapText(g, text, { maxW, size, minSize = size * .7, maxLines = 2, font = '"Segoe UI", Arial', weight = 'bold', where = '?' }) {
  for (let s = size; s >= minSize; s -= 2) { g.font = `${weight} ${s}px ${font}`; const words = text.split(' '), lines = ['']; for (const w of words) { const cur = lines[lines.length - 1], nx = cur ? cur + ' ' + w : w; if (g.measureText(nx).width <= maxW) lines[lines.length - 1] = nx; else lines.push(w); }
    if (lines.length <= maxLines && lines.every(l => g.measureText(l).width <= maxW)) { FIT_LOG.push({ text, where, w: 0, max: maxW, ok: true }); return { lines, size: s }; } }
  FIT_LOG.push({ text, where, w: g.measureText(text).width, max: maxW * maxLines, ok: false }); g.font = `${weight} ${minSize}px ${font}`; return { lines: [text], size: minSize };
}
// субтитр с плашкой имени: по центру снизу, до двух строк, фон по ширине текста
export function subtitle(g, W, H, { name, color, text }) {
  const { lines, size } = wrapText(g, text, { maxW: W - 360, size: 46, minSize: 34, maxLines: 2, where: 'субтитр' });
  g.font = `bold ${size}px "Segoe UI", Arial`; const tw = Math.max(...lines.map(l => g.measureText(l).width)), lh = size * 1.22, bh = lines.length * lh + 58, by = H - 76 - bh;
  g.fillStyle = 'rgba(8,10,18,.66)'; g.beginPath(); g.roundRect(W / 2 - tw / 2 - 34, by, tw + 68, bh, 18); g.fill();
  g.textAlign = 'center'; g.fillStyle = color; g.font = 'bold 26px "Segoe UI", Arial'; g.fillText(name, W / 2, by + 36);
  g.fillStyle = '#fff'; g.font = `bold ${size}px "Segoe UI", Arial`; lines.forEach((l, i) => g.fillText(l, W / 2, by + 36 + lh * (i + 1) - 4));
}

// субтитр «как у Choose Wisely» (2026-12-04): кусок реплики 2–4 слова, крупно, цветом говорящего, с чёрной обводкой, без плашки
export function chunkOf(text, u) {   // u — доля прошедшей реплики 0..1; куски по 2–4 слова, граница — знаки препинания
  const w = text.split(/\s+/).filter(Boolean), ch = []; let cur = [];
  for (const x of w) { cur.push(x); if (cur.length >= 4 || (cur.length >= 2 && /[.,!?;:—-]$/.test(x))) { ch.push(cur); cur = []; } }
  if (cur.length) { if (cur.length === 1 && ch.length) ch[ch.length - 1].push(...cur); else ch.push(cur); }
  const tot = w.length; let acc = 0; for (const c of ch) { acc += c.length; if (u * tot < acc) return c.join(' '); } return ch[ch.length - 1].join(' ');
}
export function bigSub(g, W, H, { name, color, text, showName }) {
  g.textAlign = 'center'; g.lineJoin = 'round'; let size = 76; g.font = `900 ${size}px "Segoe UI Black", "Segoe UI", Arial`;
  while (g.measureText(text).width > W - 260 && size > 48) { size -= 4; g.font = `900 ${size}px "Segoe UI Black", "Segoe UI", Arial`; }
  const y = H - 120; g.lineWidth = size * .2; g.strokeStyle = '#000'; g.strokeText(text, W / 2, y); g.fillStyle = color; g.fillText(text, W / 2, y);
  if (showName) nameTag(g, W / 2, y - size - 6, name, color, 1.15);
}
export function nameTag(g, x, y, name, color, sc = 1) {
  g.font = `900 ${Math.round(30 * sc)}px "Segoe UI Black", "Segoe UI", Arial`; g.textAlign = 'center'; const tw = g.measureText(name).width, h = 44 * sc;
  g.fillStyle = '#111'; g.beginPath(); g.roundRect(x - tw / 2 - 18 * sc, y - h + 8 * sc, tw + 36 * sc, h, h / 2); g.fill();
  g.fillStyle = color; g.fillText(name, x, y - 6 * sc);
}
