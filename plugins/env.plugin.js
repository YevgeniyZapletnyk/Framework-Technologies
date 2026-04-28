import { loadEnvConfig } from '#utils/env';

async function registerEnv(fastify) {
  fastify.decorate('config', loadEnvConfig());
}

export default registerEnv;
