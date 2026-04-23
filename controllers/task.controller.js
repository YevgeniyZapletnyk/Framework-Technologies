import service from '#services/task.service';
import {
  emitCreated,
  emitUpdated,
  emitDeleted,
} from '#services/item-events.service';
import { ERROR_MESSAGES } from '#constants/index';
import { withImageUrl } from '#utils/image';

async function getTasks(request) {
  const tasks = await service.getTasks(request.query.priority);

  return {
    count: tasks.length,
    items: tasks.map((task) => withImageUrl(request, task)),
  };
}

async function createTask(request, reply) {
  const task = await service.createTask(request.body);
  const taskWithImageUrl = withImageUrl(request, task);

  emitCreated(taskWithImageUrl);

  return reply.status(201).send({
    message: 'Created',
    task: taskWithImageUrl,
  });
}

async function updateTask(request, reply) {
  const task = await service.updateTask(request.params.id, request.body);

  if (!task) {
    return reply.notFound(ERROR_MESSAGES.TASK_NOT_FOUND);
  }

  const taskWithImageUrl = withImageUrl(request, task);
  emitUpdated(taskWithImageUrl);

  return {
    message: 'Updated',
    task: taskWithImageUrl,
  };
}

async function deleteTask(request, reply) {
  const deleted = await service.deleteTask(request.params.id);

  if (!deleted) {
    return reply.notFound(ERROR_MESSAGES.TASK_NOT_FOUND);
  }

  emitDeleted(request.params.id);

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
