import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import mysql from 'mysql2/promise';
import { loadEnvConfig } from '#utils/env';

const SCHEMA_FILE = new URL('../db/schema.sql', import.meta.url);
const MIGRATION_NAME = 'items_schema';

function getSchemaHash(schemaSql) {
  return crypto.createHash('md5').update(schemaSql.trim()).digest('hex');
}

async function migrateData({
  db,
  log = console,
  persistHashOnChange = false,
} = {}) {
  const schemaSql = await fs.readFile(SCHEMA_FILE, 'utf8');
  const currentHash = getSchemaHash(schemaSql);

  await db.query(schemaSql);

  const [rows] = await db.query(
    'SELECT schema_hash FROM migrations WHERE name = ? LIMIT 1',
    [MIGRATION_NAME],
  );
  const storedHash = rows[0]?.schema_hash ?? null;

  if (!storedHash) {
    await db.query('INSERT INTO migrations (name, schema_hash) VALUES (?, ?)', [
      MIGRATION_NAME,
      currentHash,
    ]);

    return {
      migrated: true,
      reason: 'schema_registered',
      hash: currentHash,
    };
  }

  if (storedHash !== currentHash) {
    log.warn(
      'Schema hash in MySQL differs from db/schema.sql. Run "npm run migrate" after schema changes.',
    );

    if (persistHashOnChange) {
      await db.query('UPDATE migrations SET schema_hash = ? WHERE name = ?', [
        currentHash,
        MIGRATION_NAME,
      ]);
    }

    return {
      migrated: persistHashOnChange,
      reason: 'schema_changed',
      previousHash: storedHash,
      hash: currentHash,
    };
  }

  return {
    migrated: false,
    reason: 'up_to_date',
    hash: currentHash,
  };
}

const isDirectRun =
  process.argv[1] &&
  import.meta.url === new URL(`file://${process.argv[1]}`).href;

if (isDirectRun) {
  const config = loadEnvConfig();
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
    const result = await migrateData({
      db: pool,
      log: console,
      persistHashOnChange: true,
    });
    console.log(result);
  } finally {
    await pool.end();
  }
}

export default migrateData;
