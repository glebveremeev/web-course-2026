// Единое подключение к SQLite — импортируется во все route handlers
import Database from 'better-sqlite3';
import path from 'node:path';

// На Vercel файловая система только для чтения, писать можно лишь в /tmp
const dbPath = process.env.VERCEL ? '/tmp/database.sqlite' : path.join(process.cwd(), 'database.sqlite');

function createDb() {
  const db = new Database(dbPath);
  db.pragma('foreign_keys = ON');

  db.exec(`
    CREATE TABLE IF NOT EXISTS categories (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      type TEXT NOT NULL CHECK(type IN ('income', 'expense'))
    );

    CREATE TABLE IF NOT EXISTS transactions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      amount REAL NOT NULL,
      category_id INTEGER NOT NULL,
      date TEXT NOT NULL,
      comment TEXT,
      FOREIGN KEY (category_id) REFERENCES categories(id)
    );
  `);

  const { count } = db.prepare('SELECT COUNT(*) AS count FROM categories').get();
  if (count === 0) {
    const insert = db.prepare('INSERT INTO categories (name, type) VALUES (?, ?)');
    [
      ['Еда', 'expense'],
      ['Транспорт', 'expense'],
      ['Зарплата', 'income'],
    ].forEach(([name, type]) => insert.run(name, type));
  }

  return db;
}

// В режиме разработки модули перезагружаются — храним соединение в globalThis, чтобы не открывать его заново
const db = globalThis.__zenMoneyDb ?? createDb();
globalThis.__zenMoneyDb = db;

export default db;
