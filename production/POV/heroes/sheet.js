// Лист приёмки героев POV на штатном риге: f=0 — виды/стойки/эмоции; f>=1 — движение (шаг, поворот всем телом, жест, садится с рацией).
// Стойка в любом виде — gait(C, 'stand', …, { view, facing }) движка: ноги и руки строятся под вид (дальняя рука за корпусом, носки по ходу).
import { rory, ray, dee, tom, mimicOf, talkMouth, blinkAt } from 'engine';
import { gait } from 'engine/chars/gaits.js';
import { stepPose } from '../kit/step.js';
import { rigCheck, RADIO_AT } from '../kit/rigcheck.js';

const W = 1920, H = 1080, cv = document.createElement('canvas'); cv.width = W; cv.height = H; document.body.style.margin = 0; document.body.appendChild(cv);
const x = cv.getContext('2d');
const HEROES = [['RORY', rory()], ['RAY', ray()], ['DEE', dee()]], TOM = tom();
const MIMIC = mimicOf(dee);
const HEAD_Y = -790, HIP_Y = -355;
function bg(a = '#efe4cf', b = '#d6c4a4') { const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, a); g.addColorStop(1, b); x.fillStyle = g; x.fillRect(0, 0, W, H); }
function txt(s, X, Y, size = 22, c = '#3a2a30') { x.font = `bold ${size}px "Segoe UI", Arial`; x.textAlign = 'center'; x.fillStyle = c; x.fillText(s, X, Y); }
function put(C, X, Y, sc, pose) { x.save(); x.translate(X, Y); x.scale(sc, sc); x.fillStyle = 'rgba(0,0,0,.16)'; x.beginPath(); x.ellipse(0, -4, 130, 22, 0, 0, Math.PI * 2); x.fill(); C.draw(x, pose); x.restore(); }
const stand = (C, view, facing = 1, t = 0, over = {}) => ({ ...gait(C, 'stand', t * .25, { view, facing }), ...over });
// рация в кисти: маленькая, выше кисти, у щеки со стороны взгляда — глаза и рот открыты
const radioProp = { layer: 'front', draw(c, S, p) { const h = p.radioAt; if (!h) return; c.save(); c.translate(h[0], h[1]); c.fillStyle = '#2a2b33'; c.strokeStyle = S.colors.ink; c.lineWidth = 5; c.lineJoin = 'round';
  c.beginPath(); c.roundRect(-19, -84, 38, 84, 7); c.fill(); c.stroke(); c.beginPath(); c.moveTo(10, -84); c.lineTo(10, -128); c.lineWidth = 9; c.lineCap = 'round'; c.stroke(); c.fillStyle = '#58c08a'; c.fillRect(-11, -72, 22, 14); c.restore(); } };

