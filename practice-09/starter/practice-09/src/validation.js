import { ApiError } from './errors.js';

export function parsePositiveId(raw) {
  if (typeof raw !== 'string' || !/^[1-9]\d*$/.test(raw)) return null;
  const value = Number(raw);
  return Number.isSafeInteger(value) ? value : null;
}

export function parseFilters(searchParams) {
  const allowed = new Set(['completed', 'priority', 'categoryId', 'q']);
  const result = { completed: null, priority: null, categoryId: null, q: '' };

  for (const name of searchParams.keys()) {
    if (!allowed.has(name)) throw new ApiError(400, 'INVALID_QUERY', `Неизвестный параметр: ${name}`);
    if (searchParams.getAll(name).length > 1) throw new ApiError(400, 'INVALID_QUERY', `Повтор параметра: ${name}`);
  }

  const completed = searchParams.get('completed');
  if (completed !== null) {
    if (!['true', 'false'].includes(completed)) throw new ApiError(400, 'INVALID_QUERY', 'completed должен быть true или false');
    result.completed = completed === 'true';
  }

  const priority = searchParams.get('priority');
  if (priority !== null) {
    if (!['low', 'medium', 'high'].includes(priority)) throw new ApiError(400, 'INVALID_QUERY', 'Неверный приоритет');
    result.priority = priority;
  }

  const categoryId = searchParams.get('categoryId');
  if (categoryId !== null) {
    const parsed = parsePositiveId(categoryId);
    if (parsed === null) throw new ApiError(400, 'INVALID_QUERY', 'categoryId должен быть положительным целым');
    result.categoryId = parsed;
  }

  const q = searchParams.get('q');
  if (q !== null) {
    const trimmed = q.trim();
    if (trimmed.length > 100) throw new ApiError(400, 'INVALID_QUERY', 'q не должен быть длиннее 100 символов');
    result.q = trimmed;
  }

  return result;
}