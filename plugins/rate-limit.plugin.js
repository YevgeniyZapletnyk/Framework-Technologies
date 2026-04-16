const WINDOW_MS = 60 * 1000;
const MAX_REQUESTS = 100;

async function registerRateLimit(fastify) {
  const buckets = new Map();

  fastify.addHook('onRequest', async (request, reply) => {
    const ip = request.ip || request.socket.remoteAddress || 'unknown';
    const now = Date.now();
    const current = buckets.get(ip);

    if (!current || now >= current.resetAt) {
      const freshBucket = {
        count: 1,
        resetAt: now + WINDOW_MS,
      };

      buckets.set(ip, freshBucket);
      reply.header('X-RateLimit-Limit', MAX_REQUESTS);
      reply.header('X-RateLimit-Remaining', MAX_REQUESTS - 1);
      reply.header(
        'Retry-After',
        Math.max(1, Math.ceil((freshBucket.resetAt - now) / 1000)),
      );
      return;
    }

    current.count += 1;

    reply.header('X-RateLimit-Limit', MAX_REQUESTS);
    reply.header(
      'X-RateLimit-Remaining',
      Math.max(0, MAX_REQUESTS - current.count),
    );
    reply.header(
      'Retry-After',
      Math.max(1, Math.ceil((current.resetAt - now) / 1000)),
    );

    if (current.count > MAX_REQUESTS) {
      return reply.status(429).send({
        error: 'Too Many Requests',
      });
    }
  });
}

export default registerRateLimit;
