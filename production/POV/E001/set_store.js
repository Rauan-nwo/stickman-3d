// E001 — декорация ночного супермаркета HOLLIS MARKET. Только код: three.js + канвас-текстуры.
// Стиль: MeshToonMaterial (2 ступени) + тёмный контур рёбер + бумажная фактура.
// Планировка — как в e001.js (по ней ходят камера и герои). Метры, y вверх.
// Статика сливается в несколько больших мешей по материалу (мало draw calls); подвижное — отдельными мешами.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export function buildStore(scene, renderer) {
  // ---------- rng, утилиты ----------
  let seed = 1; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const rs = s => { seed = s; };
  const INK = 0x1e1519;
  const grad = (() => { const t = new THREE.DataTexture(new Uint8Array([120, 255]), 2, 1, THREE.RedFormat); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t; })();
  const cTex = (w, h, fn, rep) => { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); } return t; };
  const glow = cTex(64, 64, (c) => { const r = c.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.4, 'rgba(255,255,255,.35)'); r.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = r; c.fillRect(0, 0, 64, 64); });
  const paper = cTex(256, 256, (g) => { g.fillStyle = '#fff'; g.fillRect(0, 0, 256, 256); rs(5); for (let i = 0; i < 4000; i++) { const v = 215 + rnd() * 40; g.fillStyle = `rgba(${v},${v},${v},.5)`; g.fillRect(rnd() * 256, rnd() * 256, 1 + rnd() * 3, 1 + rnd() * 3); } }, [1, 1]);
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

  // ---------- палитра ----------
  const C = { wall: '#c9c0ac', wallSide: '#bfb6a2', frame: '#3a4252', counter: '#7d5a42', counterTop: '#cfc7b6', shelf: '#e6e1d6', dark: '#2b2e38', metal: '#9aa3ad', back: '#b8ae98' };
  const PROD = ['#d9a83a', '#c8574a', '#4f7f7a', '#3e6fa6', '#e8d9b0', '#7a5b9f', '#e07a2f', '#5d8a46', '#b84a6a', '#e3c45a', '#6b8fb8'];

  // =====================================================================
  // ЗАЛ: пол, потолок, стены
  // =====================================================================
  const floorT = cTex(2048, 2048, (g, W, H) => {
    const n = 43, s = W / n; rs(101);
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const a = (i + j) % 2; const v = rnd() * 8; g.fillStyle = a ? `rgb(${236 - v},${229 - v},${212 - v})` : `rgb(${214 - v},${204 - v},${184 - v})`; g.fillRect(i * s, j * s, s, s); }
    g.strokeStyle = 'rgba(60,45,40,.28)'; g.lineWidth = 2; for (let i = 0; i <= n; i++) { g.beginPath(); g.moveTo(i * s, 0); g.lineTo(i * s, H); g.stroke(); g.beginPath(); g.moveTo(0, i * s); g.lineTo(W, i * s); g.stroke(); }
    // потёртости: тропа у касс и вдоль проходов, чёрные чирки от обуви
    for (let k = 0; k < 900; k++) { const x = rnd() * W, y = (rnd() < .5 ? rnd() * .25 : rnd()) * H; g.fillStyle = `rgba(90,75,60,${.03 + rnd() * .06})`; g.beginPath(); g.ellipse(x, y, 10 + rnd() * 40, 4 + rnd() * 12, rnd() * 3, 0, 6.28); g.fill(); }
    g.strokeStyle = 'rgba(30,25,25,.25)'; g.lineWidth = 2; for (let k = 0; k < 260; k++) { const x = rnd() * W, y = rnd() * H, a = rnd() * 6.28, l = 6 + rnd() * 22; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a) * l * .6 + 4, y + Math.sin(a) * l * .6, x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); }
  });
  plane(26, 24.3, M('#ffffff', floorT), 0, 0, -12.15, -Math.PI / 2);
  const ceilT = cTex(512, 512, (g, W) => { g.fillStyle = '#e4dfd3'; g.fillRect(0, 0, W, W); g.strokeStyle = 'rgba(70,60,60,.3)'; g.lineWidth = 3; for (let i = 0; i <= 8; i++) { g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64, W); g.stroke(); g.beginPath(); g.moveTo(0, i * 64); g.lineTo(W, i * 64); g.stroke(); } rs(7); for (let i = 0; i < 1500; i++) { g.fillStyle = 'rgba(120,110,100,.25)'; g.fillRect(rnd() * W, rnd() * W, 1.5, 1.5); } }, [4, 4]);
  plane(26, 24.3, M('#d9d4c8', ceilT), 0, 4, -12.15, Math.PI / 2);
  // задняя стена с проёмами (ворота x −7.6…−4.4, подсобка x 5…7 высотой 2.6)
  for (const [x0, x1] of [[-13, -7.6], [-4.4, 5], [7, 13]]) { B(x1 - x0, 4, .3, C.wall, (x0 + x1) / 2, 2, -24.15); OB('back wall ' + x0, x0, -24.3, x1, -24.0); }
  B(3.2, .8, .3, C.wall, -6, 3.6, -24.15); B(2, 1.4, .3, C.wall, 6, 3.3, -24.15);
  for (const sx of [-1, 1]) { B(.3, 4, 24, C.wallSide, sx * 13, 2, -12); OB('side wall ' + sx, sx * 13 - .15, -24, sx * 13 + .15, 0); }
  // наличники проёмов
  for (const x of [-7.65, -4.35]) B(.12, 3.3, .4, '#7f8794', x, 1.65, -24.15);
  B(3.4, .14, .4, '#7f8794', -6, 3.27, -24.15);
  for (const x of [4.95, 7.05]) B(.1, 2.6, .36, '#8a7a64', x, 1.3, -24.15);
  B(2.2, .1, .36, '#8a7a64', 6, 2.6, -24.15);
  // таблички над проёмами
  const tSt = label(1.4, .32, [{ t: 'STAFF ONLY', size: .6, y: .54, color: '#fff6e4' }], '#3b4a5c'); plane(1.4, .32, M('#ffffff', tSt), 6, 2.85, -23.99);
  const tDk = label(1.8, .32, [{ t: 'RECEIVING', size: .6, y: .54, color: '#1e1519' }], '#e2b93b'); plane(1.8, .32, M('#ffffff', tDk), -6, 3.7, -23.99);
  const tExit = label(.7, .26, [{ t: 'EXIT', size: .7, y: .54, color: '#ffeaea' }], '#b62a2a'); const exitM = new THREE.MeshBasicMaterial({ map: tExit, color: new THREE.Color(1.3, 1.3, 1.3), toneMapped: false });
  plane(.7, .26, exitM, 9.5, 3.6, -23.98);

  // =====================================================================
  // ФАСАД: рамы, стекло, двери на направляющих, наклейки, коврик
  // =====================================================================
  const frameM = M(C.frame);
  for (let x = -13; x <= 13.01; x += 3.25) { if (Math.abs(x) < 1.7) continue; B(.16, 4, .2, frameM, x, 2, 0); B(.06, 4, .05, '#5a6476', x, 2, -.12, 0, false); }
  for (const x of [-1.62, 1.62]) B(.2, 4, .22, frameM, x, 2, 0);   // косяки дверного проёма
  B(26, .25, .25, frameM, 0, 3.88, 0); B(26, .32, .26, frameM, 0, .16, 0);
  for (const [x0, x1] of [[-13, -1.62], [1.62, 13]]) B(x1 - x0, .1, .2, frameM, (x0 + x1) / 2, 2.8, 0);
  B(3.4, .22, .32, frameM, 0, 2.62, .08);                                                   // короб направляющей над дверями
  B(3.2, .04, .06, '#6b7586', 0, 2.5, .18, 0, false);                                     // рельс
  OB('facade left', -13, -.15, -1.55, .15); OB('facade right', 1.55, -.15, 13, .15);
  const glassM = new THREE.MeshPhysicalMaterial({ color: 0x9fb8cc, transparent: true, opacity: .12, roughness: .05, depthWrite: false, side: THREE.DoubleSide });
  for (const [x0, x1] of [[-13, -1.62], [1.62, 13]]) plane(x1 - x0, 3.5, glassM, (x0 + x1) / 2, 2.07, .02);
  plane(3.24, 1.2, glassM, 0, 3.15, .02);
  // двери: стекло в алюминиевой раме, створки ездят по рельсу
  const doorMat = new THREE.MeshPhysicalMaterial({ color: 0xa8c2d6, transparent: true, opacity: .2, roughness: .05, depthWrite: false, side: THREE.DoubleSide });
  const mkDoor = (sx) => { const g = new THREE.Group(); g.position.set(sx * .76, 0, .12); add(g);
    plane(1.4, 2.36, doorMat, 0, 1.25, 0, 0, 0, g);
    box(1.5, .08, .07, frameM, 0, 2.45, 0, g); box(1.5, .14, .07, frameM, 0, .07, 0, g); box(.06, 2.46, .07, frameM, -.72, 1.25, 0, g); box(.06, 2.46, .07, frameM, .72, 1.25, 0, g);
    box(.04, .5, .04, M(C.metal), -sx * .6, 1.15, -.06, g); box(.1, .06, .05, M('#4a5363'), 0, 2.53, 0, g);   // ручка, каретка
    return g; };
  const doorL = mkDoor(-1), doorR = mkDoor(1);
  OB('doors (closed)', -1.55, .05, 1.55, .2);
  // сенсор дверей
  B(.3, .08, .1, '#22252c', 0, 2.78, -.16); const doorLed = plane(.04, .03, new THREE.MeshBasicMaterial({ color: new THREE.Color(2, .3, .2), toneMapped: false }), .1, 2.78, -.215, 0, Math.PI);
  // наклейки на стекле: читаются снаружи (+z), изнутри — зеркально
  const stickM = t => new THREE.MeshToonMaterial({ map: t, gradientMap: grad, transparent: true, side: THREE.DoubleSide, depthWrite: false });
  const tOpen = label(1.1, .55, [{ t: 'OPEN', size: .44, y: .36, color: '#ff5a4a' }, { t: '24/7', size: .34, y: .76, color: '#ffffff' }], null, { after: (g, W, H) => { g.globalCompositeOperation = 'destination-over'; g.fillStyle = 'rgba(20,24,40,.75)'; g.beginPath(); g.roundRect(4, 4, W - 8, H - 8, 26); g.fill(); g.globalCompositeOperation = 'source-over'; } });
  plane(1.1, .55, stickM(tOpen), 2.6, 1.75, .04);
  const tHours = label(.62, .82, [{ t: 'HOLLIS MARKET', size: .1, y: .12, color: '#c9473b' }, { t: 'STORE HOURS', size: .09, y: .27, color: '#1e1519' }, { t: 'MON–SUN', size: .1, y: .45, color: '#1e1519' }, { t: 'OPEN 24 HOURS', size: .1, y: .6, color: '#1e1519' }, { t: 'EBT · VISA · MC', size: .075, y: .78, color: '#3e6fa6' }, { t: 'NO SKATEBOARDS', size: .07, y: .9, color: '#555' }], 'rgba(250,246,236,.92)', { border: '#c9473b' });
  plane(.62, .82, stickM(tHours), 1.95, 1.4, .04);
  const tPush = label(.5, .14, [{ t: 'AUTOMATIC DOOR', size: .5, y: .55, color: '#ffffff' }], 'rgba(160,30,30,.85)');
  for (const sx of [-1, 1]) plane(.5, .14, stickM(tPush), sx * .76, 1.55, .17);
  const tSale = label(1.3, .7, [{ t: 'HOLIDAY', size: .26, y: .3, color: '#fff6e4' }, { t: 'DEALS', size: .36, y: .68, color: '#ffd24a' }], 'rgba(46,110,70,.9)', { border: '#ffd24a' });
  plane(1.3, .7, stickM(tSale), -7.5, 1.9, .04); plane(1.3, .7, stickM(tSale), 9, 1.9, .04);
  // вывеска внутри над входом (читается изнутри) — подсвечена
  const signT = label(5, 1.0, [{ t: 'HOLLIS MARKET', size: .58, y: .46, color: '#fff6e4' }, { t: 'GROCERY · DELI · 24 HRS', size: .16, y: .84, color: '#ffd9a0', weight: '600' }], '#c9473b', { border: '#7d1f1a', ppm: 160 });
  const signM = new THREE.MeshBasicMaterial({ map: signT, color: new THREE.Color(1, 1, 1) });
  B(5.2, 1.2, .12, '#7d1f1a', 0, 3.3, -.32); plane(5, 1.0, signM, 0, 3.3, -.385, 0, Math.PI);
  // коврик у входа
  const matT = cTex(512, 256, (g) => { g.fillStyle = '#2a2d36'; g.fillRect(0, 0, 512, 256); g.strokeStyle = 'rgba(255,255,255,.07)'; g.lineWidth = 3; for (let x = 0; x < 512; x += 10) { g.beginPath(); g.moveTo(x, 10); g.lineTo(x, 246); g.stroke(); } g.strokeStyle = '#4a4f5c'; g.lineWidth = 10; g.strokeRect(10, 10, 492, 236); rs(3); for (let i = 0; i < 300; i++) { g.fillStyle = 'rgba(230,240,250,.25)'; g.fillRect(rnd() * 512, 150 + rnd() * 100, 3, 3); } });
  B(3, .02, 1.6, M('#ffffff', matT), 0, .011, -.95, 0, false);
  // корзинки у входа
  for (let i = 0; i < 4; i++) B(.55, .25, .38, '#c8574a', -2.6, .13 + i * .12, -1.0);
  OB('baskets', -2.9, -1.2, -2.3, -.8);

  // =====================================================================
  // КАССЫ
  // =====================================================================
  const beltT = cTex(64, 256, (g) => { g.fillStyle = '#26282f'; g.fillRect(0, 0, 64, 256); g.fillStyle = 'rgba(255,255,255,.06)'; for (let y = 0; y < 256; y += 12) g.fillRect(0, y, 64, 4); }, [1, 6]);
  const screenT = label(.45, .3, [{ t: 'LANE OPEN', size: .17, y: .22, color: '#d8fff0' }, { t: 'TOTAL  $0.00', size: .2, y: .58, color: '#ffffff' }, { t: 'THANK YOU!', size: .14, y: .85, color: '#9ff0cc', weight: '600' }], '#1f6a55', { ppm: 600 });
  const screenM = new THREE.MeshBasicMaterial({ map: screenT, color: new THREE.Color(.9, .9, .9) });
  const laneLightM = n => new THREE.MeshBasicMaterial({ map: label(.36, .36, [{ t: String(n), size: .7, y: .55, color: '#ffffff' }], '#2c5c8a', { ppm: 300 }) });
  const gumCols = ['#e86a9a', '#46b0a6', '#f2c14e', '#6b8fb8', '#e07a2f', '#ffffff'];
  const smallItems = []; // [x,y,z,w,h,d,color]
  [-6, -2.5, 1.5, 5.5].forEach((x, i) => {
    B(2.6, .92, .9, C.counter, x, .46, -3.4); B(2.62, .06, .96, C.counterTop, x, .95, -3.4);
    B(2.55, .1, .02, '#5e4231', x, .08, -2.94, 0, false);                                  // плинтус
    B(1.5, .03, .5, M('#ffffff', beltT), x - .5, .995, -3.4, 0, false);                     // лента
    for (const sz of [-1, 1]) B(1.5, .06, .04, '#9aa3ad', x - .5, 1.0, -3.4 + sz * .27);   // бортики
    B(.4, .02, .35, '#202028', x + .45, .985, -3.4); plane(.3, .25, new THREE.MeshBasicMaterial({ color: new THREE.Color(.9, .15, .1), transparent: true, opacity: .55 }), x + .45, .998, -3.4, -Math.PI / 2);   // сканер
    B(.12, .3, .12, '#3a3d48', x + .55, 1.13, -3.62); B(.5, .4, .4, C.dark, x + .6, 1.18, -3.6);              // касса-аппарат
    B(.47, .32, .05, '#1b1d24', x + .6, 1.5, -3.44); plane(.42, .28, screenM, x + .6, 1.5, -3.468, 0, Math.PI);   // экран к кассиру
    B(.18, .25, .12, '#2b2e38', x + 1.05, 1.08, -3.1); B(.13, .08, .02, '#5fd4a8', x + 1.05, 1.17, -3.035, 0, false);   // терминал карт
    // пакеты
    B(.32, .04, .22, '#f4f1ea', x + 1.0, .985, -3.6); for (let k = 0; k < 2; k++) B(.3, .4, .02, '#f4f1ea', x + 1.0, 1.2, -3.72 - k * .03, 0, k === 0);
    // стойка с жвачкой со стороны покупателя
    B(.9, 1.3, .3, '#5b3e74', x - .8, .65, -2.7 + .05); for (let r = 0; r < 4; r++) for (let c = 0; c < 6; c++) smallItems.push([x - .8 - .36 + c * .145, .3 + r * .28, -2.5, .11, .16, .06, gumCols[(c + r * 2 + i) % gumCols.length]]);
    OB('candy rack ' + (i + 1), x - 1.25, -2.85, x - .35, -2.45);   // у торца кассы, проход между кассами свободен (QA 2026-12-03)
    // номер линии на шесте
    CY(.025, 1.0, '#9aa3ad', x - 1.2, 1.5, -3.75, 8, false); B(.4, .4, .06, '#2c5c8a', x - 1.2, 2.15, -3.75); plane(.36, .36, laneLightM(i + 1), x - 1.2, 2.15, -3.715); plane(.36, .36, laneLightM(i + 1), x - 1.2, 2.15, -3.785, 0, Math.PI);
    OB('checkout ' + (i + 1), x - 1.3, -3.88, x + 1.3, -2.92);
  });
  // мелочи у касс: батарейки, леденцы
  const regScreen = null;
  // гирлянда и мишура над кассами (декабрь)
  const garland = new THREE.Group(); add(garland);
  const gPts = []; for (let i = 0; i <= 40; i++) { const x = -8 + 16 * i / 40; gPts.push(new THREE.Vector3(x, 3.45 - .32 * Math.abs(Math.sin((x + 8) / 3.5 * Math.PI)), -2.6)); }
  const gCurve = new THREE.CatmullRomCurve3(gPts);
  const tinselT = cTex(256, 32, (g) => { g.fillStyle = '#1f6b3a'; g.fillRect(0, 0, 256, 32); for (let i = 0; i < 256; i += 3) { g.strokeStyle = i % 9 ? '#2f8a4c' : '#8fd17a'; g.beginPath(); g.moveTo(i, 0); g.lineTo(i + 6, 32); g.stroke(); } }, [30, 1]);
  garland.add(new THREE.Mesh(new THREE.TubeGeometry(gCurve, 120, .07, 6), M('#ffffff', tinselT)));
  const gPts2 = gPts.map(p => p.clone().add(new THREE.Vector3(0, .06, .02)));
  garland.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(gPts2.map((p, i) => p.clone().add(new THREE.Vector3(0, Math.sin(i * 1.7) * .03, 0)))), 120, .03, 5), M('#c9473b')));
  const BULBS = 46, bulbCols = [[1.8, .35, .25], [1.6, 1.3, .4], [.35, 1.4, .5], [.4, .7, 1.8]];
  const bulbs = new THREE.InstancedMesh(new THREE.SphereGeometry(.045, 8, 6), new THREE.MeshBasicMaterial({ toneMapped: false }), BULBS); add(bulbs);
  { const m = new THREE.Matrix4(), c = new THREE.Color(); for (let i = 0; i < BULBS; i++) { const p = gCurve.getPoint((i + .5) / BULBS); m.makeTranslation(p.x, p.y - .08, p.z + .03); bulbs.setMatrixAt(i, m); c.setRGB(...bulbCols[i % 4]); bulbs.setColorAt(i, c); } }
  // мишура по фронту касс
  for (const x of [-6, -2.5, 1.5, 5.5]) { const pts = []; for (let i = 0; i <= 16; i++) pts.push(new THREE.Vector3(x - 1.25 + 2.5 * i / 16, .86 - .08 * Math.sin(i / 16 * Math.PI * 3) ** 2, -2.93)); garland.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, .035, 5), M('#ffffff', tinselT))); }
  // ёлочка у кассы 4
  for (let k = 0; k < 4; k++) addStatic(new THREE.ConeGeometry(.55 - k * .11, .55, 9), M('#2f7a46'), 7.6, .55 + k * .32, -2.3, 0, 0, 0, true, 40);
  CY(.07, .3, '#6b4a33', 7.6, .15, -2.3, 8); addStatic(new THREE.OctahedronGeometry(.09), M('#f2c14e'), 7.6, 1.85, -2.3);
  OB('xmas tree', 7.05, -2.85, 8.15, -1.75);

  // =====================================================================
  // ТОВАРЫ (InstancedMesh: коробки, банки, бутылки)
  // =====================================================================
  const prodBox = [], prodCan = [], prodBot = [];
  const putProducts = (x0, x1, y, zc, depth, axis, rng) => {
    // ряд товаров по линии [x0..x1] (по оси axis 'z' или 'x'), полка на высоте y
    let p = x0; const dir = Math.sign(x1 - x0);
    while ((x1 - p) * dir > .1) {
      const r = rnd(); const kind = rng < .33 ? 0 : rng < .66 ? 1 : 2; const k = r < .7 ? kind : (r * 10 | 0) % 3;
      const colr = PROD[(rnd() * PROD.length) | 0];
      if (rnd() < .07) { p += dir * .3; continue; }  // дырка — товар разобрали
      if (k === 0) { const w = .18 + rnd() * .16, h = .2 + rnd() * .2, d = Math.min(depth, .2 + rnd() * .1); const c = p + dir * w / 2;
        prodBox.push(axis === 'z' ? [zc, y + h / 2, c, d, h, w, colr] : [c, y + h / 2, zc, w, h, d, colr]); p += dir * (w + .015); }
      else if (k === 1) { const rad = .045 + rnd() * .02, h = .11 + rnd() * .06; for (let n = 0; n < 2; n++) { const c = p + dir * rad; const off = (n - .5) * rad * 2.1;
        prodCan.push(axis === 'z' ? [zc + off, y + h / 2, c, rad, h, colr] : [c, y + h / 2, zc + off, rad, h, colr]); if (rnd() < .4) prodCan.push(axis === 'z' ? [zc + off, y + h * 1.5, c, rad, h, colr] : [c, y + h * 1.5, zc + off, rad, h, colr]); } p += dir * (rad * 2 + .01); }
      else { const rad = .04 + rnd() * .025, h = .24 + rnd() * .12; const c = p + dir * rad;
        prodBot.push(axis === 'z' ? [zc, y, c, rad, h, colr] : [c, y, zc, rad, h, colr]); p += dir * (rad * 2 + .012); }
    }
  };

  // =====================================================================
  // СТЕЛЛАЖИ: 5 гондол 1.1×1.9×11, x = −9 −5 −1 3 7, z −8…−19
  // =====================================================================
  const AISLES = [['AISLE 1', 'BREAD · CEREAL'], ['AISLE 2', 'CANNED GOODS · SOUP'], ['AISLE 3', 'SNACKS · SODA'], ['AISLE 4', 'HOUSEHOLD · PAPER'], ['AISLE 5', 'PET · BABY · HEALTH']];
  const priceT = cTex(1024, 32, (g, W, H) => { g.fillStyle = '#f2efe6'; g.fillRect(0, 0, W, H); rs(55); for (let x = 6; x < W - 60; x += 64 + (rnd() * 40 | 0)) { const y = rnd() < .2; g.fillStyle = y ? '#f2d24a' : '#ffffff'; g.fillRect(x, 4, 52, 24); g.strokeStyle = '#999'; g.lineWidth = 1; g.strokeRect(x, 4, 52, 24); g.fillStyle = y ? '#c8241c' : '#222'; g.font = 'bold 15px Arial'; g.textAlign = 'center'; g.fillText('$' + (1 + rnd() * 8).toFixed(2), x + 26, 22); } }, [1, 1]);
  const priceM = M('#ffffff', priceT);
  const pegT = cTex(64, 64, (g) => { g.fillStyle = '#d8d2c4'; g.fillRect(0, 0, 64, 64); g.fillStyle = 'rgba(60,50,40,.35)'; for (let y = 8; y < 64; y += 16) for (let x = 8; x < 64; x += 16) g.fillRect(x - 1.5, y - 1.5, 3, 3); }, [20, 4]);
  [-9, -5, -1, 3, 7].forEach((x, ai) => {
    rs(300 + ai * 17);
    B(1.1, .14, 11, '#4d5260', x, .07, -13.5);                                 // цоколь
    B(.08, 1.9, 11, M('#ffffff', pegT), x, .95, -13.5);                        // спинка (перфорация)
    for (const ez of [-8.02, -18.98]) B(1.1, 1.9, .05, C.shelf, x, .95, ez);   // торцы
    B(1.12, .05, 11.04, '#cfc7b6', x, 1.92, -13.5);                            // верхняя кромка
    for (const sx of [-1, 1]) for (let lvl = 0; lvl < 5; lvl++) {
      const y = .16 + lvl * .4; B(.5, .03, 10.9, C.shelf, x + sx * .29, y, -13.5, 0, lvl === 0 ? false : true);
      if (lvl < 4) {
        plane(10.9, .05, priceM, x + sx * .545, y - .005, -13.5, 0, sx * Math.PI / 2);   // полоса ценников
        if (lvl < 4) putProducts(-8.1, -18.9, y + .015, x + sx * .3, .4, 'z', ((ai * 7 + lvl * 3 + (sx > 0 ? 1 : 0)) % 9) / 9);
      }
    }
    // торцевая выкладка у фронта гондолы (промо-стопка)
    B(.9, .5, .5, '#c8574a', x, .25, -7.7); B(.8, .4, .4, '#e3c45a', x, .7, -7.7);
    OB('gondola ' + (ai + 1), x - .56, -19.02, x + .56, -7.98); OB('endcap ' + (ai + 1), x - .45, -7.98, x + .45, -7.45);
    // подвесная табличка ряда (двусторонняя, над началом ряда между гондолами)
    const ax = x + 2, txt = AISLES[ai];
    if (ai < 5) {
      const t = label(1.5, .55, [{ t: txt[0], size: .44, y: .36, color: '#ffffff' }, { t: txt[1], size: .2, y: .78, color: '#ffe8a8', weight: '600' }], '#2c5c8a', { border: '#ffffff' });
      const sm = M('#ffffff', t); plane(1.5, .55, sm, ax, 3.05, -8.6); plane(1.5, .55, sm, ax, 3.05, -8.62, 0, Math.PI);
      for (const d of [-.6, .6]) B(.012, .66, .012, '#555', ax + d, 3.66, -8.61, 0, false);
    }
  });

  // =====================================================================
  // ХОЛОДИЛЬНИКИ со стеклянными дверцами, левая стена x ≈ −12.6, z −6…−22
  // =====================================================================
  const fridgeGlowM = new THREE.MeshBasicMaterial({ color: new THREE.Color(.75, .9, 1.0) });
  const fridgeStripM = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.6, 1.8, 2.0), toneMapped: false });
  const fridgeGlassM = new THREE.MeshPhysicalMaterial({ color: 0xbfe0f0, transparent: true, opacity: .16, roughness: .05, depthWrite: false, side: THREE.DoubleSide });
  const FZ0 = -6, FZ1 = -22, units = 8, uw = (FZ0 - FZ1) / units;
  B(.1, 2.6, 16, '#d6d9dc', -12.82, 1.3, -14); for (const ez of [-6.02, -21.98]) B(.95, 2.6, .05, '#d6d9dc', -12.4, 1.3, ez);  // корпус: задник и торцы
  B(.86, .35, 16.04, '#2c5c8a', -12.42, 2.48, -14);                // фриз
  const fridgeHead = label(15.8, .3, [{ t: 'DAIRY · DRINKS · FROZEN FOODS · ICE CREAM · DAIRY · DRINKS', size: .62, y: .54, color: '#ffffff', maxW: .96 }], '#2c5c8a', { ppm: 120 });
  plane(15.8, .3, M('#ffffff', fridgeHead), -11.95, 2.48, -14, 0, Math.PI / 2);
  plane(16, 2.0, fridgeGlowM, -12.0 - .0, 1.25, -14, 0, Math.PI / 2).position.x = -12.4;   // светящаяся задняя стенка
  for (let u = 0; u < units; u++) {
    const zc = FZ0 - uw * (u + .5);
    for (let lv = 0; lv < 5; lv++) { const y = .28 + lv * .42; B(.6, .025, uw - .06, '#e6ecef', -12.15, y, zc, 0, false); rs(900 + u * 11 + lv); putProducts(zc + uw / 2 - .05, zc - uw / 2 + .05, y + .013, -12.15, .4, 'z', lv < 2 ? .1 : lv < 4 ? .9 : .5); }
    for (let d = 0; d < 2; d++) { const dz = zc + uw / 4 - d * uw / 2;
      plane(uw / 2 - .06, 2.05, fridgeGlassM, -11.96, 1.22, dz, 0, Math.PI / 2);
      B(.05, 2.12, .05, '#9aa3ad', -11.96, 1.22, dz + uw / 4 - .02, 0, false); B(.05, .05, uw / 2, '#9aa3ad', -11.96, 2.27, dz, 0, false); B(.05, .05, uw / 2, '#9aa3ad', -11.96, .18, dz, 0, false);
      B(.05, .7, .04, '#c9ced4', -11.9, 1.25, dz + (d ? .32 : -.32) * uw / 2);   // ручка
    }
    B(.06, 2.1, .05, fridgeStripM, -12.0, 1.22, zc + uw / 2 - .03, 0, false);   // световая стойка
  }
  B(.9, .14, 16, '#3a3f4a', -12.42, .07, -14);
  OB('fridges', -12.85, FZ1, -11.9, FZ0);

  // ---------- потолок: светильники, решётки, камеры, датчики ----------
  const lampOnM = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.35, 1.35, 1.25), toneMapped: false });
  const lampOffM = M('#8a8f96');
  const lampBox = new THREE.BoxGeometry(2.0, .05, .5), lampEdge = new THREE.EdgesGeometry(new THREE.BoxGeometry(2.2, .08, .6));
  const floorGlowM = () => new THREE.MeshBasicMaterial({ map: glow, color: new THREE.Color(.16, .15, .13), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false });
  const lamps = [];
  for (let z = -1.5; z > -23; z -= 2.7) for (const x of [-8, -3, 2, 7]) {
    B(2.2, .06, .6, '#c9ced4', x, 3.96, z, 0, true);                       // рамка
    const m = new THREE.Mesh(lampBox, lampOnM); m.position.set(x, 3.925, z); add(m);
    const fg = plane(4.2, 2.6, floorGlowM(), x, .02, z, -Math.PI / 2);     // мягкий блик на плитке
    const L = { x, z, on: true, m, fg, setOn(v) { this.on = !!v; applyLights(); } }; lamps.push(L);
  }
  lamps.sort((a, b) => b.z - a.z || a.x - b.x);
  const ventT = cTex(128, 128, (g) => { g.fillStyle = '#c4c7c9'; g.fillRect(0, 0, 128, 128); g.fillStyle = '#4a4e55'; for (let y = 14; y < 120; y += 12) g.fillRect(12, y, 104, 5); g.strokeStyle = '#7c8088'; g.lineWidth = 6; g.strokeRect(3, 3, 122, 122); });
  for (const [x, z] of [[-10.5, -4], [-.5, -6.8], [9.5, -4], [-5.5, -15], [5, -15], [-10.5, -21], [9.5, -21]]) B(.7, .04, .7, M('#ffffff', ventT), x, 3.97, z, 0, true);
  for (const [x, z] of [[-11.8, -1.2], [11.8, -1.2], [-3, -12], [5.5, -21.5], [-11.8, -22.5]]) { addStatic(new THREE.SphereGeometry(.14, 12, 6, 0, 6.29, Math.PI / 2, Math.PI / 2), M('#1e2028'), x, 3.98, z, 0, 0, 0, false); CY(.17, .05, '#e4e2dc', x, 3.96, z, 12); }
  const camLed = []; for (const [x, z] of [[-11.8, -1.2], [11.8, -1.2], [-3, -12], [5.5, -21.5], [-11.8, -22.5]]) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, color: 0xff3020, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })); s.position.set(x + .1, 3.85, z + .1); s.scale.setScalar(.08); add(s); camLed.push(s); }
  for (const [x, z] of [[-5.5, -3], [4, -9], [-8, -17], [9, -14], [0, -21]]) { CY(.09, .04, '#f2f0ea', x, 3.97, z, 12); CY(.04, .03, '#d8d6d0', x, 3.94, z, 10, false); }
  // трубы/лотки вдоль потолка
  B(24, .08, .25, '#a8acb2', 0, 3.8, -5.3, 0, true); B(24, .08, .25, '#a8acb2', 0, 3.8, -20.5, 0, true);

  // =====================================================================
  // ВОРОТА ПОГРУЗКИ (рольставня) и проход в подсобку
  // =====================================================================
  const gateT = cTex(64, 256, (g) => { g.fillStyle = '#fff'; g.fillRect(0, 0, 64, 256); g.fillStyle = 'rgba(30,30,40,.35)'; for (let y = 0; y < 256; y += 16) g.fillRect(0, y, 64, 3); g.fillStyle = 'rgba(255,255,255,.4)'; for (let y = 5; y < 256; y += 16) g.fillRect(0, y, 64, 2); }, [5, 3]);
  const gate = new THREE.Group(); gate.position.set(-6, 0, -23.92); add(gate);
  box(3.2, 3.2, .1, M('#8b9099', gateT), 0, 1.6, 0, gate); box(3.2, .1, .14, M('#3a3d48'), 0, .05, 0, gate); box(.3, .1, .06, M('#555'), .9, .35, .07, gate);
  B(3.5, .45, .45, '#7f8794', -6, 3.45, -23.85); B(.1, 3.3, .18, '#5a6070', -7.65, 1.65, -23.88); B(.1, 3.3, .18, '#5a6070', -4.35, 1.65, -23.88);
  const hazT = cTex(256, 32, (g) => { g.fillStyle = '#e2b93b'; g.fillRect(0, 0, 256, 32); g.fillStyle = '#1e1519'; for (let x = -32; x < 256; x += 32) { g.beginPath(); g.moveTo(x, 32); g.lineTo(x + 16, 32); g.lineTo(x + 32, 0); g.lineTo(x + 16, 0); g.fill(); } }, [4, 1]);
  plane(3.2, .3, M('#ffffff', hazT), -6, .012, -23.4, -Math.PI / 2);
  B(.3, .3, .1, '#c8574a', -8.1, 1.3, -23.95);   // кнопка ворот
  // за воротами — снаружи (холод, рампа)
  B(3.4, .05, 2, '#9aa5b3', -6, -.02, -25.3, 0, false); B(3.6, 3.4, .2, '#2a3242', -6, 1.7, -26.4);
  const outGlow = plane(3.2, 3.2, new THREE.MeshBasicMaterial({ color: new THREE.Color(.25, .35, .55) }), -6, 1.6, -26.28);
  OB('gate', -7.6, -24.3, -4.4, -23.85);

  // =====================================================================
  // ПОДСОБКА x 1…13, z −24…−36, потолок 3.25
  // =====================================================================
  const backFloorT = cTex(512, 512, (g) => { g.fillStyle = '#b9b2a2'; g.fillRect(0, 0, 512, 512); rs(13); for (let i = 0; i < 400; i++) { g.fillStyle = `rgba(70,60,50,${rnd() * .12})`; g.beginPath(); g.arc(rnd() * 512, rnd() * 512, 4 + rnd() * 30, 0, 6.3); g.fill(); } g.strokeStyle = 'rgba(40,35,30,.3)'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, 256); g.lineTo(512, 256); g.moveTo(256, 0); g.lineTo(256, 512); g.stroke(); }, [3, 3]);
  plane(12, 12.2, M('#ffffff', backFloorT), 7, .005, -30.1, -Math.PI / 2);
  plane(12, 12.2, M('#8f897c'), 7, 3.25, -30.1, Math.PI / 2);
  B(12.3, 3.25, .3, C.back, 7, 1.625, -36.35); OB('backroom back wall', 1, -36.5, 13, -36.2);
  B(.3, 3.25, 12.3, C.back, .85, 1.625, -30.1); OB('backroom wall W', .7, -36.3, 1, -24); B(.3, 3.25, 12.3, C.back, 13.15, 1.625, -30.1);
  B(.3, .75, .3, C.back, 13.15, 3.62, -30.1, 0, false);
  // жёлтая разметка на полу
  B(.08, .006, 8, '#e2b93b', 4.4, .01, -29.5, 0, false); B(.08, .006, 8, '#e2b93b', 7.6, .01, -28.0, 0, false);
  // паллеты с коробками
  const pallet = (x, z, ry, h, seedv) => { rs(seedv);
    const c = Math.cos(ry), s = Math.sin(ry);
    for (let i = 0; i < 3; i++) { const o = (i - 1) * .5; B(.1, .1, 1.2, '#a07848', x + c * o, .05, z - s * o, ry); }
    for (let i = 0; i < 5; i++) { const o = (i - 2) * .27; B(1.0, .03, .14, '#b98d58', x - s * o, .115, z - c * o, ry, false); }
    let y = .13; for (let lv = 0; lv < h; lv++) { const bh = .3 + rnd() * .15; for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) { if (lv === h - 1 && rnd() < .3) continue; const ox = (a - .5) * .48, oz = (b - .5) * .58; B(.46, bh, .56, rnd() < .5 ? '#b9894f' : '#c49a62', x + c * ox + s * oz, y + bh / 2, z - s * ox + c * oz, ry + (rnd() - .5) * .08); } y += bh; }
    OB('pallet', x - .75, z - .75, x + .75, z + .75);
  };
  pallet(2.4, -26.6, 0, 3, 41); pallet(2.4, -29.2, .1, 2, 42); pallet(11.6, -26.4, 0, 4, 43); pallet(11.4, -29.4, -.05, 2, 44);
  // стопки коробок
  rs(61); for (const [x, z] of [[4.2, -34.8], [2.2, -34.6]]) { for (let k = 0; k < 3; k++) B(.6, .45, .5, k % 2 ? '#b9894f' : '#c49a62', x + (rnd() - .5) * .08, .225 + k * .45, z, (rnd() - .5) * .2); OB('boxes', x - .4, z - .35, x + .4, z + .35); }
  // тележка-рохля
  { const x = 4.6, z = -26.4; B(.55, .08, 1.15, '#c8402c', x, .05, z + .35); for (const o of [-.17, .17]) B(.16, .07, 1.1, '#c8402c', x + o, .05, z + .4); B(.5, .3, .3, '#c8402c', x, .2, z - .3); CY(.03, 1.1, '#2b2e38', x, .8, z - .45, 8); B(.35, .05, .05, '#2b2e38', x, 1.35, z - .5); OB('pallet jack', x - .3, z - .55, x + .3, z + .95); }
  // электрощиток на стене x=13
  B(.15, 1.1, .8, '#9aa3ad', 12.92, 1.6, -33.2); B(.02, 1.0, .7, '#b3bbc4', 12.84, 1.6, -33.2, 0, false);
  const elT = label(.6, .2, [{ t: 'DANGER 480V', size: .6, y: .55, color: '#ffffff' }], '#b62a2a'); plane(.6, .2, M('#ffffff', elT), 12.825, 2.0, -33.2, 0, -Math.PI / 2);
  B(.05, 1.4, .05, '#2b2e38', 12.95, 2.85, -32.9, 0, false); OB('el. panel', 12.8, -33.6, 13, -32.8);
  // шкафчики персонала на стене x=1 (лицом к +x), один — RAY
  const lockerNames = ['DEE', '', 'RAY', 'RORI', ''];
  lockerNames.forEach((n, i) => { const z = -31.0 - i * .45; B(.45, 1.85, .44, '#5f7f9a', 1.25, .925, z); B(.02, .2, .3, '#3d5670', 1.48, 1.62, z, 0, false); B(.03, .12, .03, '#c9ced4', 1.49, 1.0, z + .15, 0, false);
    if (n) { const t = label(.3, .1, [{ t: n, size: .72, y: .56, color: '#1e1519' }], '#f4f1ea', { ppm: 500 }); plane(.3, .1, M('#ffffff', t), 1.485, 1.35, z, 0, Math.PI / 2); } });
  OB('lockers', 1, -33.05, 1.48, -30.75);
  // стол с журналом + стул
  { const x = 3.0, z = -32.6; B(1.4, .05, .8, '#8a6a4c', x, .76, z); for (const [a, b] of [[-.62, -.34], [.62, -.34], [-.62, .34], [.62, .34]]) B(.05, .74, .05, '#3a3d48', x + a, .37, z + b, 0, false);
    const logT = cTex(256, 160, (g) => { g.fillStyle = '#f4f1ea'; g.fillRect(0, 0, 256, 160); g.strokeStyle = 'rgba(60,90,160,.4)'; for (let y = 22; y < 160; y += 12) { g.beginPath(); g.moveTo(8, y); g.lineTo(248, y); g.stroke(); } g.fillStyle = '#333'; g.font = 'bold 13px Arial'; g.fillText('DELIVERY LOG — DEC', 10, 16); g.strokeStyle = 'rgba(40,40,60,.7)'; rs(71); for (let y = 32; y < 150; y += 12) { g.beginPath(); g.moveTo(12, y - 2); for (let x = 12; x < 100 + rnd() * 130; x += 6) g.lineTo(x, y - 2 - rnd() * 4); g.stroke(); } g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(127, 0, 2, 160); });
    B(.5, .02, .34, M('#ffffff', logT), x - .1, .795, z, .15, false); CY(.01, .16, '#2b2e38', x + .25, .8, z + .05, 6, false); CY(.04, .1, '#e8e2d4', x + .45, .83, z - .2, 10);
    B(.45, .05, .45, '#3e4a5c', x + .2, .46, z + .75); B(.45, .5, .05, '#3e4a5c', x + .2, .72, z + .98); for (const [a, b] of [[-.2, -.2], [.2, -.2], [-.2, .2], [.2, .2]]) B(.04, .44, .04, '#2b2e38', x + .2 + a, .22, z + .75 + b, 0, false);
    OB('table', x - .72, z - .42, x + .72, z + .42); OB('chair', x - .05, z + .5, x + .45, z + 1.0); }
  // рабочая лампа подсобки (трубка)
  const backTubeM = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.2, 1.25, 1.1), toneMapped: false });
  for (const z of [-26.5, -29.8]) { B(1.3, .08, .18, '#c9ced4', 6.5, 3.2, z); const t = new THREE.Mesh(new THREE.CylinderGeometry(.03, .03, 1.2, 8), backTubeM); t.rotation.z = Math.PI / 2; t.position.set(6.5, 3.14, z); add(t); }
  const backL = new THREE.PointLight(0xf2f4e6, 6, 11, 1.6); backL.position.set(6.5, 2.9, -28); add(backL);

  // =====================================================================
  // МОРОЗИЛКА x 6.2…10.85, z −31.6…−36.2
  // =====================================================================
  const iceT = cTex(512, 512, (g, W) => { g.fillStyle = '#dfe8f2'; g.fillRect(0, 0, W, W); rs(12); g.strokeStyle = 'rgba(255,255,255,.95)'; g.lineWidth = 1.4;
    for (let i = 0; i < 700; i++) { const x = rnd() * W, y = Math.pow(rnd(), .7) * W, l = 4 + rnd() * 16; g.beginPath(); for (let b = 0; b < 6; b++) { const a = b * 1.047 + rnd() * .2; g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); } g.stroke(); }
    const gr = g.createLinearGradient(0, 0, 0, W); gr.addColorStop(0, 'rgba(255,255,255,.55)'); gr.addColorStop(1, 'rgba(160,190,215,.25)'); g.fillStyle = gr; g.fillRect(0, 0, W, W);
    for (let i = 0; i < 40; i++) { g.fillStyle = 'rgba(255,255,255,.8)'; const x = rnd() * W; g.fillRect(x, 0, 3, 10 + rnd() * 30); } }, [2, 1]);
  const iceM = M('#ffffff', iceT);
  B(.15, 3.0, 4.6, iceM, 6.15, 1.5, -33.9); B(.15, 3.0, 4.6, iceM, 10.85, 1.5, -33.9); B(4.85, .15, 4.85, iceM, 8.5, 2.95, -33.9);
  B(4.7, 3.0, .15, iceM, 8.5, 1.5, -36.2);
  OB('freezer wall W', 6.08, -36.3, 6.25, -31.55); OB('freezer wall E', 10.78, -36.3, 10.93, -31.55); OB('freezer back', 6.1, -36.3, 10.9, -36.1);
  // передняя стена с проёмом x 6.6…8.0 (утеплённые панели)
  const panT = cTex(64, 256, (g) => { g.fillStyle = '#d4d9df'; g.fillRect(0, 0, 64, 256); g.fillStyle = 'rgba(40,50,60,.25)'; g.fillRect(0, 0, 3, 256); }, [6, 1]);
  B(.45, 3.0, .22, M('#ffffff', panT), 6.38, 1.5, -31.6); B(2.85, 3.0, .22, M('#ffffff', panT), 9.43, 1.5, -31.6); B(1.4, .7, .22, M('#ffffff', panT), 7.3, 2.65, -31.6);
  OB('freezer front W', 6.15, -31.72, 6.6, -31.48); OB('freezer front E', 8.0, -31.72, 10.9, -31.48);
  const fzSign = label(.9, .3, [{ t: 'WALK-IN FREEZER', size: .3, y: .36, color: '#ffffff' }, { t: '−10°F  KEEP CLOSED', size: .22, y: .74, color: '#cfe6ff' }], '#2c5c8a', { ppm: 400 });
  plane(.9, .3, M('#ffffff', fzSign), 9.0, 2.0, -31.48);
  B(.12, .2, .05, '#22252c', 8.3, 1.55, -31.47); const thermo = plane(.08, .05, new THREE.MeshBasicMaterial({ color: new THREE.Color(1.6, .3, .2), toneMapped: false }), 8.3, 1.58, -31.44);
  // дверь на петле x=6.6, открывается наружу (к +z)
  const fDoorPivot = new THREE.Group(); fDoorPivot.position.set(6.6, 0, -31.45); add(fDoorPivot);
  box(1.4, 2.3, .14, M('#dfe3e8', panT), .7, 1.15, 0, fDoorPivot); box(.1, .9, .1, M('#555b66'), 1.25, 1.2, .1, fDoorPivot); box(.3, .14, .06, M('#7f8794'), 1.15, 1.6, .09, fDoorPivot);
  box(.3, .14, .06, M('#7f8794'), 1.15, .7, .09, fDoorPivot); for (const y of [.4, 1.9]) box(.08, .25, .08, M('#7f8794'), .02, y, .06, fDoorPivot);
  const curtainM = new THREE.MeshToonMaterial({ color: 0xd8e8f4, gradientMap: grad, transparent: true, opacity: .35, side: THREE.DoubleSide, depthWrite: false });
  for (let i = 0; i < 6; i++) plane(.22, 2.25, curtainM, 6.72 + i * .225, 1.15, -31.72, 0, 0);   // ПВХ-завеса
  // полки вдоль стен x≈6.5 и 10.5
  rs(81);
  for (const x of [6.5, 10.5]) { for (let lv = 0; lv < 4; lv++) { const y = .35 + lv * .6; B(.6, .04, 3.9, '#aab4bf', x, y, -34.05, 0, true); for (let z = -32.3; z > -35.9; z -= .5) { if (rnd() < .2) continue; B(.42, .25 + rnd() * .12, .4, PROD[(rnd() * PROD.length) | 0], x, y + .17, z, (rnd() - .5) * .15); } }
    for (const z of [-32.1, -36.0]) for (const dx of [-.28, .28]) B(.03, 2.4, .03, '#7f8794', x + dx, 1.2, z, 0, false);
    OB('freezer shelf ' + x, x - .32, -36.05, x + .32, -32.05); }
  // иней на полу
  plane(4.5, 4.4, M('#dfe8f2', iceT), 8.5, .012, -33.9, -Math.PI / 2);
  // ящик-сиденье
  B(.8, .5, .6, '#4f7f7a', 9.4, .25, -35.3, .3); OB('crate seat', 8.95, -35.7, 9.85, -34.9);
  // тёплая лампа в сетке
  const fLampM = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.0, 1.5, .8), toneMapped: false });
  const fLampOffM = M('#8a7a64');
  const fBulb = new THREE.Mesh(new THREE.SphereGeometry(.09, 12, 8), fLampM); fBulb.position.set(8.5, 2.7, -33.9); add(fBulb);
  addStatic(new THREE.CylinderGeometry(.13, .13, .22, 8, 1, true), M('#5a6070'), 8.5, 2.72, -33.9, 0, 0, 0, true, 10); CY(.15, .04, '#5a6070', 8.5, 2.85, -33.9, 10);
  const fLight = new THREE.PointLight(0xffc977, 5, 6, 1.6); fLight.position.set(8.5, 2.5, -33.9); add(fLight);
  // пар в морозилке
  const steamT = glow;
  const steam = Array.from({ length: 16 }, (_, i) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: steamT, color: 0xdfeaf5, transparent: true, depthWrite: false, opacity: 0 })); add(s); return { s, k: i / 16, x: 6.8 + (i * 0.37 % 1) * 3.6, z: -32.2 - ((i * .61) % 1) * 3.6 }; });

  // =====================================================================
  // УЛИЦА: снег, колеи, сугробы, машины, фонари, светофор, дома
  // =====================================================================
  const snowT = cTex(2048, 1024, (g, W, H) => { g.fillStyle = '#e6edf5'; g.fillRect(0, 0, W, H); rs(21);
    for (let i = 0; i < 1400; i++) { g.fillStyle = `rgba(${170 + rnd() * 40},${185 + rnd() * 40},${210 + rnd() * 30},${.08 + rnd() * .12})`; g.beginPath(); g.ellipse(rnd() * W, rnd() * H, 8 + rnd() * 50, 4 + rnd() * 20, rnd() * 3, 0, 6.3); g.fill(); }
    // колеи: от дороги к парковке (u = x: −40..40 → 0..W, v = z: 0..40 → 0..H)
    const X = x => (x + 40) / 80 * W, Z = z => z / 40 * H;
    g.strokeStyle = 'rgba(120,135,160,.45)'; g.lineWidth = 9; g.lineCap = 'round';
    for (const o of [-.8, .8]) { g.beginPath(); g.moveTo(X(-40), Z(24 + o)); g.bezierCurveTo(X(-10), Z(24 + o), X(-6), Z(14 + o), X(-3.3 + o * .9), Z(9.5)); g.stroke(); g.beginPath(); g.moveTo(X(-40), Z(26.5 + o)); g.lineTo(X(40), Z(26.5 + o)); g.stroke(); }
    g.strokeStyle = 'rgba(150,165,190,.35)'; g.lineWidth = 6; for (const o of [-.75, .75]) { g.beginPath(); g.moveTo(X(40), Z(25 + o)); g.bezierCurveTo(X(14), Z(24 + o), X(9), Z(16), X(7.5 + o), Z(11)); g.stroke(); }
    // следы ног к витрине
    g.fillStyle = 'rgba(120,135,160,.4)'; for (let k = 0; k < 14; k++) { const z = 7 - k * .5, x = -1.6 + Math.sin(k) * .15 + (k % 2 ? .12 : -.12) + k * .05; g.beginPath(); g.ellipse(X(x), Z(z), 3, 6, 0, 0, 6.3); g.fill(); }
    // разметка парковки под снегом
    g.fillStyle = 'rgba(230,200,90,.22)'; for (let x = -12; x <= 12; x += 3) g.fillRect(X(x), Z(4.5), 4, Z(5));
  });
  plane(80, 40, M('#ffffff', snowT), 0, -.01, 20, -Math.PI / 2);
  // тротуар у фасада
  B(26.6, .12, 2.2, '#b8c2cf', 0, .06, 1.1); B(26.6, .16, .2, '#9aa5b3', 0, .08, 2.25);
  // сугробы (сплюснутые сферы)
  const drift = (x, z, sx, sy, sz, ry = 0) => { const g = new THREE.SphereGeometry(1, 14, 8); g.scale(sx, sy, sz); addStatic(g, M('#eef3f9'), x, 0, z, 0, ry, 0, true, 35); };
  rs(33);
  for (const [x, z, sx, sy, sz] of [[-11, 3.2, 2.2, .7, .9], [-7.5, 3.0, 1.4, .5, .7], [5, 3.1, 2.4, .6, .8], [10.5, 3.3, 2, .8, 1], [-13, 6, 1.5, 1, 2.5], [13, 7, 1.6, 1.1, 3], [3.5, 18, 3.5, .9, 1.2], [-9, 20, 4, 1, 1.4], [12, 20, 3, .8, 1]]) drift(x, z, sx, sy, sz, rnd());
  for (let i = 0; i < 14; i++) drift(-16 + i * 2.4, 2.5 + rnd() * .5, .7 + rnd() * .5, .25 + rnd() * .2, .5, rnd() * 3);
  OB('snowbank row', -13, 2.3, 13, 3.0);
  // машины
  const carMk = (x, z, ry, color, snowy, name) => {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; add(g);
    box(1.9, .62, 4.2, M(color), 0, .58, 0, g); box(1.64, .56, 2.2, M(color), 0, 1.15, -.2, g);
    const winM = M('#202634'); box(1.66, .4, .04, winM, 0, 1.18, .91, g); box(1.66, .4, .04, winM, 0, 1.18, -1.31, g); for (const sx of [-1, 1]) box(.04, .38, 1.9, winM, sx * .83, 1.18, -.2, g, false);
    for (const [wx, wz] of [[-.85, 1.3], [.85, 1.3], [-.85, -1.3], [.85, -1.3]]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(.3, .3, .24, 14), M('#1a1a20')); w.rotation.z = Math.PI / 2; w.position.set(wx, .3, wz); g.add(w); }
    for (const sx of [-1, 1]) { box(.35, .12, .04, M('#f4efd8'), sx * .65, .72, 2.11, g, false); box(.35, .12, .04, M('#8a1c1c'), sx * .65, .72, -2.11, g, false); }
    box(1.9, .1, .1, M('#3a3d48'), 0, .35, 2.12, g); box(1.9, .1, .1, M('#3a3d48'), 0, .35, -2.12, g);
    // снег: шапка на крыше, капоте, багажнике
    const cap = (w, d, y, zz, h) => { const s = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 6, 0, 6.29, 0, Math.PI / 2), M('#f2f6fb')); s.scale.set(w / 2, h, d / 2); s.position.set(0, y, zz); g.add(s); s.add(new THREE.LineSegments(new THREE.EdgesGeometry(s.geometry, 40), inkLine)); };
    cap(1.7, 2.2, 1.43, -.2, snowy ? .35 : .18); cap(1.85, 1.1, .89, 1.5, snowy ? .3 : .1); cap(1.85, .8, .89, -1.75, snowy ? .3 : .1);
    if (snowy) { const d = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 6), M('#eef3f9')); d.scale.set(1.3, .55, 2.4); d.position.set(.4, .1, 0); g.add(d); }
    // AABB по углам повёрнутого прямоугольника
    const c = Math.cos(ry), s = Math.sin(ry); const xs = [], zs = []; for (const [a, b] of [[-1, -2.15], [1, -2.15], [-1, 2.15], [1, 2.15]]) { xs.push(x + a * c + b * s); zs.push(z - a * s + b * c); }
    OB(name, Math.min(...xs), Math.min(...zs), Math.max(...xs), Math.max(...zs)); return g;
  };
  const car = carMk(-3, 8, .3, '#6c2f36', false, 'car (hero)');
  carMk(6.5, 9.5, -.1, '#3e5f7a', true, 'car snowed 1'); carMk(-9.8, 11.5, .05, '#7a7466', true, 'car snowed 2');
  // фонари: столб, консоль, плафон, ореол, конус света, точечный свет
  const coneTex = cTex(64, 256, (g) => { const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, 'rgba(255,255,255,.9)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 256); const h = g.createLinearGradient(0, 0, 64, 0); h.addColorStop(0, 'rgba(0,0,0,1)'); h.addColorStop(.5, 'rgba(0,0,0,0)'); h.addColorStop(1, 'rgba(0,0,0,1)'); g.globalCompositeOperation = 'destination-out'; g.fillStyle = h; g.fillRect(0, 0, 64, 256); });
  const streetL = [], streetFX = [];
  for (const [x, z] of [[-8, 9], [6, 14], [-2, 22]]) {
    CY(.08, 5, '#3a3f4a', x, 2.5, z, 10); CY(.16, .3, '#3a3f4a', x, .15, z, 10); B(.9, .08, .08, '#3a3f4a', x + .4, 4.95, z);
    B(.5, .1, .28, '#2a2e36', x + .8, 4.9, z); const head = plane(.42, .2, new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 1.5, .8), toneMapped: false }), x + .8, 4.84, z, Math.PI / 2);
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, color: new THREE.Color(1.0, .62, .32), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })); halo.position.set(x + .8, 4.8, z); halo.scale.setScalar(2.2); add(halo);
    const cone = new THREE.Mesh(new THREE.ConeGeometry(2.4, 4.8, 24, 1, true), new THREE.MeshBasicMaterial({ map: coneTex, color: new THREE.Color(.22, .15, .08), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })); cone.position.set(x + .8, 2.42, z); add(cone);
    const pool = plane(6, 6, new THREE.MeshBasicMaterial({ map: glow, color: new THREE.Color(.45, .3, .15), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }), x + .8, .03, z, -Math.PI / 2);
    const p = new THREE.PointLight(0xffb066, 16, 18, 1.5); p.position.set(x + .8, 4.6, z); add(p); streetL.push(p); streetFX.push(head, halo, cone, pool);
    OB('lamppost', x - .2, z - .2, x + .2, z + .2);
  }
  // мягкое пятно света на месте «замёрзшего человека» (x −1.6, z 7.6) — место свободно
  const manPool = plane(3, 3, new THREE.MeshBasicMaterial({ map: glow, color: new THREE.Color(.3, .22, .12), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }), -1.6, .035, 7.6, -Math.PI / 2); streetFX.push(manPool);
  // светофор вдали (мигающий жёлтый)
  CY(.08, 5.2, '#2a2e36', 15, 2.6, 26.2, 8); B(4, .1, .1, '#2a2e36', 13, 5.1, 26.2); B(.35, 1.0, .35, '#1e2026', 11.3, 4.55, 26.2);
  const tlY = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 1.6, .2), toneMapped: false }), tlOff = new THREE.MeshBasicMaterial({ color: 0x3a3320 });
  const tlLamp = new THREE.Mesh(new THREE.CircleGeometry(.11, 16), tlY); tlLamp.position.set(11.3, 4.55, 26.02); tlLamp.rotation.y = Math.PI; add(tlLamp);
  for (const y of [4.85, 4.25]) { const c = new THREE.Mesh(new THREE.CircleGeometry(.11, 16), tlOff); c.position.set(11.3, y, 26.02); c.rotation.y = Math.PI; add(c); }
  const tlHalo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, color: new THREE.Color(1.0, .7, .1), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })); tlHalo.position.set(11.3, 4.55, 25.9); tlHalo.scale.setScalar(1.6); add(tlHalo);
  // дома вдали: окна тёмные, 2–3 светлых
  const winLit = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.5, 1.05, .55), toneMapped: false });
  const lit = new Set(['1-1-0', '2-0-2', '3-1-1']);
  [[-17, 5, 4.5, '#38405a'], [-9, 6, 5.5, '#433a52'], [-1, 5.5, 4, '#3a4757'], [7, 6, 5, '#46404c'], [15, 6, 6, '#353d52']].forEach(([x, w, h, col], hi) => {
    B(w, h, 4, col, x, h / 2, 31); addStatic(new THREE.ConeGeometry(w * .75, 1.4, 4), M('#2b2f3e'), x, h + .7, 31, 0, Math.PI / 4, 0, true, 10);
    B(w + .2, .25, 4.2, '#eef3f9', x, h + .05, 31, 0, false); // снег на карнизе
    const rows = h > 5 ? 2 : 2, cols = Math.floor(w / 1.6);
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { const wx = x - w / 2 + (c + .5) * w / cols, wy = 1.3 + r * 1.8; const on = lit.has(`${hi}-${r}-${c}`);
      plane(.7, .9, on ? winLit : M('#141824'), wx, wy, 28.98, 0, Math.PI); B(.8, .06, .1, '#eef3f9', wx, wy - .5, 28.95, 0, false); }
  });
  // небо: градиентная полусфера
  const sky = new THREE.Mesh(new THREE.SphereGeometry(70, 24, 12), new THREE.MeshBasicMaterial({ side: THREE.BackSide, fog: false, map: cTex(8, 256, (g) => { const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#05070f'); gr.addColorStop(.45, '#0d1530'); gr.addColorStop(.52, '#1e2a4a'); gr.addColorStop(1, '#10162a'); g.fillStyle = gr; g.fillRect(0, 0, 8, 256); }) }));
  add(sky);

  // ---------- метель ----------
  const SN = 5000, snGeo = new THREE.BufferGeometry(), snP = new Float32Array(SN * 3), snB = new Float32Array(SN * 4);
  rs(9); for (let i = 0; i < SN; i++) { snB[i * 4] = rnd() * 50 - 25; snB[i * 4 + 1] = rnd() * 9; snB[i * 4 + 2] = rnd() * 30 + .4; snB[i * 4 + 3] = rnd(); }
  snGeo.setAttribute('position', new THREE.BufferAttribute(snP, 3));
  const flakeT = cTex(32, 32, (g) => { const r = g.createRadialGradient(16, 16, 0, 16, 16, 16); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.5, 'rgba(255,255,255,.6)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 32, 32); });
  const snow = new THREE.Points(snGeo, new THREE.PointsMaterial({ color: 0xe8f0ff, size: .07, map: flakeT, transparent: true, opacity: .85, depthWrite: false })); snow.frustumCulled = false; add(snow);
  // позёмка: вихри у земли
  const DR = 900, drGeo = new THREE.BufferGeometry(), drP = new Float32Array(DR * 3), drB = new Float32Array(DR * 3);
  rs(10); for (let i = 0; i < DR; i++) { drB[i * 3] = rnd() * 40 - 20; drB[i * 3 + 1] = rnd() * .6; drB[i * 3 + 2] = rnd() * 22 + 1; }
  drGeo.setAttribute('position', new THREE.BufferAttribute(drP, 3));
  const drift2 = new THREE.Points(drGeo, new THREE.PointsMaterial({ color: 0xdfe8f5, size: .05, map: flakeT, transparent: true, opacity: .55, depthWrite: false })); drift2.frustumCulled = false; add(drift2);

  // ---------- пыль в зале ----------
  const DU = 700, duGeo = new THREE.BufferGeometry(), duP = new Float32Array(DU * 3), duB = new Float32Array(DU * 3);
  rs(15); for (let i = 0; i < DU; i++) { duB[i * 3] = rnd() * 24 - 12; duB[i * 3 + 1] = .3 + rnd() * 3.5; duB[i * 3 + 2] = -rnd() * 23.5 - .3; }
  duGeo.setAttribute('position', new THREE.BufferAttribute(duP, 3));
  const dustM = new THREE.PointsMaterial({ color: 0xfff2d8, size: .018, map: flakeT, transparent: true, opacity: .5, depthWrite: false, blending: THREE.AdditiveBlending });
  const dust = new THREE.Points(duGeo, dustM); dust.frustumCulled = false; add(dust);

  // ---------- лучи: холодный свет фонарей сквозь витрину ----------
  const beamT = cTex(128, 128, (g) => { const gr = g.createLinearGradient(0, 0, 0, 128); gr.addColorStop(0, 'rgba(255,255,255,.9)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); const h = g.createLinearGradient(0, 0, 128, 0); h.addColorStop(0, 'rgba(0,0,0,1)'); h.addColorStop(.25, 'rgba(0,0,0,0)'); h.addColorStop(.75, 'rgba(0,0,0,0)'); h.addColorStop(1, 'rgba(0,0,0,1)'); g.globalCompositeOperation = 'destination-out'; g.fillStyle = h; g.fillRect(0, 0, 128, 128); });
  const beams = []; for (const [x, w, ry] of [[-8.5, 3, .25], [-4.5, 2.4, .2], [5.5, 3.2, -.15], [9.5, 2.4, -.2]]) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, 7.5), new THREE.MeshBasicMaterial({ map: beamT, color: new THREE.Color(.05, .08, .14), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
    m.position.set(x, 1.75, -3.2); m.rotation.set(-1.12, ry, 0); add(m); beams.push(m); }

  // ---------- свет ----------
  const hemi = new THREE.HemisphereLight(0xdfe8ff, 0x403a36, .7); add(hemi);
  const moon = new THREE.DirectionalLight(0x8fb0ff, .5); moon.position.set(-6, 10, 20); add(moon);
  const outsideFill = new THREE.PointLight(0x6f8fd0, 6, 20, 1.2); outsideFill.position.set(0, 3, 4); add(outsideFill);   // холодный свет с улицы через стекло
  const hallL = []; for (const [x, z] of [[-6, -3], [4, -3], [-6, -11], [4, -11], [-6, -19], [4, -19]]) { const p = new THREE.PointLight(0xfff0d8, 3.2, 13, 1.6); p.position.set(x, 3.6, z); add(p); hallL.push({ p, x, z }); }
  const fridgeL = [-9, -17].map(z => { const p = new THREE.PointLight(0xcfe6ff, 2.5, 6, 1.6); p.position.set(-11.6, 1.4, z); add(p); return p; });
  scene.fog = new THREE.FogExp2(0x0d1426, .018);

  // ---------- сборка статики ----------
  const statics = new THREE.Group(); statics.name = 'store-static'; add(statics);
  for (const [mat, list] of buckets) { const m = new THREE.Mesh(mergeGeometries(list, false), mat); m.castShadow = m.receiveShadow = true; statics.add(m); }
  { let n = 0; for (const a of inkPos) n += a.length; const arr = new Float32Array(n); let o = 0; for (const a of inkPos) { arr.set(a, o); o += a.length; } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(arr, 3)); statics.add(new THREE.LineSegments(g, inkLine)); }
  // товары + мелочь у касс
  const mkInst = (geo, list, fn) => { const im = new THREE.InstancedMesh(geo, M('#ffffff'), list.length); const m = new THREE.Matrix4(), c = new THREE.Color(), q = new THREE.Quaternion(), s = new THREE.Vector3(), p = new THREE.Vector3(); list.forEach((it, i) => { fn(it, p, s); m.compose(p, q, s); im.setMatrixAt(i, m); im.setColorAt(i, c.set(it[it.length - 1])); }); im.castShadow = im.receiveShadow = true; add(im); return im; };
  mkInst(new THREE.BoxGeometry(1, 1, 1), prodBox.concat(smallItems), (it, p, s) => { p.set(it[0], it[1], it[2]); s.set(it[3], it[4], it[5]); });
  mkInst(new THREE.CylinderGeometry(1, 1, 1, 12), prodCan, (it, p, s) => { p.set(it[0], it[1], it[2]); s.set(it[3], it[4], it[3]); });
  // бутылка: тело + горлышко в одной геометрии (высота 1, основание y=0)
  const botGeo = mergeGeometries([new THREE.CylinderGeometry(1, 1, .68, 10).translate(0, .34, 0), new THREE.CylinderGeometry(.42, 1, .14, 10).translate(0, .75, 0), new THREE.CylinderGeometry(.38, .38, .18, 8).translate(0, .91, 0)]);
  mkInst(botGeo, prodBot, (it, p, s) => { p.set(it[0], it[1], it[2]); s.set(it[3], it[4], it[3]); });

  // ---------- состояние и API ----------
  const S = { hall: 1, fridges: 1, freezer: 1, outside: 1 };
  function applyLights() {
    let on = 0;
    for (const L of lamps) { const v = L.on && S.hall > .02; L.m.material = v ? lampOnM : lampOffM; L.fg.material.color.setRGB(.16, .15, .13).multiplyScalar(v ? S.hall : 0); if (v) on++; }
    lampOnM.color.setRGB(1.35, 1.35, 1.25).multiplyScalar(.4 + .6 * S.hall);
    for (const h of hallL) { const near = lamps.filter(L => L.on && Math.abs(L.z - h.z) < 4.2 && Math.abs(L.x - h.x) < 5.5).length; h.p.intensity = 3.2 * S.hall * Math.min(1, near / 4); }
    const k = on / lamps.length * S.hall;
    hemi.intensity = .08 + .55 * k + .08 * S.outside; dustM.opacity = .15 + .35 * k;
    backL.intensity = 6 * S.hall; backTubeM.color.setRGB(1.2, 1.25, 1.1).multiplyScalar(S.hall > .02 ? 1 : 0);
    fridgeGlowM.color.setRGB(.75, .9, 1.0).multiplyScalar(.12 + .88 * S.fridges); fridgeStripM.color.setRGB(1.6, 1.8, 2.0).multiplyScalar(S.fridges > .02 ? S.fridges : .05);
    for (const p of fridgeL) p.intensity = 2.5 * S.fridges;
    fLight.intensity = 5 * S.freezer; fBulb.material = S.freezer > .02 ? fLampM : fLampOffM; fLampM.color.setRGB(2.0, 1.5, .8).multiplyScalar(Math.max(.3, S.freezer));
    for (const p of streetL) p.intensity = 16 * S.outside; outsideFill.intensity = 6 * S.outside; moon.intensity = .15 + .35 * S.outside;
    for (const o of streetFX) o.visible = S.outside > .02;
    for (const b of beams) b.material.color.setRGB(.05, .08, .14).multiplyScalar(S.outside * (1 - .5 * k));
    signM.color.setScalar(.25 + .75 * S.hall);
    scene.fog.color.setRGB(.05, .075, .14).multiplyScalar(.5 + .5 * Math.max(k, .3));
  }
  applyLights();

  // иней на витрине: холст поверх стекла, растёт снизу; melt — тающий круг (x≈0.3, высота лица)
  const FRW = 2048, FRH = 320, FR = document.createElement('canvas'); FR.width = FRW; FR.height = FRH; const fg = FR.getContext('2d'); const frostT = new THREE.CanvasTexture(FR); frostT.colorSpace = THREE.SRGBColorSpace;
  const frostP = plane(26, 4, new THREE.MeshBasicMaterial({ map: frostT, transparent: true, depthWrite: false, side: THREE.DoubleSide, color: new THREE.Color(.8, .85, .9) }), 0, 2, -.05);
  rs(77); const CRYST = Array.from({ length: 3000 }, () => ({ x: rnd() * FRW, y: FRH - Math.pow(rnd(), .6) * FRH, a: rnd() * 6.28, l: 2 + rnd() * 7, k: rnd(), br: 2 + (rnd() * 3 | 0) }));
  const FERN = Array.from({ length: 70 }, () => ({ x: rnd() * FRW, a: -Math.PI / 2 + (rnd() - .5) * 1.4, l: 12 + rnd() * 30 }));
  const MELT_U = (0.3 + 13) / 26 * FRW, MELT_V = (1 - 1.6 / 4) * FRH;
  let frostKey = '';
  function setFrost(p, melt = 0) {
    const key = (p * 60 | 0) + '_' + (melt * 40 | 0); if (key === frostKey) return; frostKey = key;
    fg.clearRect(0, 0, FRW, FRH); if (p <= 0) { frostT.needsUpdate = true; return; }
    // неровная кромка инея (волнистая), под ней — матовая плёнка
    const top = x => FRH * (1 - p * (1 + .08 * Math.sin(x * .011) + .05 * Math.sin(x * .037 + 1.3)));
    fg.beginPath(); fg.moveTo(0, FRH); for (let x = 0; x <= FRW; x += 16) fg.lineTo(x, top(x)); fg.lineTo(FRW, FRH); fg.closePath();
    const g = fg.createLinearGradient(0, FRH, 0, FRH * (1 - p)); g.addColorStop(0, `rgba(232,242,252,${Math.min(.92, .55 + .4 * p)})`); g.addColorStop(1, `rgba(220,235,248,${.18 + .3 * p})`);
    fg.fillStyle = g; fg.fill();
    fg.strokeStyle = 'rgba(250,253,255,.85)'; fg.lineWidth = 1;
    for (const c of CRYST) { if (c.y < top(c.x) + 4) continue; fg.beginPath(); for (let b = 0; b < c.br * 2; b++) { const a = c.a + b * Math.PI / c.br; fg.moveTo(c.x, c.y); fg.lineTo(c.x + Math.cos(a) * c.l, c.y + Math.sin(a) * c.l * .6); } fg.stroke(); }
    // папоротники у кромки
    fg.strokeStyle = 'rgba(255,255,255,.75)'; fg.lineWidth = 1.2;
    for (const f of FERN) { const y0 = top(f.x) + 6; let x = f.x, y = y0, a = f.a; fg.beginPath(); for (let s = 0; s < 6; s++) { const l = f.l / 6; const nx = x + Math.cos(a) * l, ny = y + Math.sin(a) * l; fg.moveTo(x, y); fg.lineTo(nx, ny); for (const d of [-.9, .9]) { fg.moveTo(nx, ny); fg.lineTo(nx + Math.cos(a + d) * l * .6, ny + Math.sin(a + d) * l * .6); } x = nx; y = ny; a += Math.sin(s + f.x) * .2; } fg.stroke(); }
    if (melt > 0) { fg.globalCompositeOperation = 'destination-out'; const r = 26 + 46 * melt, gr = fg.createRadialGradient(MELT_U, MELT_V, 0, MELT_U, MELT_V, r * 1.1); gr.addColorStop(0, 'rgba(0,0,0,.97)'); gr.addColorStop(.7, 'rgba(0,0,0,.8)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); fg.fillStyle = gr; fg.beginPath(); fg.ellipse(MELT_U, MELT_V, r * 1.1, r * 1.2, 0, 0, 6.3); fg.fill(); fg.globalCompositeOperation = 'source-over';
      fg.strokeStyle = 'rgba(200,225,245,.6)'; fg.lineWidth = 2; for (let i = 0; i < 5; i++) { const x = MELT_U - r * .6 + i * r * .3; fg.beginPath(); fg.moveTo(x, MELT_V + r * .8); fg.lineTo(x + Math.sin(i) * 3, MELT_V + r * .8 + 10 + i * 6); fg.stroke(); } }
    frostT.needsUpdate = true;
  }
  let grind = 0;
  const api = {
    lamps,
    setGate(k) { gate.position.y = Math.max(0, Math.min(1, k)) * .35; },
    setFreezerDoor(k) { fDoorPivot.rotation.y = -Math.max(0, Math.min(1, k)) * 1.75; },
    setFrost,
    setDoorsGrind(v) { grind = v; },
    setLights(o) { Object.assign(S, o); applyLights(); },
    update(t) {
      const gr = grind ? grind * .015 * Math.sin(t * 60) : 0; doorL.position.x = -.76 + gr; doorR.position.x = .76 - gr;
      // метель с порывами
      const gust = .5 + .5 * Math.sin(t * .37) * Math.sin(t * .91 + 1), wind = 1.2 + 3.5 * gust * gust;
      const sp = snGeo.attributes.position.array;
      for (let i = 0; i < SN; i++) { const b = i * 4, sp0 = .7 + snB[b + 3] * .9; const y = ((snB[b + 1] - t * sp0) % 9 + 9) % 9;
        sp[i * 3] = ((snB[b] + t * wind * (.6 + snB[b + 3]) + Math.sin(t * 1.3 + i) * .25 + 25) % 50 + 50) % 50 - 25; sp[i * 3 + 1] = y; sp[i * 3 + 2] = snB[b + 2] + Math.sin(t * .8 + i * .3) * .2; }
      snGeo.attributes.position.needsUpdate = true;
      const dp = drGeo.attributes.position.array;
      for (let i = 0; i < DR; i++) { const b = i * 3; dp[b] = ((drB[b] + t * wind * 2.2 + 20) % 40 + 40) % 40 - 20; dp[b + 1] = drB[b + 1] * gust + .05 + .1 * Math.abs(Math.sin(t * 3 + i)); dp[b + 2] = drB[b + 2] + Math.sin(t * 2 + i) * .3; }
      drGeo.attributes.position.needsUpdate = true; drift2.material.opacity = .25 + .45 * gust;
      // пыль: медленный дрейф
      const up = duGeo.attributes.position.array;
      for (let i = 0; i < DU; i++) { const b = i * 3; up[b] = duB[b] + Math.sin(t * .13 + i) * .4; up[b + 1] = duB[b + 1] + Math.sin(t * .09 + i * 1.7) * .3; up[b + 2] = duB[b + 2] + Math.cos(t * .11 + i * .7) * .4; }
      duGeo.attributes.position.needsUpdate = true;
      // светофор: мигает жёлтым (~1 Гц)
      const blink = (t % 1.1) < .55; tlLamp.material = blink ? tlY : tlOff; tlHalo.visible = blink;
      // гирлянда: тихое мерцание
      const c = new THREE.Color(); for (let i = 0; i < BULBS; i++) { const k = .55 + .45 * Math.max(0, Math.sin(t * 2.1 + i * 1.9)); c.setRGB(...bulbCols[i % 4]).multiplyScalar(k * (.3 + .7 * Math.max(S.hall, .35))); bulbs.setColorAt(i, c); } bulbs.instanceColor.needsUpdate = true;
      // камеры наблюдения: красный диод
      for (let i = 0; i < camLed.length; i++) camLed[i].visible = ((t + i * .37) % 2) < .15;
      // пар в морозилке
      steam.forEach(({ s, k, x, z }) => { const age = ((t * .25 + k) % 1); s.position.set(x + Math.sin(t * .4 + k * 9) * .2, .2 + age * 2.2, z); s.scale.setScalar(.5 + age * 1.3); s.material.opacity = .22 * Math.sin(age * Math.PI) * (.4 + .6 * S.freezer); });
    },
    obstacles,
    points: {
      rory_register: [1.6, 1.58, -4.3],          // камера Рори за кассой x=1.5
      rory_register_screen: [2.1, 1.5, -3.47],
      entrance_inside: [0, 1.58, -1.6],
      gate_front: [-6, 0, -22.6],                // у ворот погрузки, в зале
      gate_gap: [-6, .17, -23.92],               // щель под рольставней (при setGate(1))
      backroom_entry: [6, 0, -25],
      freezer_door_front: [7.3, 0, -30.6],       // перед дверью морозилки
      freezer_inside: [8.5, 0, -33.4],
      freezer_seat: [9.4, .5, -35.3],            // ящик-сиденье: y = высота сиденья
      ray_locker: [1.48, 1.35, -31.9],
      log_table: [3.0, .8, -32.6],
      frozen_man: [-1.6, 0, 7.6],
      hero_car: [-3, 0, 8],
      melt_spot: [.3, 1.6, -.05],
    },
    fitLog: FIT_LOG,
    garland, gate, fDoorPivot, car,
  };
  return api;
}
