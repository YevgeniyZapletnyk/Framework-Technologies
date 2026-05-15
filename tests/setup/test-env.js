import fs from 'node:fs/promises';
import path from 'node:path';
import { parseDotenvFile } from '#utils/env';

const testEnv = parseDotenvFile('.env.test');

for (const [key, value] of Object.entries(testEnv)) {
  process.env[key] = value;
}

process.env.NODE_ENV = 'test';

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
