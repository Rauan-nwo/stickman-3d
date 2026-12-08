# -*- coding: utf-8 -*-
# readme25.py — таблица слоёв и движений 2,5D для staging/README.md (раздел «2,5D»): из plates/25d/<плейт>.json
#   python -X utf8 production/L005/film/staging/plates/readme25.py > таблица.md
import json, os
HERE = os.path.dirname(os.path.abspath(__file__))
LOC = {'hunt_office': 'L06-hunt-office', 'bache': 'L18-bache', 'comex_board': 'L16-comex-board', 'boca': 'L20-boca', 'town80': 'L11-town80', 'smelter': 'L12-smelter', 'living71': 'L05-living71', 'congress': 'L21-congress80'}
info = json.load(open(os.path.join(HERE, '25d', 'safe_info.json'), encoding='utf-8')) if os.path.exists(os.path.join(HERE, '25d', 'safe_info.json')) else {}
for n, lid in LOC.items():
    J = json.load(open(os.path.join(HERE, '25d', n + '.json'), encoding='utf-8'))
    lay = ' · '.join(f"{l['name']} ({'∞' if l['kind'] == 'far' and l['z'] >= 1e4 else ('пол/стены/потолок' if l['kind'] == 'room' else str(round(l['z'], 2)) + ' м')})" for l in J['layers'])
    far = [l for l in J['layers'] if l['kind'] == 'far']
    print(f"**{lid}** (`{n}`{', ночь — те же слои' if J['night'] else ''}). Слои (дальний → ближний, глубина сортировки): {lay}." +
          (f" Сиденья (глубина героя): " + ', '.join(f'{k} {v} м' for k, v in J['seats'].items()) + '.' if J['seats'] else '') +
          (' Плоскости: ' + ', '.join(f'{k} → {v}' for k, v in J['quads'].items()) + '.' if J['quads'] else ''))
    print()
    print('| движение | кадр (cx, cy, k) | ход (начало → конец) | предел | увелич. | ограничено |')
    print('|---|---|---|---|---|---|')
    for k, m in J['moves'].items():
        v = m['view']; fmt = lambda d: ', '.join(f'{a} {b:+.2f}' for a, b in d.items()) or '0'
        sc = info.get(n, {}).get(k, {})
        print(f"| `{k}` | {v['cx']}, {v['cy']}, {v['k']} | {fmt(m['a'])} → {fmt(m['b'])}{' · pivot ' + str(m['pivot'][:2]) + ' z ' + str(m['pivot'][2]) if m.get('pivot') else ''} | {round(100 * m.get('safe', 1))} % | {sc.get('scale', '')} | {sc.get('limitedBy', '') or '—'} |")
    print()
