import fp from 'fastify-plugin';
import fastifyEnv from '@fastify/env';
import envSchema from '#schemas/env.schema';

async function registerEnv(fastify) {
  await fastify.register(fastifyEnv, {
    confKey: 'config',
    schema: envSchema,
    dotenv: true,
  });
}

export default fp(registerEnv, {
  name: 'env-config',
});
