# Zen-Money: клиент

Запуск (сначала сервер, потом клиент):
1. `cd server && npm install && npm start` — сервер на `http://localhost:3001`.
2. Открыть `client/index.html` через Live Server (VS Code) или `npx serve client`. ES-модули не работают при открытии через `file://`.

Файлы: `js/api.js` — запросы к серверу, `js/ui.js` — отрисовка, `js/main.js` — точка входа и обработчики. Фильтры (категория, тип, даты) отправляются на сервер параметрами GET-запроса. В `localStorage` лежат только последний фильтр и тема.
