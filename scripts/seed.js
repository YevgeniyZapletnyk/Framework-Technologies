import fs from 'node:fs/promises';
import { ensureDir, writeAtomic } from '#utils/file';
import { ITEMS_DIR, VERSION_FILE, getItemFilePath } from '#utils/paths';
import { applyModelDefaults, getModelHash } from '#utils/model';

const initialTasks = [
  {
    id: 1,
    title: 'Learn Node.js',
    done: false,
    priority: 'high',
    dueDate: '2026-03-31',
    image: null,
  },
  {
    id: 2,
    title: 'Write lab report',
    done: false,
    priority: 'medium',
    dueDate: '2026-04-02',
    image: null,
  },
];

async function seed() {
  await fs.rm(ITEMS_DIR, { recursive: true, force: true });
  await ensureDir(ITEMS_DIR);

  for (const task of initialTasks) {
    const item = applyModelDefaults(task);
    await writeAtomic(getItemFilePath(item.id), item);
  }

  await writeAtomic(VERSION_FILE, { hash: getModelHash() });
  console.log(`Seeded ${initialTasks.length} items`);
}

await seed();
