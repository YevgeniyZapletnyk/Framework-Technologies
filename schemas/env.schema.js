const envSchema = {
  type: 'object',
  required: [
    'PORT',
    'HOSTNAME',
    'NODE_ENV',
    'ADMIN_API_KEY',
    'CORS_ORIGIN',
    'JWT_SECRET',
    'MYSQL_HOST',
    'MYSQL_PORT',
    'MYSQL_USER',
    'MYSQL_PASSWORD',
    'MYSQL_DB',
    'REDIS_HOST',
    'REDIS_PORT',
  ],
  properties: {
    PORT: { type: 'integer', default: 3000 },
    HOSTNAME: { type: 'string', default: '127.0.0.1' },
    NODE_ENV: {
      type: 'string',
      enum: ['development', 'test', 'production'],
      default: 'development',
    },
    ADMIN_API_KEY: { type: 'string', minLength: 1 },
    CORS_ORIGIN: { type: 'string', minLength: 1 },
    JWT_SECRET: { type: 'string', minLength: 16 },
    MYSQL_HOST: { type: 'string', default: '127.0.0.1' },
    MYSQL_PORT: { type: 'integer', default: 3306 },
    MYSQL_USER: { type: 'string', minLength: 1 },
    MYSQL_PASSWORD: { type: 'string', minLength: 1 },
    MYSQL_DB: { type: 'string', minLength: 1 },
    REDIS_HOST: { type: 'string', default: '127.0.0.1' },
    REDIS_PORT: { type: 'integer', default: 6379 },
  },
};

export default envSchema;
