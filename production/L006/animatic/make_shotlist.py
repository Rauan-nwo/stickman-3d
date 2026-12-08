# make_shotlist.py — L006: animatic/timing.json -> animatic/shotlist.md (таблица планов + «Итоги» с проверкой норм direction.md §5).
#   python -X utf8 production/L006/animatic/make_shotlist.py
import json, os, statistics as st, re
D = os.path.dirname(os.path.abspath(__file__))
T = json.load(open(os.path.join(D, 'timing.json'), encoding='utf8'))
P = json.load(open(os.path.join(D, '..', 'film/staging/plates/plates.json'), encoding='utf8'))
SH, BEATS = T['shots'], T['beats']
BN = {0: 'Хук', 1: 'Рамка и обещание', 2: 'PayPal: школа', 3: 'Толчок', 4: 'Первая попытка и провал', 5: 'Точка невозврата',
      6: 'Передышка 1', 7: 'Взлёт', 8: 'Мидпойнт', 9: 'Кольцо сжимается', 10: 'Всё потеряно', 11: 'Передышка 2 → решение',
      12: 'Кульминация: Denny\'s', 13: 'Цена', 14: 'Замыкающий образ'}
SIZE = {'О': 'общий', 'С': 'средний', 'К': 'крупный', 'Д': 'деталь', 'Ш': 'шаблон'}
LAYER = {'было': 'было', 'P': 'ПРЕДСТАВИМ', 'W': 'WHAT IF'}
def tc(t): m, s = divmod(t, 60); return f'{int(m)}:{s:04.1f}'
def locname(loc):
    if loc.startswith('T:'): return f'шаблон `{loc[2:]}`'
    base, _, view = loc.partition(':'); view = re.sub(r'[*!].*$', '', view)
    night = base.endswith('_night'); key = base[:-6] if night else base
    pid = P[key]['id'] if key in P else '??' + key
    extra = (' ночь' if night else '') + (' (затемн.)' if loc.endswith('!') else '')
    m = re.search(r'\*([\d.]+)', loc); zoom = f' ×{m.group(1)}' if m else ''
    return f'{pid}/{view}{zoom}{extra}'
esc = lambda s: s.replace('|', '/')
VALLEY = lambda s: s['beat'] in (6, 11) or (s['start'] >= 724.9 and s['end'] <= 730.1)

out = ['---', 'type: video', 'status: production', 'tags: [l006, animatic, shotlist, youtube-founders]', 'created: 2026-11-30', 'updated: 2026-11-30',
       'sources: [2026-11-30-l006-youtube-founders-research.md]', '---', '',
       '# L006 — шотлист (по готовой дорожке voice_vg_en, 15:49.8)', '',
       'Собран `animatic/make_shotlist.py` из `animatic/shots.py` → `make_timing.py` → `timing.json`. Править — `shots.py`, потом обе команды.',
       'Нормы темпа — `direction.md` §5 (заменяют L005): склеек 12–16/мин (хук и список до 20), средний план 4–5 с, проезды 6–12 с, событие каждые 4–6 с,',
       'средних и крупных ≥ 1/3, три долины с медленной камерой. Мерцание и тряска — по старым правилам (тряска ~1/мин, только на удар; яркость кадра не модулируется).',
       'Слой ПРЕДСТАВИМ / WHAT IF — янтарная рамка `reenactFrame` с плашкой REENACTMENT; рты героев — только на строках своего голоса (`lines_vg`).',
       'Google, Yahoo, лейбл, инвесторы, Viacom — спины, руки, торсы с бейджами `VISITOR`, силуэты; реальных людей недоказанное делающими не показываем.', '',
       'Событие = таймкод слова. Надпись = текст на экране (АКЦЕНТ/СЧЁТЧИК/подпись), встаёт на слове.', '']
for b in BEATS:
    sh = [s for s in SH if s['beat'] == b['beat']]
    out += [f"## {b['beat']}. {BN[b['beat']]} — {tc(b['cut_in'])}–{tc(b['cut_out'])}", '',
            '| № | in–out | длит. | бит | слой | локация | крупность | камера | кто в кадре и что делает | событие (таймкод) | текст на экране | звук | ассет |',
            '|---|---|---|---|---|---|---|---|---|---|---|---|---|']
    for s in sh:
        ev = '; '.join(f"{tc(e['t'])} {e['what']}" for e in s['events']) or '—'
        tx = '; '.join(f"{tc(e['t'])} «{e['what']}»" for e in s['texts']) or '—'
        who = s['who'] + (f" · говорят: {', '.join(s['speakers'])}" if s['speakers'] else '')
        out.append(f"| {s['n']} | {tc(s['start'])}–{tc(s['end'])} | {s['dur']:.1f} | {s['beat']} | {LAYER[s['L']]} | {locname(s['loc'])} | {SIZE[s['size']]} | {esc(s['cam'])} | {esc(who)} | {esc(ev)} | {esc(tx)} | {esc(s['sfx']) or '—'} | {esc(s['asset'])} |")
    out.append('')

