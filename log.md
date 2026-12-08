# Log

## [2026-11-14 00:00] setup | архитектура LLM-wiki под YouTube-канал
touched: CLAUDE.md, index.md, log.md, wiki/channel/channel.md, wiki/_todo.md, templates/video.md, templates/donor.md, templates/hypothesis.md

## [2026-11-14 21:30] ingest | разбор эталона V001 и 9 анимационных скиллов (vitalyvlada.ru)
touched: wiki/videos/V001-how-mine-salting-worked.md, wiki/craft/style-bible.md, wiki/craft/anim-skills-catalog.md, wiki/analyses/reproduction-pipeline.md, wiki/channel/channel.md, wiki/_todo.md, index.md, raw/research/2026-11-14-animatsiya-skills-links.md, raw/research/2026-11-14-how-mine-salting-worked-transcript.json

## [2026-11-14 22:10] setup | установлены 9 анимационных скиллов (12 шт.), прогон breakdown.py по V001
touched: wiki/craft/anim-skills-catalog.md, wiki/craft/style-bible.md, wiki/videos/V001-how-mine-salting-worked.md, wiki/analyses/reproduction-pipeline.md

## [2026-11-14 22:50] ingest | пересмотр: стиль канала = 3D + 2D кодом; переоценка 9 скиллов, разбор анимации персонажей
touched: wiki/craft/anim-skills-catalog.md, wiki/craft/style-bible.md, wiki/analyses/reproduction-pipeline.md

## [2026-11-14 23:59] ingest | глубокое изучение 9 репо (+webgl-animation-skills) с тестовыми рендерами; решение по стеку
touched: wiki/craft/skill-anidoodle.md, wiki/craft/skill-javascript-webgl-animation.md, wiki/craft/skill-huashu-art-motion.md, wiki/craft/skill-clawd-animation.md, wiki/craft/skill-handdraw-and-drawing.md, wiki/craft/skill-motion-manim.md, wiki/craft/anim-skills-catalog.md, index.md

## [2026-11-15 00:40] video | тест 1: хук V001 кодом (three.js + 2D billboard), ~65 % сходства
touched: wiki/analyses/reproduction-pipeline.md

## [2026-11-15 02:10] lint | полная перепроверка: замеры V001, монтаж, установка скиллов, wiki, тест хука
touched: wiki/videos/V001-how-mine-salting-worked.md, wiki/craft/style-bible.md, wiki/analyses/reproduction-pipeline.md, wiki/craft/anim-skills-catalog.md

## [2026-11-15 00:30] video | тест 2: хук V001 кодом, ~60 % сходства (тест 1 — ~50–55 %)
touched: wiki/analyses/reproduction-pipeline.md

## [2026-11-15 01:40] setup | упаковка стиля «Стикман 3D»: сценарий, постановка, продакшн, шаблоны, скилл stickman-3d, память
touched: wiki/craft/stickman-3d.md, wiki/craft/script-craft.md, wiki/craft/staging-and-camera.md, wiki/craft/production-workflow.md, wiki/craft/style-bible.md, wiki/channel/channel.md, wiki/_todo.md, templates/script.md, templates/beatsheet.md, CLAUDE.md, index.md, .gitignore

## [2026-11-15 02:20] ingest | выгрузка канала @RicksClips3000: 151 ролик с просмотрами, тексты 30 новых роликов (разбор не сделан)
touched: raw/analytics/2026-11-15-channel-shorts.tsv, raw/research/2026-11-15-channel-transcripts.jsonl

## [2026-11-15 03:30] ingest | разбор канала: срез 151 ролика, формула по 18 роликам текущего формата
touched: wiki/analytics/report-2026-11.md, wiki/analyses/channel-formula.md, wiki/craft/script-craft.md, wiki/channel/channel.md, raw/analytics/2026-11-15-channel-top18-meta.tsv, index.md
## [2026-11-15 03:40] video | V002: идея, факт-чек, сценарий и черновой голос (status: scripting)
touched: wiki/videos/V002-why-soldiers-never-march-across-bridges.md, wiki/ideas/I001-break-step-on-bridges.md, wiki/ideas/I002-lightning-rod-and-bell-ringers.md, wiki/ideas/I003-crumple-zone.md, wiki/ideas/I004-davy-safety-lamp.md, production/V002/script.md, production/V002/narration.txt, raw/research/2026-11-15-break-step-bridges.md, wiki/_todo.md

## [2026-11-15 05:10] setup | движок «Стикман 3D» в engine/: ядро, камера, 2 локации, 4 героя, эффекты, инструменты; хук V001 перенесён на движок
touched: engine/, production/V001/film.js

## [2026-11-15 05:30] lint | ружьё на средних планах: сравнение 2D и 3D, правило в библии стиля
touched: wiki/craft/style-bible.md

## [2026-11-15 10:55] video | V002: первая полная сборка (картинка, голос Liam, звук, субтитры), status: production
touched: production/V002/film.js, production/V002/ROUNDS.md, wiki/videos/V002-why-soldiers-never-march-across-bridges.md, engine/

## [2026-11-15 14:05] video | V002: правки Рауана (наложения, голоса героев, темп, звук), уроки прогона и памятка для продолжения
touched: production/V002/HANDOFF.md, wiki/craft/production-workflow.md, engine/tools/voice_cast.py

## [2026-11-15 15:10] setup | скилл stickman-3d переписан по итогам прогона и упакован: tools/skill/, tools/pack_skill.py, dist/stickman-3d.skill
touched: tools/skill/SKILL.md, tools/skill/references/quality-gates.md, tools/skill/references/sound-design.md, tools/skill/scripts/setup.mjs, tools/pack_skill.py, .gitignore

## [2026-11-15 17:00] setup | SEO канала, данные загрузки V002, баннер (GPT Image, 2 варианта)
touched: wiki/channel/seo.md, production/V002/upload.md, production/channel/banner_prompt*.txt, index.md

## [2026-11-15 18:30] ingest | разбор конкурента Paper Billions (5 лонгов) и черновик стратегии канала лонгов
touched: wiki/donors/paperbillionstv.md, wiki/analyses/longform-hybrid-style.md, raw/donors/2026-11-15-paperbillions-*, index.md

## [2026-11-15 19:20] setup | канал лонгов: решения, подбор голоса (13 вариантов), проба нуарного фона GPT Image
touched: wiki/channel/longform-channel.md, production/longform/style-test/bg_prompt.txt, index.md

## [2026-11-15 20:30] lint | чек-лист слоёв и движений; ведущий лонгов — moneyman; свет на героях в лонгах
touched: wiki/craft/layering-and-motion.md, wiki/channel/longform-channel.md, tools/skill/references/quality-gates.md, tools/skill/SKILL.md, tools/pack_skill.py, index.md

## [2026-11-16 12:00] setup | стиль «Стикман Нуар» утверждён и записан
touched: wiki/craft/stickman-noir.md, wiki/channel/longform-channel.md, index.md

## [2026-11-16 13:00] video | L001 пилот лонга: факт-чек истории Nvidia/Хуанг, структура и типы сцен на утверждение
touched: raw/research/2026-11-16-nvidia-huang-spy-story.md, production/L001/outline.md, wiki/craft/stickman-noir.md

## [2026-11-16 23:30] video | L001 — сверка с конкурентом по планам перед сборкой
touched: production/L001/review_before_build.md, production/L001/refs/competitor_shot_types.jpg

## [2026-11-16 16:40] video | L001 — 3D-планы в «рисованном» виде: #25 стол (desk3d), #80 конвейер STOP (conveyor), #258 коридор HQ (hq_corridor), #180–186 осмотр ДЦ с героями (dc_inspection); общий набор engine/src/sets/noirInteriors.js
touched: engine/src/sets/noirInteriors.js, production/L001/scenes/desk3d/, production/L001/scenes/conveyor/, production/L001/scenes/hq_corridor/, production/L001/scenes/dc_inspection/, production/L001/prompts/make_prompts_3d.py

## [2026-11-16 16:45] video | L001 — сверка с конкурентом по смыслу сцена за сценой; шотлист 277 → 303 плана (+26, 134 изменено), аниматик 15:30; номера планов сдвинуты (старые → новые: кухня #55–57 → #62–64, стол #25 → #27, конвейер #80 → #90, ДЦ #180–186 → #198–204, коридор #258 → #283; полная карта animatic/renumber_277_to_303.json)
touched: production/L001/compare_scenes.md, production/L001/shotlist.md, production/L001/animatic/conf.js, production/L001/animatic/film.js, production/L001/animatic/make_timing.mjs, production/L001/animatic/render_all.mjs, production/L001/animatic/shotlist_tool.mjs, production/L001/animatic/timing.json, production/L001/animatic/out/

## [2026-11-16 17:20] video | L001 — сцена-метафора «повара» (#62–64 по шотлисту 303): монитор 90-х → один повар CPU у длинного стола (рисованная кухня GPT + 2D-герои) → отъезд к ~5800 одинаковым поварам GPU, синхронные подбросы → все тарелки разом; 13.68 с, 1920×1080
touched: production/L001/scenes/kitchen/

## [2026-11-17 11:48] query | L001 — факт-чек 30 пунктов конкурента: 11 confirmed + 2 частично, 11 reported, 3 contradicted, 3 not found; 28 B-строк в черновик v2 (+3:08; A+B ≈ 19:14); правки: −13% → −14%, «now he runs a company»
touched: raw/research/2026-11-17-l001-factcheck-2.md, production/L001/script_v2_draft.md

## [2026-11-17 15:05] video | L001 — финальный рендер: пилот гл. 0–1 с настоящими героями (out/ch0_1.mp4, 76 с, черновой голос); ядро аниматика вынесено в animatic/core.js (аниматик попиксельно тот же), make_timing пишет words.json (--lines для голоса Fish); конфиги локаций ресторан/салон/кабинет/Кентукки/улица; новые герои — агенты 1 и 2, агент в зале, официант, юный Дженсен, перчатка; 22 дефекта найдено и исправлено (QA.md); V001 не изменился
touched: production/L001/film/, production/L001/animatic/core.js, production/L001/animatic/film.js, production/L001/animatic/make_timing.mjs, production/L001/animatic/words.json, production/L001/animatic/timing.json

