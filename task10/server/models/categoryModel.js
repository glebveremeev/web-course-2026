import db from '../db.js';

export function getAll() {
  return db.prepare('SELECT id, name, type FROM categories ORDER BY id').all();
}

export function findById(id) {
  return db.prepare('SELECT id, name, type FROM categories WHERE id = ?').get(id);
}

export function create({ name, type }) {
  const result = db.prepare('INSERT INTO categories (name, type) VALUES (?, ?)').run(name.trim(), type);
  return findById(result.lastInsertRowid);
}
