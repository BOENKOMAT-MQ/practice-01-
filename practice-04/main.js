import { saveTasks, loadTasks, removeSavedTasks } from "./storage.js";
import { validateTaskDraft } from "./form-validation.js";

const form = document.getElementById("task-form");
const list = document.getElementById("task-list");
const resetBtn = document.getElementById("reset-btn");

let currentTasks = [];

function render() {
  list.replaceChildren();
  currentTasks.forEach((task) => {
    const li = document.createElement("li");
    li.textContent = `[${task.id}] ${task.title} — ${task.priority}`;
    list.appendChild(li);
  });
}

function loadAndRender() {
  const result = loadTasks([]);
  currentTasks = result.tasks;
  render();
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const formData = new FormData(form);

  const draft = {
    id: formData.get("id"),
    title: formData.get("title"),
    priority: formData.get("priority"),
  };

  // Валидация (в реальном ПР4 — с проверкой id и приоритета; здесь только название)
  const validation = validateTaskDraft(draft, currentTasks);
  if (!validation.ok) {
    alert(validation.errors.title || "Ошибка валидации");
    return;
  }

  const task = {
    id: Number(validation.value.id),
    title: validation.value.title,
    priority: validation.value.priority,
    completed: false,
  };

  currentTasks = [...currentTasks, task];
  saveTasks(currentTasks);   // ← запись в localStorage
  render();
  form.reset();
});

resetBtn.addEventListener("click", () => {
  removeSavedTasks();
  currentTasks = [];
  render();
});

// Старт: читаем из localStorage
loadAndRender();