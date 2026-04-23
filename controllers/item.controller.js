import { pipeline } from 'node:stream/promises';
import path from 'node:path';
import { createWriteStream } from 'node:fs';
import Ajv from 'ajv';
import service from '#services/task.service';
import referenceService from '#services/reference.service';
import {
  emitCreated,
  emitUpdated,
  emitDeleted,
} from '#services/item-events.service';
import { ERROR_MESSAGES } from '#constants/index';
import { withImageUrl } from '#utils/image';
import { CsvStringifyTransform, parseCsv } from '#utils/csv';
import { getUploadDir } from '#utils/paths';
import { ensureDir } from '#utils/file';
import { taskCreateBodySchema } from '#schemas/task.schema';
import TodoOverdueTransform from '#transforms/todo-overdue.transform';
import NdjsonTransform from '#transforms/ndjson.transform';
import ItemImageUrlTransform from '#transforms/item-image-url.transform';

const ajv = new Ajv({ allErrors: true });
const validateImportedItem = ajv.compile(taskCreateBodySchema);

function normalizeImportedItem(rawItem) {
  return {
    title: rawItem.title,
    done:
      typeof rawItem.done === 'boolean'
        ? rawItem.done
        : String(rawItem.done).toLowerCase() === 'true',
    priority: rawItem.priority,
    dueDate: rawItem.dueDate ?? '',
    image: rawItem.image || null,
  };
}

async function getItems(request) {
  const items = await service.getTasks(request.query.priority);

  return {
    count: items.length,
    items: items.map((item) => withImageUrl(request, item)),
  };
}

async function getItemsPaginated(request) {
  const page = Number.parseInt(request.query.page ?? 1, 10);
  const limit = Number.parseInt(request.query.limit ?? 10, 10);
  const items = await service.getTasks(request.query.priority);
  const total = items.length;
  const totalPages = total === 0 ? 0 : Math.ceil(total / limit);
  const start = (page - 1) * limit;
  const data = items
    .slice(start, start + limit)
    .map((item) => withImageUrl(request, item));

  return {
    data,
    meta: {
      total,
      page,
      limit,
      totalPages,
    },
  };
}

async function getItemById(request, reply) {
  const item = await service.getTaskById(request.params.id);

  if (!item) {
    return reply.notFound(ERROR_MESSAGES.TASK_NOT_FOUND);
  }

  return withImageUrl(request, item);
}

async function getItemDetails(request, reply) {
  const item = await service.getTaskById(request.params.id);

  if (!item) {
    return reply.notFound(ERROR_MESSAGES.TASK_NOT_FOUND);
  }

  const priorityDetails = await referenceService.getPriorityDetails(
    item.priority,
  );

  return {
    ...withImageUrl(request, item),
    ...priorityDetails,
  };
}

async function createItem(request, reply) {
  const item = await service.createTask(request.body);
  const itemWithImageUrl = withImageUrl(request, item);

  emitCreated(itemWithImageUrl);

  return reply.status(201).send({
    message: 'Created',
    item: itemWithImageUrl,
  });
}

async function updateItem(request, reply) {
  const item = await service.updateTask(request.params.id, request.body);

  if (!item) {
    return reply.notFound(ERROR_MESSAGES.TASK_NOT_FOUND);
  }

  const itemWithImageUrl = withImageUrl(request, item);
  emitUpdated(itemWithImageUrl);

  return {
    message: 'Updated',
    item: itemWithImageUrl,
  };
}

async function deleteItem(request, reply) {
  const deleted = await service.deleteTask(request.params.id);

  if (!deleted) {
    return reply.notFound(ERROR_MESSAGES.TASK_NOT_FOUND);
  }

  emitDeleted(request.params.id);

  return {
    message: 'Item removed',
  };
}

async function exportItems(request, reply) {
  reply
    .header('Content-Type', 'text/csv; charset=utf-8')
    .header('Content-Disposition', 'attachment; filename="items.csv"');

  const withTransform =
    request.query.transform === true || request.query.transform === 'true';
  const headers = withTransform
    ? ['id', 'title', 'done', 'priority', 'dueDate', 'image', 'isOverdue']
    : ['id', 'title', 'done', 'priority', 'dueDate', 'image'];
  let stream = service
    .streamTasks(request.query.priority)
    .pipe(new ItemImageUrlTransform(request));

  if (withTransform) {
    stream = stream.pipe(new TodoOverdueTransform());
  }

  return reply.send(stream.pipe(new CsvStringifyTransform(headers)));
}

async function streamItems(request, reply) {
  const stream = service
    .streamTasks(request.query.priority)
    .pipe(new ItemImageUrlTransform(request))
    .pipe(new NdjsonTransform());

  reply.type('application/x-ndjson');

  return reply.send(stream);
}

async function importItems(request, reply) {
  const data = await request.file();

  if (!data) {
    return reply.badRequest('File is required');
  }

  const buffer = await data.toBuffer();
  let parsedItems;

  try {
    if (
      data.mimetype === 'application/json' ||
      data.filename.endsWith('.json')
    ) {
      parsedItems = JSON.parse(buffer.toString('utf8'));
    } else if (data.mimetype === 'text/csv' || data.filename.endsWith('.csv')) {
      parsedItems = parseCsv(buffer.toString('utf8'));
    } else {
      return reply.badRequest('Only CSV and JSON files are supported');
    }
  } catch {
    return reply.badRequest('Invalid import file content');
  }

  if (!Array.isArray(parsedItems)) {
    return reply.badRequest('Imported file must contain an array of items');
  }

  const rejected = [];
  let imported = 0;

  for (let index = 0; index < parsedItems.length; index += 1) {
    const normalizedItem = normalizeImportedItem(parsedItems[index]);
    const valid = validateImportedItem(normalizedItem);

    if (!valid) {
      rejected.push({
        row: index + 1,
        reason: ajv.errorsText(validateImportedItem.errors, {
          separator: '; ',
        }),
      });
      continue;
    }

    await service.createTask(normalizedItem);
    imported += 1;
  }

  return {
    imported,
    rejected: rejected.length,
    errors: rejected,
  };
}

async function uploadItemImage(request, reply) {
  const item = await service.getTaskById(request.params.id);

  if (!item) {
    return reply.notFound(ERROR_MESSAGES.TASK_NOT_FOUND);
  }

  const data = await request.file();

  if (!data) {
    return reply.badRequest('Image file is required');
  }

  if (!['image/jpeg', 'image/png'].includes(data.mimetype)) {
    return reply.badRequest('Only JPEG and PNG images are allowed');
  }

  const uploadDir = getUploadDir(request.params.id);
  await ensureDir(uploadDir);

  const extension = data.mimetype === 'image/png' ? '.png' : '.jpg';
  const filePath = path.join(uploadDir, `image${extension}`);

  await pipeline(data.file, createWriteStream(filePath));

  const updatedItem = await service.updateTask(request.params.id, {
    image: `/${request.params.id}/image${extension}`,
  });

  return {
    message: 'Image uploaded',
    item: withImageUrl(request, updatedItem),
  };
}

export default {
  getItems,
  getItemsPaginated,
  getItemById,
  getItemDetails,
  createItem,
  updateItem,
  deleteItem,
  exportItems,
  streamItems,
  importItems,
  uploadItemImage,
};
