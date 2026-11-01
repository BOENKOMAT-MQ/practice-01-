const STORAGE_KEY = "tip-js-practice-04:demo";

export function saveTasks(tasks) {
  try {
    const payload = { version: 1, tasks };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    return { ok: true };
  } catch (e) {
    return { ok: false, error: "Не удалось сохранить." };
  }
}

export function loadTasks(fallback) {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw === null) {
      return { ok: true, source: "initial", tasks: [...fallback] };
    }
    const parsed = JSON.parse(raw);
    if (parsed.version !== 1 || !Array.isArray(parsed.tasks)) {
      return { ok: false, source: "fallback", tasks: [...fallback], error: "Неверная схема." };
    }
    return { ok: true, source: "storage", tasks: parsed.tasks };
  } catch (e) {
    return { ok: false, source: "fallback", tasks: [...fallback], error: "Ошибка чтения." };
  }
}

export function removeSavedTasks() {
  try {
    localStorage.removeItem(STORAGE_KEY);
    return { ok: true };
  } catch (e) {
    return { ok: false, error: "Не удалось удалить." };
  }
}