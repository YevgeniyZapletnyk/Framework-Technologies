let service;

function getService() {
  if (!service) {
    throw new Error('Task service has not been initialized');
  }

  return service;
}

function createTaskService({ repository, cache }) {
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
    const newTask = {
      title: data.title,
      done: data.done ?? false,
      priority: data.priority,
      dueDate: data.dueDate ?? '',
      image: data.image ?? null,
    };

    const createdTask = await repository.create(newTask);
    await cache.invalidateItemsV2Lists();
    return createdTask;
  }

  async function updateTask(id, data) {
    const updatedTask = await repository.update(id, data);

    if (updatedTask) {
      await cache.invalidateItemsV2Lists();
    }

    return updatedTask;
  }

  async function deleteTask(id) {
    const deleted = await repository.remove(id);

    if (deleted) {
      await cache.invalidateItemsV2Lists();
    }

    return deleted;
  }

  function streamTasks(priority) {
    return repository.streamByPriority(priority);
  }

  return {
    getTasks,
    getTaskById,
    createTask,
    updateTask,
    deleteTask,
    streamTasks,
  };
}

function setTaskService(nextService) {
  service = nextService;
}

export default {
  getTasks(priority) {
    return getService().getTasks(priority);
  },
  getTaskById(id) {
    return getService().getTaskById(id);
  },
  createTask(data) {
    return getService().createTask(data);
  },
  updateTask(id, data) {
    return getService().updateTask(id, data);
  },
  deleteTask(id) {
    return getService().deleteTask(id);
  },
  streamTasks(priority) {
    return getService().streamTasks(priority);
  },
};

export { createTaskService, setTaskService };
