import fs from 'node:fs/promises';
import { createWriteStream } from 'node:fs';
import path from 'node:path';
import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import { createGzip } from 'node:zlib';
import { ensureDir } from '#utils/file';
import { BACKUPS_DIR, getBackupFilePath } from '#utils/paths';

const MAX_BACKUPS = 5;

async function* readItems(items) {
  for (const item of items) {
    yield `${JSON.stringify(item)}\n`;
  }
}

async function cleanupOldBackups() {
  const entries = await fs.readdir(BACKUPS_DIR, { withFileTypes: true });
  const backups = entries
    .filter(
      (entry) =>
        (entry.isFile() && entry.name.endsWith('.gz')) || entry.isDirectory(),
    )
    .map((entry) => ({
      name: entry.name,
      isDirectory: entry.isDirectory(),
    }))
    .sort((a, b) => b.name.localeCompare(a.name));

  await Promise.all(
    backups.slice(MAX_BACKUPS).map((entry) =>
      fs.rm(path.join(BACKUPS_DIR, entry.name), {
        recursive: entry.isDirectory,
        force: true,
      }),
    ),
  );
}

async function backupData({ repository, log = console } = {}) {
  if (!repository) {
    throw new Error('Repository is required for backup creation');
  }

  await ensureDir(BACKUPS_DIR);

  const items = await repository.findAll();
  const timestamp = new Date().toISOString().replace(/[.:]/g, '-');
  const backupFilePath = getBackupFilePath(timestamp);

  await pipeline(
    Readable.from(readItems(items)),
    createGzip(),
    createWriteStream(backupFilePath),
  );

  await cleanupOldBackups();

  log.info?.({ items: items.length, file: backupFilePath }, 'Backup created');

  return { created: backupFilePath, files: items.length };
}

export default backupData;
