import type { INestApplication } from '@nestjs/common';
import { PrismaService } from '../src/shared/prisma/prisma.service.js';

export async function emptyDatabase(app: INestApplication) {
  await app.get(PrismaService).board.deleteMany();
}
