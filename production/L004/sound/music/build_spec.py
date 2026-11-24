#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""build_spec.py — собирает music_v2_spec.json (музыка L004 по настроениям, v3 — подача Топлеса) из таблицы ниже. Правка музыки — здесь, затем:
  python -X utf8 sound/music/build_spec.py && C:/dev/tools/sound-venv/Scripts/python.exe -X utf8 sound/tools/music_v2.py   (из production/L004)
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
# v3 (2026-11-24, подача Топлеса: raw/research/2026-11-24-toples-delivery-study.md «Музыка и звук (подробно)», решение координатора):
# 22 куска (медиана ~30 с), смена — рез на начале фразы (хвост ≤ 80 мс) или через стоп-тишину; эмбиент-электроника вместо нуара и «смешной» музыки.
B = [
    ('m01', 'intrigue', W('no', 4.225, 's'), W('worst', 17.08, 's'), 'inc-rising-tide', {'gain_db': -1, 'xf_in': 0},
     "хук: первая фраза и догадки («Look at this chart. Bitcoin? My sleep schedule?») — без музыки; подложка входит на ответе «No. This is Intel», рекорд, ×4"),
    ('m02', 'crash', W('worst', 17.08, 's'), 28.24, 'inc-long-note-three', {},
     "обвал 30.10: тяжёлый удар на «worst», дальше низкая держащаяся нота; «…billion dollars — gone» — в тишине; «−$400 до ужина»"),
    ('m03', 'intrigue', 28.24, 38.34, 'inc-galactic-rap', {'gain_db': -1},
     "«And here's the crazy part»: Intel видела беды и говорила «no, thanks» — Отеллини со штампом, «It's a phone. — Exactly. No, thanks.»"),
    ('m04', 'list', 38.34, 53.711, 'inc-limit-70', {'src_exact': 112.87},
     "список «In the next ten minutes…» — самый плотный кусок (электропиано, синты, мягкий пульс), на +4.5 дБ к предыдущему; свист на каждый пункт. "
     "v4 (правка Рауана 2026-11-24: Ethernight Club «выбивался»): ближайший к соседям трек по цифрам — sound/music/MATCH_v4.md"),
    ('m05', 'curious', 53.711, 101.599, 'inc-ossuary-7-resolve', {'src_exact': 166.74},
     "«But first — how do you get that big?» → гл. 1: 1971, мозг на ногте, ПК, Wintel, «Intel Inside», «the other one», джингл (музыка уступает пению), фабрики. "
     "v4: вместо Digital Lemonade — спокойная синт-подложка без ударных, ближайшая к соседям по цифрам (MATCH_v4.md)"),
    ('m06', 'detective', 101.599, 137.64, 'inc-secrets-of-the-schoolyard', {'gain_db': -2},
     "BUT «king for thirty years… stop looking at the door» → гл. 2: 2006, Джобс звонит, расчёт Отеллини, «Trust me», «Intel passes», миллиард iPhone, ×100"),
    ('m07', 'weighty', 137.64, 159.94, 'inc-floating-cities', {'gain_db': -1.5},
     "батарея как подросток ест пиццу — и тяжёлая мысль: «Intel didn't just lose one phone… gets nothing»; BUT «even bigger» → титр гл. 3"),
    ('m08', 'detective', 159.94, 189.66, 'inc-unwritten-return', {},
     "гл. 3: 2005, NYT — Nvidia за 20 млрд, совет «нет» (штамп), «Too expensive… Exactly»; Larrabee: 2008, 2009, к 2010 мечта мертва"),
    ('m09', 'curious', 189.66, W('right', 248.95, 's', -0.6), 'inc-mesmerizing-galaxy', {'gain_db': -2},
     "«And here's the twist»: игровые чипы — для ИИ, ChatGPT, «Not Intel.», Nvidia дороже десяти Intel; стоп на ставке «Twenty billion dollars.» — тот же трек "
     "с ответа; Bitcoin за $1; второй шанс — OpenAI 2017, Свон «Hard pass» (штамп), «хобби Intel»; BUT «still had its factories» → стоп на «Right?»"),
    ('m11', 'curious', W('right', 248.95, 'e'), 306.81, 'inc-intuit', {'xf_in': 0},
     "гл. 4 (титр — музыка вперёд): переключатели, 10 нм, график едет 2016 → 2019, EUV TSMC с орбиты, «more coffee», TSMC впереди, паника; BUT «customer was watching»"),
    ('m12', 'detective', 306.81, 356.551, 'inc-babylon', {},
     "гл. 5: Apple уходит (WWDC 2020), M1 «Built by… TSMC», Faster. Cooler. Battery.; BUT «But in reputation?», баг-репортёр, «So let's count»; «called back an old one»"),
    ('m13', 'hope', 356.551, 393.944, 'inc-inspired', {},
     "гл. 6: Гелсингер, 486-й, «chips for everyone», фабрика по найму, Аризона, Огайо, Европа, 100 млрд, «король снова на троне»"),
    ('m14', 'tension', 393.944, W('falls', 414.28, 's'), 'inc-chase-pulse', {'gain_db': -3},
     "BUT «But a factory for hire needs one thing» — «Customers.»; клиентка и «…Yes.»; август 2024: −15 % людей"),
    ('m15', 'crash', W('falls', 414.28, 's'), 437.43, 'inc-long-note-three', {},
     "обвал: «falls twenty-six percent» (тяжёлый удар), худший день за 50 лет, вылет из Dow — «Nvidia», −19 млрд, Гелсингер ушёл"),
    ('m16', 'detective', 437.43, W('nvidia', 484.02, 's'), 'inc-crypto', {'gain_db': -1},
     "гл. 7: Тан, холодное письмо, Трамп «CONFLICTED», Белый дом, 10 % государству, «свободная комната», SoftBank → райзер с обрывом на «Nvidia»"),
    ('m17', 'light', W('nvidia', 484.02, 's'), 495.42, 'inc-night-cave', {'xf_in': 0},
     "«Nvidia. Five billion. Remember?» — теперь Nvidia покупает кусок Intel; «Hi. I'm here to help. — …I hate this.» (светлый щипковый кусок)"),
    ('m18', 'curious', 495.42, W('silence', 527.31, 's', -0.08), 'inc-thinking-music', {},
     "BUT «But then, something strange happened» → гл. 8: агенты, обычные процессоры; Маск, WSJ, Трамп; «Apple and Intel?» → стоп на «Silence.»"),
    ('m19', 'rally', 528.19, 544.3, 'inc-cut-and-run', {'hit': {'film': W('up', 528.77, 's'), 'src': 65.53}, 'xf_in': 0, 'xf_out': 0, 'tapestop': 1.2},
     "РАЛЛИ: «up, and up, and up» — раздел с барабанами на первое «up»; ×4, $1000 → $4000; «Intel is back! — The chart!» → «остановка плёнки» в тишину на «But»"),
    ('m20', 'tension', 546.08, W('minus', 573.87, 's'), 'inc-stay-the-course', {'xf_in': 0},
     "гл. 9 (титр — музыка вперёд): квартал хороший, ЦОД +80 %; прогноз слабее, память, Израиль; «Good news and bad news…» → райзер с обрывом на «minus»"),
    ('m21', 'crash', W('minus', 573.87, 's'), W('who', 593.76, 's', -0.06), 'inc-long-note-three', {},
     "обвал: «minus twenty-nine percent» (тяжёлый удар), $1000 → < $400, худший день с 1974; иск, увольнения, первый клиент → стоп на «Who is it? — He won't say.»"),
    ('m22', 'light', W('the', 595.74, 's'), 604.671, 'inc-cherry-blossom', {'xf_in': 0},
     "ответ: «The stock jumps sixteen percent»; «пульс на фильме ужасов» (светлый щипковый кусок после стопа)"),
    ('m23', 'finale', 604.671, 663.479, 'inc-i-knew-a-guy', {'src_exact': round(154.92 - (661.5 - 604.671), 3), 'xf_out': 0, 'tail_fade': 2.0},
     "гл. 10 — один трек до конца (тема канала): вывод, iPhone? Nvidia? машины?, счёт; к вопросу громче на +3.5 дБ, стоп на «…the biggest no, thanks»; ответ «Tell me in the comments» — "
     "музыка возвращается и после последней фразы выходит вперёд на 12 с (финальный аккорд ~11:01.5)"),
]

