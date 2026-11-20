// templates/cards.js: чёрная карточка с рукописной фразой и титул главы.
//   blackCard(ctx, t, { text, at, cps, size, underline, upper })   — фраза пишется буква за буквой маркером, чуть дрейфует;
//        событие: красное подчёркивание слова underline после того, как фраза дописана
//   chapterTitle(ctx, t, { label, title, at })                      — «CHAPTER 3» на пишмашинке, линейки расходятся,
//        название буквами снизу; событие: луч лампы проходит по названию. dur < 1.5 с (или fast: true) — всё
//        появляется за ~0.15 с, блик укорачивается до 40 % шота
//   blackCard: doneBy — доля шота, к которой фраза дописана (по умолчанию 0.6 при заданном dur; cps — не медленнее)
import { clamp, lerp, E, smooth } from '../core/ease.js';
import { NOIR, FONT, dims, camPush, vignette, grain, motes, writeLine, wrap, wobble, partial, marker, scratch, hashS } from './noir.js';

// фон карточки: почти чёрный с холодной глубиной и тёплым пятном сверху (как свет лампы за кадром)
function cardBg(ctx, W, H, t, { warm = .5 } = {}) {
  ctx.fillStyle = '#06060a'; ctx.fillRect(-80, -80, W + 160, H + 160);
  let g = ctx.createRadialGradient(W * .5, H * .52, 0, W * .5, H * .52, W * .62);
  g.addColorStop(0, 'rgba(34,44,74,.42)'); g.addColorStop(1, 'rgba(34,44,74,0)'); ctx.fillStyle = g; ctx.fillRect(-80, -80, W + 160, H + 160);
  g = ctx.createRadialGradient(W * .5, -H * .1, 0, W * .5, -H * .1, H * .9);
  g.addColorStop(0, `rgba(${NOIR.amberRGB},${(.16 * warm).toFixed(3)})`); g.addColorStop(1, `rgba(${NOIR.amberRGB},0)`); ctx.fillStyle = g; ctx.fillRect(-80, -80, W + 160, H + 160);
}

export function blackCard(ctx, t, o = {}) {
  const [W, H] = dims(ctx, o);
  const { text = '', dur = 3, at = .3, cps = 15, size = 84, font = FONT.hand, color = NOIR.cream, underline = null, upper = false,
    x = W / 2, y = H / 2, maxW = W * .72, lh = 1.25, bg = true, seed = hashS(text) } = o;
  const str = upper ? text.toUpperCase() : text;
  // doneBy: фраза дописана не позже этой доли шота (по умолчанию 0.6, если задан dur); cps — нижняя граница скорости
  const doneBy = o.doneBy ?? (o.dur != null ? .6 : null);
  const cpsE = doneBy != null ? Math.max(cps, str.length / Math.max(.05, doneBy * dur - at)) : cps;
  ctx.save();
  if (bg) { ctx.save(); camPush(ctx, W, H, t, { dur, to: 1.03, drift: 3, seed }); cardBg(ctx, W, H, t); ctx.restore(); motes(ctx, W, H, t, { n: 26, k: .22, seed }); }
  camPush(ctx, W, H, t, { dur, from: 1, to: 1.075, drift: 4, seed: seed % 7 });
  ctx.font = `${size}px ${font}`; ctx.textBaseline = 'middle';
  const lines = wrap(ctx, str, maxW), n = Math.max(0, (t - at) * cpsE);
  let used = 0, uPos = null;
  lines.forEach((ln, i) => {
    const ly = y + (i - (lines.length - 1) / 2) * size * lh, k = n - used;
    const ink = writeLine(ctx, ln, x, ly + Math.sin(t * .9 + i) * 1.5, k, { align: 'center', fill: color, glow: 'rgba(255,214,150,.18)' });
    if (underline) { const j = ln.indexOf(underline); if (j >= 0) { const a = ctx.measureText(ln.slice(0, j)).width, b = ctx.measureText(ln.slice(0, j + underline.length)).width; uPos = [ink.x0 + a, ink.x0 + b, ly + size * .48]; } }
    // red (L002): { word, at } — слово перекрашивается в красный на своём слове (поверх написанного, со свечением)
    if (o.red && t >= o.red.at) { const j = ln.indexOf(o.red.word); if (j >= 0 && k >= j + o.red.word.length) {
      const rk = E.outCubic(clamp((t - o.red.at) / .25)), a = ctx.measureText(ln.slice(0, j)).width;
      ctx.save(); ctx.textAlign = 'left'; ctx.globalAlpha = rk; ctx.shadowColor = `rgba(${NOIR.redRGB},.9)`; ctx.shadowBlur = 24 * rk; ctx.fillStyle = NOIR.redHi;
      ctx.fillText(o.red.word, ink.x0 + a, ly + Math.sin(t * .9 + i) * 1.5); ctx.restore(); } }
    used += ln.length + 1;
  });
  // событие: красный маркер под словом, когда фраза дописана
  if (uPos) {
    const t0 = at + str.length / cpsE + .25, k = E.outCubic(clamp((t - t0) / .35));
    if (k > 0) { const [a, b, uy] = uPos, pts = wobble([[a - 10, uy + 4], [b + 14, uy - 4]], 3, seed, 10); marker(ctx, partial(pts, k), { w: size * .085 }); }
  }
  ctx.restore();
  vignette(ctx, W, H, .7); grain(ctx, W, H, t, .09);
}