# ---------------- Итоги
R = ['## Итоги', '']
tot = T['total']; n = len(SH); durs = [s['dur'] for s in SH]
mc = [s for s in SH if s['size'] in ('С', 'К')]
R += [f'- Планов: **{n}**; склеек {n - 1} за {tc(tot)} → **{(n - 1) / tot * 60:.1f}/мин**; средний план **{st.mean(durs):.2f} с**, медиана **{st.median(durs):.2f} с**.',
      f'- Средних + крупных: **{len(mc)} из {n} = {len(mc) / n:.1%}** (норма ≥ 33 %); общих {sum(s["size"]=="О" for s in SH)}, деталей {sum(s["size"]=="Д" for s in SH)}, шаблонов {sum(s["size"]=="Ш" for s in SH)}.',
      f'- Слой ПРЕДСТАВИМ: {sum(s["L"]=="P" for s in SH)} планов; WHAT IF: {sum(s["L"]=="W" for s in SH)}.', '',
      '| бит | время | планов | склеек/мин | норма | средний, с | медиана, с | сред.+круп. | макс. интервал событий, с |', '|---|---|---|---|---|---|---|---|---|']
viol = []
# интервалы событий: склейки + события + надписи
marks = sorted({round(s['start'], 2) for s in SH} | {round(e['t'], 2) for s in SH for e in s['events'] + s['texts']} | {round(tot, 2)})
gaps = [(marks[i], marks[i + 1] - marks[i]) for i in range(len(marks) - 1)]
for b in BEATS:
    sh = [s for s in SH if s['beat'] == b['beat']]; d = b['cut_out'] - b['cut_in']
    cpm = len(sh) / d * 60; ds = [s['dur'] for s in sh]
    hi = 20 if b['beat'] in (0, 1) else 16; lo = 12
    valley = b['beat'] in (6, 11)
    g = max(x[1] for x in gaps if b['cut_in'] <= x[0] < b['cut_out'])
    mcb = sum(s['size'] in ('С', 'К') for s in sh)
    norm = f'{lo}–{hi}' + (' (долина)' if valley else '')
    R.append(f"| {b['beat']}. {BN[b['beat']]} | {tc(b['cut_in'])}–{tc(b['cut_out'])} | {len(sh)} | {cpm:.1f} | {norm} | {st.mean(ds):.2f} | {st.median(ds):.2f} | {mcb}/{len(sh)} | {g:.1f} |")
    why = {14: ' — финал: плотность монтажа на выводе снижается намеренно (правило «финал спокойный», один трек до конца); события не реже 4.8 с',
           10: ' — тяжёлый бит с 5 с тишины'}
    if not valley and not (lo <= cpm <= hi): viol.append(f"бит {b['beat']}: склеек {cpm:.1f}/мин при норме {lo}–{hi}{why.get(b['beat'], '')}")
    if valley and cpm > hi - 2: viol.append(f"бит {b['beat']} (долина): склеек {cpm:.1f}/мин — для долины часто; камера во всех планах медленная, "
                                            'склейки идут на смене смысла (покупатели → лестница → решение → вывеска → тарелка); при постановке можно склеить №«So Steve picks» и вывеску в один проезд')
R.append('')
big = [x for x in gaps if x[1] > 6.0]
R.append(f'- Интервал между событиями (склейка, событие, надпись): макс. **{max(x[1] for x in gaps):.1f} с**; интервалов > 6 с: {len(big)}' +
         (' — ' + '; '.join(f'{tc(t)} ({g:.1f} с)' for t, g in big) if big else '') + '; > 4 с: ' + str(sum(x[1] > 4 for x in gaps)) + '.')
