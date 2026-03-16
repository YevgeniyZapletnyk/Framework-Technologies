const { getTasks, setTasks } = require('#data/tasks.data');

function findAll() {
  return getTasks();
}

function findById(id) {
  return getTasks().find((t) => t.id === id);
}

function create(task) {
  const tasks = getTasks();
  tasks.push(task);
  setTasks(tasks);
}

function update(id, updates) {
  const tasks = getTasks();
  const index = tasks.findIndex((t) => t.id === id);

  if (index === -1) return null;

  tasks[index] = { ...tasks[index], ...updates };
  setTasks(tasks);

  return tasks[index];
}

function remove(id) {
  const tasks = getTasks();
  const newTasks = tasks.filter((t) => t.id !== id);

  if (tasks.length === newTasks.length) return false;

  setTasks(newTasks);
  return true;
}

module.exports = {
  findAll,
  findById,
  create,
  update,
  remove,
};
