// L007 film/assets/film.js — проверочный «фильм» всех новых ассетов фильма (биты 2–13): по одной секунде на ассет, стилл — середина секунды (make.mjs).
// НЕ постановка. Плейты — с героем в масштабе (стоит на полу, кадрирование ≤ 1.6); герои — крупные кропы 1080×1080 (центральный квадрат x 420–1500):
// голова+плечи анфас / профиль / спина по тому, как герой используется, и кадр «говорит» (рот движка open); реквизит и графика — кропы или полный кадр.
// Координаты пола/стола для постановки — в PLATES ниже и в README.md.
import { priceBoard, wallClock, engraving } from 'engine/templates/gilded.js';
import { W, H, toS, plate, img, ok } from '../staging/common.js';
import { person } from '../chars_L2.js';
import * as CH from '../chars_L7.js';
import * as PR from '../props_L7.js';
import sTannery from './plates/bg_tannery.png';
import sPier from './plates/bg_pier.png';
import sLegis from './plates/bg_legislature.png';
import sErie from './plates/bg_erie.png';
import sCorr from './plates/bg_corridor.png';
import sCorbin from './plates/bg_corbin.png';
import sSub from './plates/bg_subtreasury.png';
import sComm from './plates/bg_committee.png';
import sNight from './plates/bg_goldroom_night.png';
import sHotel from './plates/bg_hotel.png';
import sStudyR from './plates/bg_study_reverse.png';
import sSalonR from './plates/bg_salon_reverse.png';

const { gildedShade, fatArms, fatLegs, farmSkirt, walkLegs, walkHands, INK, SLEEVE } = CH;
const IM = { tannery: img(sTannery), pier: img(sPier), legis: img(sLegis), erie: img(sErie), corr: img(sCorr), corbin: img(sCorbin), sub: img(sSub), comm: img(sComm),
  night: img(sNight), hotel: img(sHotel), studyR: img(sStudyR), salonR: img(sSalonR) };
const ready = () => Object.values(IM).every(ok);
const TAU = Math.PI * 2;
const vig = (ctx, k = .3) => { const g = ctx.createRadialGradient(W / 2, H / 2, H * .42, W / 2, H / 2, H * 1.05); g.addColorStop(0, 'rgba(30,14,6,0)'); g.addColorStop(1, `rgba(30,14,6,${k})`); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); };
const cropBg = (ctx, cold) => { const g = ctx.createRadialGradient(W / 2, H / 2, 60, W / 2, H / 2, 760); g.addColorStop(0, cold ? '#4a5262' : '#5a3a28'); g.addColorStop(1, cold ? '#161a22' : '#22140e'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); };
const desk = (ctx, y) => { const g = ctx.createLinearGradient(0, y, 0, H); g.addColorStop(0, '#6a2a1c'); g.addColorStop(1, '#2a0e08'); ctx.fillStyle = g; ctx.fillRect(0, y, W, H - y); ctx.fillStyle = '#3e4a2c'; ctx.fillRect(0, y, W, 16); ctx.fillStyle = INK; ctx.fillRect(0, y - 3, W, 5); };
const shY = C => C.spec.rig.sh[0][1];
const L0 = gildedShade([-1, -.6], { k: .15 }), LC = gildedShade([-1, -.5], { k: .12, cold: true });

// стоящий/идущий герой «по суставам»: person(base) → fatArms → брюки/юбка. o.walk — фаза шага (ноги рига скрыты), o.skirt — юбка
function stand(ctx, v, t, C, o, sleeve) { const walk = o.walk != null, side = o.view === 'side';
  const r = person(ctx, v, t, t, { pin: 'feet', sp: '', keys: [[0, 'neutral']], blinkOff: true, mouth: 'flat', shade: L0, ...(walk ? walkHands(C, o.walk, side) : {}), ...o, ...(walk ? { pose: { legs: [] } } : {}), only: 'base' });
  fatArms(sleeve, { w: o.armW || 28, held: o.held, heldDraw: o.heldDraw, skip: o.skipArm })(ctx, r);
  const F = toS(v, o.at), s = o.fs * (C.spec.tallK || 1) * v.k;
  if (o.skirt) farmSkirt(ctx, F, s, { col: o.legs || '#3e4a58' });
  else if (walk) walkLegs(ctx, F, s, { col: o.legs || '#2a2228', ph: o.walk, facing: o.facing ?? 1, back: o.view === 'back', side });
  else fatLegs(ctx, F, s, { col: o.legs || '#2a2228', shoe: '#141012', facing: o.facing ?? 1, back: o.view === 'back', w: 42 });
  return r; }
// бюст: голова+плечи на 1080×1080 (центр x 960); фигура крупно, ступни за кадром
const BUST = (C, fs = 2.1, hy = 470) => ({ at: [960, hy + 732 * fs * (C.spec.tallK || 1) * .985], fs });
function bust(ctx, t, C, sleeve, o = {}) { cropBg(ctx, o.cold); const v = { cx: 960, cy: 540, k: 1 }, B = BUST(C, o.fs || 2.1, o.hy || 470);
  return stand(ctx, v, t, C, { C, ...B, view: 'threeQuarter', facing: 1, shadow: false, L: { k: .4, fig: [-150, shY(C) + 300] }, R: { k: .4, fig: [150, shY(C) + 300] }, ...o }, sleeve); }

