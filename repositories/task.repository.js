import fs from 'node:fs/promises';
import { Readable } from 'node:stream';
import {
  listJsonFiles,
  readJsonFile,
  writeAtomic,
  ensureDir,
} from '#utils/file';
import { ITEMS_DIR, getItemFilePath } from '#utils/paths';
import { applyModelDefaults } from '#utils/model';

async function findAll() {
  await ensureDir(ITEMS_DIR);
  const fileNames = await listJsonFiles(ITEMS_DIR);

  const items = await Promise.all(
    fileNames.map(async (fileName) => {
      const id = Number.parseInt(fileName.replace('.json', ''), 10);
      return readJsonFile(getItemFilePath(id));
    }),
  );

  return items.filter(Boolean).sort((a, b) => a.id - b.id);
}

async function findById(id) {
  return readJsonFile(getItemFilePath(id), null);
}

async function create(data) {
  const item = applyModelDefaults(data);
  await writeAtomic(getItemFilePath(item.id), item);
  return item;
}

async function update(id, updates) {
  const current = await findById(id);

  if (!current) {
    return null;
  }

  const updatedItem = applyModelDefaults({
    ...current,
    ...updates,
    id: current.id,
  });

  await writeAtomic(getItemFilePath(id), updatedItem);
  return updatedItem;
}

async function remove(id) {
  try {
    await fs.unlink(getItemFilePath(id));
    return true;
  } catch (error) {
    if (error.code === 'ENOENT') {
      return false;
    }

    throw error;
  }
}

function streamAll(priority) {
  async function* readItems() {
    await ensureDir(ITEMS_DIR);
    const fileNames = await listJsonFiles(ITEMS_DIR);

    for (const fileName of fileNames) {
      const id = Number.parseInt(fileName.replace('.json', ''), 10);
      let item;

      try {
        item = await readJsonFile(getItemFilePath(id), null);
      } catch {
        continue;
      }

      if (
        item &&
        (!priority ||
          item.priority.toLowerCase() === String(priority).toLowerCase())
      ) {
        yield item;
      }
    }
  }

  return Readable.from(readItems(), { objectMode: true });
}

function streamByPriority(priority) {
  return streamAll(priority);
}

export default {
  findAll,
  findById,
  create,
  update,
  remove,
  streamAll,
  streamByPriority,
};
