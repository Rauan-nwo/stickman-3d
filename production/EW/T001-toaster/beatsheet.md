---
type: beatsheet
status: draft
tags: [ew-channel, toaster, staging]
created: 2026-12-06
updated: 2026-12-06
sources: [2026-12-06-toaster-research.md, 2026-12-06-hidden-mechanic-pencil-sharpener.md]
---

# T001 — постановка (beatsheet)

Озвучка: voice/full_v5.mp3 (3:56). Время фразы: `python model/tools/anchor.py "<фраза>"` (24 fps, кадр = t·24+1).
Стиль: wiki/craft/hidden-mechanic-format.md — почти непрерывная камера (склейки только на стыках блоков), детали собираются прямо в кадре, рентген-стекло с голубым контуром, оранжевые 3D-стрелки, объёмные 3D-плашки с цифрами/датами, вшитые субтитры (накладываются при сборке ffmpeg).
Тостер — красный (BODY_COLOR a8101c), студия 80.

Обозначения поз: carriage 0 = вверху, 1 = внизу; guard 0..1; heat 0..1; toast 0 бледный → 0.6 золотой → 1 уголь; magnet 0/1; bimetal_bend 0..1. Плашка = объёмная 3D-надпись на подставке в кадре.

## Сегмент A · 0:00–0:35 · хук, рамка, огонь  (parts/91_segA.py)
| якорь (фраза) | кадр | действие |
|---|---|---|
| your toast comes out pale | крупно тостер 3/4, тосты внутри | на «pale» тосты выскакивают **бледные** (toast 0.15) |
| you push it down again | рычаг вниз, тосты уходят | — |
| charcoal | выскакивают **угольные** (toast 1.0), струйка дыма | камера чуть отдёргивается |
| this one doesn't do that | тот же тостер, «чистый» (тосты меняются на свежие ломти), мягкий наезд | — |
| press one lever | рычаг вниз | — |
| outcome these | выскакивают **золотые** (0.6), лёгкое замедление | камера к тостам |
| golden both sides edge to edge | облёт вокруг ломтя (видна вторая сторона) | — |
| as if it was watching the bread | камера скользит к щели, взгляд вниз в щель | — |
| no window / no eyes | отъезд, тостер целиком | — |
| so how does it know | герой-план, пауза | — |
| you're going to invent it | тостер исчезает (детали разлетаются вверх и тают), остаётся один ломоть на столе | — |
| and a fire | рядом зажигается небольшой костерок/горелка | — |
| hold the bread over the flame | ломоть на вилке над огнём | — |
| one corner burns the middle stays white | угол чернеет (маска прожарки по углу), середина белая | — |
| even and the same every single time | огонь гаснет | — |

## Сегмент B · 0:35–1:50 · нихром, слюда, решётки  (parts/92_segB.py)
| якорь | действие |
|---|---|
| so you try electricity | две клеммы, между ними тонкая проволока |
| push current through | оранжевые стрелки-«ток» бегут по проволоке |
| the wire fights back / turns into heat | проволока краснеет |
| the wire glows | светится оранжевым |
| the oxygen eats it / snaps | темнеет, «шелушится», **рвётся** пополам, искра |
| in 1905 | плашка «1905 · ALBERT MARSH» |
| nickel and chromium | плашка «Ni + Cr = NICHROME» |
| cool down and glow again | новая проволока: свет — гаснет — свет (2 цикла) |
| that's why the wires in your toaster | наезд в щель красного тостера, спирали горят |
| a hot wire is floppy / sags | одна горячая проволока провисает и касается металлической стенки |
| now the whole toaster is live | красная вспышка + значок молнии |
| flatten it into a ribbon | проволока сплющивается в ленту |
| wind it around a thin sheet of mica | лента зигзагом наматывается на слюдяную пластину (анимация намотки) |
| one panel on each side of the slot | вторая панель встаёт с другой стороны ломтя, обе горят, ломоть греется с двух сторон |
| when you peek inside | камера ныряет в щель тостера к настоящим панелям |
| bread can fall against the glowing wire | ломоть кренится к спирали, оранжевая стрелка-предупреждение |
| no two slices are the same thickness | рядом тонкий ломоть и половинка бейгла |
| a cage of wire | решётки собираются перед панелями |
| swing in and squeeze | guard 0→1 на ломте |
| thin slice or fat bagel | ломоть меняется на бейгл, решётки сжимают снова |
| closes in on your bagel | держим |

