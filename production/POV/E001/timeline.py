# Монтажная лента E001: реплики + паузы-события -> timeline.json {lines:{id:{t,dur,who,text}}, ev:{name:t}, dur}
import json
L = {l['id']: l for l in json.load(open('voice/lines.json', encoding='utf-8'))}
S = [  # ('l', id, пауза перед) | ('p', сек, имя события в начале паузы)
 ('p', 1.2, 'start'), ('p', 1.0, 'phone_on'), ('p', 4.2, 'temp_drop'), ('l', 'a01', 0), ('p', .9, 'alert1_cut'), ('l', 'r01', .3),
 ('p', 1.0, 'logo'), ('p', 3.6, 'logo_end'),
 ('p', 2.4, 'store'), ('l', 'y01', 0), ('l', 'r02', .5), ('l', 'y02', .4), ('p', 1.8, 'mom_text'), ('p', 2.8, 'typing'),
 ('l', 'd01', .8), ('l', 'y03', .5), ('l', 'd02', .6), ('l', 'r25', .5), ('l', 'd06', .4), ('p', 1.6, 'ray_window'), ('l', 'y04', 0), ('l', 'r03', .4), ('l', 'y05', .4),
 ('p', 1.8, 'look_lot'), ('l', 'r04', .3), ('l', 'y06', .5), ('l', 'r05', .6), ('l', 'y07', .8), ('p', 3.2, 'frost_covers'),
 ('l', 'r06', .6), ('p', 1.4, 'no_service'), ('l', 'r07', .2), ('p', 1.8, 'doors_grind'), ('l', 'y08', .3), ('l', 'r08', .4), ('l', 'y09', .4),
 ('p', 1.6, 'ray_grab'), ('p', 2.2, 'glove_tear'), ('l', 'y10', .4), ('l', 'r20', .6), ('l', 'y26', .5),
 ('p', 1.8, 'alert2'), ('l', 'a02', 0), ('p', .6, 'alert2_fail'), ('l', 'r09', .6), ('l', 'y11', .5),
 ('p', 2.6, 'go_dock'), ('p', 1.2, 'gate_open'), ('p', 1.6, 'gate_slam'), ('p', 4.0, 'silence4'), ('l', 'y12', .3), ('l', 'r10', .6), ('l', 'y13', .6), ('p', 1.4, 'phone_check'), ('l', 'r24', 0), ('l', 'y30', .5),
 ('p', 1.2, 'chase'), ('l', 'y14', 0), ('p', 2.0, 'static1'), ('l', 'y15', 0), ('p', 1.6, 'static2'), ('l', 'r11', .2),
 ('p', 1.0, 'walk_back'), ('p', 2.2, 'lamps_start'), ('l', 'y16', .3), ('l', 'r12', .5), ('p', 2.6, 'backroom'), ('p', 1.6, 'radio_pick'),
 ('l', 'd03', .2), ('l', 'r13', .6), ('l', 'y17', .4), ('l', 'r14', .3), ('l', 'y18', .3), ('p', .9, 'last_lamp'), ('p', 2.2, 'steps'),
 ('l', 'y19', .2), ('p', 1.6, 'into_freezer'), ('p', 6.5, 'freezer_silence'),
 ('p', 2.2, 'exhale'), ('l', 'y20', 0), ('l', 'r15', .8), ('l', 'y21', .5), ('p', 1.6, 'quiet'), ('l', 'r16', .6), ('l', 'y22', .7), ('p', 1.2, 'q2'), ('l', 'r21', .3), ('l', 'y27', .5), ('l', 'r22', .7), ('l', 'y28', .5), ('l', 'r23', .8), ('l', 'y29', .9),
 ('p', 1.8, 'call'), ('l', 'm01', .3), ('l', 'r17', .15), ('l', 'm02', .15), ('l', 'r18', .3), ('p', 1.6, 'call_fail'),
 ('p', 2.4, 'back_front'), ('p', 3.0, 'silhouette'), ('p', 1.8, 'knock1'), ('l', 'd04', .4), ('p', .25, 'radio_echo'), ('l', 'd05', 0),
 ('l', 'y23', .7), ('p', 2.2, 'melt'), ('l', 'y24', .3), ('l', 'r19', .6), ('l', 'y25', .5), ('p', .8, 'knock2'), ('p', 2.6, 'end_black'),
 ('p', 12.0, 'choice'), ('p', 0, 'end'),
]
t, lines, ev = 0.0, {}, {}
for it in S:
    if it[0] == 'p': ev[it[2]] = round(t, 2); t += it[1]
    else:
        l = L[it[1]]; t += it[2]; lines[it[1]] = {'t': round(t, 2), 'dur': l['dur'], 'who': l['who'], 'text': l['text'], 'words': l.get('words', [])}; t += l['dur']
json.dump({'lines': lines, 'ev': ev, 'dur': round(t, 2)}, open('timeline.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
print('длина', round(t, 1), 'с =', int(t // 60), 'мин', round(t % 60), 'с')
for k in ['logo', 'store', 'look_lot', 'alert2', 'chase', 'exhale', 'back_front', 'choice']: print(k, ev[k])
