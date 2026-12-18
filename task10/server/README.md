# Zen-Money: сервер (Express + SQLite)

## Установка и запуск
```
cd server
npm install
npm start
```
Сервер стартует на `http://localhost:3001`. База `database.sqlite` создаётся автоматически при первом запуске (таблицы + 3 стартовые категории: Еда, Транспорт, Зарплата), коммитить её не нужно.

## Структура (MVC)
- `models/` — работа с БД (SQL-запросы);
- `controllers/` — обработка запросов, валидация, статусы ответов;
- `routes/` — привязка URL к контроллерам;
- `db.js` — подключение и создание таблиц; `validators.js` — серверная валидация; `server.js` — точка входа.

## Роуты
`GET/POST /categories`, `GET/POST /transactions`, `GET/PUT/DELETE /transactions/:id`.
Фильтры `GET /transactions`: `?category_id=`, `?type=`, `?from=&to=` — работают через SQL `WHERE`.

## Проверка через curl (реальный лог)
```
$ curl http://localhost:3001/categories
[{"id":1,"name":"Еда","type":"expense"},{"id":2,"name":"Транспорт","type":"expense"},{"id":3,"name":"Зарплата","type":"income"}]  -> HTTP 200

$ curl -X POST http://localhost:3001/categories -H "Content-Type: application/json" -d {"name":"Подарки","type":"expense"}
{"id":4,"name":"Подарки","type":"expense"}  -> HTTP 201

$ curl -X POST http://localhost:3001/categories -H "Content-Type: application/json" -d {"name":"","type":"expense"}
{"error":"Название категории обязательно"}  -> HTTP 400

$ curl -X POST http://localhost:3001/transactions -H "Content-Type: application/json" -d {"amount":250.5,"category_id":1,"date":"2026-12-01","comment":"Обед"}
{"id":1,"amount":250.5,"category_id":1,"date":"2026-12-01","comment":"Обед","category_name":"Еда","type":"expense"}  -> HTTP 201

$ curl -X POST http://localhost:3001/transactions -H "Content-Type: application/json" -d {"amount":90000,"category_id":3,"date":"2026-12-05","comment":"Аванс"}
{"id":2,"amount":90000,"category_id":3,"date":"2026-12-05","comment":"Аванс","category_name":"Зарплата","type":"income"}  -> HTTP 201

$ curl -X POST http://localhost:3001/transactions -H "Content-Type: application/json" -d {"amount":-5,"category_id":1,"date":"2026-12-01"}
{"error":"Сумма должна быть числом больше 0"}  -> HTTP 400

$ curl -X POST http://localhost:3001/transactions -H "Content-Type: application/json" -d {"amount":10,"category_id":999,"date":"2026-12-01"}
{"error":"Категория с таким id не существует"}  -> HTTP 400

$ curl http://localhost:3001/transactions
[{"id":2,"amount":90000,"category_id":3,"date":"2026-12-05","comment":"Аванс","category_name":"Зарплата","type":"income"},{"id":1,"amount":250.5,"category_id":1,"date":"2026-12-01","comment":"Обед","category_name":"Еда","type":"expense"}]  -> HTTP 200

$ curl http://localhost:3001/transactions?type=expense&from=2026-12-01&to=2026-12-03
[{"id":1,"amount":250.5,"category_id":1,"date":"2026-12-01","comment":"Обед","category_name":"Еда","type":"expense"}]  -> HTTP 200

$ curl http://localhost:3001/transactions?category_id=3
[{"id":2,"amount":90000,"category_id":3,"date":"2026-12-05","comment":"Аванс","category_name":"Зарплата","type":"income"}]  -> HTTP 200

$ curl -X PUT http://localhost:3001/transactions/1 -H "Content-Type: application/json" -d {"amount":300,"category_id":1,"date":"2026-12-01","comment":"Обед и кофе"}
{"id":1,"amount":300,"category_id":1,"date":"2026-12-01","comment":"Обед и кофе","category_name":"Еда","type":"expense"}  -> HTTP 200

$ curl http://localhost:3001/transactions/1
{"id":1,"amount":300,"category_id":1,"date":"2026-12-01","comment":"Обед и кофе","category_name":"Еда","type":"expense"}  -> HTTP 200

$ curl -X DELETE http://localhost:3001/transactions/2
{"message":"Операция удалена"}  -> HTTP 200

$ curl -X DELETE http://localhost:3001/transactions/999
{"error":"Операция не найдена"}  -> HTTP 404

$ curl -X POST http://localhost:3001/transactions -H "Content-Type: application/json" -d {bad
{"error":"Некорректный JSON в теле запроса"}  -> HTTP 400

```
