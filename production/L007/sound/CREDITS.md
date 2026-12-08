# L007 — звук пилота: источники и лицензии

Все лицензии проверены по первоисточнику: файл LICENSE репозитория или страница звука на Freesound.

## Музыка: своя тема, инструменты VSCO 2 Community Edition (CC0)

Тема и аранжировки наши (`live.py`), сэмплер тоже свой. Сэмплы из **VSCO 2 CE** (Versilian Studios):
- репозиторий https://github.com/sgossner/VSCO-2-CE;
- LICENSE: «CC0 1.0 Universal», GitHub API: `cc0-1.0`, проверено 2026-12-01;
- скачано частично в `C:/dev/tools/samples/vsco2ce/` (вне репо).

| роль | набор VSCO | примечание |
|---|---|---|
| Гулд, фортепиано | Keys/Upright Piano (3 слоя силы) | Info.txt: «sampled by Simon Dalzell of Ivy Audio… right to redistribute granted by Versilian Studios»; авторы просят указать обоих |
| Фиск, «корнет» | Brass/Trumpet/straightM-sus | труба с сурдиной straight; корнета в VSCO нет |
| туба | Brass/Tuba/sus | |
| орган | Keys/Organ/Loud (мануал + педаль) | тоже Simon Dalzell / Ivy Audio, та же оговорка |
| струнные, тень | Strings/Violin, Viola, Cello Section (susvib, trem) | |
| контрабас | Strings/Solo Contrabass (SusNV, Pizz) | |
| литавры, малый, большой барабан | Percussion/Timpani, Snare2, BDrumNewhit | бит варианта A — тот же концертный большой барабан, близко и сухо |

Высоты сэмплов откалиброваны замером f0 (`vsco_index.py` → `out/vsco_index.json`). Пианино и орган разложены по их
MappingChart или нумерации; f0 сверен.
**Salamander** не использован: на машине его нет. Для салонного звука взято пианино-upright из VSCO.
**GeneralUser GS** в этой версии пилота больше не звучит.

## Записи (Freesound, все CC0)

Новые, скачаны 2026-12-01 в `C:/dev/tools/samples/freesound/l007/` (HQ-превью mp3). Лицензия «Creative Commons 0» проверена на странице каждого звука:

| файл | автор | страница | в пилоте |
|---|---|---|---|
| relay_bassmosphere_384698.mp3 | bassmosphere | https://freesound.org/people/bassmosphere/sounds/384698 | щелчок реле (электромагнитный якорь, как у телеграфного клопфера): «вниз»; «вверх» — тот же щелчок, ×1.15, ВЧ-фильтр, −9 дБ |
| clock_Martineerok_164080.mp3 | Martineerok | https://freesound.org/people/Martineerok/sounds/164080 | 10 тиков маятниковых часов в пул |
| clock_Duasun_323626.mp3 | Duasun | https://freesound.org/people/Duasun/sounds/323626 | 6 тиков в пул |

Скачаны, проверены (CC0), но **не использованы**:
- `sounder_wcfl10_112773.mp3`, https://freesound.org/people/wcfl10/sounds/112773, «telegraph keyer (sounder)». Это эфирная запись, пересжатая до клиппинга: частый «зуммер» и шум, отдельных щелчков нет.
- `buzzer_scruss_687948.mp3`: практический зуммер R-68 1940-х, тональный.
- `clock_keweldog_223130.mp3`, `clock_Tom_Kaszuba_657255.mp3`.

Записи из библиотеки L001–L003 (`production/L003/sound/lib/rec/`; лицензия CC0 подтверждена на странице при скачивании, `production/L003/sound/LICENSES.md`):

| файл | автор | страница | в пилоте |
|---|---|---|---|
| amb_exchange_01 | kyles | https://freesound.org/people/kyles/sounds/453905 | гул Gold Room |
| amb_exchange_02 | hz37 | https://freesound.org/people/hz37/sounds/393689 | гул зала |
| crowd_cheer_01 | misjoc | https://freesound.org/people/misjoc/sounds/400586 | рёв толпы |
| crowd_react_02 | jayfrosting | https://freesound.org/people/jayfrosting/sounds/333402 | вздох на обвале |
| bell_strike_02 | kgeshev | https://freesound.org/people/kgeshev/sounds/378799 | биржевой колокол |
| amb_hall_01 | klankbeeld | https://freesound.org/people/klankbeeld/sounds/171462 | пустой зал после краха |
| type_key_01 | zrrion | https://freesound.org/people/zrrion_the_insect/sounds/586852 | щелчки табло (только обвал) |

## Синтез (наш код, `mix.py`)

Тон Шепарда (только A), шипение газовых рожков (розовый шум 2–6 кГц; под стопами — RMS −55 dBFS), расписание морзе (American Morse).

## Текст для описания ролика

```
Music: original score by the channel, performed with VSCO 2 Community Edition (Versilian Studios, CC0);
upright piano and organ samples by Simon Dalzell / Ivy Audio. Sound effects: Freesound contributors (CC0).
```
