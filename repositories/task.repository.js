import { getTasks, setTasks } from '#data/tasks.data';

function findAll() {
  return getTasks();
}

function create(task) {
  const tasks = getTasks();
  tasks.push(task);
  setTasks(tasks);
}

function update(id, updates) {
  const tasks = getTasks();
  const index = tasks.findIndex((task) => task.id === id);

  if (index === -1) {
    return null;
  }

  tasks[index] = { ...tasks[index], ...updates };
  setTasks(tasks);

  return tasks[index];
}

function remove(id) {
  const tasks = getTasks();
  const updatedTasks = tasks.filter((task) => task.id !== id);

  if (tasks.length === updatedTasks.length) {
    return false;
  }

  setTasks(updatedTasks);
  return true;
}

export default {
  findAll,
  create,
  update,
  remove,
};
