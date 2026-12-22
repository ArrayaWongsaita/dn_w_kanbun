import { defineConfig } from 'vitest/config';

const testDatabaseUrl =
  process.env.TEST_DATABASE_URL ??
  'postgresql://kanbun:kanbun@localhost:5433/kanbun_test';

process.env.DATABASE_URL = testDatabaseUrl;
process.env.DIRECT_URL = testDatabaseUrl;

export default defineConfig({
  resolve: { tsconfigPaths: true },
  test: {
    globals: true,
    root: './',
    include: ['**/*.e2e-spec.ts'],
    globalSetup: './test/global-setup.ts',
    // Every file shares one test database.
    fileParallelism: false,
    env: { DATABASE_URL: testDatabaseUrl, DIRECT_URL: testDatabaseUrl },
  },
});
