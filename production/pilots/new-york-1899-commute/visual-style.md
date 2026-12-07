# Визуальный стиль пилота

**I Tried Getting to Work in New York in 1899**  
Историческая 2.5D-реконструкция с фактурой раскрашенной фотографии. Основной кадр ролика **1920 × 1080, 16:9, 24 кадра/с**. Панорамная [раскадровка из шести кадров](visuals/storyboard-gpt-image.png) сделана встроенным GPT Image и служит референсом композиции, материалов и света. [Сценарий и хронометраж](script.md)

## Что видно на листе

Читать слева направо, сверху вниз.

| Кадр | Что переносим в анимацию | Историческая опора |
|---|---|---|
| 1. Union Square | Перспектива с уровня глаз. Монета и конверт на переднем плане, рельсы уходят от героя к улице. Для открытия совместить направление рельса с архивным кадром. | [Police Parade, локальное окно 00:42–00:46](assets/film/police-parade-union-square-1899.mp4) |
| 2. Broadway | Тёмно-красный деревянный вагон с тёплой золотистой окантовкой. Камера низко сбоку. Копыта и отражения на отдельных камнях дают масштаб. | [Гравюра кузова Laclede](assets/stills/broadway-cable-car-1893-engraving.jpg) |
| 3. Разрез улицы | На 6–8 секунд открывается узкий участок под колеёй. Показываем движение троса и момент захвата, затем возвращаем вид улицы. Детали разреза на листе условные. | [Рисунок кабельного механизма](assets/stills/broadway-cable-1893-curve-diagram.jpg) · [Описание троса Broadway, 1895](assets/documents/scientific-american-1895-p344.pdf) |
| 4. Лестница Third Avenue | Точка схода у светлого проёма платформы. Ближние перила и стойки заметно смещаются относительно фасада, когда камера поднимается. | [Архивные источники для эстакады](sources.md#видео-фото-и-фактура-улиц) |
| 5. Bowery | С высоты пути в одном кадре читаются паровоз, пролёты и повозки внизу. Пар подсвечен мягким боковым светом. | [Стереофотография Bowery](assets/stills/bowery-underwood-1899-single-view.jpg) |
| 6. Park Row | Один ракурс для 8:07 и 8:04. Сначала общий ориентир по куполу, затем дверь и конверт. Камеру и крупность у двери повторяем точно. | [Архивный вид Newspaper Row](assets/stills/newspaper-row-detroit-photochrom.jpg) · [План Pulitzer Building](assets/documents/the-world-office-plan-1899-columbia.jpg) |

Переходы ролика строятся на трёх видах материала. Короткая чёрно-белая плёнка с датой устанавливает место, цветная реконструкция ведёт историю с уровня героя, карта показывает только повороты и выбор. Графику маршрута можно взять из готового [PNG 1920 × 1080](assets/maps/union-square-to-park-row-schematic.png).

## Как собрать в Blender

1. **Собрать то, что камера обходит.** Мостовая, колея, вагон, лестница, колонны и вход в редакцию нужны объёмными. Модуль пролёта, фасадные окна и ступени удобно повторять через `Array` или связанные копии. `Bevel` на заметных кромках ловит блик, особенно у перил и заклёпок. Для начала достаточно одной улицы с несколькими переиспользуемыми фасадами, одного пролёта эстакады и одной двери. [Blender, инструменты моделирования](https://www.blender.org/features/modeling/) · [Array Modifier](https://docs.blender.org/manual/en/latest/modeling/modifiers/generate/array.html)
2. **Разнести слои по глубине.** Вблизи объектива поставить настоящее железо, дерево и реквизит. На среднем плане работают упрощённые объёмные фасады. Дальних прохожих и фоны можно поставить на плоскости с прозрачностью через импорт изображения как плоскости. У фигур проверить уровень ноги и тень на мостовой. Для крупных рук брать объёмную модель с нужной позой. [Blender, импорт изображения на плоскость](https://docs.blender.org/manual/en/latest/modeling/meshes/import_images_as_planes.html)
3. **Поставить свет и фактуру.** Один большой Area Light имитирует тёплый утренний свет сбоку, мягкое заполнение от неба даёт холодный оттенок под эстакадой. В `Principled BSDF` взять разные карты для красного кирпича, гранитной брусчатки и лакированного дерева. Варьировать `Roughness` небольшими пятнами. У мокрой брусчатки блики появляются на отдельных камнях. У окрашенной балки видны тёмное тело и более светлые рёбра. Для начального кадра выставить AgX и сравнить цвет по кирпичу, небу и чугуну на листе. [ambientCG, материалы](https://ambientcg.com/) · [Условия CC0](https://docs.ambientcg.com/license/) · [Blender, управление цветом](https://docs.blender.org/manual/en/4.5/render/color_management.html)
4. **Анимировать движение камеры между предметами.** Стартовые объективы 35 мм у Union Square и 28 мм на лестнице. У начала подъёма камера примерно на высоте глаз. Ближние перила и стойка должны пройти мимо, пока фасад вдали сдвигается медленнее. На верхней площадке остановить движение и дать прочитать поезд. В монтажных склейках чередовать движение и короткую остановку.
5. **Отрендерить и собрать эпизод.** Проверить движение и свет в EEVEE. Для проверки отражений и мягких теней отрендерить тот же контрольный кадр в Cycles. Готовые планы вывести последовательностями PNG и собрать вместе с архивом в DaVinci Resolve. Там же выдержать общий цвет, добавить подписи, шум улицы, скрежет рельса и пар. [Blender, движки рендера](https://www.blender.org/features/rendering/) · [DaVinci Resolve, цвет](https://www.blackmagicdesign.com/products/davinciresolve/color)

### Первый тест на пять секунд

Собрать лестницу, одну стойку рядом с камерой, кусок платформы и дальний фасад. Камера стоит у перил первую секунду, затем поднимается по ходу лестницы, а в последнюю секунду раскрывает полосу света и силуэт вагона. За пять секунд при 24 кадрах/с получаем 120 кадров для проверки. Признаки совпадения с листом — стойка даёт заметный параллакс, железо читается в тени и свет на площадке уводит взгляд вверх.

## Промпт раскадровки

Режим генерации — встроенный GPT Image.

```text
Use case: historical-scene and stylized-concept. Generate a polished SIX-panel cinematography storyboard contact sheet for an original historical YouTube reconstruction called I Tried Getting to Work in New York in 1899. The actual sheet contains exactly two columns and three rows of equal wide rectangular movie frames, reading left to right and top to bottom. Fill the sheet with the six pictures, separated by slim charcoal gutters. No titles, caption areas, borders inside panels, watermarks or readable lettering.

Photoreal-adjacent 2.5D animated documentary art direction. Real volumetric 3D street sets and vehicles, softly hand-painted materials with the color and infinitesimal grain of turn-of-the-century photochrom prints, realistic adult scale and period clothing, secondary people as restrained illustrated silhouettes with contact shadows. Use a coherent brisk Manhattan autumn morning throughout. Warm russet brick, tobacco-brown varnished wood, pale stone, muted brass and smoke-blue cast iron. Soft morning light from the right, pale sky, detailed matte surfaces, lightly damp street, faint locomotive steam. Straight architectural perspective, crisp silhouettes, restrained haze, no heavy sepia. Cinematic eye-level views and a single point of attention per panel. A recurring dark wool coat sleeve and unmarked worn ivory envelope identify the messenger. Camera framing feels like a widescreen film.

TOP LEFT: 1899 Union Square near Broadway and Fourteenth, viewed from the messenger's eye level. His modest ivory envelope and a small nickel happen to be in the lower foreground, on a naturally posed hand. The eye is led into the street by two streetcar rails and the central cable slot. Weathered brick and stone facades, a hansom cab, a few period pedestrians, clean open depth.
TOP RIGHT: an actual 1890s Broadway cable streetcar in the foreground moving down the street, period wood body in deep russet with glazed rows of windows, thin gold trim, clerestory roof, and compact open end platform and steps. Street-level three-quarter view, warm wheel-height morning light, cab and walkers behind, no overhead electric wires on this cable route.
MIDDLE LEFT: cinematic side cross-section demonstration of the same 1890s streetcar and cobbled street. The surrounding street and car remain realistic above ground. In a narrow visible cutaway beneath the rails, an iron grip descends through the central slot and closes around a taut braided steel cable running lengthwise in the direction of travel. A simple readable mechanism, no invented gauges or labels.
MIDDLE RIGHT: first-person looking up a narrow Third Avenue elevated station stair with dark riveted iron lattice supports. Close foreground handrail, repeating steps toward a bright strip of platform, street light and faint vapor above. Dramatic cool shadow and believable human-scale geometry.
BOTTOM LEFT: Reveal from the height of the Bowery elevated tracks. A small late-19th-century American steam tank locomotive pulling a short wooden passenger consist on a riveted elevated iron structure beside the buildings, multiple street levels visible, horses and people far below. Soft steam catches the same warm side light. The elevated train clearly rides above the street.
BOTTOM RIGHT: Park Row arrival, eye-level close frame approaching an entrance of the Pulitzer World Building. Arched masonry, warm light in a period doorway, recurring ivory envelope offered from the same dark wool sleeve in the foreground. The doorway composition should be clear enough to repeat for the two alternate endings. Period finishes, no modern signage.

These are concept frames to guide a Blender build. Period transport, dress and architecture throughout. Avoid modern cars, motor traffic lights, skyscraper glass, theme-park steampunk, toy scale, fantasy machinery, exaggerated color grading, and illegible type. Exactly six separate movie images in a rigorous 2-by-3 grid.
```

