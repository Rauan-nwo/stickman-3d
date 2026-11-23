# L003 — финальная озвучка Fish Audio (EN)

Английская дорожка ролика «Nvidia without Jensen» на конвейере L002 (`production/L002/voice_fish/`), скопированном без
переписывания. Модель `s2.1-pro-free`, NARRATOR и JENSEN — настройки L002 без изменений. RU не делался.

## Что где

| файл | что это |
|---|---|
| `../make_narration.py` | `script.md` → `../narration.txt` (159 строк: фраза рассказчика или реплика `[ИМЯ] текст`) |
| `narration_directed.txt` | те же 159 строк с метками режиссуры S2 |
| `cast.json` | голос на каждого из 12 говорящих: id, имя в библиотеке Fish, speed, `f0_hz` (проба), `f0_track_hz` (дорожка), заметка |
| `cast_candidates.json`, `cast_probe.py` | кандидаты и пробы новых ролей (`out/cast_probe/*.mp3`, `out/cast_probe/probe.json`) |
| `role_f0.py` | медиана f0 каждой роли по дорожке → `f0_track_hz` в `cast.json` |
| `fishlib.py`, `fish_voice.py`, `fish_mix.py`, `check_dropouts.py` | конвейер L002 |
| `out/voice_fish_en.mp3` | дорожка целиком |
| `out/lines_fish.json` | строки и слова с таймингами (`line, speaker, voice, text, start, end, words[{w,s,e}]`) |
| `out/fish_verify_en.json`, `out/fish_levels_en.json`, `out/fish_takes_en.json`, `out/fish_cache/`, `out/fish_trim/`, `out/fish_run*_en.log` | проверка, уровни, дубли, кеш, логи (в git не идут: `production/**/out/`) |

## Что изменено против L002

- Пути: `L002` → `L003`; приватный файл голосов — `raw/_secrets/l003_cast_private.json` (не нужен, его нет).
- `make_narration.py`: в `script.md` L003 нет `<!-- SCRIPT START -->`. Новые `chapters()`/`build_body()`: берутся главы
  `## 0.`…`## 7.` до первой `---` после Finale (заголовок, названия и разделы «Что изменилось…», «Решения…», «Sources» —
  мимо); метки `[ФЧ…]`, `[атриб…]` вырезаются; реплика — `*NAME:* текст` (ремарка `*JENSEN (reading):*` → `JENSEN`);
  строки одного абзаца склеиваются, затем режутся на фразы старым `sentences()`.
- `fish_voice.py chapter_starts()`: главы берёт из `make_narration.chapters()`. Пауза 1,0 с — перед строками
  21, 50, 71, 89, 121, 137, 151.
- `cast_probe.py`: словарь `LINES` пуст — проба роли = её реплики из `narration_directed.txt`.

## Как пересобрать

```
python production/L003/make_narration.py
python production/L003/voice_fish/fish_voice.py all en
python production/L003/voice_fish/fish_voice.py assemble en [--retime]
python production/L003/voice_fish/check_dropouts.py production/L003/out/voice_fish_en.mp3 production/L003/out/lines_fish.json
python production/L003/voice_fish/role_f0.py
```

**Шкала не заморожена картинкой**: последняя сборка — `--retime`. Как только по `lines_fish.json` начнут ставить
аниматик — только без `--retime`.

## Режиссура

Правила L001: одна основная эмоция на фразу, не больше трёх меток. Хук и концы глав — `[serious]`/`[mysterious]`,
`[break]` перед последним ударом («…he [break] walked out of it.», «It was pricing [break] the empty chair.», «And right
now, [break] nobody knows…»); даты и цифры — `[serious]`/`[confident]`/`[calm]`; шутки — `[sarcastic]`/`[bored]` («No
relation.», «No number two.», «The finance chief reports to herself.»); письмо Дженсена «I was unfaithful to my wife.» и
«An apology cannot undo…» — `[sad]`; финал «He doesn't anymore.» — `[soft tone] [break]`. Цитаты Трампа (строки 143–144)
читает рассказчик ровно, `[calm]`, как цитату. Текст строк — ровно как в `narration.txt` (сверено скриптом).

## Голоса

Новые роли — публичная библиотека Fish, кандидаты из уже отсеянного пула L001/L002 (без имён реальных людей,
знаменитостей, персонажей игр/аниме), по одной пробе на кандидата (18 проб).

