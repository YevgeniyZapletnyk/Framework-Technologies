const publicHealthResponseSchema = {
  type: 'object',
  additionalProperties: false,
  required: ['status'],
  properties: {
    status: { type: 'string', const: 'ok' },
  },
};

const memoryUsageSchema = {
  type: 'object',
  additionalProperties: false,
  required: ['rss', 'heapTotal', 'heapUsed', 'external', 'arrayBuffers'],
  properties: {
    rss: { type: 'integer' },
    heapTotal: { type: 'integer' },
    heapUsed: { type: 'integer' },
    external: { type: 'integer' },
    arrayBuffers: { type: 'integer' },
  },
};

const detailedHealthResponseSchema = {
  type: 'object',
  additionalProperties: false,
  required: ['pid', 'nodeVersion', 'platform', 'uptime', 'memoryUsage'],
  properties: {
    pid: { type: 'integer' },
    nodeVersion: { type: 'string' },
    platform: { type: 'string' },
    uptime: { type: 'number' },
    memoryUsage: memoryUsageSchema,
  },
};

export { publicHealthResponseSchema, detailedHealthResponseSchema };
