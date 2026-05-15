import path from 'node:path';
import {
  DATA_DIR,
  ITEMS_DIR,
  BACKUPS_DIR,
  VERSION_FILE,
  UPLOADS_DIR,
  getItemFilePath,
  getTempItemFilePath,
  getUploadDir,
  getBackupFilePath,
} from '#utils/paths';

describe('paths utils', () => {
  it('builds derived filesystem paths', () => {
    const expectedDataDir = path.resolve(
      process.cwd(),
      process.env.APP_DATA_DIR,
    );
    const expectedUploadsDir = path.resolve(
      process.cwd(),
      process.env.UPLOADS_DIR,
    );

    expect(DATA_DIR).toBe(expectedDataDir);
    expect(ITEMS_DIR).toBe(path.join(DATA_DIR, 'items'));
    expect(BACKUPS_DIR).toBe(path.join(DATA_DIR, 'backups'));
    expect(VERSION_FILE).toBe(path.join(DATA_DIR, 'version.json'));
    expect(UPLOADS_DIR).toBe(expectedUploadsDir);
    expect(getItemFilePath(5)).toBe(path.join(ITEMS_DIR, '5.json'));
    expect(getTempItemFilePath(5)).toBe(path.join(ITEMS_DIR, '5.tmp.json'));
    expect(getUploadDir(5)).toBe(path.join(UPLOADS_DIR, '5'));
    expect(getBackupFilePath('stamp')).toBe(path.join(BACKUPS_DIR, 'stamp.gz'));
  });
});
