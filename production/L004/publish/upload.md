# L004 — данные загрузки на YouTube (2026-11-25)

Файл ролика: `production/L004/film/out/full_sound_subs.mp4` (11:03, 1920×1080, −14 LUFS, звук v4) — **субтитры уже вшиты**,
поэтому `subs/L004_en.srt` не грузить (иначе будет двойной текст). Версии без вшитых субтитров со звуком v4 нет.
Описание для копирования: `publish/description_en.txt` (3 171 знак; v2 — под широкую аудиторию: блок «In this video» с ключами разных ниш). Обложки: `publish/gpt/*_yt.jpg`.
Факты — `raw/research/2026-11-24-l004-intel-research.md`. Конкурент: Logically Answered «Intel's $100 Billion Bet Goes Horribly Wrong».

## Название (оценка vidIQ score_title, long)
1. **Intel Had Its Worst Day Since 1974. Here's How It Got There** (59) — **98**, рекомендую: свежий крючок + обещание
   истории; ключ «intel stock crash» (~9,5 тыс. поисков/мес) по смыслу. Пара — обложка A «INTEL SAID NO» (название = что
   случилось, обложка = почему; не повторяют друг друга).
2. **Intel Said No to Everything. Now It's Paying for It** (51) — **94**; пара — обложка B «−$140 BILLION».
3. **How Intel Missed the iPhone, Nvidia and AI** (42) — **87**; ближе к поиску по именам; пара — обложка C.

## Описание
`publish/description_en.txt`. Черновик vidIQ не взят как есть — в нём ошибки:
- «shares trading well below four hundred dollars» — неверно: акция ~$51–60. $400 в ролике — это во что превратились
  $1000, вложенные на июньском пике.
- нет глав, дисклеймера, источников и строки автора музыки (CC BY 4.0 требует).
Главы по `animatic/timing.json`, первая — 0:00, все длиннее 10 с.

## Теги (427 знаков, под несколько ниш: Intel/акции, Apple/Джобс, Nvidia/ИИ, история техники, бизнес-ошибки)
```
intel, intel stock, intel stock crash, how intel missed everything, intel iphone, steve jobs, apple, iphone history, nvidia, nvidia stock, openai, chatgpt, ai boom, artificial intelligence, tsmc, semiconductors, chip war, tech history, silicon valley, business story, business mistakes, biggest business failures, company documentary, investing, stock market, tech stocks, pat gelsinger, lip-bu tan, donald trump, business news
```

## Категория и настройки
| поле | значение | почему |
|---|---|---|
| Категория | **Education** | как L001–L003 |
| Язык ролика | English | субтитры вшиты |
| Для детей | Нет | |
| Изменённый или синтетический контент | **Нет** | явная анимация; голосов-двойников нет (цитаты Трампа и Маска читает рассказчик) |
| Платное продвижение | Нет | |
| Лицензия | Стандартная лицензия YouTube | музыка CC BY 4.0 (атрибуция в описании), звуки CC0 / PD |
| Главы | из таймкодов описания | |
| Тест и сравнение | обложки A, B, C | |

## Закреплённый комментарий
```
Intel said no to the iPhone, Nvidia and OpenAI. Is this the comeback, or the biggest "no, thanks" in tech history?
```

## Замечание к ролику
Фраза «By late November, it's worth less than four hundred» верна на 20.11 ($51,28 → $364 из $1000), но после +16% 23.11
($59,66) это ≈ $423. Если акция не опустится ниже ~$56, строка неточна; поправить можно только переозвучкой.

## Sources
- `raw/research/2026-11-24-l004-intel-research.md`
- `production/L004/sound/music/MUSIC.md`, `production/L004/sound/LICENSES.md`
