'use client';

import { useRouter } from 'next/navigation';
import TransactionForm from '@/components/TransactionForm.js';

export default function AddPage() {
  const router = useRouter();

  return (
    <section className="panel">
      <h2>Новая операция</h2>
      <TransactionForm onSaved={() => router.push('/')} />
    </section>
  );
}
