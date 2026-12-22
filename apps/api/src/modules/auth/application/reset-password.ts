import { randomBytes } from 'node:crypto';
import { Injectable } from '@nestjs/common';
import { AttemptRepository } from '../domain/attempt.repository.js';
import { PasswordHasher } from '../domain/password-hasher.js';
import { SessionRepository } from '../domain/session.repository.js';
import { normalUsername } from '../domain/user.js';
import { UserRepository } from '../domain/user.repository.js';
import { loginAttempts } from './attempt-keys.js';

@Injectable()
export class ResetPassword {
  constructor(
    private readonly users: UserRepository,
    private readonly sessions: SessionRepository,
    private readonly attempts: AttemptRepository,
    private readonly hasher: PasswordHasher,
  ) {}

  async execute({ username }: { username: string }): Promise<string> {
    const user = await this.users.getByUsername(normalUsername(username));
    const temporaryPassword = randomBytes(12).toString('base64url');

    user.changePassword(await this.hasher.hash(temporaryPassword));
    await this.users.save(user);
    await this.sessions.deleteAll(user.id);
    await this.attempts.clear(loginAttempts(user.username));
    return temporaryPassword;
  }
}
