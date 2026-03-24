import {
  publicHealthResponseSchema,
  detailedHealthResponseSchema,
} from '#schemas/health.schema';
import { ERROR_MESSAGES } from '#constants/index';

async function healthRoutes(fastify) {
  fastify.get(
    '/health',
    {
      schema: {
        response: {
          200: publicHealthResponseSchema,
        },
      },
    },
    async () => ({ status: 'ok' }),
  );

  fastify.get(
    '/health/details',
    {
      onRequest: async (request, reply) => {
        if (request.headers['x-api-key'] !== fastify.config.ADMIN_API_KEY) {
          return reply.unauthorized(ERROR_MESSAGES.UNAUTHORIZED);
        }
      },
      schema: {
        response: {
          200: detailedHealthResponseSchema,
        },
      },
    },
    async () => ({
      pid: process.pid,
      nodeVersion: process.version,
      platform: process.platform,
      uptime: process.uptime(),
      memoryUsage: process.memoryUsage(),
    }),
  );
}

export default healthRoutes;
