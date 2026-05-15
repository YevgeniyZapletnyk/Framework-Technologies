import path from 'node:path';

const DATA_DIR = process.env.APP_DATA_DIR
  ? path.resolve(process.cwd(), process.env.APP_DATA_DIR)
  : path.join(process.cwd(), 'data');
const ITEMS_DIR = path.join(DATA_DIR, 'items');
const BACKUPS_DIR = path.join(DATA_DIR, 'backups');
const VERSION_FILE = path.join(DATA_DIR, 'version.json');
const UPLOADS_DIR = process.env.UPLOADS_DIR
  ? path.resolve(process.cwd(), process.env.UPLOADS_DIR)
  : path.join(process.cwd(), 'uploads');

function getItemFilePath(id) {
  return path.join(ITEMS_DIR, `${id}.json`);
}

function getTempItemFilePath(id) {
  return path.join(ITEMS_DIR, `${id}.tmp.json`);
}

function getUploadDir(id) {
  return path.join(UPLOADS_DIR, String(id));
}

function getBackupFilePath(timestamp) {
  return path.join(BACKUPS_DIR, `${timestamp}.gz`);
}

export {
  DATA_DIR,
  ITEMS_DIR,
  BACKUPS_DIR,
  VERSION_FILE,
  UPLOADS_DIR,
  getItemFilePath,
  getTempItemFilePath,
  getUploadDir,
  getBackupFilePath,
};
