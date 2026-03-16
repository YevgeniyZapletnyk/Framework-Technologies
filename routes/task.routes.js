const controller = require('#controllers/task.controller');

function taskRoutes(req, res, pathname) {
  if (req.method === 'GET' && pathname === '/tasks') {
    controller.getTasks(req, res);
    return true;
  }

  if (req.method === 'POST' && pathname === '/tasks') {
    controller.createTask(req, res);
    return true;
  }

  return false;
}

module.exports = taskRoutes;
