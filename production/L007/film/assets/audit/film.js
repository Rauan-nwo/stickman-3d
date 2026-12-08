// L007 film/assets/audit/film.js — аудит героев крупно: кропы 1080×1080 голова+плечи (центральный квадрат x 420–1500), по секунде на кроп.
// Фазы: анфас / говорит (open, O) / 3/4 влево / 3/4 вправо / профиль / поворот позы (turn −.45) / спина; у Спейерса — крик. Группа arms — светлые рукава в кадре.
import { W, H, toS } from '../../staging/common.js';
import { person } from '../../chars_L2.js';
import * as CH from '../../chars_L7.js';
const { gildedShade, fatArms, INK, SLEEVE } = CH;
const L0 = gildedShade([-1, -.6], { k: .15 });
const cropBg = (ctx) => { const g = ctx.createRadialGradient(W / 2, H / 2, 60, W / 2, H / 2, 760); g.addColorStop(0, '#5a3a28'); g.addColorStop(1, '#22140e'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); };
const desk = (ctx, y) => { const g = ctx.createLinearGradient(0, y, 0, H); g.addColorStop(0, '#6a2a1c'); g.addColorStop(1, '#2a0e08'); ctx.fillStyle = g; ctx.fillRect(0, y, W, H - y); ctx.fillStyle = INK; ctx.fillRect(0, y - 3, W, 5); };
const shY = C => C.spec.rig.sh[0][1];
const V = { cx: 960, cy: 540, k: 1 };
function bust(ctx, t, C, sleeve, o = {}) { cropBg(ctx); const fs = o.fs || 2.0, hy = o.hy || 500, tk = C.spec.tallK || 1;
  const r = person(ctx, V, t, t, { C, at: [960, hy + 732 * fs * tk * .985 + (C.spec.childDy || 0) * fs * tk * 0], fs, pin: 'feet', sp: '', keys: [[0, 'neutral']], blinkOff: true, mouth: 'flat', shade: L0, shadow: false,
    L: { k: .4, fig: [-150, shY(C) + 300] }, R: { k: .4, fig: [150, shY(C) + 300] }, ...o, only: 'base' });
  fatArms(sleeve, { w: o.armW || 28 })(ctx, r); if (o.garter) CH.clerkGarter(ctx, r); return r; }
const HEROES = [
  ['corbin', CH.corbin(), SLEEVE.corbin, 1], ['butterfield', CH.butterfield(), SLEEVE.butterfield, 0], ['boutwell', CH.boutwell(), SLEEVE.boutwell, 1], ['porter', CH.porter(), SLEEVE.porter, 1],
  ['speyers', CH.speyers(), SLEEVE.speyers, 0, 1], ['garfield', CH.garfield(), SLEEVE.garfield, 0], ['farmer69', CH.farmer69(), SLEEVE.farmer69, 0], ['farmer', CH.farmer(), CH.FARMER_SLEEVE, 1],
  ['gouldYoung', CH.gouldYoung(), SLEEVE.gould, 1], ['gouldOld', CH.gouldOld(), SLEEVE.gould, 1], ['broker', CH.broker(), CH.BROKER_SLEEVE, 1], ['clerk', CH.clerk(), CH.CLERK_SLEEVE, 1],
  ['telegrapher', CH.telegrapher(), CH.TELEG_SLEEVE, 1], ['boyGould', CH.boyGould(), CH.BOY_SLEEVE, 1], ['julia', CH.julia(), '#2c4a3e', 1],
  ['ref_gould', CH.gould(), SLEEVE.gould, 1], ['ref_fisk', CH.fisk(), SLEEVE.fisk, 1],
];
const PH = (shout) => [['front', { view: 'front' }], ['talk_open', { view: 'front', mouth: 'open' }], shout ? ['shout', { view: 'threeQuarter', facing: 1, mouth: 'shout', eyes: 'wide', brows: [10, .2] }] : ['talk_O', { view: 'threeQuarter', facing: 1, mouth: 'O' }],
  ['tq_left', { view: 'threeQuarter', facing: -1 }], ['tq_right', { view: 'threeQuarter', facing: 1, mouth: 'open' }], ['side', { view: 'side', facing: 1 }], ['turn_pose', { view: 'front', turn: -.45, mouth: 'open' }],
  ['side_left', { view: 'side', facing: -1, mouth: 'open' }], ['back', { view: 'back', facing: 1 }]];
