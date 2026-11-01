export function createTaskApi(client) {
  async function getTasks(filters = {}) {
    const response = await client.requestJson("/tasks", { query: filters });
    return { tasks: response.data, meta: response.meta };
  }

  async function toggleTask(id) {
    // Отправляем PATCH запрос с новым статусом
    return await client.requestJson(`/tasks/${id}`, {
      method: "PATCH",
      body: JSON.stringify({ completed: true })
    });
  }

  return { getTasks, toggleTask };
}