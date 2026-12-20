import * as categoryModel from '@/lib/models/categoryModel.js';
import { validateCategory } from '@/lib/validators.js';
import { errorResponse, readJson } from '@/lib/http.js';

export async function GET() {
  try {
    return Response.json(categoryModel.getAll());
  } catch (error) {
    console.error(error);
    return errorResponse('Не удалось получить категории', 500);
  }
}

export async function POST(request) {
  try {
    const body = await readJson(request);
    const error = validateCategory(body);
    if (error) return errorResponse(error, 400);

    return Response.json(categoryModel.create(body), { status: 201 });
  } catch (error) {
    console.error(error);
    return errorResponse('Не удалось создать категорию', 500);
  }
}
