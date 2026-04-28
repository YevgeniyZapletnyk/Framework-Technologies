let repository;

function getRepository() {
  if (!repository) {
    throw new Error('Task repository has not been initialized');
  }

  return repository;
}

function setTaskRepository(nextRepository) {
  repository = nextRepository;
}

async function getTasks(priority) {
  let tasks = await getRepository().findAll();

  if (priority) {
    tasks = tasks.filter(
      (task) => task.priority.toLowerCase() === priority.toLowerCase(),
    );
  }

  return tasks;
}

async function getTaskById(id) {
  return getRepository().findById(id);
}

async function createTask(data) {
  const newTask = {
    title: data.title,
    done: data.done ?? false,
    priority: data.priority,
    dueDate: data.dueDate ?? '',
    image: data.image ?? null,
  };

  return getRepository().create(newTask);
}

async function updateTask(id, data) {
  return getRepository().update(id, data);
}

async function deleteTask(id) {
  return getRepository().remove(id);
}

function streamTasks(priority) {
  return getRepository().streamByPriority(priority);
}

export default {
  getTasks,
  getTaskById,
  createTask,
  updateTask,
  deleteTask,
  streamTasks,
};

export { setTaskRepository };
