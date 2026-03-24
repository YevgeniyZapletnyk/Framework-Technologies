import buildApp from '#app';

const fastify = await buildApp();
let isShuttingDown = false;

async function gracefulShutdown(signal) {
  if (isShuttingDown) {
    return;
  }

  isShuttingDown = true;
  fastify.log.info({ signal }, 'Graceful shutdown started');

  const forceExitTimer = setTimeout(() => {
    fastify.log.error('Forced shutdown after timeout');
    process.exit(1);
  }, 10000);

  forceExitTimer.unref();

  try {
    await fastify.close();
    process.exit(0);
  } catch (error) {
    fastify.log.error({ err: error, signal }, 'Failed to shutdown gracefully');
    process.exit(1);
  }
}

process.on('SIGINT', () => {
  void gracefulShutdown('SIGINT');
});

process.on('SIGTERM', () => {
  void gracefulShutdown('SIGTERM');
});

process.on('uncaughtException', (error) => {
  fastify.log.fatal({ err: error }, 'Uncaught exception');
  void gracefulShutdown('uncaughtException');
});

process.on('unhandledRejection', (reason) => {
  fastify.log.fatal({ err: reason }, 'Unhandled rejection');
  void gracefulShutdown('unhandledRejection');
});

try {
  await fastify.listen({
    port: fastify.config.PORT,
    host: fastify.config.HOSTNAME,
  });
} catch (error) {
  fastify.log.fatal({ err: error }, 'Failed to start server');
  process.exit(1);
}
