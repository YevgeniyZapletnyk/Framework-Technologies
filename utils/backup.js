import fs from 'node:fs/promises';
import path from 'node:path';
import { ensureDir, listJsonFiles } from '#utils/file';
import { ITEMS_DIR, BACKUPS_DIR } from '#utils/paths';

async function backupData() {
  await ensureDir(ITEMS_DIR);
  await ensureDir(BACKUPS_DIR);

  const files = await listJsonFiles(ITEMS_DIR);
  const timestamp = new Date().toISOString().replace(/[.:]/g, '-');
  const backupDir = path.join(BACKUPS_DIR, timestamp);

  await ensureDir(backupDir);

  await Promise.all(
    files.map((fileName) =>
      fs.copyFile(
        path.join(ITEMS_DIR, fileName),
        path.join(backupDir, fileName),
      ),
    ),
  );

  const backupEntries = await fs.readdir(BACKUPS_DIR, { withFileTypes: true });
  const backupDirs = backupEntries
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort()
    .reverse();

  const outdatedBackups = backupDirs.slice(5);

  await Promise.all(
    outdatedBackups.map((dirName) =>
      fs.rm(path.join(BACKUPS_DIR, dirName), { recursive: true, force: true }),
    ),
  );

  return { created: backupDir, files: files.length };
}

export default backupData;
