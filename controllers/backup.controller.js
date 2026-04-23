import fs from 'node:fs/promises';
import { createReadStream } from 'node:fs';
import path from 'node:path';
import { BACKUPS_DIR, getBackupFilePath } from '#utils/paths';

const BACKUP_TIMESTAMP_PATTERN = /^\d{4}-\d{2}-\d{2}T\d{2}-\d{2}-\d{2}-\d{3}Z$/;

async function downloadBackup(request, reply) {
  const { timestamp } = request.params;

  if (!BACKUP_TIMESTAMP_PATTERN.test(timestamp)) {
    return reply.badRequest('Invalid backup timestamp');
  }

  const filePath = getBackupFilePath(timestamp);
  const resolvedPath = path.resolve(filePath);
  const resolvedBackupDir = path.resolve(BACKUPS_DIR);

  if (!resolvedPath.startsWith(`${resolvedBackupDir}${path.sep}`)) {
    return reply.badRequest('Invalid backup timestamp');
  }

  try {
    await fs.access(resolvedPath);
  } catch (error) {
    if (error.code === 'ENOENT') {
      return reply.notFound('Backup not found');
    }

    throw error;
  }

  reply
    .type('application/gzip')
    .header('Content-Disposition', `attachment; filename="${timestamp}.gz"`);

  return reply.send(createReadStream(resolvedPath));
}

export default {
  downloadBackup,
};