// ---------- плейты: координаты пола/стола (пиксели плейта 1920×1080) ----------
export const PLATES = {
  tannery: { v: { cx: 960, cy: 560, k: 1.06 }, floor: 'двор y 640–1060; у двери конторы (x 1230) ступени y ≈ 578', hero: [1180, 900], fs: .46 },
  pier: { v: { cx: 980, cy: 560, k: 1.08 }, floor: 'настил причала y 560–1080 по x 900–1800 (перспектива к x 1500); сходни на пароход x 1560–1700, y 420–560', hero: [1240, 1000], fs: .5 },
  legis: { v: { cx: 960, cy: 560, k: 1.06 }, floor: 'проход (зелёная дорожка) x 820–1120, y 760–1080; пюпитр крупно — левый нижний угол x 0–620, y 820–1080', hero: [980, 1000], fs: .5 },
  erie: { v: { cx: 960, cy: 560, k: 1.06 }, floor: 'ковёр y 860–1080; стол Фиска x 440–1270, столешница y ≈ 700, перед стола до y 960; угол Гулда — столик x 1720–1880, y ≈ 680', hero: [640, 1030], fs: .56 },
  corr: { v: { cx: 1000, cy: 560, k: 1.08 }, floor: 'дорожка y 700–1080 (сходится к x 660, y 690); дверь Фиска x 1370–1590, низ y ≈ 905; табличка x 1425–1525, y ≈ 590', hero: [1180, 1010], fs: .58 },
  corbin: { v: { cx: 960, cy: 560, k: 1.06 }, floor: 'ковёр y 830–1080; кресла x 650–960 и 1160–1480, сиденье y ≈ 740; полка камина x 1470–1910, y ≈ 440; дверь Дженни x 100–330, низ y ≈ 830', hero: [1080, 1000], fs: .56 },
  sub: { v: { cx: 960, cy: 560, k: 1.06 }, floor: 'камень y 830–1080; стол x 120–860, столешница y ≈ 700; решётка x 1050–1830, низ y ≈ 825; бирка на решётке x 1330–1550, y ≈ 255', hero: [1000, 1030], fs: .58 },
  comm: { v: { cx: 960, cy: 560, k: 1.06 }, floor: 'пол y 900–1080; стол комитета x 100–1290, столешница y ≈ 1300·.67 ≈ 870; кресло свидетеля x 620–830, сиденье y ≈ 990', hero: [1150, 1040], fs: .58 },
  night: { v: { cx: 960, cy: 560, k: 1.06 }, floor: 'паркет y 760–1080 (как bg_goldroom); фонтан x 720–1200, y ≈ 800; лунные полосы x 180–900, y 760–940', hero: [1340, 960], fs: .46 },
  hotel: { v: { cx: 980, cy: 560, k: 1.06 }, floor: 'пол у лестницы y 1000–1080; ступени x 600–1660 поднимаются к площадке y ≈ 560; стена под тень x 1000–1430, y 60–480; дверь номера x 1560–1740', hero: [880, 1040], fs: .54 },
  studyR: { v: { cx: 960, cy: 540, k: 1.04 }, floor: 'пол y 840–940 (за столом); дверь x 750–1050, низ y ≈ 835, стекло x 790–1000, y 225–515; край стола — низ кадра y > 935; лампа x 1700, y 900', hero: [900, 850], fs: .58 },
  salonR: { v: { cx: 960, cy: 560, k: 1.04 }, floor: 'стол (маска TABLE ниже) от y 748 к низу кадра; стулья напротив x 680–860 и 1060–1240, сиденье за столом; окна y 290–630', hero: [1150, 860], fs: .46 },
};
export const TABLE_SALONR = [[420, 748], [1240, 748], [1910, 1080], [20, 1080]];   // столешница салона, обратная точка (маска стола поверх героев)

const C = { gouldY: CH.gouldYoung(), gouldO: CH.gouldOld(), gould: CH.gould(), fisk: CH.fisk(), fiskC: CH.fiskColonel(), grant: CH.grant(), corbin: CH.corbin(), butter: CH.butterfield(),
  bout: CH.boutwell(), porter: CH.porter(), spey: CH.speyers(), garf: CH.garfield(), farm: CH.farmer69(), leupp: CH.leuppC(), clerk: CH.clerk() };
const X = Object.fromEntries(CH.EXTRA_KINDS.map(k => [k, CH.extra(k)]));
const P = (k, ctx, t, hero) => { const p = PLATES[k]; plate(ctx, IM[k], p.v); hero(ctx, p.v, t, p); vig(ctx); };

