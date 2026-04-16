import { PRIORITIES } from '#constants/index';

const taskSchema = {
  $id: 'Task',
  type: 'object',
  additionalProperties: false,
  required: ['id', 'title', 'done', 'priority', 'dueDate', 'image'],
  properties: {
    id: { type: 'integer' },
    title: { type: 'string', minLength: 1 },
    done: { type: 'boolean' },
    priority: { type: 'string', enum: PRIORITIES },
    dueDate: { type: 'string' },
    image: { type: ['string', 'null'] },
  },
};

const taskCreateBodySchema = {
  type: 'object',
  additionalProperties: false,
  required: ['title', 'priority'],
  properties: {
    title: { type: 'string', minLength: 1 },
    done: { type: 'boolean' },
    priority: { type: 'string', enum: PRIORITIES },
    dueDate: { type: 'string' },
    image: { type: ['string', 'null'] },
  },
};

const taskUpdateBodySchema = {
  type: 'object',
  additionalProperties: false,
  minProperties: 1,
  properties: {
    title: { type: 'string', minLength: 1 },
    done: { type: 'boolean' },
    priority: { type: 'string', enum: PRIORITIES },
    dueDate: { type: 'string' },
    image: { type: ['string', 'null'] },
  },
};

const taskIdParamsSchema = {
  type: 'object',
  additionalProperties: false,
  required: ['id'],
  properties: {
    id: { type: 'integer', minimum: 1 },
  },
};

const taskQuerySchema = {
  type: 'object',
  additionalProperties: false,
  properties: {
    priority: { type: 'string', enum: PRIORITIES },
  },
};

const paginatedTaskQuerySchema = {
  type: 'object',
  additionalProperties: false,
  properties: {
    page: { type: 'integer', minimum: 1, default: 1 },
    limit: { type: 'integer', minimum: 1, maximum: 100, default: 10 },
  },
};

const taskListResponseSchema = {
  type: 'object',
  additionalProperties: false,
  required: ['count', 'items'],
  properties: {
    count: { type: 'integer' },
    items: {
      type: 'array',
      items: { $ref: 'Task#' },
    },
  },
};

const paginatedTaskListResponseSchema = {
  type: 'object',
  additionalProperties: false,
  required: ['data', 'meta'],
  properties: {
    data: {
      type: 'array',
      items: { $ref: 'Task#' },
    },
    meta: {
      type: 'object',
      additionalProperties: false,
      required: ['total', 'page', 'limit', 'totalPages'],
      properties: {
        total: { type: 'integer' },
        page: { type: 'integer' },
        limit: { type: 'integer' },
        totalPages: { type: 'integer' },
      },
    },
  },
};

const taskMutationResponseSchema = {
  type: 'object',
  additionalProperties: false,
  required: ['message', 'task'],
  properties: {
    message: { type: 'string' },
    task: { $ref: 'Task#' },
  },
};

const itemResponseSchema = {
  $ref: 'Task#',
};

const itemDetailsResponseSchema = {
  type: 'object',
  additionalProperties: false,
  required: [
    'id',
    'title',
    'done',
    'priority',
    'dueDate',
    'image',
    'priorityReferenceId',
    'priorityName',
    'maxDays',
  ],
  properties: {
    ...taskSchema.properties,
    priorityReferenceId: { type: ['integer', 'null'] },
    priorityName: { type: ['string', 'null'] },
    maxDays: { type: ['integer', 'null'] },
  },
};

const itemImportResponseSchema = {
  type: 'object',
  additionalProperties: false,
  required: ['imported', 'rejected', 'errors'],
  properties: {
    imported: { type: 'integer' },
    rejected: { type: 'integer' },
    errors: {
      type: 'array',
      items: {
        type: 'object',
        additionalProperties: false,
        required: ['row', 'reason'],
        properties: {
          row: { type: 'integer' },
          reason: { type: 'string' },
        },
      },
    },
  },
};

const itemImageUploadResponseSchema = {
  type: 'object',
  additionalProperties: false,
  required: ['message', 'item'],
  properties: {
    message: { type: 'string' },
    item: { $ref: 'Task#' },
  },
};

const taskDeleteResponseSchema = {
  type: 'object',
  additionalProperties: false,
  required: ['message'],
  properties: {
    message: { type: 'string' },
  },
};

export {
  taskSchema,
  taskCreateBodySchema,
  taskUpdateBodySchema,
  taskIdParamsSchema,
  taskQuerySchema,
  paginatedTaskQuerySchema,
  taskListResponseSchema,
  paginatedTaskListResponseSchema,
  taskMutationResponseSchema,
  taskDeleteResponseSchema,
  itemImportResponseSchema,
  itemImageUploadResponseSchema,
  itemResponseSchema,
  itemDetailsResponseSchema,
};
