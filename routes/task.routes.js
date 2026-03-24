import controller from '#controllers/task.controller';
import {
  taskSchema,
  taskCreateBodySchema,
  taskUpdateBodySchema,
  taskIdParamsSchema,
  taskQuerySchema,
  taskListResponseSchema,
  taskMutationResponseSchema,
  taskDeleteResponseSchema,
} from '#schemas/task.schema';

async function taskRoutes(fastify) {
  fastify.addSchema(taskSchema);

  fastify.get(
    '/tasks',
    {
      schema: {
        querystring: taskQuerySchema,
        response: {
          200: taskListResponseSchema,
        },
      },
    },
    controller.getTasks,
  );

  fastify.post(
    '/tasks',
    {
      schema: {
        body: taskCreateBodySchema,
        response: {
          201: taskMutationResponseSchema,
        },
      },
    },
    controller.createTask,
  );

  fastify.patch(
    '/tasks/:id',
    {
      schema: {
        params: taskIdParamsSchema,
        body: taskUpdateBodySchema,
        response: {
          200: taskMutationResponseSchema,
        },
      },
    },
    controller.updateTask,
  );

  fastify.delete(
    '/tasks/:id',
    {
      schema: {
        params: taskIdParamsSchema,
        response: {
          200: taskDeleteResponseSchema,
        },
      },
    },
    controller.deleteTask,
  );
}

export default taskRoutes;
