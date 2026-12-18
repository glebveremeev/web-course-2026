// MODEL (доступ к данным): все запросы к серверу

const API_URL = 'http://localhost:3001';

// Общая функция запроса: при ошибке сервера бросает Error с понятным текстом
async function request(path, options = {}) {
  try {
    const response = await fetch(`${API_URL}${path}`, {
      headers: { 'Content-Type': 'application/json' },
      ...options,
    });

    const data = await response.json().catch(() => null);

    if (!response.ok) {
      throw new Error(data?.error ?? `Ошибка сервера (${response.status})`);
    }
    return data;
  } catch (error) {
    if (error instanceof TypeError) {
      throw new Error('Сервер недоступен. Запущен ли он на порту 3001?');
    }
    throw error;
  }
}

export async function getCategories() {
  return request('/categories');
}

export async function createCategory(category) {
  return request('/categories', { method: 'POST', body: JSON.stringify(category) });
}

// Фильтры уходят на сервер параметрами запроса
export async function getTransactions(filters = {}) {
  const params = new URLSearchParams();
  Object.entries(filters).forEach(([key, value]) => {
    if (value) params.set(key, value);
  });
  const query = params.toString();
  return request(query ? `/transactions?${query}` : '/transactions');
}

export async function createTransaction(transaction) {
  return request('/transactions', { method: 'POST', body: JSON.stringify(transaction) });
}

export async function updateTransaction(id, transaction) {
  return request(`/transactions/${id}`, { method: 'PUT', body: JSON.stringify(transaction) });
}

export async function deleteTransaction(id) {
  return request(`/transactions/${id}`, { method: 'DELETE' });
}
