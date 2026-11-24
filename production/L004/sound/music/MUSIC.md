# L004 — музыка: треки, лицензии, раскладка

Музыка по этапам повествования и по блокам — карта `MOOD_MAP.md`, данные `music_v2_spec.json` (собирает `build_spec.py`), сборка `../tools/music_v2.py`
→ `../out/master.wav`. 28 треков Kevin MacLeod (incompetech.com), все **CC BY 4.0**: коммерция и монетизация на YouTube разрешены,
резать и сводить можно, обязательна строка автора в описании ролика (блок ниже). Реестр — `music_ledger.json` (адрес файла, ISRC, sha256,
дата проверки лицензии). Файлы — `candidates/` (в git не кладём: `*.mp3` в .gitignore), анализ (темп, доли, громкость, полоса речи) — `analysis/`.
Новые для L004 (скачаны 2026-11-24, `../tools/music_fetch.py`): Rising Tide, Hackbeat, Phantom from Space, Digital Lemonade, Pixel Peeker Polka - slower, Inspired, Cut and Run, Loping Sting, Danse Macabre - Big Hit 1, Mystery Sting, Danse Macabre - Big Hit 2; остальные — из L001–L003.
Скачаны, но не вошли: Blip Stream (14 % энергии в полосе речи 1–4 кГц), Volatile Reaction (агрессивная медь 7/4 — спорит с голосом),
Der Kleber Sting, Discovery Hit. **Рауан на слух не проверял.**

| трек | фонов | стингов | BPM | тональность | полоса речи 1–4 кГц | новый |
|---|---|---|---|---|---|---|
| Rising Tide | 3 | 0 | 107.7 | A minor | 7.0 % | да |
| Stay the Course | 6 | 0 | 60.1 | C major | 0.3 % |  |
| Hackbeat | 4 | 0 | 80.7 | G major | 0.5 % | да |
| Phantom from Space | 2 | 0 | 107.7 | Eb major | 1.1 % | да |
| Digital Lemonade | 2 | 0 | 123.0 | C major | 7.9 % | да |
| Pixel Peeker Polka - slower | 1 | 0 | 129.2 | G major | 6.8 % | да |
| Cipher | 2 | 0 | 152.0 | E major | 2.2 % |  |
| Spy Glass | 2 | 0 | 112.3 | G major | 3.0 % |  |
| Funkorama | 1 | 0 | 99.4 | D minor | 1.8 % |  |
| Crypto | 4 | 0 | 80.7 | Ab major | 0.7 % |  |
| Investigations | 2 | 0 | 95.7 | C major | 2.1 % |  |
| Bass Walker | 2 | 0 | 112.3 | E major | 0.1 % |  |
| Covert Affair | 3 | 0 | 68.0 | A minor | 0.5 % |  |
| Sneaky Snitch | 3 | 10 | 86.1 | D major | 1.0 % |  |
| Thinking Music | 1 | 0 | 123.0 | A minor | 0.4 % |  |
| Sneaky Adventure | 3 | 0 | 107.7 | A major | 0.2 % |  |
| Mesmerizing Galaxy | 1 | 0 | 123.0 | C minor | 4.1 % |  |
| Chase Pulse | 4 | 0 | 143.6 | C minor | 0.2 % |  |
| Deadly Roulette | 1 | 0 | 103.4 | A minor | 1.9 % |  |
| Acid Trumpet | 2 | 0 | 89.1 | A minor | 0.6 % |  |
| Inspired | 1 | 0 | 117.5 | C major | 0.6 % | да |
| Cut and Run | 1 | 0 | 107.7 | G minor | 1.4 % | да |
| Dreamer | 1 | 0 | 99.4 | G minor | 4.5 % |  |
| I Knew a Guy | 1 | 0 | 76.0 | D minor | 0.7 % |  |
| Loping Sting | 0 | 8 | 123.0 | C major | 4.1 % | да |
| Danse Macabre - Big Hit 1 | 0 | 3 | 184.6 | D major | 20.5 % | да |
| Mystery Sting | 0 | 12 | 61.5 | F major | 9.5 % | да |
| Danse Macabre - Big Hit 2 | 0 | 2 | 184.6 | G major | 19.3 % | да |

## Блок в описание ролика

Перед публикацией сверить на https://incompetech.com/music/royalty-free/licenses/.

