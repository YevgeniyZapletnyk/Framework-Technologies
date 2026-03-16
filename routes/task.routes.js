import controller from '#controllers/task.controller';

function taskRoutes(req, res, pathname) {
  if (req.method === 'GET' && pathname === '/tasks') {
    controller.getTasks(req, res);
    return true;
  }

  if (req.method === 'POST' && pathname === '/tasks') {
    controller.createTask(req, res);
    return true;
  }

  const parts = pathname.split('/');

  if (req.method === 'PATCH' && parts[1] === 'tasks' && parts.length === 3) {
    const id = parseInt(parts[2]);
    controller.updateTask(req, res, id);
    return true;
  }

  if (req.method === 'DELETE' && parts[1] === 'tasks' && parts.length === 3) {
    const id = parseInt(parts[2]);
    controller.deleteTask(req, res, id);
    return true;
  }

  return false;
}

export default taskRoutes;