export function chapterTitle(ctx, t, o = {}) {
  const [W, H] = dims(ctx, o);
  const { label = 'CHAPTER 1', title = '', dur = 3, at = .15, size = 132, font = FONT.display, sweepAt = 1.75, seed = hashS(title) } = o;
  // короткий шот (dur < 1.5 с или fast: true): весь выход сжимается в ~0.15 с — название читается почти сразу
  const fast = o.fast ?? dur < 1.5, settle = at + .45 + title.length * .045 + .6, tt = fast ? t * settle / .15 : t;
  ctx.save();
  ctx.save(); camPush(ctx, W, H, t, { dur, to: 1.03, drift: 3, seed }); cardBg(ctx, W, H, t, { warm: 1 });
  // конус света сверху: висящая лампа над названием
  const cone = ctx.createLinearGradient(0, -H * .1, 0, H * .8); cone.addColorStop(0, `rgba(${NOIR.lampRGB},.14)`); cone.addColorStop(1, `rgba(${NOIR.lampRGB},0)`);
  ctx.fillStyle = cone; ctx.beginPath(); ctx.moveTo(W * .44, -20); ctx.lineTo(W * .56, -20); ctx.lineTo(W * .82, H * .9); ctx.lineTo(W * .18, H * .9); ctx.closePath(); ctx.fill();
  ctx.restore();
  motes(ctx, W, H, t, { n: 46, x0: W * .22, x1: W * .78, k: .3, seed });
  camPush(ctx, W, H, t, { dur, from: 1, to: 1.06, drift: 3, seed: 2 });
  const cy = H * .5;
  // метка главы: пишмашинка, буквы набиваются, янтарные линейки расходятся от центра
  ctx.font = `bold 34px ${FONT.type}`; ctx.letterSpacing = '12px'; ctx.textBaseline = 'middle';
  const lw = ctx.measureText(label).width, nL = (tt - at) * (fast ? 999 : 26);
  writeLine(ctx, label, W / 2 + 6, cy - size * .82, nL, { align: 'center', fill: NOIR.amber });
  ctx.letterSpacing = '0px';
  const rk = E.outCubic(clamp((tt - at - .1) / .8)), gap = lw / 2 + 40, len = 260 * rk;
  ctx.strokeStyle = NOIR.amber; ctx.lineWidth = 3; ctx.lineCap = 'round';
  for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(W / 2 + sd * gap, cy - size * .82); ctx.lineTo(W / 2 + sd * (gap + len), cy - size * .82); ctx.stroke(); }
  // название: буквы поднимаются и проявляются по очереди (кремовые, контур тушью, жёсткая синяя тень)
  const [c, x] = scratch('chapter', W, H);
  x.font = `600 ${size}px ${font}`; x.textBaseline = 'middle'; x.letterSpacing = '4px';
  const tw = x.measureText(title).width; let px = W / 2 - tw / 2;
  // L002: ghost — доля непрозрачности букв (полупрозрачные, «призрак»: без тени, контур тоньше, медленно дышат и плывут);
  //       redAt — буквы краснеют по очереди слева направо с этого времени
  const ghost = o.ghost ?? 0;
  for (let i = 0; i < title.length; i++) {
    const ch = title[i], cw = x.measureText(ch).width, k = E.outCubic(clamp((tt - at - .45 - i * .045) / .5));
    if (k > 0) {
      x.globalAlpha = k; let yy = cy + 34 * (1 - k);
      if (ghost) { yy += Math.sin(t * 1.6 + i * .7) * 6; x.globalAlpha = k * ghost * (.85 + .15 * Math.sin(t * 2.1 + i * 1.3)); }
      if (!ghost) { x.fillStyle = 'rgba(20,32,70,.9)'; x.fillText(ch, px + 6, yy + 7); }       // cel-тень
      x.lineJoin = 'round'; x.lineWidth = ghost ? 4 : 8; x.strokeStyle = NOIR.ink; x.strokeText(ch, px, yy);
      const rk = o.redAt != null ? E.outCubic(clamp((t - o.redAt - i * .05) / .25)) : 0;
      x.fillStyle = rk > 0 ? `rgb(${Math.round(lerp(241, 214, rk))},${Math.round(lerp(230, 48, rk))},${Math.round(lerp(204, 40, rk))})` : ghost ? '#dfe8f2' : NOIR.cream; x.fillText(ch, px, yy);
    }
    px += cw;                                                                    // measureText уже включает letterSpacing
  }
  x.globalAlpha = 1;
  // событие: тёплый блик лампы проходит по буквам слева направо
  const sk = clamp((t - sweepAt) / Math.min(.9, dur * .4));
  if (sk > 0 && sk < 1) {
    const sx = lerp(W / 2 - tw / 2 - 200, W / 2 + tw / 2 + 200, E.inOutSine(sk)), g = x.createLinearGradient(sx - 140, 0, sx + 140, 0);
    g.addColorStop(0, 'rgba(255,190,90,0)'); g.addColorStop(.5, 'rgba(255,200,110,.85)'); g.addColorStop(1, 'rgba(255,190,90,0)');
    x.globalCompositeOperation = 'source-atop'; x.fillStyle = g; x.fillRect(0, 0, W, H); x.globalCompositeOperation = 'source-over';
  }
  ctx.drawImage(c, 0, 0);
  if (o.doors) doorsShut(ctx, W, H, t, o.doors.at ?? dur * .6, cy, size, tw);   // L002: две двери по бокам титра захлопываются
  // тонкая линейка под названием дорисовывается после букв
  const uk = E.inOutCubic(clamp((tt - at - .45 - title.length * .045) / .6));
  if (uk > 0) { ctx.strokeStyle = 'rgba(242,169,78,.6)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(W / 2 - tw * .3 * uk, cy + size * .62); ctx.lineTo(W / 2 + tw * .3 * uk, cy + size * .62); ctx.stroke(); }
  ctx.restore();
  vignette(ctx, W, H, .7); grain(ctx, W, H, t, .09);
}

