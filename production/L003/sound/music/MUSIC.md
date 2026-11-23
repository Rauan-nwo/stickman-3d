# L003 — музыка: треки, лицензии, раскладка

## v2 (2026-11-23): по этапам повествования — ДЕЙСТВУЮЩАЯ

Музыка сменяется по настроению сцены (интрига, расследование, изложение, вау-факты, гэги, напряжение, финал), а не по главам:
карта — `MOOD_MAP.md`, данные — `music_v2_spec.json`, сборка — `../tools/music_v2.py` → `../out/master_v2.wav`.
17 треков Kevin MacLeod (incompetech.com), CC BY 4.0: 9 из v1, 7 новых скачаны 2026-11-23 (Sneaky Snitch, Thinking Music, Cipher,
Mesmerizing Galaxy, Investigations, Funkorama, Sneaky Adventure), 1 взят из L001 (Spy Glass); реестр — `music_ledger.json`.
Скачаны, но не вошли: Hidden Agenda, Fluffing a Duck, Bumbly March, Local Forecast - Elevator (81 % энергии в полосе речи),
Night on the Docks - Sax, Interloper. **Рауан на слух не проверял.**

### Блок в описание ролика (v2)

```
Music (edited to fit the video):

"Covert Affair" Kevin MacLeod (incompetech.com)
Licensed under Creative Commons: By Attribution 4.0
http://creativecommons.org/licenses/by/4.0/

"Chase Pulse" Kevin MacLeod (incompetech.com)
Licensed under Creative Commons: By Attribution 4.0
http://creativecommons.org/licenses/by/4.0/

"Sneaky Snitch" Kevin MacLeod (incompetech.com)
Licensed under Creative Commons: By Attribution 4.0
http://creativecommons.org/licenses/by/4.0/

"Spy Glass" Kevin MacLeod (incompetech.com)
Licensed under Creative Commons: By Attribution 4.0
http://creativecommons.org/licenses/by/4.0/

"Crypto" Kevin MacLeod (incompetech.com)
Licensed under Creative Commons: By Attribution 4.0
http://creativecommons.org/licenses/by/4.0/

"Stay the Course" Kevin MacLeod (incompetech.com)
Licensed under Creative Commons: By Attribution 4.0
http://creativecommons.org/licenses/by/4.0/

"Dreamer" Kevin MacLeod (incompetech.com)
Licensed under Creative Commons: By Attribution 4.0
http://creativecommons.org/licenses/by/4.0/

"Thinking Music" Kevin MacLeod (incompetech.com)
Licensed under Creative Commons: By Attribution 4.0
http://creativecommons.org/licenses/by/4.0/

"Cipher" Kevin MacLeod (incompetech.com)
Licensed under Creative Commons: By Attribution 4.0
http://creativecommons.org/licenses/by/4.0/

"Mesmerizing Galaxy" Kevin MacLeod (incompetech.com)
Licensed under Creative Commons: By Attribution 4.0
http://creativecommons.org/licenses/by/4.0/

"Bass Walker" Kevin MacLeod (incompetech.com)
Licensed under Creative Commons: By Attribution 4.0
http://creativecommons.org/licenses/by/4.0/

"Investigations" Kevin MacLeod (incompetech.com)
Licensed under Creative Commons: By Attribution 4.0
http://creativecommons.org/licenses/by/4.0/

"Funkorama" Kevin MacLeod (incompetech.com)
Licensed under Creative Commons: By Attribution 4.0
http://creativecommons.org/licenses/by/4.0/

"Deadly Roulette" Kevin MacLeod (incompetech.com)
Licensed under Creative Commons: By Attribution 4.0
http://creativecommons.org/licenses/by/4.0/

"Sneaky Adventure" Kevin MacLeod (incompetech.com)
Licensed under Creative Commons: By Attribution 4.0
http://creativecommons.org/licenses/by/4.0/

"Acid Trumpet" Kevin MacLeod (incompetech.com)
Licensed under Creative Commons: By Attribution 4.0
http://creativecommons.org/licenses/by/4.0/

"I Knew a Guy" Kevin MacLeod (incompetech.com)
Licensed under Creative Commons: By Attribution 4.0
http://creativecommons.org/licenses/by/4.0/
```

Перед публикацией блок стоит сверить на https://incompetech.com/music/royalty-free/licenses/.

---

## v1 (по главам) — заменён v2, оставлен для истории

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
