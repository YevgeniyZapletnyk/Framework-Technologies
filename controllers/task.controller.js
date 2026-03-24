import service from '#services/task.service';
import { ERROR_MESSAGES } from '#constants/index';

async function getTasks(request) {
  const tasks = service.getTasks(request.query.priority);

  return {
    count: tasks.length,
    items: tasks,
  };
}

async function createTask(request, reply) {
  const task = service.createTask(request.body);

  return reply.status(201).send({
    message: 'Created',
    task,
  });
}

async function updateTask(request, reply) {
  const task = service.updateTask(request.params.id, request.body);

  if (!task) {
    return reply.notFound(ERROR_MESSAGES.TASK_NOT_FOUND);
  }

  return {
    message: 'Updated',
    task,
  };
}

async function deleteTask(request, reply) {
  const deleted = service.deleteTask(request.params.id);

  if (!deleted) {
    return reply.notFound(ERROR_MESSAGES.TASK_NOT_FOUND);
  }

  return reply.send({
    message: 'Task removed',
  });
}

export default {
  getTasks,
  createTask,
  updateTask,
  deleteTask,
};
