import { login, logout, type RouteInput } from '@kanbun/contracts';
import { Controller, Res } from '@nestjs/common';
import type { Response } from 'express';
import { Endpoint } from '../../../shared/http/endpoint.decorator.js';
import { Sessions } from '../application/sessions.js';
import { Public } from './public.decorator.js';
import { SessionCookie } from './session.cookie.js';

@Public()
@Controller()
export class SessionController {
  constructor(
    private readonly sessions: Sessions,
    private readonly cookie: SessionCookie,
  ) {}

  @Endpoint(login)
  async logIn(
    { body }: RouteInput<typeof login>,
    @Res({ passthrough: true }) response: Response,
  ) {
    this.cookie.give(response, this.sessions.open(body.password));
  }

  @Endpoint(logout)
  async logOut(_input: RouteInput<typeof logout>, @Res({ passthrough: true }) response: Response) {
    this.cookie.clear(response);
  }
}