## [2026-11-17 15:10] video | L001 — финальная озвучка Fish Audio (s2.1-pro-free): EN 17:20 (165 слов/мин) и RU 20:12 для прослушивания; 320 строк с режиссурой S2, 44 второстепенные роли подобраны из библиотеки Fish (по пробе, f0 для пола), проверка whisper — ни одной прочитанной метки, EN перегенерировано 4 строки, RU 59 (сильный акцент англоязычных голосов, 10 строк слабые); out/lines_fish.json с таймингами слов заменяет черновой голос
touched: production/L001/voice_fish/narration_directed.txt, production/L001/voice_fish/narration_ru_directed.txt, production/L001/voice_fish/cast.json, production/L001/voice_fish/fishlib.py, production/L001/voice_fish/fish_voice.py, production/L001/voice_fish/README.md, production/L001/out/voice_fish_en.mp3, production/L001/out/voice_fish_ru.mp3, production/L001/out/lines_fish.json

## [2026-11-17 16:10] video | L001 финал гл. 0–1, раунд 2: 3D — нативные рендеры кадр в кадр (final.mjs, одно кодирование crf 16, PSNR 44.5–50 дБ, 0 повторов кадров), #2 — city_towers; D01 #1 — агент за дальним столиком (плейт plate_v2 + проём из GPT Image); ошибки персонажей: окно #12, хват ключа #21/#24, стол сверху #25/#26, санузел #30, дрейф камеры уводил героев из кадра (#5, #8, #13)
touched: production/L001/film/ (final.mjs, clips3d.js, verify3d.py, audio.mjs, make_plates.py, assets/, raw/, staging/desktop.js, QA.md, README.md), production/L001/animatic/core.js (хук noAmbient)

## [2026-11-17 17:05] video | L001 финал гл. 0–1, раунд 3: #25–26 переделаны на карточки мест (JENSEN HUANG / пустая карточка, нить BEIJING, штамп RESERVED; телефон, мел и кожанка убраны), шотлист и D14 обновлены; полноразмерная проверка 25 планов — исправлены #9 (рука тоста — рукав кожанки), #18 (кисти на краю планшета и папки), #22 (ценник не закрывает логотип)
touched: production/L001/film/, production/L001/shotlist.md, production/L001/decisions_for_owner.md, production/L001/animatic/timing.json

## [2026-11-17 17:58] video | L001 финал гл. 0–1, раунд 5: смаз вип-пана/наезда-удара в общем ядре (core.js smearInto), #12 — сидящие в окне на нарисованных стульях, конец пилота по границе фразы со спадом, временная подложка без цифровой тишины, дорожки голоса и подложки отдельно
touched: production/L001/animatic/core.js, production/L001/film/ (final.mjs, audio.mjs, shots.js, staging/inserts.js, staging/common.js, QA.md)

## [2026-11-17 19:10] video | L001 — озвучка: ведущий (Leviticus Cornwall, выбор Рауана) одним дублем на сцену (18–21, 318–320; t 0.5/top_p 0.55, паузы 0.3 с), EN пересобран 17:18.9, изменились только 7 строк ведущего; RU переозвучен родными русскими голосами Fish (cast_ru.json, 49 ролей) — 20:07.7, акцента нет, медиана сходства whisper 1.0, метки вслух не читаются
touched: production/L001/voice_fish/fish_voice.py, production/L001/voice_fish/cast.json, production/L001/voice_fish/cast_ru.json, production/L001/voice_fish/narration_directed.txt, production/L001/voice_fish/narration_ru_directed.txt, production/L001/voice_fish/host_takes.py, production/L001/voice_fish/host_takes/, production/L001/voice_fish/README.md, production/L001/out/voice_fish_en.mp3, production/L001/out/lines_fish.json, production/L001/out/voice_fish_ru.mp3, production/L001/out/lines_fish_ru.json

## [2026-11-17 19:20] video | L001 звук: исследование (конкурент, лицензии, инструменты), конвейер production/L001/sound (монтажный лист из шотлиста, синтез 100+ классов, прослушивание earshot, сведение −14 LUFS со стемами, самопроверка), пилот гл. 0–1
touched: production/L001/sound/, wiki/craft/sound-design-longform.md, wiki/craft/stickman-noir.md, index.md

## [2026-11-18 09:50] video | L001 звук, пилот гл. 0–1 на новой картинке: 143 звука (53 из записей CC0/слоёв), библиотека 184 записи CC0 с реестром лицензий, музыка по тактам (Covert Affair, I Knew a Guy — CC BY 4.0), мастер −14.0 LUFS / −1.3 dBTP, 67 из 67 событий в ±1 кадр, WER микса 0.5 %; варианты полный и скромный; русский голос в картинку по английскому таймингу не влезает (отчёт RU_FIT.md); замер конкурента и правила — wiki
touched: production/L001/sound/ (cues.mjs, cues_manual.mjs, synth.py, render.py, check.py, vis.py, music_plan.py, ru_fit.py, tools/, lib/, music/, competitor/, LICENSES.md, CUES.md, README.md), production/L001/film/out/ch0_1_sound.mp4, ch0_1_sound_lean.mp4, wiki/craft/sound-design-longform.md, wiki/craft/stickman-noir.md, index.md, .gitignore

## [2026-11-18 10:20] video | L001 финал гл. 0–1, раунд 6: постановка привязана к планам по тексту (keys.js, check.mjs) — шотлист перенумерован 341 → 352; сцена ведущего заново на 10 планов (рука на коробке, стук, ключ сверхкрупно, зелёный свет, ценник, бирка, ключ к объективу, снимок), ключ перерисован; события по словам; speech_check.py — 5 растянутых пауз в репликах ведущего (ждём новый тайминг); промежуточный рендер на голосе Fish
touched: production/L001/film/ (shots.js, keys.js, check.mjs, maptable.mjs, speech_check.py, clips3d.js, film.js, final.mjs, qa.py, props.js, staging/office.js, staging/inserts.js, QA.md, README.md)

## [2026-11-18 14:30] video | L001 — озвучка: устранены провалы звука. Реплики приведены к −20 LUFS (было −39…−11; RU OFFICIAL был на 14–17 дБ тише), клипы берутся из сырых дублей с хвостом и фейдами 20 мс (silenceremove портил края), 12 оборванных RU-реплик передублированы, разрез RU-сцены ведущего 319/320 убран из слова; обе дорожки −20,2 LUFS, лимитер. Тайминги заморожены: lines_fish.json побайтно тот же, в lines_fish_ru.json изменился только end строки 319. check_dropouts: нет тихих реплик и обрывов
touched: production/L001/voice_fish/fish_mix.py, production/L001/voice_fish/fish_voice.py, production/L001/voice_fish/host_takes.py, production/L001/voice_fish/README.md, production/L001/out/voice_fish_en.mp3, production/L001/out/voice_fish_ru.mp3, production/L001/out/lines_fish_ru.json, production/L001/out/fish_levels_en.json, production/L001/out/fish_levels_ru.json

## [2026-11-18 15:05] video | L001 звук на весь фильм: плотность mid по умолчанию (≈50 звуков/мин, переключатель full/lean), таблица фоли без ложных срабатываний, музыка фильма по главам с попаданиями на фразы (MUSIC_PLAN.md), русский лист и звук по своему таймингу, конвейер по главам (do_chapter.py) и мастер фильма (master_full.py); первый мастер EN аудио −14.0 LUFS / −1.3 dBTP, тишины нет
touched: production/L001/sound/ (cues.mjs, cues_manual.mjs, render.py, check.py, music_plan.py, music_spec.json, snap_cues.py, do_chapter.py, master_full.py, MUSIC_PLAN.md, CUES_ru.md, README.md), wiki/craft/sound-design-longform.md

## [2026-11-18 18:20] video | L001 звук: убран «крик» в начале пилота. Это были два звука: синтетический райзер под ростом башни (2.6–3.9 с, тон 110→500 Гц с тремоло — классификатор AudioSet слышал «Meow/Cat/Owl», ухо — вопль) и подложка ресторана amb_restaurant_04 (0–0.5 с «Police car (siren)», «Squeal»). Райзеры и «зелёный свет» переписаны без скольжения высоты и вибрато; проверка всей библиотеки (581: записи, кандидаты, классы синтеза) убрала 6 записей с визгом/сиреной (журнал в LICENSES.md), у каждого класса остались чистые; ch0_1_sound.mp4 пересведён на картинку 17:37 — первые 10 с чисто (без голоса: человек 0.002, животные 0.015, сирена 0.003 при пороге 0.10), −14.0 LUFS / −1.3 dBTP, 52/52 в кадр, WER 0.5 %; вся гл. 0–1 без голоса тоже чиста (смех зала ≤ 0.02); мастера фильма EN и RU пересобраны на чистой библиотеке — оба −14.0 LUFS / −1.3 dBTP
touched: production/L001/sound/ (out/full, out/full_ru, synth.py, palette_manual.json, palette_rec.json, lib/picks.json, lib/ledger.json, lib/vocal_scan.json, LICENSES.md, LICENSES_extra.md, README.md, tools/library_scan.py, tools/apply_scan.py, tools/verify_vocals.py, tools/ledger_palette.py), wiki/craft/sound-design-longform.md, production/L001/film/out/ch0_1_sound.mp4

## [2026-11-18 21:30] video | L001 звук: исправлен разбор «крика». Классификатор AudioSet получал 16 кГц вместо 48 кГц (слышал звук в 3 раза выше) — прежние оценки недействительны. По верному замеру крик в начале пилота — блеющий выкрик в гуле зала ресторана amb_restaurant_04 на 0.5–1.0 с (Bleat 0.12, Sheep 0.10); райзер под башней был чистым, старый «зелёный свет» звучал как вой (Howl 0.14) и переписан. Библиотека переслушана верно (575): убраны amb_restaurant_04, amb_birds_day_02, amb_cutlery_02, amb_night_01/02 (совы), возвращены ошибочно убранные amb_diner_01, amb_port_03, phone_ring_02, ship_horn_01; синтез факса переписан (был «сиреной» 0.43). snap_cues: второй проход для точных звуков на 2–5 кадров от события. Главы сводятся заново по одной (chapter_runner.sh)
touched: production/L001/sound/ (synth.py, snap_cues.py, palette_manual.json, palette_rec.json, lib/picks.json, lib/ledger.json, lib/vocal_scan.json, LICENSES.md, LICENSES_extra.md, tools/library_scan.py, tools/verify_vocals.py, tools/vocal_scan.py, tools/apply_scan.py, tools/chapter_runner.sh), wiki/craft/sound-design-longform.md

