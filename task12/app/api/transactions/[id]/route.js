import * as transactionModel from '@/lib/models/transactionModel.js';
import { checkTransactionBody } from '@/lib/checkBody.js';
import { errorResponse, readJson, parseId } from '@/lib/http.js';

export async function GET(request, { params }) {
  try {
    const id = parseId((await params).id);
    if (!id) return errorResponse('Некорректный id', 400);

    const transaction = transactionModel.getById(id);
    if (!transaction) return errorResponse('Операция не найдена', 404);

    return Response.json(transaction);
  } catch (error) {
    console.error(error);
    return errorResponse('Не удалось получить операцию', 500);
  }
}

export async function PUT(request, { params }) {
  try {
    const id = parseId((await params).id);
    if (!id) return errorResponse('Некорректный id', 400);
    if (!transactionModel.getById(id)) return errorResponse('Операция не найдена', 404);

    const body = await readJson(request);
    const error = checkTransactionBody(body);
    if (error) return errorResponse(error, 400);

    return Response.json(transactionModel.update(id, body));
  } catch (error) {
    console.error(error);
    return errorResponse('Не удалось обновить операцию', 500);
  }
}

export async function DELETE(request, { params }) {
  try {
    const id = parseId((await params).id);
    if (!id) return errorResponse('Некорректный id', 400);

    if (!transactionModel.remove(id)) return errorResponse('Операция не найдена', 404);

    return Response.json({ message: 'Операция удалена' });
  } catch (error) {
    console.error(error);
    return errorResponse('Не удалось удалить операцию', 500);
  }
}
