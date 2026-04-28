import { defineConfig } from 'drizzle-kit';
import { loadEnvConfig } from '#utils/env';

const config = loadEnvConfig();

export default defineConfig({
  out: './drizzle',
  schema: './db/schema.js',
  dialect: 'mysql',
  dbCredentials: {
    host: config.MYSQL_HOST,
    port: config.MYSQL_PORT,
    user: config.MYSQL_USER,
    password: config.MYSQL_PASSWORD,
    database: config.MYSQL_DB,
  },
});
