import { createHash, createHmac, timingSafeEqual } from 'node:crypto';
import { Injectable } from '@nestjs/common';
import { Env } from '../../../shared/config/env.js';
import { WrongPasswordError } from '../domain/auth.errors.js';

export const sessionLifetime = 30 * 24 * 60 * 60 * 1000;

/** Sessions live in a signed token, so nothing needs storing on the server. */
@Injectable()
export class Sessions {
  constructor(private readonly env: Env) {}

  open(password: string): string {
    if (!isSame(password, this.env.appPassword)) throw new WrongPasswordError();

    const expiry = String(Date.now() + sessionLifetime);
    return `${expiry}.${this.sign(expiry)}`;
  }

  isOpen(token: string): boolean {
    const [expiry, signature = ''] = token.split('.');
    return isSame(signature, this.sign(expiry)) && Number(expiry) > Date.now();
  }

  private sign(expiry: string): string {
    return createHmac('sha256', this.env.sessionSecret).update(expiry).digest('hex');
  }
}

// Hashing first gives timingSafeEqual the equal lengths it requires.
function isSame(given: string, expected: string): boolean {
  return timingSafeEqual(digest(given), digest(expected));
}

function digest(text: string): Buffer {
  return createHash('sha256').update(text).digest();
}
