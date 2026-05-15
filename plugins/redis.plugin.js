import fp from 'fastify-plugin';
import fastifyRedis from '@fastify/redis';
import registerRateLimit from '#plugins/rate-limit.plugin';

async function registerRedis(fastify) {
  await fastify.register(fastifyRedis, {
    host: fastify.config.REDIS_HOST,
    port: fastify.config.REDIS_PORT,
  });

  await fastify.register(registerRateLimit);
}

export default fp(registerRedis, {
  name: 'redis-connection',
  dependencies: ['env-config'],
});
