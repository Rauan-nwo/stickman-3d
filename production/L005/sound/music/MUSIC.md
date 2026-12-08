# L005 — музыка: треки, лицензии, раскладка

Музыка по этапам повествования и по блокам — карта `MOOD_MAP.md`, данные `music_v2_spec.json` (собирает `build_spec.py`), сборка `../tools/music_v2.py`
→ `../out/master.wav`. 23 треков Kevin MacLeod (incompetech.com), все **CC BY 4.0**: коммерция и монетизация на YouTube разрешены,
резать и сводить можно, обязательна строка автора в описании ролика (блок ниже). Реестр — `music_ledger.json` (адрес файла, ISRC, sha256,
дата проверки лицензии). Файлы — `candidates/` (в git не кладём: `*.mp3` в .gitignore), анализ (темп, доли, громкость, полоса речи) — `analysis/`.
Новых треков нет: все из реестра L001–L004 (`music_ledger.json`, копия L004; файлы `candidates/` скопированы из L004).
**Рауан на слух не проверял.**

| трек | кусков | ударов | BPM | тональность | полоса речи 1–4 кГц | новый |
|---|---|---|---|---|---|---|
| Rising Tide | 2 | 0 | 107.7 | A minor | 7.0 % |  |
| Long Note Three | 2 | 0 | 129.2 | C major | 0.3 % |  |
| Limit 70 | 1 | 0 | 103.4 | Eb minor | 3.0 % |  |
| Dreamy Flashback | 1 | 0 | 112.3 | B major | 0.4 % |  |
| Galactic Rap | 1 | 0 | 117.5 | G minor | 3.3 % |  |
| Floating Cities | 1 | 0 | 117.5 | C minor | 7.2 % |  |
| Clean Soul | 1 | 0 | 80.7 | G major | 0.0 % |  |
| Intuit | 1 | 0 | 99.4 | Eb minor | 3.1 % |  |
| Night Cave | 1 | 0 | 103.4 | Eb minor | 0.8 % |  |
| Unwritten Return | 1 | 0 | 80.7 | C minor | 1.5 % |  |
| Babylon | 1 | 0 | 103.4 | D major | 0.3 % |  |
| Beauty Flow | 1 | 0 | 107.7 | E minor | 0.5 % |  |
| Crypto | 1 | 0 | 80.7 | Ab major | 0.7 % |  |
| Secrets Of The Schoolyard | 1 | 0 | 99.4 | D minor | 6.3 % |  |
| Stay the Course | 1 | 0 | 60.1 | C major | 0.3 % |  |
| Chase Pulse | 1 | 0 | 143.6 | C minor | 0.2 % |  |
| Jerry Five | 1 | 0 | 89.1 | G minor | 5.1 % |  |
| Covert Affair | 1 | 0 | 68.0 | A minor | 0.5 % |  |
| Night Docks Sax | 1 | 0 | 99.4 | C minor | 3.7 % |  |
| Dreamer | 1 | 0 | 99.4 | G minor | 4.5 % |  |
| Destiny Day | 1 | 0 | 117.5 | E major | 0.8 % |  |
| I Knew a Guy | 1 | 0 | 76.0 | D minor | 0.7 % |  |
| Danse Macabre - Big Hit 1 | 0 | 2 | 184.6 | D major | 20.5 % |  |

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

"Limit 70" Kevin MacLeod (incompetech.com)
Licensed under Creative Commons: By Attribution 4.0
http://creativecommons.org/licenses/by/4.0/

"Dreamy Flashback" Kevin MacLeod (incompetech.com)
Licensed under Creative Commons: By Attribution 4.0
http://creativecommons.org/licenses/by/4.0/

"Galactic Rap" Kevin MacLeod (incompetech.com)
Licensed under Creative Commons: By Attribution 4.0
http://creativecommons.org/licenses/by/4.0/

"Floating Cities" Kevin MacLeod (incompetech.com)
Licensed under Creative Commons: By Attribution 4.0
http://creativecommons.org/licenses/by/4.0/

"Clean Soul" Kevin MacLeod (incompetech.com)
Licensed under Creative Commons: By Attribution 4.0
http://creativecommons.org/licenses/by/4.0/

"Intuit" Kevin MacLeod (incompetech.com)
Licensed under Creative Commons: By Attribution 4.0
http://creativecommons.org/licenses/by/4.0/

"Night Cave" Kevin MacLeod (incompetech.com)
Licensed under Creative Commons: By Attribution 4.0
http://creativecommons.org/licenses/by/4.0/

"Unwritten Return" Kevin MacLeod (incompetech.com)
Licensed under Creative Commons: By Attribution 4.0
http://creativecommons.org/licenses/by/4.0/

"Babylon" Kevin MacLeod (incompetech.com)
Licensed under Creative Commons: By Attribution 4.0
http://creativecommons.org/licenses/by/4.0/

"Beauty Flow" Kevin MacLeod (incompetech.com)
Licensed under Creative Commons: By Attribution 4.0
http://creativecommons.org/licenses/by/4.0/

"Crypto" Kevin MacLeod (incompetech.com)
Licensed under Creative Commons: By Attribution 4.0
http://creativecommons.org/licenses/by/4.0/

"Secrets of the Schoolyard" Kevin MacLeod (incompetech.com)
Licensed under Creative Commons: By Attribution 4.0
http://creativecommons.org/licenses/by/4.0/

"Stay the Course" Kevin MacLeod (incompetech.com)
Licensed under Creative Commons: By Attribution 4.0
http://creativecommons.org/licenses/by/4.0/

"Chase Pulse" Kevin MacLeod (incompetech.com)
Licensed under Creative Commons: By Attribution 4.0
http://creativecommons.org/licenses/by/4.0/

"Jerry Five" Kevin MacLeod (incompetech.com)
Licensed under Creative Commons: By Attribution 4.0
http://creativecommons.org/licenses/by/4.0/

"Covert Affair" Kevin MacLeod (incompetech.com)
Licensed under Creative Commons: By Attribution 4.0
http://creativecommons.org/licenses/by/4.0/

"Night on the Docks - Sax" Kevin MacLeod (incompetech.com)
Licensed under Creative Commons: By Attribution 4.0
http://creativecommons.org/licenses/by/4.0/

"Dreamer" Kevin MacLeod (incompetech.com)
Licensed under Creative Commons: By Attribution 4.0
http://creativecommons.org/licenses/by/4.0/

"Destiny Day" Kevin MacLeod (incompetech.com)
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

- `production/L005/sound/music/music_ledger.json` (копия L004) — адреса, ISRC, sha256, дата проверки лицензии
- `production/L004/sound/music/MUSIC.md` — треки L004 и их замеры
