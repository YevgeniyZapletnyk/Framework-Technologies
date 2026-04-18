import healthRoutes from '#routes/health.routes';
import taskRoutes from '#routes/task.routes';
import itemRoutes from '#routes/item.routes';

async function registerApiV1(fastify) {
  await fastify.register(healthRoutes);
  await fastify.register(taskRoutes);
  await fastify.register(itemRoutes);
}

export default registerApiV1;
