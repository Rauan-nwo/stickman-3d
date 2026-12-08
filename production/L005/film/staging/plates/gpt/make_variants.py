# -*- coding: utf-8 -*-
"""make_variants.py — варианты плейтов L005 тем же рисунком (меняется только свет): GPT Image с самим плейтом как референсом (-RefMode match).
  python -X utf8 production/L005/film/staging/plates/gpt/make_variants.py [имя ...]   -> jobs_v.json
  comex_floor_empty — L15, гл. 10 «пауза»: пустой зал вечером, тикеты на полу, одна лампа (тот же кадр, что comex_floor — разметка общая)
  court88           — L22 суд 1988: правка L002 courtroom (Капитолий в окне → дома Нью-Йорка, плоский монитор убран, герб на флаге → венок)
  mex_office_v2     — L10: на белой полосе флага простой круглый знак (без реального герба) — флаг читался итальянским (правка Рауана)
  airfield_v2       — L08: вместо широкофюзеляжных лайнеров — узкофюзеляжные четырёхмоторные грузовые 70-х (тип 707), без логотипов (правка Рауана)
  hunt_office_night — L06 ночью (гл. 9: Херберт звонит кредиторам 25.03.1980), за окном ночной город
После генерации: fit.py <имя>, затем align.py <имя> <база> — проверка совпадения рисунка (сдвиг/масштаб по краям; разметка базы годится, если сдвиг < 6 px).
Запуск: & C:/Users/velar/.claude/skills/gpt-image/scripts/gpt-image.ps1 -Jobs jobs_v.json -WorkDir <эта папка>"""
import json, os, sys
D = os.path.dirname(os.path.abspath(__file__))
KEEP = ("Repaint the attached image as the SAME background plate: keep the identical camera, framing, perspective and composition — every wall, object, "
        "piece of furniture and its exact position, size and outline stays exactly where it is, as if it were the same drawing. Keep the same hand-painted "
        "cel-shaded 2D style with dark ink outlines and flat colour fills. Change ONLY the lighting, the time of day and the mood as described below. "
        "NO people, NO figures, NO silhouettes, NO text, no letters or numbers anywhere. 16:9 landscape.\n\nNEW LIGHTING: ")
V = [
    ("comex_floor_empty", "comex_floor",
     "late evening after the market has closed and everyone has gone home: the trading hall is EMPTY and quiet; almost all fluorescent ceiling panels are switched off, "
     "the big price board is dark with only a few faint dim amber cells; ONE single warm work lamp glows near the left counter, casting a soft pool of amber light; "
     "deep navy and teal shadows everywhere else, gentle haze, subtle vignette. The crumpled paper tickets still lie all over the floor exactly as before, catching a little lamp light. "
     "Telephone receivers still hang off the hook. Melancholy, still."),
    # L22 суд 1988 (Нью-Йорк): «берём» L002 courtroom с правкой эпохи и города — за окном вместо Капитолия (Вашингтон) обычные дома Манхэттена,
    # плоский монитор на столе секретаря (анахронизм для 1988) убран, на синем флаге справа вместо купола Капитолия — простой золотой венок
    ("court88", "refs/l2_courtroom.png",
     "Keep the lighting and mood exactly as they are (cool blue courtroom with warm lamps). Make ONLY these three small content fixes and nothing else: "
     "1) in the tall arched windows on the left, replace the white domed Capitol building with plain generic New York brick and stone apartment buildings and trees — no dome, no landmark; "
     "2) on the clerk's desk in front of the judge's bench, remove the flat computer monitor completely (leave the desk lamp and the books; the desk top is simply empty there); "
     "3) on the dark blue flag at the right, replace the domed building emblem with a simple plain gold wreath. Everything else stays pixel-identical."),
    # правки Рауана 2026-11-25 (утверждение с правками): тот же рисунок, меняется одна деталь; результат заменяет базовый плейт (разметка та же — align.py)
    ("mex_office_v2", "mex_office",
     "Keep the lighting and mood exactly as they are. Make ONLY this one content fix and nothing else: on the flag at the left (three vertical stripes green, white, red), "
     "add a small simplified ROUND emblem in the centre of the white stripe — a plain golden-brown circular medallion with a simple green leafy wreath around it, "
     "clearly a generic emblem, NOT a copy of any real coat of arms (no eagle, no snake, no cactus, no text). The flag must now read as Mexican-style, not Italian. Everything else stays pixel-identical."),
    ("airfield_v2", "airfield",
     "Keep the night lighting, floodlights, tarmac, hangar, van, crates, forklift and the whole layout exactly as they are, same positions and sizes. Make ONLY this change: "
     "replace both modern wide-body airliners with 1970s NARROW-BODY four-engine cargo jets of the Boeing-707 / DC-8 type — a long slim fuselage, slightly swept wings, "
     "FOUR separate small engine pods hanging under the wings (two under each wing), a tall thin tail fin, a plain grey-and-white livery with NO airline logos, no letters, "
     "with the big side cargo door open and lit inside exactly where it is now. Same painted style. Everything else stays pixel-identical."),
    ("hunt_office_night", "hunt_office",
     "NIGHT: outside the window the sky is deep navy with the office towers dark and only scattered lit windows; inside, the room is dim, lit by the warm brass desk lamp "
     "(a pool of amber light on the desk and the phones) and one wall sconce; deep brown and navy shadows, gentle haze, subtle vignette. Tense late-night mood."),
]
names = sys.argv[1:]
jobs = []
for name, base, light in V:
    if names and name not in names: continue
    open(os.path.join(D, 'prompts', name + '.txt'), 'w', encoding='utf-8').write(KEEP + light)
    jobs.append({'out': f'raw/{name}.png', 'promptFile': f'prompts/{name}.txt', 'refs': [base if base.startswith('refs/') else f'raw/{base}.png'], 'refMode': 'match'})
json.dump(jobs, open(os.path.join(D, 'jobs_v.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(len(jobs))