S = [   # вид, слово, зачем — только тяжёлые удары обвала (комедийные мотивы и BUT-стинги убраны по правилам Топлеса)
    ('crash', W('worst', 17.08, 's'), "«its worst day since 1974» — обвал 30.10 (хук)"),
    ('crash', W('falls', 414.28, 's'), "«The stock falls twenty-six percent in a day»"),
    ('crash', W('minus', 573.87, 's'), "«The next day, minus twenty-nine percent»"),
]
STOPS = [   # стоп-тишина 0.8–2 с (правило 5): музыка ≤ −50 LUFS, голос сухой
    (0.0, W('no', 4.225, 's'), 'хук: «Look at this chart. Bitcoin? My sleep schedule?» — без музыки (вопросы зрителю), подложка входит на ответе «No.»'),
    (W('dollars', 22.18, 's'), W('thats', 24.12, 's'), 'ставка хука «One hundred and forty billion dollars — gone.»'),
    (W('dollars', 211.83, 's', -0.9), W('thats', 212.88, 's'), 'ставка «Twenty billion dollars.»'),
    (W('right', 248.95, 's', -0.6), W('right', 248.95, 'e'), 'BUT «But at least Intel still had its factories. — Right?» (вопрос), дальше титр гл. 4'),
    (W('silence', 527.31, 's', -0.08), W('the', 528.19, 's'), '«Apple and Intel? — Silence.» — ответ ралли на «The stock goes up»'),
    (544.3, 546.08, 'BUT «But a chart can go both ways.» — после «остановки плёнки», дальше титр гл. 9'),
    (W('who', 593.76, 's', -0.06), W('the', 595.74, 's'), 'вопрос «Who is it? — He won\'t say.» — музыка возвращается на «The stock jumps…»'),
    (W('biggest', 648.01, 's', -0.02), W('tell', 650.05, 's'), 'финальный вопрос «…or just the biggest no, thanks in tech history?» (удар штампа в тишине) — музыка возвращается на «Tell me in the comments»'),
]
RISERS = [   # оформленный вход (правило 6), не больше трёх; третий — «остановка плёнки» у m19
    (W('nvidia', 484.02, 's'), 2.4, 'раскрытие «And in September — another investor. ‖ Nvidia.»'),
    (W('minus', 573.87, 's'), 1.8, 'обвал «The next day, ‖ minus twenty-nine percent» (удар)'),
]
GAPS = [(55.777, 56.777), (105.978, 106.978), (160.112, 161.112), (249.41, 250.408), (306.984, 307.984), (356.63, 357.63), (437.73, 438.733),
        (498.036, 499.036), (546.33, 547.33), (603.671, 604.671)]   # титры глав: паузы голоса 1.0 с (шкала заморожена — длиннее не бывает)