function sheet0() {
  bg(); txt('ГЕРОИ POV · ШТАТНЫЙ РИГ · ПРИЁМКА', W / 2, 44, 30);
  const cols = [['анфас', C => stand(C, 'front')], ['3/4', C => stand(C, 'threeQuarter', 1)], ['профиль', C => stand(C, 'side', 1)], ['спина', C => stand(C, 'back')],
    ['сидя', () => ({ view: 'threeQuarter', facing: 1, stance: 'sitR', arms: [{ to: [-70, HIP_Y - 20] }, { to: [130, HIP_Y - 14] }] })],
    ['страх', C => stand(C, 'front', 1, 0, { eyes: 'wideS', mouth: 'O', brows: [22, .5], arms: [{ to: [-150, HEAD_Y + 60] }, { to: [150, HEAD_Y + 60] }] })],
    ['речь', C => stand(C, 'threeQuarter', -1, 0, { mouth: 'open', brows: [8, 0] })]];
  cols.forEach(([n], i) => txt(n, 175 + i * 232, 92, 22, '#6d5a52'));
  HEROES.forEach(([name, C], r) => { const Y = 400 + r * 300, sc = name === 'RAY' ? .27 : .28; txt(name, 52, Y - 120, 26); cols.forEach(([, fn], i) => put(C, 175 + i * 232, Y, sc, fn(C))); });
  put(TOM, W - 90, 400, .28, stand(TOM, 'front')); txt('TOM', W - 90, 440, 18); put(TOM, W - 90, 700, .28, stand(TOM, 'side', -1)); txt('TOM профиль', W - 90, 716, 16);
  x.fillStyle = 'rgba(40,20,40,.1)'; x.fillRect(W - 170, 760, 160, 300); put(MIMIC, W - 90, 1000, .28, stand(MIMIC, 'front')); txt('МИМИК-ДИ', W - 90, 1040, 18, '#7a1f2a');
}
function anim(f) {
  const t = (f - 1) / 30; bg('#e9eef0', '#c9d3d6'); txt('ДВИЖЕНИЕ: ШАГ · ПОВОРОТ ВСЕМ ТЕЛОМ · ЖЕСТ · САДИТСЯ И БЕРЁТ РАЦИЮ', W / 2, 44, 28);
  // шаг: все трое идут вправо в профиль, стопа в опоре стоит на полу
  HEROES.forEach(([name, C], i) => { const sc = .26, ph = t * .9 + i * .2, sp = stepPose(C, ph, { view: 'side', facing: 1, stride: 210 });
    const span = 560, X0 = 60 + i * 620, adv = (sp.adv * sc * ph) % span;
    x.strokeStyle = 'rgba(60,40,40,.3)'; x.lineWidth = 3; x.beginPath(); x.moveTo(X0, 330); x.lineTo(X0 + span + 60, 330); x.stroke();
    const g = gait(C, 'walk', ph, { view: 'side', facing: 1 });                                    // руки под вид: ближняя спереди, дальняя за корпусом
    put(C, X0 + 40 + adv, 330, sc, { view: 'side', facing: 1, ...sp.pose, arms: g.arms, blink: blinkAt(t + i, i) ? 1 : 0 }); });
  txt('шаг (профиль)', 160, 370, 20, '#6d5a52');
  // поворот Рэя всем телом: вид меняется вместе с ногами, руками и корпусом; на смене вида — короткий присед (перенос веса)
  const V = [['front', 1], ['threeQuarter', 1], ['side', 1], ['back', 1], ['side', -1], ['threeQuarter', -1]], seg = .7, k = Math.floor(t / seg) % V.length, q = (t % seg) / seg;
  put(HEROES[1][1], 420, 760, .3, stand(HEROES[1][1], V[k][0], V[k][1], t, { sq: q < .18 ? .05 * Math.sin(q / .18 * Math.PI) : 0, blink: blinkAt(t, 3) ? 1 : 0 })); txt('поворот всем телом', 420, 800, 20, '#6d5a52');
  // жест Ди при речи: кисть уходит в сторону и вверх от плеча, локоть вниз — без «шланга»
  const C2 = HEROES[2][1], tm = talkMouth(t, ['open', 'O', 'smile', 'flat', 'open'], 2), gk = .5 + .5 * Math.sin(t * 2.2), base = stand(C2, 'threeQuarter', -1, t);
  const arms = base.arms.map((A, i) => (i === 0 ? { ...A, to: [A.from[0] - 150 - 30 * gk, A.from[1] + 40 - 70 * gk], layer: 'front', bend: -1 } : A));
  put(C2, 820, 760, .3, { ...base, arms, mouth: tm.mouth, blink: blinkAt(t, 5) ? 1 : 0 }); txt('речь и жест', 820, 800, 20, '#6d5a52');
  // Рэй: стоит -> садится -> снимает рацию с пояса -> говорит; вторая рука лежит на бедре, рация у щеки, лицо открыто
  const C = HEROES[1][1], u = t % 6, sat = u > 1.0, lift = Math.min(1, Math.max(0, (u - 1.8) / .5)), talkOn = u > 2.5;
  C.spec.radioOut = lift > .05;
  const rest = [150, HIP_Y - 10], up = RADIO_AT, hand = [rest[0] + (up[0] - rest[0]) * lift, rest[1] + (up[1] - rest[1]) * lift];
  if (sat) { x.fillStyle = '#4f7f7a'; x.strokeStyle = '#231a20'; x.lineWidth = 4; x.beginPath(); x.rect(1262, 660, 84, 100); x.fill(); x.stroke(); }   // ящик-сиденье (в сцене — 3D)
  const pose = sat ? { view: 'threeQuarter', facing: 1, stance: 'sitR', mouth: talkOn ? talkMouth(t, ['open', 'O', 'flat'], 7).mouth : 'flat', blink: blinkAt(t, 9) ? 1 : 0,
      arms: [{ to: [-70, HIP_Y - 20] }, { to: hand, layer: 'front', bend: 1 }], held: lift > .05 ? [radioProp] : [], radioAt: hand }
    : stand(C, 'threeQuarter', 1, t, { dy: Math.max(0, u - .6) * 60 });
  put(C, 1300, 760, .3, pose); txt('садится, берёт рацию с пояса, говорит', 1300, 800, 20, '#6d5a52');
  C.spec.radioOut = false;
}
window.QA = () => rigCheck([...HEROES, ['TOM', TOM], ['MIMIC', MIMIC]]);   // node ../kit/qa.mjs out/sheet.html
// отрицательный тест проверок: испорченный герой (встроенное лицо движка, встроенные усы, короткая рука) — rigCheck обязан ругаться
window.QA_NEG = () => { const B = ray(); B.spec.face = { ...B.spec.face, draw: null, moustache: true }; B.spec.rig = { ...B.spec.rig, armL: 120 }; return rigCheck([['BROKEN', B]]); };
window.FPS = 30; window.FRAMES = 1 + 180;
window.draw = f => { x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, W, H); f === 0 ? sheet0() : anim(f); };
if (!location.search.includes('render')) window.draw(Number(new URLSearchParams(location.search).get('f') || 0));
