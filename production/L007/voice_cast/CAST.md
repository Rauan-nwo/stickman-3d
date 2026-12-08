# L007 — каст голосов героев (EN), рекомендация на утверждение

Сервис — VoiceGen → Cartesia sonic-3.6 (клиент L006 `voice_vg/vg_voice.py` через `vglib.py`), официальные голоса Cartesia,
не двойники. Рассказчик — Wade 2.0, здесь не трогается и героям не дан. Fish-пробы (до решения Рауана) — `samples_fish_unused/`, в каст не входят.
Эмоции — теги `<emotion value/>`, `<volume ratio/>`, `<speed ratio/>` (стиль героя — поле `style` в `cast.json`).

| Герой | Рекомендую | Сэмпл | Запасные | Почему |
|---|---|---|---|---|
| Джей Гулд | Derek | samples/gould__derek.mp3 | Damon, Noah | низкий регистр, сдержанный; на calm + volume 0.55 тише всех (сырой −26 LUFS) и единственный, у кого whisper ясно слышит «Sell» |
| Джим Фиск | Ralph | samples/fisk__ralph.mp3 | Dominic, Darius | зрелый, мощная проекция — толстый «полковник» |
| Улисс Грант | Clint | samples/grant__clint.mp3 | Carl, Sterling | хриплый, грубоватый, на tired — усталый |
| Абель Корбин | Griffin | samples/corbin__griffin.mp3 | Arthur, Lawson | пожилой мужской |
| Джулия Грант | Marian | samples/julia__marian.mp3 | Elaine, Edna | зрелая, спокойная власть |
| Брокер Гулда | Parker | samples/broker_gould__parker.mp3 | Shane | молодой, мягкий; anxious + тише |
| Альберт Спейер | Jeremy | samples/speyer__jeremy.mp3 | Benji | звонкий, на panicked срывается |
| Толпа 1 (хриплый бас) | Elias | samples/crowd1__elias.mp3 | Ronald | низкий характерный |
| Толпа 2 (высокий) | Garrett | samples/crowd2__garrett.mp3 | Scott | яркий, выше |
| Толпа 3 (средний) | Colby | samples/crowd3__colby.mp3 | Connor | средний, живой |
| Бутвелл / Баттерфилд / Гарфилд | Edric | samples/official__edric.mp3 | Regis, Albert | зрелый, размеренный, сухой |

Все id — `cast.json` и `candidates.json`. Проверка сэмплов — `samples/check.json` (whisper small.en: все слова на месте,
числа whisper пишет цифрами; метки вслух не читаются ни в одном сэмпле; клиппинга в сырье нет — 0 отсчётов ≥ 0,999).
Сэмплы −16 LUFS (±1; у тихих Гулда/Гранта −18…−18,7: лимитер −1,5 dBFS не дал добрать). Сводка — `cast_reel.mp3`, тайминг — `cast_reel.txt`.
Пробные фразы Спейера, толпы 3 и чиновника придуманы для каста, не текст фильма.

Реплики сцены 1 — `../scene1/voice/chars/*.wav`, `../scene1/voice/chars.json` (крики −16 LUFS, брокер −20, шёпот Гулда −23 — для микса).

## На слух под вопросом
- Гулд: Cartesia не умеет настоящий шёпот — это тихая спокойная речь (volume 0.55). Если нужен именно шёпот — подложить воздух/EQ в миксе или искать другой голос.
- Фиск, реплика 07: whisper услышал «$200,000» вместо «two hundred» — проверить, не сказал ли голос «thousand».
- Грант = Clint: «rugged» может звучать слишком ковбойски; запасной Carl мягче.
- Корбин: «тонкий тенор» по описанию — Griffin просто пожилой; сравнить с Arthur.

## Sources
- production/L007/scene1/dialogue.md, production/L007/direction.md §2, стиллы production/L007/style-test/out/
