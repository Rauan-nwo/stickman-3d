"""Собирает SPEC.md — звуковую спеку L006 на весь фильм по битам (из timing.json + карты разбора)."""
import json, os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
T = json.load(open('../animatic/timing.json', encoding='utf8'))
def tc(s): return f"{int(s // 60)}:{s % 60:04.1f}"

# бит → (музыка: вариация/темп/уровень к голосу, тема, стопы/акценты)  — по raw/research/2026-12-01-documentary-sound-study.md (Б)
BEAT = {
 0: ("первая фраза сухая → `pulse` 96, −16", "4 ноты на «How much…»", "стоп «Try…$1.65 billion» + удар №1 + логотип short"),
 1: ("логотип full → `azart` 104, −17; список −17", "тема в арпеджио на пункте 1/6", "стоп «…three of them»; тик на 6 пунктов; tape-stop → стоп «But first»"),
 2: ("`office` 100, −17…−19; сценки — тот же фон (контрапункт)", "(а) один раз — «slept under their desks»", "стоп на «But: деньги есть, дела нет»; пицикато-росчерк №1 на «Игоре»"),
 3: ("`pulse` 90 (вопросительно), две кабинки L/R", "тема обрывается на 3-й ноте", "касса-синтез «$43.99»"),
 4: ("`azart` лёгкий → `gloom` 70 одна рука", "(в) на «getting pretty depressed»", "стоп «ни одного захода»; mickey-mousing №1 (Боинги/кот); what-if #1 — тема −1 полутон + воубл"),
 5: ("`hope` 80, Rhodes соло + плёнка", "(а) целиком — первый раз", "REC камкордера; уход Карима — кроссфейд 3 с (исключение)"),
 6: ("почти ничего: пэд −24 или нет", "3 ноты челестой в конце", "вопрос «Think of the first video…» — 2 с тишины"),
 7: ("`azart` → `win` 110–118, бит только здесь", "тема в полном ритме", "поток без стопов; счётчик ускоряется в такт"),
 8: ("`win` → обрыв на «And immediately»", "мажор обрывается", "стоп 1.5 с перед «Every viewer was costing them money»; касса ×3, третья — отказ"),
 9: ("`press` 96 → 16-е, низкая педаль, −16", "тема сжата до 2 нот", "стоп после Огайо-шутки; стоп перед what-if #2; пицикато №2; райзер №? нет"),
 10: ("музыка уходит совсем", "—", "удар №2 «исков на миллиарды»; **настоящая тишина** 724.97–729.97 (серверы −40 → выключение → −60 dBFS 1.5 с)"),
 11: ("`hope` робко 76", "первые 4 ноты — «улыбка»", "логотип short; J-cut Denny's за 1 с"),
 12: ("`press` → `win`: пульс 100, по слоям; Google — низкий дрон", "(д) на «$1.65 billion»", "райзер №1 перед Google, №2 к цифре; стоп 1 с перед цифрой; удар №3 — подпись на парковке"),
 13: ("`hope` в миноре 84", "тема медленно", "молоток ×1; «$11 млрд» — один тик; райзер №3 перед what-if #3; стоп перед what-if #3"),
 14: ("`memory` → `win`, без стопов", "тема целиком, тоника на слонах", "REC последний; логотип full сливается с темой; после фразы тема вперёд 10–15 с (−2…−6 к голосу)"),
}
AMB = {
 'zoo': 'amb_birds_day_01 −24 + camhiss −36 (обрыв на стоп-кадре)', 'T': 'room tone amb_office_tone_01 −34 (шаблоны, не ноль)',
 'dennys_booth': 'amb_diner_01 −25 + neon (синтез) −33 + amb_cutlery_01 −31', 'dennys_table_cu': 'как dennys_booth',
 'dennys_booth_rev': "Denny's днём (Yahoo): amb_diner_03 −24 (больше людей, без слов) — подобрать", 'dennys_parking': 'нужна запись CC0: сверчки + дальнее шоссе (amb_night_03 проверить)',
 'ohio': 'amb_warehouse_01 −28', 'dorm_pa': 'amb_office_tone_02 −26 + lamp_buzz_02 −36', 'paypal_office': 'amb_fluor_02 −30 + amb_office_tone_01 −26 (+ keyboard_01 на печати)',
 'paypal_kitchen': 'amb_office_tone_01 −27 + mug/кофе-машина фоли', 'plane': 'гул салона: amb_turbine_01 −28 (НЧ, срез 2 кГц)', 'paypal_office_night': 'amb_hvac_01 −30',
 'illinois': 'amb_hall_01 −28', 'garage': 'lamp_buzz_01 −32 + сверчки (нужна запись CC0) + вентилятор ПК (amb_hvac_02) −32; реверб 0.4 с',
 'server': 'amb_servers_01 −26 (бит 10: −40 → выключение power_down_01)', 'sequoia': 'amb_office_tone_03 −28', 'pizza_stairs': 'amb_diner_02 (пиццерия) −26',
 'pizza_office': 'amb_diner_02 −30 снизу (НЧ, срез 1.5 кГц) + amb_servers_02 −30 сверху', 'pizza_office_night': 'amb_servers_02 −27, серверы растут по уровню к биту 10',
 'label': 'amb_office_tone_03 −30', 'windows3': 'room tone −34', 'stanford_dorm': 'amb_office_tone_02 −30 + lamp_buzz_03 −36', 'courtroom': 'amb_court_01 −28, реверб большой',
 'pizza_office_web': 'amb_servers_02 −30',
}
L = ['---', 'type: video', 'status: production', 'tags: [l006, sound, spec]', 'created: 2026-11-30', 'updated: 2026-11-30',
     'sources: [2026-12-01-documentary-sound-study.md]', '---', '', '# L006 — звуковая спека на весь фильм', '',
     'Собрана `sound/spec.py` из `animatic/timing.json` (время — по готовой дорожке 15:49.8) и карты (Б) разбора',
     '`raw/research/2026-12-01-documentary-sound-study.md`. Пилот 0:00–2:38 уже собран по этой спеке — `cues.py`.', '',
     '## Конвейер', '',
     '1. `synth.py` — инструменты и тема: `piece(вариация, длительность, theme_at)` для `pulse / azart / office / hope / gloom / press / win / memory`; `logo("full"|"short"|"tick")`.',
     '2. `cues.py` — списки MUSIC / AMB / SFX / STOPS с таймкодами. Для полного фильма дописать строки битов 2–14 по таблицам ниже (события и SFX шотлиста перечислены).',
     '3. `mix.py A|B <конец, с>` — голос −16 LUFS, музыка с вырезом 2.6 кГц −4 дБ и мягким даккингом (упреждение 150 мс, атака 100, отпуск 500, размах 5 дБ),',
     '   фоны с pre-lap и хвостом 0.5 с, SFX атакой на событие, мастер −14 LUFS / −1.3 dBTP (4×), замеры в `out/measure_*.json`, видео.',
     '   Весь фильм: `python mix.py A 949.8` (после дописывания cues). B — та же разметка, музыка MacLeod из `L004/sound/music/candidates`.',
     '', '## Уровни (дБ к голосу)', '',
     'Музыка −17 (−16 давление … −20 тяжёлое), в паузах ≥ 0.5 с +5; фон −24…−28 (в паузах +3); фоли −16…−22; интерфейс −18…−23; свист −14; удар −7; логотип −9…−15; ЭЛТ −40 (срез 12 кГц).',
     'Проверки: запас голоса над музыкой мин ≥ 12, медиана 18 ± 2; скачок подложки на склейке ≤ +6 дБ; фон в паузах ≥ −42 LUFS; SFX ±2 кадра.',
     'Дозировка на фильм: райзеров 3 (Google, «$1.65 billion», what-if #3), ударов 4 (хук, бит 10, подпись на парковке, резерв), стопов 8–10, пицикато 2, логотип 5–6.',
     '', '## Биты', '']
