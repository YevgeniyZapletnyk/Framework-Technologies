const PRIORITIES = ['low', 'medium', 'high'];

const REDIS_TTL_SECONDS = {
  referenceData: 120,
  itemsV2List: 24 * 60 * 60,
  session: 24 * 60 * 60,
};

const REDIS_KEYS = {
  referenceData: 'reference:priorities',
  itemsV2ListPrefix: 'items:v2:list',
  sessionPrefix: 'session:',
};

function getItemsV2ListCacheKey({ page, limit, priority }) {
  return [
    REDIS_KEYS.itemsV2ListPrefix,
    `page:${page}`,
    `limit:${limit}`,
    `priority:${priority ?? 'all'}`,
  ].join(':');
}

function getItemsV2ListCachePattern() {
  return `${REDIS_KEYS.itemsV2ListPrefix}:*`;
}

const ERROR_MESSAGES = {
  ROUTE_NOT_FOUND: 'Route not found',
  TASK_NOT_FOUND: 'Task not found',
  INVALID_JSON: 'Invalid JSON',
  VALIDATION_FAILED: 'Validation failed',
  INTERNAL_SERVER_ERROR: 'Internal Server Error',
  UNAUTHORIZED: 'Unauthorized',
  EMAIL_ALREADY_EXISTS: 'Email already exists',
  INVALID_CREDENTIALS: 'Invalid email or password',
};

export {
  PRIORITIES,
  ERROR_MESSAGES,
  REDIS_TTL_SECONDS,
  REDIS_KEYS,
  getItemsV2ListCacheKey,
  getItemsV2ListCachePattern,
};
