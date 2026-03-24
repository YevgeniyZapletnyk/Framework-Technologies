async function registerSensible(fastify) {
  fastify.decorateReply('notFound', function notFound(message = 'Not Found') {
    return this.code(404).send({ error: message });
  });

  fastify.decorateReply(
    'badRequest',
    function badRequest(message = 'Bad Request') {
      return this.code(400).send({ error: message });
    },
  );

  fastify.decorateReply(
    'unauthorized',
    function unauthorized(message = 'Unauthorized') {
      return this.code(401).send({ error: message });
    },
  );

  fastify.decorateReply(
    'internalServerError',
    function internalServerError(message = 'Internal Server Error') {
      return this.code(500).send({ error: message });
    },
  );
}

export default registerSensible;
