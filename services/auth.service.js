import argon2 from 'argon2';

let service;

function getService() {
  if (!service) {
    throw new Error('Auth service has not been initialized');
  }

  return service;
}

function sanitizeUser(user) {
  if (!user) {
    return null;
  }

  return {
    id: user.id,
    email: user.email,
  };
}

function createAuthService({
  userRepository,
  tokenStore,
  signAccessToken,
  signRefreshToken,
}) {
  async function register({ email, password }) {
    const existingUser = await userRepository.findByEmail(email);

    if (existingUser) {
      return null;
    }

    const passwordHash = await argon2.hash(password);
    const createdUser = await userRepository.create({
      email,
      password: passwordHash,
    });

    return sanitizeUser(createdUser);
  }

  async function login({ email, password }) {
    const user = await userRepository.findByEmail(email);

    if (!user) {
      return null;
    }

    const isValidPassword = await argon2.verify(user.password, password);

    if (!isValidPassword) {
      return null;
    }

    const sanitizedUser = sanitizeUser(user);
    const accessToken = await signAccessToken(sanitizedUser);
    const refreshToken = await signRefreshToken(sanitizedUser);

    await tokenStore.setRefreshToken(sanitizedUser.id, refreshToken);

    return {
      user: sanitizedUser,
      accessToken,
      refreshToken,
    };
  }

  async function refresh({ refreshToken, payload }) {
    const storedRefreshToken = await tokenStore.getRefreshToken(payload.sub);

    if (!storedRefreshToken || storedRefreshToken !== refreshToken) {
      return null;
    }

    const user = await userRepository.findById(Number(payload.sub));

    if (!user) {
      return null;
    }

    return {
      accessToken: await signAccessToken(sanitizeUser(user)),
    };
  }

  async function logout({ accessTokenPayload, refreshTokenPayload }) {
    if (accessTokenPayload?.jti && accessTokenPayload?.exp) {
      const ttlSeconds = Math.max(
        accessTokenPayload.exp - Math.floor(Date.now() / 1000),
        1,
      );

      await tokenStore.blacklistAccessToken(accessTokenPayload.jti, ttlSeconds);
    }

    if (refreshTokenPayload?.sub) {
      await tokenStore.deleteRefreshToken(refreshTokenPayload.sub);
    }
  }

  return {
    register,
    login,
    refresh,
    logout,
  };
}

function setAuthService(nextService) {
  service = nextService;
}

export default {
  register(data) {
    return getService().register(data);
  },
  login(data) {
    return getService().login(data);
  },
  refresh(data) {
    return getService().refresh(data);
  },
  logout(data) {
    return getService().logout(data);
  },
};

export { createAuthService, setAuthService };
