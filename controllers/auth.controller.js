import authService from '#services/auth.service';
import { ERROR_MESSAGES, REDIS_TTL_SECONDS } from '#constants/index';

function buildRefreshCookieOptions(request) {
  return {
    httpOnly: true,
    sameSite: 'lax',
    secure: request.server.config.NODE_ENV === 'production',
    path: '/',
    maxAge: REDIS_TTL_SECONDS.refreshToken,
  };
}

async function register(request, reply) {
  const user = await authService.register(request.body);

  if (!user) {
    return reply.conflict(ERROR_MESSAGES.EMAIL_ALREADY_EXISTS);
  }

  return reply.status(201).send({
    message: 'Registered',
    user,
  });
}

async function login(request, reply) {
  const session = await authService.login(request.body);

  if (!session) {
    return reply.unauthorized(ERROR_MESSAGES.INVALID_CREDENTIALS);
  }

  reply.setCookie(
    'refreshToken',
    session.refreshToken,
    buildRefreshCookieOptions(request),
  );

  return {
    message: 'Logged in',
    accessToken: session.accessToken,
    user: session.user,
  };
}

async function refresh(request, reply) {
  const refreshToken = request.cookies.refreshToken;
  const refreshedSession = await authService.refresh({
    refreshToken,
    payload: request.user,
  });

  if (!refreshedSession) {
    return reply.unauthorized(ERROR_MESSAGES.INVALID_REFRESH_TOKEN);
  }

  return {
    message: 'Token refreshed',
    accessToken: refreshedSession.accessToken,
  };
}

async function logout(request, reply) {
  let refreshTokenPayload = null;

  if (request.cookies.refreshToken) {
    try {
      refreshTokenPayload = request.server.jwt.verify(
        request.cookies.refreshToken,
      );
    } catch {
      refreshTokenPayload = null;
    }
  }

  await authService.logout({
    accessTokenPayload: request.user,
    refreshTokenPayload,
  });

  reply.clearCookie('refreshToken', {
    path: '/',
  });

  return reply.status(204).send();
}

export default {
  register,
  login,
  refresh,
  logout,
};
