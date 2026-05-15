import { Readable } from 'node:stream';
import taskServiceModule, {
  createTaskService,
  setTaskService,
} from '#services/task.service';

describe('task service', () => {
  it('filters tasks by priority without changing repository contract', async () => {
    const repository = {
      findAll: vi.fn().mockResolvedValue([
        { id: 1, priority: 'low' },
        { id: 2, priority: 'HIGH' },
      ]),
    };
    const cache = {
      invalidateItemsV2Lists: vi.fn(),
    };
    const service = createTaskService({ repository, cache });

    await expect(service.getTasks('high')).resolves.toEqual([
      { id: 2, priority: 'HIGH' },
    ]);
  });

  it('creates task with defaults and invalidates cache', async () => {
    const repository = {
      create: vi.fn().mockResolvedValue({ id: 5, title: 'Task' }),
    };
    const cache = {
      invalidateItemsV2Lists: vi.fn(),
    };
    const service = createTaskService({ repository, cache });

    const result = await service.createTask({
      title: 'Task',
      priority: 'medium',
    });

    expect(repository.create).toHaveBeenCalledWith({
      title: 'Task',
      done: false,
      priority: 'medium',
      dueDate: '',
      image: null,
    });
    expect(cache.invalidateItemsV2Lists).toHaveBeenCalledTimes(1);
    expect(result).toEqual({ id: 5, title: 'Task' });
  });

  it('invalidates cache only when update succeeds', async () => {
    const repository = {
      update: vi
        .fn()
        .mockResolvedValueOnce(null)
        .mockResolvedValueOnce({ id: 1, done: true }),
    };
    const cache = {
      invalidateItemsV2Lists: vi.fn(),
    };
    const service = createTaskService({ repository, cache });

    await expect(service.updateTask(1, { done: true })).resolves.toBeNull();
    await expect(service.updateTask(1, { done: true })).resolves.toEqual({
      id: 1,
      done: true,
    });
    expect(cache.invalidateItemsV2Lists).toHaveBeenCalledTimes(1);
  });

  it('invalidates cache only when delete succeeds', async () => {
    const repository = {
      remove: vi.fn().mockResolvedValueOnce(false).mockResolvedValueOnce(true),
    };
    const cache = {
      invalidateItemsV2Lists: vi.fn(),
    };
    const service = createTaskService({ repository, cache });

    await expect(service.deleteTask(10)).resolves.toBe(false);
    await expect(service.deleteTask(10)).resolves.toBe(true);
    expect(cache.invalidateItemsV2Lists).toHaveBeenCalledTimes(1);
  });

  it('delegates stream creation to repository', () => {
    const stream = Readable.from([]);
    const repository = {
      streamByPriority: vi.fn().mockReturnValue(stream),
    };
    const cache = {
      invalidateItemsV2Lists: vi.fn(),
    };
    const service = createTaskService({ repository, cache });

    expect(service.streamTasks('low')).toBe(stream);
    expect(repository.streamByPriority).toHaveBeenCalledWith('low');
  });

  it('exposes the initialized singleton wrapper', async () => {
    const service = {
      getTasks: vi.fn().mockResolvedValue([{ id: 1 }]),
      getTaskById: vi.fn().mockResolvedValue({ id: 1 }),
      createTask: vi.fn().mockResolvedValue({ id: 1 }),
      updateTask: vi.fn().mockResolvedValue({ id: 1, done: true }),
      deleteTask: vi.fn().mockResolvedValue(true),
      streamTasks: vi.fn().mockReturnValue('stream'),
    };
    setTaskService(service);

    await expect(taskServiceModule.getTasks()).resolves.toEqual([{ id: 1 }]);
    await expect(taskServiceModule.getTaskById(1)).resolves.toEqual({ id: 1 });
    await expect(taskServiceModule.createTask({})).resolves.toEqual({ id: 1 });
    await expect(taskServiceModule.updateTask(1, {})).resolves.toEqual({
      id: 1,
      done: true,
    });
    await expect(taskServiceModule.deleteTask(1)).resolves.toBe(true);
    expect(taskServiceModule.streamTasks()).toBe('stream');
  });
});
