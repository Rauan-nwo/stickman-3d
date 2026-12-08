// animatic/items.js — предметы L005 кодом (аниматик): ложка, кольцо, монеты, слитки, гора слитков, вилки, калькулятор, карты, купюры, бумажник,
// радио, телефон, ящик со столовым серебром, бланки, папка, договор, пакет, куб, микрофон, телефон с акциями.
// drawItem(ctx, имя, x, y, s, t, o) — центр (x, y), масштаб s (1 ≈ предмет на 1/3 высоты кадра 1080), t — время плана (блик, вращение).
// tableBg(ctx, W, H, t) — тёмный стол под лампой (T-object и 2D-заглушка 3D-spoon): тот же стол, что у ложки хука.
const INK = '#1c1418', SIL = '#cfd3da', SIL2 = '#9aa2ae', SIL3 = '#eef1f5';
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const h01k = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
function rr(ctx, x, y, w, h, r, fill, lw = 5) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); if (fill) { ctx.fillStyle = fill; ctx.fill(); } ctx.lineWidth = lw; ctx.strokeStyle = INK; ctx.stroke(); }
function glint(ctx, x, y, r, t, ph = 0) { const k = Math.max(0, Math.sin(t * 2.2 + ph)); if (k < .2) return; ctx.save(); ctx.globalAlpha = k; ctx.fillStyle = '#fff';
  ctx.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, q = i % 2 ? r * .22 : r; ctx.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } ctx.closePath(); ctx.fill(); ctx.restore(); }
