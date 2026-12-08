# tools/repl59.py — пакет точных замен в файле: python repl59.py <файл> <правки.txt>
# правки: блоки «@@OLD» … «@@NEW» … «@@END»; каждый OLD должен встретиться ровно один раз
import sys
f, pf = sys.argv[1], sys.argv[2]
s = open(f, encoding='utf-8').read(); P = open(pf, encoding='utf-8').read()
bad = 0
for blk in P.split('@@OLD\n')[1:]:
    old, rest = blk.split('\n@@NEW\n', 1); new = rest.split('\n@@END', 1)[0]
    n = s.count(old)
    if n != 1: print('MISS' if n == 0 else f'MULTI {n}', repr(old[:80])); bad += 1; continue
    s = s.replace(old, new)
open(f, 'w', encoding='utf-8', newline='\n').write(s); print('ok' if not bad else f'{bad} не применено')
