// Серверная валидация входных данных. Возвращает текст ошибки или null.

export const TYPES = ['income', 'expense'];

function isValidDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  return !Number.isNaN(new Date(value).getTime());
}

export function validateCategory(body) {
  if (typeof body?.name !== 'string' || body.name.trim() === '') {
    return 'Название категории обязательно';
  }
  if (!TYPES.includes(body.type)) {
    return "Тип должен быть 'income' или 'expense'";
  }
  return null;
}

export function validateTransaction(body) {
  if (typeof body?.amount !== 'number' || !Number.isFinite(body.amount) || body.amount <= 0) {
    return 'Сумма должна быть числом больше 0';
  }
  if (!Number.isInteger(body.category_id)) {
    return 'Не указана категория';
  }
  if (!isValidDate(body.date)) {
    return 'Дата должна быть в формате ГГГГ-ММ-ДД';
  }
  if (body.comment != null && typeof body.comment !== 'string') {
    return 'Комментарий должен быть строкой';
  }
  return null;
}

export function validateFilters({ type, from, to }) {
  if (type && !TYPES.includes(type)) return "Параметр type должен быть 'income' или 'expense'";
  if (from && !isValidDate(from)) return 'Параметр from должен быть датой ГГГГ-ММ-ДД';
  if (to && !isValidDate(to)) return 'Параметр to должен быть датой ГГГГ-ММ-ДД';
  return null;
}
