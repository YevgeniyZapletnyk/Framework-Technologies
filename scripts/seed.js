import mysql from 'mysql2/promise';
import { sql } from 'drizzle-orm';
import { drizzle } from 'drizzle-orm/mysql2';
import { migrate } from 'drizzle-orm/mysql2/migrator';
import { items } from '#db/schema';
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
  const db = drizzle(pool, {
    mode: 'default',
  });

  try {
    await migrate(db, { migrationsFolder: 'drizzle' });

    const [{ total }] = await db
      .select({
        total: sql`count(*)`,
      })
      .from(items);

    if (Number(total) > 0 && !force) {
      console.log('Seed skipped because the database already contains data');
      return;
    }

    if (force) {
      await db.delete(items);
      await pool.query('ALTER TABLE items AUTO_INCREMENT = 1');
    }

    const rows = initialTasks.map((task) => applyModelDefaults(task));
    await db.insert(items).values(rows);

    console.log(`Seeded ${initialTasks.length} items`);
  } finally {
    await pool.end();
  }
}

await seed({ force: process.argv.includes('--force') });