```
Music (edited to fit the video):

"Rising Tide" Kevin MacLeod (incompetech.com)
Licensed under Creative Commons: By Attribution 4.0
http://creativecommons.org/licenses/by/4.0/

"Stay the Course" Kevin MacLeod (incompetech.com)
Licensed under Creative Commons: By Attribution 4.0
http://creativecommons.org/licenses/by/4.0/

"Hackbeat" Kevin MacLeod (incompetech.com)
Licensed under Creative Commons: By Attribution 4.0
http://creativecommons.org/licenses/by/4.0/

"Phantom from Space" Kevin MacLeod (incompetech.com)
Licensed under Creative Commons: By Attribution 4.0
http://creativecommons.org/licenses/by/4.0/

"Digital Lemonade" Kevin MacLeod (incompetech.com)
Licensed under Creative Commons: By Attribution 4.0
http://creativecommons.org/licenses/by/4.0/

"Pixel Peeker Polka - slower" Kevin MacLeod (incompetech.com)
Licensed under Creative Commons: By Attribution 4.0
http://creativecommons.org/licenses/by/4.0/

"Cipher" Kevin MacLeod (incompetech.com)
Licensed under Creative Commons: By Attribution 4.0
http://creativecommons.org/licenses/by/4.0/

"Spy Glass" Kevin MacLeod (incompetech.com)
Licensed under Creative Commons: By Attribution 4.0
http://creativecommons.org/licenses/by/4.0/

"Funkorama" Kevin MacLeod (incompetech.com)
Licensed under Creative Commons: By Attribution 4.0
http://creativecommons.org/licenses/by/4.0/

"Crypto" Kevin MacLeod (incompetech.com)
Licensed under Creative Commons: By Attribution 4.0
http://creativecommons.org/licenses/by/4.0/

"Investigations" Kevin MacLeod (incompetech.com)
Licensed under Creative Commons: By Attribution 4.0
http://creativecommons.org/licenses/by/4.0/

"Bass Walker" Kevin MacLeod (incompetech.com)
Licensed under Creative Commons: By Attribution 4.0
http://creativecommons.org/licenses/by/4.0/

"Covert Affair" Kevin MacLeod (incompetech.com)
Licensed under Creative Commons: By Attribution 4.0
http://creativecommons.org/licenses/by/4.0/

"Sneaky Snitch" Kevin MacLeod (incompetech.com)
Licensed under Creative Commons: By Attribution 4.0
http://creativecommons.org/licenses/by/4.0/

"Thinking Music" Kevin MacLeod (incompetech.com)
Licensed under Creative Commons: By Attribution 4.0
http://creativecommons.org/licenses/by/4.0/

"Sneaky Adventure" Kevin MacLeod (incompetech.com)
Licensed under Creative Commons: By Attribution 4.0
http://creativecommons.org/licenses/by/4.0/

"Mesmerizing Galaxy" Kevin MacLeod (incompetech.com)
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

"Inspired" Kevin MacLeod (incompetech.com)
Licensed under Creative Commons: By Attribution 4.0
http://creativecommons.org/licenses/by/4.0/

"Cut and Run" Kevin MacLeod (incompetech.com)
Licensed under Creative Commons: By Attribution 4.0
http://creativecommons.org/licenses/by/4.0/

"Dreamer" Kevin MacLeod (incompetech.com)
Licensed under Creative Commons: By Attribution 4.0
http://creativecommons.org/licenses/by/4.0/

"I Knew a Guy" Kevin MacLeod (incompetech.com)
Licensed under Creative Commons: By Attribution 4.0
http://creativecommons.org/licenses/by/4.0/

"Loping Sting" Kevin MacLeod (incompetech.com)
Licensed under Creative Commons: By Attribution 4.0
http://creativecommons.org/licenses/by/4.0/

"Danse Macabre - Big Hit 1" Kevin MacLeod (incompetech.com)
Licensed under Creative Commons: By Attribution 4.0
http://creativecommons.org/licenses/by/4.0/

"Mystery Sting" Kevin MacLeod (incompetech.com)
Licensed under Creative Commons: By Attribution 4.0
http://creativecommons.org/licenses/by/4.0/

"Danse Macabre - Big Hit 2" Kevin MacLeod (incompetech.com)
Licensed under Creative Commons: By Attribution 4.0
http://creativecommons.org/licenses/by/4.0/
```

## Sources

- `production/L004/sound/music/music_ledger.json` — адреса, ISRC, sha256, дата проверки лицензии
- `production/L003/sound/music/MUSIC.md`, `production/L001/sound/music/MUSIC.md` — треки прошлых роликов и их замеры
