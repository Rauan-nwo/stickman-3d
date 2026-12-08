# L005 — финальный рендер («Стикман Нуар», братья Ханты и серебро)

Каркас — копия `production/L004/film` (2026-11-25, до озвучки и раскадровки: герои и локации готовятся заранее). Отличия от L004:
- герои — `chars_L5.js` (новые L005 + `export *` всех героев L001–L004 из `chars_L4.js`; `CAST` по группам «новые / правка / берём», третий элемент — реквизит
  в руке для листа), реквизит героев — `props_L5.js`; лист — `node production/L001/film/slots.mjs -- node production/L005/film/tools/charsheet.mjs`
  -> `out/charsheet.png`, `out/charsheet_p<N>.png`, `out/charsheet_faces.png` (новые герои × 10 выражений, ключи проверяются по EMO);
- `chars_L2.js` (библиотека) — две правки L005: рост героя `spec.tallK` (Банкер ×1.05; Волкер — удлинённые ноги и корпус в chars_L5 stretch()) и трубка у уха сидящего (лишний сдвиг на пин опускал
  трубку к бедру); `S.stanceNow` — одежда знает, стоит ли герой (подол тобы);
- `lint_cast.mjs` — главные L005 (Банкер, Херберт, Х. Л. Хант) + попарно все второстепенные L005 (та же причёска и цвет без отличающего аксессуара — ошибка):
  `node production/L005/film/lint_cast.mjs` -> «похожих нет»;
- `film_core.js`: `BASE_HEROES`, `LOWER_WHO`, `TITLE_WHO` — герои L005; `SPLIT_ART_K` пуст; главы 0–14 (`clips3d/ch00..14.js` пусты, `shots/index.js` без глав);
- `staging/` — 23 локации (20 новых GPT-плейтов, суд L002 с правкой эпохи, конгресс L003, кабинет ведущего) + слои параллакса для проездов, см. `staging/README.md`.

## Проверочная сборка (без аниматика)
```
node production/L005/film/tools/build_test.mjs production/L005/film/entries/test       # 28 сцен по 1 с: локации + герои в точках разметки
node production/L001/film/slots.mjs -- node engine/tools/render.mjs production/L005/film/entries/test/out/film.html production/L005/film/out/test/s --stills 15,45,…,825
node production/L005/film/staging/plates/check_staging.mjs                               # модули локаций: точки, кадры, масштаб
```
Кадр k-й сцены — 30·k + 15; список сцен — `entries/test/film.js` (SC). Остальные команды (главы, финал, QA) — как в `production/L004/film/README.md`, пути L005.
