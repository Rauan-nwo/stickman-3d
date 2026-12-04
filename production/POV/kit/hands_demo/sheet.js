// Лист приёмки рук героя-зрителя: f = 0 — все позы (левая и правая); f ≥ 1 — движение по ключам (появление, смена поз, дрожь, дыхание).
import { POSES, drawHand, drawHands, handsAt } from '../hands.js';
const W = 1920, H = 1080, cv = document.createElement('canvas'); cv.width = W; cv.height = H; document.body.style.margin = 0; document.body.appendChild(cv); const g = cv.getContext('2d');
const hc = document.createElement('canvas'); hc.width = W; hc.height = H; const hg = hc.getContext('2d');
const bg = () => { const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#2b3a55'); gr.addColorStop(1, '#141c2c'); g.fillStyle = gr; g.fillRect(0, 0, W, H); };
const txt = (s, x, y, px = 24, c = '#e6ecf7') => { g.font = `bold ${px}px "Segoe UI", Arial`; g.textAlign = 'center'; g.fillStyle = c; g.fillText(s, x, y); };
const NAMES = { edge: 'edge — ребром', edgeGrip: 'edgeGrip — держит ребром', claw: 'claw — схватить', open: 'open — упереться, толкнуть', relax: 'relax — покой', grip: 'grip — держит', fist: 'fist — кулак', point: 'point — указать', pinch: 'pinch — щепоть', palm: 'palm — своя ладонь', cup: 'cup — лодочкой', count1: '1', count2: '2', count3: '3', count4: '4', count5: '5', thumbUp: 'thumbUp' };
function sheet0() { bg(); txt('РУКИ ГЕРОЯ-ЗРИТЕЛЯ · ВСЕ ПОЗЫ · левая (правая — зеркально)', W / 2, 44, 30);
  Object.keys(POSES).forEach((n, i) => { const x = 150 + (i % 6) * 320, y = 330 + Math.floor(i / 6) * 330; g.save(); g.translate(x, y); g.scale(.52, .52); drawHand(g, POSES[n], { side: -1 }); g.translate(300, 0); drawHand(g, POSES[n], { side: 1 }); g.restore(); txt(NAMES[n], x + 78, y + 40, 19); }); }
const K = [
  [0.0, { L: null, R: null }],
  [0.4, { L: { pose: 'relax', at: [.3, .98] }, R: { pose: 'relax', at: [.7, .98] } }],
  [1.6, { L: { pose: 'open', at: [.33, .86] }, R: { pose: 'open', at: [.6, .86] } }],              // упёрся в дверь
  [3.0, { L: { pose: 'grip', at: [.44, .8], rot: .15 }, R: { pose: 'relax', at: [.72, 1.0] } }],   // взялся за ручку
  [4.4, { L: { pose: 'point', at: [.4, .82] }, R: { pose: 'relax', at: [.72, 1.0] } }],
  [5.6, { L: { pose: 'palm', at: [.33, .9] }, R: { pose: 'palm', at: [.67, .9] } }],             // смотрит на ладони
  [6.8, { L: { pose: 'count3', at: [.38, .9] }, R: null }],
  [8.0, { L: { pose: 'fist', at: [.34, .95], tremble: 1 }, R: { pose: 'fist', at: [.66, .95], tremble: 1 } }],   // страх: кулаки дрожат
  [9.4, { L: { pose: 'edgeGrip', at: [.38, .8] }, R: { pose: 'edgeGrip', at: [.62, .8] } }],            // держит коробку двумя руками             // скотч
  [10.6, { L: null, R: null }],
];
function anim(f) { const t = (f - 1) / 30; bg(); txt('ДВИЖЕНИЕ: появление · дверь · ручка · палец · ладони · счёт · кулаки дрожат · щепоть · уход', W / 2, 44, 26);
  g.fillStyle = '#6b4a36'; g.fillRect(820, 180, 300, 560); g.fillStyle = '#d8dbe2'; g.fillRect(1070, 440, 26, 70);                       // условная дверь
  drawHands(hg, W, H, handsAt(K, t), { t, breath: t > 7.6 && t < 9.4 ? 1 : 0, sway: [.006 * Math.sin(t * 1.3), .003 * Math.sin(t * .9)] }); g.drawImage(hc, 0, 0); }
window.FPS = 30; window.FRAMES = 331; window.draw = f => (f === 0 ? sheet0() : anim(f));
if (!location.search.includes('render')) window.draw(Number(new URLSearchParams(location.search).get('f') || 0));
