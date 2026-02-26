const { createServer } = require("node:http");

let TASKS = [
    { id: 1, title: "Learn Node.js", done: false, priority: "high" },
];

const PORT = process.env.PORT || 3000;
const HOSTNAME = process.env.HOSTNAME || "localhost";

const server = createServer((req, res) => {
    const method = req.method;
    const parsedUrl = new URL(req.url, `http://${req.headers.host}`);
    const pathname = parsedUrl.pathname;

    res.setHeader("Content-Type", "application/json; charset=utf-8");

    // ===== GET: список задач (+ фільтр по пріоритету)
    if (method === "GET" && pathname === "/tasks") {
        const priority = parsedUrl.searchParams.get("priority");

        let results = [...TASKS];

        if (priority) {
            results = results.filter(
                (task) => task.priority.toLowerCase() === priority.toLowerCase()
            );
        }

        res.statusCode = 200;
        return res.end(JSON.stringify({ count: results.length, items: results }));
    }

    // ===== POST: додати задачу
    if (method === "POST" && pathname === "/tasks") {
        let body = "";

        req.on("data", (chunk) => {
            body += chunk.toString();
        });

        req.on("end", () => {
            try {
                const data = JSON.parse(body);

                // валідація
                if (!data.title || !data.priority) {
                    res.statusCode = 400;
                    return res.end(
                        JSON.stringify({
                            error: "title і priority обов'язкові",
                        })
                    );
                }

                if (!["low", "medium", "high"].includes(data.priority)) {
                    res.statusCode = 400;
                    return res.end(
                        JSON.stringify({
                            error: "priority має бути low, medium або high",
                        })
                    );
                }

                const lastId =
                    TASKS.length > 0 ? TASKS[TASKS.length - 1].id : 0;

                const newTask = {
                    id: lastId + 1,
                    title: data.title,
                    done: data.done !== undefined ? data.done : false,
                    priority: data.priority,
                };

                TASKS.push(newTask);

                res.statusCode = 201;
                res.end(JSON.stringify({ message: "Created", task: newTask }));
            } catch {
                res.statusCode = 400;
                res.end(JSON.stringify({ error: "Invalid JSON" }));
            }
        });
        return;
    }

    // ===== PATCH: оновити задачу
    if (method === "PATCH" && pathname.startsWith("/tasks/")) {
        const id = parseInt(pathname.split("/")[2]);

        let body = "";
        req.on("data", (chunk) => (body += chunk.toString()));

        req.on("end", () => {
            const index = TASKS.findIndex((t) => t.id === id);

            if (index === -1) {
                res.statusCode = 404;
                return res.end(JSON.stringify({ error: "Task not found" }));
            }

            try {
                const updates = JSON.parse(body);

                if ("id" in updates) {
                    res.statusCode = 400;
                    return res.end(JSON.stringify({ error: "Cannot change id" }));
                }

                TASKS[index] = { ...TASKS[index], ...updates };

                res.statusCode = 200;
                res.end(
                    JSON.stringify({ message: "Updated", task: TASKS[index] })
                );
            } catch {
                res.statusCode = 400;
                res.end(JSON.stringify({ error: "Invalid JSON" }));
            }
        });
        return;
    }

    // ===== DELETE: видалити задачу
    if (method === "DELETE" && pathname.startsWith("/tasks/")) {
        const id = parseInt(pathname.split("/")[2]);

        const originalLength = TASKS.length;
        TASKS = TASKS.filter((t) => t.id !== id);

        if (TASKS.length < originalLength) {
            res.statusCode = 200;
            return res.end(JSON.stringify({ message: "Task deleted" }));
        }

        res.statusCode = 404;
        return res.end(JSON.stringify({ error: "Task not found" }));
    }

    res.statusCode = 404;
    res.end(JSON.stringify({ error: "Route not found" }));
});

server.listen(PORT, HOSTNAME, () => {
    console.log(`Server running at http://${HOSTNAME}:${PORT}/`);
});