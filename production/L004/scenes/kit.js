// kit.js — общее для 3D-сцен L004 (racks, belt): плавные ступени, «рывок»-зум, камера «проезд → стоп → рывок», светящееся табло.
// Время — только из scenes/timing.js (слова плана); здесь секунд событий нет.
import { THREE, clamp, E, NOIR_FONT } from 'engine';
import { camSpline, paint, rbox } from 'engine/sets/noirInteriors.js';

export const PI = Math.PI;
export const sstep = (t, a, d) => { const k = clamp((t - a) / d); return k * k * (3 - 2 * k); };
export const fovZoom = (fov, z) => 2 * Math.atan(Math.tan(fov * PI / 360) / z) * 180 / PI;
// включение лампы/табло: вспышка → провал → разгорается с перехлёстом и садится на 1 (3 кадра «мигания» на 30 к/с)
export const flickOn = (t, t0) => {
  const q = t - t0; if (q < 0) return 0; if (q < .034) return .85; if (q < .067) return .18;
  return .18 + .97 * sstep(q, .067, .09) - .15 * sstep(q, .2, .25);
};

// камера: K — ключи camSpline [[0, [x,y,z, tx,ty,tz, fov]], …, [1, …]]; ход замедляется к tStop (в момент склейки камера уже едет),
// после — стоп; на каждом t из snaps — короткий рывок-наезд зумом (.17 с), после первого — медленный дожим
export function grammar(K, { tStop, snaps = [], zoom = .12, zoom2 = .08, pw = 2.2, creep = .012 }) {
  return t => {
    const u = clamp(t / tStop), e = 1 - Math.pow(1 - u, pw), c = camSpline(K, e, x => x); let z = 1;
    snaps.forEach((s, i) => { if (t > s) z *= 1 + (i ? zoom2 : zoom) * E.outCubic(clamp((t - s) / .17)); });
    if (snaps.length && t > snaps[0] + .17) z *= 1 + creep * (t - snaps[0] - .17);
    return { ...c, fov: fovZoom(c.fov, z) };
  };
}

// светящееся табло: тёмный корпус + тёмное стекло; текст — отдельный аддитивный слой (k = 0 — совсем не виден, без «призрака»).
// set(lines) — [{ text, k (0..1+), size (доля высоты) }]; перерисовка только при смене. rod — подвесы вверх (м).
export function lightBoard(G, pos, { w = 2, h = .5, ry = 0, rx = 0, rod = 0, col = '255,214,140', font = NOIR_FONT.label, weight = 'bold', cw = 1024 } = {}) {
  const ch = Math.round(cw * h / w), c = document.createElement('canvas'); c.width = cw; c.height = ch; const x = c.getContext('2d');
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  const grp = new THREE.Group(); grp.position.copy(pos); grp.rotation.set(rx, ry, 0, 'YXZ'); G.add(grp);
  rbox(grp, w + .1, h + .1, .1, paint(0x151a24, { amp: .08 }), 0, 0, -.06, { r: .025, px: 2.6 });
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: 0x070a10, fog: true })); grp.add(glass);
  const face = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, toneMapped: false }));
  face.position.z = .004; face.renderOrder = 4; grp.add(face);
  if (rod > 0) for (const dx of [-w * .38, w * .38]) rbox(grp, .025, rod, .025, paint(0x111722), dx, h / 2 + .05 + rod / 2, -.06, { r: .005, px: 1.5 });
  let last = null;
  return {
    group: grp,
    // строка: { text, k } или { segs: [{ text, k }, …] } — куски одной строки зажигаются порознь (размер — по всей строке)
    set(lines) {
      const segsOf = l => l.segs || [{ text: l.text, k: l.k }];
      const key = lines.map(l => segsOf(l).map(q => `${q.text}:${(+q.k).toFixed(2)}`).join('+')).join('|'); if (key === last) return; last = key;
      x.fillStyle = '#000'; x.fillRect(0, 0, cw, ch);
      const n = lines.length;
      lines.forEach((l, i) => {
        const segs = segsOf(l), full = segs.map(q => q.text).join(''); if (!full) return;
        let fs = Math.round(ch * (l.size ?? .62 / n)); x.font = `${weight} ${fs}px ${font}`;
        while (x.measureText(full).width > cw * .92 && fs > 20) { fs -= 4; x.font = `${weight} ${fs}px ${font}`; }
        const y = ch * (i + .5) / n + fs * .04; let cx = (cw - x.measureText(full).width) / 2;
        x.textAlign = 'left'; x.textBaseline = 'middle';
        for (const q of segs) {
          const k = clamp(q.k, 0, 1.3), wq = x.measureText(q.text).width;
          if (k > .003) {
            x.shadowColor = `rgba(${col},${Math.min(1, .9 * k).toFixed(3)})`; x.shadowBlur = fs * .28;
            x.fillStyle = `rgba(${col},${Math.min(1, k).toFixed(3)})`; x.fillText(q.text, cx, y);
            x.shadowBlur = 0; x.fillStyle = `rgba(255,255,255,${(Math.min(1, k) * Math.max(0, k - .6)).toFixed(3)})`; x.fillText(q.text, cx, y);   // горячая сердцевина
          }
          cx += wq;
        }
      });
      t.needsUpdate = true;
    },
  };
}
