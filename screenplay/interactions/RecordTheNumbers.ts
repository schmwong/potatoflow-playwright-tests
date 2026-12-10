/**
 * @fileoverview RecordTheNumbers: atomic interaction, start writing down every number some elements show, so a later
 * question can say whether a number ever went the wrong way while the actor moved between screens.
 * @module interactions/RecordTheNumbers
 * @category Interactions
 *
 * The record catches each change as the page makes it, not only the moments a test looks, so a number that drops to
 * 0 for a moment and comes back is still caught. It observes and never changes the page.
 *
 * @example await actor.attemptsTo(RecordTheNumbers.of(Object.values(FIRST_SCREEN_TOTAL_IDS), 'the first screen totals'));
 */
import type { Actor } from '../core/Actor';
import type { Interaction } from '../core/Interaction';
import { BrowseTheWeb } from '../abilities/BrowseTheWeb';

export class RecordTheNumbers implements Interaction {
  private constructor(
    private readonly testIds: readonly string[],
    private readonly what: string,
  ) {}

  static of(testIds: readonly string[], what: string): RecordTheNumbers {
    return new RecordTheNumbers(testIds, what);
  }

  getStepName(): string {
    return `Start recording ${this.what}`;
  }

  async performAs(actor: Actor): Promise<void> {
    await actor.abilityTo(BrowseTheWeb).startRecordingTheNumbersOf(this.testIds);
  }
}
