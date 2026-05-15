import fs from 'node:fs/promises';
import path from 'node:path';
import { createMultipartPayload } from '../helpers/multipart.js';
import { startReferenceServer } from '../helpers/reference-server.js';
import { registerAndLogin } from '../helpers/auth.js';
import { createTestApp, resetTestState } from '../helpers/test-app.js';

describe('items and tasks integration', () => {
  let app;
  let referenceServer;

  beforeAll(async () => {
    referenceServer = await startReferenceServer();
    app = await createTestApp();
  });

  beforeEach(async () => {
    await resetTestState(app);
  });

  afterAll(async () => {
    await app?.close();
    await referenceServer?.close();
  });

  it('works with tasks CRUD and validation', async () => {
    const createResponse = await app.inject({
      method: 'POST',
      url: '/tasks',
      payload: {
        title: 'Task from tasks route',
        priority: 'high',
      },
    });

    expect(createResponse.statusCode).toBe(201);

    const listResponse = await app.inject({
      method: 'GET',
      url: '/tasks?priority=high',
    });
    const updateResponse = await app.inject({
      method: 'PATCH',
      url: `/tasks/${createResponse.json().task.id}`,
      payload: {
        done: true,
      },
    });
    const deleteResponse = await app.inject({
      method: 'DELETE',
      url: `/tasks/${createResponse.json().task.id}`,
    });
    const missingResponse = await app.inject({
      method: 'PATCH',
      url: '/tasks/9999',
      payload: {
        done: true,
      },
    });

    expect(listResponse.statusCode).toBe(200);
    expect(listResponse.json().count).toBe(1);
    expect(updateResponse.statusCode).toBe(200);
    expect(deleteResponse.statusCode).toBe(200);
    expect(missingResponse.statusCode).toBe(404);
  });

  it('works with items flow including auth, import, export, stream and upload', async () => {
    const { accessToken } = await registerAndLogin(app);

    const createItemResponse = await app.inject({
      method: 'POST',
      url: '/items',
      headers: {
        authorization: `Bearer ${accessToken}`,
      },
      payload: {
        title: 'Protected item',
        priority: 'medium',
      },
    });

    expect(createItemResponse.statusCode).toBe(201);
    const createdItemId = createItemResponse.json().item.id;

    const listResponse = await app.inject({
      method: 'GET',
      url: '/items',
    });
    const detailsResponse = await app.inject({
      method: 'GET',
      url: `/items/${createdItemId}/details`,
    });
    const exportResponse = await app.inject({
      method: 'GET',
      url: '/items/export?transform=true',
    });
    const streamResponse = await app.inject({
      method: 'GET',
      url: '/items/stream',
    });

    expect(listResponse.statusCode).toBe(200);
    expect(detailsResponse.statusCode).toBe(200);
    expect(detailsResponse.json()).toMatchObject({
      id: createdItemId,
      priorityReferenceId: 2,
      priorityName: 'medium',
      maxDays: 3,
    });
    expect(exportResponse.statusCode).toBe(200);
    expect(exportResponse.body).toContain('isOverdue');
    expect(streamResponse.statusCode).toBe(200);
    expect(streamResponse.body).toContain('"event"');

    const jsonImport = createMultipartPayload({
      filename: 'items.json',
      contentType: 'application/json',
      content: JSON.stringify([
        { title: 'Imported one', priority: 'low', dueDate: '' },
        { title: '', priority: 'low', dueDate: '' },
      ]),
    });
    const importResponse = await app.inject({
      method: 'POST',
      url: '/items/import',
      headers: {
        authorization: `Bearer ${accessToken}`,
        ...jsonImport.headers,
      },
      payload: jsonImport.body,
    });

    expect(importResponse.statusCode).toBe(200);
    expect(importResponse.json()).toMatchObject({
      imported: 1,
      rejected: 1,
    });

    const imageUpload = createMultipartPayload({
      filename: 'image.png',
      contentType: 'image/png',
      content: Buffer.from('89504e470d0a1a0a', 'hex'),
    });
    const uploadResponse = await app.inject({
      method: 'POST',
      url: `/items/${createdItemId}/image`,
      headers: {
        authorization: `Bearer ${accessToken}`,
        ...imageUpload.headers,
      },
      payload: imageUpload.body,
    });

    expect(uploadResponse.statusCode).toBe(200);
    expect(uploadResponse.json().item.image).toContain('/uploads/');

    const uploadPath = path.resolve(
      process.cwd(),
      process.env.UPLOADS_DIR,
      String(createdItemId),
      'image.png',
    );
    await expect(fs.access(uploadPath)).resolves.toBeUndefined();
  });

  it('returns negative scenarios for protected and invalid item operations', async () => {
    const unauthorizedCreate = await app.inject({
      method: 'POST',
      url: '/items',
      payload: {
        title: 'No auth',
        priority: 'low',
      },
    });
    const notFoundGet = await app.inject({
      method: 'GET',
      url: '/items/9999',
    });

    expect(unauthorizedCreate.statusCode).toBe(401);
    expect(notFoundGet.statusCode).toBe(404);
  });

  it('supports versioned routes for v1 and v2 without listening on a network port', async () => {
    const createTaskResponse = await app.inject({
      method: 'POST',
      url: '/api/v1/tasks',
      payload: {
        title: 'Versioned task',
        priority: 'low',
      },
    });
    const v1ItemsResponse = await app.inject({
      method: 'GET',
      url: '/api/v1/items',
    });
    const v2ItemsResponse = await app.inject({
      method: 'GET',
      url: '/api/v2/items?page=1&limit=5',
    });

    expect(app.server.listening).toBe(false);
    expect(createTaskResponse.statusCode).toBe(201);
    expect(v1ItemsResponse.statusCode).toBe(200);
    expect(v2ItemsResponse.statusCode).toBe(200);
    expect(v2ItemsResponse.json().meta).toMatchObject({
      page: 1,
      limit: 5,
    });
  });
});