// L002: две двери по бокам названия: открыты наружу (видны ребром), в at захлопываются к проёму — удар с отскоком, щель света гаснет
function doorsShut(ctx, W, H, t, at, cy, size, tw) {
  const dw = 250, dh = 560, gap = tw / 2 + 70, y0 = cy - dh * .55;
  for (const sd of [-1, 1]) {
    const hx = W / 2 + sd * (gap + dw);                                   // петли — снаружи, створка закрывается к названию
    const u = clamp((t - (at - .32)) / .32), k = u >= 1 ? 1 + .06 * Math.exp(-(t - at) * 18) * Math.cos((t - at) * 60) : E.inCubic(u);
    const open = lerp(.12, 1, clamp(k));                                   // видимая ширина створки (косинус поворота)
    ctx.save();
    // проём: тёмная коробка с полосой тёплого света из-за двери
    ctx.fillStyle = '#07060b'; ctx.fillRect(Math.min(hx, hx - sd * dw), y0, dw, dh);
    const lit = 1 - clamp(k);
    if (lit > 0) { ctx.fillStyle = `rgba(255,200,120,${(.35 * lit).toFixed(3)})`; ctx.fillRect(Math.min(hx, hx - sd * dw), y0, dw, dh); }
    ctx.lineWidth = 8; ctx.strokeStyle = '#3a2416'; ctx.strokeRect(Math.min(hx, hx - sd * dw) - 6, y0 - 6, dw + 12, dh + 6);
    // створка: доска с филёнками, ширина по повороту, тень на кромке
    const w = dw * Math.min(1, open), x0 = sd > 0 ? hx - w : hx;
    const g = ctx.createLinearGradient(x0, 0, x0 + w, 0); g.addColorStop(0, '#4a2e1c'); g.addColorStop(1, '#2e1b10'); ctx.fillStyle = g; ctx.fillRect(x0, y0, w, dh);
    ctx.lineWidth = 4; ctx.strokeStyle = NOIR.ink; ctx.strokeRect(x0, y0, w, dh);
    if (w > 40) { ctx.strokeStyle = 'rgba(0,0,0,.45)'; ctx.lineWidth = 3; ctx.strokeRect(x0 + w * .16, y0 + dh * .08, w * .68, dh * .36); ctx.strokeRect(x0 + w * .16, y0 + dh * .52, w * .68, dh * .4);
      ctx.fillStyle = '#d4a548'; ctx.beginPath(); ctx.arc(sd > 0 ? x0 + w * .14 : x0 + w * .86, y0 + dh * .5, 9, 0, 6.283); ctx.fill(); }
    ctx.restore();
  }
}
