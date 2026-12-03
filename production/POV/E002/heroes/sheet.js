// Лист приёмки героев E002 на штатном риге: f=0 — виды и позы; f>=1 — шаг и поворот. QA — rigCheck.
import { theo, theoVest, dana, danaBare, marco, reyes, blinkAt } from 'engine';
import { gait } from 'engine/chars/gaits.js';
import { stepPose } from '../../kit/step.js';
import { rigCheck } from '../../kit/rigcheck.js';

const W = 1920, H = 1080, cv = document.createElement('canvas'); cv.width = W; cv.height = H; document.body.style.margin = 0; document.body.appendChild(cv);
const x = cv.getContext('2d');
const HEROES = [['THEO', theo()], ['DANA', dana()], ['MARCO', marco()], ['REYES', reyes()]], VEST = theoVest(), BARE = danaBare();
const HEAD_Y = -790, HIP_Y = -355;
function bg(a = '#e9eef0', b = '#c9d3d6') { const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, a); g.addColorStop(1, b); x.fillStyle = g; x.fillRect(0, 0, W, H); }
function txt(s, X, Y, size = 22, c = '#2a3340') { x.font = `bold ${size}px "Segoe UI", Arial`; x.textAlign = 'center'; x.fillStyle = c; x.fillText(s, X, Y); }
function put(C, X, Y, sc, pose) { x.save(); x.translate(X, Y); x.scale(sc, sc); x.fillStyle = 'rgba(0,0,0,.16)'; x.beginPath(); x.ellipse(0, -4, 130, 22, 0, 0, Math.PI * 2); x.fill(); C.draw(x, pose); x.restore(); }
const stand = (C, view, facing = 1, t = 0, over = {}) => ({ ...gait(C, 'stand', t * .25, { view, facing }), ...over });

function sheet0() {
  bg(); txt('ГЕРОИ E002 «80-Й ЭТАЖ» · ШТАТНЫЙ РИГ · ПРИЁМКА', W / 2, 40, 28);
  const cols = [['анфас', C => stand(C, 'front')], ['3/4', C => stand(C, 'threeQuarter', 1)], ['профиль', C => stand(C, 'side', 1)], ['спина', C => stand(C, 'back')],
    ['на полу', () => ({ view: 'threeQuarter', facing: 1, stance: 'floorR', arms: [{ to: [40, HIP_Y - 60] }, { to: [168, HIP_Y - 66] }] })],
    ['страх', C => stand(C, 'front', 1, 0, { eyes: 'wideS', mouth: 'O', brows: [22, .5], arms: [{ to: [-150, HEAD_Y + 60] }, { to: [150, HEAD_Y + 60] }] })],
    ['речь', C => stand(C, 'threeQuarter', -1, 0, { mouth: 'open', brows: [8, 0] })]];
  cols.forEach(([n], i) => txt(n, 170 + i * 222, 78, 20, '#5a6470'));
  HEROES.forEach(([name, C], r) => { const Y = 310 + r * 250, sc = .225; txt(name, 50, Y - 110, 22); cols.forEach(([, fn], i) => put(C, 170 + i * 222, Y, sc, fn(C))); });
  put(VEST, W - 250, 310, .225, stand(VEST, 'front')); txt('ТЕО в жилете', W - 250, 340, 17); put(VEST, W - 90, 310, .225, stand(VEST, 'back')); txt('спина', W - 90, 340, 17);
  put(BARE, W - 250, 560, .225, stand(BARE, 'threeQuarter', 1)); txt('ДАНА босиком', W - 250, 590, 17); put(BARE, W - 90, 560, .225, stand(BARE, 'side', -1)); txt('профиль', W - 90, 590, 17);
}
function anim(f) {
  const t = (f - 1) / 30; bg(); txt('ДВИЖЕНИЕ: ШАГ · ПОВОРОТ ВСЕМ ТЕЛОМ', W / 2, 40, 28);
  HEROES.forEach(([name, C], i) => { const sc = .24, ph = t * .9 + i * .2, sp = stepPose(C, ph, { view: 'side', facing: 1, stride: 210 }), span = 380, X0 = 40 + i * 470, adv = (sp.adv * sc * ph) % span;
    x.strokeStyle = 'rgba(40,50,60,.3)'; x.lineWidth = 3; x.beginPath(); x.moveTo(X0, 420); x.lineTo(X0 + span + 60, 420); x.stroke();
    const g = gait(C, 'walk', ph, { view: 'side', facing: 1 }); put(C, X0 + 40 + adv, 420, sc, { view: 'side', facing: 1, ...sp.pose, arms: g.arms, blink: blinkAt(t + i, i) ? 1 : 0 }); });
  const V = [['front', 1], ['threeQuarter', 1], ['side', 1], ['back', 1], ['side', -1], ['threeQuarter', -1]], seg = .7, k = Math.floor(t / seg) % V.length, q = (t % seg) / seg;
  HEROES.forEach(([name, C], i) => { put(C, 260 + i * 470, 900, .3, stand(C, V[k][0], V[k][1], t, { sq: q < .18 ? .05 * Math.sin(q / .18 * Math.PI) : 0 })); txt(name, 260 + i * 470, 940, 20); });
}
window.FPS = 30; window.FRAMES = 181; window.draw = f => (f === 0 ? sheet0() : anim(f));
window.QA = () => rigCheck([...HEROES, ['THEO_VEST', VEST], ['DANA_BARE', BARE]]);
if (!location.search.includes('render')) window.draw(Number(new URLSearchParams(location.search).get('f') || 0));
