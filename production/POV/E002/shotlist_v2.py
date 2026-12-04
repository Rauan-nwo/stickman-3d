# Шот-лист E002 v2 для чтения: сценарий script_v2.md + реальные тайминги timeline_v2.json -> out/shotlist_v2.html
import json, re, html
TL = json.load(open('timeline_v2.json', encoding='utf-8')); LN = TL['lines']
VOICE = {'SAM': 'Will', 'THEO': 'Bill', 'DANA': 'Sarah', '911': 'Bella', 'REYES': 'Brian', 'MIA': 'Jessica ↑', 'ROSA': 'Matilda'}
NAME = {'SAM': 'Сэм (ты)', 'THEO': 'Тео', 'DANA': 'Дана', '911': '911', 'REYES': 'Рейес', 'MIA': 'Миа', 'ROSA': 'Роза'}
RU = [x.strip() for x in open('lines_ru.txt', encoding='utf-8')]; assert len(RU) == len(LN)
mm = lambda s: f'{int(s // 60)}:{int(s % 60):02d}'
md = lambda t: re.sub(r'`([^`]+)`', r'<code>\1</code>', re.sub(r'\*\*(.+?)\*\*', r'<b>\1</b>', html.escape(t)))
scenes, cur, n, intro = [], None, 0, []
for ln in open('script_v2.md', encoding='utf-8'):
    ln = ln.rstrip('\n').strip()
    if ln.startswith('## Что поменялось'): break
    if ln.startswith('## '):
        cur = {'h': ln[3:], 'rows': [], 'choice': 'ВЫБОР' in ln}; scenes.append(cur); continue
    if cur is None or cur['h'] == 'Замысел':
        if cur is not None and ln and ln != '---': cur['rows'].append(('n', ln))
        continue
    if not ln or ln == '---': continue
    m = re.match(r'^(SAM \(YOU\)|THEO|DANA|MIA|911|REYES|ROSA): (.+)$', ln)
    if m: n += 1; who = m.group(1).split()[0]; cur['rows'].append(('l', who, m.group(2), LN[f'l{n:03d}']['t'], LN[f'l{n:03d}']['dur'], n))
    elif ln.startswith('['): cur['rows'].append(('a', ln.strip('[]')))
    else: cur['rows'].append(('n', ln))
out = []
for i, sc in enumerate(scenes):
    if sc['h'] == 'Замысел':
        out.append('<details class="idea"><summary>Замысел, герои, правила серии</summary>' + ''.join(f'<p>{md(r[1].lstrip("- "))}</p>' for r in sc['rows']) + '</details>'); continue
    ts = [r[3] for r in sc['rows'] if r[0] == 'l']; real = f'<span class="real">в ролике с {mm(ts[0])}</span>' if ts else ''
    out.append(f'<section class="{"choice" if sc["choice"] else ""}"><h2>{md(sc["h"])} {real}</h2>')
    for r in sc['rows']:
        if r[0] == 'a': out.append(f'<div class="act"><span class="tag">кадр</span>{md(r[1])}</div>')
        elif r[0] == 'n': out.append(f'<div class="note">{md(r[1])}</div>')
        else: out.append(f'<div class="line w-{r[1]}"><span class="t">{mm(r[3])}</span><span class="who">{NAME[r[1]]}<small>{VOICE[r[1]]}</small></span><span class="txt">{md(RU[r[5] - 1])}<small class="en">{md(r[2])}</small></span></div>')
    out.append('</section>')
css = """:root{--bg:#f6f4ef;--fg:#1d1d1f;--mut:#6b6b70;--card:#fff;--line:#e4e0d8;--act:#f0ede6;--acc:#d2491c;--ch:#fff4e8}
@media (prefers-color-scheme:dark){:root{--bg:#141416;--fg:#ececef;--mut:#9a9aa2;--card:#1d1d21;--line:#2c2c32;--act:#232328;--acc:#ff7a45;--ch:#2a1f17}}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--fg);font:17px/1.55 -apple-system,Segoe UI,Roboto,sans-serif}
main{max-width:860px;margin:0 auto;padding:24px 16px 80px}h1{font-size:28px;margin:0 0 4px}.sub{color:var(--mut);margin-bottom:22px}
section{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:16px 18px;margin:18px 0}section.choice{background:var(--ch);border-color:var(--acc)}
h2{font-size:18px;margin:0 0 12px;display:flex;flex-wrap:wrap;gap:8px;align-items:baseline}.real{font-size:13px;font-weight:500;color:var(--acc)}
.act{background:var(--act);border-radius:8px;padding:8px 12px;margin:8px 0;color:var(--fg);font-style:italic}.tag{font-style:normal;font-size:11px;text-transform:uppercase;letter-spacing:.06em;color:var(--mut);margin-right:8px}
.line{display:grid;grid-template-columns:48px 110px 1fr;gap:10px;padding:6px 0;border-bottom:1px dashed var(--line)}.line:last-child{border:0}
.t{color:var(--mut);font-variant-numeric:tabular-nums;font-size:14px;padding-top:2px}.who{font-weight:700;font-size:14px;padding-top:2px}.who small{display:block;font-weight:400;color:var(--mut);font-size:11px}
.w-SAM .who{color:#2f7de1}.w-THEO .who{color:#b5651d}.w-DANA .who{color:#8e44ad}.w-MIA .who{color:#e0457b}.w-911 .who,.w-REYES .who,.w-ROSA .who{color:#2a9d8f}
.en{display:block;color:var(--mut);font-size:13px;font-style:italic}.note{color:var(--mut);margin:6px 0}code{background:var(--act);padding:1px 5px;border-radius:4px;font-size:.9em}
details.idea{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:12px 18px}details.idea summary{cursor:pointer;font-weight:700}
@media (max-width:560px){.line{grid-template-columns:44px 1fr}.txt{grid-column:1/-1}}"""
page = f"""<!doctype html><html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>E002 шот-лист</title><style>{css}</style></head><body><main>
<h1>You're on the 80th Floor. The Fire Is on the 60th.</h1><div class="sub">Make It Out · E002 v2 «отец и сын» · {len(LN)} реплик · длина {mm(TL['dur'])} · реплики по-русски, под ними английский оригинал · время — по готовой озвучке</div>
{''.join(out)}</main></body></html>"""
open('out/shotlist_v2.html', 'w', encoding='utf-8').write(page); print('ok', len(scenes))
