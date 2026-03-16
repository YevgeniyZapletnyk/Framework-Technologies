const repository = require('#repositories/task.repository');

function getTasks(priority) {
  let tasks = repository.findAll();

  if (priority) {
    tasks = tasks.filter(
      (t) => t.priority.toLowerCase() === priority.toLowerCase(),
    );
  }

  return tasks;
}

function createTask(data) {
  const tasks = repository.findAll();
  const lastId = tasks.length ? tasks[tasks.length - 1].id : 0;

  const newTask = {
    id: lastId + 1,
    title: data.title,
    done: data.done ?? false,
    priority: data.priority,
  };

  repository.create(newTask);

  return newTask;
}

module.exports = {
  getTasks,
  createTask,
};
