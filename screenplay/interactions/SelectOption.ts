/**
 * @fileoverview Choose an option of a `select` by the words it shows.
 * @module interactions/SelectOption
 *
 * @example await actor.attemptsTo(SelectOption.in(Choice.select, 'the masthead choice').named('Our letterhead'));
 */
import type { Actor } from '../core/Actor';
import type { Interaction } from '../core/Interaction';
import type { Target } from '../core/Target';
import { BrowseTheWeb } from '../abilities/BrowseTheWeb';

export class SelectOption implements Interaction {
  private constructor(
    private readonly target: Target,
    private readonly what: string,
    private readonly words: string,
  ) {}

  static in(target: Target, what: string) {
    return { named: (words: string): SelectOption => new SelectOption(target, what, words) };
  }

  getStepName(): string {
    return `Choose "${this.words}" in ${this.what}`;
  }

  async performAs(actor: Actor): Promise<void> {
    await this.target(actor.abilityTo(BrowseTheWeb).getPage()).selectOption({ label: this.words });
  }
}