## Сегмент C · 1:50–2:40 · лоток, крючок, Страйт, биметалл  (parts/93_segC.py)
| якорь | действие |
|---|---|
| between two red-hot walls | ломоть между горящих панелей, оранжевая стрелка «внутрь» + вспышка «горячо» |
| a little tray | под хлебом собираются решётки-лотки |
| a spring that always wants to pull it up | ползун + стержень + пружина собираются; хлеб подскакивает вверх |
| add a lever on the side | рычаг прилетает и встаёт |
| push the lever down | carriage 0→1, хлеб уходит в жар |
| the spring yanks it straight back up | отпустили — carriage 1→0 с отскоком |
| a hook that catches the tray | крючок прилетает; рычаг вниз — держится |
| somebody has to let it out | хлеб внутри темнеет (toast 0.6→1), дым |
| and people forget | дым гуще |
| in 1919 | плашка «1919 · CHARLES STRITE · MINNESOTA» |
| factory cafeteria | поднос с горелыми тостами рядом с плашкой |
| let go on its own | тост выпрыгивает сам |
| two metals stuck together | крупно биметаллическая полоска (показать) — слои подписаны «BRASS / STEEL» |
| one metal grows more than the other | оранжевые стрелки на слоях разной длины |
| the strip bends | bimetal_bend 0→1 |
| put it next to the toast | полоска у панели внутри тостера (рентген) |
| knock the hook loose | полоска изгибается, сбивает крючок |
| the spring throws the toast up | тост выпрыгивает |

## Сегмент D · 2:40–3:56 · магнит, таймер, ручка, разгадка, крошки, финал  (parts/94_segD.py)
| якорь | действие |
|---|---|
| today's toaster does it differently | красный тостер, корпус → рентген-стекло |
| when you push the lever | рычаг вниз |
| two contacts together at the bottom | крупно контакты смыкаются, искорка |
| power rushes into the wires | голубые стрелки тока по проводам, heat 0→1 |
| a small electromagnet | наезд к магниту, лёгкое голубое свечение катушки (magnet 1) |
| grabs a steel plate | пластина «щёлкает» к магниту |
| a tiny timer / a chip | наезд к плате, чип |
| starts to count | над чипом плывут 3D-цифры счёта 1…2…3… |
| cuts the power to the magnet | magnet 0, свечение гаснет |
| the spring wins / up comes the toast | тост выпрыгивает золотой |
| when it's unplugged | вилка выскальзывает из розетки (шнур к розетке у края), рычаг вниз — сразу вверх |
| no power no magnet | повторить попытку, снова вверх |
| refuses to toast | лёгкий «отказ» — тостер подпрыгивает |
| that dial with the numbers | крупно ручка 1–6 |
| how long to count | ручка поворачивается, 3D-полоска времени растёт |
| the cancel button | нажатие CANCEL → тост выпрыгивает |
| second batch comes out darker | два тоста рядом: первый золотой, второй темнее; над тостером дрожит жар |
| it just counts | медленный наезд к герой-плану, над тостером 3D «3 · 2 · 1» |
| crumbs fall onto the red-hot wire | крошки падают на спираль, дымок |
| slide a little tray underneath | поддон выдвигается и задвигается |
| now try it ... two slices go in | финальный прогон: ломти в щели |
| the cages squeeze in / the magnet holds | рентген на полсекунды: решётки, магнит |
| the wires glow and the timer counts | свечение, цифры |
| out they come golden both sides edge to edge | выпрыгивают золотые — **тот же кадр, что в хуке** (кольцо) |
| that's how you invented the toaster | отъезд, герой-план, затемнение |

## Общее
- Камера: одна, ключи только в своём сегменте; на стыках сегментов допустима склейка.
- Звуки (позже): щелчок рычага, «дзынь» выпрыгивания, гудение спирали, треск огня.
- Субтитры и музыка — на сборке.

## Sources
- raw/research/2026-12-06-toaster-research.md
- raw/research/2026-12-06-hidden-mechanic-pencil-sharpener.md
