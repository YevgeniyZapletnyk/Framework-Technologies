const Ajv = require('ajv');
const addFormats = require('ajv-formats');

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

module.exports = {
  validateCreateTask,
};
