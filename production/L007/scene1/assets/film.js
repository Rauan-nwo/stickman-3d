// L007 scene1/assets/film.js — проверочный «фильм» ассетов сцены 1: по одной секунде на ассет, стилл — середина секунды (make.mjs).
// НЕ постановка сцены. Плейты с героем в масштабе (герой стоит на полу; кадрирование плейта ≤ 1.6) и крупные кропы героев и реквизита
// (предмет в центральном квадрате 1080×1080, x 420–1500).
import { clamp, lerp } from 'engine';
import { priceBoard } from 'engine/templates/gilded.js';
import { W, H, toS, plate, img, ok } from '../../film/staging/common.js';
import { person } from '../../film/chars_L2.js';
import { gould, gildedShade, fatArms, fatLegs, INK, broker, BROKER_SLEEVE, boyGould, BOY_SLEEVE, pail, thugC, thug, farmer, farmWife, FARMER_SLEEVE, FARMWIFE_SLEEVE, farmSkirt } from '../../film/chars_L7.js';
import { ledger, penAt, telegraphKey, tape, envelope, greenbacks, pointCounter, dateTitle, chapterTitle } from '../../film/props_L7.js';
import doorSrc from './plates/bg_golddoor.png';
import sdoorSrc from './plates/bg_studydoor.png';
import farmSrc from './plates/bg_farm.png';
import operaSrc from './plates/bg_opera.png';

const IM = { door: img(doorSrc), sdoor: img(sdoorSrc), farm: img(farmSrc), opera: img(operaSrc) };
const TAU = Math.PI * 2;
const ready = () => Object.values(IM).every(ok);
const vig = (ctx, k = .3) => { const g = ctx.createRadialGradient(W / 2, H / 2, H * .42, W / 2, H / 2, H * 1.05); g.addColorStop(0, 'rgba(30,14,6,0)'); g.addColorStop(1, `rgba(30,14,6,${k})`); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); };
const cropBg = ctx => { const g = ctx.createRadialGradient(W / 2, H / 2, 60, W / 2, H / 2, 760); g.addColorStop(0, '#5a3a28'); g.addColorStop(1, '#22140e'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); };
const desk = (ctx, y) => { const g = ctx.createLinearGradient(0, y, 0, H); g.addColorStop(0, '#6a2a1c'); g.addColorStop(1, '#2a0e08'); ctx.fillStyle = g; ctx.fillRect(0, y, W, H - y); ctx.fillStyle = '#3e4a2c'; ctx.fillRect(0, y, W, 16); ctx.fillStyle = INK; ctx.fillRect(0, y - 3, W, 5); };
const CB = broker(), CB2 = broker(), CBoy = boyGould(), CT = [thugC(), thugC(), thugC()], CF = farmer(), CW = farmWife(), CBoy2 = boyGould(), CF2 = farmer(), CW2 = farmWife(), CT2 = thugC();
const sh = (S) => S.spec.rig.sh[0][1];

// ---------- проверочные кадры ----------
// стоящий герой со всем «по суставам»: person(base) → fatArms → брюки/юбка
function stand(ctx, v, t, C, o, sleeve, legs) { const r = person(ctx, v, t, t, { pin: 'feet', sp: '', keys: [[0, 'neutral']], blinkOff: true, mouth: 'flat', ...o, only: 'base' });
  fatArms(sleeve, { w: o.armW || 28, held: o.held, heldDraw: o.heldDraw })(ctx, r);
  const F = toS(v, o.at), s = o.fs * (C.spec.tallK || 1) * v.k;
  if (legs === 'skirt') farmSkirt(ctx, F, s, { col: '#3e4a58' }); else fatLegs(ctx, F, s, { col: legs || '#2a2228', shoe: '#141012', facing: o.facing ?? 1, back: o.view === 'back', w: 42 });
  return r; }
