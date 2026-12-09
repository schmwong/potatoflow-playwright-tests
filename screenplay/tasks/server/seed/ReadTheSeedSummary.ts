/**
 * @fileoverview ReadTheSeedSummary: read the seed summary file the harness names (contract section 3) and
 * remember it. Read, never written; the ids and numbers in it are never hard-coded in a test.
 * @module tasks/server/seed/ReadTheSeedSummary
 * @category Tasks
 */
import type { Actor } from '../../../core/Actor';
import type { Task } from '../../../core/Task';
import { MEMORY } from '../../../support/memory';
import { readSeedSummary } from '../../../../tests/support/seed';

export class ReadTheSeedSummary implements Task {
  static now(): ReadTheSeedSummary {
    return new ReadTheSeedSummary();
  }

  getStepName(): string {
    return 'Read the seed summary';
  }

  async performAs(actor: Actor): Promise<void> {
    actor.remember(MEMORY.theSeedSummary, readSeedSummary());
  }
}
