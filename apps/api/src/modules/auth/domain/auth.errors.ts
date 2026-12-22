import { DomainError } from '../../../shared/domain/domain-error.js';

export class WrongPasswordError extends DomainError {
  readonly code = 'WRONG_PASSWORD';
  readonly kind = 'unauthorized';

  constructor() {
    super('The password is wrong');
  }
}
