import itemV2Routes from '#routes/v2/item-v2.routes';
import githubRoutes from '#routes/github.routes';

async function registerApiV2(fastify) {
  await fastify.register(itemV2Routes);
  await fastify.register(githubRoutes, { version: 'v2' });
}

export default registerApiV2;
