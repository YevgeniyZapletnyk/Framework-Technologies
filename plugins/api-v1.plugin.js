import healthRoutes from '#routes/health.routes';
import taskRoutes from '#routes/task.routes';
import itemRoutes from '#routes/item.routes';
import authRoutes from '#routes/auth.routes';
import githubRoutes from '#routes/github.routes';
import backupRoutes from '#routes/backup.routes';
import itemWebsocketRoutes from '#routes/item-ws.routes';

async function registerApiV1(fastify) {
  await fastify.register(healthRoutes);
  await fastify.register(taskRoutes);
  await fastify.register(itemRoutes);
  await fastify.register(authRoutes);
  await fastify.register(backupRoutes);
  await fastify.register(itemWebsocketRoutes);
  await fastify.register(githubRoutes, { version: 'v1' });
}

export default registerApiV1;
