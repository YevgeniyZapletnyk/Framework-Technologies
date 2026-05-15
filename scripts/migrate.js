import mysql from 'mysql2/promise';
import { drizzle } from 'drizzle-orm/mysql2';
import { migrate } from 'drizzle-orm/mysql2/migrator';
import { loadEnvConfig } from '#utils/env';

async function runMigrations() {
  const config = loadEnvConfig(undefined, process.env);
  const adminConnection = await mysql.createConnection({
    host: config.MYSQL_HOST,
    port: config.MYSQL_PORT,
    user: config.MYSQL_USER,
    password: config.MYSQL_PASSWORD,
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
    console.log('Migrations completed');
  } finally {
    await pool.end();
  }
}

await runMigrations();
