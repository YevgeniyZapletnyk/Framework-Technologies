let TASKS = [
  {
    id: 1,
    title: 'Learn Node.js',
    done: false,
    priority: 'high',
  },
  {
    id: 2,
    title: 'Write lab report',
    done: false,
    priority: 'medium',
  },
];

function getTasks() {
  return TASKS;
}

function setTasks(tasks) {
  TASKS = tasks;
}

export { getTasks, setTasks };
