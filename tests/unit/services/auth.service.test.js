import argon2 from 'argon2';
import { createAuthService } from '#services/auth.service';

describe('auth service', () => {
  it('returns null when user already exists during registration', async () => {
    const service = createAuthService({
      userRepository: {
        findByEmail: vi.fn().mockResolvedValue({ id: 1 }),
        create: vi.fn(),
      },
      tokenStore: {},
      signAccessToken: vi.fn(),
      signRefreshToken: vi.fn(),
    });

    await expect(
      service.register({ email: 'taken@example.com', password: 'secret123' }),
    ).resolves.toBeNull();
  });

  it('hashes password and returns sanitized user during registration', async () => {
    const create = vi.fn().mockResolvedValue({
      id: 7,
      email: 'new@example.com',
      password: 'hidden',
    });
    const hashSpy = vi
      .spyOn(argon2, 'hash')
      .mockResolvedValue('hashed-password');
    const service = createAuthService({
      userRepository: {
        findByEmail: vi.fn().mockResolvedValue(null),
        create,
      },
      tokenStore: {},
      signAccessToken: vi.fn(),
      signRefreshToken: vi.fn(),
    });

    await expect(
      service.register({ email: 'new@example.com', password: 'secret123' }),
    ).resolves.toEqual({
      id: 7,
      email: 'new@example.com',
    });
    expect(hashSpy).toHaveBeenCalledWith('secret123');
    expect(create).toHaveBeenCalledWith({
      email: 'new@example.com',
      password: 'hashed-password',
    });
  });

  it('returns session on valid login and stores refresh token', async () => {
    const verifySpy = vi.spyOn(argon2, 'verify').mockResolvedValue(true);
    const tokenStore = {
      setRefreshToken: vi.fn(),
    };
    const service = createAuthService({
      userRepository: {
        findByEmail: vi.fn().mockResolvedValue({
          id: 2,
          email: 'user@example.com',
          password: 'hash',
        }),
      },
      tokenStore,
      signAccessToken: vi.fn().mockResolvedValue('access-token'),
      signRefreshToken: vi.fn().mockResolvedValue('refresh-token'),
    });

    await expect(
      service.login({ email: 'user@example.com', password: 'secret123' }),
    ).resolves.toEqual({
      user: { id: 2, email: 'user@example.com' },
      accessToken: 'access-token',
      refreshToken: 'refresh-token',
    });
    expect(verifySpy).toHaveBeenCalledWith('hash', 'secret123');
    expect(tokenStore.setRefreshToken).toHaveBeenCalledWith(2, 'refresh-token');
  });

  it('returns null when login data is invalid', async () => {
    const verifySpy = vi.spyOn(argon2, 'verify').mockResolvedValue(false);
    const service = createAuthService({
      userRepository: {
        findByEmail: vi.fn().mockResolvedValue({
          id: 2,
          email: 'user@example.com',
          password: 'hash',
        }),
      },
      tokenStore: {
        setRefreshToken: vi.fn(),
      },
      signAccessToken: vi.fn(),
      signRefreshToken: vi.fn(),
    });

    await expect(
      service.login({ email: 'user@example.com', password: 'wrong' }),
    ).resolves.toBeNull();
    expect(verifySpy).toHaveBeenCalledWith('hash', 'wrong');
  });

  it('issues a new access token only for a valid refresh token', async () => {
    const signAccessToken = vi.fn().mockResolvedValue('new-access-token');
    const service = createAuthService({
      userRepository: {
        findById: vi.fn().mockResolvedValue({
          id: 2,
          email: 'user@example.com',
          password: 'hash',
        }),
      },
      tokenStore: {
        getRefreshToken: vi.fn().mockResolvedValue('refresh-token'),
      },
      signAccessToken,
      signRefreshToken: vi.fn(),
    });

    await expect(
      service.refresh({
        refreshToken: 'refresh-token',
        payload: { sub: '2' },
      }),
    ).resolves.toEqual({
      accessToken: 'new-access-token',
    });
    expect(signAccessToken).toHaveBeenCalledWith({
      id: 2,
      email: 'user@example.com',
    });
  });

  it('returns null when refresh token is invalid or user is missing', async () => {
    const service = createAuthService({
      userRepository: {
        findById: vi.fn().mockResolvedValue(null),
      },
      tokenStore: {
        getRefreshToken: vi.fn().mockResolvedValue('stored-refresh-token'),
      },
      signAccessToken: vi.fn(),
      signRefreshToken: vi.fn(),
    });

    await expect(
      service.refresh({
        refreshToken: 'other-refresh-token',
        payload: { sub: '2' },
      }),
    ).resolves.toBeNull();
    await expect(
      service.refresh({
        refreshToken: 'stored-refresh-token',
        payload: { sub: '2' },
      }),
    ).resolves.toBeNull();
  });

  it('blacklists access token and removes refresh token on logout', async () => {
    const tokenStore = {
      blacklistAccessToken: vi.fn(),
      deleteRefreshToken: vi.fn(),
    };
    const service = createAuthService({
      userRepository: {},
      tokenStore,
      signAccessToken: vi.fn(),
      signRefreshToken: vi.fn(),
    });

    const nowSeconds = Math.floor(Date.now() / 1000);
    await service.logout({
      accessTokenPayload: { jti: 'abc', exp: nowSeconds + 120 },
      refreshTokenPayload: { sub: '2' },
    });

    expect(tokenStore.blacklistAccessToken).toHaveBeenCalledWith(
      'abc',
      expect.any(Number),
    );
    expect(tokenStore.deleteRefreshToken).toHaveBeenCalledWith('2');
  });

  it('skips token store mutations when logout payload is incomplete', async () => {
    const tokenStore = {
      blacklistAccessToken: vi.fn(),
      deleteRefreshToken: vi.fn(),
    };
    const service = createAuthService({
      userRepository: {},
      tokenStore,
      signAccessToken: vi.fn(),
      signRefreshToken: vi.fn(),
    });

    await service.logout({});

    expect(tokenStore.blacklistAccessToken).not.toHaveBeenCalled();
    expect(tokenStore.deleteRefreshToken).not.toHaveBeenCalled();
  });
});
