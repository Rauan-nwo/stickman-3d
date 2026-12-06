// POV kit / writer.js — письмо по-настоящему (замечание Рауана 2026-12-06: «он даже не пишет»).
// Поверхность (лист, стена) — плоскость с холстом. Элементы появляются ровно под кончиком карандаша/мела, в своё время:
//   text   — буква за буквой, внутри буквы кончик идёт слева направо и чуть «прыгает» по высоте, между словами — пауза
//   stroke — черта мелом: от точки к точке
// Кадр — функция времени (рендер кусками): холст перерисовывается только при изменении прогресса.
//   const W = makeWriting(THREE, { w: .24, h: .17, px: 1024, bg: '#efe9da', ink: '#2b2b33', font: '"Ink Free", "Segoe Print", cursive',
//                                  items: [{ type: 'text', text: '3 ALIVE', u: .08, v: .22, size: .14, t0, t1 }, { type: 'stroke', pts: [[.2,.2],[.22,.7]], t0, t1, width: .02 }] });
//   W.mesh — плоскость (локальные оси: x вправо по строке, y вверх по листу, нормаль +z); W.update(t); W.tip(t) → Vector3 в мире или null
export function makeWriting(THREE, { w, h, px = 1024, bg = null, ink = '#222', font = '"Ink Free", "Segoe Print", cursive', chalk = false, items = [] }) {
  const cw = px, ch = Math.round(px * h / w), c = document.createElement('canvas'); c.width = cw; c.height = ch; const g = c.getContext('2d');
  const tex = new THREE.CanvasTexture(c); tex.anisotropy = 8;
  const mat = new THREE.MeshStandardMaterial({ map: tex, transparent: !bg, roughness: .95, depthWrite: !!bg, polygonOffset: true, polygonOffsetFactor: -2 });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
  // раскладка: позиции букв
  const L = items.map(it => {
    if (it.type !== 'text') return { ...it };
    const fp = it.size * ch; g.font = `${Math.round(fp)}px ${it.font || font}`;
    const xs = [], x0 = it.u * cw; let x = x0; for (const chh of it.text) { const wd = g.measureText(chh).width; xs.push([x, wd, chh]); x += wd; }
    // время: пробел — пауза короче буквы, буква — 1
    const wt = [...it.text].map(chh => (chh === ' ' ? .6 : 1)), tot = wt.reduce((a, b) => a + b, 0); let acc = 0; const ts = wt.map(k => { const a = acc; acc += k; return [a / tot, acc / tot]; });
    return { ...it, fp, xs, ts };
  });
  const prog = (it, t) => Math.max(0, Math.min(1, (t - it.t0) / Math.max(1e-3, it.t1 - it.t0)));
  let lastKey = '';
  function draw(t) {
    const key = L.map(it => prog(it, t).toFixed(3)).join(','); if (key === lastKey) return; lastKey = key;
    g.clearRect(0, 0, cw, ch); if (bg) { g.fillStyle = bg; g.fillRect(0, 0, cw, ch); g.strokeStyle = 'rgba(120,140,190,.25)'; g.lineWidth = 2; for (let y = ch * .18; y < ch; y += ch * .17) { g.beginPath(); g.moveTo(0, y); g.lineTo(cw, y); g.stroke(); } }
    g.fillStyle = ink; g.strokeStyle = ink; g.lineCap = 'round'; g.globalAlpha = chalk ? .88 : 1;
    for (const it of L) { const p = prog(it, t); if (p <= 0) continue;
      if (it.type === 'stroke') { const P = it.pts.map(([u, v]) => [u * cw, v * ch]); g.lineWidth = (it.width || .02) * ch;
        const seg = P.length - 1, n = p * seg, k = Math.min(seg - 1, Math.floor(n)), f = n - k; g.beginPath(); g.moveTo(...P[0]); for (let i = 1; i <= k; i++) g.lineTo(...P[i]);
        g.lineTo(P[k][0] + (P[k + 1][0] - P[k][0]) * (p >= 1 ? 1 : f), P[k][1] + (P[k + 1][1] - P[k][1]) * (p >= 1 ? 1 : f)); g.stroke(); continue; }
      g.font = `${Math.round(it.fp)}px ${it.font || font}`; g.textBaseline = 'alphabetic'; const by = it.v * ch;
      it.xs.forEach(([x, wd, chh], i) => { const [a, b] = it.ts[i]; if (p <= a) return; const f = Math.min(1, (p - a) / (b - a));
        g.save(); g.beginPath(); g.rect(x - 2, by - it.fp * 1.2, wd * f + 3, it.fp * 1.6); g.clip(); g.fillText(chh, x, by + Math.sin(i * 2.3) * it.fp * .04); g.restore(); }); }
    if (chalk) { g.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 900; i++) { const x = (Math.sin(i * 12.9898) * 43758.5453 % 1 + 1) % 1, y = (Math.sin(i * 78.233) * 12345.678 % 1 + 1) % 1; g.fillRect(x * cw, y * ch, 3, 2); } g.globalCompositeOperation = 'source-over'; }
    g.globalAlpha = 1; tex.needsUpdate = true;
  }
  function tipUV(t) {   // где сейчас кончик (u, v) или null
    for (const it of L) { const p = prog(it, t); if (p <= 0 || p >= 1) continue;
      if (it.type === 'stroke') { const P = it.pts, seg = P.length - 1, n = p * seg, k = Math.min(seg - 1, Math.floor(n)), f = n - k; return [P[k][0] + (P[k + 1][0] - P[k][0]) * f, P[k][1] + (P[k + 1][1] - P[k][1]) * f]; }
      const i = it.ts.findIndex(([a, b]) => p >= a && p < b); if (i < 0) continue; const [x, wd, chh] = it.xs[i], [a, b] = it.ts[i], f = (p - a) / (b - a);
      const up = chh === ' ' ? .5 : .25 + .45 * Math.abs(Math.sin(f * Math.PI * 2.5 + i));   // кончик ходит по высоте буквы
      return [(x + wd * f) / cw, (it.v * ch - up * it.fp) / ch]; }
    return null; }
  return { mesh, update: draw,
    writing: t => !!tipUV(t),
    tip(t, lift = 0) { const uv = tipUV(t); if (!uv) return null; mesh.updateMatrixWorld(true); return new THREE.Vector3((uv[0] - .5) * w, (.5 - uv[1]) * h, lift).applyMatrix4(mesh.matrixWorld); },
    // кончик для руки: последняя точка письма, если сейчас не пишет (рука не прыгает между элементами)
    tipHold(t, lift = 0) { let best = null; for (const it of L) if (t >= it.t0) best = it; if (!best) return null; const tt = Math.min(t, best.t1 - 1e-3); const uv = (() => { const save = tipUV(tt); return save; })(); if (!uv) return null; mesh.updateMatrixWorld(true); return new THREE.Vector3((uv[0] - .5) * w, (.5 - uv[1]) * h, lift).applyMatrix4(mesh.matrixWorld); } };
}
