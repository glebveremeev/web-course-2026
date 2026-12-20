// Небольшие помощники для route handlers

export function errorResponse(message, status) {
  return Response.json({ error: message }, { status });
}

// Читает JSON из тела запроса; при битом JSON возвращает null (дальше валидация вернёт 400)
export async function readJson(request) {
  try {
    return await request.json();
  } catch {
    return null;
  }
}

export function parseId(value) {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
}
