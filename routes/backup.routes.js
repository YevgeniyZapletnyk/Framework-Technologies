import controller from '#controllers/backup.controller';
import { ERROR_MESSAGES } from '#constants/index';

const backupParamsSchema = {
  type: 'object',
  additionalProperties: false,
  required: ['timestamp'],
  properties: {
    timestamp: { type: 'string', minLength: 1 },
  },
};

async function backupRoutes(fastify) {
  fastify.get(
    '/backups/:timestamp',
    {
      onRequest: async (request, reply) => {
        if (request.headers['x-api-key'] !== fastify.config.ADMIN_API_KEY) {
          return reply.unauthorized(ERROR_MESSAGES.UNAUTHORIZED);
        }
      },
      schema: {
        params: backupParamsSchema,
      },
    },
    controller.downloadBackup,
  );
}

export default backupRoutes;
