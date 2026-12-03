# Монтажная лента E001 v3: реплики (номера из voice/lines.json) + паузы-события -> timeline.json { lines:{lNNN:{t,dur,who,text,words}}, ev:{name:t}, dur }
import json
L = {int(l['id'][1:]): l for l in json.load(open('voice/lines.json', encoding='utf-8'))}
P = lambda s, name: ('p', s, name); l = lambda n, gap=.35: ('l', n, gap)
S = [
 # --- ХУК
 P(.3, 'start'), l(1, 0), l(2, .25), P(1.6, 'hook_look_down'), l(3, 0), l(4, .5), P(.9, 'hook_cut'), P(4.2, 'title'), P(.4, 'title_end'),
 # --- HOUR 0
 P(2.2, 'h0'), l(5, 0), l(6, .3), P(1.0, 'scan'), l(7, .2), l(8, .3), l(9, .6), l(10, .3), l(11, .3), l(12, .3), P(1.4, 'mom_text'), P(3.2, 'typing'),
 l(13, .5), l(14, .4), P(1.0, 'tom_enters'), l(15, .6), P(4.2, 'tom_walk'),
 # --- HOUR 1
 P(1.2, 'h1'), P(1.6, 'frost_sound'), P(1.4, 'frost_look'), l(16, .2), P(2.6, 'go_window'), P(1.4, 'breath_glass'), P(1.6, 'finger'), P(1.5, 'app'), l(17, .2), l(18, .3), l(19, .4), l(20, .3), l(21, .3), l(22, .3),
 P(1.2, 'alert'), l(23, .5), l(24, .3), l(25, .5), l(26, .4), l(27, .4), l(28, .3), l(29, .3), P(1.0, 'tom_leaves'), P(1.6, 'call'), P(1.6, 'call_failed'), l(30, .2),
 # --- HOUR 1.5
 P(1.0, 'starter1'), P(1.6, 'starter2'), P(1.0, 'look_truck'), l(31, .2), P(4.2, 'tom_out'), P(1.4, 'tom_handle'), l(32, .1), P(2.6, 'tom_runs'), P(2.0, 'tom_falls'), l(33, .5), l(34, .4), l(35, .25),
 P(1.2, 'to_door'), P(.8, 'ray_hand'), l(36, .2), l(37, .4), P(1.0, 'choice1_in'), P(5.0, 'choice1'), P(.5, 'choice1_out'),
 # --- HOUR 2: пробежка
 P(.8, 'h2'), P(1.4, 'scarf'), l(38, 0), l(39, .2), P(1.2, 'lever'), P(1.8, 'door_open'), P(1.0, 'wind'), l(40, .2), P(3.0, 'run_out'), P(1.0, 'phone_dies'), l(41, .2), l(42, .3), P(2.6, 'at_tom'), P(1.6, 'syrup'), P(2.4, 'load_sled'),
 P(1.2, 'glove'), l(43, .1), l(44, .3), P(4.5, 'drag_back'), P(1.5, 'door_shut'), P(8.0, 'exhale1'), P(1.4, 'lights_half'), l(45, .4), l(46, .6),
 # --- HOUR 3: коробка
 P(1.2, 'h3'), P(2.0, 'thermo_52'), l(47, .2), l(48, .4), l(49, .4), l(50, .25), l(51, .4), l(52, .3), l(53, .2), l(54, .3), l(55, .5), P(1.4, 'ray_nods_freezer'), P(3.0, 'walk_freezer'), l(56, .3), l(57, .3), l(58, .3),
 P(6.0, 'chain_boxes'), P(2.0, 'reflect_door'), P(2.4, 'monitor'), P(3.0, 'tom_in'), P(1.5, 'shelter0'),
 # --- HOUR 4: вода
 P(1.2, 'h4'), l(59, .2), P(3.4, 'walk_water'), l(60, .2), l(61, .3), P(1.6, 'bottle_ice'), l(62, .3), l(63, .3), l(64, .3), l(65, .3), l(66, .6), P(3.0, 'load_water'), P(1.6, 'ray_looks_up'), l(67, .2), l(68, .25), l(69, .4), l(70, .4), P(3.2, 'push_cart'),
 # --- HOUR 5: долина
 P(1.2, 'h5'), P(1.6, 'lighter'), P(2.4, 'candles'), P(2.6, 'shelter_rise'), l(71, .2), l(72, .4), l(73, .6), l(74, .3), l(75, .3), P(1.8, 'ray_jacket'), P(1.6, 'kid_text'), l(76, .4), l(77, .4), l(78, .6), l(79, .3), l(80, .3),
 P(1.6, 'mom_msg'), P(2.4, 'not_delivered'), l(81, .2), l(82, .4), l(83, .5), l(84, .5), l(85, .3), P(2.6, 'valley_end'),
 # --- HOUR 6: спринклер
 P(.6, 'pop'), P(1.6, 'alarm'), l(86, .1), P(1.4, 'h6'), P(3.6, 'door_out6'), P(2.4, 'see_sprinkler'), P(3.0, 'run_front'), P(1.6, 'slip'), l(87, .3), l(88, .4), l(89, .3), l(90, .3), P(1.6, 'thermo_36'), l(91, .3), l(92, .4), P(2.2, 'exhale6'),
 # --- HOUR 7: пропан
 P(1.2, 'h7'), P(2.4, 'dee_tank'), l(93, .2), l(94, .3), l(95, .3), l(96, .5), P(2.4, 'valve'), l(97, .2), l(98, .3), l(99, .25), P(1.6, 'dee_charcoal'), l(100, .2), l(101, .3), l(102, .25), l(103, .3),
 P(.8, 'choice2_in'), P(5.0, 'choice2'), P(.5, 'choice2_out'),
 # --- HOUR 8–9: ждать
 P(2.4, 'take_bag'), P(1.0, 'h8'), P(1.8, 'in_box8'), l(104, .2), l(105, .3), l(106, .8), l(107, .4), l(108, .5), l(109, .4), P(1.6, 'blink1'), P(1.6, 'blink1_open'), l(110, .6), l(111, .3), l(112, .7), l(113, .3),
 P(2.4, 'dee_leaves'), P(1.6, 'blink2'), P(1.4, 'thud'), l(114, .3), l(115, .4), P(1.8, 'blink3'), P(2.6, 'h9'), P(2.4, 'eyes_heavy'),
 # --- HOUR 9: воздух
 P(1.0, 'knock1'), P(1.0, 'knock2'), P(1.8, 'woozy_open'), P(2.0, 'tom_points'), P(2.2, 'see_pan'), l(116, .2), P(2.2, 'shake_dee'), l(117, .2), P(1.2, 'look_ray'), l(118, .2), l(119, .4), l(120, .6),
 P(1.8, 'hand_on_handle'), l(121, .2), l(122, .25), l(123, .5), l(124, .3), l(125, .9), P(6.0, 'silence'), P(1.2, 'door_rip'), P(2.0, 'wind_in'), l(126, .2), P(2.0, 'dee_coughs'), l(127, .4), l(128, .8), P(1.6, 'choice3_in'), P(5.0, 'choice3'), P(.5, 'choice3_out'),
 # --- HOUR 10: кульминация
 P(.8, 'h10'), P(1.4, 'step_out'), l(129, .1), l(130, .3), P(5.0, 'cross_ice'), P(2.0, 'water_aisle'), P(1.2, 'slip2'), l(131, .2), P(4.0, 'run_mid'), P(1.2, 'crack'), l(132, .5), P(4.5, 'to_aisle9'), P(6.0, 'grab_bags'), P(1.4, 'phone_off'), P(2.0, 'dark'), l(133, .2), l(134, .3),
 P(20.0, 'blind_walk'), l(135, 0), P(4.0, 'see_candle'), P(2.4, 'pulled_in'), P(1.6, 'door_shut10'), l(136, .6), l(137, .4), l(138, .6), l(139, .3), P(3.0, 'exhale10'),
 # --- HOUR 12: утро
 P(2.0, 'blink_morning'), P(2.4, 'grey_light'), P(2.0, 'phone_alive'), P(1.2, 'h12'), l(140, .2), l(141, .5), l(142, .3), P(2.2, 'ray_opens'), l(143, .2), l(144, .25), l(145, .7), l(146, .3), P(2.0, 'dee_laughs'),
 # --- развязка
 P(1.6, 'tom_sits'), l(147, .2), l(148, .4), l(149, .5), l(150, .25), l(151, .5), l(152, .3), P(2.6, 'tom_types'), l(153, .3), l(154, .3), l(155, .2), l(156, .6), P(2.0, 'end_talk'),
 # --- финал
 P(1.6, 'delivered'), P(3.2, 'mom_reply'), P(1.0, 'phone_dark'), P(9.0, 'end_cards'), P(1.2, 'end_theme'), P(0, 'end'),
]
t, lines, ev = 0.0, {}, {}
for it in S:
    if it[0] == 'p': ev[it[2]] = round(t, 2); t += it[1]
    else: x = L[it[1]]; t += it[2]; lines[x['id']] = {'t': round(t, 2), 'dur': x['dur'], 'who': x['who'], 'text': x['text'].replace('... ', '…').strip(), 'words': x['words']}; t += x['dur']
json.dump({'lines': lines, 'ev': ev, 'dur': round(t, 2)}, open('timeline.json', 'w', encoding='utf-8'), ensure_ascii=False)
mm = lambda s: f'{int(s // 60)}:{s % 60:04.1f}'
print('длина', mm(t), '| речь', round(sum(v['dur'] for v in lines.values())), 'с')
for k in ['title', 'h0', 'h1', 'starter1', 'choice1', 'h2', 'h3', 'h4', 'h5', 'pop', 'h7', 'choice2', 'h8', 'knock1', 'silence', 'choice3', 'h10', 'blink_morning', 'tom_sits', 'delivered', 'end_cards']: print(f'  {k:14s}{mm(ev[k])}')
