import fp from 'fastify-plugin';
import { drizzle } from 'drizzle-orm/mysql2';

async function registerDrizzle(fastify) {
  const db = drizzle(fastify.mysql, {
    mode: 'default',
  });

  fastify.decorate('db', db);
}

export default fp(registerDrizzle, {
  name: 'drizzle-connection',
  dependencies: ['mysql-connection'],
});
