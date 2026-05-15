import fp from 'fastify-plugin';
import fastifyCookie from '@fastify/cookie';
import fastifySession from '@fastify/session';
import RedisStore from 'fastify-session-redis-store';
import { REDIS_KEYS, REDIS_TTL_SECONDS } from '#constants/index';

async function registerSession(fastify) {
  await fastify.register(fastifyCookie);

  await fastify.register(fastifySession, {
    secret: fastify.config.SESSION_SECRET,
    cookieName: 'sessionId',
    cookie: {
      httpOnly: true,
      sameSite: 'lax',
      secure: fastify.config.NODE_ENV === 'production',
      maxAge: REDIS_TTL_SECONDS.session * 1000,
    },
    rolling: true,
    saveUninitialized: false,
    store: new RedisStore({
      client: fastify.redis,
      prefix: REDIS_KEYS.sessionPrefix,
      ttl: REDIS_TTL_SECONDS.session,
    }),
  });
}

export default fp(registerSession, {
  name: 'session-config',
  dependencies: ['env-config', 'redis-connection'],
});
