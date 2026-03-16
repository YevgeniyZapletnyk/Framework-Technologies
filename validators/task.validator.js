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

const validateCreateTask = ajv.compile(createTaskSchema);

export { validateCreateTask };
