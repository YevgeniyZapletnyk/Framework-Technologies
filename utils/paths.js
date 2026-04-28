import path from 'node:path';

const DATA_DIR = path.join(process.cwd(), 'data');
const BACKUPS_DIR = path.join(DATA_DIR, 'backups');
const CACHE_FILE = path.join(DATA_DIR, 'reference-cache.json');
const UPLOADS_DIR = path.join(process.cwd(), 'uploads');

function getUploadDir(id) {
  return path.join(UPLOADS_DIR, String(id));
}

function getBackupFilePath(timestamp) {
  return path.join(BACKUPS_DIR, `${timestamp}.gz`);
}

export {
  DATA_DIR,
  BACKUPS_DIR,
  CACHE_FILE,
  UPLOADS_DIR,
  getUploadDir,
  getBackupFilePath,
};
