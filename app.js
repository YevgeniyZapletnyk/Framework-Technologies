import Fastify from 'fastify';
import { readFileSync } from 'node:fs';
import registerEnv from '#plugins/env.plugin';
import registerSensible from '#plugins/sensible.plugin';
import registerHelmet from '#plugins/helmet.plugin';
import registerCors from '#plugins/cors.plugin';
import taskRoutes from '#routes/task.routes';
import healthRoutes from '#routes/health.routes';
import errorHandler from '#hooks/error-handler';

function readNodeEnvFromDotenv() {
  try {
    const envFile = new URL('./.env', import.meta.url);
    const envContent = readFileSync(envFile, 'utf8');
    const nodeEnvLine = envContent
      .split(/\r?\n/)
      .find((line) => line.startsWith('NODE_ENV='));

    if (!nodeEnvLine) {
      return 'development';
    }

    return nodeEnvLine.split('=')[1]?.trim() || 'development';
  } catch {
    return 'development';
  }
}

function buildLoggerOptions(nodeEnv) {
  if (nodeEnv === 'production') {
    return {
      level: 'error',
    };
  }

  return {
    level: 'info',
  };
}

async function buildApp() {
  const nodeEnv = readNodeEnvFromDotenv();

  const fastify = Fastify({
    logger: buildLoggerOptions(nodeEnv),
    disableRequestLogging: true,
  });

  await registerEnv(fastify);
  await registerHelmet(fastify);
  await registerCors(fastify);
  await registerSensible(fastify);

  fastify.addHook('onResponse', async (request, reply) => {
    if (fastify.config.NODE_ENV === 'production') {
      if (reply.statusCode >= 400) {
        request.log.error(
          {
            method: request.method,
            url: request.url,
            statusCode: reply.statusCode,
          },
          'Request completed with error status',
        );
      }

      return;
    }

    request.log.info(
      {
        method: request.method,
        url: request.url,
        statusCode: reply.statusCode,
      },
      'Request completed',
    );
  });

  fastify.addHook('onClose', async (instance) => {
    instance.log.info('Fastify server closed');
  });

  fastify.setErrorHandler(errorHandler);

  fastify.setNotFoundHandler(async (request, reply) => {
    return reply.notFound('Route not found');
  });

  await fastify.register(healthRoutes);
  await fastify.register(taskRoutes);

  return fastify;
}

export default buildApp;
