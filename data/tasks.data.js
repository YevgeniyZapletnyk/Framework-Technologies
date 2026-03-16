let TASKS = [{ id: 1, title: 'Learn Node.js', done: false, priority: 'high' }];

function getTasks() {
  return TASKS;
}

function setTasks(tasks) {
  TASKS = tasks;
}

module.exports = {
  getTasks,
  setTasks,
};
