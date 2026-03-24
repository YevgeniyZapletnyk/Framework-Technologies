import repository from '#repositories/task.repository';

function getTasks(priority) {
  let tasks = repository.findAll();

  if (priority) {
    tasks = tasks.filter(
      (task) => task.priority.toLowerCase() === priority.toLowerCase(),
    );
  }

  return tasks;
}

function createTask(data) {
  const tasks = repository.findAll();
  const lastId = tasks.length > 0 ? tasks[tasks.length - 1].id : 0;

  const newTask = {
    id: lastId + 1,
    title: data.title,
    done: data.done ?? false,
    priority: data.priority,
  };

  repository.create(newTask);
  return newTask;
}

function updateTask(id, data) {
  return repository.update(id, data);
}

function deleteTask(id) {
  return repository.remove(id);
}

export default {
  getTasks,
  createTask,
  updateTask,
  deleteTask,
};
