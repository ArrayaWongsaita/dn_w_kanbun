import { register, type RouteInput } from '@kanbun/contracts';
import { Controller, Res } from '@nestjs/common';
import type { Response } from 'express';
import { Endpoint } from '../../../shared/http/endpoint.decorator.js';
import { Register } from '../application/register.js';
import { Public } from './public.decorator.js';
import { SessionCookie } from './session.cookie.js';

@Public()
@Controller()
export class UserController {
  constructor(
    private readonly register: Register,
    private readonly cookie: SessionCookie,
  ) {}

  @Endpoint(register)
  async create(
    { body }: RouteInput<typeof register>,
    @Res({ passthrough: true }) response: Response,
  ) {
    const { user, token } = await this.register.execute(body);
    this.cookie.give(response, token);
    return user;
  }
}
