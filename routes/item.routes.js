import controller from '#controllers/item.controller';
import authController from '#controllers/auth.controller';
import {
  taskCreateBodySchema,
  taskUpdateBodySchema,
  taskIdParamsSchema,
  taskQuerySchema,
  taskListResponseSchema,
  taskDeleteResponseSchema,
  itemImportResponseSchema,
  itemImageUploadResponseSchema,
  itemResponseSchema,
  itemDetailsResponseSchema,
} from '#schemas/task.schema';

const itemExportQuerySchema = {
  type: 'object',
  additionalProperties: false,
  properties: {
    ...taskQuerySchema.properties,
    transform: { anyOf: [{ type: 'boolean' }, { type: 'string' }] },
  },
};

const itemMutationResponseSchema = {
  type: 'object',
  additionalProperties: false,
  required: ['message', 'item'],
  properties: {
    message: { type: 'string' },
    item: { $ref: 'Task#' },
  },
};

async function itemRoutes(fastify) {
  fastify.get(
    '/items/export',
    {
      schema: {
        querystring: itemExportQuerySchema,
      },
    },
    controller.exportItems,
  );

  fastify.get(
    '/items/stream',
    {
      schema: {
        querystring: taskQuerySchema,
      },
    },
    controller.streamItems,
  );

  fastify.get(
    '/items',
    {
      schema: {
        querystring: taskQuerySchema,
        response: {
          200: taskListResponseSchema,
        },
      },
    },
    controller.getItems,
  );

  fastify.get(
    '/items/:id/details',
    {
      schema: {
        params: taskIdParamsSchema,
        response: {
          200: itemDetailsResponseSchema,
        },
      },
    },
    controller.getItemDetails,
  );

  fastify.get(
    '/items/:id',
    {
      schema: {
        params: taskIdParamsSchema,
        response: {
          200: itemResponseSchema,
        },
      },
    },
    controller.getItemById,
  );

  await fastify.register(async function protectedItemRoutes(protectedFastify) {
    protectedFastify.addHook('onRequest', async (request, reply) => {
      if (!request.url.startsWith('/api/v1/items')) {
        return;
      }

      return authController.requireSession(request, reply);
    });

    protectedFastify.post(
      '/items/import',
      {
        schema: {
          response: {
            200: itemImportResponseSchema,
          },
        },
      },
      controller.importItems,
    );

    protectedFastify.post(
      '/items/:id/image',
      {
        schema: {
          params: taskIdParamsSchema,
          response: {
            200: itemImageUploadResponseSchema,
          },
        },
      },
      controller.uploadItemImage,
    );

    protectedFastify.post(
      '/items',
      {
        schema: {
          body: taskCreateBodySchema,
          response: {
            201: itemMutationResponseSchema,
          },
        },
      },
      controller.createItem,
    );

    protectedFastify.patch(
      '/items/:id',
      {
        schema: {
          params: taskIdParamsSchema,
          body: taskUpdateBodySchema,
          response: {
            200: itemMutationResponseSchema,
          },
        },
      },
      controller.updateItem,
    );

    protectedFastify.delete(
      '/items/:id',
      {
        schema: {
          params: taskIdParamsSchema,
          response: {
            200: taskDeleteResponseSchema,
          },
        },
      },
      controller.deleteItem,
    );
  });
}

export default itemRoutes;
