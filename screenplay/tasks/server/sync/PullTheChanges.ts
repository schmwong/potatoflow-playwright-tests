/**
 * @fileoverview PullTheChanges: read a page of what a person may see (`sync/pull`). Both `after` and `limit` are
 * required; `after=0` reads from the start (contract section 4).
 * @module tasks/server/sync/PullTheChanges
 * @category Tasks
 */
import type { Actor } from '../../../core/Actor';
import type { Task } from '../../../core/Task';
import { ROUTES } from '../../../../tests/support/routes';
import { CallTheServer } from '../CallTheServer';

export class PullTheChanges implements Task {
  private constructor(
    private readonly call: CallTheServer,
    private readonly what: string,
  ) {}

  /** The first page: from the start, up to 500 bundles. */
  static firstPage(): PullTheChanges {
    return PullTheChanges.withQuery({ after: 0, limit: 500 }, 'Pull the first page');
  }

  /** The first page, holding at most `limit` bundles. */
  static firstPageOf(limit: number): PullTheChanges {
    return PullTheChanges.withQuery({ after: 0, limit }, `Pull the first page, ${limit} at most`);
  }

  /** Any query, well formed or not. */
  static withQuery(params: Record<string, string | number>, what = 'Pull with this query'): PullTheChanges {
    return new PullTheChanges(CallTheServer.get(ROUTES.pull, params), what);
  }

  /** Name another device than the sender's own. */
  onDevice(deviceId: string): PullTheChanges {
    return new PullTheChanges(this.call.onDevice(deviceId), `${this.what}, from another device`);
  }

  /** Send this exact Authorization value. */
  withAuthorization(value: string): PullTheChanges {
    return new PullTheChanges(this.call.withAuthorization(value), `${this.what}, with a made-up credential`);
  }

  /** Remember the answer under this key. */
  rememberingTheAnswerAs(key: string): PullTheChanges {
    return new PullTheChanges(this.call.rememberingTheAnswerAs(key), this.what);
  }

  getStepName(): string {
    return this.what;
  }

  async performAs(actor: Actor): Promise<void> {
    await actor.attemptsTo(this.call);
  }
}
