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
]
t, lines, ev = 0.0, {}, {}
for it in S:
    if it[0] == 'p': assert it[2] not in ev, it[2]; ev[it[2]] = round(t, 2); t += it[1]
    else:
        k = f'l{it[1]:03d}'; x = L[k]; t += it[2]
        lines[k] = {'t': round(t, 2), 'dur': x['dur'], 'who': x['who'], 'text': x['text'], 'words': [[w['w'], w['s'], w['e']] for w in x['words']]}; t += x['dur']
json.dump({'lines': lines, 'ev': ev, 'dur': round(t, 2)}, open('timeline.json', 'w', encoding='utf-8'), ensure_ascii=False)
print('длина', f'{int(t // 60)}:{t % 60:04.1f}', '| реплик', len(lines))
