import { createReferenceService } from '#services/reference.service';

describe('reference service', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('returns cached reference data without network call', async () => {
    const fetchSpy = vi.spyOn(global, 'fetch');
    const service = createReferenceService({
      cache: {
        getReferenceData: vi
          .fn()
          .mockResolvedValue([{ id: 1, name: 'high', maxDays: 1 }]),
        setReferenceData: vi.fn(),
      },
    });

    await expect(service.getPriorityDetails('high')).resolves.toEqual({
      priorityReferenceId: 1,
      priorityName: 'high',
      maxDays: 1,
    });
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('fetches and caches reference data on cache miss', async () => {
    const setReferenceData = vi.fn();
    vi.spyOn(global, 'fetch').mockResolvedValue({
      ok: true,
      json: vi.fn().mockResolvedValue([{ id: 2, name: 'medium', maxDays: 3 }]),
    });
    const service = createReferenceService({
      cache: {
        getReferenceData: vi.fn().mockResolvedValue(null),
        setReferenceData,
      },
    });

    await expect(service.getPriorityDetails('medium')).resolves.toEqual({
      priorityReferenceId: 2,
      priorityName: 'medium',
      maxDays: 3,
    });
    expect(setReferenceData).toHaveBeenCalledWith([
      { id: 2, name: 'medium', maxDays: 3 },
    ]);
  });

  it('returns empty reference details when external data cannot be loaded', async () => {
    vi.useFakeTimers();
    vi.spyOn(global, 'fetch').mockRejectedValue(new Error('network error'));
    const service = createReferenceService({
      cache: {
        getReferenceData: vi.fn().mockResolvedValue(null),
        setReferenceData: vi.fn(),
      },
    });

    const pending = service.getPriorityDetails('high');
    await vi.runAllTimersAsync();

    await expect(pending).resolves.toEqual({
      priorityReferenceId: null,
      priorityName: null,
      maxDays: null,
    });
    vi.useRealTimers();
  });

  it('returns empty reference details when priority is not found', async () => {
    const service = createReferenceService({
      cache: {
        getReferenceData: vi
          .fn()
          .mockResolvedValue([{ id: 1, name: 'low', maxDays: 7 }]),
        setReferenceData: vi.fn(),
      },
    });

    await expect(service.getPriorityDetails('urgent')).resolves.toEqual({
      priorityReferenceId: null,
      priorityName: null,
      maxDays: null,
    });
  });
});
