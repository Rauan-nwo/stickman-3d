# Монтажная лента E002 v2 «отец и сын»: реплики (номера из voice2/lines.json) + паузы-события -> timeline_v2.json { lines, ev, dur }
# Пока озвучки нет, длительности реплик прикидываются по словам (то же, что в timeline.py).
import json, os, re
if os.path.exists('voice2/lines.json'): L = {int(l['id'][1:]): l for l in json.load(open('voice2/lines.json', encoding='utf-8'))}
else:
    L, n = {}, 0; print('ВНИМАНИЕ: voice2/lines.json нет — длительности прикинуты по словам')
    for ln in open('script_v2.md', encoding='utf-8'):
        ln = ln.strip()
        if ln.startswith('## Что поменялось'): break
        m = re.match(r'^(SAM \(YOU\)|THEO|DANA|MIA|911|REYES|ROSA): (.+)$', ln)
        if m: n += 1; L[n] = {'id': f'l{n:03d}', 'who': m.group(1).split()[0], 'text': m.group(2), 'dur': round(.5 + .38 * len(m.group(2).split()), 2), 'words': []}
P = lambda s, name: ('p', s, name); l = lambda n, gap=.35: ('l', n, gap)
S = [
 # --- 0:00 · FLOOR 80 · пять минут (реальное время)
 P(.3, 'start'), P(2.4, 'walk_in'), P(1.6, 'text_friend'), l(1, 0), P(2.2, 'to_desk'), l(2, .2), l(3, .3), l(4, .3), l(5, .3), l(6, .4), l(7, .5),
 P(1.4, 'theo_freeze'), P(1.6, 'card_pocket'), l(8, .1), P(1.2, 'beat'),
 P(1.0, 'thump'), P(1.6, 'coffee'), P(3.0, 'pa'), P(2.4, 'to_window'), P(2.6, 'look_down'), l(9, .2), P(2.4, 'title'), P(.4, 'title_end'),
 # --- FLOOR 80 · инструкция
 P(.4, 'lobby'), P(1.6, 'dana_button'), l(10, 0), P(.3, 'rule1'), P(1.4, 'dial'), P(1.4, 'ring'), l(11, 0), l(12, .3), l(13, .3), l(14, .3), l(15, .3), P(.6, 'theo_relief'), l(16, .2), l(17, .3), l(18, .3), P(.2, 'rule2'), P(2.0, 'to_plan'),
 P(1.6, 'photo_plan'), P(2.4, 'plan_tower'), P(1.2, 'landline_ring'), P(2.6, 'to_landline'), l(19, 0), P(1.0, 'pickup'), l(20, .4), l(21, .3), l(22, .4), l(23, .3), P(1.4, 'mia_dot'), l(24, .3), l(25, .3), l(26, .3), l(27, .3), P(1.2, 'theo_stare'), l(28, .3), l(29, .4), l(30, .3),
 # --- выбор 1 без остановки
 P(6.0, 'choice1'), P(.3, 'choice1_end'), l(31, 0), P(1.6, 'to_doorA'), l(32, .2), P(.6, 'dana_stays'), l(33, .2), P(1.0, 'doorA'),
 # --- лестница A
 P(.6, 'stairA'), P(1.2, 'lock_click'), l(34, .2), l(35, .2), P(.2, 'rule3'), P(2.0, 'lean'), P(3.4, 'look_down_well'), l(36, 0), l(37, .3), P(.8, 'descend'), P(2.0, 'crowd'), P(2.0, 'catch'),
 l(38, .6), l(39, .3), l(40, .4), l(41, .4), l(42, .4), P(2.4, 'silence_steps'), P(.4, 'f72'), P(2.4, 'reyes_steps'), P(1.4, 'reyes_in'), l(43, 0), l(44, .2), l(45, .3), l(46, .3), P(2.0, 'reyes_up'), l(47, .2), l(48, .4),
 # --- 70-й и лестница B
 P(.6, 'f70'), P(3.0, 'f70_walk'), P(1.0, 'theo_doors'), l(49, .2), l(50, .3), P(5.0, 'f70_cross'), P(.4, 'stairB'), P(2.0, 'doorB_pull'), l(51, .2), P(.2, 'rule4'), P(4.0, 'down_fast'),
 P(1.4, 'theo_turns'), l(52, 0), l(53, .3), l(54, .4), P(4.0, 'sam_eats'), l(55, .6), l(56, .5), l(57, .4), P(2.0, 'quiet'), P(1.0, 'dana_text'), P(2.4, 'dana_text_end'),
 P(2.8, 'f67'), P(1.2, 'glass'), P(2.4, 'heat'), l(58, .3), P(1.4, 'door_slam'), P(2.4, 'smoke_rises'), l(59, .2), P(1.4, 'try67'), P(1.0, 'theo_cough'), P(2.2, 'cough_end'), l(60, .3),
 # --- выбор 2 на ходу
 P(6.0, 'choice2'), P(.3, 'choice2_end'), l(61, 0), P(.6, 'blind'),
 # --- вслепую, на стук
 P(1.2, 'tie'), l(62, 0), l(63, .3), P(1.0, 'taps'), P(4.0, 'deep_smoke'), P(1.6, 'taps_stop'), l(64, .6), P(1.6, 'nothing'), l(65, .3), P(2.4, 'tap_near'), P(2.0, 'find_theo'), l(66, .3), l(67, .3), l(68, .4), P(1.0, 'card_give'), l(69, .3), l(70, .4), l(71, .4), l(72, .4), l(73, .5),
 # --- выбор 3, время идёт
 P(6.0, 'choice3'), P(.3, 'choice3_end'), P(.8, 'stand_up'), l(74, .2), P(.6, 'go_down'), P(6.0, 'taps_fade'),
 # --- 65: один
 P(.6, 'door65'), P(2.6, 'kneel'), P(1.6, 'look_back'), P(.4, 'f65'), l(75, 0), P(1.4, 'vent_wisp'), P(3.6, 'to_break'), P(1.4, 'hand_door'), P(2.4, 'open_break'), P(1.0, 'see_mia'), l(76, .2), l(77, .4), l(78, .4), l(79, .6),
 P(1.2, 'call_dad'), P(1.6, 'dad_ring'), l(80, 0), l(81, .3), l(82, .3), l(83, .2), l(84, .3), l(85, .5), l(86, .4), P(1.6, 'look_card'), P(2.6, 'card_back'),
 # --- кульминация одним куском
 P(.4, 'climax'), l(87, 0), P(.3, 'rule5'), P(2.4, 'to_room'), P(1.4, 'room_in'), P(1.0, 'door_close'), l(88, .2), P(3.0, 'cooler'), l(89, .3), l(90, .3), P(4.6, 'under_door'), P(3.0, 'mia_tape'), l(91, .3), P(.8, 'dial911'),
 l(92, 0), l(93, .2), l(94, .3), l(95, .3), l(96, .3), l(97, .3), l(98, .4), P(3.0, 'window'), P(1.6, 'answer_light'), l(99, .1), P(1.0, 'call_theo'), P(4.0, 'no_answer'), P(.8, 'phone_dies'),
 P(6.0, 'silence'), l(100, .2), l(101, .5), P(1.2, 'headphone'), P(3.0, 'song'), P(1.4, 'knock'), l(102, .1), l(103, .2), P(1.4, 'rescued'), l(104, .3), l(105, .1), P(.5, 'sam_shock'), l(201, .3), P(1.4, 'beat2'),
 # --- мимо 60-го
 P(.6, 'f60'), P(2.0, 'down_b'), P(.5, 'landing66'), l(202, .5), P(2.0, 'tie_floor'), P(1.4, 'see60'), l(106, .4), l(107, .4), l(108, .5), l(109, .3), P(2.6, 'count_landings'),
 # --- улица
 P(.6, 'street'), l(110, .6), P(3.4, 'mia_runs'), P(2.4, 'alone'), P(5.6, 'search'), P(1.6, 'find_dad'), l(111, .3), P(1.0, 'mask_off'), l(112, .3), P(1.4, 'sit'), P(1.4, 'container'), l(113, .4), l(114, .4), P(1.4, 'eat'),
 P(.6, 'dana_pass'), l(115, .2), P(1.0, 'pause'), l(116, .3), l(117, .4), P(1.0, 'mia_shows'), l(118, .6), l(119, .4), l(120, .5), P(1.6, 'pocket'), P(1.4, 'street_end'),
 # --- вопрос зрителю
 P(.6, 'end_q'), P(9.0, 'end_hold'), P(.3, 'end'),
]
t, lines, ev = 0.0, {}, {}
for it in S:
    if it[0] == 'p': assert it[2] not in ev, it[2]; ev[it[2]] = round(t, 2); t += it[1]
    else: x = L[it[1]]; t += it[2]; lines[x['id']] = {'t': round(t, 2), 'dur': x['dur'], 'who': x['who'], 'text': x['text'].replace('... ', '…').strip(), 'words': x['words']}; t += x['dur']
assert len(lines) == len(L), (len(lines), len(L))
for _l in lines.values():
    if _l['who'] == 'ROSA' and _l['text'].strip().upper().startswith('MIA'): _l['text'] = 'Mom!'   # субтитр по Рауану: крик читается как «Mom!»
json.dump({'lines': lines, 'ev': ev, 'dur': round(t, 2)}, open('timeline_v2.json', 'w', encoding='utf-8'), ensure_ascii=False)
mm = lambda s: f'{int(s // 60)}:{s % 60:04.1f}'
print('длина', mm(t), '| речь', round(sum(v['dur'] for v in lines.values())), 'с')
for k in ['title', 'lobby', 'landline_ring', 'choice1', 'stairA', 'f72', 'f70', 'stairB', 'f67', 'choice2', 'blind', 'choice3', 'door65', 'climax', 'silence', 'f60', 'street', 'end_q']: print(f'  {k:14s}{mm(ev[k])}')
