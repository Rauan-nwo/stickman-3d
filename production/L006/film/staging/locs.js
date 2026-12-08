// staging/locs.js — все локации L006: id -> { L, draw, views, plane, meta }. СГЕНЕРИРОВАНО plates/gen_locs.py из plates/plates.json — руками не править
// (разметка — plates/make_plates.py, 2,5D-слои — plates/make_25d.py). Помощники локаций (вывеска, лампа, окна, стекло) — staging/extras.js.
import { makeLoc, onQuad, onQuad25 } from './kit.js';
import PL from './plates/plates.json';
import bg_garage from './plates/bg_garage.png';
import bgn_garage from './plates/bg_garage_night.png';
import R_garage from './plates/25d/garage.json';
import r_garage_far from './plates/25d/garage_far.png';
import rn_garage_far from './plates/25d/garage_far_n.png';
import r_garage_room from './plates/25d/garage_room.png';
import rn_garage_room from './plates/25d/garage_room_n.png';
import r_garage_deskTop from './plates/25d/garage_deskTop.png';
import rn_garage_deskTop from './plates/25d/garage_deskTop_n.png';
import r_garage_deskFront from './plates/25d/garage_deskFront.png';
import rn_garage_deskFront from './plates/25d/garage_deskFront_n.png';
import bg_dennys_booth from './plates/bg_dennys_booth.png';
import R_dennys_booth from './plates/25d/dennys_booth.json';
import r_dennys_booth_far from './plates/25d/dennys_booth_far.png';
import r_dennys_booth_room from './plates/25d/dennys_booth_room.png';
import r_dennys_booth_deskTop from './plates/25d/dennys_booth_deskTop.png';
import r_dennys_booth_deskFront from './plates/25d/dennys_booth_deskFront.png';
import bg_pizza_office from './plates/bg_pizza_office.png';
import bgn_pizza_office from './plates/bg_pizza_office_night.png';
import R_pizza_office from './plates/25d/pizza_office.json';
import r_pizza_office_far from './plates/25d/pizza_office_far.png';
import rn_pizza_office_far from './plates/25d/pizza_office_far_n.png';
import r_pizza_office_room from './plates/25d/pizza_office_room.png';
import rn_pizza_office_room from './plates/25d/pizza_office_room_n.png';
import r_pizza_office_deskTop from './plates/25d/pizza_office_deskTop.png';
import rn_pizza_office_deskTop from './plates/25d/pizza_office_deskTop_n.png';
import r_pizza_office_deskFront from './plates/25d/pizza_office_deskFront.png';
import rn_pizza_office_deskFront from './plates/25d/pizza_office_deskFront_n.png';
import bg_paypal_office from './plates/bg_paypal_office.png';
import bgn_paypal_office from './plates/bg_paypal_office_night.png';
import R_paypal_office from './plates/25d/paypal_office.json';
import r_paypal_office_room from './plates/25d/paypal_office_room.png';
import rn_paypal_office_room from './plates/25d/paypal_office_room_n.png';
import r_paypal_office_deskL from './plates/25d/paypal_office_deskL.png';
import rn_paypal_office_deskL from './plates/25d/paypal_office_deskL_n.png';
import r_paypal_office_deskR from './plates/25d/paypal_office_deskR.png';
import rn_paypal_office_deskR from './plates/25d/paypal_office_deskR_n.png';
import bg_dorm_pa from './plates/bg_dorm_pa.png';
import bg_illinois from './plates/bg_illinois.png';
import bg_paypal_kitchen from './plates/bg_paypal_kitchen.png';
import bg_sequoia from './plates/bg_sequoia.png';
import bg_label from './plates/bg_label.png';
import bg_ohio from './plates/bg_ohio.png';
import bg_stanford_dorm from './plates/bg_stanford_dorm.png';
import bg_dennys_parking from './plates/bg_dennys_parking.png';
import bg_pizza_stairs from './plates/bg_pizza_stairs.png';
import bg_plane from './plates/bg_plane.png';
import bg_server from './plates/bg_server.png';
import bg_windows3 from './plates/bg_windows3.png';
import bg_zoo from './plates/bg_zoo.png';
import bg_dennys_booth_rev from './plates/bg_dennys_booth_rev.png';
import bg_dennys_table_cu from './plates/bg_dennys_table_cu.png';
import bg_courtroom from './plates/bg_courtroom.png';
import bg_pizza_office_web from './plates/bg_pizza_office_web.png';
import bg_woman_apt from './plates/bg_woman_apt.png';
import bg_steve_apt from './plates/bg_steve_apt.png';
import bg_bar_street from './plates/bg_bar_street.png';
const mk = (name, src, extra) => { const L = makeLoc(src, PL[name], extra);
  const plane = (ctx, v, q, draw, alpha = 1) => { const Q = L.quad(q), w = Math.hypot(Q[1][0] - Q[0][0], Q[1][1] - Q[0][1]), h = Math.hypot(Q[3][0] - Q[0][0], Q[3][1] - Q[0][1]);
    if (v && v.rig) onQuad25(ctx, L, v, q, w, h, draw, alpha); else onQuad(ctx, v, Q, w, h, draw, alpha); };
  return { L, name, meta: PL[name], views: L.views, fsAt: L.fsAt, plane, draw: (ctx, v, t, T, o) => L.draw(ctx, v, t, T, o) }; };
