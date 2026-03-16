import service from '#services/task.service';
import {
  validateCreateTask,
  validateUpdateTask,
} from '#validators/task.validator';
import log from '#utils/logger';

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

function updateTask(req, res, id) {
  let body = '';

  req.on('data', (chunk) => (body += chunk.toString()));

  req.on('end', () => {
    try {
      const data = JSON.parse(body);

      const valid = validateUpdateTask(data);

      if (!valid) {
        res.statusCode = 400;

        return res.end(
          JSON.stringify({
            error: 'Validation failed',
            details: validateUpdateTask.errors,
          }),
        );
      }

      const updatedTask = service.updateTask(id, data);

      if (!updatedTask) {
        res.statusCode = 404;
        return res.end(
          JSON.stringify({
            error: 'Task not found',
          }),
        );
      }

      res.statusCode = 200;

      log('INFO', req.method, `/tasks/${id}`, 200, 'Task updated');

      res.end(
        JSON.stringify({
          message: 'Updated',
          task: updatedTask,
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

function deleteTask(req, res, id) {
  const success = service.deleteTask(id);

  if (!success) {
    res.statusCode = 404;
    return res.end(
      JSON.stringify({
        error: 'Task not found',
      }),
    );
  }

  res.statusCode = 204;

  log('INFO', req.method, `/tasks/${id}`, 204, 'Task deleted');

  res.end();
}

export default {
  getTasks,
  createTask,
  updateTask,
  deleteTask,
};
