import controller from '#controllers/item.controller';
import {
  taskQuerySchema,
  paginatedTaskQuerySchema,
  paginatedTaskListResponseSchema,
} from '#schemas/task.schema';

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
    },
    controller.getItemsPaginated,
  );
}

export default itemV2Routes;
