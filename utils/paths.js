import path from 'node:path';

const DATA_DIR = path.join(process.cwd(), 'data');
const ITEMS_DIR = path.join(DATA_DIR, 'items');
const BACKUPS_DIR = path.join(DATA_DIR, 'backups');
const CACHE_DIR = path.join(DATA_DIR, 'cache');
const CACHE_FILE = path.join(CACHE_DIR, 'reference.json');
const VERSION_FILE = path.join(DATA_DIR, 'version.json');
const UPLOADS_DIR = path.join(process.cwd(), 'uploads');

function getItemFilePath(id) {
  return path.join(ITEMS_DIR, `${id}.json`);
}

function getTempItemFilePath(id) {
  return path.join(ITEMS_DIR, `${id}.tmp.json`);
}

function getUploadDir(id) {
  return path.join(UPLOADS_DIR, String(id));
}

export {
  DATA_DIR,
  ITEMS_DIR,
  BACKUPS_DIR,
  CACHE_DIR,
  CACHE_FILE,
  VERSION_FILE,
  UPLOADS_DIR,
  getItemFilePath,
  getTempItemFilePath,
  getUploadDir,
};
