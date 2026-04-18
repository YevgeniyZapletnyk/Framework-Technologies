import path from 'node:path';
import fastifyStatic from '@fastify/static';

async function registerStatic(fastify) {
  await fastify.register(fastifyStatic, {
    root: path.join(process.cwd(), 'uploads'),
    prefix: '/uploads/',
    decorateReply: false,
  });
}

export default registerStatic;
