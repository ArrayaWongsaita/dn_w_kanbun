import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { Sessions } from './application/sessions.js';
import { SessionController } from './presentation/session.controller.js';
import { SessionCookie } from './presentation/session.cookie.js';
import { SessionGuard } from './presentation/session.guard.js';

@Module({
  controllers: [SessionController],
  providers: [Sessions, SessionCookie, { provide: APP_GUARD, useClass: SessionGuard }],
})
export class AuthModule {}
