import controller from '#controllers/item.controller';
import {
  taskQuerySchema,
  paginatedTaskQuerySchema,
  paginatedTaskListResponseSchema,
} from '#schemas/task.schema';
import { getItemsV2ListCacheKey } from '#constants/index';

async function itemV2Routes(fastify) {
  fastify.get(
    '/items',
    {
      schema: {
        querystring: {
          ...taskQuerySchema,
          properties: {
            ...taskQuerySchema.properties,
            ...paginatedTaskQuerySchema.properties,
          },
        },
        response: {
          200: paginatedTaskListResponseSchema,
        },
      },
      preHandler: async (request, reply) => {
        const page = Number.parseInt(request.query.page ?? 1, 10);
        const limit = Number.parseInt(request.query.limit ?? 10, 10);
        const cacheKey = getItemsV2ListCacheKey({
          page,
          limit,
          priority: request.query.priority,
        });

        request.itemsV2CacheKey = cacheKey;

        const cachedPayload = await fastify.redisCache.getItemsV2List({
          page,
          limit,
          priority: request.query.priority,
        });

        if (cachedPayload) {
          return reply.send(cachedPayload);
        }
      },
      onSend: async (request, reply, payload) => {
        if (reply.statusCode !== 200 || !request.itemsV2CacheKey) {
          return payload;
        }

        const serializedPayload =
          typeof payload === 'string' ? payload : JSON.stringify(payload);

        await fastify.redisCache.setItemsV2ListByKey(
          request.itemsV2CacheKey,
          serializedPayload,
        );

        return payload;
      },
    },
    controller.getItemsPaginated,
  );
}

export default itemV2Routes;