## [2026-11-18 22:20] video | L001 звук по главам на финальной картинке (mid, чистая библиотека): ch0_1 (картинка 22:04) −14.0 LUFS / −1.3 dBTP, 52/52 в кадр, WER 1.5 %; ch4_6 (19:21) 204/204, WER 4.2 → 4.1 %; ch7_8 (18:22) 141/141, WER 2.3 %; ch9_10 (19:32) 111/113 (2 — слабый всплеск картинки), WER 1.9 %; тишины нет; фон без голоса чист во всех главах (ch4_6: «Bleat 0.125» на маркере по карточке — pyin: голосовой высоты нет). Мотор погрузчика (гл. 0, 24.4 с) звучал как сирена 0.57 — переписан на ровный гул; синтез на настоящих длительностях — 57 классов чисты. Мастера фильма EN и RU пересобраны: −14.0 LUFS / −1.3 dBTP. ch2_3 ещё не отрендерен — chapter_runner.sh ждёт
touched: production/L001/sound/ (synth.py, snap_cues.py, README.md, CHAPTERS.md, out/ch0_1, out/ch4_6, out/ch7_8, out/ch9_10, out/full, out/full_ru), production/L001/film/out/{ch0_1,ch4_6,ch7_8,ch9_10}_sound.mp4

## [2026-11-19 02:00] video | L001 динамика: удары камеры по словам (s.beats: make_timing «удары ×N» / «удары по словам», core.js beatXf — перекадровка всего кадра за 8 кадров, без яркости) на 223 планах + 9 вещей на словах (гл. 0, 4). Аниматик 1.15 → 1.27 против 1.00: главы 0, 2–9 и все 18 минут выше конкурента; ниже — гл. 1 (1.98/2.90) и 10 (1.91/2.11), у него там 3D-пролёт 42–58 %/с; пик хука ≈2.02/2.01, финала 1.64/1.45. Фильм (пробные рендеры): гл. 1 1.32 → 1.71, гл. 4 0.96 → 1.14 (его 1.16 — постановка не берёт сдвиг камеры). Мерцание: «пила» яркости не выросла (16–58 против 18–61 до)
touched: production/L001/animatic/{make_timing.mjs,core.js,timing.json,out/animatic_nodebug.mp4}, production/L001/shotlist.md, production/L001/dynamics/tools/film_energy.py, production/L001/dynamics_compare.md

## [2026-11-19 05:05] video | L001 звук: ch2_3 (картинка 04:50) −14.0 LUFS / −1.3 dBTP, 139/140 в кадр (1 — слабый всплеск картинки), WER 2.7 → 3.8 % (разница — запись чисел Whisper'ом: «$2 million» вместо «two million dollars», не маскировка), фон без голоса чист; пересведены перерендеры ch7_8 (01:55) 141/141 и ch9_10 (02:04) 111/113 — фон чист. Все главы фильма со звуком на текущей картинке
touched: production/L001/sound/CHAPTERS.md, production/L001/sound/out/{ch2_3,ch7_8,ch9_10}, production/L001/film/out/{ch2_3,ch7_8,ch9_10}_sound.mp4

## [2026-11-19 07:58] video | L001 звук на финальной картинке глав: ch2_3 (05:33) 139/140, WER 2.9 → 3.7 %; ch4_6 (05:46) 202/203, WER 4.8 → 5.0 %; ch7_8 (05:21) 141/141, WER 2.5 %; ch9_10 (05:38, глава до 1071.27 с) 114/116, WER 1.7 → 1.9 %; всё −14.0 LUFS / −1.3 dBTP, тишины нет, фон без голоса чист. Промахи синхрона — только при слабом всплеске картинки; потери слов в миксе — запись чисел Whisper'ом и пропуск фразы при голосе на 19.8 дБ выше фона. ch0_1 остаётся на картинке 22:04 (старый тайминг). Мастера фильма устарели после перетайминга 04:31
touched: production/L001/sound/CHAPTERS.md, production/L001/sound/tools/chapter_runner.sh, production/L001/film/out/{ch2_3,ch4_6,ch7_8,ch9_10}_sound.mp4

## [2026-11-19 08:10] video | L001 3D-пролёты в главах ведущего: desk3d #29–30 — влёт к телефону (пик 52 %/с), падение на папку, разгон в папку; новый #348 — отъезд от ресторана над Марина-Бэй (city singapore rev=1, 4.5 с, пик 53 %/с); make_timing — хвост из нескольких планов без голоса; timing_ru.json пересобран с ударами. Аниматик: хук 2.03/2.01, гл. 1 2.03/2.90; фильм гл. 10 1.31/2.11. Перерендер ch0_1 с влётом прерван системой (нехватка памяти)
touched: production/L001/scenes/desk3d/film.js, production/L001/scenes/city/film.js, production/L001/scenes/{desk3d/out/desk3d.mp4,city/out/city_sg_out.mp4}, production/L001/animatic/{core.js,make_timing.mjs,prep_clips.py,clipframes.js,timing.json,timing_ru.json}, production/L001/shotlist.md, production/L001/dynamics_compare.md

## [2026-11-19 15:40] video | L001 EN собран целиком: film/out/full_sound.mp4 (17:51, −14.0 LUFS / −1.3 dBTP, звук к главам ±3.4 мс). Проверка 7 замечаний Рауана в полный размер: 6 исправлены, #301 (агент на книгах) переделан; найдены и исправлены #55 SAN JOSE срезан, #70 голова закрывала GPU, #34 подписи карты; перерендер ch2_3, ch9_10 (завис в 13:59 — снят), звук на всех главах; склейка с закрытием дыр 1–3 кадра между главами (film/tools/assemble_full.py)
touched: production/L001/film/shots/{ch02_B.js,ch03.js,ch09.js}, production/L001/animatic/conf.js, production/L001/film/tools/assemble_full.py, production/L001/film/QA.md, production/L001/HANDOFF.md, production/L001/film/out/{ch2_3,ch9_10,ch0_1,ch7_8}_sound.mp4, production/L001/film/out/full_sound.mp4

## [2026-11-19 18:00] video | L001 второй раунд правок Рауана: тень на лице Алисы (shadeCutY в движке, все сцены; перерендер ch0_1/4_6/7_8); сверка 48 ролей рисунок↔голос — BANKER 2, EDITOR, GUIDE → мужские, BOARD, ANALYST 2 → женские, толпа «GPU» из двух голосов (recast без сдвига шкалы); проход по звуку: звук вещей в планах с героями (SKIP_PROPS больше не глушит), смех героев (CC0), cues_extra.mjs (~140 звуков), тихие склейки, mid без осмысленных фоли не режет — 35–85 → 52–120 звуков/мин; full_sound.mp4 −14 LUFS, синхрон 3.4 мс
touched: engine/src/chars/{presetsLong.js,stickman.js}, production/L001/sound/{cues.mjs,cues_extra.mjs,cues_manual.mjs,render.py,synth.py,palette_*.json,lib/picks.json,LICENSES.md,tools/sfx_gaps.py}, production/L001/voice_fish/{recast.py,cast.json,README.md}, production/L001/film/QA.md, production/L001/HANDOFF.md, wiki/craft/sound-design-longform.md

## [2026-11-19 20:37] video | L001 смех и добор звука: смех не был слышен (записи испорчены затуханием с 0 с, уровень −26 дБ к голосу) — Дженсен смеётся своим голосом (дубли Fish, laugh.jensen), смех FEATURED, −7…−10 дБ к голосу; ещё 30 звуков в планах без звука действия (cues_extra.mjs, 128 групп); full_sound.mp4 20:37, синхрон 3.4 мс
touched: production/L001/sound/{render.py,cues.mjs,cues_extra.mjs,cues_manual.mjs,palette_*.json}, production/L001/HANDOFF.md

## [2026-11-19 21:30] publish | L001 упаковка для YouTube: 3 названия (реком. «How a Suspected Chinese Spy Got Close to Jensen Huang»), описание с главами, дисклеймером, источниками и атрибуцией музыки CC BY, 20 тегов, категория Education, 3 обложки для «Тест и сравнение» (из кадров фильма, формула лидеров Paper Billions), английские субтитры по разметке слов
touched: production/L001/publish/{upload.md,make_thumbs.py,thumb_A..C.{png,jpg},L001_en.srt}, raw/donors/2026-11-19-paperbillions-meta/

## [2026-11-19 23:30] ingest | идея лонга I005: Маск — сооснователь OpenAI (2015), ушёл (2018), xAI, иск к OpenAI и Альтману (2024), суд 2026; факт-чек не сделан
touched: wiki/ideas/I005-musk-vs-altman-openai.md, index.md

## [2026-11-19 23:50] video | L002 «Маск и Anthropic: враг платит врагу» — замысел и сюжет по 9 главам утверждены Рауаном (с линией FTX/Бэнкман-Фрида); запущен факт-чек
touched: production/L002/outline.md

## [2026-11-20 01:30] video | L002 факт-чек (25 расхождений разобраны, первичка SEC: проспекты Anthropic и SpaceX, 10-Q SpaceX, 8-K Nvidia) и сценарий EN, черновик 3 + перевод для Рауана: ~2500 слов ≈ 16 мин, реплик 10.1/мин, карточек 1.9/мин, цифр 3.4/100; Grok — ключ истории, линия Маск ↔ Амодеи, отступления о мотивах через улики
touched: raw/research/2026-11-19-l002-factcheck.md, production/L002/{script.md,script_ru.md}

## [2026-11-20 03:30] video | L002 голос EN (Fish, 380 строк, 15:13, 41 роль, каст по рисунку, без клонов реальных людей), 23 фона (13 приняты, 10 на перегенерации — сингапурский пейзаж из эталона), герои по фото
touched: production/L002/{voice_fish/,narration.txt,make_narration.py,prompts/,assets/}

## [2026-11-20 06:00] video | L002 раскадровка: 345 планов, 16:02 по голосу Fish, 21.5 склеек/мин, 0 повторов крупности, 0 планов > 8 с; герои, голоса и 23 локации утверждены Рауаном
touched: production/L002/{shotlist.md,animatic/make_shotlist.py,animatic/make_timing.mjs,animatic/shotlist_tool.mjs,animatic/summary.py,animatic/timing.json,script.md}

## [2026-11-20 14:00] video | L002 аниматик: 348 планов, 15:58, энергия 1.20 против 1.00 у конкурента (8 из 9 глав выше; гл. 1 1.99 против 2.90, на уровне L001 2.03), мерцания нет (max 0.285)
touched: production/L002/{animatic/,shotlist.md}, engine/src/templates/{social.js,gauges.js}

