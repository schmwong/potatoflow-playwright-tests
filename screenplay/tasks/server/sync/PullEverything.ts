/**
 * @fileoverview PullEverything: read every page from `after=0` to the end (bounded to 50 pages) and remember the
 * text of all the bundles, for a Question to look for numbers in. The shape of a bundle is not the contract: only
 * its text is looked at.
 * @module tasks/server/sync/PullEverything
 * @category Tasks
 */
import { expect } from '@playwright/test';
import type { ServerAnswer } from '../../../abilities/CallAPI';
import type { Actor } from '../../../core/Actor';
import type { Task } from '../../../core/Task';
import { MEMORY } from '../../../support/memory';
import { PullTheChanges } from './PullTheChanges';

export class PullEverything implements Task {
  static fromTheStart(): PullEverything {
    return new PullEverything();
  }

  getStepName(): string {
    return 'Pull every page to the end';
  }

  async performAs(actor: Actor): Promise<void> {
    const bundles: unknown[] = [];
    let after = 0;
    for (let page = 0; page < 50; page += 1) {
      await actor.attemptsTo(PullTheChanges.withQuery({ after, limit: 500 }));
      const answer = actor.mustRecall<ServerAnswer>(MEMORY.theAnswer);
      expect(answer.status, 'pull status').toBe(200);
      bundles.push(answer.body.bundles);
      if (answer.body.hasMore !== true) {
        actor.remember(MEMORY.everythingPulled, JSON.stringify(bundles));
        return;
      }
      expect(Number.isInteger(answer.body.cursor), 'cursor to continue from').toBe(true);
      after = answer.body.cursor;
    }
    throw new Error('pull never finished within 50 pages');
  }
}
