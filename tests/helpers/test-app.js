import fs from 'node:fs/promises';
import path from 'node:path';
import mysql from 'mysql2/promise';
import { drizzle } from 'drizzle-orm/mysql2';
import { migrate } from 'drizzle-orm/mysql2/migrator';
import buildApp from '#app';
import { loadEnvConfig } from '#utils/env';

function getTestConfig() {
  return loadEnvConfig(undefined, process.env);
}

async function ensureTestDatabase() {
  const config = getTestConfig();
  const adminConnection = await mysql.createConnection({
    host: config.MYSQL_HOST,
    port: config.MYSQL_PORT,
    user: config.MYSQL_USER,
    password: config.MYSQL_PASSWORD,
    multipleStatements: true,
  });

  try {
    await adminConnection.query(
      `CREATE DATABASE IF NOT EXISTS \`${config.MYSQL_DB}\``,
    );
  } finally {
    await adminConnection.end();
  }

  const pool = mysql.createPool({
    host: config.MYSQL_HOST,
    port: config.MYSQL_PORT,
    user: config.MYSQL_USER,
    password: config.MYSQL_PASSWORD,
    database: config.MYSQL_DB,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
    multipleStatements: true,
  });

  try {
    const db = drizzle(pool, { mode: 'default' });
    await migrate(db, { migrationsFolder: 'drizzle' });
  } finally {
    await pool.end();
  }
}

async function cleanupTestFiles() {
  const testDataDir = path.resolve(
    process.cwd(),
    process.env.APP_DATA_DIR ?? '.test-data/data',
  );
  const testUploadsDir = path.resolve(
    process.cwd(),
    process.env.UPLOADS_DIR ?? '.test-data/uploads',
  );

  await fs.rm(testDataDir, { recursive: true, force: true });
  await fs.rm(testUploadsDir, { recursive: true, force: true });
}

async function createTestApp() {
  await ensureTestDatabase();
  const app = await buildApp({ logger: false });
  await app.ready();
  return app;
}

async function resetTestState(app) {
  await cleanupTestFiles();
  await app.redis.flushdb();
  await app.mysql.query('SET FOREIGN_KEY_CHECKS = 0');
  await app.mysql.query('TRUNCATE TABLE users');
  await app.mysql.query('TRUNCATE TABLE items');
  await app.mysql.query('SET FOREIGN_KEY_CHECKS = 1');
}

export {
  cleanupTestFiles,
  createTestApp,
  ensureTestDatabase,
  getTestConfig,
  resetTestState,
};
