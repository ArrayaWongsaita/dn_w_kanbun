const testDatabaseUrl =
  process.env.TEST_DATABASE_URL ??
  'postgresql://kanbun:kanbun@localhost:5433/kanbun_test';

export const testPassword = 'only-for-automated-tests';

export const testEnvironment = {
  DATABASE_URL: testDatabaseUrl,
  DIRECT_URL: testDatabaseUrl,
  APP_PASSWORD: testPassword,
  SESSION_SECRET: 'a-secret-used-only-by-automated-tests',
};
