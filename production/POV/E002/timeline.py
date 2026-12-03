# Монтажная лента E002: реплики (номера из voice/lines.json) + паузы-события -> timeline.json { lines:{lNNN:{t,dur,who,text,words}}, ev:{name:t}, dur }
import json
import os, re
if os.path.exists('voice/lines.json'): L = {int(l['id'][1:]): l for l in json.load(open('voice/lines.json', encoding='utf-8'))}
else:   # озвучка ещё идёт: прикидка длительностей по числу слов, чтобы ставить сцены уже сейчас
    L, n = {}, 0; print('ВНИМАНИЕ: voice/lines.json нет — длительности реплик прикинуты по словам')
    for ln in open('script.md', encoding='utf-8'):
        ln = ln.strip()
        if ln.startswith('## Проверка'): break
        m = re.match(r'^(SAM \(YOU\)|THEO|DANA|MARCO|911|REYES): (.+)$', ln)
        if m: n += 1; L[n] = {'id': f'l{n:03d}', 'who': m.group(1).split()[0], 'text': m.group(2), 'dur': round(.5 + .4 * len(m.group(2).split()), 2), 'words': []}
P = lambda s, name: ('p', s, name); l = lambda n, gap=.35: ('l', n, gap)
S = [
 # --- ХУК (31-я минута, дверь архива)
 P(.4, 'start'), P(1.2, 'hook_cough'), l(1, 0), P(.9, 'hook_hand'), l(2, .1), l(3, .25), l(4, .4), P(1.6, 'hook_knock'), P(.8, 'hook_cut'), P(4.2, 'title'), P(.4, 'title_end'),
 # --- FLOOR 80 · 00:00
 P(2.4, 'f80'), l(5, 0), l(6, .3), l(7, .3), P(1.2, 'theo_walks'), l(8, .2), l(9, .35), l(10, .35), P(2.0, 'marco_text'), P(3.6, 'typing'),
 P(1.2, 'thump'), P(1.4, 'coffee'), P(1.3, 'chirp'), P(3.4, 'pa'), l(11, .2), P(3.0, 'to_window'), P(3.5, 'look_down'), l(12, .2), P(1.0, 'f80_end'),
 # --- лифты и 911
 P(3.6, 'lobby'), P(1.6, 'dana_button'), l(13, 0), l(14, .3), l(15, .3), P(1.2, 'dial'), P(1.6, 'ring'), l(16, 0), l(17, .3), l(18, .3), l(19, .3), l(20, .3), l(21, .25), l(22, .4), l(23, .3),
 # --- Марко
 P(3.4, 'to_plan'), l(24, 0), l(25, .3), l(26, .3), P(1.6, 'to_doorA'), l(27, 0), P(1.6, 'doorA_open'), P(1.6, 'smell'), P(1.2, 'marco_text2'), P(1.6, 'marco_text3'), l(28, .2), l(29, .3), l(30, .3), l(31, .3),
 P(.8, 'choice1_in'), P(5.0, 'choice1'), P(.5, 'choice1_out'),
 # --- лестница A, 79 → 74
 P(1.0, 'stairA'), l(32, 0), l(33, .3), P(1.4, 'lock_click'), P(1.0, 'dana_handle'), l(34, 0), l(35, .3), l(36, .25), P(4.0, 'crowd'), P(2.0, 'catch'), P(1.6, 'heels'), l(37, .1), l(38, .4), l(39, .3), P(1.0, 'stairA_end'),
 # --- 72: пожарный
 P(1.0, 'f72'), P(3.0, 'reyes_steps'), P(1.2, 'reyes_in'), l(40, 0), l(41, .3), l(42, .3), l(43, .25), l(44, .3), l(45, .3), P(2.4, 'reyes_up'), P(1.4, 'call_drop'), l(46, .2), l(47, .5),
 # --- 70: через этаж
 P(1.4, 'f70'), P(4.0, 'f70_walk'), P(2.6, 'text_marco'), P(1.4, 'dana_chair'), l(48, 0), l(49, .15), l(50, .35), l(51, .3), P(3.0, 'theo_doors'), l(52, .2), l(53, .3), P(4.0, 'f70_cross'),
 # --- лестница B: долина
 P(1.0, 'stairB'), P(3.0, 'doorB_pull'), l(54, .2), l(55, .3), l(56, .3), P(5.0, 'down_fast'), l(57, .2), l(58, .35), l(59, .3), l(60, .3), l(61, .4), l(62, .3), P(1.6, 'delivered'), P(1.4, 'valley_end'),
 # --- 67: удар
 P(.8, 'f67'), P(2.0, 'glass'), P(3.0, 'heat'), l(63, .2), P(1.2, 'door_slam'), P(4.0, 'smoke_rises'), l(64, .1), l(65, .3), P(2.4, 'try67'), l(66, .1), l(67, .3), l(68, .3),
 P(.8, 'choice2_in'), P(5.0, 'choice2'), P(.5, 'choice2_out'),
 # --- спуск вслепую одним куском 67 → 65
 P(1.0, 'blind'), P(1.2, 'collar'), l(69, 0), l(70, .3), P(3.5, 'steps1'), l(71, .2), P(1.6, 'cough'), P(1.0, 'shoe_drop'), l(72, 0), l(73, .1), P(4.0, 'landing66'), P(2.0, 'woozy'), l(74, .2), l(75, .3), P(3.4, 'steps2'), l(76, .2), P(1.6, 'slap'), P(2.6, 'door65'),
 # --- 65: ложная победа
 P(.8, 'f65'), P(5.0, 'breathe'), l(77, 0), l(78, .4), P(1.4, 'dana_feet'), l(79, .2), l(80, .6), P(3.0, 'silence65'), P(3.5, 'vent_wisp'), l(81, .2), l(82, .3), P(4.0, 'to_archive'),
 # --- дверь из хука
 P(1.0, 'archive'), P(1.4, 'arch_cough'), l(83, .2), P(1.2, 'hand_door'), l(84, .2), P(1.4, 'handle'), P(1.0, 'stuck'), l(85, .2), P(3.6, 'push'), P(1.6, 'gap'), l(86, .3), l(87, .4), P(3.4, 'pull_out'), l(88, .3), l(89, .3), P(1.2, 'thump2'),
 # --- всё потеряно
 P(1.2, 'lost'), P(1.4, 'dial2'), l(90, 0), l(91, .3), l(92, .3), l(93, .3), l(94, .3), l(95, .3), l(96, .3),
 P(.8, 'choice3_in'), P(5.0, 'choice3'), P(.5, 'choice3_out'),
 # --- кульминация одним куском
 P(.8, 'room'), l(97, 0), P(4.4, 'into_room'), P(1.0, 'door_close'), l(98, .1), P(4.4, 'cooler'), l(99, .1), P(5.0, 'under_door'), l(100, .1), l(101, .2), P(4.0, 'tape'), P(1.6, 'vent'), l(102, .1), l(103, .3), l(104, .25), l(105, .3), l(106, .3),
 P(5.0, 'window'), P(1.6, 'phone_dies'), P(6.0, 'silence'), P(1.4, 'knock'), l(107, .1), l(108, .2), P(3.4, 'rescued'),
 # --- мимо 60-го
 P(1.2, 'f60'), P(3.6, 'down_b'), P(3.4, 'see60'), P(1.4, 'see_shoe'), l(109, .1), l(110, .5), l(111, .3), P(1.4, 'pause60'), l(112, .2), l(113, .5), l(114, .5), l(115, .3), P(1.6, 'f60_end'),
 # --- улица
 P(1.2, 'street'), P(4.5, 'look_up'), P(1.6, 'marco_bag'), l(116, 0), P(2.2, 'vest'), l(117, .2), l(118, .6), l(119, .3), P(2.6, 'street_end'),
 # --- вопрос
 P(1.0, 'end_cards'), P(11.0, 'end_hold'), P(.3, 'end'),
]
t, lines, ev = 0.0, {}, {}
for it in S:
    if it[0] == 'p': ev[it[2]] = round(t, 2); t += it[1]
    else: x = L[it[1]]; t += it[2]; lines[x['id']] = {'t': round(t, 2), 'dur': x['dur'], 'who': x['who'], 'text': x['text'].replace('... ', '…').strip(), 'words': x['words']}; t += x['dur']
json.dump({'lines': lines, 'ev': ev, 'dur': round(t, 2)}, open('timeline.json', 'w', encoding='utf-8'), ensure_ascii=False)
mm = lambda s: f'{int(s // 60)}:{s % 60:04.1f}'
print('длина', mm(t), '| речь', round(sum(v['dur'] for v in lines.values())), 'с')
for k in ['title', 'f80', 'thump', 'lobby', 'choice1', 'stairA', 'f72', 'f70', 'stairB', 'f67', 'choice2', 'blind', 'f65', 'archive', 'lost', 'choice3', 'room', 'silence', 'f60', 'street', 'end_cards']: print(f'  {k:10s}{mm(ev[k])}')
