# L002 — музыка: треки, лицензии, раскладка по главам

Статус: работает в сведении пилота (гл. 0–1, 8), раскладка на весь фильм готова. Выбор сделан из 29 кандидатов L001
(`production/L001/sound/music/MUSIC.md`, раздел 2: замеры темпа, тональности, полосы речи 1–4 кГц) — **на слух не проверен**,
Рауану нужно послушать пилот и сказать «оставить / заменить» по главам. Монтаж — `sound/music_spec.json` → `music_plan.py` →
`music_plan.json` (+ читаемый `MUSIC_PLAN.md`). Файлы треков — `music/candidates/` (в git не кладём), анализ — `music/analysis/`,
реестр лицензий — `music/music_ledger.json` (копия записей L001: адрес, ISRC, sha256, дата проверки лицензии 2026-11-17).

## 1. Лицензия и строка автора

Все 8 треков — Kevin MacLeod (incompetech.com), **CC BY 4.0**: коммерция и монетизация можно, резать и зацикливать можно,
обязательна строка автора в описании ролика; мы режем треки — поэтому первая строка «edited to fit the video».
Перед публикацией блок стоит один раз сгенерировать заново на странице лицензий incompetech
(https://incompetech.com/music/royalty-free/licenses/ → выбрать эти названия → «Copy and paste these credits») и сверить.

### Блок в описание ролика (весь фильм, 8 треков)

```
Music (edited to fit the video):

"Covert Affair" Kevin MacLeod (incompetech.com)
Licensed under Creative Commons: By Attribution 4.0
http://creativecommons.org/licenses/by/4.0/

"I Knew a Guy" Kevin MacLeod (incompetech.com)
Licensed under Creative Commons: By Attribution 4.0
http://creativecommons.org/licenses/by/4.0/

"Dreamer" Kevin MacLeod (incompetech.com)
Licensed under Creative Commons: By Attribution 4.0
http://creativecommons.org/licenses/by/4.0/

"Crypto" Kevin MacLeod (incompetech.com)
Licensed under Creative Commons: By Attribution 4.0
http://creativecommons.org/licenses/by/4.0/

"Deadly Roulette" Kevin MacLeod (incompetech.com)
Licensed under Creative Commons: By Attribution 4.0
http://creativecommons.org/licenses/by/4.0/

"Industrial Cinematic" Kevin MacLeod (incompetech.com)
Licensed under Creative Commons: By Attribution 4.0
http://creativecommons.org/licenses/by/4.0/

"Bass Walker" Kevin MacLeod (incompetech.com)
Licensed under Creative Commons: By Attribution 4.0
http://creativecommons.org/licenses/by/4.0/

"Stay the Course" Kevin MacLeod (incompetech.com)
Licensed under Creative Commons: By Attribution 4.0
http://creativecommons.org/licenses/by/4.0/
```

ISRC (для спора по заявке Content ID): Covert Affair USUAN1100795, I Knew a Guy USUAN1100199, Dreamer USUAN1600043,
Crypto USUAN1600013, Deadly Roulette USUAN1600033, Industrial Cinematic USUAN1600047, Bass Walker USUAN1200071,
Stay the Course USUAN1900018.

## 2. Раскладка по главам

| гл. | время | трек | BPM, тональность | кусок трека, с | главное попадание |
|---|---|---|---|---|---|
| 0 The Bell | 0:00–0:43.9 | Covert Affair | 68, ля минор | 19.36–63.24 | граница разделов B→C (60.98) — на кадр названия ролика; гаснет до щелчка лампы |
| 1 The Office | 0:44.6–1:07.0 | I Knew a Guy | 76, ре минор | 134.44–156.82 | тема ведущего (как в L001); бас с сильной доли после «Evening»; финальный аккорд (154.92) — на титр гл. 2 |
| 2 Two Exits | 1:07.0–4:24.3 | Dreamer | 99, соль минор | 0.00–197.28 | первый аккорд — на первую фразу «In 2014…» |
| 3 Evil | 4:24.3–6:27.5 | Crypto | 81 | 0.07–123.23 | вход с сильной доли на титр |
| 4 The Ghost Investor | 6:27.5–7:55.7 | Deadly Roulette | 103, ля минор | 0.63–88.82 | лаунж с вибрафоном — Багамы |
| 5 The Machine in Memphis | 7:55.7–10:52.8 | Industrial Cinematic | 112, ля минор | 0.60–177.73 | громкий раздел (170 с) — на «одна сторона — машина…» |
| 6 The Deal | 10:52.8–13:18.5 | Bass Walker | 112 | 0.14–145.84 | один контрабас, меньше всех мешает речи |
| 7 Who Really Wins | 13:18.5–15:44.4 | Stay the Course | 60 | 2.07–147.95 | отсчёт секунд — «аренда может кончиться» |
| 8 The Office | 15:45.0–15:57.8 | I Knew a Guy | 76, ре минор | 144.06–156.92 | финальный аккорд — на последний план (сейф, лампа гаснет) |

Уровни: под речью −20 дБ к голосу с вырезом 1–4 кГц, в паузах −12; на названии ролика, титрах глав и финальном аккорде
музыка не прижимается (`holds`, −8 дБ). Подробно и по секундам — `sound/MUSIC_PLAN.md`.

## 3. Что проверить на слух (Рауану)

- Covert Affair открывал и L001 — для L002 это «звуковая подпись» канала или повтор? Запасы того же настроения:
  Dances and Dames (тише в полосе речи, но меняющийся размер), Spy Glass (плотнее).
- Industrial Cinematic с 170 с источника — «трейлерный» громкий раздел; под голосом он прижат, но стоит послушать 10:45–10:53.
- Тема ведущего «I Knew a Guy» — та же, что в L001: узнаваемость или однообразие — решение Рауана.

## Sources
- `production/L001/sound/music/MUSIC.md`, `music_ledger.json` — замеры и лицензии кандидатов (2026-11-17)
- incompetech.com, страница лицензий: https://incompetech.com/music/royalty-free/licenses/
