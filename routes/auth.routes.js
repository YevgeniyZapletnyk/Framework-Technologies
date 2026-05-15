import controller from '#controllers/auth.controller';
import {
  authCredentialsBodySchema,
  loginResponseSchema,
  refreshResponseSchema,
  registerResponseSchema,
} from '#schemas/auth.schema';

async function authRoutes(fastify) {
  fastify.post(
    '/auth/register',
    {
      schema: {
        body: authCredentialsBodySchema,
        response: {
          201: registerResponseSchema,
        },
      },
    },
    controller.register,
  );

  fastify.post(
    '/auth/login',
    {
      schema: {
        body: authCredentialsBodySchema,
        response: {
          200: loginResponseSchema,
        },
      },
    },
    controller.login,
  );

  fastify.post(
    '/auth/refresh',
    {
      onRequest: [fastify.authenticateRefresh],
      schema: {
        response: {
          200: refreshResponseSchema,
        },
      },
    },
    controller.refresh,
  );

  fastify.post(
    '/auth/logout',
    {
      onRequest: [fastify.authenticate],
      schema: {
        response: {
          204: { type: 'null' },
        },
      },
    },
    controller.logout,
  );
}

export default authRoutes;
