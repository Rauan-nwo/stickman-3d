// L007 film/assets/audit_layers/film.js — аудит слоёв рига: каждый герой в полный рост 1080×1080 (центральный квадрат): стоя 3/4, стоя спиной, ходьба в профиль ×4 фазы,
// ходьба спиной ×2, ходьба лицом, сидя спиной (руки на столе перед собой), спиной — рука тянется вперёд, спиной — рука к шляпе, наклон+поворот головы. Сборка героя — как в постановке:
// person(only 'base') → fatArms → fatLegs / walkLegs / farmSkirt.
import { W, H, toS } from '../../staging/common.js';
import { person } from '../../chars_L2.js';
import * as CH from '../../chars_L7.js';
const { gildedShade, fatArms, fatLegs, walkLegs, walkHands, farmSkirt, INK, SLEEVE } = CH;
const L0 = gildedShade([-1, -.6], { k: .15 }), V = { cx: 960, cy: 540, k: 1 };
const bgc = (ctx) => { const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#6a4a34'); g.addColorStop(.86, '#4a3222'); g.addColorStop(.861, '#7a5a3c'); g.addColorStop(1, '#5a4028'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); };
const desk = (ctx, y) => { const g = ctx.createLinearGradient(0, y, 0, H); g.addColorStop(0, '#6a2a1c'); g.addColorStop(1, '#2a0e08'); ctx.fillStyle = g; ctx.fillRect(0, y, W, H - y); ctx.fillStyle = INK; ctx.fillRect(0, y - 3, W, 5); };
const shY = C => C.spec.rig.sh[0][1];
function stand(ctx, t, C, sleeve, o) { bgc(ctx); const walk = o.walk != null, side = o.view === 'side', fs = o.fs || .92, at = [960, 1000];
  const r = person(ctx, V, t, t, { C, at, fs, pin: 'feet', sp: '', keys: [[0, 'neutral']], blinkOff: true, mouth: 'flat', shade: L0, shadow: true, ...(walk ? walkHands(C, o.walk, side) : {}), ...o, ...(walk ? { pose: { legs: [] } } : {}), only: 'base' });
  fatArms(sleeve, { w: 28, held: o.held, heldDraw: o.heldDraw })(ctx, r);
  const F = toS(V, at), s = fs * (C.spec.tallK || 1) * V.k, legs = o.legs || '#2a2228';
  if (o.skirt) farmSkirt(ctx, F, s, { col: legs });
  else if (walk) walkLegs(ctx, F, s, { col: legs, ph: o.walk, facing: o.facing ?? 1, back: o.view === 'back', side });
  else fatLegs(ctx, F, s, { col: legs, facing: o.facing ?? 1, back: o.view === 'back', w: 42 });
  return r; }
function seat(ctx, t, C, sleeve, o) { bgc(ctx); const r = person(ctx, V, t, t, { C, at: [960, 900], fs: 1.0, pin: 'seat', sp: '', shadow: false, keys: [[0, 'neutral']], blinkOff: true, mouth: 'flat', shade: L0, armK: 1, ...o, only: 'base' });
  if (o.deskFirst) desk(ctx, 800); fatArms(sleeve, { w: 30 })(ctx, r); if (!o.deskFirst) desk(ctx, 800); }
const PH = C => [
  ['stand_tq', (c, t, C, sl, x) => stand(c, t, C, sl, { view: 'threeQuarter', facing: 1, ...x })],
  ['stand_back', (c, t, C, sl, x) => stand(c, t, C, sl, { view: 'back', facing: 1, ...x })],
  ...[0, .25, .5, .75].map(ph => ['walk_side_' + ph * 100, (c, t, C, sl, x) => stand(c, t, C, sl, { view: 'side', facing: 1, walk: ph, ...x })]),
  ...[.25, .75].map(ph => ['walk_back_' + ph * 100, (c, t, C, sl, x) => stand(c, t, C, sl, { view: 'back', facing: 1, walk: ph, ...x })]),
  ['walk_front_25', (c, t, C, sl, x) => stand(c, t, C, sl, { view: 'threeQuarter', facing: -1, walk: .25, ...x })],
  ['seat_back_desk', (c, t, C, sl, x) => seat(c, t, C, sl, { view: 'back', facing: 1, L: { k: 1, to: [860, 760] }, R: { k: 1, to: [1080, 740] }, deskFirst: true })],
  ['back_reach_front', (c, t, C, sl, x) => stand(c, t, C, sl, { view: 'back', facing: 1, R: { k: 1, fig: [30, shY(C) + 110] }, L: { k: 1, fig: [-60, shY(C) + 150] }, ...x })],
  ['back_hand_hat', (c, t, C, sl, x) => stand(c, t, C, sl, { view: 'back', facing: 1, tilt: -.08, R: { k: 1, fig: [70, shY(C) - 230] }, ...x })],
  ['tilt_turn', (c, t, C, sl, x) => stand(c, t, C, sl, { view: 'threeQuarter', facing: 1, tilt: .16, lean: .1, turn: -.3, keys: [[0, 'shock']], ...x })],
];
const HEROES = [['farmer', CH.farmer(), CH.FARMER_SLEEVE, { legs: '#4a3a2a' }], ['farmWife', CH.farmWife(), CH.FARMWIFE_SLEEVE, { skirt: true, legs: '#3e4a58' }], ['boyGould', CH.boyGould(), CH.BOY_SLEEVE, { legs: '#4a3a2a' }],
  ['broker', CH.broker(), CH.BROKER_SLEEVE, {}], ['gould', CH.gould(), SLEEVE.gould, {}], ['fisk', CH.fisk(), SLEEVE.fisk, {}], ['grant', CH.grant(), SLEEVE.grant, {}],
  ['clerk', CH.clerk(), CH.CLERK_SLEEVE, {}], ['telegrapher', CH.telegrapher(), CH.TELEG_SLEEVE, {}], ['corbin', CH.corbin(), SLEEVE.corbin, {}], ['speyers', CH.speyers(), SLEEVE.speyers, {}],
  ['farmer69', CH.farmer69(), SLEEVE.farmer69, { legs: '#4a3a2a' }], ['x_partner', CH.extra('partner'), SLEEVE.partner, {}], ['x_worker', CH.extra('worker'), SLEEVE.worker, {}], ['x_lady', CH.extra('lady'), SLEEVE.lady, { skirt: true, legs: '#6a3a4a' }],
  ['x_mourner', CH.extra('mourner'), SLEEVE.mourner, {}], ['x_sentry', CH.extra('sentry'), SLEEVE.sentry, {}], ['leupp', CH.leuppC(), SLEEVE.leupp, {}], ['julia', CH.julia(), '#2c4a3e', { skirt: true, legs: '#2c4a3e' }]];
const Cth = CH.thugC();
const MISC = [
  ['thug_tq', (c, t) => { bgc(c); CH.thug(c, V, t, { C: Cth, at: [960, 1000], fs: .8, sil: .5 }); }],
  ['thug_back', (c, t) => { bgc(c); CH.thug(c, V, t, { C: Cth, at: [960, 1000], fs: .8, sil: .5, view: 'back' }); }],
  ['thug_sil', (c, t) => { bgc(c); CH.thug(c, V, t, { C: Cth, at: [960, 1000], fs: .8, sil: .9, stepShadow: true }); }],
  ['crowd', (c, t) => { bgc(c); [[620, 'top', 0, 0], [800, 'bowler', 1, .8], [980, 'none', 2, 0], [1160, 'top', -1, .6], [1320, 'bowler', 0, 1]].forEach(([x, hat, prof, arm]) => CH.crowdFig(c, x, 1000, 1.3, { hat, prof, arm, armSide: prof < 0 ? -1 : 1 })); }],
  ['leupp_sil', (c, t) => { bgc(c); const Cl = CH.leuppC(); CH.silhouette(c, x => { const r = person(x, V, t, t, { C: Cl, at: [960, 1000], fs: .8, pin: 'feet', sp: '', keys: [[0, 'neutral']], shade: L0, only: 'base', view: 'threeQuarter', facing: 1 }); fatArms(SLEEVE.leupp, {})(x, r); fatLegs(x, toS(V, [960, 1000]), .8 * 1.08, {}); return r; }, { k: .9, cx: 960, cy: 600 }); }],
  ['rig_arms_full', (c, t) => { bgc(c); const C = CH.farmer(); person(c, V, t, t, { C, at: [760, 1000], fs: .8, pin: 'feet', sp: '', keys: [[0, 'neutral']], shade: L0, view: 'back', facing: 1 }); const C2 = CH.extra('worker'); person(c, V, t, t, { C: C2, at: [1160, 1000], fs: .8, pin: 'feet', sp: '', keys: [[0, 'talk']], shade: L0, view: 'threeQuarter', facing: -1 }); }],
];
export const SHOTS = [...HEROES.flatMap(([n, C, sl, x]) => PH(C).map(([ph, fn]) => [n + '__' + ph, (c, t) => fn(c, t, C, sl, x)])), ...MISC.map(([n, f]) => ['misc__' + n, f])];
export default { fps: 30, size: [W, H], options: {}, setup() { return { duration: SHOTS.length, scenes: SHOTS.map(([id, fn], i) => ({ id, from: i, to: i + 1, look: { bloom: 0, dof: false, fogDensity: 0, vignette: 0, bg: 0x000000 },
  over: (t, f) => { const c = f.ctx; c.save(); fn(c, t - i); c.restore(); } })) }; } };
