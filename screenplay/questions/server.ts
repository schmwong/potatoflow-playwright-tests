/**
 * @fileoverview Questions an actor can put to the server over HTTP, with the ability CallApi.
 * @module questions/server
 *
 * They answer with a status and a code only. A response body is never returned, so a step cannot print one.
 */
import type { Actor } from '../core/Actor';
import type { Question } from '../core/types';
import { CallApi } from '../abilities/CallApi';
import { errorCodeOf, readJson } from '../../tests/support/api';
import { ROUTES } from '../../tests/support/routes';

export interface ServerAnswer {
  status: number;
  /** The refusal code, or undefined for an answer that is not a refusal. */
  code: string | undefined;
}

class Asking implements Question<ServerAnswer> {
  constructor(private readonly body: Record<string, unknown>) {}
  async answeredBy(actor: Actor): Promise<ServerAnswer> {
    const response = await actor.abilityTo(CallApi).post(ROUTES.alreadyPaid, this.body);
    return { status: response.status(), code: errorCodeOf(await readJson(response)) };
  }
}

export const TheServersAnswer = {
  /**
   * An Already Paid request for an order that does not exist. It can only be refused: by role first
   * (`NOT_ALLOWED`), and for a manager by the order (`NOT_FOUND`). Nothing is written either way.
   */
  toAnAlreadyPaidRequest: (): Question<ServerAnswer> =>
    new Asking({ doId: 'e2e-no-such-order', seenRevisionId: 'e2e-no-such-revision', paymentMode: 'cash' }),
};
