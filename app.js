import { createServer } from 'node:http';
import config from '#config';
import taskRoutes from '#routes/task.routes';

const server = createServer((req, res) => {
  const parsedUrl = new URL(req.url, `http://${req.headers.host}`);
  const pathname = parsedUrl.pathname;

  res.setHeader('Content-Type', 'application/json; charset=utf-8');

  if (req.method === 'GET' && pathname === '/health') {
    res.statusCode = 200;

    return res.end(
      JSON.stringify({
        pid: process.pid,
        nodeVersion: process.version,
        platform: process.platform,
        uptime: process.uptime(),
        memoryUsage: process.memoryUsage(),
      }),
    );
  }

  const handled = taskRoutes(req, res, pathname);

  if (!handled) {
    res.statusCode = 404;

    res.end(
      JSON.stringify({
        error: 'Route not found',
      }),
    );
  }
});

server.listen(config.PORT, config.HOSTNAME, () => {
  console.log(`Server running at http://${config.HOSTNAME}:${config.PORT}`);
});