export const LOC = {
  'L01-garage': mk('garage', bg_garage, { night: bgn_garage, rig25: { meta: R_garage, tex: { far: r_garage_far, room: r_garage_room, deskTop: r_garage_deskTop, deskFront: r_garage_deskFront }, night: { far: rn_garage_far, room: rn_garage_room, deskTop: rn_garage_deskTop, deskFront: rn_garage_deskFront }, trust: null } }),   // гараж Хёрли, Менло-Парк (биты 3, 4, 5)
  'L02-diner-booth': mk('dennys_booth', bg_dennys_booth, { rig25: { meta: R_dennys_booth, tex: { far: r_dennys_booth_far, room: r_dennys_booth_room, deskTop: r_dennys_booth_deskTop, deskFront: r_dennys_booth_deskFront }, night: null, trust: null } }),   // кабинка закусочной, 3 ночи (биты 1, 9, 11, 12, 14)
  'L03-pizza-office': mk('pizza_office', bg_pizza_office, { night: bgn_pizza_office, rig25: { meta: R_pizza_office, tex: { far: r_pizza_office_far, room: r_pizza_office_room, deskTop: r_pizza_office_deskTop, deskFront: r_pizza_office_deskFront }, night: { far: rn_pizza_office_far, room: rn_pizza_office_room, deskTop: rn_pizza_office_deskTop, deskFront: rn_pizza_office_deskFront }, trust: null } }),   // офис над пиццерией, Сан-Матео (биты 7–11, 13)
  'L04-paypal-office': mk('paypal_office', bg_paypal_office, { night: bgn_paypal_office, rig25: { meta: R_paypal_office, tex: { room: r_paypal_office_room, deskL: r_paypal_office_deskL, deskR: r_paypal_office_deskR }, night: { room: rn_paypal_office_room, deskL: rn_paypal_office_deskL, deskR: rn_paypal_office_deskR }, trust: null } }),   // офис PayPal, Пало-Альто, 2000 (бит 2); ночь — тот же рисунок
  'L05-dorm-pa': mk('dorm_pa', bg_dorm_pa, {  }),   // комната студента, Пенсильвания, 1999 (бит 2)
  'L06-illinois': mk('illinois', bg_illinois, {  }),   // приёмная комиссия, Иллинойс, 1997 (бит 2)
  'L07-paypal-kitchen': mk('paypal_kitchen', bg_paypal_kitchen, {  }),   // кухня офиса PayPal, 2002 (бит 2: три стаканчика)
  'L08-sequoia': mk('sequoia', bg_sequoia, {  }),   // переговорная инвесторов со стеклом (бит 7)
  'L09-label': mk('label', bg_label, {  }),   // кабинет музыкального лейбла, небоскрёбы (бит 9)
  'L10-ohio': mk('ohio', bg_ohio, {  }),   // цех труб, Огайо (бит 9)
  'L11-stanford-dorm': mk('stanford_dorm', bg_stanford_dorm, {  }),   // комната общежития Стэнфорда (бит 13)
  'L12-diner-parking': mk('dennys_parking', bg_dennys_parking, {  }),   // парковка закусочной, 3 ночи (бит 12)
  'L13-pizza-stairs': mk('pizza_stairs', bg_pizza_stairs, {  }),   // лестница из пиццерии в офис (бит 7)
  'L14-plane': mk('plane', bg_plane, {  }),   // салон самолёта, 2000 (бит 2: Маск и стюардесса)
  'L15-server': mk('server', bg_server, {  }),   // серверная (биты 8, 10)
  'L16-windows3': mk('windows3', bg_windows3, {  }),   // три окна: два особняка и общежитие (бит 13)
  'L17-zoo': mk('zoo', bg_zoo, {  }),   // зоопарк, вид камкордера 4:3 (биты 0, 5, 14) — плейт пробы 1440×1080
  'L02r-diner-booth-rev': mk('dennys_booth_rev', bg_dennys_booth_rev, {  }),   // кабинка с обратной точки: двое посетителей напротив (бит 12)
  'L02c-diner-table-cu': mk('dennys_table_cu', bg_dennys_table_cu, {  }),   // крупный план стола кабинки: тарелка (биты 1, 9, 11, 12, 14)
  'L18-courtroom': mk('courtroom', bg_courtroom, {  }),   // зал суда силуэтом (бит 13: иск на миллиард; без портретов)
  'L03w-pizza-office-web': mk('pizza_office_web', bg_pizza_office_web, {  }),   // офис над пиццерией «в паутине» (what if #3, бит 13)
  'L19-woman-apt': mk('woman_apt', bg_woman_apt, {  }),   // квартира женщины, Лос-Анджелес (бит 4: объявление, ноутбук в бак)
  'L20-steve-apt': mk('steve_apt', bg_steve_apt, {  }),   // квартира Стива, версия «вечеринка» (бит 3, сплит)
  'L21-bar-street': mk('bar_street', bg_bar_street, {  }),   // улица у бара: победный ролик (бит 12); вывеска BAR & GRILL кодом
};
export const BY_NAME = Object.fromEntries(Object.values(LOC).map(m => [m.name, m]));
