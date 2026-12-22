import { Module } from '@nestjs/common';
import { HealthController } from './health.controller.js';
import { BoardModule } from './modules/board/board.module.js';
import { PrismaModule } from './shared/prisma/prisma.module.js';

@Module({
  imports: [PrismaModule, BoardModule],
  controllers: [HealthController],
})
export class AppModule {}
