import helmet from '@fastify/helmet';

async function registerHelmet(fastify) {
  await fastify.register(helmet, {
    global: true,
    contentSecurityPolicy: false,
  });
}

export default registerHelmet;
