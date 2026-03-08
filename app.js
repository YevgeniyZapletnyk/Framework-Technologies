const { createServer } = require("node:http");
const config = require("./config");

let TASKS = [
    { id: 1, title: "Learn Node.js", done: false, priority: "high" },
];

// логування
function log(level, method, path, status, message = "") {

    const time = new Date().toISOString();

    // якщо production — логувати тільки помилки
    if (config.NODE_ENV === "production" && status < 400) {
        return;
    }

    console.log(
        `time="${time}" level="${level}" method="${method}" path="${path}" message="${message}" status=${status}`
    );
}

const server = createServer((req, res) => {

    const method = req.method;
    const parsedUrl = new URL(req.url, `http://${req.headers.host}`);
    const pathname = parsedUrl.pathname;

    res.setHeader("Content-Type", "application/json; charset=utf-8");

    // ===== HEALTH
    if (method === "GET" && pathname === "/health") {

        res.statusCode = 200;

        log("INFO", method, pathname, 200, "Health check");

        return res.end(JSON.stringify({
            pid: process.pid,
            nodeVersion: process.version,
            platform: process.platform,
            uptime: process.uptime(),
            memoryUsage: process.memoryUsage()
        }));
    }

    // ===== GET TASKS
    if (method === "GET" && pathname === "/tasks") {

        const priority = parsedUrl.searchParams.get("priority");

        let results = [...TASKS];

        if (priority) {
            results = results.filter(
                (task) => task.priority.toLowerCase() === priority.toLowerCase()
            );
        }

        res.statusCode = 200;

        log("INFO", method, pathname, 200, "Get tasks");

        return res.end(JSON.stringify({
            count: results.length,
            items: results
        }));
    }

    // ===== POST TASK
    if (method === "POST" && pathname === "/tasks") {

        let body = "";

        req.on("data", chunk => body += chunk.toString());

        req.on("end", () => {

            try {

                const data = JSON.parse(body);

                if (!data.title || !data.priority) {

                    res.statusCode = 400;

                    log("ERROR", method, pathname, 400, "Validation failed");

                    return res.end(JSON.stringify({
                        error: "title і priority обов'язкові"
                    }));
                }

                const lastId = TASKS.length ? TASKS[TASKS.length - 1].id : 0;

                const newTask = {
                    id: lastId + 1,
                    title: data.title,
                    done: data.done ?? false,
                    priority: data.priority
                };

                TASKS.push(newTask);

                res.statusCode = 201;

                log("INFO", method, pathname, 201, "Task created");

                res.end(JSON.stringify({
                    message: "Created",
                    task: newTask
                }));

            } catch {

                res.statusCode = 400;

                log("ERROR", method, pathname, 400, "Invalid JSON");

                res.end(JSON.stringify({
                    error: "Invalid JSON"
                }));
            }

        });

        return;
    }

    // ===== PATCH TASK
    if (method === "PATCH" && pathname.startsWith("/tasks/")) {

        const id = parseInt(pathname.split("/")[2]);

        let body = "";

        req.on("data", chunk => body += chunk.toString());

        req.on("end", () => {

            const index = TASKS.findIndex(t => t.id === id);

            if (index === -1) {

                res.statusCode = 404;

                log("ERROR", method, pathname, 404, "Task not found");

                return res.end(JSON.stringify({
                    error: "Task not found"
                }));
            }

            try {

                const updates = JSON.parse(body);

                if ("id" in updates) {

                    res.statusCode = 400;

                    log("ERROR", method, pathname, 400, "Cannot change id");

                    return res.end(JSON.stringify({
                        error: "Cannot change id"
                    }));
                }

                TASKS[index] = { ...TASKS[index], ...updates };

                res.statusCode = 200;

                log("INFO", method, pathname, 200, "Task updated");

                res.end(JSON.stringify({
                    message: "Updated",
                    task: TASKS[index]
                }));

            } catch {

                res.statusCode = 400;

                log("ERROR", method, pathname, 400, "Invalid JSON");

                res.end(JSON.stringify({
                    error: "Invalid JSON"
                }));
            }

        });

        return;
    }

    // ===== DELETE
    if (method === "DELETE" && pathname.startsWith("/tasks/")) {

        const id = parseInt(pathname.split("/")[2]);

        const originalLength = TASKS.length;

        TASKS = TASKS.filter(t => t.id !== id);

        if (TASKS.length < originalLength) {

            res.statusCode = 200;

            log("INFO", method, pathname, 200, "Task deleted");

            return res.end(JSON.stringify({
                message: "Task deleted"
            }));
        }

        res.statusCode = 404;

        log("ERROR", method, pathname, 404, "Task not found");

        return res.end(JSON.stringify({
            error: "Task not found"
        }));
    }

    res.statusCode = 404;

    log("ERROR", method, pathname, 404, "Route not found");

    res.end(JSON.stringify({
        error: "Route not found"
    }));

});

server.listen(config.PORT, config.HOSTNAME, () => {
    console.log(`Server running at http://${config.HOSTNAME}:${config.PORT}`);
});

// graceful shutdown
function gracefulShutdown(signal) {

    console.log(`Received ${signal}`);

    server.close(() => {
        console.log("HTTP server closed");
        process.exit(0);
    });

    setTimeout(() => {
        console.error("Force shutdown");
        process.exit(1);
    }, 10000);
}

process.on("SIGINT", gracefulShutdown);
process.on("SIGTERM", gracefulShutdown);

// глобальні обробники
process.on("uncaughtException", (err) => {
    console.error("Uncaught Exception:", err);
    gracefulShutdown("uncaughtException");
});

process.on("unhandledRejection", (err) => {
    console.error("Unhandled Rejection:", err);
    gracefulShutdown("unhandledRejection");
});