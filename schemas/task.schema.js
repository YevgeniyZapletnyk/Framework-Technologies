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
  taskListResponseSchema,
  taskMutationResponseSchema,
  taskDeleteResponseSchema,
  itemImportResponseSchema,
  itemImageUploadResponseSchema,
  itemResponseSchema,
};
