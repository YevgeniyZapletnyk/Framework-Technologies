import fs from 'node:fs/promises';
import path from 'node:path';
import { createTestApp, resetTestState } from '../helpers/test-app.js';

describe('system integration', () => {
  let app;

  beforeAll(async () => {
    app = await createTestApp();
  });

  beforeEach(async () => {
    await resetTestState(app);
  });

  afterAll(async () => {
    await app?.close();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('serves health endpoints and backup download', async () => {
    const healthResponse = await app.inject({
      method: 'GET',
      url: '/health',
    });
    const detailsUnauthorized = await app.inject({
      method: 'GET',
      url: '/health/details',
    });
    const detailsAuthorized = await app.inject({
      method: 'GET',
      url: '/health/details',
      headers: {
        'x-api-key': process.env.ADMIN_API_KEY,
      },
    });

    await app.inject({
      method: 'POST',
      url: '/tasks',
      payload: {
        title: 'Backup source',
        priority: 'high',
      },
    });

    const backupDir = path.resolve(
      process.cwd(),
      process.env.APP_DATA_DIR,
      'backups',
    );
    const [backupFile] = await fs.readdir(backupDir);
    const backupTimestamp = backupFile.replace('.gz', '');

    const backupUnauthorized = await app.inject({
      method: 'GET',
      url: `/backups/${backupTimestamp}`,
    });
    const backupAuthorized = await app.inject({
      method: 'GET',
      url: `/backups/${backupTimestamp}`,
      headers: {
        'x-api-key': process.env.ADMIN_API_KEY,
      },
    });

    expect(healthResponse.statusCode).toBe(200);
    expect(healthResponse.json()).toEqual({ status: 'ok' });
    expect(detailsUnauthorized.statusCode).toBe(401);
    expect(detailsAuthorized.statusCode).toBe(200);
    expect(backupUnauthorized.statusCode).toBe(401);
    expect(backupAuthorized.statusCode).toBe(200);
    expect(backupAuthorized.headers['content-type']).toContain(
      'application/gzip',
    );
  });

  it('serves github endpoints in root and versioned APIs', async () => {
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
          { full_name: 'org/example' },
          { full_name: 'org/shared' },
        ],
      };
    });

    const rootResponse = await app.inject({
      method: 'GET',
      url: '/github/shared-repos?repo=org/example',
    });
    const v1Response = await app.inject({
      method: 'GET',
      url: '/api/v1/github/shared-repos?repo=org/example',
    });
    const v2Response = await app.inject({
      method: 'GET',
      url: '/api/v2/github/shared-repos?repo=org/example',
    });

    expect(rootResponse.statusCode).toBe(200);
    expect(v1Response.statusCode).toBe(200);
    expect(v2Response.statusCode).toBe(200);
    expect(v2Response.json()).toEqual({
      repo: 'org/example',
      results: [{ repo: 'org/shared', sharedContributors: 1 }],
    });
  });

  it('returns a custom 404 payload for unknown routes', async () => {
    const response = await app.inject({
      method: 'GET',
      url: '/missing-route',
    });

    expect(response.statusCode).toBe(404);
    expect(response.json().message).toBe('Route not found');
  });
});
