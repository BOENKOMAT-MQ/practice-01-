export function createTaskApi(client) {
  async function getTasks(filters = {}) {
    const response = await client.requestJson("/tasks", { query: filters });
    // Возвращаем объект с полями tasks и meta, как ожидает index.html
    return {
      tasks: response.data,
      meta: response.meta
    };
  }

  async function getTaskById(id) {
    const response = await client.requestJson(`/tasks/${id}`);
    return response.data;
  }

  return { getTasks, getTaskById };
}