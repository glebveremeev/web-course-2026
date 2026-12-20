// Запросы из браузера к собственному API (относительные пути — сервер тот же)

async function request(path, options = {}) {
  try {
    const response = await fetch(path, {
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
      throw new Error('Сервер недоступен');
    }
    throw error;
  }
}

export const getCategories = () => request('/api/categories');

export const createCategory = (category) =>
  request('/api/categories', { method: 'POST', body: JSON.stringify(category) });

export function getTransactions(filters = {}) {
  const params = new URLSearchParams();
  Object.entries(filters).forEach(([key, value]) => {
    if (value) params.set(key, value);
  });
  const query = params.toString();
  return request(query ? `/api/transactions?${query}` : '/api/transactions');
}

export const getTransaction = (id) => request(`/api/transactions/${id}`);

export const createTransaction = (data) =>
  request('/api/transactions', { method: 'POST', body: JSON.stringify(data) });

export const updateTransaction = (id, data) =>
  request(`/api/transactions/${id}`, { method: 'PUT', body: JSON.stringify(data) });

export const deleteTransaction = (id) => request(`/api/transactions/${id}`, { method: 'DELETE' });
