import itemV2Routes from '#routes/v2/item-v2.routes';

async function registerApiV2(fastify) {
  await fastify.register(itemV2Routes);
}

export default registerApiV2;
