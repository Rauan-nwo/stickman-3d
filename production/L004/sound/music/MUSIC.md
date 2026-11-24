# L004 — музыка: треки, лицензии, раскладка

Музыка по этапам повествования и по блокам — карта `MOOD_MAP.md`, данные `music_v2_spec.json` (собирает `build_spec.py`), сборка `../tools/music_v2.py`
→ `../out/master.wav`. 21 треков Kevin MacLeod (incompetech.com), все **CC BY 4.0**: коммерция и монетизация на YouTube разрешены,
резать и сводить можно, обязательна строка автора в описании ролика (блок ниже). Реестр — `music_ledger.json` (адрес файла, ISRC, sha256,
дата проверки лицензии). Файлы — `candidates/` (в git не кладём: `*.mp3` в .gitignore), анализ (темп, доли, громкость, полоса речи) — `analysis/`.
Новые для L004 (скачаны 2026-11-24, `../tools/music_fetch.py`): Rising Tide, Long Note Three, Galactic Rap, Limit 70, Ossuary 7 Resolve, Secrets Of The Schoolyard, Floating Cities, Unwritten Return, Intuit, Babylon, Inspired, Night Cave, Cut and Run, Cherry Blossom, Danse Macabre - Big Hit 1; остальные — из L001–L003.
Скачаны, но не вошли (после перехода на подачу Топлеса — без комедийной музыки и нуара): Airship Serenity, Beauty Flow, Blip Stream, Clean Soul, Danse Macabre - Big Hit 2, Der Kleber Sting, Destiny Day, Digital Lemonade, Discovery Hit, Dreamy Flashback, Earth Prelude, Equatorial Complex, Ethernight Club, Hackbeat, Half Mystery, Jerry Five, Loping Sting, Mystery Sting, Northern Glade, Numinous Shine, Odyssey, Phantom from Space, Pixel Peeker Polka - slower, Sincerely, Soaring, Volatile Reaction.
**Рауан на слух не проверял.**

| трек | кусков | ударов | BPM | тональность | полоса речи 1–4 кГц | новый |
|---|---|---|---|---|---|---|
| Rising Tide | 1 | 0 | 107.7 | A minor | 7.0 % | да |
| Long Note Three | 3 | 0 | 129.2 | C major | 0.3 % | да |
| Galactic Rap | 1 | 0 | 117.5 | G minor | 3.3 % | да |
| Limit 70 | 1 | 0 | 103.4 | Eb minor | 3.0 % | да |
| Ossuary 7 Resolve | 1 | 0 | 89.1 | Bb major | 3.0 % | да |
| Secrets Of The Schoolyard | 1 | 0 | 99.4 | D minor | 6.3 % | да |
| Floating Cities | 1 | 0 | 117.5 | C minor | 7.2 % | да |
| Unwritten Return | 1 | 0 | 80.7 | C minor | 1.5 % | да |
| Mesmerizing Galaxy | 1 | 0 | 123.0 | C minor | 4.1 % |  |
| Intuit | 1 | 0 | 99.4 | Eb minor | 3.1 % | да |
| Babylon | 1 | 0 | 103.4 | D major | 0.3 % | да |
| Inspired | 1 | 0 | 117.5 | C major | 0.6 % | да |
| Chase Pulse | 1 | 0 | 143.6 | C minor | 0.2 % |  |
| Crypto | 1 | 0 | 80.7 | Ab major | 0.7 % |  |
| Night Cave | 1 | 0 | 103.4 | Eb minor | 0.8 % | да |
| Thinking Music | 1 | 0 | 123.0 | A minor | 0.4 % |  |
| Cut and Run | 1 | 0 | 107.7 | G minor | 1.4 % | да |
| Stay the Course | 1 | 0 | 60.1 | C major | 0.3 % |  |
| Cherry Blossom | 1 | 0 | 99.4 | A major | 1.0 % | да |
| I Knew a Guy | 1 | 0 | 76.0 | D minor | 0.7 % |  |
| Danse Macabre - Big Hit 1 | 0 | 3 | 184.6 | D major | 20.5 % | да |

## Блок в описание ролика

