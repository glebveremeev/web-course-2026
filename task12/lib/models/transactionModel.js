import db from '../db.js';

const SELECT = `
  SELECT t.id, t.amount, t.category_id, t.date, t.comment,
         c.name AS category_name, c.type
  FROM transactions t
  JOIN categories c ON c.id = t.category_id`;

// Фильтрация происходит в SQL (WHERE), значения подставляются через ? (без SQL-инъекций)
export function getAll({ category_id, type, from, to }) {
  const conditions = [];
  const params = [];

  if (category_id) {
    conditions.push('t.category_id = ?');
    params.push(Number(category_id));
  }
  if (type) {
    conditions.push('c.type = ?');
    params.push(type);
  }
  if (from) {
    conditions.push('t.date >= ?');
    params.push(from);
  }
  if (to) {
    conditions.push('t.date <= ?');
    params.push(to);
  }

  const where = conditions.length > 0 ? ` WHERE ${conditions.join(' AND ')}` : '';
  return db.prepare(`${SELECT}${where} ORDER BY t.date DESC, t.id DESC`).all(...params);
}

export function getById(id) {
  return db.prepare(`${SELECT} WHERE t.id = ?`).get(id);
}

export function create({ amount, category_id, date, comment }) {
  const result = db
    .prepare('INSERT INTO transactions (amount, category_id, date, comment) VALUES (?, ?, ?, ?)')
    .run(amount, category_id, date, comment ?? null);
  return getById(result.lastInsertRowid);
}

export function update(id, { amount, category_id, date, comment }) {
  db.prepare('UPDATE transactions SET amount = ?, category_id = ?, date = ?, comment = ? WHERE id = ?').run(
    amount,
    category_id,
    date,
    comment ?? null,
    id
  );
  return getById(id);
}

// Возвращает true, если запись была удалена
export function remove(id) {
  return db.prepare('DELETE FROM transactions WHERE id = ?').run(id).changes > 0;
}
