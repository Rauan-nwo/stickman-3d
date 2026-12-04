// E002 — декорация башни CALDER TOWER: этаж офиса (один план на 80/70/65), лестничная клетка (3 этажа, номера меняются),
// выгоревший 60-й за дверью лестницы, улица. Только код: three.js + канвас-текстуры. Стиль и утилиты — как в E001/set_store.js.
// Зоны разнесены по x: этаж — у нуля, лестница — x = 60…62.6, улица — x = −120. Метры, y вверх.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export function buildTower(scene, renderer) {
  // ---------- rng, утилиты ----------
  let seed = 1; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const rs = s => { seed = s; };
  const INK = 0x1e1519;
  const grad = (() => { const t = new THREE.DataTexture(new Uint8Array([120, 255]), 2, 1, THREE.RedFormat); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t; })();
  const cTex = (w, h, fn, rep) => { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); } return t; };
  const glow = cTex(64, 64, (c) => { const r = c.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.4, 'rgba(255,255,255,.35)'); r.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = r; c.fillRect(0, 0, 64, 64); });
  // крашеная штукатурка по умолчанию: крупные мягкие пятна тона + еле заметная фактура валика, без зернистого шума
  const paper = cTex(1024, 1024, (g, W2) => { g.fillStyle = '#fff'; g.fillRect(0, 0, W2, W2); rs(5);
    for (let i = 0; i < 60; i++) { const x = rnd() * W2, y = rnd() * W2, r = 80 + rnd() * 220, gr = g.createRadialGradient(x, y, 0, x, y, r); const v = rnd() > .5 ? '0,0,0' : '255,255,255'; gr.addColorStop(0, `rgba(${v},.035)`); gr.addColorStop(1, `rgba(${v},0)`); g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r); }
    for (let i = 0; i < 14000; i++) { g.fillStyle = `rgba(${rnd() > .5 ? '0,0,0' : '255,255,255'},${.015 + rnd() * .025})`; const x = rnd() * W2, y = rnd() * W2; g.fillRect(x, y, 2 + rnd() * 3, 1 + rnd() * 2); } }, [1, 1]);
  const matCache = new Map();
  const M = (c, map, extra) => { const k = c + '|' + (map ? map.uuid : '') + (extra ? JSON.stringify(extra) : ''); if (!matCache.has(k)) matCache.set(k, new THREE.MeshToonMaterial({ color: new THREE.Color(c), gradientMap: grad, map: map || paper, ...(extra || {}) })); return matCache.get(k); };
  const inkLine = new THREE.LineBasicMaterial({ color: INK, fog: true });

  // текст на плашке: размер шрифта подбирается measureText так, чтобы строка влезла с полями
  const FIT_LOG = [];
  function label(wm, hm, lines, bg, opts = {}) {
    const ppm = opts.ppm || 200, W = Math.round(wm * ppm), H = Math.round(hm * ppm);
    return cTex(W, H, (g) => {
      if (bg) { g.fillStyle = bg; g.fillRect(0, 0, W, H); } else g.clearRect(0, 0, W, H);
      if (opts.border) { g.strokeStyle = opts.border; g.lineWidth = Math.max(3, H * .04); g.strokeRect(g.lineWidth, g.lineWidth, W - 2 * g.lineWidth, H - 2 * g.lineWidth); }
      g.textAlign = 'center'; g.textBaseline = 'middle';
      for (const L of lines) {
        let px = L.size * H; const maxW = W * (L.maxW || .86);
        const font = s => `${L.weight || 'bold'} ${s}px ${L.font || '"Segoe UI", Arial, sans-serif'}`;
        g.font = font(px); while (g.measureText(L.t).width > maxW && px > 6) { px *= .95; g.font = font(px); }
        const m = g.measureText(L.t); FIT_LOG.push({ t: L.t, w: m.width, max: maxW, ok: m.width <= maxW && px <= H });
        g.fillStyle = L.color; g.fillText(L.t, W * (L.x ?? .5), H * L.y);
      }
      if (opts.after) opts.after(g, W, H);
    });
  }

  // ---------- статическая сборка: геометрии сливаются по материалу ----------
  const buckets = new Map(), inkPos = [];
  const tmpM = new THREE.Matrix4(), tmpQ = new THREE.Quaternion(), tmpE = new THREE.Euler(), tmpS = new THREE.Vector3(1, 1, 1), tmpP = new THREE.Vector3();
  function addStatic(geo, mat, x, y, z, rx = 0, ry = 0, rz = 0, ink = true, inkAngle = 25) {
    tmpM.compose(tmpP.set(x, y, z), tmpQ.setFromEuler(tmpE.set(rx, ry, rz)), tmpS);
    const g = geo.clone().applyMatrix4(tmpM); if (!g.index) g.setIndex([...Array(g.attributes.position.count).keys()]);
    for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k);
    if (!buckets.has(mat)) buckets.set(mat, []); buckets.get(mat).push(g);
    if (ink) { const e = new THREE.EdgesGeometry(geo, inkAngle).applyMatrix4(tmpM); inkPos.push(e.attributes.position.array); }
  }
  const B = (w, h, d, c, x, y, z, ry = 0, ink = true) => addStatic(new THREE.BoxGeometry(w, h, d), typeof c === 'string' ? M(c) : c, x, y, z, 0, ry, 0, ink);
  const CY = (r, h, c, x, y, z, seg = 14, ink = true, r2) => addStatic(new THREE.CylinderGeometry(r2 ?? r, r, h, seg), typeof c === 'string' ? M(c) : c, x, y, z, 0, 0, 0, ink, 40);
  // в группу (для подвижных частей)
  function box(w, h, d, mat, x, y, z, parent, ink = true) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), typeof mat === 'string' ? M(mat) : mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; parent.add(m);
    if (ink) m.add(new THREE.LineSegments(new THREE.EdgesGeometry(m.geometry), inkLine)); return m;
  }
  function plane(w, h, mat, x, y, z, rx = 0, ry = 0, parent = scene) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); m.position.set(x, y, z); m.rotation.set(rx, ry, 0); m.receiveShadow = true; parent.add(m); return m; }
  const obstacles = []; const OB = (name, x0, z0, x1, z1) => obstacles.push({ name, min: [Math.min(x0, x1), Math.min(z0, z1)], max: [Math.max(x0, x1), Math.max(z0, z1)] });
  const add = o => (scene.add(o), o);
  const clamp01 = v => Math.max(0, Math.min(1, v)), sstep = (a, b, v) => { const t = clamp01((v - a) / (b - a)); return t * t * (3 - 2 * t); };
  // цилиндр в группу (ось y), с контуром
  function cyl(r, h, mat, x, y, z, parent, seg = 12, rTop) { const m = new THREE.Mesh(new THREE.CylinderGeometry(rTop ?? r, r, h, seg), typeof mat === 'string' ? M(mat) : mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; parent.add(m); m.add(new THREE.LineSegments(new THREE.EdgesGeometry(m.geometry, 40), inkLine)); return m; }
  function dynCanvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return { c, g: c.getContext('2d'), t }; }
  const H = 3.0, SX = 60, FH = 3.6, STX = -120;                    // высота потолка, x лестницы, высота этажа, x улицы
  const basicM = (c, map, o = {}) => new THREE.MeshBasicMaterial({ color: new THREE.Color(c), map: map || null, ...o });
  const dynPlate = (wm, hm, cw, ch, x, y, z, ry = 0, parent = scene) => { const d = dynCanvas(cw, ch); const m = new THREE.Mesh(new THREE.PlaneGeometry(wm, hm), new THREE.MeshBasicMaterial({ map: d.t, toneMapped: false })); m.position.set(x, y, z); m.rotation.y = ry; parent.add(m); return { ...d, m }; };
  const fitText = (g, text, x, y, maxW, px, color, weight = 'bold') => { const font = s => `${weight} ${s}px "Segoe UI", Arial, sans-serif`; g.font = font(px); while (g.measureText(text).width > maxW && px > 6) { px *= .95; g.font = font(px); }
    FIT_LOG.push({ t: text, w: g.measureText(text).width, max: maxW, ok: g.measureText(text).width <= maxW }); g.fillStyle = color; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, x, y); };

  // =====================================================================================================================
  // ЭТАЖ: x −18…18, z −12 (стекло, север) … 6. Открытый офис z −12…−3, коридор z −3…−1, ядро z −1…5.
  // =====================================================================================================================
  // ковровая плитка 50×50 см: плитки повёрнуты через одну (ворс ложится по-разному), лёгкий разнобой тона и протоптанная дорожка
  const carpet = cTex(1024, 1024, (g, W2) => { rs(11); const n = 4, c = W2 / n;
    for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) { const v = (rnd() - .5) * 10, rot = (a + b) % 2; g.fillStyle = `rgb(${70 + v},${80 + v},${104 + v})`; g.fillRect(a * c, b * c, c, c);
      for (let q = 0; q < 2600; q++) { const x = a * c + rnd() * c, y = b * c + rnd() * c, l = 2 + rnd() * 4; g.strokeStyle = `rgba(${rnd() > .5 ? '200,210,235' : '20,24,36'},${.06 + rnd() * .08})`; g.lineWidth = 1; g.beginPath(); g.moveTo(x, y); rot ? g.lineTo(x + l, y) : g.lineTo(x, y + l); g.stroke(); }
      g.strokeStyle = 'rgba(15,18,28,.35)'; g.lineWidth = 1.5; g.strokeRect(a * c + .5, b * c + .5, c - 1, c - 1); } }, [36, 18]);
  B(36, .1, 18, M('#ffffff', carpet), 0, -.05, -3, 0, false);
  // потолок «Армстронг» 60×60: пористая плита, металлическая решётка T-профиля
  const ceilT = cTex(1024, 1024, (g, W2) => { g.fillStyle = '#d9dce1'; g.fillRect(0, 0, W2, W2); rs(12); for (let q = 0; q < 36000; q++) { g.fillStyle = `rgba(${rnd() > .5 ? '90,95,110' : '255,255,255'},${rnd() * .18})`; g.fillRect(rnd() * W2, rnd() * W2, 1 + rnd() * 2, 1 + rnd() * 2); }
    for (let q = 0; q < 160; q++) { g.strokeStyle = 'rgba(80,85,100,.18)'; g.lineWidth = 1; const x = rnd() * W2, y = rnd() * W2; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (rnd() - .5) * 14, y + (rnd() - .5) * 14); g.stroke(); }
    g.fillStyle = '#eef0f3'; g.fillRect(0, 0, W2, 12); g.fillRect(0, 0, 12, W2); g.fillStyle = 'rgba(60,66,80,.35)'; g.fillRect(0, 12, W2, 3); g.fillRect(12, 0, 3, W2); }, [60, 30]);
  B(36, .1, 18, M('#ffffff', ceilT), 0, H + .05, -3, 0, false);
  const WALL = '#cfd3da', WALL2 = '#aab2c2', DOORC = '#6f7d96', STEEL = '#aeb6c2';
  const wallX = (x0, x1, z, h = H, y0 = 0, c = WALL) => { B(Math.abs(x1 - x0), h, .16, c, (x0 + x1) / 2, y0 + h / 2, z); if (y0 === 0 && h > 2) B(Math.abs(x1 - x0), .1, .2, '#3a3f4a', (x0 + x1) / 2, .05, z, 0, false); if (y0 === 0 && h > 2) OB('wall', x0, z - .1, x1, z + .1); };
  const wallZ = (z0, z1, x, h = H, y0 = 0, c = WALL) => { B(.16, h, Math.abs(z1 - z0), c, x, y0 + h / 2, (z0 + z1) / 2); if (y0 === 0 && h > 2) B(.2, .1, Math.abs(z1 - z0), '#3a3f4a', x, .05, (z0 + z1) / 2, 0, false); if (y0 === 0 && h > 2) OB('wall', x - .1, z0, x + .1, z1); };
  // наружные стены
  wallZ(-12, 6, 18); wallZ(-12, -2.6, -18); wallZ(-1.4, 6, -18); wallZ(-2.6, -1.4, -18, H - 2.1, 2.1);                 // запад: проём двери лестницы B (z −2.6…−1.4)
  wallX(-18, 18, 6);
  // южная стена коридора (z = −1): архив x −7.6…−6.4, холл лифтов x −2…4, лестница A x 6…7.2
  wallX(-18, -7.6, -1); wallX(-6.4, -2, -1); wallX(4, 6, -1); wallX(7.2, 18, -1);
  wallX(-7.6, -6.4, -1, H - 2.1, 2.1); wallX(6, 7.2, -1, H - 2.1, 2.1); wallX(-2, 4, -1, H - 2.5, 2.5);
  // холл лифтов
  wallZ(-1, 5, -2, H, 0, WALL2); wallZ(-1, 5, 4, H, 0, WALL2); wallX(-2, 4, 5, H, 0, WALL2);
  const elevDisp = [];
  for (const [x, ry] of [[-1.9, Math.PI / 2], [3.9, -Math.PI / 2]]) for (const z of [.9, 3.3]) {
    B(.06, 2.15, 1.3, '#8f97a4', x, 1.075, z); B(.08, 2.1, .56, STEEL, x + (x < 0 ? .02 : -.02), 1.05, z - .29); B(.08, 2.1, .56, STEEL, x + (x < 0 ? .02 : -.02), 1.05, z + .29);
    elevDisp.push(dynPlate(.9, .2, 360, 80, x + (x < 0 ? .06 : -.06), 2.36, z, ry)); }
  for (const x of [-1.9, 3.9]) { B(.05, .3, .14, '#3a4150', x + (x < 0 ? .04 : -.04), 1.15, 2.1); const b = new THREE.Mesh(new THREE.CircleGeometry(.035, 12), basicM('#ffb347')); b.position.set(x + (x < 0 ? .075 : -.075), 1.2, 2.1); b.rotation.y = x < 0 ? Math.PI / 2 : -Math.PI / 2; add(b); }
  // архив
  wallZ(-1, 5, -10); wallZ(-1, 5, -4); wallX(-10, -4, 5);
  // комната отдыха на 65-м (за дверью «BREAK ROOM», x −10…−4, z −1…5): стол со стульями, холодильник, стойка с микроволновкой и тостером, автомат с едой.
  // Миа сидит под столом. На 80-м и 70-м эта же комната — тоже комната отдыха (планировка этажей одна).
  // стул: гнутая металлическая рама — четыре ножки, царги под сиденьем, две стойки спинки; пластиковое сиденье и спинка
  const CHAIR = (x, z, ry, col = '#c9473b', frame = '#3a4150') => { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; add(g);
    for (const [lx, lz] of [[-.18, -.18], [.18, -.18], [-.18, .18], [.18, .18]]) box(.025, .45, .025, frame, lx, .225, lz, g, false);
    box(.38, .02, .02, frame, 0, .42, -.18, g, false); box(.38, .02, .02, frame, 0, .42, .18, g, false);
    box(.42, .04, .42, col, 0, .465, 0, g); for (const sx of [-.17, .17]) box(.025, .42, .025, frame, sx, .67, .19, g, false);
    const bk = box(.42, .26, .03, col, 0, .78, .2, g); bk.rotation.x = -.1; return g; };
  const BR = new THREE.Group(); add(BR);
  B(1.6, .06, .9, '#d9d2c4', -7, .74, 2.3); for (const [x, z] of [[-7.7, 1.95], [-6.3, 1.95], [-7.7, 2.65], [-6.3, 2.65]]) B(.05, .72, .05, '#5d6675', x, .36, z); OB('break table', -7.85, 1.8, -6.15, 2.8); obstacles[obstacles.length - 1].seat = true;
  for (const [x, z, r] of [[-8.7, 1.5, Math.PI * .8], [-6.5, 3.2, 0], [-8.2, 2.4, -Math.PI / 2]]) CHAIR(x, z, r);
  B(.7, 1.8, .66, '#e8ebef', -9.55, .9, 4.4); B(.04, .6, .04, '#9aa3b2', -9.17, 1.2, 4.1); OB('fridge', -9.9, 4.05, -9.2, 4.75);
  B(2.4, .9, .6, '#7a5a3e', -6.4, .45, 4.65); B(2.4, .05, .64, '#d9d2c4', -6.4, .92, 4.65); OB('counter', -7.6, 4.35, -5.2, 4.95);
  B(.5, .3, .36, '#3a4150', -5.8, 1.1, 4.62); B(.3, .2, .02, '#1b2030', -5.85, 1.1, 4.43);                                   // микроволновка
  B(.3, .2, .2, '#c0c6d0', -6.9, 1.05, 4.6); B(.02, .05, .12, '#2a2f3d', -6.9, 1.17, 4.6);                                    // тостер (тот самый, «smells like a toaster»)
  B(.9, 1.9, .7, '#2f6f73', -4.55, .95, .2); B(.6, 1.2, .02, '#9fc0e8', -4.55, 1.15, -.16); OB('vending', -5.0, -.15, -4.1, .55);
  { const poster = new THREE.Mesh(new THREE.PlaneGeometry(.9, .6), basicM('#ffffff', label(.9, .6, [{ t: 'IN CASE OF FIRE', size: .2, y: .22, color: '#fff' }, { t: 'CALL EXT 8012', size: .2, y: .55, color: '#231a20' }, { t: '— THEO, FLOOR WARDEN', size: .11, y: .82, color: '#6f7d96', weight: '600' }], '#f7f4ea', { ppm: 400, after: (g, W2, H2) => { g.fillStyle = '#c8322e'; g.fillRect(0, 0, W2, H2 * .36); g.font = `bold ${H2 * .2}px "Segoe UI"`; g.fillStyle = '#fff'; g.textAlign = 'center'; g.fillText('IN CASE OF FIRE', W2 / 2, H2 * .24); } }))); poster.position.set(-9.91, 1.55, 1.6); poster.rotation.y = Math.PI / 2; BR.add(poster); }
  const fallen = new THREE.Group(); add(fallen); { const s = box(1.4, 2.0, .45, '#8b93a3', -7, 1.0, -.45, fallen); s.rotation.x = -.42; for (let i = 0; i < 5; i++) box(.42, .3, .5, ['#c9a36a', '#b98a55', '#d8b98a'][i % 3], -7.6 + i * .32, .16, .2 + (i % 2) * .5, fallen).rotation.y = i * .7; }
  // переговорка в северо-восточном углу: x 12…18, z −12…−6; дверь в западной стене z −8.6…−7.4
  wallZ(-12, -8.6, 12); wallZ(-7.4, -6, 12); wallZ(-8.6, -7.4, 12, H - 2.1, 2.1); wallX(12, 18, -6);
  B(2.6, .08, 1.3, '#7a5a3e', 15, .74, -9.2); B(.2, .72, .2, '#3a4150', 15, .36, -9.2); OB('meeting table', 13.7, -9.85, 16.3, -8.55);
  for (const [x, z] of [[14.2, -10.2], [15.8, -10.2], [14.2, -8.2], [15.8, -8.2]]) CHAIR(x, z, z < -9 ? Math.PI : 0, '#2f3a52', '#8f97a4');
  B(.36, 1.0, .36, '#e3e7ee', 17.3, .5, -6.5); OB('water cooler', 17.05, -6.75, 17.55, -6.25);
  const coolerBottle = new THREE.Mesh(new THREE.CylinderGeometry(.15, .15, .42, 14), new THREE.MeshToonMaterial({ color: 0x8fc4ee, gradientMap: grad, transparent: true, opacity: .75 })); coolerBottle.position.set(17.3, 1.22, -6.5); add(coolerBottle);
  // кулер: кран, струя и мокрая тряпка (Сэм мочит ткань — правило 6)
  B(.05, .05, .07, '#3a6fb0', 17.1, .93, -6.5); B(.12, .02, .16, '#9aa3b2', 17.06, .62, -6.5);
  const coolerStream = new THREE.Mesh(new THREE.CylinderGeometry(.008, .008, .16, 6), new THREE.MeshBasicMaterial({ color: 0xbfe3ff, transparent: true, opacity: .8 })); coolerStream.position.set(17.08, .83, -6.5); coolerStream.visible = false; add(coolerStream);
  const cloth = new THREE.Mesh(new THREE.BoxGeometry(.18, .05, .14), new THREE.MeshToonMaterial({ color: 0xe8e4da, gradientMap: grad })); cloth.position.set(17.06, .74, -6.5); cloth.rotation.z = .15; cloth.visible = false; add(cloth);
  B(.5, .04, .5, '#9aa3b2', 17.2, H - .01, -8.3); B(.46, .08, .46, '#2f3a52', 17.2, .46, -8.3);   // вент-решётка и стул под ней                                                                      // вент-решётка в переговорке
  // открытый офис: столы
  // заставки мониторов: почта, таблица, график, экран блокировки — у каждого стола своя
  const SCR = [0, 1, 2, 3, 4, 5].map(v => cTex(232, 136, (g, W2, H2) => { rs(400 + v); const bg = ['#1e2c4a', '#f2f4f7', '#0f1a2e', '#2a3d5c', '#eef1f5', '#123'][v]; g.fillStyle = bg; g.fillRect(0, 0, W2, H2);
    if (v === 1 || v === 4) { g.fillStyle = '#3a6fb0'; g.fillRect(0, 0, W2, 12); for (let r = 0; r < 9; r++) { g.fillStyle = r % 2 ? '#e3e7ee' : '#fff'; g.fillRect(4, 16 + r * 13, W2 - 8, 12); g.fillStyle = '#8a93a3'; g.fillRect(8, 20 + r * 13, 30 + rnd() * 60, 4); g.fillRect(110, 20 + r * 13, 20 + rnd() * 40, 4); } }
    else if (v === 2) { g.strokeStyle = '#4fd1a5'; g.lineWidth = 2; g.beginPath(); for (let x = 0; x < W2; x += 8) g.lineTo(x, 90 - Math.sin(x * .05) * 20 - rnd() * 18); g.stroke(); g.fillStyle = '#4a7fd6'; for (let q = 0; q < 8; q++) g.fillRect(14 + q * 26, 130 - (h => h)(10 + rnd() * 30), 14, 40); }
    else { const gr = g.createLinearGradient(0, 0, W2, H2); gr.addColorStop(0, ['#2a4a7a', '', '', '#4a6a9a', '', '#1d3557'][v] || '#2a4a7a'); gr.addColorStop(1, '#0b1222'); g.fillStyle = gr; g.fillRect(0, 0, W2, H2); g.fillStyle = 'rgba(255,255,255,.85)'; g.font = 'bold 30px Segoe UI'; g.textAlign = 'center'; g.fillText(v === 0 ? '19:02' : 'CALDER & WREN', W2 / 2, H2 / 2 + 10); } }));
  const desks = new THREE.Group(), racks = new THREE.Group(); add(desks); add(racks);
  const deskOb = [];
  for (let ix = 0; ix < 7; ix++) for (const z of [-9.6, -5.6]) { const x = -15 + ix * 3.6; if (x > 9.5) continue;
    // стол: столешница с кромкой, металлическая рама-«П», перегородка из ткани, монитор на ножке с заставкой, клавиатура, мышь, кресло на пяти лучах
    box(1.7, .03, .8, '#e4ddd0', x, .755, z, desks); box(1.7, .02, .8, '#9a8f80', x, .73, z, desks, false);
    for (const sx of [-.8, .8]) { box(.05, .7, .05, '#5d6675', x + sx, .36, z - .32, desks, false); box(.05, .7, .05, '#5d6675', x + sx, .36, z + .32, desks, false); box(.05, .04, .7, '#5d6675', x + sx, .03, z, desks, false); }
    box(1.6, .3, .02, '#6b7486', x, .58, z - .38, desks, false);
    box(1.74, .48, .04, '#56627a', x, 1.0, z - .42, desks); box(1.76, .03, .06, '#3a4150', x, 1.25, z - .42, desks, false);
    box(.62, .38, .025, '#15181f', x, 1.12, z - .2, desks); box(.04, .16, .04, '#2a2f3d', x, .86, z - .23, desks, false); box(.22, .012, .16, '#2a2f3d', x, .776, z - .22, desks, false);
    const sc = new THREE.Mesh(new THREE.PlaneGeometry(.58, .34), new THREE.MeshBasicMaterial({ map: SCR[(ix * 2 + (z > -7 ? 1 : 0)) % SCR.length], toneMapped: false })); sc.position.set(x, 1.12, z - .186); desks.add(sc);
    box(.44, .015, .14, '#2a2f3d', x, .777, z + .12, desks, false); box(.06, .02, .09, '#2a2f3d', x + .34, .778, z + .14, desks, false);
    { const ch = new THREE.Group(); ch.position.set(x + (rnd() - .5) * .3, 0, z + .78 + rnd() * .15); ch.rotation.y = (rnd() - .5) * .9; desks.add(ch);
      box(.5, .08, .48, '#1f2633', 0, .48, 0, ch); box(.48, .55, .06, '#1f2633', 0, .82, .24, ch).rotation.x = -.12; box(.06, .2, .06, '#9aa3b2', 0, .34, 0, ch, false);
      for (let q = 0; q < 5; q++) { const a = q * 1.2566, l = box(.04, .03, .3, '#3a4150', Math.sin(a) * .15, .06, Math.cos(a) * .15, ch, false); l.rotation.y = a; box(.05, .05, .05, '#15181f', Math.sin(a) * .3, .03, Math.cos(a) * .3, ch, false); }
      for (const sx of [-.27, .27]) box(.04, .04, .3, '#2a2f3d', sx, .66, -.02, ch, false); }
    deskOb.push({ name: 'desk', min: [x - .9, z - .45], max: [x + .9, z + .45], desk: true }); }
  obstacles.push(...deskOb);
  for (let ix = 0; ix < 6; ix++) for (const z of [-9.6, -5.8]) { const x = -15 + ix * 4.2; if (x > 9.5) continue; box(1.8, 2.1, .6, '#8b93a3', x, 1.05, z, racks); for (let k = 0; k < 6; k++) box(.5, .32, .5, ['#c9a36a', '#b98a55', '#d8b98a'][k % 3], x - .55 + (k % 3) * .55, .5 + Math.floor(k / 3) * .9, z, racks, false); }
  // мелочи на каждом столе: стаканчик с ручками, фото в рамке, стикеры на мониторе, стопка бумаг, кружка с ручкой, иногда лампа
  rs(707); for (const o of deskOb) { const x = (o.min[0] + o.max[0]) / 2, z = (o.min[1] + o.max[1]) / 2; if (Math.abs(x + 4.2) < .1) continue;
    if (rnd() > .3) { cyl(.035, .1, '#2a2f3d', x - .7, .82, z - .25, desks, 10); for (let q = 0; q < 3; q++) box(.008, .14, .008, ['#c9473b', '#3f6fb0', '#2a2f3d'][q], x - .7 + (q - 1) * .015, .88, z - .25, desks, false); }
    if (rnd() > .5) { const f = box(.14, .18, .015, '#1a1a1e', x + .62, .86, z - .28, desks, false); f.rotation.x = -.25; f.rotation.y = -.4; }
    if (rnd() > .4) for (let q = 0; q < 1 + rnd() * 3; q++) box(.06, .06, .003, ['#f5e46a', '#ff9fb0', '#9fe0a8'][q % 3], x - .28 + q * .08, 1.33 - (q % 2) * .02, z - .19, desks, false);
    if (rnd() > .75) { box(.12, .02, .12, '#2a2f3d', x + .7, .77, z - .2, desks, false); const arm = box(.02, .4, .02, '#2a2f3d', x + .7, .97, z - .2, desks, false); arm.rotation.z = .3; box(.16, .06, .1, '#2a2f3d', x + .64, 1.16, z - .2, desks, false); } }
  rs(101); for (const o of deskOb) { const x = (o.min[0] + o.max[0]) / 2, z = (o.min[1] + o.max[1]) / 2; box(.44, .02, .15, '#2a2f3d', x, .775, z + .12, desks, false); if (rnd() > .4) box(.22, .02 + rnd() * .05, .3, '#f1eee6', x - .55, .78, z + .05, desks, false).rotation.y = rnd() * .5; if (rnd() > .6) box(.1, .16, .1, ['#c9473b', '#3f6fb0', '#d9b24a'][Math.floor(rnd() * 3)], x + .6, .84, z - .1, desks, false); }
  const PLANT = (x, z, sc = 1) => { CY(.2 * sc, .42 * sc, '#3a3f4a', x, .21 * sc, z, 16, true, .24 * sc); CY(.22 * sc, .02, '#3b2a20', x, .42 * sc, z, 16, false); rs(Math.round(x * 7 + z * 13) & 1023 || 3);
    for (let i = 0; i < 16; i++) { const a = i * 2.4 + rnd(), len = (.5 + rnd() * .5) * sc, tilt = .25 + rnd() * .55, cx = x + Math.cos(a) * Math.sin(tilt) * len * .5, cz = z + Math.sin(a) * Math.sin(tilt) * len * .5;
      addStatic(new THREE.ConeGeometry(.07 * sc, len, 4), M(['#3f8a5a', '#2f7048', '#5aa06a', '#2a5f3e'][i % 4]), cx, .42 * sc + Math.cos(tilt) * len * .5, cz, Math.sin(a) * tilt, 0, -Math.cos(a) * tilt, false); }
    OB('plant', x - .25, z - .25, x + .25, z + .25); };
  for (const [x, z] of [[-17.3, -11.3], [11.4, -11.3], [-17.3, -3.6], [3.4, -3.4], [8.6, -3.4], [17.3, -11.3], [-11.2, -11.3]]) PLANT(x, z);
  for (let x = -12; x <= 12; x += 12) { B(.5, H, .5, '#bfc5cf', x, H / 2, -3.3); OB('column', x - .3, -3.6, x + .3, -3.0); }
  { const lg = new THREE.Mesh(new THREE.PlaneGeometry(2.6, .56), basicM('#ffffff', label(2.6, .56, [{ t: 'CALDER & WREN', size: .52, y: .42, color: '#2a3142' }, { t: 'FLOOR SERVICES', size: .2, y: .82, color: '#6f7d96', weight: '600' }], '#e9ecf1', { ppm: 180 }))); lg.position.set(1, 1.9, 4.91); lg.rotation.y = Math.PI; add(lg); }
  B(1.0, .9, .6, '#d9dce2', -13.5, .45, -3.5); B(.8, .12, .5, '#3a4150', -13.5, .96, -3.5); OB('printer', -14.05, -3.85, -12.95, -3.15);
  { const wb = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 1.1), basicM('#ffffff', cTex(440, 220, (g) => { g.fillStyle = '#f7f7f4'; g.fillRect(0, 0, 440, 220); g.strokeStyle = '#8f97a4'; g.lineWidth = 8; g.strokeRect(4, 4, 432, 212); g.strokeStyle = '#3f6fb0'; g.lineWidth = 4; g.beginPath(); g.moveTo(40, 160); g.lineTo(120, 110); g.lineTo(200, 130); g.lineTo(290, 60); g.lineTo(390, 80); g.stroke(); g.fillStyle = '#c9473b'; g.fillRect(40, 30, 120, 10); g.fillRect(40, 52, 80, 10); }))); wb.position.set(15, 1.5, -6.1); wb.rotation.y = Math.PI; add(wb); }
  // рабочее место Тео (стол у окна, x = −4.2): проводной телефон с номером 8012, стопка ламинированных карточек, жилет в ящике
  const landline = new THREE.Group(); add(landline); box(.26, .08, .22, '#2a2f3d', 0, .04, 0, landline); const handset = box(.26, .06, .07, '#2a2f3d', 0, .11, -.05, landline); box(.1, .02, .08, '#9aa3b2', .06, .085, .06, landline, false); landline.position.set(-3.55, .765, -9.5);
  const cardM = M('#f7f4ea'), cardRed = M('#c8322e'); const cards = new THREE.Group(); add(cards);
  for (let i = 0; i < 6; i++) { box(.18, .006, .12, cardM, 0, i * .007, 0, cards, i === 5); } box(.18, .007, .04, cardRed, 0, .045, -.04, cards, false); cards.position.set(-4.75, .77, -9.42); cards.rotation.y = .2;
  for (const o of deskOb) { const x = (o.min[0] + o.max[0]) / 2, z = (o.min[1] + o.max[1]) / 2; if (Math.abs(x + 4.2) < .1) continue; box(.18, .006, .12, cardM, x + .45, .772, z + .18, desks, false); box(.18, .007, .04, cardRed, x + .45, .776, z + .14, desks, false); }
  const vest = new THREE.Group(); add(vest); box(.42, .1, .3, '#f07f1e', 0, 0, 0, vest); box(.42, .02, .06, '#f6eaa0', 0, .05, 0, vest, false); vest.position.set(-4.2, .54, -8.86);
  const dumplings = new THREE.Group(); add(dumplings); box(.2, .07, .14, '#f4f1ea', 0, .035, 0, dumplings); box(.21, .015, .15, '#8fc3ff', 0, .075, 0, dumplings, false); dumplings.position.set(-4.9, .77, -9.72);
  const mug = new THREE.Group(); add(mug); cyl(.045, .1, '#c9473b', 0, .05, 0, mug, 12); mug.position.set(-.35, .765, -9.5);
  // стекло фасада (север) и переплёты
  const glassM = new THREE.MeshPhongMaterial({ color: 0x9fc0e8, transparent: true, opacity: .16, shininess: 90, specular: 0x8899bb, side: THREE.DoubleSide, depthWrite: false });
  plane(36, H, glassM, 0, H / 2, -12); for (let x = -18; x <= 18; x += 3) B(.09, H, .09, '#2a3142', x, H / 2, -12); B(36, .09, .09, '#2a3142', 0, .045, -12); B(36, .12, .09, '#2a3142', 0, H - .06, -12);
  plane(6, H, glassM, 18 - .09, H / 2, -9, 0, -Math.PI / 2);
  OB('north glass', -18, -12.1, 18, -11.9);
  { const blT = cTex(256, 256, (g, W2) => { g.fillStyle = '#d8d4ca'; g.fillRect(0, 0, W2, W2); for (let y = 0; y < W2; y += 4) { g.fillStyle = 'rgba(0,0,0,.06)'; g.fillRect(0, y, W2, 1); } }, [1, 1]);
    const blM = new THREE.MeshToonMaterial({ color: 0xffffff, map: blT, gradientMap: grad, transparent: true, opacity: .88, side: THREE.DoubleSide }); rs(808);
    for (let x = -16.5; x <= 16.5; x += 3) { if (rnd() < .45) continue; const d = .3 + rnd() * .9; const m = new THREE.Mesh(new THREE.PlaneGeometry(2.86, d), blM); m.position.set(x, H - .12 - d / 2, -11.9); add(m); box(2.9, .1, .1, '#c9c5bb', x, H - .1, -11.88, scene, false); box(2.86, .03, .02, '#8f97a4', x, H - .12 - d, -11.89, scene, false); } }
  // двери: лестница A (в южной стене коридора), лестница B (запад), архив, переговорка — подвижные
  const mkDoor = (w, col, hx, hz, ry, glassInsert) => { const piv = new THREE.Group(); piv.position.set(hx, 0, hz); piv.rotation.y = ry; add(piv); const d = box(w, 2.08, .06, col, w / 2, 1.04, 0, piv);
    box(.04, .16, .1, '#d8dbe2', w - .12, 1.05, .06, piv, false); box(.04, .16, .1, '#d8dbe2', w - .12, 1.05, -.06, piv, false);
    if (glassInsert) { const g = new THREE.Mesh(new THREE.PlaneGeometry(.36, .9), new THREE.MeshBasicMaterial({ color: 0x9fb8d8, transparent: true, opacity: .35, side: THREE.DoubleSide })); g.position.set(w / 2, 1.45, .035); piv.add(g); const g2 = g.clone(); g2.position.z = -.035; piv.add(g2); }
    return { piv, base: ry, set(k, dir = 1) { piv.rotation.y = ry + dir * k * 1.5; } }; };
  const doorA = mkDoor(1.2, DOORC, 6, -1, 0), doorB = mkDoor(1.2, DOORC, -18, -1.4, Math.PI / 2), doorArch = mkDoor(1.2, '#8a7a66', -7.6, -1, 0), doorRoom = mkDoor(1.2, '#8a7a66', 12, -7.4, Math.PI / 2, true);
  const plateA = dynPlate(.7, .34, 280, 136, 6.6, 2.32, -1.09, Math.PI), plateB = dynPlate(.7, .34, 280, 136, -17.91, 2.32, -2, Math.PI / 2), plateRoom = dynPlate(.34, .2, 204, 120, 11.91, 1.6, -7.05, -Math.PI / 2);
  const plateArch = new THREE.Mesh(new THREE.PlaneGeometry(.7, .2), basicM('#ffffff', label(.7, .2, [{ t: 'BREAK ROOM', size: .5, y: .52, color: '#f4efe4' }], '#3a4150', { ppm: 400 }))); plateArch.position.set(-7, 2.3, -1.09); plateArch.rotation.y = Math.PI; add(plateArch);
  // за дверями лестниц — тёмный тамбур (сама лестница стоит отдельно)
  B(1.6, H, 1.6, '#3b3f48', 6.6, H / 2, -.1 + .95, 0, false); B(1.6, H, 1.6, '#3b3f48', -18.9, H / 2, -2, 0, false);
  // план эвакуации у лестницы A
  const planT = cTex(640, 440, (g, W2, H2) => { g.fillStyle = '#f4f1e6'; g.fillRect(0, 0, W2, H2); g.strokeStyle = '#3a4150'; g.lineWidth = 8; g.strokeRect(4, 4, W2 - 8, H2 - 8); g.fillStyle = '#b7312c'; g.fillRect(0, 0, W2, 70);
    fitText(g, 'EVACUATION PLAN', W2 / 2, 36, W2 * .8, 40, '#fff'); g.strokeStyle = '#3a4150'; g.lineWidth = 5; g.strokeRect(60, 110, 520, 250); g.strokeRect(60, 250, 520, 30);
    g.fillStyle = '#2f8f4a'; g.fillRect(400, 285, 60, 60); g.fillRect(64, 255, 44, 22); fitText(g, 'A', 430, 316, 50, 40, '#fff'); fitText(g, 'B', 86, 266, 30, 20, '#fff');
    g.fillStyle = '#b7312c'; g.beginPath(); g.arc(330, 265, 12, 0, 7); g.fill(); fitText(g, 'YOU ARE HERE', 330, 225, 200, 22, '#b7312c'); fitText(g, 'STAIR A', 430, 385, 150, 24, '#2f8f4a'); fitText(g, 'STAIR B', 110, 385, 150, 24, '#2f8f4a'); });
  { const m = new THREE.Mesh(new THREE.PlaneGeometry(.9, .62), basicM('#ffffff', planT)); m.position.set(5, 1.55, -1.09); m.rotation.y = Math.PI; add(m); }
  // указатель ARCHIVE → (только на 65-м), вент-решётки коридора, динамик, огнетушитель
  const archSign = new THREE.Mesh(new THREE.PlaneGeometry(1.5, .32), basicM('#ffffff', label(1.5, .32, [{ t: 'BREAK ROOM  →', size: .56, y: .52, color: '#f4efe4' }], '#2f6f73', { ppm: 260 }))); archSign.position.set(1, 2.62, -2); archSign.rotation.y = Math.PI / 2; add(archSign);
  const vents = [[-13, -2], [-7, -2], [1, -2], [9.5, -2]]; for (const [x, z] of vents) { B(.6, .04, .6, '#9aa3b2', x, H - .01, z); for (let i = -2; i <= 2; i++) B(.56, .012, .03, '#5d6675', x, H - .035, z + i * .11, 0, false); }
  CY(.14, .06, '#e8e6e0', -3, H - .03, -7, 14);
  const ext = new THREE.Group(); add(ext); cyl(.07, .42, '#c8322e', 0, .21, 0, ext, 12); cyl(.03, .1, '#2a2b33', 0, .47, 0, ext, 8); ext.position.set(-5.6, .9, -1.2); B(.3, .6, .12, '#8d2a26', -5.6, 1.15, -1.06);
  // лента-подсветка «EXIT» над дверями лестниц
  for (const [x, y, z, ry] of [[6.6, 2.62, -1.1, Math.PI], [-17.9, 2.62, -2, Math.PI / 2]]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(.5, .2), basicM('#ffffff', label(.5, .2, [{ t: 'EXIT', size: .7, y: .54, color: '#eafff0' }], '#1f8f4a', { ppm: 400 }), { toneMapped: false })); m.position.set(x, y, z); m.rotation.y = ry; add(m); }
  // заделка двери переговорки: мокрые куртки под дверью, скотч по косяку, папка на решётке
  const seal = new THREE.Group(); add(seal); const sealJ = box(.3, .16, 1.3, '#2f4a6a', 12.2, .08, -8, seal), sealJ2 = box(.26, .14, .6, '#2f6f73', 12.26, .1, -7.75, seal);
  const tapes = [box(.02, 2.1, .11, '#e3c84a', 12.1, 1.05, -8.62, seal, false), box(.02, 2.1, .11, '#e3c84a', 12.1, 1.05, -7.38, seal, false), box(.02, .11, 1.3, '#e3c84a', 12.1, 2.1, -8, seal, false)];   // малярный скотч: жёлтый, чтобы читался на светлой стене
  const ventCover = box(.56, .02, .56, '#d9b24a', 17.2, H - .04, -8.3, seal, false);
  // ---- комната отдыха: линолеум, верхние шкафы, мойка, кофемашина, чайник, автомат с товарами, часы, доска объявлений, мусорка
  { const vinT = cTex(512, 512, (g, W2) => { g.fillStyle = '#c9c2b4'; g.fillRect(0, 0, W2, W2); rs(901); for (let a = 0; a < 4; a++) for (let b = 0; b < 4; b++) { g.fillStyle = (a + b) % 2 ? 'rgba(0,0,0,.05)' : 'rgba(255,255,255,.05)'; g.fillRect(a * 128, b * 128, 128, 128); } for (let q = 0; q < 6000; q++) { g.fillStyle = `rgba(${rnd() > .5 ? '90,80,70' : '255,255,255'},${rnd() * .12})`; g.fillRect(rnd() * W2, rnd() * W2, 2, 2); } g.strokeStyle = 'rgba(80,70,60,.25)'; g.lineWidth = 2; for (let k = 0; k <= 4; k++) { g.beginPath(); g.moveTo(k * 128, 0); g.lineTo(k * 128, W2); g.moveTo(0, k * 128); g.lineTo(W2, k * 128); g.stroke(); } }, [3, 3]);
    B(5.84, .004, 5.84, M('#ffffff', vinT), -7, .003, 2, 0, false);
    B(2.4, .7, .36, '#e8e4da', -6.4, 1.95, 4.78); for (let q = 0; q < 4; q++) { B(.56, .64, .01, '#f2efe8', -7.3 + q * .6, 1.95, 4.59, 0, true); B(.12, .02, .02, '#8f97a4', -7.3 + q * .6, 1.7, 4.58, 0, false); }       // верхние шкафы
    B(.5, .03, .4, '#b9c0ca', -7.2, .935, 4.65, 0, false); CY(.015, .3, '#b9c0ca', -7.2, 1.08, 4.82, 8, false);                                                                        // мойка, кран
    B(.3, .4, .34, '#1d2028', -5.2, 1.14, 4.62); B(.16, .04, .1, '#3a4150', -5.2, 1.0, 4.46, 0, false); CY(.04, .08, '#f4f1ea', -5.2, .98, 4.46, 10, false);                         // кофемашина и чашка
    CY(.08, .2, '#c9473b', -7.9, 1.04, 4.6, 12, true, .07);                                                                                                                       // чайник
    for (let q = 0; q < 6; q++) B(.05, .05, .01, ['#f5e46a', '#c9473b', '#3f6fb0'][q % 3], -9.25 + (q % 2) * .1, 1.2 + Math.floor(q / 2) * .14, 4.06, 0, false);                     // магниты на холодильнике
    const vT = cTex(240, 480, (g, W2, H2) => { g.fillStyle = '#10161f'; g.fillRect(0, 0, W2, H2); rs(902); for (let r = 0; r < 6; r++) { g.fillStyle = '#3a4150'; g.fillRect(8, 20 + r * 74 + 56, W2 - 16, 4); for (let c = 0; c < 5; c++) { g.fillStyle = ['#c9473b', '#e0a83a', '#3f8a5a', '#3f6fb0', '#d9d2c4', '#a24a8a'][Math.floor(rnd() * 6)]; g.fillRect(14 + c * 44, 22 + r * 74 + 18, 30, 38); } } });
    const vm = new THREE.Mesh(new THREE.PlaneGeometry(.6, 1.2), new THREE.MeshBasicMaterial({ map: vT })); vm.position.set(-4.55, 1.15, -.15); vm.rotation.y = Math.PI; add(vm);
    const clockT = cTex(256, 256, (g, W2) => { g.fillStyle = '#fff'; g.beginPath(); g.arc(128, 128, 120, 0, 7); g.fill(); g.strokeStyle = '#1e1519'; g.lineWidth = 10; g.stroke(); for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2; g.lineWidth = 6; g.beginPath(); g.moveTo(128 + Math.sin(a) * 96, 128 - Math.cos(a) * 96); g.lineTo(128 + Math.sin(a) * 110, 128 - Math.cos(a) * 110); g.stroke(); } g.lineWidth = 8; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + Math.sin(7.1 / 12 * 6.283) * 60, 128 - Math.cos(7.1 / 12 * 6.283) * 60); g.stroke(); g.lineWidth = 5; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + Math.sin(.4 * 6.283) * 90, 128 - Math.cos(.4 * 6.283) * 90); g.stroke(); });
    const ck = new THREE.Mesh(new THREE.CircleGeometry(.17, 24), new THREE.MeshBasicMaterial({ map: clockT, transparent: true })); ck.position.set(-4.09, 2.25, 2.6); ck.rotation.y = -Math.PI / 2; add(ck);
    const bbT = cTex(400, 280, (g, W2, H2) => { g.fillStyle = '#b8895a'; g.fillRect(0, 0, W2, H2); rs(903); for (let q = 0; q < 9; q++) { g.save(); g.translate(30 + rnd() * 320, 20 + rnd() * 200); g.rotate((rnd() - .5) * .2); g.fillStyle = ['#fff', '#f5e46a', '#fff', '#cfe0ff'][q % 4]; g.fillRect(0, 0, 70, 56); g.fillStyle = 'rgba(0,0,0,.4)'; for (let l = 0; l < 4; l++) g.fillRect(8, 10 + l * 11, 40 + rnd() * 14, 3); g.fillStyle = '#c9473b'; g.beginPath(); g.arc(35, 4, 4, 0, 7); g.fill(); g.restore(); } g.strokeStyle = '#6a4a2a'; g.lineWidth = 12; g.strokeRect(0, 0, W2, H2); });
    const bb = new THREE.Mesh(new THREE.PlaneGeometry(1.2, .84), new THREE.MeshBasicMaterial({ map: bbT })); bb.position.set(-4.09, 1.5, 1.0); bb.rotation.y = -Math.PI / 2; add(bb);
    CY(.17, .5, '#5d6675', -9.6, .25, 3.4, 14, true, .19); }
  // ---- переговорка: телевизор на стене, картина, нормальные кресла, растение
  { const tvT = cTex(480, 270, (g, W2, H2) => { g.fillStyle = '#0b0f18'; g.fillRect(0, 0, W2, H2); g.fillStyle = '#1d3557'; g.fillRect(20, 20, W2 - 40, H2 - 40); g.fillStyle = 'rgba(255,255,255,.85)'; g.font = 'bold 30px Segoe UI'; g.textAlign = 'center'; g.fillText('Q4 REVIEW', W2 / 2, H2 / 2); g.font = '18px Segoe UI'; g.fillText('CALDER & WREN', W2 / 2, H2 / 2 + 34); });
    B(.06, .86, 1.5, '#111', 17.9, 1.6, -9.2, 0, true);   /* рамка ТВ вдоль стены (была поперёк — «штука торчит», 8:13) */ const tv = new THREE.Mesh(new THREE.PlaneGeometry(1.42, .8), new THREE.MeshBasicMaterial({ map: tvT })); tv.position.set(17.86, 1.6, -9.2); tv.rotation.y = -Math.PI / 2; add(tv);
    const artT = cTex(400, 300, (g, W2, H2) => { const gr = g.createLinearGradient(0, 0, W2, H2); gr.addColorStop(0, '#2a4a7a'); gr.addColorStop(1, '#c97a4a'); g.fillStyle = gr; g.fillRect(0, 0, W2, H2); g.fillStyle = 'rgba(255,255,255,.25)'; g.beginPath(); g.arc(280, 110, 60, 0, 7); g.fill(); g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(0, 200, W2, 100); g.strokeStyle = '#e8e2d0'; g.lineWidth = 16; g.strokeRect(0, 0, W2, H2); });
    const art = new THREE.Mesh(new THREE.PlaneGeometry(1.2, .9), new THREE.MeshBasicMaterial({ map: artT })); art.position.set(15, 1.6, -6.12); art.rotation.y = Math.PI; add(art);
    PLANT(12.5, -11.4, .9); }
  // свет этажа
  const panelM = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.5, 1.5, 1.45), toneMapped: false }); const panels = new THREE.Group(); add(panels); const fl = [];
  for (let x = -15; x <= 15; x += 6) for (const z of [-9, -5, -2]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(z === -2 ? 1.2 : 2.2, .5), panelM); m.rotation.x = Math.PI / 2; m.position.set(x, H - .005, z); panels.add(m); }
  for (const [x, z] of [[-12, -7], [0, -7], [12, -7], [-9, -2], [3, -2], [14, -9], [1, 2], [-7, 2]]) { const p = new THREE.PointLight(0xf4f1ff, 3.2, 14, 1.5); p.position.set(x, H - .25, z); add(p); fl.push(p); }
  const emL = [[-16, -2], [8, -2], [1, 2.5], [14, -9], [-7, 2.5]].map(([x, z]) => { const p = new THREE.PointLight(0xffd9a8, 0, 9, 1.6); p.position.set(x, 2.5, z); add(p); B(.3, .1, .12, '#e8e2d0', x, 2.7, z === -2 ? -1.12 : z, 0, false); return p; });
  const hemi = new THREE.HemisphereLight(0xcfd8ff, 0x6a6460, .6); add(hemi);   // низ светлее: нижние стороны маршей не уходят в чёрное
  const cityFill = new THREE.DirectionalLight(0x7f9bd8, .35); cityFill.position.set(0, 4, -20); add(cityFill);
  const fireGlow = new THREE.PointLight(0xff7a2a, 0, 26, 1.4); fireGlow.position.set(0, -2, -14); add(fireGlow);
  scene.fog = new THREE.FogExp2(0x0c1020, .012);

  // ---------- вид из окна: ночной город далеко внизу, снег, дым вдоль стекла ----------
  // ГОРОД: сетка кварталов (64 м) с улицами, у каждого дома свой фасад и UV по реальным размерам (окно ≈ 1.6 × 3.6 м);
  // внизу — асфальт с натриевыми фонарями и фарами; небо — градиент с заревом города у горизонта.
  // 6 типов фасадов (512×1024, плитка = 16 окон × 32 этажа): 0 стеклянная башня, 1 офис с поясами, 2 кирпич, 3 жилой с балконами, 4 тёмное стекло, 5 бетонная сетка
  const GY = -288, FAC = [0, 1, 2, 3, 4, 5].map(v => cTex(512, 1024, (g, W2, H2) => { rs(300 + v); const cw = W2 / 16, chh = H2 / 32;
    const base = ['#0e1628', '#1b1f2a', '#2a1a16', '#1a1c24', '#080c16', '#22252c'][v]; g.fillStyle = base; g.fillRect(0, 0, W2, H2);
    const warm = ['#cfe0ff', '#ffe2b0', '#ffc98a', '#ffd99a', '#a8c4ff', '#ffe7c0'][v], lit = [.3, .35, .4, .45, .18, .3][v];
    for (let r = 0; r < 32; r++) { const y = r * chh, floorOn = rnd() < .15, office = v === 0 || v === 1 || v === 4;
      for (let c = 0; c < 16; c++) { const x = c * cw, on = rnd() < (floorOn ? .9 : lit);
        const wx = v === 2 ? x + cw * .22 : x + 2, ww = v === 2 ? cw * .56 : cw - 4, wy = y + (v === 1 ? chh * .32 : v === 2 ? chh * .2 : 3), wh = v === 1 ? chh * .55 : v === 2 ? chh * .6 : chh - 6;
        if (on) { const gr = g.createLinearGradient(0, wy, 0, wy + wh); gr.addColorStop(0, warm); gr.addColorStop(1, office ? '#7f97c8' : '#c48a4a'); g.fillStyle = gr; g.globalAlpha = .55 + rnd() * .45; }
        else { g.fillStyle = v === 0 || v === 4 ? `rgba(40,60,100,${.35 + rnd() * .3})` : '#0d111b'; g.globalAlpha = 1; }
        g.fillRect(wx, wy, ww, wh); g.globalAlpha = 1;
        if (on && rnd() > .6) { g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(wx, wy, ww * (.2 + rnd() * .6), wh); }                     // жалюзи/шторы
        if (on && rnd() > .85) { g.fillStyle = 'rgba(80,140,255,.5)'; g.fillRect(wx + ww * .3, wy + wh * .3, ww * .3, wh * .3); } }     // экран ТВ/монитора
      if (v === 1) { g.fillStyle = '#2c313d'; g.fillRect(0, y, W2, chh * .3); g.fillStyle = 'rgba(255,255,255,.06)'; g.fillRect(0, y, W2, 2); }   // пояс перекрытия
      if (v === 3 && r % 1 === 0) { g.fillStyle = '#2a2d36'; for (let c = 1; c < 16; c += 3) g.fillRect(c * cw - 2, y + chh - 6, cw * 2 + 4, 6); }  // балконы
      if (v === 5) { g.fillStyle = '#3a3e48'; g.fillRect(0, y, W2, 3); } }
    if (v === 2) { g.globalAlpha = .08; for (let q = 0; q < 4000; q++) { g.fillStyle = rnd() > .5 ? '#000' : '#a85a40'; g.fillRect(rnd() * W2, rnd() * H2, 6, 3); } g.globalAlpha = 1; }   // кирпичная фактура
    if (v === 0 || v === 4) { g.fillStyle = 'rgba(160,190,255,.06)'; for (let c = 0; c <= 16; c++) g.fillRect(c * cw - 1, 0, 2, H2); const rf = g.createLinearGradient(0, 0, W2, H2); rf.addColorStop(0, 'rgba(120,140,200,.08)'); rf.addColorStop(.5, 'rgba(255,255,255,0)'); rf.addColorStop(1, 'rgba(255,170,120,.07)'); g.fillStyle = rf; g.fillRect(0, 0, W2, H2); }
    else { g.fillStyle = 'rgba(0,0,0,.25)'; for (let c = 0; c <= 16; c += 4) g.fillRect(c * cw - 2, 0, 4, H2); }
    g.fillStyle = '#05070c'; g.fillRect(0, 0, 6, 6); }));
  const roofM = new THREE.MeshBasicMaterial({ color: 0x1a1e28, fog: false }), aviM = new THREE.MeshBasicMaterial({ color: new THREE.Color(3, .25, .2), toneMapped: false, fog: false });
  FAC.forEach(t => { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; });
  { rs(41); const geos = [[], [], [], [], [], []], roofs = [], avi = [], tw = 16 * 1.6, th = 32 * 3.6 / 1;   // одна плитка текстуры = 16 окон × 32 этажа
    for (let bx = -448; bx <= 448; bx += 64) for (let bz = -512; bz <= 256; bz += 64) {
      if (Math.abs(bx) < 70 && bz > -80 && bz < 70) continue;                                                    // сама башня и площадь
      const n = 1 + Math.floor(rnd() * 3), d = Math.hypot(bx, bz);
      for (let k = 0; k < n; k++) { const w = 14 + rnd() * 22, dd = 14 + rnd() * 22, h = (20 + rnd() * rnd() * (d < 200 ? 260 : 160)) * (d > 380 ? .6 : 1);
        const x = bx + (n === 1 ? 0 : (k - (n - 1) / 2) * 24) + (rnd() - .5) * 6, z = bz + (rnd() - .5) * 16, v = h > 140 ? [0, 4, 1][Math.floor(rnd() * 3)] : [1, 2, 3, 5, 2, 3][Math.floor(rnd() * 6)];
        const gg = new THREE.BoxGeometry(w, h, dd), uv = gg.attributes.uv, nr = gg.attributes.normal;
        for (let q = 0; q < uv.count; q++) { const ny = Math.abs(nr.getY(q)) > .5, side = Math.abs(nr.getX(q)) > .5 ? dd : w;
          if (ny) uv.setXY(q, .001, .001); else uv.setXY(q, uv.getX(q) * side / tw + rnd() * 0, uv.getY(q) * h / th); }
        gg.translate(x, GY + h / 2, z); geos[v].push(gg);
        let top = h;
        if (h > 110) { const h2 = h * (.15 + rnd() * .25), g2 = new THREE.BoxGeometry(w * .65, h2, dd * .65), u2 = g2.attributes.uv, n2 = g2.attributes.normal;   // уступ
          for (let q = 0; q < u2.count; q++) { if (Math.abs(n2.getY(q)) > .5) u2.setXY(q, .001, .001); else u2.setXY(q, u2.getX(q) * (Math.abs(n2.getX(q)) > .5 ? dd * .65 : w * .65) / tw, u2.getY(q) * h2 / th); }
          g2.translate(x, GY + h + h2 / 2, z); geos[v].push(g2); top = h + h2; const sp = new THREE.CylinderGeometry(.3, .5, 14 + rnd() * 20, 6); sp.translate(x, GY + top + 10, z); roofs.push(sp); avi.push([x, GY + top + 20, z]); }
        for (let q = 0; q < 2 + rnd() * 4; q++) { const rb = new THREE.BoxGeometry(2 + rnd() * 4, 1.5 + rnd() * 3, 2 + rnd() * 4); rb.translate(x + (rnd() - .5) * w * .5, GY + top + 1.5, z + (rnd() - .5) * dd * .5); roofs.push(rb); }
        if (h < 110 && rnd() > .6) { const wt = new THREE.CylinderGeometry(2, 2, 4, 10); wt.translate(x + w * .25, GY + h + 4, z - dd * .2); roofs.push(wt); } } }
    { const m = new THREE.Mesh(mergeGeometries(roofs), roofM); m.frustumCulled = false; add(m); }
    for (const [x, y, z] of avi) { const b = new THREE.Mesh(new THREE.SphereGeometry(.9, 8, 6), aviM); b.position.set(x, y, z); add(b); const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, color: 0xff3020, transparent: true, depthWrite: false, fog: false, opacity: .8 })); sp.scale.set(9, 9, 1); sp.position.set(x, y, z); add(sp); }
    geos.forEach((a, v) => { if (!a.length) return; const m = new THREE.Mesh(mergeGeometries(a), new THREE.MeshBasicMaterial({ map: FAC[v], fog: false })); m.frustumCulled = false; add(m); });
    // асфальт: кварталы тёмные, улицы с натриевым светом и фарами
    const roadT = cTex(2048, 2048, (g, W2, H2) => { g.fillStyle = '#06080e'; g.fillRect(0, 0, W2, H2); const sc = W2 / 1024; rs(91);
      for (let k = -8; k <= 8; k++) { const p = (512 + k * 64 - 32) * sc;
        for (const vert of [0, 1]) { const gr = vert ? g.createLinearGradient(p - 9 * sc, 0, p + 9 * sc, 0) : g.createLinearGradient(0, p - 9 * sc, 0, p + 9 * sc);
          gr.addColorStop(0, 'rgba(255,150,60,0)'); gr.addColorStop(.5, 'rgba(255,170,90,.55)'); gr.addColorStop(1, 'rgba(255,150,60,0)'); g.fillStyle = gr; if (vert) g.fillRect(p - 9 * sc, 0, 18 * sc, H2); else g.fillRect(0, p - 9 * sc, W2, 18 * sc);
          for (let q = 0; q < 90; q++) { const a = rnd() * W2, red = rnd() > .5; g.fillStyle = red ? 'rgba(255,60,50,.9)' : 'rgba(255,250,230,.95)'; const off = (red ? 2 : -2) * sc; if (vert) g.fillRect(p + off - 1, a, 2 * sc, 4 * sc); else g.fillRect(a, p + off - 1, 4 * sc, 2 * sc); }
          for (let a = 0; a < W2; a += 22 * sc) { g.fillStyle = 'rgba(255,200,120,.9)'; if (vert) { g.fillRect(p - 7 * sc, a, 2.4 * sc, 2.4 * sc); g.fillRect(p + 5 * sc, a + 11 * sc, 2.4 * sc, 2.4 * sc); } else { g.fillRect(a, p - 7 * sc, 2.4 * sc, 2.4 * sc); g.fillRect(a + 11 * sc, p + 5 * sc, 2.4 * sc, 2.4 * sc); } } } } });
    const gr = new THREE.Mesh(new THREE.PlaneGeometry(1024, 1024), new THREE.MeshBasicMaterial({ map: roadT, fog: false })); gr.rotation.x = -Math.PI / 2; gr.position.set(0, GY, -128); add(gr);
    // небо: тёмно-синий купол, у горизонта — рыжее зарево города, без звёзд (их съедает засветка)
    const skyT = cTex(16, 512, (g, W2, H2) => { const s2 = g.createLinearGradient(0, 0, 0, H2); s2.addColorStop(0, '#04060d'); s2.addColorStop(.42, '#0a1024'); s2.addColorStop(.5, '#2a2a3a'); s2.addColorStop(.53, '#5a4038'); s2.addColorStop(.6, '#0a0c14'); s2.addColorStop(1, '#05070c'); g.fillStyle = s2; g.fillRect(0, 0, W2, H2); });
    const sky = new THREE.Mesh(new THREE.SphereGeometry(800, 32, 16), new THREE.MeshBasicMaterial({ map: skyT, side: THREE.BackSide, fog: false, depthWrite: false })); sky.position.y = -40; sky.renderOrder = -10; add(sky);
    // дымка над городом у горизонта
    const hazeT = cTex(16, 128, (g, W2, H2) => { const s2 = g.createLinearGradient(0, 0, 0, H2); s2.addColorStop(0, 'rgba(70,60,70,0)'); s2.addColorStop(.7, 'rgba(110,80,70,.35)'); s2.addColorStop(1, 'rgba(90,70,70,0)'); g.fillStyle = s2; g.fillRect(0, 0, W2, H2); });
    for (let a = 0; a < 8; a++) { const hz = new THREE.Mesh(new THREE.PlaneGeometry(900, 160), new THREE.MeshBasicMaterial({ map: hazeT, transparent: true, depthWrite: false, fog: false })); const ang = a / 8 * Math.PI * 2; hz.position.set(Math.sin(ang) * 520, GY + 70, Math.cos(ang) * 520 - 128); hz.lookAt(0, GY + 70, -128); add(hz); } }
  const snowN = 500, snowG = new THREE.BufferGeometry(), snowP = new Float32Array(snowN * 3); rs(51); for (let i = 0; i < snowN; i++) { snowP[i * 3] = -20 + rnd() * 40; snowP[i * 3 + 1] = -3 + rnd() * 9; snowP[i * 3 + 2] = -12.4 - rnd() * 9; } snowG.setAttribute('position', new THREE.BufferAttribute(snowP, 3));
  const snow = new THREE.Points(snowG, new THREE.PointsMaterial({ color: 0xdfe8ff, size: .035, transparent: true, opacity: .55, fog: false })); snow.frustumCulled = false; add(snow);
  const puffT = cTex(128, 128, (g) => { const r = g.createRadialGradient(64, 64, 4, 64, 64, 62); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.55, 'rgba(255,255,255,.55)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); });
  const mkPuffs = (n, col, parent = scene) => { const a = []; for (let i = 0; i < n; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffT, color: col, transparent: true, opacity: 0, depthWrite: false, fog: false })); parent.add(s); a.push(s); } return a; };
  const plume = mkPuffs(34, 0x5a544e), plumeGlow = mkPuffs(8, 0xff7a2a); let plumeK = 0;

  // ---------- дым внутри: слой под потолком + струйки из решёток и лифтовых щелей ----------
  const smokeT = cTex(256, 256, (g) => { g.fillStyle = '#7d7872'; g.fillRect(0, 0, 256, 256); rs(61); for (let i = 0; i < 130; i++) { const x = rnd() * 256, y = rnd() * 256, r = 20 + rnd() * 50, gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(${rnd() > .5 ? '38,35,32' : '176,170,160'},.55)`); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); } }, [6, 3]);
  const smokeLayers = [0, 1, 2, 3, 4].map(i => { const m = new THREE.Mesh(new THREE.PlaneGeometry(36, 18), new THREE.MeshBasicMaterial({ map: smokeT.clone(), color: 0xffffff, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide, fog: false })); m.material.map.needsUpdate = true; m.rotation.x = Math.PI / 2; m.position.set(0, H, -3); m.renderOrder = 5; add(m); return m; });
  const wisps = mkPuffs(30, 0x4a4743); let wispSrc = [], smokeY = H + 1, smokeK = 0;

  // =====================================================================================================================
  // ЛЕСТНИЦА: шахта x SX…SX+3.4, z 0…5.8; 4 площадки с дверями (y = 0, −3.6, −7.2, −10.8), между ними по два марша.
  // Западный марш (x SX…+1.15) идёт вниз от площадки к югу, восточный (x +2.25…+3.35) — обратно к северу; между ними колодец 1.1 м — видно вниз на много этажей.
  // =====================================================================================================================
  const CON = '#8c8f96', CON2 = '#6f737b', LV = 4, RISE = FH / 22, RUN = .28;
  const stairT = cTex(1024, 1024, (g, W2) => { g.fillStyle = '#8c8f96'; g.fillRect(0, 0, W2, W2); rs(71);
    for (let i = 0; i < 90; i++) { const x = rnd() * W2, y = rnd() * W2, r = 40 + rnd() * 160, gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(${rnd() > .6 ? '255,255,255' : '30,30,34'},.07)`); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r); }
    for (let i = 0; i < 25; i++) { const x = rnd() * W2, y0 = rnd() * W2 * .5, l = 120 + rnd() * 400; const gr = g.createLinearGradient(0, y0, 0, y0 + l); gr.addColorStop(0, 'rgba(40,38,36,.16)'); gr.addColorStop(1, 'rgba(40,38,36,0)'); g.fillStyle = gr; g.fillRect(x, y0, 3 + rnd() * 6, l); }
    for (let i = 0; i < 9000; i++) { g.fillStyle = `rgba(${rnd() > .5 ? '0,0,0' : '255,255,255'},${rnd() * .07})`; g.fillRect(rnd() * W2, rnd() * W2, 1 + rnd() * 3, 1 + rnd() * 2); }
    for (let i = 0; i < 140; i++) { g.fillStyle = 'rgba(20,20,24,.35)'; g.beginPath(); g.arc(rnd() * W2, rnd() * W2, 1 + rnd() * 3, 0, 7); g.fill(); } }, [2, 6]);
  const conM = M('#ffffff', stairT);
  const yTop = 1.5 * FH, yBot = -(LV - 1) * FH - 1.9 * FH, sh = yTop - yBot;
  B(.2, sh, 6.2, conM, SX - .1, (yTop + yBot) / 2, 2.9, 0, false); B(.2, sh, 6.2, conM, SX + 3.5, (yTop + yBot) / 2, 2.9, 0, false); B(3.8, sh, .2, conM, SX + 1.7, (yTop + yBot) / 2, 5.9, 0, false);
  // между маршами — открытый колодец (через перила видно вниз на десятки этажей, сценарий: «That's a long way down»): только наклонные парапеты по краю каждого марша
  const wellGlow = new THREE.PointLight(0xff7a2a, 0, 40, 1.2); wellGlow.position.set(SX + 1.7, yBot + 1, 2.9); add(wellGlow);
  const stairDoors = [], stairPlates = [], stairLamps = [];
  for (let k = -1; k <= LV; k++) { const y = -k * FH;
    B(3.4, .16, 1.4, CON, SX + 1.7, y - .08, .7); B(3.4, .16, 1.32, CON, SX + 1.7, y - FH / 2 - .08, 5.14);                // площадка у двери и промежуточная
    for (let i = 0; i < 11; i++) { B(1.1, RISE, RUN, CON, SX + .6, y - (i + 1) * RISE + RISE / 2, 1.4 + i * RUN + RUN / 2, 0, i % 2 === 0); B(1.1, RISE, RUN, CON, SX + 2.8, y - FH / 2 - (i + 1) * RISE + RISE / 2, 4.48 - i * RUN - RUN / 2, 0, i % 2 === 0); }
    // перила: косоур по краю марша, стойки на каждой второй ступени, поручень по уклону; на площадках — горизонтальное ограждение колодца
    const RM = M('#c8322e'), PM = M('#3a3d44'), ang = Math.atan2(FH / 2, 3.08), L = Math.hypot(FH / 2, 3.08);
    for (const [px, y0] of [[SX + 1.18, y], [SX + 2.22, y - FH / 2]]) {
      const st = new THREE.Mesh(new THREE.BoxGeometry(.1, .22, L), M(CON2)); st.position.set(px, y0 - FH / 4 - .14, 2.94); st.rotation.x = px < SX + 1.7 ? ang : -ang; add(st); st.add(new THREE.LineSegments(new THREE.EdgesGeometry(st.geometry), inkLine));
      const r = new THREE.Mesh(new THREE.BoxGeometry(.06, .06, L + .05), RM); r.position.set(px, y0 - FH / 4 + .92, 2.94); r.rotation.x = px < SX + 1.7 ? ang : -ang; add(r); r.add(new THREE.LineSegments(new THREE.EdgesGeometry(r.geometry), inkLine));
      for (let i = 0; i <= 11; i += 2) { const zz = 1.4 + i * RUN + RUN / 2, yy = y0 - (i + 1) * RISE * (px < SX + 1.7 ? 1 : 1); const b = new THREE.Mesh(new THREE.BoxGeometry(.03, .92, .03), PM); b.position.set(px, yy + .46, px < SX + 1.7 ? zz : 4.48 - (zz - 1.4)); add(b); } }
    for (const [zz, yy, z0, z1] of [[.7, y, 1.4, 1.4], [5.14, y - FH / 2, 4.48, 4.48]]) {
      const hz = zz < 3 ? 1.4 : 4.48, r = new THREE.Mesh(new THREE.BoxGeometry(1.1, .06, .06), RM); r.position.set(SX + 1.7, yy + .92, hz); add(r); r.add(new THREE.LineSegments(new THREE.EdgesGeometry(r.geometry), inkLine));
      for (let q = 0; q < 5; q++) { const b = new THREE.Mesh(new THREE.BoxGeometry(.03, .92, .03), PM); b.position.set(SX + 1.2 + q * .25, yy + .46, hz); add(b); } }
    // северная стена с проёмом двери x SX+2.3…+3.3 (над восточным маршем)
    B(2.3, FH, .2, conM, SX + 1.15, y + FH / 2, -.1, 0, false); B(.2, FH, .2, conM, SX + 3.4, y + FH / 2, -.1, 0, false); B(1.0, FH - 2.1, .2, conM, SX + 2.8, y + 2.1 + (FH - 2.1) / 2, -.1, 0, false);
    if (k >= 0 && k < LV) { const piv = new THREE.Group(); piv.position.set(SX + 2.3, y, -.02); add(piv); box(1.0, 2.08, .06, '#566079', .5, 1.04, 0, piv);
      // со стороны лестницы — штанга «антипаника» на двух кронштейнах, с той стороны — нажимная ручка; доводчик сверху; узкое окно с армированным стеклом
      box(.72, .05, .05, '#c9ccd2', .5, 1.0, .09, piv); for (const hx of [.16, .84]) box(.06, .1, .08, '#8f97a4', hx, 1.0, .06, piv, false);
      box(.14, .03, .04, '#c9ccd2', .86, 1.02, -.06, piv, false); box(.04, .06, .04, '#8f97a4', .92, 1.02, -.04, piv, false);
      box(.3, .06, .07, '#2a2f3d', .2, 2.0, .06, piv); { const arm = box(.32, .025, .025, '#2a2f3d', .38, 2.03, .12, piv, false); arm.rotation.y = .5; }
      { const wg = new THREE.Mesh(new THREE.PlaneGeometry(.14, .7), new THREE.MeshBasicMaterial({ color: 0x9fb0c8, transparent: true, opacity: .45 })); wg.position.set(.78, 1.55, .035); piv.add(wg); }
      // рама проёма
      B(1.1, .06, .1, '#3a3f4a', SX + 2.8, y + 2.11, -.08, 0, true); for (const fx of [SX + 2.27, SX + 3.33]) B(.06, 2.1, .1, '#3a3f4a', fx, y + 1.05, -.08, 0, true);
      // коридор этажа за дверью: аварийно освещённый, ковёр, стены, дальняя дверь — чтобы в проёме не было пустоты
      { const cg = new THREE.Group(); cg.position.set(SX + 2.8, y, -.2); add(cg);
        const cm = new THREE.Mesh(new THREE.BoxGeometry(2.2, 2.7, 5), new THREE.MeshToonMaterial({ color: 0xb8bcc6, gradientMap: grad, map: paper, side: THREE.BackSide })); cm.position.set(0, 1.35, -2.5); cg.add(cm);
        const cf = new THREE.Mesh(new THREE.PlaneGeometry(2.18, 4.98), new THREE.MeshToonMaterial({ color: 0xffffff, map: carpet, gradientMap: grad })); cf.rotation.x = -Math.PI / 2; cf.position.set(0, .005, -2.5); cg.add(cf);
        box(1.0, 2.1, .05, '#8a7a66', .3, 1.05, -4.97, cg, true); box(.04, .14, .06, '#d8dbe2', .7, 1.05, -4.94, cg, false); box(2.18, .1, .05, '#3a3f4a', 0, .05, -2.5, cg, false).rotation.y = Math.PI / 2;
        const el = new THREE.PointLight(0xffd9a8, 1.6, 6, 1.6); el.position.set(0, 2.4, -2); cg.add(el); box(.3, .08, .12, '#e8e2d0', 0, 2.66, -2, cg, false); }
      stairDoors.push({ piv, set(v) { piv.rotation.y = -v * 1.45; } }); stairPlates.push(dynPlate(.62, .62, 248, 248, SX + 1.75, y + 1.75, .005, 0));
      const lp = new THREE.PointLight(0xfff0d0, 2.2, 7, 1.6); lp.position.set(SX + 1.7, y + 2.6, 1.2); add(lp); stairLamps.push(lp); B(.3, .1, .16, '#e8e2d0', SX + 1.7, y + 2.75, .1, 0, false); }
    B(.09, FH, .09, '#b7312c', SX + .1, y + FH / 2, .12, 0, false); if (k >= 0) { B(.2, .2, .16, '#b7312c', SX + .12, y + .95, .2, 0, false); } }
  // выгоревший 60-й за дверью площадки (ставится к нужной площадке)
  const burnt = new THREE.Group(); add(burnt); burnt.visible = false; { const char = new THREE.MeshToonMaterial({ color: 0x2a2523, gradientMap: grad }), char2 = new THREE.MeshToonMaterial({ color: 0x3a322d, gradientMap: grad }), ember = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, .7, .15), toneMapped: false });
    const r = new THREE.Mesh(new THREE.BoxGeometry(7, 3, 8), new THREE.MeshToonMaterial({ color: 0x241f1d, gradientMap: grad, side: THREE.BackSide })); r.position.set(0, 1.5, -4.1); burnt.add(r);
    for (let i = 0; i < 9; i++) { const b = new THREE.Mesh(new THREE.BoxGeometry(.6 + (i % 3) * .5, .25 + (i % 2) * .55, .6), i % 2 ? char : char2); b.position.set(-2.6 + i * .65, .2 + (i % 2) * .2, -1.8 - (i % 4) * 1.2); b.rotation.set(0, i * .9, (i % 3 - 1) * .2); burnt.add(b); b.add(new THREE.LineSegments(new THREE.EdgesGeometry(b.geometry), inkLine));
      const e = new THREE.Mesh(new THREE.BoxGeometry(.18, .04, .12), ember); e.position.set(b.position.x + .1, b.position.y + .3, b.position.z + .2); burnt.add(e); }
    for (let i = 0; i < 5; i++) { const c = new THREE.Mesh(new THREE.BoxGeometry(2.2, .06, .3), char2); c.position.set(-1.6 + i * .8, 2.5 - i * .32, -1.2 - i * .9); c.rotation.set(.2, i * .4, .35 * (i % 2 ? 1 : -1)); burnt.add(c); }
    const hose = new THREE.Mesh(new THREE.TorusGeometry(.8, .05, 6, 24, 4.4), new THREE.MeshToonMaterial({ color: 0xd9c9a0, gradientMap: grad })); hose.rotation.x = Math.PI / 2; hose.position.set(.1, .06, -1.5); burnt.add(hose);
    const gl = new THREE.PointLight(0xff6a2a, 6, 9, 1.4); gl.position.set(0, .8, -3.2); burnt.add(gl); const gl2 = new THREE.PointLight(0xfff0d8, 3, 6, 1.6); gl2.position.set(0, 2.2, -.8); burnt.add(gl2); burnt.userData.glow = gl; }
  const stairWater = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 5.8), new THREE.MeshPhongMaterial({ color: 0x0b0b0e, shininess: 120, specular: 0x8a8a96, transparent: true, opacity: 0 })); stairWater.rotation.x = -Math.PI / 2; add(stairWater);
  const shoe = new THREE.Group(); add(shoe); shoe.visible = false; box(.24, .05, .09, '#b3262e', 0, .03, 0, shoe); box(.03, .1, .03, '#b3262e', -.1, .07, 0, shoe, false);
  const stairPuffs = mkPuffs(48, 0x7a746c); let stairSmokeK = 0, stairSmokeY = -100;
  // путь по лестнице между площадками k0 → k1 (k1 > k0 — вниз): точки [x, z, y]
  const flightDown = k => { const y = -k * FH; return [[SX + 2.8, .7, y], [SX + .6, .7, y], [SX + .6, 1.4, y], [SX + .6, 4.48, y - FH / 2], [SX + .6, 5.14, y - FH / 2], [SX + 2.8, 5.14, y - FH / 2], [SX + 2.8, 4.48, y - FH / 2], [SX + 2.8, 1.4, y - FH], [SX + 2.8, .7, y - FH]]; };
  const stairPath = (k0, k1) => { let p = []; if (k1 > k0) for (let k = k0; k < k1; k++) p = p.concat(flightDown(k).slice(p.length ? 1 : 0)); else for (let k = k0 - 1; k >= k1; k--) p = p.concat(flightDown(k).reverse().slice(p.length ? 1 : 0)); return p; };
  const stairY = (x, z, kNear) => { const y = -kNear * FH, west = x < SX + 1.7, t = Math.max(0, Math.min(1, (z - 1.4) / 3.08)); return west ? y - t * FH / 2 : y - FH / 2 - (1 - t) * FH / 2; };   // высота ступени под точкой: kNear — площадка выше

  // =====================================================================================================================
  // УЛИЦА: x = STX. Земля, основание башни, машины с мигалками, снег.
  // =====================================================================================================================
  { // земля: заснеженный асфальт с колеями, тротуар с бордюром, сугробы
    const gT = cTex(1024, 1024, (g, W2) => { g.fillStyle = '#c9cfd8'; g.fillRect(0, 0, W2, W2); rs(71);
      for (let q = 0; q < 70; q++) { const x = rnd() * W2, y = rnd() * W2, r = 30 + rnd() * 120, gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(70,74,84,.35)'); gr.addColorStop(1, 'rgba(70,74,84,0)'); g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r); }
      g.strokeStyle = 'rgba(40,44,54,.5)'; for (let q = 0; q < 10; q++) { g.lineWidth = 10 + rnd() * 8; g.beginPath(); const x0 = rnd() * W2; g.moveTo(x0, 0); g.bezierCurveTo(x0 + 80, 300, x0 - 80, 700, x0 + 40 * (rnd() - .5), W2); g.stroke(); }
      for (let q = 0; q < 9000; q++) { g.fillStyle = `rgba(255,255,255,${rnd() * .25})`; g.fillRect(rnd() * W2, rnd() * W2, 2, 2); } }, [5, 4]);
    const gm = new THREE.Mesh(new THREE.PlaneGeometry(90, 70), new THREE.MeshToonMaterial({ color: 0xffffff, map: gT, gradientMap: grad })); gm.rotation.x = -Math.PI / 2; gm.position.set(STX, 0, 0); add(gm);
    B(60, .16, 5, '#d8dde6', STX, .08, -14.8); B(60, .2, .25, '#8f97a4', STX, .1, -12.2, 0, false);                                      // тротуар у башни и бордюр
    rs(72); for (let q = 0; q < 26; q++) { const d = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 8), new THREE.MeshToonMaterial({ color: 0xf2f5fa, gradientMap: grad })); const side = q % 2 ? 1 : -1; d.position.set(STX - 28 + q * 2.3, 0, side > 0 ? -12.6 + rnd() * .4 : 12 + rnd() * 3); d.scale.set(1.2 + rnd(), .3 + rnd() * .35, .8 + rnd() * .6); add(d); }
    // башня: фасад с горящим 60-м, вход с козырьком и светлым лобби
    const fT = cTex(512, 2048, (g, W2, H2) => { g.fillStyle = '#141a2c'; g.fillRect(0, 0, W2, H2); rs(81); for (let r = 0; r < 90; r++) for (let c = 0; c < 14; c++) { const y = H2 - 40 - r * 22, burntRow = r >= 59 && r <= 61; g.fillStyle = burntRow ? (rnd() > .5 ? '#ff8a2a' : '#2a0a04') : (rnd() > .62 ? (rnd() > .7 ? '#ffe2a0' : '#9fb8e8') : '#1d2740'); g.fillRect(20 + c * 34, y, 26, 14); }
      for (let c = 0; c <= 14; c++) { g.fillStyle = '#0b0f1a'; g.fillRect(14 + c * 34, 0, 4, H2); }
      const sm = g.createLinearGradient(0, H2 - 40 - 61 * 22, 0, H2 - 40 - 86 * 22); sm.addColorStop(0, 'rgba(20,16,14,.85)'); sm.addColorStop(1, 'rgba(20,16,14,0)'); g.fillStyle = sm; g.fillRect(40, H2 - 40 - 86 * 22, 380, 25 * 22); });
    const f = new THREE.Mesh(new THREE.PlaneGeometry(40, 160), new THREE.MeshBasicMaterial({ map: fT, fog: false })); f.position.set(STX, 80, -18); add(f);
    const lobT = cTex(512, 128, (g, W2, H2) => { g.fillStyle = '#ffe6b8'; g.fillRect(0, 0, W2, H2); for (let c = 0; c < 8; c++) { g.fillStyle = '#5a5040'; g.fillRect(c * 64, 0, 4, H2); } g.fillStyle = 'rgba(90,70,50,.5)'; g.fillRect(180, 40, 150, 88); });
    const lob = new THREE.Mesh(new THREE.PlaneGeometry(24, 5), new THREE.MeshBasicMaterial({ map: lobT })); lob.position.set(STX, 2.5, -17.65); add(lob);
    B(14, .3, 3.2, '#2a3142', STX, 5.2, -16.2); B(44, .6, .6, '#2a3142', STX, 5.6, -17.6, 0, false);
    const lobL = new THREE.PointLight(0xffd7a0, 3, 14, 1.5); lobL.position.set(STX, 3, -14.5); add(lobL);
    // соседние дома по бокам улицы
    rs(73); for (const sd of [-1, 1]) for (let q = 0; q < 4; q++) { const h = 18 + rnd() * 30, w = 10 + rnd() * 6; const wT = cTex(256, 512, (g, W2, H2) => { g.fillStyle = '#161c2c'; g.fillRect(0, 0, W2, H2); for (let r = 0; r < 24; r++) for (let c = 0; c < 6; c++) { g.fillStyle = rnd() > .55 ? (rnd() > .6 ? '#ffd9a0' : '#8fa8d8') : '#20283c'; g.fillRect(14 + c * 40, 10 + r * 21, 26, 12); } });
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: wT, fog: false })); m.position.set(STX + sd * (30 + q * 12), h / 2, -20 + q * 4); m.rotation.y = -sd * .5; add(m); }
    // оцепление: стойки, лента, конусы
    for (let q = 0; q < 9; q++) { const x = STX - 16 + q * 4; CY(.04, 1.0, '#e8e8ea', x, .5, -10.6, 8, false); B(.3, .04, .3, '#222', x, .02, -10.6, 0, false); if (q) B(4, .06, .01, '#f2c230', x - 2, .95, -10.6, 0, false); }
    for (const [x, z] of [[-4, -1], [-2.5, -1.4], [15, 2], [17, 1.2]]) { CY(.18, .55, '#ff6a1a', STX + x, .28, z, 10, false, .02); B(.4, .04, .4, '#222', STX + x, .02, z, 0, false); }
    // фонари вдоль улицы
    for (const x of [-18, -6, 6, 18]) { CY(.07, 6.5, '#3a3f4a', STX + x, 3.25, 9.5, 8, false); B(.9, .12, .3, '#3a3f4a', STX + x + .4, 6.5, 9.5, 0, false); B(.5, .06, .25, new THREE.MeshBasicMaterial({ color: 0xffe2b0 }), STX + x + .6, 6.42, 9.5, 0, false);
      const L = new THREE.PointLight(0xffc888, 2.2, 16, 1.6); L.position.set(STX + x + .6, 6.2, 9.5); add(L); } }
  // машины: пожарные с лестницей и кабиной, скорая открытыми задними дверями к камере (Тео сидит на подножке)
  const trucks = [[STX - 7, -8, .25], [STX + 4, -7.5, -.2], [STX + 12.7, -8.7, 2.38]].map(([x, z, ry], i) => { const amb = i === 2, col = amb ? '#eef0f2' : '#c42a26', g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; add(g);
    box(2.4, 2.3, 4.6, col, 0, 1.75, -.8, g); box(2.3, 1.9, 1.9, col, 0, 1.55, 2.5, g);                                             // кузов и кабина
    box(2.32, .8, .05, '#9fc0e8', 0, 2.05, 3.46, g, false); for (const sx of [-1.16, 1.16]) box(.05, .7, 1.0, '#9fc0e8', sx, 2.05, 2.6, g, false);  // лобовое и боковые стёкла
    box(2.42, .22, 6.6, amb ? '#e06a1a' : '#e8e2d0', 0, 1.2, 0, g, false); box(2.3, .25, .2, '#2a2f3d', 0, .6, 3.5, g, false);         // полоса, бампер
    for (const [hx] of [[-.8], [.8]]) box(.35, .2, .05, new THREE.MeshBasicMaterial({ color: 0xfff4d0 }), hx, 1.05, 3.48, g, false);  // фары
    if (!amb) { for (let q = 0; q < 3; q++) box(.05, .9, 1.2, '#8f97a4', 1.21, 1.6, -2.4 + q * 1.4, g, false);                       // отсеки
      for (const sx of [-.45, .45]) box(.08, .08, 6.2, '#c9ccd2', sx, 3.08, -.6, g, false); for (let q = 0; q < 12; q++) box(.9, .05, .05, '#c9ccd2', 0, 3.08, -3.6 + q * .52, g, false); }   // лестница на крыше
    else { const di = new THREE.PointLight(0xfff0d8, 2, 5, 1.5); di.position.set(0, 1.9, -2.6); g.add(di); box(2.2, 2.0, .05, '#fff7e8', 0, 1.75, -2.9, g, false);   // светлый салон
      for (const sx of [-1, 1]) { const p = new THREE.Group(); p.position.set(sx * 1.2, 0, -3.1); p.rotation.y = sx * 1.9; g.add(p); box(1.1, 2.0, .06, col, -sx * .55, 1.75, 0, p, true); }
      box(2.2, .14, .5, '#3a3f4a', 0, .42, -3.3, g, false); }                                                                         // подножка
    for (const [wx, wz] of [[-1.15, -2.2], [1.15, -2.2], [-1.15, 2.4], [1.15, 2.4]]) { const w = cyl(.45, .3, '#1a1a1e', wx, .45, wz, g, 12); w.rotation.z = Math.PI / 2; const hub = cyl(.2, .32, '#8f97a4', wx, .45, wz, g, 10); hub.rotation.z = Math.PI / 2; }
    const l1 = new THREE.PointLight(0xff2a2a, 0, 12, 1.6), l2 = new THREE.PointLight(0x2a5aff, 0, 12, 1.6); l1.position.set(-.7, 2.9, 2.6); l2.position.set(.7, 2.9, 2.6); g.add(l1); g.add(l2);
    const b1 = box(.5, .16, .3, new THREE.MeshBasicMaterial({ color: 0xff3030 }), -.6, 2.6, 2.6, g, false), b2 = box(.5, .16, .3, new THREE.MeshBasicMaterial({ color: 0x3060ff }), .6, 2.6, 2.6, g, false); return { g, l1, l2, b1, b2 }; });
  const stLamp = new THREE.PointLight(0xffd9a0, 5, 30, 1.3); stLamp.position.set(STX + 2, 7, 2); add(stLamp);
  const stSnowG = new THREE.BufferGeometry(), stSnowP = new Float32Array(600 * 3); rs(91); for (let i = 0; i < 600; i++) { stSnowP[i * 3] = STX - 22 + rnd() * 44; stSnowP[i * 3 + 1] = rnd() * 16; stSnowP[i * 3 + 2] = -16 + rnd() * 26; } stSnowG.setAttribute('position', new THREE.BufferAttribute(stSnowP, 3));
  const stSnow = new THREE.Points(stSnowG, new THREE.PointsMaterial({ color: 0xffffff, size: .09, transparent: true, opacity: .85 })); stSnow.frustumCulled = false; add(stSnow);

  // ---------- сборка статики ----------
  const statics = new THREE.Group(); statics.name = 'tower-static'; add(statics);
  for (const [mat, list] of buckets) { const m = new THREE.Mesh(mergeGeometries(list, false), mat); m.castShadow = m.receiveShadow = true; statics.add(m); }
  { let n = 0; for (const a of inkPos) n += a.length; const arr = new Float32Array(n); let o = 0; for (const a of inkPos) { arr.set(a, o); o += a.length; } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(arr, 3)); statics.add(new THREE.LineSegments(g, inkLine)); }

  // ---------- состояние ----------
  let floorN = 80, power = 1, T = 0;
  const drawPlate = (d, lines, bg = '#2f8f4a') => { const g = d.g, W2 = d.c.width, H2 = d.c.height; g.fillStyle = bg; g.fillRect(0, 0, W2, H2); g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 6; g.strokeRect(6, 6, W2 - 12, H2 - 12); lines.forEach(([t, y, px, c]) => fitText(g, t, W2 / 2, H2 * y, W2 * .84, px, c || '#fff')); d.t.needsUpdate = true; };
  function setFloor(n, { elevators = 'OUT OF SERVICE' } = {}) { floorN = n; drawPlate(plateA, [['STAIR A', .34, 50], ['FLOOR ' + n, .72, 40]]); drawPlate(plateB, [['STAIR B', .34, 50], ['FLOOR ' + n, .72, 40]]); drawPlate(plateRoom, [[n + '12', .52, 76]], '#3a4150');
    for (const d of elevDisp) { const g = d.g; g.fillStyle = '#0c0d12'; g.fillRect(0, 0, 360, 80); fitText(g, elevators || String(n), 180, 42, 320, 44, elevators ? '#ff5a4d' : '#ffb347'); d.t.needsUpdate = true; }
    desks.visible = n !== 65; racks.visible = false; archSign.visible = n === 65; mug.visible = n === 80; for (const o of [landline, cards, vest, dumplings]) o.visible = n === 80; for (const o of deskOb) o.pass = false; }
  function setStairTop(n, { reentry = f => f % 5 === 0 } = {}) { stairPlates.forEach((d, k) => { const f = n - k, re = reentry(f); drawPlate(d, [[String(f), .4, 150], [re ? 'RE-ENTRY' : 'NO RE-ENTRY', .82, 34, re ? '#eafff0' : '#ffd0c8']], re ? '#1f6f3f' : '#3a4150'); }); }
  function applyLight() { panelM.color.setRGB(1.5 * power + .04, 1.5 * power + .04, 1.45 * power + .05); fl.forEach(p => { p.intensity = 3.2 * power; }); emL.forEach(p => { p.intensity = (1 - power) * 2.4; }); hemi.intensity = .2 + .35 * power; }
  const api = {
    obstacles, fitLog: FIT_LOG, H, FH, SX, STX,
    points: { desk_sam: [-.35, -8.6], window: [0, -11.2], lobby: [1, 1.5], plan: [5, -1.9], stairA: [6.6, -1.8], stairB: [-17, -2], archive: [-7, -1.9], break_under_table: [-7.0, 2.3], theo_desk: [-4.2, -8.55], landline: [-3.55, -9.5], room_door: [11.2, -8], room: [15, -7.2], cooler: [16.7, -6.6], room_window: [15, -11.3], street: [STX, 4] },
    doors: { A: doorA, B: doorB, archive: doorArch, room: doorRoom, stair: stairDoors },
    mug, ext, shoe, fallen, burnt, trucks, coolerBottle, coolerStream, cloth, landline, handset, cards, vest, dumplings, breakRoom: BR,
    setFloor, setStairTop, stairPath, stairY,
    setPower(k) { power = clamp01(k); applyLight(); },                                   // 1 — обычный свет, 0 — только аварийные лампы
    setPlume(k) { plumeK = clamp01(k); fireGlow.intensity = 14 * plumeK; },               // дым и зарево за окном (горит 60-й)
    setSmoke(k, y = H - .5, src = vents.map(([x, z]) => [x, H - .1, z])) { smokeK = clamp01(k); smokeY = y; wispSrc = src; },   // слой дыма: плотность 0…1 и высота нижней кромки; src — откуда идут струйки
    get smokeY() { return smokeK > .02 ? smokeY : 99; },
    setStairSmoke(k, y = -100) { stairSmokeK = clamp01(k); stairSmokeY = y; },            // дым в шахте: плотность и верхняя кромка (поднимается снизу)
    setStairLight(k) { stairLamps.forEach(l => { l.intensity = 2.2 * k; }); },
    setWellGlow(k) { wellGlow.intensity = 30 * k; },
    setStairWater(k, level = 0) { stairWater.material.opacity = .55 * clamp01(k); stairWater.position.set(SX + 1.7, -level * FH + .004, 2.9); },
    setBurnt(level) { burnt.visible = level !== null && level !== undefined; if (burnt.visible) burnt.position.set(SX + 2.8, -level * FH, -.2); },
    setSeal(jackets, tape, vent) { sealJ.visible = jackets > .3; sealJ2.visible = jackets > .8; tapes.forEach((m, i) => { m.visible = tape > (i + .5) / 3; }); ventCover.visible = !!vent; },
    setArchiveBlocked(v) { fallen.visible = !!v; },
    setFog(color, density) { scene.fog.color.set(color); scene.fog.density = density; },
    update(t) { T = t;
      for (let i = 0; i < snowN; i++) { let y = snowP[i * 3 + 1] - .012 - (i % 5) * .002; if (y < -3) y = 6; snowP[i * 3 + 1] = y; snowP[i * 3] += Math.sin(t * .7 + i) * .003; } snowG.attributes.position.needsUpdate = true;
      for (let i = 0; i < 600; i++) { let y = stSnowP[i * 3 + 1] - .02 - (i % 4) * .004; if (y < 0) y = 16; stSnowP[i * 3 + 1] = y; } stSnowG.attributes.position.needsUpdate = true;
      plume.forEach((s, i) => { const ph = ((t * .16 + i / plume.length) % 1), x = -7 + ((i * 37) % 14) + Math.sin(t * .4 + i) * .6; s.position.set(x * 1.6, -16 + ph * 22, -14.5 - (i % 3) * 1.2); s.scale.setScalar(4 + ph * 4 + (i % 4) * .6); s.material.opacity = plumeK * .6 * Math.sin(ph * Math.PI); s.material.color.setRGB(.36 + .5 * (1 - ph) * (.6 + .4 * Math.sin(t * 5 + i)), .32 + .16 * (1 - ph), .3); });
      plumeGlow.forEach((s, i) => { s.position.set(-9 + i * 2.6 + Math.sin(t * 2 + i) * .5, -19 + Math.sin(t * 3 + i * 2) * .8, -16); s.scale.setScalar(8 + Math.sin(t * 6 + i) * 1.2); s.material.opacity = plumeK * (.32 + .12 * Math.sin(t * 9 + i * 3)); });
      smokeLayers.forEach((m, i) => { m.position.y = Math.min(H - .02, smokeY + i * .14); m.material.opacity = smokeK * (.22 + i * .13); m.material.map.offset.set(t * .012 * (i % 2 ? 1 : -1) + i * .13, t * .008 + i * .21); });
      wisps.forEach((s, i) => { if (!wispSrc.length || smokeK < .02) { s.material.opacity = 0; return; } const src = wispSrc[i % wispSrc.length], ph = ((t * .35 + i * .137) % 1); s.position.set(src[0] + Math.sin(i * 2.3 + t) * .12 * ph, src[1] - ph * .5 * (src[3] ?? 1), src[2] + Math.cos(i * 1.7 + t * .8) * .15 * ph + (src[4] ?? 0) * ph); s.scale.setScalar(.25 + ph * .7); s.material.opacity = Math.min(1, smokeK * 2.5) * .5 * Math.sin(ph * Math.PI); });
      stairPuffs.forEach((s, i) => { const ph = ((t * .22 + i / stairPuffs.length) % 1), y = stairSmokeY - 5 + ph * 5.4; s.position.set(SX + .3 + ((i * 13) % 28) / 10, y, .6 + ((i * 7) % 48) / 10); s.scale.setScalar(2.0 + ph * 2.0); s.material.opacity = stairSmokeK * .8 * Math.min(1, ph * 3) * Math.min(1, (1 - ph) * 2.2 + .1); });
      trucks.forEach((tr, i) => { const a = Math.sin(t * 9 + i * 2) > 0; tr.l1.intensity = a ? 3.5 : 0; tr.l2.intensity = a ? 0 : 3.5; tr.b1.material.color.setRGB(a ? 2.2 : .4, .1, .1); tr.b2.material.color.setRGB(.1, .2, a ? .5 : 2.4); });
      if (burnt.visible) burnt.userData.glow.intensity = 5.5 + Math.sin(t * 7) * 1.2 + Math.sin(t * 13) * .6; },
  };
  setFloor(80); setStairTop(79); applyLight(); api.setSeal(0, 0, false); api.setArchiveBlocked(false);
  return api;
}
