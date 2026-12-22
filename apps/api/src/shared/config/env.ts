import { z } from '@kanbun/contracts';

const EnvSchema = z
  .object({
    DATABASE_URL: z.string().min(1),
    APP_PASSWORD: z.string().min(16),
    SESSION_SECRET: z.string().min(32),
    INVITE_CODE: z.string().min(16).default('replaced-in-the-next-commit'),
    NODE_ENV: z.string().optional(),
    VERCEL: z.string().optional(),
  })
  .transform((source) => ({
    databaseUrl: source.DATABASE_URL,
    appPassword: source.APP_PASSWORD,
    sessionSecret: source.SESSION_SECRET,
    inviteCode: source.INVITE_CODE,
    secureCookies: source.NODE_ENV === 'production' || source.VERCEL !== undefined,
  }));

export abstract class Env {
  abstract readonly databaseUrl: string;
  abstract readonly appPassword: string;
  abstract readonly sessionSecret: string;
  abstract readonly inviteCode: string;
  abstract readonly secureCookies: boolean;
}

export function readEnv(source: NodeJS.ProcessEnv | Record<string, string | undefined>): Env {
  const result = EnvSchema.safeParse(source);
  if (result.success) return result.data;

  const problems = result.error.issues.map(({ path, message }) => `${path.join('.')}: ${message}`);
  throw new Error(`Invalid environment variables\n${problems.join('\n')}`);
}
