import mysql from 'mysql2/promise';
import fp from 'fastify-plugin';

async function registerMysql(fastify) {
  const pool = mysql.createPool({
    host: fastify.config.MYSQL_HOST,
    port: fastify.config.MYSQL_PORT,
    user: fastify.config.MYSQL_USER,
    password: fastify.config.MYSQL_PASSWORD,
    database: fastify.config.MYSQL_DB,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
    multipleStatements: true,
  });

  try {
    await pool.query('SELECT 1');
  } catch (error) {
    fastify.log.error(
      { err: error },
      'Failed to connect to MySQL. Shutting down process.',
    );
    await pool.end().catch(() => {});
    if (fastify.config.NODE_ENV === 'test') {
      throw error;
    }

    process.exit(1);
  }

  fastify.decorate('mysql', pool);

  fastify.addHook('onClose', async (instance) => {
    await instance.mysql.end();
  });
}

export default fp(registerMysql, {
  name: 'mysql-connection',
});
