import {
  readJsonFile,
  writeAtomic,
  listJsonFiles,
  ensureDir,
} from '#utils/file';
import { ITEMS_DIR, VERSION_FILE, getItemFilePath } from '#utils/paths';
import { applyModelDefaults, getModelHash } from '#utils/model';

async function migrateData() {
  await ensureDir(ITEMS_DIR);

  const currentHash = getModelHash();
  const versionInfo = await readJsonFile(VERSION_FILE, null);

  if (!versionInfo) {
    await writeAtomic(VERSION_FILE, { hash: currentHash });
    return { migrated: false, reason: 'version_created' };
  }

  if (versionInfo.hash === currentHash) {
    return { migrated: false, reason: 'up_to_date' };
  }

  const fileNames = await listJsonFiles(ITEMS_DIR);

  for (const fileName of fileNames) {
    const id = Number.parseInt(fileName.replace('.json', ''), 10);
    const item = await readJsonFile(getItemFilePath(id));
    const migratedItem = applyModelDefaults(item);
    await writeAtomic(getItemFilePath(id), migratedItem);
  }

  await writeAtomic(VERSION_FILE, { hash: currentHash });

  return {
    migrated: true,
    reason: 'schema_changed',
    filesUpdated: fileNames.length,
  };
}

const isDirectRun =
  process.argv[1] &&
  import.meta.url === new URL(`file://${process.argv[1]}`).href;

if (isDirectRun) {
  const result = await migrateData();
  console.log(result);
}

export default migrateData;
