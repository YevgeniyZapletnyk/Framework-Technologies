import fs from 'node:fs/promises';
import path from 'node:path';
import {
  ensureDir,
  readJsonFile,
  writeAtomic,
  listJsonFiles,
} from '#utils/file';

const tempRoot = path.join(process.cwd(), '.tmp-file-tests');

describe('file utils', () => {
  afterEach(async () => {
    await fs.rm(tempRoot, { recursive: true, force: true });
  });

  it('writes json atomically and reads it back', async () => {
    const filePath = path.join(tempRoot, 'nested', 'item.json');

    await writeAtomic(filePath, { id: 1, title: 'Task' });

    await expect(readJsonFile(filePath)).resolves.toEqual({
      id: 1,
      title: 'Task',
    });
  });

  it('returns fallback when file does not exist', async () => {
    await expect(
      readJsonFile(path.join(tempRoot, 'missing.json'), []),
    ).resolves.toEqual([]);
  });

  it('lists only json files in numeric order', async () => {
    await ensureDir(tempRoot);
    await fs.writeFile(path.join(tempRoot, '10.json'), '{}');
    await fs.writeFile(path.join(tempRoot, '2.json'), '{}');
    await fs.writeFile(path.join(tempRoot, 'note.txt'), 'skip');

    await expect(listJsonFiles(tempRoot)).resolves.toEqual([
      '2.json',
      '10.json',
    ]);
  });
});