beds = []
for id_, mood, t0, t1, f, ex, why in B:
    d = {'id': id_, 'mood': mood, 't0': t0, 't1': t1, 'file': f, **ex}
    if 'hit' not in d and 'src_exact' not in d: d['src'] = 'auto'
    d['why'] = why; beds.append(d)
spec = {
    '_note': 'Музыка L004 v3 по подаче Топлеса (MOOD_MAP.md). Собрано build_spec.py — не править руками. tools/music_v2.py -> out/full_v2/music.wav + out/master.wav. '
             't0/t1 — начала фраз или слово голоса {w, near, edge, dt}; смена куска — рез 80 мс (xf_default) или стоп; src auto — ровный кусок трека с сильной доли, '
             'не повторяющий взятые; hit — сильная доля трека src попадает в кадр film; tapestop — «остановка плёнки» в конце куска; stops — тишина; risers — шум до −5 LU '
             'к голосу с обрывом на слове; forward — только музыка, вперёд до уровня голоса; ramps — подъём к финалу; tail_s — хвост после картинки.',
    'ref_lufs': -20.0,
    'mood_gain_db': {'intrigue': 0, 'detective': 0, 'curious': 0, 'light': 0, 'tension': 0, 'crash': 1.0, 'rally': 1.0, 'hope': 0, 'weighty': -2.0,
                     'list': 4.5, 'finale': 0},
    'beds': beds,
    'motifs': {'crash': {'file': 'inc-danse-macabre-big-hit-1', 'src_exact': 0.48, 'dur': 3.0, 'fade_out': 1.5, 'gain_db': 0.0, 'dip_db': -14, 'dip_s': 1.5,
                         'why': 'тяжёлый оркестровый удар — обвал акции (оставлен решением: −26 % и −29 %, и обвал 30.10 в хуке)'}},
    'stings': [{'kind': k, 'at': at, 'why': why} for k, at, why in S],
    'stops': [{'t0': a, 't1': b, 'why': why} for a, b, why in STOPS],
    'risers': [{'to': to, 'dur': d, 'rel_db': 5.0, 'why': why} for to, d, why in RISERS],
    'mutes': [{'t0': 90.0, 't1': 91.9, 'db': -14, 'why': 'помощник поёт джингл «Bum, bum, bum, BUM» — музыка уступает'}],
    'forward': [{'t0': round(a + .12, 3), 't1': round(b - .12, 3), 'db': 7.0, 'why': 'титр главы: только музыка — вперёд (до уровня голоса − 7 дБ: пауза 1 с, запас голоса в окнах 1.5 с)'} for a, b in GAPS]
               + [{'t0': 651.08, 't1': 663.479, 'db': 2.0, 'ramp': 0.4, 'ramp_out': False, 'why': 'аутро: после «Tell me in the comments» музыка вперёд 12 с'}],
    'ramps': [{'t0': 639.6, 't1': 646.4, 'db': 3.5, 'why': 'финал: к выводу и вопросу в комментарии подложка громче на 3.5 дБ'}],
    'tail_s': 10.0,
    'duck': {'depth_db': -7.0, 'attack_ms': 60, 'release_ms': 450, 'hold_ms': 150, 'sting_depth_db': -2.0},
    'eq': {'peak_hz': 2500, 'gain_db': -3.0, 'q': 0.7},
    'ceiling_dbtp': -1.6, 'xf_default': 0.08, 'guard_db': 9.0, 'guard_max_db': 12.0, 'sting_below_voice_db': 3.0, 'target_music_lufs': -25.0,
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
TITLE.update({'inc-i-knew-a-guy': 'I Knew a Guy', 'inc-cut-and-run': 'Cut and Run', 'inc-pixel-peeker-polka-slower': 'Pixel Peeker Polka - slower',
              'inc-phantom-from-space': 'Phantom from Space', 'inc-stay-the-course': 'Stay the Course',
              'inc-danse-macabre-big-hit-1': 'Danse Macabre - Big Hit 1', 'inc-danse-macabre-big-hit-2': 'Danse Macabre - Big Hit 2'})
MOODS = {'intrigue': 'интрига', 'detective': 'детектив', 'curious': 'интересное', 'light': 'светлый щипковый (после шутки)', 'tension': 'напряжение',
         'crash': 'обвал', 'rally': 'разгон', 'hope': 'надежда', 'weighty': 'тяжёлая мысль', 'list': 'список-обещание', 'finale': 'финал'}
rep_p = HERE.parent / 'out' / 'full_v2' / 'report.json'
R = json.load(open(rep_p, encoding='utf-8')) if rep_p.exists() else None
lines = ['# L004 — карта настроений музыки (v3, подача Топлеса)', '',
         'Правила — `raw/research/2026-11-24-toples-delivery-study.md`, раздел «Музыка и звук (подробно)», и решение 2026-11-24: подложка почти сплошная,',
         f'**{len(beds)} кусков** (медиана {sorted(tt(b["t1"]) - tt(b["t0"]) for b in beds)[len(beds) // 2]:.0f} с), смена — **рез на начале фразы** (хвост ≤ 80 мс) или **через стоп-тишину**;',
         'эмбиент-электроника (пэды, щипковые переборы, держащаяся низкая нота, мало ударных; барабаны — только список и ралли); шутки — в тишине или на',
         'светлом щипковом куске; комедийных мотивов и стингов на «But…» нет (акцент — смена трека или стоп); тяжёлый удар оставлен на трёх обвалах.',
         'Уровень музыки — наш (~11 LU под голосом, Рауан просил «хорошо слышно»), запас голоса ≥ 8 дБ в ≥ 97 % окон речи.',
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
lines += ['', '## Оформленные входы и удары', '',
          '- «Остановка плёнки» (скорость 1 → 0 за 1.2 с) ралли Cut and Run в тишину на «But a chart can go both ways» (9:04.3).']
for to, d, why in RISERS: lines.append(f"- Райзер {d} с (шум, полоса 400 Гц → 9 кГц) до −5 LU к голосу, обрыв на слове: {mm(tt(to))} — {why}.")
for k, at, why in S: lines.append(f"- Тяжёлый удар (Danse Macabre Big Hit 1; в эффектах `hit.reveal` + спад `power.down`): {mm(tt(at))} — {why}.")
lines += ['- Список «In the next ten minutes…»: самый плотный трек (+4.5 дБ к предыдущему), в эффектах свист `whoosh.air` на каждый из шести пунктов (≈ −16 дБ к голосу).',
          '- Титры глав (пауза голоса 1.0 с — шкала заморожена) и аутро: «только музыка» — вперёд до уровня голоса − 3 дБ (аутро − 2 дБ, 12 с после последней фразы;',
          '  картинка продлена последним кадром на 10 с). Финал гл. 10 — один трек, к вопросу в комментарии +3.5 дБ.',
          '- Джингл «Bum, bum, bum, BUM» (1:30.0–1:31.9) — музыка уступает пению (−14 дБ).']
lines += ['', '## Уровни', '',
          'Кусок выровнен к −20 LUFS до прижима (поправки: список +4.5, обвал/разгон +1, тяжёлая мысль −2) и подрезан `gain_db` (Chase Pulse −3, Secrets of the',
          'Schoolyard −2 — 6 % энергии в полосе речи, мелодичные −1…−1.5). Провал 2.5 кГц −3 дБ. Прижим по голосу мягче, чем в L003: −7 дБ (было −11; у Топлеса',
          'дакинга нет) + страж: где в окне 1.5 с запас голос − музыка под речью < 9 дБ, музыка прижимается ещё (до 12 дБ). Цель музыки −25 LUFS.', '']
if R:
    V = R['voice_minus_music_under_speech_db']; E = R['ebur128']; G = R['music_rms_db_speech_vs_gaps']; X = R.get('sfx_vs_voice_peaks_db', {})
    lines += [f"Замер (`../out/full_v2/report.json`): мастер **{E['I']} LUFS, {E['TP']} dBTP**; голос {R['stem_lufs']['voice']}, музыка {R['stem_lufs']['music']}, эффекты {R['stem_lufs'].get('sfx')},",
              f"подложки {R['stem_lufs'].get('amb')} LUFS; запас голос − музыка под речью (окна 1.5 с) — медиана {V['median']}, p10 {V['p10']}, p5 {V['p5']} дБ,",
              f"**≥ 8 дБ в {V['pct_ge_8db']} % окон** (без окон с тремя ударами обвала — {V['beds_only_pct_ge_8db']} %; остальные провалы — паузы титров, где музыка выходит вперёд); музыка в паузах ≥ 1 с громче, чем под речью, на",
              f"{round(G['gaps_median'] - G['speech_median'], 1)} дБ; эффекты к пикам голоса (50 мс): медиана {X.get('median')}, p95 {X.get('p95')} дБ, ≤ −12 дБ — {X.get('pct_within_-12')} % событий."]
else:
    lines += ['Замера ещё нет: `../tools/music_v2.py` не запускался.']
lines += ['', '## Sources', '', '- `production/L004/out/lines_fish.json`, `production/L004/animatic/words.json` — фразы и слова',
          '- `production/L004/script.md`, `production/L004/shotlist.md` (таблица «BUT-акценты») — сценарий и повороты',
          '- `raw/research/2026-11-24-toples-delivery-study.md` — подача Топлеса (разд. 6–7, «Музыка и звук (подробно)»)',
          '- `production/L003/sound/music/MOOD_MAP.md` — схема L003 v2']
(HERE / 'MOOD_MAP.md').write_text('\n'.join(lines) + '\n', encoding='utf-8')
print('MOOD_MAP.md')

# ---------- MUSIC.md: треки, лицензии, блок в описание (порядок — первое появление в ролике) ----------
LED = {x['id']: x for x in json.load(open(HERE / 'music_ledger.json', encoding='utf-8'))}
order = []
for f in [b['file'] for b in beds] + [spec['motifs'][k]['file'] for k, _, _ in S]:
    if f not in order: order.append(f)
NEW = {x['id'] for x in json.load(open(HERE / 'fetch_l004.json', encoding='utf-8'))}
uses = {f: sum(b['file'] == f for b in beds) for f in order}
st_uses = {f: sum(spec['motifs'][k]['file'] == f for k, _, _ in S) for f in order}
miss = [f for f in order if f not in LED or LED[f].get('license') != 'CC BY 4.0']
if miss: raise SystemExit(f'нет лицензии CC BY 4.0 в music_ledger.json: {miss}')
ml = ['# L004 — музыка: треки, лицензии, раскладка', '',
      'Музыка по этапам повествования и по блокам — карта `MOOD_MAP.md`, данные `music_v2_spec.json` (собирает `build_spec.py`), сборка `../tools/music_v2.py`',
      f'→ `../out/master.wav`. {len(order)} треков Kevin MacLeod (incompetech.com), все **CC BY 4.0**: коммерция и монетизация на YouTube разрешены,',
      'резать и сводить можно, обязательна строка автора в описании ролика (блок ниже). Реестр — `music_ledger.json` (адрес файла, ISRC, sha256,',
      'дата проверки лицензии). Файлы — `candidates/` (в git не кладём: `*.mp3` в .gitignore), анализ (темп, доли, громкость, полоса речи) — `analysis/`.',
      f'Новые для L004 (скачаны 2026-11-24, `../tools/music_fetch.py`): {", ".join(TITLE[f] for f in order if f in NEW)}; остальные — из L001–L003.',
      f'Скачаны, но не вошли (после перехода на подачу Топлеса — без комедийной музыки и нуара): {", ".join(sorted(x["title"] for x in json.load(open(HERE / "fetch_l004.json", encoding="utf-8")) if x["id"] not in order))}.',
      '**Рауан на слух не проверял.**', '',
      '| трек | кусков | ударов | BPM | тональность | полоса речи 1–4 кГц | новый |', '|---|---|---|---|---|---|---|']
for f in order:
    A = json.load(open(HERE / 'analysis' / f'{f}.json', encoding='utf-8')); sp = A.get('spectrum', {})
    band = sp.get('1_4k_share_pct') if isinstance(sp, dict) else None
    ml.append(f"| {TITLE[f]} | {uses[f]} | {st_uses[f]} | {A.get('tempo_bpm')} | {(A.get('key') or {}).get('key', '—') if isinstance(A.get('key'), dict) else A.get('key')} | "
              f"{f'{band:.1f} %' if band is not None else '—'} | {'да' if f in NEW else ''} |")
ml += ['', '## Блок в описание ролика', '', 'Перед публикацией сверить на https://incompetech.com/music/royalty-free/licenses/.', '', '```', 'Music (edited to fit the video):', '']
for f in order: ml += [LED[f]['attribution'], '']
ml[-1:] = ['```', '', '## Sources', '', '- `production/L004/sound/music/music_ledger.json` — адреса, ISRC, sha256, дата проверки лицензии',
           '- `production/L003/sound/music/MUSIC.md`, `production/L001/sound/music/MUSIC.md` — треки прошлых роликов и их замеры']
(HERE / 'MUSIC.md').write_text('\n'.join(ml) + '\n', encoding='utf-8')
print('MUSIC.md')
