import http from "http";

const tasks = [
  { id: 4, title: "Изучить fetch", completed: false, priority: "high" },
  { id: 13, title: "Сделать ПР5", completed: false, priority: "high" },
  { id: 34, title: "Отдохнуть", completed: false, priority: "high" },
  { id: 1, title: "Сделать ПР4", completed: true, priority: "low" }
];

const server = http.createServer((req, res) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Content-Type", "application/json");
  const url = new URL(req.url, "http://localhost");

  if (url.pathname === "/api/tasks" && req.method === "GET") {
    const completed = url.searchParams.get("completed");
    const priority = url.searchParams.get("priority");
    
    let filtered = tasks;
    if (completed !== null) filtered = filtered.filter(t => String(t.completed) === completed);
    if (priority !== null) filtered = filtered.filter(t => t.priority === priority);

    res.end(JSON.stringify({ data: filtered, meta: { total: filtered.length } }));
  } 
  else if (url.pathname.startsWith("/api/tasks/") && req.method === "GET") {
    const id = Number(url.pathname.split("/").pop());
    const task = tasks.find(t => t.id === id);
    if (task) {
      res.end(JSON.stringify({ data: task }));
    } else {
      res.statusCode = 404;
      res.end(JSON.stringify({ error: { code: "TASK_NOT_FOUND", message: "Not found" } }));
    }
  } 
  else {
    res.statusCode = 404;
    res.end(JSON.stringify({ error: { message: "Not found" } }));
  }
});

server.listen(5505, () => console.log("API запущено: http://127.0.0.1:5505/api/tasks"));