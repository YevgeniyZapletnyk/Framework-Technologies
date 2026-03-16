const service = require('#services/task.service');
const { validateCreateTask } = require('#validators/task.validator');
const log = require('#utils/logger');

function getTasks(req, res) {
  const url = new URL(req.url, `http://${req.headers.host}`);
  const priority = url.searchParams.get('priority');

  const tasks = service.getTasks(priority);

  res.statusCode = 200;

  log('INFO', req.method, url.pathname, 200, 'Get tasks');

  res.end(
    JSON.stringify({
      count: tasks.length,
      items: tasks,
    }),
  );
}

function createTask(req, res) {
  let body = '';

  req.on('data', (chunk) => (body += chunk.toString()));

  req.on('end', () => {
    try {
      const data = JSON.parse(body);

      const valid = validateCreateTask(data);

      if (!valid) {
        res.statusCode = 400;

        return res.end(
          JSON.stringify({
            error: 'Validation failed',
            details: validateCreateTask.errors,
          }),
        );
      }

      const task = service.createTask(data);

      res.statusCode = 201;

      log('INFO', req.method, '/tasks', 201, 'Task created');

      res.end(
        JSON.stringify({
          message: 'Created',
          task,
        }),
      );
    } catch {
      res.statusCode = 400;

      res.end(
        JSON.stringify({
          error: 'Invalid JSON',
        }),
      );
    }
  });
}

module.exports = {
  getTasks,
  createTask,
};
