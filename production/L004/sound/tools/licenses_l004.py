#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
licenses_l004.py — LICENSES.md для L004 (библиотека записей — production/L003/sound/lib, палитра — копия L003 + класс cash.register): каждая запись, которая может прозвучать (palette_rec.json: классы эффектов и подложек),
со строкой лицензии из реестра L001 (production/L001/sound/LICENSES.md) или новых записей L002 (LICENSES_new.md).

  python -X utf8 sound/tools/licenses_l004.py      (из production/L004)
Нет строки лицензии у файла палитры — ошибка (такой файл в ролик идти не может).
"""
import json, re, sys
from pathlib import Path

HERE = Path(__file__).resolve().parents[1]; L = HERE.parent
pal = json.load(open(HERE / 'palette_rec.json', encoding='utf-8'))
use = {}
for cls, lst in pal.items():
    for p in lst: use.setdefault(Path(p['path']).stem, set()).add(cls)
rows = {}
for src, f in (('L001', L.parent / 'L001/sound/LICENSES.md'), ('L002', L.parent / 'L003/sound/LICENSES_new.md'), ('VG', L.parent / 'L003/sound/LICENSES_voicegen.md')):
    if not f.exists(): continue
    for ln in f.read_text(encoding='utf-8').splitlines():
        m = re.match(r'^\| (\w+) \|', ln)
        if m and m.group(1) in use and m.group(1) not in rows: rows[m.group(1)] = (src, ln)
CODE = {i for i in use if i.startswith(('bank_', 'layer_'))}   # банк earshot (MIT, рендер кодом) и составные слои (tools/layers.py) — см. ниже
miss = sorted(set(use) - set(rows) - CODE)
synth_only = sorted(c for c, lst in pal.items() if not lst)
head = f"""# Лицензии звука L004

Файлы записей — `production/L003/sound/lib/rec/<категория>/<id>.wav` (48 кГц, 24 бит; L004 играет их из библиотеки L003, копии нет). Собрано `tools/licenses_l004.py` из палитры
`palette_rec.json`: здесь только записи, которые может сыграть микшер ({len(use)} файлов).

## Правила (как в L001, `wiki/craft/sound-design-longform.md` §8)

- Записи — **только CC0 1.0 и Public Domain Mark 1.0** (без атрибуции, коммерция разрешена); лицензия каждой сверена на её странице
  Freesound в день скачивания. Не берём NC / ND / SA / Sampling+, BBC, перезаливы коммерческих библиотек.
- Записи из библиотеки L001 проверены 2026-11-19 (строки ниже — оттуда, `production/L001/sound/LICENSES.md`, реестр `lib/ledger.json`);
  новые записи L002 — 2026-11-20 (`production/L003/sound/LICENSES_new.md`), VoiceGen — `production/L003/sound/LICENSES_voicegen.md`. Новых записей в L004 нет.
- Синтез (`synth.py`, `synth_l002.py`: свисты, удары, интерфейс, графика) — наш код, звук рендерится кодом; лицензия не нужна.
- Музыка — CC BY 4.0, строка автора в описании ролика: `music/MUSIC.md`.

## Записи ({len(rows)})

| id | класс | z | файл | кат. | автор | страница | лицензия (как указана) | URL лицензии | скачано | оригинал | реестр | играет в L004 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
"""
body = [ln + f" {src} | {', '.join(sorted(use[i]))} |" for i, (src, ln) in sorted(rows.items())]
tail = ['', '## Сделано кодом (лицензия не нужна)', '', '| файл | класс | что | лицензия |', '|---|---|---|---|'] + [
    f"| `lib/cand/.../{i}.wav` | {', '.join(sorted(use[i]))} | {'банк earshot: удар/райзер, рендер кодом' if i.startswith('bank_') else 'составной стинг: удар банка earshot + аккорд synth.py + воздух (tools/layers.py, L001)'} | "
    "код earshot — MIT (© 2026 Leon Lin), сэмплов внутри нет; см. `production/L001/sound/LICENSES_extra.md` |" for i in sorted(CODE)]
tail += ['', '## Sources', '', '- `production/L001/sound/LICENSES.md`, `production/L001/sound/lib/ledger.json` — записи L001',
        '- `production/L002/sound/LICENSES_new.md`, `production/L002/sound/lib/ledger.json` — новые записи L002', '- `production/L003/sound/LICENSES_voicegen.md` — записи VoiceGen (L003)']
(HERE / 'LICENSES.md').write_text(head + '\n'.join(body) + '\n' + '\n'.join(tail) + '\n', encoding='utf-8')
print(f'LICENSES.md: {len(rows)} файлов; без строки лицензии: {miss}')
if miss: sys.exit(1)
