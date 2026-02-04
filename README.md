# Auto Multimedia Display

## Описание проекта

Автомобильный веб-интерфейс для 15.4" дисплеев: слева интерактивные Яндекс Карты, справа YouTube с поиском и управлением воспроизведением. Интерфейс оптимизирован под горизонтальную ориентацию, крупные элементы, touch-управление и тёмную тему, без вертикального скролла.

## Архитектура проекта

```
src/
  components/
    common/        # лоадеры и offline-экран
    controls/      # тулбар и fullscreen
    layout/        # разметка 60/40
    map/           # интеграция Яндекс Карт
    video/         # YouTube IFrame API + поиск
  hooks/           # локальное хранилище, онлайн-статус, fullscreen
  types/           # декларации типов для внешних API
  utils/           # логирование
  __tests__/       # unit-тесты (Vitest)
```

## Установка

```bash
npm install
```

## Настройка API ключей

Создайте `.env` на базе `.env.example`:

```bash
cp .env.example .env
```

Добавьте ключи:

- `VITE_YT_API_KEY` — YouTube Data API v3
- `VITE_YMAPS_API_KEY` — Yandex Maps JS API

## Запуск dev режима

```bash
npm run dev
```

## Сборка production

```bash
npm run build
```

## Тесты

```bash
npm run test
npm run test:e2e
```

## Деплой

### Docker

```bash
docker build -t auto-multimedia .
docker run -p 8080:80 auto-multimedia
```

### Nginx

1. Соберите проект: `npm run build`.
2. Скопируйте папку `dist/` в директорию, обслуживаемую Nginx.
3. Используйте конфиг `nginx.conf` из репозитория (поддержка SPA маршрутизации).

### Static hosting

1. Выполните `npm run build`.
2. Загрузите содержимое папки `dist/` на статический хостинг (S3, Netlify, Vercel).
3. Убедитесь, что настроен fallback на `index.html`.

## Список зависимостей

- React + Vite + TypeScript
- Tailwind CSS
- YouTube IFrame Player API
- Yandex Maps JS API
- Vitest + Testing Library
- Playwright (E2E)
- ESLint + Prettier
