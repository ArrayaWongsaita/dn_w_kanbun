import { AsyncLocalStorage } from 'node:async_hooks';
import { Injectable, type OnModuleDestroy } from '@nestjs/common';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient, type Prisma } from '../../generated/prisma/client.js';
import { Env } from '../config/env.js';

const changeLock = 1;
const patience = { maxWait: 10_000, timeout: 10_000 };

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleDestroy {
  private readonly openChange = new AsyncLocalStorage<Prisma.TransactionClient>();

  constructor({ databaseUrl }: Env) {
    super({ adapter: new PrismaPg({ connectionString: databaseUrl }) });
  }

  /** The change in progress, or the plain client when nothing is changing. */
  current(): Prisma.TransactionClient {
    return this.openChange.getStore() ?? this;
  }

  /**
   * Runs a change in one transaction while every other change waits. A use case
   * loads, decides and saves, so overlapping ones would overwrite each other.
   * One lock for everything is enough for one user, and it cannot deadlock.
   */
  async changeAlone<T>(change: () => Promise<T>): Promise<T> {
    if (this.openChange.getStore()) return change();

    return this.$transaction(async (transaction) => {
      await transaction.$executeRaw`SELECT pg_advisory_xact_lock(${changeLock})`;
      return this.openChange.run(transaction, change);
    }, patience);
  }

  async onModuleDestroy() {
    await this.$disconnect();
  }
}
