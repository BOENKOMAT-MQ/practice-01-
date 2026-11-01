import http from "http";

// Набор задач
const tasks = [
  { id: 4, title: "Изучить fetch", completed: false, priority: "high" },
  { id: 13, title: "Сделать ПР5", completed: false, priority: "high" },
  { id: 34, title: "Отдохнуть", completed: false, priority: "high" },
  { id: 1, title: "Сделать ПР4", completed: true, priority: "low" }
];

const server = http.createServer((req, res) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  res.setHeader("Access-Control-Allow-Methods", "GET, PATCH, OPTIONS");
  res.setHeader("Content-Type", "application/json");

  const url = new URL(req.url, "http://localhost");

  // Обработка preflight (CORS)
  if (req.method === "OPTIONS") {
    res.end();
    return;
  }

  // GET /api/tasks (с фильтрами)
  if (url.pathname === "/api/tasks" && req.method === "GET") {
    const completed = url.searchParams.get("completed");
    let filtered = tasks;
    if (completed !== null) {
      filtered = filtered.filter(t => String(t.completed) === completed);
    }
    res.end(JSON.stringify({ data: filtered, meta: { total: filtered.length } }));
  } 
  
  // PATCH /api/tasks/:id (изменение)
  else if (url.pathname.startsWith("/api/tasks/") && req.method === "PATCH") {
    const id = Number(url.pathname.split("/").pop());
    let body = "";
    req.on("data", chunk => { body += chunk.toString(); });
    req.on("end", () => {
      const changes = JSON.parse(body);
      const task = tasks.find(t => t.id === id);
      if (task) {
        Object.assign(task, changes);
        res.end(JSON.stringify({ data: task }));
      } else {
        res.statusCode = 404;
        res.end(JSON.stringify({ error: "Not found" }));
      }
    });
  }
  
  else {
    res.statusCode = 404;
    res.end(JSON.stringify({ error: "Not found" }));
  }
});

server.listen(5505, () => console.log("API запущено: http://127.0.0.1:5505/api/tasks"));