const SHOTS = [
  // 0 — стена Gold Room с дверью: брокер стоит у двери спиной к нам (масштаб толпы зала)
  ['plate_golddoor', (ctx, t) => { const v = { cx: 960, cy: 560, k: 1.12 }; plate(ctx, IM.door, v);
    stand(ctx, v, t, CB, { C: CB, at: [1330, 960], fs: .55, view: 'back', facing: -1, shadow: true, light: [-1, -.6], shade: gildedShade([-1, -.6], { k: .15 }) }, BROKER_SLEEVE, '#3a322a'); vig(ctx); }],
  // 1 — низ двери кабинета изнутри: две пары теней ног в полосе света (как в доорInsert пробы), без людей в кадре
  ['plate_studydoor', (ctx, t) => { const v = { cx: 960, cy: 540, k: 1.0 }; plate(ctx, IM.sdoor, v);
    for (const x0 of [700, 1040]) for (const fx of [0, 100]) { const xx = x0 + fx; ctx.fillStyle = 'rgba(14,6,2,.92)'; ctx.beginPath(); ctx.roundRect(xx, 736, 80, 18, 6); ctx.fill();
      const g = ctx.createLinearGradient(0, 752, 0, 1060); g.addColorStop(0, 'rgba(14,6,2,.7)'); g.addColorStop(1, 'rgba(14,6,2,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(xx, 752); ctx.lineTo(xx + 80, 752); ctx.lineTo(xx + 150, 1060); ctx.lineTo(xx + 20, 1060); ctx.closePath(); ctx.fill(); }
    vig(ctx); }],
  // 2 — ферма: мальчик с ведром идёт к хлеву, двое взрослых спиной
  ['plate_farm', (ctx, t) => { const v = FARM_V; plate(ctx, IM.farm, v); const L = gildedShade([1, -.5], { k: .12 });
    stand(ctx, v, t, CF2, { C: CF2, at: FARM.farmer, fs: FARM.fsA, view: 'back', facing: 1, shadow: true, light: [1, -.5], shade: L }, FARMER_SLEEVE, '#4a3a2a');
    stand(ctx, v, t, CW2, { C: CW2, at: FARM.wife, fs: FARM.fsA * .94, view: 'back', facing: 1, shadow: true, light: [1, -.5], shade: L }, FARMWIFE_SLEEVE, 'skirt');
    stand(ctx, v, t, CBoy2, { C: CBoy2, at: FARM.boy, fs: FARM.fsB, view: 'side', facing: 1, shadow: true, light: [1, -.5], shade: L, held: 1, heldDraw: pail(), R: { k: 1, fig: [70, sh(CBoy2) + 250] } }, BOY_SLEEVE, '#5a4430'); vig(ctx, .25); }],
  // 3 — лестница оперы: три громилы-силуэта на ступенях, руки скрещены
  ['plate_opera', (ctx, t) => { const v = OPERA_V; plate(ctx, IM.opera, v);
    OPERA.forEach(([x, y, fs, f], i) => thug(ctx, v, t, { C: CT[i], at: [x, y], fs, facing: f, seed: i, sil: .92, shade: gildedShade([-1, -.7], { k: .12 }) })); vig(ctx); }],
  // ---- кропы 1080×1080 (центральный квадрат) ----
  ['crop_broker_side', (ctx, t) => { cropBg(ctx); const v = { cx: 960, cy: 540, k: 1 };
    const r = person(ctx, v, t, t, { C: CB, at: [800, 1180], fs: .9, pin: 'feet', view: 'side', facing: 1, sp: '', keys: [[0, 'neutral']], mouth: 'flat', blinkOff: true, lean: .12, shade: gildedShade([1, -.4], { k: .15 }), only: 'base',
      L: { k: 1, to: [1060, 830] }, R: { k: 1, to: [1170, 815] } });
    desk(ctx, 800); envelope(ctx, 1260, 860, .32, { seal: 0, flap: 1, rot: .05 }); fatArms(BROKER_SLEEVE, { w: 28 })(ctx, r); }],
  ['crop_broker_back', (ctx, t) => { cropBg(ctx); const v = { cx: 960, cy: 540, k: 1 };
    stand(ctx, v, t, CB2, { C: CB2, at: [960, 1050], fs: .9, view: 'back', facing: 1, shadow: false, shade: gildedShade([-1, -.6], { k: .15 }), L: { k: .6, fig: [-150, sh(CB2) + 300] } }, BROKER_SLEEVE, '#3a322a'); }],
  ['crop_boy', (ctx, t) => { cropBg(ctx); const v = { cx: 960, cy: 540, k: 1 };
    stand(ctx, v, t, CBoy, { C: CBoy, at: [960, 1030], fs: 1.4, view: 'threeQuarter', facing: 1, shadow: true, shade: gildedShade([1, -.5], { k: .12 }), held: 1, heldDraw: pail(), R: { k: 1, fig: [90, sh(CBoy) + 260] } }, BOY_SLEEVE, '#5a4430'); }],
  ['crop_thug', (ctx, t) => { cropBg(ctx); const v = { cx: 960, cy: 540, k: 1 }; thug(ctx, v, t, { C: CT2, at: [960, 1060], fs: .82, facing: 1, seed: 1, sil: .7, shade: gildedShade([-1, -.7], { k: .12 }) }); }],
  ['crop_farm_adults', (ctx, t) => { cropBg(ctx); const v = { cx: 960, cy: 540, k: 1 }, L = gildedShade([1, -.5], { k: .12 });
    stand(ctx, v, t, CF, { C: CF, at: [770, 1040], fs: .84, view: 'back', facing: 1, shadow: true, shade: L }, FARMER_SLEEVE, '#4a3a2a');
    stand(ctx, v, t, CW, { C: CW, at: [1150, 1040], fs: .8, view: 'back', facing: 1, shadow: true, shade: L }, FARMWIFE_SLEEVE, 'skirt'); }],
  ['crop_ledger', (ctx, t) => { cropBg(ctx); const P = ledger(ctx, 920, 780, .62, { u: 1 }); penAt(ctx, P, .6, t); }],
  ['crop_telegraph', (ctx, t) => { cropBg(ctx); desk(ctx, 640); telegraphKey(ctx, 960, 760, 1.15, { press: 1 }); tape(ctx, 1460, 950, .9, { u: 1, len: 1000 }); }],
  ['crop_envelope', (ctx, t) => { cropBg(ctx); desk(ctx, 720); envelope(ctx, 960, 560, 1.3, { seal: 1, flap: 1 }); }],
  ['crop_greenbacks', (ctx, t) => { cropBg(ctx); desk(ctx, 760); greenbacks(ctx, 960, 580, 1.6, { n: 16, fan: 1 }); }],
  ['crop_counter', (ctx, t) => { cropBg(ctx); priceBoard(ctx, 620, 230, 680, 290, t, { value: 145, label: 'GOLD' }); pointCounter(ctx, 640, 600, 640, 110, { text: '+$15,000 per point', glow: .6 }); }],
  ['crop_date_title', (ctx, t) => { cropBg(ctx); dateTitle(ctx, t, { at: -1, x: 450, y: 500 }); }],
  ['crop_chapter_title', (ctx, t) => { cropBg(ctx); chapterTitle(ctx, t, { at: -2 }); }],
];
// координаты плейтов (пиксели плейта 1920×1080) — подобраны по картинкам plates/bg_*.png
const FARM_V = { cx: 960, cy: 560, k: 1.06 }, FARM = { boy: [900, 1000], fsB: .5, farmer: [520, 905], wife: [680, 912], fsA: .42 };
const OPERA_V = { cx: 960, cy: 540, k: 1.0 }, OPERA = [[790, 850, .3, 1], [960, 806, .28, 1], [1130, 850, .3, -1]];
export const NAMES = SHOTS.map(s => s[0]);
export default {
  fps: 30, size: [W, H], options: {},
  setup() { return { duration: SHOTS.length, scenes: SHOTS.map(([id, fn], i) => ({ id, from: i, to: i + 1, look: { bloom: 0, dof: false, fogDensity: 0, vignette: 0, bg: 0x000000 },
    over: (t, f) => { if (!ready()) return; const c = f.ctx; c.save(); fn(c, t - i); c.restore(); } })) }; },
};
