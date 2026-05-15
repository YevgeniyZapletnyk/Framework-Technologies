import controller from '#controllers/auth.controller';
import {
  authBodySchema,
  authSuccessResponseSchema,
} from '#schemas/auth.schema';

async function authRoutes(fastify) {
  fastify.post(
    '/register',
    {
      schema: {
        body: authBodySchema,
        response: {
          201: authSuccessResponseSchema,
        },
      },
    },
    controller.register,
  );

  fastify.post(
    '/login',
    {
      schema: {
        body: authBodySchema,
        response: {
          200: authSuccessResponseSchema,
        },
      },
    },
    controller.login,
  );

  fastify.post('/logout', controller.logout);
}

export default authRoutes;
