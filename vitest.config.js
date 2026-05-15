import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    globals: true,
    setupFiles: ['./tests/setup/test-env.js'],
    include: ['tests/**/*.test.js'],
    fileParallelism: false,
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html'],
      thresholds: {
        branches: 70,
        functions: 70,
        lines: 70,
        statements: 70,
      },
      exclude: [
        'coverage/**',
        'drizzle/**',
        'node_modules/**',
        'server.js',
        'tests/**',
      ],
    },
  },
});
