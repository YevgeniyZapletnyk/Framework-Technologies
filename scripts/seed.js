import mysql from 'mysql2/promise';
import migrateData from '#migrations/migrate';
import { loadEnvConfig } from '#utils/env';
import { applyModelDefaults } from '#utils/model';

const initialTasks = [
  {
    title: 'Learn Node.js',
    done: false,
    priority: 'high',
    dueDate: '2026-03-31',
    image: null,
  },
  {
    title: 'Write lab report',
    done: false,
    priority: 'medium',
    dueDate: '2026-04-02',
    image: null,
  },
];

async function seed({ force = false } = {}) {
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
    await migrateData({
      db: pool,
      log: console,
      persistHashOnChange: true,
    });

    const [[{ total }]] = await pool.query(
      'SELECT COUNT(*) AS total FROM items',
    );

    if (total > 0 && !force) {
      console.log('Seed skipped because the database already contains data');
      return;
    }

    if (force) {
      await pool.query('DELETE FROM items');
      await pool.query('ALTER TABLE items AUTO_INCREMENT = 1');
    }

    for (const task of initialTasks) {
      const item = applyModelDefaults(task);
      await pool.query(
        'INSERT INTO items (title, done, priority, dueDate, image) VALUES (?, ?, ?, ?, ?)',
        [item.title, item.done, item.priority, item.dueDate, item.image],
      );
    }

    console.log(`Seeded ${initialTasks.length} items`);
  } finally {
    await pool.end();
  }
}

await seed({ force: process.argv.includes('--force') });
