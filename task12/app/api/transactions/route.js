import * as transactionModel from '@/lib/models/transactionModel.js';
import { validateFilters } from '@/lib/validators.js';
import { checkTransactionBody } from '@/lib/checkBody.js';
import { errorResponse, readJson } from '@/lib/http.js';

// GET /api/transactions?category_id=&type=&from=&to= — фильтрация происходит в SQL
export async function GET(request) {
  try {
    const filters = Object.fromEntries(new URL(request.url).searchParams);
    const error = validateFilters(filters);
    if (error) return errorResponse(error, 400);

    return Response.json(transactionModel.getAll(filters));
  } catch (error) {
    console.error(error);
    return errorResponse('Не удалось получить операции', 500);
  }
}

export async function POST(request) {
  try {
    const body = await readJson(request);
    const error = checkTransactionBody(body);
    if (error) return errorResponse(error, 400);

    return Response.json(transactionModel.create(body), { status: 201 });
  } catch (error) {
    console.error(error);
    return errorResponse('Не удалось создать операцию', 500);
  }
}
