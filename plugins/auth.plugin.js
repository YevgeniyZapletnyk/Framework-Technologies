import fp from 'fastify-plugin';
import fastifyCookie from '@fastify/cookie';
import fastifyJwt from '@fastify/jwt';
import { ERROR_MESSAGES } from '#constants/index';

async function registerAuth(fastify) {
  await fastify.register(fastifyCookie);
  await fastify.register(fastifyJwt, {
    secret: fastify.config.JWT_SECRET,
    cookie: {
      cookieName: 'refreshToken',
      signed: false,
    },
    trusted: async (_request, decodedToken) => {
      if (decodedToken?.type === 'access') {
        if (!decodedToken.jti) {
          return false;
        }

        const isBlacklisted = await fastify.redisCache.isAccessTokenBlacklisted(
          decodedToken.jti,
        );

        return isBlacklisted ? false : decodedToken;
      }

      if (decodedToken?.type === 'refresh') {
        return decodedToken;
      }

      return false;
    },
  });

  fastify.decorate('authenticate', async (request) => {
    await request.jwtVerify();

    if (request.user?.type !== 'access') {
      throw fastify.httpErrors.unauthorized(ERROR_MESSAGES.UNAUTHORIZED);
    }
  });

  fastify.decorate('authenticateRefresh', async (request) => {
    await request.jwtVerify({ onlyCookie: true });

    if (request.user?.type !== 'refresh') {
      throw fastify.httpErrors.unauthorized(
        ERROR_MESSAGES.INVALID_REFRESH_TOKEN,
      );
    }
  });
}

export default fp(registerAuth, {
  name: 'auth',
  dependencies: ['env-config', 'redis-connection'],
});
