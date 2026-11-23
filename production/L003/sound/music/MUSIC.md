# L003 — музыка: треки, лицензии, раскладка по главам

Выбор — из 29 кандидатов L001 (`production/L001/sound/music/MUSIC.md`, раздел 2: темп, тональность, энергия в полосе речи 1–4 кГц),
по настроению глав L003 «Nvidia Without Jensen». **Рауан на слух не проверял**: нужно послушать и сказать «оставить / заменить» по главам.
Монтаж — `sound/music_spec.json` → `music_plan.py` → `music_plan.json` (+ `MUSIC_PLAN.md`). Файлы треков — `music/candidates/` (в git не кладём,
копия из L001), анализ — `music/analysis/`, реестр лицензий — `music/music_ledger.json` (записи L001: адрес, ISRC, sha256, лицензия проверена 2026-11-17).

| гл. | название главы | трек | почему |
|---|---|---|---|
| 0 | Hook | Covert Affair | шпионское напряжение; граница разделов — на кадр названия |
| 1 | Twelve Days | Crypto | тёмный ровный фон под хронику 12 дней |
| 2 | The Bets Only He Would Sign | Dreamer | тёплое фортепиано под историю основателя (1993, Denny's, Sega, CUDA) |
| 3 | Built Around One Man | Stay the Course | холодный фон без мелодии, отсчёт секунд |
| 4 | The Accountant Takes the Wheel | Bass Walker | один контрабас, меньше всех мешает речи |
| 5 | Tuesday Happened | Chase Pulse | низкий пульс под обвал и чип Google |
| 6 | Who Can Replace a Founder? | Deadly Roulette | лаунж-джаз: Apple, HP, Intel, афиша претендентов |
| 7 | The Man Who Wants Him Back | Acid Trumpet | приглушённая нуар-труба: Трамп, пост, совет |
| 8 | Finale | I Knew a Guy | тема канала (как в L001 и L002), финальный аккорд — на последний план |

## Лицензия и строка автора

Все 9 треков — Kevin MacLeod (incompetech.com), **CC BY 4.0**: коммерция и монетизация можно, резать можно, обязательна строка
автора в описании ролика. Перед публикацией блок стоит заново сгенерировать на https://incompetech.com/music/royalty-free/licenses/
и сверить.

### Блок в описание ролика

```
Music (edited to fit the video):

"Covert Affair" Kevin MacLeod (incompetech.com)
Licensed under Creative Commons: By Attribution 4.0
http://creativecommons.org/licenses/by/4.0/

"Crypto" Kevin MacLeod (incompetech.com)
Licensed under Creative Commons: By Attribution 4.0
http://creativecommons.org/licenses/by/4.0/

"Dreamer" Kevin MacLeod (incompetech.com)
Licensed under Creative Commons: By Attribution 4.0
http://creativecommons.org/licenses/by/4.0/

"Stay the Course" Kevin MacLeod (incompetech.com)
Licensed under Creative Commons: By Attribution 4.0
http://creativecommons.org/licenses/by/4.0/

"Bass Walker" Kevin MacLeod (incompetech.com)
Licensed under Creative Commons: By Attribution 4.0
http://creativecommons.org/licenses/by/4.0/

"Chase Pulse" Kevin MacLeod (incompetech.com)
Licensed under Creative Commons: By Attribution 4.0
http://creativecommons.org/licenses/by/4.0/

"Deadly Roulette" Kevin MacLeod (incompetech.com)
Licensed under Creative Commons: By Attribution 4.0
http://creativecommons.org/licenses/by/4.0/

"Acid Trumpet" Kevin MacLeod (incompetech.com)
Licensed under Creative Commons: By Attribution 4.0
http://creativecommons.org/licenses/by/4.0/

"I Knew a Guy" Kevin MacLeod (incompetech.com)
Licensed under Creative Commons: By Attribution 4.0
http://creativecommons.org/licenses/by/4.0/
```

## Sources

- `production/L001/sound/music/MUSIC.md` — замеры и вердикты по 29 кандидатам
- `production/L001/sound/music/music_ledger.json` — адреса, ISRC, sha256, дата проверки лицензии
