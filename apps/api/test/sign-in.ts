import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { testPassword } from './test-environment.js';

/** An HTTP client that keeps its session cookie. */
export async function signIn(app: INestApplication<App>) {
  const agent = request.agent(app.getHttpServer());
  await agent.post('/api/session').send({ password: testPassword }).expect(204);
  return agent;
}