| роль | голос Fish | id | f0 дорожки, Гц | кто |
|---|---|---|---|---|
| NARRATOR | Calm Storyteller | `e686ae649ee44f219a108aacba206c1a` | 90 | как в L002 (speed 0.96) |
| JENSEN | Alok | `b7204d4e40ef4a548c7c8547b7f73492` | 110 | как в L002 |
| COLETTE | Measured Storyteller | `8906b5268cae414fb9b8d3da6e84413d` | 190 | ж, зрелый, ровный, сухой; в L002 — LAWYER |
| JONES | old man (measured) | `4d801c05a9314e15996a2a8d00bac2b6` | 102 | м, пожилой, спокойный; в L001 — EDITOR |
| SEGA | Voice DL | `1936333080804be19655c6749b2ae7b2` | 84 | м, зрелый, низкий, серьёзный; без акцента-клона; в L001 — CUSTOMS |
| CFO | SK1 | `7295a63f84f64fa29730719b83239ebd` | 178 (проба 112) | м, деловой (финдиректора Nvidia/Intel; HP — см. CFO_HP); в L001 — COMMERCE |
| CFO_HP | Bella | `4c7e8d91253145b582ff36622ecf193c` | 246 | ж, ~40, сухая, уверенная — Кэти Лесьяк, врио CEO HP 2010 (рисунок cfoHpF), строка 117; в L001 — WAITRESS, в L002 — DANIELA |
| EXEC | American Tech Review Voice | `a80cf1a25ee848c78d61ebcbe68be474` | 188 | м, молодой, бодрый; в L001 — ANALYST |
| BOARD | Laura | `e3cd384158934cc9a01029cd7d278634` | 160 | ж, зрелая (совет в хуке); в L001 — AUNT |
| BOARD MEMBER | Woman (professional deep) | `e5653035f4bd402da1762114d0587e29` | 202 | как в L002 |
| AIDE | News reporter | `05aff7ff557d45d2ace9a639452451ea` | 127 | м, чёткий, деловой; в L001 — AIDE. Заменил Paula (совпадала с COLETTE по высоте) |
| JOBS | Jordan | `79d0bd3e4e5444b18f7b6d89b5927bf1` | 110 | м, зрелый, тёплый, уверенный, американский; не двойник Джобса; в L001 — OFFICER 2 |
| BOARD MEMBER 2 | Valentino | `d6cc48df129d45b18d5fe1afb76c1a92` | 110 | м, низкий — контраст с BOARD MEMBER (ж, 202); в L001 — INVESTOR |
| ENGINEER | Alex | `b5f4515fd395410b9ed3aef6fa51d9a0` | 123 | как в L002 |
| VIEWER | boy | `d9ce1833c191476db346efb50aa20722` | 139 | голос USER из L002 |

Пары по f0: JENSEN 110 ↔ BOARD 160, SEGA 84, CFO 178, EXEC 188, ENGINEER 123 — разведены; JONES 102 ↔ BOARD MEMBER 202;
ENGINEER 123 ↔ COLETTE 190; VIEWER 139 ↔ NARRATOR 90. **Слабая пара: AIDE 191 ↔ COLETTE 190** (хук, строки 15–16) — по
высоте одинаковы, разводит только тембр (деловой звонкий ↔ зрелый сухой).

## Проверка — сборка 2026-11-23

| | EN |
|---|---|
| длина дорожки | **7:14,0** (434,0 с) — цель ≈ 11:00 недостижима: в утверждённом тексте 1151 слово, при ~150 слов/мин это ≈ 7:40 |
| строк / слов | 159 / 1151; темп с паузами 159 слов/мин (L002 — 163) |
| синтез | 159 + 2 запроса `s2.1-pro-free`, ни одного 402/429 |
| метка прочитана вслух | ни разу (whisper base.en по всем строкам, small.en по выбросам) |
| сходство с текстом (whisper base.en) | медиана 1,0; ниже 0,95 — 11 строк |
| перегенерировано | 41 и 106 (сменой меток): второй дубль распознан так же — см. ниже; строка 63 «CUDA.» — флаг темпа на одном слове, не брак |
| громкость (ebur128) | −20,2 LUFS, пик −1,2 дБFS, LRA 2,5; лимитер до 1,3 дБ |
| `check_dropouts.py` | «тише остальных» — 0, «обрыв» — 0; пауз внутри реплик ≥ 0,25 с — 38 (самая длинная 1,18 с — строка 143 «The President: [пауза] "Nobody's proven…"», по двоеточию; 146 JONES «No. But…» 0,70; CFO «Me. Temporarily.» 0,64) |
| `edges` | оборванных дублей нет |
| паузы | рассказчик→рассказчик 0,2 с, вокруг реплик 0,15 с, перед главой 1,0 с |

