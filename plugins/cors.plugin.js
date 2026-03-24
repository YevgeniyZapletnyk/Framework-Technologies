async function registerCors(fastify) {
  const origin =
    fastify.config.NODE_ENV === 'production' ? fastify.config.CORS_ORIGIN : '*';
  const methods = 'GET, POST, PATCH, DELETE, OPTIONS';

  fastify.addHook('onRequest', async (request, reply) => {
    if (request.method === 'OPTIONS') {
      reply
        .header('Access-Control-Allow-Origin', origin)
        .header('Access-Control-Allow-Methods', methods)
        .header('Access-Control-Allow-Headers', 'Content-Type, x-api-key')
        .code(204)
        .send();
    }
  });

  fastify.addHook('onSend', async (_request, reply, payload) => {
    reply
      .header('Access-Control-Allow-Origin', origin)
      .header('Access-Control-Allow-Methods', methods)
      .header('Access-Control-Allow-Headers', 'Content-Type, x-api-key');

    return payload;
  });
}

export default registerCors;