const Ccl = CH.clerk(), Ctg = CH.telegrapher(), Cfc = CH.extra('fiskClerk'), Cf69 = CH.farmer69(), Cboy = CH.boyGould();
const seated = (ctx, t, C, sleeve, o) => { cropBg(ctx); const r = person(ctx, V, t, t, { C, at: [960, 1010], fs: 1.0, pin: 'seat', sp: '', shadow: false, keys: [[0, 'neutral']], blinkOff: true, mouth: 'flat', shade: L0, armK: 1, ...o, only: 'base' });
  desk(ctx, 900); fatArms(sleeve, { w: o.w || 30 })(ctx, r); if (o.garter) CH.clerkGarter(ctx, r); };
const ARMS = [
  ['clerk_seat', (c, t) => seated(c, t, Ccl, CH.CLERK_SLEEVE, { view: 'threeQuarter', facing: 1, L: { k: 1, to: [760, 900] }, R: { k: 1, to: [1180, 880] }, garter: true })],
  ['teleg_seat_back', (c, t) => seated(c, t, Ctg, CH.TELEG_SLEEVE, { view: 'back', facing: 1, L: { k: 1, to: [740, 890] }, R: { k: 1, to: [1200, 860] } })],
  ['clerk_over62', (c, t) => { cropBg(c); const r = person(c, V, t, t, { C: Ccl, at: [1500, 1900], fs: 1.3, pin: 'feet', view: 'back', facing: -1, sp: '', shadow: false, keys: [[0, 'neutral']], shade: L0, L: { k: 1, to: [760, 520] }, R: { k: .3, fig: [150, shY(Ccl) + 300] }, only: 'base' }); fatArms(CH.CLERK_SLEEVE, { w: 62 })(c, r); CH.clerkGarter(c, r); }],
  ['teleg_stand', (c, t) => bust(c, t, Ctg, CH.TELEG_SLEEVE, { fs: 1.0, hy: 300, view: 'threeQuarter', facing: -1, armW: 30, R: { k: 1, fig: [190, shY(Ctg) - 60] }, L: { k: 1, fig: [-170, shY(Ctg) + 220] } })],
  ['fiskClerk_stand', (c, t) => bust(c, t, Cfc, SLEEVE.fiskClerk, { fs: 1.0, hy: 300, view: 'threeQuarter', facing: 1, R: { k: 1, fig: [180, shY(Cfc) - 200] }, L: { k: 1, fig: [-150, shY(Cfc) + 260] } })],
  ['farmer69_stand', (c, t) => bust(c, t, Cf69, SLEEVE.farmer69, { fs: 1.0, hy: 300, view: 'threeQuarter', facing: 1, R: { k: 1, fig: [180, shY(Cf69) + 60] }, L: { k: 1, fig: [-150, shY(Cf69) + 260] } })],
  ['boy_stand', (c, t) => bust(c, t, Cboy, CH.BOY_SLEEVE, { fs: 1.3, hy: 360, view: 'threeQuarter', facing: 1, armW: 26, R: { k: 1, fig: [150, shY(Cboy) + 60] }, L: { k: 1, fig: [-130, shY(Cboy) + 240] } })],
  ['clerk_small', (c, t) => bust(c, t, Ccl, CH.CLERK_SLEEVE, { fs: .6, hy: 420, view: 'threeQuarter', facing: 1, garter: true, R: { k: 1, fig: [180, shY(Ccl) - 100] }, L: { k: 1, fig: [-150, shY(Ccl) + 260] } })],
  ['teleg_front', (c, t) => bust(c, t, Ctg, CH.TELEG_SLEEVE, { view: 'front', mouth: 'open' })],
];
export const SHOTS = [...HEROES.flatMap(([n, C, sl, back, shout]) => PH(shout).filter(q => back || q[0] !== 'back').map(([ph, o]) => [n + '__' + ph, (c, t) => bust(c, t, C, sl, o)])), ...ARMS.map(([n, f]) => ['arms__' + n, f])];
if (typeof globalThis.document !== 'undefined') globalThis.__AUDIT_NAMES = SHOTS.map(s => s[0]);
export default { fps: 30, size: [W, H], options: {}, setup() { return { duration: SHOTS.length, scenes: SHOTS.map(([id, fn], i) => ({ id, from: i, to: i + 1, look: { bloom: 0, dof: false, fogDensity: 0, vignette: 0, bg: 0x000000 },
  over: (t, f) => { const c = f.ctx; c.save(); fn(c, t - i); c.restore(); } })) }; } };
