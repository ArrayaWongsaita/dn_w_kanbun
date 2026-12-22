import { readEnv } from './env.js';

const valid = {
  DATABASE_URL: 'postgresql://localhost/kanbun',
  APP_PASSWORD: 'x'.repeat(16),
  SESSION_SECRET: 'x'.repeat(32),
};

describe('readEnv', () => {
  it('reads a valid environment', () => {
    expect(readEnv(valid)).toMatchObject({
      databaseUrl: valid.DATABASE_URL,
      appPassword: valid.APP_PASSWORD,
      sessionSecret: valid.SESSION_SECRET,
    });
  });

  it('names every invalid variable without printing its value', () => {
    const read = () => readEnv({ ...valid, APP_PASSWORD: 'short', SESSION_SECRET: undefined });

    expect(read).toThrow(/APP_PASSWORD.*SESSION_SECRET/s);
    expect(read).not.toThrow(/short/);
  });

  it('requires secure cookies on Vercel and in production', () => {
    expect(readEnv(valid).secureCookies).toBe(false);
    expect(readEnv({ ...valid, NODE_ENV: 'production' }).secureCookies).toBe(true);
    expect(readEnv({ ...valid, VERCEL: '1' }).secureCookies).toBe(true);
  });
});
