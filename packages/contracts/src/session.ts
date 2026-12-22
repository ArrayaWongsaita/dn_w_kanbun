import { z } from 'zod';
import { defineRoute } from './define-route.js';

export const login = defineRoute({
  method: 'POST',
  path: '/session',
  body: z.object({ password: z.string().min(1).max(500) }),
  response: z.void(),
});

export const logout = defineRoute({
  method: 'DELETE',
  path: '/session',
  response: z.void(),
});
