import Fastify from 'fastify';

function createReferenceServer() {
  const app = Fastify({ logger: false });

  app.get('/priorities', async () => [
    { id: 1, name: 'low', maxDays: 7 },
    { id: 2, name: 'medium', maxDays: 3 },
    { id: 3, name: 'high', maxDays: 1 },
  ]);

  return app;
}

async function startReferenceServer() {
  const app = createReferenceServer();
  await app.listen({ host: '127.0.0.1', port: 3001 });
  return app;
}

export { startReferenceServer };
