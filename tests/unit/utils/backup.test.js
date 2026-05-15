import fs from 'node:fs/promises';
import path from 'node:path';
import zlib from 'node:zlib';
import backupData from '#utils/backup';
import { BACKUPS_DIR } from '#utils/paths';

describe('backup util', () => {
  afterEach(async () => {
    await fs.rm(BACKUPS_DIR, { recursive: true, force: true });
  });

  it('creates gzipped backups from repository data', async () => {
    const result = await backupData({
      repository: {
        findAll: vi.fn().mockResolvedValue([{ id: 1, title: 'Task' }]),
      },
      log: {
        info: vi.fn(),
      },
    });

    const [backupFile] = await fs.readdir(BACKUPS_DIR);
    const archive = await fs.readFile(path.join(BACKUPS_DIR, backupFile));
    const unzipped = zlib.gunzipSync(archive).toString('utf8');

    expect(result.files).toBe(1);
    expect(unzipped).toContain('"title":"Task"');
  });
});
