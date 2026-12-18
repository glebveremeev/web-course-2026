import express from 'express';
import cors from 'cors';
import './db.js'; // создаёт таблицы и стартовые категории
import categoriesRouter from './routes/categories.js';
import transactionsRouter from './routes/transactions.js';

const PORT = 3001;
const app = express();

app.use(cors());
app.use(express.json());

app.use('/categories', categoriesRouter);
app.use('/transactions', transactionsRouter);

// Неизвестный маршрут
app.use((req, res) => {
  res.status(404).json({ error: 'Маршрут не найден' });
});

// Ошибки (например, битый JSON в теле запроса)
app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Некорректный JSON в теле запроса' });
  }
  console.error(err);
  res.status(500).json({ error: 'Внутренняя ошибка сервера' });
});

app.listen(PORT, () => {
  console.log(`Сервер запущен: http://localhost:${PORT}`);
});
