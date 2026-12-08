#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""build_spec.py — собирает music_v2_spec.json (музыка L005 по настроениям, подача Топлеса v3 — как L004) из таблицы ниже. Правка музыки — здесь, затем:
  python -X utf8 sound/music/build_spec.py && C:/dev/tools/sound-venv/Scripts/python.exe -X utf8 sound/tools/music_v2.py   (из production/L005)
Границы фонов — начала фраз (out/lines_fish.json) или слово голоса {w, near}; стинги — слово голоса (edge 'e' — конец слова)."""
import json
from pathlib import Path

HERE = Path(__file__).resolve().parent


def W(w, near, edge='e', dt=0):
    d = {'w': w, 'near': near}
    if edge == 'e': d['edge'] = 'e'
    if dt: d['dt'] = dt
    return d


# id, настроение, t0, t1, трек, параметры, зачем
# L005 (2026-11-26): подача Топлеса v3 (как L004) по волне эмоций production/L005/direction.md: хук-пик → тепло (отец) → удары (Ливия, Никсон) →
# азарт (скупка) → эйфория (лихорадка) → ПЕРЕДЫШКА (тишина) → «But…» → нарастание (COMEX, Rule 7) → главный пик (серебряный четверг) →
# ПАУЗА 4.8 с (тишина) → ирония (спасение) → спад (суды, аукцион) → подъём «Today» → спокойный финал-вопрос. Границы — начала фраз out/lines_fish.json.
B = [
    ('m01', 'intrigue', 7.9, 17.95, 'inc-rising-tide', {'gain_db': -1, 'xf_in': 0},
     "хук: «What if you tried to buy all the silver…», «Not a ring. Not a coin. All of it.» — без музыки; подложка входит на «Two brothers from Texas actually tried»; 27.03.1980, зал COMEX"),
    ('m02', 'crash', 17.95, 35.06, 'inc-long-note-three', {},
     "хук-пик: райзер в «The price of silver is falling by half» (тяжёлый удар на «half»), телефоны, брокеры; «Where are the Hunts? — Broke.» → стоп на «That's the problem.»"),
    ('m03', 'list', 35.06, 50.18, 'inc-limit-70', {'src_exact': 112.87},
     "список «In the next eleven minutes…» — самый плотный кусок (+4.5 дБ), свист на каждый пункт"),
    ('m04', 'warm', 50.18, 94.19, 'inc-dreamy-flashback', {'gain_db': -2},
     "«But first — where does a family like that even come from?» → гл. 1 «Отец»: Восточный Техас 1930, пыль, нефть, легенда о покере; «What oil? — Exactly.» — в тишине; "
     "Fortune 1957, обед в бумажном пакете, 15 детей (тёплый перебор арфы)"),
    ('m05', 'detective', 94.19, 117.23, 'inc-galactic-rap', {'gain_db': -1},
     "«But his real inheritance wasn't oil» — идея: банки падают, бумага — обещание; сыновья Банкер и Херберт; «two reasons» → титр гл. 2"),
    ('m06', 'weighty', 117.23, 144.03, 'inc-floating-cities', {'gain_db': -1.5},
     "гл. 2, удар 1: Ливия 1961, BP, крупнейшее поле Африки, Каддафи, 11.06.1973 «Libya takes Bunker's share», радио; «Can they do that?» → стоп на «They just did.»"),
    ('m07', 'light', 144.03, 172.96, 'inc-clean-soul', {'gain_db': 1, 'xf_in': 0},
     "удар 2 «Reason two came from home»: гостиная 1971, Никсон по ТВ; «Pass the potatoes.» — в тишине; «The Hunts didn't shrug» → «backed by… trust», «Something you could hold»; титр гл. 3 — вперёд"),
    ('m08', 'curious', 172.96, 210.73, 'inc-intuit', {},
     "гл. 3 «Why Silver»: золото нельзя до 1974, серебро везде (монеты, кольца, вилки, плёнка), рынок крошечный; контракт-обещание; «Give us the metal» — «Nobody takes delivery. — We do.»"),
    ('m09', 'light', 210.73, 226.85, 'inc-night-cave', {'xf_in': 0},
     "грузовики, хранилища в Швейцарии, «три самолёта и ковбои» — «We did the math… The cowboys? We'll allow it.» (светлый щипковый кусок); титр гл. 4 — вперёд"),
    ('m10', 'detective', 226.85, 257.14, 'inc-unwritten-return', {},
     "гл. 4 «The Pile»: 1973, $2 → $7, Мексика сбрасывает запасы «Enough.», «The Hunts saw a discount», отец умер в 1974"),
    ('m11', 'intrigue', 257.14, 291.8, 'inc-babylon', {},
     "азарт скупки: саудовские шейхи, IMIC, «How much silver do you want? — Yes.», Bache даёт $230 млн, счётчик унций, куб в три этажа, треть рынка; титр гл. 5 — вперёд"),
    ('m12', 'rally', 291.8, 321.29, 'inc-beauty-flow', {'gain_db': -2},
     "гл. 5 «The Fever» — эйфория: «And the price? Watch.» $6 → $11 → $34 → ≈ $50, ×8, $10 млрд на бумаге; «America went silver crazy», чайники, монеты в тигель; бабушка и внук"),
    ('m13', 'tension', 321.29, 339.39, 'inc-crypto', {'gain_db': -1},
     "пик лихорадки и его цена: кражи в пригороде, плёнка дорожает, Ilford режет рабочие места; «And Bunker? Bunker kept buying.» → ПЕРЕДЫШКА (тишина)"),
    ('m14', 'tension', 380.71, 409.59, 'inc-secrets-of-the-schoolyard', {'gain_db': -2, 'xf_in': 0},
     "выход из передышки — «‖ But somebody else was doing the math, too.» (новый трек после тишины) → гл. 7: обещания против металла, «But the Hunts asked», CFTC: больше половины"),
    ('m15', 'detective', 409.59, 432.59, 'inc-stay-the-course', {},
     "нарастание: «We have to buy back silver. — From who? — From them.»; комитет COMEX, Бриммер, встречи за закрытыми дверями; «the game had to change»"),
    ('m16', 'tension', 432.59, 465.08, 'inc-chase-pulse', {'gain_db': -3},
     "гл. 8 «Changing the Rules» (титр — вперёд): маржа, лимит 10 млн унций, «Liquidation only», бокс: «New rule… — Since when? — Since you started winning.»; «saving the market — or the players?»"),
    ('m17', 'tension', 465.08, 496.59, 'inc-jerry-five', {'gain_db': -2},
     "нарастание: директора биржи с другой стороны сделки, кредит зажат, цена сползает, гора на заёмных; гл. 9 — как работает залог, margin call, 25.03 «no more money»"),
    ('m18', 'tension', 496.59, W('falls', 525.45, 's'), 'inc-rising-tide', {'gain_db': -1},
     "к главному пику: 26.03 Tiffany «Unconscionable» («Is that… bad?»), 27.03 «Silver Thursday», Bache должен $122 млн, торги остановлены, Волкер → райзер с обрывом на «falls»"),
    ('m19', 'crash', W('falls', 525.45, 's'), 533.58, 'inc-long-note-three', {'xf_in': 0},
     "ГЛАВНЫЙ ПИК: «Silver falls from twenty-one dollars to ten-eighty» (тяжёлый удар), «In one day», «Remember that trading floor… This is that day.» → ПАУЗА 4.8 с (тишина)"),
    ('m20', 'light', 538.38, 578.4, 'inc-covert-affair', {'gain_db': -3, 'xf_in': 0},
     "ирония спасения: «And now — the strangest part», 13 банков, $1.1 млрд, «no silver» — «Not even a spoon?» в тишине; Волкер в пижаме; «ended up rescuing them. To rescue itself.»; титр гл. 12 — вперёд"),
    ('m21', 'weighty', 578.4, 612.25, 'inc-night-docks-sax', {'gain_db': -1},
     "спад, гл. 12 «The Fall»: Конгресс («A billion dollars isn't what it used to be»), иски 1988, присяжные, $134 млн, «civil case», «Nobody went to prison»"),
    ('m22', 'weighty', 612.25, 636.86, 'inc-dreamer', {'gain_db': -2},
     "банкротство, 580 скакунов под молоток, монеты, запрет торговать; «$5 млрд → около миллиарда» — «Which, to be fair, is still a billion.»; титр гл. 13 — вперёд"),
    ('m23', 'hope', 636.86, 666.75, 'inc-destiny-day', {'gain_db': -1},
     "подъём «а сегодня»: рекорд 45 лет, 09.10.2025 снова $50, январь 2026 ≈ $121 и обвал −30 %, «Sound familiar?», GameStop 2021, «Today? About forty.»"),
    ('m24', 'finale', 666.75, 697.02, 'inc-i-knew-a-guy', {'src_exact': 30.0, 'xf_out': 0, 'tail_fade': 2.0},
     "финал — один трек (тема канала): «And here's the twist» — $215+ в сегодняшних деньгах; гл. 14: вопрос, обещания и металл, «the rules changed»; к вопросу +3 дБ; "
     "«Or the guys who found the crack in the system?» — в тишине; «Tell me in the comments» — музыка возвращается, ложка под лампой, свет гаснет"),
]

S = [   # тяжёлые удары — только на двух пиках (хук и серебряный четверг)
    ('crash', W('half', 19.35, 's'), "хук-пик: «The price of silver is falling by half»"),
    ('crash', W('falls', 525.45, 's'), "главный пик: «Silver falls from twenty-one dollars to ten-eighty»"),
]
STOPS = [   # стоп-тишина (правило 5): музыка ≤ −50 LUFS, голос сухой
    (0.0, 7.9, 'хук: «What if you tried to buy all the silver in the world? Not a ring. Not a coin. All of it. Sounds impossible, right?» — без музыки'),
    (33.56, 35.06, "панч «That's the problem.» — в тишине, дальше список"),
    (74.29, 76.31, 'панч «What oil? — Exactly.»'),
    (157.16, 158.83, 'панч «Pass the potatoes.»'),
    (339.39, 380.71, 'ПЕРЕДЫШКА (moneyman 340.8–380.0): музыки нет, только мягкий тон комнаты; выход — «‖ But somebody else…» и новый трек'),
    (533.58, 538.38, 'ПАУЗА 4.8 с после краха: тишина, пустой зал биржи (тон зала в подложке)'),
    (559.8, 561.68, 'панч «Not even a spoon?»'),
    (691.439, 693.598, 'финальный вопрос «Or the guys who found the crack in the system?» — музыка возвращается на «Tell me in the comments»'),
]
RISERS = [   # оформленные входы в два пика (правило 6)
    (W('falling', 18.89, 's'), 2.2, 'хук-пик «The price of silver is ‖ falling by half»'),
    (W('falls', 525.45, 's'), 2.6, 'главный пик «Silver ‖ falls from twenty-one dollars to ten-eighty»'),
]
GAPS = [(53.15, 54.15), (117.23, 118.23), (171.96, 172.96), (225.85, 226.85), (290.8, 291.8), (382.89, 383.89), (432.59, 433.59),
        (478.69, 479.69), (577.4, 578.4), (635.86, 636.86), (673.95, 674.95)]   # титры глав: паузы голоса 1.0 с (шкала заморожена)

beds = []
for id_, mood, t0, t1, f, ex, why in B:
    d = {'id': id_, 'mood': mood, 't0': t0, 't1': t1, 'file': f, **ex}
    if 'hit' not in d and 'src_exact' not in d: d['src'] = 'auto'
    d['why'] = why; beds.append(d)
spec = {
    '_note': 'Музыка L005 (подача Топлеса v3, как L004) по подаче Топлеса (MOOD_MAP.md). Собрано build_spec.py — не править руками. tools/music_v2.py -> out/full_v2/music.wav + out/master.wav. '
             't0/t1 — начала фраз или слово голоса {w, near, edge, dt}; смена куска — рез 80 мс (xf_default) или стоп; src auto — ровный кусок трека с сильной доли, '
             'не повторяющий взятые; hit — сильная доля трека src попадает в кадр film; tapestop — «остановка плёнки» в конце куска; stops — тишина; risers — шум до −5 LU '
             'к голосу с обрывом на слове; forward — только музыка, вперёд до уровня голоса; ramps — подъём к финалу; tail_s — хвост после картинки.',
    'ref_lufs': -20.0,
    'mood_gain_db': {'intrigue': 0, 'detective': 0, 'curious': 0, 'light': 0, 'tension': 0, 'crash': 1.0, 'rally': 1.0, 'hope': 0.5, 'weighty': -2.0,
                     'list': 4.5, 'finale': 0, 'warm': 0},
    'beds': beds,
    'motifs': {'crash': {'file': 'inc-danse-macabre-big-hit-1', 'src_exact': 0.48, 'dur': 3.0, 'fade_out': 1.5, 'gain_db': 0.0, 'dip_db': -14, 'dip_s': 1.5,
                         'why': 'тяжёлый оркестровый удар — только два пика: хук (серебро падает вдвое) и серебряный четверг'}},
    'stings': [{'kind': k, 'at': at, 'why': why} for k, at, why in S],
    'stops': [{'t0': a, 't1': b, 'why': why} for a, b, why in STOPS],
    'risers': [{'to': to, 'dur': d, 'rel_db': 5.0, 'why': why} for to, d, why in RISERS],
    'mutes': [],
    'forward': [{'t0': round(a + .12, 3), 't1': round(b - .12, 3), 'db': 7.0, 'why': 'титр главы: только музыка — вперёд (до уровня голоса − 7 дБ: пауза 1 с, запас голоса в окнах 1.5 с)'} for a, b in GAPS]
               + [{'t0': 694.75, 't1': 697.02, 'db': 4.0, 'ramp': 0.3, 'ramp_out': False, 'why': 'аутро: после «Tell me in the comments» — ложка под лампой, музыка вперёд до конца картинки'}],
    'ramps': [{'t0': 683.12, 't1': 690.99, 'db': 3.0, 'why': 'финал: к выводу и вопросу подложка громче на 3 дБ (правило 12)'}],
    'tail_s': 0.0,
    'duck': {'depth_db': -7.0, 'attack_ms': 60, 'release_ms': 450, 'hold_ms': 150, 'sting_depth_db': -2.0},
    'eq': {'peak_hz': 2500, 'gain_db': -3.0, 'q': 0.7},
    'ceiling_dbtp': -1.6, 'xf_default': 0.08, 'guard_db': 12.0, 'guard_max_db': 16.0, 'sting_below_voice_db': 3.0, 'target_music_lufs': -30.0,   # L005: медиана ≈ −16 LU под голосом (правило 2)
}
json.dump(spec, open(HERE / 'music_v2_spec.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(f'фонов {len(beds)}, стингов {len(S)} -> {HERE / "music_v2_spec.json"}')

# ---------- MOOD_MAP.md (из этой же таблицы; замеры — из out/full_v2/report.json, если сведено) ----------
import re
WORDS = json.load(open(HERE.parents[1] / 'animatic/words.json', encoding='utf-8'))['words']
nrm = lambda w: re.sub(r"[^a-z0-9$%]", '', w.lower().replace("'", ''))


def tt(x):
    if isinstance(x, (int, float)): return float(x)
    w = min((w for w in WORDS if nrm(w['w']) == nrm(x['w']) and abs(w['s'] - x['near']) < 3), key=lambda w: abs(w['s'] - x['near']))
    return w['e' if x.get('edge') == 'e' else 's'] + x.get('dt', 0)


mm = lambda t: f"{int(t // 60)}:{t % 60:04.1f}"
TITLE = {f: ' '.join(x.capitalize() for x in f[4:].split('-')) for f in {b['file'] for b in beds} | {m['file'] for m in spec['motifs'].values()}}
TITLE.update({'inc-night-docks-sax': 'Night Docks Sax', 'inc-i-knew-a-guy': 'I Knew a Guy', 'inc-cut-and-run': 'Cut and Run', 'inc-pixel-peeker-polka-slower': 'Pixel Peeker Polka - slower',
              'inc-phantom-from-space': 'Phantom from Space', 'inc-stay-the-course': 'Stay the Course',
              'inc-danse-macabre-big-hit-1': 'Danse Macabre - Big Hit 1', 'inc-danse-macabre-big-hit-2': 'Danse Macabre - Big Hit 2'})
MOODS = {'intrigue': 'интрига', 'detective': 'детектив', 'curious': 'интересное', 'light': 'светлый щипковый (после шутки)', 'tension': 'напряжение',
         'crash': 'обвал', 'rally': 'разгон', 'hope': 'надежда', 'weighty': 'тяжёлая мысль', 'list': 'список-обещание', 'finale': 'финал'}
rep_p = HERE.parent / 'out' / 'full_v2' / 'report.json'
R = json.load(open(rep_p, encoding='utf-8')) if rep_p.exists() else None
lines = ['# L005 — карта настроений музыки (подача Топлеса v3, как L004)', '',
         'Правила — `raw/research/2026-11-24-toples-delivery-study.md`, «Музыка и звук (подробно)» и «Правила сведения»; волна эмоций — `production/L005/direction.md`. Подложка почти сплошная,',
         f'**{len(beds)} кусков** (медиана {sorted(tt(b["t1"]) - tt(b["t0"]) for b in beds)[len(beds) // 2]:.0f} с), смена — **рез на начале фразы** (хвост ≤ 80 мс) или **через стоп-тишину**;',
         'эмбиент-электроника (пэды, щипковые переборы, держащаяся низкая нота, мало ударных; барабаны — только список и ралли); шутки — в тишине или на',
         'светлом щипковом куске или в стопе; комедийных мотивов и стингов на «But…» нет (акцент — смена трека или стоп); тяжёлый удар — только два пика (хук, серебряный четверг).',
         'Уровень музыки — по правилу 2 Топлеса: медиана ≈ 16 дБ под голосом (у L004 было ~11). Передышка (5:39–6:21) и пауза 4.8 с (8:53–8:58) — без музыки.',
         'Данные — `music_v2_spec.json` (собирает `build_spec.py`, эта страница — оттуда же), сборка — `../tools/music_v2.py` → `../out/master.wav`.',
         '**Рауан на слух не проверял.**', '',
         '| время | настроение | трек | что в кадре / зачем |', '|---|---|---|---|']
for b in beds: lines.append(f"| {mm(tt(b['t0']))}–{mm(tt(b['t1']))} | {MOODS.get(b['mood'], b['mood'])} | {TITLE[b['file']]} | {b['why']} |")
SR_ = {round(x['t0'], 1): x for x in (R or {}).get('stops', [])}
lines += ['', '## Тишина (стопы, правило 5)', '', 'Музыка уходит в цифровой ноль на 30 мс-рампах; голос и эффекты звучат. Возвращается — со следующей фразой (ответом).', '',
          '| время | длина, с | музыка внутри, dBFS | где |', '|---|---|---|---|']
for a, b, why in STOPS:
    t0_, t1_ = tt(a), tt(b); x = SR_.get(round(t0_, 1), {})
    lines.append(f"| {mm(t0_)}–{mm(t1_)} | {t1_ - t0_:.2f} | {x.get('music_max400_dbfs', '—')} | {why} |")
lines += ['', '## Оформленные входы и удары', '']
for to, d, why in RISERS: lines.append(f"- Райзер {d} с (шум, полоса 400 Гц → 9 кГц) до −5 LU к голосу, обрыв на слове: {mm(tt(to))} — {why}.")
for k, at, why in S: lines.append(f"- Тяжёлый удар (Danse Macabre Big Hit 1; в эффектах `hit.reveal` + спад `power.down`): {mm(tt(at))} — {why}.")
lines += ['- Список «In the next eleven minutes…»: самый плотный трек (+4.5 дБ к предыдущему).',
          '- Титры глав (пауза голоса 1.0 с — шкала заморожена): «только музыка» — вперёд на +7 дБ. Аутро — 2.3 с до конца картинки (хвоста после картинки нет:',
          '  финальный мукс повторяется на финальной картинке). Финал гл. 13–14 — один трек, к вопросу +3 дБ, вопрос — в тишине.']
lines += ['', '## Уровни', '',
          'Кусок выровнен к −20 LUFS до прижима (поправки: список +4.5, обвал/разгон +1, тяжёлая мысль −2) и подрезан `gain_db`. Провал 2.5 кГц −3 дБ.',
          'Прижим по голосу −7 дБ + страж: где в окне 1.5 с запас голос − музыка под речью < 12 дБ, музыка прижимается ещё (до 16 дБ). Цель музыки −30 LUFS.', '']
if R:
    V = R['voice_minus_music_under_speech_db']; E = R['ebur128']; G = R['music_rms_db_speech_vs_gaps']; X = R.get('sfx_vs_voice_peaks_db', {})
    lines += [f"Замер (`../out/full_v2/report.json`): мастер **{E['I']} LUFS, {E['TP']} dBTP**; голос {R['stem_lufs']['voice']}, музыка {R['stem_lufs']['music']}, эффекты {R['stem_lufs'].get('sfx')},",
              f"подложки {R['stem_lufs'].get('amb')} LUFS; запас голос − музыка под речью (окна 1.5 с) — медиана {V['median']}, p10 {V['p10']}, p5 {V['p5']} дБ,",
              f"**≥ 8 дБ в {V['pct_ge_8db']} % окон** (без окон с тремя ударами обвала — {V['beds_only_pct_ge_8db']} %; остальные провалы — паузы титров, где музыка выходит вперёд); музыка в паузах ≥ 1 с громче, чем под речью, на",
              f"{round(G['gaps_median'] - G['speech_median'], 1)} дБ; эффекты к пикам голоса (50 мс): медиана {X.get('median')}, p95 {X.get('p95')} дБ, ≤ −12 дБ — {X.get('pct_within_-12')} % событий."]
else:
    lines += ['Замера ещё нет: `../tools/music_v2.py` не запускался.']
lines += ['', '## Sources', '', '- `production/L005/out/lines_fish.json`, `production/L005/animatic/words.json` — фразы и слова',
          '- `production/L005/script.md`, `production/L005/direction.md` — сценарий, волна эмоций, передышка и пауза',
          '- `raw/research/2026-11-24-toples-delivery-study.md` — подача Топлеса (разд. 6–7, «Музыка и звук (подробно)»)',
          '- `production/L004/sound/music/MOOD_MAP.md` — схема L004 v3']
(HERE / 'MOOD_MAP.md').write_text('\n'.join(lines) + '\n', encoding='utf-8')
print('MOOD_MAP.md')

# ---------- MUSIC.md: треки, лицензии, блок в описание (порядок — первое появление в ролике) ----------
LED = {x['id']: x for x in json.load(open(HERE / 'music_ledger.json', encoding='utf-8'))}
order = []
for f in [b['file'] for b in beds] + [spec['motifs'][k]['file'] for k, _, _ in S]:
    if f not in order: order.append(f)
NEW = set()   # L005: новых треков нет — все из реестра L001–L004
uses = {f: sum(b['file'] == f for b in beds) for f in order}
st_uses = {f: sum(spec['motifs'][k]['file'] == f for k, _, _ in S) for f in order}
miss = [f for f in order if f not in LED or LED[f].get('license') != 'CC BY 4.0']
if miss: raise SystemExit(f'нет лицензии CC BY 4.0 в music_ledger.json: {miss}')
ml = ['# L005 — музыка: треки, лицензии, раскладка', '',
      'Музыка по этапам повествования и по блокам — карта `MOOD_MAP.md`, данные `music_v2_spec.json` (собирает `build_spec.py`), сборка `../tools/music_v2.py`',
      f'→ `../out/master.wav`. {len(order)} треков Kevin MacLeod (incompetech.com), все **CC BY 4.0**: коммерция и монетизация на YouTube разрешены,',
      'резать и сводить можно, обязательна строка автора в описании ролика (блок ниже). Реестр — `music_ledger.json` (адрес файла, ISRC, sha256,',
      'дата проверки лицензии). Файлы — `candidates/` (в git не кладём: `*.mp3` в .gitignore), анализ (темп, доли, громкость, полоса речи) — `analysis/`.',
      'Новых треков нет: все из реестра L001–L004 (`music_ledger.json`, копия L004; файлы `candidates/` скопированы из L004).',
      '**Рауан на слух не проверял.**', '',
      '| трек | кусков | ударов | BPM | тональность | полоса речи 1–4 кГц | новый |', '|---|---|---|---|---|---|---|']
for f in order:
    A = json.load(open(HERE / 'analysis' / f'{f}.json', encoding='utf-8')); sp = A.get('spectrum', {})
    band = sp.get('1_4k_share_pct') if isinstance(sp, dict) else None
    ml.append(f"| {TITLE[f]} | {uses[f]} | {st_uses[f]} | {A.get('tempo_bpm')} | {(A.get('key') or {}).get('key', '—') if isinstance(A.get('key'), dict) else A.get('key')} | "
              f"{f'{band:.1f} %' if band is not None else '—'} | {'да' if f in NEW else ''} |")
ml += ['', '## Блок в описание ролика', '', 'Перед публикацией сверить на https://incompetech.com/music/royalty-free/licenses/.', '', '```', 'Music (edited to fit the video):', '']
for f in order: ml += [LED[f]['attribution'], '']
ml[-1:] = ['```', '', '## Sources', '', '- `production/L005/sound/music/music_ledger.json` (копия L004) — адреса, ISRC, sha256, дата проверки лицензии',
           '- `production/L004/sound/music/MUSIC.md` — треки L004 и их замеры']
(HERE / 'MUSIC.md').write_text('\n'.join(ml) + '\n', encoding='utf-8')
print('MUSIC.md')
