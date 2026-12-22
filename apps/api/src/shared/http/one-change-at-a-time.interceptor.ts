import {
  Injectable,
  type CallHandler,
  type ExecutionContext,
  type NestInterceptor,
} from '@nestjs/common';
import type { Request } from 'express';
import { from, lastValueFrom } from 'rxjs';
import { PrismaService } from '../prisma/prisma.service.js';

/** Keeps overlapping requests from overwriting each other. Reads do not wait. */
@Injectable()
export class OneChangeAtATime implements NestInterceptor {
  constructor(private readonly prisma: PrismaService) {}

  intercept(context: ExecutionContext, next: CallHandler) {
    const { method } = context.switchToHttp().getRequest<Request>();
    if (method === 'GET') return next.handle();
    return from(this.prisma.changeAlone(() => lastValueFrom(next.handle())));
  }
}