Выбросы сходства — написание whisper: «Nvidia» → «and video»/«Enveria» (10, 72, 82, 155; small.en — верно), числа цифрами
(25, 40, 89, 124), «Heidrick» → «Hydraic» (139). **Переслушать**: 41 «Reuters reports a third.» (оба дубля: «Rauter's
reports are third») и 106 AIDE «So who runs Intel now?» (оба дубля: «…runs until now?»).

## Проверка — сборка 2 (2026-11-23, текст дописан до ~11 мин)

| | EN |
|---|---|
| длина дорожки | **10:40,2** (640,2 с), `assemble --retime` |
| строк / слов | 222 / 1746 |
| синтез | 147 новых + 1 (строка 41) запросов, ошибок 0 |
| метка прочитана вслух | ни разу |
| флаги verify | 63 «CUDA.» (темп одного слова), 90 AIDE «Guess.» — whisper слышит «Yes.» во всех 4 дублях (**переслушать**), 96 VIEWER «Yes.» (темп) |
| строка 41 | в `narration_directed.txt` написано «Royters» (сознательное отступление от правила «текст = narration.txt»): whisper теперь слышит «Reuters reports a third.», sim 1,0 |
| громкость | −20,2 LUFS, пик −1,2 дБFS, LRA 2,5 |
| `check_dropouts.py` | «тише» 0, «обрыв» 0; пауз внутри реплик 69 (по запятым/двоеточиям; самая длинная — 205 «The President: …» 1,18 с) |
| AIDE ↔ COLETTE | теперь 127 ↔ 190 Гц — разведены |

## Правка 2026-11-23: HP — женский голос CFO_HP (шкала заморожена)

Врио CEO HP в 2010 — финдиректор Кэти Лесьяк (женщина, рисунок `cfoHpF`). Строка 117 «Me. Temporarily.» (глава 4, HP)
стала отдельной ролью `CFO_HP`; Intel «Me. Temporarily.» (124) остаётся у мужского CFO (SK1). Правлены `script.md`
(`*CFO_HP:*`), `narration.txt` (через `make_narration.py`, отличие — только строка 117), `narration_directed.txt`,
`cast.json`. В регулярки имён `make_narration.py` и `fish_voice.py` добавлен `_`.

- Пробы (`out/cast_probe/CFO_HP_*.mp3`, `probe_cfo_hp.json`): Bella 246 Гц, Jane Doe 193, Woman woman woman 276,
  Woman (conversational warm) 174. Jane Doe и conversational warm — вплотную к COLETTE 190 / BOARD MEMBER 202; выбрана
  Bella (в L002 — «~39, уверенная, с сухой иронией»), разведена с обеими по высоте и тембру.
- Синтез только строки 117 (`synth en` — 1 новый запрос), speed 1.0, whisper base.en: «Me, temporarily.», sim 1.0, без утечки меток.
- Слот: старт 323,078 (не сдвинут), длина 1,817 с при прежних 1,928 — конец 324,895, следующая строка 325,156 (зазор
  0,26 с). Ускорять не понадобилось.
- Сборка `assemble en` **без** `--retime`: шкала frozen, изменилась только строка 117 в `lines_fish.json` (speaker, voice,
  end, words). Дорожка 640,2 с, та же длина в сэмплах; вне слота разница со старой −72 дБ к сигналу (перекодирование mp3).
- Громкость по правилам `fish_mix.py`: усиление строки −3,0 дБ к −20 LUFS, общий трим 0,8 дБ (как был); дорожка −20,2 LUFS,
  пик −1,2 дБFS, LRA 2,5. `check_dropouts.py`: «тише» 0, «обрыв» 0; в 117 пауза 0,46 с «Me. | Temporarily.» (по точке, как
  в остальных «Me. Temporarily.»).

## Решить Рауану

1. **Цитаты Трампа** (143–144) читает рассказчик. Отдельный голос-двойник не делался — только по решению Рауана
   (тогда в Studio «synthetic content: Yes»); запасной вариант без клона — обезличенный пожилой мужской голос.
2. Длина 7:14 против плана 11:00 — нужен дописанный текст или принять длину.
3. Новые голоса — пробы в `out/cast_probe/` (по 3–4 кандидата на роль), смена → пересинтез только этой роли.
4. AIDE сменён на мужской News reporter (сборка 2); пробы JOBS/BOARD MEMBER 2/AIDE — `out/cast_probe/`.

## Sources

- `production/L003/script.md`, `production/L003/narration.txt`
- конвейер — `production/L002/voice_fish/`, правила режиссуры — `production/L001/voice_fish/README.md`
- голоса — публичная библиотека Fish Audio
