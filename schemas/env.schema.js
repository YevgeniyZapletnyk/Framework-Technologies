const envSchema = {
  type: 'object',
  required: [
    'PORT',
    'HOSTNAME',
    'NODE_ENV',
    'ADMIN_API_KEY',
    'CORS_ORIGIN',
    'MONGO_URL',
    'MONGO_DB_NAME',
  ],
  properties: {
    PORT: { type: 'integer', default: 3000 },
    HOSTNAME: { type: 'string', default: '127.0.0.1' },
    NODE_ENV: {
      type: 'string',
      enum: ['development', 'production'],
      default: 'development',
    },
    ADMIN_API_KEY: { type: 'string', minLength: 1 },
    CORS_ORIGIN: { type: 'string', minLength: 1 },
    MONGO_URL: { type: 'string', minLength: 1 },
    MONGO_DB_NAME: { type: 'string', minLength: 1 },
  },
};

export default envSchema;