Перед публикацией сверить на https://incompetech.com/music/royalty-free/licenses/.

```
Music (edited to fit the video):

"Rising Tide" Kevin MacLeod (incompetech.com)
Licensed under Creative Commons: By Attribution 4.0
http://creativecommons.org/licenses/by/4.0/

"Long Note Three" Kevin MacLeod (incompetech.com)
Licensed under Creative Commons: By Attribution 4.0
http://creativecommons.org/licenses/by/4.0/

"Galactic Rap" Kevin MacLeod (incompetech.com)
Licensed under Creative Commons: By Attribution 4.0
http://creativecommons.org/licenses/by/4.0/

"Limit 70" Kevin MacLeod (incompetech.com)
Licensed under Creative Commons: By Attribution 4.0
http://creativecommons.org/licenses/by/4.0/

"Ossuary 7 - Resolve" Kevin MacLeod (incompetech.com)
Licensed under Creative Commons: By Attribution 4.0
http://creativecommons.org/licenses/by/4.0/

"Secrets of the Schoolyard" Kevin MacLeod (incompetech.com)
Licensed under Creative Commons: By Attribution 4.0
http://creativecommons.org/licenses/by/4.0/

"Floating Cities" Kevin MacLeod (incompetech.com)
Licensed under Creative Commons: By Attribution 4.0
http://creativecommons.org/licenses/by/4.0/

"Unwritten Return" Kevin MacLeod (incompetech.com)
Licensed under Creative Commons: By Attribution 4.0
http://creativecommons.org/licenses/by/4.0/

"Mesmerizing Galaxy" Kevin MacLeod (incompetech.com)
Licensed under Creative Commons: By Attribution 4.0
http://creativecommons.org/licenses/by/4.0/

"Intuit" Kevin MacLeod (incompetech.com)
Licensed under Creative Commons: By Attribution 4.0
http://creativecommons.org/licenses/by/4.0/

"Babylon" Kevin MacLeod (incompetech.com)
Licensed under Creative Commons: By Attribution 4.0
http://creativecommons.org/licenses/by/4.0/

"Inspired" Kevin MacLeod (incompetech.com)
Licensed under Creative Commons: By Attribution 4.0
http://creativecommons.org/licenses/by/4.0/

"Chase Pulse" Kevin MacLeod (incompetech.com)
Licensed under Creative Commons: By Attribution 4.0
http://creativecommons.org/licenses/by/4.0/

"Crypto" Kevin MacLeod (incompetech.com)
Licensed under Creative Commons: By Attribution 4.0
http://creativecommons.org/licenses/by/4.0/

"Night Cave" Kevin MacLeod (incompetech.com)
Licensed under Creative Commons: By Attribution 4.0
http://creativecommons.org/licenses/by/4.0/

"Thinking Music" Kevin MacLeod (incompetech.com)
Licensed under Creative Commons: By Attribution 4.0
http://creativecommons.org/licenses/by/4.0/

"Cut and Run" Kevin MacLeod (incompetech.com)
Licensed under Creative Commons: By Attribution 4.0
http://creativecommons.org/licenses/by/4.0/

"Stay the Course" Kevin MacLeod (incompetech.com)
Licensed under Creative Commons: By Attribution 4.0
http://creativecommons.org/licenses/by/4.0/

"Cherry Blossom" Kevin MacLeod (incompetech.com)
Licensed under Creative Commons: By Attribution 4.0
http://creativecommons.org/licenses/by/4.0/

"I Knew a Guy" Kevin MacLeod (incompetech.com)
Licensed under Creative Commons: By Attribution 4.0
http://creativecommons.org/licenses/by/4.0/

"Danse Macabre - Big Hit 1" Kevin MacLeod (incompetech.com)
Licensed under Creative Commons: By Attribution 4.0
http://creativecommons.org/licenses/by/4.0/
```

## Sources

- `production/L004/sound/music/music_ledger.json` — адреса, ISRC, sha256, дата проверки лицензии
- `production/L003/sound/music/MUSIC.md`, `production/L001/sound/music/MUSIC.md` — треки прошлых роликов и их замеры