export function tableBg(ctx, W, H, t, warm = 1) {
  ctx.fillStyle = '#0b0d16'; ctx.fillRect(0, 0, W, H);
  const g = ctx.createRadialGradient(W * .5, H * .1, 0, W * .5, H * .45, H * .95); g.addColorStop(0, `rgba(255,214,150,${.34 * warm})`); g.addColorStop(.55, `rgba(255,190,120,${.12 * warm})`); g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#2a1a12'; ctx.beginPath(); ctx.moveTo(0, H * .62); ctx.lineTo(W, H * .62); ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath(); ctx.fill();   // столешница
  const g2 = ctx.createRadialGradient(W * .5, H * .74, 0, W * .5, H * .74, W * .42); g2.addColorStop(0, `rgba(255,200,130,${.42 * warm})`); g2.addColorStop(1, 'rgba(255,200,130,0)'); ctx.fillStyle = g2; ctx.fillRect(0, H * .62, W, H * .38);
  ctx.fillStyle = INK; ctx.fillRect(0, H * .62 - 4, W, 8);
  ctx.save(); ctx.strokeStyle = 'rgba(0,0,0,.25)'; ctx.lineWidth = 3; for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.moveTo(0, H * (.66 + i * .04)); ctx.bezierCurveTo(W * .3, H * (.67 + i * .04), W * .7, H * (.65 + i * .04), W, H * (.665 + i * .04)); ctx.stroke(); } ctx.restore();
  // абажур лампы сверху
  ctx.fillStyle = '#2f4a3a'; ctx.beginPath(); ctx.moveTo(W * .43, -10); ctx.lineTo(W * .57, -10); ctx.lineTo(W * .62, H * .1); ctx.lineTo(W * .38, H * .1); ctx.closePath(); ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
  ctx.fillStyle = '#ffe3a8'; ctx.beginPath(); ctx.ellipse(W * .5, H * .1, W * .12, 14, 0, 0, 6.283); ctx.fill();
}
function bar(ctx, x, y, w, h, tint = SIL) {   // слиток в перспективе: верх + перед
  ctx.fillStyle = tint; ctx.beginPath(); ctx.moveTo(x + w * .12, y); ctx.lineTo(x + w * .88, y); ctx.lineTo(x + w, y + h * .45); ctx.lineTo(x, y + h * .45); ctx.closePath(); ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke();
  ctx.fillStyle = SIL2; ctx.fillRect(x, y + h * .45, w, h * .55); ctx.strokeRect(x, y + h * .45, w, h * .55);
  ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.fillRect(x + w * .2, y + h * .12, w * .45, h * .08);
}
export function drawItem(ctx, name, x, y, s, t = 0, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  // тень на столе
  if (o.shadow !== false) { ctx.fillStyle = 'rgba(0,0,0,.38)'; ctx.beginPath(); ctx.ellipse(10, 150, 260, 34, 0, 0, 6.283); ctx.fill(); }
  switch (name) {
    case 'spoon': { ctx.rotate(-.35 + .03 * Math.sin(t * 1.3));
      ctx.fillStyle = SIL; ctx.beginPath(); ctx.ellipse(-150, 0, 95, 62, 0, 0, 6.283); ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
      ctx.fillStyle = SIL3; ctx.beginPath(); ctx.ellipse(-165, -12, 55, 30, -.2, 0, 6.283); ctx.fill();
      ctx.fillStyle = SIL; ctx.beginPath(); ctx.moveTo(-60, -10); ctx.quadraticCurveTo(80, -22, 230, -30); ctx.quadraticCurveTo(262, -28, 262, 0); ctx.quadraticCurveTo(262, 26, 230, 28); ctx.quadraticCurveTo(80, 20, -60, 10); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = SIL2; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(40, 0); ctx.lineTo(220, -4); ctx.stroke(); glint(ctx, -190, -24, 34, t); break; }
    case 'ring': { ctx.lineWidth = 34; ctx.strokeStyle = SIL2; ctx.beginPath(); ctx.ellipse(0, 20, 120, 70, 0, 0, 6.283); ctx.stroke(); ctx.lineWidth = 22; ctx.strokeStyle = SIL; ctx.stroke();
      ctx.fillStyle = '#bfe6ff'; ctx.beginPath(); ctx.moveTo(0, -110); ctx.lineTo(40, -60); ctx.lineTo(0, -40); ctx.lineTo(-40, -60); ctx.closePath(); ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke(); glint(ctx, 10, -80, 30, t, 1); break; }
    case 'coin': case 'dollar': case 'quarter': { const R = name === 'quarter' ? 110 : 150, sp = name === 'dollar' ? Math.cos(t * 3) : 1;
      ctx.scale(Math.max(.08, Math.abs(sp)), 1); ctx.fillStyle = SIL2; ctx.beginPath(); ctx.arc(0, 12, R, 0, 6.283); ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
      ctx.fillStyle = SIL; ctx.beginPath(); ctx.arc(0, 0, R, 0, 6.283); ctx.fill(); ctx.stroke(); ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(0, 0, R * .82, 0, 6.283); ctx.stroke();
      ctx.fillStyle = '#6a707c'; ctx.font = `900 ${Math.round(R * .5)}px Georgia, serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(name === 'quarter' ? '25¢' : name === 'dollar' ? '$1' : 'Ag', 0, 4); if (name !== 'coin') { ctx.font = `700 ${Math.round(R * .17)}px Georgia, serif`; ctx.fillText(name === 'quarter' ? '1964' : 'ONE DOLLAR', 0, R * .5); }
      glint(ctx, -R * .45, -R * .45, 30, t, 2); break; }
    case 'coins': case 'ancient': for (let i = 0; i < 14; i++) { const a = i * 2.4, r = 30 + i * 12, cx = Math.cos(a) * r * 1.6, cy = Math.sin(a) * r * .5 + 40, R = name === 'ancient' ? 58 : 50;
      ctx.fillStyle = name === 'ancient' ? (i % 3 ? '#b89a5a' : '#9a9a8e') : (i % 2 ? SIL : SIL2); ctx.beginPath(); ctx.ellipse(cx, cy, R, R * .55, 0, 0, 6.283); ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke();
      if (name === 'ancient') { ctx.fillStyle = 'rgba(40,30,20,.5)'; ctx.beginPath(); ctx.arc(cx, cy, R * .3, 0, 6.283); ctx.fill(); } } glint(ctx, -40, 10, 30, t, 3); break;
    case 'forks': for (let k = 0; k < 3; k++) { ctx.save(); ctx.translate(-120 + k * 120, 10); ctx.rotate(-.2 + k * .2); ctx.fillStyle = SIL;
      ctx.fillRect(-12, -40, 24, 230); ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.strokeRect(-12, -40, 24, 230); rr(ctx, -40, -120, 80, 90, 14, SIL, 5);
      for (let j = 0; j < 4; j++) { ctx.fillStyle = SIL; ctx.fillRect(-36 + j * 20, -210, 12, 100); ctx.strokeRect(-36 + j * 20, -210, 12, 100); } ctx.restore(); } glint(ctx, 0, -120, 30, t); break;
    case 'bars': for (let r = 0; r < 3; r++) for (let c = 0; c < 3 - r; c++) bar(ctx, -200 + c * 140 + r * 70, 40 - r * 70, 130, 90); glint(ctx, -40, -100, 30, t); break;
    case 'mountain': { const rows = 9; for (let r = 0; r < rows; r++) for (let c = 0; c < rows - r; c++) bar(ctx, -560 + c * 124 + r * 62, 120 - r * 62, 118, 70); glint(ctx, 0, -380, 50, t); glint(ctx, -260, -60, 36, t, 1.5); break; }
    case 'cube': { ctx.fillStyle = SIL; ctx.beginPath(); ctx.moveTo(-160, -160); ctx.lineTo(60, -160); ctx.lineTo(160, -230); ctx.lineTo(-60, -230); ctx.closePath(); ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
      ctx.fillStyle = SIL2; ctx.fillRect(-160, -160, 220, 300); ctx.strokeRect(-160, -160, 220, 300); ctx.fillStyle = '#7d8592'; ctx.beginPath(); ctx.moveTo(60, -160); ctx.lineTo(160, -230); ctx.lineTo(160, 70); ctx.lineTo(60, 140); ctx.closePath(); ctx.fill(); ctx.stroke(); glint(ctx, -100, -190, 40, t); break; }
    case 'calc': rr(ctx, -140, -190, 280, 380, 24, '#2c2a30'); rr(ctx, -110, -160, 220, 80, 8, '#9fc49a', 4); ctx.fillStyle = '#1c2a1a'; ctx.font = "700 46px 'Courier New', monospace"; ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
      ctx.fillText(String(Math.floor(t * 7919) % 100000).padStart(5, '8'), 95, -118); for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) rr(ctx, -110 + c * 57, -50 + r * 57, 46, 44, 8, c === 3 ? '#c8783a' : '#d8d2c4', 3); break;
    case 'cards': for (let k = 0; k < 5; k++) { ctx.save(); ctx.rotate(-.5 + k * .25); ctx.translate(0, -60); rr(ctx, -60, -150, 120, 170, 10, '#f4efe2', 4); ctx.fillStyle = k % 2 ? '#c0302a' : INK;
      ctx.font = '800 54px Georgia, serif'; ctx.textAlign = 'center'; ctx.fillText(['A', 'K', 'Q', 'J', '10'][k], 0, -60); ctx.restore(); }
      for (let k = 0; k < 6; k++) { ctx.fillStyle = ['#c0302a', '#2a5ac0', '#e8e2d2'][k % 3]; ctx.beginPath(); ctx.ellipse(170 + (k % 2) * 10, 110 - k * 14, 60, 22, 0, 0, 6.283); ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke(); } break;
    case 'cash': for (let k = 0; k < 5; k++) rr(ctx, -180 + k * 4, 60 - k * 22, 360, 90, 6, k % 2 ? '#8fb08a' : '#a8c4a0', 4); ctx.fillStyle = '#2f5a2a'; ctx.font = "900 60px Georgia, serif"; ctx.textAlign = 'center'; ctx.fillText('$', 0, -20); break;
    case 'wallet': {   // FIX_1: раскрытый кожаный бумажник, внутри пусто; из него вылетает моль
      ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.beginPath(); ctx.ellipse(0, 120, 300, 40, 0, 0, 6.283); ctx.fill();
      rr(ctx, -300, -60, 290, 190, 22, '#6e4428'); rr(ctx, 10, -60, 290, 190, 22, '#7a4c2e');
      rr(ctx, -270, -30, 230, 130, 12, '#4a2c18', 4); rr(ctx, 40, -30, 230, 130, 12, '#4a2c18', 4);
      ctx.strokeStyle = '#c8a070'; ctx.setLineDash([10, 8]); ctx.lineWidth = 3; ctx.strokeRect(-285, -45, 260, 160); ctx.strokeRect(25, -45, 260, 160); ctx.setLineDash([]);
      ctx.fillStyle = '#2a1a10'; ctx.font = "800 44px Bahnschrift, sans-serif"; ctx.textAlign = 'center'; ctx.fillText('$0', 155, 50);
      const u = (t * .7) % 1, mx = -150 + u * 220, my = -60 - u * 320; ctx.save(); ctx.translate(mx, my); ctx.rotate(Math.sin(t * 9) * .3);
      ctx.fillStyle = '#d8c8a8'; for (const sd of [-1, 1]) { ctx.beginPath(); ctx.ellipse(sd * 22, -4 - 10 * Math.abs(Math.sin(t * 18)), 26, 14, sd * .5, 0, 6.283); ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke(); }
      ctx.fillStyle = '#5a4a3a'; ctx.beginPath(); ctx.ellipse(0, 0, 10, 20, 0, 0, 6.283); ctx.fill(); ctx.restore(); break; }
    case 'drawerEmpty': {   // FIX_1: выдвинутый ящик стола — пустой, тень внутри
      ctx.fillStyle = 'rgba(0,0,0,.4)'; ctx.beginPath(); ctx.ellipse(0, 170, 380, 40, 0, 0, 6.283); ctx.fill();
      ctx.fillStyle = '#5a3a22'; ctx.beginPath(); ctx.moveTo(-330, -80); ctx.lineTo(330, -80); ctx.lineTo(380, 120); ctx.lineTo(-380, 120); ctx.closePath(); ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
      ctx.fillStyle = '#1a100a'; ctx.beginPath(); ctx.moveTo(-290, -60); ctx.lineTo(290, -60); ctx.lineTo(330, 90); ctx.lineTo(-330, 90); ctx.closePath(); ctx.fill();
      rr(ctx, -380, 100, 760, 90, 8, '#7a5232'); rr(ctx, -50, 130, 100, 26, 10, '#c9a24a', 4);
      ctx.fillStyle = 'rgba(200,180,150,.35)'; ctx.font = "800 54px Bahnschrift, sans-serif"; ctx.textAlign = 'center'; ctx.fillText('EMPTY', 0, 40); break; }
    case 'papers': for (let k = 0; k < 16; k++) {   // FIX_1: бумаги взлетают над ямой (летят вверх и кружатся)
      const u = ((t * .55 + k * .137) % 1), x = (h01k(k) - .5) * 900 + Math.sin(t * 2 + k) * 60, y = 160 - u * 700, a = t * 3 + k;
      ctx.save(); ctx.globalAlpha = Math.min(1, (1 - u) * 2.5); ctx.translate(x, y); ctx.rotate(a); ctx.scale(1, .5 + .5 * Math.abs(Math.sin(a)));
      rr(ctx, -50, -34, 100, 68, 3, k % 3 ? '#efe7d2' : '#f2d98a', 3); ctx.restore(); } break;
    case 'loan': o = { ...o, text: '230,000,000' };   // FIX_1: кредит Bache (не $1,1 млрд)
    // falls through
    case 'check': rr(ctx, -260, -110, 520, 220, 8, '#e8eadc'); ctx.fillStyle = '#2f5a2a'; ctx.font = "800 40px 'Courier New', monospace"; ctx.textAlign = 'left'; ctx.fillText('PAY TO: HUNT', -230, -40);
      ctx.font = "900 58px Bahnschrift, sans-serif"; ctx.fillText('$ ' + (o.text || '1,100,000,000'), -230, 40, 470); ctx.strokeStyle = '#1a3a8a'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(60, 85); ctx.bezierCurveTo(110, 60, 150, 110, 230, 80); ctx.stroke(); break;
    case 'radio': rr(ctx, -230, -150, 460, 300, 30, '#6a4a2c'); rr(ctx, -200, -120, 220, 240, 14, '#3a2a1a'); ctx.strokeStyle = '#8a6a4a'; ctx.lineWidth = 4;
      for (let k = 0; k < 9; k++) { ctx.beginPath(); ctx.moveTo(-190, -100 + k * 26); ctx.lineTo(10, -100 + k * 26); ctx.stroke(); }
      rr(ctx, 50, -110, 150, 70, 8, `rgba(255,${200 + 40 * Math.sin(t * 9)},120,1)`, 4); ctx.fillStyle = '#c03020'; ctx.fillRect(80 + 60 * ((t * .3) % 1), -105, 5, 60);
      for (const dy of [30, 100]) { ctx.fillStyle = '#d8c8a8'; ctx.beginPath(); ctx.arc(125, dy, 30, 0, 6.283); ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke(); } break;
    case 'phone': { const ring = Math.sin(t * 3) > 0, j = ring ? Math.sin(t * 42) * 10 : 0;   // FIX_1: дисковый телефон 70-х, звонит
      ctx.fillStyle = 'rgba(0,0,0,.4)'; ctx.beginPath(); ctx.ellipse(0, 150, 260, 34, 0, 0, 6.283); ctx.fill();
      ctx.fillStyle = '#d8c69a'; ctx.beginPath(); ctx.moveTo(-230, 140); ctx.lineTo(-170, -10); ctx.lineTo(170, -10); ctx.lineTo(230, 140); ctx.closePath(); ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
      ctx.fillStyle = '#efe2bc'; ctx.beginPath(); ctx.arc(0, 70, 78, 0, 6.283); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#2a2420'; ctx.beginPath(); ctx.arc(0, 70, 26, 0, 6.283); ctx.fill();
      for (let k = 0; k < 10; k++) { const a = -2.2 + k * .48; ctx.beginPath(); ctx.arc(Math.cos(a) * 54, 70 + Math.sin(a) * 54, 11, 0, 6.283); ctx.fillStyle = '#3a3028'; ctx.fill(); }
      ctx.save(); ctx.translate(j, -30 - Math.abs(j) * 2); ctx.rotate(j * .01); ctx.fillStyle = '#d8c69a'; ctx.beginPath(); ctx.moveTo(-250, -20); ctx.quadraticCurveTo(0, -70, 250, -20); ctx.lineTo(250, 20); ctx.lineTo(160, 20); ctx.quadraticCurveTo(0, -10, -160, 20); ctx.lineTo(-250, 20); ctx.closePath(); ctx.fill(); ctx.stroke();
      rr(ctx, -290, -30, 90, 60, 20, '#d8c69a'); rr(ctx, 200, -30, 90, 60, 20, '#d8c69a'); ctx.restore();
      if (ring) { ctx.strokeStyle = '#ffd48a'; ctx.lineWidth = 7; for (const sd of [-1, 1]) for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.arc(sd * 330, -40, 40 + k * 34, sd > 0 ? -.7 : Math.PI - .7 + 0, sd > 0 ? .7 : Math.PI + .7); ctx.stroke(); } }
      break; }
    case 'drawer': { const op = clamp(t / .8); rr(ctx, -360, -140, 720, 120, 8, '#5a3a22'); ctx.save(); ctx.translate(0, 70 * op); rr(ctx, -330, -40, 660, 200, 8, '#7a5232');
      for (let k = 0; k < 6; k++) { ctx.save(); ctx.translate(-250 + k * 100, 60); ctx.rotate(-1.4); ctx.scale(.42, .42); drawItem(ctx, k % 2 ? 'spoon' : 'forks', 0, 0, 1, t + k, { shadow: false }); ctx.restore(); } ctx.restore(); break; }
    case 'tickets': for (let k = 0; k < 18; k++) { const a = k * 2.1, r = 60 + (k * 37) % 300; ctx.save(); ctx.translate(Math.cos(a) * r * 1.7, Math.sin(a) * r * .35 + 40); ctx.rotate(a);
      rr(ctx, -60, -36, 120, 72, 4, k % 3 ? '#efe7d2' : '#f2d98a', 3); ctx.fillStyle = 'rgba(30,20,10,.5)'; ctx.fillRect(-40, -12, 80, 8); ctx.fillRect(-40, 6, 50, 8); ctx.restore(); } break;
    case 'folder': rr(ctx, -230, -150, 460, 300, 10, '#c99a4e'); ctx.fillStyle = '#f6f1e4'; ctx.fillRect(-150, -60, 300, 70); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.strokeRect(-150, -60, 300, 70); break;
    case 'contract': rr(ctx, -210, -260, 420, 520, 6, '#efe7d6'); ctx.fillStyle = 'rgba(35,26,20,.45)'; for (let k = 0; k < 9; k++) ctx.fillRect(-170, -210 + k * 44, k % 4 === 3 ? 200 : 340, 14);
      ctx.strokeStyle = '#1a3a8a'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-160, 200); ctx.bezierCurveTo(-120, 150, -60, 240, 0, 190); ctx.stroke(); break;
    case 'paperbag': ctx.fillStyle = '#c8a46a'; ctx.beginPath(); ctx.moveTo(-110, -150); ctx.lineTo(110, -150); ctx.lineTo(130, 140); ctx.lineTo(-130, 140); ctx.closePath(); ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-110, -150); ctx.lineTo(-95, -120); ctx.lineTo(-70, -150); ctx.lineTo(-45, -120); ctx.lineTo(-20, -150); ctx.lineTo(5, -120); ctx.lineTo(30, -150); ctx.lineTo(55, -120); ctx.lineTo(80, -150); ctx.lineTo(110, -150); ctx.stroke(); break;
    case 'mic': ctx.fillStyle = '#2a2a30'; ctx.fillRect(-10, -40, 20, 200); rr(ctx, -50, -170, 100, 140, 50, '#4a4a52'); ctx.strokeStyle = '#8a8a92'; ctx.lineWidth = 3; for (let k = 0; k < 5; k++) { ctx.beginPath(); ctx.moveTo(-44, -150 + k * 24); ctx.lineTo(44, -150 + k * 24); ctx.stroke(); } break;
    case 'stockphone': rr(ctx, -150, -280, 300, 560, 40, '#101218'); rr(ctx, -130, -250, 260, 480, 20, '#1a2032', 3); ctx.fillStyle = '#f1e6cc'; ctx.font = "800 46px Bahnschrift, sans-serif"; ctx.textAlign = 'center'; ctx.fillText('GME', 0, -180);
      ctx.strokeStyle = '#6fcf7a'; ctx.lineWidth = 8; ctx.beginPath(); [[-110, 120], [-60, 100], [-10, 110], [30, 40], [60, -80], [100, -40]].forEach(([a, b], i) => (i ? ctx.lineTo(a, b) : ctx.moveTo(a, b))); ctx.stroke(); break;
    case 'gusher': {   // FIX_1: фонтан нефти из вышки — струя вверх и капли вниз
      ctx.fillStyle = '#16100c'; ctx.beginPath(); ctx.moveTo(-26, 0); ctx.quadraticCurveTo(-10, -300, -40 + 10 * Math.sin(t * 7), -440); ctx.quadraticCurveTo(0, -470, 40 + 10 * Math.sin(t * 6), -440); ctx.quadraticCurveTo(10, -300, 26, 0); ctx.closePath(); ctx.fill();
      for (let k = 0; k < 40; k++) { const u = (t * .9 + k * .071) % 1, sd = (h01k(k) - .5) * 2, x = sd * 360 * u, y = -440 - 160 * Math.sin(Math.PI * Math.min(1, u * 1.3)) + 900 * u * u;
        ctx.fillStyle = k % 3 ? '#1c140e' : '#3a2a1a'; ctx.beginPath(); ctx.arc(x, y, 10 + 14 * h01k(k + 3), 0, 6.283); ctx.fill(); } break; }
    case 'emptyShelf': {   // FIX_1: пустая полка стеллажа: стойки, пустой поддон, пыль
      ctx.fillStyle = '#3a4658'; for (const sx of [-460, 440]) { ctx.fillRect(sx, -360, 40, 560); ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.strokeRect(sx, -360, 40, 560); }
      ctx.fillStyle = '#4a5668'; ctx.fillRect(-460, 60, 940, 34); ctx.strokeRect(-460, 60, 940, 34); ctx.fillRect(-460, -300, 940, 26); ctx.strokeRect(-460, -300, 940, 26);
      ctx.fillStyle = '#a8743a'; ctx.fillRect(-300, 20, 600, 40); ctx.strokeRect(-300, 20, 600, 40); for (let k = 0; k < 4; k++) { ctx.fillStyle = '#7a5428'; ctx.fillRect(-280 + k * 180, 28, 30, 30); }
      ctx.fillStyle = 'rgba(220,220,230,.25)'; for (let k = 0; k < 30; k++) { ctx.beginPath(); ctx.arc(-280 + h01k(k) * 560, 10 - h01k(k + 9) * 8, 3, 0, 6.283); ctx.fill(); } break; }
    case 'sign': break;
    default: ctx.fillStyle = SIL; ctx.beginPath(); ctx.arc(0, 0, 80, 0, 6.283); ctx.fill();
  }
  ctx.restore();
}
// T-object / 3D-spoon: предмет по словам колонки «план»
export const ITEM_OF = [[/гора слитков/, 'mountain'], [/ложк/, 'spoon'], [/кольц/, 'ring'], [/древн/, 'ancient'], [/четвертак/, 'quarter'], [/серебряный доллар/, 'dollar'],
  [/пустой стеллаж/, 'emptyShelf'], [/монеты/, 'coins'], [/монет/, 'coin'], [/вилк/, 'forks'], [/калькулятор/, 'calc'], [/телефон с акциями/, 'stockphone'], [/слитк/, 'bars']];
export const itemOf = f => { for (const [re, n] of ITEM_OF) if (re.test(f)) return n; return 'spoon'; };
