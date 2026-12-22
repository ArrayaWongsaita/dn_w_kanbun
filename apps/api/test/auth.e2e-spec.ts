import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { startApp } from './start-app.js';
import { testPassword } from './test-environment.js';

const thirtyDays = 30 * 24 * 60 * 60 * 1000;

describe('session', () => {
  let app: INestApplication<App>;

  beforeAll(async () => {
    app = await startApp();
  });
  afterEach(() => {
    vi.useRealTimers();
  });
  afterAll(() => app.close());

  const http = () => request(app.getHttpServer());

  async function logIn(): Promise<{ header: string; cookie: string }> {
    const response = await http()
      .post('/api/session')
      .send({ password: testPassword })
      .expect(204);
    const header = response.get('Set-Cookie')![0];
    return { header, cookie: header.split(';')[0] };
  }

  const readBoardsWith = (cookie: string) => http().get('/api/boards').set('Cookie', cookie);

  it('refuses requests without a session', async () => {
    const response = await http().get('/api/boards');

    expect(response.status).toBe(401);
    expect(response.body.code).toBe('UNAUTHORIZED');
  });

  it('accepts the right password and sets an HttpOnly cookie', async () => {
    const { header, cookie } = await logIn();

    expect(header).toMatch(/^kanbun_session=/);
    expect(header).toContain('HttpOnly');
    expect(header).toContain('SameSite=Lax');
    expect(header).toContain('Max-Age=2592000');
    await readBoardsWith(cookie).expect(200);
  });

  it('answers 401 for a wrong password', async () => {
    const response = await http().post('/api/session').send({ password: 'wrong' });

    expect(response.status).toBe(401);
    expect(response.body.code).toBe('WRONG_PASSWORD');
    expect(response.get('Set-Cookie')).toBeUndefined();
  });

  it('refuses a tampered cookie', async () => {
    const { cookie } = await logIn();
    const [expiry, signature] = cookie.replace('kanbun_session=', '').split('.');
    const later = Number(expiry) + thirtyDays;

    await readBoardsWith(`kanbun_session=${later}.${signature}`).expect(401);
    await readBoardsWith(`kanbun_session=${expiry}.`).expect(401);
    await readBoardsWith('kanbun_session=%').expect(401);
  });

  it('refuses a session older than 30 days', async () => {
    const { cookie } = await logIn();

    vi.useFakeTimers({ toFake: ['Date'], now: Date.now() + thirtyDays + 1000 });

    await readBoardsWith(cookie).expect(401);
  });

  it('clears the cookie on logout', async () => {
    const response = await http().delete('/api/session').expect(204);

    expect(response.get('Set-Cookie')![0]).toMatch(/^kanbun_session=;.*Expires=Thu, 01 Jan 1970/);
  });

  it('keeps health public', async () => {
    await http().get('/api/health').expect(200);
  });
});
