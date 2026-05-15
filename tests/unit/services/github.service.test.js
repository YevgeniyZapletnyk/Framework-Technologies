import githubService from '#services/github.service';

describe('github service', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('finds shared repos in v1 mode', async () => {
    const fetchSpy = vi
      .spyOn(global, 'fetch')
      .mockImplementation(async (url) => {
        if (url.includes('/contributors')) {
          return {
            ok: true,
            json: async () => [{ login: 'alice' }, { login: 'bob' }],
          };
        }

        if (url.includes('/users/alice/repos')) {
          return {
            ok: true,
            json: async () => [
              { full_name: 'org/app' },
              { full_name: 'org/shared' },
            ],
          };
        }

        return {
          ok: true,
          json: async () => [
            { full_name: 'org/shared' },
            { full_name: 'org/other' },
          ],
        };
      });

    await expect(githubService.findSharedReposV1('org/app')).resolves.toEqual([
      { repo: 'org/shared', sharedContributors: 2 },
      { repo: 'org/other', sharedContributors: 1 },
    ]);
    expect(fetchSpy).toHaveBeenCalled();
  });

  it('deduplicates contributor repos in v2 mode', async () => {
    vi.spyOn(global, 'fetch').mockImplementation(async (url) => {
      if (url.includes('/contributors')) {
        return {
          ok: true,
          json: async () => [{ login: 'alice' }],
        };
      }

      return {
        ok: true,
        json: async () => [
          { full_name: 'org/shared' },
          { full_name: 'org/shared' },
          { full_name: 'org/app' },
        ],
      };
    });

    await expect(githubService.findSharedReposV2('org/app')).resolves.toEqual([
      { repo: 'org/shared', sharedContributors: 1 },
    ]);
  });

  it('throws when github api responds with an error', async () => {
    vi.spyOn(global, 'fetch').mockResolvedValue({
      ok: false,
      status: 500,
    });

    await expect(githubService.findSharedReposV1('org/app')).rejects.toThrow(
      'GitHub API error: 500',
    );
  });
});
