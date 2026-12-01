# Backend Roadmap

Интерактивный роадмап на 22 недели: от сокета и event loop до NestJS, Kafka, Redis и выпускного BFF.

Статический сайт — без сборки. Откройте `index.html` или поднимите локальный сервер.

## Локальный просмотр

```bash
npm run dev
```

Сайт откроется на [http://localhost:4173](http://localhost:4173).

Прогресс модулей и чек-листы хранятся в `localStorage` браузера.

## Cloudflare Pages

1. Залейте репозиторий на GitHub / GitLab.
2. В [Cloudflare Dashboard](https://dash.cloudflare.com) → **Workers & Pages** → **Create** → **Pages** → подключите репозиторий.
3. Настройки сборки:
   - **Framework preset:** None
   - **Build command:** пусто
   - **Build output directory:** `/`
4. Deploy.

Из терминала, если установлен Wrangler и вы залогинены:

```bash
npx wrangler pages deploy . --project-name backend-roadmap
```

## Что внутри

| Файл | Зачем |
| --- | --- |
| `index.html` | Оболочка |
| `assets/data.js` | Все 22 модуля, видео, материалы, задания |
| `assets/app.js` | Карта, недели, проект, прогресс |
| `assets/styles.css` | Тёмная тема |
| `_headers` | Заголовки Cloudflare |

Видео с известным YouTube ID открываются встроенным плеером. Если ролика нет в списке по ID — кнопка ведёт на поиск по каналу и теме (так надёжнее, чем битая ссылка).
