import fastifyRateLimit from '@fastify/rate-limit';

const MAX_REQUESTS = 100;

async function registerRateLimit(fastify) {
  await fastify.register(fastifyRateLimit, {
    global: true,
    max: MAX_REQUESTS,
    timeWindow: '1 minute',
    redis: fastify.redis,
    errorResponseBuilder() {
      return {
        error: 'Too Many Requests',
      };
    },
  });
}

export default registerRateLimit;