## [2026-11-20 13:40] video | L002 звук: система L001 перенесена в production/L002/sound, разметка всех 348 планов (1533 звука, по главам 70–120/мин), фон только из записей CC0 без синтетического шума, сведены пилотные гл. 0–1 и 8 (−14.0 LUFS, TP −1.3/−3.4 dBTP, фон чист: Whisper пуст, earshot чисто, верх подложки ≤ −87 dBFS); +90 записей CC0, 8 треков CC BY
touched: production/L002/sound/, wiki/craft/sound-design-longform.md (§9г)

## [2026-11-20 17:00] video | L002 полный ролик со звуком: film/out/full_sound.mp4, 15:57.8, 28735 кадров, −14.0 LUFS / −1.3 dBTP, сдвиг звука к главам 0 мс; все главы сведены по финальным рендерам (хук: голос +16 дБ над остальным), фон чист (earshot, Whisper с VAD — пусто)
touched: production/L002/sound/, production/L002/film/out/{full.mp4,full_sound.mp4}

## [2026-11-21 02:10] video | L002 пауза: ревью 1–2 и два раунда правок (≈490 → ~357 → крит. в осн. закрыты), главы 0–1, 2–4, 8 отрендерены чисто, 5–7 дорендеривается; дальше звук → ревью 3 (HANDOFF.md)
touched: production/L002/{HANDOFF.md,film/,sound/,scenes/}

## [2026-11-23 14:00] ingest | L003: разбор конкурента Paper Billions «Why Nvidia Would Fail Without Jensen Huang» — транскрипт, план за планом (231 план), структура и сокращения, динамика
touched: production/L003/competitor/{transcript,shot_for_shot,structure,dynamics}.md, production/L003/competitor/dynamics/, raw/donors/2026-11-23-paperbillions-nvidia-without-jensen/

## [2026-11-23 20:00] video | L003 — сценарий v1 утверждён (~11:00, без спонсора), факт-чек и разбор конкурента готовы
touched: production/L003/script.md, production/L003/competitor/, raw/research/2026-11-23-l003-factcheck.md

## [2026-11-23 16:00] video | L003 — факт-чек добавленных строк (18 пунктов), правка script.md, переозвучка EN 10:40
touched: raw/research/2026-11-23-l003-factcheck.md, production/L003/script.md, production/L003/narration.txt, production/L003/voice_fish/{narration_directed.txt,cast.json,cast_candidates.json,README.md}

## [2026-11-23 21:00] video | L003 — музыка v2 по настроениям сцен (35 участков, 17 треков, мотив гэгов), master_v2.wav
touched: production/L003/sound/music/MOOD_MAP.md, music/music_v2_spec.json, music/MUSIC.md, music/music_ledger.json, tools/music_v2.py, tools/full_check.py, README.md

## [2026-11-24 11:45] video | L004 — герои и плейты до раскадровки: каркас film/ (копия L003), 14 новых героев + Джобс 2006, 10 GPT-плейтов + 13 локаций по ссылке, разметка 23 локаций, проверочная сборка
touched: production/L004/assets_needed.md, production/L004/film/ (chars_L4.js, staging/, tools/, entries/test/, README.md)

## [2026-11-24 13:20] video | L004 — раскадровка и аниматик: 322 плана, 29.5 склеек/мин, средний план 2.03 с, планов > 6 с — 0; разбор конкурента DODTTHzUp1U кадр в кадр и его динамика; аниматик 10:53 отрендерен, энергия по главам ≥ 1.1× его
touched: production/L004/shotlist.md, production/L004/animatic/ (make_shotlist.py, make_timing.mjs, core.js, conf.js, energy.py, render_all.mjs, prep_assets.ps1, timing.json, words.json), production/L004/competitor/ (shot_for_shot.md, dynamics.md, dynamics/)

## [2026-11-24 15:00] publish | L003 — пакет загрузки: 3 названия, описание с главами, теги, настройки, закреп
touched: production/L003/publish/{upload.md,description_en.txt}

## [2026-11-24 16:00] ingest | поиск ниши по спросу: первый веб-проход, метод, чеклист VidIQ
touched: raw/research/2026-11-24-niche-search-web-pass1.md, wiki/analyses/niche-selection.md, index.md

## [2026-11-24 17:30] ingest | скан ниш на YouTube + VidIQ: 20 запросов, выскочки, рекомендации по входу
touched: raw/research/2026-11-24-niche-scan-youtube-vidiq.md, wiki/analyses/niche-selection.md

## [2026-11-24 18:30] ingest | скан 2: 55 поднишей + замер VidIQ по 13 лидерам
touched: raw/research/2026-11-24-niche-scan-wave2-55.md, wiki/analyses/niche-selection.md