for b in T['beats']:
    n = b['beat']; mu, th, st = BEAT[n]
    locs = []
    for s in T['shots']:
        if s['beat'] == n:
            k = s['loc'].split(':')[0]
            if not locs or locs[-1][0] != k: locs.append([k, s['start'], s['end']])
            else: locs[-1][2] = s['end']
    L += [f"### Бит {n} — {tc(b['cut_in'])}–{tc(b['cut_out'])}", '',
          f"- **Музыка:** {mu}. **Тема:** {th}.", f"- **Акценты и тишина:** {st}.", '- **Фоны (смена на склейке места, pre-lap 0.5–1.5 с):**']
    for k, a, e in locs:
        L.append(f"  - {tc(a)}–{tc(e)} `{k}` → {AMB.get(k, 'подобрать')}")
    L.append('- **События шотлиста (звук-событие / событие кадра):**')
    for s in T['shots']:
        if s['beat'] != n: continue
        ev = '; '.join(f"{tc(e['t'])} {e['what']}" for e in s['events'])
        L.append(f"  - №{s['n']} {tc(s['start'])} — звук: {s['sfx'] or '—'} | {ev}")
    L.append('')
L += ['## Чего не хватает в библиотеке (CC0 найти на Freesound)', '',
      '- трубный слон (хук, бит 5, финал); сверчки + дальнее шоссе (парковка, гараж); телефон «bzzt» — есть `phone_buzz_01` (L003); смех двоих (TGI Friday\'s) — `laugh_man_0x` проверить, без слов;',
      '- молоток судьи — `gavel_01` есть; касса — `cash_0x` есть; торт/свечи — найти; пицикато-росчерк — синтез (KS-гитара щипком).', '',
      '## Sources', '', '- `raw/research/2026-12-01-documentary-sound-study.md`', '- `production/L006/animatic/timing.json`, `production/L006/animatic/shotlist.md`', '- `production/L006/direction.md` §4, §7']
open('SPEC.md', 'w', encoding='utf8').write('\n'.join(L) + '\n')
print(len(L))
