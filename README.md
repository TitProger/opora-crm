# Opora CRM — учёт заявок

Тестовый MVP без логина: список заявок, карточка поверх таблицы и страница документации для интеграции с CRM (Bitrix24, amoCRM, HubSpot).

## Как запустить

Нужны Node.js 20+, Docker (для Postgres) и npm.

```bash
# 1. База
docker compose up -d

# 2. API
cd backend
cp .env.example .env
npm install
npm run start:dev

# 3. UI (другой терминал)
cd frontend
npm install
npm start
```

Локально:

- UI: http://localhost:4200
- API: http://localhost:3001/api
- Swagger: http://localhost:3001/docs
- Postgres: localhost:5433 (чтобы не занять системный 5432)

Порты API `3001` и Postgres `5433` выбраны специально: на машине разработки `3000` и `5432` уже были заняты.

На сервере фронт — `https://lk.passim-vpn.ru`, API — `https://api.passim-vpn.ru`. Примеры nginx лежат в `deploy/nginx/`. Для кабинета путь `/api` проксируется на Nest, поэтому фронт ходит на `/api` без смены origin. В `.env` бэка для продакшена: `CORS_ORIGIN=https://lk.passim-vpn.ru`.

## Стек

- Backend: NestJS 11, MikroORM, PostgreSQL 16
- Frontend: Angular 18, Angular Material, ngx-mask
- Инфраструктура локально: Docker Compose только для Postgres

Архитектура API: Controller → HttpService → Application Service → Repository (как в существующем manufacturing-бэкенде). Список заявок универсальный: `page` / `limit` / `offset`, `sort`, фильтры по полям.

## Структура

```
backend/     NestJS, домен заявок, CRM-адаптеры
frontend/    Angular: таблица, карточка, документация CRM
deploy/      примеры nginx для api.* и lk.*
docker-compose.yml
```

## Какие AI-инструменты использовал

Cursor.

## Для каких задач применял AI

Написание кода вместо меня: каркас бэкенда и фронта, CRUD заявок, адаптеры CRM, таблица и оверлей-карточка, валидация телефона, страница документации.

## Что делал самостоятельно

Промпт, репозиторий, все настройки DNS и серверов с конфигами nginx.

## Какие решения принимал и почему

- Повторить стек и стиль уже существующих внутренних проектов (Nest Clean Architecture и UI operator-new), чтобы MVP читался как часть той же экосистемы, а не как отдельный эксперимент.
- Не делать логин и OAuth CRM: задача — проверить заявки и форматы интеграции, а не прод-безопасность.
- Карточка заявки — оверлей, не новое окно: так устроен рабочий стол оператора, с которым сверялись.
- Телефон через ngx-mask с префиксом +7, как в регистрации DailyCar: самописная маска ломала ввод.
- CRM принимает «родной» JSON Bitrix / amo / HubSpot и мапит его в одну сущность Lead, без живого подключения к кабинетам CRM.

## Что бы улучшил при наличии дополнительного времени

Всё сначала спланировал бы на бумаге и разбил на большие скрамы: отдельно домен и API, отдельно UI, отдельно выкладка. Сейчас MVP собирался итерациями в одном потоке, из-за этого часть решений (порты, маска телефона, документация CRM) появлялась по ходу, а не из заранее согласованного плана.

## API заявок

| Метод | Путь | Назначение |
| --- | --- | --- |
| GET | `/api/leads` | список |
| GET | `/api/leads/:id` | карточка |
| POST | `/api/leads` | создать |
| PUT / PATCH | `/api/leads/:id` | обновить / сменить статус |
| GET | `/api/leads/counts` | счётчики статусов |

CRM без OAuth:

- `POST /api/integrations/crm/{bitrix24\|amocrm\|hubspot}/leads`
- `GET /api/integrations/crm/{bitrix24\|amocrm\|hubspot}/leads`

Поля заявки: имя, телефон, комментарий, источник, статус (`NEW` / `IN_PROGRESS` / `SUCCESS` / `REJECTED`).
