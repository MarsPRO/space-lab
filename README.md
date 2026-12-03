# Space Lab

[![npm version](https://img.shields.io/npm/v/@marspro/space-lab?logo=npm&logoColor=white)](https://www.npmjs.com/package/@marspro/space-lab)
[![npm downloads](https://img.shields.io/npm/dm/@marspro/space-lab)](https://www.npmjs.com/package/@marspro/space-lab)
[![License](https://img.shields.io/badge/license-MIT-green)](https://github.com/MarsPRO/space-lab/blob/main/LICENSE)
[![Node.js](https://img.shields.io/badge/Node.js-22%20%7C%2024%20%7C%2026-43853D?logo=node.js&logoColor=white)](https://nodejs.org/)
[![React](https://img.shields.io/badge/React-18%20%7C%2019-087EA4?logo=react&logoColor=white)](https://react.dev/)
[![MDX](https://img.shields.io/badge/MDX-supported-FCB32C?logo=mdx&logoColor=white)](https://mdxjs.com/)

**Space Lab** — движок для создания документации,
каталогов компонентов и интерактивных примеров.

Объединяет Markdown, MDX, React и HTML/CSS/JavaScript
в единой среде для документирования проектов
и демонстрации их возможностей.

## Возможности

- Документация на Markdown и MDX.
- Каталоги компонентов.
- Интерактивные примеры.
- Поддержка React и HTML/CSS/JavaScript.
- Поиск по документации.
- Локализация.
- Темы оформления.
- Локальный сервер разработки.
- Статическая сборка.

## Системные требования

| Компонент | Поддерживаемые версии |
| --- | --- |
| Node.js | 22.12.0+ (22.x), 24.x, 26.x |
| npm | 10.x и выше |
| React | 18.3.1+ (18.x), 19.x |
| React DOM | 18.3.1+ (18.x), 19.x |

## Установка

Space Lab подключается к существующему проекту
как зависимость для разработки.

Выполните команду в корневом каталоге проекта:

```sh
npm install --save-dev @marspro/space-lab
```

## Быстрый старт

### 1. Конфигурация

Создайте конфигурацию из готового шаблона:

```sh
npx space-lab init
```

Существующий файл конфигурации не перезаписывается.

Содержимое `space-lab.config.mjs`:

```js
import { defineConfig } from '@marspro/space-lab';

export default defineConfig({
  name: 'My Project',
  version: '1.0.0',
  content: ['docs/**/*.{md,mdx}'],
});
```

### 2. Создание документации

Создайте файл `docs/index.md`:

```md
# Начало работы

Добро пожаловать в документацию проекта.
```

Минимальная структура проекта:

```text
project/
├── docs/
│   └── index.md
├── package.json
└── space-lab.config.mjs
```

### 3. Запуск

Запустите локальный сервер:

```sh
npx space-lab dev
```

По умолчанию документация доступна по адресу:
[http://127.0.0.1:6006/](http://127.0.0.1:6006/).

## Статическая сборка

Для создания статической версии документации выполните:

```sh
npx space-lab build
```

Результат сборки будет размещён в каталоге `space-lab-docs/`.

Параметр `--output-dir` позволяет выбрать другую папку:

```sh
npx space-lab build --output-dir my-project-docs
```

Путь задаётся относительно корня проекта. Сохраните эту команду в `scripts.docs:build` вашего `package.json`, чтобы использовать выбранное имя при каждом запуске. Добавьте папку в `.gitignore` и укажите её в настройках публикации CI.

Каталог должен находиться внутри проекта и отдельно от исходных материалов. Непустую папку без служебного маркера Space Lab сборка не перезаписывает.

## Интерфейс командной строки (CLI)

| Команда | Описание |
| --- | --- |
| `npx space-lab init` | Создание конфигурации из шаблона |
| `npx space-lab dev` | Запуск локального сервера |
| `npx space-lab build` | Статическая сборка |
| `npx space-lab --version` | Просмотр установленной версии |
| `npx space-lab --help` | Справка по доступным командам |

## Разработка Space Lab

Руководства на сайте описывают использование npm-пакета. В репозитории находятся исходники движка, этих руководств и примеров для площадки.

Для запуска выполните в корне репозитория:

```sh
npm ci
npm run build
npm run dev
```

Сайт откроется по адресу [http://127.0.0.1:6006/](http://127.0.0.1:6006/).
Правила работы с материалами описаны в [CONTRIBUTING.md](CONTRIBUTING.md).

## Лицензия

Space Lab — программное обеспечение с открытым исходным кодом,
распространяемое под лицензией [MIT](https://github.com/MarsPRO/space-lab/blob/main/LICENSE).
