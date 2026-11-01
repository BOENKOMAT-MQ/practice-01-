export function validateTaskDraft(draft, tasks) {
  const errors = {};

  // --- Проверка и нормализация названия ---
  let normalizedTitle = "";
  if (typeof draft.title !== "string") {
    errors.title = "Название должно быть строкой.";
  } else {
    normalizedTitle = draft.title.trim();
    if (normalizedTitle.length < 1 || normalizedTitle.length > 100) {
      errors.title = "Название должно содержать от 1 до 100 символов.";
    }
  }

  // Если есть ошибки — возвращаем их
  if (Object.keys(errors).length > 0) {
    return { ok: false, errors };
  }

  // Успех
  return {
    ok: true,
    value: {
      id: draft.id,
      title: normalizedTitle,
      priority: draft.priority,
    },
    errors: {},
  };
}