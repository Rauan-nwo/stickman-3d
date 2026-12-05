# Монтажная лента E003: реплики (voice/lines.json) + паузы-события -> timeline.json { lines, ev, dur }. Сейчас — часть 1 (хук … выбор 1).
import json
L = json.load(open('voice/lines.json', encoding='utf-8'))
P = lambda s, name: ('p', s, name); l = lambda n, gap=.35: ('l', n, gap)
S = [
 # 0 · хук: тьма, химсвет, вода, далёкие стуки, титр
 P(.8, 'start'), P(1.4, 'chem_snap'), P(2.2, 'water'), P(2.4, 'knocks'), P(2.0, 'title'), P(1.6, 'morning'), P(.2, 'title_end'),
 # 1 · последняя смена (тёплый свет)
 P(1.2, 'cage'), l(1, 0), P(.8, 'cage_open'), P(1.2, 'walk1'), l(2, .1), l(3, .25), l(4, .25), l(5, .2), P(1.0, 'walk2'), l(6, .1), P(.5, 'pipe'), l(7, .15), P(6.2, 'to_face'), P(.8, 'chalk'), l(8, .1), P(1.4, 'work'),
 # 2 · крыша говорит (тишина → удар)
 P(1.8, 'dust'), l(9, .1), l(10, .2), l(11, .3), P(1.2, 'beat'), l(12, .1), P(.5, 'crack'), l(13, .05), P(.9, 'fall'), P(3.0, 'black'), P(1.6, 'ring'), l(14, .1), P(1.8, 'crawl'),
 # 3 · что у нас есть
 P(.4, 'see_dev'), l(15, .2), l(16, .3), l(17, .05), P(2.2, 'to_phone'), P(.6, 'phone'), l(18, .2), P(1.2, 'look_up'), l(19, .2), P(.6, 'count'), l(20, .2), P(.4, 'give'), l(21, .1), l(22, .5), l(23, .4),
 P(.3, 'choice1'), P(6.0, 'choice1_end'), l(24, .2), l(25, .4), P(1.4, 'part1_end'),
 # ===== ЧАСТЬ 2 =====
 # 4 · уход: маска, мел, стуки (по-отцовски, тихо)
 P(.8, 'mask'), l(26, .1), P(1.2, 'mask_on'), P(.6, 'chalk_give'), l(27, .2), P(.8, 'pocket'), l(28, .3), l(29, .3), l(30, .2), P(2.2, 'last_look'), P(1.6, 'go'), l(50, .8),
 # 5 · трос: рука на тросе, шаги, второй обвал позади, вода (без слов)
 P(6.0, 'rope1'), P(3.0, 'look_back'), P(7.0, 'rope2'), P(1.0, 'fall2'), P(2.6, 'fall2_look'), P(.8, 'later1'), l(51, .6), P(3.0, 'p1'), P(3.0, 'water_in'), P(1.0, 'flicker'), l(52, .3), P(1.0, 'lamp_dies'),
 # 6 · темнота: ~70 с без музыки; вагонетку находит на ощупь; химсвет — кадр хука
 P(1.3, 'dark_still'), l(53, .1), P(4.4, 'turn_wrong'), P(3.2, 'feel_wrong'), l(54, .2), P(4.0, 'turn_back'), P(6.0, 'feel_right'), P(5.0, 'dark_walk'), P(2.6, 'cart'), l(55, .4), P(2.4, 'cart_past'), P(3.0, 'dark_walk2'), P(.1, 'search'), l(56, .3),
 P(.2, 'chem2'), P(1.4, 'chem2_snap'), P(1.8, 'hook2'), P(6.0, 'fork'),
 P(.6, 'choice2'), P(6.0, 'choice2_end'), P(2.6, 'memory'), P(4.0, 'take_rope'), P(1.6, 'later2'), P(2.0, 'diamond'), P(1.1, 'cache'),
 # 7 · метка: смена самоспасателя, мел 1991, «Hank…», свет камеры вдали
 P(3.8, 'swap'), P(1.2, 'swap_end'), P(2.0, 'see_mark'), P(2.2, 'mark_read'), l(31, .2), P(3.0, 'chamber_light'), P(1.5, 'part2_end'),
 # ===== ЧАСТЬ 3 =====
 # 8 · камера 7: дверь, маска долой, телефон, обрыв связи
 P(2.8, 'later3'), P(2.2, 'door'), P(1.4, 'inside'), P(1.1, 'door_close'), P(2.2, 'mask_off'), P(1.3, 'see_phone'), P(1.1, 'handset'), P(.5, 'ring3'),
 l(32, .2), l(33, .15), l(34, .1), P(.05, 'line_dead'), P(.9, 'static'), l(35, .1), P(1.2, 'hang'),
 # 9 · клапан: манометр, труба уходит к 23-4, выбор 3, открыть
 P(2.6, 'see_gauge'), P(2.2, 'pipe_look'), P(.3, 'choice3'), P(6.0, 'choice3_end'), P(2.4, 'valve'), P(2.4, 'hiss'),
 # 10 · три стука: стучит, ухо к трубе, тишина, ответ — три и четвёртый, кривой
 P(1.9, 'knock3'), P(1.8, 'wait'), P(2.2, 'answer'), P(1.0, 'fourth'), l(36, .5), P(1.8, 'part3_end'),
 # ===== ЧАСТЬ 4 =====
 # 11 · дни: стуки утром и вечером, вечером ответа долго нет; воздух на исходе; бур
 P(1.0, 'day2'), P(3.0, 'd2_water'), P(2.6, 'd2_knock'), P(1.0, 'd2_evening'), P(2.2, 'd2_knock2'), P(1.4, 'd2_wait'), l(57, .2), P(1.0, 'd2_weak'), P(1.6, 'd2_answer'), l(58, .2),
 P(1.2, 'day3'), P(3.6, 'd3_tally'), P(2.4, 'd3_gauge'), P(.4, 'd3_breathe'), l(59, .1),
 P(1.2, 'day4'), P(3.2, 'd4_mark'), P(2.0, 'd4_hum'), l(60, .2), P(1.2, 'd4_wall'),
 P(1.2, 'day5'), P(4.1, 'drill_shake'), P(2.6, 'drill'), P(1.6, 'drill_through'), l(61, .2), P(3.4, 'note'), P(3.2, 'note_read'), P(1.2, 'tug'), P(1.6, 'wait_up'), l(37, .2), P(2.58, 'relief'),
 # 12 · наверх: станция ствола, свет спасателей; Дев на носилках, Хэнк у доски бирок
 P(1.2, 'up'), P(4.0, 'ride_up'), P(2.2, 'up_see'), l(38, .2), P(1.4, 'tag'), l(39, .3), P(.8, 'up_turn'), l(40, .3), l(41, .3), l(42, .3), P(1.2, 'chalk_give2'), P(2.4, 'hug'), P(.8, 'up_end'),
 # 13 · рифма: месяцы спустя, клеть вниз, рядом новый парень, касаешься конуса
 P(1.4, 'months'), P(3.0, 'cage2'), P(2.4, 'kid'), P(4.2, 'walk_kid'), P(1.6, 'cone_touch'), l(43, .2), P(1.4, 'final_black'), P(3.6, 'final_knocks'), P(10.8, 'end_card'),
]
t, lines, ev = 0.0, {}, {}
for it in S:
    if it[0] == 'p': assert it[2] not in ev, it[2]; ev[it[2]] = round(t, 2); t += it[1]
    else:
        k = f'l{it[1]:03d}'; x = L[k]; t += it[2]
        lines[k] = {'t': round(t, 2), 'dur': x['dur'], 'who': x['who'], 'text': x['text'], 'words': [[w['w'], w['s'], w['e']] for w in x['words']]}; t += x['dur']
lines['m025'] = {**lines['l025'], 't': round(ev['memory'], 2), 'who': 'HANK', 'memory': True}   # «You follow the rope» — в памяти
json.dump({'lines': lines, 'ev': ev, 'dur': round(t, 2)}, open('timeline.json', 'w', encoding='utf-8'), ensure_ascii=False)
print('длина', f'{int(t // 60)}:{t % 60:04.1f}', '| реплик', len(lines))