const SHOTS = [
  // ===== плейты =====
  ['plate_tannery', (c, t) => P('tannery', c, t, (c, v, t, p) => stand(c, v, t, C.gouldY, { C: C.gouldY, at: p.hero, fs: p.fs, facing: -1, shadow: true }, SLEEVE.gould))],
  ['plate_pier', (c, t) => P('pier', c, t, (c, v, t, p) => { stand(c, v, t, C.gould, { C: C.gould, at: p.hero, fs: p.fs, view: 'back', facing: 1, walk: .2, shadow: true, shade: gildedShade([1, -.5], { k: .12 }) }, SLEEVE.gould);
    stand(c, v, t, C.fisk, { C: C.fisk, at: [p.hero[0] + 200, p.hero[1] + 20], fs: p.fs, view: 'back', facing: 1, walk: .7, shadow: true }, SLEEVE.fisk); })],
  ['plate_legis', (c, t) => P('legis', c, t, (c, v, t, p) => stand(c, v, t, C.gould, { C: C.gould, at: p.hero, fs: p.fs, view: 'back', facing: 1, walk: .3, shadow: true }, SLEEVE.gould))],
  ['plate_erie', (c, t) => P('erie', c, t, (c, v, t, p) => stand(c, v, t, C.fiskC, { C: C.fiskC, at: p.hero, fs: p.fs, facing: 1, shadow: true, R: { k: 1, fig: [180, shY(C.fiskC) - 120] } }, SLEEVE.fisk))],
  ['plate_corr', (c, t) => P('corr', c, t, (c, v, t, p) => { stand(c, v, t, C.gould, { C: C.gould, at: p.hero, fs: p.fs, view: 'back', facing: 1, walk: .45, shadow: true }, SLEEVE.gould); PR.doorPlate(c, ...toS(v, [1475, 592]), .32 * v.k, 'J. FISK, Jr.'); })],
  ['plate_corbin', (c, t) => P('corbin', c, t, (c, v, t, p) => { stand(c, v, t, C.corbin, { C: C.corbin, at: p.hero, fs: p.fs, facing: -1, lean: .12, shadow: true, held: 1, heldDraw: PR.hanky() }, SLEEVE.corbin);
    CH.cameo(c, ...toS(v, [1630, 410]), .3 * v.k, { who: 'grant' }); CH.cameo(c, ...toS(v, [1760, 410]), .3 * v.k, { who: 'jennie' }); })],
  ['plate_sub', (c, t) => P('sub', c, t, (c, v, t, p) => { stand(c, v, t, C.butter, { C: C.butter, at: p.hero, fs: p.fs, facing: 1, shadow: true }, SLEEVE.butterfield); PR.grilleTag(c, ...toS(v, [1440, 258]), .45 * v.k); })],
  ['plate_comm', (c, t) => P('comm', c, t, (c, v, t, p) => stand(c, v, t, C.gouldO, { C: C.gouldO, at: p.hero, fs: p.fs, facing: -1, shadow: true, shade: LC }, SLEEVE.gould))],
  ['plate_night', (c, t) => P('night', c, t, (c, v, t, p) => stand(c, v, t, C.gould, { C: C.gould, at: p.hero, fs: p.fs, facing: -1, shadow: true, shade: LC }, SLEEVE.gould))],
  ['plate_hotel', (c, t) => P('hotel', c, t, (c, v, t, p) => { stand(c, v, t, C.fisk, { C: C.fisk, at: p.hero, fs: p.fs, view: 'back', facing: 1, walk: .6, shadow: true }, SLEEVE.fisk); CH.stokesShadow(c, ...toS(v, [1180, 470]), .8 * v.k, { a: .55 }); })],
  ['plate_studyR', (c, t) => P('studyR', c, t, (c, v, t, p) => stand(c, v, t, C.gouldO, { C: C.gouldO, at: p.hero, fs: p.fs, view: 'back', facing: 1, shadow: true }, SLEEVE.gould))],
  ['plate_salonR', (c, t) => P('salonR', c, t, (c, v, t, p) => { stand(c, v, t, C.gould, { C: C.gould, at: p.hero, fs: p.fs, facing: -1, shadow: false }, SLEEVE.gould);
    c.save(); c.beginPath(); const Q = TABLE_SALONR.map(q => toS(v, q)); c.moveTo(...Q[0]); Q.slice(1).forEach(q => c.lineTo(...q)); c.closePath(); c.clip(); plate(c, IM.salonR, v); c.restore(); })],
  // ===== герои: кропы голова+плечи, речь =====
  ['ch_corbin', (c, t) => bust(c, t, C.corbin, SLEEVE.corbin, { lean: .1, held: 1, heldDraw: PR.hanky(), R: { k: 1, fig: [120, shY(C.corbin) + 160] } })],
  ['ch_corbin_talk', (c, t) => bust(c, t, C.corbin, SLEEVE.corbin, { mouth: 'open', facing: -1 })],
  ['ch_corbin_bow', (c, t) => { cropBg(c); const v = { cx: 960, cy: 540, k: 1 }; stand(c, v, t, C.corbin, { C: C.corbin, at: [960, 1040], fs: .9, lean: .35, facing: 1, shadow: true, held: 1, heldDraw: PR.hanky(), L: { k: 1, fig: [-60, shY(C.corbin) + 280] } }, SLEEVE.corbin); }],
  ['ch_butterfield', (c, t) => bust(c, t, C.butter, SLEEVE.butterfield)],
  ['ch_butterfield_talk', (c, t) => bust(c, t, C.butter, SLEEVE.butterfield, { mouth: 'open', facing: -1 })],
  ['ch_boutwell_back', (c, t) => bust(c, t, C.bout, SLEEVE.boutwell, { view: 'back', facing: -1, held: 0, heldDraw: PR.folder(-.6), L: { k: 1, fig: [-120, shY(C.bout) + 140] } })],
  ['ch_boutwell', (c, t) => bust(c, t, C.bout, SLEEVE.boutwell, { mouth: 'open', held: 0, heldDraw: PR.folder(-.6), L: { k: 1, fig: [-120, shY(C.bout) + 140] } })],
  ['ch_porter_back', (c, t) => bust(c, t, C.porter, SLEEVE.porter, { view: 'back', facing: 1, L: { k: 1, fig: [-130, shY(C.porter) + 120] }, R: { k: 1, fig: [130, shY(C.porter) + 120] } })],
  ['ch_porter', (c, t) => bust(c, t, C.porter, SLEEVE.porter, { mouth: 'open' })],
  ['ch_speyers', (c, t) => bust(c, t, C.spey, SLEEVE.speyers, { eyes: 'wide', brows: [10, .2] })],
  ['ch_speyers_talk', (c, t) => bust(c, t, C.spey, SLEEVE.speyers, { mouth: 'shout', eyes: 'wide', brows: [10, .2], R: { k: 1, fig: [150, shY(C.spey) - 160] } })],
  ['ch_garfield', (c, t) => { cropBg(c, true); const v = { cx: 960, cy: 540, k: 1 }, B = BUST(C.garf, 1.9, 470);
    const r = person(c, v, t, t, { C: C.garf, ...B, pin: 'feet', view: 'threeQuarter', facing: 1, sp: '', keys: [[0, 'neutral']], mouth: 'open', blinkOff: true, shade: LC, only: 'base', L: { k: 1, fig: [-130, shY(C.garf) + 200] }, R: { k: 1, fig: [150, shY(C.garf) + 120] } });
    desk(c, 940); fatArms(SLEEVE.garfield, { held: 1, heldDraw: PR.paperHeld() })(c, r); }],
  ['ch_garfield_closed', (c, t) => bust(c, t, C.garf, SLEEVE.garfield, { cold: true, shade: LC, facing: -1 })],
  ['ch_farmer69', (c, t) => bust(c, t, C.farm, SLEEVE.farmer69, { held: 1, heldDraw: PR.sack(-.55), R: { k: 1, fig: [170, shY(C.farm) + 40] } })],
  ['ch_farmer69_talk', (c, t) => bust(c, t, C.farm, SLEEVE.farmer69, { mouth: 'open', facing: -1 })],
  ['ch_gould_young', (c, t) => bust(c, t, C.gouldY, SLEEVE.gould)],
  ['ch_gould_young_talk', (c, t) => bust(c, t, C.gouldY, SLEEVE.gould, { mouth: 'open', turn: .3 })],
  ['ch_gould_old', (c, t) => bust(c, t, C.gouldO, SLEEVE.gould, { shade: LC, cold: true })],
  ['ch_gould_old_talk', (c, t) => bust(c, t, C.gouldO, SLEEVE.gould, { mouth: 'open', facing: -1 })],
  ['ch_fisk_colonel', (c, t) => bust(c, t, C.fiskC, SLEEVE.fisk, { fs: 1.8, mouth: 'shoutB', eyes: 'wide', brows: [10, .2], R: { k: 1, fig: [190, shY(C.fiskC) - 150] } })],
  ['ch_fisk_colonel_full', (c, t) => { cropBg(c); stand(c, { cx: 960, cy: 540, k: 1 }, t, C.fiskC, { C: C.fiskC, at: [960, 1050], fs: .82, facing: 1, shadow: true, mouth: 'open' }, SLEEVE.fisk); }],
  ['ch_gould_back_walk', (c, t) => { cropBg(c); stand(c, { cx: 960, cy: 540, k: 1 }, t, C.gould, { C: C.gould, at: [960, 1050], fs: 1.05, view: 'back', facing: 1, walk: .25, shadow: true }, SLEEVE.gould); }],
  ['ch_gould_side_walk', (c, t) => { cropBg(c); stand(c, { cx: 960, cy: 540, k: 1 }, t, C.gould, { C: C.gould, at: [960, 1050], fs: 1.05, view: 'side', facing: 1, walk: .25, shadow: true }, SLEEVE.gould); }],
  ['ch_grant_back_walk', (c, t) => { cropBg(c); stand(c, { cx: 960, cy: 540, k: 1 }, t, C.grant, { C: C.grant, at: [960, 1050], fs: .86, view: 'back', facing: 1, walk: .7, shadow: true, held: 1, heldDraw: CH.cigar(1, t) }, SLEEVE.grant); }],
  ['ch_grant_back_seated', (c, t) => { cropBg(c); const v = { cx: 960, cy: 540, k: 1 };
    const r = person(c, v, t, t, { C: C.grant, at: [960, 1000], fs: 1.0, pin: 'seat', view: 'back', facing: -1, sp: '', shadow: false, keys: [[0, 'neutral']], shade: gildedShade([-1, -.8], { k: .1 }), armK: 1, L: { k: 1, to: [740, 880] }, R: { k: 1, to: [1180, 840] }, only: 'base' });
    desk(c, 900); fatArms(SLEEVE.grant, { held: 1, heldDraw: CH.cigar(1, t) })(c, r); }],
  ['ch_gangplank_backs', (c, t) => { cropBg(c); const v = { cx: 960, cy: 540, k: 1 }; PR.gangplank(c, 980, 1080, 1.4);
    stand(c, v, t, C.fisk, { C: C.fisk, at: [1080, 880], fs: .62, view: 'back', facing: 1, walk: .1, shadow: true }, SLEEVE.fisk); stand(c, v, t, C.gould, { C: C.gould, at: [880, 1010], fs: .7, view: 'back', facing: 1, walk: .6, shadow: true }, SLEEVE.gould); }],
  ['ch_leupp_sil', (c, t) => { cropBg(c); const v = { cx: 960, cy: 540, k: 1 }; const Cl = C.leupp;
    CH.silhouette(c, x => stand(x, v, t, Cl, { C: Cl, at: [960, 1050], fs: .78, facing: 1, shadow: false, held: 1, heldDraw: CH.cane(), R: { k: 1, fig: [150, shY(Cl) + 280] } }, SLEEVE.leupp), { k: .93, cx: 960, cy: 600, light: [-1, -.6], vest: { x: 960, y: 640, rx: 26, ry: 90 } }); }],
  ['ch_chalk_figures', (c, t) => { cropBg(c); PR.brassBoard(c, 440, 120, 1040, 840, {}); CH.chalkFigure(c, 'vanderbilt', 660, 880, 1.2); CH.chalkFigure(c, 'josie', 980, 880, 1.2); CH.chalkFigure(c, 'stokes', 1200, 880, 1.1); }],
  ['ch_jennie', (c, t) => { cropBg(c); CH.jennieHand(c, 980, 380, 1.3, { rot: .15 }); CH.cameo(c, 760, 780, 1.1, { who: 'jennie' }); CH.cameo(c, 1160, 780, 1.1, { who: 'grant' }); }],
  ['ch_jennie_door', (c, t) => { cropBg(c); c.fillStyle = '#e8b060'; c.fillRect(800, 140, 320, 860); c.fillStyle = '#3a1810'; c.fillRect(760, 110, 40, 900); c.fillRect(1120, 110, 40, 900); CH.ladyDoor(c, 960, 1000, 2.1); }],
  ['ch_stokes_shadow', (c, t) => { cropBg(c); c.fillStyle = '#d8c8a8'; c.fillRect(420, 0, 1080, 1080); CH.stokesShadow(c, 820, 900, 1.6, { a: .8 }); PR.muzzleFlash(c, 1300, 450, .6, { k: .8 }); }],
  ['ch_hands', (c, t) => { cropBg(c); CH.judgeHand(c, 980, 360, .9, { up: .4 }); CH.watchmakerHand(c, 900, 760, .9); PR.clockwork(c, 1180, 880, .5, t); }],
  ['ch_smith', (c, t) => { c.fillStyle = '#120806'; c.fillRect(0, 0, W, H); PR.forgeGlow(c, 1200, 760, 700, t); PR.anvil(c, 1080, 1000, 1); CH.smithSil(c, 820, 1000, 1.7, { hit: .2 }); PR.sparks(c, 1040, 790, 1, t); }],
  ...['worker tanner partner bailiff', 'legislator speaker lady monocle', 'fiskClerk sentry porterman messenger', 'boyMessenger grainBuyer sweeper doctor', 'mourner mournerLady'].map((g, gi) => ['ch_extras_' + (gi + 1), (c, t) => { cropBg(c);
    const ks = g.split(' '), v = { cx: 960, cy: 540, k: 1 }; ks.forEach((k, i) => { const Cx = X[k], fan = k === 'lady'; stand(c, v, t, Cx, { C: Cx, at: [520 + i * (880 / Math.max(1, ks.length - 1 || 1)), 1040], fs: .5, facing: i % 2 ? -1 : 1, shadow: true, skirt: CH.SKIRT_KINDS.has(k), legs: CH.SKIRT_KINDS.has(k) ? (k === 'lady' ? '#6a3a4a' : '#1e1a1c') : '#2a2228', mouth: i === 0 ? 'open' : 'flat', ...(fan ? { held: 1, heldDraw: PR.fanHeld(), R: { k: 1, fig: [120, shY(Cx) + 60] } } : {}) }, SLEEVE[k]); }); }]),
  ['ch_extras_crowd2', (c, t) => { cropBg(c); [[620, .9, 'top', 1, 1], [960, 1, 'bowler', -1, 0], [1300, .9, 'none', 1, 1]].forEach(([x, s, hat, pr, sh]) => CH.crowdFig(c, x, 1060, s * 1.6, { hat, prof: pr ? 1 : 2, shout: sh, open: sh, arm: .8, armSide: pr })); }],
  // ===== графика =====
  ['gr_ring', (c, t) => PR.ringDiagram(c, t, { header: 'REPORT · MARCH 1870', cleared: 1, red: [1], crossed: [6] })],
  ['gr_chain', (c, t) => PR.chainDiagram(c, t, { u: .5 })],
  ['gr_two_houses', (c, t) => { cropBg(c); PR.brassBoard(c, 150, 120, 1620, 840, {}); PR.twoHouses(c, 960, 640, 1, { win: 1, pass: 1 }); }],
  ['gr_hudson', (c, t) => { cropBg(c); PR.hudsonMap(c, 200, 140, 1520, 800, { u: .6 }); }],
  ['gr_coast', (c, t) => { cropBg(c); PR.coastMap(c, 200, 140, 1520, 800, {}); }],
  ['gr_scales', (c, t) => { cropBg(c); PR.balanceScales(c, 960, 520, 1, { tilt: 0, left: '$132 PAPER', right: '$100 GOLD', mid: '=' }); }],
  ['gr_scales_counter', (c, t) => { cropBg(c); PR.balanceScales(c, 960, 440, .9, { tilt: .6, left: 'CLAIMS', right: 'GOLD', counter: '$50–60 MILLION · CLAIMS' }); }],
  ['gr_columns', (c, t) => { cropBg(c); PR.twoColumns(c, 150, 120, 1620, 840, { la: 'CLAIMS', lb: 'GOLD IN TOWN', a: 1, b: .33, mult: '×3', block: 'TREASURY' }); }],
  ['gr_columns_real', (c, t) => { cropBg(c); PR.twoColumns(c, 150, 120, 1620, 840, { la: '$50M CLAIMS', lb: '$4M REAL', a: 1, b: .08, cb: '#d8b25a' }); }],
  ['gr_stocks', (c, t) => { cropBg(c); PR.stocksStep(c, 260, 200, 1400, 680, { u: 1 }); }],
  ['gr_opinions', (c, t) => { cropBg(c); PR.opinionColumns(c, 150, 160, 1620, 760, {}); }],
  ['gr_umbrellas', (c, t) => PR.umbrellaAnalogy(c, t, {})],
  ['gr_counters', (c, t) => { cropBg(c); PR.partnerCounter(c, 200, 200, 460, 260, 'FISK', { state: 'grow', value: '$7,000,000' }); PR.partnerCounter(c, 730, 200, 460, 260, 'GOULD', { state: 'stopped', value: '+$1,750,000' }); PR.partnerCounter(c, 1260, 200, 460, 260, 'GOULD', { state: 'dim', q: 'a small profit?' });
    PR.partnerCounter(c, 200, 600, 460, 260, 'FISK', { state: 'red', value: '−$100,000' }); PR.partnerCounter(c, 730, 600, 460, 260, 'GOULD', { state: 'off', value: '$12,000,000?' }); PR.partnerCounter(c, 1260, 600, 460, 260, 'GOULD', { state: 'total', value: '$72,000,000' }); }],
  ['gr_three_clocks', (c, t) => { cropBg(c); PR.threeClocks(c, 960, 460, 1, { active: 1, leaf: 'FRI · SEPT 24', t: 3 }); }],
  ['gr_three_clocks_corner', (c, t) => { plate(c, IM.night, PLATES.night.v); PR.threeClocks(c, 1560, 200, .36, { active: 2, t: 3 }); }],
  ['gr_route', (c, t) => { cropBg(c); PR.envelopeRoute(c, 200, 160, 1520, 760, { u: .6 }); }],
  ['gr_timer_tab', (c, t) => { cropBg(c); PR.timer60(c, 760, 560, 230, { sec: 60 }); PR.cornerTab(c, { k: 1, text: 'remember', mx: 420 }); }],
  ['gr_page_turn', (c, t) => PR.pageTurn(c, .45, x => PR.newspaperVersions(x, t, { left: 'WHAT IF · as we imagine it', right: null, drawL: (y, w, h) => { plate(y, IM.studyR, { cx: 960, cy: 540, k: w / 1920 * 1 }); } }), x => plate(x, IM.corr, PLATES.corr.v))],
  ['gr_split3', (c, t) => PR.splitScreen3(c, 3, [(x, w, h) => plate(x, IM.erie, { cx: 1500, cy: 560, k: 1.2 }), (x, w, h) => plate(x, IM.sub, { cx: 600, cy: 560, k: 1.2 }), (x, w, h) => plate(x, IM.night, { cx: 960, cy: 560, k: 1.2 })], { clocks: ['MONTHS', 'DAYS', 'MINUTES'], active: 2 })],
  ['gr_newspaper', (c, t) => PR.newspaperVersions(c, t, { title: 'A Dinner on the River', drawL: (x, w, h) => { x.scale(w / 1920, h / 1080); plate(x, IM.salonR, { cx: 960, cy: 540, k: 1 }); }, drawR: (x, w, h) => { x.scale(w / 1920, h / 1080); plate(x, IM.salonR, { cx: 960, cy: 600, k: 1.2 }); }, quote: '“like a wet blanket” — Gould', quoteSide: 'L' })],
  ...[['II.', 'THE INSIDE MAN'], ['III.', 'THE SQUEEZE'], ['IV.', 'THE STING'], ['V.', 'THE BLOW-OFF']].map(([num, name], i) => ['gr_chapter_' + (i + 2), (c, t) => { cropBg(c); PR.chapterTitle(c, 5, { num, name, at: 0 }); }]),
  ['gr_titles', (c, t) => { cropBg(c); PR.dateTitle(c, 5, { text: 'JANUARY 6, 1872 · GRAND CENTRAL HOTEL', at: 0, y: 880 }); PR.calendarLeaf(c, 520, 420, .9, { top: 'THU', big: '23', bottom: 'SEPT 1869' }); PR.calendarLeaf(c, 960, 420, .9, { top: 'AUGUST', big: '1869' }); PR.calendarLeaf(c, 1400, 420, .9, { top: 'FRI', big: '24', bottom: 'SEPT 1869' }); }],
  ['gr_attribution', (c, t) => { cropBg(c); ["by Andrews's account", 'by one estimate', 'sources disagree', 'as reported'].forEach((s, i) => PR.attribution(c, 5, s, { corner: ['tl', 'tr', 'bl', 'br'][i] })); PR.capPlate(c, 5, "Gould's version", { x: 700, y: 380 }); PR.capPlate(c, 5, 'What Grant saw', { x: 700, y: 480 }); PR.capPlate(c, 5, 'reenactment', { x: 700, y: 580 }); }],
  ['gr_boards', (c, t) => { cropBg(c); PR.boardVariant(c, priceBoard, 140, 140, 480, 330, 5, { mode: 'word', word: 'CORNER' }); PR.boardVariant(c, priceBoard, 720, 140, 480, 330, 5, { mode: 'empty' }); PR.boardVariant(c, priceBoard, 1300, 140, 480, 330, 5, { mode: 'edge' });
    PR.boardVariant(c, priceBoard, 140, 600, 480, 330, 5, { mode: 'cascade', u: 1 }); PR.boardVariant(c, priceBoard, 720, 600, 480, 330, 5, { mode: 'torn' }); PR.boardVariant(c, priceBoard, 1300, 600, 480, 330, 5, { mode: 'hinge', value: 133 }); }],
  ['gr_clocks', (c, t) => { cropBg(c, true); wallClock(c, 640, 540, 160, 11); wallClock(c, 960, 540, 160, 11 + 40 / 60); PR.pendulumClock(c, wallClock, 1320, 300, 110, 2.25, .4, {}); }],
  // ===== предметы =====
  ['pr_slates', (c, t) => { cropBg(c); PR.slateTablet(c, 960, 330, .9, { text: 'JASON GOULD', cross: 1, text2: 'JAY GOULD' }); PR.slateTablet(c, 960, 800, .9, { text: 'WHEAT · $1.40', cross: 1, text2: '77¢' }); }],
  ['pr_forge_baby', (c, t) => { cropBg(c); PR.anvil(c, 760, 760, .9); PR.hammer(c, 900, 900, .9, -.6); PR.babyBundle(c, 1240, 760, 1.1); PR.sparks(c, 700, 560, 1, 1.3); }],
  ['pr_plates_keys', (c, t) => { cropBg(c); PR.doorPlate(c, 760, 300, 1, 'GOULD'); PR.doorPlate(c, 1160, 300, 1, 'LEUPP'); PR.keyRing(c, 760, 640, 1, { rot: .2 }); PR.purse(c, 1200, 760, 1, { open: 1 }); }],
  ['pr_desk_signs', (c, t) => { cropBg(c); ['PRESIDENT · ERIE RAILWAY', 'ASST. TREASURER · NEW YORK', 'WESTERN UNION', 'UNION PACIFIC', 'ERIE RAILWAY · OFFICES', 'J. FISK, Jr.'].forEach((s, i) => PR.deskSign(c, 960, 210 + i * 150, .82, s)); }],
  ['pr_share_press', (c, t) => { cropBg(c); PR.handPress(c, 700, 960, .8, { u: .6 }); PR.shareCert(c, 1200, 420, .55, { n: 4 }); PR.rubberStamp(c, 1200, 860, .7, { down: .4, imprint: 1 }); }],
  ['pr_docs_1', (c, t) => { cropBg(c); PR.docSheet(c, 640, 540, .9, { title: 'WARRANT', lines: 7, sig: true, seal: true }); PR.docSheet(c, 1240, 540, .9, { title: 'INJUNCTION', lines: 7, sig: true, rot: -.04 }); }],
  ['pr_docs_2', (c, t) => { cropBg(c); PR.docSheet(c, 640, 540, .9, { title: 'TREASURY DEPT · TELEGRAM', titlePx: 44, text: 'SELL $4,000,000 GOLD', lines: 3, sig: true }); PR.docSheet(c, 1240, 540, .9, { hand: 'Dear General,', under: 'GOLD', lines: 5, sig: true, rot: -.03 }); }],
  ['pr_docs_3', (c, t) => { cropBg(c); PR.docSheet(c, 640, 540, .9, { hand: ' ', lines: 9, smear: true, sig: true }); PR.envelope(c, 1240, 400, .7, { seal: 1, flap: 1 }); c.save(); c.translate(1240, 400); c.rotate(-.04); c.font = '34px "Segoe Script", italic Georgia'; c.fillStyle = '#2a1a10'; c.textAlign = 'center'; c.fillText('Mrs. Corbin · New York', 0, 110); c.restore(); PR.docSheet(c, 1240, 820, .5, { title: 'No.', titlePx: 90, lines: 0, w: 500, h: 300 }); }],
  ['pr_cheques', (c, t) => { cropBg(c); PR.cheque(c, 960, 300, .9, { amount: '$10,000' }); PR.cheque(c, 960, 640, .9, { amount: '$100,000', rot: .03 }); PR.bondStack(c, 960, 930, .45); }],
  ['pr_notes', (c, t) => { cropBg(c); PR.note(c, 640, 300, .8, { text: 'BUY', hand: true }); PR.note(c, 1280, 300, .8, { text: 'SELL', hand: true }); PR.note(c, 640, 780, .8, { text: 'SELL / ALL' }); PR.note(c, 1280, 780, .8, { text: 'BUY', hand: true, torn: .7 }); }],
  ['pr_scroll_receipts', (c, t) => { cropBg(c); PR.scrollList(c, 640, 600, .8, { count: '250', marks: 8 }); PR.receipt(c, 1180, 480, .8, { text: '135', stamp: 'SETTLE AT 148', label: 'claims' }); PR.docSheet(c, 1480, 760, .5, { title: 'Yes.', titlePx: 90, lines: 0, w: 500, h: 300 }); }],
  ['pr_satchel_boat', (c, t) => { cropBg(c, true); PR.satchel(c, 640, 560, .8, { open: 1 }); PR.rowboat(c, 1220, 800, .9, t); }],
  ['pr_gangplank_medal', (c, t) => { cropBg(c); PR.gangplank(c, 760, 1000, 1); PR.medal(c, 1300, 420, 1); PR.hourglass(c, 1300, 820, .7, { u: .4 }); }],
  ['pr_hats_fans', (c, t) => { cropBg(c); PR.topHatProp(c, 640, 460, 1, { rot: -.2 }); CH.cane()(c, [880, 280], 1); PR.fanProp(c, 1240, 440, 1, {}); PR.capProp(c, 640, 860, .9); PR.shipModel(c, 1250, 960, .7); }],
  ['pr_champagne_table', (c, t) => { cropBg(c); PR.tableTop(c, 960, 680, .5, { items: [{ k: 'plate', x: -300, y: 0 }, { k: 'salt', x: 100, y: -200 }, { k: 'bread', x: 400, y: 100 }, { k: 'crumbs', x: -50, y: 250 }, { k: 'glass', x: 250, y: -300 }, { k: 'coin', x: -500, y: -250 }] }); PR.champagne(c, 560, 560, .7, { pop: .5 }); PR.glassProp(c, 1500, 560, .9, { fill: .7 }); }],
  ['pr_coins', (c, t) => { cropBg(c); PR.coin(c, 600, 380, 1, { rot: .1 }); PR.coin(c, 960, 380, 1, { rot: .25 }); PR.coin(c, 1320, 380, 1, { rot: 0, silver: 1 }); PR.coinOnThread(c, 760, 560, .9, 0); PR.coinOnThread(c, 1180, 560, .9, 0, { broken: .4 }); }],
  ['pr_treasury', (c, t) => { cropBg(c, true); PR.cashWindow(c, 600, 420, .7, { shut: .5 }); PR.grilleTag(c, 1260, 300, .7); PR.bigKey(c, 1260, 520, .9, { rot: -.2 }); PR.bullionCart(c, 1100, 960, .8); }],
  ['pr_parlour', (c, t) => { cropBg(c); PR.decanter(c, 600, 700, .9); PR.silverTray(c, 1200, 420, 1, { envelope: 1 }); PR.paperKnife(c, 1100, 700, .8); PR.paperweight(c, 1450, 800, .9); PR.coinDrawer(c, 960, 860, .6, { open: 1 }); }],
  ['pr_baize_under', (c, t) => { PR.baizeTable(c, 960, 540, 1, { under: true }); }],
  ['pr_baize_book', (c, t) => { cropBg(c); PR.baizeTable(c, 760, 960, .8); PR.bookProp(c, 1300, 640, .8); PR.bookProp(c, 1300, 1000, .6, { open: 1 }); PR.ashtray(c, 600, 560, .8, { cigarIn: 1 }); }],
  ['pr_grain_shelf', (c, t) => { cropBg(c); PR.grainSack(c, 700, 960, .9, { spill: .7 }); PR.platformScale(c, 1250, 1000, .8); PR.reportShelf(c, 1180, 420, .7, { out: 4, u: 1 }); }],
  ['pr_finale', (c, t) => { cropBg(c); PR.coffin(c, 960, 960, .9); PR.coatOnChair(c, 560, 640, .7); PR.topHatProp(c, 1450, 520, .7, { rot: 1.4 }); PR.handkerchief(c, 1450, 260, .8, t, { wave: 1 }); }],
  ['pr_shadows', (c, t) => { c.fillStyle = '#b89870'; c.fillRect(0, 0, W, H); PR.cowboyShadows(c, 960, 700, 1.3); PR.coin(c, 960, 360, .8, { rot: .1, silver: 1 }); }],
];
export const NAMES = SHOTS.map(s => s[0]);
export default {
  fps: 30, size: [W, H], options: {},
  setup() { return { duration: SHOTS.length, scenes: SHOTS.map(([id, fn], i) => ({ id, from: i, to: i + 1, look: { bloom: 0, dof: false, fogDensity: 0, vignette: 0, bg: 0x000000 },
    over: (t, f) => { if (!ready()) return; const c = f.ctx; c.save(); fn(c, t - i); c.restore(); } })) }; },
};
