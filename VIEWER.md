# FNaF 1 · 3D Pizzeria Map Base

Чистая статическая 3D-карта пиццерии из классического **Five Nights at Freddy's (FNaF 1)** как стартовая база для браузерной игры на **GitHub Pages** (без бэкенда и без обязательной сборки).

## Структура проекта

```text
./
├── viewer.html         # Точка входа (ES Modules + importmap Three.js 0.170.0)
├── styles.css          # Тёмный минималистичный ретро-HUD
├── src/
│   ├── main.js         # Рендер, Free Cam / Office View / CAM_*, свет, UI
│   ├── map.js          # Модульная сборка 10 комнат, Ceiling, двери, кнопки, вентилятор, Poster_Slots
│   ├── geometry.js     # Строитель стен/проёмов/столбов без щелей и Z-fighting
│   ├── textures.js     # Процедурные CanvasTexture (плитка, стены с шашечкой, шторы, сцена, постеры)
│   └── cameras.js      # Координаты и цели камер OFFICE + CAM_1A..CAM_7
└── assets/
    └── posters/        # Место для картинок-мемов с друзьями (относительные пути ./...)
```

## Локальный запуск

Поскольку используются ES-модули, откройте папку через любой локальный статический сервер:

```bash
python3 -m http.server 8080
```

После этого откройте `http://localhost:8080/viewer.html` в браузере.

## Деплой на GitHub Pages

1. Создайте репозиторий на GitHub и загрузите файлы из этой папки в корень ветки `main`.
2. Перейдите в **Settings → Pages → Build and deployment**.
3. Выберите **Source: Deploy from a branch**, ветка `main`, папка `/ (root)`.
4. Все пути в проекте строго относительные (`./...`), поэтому карта корректно работает на `https://<username>.github.io/<repo-name>/`.

## Что внутри карты (`src/map.js`)

- **Единицы**: `1 юнит Three.js = 1 метр`, ось `Y` вверх, высота стен `3.8 м`, толщина `0.26 м`, ширина проёмов `1.5–1.6 м`, коридоры `2.8 м`.
- **10 именованных групп комнат**: `Office`, `West_Hall`, `Supply_Closet`, `East_Hall`, `Dining_Area`, `Show_Stage`, `Pirate_Cove`, `Backstage`, `Restrooms`, `Kitchen`.
- **Отдельная группа потолка**: `Ceiling` (переключается чекбоксом «Потолок»).
- **Интерактивные объекты с удобным pivot**:
  - `Office_Door_Left`, `Office_Door_Right` — стальные двери, движущиеся по оси `Y` (`0.0` закрыто, `2.46` открыто) с чистой обрезкой в проёме через clipping plane.
  - `Office_Buttons_Left`, `Office_Buttons_Right` — панели кнопок двери и света (кликабельны прямо в `Office View`!).
  - `Office_Fan` — вентилятор на столе с вращающимся pivot `Office_Fan_Blades`.
  - `Poster_Slots` — 8 рамок с независимыми материалами для замены на любые картинки:
    `map.setPosterTexture('Office_Front_Center', './assets/posters/meme.jpg')`.
- **12 точек камер**: `OFFICE`, `CAM_1A`, `CAM_1B`, `CAM_1C`, `CAM_2A`, `CAM_2B`, `CAM_3`, `CAM_4A`, `CAM_4B`, `CAM_5`, `CAM_6`, `CAM_7`.
- **Свет**: атмосферный полумрак + тёплые лампы + переключатель «Рабочий свет (ярко)».
- **API**: после загрузки объект карты доступен в `window.FNAF_MAP` (или через `import { buildFnafMap } from './src/map.js'`).
