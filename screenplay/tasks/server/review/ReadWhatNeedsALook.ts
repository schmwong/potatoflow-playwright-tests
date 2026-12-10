/**
 * @fileoverview ReadWhatNeedsALook: a manager reads the list of items that need a look (behind `review-banner`).
 * @module tasks/server/review/ReadWhatNeedsALook
 * @category Tasks
 */
import type { Actor } from '../../../core/Actor';
import type { Task } from '../../../core/Task';
import { ROUTES } from '../../../../tests/support/routes';
import { CallTheServer } from '../CallTheServer';

export class ReadWhatNeedsALook implements Task {
  static now(): ReadWhatNeedsALook {
    return new ReadWhatNeedsALook();
  }

  getStepName(): string {
    return 'Read what needs a look';
  }

  async performAs(actor: Actor): Promise<void> {
    await actor.attemptsTo(CallTheServer.get(ROUTES.reviewOpen));
  }
}
