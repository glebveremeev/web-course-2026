'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import * as api from '@/lib/clientApi.js';

const formatMoney = (value) => value.toFixed(2);

export default function HomePage() {
  const [transactions, setTransactions] = useState([]);
  const [categories, setCategories] = useState([]);
  const [filters, setFilters] = useState({ category_id: '', type: '', from: '', to: '' });
  const [message, setMessage] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    api
      .getCategories()
      .then(setCategories)
      .catch((error) => setMessage(error.message));
  }, []);

  // фильтры уходят на сервер параметрами запроса
  useEffect(() => {
    api
      .getTransactions(filters)
      .then((data) => {
        setTransactions(data);
        setMessage('');
      })
      .catch((error) => setMessage(error.message));
  }, [filters, reloadKey]);

  function changeFilter(name, value) {
    setFilters((prev) => ({ ...prev, [name]: value }));
  }

  async function handleDelete(id) {
    try {
      await api.deleteTransaction(id);
      setReloadKey((key) => key + 1);
    } catch (error) {
      setMessage(error.message);
    }
  }

  const sum = (type) => transactions.filter((t) => t.type === type).reduce((total, t) => total + t.amount, 0);
  const income = sum('income');
  const expense = sum('expense');

  return (
    <>
      {message && <p className="message message--error">{message}</p>}

      <section className="panel summary">
        <div>Доходы <strong className="income">{formatMoney(income)}</strong></div>
        <div>Расходы <strong className="expense">{formatMoney(expense)}</strong></div>
        <div>Баланс <strong>{formatMoney(income - expense)}</strong></div>
      </section>

      <section className="panel form">
        <select value={filters.category_id} onChange={(e) => changeFilter('category_id', e.target.value)}>
          <option value="">Все категории</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
        <select value={filters.type} onChange={(e) => changeFilter('type', e.target.value)}>
          <option value="">Все типы</option>
          <option value="expense">Расходы</option>
          <option value="income">Доходы</option>
        </select>
        <label>С <input type="date" value={filters.from} onChange={(e) => changeFilter('from', e.target.value)} /></label>
        <label>По <input type="date" value={filters.to} onChange={(e) => changeFilter('to', e.target.value)} /></label>
      </section>

      <ul className="list">
        {transactions.length === 0 && <li className="empty">Операций нет</li>}
        {transactions.map((t) => (
          <li key={t.id} className={`item item--${t.type}`}>
            <Link href={`/transaction/${t.id}`} className="item__info">
              <strong>
                {t.type === 'income' ? '+' : '−'}{formatMoney(t.amount)} · {t.category_name}
              </strong>
              <span>{t.date}{t.comment ? ` — ${t.comment}` : ''}</span>
            </Link>
            <button type="button" className="danger" onClick={() => handleDelete(t.id)}>Удалить</button>
          </li>
        ))}
      </ul>
    </>
  );
}
