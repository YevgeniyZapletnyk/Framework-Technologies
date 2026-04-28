import fastifyEnv from '@fastify/env';
import envSchema from '#schemas/env.schema';
import { loadEnvConfig } from '#config/env';

async function registerEnv(fastify) {
  await fastify.register(fastifyEnv, {
    confKey: 'config',
    schema: envSchema,
    data: loadEnvConfig(),
  });
}

export default registerEnv;
