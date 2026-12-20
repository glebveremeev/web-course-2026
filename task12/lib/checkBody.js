import * as categoryModel from '@/lib/models/categoryModel.js';
import { validateTransaction } from '@/lib/validators.js';

// Общая проверка тела запроса для POST и PUT. Возвращает текст ошибки или null.
export function checkTransactionBody(body) {
  const error = validateTransaction(body);
  if (error) return error;
  if (!categoryModel.findById(body.category_id)) return 'Категория с таким id не существует';
  return null;
}
