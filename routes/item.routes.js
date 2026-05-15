import controller from '#controllers/item.controller';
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
  const protectedRoute = {
    onRequest: [fastify.authenticate],
  };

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

  fastify.post(
    '/items/import',
    {
      ...protectedRoute,
      schema: {
        response: {
          200: itemImportResponseSchema,
        },
      },
    },
    controller.importItems,
  );

  fastify.post(
    '/items/:id/image',
    {
      ...protectedRoute,
      schema: {
        params: taskIdParamsSchema,
        response: {
          200: itemImageUploadResponseSchema,
        },
      },
    },
    controller.uploadItemImage,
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

  fastify.post(
    '/items',
    {
      ...protectedRoute,
      schema: {
        body: taskCreateBodySchema,
        response: {
          201: itemMutationResponseSchema,
        },
      },
    },
    controller.createItem,
  );

  fastify.patch(
    '/items/:id',
    {
      ...protectedRoute,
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

  fastify.delete(
    '/items/:id',
    {
      ...protectedRoute,
      schema: {
        params: taskIdParamsSchema,
        response: {
          200: taskDeleteResponseSchema,
        },
      },
    },
    controller.deleteItem,
  );
}

export default itemRoutes;
