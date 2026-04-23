import repository from '#repositories/task.repository';

async function getTasks(priority) {
  let tasks = await repository.findAll();

  if (priority) {
    tasks = tasks.filter(
      (task) => task.priority.toLowerCase() === priority.toLowerCase(),
    );
  }

  return tasks;
}

async function getTaskById(id) {
  return repository.findById(id);
}

async function createTask(data) {
  const tasks = await repository.findAll();
  const lastId = tasks.length > 0 ? tasks[tasks.length - 1].id : 0;

  const newTask = {
    id: lastId + 1,
    title: data.title,
    done: data.done ?? false,
    priority: data.priority,
    dueDate: data.dueDate ?? '',
    image: data.image ?? null,
  };

  return repository.create(newTask);
}

async function updateTask(id, data) {
  return repository.update(id, data);
}

async function deleteTask(id) {
  return repository.remove(id);
}

function streamTasks(priority) {
  return repository.streamByPriority(priority);
}

export default {
  getTasks,
  getTaskById,
  createTask,
  updateTask,
  deleteTask,
  streamTasks,
};
