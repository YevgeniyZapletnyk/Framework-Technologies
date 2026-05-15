import envSchema from '#schemas/env.schema';
import { validateEnv } from '#utils/env';

describe('env utils', () => {
  it('validates and coerces environment values', () => {
    expect(
      validateEnv(
        {
          PORT: '3000',
          HOSTNAME: '127.0.0.1',
          NODE_ENV: 'test',
          ADMIN_API_KEY: 'admin-key',
          CORS_ORIGIN: 'http://localhost:5173',
          JWT_SECRET: '1234567890123456',
          MYSQL_HOST: '127.0.0.1',
          MYSQL_PORT: '3306',
          MYSQL_USER: 'root',
          MYSQL_PASSWORD: 'root',
          MYSQL_DB: 'db',
          REDIS_HOST: '127.0.0.1',
          REDIS_PORT: '6379',
        },
        envSchema,
      ),
    ).toMatchObject({
      PORT: 3000,
      MYSQL_PORT: 3306,
      REDIS_PORT: 6379,
      NODE_ENV: 'test',
    });
  });

  it('throws for missing values', () => {
    expect(() => validateEnv({}, envSchema)).toThrow(
      'Missing environment variable: ADMIN_API_KEY',
    );
  });
});
