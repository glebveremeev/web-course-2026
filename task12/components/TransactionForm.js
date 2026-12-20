'use client';

import { useEffect, useState } from 'react';
import * as api from '@/lib/clientApi.js';

/**
 * Форма операции: создаёт новую (POST) или редактирует существующую (PUT, если передан initial).
 * @param {Object} props
 * @param {Object} [props.initial] - операция для редактирования
 * @param {() => void} props.onSaved - вызывается после успешного сохранения
 */
export default function TransactionForm({ initial, onSaved }) {
  const [categories, setCategories] = useState([]);
  const [type, setType] = useState(initial?.type ?? 'expense');
  const [amount, setAmount] = useState(initial?.amount ?? '');
  const [categoryId, setCategoryId] = useState(initial?.category_id ?? '');
  const [date, setDate] = useState(initial?.date ?? new Date().toISOString().slice(0, 10));
  const [comment, setComment] = useState(initial?.comment ?? '');
  const [message, setMessage] = useState('');

  useEffect(() => {
    api
      .getCategories()
      .then(setCategories)
      .catch((error) => setMessage(error.message));
  }, []);

  const typeCategories = categories.filter((category) => category.type === type);
  // если выбранная категория не подходит под тип — берём первую подходящую
  const selectedCategoryId = typeCategories.some((c) => c.id === Number(categoryId))
    ? Number(categoryId)
    : typeCategories[0]?.id;

  async function handleSubmit(event) {
    event.preventDefault();

    if (amount === '' || Number(amount) <= 0) return setMessage('Введите сумму больше 0');
    if (!selectedCategoryId) return setMessage('Выберите категорию');
    if (!date) return setMessage('Укажите дату');

    const data = {
      amount: Number(amount),
      category_id: selectedCategoryId,
      date,
      comment: comment.trim(),
    };

    try {
      if (initial) {
        await api.updateTransaction(initial.id, data);
      } else {
        await api.createTransaction(data);
      }
      setMessage('');
      onSaved();
    } catch (error) {
      setMessage(error.message);
    }
  }

  return (
    <form className="form" onSubmit={handleSubmit} noValidate>
      <input type="number" step="0.01" placeholder="Сумма" value={amount} onChange={(e) => setAmount(e.target.value)} />
      <select value={type} onChange={(e) => setType(e.target.value)}>
        <option value="expense">Расход</option>
        <option value="income">Доход</option>
      </select>
      <select value={selectedCategoryId ?? ''} onChange={(e) => setCategoryId(e.target.value)}>
        {typeCategories.map((category) => (
          <option key={category.id} value={category.id}>
            {category.name}
          </option>
        ))}
      </select>
      <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
      <input type="text" placeholder="Комментарий" value={comment} onChange={(e) => setComment(e.target.value)} />
      <button type="submit">{initial ? 'Сохранить' : 'Добавить'}</button>
      {message && <p className="message message--error">{message}</p>}
    </form>
  );
}
