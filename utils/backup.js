import fs from 'node:fs/promises';
import { createReadStream, createWriteStream } from 'node:fs';
import path from 'node:path';
import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import { createGzip } from 'node:zlib';
import { ensureDir, listJsonFiles } from '#utils/file';
import { ITEMS_DIR, BACKUPS_DIR, getBackupFilePath } from '#utils/paths';

const MAX_BACKUPS = 5;

async function* readItemFiles(fileNames, skipped) {
  for (const fileName of fileNames) {
    const filePath = path.join(ITEMS_DIR, fileName);

    try {
      for await (const chunk of createReadStream(filePath)) {
        yield chunk;
      }

      yield '\n';
    } catch (error) {
      skipped.push({ fileName, message: error.message });
    }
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

async function backupData(log = console) {
  await ensureDir(ITEMS_DIR);
  await ensureDir(BACKUPS_DIR);

  const files = await listJsonFiles(ITEMS_DIR);
  const timestamp = new Date().toISOString().replace(/[.:]/g, '-');
  const backupFilePath = getBackupFilePath(timestamp);
  const skipped = [];

  await pipeline(
    Readable.from(readItemFiles(files, skipped)),
    createGzip(),
    createWriteStream(backupFilePath),
  );

  if (skipped.length > 0) {
    log.warn?.({ skipped }, 'Some item files were skipped during backup');
  }

  await cleanupOldBackups();

  return { created: backupFilePath, files: files.length - skipped.length };
}

export default backupData;
