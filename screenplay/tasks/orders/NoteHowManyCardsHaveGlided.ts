/**
 * @fileoverview NoteHowManyCardsHaveGlided: remember the animation count so far, to compare after a tick.
 * @module tasks/orders/NoteHowManyCardsHaveGlided
 * @category Tasks
 */
import type { Actor } from '../../core/Actor';
import type { Task } from '../../core/Task';
import { GlidesSoFar } from '../../questions/common/GlidesSoFar';
import { MEMORY } from '../../support/memory';

export class NoteHowManyCardsHaveGlided implements Task {
  static now(): NoteHowManyCardsHaveGlided {
    return new NoteHowManyCardsHaveGlided();
  }

  getStepName(): string {
    return 'Note how many cards have glided so far';
  }

  async performAs(actor: Actor): Promise<void> {
    actor.remember(MEMORY.glidesSoFar, await actor.asks(GlidesSoFar.count()));
  }
}
