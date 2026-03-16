import Ajv from 'ajv';
import addFormats from 'ajv-formats';

const ajv = new Ajv();
addFormats(ajv);

const createTaskSchema = {
  type: 'object',
  properties: {
    title: { type: 'string' },
    priority: { type: 'string' },
    done: { type: 'boolean' },
  },
  required: ['title', 'priority'],
  additionalProperties: false,
};

const updateTaskSchema = {
  type: 'object',
  properties: {
    title: { type: 'string' },
    priority: { type: 'string' },
    done: { type: 'boolean' },
  },
  additionalProperties: false,
  minProperties: 1,
};

const validateCreateTask = ajv.compile(createTaskSchema);
const validateUpdateTask = ajv.compile(updateTaskSchema);

export { validateCreateTask, validateUpdateTask };
