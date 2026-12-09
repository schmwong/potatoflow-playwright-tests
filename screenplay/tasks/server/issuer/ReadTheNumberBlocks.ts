/**
 * @fileoverview ReadTheNumberBlocks: read each manager's computer with its block size and count of numbers left
 * (account admin only).
 * @module tasks/server/issuer/ReadTheNumberBlocks
 * @category Tasks
 */
import type { Actor } from '../../../core/Actor';
import type { Task } from '../../../core/Task';
import { ROUTES } from '../../../../tests/support/routes';
import { CallTheServer } from '../CallTheServer';

export class ReadTheNumberBlocks implements Task {
  static now(): ReadTheNumberBlocks {
    return new ReadTheNumberBlocks();
  }

  getStepName(): string {
    return 'Read the number blocks';
  }

  async performAs(actor: Actor): Promise<void> {
    await actor.attemptsTo(CallTheServer.get(ROUTES.tiers));
  }
}
