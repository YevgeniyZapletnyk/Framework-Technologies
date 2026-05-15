import Fastify from 'fastify';
import { readFileSync } from 'node:fs';
import registerEnv from '#plugins/env.plugin';
import registerMysql from './db/mysql.js';
import registerDrizzle from './db/drizzle.js';
import registerRedis from '#plugins/redis.plugin';
import registerSensible from '#plugins/sensible.plugin';
import registerHelmet from '#plugins/helmet.plugin';
import registerCors from '#plugins/cors.plugin';
import registerMultipart from '#plugins/multipart.plugin';
import registerStatic from '#plugins/static.plugin';
import registerWebsocket from '#plugins/websocket.plugin';
import registerDocs from '#plugins/docs.plugin';
import registerApiV1 from '#plugins/api-v1.plugin';
import registerApiV2 from '#plugins/api-v2.plugin';
import taskRoutes from '#routes/task.routes';
import healthRoutes from '#routes/health.routes';
import itemRoutes from '#routes/item.routes';
import backupRoutes from '#routes/backup.routes';
import itemWebsocketRoutes from '#routes/item-ws.routes';
import { taskSchema } from '#schemas/task.schema';
import errorHandler from '#hooks/error-handler';
import backupData from '#utils/backup';
import { createTaskRepository } from '#repositories/task.repository';
import { createRedisCacheService } from '#services/redis-cache.service';
import { createTaskService, setTaskService } from '#services/task.service';
import {
  createReferenceService,
  setReferenceService,
} from '#services/reference.service';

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

  await fastify.register(registerEnv);
  await fastify.register(registerMysql);
  await fastify.register(registerDrizzle);
  await fastify.register(registerRedis);
  await registerHelmet(fastify);
  await registerCors(fastify);
  await registerSensible(fastify);
  await registerMultipart(fastify);
  await registerStatic(fastify);
  await registerWebsocket(fastify);
  await registerDocs(fastify);

  const taskRepository = createTaskRepository(fastify.db);
  const redisCache = createRedisCacheService({ redis: fastify.redis });
  const taskService = createTaskService({
    repository: taskRepository,
    cache: redisCache,
  });
  const referenceService = createReferenceService({
    cache: redisCache,
  });

  fastify.decorate('taskRepository', taskRepository);
  fastify.decorate('redisCache', redisCache);
  setTaskService(taskService);
  setReferenceService(referenceService);

  try {
    await backupData({ repository: taskRepository, log: fastify.log });
  } catch (error) {
    fastify.log.warn({ err: error }, 'Startup backup failed');
  }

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

  fastify.addSchema(taskSchema);

  fastify.setNotFoundHandler(async (request, reply) => {
    return reply.notFound('Route not found');
  });

  await fastify.register(healthRoutes);
  await fastify.register(taskRoutes);
  await fastify.register(itemRoutes);
  await fastify.register(backupRoutes);
  await fastify.register(itemWebsocketRoutes);
  await fastify.register(registerApiV1, { prefix: '/api/v1' });
  await fastify.register(registerApiV2, { prefix: '/api/v2' });

  return fastify;
}

export default buildApp;
