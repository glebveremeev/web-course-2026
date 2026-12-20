'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import * as api from '@/lib/clientApi.js';
import TransactionForm from '@/components/TransactionForm.js';

export default function TransactionPage() {
  const { id } = useParams(); // id из адреса /transaction/[id]
  const router = useRouter();
  const [transaction, setTransaction] = useState(null);
  const [message, setMessage] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    api
      .getTransaction(id)
      .then(setTransaction)
      .catch((error) => setMessage(error.message));
  }, [id, reloadKey]);

  async function handleDelete() {
    try {
      await api.deleteTransaction(id);
      router.push('/');
    } catch (error) {
      setMessage(error.message);
    }
  }

  if (message) {
    return (
      <section className="panel">
        <p className="message message--error">{message}</p>
        <Link href="/">← К списку</Link>
      </section>
    );
  }

  if (!transaction) return <p>Загрузка…</p>;

  return (
    <section className="panel">
      <h2>Операция №{transaction.id}</h2>

      {isEditing ? (
        <TransactionForm
          initial={transaction}
          onSaved={() => {
            setIsEditing(false);
            setReloadKey((key) => key + 1);
          }}
        />
      ) : (
        <dl className="details">
          <dt>Тип</dt><dd>{transaction.type === 'income' ? 'Доход' : 'Расход'}</dd>
          <dt>Категория</dt><dd>{transaction.category_name}</dd>
          <dt>Сумма</dt><dd>{transaction.amount.toFixed(2)}</dd>
          <dt>Дата</dt><dd>{transaction.date}</dd>
          <dt>Комментарий</dt><dd>{transaction.comment || '—'}</dd>
        </dl>
      )}

      <div className="form">
        <button type="button" className="secondary" onClick={() => setIsEditing(!isEditing)}>
          {isEditing ? 'Отмена' : 'Изменить'}
        </button>
        <button type="button" className="danger" onClick={handleDelete}>Удалить</button>
        <Link href="/">← К списку</Link>
      </div>
    </section>
  );
}
