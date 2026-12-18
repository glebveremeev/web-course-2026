import * as transactionModel from '../models/transactionModel.js';
import * as categoryModel from '../models/categoryModel.js';
import { validateTransaction, validateFilters } from '../validators.js';

function parseId(req) {
  const id = Number(req.params.id);
  return Number.isInteger(id) && id > 0 ? id : null;
}

// Общая проверка тела запроса для POST и PUT
function checkBody(body) {
  const error = validateTransaction(body);
  if (error) return error;
  if (!categoryModel.findById(body.category_id)) return 'Категория с таким id не существует';
  return null;
}

export function list(req, res) {
  try {
    const error = validateFilters(req.query);
    if (error) return res.status(400).json({ error });

    res.json(transactionModel.getAll(req.query));
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Не удалось получить операции' });
  }
}

export function getOne(req, res) {
  try {
    const id = parseId(req);
    if (!id) return res.status(400).json({ error: 'Некорректный id' });

    const transaction = transactionModel.getById(id);
    if (!transaction) return res.status(404).json({ error: 'Операция не найдена' });

    res.json(transaction);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Не удалось получить операцию' });
  }
}

export function create(req, res) {
  try {
    const error = checkBody(req.body);
    if (error) return res.status(400).json({ error });

    res.status(201).json(transactionModel.create(req.body));
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Не удалось создать операцию' });
  }
}

export function update(req, res) {
  try {
    const id = parseId(req);
    if (!id) return res.status(400).json({ error: 'Некорректный id' });
    if (!transactionModel.getById(id)) return res.status(404).json({ error: 'Операция не найдена' });

    const error = checkBody(req.body);
    if (error) return res.status(400).json({ error });

    res.json(transactionModel.update(id, req.body));
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Не удалось обновить операцию' });
  }
}

export function remove(req, res) {
  try {
    const id = parseId(req);
    if (!id) return res.status(400).json({ error: 'Некорректный id' });

    if (!transactionModel.remove(id)) return res.status(404).json({ error: 'Операция не найдена' });

    res.json({ message: 'Операция удалена' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Не удалось удалить операцию' });
  }
}
