/**
 * @fileoverview PullTheNextPage: read the page that follows the one remembered as the first answer, by the
 * cursor that answer gave.
 * @module tasks/server/sync/PullTheNextPage
 * @category Tasks
 */
import type { ServerAnswer } from '../../../abilities/CallAPI';
import type { Actor } from '../../../core/Actor';
import type { Task } from '../../../core/Task';
import { MEMORY } from '../../../support/memory';
import { PullTheChanges } from './PullTheChanges';

export class PullTheNextPage implements Task {
  private constructor(private readonly limit: number) {}

  /** The next page, holding at most `limit` bundles. */
  static ofSize(limit: number): PullTheNextPage {
    return new PullTheNextPage(limit);
  }

  getStepName(): string {
    return 'Pull the next page from the cursor';
  }

  async performAs(actor: Actor): Promise<void> {
    const first = actor.mustRecall<ServerAnswer>(MEMORY.theFirstAnswer);
    await actor.attemptsTo(PullTheChanges.withQuery({ after: first.body.cursor, limit: this.limit }));
  }
}
