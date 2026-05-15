import { createTestApp, resetTestState } from '../helpers/test-app.js';

describe('auth integration', () => {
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

  it('registers, logs in, refreshes and logs out a user', async () => {
    const registerResponse = await app.inject({
      method: 'POST',
      url: '/auth/register',
      payload: {
        email: 'auth@example.com',
        password: 'password123',
      },
    });

    expect(registerResponse.statusCode).toBe(201);
    expect(registerResponse.json()).toMatchObject({
      message: 'Registered',
      user: { email: 'auth@example.com' },
    });

    const loginResponse = await app.inject({
      method: 'POST',
      url: '/auth/login',
      payload: {
        email: 'auth@example.com',
        password: 'password123',
      },
    });

    expect(loginResponse.statusCode).toBe(200);
    expect(loginResponse.json()).toMatchObject({
      message: 'Logged in',
      user: { email: 'auth@example.com' },
    });
    expect(loginResponse.headers['set-cookie']).toContain('refreshToken=');

    const refreshResponse = await app.inject({
      method: 'POST',
      url: '/auth/refresh',
      headers: {
        cookie: loginResponse.headers['set-cookie'],
      },
    });

    expect(refreshResponse.statusCode).toBe(200);
    expect(refreshResponse.json()).toMatchObject({
      message: 'Token refreshed',
    });

    const logoutResponse = await app.inject({
      method: 'POST',
      url: '/auth/logout',
      headers: {
        authorization: `Bearer ${loginResponse.json().accessToken}`,
        cookie: loginResponse.headers['set-cookie'],
      },
    });

    expect(logoutResponse.statusCode).toBe(204);
  });

  it('returns negative auth scenarios', async () => {
    await app.inject({
      method: 'POST',
      url: '/auth/register',
      payload: {
        email: 'auth@example.com',
        password: 'password123',
      },
    });

    const duplicateResponse = await app.inject({
      method: 'POST',
      url: '/auth/register',
      payload: {
        email: 'auth@example.com',
        password: 'password123',
      },
    });
    const invalidLoginResponse = await app.inject({
      method: 'POST',
      url: '/auth/login',
      payload: {
        email: 'auth@example.com',
        password: 'wrong-password',
      },
    });
    const invalidRefreshResponse = await app.inject({
      method: 'POST',
      url: '/auth/refresh',
    });

    expect(duplicateResponse.statusCode).toBe(409);
    expect(invalidLoginResponse.statusCode).toBe(401);
    expect(invalidRefreshResponse.statusCode).toBe(401);
  });

  it('supports versioned auth routes under /api/v1', async () => {
    const response = await app.inject({
      method: 'POST',
      url: '/api/v1/auth/register',
      payload: {
        email: 'v1@example.com',
        password: 'password123',
      },
    });

    expect(response.statusCode).toBe(201);
    expect(response.json().user.email).toBe('v1@example.com');
  });
});