## [2026-11-25 12:00] publish | L004 — пакет загрузки: 3 названия (оценка vidIQ 98/94/87), описание под широкую аудиторию с главами, дисклеймером, источниками и атрибуцией музыки, 30 тегов по нишам, 3 обложки GPT Image в стиле фильма для «Тест и сравнение»
touched: production/L004/publish/upload.md, description_en.txt, tags.txt, gpt/*


## [2026-11-25 15:00] ingest | скан 3: расширение ниши — преступления компаний, деньги в истории, what if, ограбления (vidIQ, 55 кредитов)
touched: raw/research/2026-11-25-niche-scan-3-broaden.md

## [2026-11-25 15:20] query | спрос на тему «братья Ханты»: hunt brothers 66k/мес, конк. 27; hunt brothers silver 53k, −58%
touched: raw/research/2026-11-25-niche-scan-3-broaden.md

## [2026-11-25 16:00] video | L005 — тема (братья Ханты), основа Investigate Money sAABDnmn29Y разобрана, режиссура утверждена: локации эпохи, 4 типа кадров, шкала эмоций, передышка с moneyman ~5:30 (не считается в пороге динамики)
touched: production/L005/competitor/, production/L005/direction.md, wiki/analyses/niche-selection.md, wiki/channel/longform-channel.md

## [2026-11-25 18:00] video | L005 — факт-чек (Ханты, SEC 1982, Minpeco 1988, CFTC 1989, серебро 2025–26) и сценарий v1 на утверждение: 1 747 слов (~10:45 + паузы), 3 названия, 30 тегов
touched: raw/research/2026-11-25-l005-hunt-research.md, production/L005/script.md

## [2026-11-25 18:30] video | L005 — по решению Рауана в текст возвращены неподтверждённые ходы конкурента (Мексика, Ilford, «$1 млн в минуту», «20+ встреч») с мягкой подачей + GameStop 2021
touched: production/L005/script.md

## [2026-11-25 19:00] video | L005 — сценарий утверждён (вариант а, ~1 877 слов); запущены озвучка EN (конвейер L004) и герои + плейты; список героев и локаций — assets_needed.md (~24 героя, ~20 GPT-плейтов, сквозной предмет — ложка)
touched: production/L005/script.md, production/L005/assets_needed.md

## [2026-11-25 20:30] video | L005 — озвучка EN готова: 11:34.7, 255 строк / 1 894 слова, 164 сл/мин; передышка moneyman 5:41–6:20 (одним дублем), тишина 4.8 с после краха; Bache → «Baytch» в режиссуре; 20 ролей
touched: production/L005/make_narration.py, production/L005/narration.txt, production/L005/voice_fish/

## [2026-11-25 21:00] video | L005 — герои и плейты до раскадровки (не закоммичено)
touched: production/L005/film/ (каркас из L004, chars_L5.js, props_L5.js, lint_cast.mjs, staging/ — 20 GPT-плейтов + 3 варианта, разметка, слои параллакса, листы, entries/test), production/L005/assets_needed.md

## [2026-11-25 22:30] video | L005 — герои и плейты до раскадровки: chars_L5.js (32 новых + 19 правок эпохи), 20 новых GPT-плейтов + 3 варианта, слои глубины (Техас, Ливия, хранилище, COMEX), листы и 28 тестовых кадров; на утверждение Рауану
touched: production/L005/film/, production/L005/assets_needed.md

## [2026-11-25 23:00] video | L005 — Рауан утвердил героев и локации с правками (Банкер крупнее, Волкер выше всех, флаг Мексики, тоба, самолёты 707, 3D-пролёт над вышками); Бриммер как есть; запущен разбор конкурента план за планом и динамика
touched: production/L005/assets_needed.md

## [2026-11-25 22:30] video | L005 — правки Рауана к героям и плейтам: Банкер, Волкер, тоба, флаг Мексики, 707 на аэродроме, 3D-derricks
touched: production/L005/film/chars_L5.js, production/L005/film/staging/ (bg_mex_office, bg_airfield, листы, README), production/L005/scenes/derricks/, production/L005/film/out/, production/L005/assets_needed.md

## [2026-11-26 00:30] video | L005 — разбор конкурента план за планом (387 планов, 25.7 склейки/мин, средний 2.33 с) и динамика, цели по главам — competitor/dynamics.md; запущена раскадровка и аниматик
touched: production/L005/competitor/shot_for_shot.md, production/L005/competitor/dynamics.md, production/L005/competitor/dynamics/

## [2026-11-26 01:00] setup | наш формат лонгов — чек-лист wiki/craft/longform-format.md (конкурент + Топлес + режиссура Рауана, своя волна динамики); L005 раскадровка — цели по главам по шкале эмоций
touched: wiki/craft/longform-format.md, index.md

## [2026-11-26 03:00] video | L005 — раскадровка v1 (383 плана, аниматик 11:37) — Рауан: «очень много ошибок визуально»; проход правок FIX_1 (обрезанный текст, заглушки, действия, карты, края кадра, шаблоны → в сцены ≤30 %, волна динамики, рывки 20–25/мин), затем 3 независимых ревью и FIX_2
touched: production/L005/shotlist.md, production/L005/animatic/

## [2026-11-26 04:00] video | L005 — решение Рауана: больше 3D-пространств — оба уровня: 2,5D (8 плейтов: офис Хантов, Bache, правление COMEX, Бока, городок, плавильня, гостиная-71, Конгресс) + полные 3D (зал COMEX, хранилище, ложка; вышки + Х. Л. Хант); чек-лист ошибок заранее — production/L005/QA_CHECKLIST.md
touched: production/L005/QA_CHECKLIST.md

## [2026-11-26 05:00] lint | L005 — Рауан: «не забывай своды правил с первого ролика»; в QA_CHECKLIST добавлены D2 (кадрирование фонов) и B2 (слои/позы/руки/ноги/свет); запущена сводка всех правил L001–L004 → wiki/craft/longform-rules-index.md
touched: production/L005/QA_CHECKLIST.md

## [2026-11-26 05:30] lint | свод правил лонгов L001–L004 — wiki/craft/longform-rules-index.md (559 правил, 178 от Рауана, по этапам); 50 недостающих правил добавлены в production/L005/QA_CHECKLIST.md (разд. F)
touched: wiki/craft/longform-rules-index.md, index.md, production/L005/QA_CHECKLIST.md

## [2026-11-26 06:30] video | L005 — 3D-пространства готовы (comex hook/crash/empty, vault aisle/crane/counter, spoon hook/all/finale/drawer/put, derricks + Х. Л. Хант), 2,5D для 8 плейтов (8 движений, пределы по D2); запущена постановка тремя группами (гл. 0–4, 5–9, 10–14)
touched: production/L005/scenes/, production/L005/film/staging/

## [2026-11-26 19:40] video | L005 — постановка гл. 10–14 готова (87 планов, check 0, qa motion 0, STAGE_ch10-14.md); гл. 0–4 и 5–9 ещё рендерятся; лимит использования — пауза
touched: production/L005/film/shots/ch10-14, production/L005/film/STAGE_ch10-14.md

## [2026-11-26 22:30] review | L005 — Рауан отклонил постановку гл. 0–4 (ложка, «сидят на столе», зал COMEX на плейте, обрезанные); ведущий сам просмотрел гл. 0–4 и 10–14 покадрово (шаг 2 с): REVIEW_LEAD_ch0-4.md, REVIEW_LEAD_ch10-14.md — 10 системных проблем (S1–S10) + ~45 по планам; правки розданы: 3D (ложка, весь зал COMEX в 3D), плейты (посадка за столами, швы), постановщики глав
touched: production/L005/film/REVIEW_LEAD_ch0-4.md, production/L005/film/REVIEW_LEAD_ch10-14.md

## [2026-11-26 23:30] review | L005 — постановка гл. 5–9 готова (134 плана); ведущий просмотрел покадрово: REVIEW_LEAD_ch5-9.md (посадка исправлена; остаются заглушки-сплиты, слайд-шоу в кульминации, руки-трубы, грубый 3D-ящик, вид за окном ведущего); независимое ревью гл. 0–4/10–14 — REVIEW_1_ch0-4_ch10-14.md (249 планов: 20 блокеров, 166 заметно); правки у всех исполнителей
touched: production/L005/film/REVIEW_LEAD_ch5-9.md

## [2026-11-27 02:45] video | L005 — лимит сброшен; возобновлены 3 исполнителя (3D, плейты/посадка, гл. 0–4) без своих подпомощников; гл. 5–9 и 10–14 — следующей волной
touched: —

## [2026-11-27 03:30] video | L005 — общие исправления готовы и проверены ведущим: настоящая 3D-ложка, весь зал COMEX в 3D (36 планов), события хранилища и вышек, посадка ЗА столами на 11 плейтах, шов COMEX убран, окно ведущего; запущены гл. 5–9 и 10–14
touched: production/L005/scenes/, production/L005/film/staging/, production/L005/film/clips3d/

## [2026-11-27 11:00] review | L005 — ведущий просмотрел новые рендеры всех глав: 0–4 (10:03), 5–9, 10–14 — большие улучшения; остатки: руки-трубы, ринг, BORROWED, Бриммер у края (5–9); телефон рукой-трубой, пустой кадр, финальный кадр (10–14); мерцание #108/#139 исправлено
touched: production/L005/film/

## [2026-11-27 11:40] video | L005 — черновой полный ролик L005_preview_v1.mp4 (11:37, голос); Рауан: «делай звук» — запущен звук (конвейер L004, подача Топлеса, передышка и пауза — тишина); 3D #294–#296 без пульсации, гл. 5–9 пересобираются
touched: production/L005/film/out/L005_preview_v1.mp4

## [2026-11-27 12:50] video | L005 — полный ролик со звуком: film/out/L005_full_sound.mp4 (11:37, −14.1 LUFS, TP −1.8 dBTP), 1415 эффектов, 24 куска музыки (MacLeod, CC BY 4.0), 8 стоп-тишин; на просмотр Рауану
touched: production/L005/sound/, production/L005/film/out/L005_full_sound.mp4

## [2026-11-27 13:10] publish | L005 — пакет загрузки: 3 названия, описание с главами, дисклеймером, источниками и атрибуцией музыки (23 трека MacLeod), 20 тегов
touched: production/L005/publish/

## [2026-11-28 11:45] publish | L005 — 3 варианта обложки через GPT Image (A «THEY BOUGHT ALL THE SILVER», B «-50% IN ONE DAY», C «MARGIN CALL»), референс — кадр фильма 0:08; на выбор Рауану
touched: production/L005/publish/gpt/, production/L005/publish/frames/

## [2026-11-30 10:30] video | L006 — проба облика «Garage 2005»: три стилла и ролик 27.5 с, шаблон плеера ytplayer.js, черновые герои chars_L6
touched: production/L006/style-test/, production/L006/film/chars_L6.js, engine/src/templates/ytplayer.js

## [2026-11-30 12:00] ingest | L006 — ресёрч основателей YouTube (152 строки, акт PayPal отдельно), скан спроса vidIQ, разбор кинодраматургии
touched: raw/research/2026-11-30-l006-youtube-founders-research.md, raw/research/2026-11-30-l006-youtube-demand-scan.md, raw/research/2026-11-30-film-dramaturgy-study.md

## [2026-11-30 12:10] video | L006 — карточка заведена (status: scripting), режиссура direction.md на утверждении Рауана
touched: wiki/videos/L006-youtube-founders.md, production/L006/direction.md, index.md

## [2026-11-30 10:59] video | L006 — этап «герои и локации»: каркас film/, герои и реквизит кодом, 15 новых плейтов + варианты, 2,5D-слои 4 мест, темы рамки плеера, листы на утверждение Рауана
touched: production/L006/film/ (chars_L6.js, props_L6.js, act.js, staging/, tools/, entries/test), production/L006/assets_needed.md, engine/src/templates/ytplayer.js, log.md

## [2026-11-30 11:28] video | L006 — английская озвучка VoiceGen (Wade 2.0): 195 строк, 15:49,8, 148 сл/мин, words.json; расход 17 267 символов, остаток 418 100
touched: production/L006/voice_vg/ (narration.txt, make_narration.py, vg_voice.py, takes.json, zones.json), production/L006/out/ (voice_vg_en.mp3, voice_vg_en.wav, words.json, lines_vg.json — вне git)

## [2026-11-30 11:41] video | L006 — доделка ассетов перед постановкой: кабинка (улица в дальнем слое, обратная точка, стол крупно), окна 2,5D без двоения, походка с коленом, 4 плейта GPT, экраны кодом, акцент и счётчик года, точки лестницы, затылки
touched: production/L006/film/ (walk_L6.js, screens_L6.js, chars_L6.js, props_L6.js, staging/extras.js, staging/locs.js, staging/README.md, staging/plates/make_plates.py, make_25d.py, plates.json, 25d/, gpt/make_gaps.py, tools/sheets_gaps.js, sheets_page.js, sheets.mjs, out/sheets/gaps_1.png, walk.png, gaps_2.png — вне git), production/L006/assets_needed.md, log.md

## [2026-11-30 13:10] video | L006 — аниматик и шотлист: 221 план по дорожке voice_vg (15:49.8), 13.9 склеек/мин, средний план 4.3 с, средних+крупных 34 %, черновой аниматик 960×540 и листы кадров (служебно)
touched: production/L006/animatic/ (shots.py, make_timing.py, make_shotlist.py, render_all.py, timing.json, words.json, shotlist.md; out/ — вне git), log.md

## [2026-11-30 15:10] video | L006 — дорисовано недостающее по шотлисту: 4 плейта (квартира женщины, квартира Стива, улица у бара, ночной гараж со слоями 2,5D), герои, реквизит, шаблоны кодом; листы extra_* просмотрены
touched: production/L006/film/chars_L6x.js, production/L006/film/props_L6x.js, production/L006/film/screens_L6x.js, production/L006/film/chars_L6.js, production/L006/film/screens_L6.js, production/L006/film/staging/extras.js, production/L006/film/staging/locs.js, production/L006/film/staging/plates/make_plates.py, production/L006/film/staging/plates/plates.json, production/L006/film/staging/plates/gpt/make_extra.py, production/L006/film/tools/sheets_extra.js, production/L006/film/tools/sheets_page.js, production/L006/film/staging/README.md, production/L006/assets_needed.md

## [2026-11-30 18:00] video | L006: постановка битов 10–14 (планы 164–221) на движке, рендер ch10_14.mp4
touched: production/L006/film/shots/b10_14_lib.js, b10.js–b14.js, entries/ch10-14/film.js, tools/stills_b10_14.py, qa.py, flicker.py, verify3d.py, SHARED_CHANGES.md, STAGE_ch10-14.md

## [2026-11-30 23:30] video | L006 — постановка битов 5–9 (планы №95–163) на движке, рендер ch5_9.mp4 без звука, QA
touched: production/L006/film/shots/b05.js, b06.js, b07.js, b08.js, b09.js, b05_09_lib.js, production/L006/film/entries/ch5-9/film.js, production/L006/film/tools/frames59.py, contact59.py, production/L006/film/STAGE_ch5-9.md

## [2026-11-30 23:50] video | L006 — постановка битов 0–4 (планы 1–94), рендер ch0_4.mp4 без звука, QA: glitch 0, мерцания нет, рты по голосам
touched: production/L006/film/shots/b00_lib.js, b00.js–b04.js, entries/ch0_4/film.js, STAGE_ch0-4.md, out/ch0_4.mp4

## [2026-11-30 21:00] video | L006: FIX_1 битов 10–14 по ревью 1 (поля за плейтом, №171, палочки, трубка, коробка, тексты, хобот), перерендер ch10_14.mp4
touched: production/L006/film/shots/b10_14_lib.js, b10.js–b14.js, FIX_1_ch10-14.md

## [2026-11-30 23:59] video | L006 — FIX_1 битов 0–4 по REVIEW_1: плашки к слову, 5 блокеров (#27, #30, #57, #72, #89), кадрирование, крупность, доигранные действия; перерендер ch0_4.mp4, мерцания нет, выбитых 0
touched: production/L006/film/shots/b00_lib.js, b00.js–b04.js, FIX_1_ch0-4.md, out/ch0_4.mp4

## [2026-11-30 23:59] video | L006 — FIX_1 битов 5–9 по ревью 1: плашки на слове, крупные счётчики, дверь гаража, сыгранные действия; перерендер ch5_9.mp4
touched: production/L006/film/shots/b05_09_lib.js, b05.js, b06.js, b07.js, b08.js, b09.js, production/L006/film/tools/repl59.py, strips59.py, production/L006/film/FIX_1_ch5-9.md

## [2026-12-01 01:30] video | L006 — FIX_2 битов 5–9 по ревью 2: плеер во весь кадр (#106–107), руки вверх #126, лампа #127, стопка #129, BANK #131, силуэт и кулак #144, ладонь #146, конверты #156; перерендер ch5_9.mp4
touched: production/L006/film/shots/b06.js, b07.js, b08.js, b09.js, production/L006/film/FIX_2_ch5-9.md

## [2026-11-30 23:30] video | L006: FIX_2 битов 10–14 по ревью 2 (175, 215–216, 171, 176, 185, 187, 219, 220 = хук), перерендер ch10_14.mp4
touched: production/L006/film/shots/b10.js, b11.js, b12.js, b14.js, FIX_2_ch10-14.md

## [2026-11-30 23:59] video | L006 — FIX_2 битов 0–4 по REVIEW_2: #30 Чад целиком и пицца на слове, плеер хука крупно, сплит во всю высоту, руки с кистями, #58/#69/#39, карточка цитаты #75 (Карим, script.md), zooHook для #220; перерендер ch0_4.mp4, мерцания нет, выбитых 0
touched: production/L006/film/shots/b00_lib.js, b00.js–b04.js, FIX_2_ch0-4.md, SHARED_CHANGES.md, out/ch0_4.mp4

## [2026-12-01 02:30] video | L006 — правки перед показом: передышка #106–107 тёплая и крупнее, юристы #141 целиком; перерендер ch5_9.mp4
touched: production/L006/film/shots/b06.js, b09.js, production/L006/film/FIX_2_ch5-9.md

## [2026-12-01 00:00] video | L006 — картинка после двух ревью и правок FIX_1/FIX_2, свой просмотр всех 221 плана; собран показ с голосом без музыки
touched: production/L006/film/out/final/L006_picture_voice.mp4, production/L006/film/out/final/sheets/

## [2026-12-01 04:00] video | L006 — звук: пилот 0:00–2:38 в двух вариантах (A своя тема синтезом, B MacLeod), конвейер на весь фильм, спека по битам
touched: production/L006/sound/synth.py, cues.py, mix.py, spec.py, SPEC.md, PILOT_REPORT.md, CREDITS.md, out/pilot_A_own.mp4, out/pilot_B_macleod.mp4

## [2026-12-01 05:00] video | L006 — звук всего фильма: своя тема живыми сэмплами (GeneralUser GS через FluidSynth), фоны и SFX по шотлисту, мастер −14 LUFS; L006_full_sound.mp4
touched: production/L006/sound/live.py, cues_full.py, mix_full.py, report_full.py, REPORT.md, CREDITS.md, out/master.wav, production/L006/film/out/final/L006_full_sound.mp4

## [2026-11-30 23:59] video | L006 — холодный хук 12.4 с (голос Wade/VoiceGen, 5 планов, звук в стиле микса) + склейка L006_full_sound_v2.mp4; −14 LUFS, стык +1.2 дБ, кадр стыка совпадает с кадром 0 фильма
touched: production/L006/film/hook/hook_voice.py, hook_mix.py, hook_words.json, entries/hook/film.js, out/final/hook_cold.mp4, out/final/L006_full_sound_v2.mp4

## [2026-11-30 23:59] video | L006 — хук v2 13.433 с: 3D-значок YouTube 2006 (кодом, решение владельца), 3D-ЭЛТ BANK с трещиной и искрами, 3D-деньги башней, whip-pan REW; −14 LUFS, голос +15.9 дБ, стык +1.4 дБ; L006_full_sound_v3.mp4
touched: production/L006/film/entries/hook2/film.js, film/hook/hook_mix.py, out/final/hook_cold_v2.mp4, out/final/L006_full_sound_v3.mp4

## [2026-11-30 19:59] video | L006 — субтитры EN: белые, Nunito Bold 50 (OFL), вжигание через subs/burn.py; хук отдельным файлом (whisper), подъём строк над плашками/плеером по кадрам
touched: production/L006/subs/{make_subs.py,burn.py,L006_film_en.json,L006_hook_en.json,L006_en.srt,L006_en.ass,fonts/}, production/L006/film/out/final/L006_final_subs.mp4 (из L006_full_sound_v3 + hook_cold_v2 13.433 с; не в git)

## [2026-11-30 23:59] video | L006 — хук v2 правка: квадратный значок You/Tube в две строки (читаем 1,25 с), подпись на капоте с наездом; 13.433 с, −14 LUFS; перезаписаны hook_cold_v2.mp4, L006_full_sound_v3.mp4
touched: production/L006/film/entries/hook2/film.js, out/final/hook_cold_v2.mp4, out/final/L006_full_sound_v3.mp4

## [2026-11-30 23:59] video | L006 — хук v2: убрана лишняя ручка на капоте, 13.433 с; перезаписаны hook_cold_v2.mp4, L006_full_sound_v3.mp4
touched: production/L006/film/entries/hook2/film.js

## [2026-11-30 20:43] video | L006 — субтитры v2: караоке-подсветка по словам (ASS, Nunito ExtraBold 53 px заглавные, без подложки), проба 0–20 с; полный прожиг ждёт команды
touched: production/L006/subs/{make_subs.py,burn.py,fonts/Nunito-ExtraBold.ttf}, production/L006/film/out/final/subs_preview_20s.mp4 (не в git)

## [2026-11-30 20:55] video | L006 — полный прожиг караоке-субтитров на v3; 74 фразы, уже написанные на экране, без субтитра (subs/SKIPPED.md); сдвиги вбок ≤200 px
touched: production/L006/subs/{burn.py,SKIPPED.md,L006_en.srt,L006_en.ass}, production/L006/film/out/final/L006_final_subs.mp4 (не в git)

## [2026-11-30 21:09] video | L006 — субтитры: правило пропуска ужесточено (27 фраз), зазоры у заголовка плеера и STEVE CHEN; пересожжено
touched: production/L006/subs/{burn.py,SKIPPED.md,L006_en.ass}, production/L006/film/out/final/L006_final_subs.mp4 (не в git)

## [2026-11-30 21:25] video | L006 — 3 обложки (gpt-image): A $1.65 BILLION, B ALMOST BROKE, C SOLD AT A DINER
touched: production/L006/publish/frames/, production/L006/publish/gpt/

## [2026-11-30 21:32] video | L006 — ещё 3 обложки D/E/F «THESE 3 GUYS CREATED YOUTUBE», mobile_preview на 6
touched: production/L006/publish/gpt/

## [2026-12-01 12:00] query | VidIQ-замер 20 идей следующего лонга
touched: raw/research/2026-12-01-next-long-ideas-vidiq.md

## [2026-12-01 13:00] video | L007 Гулд: ресёрч, скан спроса, режиссура на утверждение
touched: wiki/videos/L007-jay-gould-gold-corner.md, production/L007/direction.md, raw/research/2026-12-01-l007-gould-research.md, raw/research/2026-12-01-l007-gould-demand-scan.md

## [2026-12-01 15:00] video | L007 режиссура v2: приёмы триллеров/док-фильмов и звук триллера
touched: production/L007/direction.md, raw/research/2026-12-01-thriller-doc-story-craft.md, raw/research/2026-12-01-thriller-sound-study.md

## [2026-12-01 19:00] video | L007: проба облика «Gilded 1869» (раунды ревью), пилот звука A/B; Рауан выбрал звук A
touched: production/L007/style-test/, production/L007/sound/, production/L007/direction_v1.md, engine/src/templates/gilded.js

## [2026-12-01 22:00] video | L007: облик «Gilded 1869» и текст битов 0–1 утверждены Рауаном; раскадровка сцены 1; status → production
touched: production/L007/script.md, production/L007/scene1/storyboard.md, wiki/videos/L007-jay-gould-gold-corner.md, production/L007/film/chars_L7.js

## [2026-12-01 23:30] video | L007: каст голосов героев (VoiceGen/Cartesia) утверждён Рауаном; озвучка сцены 1 (Wade), ассеты сцены 1; постановка и звук в работе
touched: production/L007/voice_cast/, production/L007/scene1/voice/, production/L007/scene1/assets/, production/L007/scene1/dialogue.md

## [2026-12-02 01:00] video | L007: сцена 1 v2 (картинка+звук+голоса) показана; Рауан: «делай весь фильм»; сценарий битов 2–13 (2099 слов, 43 реплики), вычитан ведущим
touched: production/L007/script.md, production/L007/scene1/out/scene1_v2.mp4

## [2026-12-02 04:00] video | L007: озвучка битов 2–13 (16:36, Wade + каст), раскадровка 276 планов; Рауан: длину 17:50 оставить, текст не резать
touched: production/L007/voice/, production/L007/film/storyboard.md

## [2026-12-02 13:20] video | L001 ES: испанская версия (LatAm) без рендера — перевод под окна фраз, VoiceGen Cartesia, новый хук перестановкой кусков
touched: production/L001/es/

## [2026-12-03 11:10] query | Разбор ниши POV «What Would You Do?» (TRZ_FTB, Choose Wisely, Survive This, Your Call Stories) + идеи своего формата
touched: raw/research/2026-12-03-pov-choice-horror-niche.md

## [2026-12-03 13:30] video | Новый канал POV-хоррор: проба 4 стилей картинки (production/POV/style-test), исследование звука хоррора
touched: production/POV/style-test/, raw/research/2026-12-03-horror-sound-study.md

## [2026-12-03 15:10] video | POV-канал: выбран стиль 2 (тун+контур); концепты героев лепкой кодом A/B/C (production/POV/style-test/concepts.js)
touched: production/POV/style-test/

## [2026-12-03 16:20] video | POV-канал: 2D-проба в манере плоского мультсериала (toon2d.js): состав, мимика+мимик, ночной кадр
touched: production/POV/style-test/

## [2026-12-03 18:40] video | POV-канал: пробная сцена «Две Айви» 20 с (POV, 2D-герои на 3D-коридоре, голос Kira VoiceGen, звук по horror-sound-study)
touched: production/POV/scene1/

## [2026-12-03 20:10] video | POV scene1 v2: губы по голосу, моргание (мимик не моргает и не дышит), свет; запущено полное исследование ниш POV
touched: production/POV/scene1/, production/POV/style-test/toon2d.js

## [2026-12-03 13:00] video | ES-версии L002–L007 (LatAm): перевод под окна, VoiceGen, сведение без рендера; L006/L007 — Demucs + Whisper
touched: production/_es/, production/L00{2..7}/es/

## [2026-12-03 21:30] video | POV: ниша выбрана (выживание в ловушке POV), E001 «Locked In the Store When the Cold Hit» — сценарий-черновик, пробы голосов 14 шт.
touched: production/POV/E001/, production/POV/research/

## [2026-12-03 23:50] video | POV E001 «Locked In the Store When the Cold Hit» — первая сборка 5:08 (2D-герои в 3D-магазине, озвучка VoiceGen, звук по партитуре)
touched: production/POV/E001/

## [2026-12-04 01:30] video | POV: герои на штатном риге (presetsPOV, faceToon, toon-конечности), набор kit (actor, hud, qa) с автопроверками до рендера, детальный магазин set_store; запущен разбор ролика-основы Headlamp Guy
touched: engine/src/chars/presetsPOV.js, engine/src/chars/stickman.js, engine/src/index.js, production/POV/kit/, production/POV/heroes/, production/POV/E001/set_store.js

## [2026-12-04 03:10] video | POV E001 v2: разбор ролика-основы (Headlamp Guy), проверка физики холода, сценарий «The Temperature Won't Stop Dropping» (чистое выживание) — на утверждение
touched: raw/research/2026-12-03-basis-headlamp-guy-breakdown.md, raw/research/2026-12-04-e001-cold-physics-factcheck.md, production/POV/E001/script_v2.md

## [2026-12-04 04:20] setup | POV-канал: wiki-страницы формата и процесса (pov-channel, pov-production-workflow), проверка рига rigcheck
touched: wiki/channel/pov-channel.md, wiki/craft/pov-production-workflow.md, index.md, production/POV/kit/

## [2026-12-04 06:30] video | POV E001: исследования идей и ремесла (pov-idea-research-brainstorm, pov-survival-craft-study), сценарий v3 «−148°F: 12 Hours Locked Inside a Supermarket» (~13 мин, 156 реплик) — на утверждение
touched: raw/research/2026-12-04-pov-idea-research-brainstorm.md, raw/research/2026-12-04-pov-survival-craft-study.md, production/POV/E001/script_v3.md

## [2026-12-04 17:40] video | POV E001 v3 «−148°F: 12 Hours Locked Inside a Supermarket» — первая полная сборка 12:02 (kit: pov.js, PovActor; QA чисто; звук −14 LUFS)
touched: production/POV/E001/v3/, production/POV/kit/, production/POV/E001/set_store.js, engine/src/chars/presetsPOV.js

## [2026-12-04 19:10] video | POV E001 v3 — правки по замечаниям: как лежат и сидят герои (кровать, санки, пол, ящик), мерцание руки у телефона; новые проверки в kit
touched: production/POV/kit/actor.js, production/POV/kit/qa.js, production/POV/kit/pov.js, production/POV/E001/set_store.js, production/POV/E001/v3/film.js, engine/src/chars/presetsPOV.js, wiki/craft/pov-production-workflow.md

## [2026-12-04 18:30] setup | POV: правки после рендера — только кусками (kit/patch.mjs), шаг добавлен в процесс
touched: wiki/craft/pov-production-workflow.md, production/POV/kit/patch.mjs

## [2026-12-04 19:40] video | POV E001 v3 — звук: метель на улице низкая и тише после удара, короткие звуки (дыхание, шаги) выровнены по громкости, звонок спринклера уходит на фон
touched: production/POV/E001/v3/sound_v3.py

## [2026-12-04 20:10] setup | POV-канал: название Holdout утверждено; баннер, аватарка, тексты публикации E001
touched: wiki/channel/pov-channel.md, production/POV/E001/v3/publish/publish.md, production/POV/channel/make.mjs

## [2026-12-04 21:30] setup | POV-канал: название Make It Out вместо Holdout; выбраны аватарка (глаз-скважина) и баннер (две двери)
touched: wiki/channel/pov-channel.md, production/POV/E001/v3/publish/publish.md, production/POV/channel/

## [2026-12-04 22:10] video | POV E002 «You're on the 80th Floor. The Fire Is on the 60th.» — тема утверждена, статус idea; запущены разбор ролика-основы и проверка фактов; карточки E001 и E002 в wiki
touched: wiki/videos/E001-minus-148-supermarket.md, wiki/videos/E002-80th-floor-fire.md, index.md, production/POV/E001/v3/publish/publish.md

## [2026-12-04 23:20] video | POV E002 — ресёрч (основа, факты) и черновик сценария; статус scripting, ждёт утверждения текста
touched: production/POV/E002/script.md, wiki/videos/E002-80th-floor-fire.md, raw/research/2026-12-04-e002-highrise-fire-basis-breakdown.md, raw/research/2026-12-04-e002-highrise-fire-factcheck.md

## [2026-12-05 03:10] video | POV E002 — герои приняты, голоса выбраны и озвучены (119 реплик, 327 с), лента 9:42, декорация башни и первая постановка всего ролика; QA чисто; статус production
touched: production/POV/E002/, production/POV/kit/, engine/src/chars/presetsPOV.js, wiki/videos/E002-80th-floor-fire.md

## [2026-12-04 00:20] video | POV E002 — первый полный рендер кусками (63 куска), 10:23, склеен со звуком: out/E002_v1.mp4
touched: production/POV/E002/out/ (вне git)

## [2026-12-04 04:30] ingest | Исследование хитов ниши «You…»: динамика, смысловая нагрузка, чем серии отличаются; E002 против E001
touched: raw/research/2026-12-04-pov-hits-dynamics-study.md

## [2026-12-04 04:40] video | POV E002 — первая версия отклонена Рауаном (похожа на E001, нет эмоций); сценарий v2 «отец и сын» на утверждении; руки героя-зрителя — новый модуль kit/hands.js
touched: production/POV/E002/script_v2.md, production/POV/kit/hands.js, wiki/videos/E002-80th-floor-fire.md

## [2026-12-04 15:30] video | POV E002 v2: озвучка ElevenLabs с эмоциями, правки фраз Рауана, перестройка мира (город, офис, комнаты, лестница, двери), уроки дня
touched: production/POV/E002/*, production/POV/kit/pov.js, wiki/craft/pov-production-workflow.md

## [2026-12-04 21:00] video | POV E002 — взгляд по причине (QA п.11–13), руки, поза Мии; разбор Hardcore Henry + Choose Wisely
touched: production/POV/kit/{pov,qa,actor}.js, production/POV/E002/film_v2.js, wiki/craft/pov-first-person-body.md

## [2026-12-05 12:00] ingest | «1917» покадрово (6 разборщиков, 3 569 кадров): камера, свет, ритм, смыслы → правила POV
touched: raw/research/2026-12-05-1917-film-study.md, raw/research/2026-12-05-1917-segment-*.md, wiki/craft/pov-first-person-body.md

## [2026-12-05 18:00] video | E003 шахта: ресёрч, основа, факт-чек, черновик сценария по модели «1917»
touched: production/POV/E003/script.md, wiki/videos/E003-2300-feet-down-mine.md, raw/research/2026-12-05-e003-*.md, index.md

## [2026-12-05 20:00] video | E003 v2: хук-флешфорвард, смысл и арка, кульминация-клапан, режиссёрский шот-лист PDF
touched: production/POV/E003/script.md, shotlist_ru.html, E003_shotlist_ru.pdf

## [2026-12-05 22:00] video | E003 каст (Darius/Corey/Allen/Dalton, спасатель Harlan) и озвучка 43 реплик VoiceGen
touched: production/POV/E003/voice/

## [2026-12-05 16:05] video | E003 постановка части 1 (0:00–1:48): хук, смена, обвал, выбор 1; черновой монтаж с голосом
touched: production/POV/E003/film.js, timeline.py, kit/actor.js

## [2026-12-05 17:30] video | E003 часть 1 v2: правки Рауана (решётка, стены, руки), эмоции/жесты по ресёрчу поз, звук по правилам 1917
touched: production/POV/E003/film.js, set_mine.js, sound.py, kit/actor.js, kit/hand3d.js, raw/research/2026-12-05-rig-poses-catalog.md

## [2026-12-05 18:20] video | E003 часть 1 v3: звук обвала и атмосфера, говорящий лицом к собеседнику, плавные повороты риг
touched: production/POV/E003/sound.py, film.js, kit/actor.js

## [2026-12-05 19:40] video | E003 часть 1 v4: реальные звуки (40 записей CC0), музыка живыми инструментами, суставы рига (crouch/shrug/hipDx/hunch), мягкие повороты
touched: production/POV/E003/audio/*, engine/src/chars/stickman.js, kit/actor.js

## [2026-12-05 18:40] video | E003 часть 2 собрана (2:00–4:44), out/E003_part1-2_v1.mp4
touched: production/POV/E003/film.js, timeline.py, audio/mix.py, audio/music.py, production/POV/kit/patch.mjs

## [2026-12-05 19:30] video | E003 часть 2 v2 по замечаниям Рауана, out/E003_part1-2_v2.mp4
touched: production/POV/E003/film.js, voice/lines.py, audio/mix.py, audio/music.py, kit/patch.mjs

## [2026-12-05 19:20] video | E003: руки на kit/arms.js (трос, передача предметов, ощупывание, карман), рендер v3
touched: production/POV/kit/arms.js, kit/pov.js, E003/film.js

## [2026-12-05 20:10] video | E003 v4: убраны пустые простои (out/idle.mjs), out/E003_part1-2_v4.mp4
touched: production/POV/E003/film.js, timeline.py

## [2026-12-05 21:00] video | E003 часть 3 (сцены 8–10) собрана, out/E003_part1-3_v1.mp4
touched: production/POV/E003/film.js, timeline.py, voice/lines.py, audio/mix.py, audio/music.py

## [2026-12-06 00:25] video | E003 переозвучка живыми голосами, out/E003_part1-3_v2.mp4
touched: production/POV/E003/voice/lines.py, film.js

## [2026-12-06 02:00] video | E003 собран целиком 8:01, out/E003_full_v1.mp4
touched: production/POV/E003/film.js, set_mine.js, timeline.py, voice/lines.py, audio/mix.py, audio/music.py

## [2026-12-06 10:07] ingest | ресёрч ниши EW: бытовые 3D-объяснения (vidIQ + конкуренты)
touched: raw/research/2026-12-06-ew-niche-household-explainers.md

## [2026-12-06 10:40] review | E003 два покадровых прохода (2 к/с), ~25 правок, out/E003_full_v4.mp4
touched: production/POV/E003/film.js, audio/mix.py, kit/actor.js, kit/arms.js

## [2026-12-06 12:19] ingest | разбор Hidden Mechanic: точилка 2.5M — формат «изобрети сам»
touched: raw/research/2026-12-06-hidden-mechanic-pencil-sharpener.md

## [2026-12-06 12:36] ingest | формат Hidden Mechanic (3 ролика) → wiki/craft/hidden-mechanic-format
touched: wiki/craft/hidden-mechanic-format.md, index.md

## [2026-12-06 12:46] ingest | ресёрч тостера (устройство, история, узнаваемый вид, лестница)
touched: raw/research/2026-12-06-toaster-research.md

## [2026-12-06 14:30] video | E003 v7: письмо по-настоящему, касания рук кодом, фототекстуры, крепь, осыпь, цвет; out/E003_full_v7.mp4
touched: production/POV/kit/{writer,arms,pov,actor}.js, E003/film.js, set_mine.js, build.mjs

## [2026-12-06 13:52] video | T001 тостер: текст v1 (draft)
touched: production/EW/T001-toaster/script.md

## [2026-12-06 14:35] video | E003 v8: руки (коробки, вслепую, вентиль, карандаш, мел), тележка, клеть, каталка; out/E003_full_v8.mp4
touched: production/POV/E003/film.js, kit/arms.js, kit/hand3d.js

## [2026-12-06 15:20] video | E003 v9: решётка клети (код был закрыт комментарием), Дев на ящике; out/E003_full_v9.mp4
touched: production/POV/E003/film.js, build.mjs

## [2026-12-06 14:44] video | T001 тостер: озвучка Fish «Youtube Bro», 4:13, проверена whisper
touched: production/EW/T001-toaster/voice/

## [2026-12-07 22:40] video | Пилот «New York 1899 commute»: изучены материалы ChatGPT, Рауан утвердил Blender; собраны CC0-текстуры (55 наборов 2k), 3 HDRI, 5 моделей Poly Haven
touched: production/pilots/new-york-1899-commute/work/tools/fetch_assets.py, work/tools/assets_list.json, assets/tex/ (не в git)

## [2026-12-07 23:40] video | Пилот NY 1899: проба стиля — подъём по лестнице Third Avenue El, 5 с, 1280×720 (Blender EEVEE, ~2 с/кадр); Hunyuan 3D подключён через Chrome
touched: production/pilots/new-york-1899-commute/work/blender/ny_kit.py, stair_test.py, stair-test.blend, work/tools/overview.py, renders/stair-test/ (не в git)

## [2026-12-08 00:30] video | Пилот NY 1899: курс на фотореализм — сцена лестницы с износом, лужами, листьями и прохожим из Hunyuan; сравнение EEVEE/Cycles, обработка после рендера, апскейл до 4K
touched: production/pilots/new-york-1899-commute/work/blender/stair_photo.py, ny_kit.py (weather), work/tools/post.sh, cycles_still.py; renders/stair-photo/ и stair-photo.blend (не в git, собираются скриптом)

## [2026-12-08 10:10] video | Пилот NY 1899: кадр-эталон платформы в Cycles 1080p — детали вагона, вывеска 14TH STREET, афиша The World, фонари, багаж, пожарные лестницы, две фигуры Hunyuan и экземпляры вдали, глубина резкости
touched: production/pilots/new-york-1899-commute/work/blender/ny_dress.py, stair_photo.py; renders/stair-photo/hero_platform_1080.png, hero_before_after.jpg (не в git)

## [2026-12-08 11:02] ingest | Ресёрч биомеханики ходьбы и разбор RGB MoCap (ролик YorusDevs + репозиторий toyxyz); новая страница ремесла о походке людей
touched: raw/research/2026-12-08-human-gait-biomechanics.md, raw/research/2026-12-08-rgb-mocap-video-study.md, wiki/craft/human-gait.md, index.md

## [2026-12-08 11:02] video | Пилот NY 1899: походка людей переписана от опоры (следы, перекат стопы, таз, обратная кинематика, юбка «конвертом»); скольжение стопы 0.2 мм, углы колена и бедра в нормах; сцена платформы переведена на новую походку
touched: production/pilots/new-york-1899-commute/work/blender/ny_people.py, stair_photo.py, work/tools/people_test.py, .gitignore; renders/people-test/v2, renders/platform-walk/ (не в git)

## [2026-12-08 12:12] ingest | Разбор четырёх роликов о городе и времени (Париж, glamourdaze NY 1899, InfoGeek, Cornerstone Timelapse) → предложение нового сценария пилота NY 1899 в смешанном стиле; проба 720p с увеличением
touched: raw/research/2026-12-08-city-timelapse-and-restored-footage-study.md, production/pilots/new-york-1899-commute/script-v2.md, work/tools/gpu_on.py; renders/platform-walk/res-test/ (не в git)

## [2026-12-08 12:32] video | пилот NY 1899 — замысел утверждён (рост города, 8:00+, без диктора), план на 8:30, четыре плёнки LoC
touched: production/pilots/new-york-1899-commute/script-v2.md, production/pilots/new-york-1899-commute/sources.md (F4–F7), assets/film (4 файла, вне git)

## [2026-12-08 13:25] ingest | пилот NY 1899 — материалы для роста города: 8 карт по эпохам, 10 фото мест, данные зданий Манхэттена, сверка дат и населения
touched: raw/research/2026-12-08-ny-timeline-factcheck.md, production/pilots/new-york-1899-commute/sources.md (E1–E8, P4–P13, G1–G2), assets/maps, assets/stills, assets/data (вне git), .gitignore

## [2026-12-08 13:35] video | пилот NY 1899 — 5 секунд платформы досчитаны (Cycles 1080p); EEVEE починен: 8 с/кадр против 40, близко к Cycles
touched: production/pilots/new-york-1899-commute/work/blender/stair_photo.py (тени EEVEE, запечённый объём света), renders/platform-walk/platform_walk_5s_1080.mp4, renders/platform-walk/res-test (вне git)

## [2026-12-08 13:40] video | пилот NY 1899 — Рауан утвердил вид ролика: EEVEE 1080p + обработка, без нейросетевого увеличения
touched: production/pilots/new-york-1899-commute/script-v2.md, work/blender/stair_photo.py (умолчания EEVEE)

## [2026-12-08 13:50] video | пилот NY 1899 — первый черновик макета города: рост по годам 1660→2026 из открытых данных, 2–7 с/кадр в EEVEE
touched: production/pilots/new-york-1899-commute/work/city/prep_buildings.py, work/city/city_macro.py, renders/city/v2/sheet.jpg (вне git)

## [2026-12-08 14:22] video | пилот NY 1899 — макет города: берег по эпохам, рядовая застройка кварталов до нынешних домов (157 тыс. домов по правилу), эстакады по осям улиц, мосты, The World, башни-близнецы, дымка; пролёт с ростом 1609→2026 и счётчиком
touched: production/pilots/new-york-1899-commute/work/city/{common,prep_land,prep_marks,prep_fabric,city_macro,counter,sheet}.py, work/city/shots.json, work/tools/post.sh, sources.md (G3, G4, таблица «настоящее/условное»), assets/data/{land.json,marks.json,fabric.npz,el-streets.geojson} (вне git)

## [2026-12-08 14:55] video | пилот NY 1899 — фактуры макета города (окна, копоть, крыши, рябь на воде, поля перед городом, рельеф леса), поправки года двух башен; подъём по лестнице в EEVEE (второй объём света у мостовой, плавная экспозиция), люди на лестнице приведены к состоянию кадра платформы
touched: production/pilots/new-york-1899-commute/work/city/{city_macro,common,prep_fabric,counter}.py, work/blender/{stair_photo,ny_people}.py, renders/city/city_growth_draft.mp4, renders/city/compare/ (вне git)

## [2026-12-08 15:34] video | пилот NY 1899 — 10 секунд «лестница → платформа» в EEVEE (стык проверен покадрово), проба скорости: 32 прохода вместо 64 — 4,7 с/кадр против 7,8 без видимой разницы, принято по умолчанию
touched: production/pilots/new-york-1899-commute/work/blender/stair_photo.py, renders/platform-walk/stair_to_platform_10s_eevee.mp4, renders/platform-walk/res-test/compare_taa64_vs_taa32.jpg (вне git)

## [2026-12-08 16:45] video | пилот NY 1899 — детальный квартал Park Row / City Hall Park для пролётов на высоте крыш: кварталы по настоящей сети улиц, 3000 подробных домов, вехи (City Hall, суд, почтамт, The World, Tribune, высотки 1890-х, часовня St. Paul), Бруклинский мост с подходом и станцией, эстакада с поездами, парк, фонари, рельсы, повозки, вагоны, прохожие (движутся по времени сцены), условный Бруклин
touched: production/pilots/new-york-1899-commute/work/city/{dkit,dhouse,prep_district,district,sites,landmarks,bridge,life}.py (новые), work/city/{prep_fabric,common,city_macro}.py, sources.md (G5, G6, таблица квартала), assets/data/{parks-manhattan,streets-district}.geojson и district.{npz,json} (вне git), renders/district/ (вне git)

## [2026-12-08 17:30] video | пилот NY 1899 — главные здания квартала доведены до подробных моделей (решение Рауана: вехи максимально, остальное оставить): City Hall, суд Твида, почтамт, The World, Tribune со статуями, Park Row Building, часовня St. Paul с кладбищем на весь квартал, Бруклинский мост со станцией и эстакадой; сверка с Википедией, второй пролёт fly2 вокруг парка
touched: production/pilots/new-york-1899-commute/work/city/{lm_city_hall,lm_tweed,lm_chtw_kit,lm_post_office,lm_world,lm_tribune,lm_chapel,lm_park_row}.py (новые), work/city/{bridge,landmarks,district,sites,prep_district,dkit}.py, sources.md (таблица квартала: строки по вехам), renders/district/{acc1,acc2,acc3,fly1b,fly2b}/ (вне git)

## [2026-12-08 17:54] video | пилот NY 1899 — требование Рауана: готовый ролик не короче 8:10; записано в script-v2.md (план 8:30, запас 20 с)
touched: production/pilots/new-york-1899-commute/script-v2.md