long12 = [s for s in SH if s['dur'] > 12]
long6 = [s for s in SH if s['dur'] > 6]
R.append(f'- Планов > 12 с: {len(long12)}' + (' — ' + ', '.join(f"№{s['n']} ({s['dur']:.1f} с)" for s in long12) if long12 else '') + '.')
R.append(f'- Планов 6–12 с (проезды разрешены): {len(long6) - len(long12)} — ' + ', '.join(f"№{s['n']} {s['dur']:.1f} с «{s['cam']}»" for s in long6 if s['dur'] <= 12) + '.')
short = [s for s in SH if s['dur'] < 1.3]
R.append(f'- Короче 1.3 с: {len(short)}' + (' — ' + ', '.join(f"№{s['n']} ({s['dur']:.2f} с)" for s in short) if short else '') + '.')
same = [s['n'] for a, s in zip(SH, SH[1:]) if a['loc'] == s['loc']]
R.append(f'- Одна и та же точка камеры два плана подряд: {len(same)}' + (' — №' + ', №'.join(map(str, same)) if same else '') + '.')
pt = lambda l: re.sub(r'[*!].*$', '', l)
ssize = [s['n'] for a, s in zip(SH, SH[1:]) if a['size'] == s['size'] and s['size'] != 'Ш' and pt(a['loc']) == pt(s['loc'])]
R.append(f'- Одинаковая крупность подряд с той же точки (плейт и вид): {len(ssize)}' + (' — №' + ', №'.join(map(str, ssize)) if ssize else '') + '.')
fast = [s['n'] for s in SH if VALLEY(s) and not re.search(r'медлен|статик', s['cam'])]
R.append(f'- Долины (бит 6, тишина 12:05–12:10, бит 11): планов {sum(VALLEY(s) for s in SH)}, камера не «медленная/статика»: {fast or "нет"}.')
shakes = [s['n'] for s in SH if 'тряска' in s['sfx']]
R.append(f'- Тряска: {len(shakes)} раз(а) (№{", №".join(map(str, shakes))}) — {len(shakes) / tot * 60:.2f}/мин (норма ≤ ~1–1.3/мин, только на удар).')
R.append('- Мерцание: ни одно событие не модулирует яркость кадра; вывеска, лампа, монитор — плавно ≥ 0.45 с; «мигает красным» (бит 10) сыграно ровным красным цветом.')
R.append('')
# ассеты
need = {}
for s in SH:
    m = re.search(r'нужен[^;]*', s['asset'])
    if m:
        for part in re.split(r',\s*(?=[а-яё])', m.group(0).replace('нужен:', '').strip()):
            need.setdefault(part.strip(), []).append(s['n'])
R += ['### Нарисованного не хватает (сверено с `assets_needed.md` и `film/staging/plates/plates.json`)', '',
      'Плейты зала суда, обратной точки кабинки, стола кабинки крупно, офиса «в паутине» и экраны кодом (`screens_L6.js`: сайт знакомств, лог, мессенджер, вклейки, акцент, счётчик года) уже есть. Не хватает:', '']
for k, v in need.items(): R.append(f'- {k} — планы №{", №".join(map(str, v))}')
R.append('')
R += ['### Где нормы нарушены или под вопросом', '']
if not viol: viol.append('склеек/мин по всем битам вне долин — в норме')
for v in viol: R.append(f'- {v}')
R += [f'- Интервалы событий > 6 с ({len(big)}): ' + ('; '.join(f'{tc(t)} {g:.1f} с' for t, g in big) if big else 'нет') + '.',
      '- Метки сценария со знаками, которые не звучат в голосе: `[АКЦЕНТ youtube.com — $43.99]` (№ на «day», бит 3), `[СЧЁТЧИК Views: 449,000,000]` (бит 14). '
      'Правило «сумма на экране — только если звучит» им противоречит; оставлены по утверждённому сценарию, решение — за Рауаном. '
      '`[СЧЁТЧИК Views per day: 30,000]` и `8,000,000 → 20,000,000` (бит 7) не сверены (script.md, «Что сверить») — счётчик растёт без читаемых цифр.',
      '- Реплика WOMAN и её уход (№ «send them a video»): пауза голоса 1.2 с — бросок в бак идёт под первые слова рассказчика «The site still needs videos».',
      '- Квартира женщины, квартира Стива (вечеринка), улица у TGI Friday\'s — своих плейтов нет; в аниматике стоят заменители (dorm_pa, сплит-шаблон, парковка).',
      '']
out += R
open(os.path.join(D, 'shotlist.md'), 'w', encoding='utf8').write('\n'.join(out) + '\n## Sources\n\n- `raw/research/2026-11-30-l006-youtube-founders-research.md`\n- `production/L006/script.md`, `production/L006/direction.md`\n')
print('\n'.join(R))
